// Settings and records, kept in this browser only.
window.FL = window.FL || {};
FL.save = (() => { const K = 'speccy-legends-1', D = { opt: { camera: 'High', half: '2 min', level: 'Normal', music: 'Low', crowd: 'High', hits: 'High', side: 'Right', size: 'Normal', passHelp: 'On', auto: 'On', shake: 'Full', flash: 'On', anim: 'On', rain: 'Sometimes', replay: 'On' }, home: 'gcs', away: 'bri', ly: 2027, nines: {}, rec: { w: 0, l: 0, d: 0 }, seenHelp: false }; let s;
  try { const j = JSON.parse(localStorage.getItem(K) || '{}'); s = { ...D, ...j, opt: { ...D.opt, ...j.opt } }; } catch { s = JSON.parse(JSON.stringify(D)); }
  s.write = () => { try { const { write, reset, ...o } = s; localStorage.setItem(K, JSON.stringify(o)); } catch { /* storage off: play on without saving */ } };
  s.reset = () => { s.rec = { w: 0, l: 0, d: 0 }; s.nines = {}; s.write(); }; return s; })();
