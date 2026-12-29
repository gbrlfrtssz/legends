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

## css/style.css (498 lines)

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

## js/league.js (1170 lines) - The league behind both careers: contracts, transfers, calendar, ladder, finals, Origin and ageing
FL.league:4, rnd:24, pick:30, last:55, val:81, news:126, zero:189, gen:194, season:221, pois:254, zs:266, st:276, credit:312, table:325, setFinals:363, step:419, vote:447, finalsNext:466, W:467, group:544, id:550, confirmed:562, chiefs:590, add:593, chiefsCap:635, rep:677, tied:688, years:690, move:716, freeNum:725, best:766, need:773, replace:780, quiet:797, market:819, fill:949

## js/sim.js (2049 lines) - Match engine: Australian rules, movement and AI
cl:13, half:52, inY:53, out:57, Match:59, dir:156, fx:159, wx:162, team:165, ev:168, tally:171, tight:174, att:177, near:185, room:198, goalDist:203, angle:206, form:209, boost:214, wait:223, speed:228, take:238, mine:241, give:244, pick:273, dead:282, centre:292, ballUp:328, ruck:341, ruckStep:374, hold:451, free:464, kickIn:492, ended:512, mates:543, longMate:562, disposal:579, pass:584, range:608, target:612, flight:643, arc:646, kickTo:651, passKick:695, landing:706, contest:714, tryCatch:748, drop:758, mark:814, afterMark:854, spill:861, canShoot:887, chance:891, goalAim:900, snap:928, aiSnap:941, setShot:948, drift:989, convStep:992, goal:1043, behind:1065, special:1076, tackle:1092, made:1121, wrapStep:1173, foulRisk:1229, sub:1232, report:1248, step:1255, bell:1306, markStep:1322, playOn:1346, move:1358, ballStep:1436, contact:1600, evade:1612, aiming:1619, user:1644, think:1730, around:1887, shape:1909, carrier:1949, best:2037, zero:2041, FL.points:2043, FL.zero:2044, FL.gbp:2045, FL.Match:2046, FL.FIELD:2047

## js/sprites.js (1472 lines) - Pixel art, all drawn in code: players, ball, crowd, grounds
hex:7, dk:9, Px:13, constructor:14, set:19, rect:24, disc:27, line:32, outline:39, stain:60, blit:68, mix:979, dip:995, tall:1020, FL.SHEET:1024, drawPlayer:1025, arm:1034, leg:1041, bl:1051, FL.kitRGB:1183, canvas:1184, FL.playerSheet:1190, FL.sheetJob:1202, FL.poseTex:1221, FL.px:1230, FL.ballTex:1231, FL.CAM:1246, crowd:1250, boards:1273, FL.ground:1291, ring:1314, quad:1351, FL.postTex:1418, FL.kickView:1434, FL.kickPost:1457

## js/venues.js (463 lines) - Grounds, loosely modelled on the real ones: seat colours, tiers, roof shape, grass bank, what you see behind, mowing and light
FL.VENUES:5, FL.GROUND_OF:123, FL.venue:144, shade:156, FL.skyOf:160, view:162, ridge:177, roof:233, FL.bank:325, FL.standArt:363, FL.crowdCols:369, FL.crowdTex:370, FL.lightOn:377, FL.postcard:383

## js/audio.js (293 lines) - Whistles, hits and music are made with the Web Audio API
FL.sound:3, start:9, tone:28, burst:42, stadium:68, lay:77, crowd:119, fan:130, F:178, tackle:180, bighit:184, kick:190, beat:194, post:201, bounce:205, honk:210, squawk:213, flame:217, firework:222, sad:226, champ:229, whistle:248, siren:251, try:255, music:266, levels:287

## js/input.js (127 lines) - Touch stick and buttons, plus keyboard for a computer
FL.input:3, press:28, read:41, clear:57

## js/view.js (853 lines) - Draws a match with Phaser
FL.View:4, constructor:5, size:39, res:43, create:55, tex:79, start:85, umpires:114, kickBg:129, camera:135, V:164, frame:167, addFx:228, events:231, update:339, draw:355, ringOn:642, drawUmps:672, drawFx:722, tri:758, conv:764, at:811

## js/crowd.js (187 lines) - The crowd: home and away fans react on their own, get up for a runner in space, and take photos
calm:23

## js/flames.js (178 lines) - Flame jets behind the goals, fired when the home side scores
mk:8, FL.flameSheet:15, box:71, glow:85, at:104

## js/extras.js (1056 lines) - Life around the match: marks on the grass, rain, long shadows, gulls, benches, runners, big flags, dirty kits, celebrations and th
inside:12, scar:16, paint:70, cell:77, sum:91, dugout:156, cooler:172, at:501, o:953

## js/front.js (659 lines) - Players seen from the front and the back, for the scenes after a match
mir:476, f:477, drawV:489, arm:499, leg:506, bl:516, sheet:646, FL.behindSheet:657

## js/scene.js (443 lines) - Little pixel-art scenes after a match: win, loss, draw, a title and a lost final
make:13, cup:22, b:23, shield:47, row:48, play:59, load:92, put:95, cols:108, shots:111, burst:125, ground:153, beams:167, hop:183, frame:185, live:342, finish:404, tick:420, stop:433, FL.scene:441

## js/ui.js (1081 lines) - Screens, HUD and flow
FL.ui:3, $:4, esc:15, nine:16, fit:33, show:50, toast:57, jersey:67, arrow:95, teams:98, cycle:126, lineup:137, swap:160, apply:207, inGame:216, change:224, opts:239, kick:308, startMatch:324, dist:329, lum:367, go:382, intro:391, off:406, help:420, banner:443, msg:455, set:557, windArt:567, goalHud:584, end:741, result:773, tr:794, on:880, leave:919, ask:933, mv:976, up:1005, pad:1014

## js/career.js (870 lines) - Team Career and Player Career screens
FL.career:3, money:20, btn:31, pager:32, form:40, open:47, start:57, setupNew:67, drawSetup:82, hub:145, draw:155, vs:172, sco:175, lastR:176, next:184, offersBox:245, newsLines:264, line:269, cap:286, rowP:290, squad:294, market:305, attrs:333, detail:343, ladBar:396, ladder:400, leaders:401, row:413, clubs:425, news:441, self:448, deals:457, side:482, after:483, heroPay:488, finalScene:492, originScene:504, ground:514, simScene:515, men:518, play:535, sim:571, origin:589, act:618, S:854, S:857, mode:862, mode:865

## js/origin.js (343 lines) - State of Origin: pick a state and play a short carnival
FL.originMode:2, $:3, S:19, men:35, best:42, mine:50, cards:57, count:67, order:81, add:87, fixture:105, record:114, scene:141, play:148, sim:168, btn:192, draw:193, open:270, act:277, S:338

## js/menu.js (106 lines) - The main menu: scales the scene to the screen, moves the choice with a finger, a mouse or the arrow keys,
size:19, move:30, pick:31, launch:37

## shared/pads.js (235 lines) - SHARED by the six games: edit shared/ in the legends repo, then run tools/shared.py
f1:84, word:126, isMain:137, paint:138, later:176

## shared/app.js (20 lines) - SHARED by the six games: edit shared/ in the legends repo, then run tools/shared.py
