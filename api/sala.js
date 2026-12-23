'use strict';
const { randomBytes } = require('node:crypto');

// Warm in-memory fallback (works on local dev and single-instance Fluid Compute).
// For multi-region / cold-start persistence on Vercel, connect free Upstash Redis
// (UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN).
const memRooms = new Map();
const TTL_SEC = 1800;
const STALE_PENDING_MS = 90000;
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function redisConfig() {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  return url && token ? { url: url.replace(/\/$/, ''), token } : null;
}

async function redisCmd(cmd) {
  const cfg = redisConfig();
  if (!cfg) return null;
  const r = await fetch(cfg.url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(cmd),
  });
  if (!r.ok) throw new Error(`Redis HTTP ${r.status}`);
  const data = await r.json();
  return data.result;
}

function purgeExpired() {
  const now = Date.now();
  for (const [k, v] of memRooms) {
    if (now - (v.updatedAt || v.createdAt) > TTL_SEC * 1000) memRooms.delete(k);
  }
}

async function getRoom(code) {
  if (redisConfig()) {
    const raw = await redisCmd(['GET', `fc:room:${code}`]);
    return raw ? JSON.parse(raw) : null;
  }
  purgeExpired();
  return memRooms.get(code) || null;
}

async function setRoom(code, room) {
  room.updatedAt = Date.now();
  if (redisConfig()) {
    await redisCmd(['SET', `fc:room:${code}`, JSON.stringify(room), 'EX', String(TTL_SEC)]);
    return;
  }
  purgeExpired();
  memRooms.set(code, room);
}

function makeCode() {
  const bytes = randomBytes(4);
  let out = '';
  for (let i = 0; i < 4; i++) out += CODE_CHARS[bytes[i] % CODE_CHARS.length];
  return out;
}

function makeToken() {
  return randomBytes(8).toString('hex');
}

function validSdp(v, expectedType) {
  return (
    v &&
    typeof v === 'object' &&
    v.type === expectedType &&
    typeof v.sdp === 'string' &&
    v.sdp.length > 20 &&
    v.sdp.length < 28000
  );
}

async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') return JSON.parse(req.body);
  let raw = '';
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 48000) throw new Error('Payload too large');
  }
  return raw ? JSON.parse(raw) : {};
}

