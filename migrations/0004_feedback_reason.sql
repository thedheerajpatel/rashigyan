-- Add optional non-PII reason tag to feedback table for thumbs-down diagnostics
ALTER TABLE feedback ADD COLUMN reason TEXT NOT NULL DEFAULT ''
  CHECK (reason IN ('', 'inaccurate_timing', 'wrong_chart_data', 'too_technical', 'wrong_language', 'unhelpful_remedy', 'other'));
