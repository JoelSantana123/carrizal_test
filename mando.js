'use strict';
// Smash Bros. Gamepad API support (Xbox / PlayStation / Switch / generic controllers)
// Supports customizable per-browser button remapping (localStorage), 1P Online/Local, and 2-4P Local matches!

const PAD_STORAGE_KEY = 'fcPadConfig';

const PAD_ACTIONS = [
  { id: 'attack',  label: 'GOLPE',      col: '#ff5b57' },
  { id: 'special', label: 'ESPECIAL',   col: '#4edbfb' },
  { id: 'jump',    label: 'SALTO',      col: '#5ef278' },
  { id: 'shield',  label: 'ESCUDO',     col: '#ffd338' },
  { id: 'grab',    label: 'AGARRE',     col: '#c47dff' },
  { id: 'ult',     label: 'DEFINITIVA', col: '#ff942e' },
  { id: 'taunt',   label: 'BURLA',      col: '#f6a1e2' },
  { id: 'pause',   label: 'PAUSA',      col: '#9bb4d6' },
  { id: 'none',    label: 'NADA',       col: '#636c87' },
];

const PAD_BUTTONS = [
  { idx: 0,  name: 'A / CRUZ',       short: 'A',  x: 196, y: 171, r: 10 },
  { idx: 1,  name: 'B / CIRCULO',    short: 'B',  x: 215, y: 155, r: 10 },
  { idx: 2,  name: 'X / CUADRADO',   short: 'X',  x: 177, y: 155, r: 10 },
  { idx: 3,  name: 'Y / TRIANGULO',  short: 'Y',  x: 196, y: 139, r: 10 },
  { idx: 4,  name: 'LB / L1',        short: 'LB', x: 78,  y: 112, w: 38, h: 13 },
  { idx: 5,  name: 'RB / R1',        short: 'RB', x: 186, y: 112, w: 38, h: 13 },
  { idx: 6,  name: 'LT / L2',        short: 'LT', x: 78,  y: 94,  w: 34, h: 14 },
  { idx: 7,  name: 'RT / R2',        short: 'RT', x: 186, y: 94,  w: 34, h: 14 },
  { idx: 10, name: 'L3 (STICK IZQ)', short: 'L3', x: 93,  y: 156, r: 14 },
  { idx: 11, name: 'R3 (STICK DER)', short: 'R3', x: 169, y: 196, r: 13 },
  { idx: 8,  name: 'SELECT / SHARE', short: 'SL', x: 126, y: 153, w: 16, h: 9 },
  { idx: 9,  name: 'START / OPT',    short: 'ST', x: 156, y: 153, w: 16, h: 9 },
];

const CSTICK_MODES = [
  { id: 'smash',   label: 'FUERTE (SMASH)', col: '#ff942e' },
  { id: 'tilt',    label: 'GOLPE BASICO',   col: '#ff5b57' },
  { id: 'special', label: 'ESPECIAL',       col: '#4edbfb' },
  { id: 'off',     label: 'DESACTIVADO',    col: '#636c87' },
];

const SENS_LEVELS = [
  { label: 'BAJA',   dz: 0.36 },
  { label: 'NORMAL', dz: 0.28 },
  { label: 'ALTA',   dz: 0.18 },
];

function defaultPadConfig() {
  return {
    v: 1,
    map: {
      0: 'attack',
      1: 'special',
      2: 'jump',
      3: 'jump',
      4: 'grab',
      5: 'grab',
      6: 'shield',
      7: 'shield',
      8: 'taunt',
      9: 'pause',
      10: 'ult',
      11: 'ult',
    },
    cstick: 'smash',
    tapJump: false,
    sens: 1,
  };
}

function loadPadConfig() {
  const def = defaultPadConfig();
  try {
    const raw = localStorage.getItem(PAD_STORAGE_KEY);
    if (!raw) return def;
    const d = JSON.parse(raw);
    if (!d || typeof d !== 'object') return def;
    const validActions = new Set(PAD_ACTIONS.map(a => a.id));
    if (d.map && typeof d.map === 'object') {
      for (const b of PAD_BUTTONS) {
        const val = d.map[b.idx];
        if (validActions.has(val)) def.map[b.idx] = val;
      }
    }
    if (CSTICK_MODES.some(m => m.id === d.cstick)) def.cstick = d.cstick;
    if (typeof d.tapJump === 'boolean') def.tapJump = d.tapJump;
    if (Number.isInteger(d.sens) && d.sens >= 0 && d.sens < SENS_LEVELS.length) def.sens = d.sens;
  } catch {}
  return def;
}

