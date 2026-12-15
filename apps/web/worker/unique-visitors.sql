CREATE TABLE IF NOT EXISTS homeowner_visitors_daily (
 day TEXT NOT NULL,
 visitor_hash TEXT NOT NULL,
 PRIMARY KEY(day, visitor_hash)
) WITHOUT ROWID;
