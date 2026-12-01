// server.js
const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./db');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.resolve(__dirname, '../client')));

// 1. GET all songs for the playlist
app.get('/api/songs', (req, res) => {
  db.all('SELECT * FROM songs', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// 2. POST a new song to the database
app.post('/api/songs', (req, res) => {
  const { title, artist, album, src, artwork } = req.body;
  db.run(
    `INSERT INTO songs (title, artist, album, src, artwork) VALUES (?, ?, ?, ?, ?)`,
    [title, artist, album || '', src, artwork || 'default.jpg'],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({ id: this.lastID, title, artist, album, src, artwork, favorite: 0 });
    }
  );
});

// 3. PATCH to toggle favorite status
app.patch('/api/songs/:id/favorite', (req, res) => {
  db.run(
    `UPDATE songs SET favorite = CASE WHEN favorite = 1 THEN 0 ELSE 1 END WHERE id = ?`,
    [req.params.id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ updated: this.changes });
    }
  );
});

// 4. DELETE a song
app.delete('/api/songs/:id', (req, res) => {
  db.run(`DELETE FROM songs WHERE id = ?`, [req.params.id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ deleted: this.changes });
  });
});

// 5. POST a listening event (sent by the player every 15 seconds while a song plays)
app.post('/api/events/playback', (req, res) => {
  const event = { ...req.body, received_at: new Date().toISOString() };
  console.log('Playback event received:', event);
  res.status(201).json({ ok: true, event });
});

app.listen(PORT, () => {
  console.log(`Music player backend running at http://localhost:${PORT}`);
});