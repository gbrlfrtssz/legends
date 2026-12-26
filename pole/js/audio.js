// Sound made with the Web Audio API: no files to load.
window.FL = window.FL || {};
FL.sound = (() => {
  let ac,
    out,
    noise,
    crowdG,
    musicT,
    lv = { music: 0.5, crowd: 1, fx: 1, eng: 1 };
  const V = { Off: 0, Low: 0.5, High: 1 };
  const start = () => {
    if (ac) {
      if (ac.state === 'suspended') ac.resume();
      return;
    }
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      return;
    }
    out = ac.createDynamicsCompressor();
    out.threshold.value = -14;
    out.ratio.value = 5;
    out.attack.value = 0.004;
    out.release.value = 0.16;
    const lim = ac.createDynamicsCompressor();
    lim.threshold.value = -5;
    lim.knee.value = 2;
    lim.ratio.value = 20;
    lim.attack.value = 0.001;
    lim.release.value = 0.08;
    const mk = ac.createGain();
    mk.gain.value = 0.8;
    out.connect(lim).connect(mk).connect(ac.destination);
    noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const d = noise.getChannelData(0);
    let l = 0;
    for (let i = 0; i < d.length; i++) {
      l = l * 0.9 + (Math.random() * 2 - 1) * 0.1;
      d[i] = l * 4;
    }
    const s = ac.createBufferSource(),
      f = ac.createBiquadFilter();
    s.buffer = noise;
    s.loop = true;
    f.type = 'bandpass';
    f.frequency.value = 700;
    f.Q.value = 0.4;
    crowdG = ac.createGain();
    crowdG.gain.value = 0;
    s.connect(f).connect(crowdG).connect(out);
    s.start();
  };
  const tone = (f, t, d, type = 'square', v = 0.12, to) => {
    if (!ac || !v) return;
    const o = ac.createOscillator(),
      g = ac.createGain(),
      a = ac.currentTime + t;
    o.type = type;
    o.frequency.setValueAtTime(f, a);
    if (to) o.frequency.exponentialRampToValueAtTime(to, a + d);
    g.gain.setValueAtTime(v, a);
    g.gain.exponentialRampToValueAtTime(0.001, a + d);
    o.connect(g).connect(out);
    o.start(a);
    o.stop(a + d);
  };
  const burst = (t, d, f, v) => {
    if (!ac || !v) return;
    const s = ac.createBufferSource(),
      g = ac.createGain(),
      q = ac.createBiquadFilter(),
      a = ac.currentTime + t;
    s.buffer = noise;
    q.type = 'lowpass';
    q.frequency.value = f;
    g.gain.setValueAtTime(v, a);
    g.gain.exponentialRampToValueAtTime(0.001, a + d);
    s.connect(q).connect(g).connect(out);
    s.start(a, Math.random());
    s.stop(a + d);
  };
  const crowd = (v, d = 0.3) => {
    if (crowdG) crowdG.gain.setTargetAtTime(v * lv.crowd * 0.5, ac.currentTime, d);
  };
  // crowd voices: a swell of noise around a pitch. roar = cheer, groan = falling "ooh", boo = low and long
  let lastFan = {};
  const fan = (k, v = 1) => {
    if (!ac || !lv.crowd || !k || v < 0.05) return;
    const a = ac.currentTime;
    if (a - (lastFan[k] || -9) < 0.5) return;
    lastFan[k] = a;
    const V0 = Math.min(1.3, v) * lv.crowd;
    const layer = (f0, f1, q, g0, up, hold, dn) => {
      const s = ac.createBufferSource(),
        b = ac.createBiquadFilter(),
        g = ac.createGain();
      s.buffer = noise;
      s.loop = true;
      s.playbackRate.value = 1.6 + Math.random() * 0.3;
      b.type = 'bandpass';
      b.Q.value = q;
      b.frequency.setValueAtTime(f0, a);
      b.frequency.linearRampToValueAtTime(f1, a + up + hold + dn);
      g.gain.setValueAtTime(0.0001, a);
      g.gain.linearRampToValueAtTime(g0 * V0, a + up);
      g.gain.setValueAtTime(g0 * V0, a + up + hold);
      g.gain.exponentialRampToValueAtTime(0.001, a + up + hold + dn);
      s.connect(b).connect(g).connect(out);
      s.start(a, Math.random());
      s.stop(a + up + hold + dn + 0.05);
    };
    if (k === 'roar') {
      layer(900, 1250, 1.1, 0.9, 0.16, 0.5 * v, 1.5);
      layer(1900, 1700, 1.6, 0.5, 0.25, 0.4 * v, 1.1);
    } else if (k === 'groan') {
      layer(620, 300, 3, 1.3, 0.1, 0.15, 0.9);
      layer(1050, 520, 4, 0.7, 0.1, 0.1, 0.8);
    } else if (k === 'boo') {
      layer(260, 230, 5, 2.2, 0.3, 1, 0.8);
      layer(520, 470, 6, 1, 0.3, 1, 0.7);
    }
  };
  const F = () => lv.fx;
  const fx = {
    tackle: () => {
      burst(0, 0.14, 500, 0.7 * F());
      tone(110, 0, 0.1, 'square', 0.1 * F(), 50);
    },
    bighit: () => {
      burst(0, 0.3, 900, 1.1 * F());
      tone(160, 0, 0.25, 'sawtooth', 0.16 * F(), 35);
    },
    pass: () => tone(420, 0, 0.07, 'triangle', 0.1 * F(), 640),
    catch: () => tone(240, 0, 0.05, 'square', 0.05 * F()),
    kick: () => {
      burst(0, 0.09, 1400, 0.8 * F());
      tone(190, 0, 0.12, 'triangle', 0.22 * F(), 70);
    },
    beat: () => {
      tone(300, 0, 0.08, 'square', 0.1 * F(), 520);
      burst(0, 0.1, 1200, 0.4 * F());
    },
    step: () => tone(520, 0, 0.07, 'square', 0.06 * F(), 780),
    fend: () => tone(260, 0, 0.06, 'square', 0.06 * F()),
    whiff: () => burst(0, 0.12, 2500, 0.25 * F()),
    drop: () => tone(260, 0, 0.25, 'square', 0.1 * F(), 90),
    whistle: () => {
      for (let i = 0; i < 6; i++) tone(2300 + (i % 2) * 160, i * 0.035, 0.05, 'square', 0.05 * F());
    },
    siren: () => {
      tone(330, 0, 1.1, 'sawtooth', 0.1 * F());
      tone(332, 0, 1.1, 'sawtooth', 0.08 * F());
    },
    try: () => {
      [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * 0.1, 0.16, 'square', 0.11 * F()));
    },
    good: () => [659, 880, 1175].forEach((f, i) => tone(f, i * 0.09, 0.14, 'square', 0.1 * F())),
    bad: () => [330, 262, 196].forEach((f, i) => tone(f, i * 0.13, 0.18, 'square', 0.09 * F())),
    fire: () => [392, 523, 659, 784].forEach((f, i) => tone(f, i * 0.06, 0.1, 'sawtooth', 0.07 * F())),
    boom: () => {
      burst(0, 0.5, 420, 0.9 * F());
      for (let i = 0; i < 7; i++) burst(0.1 + i * 0.05, 0.05, 6000, 0.22 * F());
    },
    boomfar: () => burst(0, 0.4, 260, 0.4 * F()),
    lamp: () => tone(440, 0, 0.16, 'square', 0.1 * F()),
    go: () => tone(880, 0, 0.4, 'square', 0.12 * F()),
    wall: () => {
      burst(0, 0.25, 1100, 1 * F());
      tone(120, 0, 0.2, 'sawtooth', 0.12 * F(), 40);
    },
    touch: () => burst(0, 0.1, 1500, 0.6 * F()),
    skid: () => burst(0, 0.16, 3200, 0.22 * F()),
    gun: () => {
      for (let i = 0; i < 5; i++) burst(i * 0.03, 0.03, 5000, 0.4 * F());
      tone(900, 0, 0.16, 'sawtooth', 0.05 * F(), 1500);
    },
    radio: () => {
      burst(0, 0.05, 3800, 0.3 * F());
      tone(1320, 0.02, 0.05, 'square', 0.05 * F());
      tone(1760, 0.09, 0.05, 'square', 0.05 * F());
    },
    thunder: () => {
      burst(0.25, 1.6, 190, 1 * F());
      burst(0.4, 0.9, 420, 0.4 * F());
    },
    crash: () => {
      burst(0, 0.35, 1500, 0.8 * F());
      burst(0.06, 0.2, 5200, 0.35 * F());
      tone(140, 0, 0.25, 'sawtooth', 0.1 * F(), 40);
    },
    over: () => [523, 784, 1047].forEach((f, i) => tone(f, i * 0.05, 0.1, 'square', 0.08 * F())),
    ui: () => tone(660, 0, 0.05, 'square', 0.05 * F(), 880)
  };
  const seq = [0, 0, 7, 0, 5, 5, 3, -2, 0, 0, 7, 10, 12, 10, 7, 5],
    bass = [0, -4, -2, 3];
  let st = 0;
  const music = (on) => {
    clearInterval(musicT);
    musicT = 0;
    if (!on || !lv.music) return;
    musicT = setInterval(() => {
      if (!ac || ac.state !== 'running' || document.hidden) return;
      const b = bass[(st >> 4) % 4],
        n = seq[st % 16],
        v = 0.035 * lv.music;
      if (st % 2 === 0) tone(110 * 2 ** (b / 12), 0, 0.16, 'triangle', v * 2.4);
      tone(440 * 2 ** ((n + b) / 12), 0, 0.1, 'square', v * (st % 4 ? 0.7 : 1));
      if (st % 4 === 2) burst(0, 0.05, 4000, v * 3);
      st++;
    }, 145);
  };
  // ---- cars. A V6 is built once as sound: six exhaust pulses per turn of the cycle, ringing in the pipes. Then it loops at the speed of the revs.
  const RPM0 = 9000,
    TOP = [15, 25, 35, 46, 57, 68, 79, 95];
  let E = null;
  const v6 = (load) => {
    const sr = ac.sampleRate,
      cyc = 120 / RPM0,
      N = 48,
      len = Math.round(cyc * N * sr),
      raw = new Float32Array(len),
      out = new Float32Array(len),
      at = [0, 0.155, 0.333, 0.488, 0.667, 0.822],
      amp = [1, 0.86, 0.95, 0.8, 1, 0.88];
    let r = 7;
    const rnd = () => {
      r = (r * 16807) % 2147483647;
      return r / 2147483647;
    };
    for (let c = 0; c < N; c++)
      for (let k = 0; k < 6; k++) {
        const p = (c + at[k]) * cyc * sr,
          a = amp[k] * (0.88 + rnd() * 0.24),
          w = sr * (load ? 0.00042 : 0.0008);
        for (let q = 0; q < w * 7; q++) {
          const x = q / w;
          raw[Math.floor(p + q) % len] +=
            a * (x * Math.exp(1 - x) - 0.28 * Math.exp(-(((x - 3.6) / 1.1) ** 2))) +
            (load ? (rnd() - 0.5) * 0.16 * a * Math.exp(-x * 0.8) : 0);
        }
      }
    const F = load
      ? [
          [310, 3, 1],
          [640, 4, 1.1],
          [1250, 4.5, 1.2],
          [2300, 4, 0.95],
          [3900, 3, 0.5]
        ]
      : [
          [260, 3, 1.1],
          [520, 4, 1],
          [1050, 4, 0.6],
          [2000, 3, 0.22]
        ];
    for (const [f, q, g] of F) {
      const w = (6.28318 * f) / sr,
        al = Math.sin(w) / (2 * q),
        a0 = 1 + al,
        b0 = al / a0,
        a1 = (-2 * Math.cos(w)) / a0,
        a2 = (1 - al) / a0;
      let x1 = 0,
        x2 = 0,
        y1 = 0,
        y2 = 0;
      for (let n = 0; n < len * 2; n++) {
        const x = raw[n % len],
          y = b0 * (x - x2) - a1 * y1 - a2 * y2;
        x2 = x1;
        x1 = x;
        y2 = y1;
        y1 = y;
        if (n >= len) out[n - len] += y * g;
      }
    }
    let m = 0;
    for (let n = 0; n < len; n++) {
      out[n] += raw[n] * 0.12;
      m = Math.max(m, Math.abs(out[n]));
    }
    const D = load ? 2.6 : 1.5;
    let av = 0;
    for (let n = 0; n < len; n++) {
      out[n] = Math.tanh((out[n] / m) * D);
      av += out[n];
    }
    av /= len;
    const b = ac.createBuffer(1, len, sr);
    const ch = b.getChannelData(0);
    for (let n = 0; n < len; n++) ch[n] = (out[n] - av) * 0.8;
    return b;
  };
  const loopS = (b, to, rate = 1) => {
    const s = ac.createBufferSource(),
      g = ac.createGain();
    s.buffer = b;
    s.loop = true;
    s.playbackRate.value = rate;
    g.gain.value = 0;
    s.connect(g).connect(to);
    s.start(0, Math.random() * b.duration);
    return { s, g };
  };
  const build = () => {
    const on = v6(true),
      off = v6(false),
      bus = ac.createGain(),
      hp = ac.createBiquadFilter(),
      pk = ac.createBiquadFilter(),
      nz = (f, q, type = 'bandpass') => {
        const x = ac.createBiquadFilter();
        x.type = type;
        x.frequency.value = f;
        x.Q.value = q;
        const l = loopS(noise, x);
        x.connect(bus);
        l.f = x;
        return l;
      };
    hp.type = 'highpass';
    hp.frequency.value = 90;
    pk.type = 'peaking';
    pk.frequency.value = 1500;
    pk.Q.value = 0.8;
    pk.gain.value = 4;
    bus.gain.value = 0;
    bus.connect(hp).connect(pk).connect(out);
    const whine = ac.createOscillator(),
      wg = ac.createGain();
    whine.type = 'triangle';
    wg.gain.value = 0;
    whine.connect(wg).connect(bus);
    whine.start();
    E = {
      bus,
      on: loopS(on, bus),
      off: loopS(off, bus),
      sub: loopS(off, bus, 0.5),
      whine,
      wg,
      wind: nz(900, 0.5),
      skid: nz(1150, 5),
      kerb: nz(170, 1.2, 'lowpass'),
      dirt: nz(420, 0.7),
      rain: nz(5200, 0.4, 'highpass'),
      gear: 0,
      cut: 0,
      rpm: 5000,
      riv: [0, 1, 2].map(() => {
        const p = ac.createStereoPanner ? ac.createStereoPanner() : ac.createGain(),
          l = loopS(on, p, 0.9),
          f = ac.createBiquadFilter();
        f.type = 'lowpass';
        f.frequency.value = 2600;
        p.connect(f).connect(bus);
        return { ...l, p, f };
      })
    };
  };
  // o: {v, gas 0..1, on, boost, slide, kerb, dirt, wet, revs, riv: [{d, x, v}]}
  const engine = (o) => {
    if (!ac) return;
    if (!E) {
      if (!o.on) return;
      build();
    }
    const t = ac.currentTime,
      S = (p, v, k = 0.04) => p.setTargetAtTime(v, t, k);
    S(E.bus.gain, o.on ? lv.eng * 0.42 : 0, 0.05);
    if (!o.on) return;
    let up = 0;
    if (o.revs !== undefined) {
      E.gear = 0;
      E.rpm += (4200 + o.revs * 7600 - E.rpm) * 0.3;
    } else {
      const v = Math.max(3, o.v);
      while (E.gear < 7 && v > TOP[E.gear] * 0.985) {
        E.gear++;
        E.cut = t + 0.055;
        up = 1;
      }
      while (E.gear > 0 && v < TOP[E.gear - 1] * 0.84) {
        E.gear--;
        up = -1;
      }
      const want = Math.max(4300, (12200 * v) / TOP[E.gear]);
      E.rpm += (want - E.rpm) * (up ? 0.75 : 0.45);
    }
    const gas = t < E.cut ? 0 : o.gas,
      k = E.rpm / RPM0;
    if (up < 0) {
      burst(0, 0.06, 1900, 0.28 * lv.eng);
    }
    if (up > 0) burst(0, 0.035, 3400, 0.16 * lv.eng);
    S(E.on.s.playbackRate, k, 0.018);
    S(E.off.s.playbackRate, k, 0.018);
    S(E.sub.s.playbackRate, k * 0.5, 0.018);
    S(E.on.g.gain, 0.1 + 0.62 * gas, 0.03);
    S(E.off.g.gain, 0.2 + 0.42 * (1 - gas), 0.04);
    S(E.sub.g.gain, 0.2 + 0.16 * gas, 0.05);
    S(E.whine.frequency, 1400 + k * 2100 + (o.boost ? 500 : 0), 0.05);
    S(E.wg.gain, 0.012 + 0.02 * gas + (o.boost ? 0.035 : 0), 0.06);
    const q = Math.min(1, o.v / 88);
    S(E.wind.g.gain, 0.5 * q * q, 0.1);
    S(E.wind.f.frequency, 500 + 1500 * q, 0.1);
    S(E.skid.g.gain, Math.min(1.5, o.slide * 5), 0.05);
    S(E.skid.f.frequency, 950 + 500 * q, 0.1);
    S(E.kerb.g.gain, o.kerb ? 1.5 + Math.sin(t * 90) * 0.8 : 0, 0.012);
    S(E.dirt.g.gain, o.dirt ? 1.5 * q + 0.3 : 0, 0.05);
    S(E.rain.g.gain, 0.22 * (o.wet || 0), 0.3);
    E.riv.forEach((r, i) => {
      const c = (o.riv || [])[i];
      if (!c) return S(r.g.gain, 0, 0.1);
      const dis = Math.max(4, Math.abs(c.d)),
        rel = (c.v - o.v) * (c.d > 0 ? -1 : 1),
        dop = 1 + Math.max(-0.16, Math.min(0.16, rel / 200));
      let g = 0;
      while (g < 7 && c.v > TOP[g] * 0.985) g++;
      S(r.g.gain, Math.min(0.5, 3.4 / (dis + 3)), 0.07);
      S(r.s.playbackRate, Math.max(0.45, (12000 * c.v) / TOP[g] / RPM0) * dop * (0.97 + i * 0.025), 0.03);
      if (r.p.pan) S(r.p.pan, Math.max(-0.85, Math.min(0.85, c.x * 1.2)), 0.05);
      S(r.f.frequency, 900 + 16000 / dis, 0.1);
    });
  };
  return {
    start,
    engine,
    get ctx() {
      return ac;
    },
    get rpm() {
      return E && E.rpm;
    },
    get gear() {
      return E ? E.gear + 1 : 1;
    },
    crowd,
    fan,
    music,
    play: (n) => fx[n] && fx[n](),
    levels: (o) => {
      lv = { music: V[o.music], crowd: V[o.crowd], fx: V[o.hits], eng: V[o.engine] };
      if (crowdG && !lv.crowd) crowd(0);
    }
  };
})();
