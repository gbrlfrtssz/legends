// Attributes and OVR. OVR is a position-weighted average; match form never touches it.
window.FL = window.FL || {};
FL.hash = (s) => {
  let h = 2166136261;
  for (const c of s) {
    h ^= c.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};
FL.rng = (seed) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
FL.ATTR = ['spd', 'acc', 'str', 'tac', 'pas', 'kic', 'sta', 'awa', 'agi', 'def', 'han'];
// shape: how each position leans away from its own OVR
FL.SHAPE = {
  FB: { spd: 5, acc: 4, str: -10, tac: -8, pas: -3, kic: -14, sta: 2, awa: 5, agi: 6, def: -6, han: 3 },
  W: { spd: 8, acc: 6, str: -5, tac: -8, pas: -16, kic: -20, sta: -2, awa: -3, agi: 4, def: -6, han: 2 },
  C: { spd: 4, acc: 3, str: 0, tac: -2, pas: -8, kic: -18, sta: 0, awa: 0, agi: 3, def: 0, han: 1 },
  FE: { spd: 0, acc: 2, str: -10, tac: -8, pas: 6, kic: 2, sta: 0, awa: 5, agi: 4, def: -7, han: 3 },
  HB: { spd: -3, acc: 0, str: -14, tac: -10, pas: 7, kic: 7, sta: 0, awa: 7, agi: 2, def: -9, han: 4 },
  PR: { spd: -20, acc: -14, str: 8, tac: 5, pas: -18, kic: -40, sta: 3, awa: -4, agi: -18, def: 5, han: -4 },
  HK: { spd: -5, acc: 0, str: -8, tac: 5, pas: 6, kic: -12, sta: 5, awa: 4, agi: 0, def: 4, han: 3 },
  '2R': { spd: -7, acc: -5, str: 5, tac: 4, pas: -12, kic: -34, sta: 3, awa: -1, agi: -8, def: 4, han: -1 },
  LK: { spd: -11, acc: -7, str: 4, tac: 6, pas: -2, kic: -24, sta: 6, awa: 3, agi: -9, def: 5, han: 0 }
};
// What his position and his body do to a man in a match, in rating points on top of his own attributes (so two men of the same
// position stay different). Used by the match engine for running, stepping, fending and tackling; OVR and saves are not touched.
// ROLE: runners (FB W C FE HB) are quick on their feet, contact men (PR 2R LK HK) stop people.
FL.ROLE = {
  FB: { spd: 1, acc: 2, agi: 3, tac: -3, def: -2 },
  W: { spd: 1, acc: 2, agi: 3, tac: -3, def: -2 },
  C: { spd: 1, acc: 1, agi: 2, tac: -2, def: -1 },
  FE: { spd: -2, acc: 1, agi: 3, tac: -3, def: -2 },
  HB: { spd: -4, acc: 1, agi: 3, tac: -3, def: -2 },
  PR: { str: 2, tac: 5, def: 4 },
  HK: { tac: 4, def: 3 },
  '2R': { str: 2, tac: 5, def: 3 },
  LK: { str: 2, tac: 5, def: 4 }
};
// BODY: points for each 10 kg above 97, and for each 10 cm above 185
FL.BODY = { spd: [-1.6, -0.6], acc: [-2.6, -1.2], agi: [-2.4, -1.4], str: [3, 0.6], tac: [1, 0.4] };
FL.contact = (pos) => pos === 'PR' || pos === 'HK' || pos === '2R' || pos === 'LK';
FL.physique = (d) => {
  const z = d.look && d.look.kg ? d.look : FL.sizeOf(d.name, d.pos, d.look && d.look.cm),
    o = { kg: z.kg, cm: z.cm };
  for (const k of FL.ATTR) {
    const [w, h] = FL.BODY[k] || [0, 0];
    o[k] = ((FL.ROLE[d.pos] || {})[k] || 0) + ((z.kg - 97) / 10) * w + ((z.cm - 185) / 10) * h;
  }
  return o;
};
FL.WEIGHT = {
  FB: { spd: 3, acc: 2, agi: 3, awa: 3, han: 2, pas: 1 },
  W: { spd: 4, acc: 3, agi: 2, han: 2, str: 1 },
  C: { spd: 2, acc: 2, str: 2, agi: 2, def: 2, han: 1 },
  FE: { pas: 3, awa: 3, agi: 2, kic: 2, spd: 1, han: 1 },
  HB: { pas: 3, kic: 3, awa: 3, han: 1, agi: 1 },
  PR: { str: 4, sta: 2, tac: 3, def: 2 },
  HK: { pas: 3, tac: 2, awa: 2, sta: 2, def: 1 },
  '2R': { str: 3, tac: 3, def: 2, sta: 2, spd: 1 },
  LK: { tac: 3, str: 2, sta: 3, def: 2, awa: 1 }
};
FL.ovr = (a, pos) => {
  let s = 0,
    w = 0;
  for (const [k, v] of Object.entries(FL.WEIGHT[pos])) {
    s += a[k] * v;
    w += v;
  }
  return Math.round(s / w);
};
FL.makePlayer = (name, target, pos, num) => {
  const r = FL.rng(FL.hash(name)),
    a = {},
    cl = (v) => Math.max(30, Math.min(99, Math.round(v)));
  for (const k of FL.ATTR) a[k] = cl(target + FL.SHAPE[pos][k] + (r() - 0.5) * 7);
  for (let i = 0; i < 12; i++) {
    const d = target - FL.ovr(a, pos);
    if (!d) break;
    for (const k of Object.keys(FL.WEIGHT[pos])) a[k] = cl(a[k] + Math.sign(d));
  }
  const last = name.split(' ').slice(1).join(' ') || name;
  return {
    name,
    last,
    num,
    pos,
    a,
    ovr: FL.ovr(a, pos),
    look: {
      skin: Math.floor(r() * 4),
      hair: Math.floor(r() * 4),
      style: ['short', 'short', 'mullet', 'gear', 'beard', 'bun', 'bald'][Math.floor(r() * 7)],
      bulk: { PR: 2, '2R': 1, LK: 1, C: 1 }[pos] || 0
    }
  };
};
FL.teams = FL.CLUBS.map(([id, city, name, jersey, trim, shorts, socks, hoops, sq]) => ({
  id,
  city,
  name,
  kit: { j: jersey, t: trim, s: shorts, k: socks, hoops: !!hoops },
  squad: sq.split(',').map((s, i) => {
    const [n, o, pos] = s.split(':');
    return FL.makePlayer(n, +o, pos || FL.POS[i], i + 1);
  })
}));
// The same clubs with the 2028 moves made, for Quick Match
{
  const all = {};
  for (const t of FL.teams) for (const d of t.squad) all[d.name] = d;
  FL.squads28 = Object.fromEntries(
    FL.teams.map((t) => {
      const l = t.squad.slice(),
        e = FL.LINEUPS28[t.id] || {};
      for (const [n, v] of Object.entries(e)) {
        const [name, o, pos] = v.split(':');
        l[n - 1] = o ? FL.makePlayer(name, +o, pos, +n) : { ...all[name], num: +n };
      }
      return [t.id, l];
    })
  );
  // the Chiefs are always the last team in the list; careers switch them on in 2028
  const n = FL.PNG;
  FL.teams.push({
    id: n.id,
    city: n.city,
    name: n.name,
    kit: n.kit,
    squad: n.squad.map((v, i) => {
      const [name, o, pos, ex] = v.split(':');
      return o ? { ...FL.makePlayer(name, +o, pos, i + 1), ex } : { ...all[name], num: i + 1 };
    })
  });
  FL.squads28.png = FL.teams[FL.teams.length - 1].squad;
}
// Nine-a-side slots and which jersey normally fills them
FL.SLOTS = ['FB', 'W', 'C', 'FE', 'HB', 'W', 'PR', 'HK', 'LK'];
FL.DEFAULT9 = [0, 1, 2, 5, 6, 4, 7, 8, 12];
// Captain and kicker are jobs, not positions. Whoever was picked keeps the job; while he is not in the nine,
// the best rated man leads and the best boot kicks. men: the nine, ovr and kic: how to read one of them
FL.roles = (men, cap, kick, ovr, kic) => {
  const top = (f) => men.reduce((b, p) => (f(p) > f(b) ? p : b), men[0]);
  return { cap: men.includes(cap) ? cap : top(ovr), kick: men.includes(kick) ? kick : top(kic) };
};
FL.avg = (l, f) => l.reduce((s, p) => s + f(p), 0) / l.length;
FL.teamStats = (t, nine = FL.DEFAULT9) => {
  const l = nine.map((i) => t.squad[i]),
    g = (...k) => Math.round(FL.avg(l, (p) => k.reduce((s, x) => s + p.a[x], 0) / k.length));
  return { ovr: Math.round(FL.avg(l, (p) => p.ovr)), att: g('pas', 'agi', 'han'), def: g('tac', 'def', 'str'), spd: g('spd', 'acc') };
};
