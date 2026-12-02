const audio = document.getElementById('audio-player');
const playButton = document.getElementById('playButton');
const pauseButton = document.getElementById('pauseButton');
const stopButton = document.getElementById('stopButton');
const prevButton = document.getElementById('prevButton');
const nextButton = document.getElementById('nextButton');
const shuffleButton = document.getElementById('shuffleButton');
const muteButton = document.getElementById('muteButton');
const durationToggler = document.getElementById('durationToggler');
const durationIndicator = document.getElementById('durationIndicator');
const volumeControl = document.getElementById('volume');
const timeDisplay = document.getElementById('timeDisplay');
const trackTitle = document.getElementById('track-title');
const artistName = document.getElementById('artist-name');
const albumArt = document.getElementById('albumImg');
const playlist = document.getElementById('playlist');

// Placeholder artwork, used when a song has no real image.
const DEFAULT_ART =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 300'%3E%3Crect width='300' height='300' fill='%230d1b2a'/%3E%3Ccircle cx='150' cy='150' r='64' fill='%235fc9f5'/%3E%3Ccircle cx='150' cy='150' r='18' fill='%23000000'/%3E%3C/svg%3E";

// Used only if the server can't be reached (for example, opening index.html
// straight from disk instead of through `npm start`).
const FALLBACK_TRACKS = [
  {
    title: 'SoundHelix Song 1',
    artist: 'SoundHelix',
    id: 'fallback-1',
    src: 'assets/audio/SoundHelix-Song-1.mp3',
    art: DEFAULT_ART
  }
];

// Filled in by loadSongs() from GET /api/songs.
let tracks = [];

let currentTrackIndex = 0;
let isShuffleOn = false;

// Drag and drop
const dropZone = document.getElementById('dropZone');
const fileInput = document.getElementById('fileInput');
const dropMessage = document.getElementById('dropMessage');

// Listening stats. playback_id = one play of one song; session_id = this visit to the page.
let activePlaybackId = null;
const activeSessionId = crypto.randomUUID();
let lastSentPositionMs = 0;

function formatTime(totalSeconds) {
  const safeSeconds = Number.isFinite(totalSeconds) ? Math.max(0, totalSeconds) : 0;
  const minutes = Math.floor(safeSeconds / 60);
  const seconds = Math.floor(safeSeconds % 60)
    .toString()
    .padStart(2, '0');

  return `${minutes}:${seconds}`;
}

function updateProgress() {
  const totalDuration = Number.isFinite(audio.duration) ? audio.duration : 0;

  if (!totalDuration) {
    if (durationToggler) durationToggler.value = 0;
    if (durationIndicator) durationIndicator.style.width = '0%';
    if (timeDisplay) timeDisplay.textContent = '0:00 / 0:00';
    return;
  }

  const progress = (audio.currentTime / totalDuration) * 100;

  if (durationToggler) durationToggler.value = progress;
  if (durationIndicator) durationIndicator.style.width = `${progress}%`;
  if (timeDisplay) {
    timeDisplay.textContent = `${formatTime(audio.currentTime)} / ${formatTime(totalDuration)}`;
  }
}

function setTrack(index) {
  if (!tracks.length) return;
  currentTrackIndex = (index + tracks.length) % tracks.length;
  const track = tracks[currentTrackIndex];

  if (trackTitle) trackTitle.textContent = track.title;
  if (artistName) artistName.textContent = track.artist;
  if (albumArt) albumArt.src = track.art;

  audio.src = track.src;
  audio.load();
  activePlaybackId = null; // a new song means a new playback
  highlightCurrentTrack();
  updateProgress();
}

function playCurrentTrack() {
  if (!tracks.length) return;
  // Make sure a song is loaded before calling play().
  if (!audio.getAttribute('src')) setTrack(currentTrackIndex);

  audio.play().catch(() => {
    console.warn('Playback requires a user interaction.');
  });
}

function jumpToTrack(index) {
  setTrack(index);
  playCurrentTrack();
}

