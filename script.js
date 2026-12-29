// Simple JavaScript for Spotify Clone

// 1. Select DOM elements
const cards = document.querySelectorAll(".card");
const albumImg = document.querySelector(".album-img");
const albumTitle = document.querySelector(".album-title-bold");
const albumArtist = document.querySelector(".album-title-light");

const playBtn = document.getElementById("play-btn");
const prevBtn = document.getElementById("prev-btn");
const nextBtn = document.getElementById("next-btn");
const shuffleBtn = document.getElementById("shuffle-btn");
const repeatBtn = document.getElementById("repeat-btn");

const progressBar = document.getElementById("progress-bar");
const currTimeEl = document.getElementById("curr-time");
const totTimeEl = document.getElementById("tot-time");

const likeBtn = document.getElementById("like-btn");
const volumeSlider = document.getElementById("volume");
const volumeIcon = document.getElementById("volume-icon");

const navOptions = document.querySelectorAll(".nav .nav-option");
const searchNav = document.getElementById("search-nav");
const homeNav = document.getElementById("home-nav");
const searchContainer = document.getElementById("search-container");
const searchInput = document.getElementById("search-input");

const createPlaylistBtn = document.getElementById("create-playlist-btn");
const playlistList = document.getElementById("playlist-list");
const toast = document.getElementById("toast");

// 2. Player state
let currentSongIndex = 0;
let isPlaying = false;
let isShuffle = false;
let isRepeat = false;
let songDuration = 210; // 3:30 in seconds (simulated track length)
let currentTime = 0;
let timer = null;
let lastVolume = 70;
let playlistCount = 0;

// Helper: format seconds as M:SS
function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
}

// Helper: show small notification popup
let toastTimeout;
function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
        toast.classList.remove("show");
    }, 2000);
}

// 3. Load a song from a card into the bottom player
function loadSong(index) {
    const card = cards[index];
    if (!card) return;

    currentSongIndex = index;

    const imgSrc = card.querySelector(".card-img").getAttribute("src");
    const title = card.querySelector(".card-title").textContent.trim() || "Unknown Track";
    const artist = card.querySelector(".card-info").textContent.trim();

    albumImg.src = imgSrc;
    albumTitle.textContent = title;
    albumArtist.textContent = artist;

    // Highlight active card
    cards.forEach((c) => c.classList.remove("active-card"));
    card.classList.add("active-card");

    // Reset progress
    currentTime = 0;
    progressBar.value = 0;
    currTimeEl.textContent = formatTime(currentTime);
    totTimeEl.textContent = formatTime(songDuration);
}

// 4. Play / Pause controls
function playSong() {
    isPlaying = true;
    playBtn.classList.remove("fa-circle-play");
    playBtn.classList.add("fa-circle-pause");

    clearInterval(timer);
    timer = setInterval(() => {
        currentTime++;
        if (currentTime >= songDuration) {
            if (isRepeat) {
                currentTime = 0;
            } else {
                nextSong();
                return;
            }
        }
        updateProgressUI();
    }, 1000);
}

function pauseSong() {
    isPlaying = false;
    playBtn.classList.remove("fa-circle-pause");
    playBtn.classList.add("fa-circle-play");
    clearInterval(timer);
}

function togglePlay() {
    if (isPlaying) {
        pauseSong();
    } else {
        playSong();
    }
}

function updateProgressUI() {
    const percent = (currentTime / songDuration) * 100;
    progressBar.value = percent;
    currTimeEl.textContent = formatTime(currentTime);
}

// 5. Next & Previous song
function nextSong() {
    if (isShuffle) {
        currentSongIndex = Math.floor(Math.random() * cards.length);
    } else {
        currentSongIndex = (currentSongIndex + 1) % cards.length;
    }
    loadSong(currentSongIndex);
    playSong();
}

function prevSong() {
    currentSongIndex = (currentSongIndex - 1 + cards.length) % cards.length;
    loadSong(currentSongIndex);
    playSong();
}

