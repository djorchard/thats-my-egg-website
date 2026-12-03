import {readFile} from 'node:fs/promises';
import {escapeHtml as e, formatDate} from './layout.mjs';

const wikiUrl = (base, path = '') => `${base}wiki/${path}index.html`;
const regionPath = region => `regions/${region.id.replaceAll('_', '-')}/`;
const creaturePath = creature => `creatures/${creature.slug}/`;
const guidePath = guide => `guides/${guide.slug}/`;
const icon = (base, file) => file ? `<img class="wiki-icon" src="${base}wiki-assets/icons/${file}" width="32" height="32" alt="" loading="lazy">` : '';
const link = (base, path, label, file) => `<a${file ? ' class="wiki-icon-label"' : ''} href="${wikiUrl(base, path)}">${icon(base, file)}${e(label)}</a>`;
const slug = value => typeof value === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
const text = value => typeof value === 'string' && value.trim() && !/[\u2013\u2014]/u.test(value);
const lines = value => Array.isArray(value) && value.length && value.every(text);
const iconFile = value => typeof value === 'string' && /^[a-z0-9-]+\.png$/.test(value);

function allowFields(value, keys, label) {
  if (!value || typeof value !== 'object' || Array.isArray(value) ||
      Object.keys(value).some(key => !keys.includes(key))) {
    throw Error(`Unexpected public wiki fields in ${label}`);
  }
}

function validateMedia(media) {
  allowFields(media, ['file', 'alt', 'caption', 'width', 'height'], 'wiki image');
  if (typeof media.file !== 'string' || !/^(?:assets|wiki-assets\/illustrations)\/[a-z0-9-]+\.(?:jpg|png|webp)$/.test(media.file) ||
      !text(media.alt) || !text(media.caption) ||
      ![media.width, media.height].every(value => Number.isInteger(value) && value > 0)) throw Error('Invalid public wiki image');
}

function validate(data) {
  allowFields(data, ['updated', 'notice', 'creatures', 'regions', 'guides'], 'root');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data.updated) || !Number.isFinite(Date.parse(data.updated)) ||
      !text(data.notice)) throw Error('Invalid public wiki introduction');

  const regions = new Set();
  for (const region of data.regions) {
    allowFields(region, ['id', 'name', 'description', 'route', 'guardian', 'previewRoster', 'hidden', 'background', 'icon', 'media'], 'region');
    if (!/^[a-z0-9_]+$/.test(region.id) || regions.has(region.id) ||
        ![region.name, region.description, region.route].every(text) ||
        (region.guardian !== null && !text(region.guardian)) ||
        ('previewRoster' in region && !lines(region.previewRoster)) ||
        ('hidden' in region && region.hidden !== true) ||
        ('background' in region && (typeof region.background !== 'string' || !/^[a-z0-9-]+\.webp$/.test(region.background))) ||
        ('icon' in region && !iconFile(region.icon)) ||
        ('media' in region && !Array.isArray(region.media))) {
      throw Error(`Invalid public region ${region.id}`);
    }
    region.media?.forEach(validateMedia);
    regions.add(region.id);
  }

  const creatures = new Set();
  for (const creature of data.creatures) {
    allowFields(creature, ['slug', 'name', 'description', 'animalCombination', 'region', 'image', 'archived', 'hatchGift'], 'creature');
    if (!slug(creature.slug) || creatures.has(creature.slug) ||
        ![creature.name, creature.description, creature.animalCombination].every(text) ||
        ('archived' in creature && creature.archived !== true) ||
        ('hatchGift' in creature && !text(creature.hatchGift)) ||
        !regions.has(creature.region) || !/^[a-z0-9-]+\.png$/.test(creature.image)) {
      throw Error(`Invalid public creature ${creature.slug}`);
    }
    creatures.add(creature.slug);
  }
  for (const region of data.regions) {
    if (region.guardian && !data.creatures.some(c => !c.archived && c.name === region.guardian && c.region === region.id)) {
      throw Error(`Invalid public guardian in ${region.id}`);
    }
  }

  const guides = new Set();
  for (const guide of data.guides) {
    allowFields(guide, ['slug', 'title', 'summary', 'sections', 'icon'], 'guide');
    if (!slug(guide.slug) || guides.has(guide.slug) || ![guide.title, guide.summary].every(text) ||
        !Array.isArray(guide.sections) || !guide.sections.length || ('icon' in guide && !iconFile(guide.icon))) {
      throw Error(`Invalid public guide ${guide.slug}`);
    }
    guides.add(guide.slug);
    for (const section of guide.sections) {
      allowFields(section, ['title', 'paragraphs', 'steps', 'media'], 'guide section');
      if (!text(section.title) || !lines(section.paragraphs) || ('steps' in section && !lines(section.steps))) {
        throw Error(`Invalid public guide section in ${guide.slug}`);
      }
      if ('media' in section) validateMedia(section.media);
    }
  }
}