function ensureSlots(room) {
  if (!room.slots || typeof room.slots !== 'object') {
    room.slots = { 1: null, 2: null, 3: null };
  }
  return room.slots;
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  try {
    if (req.method === 'GET') {
      const url = new URL(req.url, 'http://localhost');
      const code = (url.searchParams.get('code') || '').trim().toUpperCase();
      if (!/^[A-Z0-9]{4}$/.test(code)) {
        res.statusCode = 400;
        return res.end(JSON.stringify({ error: 'Codigo invalido' }));
      }
      const room = await getRoom(code);
      if (!room) {
        res.statusCode = 404;
        return res.end(JSON.stringify({ error: 'Sala no encontrada o expirada' }));
      }
      const slots = ensureSlots(room);
      const slotParam = url.searchParams.get('slot');
      const tokenParam = url.searchParams.get('token');

      // Guest polling for their specific slot answer
      if (slotParam) {
        const s = Number(slotParam);
        if (![1, 2, 3].includes(s)) {
          res.statusCode = 400;
          return res.end(JSON.stringify({ error: 'Plaza invalida' }));
        }
        const entry = slots[s];
        if (!entry || (tokenParam && entry.token !== tokenParam)) {
          res.statusCode = 404;
          return res.end(JSON.stringify({ error: 'Plaza liberada' }));
        }
        res.statusCode = 200;
        return res.end(JSON.stringify({ code, slot: s, answer: entry.answer || null }));
      }

      // Host polling for pending guest offers across slots 1..3
      const out = {};
      for (const s of [1, 2, 3]) {
        const e = slots[s];
        if (e) {
          out[s] = {
            token: e.token,
            offer: e.answer ? null : e.offer,
            hasAnswer: !!e.answer,
            at: e.at,
          };
        } else {
          out[s] = null;
        }
      }
      res.statusCode = 200;
      return res.end(JSON.stringify({ code, slots: out }));
    }

    if (req.method === 'POST') {
      const body = await readBody(req);
      const action = body?.action;

      if (action === 'create') {
        let code = makeCode();
        for (let tries = 0; tries < 6 && (await getRoom(code)); tries++) code = makeCode();
        const hostToken = makeToken();
        await setRoom(code, {
          hostToken,
          slots: { 1: null, 2: null, 3: null },
          createdAt: Date.now(),
        });
        res.statusCode = 200;
        return res.end(JSON.stringify({ code, hostToken, storage: redisConfig() ? 'redis' : 'memory' }));
      }

      if (action === 'offer') {
        const code = String(body.code || '').trim().toUpperCase();
        if (!/^[A-Z0-9]{4}$/.test(code) || !validSdp(body.offer, 'offer')) {
          res.statusCode = 400;
          return res.end(JSON.stringify({ error: 'Datos de union invalidos' }));
        }
        const room = await getRoom(code);
        if (!room) {
          res.statusCode = 404;
          return res.end(JSON.stringify({ error: 'Sala no encontrada o expirada' }));
        }
        const slots = ensureSlots(room);
        const now = Date.now();
        let chosen = 0;
        for (const s of [1, 2, 3]) {
          const e = slots[s];
          if (!e || (!e.answer && now - e.at > STALE_PENDING_MS)) {
            chosen = s;
            break;
          }
        }
        if (!chosen) {
          res.statusCode = 409;
          return res.end(JSON.stringify({ error: 'Sala llena (4/4)' }));
        }
        const token = makeToken();
        slots[chosen] = { token, offer: body.offer, answer: null, at: now };
        await setRoom(code, room);
        res.statusCode = 200;
        return res.end(JSON.stringify({ code, slot: chosen, token }));
      }

      if (action === 'answer') {
        const code = String(body.code || '').trim().toUpperCase();
        const s = Number(body.slot);
        if (!/^[A-Z0-9]{4}$/.test(code) || ![1, 2, 3].includes(s) || !validSdp(body.answer, 'answer')) {
          res.statusCode = 400;
          return res.end(JSON.stringify({ error: 'Respuesta WebRTC invalida' }));
        }
        const room = await getRoom(code);
        if (!room) {
          res.statusCode = 404;
          return res.end(JSON.stringify({ error: 'Sala no encontrada' }));
        }
        if (room.hostToken && body.hostToken !== room.hostToken) {
          res.statusCode = 403;
          return res.end(JSON.stringify({ error: 'Solo el anfitrion puede responder' }));
        }
        const slots = ensureSlots(room);
        const e = slots[s];
        if (!e || (body.token && e.token !== body.token)) {
          res.statusCode = 404;
          return res.end(JSON.stringify({ error: 'Solicitud expirada' }));
        }
        e.answer = body.answer;
        e.at = Date.now();
        await setRoom(code, room);
        res.statusCode = 200;
        return res.end(JSON.stringify({ ok: true, code, slot: s }));
      }

      if (action === 'free') {
        const code = String(body.code || '').trim().toUpperCase();
        const s = Number(body.slot);
        if (!/^[A-Z0-9]{4}$/.test(code) || ![1, 2, 3].includes(s)) {
          res.statusCode = 400;
          return res.end(JSON.stringify({ error: 'Parametros invalidos' }));
        }
        const room = await getRoom(code);
        if (!room) {
          res.statusCode = 200;
          return res.end(JSON.stringify({ ok: true }));
        }
        if (room.hostToken && body.hostToken !== room.hostToken) {
          res.statusCode = 403;
          return res.end(JSON.stringify({ error: 'No autorizado' }));
        }
        const slots = ensureSlots(room);
        if (!body.token || slots[s]?.token === body.token) {
          slots[s] = null;
          await setRoom(code, room);
        }
        res.statusCode = 200;
        return res.end(JSON.stringify({ ok: true }));
      }

      res.statusCode = 400;
      return res.end(JSON.stringify({ error: 'Accion no soportada' }));
    }

    res.statusCode = 405;
    return res.end(JSON.stringify({ error: 'Metodo no permitido' }));
  } catch (err) {
    res.statusCode = 500;
    return res.end(JSON.stringify({ error: err.message || 'Error interno' }));
  }
};
