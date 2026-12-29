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

## css/style.css (471 lines)

## shared/pads.css (29 lines) - Touch buttons, the part that is the same in all six games

## js/screens.js (170 lines) - The markup of every screen

## js/game.js (9 lines) - What makes Footy Legends (NRL) different for the shared files in shared

## js/data.js (354 lines) - Clubs and 2027 line-ups
FL.POS:5, FL.POS_NAME:6, FL.CLUBS:18, FL.SHORT:255, FL.DATA_NOTE:278, FL.MOVES28:280, FL.PNG:302, FL.LINEUPS28:328

## js/ratings.js (159 lines) - Attributes and OVR
FL.hash:3, FL.rng:11, FL.ATTR:20, FL.SHAPE:22, FL.ROLE:36, FL.BODY:48, FL.contact:49, FL.physique:50, FL.WEIGHT:59, FL.ovr:70, FL.makePlayer:79, FL.teams:105, FL.squads28:119, FL.squads28.png:142, FL.SLOTS:145, FL.DEFAULT9:146, FL.roles:149, top:150, FL.avg:153, FL.teamStats:154

## js/looks.js (130 lines) - What each player looks like: height in cm, weight in kg, then three marks
FL.LOOKS:7, FL.SIZE:87, FL.sizeOf:99, FL.realLook:105

## js/people.js (45 lines) - Age in 2027 and Origin state for each player, in jersey order (Q Queensland, N New South Wales, x neither)
FL.PEOPLE:4, FL.ORIGIN:24, FL.TRAITS:28, FL.NAMES:34

## shared/store.js (138 lines) - SHARED by the six games: edit shared/ in the legends repo, then run tools/shared.py
FL.store:4, K:5, ready:11, local:20, push:28, pull:61, save:86, load:99, wipe:106, FL.settings:119, load:120, save:130

## js/save.js (54 lines) - Settings and records, kept in this browser only
FL.save:3

## js/league.js (1137 lines) - The league behind both careers: contracts, transfers, calendar, ladder, finals, Origin and ageing
FL.league:4, rnd:27, pick:33, last:56, home:68, val:85, news:135, zero:199, gen:204, season:231, pois:263, st:276, credit:308, table:324, setFinals:361, step:417, vote:443, finalsNext:462, W:463, group:534, id:540, confirmed:552, chiefs:580, chiefsCap:605, rep:647, tied:658, years:660, move:686, freeNum:695, best:736, need:743, replace:750, quiet:767, market:789, fill:919

## js/sim.js (2348 lines) - Match engine: rules, movement and AI
cl:11, Match:135, dir:230, fx:233, wx:236, team:239, ev:242, att:245, body:251, side:258, kicker:262, captain:267, near:272, form:285, boost:290, wait:299, speed:304, beaten:319, lose:323, heavy:326, puff:330, take:335, mine:338, give:341, pick:359, kickoff:369, landing:444, setup:454, setLanes:506, turnover:524, dropout:536, checkTime:546, finish:573, mates:582, longMate:600, support:611, join:636, pass:654, tall:689, hang:692, kick:695, aimRange:729, aiming:732, arc:748, kickTo:752, underIt:768, tryCatch:798, inRange:806, goalOffer:811, puntOffer:819, wantGoal:825, passBack:835, goalAim:865, puntAim:902, punt:928, fieldGoalOK:943, fieldGoal:946, special:985, evade:1001, tackle:1013, behind:1060, tap:1065, late:1081, release:1094, made:1101, style:1160, foulRisk:1192, foul:1195, sub:1218, report:1235, error:1244, tryScored:1250, conversion:1280, drift:1311, convStep:1314, step:1355, move:1416, ballStep:1513, spill:1691, claim:1697, close:1720, fresh:1723, contact:1727, aiEvade:1747, user:1758, think:1848, defend:2022, cutOff:2155, carrier:2183, room:2322, best:2339, FL.points:2343, FL.SWING:2344, FL.Match:2345, FL.FIELD:2346

