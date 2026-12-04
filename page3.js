// ================= SETTINGS =================
const FOCUS_ANGLE = 0.4;    // how wide the "centre of view" zone is (bigger = more frames react)
const FOCUS_PULL  = 0.5;    // how close the front frame comes (0.5 = halfway to you)
const BACK_PUSH   = 0.18;   // how far the neighbouring frames move back
const FOCUS_SCALE = 1.25;   // extra size of the front frame
const PHOTO_COUNT   = 16;      // how many frames
const WORLD_RADIUS  = 12;      // bigger = bigger world, frames further apart
const DEPTH_SPREAD  = 2;       // frames sit at different distances (depth)
const FRAME_HEIGHT  = 4;       // size of each frame
const STAR_COUNT    = 1800;
const AUTO_SPIN     = 0.001;  // slow drift when you aren't touching (0 = off)

// photo files: photos/1.jpg ... photos/20.jpg
// to use other names, replace this with your own list, e.g. ["photos/a.jpg", "photos/b.png"]
const PHOTOS = Array.from({ length: PHOTO_COUNT }, function (_, i) {
  return "photos/" + (i + 1) + ".jpg";
});
// ============================================
let readyCount = 0;
function hideVeil() {
  const v = document.getElementById("veil");
  if (v) v.style.opacity = 0;
}
function frameReady() {
  readyCount++;
  const t = document.getElementById("loadtext");
  if (t) t.textContent = "Loading " + Math.round(readyCount / PHOTO_COUNT * 100) + "%";
  if (readyCount >= PHOTO_COUNT) setTimeout(hideVeil, 300);
}
setTimeout(hideVeil, 15000);   // safety: never stay black forever

const canvas = document.getElementById("space");
const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.outputEncoding = THREE.sRGBEncoding;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x000005);

const camera = new THREE.PerspectiveCamera(70, 1, 0.1, 300);
camera.rotation.order = "YXZ";

function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
resize();
window.addEventListener("resize", resize);

// One frame per photo. Frame 1 is used for photo 1, frame 2 for photo 2, etc.
// The default hole is used unless you give a frame its own numbers below.
const DEFAULT_HOLE = { l: 0.08, t: 0.08, r: 0.08, b: 0.22 };
// Only list a frame here if its border thickness is different from the default.
// Format: frame number: { l, t, r, b }
const CUSTOM_HOLES = {
  1: { l: 0.005, t: 0.02, r: 0.06, b: 0.20 },
  2: { l: 0.065, t: 0.06, r: 0.065, b: 0.20 },
  3: { l: 0.06, t: 0.05, r: 0.055, b: 0.20 },
  4: { l: 0.09, t: 0.07, r: 0.073, b: 0.188 },
  5: { l: 0.116, t: 0.07, r: 0.06, b: 0.22 },
  6: { l: 0.23, t: 0.17, r: 0.20, b: 0.18 },
  7: { l: 0.13, t: 0.07, r: 0.218, b: 0.218 },
  8: { l: 0.03, t: 0.04, r: 0.04, b: 0.21 },
  9: { l: 0.05, t: 0.05, r: 0.05, b: 0.20 },
  10: { l: 0.13, t: 0.21, r: 0.158, b: 0.155 },
  11: { l: 0.005, t: 0.02, r: 0.05, b: 0.20 },
  12: { l: 0.05, t: 0.02, r: 0.05, b: 0.195 },
  13: { l: 0.02, t: 0.045, r: 0.025, b: 0.185 },
  14: { l: 0.065, t: 0.195, r: 0.078, b: 0.18 },
  15: { l: 0.05, t: 0.055, r: 0.056, b: 0.18 },
  16: { l: 0.02, t: 0.043, r: 0.02, b: 0.18 }
};
const PROTECT = {
  // frame number: [ { x, y, w, h } ],
};

  // 3: { l: 0.10, t: 0.10, r: 0.10, b: 0.10 },
  // 7: { l: 0.05, t: 0.05, r: 0.05, b: 0.15 },
