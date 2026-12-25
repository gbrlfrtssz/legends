#!/usr/bin/env python3
"""Prepares the offline site. Run after changing any game: python3 tools/build.py
- each <game>/index.html gets local fonts and ../offline.js (safe to run again)
- fonts/f.css and sw.js (list of files and version) are written new"""
import glob, hashlib, json, os, re
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
FONT = [('press-start-2p', 'Press Start 2P', 400), ('silkscreen', 'Silkscreen', 700), ('bowlby-one', 'Bowlby One', 400), ('barlow-semi-condensed', 'Barlow Semi Condensed', 600), ('barlow-semi-condensed', 'Barlow Semi Condensed', 700),
    ('alfa-slab-one', 'Alfa Slab One', 400), ('saira-extra-condensed', 'Saira Extra Condensed', 800), ('dela-gothic-one', 'Dela Gothic One', 400), ('shrikhand', 'Shrikhand', 400), ('lilita-one', 'Lilita One', 400)]  # menus
EXT = 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF'
css = ''
for slug, name, w in FONT:
    for sub in ('latin-ext', 'latin'):
        f = f'{slug}-{sub}-{w}-normal.woff2'
        if os.path.exists('fonts/' + f):
            css += f"@font-face{{font-family:'{name}';font-weight:{w};font-display:swap;src:url({f}) format('woff2')" + (f';unicode-range:{EXT}' if sub == 'latin-ext' else '') + '}\n'
open('fonts/f.css', 'w').write(css)
games = sorted(os.path.dirname(p) for p in glob.glob('*/index.html'))
for g in games:
    p = g + '/index.html'; s = open(p, encoding='utf-8').read()
    s = re.sub(r'<link rel="stylesheet" href="https://fonts\.googleapis\.com[^>]*>', '<link rel="stylesheet" href="../fonts/f.css">', s)
    if '../offline.js' not in s:
        s = s.replace('</head>', '<link rel="manifest" href="../manifest.webmanifest">\n<link rel="apple-touch-icon" href="../icon-app.png">\n<meta name="apple-mobile-web-app-capable" content="yes">\n</head>').replace('</body>', '<script src="../offline.js"></script>\n</body>')
    open(p, 'w', encoding='utf-8').write(s)
    assert 'googleapis' not in s and '../offline.js' in s, p
files = ['index.html', 'offline.js', 'manifest.webmanifest', 'icon.png', 'icon-app.png']
for d in ['img', 'fonts'] + games:
    files += sorted(p for p in glob.glob(d + '/**', recursive=True) if os.path.isfile(p) and not p.endswith(('.md', 'thumb.png')))
h = hashlib.sha256()
for f in files: h.update(f.encode()); h.update(open(f, 'rb').read())
size = sum(os.path.getsize(f) for f in files)
sw = open('tools/sw.template.js').read().replace('__VERSION__', h.hexdigest()[:12]).replace('__FILES__', json.dumps(files))
open('sw.js', 'w').write(sw)
print(len(games), 'games,', len(files), 'files,', round(size / 1e6, 1), 'MB, version', h.hexdigest()[:12])
