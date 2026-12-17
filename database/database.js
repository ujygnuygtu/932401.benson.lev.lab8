const sqlite3 = require('sqlite3');

const db = new sqlite3.Database('./database/ads.db');

db.run(`
    CREATE TABLE IF NOT EXISTS ads (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        price REAL NOT NULL CHECK(price >= 0),
        category TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'active'
            CHECK(status IN ('active', 'sold', 'archived'))
    )
`);



module.exports = db;