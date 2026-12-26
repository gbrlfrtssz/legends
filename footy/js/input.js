// Touch stick and buttons, plus keyboard for a computer.
window.FL = window.FL || {};
FL.input = (() => {
  const st = { mx: 0, my: 0 },
    edge = {},
    keys = {};
  let kick0 = 0;
  // tap = first action on release; hold = second action, fires by itself once held long enough
  const HOLD = 230,
    held = {},
    holdOn = (id, tap, long) => {
      holdOff(id, true);
      held[id] = {
        tap,
        t: setTimeout(() => {
          delete held[id];
          long();
        }, HOLD)
      };
    },
    holdOff = (id, cancel) => {
      const h = held[id];
      if (!h) return;
      clearTimeout(h.t);
      delete held[id];
      if (!cancel) h.tap();
    };
  const press = (k, v = true) => {
      edge[k] = v;
    },
    kickDown = () => {
      if (!kick0) kick0 = performance.now();
    },
    power = () => (kick0 ? Math.min(1, (performance.now() - kick0) / 850) : 0),
    kickUp = () => {
      if (kick0) {
        edge.kick = 1;
        kick0 = 0;
      }
    };
  const PASS = { b1: -1, KeyJ: -1, KeyQ: -1, b2: 1, KeyK: 1, KeyE: 1 },
    // a pass button that is down and not yet released, so the match knows the pass was asked for before a tackle
    ready = () => PASS[Object.keys(held).find((id) => PASS[id])] || 0,
    // the match already sent that pass: letting go of the button must not send another
    passed = () => {
      for (const id in PASS) holdOff(id, true);
      delete edge.up;
      delete edge.down;
    };
  const read = () => {
    let mx = st.mx,
      my = st.my;
    if (keys.ArrowLeft || keys.KeyA) mx -= 1;
    if (keys.ArrowRight || keys.KeyD) mx += 1;
    if (keys.ArrowUp || keys.KeyW) my -= 1;
    if (keys.ArrowDown || keys.KeyS) my += 1;
    const l = Math.hypot(mx, my);
    if (l > 1) {
      mx /= l;
      my /= l;
    }
    const o = { mx, my, aim: !!kick0 && performance.now() - kick0 > 140, ready: ready(), ...edge };
    for (const k in edge) delete edge[k];
    return o;
  };
  const clear = () => {
    st.mx = st.my = 0;
    kick0 = 0;
    for (const k in held) holdOff(k, true);
    for (const k in edge) delete edge[k];
    for (const k in keys) delete keys[k];
  };
  addEventListener('keydown', (e) => {
    if (!document.body.classList.contains('playing')) return;
    if (e.code === 'Escape' || e.code === 'KeyP') {
      if (!e.repeat) FL.ui.pause();
      return;
    }
    if (e.repeat) {
      if (/Arrow|Space/.test(e.code)) e.preventDefault();
      return;
    }
    keys[e.code] = 1;
    const att = FL.ui.attacking;
    if (/Arrow|Space/.test(e.code)) e.preventDefault();
    switch (e.code) {
      case 'KeyJ':
      case 'KeyQ':
        if (att)
          holdOn(
            e.code,
            () => press('up'),
            () => press('up', 2)
          );
        else press('sw');
        break;
      case 'KeyK':
      case 'KeyE':
        if (att)
          holdOn(
            e.code,
            () => press('down'),
            () => press('down', 2)
          );
        break;
      case 'KeyL':
      case 'Space':
        press('tap');
        if (att || (FL.ui.m && FL.ui.m.cat)) press('special');
        else
          holdOn(
            e.code,
            () => press('special'),
            () => press('hit')
          );
        break;
      case 'KeyI':
        if (att) kickDown();
        break;
      case 'KeyO':
        press('fg');
        break;
      case 'KeyX':
        press('cancel');
    }
  });
  addEventListener('keyup', (e) => {
    delete keys[e.code];
    holdOff(e.code);
    if (e.code === 'KeyI') kickUp();
  });
  addEventListener('blur', clear);
  return { st, press, holdOn, holdOff, kickDown, kickUp, power, read, passed, clear };
})();
