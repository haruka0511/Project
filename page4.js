// ===== POSITION HELPER =====
// Open the page with ?edit at the end of the address, drag any layer,
// and copy the CSS from the box at the bottom into style.css.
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

// ===== TAP TO ZOOM (works for every .framepic) =====
(function () {
  const pics = document.querySelectorAll(".framepic");
  const dim = document.getElementById("dim");
  if (!pics.length || !dim) return;

  function zoomIn(pic) {
    document.body.classList.add("viewing");      // add this line
    const base = getComputedStyle(pic).transform;
    const baseT = base === "none" ? "" : base;
    const canvas = pic.parentElement.getBoundingClientRect();
    const r = pic.getBoundingClientRect();

    const k = Math.min((canvas.width * 0.92) / r.width, (canvas.height * 0.85) / r.height);
    const dx = (canvas.left + canvas.width / 2) - (r.left + r.width / 2);
    const dy = (canvas.top + canvas.height / 2) - (r.top + r.height / 2);

    pic.style.transformOrigin = "center center";
    pic.style.transform = "translate(" + dx + "px, " + dy + "px) " + baseT + " scale(" + k + ")";
    pic.classList.add("zoomed");
    dim.classList.add("on");
  }

  function zoomOut() {
    document.body.classList.remove("viewing");   // add this line
    pics.forEach(function (p) {
      p.style.transform = "";      // back to its CSS position
      p.classList.remove("zoomed");
    });
    dim.classList.remove("on");
  }

  pics.forEach(function (pic) {
    pic.addEventListener("click", function (e) {
      e.stopPropagation();
      if (pic.classList.contains("zoomed")) zoomOut();
      else { zoomOut(); zoomIn(pic); }
    });
  });
  dim.addEventListener("click", zoomOut);
})();

// ===== SMOOTH ENTER =====
(function () {
  // load the space page's pictures quietly in the background
  var files = ["sky.jpg"];
  for (var i = 1; i <= 16; i++) {
    files.push("frames/" + i + ".png");
    files.push("photos/" + i + ".png");
  }
  window.addEventListener("load", function () {
    setTimeout(function () {
      files.forEach(function (f) { new Image().src = f; });
    }, 800);
  });

  // fade out, then go to the space page
  var door = document.querySelector(".portal");
  if (door) {
    door.addEventListener("click", function (e) {
      e.preventDefault();
      document.body.classList.add("leaving");
      setTimeout(function () { location.href = door.getAttribute("href"); }, 400);
    });
  }
})();

// when coming back with the phone's back button, undo the fade
window.addEventListener("pageshow", function () {
  document.body.classList.remove("leaving");
});

// ===== RECORD PLAYER =====
(function () {
  var player = document.getElementById("player");
  var audio = document.getElementById("music");
  if (!player || !audio) return;

  player.addEventListener("click", function (e) {
  e.stopPropagation();
  e.preventDefault();
  if (audio.paused) audio.play(); else audio.pause();
});
  audio.addEventListener("play",  function () { player.classList.add("playing"); });
  audio.addEventListener("pause", function () { player.classList.remove("playing"); });
  audio.addEventListener("ended", function () { player.classList.remove("playing"); });
})();

// ===== MUTE BUTTON =====
(function () {
  var audio = document.getElementById("music");
  var box = document.querySelector(".controls");
  var muteBtn = document.getElementById("muteBtn");
  if (!audio || !box || !muteBtn) return;

  muteBtn.addEventListener("click", function (e) {
    e.stopPropagation();
    audio.muted = !audio.muted;
    box.classList.toggle("is-muted", audio.muted);
  });
})();

