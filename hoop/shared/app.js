// SHARED by the six games: edit shared/ in the legends repo, then run tools/shared.py.
// Installed as a desktop app: its own icon and a window shaped like the game. Does nothing in a browser or on a phone.
(async () => {
  try {
    const d = window.claude && window.claude.use ? await window.claude.use('desktop') : null;
    if (!d || !d.app) return;
    const b = await (await fetch('icon.png')).blob(),
      url = await new Promise((ok, no) => {
        const r = new FileReader();
        r.onload = () => ok(r.result);
        r.onerror = no;
        r.readAsDataURL(b);
      });
    await d.app.dock.setIcon(url).catch(() => {});
    await d.window.setOptions({ width: 1180, height: 600, minWidth: 700, minHeight: 360, backgroundColor: '#14121c' });
  } catch {
    /* the game plays the same without it */
  }
})();
