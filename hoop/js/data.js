// The 30 teams and their players. One line per player: number, name, position (1 PG .. 5 C), overall, look.
// Look: skin 0 light .. 3 dark, then hair (s short, b shaved, d braids, a afro, l long), B beard, H headband; then style of play (T shooter, D defender, K dunker).
window.HL = window.HL || {};
window.FL = window.FL || {};
FL.rng = (s) => () => {
  s |= 0;
  s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
(() => {
  // id: city | name | conference | jersey trim shorts | wood paint
  const T = `ATL:Atlanta|Hawks|E|#D8232F #FDB927 #D8232F
BOS:Boston|Celtics|E|#0B8A45 #FFFFFF #0B8A45
BKN:Brooklyn|Nets|E|#F4F4F4 #1A1A22 #F4F4F4
CHA:Charlotte|Hornets|E|#10909F #2A1B78 #10909F
CHI:Chicago|Bulls|E|#D01536 #17151E #D01536
CLE:Cleveland|Cavaliers|E|#860038 #FDBB30 #860038
DET:Detroit|Pistons|E|#1D48C4 #E0233A #1D48C4
IND:Indiana|Pacers|E|#FDBB30 #12326E #FDBB30
MIA:Miami|Heat|E|#1E1A22 #D0184A #1E1A22
MIL:Milwaukee|Bucks|E|#0B5A2C #EEE1C6 #0B5A2C
NYK:New York|Knicks|E|#1668BE #F58426 #1668BE
ORL:Orlando|Magic|E|#1080CC #14121C #1080CC
PHI:Philadelphia|76ers|E|#1B4FA8 #ED2A48 #1B4FA8
TOR:Toronto|Raptors|E|#CE1141 #C9CDD6 #1A1720
WAS:Washington|Wizards|E|#FFFFFF #E0233A #14306B
DAL:Dallas|Mavericks|W|#0A5EB0 #B8C4CA #0A5EB0
DEN:Denver|Nuggets|W|#14305E #FEC524 #14305E
GSW:Golden State|Warriors|W|#1D48A0 #FFC72C #1D48A0
HOU:Houston|Rockets|W|#D01536 #D4D8DE #D01536
LAC:LA|Clippers|W|#F4F4F4 #D01F3C #23479A
LAL:Los Angeles|Lakers|W|#FDB927 #5A2A8C #FDB927
MEM:Memphis|Grizzlies|W|#5D7FBC #17204E #5D7FBC
MIN:Minnesota|Timberwolves|W|#12305A #7CC427 #12305A
NOP:New Orleans|Pelicans|W|#12264E #C9A86A #12264E
OKC:Oklahoma City|Thunder|W|#0F86D0 #F2542D #0F86D0
PHX:Phoenix|Suns|W|#3B2391 #F0752A #3B2391
POR:Portland|Trail Blazers|W|#1C1A22 #E03A3E #1C1A22
SAC:Sacramento|Kings|W|#5F3190 #C5CBD2 #5F3190
SAS:San Antonio|Spurs|W|#1A1A20 #C4CED4 #1A1A20
UTA:Utah|Jazz|W|#4A2C91 #7CC4F0 #4A2C91`;
  const R = {
    ATL:
      '3 McCollum 1 81 2sBT,7 Alexander-Walker 2 83 2dT,5 Daniels 3 83 1sD,1 J. Johnson 4 88 2dK,17 Okongwu 5 82 2dH,4 Flemings 1 75 2a,' +
      '0 Dort 2 79 3sD,2 A. Wiggins 3 77 2s,8 Finney-Smith 4 75 2sBD,31 Landale 5 73 0sB',
    BOS:
      '9 White 1 85 1bBD,11 Pritchard 2 82 0sT,13 George 3 84 2sBT,0 Tatum 4 93 2aB,4 Robinson 5 79 3sBD,28 González 2 73 1sD,' +
      '55 Scheierman 2 73 0sBT,30 Hauser 3 75 0sT,45 Conley 1 71 2s,88 Queta 5 78 2lBK',
    BKN:
      '0 Brown Jr. 1 77 2a,8 Dëmin 2 76 0sT,7 Murphy III 3 85 2sT,30 Randle 4 84 2sB,20 Sharpe 5 78 2d,10 Traoré 1 74 2d,' +
      '12 Poole 2 76 1aT,4 Powell 3 71 2dK,21 Clowney 4 75 2d,13 M. Wagner 5 75 0lB',
    CHA:
      '3 White 1 82 1aBT,7 Knueppel 2 84 0sT,24 B. Miller 3 85 2dT,0 Reid 4 82 1sBT,14 Diabaté 5 78 3dK,17 Schröder 1 75 2sB,' +
      "8 Allen 2 78 0sBT,4 S. James 3 73 2sD,00 O'Neale 4 74 2sBT,11 Kalkbrenner 5 76 0sD",
    CHI:
      '3 Giddey 1 84 0l,24 Powell 2 82 2sBT,14 Buzelis 3 81 0lK,8 C. Wilson 4 79 2aK,9 Claxton 5 78 2aBD,30 T. Jones 1 76 2s,' +
      '7 Hield 2 75 2sT,35 Okoro 3 74 2sD,44 P. Williams 4 72 2d,25 J. Smith 5 77 2dBT',
    CLE:
      '1 Harden 1 86 2sBT,45 Mitchell 2 93 2sBK,8 P. Watson 3 81 2dD,4 Mobley 4 88 2sD,31 J. Allen 5 84 2aBK,9 C. Porter Jr. 1 73 2d,' +
      '5 Merrill 2 77 0sT,20 Tyson 3 77 1a,33 Hezonja 4 73 0sB,3 Bryant 5 72 2dB',
    DET:
      '2 Cunningham 1 93 2dB,55 D. Robinson 2 78 1sBT,9 A. Thompson 3 83 2dDK,20 J. Collins 4 79 2sK,0 Duren 5 86 2sK,24 Jenkins 1 76 2s,' +
      '17 Joe 2 77 1sBT,5 Holland 3 75 2dD,27 Huerter 4 74 0lT,7 P. Reed 5 77 2d',
    IND:
      '0 Haliburton 1 90 1sT,2 Nembhard 2 81 2sB,23 Nesmith 3 79 2sBT,43 Siakam 4 87 3s,40 Zubac 5 84 0sB,9 McConnell 1 76 0sB,' +
      '26 B. Sheppard 2 73 0sBT,10 Oubre Jr. 3 78 2dK,1 Toppin 4 77 2sK,32 Huff 5 75 0sBT',
    MIA:
      '2 Da. Mitchell 1 78 2dD,11 K. Thompson 2 77 1sBHT,22 Wiggins 3 80 2sD,7 Antetokounmpo 4 95 3sBK,13 Adebayo 5 87 3sD,' +
      '12 D. Smith 1 73 1sB,9 Larsson 2 76 0s,10 Hardaway Jr. 3 76 2sBT,95 Portis 4 78 2sB,8 Richards 5 72 3s',
    MIL:
      '13 Rollins 1 80 2sD,11 Herro 2 84 0sT,24 Jaquez Jr. 3 79 1l,18 Kuzma 4 76 1sB,3 Turner 5 80 2sBT,0 Burries 1 77 2s,' +
      '20 A. Green 2 76 0sBT,15 Ament 3 75 2a,21 Dieng 4 73 2s,9 Ware 5 80 2dK',
    NYK:
      '11 Brunson 1 94 1sB,25 Mi. Bridges 2 83 2sD,3 Hart 3 80 2sB,8 Anunoby 4 86 3sBD,32 Towns 5 90 1sBT,5 Alvarado 1 75 1sBD,' +
      '2 McBride 2 78 2sT,44 Shamet 3 75 1sT,51 Diawara 4 72 3s,0 Drummond 5 74 2sB',
    ORL:
      '4 Suggs 1 82 2dD,3 Bane 2 85 2sBT,22 F. Wagner 3 87 0sB,5 Banchero 4 88 1s,34 Carter Jr. 5 79 2sB,0 Black 1 79 2aD,' +
      '11 Richardson 2 73 2s,23 Da Silva 3 76 1s,8 Cain 4 72 2dK,9 Vučević 5 78 0sBT',
    PHI:
      '0 Maxey 1 92 2sT,77 Edgecombe 2 84 2dK,7 J. Brown 3 91 2sBK,23 L. James 4 90 2sBHK,21 Embiid 5 89 3sB,5 Simons 1 79 2aT,' +
      '1 Caldwell-Pope 2 74 2sBT,45 Wade 3 75 0sD,25 Barlow 4 74 2d,30 Bona 5 74 3sK',
    TOR:
      '5 Quickley 1 82 2sT,9 Barrett 2 82 2sB,2 Leonard 3 90 2dBD,4 Barnes 4 88 2dD,19 Poeltl 5 80 0lB,1 Shead 1 76 2sD,' +
      '14 Walter 2 76 2sT,77 Battle 3 74 2dT,30 Murray-Boyles 4 78 2sD,32 Jackson-Davis 5 74 1sK',
    WAS:
      '3 Young 1 88 1lBT,12 T. Johnson 2 78 2sT,4 Dybantsa 3 83 2sK,23 Davis 4 90 2sBD,20 Sarr 5 83 3sD,7 Carrington 1 75 2sT,' +
      '0 Coulibaly 2 77 3dD,18 K. George 3 79 1sT,22 Middleton 4 73 2sBT,8 Ayton 5 78 2sB',
    DAL:
      '11 Irving 1 88 2sBT,0 Christie 2 76 1sT,32 Flagg 3 89 0sK,25 Washington 4 80 2sBD,21 Gafford 5 79 2sBK,8 Sasser 1 74 2dT,' +
      '3 Marshall 2 78 2dB,10 Risacher 3 76 0lT,34 Aldama 4 77 0sBT,14 M. Johnson 5 75 2dK',
    DEN:
      '27 Murray 1 88 1sBT,0 Braun 2 79 0sK,23 C. Johnson 3 80 1sBT,8 Hachimura 4 79 2sT,15 Jokić 5 98 0sB,5 Ty. Jones 1 74 2s,' +
      '1 Strawther 2 73 1aT,10 DeRozan 3 80 2sB,24 Jones Jr. 4 75 2sDK,3 Bagley 5 75 2sK',
    GSW:
      '30 Curry 1 93 1sBT,2 Podziemski 2 79 0s,10 Butler 3 87 2dBD,23 D. Green 4 80 2sBD,7 Porziņģis 5 83 0sBT,8 Melton 1 76 2dD,' +
      '3 Richard 2 73 2s,1 Lendeborg 3 78 1a,15 Santos 4 76 1sB,20 Horford 5 76 2sBT',
    HOU:
      '5 VanVleet 1 81 2sBT,1 Am. Thompson 2 87 2dDK,7 Durant 3 92 2sBT,10 Smith Jr. 4 82 2sT,28 Şengün 5 89 0sB,15 R. Sheppard 1 79 0sT,' +
      '36 Smart 2 75 2dBD,31 Bogdanović 3 73 0sBT,17 Eason 4 78 2dD,12 Adams 5 76 1lB',
    LAC:
      '10 Garland 1 85 1sBT,4 Sanders 2 75 2s,7 Ingram 3 85 2sB,32 Gordon 4 82 2sBK,11 B. Lopez 5 77 1sBT,1 Wagler 1 76 0s,' +
      '31 Strus 2 76 0sBT,9 Dick 3 74 0sT,23 I. Jackson 4 73 2dK,14 Niederhäuser 5 72 1s',
    LAL:
      '77 Dončić 1 96 0sBT,15 Reaves 2 86 0lT,4 Thybulle 3 74 2dBD,12 LaRavia 4 75 0sB,14 Kessler 5 81 0sBD,10 Sexton 1 78 2sB,' +
      '5 Grimes 2 78 2sBT,11 Z. Williams 3 74 2d,2 Vanderbilt 4 74 2dD,54 Mamukelashvili 5 76 0sBT',
    MEM:
      '2 Jerome 1 80 0sBT,23 Coward 2 79 2dT,0 Wells 3 76 1sBT,27 Boozer 4 81 2s,14 Edey 5 81 1s,1 Pippen Jr. 1 76 2a,' +
      '24 Spencer 2 76 0sBT,45 GG Jackson 3 75 2dK,3 J. Grant 4 78 2sB,28 Stewart 5 76 2dBD',
    MIN:
      '1 Ball 1 87 1lT,5 Edwards 2 94 2sBK,3 McDaniels 3 82 2dD,24 Kuminga 4 79 3sK,27 Gobert 5 82 2sBD,13 Dosunmu 1 78 3s,' +
      '8 Hyland 2 74 2dT,4 Shannon Jr. 3 74 2d,41 Lyles 4 74 2sB,19 Beringer 5 73 2sD',
    NOP:
      '0 Fears 1 78 2s,2 H. Jones 2 78 2dBD,5 M. Porter Jr. 3 85 1sT,1 Williamson 4 87 2sBK,21 Missi 5 76 3sK,4 Ja. Green 1 80 2sK,' +
      '24 Mathurin 2 79 3s,41 Bey 3 79 2sBT,17 Matković 4 73 0sB,22 Queen 5 79 2dB',
    OKC:
      '2 Gilgeous-Alexander 1 98 2dB,25 A. Mitchell 2 81 2s,8 J. Williams 3 89 2s,7 Holmgren 4 88 0sD,55 Hartenstein 5 83 0lB,' +
      '3 McCain 1 78 1sT,22 C. Wallace 2 79 2sBD,9 Caruso 3 79 0bBHD,6 Jay. Williams 4 75 2sBT,15 Mara 5 74 0s',
    PHX:
      '12 Gillespie 1 77 0sBT,15 Booker 2 90 1sBT,3 Brooks 3 80 1sBD,22 Ml. Bridges 4 81 2sK,10 Maluach 5 76 3sK,4 D. Murray 1 79 2dD,' +
      '23 Goodwin 2 75 2sBD,0 R. Dunn 3 75 2sD,20 Fleming 4 73 2s,11 Ighodaro 5 75 2a',
    POR:
      '0 Lillard 1 86 2sBT,1 Morant 2 86 2dK,33 Camara 3 80 2sD,8 Avdija 4 87 0lB,23 Clingan 5 82 0sD,00 Henderson 1 78 2sK,' +
      '5 Holiday 2 78 2dBD,27 Krejčí 3 73 0sT,16 Yang 4 73 0s,35 R. Williams 5 76 2dK',
    SAC:
      '5 Acuff Jr. 1 78 2s,8 LaVine 2 82 1sBT,13 K. Murray 3 80 2sD,15 Hunter 4 79 2sB,11 Sabonis 5 85 0sB,0 Monk 1 79 2dT,' +
      '29 Plowden 2 73 2sT,33 Karaban 3 73 0sT,9 Achiuwa 4 75 3s,42 Raynaud 5 77 0s',
    SAS:
      '4 Fox 1 88 2dB,5 Castle 2 85 2aD,24 Vassell 3 81 2sT,3 K. Johnson 4 80 2sB,1 Wembanyama 5 98 2sD,2 Harper 1 84 2s,' +
      '30 Champagnie 2 78 1sBT,11 C. Bryant 3 75 1sK,23 T. Harris 4 77 2sB,7 Kornet 5 76 0sB',
    UTA:
      '3 Ke. George 1 84 1sT,22 Peterson 2 84 2s,19 Bailey 3 80 2dK,23 Markkanen 4 87 0sBT,20 J. Jackson Jr. 5 86 2dD,8 Collier 1 76 2a,' +
      '5 Jo. Green 2 73 1sBT,28 Sensabaugh 3 76 2sT,2 Filipowski 4 77 0sB,30 Nurkić 5 76 0sB'
  };
  // listed height in inches / weight in pounds, in the order of the lines above (source: alexnoob/BasketBall-GM-Rosters)
  const HW = Object.fromEntries(
    `ATL:75/190 77/205 79/199 81/219 80/235 75/175 75/215 76/200 79/220 83/255
BOS:76/190 73/195 80/220 80/210 84/240 78/200 79/205 79/217 73/175 84/248
BKN:75/165 81/200 80/206 80/250 83/265 76/185 76/194 78/200 82/210 83/245
CHA:76/195 77/215 81/200 81/264 82/210 73/172 76/198 78/220 77/226 85/257
CHI:80/205 75/215 81/190 81/205 83/215 73/185 76/220 78/225 79/215 82/215
CLE:77/220 75/215 80/200 83/215 83/243 74/178 76/205 79/215 80/215 82/248
DET:78/220 79/215 79/215 81/235 81/220 75/165 76/165 80/200 79/190 81/210
IND:77/185 76/190 77/215 80/230 84/240 73/190 78/190 79/203 81/220 85/240
MIA:72/202 78/215 79/197 83/242 81/255 75/200 77/215 77/205 82/250 84/245
MIL:76/180 77/195 79/225 81/221 83/250 76/200 76/190 81/190 81/195 84/210
NYK:73/190 78/209 77/215 79/232 83/248 72/179 73/195 76/190 81/225 82/279
ORL:77/205 77/215 82/220 81/250 82/270 79/185 72/180 81/220 79/191 82/260
PHI:74/200 77/180 78/223 81/250 84/280 75/181 77/204 81/228 81/215 82/235
TOR:75/190 78/214 79/225 79/225 85/245 73/195 78/180 79/220 79/245 81/245
WAS:73/164 77/190 81/200 82/253 85/217 77/190 80/180 80/205 79/222 83/250
DAL:74/195 79/184 80/205 79/230 81/234 74/195 79/220 80/215 83/215 81/235
DEN:75/215 78/205 80/210 80/230 83/284 72/196 79/205 78/220 78/210 83/235
GSW:74/185 77/205 79/230 78/230 87/240 74/200 76/206 81/235 80/209 81/240
HOU:73/197 79/215 82/240 82/210 82/243 75/180 76/220 78/220 80/215 83/265
LAC:73/192 81/207 79/190 80/235 84/282 78/180 77/215 79/205 82/205 83/242
LAL:79/230 77/197 77/200 80/235 83/245 73/190 76/210 80/185 81/214 81/240
MEM:77/195 78/206 80/205 81/235 88/305 73/185 76/205 81/210 80/210 80/250
MIN:78/180 76/225 81/185 79/225 85/258 76/200 74/169 78/215 81/234 82/230
NOP:76/190 78/206 82/218 79/284 84/235 76/186 79/195 79/215 82/231 82/250
OKC:77/180 77/190 78/205 83/195 84/250 75/195 76/195 77/186 82/240 87/240
PHX:75/190 77/206 79/225 78/225 86/253 76/180 75/200 80/216 81/240 83/235
POR:74/195 75/174 80/220 81/210 86/265 75/180 75/205 80/195 85/249 81/237
SAC:74/175 77/200 80/215 80/225 83/240 75/200 78/216 80/220 80/225 85/250
SAS:75/185 78/215 77/200 78/220 88/230 78/215 80/220 80/215 80/226 86/250
UTA:77/205 77/195 79/200 84/240 83/242 75/210 77/200 78/235 83/230 83/290`
      .split('\n')
      .map((l) => [
        l.slice(0, 3),
        l
          .slice(4)
          .split(' ')
          .map((q) => q.split('/').map(Number))
      ])
  );
  HL.TEAMS = {};
  HL.IDS = [];
  T.split('\n').forEach((l) => {
    const [id, r] = [l.slice(0, 3), l.slice(4)],
      [city, name, conf, k] = r.split('|'),
      [j, t, s] = k.split(' ');
    HL.TEAMS[id] = { id, city, name, full: `${city} ${name}`, conf, kit: { j, t, s, k: '#FFFFFF' } };
    HL.IDS.push(id);
  });
  // ratings: ins finishing, mid mid-range, thr threes, hnd ball handling, pas passing, reb rebounds, def defence, blk blocks, spd speed, dnk dunks
  HL.ATTR = ['ins', 'mid', 'thr', 'hnd', 'pas', 'reb', 'def', 'blk', 'spd', 'dnk'];
  HL.ATTRN = {
    ins: 'Inside',
    mid: 'Mid-range',
    thr: 'Threes',
    hnd: 'Handling',
    pas: 'Passing',
    reb: 'Rebounds',
    def: 'Defence',
    blk: 'Blocks',
    spd: 'Speed',
    dnk: 'Dunks'
  };
  HL.POSN = { 1: 'Point guard', 2: 'Shooting guard', 3: 'Small forward', 4: 'Power forward', 5: 'Centre' };
  HL.POSS = { 1: 'PG', 2: 'SG', 3: 'SF', 4: 'PF', 5: 'C' };
  const W = {
    1: { hnd: 0.22, pas: 0.22, thr: 0.18, mid: 0.1, ins: 0.1, spd: 0.1, def: 0.08 },
    2: { thr: 0.24, mid: 0.16, hnd: 0.14, ins: 0.14, def: 0.12, spd: 0.1, pas: 0.1 },
    3: { thr: 0.17, ins: 0.18, mid: 0.14, def: 0.17, reb: 0.1, spd: 0.1, dnk: 0.07, hnd: 0.07 },
    4: { ins: 0.24, reb: 0.2, def: 0.16, blk: 0.1, thr: 0.1, mid: 0.1, dnk: 0.1 },
    5: { reb: 0.26, ins: 0.24, blk: 0.22, def: 0.16, dnk: 0.12 }
  };
  const B = {
    1: { ins: -4, mid: 1, thr: 1, hnd: 5, pas: 4, reb: -28, def: -5, blk: -38, spd: 4, dnk: -18 },
    2: { ins: -1, mid: 2, thr: 2, hnd: 0, pas: -5, reb: -24, def: -2, blk: -32, spd: 2, dnk: -6 },
    3: { ins: 1, mid: 0, thr: -1, hnd: -5, pas: -8, reb: -10, def: 1, blk: -20, spd: 0, dnk: 1 },
    4: { ins: 2, mid: -5, thr: -9, hnd: -14, pas: -13, reb: 2, def: 1, blk: -6, spd: -6, dnk: 3 },
    5: { ins: 2, mid: -14, thr: -26, hnd: -26, pas: -18, reb: 3, def: 0, blk: 2, spd: -13, dnk: 2 }
  };
  const TAG = { T: { thr: 7, mid: 3, dnk: -5, def: -3 }, D: { def: 8, blk: 5, mid: -5, thr: -4 }, K: { dnk: 9, ins: 4, spd: 2, thr: -6 } };
  const lim = (v, a = 20, b = 99) => Math.max(a, Math.min(b, Math.round(v)));
  HL.ovr = (a, pos) => Math.round(Object.entries(W[pos]).reduce((s, [k, w]) => s + a[k] * w, 0));
  const hash = (HL.hash = (s) => {
    let h = 2166136261;
    for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619);
    return h >>> 0;
  });
  HL.make = (pos, target, r, tags = '') => {
    const a = {};
    for (const k of HL.ATTR) a[k] = target + B[pos][k] + (r() - 0.5) * 6 + [...tags].reduce((s, t) => s + ((TAG[t] || {})[k] || 0), 0);
    for (let i = 0; i < 4; i++) {
      const d = target - HL.ovr(Object.fromEntries(Object.entries(a).map(([k, v]) => [k, lim(v)])), pos);
      if (!d) break;
      for (const k in W[pos]) a[k] += d;
    }
    for (const k in a) a[k] = lim(a[k]);
    return a;
  };
  // a passer from the middle, a shooter with size: the few players whose game does not look like their position
  const FIX = {
    Jokić: { pas: 98, mid: 92, thr: 82, hnd: 84, blk: 72 },
    Wembanyama: { blk: 99, thr: 84, mid: 86, hnd: 80, spd: 82 },
    Curry: { thr: 99 },
    Gobert: { blk: 95, reb: 96 },
    'Gilgeous-Alexander': { mid: 99, ins: 97 },
    Antetokounmpo: { ins: 98, dnk: 99, spd: 90, hnd: 82, thr: 62, mid: 74 },
    Haliburton: { pas: 98 },
    Dončić: { pas: 96, reb: 80 },
    Young: { pas: 96 },
    Towns: { thr: 91, mid: 88 },
    Sabonis: { pas: 86, reb: 96 },
    'L. James': { pas: 90, hnd: 88 },
    Durant: { mid: 97, blk: 74 },
    Morant: { dnk: 92, spd: 95 },
    Fox: { spd: 97 },
    Maxey: { spd: 96 },
    Porziņģis: { thr: 82, mid: 82 },
    'B. Lopez': { thr: 78 },
    Horford: { thr: 78 },
    Turner: { thr: 81 },
    'J. Jackson Jr.': { thr: 79, blk: 92 },
    Şengün: { pas: 86, hnd: 80, mid: 80 },
    'D. Green': { pas: 86, def: 92, thr: 64, mid: 62 },
    Edwards: { dnk: 95 },
    Embiid: { mid: 91, thr: 80 },
    Harden: { pas: 93 }
  };
  // build: -.5 slim .. 1.7 heavy, from the body mass of the listed height and weight
  HL.bulk = (inch, lb) => Math.max(-0.5, Math.min(1.7, ((703 * lb) / inch / inch - 24.6) / 4));
  // a shot of their own: quick release, fadeaway, step-back
  HL.SIG = Object.fromEntries(
    Object.entries({
      quick: ['Curry', 'K. Thompson', 'Knueppel', 'Pritchard', 'Hauser', 'Merrill', 'Huff'],
      fade: [
        'Durant',
        'DeRozan',
        'Booker',
        'Gilgeous-Alexander',
        'Leonard',
        'Ingram',
        'L. James',
        'Embiid',
        'Jokić',
        'Brunson',
        'Middleton',
        'Wembanyama',
        'Siakam'
      ],
      step: ['Dončić', 'Harden', 'Tatum', 'Lillard', 'Irving', 'Young', 'Mitchell', 'Cunningham', 'J. Brown', 'Butler', 'LaVine']
    }).flatMap(([k, l]) => l.map((n) => [n, k]))
  );
  const cache = {};
  HL.team = (id) => {
    if (cache[id]) return cache[id];
    const t = HL.TEAMS[id],
      squad = R[id].split(',').map((q, n) => {
        const m = q.match(/^(\d+) (.+) (\d) (\d+) (\d)([sbdal])(B?)(H?)([TDK]*)$/);
        if (!m) throw new Error('bad line ' + q);
        const [, num, name, p, o, sk, st, bd, hb, tags] = m,
          r = FL.rng(hash(id + name)),
          pos = +p,
          a = Object.assign(HL.make(pos, +o, r, tags), FIX[name] || {}),
          [inch, lb] = HW[id][n],
          cm = Math.round(inch * 2.54);
        return {
          num,
          name,
          pos,
          a,
          ovr: +o,
          cm,
          inch,
          lb,
          look: {
            skin: +sk,
            hair: +sk > 1 ? 1 : +sk ? (r() < 0.7 ? 1 : 0) : [0, 0, 3, 2][Math.floor(r() * 4)],
            style: st,
            beard: !!bd,
            band: !!hb,
            sleeve: r() < 0.3,
            bulk: HL.bulk(inch, lb),
            cm
          }
        };
      });
    return (cache[id] = { ...t, squad });
  };
  // the best five for the five positions
  HL.best = (squad) => {
    const used = new Set();
    return [1, 2, 3, 4, 5].map((s) => {
      let b = -1,
        bo = -1;
      squad.forEach((p, i) => {
        if (used.has(i)) return;
        const o = p.ovr - Math.abs(p.pos - s) * 9 + (i < 5 ? 2.5 : 0);
        if (o > bo) {
          bo = o;
          b = i;
        }
      });
      used.add(b);
      return b;
    });
  };
  HL.rate = (squad, l) => {
    const p = l.map((i) => squad[i]),
      av = (f) => Math.round(f.reduce((a, b) => a + b, 0) / f.length),
      s = p.map((x, i) => x.ovr - Math.abs(x.pos - i - 1) * 3);
    return {
      ovr: av(s),
      off: av(p.map((x) => Math.max(x.a.ins, x.a.mid, x.a.thr) * 0.7 + x.a.hnd * 0.3)),
      def: av(p.map((x) => Math.max(x.a.def, x.a.blk))),
      thr: av(p.map((x) => x.a.thr))
    };
  };
  HL.STR = {};
  for (const id of HL.IDS) {
    const s = HL.team(id).squad,
      l = HL.best(s),
      b = s.filter((_, i) => !l.includes(i));
    HL.STR[id] = (l.reduce((x, i) => x + s[i].ovr, 0) / 5) * 0.8 + (b.reduce((x, p) => x + p.ovr, 0) / b.length) * 0.2;
  }
})();
