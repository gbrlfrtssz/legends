#!/usr/bin/env python3
"""Prepares the offline site. Run after changing the Hub or any game: python3 tools/build.py
- each <game>/index.html gets the local fonts and ../offline.js (safe to run again)
- fonts/f.css and sw.js (list of files and version) are written new
- tools/check.py looks at INDEX.md and at long lines first"""

import glob, hashlib, json, os, re

os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from check import check

# file name, family, weight: the Hub and the games' menus
FONTS = [
    ('press-start-2p', 'Press Start 2P', 400),
    ('silkscreen', 'Silkscreen', 700),
    ('bowlby-one', 'Bowlby One', 400),
    ('barlow-semi-condensed', 'Barlow Semi Condensed', 600),
    ('barlow-semi-condensed', 'Barlow Semi Condensed', 700),
    ('alfa-slab-one', 'Alfa Slab One', 400),
    ('saira-extra-condensed', 'Saira Extra Condensed', 800),
    ('dela-gothic-one', 'Dela Gothic One', 400),
    ('shrikhand', 'Shrikhand', 400),
    ('lilita-one', 'Lilita One', 400),
]
LATIN_EXT = (
    'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,'
    'U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,'
    'U+2C60-2C7F,U+A720-A7FF'
)
# What every game page gets for the phone's home screen
HEAD = '''<link rel="manifest" href="../manifest.webmanifest">
<link rel="apple-touch-icon" href="../icon-app.png">
<meta name="apple-mobile-web-app-capable" content="yes">
'''
SHELL = ['index.html', 'offline.js', 'manifest.webmanifest', 'icon.png', 'icon-app.png']


def fonts():
    css = ''
    for slug, name, weight in FONTS:
        for part in ('latin-ext', 'latin'):
            f = f'{slug}-{part}-{weight}-normal.woff2'
            if os.path.exists('fonts/' + f):
                css += f"@font-face{{font-family:'{name}';font-weight:{weight};font-display:swap;"
                css += f"src:url({f}) format('woff2')"
                css += (f';unicode-range:{LATIN_EXT}' if part == 'latin-ext' else '') + '}\n'
    open('fonts/f.css', 'w').write(css)


def adapt(game):
    path = game + '/index.html'
    s = open(path, encoding='utf-8').read()
    online = r'<link rel="stylesheet" href="https://fonts\.googleapis\.com[^>]*>'
    s = re.sub(online, '<link rel="stylesheet" href="../fonts/f.css">', s)
    if '../offline.js' not in s:
        s = s.replace('</head>', HEAD + '</head>')
        s = s.replace('</body>', '<script src="../offline.js"></script>\n</body>')
    assert 'googleapis' not in s and '../offline.js' in s, path
    open(path, 'w', encoding='utf-8').write(s)


def files_in(folder):
    found = glob.glob(folder + '/**', recursive=True)
    return sorted(p for p in found if os.path.isfile(p) and not p.endswith(('.md', 'thumb.png')))


def worker(files):
    h = hashlib.sha256()
    for f in files:
        h.update(f.encode())
        h.update(open(f, 'rb').read())
    version = h.hexdigest()[:12]
    s = open('tools/sw.template.js').read()
    s = s.replace('__VERSION__', version).replace('__FILES__', json.dumps(files, indent=1))
    open('sw.js', 'w').write(s)
    return version


games = sorted(os.path.dirname(p) for p in glob.glob('*/index.html'))
check([g + '/' for g in games] + ['fonts/', 'img/', 'shared/', '.'], ['sw.js'])
fonts()
for g in games:
    adapt(g)
files = SHELL + [f for d in ['css', 'js', 'img', 'fonts'] + games for f in files_in(d)]
version = worker(files)
mb = sum(os.path.getsize(f) for f in files) / 1e6
print(f'{len(games)} games, {len(files)} files, {mb:.1f} MB, version {version}')
