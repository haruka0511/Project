// spiral rings: outer ring on the closed cover, inner coil on the spine when open
(function () {
  var spiral = document.getElementById("spiral");
  var spine = document.getElementById("spineCoil");
  if (!spiral || !spine) return;
  var COUNT = 22;

  for (var i = 0; i < COUNT; i++) {
    var o = document.createElement("img");
    o.src = "coil.png";
    o.alt = "";
    spiral.appendChild(o);

    var n = document.createElement("img");
    n.src = "coil_inner.png";
    n.alt = "";
    spine.appendChild(n);
  }
})();

// tap the cover to open or close the book
(function () {
  var book = document.getElementById("book");
  var cover = document.getElementById("cover");
  if (!book || !cover) return;
  cover.addEventListener("click", function () { book.classList.toggle("open"); });
})();

// ===== LOADING SCREEN =====
(function () {
  var veil = document.getElementById("veil");
  var text = document.getElementById("loadtext");
  if (!veil) return;

  // every picture the book uses (add or remove names to match your folder)
  var files = [
    "page5_bg.png",
    "cover_design.png",
    "page_left.png",
    "page_right.png",
    "coil.png",
    "coil_inner.png"
  ];

  var done = 0;
  var finished = false;

  function finish() {
    if (finished) return;
    finished = true;
    veil.classList.add("done");
  }

  function step() {
    done++;
    if (text) text.textContent = "Loading " + Math.round(done / files.length * 100) + "%";
    if (done >= files.length) setTimeout(finish, 300);
  }

requestAnimationFrame(function () {
  requestAnimationFrame(function () {
    files.forEach(function (src) {
      var img = new Image();
      img.onload = function () {
        if (img.decode) img.decode().then(step, step); else step();
      };
      img.onerror = step;
      img.src = src;
    });
  });
});

  setTimeout(finish, 15000);     // safety: never stay black forever
})();

// ===== TEMP: TEXT LINE TUNER (delete when done) =====
(function () {
  if (location.search.indexOf("tune") === -1) return;
  var book = document.getElementById("book");
  var lines = document.querySelectorAll(".page-text p");
  if (!book || !lines.length) return;

  book.classList.add("open");

  var panel = document.createElement("div");
  panel.style.cssText = "position:fixed;left:0;right:0;bottom:0;max-height:42vh;overflow:auto;" +
    "background:rgba(0,0,0,0.9);color:#fff;font:12px sans-serif;padding:8px 12px;z-index:9999;";
  var out = document.createElement("textarea");
  out.style.cssText = "width:100%;height:80px;margin-top:6px;font:11px monospace;";

  function report() {
    var s = [];
    lines.forEach(function (p, i) {
      s.push("line " + (i + 1) + ': style="--y:' + p.style.getPropertyValue("--y") +
             "; --x:" + (p.style.getPropertyValue("--x") || 0) + '"');
    });
    out.value = s.join("\n");
  }

  function slider(p, i, name, label, min, max, start) {
    var row = document.createElement("div");
    row.style.cssText = "display:flex;align-items:center;gap:8px;margin:2px 0;";
    var l = document.createElement("span");
    l.style.width = "86px";
    l.textContent = "Line " + (i + 1) + " " + label;
    var r = document.createElement("input");
    r.type = "range"; r.min = min; r.max = max; r.step = 0.1; r.value = start;
    r.style.flex = "1";
    r.addEventListener("input", function () { p.style.setProperty(name, r.value); report(); });
    row.appendChild(l); row.appendChild(r);
    panel.appendChild(row);
  }

  lines.forEach(function (p, i) {
    slider(p, i, "--y", "up/down", 0, 100, parseFloat(p.style.getPropertyValue("--y")) || 10);
    slider(p, i, "--x", "left/right", -20, 80, parseFloat(p.style.getPropertyValue("--x")) || 0);
  });
  panel.appendChild(out);
  document.body.appendChild(panel);
  report();
})();