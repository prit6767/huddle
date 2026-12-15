CREATE TABLE IF NOT EXISTS article_feedback (
 id TEXT PRIMARY KEY,
 created_at TEXT NOT NULL,
 slug TEXT NOT NULL,
 helpful INTEGER NOT NULL CHECK (helpful IN (0,1)),
 reason TEXT NOT NULL DEFAULT '' CHECK (length(reason) <= 500)
);
CREATE INDEX IF NOT EXISTS article_feedback_date ON article_feedback(created_at);
