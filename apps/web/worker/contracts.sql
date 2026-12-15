-- Required before enabling contract AI. No document contents are stored here.
CREATE TABLE IF NOT EXISTS contract_budget (
 day TEXT PRIMARY KEY,
 reserved_microusd INTEGER NOT NULL DEFAULT 0 CHECK(reserved_microusd >= 0),
 requests INTEGER NOT NULL DEFAULT 0 CHECK(requests >= 0)
);