function nav(base, section, path) {
  const pages = [
    ['', 'Overview', 'home.png'], ['guides/', 'Player guides', 'egg.png'],
    ['creatures/', 'Creatures', 'pets.png'], ['regions/', 'Regions', 'backyard.png']
  ];
  return `<nav class="wiki-nav" aria-label="Wiki sections">${pages.map(([url, title, file]) =>
    `<a class="wiki-icon-label${section === url ? ' is-active' : ''}" href="${wikiUrl(base, url)}"${path === url ? ' aria-current="page"' : ''}>${icon(base, file)}${title}</a>`
  ).join('')}</nav>`;
}

function searchForm(base, results = false) {
  return `<form class="wiki-search" action="${wikiUrl(base, 'search/')}" role="search" aria-label="Wiki search"${results ? ' data-wiki-search' : ''}>
    <label class="wiki-visually-hidden" for="wiki-query">Search the wiki</label>
    <input type="search" id="wiki-query" name="q" maxlength="120" placeholder="Search the wiki">
    ${results ? `<label class="wiki-visually-hidden" for="wiki-kind">Page type</label>
    <select id="wiki-kind" name="type"><option value="">All pages</option><option value="Guide">Guides</option><option value="Creature">Creatures</option><option value="Region">Regions</option></select>` : ''}
    <button type="submit">Search</button>
  </form>`;
}

function contents(items, base) {
  return `<nav class="wiki-contents" aria-label="On this page"><strong>On this page</strong>
    <ul>${items.map(([id, name, file]) => `<li><a${file ? ' class="wiki-icon-label"' : ''} href="#${id}">${icon(base, file)}${e(name)}</a></li>`).join('')}</ul></nav>`;
}

function shell(data, base, path, title, body, {section = path, crumb = [], outline = [], intro = '', search = true, titleIcon} = {}) {
  const trail = [link(base, '', 'Wiki'), ...crumb, `<span aria-current="page">${e(title)}</span>`]
    .map(item => `<li>${item}</li>`).join('');
  return `<link rel="stylesheet" href="${base}wiki.css">
    <div class="wiki-shell">
      <div class="wiki-toolbar">${nav(base, section, path)}${search ? searchForm(base) : ''}</div>
      <article class="wiki-main${outline.length ? ' has-outline' : ''}${path === 'creatures/' ? ' wiki-directory' : ''}">
        ${path ? `<nav class="wiki-breadcrumbs" aria-label="Breadcrumb"><ol>${trail}</ol></nav>` : ''}
        <header class="wiki-heading"><h1${titleIcon ? ' class="wiki-icon-label"' : ''}>${icon(base, titleIcon)}${e(title)}</h1>${intro ? `<p class="wiki-lead">${e(intro)}</p>` : ''}</header>
        ${outline.length ? contents(outline, base) : ''}
        <div class="wiki-article-body">${body}</div>
        <footer class="wiki-updated">Wiki updated <time datetime="${e(data.updated)}">${formatDate(data.updated)}</time></footer>
      </article>
    </div>`;
}

const guideCards = (data, base) => `<ul class="wiki-topic-list">${data.guides.map(guide =>
  `<li>${link(base, guidePath(guide), guide.title, guide.icon)}<p>${e(guide.summary)}</p></li>`
).join('')}</ul>`;
const related = links => `<ul class="wiki-related">${links.map(a => `<li>${a}</li>`).join('')}</ul>`;
const creatureCard = (creature, regions, base) => `<li><a href="${wikiUrl(base, creaturePath(creature))}">
  <span class="wiki-creature-art"><img src="${base}wiki-assets/${creature.image}" alt="" width="512" height="512" loading="lazy"></span>
  <span class="wiki-creature-label"><strong>${e(creature.name)}</strong><span class="wiki-creature-region">${e(regions.get(creature.region).name)}</span></span>
</a></li>`;
const scenery = region => `wiki-assets/biomes/${region.background}`;
const backdrop = (base, region) => region.background
  ? `<img class="wiki-biome-backdrop" src="${base}${scenery(region)}" alt="" loading="lazy" decoding="async">`
  : '';