// x, y: 0 to 1 (0 = left/top, 1 = right/bottom), zoom: 1 = normal, 1.5 = closer
const PHOTO_ADJUST = {
  // 1: { x: 0.5, y: 0.2, zoom: 1.2 },
  // 4: { x: 0.8, y: 0.5 },
};

const FRAMES = Array.from({ length: PHOTO_COUNT }, function (_, i) {
  return {
    src: "frames/" + (i + 1) + ".png",
    hole: CUSTOM_HOLES[i + 1] || DEFAULT_HOLE
  };
});

// ---------- sky image ----------
(function () {
  const loader = new THREE.TextureLoader();
  loader.load("sky.jpg", function (tex) {
    tex.encoding = THREE.sRGBEncoding;
    const sky = new THREE.Mesh(
      new THREE.SphereGeometry(150, 48, 32),
      new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide })
    );
    scene.add(sky);
  });
})();

// ---------- frames ----------
const frames = [];        // groups that float
const clickable = [];     // photo meshes you can tap

function placeholderTexture(n) {
  const c = document.createElement("canvas");
  c.width = 400; c.height = 500;
  const g = c.getContext("2d");
  const hue = (n * 47) % 360;
  g.fillStyle = "hsl(" + hue + ", 55%, 45%)";
  g.fillRect(0, 0, 400, 500);
  g.fillStyle = "rgba(255,255,255,0.9)";
  g.font = "bold 150px sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(n, 200, 250);
  const t = new THREE.CanvasTexture(c);
  t.encoding = THREE.sRGBEncoding;
  return t;
}

const texCache = {};
function loadTex(src, ok, fail) {
  if (texCache[src]) { texCache[src].then(ok, fail); return; }
  texCache[src] = new Promise(function (res, rej) {
    new THREE.TextureLoader().load(src, function (t) {
      t.encoding = THREE.sRGBEncoding; res(t);
    }, undefined, rej);
  });
  texCache[src].then(ok, fail);
}

function placeAll() {
  const ready = frames.filter(function (f) { return f.userData.ready; });
  ready.sort(function (a, b) { return a.userData.rnd1 - b.userData.rnd1; });   // random order
  const n = ready.length;
  ready.forEach(function (g, i) {
    const y = (1 - 2 * (i + 0.5) / n) * 0.92;
    const r = Math.sqrt(1 - y * y);
    const theta = i * 2.399963;                                   // even spread
    const radius = WORLD_RADIUS + (g.userData.rnd2 - 0.5) * DEPTH_SPREAD;
    g.position.set(Math.cos(theta) * r * radius, y * radius, Math.sin(theta) * r * radius);
    g.lookAt(0, 0, 0);
    g.rotateZ((g.userData.rnd2 - 0.5) * 0.35);
    g.userData.base.copy(g.position);
  });
}

