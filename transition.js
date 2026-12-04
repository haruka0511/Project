(function () {
  var D = 450;
  var root = document.documentElement;
  root.style.background = "#000";

  // data-dir = the way the OLD page leaves. The new page arrives from the opposite side.
  var OUT = {
    left:  "translateX(-100%)",
    right: "translateX(100%)",
    up:    "translateY(-100%)",
    down:  "translateY(100%)"
  };
  var IN = {
    left:  "translateX(100%)",
    right: "translateX(-100%)",
    up:    "translateY(100%)",
    down:  "translateY(-100%)"
  };

  // did we arrive through a slide?
  var dir = null;
  try {
    dir = sessionStorage.getItem("slideDir");
    sessionStorage.removeItem("slideDir");
  } catch (e) {}

  if (dir && IN[dir]) {
    root.style.transform = IN[dir];            // hidden off-screen until ready
    var started = false;
    var go = function () {
      if (started) return;
      started = true;
      var a = root.animate(
        [{ transform: IN[dir] }, { transform: "none" }],
        { duration: D, easing: "ease-out" }
      );
      root.style.transform = "";
      a.onfinish = function () { a.cancel(); };
    };
    // wait for the page's first picture, but never longer than 1.2 s
    document.addEventListener("DOMContentLoaded", function () {
      var img = document.querySelector("img.bg") || document.querySelector("img");
      if (!img || img.complete) { go(); return; }
      img.addEventListener("load", go);
      img.addEventListener("error", go);
    });
    setTimeout(go, 1200);
  }

  // slide OUT when a Next link is tapped
  document.addEventListener("click", function (e) {
    var link = e.target.closest("a.nextbtn, a.backbtn");
    if (!link) return;
    e.preventDefault();
    var d = link.getAttribute("data-dir") || "left";
    if (!OUT[d]) d = "left";
    try { sessionStorage.setItem("slideDir", d); } catch (err) {}
    root.animate(
      [{ transform: "none" }, { transform: OUT[d] }],
      { duration: D, easing: "ease-in", fill: "forwards" }
    );
    setTimeout(function () { location.href = link.href; }, D);
  });

  // back button: undo any leftover slide
  window.addEventListener("pageshow", function (e) {
    if (e.persisted) {
      root.getAnimations().forEach(function (a) { a.cancel(); });
      root.style.transform = "";
    }
  });
})();