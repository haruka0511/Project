const overlay = document.getElementById("playerOverlay");
const playerPhoto = document.getElementById("playerPhoto")
let currentInput = null;

function openPlayer(src, position, input) {
  playerPhoto.src = src;
  playerPhoto.style.objectPosition = position;
  currentInput = input;
  overlay.classList.add("open");
}

function closePlayer() {
  overlay.classList.remove("open");
  resetPlayer1();
}

document.getElementById("closeBtn").addEventListener("click", closePlayer);

document.querySelectorAll(".photo-slot").forEach(function (slot) {
  const input = slot.querySelector("input");
  const photo = slot.querySelector(".photo");
  let posX = 50, posY = 50, startX, startY, dragging = false, moved = false;

  input.addEventListener("change", function () {
    const file = input.files[0];
    if (!file) return;
    photo.src = URL.createObjectURL(file);
    photo.classList.add("has-image");
    posX = 50; posY = 50;
    photo.style.objectPosition = "50% 50%";
  });

  slot.addEventListener("pointerdown", function (e) {
    dragging = true; moved = false;
    startX = e.clientX; startY = e.clientY;
  });

  slot.addEventListener("pointermove", function (e) {
    if (!dragging || !photo.classList.contains("has-image")) return;
    const dx = e.clientX - startX, dy = e.clientY - startY;
    if (Math.abs(dx) + Math.abs(dy) > 4) moved = true;
    posX = Math.min(100, Math.max(0, posX - (dx / slot.clientWidth) * 100));
    posY = Math.min(100, Math.max(0, posY - (dy / slot.clientHeight) * 100));
    photo.style.objectPosition = posX + "% " + posY + "%";
    startX = e.clientX; startY = e.clientY;
  });

  window.addEventListener("pointerup", function () { dragging = false; });

  slot.addEventListener("click", function (e) {
    if (moved) { e.preventDefault(); moved = false; return; }
    // photo already added: open the player instead of the file picker
    if (photo.classList.contains("has-image")) {
  e.preventDefault();
  const pos = photo.style.objectPosition || "50% 50%";
  if (slot.closest(".frame1")) openPlayer(photo.src, pos, input);
  else openPlayer2(photo.src, pos);
}
  });
});

const audio = document.getElementById("audio");
const playBtn = document.getElementById("playBtn");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const seek = document.getElementById("seek");
const curTime = document.getElementById("curTime");
const durTime = document.getElementById("durTime");

function fmt(s) {
  if (!isFinite(s)) return "0:00";
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return m + ":" + (sec < 10 ? "0" : "") + sec;
}

playBtn.addEventListener("click", function () {
  if (audio.paused) audio.play(); else audio.pause();
});

audio.addEventListener("play",  function () { playBtn.classList.add("playing"); });
audio.addEventListener("pause", function () { playBtn.classList.remove("playing"); });

prevBtn.addEventListener("click", function () {
  audio.currentTime = Math.max(0, audio.currentTime - 10);
});
nextBtn.addEventListener("click", function () {
  audio.currentTime = Math.min(audio.duration || 0, audio.currentTime + 10);
});

audio.addEventListener("loadedmetadata", function () {
  durTime.textContent = fmt(audio.duration);
});

// ===== LYRICS =====
// 1) Paste your lyrics here, one line per entry:
const lyricLines = [
  "Your morning eyes, I could stare like watching stars",
  "I could walk you by, and I'll tell without a thought",
  "You'd be mine, would you mind if I took your hand tonight?",
  "Know you're all that I want this life",
  "I'll imagine we fell in love",
  "I'll nap under moonlight skies with you",
  "I think I'll picture us, you with the waves",
  "The ocean's colors on your face",
  "I'll leave my heart with your air",
  "So let me fly with you",
  "Will you be forever with me?",
  // ...add every line, in order
];

