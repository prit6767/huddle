CREATE TABLE IF NOT EXISTS website_ip_visitors_daily (
 day TEXT NOT NULL,
 ip_hash TEXT NOT NULL,
 visitor_hash TEXT NOT NULL,
 PRIMARY KEY(day,ip_hash,visitor_hash)
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS website_ip_visitors_browser ON website_ip_visitors_daily(visitor_hash);
