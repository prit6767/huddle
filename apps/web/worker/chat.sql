-- Aggregate counters only. Never persist text, cookies or raw IPs.
CREATE TABLE IF NOT EXISTS chat_usage (
 day TEXT NOT NULL,
 client TEXT NOT NULL,
 requests INTEGER NOT NULL,
 reserved INTEGER NOT NULL,
 PRIMARY KEY(day,client)
) WITHOUT ROWID;
