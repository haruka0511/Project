const stage = document.getElementById("stage");
const closed = document.getElementById("envelopeClosed");
const pocket = document.getElementById("envPocket");
const letter = document.getElementById("letter");
const petals = document.getElementById("petals");
const burst = document.getElementById("burst");

let isOpen = false;

function toggleEnvelope(e) {
  if (e) e.stopPropagation();
  isOpen = !isOpen;

  if (isOpen) {
    stage.classList.add("swap");
    void stage.offsetWidth;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      stage.classList.add("open");
    }));
    heartsBurst(window.innerWidth / 2, window.innerHeight / 2);
  } else {
    stage.classList.remove("read", "open");
    setTimeout(() => { if (!isOpen) stage.classList.remove("swap"); }, 500);
  }
}

closed.addEventListener("click", toggleEnvelope);

// tap the envelope front to close it
pocket.addEventListener("click", (e) => {
  e.stopPropagation();
  if (isOpen) toggleEnvelope();
});

// tap the letter to read / collapse
letter.addEventListener("click", (e) => {
  e.stopPropagation();
  if (!isOpen) return;
  stage.classList.toggle("read");
  heartsBurst(e.clientX || window.innerWidth / 2, e.clientY || 300);
});

// floating petals
const petalChars = ["🌷", "🌸", "💗", "🤍"];
for (let i = 0; i < 14; i++) {
  const s = document.createElement("span");
  s.textContent = petalChars[i % petalChars.length];
  s.style.left = Math.random() * 100 + "vw";
  s.style.animationDuration = 5 + Math.random() * 6 + "s";
  s.style.animationDelay = -Math.random() * 8 + "s";
  s.style.fontSize = 12 + Math.random() * 14 + "px";
  petals.appendChild(s);
}

// heart burst
function heartsBurst(x, y) {
  for (let i = 0; i < 10; i++) {
    const h = document.createElement("span");
    h.textContent = ["💗", "💖", "🤍", "🌷"][Math.floor(Math.random() * 4)];
    h.style.left = x + "px";
    h.style.top = y + "px";
    h.style.setProperty("--dx", (Math.random() * 220 - 110) + "px");
    burst.appendChild(h);
    setTimeout(() => h.remove(), 1000);
  }
}

// ---- letter layers: l/t/w/h are % of the paper box ----
// mini:true = also shown on the small letter inside the envelope
const SHEET = [
  { src: "white_paper.png",    l: 0,    t: -7,   w: 100,  h: 105, mini: true },
  { src: "sakura_branch.png",  l: 22.9, t: -7,   w: 77,   mini: true },
  { src: "lentern.png",        l: 69.5, t: 41.5,   w: 31 },
  { src: "heart_bubble.png",   l: 72, t: 66.5,   w: 20 },
  { src: "Giyu_sticker.png",   l: 28,   t: 73,   w: 53 },
];

function makeLayer(d) {
  const img = document.createElement("img");
  img.src = d.src;
  img.alt = "";
  img.draggable = false;
  img.className = "sheet-layer" + (d.h ? " fill" : "");
  img.style.left = d.l + "%";
  img.style.top = d.t + "%";
  img.style.width = d.w + "%";
  if (d.h) img.style.height = d.h + "%";
  return img;
}

const sheet = document.getElementById("sheet");
const sheetText = document.getElementById("sheetText");
const miniSheet = document.getElementById("miniSheet");
const reader = document.getElementById("reader");

SHEET.forEach(d => {
  sheet.insertBefore(makeLayer(d), sheetText);        // full letter: everything
  if (d.mini) miniSheet.appendChild(makeLayer(d));    // small letter: paper + blossom
});

// tap outside the page to go back to the envelope
sheet.addEventListener("click", (e) => e.stopPropagation());

// ---- sakura petals falling from the branch (only while the letter is open) ----
const petalLayer = document.getElementById("petalLayer");
if (!petalLayer) console.error("petalLayer not found: add <div class=\"petal-layer\" id=\"petalLayer\"></div> inside .sheet in index.html");

let petalCount = 0;

