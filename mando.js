'use strict';
// Smash Bros. Gamepad API support (Xbox / PlayStation / Switch / generic controllers)
// Supports 1P Gamepad, Keyboard+Mouse vs Gamepad (2P), and 2-4P Local Gamepad matches!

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
  navCd: 0,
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
    if (mine()) return sendControls({ n, charge });
  }
  if (f.queue.length < 3) {
    f.queue.push({ n, a, charge, until: elapsed + 0.11 });
  }
}

function pollGamepads(dt) {
  const pads = connectedPads();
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
      continue;
    }

    const ax = gp.axes?.[0] || 0;
    const ay = gp.axes?.[1] || 0;
    const cx = gp.axes?.[2] || 0;
    const cy = gp.axes?.[3] || 0;
    const dLeft = btnDown(gp, 14), dRight = btnDown(gp, 15), dUp = btnDown(gp, 12), dDown = btnDown(gp, 13);

    const sx = dRight ? 1 : dLeft ? -1 : Math.abs(ax) > 0.28 ? Math.sign(ax) : 0;
    const sy = dDown ? 1 : dUp ? -1 : Math.abs(ay) > 0.28 ? ay : 0;

    const bA = btnDown(gp, 0);
    const bB = btnDown(gp, 1);
    const bX = btnDown(gp, 2);
    const bY = btnDown(gp, 3);
    const bLB = btnDown(gp, 4);
    const bRB = btnDown(gp, 5);
    const bLT = btnDown(gp, 6);
    const bRT = btnDown(gp, 7);
    const bSel = btnDown(gp, 8);
    const bStart = btnDown(gp, 9);
    const bL3 = btnDown(gp, 10);
    const bR3 = btnDown(gp, 11);

    const cur = [bA, bB, bX, bY, bLB, bRB, bLT, bRT, bSel, bStart, bL3, bR3, dUp, dDown, dLeft, dRight];
    const just = idx => cur[idx] && !st.prevBtn[idx];
    const released = idx => !cur[idx] && !!st.prevBtn[idx];

    const anyPressed = cur.some(Boolean) || Math.abs(ax) > 0.3 || Math.abs(ay) > 0.3 || Math.abs(cx) > 0.45 || Math.abs(cy) > 0.45;
    if (anyPressed) st.active = true;

    // Menu navigation using Pad 0 (or any pad on non-fight pages)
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
        if ((page === 'select' || page === 'gallery') && cursor < roster.length) {
          if (just(4)) stepPreviewSkin(cursor, -1);
          if (just(5)) stepPreviewSkin(cursor, 1);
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
    if (just(9)) {
      if (online()) onlineAction(0);
      else change('pause');
      st.prevBtn = cur;
      continue;
    }

    const dir = sx || st.dir || f.face;
    const zone = sy < -0.48 ? 'up' : sy > 0.48 ? 'down' : Math.abs(sx) > 0 ? 'side' : 'near';
    st.axis = sx;
    st.down = sy > 0.55;
    st.guard = bLT || bRT;
    st.jumpHeld = bX || bY;
    st.dir = dir;
    st.zone = zone;
    st.spring = bB && zone === 'up';
    st.bite = bB && zone === 'side';
    st.lift = bX || bY || bB;
    st.glide = bX || bY || bA || bB;

    const a = { dir, zone, axis: sx };

    // Jump (X or Y)
    if (just(2) || just(3)) {
      st.holdA = 0;
      st.charging = 0;
      enqueueSlot(f, 2, a);
    }

    // Dodge (LT/RT just pressed while tilting stick or in air)
    if ((just(6) || just(7)) && (!f.ground || sx !== 0 || st.down)) {
      enqueueSlot(f, 14, a);
    }

    // Grab (LB or RB tap)
    if (just(4) || just(5)) {
      if (bLB && bRB && f.energy >= 100) enqueueSlot(f, 11, a);
      else enqueueSlot(f, 13, a);
    }

    // Ultimate (L3/R3 or A+B together when full energy)
    if ((just(10) || just(11)) || (f.energy >= 100 && bA && bB && (just(0) || just(1)))) {
      enqueueSlot(f, 11, a);
    }

    // Taunt (Select)
    if (just(8)) enqueueSlot(f, 12, a);

    // Special (B button)
    if (just(1)) {
      if (f.p.id === 3 && f.pharma > 0) {
        const b = nearestEnemy(f);
        if (b) carmenFirePharma(f, b.x, b.y - 60);
      } else {
        enqueueSlot(f, specialIndex(f, a), a);
      }
    }

    // Basic Attack & Hold-to-Charge Smash (A button)
    if (just(0)) {
      if (f.p.id === 3 && f.pharma > 0) {
        const b = nearestEnemy(f);
        if (b) carmenFirePharma(f, b.x, b.y - 60);
      } else if (f.ledge || !f.ground || f.carrying || (f.p.id === 12 && f.cameraMode)) {
        enqueueSlot(f, 4, a);
      } else {
        st.holdA = 0.001;
      }
    }
    if (bA && st.holdA > 0) {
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
    if (released(0) && st.holdA > 0) {
      const c = st.charging;
      enqueueSlot(f, c > 0 ? 5 : 4, a, c);
      st.holdA = 0;
      st.charging = 0;
    }

    // Right Stick (C-Stick!) -> instant directional aerial or Smash attack!
    const cMag = Math.hypot(cx, cy);
    if (cMag > 0.62 && !st.prevC) {
      const cZone = Math.abs(cy) > Math.abs(cx) ? (cy < 0 ? 'up' : 'down') : 'side';
      const cDir = Math.abs(cx) > 0.25 ? Math.sign(cx) : f.face;
      const ca = { dir: cDir, zone: cZone, axis: sx };
      enqueueSlot(f, f.ground ? 5 : 4, ca, f.ground ? 0.36 : 0);
      st.prevC = true;
    } else if (cMag < 0.32) {
      st.prevC = false;
    }

    st.prevBtn = cur;
  }
}
