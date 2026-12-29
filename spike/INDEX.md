# spike: code map

Read this first, then open only the lines you need. `name:line`.
Files in `shared/` are copies: edit the root `shared/` of the legends repo and run `tools/shared.py`.

- Match rules: `js/sim.js` (Pole: `js/race.js`)
- Screens and flow: `js/ui.js`
- This game's ids, save names and button look: `js/game.js`
- Buttons: `shared/pads.js`, `shared/pads.css` (sizes and places in `css/style.css`)
- Saving: `shared/store.js`
- Look: `shared/base.css`, then `css/style.css`

## shared/base.css (61 lines) - The visual base of all six Legends games: page, buttons, cards, switches, pause and help windows

## css/style.css (453 lines)

## shared/pads.css (29 lines) - Touch buttons, the part that is the same in all six games

## js/game.js (9 lines) - What makes Spike Legends (volleyball) different for the shared files in shared

## js/data.js (517 lines) - Nations, pools and squads for the 2027 World Cups
FL.rng:4, SL.NAT:13, SL.POOLS:61, SL.CITY:69, SL.STR:144, SL.ATTR:321, SL.ATTRN:322, SL.POSN:337, SL.ovr:338, hash:339, SL.make:344, SL.PX:436, SL.tall:437, SL.look:438, SL.team:448, SL.SLOTS:487, SL.best:488, SL.rate:505, SL.hash:515

## js/sim.js (1163 lines) - The match: rules, ball, players and the computer
SL.LV:24, SL.Match:25, constructor:27, ev:86, rnd:89, zone:92, front:95, W:99, U:102, team:105, sk:108, st:113, mine:119, lockP:122, say:127, go:131, spot:135, setup:148, fly:198, at:205, left:210, inC:213, jump:216, serveHit:222, assign:277, receive:321, options:412, defend:430, setBall:433, attack:528, floor:670, heatUp:700, point:709, target:808, step:813, serve:858, play:921, run:1003, hint:1107, rating:1117, report:1120, mvp:1130, SL.simMatch:1137, SL.quick:1147

## js/comp.js (220 lines) - Competitions: pools, tables and knockouts
table:39, next:69, score:90, auto:96, play:115, knock:153, finish:195, place:199

## shared/pixel.js (1096 lines) - SHARED by Spike and Hoop: edit shared/ in the legends repo, then run tools/shared.py
hex:7, dk:9, Px:13, constructor:14, set:19, rect:24, disc:27, line:32, outline:39, blit:60, mix:698, dip:714, tall:736, drawPlayer:740, arm:749, leg:755, bl:765, FL.kitRGB:828, canvas:829, FL.playerSheet:835, FL.px:846, FL.crowdTex:847, FL.ballTex:853, FL.CAM:867, crowd:871, boards:894, num:919, FL.ground:935, P2:952, quad:955, seg:976, FL.postsTex:1017, FL.kickView:1061

## js/audio.js (304 lines) - Whistles, hits and music are made with the Web Audio API
FL.sound:3, start:9, tone:37, burst:51, stadium:79, lay:88, crowd:131, fan:145, hush:196, F:202, tackle:204, bighit:208, kick:214, beat:218, dribble:226, firework:230, sad:234, champ:237, whistle:256, siren:259, try:263, music:274, levels:298

## js/art.js (2002 lines) - Volleyball drawings on top of the Footy Legends pixel kit
hx:10, K:13, off:760, side:761, arm:769, leg:778, back:822, arm:830, leg:838, lum:863, kr:908, spr:932, poly:942, bline:949, oval:954, ring:961, tri:973, star:984, post:999, grain:1010, SL.View:1027, constructor:1028, size:1040, start:1048, P:1080, ground:1086, follow:1132, net:1174, burst:1230, dust:1248, react:1262, felt:1325, rise:1337, verdict:1340, stands:1368, seats:1394, draw:1408, man:1528, ball:1570, marks:1589, cl:1636, trophy:1640, q:1643, SL.View.prototype.play:1661, SL.View.prototype.drawScene:1688, man:1747, shade:1766, block:1783, SL.K:1926, SL.portrait:1928, SL.six:1937, SL.camPic:1976, FL.sound.crowd:1996, FL.sound.crowd:1998

## js/show.js (1440 lines) - Everything that makes the match feel alive: net, ball, moods, people around the court, big moments
rows:427, tw:440, text:441, put:444, SL.K.text:473, flagAt:474, edge:571, runs:709

## shared/store.js (138 lines) - SHARED by the six games: edit shared/ in the legends repo, then run tools/shared.py
FL.store:4, K:5, ready:11, local:20, push:28, pull:61, save:86, load:99, wipe:106, FL.settings:119, load:120, save:130

## js/ui.js (979 lines) - Screens, controls, HUD and the game loop
$:3, write:36, flag:41, fit:60, show:77, toast:87, line:94, jersey:106, arrow:113, order:116, teams:119, rules:150, cycle:151, drawLu:169, tapLu:197, apply:244, inPlay:253, fits:254, settings:258, live:266, steps:273, opts:279, rgb:316, kitsFor:322, start:327, help:369, banner:387, msg:399, event:408, callable:464, hud:466, finale:522, unscene:537, end:547, quickGo:588, clear:594, read:626, opened:666, loop:728, on:804, ask:871, mv:906, up:935, pad:944

## js/modes.js (681 lines) - World Cup and Player Career
$:3, bar:18, big:24, paint:26, pools:34, bracket:43, scorers:65, half:68, last:73, natGrid:85, done:87, saveCup:92, cupNew:93, cupStart:103, cupDraw:111, drift:152, ending:162, cupPlay:185, saveCar:209, rnd:211, newP:220, rank:221, calendar:223, pots:230, event:235, squad:271, role:287, cost:300, news:301, carNew:305, pv:331, grab:343, create:351, carDraw:390, carPlay:459, nextEv:510, SL.modes:550, open:551, tap:575, cup:672, car:675

## js/menu.js (131 lines) - The main menu: scales the scene to the screen, moves the choice with a finger, a mouse or the arrow keys,
size:19, move:33, pick:56, launch:62

## shared/pads.js (235 lines) - SHARED by the six games: edit shared/ in the legends repo, then run tools/shared.py
f1:84, word:126, isMain:137, paint:138, later:176

## shared/app.js (20 lines) - SHARED by the six games: edit shared/ in the legends repo, then run tools/shared.py
