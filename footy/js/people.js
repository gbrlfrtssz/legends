// Age in 2027 and Origin state for each player, in jersey order (Q Queensland, N New South Wales, x neither).
// These are estimates for the game; edit freely.
window.FL = window.FL || {};
FL.PEOPLE = {
  bro: '24Q 23Q 28N 36Q 25Q 24Q 24N 33N 33Q 24x 27x 26N 29Q 37Q 24Q 24x 24Q',
  can: '25N 23N 27x 25N 24N 22N 22N 32x 23N 25N 28N 22N 23x 22x 30N 22N 22x',
  bul: '30N 25N 26N 28N 22Q 26N 21N 30N 25x 26x 31x 25N 28N 26N 25N 34x 23N',
  sha: '29N 27x 21N 26x 24N 27N 30N 31x 28N 27Q 29x 26N 25N 24N 27x 29N 27N',
  dol: '25Q 21Q 27x 23N 24Q 32x 23x 27Q 31x 32Q 23Q 28Q 25Q 24Q 22x 30x 34Q',
  tit: '22x 25N 28Q 27N 23Q 26Q 21Q 26Q 24Q 27Q 28Q 24x 31N 23N 25N 25Q 22Q',
  man: '30N 21N 24N 26x 26N 32N 20N 33N 28x 29x 28N 25N 22x 25N 26Q 28Q 23x',
  sto: '23x 26Q 24Q 26N 30x 32Q 32x 31N 29Q 26N 23N 27x 26Q 22Q 28x 23Q 24x',
  kni: '28Q 29x 25N 22N 25x 24N 26x 31N 26N 24N 26N 23N 27N 25Q 22N 30x 22N',
  war: '27x 25Q 21x 24x 28x 27x 26Q 31x 30N 28N 22x 33Q 29x 25N 23x 29N 23x',
  cow: '21Q 29N 30N 25Q 30N 29Q 26Q 26Q 28Q 33x 26Q 24Q 28Q 30x 26x 30Q 28x',
  eel: '23N 22N 24N 30N 28N 30N 32N 27Q 21N 33N 30N 29Q 22N 23N 22N 25N 26N',
  pan: '31N 25N 21x 23N 28N 21N 29N 31x 28N 26N 28x 30N 32N 29N 31N 23N 22N',
  per: '26x 26x 24N 28Q 29N 23N 25Q 25N 27N 28Q 33x 27N 26x 29N 28x 27x 23Q',
  rab: '23N 27N 29N 33N 32N 37N 22N 27N 30x 30x 26Q 24N 29N 25N 29N 23N 31N',
  dra: '29N 29Q 25Q 28N 31Q 32x 28N 23N 30N 28N 22N 23N 23N 30N 23x 22N 25Q',
  roo: '34N 29N 27N 22Q 26N 23N 24Q 30Q 28N 24x 22x 23N 28N 23x 26N 29N 27x',
  tig: '24x 31N 25N 26N 24x 21N 28N 27N 34N 30N 22N 25x 33Q 24x 25N 35N 30N'
};
FL.ORIGIN = {
  Q: { name: 'Maroons', city: 'Queensland', kit: { j: '#6B0F2A', t: '#FFFFFF', s: '#6B0F2A', k: '#6B0F2A' } },
  N: { name: 'Blues', city: 'New South Wales', kit: { j: '#6CB4E8', t: '#14305E', s: '#14305E', k: '#6CB4E8' } }
};
FL.TRAITS = {
  clutch: ['Big game player', 'Lifts in finals, Origin and tight finishes'],
  nervy: ['Feels pressure', 'Drops a little in big moments'],
  streak: ['Momentum player', 'Good plays lift him more'],
  leader: ['Leader', 'Keeps the team steady after mistakes']
};
FL.NAMES = {
  first: (
    'Jack Cooper Tyson Levi Kai Noah Isaac Riley Tom Jayden Sione Tevita Malakai Eli Zac Harrison Lachie Bodie Koen Darcy Semi Ethan ' +
    'Mason Hugo Angus Ty Beau Nate Reuben Jai Sam Will Oscar Finn Tane Manaia Caleb Marcus Blake Connor'
  ).split(' '),
  last: (
    'Harper Tamou Wilkes Fonoti Marsh Dawson Talau Reid Carver Lolohea Bennett Vunga Pike Corrigan Moala Hayes Stirling Toleafoa ' +
    'Brennan Kingi Lowe Farrugia Matagi Whitton Sefo Dunne Hollis Tuala Rourke Ngata Barlow Fale Quinn Tupou Ashby Leota Gale Savea ' +
    'Drummond Naufahu Prior Keane'
  ).split(' ')
};
