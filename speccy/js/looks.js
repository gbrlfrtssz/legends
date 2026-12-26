// What some players look like: skin (0 light, 4 tan, 1 medium, 2 brown, 3 dark), hair (0 dark brown, 1 black, 2 blond, 3 light brown, 4 red),
// style (s short, m mullet, c curly, b bun, x bald) and a + for a beard. My best recollection; anybody not listed gets a plain look. Edit freely.
window.FL = window.FL || {};
FL.LOOKS = (
  'Nick Daicos:03s;Josh Daicos:40s;Marcus Bontempelli:03s;Max Gawn:03b+;Luke Jackson:11m;Isaac Heeney:02s;Bailey Smith:02m;' +
  'Harley Reid:02m;Nasiah Wanganeen-Milera:21c;Kysaiah Pickett:21c;Shai Bolton:21c;Izak Rankine:21c;Charlie Cameron:21s;' +
  'Nick Watson:02m;Zak Butters:02m;Harry Sheezel:41c;Errol Gulden:40s;Chad Warner:02s;Brodie Grundy:00m+;Patrick Cripps:03s+;' +
  'Sam Walsh:02s;Charlie Curnow:03m+;Harry McKay:03s;Jeremy Cameron:03m;Patrick Dangerfield:03s+;Toby Greene:00s+;Max Holmes:02s;' +
  'Tom Stewart:00s+;Lachie Neale:02s;Scott Pendlebury:00s;Darcy Moore:02s;Dayne Zorko:00s+;Harris Andrews:03s;Will Ashcroft:03s;' +
  'Hugh McCluggage:03s;Josh Dunkley:00s+;Cam Rayner:00m+;Logan Morris:02m;Aliir Aliir:31s;Mac Andrew:31s;Mabior Chol:31s;' +
  'Jason Horne-Francis:03m;Connor Rozee:00s;Mitch Georgiades:03m;Aaron Naughton:03c;Sam Darcy:03s;Tim English:03s;Ed Richards:04s;' +
  'Jordan Dawson:03s;Riley Thilthorpe:02s;Darcy Fogarty:00m+;Rory Laird:03s;Caleb Serong:10s;Andrew Brayshaw:02s;Josh Treacy:04m+;' +
  'Jye Amiss:02s;Alex Pearce:11b+;Matt Rowell:04s;Noah Anderson:02s;Touk Miller:20s+;Christian Petracca:10s+;Daniel Rioli:21s+;' +
  'Ben Long:21s+;Bailey Humphrey:02m;Tom Green:03s;Clayton Oliver:04s;Lachie Whitfield:02s;Jesse Hogan:03s+;Aaron Cadman:02m;' +
  'Sam Taylor:03s+;Jai Newcombe:02m;Zach Merrett:03s;James Sicily:00s+;Will Day:03s;Jarman Impey:21s+;Jack Ginnivan:02s;' +
  'Jack Gunston:03s;Tom Barrass:04m+;Changkuoth Jiath:31s;Josh Weddle:10c;Luke Davies-Uniacke:03s;Tristan Xerri:40m+;Nick Larkey:03s;' +
  'Cam Zurhaar:00s+;Caleb Daniel:20s;George Wardlaw:02s;Colby McKercher:02s;Luke Parker:03s+;Tim Taranto:40s;Tom Lynch:03s+;' +
  'Noah Balta:20s;Toby Nankervis:03s+;Nick Vlastuin:03s+;Sam Lalor:02s;Max King:03s;Jack Sinclair:03s;Brad Hill:21s+;' +
  'Callum Wilkie:03s;Liam Ryan:21s;Jake Stringer:00s+;Isaac Quaynor:21s;Jordan De Goey:00s+;Brayden Maynard:00s+;Jamie Elliott:00s;' +
  'Darcy Cameron:03s+;Tom Papley:00s;Isaac Kako:41s;Archie Perkins:20s;Nate Caddy:03s;Andrew McGrath:03s;Keidean Coleman:21s;' +
  'Brandon Starcevich:03s;Tim Kelly:21s+;Elliot Yeo:21s+;Liam Baker:02m;Jack Viney:00s+;Jake Waterman:03m;Bayley Fritsch:02m;' +
  'Christian Salem:40s+;Jake Lever:00s+;Murphy Reid:02s;Josh Worrell:03s;Wayne Milera:21s;Esava Ratugolea:21s;Jed Walter:20s;' +
  'Levi Ashcroft:03s;Zac Bailey:10s;Oscar Allen:02s'
).split(';');
FL.realLook = {};
{
  const ST = { s: 'short', m: 'mullet', c: 'curly', b: 'bun', x: 'bald' },
    by = {};
  for (const v of FL.LOOKS) {
    const [n, k] = v.split(':');
    by[n] = k;
  }
  for (const t of FL.teams)
    for (const d of t.squad)
      if (!d.made) {
        const k = by[d.name];
        FL.realLook[d.name + ' ' + d.pos] =
          FL.realLook[d.name] =
          d.look =
            {
              ...d.look,
              skin: k ? +k[0] : d.look.skin > 1 ? 4 : 0,
              hair: k ? +k[1] : d.look.hair === 1 ? 0 : d.look.hair,
              style: k ? ST[k[2]] : 'short',
              beard: k && k[3] ? 1 : 0
            };
      }
}
