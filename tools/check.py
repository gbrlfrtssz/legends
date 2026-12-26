#!/usr/bin/env python3
"""Keeps the code tidy: tools/build.py stops when this finds something.
- every file of the Hub is in INDEX.md, and INDEX.md names no file that is gone
- no line of the Hub's code is longer than MAX characters"""

import os, re, subprocess

MAX = 120
CODE = ('.html', '.css', '.js', '.py', '.svg')


def problems(skip, written):
    """skip: folders with other projects or binaries. written: files that build.py writes, free to have long lines."""
    run = ['git', 'ls-files', '--cached', '--others', '--exclude-standard']
    listed = subprocess.check_output(run, text=True).split('\n')
    files = [f for f in listed if f and os.path.exists(f) and not f.startswith(tuple(skip))]
    index = open('INDEX.md', encoding='utf-8').read()
    found = [f'{f} is not in INDEX.md' for f in files if f'`{f}`' not in index and f != 'INDEX.md']
    for name in re.findall(r'`([\w./-]+\.(?:html|css|js|py|svg|json))`', index):
        if '/' in name and not os.path.exists(name):
            found.append(f'INDEX.md names {name}, which does not exist')
    for f in files:
        if f.endswith(CODE) and f not in written:
            for n, line in enumerate(open(f, encoding='utf-8'), 1):
                if len(line.rstrip('\n')) > MAX:
                    found.append(f'{f}:{n} has {len(line) - 1} characters, more than {MAX}')
    return found


def check(skip, written):
    found = problems(skip, written)
    if found:
        raise SystemExit('Fix before building:\n  ' + '\n  '.join(found))
