export const escapeHtml = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const e = escapeHtml;
export const game = 'https://www.roblox.com/games/106981925573714/';
export const community = 'https://www.roblox.com/communities/1067037205';
export const discordInvite = 'https://discord.gg/nc2B68uqq';
const earlyAccessEvent = 'https://www.roblox.com/events/819698607386133079';
const socialLinks = [
  ['Discord', discordInvite],
  ['YouTube', 'https://www.youtube.com/@ThatsmyEgg'],
  ['TikTok', 'https://www.tiktok.com/@playthatsmyegg'],
  ['Instagram', 'https://www.instagram.com/playthatsmyegg/'],
  ['Facebook', 'https://www.facebook.com/playthatsmyegg/'],
  ['Threads', 'https://www.threads.com/@playthatsmyegg'],
  ['Twitch', 'https://www.twitch.tv/playthatsmyegg'],
  ['itch.io', 'https://orchardstudios.itch.io/thats-my-egg'],
];
export const formatDate = value => new Intl.DateTimeFormat('en-AU',{day:'numeric',month:'long',year:'numeric',timeZone:'Australia/Brisbane'}).format(new Date(`${value}T12:00:00+10:00`));

function header(base, current) {
  const nav = (label, href, key) => `<a class="nav-${key}" href="${href}"${current===key?' aria-current="page"':''}>${label}</a>`;
  return `<a class="skip" href="#main">Skip to content</a>
  <header class="site-header"><div class="header-inner">
    <a class="brand" href="${base}index.html" aria-label="That's my Egg! home"><img src="${base}assets/logo.png" width="510" height="248" alt="That's my Egg!"></a>
    <nav aria-label="Main navigation">
      ${nav('Home',`${base}index.html`,'home')}
      ${nav('News',`${base}updates/index.html`,'news')}
      ${nav('Wiki',`${base}wiki/index.html`,'wiki')}
      ${nav('Report a bug',`${base}report-bug/index.html`,'report')}
      ${nav('Early playtest',`${base}playtest/index.html`,'playtest')}
      ${nav('Rankings',`${base}leaderboards/index.html`,'leaderboards')}
    </nav>
    <a class="button small" href="${game}" target="_blank" rel="noopener">View on Roblox <span aria-hidden="true">↗</span></a>
  </div></header>`;
}
function footer(base) {
  const socials = socialLinks.map(([label, href]) => `<a href="${e(href)}" target="_blank" rel="noopener">${e(label)}</a>`).join('');
  return `<footer class="site-footer"><div class="footer-inner">
    <div class="footer-brand"><img src="${base}assets/orchard-studios-wordmark.png" width="960" height="201" alt="Orchard Studios" loading="lazy"><p>That's my Egg! is a Roblox game by Orchard Studios.<br>Currently under development.</p></div>
    <nav aria-label="Footer navigation"><a href="${base}updates/index.html">Development news</a><a href="${base}wiki/index.html">Creature wiki</a><a href="${base}playtest/index.html">Early playtest</a><a href="${base}feed.xml">RSS feed</a><a href="${base}report-bug/index.html">Report a bug</a><a href="${game}" target="_blank" rel="noopener">Roblox game page</a><a href="${community}" target="_blank" rel="noopener">Orchard Studios on Roblox</a></nav>
    <nav class="footer-socials" aria-labelledby="footer-socials-title"><h2 id="footer-socials-title">Follow us</h2>${socials}</nav>
  </div><div class="footer-legal"><span>© 2026 Orchard Studios</span></div></footer>`;
}
export function page(title, description, path, body, base='./', image='world.jpg') {
  const current=path===''?'home':path.startsWith('updates/')?'news':path.startsWith('playtest/')?'playtest':path.startsWith('wiki/')?'wiki':path.startsWith('report-bug/')?'report':path.startsWith('leaderboards/')?'leaderboards':'';
  return `<!doctype html><html lang="en"><head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#171c22">
  <title>${e(title)}</title><meta name="description" content="${e(description)}"><link rel="canonical" href="https://thatsmyegg.com/${path}">
  <meta property="og:type" content="${path.startsWith('updates/')&&path!=='updates/'?'article':'website'}"><meta property="og:title" content="${e(title)}"><meta property="og:description" content="${e(description)}"><meta property="og:url" content="https://thatsmyegg.com/${path}"><meta property="og:image" content="https://thatsmyegg.com/assets/${e(image)}"><meta name="twitter:card" content="summary_large_image">
  <link rel="icon" type="image/png" href="${base}assets/favicon.png"><link rel="alternate" type="application/rss+xml" title="That's my Egg! development news" href="${base}feed.xml"><link rel="stylesheet" href="${base}site.css">
  </head><body>${header(base,current)}<main id="main">${body}</main>${footer(base)}</body></html>`;
}
export function postCard(post, base='./') {
  return `<article class="news-post"><a class="post-image" href="${base}updates/${post.slug}/index.html" tabindex="-1" aria-hidden="true"><img src="${base}assets/${e(post.image)}" alt="" width="1664" height="936" loading="lazy"></a><div class="post-copy"><div class="post-meta"><span>${e(post.category)}</span><time datetime="${post.date}">${formatDate(post.date)}</time></div><h2><a href="${base}updates/${post.slug}/index.html">${e(post.title)}</a></h2><p>${e(post.summary)}</p><a class="text-link" href="${base}updates/${post.slug}/index.html">Read post <span aria-hidden="true">→</span></a></div></article>`;
}
export function home(posts) {
  return `<section class="hero" aria-label="That's my Egg!">
    <img class="hero-scene" src="assets/world.jpg" width="1664" height="936" alt="Labraduck chasing a player carrying an egg, with other creatures in the world" fetchpriority="high">
    <div class="hero-inner"><h1><img src="assets/logo-hero.png" width="1020" height="496" alt="That's my Egg!"></h1></div>
    <div class="hero-bottom"><div class="hero-summary"><p class="platform">A ROBLOX GAME</p><p>Steal eggs. Escape the guardians.<br>Hatch your own creature collection.</p></div><div class="hero-actions"><a class="text-link" href="#trailer">Watch trailer</a><a class="button" href="${game}" target="_blank" rel="noopener">View on Roblox <span aria-hidden="true">↗</span></a></div></div>
  </section>
  <aside class="development-bar"><div><strong>EARLY ACCESS</strong><p><time datetime="2027-01-01T09:00:00+10:00">Friday 1 January 2027 at 9 am AEST (Brisbane)</time></p><a href="${earlyAccessEvent}" target="_blank" rel="noopener">Get a Roblox reminder <span aria-hidden="true">↗</span></a></div></aside>
  <div class="content-width main-content">
  <section id="trailer" class="trailer-section" aria-labelledby="trailer-title" tabindex="-1">
    <div class="section-title"><h2 id="trailer-title">Gameplay trailer</h2><p>1 min</p></div>
    <div class="trailer-player">
      <video controls playsinline preload="none" width="1280" height="720" poster="assets/gameplay-trailer-poster.jpg" aria-labelledby="trailer-title" aria-describedby="trailer-description">
        <source src="assets/gameplay-trailer-60s.mp4" type="video/mp4">
        <track kind="captions" label="English" srclang="en" src="assets/gameplay-trailer-en.vtt">
        <a href="assets/gameplay-trailer-60s.mp4">Download the gameplay trailer</a>
      </video>
      <p id="trailer-description" hidden>Players grab wild eggs, outrun guardians, and hatch creatures in their gardens. They explore new biomes, visit the shop, dodge a fake egg explosion, and race for eggs. Early access starts 1 January 2027.</p>
      <a class="text-link trailer-reminder" href="${earlyAccessEvent}" target="_blank" rel="noopener">Get a Roblox reminder <span aria-hidden="true">↗</span></a>
    </div>
  </section>
  <section class="news-section" id="news"><div class="section-title"><h2>Latest news</h2><a href="updates/index.html">All posts <span aria-hidden="true">→</span></a></div><div class="news-layout"><div class="news-list">${posts.slice(0,3).map(p=>postCard(p)).join('')}</div><aside class="game-status"><h3>Development updates</h3><p>Updates every four days about new creatures and work on the game.</p><dl><div><dt>Status</dt><dd>In development</dd></div><div><dt>Platform</dt><dd>Roblox</dd></div></dl><a class="text-link" href="feed.xml">Subscribe via RSS <span aria-hidden="true">→</span></a></aside></div></section>
  <section class="about-section" id="about"><div class="about-copy"><h2>About the game</h2><p>That's my Egg! is a creature-collecting game on Roblox. Head out from Home, take an egg, and get back before its guardian catches you.</p><p>Bring eggs home to hatch, build your collection, and explore further into the world. We're developing the creatures, regions, and game systems together.</p><p class="muted">Features, designs, and balance will change during development.</p></div><div class="guardian-feature"><div class="guardian-image"><img src="assets/labraduck.png" width="512" height="512" alt="Labraduck, a golden feathered guardian with hanging ears and an orange bill" loading="lazy"></div><div><p class="label">BACKYARD GUARDIAN</p><h3>Labraduck</h3><p>The first guardian you'll meet. Those eggs aren't going anywhere without a chase.</p><p class="combination">Animal combination: Labrador + Duck</p><span class="media-type">Creature concept art</span></div></div></section>
  </div>`;
}
export function archive(posts) {
  return `<div class="content-width archive"><div class="page-heading"><p class="label">THAT'S MY EGG!</p><h1>Development news</h1><p>Progress updates, new creatures, and changes to the game.</p></div><div class="news-layout"><section aria-label="Development posts">${posts.map(p=>postCard(p,'../')).join('')}</section><aside class="game-status"><h2>Follow development</h2><p>The game is under development. These posts cover work in progress, rather than a finished release.</p><a class="text-link" href="../feed.xml">Subscribe via RSS <span aria-hidden="true">→</span></a></aside></div></div>`;
}
export function article(post) {
  const photo=(image,alt,caption,lazy=true,width=1200,height=800)=>`<figure><img src="../../assets/${e(image)}" alt="${e(alt)}" width="${e(width)}" height="${e(height)}"${lazy?' loading="lazy"':''}>${caption?`<figcaption>${e(caption)}</figcaption>`:''}</figure>`;
  const video=media=>`<figure class="article-video"><video controls playsinline preload="metadata" poster="../../assets/${e(media.poster)}" width="${e(media.width)}" height="${e(media.height)}" aria-label="${e(media.description)}"><source src="../../assets/${e(media.file)}" type="video/mp4"><a href="../../assets/${e(media.file)}">Watch or download the growth preview</a></video><figcaption>${e(media.caption)}</figcaption></figure>`;
  const launchLinks=post.showLaunchLinks?`<div class="launch-links"><a class="button" href="${earlyAccessEvent}" target="_blank" rel="noopener">Get a Roblox reminder <span aria-hidden="true">↗</span></a><a class="text-link" href="${game}" target="_blank" rel="noopener">View game on Roblox <span aria-hidden="true">↗</span></a></div>`:'';
  return `<article class="article"><a class="text-link" href="../index.html">← All development news</a><header class="article-header"><div class="post-meta"><span>${e(post.category)}</span><time datetime="${post.date}">${formatDate(post.date)}</time></div><h1>${e(post.title)}</h1><p class="article-summary">${e(post.summary)}</p>${launchLinks}</header>${photo(post.image,post.imageAlt,post.imageCaption,false,post.imageWidth,post.imageHeight)}${post.sections.map(s=>`<section><h2>${e(s.heading)}</h2>${s.paragraphs.map(p=>`<p>${e(p)}</p>`).join('')}${s.image?photo(s.image,s.imageAlt,s.imageCaption):''}${s.video?video(s.video):''}</section>`).join('')}<aside class="article-notice">That's my Egg! is under development. Features and artwork may change before release.</aside><a class="text-link" href="../index.html">← All development news</a></article>`;
}
