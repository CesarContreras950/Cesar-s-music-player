// db.js 
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Create or open the SQLite database file
const dbPath = path.resolve(__dirname, 'music.db');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  // Create the songs table
  db.run(`
    CREATE TABLE IF NOT EXISTS songs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      artist TEXT NOT NULL,
      album TEXT,
      src TEXT NOT NULL,
      artwork TEXT DEFAULT 'default.jpg',
      favorite INTEGER DEFAULT 0
    )
  `);

  // Seed initial song if the table is empty
  db.get('SELECT COUNT(*) AS count FROM songs', (err, row) => {
    if (row && row.count === 0) {
      db.run(
        `INSERT INTO songs (title, artist, album, src, artwork) VALUES (?, ?, ?, ?, ?)`,
        ['SoundHelix Song 1', 'SoundHelix', 'Demo', 'assets/audio/SoundHelix-Song-1.mp3', 'default.jpg']
      );
    }
  });
});

module.exports = db;