const figure = (base, media) => `<figure class="wiki-figure"><img src="${base}${media.file}" alt="${e(media.alt)}"
  width="${media.width}" height="${media.height}" loading="lazy" decoding="async">
  <figcaption>${e(media.caption)}</figcaption></figure>`;
const regionCards = (base, regions) => `<ul class="wiki-topic-list wiki-region-list">${regions.map(region => {
  const image = region.background ? scenery(region) : region.media?.[0]?.file;
  return `<li><a href="${wikiUrl(base, regionPath(region))}">
    ${image ? `<img class="wiki-region-thumbnail" src="${base}${image}" alt="" loading="lazy" decoding="async">` : ''}
    <span class="wiki-icon-label">${icon(base, region.icon)}${e(region.name)}</span></a>
    <p>${e(region.description)}</p></li>`;
}).join('')}</ul>`;
const facts = rows => `<dl class="wiki-facts">${rows.map(([name, value]) =>
  `<div><dt>${name}</dt><dd>${value}</dd></div>`
).join('')}</dl>`;

function searchContents(data, regions, activeCreatures, base) {
  const entries = [
    ...data.guides.map(g => ({
      title: g.title, path: guidePath(g), type: 'Guide', description: g.summary, icon: g.icon,
      terms: g.sections.flatMap(s => [s.title, ...s.paragraphs, ...(s.steps ?? [])]).join(' ')
    })),
    ...activeCreatures.map(c => ({
      title: c.name, path: creaturePath(c), type: 'Creature',
      description: `${regions.get(c.region).name} · ${c.animalCombination}`, terms: `${c.description} ${c.slug.replaceAll('-', ' ')} ${c.hatchGift ?? ''}`
    })),
    ...data.regions.filter(r => !r.hidden).map(r => ({
      title: r.name, path: regionPath(r), type: 'Region', description: r.description, icon: r.icon,
      terms: [r.route, r.guardian, ...(r.previewRoster ?? [])].join(' ')
    }))
  ].sort((a, b) => a.title.localeCompare(b.title, 'en'));
  return `${searchForm(base, true)}
    <p class="wiki-search-count" role="status"></p>
    <noscript><p>Use your browser's Find command to search this page list.</p></noscript>
    <ul class="wiki-search-results">${entries.map(entry => `<li data-type="${entry.type}" data-terms="${e(entry.terms)}">
      <div data-wiki-result-title>${link(base, entry.path, entry.title, entry.icon)} <span>${entry.type}</span></div>
      <p>${e(entry.description)}</p>
    </li>`).join('')}</ul>
    <script src="${base}wiki-search.js" defer></script>`;
}

