# shark: code map

Read this first, then open only the lines you need. `name:line`.
Files in `shared/` are copies: edit the root `shared/` of the legends repo and run `tools/shared.py`.

- Match rules: `js/sim.js` (Pole: `js/race.js`)
- Screens and flow: `js/ui.js`
- This game's ids, save names and button look: `js/game.js`
- Buttons: `shared/pads.js`, `shared/pads.css` (sizes and places in `css/style.css`)
- Saving: `shared/store.js`
- Look: `shared/base.css`, then `css/style.css`

## shared/base.css (61 lines) - The visual base of all six Legends games: page, buttons, cards, switches, pause and help windows

## css/style.css (405 lines)

## shared/pads.css (29 lines) - Touch buttons, the part that is the same in all six games

## js/game.js (9 lines) - What makes Shark Legends (footvolley) different for the shared files in shared

## js/data.js (173 lines) - Ten nations, five players each
FL.rng:4, SL.ATTRN:13, SL.ovr:14, SL.IDS:138, SL.NAT:139, SL.best:155, SL.STR:161, SL.BEACH:166

## js/sim.js (914 lines) - The match: futevolei rules, ball, four players and the computer
SL.Match:17, constructor:19, ev:70, rnd:73, W:76, U:79, team:82, mate:85, sk:88, st:93, mine:99, say:102, go:107, home:111, setup:114, fly:151, at:168, left:173, inC:176, jump:179, aim:185, serveHit:189, assign:233, v:259, receive:262, over_:326, defend:333, setBall:336, attack:407, strike:431, netted:502, floor:506, heatUp:527, target:536, point:539, step:612, serve:657, play:701, run:740, hint:867, rating:872, report:875, mvp:884, SL.simMatch:890, SL.quick:901

## js/comp.js (205 lines) - Competitions: the Beach Cup (two groups of five, semis, final) and the opens of the career (eight pairs, straight knockout)
mix:26, cup:50, open:60, table:71, day:96, skip:100, next:103, score:124, auto:130, play:147, finish:182, place:186

## js/pixel.js (89 lines) - Pixel drawing kit shared by the Legends games
hex:6, dk:8, pack:12, Px:13, constructor:14, clear:21, set:28, rect:38, disc:42, slide:49, outline:61, blit:77, canvas:81, FL.px:87

## js/audio.js (300 lines) - Whistles, hits and music are made with the Web Audio API
FL.sound:3, start:9, tone:37, burst:51, stadium:79, lay:88, crowd:131, fan:145, hush:196, F:202, tackle:204, bighit:208, kick:214, beat:218, firework:226, sad:230, champ:233, whistle:252, siren:255, try:259, music:270, levels:294

## js/art.js (849 lines) - Players, drawn in code
cl:131, step:134, gaitS:139, shufS:160, gaitB:179, shufB:206, dance:234, LK:274, K:275, limb:276, HX:297, vec:505, dim:509, foot:513, sideV:522, leg:564, side:634, backV:635, arm:679, leg:690, back:782, ball:783, tex:802, put:839

## js/view.js (1157 lines) - Beaches, cameras, crowd and closing scenes
poly:8, rect:14, line:18, disc:23, star:30, palm:79, dk0:107, post:296, ringer:304, lights:316, cl:331, tri:339, SL.View:360, constructor:361, size:372, start:380, P:405, ground:411, follow:479, burst:510, dust:528, react:531, felt:597, rise:608, verdict:611, stands:637, seats:661, marks:678, draw:713, trophy:830, q:833, play:848, drawScene:875, act:1028, SL.portrait:1072, SL.beachPic:1079, SL.camPic:1084, FL.sound.crowd:1111, FL.sound.crowd:1113

## js/moves.js (271 lines) - The ways to attack and pass (foot, chest, head, shoulder, thigh, volley) and the small differences in each
soft:113, base:199, SL.Moves:201, form:205, pick:226, take:240, apply:250

## js/life.js (856 lines) - Life on the beach: how players move from pose to pose, sand, footprints, net, ball, sea, palms, birds and people
fresh:12, awake:39, mv:55, fk:59, lob:65, why:90, lobAt:94, want:102, bodies:147, man:381, swoosh:394, puff:405, kick:425, grain:447, print:464, ground2:470, shakeNet:498, sag:501, net:506, netDraw:539, ball:561, squash:627, tickFx:630, scenery:644, alive:686, corner:767, vendor:795, vendDraw:813, lens:840

## shared/store.js (138 lines) - SHARED by the six games: edit shared/ in the legends repo, then run tools/shared.py
FL.store:4, K:5, ready:11, local:20, push:28, pull:61, save:86, load:99, wipe:106, FL.settings:119, load:120, save:130

## js/ui.js (878 lines) - Screens, controls, scoreboard and the game loop
$:3, write:31, fit:53, show:69, toast:78, drawDuo:96, quickDuo:128, rival:145, beaches:160, seg:172, apply:201, now:209, settings:214, live:222, opts:229, rgb:268, kits:274, start:279, help:312, banner:331, msg:343, near:352, drama:355, event:358, hud:404, finale:457, unscene:468, end:475, quickGo:522, held:549, read:554, loop:635, on:722, ask:766, mv:801, up:830, pad:839

## js/modes.js (611 lines) - Beach Cup and Player Career
$:3, bar:21, pair:25, best:34, groups:42, bracket:59, scorers:76, half:79, last:84, done:95, beachOf:101, ending:104, text:121, saveCup:132, cupNew:133, cupDuo:142, cupDraw:161, back:199, cupPlay:203, saveCar:223, drift:232, news:244, event:248, newP:271, grab:272, pv:280, carNew:284, create:316, mates:342, mateDuo:347, carDraw:364, carPlay:428, nextEv:461, SL.modes:497, open:498, tap:515, cup:603, car:606

## js/menu.js (113 lines) - The main menu: scales the scene to the screen, moves the choice with a finger, a mouse or the arrow keys,
size:19, move:37, pick:38, launch:44

## shared/pads.js (235 lines) - SHARED by the six games: edit shared/ in the legends repo, then run tools/shared.py
f1:84, word:126, isMain:137, paint:138, later:176

## shared/app.js (20 lines) - SHARED by the six games: edit shared/ in the legends repo, then run tools/shared.py