## js/sprites.js (1523 lines) - Pixel art, all drawn in code: players, ball, crowd, grounds
hex:6, dk:8, Px:12, constructor:13, set:18, rect:23, disc:26, line:31, outline:38, blit:59, mix:1061, dip:1077, FL.tallK:1099, tall:1100, FL.handOf:1105, drawPlayer:1109, arm:1118, leg:1124, bl:1134, FL.kitRGB:1210, canvas:1211, FL.playerSheet:1217, FL.px:1228, FL.ballTex:1229, FL.CAM:1243, crowd:1247, boards:1270, num:1295, paint:1312, FL.ground:1351, P2:1368, quad:1371, seg:1395, FL.postsTex:1444, FL.kickView:1488

## js/venues.js (798 lines) - Grounds, loosely modelled on the real ones: seat colours, tiers, roof shape, grass bank, what you see behind, mowing and light
FL.VENUES:5, FL.GROUND_OF:212, FL.ORIGIN_GAMES:234, FL.venue:239, shade:251, FL.skyOf:255, view:257, ridge:272, roof:328, FL.bank:420, FL.standArt:458, FL.crowdCols:464, FL.crowdTex:465, FL.lightOn:472, FL.postcard:478, FL.fromAir:542, far:626, at:738

## js/audio.js (278 lines) - Whistles, hits and music are made with the Web Audio API
FL.sound:3, start:9, tone:28, burst:42, stadium:68, lay:77, crowd:119, fan:130, F:178, tackle:180, bighit:184, kick:190, beat:194, flame:202, firework:207, sad:211, champ:214, whistle:233, siren:236, try:240, music:251, levels:272

## js/input.js (135 lines) - Touch stick and buttons, plus keyboard for a computer
FL.input:3, press:28, read:50, clear:66

## js/view.js (751 lines) - Draws a match with Phaser
lift:3, FL.View:5, constructor:6, size:40, res:44, create:56, tex:72, start:81, kickBg:111, camera:117, V:144, frame:147, addFx:199, events:202, update:279, draw:300, drawFx:609, tri:654, top:660, conv:663, at:710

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

## js/ui.js (1183 lines) - Screens, HUD and flow
FL.ui:3, $:4, esc:15, nine:17, fit:39, show:56, toast:63, jersey:72, arrow:84, teams:87, cycle:115, picked:126, lineup:134, role:168, swap:174, apply:223, inGame:232, change:240, opts:257, kick:325, startMatch:342, dist:347, lum:399, go:423, groundOf:445, painted:446, loading:457, intro:476, off:493, help:507, banner:530, msg:542, set:625, windArt:635, goalHud:653, end:838, result:877, tr:896, on:982, leave:1023, ask:1039, mv:1082, up:1111, pad:1120

## js/career.js (892 lines) - Team Career and Player Career screens
FL.career:3, money:20, btn:31, pager:32, form:40, open:47, start:57, setupNew:67, drawSetup:82, hub:143, draw:153, vs:170, lastR:173, next:181, offersBox:242, newsLines:261, marks:266, line:268, cap:287, rowP:291, squad:295, market:307, attrs:335, detail:345, ladBar:400, ladder:404, leaders:405, row:417, clubs:429, news:445, self:452, deals:461, side:486, round:492, after:497, heroPay:502, finalScene:506, originScene:518, ground:530, simScene:531, men:534, play:551, sim:586, origin:604, act:634, S:876, S:879, mode:884, mode:887

## js/origin.js (325 lines) - State of Origin: pick a side and play the three games, each at its own ground
FL.originMode:2, $:3, S:18, men:24, best:47, mine:55, roles:62, count:83, record:97, scene:110, sides:123, play:135, sim:155, btn:177, draw:178, open:248, act:255, S:320

## shared/pads.js (235 lines) - SHARED by the six games: edit shared/ in the legends repo, then run tools/shared.py
f1:84, word:126, isMain:137, paint:138, later:176

## shared/app.js (20 lines) - SHARED by the six games: edit shared/ in the legends repo, then run tools/shared.py
