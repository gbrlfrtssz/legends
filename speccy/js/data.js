// Clubs and 2027 line-ups. Edit a player and the game follows. Each man is name:rating:position:jumper number:age in 2027 + home state
// (V Victoria, W Western Australia, S South Australia, x anywhere else). The first nine start, in the order of FL.SLOTS.
// Ratings, ages and states are estimates made for this game, not official numbers.
window.FL = window.FL || {};
// Real heights in centimetres, from the clubs' published lists. Two men share the name Bailey Williams: the ruckman is listed with his position.
FL.CM = {};
for (const v of (
  '210:Lachlan McAndrew;209:Max Gawn;208:Sam Darcy,Tim English;207:Rory Lobb;206:Ned Moyle,Jordon Sweet;205:Sam Draper;' +
  '204:Darcy Cameron,Sam De Koning,Darcy Fort,Eric Hipwood,Nick Madden;203:Nick Bryan,Sean Darcy,Lloyd Meek,Darcy Moore,' +
  'Shannon Neale,Peter Wright;202:Mac Andrew,Brodie Grundy,Ben King,Max King,Marc Pittonet,Ethan Read,Zach Reid,Tristan Xerri;' +
  '201:Kieren Briggs,Tom De Koning,Billy Frampton,Rowan Marshall,Alex Pearce,Riley Thilthorpe;200:Harris Andrews,Cooper Duff-Tytler,' +
  'Harry McKay,Toby Murray;199:Charlie Comben,Luke Jackson,Mitch Lewis,Tom Lynch,Toby Nankervis;198:Nick Larkey,Ben Miller,' +
  "Connor O'Sullivan,Sam Taylor;197:Tom Barrass,Daniel Curtin,Hayden McLean,James O'Donnell,Harrison Petty,Esava Ratugolea;" +
  '196:Oscar Allen,Jye Amiss,Nick Blakey,Jeremy Cameron,Jesse Hogan,Dan McStay,Aaron Naughton;195:Dougie Cochrane,Joel Amartey,' +
  'Rhett Bazzo,Jack Buckley,Jordon Butts,Aaron Cadman,Brennan Cox,Patrick Cripps,Jonty Faull,Harry Himmelberg,Jack Lukosius,' +
  'Logan McDonald,Jordan Ridley,Jobe Shanahan,Luke Trainor,Josh Treacy,Pat Voss,Jed Walter,Jacob Weitering,Josh Worrell;' +
  '194:Aliir Aliir,Ed Allan,Noah Balta,Marcus Bontempelli,Sam Collins,Charlie Curnow,Mark Keane,Jake Lever,Tom McCartin,' +
  'Lewis Melican,Jack Silvagni,Daniel Turner;193:Josh Battle,Nate Caddy,Harry Dean,Jack Gunston,Connor Idun,Matthew Johnson,' +
  'Griffin Logue,Alix Tauru,Cooper Trembath,Jacob van Rooyen;192:Noah Anderson,Finn Callaghan,Darcy Fogarty,Mitch Georgiades,' +
  'Tom Green,Max Gruzewski,Kyle Langford,Nic Martin,Brody Mihocek,Jake Stringer,Jake Waterman,Mason Wood;191:Jack Darling,Will Day,' +
  'Josh Dunkley,Willem Duursma,Joel Freijah,Reuben Ginbey,Logan Morris,Mitch Owens,Scott Pendlebury,Josh Weddle,Callum Wilkie,' +
  'Elliot Yeo;190:Miles Bergman,Jack Crisp,Jordan Dawson,Zane Duursma,Max Holmes,Harvey Langford,Ryan Lester,Max Michalanney,' +
  'Tom Stewart,Bailey Williams,Cam Zurhaar;189:Jack Bowes,Patrick Dangerfield,Brayden Maynard,Justin McInerney,Clayton Oliver,' +
  'Hayden Young;188:Lachie Ash,Callum Brown,Adam Cerra,Lachie Cowan,Bailey Dale,Luke Davies-Uniacke,Jordan De Goey,Willem Drew,' +
  'Bayley Fritsch,Matt Kennedy,Sam Lalor,Archie Perkins,Wil Powell,Ed Richards,Trent Rivers,James Sicily,Brandon Starcevich,' +
  'Tim Taranto,Bodhi Uwland,Karl Worner;187:Ollie Dempsey,George Hewett,Jacob Hopper,Tom McCarthy,Hugh McCluggage,Jai Newcombe,' +
  'Christian Petracca,Cam Rayner,Mason Redman,Harley Reid,Jack Ross,Dyson Sharp,Jack Steele,Nick Vlastuin,Nasiah Wanganeen-Milera,' +
  'Ollie Wines;186:Cody Walker,Riley Bice,Jase Burgoyne,Liam Duggan,Will Hayward,Dan Houston,Bailey Humphrey,Ben Long,Beau McCreery,' +
  'James Rowbottom,Luke Ryan,Ryley Sanders;185:Andrew Brayshaw,Jordan Clark,Paul Curtis,Sam Durham,Hugo Garcia,Jack Ginnivan,' +
  'Isaac Heeney,Jason Horne-Francis,Ben Keays,Connor Macdonald,Sam Marshall,Wayne Milera,Connor Rozee,Harry Sheezel,Bailey Smith,' +
  'Chad Warner,Lachie Whitfield,Darcy Wilson,Marcus Windhager,Caleb Windsor;184:Tanner Bruhn,Nick Daicos,Jaspa Fletcher,' +
  'Ollie Florent,Josh Kelly,Tim Kelly,Archie Roberts,Matthew Roberts,Christian Salem,Sam Walsh;183:Jye Caldwell,Max Hall,Taj Hotton,' +
  "Finn O'Sullivan,Luke Parker,Luke Pedlar,Jy Simpkin,Tom Sparrow,Josh Ward,Rhylee West,Darcy Wilmot;182:Will Ashcroft," +
  'Seth Campbell,Keidean Coleman,Stephen Coniglio,Francis Evans,Kane Farrell,Toby Greene,Sam Grlj,Brad Hill,Lawson Humphries,' +
  'Ed Langdon,Jake Lloyd,Colby McKercher,Alex Neal-Bullen,Murphy Reid,Jagga Smith,George Wardlaw;181:Levi Ashcroft,Zac Bailey,' +
  'Sam Berry,Zak Butters,Darcy Byrne-Jones,Braeden Campbell,Jack Graham,Liam Ryan,Jack Sinclair;180:Tom Atkins,Joe Berry,' +
  'Charlie Cameron,Jesse Dattoli,Arthur Jones,Rhyan Mansell,Andrew McGrath,John Noble,Darcy Parish,Isaac Quaynor,Josh Rachele,' +
  'Matt Rowell,Caleb Serong;179:Toby Bedford,Zach Merrett,Gryan Miers,Izak Rankine,Daniel Rioli,Jake Soligo,Jack Viney,' +
  'Cody Weightman;178:Ben Ainsworth,Josh Daicos,Jarman Impey,Rory Laird,Leo Lombard,Shaun Mannagh,Touk Miller,Lachie Schultz,' +
  'Jayden Short;177:Jamie Elliott,Dylan Moore,Lachie Neale,Tom Papley,Joe Richards;176:Shai Bolton,Isaac Kako;175:Jake Bowey,' +
  'Kade Chandler,Errol Gulden,Darcy Jones,Dayne Zorko;173:Liam Baker;172:Brent Daniels;171:Caleb Daniel,Kysaiah Pickett;' +
  '170:Nick Watson;168:Isaiah Dudley;201:Bailey Williams RK'
).split(';')) {
  const [cm, l] = v.split(':');
  for (const n of l.split(',')) FL.CM[n] = +cm;
}
FL.POS_NAME = { KD: 'Key defender', GD: 'Half-back', RK: 'Ruck', MID: 'Midfielder', GF: 'Small forward', KF: 'Key forward' };
FL.SLOTS = ['KD', 'GD', 'GD', 'RK', 'MID', 'MID', 'GF', 'GF', 'KF'];
// id, city, name, kit { j jumper, t second colour, u third, s shorts, k socks, p pattern: v hoops stripe sash yoke chev band plain }, squad
FL.CLUBS = [
  [
    'ade',
    'Adelaide',
    'Crows',
    { j: '#0A2240', t: '#D6202E', u: '#FFC72C', s: '#0A2240', k: '#0A2240', p: 'hoops' },
    'Mark Keane:85:KD:48:27x,Wayne Milera:88:GD:30:30S,Josh Worrell:86:GD:24:26V,Lachlan McAndrew:85:RK:46:27x,' +
      'Jordan Dawson:94:MID:12:30S,Izak Rankine:91:MID:22:27S,Ben Keays:83:GF:2:30x,Josh Rachele:85:GF:8:24V,' +
      'Riley Thilthorpe:90:KF:7:25S,Darcy Fogarty:85:KF:32:28S,Max Michalanney:83:GD:16:23S,Jake Soligo:84:MID:14:24V,' +
      'Sam Berry:85:MID:3:25V,Alex Neal-Bullen:83:GF:28:31S,Daniel Curtin:84:MID:6:22W,Rory Laird:83:GD:29:34S,Toby Murray:75:RK:41:23x'
  ],
  [
    'bri',
    'Brisbane',
    'Lions',
    { j: '#7C1534', t: '#0054A4', u: '#FDBE57', s: '#0054A4', k: '#7C1534', p: 'yoke' },
    'Harris Andrews:93:KD:31:31x,Dayne Zorko:88:GD:15:38x,Darcy Wilmot:86:GD:44:23V,Sam Draper:83:RK:22:29S,Will Ashcroft:94:MID:8:23V,' +
      'Josh Dunkley:92:MID:5:30V,Zac Bailey:90:GF:33:28S,Charlie Cameron:87:GF:23:33W,Logan Morris:92:KF:13:22W,' +
      'Hugh McCluggage:89:MID:6:29V,Cam Rayner:86:GF:16:28V,Levi Ashcroft:85:MID:4:21V,Jaspa Fletcher:84:GD:28:23x,' +
      'Oscar Allen:83:KF:12:28W,Eric Hipwood:81:KF:30:30x,Ryan Lester:82:KD:35:35x,Darcy Fort:78:RK:32:34V'
  ],
  [
    'car',
    'Carlton',
    'Blues',
    { j: '#0E1E2D', t: '#FFFFFF', u: '#FFFFFF', s: '#0E1E2D', k: '#0E1E2D', p: 'plain' },
    'Jacob Weitering:89:KD:23:30V,Lachie Whitfield:86:GD:21:33V,Ollie Florent:82:GD:13:29V,Marc Pittonet:81:RK:27:31V,' +
      'Patrick Cripps:90:MID:9:32W,Sam Walsh:90:MID:18:27V,Will Hayward:82:GF:8:29S,Ben Ainsworth:80:GF:4:29V,Harry McKay:84:KF:10:30x,' +
      'Joel Amartey:83:KF:20:28V,Jagga Smith:86:MID:3:21V,George Hewett:84:MID:29:32S,Adam Cerra:83:MID:5:28V,Harry Dean:78:KD:7:19V,' +
      'Lachie Cowan:80:GD:2:23x,Cody Walker:78:MID:1:19V,Francis Evans:77:GF:31:26V'
  ],
  [
    'col',
    'Collingwood',
    'Magpies',
    { j: '#15151A', t: '#FFFFFF', u: '#FFFFFF', s: '#15151A', k: '#15151A', p: 'stripe' },
    'Darcy Moore:87:KD:30:31V,Josh Daicos:89:GD:7:29V,Isaac Quaynor:85:GD:3:27V,Darcy Cameron:87:RK:14:32W,Nick Daicos:98:MID:35:24V,' +
      'Lachie Neale:92:MID:6:34S,Jamie Elliott:86:GF:5:35V,Lachie Schultz:82:GF:8:30V,Jesse Hogan:87:KF:23:32W,' +
      'Jordan De Goey:87:MID:2:31V,Dan Houston:85:GD:12:30V,Brayden Maynard:84:GD:4:31V,Jack Crisp:83:MID:25:34x,Ed Allan:81:MID:22:22W,' +
      'Dan McStay:79:KF:11:32V,Beau McCreery:80:GF:31:26S,Billy Frampton:79:KD:17:31W'
  ],
  [
    'ess',
    'Essendon',
    'Bombers',
    { j: '#17171B', t: '#CC2031', u: '#CC2031', s: '#17171B', k: '#17171B', p: 'sash' },
    'Zach Reid:81:KD:31:25V,Archie Roberts:86:GD:1:21V,Mason Redman:82:GD:27:30S,Nick Bryan:80:RK:24:25V,Sam Durham:83:MID:22:26V,' +
      'Jye Caldwell:82:MID:6:27V,Nic Martin:84:GF:5:26W,Isaac Kako:80:GF:10:21V,Nate Caddy:83:KF:30:22V,Andrew McGrath:82:GD:26:29V,' +
      'Darcy Parish:82:MID:3:30V,Dyson Sharp:78:MID:8:20S,Jack Bowes:79:MID:14:29x,Keidean Coleman:82:GD:13:27x,' +
      'Peter Wright:79:KF:20:31V,Kyle Langford:80:GF:4:30V,Archie Perkins:79:GF:16:25V'
  ],
  [
    'fre',
    'Fremantle',
    'Dockers',
    { j: '#2E1A5E', t: '#FFFFFF', u: '#FFFFFF', s: '#2E1A5E', k: '#2E1A5E', p: 'chev' },
    'Alex Pearce:86:KD:25:32x,Jordan Clark:89:GD:6:26W,Karl Worner:84:GD:35:25V,Luke Jackson:95:RK:9:26W,Caleb Serong:92:MID:3:26V,' +
      'Andrew Brayshaw:90:MID:8:28V,Shai Bolton:91:GF:10:28W,Murphy Reid:89:GF:21:21V,Josh Treacy:90:KF:24:25x,' +
      'Hayden Young:86:MID:26:26V,Sean Darcy:83:RK:4:29V,Jye Amiss:85:KF:5:24W,Luke Ryan:84:GD:13:31V,Brennan Cox:83:KD:36:29S,' +
      'Pat Voss:82:KF:32:24V,Matthew Johnson:83:MID:44:24W,Isaiah Dudley:80:GF:43:21S'
  ],
  [
    'gee',
    'Geelong',
    'Cats',
    { j: '#FFFFFF', t: '#0B2B55', u: '#0B2B55', s: '#0B2B55', k: '#FFFFFF', p: 'hoops' },
    "Connor O'Sullivan:85:KD:2:22x,Tom Stewart:87:GD:44:34V,Lawson Humphries:85:GD:17:24W,Rowan Marshall:86:RK:12:32V," +
      'Bailey Smith:95:MID:3:27V,Max Holmes:91:MID:9:25V,Toby Greene:88:GF:1:34V,Shaun Mannagh:88:GF:7:30x,Jeremy Cameron:90:KF:5:34V,' +
      'Ollie Dempsey:89:MID:28:24V,Patrick Dangerfield:85:MID:35:37V,Jordan Ridley:84:KD:8:29V,Gryan Miers:84:GF:32:28V,' +
      'Tanner Bruhn:83:MID:4:25V,Shannon Neale:83:KF:33:25W,Sam De Koning:82:KD:16:26V,Tom Atkins:82:MID:30:32V'
  ],
  [
    'gcs',
    'Gold Coast',
    'Suns',
    { j: '#D3172E', t: '#FFDD00', u: '#FFDD00', s: '#D3172E', k: '#D3172E', p: 'band' },
    'Sam Collins:86:KD:25:33V,John Noble:86:GD:15:30S,Daniel Rioli:85:GD:17:30x,Ned Moyle:81:RK:33:25V,Matt Rowell:91:MID:18:26V,' +
      'Noah Anderson:91:MID:8:26V,Bailey Humphrey:85:GF:19:23V,Ben Long:83:GF:22:30x,Jed Walter:83:KF:27:22x,' +
      'Christian Petracca:87:MID:5:31V,Touk Miller:85:MID:11:31x,Mac Andrew:84:KD:31:23V,Bodhi Uwland:84:GD:32:24x,' +
      'Scott Pendlebury:81:MID:7:39V,Ethan Read:81:RK:10:21x,Leo Lombard:80:GF:9:20x,Wil Powell:80:GD:28:28x'
  ],
  [
    'gws',
    'Greater Western Sydney',
    'Giants',
    { j: '#F47920', t: '#3F4650', u: '#FFFFFF', s: '#3F4650', k: '#F47920', p: 'yoke' },
    'Sam Taylor:89:KD:15:28W,Lachie Ash:89:GD:7:26V,Connor Idun:84:GD:39:27V,Nick Madden:77:RK:41:24x,Clayton Oliver:88:MID:13:30V,' +
      'Finn Callaghan:88:MID:17:24V,Brent Daniels:84:GF:2:28V,Darcy Jones:82:GF:34:23W,Aaron Cadman:87:KF:5:23V,Tom Green:88:MID:12:26x,' +
      'Josh Kelly:84:MID:22:32V,Harry Himmelberg:82:KD:27:31x,Jack Buckley:83:KD:44:29x,Toby Bedford:81:GF:14:27V,' +
      'Callum Brown:80:GF:26:27x,Max Gruzewski:78:KF:24:23V,Stephen Coniglio:81:MID:3:34W'
  ],
  [
    'haw',
    'Hawthorn',
    'Hawks',
    { j: '#4D2004', t: '#FBBF15', u: '#FBBF15', s: '#4D2004', k: '#FBBF15', p: 'stripe' },
    'Tom Barrass:85:KD:37:32W,Jarman Impey:88:GD:4:32V,James Sicily:86:GD:6:32V,Lloyd Meek:84:RK:17:29V,Jai Newcombe:91:MID:3:26V,' +
      'Zach Merrett:91:MID:26:32V,Nick Watson:93:GF:5:22V,Jack Ginnivan:85:GF:33:25V,Ben King:87:KF:20:27V,Will Day:87:MID:12:26S,' +
      'Jack Gunston:86:KF:19:36V,Josh Battle:86:KD:24:29V,Josh Weddle:85:GD:23:23V,Connor Macdonald:84:GF:9:25V,Dylan Moore:84:GF:8:28V,' +
      'Josh Ward:84:MID:25:24V,Mitch Lewis:82:KF:2:29V'
  ],
  [
    'mel',
    'Melbourne',
    'Demons',
    { j: '#0F1131', t: '#CC2031', u: '#CC2031', s: '#0F1131', k: '#CC2031', p: 'yoke' },
    'Jake Lever:84:KD:8:31S,Jake Bowey:87:GD:17:25V,Christian Salem:84:GD:3:32V,Max Gawn:94:RK:11:36V,Kysaiah Pickett:92:MID:36:26W,' +
      'Jack Steele:85:MID:9:32x,Bayley Fritsch:84:GF:31:31V,Kade Chandler:82:GF:37:27S,Jacob van Rooyen:83:KF:2:24W,' +
      'Tom Sparrow:84:MID:32:27S,Harvey Langford:84:MID:5:21V,Harrison Petty:81:KD:35:28S,Ed Langdon:82:MID:15:31V,' +
      'Zane Duursma:80:GF:23:22V,Daniel Turner:80:KD:42:25V,Brody Mihocek:80:KF:14:34V,Caleb Windsor:80:MID:6:22V'
  ],
  [
    'nth',
    'North Melbourne',
    'Kangaroos',
    { j: '#FFFFFF', t: '#0055A5', u: '#0055A5', s: '#0055A5', k: '#FFFFFF', p: 'stripe' },
    'Charlie Comben:84:KD:30:26V,Nick Blakey:89:GD:7:27x,Caleb Daniel:85:GD:5:31S,Tristan Xerri:89:RK:38:28V,' +
      'Harry Sheezel:92:MID:3:23V,Luke Davies-Uniacke:90:MID:9:28V,Paul Curtis:85:GF:25:24V,Cam Zurhaar:84:GF:44:29x,' +
      "Nick Larkey:87:KF:20:29V,George Wardlaw:85:MID:6:23V,Finn O'Sullivan:84:MID:2:21V,Colby McKercher:84:GD:10:22x," +
      'Jy Simpkin:83:MID:12:29V,Luke Parker:83:MID:26:35V,Griffin Logue:80:KD:19:29W,Cooper Trembath:77:KF:47:21V,' +
      'Jack Darling:77:KF:27:35W'
  ],
  [
    'por',
    'Port Adelaide',
    'Power',
    { j: '#15151A', t: '#00A3B2', u: '#FFFFFF', s: '#15151A', k: '#15151A', p: 'chev' },
    'Aliir Aliir:88:KD:21:33x,Kane Farrell:85:GD:6:28V,Miles Bergman:84:GD:14:26V,Jordon Sweet:84:RK:24:29S,' +
      'Jason Horne-Francis:91:MID:18:24S,Connor Rozee:89:MID:1:27S,Joe Berry:81:GF:5:21V,Joe Richards:82:GF:35:28V,' +
      'Mitch Georgiades:88:KF:19:26W,Jase Burgoyne:85:MID:7:24S,Ollie Wines:83:MID:16:33V,Willem Drew:83:MID:28:29V,' +
      'Darcy Byrne-Jones:81:GF:33:32V,Luke Pedlar:79:GF:23:25S,Jack Lukosius:80:KF:12:27S,Esava Ratugolea:79:KD:27:29x,' +
      'Dougie Cochrane:78:MID:10:19S'
  ],
  [
    'ric',
    'Richmond',
    'Tigers',
    { j: '#17171B', t: '#FFD200', u: '#FFD200', s: '#17171B', k: '#17171B', p: 'sash' },
    'Noah Balta:82:KD:21:28V,Nick Vlastuin:84:GD:1:33V,Jayden Short:84:GD:15:31V,Toby Nankervis:82:RK:25:33x,Tim Taranto:85:MID:14:29V,' +
      'Jack Ross:82:MID:5:27V,Seth Campbell:80:GF:44:22x,Rhyan Mansell:78:GF:31:27x,Tom Lynch:81:KF:19:35V,Sam Lalor:82:MID:2:21V,' +
      'Jacob Hopper:81:MID:22:30x,Kieren Briggs:81:RK:20:28x,Jonty Faull:78:KF:16:21V,Ben Miller:79:KD:46:28W,Taj Hotton:78:GF:7:21V,' +
      'Sam Grlj:76:GD:3:19V,Luke Trainor:77:KD:4:21V'
  ],
  [
    'stk',
    'St Kilda',
    'Saints',
    { j: '#ED0F05', t: '#FFFFFF', u: '#15151A', s: '#15151A', k: '#15151A', p: 'panel' },
    'Callum Wilkie:91:KD:44:31S,Jack Sinclair:88:GD:35:32V,Brad Hill:85:GD:8:34W,Tom De Koning:85:RK:12:28V,' +
      'Nasiah Wanganeen-Milera:93:MID:7:24S,Hugo Garcia:84:MID:29:21V,Max Hall:88:GF:42:25V,Jake Stringer:80:GF:17:33V,' +
      'Max King:84:KF:22:27V,Marcus Windhager:83:MID:37:24V,Darcy Wilson:84:MID:21:22V,Mitch Owens:82:KF:10:24V,Liam Ryan:81:GF:3:31W,' +
      'Jack Silvagni:81:KD:1:29V,Alix Tauru:80:KD:31:21V,Mason Wood:80:MID:32:34V,Sam Marshall:77:MID:20:20V'
  ],
  [
    'syd',
    'Sydney',
    'Swans',
    { j: '#FFFFFF', t: '#ED171F', u: '#ED171F', s: '#ED171F', k: '#ED171F', p: 'yoke' },
    'Tom McCartin:86:KD:30:28V,Matthew Roberts:84:GD:34:24S,Riley Bice:83:GD:26:27V,Brodie Grundy:91:RK:4:33S,' +
      'Isaac Heeney:95:MID:5:31x,Errol Gulden:92:MID:21:25x,Tom Papley:84:GF:11:31V,Braeden Campbell:82:GF:16:25x,' +
      'Charlie Curnow:93:KF:35:30V,Chad Warner:91:MID:1:26W,James Rowbottom:84:MID:8:27V,Justin McInerney:85:MID:27:27V,' +
      'Logan McDonald:81:KF:6:25W,Hayden McLean:80:KF:2:28V,Lewis Melican:81:KD:43:31V,Jesse Dattoli:81:GF:23:20V,Jake Lloyd:81:GD:44:34V'
  ],
  [
    'wce',
    'West Coast',
    'Eagles',
    { j: '#003087', t: '#F2A900', u: '#F2A900', s: '#003087', k: '#003087', p: 'yoke' },
    'Reuben Ginbey:82:KD:7:23W,Brandon Starcevich:83:GD:37:28W,Liam Duggan:81:GD:14:31V,Bailey Williams:82:RK:32:27V,' +
      'Harley Reid:89:MID:9:22V,Tim Kelly:83:MID:11:33W,Liam Baker:82:GF:3:29W,Jack Graham:80:GF:4:29S,Jake Waterman:85:KF:2:29W,' +
      'Jack Viney:82:MID:15:33S,Trent Rivers:83:MID:24:26W,Willem Duursma:81:MID:1:20V,Elliot Yeo:80:MID:6:34W,' +
      'Jobe Shanahan:79:KF:20:21x,Cooper Duff-Tytler:78:KF:19:20V,Tom McCarthy:83:GD:42:26S,Rhett Bazzo:77:KD:38:24W'
  ],
  [
    'wbd',
    'Western',
    'Bulldogs',
    { j: '#0039A6', t: '#D50032', u: '#FFFFFF', s: '#0039A6', k: '#D50032', p: 'band' },
    "James O'Donnell:83:KD:18:25V,Bailey Dale:87:GD:31:31V,Bailey Williams:83:GD:34:30S,Tim English:87:RK:44:30W," +
      'Marcus Bontempelli:97:MID:4:32V,Zak Butters:94:MID:1:27V,Rhylee West:84:GF:14:27V,Cody Weightman:84:GF:3:26V,' +
      'Sam Darcy:91:KF:10:24V,Ed Richards:92:MID:20:28V,Aaron Naughton:88:KF:33:28W,Joel Freijah:84:MID:22:22V,' +
      'Ryley Sanders:83:MID:9:22x,Matt Kennedy:85:MID:8:30x,Jordon Butts:82:KD:12:28V,Rory Lobb:81:KD:7:34W,Arthur Jones:78:GF:38:24W'
  ]
];
FL.DATA_NOTE = 'Line-ups: afl.com.au best 23 for 2027 and the Zero Hanger list of moves, read 25 Dec 2026.';
FL.MOVES28 = []; // moves already confirmed for 2028: [player, from, to]. None were when this was written
// The 19th club starts in 2028. These eight have really signed; the others are made up until the Devils sign their own.
FL.PNG = {
  id: 'tas',
  city: 'Tasmania',
  name: 'Devils',
  kit: { j: '#12402B', t: '#B5122E', u: '#F6C945', s: '#12402B', k: '#12402B', p: 'yoke' },
  squad: [
    'Tom Hollis*:80:KD:12:27x',
    'Riley Stratford:78:GD:8:18V',
    'Beau Rourke*:79:GD:5:26x',
    'Axel Walsh:79:RK:20:18W',
    'Griffin Barker:80:MID:4:18V',
    'Hugh McCallum:78:MID:1:19x',
    'Angus Brown:77:GF:11:18V',
    'Jack Corrigan*:80:GF:7:28x',
    'Jake Miller:80:KF:9:18V',
    'Nate Jenkins:78:KF:19:18V',
    'Baxter Sruk:77:MID:14:18V',
    'Darcy Quinn*:81:MID:3:27V',
    'Will Harper*:79:MID:21:25S',
    'Oscar Brennan*:77:GD:16:24x',
    'Sam Drummond*:78:KD:25:29W',
    'Eli Prior*:76:GF:28:23x',
    'Noah Stirling*:76:RK:30:30S'
  ]
};
