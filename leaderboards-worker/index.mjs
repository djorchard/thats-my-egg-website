import {boards, rankingScope} from '../public/leaderboard-boards.js';
import publicWiki from '../content/public-wiki.json' with {type: 'json'};

const limit = 100;
const creatureCodeBase = 2 ** 24;
const creatureNames = new Map();
for (const {name} of publicWiki.creatures) {
  let code = 0;
  for (const char of name.toLowerCase().replace(/[^a-z0-9]/g, '')) {
    code = (code * 31 + char.charCodeAt(0)) % creatureCodeBase;
  }
  if (code !== 0) creatureNames.set(code, creatureNames.has(code) ? null : name);
}
const origins = new Set(['https://thatsmyegg.com', 'https://www.thatsmyegg.com']);
const emptySnapshot = JSON.stringify({
  scope: rankingScope, updatedAt: null, ...Object.fromEntries(boards.map(({id}) => [id, []])),
});
const validUser = name => typeof name === 'string' && /^[A-Za-z0-9_]{1,20}$/.test(name);

async function requestJson(fetcher, url, options, service) {
  const response = await fetcher(url, {...options, signal: AbortSignal.timeout(12000)});
  if (!response.ok) throw Error(service + ' returned HTTP ' + response.status);
  return response.json();
}

async function listTop(env, {store}, fetcher) {
  const url = new URL('https://apis.roblox.com/cloud/v2/universes/' + env.ROBLOX_UNIVERSE_ID +
    '/ordered-data-stores/' + store + '/scopes/' + rankingScope + '/entries');
  url.searchParams.set('maxPageSize', String(limit));
  url.searchParams.set('orderBy', 'value desc');
  const entries = [];
  const users = new Set();
  const tokens = new Set();
  while (entries.length < limit) {
    const response = await fetcher(url, {
      headers: {'x-api-key': env.ROBLOX_LEADERBOARDS_KEY},
      signal: AbortSignal.timeout(12000),
    });
    if (response.status === 404 && entries.length === 0 && tokens.size === 0) return [];
    if (!response.ok) throw Error(store + ' returned HTTP ' + response.status);
    const data = await response.json();
    const page = data.orderedDataStoreEntries ?? [];
    if (!Array.isArray(page)) throw Error('Invalid leaderboard response');
    for (const row of page) {
      const userId = Number(row.id);
      if (typeof row.id !== 'string' || !/^[1-9]\d*$/.test(row.id) || !Number.isSafeInteger(userId) ||
          !Number.isSafeInteger(row.value) || row.value < 0 || users.has(userId) ||
          (entries.length && row.value > entries.at(-1).score)) {
        throw Error('Invalid ordered leaderboard entry');
      }
      users.add(userId);
      entries.push({userId, score: row.value});
      if (entries.length === limit) break;
    }
    const token = data.nextPageToken;
    if (!token) break;
    if (typeof token !== 'string' || tokens.has(token) || tokens.size >= 10) {
      throw Error('Invalid leaderboard pagination');
    }
    tokens.add(token);
    url.searchParams.set('pageToken', token);
  }
  return entries;
}

async function publicNames(entries, fetcher) {
  const ids = [...new Set(entries.map(row => row.userId))];
  const names = new Map();
  for (let index = 0; index < ids.length; index += limit) {
    const userIds = ids.slice(index, index + limit);
    const requested = new Set(userIds);
    const result = await requestJson(fetcher, 'https://users.roblox.com/v1/users', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({userIds, excludeBannedUsers: true}),
    }, 'Roblox username lookup');
    if (!Array.isArray(result.data)) throw Error('Invalid username response');
    for (const user of result.data) {
      if (requested.has(user.id) && validUser(user.name)) names.set(user.id, user.name);
    }
  }
  return names;
}

function publicScores(rows, names, hatchDetails) {
  let rank = 0;
  let previous;
  return rows.map(({userId, score}, index) => {
    if (previous !== score) rank = index + 1;
    previous = score;
    const row = {rank, name: names.get(userId) ?? null, score};
    if (hatchDetails) {
      const packed = hatchDetails.get(userId);
      row.creature = Math.floor(packed / creatureCodeBase) === score
        ? creatureNames.get(packed % creatureCodeBase) ?? null : null;
    }
    return row;
  });
}

export async function refreshLeaderboards(env, scheduledTime, fetcher = fetch) {
  if (!env.ROBLOX_LEADERBOARDS_KEY) return false;
  if (!/^[1-9]\d*$/.test(env.ROBLOX_UNIVERSE_ID)) throw Error('Missing Roblox universe ID');
  const [lists, namedHatches] = await Promise.all([
    Promise.all(boards.map(async board => {
      const rows = await listTop(env, board, fetcher);
      return board.weight ? rows.filter(({score}) => score > 0) : rows;
    })),
    listTop(env, {store: 'EggHeaviestNamedHatch_v1'}, fetcher).catch(() => []),
  ]);
  const hatchDetails = new Map(namedHatches.map(({userId, score}) => [userId, score]));
  const names = await publicNames(lists.flat(), fetcher);
  const payload = JSON.stringify({
    scope: rankingScope,
    updatedAt: new Date(scheduledTime).toISOString(),
    ...Object.fromEntries(boards.map(({id, weight}, index) =>
      [id, publicScores(lists[index], names, weight ? hatchDetails : undefined)])),
  });
  const result = await env.DB.prepare(
    'INSERT INTO leaderboard_snapshot (id, refreshed_at, payload) VALUES (1, ?, ?) ' +
    'ON CONFLICT(id) DO UPDATE SET refreshed_at = excluded.refreshed_at, payload = excluded.payload ' +
    'WHERE excluded.refreshed_at > leaderboard_snapshot.refreshed_at'
  ).bind(scheduledTime, payload).run();
  if (!result.success) throw Error('Leaderboard snapshot write failed');
  return true;
}

export default {
  async scheduled(event, env, ctx) {
    ctx.waitUntil(refreshLeaderboards(env, event.scheduledTime));
  },
  async fetch(request, env) {
    const headers = new Headers({'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Vary': 'Origin'});
    const origin = request.headers.get('Origin');
    if (origins.has(origin)) headers.set('Access-Control-Allow-Origin', origin);
    const url = new URL(request.url);
    if (url.pathname !== '/leaderboards') return new Response('{"error":"Not found"}', {status: 404, headers});
    if (request.method !== 'GET') return new Response('{"error":"Method unavailable"}', {status: 405, headers});
    try {
      const snapshot = await env.DB.prepare('SELECT payload FROM leaderboard_snapshot WHERE id = 1').first();
      const saved = snapshot && JSON.parse(snapshot.payload);
      if (!saved || saved.scope !== rankingScope) {
        return new Response(emptySnapshot, {headers});
      }
      headers.set('Cache-Control', 'public, max-age=60');
      return Response.json({
        scope: rankingScope,
        updatedAt: saved.updatedAt,
        ...Object.fromEntries(boards.map(({id}) => [id, saved[id] ?? []])),
      }, {headers});
    } catch {
      return new Response('{"error":"Rankings are temporarily unavailable"}', {status: 503, headers});
    }
  },
};
