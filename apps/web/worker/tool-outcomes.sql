CREATE TABLE IF NOT EXISTS homeowner_tool_outcomes_daily (
 day TEXT NOT NULL,
 visitor_hash TEXT NOT NULL,
 event TEXT NOT NULL,
 PRIMARY KEY(day, visitor_hash, event)
) WITHOUT ROWID;
