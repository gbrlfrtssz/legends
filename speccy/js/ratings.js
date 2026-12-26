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
// speed, acceleration, strength, tackling, handball, kicking, stamina, awareness, agility, marking, ball handling
FL.ATTR = ['spd', 'acc', 'str', 'tac', 'pas', 'kic', 'sta', 'awa', 'agi', 'mrk', 'han'];
// shape: how each position leans away from its own OVR
FL.SHAPE = {
  KD: { spd: -5, acc: -5, str: 6, tac: 3, pas: -8, kic: -9, sta: -1, awa: 4, agi: -9, mrk: 6, han: -2 },
  GD: { spd: 4, acc: 3, str: -5, tac: 1, pas: 1, kic: 5, sta: 3, awa: 3, agi: 2, mrk: -4, han: 2 },
  RK: { spd: -13, acc: -11, str: 8, tac: 2, pas: -4, kic: -9, sta: 3, awa: 1, agi: -13, mrk: 7, han: -3 },
  MID: { spd: 1, acc: 3, str: 0, tac: 4, pas: 5, kic: 0, sta: 5, awa: 3, agi: 2, mrk: -10, han: 4 },
  GF: { spd: 5, acc: 6, str: -9, tac: 1, pas: -3, kic: 4, sta: -1, awa: 2, agi: 7, mrk: -5, han: 3 },
  KF: { spd: -4, acc: -4, str: 5, tac: -6, pas: -9, kic: 5, sta: -2, awa: 1, agi: -8, mrk: 7, han: 1 }
};
FL.WEIGHT = {
  KD: { mrk: 4, str: 3, awa: 2, tac: 2, spd: 1 },
  GD: { kic: 3, spd: 2, awa: 2, agi: 1, tac: 2, han: 1 },
  RK: { str: 4, mrk: 3, sta: 2, awa: 1, tac: 1 },
  MID: { pas: 3, sta: 3, awa: 2, han: 2, tac: 2, kic: 1 },
  GF: { agi: 3, kic: 3, acc: 2, spd: 2, han: 2 },
  KF: { mrk: 4, kic: 3, str: 2, awa: 1, han: 1 }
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
FL.HEIGHT = { KD: 196, GD: 185, RK: 203, MID: 186, GF: 181, KF: 196 }; // the average of the real players in each position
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
      style: ['short', 'short', 'mullet', 'short', 'beard', 'curly', 'short'][Math.floor(r() * 7)],
      bulk: { RK: 0.8, KD: 0.7, KF: 0.7 }[pos] || 0.2,
      cm: FL.CM[name + ' ' + pos] || FL.CM[name] || FL.HEIGHT[pos] + Math.round((r() + r() - 1) * 10)
    }
  };
};
FL.readSquad = (l) =>
  l.map((s) => {
    const [n, o, pos, num, ex] = s.split(':'),
      made = n.endsWith('*'),
      d = FL.makePlayer(n.replace('*', ''), +o, pos, +num);
    d.age = parseInt(ex);
    d.st = ex.slice(-1);
    if (made) d.made = 1;
    return d;
  });
FL.teams = FL.CLUBS.map(([id, city, name, kit, sq]) => ({ id, city, name, kit, squad: FL.readSquad(sq.split(',')) }));
// Quick Match for 2028 is the same clubs plus the Devils, who are always last in the list; careers switch them on in 2028
FL.squads28 = Object.fromEntries(FL.teams.map((t) => [t.id, t.squad]));
{
  const n = FL.PNG;
  FL.teams.push({ id: n.id, city: n.city, name: n.name, kit: n.kit, squad: FL.readSquad(n.squad) });
  FL.squads28[n.id] = FL.teams[18].squad;
}
FL.DEFAULT9 = [0, 1, 2, 3, 4, 5, 6, 7, 8];
FL.avg = (l, f) => l.reduce((s, p) => s + f(p), 0) / l.length;
FL.teamStats = (t, nine = FL.DEFAULT9) => {
  const l = nine.map((i) => t.squad[i]),
    g = (q, ...k) =>
      Math.round(
        FL.avg(
          q.map((i) => l[i]),
          (p) => k.reduce((s, x) => s + p.a[x], 0) / k.length
        )
      );
  return {
    ovr: Math.round(FL.avg(l, (p) => p.ovr)),
    att: g([6, 7, 8], 'kic', 'mrk', 'han') + 1,
    mid: g([3, 4, 5], 'pas', 'sta', 'han'),
    def: g([0, 1, 2], 'tac', 'awa', 'mrk') + 1
  };
};
