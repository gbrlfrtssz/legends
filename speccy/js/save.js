// Settings and records, kept in this browser only.
window.FL = window.FL || {};
FL.save = (() => {
  const D = {
    opt: {
      camera: 'High',
      half: '2 min',
      level: 'Normal',
      music: 'Low',
      crowd: 'High',
      hits: 'High',
      side: 'Right',
      size: 'Normal',
      passHelp: 'On',
      auto: 'On',
      shake: 'Full',
      flash: 'On',
      anim: 'On',
      rain: 'Sometimes',
      replay: 'On'
    },
    home: 'gcs',
    away: 'bri',
    ly: 2027,
    nines: {},
    rec: { w: 0, l: 0, d: 0 },
    seenHelp: false
  };
  const s = FL.settings.load(D);
  s.write = () => FL.settings.save(s); // write and reset are functions, so they are left out of the save by themselves
  s.reset = () => {
    s.rec = { w: 0, l: 0, d: 0 };
    s.nines = {};
    s.write();
  };
  return s;
})();
