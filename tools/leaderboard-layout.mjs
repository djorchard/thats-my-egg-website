import {boards} from '../public/leaderboard-boards.js';

function board({id, heading, description, column, weight}) {
  return `<section class="leaderboard-card" id="${id}" aria-labelledby="${id}-heading">
    <header>
      <h2 id="${id}-heading">${heading}</h2>
      <p>${description}</p>
    </header>
    <p class="leaderboard-empty" data-empty="${id}" hidden>No scores yet.</p>
    <table aria-labelledby="${id}-heading" hidden>
      <thead><tr><th scope="col">Rank</th><th scope="col">Roblox player</th>${weight ? '<th scope="col">Creature</th>' : ''}<th scope="col">${column}</th></tr></thead>
      <tbody data-board="${id}"></tbody>
    </table>
  </section>`;
}

export function leaderboards() {
  return `<link rel="stylesheet" href="../leaderboards.css?v=hatch-creatures">
  <div class="content-width leaderboards-page">
    <div class="leaderboards-intro">
      <h1>Global Top 100</h1>
      <p>Compare saved scores across all servers. Players can appear while they are offline.</p>
    </div>
    <div class="leaderboards-bar">
      <nav aria-label="Choose a leaderboard">
        ${boards.map(({id, name}) => `<a href="#${id}">${name}</a>`).join('')}
      </nav>
      <p id="leaderboards-status" role="status">Loading rankings.</p>
    </div>
    <noscript><p>Enable JavaScript to view the latest rankings.</p></noscript>
    ${boards.map(board).join('')}
  </div>
  <script type="module" src="../leaderboards.js?v=hatch-creatures"></script>`;
}