function renderPlaylist() {
  if (!playlist) return;

  playlist.innerHTML = '';

  tracks.forEach((track, index) => {
    const item = document.createElement('li');
    const text = document.createTextNode(`${track.title} — ${track.artist}`);
    item.appendChild(text);
    item.addEventListener('click', () => jumpToTrack(index));
    playlist.appendChild(item);
  });
}

function highlightCurrentTrack() {
  if (!playlist) return;
  Array.from(playlist.children).forEach((item, index) => {
    item.classList.toggle('current', index === currentTrackIndex);
  });
}

// Turns a row from the database into the shape the player uses.
// The server stores `artwork`; 'default.jpg' is a placeholder that doesn't exist.
function toTrack(song) {
  const hasArt = song.artwork && song.artwork !== 'default.jpg';
  return {
    id: song.id,
    title: song.title,
    artist: song.artist,
    album: song.album,
    src: song.src,
    art: hasArt ? song.artwork : DEFAULT_ART,
    favorite: song.favorite === 1
  };
}

async function loadSongs() {
  try {
    const response = await fetch('/api/songs');
    if (!response.ok) throw new Error(`Server answered ${response.status}`);
    const songs = await response.json();
    tracks = songs.map(toTrack);
  } catch (error) {
    console.warn('Could not load songs from /api/songs, using the built-in list.', error);
    tracks = FALLBACK_TRACKS;
  }

  if (!tracks.length) {
    if (playlist) playlist.innerHTML = '<li>No songs yet.</li>';
    if (trackTitle) trackTitle.textContent = 'No songs';
    return;
  }

  renderPlaylist();
  setTrack(0);
}

playButton.addEventListener('click', playCurrentTrack);

pauseButton.addEventListener('click', () => {
  audio.pause();
});

stopButton.addEventListener('click', () => {
  audio.pause();
  audio.currentTime = 0;
  updateProgress();
});

prevButton.addEventListener('click', () => {
  const targetIndex = isShuffleOn
    ? Math.floor(Math.random() * tracks.length)
    : currentTrackIndex - 1;

  jumpToTrack(targetIndex);
});

nextButton.addEventListener('click', () => {
  const targetIndex = isShuffleOn
    ? Math.floor(Math.random() * tracks.length)
    : currentTrackIndex + 1;

  jumpToTrack(targetIndex);
});

shuffleButton.addEventListener('click', () => {
  isShuffleOn = !isShuffleOn;
  shuffleButton.textContent = isShuffleOn ? 'Shuffle Off' : 'Shuffle On';
});

muteButton.addEventListener('click', () => {
  audio.muted = !audio.muted;
  muteButton.textContent = audio.muted ? 'Unmute' : 'Mute';
});

if (volumeControl) {
  volumeControl.addEventListener('input', (event) => {
    const value = Number(event.target.value);
    audio.volume = value / 100;
  });
}

if (durationToggler) {
  durationToggler.addEventListener('input', (event) => {
    const value = Number(event.target.value);

    if (!audio.duration) return;

    audio.currentTime = (value / 100) * audio.duration;
    updateProgress();
  });
}

audio.addEventListener('loadedmetadata', updateProgress);
audio.addEventListener('timeupdate', updateProgress);
audio.addEventListener('ended', () => {
  const targetIndex = isShuffleOn
    ? Math.floor(Math.random() * tracks.length)
    : currentTrackIndex + 1;

  jumpToTrack(targetIndex);
});

// ---- Listening stats: every 15 seconds of playback, tell the server ----

function startNewPlayback() {
  activePlaybackId = crypto.randomUUID();
  lastSentPositionMs = Math.round((audio.currentTime || 0) * 1000);
}

// The 'play' event fires for the Play button, playlist clicks, Next/Prev
// and auto-advance, so this one listener covers every way a song starts.
audio.addEventListener('play', () => {
  if (!activePlaybackId) startNewPlayback();
});

// After a seek, start counting from the new spot so a jump forward
// isn't counted as time listened.
audio.addEventListener('seeked', () => {
  lastSentPositionMs = Math.round(audio.currentTime * 1000);
});

