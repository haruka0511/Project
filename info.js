// ===== INFO BUTTON (shared by every page) =====
(function () {
  // ---- WRITE YOUR TEXT HERE: one entry per page (file name without .html) ----
  var TEXT = {
    page0: "Write the info for page 0 here.",
    page1: "Try to click your pretty face...",
    page2: "Here also you can tap-tap your face....",
    page3: "Write the info for page 3 here.",
    page4: "• You can explore a cd player which plays music, choose your fav one from these and explore other things\n• You can click your picture through camera by clicking its button can also pick them by clicking on them\n• Some images are tappable...\n• Can go into heaven also, enter and see how heaven looks like",
    page5: "Write the info for page 5 here."
  };

  // ---- button position per page (default: top right) ----
  var POS = {
    page4: { top: "10px", right: "62px" },   // heart page: leaves room for the mute button
    page1: { top: "3px", right: "px" }
  };
  var DEFAULT_POS = { top: "14px", right: "14px" };

  var page = (location.pathname.split("/").pop() || "index.html").replace(".html", "");
  var text = TEXT[page];
  if (!text) return;                         // no text for this page: no button
  var pos = POS[page] || DEFAULT_POS;

  var css =
    "#infoBtn{position:fixed;top:" + pos.top + ";right:" + pos.right + ";width:38px;height:38px;" +
    "border-radius:50%;z-index:9000;display:flex;align-items:center;justify-content:center;" +
    "background:rgba(30,30,34,0.75);border:1px solid rgba(255,255,255,0.3);color:#fff;" +
    "font:italic 700 20px Georgia,serif;cursor:pointer;padding:0;" +
    "backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);-webkit-tap-highlight-color:transparent}" +
    "#infoBtn:active{background:rgba(60,60,68,0.9)}" +
    "#infoView{position:fixed;inset:0;z-index:9001;display:flex;align-items:center;justify-content:center;" +
    "background:rgba(0,0,0,0.6);opacity:0;pointer-events:none;transition:opacity .3s}" +
    "#infoView.open{opacity:1;pointer-events:auto}" +
    "#infoCard{width:min(84vw,380px);max-height:70vh;overflow-y:auto;padding:22px 20px 18px;" +
    "border-radius:18px;background:rgba(25,25,30,0.95);border:1px solid rgba(255,255,255,0.25);" +
    "color:#fff;font:16px/1.6 sans-serif;white-space:pre-line;transform:scale(.92);transition:transform .3s}" +
    "#infoView.open #infoCard{transform:scale(1)}" +
    "#infoClose{display:block;margin:16px auto 0;padding:9px 26px;border-radius:999px;" +
    "background:rgba(255,255,255,0.15);border:1px solid rgba(255,255,255,0.5);color:#fff;" +
    "font:600 14px sans-serif;cursor:pointer}";

  var style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  var btn = document.createElement("button");
  btn.id = "infoBtn";
  btn.type = "button";
  btn.setAttribute("aria-label", "Info");
  btn.textContent = "i";

  var view = document.createElement("div");
  view.id = "infoView";
  view.innerHTML = '<div id="infoCard"><div id="infoText"></div>' +
                   '<button id="infoClose" type="button">Close</button></div>';
  view.querySelector("#infoText").textContent = text;

  function open()  { view.classList.add("open"); }
  function close() { view.classList.remove("open"); }

  btn.addEventListener("click", function (e) { e.stopPropagation(); e.preventDefault(); open(); });
  view.addEventListener("click", function (e) { if (e.target === view) close(); });
  view.querySelector("#infoClose").addEventListener("click", close);

  document.body.appendChild(btn);
  document.body.appendChild(view);

    // hide the info button while a player, zoomed picture or letter is open
  var watch = function () {
    var open =
      document.querySelector(".player-overlay.open") ||
      document.body.classList.contains("viewing") ||
      document.body.classList.contains("letter-open") ||
      document.querySelector("#dim.on") ||
      document.querySelector("#letterView.open");
    btn.style.opacity = open ? "0" : "1";
    btn.style.pointerEvents = open ? "none" : "auto";
  };
  new MutationObserver(watch).observe(document.body, {
    subtree: true,
    attributes: true,
    attributeFilter: ["class"]
  });
  watch();
})();