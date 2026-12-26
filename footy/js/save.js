// Settings and records, kept in this browser only.
window.FL = window.FL || {};
FL.save = (() => {
  const D = {
    opt: {
      camera: 'High',
      half: '3 min',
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
    home: 'tit',
    away: 'bro',
    ly: 2027,
    nines: {},
    roles: {}, // by club: { c, k } captain and kicker, as places in the squad
    rec: { w: 0, l: 0, d: 0 },
    seenHelp: false
  };
  const s = FL.settings.load(D);
  if (!s.cam3) {
    s.cam3 = 1;
    s.opt.camera = 'High';
  } // the high side view is the standard camera: switch old settings over once
  if (!['High', 'Close'].includes(s.opt.camera)) s.opt.camera = 'High'; // the camera behind the team is gone
  if (!s.ly27) {
    s.ly27 = 1;
    s.ly = 2027;
    for (const k of ['home', 'away']) if (s[k] === 'png') s[k] = s[k === 'home' ? 'away' : 'home'] === 'tit' ? 'bro' : 'tit';
  } // Quick Match opens with the 2027 season; the 2028 signings are one tap away
  if (!s.half3) {
    s.half3 = 1;
    if (s.opt.half === '2 min') s.opt.half = '3 min';
  } // three minutes became the standard half
  s.write = () => FL.settings.save(s); // write and reset are functions, so they are left out of the save by themselves
  s.reset = () => {
    s.rec = { w: 0, l: 0, d: 0 };
    s.nines = {};
    s.roles = {};
    s.write();
  };
  return s;
})();
