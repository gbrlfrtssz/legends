# speccy: code map

Read this first, then open only the lines you need. `name:line`.
Files in `shared/` are copies: edit the root `shared/` of the legends repo and run `tools/shared.py`.

- Match rules: `js/sim.js` (Pole: `js/race.js`)
- Screens and flow: `js/ui.js`
- This game's ids, save names and button look: `js/game.js`
- Buttons: `shared/pads.js`, `shared/pads.css` (sizes and places in `css/style.css`)
- Saving: `shared/store.js`
- Look: `shared/base.css`, then `css/style.css`

## shared/base.css (61 lines) - The visual base of all six Legends games: page, buttons, cards, switches, pause and help windows

## css/style.css (497 lines)

## shared/pads.css (29 lines) - Touch buttons, the part that is the same in all six games

## js/screens.js (402 lines) - The markup of every screen

## js/game.js (9 lines) - What makes Speccy Legends (AFL) different for the shared files in shared

## js/data.js (262 lines) - Clubs and 2027 line-ups
FL.CM:6, FL.POS_NAME:47, FL.SLOTS:48, FL.CLUBS:50, FL.DATA_NOTE:234, FL.MOVES28:235, FL.PNG:237

## js/ratings.js (112 lines) - Attributes and OVR
FL.hash:3, FL.rng:11, FL.ATTR:21, FL.SHAPE:23, FL.WEIGHT:31, FL.ovr:39, FL.HEIGHT:48, FL.makePlayer:49, FL.readSquad:76, FL.teams:86, FL.squads28:88, FL.DEFAULT9:94, FL.avg:95, FL.teamStats:96

## js/looks.js (49 lines) - What some players look like: skin (0 light, 4 tan, 1 medium, 2 brown, 3 dark), hair (0 dark brown, 1 black, 2 blond, 3 light brown
FL.LOOKS:4, FL.realLook:25

## js/people.js (49 lines) - State of Origin sides, personalities and the names used for made-up juniors
FL.ORIGIN:3, FL.ORIGIN_YEARS:27, FL.TRAITS:32, FL.NAMES:38

## shared/store.js (138 lines) - SHARED by the six games: edit shared/ in the legends repo, then run tools/shared.py
FL.store:4, K:5, ready:11, local:20, push:28, pull:61, save:86, load:99, wipe:106, FL.settings:119, load:120, save:130

## js/save.js (38 lines) - Settings and records, kept in this browser only
FL.save:3

## js/league.js (1117 lines) - The league behind both careers: contracts, transfers, calendar, ladder, finals, Origin and ageing
FL.league:4, rnd:24, pick:30, last:55, val:81, news:126, zero:189, gen:194, season:221, pois:254, zs:266, st:276, credit:312, table:325, setFinals:363, step:419, vote:447, finalsNext:466, W:467, group:544, id:550, confirmed:562, chiefs:590, add:593, chiefsCap:635, rep:677, move:703, freeNum:712, best:750, need:757, replace:764, quiet:781, market:803, fill:896

## js/sim.js (2035 lines) - Match engine: Australian rules, movement and AI
cl:13, half:44, inY:45, out:49, Match:51, dir:142, fx:145, wx:148, team:151, ev:154, tally:157, tight:160, att:163, near:171, room:184, goalDist:189, angle:192, form:195, boost:200, wait:209, speed:214, take:224, mine:227, give:230, pick:259, dead:268, centre:278, ballUp:314, ruck:327, ruckStep:360, hold:437, free:450, kickIn:478, ended:498, mates:529, longMate:548, disposal:565, pass:570, range:594, target:598, flight:629, arc:632, kickTo:637, passKick:681, landing:692, contest:700, tryCatch:734, drop:744, mark:800, afterMark:840, spill:847, canShoot:873, chance:877, goalAim:886, snap:914, aiSnap:927, setShot:934, drift:975, convStep:978, goal:1029, behind:1051, special:1062, tackle:1078, made:1107, wrapStep:1159, foulRisk:1215, sub:1218, report:1234, step:1241, bell:1292, markStep:1308, playOn:1332, move:1344, ballStep:1422, contact:1586, evade:1598, aiming:1605, user:1630, think:1716, around:1873, shape:1895, carrier:1935, best:2023, zero:2027, FL.points:2029, FL.zero:2030, FL.gbp:2031, FL.Match:2032, FL.FIELD:2033

## js/sprites.js (1472 lines) - Pixel art, all drawn in code: players, ball, crowd, grounds
hex:7, dk:9, Px:13, constructor:14, set:19, rect:24, disc:27, line:32, outline:39, stain:60, blit:68, mix:979, dip:995, tall:1020, FL.SHEET:1024, drawPlayer:1025, arm:1034, leg:1041, bl:1051, FL.kitRGB:1183, canvas:1184, FL.playerSheet:1190, FL.sheetJob:1202, FL.poseTex:1221, FL.px:1230, FL.ballTex:1231, FL.CAM:1246, crowd:1250, boards:1273, FL.ground:1291, ring:1314, quad:1351, FL.postTex:1418, FL.kickView:1434, FL.kickPost:1457

