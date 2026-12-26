// State of Origin sides, personalities and the names used for made-up juniors. Ages and states of the real players are in data.js.
window.FL = window.FL || {};
FL.ORIGIN = {
  V: {
    name: 'Victoria',
    nick: 'Big V',
    city: 'Victoria',
    short: 'VIC',
    kit: { j: '#0B1F4B', t: '#FFFFFF', u: '#FFFFFF', s: '#0B1F4B', k: '#0B1F4B', p: 'v' }
  },
  W: {
    name: 'Western Australia',
    nick: 'Sandgropers',
    city: 'Western Australia',
    short: 'WA',
    kit: { j: '#FFC72C', t: '#15151A', u: '#15151A', s: '#15151A', k: '#FFC72C', p: 'yoke' }
  },
  S: {
    name: 'South Australia',
    nick: 'Croweaters',
    city: 'South Australia',
    short: 'SA',
    kit: { j: '#C8102E', t: '#FFC72C', u: '#0B2B55', s: '#0B2B55', k: '#C8102E', p: 'v' }
  }
};
// The real fixtures: one Origin match each February. Home side first, then the ground; careers repeat the three after 2029
FL.ORIGIN_YEARS = [
  ['W', 'S', 'optus'],
  ['S', 'V', 'adel'],
  ['W', 'V', 'optus']
];
FL.TRAITS = {
  clutch: ['Big game player', 'Lifts in finals, Origin and tight finishes'],
  nervy: ['Feels pressure', 'Drops a little in big moments'],
  streak: ['Momentum player', 'Good plays lift him more'],
  leader: ['Leader', 'Keeps the team steady after mistakes']
};
FL.NAMES = {
  first: (
    'Jack Cooper Tyson Levi Kai Noah Isaac Riley Tom Jayden Lenny Archie Malakai Eli Zac Harrison Lachie Bodie Koen Darcy Hamish Ethan ' +
    'Mason Hugo Angus Ty Beau Nate Reuben Jai Sam Will Oscar Finn Billy Charlie Caleb Marcus Blake Connor'
  ).split(' '),
  last: (
    'Harper Tamou Wilkes Fonti Marsh Dawes Tallis Reidy Carver Lowen Bennett Vance Pike Corrigan Moloney Hayward Stirling Tolman ' +
    'Brennan Kingsley Lowe Farrugia Madden Whitton Seddon Dunne Hollis Tully Rourke Nolan Barlow Fraser Quinn Tupper Ashby Langley ' +
    'Gale Savage Drummond Nash Prior Keane'
  ).split(' ')
};
