// What each player looks like: height in cm, weight in kg, then three marks.
// 1st skin: 0 light, 4 tan, 1 medium, 2 brown, 3 dark. 2nd hair: 0 dark brown, 1 black, 2 blond, 3 light brown, 4 red.
// 3rd style: s short, m mullet, c curly, b bun, g headgear, x bald; a + adds a beard. Edit any of them and the game follows.
// Heights and weights: zerotackle.com, read 24 Dec 2026 (Lomax, Manu, Lees: nrl.com; McDonnell: Wikipedia). Left empty, the man gets the size
// of an average player of his position (FL.sizeOf). Skin, hair and beard are my best recollection; empty means not known, so a plain look.
window.FL = window.FL || {};
FL.LOOKS = [
  'Reece Walsh:177,88,10s;Deine Mariner:185,89,21c;Kotoni Staggs:185,95,11s+;Dane Gagai:182,92,21s+;Josiah Karapani:183,93,21c;' +
    'Ezra Mam:176,85,21c;Jonah Pezet:183,84,00s;Mitch Barnett:187,104,00s+;Billy Walters:180,88,00s+;Xavier Willison:205,123,11m;' +
    'Jordan Riki:190,105,11s+;Shawn Blore:188,107,11m+;Patrick Carrigan:190,106,03m+;Ben Hunt:178,88,00s;Brendan Piakura:189,102,21c;' +
    'Aublix Tawha:,,;Ben Talty:183,102,',
  'Kaeo Weekes:183,90,43c;Savelio Tamale:182,96,21s;Matthew Timoko:183,97,21s+;Simi Sasagi:184,102,21s;Xavier Savage:185,95,21c;' +
    'Ethan Strange:186,92,03s;Ethan Sanders:185,91,03s;Joseph Tapine:190,106,21b+;Owen Pattie:175,84,;Ata Mariota:185,110,21s+;' +
    'Hudson Young:183,98,02m+;Noah Martin:185,98,;Matty Nicholson:185,100,02s;Malachi Smith:181,89,;Zac Hosking:189,98,00s+;' +
    'Joe Roddy:184,100,;Lipoi Hopoi:183,105,21s',
  'Connor Tracey:183,86,00s+;Jacob Kiraz:187,92,41s+;Matt Burton:190,96,02s;Enari Tuala:188,96,21s;Jethro Rinakama:192,92,;' +
    'Stephen Crichton:193,99,21s+;Lachlan Galvin:190,85,03m;Max King:188,105,00s+;Bailey Hayward:175,83,;Leo Thompson:186,107,11m+;' +
    'Viliame Kikau:195,116,21c+;Jacob Preston:189,100,02s;Jaeman Salmon:187,96,10s;Freddy Lussick:180,84,00s;Harry Hayes:190,102,;' +
    'Sitili Tupouniua:186,101,21s+;Alekolasimi Jones:,,',
  'William Kennedy:183,88,21s+;Ronaldo Mulitalo:190,95,21m;Michael Gabrael:180,88,;KL Iro:186,97,21s;Sam Stonestreet:193,97,02s;' +
    'Braydon Trindall:180,90,11s+;Nicho Hynes:188,90,43m;Addin Fonua-Blake:189,123,21b+;Blayke Brailey:180,80,00s+;Owen Trout:191,101,;' +
    'Briton Nikora:185,94,11m+;Teig Wilton:186,98,02s;Jesse Colquhoun:190,106,03s;Hohepa Puru:177,92,;Oregon Kaufusi:188,114,21s+;' +
    'Billy Burns:191,104,;Thomas Hazelton:198,116,00x+',
  'Hamiso Tabuai-Fidow:186,89,31s;Tevita Naufahu:183,87,;Herbie Farnworth:190,106,03m;Jack Bostock:194,97,00m;Selwyn Cobbo:192,105,' +
    '31s;George Williams:180,91,03s+;Isaiya Katoa:181,91,21s;Tom Flegler:190,110,02s;Jeremy Marshall-King:186,83,21s+;Francis Molo:183,' +
    '112,21s+;Kulikefu Finefeuiaki:190,105,21c;Connelly Lemuelu:190,106,21s+;Max Plath:178,87,02m;Kurt Donoghoe:180,92,00s;' +
    "Sebastian Su'a:196,110,21s;Morgan Knowles:180,96,03s+;Felise Kaufusi:189,109,21s+",
  'Keano Kini:177,83,21c;Max Feagai:186,98,;AJ Brimson:181,89,02m;Mawene Hiroti:187,95,;Jojo Fifita:183,97,21s;Jayden Campbell:183,' +
    "80,21s;Zane Harrison:176,84,;Tino Fa'asuamaleaui:197,107,21m+;Oliver Pascoe:178,82,;Moeaki Fotuaika:185,110,21m+;Beau Fermor:189," +
    '99,03s+;Arama Hau:191,107,;Chris Randall:183,90,02s+;Luke Sommerton:181,90,;Kurtis Morrin:178,97,;Klese Haas:185,104,21c;' +
    'Adam Christensen:190,99,',
  'Tom Trbojevic:194,102,03s+;Lehi Hopoate:190,84,21m;Tolutau Koula:180,88,21s;Clayton Faulalo:188,92,21s;Jason Saab:199,101,21c;' +
    'Luke Brooks:180,88,03s;Joey Walsh:182,87,03s;Jake Trbojevic:185,107,00g;Brandon Wakeham:172,78,21s;Taniela Paseka:197,120,21b+;' +
    "Haumole Olakau'atu:196,113,21b+;Ben Trbojevic:193,105,03s;Caleb Navale:178,100,;Jake Simpkin:181,93,02s;Ethan Bullemor:190,110," +
    '03s+;Kobe Hetherington:184,95,02s;Kayliss Fatialofa:182,98,',
  "Sua Fa'alogo:175,82,21c;Xavier Coates:194,108,21s;Jack Howarth:193,105,02s;Bronson Xerri:187,99,41s+;Jamayne Isaako:180,95,21s+;" +
    'Cameron Munster:185,89,00s+;Jahrome Hughes:183,90,11g;Josh King:187,105,00s+;Harry Grant:177,87,00s;Stefano Utoikamanu:190,111,' +
    '21s+;Cooper Clarke:,110,;Eliesa Katoa:193,110,21s+;Trent Loiero:192,104,40s+;Cooper Bai:192,93,;Kelma Tuilagi:188,109,21s;' +
    'Oryn Keeley:187,98,;Ativalu Lisati:183,99,',
  'Kalyn Ponga:184,92,11g;Greg Marzhew:177,104,21b+;Bradman Best:182,103,02m;Fletcher Sharpe:186,86,03s;Dominic Young:200,107,21c;' +
    'Sandon Smith:176,82,40s;Dylan Brown:183,89,11s+;Jacob Saifiti:195,114,21s+;Phoenix Crossland:183,86,03s+;Trey Mooney:188,106,;' +
    'Dylan Lucas:184,96,03s;Jermaine McEwen:185,106,;Mat Croker:191,108,03m+;Harrison Graham:177,83,;Cody Hopwood:196,105,;' +
    'Marata Niukore:188,106,21s+;Francis Manuleleua:186,110,',
  'Taine Tuaupiki:178,83,11s;Alofiana Khan-Pereira:183,85,21c;Leka Halasima:185,100,21c;Ali Leiataua:188,102,21s;Will Warbrick:193,' +
    '105,21m;Chanel Harris-Tavita:183,89,11s+;Tanah Boyd:176,86,40s;James Fisher-Harris:187,103,21m+;Wayde Egan:185,91,03s+;' +
    'Jackson Ford:187,101,02m+;Jacob Laban:189,110,;Kurt Capewell:189,100,00s+;Erin Clark:180,98,21m+;Samuel Healey:186,89,;' +
    'Demitric Vaimauga:183,104,21s;Sam McIntyre:190,101,02s;Tanner Stowers-Smith:186,95,',
  'Jaxon Purdue:186,83,02s;Sione Katoa:180,88,21s;Jesse Ramien:184,98,21s+;Tom Chester:182,89,03s;Braidon Burns:185,97,11s;' +
    'Jake Clifford:184,92,02s;Tom Dearden:177,87,02s;Tom Gilbert:185,100,02m;Reed Mahoney:175,86,03m+;Jason Taumalolo:191,115,21s+;' +
    'Heilum Luki:195,103,21c;Jeremiah Nanai:186,104,21s;Reuben Cotter:180,95,10m+;Soni Luke:178,85,21s+;Griffin Neame:193,106,02m;' +
    'Coen Hess:190,114,00s+;Thomas Mikaele:192,115,21s',
  'Isaiah Iongi:180,86,21s;Jordan Samrani:191,104,;Will Penisini:183,101,21s+;Brian Kelly:181,94,21s+;Bailey Simonsson:185,100,40s;' +
    "Jarome Luai:184,90,21s+;Mitchell Moses:182,87,41s+;J'maine Hopgood:185,102,03s+;Tallyn Da Silva:182,89,41c;Junior Paulo:185,110," +
    "21m+;Jack Williams:184,98,03s;Jaydn Su'A:188,100,21s+;Saxon Pryke:,,;Kitione Kautoga:185,104,;Sam Tuivaiti:191,116,21s;" +
    'Luca Moretti:188,102,00s;Spencer Leniu:183,110,21s+',
  "Dylan Edwards:183,94,03x+;Thomas Jenkins:188,94,02s;Casey McLean:187,95,21s;Paul Alamoti:183,98,21s;Brian To'o:182,97,21g;" +
    'Blaize Talagi:188,90,21c;Nathan Cleary:182,92,00s;Moses Leota:182,107,21s+;Mitch Kenny:183,90,03s+;Lindsay Smith:194,106,02s+;' +
    "Isaiah Papali'i:182,111,21m+;Liam Martin:183,103,00m+;Isaah Yeo:195,106,03s+;Jack Cogger:176,90,02s;Luke Garner:190,94,03s+;" +
    'Luron Patea:,,;Billy Phillips:,,',
  'Apa Twidle:,,;Harry Newman:184,93,03s;Sean Russell:188,98,03s;Gehamat Shibasaki:187,96,11s+;Nick Meaney:187,90,03s;Jack Cole:187,' +
    '88,;Toby Sexton:184,86,03s;Liam Henry:190,105,00s;Tyran Wishart:182,89,02s;Corey Horsburgh:189,105,04m+;Scott Sorensen:183,100,' +
    '02s+;Josh Curran:185,104,40m+;Morgan Smithies:185,101,03s+;Siosifa Talakai:178,100,21s+;Mikolaj Oledzki:191,112,02s+;' +
    "James McDonnell:187,100,03s;Iszac Fa'asuamaleaui:191,110,21c",
  'Jye Gray:170,78,11s;Campbell Graham:197,98,00s+;Latrell Mitchell:193,105,21s+;Jack Wighton:190,96,40m+;Alex Johnston:185,95,21s+;' +
    'Cody Walker:179,90,21s+;Ashton Ward:183,74,;Payne Haas:194,117,21s;Brandon Smith:180,98,11m+;Tevita Tatola:183,114,21s+;' +
    'David Fifita:186,115,21c+;Tallis Duncan:186,95,;Cameron Murray:184,96,00s+;Peter Mamouzelos:178,85,41s+;Sean Keppie:193,110,00s;' +
    'Lachlan Hubner:180,95,;Euan Aitken:182,96,03s',
  'Scott Drinkwater:181,91,02s;Phillip Sami:186,97,21s;Daniel Atkinson:185,89,;Moses Suli:189,109,21s;Valentine Holmes:181,94,11s+;' +
    'Kodi Nikorima:174,82,21s+;Luke Metcalf:183,86,02m;Toby Couchman:188,102,03s;Jacob Liddle:184,91,03s;Keaon Koloamatangi:191,110,' +
    '21m+;Dylan Egan:181,98,;Hamish Stewart:187,100,00s;Ryan Couchman:188,100,03s;Connor Watson:177,89,40b+;Jacob Webster:,,;' +
    'Jacob Halangahu:185,112,;Loko Pasifiki Tonga:196,116,21s',
  'James Tedesco:184,95,00s+;Reuben Garrick:188,98,42c;Billy Smith:191,99,40s+;Robert Toia:183,100,21s;Cody Ramsey:185,82,02s;' +
    'Hugo Savala:194,96,;Sam Walker:183,78,02s;Lindsay Collins:194,106,03s+;Reece Robson:180,93,03s+;Naufahu Whyte:192,106,21s;' +
    'Salesi Foketi:185,97,;Siua Wong:189,107,21s+;Victor Radley:182,92,00m+;Benaiah Ioelu:180,91,;Egan Butcher:187,96,02s;' +
    'Nat Butcher:184,97,02s;Braden Uele:191,115,',
  'Jahream Bula:187,93,21c;Josh Addo-Carr:183,90,31s+;Taylan May:181,88,21s+;Jake Averillo:183,92,41s+;Sunia Turuva:181,88,21s;' +
    'Latu Fainu:180,93,21s;Adam Doueihi:190,97,41s+;Terrell May:183,108,21b+;Apisai Koroisau:172,88,21s+;Alex Twal:191,102,41s+;' +
    'Samuela Fainu:194,109,21s;Kai Pearce-Paul:198,108,21s;Kurt Mann:184,88,00s+;Fonua Pole:184,110,21s;Sione Fainu:183,110,21b;' +
    'Tyson Frizell:183,108,11s+;Jayden Brailey:180,86,00s+',
  "Zac Lomax:190,94,02s;Joseph Manu:192,98,21s+;Matty Lees:188,100,03s+;Gairo Voro:,,31s;Zac Laybutt:190,94,03s;Sean O'Sullivan:,,00s;Finley Glare:,," +
    ';Preston Riki:195,106,11s;Davvy Moale:186,112,21s;Jensen Taumoepeau:189,102,21s;Toby Rodwell:181,84,;Joe Chan:190,94,;' +
    'Ronald Volkman:179,91,;Liam Le Blanc:185,98,;Trent Toelau:180,87,;Gabriel Satrick:,,;Jack Hetherington:190,107,03m+;' +
    'Connor Votano:190,90,;Izack Tago:184,93,21s;Jett Cleary:182,81,;Elijah Rasmussen:193,109,;Asu Kepaoa:185,100,21s;' +
    'Te Maire Martin:181,87,11s'
];
// centimetres and kilos of an average man in each position, from the real players above
FL.SIZE = {
  FB: [182, 88],
  W: [187, 95],
  C: [186, 96],
  FE: [183, 89],
  HB: [182, 87],
  PR: [189, 108],
  HK: [179, 88],
  '2R': [188, 103],
  LK: [185, 98]
};
// a size for somebody without a known one: the average of his position, a little taller or heavier by his name, always the same
FL.sizeOf = (name, pos, cm) => {
  const r = FL.rng(FL.hash('cm' + name)),
    [h, w] = FL.SIZE[pos] || [185, 97],
    c = cm || Math.round(h + (r() + r() + r() - 1.5) * 9);
  return { cm: c, kg: Math.round(w + (c - h) * 0.8 + (FL.rng(FL.hash('kg' + name))() - 0.5) * 8) };
};
FL.realLook = {};
{
  const POS = {};
  for (const l of [...FL.teams.map((t) => t.squad), ...Object.values(FL.squads28)]) for (const d of l) POS[d.name] ??= d.pos;
  const ST = { s: 'short', m: 'mullet', c: 'curly', b: 'bun', g: 'gear', x: 'bald' };
  for (const p of FL.LOOKS.join(';').split(';')) {
    const [n, v] = p.split(':'),
      [cm, kg, k] = v.split(','),
      z = FL.sizeOf(n, POS[n], +cm),
      h = z.cm,
      w = +kg || z.kg,
      bmi = w / (h / 100) ** 2;
    FL.realLook[n] = {
      skin: k ? +k[0] : 4,
      hair: k ? +k[1] : 0,
      style: k ? ST[k[2]] : 'short',
      beard: k && k[3] ? 1 : 0,
      bulk: Math.round(Math.max(0, Math.min(2.4, (bmi - 26) / 2.7)) * 10) / 10,
      cm: h,
      kg: w
    };
  }
  for (const t of FL.teams) for (const d of t.squad) if (FL.realLook[d.name]) d.look = FL.realLook[d.name];
  for (const l of Object.values(FL.squads28)) for (const d of l) if (FL.realLook[d.name]) d.look = FL.realLook[d.name];
}
