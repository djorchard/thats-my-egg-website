import {community, discordInvite, game} from './layout.mjs';

export function playtest() {
  return `<div class="content-width playtest-page">
    <div class="playtest-intro">
      <h1>Play the early development build</h1>
      <p>That's my Egg! is open on Roblox. Sign in to your Roblox account to play right away.</p>
      <a class="button" href="${game}">Play on Roblox <span aria-hidden="true">↗</span></a>
    </div>
    <section class="playtest-panel" aria-labelledby="play-heading">
      <h2 id="play-heading">How to join</h2>
      <ol class="playtest-steps">
        <li>Open That's my Egg! using the Play on Roblox button.</li>
        <li>Sign in to Roblox if prompted, then tap or click <strong>Play</strong>.</li>
        <li>Open the Roblox app when prompted. Install Roblox first if it isn't already on your device.</li>
      </ol>
    </section>
    <aside class="playtest-note">
      <h2>Help shape the game</h2>
      <p>Try stealing an egg, escaping the guardian and hatching a creature at home. The game is still in development, so features and balance can change.</p>
      <p><a class="text-link" href="${discordInvite}" target="_blank" rel="noopener">Join our Discord</a> and tell us what you think. We'd love to hear what you enjoyed, where you got stuck, and what you'd like to see next.</p>
      <p><a class="text-link" href="${community}">Join Orchard Studios on Roblox</a> for studio updates, or <a class="text-link" href="../report-bug/index.html">report a bug</a> if something goes wrong.</p>
    </aside>
  </div>`;
}
