(() => {
  const endpoint = 'https://thats-my-egg-leaderboards.djorchard-eggs.workers.dev/leaderboards';
  const status = document.querySelector('#leaderboards-status');
  const format = new Intl.NumberFormat('en-AU');
  const time = new Intl.DateTimeFormat('en-AU', {
    dateStyle: 'medium', timeStyle: 'short', timeZone: 'Australia/Brisbane',
  });
  const refreshInterval = 5 * 60 * 1000;
  let lastUpdate = null;

  function validate(list) {
    return Array.isArray(list) && list.length <= 100 && list.every(row =>
      Number.isInteger(row.rank) && row.rank >= 1 && row.rank <= 100 &&
      (row.name === null || /^[A-Za-z0-9_]{1,20}$/.test(row.name)) &&
      Number.isSafeInteger(row.score) && row.score >= 0);
  }

  function render(key, rows) {
    const body = document.querySelector('[data-board="' + key + '"]');
    const content = document.createDocumentFragment();
    for (const entry of rows) {
      const row = document.createElement('tr');
      row.append(...[entry.rank, entry.name ? '@' + entry.name : 'Roblox player',
        (key === 'cash' ? '$' : '') + format.format(entry.score)].map(value => {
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
      const response = await fetch(endpoint, {signal: AbortSignal.timeout(12000)});
      if (!response.ok) throw Error('Could not load rankings');
      const snapshot = await response.json();
      if (!validate(snapshot.cash) || !validate(snapshot.discoveries)) throw Error('Invalid rankings');
      if (snapshot.updatedAt === null) {
        if (!lastUpdate) status.textContent = 'Rankings are waiting for their first update.';
        return;
      }
      const timestamp = Date.parse(snapshot.updatedAt);
      if (!Number.isFinite(timestamp)) throw Error('Invalid update time');
      if (lastUpdate !== null && timestamp < lastUpdate) return;
      render('cash', snapshot.cash);
      render('discoveries', snapshot.discoveries);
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

  load();
  setInterval(() => {if (!document.hidden) load();}, refreshInterval);
})();
