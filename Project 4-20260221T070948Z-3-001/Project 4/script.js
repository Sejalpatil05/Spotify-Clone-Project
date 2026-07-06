const albumCards = document.querySelectorAll('.card');
const playbar = document.querySelector('.playbar');
const songImage = document.getElementById('songImage');
const songTitle = document.getElementById('songTitle');
const playBtn = document.getElementById('playBtn');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const seekBar = document.getElementById('seekBar');
const currentTimeEl = document.getElementById('currentTime');
const totalDurationEl = document.getElementById('totalDuration');

let currentIndex = null;
let currentAudio = null;

// Utility: Format seconds to MM:SS
function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60).toString().padStart(2, '0');
  return `${mins}:${secs}`;
}

function getFileName(src) {
  // return src.split('/').pop().replace(/\.[^/.]+$/, '');
  return src.substring(src.lastIndexOf('/') + 1).replace(/\.[^/.]+$/, '');
}

function loadAndPlay(index) {
  // Stop and reset all audios
  document.querySelectorAll('audio').forEach(audio => {
    audio.pause();
    audio.currentTime = 0;
  });

  const card = albumCards[index];
  const audio = card.querySelector('audio');
  const img = card.querySelector('img')?.src || 'images/default-cover.jpg';

  const rawFileName = getFileName(audio.src);
  const decodedFileName = decodeURIComponent(rawFileName);
  const cleanTitle = decodedFileName.replace(/\.[^/.]+$/, ''); // remove .mp3

  currentAudio = audio;
  currentIndex = index;

  // UI updates
  playbar.style.display = 'flex';
  songImage.src = img;
  songTitle.textContent = cleanTitle;

  // Force metadata load and wait for it to show total duration
  audio.load();
  audio.addEventListener('loadedmetadata', () => {
    seekBar.max = Math.floor(audio.duration);
    totalDurationEl.textContent = formatTime(audio.duration);
  });

  audio.ontimeupdate = () => {
    seekBar.value = Math.floor(audio.currentTime);
    currentTimeEl.textContent = formatTime(audio.currentTime);
  };


  audio.onended = () => {
    const nextIndex = (currentIndex + 1) % albumCards.length;
    loadAndPlay(nextIndex);
  };

  audio.play();
  updatePlayBtn(true);
}


function updatePlayBtn(isPlaying) {
  playBtn.src = isPlaying ? 'images/pause.svg' : 'images/playbutton.svg';
}

albumCards.forEach((card, index) => {
  const cardPlayBtn = card.querySelector('.play'); // Ensure your button has class="play"
  cardPlayBtn.addEventListener('click', () => {
    loadAndPlay(index);
  });
});

playBtn.addEventListener('click', () => {
  if (!currentAudio) return;

  if (currentAudio.paused) {
    currentAudio.play();
    updatePlayBtn(true);
  } else {
    currentAudio.pause();
    updatePlayBtn(false);
  }
});

prevBtn.addEventListener('click', () => {
  if (currentIndex === null) return;
  const prevIndex = (currentIndex - 1 + albumCards.length) % albumCards.length;
  loadAndPlay(prevIndex);
});

nextBtn.addEventListener('click', () => {
  if (currentIndex === null) return;
  const nextIndex = (currentIndex + 1) % albumCards.length;
  loadAndPlay(nextIndex);
});

seekBar.addEventListener('input', () => {
  if (currentAudio) {
    currentAudio.currentTime = seekBar.value;
  }
});
