// Season and Player Career.
(() => {
  const $ = (s) => document.querySelector(s),
    U = HL.ui,
    C = HL.comp,
    { flag, esc } = U,
    T = (id) => HL.TEAMS[id],
    nm = (id) => T(id).name,
    body = (h) => {
      $('#cbody').innerHTML = h;
    };
  let mode = 'sea',
    sea = null,
    car = null,
    tab = 'next',
    wip = null,
    busy = false,
    tapped = 0,
    pre = { len: 10, bo: 3 };
  const bar = (t, on) => {
      $('#tabbar').innerHTML = t.map(([k, n]) => `<button class="bx${on === k ? ' on' : ''}" data-tb="${k}">${n}</button>`).join('');
    },
    title = (t) => {
      $('#ct').textContent = t;
    },
    rnd = () => Math.random();
  const big = (id, lab, me) =>
    `<div>${flag(id)}<b>${esc(nm(id))}</b><canvas width="60" height="64" ${me ? 'data-me="1" ' : ''}data-pt="${id}"></canvas>${lab || ''}</div>`;
  const paint = () =>
    document.querySelectorAll('[data-pt]').forEach((c) => {
      const t = HL.team(c.dataset.pt),
        p = c.dataset.me && car ? car.p : t.squad.reduce((a, b) => (b.ovr > a.ovr ? b : a));
      HL.portrait(c, t.kit, p, 'idle');
    });
  const rec = (S, id) => `${S.tab[id].w}-${S.tab[id].l}`;
  const tables = (S) =>
    `<div class="st">${['E', 'W']
      .map(
        (c) =>
          `<table><tbody><tr><th></th><th>${c === 'E' ? 'East' : 'West'}</th><th></th><th>W</th><th>L</th><th>+/-</th><th>Last 5</th></tr>${C.table(
            S,
            c
          )
            .map(
              (r, i) =>
                `<tr class="${r.id === S.me ? 'me' : ''}${i === 7 ? ' cut' : ''}"><td>${i + 1}</td><td>${flag(r.id)}</td><td>${esc(nm(r.id))}` +
                `</td><td>${r.w}</td><td>${r.l}</td><td>${r.f - r.a > 0 ? '+' : ''}${r.f - r.a}</td><td>${r.h}</td></tr>`
            )
            .join('')}` + `</tbody></table>`
      )
      .join('')}` + `</div>`;
  const bracket = (S) => {
    if (!S.po.length)
      return (
        `<p style="font-size:19px;line-height:1.4">The playoffs start after the ${S.len}` +
        ` games of the season.<br>The top eight of each conference go through. Series are best of ${S.bo}.</p>`
      );
    const N = [8, 4, 2, 1],
      cols = N.map((c, i) => {
        const R = S.po[i] || Array.from({ length: c }, () => ({ w: ['', ''] })),
          row = (id, s, l) =>
            `<div class="${l ? 'l' : ''}">${id ? flag(id) + `<span>${esc(nm(id))}</span><b>${s}</b>` : '<span>&nbsp;</span>'}</div>`;
        return (
          `<div><h2>${['FIRST ROUND', 'SEMI-FINALS', 'CONF. FINALS', 'NBA FINALS'][i]}</h2>${R.map((m) => `<div class="tie${m.a && (m.a === S.me || m.b === S.me) ? ' me' : ''}">${row(m.a, m.w[0], m.done && m.w[0] < m.w[1])}${row(m.b, m.w[1], m.done && m.w[1] < m.w[0])}` + `</div>`).join('')}` +
          `</div>`
        );
      });
    return `<div class="br four">${cols.join('')}</div>`;
  };
  const scorers = (S) => {
    const t = C.top(S, 16);
    if (!t.length) return '<p style="font-size:19px">No games yet.</p>';
    const half = (a, o) =>
      `<table class="tt"><tbody><tr><th></th><th></th><th>Player</th><th>Points a game</th></tr>${a.map((x, i) => `<tr class="${x.id === S.me ? 'me' : ''}"><td>${i + 1 + o}</td><td>${flag(x.id)}</td><td>${esc(x.name)}</td><td>${x.v.toFixed(1)}</td></tr>`).join('')}` +
      `</tbody></table>`;
    return `<div class="t2">${half(t.slice(0, 8), 0)}${half(t.slice(8), 8)}</div>`;
  };
  const last = (S, n = 4) =>
    S.res
      .slice(-n)
      .reverse()
      .map(
        (x) => `<li><span>${x.s[0] > x.s[1] ? 'Won' : 'Lost'} ${x.home ? 'v' : 'at'} ${esc(nm(x.opp))}</span><b>${x.s.join('-')}</b></li>`
      )
      .join('');
  const grid = (attr) =>
    `<div class="nats t30">${HL.IDS.map((id) => `<button class="bx" data-${attr}="${id}">${flag(id)}<span>${esc(nm(id))}</span></button>`).join('')}` +
    `</div>`;
  const done = (S, R) =>
    C.play(
      S,
      R.s,
      [0, 1].map((t) => [t ? S.opp : S.me, R.rep[t].map((p) => [p.name, p.pts])])
    );
  const drift = (sd, S, id) => {
    const d = Math.round((S.drift || {})[id] || 0);
    if (d)
      sd.five = sd.five.map((p) => ({
        ...p,
        a: Object.fromEntries(Object.entries(p.a).map(([k, v]) => [k, Math.max(20, Math.min(99, v + d))]))
      }));
    return sd;
  };
  const ending = (S, n, w) => {
    if (!n.po) return null;
    const R = C.ROUND[n.rd].toUpperCase();
    if (n.final && w && n.clinch) return { kind: 'champ', title: 'NBA CHAMPIONS!', sub: `${T(S.me).full.toUpperCase()}, ${S.yr}` };
    if (n.last && !w) return { kind: 'out', title: n.final ? 'SO CLOSE' : 'KNOCKED OUT', sub: `${nm(n.opp).toUpperCase()} WIN THE SERIES` };
    if (n.clinch && w) return { kind: 'win', title: 'SERIES WON!', sub: `INTO THE ${C.ROUND[n.rd + 1].toUpperCase()}` };
    const s = [n.ser[0] + (w ? 1 : 0), n.ser[1] + (w ? 0 : 1)];
    return { kind: w ? 'win' : 'loss', title: w ? 'YOU WIN!' : 'YOU LOSE', sub: `${R}: ${s.join('-')}` };
  };
  const go = (S, n, home, away, x) => {
    S.opp = n.opp;
    U.start({
      home,
      away: drift(away, S, n.opp),
      venue: n.home ? S.me : n.opp,
      homeT: n.home ? 0 : 1,
      mins: S.mins,
      big: !!n.po,
      scene: (w) => ending(S, n, w),
      head: (w) => (n.final && n.clinch && w ? 'NBA CHAMPIONS!' : null),
      ...x
    });
  };
  const nextInfo = (S, n) =>
    n.po
      ? n.last && n.clinch
        ? 'The last game of the series.'
        : n.clinch
          ? 'Win and the series is yours.'
          : n.last
            ? 'Lose and you are out.'
            : `Best of ${S.bo}. Series ${n.ser.join('-')}.`
      : `${rec(S, S.me)} so far. Top eight of the ${T(S.me).conf === 'E' ? 'East' : 'West'} reach the playoffs.`;
  // ---------- Season
  const saveSea = () => FL.store.save('season', sea);
  const seaNew = () => {
    mode = 'sea';
    title('NEW SEASON');
    $('#tabbar').innerHTML = '';
    body(
      `<div class="set"><span>Games <span class="seg">${U.seg('sl', [0, 10, 29], pre.len, ['Playoffs only', '10', '29'])}` +
        `</span></span><span>Series, best of <span class="seg">${U.seg('sb', [1, 3, 5, 7], pre.bo)}</span></span></div>${grid('tn')}` +
        `<p style="font-size:16px;margin-top:8px!important">Pick your team. Games are 4 quarters of ${U.S.opt.mins}` +
        ` min (change it in Options).</p>`
    );
  };
  const seaStart = (id) => {
    sea = C.make({ me: id, len: pre.len, bo: pre.bo, mins: +U.S.opt.mins });
    sea.line = [...U.line(id)];
    saveSea();
    tab = 'next';
    seaDraw();
  };
  const seaDraw = () => {
    mode = 'sea';
    const S = sea,
      n = C.next(S);
    title(nm(S.me).toUpperCase());
    bar(
      [
        ['next', 'Next'],
        ['tab', 'Table'],
        ['po', 'Playoffs'],
        ['top', 'Scorers']
      ],
      tab
    );
    if (tab === 'tab') return body(tables(S));
    if (tab === 'po') return body(bracket(S));
    if (tab === 'top') return body(scorers(S));
    let left, right;
    if (n) {
      left =
        `<div class="vs2">${big(S.me, `<p class="ser">${rec(S, S.me)}</p>`)}<em>${n.home ? 'VS' : 'AT'}</em>${big(n.opp, `<p class="ser">${rec(S, n.opp)}</p>`)}` +
        `</div>`;
      right =
        `<h2>${n.label.toUpperCase()}</h2><p>${esc(HL.VENUE[n.home ? S.me : n.opp].name)}. ${nextInfo(S, n)}` +
        `</p><button class="cta" data-play="1">PLAY</button><div style="display:flex;gap:8px">` +
        `<button class="bx" style="flex:1" data-luc="1">Line-up</button><button class="bx" style="flex:1" data-sim="1">Skip this ` +
        `game</button></div><ul>${last(S, 3)}</ul>`;
    } else if (S.champ) {
      left = `<div class="vs2" style="grid-template-columns:1fr">${big(S.champ, '<p class="ser">NBA champions</p>')}</div>`;
      right =
        `<h2>${S.champ === S.me ? 'YOU WON IT ALL!' : C.place(S).toUpperCase()}</h2><p>${esc(T(S.champ).full)} beat ${esc(T(S.second).full)}` +
        ` in the NBA Finals.</p><button class="cta" data-new="1">NEW SEASON</button><ul>${last(S)}</ul>`;
    } else {
      left = `<div class="vs2" style="grid-template-columns:1fr">${big(S.me)}</div>`;
      right =
        `<h2>${C.place(S).toUpperCase()}</h2><p>Your season is over. The playoffs go on.</p><button class="cta" data-fin="1">SEE WHO WINS</button>` +
        `<button class="bx" data-new="1">New season</button><ul>${last(S)}</ul>`;
    }
    body(`<div class="nx">${left}<div class="rt">${right}</div></div>`);
    paint();
  };
  const seaPlay = () => {
    const S = sea,
      n = C.next(S);
    go(S, n, U.side(S.me, null, S.line), U.side(n.opp), {
      onQuit: () => {
        seaDraw();
        U.show('comp');
      },
      onEnd: (R) => {
        done(S, R);
        saveSea();
        tab = 'next';
        seaDraw();
        U.show('comp');
      }
    });
  };
  // ---------- Player Career
  const saveCar = () => FL.store.save('player', car),
    HAIRS = { s: 'Short', b: 'Shaved', a: 'Afro', d: 'Braids', l: 'Long' },
    news = (t) => {
      car.news.unshift(`${car.yr}: ${t}`);
      car.news.length = Math.min(30, car.news.length);
    };
  const newP = () => ({ team: 'LAL', pos: 1, num: '7', name: '', skin: 1, hair: 1, style: 's' }),
    avg = (k) => (car.gp ? (car.tot[k] / car.gp).toFixed(1) : '0.0');
  const squad = () => {
    const me = car.p,
      sq = HL.team(car.team).squad.map((p) => (p.num === me.num ? { ...p, num: String((+p.num + 41) % 99) } : p));
    sq.push(me);
    return { sq, w: sq.length - 1 };
  };
  const role = () => {
    const p = car.p,
      { sq } = squad(),
      o =
        sq
          .filter((x) => x !== p && x.pos === p.pos)
          .map((x) => x.ovr)
          .sort((a, b) => b - a)[0] || 70,
      need = Math.round(o - (car.trust - 20) * 0.2);
    car.need = need;
    return p.ovr >= need ? 'Starter' : 'Sixth man';
  };
  const cost = (v) => Math.round(7 + Math.max(0, v - 55) ** 1.4 * 0.32);
  const grab = () => {
    const a = $('#pn'),
      b = $('#pu');
    if (a) {
      wip.name = a.value.trim().slice(0, 12);
      wip.num = String(Math.max(0, Math.min(99, parseInt(b.value) || 0)));
    }
  };
  const carNew = () => {
    wip = wip || newP();
    mode = 'new';
    const w = wip;
    title('NEW PLAYER');
    $('#tabbar').innerHTML = '';
    body(
      `<div class="frm"><div><canvas id="pv" width="60" height="64"></canvas>` +
        `<button class="cta" data-create="1" style="width:190px;height:52px;margin-top:12px">START</button></div><div>
<div class="f" style="display:grid;grid-template-columns:1fr 80px auto;gap:12px"><div><label for="pn">Name on the shirt</label>` +
        `<input class="bx" id="pn" maxlength="12" autocomplete="off" value="${esc(w.name)}` +
        `" placeholder="Your name"></div><div><label for="pu">Number</label><input class="bx" id="pu" inputmode="numeric" maxlength="2" value="${w.num}` +
        `"></div><div><span class="lb">Drafted by</span>` +
        `<button class="bx" data-nn="1" style="height:42px;padding:0 12px;display:flex;align-items:center;gap:8px;font-size:17px">${flag(w.team)}` +
        `${esc(nm(w.team))}</button></div></div>
<div class="f"><span class="lb">Position</span><div class="chips">${Object.entries(HL.POSN)
          .map(([k, n]) => `<button class="bx${w.pos === +k ? ' on' : ''}" data-np="${k}">${n}</button>`)
          .join('')}` +
        `</div></div>
<div class="f" style="display:flex;gap:18px"><div><span class="lb">Skin</span><div class="chips">${['#F0B283', '#C98A5B', '#7E4C2F', '#573321'].map((c, i) => `<button class="bx" data-nk="${i}" aria-label="Skin ${i + 1}" style="background:${c};${w.skin === i ? 'outline:3px solid #6A35C9;outline-offset:1px' : ''}` + `"></button>`).join('')}` +
        `</div></div><div><span class="lb">Hair colour</span><div class="chips">${['#3A2417', '#15131A', '#CD9646', '#7A4322'].map((c, i) => `<button class="bx" data-nh="${i}" aria-label="Hair ${i + 1}" style="background:${c};${w.hair === i ? 'outline:3px solid #6A35C9;outline-offset:1px' : ''}` + `"></button>`).join('')}` +
        `</div></div></div>
<div class="f"><span class="lb">Hair and extras</span><div class="chips">${Object.entries(HAIRS)
          .map(([k, n]) => `<button class="bx${w.style === k ? ' on' : ''}" data-ns="${k}">${n}</button>`)
          .join('')}` +
        `<button class="bx${w.beard ? ' on' : ''}" data-nx="beard">Beard</button><button class="bx${w.band ? ' on' : ''}` +
        `" data-nx="band">Headband</button></div></div></div></div>`
    );
    const c = $('#pv');
    if (c)
      HL.portrait(c, T(w.team).kit, {
        name: 'you',
        num: w.num,
        cm: CMS[w.pos],
        look: { skin: w.skin, hair: w.hair, style: w.style, beard: w.beard, band: w.band }
      });
  };
  const CMS = { 1: 190, 2: 197, 3: 202, 4: 207, 5: 212 };
  const season = () => {
    car.S = C.make({ me: car.team, len: 10, bo: 3, mins: +U.S.opt.mins, yr: car.yr, drift: car.drift });
  };
  const create = () => {
    grab();
    const w = wip,
      a = HL.make(w.pos, 72, rnd),
      cm = CMS[w.pos];
    car = {
      v: 1,
      yr: 2027,
      team: w.team,
      trust: 40,
      xp: 30,
      gp: 0,
      tot: { pts: 0, reb: 0, ast: 0, blk: 0, stl: 0 },
      sy: { gp: 0, pts: 0 },
      best: 0,
      news: [],
      hist: [],
      drift: {},
      p: {
        name: w.name || 'Player',
        num: w.num,
        pos: w.pos,
        age: 19,
        a,
        ovr: HL.ovr(a, w.pos),
        cm,
        look: {
          skin: w.skin,
          hair: w.hair,
          style: w.style,
          beard: !!w.beard,
          band: !!w.band,
          bulk: w.pos === 5 ? 0.6 : w.pos === 4 ? 0.3 : 0
        }
      }
    };
    news(`The ${nm(w.team)} draft ${car.p.name}, 19.`);
    season();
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
    if (c.offers) return offers();
    title(p.name.toUpperCase());
    bar(
      [
        ['next', 'Next'],
        ['me', 'Training'],
        ['tab', 'Table'],
        ['po', 'Playoffs'],
        ['hist', 'Career']
      ],
      tab
    );
    if (tab === 'tab') return body(tables(S));
    if (tab === 'po') return body(bracket(S));
    if (tab === 'me') {
      const r = role();
      return body(
        `<div class="cards"><p><b>${p.ovr}</b>Overall</p><p><b>${r}</b>${r === 'Starter' ? 'Keep it up' : `Needs about ${c.need} overall`}` +
          `</p><p><b>${Math.round(c.trust)}%</b>Coach trust</p><p><b>${c.xp}</b>Training points</p></div><div class="atr2">${HL.ATTR.map(
            (k) => {
              const v = p.a[k],
                q = cost(v);
              return (
                `<div class="atr"><span>${HL.ATTRN[k]}</span><b>${v}</b><u><i style="width:${v}%"></i></u><button class="bx" data-up="${k}"${c.xp < q || v >= 99 ? ' disabled' : ''}` +
                `>${v >= 99 ? 'Max' : `+1 for ${q}`}</button></div>`
              );
            }
          ).join('')}` +
          `</div>`
      );
    }
    if (tab === 'hist')
      return body(
        `<div class="cards"><p><b>${c.gp}</b>Games, age ${p.age}, ${(p.cm / 100).toFixed(2)} m</p><p><b>${avg('pts')}` +
          `</b>Points a game</p><p><b>${avg('reb')} / ${avg('ast')}</b>Rebounds / assists</p><p><b>${c.best}` +
          `</b>Best game</p></div><div class="t2"><div class="rt"><h2>SEASONS</h2><ul>${
            c.hist
              .slice(-6)
              .reverse()
              .map((h) => `<li><span>${esc(h[0])}</span><span>${esc(h[1])}</span></li>`)
              .join('') || '<li>The first one is on</li>'
          }` +
          `</ul></div><div class="rt"><h2>NEWS</h2><ul>${c.news
            .slice(0, 5)
            .map((x) => `<li style="font-weight:600;font-size:15px;line-height:1.25">${esc(x)}</li>`)
            .join('')}` +
          `</ul><button class="bx" data-retire="1" style="align-self:flex-start;padding:0 14px;margin-top:4px">Start a new career</button></div></div>`
      );
    let left, right;
    const r = role();
    if (n) {
      left =
        `<div class="vs2">${big(S.me, `<p class="ser">${rec(S, S.me)}</p>`, 1)}<em>${n.home ? 'VS' : 'AT'}</em>${big(n.opp, `<p class="ser">${rec(S, n.opp)}</p>`)}` +
        `</div>`;
      right =
        `<h2>${n.label.toUpperCase()}</h2><p>${nextInfo(S, n)} You are ${r === 'Starter' ? 'a <b>starter</b>.' : 'the <b>sixth man</b>: you come on after half-time.'}` +
        `</p><button class="cta" data-play="1">PLAY</button>${c.xp >= Math.min(...HL.ATTR.map((k) => cost(p.a[k]))) ? `<button class="bx" data-tb="me">Train: ${c.xp} points to use</button>` : ''}` +
        `<ul>${last(S, 3)}</ul>`;
    } else {
      left = `<div class="vs2" style="grid-template-columns:1fr">${big(S.me, '', 1)}</div>`;
      right =
        `<h2>${C.place(S).toUpperCase()}</h2><p>${S.champ && S.champ !== S.me ? `${esc(T(S.champ).full)} are the champions.` : S.champ ? 'The parade is on Sunday.' : 'Your season is over.'}` +
        `</p><button class="cta" data-nexty="1">NEXT SEASON</button><ul>${last(S)}</ul>`;
    }
    body(`<div class="nx">${left}<div class="rt">${right}</div></div>`);
    paint();
  };
  const carPlay = () => {
    const c = car,
      p = c.p,
      S = c.S,
      n = C.next(S),
      start = role() === 'Starter',
      { sq, w } = squad(),
      l = HL.best(sq).filter((i) => i !== w);
    const s = p.pos - 1,
      five = HL.best(sq.slice(0, -1));
    void l;
    five[s] = w;
    const g = HL.quick(C.str(S, S.me), C.str(S, n.opp), Math.random, S.mins / 2);
    go(S, n, U.side(S.me, sq, five), U.side(n.opp), {
      lock: s,
      ...(start ? {} : { from: { q: 3, pts: g } }),
      onQuit: () => {
        carDraw();
        U.show('comp');
      },
      onEnd: (R) => {
        const me = R.rep[0].find((q) => q.num === p.num) || { pts: 0, reb: 0, ast: 0, blk: 0, stl: 0, rt: 5 },
          win = R.s[0] > R.s[1];
        done(S, R);
        const gain = Math.max(5, Math.round((me.rt - 4) * 7 + (win ? 8 : 0) + (n.po ? 8 : 0)) + 6);
        c.xp += gain;
        c.trust = Math.max(5, Math.min(100, c.trust + (me.rt - 5.8) * 3 + (win ? 3 : -1)));
        c.gp++;
        for (const k in c.tot) c.tot[k] += me[k];
        c.sy.gp++;
        c.sy.pts += me.pts;
        if (me.pts > c.best) {
          c.best = me.pts;
          if (me.pts > 9) news(`Career high: ${me.pts} points against the ${nm(n.opp)}.`);
        }
        if (R.mvp.num === p.num && R.mvp.t === 0) {
          news(`Player of the game against the ${nm(n.opp)}: ${me.pts} points, ${me.reb} rebounds, ${me.ast} assists.`);
          c.xp += 8;
        }
        saveCar();
        tab = 'next';
        carDraw();
        U.show('comp');
        U.toast(`Rating ${me.rt}. +${gain} training points`);
      }
    });
  };
  const nextYear = () => {
    const c = car,
      S = c.S,
      p = c.p;
    C.finish(S);
    const pl = C.place(S),
      top = C.top(S, 3),
      mv = top.findIndex((x) => x.id === c.team && x.name === p.name),
      ppg = c.sy.gp ? (c.sy.pts / c.sy.gp).toFixed(1) : '0';
    c.hist.push([`${c.yr} ${nm(c.team)}, ${ppg} pts`, pl]);
    if (pl === 'NBA champions') {
      c.xp += 60;
      news(`${nm(c.team)} are NBA champions!`);
    } else news(`${pl}.`);
    if (mv === 0) {
      c.xp += 40;
      c.hist.push([`${c.yr} Most Valuable Player`, `${ppg} a game`]);
      news(`${p.name} is the MVP of the season.`);
    }
    if (p.age < 27) {
      const w = p.age < 23 ? 2 : 1,
        ks = {
          1: ['hnd', 'pas', 'thr'],
          2: ['thr', 'mid', 'hnd'],
          3: ['thr', 'ins', 'def'],
          4: ['ins', 'reb', 'def'],
          5: ['reb', 'blk', 'ins']
        }[p.pos];
      for (const k of ks) p.a[k] = Math.min(99, p.a[k] + w);
      p.ovr = HL.ovr(p.a, p.pos);
    } else if (p.age > 32) {
      for (const k of ['spd', 'dnk', 'blk', 'ins']) p.a[k] = Math.max(30, p.a[k] - (p.age > 35 ? 2 : 1));
      p.ovr = HL.ovr(p.a, p.pos);
      news('The legs are not what they were.');
    }
    for (const id of HL.IDS) c.drift[id] = Math.max(-6, Math.min(6, Math.round(((c.drift[id] || 0) * 0.8 + (rnd() - 0.5) * 4) * 10) / 10));
    c.yr++;
    p.age++;
    c.sy = { gp: 0, pts: 0 };
    const o = HL.IDS.filter((id) => id !== c.team)
        .sort(() => rnd() - 0.5)
        .slice(0, 12)
        .sort((a, b) => HL.STR[b] + (c.drift[b] || 0) - HL.STR[a] - (c.drift[a] || 0)),
      k = p.ovr > 84 ? 0 : p.ovr > 77 ? 3 : 7;
    c.offers = [c.team, o[k], o[k + 2]];
    saveCar();
    carDraw();
  };
  const offers = () => {
    const c = car;
    title('FREE AGENCY');
    $('#tabbar').innerHTML = '';
    body(
      `<p style="font-size:18px;margin-bottom:10px!important">Summer of ${c.yr - 1}. Three teams want ${esc(c.p.name)} (${c.p.ovr}` +
        ` overall).</p><div class="offer3">${c.offers
          .map((id, i) => {
            const o = HL.team(id).squad.filter((x) => x.pos === c.p.pos)[0];
            return (
              `<div>${flag(id)}<b>${esc(T(id).name)}</b><canvas width="60" height="64" data-me="1" data-pt="${id}"></canvas><span>Team ${Math.round(HL.STR[id] + (c.drift[id] || 0))}` +
              `. ${c.p.ovr >= (o ? o.ovr : 70) - 5 ? 'You would start' : `Behind ${esc(o.name)}`}</span><button class="${i ? 'bx' : 'cta'}` +
              `" data-sign="${id}" style="font-size:18px">${i ? 'Sign' : 'Stay'}</button></div>`
            );
          })
          .join('')}` +
        `</div>`
    );
    paint();
  };
  const sign = (id) => {
    const c = car;
    if (id !== c.team) {
      news(`${c.p.name} signs with the ${nm(id)}.`);
      c.trust = Math.max(35, c.trust - 20);
    }
    c.team = id;
    c.offers = null;
    season();
    saveCar();
    tab = 'next';
    carDraw();
  };
  // ---------- taps
  HL.modes = {
    async open(k) {
      if (busy) return;
      busy = true;
      tab = 'next';
      try {
        if (k === 'sea') {
          if (!sea) sea = await FL.store.load('season');
          sea ? seaDraw() : seaNew();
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
      const s = mode === 'sea';
      if (d.tb) {
        tab = d.tb;
        return s ? seaDraw() : carDraw();
      }
      if (d.sl) {
        pre.len = +d.sl;
        return seaNew();
      }
      if (d.sb) {
        pre.bo = +d.sb;
        return seaNew();
      }
      if (d.tn) return seaStart(d.tn);
      if (d.play) return s ? seaPlay() : carPlay();
      if (d.fin) {
        C.finish(sea);
        saveSea();
        return seaDraw();
      }
      if (d.sim) {
        C.play(sea, null);
        saveSea();
        return seaDraw();
      }
      if (d.new) {
        sea = null;
        FL.store.wipe('season');
        return seaNew();
      }
      if (d.luc)
        return U.lineup({
          id: sea.me,
          get: () => sea.line,
          set: (n) => {
            sea.line = n;
            saveSea();
          },
          reset: () => {
            sea.line = HL.best(HL.team(sea.me).squad);
            saveSea();
          },
          back: () => {
            seaDraw();
            U.show('comp');
          }
        });
      if (d.nn) {
        grab();
        return body(grid('nz'));
      }
      if (d.nz) {
        wip.team = d.nz;
        return carNew();
      }
      if (d.np || d.nk || d.nh || d.ns || d.nx) {
        grab();
        if (d.np) wip.pos = +d.np;
        if (d.nk) wip.skin = +d.nk;
        if (d.nh) wip.hair = +d.nh;
        if (d.ns) wip.style = d.ns;
        if (d.nx) wip[d.nx] = !wip[d.nx];
        return carNew();
      }
      if (d.create) return create();
      if (d.sign) return sign(d.sign);
      if (d.up) {
        const p = car.p,
          q = cost(p.a[d.up]);
        if (car.xp >= q) {
          car.xp -= q;
          p.a[d.up]++;
          p.ovr = HL.ovr(p.a, p.pos);
          saveCar();
        }
        return carDraw();
      }
      if (d.nexty) return nextYear();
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
    get sea() {
      return sea;
    },
    get car() {
      return car;
    }
  };
})();
