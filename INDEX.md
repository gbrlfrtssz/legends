# Index of the Legends Hub

Open only the file of the row you need. `tools/build.py` stops if a file is missing here or a line has more than 120 characters.

## To change something

| What | Open |
| --- | --- |
| A game's name, text, card colour or link; add a game | `js/games.js` |
| Buttons: PLAY on the cards, HUB inside the games | `css/buttons.css` |
| Colours, fonts, base sizes | `css/base.css` |
| Header, row of icons, cards, layout on a phone or computer | `css/hub.css` |
| HTML of a card | `js/hub.js` |
| Title, description and app tags of the offline Hub | `index.html` |
| Offline status text, the HUB button's link | `offline.js` |
| How the offline copy is saved and served | `tools/sw.template.js` |
| Opening the installed apps on Windows | `hubs/launch.js` |

Pictures: `img/<id>.png` (844x390, the card) and `img/<id>-icon.png` (the row at the top).

## The three Hubs

They share `css/`, `js/` and `img/`. Only the page is different:

| Hub | Page | Also uses |
| --- | --- | --- |
| Offline, https://gbrlfrtssz.github.io/legends/ | `index.html` | `offline.js`, `sw.js`, `manifest.webmanifest` |
| Legends Hub, in Claude | `hubs/claude.html` | `hubs/app.js` |
| Legends Hub PC, in Claude | `hubs/pc.html` | `hubs/app.js`, `hubs/launch.js` |

In Claude the page is `index.html` and the two scripts are in `js/`. This repository is the source of all three:
after a change to `css/`, `js/`, `img/` or `hubs/`, update both artifacts with the same files.

## The games

`footy/`, `speccy/`, `spike/`, `pole/`, `hoop/` and `shark/` are copies of the artifacts. Never edit them here: see `README.md`.

## Shared game code

`shared/` holds the buttons, saving and visual base of all games. Edit it there and run `tools/shared.py`.
Each game has its own map, `<game>/INDEX.md`, written by `tools/index.py`.

## Tools

| File | What it does |
| --- | --- |
| `tools/build.py` | Writes `fonts/f.css` and `sw.js`, prepares each game's page. Run after any change |
| `tools/shared.py` | Copies `shared/` into each game; `--check` only reports |
| `tools/index.py` | Writes each `<game>/INDEX.md` |
| `tools/check.py` | The check of this index and of long lines |
| `tools/place.py` | Copies a changed game from its artifact, checked by hash |
| `tools/source.json` | Hashes of the games' original files, written by `tools/place.py` |

Icons: `icon.png` and `icon-app.png` (the one on the phone's home screen).