## js/venues.js (463 lines) - Grounds, loosely modelled on the real ones: seat colours, tiers, roof shape, grass bank, what you see behind, mowing and light
FL.VENUES:5, FL.GROUND_OF:123, FL.venue:144, shade:156, FL.skyOf:160, view:162, ridge:177, roof:233, FL.bank:325, FL.standArt:363, FL.crowdCols:369, FL.crowdTex:370, FL.lightOn:377, FL.postcard:383

## js/audio.js (317 lines) - Whistles, hits and music are made with the Web Audio API
FL.sound:3, start:9, tone:28, burst:42, stadium:68, lay:77, crowd:119, fan:130, rain:180, F:201, tackle:203, bighit:207, kick:213, beat:217, post:224, bounce:228, honk:233, squawk:236, flame:240, firework:245, sad:249, champ:252, whistle:271, siren:274, try:278, music:289, levels:311

## js/input.js (127 lines) - Touch stick and buttons, plus keyboard for a computer
FL.input:3, press:28, read:41, clear:57

## js/view.js (853 lines) - Draws a match with Phaser
FL.View:4, constructor:5, size:39, res:43, create:55, tex:79, start:85, umpires:114, kickBg:129, camera:135, V:164, frame:167, addFx:228, events:231, update:339, draw:355, ringOn:642, drawUmps:672, drawFx:722, tri:758, conv:764, at:811

## js/crowd.js (187 lines) - The crowd: home and away fans react on their own, get up for a runner in space, and take photos
calm:23

## js/flames.js (178 lines) - Flame jets behind the goals, fired when the home side scores
mk:8, FL.flameSheet:15, box:71, glow:85, at:104

## js/extras.js (1064 lines) - Life around the match: marks on the grass, rain, long shadows, gulls, benches, runners, big flags, dirty kits, celebrations and th
inside:12, scar:16, paint:70, cell:77, sum:91, dugout:156, cooler:172, at:505, o:957

## js/front.js (659 lines) - Players seen from the front and the back, for the scenes after a match
mir:476, f:477, drawV:489, arm:499, leg:506, bl:516, sheet:646, FL.behindSheet:657

## js/scene.js (443 lines) - Little pixel-art scenes after a match: win, loss, draw, a title and a lost final
make:13, cup:22, b:23, shield:47, row:48, play:59, load:92, put:95, cols:108, shots:111, burst:125, ground:153, beams:167, hop:183, frame:185, live:342, finish:404, tick:420, stop:433, FL.scene:441

## js/ui.js (1079 lines) - Screens, HUD and flow
FL.ui:3, $:4, esc:15, nine:16, fit:33, show:50, toast:60, jersey:70, arrow:98, teams:101, cycle:129, lineup:140, swap:163, apply:210, inGame:219, change:227, opts:242, kick:311, startMatch:327, dist:332, lum:370, go:385, intro:394, off:409, help:423, banner:446, msg:458, set:560, windArt:570, goalHud:587, end:744, result:776, tr:794, on:880, leave:919, ask:933, mv:976, up:1005, pad:1014

## js/career.js (864 lines) - Team Career and Player Career screens
FL.career:3, money:20, btn:31, pager:32, form:40, open:47, start:57, setupNew:67, drawSetup:82, hub:145, draw:155, vs:172, sco:175, lastR:176, next:184, offersBox:245, newsLines:259, line:264, cap:281, rowP:285, squad:289, market:300, attrs:328, detail:338, ladBar:391, ladder:395, leaders:396, row:408, clubs:420, news:436, self:443, deals:452, side:477, after:478, heroPay:483, finalScene:487, originScene:499, ground:509, simScene:510, men:513, play:530, sim:566, origin:584, act:613, S:848, S:851, mode:856, mode:859

## js/origin.js (343 lines) - State of Origin: pick a state and play a short carnival
FL.originMode:2, $:3, S:19, men:35, best:42, mine:50, cards:57, count:67, order:81, add:87, fixture:105, record:114, scene:141, play:148, sim:168, btn:192, draw:193, open:270, act:277, S:338

## js/menu.js (106 lines) - The main menu: scales the scene to the screen, moves the choice with a finger, a mouse or the arrow keys,
size:19, move:30, pick:31, launch:37

## shared/pads.js (235 lines) - SHARED by the six games: edit shared/ in the legends repo, then run tools/shared.py
f1:84, word:126, isMain:137, paint:138, later:176

## shared/app.js (20 lines) - SHARED by the six games: edit shared/ in the legends repo, then run tools/shared.py
