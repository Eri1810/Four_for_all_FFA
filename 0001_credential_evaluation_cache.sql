CREATE TABLE IF NOT EXISTS credential_evaluation_cache (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  next_check_at INTEGER NOT NULL,
  verified_at INTEGER NOT NULL DEFAULT 0,
  agencies TEXT
);
