// Beach Cup and Player Career.
(() => {
  const $ = (s) => document.querySelector(s),
    U = SL.ui,
    C = SL.comp,
    { flag, esc } = U,
    nm = (id) => SL.NAT[id].name,
    body = (h) => {
      $('#cbody').innerHTML = h;
    },
    title = (t) => {
      $('#ct').textContent = t;
    };
  let mode = 'cup',
    cup = null,
    car = null,
    tab = 'next',
    wip = null,
    busy = false,
    tapped = 0;
  const bar = (t, on) => {
    $('#tabbar').innerHTML = t.map(([k, n]) => `<button class="bx${on === k ? ' on' : ''}" data-tb="${k}">${n}</button>`).join('');
  };
  // a pair: two players side by side over the flag and name
  const pair = (id, two, pose = 'idle') => ({
    html:
      `<div>${flag(id)}<b>${esc(nm(id))}</b><p class="duo2">${two.map((_, i) => `<canvas width="62" height="88" data-pp="${id}.${i}"></canvas>`).join('')}` +
      `</p><small>${two.map((p) => esc(p.name)).join(' + ')}</small></div>`,
    paint: () =>
      two.forEach((p, i) =>
        document.querySelectorAll(`[data-pp="${id}.${i}"]`).forEach((c) => SL.portrait(c, SL.NAT[id].kit, { ...p.look, num: p.num }, pose))
      )
  });
  const best = (id) => U.side(id).two,
    vs = (a, b) => ({
      html: `<div class="vs2${b ? '' : ' one'}">${a.html}${b ? `<em>VS</em>${b.html}` : ''}</div>`,
      paint: () => {
        a.paint();
        if (b) b.paint();
      }
    });
  const groups = (S) =>
    S.pools.length
      ? `<div class="grp">${S.pools
          .map(
            (_, k) =>
              `<section><h2 class="g${k}">GROUP ${'AB'[k]}<i>W</i><i>L</i><i>PTS</i></h2>${C.table(S, k)
                .map(
                  (r, i) =>
                    `<div class="${r.id === S.me ? 'me' : ''}${i === 1 ? ' cut' : ''}">${flag(r.id)}<span>${esc(nm(r.id))}</span><i>${r.w}</i><i>${r.l}` +
                    `</i><i>${r.pts}</i></div>`
                )
                .join('')}` + `</section>`
          )
          .join('')}` +
        `</div><p style="font-size:16px;margin-top:10px!important">Top two go to the semis. A win in two sets is worth 3 points,` +
        ` in three sets 2, and a defeat in three sets 1.</p>`
      : '<p style="font-size:19px">Straight knockout: no groups in this one.</p>';
  const bracket = (S) => {
    if (!S.ko.length) return '<p style="font-size:19px;line-height:1.4">The semi-finals are drawn when the groups end.</p>';
    const n = S.ko[0].length,
      tot = Math.log2(n) + 1,
      cols = [],
      row = (id, s, o) =>
        `<div class="${s !== undefined && s < o ? 'l' : ''}">${id ? flag(id) + `<span>${esc(nm(id))}</span><b>${s ?? ''}</b>` : '<span>&nbsp;</span>'}</div>`;
    for (let i = 0; i < tot; i++) {
      const c = n >> i,
        ms = S.ko[i] || Array.from({ length: c }, () => ({}));
      cols.push(
        `<div><h2>${C.RN[c].toUpperCase()}</h2>${ms.map((m) => `${m.bronze ? '<h2>BRONZE</h2>' : ''}<div class="tie${m.a === S.me || m.b === S.me ? ' me' : ''}">${row(m.a, m.s && m.s[0], m.s && m.s[1])}` + `${row(m.b, m.s && m.s[1], m.s && m.s[0])}</div>`).join('')}` +
          `</div>`
      );
    }
    return `<div class="br few">${cols.join('')}</div>`;
  };
  const scorers = (S) => {
    const t = C.top(S);
    if (!t.length) return '<p style="font-size:19px">No points yet.</p>';
    const half = (a, o) =>
      `<table class="tt"><tbody><tr><th></th><th></th><th>Player</th><th>Points</th></tr>${a.map((x, i) => `<tr class="${x.id === S.me ? 'me' : ''}"><td>${i + 1 + o}</td><td>${flag(x.id)}</td><td>${esc(x.name)}</td><td>${x.v}</td></tr>`).join('')}` +
      `</tbody></table>`;
    return `<div class="t2">${half(t.slice(0, 8), 0)}${half(t.slice(8), 8)}</div>`;
  };
  const last = (S) =>
    [...S.res, ...S.ko.flat()]
      .filter((x) => x.s && (x.a === S.me || x.b === S.me))
      .map((x) => {
        const h = x.a === S.me,
          s = h ? x.s : [x.s[1], x.s[0]];
        return `<li><span>${s[0] > s[1] ? 'Won' : 'Lost'} v ${esc(nm(h ? x.b : x.a))}</span><b>${s.join('-')}</b></li>`;
      })
      .reverse()
      .slice(0, 3)
      .join('');
  const done = (S, r) =>
    C.play(
      S,
      { s: r.s, d: r.d },
      [0, 1].map((t) => [t ? S.opp : S.me, r.rep[t].filter((p) => p.pts).map((p) => [p.name, p.pts])])
    );
  const beachOf = (S, n) =>
    S.beach || (n.final ? 'rio' : Object.keys(SL.BEACH)[(S.res.filter((r) => r.a === S.me || r.b === S.me).length + S.ko.length) % 4]);
  // which closing scene a competition match gets
  const ending = (S, n, w) => {
    const ev = S.name.toUpperCase();
    if (n.final)
      return w
        ? { kind: 'champ', title: 'CHAMPIONS!', sub: ev }
        : { kind: 'silver', title: 'SILVER MEDAL', sub: `${nm(n.opp).toUpperCase()} TAKE THE TITLE` };
    if (n.bronze) return w ? { kind: 'bronze', title: 'BRONZE MEDAL!', sub: ev } : { kind: 'out', title: 'FOURTH PLACE', sub: ev };
    if (n.ko)
      return w
        ? { kind: 'win', title: 'YOU WIN!', sub: n.label === 'Semi-final' ? 'INTO THE FINAL!' : 'INTO THE SEMI-FINALS' }
        : {
            kind: 'out',
            title: n.label === 'Semi-final' ? 'NO FINAL' : 'KNOCKED OUT',
            sub: n.label === 'Semi-final' ? 'BRONZE MATCH NEXT' : ev
          };
    return null;
  };
  const text = (n) =>
    n.final
      ? 'Win and you are champions.'
      : n.bronze
        ? 'One last match, for a medal.'
        : n.label === 'Semi-final'
          ? 'Win and you are in the final. Lose and you play for bronze.'
          : n.ko
            ? 'Lose and you are out.'
            : 'Top two of the group go through.';
  // ---------- Beach Cup
  const saveCup = () => FL.store.save('cup', cup);
  const cupNew = () => {
    mode = 'cup';
    title('BEACH CUP');
    $('#tabbar').innerHTML = '';
    body(
      `<p style="font-size:19px;font-weight:700;margin-bottom:12px!important">Pick your nation. Ten nations, two groups, one champion.</p><div class="nats">${SL.IDS.map((id) => `<button class="bx" data-cn="${id}">${flag(id)}<span>${esc(nm(id))}</span></button>`).join('')}` +
        `</div>`
    );
  };
  const cupDuo = (first) =>
    U.duo({
      title: 'PICK YOUR DUO',
      fixed: true,
      get: () => ({ id: cup.me, duo: cup.duo }),
      set: (v) => {
        cup.duo = v.duo;
        saveCup();
      },
      label: first ? 'START CUP' : 'DONE',
      next: () => {
        cupDraw();
        U.show('comp');
      },
      back: () => {
        cupDraw();
        U.show('comp');
      }
    });
  const cupDraw = () => {
    mode = 'cup';
    const S = cup,
      n = C.next(S);
    title('BEACH CUP');
    bar(
      [
        ['next', 'Next'],
        ['grp', 'Groups'],
        ['ko', 'Finals'],
        ['top', 'Scorers']
      ],
      tab
    );
    if (tab === 'grp') return body(groups(S));
    if (tab === 'ko') return body(bracket(S));
    if (tab === 'top') return body(scorers(S));
    const me = pair(S.me, U.side(S.me, S.duo).two, 'arms');
    let left, right;
    if (n) {
      left = vs(me, pair(n.opp, best(n.opp)));
      right =
        `<h2>${n.label.toUpperCase()}</h2><p>${SL.BEACH[beachOf(S, n)][0]}. ${text(n)}` +
        `</p><button class="cta" data-play="1">PLAY</button><button class="bx" data-duo="1">Change duo</button><ul>${last(S)}</ul>`;
    } else if (S.champ) {
      left = vs(pair(S.champ, S.champ === S.me ? U.side(S.me, S.duo).two : best(S.champ), 'win'));
      right =
        `<h2>${S.champ === S.me ? 'YOU WON THE BEACH CUP!' : C.place(S).toUpperCase()}</h2><p>Final: ${esc(nm(S.champ))} beat ${esc(nm(S.second))}` +
        `. Bronze: ${esc(nm(S.third))}.</p><button class="cta" data-new="1">NEW CUP</button><ul>${last(S)}</ul>`;
    } else {
      left = vs(me);
      right =
        `<h2>${C.place(S).toUpperCase()}</h2><p>Your cup is over. The rest is still going.</p><button class="cta" data-fin="1">SEE WHO WINS</button>` +
        `<button class="bx" data-new="1">New cup</button><ul>${last(S)}</ul>`;
    }
    body(`<div class="nx">${left.html}<div class="rt">${right}</div></div>`);
    left.paint();
  };
  const back = (draw) => () => {
    draw();
    U.show('comp');
  };
  const cupPlay = () => {
    const S = cup,
      n = C.next(S);
    S.opp = n.opp;
    U.start({
      home: U.side(S.me, S.duo),
      away: U.side(n.opp),
      beach: beachOf(S, n),
      scene: (w) => ending(S, n, w),
      head: (w) => (w && n.final ? 'CHAMPIONS!' : w && n.bronze ? 'BRONZE MEDAL!' : null),
      onQuit: back(cupDraw),
      onEnd: (r) => {
        done(S, r);
        saveCup();
        tab = 'next';
        back(cupDraw)();
      }
    });
  };
  // ---------- Player Career
  const saveCar = () => FL.store.save('player', car),
    rnd = Math.random;
  const EV = [
      ['Rio Open', 'rio'],
      ['Gold Coast Open', 'gold'],
      ['Barcelona Open', 'barca'],
      ['Beach Cup', '']
    ],
    cost = (v) => Math.round(8 + Math.max(0, v - 55) ** 1.4 * 0.36);
  const drift = (sd, S, id) => {
    const d = (S.drift || {})[id] || 0;
    return d
      ? {
          ...sd,
          two: sd.two.map((p) => ({
            ...p,
            a: Object.fromEntries(Object.entries(p.a).map(([k, v]) => [k, Math.max(40, Math.min(99, v + d))]))
          }))
        }
      : sd;
  };
  const news = (t) => {
    car.news.unshift(`${car.yr}: ${t}`);
    car.news.length = Math.min(30, car.news.length);
  };
  const event = () => {
    const c = car,
      [n, b] = EV[c.ev];
    c.S = b ? C.open(c.p.nat, `${n} ${c.yr}`) : C.cup(c.p.nat, `${n} ${c.yr}`);
    c.S.beach = b;
    c.S.drift = c.drift;
  };
  const SKN = ['#F3C09A', '#DFA377', '#C48A5C', '#A06B47', '#845335', '#5E3A26'],
    HRC = ['#1A161C', '#3E2819', '#6E4629', '#9A5530', '#C99A55'],
    HRI = [1, 0, 3, 4, 2],
    STY = [
      ['short', 'Short'],
      ['fade', 'Fade'],
      ['buzz', 'Buzz'],
      ['quiff', 'Quiff'],
      ['mop', 'Mop'],
      ['curltop', 'Curls'],
      ['twists', 'Twists'],
      ['dreads', 'Dreads'],
      ['mohawk', 'Mohawk'],
      ['bun', 'Bun']
    ],
    BRD = ['None', 'Stubble', 'Full', 'Goatee'];
  const newP = () => ({ nat: 'br', num: 99, name: '', cm: 180, look: { skin: 2, hair: 1, style: 'short', beard: 0, b: 0.1 } });
  const grab = () => {
    const a = $('#pn'),
      b = $('#pu');
    if (a) {
      wip.name = a.value.trim().slice(0, 11);
      wip.num = Math.max(1, Math.min(99, parseInt(b.value) || 99));
    }
  };
  const pv = () => {
    const c = $('#pv');
    if (c) SL.portrait(c, SL.NAT[wip.nat].kit, { ...wip.look, cm: wip.cm, num: wip.num }, 'hips');
  };
  const carNew = () => {
    wip = wip || newP();
    mode = 'new';
    const w = wip,
      L = w.look,
      sw = (l, k, on) =>
        l
          .map(
            (c, i) =>
              `<button class="bx sw" data-${k}="${i}" aria-label="Colour ${i + 1}" style="background:${c};${on === i ? 'outline:3px solid #0B5E8A;outline-offset:1px' : ''}` +
              `"></button>`
          )
          .join('');
    title('NEW PLAYER');
    $('#tabbar').innerHTML = `<button class="cta" data-create="1" style="height:46px;font-size:19px;padding:0 24px">START</button>`;
    body(
      `<div class="frm"><div><canvas id="pv" width="70" height="96"></canvas><div class="hgt">` +
        `<button class="bx" data-cm="-1" aria-label="Shorter">−</button><b>${(w.cm / 100).toFixed(2)}` +
        ` m</b><button class="bx" data-cm="1" aria-label="Taller">+</button></div></div><div>
<div class="f tri"><div><label for="pn">Name on the shirt</label><input class="bx" id="pn" maxlength="11" autocomplete="off" value="${esc(w.name)}` +
        `" placeholder="Your name"></div><div><label for="pu">Number</label><input class="bx" id="pu" inputmode="numeric" maxlength="2" value="${w.num}` +
        `"></div><div><span class="lb">Nation</span>` +
        `<button class="bx" data-nn="1" style="height:42px;width:100%;padding:0 8px;display:flex;align-items:center;gap:8px;` +
        `font-size:17px">${flag(w.nat)}${esc(nm(w.nat))}</button></div></div>
<div class="f" style="display:flex;gap:16px"><div><span class="lb">Skin</span><div class="chips">${sw(SKN, 'nk', L.skin)}` +
        `</div></div><div><span class="lb">Hair colour</span><div class="chips">${sw(HRC, 'nh', HRI.indexOf(L.hair))}</div></div></div>
<div class="f"><span class="lb">Hair</span><div class="chips">${STY.map(([k, n]) => `<button class="bx${L.style === k ? ' on' : ''}" data-ns="${k}">${n}</button>`).join('')}` +
        `</div></div><div class="f"><span class="lb">Beard</span><div class="chips">${BRD.map((n, i) => `<button class="bx${L.beard === i ? ' on' : ''}" data-nb="${i}">${n}</button>`).join('')}` +
        `</div></div></div></div>`
    );
    pv();
  };
  const create = () => {
    grab();
    const w = wip,
      t = (w.cm - 180) / 5,
      a = { shk: 77, hed: Math.round(74 + t * 1.6), rec: 78, set: 76, spd: Math.round(79 - t * 1.4), srv: 74 };
    car = {
      v: 1,
      yr: 2027,
      ev: 0,
      xp: 60,
      caps: 0,
      pts: 0,
      news: [],
      hist: [],
      cups: [],
      drift: {},
      mate: SL.best(SL.NAT[w.nat].squad)[0],
      p: { name: w.name || 'Player', num: w.num, nat: w.nat, age: 19, a, ovr: SL.ovr(a), cm: w.cm, look: { ...w.look, cm: w.cm } }
    };
    news(`${car.p.name} joins ${nm(w.nat)} at 19.`);
    event();
    saveCar();
    wip = null;
    tab = 'next';
    carDraw();
  };
  const mates = () => {
      const c = car;
      return SL.NAT[c.p.nat].squad.map((p) => (p.num === c.p.num ? { ...p, num: p.num === 99 ? 98 : p.num + 1 } : p));
    },
    mine = () => [car.p, mates()[car.mate]];
  const mateDuo = () => {
    const sq = [car.p, ...mates()];
    U.duo({
      title: 'PICK YOUR PARTNER',
      fixed: true,
      get: () => ({ id: car.p.nat, duo: [0, car.mate + 1] }),
      set: (v) => {
        car.mate = v.duo[1] - 1;
        saveCar();
      },
      label: 'DONE',
      next: back(carDraw),
      back: back(carDraw),
      keep: 0,
      squad: sq
    });
  };
  const carDraw = () => {
    mode = 'car';
    const c = car,
      p = c.p,
      S = c.S,
      n = C.next(S);
    title(p.name.toUpperCase());
    bar(
      [
        ['next', 'Next'],
        ['me', 'Training'],
        ['grp', 'Groups'],
        ['ko', 'Finals'],
        ['hist', 'Career']
      ],
      tab
    );
    if (tab === 'grp') return body(groups(S));
    if (tab === 'ko') return body(bracket(S));
    if (tab === 'me')
      return body(
        `<div class="cards"><p><b>${p.ovr}</b>Overall</p><p><b>${p.age}</b>Years old</p><p><b>${(p.cm / 100).toFixed(2)}` +
          ` m</b>Height</p><p><b>${c.xp}</b>Training points</p></div>${SL.ATTR.map((k) => {
            const v = p.a[k],
              q = cost(v);
            return (
              `<div class="atr"><span>${SL.ATTRN[k]}</span><b>${v}</b><u><i style="width:${v}%"></i></u><button class="bx" data-up="${k}"${c.xp < q || v >= 99 ? ' disabled' : ''}` +
              `>${v >= 99 ? 'Max' : `+1 for ${q}`}</button></div>`
            );
          }).join('')}`
      );
    if (tab === 'hist')
      return body(
        `<div class="cards"><p><b>${p.age}</b>Years old</p><p><b>${c.caps}</b>Matches</p><p><b>${c.pts}</b>Points</p><p><b>${c.cups.length}` +
          `</b>Medals</p></div><div class="t2"><div class="rt"><h2>HONOURS</h2><ul>${
            c.hist
              .slice(-6)
              .reverse()
              .map((h) => `<li><span>${esc(h[0])}</span><span>${esc(h[1])}</span></li>`)
              .join('') || '<li>Nothing yet</li>'
          }` +
          `</ul></div><div class="rt"><h2>NEWS</h2><ul>${c.news
            .slice(0, 5)
            .map((x) => `<li style="font-weight:600;font-size:15px;line-height:1.25">${esc(x)}</li>`)
            .join('')}` +
          `</ul><button class="bx" data-retire="1" style="align-self:flex-start;padding:0 14px;margin-top:4px">Start a new career</button></div></div>`
      );
    const me = pair(p.nat, mine(), 'arms');
    let left, right;
    if (n) {
      left = vs(me, pair(n.opp, best(n.opp)));
      right =
        `<h2>${esc(S.name.toUpperCase())}</h2><p>${n.label}. ${text(n)}` +
        `</p><button class="cta" data-play="1">PLAY</button><button class="bx" data-duo="1">Partner: ${esc(mine()[1].name)}</button>${c.xp >= Math.min(...SL.ATTR.map((k) => cost(p.a[k]))) ? `<button class="bx" data-tb="me">Train: ${c.xp} points to use</button>` : ''}` +
        `<ul>${last(S)}</ul>`;
    } else {
      left = vs(me);
      right =
        `<h2>${C.place(S).toUpperCase()}</h2><p>${esc(S.name)} is over for you.${S.champ ? ` ${esc(nm(S.champ))} won it.` : ''}` +
        `</p><button class="cta" data-nextev="1">NEXT EVENT</button><ul>${last(S)}</ul>`;
    }
    body(`<div class="nx">${left.html}<div class="rt">${right}</div></div>`);
    left.paint();
  };
  const carPlay = () => {
    const c = car,
      p = c.p,
      S = c.S,
      n = C.next(S);
    S.opp = n.opp;
    U.start({
      home: { ...U.side(p.nat), two: mine() },
      away: drift(U.side(n.opp), S, n.opp),
      beach: beachOf(S, n),
      lock: 0,
      scene: (w) => ending(S, n, w),
      head: (w) => (w && n.final ? 'CHAMPIONS!' : null),
      onQuit: back(carDraw),
      onEnd: (R) => {
        const me = R.rep[0].find((q) => q.num === p.num) || { pts: 0, rt: 5.6 },
          win = R.s[0] > R.s[1],
          gain = Math.max(6, Math.round((me.rt - 4) * 10 + (win ? 10 : 0) + (n.ko ? 8 : 0)));
        done(S, R);
        c.xp += gain;
        c.caps++;
        c.pts += me.pts;
        if (R.mvp.t === 0 && R.mvp.num === p.num) {
          news(`Player of the match against ${nm(n.opp)}, ${me.pts} points.`);
          c.xp += 10;
        }
        saveCar();
        tab = 'next';
        back(carDraw)();
        U.toast(`Match rating ${me.rt}. +${gain} training points`);
      }
    });
  };
  const nextEv = () => {
    const c = car,
      S = c.S,
      p = c.p;
    C.finish(S);
    const pl = C.place(S);
    c.hist.push([S.name, pl]);
    if (/Champ|medal/.test(pl)) {
      c.cups.push([S.name, pl]);
      c.xp += pl === 'Champions' ? 60 : 30;
      news(`${pl === 'Champions' ? 'Champions of the' : pl + ' at the'} ${S.name}!`);
    } else news(`${S.name}: ${pl.toLowerCase()}.`);
    const t = C.top(S, 1)[0];
    if (t && t.id === p.nat && t.name === p.name) news(`Top scorer of the ${S.name} with ${t.v} points.`);
    if (p.age < 26) {
      const l = [...SL.ATTR].sort(() => rnd() - 0.5).slice(0, 2);
      for (const k of l) p.a[k] = Math.min(99, p.a[k] + 1);
      p.ovr = SL.ovr(p.a);
    }
    if (++c.ev >= EV.length) {
      c.ev = 0;
      c.yr++;
      p.age++;
      for (const id of SL.IDS)
        c.drift[id] = Math.max(-5, Math.min(5, Math.round(((c.drift[id] || 0) * 0.8 + (rnd() - 0.5) * 4) * 10) / 10));
      if (p.age > 32) {
        p.a.spd = Math.max(40, p.a.spd - 2);
        p.ovr = SL.ovr(p.a);
        news('The years start to show: a little slower this season.');
      } else news(`A new season. ${p.name} is ${p.age}.`);
    }
    event();
    saveCar();
    tab = 'next';
    carDraw();
  };
  SL.modes = {
    async open(k) {
      if (busy) return;
      busy = true;
      tab = 'next';
      try {
        if (k === 'cup') {
          if (!cup) cup = await FL.store.load('cup');
          cup ? cupDraw() : cupNew();
        } else {
          if (!car) car = await FL.store.load('player');
          car ? carDraw() : carNew();
        }
        U.show('comp');
      } finally {
        busy = false;
      }
    },
    tap(d) {
      const K = mode === 'cup';
      if (d.tb) {
        tab = d.tb;
        return K ? cupDraw() : carDraw();
      }
      if (d.cn) {
        cup = C.cup(d.cn);
        cup.duo = SL.best(SL.NAT[d.cn].squad).sort();
        saveCup();
        tab = 'next';
        return cupDuo(true);
      }
      if (d.play) return K ? cupPlay() : carPlay();
      if (d.duo) return K ? cupDuo() : mateDuo();
      if (d.fin) {
        C.finish(cup);
        saveCup();
        return cupDraw();
      }
      if (d.new) {
        cup = null;
        FL.store.wipe('cup');
        return cupNew();
      }
      if (d.cm) {
        grab();
        wip.cm = Math.max(165, Math.min(200, wip.cm + +d.cm));
        return carNew();
      }
      if (d.nk) {
        grab();
        wip.look.skin = +d.nk;
        return carNew();
      }
      if (d.nh) {
        grab();
        wip.look.hair = HRI[+d.nh];
        return carNew();
      }
      if (d.ns) {
        grab();
        wip.look.style = d.ns;
        return carNew();
      }
      if (d.nb) {
        grab();
        wip.look.beard = +d.nb;
        return carNew();
      }
      if (d.nn) {
        grab();
        $('#tabbar').innerHTML = '';
        return body(
          `<div class="nats">${SL.IDS.map((id) => `<button class="bx" data-nz="${id}">${flag(id)}<span>${esc(nm(id))}</span></button>`).join('')}</div>`
        );
      }
      if (d.nz) {
        wip.nat = d.nz;
        return carNew();
      }
      if (d.create) return create();
      if (d.up) {
        const p = car.p,
          q = cost(p.a[d.up]);
        if (car.xp >= q) {
          car.xp -= q;
          p.a[d.up]++;
          p.ovr = SL.ovr(p.a);
          saveCar();
        }
        return carDraw();
      }
      if (d.nextev) return nextEv();
      if (d.retire) {
        if (tapped) {
          tapped = 0;
          car = null;
          FL.store.wipe('player');
          return carNew();
        }
        tapped = 1;
        setTimeout(() => {
          tapped = 0;
        }, 3000);
        return U.toast('Tap again to delete this career');
      }
    },
    get cup() {
      return cup;
    },
    get car() {
      return car;
    }
  };
})();
