// ===== SPIRALS =====
(function () {
  var spiral = document.getElementById("spiral");
  var spine = document.getElementById("spineCoil");
  if (!spiral || !spine) return;
  for (var i = 0; i < 22; i++) {
    var o = document.createElement("img");
    o.src = "coil.png"; o.alt = "";
    spiral.appendChild(o);
    var n = document.createElement("img");
    n.src = "coil_inner.png"; n.alt = "";
    spine.appendChild(n);
  }
})();

// ===== BOOK: open and turn pages =====
(function () {
  var book = document.getElementById("book");
  if (!book) return;

  // file order is page 2 then page 1, so reversed: [page 1, page 2]
  var leaves = Array.prototype.slice.call(book.querySelectorAll(".leaf")).reverse();
  var n = leaves.length;
  var step = 0;          // how many pages are turned
  var busy = false;      // ignore taps while a page is mid-flip

  function restZ(i, turned) { return turned ? 20 + i : 20 + (n - i); }

  function go(newStep) {
    if (busy) return;
    busy = true;
    var old = step;
    step = newStep;

    leaves.forEach(function (l, i) {
      var turned = i < step, was = i < old;
      l.classList.toggle("turned", turned);

      if (turned === was) {
        l.style.zIndex = restZ(i, turned);
      } else if (turned) {
        // turning forward: stay on top, drop behind once it passes the middle
        l.style.zIndex = 60;
        setTimeout(function () { l.style.zIndex = restZ(i, true); }, 500);
      } else {
        // turning back: jump to the top at once, settle when it lands
        l.style.zIndex = 60;
        setTimeout(function () { l.style.zIndex = restZ(i, false); }, 1000);
      }
    });

    setTimeout(function () { busy = false; }, 1000);
  }

  leaves.forEach(function (l, i) { l.style.zIndex = restZ(i, false); });

  function closeAll() {
  if (busy) return;
  busy = true;
  step = 0;

  // turn every page back, one after another, newest first
  leaves.slice().reverse().forEach(function (l, k) {
    setTimeout(function () {
      l.classList.remove("turned");
      l.style.zIndex = 60;
      setTimeout(function () {
        var i = leaves.indexOf(l);
        l.style.zIndex = 20 + (leaves.length - i);
      }, 1000);
    }, k * 250);
  });

  // when they have all turned back, close the cover
  setTimeout(function () {
    book.classList.remove("open");
    busy = false;
  }, leaves.length * 250 + 1000);
}

  book.addEventListener("click", function (e) {
    if (busy) return;
    var cover = e.target.closest("#cover");
    var leaf = e.target.closest(".leaf");

    if (!book.classList.contains("open")) {
      if (cover) book.classList.add("open");
      return;
    }

 if (leaf) {
  var i = leaves.indexOf(leaf);
  if (!leaf.classList.contains("turned")) {
    if (i === step) go(step + 1);
  } else {
    if (i === step - 1) go(step - 1);
  }
} else if (step === leaves.length && e.target.closest(".page")) {
  closeAll();                        // tapped the last page: close the book
}
  });
})();

// ===== LOADING SCREEN =====
(function () {
  var veil = document.getElementById("veil");
  var text = document.getElementById("loadtext");
  if (!veil) return;
  var files = ["page5_bg.png", "cover_design.png", "page_right.png", "coil.png", "coil_inner.png"];
  var done = 0, finished = false;
  function finish() { if (finished) return; finished = true; veil.classList.add("done"); }
  function step() {
    done++;
    if (text) text.textContent = "Loading " + Math.round(done / files.length * 100) + "%";
    if (done >= files.length) setTimeout(finish, 300);
  }
  files.forEach(function (src) {
    var img = new Image();
    img.onload = step; img.onerror = step;
    img.src = src;
  });
  setTimeout(finish, 8000);
})();