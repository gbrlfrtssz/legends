// Championship and Driver Career. Both run on the same season: 22 drivers, a calendar, qualifying, sprints and races.
(() => {
  const $ = (s) => document.querySelector(s),
    U = PL.ui,
    { esc, fmt } = U,
    body = (h) => {
      $('#cbody').innerHTML = h;
    },
    T = PL.TRACKS,
    SHORT = [0, 2, 7, 9, 11, 13, 20, 23],
    NATS = ['Australia', 'Brazil', 'Britain', 'France', 'Germany', 'Italy', 'Japan', 'Portugal', 'Spain', 'USA'],
    HC = ['#E22B33', '#FFC917', '#1F6FD6', '#12824A', '#FF77BC', '#FFFFFF', '#23222E', '#8C4AD6'],
    SK = [
      ['pace', 'Pace', 'Top speed'],
      ['grip', 'Cornering', 'Grip in bends'],
      ['tyres', 'Tyre care', 'Tyres last longer']
    ];
  let S = null,
    mode = 'gp',
    tab = 'next',
    sel = null,
    wip = null,
    busy = false;
  const save = () => FL.store.save(mode, S),
    title = (t) => {
      $('#ct').textContent = t;
    },
    bar = (t) => {
      $('#tabbar').innerHTML = t.map(([k, n]) => `<button class="bx${tab === k ? ' on' : ''}" data-tb="${k}">${n}</button>`).join('');
    };
  const roster = () =>
    PL.TEAMS.flatMap((t) =>
      t.d.map((d, j) => ({ id: t.i * 2 + j, ti: t.i, first: d.first, last: d.last, code: d.code, nat: d.nat, ovr: d.ovr }))
    );
  const season = (o) => {
    S = {
      v: 1,
      year: 2027,
      round: 0,
      ev: 'q',
      drv: roster(),
      car: PL.TEAMS.map((t) => t.car),
      pts: {},
      wins: {},
      grid: null,
      log: [],
      cal: o.short ? SHORT : T.map((_, i) => i),
      ...o
    };
  };
  const me = () => S.drv.find((d) => d.id === S.me),
    team = (d) => {
      const t = PL.TEAMS[d.ti];
      return d.id === S.me && S.helm ? { ...t, h: S.helm, key: 'me' + t.i + S.helm } : t;
    };
  const ent = (d) => ({ t: team(d), id: d.id, ovr: d.ovr, car: S.car[d.ti], code: d.code, name: d.last });
  const laps = (sp) => (sp ? Math.max(3, Math.round(S.laps * 0.5)) : S.laps),
    trk = () => S.cal[S.round],
    wx = () => {
      const R = PL.rng(S.seed + S.round * 131 + S.year * 7)(),
        h = { night: 0.06, day: 0.2, haze: 0.36, dusk: 0.1 }[T[trk()].sky];
      return R < h * 0.45 ? 'Rain' : R < h ? 'Mixed' : 'Dry';
    };
  const rank = () =>
      S.drv.map((d) => ({ d, p: S.pts[d.id] || 0, w: S.wins[d.id] || 0 })).sort((a, b) => b.p - a.p || b.w - a.w || b.d.ovr - a.d.ovr),
    rankT = () =>
      PL.TEAMS.map((t) => ({ t, p: S.drv.filter((d) => d.ti === t.i).reduce((s, d) => s + (S.pts[d.id] || 0), 0) })).sort(
        (a, b) => b.p - a.p || S.car[b.t.i] - S.car[a.t.i]
      );
  const target = () => {
    const a = S.drv
        .filter((d) => d.id !== S.me)
        .map((d) => PL.rate(S.car[d.ti], d.ovr))
        .sort((x, y) => y - x),
      v = PL.rate(S.car[me().ti], me().ovr);
    return Math.min(20, Math.max(1, a.filter((x) => x > v).length + 1));
  };
  // ---- running an event
  const lineup = (tm) =>
    S.drv
      .map((d) => ({
        d,
        t:
          tm && d.id === S.me
            ? tm
            : PL.simTime(trk(), { car: S.car[d.ti], ovr: d.ovr }, Math.random, wx() === 'Rain' ? 1 : 0, U.S.opt.level)
      }))
      .sort((a, b) => a.t - b.t);
  const setGrid = (q) => {
    S.grid = q.map((x) => x.d.id);
    S.qt = q.slice(0, 3).map((x) => [x.d.code, x.t]);
    S.ev = T[trk()].sprint ? 's' : 'r';
    save();
  };
  const goQ = () => {
    const w = wx();
    U.start({
      track: trk(),
      laps: 1,
      weather: w === 'Rain' ? 'Rain' : 'Dry',
      wing: S.wing ?? 1,
      quali: true,
      grid: [{ ...U.boostMe(ent(me()), S.sk), tyre: w === 'Rain' ? 'W' : 'S' }],
      onQuit: back,
      onEnd: (q) => {
        setGrid(lineup(q.best));
        tab = 'next';
        back();
        U.toast(`You start P${S.grid.indexOf(S.me) + 1}`);
      }
    });
  };
  const goR = () => {
    const sp = S.ev === 's',
      w = wx(),
      L = laps(sp),
      D = Object.fromEntries(S.drv.map((d) => [d.id, d])),
      g = S.grid.map((id) => (id === S.me ? { ...U.boostMe(ent(D[id]), S.sk), tyre: S.tyre || (w === 'Rain' ? 'W' : 'M') } : ent(D[id])));
    U.start({
      track: trk(),
      laps: L,
      weather: w,
      wing: S.wing ?? 1,
      grid: g,
      onQuit: back,
      head: () => `${T[trk()].name} ${sp ? 'Sprint' : 'Grand Prix'}, round ${S.round + 1} of ${S.cal.length}`,
      onEnd: (q) => {
        settle(
          q.R.map((x) => x.c.id),
          q
        );
        back();
      }
    });
  };
  const simR = () => {
    const D = Object.fromEntries(S.drv.map((d) => [d.id, d]));
    return S.grid
      .map((id, i) => {
        const d = D[id],
          v = PL.rate(S.car[d.ti], d.ovr) + (id === S.me && S.sk ? (S.sk.pace + S.sk.grip) * 0.9 : 0);
        return [id, v - i * 0.35 + (Math.random() + Math.random() - 1) * 9];
      })
      .sort((a, b) => b[1] - a[1])
      .map((x) => x[0]);
  };
  const settle = (ids, q) => {
    const sp = S.ev === 's',
      P = sp ? PL.SPR : PL.PTS;
    ids.forEach((id, i) => {
      if (P[i]) S.pts[id] = (S.pts[id] || 0) + P[i];
    });
    if (!sp) S.wins[ids[0]] = (S.wins[ids[0]] || 0) + 1;
    const p = ids.indexOf(S.me) + 1;
    S.log.push({ t: trk(), sp: sp ? 1 : 0, p, w: ids[0], pts: P[p - 1] || 0 });
    if (S.sk) {
      const g = target(),
        x = (p <= g ? 2 : p <= g + 3 ? 1 : 0) + (p === 1 ? 2 : p <= 3 ? 1 : 0);
      S.xp += x;
      S.stat.n++;
      if (p === 1) S.stat.w++;
      if (p <= 3) S.stat.p++;
      if (x) setTimeout(() => U.toast(`+${x} skill point${x > 1 ? 's' : ''}`), 500);
    }
    void q;
    if (sp) S.ev = 'r';
    else {
      S.round++;
      S.ev = 'q';
      S.grid = null;
      if (S.round >= S.cal.length) S.film = 1;
    }
    save();
  };
  const back = () => {
    U.show('comp');
    draw();
  };
  // ---- screens
  const filmNow = () => {
    const R = rank(),
      c = R[0],
      p = R.findIndex((x) => x.d.id === S.me) + 1,
      w = p === 1;
    S.film = 0;
    save();
    U.film(
      {
        kind: w ? 'champ' : 'lost',
        t: team(me()),
        c: team(c.d),
        title: w ? 'WORLD CHAMPION!' : p <= 3 ? 'TITLE LOST' : 'SEASON OVER',
        sub: w ? `${me().last}  ${S.year}  ${R[0].p} POINTS` : `CHAMPION: ${c.d.last}.  YOU: P${p}`
      },
      back
    );
  };
  const draw = () => {
    if (S && S.film) return filmNow();
    if (!S) return mode === 'gp' ? newGp() : newCar();
    title(mode === 'gp' ? `SEASON ${S.year}` : esc(me().last));
    bar([
      ['next', 'Next'],
      ['cal', 'Calendar'],
      ['drv', 'Drivers'],
      ['tms', 'Teams'],
      ...(S.sk ? [['me', S.xp ? `Skills (${S.xp})` : 'Skills']] : [])
    ]);
    ({ next: scrNext, cal: scrCal, drv: scrDrv, tms: scrTms, me: scrMe })[tab]();
  };
  const table = (R, h, f) =>
    `<table class="tt"><tbody><tr>${h.map((x) => `<th>${x}</th>`).join('')}</tr>${R.map(f).join('')}</tbody></table>`;
  const scrDrv = () => {
    const R = rank(),
      f = (o) => (x, i) =>
        `<tr class="${x.d.id === S.me ? 'me' : ''}"><td>${i + 1 + o}</td><td><s style="background:${PL.TEAMS[x.d.ti].a}"></s>${esc(x.d.last)}` +
        `</td><td>${x.w || ''}</td><td>${x.p}</td></tr>`,
      h = ['', 'Driver', 'Wins', 'Points'];
    body(`<div class="t2">${table(R.slice(0, 11), h, f(0))}${table(R.slice(11), h, f(11))}</div>`);
  };
  const scrTms = () => {
    const m = me().ti;
    body(
      table(
        rankT(),
        ['', 'Team', 'Drivers', 'Points'],
        (x, i) =>
          `<tr class="${x.t.i === m ? 'me' : ''}"><td>${i + 1}</td><td><s style="background:${x.t.a}"></s>${x.t.n}</td><td>${S.drv
            .filter((d) => d.ti === x.t.i)
            .map((d) => esc(d.last))
            .join(', ')}` + `</td><td>${x.p}</td></tr>`
      )
    );
  };
  const scrCal = () => {
    const res = {};
    S.log.forEach((l) => {
      if (!l.sp) res[l.t] = l.p;
    });
    body(
      `<div class="gr c" style="left:0;right:0;top:0">${S.cal.map((t, i) => `<button class="bx${i === S.round ? ' on' : i < S.round ? ' dn' : ''}" data-cal="${i}" aria-label="${esc(T[t].name)}">${U.trackSvg(t, 's')}` + `<span>${T[t].code}${T[t].sprint ? '<em></em>' : ''}</span><small>${res[t] ? 'P' + res[t] : T[t].date.replace(/^(\d+).*? (\w+)$/, '$1 $2')}` + `</small></button>`).join('')}` +
        `</div>${S.cal.length < 9 ? '<p style="position:absolute;top:84px;font-size:17px">Short season, 8 races. A red dot means a sprint weekend.</p>' : ''}`
    );
  };
  const scrNext = () => {
    if (S.round >= S.cal.length) return over();
    const t = trk(),
      K = T[t],
      w = wx(),
      sp = S.ev === 's',
      gp = S.grid ? S.grid.indexOf(S.me) + 1 : 0,
      R = rank(),
      my = R.findIndex((x) => x.d.id === S.me),
      nm = { q: 'QUALIFYING', s: `SPRINT, ${laps(1)} LAPS`, r: `RACE, ${laps(0)} LAPS` }[S.ev],
      TY = w === 'Rain' ? ['I', 'W'] : ['S', 'M', 'H'],
      ty = TY.includes(S.tyre) ? S.tyre : w === 'Rain' ? 'W' : 'M';
    S.tyre = ty;
    const li = S.log
      .slice(-2)
      .reverse()
      .map((l) => `<li><span>${esc(T[l.t].name)}${l.sp ? ' sprint' : ''}</span><b>P${l.p}${l.pts ? `, ${l.pts} pts` : ''}</b></li>`)
      .join('');
    body(
      `<div class="nx"><div class="big">${U.trackSvg(t)}<div><h2>${esc(K.name.toUpperCase())}</h2>Round ${S.round + 1} of ${S.cal.length}` +
        `, ${esc(K.city)}<br>${K.date}, ${{ Dry: 'dry', Mixed: 'rain may come', Rain: 'rain' }[w]}` +
        `</div></div><div class="rt"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><h2>${nm}` +
        `</h2><button class="bx" data-lv="1" style="height:34px;padding:0 10px;font-size:16px;white-space:nowrap">Level: ${U.S.opt.level}` +
        `</button></div><p>${S.ev === 'q' ? 'One flying lap sets your place on the grid.' : `You start P${gp}. Pole: ${S.qt[0][0]} ${fmt(S.qt[0][1])}.`}` +
        `${S.sk ? ` Team goal: P${target()} or better.` : ''}</p>${S.ev === 'q' ? '' : `<div class="rw2">${TY.map((k) => `<button class="bx${ty === k ? ' on' : ''}" data-nty="${k}">${PL.TYRES[k].n}</button>`).join('')}</div>`}` +
        `<div class="rw2">${['Speed', 'Even', 'Grip'].map((n, i) => `<button class="bx${(S.wing ?? 1) === i ? ' on' : ''}" data-nw="${i}">${n} wing</button>`).join('')}` +
        `</div><div class="rw2"><button class="cta" data-play="1" style="flex:2">${S.ev === 'q' ? 'QUALIFY' : 'LIGHTS OUT'}` +
        `</button><button class="bx" data-sim="1" style="height:54px">Simulate</button></div><ul><li><span>Championship</span><b>P${my + 1}` +
        `, ${R[my].p} pts</b></li>${S.ev === 'q' ? li : ''}</ul></div></div>`
    );
  };
  const over = () => {
    const R = rank(),
      my = R.findIndex((x) => x.d.id === S.me) + 1,
      c = R[0],
      tm = rankT()[0].t;
    if (!S.sk)
      return (
        body(
          `<div class="nx"><div class="big" style="background:${team(c.d).bg}` +
            `"><canvas style="position:absolute;left:5%;width:90%;top:90px;image-rendering:pixelated"></canvas><div><h2>${esc(c.d.last)}` +
            `</h2>World champion ${S.year}, ${c.p} points</div></div><div class="rt"><h2>${my === 1 ? 'YOU ARE WORLD CHAMPION!' : `YOU FINISH P${my}`}` +
            `</h2><p>${R[my - 1].p} points, ${R[my - 1].w} wins. Best team: ${tm.n}` +
            `.</p><button class="cta" data-new="1">NEW SEASON</button><ul>${R.slice(0, 5)
              .map((x, i) => `<li><span>${i + 1} ${esc(x.d.last)}</span><b>${x.p}</b></li>`)
              .join('')}` +
            `</ul></div></div>`
        ),
        U.carPic($('#cbody canvas'), team(c.d))
      );
    if (!S.offers) {
      const v = S.car[me().ti],
        ex = Math.round(target()),
        up = my <= 3 ? 14 : my < ex - 2 ? 9 : my <= ex ? 4 : -1;
      const L = PL.TEAMS.filter((t) => t.i !== me().ti && S.car[t.i] <= v + up)
        .sort((a, b) => S.car[b.i] - S.car[a.i])
        .slice(0, 2)
        .map((t) => t.i);
      S.offers = [me().ti, ...L];
      S.hist.push([S.year, my, R[my - 1].p, me().ti]);
      if (my === 1) S.stat.c++;
      save();
    }
    body(
      `<h2 style="font-size:22px">${my === 1 ? 'YOU ARE WORLD CHAMPION!' : `${S.year}: YOU FINISH P${my}`}` +
        `</h2><p style="font-size:17px;margin:4px 0 10px!important">${R[my - 1].p} points. ${my === 1 ? '' : `Champion: ${esc(c.d.last)}. `}` +
        `Pick your seat for ${S.year + 1}.</p><div class="three">${S.offers.map((i, k) => `<div class="ofr"><b>${PL.TEAMS[i].n}</b><canvas data-cp="${i}"></canvas><span>Car ${S.car[i]}. ${k ? 'New offer' : 'Your team now'}` + `</span><button class="cta" data-sign="${i}">${k ? 'SIGN' : 'STAY'}</button></div>`).join('')}` +
        `</div>`
    );
    document.querySelectorAll('[data-cp]').forEach((c2) => U.carPic(c2, PL.TEAMS[+c2.dataset.cp], 150));
  };
  const sign = (ti) => {
    const m = me();
    if (m.ti !== ti) {
      const o = S.drv.filter((d) => d.ti === ti).sort((a, b) => a.ovr - b.ovr)[0];
      o.ti = m.ti;
      m.ti = ti;
    }
    S.car = S.car.map((v) => Math.round(Math.max(72, Math.min(98, v + (Math.random() - 0.5) * 9 + (86 - v) * 0.12))));
    S.drv.forEach((d) => {
      if (d.id !== S.me) d.ovr = Math.round(Math.max(76, Math.min(98, d.ovr + (Math.random() - 0.5) * 5)));
    });
    S.year++;
    S.round = 0;
    S.ev = 'q';
    S.pts = {};
    S.wins = {};
    S.log = [];
    S.offers = null;
    S.seed = (Math.random() * 1e9) | 0;
    tab = 'next';
    save();
    draw();
  };
  const scrMe = () => {
      const s = S.stat;
      body(
        `<div class="cards"><p>Races<b>${s.n}</b></p><p>Wins<b>${s.w}</b></p><p>Podiums<b>${s.p}</b></p><p>Titles<b>${s.c}` +
          `</b></p></div><p style="font-size:17px;margin:4px 0 6px!important"><b>${S.xp} skill point${S.xp === 1 ? '' : 's'}` +
          `.</b> Reach the team goal and the podium to earn more.</p>${SK.map(([k, n, d]) => `<div class="atr"><span>${n}<small>${d}</small></span><u>${[0, 1, 2, 3, 4].map((i) => `<i class="${i < S.sk[k] ? 'f' : ''}"></i>`).join('')}` + `</u><button class="bx" data-up="${k}" ${S.sk[k] > 4 || S.xp < cost(k) ? 'disabled' : ''}>${S.sk[k] > 4 ? 'Full' : `Add, ${cost(k)}`}` + `</button></div>`).join('')}` +
          `<div class="acts" style="margin-top:10px"><button class="bx" data-new="1" style="height:40px;padding:0 14px;font-size:16px">New career</button></div>`
      );
    },
    cost = (k) => 3 + S.sk[k] * 3;
  const newGp = () => {
    title('NEW SEASON');
    wip = wip || { short: false, laps: 5, d: U.S.team * 2 + U.S.d };
    const R = roster();
    $('#tabbar').innerHTML = '';
    body(
      `<div class="sg3" style="position:static;margin-bottom:10px">${U.choose('Season', 'ns', [0, 1], wip.short ? 1 : 0, ['24 races', '8 races'])}` +
        `${U.choose('Laps', 'nl', [3, 5, 10], wip.laps)}` +
        `<div style="align-self:end"><div><button class="cta" data-begin="1" style="height:52px">START</button></div></div></div>` +
        `<p class="lb" style="margin-bottom:5px!important">Your driver</p>` +
        `<div class="cs" style="grid-template-columns:repeat(6,minmax(0,1fr));gap:6px">${R.map((d) => `<button class="bx${wip.d === d.id ? ' on' : ''}" data-nd="${d.id}` + `" style="height:46px;padding:0 6px;font-size:14px;gap:6px"><s style="width:10px;height:28px;background:${PL.TEAMS[d.ti].a}"></s>${esc(d.last)}` + `</button>`).join('')}` +
        `</div>`
    );
  };
  const newCar = () => {
    title('NEW DRIVER');
    $('#tabbar').innerHTML = '';
    wip = wip || { name: '', nat: 'Brazil', h: 1, ti: 10, laps: 5, short: true };
    const t = PL.TEAMS[wip.ti];
    body(
      `<div class="frm"><div><div class="pic">${U.helmet(HC[wip.h], t.b === HC[wip.h] ? t.a : t.b, t.c, 140)}` +
        `</div><button class="cta" data-begin="1" style="width:100%;height:52px;margin-top:12px;font-size:20px">SIGN</button></div><div>` +
        `<div class="rw2"><div class="f"><label for="nm">Last name</label>` +
        `<input class="bx" id="nm" maxlength="12" autocomplete="off" value="${esc(wip.name)}` +
        `"></div><div class="f"><span class="lb">Helmet</span><div class="chips">${HC.map((c, i) => `<button class="bx" data-hc="${i}" aria-label="Helmet colour ${i + 1}" style="background:${c};min-width:29px;height:40px;padding:0;${wip.h === i ? 'outline:3px solid #111;outline-offset:2px' : ''}` + `"></button>`).join('')}` +
        `</div></div></div><div class="f"><span class="lb">Country</span><div class="chips">${NATS.map((n) => `<button class="bx${wip.nat === n ? ' on' : ''}" data-nn="${n}" style="height:34px;padding:0 9px">${n}</button>`).join('')}` +
        `</div></div><div class="f"><span class="lb">First team</span><div class="chips">${[10, 9, 8, 6].map((i) => `<button class="bx${wip.ti === i ? ' on' : ''}" data-nt="${i}" style="height:38px">${PL.TEAMS[i].n}</button>`).join('')}` +
        `</div></div><div class="sg3" style="position:static;grid-template-columns:1fr 1fr">${U.choose('Season', 'ns', [0, 1], wip.short ? 1 : 0, ['24 races', '8 races'])}` +
        `${U.choose('Laps', 'nl', [3, 5, 10], wip.laps)}</div></div></div>`
    );
    const f = $('#nm');
    f.addEventListener('input', () => {
      wip.name = f.value;
    });
    f.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') f.blur();
    });
  };
  const begin = () => {
    const w = wip,
      seed = (Math.random() * 1e9) | 0;
    if (mode === 'gp') season({ me: w.d, short: w.short, laps: w.laps, seed });
    else {
      const n = (w.name.trim() || 'Rookie').toUpperCase();
      season({
        me: w.ti * 2 + 1,
        short: w.short,
        laps: w.laps,
        seed,
        helm: HC[w.h],
        sk: { pace: 0, grip: 0, tyres: 0 },
        xp: 3,
        stat: { n: 0, w: 0, p: 0, c: 0 },
        hist: []
      });
      Object.assign(me(), {
        first: '',
        last: n,
        code: n
          .normalize('NFD')
          .replace(/[^A-Z]/g, '')
          .slice(0, 3)
          .padEnd(3, 'X'),
        nat: w.nat,
        ovr: 80
      });
    }
    wip = null;
    tab = 'next';
    save();
    draw();
  };
  PL.modes = {
    async open(m) {
      if (busy) return;
      mode = m;
      S = null;
      wip = null;
      tab = 'next';
      U.show('comp');
      title(m === 'gp' ? 'CHAMPIONSHIP' : 'DRIVER CAREER');
      $('#tabbar').innerHTML = '';
      body('<p style="font-size:19px">Loading your save</p>');
      busy = true;
      try {
        const l = await FL.store.load(m);
        if (mode === m) S = l && l.v ? l : null;
      } finally {
        busy = false;
      }
      draw();
    },
    tap(d) {
      if (busy) return;
      if (d.tb) {
        tab = d.tb;
        return draw();
      }
      if (d.ns) {
        wip.short = d.ns === '1';
        return draw();
      }
      if (d.nl) {
        wip.laps = +d.nl;
        return draw();
      }
      if (d.nd) {
        wip.d = +d.nd;
        return draw();
      }
      if (d.hc) {
        wip.h = +d.hc;
        return draw();
      }
      if (d.nn) {
        wip.nat = d.nn;
        return draw();
      }
      if (d.nt) {
        wip.ti = +d.nt;
        return draw();
      }
      if (d.begin) return begin();
      if (!S) return;
      if (d.lv) {
        U.nextLevel();
        return draw();
      }
      if (d.nty) {
        S.tyre = d.nty;
        save();
        return draw();
      }
      if (d.nw) {
        S.wing = +d.nw;
        save();
        return draw();
      }
      if (d.play) return S.ev === 'q' ? goQ() : goR();
      if (d.sim) {
        if (S.ev === 'q') {
          setGrid(lineup());
          U.toast(`You start P${S.grid.indexOf(S.me) + 1}`);
        } else {
          const ids = simR();
          settle(ids);
          U.toast(`You finish P${ids.indexOf(S.me) + 1}`);
        }
        return draw();
      }
      if (d.cal) return U.toast(`${T[S.cal[+d.cal]].name}, ${T[S.cal[+d.cal]].date}`);
      if (d.up) {
        const c = cost(d.up);
        if (S.xp >= c && S.sk[d.up] < 5) {
          S.xp -= c;
          S.sk[d.up]++;
          save();
        }
        return draw();
      }
      if (d.sign) return sign(+d.sign);
      if (d.new) {
        if (!sel || Date.now() - sel > 4000) {
          if (S.round < S.cal.length || S.sk) {
            sel = Date.now();
            return U.toast('Tap again to erase this save');
          }
        }
        sel = null;
        S = null;
        wip = null;
        FL.store.wipe(mode);
        draw();
      }
    },
    get S() {
      return S;
    }
  };
})();
