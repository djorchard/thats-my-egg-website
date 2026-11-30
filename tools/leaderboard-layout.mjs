function board(id, heading, description, score) {
  return `<section class="leaderboard-card" id="${id}" aria-labelledby="${id}-heading">
    <header>
      <h2 id="${id}-heading">${heading}</h2>
      <p>${description}</p>
    </header>
    <p class="leaderboard-empty" data-empty="${id}" hidden>No scores yet.</p>
    <table aria-labelledby="${id}-heading" hidden>
      <thead><tr><th scope="col">Rank</th><th scope="col">Roblox player</th><th scope="col">${score}</th></tr></thead>
      <tbody data-board="${id}"></tbody>
    </table>
  </section>`;
}

export function leaderboards() {
  return `<link rel="stylesheet" href="../leaderboards.css">
  <div class="content-width leaderboards-page">
    <div class="leaderboards-intro">
      <h1>Global Top 100</h1>
      <p>See who has saved the most Cash and discovered the most pets across all servers.</p>
    </div>
    <div class="leaderboards-bar">
      <nav aria-label="Jump to a leaderboard">
        <a href="#cash">Cash</a>
        <a href="#discoveries">Pet discoveries</a>
      </nav>
      <p id="leaderboards-status" role="status">Loading rankings.</p>
    </div>
    <noscript><p>Enable JavaScript to view the latest rankings.</p></noscript>
    <div class="leaderboards-grid">
      ${board('cash','Most Cash','Current saved Cash balance.','Cash')}
      ${board('discoveries','Most pet discoveries','Each species counts once, across all qualities.','Species')}
    </div>
  </div>
  <script src="../leaderboards.js" defer></script>`;
}
