# footy: code map

Read this first, then open only the lines you need. `name:line`.
Files in `shared/` are copies: edit the root `shared/` of the legends repo and run `tools/shared.py`.

- Match rules: `js/sim.js` (Pole: `js/race.js`)
- Screens and flow: `js/ui.js`
- This game's ids, save names and button look: `js/game.js`
- Buttons: `shared/pads.js`, `shared/pads.css` (sizes and places in `css/style.css`)
- Saving: `shared/store.js`
- Look: `shared/base.css`, then `css/style.css`

## shared/base.css (61 lines) - The visual base of all six Legends games: page, buttons, cards, switches, pause and help windows

## css/style.css (469 lines)

## shared/pads.css (29 lines) - Touch buttons, the part that is the same in all six games

## js/screens.js (169 lines) - The markup of every screen

## js/game.js (9 lines) - What makes Footy Legends (NRL) different for the shared files in shared

## js/data.js (354 lines) - Clubs and 2027 line-ups
FL.POS:5, FL.POS_NAME:6, FL.CLUBS:18, FL.SHORT:255, FL.DATA_NOTE:278, FL.MOVES28:280, FL.PNG:302, FL.LINEUPS28:328

## js/ratings.js (133 lines) - Attributes and OVR
FL.hash:3, FL.rng:11, FL.ATTR:20, FL.SHAPE:22, FL.WEIGHT:33, FL.ovr:44, FL.makePlayer:53, FL.teams:79, FL.squads28:93, FL.squads28.png:116, FL.SLOTS:119, FL.DEFAULT9:120, FL.roles:123, top:124, FL.avg:127, FL.teamStats:128

## js/looks.js (106 lines) - What each player looks like: height in cm, weight in kg, then three marks
FL.LOOKS:6, FL.realLook:85

## js/people.js (45 lines) - Age in 2027 and Origin state for each player, in jersey order (Q Queensland, N New South Wales, x neither)
FL.PEOPLE:4, FL.ORIGIN:24, FL.TRAITS:28, FL.NAMES:34

## shared/store.js (138 lines) - SHARED by the six games: edit shared/ in the legends repo, then run tools/shared.py
FL.store:4, K:5, ready:11, local:20, push:28, pull:61, save:86, load:99, wipe:106, FL.settings:119, load:120, save:130

## js/save.js (54 lines) - Settings and records, kept in this browser only
FL.save:3

## js/league.js (1093 lines) - The league behind both careers: contracts, transfers, calendar, ladder, finals, Origin and ageing
FL.league:4, rnd:27, pick:33, last:56, home:68, val:85, news:144, zero:208, gen:213, season:240, pois:272, st:285, credit:317, table:333, setFinals:370, step:426, vote:452, finalsNext:471, W:472, group:543, id:549, confirmed:561, chiefs:589, chiefsCap:614, rep:656, move:682, freeNum:691, best:729, need:736, replace:743, quiet:760, market:782, fill:875

## js/sim.js (2024 lines) - Match engine: rules, movement and AI
cl:11, Match:81, dir:170, fx:173, wx:176, team:179, ev:182, att:185, side:190, kicker:194, captain:199, near:204, form:217, boost:222, wait:231, speed:236, take:248, mine:251, give:254, pick:272, kickoff:282, landing:353, setup:363, setLanes:412, turnover:430, dropout:442, checkTime:452, finish:479, mates:488, longMate:506, support:517, join:542, pass:560, tall:593, hang:596, kick:599, aimRange:633, aiming:636, arc:652, kickTo:656, underIt:671, tryCatch:694, inRange:702, goalOffer:707, wantGoal:715, passBack:725, goalAim:754, fieldGoalOK:789, fieldGoal:792, special:831, evade:847, tackle:858, behind:901, tap:906, late:921, release:934, made:941, style:1000, foulRisk:1032, foul:1035, sub:1058, report:1074, error:1083, tryScored:1089, conversion:1119, drift:1150, convStep:1153, step:1194, move:1255, ballStep:1348, spill:1500, claim:1506, close:1528, fresh:1531, contact:1535, aiEvade:1555, user:1566, think:1651, defend:1824, carrier:1914, best:2016, FL.points:2020, FL.Match:2021, FL.FIELD:2022

## js/sprites.js (1523 lines) - Pixel art, all drawn in code: players, ball, crowd, grounds
hex:6, dk:8, Px:12, constructor:13, set:18, rect:23, disc:26, line:31, outline:38, blit:59, mix:1061, dip:1077, FL.tallK:1099, tall:1100, FL.handOf:1105, drawPlayer:1109, arm:1118, leg:1124, bl:1134, FL.kitRGB:1210, canvas:1211, FL.playerSheet:1217, FL.px:1228, FL.ballTex:1229, FL.CAM:1243, crowd:1247, boards:1270, num:1295, paint:1312, FL.ground:1351, P2:1368, quad:1371, seg:1395, FL.postsTex:1444, FL.kickView:1488

