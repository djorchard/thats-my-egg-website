import assert from 'node:assert/strict';
import test from 'node:test';
import {home, page} from '../tools/layout.mjs';
import {wikiPages} from '../tools/public-wiki.mjs';

test('the creature directory follows Discover groups and links every Meteore hatchling', async () => {
  const pages = await wikiPages((_title, _description, _path, body) => body);
  const byPath = new Map(pages.map(({path, html}) => [path, html]));
  const directory = byPath.get('wiki/creatures/index.html');
  const groupIds = [...directory.matchAll(/<section class="wiki-section" id="([^"]+)"/g)].map(match => match[1]);
  assert.deepEqual(groupIds, [
    'backyard', 'farmland', 'lake', 'forest', 'jungle', 'desert', 'volcano', 'inferno', 'meteor', 'special'
  ]);
  assert.match(directory, /href="#meteor">.*Meteor<\/a>/);

  const group = id => directory.match(new RegExp(`<section class="wiki-section" id="${id}">([\\s\\S]*?)</section>`))[1];
  const cardSlugs = html => [...html.matchAll(/\/creatures\/([a-z0-9-]+)\/index\.html/g)].map(match => match[1]);
  const meteor = ['cindergoo', 'grim-creeper', 'hushstilt', 'noddlepod', 'orbwink', 'riftshell', 'starfrill'];
  assert.deepEqual(cardSlugs(group('meteor')), meteor);
  assert.deepEqual(cardSlugs(group('special')), ['rambutan']);
  assert.equal([...directory.matchAll(/class="wiki-biome-backdrop"/g)].length, groupIds.length);
  assert.ok(cardSlugs(group('forest')).includes('botterfly'));
  assert.ok(!cardSlugs(group('lake')).includes('botterfly'));

  const guide = byPath.get('wiki/guides/meteor-eggs/index.html');
  assert.deepEqual(cardSlugs(guide), meteor);
  assert.match(guide, /falls for 16 seconds/);
  assert.match(guide, /label above the rock counts eggs still buried/);
  assert.doesNotMatch(guide, /180 health/);
  for (const slug of meteor) {
    assert.match(byPath.get(`wiki/creatures/${slug}/index.html`), /guides\/meteor-eggs\/index\.html/);
  }

  for (const archived of ['fennthorn', 'kiwink']) {
    assert.ok(!cardSlugs(directory).includes(archived));
    assert.match(byPath.get(`wiki/creatures/${archived}/index.html`), /This creature is archived/);
  }
});

test('hatch gift lookup, profiles and search show the same public gifts', async () => {
  const pages = await wikiPages((_title, _description, _path, body) => body);
  const byPath = new Map(pages.map(entry => [entry.path, entry.html]));
  const lookup = byPath.get('wiki/guides/eggs-and-hatching/index.html').split('id="hatch-gifts"')[1];
  assert.match(lookup, /Badgermunk<\/a><\/dt><dd>Mushroom Spawn/);
  assert.match(lookup, /Kangamoo<\/a><\/dt><dd>Spring pad/);
  assert.match(lookup, /Twigfrill<\/a><\/dt><dd>Spike trap/);
  assert.doesNotMatch(lookup, /Batacuda|Cuttlecrest/);
  assert.match(byPath.get('wiki/creatures/ladymole/index.html'), /First eligible hatch gifts<\/dt><dd>Mushrooms/);
  assert.match(byPath.get('wiki/creatures/bunblebee/index.html'), /First eligible hatch gifts<\/dt><dd>Carrot Seeds and Honey Trap/);
  assert.match(byPath.get('wiki/guides/pets-and-gardens/index.html'), /Babies wait for you to hand-feed them/);
  assert.match(byPath.get('wiki/search/index.html'), /data-terms="[^"]*Mushroom Spawn"/);
});

test('development biomes and their creatures are excluded from the public wiki', async () => {
  const pages = await wikiPages((_title, _description, _path, body) => body);
  const byPath = new Map(pages.map(entry => [entry.path, entry]));
  const index = byPath.get('wiki/regions/index.html').html;
  const search = byPath.get('wiki/search/index.html').html;
  for (const region of ['sky-foothills', 'sky-mountains', 'outer-space', 'coral-reef', 'deep-ocean', 'lost-world']) {
    assert.ok(!index.includes(`/regions/${region}/`));
    assert.ok(!search.includes(`/regions/${region}/`));
    const oldPage = byPath.get(`wiki/regions/${region}/index.html`);
    assert.equal(oldPage.url, undefined);
    assert.match(oldPage.html, /content="noindex"/);
    assert.match(oldPage.html, /http-equiv="refresh" content="0;url=\.\.\/\.\.\/\.\.\/wiki\/regions\/index\.html"/);
  }
  assert.ok(!search.includes('/creatures/batacuda/'));
  assert.equal(byPath.get('wiki/creatures/batacuda/index.html').url, undefined);
});

test('the home page keeps the About section and omits its nav link and the development gallery', () => {
  const html = page('Home', 'Home page', '', home([]));
  assert.match(html, /id="about"/);
  assert.doesNotMatch(html, /class="nav-about"|id="screenshots"|From development/);
});
