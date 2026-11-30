import {boards, rankingScope} from './leaderboard-boards.js?v=hatch-creatures';

(() => {
  const endpoint = 'https://thats-my-egg-leaderboards.djorchard-eggs.workers.dev/leaderboards';
  const status = document.querySelector('#leaderboards-status');
  const format = new Intl.NumberFormat('en-AU');
  const kilograms = new Intl.NumberFormat('en-AU', {minimumFractionDigits: 2, maximumFractionDigits: 2});
  const time = new Intl.DateTimeFormat('en-AU', {
    dateStyle: 'medium', timeStyle: 'short', timeZone: 'Australia/Brisbane',
  });
  const refreshInterval = 5 * 60 * 1000;
  let lastUpdate = null;

  function selectBoard() {
    const selected = boards.find(board => '#' + board.id === location.hash) ?? boards[0];
    for (const {id} of boards) {
      const active = id === selected.id;
      document.getElementById(id).hidden = !active;
      const link = document.querySelector('.leaderboards-bar a[href="#' + id + '"]');
      if (active) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
  }

  function validate(list) {
    return Array.isArray(list) && list.length <= 100 && list.every(row =>
      Number.isInteger(row.rank) && row.rank >= 1 && row.rank <= 100 &&
      (row.name === null || /^[A-Za-z0-9_]{1,20}$/.test(row.name)) &&
      Number.isSafeInteger(row.score) && row.score >= 0);
  }

  function formatScore({currency, weight, duration}, score) {
    if (duration) {
      const hours = Math.floor(score / 3600);
      const minutes = String(Math.floor(score / 60) % 60).padStart(2, '0');
      const seconds = String(score % 60).padStart(2, '0');
      return hours + ':' + minutes + ':' + seconds;
    }
    if (weight) return kilograms.format(score / 100);
    return (currency ? '$' : '') + format.format(score);
  }

  function render(board, rows) {
    const key = board.id;
    const body = document.querySelector('[data-board="' + key + '"]');
    const content = document.createDocumentFragment();
    for (const entry of rows) {
      const row = document.createElement('tr');
      const values = [entry.rank, entry.name ? '@' + entry.name : 'Roblox player'];
      if (board.weight) values.push(typeof entry.creature === 'string' ? entry.creature : 'Unavailable');
      values.push(formatScore(board, entry.score));
      row.append(...values.map(value => {
        const cell = document.createElement('td');
        cell.textContent = value;
        return cell;
      }));
      content.append(row);
    }
    body.replaceChildren(content);
    body.closest('table').hidden = rows.length === 0;
    document.querySelector('[data-empty="' + key + '"]').hidden = rows.length > 0;
  }

  async function load() {
    try {
      const response = await fetch(endpoint, {cache: 'no-cache', signal: AbortSignal.timeout(12000)});
      if (!response.ok) throw Error('Could not load rankings');
      const snapshot = await response.json();
      if (snapshot.scope !== rankingScope || snapshot.updatedAt === null) {
        for (const board of boards) render(board, []);
        lastUpdate = null;
        status.textContent = 'Rankings are waiting for the first update after the alpha reset.';
        return;
      }
      const entries = boards.map(board => [board,
        board.required || Object.hasOwn(snapshot, board.id) ? snapshot[board.id] : []]);
      if (!entries.every(([, list]) => validate(list))) throw Error('Invalid rankings');
      const timestamp = Date.parse(snapshot.updatedAt);
      if (!Number.isFinite(timestamp)) throw Error('Invalid update time');
      if (lastUpdate !== null && timestamp < lastUpdate) return;
      for (const [board, rows] of entries) render(board, rows);
      lastUpdate = timestamp;
      const label = time.format(timestamp) + ' AEST';
      status.textContent = Date.now() - timestamp > 3 * refreshInterval
        ? 'Showing the last available rankings from ' + label + '.'
        : 'Updated ' + label + '. Refreshes every five minutes.';
    } catch {
      status.textContent = lastUpdate
        ? 'Showing the last available rankings from ' + time.format(lastUpdate) + ' AEST.'
        : 'Rankings are temporarily unavailable.';
    }
  }

  selectBoard();
  window.addEventListener('hashchange', selectBoard);
  load();
  setInterval(() => {if (!document.hidden) load();}, refreshInterval);
})();
