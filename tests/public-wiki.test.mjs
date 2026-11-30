import assert from 'node:assert/strict';
import test from 'node:test';
import {wikiPages} from '../tools/public-wiki.mjs';

test('the creature directory follows Discover groups and links every Meteore hatchling', async () => {
  const pages = await wikiPages((_title, _description, _path, body) => body);
  const byPath = new Map(pages.map(({path, html}) => [path, html]));
  const directory = byPath.get('wiki/creatures/index.html');
  const groupIds = [...directory.matchAll(/<section class="wiki-section" id="([^"]+)"/g)].map(match => match[1]);
  assert.deepEqual(groupIds, [
    'backyard', 'farmland', 'lake', 'forest', 'jungle', 'desert', 'volcano', 'inferno',
    'sky-foothills', 'sky-mountains', 'outer-space', 'coral-reef', 'deep-ocean',
    'lost-world', 'meteor', 'special'
  ]);
  assert.match(directory, /href="#meteor">Meteor<\/a>/);

  const group = id => directory.match(new RegExp(`<section class="wiki-section" id="${id}">([\\s\\S]*?)</section>`))[1];
  const cardSlugs = html => [...html.matchAll(/\/creatures\/([a-z0-9-]+)\/index\.html/g)].map(match => match[1]);
  const meteor = ['cindergoo', 'grim-creeper', 'hushstilt', 'noddlepod', 'orbwink', 'riftshell', 'starfrill'];
  assert.deepEqual(cardSlugs(group('meteor')), meteor);
  assert.deepEqual(cardSlugs(group('special')), ['rambutan']);
  assert.ok(cardSlugs(group('forest')).includes('botterfly'));
  assert.ok(!cardSlugs(group('lake')).includes('botterfly'));

  const guide = byPath.get('wiki/guides/meteor-eggs/index.html');
  assert.deepEqual(cardSlugs(guide), meteor);
  for (const slug of meteor) {
    assert.match(byPath.get(`wiki/creatures/${slug}/index.html`), /guides\/meteor-eggs\/index\.html/);
  }

  for (const archived of ['fennthorn', 'kiwink']) {
    assert.ok(!cardSlugs(directory).includes(archived));
    assert.match(byPath.get(`wiki/creatures/${archived}/index.html`), /This creature is archived/);
  }
});
