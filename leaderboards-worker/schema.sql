CREATE TABLE IF NOT EXISTS leaderboard_snapshot (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  refreshed_at INTEGER NOT NULL,
  payload TEXT NOT NULL
);
