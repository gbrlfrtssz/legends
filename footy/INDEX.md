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

## css/style.css (448 lines)

## shared/pads.css (29 lines) - Touch buttons, the part that is the same in all six games

## js/screens.js (169 lines) - The markup of every screen

## js/game.js (9 lines) - What makes Footy Legends (NRL) different for the shared files in shared

## js/data.js (353 lines) - Clubs and 2027 line-ups
FL.POS:4, FL.POS_NAME:5, FL.CLUBS:17, FL.SHORT:254, FL.DATA_NOTE:277, FL.MOVES28:279, FL.PNG:301, FL.LINEUPS28:327

## js/ratings.js (127 lines) - Attributes and OVR
FL.hash:3, FL.rng:11, FL.ATTR:20, FL.SHAPE:22, FL.WEIGHT:33, FL.ovr:44, FL.makePlayer:53, FL.teams:79, FL.squads28:93, FL.squads28.png:116, FL.SLOTS:119, FL.DEFAULT9:120, FL.avg:121, FL.teamStats:122

## js/looks.js (106 lines) - What each player looks like: height in cm, weight in kg, then three marks
FL.LOOKS:6, FL.realLook:85

## js/people.js (45 lines) - Age in 2027 and Origin state for each player, in jersey order (Q Queensland, N New South Wales, x neither)
FL.PEOPLE:4, FL.ORIGIN:24, FL.TRAITS:28, FL.NAMES:34

## shared/store.js (138 lines) - SHARED by the six games: edit shared/ in the legends repo, then run tools/shared.py
FL.store:4, K:5, ready:11, local:20, push:28, pull:61, save:86, load:99, wipe:106, FL.settings:119, load:120, save:130

## js/save.js (52 lines) - Settings and records, kept in this browser only
FL.save:3

## js/league.js (1087 lines) - The league behind both careers: contracts, transfers, calendar, ladder, finals, Origin and ageing
FL.league:4, rnd:27, pick:33, last:56, val:82, news:139, zero:203, gen:208, season:235, pois:267, st:280, credit:311, table:327, setFinals:364, step:420, vote:446, finalsNext:465, W:466, group:537, id:543, confirmed:555, chiefs:583, chiefsCap:608, rep:650, move:676, freeNum:685, best:723, need:730, replace:737, quiet:754, market:776, fill:869

## js/sim.js (1954 lines) - Match engine: rules, movement and AI
cl:11, Match:71, dir:158, fx:161, wx:164, team:167, ev:170, att:173, near:178, form:191, boost:196, wait:205, speed:210, take:222, mine:225, give:228, pick:246, kickoff:256, landing:327, setup:337, setLanes:383, turnover:403, dropout:415, checkTime:425, finish:452, mates:461, longMate:479, support:490, join:515, pass:533, tall:564, hang:567, kick:570, aimRange:604, aiming:607, arc:623, kickTo:627, underIt:642, tryCatch:665, goalOffer:673, wantGoal:684, passBack:694, goalAim:723, fieldGoalOK:758, fieldGoal:761, special:800, tackle:815, behind:857, tap:862, made:875, style:933, foulRisk:965, foul:968, sub:991, report:1007, error:1016, tryScored:1022, conversion:1052, drift:1085, convStep:1088, step:1129, move:1188, ballStep:1281, spill:1433, claim:1439, close:1461, fresh:1464, contact:1468, aiEvade:1488, user:1499, think:1584, defend:1754, carrier:1844, best:1946, FL.points:1950, FL.Match:1951, FL.FIELD:1952

## js/sprites.js (1523 lines) - Pixel art, all drawn in code: players, ball, crowd, grounds
hex:6, dk:8, Px:12, constructor:13, set:18, rect:23, disc:26, line:31, outline:38, blit:59, mix:1061, dip:1077, FL.tallK:1099, tall:1100, FL.handOf:1105, drawPlayer:1109, arm:1118, leg:1124, bl:1134, FL.kitRGB:1210, canvas:1211, FL.playerSheet:1217, FL.px:1228, FL.ballTex:1229, FL.CAM:1243, crowd:1247, boards:1270, num:1295, paint:1312, FL.ground:1351, P2:1368, quad:1371, seg:1395, FL.postsTex:1444, FL.kickView:1488

