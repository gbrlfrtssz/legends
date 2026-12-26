// The TV side of the race: opening shot, team radio, flags, sector times and the replay of your best pass.
(() => {
  const $ = (s) => document.querySelector(s),
    cl = (v, a, b) => Math.max(a, Math.min(b, v)),
    nice = (c) => c.name[0] + c.name.slice(1).toLowerCase();
  const TV = (PL.tv = { on: true, radio: true });
  let r,
    V,
    team,
    q = [],
    cur = null,
    left = 0,
    said = {},
    t = 0,
    quiet = 0,
    near = { b: 0, a: 0 },
    ring = [],
    n = 0,
    tick = 0,
    want = null,
    best = null,
    secT = 0,
    flagT = 0;
  // a small pixel face with a headset, drawn in the team's colour
  const face = (open) => {
    const g = $('#rf').getContext('2d'),
      R = (x, y, w, h, c) => {
        g.fillStyle = c;
        g.fillRect(x, y, w, h);
      };
    R(0, 0, 24, 24, team.bg && team.bg[0] === '#' ? team.bg : '#1F6FD6');
    R(3, 18, 18, 6, '#14121C');
    R(4, 19, 16, 5, team.b === '#FFFFFF' ? team.a : team.b);
    R(6, 4, 12, 15, '#14121C');
    R(7, 5, 10, 13, '#D9A066');
    R(6, 3, 12, 4, '#4A2E1E');
    R(7, 2, 10, 2, '#4A2E1E');
    R(4, 8, 3, 6, '#14121C');
    R(17, 8, 3, 6, '#14121C');
    R(5, 9, 1, 4, team.c);
    R(18, 9, 1, 4, team.c);
    R(9, 9, 2, 2, '#14121C');
    R(13, 9, 2, 2, '#14121C');
    R(10, 14, 4, open ? 3 : 1, '#5A1E1E');
    R(6, 14, 1, 3, '#14121C');
    R(7, 16, 3, 1, '#14121C');
  };
  TV.reset = (race, view) => {
    r = race;
    V = view;
    team = r.me.t;
    q = [];
    cur = null;
    left = 0;
    said = {};
    t = 0;
    quiet = 0;
    near = { b: 0, a: 0 };
    ring = [];
    n = 0;
    tick = 0;
    want = best = null;
    secT = flagT = 0;
    $('#radio').classList.remove('on');
    $('#flag').className = 'px';
    $('#sec').className = 'sk';
    document.querySelectorAll('#sec i').forEach((e) => {
      e.className = '';
    });
    $('#sec span').textContent = '';
    $('#rep').classList.remove('on');
    if (!r.quali) V.onThunder = () => FL.sound.play('thunder');
  };
  // p: 2 = now, 1 = next. key: say it again only after "again" seconds
  const say = (TV.say = (text, p = 0, key = text, again = 28) => {
    if (!TV.radio || (said[key] ?? -99) + again > t || (!p && (cur || q.length || quiet > 0))) return;
    said[key] = t;
    if (p === 2) {
      q = [];
      cur = null;
    }
    q.push(text);
    if (q.length > 2) q.shift();
  });
  const flag = (text, cls, d) => {
    const e = $('#flag');
    e.textContent = text;
    e.className = 'px on ' + cls;
    flagT = d;
  };
  TV.event = (e) => {
    const me = r.me;
    switch (e.e) {
      case 'start':
        V.wheelspin = e.hi ? 1 : 0;
        break;
      case 'go':
        V.cheer = 1;
        break;
      case 'pos':
        if (e.up) {
          if (!e.who.out && !e.who.spin && !e.who.pit && !r.sc && r.clock > 5 && Math.abs(r.gapTo(e.who, me)) < 14) {
            const s =
              1 +
              (22 - e.pos) * 0.09 +
              (me.over ? 1 : me.boost ? 0.5 : 0) +
              (e.pos === 1 ? 3 : 0) +
              (me.lap >= r.laps ? 1.5 : 0) +
              (Math.abs(e.who.x - me.x) < 0.5 ? 0.6 : 0);
            if (!want || s > want.s) want = { s, at: tick + 105, who: e.who, pos: e.pos };
          }
          const i = r.seg(me.s);
          if (r.tr.stL[i] || r.tr.stR[i]) V.cheer = 1;
          if (e.pos === 1) say('P1! You lead the race!', 1, 'lead', 40);
        }
        break;
      case 'bits':
        V.bits(e.c, e.n);
        break;
      case 'dmg':
        if (e.first) {
          say('Front wing damage. Box, box!', 2, 'dmg', 5);
          V.bump(0.8);
          FL.sound.play('crash');
        }
        break;
      case 'wall':
        if (e.big) {
          for (let i = 0; i < 16; i++) V.spark(me, 1);
        }
        break;
      case 'spin':
        flag('YELLOW FLAG', 'y', 99);
        say(
          e.kind === 'engine' ? `${nice(e.c)} has lost his engine. Yellow flag.` : `${nice(e.c)} is in the wall. Yellow flag.`,
          1,
          'spin' + e.c.i
        );
        FL.sound.play(e.kind === 'engine' ? 'boomfar' : 'crash');
        break;
      case 'sc':
        flag('SAFETY CAR', 'y', 99);
        say(
          me.wear > 0.4 && r.laps - me.lap >= 1 ? 'Safety car. No passing. Good time to box.' : 'Safety car. Hold your place, no passing.',
          2,
          'sc',
          5
        );
        FL.sound.play('siren');
        break;
      case 'scin':
        flag('SAFETY CAR IS LEAVING', 'y', 99);
        say('Safety car is leaving. Get ready!', 2, 'scin', 5);
        break;
      case 'clear':
        V.greenT = V.t + 5;
        flag('GREEN FLAG', 'g', 3);
        if (e.sc) {
          say('Green flag. Go, go, go!', 2, 'green', 5);
          FL.sound.play('go');
        }
        break;
      case 'sector': {
        const k = ['y', 'g', 'p'][e.k];
        if (e.i === 0)
          document.querySelectorAll('#sec i').forEach((x) => {
            x.className = '';
          });
        $('#sec').classList.add('on');
        document.querySelectorAll('#sec i')[e.i].className = k;
        const s = $('#sec span');
        s.textContent = `S${e.i + 1} ${e.t.toFixed(2)}${e.d > 0.005 ? ' +' + e.d.toFixed(2) : ''}`;
        s.className = k;
        secT = 4;
        if (e.k === 2 && me.lap > 1 && !r.quali) say('Purple sector! Keep pushing.', 0, 'purple', 45);
        break;
      }
      case 'final': {
        const a = me.ahead;
        say(
          me.pos === 1
            ? 'Last lap and you lead. Bring it home!'
            : a && a.prog - me.prog < 60
              ? `Last lap. ${nice(a)} is right there!`
              : 'Last lap. Give it everything.',
          1,
          'final'
        );
        break;
      }
      case 'fin': {
        const p = me.pos;
        q = [];
        cur = null;
        say(
          p === 1
            ? 'P1! You win! Incredible drive!'
            : p <= 3
              ? 'Podium! Great job!'
              : p <= 10
                ? 'Points for the team. Good work.'
                : 'Not our day. We go again.',
          2,
          'fin'
        );
        want = want && tick - want.at > -60 ? want : want && best ? null : want;
        if (want && want.at > tick) grab();
        V.cheer = 1.6;
        break;
      }
      case 'fresh':
        if (r.stop?.wing) say('New front wing is on. Go!', 1, 'wing', 5);
        break;
    }
  };
  // ---- what the engineer sees
  const watch = (dt) => {
    const me = r.me;
    if (r.phase === 'grid') {
      if (r.lights >= 1) say('Keep the bar in the green box.', 1, 'grid');
      return;
    }
    if (r.phase !== 'race' || r.stop || r.quali) return;
    quiet -= dt;
    const leftL = r.laps - me.lap,
      wetT = /[IW]/.test(me.tyre);
    if (r.clock > 9 && !said.st) {
      const d = r.cars.indexOf(me) + 1 - me.pos;
      say(
        d > 2 ? `Great start, up ${d} places!` : d < -1 ? 'We lost places. Stay calm, long race.' : `P${me.pos}. Clean start, good job.`,
        0,
        'st',
        1e9
      );
    }
    if (r.turn.length && r.turn[0] - r.clock < 11 && r.clock > 4)
      say(r.rain ? 'The rain will stop soon.' : 'Rain in a few seconds. Think about wet tyres.', 1, 'rain' + r.turn.length, 1e9);
    if (r.wet > 0.5 && !wetT && leftL > 0) say('Too wet for these tyres. Box, box!', 1, 'wrong', 24);
    if (r.wet < 0.12 && !r.rain && wetT && leftL > 0) say('The track is dry. Box for slicks.', 1, 'dry', 24);
    if (me.wear > 0.74) say(leftL > 0 ? 'Tyres are going. Box this lap.' : 'Tyres are gone. Bring it home.', 1, 'wear' + me.stops, 1e9);
    if (me.batt < 0.07) say('Battery is empty. Braking charges it.', 0, 'batt', 40);
    if (r.sc) return;
    const a = me.ahead,
      b = r.order[me.pos],
      ga = a && !a.gone && !a.pit ? (a.prog - me.prog) / Math.max(25, me.v) : 9,
      gb = b && !b.gone && !b.pit ? (me.prog - b.prog) / Math.max(25, b.v) : 9;
    near.b = gb < 0.8 ? near.b + dt : 0;
    near.a = ga < 1 ? near.a + dt : 0;
    if (near.b > 2.5)
      say(
        gb < 0.25 ? `${nice(b)} is right behind you. Cover the inside.` : `${nice(b)} is ${gb.toFixed(1)} behind. Cover the inside.`,
        0,
        'beh',
        30
      );
    else if (near.a > 2.5 && me.batt > 0.35)
      say(ga < 0.25 ? `${nice(a)} is right there. Use the boost.` : `${nice(a)} is ${ga.toFixed(1)} ahead. Use the boost.`, 0, 'ahe', 30);
  };
  TV.tick = (dt) => {
    t += dt;
    watch(dt);
    if (cur) {
      left -= dt;
      const o = left > 1 && ((t * 9) | 0) & 1;
      if (o !== cur.o) {
        cur.o = o;
        face(o);
      }
      if (left <= 0) {
        cur = null;
        quiet = 7;
        $('#radio').classList.remove('on');
      }
    } else if (q.length) {
      cur = { t: q.shift(), o: 1 };
      left = 2 + cur.t.length * 0.045;
      $('#rt').textContent = cur.t;
      face(1);
      $('#radio').classList.add('on');
      FL.sound.play('radio');
    }
    if (secT > 0 && (secT -= dt) <= 0) $('#sec span').textContent = '';
    if (flagT > 0 && flagT < 90 && (flagT -= dt) <= 0) $('#flag').className = 'px';
  };
  // ---- replay: the last seconds are always being recorded, 20 pictures a second
  const KEEP = 130;
  TV.rec = () => {
    if (r.quali || !TV.on || r.phase !== 'race' || ++tick % 3) return;
    const f = ring[n % KEEP] || (ring[n % KEEP] = { d: new Float32Array(r.cars.length * 6) });
    let j = 0;
    for (const c of r.cars) {
      const d = f.d;
      d[j++] = c.s;
      d[j++] = c.x;
      d[j++] = c.v;
      d[j++] = c.steer || 0;
      d[j++] = (c.pit > 0 || c.hide || c === r.stop?.c ? 1 : 0) + (c.brk > 0.5 ? 2 : 0) + (c.boost ? 4 : 0) + (c.over > 0 ? 8 : 0);
      d[j++] = c.spin ? c.spin.a : 0;
    }
    f.t = tick;
    n++;
    if (want && tick >= want.at) grab();
  };
  const grab = () => {
    if (want && (!best || want.s > best.s) && n > 60) {
      const F = [];
      for (let i = Math.max(0, n - 100); i < n; i++) {
        const f = ring[i % KEEP];
        F.push({ t: f.t, d: f.d.slice() });
      }
      best = { ...want, F, hit: F.findIndex((f) => f.t >= want.at - 105) };
      if (best.hit < 0) best.hit = F.length >> 1;
    }
    want = null;
  };
  TV.clip = () => TV.on && best;
  TV.play = () => {
    const b = best,
      me = r.me;
    b.i = 0;
    V.rep = 1;
    V.greenT = 0;
    V.marks = [];
    V.eye = null;
    V.save = V.cam;
    V.cam = V.cam === 'Above' ? 'Behind' : 'Above';
    V.hd = undefined;
    V.cxs = undefined;
    V.parts = [];
    V.mk = {};
    me.over = me.boost = 0;
    $('#rep').classList.add('on');
    $('#rep span').textContent = `P${b.pos}  PASS ON ${b.who.name}`;
  };
  // moves the replay on by dt, slower around the pass. Returns false at the end
  TV.show = (dt) => {
    const b = best,
      k = Math.abs(b.i - b.hit) < 13 ? 7 : 17;
    b.i += dt * k;
    const i = Math.floor(b.i),
      F = b.F;
    if (i >= F.length - 1) return false;
    const f = b.i - i,
      A = F[i].d,
      B = F[i + 1].d,
      L = r.tr.L;
    let j = 0;
    for (const c of r.cars) {
      let d = B[j] - A[j];
      if (d < -L / 2) d += L;
      const jump = Math.abs(d) > 20;
      c.s = c.ps = (A[j] + (jump ? 0 : d * f) + L) % L;
      c.x = c.px = A[j + 1] + (jump ? 0 : (B[j + 1] - A[j + 1]) * f);
      c.v = A[j + 2];
      c.steer = A[j + 3];
      const m = A[j + 4];
      c.hide = m & 1;
      c.pit = 0;
      c.brk = m & 2 ? 1 : 0;
      c.boost = m & 4 ? 1 : 0;
      c.over = m & 8 ? 1 : 0;
      c.gone = 0;
      c.spin = A[j + 5] ? { a: A[j + 5], kind: 'spin' } : null;
      c.dmg = 0;
      j += 6;
    }
    return true;
  };
  TV.stop = () => {
    V.rep = 0;
    V.cam = V.save;
    V.hd = undefined;
    $('#rep').classList.remove('on');
  };
  // ---- opening shot: over the grid from the back row to pole, then your own car
  const LEN = 4.4;
  TV.intro = (time) => {
    const N = r.cars.length,
      a = Math.min(1, time / 3.1),
      e = a * a * (3 - 2 * a),
      L = r.tr.L;
    if (time >= LEN) {
      V.eye = null;
      V.cxs = undefined;
      V.hd = undefined;
      return false;
    }
    V.eye =
      time < 3.1
        ? { rs: (L - 14 - (N + 1.5) * 8.5 + e * (N + 1) * 8.5 + L) % L, rx: Math.sin(a * 5) * 0.16, v: 0, h: 175 - e * 45 }
        : { rs: r.me.s, rx: r.me.x * 0.75, v: 0, h: 116 - (time - 3.1) * 12 };
    if (time < 3.1) V.cxs = V.eye.rx;
    else V.cxs = V.eye.rx;
    return true;
  };
  TV.LEN = LEN;
})();