export async function wikiPages(page) {
  const data = JSON.parse(await readFile(new URL('../content/public-wiki.json', import.meta.url), 'utf8'));
  validate(data);
  const regions = new Map(data.regions.map(region => [region.id, region]));
  const activeCreatures = data.creatures.filter(creature => !creature.archived && !regions.get(creature.region).hidden);
  // The public roster follows the order of the in-game Discover collection.
  const collectionGroups = Map.groupBy(activeCreatures, creature => creature.region);
  const entries = [];
  const add = (path, base, title, description, body, options) => {
    const url = `wiki/${path}`;
    entries.push({
      path: `${url}index.html`, url,
      html: page(`${title} | That's my Egg! Wiki`, description, url, shell(data, base, path, title, body, options), base)
    });
  };
  const redirect = (path, base, target, label) => {
    const destination = wikiUrl(base, target);
    entries.push({
      path: `wiki/${path}index.html`,
      html: `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="robots" content="noindex">
        <meta http-equiv="refresh" content="0;url=${destination}"><title>${label}</title>
        <h1>${label}</h1><p>${link(base, target, label)}</p></html>`
    });
  };

  let base = '../';
  const featured = activeCreatures.filter(c => ['labraduck', 'hamsturtle', 'donkeyote', 'treewi'].includes(c.slug));
  const home = `<div class="wiki-welcome">
    <div><h2>Your first egg run</h2><p>Venture out from Home, take an egg, escape its guardian, and hatch a creature for your collection.</p>
    ${link(base, 'guides/getting-started/', 'Follow the first-egg guide')}</div>
    <img src="${base}assets/backyard-current-20261107.jpg" alt="Sunnyside Backyard in a development screenshot">
  </div>
  <p class="wiki-notice">${e(data.notice)}</p>
  <section class="wiki-section"><h2>Player guides</h2>${guideCards(data, base)}</section>
  <section class="wiki-section"><div class="wiki-section-heading"><h2>Creature directory</h2>${link(base, 'creatures/', `Browse ${activeCreatures.length} profiles`)}</div>
    <ul class="wiki-creature-grid">${featured.map(c => creatureCard(c, regions, base)).join('')}</ul></section>
  <section class="wiki-section"><div class="wiki-section-heading"><h2>Regions</h2>${link(base, 'regions/', 'Browse all regions')}</div>
    ${regionCards(base, ['backyard', 'farmland', 'lake', 'forest'].map(id => regions.get(id)).filter(region => !region.hidden))}</section>`;
  add('', base, 'Game wiki', "The official player reference for eggs, guardians, creatures, and regions in That's my Egg!", home, {
    intro: "Player guides and an illustrated reference for the world of That's my Egg!", titleIcon: 'home.png'
  });

  base = '../../';
  add('search/', base, 'Search the wiki', 'Find creatures, regions, and player guides.', searchContents(data, regions, activeCreatures, base), {search: false});
  add('guides/', base, 'Player guides', 'Learn how to get your first egg, escape guardians, and care for pets.', guideCards(data, base), {titleIcon: 'egg.png'});
  const sections = [...collectionGroups].map(([id, creatures]) => ({region: regions.get(id), creatures, anchor: id.replaceAll('_', '-')}));
  add('creatures/', base, 'Creatures', 'Browse creature profiles by biome and collection.',
    sections.map(({region, creatures, anchor}) => `<section class="wiki-section" id="${anchor}">
      <div class="wiki-biome-panel">${backdrop(base, region)}
        <h2>${link(base, regionPath(region), region.name, region.icon)}</h2>
        <ul class="wiki-creature-grid">${creatures.map(c => creatureCard(c, regions, base)).join('')}</ul>
      </div>
    </section>`).join(''), {
      intro: `Browse ${activeCreatures.length} illustrated profiles by biome, including Meteor and Special.`,
      outline: sections.map(({region, anchor}) => [anchor, region.name, region.icon]), titleIcon: 'pets.png'
    });

  const routes = [...Map.groupBy(data.regions, region => region.route)].map(([name, routeRegions], index) => ({
    name, anchor: `route-${index}`, regions: routeRegions.filter(region => !region.hidden)
  })).filter(route => route.regions.length);
  add('regions/', base, 'Regions', "Explore Home and the biomes of That's my Egg!",
    routes.map(({name, anchor, regions}) => `<section class="wiki-section" id="${anchor}"><h2>${e(name)}</h2>
      ${regionCards(base, regions)}</section>`).join(''),
    {intro: 'Home, the biomes grouped by travel route, and the Meteor and Special collections.',
      outline: routes.map(({name, anchor}) => [anchor, name]), titleIcon: 'backyard.png'});

  base = '../../../';
  for (const creature of data.creatures) {
    const region = regions.get(creature.region);
    if (region.hidden) {
      redirect(creaturePath(creature), base, 'creatures/', 'Creature directory');
      continue;
    }
    const guardian = region.guardian === creature.name ? [['Role', 'Regional guardian']] : [];
    const body = `<div class="wiki-profile">
      <div><p class="wiki-lead">${e(creature.description)}</p>
      ${creature.archived ? '<p class="wiki-notice">This creature is archived and is outside the current Discover roster.</p>' : ''}</div>
      <aside class="wiki-infobox" aria-label="${e(creature.name)} facts">
        <figure><div class="wiki-portrait-scene">${backdrop(base, region)}
          <img class="wiki-profile-creature" src="${base}wiki-assets/${creature.image}" width="512" height="512" alt="${e(creature.name)}"></div>
        <figcaption>Creature artwork</figcaption></figure>
        ${facts([['Region', link(base, regionPath(region), region.name)], ['Animal combination', e(creature.animalCombination)], ...guardian,
          ...(creature.hatchGift ? [['First eligible hatch gifts', e(creature.hatchGift)]] : [])])}
      </aside>
      <section class="wiki-section"><h2>Related pages</h2>${related([
        link(base, regionPath(region), region.name),
        region.id === 'meteor' ? link(base, 'guides/meteor-eggs/', 'Meteor eggs') : link(base, 'guides/eggs-and-hatching/', 'Eggs and hatching'),
        link(base, 'guides/pets-and-gardens/', 'Pets and gardens')
      ])}</section>
    </div>`;
    add(creaturePath(creature), base, creature.name, creature.description, body, {
      section: 'creatures/', crumb: [link(base, 'creatures/', 'Creatures')], titleIcon: region.icon
    });
  }

  for (const guide of data.guides) {
    const sections = guide.sections.map((section, i) => [`section-${i + 1}`, section.title]);
    let gifts = '';
    if (guide.slug === 'eggs-and-hatching') {
      sections.push(['hatch-gifts', 'Gifts by creature']);
      const groups = [...collectionGroups].map(([id, creatures]) => {
        const rows = creatures.filter(c => c.hatchGift).map(c => [link(base, creaturePath(c), c.name), e(c.hatchGift)]);
        return rows.length ? `<details><summary>${e(regions.get(id).name)}</summary>${facts(rows)}</details>` : '';
      });
      gifts = `<section class="wiki-section" id="hatch-gifts"><h2>Gifts by creature</h2><p>Choose a biome to see the gifts each creature brings on its first eligible hatch.</p>${groups.join('')}</section>`;
    }
    const body = guide.sections.map((section, i) => `<section class="wiki-section" id="${sections[i][0]}">
      <h2>${e(section.title)}</h2>${section.paragraphs.map(p => `<p>${e(p)}</p>`).join('')}
      ${section.steps ? `<ol class="wiki-steps">${section.steps.map(s => `<li>${e(s)}</li>`).join('')}</ol>` : ''}
      ${section.media ? figure(base, section.media) : ''}
    </section>`).join('') + gifts + (guide.slug === 'meteor-eggs' ? `<section class="wiki-section"><h2>Meteor creature profiles</h2>
      ${related((collectionGroups.get('meteor') ?? []).map(creature => link(base, creaturePath(creature), creature.name)))}</section>` : '') +
      `<section class="wiki-section"><h2>Related guides</h2>${related(data.guides.filter(g =>
      g.slug !== guide.slug
    ).map(g => link(base, guidePath(g), g.title)))}</section>`;
    add(guidePath(guide), base, guide.title, guide.summary, body, {
      section: 'guides/', crumb: [link(base, 'guides/', 'Player guides')], outline: sections, intro: guide.summary, titleIcon: guide.icon
    });
  }

  for (const region of data.regions) {
    if (region.hidden) {
      redirect(regionPath(region), base, 'regions/', 'Regions');
      continue;
    }
    const creatures = collectionGroups.get(region.id) ?? [];
    const roster = region.previewRoster?.map(name => {
      const profile = creatures.find(c => c.name === name);
      return `<li>${profile ? link(base, creaturePath(profile), name) : e(name)}</li>`;
    }).join('');
    const guardian = creatures.find(c => c.name === region.guardian);
    const notes = [['Route', e(region.route)]];
    if (guardian) notes.push(['Guardian', link(base, creaturePath(guardian), guardian.name)]);
    const landscape = region.background
      ? figure(base, {file: scenery(region), width: 1080, height: 720,
        alt: `Illustrated environment for ${region.name}`, caption: `${region.name} artwork from Discover`})
      : '';
    const photos = (region.media ?? []).map(media => figure(base, media));
    const body = `${landscape}${facts(notes)}
      ${photos.length ? `<section class="wiki-section"><h2>In game</h2><div class="wiki-photo-grid">${photos.join('')}</div></section>` : ''}
      ${roster ? `<section class="wiki-section"><h2>Egg pool in the development build</h2><ul>${roster}</ul></section>` : ''}
      ${region.id === 'home' ? `<section class="wiki-section"><h2>Your garden and collection</h2>${guideCards(data, base)}</section>` : ''}
      ${creatures.length ? `<section class="wiki-section"><h2>Creature profiles</h2><ul class="wiki-creature-grid">${
        creatures.map(c => creatureCard(c, regions, base)).join('')
      }</ul></section>` : ''}
      <section class="wiki-section"><h2>Related pages</h2>${related([
        link(base, 'regions/', 'All regions'), link(base, 'creatures/', 'Creature directory'),
        region.id === 'meteor' ? link(base, 'guides/meteor-eggs/', 'Meteor eggs') : link(base, 'guides/guardians-and-escapes/', 'Guardians and escapes')
      ])}</section>`;
    add(regionPath(region), base, region.name, region.description, body, {
      section: 'regions/', crumb: [link(base, 'regions/', 'Regions')], intro: region.description, titleIcon: region.icon
    });
  }
  return entries;
}