// 2) After syncing, paste the times it gives you here:
const lyricTimes = [ 19.80,26.50,33.30,41.04,48.88,51.57,55.38,59.01,62.76,67.02,70.59
  // e.g. 12.4, 17.9, 23.1, ...
];

const lyricLine = document.getElementById("lyricLine");
let shownIndex = -2;

// ===== SYNC MODE: open the page with ?sync at the end of the address =====
if (location.search.includes("sync")) {
  const recorded = [];
  const panel = document.createElement("div");
  panel.className = "sync-panel";
  const btn = document.createElement("button");
  const box = document.createElement("textarea");
  box.style.display = "none";
  panel.append(btn, box);
  document.body.appendChild(panel);

  function label() {
    btn.textContent = recorded.length < lyricLines.length
      ? "TAP when this starts: " + lyricLines[recorded.length]
      : "Done!";
  }
  label();

  btn.addEventListener("click", function () {
    if (recorded.length >= lyricLines.length) return;
    recorded.push(Math.round(audio.currentTime * 100) / 100);
    label();
    if (recorded.length === lyricLines.length) {
      box.style.display = "block";
      box.value = recorded.join(", ");
      box.select();
    }
  });
}

// ===== PLAYER 2 =====
const overlay2 = document.getElementById("playerOverlay2");
const playerPhoto2 = document.getElementById("playerPhoto2");
const audio2 = document.getElementById("audio2");
const playBtn2 = document.getElementById("playBtn2");
const seek2 = document.getElementById("seek2");
const curTime2 = document.getElementById("curTime2");
const durTime2 = document.getElementById("durTime2");

function openPlayer2(src, position) {
  playerPhoto2.src = src;
  playerPhoto2.style.objectPosition = position;
  overlay2.classList.add("open");
}

document.getElementById("closeBtn2").addEventListener("click", function () {
  overlay2.classList.remove("open");
  resetPlayer2();
});

playBtn2.addEventListener("click", function () {
  if (audio2.paused) {
    audio.pause();          // stop the first song if it is playing
    audio2.play();
  } else {
    audio2.pause();
  }
});

audio2.addEventListener("play",  function () { playBtn2.classList.add("playing"); });
audio2.addEventListener("pause", function () { playBtn2.classList.remove("playing"); });

// make the first player's song stop this one
audio.addEventListener("play", function () { audio2.pause(); });

document.getElementById("prevBtn2").addEventListener("click", function () {
  audio2.currentTime = Math.max(0, audio2.currentTime - 10);
});
document.getElementById("nextBtn2").addEventListener("click", function () {
  audio2.currentTime = Math.min(audio2.duration || 0, audio2.currentTime + 10);
});

audio2.addEventListener("loadedmetadata", function () {
  durTime2.textContent = fmt(audio2.duration);
});

// ===== PLAYER 2 LYRICS =====
// Paste your 35 lyric lines here, in order, one per entry, each in double quotes:
const lyricLines2 = [
  "I've run for many miles trying to find love",
   "From a woman that could love me",
   "& never leave my side",
   "And i’ve run for many miles",
   "Trying to get away from the things i'm afraid of",
   "And everything inside",
   "You say that (we’re already done)",
   "But what does that even mean?",
   "You tell me to open my eyes",
   "Thank God it was just a dream",
   "I guess thats how you know that its love",
   "When you’re scared to death they’ll leave",
   "Just say that you'll never leave, never leave",
   "Baby, (hold me close)",
   "Look me dead in my eyes",
   "(Dead in my eyes)",
   "til the day that i die",
   "(Dead inside)",
   "i just wanna feel alive",
   "(With you im alive",
   "With you I’m alive)",
   "Fell in love but it left me lonely",
   "Tried to trust but it burned me slowly",
   "I didn’t know what I was looking for",
   "Til i found you <3",
   "I found you <3",
   "Without you <3",
   "I'm a mess",
   "There was nothing bout that love that made sense",
   "I was stressed til i found you <3",
   "Without you <3",
   "I'm a mess",
   "There was nothing bout that love that made sense",
   "I was stressed til i found you<3",
   "Til i found you <3"

  // ... up to line 35
];

