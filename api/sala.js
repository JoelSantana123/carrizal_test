'use strict';
const { randomBytes } = require('node:crypto');

// Warm in-memory fallback (works on local dev and single-instance Fluid Compute).
// For multi-region / cold-start persistence on Vercel, connect free Upstash Redis
// (UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN).
const memRooms = new Map();
const TTL_SEC = 600;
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
    if (now - v.createdAt > TTL_SEC * 1000) memRooms.delete(k);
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
    if (raw.length > 36000) throw new Error('Payload too large');
  }
  return raw ? JSON.parse(raw) : {};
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
      res.statusCode = 200;
      return res.end(JSON.stringify({ code, offer: room.offer, answer: room.answer || null }));
    }

    if (req.method === 'POST') {
      const body = await readBody(req);
      const action = body?.action;

      if (action === 'create') {
        if (!validSdp(body.offer, 'offer')) {
          res.statusCode = 400;
          return res.end(JSON.stringify({ error: 'Oferta WebRTC invalida' }));
        }
        let code = makeCode();
        for (let tries = 0; tries < 5 && (await getRoom(code)); tries++) code = makeCode();
        await setRoom(code, { offer: body.offer, answer: null, createdAt: Date.now() });
        res.statusCode = 200;
        return res.end(JSON.stringify({ code, storage: redisConfig() ? 'redis' : 'memory' }));
      }

      if (action === 'join') {
        const code = String(body.code || '').trim().toUpperCase();
        if (!/^[A-Z0-9]{4}$/.test(code) || !validSdp(body.answer, 'answer')) {
          res.statusCode = 400;
          return res.end(JSON.stringify({ error: 'Datos de union invalidos' }));
        }
        const room = await getRoom(code);
        if (!room) {
          res.statusCode = 404;
          return res.end(JSON.stringify({ error: 'Sala no encontrada o expirada' }));
        }
        if (room.answer) {
          res.statusCode = 409;
          return res.end(JSON.stringify({ error: 'Sala llena' }));
        }
        room.answer = body.answer;
        await setRoom(code, room);
        res.statusCode = 200;
        return res.end(JSON.stringify({ ok: true, code }));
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
