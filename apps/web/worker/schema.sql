CREATE TABLE IF NOT EXISTS homeowner_daily (
  day TEXT NOT NULL,
  path TEXT NOT NULL,
  channel TEXT NOT NULL,
  country TEXT NOT NULL,
  views INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day,path,channel,country)
) WITHOUT ROWID;
