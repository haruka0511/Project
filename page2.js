// ===== POSITION HELPER =====
// Open the page with ?edit at the end of the address, drag any sticker or
// frame, and copy the CSS from the box at the bottom into style.css.
if (location.search.includes("edit")) {
  const canvas = document.querySelector(".canvas");
  const panel = document.createElement("textarea");
  panel.className = "edit-panel";
  document.body.appendChild(panel);
  const result = {};

  function report() {
    panel.value = Object.keys(result).map(function (name) {
      return "." + name + " { left: " + result[name].l + "%; top: " + result[name].t + "%; }";
    }).join("\n");
  }

  document.querySelectorAll(".layer").forEach(function (layer) {
    if (layer.classList.contains("bg")) return;
    const name = layer.classList[1];
    let sx, sy, ox, oy, l, t, dragging = false;

    layer.style.touchAction = "none";
    layer.style.cursor = "grab";

    layer.addEventListener("pointerdown", function (e) {
      const r = canvas.getBoundingClientRect();
      dragging = true;
      layer.setPointerCapture(e.pointerId);
      sx = e.clientX; sy = e.clientY;
      ox = layer.offsetLeft / r.width * 100;
      oy = layer.offsetTop / r.height * 100;
      e.preventDefault();
    });

    layer.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      const r = canvas.getBoundingClientRect();
      l = ox + (e.clientX - sx) / r.width * 100;
      t = oy + (e.clientY - sy) / r.height * 100;
      layer.style.left = l + "%";
      layer.style.top = t + "%";
    });

    layer.addEventListener("pointerup", function () {
      if (!dragging) return;
      dragging = false;
      if (l !== undefined) {
        result[name] = { l: l.toFixed(1), t: t.toFixed(1) };
        report();
      }
    });
  });
}

