CREATE TABLE IF NOT EXISTS quotes (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 reference TEXT NOT NULL UNIQUE,
 created_at TEXT NOT NULL,
 status TEXT NOT NULL DEFAULT 'Nouveau',
 profile TEXT NOT NULL,
 name TEXT NOT NULL,
 company TEXT,
 email TEXT NOT NULL,
 phone TEXT NOT NULL,
 city TEXT NOT NULL,
 type TEXT NOT NULL,
 surface TEXT,
 rooms TEXT,
 bathrooms TEXT,
 units TEXT,
 frequency TEXT,
 services TEXT NOT NULL,
 start_date TEXT,
 message TEXT,
 estimate TEXT,
 ip_hash TEXT
);
CREATE INDEX IF NOT EXISTS idx_quotes_created_at ON quotes(created_at);
CREATE INDEX IF NOT EXISTS idx_quotes_status ON quotes(status);