function spawnPetal() {
  const id = "pg" + (petalCount++);
  const p = document.createElement("span");
  p.className = "petal";
  p.style.left = (50 + Math.random() * 48) + "%";
  p.style.top = (Math.random() * 22) + "%";
  p.style.setProperty("--size", (3 + Math.random() * 2.4) + "cqw");
  p.style.setProperty("--drift", (Math.random() * 30 - 22) + "cqw");
  p.style.setProperty("--rot", (Math.random() * 360 - 180) + "deg");
  p.style.setProperty("--dur", (6 + Math.random() * 4) + "s");
  p.style.setProperty("--flutter", (1.1 + Math.random() * 1.2) + "s");
   p.innerHTML =
    '<svg viewBox="0 0 100 140">' +
    '<defs><linearGradient id="' + id + '" x1="0.5" y1="1" x2="0.5" y2="0">' +
    '<stop offset="0" stop-color="#fffafb"/>' +
    '<stop offset="0.5" stop-color="#fdd5e0"/>' +
    '<stop offset="1" stop-color="#f4a3bd"/>' +
    '</linearGradient></defs>' +
    '<path d="M50 136 C46 112 30 92 25 64 C21 40 28 18 42 12 C46 10 49 13 50 19 C51 13 54 10 58 12 C72 18 79 40 75 64 C70 92 54 112 50 136 Z" fill="url(#' + id + ')"/>' +
    '<path d="M50 128 C50 100 50 60 50 26" stroke="#e98aa9" stroke-width="1" fill="none" opacity=".35"/>' +
    '<path d="M50 90 C42 78 36 66 33 54 M50 90 C58 78 64 66 67 54" stroke="#e98aa9" stroke-width=".8" fill="none" opacity=".25"/>' +
    '</svg>';
  p.addEventListener("animationend", (e) => {
    if (e.animationName === "petalFall") p.remove();
  });
  petalLayer.appendChild(p);
}

setInterval(() => {
  if (petalLayer && stage.classList.contains("read") && petalLayer.children.length < 18) {
    spawnPetal();
  }
}, 450);

document.getElementById("closeBtn").addEventListener("click", (e) => {
  e.stopPropagation();
  stage.classList.remove("read");
});

// ---- cat bubble hint ----
const HINT_FIRST  = "Hii Kochoo 💕\n you here finally ";
const HINT_SECOND = "Nice, i got\nyou smthg >.<";
const HINT_THIRD  = "Press that bow \n🤌";

const WAIT_BETWEEN = 600;       // ms to wait before the last text

const hintEl = document.getElementById("hint");
const hintBubble = document.querySelector("#hint > .hint-bubble");
const hintArrow = hintEl.querySelector(".hint-arrow");
const hintText = document.getElementById("hintText");
const hintBtn = document.getElementById("hintBtn");

// the typed text lives in its own span, so the underscore sits right after the last letter
const hintLine = document.createElement("span");
hintLine.className = "hint-line";
hintText.appendChild(hintLine);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let hintStopped = false;

// envelope stays locked until the arrow appears
stage.classList.add("locked");
stage.addEventListener("click", (e) => {
  if (stage.classList.contains("locked") && e.target.closest("#envelopeClosed")) {
    e.stopPropagation();          // blocks the tap before it reaches the envelope
  }
}, true);

async function typeInto(el, text) {
  el.textContent = "";
  el.classList.add("typing");
  for (let i = 1; i <= text.length; i++) {
    if (hintStopped) return;
    el.textContent = text.slice(0, i);
    await sleep(70);                       // typing speed (smaller = faster)
  }
  await sleep(1200);
  el.classList.remove("typing");
}

async function runHint() {
  await Promise.all([...hintEl.querySelectorAll("img")].map((i) => i.decode().catch(() => {})));
  hintEl.classList.add("ready");

  await sleep(1500);                       // wait before the bubble appears
  if (hintStopped) return;
  hintBubble.classList.add("show");

  await sleep(600);
  if (hintStopped) return;
  await typeInto(hintLine, HINT_FIRST);

  if (hintStopped) return;
  hintBtn.classList.add("show");           // button appears after the first text
}
runHint();

// tap the button: second text, wait, then last text + arrow
hintBtn.addEventListener("click", async (e) => {
  e.stopPropagation();
  hintBtn.classList.add("gone");

  await typeInto(hintLine, HINT_SECOND);
  if (hintStopped) return;

  await sleep(WAIT_BETWEEN);
  if (hintStopped) return;

  hintArrow.classList.add("show");         // arrow draws in...
  stage.classList.remove("locked");        // ...and the envelope can now be opened
  await typeInto(hintLine, HINT_THIRD);    // ...while the last text types
});

// when the envelope is opened for the first time, remove the hint for good
const hintWatcher = new MutationObserver(() => {
  if (stage.classList.contains("swap")) {
    hintStopped = true;
    hintWatcher.disconnect();
    setTimeout(() => hintEl.remove(), 600);
  }
});
hintWatcher.observe(stage, { attributes: true, attributeFilter: ["class"] });

// ---- pixel lettering for the button (5x7 grid per letter) ----
const BUTTON_TEXT = "YUPPP";        // change the word here anytime

