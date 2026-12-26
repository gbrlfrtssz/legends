# Legends

Offline version of the Legends arcade games: https://gbrlfrtssz.github.io/legends/

**[INDEX.md](INDEX.md) says which file to open for each kind of change.**

Each folder (`footy`, `speccy`, `spike`, `pole`, `hoop`, `shark`) is a copy of that game's Claude artifact.
## Where to change things

- Start with `<game>/INDEX.md`: files and the line of each function.
- `shared/` holds the buttons, the saving and the visual base of all games. Edit it there, run `python3 tools/shared.py`, then publish the games it lists.
- `<game>/js/game.js` holds what differs per game: save names and button look. Never change the save names.
- After changing code, run `python3 tools/index.py`.

**Every time a game changes, this copy must change too:**

1. List the artifact's files with their SHA-256 and run `python3 tools/place.py check <game> path=sha ...` to see what changed.
2. Download those files and run the same line with `place` and `--from <folder>`.
3. Run `python3 tools/build.py`. It puts the local fonts and offline parts back and gives `sw.js` a new version.
4. Commit and push to `main`. Phones pick it up the next time the app opens with internet.

New game: add its folder, `img/<id>.png` (844x390), `img/<id>-icon.png` and an entry in `js/games.js`, then the steps above.
Fan-made, not affiliated with any league, team or player. Crowd sounds: see `sfx/CREDITS.md` in each game.
