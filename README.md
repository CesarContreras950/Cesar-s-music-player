# Cesar's Music Player

A small music streaming player. The front end is plain HTML, CSS, and JavaScript. The back end is a Node.js server (Express) that stores songs in a SQLite database and serves the front end.

> Status (Nov 28, 2026): work in progress. The player loads its playlist from the server and plays it. See [Known issues](#known-issues).
>
> This README replaces an older one that described a different, single-file "Turntable" player (vinyl art, "+ Add your music"). None of that is in this project.

## Features

What works today:

- **Play, Pause, Stop.** Stop also rewinds to the start.
- **Prev / Next.** Moves through the playlist and wraps around at the ends. With only one song, both just restart it.
- **Shuffle.** When on, Prev, Next, and the end of a song pick a random track.
- **Mute / Unmute** and a **volume slider** (0 to 100, starts at 70).
- **Progress bar and time display** (for example `1:05 / 6:12`), updated as the song plays.
- **Auto-advance.** When a song ends, the next one starts.
- **Playlist.** Loaded from the server (`GET /api/songs`); click a song to play it. The current song is bold. If the server isn't running, it falls back to the built-in demo song.
- **Drag and drop your own music.** Drop audio files (MP3, M4A, WAV, OGG, FLAC and more) anywhere on the page, or use **choose files**, and they join the playlist. If nothing is playing, the first one starts. A file named `Artist - Title.mp3` shows the artist and title separately. Dropped songs play from your computer and are gone after a reload.
- **Song title** shown above the player.
- **Animated background.** Three colored glows slowly drift across the page (turned off if your computer's "Reduce motion" setting is on).
- **Album art** for the current track (a generated placeholder image).
- **Song API** on the server: list, add, favorite, and delete songs (see [API](#api)).

## Requirements

- [Node.js](https://nodejs.org) 18 or newer (Express 5 needs it). Tested with Node 22.
- npm (comes with Node)

## How to run it

From the `Cesar's music player` folder:

```bash
npm install
npm start
```

Then open **http://localhost:3000** in your browser. The server shows the player page and the audio file from the `client` folder, so there's no separate step for the front end. Press **Play** to start; browsers block audio until you click something.

Stop the server with `Ctrl + C`.

The first time the server starts, it creates `server/music.db` and adds one demo song. You can also open `client/index.html` directly in a browser and the player will work, but anything that uses the API won't.

### The mock server (optional)

`server/mock-server.js` is a stand-in for a future endpoint that records playback events.

```bash
node server/mock-server.js
```

It accepts `POST /api/events/playback`, logs the JSON it receives, and replies with it plus a `received_at` time. It uses port 3000 too, so stop the main server first. It's written with `import`, while the rest of the project uses `require`. Node 22 runs it anyway with a warning; older versions of Node fail.

## API

All routes are served by `server/server.js` at `http://localhost:3000`.

| Method | Route | What it does |
|---|---|---|
| `GET` | `/api/songs` | Returns every song as a JSON list |
| `POST` | `/api/songs` | Adds a song. Send JSON with `title`, `artist`, `src` (required) and `album`, `artwork` (optional). Returns the new song with its `id` |
| `PATCH` | `/api/songs/:id/favorite` | Flips the song's `favorite` between 0 and 1. Returns `{ "updated": 1 }` |
| `DELETE` | `/api/songs/:id` | Deletes the song. Returns `{ "deleted": 1 }` |

Example:

```bash
curl http://localhost:3000/api/songs
curl -X POST http://localhost:3000/api/songs \
  -H "Content-Type: application/json" \
  -d '{"title":"My Song","artist":"Me","src":"assets/audio/my-song.mp3"}'
```

### Database

`server/db.js` opens (or creates) `server/music.db` with one table:

| Column | Type | Notes |
|---|---|---|
| `id` | integer | Assigned automatically |
| `title` | text | Required |
| `artist` | text | Required |
| `album` | text | Optional |
| `src` | text | Path or URL of the audio file. Required |
| `artwork` | text | Defaults to `default.jpg` (that file doesn't exist yet) |
| `favorite` | integer | 0 or 1, defaults to 0 |

If the table is empty, it adds "SoundHelix Song 1" by SoundHelix.

## Files

```
Cesar's music player/
├── client/                     The player page (served by the server)
│   ├── index.html              Page layout: art, buttons, volume, playlist
│   ├── css/music-player.css    Styling
│   ├── js/music-player.js      Player behavior (this is the one the page loads)
│   └── assets/audio/           The demo MP3
├── server/
│   ├── server.js               Express server: serves client/ and the /api/songs routes
│   ├── db.js                   Creates and seeds the SQLite database
│   ├── music.db                The database file (created on first run)
│   └── mock-server.js          Stand-in for a playback-events endpoint
├── data/fixtures/              Sample playback-event JSON
├── music-player.ts             A TypeScript version of the player (not used)
├── CHANGES.md                  Notes on the Nov 26 playlist and server fixes
├── package.json                Dependencies and the start script
└── package-lock.json
```

**About `music-player.ts`.** The page doesn't load it, and the project has no TypeScript setup to compile it. *(Guess: it's an earlier or experimental TypeScript version of the player.)* It also has placeholder "Bohemian Rhapsody" info for the system media keys, and its Prev/Next only log to the console.

**About `data/fixtures/`.** `playback-event.json` and `playback-progress.json` are identical sample events (user, track, position, time listened). *(Guess: they're examples for planned listening-history tracking, matching what the mock server accepts.)* Nothing reads them yet.

## Known issues

Found in a review on Nov 26, 2026. Updated Nov 28 after the playlist, server, and animation fixes (see `CHANGES.md`).

1. **You can't seek yet.** The script supports a seek slider with the id `durationToggler`, but `index.html` doesn't have one.
2. **The Shuffle label is backwards.** It reads "Shuffle On" while shuffle is off.
3. **`music-player.ts` is out of date** and isn't used (see above).
4. **`music.db` is a generated file.** Leave it out of version control (add it to `.gitignore`), since the server recreates it.
5. **No version control yet.** The plan is to give this project its own GitHub repo.

## Ideas for next steps

- Add a heart button that uses the favorite route
- Add a seek slider to `index.html`
- Pick one player file (`.js` or `.ts`) and remove the other
- Put the project on GitHub, either as its own repo or as a folder in `my-website`
- Keyboard shortcuts: spacebar for play/pause, arrow keys to skip

## Credits

The demo song is generated by [SoundHelix](https://www.soundhelix.com), which allows free use with credit.
