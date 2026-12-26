// The games on the three Hubs (offline, Claude and Claude on the PC).
// To add one: an entry here, img/<id>.png (844x390) and img/<id>-icon.png.
// name must be the exact title of the game's artifact: the PC Hub finds the installed app by it.
// bg and text are the colours of the card. claude is the end of the artifact's link.
window.GAMES = [
  {
    id: 'footy',
    name: 'Footy Legends',
    sub: 'Rugby league arcade',
    bg: '#E5A910',
    text: '#111',
    claude: 'Py347H2yzERiycc7W5b5wL',
  },
  {
    id: 'speccy',
    name: 'Speccy Legends',
    sub: 'Aussie rules arcade',
    bg: '#C9281E',
    text: '#fff',
    claude: 'SD3dJRd8uxWAe7TwMboNKu',
  },
  {
    id: 'spike',
    name: 'Spike Legends',
    sub: 'Volleyball World Cup',
    bg: '#1B62BE',
    text: '#fff',
    claude: 'CkUyKRsVXcotU2Ch8geaUU',
  },
  {
    id: 'hoop',
    name: 'Hoop Legends',
    sub: 'NBA five on five',
    bg: '#6A35C9',
    text: '#fff',
    claude: 'BoRD5UhF3ZkYfRWUx5bun8',
  },
];

// Not shown on the Hubs since 26 Dec 2026. The games themselves are kept, with their folders, pictures and artifacts.
// To bring one back, move its entry up into window.GAMES.
window.GAMES_OFF = [
  {
    id: 'pole',
    name: 'Pole Legends',
    sub: 'Grand Prix racing',
    bg: '#24222E',
    text: '#fff',
    claude: 'HsysWt3czrWiU7GXR9jvov',
  },
  {
    id: 'shark',
    name: 'Shark Legends',
    sub: 'Futevôlei on the beach',
    bg: '#18AFCB',
    text: '#111',
    claude: 'WVwYzu2hLfhEBAukSQiGTC',
  },
];
