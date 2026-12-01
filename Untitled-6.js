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

  // Create the playback_events table
  db.run(`
    CREATE TABLE IF NOT EXISTS playback_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_id TEXT NOT NULL UNIQUE,
      playback_id TEXT NOT NULL,
      session_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      track_id TEXT NOT NULL,
      event_type TEXT NOT NULL,
      occurred_at TEXT NOT NULL,
      received_at TEXT NOT NULL,
      position_ms INTEGER NOT NULL,
      listened_ms_delta INTEGER NOT NULL,
      device_type TEXT NOT NULL
    )
  `);

  // Seed initial song if the table is empty
  db.get('SELECT COUNT(*) AS count FROM songs', (err, row) => {
    if (row && row.count === 0) {
      db.run(
        `INSERT INTO songs (title, artist, album, src, artwork) VALUES (?, ?, ?, ?, ?)`,
        ['Bohemian Rhapsody', 'Queen', 'A Night at the Opera', 'audio/bohemian-rhapsody.mp3', 'default.jpg']
      );
    }
  });
});

module.exports = db;