// ===== MUSIC LIST =====
(function () {
  var playlist = [
    { name: "APT-Rose",   src: "music.mp3",  cover: "album1.jpg" },
    { name: "Call me maybe",   src: "music2.mp3", cover: "album2.jpg" },
    { name: "Around the world", src: "music3.mp3", cover: "album3.jpg" },
    { name: "Dandelions", src: "music4.mp3", cover: "album4.jpg" },
    { name: "Me gustas tu", src: "music5.mp3", cover: "album5.jpg" },
    { name: "That's so true", src: "music6.mp3", cover: "album6.jpg" },
    { name: "Bumble bee", src: "music7.mp3", cover: "album7.jpg" },
    { name: "If we have each other", src: "music8.mp3", cover: "album8.jpg" },
  ];

  var audio  = document.getElementById("music");
  var bar    = document.getElementById("musicbar");
  var list   = document.getElementById("mbList");
  var cover  = document.getElementById("mbCover");
  var title  = document.getElementById("mbTitle");
  var toggle = document.getElementById("mbToggle");
  if (!audio || !bar || !list) { console.log("music list: element missing"); return; }

  var current = 0;

  function show(i) {
    current = i;
    cover.src = playlist[i].cover;
    title.textContent = playlist[i].name;
    for (var k = 0; k < list.children.length; k++) {
      list.children[k].classList.toggle("active", k === i);
    }
  }

  function choose(i, autoPlay) {
    show(i);
    audio.pause();
    audio.src = playlist[i].src;
    audio.load();
    if (autoPlay) {
      var p = audio.play();
      if (p && p.catch) p.catch(function (err) { console.log("play blocked:", err); });
    }
  }

  playlist.forEach(function (song, i) {
    var li = document.createElement("li");
    li.setAttribute("data-i", i);
    li.innerHTML = '<img src="' + song.cover + '" alt=""><span>' + song.name + "</span>";
    list.appendChild(li);
  });

  // one listener for the whole list
  list.addEventListener("click", function (e) {
  e.stopPropagation();
  var li = e.target.closest("li");
  if (!li) {
    title.textContent = "tapped: " + e.target.tagName;   // test message
    return;
  }
  choose(Number(li.getAttribute("data-i")), true);
  bar.classList.remove("open");
});

  toggle.addEventListener("click", function (e) {
    e.stopPropagation();
    bar.classList.toggle("open");
  });

  // tap anywhere outside the bar closes the list
  document.addEventListener("click", function (e) {
    if (!bar.contains(e.target)) bar.classList.remove("open");
  });

  audio.addEventListener("error", function () {
    title.textContent = playlist[current].name + " (file not found)";
  });

  audio.addEventListener("ended", function () {
    choose((current + 1) % playlist.length, true);
  });

  choose(Math.floor(Math.random() * playlist.length), false);
})();

// ===== TEMP: ENVELOPE TUNER (delete when done) =====
(function () {
  if (location.search.indexOf("tune") === -1) return;
  var letter = document.querySelector(".env-letter");
  var front = document.querySelector(".env-front");
  if (!letter || !front) return;

  var box = letter.parentElement;
  var v = {
    left:   Math.round(letter.offsetLeft / box.offsetWidth * 1000) / 10,
    top:    Math.round(letter.offsetTop / box.offsetHeight * 1000) / 10,
    width:  Math.round(letter.offsetWidth / box.offsetWidth * 1000) / 10,
    height: Math.round(letter.offsetHeight / box.offsetHeight * 1000) / 10,
    rotate: -3, edgeL: 40, edgeMid: 64, edgeR: 44
  };
  var names = {
    left: "Letter left", top: "Letter top", width: "Letter width", height: "Letter height",
    rotate: "Letter tilt", edgeL: "Pocket edge: left", edgeMid: "Pocket edge: middle", edgeR: "Pocket edge: right"
  };

  var panel = document.createElement("div");
  panel.style.cssText = "position:fixed;left:0;right:0;bottom:0;max-height:48vh;overflow:auto;" +
    "background:rgba(0,0,0,0.88);color:#fff;font:12px sans-serif;padding:8px 12px;z-index:9999;";
  var out = document.createElement("textarea");
  out.style.cssText = "width:100%;height:90px;margin-top:6px;font:11px monospace;";

  function apply() {
    letter.style.left = v.left + "%";
    letter.style.top = v.top + "%";
    letter.style.width = v.width + "%";
    letter.style.height = v.height + "%";
    letter.style.transform = "rotate(" + v.rotate + "deg)";
    front.style.clipPath = "polygon(0 " + v.edgeL + "%, 50% " + v.edgeMid + "%, 100% " + v.edgeR + "%, 100% 100%, 0 100%)";
    out.value =
      ".env-letter { left: " + v.left + "%; top: " + v.top + "%; width: " + v.width + "%; height: " + v.height +
      "%; transform: rotate(" + v.rotate + "deg); }\n" +
      ".env-front { clip-path: polygon(0 " + v.edgeL + "%, 50% " + v.edgeMid + "%, 100% " + v.edgeR + "%, 100% 100%, 0 100%); }";
  }

  Object.keys(names).forEach(function (k) {
    var row = document.createElement("div");
    row.style.cssText = "display:flex;align-items:center;gap:8px;margin:3px 0;";
    var label = document.createElement("span");
    label.style.width = "130px";
    label.textContent = names[k];
    var r = document.createElement("input");
    r.type = "range";
    r.min = k === "rotate" ? -25 : 0;
    r.max = k === "rotate" ? 25 : 100;
    r.step = 0.5;
    r.value = v[k];
    r.style.flex = "1";
    r.addEventListener("input", function () { v[k] = Number(r.value); apply(); });
    row.appendChild(label);
    row.appendChild(r);
    panel.appendChild(row);
  });
  panel.appendChild(out);
  document.body.appendChild(panel);
  apply();
})();

