// Clubs and 2027 line-ups. Edit a name or the number after ":" (overall rating) and the game follows.
// Ratings are estimates made for this game, not official numbers. Order = jersey 1 to 17.
// The jersey gives the position; a third value (name:rating:position) is for a bench man whose own position is another one.
window.FL = window.FL || {};
FL.POS = ['FB', 'W', 'C', 'C', 'W', 'FE', 'HB', 'PR', 'HK', 'PR', '2R', '2R', 'LK', 'HK', 'PR', '2R', 'PR'];
FL.POS_NAME = {
  FB: 'Fullback',
  W: 'Winger',
  C: 'Centre',
  FE: 'Five-eighth',
  HB: 'Halfback',
  PR: 'Prop',
  HK: 'Hooker',
  '2R': 'Second row',
  LK: 'Lock'
};
// id, city, name, jersey, trim, shorts, socks, hoops?, squad
FL.CLUBS = [
  [
    'bro',
    'Brisbane',
    'Broncos',
    '#7A1238',
    '#FFB81C',
    '#7A1238',
    '#FFB81C',
    0,
    'Reece Walsh:94,Deine Mariner:86,Kotoni Staggs:88,Dane Gagai:83,Josiah Karapani:83,Ezra Mam:87,Jonah Pezet:83,Mitch Barnett:87,' +
      'Billy Walters:81,Xavier Willison:83,Jordan Riki:85,Shawn Blore:82,Patrick Carrigan:92,Ben Hunt:85,Brendan Piakura:82:2R,' +
      'Aublix Tawha:75,Ben Talty:76'
  ],
  [
    'can',
    'Canberra',
    'Raiders',
    '#8CC63F',
    '#FFFFFF',
    '#1B2A5B',
    '#8CC63F',
    0,
    'Kaeo Weekes:88,Savelio Tamale:84,Matthew Timoko:84,Simi Sasagi:80,Xavier Savage:87,Ethan Strange:88,Ethan Sanders:82,' +
      'Joseph Tapine:91,Owen Pattie:80,Ata Mariota:80,Hudson Young:89,Noah Martin:79,Matty Nicholson:79,Malachi Smith:72,Zac Hosking:80:2R,' +
      'Joe Roddy:74,Lipoi Hopoi:74'
  ],
  [
    'bul',
    'Canterbury',
    'Bulldogs',
    '#FFFFFF',
    '#1B5FB5',
    '#1B5FB5',
    '#FFFFFF',
    0,
    'Connor Tracey:85,Jacob Kiraz:87,Matt Burton:87,Enari Tuala:78,Jethro Rinakama:77,Stephen Crichton:91,Lachlan Galvin:85,' +
      'Max King:85,Bailey Hayward:80,Leo Thompson:86,Viliame Kikau:88,Jacob Preston:87,Jaeman Salmon:80,Freddy Lussick:76,Harry Hayes:76,' +
      'Sitili Tupouniua:79,Alekolasimi Jones:74'
  ],
  [
    'sha',
    'Cronulla',
    'Sharks',
    '#1FA3DC',
    '#1A1A1A',
    '#1A1A1A',
    '#1FA3DC',
    1,
    'William Kennedy:86,Ronaldo Mulitalo:86,Michael Gabrael:75,KL Iro:82,Sam Stonestreet:82,Braydon Trindall:89,Nicho Hynes:88,' +
      'Addin Fonua-Blake:91,Blayke Brailey:89,Owen Trout:77,Briton Nikora:87,Teig Wilton:84,Jesse Colquhoun:79,Hohepa Puru:75,' +
      'Oregon Kaufusi:80,Billy Burns:79,Thomas Hazelton:81'
  ],
  [
    'dol',
    'Redcliffe',
    'Dolphins',
    '#D8232A',
    '#FFFFFF',
    '#D8232A',
    '#FFFFFF',
    0,
    'Hamiso Tabuai-Fidow:92,Tevita Naufahu:77,Herbie Farnworth:93,Jack Bostock:85,Selwyn Cobbo:89,George Williams:84,Isaiya Katoa:89,' +
      'Tom Flegler:84,Jeremy Marshall-King:84,Francis Molo:80,Kulikefu Finefeuiaki:85,Connelly Lemuelu:81,Max Plath:85,Kurt Donoghoe:79,' +
      "Sebastian Su'a:74,Morgan Knowles:82:LK,Felise Kaufusi:77"
  ],
  [
    'tit',
    'Gold Coast',
    'Titans',
    '#38A9E0',
    '#F6C21C',
    '#14305E',
    '#38A9E0',
    0,
    'Keano Kini:90,Max Feagai:76,AJ Brimson:86,Mawene Hiroti:79,Jojo Fifita:83,Jayden Campbell:87,Zane Harrison:78,' +
      "Tino Fa'asuamaleaui:91,Oliver Pascoe:75,Moeaki Fotuaika:85,Beau Fermor:86,Arama Hau:79,Chris Randall:81,Luke Sommerton:74," +
      'Kurtis Morrin:77,Klese Haas:78:PR,Adam Christensen:72:2R'
  ],
  [
    'man',
    'Manly',
    'Sea Eagles',
    '#6B1535',
    '#FFFFFF',
    '#FFFFFF',
    '#6B1535',
    1,
    'Tom Trbojevic:91,Lehi Hopoate:83,Tolutau Koula:90,Clayton Faulalo:78,Jason Saab:84,Luke Brooks:84,Joey Walsh:77,Jake Trbojevic:84,' +
      "Brandon Wakeham:76,Taniela Paseka:83,Haumole Olakau'atu:92,Ben Trbojevic:80,Caleb Navale:73,Jake Simpkin:76,Ethan Bullemor:79," +
      'Kobe Hetherington:79:LK,Kayliss Fatialofa:71'
  ],
  [
    'sto',
    'Melbourne',
    'Storm',
    '#4B2A84',
    '#F2C21A',
    '#4B2A84',
    '#4B2A84',
    0,
    "Sua Fa'alogo:89,Xavier Coates:89,Jack Howarth:82,Bronson Xerri:84,Jamayne Isaako:87,Cameron Munster:92,Jahrome Hughes:92," +
      'Josh King:83,Harry Grant:93,Stefano Utoikamanu:86,Cooper Clarke:77,Eliesa Katoa:89,Trent Loiero:86,Cooper Bai:73:LK,Kelma Tuilagi:78:2R,' +
      'Oryn Keeley:75,Ativalu Lisati:74'
  ],
  [
    'kni',
    'Newcastle',
    'Knights',
    '#1C4FA0',
    '#D8232A',
    '#1C4FA0',
    '#D8232A',
    1,
    'Kalyn Ponga:92,Greg Marzhew:84,Bradman Best:86,Fletcher Sharpe:87,Dominic Young:86,Sandon Smith:81,Dylan Brown:87,' +
      'Jacob Saifiti:81,Phoenix Crossland:83,Trey Mooney:80,Dylan Lucas:84,Jermaine McEwen:78,Mat Croker:80,Harrison Graham:72,' +
      'Cody Hopwood:74,Marata Niukore:80,Francis Manuleleua:73'
  ],
  [
    'war',
    'New Zealand',
    'Warriors',
    '#1E3A8A',
    '#35A852',
    '#1E3A8A',
    '#FFFFFF',
    0,
    'Taine Tuaupiki:81,Alofiana Khan-Pereira:84,Leka Halasima:87,Ali Leiataua:81,Will Warbrick:85,Chanel Harris-Tavita:83,' +
      'Tanah Boyd:82,James Fisher-Harris:91,Wayde Egan:89,Jackson Ford:85,Jacob Laban:79,Kurt Capewell:82,Erin Clark:90,Samuel Healey:75,' +
      'Demitric Vaimauga:80,Sam McIntyre:76,Tanner Stowers-Smith:75'
  ],
  [
    'cow',
    'North Queensland',
    'Cowboys',
    '#12284C',
    '#F7C600',
    '#FFFFFF',
    '#12284C',
    0,
    'Jaxon Purdue:86,Sione Katoa:83,Jesse Ramien:83,Tom Chester:80,Braidon Burns:79,Jake Clifford:81,Tom Dearden:92,Tom Gilbert:84,' +
      'Reed Mahoney:83,Jason Taumalolo:83,Heilum Luki:82,Jeremiah Nanai:84,Reuben Cotter:89,Soni Luke:76,Griffin Neame:80,Coen Hess:77,' +
      'Thomas Mikaele:77'
  ],
  [
    'eel',
    'Parramatta',
    'Eels',
    '#1B56B0',
    '#FFD200',
    '#1B56B0',
    '#FFD200',
    1,
    'Isaiah Iongi:87,Jordan Samrani:75,Will Penisini:84,Brian Kelly:79,Bailey Simonsson:81,Jarome Luai:89,Mitchell Moses:92,' +
      "J'maine Hopgood:84,Tallyn Da Silva:81,Junior Paulo:84,Jack Williams:82,Jaydn Su'A:83,Saxon Pryke:73,Kitione Kautoga:79:2R," +
      'Sam Tuivaiti:75,Luca Moretti:75:PR,Spencer Leniu:83'
  ],
  [
    'pan',
    'Penrith',
    'Panthers',
    '#1F1F1F',
    '#E6457A',
    '#1F1F1F',
    '#1F1F1F',
    0,
    "Dylan Edwards:94,Thomas Jenkins:90,Casey McLean:88,Paul Alamoti:84,Brian To'o:92,Blaize Talagi:88,Nathan Cleary:97,Moses Leota:87," +
      "Mitch Kenny:84,Lindsay Smith:85,Isaiah Papali'i:84,Liam Martin:87,Isaah Yeo:91,Jack Cogger:77:HB,Luke Garner:80:2R,Luron Patea:75," +
      'Billy Phillips:75'
  ],
  [
    'per',
    'Perth',
    'Bears',
    '#1A1A1A',
    '#D8232A',
    '#1A1A1A',
    '#D8232A',
    0,
    'Apa Twidle:75,Harry Newman:82,Sean Russell:81,Gehamat Shibasaki:85,Nick Meaney:82,Jack Cole:77,Toby Sexton:82,Liam Henry:79,' +
      'Tyran Wishart:84,Corey Horsburgh:87,Scott Sorensen:82,Josh Curran:84,Morgan Smithies:80,Siosifa Talakai:80:C,Mikolaj Oledzki:80,' +
      "James McDonnell:77,Iszac Fa'asuamaleaui:77"
  ],
  [
    'rab',
    'South Sydney',
    'Rabbitohs',
    '#14703C',
    '#D8232A',
    '#FFFFFF',
    '#14703C',
    1,
    'Jye Gray:86,Campbell Graham:86,Latrell Mitchell:91,Jack Wighton:84,Alex Johnston:89,Cody Walker:84,Ashton Ward:75,Payne Haas:95,' +
      'Brandon Smith:84,Tevita Tatola:80,David Fifita:87,Tallis Duncan:82,Cameron Murray:91,Peter Mamouzelos:77,Sean Keppie:77,' +
      'Lachlan Hubner:76,Euan Aitken:80:2R'
  ],
  [
    'dra',
    'St George Illawarra',
    'Dragons',
    '#FFFFFF',
    '#D8232A',
    '#FFFFFF',
    '#FFFFFF',
    0,
    'Scott Drinkwater:89,Phillip Sami:82,Daniel Atkinson:81,Moses Suli:82,Valentine Holmes:86,Kodi Nikorima:82,Luke Metcalf:88,' +
      'Toby Couchman:83,Jacob Liddle:80,Keaon Koloamatangi:89,Dylan Egan:80,Hamish Stewart:89,Ryan Couchman:80,Connor Watson:81,' +
      'Jacob Webster:72,Jacob Halangahu:74,Loko Pasifiki Tonga:76'
  ],
  [
    'roo',
    'Sydney',
    'Roosters',
    '#14305E',
    '#D8232A',
    '#FFFFFF',
    '#14305E',
    0,
    'James Tedesco:92,Reuben Garrick:86,Billy Smith:81,Robert Toia:89,Cody Ramsey:79,Hugo Savala:84,Sam Walker:90,Lindsay Collins:87,' +
      'Reece Robson:87,Naufahu Whyte:90,Salesi Foketi:77,Siua Wong:86,Victor Radley:87,Benaiah Ioelu:75,Egan Butcher:81:2R,Nat Butcher:81,' +
      'Braden Uele:74'
  ],
  [
    'tig',
    'Wests',
    'Tigers',
    '#1A1A1A',
    '#F58220',
    '#1A1A1A',
    '#F58220',
    1,
    'Jahream Bula:88,Josh Addo-Carr:87,Taylan May:85,Jake Averillo:82,Sunia Turuva:84,Latu Fainu:82,Adam Doueihi:84,Terrell May:91,' +
      'Apisai Koroisau:89,Alex Twal:81,Samuela Fainu:85,Kai Pearce-Paul:83,Kurt Mann:78,Fonua Pole:81:PR,Sione Fainu:78,Tyson Frizell:79,' +
      'Jayden Brailey:81:HK'
  ]
];
// short names for the scoreboard
FL.SHORT = {
  Broncos: 'BRI',
  Raiders: 'CAN',
  Bulldogs: 'CBY',
  Sharks: 'CRO',
  Dolphins: 'DOL',
  Titans: 'GLD',
  'Sea Eagles': 'MAN',
  Storm: 'MEL',
  Knights: 'NEW',
  Warriors: 'WAR',
  Cowboys: 'NQL',
  Eels: 'PAR',
  Panthers: 'PEN',
  Bears: 'PER',
  Rabbitohs: 'SOU',
  Dragons: 'SGI',
  Roosters: 'SYD',
  Tigers: 'WST',
  Chiefs: 'PNG',
  Maroons: 'QLD',
  Blues: 'NSW'
};
FL.DATA_NOTE = 'Line-ups: sportstralia.com.au 2027 team list and the NRL.com signings tracker, read 24 Dec 2026.';
// Moves already confirmed for 2028: player, from, to. Careers make them at the end of 2027.
FL.MOVES28 = [
  ['Harry Grant', 'sto', 'tit'],
  ['Cameron Munster', 'sto', 'rab'],
  ['Stefano Utoikamanu', 'sto', 'roo'],
  ['Matt Burton', 'bul', 'per'],
  ['Blaize Talagi', 'pan', 'cow'],
  ['Liam Martin', 'pan', 'can'],
  ['Bradman Best', 'kni', 'eel'],
  ['Tom Flegler', 'dol', 'cow'],
  ['Samuel Healey', 'war', 'dra'],
  ['AJ Brimson', 'tit', 'png'],
  ['Alex Johnston', 'rab', 'png'],
  ["Brian To'o", 'pan', 'png'],
  ['Jarome Luai', 'eel', 'png'],
  ['Sam Walker', 'roo', 'png'],
  ['Xavier Willison', 'bro', 'png'],
  ['Hudson Young', 'can', 'png'],
  ['Jeremiah Nanai', 'cow', 'png'],
  ['Connor Watson', 'dra', 'png'],
  ['Caleb Navale', 'man', 'png']
];
// The 19th club starts in 2028: kit, then its first squad. Somebody new to the game has rating, position, age in 2027 and Origin state.
FL.PNG = {
  id: 'png',
  city: 'Papua New Guinea',
  name: 'Chiefs',
  kit: { j: '#F0A800', t: '#C8102E', s: '#2A2A2E', k: '#C8102E', hoops: false },
  squad: [
    'AJ Brimson',
    'Alex Johnston',
    'Zac Lomax:87:C:27N',
    'Joseph Manu:88:C:31x',
    "Brian To'o",
    'Jarome Luai',
    'Sam Walker',
    'Matty Lees:85:PR:29x',
    'Connor Watson',
    'Xavier Willison',
    'Hudson Young',
    'Jeremiah Nanai',
    'Caleb Navale',
    'Gairo Voro:75:FB:24x',
    'Zac Laybutt:80:W:25Q',
    "Sean O'Sullivan:76:HB:29N",
    'Finley Glare:70:PR:21x'
  ]
};
// Quick Match line-ups with those moves made: jersey number, player (rating and position only for somebody new)
FL.LINEUPS28 = {
  bro: { 10: 'Preston Riki:75:PR' },
  man: { 13: 'Kobe Hetherington', 16: 'Davvy Moale:77:PR' },
  tit: { 3: 'Mawene Hiroti', 4: 'Jensen Taumoepeau:74:C', 9: 'Harry Grant', 14: 'Oliver Pascoe' },
  rab: { 5: 'Euan Aitken', 6: 'Cameron Munster', 17: 'Cody Walker' },
  roo: { 7: 'Toby Rodwell:72:HB', 10: 'Stefano Utoikamanu', 15: 'Naufahu Whyte', 17: 'Egan Butcher' },
  per: { 6: 'Matt Burton', 17: 'Jack Cole' },
  cow: {
    6: 'Blaize Talagi',
    8: 'Tom Flegler',
    10: 'Tom Gilbert',
    12: 'Coen Hess',
    14: 'Jake Clifford',
    16: 'Joe Chan:76:2R',
    17: 'Jason Taumalolo'
  },
  can: { 11: 'Zac Hosking', 12: 'Liam Martin', 15: 'Noah Martin' },
  eel: { 6: 'Ronald Volkman:76:FE', 4: 'Bradman Best', 16: 'Brian Kelly' },
  dra: { 14: 'Samuel Healey' },
  sto: { 6: 'Trent Toelau:74:FE', 9: 'Gabriel Satrick:73:HK', 10: 'Kelma Tuilagi', 15: 'Jack Hetherington:78:PR' },
  bul: { 3: 'Enari Tuala', 4: 'Connor Votano:74:C' },
  pan: { 5: 'Izack Tago:82:C', 6: 'Jack Cogger', 12: 'Luke Garner', 14: 'Jett Cleary:73:HB', 15: 'Liam Le Blanc:73:PR' },
  kni: { 3: 'Asu Kepaoa:76:C' },
  dol: { 8: 'Felise Kaufusi', 17: 'Elijah Rasmussen:73:PR' },
  war: { 14: 'Te Maire Martin:78:FE' }
};
