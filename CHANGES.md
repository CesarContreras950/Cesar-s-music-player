# Changes

## 2026-12-02: Drag and drop music

**client/index.html**
- Added a drop area above the playlist with a **choose files** button for people who'd rather pick files.

**client/js/music-player.js**
- Drop audio files anywhere on the page to add them to the playlist (`addFiles()`). Non-audio files are skipped and the message says how many.
- `Artist - Title.mp3` file names are split into artist and title; other names use the file name as the title.
- If nothing is playing, the first dropped song starts.
- Dropped songs play from the browser's memory, are not saved to the database, and don't send listening-stat events.

**client/css/music-player.css**
- Styles for the drop area, which lights up while you drag files over the page.

## 2026-11-26: Playlist fix and server connection

**client/index.html**
- Removed the stray `::marker` text and the broken/unclosed `<li>` tags that were pasted below the playlist (they were copied from browser DevTools).
- The playlist is now a single `<ul id="playlist">` that JavaScript fills in.
- Added `<h1 id="track-title">` so the song title shows (the JS already looked for it).
- Removed the hardcoded `src` on `<audio>`; the JS sets it for each song.

**client/js/music-player.js**
- Songs now come from the server: `loadSongs()` calls `GET /api/songs` and turns each database row into a track (`toTrack()`).
- If the server can't be reached (e.g. opening index.html straight from disk), it falls back to the built-in SoundHelix song and logs a warning.
- Removed the broken `loadTrack()` function. It read `playlist[index].src`, but `playlist` is the `<ul>` element, not the song list, so it would have crashed.
- `playCurrentTrack()` now loads the current song first if nothing is loaded yet. (`setTrack()` was already setting `audio.src` correctly on every track change.)
- The playing song is highlighted in the playlist (`current` class).
- Start volume now matches the slider (70%).

**client/css/music-player.css**
- Playlist rows show a pointer cursor, and the current song is bold.

## How to run
```
npm install
npm start
```
Then open http://localhost:3000. Add a song with:
```
curl -X POST http://localhost:3000/api/songs -H "Content-Type: application/json" \
  -d '{"title":"My Song","artist":"Me","src":"assets/audio/my-song.mp3"}'
```

## Tested
Ran the server and opened the page in a headless browser: the playlist loads from `/api/songs`, Play starts the song (timer moved to 0:01 / 6:12), clicking a playlist row plays it, and a song added with POST shows up and Next moves to it. No console errors.

## Still open
- `server/mock-server.js` uses `import` syntax but the package is CommonJS, so it won't run as is (and it also uses port 3000).
- `music-player.ts` looks for `#durationToggler`, which doesn't exist in the HTML.
- `README.md` describes a different single-file "Turntable" player.