let padConfig = loadPadConfig();
let padSavedAt = -9;
let padPrevPage = 'settings';
let padPrevCursor = 0;
let padListen = false;
let padTestMsg = '';
let padTestAt = -9;
let padScroll = 0;

function savePadConfig() {
  try { localStorage.setItem(PAD_STORAGE_KEY, JSON.stringify(padConfig)); } catch {}
  padSavedAt = typeof now === 'number' ? now : 0;
}

function padActionInfo(id) {
  return PAD_ACTIONS.find(a => a.id === id) || PAD_ACTIONS[PAD_ACTIONS.length - 1];
}

function padConfigRows() {
  return [
    ...PAD_BUTTONS.map(b => b.name),
    'STICK DER. (C)',
    'SALTO STICK ↑',
    'SENSIBILIDAD',
  ];
}

function openPadConfig() {
  if (page !== 'padconfig') {
    padPrevPage = page;
    padPrevCursor = cursor;
  }
  padListen = false;
  padTestMsg = '';
  padScroll = 0;
  change('padconfig', 0);
}

function closePadConfig() {
  padListen = false;
  savePadConfig();
  sound('back');
  change(padPrevPage || 'settings', padPrevCursor || 0);
}

function padConfigReset() {
  padConfig = defaultPadConfig();
  padListen = false;
  savePadConfig();
  padTestMsg = 'CONTROLES RESTAURADOS!';
  padTestAt = now;
  sound('ok');
}

function padConfigToggleListen() {
  if (cursor >= PAD_BUTTONS.length) return;
  padListen = !padListen;
  sound(padListen ? 'ok' : 'back');
}

function padConfigStep(step = 1, row = cursor) {
  padListen = false;
  if (row < PAD_BUTTONS.length) {
    const b = PAD_BUTTONS[row];
    const curId = padConfig.map[b.idx] || 'none';
    const i = PAD_ACTIONS.findIndex(a => a.id === curId);
    const next = PAD_ACTIONS[(i + step + PAD_ACTIONS.length) % PAD_ACTIONS.length];
    padConfig.map[b.idx] = next.id;
    padTestMsg = b.short + ' -> ' + next.label;
    padTestAt = now;
  } else if (row === PAD_BUTTONS.length) {
    const i = CSTICK_MODES.findIndex(m => m.id === padConfig.cstick);
    const next = CSTICK_MODES[(i + step + CSTICK_MODES.length) % CSTICK_MODES.length];
    padConfig.cstick = next.id;
    padTestMsg = 'STICK DER. -> ' + next.label;
    padTestAt = now;
  } else if (row === PAD_BUTTONS.length + 1) {
    padConfig.tapJump = !padConfig.tapJump;
    padTestMsg = 'SALTO STICK ↑: ' + (padConfig.tapJump ? 'ON' : 'OFF');
    padTestAt = now;
  } else if (row === PAD_BUTTONS.length + 2) {
    padConfig.sens = (padConfig.sens + step + SENS_LEVELS.length) % SENS_LEVELS.length;
    padTestMsg = 'SENSIBILIDAD: ' + SENS_LEVELS[padConfig.sens].label;
    padTestAt = now;
  }
  savePadConfig();
  sound('nav');
}

function padConfigAccept(n = cursor) {
  if (n < 0 || n >= padConfigRows().length) return;
  cursor = n;
  padConfigStep(1, n);
}

const padSlots = [0, 1, 2, 3].map(() => ({
  active: false,
  axis: 0,
  down: false,
  guard: false,
  jumpHeld: false,
  dir: 1,
  zone: 'near',
  charging: 0,
  holdA: 0,
  spring: false,
  bite: false,
  lift: false,
  glide: false,
  prevBtn: [],
  prevC: false,
  prevTapUp: false,
  navCd: 0,
  rawAx: 0,
  rawAy: 0,
  rawCx: 0,
  rawCy: 0,
  rawBtns: [],
}));

function connectedPads() {
  if (!navigator.getGamepads) return [];
  const raw = navigator.getGamepads();
  const list = [];
  for (let i = 0; i < raw.length; i++) {
    const g = raw[i];
    if (g && g.connected) list.push(g);
  }
  return list;
}

