// SHARED by the six games: edit shared/ in the legends repo, then run tools/shared.py.
// Career saves. Written to this browser at once, and to the artifact's own private storage so a cleared browser or another phone does not lose them.
window.FL = window.FL || {};
FL.store = (() => {
  const K = (m) => LEGENDS.career + m,
    CH = 45000,
    st = { cloud: 'wait', at: {} };
  let db = null,
    busy = {},
    queued = {};
  const ready = (async () => {
    try {
      db = window.claude && claude.use ? await Promise.race([claude.use('db'), new Promise((r) => setTimeout(() => r(null), 5000))]) : null;
    } catch {
      db = null;
    }
    st.cloud = db ? 'on' : 'off';
    return db;
  })();
  const local = (m) => {
    try {
      const j = JSON.parse(localStorage.getItem(K(m)) || 'null');
      return j && j.S ? j : null;
    } catch {
      return null;
    }
  };
  const push = async (m, rec) => {
    if (busy[m]) {
      queued[m] = rec;
      return;
    }
    busy[m] = true;
    try {
      await ready;
      if (!db) return;
      const col = db.collection('careers');
      if (!rec) {
        await col.doc(m).set({ at: Date.now(), n: 0 });
        return;
      }
      const t = JSON.stringify(rec.S),
        n = Math.ceil(t.length / CH),
        ab = rec.at % 2 ? 'a' : 'b';
      for (let i = 0; i < n; i++) await col.doc(`${m}-${ab}${i}`).set({ at: rec.at, d: t.slice(i * CH, (i + 1) * CH) });
      await col.doc(m).set({ at: rec.at, n, ab, len: t.length });
      st.at[m] = rec.at;
      st.cloud = 'on';
    } catch {
      // head last, and two alternating sets, so a cut-off save never breaks the old one
      st.cloud = 'error';
    } finally {
      busy[m] = false;
      if (m in queued) {
        const q = queued[m];
        delete queued[m];
        push(m, q);
      }
    }
  };
  const pull = async (m) => {
    await ready;
    if (!db) return null;
    try {
      const col = db.collection('careers'),
        h = await col.doc(m).get();
      if (!h.exists) return null;
      const d = h.data();
      if (!d.n) return { at: d.at, gone: true };
      let t = '';
      for (let i = 0; i < d.n; i++) {
        const s = await col.doc(`${m}-${d.ab}${i}`).get();
        if (!s.exists || s.data().at !== d.at) return null;
        t += s.data().d;
      }
      return t.length === d.len ? { at: d.at, S: JSON.parse(t) } : null;
    } catch {
      return null;
    }
  };
  let tm = {};
  return {
    st,
    ready,
    local,
    save(m, S) {
      const at = Math.max(Date.now(), (this.last || 0) + 1);
      this.last = at;
      const rec = { at, S };
      try {
        localStorage.setItem(K(m), JSON.stringify(rec));
      } catch {
        /* full or blocked: the cloud copy still goes */
      }
      clearTimeout(tm[m]);
      const copy = JSON.parse(JSON.stringify(rec));
      tm[m] = setTimeout(() => push(m, copy), 700);
    },
    async load(m) {
      const a = local(m),
        b = await pull(m);
      if (b && (!a || b.at > a.at)) return b.gone ? null : b.S;
      if (a && db && (!b || a.at > b.at)) push(m, a);
      return a ? a.S : null;
    },
    wipe(m) {
      try {
        localStorage.removeItem(K(m));
      } catch {
        /* fine */
      }
      clearTimeout(tm[m]);
      push(m, null);
    }
  };
})();

// Settings and records: one record in this browser. Each game keeps its own defaults and passes them in; fix(s) repairs older saves.
FL.settings = {
  load(D, fix) {
    try {
      const j = JSON.parse(localStorage.getItem(LEGENDS.settings) || '{}'),
        s = { ...D, ...j, opt: { ...D.opt, ...j.opt } };
      if (fix) fix(s);
      return s;
    } catch {
      return JSON.parse(JSON.stringify(D));
    }
  },
  save(s) {
    try {
      localStorage.setItem(LEGENDS.settings, JSON.stringify(s));
    } catch {
      /* storage off or full: play on without saving */
    }
  }
};
