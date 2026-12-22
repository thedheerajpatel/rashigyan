-- Anonymous prediction accuracy feedback (zero PII / no birth details)
CREATE TABLE IF NOT EXISTS feedback (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  vote TEXT NOT NULL CHECK (vote IN ('up', 'down')),
  mode TEXT NOT NULL DEFAULT 'birth' CHECK (mode IN ('birth', 'horary')),
  lang TEXT NOT NULL DEFAULT 'hi' CHECK (lang IN ('hi', 'en', 'hg')),
  model TEXT NOT NULL DEFAULT 'unknown',
  topic TEXT NOT NULL DEFAULT 'general',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_feedback_created ON feedback(created_at);