// Map fighter slot index (0..3) -> gamepad index, or -1 if controlled by keyboard/CPU
function padIndexForSlot(slot) {
  const pads = connectedPads();
  if (!pads.length) return -1;
  if (online() || mode === 'training' || !party()) {
    return slot === mine() ? 0 : -1;
  }
  if (rules.watch || slot >= rules.humans) return -1;
  // If enough controllers for all human slots -> 1:1 mapping (Pad 0 -> J1, Pad 1 -> J2...)
  if (pads.length >= rules.humans) return slot < pads.length ? slot : -1;
  // Otherwise Keyboard+Mouse owns J1 (slot 0) and connected controllers own J2..J4!
  if (slot === 0) return -1;
  const idx = slot - 1;
  return idx < pads.length ? idx : -1;
}

function padInput(slot) {
  const idx = padIndexForSlot(slot);
  if (idx < 0) return null;
  return padSlots[idx] || null;
}

function btnDown(gp, i) {
  const b = gp.buttons?.[i];
  return !!(b && (b.pressed || b.value > 0.45));
}

function enqueueSlot(f, n, a, charge = 0) {
  if (online() && f.i === mine()) {
    if (net.side) return sendControls({ n, charge, dir: a?.dir, zone: a?.zone });
  }
  if (f.queue.length < 3) {
    f.queue.push({ n, a, charge, until: elapsed + 0.11 });
  }
}