const PIXEL_FONT = {
  A: ["01110","10001","10001","11111","10001","10001","10001"],
  B: ["11110","10001","10001","11110","10001","10001","11110"],
  C: ["01111","10000","10000","10000","10000","10000","01111"],
  D: ["11110","10001","10001","10001","10001","10001","11110"],
  E: ["11111","10000","10000","11110","10000","10000","11111"],
  F: ["11111","10000","10000","11110","10000","10000","10000"],
  G: ["01111","10000","10000","10111","10001","10001","01111"],
  H: ["10001","10001","10001","11111","10001","10001","10001"],
  I: ["11111","00100","00100","00100","00100","00100","11111"],
  J: ["00111","00010","00010","00010","00010","10010","01100"],
  K: ["10001","10010","10100","11000","10100","10010","10001"],
  L: ["10000","10000","10000","10000","10000","10000","11111"],
  M: ["10001","11011","10101","10101","10001","10001","10001"],
  N: ["10001","11001","10101","10011","10001","10001","10001"],
  O: ["01110","10001","10001","10001","10001","10001","01110"],
  P: ["11110","10001","10001","11110","10000","10000","10000"],
  Q: ["01110","10001","10001","10001","10101","10010","01101"],
  R: ["11110","10001","10001","11110","10100","10010","10001"],
  S: ["01111","10000","10000","01110","00001","00001","11110"],
  T: ["11111","00100","00100","00100","00100","00100","00100"],
  U: ["10001","10001","10001","10001","10001","10001","01110"],
  V: ["10001","10001","10001","10001","10001","01010","00100"],
  W: ["10001","10001","10001","10101","10101","11011","10001"],
  X: ["10001","01010","00100","00100","00100","01010","10001"],
  Y: ["10001","10001","01010","00100","00100","00100","00100"],
  Z: ["11111","00001","00010","00100","01000","10000","11111"],
  "!": ["1","1","1","1","1","0","1"],
  "?": ["01110","10001","00001","00110","00100","00000","00100"],
  " ": ["000","000","000","000","000","000","000"],
};

function drawPixelText(el, text) {
  let x = 0, d = "";
  for (const ch of text.toUpperCase()) {
    const g = PIXEL_FONT[ch];
    if (!g) continue;                                   // skips characters not in the list
    g.forEach((row, y) => {
      [...row].forEach((bit, i) => {
        if (bit === "1") d += `M${x + i} ${y}h1v1h-1z`;
      });
    });
    x += g[0].length + 1;                               // 1 empty column between letters
  }
  el.innerHTML = `<svg viewBox="0 0 ${Math.max(x - 1, 1)} 7" aria-hidden="true"><path d="${d}"/></svg>`;
}

drawPixelText(document.getElementById("hintBtnText"), BUTTON_TEXT);

// ---- cat bubble that appears when the envelope is open ----
const OPEN_HINT = "Pick the letter \n😣💖";            // change the text here anytime

const openBubble = document.querySelector("#hintOpen .hint-bubble");
const openLine = document.getElementById("hintLineOpen");
let openRun = 0;
let wasOpen = false;

async function showOpenHint() {
  if (!openBubble || !openLine) return;
  const run = ++openRun;
  await sleep(900);
  if (run !== openRun) return;
  openBubble.classList.add("show");
  await sleep(600);
  if (run !== openRun) return;

  openLine.textContent = "";
  openLine.classList.add("typing");
  for (let i = 1; i <= OPEN_HINT.length; i++) {
    if (run !== openRun) return;
    openLine.textContent = OPEN_HINT.slice(0, i);
    await sleep(70);
  }
  await sleep(1200);
  if (run === openRun) openLine.classList.remove("typing");
}

function hideOpenHint() {
  if (!openBubble || !openLine) return;
  openRun++;
  openBubble.classList.remove("show");
  openLine.textContent = "";
  openLine.classList.remove("typing");
}

new MutationObserver(() => {
  const nowOpen = stage.classList.contains("open");
  if (nowOpen === wasOpen) return;
  wasOpen = nowOpen;
  nowOpen ? showOpenHint() : hideOpenHint();
}).observe(stage, { attributes: true, attributeFilter: ["class"] });

// safety net: never keep the envelope locked forever
setTimeout(() => stage.classList.remove("locked"), 25000);

// ===== HIDE NEXT WHILE THE LETTER IS OPEN =====
new MutationObserver(function () {
  document.body.classList.toggle("letter-open", stage.classList.contains("read"));
}).observe(stage, { attributes: true, attributeFilter: ["class"] });

// ===== PRELOAD PAGE 1 =====
window.addEventListener("load", function () {
  setTimeout(function () {
    ["Background.png", "Frame (1).png", "Frame (2).png", "HappyBirthdayText.png",
     "ShinobuSticker.png", "Star (1).png", "Star (2).png",
     "player_bg.png", "blue_album.png", "her_album.png"]
      .forEach(function (f) { new Image().src = f; });
  }, 800);
});

// ===== LETTER PAGE ARROW =====
document.getElementById("pageArrow").addEventListener("click", function (e) {
  e.stopPropagation();
  sheet.classList.toggle("p2");
});

// closing the letter always returns to page 1
new MutationObserver(function () {
  if (!stage.classList.contains("read")) sheet.classList.remove("p2");
}).observe(stage, { attributes: true, attributeFilter: ["class"] });

