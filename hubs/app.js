// Installed as a desktop app: give it its own icon and a window shaped like the game.
// Does nothing in a browser or on a phone.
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
    await d.window.setOptions({
      width: 1180,
      height: 600,
      minWidth: 700,
      minHeight: 360,
      backgroundColor: '#ffffff',
    });
  } catch {
    /* the page works the same without it */
  }
})();
