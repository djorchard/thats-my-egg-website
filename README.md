# That's my Egg! public website

<img src="public/assets/orchard-studios-wordmark-preview.png" width="320" alt="Orchard Studios">

Official Orchard Studios website and development diary for That's my Egg!.
Static pages are built with Node.js and hosted on GitHub Pages, with
thatsmyegg.com managed in Cloudflare.
Only this folder belongs in the public website repository. Never copy game
source, private reviews, credentials, reports, or internal development evidence.

## Local preview

Run `npm test`, `npm run build`, `npm run check`, then `npm run dev`.
Open http://127.0.0.1:8898. Stop the owned preview with Ctrl+C.
No package installation is needed for the static build. Production signups use
the separate private Cloudflare D1 database through the Worker in worker/.

## Global leaderboards

The Rankings page reads a five-minute snapshot from the separate Worker in
`leaderboards-worker/`. Its D1 table stores only the latest public rankings.
Cash ranks the current saved wallet balance. Pet discoveries count unique
species from saved discovery history, including species no longer owned.
Income per hour shows the last recorded rate. Eggs Rescued uses the saved
rescue total. Heaviest Hatch ranks the maximum comparable hatch weight in
hundredths of a kilogram and names the creature when a matching record is
available. Total Time Played ranks saved seconds and displays hours, minutes,
and seconds. Failed ranking refreshes retain the last successful snapshot.

The live Worker needs the `DB` binding in `leaderboards-worker/wrangler.jsonc`
and `ROBLOX_LEADERBOARDS_KEY` as a Worker secret. Use an Open Cloud key for
universe `10772752721` with `universe.ordered-data-store.scope.entry:read` only.
Provide the secret through Cloudflare, outside source and build output. The
Worker reads the website stores listed in `public/leaderboard-boards.js` in
`alpha35`. This scope includes only profiles that completed the alpha reset.
Heaviest Hatch also reads the derived `EggHeaviestNamedHatch_v1` ordered store.
Its value contains the weight score and a 24-bit code for the public catalogue
name. The Worker displays a name only when the weight matches the rank and the
public catalogue resolves the code.
For a future reset, update the website scope in the game and Worker together.
The Worker serves snapshots tagged with its current scope.

```powershell
npx wrangler d1 execute thats-my-egg-leaderboards --remote --config leaderboards-worker/wrangler.jsonc --file leaderboards-worker/schema.sql
npx wrangler deploy --config leaderboards-worker/wrangler.jsonc
```

## Add a development update

Add a record to `content/posts.json`, using the existing post as the schema.
Use a unique date-prefixed slug, a Brisbane calendar date, category, title,
summary, image filename, imageAlt, and sections with headings and paragraphs.
From 6 December 2026, each new development post uses one photo and one real
Studio Play video showing the verified new features. A labelled still from the
same recording is acceptable; relevant existing Play footage can be reused.
Do not substitute Edit captures, artwork or image slideshows. Leave existing
posts and their media unchanged unless a correction is explicitly requested.
Set the photo's image, imageAlt, imageCaption, imageWidth and imageHeight fields.
Add a section video with file, poster, width, height, description and caption.
Preserve aspect ratios and verify native-player playback on desktop and phone.
Lead with why the player cares and use concise, dry humour grounded in the work.
Copy public-safe media into `public/assets/`. Do not backdate or invent work.
Distinguish work in progress from released features and verified gameplay.

Run the build and check commands, review the generated post, then commit and
push to main. GitHub Actions rebuilds and publishes the homepage, archive,
individual articles, RSS feed, and sitemap. Daniel authorized the Codex
publisher on 7 November 2026, then changed posts to every four days at 9 pm
Brisbane time. A new development post requires at least 72 elapsed hours since
the last verified development publication. It follows the
private project's DAILY_WEBSITE_UPDATES.md, using verified changes and retaining
evidence outside this public repository.

## Player pages

- /playtest/ links directly to the Roblox alpha preview and explains how to join.
  It links to the Orchard Studios Roblox community and the bug report page.
- /report-bug/ reuses the existing report form, screenshot annotations and
  private report service. No developer inbox or private report list is served.
- /wiki/ has player guides, illustrated creature profiles, regional pages, and
  search. Edit `content/public-wiki.json` for copy and facts. The build generates
  the directories and search list from those same public records.
- report-bug/config.json contains the public report service URL and Turnstile site key.

## Domain

In GitHub repository Settings, Pages, use GitHub Actions and set the custom
domain to thatsmyegg.com. Verify the domain in the GitHub account first.
In Cloudflare use DNS-only A records for @ with these GitHub Pages addresses:
185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153.
Use a DNS-only CNAME for www pointing to djorchard.github.io. Preserve email
and unrelated records. Enable Enforce HTTPS after GitHub issues its certificate.
The build retains CNAME in the output.

Official references checked 7 November 2026:
https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site
https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages

## Artwork and fonts

Existing project-owned generated artwork is reused for the hero and creature
art. Current post photos and the development gallery use actual Studio captures
taken on 7 November 2026. Asset source paths,
hashes, and export details are in `artwork-manifest.json`. Originals remain in
the private game project. Builder font files are unchanged; see the bundled
font NOTICE for usage terms.