function pollGamepads(dt) {
  const pads = connectedPads();
  const dz = (SENS_LEVELS[padConfig.sens] || SENS_LEVELS[1]).dz;

  for (let i = 0; i < 4; i++) {
    const st = padSlots[i];
    const gp = pads[i];
    if (!gp) {
      st.active = false;
      st.axis = 0;
      st.down = false;
      st.guard = false;
      st.jumpHeld = false;
      st.charging = 0;
      st.holdA = 0;
      st.spring = false;
      st.bite = false;
      st.lift = false;
      st.glide = false;
      st.rawAx = st.rawAy = st.rawCx = st.rawCy = 0;
      st.rawBtns = [];
      continue;
    }

    const ax = gp.axes?.[0] || 0;
    const ay = gp.axes?.[1] || 0;
    const cx = gp.axes?.[2] || 0;
    const cy = gp.axes?.[3] || 0;
    const dLeft = btnDown(gp, 14), dRight = btnDown(gp, 15), dUp = btnDown(gp, 12), dDown = btnDown(gp, 13);

    const sx = dRight ? 1 : dLeft ? -1 : Math.abs(ax) > dz ? Math.sign(ax) : 0;
    const sy = dDown ? 1 : dUp ? -1 : Math.abs(ay) > dz ? ay : 0;

    const cur = [];
    for (let k = 0; k < 16; k++) cur[k] = btnDown(gp, k);
    st.rawAx = ax; st.rawAy = ay; st.rawCx = cx; st.rawCy = cy; st.rawBtns = cur;

    const just = idx => cur[idx] && !st.prevBtn[idx];
    const released = idx => !cur[idx] && !!st.prevBtn[idx];

    const anyPressed = cur.some(Boolean) || Math.abs(ax) > 0.3 || Math.abs(ay) > 0.3 || Math.abs(cx) > 0.45 || Math.abs(cy) > 0.45;
    if (anyPressed) st.active = true;

    // Special interactive handling on the Smash-style Gamepad Config screen!
    if (page === 'padconfig') {
      if (i === 0) {
        st.navCd = Math.max(0, st.navCd - dt);
        if (padListen) {
          // Capture any newly pressed remappable button and swap its action with the selected row!
          const pressed = PAD_BUTTONS.find(b => just(b.idx));
          if (pressed) {
            if (cursor < PAD_BUTTONS.length) {
              const targetBtn = PAD_BUTTONS[cursor];
              const act = padConfig.map[targetBtn.idx] || 'none';
              const prevOther = padConfig.map[pressed.idx] || 'none';
              padConfig.map[pressed.idx] = act;
              if (pressed.idx !== targetBtn.idx) padConfig.map[targetBtn.idx] = prevOther;
              cursor = PAD_BUTTONS.indexOf(pressed);
              padTestMsg = 'ASIGNADO: ' + pressed.short + ' -> ' + padActionInfo(act).label;
              padTestAt = now;
              savePadConfig();
              sound('ok');
            }
            padListen = false;
          }
          st.prevBtn = cur;
          continue;
        }

        // Live button test + quick jump to pressed button
        const pressedBtn = PAD_BUTTONS.find(b => just(b.idx));
        if (pressedBtn) {
          const act = padActionInfo(padConfig.map[pressedBtn.idx]);
          padTestMsg = 'PRUEBA: ' + pressedBtn.short + ' -> ' + act.label;
          padTestAt = now;
          if (pressedBtn.idx === 9) {
            closePadConfig();
            st.prevBtn = cur;
            continue;
          }
          cursor = PAD_BUTTONS.indexOf(pressedBtn);
          sound('nav');
        }
        if (st.navCd <= 0) {
          if (sy < -0.55) { navigate(-1); st.navCd = 0.16; }
          else if (sy > 0.55) { navigate(1); st.navCd = 0.16; }
          else if (sx < 0) { padConfigStep(-1); st.navCd = 0.18; }
          else if (sx > 0) { padConfigStep(1); st.navCd = 0.18; }
        }
      }
      st.prevBtn = cur;
      st.charging = 0;
      st.holdA = 0;
      continue;
    }

    // Menu navigation using Pad 0
    if (page !== 'fight') {
      st.navCd = Math.max(0, st.navCd - dt);
      if (i === 0) {
        if (st.navCd <= 0) {
          if (sx < 0) {
            if (page === 'select' && typeof moveSelectCursor === 'function') moveSelectCursor(-1, 0);
            else navigate(-1);
            st.navCd = 0.17;
          } else if (sx > 0) {
            if (page === 'select' && typeof moveSelectCursor === 'function') moveSelectCursor(1, 0);
            else navigate(1);
            st.navCd = 0.17;
          } else if (sy < -0.5) {
            if (page === 'select' && typeof moveSelectCursor === 'function') moveSelectCursor(0, -1);
            else navigate(-1);
            st.navCd = 0.17;
          } else if (sy > 0.5) {
            if (page === 'select' && typeof moveSelectCursor === 'function') moveSelectCursor(0, 1);
            else navigate(1);
            st.navCd = 0.17;
          }
        }
        if (just(0) || just(9)) accept();
        if (just(1)) back();
        if ((page === 'select' || page === 'gallery') && cursor < selectableCount()) {
          if (just(4)) stepPreviewSkin(visibleIdAt(cursor), -1);
          if (just(5)) stepPreviewSkin(visibleIdAt(cursor), 1);
        }
        if (page === 'select' && !online() && just(2)) quickFight();
        if (page === 'select' && !online() && just(3)) matchRule(1);
      }
      st.prevBtn = cur;
      st.charging = 0;
      st.holdA = 0;
      continue;
    }

    // Fight controls for the slot mapped to gamepad `i`
    let targetSlot = -1;
    for (let s = 0; s < players.length; s++) {
      if (padIndexForSlot(s) === i) { targetSlot = s; break; }
    }
    if (targetSlot < 0 || !players[targetSlot]) {
      st.prevBtn = cur;
      continue;
    }

    const f = players[targetSlot];

    // Custom action query helpers based on user's saved padConfig!
    const actDown = act => PAD_BUTTONS.some(b => padConfig.map[b.idx] === act && cur[b.idx]);
    const actJust = act => PAD_BUTTONS.some(b => padConfig.map[b.idx] === act && just(b.idx));
    const actReleased = act => !actDown(act) && PAD_BUTTONS.some(b => padConfig.map[b.idx] === act && released(b.idx));

    if (actJust('pause')) {
      if (online()) onlineAction(0);
      else change('pause');
      st.prevBtn = cur;
      continue;
    }

    const bAtk = actDown('attack');
    const bSpc = actDown('special');
    const bJmp = actDown('jump');
    const bShd = actDown('shield');
    const bGrb = actDown('grab');

    const dir = sx || st.dir || f.face;
    const zone = sy < -0.48 ? 'up' : sy > 0.48 ? 'down' : Math.abs(sx) > 0 ? 'side' : 'near';
    st.axis = sx;
    st.down = sy > 0.55;
    st.guard = bShd;
    st.jumpHeld = bJmp || (padConfig.tapJump && sy < -0.68);
    st.dir = dir;
    st.zone = zone;
    st.spring = bSpc && zone === 'up';
    st.bite = bSpc && zone === 'side';
    st.lift = bJmp || bSpc;
    st.glide = bJmp || bAtk || bSpc;

    const a = { dir, zone, axis: sx };

    // Tap Jump (optional Smash stick-up jump)
    const tapUpNow = padConfig.tapJump && ay < -0.68;
    const tapUpJust = tapUpNow && !st.prevTapUp;
    st.prevTapUp = tapUpNow;

    // Jump
    if (actJust('jump') || tapUpJust) {
      st.holdA = 0;
      st.charging = 0;
      enqueueSlot(f, 2, a);
    }

    // Dodge (Shield just pressed while tilting stick or in air)
    if (actJust('shield') && (!f.ground || sx !== 0 || st.down)) {
      enqueueSlot(f, 14, a);
    }

    // Grab (or double-grab / attack+special combo at 100% energy -> Ultimate)
    if (actJust('grab')) {
      const grabCount = PAD_BUTTONS.filter(b => padConfig.map[b.idx] === 'grab' && cur[b.idx]).length;
      if (grabCount >= 2 && f.energy >= 100) enqueueSlot(f, 11, a);
      else enqueueSlot(f, 13, a);
    }

    // Ultimate (dedicated button OR Attack+Special simultaneously at 100% energy)
    if (actJust('ult') || (f.energy >= 100 && bAtk && bSpc && (actJust('attack') || actJust('special')))) {
      enqueueSlot(f, 11, a);
    }

    // Taunt
    if (actJust('taunt')) enqueueSlot(f, 12, a);

    // Special
    if (actJust('special')) {
      if (f.p.id === 3 && f.pharma > 0) {
        const b = nearestEnemy(f);
        if (b) carmenFirePharma(f, b.x, b.y - 60);
      } else {
        enqueueSlot(f, specialIndex(f, a), a);
      }
    }

    // Basic Attack & Hold-to-Charge Smash
    if (actJust('attack')) {
      if (f.p.id === 3 && f.pharma > 0) {
        const b = nearestEnemy(f);
        if (b) carmenFirePharma(f, b.x, b.y - 60);
      } else if (f.ledge || !f.ground || f.carrying || (f.p.id === 12 && f.cameraMode)) {
        enqueueSlot(f, 4, a);
      } else {
        st.holdA = 0.001;
      }
    }
    if (bAtk && st.holdA > 0) {
      if (!f.ground || f.stun || f.move || f.lag) {
        st.holdA = 0;
        st.charging = 0;
      } else {
        st.holdA += dt;
        st.charging = st.holdA >= 0.14 ? Math.max(0.01, saturate((st.holdA - 0.14) / 0.79)) : 0;
        if (st.holdA >= 1.35) {
          enqueueSlot(f, 5, a, st.charging);
          st.holdA = 0;
          st.charging = 0;
        }
      }
    }
    if (actReleased('attack') && st.holdA > 0) {
      const c = st.charging;
      enqueueSlot(f, c > 0 ? 5 : 4, a, c);
      st.holdA = 0;
      st.charging = 0;
    }

    // Right Stick (C-Stick!) -> configurable Smash / Tilt / Special / Off!
    const cMag = Math.hypot(cx, cy);
    if (padConfig.cstick !== 'off' && cMag > 0.62 && !st.prevC) {
      const cZone = Math.abs(cy) > Math.abs(cx) ? (cy < 0 ? 'up' : 'down') : 'side';
      const cDir = Math.abs(cx) > 0.25 ? Math.sign(cx) : f.face;
      const ca = { dir: cDir, zone: cZone, axis: sx };
      if (padConfig.cstick === 'special') {
        enqueueSlot(f, specialIndex(f, ca), ca);
      } else if (padConfig.cstick === 'tilt') {
        enqueueSlot(f, 4, ca, 0);
      } else {
        enqueueSlot(f, f.ground ? 5 : 4, ca, f.ground ? 0.36 : 0);
      }
      st.prevC = true;
    } else if (cMag < 0.32) {
      st.prevC = false;
    }

    st.prevBtn = cur;
  }
}