// 6. Card click events
cards.forEach((card, index) => {
    card.addEventListener("click", () => {
        loadSong(index);
        playSong();
    });
});

// 7. Player button events
playBtn.addEventListener("click", togglePlay);
nextBtn.addEventListener("click", nextSong);
prevBtn.addEventListener("click", prevSong);

shuffleBtn.addEventListener("click", () => {
    isShuffle = !isShuffle;
    shuffleBtn.classList.toggle("active-control", isShuffle);
    showToast(isShuffle ? "Shuffle: On" : "Shuffle: Off");
});

repeatBtn.addEventListener("click", () => {
    isRepeat = !isRepeat;
    repeatBtn.classList.toggle("active-control", isRepeat);
    showToast(isRepeat ? "Repeat: On" : "Repeat: Off");
});

// Progress bar seeking
progressBar.addEventListener("input", () => {
    currentTime = Math.floor((progressBar.value / 100) * songDuration);
    currTimeEl.textContent = formatTime(currentTime);
});

// 8. Like button toggle
likeBtn.addEventListener("click", () => {
    likeBtn.classList.toggle("liked");
    const isLiked = likeBtn.classList.contains("liked");
    showToast(isLiked ? "Added to Liked Songs" : "Removed from Liked Songs");
});

// 9. Volume control & mute toggle
function updateVolumeIcon(val) {
    volumeIcon.classList.remove("fa-volume-xmark", "fa-volume-low", "fa-volume-high");
    if (val === 0) {
        volumeIcon.classList.add("fa-volume-xmark");
    } else if (val < 50) {
        volumeIcon.classList.add("fa-volume-low");
    } else {
        volumeIcon.classList.add("fa-volume-high");
    }
}

volumeSlider.addEventListener("input", () => {
    const vol = Number(volumeSlider.value);
    if (vol > 0) lastVolume = vol;
    updateVolumeIcon(vol);
});

volumeIcon.addEventListener("click", () => {
    if (Number(volumeSlider.value) > 0) {
        lastVolume = Number(volumeSlider.value);
        volumeSlider.value = 0;
    } else {
        volumeSlider.value = lastVolume || 70;
    }
    updateVolumeIcon(Number(volumeSlider.value));
});

// 10. Sidebar Navigation & Search filter
navOptions.forEach((option) => {
    option.addEventListener("click", (e) => {
        e.preventDefault();
        navOptions.forEach((opt) => opt.classList.remove("active"));
        option.classList.add("active");
    });
});

searchNav.addEventListener("click", () => {
    searchContainer.classList.remove("hidden");
    searchInput.focus();
});

homeNav.addEventListener("click", () => {
    searchContainer.classList.add("hidden");
    searchInput.value = "";
    cards.forEach((card) => (card.style.display = "block"));
});

searchInput.addEventListener("input", () => {
    const query = searchInput.value.toLowerCase();
    cards.forEach((card) => {
        const title = card.querySelector(".card-title").textContent.toLowerCase();
        const info = card.querySelector(".card-info").textContent.toLowerCase();
        const match = title.includes(query) || info.includes(query);
        card.style.display = match ? "block" : "none";
    });
});

// 11. Create Playlist button
createPlaylistBtn.addEventListener("click", () => {
    playlistCount++;
    const item = document.createElement("div");
    item.className = "playlist-item";
    item.innerHTML = `<i class="fa-solid fa-music"></i><span>My Playlist #${playlistCount}</span>`;
    playlistList.appendChild(item);
    showToast(`Created My Playlist #${playlistCount}`);
});

// 12. Spacebar shortcut to play/pause
document.addEventListener("keydown", (e) => {
    if (e.code === "Space" && document.activeElement !== searchInput) {
        e.preventDefault();
        togglePlay();
    }
});

// Initialize default display
totTimeEl.textContent = formatTime(songDuration);
updateVolumeIcon(Number(volumeSlider.value));