// ===== PARTICLES (small, rise from the centre of each flower) =====
(function () {
  const canvas = document.getElementById("particles");
  const ctx = canvas.getContext("2d");
  const stage = document.querySelector(".canvas");
  const glows = document.querySelectorAll(".glow");
  let W, H, dpr;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = stage.clientWidth; H = stage.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener("resize", resize);

  // one tiny soft dot, drawn once and reused
  const dot = document.createElement("canvas");
  dot.width = dot.height = 16;
  const d = dot.getContext("2d");
  const g = d.createRadialGradient(8, 8, 0, 8, 8, 8);
  g.addColorStop(0, "rgba(255, 240, 190, 1)");
  g.addColorStop(0.5, "rgba(255, 170, 70, 0.7)");
  g.addColorStop(1, "rgba(255, 90, 20, 0)");
  d.fillStyle = g;
  d.fillRect(0, 0, 16, 16);

  const PER_FLOWER = 8;      // particles per flower
  const MIN_SIZE = 2;         // smallest particle (px)
  const MAX_SIZE = 8;         // biggest particle (px)
  const RISE_MIN = 0.3;       // slowest upward speed
  const RISE_MAX = 0.9;       // fastest upward speed
  const SWAY = 6;             // sideways wobble (px)
  const SPREAD = 0.12;        // how far from the centre they start (0 = exact centre)

  const particles = [];

  function spawn(p, initial) {
    const c = stage.getBoundingClientRect();
    const r = p.glow.getBoundingClientRect();
    p.x = r.left - c.left + r.width / 2 + (Math.random() - 0.5) * r.width * SPREAD;
    p.y = r.top - c.top + r.height / 2 + (Math.random() - 0.5) * r.height * SPREAD;
    p.speed = RISE_MIN + Math.random() * (RISE_MAX - RISE_MIN);
    p.size = MIN_SIZE + Math.random() * (MAX_SIZE - MIN_SIZE);
    p.phase = Math.random() * 6.28;
    p.max = 120 + Math.random() * 120;   // lifetime in frames
    p.life = initial ? Math.random() * p.max : 0;
    if (initial) p.y -= p.speed * p.life;
  }

  glows.forEach(function (glow) {
    for (let i = 0; i < PER_FLOWER; i++) {
      const p = { glow: glow };
      spawn(p, true);
      particles.push(p);
    }
  });

  function frame() {
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = "lighter";
    for (const p of particles) {
      p.life++;
      p.y -= p.speed;
      if (p.life > p.max) spawn(p, false);
      const x = p.x + Math.sin(p.phase + p.life * 0.03) * SWAY;
      ctx.globalAlpha = Math.sin(Math.PI * p.life / p.max);   // fade in and out
      ctx.drawImage(dot, x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }
    requestAnimationFrame(frame);
  }
  frame();
})();

// ===== PLAYERS =====
function fmt(s) {
  if (!isFinite(s)) return "0:00";
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return m + ":" + (sec < 10 ? "0" : "") + sec;
}

const allAudio = [];

function makePlayer(overlayId, lyricLines, lyricTimes) {
  const overlay = document.getElementById(overlayId);
  const photo = overlay.querySelector(".player-photo");
  const audio = overlay.querySelector("audio");
  const playBtn = overlay.querySelector(".ctrl-play");
  const seek = overlay.querySelector(".seek");
  const cur = overlay.querySelector(".cur");
  const dur = overlay.querySelector(".dur");
  const line = overlay.querySelector(".lyric-line");
  let shown = -2;

  allAudio.push(audio);

overlay.querySelector(".ctrl-close").addEventListener("click", function () {
  overlay.classList.remove("open");
  audio.pause();
  audio.currentTime = 0;
  // reset the timeline and the lyrics right away
  cur.textContent = "0:00";
  seek.value = 0;
  seek.style.setProperty("--p", "0%");
  shown = -2;
  line.textContent = "";
});

  playBtn.addEventListener("click", function () {
    if (audio.paused) {
      allAudio.forEach(function (a) { if (a !== audio) a.pause(); });  // one song at a time
      audio.play();
    } else {
      audio.pause();
    }
  });
  audio.addEventListener("play",  function () { playBtn.classList.add("playing"); });
  audio.addEventListener("pause", function () { playBtn.classList.remove("playing"); });

  audio.addEventListener("ended", function () {
  audio.currentTime = 0;
  playBtn.classList.remove("playing");   // shows the play icon again
  cur.textContent = "0:00";
  seek.value = 0;
  seek.style.setProperty("--p", "0%");
  shown = -2;
  line.textContent = "";
});

  overlay.querySelector(".ctrl-prev").addEventListener("click", function () {
    audio.currentTime = Math.max(0, audio.currentTime - 10);
  });
  overlay.querySelector(".ctrl-next").addEventListener("click", function () {
    audio.currentTime = Math.min(audio.duration || 0, audio.currentTime + 10);
  });

  audio.addEventListener("loadedmetadata", function () { dur.textContent = fmt(audio.duration); });

  function updateLyrics() {
    let idx = -1;
    for (let i = 0; i < lyricTimes.length; i++) {
      if (audio.currentTime >= lyricTimes[i]) idx = i; else break;
    }
    if (idx === shown) return;
    shown = idx;
    line.classList.add("fade");
    setTimeout(function () {
      line.textContent = idx >= 0 ? (lyricLines[idx] || "") : "";
      line.classList.remove("fade");
    }, 120);
  }

  audio.addEventListener("timeupdate", function () {
    cur.textContent = fmt(audio.currentTime);
    if (audio.duration) {
      const pct = (audio.currentTime / audio.duration) * 100;
      seek.value = pct;
      seek.style.setProperty("--p", pct + "%");
    }
    updateLyrics();
  });
  audio.addEventListener("seeked", updateLyrics);

  seek.addEventListener("input", function () {
    if (audio.duration) audio.currentTime = (seek.value / 100) * audio.duration;
    seek.style.setProperty("--p", seek.value + "%");
  });

  return {
    open: function (src, position) {
      photo.src = src;
      photo.style.objectPosition = position;
      overlay.classList.add("open");
    }
  };
}

// ----- LYRICS: paste your own lines and times -----
// Copy these four lists from your page 1 script.js (same lines, same times).
const lyricLines1 = [
   "Because there is something, and there is nothing", 
   "There is nothing in between",
   "And in my eyes, there is a tiny dancer",
   "Watching over me, he's singing",
   "She's a, she's a lady, and I am just a boy",
   "He's singing, She's a, she's a lady, and I am just a line without a-",
   "Oh baby, I am a wreck when I'm without you",
   "I need you here to stay",
   "Broke all my bones that day I found you",
   "Crying at the lake",
   "Oh, was it something I said to make you feel like you're a burden?",
   "Oh, and if I could take it all back",
   "I swear that I would pull you from the tide"
];
const lyricTimes1 = [
   1.70, 5.10, 9, 14, 18, 24, 32.70, 38, 41.20, 46, 48, 55, 58
];

const lyricLines2 = [
   "I can't tell you why, but something inside",
   "Is dancing with fire, eyes lit like the sky",
   "Turned tears into diamonds, got good at goodbyes",
   "Just know that I will find my way from you",
   "Like flowers from a tomb while you decide who you are",
   "And I can see right through, like shadows on the moon",
   "And it's all bad news",
   "Yeah, I, I, I",
   "Hate that I made you love me",
   "Sorry if I made me your type",
   "Yeah, I, I hate that I made you love me",
   "'Cause I barely tried",
   "Yeah, I, I, I",
   "What's happening now?",
   "You studied my crown and borrowed my body",
   "Warm, kissеd by the sun, then cold like thе wind",
   "A bee stuck in honey",
   "Know that I will find my way from you (My way from you)",
   "I guess it's kinda cute how you like me where you are",
   "But I can see right through (Right through)",
   "Just don't eclipse the moon",
   "'Cause it's all bad news",
   "Yeah, I, I, I",
   "Hate that I made you love me",
   "Sorry if I made me your type",
   "Yeah, I, I hate that I made you love me (Hate that I made you)",
   "'Cause I barely tried",
   "Yeah, I, I, I (Ooh, ooh, yeah)"
,
];
const lyricTimes2 = [
  10.50, 16.40, 24, 28.55, 32.80, 39, 45.13, 48.54, 50.20, 55.20, 59, 64.90, 68.60, 70.50, 74, 80.54, 86.80,
  89, 92.60, 98.60, 102.29, 105.46, 108.62, 110.47, 115.08, 118.83, 124.14
];

const player1 = makePlayer("playerOverlay1", lyricLines1, lyricTimes1);
const player2 = makePlayer("playerOverlay2", lyricLines2, lyricTimes2);

// ===== PHOTO SLOTS: tap to add, tap again to open the player, drag to choose the visible part =====
document.querySelectorAll(".photo-slot").forEach(function (slot) {
  const input = slot.querySelector("input");
  const photo = slot.querySelector(".photo");
  const player = slot.classList.contains("photo1") ? player1 : player2;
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
    if (photo.classList.contains("has-image")) {
      e.preventDefault();
      player.open(photo.src, photo.style.objectPosition || "50% 50%");
    }
  });
});