function makeFrame(index, src) {
  const def = FRAMES[index % FRAMES.length];
  const group = new THREE.Group();
  group.visible = false;
  group.userData.rnd1 = Math.random();
  group.userData.rnd2 = Math.random();

  const photo = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({ color: 0x222222 })
  );
  photo.userData.src = src;

  const frameMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({ transparent: true })
  );
  frameMesh.position.z = 0.06;      // frame in front of the photo
  frameMesh.renderOrder = 2;
  photo.renderOrder = 1;
  frameMesh.material.depthWrite = false;
  frameMesh.material.alphaTest = 0.01;


  group.add(photo, frameMesh);

  let frameTex = null, photoTex = null;

  function layout() {
  if (!frameTex || !photoTex) return;
  const h = def.hole;
  const aspect = frameTex.image.width / frameTex.image.height;
  const MAX_W = FRAME_HEIGHT * 1.3;          // widest any frame may be
  let fh = FRAME_HEIGHT, fw = fh * aspect;
  if (fw > MAX_W) { fw = MAX_W; fh = fw / aspect; }   // wide frames get shorter

  frameMesh.scale.set(fw, fh, 1);

  let frameMap = frameTex;
  try {
    const img = frameTex.image;
    const c = document.createElement("canvas");
    const sc = Math.min(1, 1024 / Math.max(img.width, img.height));
    c.width = Math.round(img.width * sc);
    c.height = Math.round(img.height * sc);
    const g = c.getContext("2d");
    g.drawImage(img, 0, 0, c.width, c.height);
    const x0 = Math.floor(c.width * h.l), y0 = Math.floor(c.height * h.t);
    const w0 = Math.floor(c.width * (1 - h.l - h.r)), h0 = Math.floor(c.height * (1 - h.t - h.b));
    const d = g.getImageData(x0, y0, w0, h0);

 const prot = (typeof PROTECT !== "undefined" && PROTECT[index + 1]) || [];
for (let i = 0; i < d.data.length; i += 4) {
  const px = (i / 4) % w0;
  const py = Math.floor(i / 4 / w0);
  const ax = (x0 + px) / c.width;
  const ay = (y0 + py) / c.height;
  let skip = false;
  for (let k = 0; k < prot.length; k++) {
    const q = prot[k];
    if (ax >= q.x && ax <= q.x + q.w && ay >= q.y && ay <= q.y + q.h) { skip = true; break; }
  }
  if (skip) continue;
  if (d.data[i] < 40 && d.data[i + 1] < 40 && d.data[i + 2] < 40) d.data[i + 3] = 0;
}

    g.putImageData(d, x0, y0);
    frameMap = new THREE.CanvasTexture(c);
    frameMap.encoding = THREE.sRGBEncoding;
  } catch (e) { console.log("frame clear failed:", e); }

  frameMesh.material.map = frameMap;
  frameMesh.material.needsUpdate = true;

  // the photo window (the hole)
  const winW = fw * (1 - h.l - h.r);
  const winH = fh * (1 - h.t - h.b);
  photo.scale.set(winW, winH, 1);
  photo.position.set(fw * (h.l - h.r) / 2, fh * (h.b - h.t) / 2, 0);

  // fill the window without stretching (crops the extra)
  const imgA = photoTex.image.width / photoTex.image.height;
  const winA = winW / winH;
  const tex = photoTex.clone();
  tex.needsUpdate = true;
  tex.encoding = THREE.sRGBEncoding;

  const adj = PHOTO_ADJUST[index + 1] || {};
  const zoom = adj.zoom || 1;
  const fx = adj.x === undefined ? 0.5 : adj.x;
  const fy = adj.y === undefined ? 0.5 : adj.y;
  let rx = 1, ry = 1;
  if (imgA > winA) rx = winA / imgA; else ry = imgA / winA;
  rx /= zoom; ry /= zoom;
  tex.repeat.set(rx, ry);
  tex.offset.set((1 - rx) * fx, (1 - ry) * (1 - fy));

  photo.material.map = tex;
  photo.material.color.set(0xffffff);
  photo.material.needsUpdate = true;
  group.userData.wide = aspect > 1 ? aspect : 1;
  group.visible = true;
  frameReady();
}
  loadTex(def.src, function (t) { frameTex = t; layout(); }, function () {
    // frame file missing: use a plain white one
    const c = document.createElement("canvas"); c.width = c.height = 4;
    const g = c.getContext("2d"); g.fillStyle = "#f2f2f2"; g.fillRect(0, 0, 4, 4);
    frameTex = new THREE.CanvasTexture(c); frameTex.image = { width: 4, height: 5 };
    layout();
  });

  loadTex(src, function (t) { photoTex = t; layout(); }, function () {
    photo.userData.src = "";
    photoTex = placeholderTexture(index + 1);
    layout();
  });

  // position on a sphere (unchanged)
  const n = PHOTOS.length;
  const y = (1 - 2 * (index + 0.5) / n) * 0.85;
  const r = Math.sqrt(1 - y * y);
  const theta = index * 2.399963;
  const radius = WORLD_RADIUS + (Math.random() - 0.5) * DEPTH_SPREAD;
  group.position.set(Math.cos(theta) * r * radius, y * radius, Math.sin(theta) * r * radius);

  group.lookAt(0, 0, 0);
  group.rotateZ((Math.random() - 0.5) * 0.35);

  group.userData.base = group.position.clone();
  group.userData.phase = Math.random() * 6.28;

  scene.add(group);
  frames.push(group);
  clickable.push(photo);
}

