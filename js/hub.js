// Draws the icons and the cards from js/games.js.
// <main data-open="claude"> opens the artifacts; without it, the folders of this site.
{
  const main = document.getElementById('games');
  const link = (g) =>
    main.dataset.open === 'claude' ? `https://claude.ai/artifact/${g.claude}` : `./${g.id}/`;
  const icon = (g) => `<img src="img/${g.id}-icon.png" alt="">`;
  const card = (g) => `
    <a class="g" data-app="${g.name}" href="${link(g)}" style="--c:${g.bg};--t:${g.text}">
      <img src="img/${g.id}.png" alt="">
      <div>
        <span><h2>${g.name}</h2>${g.sub}</span>
        <b class="hub-play">PLAY</b>
      </div>
    </a>`;
  document.getElementById('row').innerHTML = window.GAMES.map(icon).join('');
  main.innerHTML = window.GAMES.map(card).join('');
}
