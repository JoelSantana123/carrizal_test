'use strict';
const { randomBytes } = require('node:crypto');

// Multi-slot WebRTC signaling with per-slot atomic keys (zero lost-update races when 2-3 guests join at once!).
// Uses Upstash Redis REST when configured (UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN),
// with warm in-memory fallback for local development.
const memKV = new Map();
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

function purgeMem() {
  const now = Date.now();
  for (const [k, v] of memKV) {
    if (v.exp <= now) memKV.delete(k);
  }
}

async function kvGet(key) {
  if (redisConfig()) {
    const raw = await redisCmd(['GET', key]);
    return raw ? JSON.parse(raw) : null;
  }
  purgeMem();
  const hit = memKV.get(key);
  return hit ? JSON.parse(hit.val) : null;
}

async function kvSet(key, obj, ttl = TTL_SEC) {
  const val = JSON.stringify(obj);
  if (redisConfig()) {
    await redisCmd(['SET', key, val, 'EX', String(ttl)]);
    return true;
  }
  purgeMem();
  memKV.set(key, { val, exp: Date.now() + ttl * 1000 });
  return true;
}

async function kvSetNX(key, obj, ttl = TTL_SEC) {
  const val = JSON.stringify(obj);
  if (redisConfig()) {
    const res = await redisCmd(['SET', key, val, 'EX', String(ttl), 'NX']);
    return res === 'OK';
  }
  purgeMem();
  if (memKV.has(key)) return false;
  memKV.set(key, { val, exp: Date.now() + ttl * 1000 });
  return true;
}

async function kvDel(key) {
  if (redisConfig()) {
    await redisCmd(['DEL', key]);
    return;
  }
  memKV.delete(key);
}

function metaKey(code) { return `fc:room:${code}:meta`; }
function slotKey(code, s) { return `fc:room:${code}:slot:${s}`; }

