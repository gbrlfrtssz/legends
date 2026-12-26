// Whistles, hits and music are made with the Web Audio API. The crowd is real: recordings in sfx/ (see sfx/CREDITS.md).
window.FL = window.FL || {};
FL.sound = (() => {
  let ac,
    noise,
    musicT,
    lv = { music: 0.5, crowd: 1, fx: 1 };
  const V = { Off: 0, Low: 0.5, High: 1 };
  const start = () => {
    if (ac) {
      if (ac.state !== 'running') ac.resume().catch(() => {});
      return;
    }
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      return;
    }
    noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const d = noise.getChannelData(0);
    let l = 0;
    for (let i = 0; i < d.length; i++) {
      l = l * 0.9 + (Math.random() * 2 - 1) * 0.1;
      d[i] = l * 4;
    }
    stadium();
  };
  // phones stop the sound after a call, a lock or a notification: every tap brings it back
  for (const e of ['pointerdown', 'touchend', 'keydown'])
    addEventListener(
      e,
      () => {
        if (ac && ac.state !== 'running') ac.resume().catch(() => {});
      },
      { passive: true, capture: true }
    );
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
    o.connect(g).connect(ac.destination);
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
    s.connect(q).connect(g).connect(ac.destination);
    s.start(a, Math.random());
    s.stop(a + d);
  };
  // ---- the crowd
  // Two copies of one long recording at different speeds, so it never repeats: a far-off murmur, and a brighter layer that opens up as people get excited.
  let bus,
    far,
    near,
    open,
    ask = [0, 0.3],
    sent = -1,
    sentAt = 0;
  const clip = {},
    live = [],
    last = {};
  const NAMES = ['crowd', 'cheer1', 'cheer2', 'cheer3', 'cheer4', 'ooh', 'build', 'boo', 'try1', 'try2', 'try3', 'try4'];
  const stadium = () => {
    bus = ac.createGain();
    bus.gain.value = lv.crowd;
    const lim = ac.createDynamicsCompressor();
    lim.threshold.value = -14;
    lim.ratio.value = 5;
    lim.attack.value = 0.02;
    lim.release.value = 0.4;
    bus.connect(lim).connect(ac.destination);
    const lay = (cut) => {
      const f = ac.createBiquadFilter(),
        g = ac.createGain();
      f.type = 'lowpass';
      f.frequency.value = cut;
      f.Q.value = 0.3;
      g.gain.value = 0;
      f.connect(g).connect(bus);
      return [f, g];
    };
    const [f1, g1] = lay(1700),
      [f2, g2] = lay(1500);
    far = g1;
    near = g2;
    open = f2;
    for (const n of NAMES)
      fetch(`sfx/${n}.mp3`)
        .then((r) => r.arrayBuffer())
        .then((b) => new Promise((ok, no) => ac.decodeAudioData(b, ok, no)))
        .then((b) => {
          clip[n] = b;
          if (n !== 'crowd') return;
          for (const [to, sp, at] of [
            [f1, 0.89, 6],
            [f2, 1.02, 1]
          ]) {
            const q = ac.createBufferSource();
            q.buffer = b;
            q.loop = true;
            q.loopStart = 0.4;
            q.loopEnd = 12.4;
            q.playbackRate.value = sp;
            q.connect(to);
            q.start(0, at);
          }
          sent = -1;
          crowd(...ask);
        })
        .catch(() => {
          /* no crowd sound, the game goes on */
        });
  };
  // how loud and how lively, 0 to 1.3. d = seconds it takes to get there
  const crowd = (v, d = 0.3) => {
    ask = [v, d];
    if (!far) return;
    const a = ac.currentTime,
      x = Math.max(0, Math.min(1.3, v));
    if (x === sent || (x && a - sentAt < 0.15) || (x && Math.abs(x - sent) < 0.015)) return;
    sent = x;
    sentAt = a;
    far.gain.setTargetAtTime(x ? 0.42 + x * 0.3 : 0, a, d);
    near.gain.setTargetAtTime(x ? x * x * 0.75 : 0, a, d);
    open.frequency.setTargetAtTime(1500 + x * 6500, a, d);
    if (!x) for (const q of live) q.fade(0.25);
  };
  // one reaction: 'try', 'roar', 'groan', 'boo' or 'build' (the noise that grows while somebody runs away)
  const fan = (k, v = 1, wait = 0) => {
    if (!ac || !bus || !lv.crowd || !k || v < 0.05) return null;
    const a = ac.currentTime + wait,
      big = { try: 3, build: 1, roar: 2, groan: 2, boo: 2, ooh: 1 }[k];
    if (k === 'roar' && v > 1.1) k = 'try';
    if (last.t !== undefined && a - last.t < 2.6 && big <= last.big && v <= last.v + 0.1) return null; // a crowd needs its breath back
    const list = {
      try: ['try1', 'try2', 'try3', 'try4'],
      roar: ['cheer1', 'cheer2', 'cheer3', 'cheer4'],
      groan: ['ooh'],
      ooh: ['ooh'],
      boo: ['boo'],
      build: ['build']
    }[k].filter((n) => clip[n]);
    if (!list.length) return null;
    let n = list[Math.floor(Math.random() * list.length)];
    if (n === last[k] && list.length > 1) n = list[(list.indexOf(n) + 1) % list.length];
    last[k] = n;
    if (k !== 'build') Object.assign(last, { t: a, v, big });
    for (const q of live) q.fade(k === 'build' ? 1.2 : 0.9, wait);
    const s = ac.createBufferSource(),
      f = ac.createBiquadFilter(),
      g = ac.createGain(),
      to = Math.min(1.25, 0.25 + v * 0.85);
    s.buffer = clip[n];
    s.playbackRate.value = { groan: 0.93, boo: 0.9, ooh: 1 }[k]
      ? { groan: 0.93, boo: 0.9, ooh: 1 }[k] + Math.random() * 0.07
      : 0.96 + Math.random() * 0.08;
    f.type = 'lowpass';
    f.frequency.value = 2200 + v * 7000;
    g.gain.setValueAtTime(0.0001, a);
    g.gain.linearRampToValueAtTime(to, a + (k === 'build' ? 1.2 : 0.28));
    s.connect(f).connect(g).connect(bus);
    s.start(a, k === 'build' ? 1.4 : 0);
    const q = {
      fade: (d = 0.8, w = 0) => {
        const z = ac.currentTime + w;
        if (q.off) return;
        q.off = 1;
        g.gain.cancelScheduledValues(z);
        g.gain.setTargetAtTime(0, z, d / 2.5);
        s.stop(z + d * 2);
      }
    };
    live.push(q);
    s.onended = () => {
      live.splice(live.indexOf(q), 1);
      g.disconnect();
    };
    return q;
  };
  const hush = (h) => {
      if (bus) bus.gain.setTargetAtTime(h ? 0 : lv.crowd, ac.currentTime, 0.12);
    },
    settle = (d = 1.2) => {
      for (const q of live) q.fade(d);
    };
  const F = () => lv.fx;
  const fx = {
    bounce: () => {
      tone(150, 0, 0.07, 'triangle', 0.16 * F(), 70);
      burst(0, 0.03, 700, 0.2 * F());
    },
    swish: () => {
      burst(0, 0.22, 5200, 0.5 * F());
      burst(0.05, 0.16, 2600, 0.4 * F());
    },
    rim: () => {
      tone(620, 0, 0.16, 'triangle', 0.14 * F(), 560);
      tone(931, 0, 0.1, 'square', 0.03 * F());
      burst(0, 0.05, 1800, 0.4 * F());
    },
    squeak: () => tone(1500, 0, 0.06, 'sine', 0.035 * F(), 2100),
    dunk: () => {
      burst(0, 0.32, 1000, 1.2 * F());
      tone(120, 0, 0.28, 'sawtooth', 0.18 * F(), 34);
      tone(560, 0.03, 0.3, 'triangle', 0.14 * F(), 480);
      burst(0.1, 0.2, 4200, 0.4 * F());
    },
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
    tick: () => {
      tone(760, 0, 0.07, 'triangle', 0.09 * F(), 700);
      burst(0, 0.03, 2000, 0.16 * F());
    },
    heart: () => {
      tone(62, 0, 0.14, 'sine', 0.5 * F(), 40);
      tone(56, 0.17, 0.16, 'sine', 0.38 * F(), 36);
    },
    chant: () => {
      for (const [t, d, f, v] of [
        [0, 0.16, 700, 0.9],
        [0.34, 0.3, 1100, 0.8]
      ]) {
        burst(t, d, f, v * lv.crowd * 0.7);
        tone(196, t, d, 'sawtooth', 0.035 * lv.crowd, 175);
        tone(147, t, d, 'sawtooth', 0.04 * lv.crowd, 131);
      }
      for (const t of [0.85, 1.05]) {
        tone(95, t, 0.12, 'sine', 0.3 * F(), 50);
        burst(t, 0.05, 1600, 0.25 * F());
      }
    },
    glass: () => {
      burst(0, 0.5, 7000, 1.1 * F());
      for (let i = 0; i < 9; i++) tone(1800 + Math.random() * 2600, 0.03 + i * 0.05, 0.12, 'triangle', 0.05 * F());
    },
    clap: () => burst(0, 0.05, 3200, 0.6 * F()),
    whoosh: () => {
      burst(0, 0.3, 1500, 0.35 * F());
      tone(200, 0, 0.28, 'sine', 0.06 * F(), 620);
    },
    firework: () => {
      tone(700, 0, 0.22, 'sine', 0.04 * F(), 1500);
      burst(0.2, 0.5, 700, 0.35 * F());
    },
    sad: () => {
      [392, 370, 330, 262].forEach((f, i) => tone(f, i * 0.32, 0.42, 'triangle', 0.14 * F()));
    },
    champ: () => {
      [
        [523, 0, 0.14],
        [523, 0.16, 0.14],
        [523, 0.32, 0.14],
        [659, 0.48, 0.3],
        [523, 0.8, 0.14],
        [659, 0.96, 0.14],
        [784, 1.12, 0.7],
        [698, 1.9, 0.14],
        [784, 2.06, 0.14],
        [880, 2.22, 0.3],
        [784, 2.54, 0.14],
        [1047, 2.7, 0.9]
      ].forEach(([f, t, d]) => {
        tone(f, t, d, 'square', 0.1 * F());
        tone(f / 2, t, d, 'triangle', 0.14 * F());
      });
    },
    whistle: () => {
      for (let i = 0; i < 6; i++) tone(2300 + (i % 2) * 160, i * 0.035, 0.05, 'square', 0.05 * F());
    },
    siren: () => {
      tone(233, 0, 0.9, 'sawtooth', 0.13 * F());
      tone(236, 0, 0.9, 'square', 0.06 * F());
    },
    try: () => {
      [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * 0.1, 0.16, 'square', 0.11 * F()));
    },
    good: () => [659, 880, 1175].forEach((f, i) => tone(f, i * 0.09, 0.14, 'square', 0.1 * F())),
    bad: () => [330, 262, 196].forEach((f, i) => tone(f, i * 0.13, 0.18, 'square', 0.09 * F())),
    fire: () => [392, 523, 659, 784].forEach((f, i) => tone(f, i * 0.06, 0.1, 'sawtooth', 0.07 * F())),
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
  return {
    start,
    crowd,
    fan,
    hush,
    settle,
    state: () => ({ ctx: ac && ac.state, clips: Object.keys(clip).length, live: live.length, level: sent }),
    music,
    play: (n) => fx[n] && fx[n](),
    levels: (o) => {
      lv = { music: V[o.music], crowd: V[o.crowd], fx: V[o.hits] };
      if (bus) bus.gain.setTargetAtTime(lv.crowd, ac.currentTime, 0.1);
    }
  };
})();
