#!/usr/bin/env python3
"""Copies a game's artifact files into its folder, checked by SHA-256.
  python3 tools/place.py check footy js/ui.js=dcf90a73 css/style.css=3303b64d ...   prints the paths that changed
  python3 tools/place.py place footy js/ui.js=dcf90a73 ... --from DIR [DIR ...]
      copies the changed files found in DIR by hash
Give every file that the artifact lists (at least 8 characters of each sha256);
files that are no longer listed are removed.
tools/source.json remembers the hashes of the originals, since build.py changes each index.html. thumb.png is skipped.
"""

import glob, hashlib, json, os, shutil, sys

root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SRC = os.path.join(root, 'tools/source.json')
mode, game, rest = sys.argv[1], sys.argv[2], sys.argv[3:]
assert mode in ('check', 'place') and game.isalnum()
dirs = rest[rest.index('--from') + 1 :] if '--from' in rest else []
rest = rest[: rest.index('--from')] if '--from' in rest else rest
want = {p: h for p, h in (a.rsplit('=', 1) for a in rest) if p != 'thumb.png'}
assert 'index.html' in want and all(
    len(h) >= 8 and not p.startswith('/') and '..' not in p for p, h in want.items()
), 'give every file, index.html too'
src = json.load(open(SRC)) if os.path.exists(SRC) else {}
old = src.get(game, {})
changed = [
    p
    for p, h in want.items()
    if not (old.get(p, '-').startswith(h) and os.path.exists(os.path.join(root, game, p)))
]
gone = [p for p in old if p not in want]
print('changed:', ' '.join(changed) or 'none', '| removed:', ' '.join(gone) or 'none')
if mode == 'check':
    sys.exit()
have = {}
for d in dirs:
    for f in glob.glob(d + '/**', recursive=True):
        if os.path.isfile(f):
            have[hashlib.sha256(open(f, 'rb').read()).hexdigest()] = f
found = {p: next((h for h in have if h.startswith(want[p])), None) for p in changed}
miss = [p for p in changed if not found[p]]
if miss:
    sys.exit('not found, nothing copied: ' + ' '.join(miss))
new = {p: old[p] for p in want if p not in changed}
for p in changed:
    d = os.path.join(root, game, p)
    os.makedirs(os.path.dirname(d), exist_ok=True)
    shutil.copyfile(have[found[p]], d)
    new[p] = found[p]
for p in gone:
    if os.path.exists(os.path.join(root, game, p)):
        os.remove(os.path.join(root, game, p))
src[game] = dict(sorted(new.items()))
json.dump(src, open(SRC, 'w'), indent=1, sort_keys=True)
print('copied', len(changed), 'files. Now run tools/build.py')
