// Team Career and Player Career screens. All the rules live in league.js.
window.FL = window.FL || {};
FL.career = (() => {
  const L = FL.league,
    ui = FL.ui,
    $ = (s) => document.querySelector(s),
    esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  let S = null,
    mode = 'team',
    tab = 'next',
    view = null,
    page = 0,
    pickN = -1,
    filt = 'All',
    free = false,
    bid = null,
    setup = {},
    busy = false,
    fromBid = null;
  const money = (k) => (k >= 1000 ? `$${(k / 1000).toFixed(2)}m` : `$${k}k`),
    ord = (n) => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'),
    save = () => {
      FL.store.save(mode, S);
    },
    snd = () => {
      FL.sound.start();
      FL.sound.play('ui');
    },
    me = () => FL.teams[S.me],
    rank = (c) => L.ladder(S).findIndex((x) => x.c === c) + 1;
  const btn = (act, t, cls = 'bx', x = '') => `<button class="${cls}" data-a="${act}" ${x}>${t}</button>`;
  const pager = (n, per) => {
    const pages = Math.max(1, Math.ceil(n / per));
    page = Math.max(0, Math.min(page, pages - 1));
    return pages < 2
      ? ''
      : `<div class="pg">${btn('page', '&lt;', 'bx', `data-v="-1" aria-label="Previous page" ${page ? '' : 'disabled'}`)}<span>${page + 1}` +
          ` / ${pages}</span>${btn('page', '&gt;', 'bx', `data-v="1" aria-label="Next page" ${page < pages - 1 ? '' : 'disabled'}`)}</div>`;
  };
  const form = (p) => (p.f > 1.5 ? '<i class="up">▲</i>' : p.f < -1.5 ? '<i class="dn">▼</i>' : '<i></i>'),
    shirt = (c, kit) =>
      ui
        .jersey(kit || FL.teams[c].kit)
        .replace('width="336" height="164" viewBox="0 0 336 164"', 'viewBox="60 4 216 164"')
        .replace(/<path d="M0 164[^>]*\/>/, '');
  // ---- open: continue or start
  const open = async (m) => {
    mode = m;
    ui.toast('Loading your career');
    const s = await FL.store.load(m);
    S = s && s.v === 1 ? s : null;
    if (S) L.sync(S);
    ui.toast('');
    if (S) return start(true);
    setupNew();
  };
  const start = (have) => {
    ui.show('setup');
    $('#st').textContent = mode === 'team' ? 'TEAM CAREER' : 'PLAYER CAREER';
    if (!have) return;
    const h = S.hero ? L.hero(S) : null;
    $('#sp').innerHTML =
      `<div class="two"><div class="shirt">${shirt(S.me)}</div><div><h2>${h ? esc(h.n) : me().name}</h2><p>${h ? `${FL.POS_NAME[h.p]}, ${me().name}, ${L.ovr(h)} OVR` : me().city}` +
      `</p><p>${L.when(S)}, ${ord(rank(S.me))} on the ladder</p>${btn('cont', 'CONTINUE', 'cta lg')}${btn('new', 'Start a new career', 'bx lg')}` +
      `</div></div>`;
  };
  const setupNew = () => {
    setup = {
      c: FL.teams.slice(0, 18).findIndex((t) => t.id === FL.save.home),
      name: '',
      pos: 'FB',
      st: 'Q',
      look: { skin: 1, hair: 0, style: 'short', bulk: 0 },
      step: 0
    };
    if (setup.c < 0) setup.c = 5;
    start(false);
    drawSetup();
  };
  const STY = ['short', 'mullet', 'bun', 'beard', 'gear', 'bald'],
    SN = { short: 'Short', mullet: 'Mullet', bun: 'Bun', beard: 'Beard', gear: 'Headgear', bald: 'Bald' };
  const drawSetup = () => {
    const t = FL.teams[setup.c];
    if (mode === 'team') {
      const r = FL.teams.slice(0, 18).map((x) => FL.teamStats(x).ovr),
        k = r.filter((x) => x > r[setup.c]).length + 1;
      $('#sp').innerHTML =
        `<div class="two"><div class="shirt">${shirt(setup.c)}</div><div><div class="ar2">${btn('club', '&lt;', 'bx', 'data-v="-1" aria-label="Previous club"')}` +
        `${btn('club', '&gt;', 'bx', 'data-v="1" aria-label="Next club"')}</div><p>${t.city}</p><h2>${t.name}</h2><p>Team rating ${r[setup.c]}` +
        `, ${ord(k)} best of 18</p><p>Expected finish: ${k <= 4 ? 'top four' : k <= 8 ? 'finals' : k <= 13 ? 'middle of the ladder' : 'bottom end'}` +
        `</p>${btn('begin', 'START', 'cta lg')}</div></div>`;
      return;
    }
    if (setup.step === 0) {
      const nm = $('#pname');
      if (nm) setup.name = nm.value.trim();
      $('#sp').innerHTML =
        `<div class="mk"><div><canvas id="pv" width="52" height="48"></canvas><div class="ar2">${btn('look', 'Skin', 'bx', 'data-v="skin"')}` +
        `${btn('look', 'Hair', 'bx', 'data-v="hair"')}</div>${btn('look', SN[setup.look.style], 'bx lg', 'data-v="style"')}` +
        `</div><div><label for="pname">Name</label><input id="pname" class="bx" maxlength="22" autocomplete="off" placeholder="First and last name" value="${esc(setup.name)}` +
        `"><div class="lb">Position</div><div class="chips">${L.POS.map((p) => `<button class="bx${setup.pos === p ? ' on' : ''}" data-a="pos" data-v="${p}">${FL.POS_NAME[p]}</button>`).join('')}` +
        `</div><div class="lb">Origin state</div><div class="chips">${[
          ['Q', 'Queensland'],
          ['N', 'New South Wales']
        ]
          .map(([k, n]) => `<button class="bx${setup.st === k ? ' on' : ''}" data-a="st" data-v="${k}">${n}</button>`)
          .join('')}` +
        `</div>${btn('offers', 'SEE CLUB OFFERS', 'cta lg')}</div></div>`;
      const c = $('#pv'),
        [sh, fr] = FL.playerSheet(FL.kitRGB(t.kit), setup.look);
      c.getContext('2d').drawImage(sh, ...fr.run0_b, 0, -12, 52, 60);
    } else
      $('#sp').innerHTML =
        `<p class="hi">Three clubs want ${esc(setup.name)}. You are 18 and start with a two-year deal.</p><div class="three">${setup.of
          .map((c) => {
            const q = FL.teams[c],
              b = Math.max(...q.squad.filter((p) => p.pos === setup.pos).map((p) => p.ovr));
            return (
              `<div class="ofr"><div class="shirt">${shirt(c)}</div><b>${q.name}</b><span>Their best ${FL.POS_NAME[setup.pos].toLowerCase()}: ${b}` +
              `</span>${btn('sign', 'Sign', 'cta', `data-v="${c}"`)}</div>`
            );
          })
          .join('')}` + `</div>`;
  };
  // ---- hub
  const TABS = {
    team: [
      ['next', 'Next match'],
      ['line', 'Line-up'],
      ['squad', 'Squad'],
      ['market', 'Market'],
      ['ladder', 'Ladder, stats'],
      ['news', 'News']
    ],
    player: [
      ['next', 'Next match'],
      ['self', 'My player'],
      ['deals', 'Offers'],
      ['ladder', 'Ladder, stats'],
      ['news', 'News']
    ]
  };
  const hub = (t) => {
    if (t) {
      tab = t;
      view = null;
      page = 0;
      pickN = -1;
    }
    ui.show('career');
    draw();
  };
  const draw = () => {
    const h = S.hero ? L.hero(S) : null,
      r = S.tab[S.me];
    $('#ct').textContent = (h ? h.n : me().name).toUpperCase();
    $('#ct').style.fontSize = $('#ct').textContent.length > 15 ? '22px' : '';
    $('#cs').innerHTML =
      `${h ? me().name + '. ' : ''}${L.when(S)}${r.w + r.l + r.d ? `<br>${ord(rank(S.me))}, ${r.w} won, ${r.l} lost${r.d ? `, ${r.d} drawn` : ''}` : ''}`;
    $('#ctabs').innerHTML = TABS[mode]
      .map(
        ([k, n]) =>
          `<button class="bx${tab === k ? ' on' : ''}" data-a="tab" data-v="${k}">${n}${k === 'market' && S.inbox.length ? `<em>${S.inbox.length}</em>` : ''}` +
          `${k === 'self' && S.xp >= 4 ? `<em>${S.xp}</em>` : ''}${k === 'deals' && S.hof.length && L.windowOpen(S) ? `<em>${S.hof.length}</em>` : ''}` +
          `</button>`
      )
      .join('');
    $('#cp').innerHTML = view ? detail(L.P(S, view)) : { next, line, squad, market, ladder, news, self, deals }[tab]();
  };
  const vs = (a, b, ka, kb, na, nb, x, y) =>
    `<div class="vs"><div class="shirt">${shirt(a, ka)}</div><div class="mid"><div><b>${na}</b><b>${nb}</b></div><div><span>${x}` +
    `</span><span>${y}</span></div></div><div class="shirt">${shirt(b, kb)}</div></div>`;
  const lastR = () => {
    const r = S.lastRes;
    if (!r) return '';
    const g = r.g.find((x) => x.h === S.me || x.a === S.me);
    return g
      ? `<p class="sm">Last: ${L.name(g.h)} ${g.sc[0]}-${g.sc[1]} ${L.name(g.a)}${S.lastXp ? `. You earned ${S.lastXp} XP` : ''}</p>`
      : '';
  };
  const next = () => {
    const h = S.hero ? L.hero(S) : null;
    if (S.phase === 'pre')
      return (
        `<h2>PRE-SEASON</h2><p class="hi">The market is open for ${S.pw} more week${S.pw > 1 ? 's' : ''}. ${h ? (h.y ? 'Look at your offers, or get ready for round 1.' : 'You are out of contract. Pick an offer before the season starts.') : `You have ${money(L.CAP - L.capUsed(S, S.me))} left under the salary cap and ${L.squad(S, S.me).length} players.`}` +
        `</p>${offersBox()}<div class="acts">${btn('week', S.pw > 1 ? 'NEXT WEEK' : 'START SEASON', 'cta')}</div>${newsLines(3)}`
      );
    if (S.phase === 'origin') {
      const Q = L.originNine(S, 'Q'),
        N = L.originNine(S, 'N'),
        q = S.origin.res.filter((x) => x > 0).length,
        n = S.origin.res.length - q,
        inn = h && [...Q, ...N].includes(h);
      return (
        `<h2>STATE OF ORIGIN ${S.origin.g}</h2>${vs(0, 0, FL.ORIGIN.Q.kit, FL.ORIGIN.N.kit, 'Queensland', 'New South Wales', `Rating ${L.rating(Q)}`, `Rating ${L.rating(N)}`)}` +
        `<p class="hi">Series: Queensland ${q}, New South Wales ${n}. ${h ? (inn ? 'You are picked for your state!' : 'You were not picked this time.') : 'Pick a side to play, or let it run.'}` +
        `</p><div class="acts">${h ? (inn ? btn('origin', 'PLAY', 'cta', `data-v="${h.st}"`) : '') : btn('origin', 'PLAY QLD', 'cta', 'data-v="Q"') + btn('origin', 'PLAY NSW', 'cta', 'data-v="N"')}` +
        `${btn('osim', 'Simulate')}</div>`
      );
    }
    if (S.phase === 'end') {
      const a = S.award,
        p = rank(S.me);
      return (
        `<h2>${S.prem === S.me ? 'PREMIERS!' : `SEASON ${S.year} OVER`}</h2><div class="sum"><p>Premiers<b>${L.name(S.prem)}` +
        `</b></p><p>You finished<b>${ord(p)}</b></p><p>Player of the year<b>${esc(a.bestN)}</b></p><p>Most tries<b>${esc(a.tr)}, ${a.trN}` +
        `</b></p><p>Origin<b>${a.org}</b></p><p>${h ? `Your season<b>${h.tot.g} games, ${h.tot.tr} tries</b>` : `Contracts ending<b>${L.squad(S, S.me).filter((x) => x.y <= 1).length} players</b>`}` +
        `</p></div>${h ? '' : '<p class="sm">Renew anyone you want to keep in Squad before you move on.</p>'}<div class="acts">${btn('year', `START ${S.year + 1}`, 'cta')}` +
        `</div>`
      );
    }
    const g = L.next(S);
    if (!g)
      return (
        `<h2>${S.fin.g[0].l.toUpperCase()}S</h2><p class="hi">Your season is over, but the finals go on.</p>${S.fin.g.map((x) => `<p class="gm">${L.name(x.h)} v ${L.name(x.a)}</p>`).join('')}` +
        `<div class="acts">${btn('sim', 'NEXT ROUND', 'cta')}</div>`
      );
    if (g.bye)
      return (
        `<h2>${g.label.toUpperCase()}: BYE</h2><p class="hi">Your team has the week off and gets two points. ${!h && L.windowOpen(S) ? 'The market is open this round.' : ''}` +
        `</p><div class="acts">${btn('sim', 'NEXT ROUND', 'cta')}</div>${
          S.inbox.length && !h
            ? offersBox()
            : `<div class="lb">This round</div>${S.fx[S.r - 1]
                .slice(0, 3)
                .map((x) => `<p class="gm">${L.name(x.h)} v ${L.name(x.a)}</p>`)
                .join('')}`
        }`
      );
    const R = h ? L.role(S) : null,
      my = g.h === S.me,
      o = my ? g.a : g.h,
      A = h ? R.nine : L.myNine(S),
      B = L.nine(S, o),
      pl = S.tab[S.me].w + S.tab[S.me].l ? ord(rank(S.me)) + '. ' : '';
    return (
      `<h2>${g.label.toUpperCase()}</h2>${vs(S.me, o, 0, 0, me().name, L.name(o), `${pl}Rating ${L.rating(A)}`, `${S.tab[o].w + S.tab[o].l ? ord(rank(o)) + '. ' : ''}Rating ${L.rating(B)}`)}` +
      `<p class="hi">${my ? 'Home' : 'Away'} game. ${h ? (R.start ? `You start at ${FL.POS_NAME[FL.SLOTS[R.k]].toLowerCase()}.` : `You start on the bench behind ${esc(L.last(R.over))} (${L.ovr(R.over)}) and play the second half.`) : L.windowOpen(S) ? 'The market is open this round.' : ''}` +
      `</p>${offersBox()}<div class="acts">${btn('play', 'PLAY', 'cta')}${btn('sim', 'Simulate')}</div>${S.inbox.length && !h ? '' : lastR()}`
    );
  };
  const offersBox = () =>
    S.hero || !S.inbox.length
      ? ''
      : S.inbox
          .slice(0, 1)
          .map((o) => {
            const p = L.P(S, o.p),
              b = o.back ? L.P(S, o.back) : null;
            if (p && o.s)
              return (
                `<div class="off"><span>${L.name(o.c)} want to sign <b>${esc(L.last(p))}</b> (${L.ovr(p)}): ${money(o.s)} a year for ${o.y} year${o.y > 1 ? 's' : ''}. ` +
                `You free up ${money(p.s)} of cap space.</span>${btn('take', 'Accept', 'bx', `data-v="${o.p}"`)}${btn('refuse', 'Refuse', 'bx', `data-v="${o.p}"`)}</div>`
              );
            return p
              ? `<div class="off"><span>${L.name(o.c)} want <b>${esc(L.last(p))}</b> (${L.ovr(p)})${b ? `, and offer <b>${esc(L.last(b))}</b> (${FL.POS_NAME[b.p].toLowerCase()}, ${L.ovr(b)})` : ' for cap space only'}` +
                  `.</span>${btn('take', 'Accept', 'bx', `data-v="${o.p}"`)}${btn('refuse', 'Refuse', 'bx', `data-v="${o.p}"`)}</div>`
              : '';
          })
          .join('');
  const newsLines = (n) =>
    `<div class="nl">${S.news
      .slice(0, n)
      .map((x) => `<p>${esc(x.t)}</p>`)
      .join('')}</div>`;
  const marks = (p, R) => ui.marks(p, R, L.P(S, S.cap), L.P(S, S.kk)),
    myRoles = () => L.roles(S, S.hero ? L.role(S).nine : L.myNine(S));
  const line = () => {
    const n = L.myNine(S),
      R = myRoles(),
      s = n.find((p) => p.i === pickN),
      b = L.squad(S, S.me)
        .filter((p) => !n.includes(p))
        .sort((x, y) => L.ovr(y) - L.ovr(x)),
      row = (p, k) =>
        `<button class="pl bx${pickN === p.i ? ' on' : ''}" data-a="slot" data-v="${p.i}"><b${k !== undefined && p.p !== FL.SLOTS[k] ? ` class="oop" title="${FL.POS_NAME[p.p]} by trade"` : ''}>${k === undefined ? p.p : FL.SLOTS[k]}` +
        `</b><span>${esc(p.n)}</span><u>${marks(p, R)}</u>${form(p)}<b>${k === undefined ? L.ovr(p) : L.fit(p, FL.SLOTS[k])}</b></button>`;
    return (
      `<div class="ln"><div><div class="lb">Starting nine, rating ${L.rating(n)}</div>${n.map((p, k) => row(p, k)).join('')}` +
      `</div><div><div class="lb">${s ? esc(L.last(s)) : 'Bench. Tap two players to swap'}</div>${b
        .slice(0, 9)
        .map((p) => row(p))
        .join('')}</div><div class="ax">${s ? ui.roleBtns('data-a="role" data-v', s === R.cap, s === R.kick) : btn('auto', 'Pick best')}` +
      `</div></div>`
    );
  };
  const cap = () => {
    const u = L.capUsed(S, S.me);
    return `<div class="cap"><span>Salary cap ${money(u)} of ${money(L.CAP)}</span><u><i style="width:${Math.min(100, (u / L.CAP) * 100)}%"></i></u></div>`;
  };
  const rowP = (p, own, R) =>
    `<button class="rw bx" data-a="see" data-v="${p.i}"><b>${L.ovr(p)}</b><span>${esc(p.n)}${R ? marks(p, R) : ''}</span><em>${p.p}</em><em>${p.g}</em>${form(p)}` +
    `<em>${own ? money(p.s) : p.c < 0 ? 'Free' : L.name(p.c)}</em><em>${own ? (p.y <= 1 ? '<strong>Ends now</strong>' : p.y + ' years') : money(L.value(p))}` +
    `</em></button>`;
  const squad = () => {
    const l = L.squad(S, S.me).sort((a, b) => L.ovr(b) - L.ovr(a)),
      R = myRoles(),
      pg = pager(l.length, 6);
    return (
      `<div class="tp">${cap()}<span>${l.length} of ${L.MAX}</span>${pg}` +
      `</div><div class="rw hd"><b>OVR</b><span>Player</span><em>Pos</em><em>Age</em><i></i><em>Salary</em><em>Contract</em></div>${l
        .slice(page * 6, page * 6 + 6)
        .map((p) => rowP(p, 1, R))
        .join('')}`
    );
  };
  const market = () => {
    const op = L.windowOpen(S),
      l = S.ps.filter((p) => p.c !== S.me && (filt === 'All' || p.p === filt) && (!free || p.c < 0)).sort((a, b) => L.ovr(b) - L.ovr(a)),
      pg = pager(l.length, 5);
    return (
      `<div class="chips sm">${['All', ...L.POS].map((x) => `<button class="bx${filt === x ? ' on' : ''}" data-a="filt" data-v="${x}">${x}</button>`).join('')}` +
      `<button class="bx${free ? ' on' : ''}" data-a="free">Free agents</button></div><div class="tp"><span>${op ? `Open. ${money(Math.max(0, L.CAP - L.capUsed(S, S.me)))} left under the cap` : `Closed. Opens ${S.phase === 'season' && S.r < L.MID[0] ? `in round ${L.MID[0]}` : 'next pre-season'}`}` +
      `</span>${pg}</div><div class="rw hd"><b>OVR</b><span>Player</span><em>Pos</em><em>Age</em><i></i><em>Club</em><em>Asks about</em></div>${
        l
          .slice(page * 5, page * 5 + 5)
          .map((p) => rowP(p))
          .join('') || '<p class="hi">Nobody here right now.</p>'
      }`
    );
  };
  const AN = {
    spd: 'Speed',
    acc: 'Acceleration',
    str: 'Strength',
    tac: 'Tackling',
    pas: 'Passing',
    kic: 'Kicking',
    sta: 'Stamina',
    awa: 'Awareness',
    agi: 'Agility',
    def: 'Defence',
    han: 'Ball handling'
  };
  const attrs = (p, up) =>
    `<div class="at">${FL.ATTR.map((k, i) => {
      const v = p.a[i],
        key = FL.WEIGHT[p.p][k],
        c = L.COST(v);
      return (
        `<div class="${key ? 'key' : ''}"><span>${AN[k]}</span><b>${v}</b><u><i style="width:${v}%"></i></u>${up ? btn('up', `+1<small>${c}</small>`, 'bx', `data-v="${i}" aria-label="Raise ${AN[k]} for ${c} XP" ${S.xp < c || v >= 99 ? 'disabled' : ''}`) : ''}` +
        `</div>`
      );
    }).join('')}` + `</div>`;
  const detail = (p) => {
    if (!p) {
      view = null;
      return squad();
    }
    const own = p.c === S.me,
      tr = p.t ? FL.TRAITS[p.t] : null,
      R = own ? myRoles() : null,
      head =
        `<div class="dh">${btn('back', 'Back')}<div class="ov">${L.ovr(p)}</div><div><h2>${esc(p.n)}${own ? marks(p, R) : ''}</h2><span>${FL.POS_NAME[p.p]}, ${p.g}` +
        `, ${L.look(p).cm} cm, ${L.look(p).kg} kg, ${L.name(p.c)}${p.st !== 'x' ? `, ${p.st === 'Q' ? 'QLD' : 'NSW'}` : ''}${tr ? `. ${tr[0]}` : ''}</span></div>` +
        `${own && !S.hero ? ui.roleBtns('data-a="role" data-v', S.cap === p.i || p === R.cap, S.kk === p.i || p === R.kick) : ''}</div>`;
    if (bid) {
      const v = L.value(p),
        bad = L.legal(S, S.me, p, bid.s),
        left = L.CAP - L.capUsed(S, S.me) - bid.s + (own ? p.s : 0);
      return (
        head +
        (`<div class="bid"><p class="hi">${own ? 'New deal' : 'Your offer'}. Players like him ask about ${money(v)}` +
          ` a year. ${L.wish(p)}</p><div class="stp"><span>Salary a year</span>${btn('sal', '-', 'bx', 'data-v="-1" aria-label="Less"')}<b>${money(bid.s)}` +
          `</b>${btn('sal', '+', 'bx', 'data-v="1" aria-label="More"')}</div><div class="stp"><span>Years</span>${btn('yrs', '-', 'bx', 'data-v="-1" aria-label="Fewer years"')}` +
          `<b>${bid.y}</b>${btn('yrs', '+', 'bx', 'data-v="1" aria-label="More years"')}</div><div class="odds">${own || p.c < 0 ? '' : `<p>${L.name(p.c)} let him go<b>${L.word(L.clubSays(S, p, bid.s))}</b></p>`}` +
          `<p>He says yes<b>${L.word(L.playerSays(S, p, S.me, bid.s, bid.y))}</b></p><p>Cap space after<b>${left < 0 ? '-' : ''}${money(Math.abs(left))}` +
          `</b></p></div>${bad ? `<p class="bad">${bad}</p>` : ''}<div class="acts">${btn('send', 'SEND OFFER', 'cta', bad ? 'disabled' : '')}` +
          `${btn('nobid', 'Cancel')}</div></div>`)
      );
    }
    if (fromBid)
      return (
        head +
        `<p class="hi">${fromBid.length ? 'These clubs would take him:' : 'No club wants him right now.'}</p>${fromBid
          .map((o, i) => {
            const b = o.back ? L.P(S, o.back) : null;
            return (
              `<div class="off"><span><b>${L.name(o.c)}</b>: ${b ? `${esc(b.n)}, ${FL.POS_NAME[b.p].toLowerCase()}, ${b.g}, ${L.ovr(b)} OVR, ${money(b.s)}` : 'cap space only'}` +
              `</span>${btn('deal', 'Accept', 'bx', `data-v="${i}"`)}</div>`
            );
          })
          .join('')}`
      );
    const no = S.no[p.i],
      open = L.windowOpen(S);
    return (
      head +
      attrs(p) +
      (`<p class="hi">${own ? `${money(p.s)} a year, ${p.y <= 1 ? 'ends this season' : p.y + ' years left'}. Mood: ${p.m > 70 ? 'happy' : p.m > 45 ? 'fine' : 'unhappy'}.` : p.c < 0 ? 'Free agent.' : `${p.y <= 1 ? 'Contract ends this season' : p.y + ' years left'}. ${L.importance(S, p) > 0.6 ? 'A key man for his club.' : ''}`}` +
        ` ${p.tot.g ? `This season: ${p.tot.g} games, ${p.tot.tr} tries, ${p.tot.tk} tackles.` : ''} ${tr ? tr[1] + '.' : ''}` +
        `</p><div class="acts">${own ? btn('offer', p.y <= 1 ? 'RENEW' : 'NEW DEAL', 'cta', no ? 'disabled' : '') + (open ? btn('shop', 'Offer to clubs') : '') + btn('rel', 'Release') : btn('offer', 'MAKE OFFER', 'cta', !open || no ? 'disabled' : '')}` +
        `</div>${no ? '<p class="sm">He will talk again next week.</p>' : !own && !open ? '<p class="sm">The market is closed.</p>' : ''}`)
    );
  };
  // ladder and player leaderboards share a tab
  let lad = 'table',
    brd = 'tr',
    own = false;
  const ladBar = () =>
    `<div class="lbar">${btn('lad', 'Clubs', lad === 'table' ? 'bx on' : 'bx', 'data-v="table"')}${btn('lad', 'Players', lad === 'men' ? 'bx on' : 'bx', 'data-v="men"')}` +
    `${lad === 'men' ? `<i></i>${btn('own', own ? me().name : 'Whole NRL', 'bx', 'aria-label="Switch between the whole NRL and your club"')}` : ''}` +
    `</div>`;
  const ladder = () => ladBar() + (lad === 'men' ? leaders() : clubs());
  const leaders = () => {
    const [, unit] = L.BOARDS[brd],
      l = L.board(S, brd, own ? S.me : -1),
      N = 14,
      top = l.slice(0, N),
      h = S.hero,
      at = h ? l.findIndex((x) => x.p.i === h) : -1;
    if (at >= N) top[N - 1] = l[at];
    const tabs = `<div class="cats">${Object.entries(L.BOARDS)
      .map(([k, [n]]) => btn('brd', n, k === brd ? 'bx on' : 'bx', `data-v="${k}"`))
      .join('')}</div>`;
    if (!l.length) return tabs + '<p class="hi">The numbers start after round 1.</p>';
    const row = (x) => {
        const r = l.indexOf(x) + 1,
          mine = h ? x.p.i === h : !own && x.p.c === S.me;
        return (
          `<tr class="${mine ? 'me' : ''}"><td>${r}</td><td><b>${esc(x.p.n)}</b><small>${own ? FL.POS_NAME[x.p.p] : L.name(x.p.c)}` +
          `</small></td><td>${x.p.tot.g}</td><td>${x.v.toLocaleString('en-AU')}</td></tr>`
        );
      },
      tb = (a) =>
        `<table><thead><tr><th></th><th>Player</th><th>Games</th><th>${unit}</th></tr></thead><tbody>${a.map(row).join('')}</tbody></table>`;
    return `${tabs}<div class="ld men">${tb(top.slice(0, 7))}${top.length > 7 ? tb(top.slice(7)) : '<span></span>'}</div>`;
  };
  const clubs = () => {
    if (S.phase === 'finals')
      return `<h2>FINALS</h2>${S.fin.g.map((g) => `<p class="gm"><small>${g.l}</small>${L.name(g.h)} v ${L.name(g.a)}</p>`).join('')}${
        S.lastRes
          ? `<div class="lb">Last results</div>${S.lastRes.g
              .slice(0, 4)
              .map((g) => `<p class="gm">${L.name(g.h)} ${g.sc[0]}-${g.sc[1]} ${L.name(g.a)}</p>`)
              .join('')}`
          : ''
      }`;
    const l = L.ladder(S),
      half = (a, o) =>
        `<table><thead><tr><th></th><th>Club</th><th>W-L</th><th>+/-</th><th>Pts</th></tr></thead><tbody>${a.map((x, i) => `<tr class="${x.c === S.me ? 'me' : ''}${o + i === 7 ? ' cut' : ''}"><td>${o + i + 1}</td><td>${L.name(x.c)}</td><td>${x.w}-${x.l}` + `</td><td>${x.f - x.a}</td><td>${L.points(x)}</td></tr>`).join('')}` +
        `</tbody></table>`;
    return `<div class="ld">${half(l.slice(0, 9), 0)}${half(l.slice(9), 9)}</div>${l.length > 18 ? '' : '<p class="sm">Top eight play finals.</p>'}`;
  };
  const news = () => {
    const pg = pager(S.news.length, 6);
    return `<div class="tp"><h2>NEWS</h2>${pg}</div>${S.news
      .slice(page * 6, page * 6 + 6)
      .map((n) => `<div class="nw ${n.k}"><small>${n.w}</small><span>${esc(n.t)}</span></div>`)
      .join('')}`;
  };
  const self = () => {
    const p = L.hero(S);
    return (
      `<div class="dh"><div class="ov">${L.ovr(p)}</div><div><h2>${S.xp} XP TO SPEND</h2><span>${FL.POS_NAME[p.p]}, ${p.g}. ${money(p.s)}` +
      ` a year, ${p.y} year${p.y === 1 ? '' : 's'} left. The yellow bars count for your position.</span></div></div>${attrs(p, 1)}` +
      `<p class="sm">Season: ${p.tot.g} games, ${p.tot.tr} tries, ${p.tot.tk} tackles. Career: ${S.car.g} games, ${S.car.tr} tries, ${S.car.org}` +
      ` Origin games. Coach's trust: ${S.trust > 3.5 ? 'high' : S.trust > 1 ? 'good' : S.trust > -0.5 ? 'fair' : 'low'}.</p>`
    );
  };
  const deals = () => {
    const p = L.hero(S),
      op = L.windowOpen(S);
    return (
      `<h2>OFFERS</h2><p class="hi">You are worth about ${money(L.value(p))} a year. ${p.y ? `Your deal at ${me().name}: ${money(p.s)}, ${p.y} year${p.y === 1 ? '' : 's'} left.` : 'You are out of contract.'}` +
      ` ${op ? '' : 'Clubs can only talk to you when the market is open.'}</p>${
        op && S.hof.length
          ? S.hof
              .map((o, i) => {
                const b = L.squad(S, o.c)
                  .filter((x) => x.p === p.p && x !== p)
                  .sort((a, c) => L.ovr(c) - L.ovr(a))[0];
                return (
                  `<div class="off"><span><b>${L.name(o.c)}</b>${o.c === S.me ? ' (stay)' : ''}: ${money(o.s)} for ${o.y} year${o.y > 1 ? 's' : ''}. ${b ? `Rival for the spot: ${esc(L.last(b))}, ${L.ovr(b)}` : 'The spot is yours'}` +
                  `</span>${btn('hsign', 'Sign', 'bx', `data-v="${i}"`)}</div>`
                );
              })
              .join('')
          : op
            ? '<p class="hi">No offers this week.</p>'
            : ''
      }`
    );
  };
  // ---- playing
  const side = (nine, name, kit, bench, mine) => {
    const o = { name, kit, nine: nine.map((p) => L.card(p)), bench: (bench || []).map((p) => L.card(p)) },
      of = (id) => [...o.nine, ...o.bench].find((d) => d.ref === id);
    if (mine) o.roles = { cap: of(S.cap), kick: of(S.kk) };
    return o;
  };
  const round = (w) => {
    const o = {};
    for (const k in w) o[k] = { ...w[k], m: Math.round(w[k].m) };
    return o;
  };
  const after = () => {
    if (S.hero && L.windowOpen(S)) L.heroOffers(S);
    save();
    hub('next');
  };
  const heroPay = (who, won, played) => {
    S.lastXp = L.heroDone(S, who[S.hero], won, played).xp;
  };
  // what the scene after a match says when there is more at stake than two points
  const finalScene = (g, won, opp) =>
    !g.big
      ? null
      : g.label === 'Grand Final'
        ? won
          ? { type: 'champ', title: 'PREMIERS!', sub: `${me().name} win the ${S.year} Grand Final` }
          : { type: 'runner', title: 'SO CLOSE', sub: `${opp} win the ${S.year} Grand Final` }
        : won
          ? { sub: g.label === 'Preliminary final' ? 'You are in the Grand Final!' : 'Through to the next final' }
          : g.label === 'Qualifying final'
            ? { sub: 'You get one more chance next week' }
            : { type: 'out', title: 'SEASON OVER', sub: `Knocked out in the ${g.label.toLowerCase()}` };
  const originScene = (st, won) => {
    const w = S.origin.res.filter((x) => x > 0 === (st === 'Q')).length,
      l = S.origin.res.length - w,
      a = w + (won ? 1 : 0),
      b = l + (won ? 0 : 1),
      O = FL.ORIGIN;
    if (Math.max(w, l) > 1 || Math.max(a, b) < 2) return { sub: `Series: ${a}-${b}` };
    return won
      ? { type: 'champ', prize: 'shield', title: `${O[st].name.toUpperCase()} WIN ORIGIN!`, sub: `Series won ${a}-${b}` }
      : { type: 'runner', prize: 'shield', title: 'SERIES LOST', sub: `${O[st === 'Q' ? 'N' : 'Q'].name} win Origin ${b}-${a}` };
  };
  // simulated finals get the scene too
  const ground = (g) => (g.label === 'Grand Final' ? 'accor' : FL.GROUND_OF[FL.teams[g.h].id]);
  const simScene = (g, won, o, next) => {
    const x = finalScene(g, won, L.name(o));
    if (!x || !x.type) return next();
    const men = (l) => l.map((p) => L.card(p)),
      mine = S.hero ? L.role(S).nine : L.myNine(S),
      kit = (c) => FL.kitRGB(FL.teams[c].kit),
      us = men(mine);
    save();
    FL.scene.play(
      {
        ...x,
        venue: ground(g),
        us: { kit: kit(S.me), men: us },
        them: { kit: kit(o), men: men(L.nine(S, o)) },
        captain: us.find((d) => d.ref === (S.hero || L.roles(S, mine).cap.i)),
        home: g.h === S.me
      },
      next
    );
  };
  const play = () => {
    const g = L.next(S),
      home = g.h === S.me,
      o = home ? g.a : g.h,
      R = S.hero ? L.role(S) : null,
      A = R ? R.nine : L.myNine(S),
      B = L.nine(S, o);
    let from = null;
    if (R && !R.start) {
      const q = L.sim(S, L.nine(S, S.me).filter((p) => p !== L.hero(S)).length === 9 ? L.nine(S, S.me) : A, B).sc;
      from = q.map((x) => Math.floor(x / 2 / 6) * 6);
    }
    ui.start({
      home: side(A, me().name, me().kit, L.bench(S, S.me, A), true),
      away: side(B, L.name(o), FL.teams[o].kit, L.bench(S, o, B)),
      lock: R ? R.k : undefined,
      at: home ? 0 : 1,
      venue: ground(g),
      neutral: g.label === 'Grand Final',
      label: g.label || `Round ${S.r}`,
      big: !!g.big,
      from,
      scene: (s) => finalScene(g, s[0] > s[1], L.name(o)),
      onQuit: () => hub('next'),
      onEnd: (r) => {
        const sc = home ? r.score : [r.score[1], r.score[0]],
          who = { ...round(r.who[0]), ...round(r.who[1]) };
        if (S.hero) heroPay(who, r.score[0] > r.score[1], true);
        const prem = g.label === 'Grand Final' && r.score[0] > r.score[1];
        if (prem && S.hero) S.car.prem++;
        L.play(S, { sc, who });
        after();
      }
    });
  };
  const sim = () => {
    const g = L.next(S);
    if (S.hero && g && !g.bye) {
      const R = L.role(S),
        home = g.h === S.me,
        B = L.nine(S, home ? g.a : g.h),
        r = home ? L.sim(S, R.nine, B, !!g.big) : L.sim(S, B, R.nine, !!g.big),
        w = home ? r.sc[0] > r.sc[1] : r.sc[1] > r.sc[0];
      heroPay(r.who, w, false);
      if (w && g.label === 'Grand Final') S.car.prem++;
      L.play(S, r);
    } else L.play(S);
    if (!g || !g.big) return after();
    const r = S.lastRes.g.find((x) => x.h === S.me || x.a === S.me);
    if (!r) return after();
    const h = r.h === S.me;
    simScene(g, h ? r.sc[0] > r.sc[1] : r.sc[1] > r.sc[0], h ? r.a : r.h, after);
  };
  const origin = (st) => {
    const Q = L.originNine(S, 'Q'),
      N = L.originNine(S, 'N'),
      q = st === 'Q',
      A = q ? Q : N,
      B = q ? N : Q,
      o = FL.ORIGIN,
      lk = S.hero ? A.indexOf(L.hero(S)) : -1;
    ui.start({
      home: side(A, o[st].name, o[st].kit),
      away: side(B, o[q ? 'N' : 'Q'].name, o[q ? 'N' : 'Q'].kit),
      lock: lk >= 0 ? lk : undefined,
      venue: FL.ORIGIN_GAMES[S.origin.g - 1][0],
      neutral: !FL.ORIGIN_GAMES[S.origin.g - 1][1],
      at: ['Q', 'N'][q ? 1 : 0] === FL.ORIGIN_GAMES[S.origin.g - 1][1] ? 1 : 0,
      label: `State of Origin, game ${S.origin.g}`,
      big: true,
      scene: (s) => originScene(st, s[0] > s[1]),
      onQuit: () => hub('next'),
      onEnd: (r) => {
        if (S.hero) {
          heroPay(round(r.who[0]), r.score[0] > r.score[1], true);
          S.car.org++;
        }
        L.origin(S, { sc: q ? r.score : [r.score[1], r.score[0]] });
        after();
      }
    });
  };
  // ---- taps
  const act = (a, v, el) => {
    const p = view ? L.P(S, view) : null;
    switch (a) {
      case 'cont':
        return hub('next');
      case 'lad':
        lad = v;
        return draw();
      case 'brd':
        brd = v;
        return draw();
      case 'own':
        own = !own;
        return draw();
      case 'new':
        return setupNew();
      case 'club':
        setup.c = (setup.c + +v + 18) % 18;
        return drawSetup();
      case 'begin':
        S = L.create(setup.c, Date.now() & 0x7fffffff);
        save();
        return hub('next');
      case 'look':
        setup.name = $('#pname').value.trim();
        if (v === 'style') setup.look.style = STY[(STY.indexOf(setup.look.style) + 1) % 6];
        else setup.look[v] = (setup.look[v] + 1) % 4;
        return drawSetup();
      case 'pos':
      case 'st':
        setup[a] = v;
        if (a === 'pos') setup.look.bulk = { PR: 2, '2R': 1, LK: 1, C: 1 }[v] || 0;
        return drawSetup();
      case 'offers': {
        setup.name = $('#pname').value.trim();
        if (setup.name.length < 2) {
          $('#pname').focus();
          return ui.toast('Give your player a name first');
        }
        const l = FL.teams
          .slice(0, 18)
          .map((_, i) => i)
          .sort(() => Math.random() - 0.5);
        const best = (c) => Math.max(...FL.teams[c].squad.filter((p) => p.pos === setup.pos).map((p) => p.ovr));
        setup.of = l
          .slice(0, 9)
          .sort((a, b) => best(a) - best(b))
          .filter((_, i) => i === 0 || i === 3 || i === 8);
        setup.step = 1;
        return drawSetup();
      }
      case 'sign':
        S = L.create(+v, Date.now() & 0x7fffffff);
        L.makeHero(S, { name: setup.name, pos: setup.pos, st: setup.st, look: setup.look });
        S.news = [];
        L.news(S, `${setup.name} signs his first deal with ${L.name(+v)}.`, 'club');
        S.phase = 'season';
        S.pw = 0;
        save();
        return hub('next');
      case 'tab':
        return hub(v);
      case 'page':
        page += +v;
        return draw();
      case 'filt':
        filt = v;
        page = 0;
        return draw();
      case 'free':
        free = !free;
        page = 0;
        return draw();
      case 'see':
        view = +v;
        bid = fromBid = null;
        return draw();
      case 'back':
        if (bid || fromBid) bid = fromBid = null;
        else view = null;
        return draw();
      case 'nobid':
        bid = fromBid = null;
        return draw();
      case 'offer':
        bid = { s: Math.round(L.value(p) / 10) * 10, y: 2 };
        return draw();
      case 'sal':
        bid.s = Math.max(80, Math.round((bid.s * (1 + v * 0.05)) / 10) * 10 + (bid.s < 200 ? v * 10 : 0));
        return draw();
      case 'yrs':
        bid.y = Math.max(1, Math.min(4, bid.y + +v));
        return draw();
      case 'send': {
        const own = p.c === S.me,
          r = L.bid(S, p, S.me, bid.s, bid.y);
        if (r.ok) {
          ui.toast(own ? `${L.last(p)} signs a new deal` : `${L.last(p)} is a ${me().name.replace(/s$/, '')} now!`);
          FL.sound.play('good');
        } else {
          if (r.no) S.no[p.i] = 1;
          ui.toast(r.why);
          FL.sound.play('bad');
        }
        bid = null;
        save();
        return draw();
      }
      case 'shop':
        fromBid = L.offers(S, p);
        return draw();
      case 'deal': {
        const o = fromBid[+v],
          w = L.trade(S, p, o.c, o.back);
        ui.toast(w || `Deal done with ${L.name(o.c)}`);
        fromBid = null;
        if (!w) view = null;
        save();
        return draw();
      }
      case 'rel':
        if (!el.dataset.ok) {
          el.dataset.ok = 1;
          el.textContent = 'Tap again to release';
          return;
        }
        {
          const w = L.release(S, p);
          if (w) ui.toast(w);
          else view = null;
          save();
          return draw();
        }
      case 'take':
      case 'refuse': {
        const o = S.inbox.find((x) => x.p === +v),
          q = L.P(S, +v);
        if (a === 'take') {
          const w = L.trade(S, q, o.c, o.back, o.s ? o : null);
          if (w && L.squad(S, S.me).length <= L.MIN) return ui.toast(`${w}. Sign somebody first`); // the offer stays open
          ui.toast(w || (o.s ? `${L.last(q)} signs with ${L.name(o.c)}` : `Deal done with ${L.name(o.c)}`));
        } else q.m = Math.max(5, q.m - 4);
        S.inbox = S.inbox.filter((x) => x !== o);
        save();
        return draw();
      }
      case 'slot': {
        const n = L.myNine(S).map((x) => x.i),
          i = +v;
        if (pickN < 0 || pickN === i) {
          pickN = pickN === i ? -1 : i;
          return draw();
        }
        const x = n.indexOf(pickN),
          y = n.indexOf(i);
        if (x < 0 && y < 0) {
          pickN = i;
          return draw();
        }
        if (x >= 0 && y >= 0) [n[x], n[y]] = [n[y], n[x]];
        else if (x >= 0) n[x] = i;
        else n[y] = pickN;
        S.nine = n;
        pickN = -1;
        save();
        return draw();
      }
      case 'role': {
        const id = view ? p.i : pickN;
        if (S.hero || !L.squad(S, S.me).some((x) => x.i === id)) return;
        S[v === 'c' ? 'cap' : 'kk'] = id;
        save();
        return draw();
      }
      case 'auto':
        S.nine = null;
        L.myNine(S);
        save();
        return draw();
      case 'week':
        if (S.hero && !L.hero(S).y && S.pw <= 1) {
          if (!S.hof.length) L.heroOffers(S);
          const e = L.heroSign(S, 0);
          if (e) L.hero(S).y = 1;
        }
        L.week(S);
        return after();
      case 'play':
        return play();
      case 'sim':
        return sim();
      case 'origin':
        return origin(v);
      case 'osim': {
        const h = S.hero ? L.hero(S) : null,
          inn = h && [...L.originNine(S, 'Q'), ...L.originNine(S, 'N')].includes(h),
          r = L.origin(S);
        if (inn) {
          S.car.org++;
          heroPay(r.who, h.st === 'Q' ? r.sc[0] > r.sc[1] : r.sc[1] > r.sc[0], false);
        }
        return after();
      }
      case 'year':
        S.lastRes = null;
        S.lastXp = 0;
        L.endYear(S);
        if (S.hero) S.trust = Math.max(0, S.trust - 1);
        return after();
      case 'up': {
        const h = L.hero(S),
          c = L.COST(h.a[+v]);
        if (S.xp >= c && h.a[+v] < 99) {
          S.xp -= c;
          h.a[+v]++;
          save();
        }
        return draw();
      }
      case 'hsign': {
        const w = L.heroSign(S, +v);
        ui.toast(w || `You sign with ${L.name(S.me)}`);
        save();
        return draw();
      }
    }
  };
  document.querySelectorAll('#career,#setup').forEach((e) =>
    e.addEventListener('click', (ev) => {
      const b = ev.target.closest('[data-a]');
      if (!b || b.disabled) return;
      ev.stopPropagation();
      snd();
      act(b.dataset.a, b.dataset.v, b);
    })
  );
  $('#chome').addEventListener('click', () => {
    snd();
    ui.show('menu');
  });
  return {
    open,
    get S() {
      return S;
    },
    set S(x) {
      S = x;
    },
    hub,
    act,
    get mode() {
      return mode;
    },
    set mode(m) {
      mode = m;
    }
  };
})();
