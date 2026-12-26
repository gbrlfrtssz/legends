# pole: code map

Read this first, then open only the lines you need. `name:line`.
Files in `shared/` are copies: edit the root `shared/` of the legends repo and run `tools/shared.py`.

- Match rules: `js/sim.js` (Pole: `js/race.js`)
- Screens and flow: `js/ui.js`
- This game's ids, save names and button look: `js/game.js`
- Buttons: `shared/pads.js`, `shared/pads.css` (sizes and places in `css/style.css`)
- Saving: `shared/store.js`
- Look: `shared/base.css`, then `css/style.css`

## shared/base.css (61 lines) - The visual base of all six Legends games: page, buttons, cards, switches, pause and help windows

## css/style.css (331 lines)

## shared/pads.css (29 lines) - Touch buttons, the part that is the same in all six games

## js/game.js (9 lines) - What makes Pole Legends (Formula 1) different for the shared files in shared

## js/data.js (904 lines) - Teams, drivers, tyres and the 24 tracks
PL.TEAMS:4, PL.TYRES:148, PL.PTS:155, PL.SPR:156, PL.TRACKS:157

## js/track.js (227 lines) - Turns a circuit outline into a race track: 5 m segments with position, heading, bend, hill, racing line and a speed guide
PL.DS:9, PL.HW:10, PL.rng:11, resample:18, blur:40, PL.track:52, bend:83, ok:103, stand:150, PL.acc:225

## js/race.js (626 lines) - The race: 22 cars, tyres, battery, weather, pit stops, start and result
PL.LV:19, PL.rate:22, PL.mine:24, PL.Race:34, constructor:35, pickT:98, ev:101, grip:104, seg:116, step:119, grid0:165, pitStep:187, enterPit:236, drive:260, request:369, throttle:375, near:384, gap:396, ai:414, move:483, wantPit:544, contact:555, result:602, PL.simTime:620

## js/incidents.js (153 lines) - What goes wrong in a race: contact damage, spins, engine failures, yellow flags and the safety car

## js/sprites.js (733 lines) - Pixel art drawn by code at the size needed, then kept
rgb:7, make:24, poly:30, disc:54, outline:65, col:93, rear:95, top:237, wheel:357, side:364, person:540, tree:618, noise:674, stand:678, house:701, PL.art:731

## js/view.js (1581 lines) - Draws the race
u32:20, fitW:28, mips:37, PL.View:54, constructor:55, size:62, pose:77, start:87, panorama:156, bump:255, draw:258, prep:285, rain:334, behind:352, carB:519, quad:588, sides:617, gantry:739, above:768, tileAt:1026, tile:1033, pit:1142, podium:1211, fireworks:1313, nightSky:1341, crowd:1353, man:1363, movie:1367, cup:1556, confetti:1572

## js/fx.js (596 lines) - Everything that moves around the cars: smoke, sparks, spray, tyre marks, flags, marshals, fireworks, clouds, lightning, the safety

## js/tv.js (398 lines) - The TV side of the race: opening shot, team radio, flags, sector times and the replay of your best pass
$:3, face:25, say:75, flag:85, watch:217, grab:304

## js/audio.js (449 lines) - Sound made with the Web Audio API: no files to load
FL.sound:3, start:11, tone:54, burst:68, crowd:83, fan:88, layer:94, F:124, tackle:126, bighit:130, kick:136, beat:140, whistle:148, siren:151, try:155, boom:161, wall:168, gun:174, radio:178, thunder:183, crash:187, music:198, v6:217, rnd:227, loopS:295, build:306, engine:363, ctx:430, rpm:433, gear:436, levels:443

## shared/store.js (138 lines) - SHARED by the six games: edit shared/ in the legends repo, then run tools/shared.py
FL.store:4, K:5, ready:11, local:20, push:28, pull:61, save:86, load:99, wipe:106, FL.settings:119, load:120, save:130

## js/ui.js (1335 lines) - Screens, controls, HUD and the game loop
$:3, write:46, fmt:64, fit:69, show:87, toast:99, arrow:106, helmet:109, trackSvg:116, carPic:124, teams:131, fitText:162, tyreIc:166, lapsLife:171, setTy:172, setup:184, pick:197, apply:239, demoRace:249, tvOpt:275, PL.tv.on:276, PL.tv.radio:277, backToRace:282, opts:301, entry:352, field:357, quick:360, start:371, introEnd:426, mapInit:437, help:472, banner:493, msg:505, P:513, event:515, finish:615, next:634, rows:673, filmEnd:700, end:709, li:734, dots:754, hud:775, clear:901, read:908, pitTap:948, sound:1040, loop:1072, on:1177, ask:1213, pad:1241, su:1299, zu:1325

## js/modes.js (529 lines) - Championship and Driver Career
$:3, save:24, roster:31, season:35, me:51, ent:56, laps:57, rank:64, target:70, lineup:79, setGrid:89, goQ:95, goR:113, simR:136, settle:147, back:175, filmNow:180, draw:198, table:211, scrDrv:213, scrTms:221, scrCal:235, scrNext:245, over:276, sign:316, scrMe:339, newGp:349, newCar:363, begin:387, PL.modes:421, open:422, tap:441, S:524

## shared/pads.js (235 lines) - SHARED by the six games: edit shared/ in the legends repo, then run tools/shared.py
f1:84, word:126, isMain:137, paint:138, later:176

## shared/app.js (20 lines) - SHARED by the six games: edit shared/ in the legends repo, then run tools/shared.py