// Smash Bros. style interactive Gamepad Configuration screen
function drawPadDiagram(t, st, selBtnIdx) {
  const pulse = 0.5 + 0.5 * Math.sin(t * 9);
  const actCol = idx => padActionInfo(padConfig.map[idx]).col;
  const pressed = idx => !!st?.rawBtns?.[idx];

  // Controller silhouette (modern ergonomic gamepad)
  ctx.save();
  // Triggers LT / RT
  for (const idx of [6, 7]) {
    const b = PAD_BUTTONS.find(u => u.idx === idx);
    const sel = selBtnIdx === idx, pr = pressed(idx);
    const col = pr ? paper : sel ? menuGold : actCol(idx);
    rect(ctx, b.x - b.w / 2 - 2, b.y - b.h / 2 - 2, b.w + 4, b.h + 4, ink);
    rect(ctx, b.x - b.w / 2, b.y - b.h / 2, b.w, b.h, col);
    label(b.short, b.x, b.y - 3, 1, ink, 'center', 1);
    menuAction(b.x - b.w / 2 - 2, b.y - b.h / 2 - 2, b.w + 4, b.h + 4, () => { cursor = PAD_BUTTONS.indexOf(b); sound('nav'); });
  }
  // Bumpers LB / RB
  for (const idx of [4, 5]) {
    const b = PAD_BUTTONS.find(u => u.idx === idx);
    const sel = selBtnIdx === idx, pr = pressed(idx);
    const col = pr ? paper : sel ? menuGold : actCol(idx);
    rect(ctx, b.x - b.w / 2 - 2, b.y - b.h / 2 - 2, b.w + 4, b.h + 4, ink);
    rect(ctx, b.x - b.w / 2, b.y - b.h / 2, b.w, b.h, col);
    label(b.short, b.x, b.y - 3, 1, ink, 'center', 1);
    menuAction(b.x - b.w / 2 - 2, b.y - b.h / 2 - 2, b.w + 4, b.h + 4, () => { cursor = PAD_BUTTONS.indexOf(b); sound('nav'); });
  }

  // Main controller body & grips
  ctx.fillStyle = '#151c36';
  ctx.strokeStyle = '#53689c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(64, 124);
  ctx.lineTo(222, 124);
  ctx.quadraticCurveTo(246, 126, 252, 162);
  ctx.quadraticCurveTo(258, 224, 232, 236);
  ctx.quadraticCurveTo(212, 240, 194, 208);
  ctx.lineTo(92, 208);
  ctx.quadraticCurveTo(74, 240, 54, 236);
  ctx.quadraticCurveTo(28, 224, 34, 162);
  ctx.quadraticCurveTo(40, 126, 64, 124);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner accent plate
  ctx.fillStyle = '#1d2749';
  ctx.beginPath();
  ctx.roundRect ? ctx.roundRect(58, 131, 170, 68, 16) : ctx.rect(58, 131, 170, 68);
  ctx.fill();

  // D-Pad (bottom-left)
  const dx = 114, dy = 195;
  rect(ctx, dx - 12, dy - 4, 24, 8, '#36446c');
  rect(ctx, dx - 4, dy - 12, 8, 24, '#36446c');
  if (st?.rawBtns?.[12]) rect(ctx, dx - 3, dy - 11, 6, 8, menuBlue);
  if (st?.rawBtns?.[13]) rect(ctx, dx - 3, dy + 3, 6, 8, menuBlue);
  if (st?.rawBtns?.[14]) rect(ctx, dx - 11, dy - 3, 8, 6, menuBlue);
  if (st?.rawBtns?.[15]) rect(ctx, dx + 3, dy - 3, 8, 6, menuBlue);

  // Left Stick (L3) & Right Stick (R3 / C-Stick)
  for (const [idx, ox, oy, tag, isC] of [
    [10, (st?.rawAx || 0) * 6, (st?.rawAy || 0) * 6, 'L', false],
    [11, (st?.rawCx || 0) * 6, (st?.rawCy || 0) * 6, 'C', true],
  ]) {
    const b = PAD_BUTTONS.find(u => u.idx === idx);
    const sel = selBtnIdx === idx || (isC && cursor === PAD_BUTTONS.length);
    const pr = pressed(idx);
    oval(ctx, b.x, b.y, b.r + 3, b.r + 3, ink);
    oval(ctx, b.x, b.y, b.r + 1, b.r + 1, sel ? menuGold : '#344166');
    const col = pr ? paper : sel ? menuGold : isC ? (CSTICK_MODES.find(m => m.id === padConfig.cstick)?.col || '#50608a') : actCol(idx);
    oval(ctx, b.x + ox, b.y + oy, b.r - 3, b.r - 3, col);
    label(tag, b.x + ox, b.y + oy - 3, 1, ink, 'center', 1);
    menuAction(b.x - b.r - 2, b.y - b.r - 2, b.r * 2 + 4, b.r * 2 + 4, () => { cursor = PAD_BUTTONS.indexOf(b); sound('nav'); });
  }

  // Select & Start
  for (const idx of [8, 9]) {
    const b = PAD_BUTTONS.find(u => u.idx === idx);
    const sel = selBtnIdx === idx, pr = pressed(idx);
    const col = pr ? paper : sel ? menuGold : actCol(idx);
    rect(ctx, b.x - b.w / 2 - 1, b.y - b.h / 2 - 1, b.w + 2, b.h + 2, ink);
    rect(ctx, b.x - b.w / 2, b.y - b.h / 2, b.w, b.h, col);
    label(b.short, b.x, b.y - 3, 1, ink);
    menuAction(b.x - b.w / 2 - 2, b.y - b.h / 2 - 2, b.w + 4, b.h + 4, () => { cursor = PAD_BUTTONS.indexOf(b); sound('nav'); });
  }

  // Face Buttons (A, B, X, Y)
  for (const idx of [0, 1, 2, 3]) {
    const b = PAD_BUTTONS.find(u => u.idx === idx);
    const sel = selBtnIdx === idx, pr = pressed(idx);
    const col = pr ? paper : sel ? menuGold : actCol(idx);
    oval(ctx, b.x, b.y, b.r + (sel ? 3 + pulse * 1.5 : 2), b.r + (sel ? 3 + pulse * 1.5 : 2), sel ? paper : ink);
    oval(ctx, b.x, b.y, b.r, b.r, col);
    label(b.short, b.x, b.y - 3, 1, ink, 'center', 1);
    menuAction(b.x - b.r - 2, b.y - b.r - 2, b.r * 2 + 4, b.r * 2 + 4, () => { cursor = PAD_BUTTONS.indexOf(b); sound('nav'); });
  }

  // Highlight ring around selected button
  if (selBtnIdx >= 0) {
    const b = PAD_BUTTONS.find(u => u.idx === selBtnIdx);
    if (b) {
      ctx.strokeStyle = menuGold;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(b.x, b.y, (b.r || Math.max(b.w, b.h) / 2) + 5 + pulse * 2, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawPadConfig(t) {
  menuPanel(0, 0, 640, 360, '#1c2d5c', '#090e24');
  menuShape('#101733', 0, 0, 640, 0, 640, 42, 0, 42);
  menuShape(menuGold, 0, 41, 640, 41, 640, 43, 0, 43);
  menuText('Configurar Mando', 16, 21, 22, paper, 'left', 340);

  const pads = connectedPads();
  const hasPad = pads.length > 0;
  const padName = hasPad ? String(pads[0].id || 'MANDO').replace(/\s*\(.*?\)\s*/g, ' ').trim().slice(0, 26) : 'CONECTA Y PULSA UN BOTON';

  // Connection badge top-right
  rect(ctx, 372, 10, 254, 22, '#182448');
  oval(ctx, 384, 21, 4.5, 4.5, hasPad ? '#5ef278' : menuGold);
  label(hasPad ? padName : 'SIN MANDO DETECTADO', 395, 18, 1, hasPad ? '#9effac' : menuGold, 'left');

  // Saved indicator
  if (now - padSavedAt < 1.8) {
    rect(ctx, 258, 11, 104, 20, '#0f3d28');
    label('GUARDADO!', 310, 18, 1, '#5ef278', 'center', 1);
  }

  // Left card: Interactive Smash-style controller diagram + live test + quick actions
  rect(ctx, 14, 52, 258, 276, ink);
  menuPanel(16, 54, 254, 272, '#212d52', '#121830');

  const selBtn = cursor < PAD_BUTTONS.length ? PAD_BUTTONS[cursor] : null;
  const selAction = selBtn ? padActionInfo(padConfig.map[selBtn.idx]) : null;
  label(selBtn ? selBtn.name + ' -> ' + selAction.label : padConfigRows()[cursor] || '', 143, 64, 1, selBtn ? selAction.col : menuGold, 'center', 1);

  drawPadDiagram(t, padSlots[0], selBtn ? selBtn.idx : -1);

  // Live capture / test strip below controller
  if (padListen) {
    rect(ctx, 24, 246, 238, 24, '#5e2b11');
    rect(ctx, 25, 247, 236, 22, '#913c10');
    label('PULSA UN BOTON EN EL MANDO...', 143, 255, 1, paper, 'center', 1);
  } else {
    rect(ctx, 24, 246, 238, 24, '#0f162e');
    const msg = now - padTestAt < 3.5 && padTestMsg ? padTestMsg : (hasPad ? 'PULSA BOTONES PARA PROBARLOS' : 'CAMBIA CON < > O CLIC');
    label(msg, 143, 255, 1, now - padTestAt < 3.5 ? menuBlue : '#99a8cb');
  }

  // Left quick buttons: Detect / Reset / Done
  const qBtn = (x, y, w, h, txt, bg, fg, fn) => {
    rect(ctx, x, y, w, h, ink);
    rect(ctx, x + 2, y + 2, w - 4, h - 4, bg);
    label(txt, x + w / 2, y + 8, 1, fg, 'center', 1);
    menuAction(x, y, w, h, fn);
  };
  qBtn(24, 276, 116, 22, padListen ? 'CANCELAR' : 'C: CAPTURAR', padListen ? menuRed : '#2e4478', paper, padConfigToggleListen);
  qBtn(146, 276, 116, 22, 'RESTAURAR', '#3e2d4d', '#ffb4c8', padConfigReset);
  qBtn(24, 302, 238, 20, 'GUARDAR Y VOLVER', menuGold, ink, closePadConfig);

  // Right card: Scrollable button & option remapping list
  const rows = padConfigRows();
  const visible = 10;
  if (cursor < padScroll) padScroll = cursor;
  if (cursor >= padScroll + visible) padScroll = cursor - visible + 1;
  padScroll = Math.max(0, Math.min(rows.length - visible, padScroll));

  rect(ctx, 282, 52, 344, 276, ink);
  menuPanel(284, 54, 340, 272, '#1a2444', '#10162c');

  for (let v = 0; v < visible; v++) {
    const i = padScroll + v;
    if (i >= rows.length) break;
    const y = 60 + v * 26;
    const sel = i === cursor;
    rect(ctx, 290, y, 322, 23, sel ? '#34497e' : '#161f3b');
    if (sel) rect(ctx, 290, y, 4, 23, menuGold);

    label(rows[i], 300, y + 8, 1, sel ? menuGold : paper, 'left', sel ? 1 : 0);

    let valText = '', valCol = paper;
    if (i < PAD_BUTTONS.length) {
      const info = padActionInfo(padConfig.map[PAD_BUTTONS[i].idx]);
      valText = info.label; valCol = info.col;
    } else if (i === PAD_BUTTONS.length) {
      const m = CSTICK_MODES.find(x => x.id === padConfig.cstick) || CSTICK_MODES[0];
      valText = m.label; valCol = m.col;
    } else if (i === PAD_BUTTONS.length + 1) {
      valText = padConfig.tapJump ? 'ON' : 'OFF';
      valCol = padConfig.tapJump ? '#5ef278' : '#7b86a8';
    } else {
      valText = (SENS_LEVELS[padConfig.sens] || SENS_LEVELS[1]).label;
      valCol = menuBlue;
    }

    // Left arrow <
    rect(ctx, 456, y + 2, 20, 19, sel ? '#243563' : '#111831');
    label('<', 466, y + 8, 1, sel ? menuGold : '#8b99be', 'center', 1);
    menuAction(456, y + 2, 20, 19, () => { cursor = i; padConfigStep(-1, i); });

    // Action badge (click advances)
    rect(ctx, 478, y + 2, 110, 19, ink);
    rect(ctx, 479, y + 3, 108, 17, valCol + '33');
    rect(ctx, 479, y + 3, 4, 17, valCol);
    label(valText, 535, y + 8, 1, valCol, 'center', 1);
    menuAction(478, y + 2, 110, 19, () => { cursor = i; padConfigStep(1, i); });

    // Right arrow >
    rect(ctx, 590, y + 2, 20, 19, sel ? '#243563' : '#111831');
    label('>', 600, y + 8, 1, sel ? menuGold : '#8b99be', 'center', 1);
    menuAction(590, y + 2, 20, 19, () => { cursor = i; padConfigStep(1, i); });

    // Row hover/click on label side
    targets.push({ x: 290, y, w: 164, h: 23, n: i });
  }

  // Scrollbar track
  const trackH = 258, thumbH = Math.max(30, trackH * (visible / rows.length));
  const thumbY = 60 + (trackH - thumbH) * (padScroll / Math.max(1, rows.length - visible));
  rect(ctx, 616, 60, 4, trackH, '#10162c');
  rect(ctx, 616, thumbY, 4, thumbH, menuGold);

  footer('↑ ↓ ELEGIR    ← → CAMBIAR    C CAPTURAR BOTON    ESC GUARDAR Y VOLVER');
}