PHOTOS.forEach(function (src, i) { makeFrame(i, src); });

// ---------- look around by dragging ----------
let yaw = 0, pitch = 0, velYaw = 0, velPitch = 0;
let dragging = false, lastX = 0, lastY = 0, downX = 0, downY = 0, downT = 0;
const SENS = 0.005;

canvas.addEventListener("pointerdown", function (e) {
  dragging = true;
  lastX = downX = e.clientX;
  lastY = downY = e.clientY;
  downT = performance.now();
  velYaw = velPitch = 0;
  canvas.setPointerCapture(e.pointerId);
});

canvas.addEventListener("pointermove", function (e) {
  if (!dragging) return;
  const dx = e.clientX - lastX, dy = e.clientY - lastY;
  lastX = e.clientX; lastY = e.clientY;
  velYaw = dx * SENS;
  velPitch = dy * SENS;
  yaw += velYaw;
  pitch += velPitch;
});

canvas.addEventListener("pointerup", function (e) {
  dragging = false;
  const moved = Math.abs(e.clientX - downX) + Math.abs(e.clientY - downY);
  if (moved < 8 && performance.now() - downT < 400) tap(e.clientX, e.clientY);
});
canvas.addEventListener("pointercancel", function () { dragging = false; });

// ---------- tap a frame to open it ----------
const raycaster = new THREE.Raycaster();
const viewer = document.getElementById("viewer");
const viewerImg = document.getElementById("viewerImg");

function tap(cx, cy) {
  const rect = canvas.getBoundingClientRect();
  const ndc = new THREE.Vector2(
    ((cx - rect.left) / rect.width) * 2 - 1,
    -((cy - rect.top) / rect.height) * 2 + 1
  );
  raycaster.setFromCamera(ndc, camera);
  const hit = raycaster.intersectObjects(clickable)[0];
  if (hit && hit.object.userData.src) {
    viewerImg.src = hit.object.userData.src;
    viewer.classList.add("open");
  }
}
viewer.addEventListener("click", function () { viewer.classList.remove("open"); });

// ---------- animate ----------
const camDir = new THREE.Vector3();
const tmp = new THREE.Vector3();

function animate(time) {
  requestAnimationFrame(animate);
  const t = time * 0.001;

  if (!dragging) {
    yaw += velYaw;
    pitch += velPitch;
    velYaw *= 0.95;
    velPitch *= 0.95;
    if (Math.abs(velYaw) < 0.0002) yaw += AUTO_SPIN;
  }
  pitch = Math.max(-1.2, Math.min(1.2, pitch));
  camera.rotation.set(pitch, yaw, 0);
  camera.getWorldDirection(camDir);          // where you are looking

  for (const f of frames) {
    const u = f.userData, b = u.base;
    if (u.k === undefined) { u.k = 1; u.s = 1; }

    // angle between your view direction and this frame
    tmp.copy(b).normalize();
    const angle = Math.acos(Math.max(-1, Math.min(1, tmp.dot(camDir))));

    // 1 when the frame is dead centre, 0 when it is outside the zone
    let focus = Math.max(0, 1 - angle / FOCUS_ANGLE);
    focus = focus * focus * (3 - 2 * focus);

    // 1 for frames in a ring just around the centre one (they move back)
    const ring = Math.exp(-Math.pow((angle - FOCUS_ANGLE * 1.4) / (FOCUS_ANGLE * 0.6), 2));

    const targetK = 1 - focus * FOCUS_PULL + ring * BACK_PUSH;   // distance factor
    const targetS = 1 + focus * (FOCUS_SCALE - 1) / Math.max(1, u.wide || 1);              // size factor

    // ease toward the target so it glides instead of snapping
    u.k += (targetK - u.k) * 0.08;
    u.s += (targetS - u.s) * 0.08;

    f.position.set(
      b.x * u.k,
      b.y * u.k + Math.sin(t * 0.6 + u.phase) * 0.25,
      b.z * u.k
    );
    f.scale.setScalar(u.s);
  }

  renderer.render(scene, camera);
}
requestAnimationFrame(animate);

;