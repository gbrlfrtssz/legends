// Nations, pools and squads for the 2027 World Cups. Squads: S setter, O opposite, H outside hitter, M middle blocker, L libero. First names listed start.
window.SL = window.SL || {};
window.FL = window.FL || {};
FL.rng = (s) => () => {
  s |= 0;
  s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
(() => {
  // id: name | jersey trim shorts | confederation | skin mix (0 light .. 3 dark) | hair mix (0 brown 1 black 2 blond 3 auburn)
  SL.NAT = {};
  `pl:Poland|#DC2338 #FFFFFF #FFFFFF|E|0000|0023
tr:Türkiye|#E30A17 #FFFFFF #FFFFFF|E|0001|0011
ro:Romania|#FFD21F #1E3FA0 #1E3FA0|E|0001|0013
dz:Algeria|#FFFFFF #128A4A #128A4A|A|1112|1111
it:Italy|#1F6FD6 #FFFFFF #FFFFFF|E|0001|0013
ca:Canada|#D8232A #FFFFFF #14121C|P|0002|0023
cz:Czechia|#FFFFFF #1E4FB4 #D8232A|E|0000|0023
ee:Estonia|#3F9BE0 #14121C #14121C|E|0000|0223
us:USA|#14305E #D8232A #FFFFFF|P|0023|0012
be:Belgium|#D8232A #F6C21C #14121C|E|0002|0023
mx:Mexico|#12824A #FFFFFF #FFFFFF|P|1112|1110
dk:Denmark|#D8232A #FFFFFF #FFFFFF|E|0000|2203
jp:Japan|#D8232A #14121C #14121C|A|0001|1111
ar:Argentina|#8FC8F0 #FFFFFF #14305E|P|0001|0013
gr:Greece|#1E5FB4 #FFFFFF #FFFFFF|E|0001|0011
pr:Puerto Rico|#FFFFFF #D8232A #1E4FB4|P|1122|1110
br:Brazil|#FFD21F #12824A #1E4FB4|P|0112|0113
cu:Cuba|#C81E2B #1E3FA0 #1E3FA0|P|2233|1111
rs:Serbia|#C81E2B #14305E #14305E|E|0001|0013
tn:Tunisia|#FFFFFF #D8232A #D8232A|A|1112|1111
si:Slovenia|#1E5FB4 #8CC63F #FFFFFF|E|0000|0023
ua:Ukraine|#FFD21F #1F6FD6 #1F6FD6|E|0000|0023
nl:Netherlands|#F58220 #14305E #14305E|E|0002|0223
cm:Cameroon|#12824A #FFD21F #D8232A|A|3332|1111
fr:France|#1E3A8A #FFFFFF #FFFFFF|E|0023|0011
de:Germany|#FFFFFF #1A1A1A #D8232A|E|0001|0223
kr:South Korea|#FFFFFF #1E4FB4 #1E4FB4|A|0000|1110
eg:Egypt|#C81E2B #1A1A1A #1A1A1A|A|1122|1111
bg:Bulgaria|#FFFFFF #12824A #D8232A|E|0001|0013
fi:Finland|#1E4FB4 #FFFFFF #FFFFFF|E|0000|2203
ir:Iran|#FFFFFF #128A4A #D8232A|A|0111|1111
cl:Chile|#D8232A #1E4FB4 #1E4FB4|P|0111|0113
co:Colombia|#FFD21F #1E3FA0 #D8232A|P|1223|1111
ke:Kenya|#1A1A1A #D8232A #D8232A|A|3333|1111
do:Dominican Rep.|#1E3FA0 #D8232A #FFFFFF|P|2223|1111
th:Thailand|#1E3FA0 #D8232A #FFFFFF|A|0111|1111
ru:Russia|#D8232A #FFFFFF #1E4FB4|E|0000|0223
cn:China|#D8232A #FFD21F #D8232A|A|0000|1111
se:Sweden|#FFD21F #1F6FD6 #1F6FD6|E|0002|2203
ch:Switzerland|#C81E2B #FFFFFF #FFFFFF|E|0001|0023`
    .split('\n')
    .forEach((l, i) => {
      const id = l.slice(0, 2),
        [name, kit, conf, skin, hair] = l.slice(3).split('|'),
        [j, t, s] = kit.split(' ');
      SL.NAT[id] = { id, name, conf, skin, hair, flag: i, kit: { j, t, s, k: '#FFFFFF' } };
    });
  SL.POOLS = {
    m: ['pl tr ro dz', 'it ca cz ee', 'us be mx dk', 'jp ar gr pr', 'br cu rs tn', 'si ua nl cm', 'fr de kr eg', 'bg fi ir cl'].map((s) =>
      s.split(' ')
    ),
    w: ['it be co pr', 'br cz ke kr', 'tr do fr eg', 'us th mx gr', 'pl de si cu', 'jp ru ar bg', 'ca rs ua cm', 'cn nl se ch'].map((s) =>
      s.split(' ')
    )
  };
  SL.CITY = {
    m: ['Katowice', 'Gdańsk', 'Olsztyn', 'Kraków', 'Łódź', 'Gdańsk', 'Katowice', 'Olsztyn'],
    w: ['Omaha', 'Orlando', 'Quebec', 'Orlando', 'Montreal', 'Omaha', 'Montreal', 'Quebec']
  };
  // team strength, a judgement from recent results
  const STR = {
    m: {
      pl: 92,
      it: 91,
      fr: 90,
      us: 88,
      br: 87,
      si: 87,
      jp: 87,
      bg: 85,
      ar: 84,
      cu: 84,
      de: 84,
      rs: 83,
      ua: 82,
      ca: 82,
      tr: 82,
      ir: 82,
      fi: 82,
      cz: 81,
      be: 81,
      nl: 79,
      gr: 77,
      ee: 76,
      eg: 74,
      tn: 74,
      mx: 74,
      kr: 74,
      pr: 73,
      ro: 73,
      dk: 73,
      cl: 72,
      dz: 71,
      cm: 71
    },
    w: {
      it: 94,
      br: 91,
      tr: 90,
      us: 88,
      jp: 88,
      pl: 88,
      cn: 88,
      rs: 85,
      ru: 84,
      nl: 84,
      de: 83,
      do: 83,
      ca: 82,
      cz: 81,
      be: 81,
      fr: 81,
      ua: 80,
      th: 79,
      bg: 78,
      se: 78,
      pr: 77,
      si: 77,
      ar: 77,
      kr: 76,
      cu: 76,
      co: 76,
      gr: 76,
      mx: 75,
      ch: 74,
      ke: 73,
      eg: 71,
      cm: 71
    }
  };
  SL.STR = STR;
  const SQ = {
    m:
      `pl S4 Komenda,96 Firlej|O30 Bołądź,35 Sasak|H9 Leon,21 Fornal,16 Semeniuk,11 Śliwka|` +
      `M15 Kochanowski,7 Lemański,34 Jakubiszak,73 Nowak|L3 Popiwczak,18 Granieczny
it S6 Giannelli,8 Sbertoli|O16 Romanò,11 Rychlicki|H5 Michieletto,15 Lavia,12 Bottolo,31 Porro|` +
      `M19 Russo,14 Galassi,17 Anzani,25 Gargiulo|L7 Balaso,4 Laurenzano
fr S11 Brizard,6 Toniutti|O4 Patry,21 Faure|H9 N'Gapeth,17 Clévenot,19 Louati,15 Henno|` +
      `M1 Chinenyeze,14 Le Goff,25 Jouffroy,30 Huetz|L2 Grebennikov,20 Diez
us S11 Christenson,14 Ma'a|O9 Garcia,5 Ensing|H18 Robinson,29 Ewert,25 Champlin,7 Pasteur|` +
      `M13 Averill,4 Jendryk,24 McHenry,26 Knigge|L22 Shoji,3 Briggs
br S14 Cachopa,5 Matheus G.|O1 Darlan,17 Bryan|H18 Lucarelli,19 Arthur,6 Adriano,8 Honorato|` +
      `M23 Flávio,11 Judson,7 Pinta,13 Barreto|L15 Maique,16 Pureza
si S16 Ropret,9 Vinčić|O1 T. Štern,20 Mujanović|H17 Urnaut,18 Čebulj,14 Ž. Štern,19 Možič|` +
      `M4 Kozamernik,2 Pajenk,22 J. Kržič,10 Štalekar|L13 Kovačič,12 Okroglič
jp S9 Oya,3 Fukatsu|O1 Nishida,4 Miyaura|H14 Ishikawa,12 Takahashi,5 Otsuka,15 Kai|` +
      `M2 Onodera,6 Yamauchi,17 Nishimoto,23 Evbade-Dan|L20 Yamamoto,13 Ogawa
bg S1 S. Nikolov,20 Palev|O18 Antov,6 Titriyski|H23 A. Nikolov,8 Asparuhov,4 Atanasov,12 Tatarov|` +
      `M11 Grozdanov,3 I. Petkov,5 Nachev,29 P. Petkov|L21 Dobrev,14 Bozhilov
ar S15 De Cecco,1 Sánchez|O12 Lima,6 Gómez|H7 Palonsky,17 Vicentín,3 M. Franchi,16 Kukartsev|` +
      `M8 Loser,22 Zerba,4 Gallego,23 Salazar|L9 Danani,5 Scarpa
cu S28 Thondike,8 Gómez|O14 Bisset,4 Sánchez|H18 López,23 Yant,2 Melgarejo,22 Gutiérrez|M13 Simón,1 Masso,5 Concepción,21 Alonso|L7 García,15 Camino
de S17 Zimmermann,6 Tille|O9 Grozer,8 John|H22 Brand,5 Reichert,19 Röhrs,16 Peter|M12 Brehme,21 Krick,18 Krage,33 Torwie|L2 Graven,29 Eckardt
rs S9 Jovović,21 Todorović|O16 Luburić,1 Nikolić|H8 Ivović,10 Kujundžić,12 Perić,4 V. Mašulović|` +
      `M15 N. Mašulović,29 Nedeljković,19 Stefanović,13 Gajović|L3 Negić,17 Jeremić
ua S7 Synytsia,15 Shchytkov|O13 Tupchii,42 Uryvkin|H8 Yanchuk,14 Kovalov,18 Poluian,21 Kisiliuk|` +
      `M10 Semeniuk,33 Todua,1 Drozd,88 Koval|L24 Pampushko,17 Boiko
ca S2 Herr,13 Elgert|O11 Ketrzynski,10 Sclater|H4 Hoag,22 Heslinga,3 Elser,15 Young|M7 Howe,1 Gyimah,33 McCarthy,16 Schnitzer|L18 Lui,97 Currie
tr S17 Yenipazar,23 Kaya|O12 A. Lagumdžija,59 Koç|H11 M. Lagumdžija,9 Mandıracı,14 Yüksel,20 Bayram|` +
      `M5 Matić,7 Bülbül,3 Tümer,6 Savaş|L16 Hatipoğlu,19 Bayraktar
ir S14 Karimi,15 Behnezhad|O17 Hajipour,6 Saadat|H12 Esfandiar,49 Sharifi,9 Khanzadeh,22 Haghparast|` +
      `M27 Valizadeh,20 Kazemi,66 Naseri,44 Molaabasi|L8 Hazratpour,21 Salehi
fi S33 Ivanov,9 Välimaa|O13 Jokela,21 Niinivaara|H10 L. Marttila,24 A. Marttila,1 Ronkainen,7 Suihkonen|` +
      `M6 Tyynismaa,17 Savonsalmi,11 Haapaniemi,5 Zhbankov|L8 Köykkä,19 Breilin
cz S9 Bartůněk,33 Roman|O23 Indra,17 Šotola|H11 Vašina,7 Benda,4 Drahoňovský,13 Pastrňák|` +
      `M54 Zajíček,19 Klimeš,51 Klajmon,8 Svoboda|L6 Moník,1 Pavlíček
be S4 D'Hulst,16 Valkiers|O2 Reggers,15 Dermaux|H3 Deroo,12 Rotty,23 Perin,6 Plaskie|M9 D'Heer,21 Fafchamps,7 Van Elsen,5 Coolman|` +
      `L13 Verwimp,19 Lantsoght
nl S2 Keemink,9 Berkhout|O3 Ahyi,17 Ebbelaar|H10 Koops,7 Tuinstra,11 Bak,18 Wijkstra|` +
      `M8 Plak,22 Wiltenburg,1 Korenblek,12 Wortelboer|L20 Klok,30 Aleksov
gr S1 Kasampalis,14 Galiotos|O11 D. Mouchlias,18 Markou|H7 Protopsaltis,15 Raptis,27 Mouchlias,5 Chandrinos|` +
      `M10 Theodosis,12 Voulkidis,2 Pitakoudis,17 Vaiopoulos|L70 A. Chandrinos,33 Tziavras
ee S8 Vanker,5 Kollo|O19 Teppan,12 Kaibald|H7 Täht,4 Tammearu,10 Juhkami,14 Pohlak|M11 Aganits,17 Tammemaa,16 Treial,2 Saaremaa|L20 Maar,1 Rikberg
eg S23 Ellakany,11 Mohamed|O14 Aly,4 Osama|H18 Shafik,8 Eissa,9 Asran,19 Omar|M1 Elhaddad,5 Seoudy,24 Elshahat|L6 Hassan,7 Ramadan
tn S3 Ben Slimene,11 Baccour|O18 Bongui|H7 Karamosli,8 Bouaziz,9 Hfaiedh,14 Ben Romdhane|` +
      `M2 Kadhi,13 Mbareki,1 Boussabah,17 Ben Tahar|L12 Ridene,19 Korbosli
mx S15 Aranda,8 Mendoza B.|O20 Hernández,7 González|H18 Sanay,6 López,12 Fuentes,4 Ferrán|` +
      `M9 Téllez,14 Martínez,16 Chávez,21 J. López|L1 Mendoza P.,3 Bravo
kr S2 Hwang,3 Han|O17 Im,30 Shin|H7 Heo,16 Jeong,10 Na,9 Lim|M1 Cha,18 Choi,12 M. Park|L5 K. Park,4 Jang
pr S7 Iglesias,13 Nido|O6 Torres|H14 Vargas,8 López,9 Molina,3 Hoyos|M5 Nieves,17 Alomar,15 Rodríguez,2 Lawrence|L4 Del Valle,12 Cabrera
ro S6 Dumitru,15 Bratu|O5 Țăranu,13 Rață|H7 Bălean,9 Aciobăniței,12 Bala,99 Chițigoi|M10 Magdaș,1 Bartha,23 Lupu,8 Asmarandei|` +
      `L11 Kosinski,2 Diaconescu
dk S11 Hoff,8 Jacobsen|O9 B. Nielsen,14 Dahl|H10 Kjær,19 Juul Larsen,22 K. Madsen,23 Brinck|` +
      `M18 Uhrenholt,6 Mikelsons,13 Denholt,15 Mikkelsen|L12 E. Petersen
cl S8 Albornoz,19 Banda|O5 Parraguirre,10 Mardones|H9 V. Bonacić,18 D. Bonacić,12 Aravena,2 Ibarra|M6 Gago,3 Araya,16 Valenzuela|` +
      `L15 Castillo,17 Bravo
dz S19 Hamimes|O10 Bourouba,8 Ikken|H12 Dour,11 Hosni,18 Tizit,6 Amrat|M9 Chikhi,7 Kadri,2 Bouyoucef,4 Arab|L15 Oualid,5 Zerouka
cm S2 Awal,3 Amabaya|O15 Kody,1 Djakode|H11 Deffo,10 Sali Hile,9 Bitouna,14 Kavogo|M5 Kofane,8 Mandeng,20 Voukeng,6 Dolegombai|L12 Bassoko,18 Djam`,
    w:
      `it S8 Orro,3 Cambi|O18 Egonu,15 Adigwe|H17 Sylla,16 Nervini,22 Giovannini,21 Omoruyi|M11 Danesi,19 Fahr,9 Akrari,14 Nwakalor|L7 Fersino,5 Spirito
br S9 Roberta,3 Macris|O7 Rosamaria,16 Kisy|H10 Gabi,17 Bergmann,15 Hoengen,14 Souza|M2 Diana,8 Kudiess,4 Lorena,11 Luzia|L6 Nyeme,5 Natinha
tr S3 Özbay,12 Şahin|O4 Vargas,17 Yüzgenç|H22 Aydın,7 Baladın,6 İ. Şahin,20 Erkek|M18 Güneş,27 Balık,16 Özden,19 Kalaç|L1 Örge,5 Yılmaz
us S2 Poulter,1 Hancock|O9 M. Skinner,12 Thompson|H3 A. Skinner,22 Franklin,10 Lee-Wank,21 Hoffman|` +
      `M24 Ogbogu,16 Rettke,7 O'Neal,14 Hall|L8 Rodriguez,6 Hentz
jp S6 Seki,10 Nakagawa|O1 Wada,16 Shigihara|H4 Ishikawa,5 Sato,21 Hirota,18 Miyabe|M3 Shimamura,2 Araki,11 Yamada,13 Yamaguchi|L8 Kojima,12 Fukudome
pl S21 Grabka,4 Siuda|O3 Stysiak,1 Szczurowska|H11 Łukasik,15 Czyrniańska,8 Piasecka,22 Szlagowska|` +
      `M2 Orzyłowska,16 Stefanik,6 Obiała,20 Moszyńska|L12 Szczygłowska,18 Łysiak
cn S5 Diao,4 Zhang|O6 Gong,10 Yang|H19 Zhu,1 Wu,2 Zhuang,3 Tang|M9 Wang,7 Y. Wang,8 Chen,15 Jin|L18 M. Wang,17 Ni
rs S10 Ognjenović,8 Mirković|O18 Bošković,13 Zubić|H15 Uzelac,1 Ivanović,25 Čajić|M14 Aleksić,11 Kurtagić,5 Popović,3 Osmajić|L16 Jegdić,17 Pakić
ru S5 Romanova,8 Matveeva|O13 Smirnova,18 Goncharova|H17 Fedorovtseva,4 Kadochkina,6 Voronkova,14 Kapustina|` +
      `M19 Fetisova,1 Lazarenko,10 Koroleva,3 Efimova|L12 Podkopaeva,21 Pilipenko
nl S10 Van Aalen,12 Bongaerts|O14 Van de Vosse|H19 Daalderop,11 Jansen,5 Knollema,18 L. Jasper|` +
      `M23 Timmerman,16 Baijens,2 Ten Brinke,21 Stuut|L25 Reesink,3 F. Jasper
de S23 Straube,8 Kohn|O13 Weske,20 Kindermann|H9 Alsmeier,12 Orthmann,18 Grozer,6 Stautz|` +
      `M21 Weitzel,14 Schölzel,16 Cekulaev,22 Strubbe|L1 Nestler,3 Cesar
do S7 Marte,17 Paniagua|O14 Féliz,8 Tapia|H20 B. Martínez,16 Peña,4 Peralta,22 Caraballo|` +
      `M21 J. Martínez,9 Hinojosa,11 González,19 Terrero|L5 Castillo,2 Rodríguez
ca S10 Baker,13 Fransen|O3 Van Ryk,18 Smrek|H9 Gray,11 Mitrovic,4 Savard,14 Johnson|M6 White,19 Maglio,21 Dickson,23 Boyd|L2 Watson,1 Georgiadis
cz S10 Valková,18 Šmídová|O3 Fixová|H16 Mlejnková,6 Grozer,13 Pavlíková,17 Bukovská|` +
      `M8 Koulisiani,15 Jehlářová,4 Pavlová,1 Kneiflová|L9 Digrinová,11 Dostálová
be S15 Van De Vyver,12 Krenicky|O10 Martin,22 Verhelst|H3 Herbots,9 Demeyer,5 Radovic,1 Bertels|` +
      `M4 Lemmens,7 Koulberg,20 Fransen,17 Wouters|L18 Rampelberg,16 Debouck
fr S9 Stojiljković,17 Blanc|O7 Ndiaye,19 Depie|H1 Cazaute,4 Ratahiry,8 Schalk,2 Chouikh-B.|M15 Sylves,21 Elouga,10 Fanguedou,27 Sebiti|L5 Biemel
ua S9 Parfonova,14 Sharhorodska|O11 Danchak,16 Lisova|H1 Milenko,10 Nudha,6 Pavlyk,13 Fedyk|` +
      `M7 Dorsman,2 Meliushkyna,20 Maievska,8 Herasymchuk|L4 Lutsenko,22 Boiko
th S3 Guedpard,13 Sangthong|O7 Phontham,10 Moonjakham|H19 Moksri,18 Kongyot,6 Seetaloed,14 Kaewpin|` +
      `M8 Kanram,5 Nuekjang,12 Bamrungsuk,4 Khunmuang|L2 Pannoy,9 Khamwong
bg S3 Slavcheva,8 Ivanova|O16 Dudova|H6 Paskova,11 Zlatanova,5 Koleva,19 Milanova|M10 Kolarova,1 D. Angelova,14 Saykova,4 Radeva|` +
      `L15 Todorova,13 Pashkuleva
se S12 Gustafsson,16 Julevik|O10 I. Haak,22 Edlund|H17 A. Haak,14 Hellvig,2 Tabron,5 Malm|` +
      `M3 Andersson,21 Hallin,1 Muhizi,8 Olofsson|L13 Brink,24 Ottosson
pr S4 Santos,14 Valentín|O11 Abercrombie,15 Collazo|H7 Enright,21 Victoria,22 Ocasio|M12 Ortiz,10 Reyes,16 Hernández,8 Rojas|L2 Venegas,23 Vélez
si S1 Mori Pavlović,21 Sagadin|O10 Frelih|H6 Sillah,5 Lorber Fijok,4 Pucelj,3 Godec|` +
      `M13 Milošič,18 Planinšec,11 V. Grbac,19 Cvijić|L12 Filipič,17 Donko
ar S14 Mayer,3 Benítez|O9 Cugno,18 Bednarek|H6 Bertolino,10 Bulaich,1 Rodríguez,5 Salinas|` +
      `M12 García,17 Herrera,13 Farriol,19 Graff|L15 Fortuna,20 Pelozo
kr S3 Dain,7 Jiwon|O15 Seonwoo,71 Jiyun M.|H1 Soyoung,10 Sohwi,19 Seungju,21 Seoyoung|M17 Hoyoung,12 Dahyeon,6 Eunjin,11 Jeongmin|` +
      `L4 Dahye,8 Yeongyeon
cu S9 Nold,11 Moreno|O99 Madan,1 Grafort|H2 E. Martínez,14 Tarin,21 James|M4 García,3 Kindelán,19 Suárez,5 D. Martínez|L12 Ruiz
co S14 Velásquez,15 Marín|O3 Segovia|H20 Coneo,5 Olaya,4 Pascua,19 Martínez|M6 Carabalí,7 Ramírez,1 Mosquera,16 Rangel|L10 Toro,8 Zapata
gr S4 Tani,11 Konstantinidou|O31 Anthouli|H6 Gkiourda,10 Klepkou,13 Bakodimou,3 Tikmanidou|` +
      `M18 Papageorgiou,1 Chatziefstr.,28 Gravari|L14 Xanthopoulou,16 Antonakaki
mx S5 Ung,2 Sánchez|O10 Maldonado,12 I. Martínez|H18 Bricio,3 Castro,14 Parra,7 Rangel|M9 Urías,11 Sainz,20 Pérez|L1 Rivera,15 López
ch S7 Deprati,4 Van Rooij|O17 Storck,15 Wieland|H14 Künzler,8 Lengweiler,13 Perkovac|M12 Matter,10 Sulser,18 Schottroff|L2 Mottis,1 Engel
ke S1 Misoki,2 Boke|O5 Owino,4 Likhayo|H11 Oluoch,13 Namutira,15 Sande,10 Jepkorir|M9 Chebet,7 Barasa,12 Ekaru|L16 Kundu
eg S18 Emam,16 Abdelazize|O12 Eassa,13 Amin|H4 Meawad,11 S. Ahmed|M14 Abdelmaguid,17 A. Ahmed,1 Morgan|L9 Zaatar,2 Essa
cm S8 M. Bikatal,14 Guigolo|O16 Adiana,10 Bikatal|H9 Djeutchoko,2 Rodrigue,13 Sissako|M5 Olomo,1 Sourea,12 Blamdai,15 Zessi|L7 Davina,18 Abouem`
  };
  // stand-outs: overall rating
  const STAR = {
    m: {
      pl: { Leon: 95, Fornal: 94, Kochanowski: 94, Bołądź: 91 },
      it: { Michieletto: 96, Giannelli: 95, Balaso: 92, Lavia: 91 },
      fr: { "N'Gapeth": 93, Brizard: 93, Grebennikov: 93, Chinenyeze: 92 },
      us: { Christenson: 93, Shoji: 91, Averill: 90 },
      br: { Darlan: 93, Lucarelli: 90, Cachopa: 90, Flávio: 90 },
      si: { Urnaut: 89, 'T. Štern': 91, Kozamernik: 90 },
      jp: { Ishikawa: 94, Takahashi: 92, Nishida: 92, Yamamoto: 92 },
      bg: { 'A. Nikolov': 94, 'S. Nikolov': 90 },
      ar: { Loser: 91, 'De Cecco': 92, Danani: 90 },
      cu: { Simón: 92, López: 91, Yant: 90 },
      de: { Grozer: 89, Brehme: 89 },
      rs: { Luburić: 88, Ivović: 87 },
      be: { Reggers: 90, Deroo: 87 },
      tr: { 'A. Lagumdžija': 89 },
      nl: { Ahyi: 86 },
      fi: { Jokela: 87 },
      cz: { Indra: 85 },
      gr: { 'D. Mouchlias': 85 },
      ee: { Teppan: 82, Täht: 82 }
    },
    w: {
      it: { Egonu: 97, Orro: 95, Danesi: 94, Sylla: 93, Fahr: 93, Spirito: 92 },
      br: { Gabi: 96, Diana: 92, Kudiess: 92, Nyeme: 91 },
      tr: { Vargas: 97, Güneş: 93, Baladın: 90, Örge: 92 },
      us: { Poulter: 91, 'A. Skinner': 90, Ogbogu: 91 },
      jp: { Ishikawa: 92, Sato: 91, Seki: 91, Kojima: 91 },
      pl: { Stysiak: 92, Szczygłowska: 90 },
      cn: { Zhu: 93, Gong: 90, 'Y. Wang': 91 },
      rs: { Bošković: 96, Ognjenović: 90 },
      ru: { Fedorovtseva: 93 },
      nl: { Daalderop: 88 },
      se: { 'I. Haak': 95, 'A. Haak': 85 },
      do: { 'B. Martínez': 91, Castillo: 93 },
      ca: { 'Van Ryk': 89 },
      be: { Herbots: 88 },
      fr: { Cazaute: 87 },
      de: { Orthmann: 87 },
      th: { Moksri: 88 },
      ar: { Cugno: 88 },
      mx: { Maldonado: 85, Bricio: 86 },
      co: { Coneo: 85 },
      si: { Sillah: 85 },
      ch: { Künzler: 83 }
    }
  };
  const SKINFIX = {
    'm:pl:Leon': 2,
    "m:fr:N'Gapeth": 2,
    'm:br:Darlan': 2,
    'm:br:Judson': 2,
    'm:jp:Evbade-Dan': 2,
    'm:it:Russo': 0,
    'w:it:Egonu': 3,
    'w:it:Sylla': 2,
    'w:it:Adigwe': 3,
    'w:it:Nwakalor': 3,
    'w:it:Omoruyi': 3,
    'w:tr:Vargas': 2,
    'w:us:Ogbogu': 3,
    "w:us:O'Neal": 3,
    'w:us:Thompson': 2,
    'w:br:Gabi': 1,
    'w:fr:Sylves': 3,
    "m:be:D'Heer": 0
  };
  // ratings: atk attack, blk block, srv serve, rec receive and dig, set setting, spd speed
  SL.ATTR = ['atk', 'blk', 'srv', 'rec', 'set', 'spd'];
  SL.ATTRN = { atk: 'Attack', blk: 'Block', srv: 'Serve', rec: 'Receive', set: 'Setting', spd: 'Speed' };
  const W = {
    S: { set: 0.6, srv: 0.15, blk: 0.1, rec: 0.05, spd: 0.1 },
    O: { atk: 0.6, srv: 0.2, blk: 0.15, spd: 0.05 },
    H: { atk: 0.42, rec: 0.33, srv: 0.13, blk: 0.07, spd: 0.05 },
    M: { blk: 0.5, atk: 0.38, srv: 0.07, spd: 0.05 },
    L: { rec: 0.8, spd: 0.2 }
  };
  const BASE = {
    S: { atk: -22, blk: -8, srv: -3, rec: -10, set: 2, spd: -1 },
    O: { atk: 1, blk: -4, srv: 0, rec: -20, set: -30, spd: -5 },
    H: { atk: 0, blk: -8, srv: -2, rec: 1, set: -26, spd: 0 },
    M: { atk: 0, blk: 2, srv: -9, rec: -24, set: -30, spd: -6 },
    L: { atk: -45, blk: -50, srv: -40, rec: 1, set: -18, spd: 3 }
  };
  SL.POSN = { S: 'Setter', O: 'Opposite', H: 'Outside', M: 'Middle', L: 'Libero' };
  SL.ovr = (a, pos) => Math.round(Object.entries(W[pos]).reduce((s, [k, w]) => s + a[k] * w, 0));
  const hash = (s) => {
    let h = 2166136261;
    for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619);
    return h >>> 0;
  };
  SL.make = (pos, target, r) => {
    const a = {};
    for (const k of SL.ATTR) a[k] = Math.max(20, Math.min(99, Math.round(target + BASE[pos][k] + (r() - 0.5) * 7)));
    const d = target - SL.ovr(a, pos);
    for (const k of Object.keys(W[pos])) a[k] = Math.max(20, Math.min(99, a[k] + d));
    return a;
  };
  // Real heights in cm. Most come from the official FIVB and CEV team sheets (2022 to 2026); a few well-known players are from general knowledge.
  const CM = {
    m:
      `cz 201 Zajíček,190 Bartůněk,200 Vašina,198 Klajmon,176 Pavlíček,190 Moník,200 Indra
ee 207 Aganits,193 Vanker,193 Täht
tn 205 Boussabah,199 Kadhi,193 Ben Slimene,198 Karamosli,200 Bouaziz,194 Hfaiedh,199 Baccour,180 Ridene,198 Mbareki,` +
      `193 Ben Romdhane,204 Ben Tahar,201 Bongui,188 Korbosli
nl 215 Korenblek,197 Keemink,200 Ahyi,198 Plak,198 Berkhout,190 Koops,189 Klok,200 Tuinstra,205 Wijkstra,198 Bak,205 Wiltenburg
pl 180 Popiwczak,198 Komenda,201 Leon,199 Kochanowski,195 Semeniuk,179 Granieczny,200 Fornal,210 Jakubiszak,208 Sasak,205 Nowak,` +
      `188 Firlej,204 Bołądź,196 Śliwka,217 Lemański
ro 206 Bartha,191 Dumitru,197 Bălean,194 Aciobăniței,199 Magdaș,177 Kosinski,190 Bala,196 Lupu,204 Chițigoi
ar 175 Sánchez,190 M. Franchi,204 Gallego,191 Gómez,198 Palonsky,198 Loser,176 Danani,191 De Cecco,204 Kukartsev,197 Vicentín,` +
      `203 Zerba,180 Scarpa,198 Lima
fi 189 Ronkainen,202 Tyynismaa,190 Suihkonen,179 Köykkä,197 L. Marttila,203 Haapaniemi,202 Jokela,210 Savonsalmi,178 Breilin,` +
      `193 A. Marttila,193 Ivanov
fr 204 Chinenyeze,188 Grebennikov,207 Patry,183 Toniutti,194 N'Gapeth,196 Brizard,206 Le Goff,193 Henno,199 Clévenot,198 Louati,` +
      `183 Diez,202 Faure,202 Jouffroy,202 Huetz
kr 193 Cha,189 Hwang,182 Han,177 Jang,170 K. Park,197 Heo,195 Lim,198 Na,200 M. Park,194 Jeong,200 Im,205 Choi,189 Shin
dz 202 Bouyoucef,198 Arab,168 Zerouka,196 Amrat,188 Kadri,196 Ikken,202 Chikhi,196 Bourouba,195 Hosni,194 Dour,189 Hamimes
be 204 Reggers,203 Deroo,187 D'Hulst,199 Coolman,193 Plaskie,203 D'Heer,190 Rotty,181 Verwimp,198 Dermaux,186 Lantsoght,201 Fafchamps,191 Perin
it 211 Michieletto,200 Giannelli,178 Balaso,188 Sbertoli,204 Rychlicki,196 Bottolo,201 Galassi,201 Romanò,204 Anzani,207 Russo,` +
      `200 Gargiulo,193 Porro,200 Lavia,176 Laurenzano
ua 208 Drozd,194 Synytsia,197 Yanchuk,210 Semeniuk,194 Tupchii,190 Kovalov,186 Shchytkov,180 Boiko,187 Poluian,197 Kisiliuk,` +
      `180 Pampushko,208 Todua,197 Uryvkin,198 Koval
ca 200 Gyimah,192 Herr,204 Elser,200 Hoag,198 Howe,191 Elgert,208 Ketrzynski,195 Young,198 Schnitzer,177 Lui,200 Heslinga,` +
      `200 McCarthy,175 Currie,200 Sclater
jp 200 Onodera,190 Miyaura,195 Otsuka,178 Oya,188 Takahashi,176 Ogawa,191 Ishikawa,200 Kai,188 Nishimoto,171 Yamamoto,` +
      `195 Evbade-Dan,187 Nishida,180 Fukatsu,204 Yamauchi
tr 204 Tümer,211 Matić,201 Bülbül,206 Mandıracı,207 M. Lagumdžija,211 A. Lagumdžija,204 Yüksel,190 Hatipoğlu,194 Yenipazar,` +
      `190 Bayraktar,201 Kaya,200 Koç,194 Bayram
bg 208 S. Nikolov,200 I. Petkov,196 Atanasov,206 Nachev,201 Asparuhov,198 Tatarov,190 Bozhilov,196 Antov,188 Palev,207 A. Nikolov,` +
      `207 P. Petkov,208 Grozdanov
de 180 Graven,204 John,197 Peter,190 Zimmermann,201 Röhrs,183 Eckardt,203 Torwie,194 Reichert,210 Krick,194 Brand,200 Grozer,206 Brehme,185 Tille
rs 206 Nikolić,198 V. Mašulović,180 Negić,194 Ivović,197 Jovović,207 Perić,205 Gajović,205 N. Mašulović,202 Luburić,` +
      `200 Stefanović,190 Todorović,205 Nedeljković,196 Kujundžić
si 200 T. Štern,203 Pajenk,204 Kozamernik,214 Štalekar,185 Okroglič,186 Kovačič,193 Ž. Štern,200 Možič,206 Mujanović,202 J. Kržič,` +
      `200 Vinčić,192 Ropret,200 Urnaut
us 182 Briggs,208 Jendryk,202 Robinson,201 Averill,192 Ma'a,191 Champlin,184 Shoji,200 McHenry,195 Ewert,200 Garcia,198 Christenson
br 185 Cachopa,200 Darlan,195 Lucarelli,200 Arthur,198 Adriano,190 Honorato,200 Flávio,204 Judson
cu 208 Simón,190 López,202 Yant,197 Melgarejo`,
    w: `ch 189 Künzler,183 Matter,188 Sulser,184 Storck,178 Wieland,165 Mottis
ua 191 Meliushkyna
it 178 Orro,178 Cambi,193 Egonu,184 Sylla,184 Nervini,182 Giovannini,184 Omoruyi,195 Danesi,192 Fahr,187 Nwakalor,169 Fersino,174 Spirito
br 185 Roberta,178 Macris,185 Rosamaria,191 Kisy,180 Gabi,191 Bergmann,194 Diana,192 Kudiess,190 Lorena,199 Luzia,175 Nyeme,162 Natinha
tr 179 Özbay,184 Şahin,183 İ. Şahin,179 Aydın,187 Baladın,198 Güneş,194 Vargas,170 Örge
us 188 Poulter,180 Hancock,186 A. Skinner,193 Thompson,188 Ogbogu,203 Rettke,188 Hall,175 Hentz,188 M. Skinner
jp 171 Seki,159 Nakagawa,174 Wada,174 Ishikawa,178 Sato,181 Miyabe,182 Shimamura,185 Araki,184 Yamada,158 Kojima,162 Fukudome
pl 202 Stysiak,180 Grabka,190 Łukasik,191 Czyrniańska,188 Szlagowska,172 Szczygłowska
cn 183 Diao,198 Zhu,189 Gong,193 Yang,195 Wu,184 Zhuang,184 Tang,196 Wang,196 Y. Wang,197 Chen,173 M. Wang,177 Ni,189 Jin
rs 185 Mirković,193 Bošković,188 Aleksić,187 Popović,192 Osmajić,167 Jegdić,183 Ivanović,183 Ognjenović
nl 186 Van Aalen,185 Bongaerts,189 Daalderop,189 Knollema,180 L. Jasper,192 Timmerman,193 Baijens,174 Reesink,175 F. Jasper
de 189 Alsmeier,188 Orthmann,195 Weitzel,190 Schölzel,189 Strubbe
do 178 Marte,193 Tapia,201 B. Martínez,190 Peña,186 Peralta,192 J. Martínez,186 Hinojosa,200 González,167 Castillo,171 Rodríguez
ca 180 Baker,188 Van Ryk,185 Gray,187 Mitrovic,185 Savard,185 Johnson,186 White,191 Maglio,206 Smrek
cz 177 Valková,185 Mlejnková,188 Grozer,180 Pavlíková,184 Bukovská,188 Koulisiani,189 Jehlářová,190 Kneiflová,169 Digrinová,170 Dostálová
be 173 Van De Vyver,189 Krenicky,185 Martin,182 Herbots,175 Demeyer,192 Lemmens,188 Koulberg,165 Rampelberg
fr 180 Stojiljković,188 Ndiaye,184 Cazaute,185 Schalk,194 Sylves,186 Fanguedou
th 173 Guedpard,171 Sangthong,182 Moksri,180 Kongyot,173 Seetaloed,171 Kaewpin,186 Nuekjang,180 Bamrungsuk,185 Khunmuang,171 Pannoy,168 Khamwong
bg 178 Slavcheva,180 Paskova,183 Milanova,185 Saykova,187 Todorova,175 Pashkuleva
pr 183 Santos,170 Valentín,192 Abercrombie,185 Collazo,179 Enright,182 Victoria,192 Ocasio,192 Ortiz,191 Reyes,182 Rojas,172 Venegas,178 Vélez
ar 178 Mayer,191 Cugno,178 Bulaich,183 Salinas,182 Herrera,185 Farriol,187 Graff,165 Pelozo
kr 172 Dain,174 Jiwon,183 Seonwoo,181 Jiyun M.,180 Sohwi,182 Seungju,190 Hoyoung,185 Dahyeon,179 Jeongmin,164 Dahye,163 Yeongyeon
co 171 Velásquez,180 Marín,184 Segovia,177 Coneo,187 Olaya,185 Pascua,180 Martínez,183 Carabalí,180 Mosquera,193 Rangel,166 Toro
ke 180 Sande,179 Chebet,188 Barasa,192 Ekaru,155 Kundu
cm 170 M. Bikatal,182 Adiana,183 Bikatal,185 Olomo,186 Blamdai
ru 192 Fedorovtseva,194 Goncharova,190 Voronkova,190 Fetisova,196 Koroleva
se 194 I. Haak
mx 188 Bricio
si 189 Planinšec`
  };
  for (const g of ['m', 'w'])
    CM[g] = Object.fromEntries(
      CM[g].split('\n').map((l) => [
        l.slice(0, 2),
        Object.fromEntries(
          l
            .slice(3)
            .split(',')
            .map((e) => [e.slice(4), +e.slice(0, 3)])
        )
      ])
    );
  // nobody on the sheets under that name: the average of the players above for the position, give or take 5 cm
  const HT = (SL.HT = { m: { S: 1.91, O: 2.0, H: 1.97, M: 2.03, L: 1.81 }, w: { S: 1.78, O: 1.89, H: 1.84, M: 1.89, L: 1.7 } });
  // how much to stretch the drawing (30 px from foot to head, plus 7.5 px of head and shoe) so that one metre is always SL.PX pixels
  SL.PX = 19;
  SL.tall = (cm) => (SL.PX * cm - 7.5) / 30;
  SL.look = (n, r, g, pos, cm) => ({
    skin: +n.skin[Math.floor(r() * 4)],
    hair: +n.hair[Math.floor(r() * 4)],
    beard: g === 'm' && r() < 0.3,
    f: g === 'w',
    style: Math.floor(r() * 3),
    bulk: g === 'm' && r() < 0.25 ? 1 : 0,
    tall: SL.tall(cm)
  });
  const cache = {};
  SL.team = (id, g) => {
    const key = g + id;
    if (cache[key]) return cache[key];
    const n = SL.NAT[id],
      line = SQ[g].split('\n').find((l) => l.startsWith(id + ' ')),
      str = STR[g][id],
      squad = [];
    line
      .slice(3)
      .split('|')
      .forEach((grp) => {
        const pos = grp[0];
        grp
          .slice(1)
          .split(',')
          .forEach((q, i) => {
            const sp = q.indexOf(' '),
              num = +q.slice(0, sp),
              name = q.slice(sp + 1),
              r = FL.rng(hash(key + name)),
              first = i < (pos === 'H' || pos === 'M' ? 2 : 1),
              star = (STAR[g][id] || {})[name],
              t = star || Math.round(str - (first ? 0 : 5 + (i > 1 ? 2 : 0)) + (r() - 0.5) * 4),
              a = SL.make(pos, Math.min(98, t), r),
              guess = HT[g][pos] + (r() - 0.5) * 0.1,
              real = (CM[g][id] || {})[name],
              cm = real ? real / 100 : Math.round(guess * 100) / 100,
              look = SL.look(n, r, g, pos, cm),
              fx = SKINFIX[g + ':' + id + ':' + name];
            if (fx !== undefined) {
              look.skin = fx;
              if (fx > 1) look.hair = 1;
            }
            squad.push({ num, name, pos, a, ovr: SL.ovr(a, pos), cm, look });
          });
      });
    return (cache[key] = { ...n, g, squad, str });
  };
  // the line-up: S H M O H M in rotation order, then the libero
  SL.SLOTS = ['S', 'H', 'M', 'O', 'H', 'M', 'L'];
  SL.best = (squad) => {
    const used = new Set();
    return SL.SLOTS.map((s) => {
      let b = -1,
        bo = -1;
      squad.forEach((p, i) => {
        if (used.has(i)) return;
        const o = SL.ovr(p.a, s) + (p.pos === s ? 12 : 0);
        if (o > bo) {
          bo = o;
          b = i;
        }
      });
      used.add(b);
      return b;
    });
  };
  SL.rate = (squad, l) => {
    const p = l.map((i) => squad[i]),
      av = (f) => Math.round(f.reduce((a, b) => a + b, 0) / f.length);
    return {
      ovr: av(p.map((q, i) => SL.ovr(q.a, SL.SLOTS[i]))),
      att: av([1, 2, 3, 4, 5].map((i) => p[i].a.atk)),
      blk: av([2, 5, 3].map((i) => p[i].a.blk)),
      rec: av([1, 4, 6].map((i) => p[i].a.rec))
    };
  };
  SL.hash = hash;
})();
