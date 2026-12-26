#!/usr/bin/env python3
"""Copies shared/ into each game: every file that the game's index.html loads from shared/.
Run after editing shared/, then publish the artifacts of the games it lists. With --check it only reports."""
import filecmp, glob, os, re, shutil, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
changed = []
for page in sorted(glob.glob('*/index.html')):
    g = os.path.dirname(page)
    for f in re.findall(r'(?:src|href)="shared/([\w.-]+)"', open(page, encoding='utf-8').read()):
        src, dst = 'shared/' + f, f'{g}/shared/{f}'
        if os.path.exists(dst) and filecmp.cmp(src, dst, shallow=False):
            continue
        changed.append(dst)
        if '--check' not in sys.argv:
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            shutil.copyfile(src, dst)
print('\n'.join(changed) or 'all games match shared/')