// ===== LETTER OPENS FULLSCREEN =====
(function () {
  var letter = document.querySelector(".env-letter");
  var view = document.getElementById("letterView");
  var close = document.getElementById("letterClose");
  if (!letter || !view || !close) return;

  function open() {
    view.classList.add("open");
    document.body.classList.add("viewing");     // hides the music bar and buttons
  }
  function shut() {
    view.classList.remove("open");
    document.body.classList.remove("viewing");
  }

  letter.addEventListener("click", function (e) { e.stopPropagation(); open(); });
  close.addEventListener("click", function (e) { e.stopPropagation(); shut(); });
})();

// ===== CAMERA =====
(function () {
  var cam = document.getElementById("camera");
  var btn = document.getElementById("camBtn");
  if (!cam || !btn) return;

  var photos = cam.querySelectorAll(".cam-photo");
  var current = -1;      // -1 = all photos inside the camera

  btn.addEventListener("click", function (e) {
    e.stopPropagation();
    e.preventDefault();

    // the last photo is already out: tap again to put all of them back in
    if (current === photos.length - 1) {
      for (var i = 0; i < photos.length; i++) {
        photos[i].classList.remove("out", "gone");
        photos[i].classList.add("back");
      }
      current = -1;
      return;
    }

    // send the previous photo away
    if (current >= 0) {
      photos[current].classList.remove("out");
      photos[current].classList.add("gone");
    }

    // next photo comes out
    current++;
    var p = photos[current];
    p.classList.remove("gone", "back");
    void p.offsetWidth;            // restart the slide from inside the camera
    p.classList.add("out");
  });
})();

// ===== CAMERA PHOTO ZOOM =====
(function () {
  var cam = document.getElementById("camera");
  if (!cam) return;

  var zoom = document.createElement("div");
  zoom.id = "camZoom";
  zoom.innerHTML = '<div class="zp"><img alt=""></div>';
  document.body.appendChild(zoom);

  var zp = zoom.querySelector(".zp");
  var zimg = zoom.querySelector("img");

  function open(photo) {
    zimg.src = photo.querySelector("img").src;
    zp.style.setProperty("--r", photo.style.getPropertyValue("--r") || "0deg");
    zoom.classList.add("open");
    document.body.classList.add("viewing");   // hides the music bar and buttons
  }
  function shut() {
    zoom.classList.remove("open");
    document.body.classList.remove("viewing");
  }

  cam.addEventListener("click", function (e) {
    var photo = e.target.closest(".cam-photo");
    if (!photo || !photo.classList.contains("out")) return;
    e.stopPropagation();
    open(photo);
  });
  zoom.addEventListener("click", function (e) { e.stopPropagation(); shut(); });
})();

// ===== LAST PAGE BUTTON: fade out, then go =====
(function () {
  var btn = document.querySelector(".lastbtn");
  if (!btn) return;
  btn.addEventListener("click", function (e) {
    e.preventDefault();
    document.body.classList.add("leaving");
    setTimeout(function () { location.href = btn.getAttribute("href"); }, 400);
  });
})();

// ===== PRELOAD THE BOOK PAGE =====
(function () {
  var files = [
    "page5_bg.png",
    "cover_design.png",
    "page_left.png",
    "page_right.png",
    "coil.png",
    "coil_inner.png"
  ];
  window.addEventListener("load", function () {
    setTimeout(function () {
      files.forEach(function (f) { new Image().src = f; });
    }, 1500);
  });
})();

// ===== AUTOPLAY AFTER THE PAGE HAS LOADED =====
(function () {
  var audio = document.getElementById("music");
  if (!audio) return;

  var events = ["click", "touchend", "keydown"];

  function cleanup() {
    events.forEach(function (ev) { document.removeEventListener(ev, onTap, true); });
  }

  function onTap(e) {
    cleanup();
    // the record player, music bar and mute button handle their own taps
    if (e.target.closest && e.target.closest("#player, #musicbar, #muteBtn")) return;
    audio.play().catch(function () {});
  }

  function startMusic() {
    var p = audio.play();
    if (p && p.then) {
      p.then(cleanup).catch(function () {
        // the browser blocked it: start on the first tap instead
        events.forEach(function (ev) { document.addEventListener(ev, onTap, true); });
      });
    }
  }

  function afterLoad() {
    setTimeout(startMusic, 2500);   // short pause so the page settles first
  }

  if (document.readyState === "complete") afterLoad();
  else window.addEventListener("load", afterLoad);
})();