setInterval(() => {
  if (audio.paused || audio.ended || !activePlaybackId || !tracks.length) return;
  // Songs you dropped in aren't in the database, so there's nothing to log them against.
  if (tracks[currentTrackIndex].isLocal) return;

  const positionMs = Math.round(audio.currentTime * 1000);
  const listenedMsDelta = Math.max(0, positionMs - lastSentPositionMs);
  lastSentPositionMs = positionMs;

  const eventPayload = {
    event_id: crypto.randomUUID(),
    playback_id: activePlaybackId,
    session_id: activeSessionId,
    user_id: 'user-demo-1',
    track_id: String(tracks[currentTrackIndex].id),
    event_type: 'progress',
    occurred_at: new Date().toISOString(),
    position_ms: positionMs,
    listened_ms_delta: listenedMsDelta,
    device_type: 'web',
  };

  // Relative URL: works on whatever address the server is running at.
  fetch('/api/events/playback', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(eventPayload),
  }).catch((err) => console.error('Failed to send progress event:', err));
}, 15000);

// ---- Drag and drop: add your own audio files to the playlist ----
// Dropped songs play straight from your computer. They stay until you reload the page.

const AUDIO_EXTENSIONS = /\.(mp3|m4a|aac|wav|ogg|oga|opus|flac|webm)$/i;
let dragDepth = 0;

function isAudioFile(file) {
  return file.type.startsWith('audio/') || AUDIO_EXTENSIONS.test(file.name);
}

// "Artist - Title.mp3" becomes artist + title; anything else uses the file name as the title.
function trackFromFile(file) {
  const name = file.name.replace(/\.[^.]+$/, '');
  const parts = name.split(' - ');
  const hasArtist = parts.length > 1;
  return {
    id: `local-${crypto.randomUUID()}`,
    title: hasArtist ? parts.slice(1).join(' - ').trim() : name,
    artist: hasArtist ? parts[0].trim() : 'Your file',
    src: URL.createObjectURL(file),
    art: DEFAULT_ART,
    isLocal: true
  };
}

function showDropMessage(text) {
  if (dropMessage) dropMessage.textContent = text;
}

function addFiles(fileList) {
  const files = Array.from(fileList || []);
  const audioFiles = files.filter(isAudioFile);
  const skipped = files.length - audioFiles.length;

  if (!audioFiles.length) {
    showDropMessage(files.length ? 'Those files are not audio, so nothing was added.' : '');
    return;
  }

  const firstNewIndex = tracks.length;
  tracks = tracks.concat(audioFiles.map(trackFromFile));
  renderPlaylist();

  const added = `Added ${audioFiles.length} song${audioFiles.length === 1 ? '' : 's'}.`;
  showDropMessage(skipped ? `${added} Skipped ${skipped} file${skipped === 1 ? '' : 's'} that ${skipped === 1 ? 'is' : 'are'} not audio.` : added);

  // If nothing is playing, start the first song you dropped.
  if (audio.paused) {
    jumpToTrack(firstNewIndex);
  } else {
    highlightCurrentTrack();
  }
}

// Listen on the whole window so a drop anywhere works and the browser
// doesn't open the file in place of the player.
window.addEventListener('dragenter', (event) => {
  if (!event.dataTransfer || !Array.from(event.dataTransfer.types).includes('Files')) return;
  event.preventDefault();
  dragDepth += 1;
  document.body.classList.add('dragging-files');
});

window.addEventListener('dragover', (event) => {
  event.preventDefault();
  if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy';
});

window.addEventListener('dragleave', () => {
  dragDepth = Math.max(0, dragDepth - 1);
  if (dragDepth === 0) document.body.classList.remove('dragging-files');
});

window.addEventListener('drop', (event) => {
  event.preventDefault();
  dragDepth = 0;
  document.body.classList.remove('dragging-files');
  if (event.dataTransfer) addFiles(event.dataTransfer.files);
});

if (fileInput) {
  fileInput.addEventListener('change', () => {
    addFiles(fileInput.files);
    fileInput.value = ''; // lets you pick the same file again later
  });
}

audio.volume = volumeControl ? Number(volumeControl.value) / 100 : 0.7;
loadSongs();
