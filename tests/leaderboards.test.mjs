import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {boards, rankingScope} from '../public/leaderboard-boards.js';
import worker, {refreshLeaderboards} from '../leaderboards-worker/index.mjs';

test('scheduled snapshot keeps separate top scores and survives bad or out-of-order refreshes', async () => {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec(readFileSync(new URL('../leaderboards-worker/schema.sql', import.meta.url), 'utf8'));
  const env = {ROBLOX_UNIVERSE_ID: '10772752721', ROBLOX_LEADERBOARDS_KEY: 'test-only',
    DB: {prepare(query) {
      const stmt = sqlite.prepare(query);
      return {
        bind(...args) {return {run() {stmt.run(...args); return {success: true};}};},
        first() {return stmt.get();},
      };
    }},
  };
  const site = 'https://thatsmyegg.com';
  const read = () => worker.fetch(new Request('https://worker.example/leaderboards', {headers: {Origin: site}}), env);
  let cashValue = 100;
  let fail = false;
  let failNames = false;
  let newStoresReady = false;
  let scopeEmpty = true;
  const fetcher = async (url, options) => {
    if (typeof url === 'string') {
      assert.equal(url, 'https://users.roblox.com/v1/users');
      assert.equal(options.headers['x-api-key'], undefined);
      assert.deepEqual(JSON.parse(options.body).userIds, [1, 2, 3]);
      return Response.json({data: [{id: 1, name: 'ExamplePlayer'}, {id: 2, name: 'OtherPlayer'}]});
    }
    assert.equal(options.headers['x-api-key'], 'test-only');
    assert.equal(url.searchParams.get('orderBy'), 'value desc');
    assert.equal(url.searchParams.get('maxPageSize'), '100');
    assert.match(url.pathname, /\/scopes\/alpha35\/entries$/);
    if (scopeEmpty) return new Response(null, {status: 404});
    if (fail) return new Response(null, {status: 503});
    if (url.pathname.includes('EggCashBalance_v1')) {
      if (!url.searchParams.has('pageToken')) {
        return Response.json({orderedDataStoreEntries: [{id: '1', value: cashValue}], nextPageToken: 'page2'});
      }
      return Response.json({orderedDataStoreEntries: [{id: '2', value: 90}]});
    }
    if (url.pathname.includes('EggUniqueDiscoveries_v1')) {
      return Response.json({orderedDataStoreEntries: [{id: '2', value: 3}, {id: '3', value: 3}]});
    }
    if (url.pathname.includes('EggHeaviestNamedHatch_v1')) {
      if (failNames) return new Response(null, {status: 503});
      if (!newStoresReady) return new Response(null, {status: 404});
      return Response.json({orderedDataStoreEntries: [
        {id: '2', value: 31 * 2 ** 24 + 6429493},
        {id: '3', value: 30 * 2 ** 24 + 8994778},
      ]});
    }
    const board = boards.find(({store}) => url.pathname.includes(store + '/'));
    assert.ok(board);
    if (!newStoresReady) return new Response(null, {status: 404});
    const entries = [{id: '3', value: boards.indexOf(board) * 10}];
    if (board.weight) entries.push({id: '2', value: 0});
    return Response.json({orderedDataStoreEntries: entries});
  };
  try {
    assert.deepEqual(boards.map(({id}) => id), ['cash', 'discoveries', 'eggsRescued', 'heaviestHatch', 'playTime', 'income']);
    const emptyBoards = Object.fromEntries(boards.map(({id}) => [id, []]));
    assert.deepEqual(await (await read()).json(), {scope: rankingScope, updatedAt: null, ...emptyBoards});
    const oldSnapshot = JSON.stringify({updatedAt: '1970-01-01T00:00:01.000Z',
      ...emptyBoards, cash: [{rank: 1, name: 'OldBalance', score: 146583210}]});
    sqlite.prepare('INSERT INTO leaderboard_snapshot VALUES (1, ?, ?)').run(1000, oldSnapshot);
    assert.deepEqual((await (await read()).json()).cash, [], 'A pre-reset D1 snapshot must never be served');
    assert.equal(await refreshLeaderboards({...env, ROBLOX_LEADERBOARDS_KEY: undefined}, 1000, fetcher), false);
    await refreshLeaderboards(env, 2000, fetcher);
    assert.deepEqual(await (await read()).json(), {
      scope: rankingScope, updatedAt: '1970-01-01T00:00:02.000Z', ...emptyBoards,
    });
    scopeEmpty = false;
    await refreshLeaderboards(env, 3000, fetcher);
    const response = await read();
    assert.equal(response.headers.get('Access-Control-Allow-Origin'), site);
    const published = await response.json();
    assert.deepEqual(published, {
      scope: rankingScope,
      updatedAt: '1970-01-01T00:00:03.000Z',
      ...emptyBoards,
      cash: [{rank: 1, name: 'ExamplePlayer', score: 100}, {rank: 2, name: 'OtherPlayer', score: 90}],
      discoveries: [{rank: 1, name: 'OtherPlayer', score: 3}, {rank: 1, name: null, score: 3}],
    });
    sqlite.prepare('UPDATE leaderboard_snapshot SET payload = ? WHERE id = 1').run(
      JSON.stringify({...published, running: [{rank: 1, name: 'ExamplePlayer', score: 5}]}));
    assert.deepEqual(await (await read()).json(), published, 'The API strips the removed boards from older snapshots');
    cashValue = 200;
    await refreshLeaderboards(env, 2000, fetcher);
    assert.deepEqual(await (await read()).json(), published);
    fail = true;
    await assert.rejects(refreshLeaderboards(env, 4000, fetcher), /HTTP 503/);
    assert.deepEqual(await (await read()).json(), published);
    fail = false;
    newStoresReady = true;
    await refreshLeaderboards(env, 5000, fetcher);
    const allBoards = await (await read()).json();
    for (const [index, board] of boards.entries()) {
      if (!board.required && !board.weight) {
        assert.deepEqual(allBoards[board.id], [{rank: 1, name: null, score: index * 10}]);
      }
    }
    assert.deepEqual(allBoards.heaviestHatch, [{rank: 1, name: null, score: 30, creature: 'Cockapoodle'}]);
    assert.equal(allBoards.cash[0].score, 200);
    failNames = true;
    await refreshLeaderboards(env, 6000, fetcher);
    assert.deepEqual((await (await read()).json()).heaviestHatch, [{rank: 1, name: null, score: 30, creature: null}]);
  } finally {
    sqlite.close();
  }
});
