#!/usr/bin/env python3
"""Writes <game>/INDEX.md: what each file does and the line where each function starts. Run after changing code."""
import glob, os, re
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
NAME = re.compile(
    r'^ {0,4}(?:(?:export )?(?:async )?function\s+([\w$]+)'
    r'|class\s+([\w$]+)'
    r'|(?:const|let)\s+([\w$]+)\s*=\s*(?:async\s*)?(?:\([^)]*\)|[\w$]+)\s*=>'
    r'|(?:static |async |get |set )?([\w$]+)\([^()]*(?:\([^()]*\))?[^()]*\)\s*\{$'
    r'|((?:FL|SL|PL|HL)\.[\w$.]+)\s*='
    r'|([\w$]+):\s*(?:async\s*)?(?:\([^)]*\)|[\w$]+)\s*=>\s*\{$)'
)
SKIP = {'if', 'for', 'while', 'switch', 'catch', 'function'}
for page in sorted(glob.glob('*/index.html')):
    g = os.path.dirname(page)
    html = open(page, encoding='utf-8').read()
    out = [
        f'# {g}: code map',
        '',
        'Read this first, then open only the lines you need. `name:line`.',
        'Files in `shared/` are copies: edit the root `shared/` of the legends repo and run `tools/shared.py`.',
        '',
        '- Match rules: `js/sim.js` (Pole: `js/race.js`)',
        '- Screens and flow: `js/ui.js`',
        "- This game's ids, save names and button look: `js/game.js`",
        '- Buttons: `shared/pads.js`, `shared/pads.css` (sizes and places in `css/style.css`)',
        '- Saving: `shared/store.js`',
        '- Look: `shared/base.css`, then `css/style.css`',
        '',
    ]
    for f in re.findall(r'<(?:script src|link rel="stylesheet" href)="((?:js|css|shared)/[^"]+)"', html):
        lines = open(f'{g}/{f}', encoding='utf-8').read().split('\n')
        head = lines[0].lstrip('/* ').split('. ')[0].rstrip(' */.')[:130] if lines[0].startswith(('//', '/*')) else ''
        out.append(f'## {f} ({len(lines)} lines)' + (f' - {head}' if head else ''))
        if f.endswith('.js'):
            found = []
            for n, l in enumerate(lines, 1):
                m = NAME.match(l)
                name = m and next((x for x in m.groups() if x), None)
                if name and name not in SKIP:
                    found.append(f'{name}:{n}')
            if found:
                out.append(', '.join(found))
        out.append('')
    open(f'{g}/INDEX.md', 'w', encoding='utf-8').write('\n'.join(out))
    print(g, len('\n'.join(out)), 'chars')
