const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error connecting to SQLite database:', err.message);
  } else {
    console.log('Connected to the SQLite database.');
  }
});

function initDB() {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      // 1. Create Users Table
      db.run(`
        CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          email TEXT NOT NULL,
          phone TEXT NOT NULL
        )
      `, (err) => {
        if (err) return reject(err);
      });

      // 2. Create Configurations Table with 'status' column
      db.run(`
        CREATE TABLE IF NOT EXISTS configurations (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER,
          brand TEXT NOT NULL,
          model TEXT NOT NULL,
          year INTEGER NOT NULL,
          trim TEXT NOT NULL,
          exterior_color TEXT NOT NULL,
          interior_color TEXT NOT NULL,
          options TEXT NOT NULL, -- JSON string of options
          total_price INTEGER NOT NULL,
          status TEXT DEFAULT 'Новий запит',
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
        )
      `, (err) => {
        if (err) return reject(err);
        
        // Safe migration: Add 'status' column if configurations table was created previously without it
        db.run(`ALTER TABLE configurations ADD COLUMN status TEXT DEFAULT 'Новий запит'`, (alterErr) => {
          // Ignore error if column already exists
          if (alterErr) {
            // Column already exists, which is fine
          } else {
            console.log('Database migrated: Added status column.');
          }
        });
      });

      // 3. Create Settings Table for global discounts/markup
      db.run(`
        CREATE TABLE IF NOT EXISTS settings (
          key TEXT PRIMARY KEY,
          value TEXT NOT NULL
        )
      `, (err) => {
        if (err) return reject(err);
        
        // Seed default discount setting to 0%
        db.run(`INSERT OR IGNORE INTO settings (key, value) VALUES ('global_discount', '0')`, (seedErr) => {
          if (seedErr) console.error('Error seeding settings:', seedErr.message);
          console.log('Database tables initialized successfully.');
          resolve();
        });
      });
    });
  });
}

module.exports = {
  db,
  initDB
};
