// World Cup and Player Career.
(() => {
  const $ = (s) => document.querySelector(s),
    U = SL.ui,
    C = SL.comp,
    { flag, esc } = U,
    nm = (id) => SL.NAT[id].name,
    body = (h) => {
      $('#cbody').innerHTML = h;
    },
    L = 'ABCDEFGH';
  let mode = 'cup',
    cup = null,
    car = null,
    tab = 'next',
    wip = null,
    busy = false;
  const bar = (t, on) => {
      $('#tabbar').innerHTML = t.map(([k, n]) => `<button class="bx${on === k ? ' on' : ''}" data-tb="${k}">${n}</button>`).join('');
    },
    title = (t) => {
      $('#ct').textContent = t;
    };
  const big = (id, lab) =>
    `<div>${flag(id)}<b>${esc(nm(id))}</b><canvas width="60" height="68" data-pt="${id}"></canvas>${lab || ''}</div>`;
  const paint = (g) =>
    document.querySelectorAll('[data-pt]').forEach((c) => {
      const id = c.dataset.pt,
        me = c.dataset.me && car,
        t = SL.team(id, g),
        p = me ? car.p : t.squad.reduce((a, b) => (b.ovr > a.ovr ? b : a));
      SL.portrait(c, t.kit, p.look, p.num, 'idle');
    });
  const pools = (S) =>
    `<div class="pools"${S.pools.length < 5 ? ' style="grid-template-columns:repeat(2,minmax(0,1fr))"' : ''}>${S.pools
      .map(
        (_, k) =>
          `<section class="po cut${S.pools[k].includes(S.me) ? ' me' : ''}"><h2>POOL ${L[k]}<small>W &nbsp;Pts</small></h2>${C.table(S, k)
            .map((r) => `<div>${flag(r.id)}<span>${esc(nm(r.id))}</span><b>${r.w}</b><b>${r.pts}</b></div>`)
            .join('')}` + `</section>`
      )
      .join('')}` + `</div>`;
  const bracket = (S) => {
    if (!S.ko.length)
      return (
        `<p style="font-size:19px;line-height:1.4">The knockout is drawn after the third pool match.<br>The first two of each pool go through${S.thirds ? ', with the two best third places' : ''}` +
        `.</p>`
      );
    const n = S.ko[0].length,
      tot = Math.log2(n) + 1,
      cols = [];
    for (let i = 0; i < tot; i++) {
      const R = S.ko[i],
        c = n >> i,
        ms = R ? R : Array.from({ length: c }, () => ({})),
        row = (id, s, o) =>
          `<div class="${s !== undefined && s < o ? 'l' : ''}">${id ? flag(id) + `<span>${esc(nm(id))}</span><b>${s ?? ''}</b>` : '<span>&nbsp;</span>'}</div>`;
      cols.push(
        `<div><h2>${C.RN[c].toUpperCase()}</h2>${ms.map((m) => `${m.bronze ? '<h2>BRONZE</h2>' : ''}<div class="tie${m.a === S.me || m.b === S.me ? ' me' : ''}">${row(m.a, m.s && m.s[0], m.s && m.s[1])}` + `${row(m.b, m.s && m.s[1], m.s && m.s[0])}</div>`).join('')}` +
          `</div>`
      );
    }
    return `<div class="br${n < 8 ? ' few' : ''}">${cols.join('')}</div>`;
  };
  const scorers = (S) => {
    const t = C.top(S, 16);
    if (!t.length) return '<p style="font-size:19px">No points yet.</p>';
    const half = (a, o) =>
      `<table class="tt"><tbody><tr><th></th><th></th><th>Player</th><th>Points</th></tr>${a.map((x, i) => `<tr class="${x.id === S.me ? 'me' : ''}"><td>${i + 1 + o}</td><td>${flag(x.id)}</td><td>${esc(x.name)}</td><td>${x.v}</td></tr>`).join('')}` +
      `</tbody></table>`;
    return `<div class="t2">${half(t.slice(0, 8), 0)}${half(t.slice(8), 8)}</div>`;
  };
  const last = (S) => {
    const r = [...S.res, ...S.ko.flat()].filter((x) => x.s && (x.a === S.me || x.b === S.me));
    return r
      .map((x) => {
        const h = x.a === S.me,
          s = h ? x.s : [x.s[1], x.s[0]];
        return `<li><span>${s[0] > s[1] ? 'Won' : 'Lost'} v ${esc(nm(h ? x.b : x.a))}</span><b>${s.join('-')}</b></li>`;
      })
      .reverse()
      .slice(0, 4)
      .join('');
  };
  const natGrid = (g, attr, list) =>
    `<div class="nats">${list.map((id) => `<button class="bx" data-${attr}="${id}">${flag(id)}<span>${esc(nm(id))}</span></button>`).join('')}</div>`;
  const done = (S, w) => {
    const e = [0, 1].map((t) => [t ? S.opp : S.me, w.rep[t].filter((p) => p.pts).map((p) => [p.name, p.pts])]);
    C.play(S, { s: w.s, d: w.d }, e);
  };
  // ---------- World Cup
  const saveCup = () => FL.store.save('cup', cup);
  const cupNew = () => {
    mode = 'cup';
    const g = U.S.g;
    title('WORLD CUP 2027');
    $('#tabbar').innerHTML = `<span class="seg">${U.seg('cg', ['m', 'w'], g, ['Men', 'Women'])}</span>`;
    body(
      `<p style="font-size:18px;font-weight:700;margin-bottom:8px!important">${g === 'm' ? 'Poland, September 2027' : 'USA and Canada, August 2027'}` +
        `. Pick your nation. Real pools, 32 teams.</p>${natGrid(g, 'cn', SL.POOLS[g].flat())}`
    );
  };
  const cupStart = (id) => {
    const g = U.S.g;
    cup = C.make({ name: 'World Cup 2027', g, me: id, pools: SL.POOLS[g].map((p) => [...p]) });
    cup.line = [...U.line(id, g)];
    saveCup();
    tab = 'next';
    cupDraw();
  };
  const cupDraw = () => {
    mode = 'cup';
    const S = cup,
      n = C.next(S);
    title(S.g === 'm' ? 'WORLD CUP' : "WOMEN'S CUP");
    bar(
      [
        ['next', 'Next'],
        ['pools', 'Pools'],
        ['ko', 'Knockout'],
        ['top', 'Scorers']
      ],
      tab
    );
    if (tab === 'pools') return body(pools(S));
    if (tab === 'ko') return body(bracket(S));
    if (tab === 'top') return body(scorers(S));
    const k = C.pool(S, S.me);
    let left, right;
    if (n) {
      left = `<div class="vs2">${big(S.me)}<em>VS</em>${big(n.opp)}</div>`;
      right =
        `<h2>${n.label.toUpperCase()}</h2><p>${n.ko ? 'Lose and you are out.' : `${SL.CITY[S.g][k]}. Top two of the pool go through.`}` +
        `</p><button class="cta" data-play="1">PLAY</button><button class="bx" data-luc="1">Line-up</button><ul>${last(S)}</ul>`;
      if (n.bronze) right = right.replace('Lose and you are out.', 'One last match, for a medal.');
      if (n.final) right = right.replace('Lose and you are out.', 'Win and you are world champions.');
    } else if (S.champ) {
      left = `<div class="vs2" style="grid-template-columns:1fr">${big(S.champ, '<p style="font-weight:700;margin-top:4px!important">World champions</p>')}</div>`;
      right =
        `<h2>${S.champ === S.me ? 'YOU WON THE WORLD CUP!' : C.place(S).toUpperCase()}</h2><p>${esc(nm(S.me))}: ${C.place(S).toLowerCase()}` +
        `.<br>Final: ${esc(nm(S.champ))} beat ${esc(nm(S.second))}. Bronze: ${esc(nm(S.third))}` +
        `.</p><button class="cta" data-new="1">NEW WORLD CUP</button><ul>${last(S)}</ul>`;
    } else {
      left = `<div class="vs2" style="grid-template-columns:1fr">${big(S.me)}</div>`;
      right =
        `<h2>${C.place(S).toUpperCase()}</h2><p>Your World Cup is over. The rest is still going.</p><button class="cta" data-fin="1">SEE WHO WINS</button>` +
        `<button class="bx" data-new="1">New World Cup</button><ul>${last(S)}</ul>`;
    }
    body(`<div class="nx">${left}<div class="rt">${right}</div></div>`);
    paint(S.g);
  };
  const drift = (sd, S, id) => {
    const d = (S.drift || {})[id] || 0;
    if (d)
      sd.six = sd.six.map((p) => ({
        ...p,
        a: Object.fromEntries(Object.entries(p.a).map(([k, v]) => [k, Math.max(20, Math.min(99, v + d))]))
      }));
    return sd;
  };
  // which closing scene a competition match gets
  const ending = (S, n, w) => {
    const ev = S.name.toUpperCase();
    if (n.final)
      return w
        ? { kind: 'champ', title: S.kind && S.kind !== 'wc' ? 'CHAMPIONS!' : 'WORLD CHAMPIONS!', sub: ev }
        : { kind: 'silver', title: 'SILVER MEDAL', sub: `SO CLOSE. ${nm(n.opp).toUpperCase()} TAKE THE TITLE` };
    if (n.bronze) return w ? { kind: 'bronze', title: 'BRONZE MEDAL!', sub: ev } : { kind: 'out', title: 'FOURTH PLACE', sub: ev };
    if (n.ko)
      return w
        ? {
            kind: 'win',
            title: 'YOU WIN!',
            sub: { 'Round of 16': 'INTO THE QUARTER-FINALS', 'Quarter-final': 'INTO THE SEMI-FINALS', 'Semi-final': 'INTO THE FINAL!' }[
              n.label
            ]
          }
        : {
            kind: 'out',
            title: n.label === 'Semi-final' ? 'NO FINAL THIS TIME' : 'KNOCKED OUT',
            sub: n.label === 'Semi-final' ? 'BRONZE MATCH NEXT' : `OUT IN THE ${n.label.toUpperCase()}`
          };
    return null;
  };
  const cupPlay = () => {
    const S = cup,
      n = C.next(S);
    S.opp = n.opp;
    U.start({
      home: U.side(S.me, S.g, null, S.line),
      away: U.side(n.opp, S.g),
      women: S.g === 'w',
      scene: (w) => ending(S, n, w),
      head: (w) => (w ? (n.final ? 'WORLD CHAMPIONS!' : n.bronze ? 'BRONZE MEDAL!' : 'YOU WIN!') : null),
      onQuit: () => {
        cupDraw();
        U.show('comp');
      },
      onEnd: (r) => {
        done(S, r);
        saveCup();
        tab = 'next';
        cupDraw();
        U.show('comp');
      }
    });
  };
  // ---------- Player Career
  const saveCar = () => FL.store.save('player', car);
  const EV = { nl: 'Nations League', wc: 'World Cup', og: 'Olympic Games', ct: 'Continental Cup', nb: 'Nations League B' };
  const rnd = () => Math.random(),
    shuffle = (a) => {
      const b = [...a];
      for (let i = b.length - 1; i > 0; i--) {
        const j = Math.floor(rnd() * (i + 1));
        [b[i], b[j]] = [b[j], b[i]];
      }
      return b;
    };
  const newP = () => ({ g: 'm', nat: 'br', pos: 'H', num: 99, name: '', skin: 1, hair: 1, style: 0 });
  const rank = (g, ids) => [...ids].sort((a, b) => sOf(g, b) - sOf(g, a)),
    sOf = (g, id) => SL.STR[g][id] + (((car || {}).drift || {})[id] || 0);
  const calendar = (y) => {
    const o = ['nl'];
    if (y % 2) o.push('wc');
    else if (y % 4 === 0) o.push('og');
    else o.push('ct');
    return o;
  };
  const pots = (ids, n) => {
    const P = Array.from({ length: n }, () => []);
    for (let i = 0; i < ids.length; i += n) shuffle(ids.slice(i, i + n)).forEach((id, k) => P[k].push(id));
    return P;
  };
  const event = () => {
    const c = car,
      g = c.p.g,
      me = c.p.nat,
      all = rank(g, SL.POOLS[g].flat());
    let k = calendar(c.yr)[c.ev],
      P,
      th = 0;
    if (k === 'nl') {
      const t = all.slice(0, 16),
        b = all.slice(16);
      if (t.includes(me)) P = pots(t, 4);
      else {
        P = pots(b, 4);
        k = 'nb';
      }
    }
    if (k === 'og') {
      if (all.slice(0, 12).includes(me)) {
        P = pots(all.slice(0, 12), 3);
        th = 2;
      } else k = 'ct';
    }
    if (k === 'wc') P = c.yr === 2027 ? SL.POOLS[g].map((p) => [...p]) : pots(all, 8);
    if (k === 'ct') {
      const f = SL.NAT[me].conf,
        z = all.filter((id) => SL.NAT[id].conf === f),
        t = z.slice(0, 8);
      if (!t.includes(me)) t[7] = me;
      if (t.length < 8) for (const id of all) if (t.length < 8 && !t.includes(id)) t.push(id);
      P = pots(t, 2);
    }
    c.S = C.make({ name: `${EV[k]} ${c.yr}`, g, me, pools: P, thirds: th });
    c.S.kind = k;
    c.S.drift = c.drift;
  };
  const squad = () => {
    const c = car,
      t = SL.team(c.p.nat, c.p.g),
      sq = t.squad.map((p) => p);
    let w = -1;
    sq.forEach((p, i) => {
      if (p.pos === c.p.pos && (w < 0 || p.ovr < sq[w].ovr)) w = i;
    });
    const me = c.p;
    sq.forEach((p, i) => {
      if (p.num === me.num && i !== w) sq[i] = { ...p, num: me.num === 1 ? 24 : me.num - 1 };
    });
    sq[w] = me;
    return { sq, w };
  };
  // starter, substitute or out of the six
  const role = () => {
    const c = car,
      p = c.p,
      { sq } = squad(),
      n = p.pos === 'H' || p.pos === 'M' ? 2 : 1,
      o = sq
        .filter((x) => x.pos === p.pos && x !== p)
        .map((x) => x.ovr)
        .sort((a, b) => b - a),
      need = o[n - 1] - (c.trust - 20) * 0.2;
    c.need = Math.round(need);
    return p.ovr >= need ? 'Starter' : 'Substitute';
  };
  const cost = (v) => Math.round(8 + Math.max(0, v - 55) ** 1.4 * 0.36);
  const news = (t) => {
    car.news.unshift(`${car.yr}: ${t}`);
    car.news.length = Math.min(30, car.news.length);
  };
  const carNew = () => {
    wip = wip || newP();
    mode = 'new';
    const w = wip;
    title('NEW PLAYER');
    $('#tabbar').innerHTML = `<span class="seg">${U.seg('ng', ['m', 'w'], w.g, ['Men', 'Women'])}</span>`;
    body(
      `<div class="frm"><div><canvas id="pv" width="60" height="68"></canvas>` +
        `<button class="cta" data-create="1" style="width:190px;height:52px;margin-top:12px">START</button></div><div>
<div class="f" style="display:grid;grid-template-columns:1fr 96px;gap:12px"><div><label for="pn">Name on the shirt</label>` +
        `<input class="bx" id="pn" maxlength="11" autocomplete="off" value="${esc(w.name)}` +
        `" placeholder="Your name"></div><div><label for="pu">Number</label><input class="bx" id="pu" inputmode="numeric" maxlength="2" value="${w.num}` +
        `"></div></div>
<div class="f"><span class="lb">Position</span><div class="chips">${Object.entries(SL.POSN)
          .map(([k, n]) => `<button class="bx${w.pos === k ? ' on' : ''}" data-np="${k}">${n}</button>`)
          .join('')}` +
        `</div></div>
<div class="f" style="display:flex;gap:18px"><div><span class="lb">Skin</span><div class="chips">${['#F0B283', '#C98A5B', '#8F5A3A', '#6B4029'].map((c, i) => `<button class="bx" data-nk="${i}" aria-label="Skin ${i + 1}" style="background:${c};${w.skin === i ? 'outline:3px solid #1450A3;outline-offset:1px' : ''}` + `"></button>`).join('')}` +
        `</div></div><div><span class="lb">Hair</span><div class="chips">${['#3A2417', '#15131A', '#D6A046', '#7A4322'].map((c, i) => `<button class="bx" data-nh="${i}" aria-label="Hair ${i + 1}" style="background:${c};${w.hair === i ? 'outline:3px solid #1450A3;outline-offset:1px' : ''}` + `"></button>`).join('')}` +
        `</div></div></div>
<div class="f"><span class="lb">Nation</span>` +
        `<button class="bx" data-nn="1" style="height:44px;padding:0 14px;display:flex;align-items:center;gap:10px;font-size:18px">${flag(w.nat)}` +
        `${esc(nm(w.nat))}<span style="font-weight:600;font-size:15px">Change</span></button></div></div></div>`
    );
    pv();
  };
  const pv = () => {
    const w = wip,
      c = $('#pv');
    if (c)
      SL.portrait(
        c,
        SL.NAT[w.nat].kit,
        { skin: w.skin, hair: w.hair, f: w.g === 'w', style: 0, tall: SL.tall(SL.HT[w.g][w.pos]) },
        w.num || 1,
        'idle'
      );
  };
  const grab = () => {
    const a = $('#pn'),
      b = $('#pu');
    if (a) {
      wip.name = a.value.trim().slice(0, 11);
      wip.num = Math.max(1, Math.min(99, parseInt(b.value) || 99));
    }
  };
  const create = () => {
    grab();
    const w = wip,
      str = SL.STR[w.g][w.nat],
      t = Math.max(60, Math.min(74, str - 15)),
      a = SL.make(w.pos, t, rnd),
      cm = SL.HT[w.g][w.pos];
    car = {
      v: 1,
      yr: 2027,
      ev: 0,
      trust: 40,
      xp: 30,
      caps: 0,
      pts: 0,
      news: [],
      hist: [],
      cups: [],
      drift: {},
      p: {
        name: w.name || 'Player',
        num: w.num,
        pos: w.pos,
        g: w.g,
        nat: w.nat,
        age: 19,
        a,
        ovr: SL.ovr(a, w.pos),
        cm,
        look: { skin: w.skin, hair: w.hair, f: w.g === 'w', style: 0, bulk: 0, tall: SL.tall(cm) }
      }
    };
    news(`${car.p.name} joins the ${nm(w.nat)} squad at 19.`);
    event();
    saveCar();
    wip = null;
    tab = 'next';
    carDraw();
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
        ['pools', 'Pools'],
        ['ko', 'Knockout'],
        ['hist', 'Career']
      ],
      tab
    );
    if (tab === 'pools') return body(pools(S));
    if (tab === 'ko') return body(bracket(S));
    if (tab === 'me') {
      const r = role();
      body(
        `<div class="cards"><p><b>${p.ovr}</b>Overall</p><p><b>${r}</b>${r === 'Starter' ? 'Keep it up' : `Needs about ${c.need} overall`}` +
          `</p><p><b>${Math.round(c.trust)}%</b>Coach trust</p><p><b>${c.xp}</b>Training points</p></div>${SL.ATTR.map((k) => {
            const v = p.a[k],
              q = cost(v);
            return (
              `<div class="atr"><span>${SL.ATTRN[k]}</span><b>${v}</b><u><i style="width:${v}%"></i></u><button class="bx" data-up="${k}"${c.xp < q || v >= 99 ? ' disabled' : ''}` +
              `>${v >= 99 ? 'Max' : `+1 for ${q}`}</button></div>`
            );
          }).join('')}`
      );
      return;
    }
    if (tab === 'hist') {
      body(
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
      return;
    }
    const r = role();
    let left = `<div class="vs2">${big(p.nat).replace('data-pt', 'data-me="1" data-pt')}<em>VS</em>${n ? big(n.opp) : ''}</div>`,
      right;
    if (n)
      right =
        `<h2>${esc(S.name.toUpperCase())}</h2><p>${n.label}. You are a <b>${r.toLowerCase()}</b>${r === 'Starter' ? '.' : ': you come on in the last set, at 8-8.'}` +
        `</p><button class="cta" data-play="1">PLAY</button>${c.xp >= Math.min(...SL.ATTR.map((k) => cost(p.a[k]))) ? `<button class="bx" data-tb="me">Train: ${c.xp} points to use</button>` : ''}` +
        `<ul>${last(S)}</ul>`;
    else {
      left = `<div class="vs2" style="grid-template-columns:1fr">${big(p.nat).replace('data-pt', 'data-me="1" data-pt')}</div>`;
      right =
        `<h2>${S.champ ? C.place(S).toUpperCase() : C.place(S).toUpperCase()}</h2><p>${esc(S.name)} is over for you.${S.champ ? ` ${esc(nm(S.champ))} won it.` : ''}` +
        `</p><button class="cta" data-nextev="1">NEXT EVENT</button><ul>${last(S)}</ul>`;
    }
    body(`<div class="nx">${left}<div class="rt">${right}</div></div>`);
    paint(p.g);
  };
  const carPlay = () => {
    const c = car,
      p = c.p,
      S = c.S,
      n = C.next(S),
      g = p.g,
      r = role(),
      { sq, w } = squad();
    S.opp = n.opp;
    const l = SL.best(sq);
    if (!l.includes(w)) {
      const s = p.pos === 'H' ? 4 : p.pos === 'M' ? 5 : SL.SLOTS.indexOf(p.pos);
      l[s] = w;
    }
    const k = l.indexOf(w),
      start = r === 'Starter',
      lose = rnd() < 0.5;
    U.start({
      home: { ...U.side(p.nat, g, sq, l) },
      away: drift(U.side(n.opp, g), S, n.opp),
      women: g === 'w',
      lock: k,
      ...(start ? {} : { best: 3, toPts: 15, from: { sets: [1, 1], pts: [8, 8] } }),
      scene: (x) => ending(S, n, x),
      head: (x) => (x && n.final ? 'CHAMPIONS!' : null),
      onQuit: () => {
        carDraw();
        U.show('comp');
      },
      onEnd: (R) => {
        const me = R.rep[0].find((q) => q.num === p.num) || { pts: 0, rt: 5.6, dig: 0, ast: 0, kill: 0, blk: 0, ace: 0 },
          win = R.s[0] > R.s[1];
        if (!start) R.d = [lose ? [12, 15] : [15, 12], lose ? [15, 11] : [11, 15], ...R.d];
        done(S, R);
        const gain = Math.round((me.rt - 4) * 9 + (win ? 8 : 0) + (n.ko ? 8 : 0)) + 6;
        c.xp += Math.max(5, gain);
        c.trust = Math.max(5, Math.min(100, c.trust + (me.rt - 5.9) * 4 + (win ? 3 : -1)));
        c.caps++;
        c.pts += me.pts;
        if (R.mvp.num === p.num && R.mvp.t === 0) {
          news(`Player of the match against ${nm(n.opp)}, ${me.pts} points.`);
          c.xp += 10;
        } else if (me.pts > 11) news(`${me.pts} points against ${nm(n.opp)}.`);
        saveCar();
        tab = 'next';
        carDraw();
        U.show('comp');
        U.toast(`Match rating ${me.rt}. +${Math.max(5, gain)} training points`);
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
    const best = C.top(S, 1)[0];
    if (best && best.id === p.nat && best.name === p.name) news(`Top scorer of the ${S.name} with ${best.v} points.`);
    if (p.age < 27) {
      const w = p.age < 23 ? 2 : 1,
        ks = { S: ['set', 'srv'], O: ['atk', 'srv'], H: ['atk', 'rec'], M: ['blk', 'atk'], L: ['rec', 'spd'] }[p.pos];
      for (const k of ks) p.a[k] = Math.min(99, p.a[k] + w);
      p.ovr = SL.ovr(p.a, p.pos);
      news(`Growing up fast: ${p.ovr} overall.`);
    }
    c.ev++;
    if (c.ev >= calendar(c.yr).length) {
      c.ev = 0;
      c.yr++;
      p.age++;
      for (const id of SL.POOLS[p.g].flat())
        c.drift[id] = Math.max(-6, Math.min(6, Math.round(((c.drift[id] || 0) * 0.8 + (rnd() - 0.5) * 4) * 10) / 10));
      if (p.age > 31) {
        for (const k of ['spd', 'atk', 'blk']) p.a[k] = Math.max(30, p.a[k] - (p.age > 34 ? 2 : 1));
        p.ovr = SL.ovr(p.a, p.pos);
        news('The years start to show: a little slower this season.');
      } else news(`A new season. ${p.name} is ${p.age}.`);
    }
    event();
    saveCar();
    tab = 'next';
    carDraw();
  };
  // ---------- taps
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
          if (!car) {
            car = await FL.store.load('player');
            if (car) {
              car.p.cm = SL.HT[car.p.g][car.p.pos];
              car.p.look.tall = SL.tall(car.p.cm);
            }
          }
          car ? carDraw() : carNew();
        }
        U.show('comp');
        if (mode === 'cup' && cup) paint(cup.g);
      } finally {
        busy = false;
      }
    },
    tap(d) {
      const cupM = mode === 'cup';
      if (d.tb) {
        tab = d.tb;
        return cupM ? cupDraw() : carDraw();
      }
      if (d.cg) {
        U.S.g = d.cg;
        U.write();
        return cupNew();
      }
      if (d.cn) return cupStart(d.cn);
      if (d.play) return cupM ? cupPlay() : carPlay();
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
      if (d.luc)
        return U.lineup({
          id: cup.me,
          g: cup.g,
          get: () => cup.line,
          set: (n) => {
            cup.line = n;
            saveCup();
          },
          reset: () => {
            cup.line = SL.best(SL.team(cup.me, cup.g).squad);
            saveCup();
          },
          back: () => {
            cupDraw();
            U.show('comp');
          }
        });
      if (d.ng) {
        grab();
        wip.g = d.ng;
        if (!SL.POOLS[d.ng].flat().includes(wip.nat)) wip.nat = 'br';
        return carNew();
      }
      if (d.np) {
        grab();
        wip.pos = d.np;
        return carNew();
      }
      if (d.nk) {
        grab();
        wip.skin = +d.nk;
        return carNew();
      }
      if (d.nh) {
        grab();
        wip.hair = +d.nh;
        return carNew();
      }
      if (d.nn) {
        grab();
        return body(natGrid(wip.g, 'nz', SL.POOLS[wip.g].flat()));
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
          p.ovr = SL.ovr(p.a, p.pos);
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
  let tapped = 0;
})();