function buildIceServers() {
  const servers = [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun.cloudflare.com:3478' },
    { urls: 'stun:stun.relay.metered.ca:80' },
  ];
  // Optional custom TURN credentials from Vercel env vars (e.g. Metered / Cloudflare TURN)
  if (process.env.TURN_URL && process.env.TURN_USERNAME && process.env.TURN_CREDENTIAL) {
    servers.push({
      urls: process.env.TURN_URL.split(',').map(s => s.trim()).filter(Boolean),
      username: process.env.TURN_USERNAME,
      credential: process.env.TURN_CREDENTIAL,
    });
  } else {
    // Public OpenRelay TURN fallback for symmetric NAT / CGNAT / mobile carriers
    servers.push(
      {
        urls: [
          'turn:openrelay.metered.ca:80',
          'turn:openrelay.metered.ca:443',
          'turn:openrelay.metered.ca:443?transport=tcp',
        ],
        username: 'openrelayproject',
        credential: 'openrelayproject',
      }
    );
  }
  return servers;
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

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  try {
    if (req.method === 'GET') {
      const url = new URL(req.url, 'http://localhost');
      if (url.searchParams.get('ice') === '1') {
        res.statusCode = 200;
        return res.end(JSON.stringify({ iceServers: buildIceServers() }));
      }
      const code = (url.searchParams.get('code') || '').trim().toUpperCase();
      if (!/^[A-Z0-9]{4}$/.test(code)) {
        res.statusCode = 400;
        return res.end(JSON.stringify({ error: 'Codigo invalido' }));
      }
      const meta = await kvGet(metaKey(code));
      if (!meta) {
        res.statusCode = 404;
        return res.end(JSON.stringify({ error: 'Sala no encontrada o expirada' }));
      }

      const slotParam = url.searchParams.get('slot');
      const tokenParam = url.searchParams.get('token');

      // Guest polling for their specific slot answer
      if (slotParam) {
        const s = Number(slotParam);
        if (![1, 2, 3].includes(s)) {
          res.statusCode = 400;
          return res.end(JSON.stringify({ error: 'Plaza invalida' }));
        }
        const entry = await kvGet(slotKey(code, s));
        if (!entry || (tokenParam && entry.token !== tokenParam)) {
          res.statusCode = 404;
          return res.end(JSON.stringify({ error: 'Plaza liberada' }));
        }
        res.statusCode = 200;
        return res.end(JSON.stringify({ code, slot: s, answer: entry.answer || null }));
      }

      // Host polling for all 3 slots independently (in parallel!)
      const [s1, s2, s3] = await Promise.all([
        kvGet(slotKey(code, 1)),
        kvGet(slotKey(code, 2)),
        kvGet(slotKey(code, 3)),
      ]);
      const out = {};
      for (const [s, e] of [[1, s1], [2, s2], [3, s3]]) {
        out[s] = e
          ? { token: e.token, offer: e.answer ? null : e.offer, hasAnswer: !!e.answer, at: e.at }
          : null;
      }
      res.statusCode = 200;
      return res.end(JSON.stringify({ code, slots: out }));
    }

    if (req.method === 'POST') {
      const body = await readBody(req);
      const action = body?.action;

      if (action === 'create') {
        let code = makeCode();
        const hostToken = makeToken();
        let created = false;
        for (let tries = 0; tries < 6; tries++) {
          created = await kvSetNX(metaKey(code), { hostToken, createdAt: Date.now() });
          if (created) break;
          code = makeCode();
        }
        if (!created) throw new Error('No se pudo generar codigo');
        res.statusCode = 200;
        return res.end(JSON.stringify({
          code,
          hostToken,
          storage: redisConfig() ? 'redis' : 'memory',
          iceServers: buildIceServers(),
        }));
      }

      if (action === 'offer') {
        const code = String(body.code || '').trim().toUpperCase();
        if (!/^[A-Z0-9]{4}$/.test(code) || !validSdp(body.offer, 'offer')) {
          res.statusCode = 400;
          return res.end(JSON.stringify({ error: 'Datos de union invalidos' }));
        }
        const meta = await kvGet(metaKey(code));
        if (!meta) {
          res.statusCode = 404;
          return res.end(JSON.stringify({ error: 'Sala no encontrada o expirada' }));
        }
        const now = Date.now();
        const token = makeToken();
        const entry = { token, offer: body.offer, answer: null, at: now };
        let chosen = 0;

        // Atomically claim the first free (or stale unanswered) slot 1..3!
        for (const s of [1, 2, 3]) {
          const key = slotKey(code, s);
          if (await kvSetNX(key, entry)) {
            chosen = s;
            break;
          }
          const existing = await kvGet(key);
          if (!existing || (!existing.answer && now - existing.at > STALE_PENDING_MS)) {
            await kvSet(key, entry);
            chosen = s;
            break;
          }
        }
        if (!chosen) {
          res.statusCode = 409;
          return res.end(JSON.stringify({ error: 'Sala llena (4/4)' }));
        }
        // Refresh room meta TTL
        await kvSet(metaKey(code), meta);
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
        const meta = await kvGet(metaKey(code));
        if (!meta) {
          res.statusCode = 404;
          return res.end(JSON.stringify({ error: 'Sala no encontrada' }));
        }
        if (meta.hostToken && body.hostToken !== meta.hostToken) {
          res.statusCode = 403;
          return res.end(JSON.stringify({ error: 'Solo el anfitrion puede responder' }));
        }
        const key = slotKey(code, s);
        const e = await kvGet(key);
        if (!e || (body.token && e.token !== body.token)) {
          res.statusCode = 404;
          return res.end(JSON.stringify({ error: 'Solicitud expirada' }));
        }
        e.answer = body.answer;
        e.at = Date.now();
        await kvSet(key, e);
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
        const meta = await kvGet(metaKey(code));
        if (!meta) {
          res.statusCode = 200;
          return res.end(JSON.stringify({ ok: true }));
        }
        if (meta.hostToken && body.hostToken !== meta.hostToken) {
          res.statusCode = 403;
          return res.end(JSON.stringify({ error: 'No autorizado' }));
        }
        const key = slotKey(code, s);
        const e = await kvGet(key);
        if (!body.token || e?.token === body.token) {
          await kvDel(key);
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
