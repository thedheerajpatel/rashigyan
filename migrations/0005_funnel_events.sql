-- Anonymous daily funnel step counters (ZERO PII, NO IP, NO birth data, NO user text)
CREATE TABLE IF NOT EXISTS funnel_events (
  day TEXT NOT NULL,
  step TEXT NOT NULL,
  lang TEXT NOT NULL,
  count INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, step, lang)
);
