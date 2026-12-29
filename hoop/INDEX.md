# hoop: code map

Read this first, then open only the lines you need. `name:line`.
Files in `shared/` are copies: edit the root `shared/` of the legends repo and run `tools/shared.py`.

- Match rules: `js/sim.js` (Pole: `js/race.js`)
- Screens and flow: `js/ui.js`
- This game's ids, save names and button look: `js/game.js`
- Buttons: `shared/pads.js`, `shared/pads.css` (sizes and places in `css/style.css`)
- Saving: `shared/store.js`
- Look: `shared/base.css`, then `css/style.css`

## shared/base.css (61 lines) - The visual base of all six Legends games: page, buttons, cards, switches, pause and help windows

## css/style.css (526 lines)

## shared/pads.css (29 lines) - Touch buttons, the part that is the same in all six games

## js/game.js (9 lines) - What makes Hoop Legends (NBA) different for the shared files in shared

## js/data.js (361 lines) - The 30 teams and their players
FL.rng:5, HL.TEAMS:177, HL.IDS:178, HL.ATTR:187, HL.ATTRN:188, HL.POSN:200, HL.POSS:201, lim:217, HL.ovr:218, hash:219, HL.make:224, HL.bulk:265, HL.SIG:267, HL.team:289, HL.best:325, HL.rate:342, HL.STR:353

## js/sim.js (1812 lines) - The match: rules, ball, players and the computer
HL.COURT:30, HL.TOP:31, HL.dunkPose:33, HL.Match:57, constructor:59, ev:130, rnd:133, team:136, W:139, U:142, hd:145, st:148, sk:152, lockP:155, me:158, mine:161, say:164, is3:168, near:172, jump:185, tip:191, give:216, dead:245, contest:265, pct:287, win:297, shoot:308, finish:335, release:359, blocked:392, fly:411, arm:439, arrive:450, score:486, heatUp:539, loose:548, land:567, lane:574, aim:586, aimLong:610, pass:646, at:690, open:695, tire:706, steal:711, mom:739, shove:743, cross:769, step:793, doTip:838, period:890, spill:917, party:931, five:962, nextQ:980, doDead:1008, brain:1052, ev1:1278, handler:1281, air:1361, move:1375, acting:1480, ball:1595, ctlTo:1745, hint:1748, hint2:1759, rating:1767, report:1770, mvp:1780, HL.simMatch:1786, HL.quick:1798, HL.BASE:1810

## js/comp.js (217 lines) - The season and the playoffs
make:8, next:54, add:78, auto:86, put:100, play:114, seed:148, adv:172, finish:191, place:195, top:204

## shared/pixel.js (1096 lines) - SHARED by Spike and Hoop: edit shared/ in the legends repo, then run tools/shared.py
hex:7, dk:9, Px:13, constructor:14, set:19, rect:24, disc:27, line:32, outline:39, blit:60, mix:698, dip:714, tall:736, drawPlayer:740, arm:749, leg:755, bl:765, FL.kitRGB:828, canvas:829, FL.playerSheet:835, FL.px:846, FL.crowdTex:847, FL.ballTex:853, FL.CAM:867, crowd:871, boards:894, num:919, FL.ground:935, P2:952, quad:955, seg:976, FL.postsTex:1017, FL.kickView:1061

## js/venues.js (350 lines) - The 30 arenas: name | wood | key | apron | inside the arc | pattern | title banners | how dark the stands are | banner colour
HL.VENUE:34, fruit:101, lobster:107, bird:115, fox:122, cloud:131, robot:142, helmet:151, gator:157, cheese:167, cat:173, rabbit:183, raccoon:193, star:202, yeti:210, seal:217, shark:226, moose:233, cactus:244, beaver:251, HL.mascot:263, HL.MW:347, HL.MH:348

## js/audio.js (351 lines) - Whistles, hits and music are made with the Web Audio API
FL.sound:3, start:9, tone:37, burst:51, stadium:79, lay:88, crowd:131, fan:145, hush:196, F:202, bounce:204, swish:208, rim:212, dunk:218, tackle:224, bighit:228, kick:234, beat:238, tick:246, heart:250, chant:254, glass:268, whoosh:273, firework:277, sad:281, champ:284, whistle:303, siren:306, try:310, music:321, levels:345

## js/art.js (2803 lines) - The court, the players and the show, on top of the Footy Legends pixel kit
kr:12, off:1428, hairTop:1430, side:1440, arm:1448, leg:1456, back:1505, arm:1513, leg:1522, lk:1599, spr:1600, poly:1634, bline:1641, oval:1650, ring:1657, tri:1669, star:1680, floor:1712, q:1713, arc:1742, HL.View:1802, constructor:1803, size:1814, start:1824, sd:1854, P:1857, build:1864, seats:1912, banners:1925, burst:1944, dust:1963, word:1977, react:1981, mascot:2122, crowdUp:2127, verdict:2130, stands:2149, follow:2167, effects:2198, flame:2225, under:2240, marks:2272, drawMascot:2322, putMascot:2366, showNow:2376, HL.View.prototype.play:2472, HL.View.prototype.drawScene:2496, man:2558, HL.gfx:2680, HL.portrait:2711, HL.raw:2719, HL.five:2721, HL.drawMascot:2770, HL.camPic:2776, FL.sound.crowd:2797, FL.sound.crowd:2799

## js/show.js (1257 lines) - The live show around the game: net and rim that move, benches, referees, big screens, cameras, replays
txt:8, person:21, HL.dunkName:23, mk:78, half:205, P:219, near:943

## shared/store.js (138 lines) - SHARED by the six games: edit shared/ in the legends repo, then run tools/shared.py
FL.store:4, K:5, ready:11, local:20, push:28, pull:61, save:86, load:99, wipe:106, FL.settings:119, load:120, save:130

## js/ui.js (1045 lines) - Screens, controls, HUD and the game loop
$:3, write:36, rgb:41, flag:47, fit:66, show:83, toast:92, line:99, jersey:111, arrow:118, order:121, teams:126, cycle:160, drawLu:184, tapLu:214, apply:260, inPlay:269, settings:271, live:279, opts:284, kitsFor:321, start:326, mode:369, help:374, banner:392, msg:408, event:417, hud:496, finale:557, unscene:571, box:578, end:588, quickGo:618, mine:629, clear:638, read:659, chip:716, go:752, loop:786, on:862, ask:923, mv:958, up:992, pad:1003

## js/modes.js (656 lines) - Season and Player Career
$:3, bar:20, big:27, paint:29, rec:35, tables:36, bracket:52, scorers:70, half:73, last:78, grid:86, done:89, drift:95, ending:104, go:113, nextInfo:127, saveSea:138, seaNew:139, seaStart:150, seaDraw:157, seaPlay:198, saveCar:216, newP:222, squad:224, role:230, cost:242, grab:243, carNew:251, season:289, create:292, carDraw:335, carPlay:408, nextYear:455, offers:503, sign:523, HL.modes:537, open:538, tap:555, sea:648, car:651

## js/menu.js (123 lines) - The main menu: scales the scene to the screen, moves the choice with a finger, a mouse or the arrow keys,
size:19, move:30, pick:40, launch:46

## shared/pads.js (235 lines) - SHARED by the six games: edit shared/ in the legends repo, then run tools/shared.py
f1:84, word:126, isMain:137, paint:138, later:176

## shared/app.js (20 lines) - SHARED by the six games: edit shared/ in the legends repo, then run tools/shared.py
