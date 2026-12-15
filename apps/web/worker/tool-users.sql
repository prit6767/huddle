CREATE TABLE IF NOT EXISTS homeowner_tool_users (
 visitor_hash TEXT PRIMARY KEY,
 first_used TEXT NOT NULL
) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS homeowner_tool_users_daily (
 day TEXT NOT NULL,
 visitor_hash TEXT NOT NULL,
 PRIMARY KEY(day, visitor_hash)
) WITHOUT ROWID;
