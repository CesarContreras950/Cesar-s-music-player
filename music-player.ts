// Helper: looks up an element by id, and throws a clear error if it's missing.
// The generic <T> lets you say what kind of element you expect, so
// TypeScript knows which properties are available (like .value or .src).
function getEl<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Element #${id} not found in the HTML`);
  return el as T;
}

// ---- Grab every element once, at the top ----
const audio = getEl<HTMLAudioElement>('audio-player');
const playButton = getEl<HTMLButtonElement>('playButton');
const pauseButton = getEl<HTMLButtonElement>('pauseButton');
const stopButton = getEl<HTMLButtonElement>('stopButton');
const prevButton = getEl<HTMLButtonElement>('prevButton');
const nextButton = getEl<HTMLButtonElement>('nextButton');
const shuffleButton = getEl<HTMLButtonElement>('shuffleButton');
const muteToggleButton = getEl<HTMLButtonElement>('muteButton');
const durationToggler = getEl<HTMLInputElement>('durationToggler');
const durationIndicator = getEl<HTMLDivElement>('durationIndicator');
const timeDisplay = getEl<HTMLParagraphElement>('timeDisplay');
const volumeSlider = getEl<HTMLInputElement>('volume');

let isShuffleOn = false;

// Turns seconds (e.g. 125) into "2:05"
function formatTime(seconds: number): string {
  const min = Math.floor(seconds / 60);
  const sec = Math.floor(seconds % 60).toString().padStart(2, '0');
  return `${min}:${sec}`;
}


// Moves the progress bar and updates the time text
function updateProgress(): void {
  if (!audio.duration) return; // duration is NaN until the file loads
  const progress = (audio.currentTime / audio.duration) * 100;
  durationToggler.value = String(progress);
  durationIndicator.style.width = progress + '%';
  timeDisplay.textContent = `${formatTime(audio.currentTime)} / ${formatTime(audio.duration)}`;
}

// Run updateProgress as the song plays and when its length first loads
audio.addEventListener('timeupdate', updateProgress);
audio.addEventListener('loadedmetadata', updateProgress);

// ---- Playback buttons ----
playButton.addEventListener('click', () => audio.play());
pauseButton.addEventListener('click', () => audio.pause());
stopButton.addEventListener('click', () => {
  audio.pause();
  audio.currentTime = 0;
});

// ---- Mute ----
muteToggleButton.addEventListener('click', () => {
  audio.muted = !audio.muted;
  muteToggleButton.textContent = audio.muted ? 'Unmute' : 'Mute';
});

// ---- Volume: slider goes 0-100, audio.volume needs 0-1 ----
volumeSlider.addEventListener('input', () => {
  audio.volume = Number(volumeSlider.value) / 100;
});


// ---- Seek: dragging the bar jumps to that point in the song ----
durationToggler.addEventListener('input', () => {
  if (!audio.duration) return;
  audio.currentTime = (Number(durationToggler.value) / 100) * audio.duration;
});

// ---- Shuffle (toggles the label only for now) ----
shuffleButton.addEventListener('click', () => {
  isShuffleOn = !isShuffleOn;
  shuffleButton.textContent = isShuffleOn ? 'Shuffle Off' : 'Shuffle On';
});

// ---- Playlist placeholders ----
function playNextSong(): void {
  console.log('Play next song');
}
function playPreviousSong(): void {
  console.log('Play previous song');
}
prevButton.addEventListener('click', playPreviousSong);
nextButton.addEventListener('click', playNextSong);

// ---- Media Session: lets the OS media keys and lock screen control the player ----
// The check makes sure the browser supports it before we use it.
if ('mediaSession' in navigator) {
  navigator.mediaSession.metadata = new MediaMetadata({
    title: 'Bohemian Rhapsody',
    artist: 'Queen',
    album: 'A Night at the Opera',
    artwork: [{ src: 'default.jpg', sizes: '512x512', type: 'image/jpeg' }],
  });


  navigator.mediaSession.setActionHandler('play', () => audio.play());
  navigator.mediaSession.setActionHandler('pause', () => audio.pause());
  navigator.mediaSession.setActionHandler('previoustrack', playPreviousSong);
  navigator.mediaSession.setActionHandler('nexttrack', playNextSong);

  navigator.mediaSession.setActionHandler('seekforward', (details) => {
    audio.currentTime = Math.min(audio.currentTime + (details.seekOffset ?? 10), audio.duration);
  });
  navigator.mediaSession.setActionHandler('seekbackward', (details) => {
    audio.currentTime = Math.max(audio.currentTime - (details.seekOffset ?? 10), 0);
  });
} 