const lyricTimes2 = [
  1.15, 4.00, 6.00, 8.00, 9.00, 12.50, 15.00, 17.00, 18.00, 20.00,
  21.55, 23.42, 25.33, 27.00, 30.00, 31.20, 33.20, 34.00, 36.10, 38.00,
  40.00, 41.42, 44.20, 48.20, 51.9, 59.67, 66.20, 68.10, 69.56, 71.8,
  79.10, 81.67, 82.35, 85.00, 92.27
];

const lyricLine2 = document.getElementById("lyricLine2");
let shownIndex2 = -2;

// ===== RESET PLAYERS =====
function resetPlayer1() {
  try {
    audio.pause();
    audio.currentTime = 0;
    curTime.textContent = "0:00";
    seek.value = 0;
    seek.style.setProperty("--p", "0%");
    playBtn.classList.remove("playing");
    lyricLine.textContent = "";
    shownIndex = -2;
  } catch (e) { console.log(e); }
}

audio.addEventListener("ended", resetPlayer1);

function resetPlayer2() {
  audio2.pause();
  audio2.currentTime = 0;
  curTime2.textContent = "0:00";
  seek2.value = 0;
  seek2.style.setProperty("--p", "0%");
  playBtn2.classList.remove("playing");
  lyricLine2.textContent = "";
  shownIndex2 = -2;
}

audio.addEventListener("ended", resetPlayer1);
audio2.addEventListener("ended", resetPlayer2);

// ===== SMOOTH TIMELINE + LYRICS =====
function smoothPlayer(audio, seek, curTime, line, lines, times) {
  let dragging = false, shown = -2, raf = null;

  function showLyric() {
    const t = dragging ? (seek.value / 100) * (audio.duration || 0) : audio.currentTime;
    let idx = -1;
    for (let i = 0; i < times.length; i++) {
      if (t >= times[i]) idx = i; else break;
    }
    if (idx === shown) return;
    shown = idx;
    line.textContent = idx >= 0 ? (lines[idx] || "") : "";
  }

  function paint() {
    if (!dragging && audio.duration) {
      const pct = (audio.currentTime / audio.duration) * 100;
      seek.value = pct;
      seek.style.setProperty("--p", pct + "%");
      curTime.textContent = fmt(audio.currentTime);
    }
    showLyric();
  }

  // updates every frame while playing, so it moves smoothly
  function loop() {
    paint();
    raf = audio.paused ? null : requestAnimationFrame(loop);
  }
  audio.addEventListener("play", function () { if (!raf) loop(); });
  audio.addEventListener("seeked", paint);
  audio.addEventListener("timeupdate", paint);

  // dragging: only move the bar, seek the song once when you let go
  seek.addEventListener("pointerdown", function () { dragging = true; });
  seek.addEventListener("input", function () {
    seek.style.setProperty("--p", seek.value + "%");
    curTime.textContent = fmt((seek.value / 100) * (audio.duration || 0));
    showLyric();
  });
  seek.addEventListener("change", function () {
    if (audio.duration) audio.currentTime = (seek.value / 100) * audio.duration;
  });
  window.addEventListener("pointerup", function () {
    setTimeout(function () { dragging = false; paint(); }, 60);
  });
  window.addEventListener("pointercancel", function () { dragging = false; });
}

smoothPlayer(audio, seek, curTime, lyricLine, lyricLines, lyricTimes);
smoothPlayer(audio2, seek2, curTime2, lyricLine2, lyricLines2, lyricTimes2);

window.addEventListener("load", function () {
  setTimeout(function () {
    ["page2_bg.png", "other_image.png"].forEach(function (f) { new Image().src = f; });
  }, 800);
});

