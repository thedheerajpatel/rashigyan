-- Expand feedback.lang allowlist to all 7 supported AI reply languages (preserving existing rows)
CREATE TABLE IF NOT EXISTS feedback_new (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  vote TEXT NOT NULL CHECK (vote IN ('up', 'down')),
  mode TEXT NOT NULL DEFAULT 'birth' CHECK (mode IN ('birth', 'horary')),
  lang TEXT NOT NULL DEFAULT 'en' CHECK (lang IN ('hi', 'en', 'hg', 'or', 'mr', 'gu', 'bn')),
  model TEXT NOT NULL DEFAULT 'unknown',
  topic TEXT NOT NULL DEFAULT 'general',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
INSERT INTO feedback_new (id, vote, mode, lang, model, topic, created_at)
  SELECT id, vote, mode, lang, model, topic, created_at FROM feedback;
DROP TABLE feedback;
ALTER TABLE feedback_new RENAME TO feedback;
CREATE INDEX IF NOT EXISTS idx_feedback_created ON feedback(created_at);