## js/venues.js (798 lines) - Grounds, loosely modelled on the real ones: seat colours, tiers, roof shape, grass bank, what you see behind, mowing and light
FL.VENUES:5, FL.GROUND_OF:212, FL.ORIGIN_GAMES:234, FL.venue:239, shade:251, FL.skyOf:255, view:257, ridge:272, roof:328, FL.bank:420, FL.standArt:458, FL.crowdCols:464, FL.crowdTex:465, FL.lightOn:472, FL.postcard:478, FL.fromAir:542, far:626, at:738

## js/audio.js (278 lines) - Whistles, hits and music are made with the Web Audio API
FL.sound:3, start:9, tone:28, burst:42, stadium:68, lay:77, crowd:119, fan:130, F:178, tackle:180, bighit:184, kick:190, beat:194, flame:202, firework:207, sad:211, champ:214, whistle:233, siren:236, try:240, music:251, levels:272

## js/input.js (126 lines) - Touch stick and buttons, plus keyboard for a computer
FL.input:3, press:28, read:41, clear:57

## js/view.js (707 lines) - Draws a match with Phaser
lift:3, FL.View:5, constructor:6, size:40, res:44, create:56, tex:72, start:81, kickBg:111, camera:117, V:144, frame:147, addFx:199, events:202, update:277, draw:294, drawFx:565, tri:610, top:616, conv:619, at:666

## js/crowd.js (173 lines) - The crowd: home and away fans react on their own, get up for a runner in space, and take photos
calm:23

## js/flames.js (176 lines) - Flame jets behind the dead-ball line, fired when the home side scores
mk:8, FL.flameSheet:15, box:71, glow:85, at:104

## js/detail.js (603 lines) - The small things around a match: marks on the grass, mud, shadows, rain, celebrations, officials, benches, the big screen and the 
blob:12, puddle:27, box:41, camera:48, bench:68, FL.wayOf:253

## js/front.js (632 lines) - Players seen from the front and the back, for the scenes after a match
mir:476, f:477, drawV:489, arm:499, leg:505, bl:515, sheet:619, FL.behindSheet:630

## js/scene.js (444 lines) - Little pixel-art scenes after a match: win, loss, draw, a title and a lost final
make:13, cup:22, b:23, shield:47, row:48, play:59, load:93, put:96, cols:109, shots:112, burst:126, ground:154, beams:168, hop:184, frame:186, live:343, finish:405, tick:421, stop:434, FL.scene:442

## js/ui.js (1132 lines) - Screens, HUD and flow
FL.ui:3, $:4, esc:15, nine:16, fit:33, show:50, toast:57, jersey:66, arrow:78, teams:81, cycle:109, lineup:120, swap:143, apply:192, inGame:201, change:209, opts:226, kick:294, startMatch:310, dist:315, lum:366, go:390, groundOf:412, painted:413, loading:424, intro:443, off:460, help:474, banner:497, msg:509, set:592, windArt:602, goalHud:619, end:796, result:833, tr:849, on:932, leave:972, ask:988, mv:1031, up:1060, pad:1069

## js/career.js (867 lines) - Team Career and Player Career screens
FL.career:3, money:20, btn:31, pager:32, form:40, open:47, start:57, setupNew:67, drawSetup:82, hub:143, draw:153, vs:170, lastR:173, next:181, offersBox:242, newsLines:256, line:261, cap:278, rowP:282, squad:286, market:297, attrs:325, detail:335, ladBar:388, ladder:392, leaders:393, row:405, clubs:417, news:433, self:440, deals:449, side:474, round:475, after:480, heroPay:485, finalScene:489, originScene:501, ground:513, simScene:514, men:517, play:534, sim:569, origin:587, act:617, S:851, S:854, mode:859, mode:862

## js/origin.js (309 lines) - State of Origin: pick a side and play the three games, each at its own ground
FL.originMode:2, $:3, S:18, men:24, best:47, mine:55, count:77, record:91, scene:104, sides:117, play:125, sim:145, btn:167, draw:168, open:236, act:243, S:304

## shared/pads.js (235 lines) - SHARED by the six games: edit shared/ in the legends repo, then run tools/shared.py
f1:84, word:126, isMain:137, paint:138, later:176

## shared/app.js (20 lines) - SHARED by the six games: edit shared/ in the legends repo, then run tools/shared.py