## js/venues.js (798 lines) - Grounds, loosely modelled on the real ones: seat colours, tiers, roof shape, grass bank, what you see behind, mowing and light
FL.VENUES:5, FL.GROUND_OF:212, FL.ORIGIN_GAMES:234, FL.venue:239, shade:251, FL.skyOf:255, view:257, ridge:272, roof:328, FL.bank:420, FL.standArt:458, FL.crowdCols:464, FL.crowdTex:465, FL.lightOn:472, FL.postcard:478, FL.fromAir:542, far:626, at:738

## js/audio.js (278 lines) - Whistles, hits and music are made with the Web Audio API
FL.sound:3, start:9, tone:28, burst:42, stadium:68, lay:77, crowd:119, fan:130, F:178, tackle:180, bighit:184, kick:190, beat:194, flame:202, firework:207, sad:211, champ:214, whistle:233, siren:236, try:240, music:251, levels:272

## js/input.js (135 lines) - Touch stick and buttons, plus keyboard for a computer
FL.input:3, press:28, read:50, clear:66

## js/view.js (712 lines) - Draws a match with Phaser
lift:3, FL.View:5, constructor:6, size:40, res:44, create:56, tex:72, start:81, kickBg:111, camera:117, V:144, frame:147, addFx:199, events:202, update:278, draw:299, drawFx:570, tri:615, top:621, conv:624, at:671

## js/crowd.js (173 lines) - The crowd: home and away fans react on their own, get up for a runner in space, and take photos
calm:23

## js/flames.js (176 lines) - Flame jets behind the dead-ball line, fired when the home side scores
mk:8, FL.flameSheet:15, box:71, glow:85, at:104

## js/detail.js (604 lines) - The small things around a match: marks on the grass, mud, shadows, rain, celebrations, officials, benches, the big screen and the 
blob:12, puddle:27, box:41, camera:48, bench:68, FL.wayOf:254

## js/front.js (632 lines) - Players seen from the front and the back, for the scenes after a match
mir:476, f:477, drawV:489, arm:499, leg:505, bl:515, sheet:619, FL.behindSheet:630

## js/scene.js (444 lines) - Little pixel-art scenes after a match: win, loss, draw, a title and a lost final
make:13, cup:22, b:23, shield:47, row:48, play:59, load:93, put:96, cols:109, shots:112, burst:126, ground:154, beams:168, hop:184, frame:186, live:343, finish:405, tick:421, stop:434, FL.scene:442

## js/ui.js (1171 lines) - Screens, HUD and flow
FL.ui:3, $:4, esc:15, nine:17, fit:39, show:56, toast:63, jersey:72, arrow:84, teams:87, cycle:115, picked:126, lineup:134, role:168, swap:174, apply:223, inGame:232, change:240, opts:257, kick:325, startMatch:342, dist:347, lum:399, go:423, groundOf:445, painted:446, loading:457, intro:476, off:493, help:507, banner:530, msg:542, set:625, windArt:635, goalHud:652, end:829, result:868, tr:884, on:970, leave:1011, ask:1027, mv:1070, up:1099, pad:1108

## js/career.js (886 lines) - Team Career and Player Career screens
FL.career:3, money:20, btn:31, pager:32, form:40, open:47, start:57, setupNew:67, drawSetup:82, hub:143, draw:153, vs:170, lastR:173, next:181, offersBox:242, newsLines:256, marks:261, line:263, cap:282, rowP:286, squad:290, market:302, attrs:330, detail:340, ladBar:395, ladder:399, leaders:400, row:412, clubs:424, news:440, self:447, deals:456, side:481, round:487, after:492, heroPay:497, finalScene:501, originScene:513, ground:525, simScene:526, men:529, play:546, sim:581, origin:599, act:629, S:870, S:873, mode:878, mode:881

## js/origin.js (325 lines) - State of Origin: pick a side and play the three games, each at its own ground
FL.originMode:2, $:3, S:18, men:24, best:47, mine:55, roles:62, count:83, record:97, scene:110, sides:123, play:135, sim:155, btn:177, draw:178, open:248, act:255, S:320

## shared/pads.js (235 lines) - SHARED by the six games: edit shared/ in the legends repo, then run tools/shared.py
f1:84, word:126, isMain:137, paint:138, later:176

## shared/app.js (20 lines) - SHARED by the six games: edit shared/ in the legends repo, then run tools/shared.py
