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

## css/style.css (525 lines)

## shared/pads.css (29 lines) - Touch buttons, the part that is the same in all six games

## js/game.js (9 lines) - What makes Hoop Legends (NBA) different for the shared files in shared

## js/data.js (361 lines) - The 30 teams and their players
FL.rng:5, HL.TEAMS:177, HL.IDS:178, HL.ATTR:187, HL.ATTRN:188, HL.POSN:200, HL.POSS:201, lim:217, HL.ovr:218, hash:219, HL.make:224, HL.bulk:265, HL.SIG:267, HL.team:289, HL.best:325, HL.rate:342, HL.STR:353

## js/sim.js (1799 lines) - The match: rules, ball, players and the computer
HL.COURT:23, HL.TOP:24, HL.dunkPose:26, HL.Match:50, constructor:52, ev:117, rnd:120, team:123, W:126, U:129, hd:132, st:135, sk:139, lockP:142, me:145, mine:148, say:151, is3:155, near:159, jump:172, tip:178, give:203, dead:232, contest:252, pct:274, win:284, shoot:295, finish:322, release:346, blocked:379, fly:398, arm:426, arrive:437, score:473, heatUp:526, loose:535, land:554, lane:561, aim:573, aimLong:597, pass:633, at:677, open:682, tire:693, steal:698, mom:726, shove:730, cross:756, step:780, doTip:825, period:877, spill:904, party:918, five:949, nextQ:967, doDead:995, brain:1039, ev1:1265, handler:1268, air:1348, move:1362, acting:1467, ball:1582, ctlTo:1732, hint:1735, hint2:1746, rating:1754, report:1757, mvp:1767, HL.simMatch:1773, HL.quick:1785, HL.BASE:1797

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

## js/ui.js (1040 lines) - Screens, controls, HUD and the game loop
$:3, write:36, rgb:41, flag:47, fit:66, show:83, toast:92, line:99, jersey:111, arrow:118, order:121, teams:126, cycle:160, drawLu:184, tapLu:214, apply:260, inPlay:269, settings:271, live:279, opts:284, kitsFor:321, start:326, mode:369, help:374, banner:392, msg:408, event:417, hud:496, finale:557, unscene:571, box:578, end:588, quickGo:615, mine:626, clear:635, read:656, chip:713, go:749, loop:783, on:859, ask:920, mv:955, up:989, pad:1000

## js/modes.js (656 lines) - Season and Player Career
$:3, bar:20, big:27, paint:29, rec:35, tables:36, bracket:52, scorers:70, half:73, last:78, grid:86, done:89, drift:95, ending:104, go:113, nextInfo:127, saveSea:138, seaNew:139, seaStart:150, seaDraw:157, seaPlay:198, saveCar:216, newP:222, squad:224, role:230, cost:242, grab:243, carNew:251, season:289, create:292, carDraw:335, carPlay:408, nextYear:455, offers:503, sign:523, HL.modes:537, open:538, tap:555, sea:648, car:651

## js/menu.js (123 lines) - The main menu: scales the scene to the screen, moves the choice with a finger, a mouse or the arrow keys,
size:19, move:30, pick:40, launch:46

## shared/pads.js (235 lines) - SHARED by the six games: edit shared/ in the legends repo, then run tools/shared.py
f1:84, word:126, isMain:137, paint:138, later:176

## shared/app.js (20 lines) - SHARED by the six games: edit shared/ in the legends repo, then run tools/shared.py
