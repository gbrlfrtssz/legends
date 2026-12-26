// In the Hub's own app window on Windows, a card opens the installed game app,
// or the browser only if that game is not installed.
// There the cards stop being links (no href), so nothing else can open the page as well.
// Everywhere else (browser, phone, Mac, or permission refused) the card stays an ordinary link.
(async () => {
  const DIR = '%APPDATA%\\Microsoft\\Windows\\Start Menu\\Programs\\Claude Apps\\';
  let d = null;
  try {
    d = window.claude && window.claude.use ? await window.claude.use('desktop') : null;
  } catch {
    d = null;
  }
  if (!d || !d.childProcess || !d.permissions || (await d.os.platform().catch(() => '')) !== 'win32') return;
  const box = document.getElementById('games'),
    cards = [...box.querySelectorAll('a[data-app]')],
    note = document.querySelector('header p'),
    text = note.textContent;
  for (const a of cards) a.dataset.url = a.href;
  let state = 'unavailable',
    busy = false;
  const say = (t) => {
    note.textContent = t;
    clearTimeout(say.t);
    say.t = setTimeout(() => {
      note.textContent = text;
    }, 6000);
  };
  const check = async () => {
    try {
      state = await d.permissions.state('full-access');
    } catch {
      state = 'unavailable';
    }
    const app = state === 'granted' || state === 'prompt';
    for (const a of cards)
      if (app) {
        a.removeAttribute('href');
        a.setAttribute('role', 'button');
        a.tabIndex = 0;
      } else {
        a.href = a.dataset.url;
        a.removeAttribute('role');
        a.removeAttribute('tabindex');
      }
  };
  // Claude names each installed app's shortcut after the artifact's title.
  // One command, one outcome: the app, or else the browser.
  const open = async (a) => {
    if (state === 'prompt') {
      await d.permissions.request(['full-access']);
      await check();
    }
    if (state !== 'granted') {
      say('No permission: click again to play in the browser');
      return;
    }
    const lnk = `"${DIR}${a.dataset.app}.lnk"`;
    await d.childProcess.exec(`if exist ${lnk} (start "" ${lnk}) else (start "" "${a.dataset.url}")`);
  };
  const go = (e) => {
    const a = e.target.closest('a[data-app]');
    if (!a || a.hasAttribute('href')) return;
    e.preventDefault();
    if (busy) return;
    busy = true;
    setTimeout(() => {
      busy = false;
    }, 2000);
    open(a).catch((err) => {
      console.error(err);
      say(`Could not open ${a.dataset.app}`);
      check();
    });
  };
  box.addEventListener('click', go);
  box.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') go(e);
  });
  addEventListener('focus', check);
  setTimeout(check, 4000);
  await check();
})();
