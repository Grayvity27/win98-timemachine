/* ===== 🏹 활쏘기 (양궁) v4.6 — 오락실 픽셀아트 리뉴얼 =====
   공식 컨셉 아트(public/archery/board.webp, 1504×840)를 실제 게임 화면으로 사용합니다.
   - 왼쪽 점수판: 1/2/3 세트 합계 + TOT, 아래 상자 3개는 세트별 미니 과녁 탄착점
   - 아래 바: 빗금 장력 게이지(살짝 당기면 채워짐), Trial·Time·Score·Tournament Record 실시간 표시
   - 신호등: 초록 = 조준 가능(깜빡임), 주황 = 당기는 중 / 바람이 셀 때 점등
   - 과녁은 아트 픽셀 기준 중심 (771.5, 211) · 반지름 152 → 10등분 링과 판정 100% 일치
   - v4.6: 조준 흔들림 각속도를 v3.11의 약 0.34배로 늦추고, 버틸 수 있는 시간을 8초로 늘림
   - 점수 음성 안내: 여성 목소리 Aoede (/sfx/archery/score-10.mp3 … score-1.mp3, score-miss.mp3)
   - 화살 10발(세트 3·3·4) · 최고 기록(localStorage) */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const win = $("archeryWindow");
  if (!win) return;
  const stage = $("archStage");
  const canvas = $("archCanvas");
  const ctx = canvas.getContext("2d");
  const taskBtn = $("taskArcheryBtn");
  const BEST_KEY = "win98_archery_best_v1";
  const TOTAL_ARROWS = 10;
  const SET_SIZE = [3, 3, 4];
  const FONT = "Tahoma, 'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif";

  /* ---- tuning: 느리고 묵직한 조준 (v4.6) ----
     흔들림 각속도 = v3.11 값의 0.34배 (1.32→0.45, 2.38→0.81, 3.72→1.26 / 1.12→0.38, 2.78→0.945, 4.28→1.455) */
  const DRAW_TIME = 1.35;   /* 최대 장력까지 당기는 시간(초) */
  const HOLD_LIMIT = 8.0;   /* 최대 장력 유지 한도(초) — 여유롭게 8초, 넘으면 자동 발사 */
  const STRAIN_RATE = 0.05; /* 최대 장력 이후 버틸수록 떨림이 커지는 속도 (천천히) */
  const STRAIN_MAX = 1.25;
  const STRAIN_RED = 5.5;   /* 조준링이 빨갛게 달아오르는 버팀 시간(초) */
  const AIM_TAU = 0.085;    /* 손가락 끌기 추적 시정수(초) — 클수록 묵직하게 따라옴 */
  const WIND_CURVE = 1.5;
  const SWAY_X = [[1.10, 0.45, 0.5], [0.55, 0.81, 1.9], [0.28, 1.26, 0.2]];
  const SWAY_Y = [[1.00, 0.38, 1.2], [0.50, 0.945, 0.4], [0.26, 1.455, 1.4]];

  /* ---- board artwork coordinates (board.webp: 1504×840) ---- */
  const BOARD = { W: 1504, H: 840 };
  const SCENE = { x: 450, y: 0, w: 1054, h: 663 };
  const TGT = { x: 771.5, y: 211, R: 152 };   /* scene-local target centre + face radius (px) */
  const LIGHT_G = { x: 766, y: 604 };          /* scene-local bulb centres */
  const LIGHT_A = { x: 854, y: 604 };
  const BOW_PT = { x: 250, y: 470 };           /* scene-local arrow release point (archer's bow) */
  const BEZEL_TILE = { x: 580, y: 722, w: 64, h: 64 };

  /* wide-layout board-space UI anchors */
  const WIDE = {
    rowsY: [60, 104, 147], rowsX: 52, rowValX: 106,
    tot: { cx: 209.5, labelY: 100, lineY: 121, lineX0: 175, lineX1: 245, valY: 147 },
    miniCrop: { sx: 265, sy: 33, sw: 141, sh: 141 },
    rounds: [ { x: 30, y: 194, w: 384, h: 126 }, { x: 30, y: 346, w: 384, h: 122 }, { x: 30, y: 492, w: 384, h: 138 } ],
    bar1: { x: 438, y: 677, w: 302, h: 34 },
    bar2: { x: 1192, y: 677, w: 285, h: 34 },
    time: { x: 1332, y: 745 }, score: { x: 1332, y: 790 },
    trial: { x: 848, y: 779 }, record: { x: 552, y: 800 },
    logoIcon: { sx: 20, sy: 675, sw: 134, sh: 93 },
    archeryText: { sx: 178, sy: 676, sw: 234, sh: 38 }
  };

  const IMG = new Image();
  let imgReady = false;

  const A = {
    open: false, running: false, raf: 0, imgReady: false,
    w: 0, h: 0, dpr: 1, layout: null, pattern: null,
    t0: performance.now() / 1000,
    phase: "idle", /* idle | aim | flight | wait | done */
    drawing: false, drawStart: 0, power: 0,
    aim: { x: 0, y: 0 }, aimTarget: { x: 0, y: 0 }, /* R 단위(과녁 중심 기준) */
    drag: null, pointerId: null, needAimReset: true, lastNow: 0,
    wind: 0,
    arrowsLeft: TOTAL_ARROWS, score: 0, best: 0, bestBefore: 0,
    shots: [], shotLog: [], holes: [], popups: [], flash: null, flight: null,
    shotStart: 0, shotTime: 0,
    timers: [], lastVoice: null, lastShot: null
  };
  window.Archery = window.Archery || {};
  window.Archery._state = () => A;

  function later(fn, ms) {
    const t = setTimeout(() => { A.timers = A.timers.filter((x) => x !== t); fn(); }, ms);
    A.timers.push(t);
    return t;
  }
  function clearLater() { A.timers.forEach((t) => clearTimeout(t)); A.timers = []; }

  /* ================= announcer voices (여성 Aoede) ================= */
  const VOICE_KEYS = ["10", "9", "8", "7", "6", "5", "4", "3", "2", "1", "miss"];
  const voiceClips = {};
  let voicesUnlocked = false;
  function initVoices() {
    VOICE_KEYS.forEach((k) => {
      try {
        const a = new Audio("/sfx/archery/score-" + k + ".mp3");
        a.preload = "auto";
        a.setAttribute("playsinline", "");
        a.load();
        voiceClips[k] = a;
      } catch {}
    });
  }
  function unlockVoices() {
    if (voicesUnlocked) return;
    voicesUnlocked = true;
    VOICE_KEYS.forEach((k) => {
      const a = voiceClips[k];
      if (!a) return;
      try {
        a.muted = true;
        const p = a.play();
        const done = () => { try { a.pause(); a.currentTime = 0; } catch {} a.muted = false; };
        if (p && p.then) p.then(done).catch(() => { a.muted = false; });
        else done();
      } catch { try { a.muted = false; } catch {} }
    });
  }
  function playVoice(score) {
    if (typeof window.isSfxOn === "function" && !window.isSfxOn()) return;
    const key = score >= 10 ? "10" : score > 0 ? String(score) : "miss";
    const a = voiceClips[key];
    A.lastVoice = { key, src: "/sfx/archery/score-" + key + ".mp3", t: performance.now() };
    if (!a) return;
    try {
      a.pause();
      a.currentTime = 0;
      a.muted = false;
      a.volume = 1;
      const p = a.play();
      if (p && p.catch) p.catch(() => {});
    } catch {}
  }
  initVoices();
  document.addEventListener("pointerdown", unlockVoices, { capture: true, passive: true });
  window.addEventListener("touchstart", unlockVoices, { capture: true, passive: true });

  /* ================= assets ================= */
  IMG.onload = () => {
    imgReady = true; A.imgReady = true;
    if (A.open) { resize(); }
  };
  IMG.onerror = () => { imgReady = false; A.imgReady = false; };
  IMG.src = "/archery/board.webp";

  function getBezelPattern() {
    if (A.pattern) return A.pattern;
    if (!imgReady) return null;
    try {
      const t = document.createElement("canvas");
      t.width = 36; t.height = 36;
      const tc = t.getContext("2d");
      tc.imageSmoothingEnabled = true;
      tc.drawImage(IMG, BEZEL_TILE.x, BEZEL_TILE.y, BEZEL_TILE.w, BEZEL_TILE.h, 0, 0, 36, 36);
      A.pattern = ctx.createPattern(t, "repeat");
    } catch { A.pattern = null; }
    return A.pattern;
  }

  /* ================= layout ================= */
  function targetOf(scene) {
    const k = scene.sc;
    return { x: scene.x + TGT.x * k, y: scene.y + TGT.y * k, R: TGT.R * k };
  }
  function buildLayout(Wc) {
    if (Wc >= 560) {
      const s = Wc / BOARD.W;
      const Hc = Math.ceil(BOARD.H * s);
      const scene = { x: SCENE.x * s, y: SCENE.y * s, w: SCENE.w * s, h: SCENE.h * s, sc: s };
      return { mode: "wide", Wc, Hc, s, sc: s, scene, tgt: targetOf(scene) };
    }
    const sc = Wc / SCENE.w;
    const sceneH = SCENE.h * sc;
    const scene = { x: 0, y: 0, w: Wc, h: sceneH, sc };
    const m = 6, gap = 6;
    let y = sceneH + 5;
    const summary = { x: m, y, w: Wc - 2 * m, h: 66 };
    y = summary.y + summary.h + 6;
    const bw = (Wc - 2 * m - 2 * gap) / 3, bh = 86;
    const rounds = [0, 1, 2].map((i) => ({ x: m + i * (bw + gap), y, w: bw, h: bh }));
    y += bh + 6;
    const consoleR = { x: 0, y, w: Wc, h: 72 };
    const Hc = Math.ceil(y + consoleR.h + 4);
    return { mode: "narrow", Wc, Hc, sc, scene, tgt: targetOf(scene), summary, rounds, consoleR, gap, m };
  }
  function resize() {
    if (!A.open) return;
    const r = stage.getBoundingClientRect();
    if (r.width < 10) return;
    const Wc = Math.round(r.width);
    const L = buildLayout(Wc);
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    if (A.w === Wc && A.h === L.Hc && A.dpr === dpr && A.layout) {
      clampAim();
      return;
    }
    A.w = Wc; A.h = L.Hc; A.dpr = dpr; A.layout = L;
    canvas.width = Math.round(Wc * dpr);
    canvas.height = Math.round(L.Hc * dpr);
    canvas.style.height = L.Hc + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (A.needAimReset) { A.needAimReset = false; resetAim(); }
    else clampAim();
  }

  /* ================= helpers ================= */
  function loadBest() {
    try { const v = parseInt(localStorage.getItem(BEST_KEY) || "0", 10); A.best = Number.isFinite(v) ? v : 0; } catch { A.best = 0; }
  }
  function saveBest() { try { localStorage.setItem(BEST_KEY, String(A.best)); } catch {} }
  function easeOutCubic(x) { return 1 - Math.pow(1 - x, 3); }
  function rr(x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }
  function setOfShot(idx) { return idx < 3 ? 0 : idx < 6 ? 1 : 2; }
  function setRange(i) { return i === 0 ? [0, 3] : i === 1 ? [3, 6] : [6, 10]; }
  function shotsOfSet(i) { const rg = setRange(i); return A.shots.slice(rg[0], rg[1]); }
  function setSum(i) { return shotsOfSet(i).reduce((s, x) => s + x.score, 0); }
  function trialNo() { return Math.min(TOTAL_ARROWS, TOTAL_ARROWS - A.arrowsLeft + 1); }
  function fmtTime(sec) {
    const s = Math.max(0, sec);
    const whole = Math.floor(s);
    const cs = Math.min(99, Math.floor((s - whole) * 100));
    return "0:" + String(whole).padStart(2, "0") + "." + String(cs).padStart(2, "0") + "s";
  }
  function shotElapsed(now) {
    if (A.phase === "aim" || A.phase === "flight" || A.phase === "idle") return Math.max(0, now - A.shotStart);
    return A.shotTime;
  }
  function badgeFor(score, x10) {
    if (score >= 10) return { text: x10 ? "X-TEN! +10" : "TEN! +10", voice: "10" };
    if (score > 0) {
      const w = ["", "ONE", "TWO", "THREE", "FOUR", "FIVE", "SIX", "SEVEN", "EIGHT", "NINE"][score];
      return { text: w + "! +" + score, voice: String(score) };
    }
    return { text: "MISS! +0", voice: "miss" };
  }

  /* ================= aiming: R-unit coords ================= */
  function resetAim() {
    const side = Math.random() < 0.5 ? -1 : 1;
    A.aim.x = A.aimTarget.x = side * (0.78 + Math.random() * 0.28);
    A.aim.y = A.aimTarget.y = 0.72 + Math.random() * 0.32;
    A.drag = null;
    A.pointerId = null;
    clampAim();
  }
  function clampPoint(p) {
    const L = A.layout;
    if (!L) return;
    const lim = 1.62;
    const t = L.tgt, sc = L.scene;
    const minX = Math.max(-lim, (sc.x + 10 - t.x) / t.R);
    const maxX = Math.min(lim, (sc.x + sc.w - 10 - t.x) / t.R);
    const minY = Math.max(-lim, (sc.y + 10 - t.y) / t.R);
    const maxY = Math.min(lim, (sc.y + sc.h - 10 - t.y) / t.R);
    p.x = Math.max(minX, Math.min(maxX, p.x));
    p.y = Math.max(minY, Math.min(maxY, p.y));
  }
  function clampAim() { clampPoint(A.aimTarget); clampPoint(A.aim); }

  /* 시위 장력(power)에 따른 느린 손 떨림 + 바람 밀림 (단위: R) */
  function swayAt(now, power) {
    if (!(power > 0)) return { x: 0, y: 0 };
    const t = now - A.t0;
    const over = A.drawing ? Math.max(0, now - A.drawStart - DRAW_TIME) : 0;
    const strain = 1 + Math.min(STRAIN_MAX, over * STRAIN_RATE);
    const amp = (0.010 + power * 0.055) * strain;
    let x = 0, y = 0;
    for (const [w, f, ph] of SWAY_X) x += w * Math.sin(t * f + ph);
    for (const [w, f, ph] of SWAY_Y) y += w * Math.sin(t * f + ph);
    x *= amp; y *= amp;
    const wx = A.wind * 0.15 * (0.32 + 0.68 * Math.pow(power, WIND_CURVE));
    return { x: x + wx, y };
  }
  function reticleOffset(now, powerOverride) {
    const power = powerOverride !== undefined ? powerOverride : (A.drawing ? A.power : 0);
    const sw = swayAt(now, power);
    return { x: A.aim.x + sw.x, y: A.aim.y + sw.y }; /* R 단위 */
  }
  function reticlePos(now, powerOverride) {
    const L = A.layout;
    if (!L) return { x: 0, y: 0 };
    const o = reticleOffset(now, powerOverride);
    return { x: L.tgt.x + o.x * L.tgt.R, y: L.tgt.y + o.y * L.tgt.R };
  }

  /* ================= game control ================= */
  function newWind() {
    let w = (Math.random() * 1.7 - 0.85);
    if (Math.abs(w) < 0.12) w = (w < 0 ? -1 : 1) * (0.18 + Math.random() * 0.2);
    A.wind = w;
  }
  function hideSheet() { const s = $("archSheet"); if (s) s.classList.remove("open"); }
  function showSheet(html) {
    const s = $("archSheet"), box = $("archSheetBox");
    if (!s || !box) return;
    box.innerHTML = html;
    s.classList.add("open");
  }
  function setStatus(t) { const el = $("archStatus"); if (el) el.textContent = t; }

  function newGame() {
    clearLater();
    A.arrowsLeft = TOTAL_ARROWS;
    A.score = 0;
    A.shots = [];
    A.shotLog = [];
    A.holes = [];
    A.popups = [];
    A.flash = null;
    A.flight = null;
    A.lastShot = null;
    A.drawing = false;
    A.power = 0;
    A.bestBefore = A.best;
    A.needAimReset = true;
    A.shotStart = performance.now() / 1000;
    A.shotTime = 0;
    resetAim();
    newWind();
    A.phase = "aim";
    hideSheet();
    updateHud();
    setStatus("꾹 누른 채 손가락으로 끌어 조준선을 과녁에 — 힘이 찬 순간 놓으세요!");
  }

  function updateHud() {
    const set = (id, t) => { const e = $(id); if (e) e.textContent = t; };
    set("archArrowHud", `🏹 화살 ${A.arrowsLeft}/${TOTAL_ARROWS}`);
    set("archScoreHud", `점수 ${A.score}`);
    set("archBestHud", `최고 ${A.best}`);
    const wEl = $("archWindHud");
    if (wEl) {
      const dir = A.wind >= 0 ? "→" : "←";
      const ms = (Math.abs(A.wind) * 5.5).toFixed(1);
      wEl.textContent = `🌬 바람 ${dir} ${ms} m/s`;
      wEl.classList.toggle("wind-right", A.wind >= 0);
      wEl.classList.toggle("wind-left", A.wind < 0);
    }
  }

  /* ================= input ================= */
  function inScene(e) {
    const L = A.layout;
    if (!L) return false;
    const r = canvas.getBoundingClientRect();
    const k = A.w / Math.max(1, r.width);
    const x = (e.clientX - r.left) * k;
    const y = (e.clientY - r.top) * k;
    const sc = L.scene;
    return x >= sc.x && x <= sc.x + sc.w && y >= sc.y && y <= sc.y + sc.h;
  }
  function onDown(e) {
    unlockVoices();
    if (A.phase !== "aim" || A.drawing || window.__win98Pinching) return;
    if (!inScene(e)) return;
    e.preventDefault();
    A.drawing = true;
    A.drawStart = performance.now() / 1000;
    A.shotStart = A.drawStart;
    A.power = 0;
    A.pointerId = e.pointerId;
    A.aimTarget.x = A.aim.x; A.aimTarget.y = A.aim.y;
    A.drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, ax0: A.aim.x, ay0: A.aim.y };
    try { canvas.setPointerCapture(e.pointerId); } catch {}
    setStatus("활을 당기는 중 — 손가락으로 조준선을 과녁 한가운데에 붙여 잡으세요!");
  }
  function onMove(e) {
    if (!A.drawing || !A.drag || e.pointerId !== A.drag.id) return;
    if (window.__win98Pinching) return;
    e.preventDefault();
    const L = A.layout;
    if (!L) return;
    const r = canvas.getBoundingClientRect();
    const k = A.w / Math.max(1, r.width);
    const px = (e.clientX - A.drag.sx) * k;
    const py = (e.clientY - A.drag.sy) * k;
    A.aimTarget.x = A.drag.ax0 + px / L.tgt.R;
    A.aimTarget.y = A.drag.ay0 + py / L.tgt.R;
    clampAim();
  }
  function cancelDraw() {
    if (!A.drawing) return;
    A.drawing = false;
    A.power = 0;
    A.drag = null;
    A.pointerId = null;
    setStatus("꾹 누른 채 손가락으로 끌어 조준선을 과녁에 — 힘이 찬 순간 놓으세요!");
  }
  function onUp(e) {
    if (!A.drawing) return;
    if (A.pointerId !== null && e.pointerId !== undefined && e.pointerId !== A.pointerId) return;
    e.preventDefault();
    release();
  }

  function release() {
    if (!A.drawing) return;
    A.drawing = false;
    A.drag = null;
    A.pointerId = null;
    const L = A.layout;
    if (!L) return;
    const now = performance.now() / 1000;
    A.shotTime = Math.max(0, now - A.shotStart);
    const power = Math.max(0, Math.min(1, (now - A.drawStart) / DRAW_TIME));
    const off = reticleOffset(now, power); /* R 단위 */
    let ox = off.x, oy = off.y, score = 10, label = "", frac = 0, short = false, x10 = false;
    if (power < 0.5) {
      short = true;
      ox = ox * 0.5; oy = Math.min(1.25, oy * 0.5 + 0.78);
      score = 0; frac = 9; label = "힘이 부족!";
    } else {
      frac = Math.hypot(ox, oy);
      if (frac <= 0.0333) { score = 10; x10 = true; label = "X10!"; }
      else if (frac <= 0.10) { score = 10; label = "10점!"; }
      else if (frac <= 1) { score = 11 - Math.ceil(frac * 10); label = score + "점"; }
      else { score = 0; label = "빗나감!"; }
    }
    const hitX = L.tgt.x + ox * L.tgt.R;
    const hitY = L.tgt.y + oy * L.tgt.R;
    const bowX = L.scene.x + BOW_PT.x * L.scene.sc;
    const bowY = L.scene.y + BOW_PT.y * L.scene.sc;
    A.flight = {
      x0: bowX, y0: bowY, x1: hitX, y1: hitY,
      t0: now, dur: 0.44,
      score, label, frac, short, x10,
      ox, oy,
      hole: { x: ox, y: oy, score, label, x10, fresh: now }
    };
    A.phase = "flight";
    A.power = 0;
    setStatus(short ? "힘이 부족했습니다 — 더 오래 당겨 보세요!" : x10 ? "🏹 완벽한 한가운데!" : "화살이 날아갑니다...");
  }

  function land() {
    const f = A.flight;
    if (!f) return;
    A.flight = null;
    const now = performance.now() / 1000;
    const idx = A.shots.length;
    const shot = { score: f.score, label: f.label, x: f.ox, y: f.oy, frac: f.frac, x10: f.x10, short: f.short, set: setOfShot(idx) };
    A.shots.push(shot);
    A.holes.push(Object.assign({ fresh: now }, shot));
    A.shotLog.push(f.label);
    A.score += f.score;
    A.arrowsLeft = Math.max(0, A.arrowsLeft - 1);
    A.lastShot = shot;
    const badge = badgeFor(f.score, f.x10);
    A.flash = f.score >= 10 ? { x: f.ox, y: f.oy, t0: now, big: f.x10 } : null;
    A.popups.push({ text: badge.text, x: f.ox, y: f.oy, t0: now, score: f.score, x10: f.x10 });
    playVoice(f.score);
    updateHud();
    if (A.arrowsLeft > 0) {
      A.phase = "wait";
      later(() => { if (A.phase !== "wait") return; nextArrow(); }, 900);
    } else {
      A.phase = "done";
      later(showResult, 1150);
    }
  }
  function nextArrow() {
    newWind();
    A.phase = "aim";
    A.drawing = false;
    A.power = 0;
    A.needAimReset = true;
    resetAim();
    A.shotStart = performance.now() / 1000;
    A.shotTime = 0;
    updateHud();
    setStatus("꾹 누른 채 손가락으로 끌어 조준선을 과녁에 — 힘이 찬 순간 놓으세요!");
  }
  function showResult() {
    const total = A.score;
    const prevBest = A.best;
    const isNew = total > prevBest;
    if (isNew) { A.best = total; saveBest(); }
    updateHud();
    const counts = {};
    A.shotLog.forEach((l) => { counts[l] = (counts[l] || 0) + 1; });
    const order = ["X10!", "10점!", "9점", "8점", "7점", "6점", "5점", "4점", "3점", "2점", "1점", "빗나감!", "힘이 부족!"];
    const breakdown = order.filter((k) => counts[k]).map((k) => `<span>${k} ×${counts[k]}</span>`).join("");
    showSheet(`<div class="arch-sheet-title">🏹 사격 종료!</div>
      <div class="arch-result-score">총점 <b>${total}</b>점 <small>/ 100점</small></div>
      <div class="arch-result-breakdown">${breakdown || "<span>기록 없음</span>"}</div>
      <div class="arch-result-best">${isNew ? "🎉 신기록! 최고 기록 " + total + "점" : "최고 기록 " + A.best + "점"}</div>
      <div class="arch-sheet-btns"><button type="button" class="win-btn arch-again-btn" id="archAgainBtn">🔄 다시 도전</button></div>`);
    const again = $("archAgainBtn");
    if (again) again.onclick = () => newGame();
    setStatus(`사격 종료! ${total}점 / 100점 — 최고 기록 ${A.best}점`);
  }

  /* ================= drawing helpers ================= */
  function text(str, x, y, size, color, align, outline, weight) {
    ctx.font = `${weight || 800} ${size}px ${FONT}`;
    ctx.textAlign = align || "left";
    ctx.textBaseline = "middle";
    if (outline) {
      ctx.lineJoin = "round";
      ctx.lineWidth = Math.max(2, size * 0.22);
      ctx.strokeStyle = outline;
      ctx.strokeText(str, x, y);
    }
    ctx.fillStyle = color;
    ctx.fillText(str, x, y);
  }

  function drawMeter(b, frac, style) {
    const x = b.x, y = b.y, w = b.w, h = b.h;
    ctx.save();
    /* recess */
    rr(x, y, w, h, Math.min(5, h * 0.2));
    ctx.fillStyle = "rgba(4,36,20,0.86)";
    ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,0.55)";
    ctx.lineWidth = 2;
    ctx.stroke();
    const f = Math.max(0, Math.min(1, frac));
    if (f > 0.004) {
      const pad = 3;
      const fw = Math.max(4, (w - pad * 2) * f);
      const g = ctx.createLinearGradient(0, y, 0, y + h);
      if (style === "tension") {
        if (f < 0.5) { g.addColorStop(0, "#ffd27a"); g.addColorStop(0.5, "#ffb02e"); g.addColorStop(1, "#ff7a1a"); }
        else if (f < 0.999) { g.addColorStop(0, "#eaff8a"); g.addColorStop(0.5, "#b6f04a"); g.addColorStop(1, "#64c828"); }
        else { g.addColorStop(0, "#f4ffb0"); g.addColorStop(0.5, "#c8ff5a"); g.addColorStop(1, "#7dff3a"); }
      } else {
        if (f > 0.5) { g.addColorStop(0, "#bfefff"); g.addColorStop(0.5, "#5cc8ff"); g.addColorStop(1, "#2a8fe0"); }
        else if (f > 0.22) { g.addColorStop(0, "#ffe08a"); g.addColorStop(0.5, "#ffbe2e"); g.addColorStop(1, "#f08e10"); }
        else { g.addColorStop(0, "#ffb09a"); g.addColorStop(0.5, "#ff6a45"); g.addColorStop(1, "#e03a1a"); }
      }
      rr(x + pad, y + pad, fw, h - pad * 2, Math.min(3, h * 0.14));
      ctx.fillStyle = g;
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.34)";
      ctx.fillRect(x + pad + 1, y + pad + 1, Math.max(0, fw - 2), Math.max(1, (h - pad * 2) * 0.32));
      if (style === "tension" && f >= 0.999) {
        ctx.strokeStyle = "rgba(220,255,140,0.9)";
        ctx.lineWidth = 3;
        rr(x - 1, y - 1, w + 2, h + 2, 6);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawMiniTarget(cx, cy, r, shots, dotScale) {
    const rings = [[1, "#f4f1e6"], [0.8, "#17171e"], [0.6, "#2f5fd0"], [0.4, "#e03b34"], [0.2, "#ffd91a"]];
    ctx.save();
    for (const [f, c] of rings) {
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.arc(cx, cy, r * f, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = "rgba(0,0,0,0.55)"; ctx.lineWidth = Math.max(1, r * 0.03);
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "rgba(0,0,0,0.22)"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.5, 0, Math.PI * 2); ctx.stroke();
    for (const s of shots) {
      let dx = s.x, dy = s.y;
      const d = Math.hypot(dx, dy);
      if (d > 0.94) { dx = dx / d * 0.94; dy = dy / d * 0.94; }
      const px = cx + dx * r, py = cy + dy * r;
      const dr = Math.max(2, r * (dotScale || 0.13));
      ctx.beginPath(); ctx.arc(px, py, dr, 0, Math.PI * 2);
      ctx.fillStyle = s.score >= 10 ? "#fff6b0" : s.score > 0 ? "#ffffff" : "#c9ccd6";
      ctx.fill();
      ctx.lineWidth = Math.max(1.2, dr * 0.45); ctx.strokeStyle = "#111"; ctx.stroke();
    }
    ctx.restore();
  }

  function shotShort(s) {
    if (s.x10) return "X";
    if (s.score > 0) return String(s.score);
    return "0";
  }

  /* ================= wide layout (whole arcade board) ================= */
  function drawRoundWide(rect, i) {
    const shots = shotsOfSet(i);
    const cy = rect.y + rect.h / 2;
    const r = Math.min(56, rect.h * 0.40);
    drawMiniTarget(rect.x + 16 + r, cy, r, shots, 0.11);
    const tx = rect.x + 16 + r * 2 + 16;
    text("ROUND " + (i + 1), tx, rect.y + 30, 24, "#161b36", "left");
    const sum = shots.length ? String(setSum(i)) : "-";
    text(sum, rect.x + rect.w - 14, rect.y + 30, 28, "#161b36", "right");
    if (shots.length) {
      const vals = shots.map(shotShort).join("  ");
      text(vals, tx, cy + 14, 28, "#11131c", "left");
      text(shots.length + "/" + (setRange(i)[1] - setRange(i)[0]) + "발", rect.x + rect.w - 14, cy + 16, 20, "#3a3f55", "right", null, 700);
    } else {
      text("— — —", tx, cy + 14, 24, "#5a5d6e", "left", null, 500);
    }
  }
  function drawWide(now, L) {
    const s = L.s;
    ctx.save();
    ctx.scale(s, s);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(IMG, 0, 0, BOARD.W, BOARD.H);

    /* bottom-bar meters */
    drawMeter(WIDE.bar1, A.drawing ? A.power : 0, "tension");
    const grip = A.drawing ? Math.max(0, 1 - (now - A.drawStart) / HOLD_LIMIT) : 0;
    drawMeter(WIDE.bar2, grip, "grip");

    /* left scoreboard — summary box */
    for (let i = 0; i < 3; i++) {
      text((i + 1) + ":", WIDE.rowsX, WIDE.rowsY[i], 27, "#14141c", "left");
      const has = shotsOfSet(i).length > 0;
      text(has ? String(setSum(i)) : "-", WIDE.rowValX, WIDE.rowsY[i], 27, has ? "#14141c" : "#3c3c48", "left");
    }
    text("TOT", WIDE.tot.cx, WIDE.tot.labelY, 24, "#14141c", "center");
    ctx.strokeStyle = "#14141c"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(WIDE.tot.lineX0, WIDE.tot.lineY); ctx.lineTo(WIDE.tot.lineX1, WIDE.tot.lineY); ctx.stroke();
    text(String(A.score), WIDE.tot.cx, WIDE.tot.valY, 30, "#a11b14", "center");

    /* left scoreboard — round boxes */
    for (let i = 0; i < 3; i++) drawRoundWide(WIDE.rounds[i], i);

    /* bottom bar values */
    text(fmtTime(shotElapsed(now)), WIDE.time.x, WIDE.time.y, 30, "#111118", "center");
    text(String(A.score), WIDE.score.x, WIDE.score.y, 30, "#111118", "center");
    text(String(trialNo()), WIDE.trial.x, WIDE.trial.y, 33, "#ffe9a6", "center", "#0a2414");
    text(String(A.best), WIDE.record.x, WIDE.record.y, 30, "#ffe9a6", "left", "#0a2414");
    ctx.restore();
  }

  /* ================= narrow layout (mobile portrait) ================= */
  function drawSummaryNarrow(b) {
    ctx.save();
    /* frame (yellow) */
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    rr(b.x + 1.5, b.y + 2.5, b.w, b.h, 5); ctx.fill();
    ctx.fillStyle = "#ffd400";
    rr(b.x, b.y, b.w, b.h, 5); ctx.fill();
    ctx.strokeStyle = "#1a1608"; ctx.lineWidth = 1.5; ctx.stroke();
    /* gray inner */
    ctx.fillStyle = "#93929a";
    rr(b.x + 4, b.y + 4, b.w - 8, b.h - 8, 2); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.28)"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(b.x + 5, b.y + b.h - 5); ctx.lineTo(b.x + 5, b.y + 5); ctx.lineTo(b.x + b.w - 5, b.y + 5); ctx.stroke();
    ctx.strokeStyle = "rgba(0,0,0,0.30)";
    ctx.beginPath(); ctx.moveTo(b.x + b.w - 5, b.y + 5); ctx.lineTo(b.x + b.w - 5, b.y + b.h - 5); ctx.lineTo(b.x + 5, b.y + b.h - 5); ctx.stroke();

    /* rows 1/2/3 */
    for (let i = 0; i < 3; i++) {
      const y = b.y + 17 + i * 16.5;
      text((i + 1) + ":", b.x + 12, y, 12, "#14141c", "left");
      const has = shotsOfSet(i).length > 0;
      text(has ? String(setSum(i)) : "-", b.x + 34, y, 12, has ? "#14141c" : "#3c3c48", "left");
    }
    /* TOT */
    const tx = b.x + b.w * 0.5 - 22;
    text("TOT", tx, b.y + 16, 11.5, "#14141c", "center");
    ctx.strokeStyle = "#14141c"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(tx - 17, b.y + 23.5); ctx.lineTo(tx + 17, b.y + 23.5); ctx.stroke();
    text(String(A.score), tx, b.y + 42, 24, "#a11b14", "center");
    /* mini target icon (art crop) */
    const mc = WIDE.miniCrop;
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(IMG, mc.sx, mc.sy, mc.sw, mc.sh, b.x + b.w - 56, b.y + 7, 52, 52);
    ctx.restore();
  }

  function drawRoundNarrow(box, i) {
    const shots = shotsOfSet(i);
    ctx.save();
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    rr(box.x + 1.5, box.y + 2.5, box.w, box.h, 4); ctx.fill();
    ctx.fillStyle = "#93929a";
    rr(box.x, box.y, box.w, box.h, 4); ctx.fill();
    ctx.strokeStyle = "#0c2a18"; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,0.30)"; ctx.lineWidth = 1;
    rr(box.x + 2, box.y + 2, box.w - 4, box.h - 4, 3); ctx.stroke();

    text("ROUND " + (i + 1), box.x + 8, box.y + 14, 10, "#161b36", "left");
    text(shots.length ? String(setSum(i)) : "-", box.x + box.w - 8, box.y + 14, 12, "#161b36", "right");
    const r = 19;
    drawMiniTarget(box.x + 10 + r, box.y + 52, r, shots, 0.14);
    const vx = box.x + 10 + r * 2 + 8;
    if (shots.length) {
      const vals = shots.map(shotShort).join(" ");
      text(vals, vx, box.y + 44, shots.length >= 4 ? 10.5 : 12, "#11131c", "left");
      text("×" + shots.length, vx, box.y + 62, 10, "#3a3f55", "left", null, 700);
    } else {
      text("— — —", vx, box.y + 44, 11, "#5a5d6e", "left", null, 500);
    }
    ctx.restore();
  }

  function drawConsoleNarrow(now, L) {
    const c = L.consoleR;
    /* bezel texture already painted; logo icons from artwork */
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(IMG, WIDE.logoIcon.sx, WIDE.logoIcon.sy, WIDE.logoIcon.sw, WIDE.logoIcon.sh, 8, c.y + 6, 42, 29);
    ctx.drawImage(IMG, WIDE.archeryText.sx, WIDE.archeryText.sy, WIDE.archeryText.sw, WIDE.archeryText.sh, 55, c.y + 11, 92, 15);

    /* tension bar */
    drawMeter({ x: 152, y: c.y + 10, w: c.w - 152 - 10, h: 17 }, A.drawing ? A.power : 0, "tension");

    /* info row */
    const y = c.y + 50;
    const cx = [c.w * 0.13, c.w * 0.375, c.w * 0.635, c.w * 0.865];
    text("Trial " + trialNo(), cx[0], y, 12, "#ffe9a6", "center", "#0a2414");
    text("Time " + fmtTime(shotElapsed(now)), cx[1], y, 12, "#ffe9a6", "center", "#0a2414");
    text("Score " + A.score, cx[2], y, 12, "#ffe9a6", "center", "#0a2414");
    text("Best " + A.best, cx[3], y, 12, "#ffe9a6", "center", "#0a2414");
  }

  function drawNarrow(now, L) {
    /* scene */
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(IMG, SCENE.x, SCENE.y, SCENE.w, SCENE.h, L.scene.x, L.scene.y, L.scene.w, L.scene.h);
    /* bezel background for the panel area */
    const pat = getBezelPattern();
    if (pat) { ctx.fillStyle = pat; ctx.fillRect(0, L.scene.h, L.Wc, L.Hc - L.scene.h); }
    else { ctx.fillStyle = "#1a6b40"; ctx.fillRect(0, L.scene.h, L.Wc, L.Hc - L.scene.h); }
    ctx.fillStyle = "rgba(0,0,0,0.28)";
    ctx.fillRect(0, L.scene.h, L.Wc, 2);
    drawSummaryNarrow(L.summary);
    for (let i = 0; i < 3; i++) drawRoundNarrow(L.rounds[i], i);
    drawConsoleNarrow(now, L);
  }

  /* ================= scene overlays ================= */
  function lightStates(now) {
    const aimReady = A.phase === "aim" && !A.drawing;
    const drawing = A.drawing;
    const strongWind = Math.abs(A.wind) > 0.55 && A.phase === "aim";
    const g = aimReady ? 0.72 + 0.28 * (0.5 + 0.5 * Math.sin(now * 5.2)) : 0;
    let a = 0;
    if (drawing) a = 0.8 + 0.2 * Math.sin(now * 9);
    else if (strongWind) a = (A.phase === "aim") ? 0.55 + 0.35 * (0.5 + 0.5 * Math.sin(now * 3.1)) : 0;
    return { g: Math.max(0, Math.min(1, g)), a: Math.max(0, Math.min(1, a)) };
  }
  function drawLights(now, L) {
    const sc = L.scene.sc;
    const st = lightStates(now);
    const bulbs = [
      { lx: LIGHT_G.x, ly: LIGHT_G.y, s: st.g, rgb: "120,255,150" },
      { lx: LIGHT_A.x, ly: LIGHT_A.y, s: st.a, rgb: "255,196,70" }
    ];
    for (const b of bulbs) {
      const cx = L.scene.x + b.lx * sc, cy = L.scene.y + b.ly * sc, r = 31 * sc;
      ctx.save();
      if (b.s < 0.995) {
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(4,16,14,${(0.72 * (1 - b.s)).toFixed(3)})`;
        ctx.fill();
      }
      if (b.s > 0.02) {
        const g = ctx.createRadialGradient(cx, cy, r * 0.15, cx, cy, r * 2.1);
        g.addColorStop(0, `rgba(${b.rgb},${(0.55 * b.s).toFixed(3)})`);
        g.addColorStop(0.45, `rgba(${b.rgb},${(0.26 * b.s).toFixed(3)})`);
        g.addColorStop(1, `rgba(${b.rgb},0)`);
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(cx, cy, r * 2.1, 0, Math.PI * 2); ctx.fill();
        const core = ctx.createRadialGradient(cx - r * 0.15, cy - r * 0.2, 0, cx, cy, r * 0.9);
        core.addColorStop(0, `rgba(255,255,255,${(0.5 * b.s).toFixed(3)})`);
        core.addColorStop(0.5, `rgba(${b.rgb},${(0.28 * b.s).toFixed(3)})`);
        core.addColorStop(1, `rgba(${b.rgb},0)`);
        ctx.fillStyle = core;
        ctx.beginPath(); ctx.arc(cx, cy, r * 0.92, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawHoles(now, L) {
    const t = L.tgt, sc = L.scene.sc;
    for (const h of A.holes) {
      const x = t.x + h.x * t.R, y = t.y + h.y * t.R;
      const age = now - (h.fresh || 0);
      const pop = age < 0.22 ? 1 + (0.22 - age) * 2.2 : 1;
      const len = t.R * 0.40 * pop;
      const ex = x + len * 0.30, ey = y + len * 0.95;
      ctx.save();
      ctx.lineCap = "round";
      ctx.strokeStyle = "#1c1208"; ctx.lineWidth = Math.max(2.4, t.R * 0.06);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.strokeStyle = "#e2b05f"; ctx.lineWidth = Math.max(1.3, t.R * 0.028);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(ex, ey); ctx.stroke();
      /* fletching */
      const fx = x + len * 0.78 * 0.30, fy = y + len * 0.78 * 0.95;
      const fw = Math.max(3, t.R * 0.075 * pop);
      ctx.fillStyle = h.score >= 10 ? "#ffd400" : h.score > 0 ? "#e53935" : "#9aa0aa";
      ctx.beginPath();
      ctx.moveTo(fx, fy);
      ctx.lineTo(fx - fw * 1.5, fy + fw * 0.6);
      ctx.lineTo(fx - fw * 0.4, fy + fw * 1.5);
      ctx.closePath(); ctx.fill();
      /* hole */
      const hr = Math.max(2.2, t.R * 0.052);
      ctx.fillStyle = "#141010";
      ctx.beginPath(); ctx.arc(x, y, hr * pop, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.8)"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(x, y, hr * pop + 1.3, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
  }

  function drawFlash(now, L) {
    const f = A.flash;
    if (!f) return;
    const age = now - f.t0;
    if (age > 0.75) { A.flash = null; return; }
    const t = L.tgt;
    const x = t.x + f.x * t.R, y = t.y + f.y * t.R;
    const p = age / 0.75;
    ctx.save();
    /* soft golden glow over the target */
    const glowR = t.R * (0.5 + p * 0.9);
    const g = ctx.createRadialGradient(x, y, 0, x, y, glowR);
    g.addColorStop(0, `rgba(255,240,140,${(0.55 * (1 - p)).toFixed(3)})`);
    g.addColorStop(0.55, `rgba(255,210,60,${(0.28 * (1 - p)).toFixed(3)})`);
    g.addColorStop(1, "rgba(255,210,60,0)");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, glowR, 0, Math.PI * 2); ctx.fill();
    /* expanding gold rings */
    for (let i = 0; i < 2; i++) {
      const pp = Math.min(1, Math.max(0, p * 1.25 - i * 0.22));
      if (pp <= 0) continue;
      ctx.strokeStyle = `rgba(255,225,90,${(0.85 * (1 - pp)).toFixed(3)})`;
      ctx.lineWidth = Math.max(2, t.R * 0.05 * (1 - pp * 0.6));
      ctx.beginPath(); ctx.arc(x, y, t.R * (0.10 + pp * (f.big ? 0.62 : 0.42)), 0, Math.PI * 2); ctx.stroke();
    }
    /* star burst */
    ctx.strokeStyle = `rgba(255,250,190,${(0.8 * (1 - p)).toFixed(3)})`;
    ctx.lineWidth = Math.max(1.5, t.R * 0.03);
    for (let i = 0; i < 8; i++) {
      const ang = i * Math.PI / 4 + 0.2;
      const r0 = t.R * (0.12 + p * 0.30);
      const r1 = t.R * (0.26 + p * (f.big ? 0.75 : 0.55));
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(ang) * r0, y + Math.sin(ang) * r0);
      ctx.lineTo(x + Math.cos(ang) * r1, y + Math.sin(ang) * r1);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawFlight(now, L) {
    const f = A.flight;
    if (!f) return;
    const tt = Math.min(1, (now - f.t0) / f.dur);
    const e = tt * tt * (3 - 2 * tt);
    const cxp = (f.x0 + f.x1) / 2 + (f.x1 - f.x0) * 0.02;
    const cyp = Math.min(f.y0, f.y1) - Math.max(30, L.scene.h * 0.16);
    const bez = (u) => ({
      x: (1 - u) * (1 - u) * f.x0 + 2 * (1 - u) * u * cxp + u * u * f.x1,
      y: (1 - u) * (1 - u) * f.y0 + 2 * (1 - u) * u * cyp + u * u * f.y1
    });
    const p = bez(e), p2 = bez(Math.min(1, e + 0.03));
    const ang = Math.atan2(p2.y - p.y, p2.x - p.x);
    const len = Math.max(26, L.tgt.R * 0.78) * (1 - e * 0.42);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(ang);
    ctx.lineCap = "round";
    ctx.strokeStyle = "#1c1208"; ctx.lineWidth = Math.max(2.6, L.tgt.R * 0.055);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-len, 0); ctx.stroke();
    ctx.strokeStyle = "#e6b466"; ctx.lineWidth = Math.max(1.4, L.tgt.R * 0.028);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-len, 0); ctx.stroke();
    /* arrowhead */
    const hs = Math.max(4, L.tgt.R * 0.075);
    ctx.fillStyle = "#e9edf5";
    ctx.beginPath(); ctx.moveTo(hs * 1.3, 0); ctx.lineTo(-hs * 0.2, -hs * 0.62); ctx.lineTo(-hs * 0.2, hs * 0.62); ctx.closePath(); ctx.fill();
    /* fletching */
    const fs = hs * 1.15;
    ctx.fillStyle = "#e53935";
    ctx.beginPath(); ctx.moveTo(-len + 2, 0); ctx.lineTo(-len + fs * 2.2, -fs); ctx.lineTo(-len + fs * 2.6, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.moveTo(-len + 2, 0); ctx.lineTo(-len + fs * 2.2, fs); ctx.lineTo(-len + fs * 2.6, 0); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function drawReticle(now, L) {
    if (A.phase !== "aim" && A.phase !== "idle") return;
    const t = L.tgt;
    const p = reticlePos(now);
    const dist = Math.hypot(p.x - t.x, p.y - t.y) / t.R;
    const hot = dist <= 0.10;
    const r1 = Math.max(7, Math.min(15, t.R * 0.17));
    ctx.save();
    ctx.lineCap = "round";
    if (hot) {
      ctx.strokeStyle = A.drawing ? "rgba(255,230,80,0.60)" : "rgba(255,255,255,0.30)";
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(p.x, p.y, r1 * 1.22, 0, Math.PI * 2); ctx.stroke();
    }
    /* ring */
    ctx.strokeStyle = "#1a1414"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(p.x, p.y, r1, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = hot ? "#ffe066" : "#ffffff"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(p.x, p.y, r1, 0, Math.PI * 2); ctx.stroke();
    /* cross arms */
    const a0 = r1 * 0.55, a1 = r1 * 1.62;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      ctx.strokeStyle = "#1a1414"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(p.x + dx * a0, p.y + dy * a0); ctx.lineTo(p.x + dx * a1, p.y + dy * a1); ctx.stroke();
      ctx.strokeStyle = hot ? "#ffe066" : "#ffffff"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(p.x + dx * a0, p.y + dy * a0); ctx.lineTo(p.x + dx * a1, p.y + dy * a1); ctx.stroke();
    }
    /* centre dot */
    ctx.fillStyle = hot ? "#ff3b30" : "#ffffff";
    ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(1.8, r1 * 0.2), 0, Math.PI * 2); ctx.fill();
    /* tension ring while drawing */
    if (A.drawing) {
      const over = Math.max(0, now - A.drawStart - DRAW_TIME);
      ctx.strokeStyle = over > STRAIN_RED ? "rgba(255,110,90,0.92)" : A.power >= 0.999 ? "rgba(120,255,140,0.9)" : "rgba(255,255,255,0.62)";
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(p.x, p.y, r1 * 1.78, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, A.power)); ctx.stroke();
    }
    /* pulsing hint ring before drawing */
    if (!A.drawing && A.phase === "aim") {
      const ph = (now * 1.1) % 1;
      ctx.strokeStyle = `rgba(255,255,255,${(0.5 * (1 - ph)).toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(p.x, p.y, r1 * 1.62 + ph * r1 * 1.1, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }

  function drawPopups(now, L) {
    const t = L.tgt;
    for (let i = A.popups.length - 1; i >= 0; i--) {
      const p = A.popups[i];
      const age = now - p.t0;
      if (age > 1.55) { A.popups.splice(i, 1); continue; }
      const alpha = age > 1.05 ? Math.max(0, 1 - (age - 1.05) / 0.5) : 1;
      const pop = age < 0.13 ? 0.62 + (age / 0.13) * 0.48 : 1;
      const fs = Math.max(11, Math.min(17, Math.round(t.R * 0.27 * pop)));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = `900 ${fs}px ${FONT}`;
      const tw = ctx.measureText(p.text).width;
      const bw = tw + fs * 1.0, bh = fs + 10;
      let bx = t.x + p.x * t.R;
      let by = t.y + p.y * t.R - t.R * 0.30 - Math.min(1, age / 1.1) * t.R * 0.30;
      bx = Math.max(L.scene.x + bw / 2 + 3, Math.min(L.scene.x + L.scene.w - bw / 2 - 3, bx));
      by = Math.max(L.scene.y + bh / 2 + 3, Math.min(L.scene.y + L.scene.h - bh / 2 - 3, by));
      const gold = p.score >= 10;
      rr(bx - bw / 2, by - bh / 2, bw, bh, 6);
      if (gold) {
        const g = ctx.createLinearGradient(0, by - bh / 2, 0, by + bh / 2);
        g.addColorStop(0, "#fff6b0"); g.addColorStop(0.55, "#ffd84d"); g.addColorStop(1, "#ffb300");
        ctx.fillStyle = g; ctx.fill();
        ctx.strokeStyle = "#5a3400"; ctx.lineWidth = 2; ctx.stroke();
      } else {
        ctx.fillStyle = p.score > 0 ? "rgba(8,22,52,0.94)" : "rgba(40,40,52,0.94)"; ctx.fill();
        ctx.strokeStyle = p.score > 0 ? "#ffd84d" : "#b8bcc8"; ctx.lineWidth = 1.6; ctx.stroke();
      }
      ctx.fillStyle = gold ? "#5a2a00" : p.score > 0 ? "#ffffff" : "#e2e4ee";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(p.text, bx, by + 0.5);
      ctx.restore();
    }
  }

  /* ================= frame loop ================= */
  function draw(now) {
    const L = A.layout;
    if (!L) return;
    ctx.setTransform(A.dpr, 0, 0, A.dpr, 0, 0);
    ctx.clearRect(0, 0, A.w, A.h);
    if (!imgReady) {
      ctx.fillStyle = "#0d3d24";
      ctx.fillRect(0, 0, A.w, A.h);
      text("불러오는 중…", A.w / 2, A.h / 2, 13, "#ffe9a6", "center", "#082412");
      return;
    }
    if (L.mode === "wide") drawWide(now, L);
    else drawNarrow(now, L);
    drawLights(now, L);
    drawHoles(now, L);
    drawFlash(now, L);
    drawFlight(now, L);
    drawReticle(now, L);
    drawPopups(now, L);
  }

  function update(now) {
    const dt = A.lastNow > 0 ? Math.min(0.05, Math.max(0.001, now - A.lastNow)) : 0.016;
    A.lastNow = now;
    if (A.drawing) {
      /* 끌기 추적: 목표 지점으로 부드럽게 따라가며 활시위 무게를 느끼게 한다 */
      const follow = 1 - Math.exp(-dt / AIM_TAU);
      A.aim.x += (A.aimTarget.x - A.aim.x) * follow;
      A.aim.y += (A.aimTarget.y - A.aim.y) * follow;
      const held = now - A.drawStart;
      A.power = Math.min(1, held / DRAW_TIME);
      if (held > HOLD_LIMIT) release(); /* too long: hand slips → auto release */
    }
    if (A.flight && now - A.flight.t0 >= A.flight.dur) land();
  }

  function loop(ts) {
    if (!A.running) return;
    const now = ts / 1000;
    update(now);
    draw(now);
    A.raf = requestAnimationFrame(loop);
  }
  function startLoop() { if (A.running) return; A.running = true; A.lastNow = 0; A.raf = requestAnimationFrame(loop); }
  function stopLoop() { A.running = false; cancelAnimationFrame(A.raf); A.raf = 0; }

  /* ================= events ================= */
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove, { passive: false });
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", (e) => {
    if (A.drawing && (A.pointerId === null || e.pointerId === A.pointerId)) cancelDraw();
  });
  canvas.addEventListener("contextmenu", (e) => e.preventDefault());
  /* 두 손가락 핀치(창 크기 조절)가 시작되면 활 당기기를 취소하고 조준선을 멈춘다 */
  window.addEventListener("win98pinchstart", (e) => {
    const w = e && e.detail && e.detail.win;
    if (w && w !== win) return;
    cancelDraw();
  });
  $("archNewBtn").onclick = () => { if (A.phase === "flight") return; newGame(); };
  $("archMinBtn").onclick = () => Api.minimize();
  $("archCloseBtn").onclick = () => Api.close();
  taskBtn.onclick = () => { if (win.classList.contains("open")) Api.minimize(); else Api.open(); };
  window.addEventListener("resize", () => { if (A.open) resize(); });
  if (window.ResizeObserver) {
    try { new ResizeObserver(() => { if (A.open) resize(); }).observe(stage); } catch {}
  }

  /* ================= public API ================= */
  const Api = {
    open() {
      win.classList.add("open");
      taskBtn.classList.remove("hidden");
      taskBtn.classList.add("pressed");
      if (window.bringToFront) window.bringToFront(win);
      A.open = true;
      loadBest();
      if (A.phase === "idle") newGame();
      updateHud();
      requestAnimationFrame(() => {
        resize();
        A.t0 = performance.now() / 1000 - 1.3;
        startLoop();
      });
      if (window.playClickSfx) window.playClickSfx(true);
    },
    minimize() {
      win.classList.remove("open");
      taskBtn.classList.remove("pressed");
      A.open = false;
      if (A.drawing) { A.drawing = false; A.power = 0; }
      stopLoop();
    },
    close() {
      win.classList.remove("open");
      taskBtn.classList.add("hidden");
      taskBtn.classList.remove("pressed");
      A.open = false;
      if (A.drawing) { A.drawing = false; A.power = 0; }
      stopLoop();
    },
    reset() {
      clearLater();
      Api.close();
      hideSheet();
      A.phase = "idle";
      A.arrowsLeft = TOTAL_ARROWS;
      A.score = 0;
      A.shots = [];
      A.shotLog = [];
      A.holes = [];
      A.popups = [];
      A.flash = null;
      A.flight = null;
      A.lastShot = null;
      A.lastVoice = null;
      A.drawing = false;
      A.power = 0;
      A.wind = 0;
      A.needAimReset = true;
      loadBest();
      updateHud();
      setStatus("🏹 활쏘기 — 꾹 눌러 끌어 조준하고, 과녁 한가운데일 때 놓으세요");
    }
  };
  window.Archery = Api;
  window.Archery._state = () => A;
  window.Archery._assetsReady = () => imgReady;
  window.Archery._reticle = (now, powerOverride) => reticlePos(now === undefined ? performance.now() / 1000 : now, powerOverride);
  window.Archery._target = () => {
    const L = A.layout;
    if (!L) return null;
    return { cx: L.tgt.x, cy: L.tgt.y, R: L.tgt.R, w: A.w, h: A.h, mode: L.mode, scene: { x: L.scene.x, y: L.scene.y, w: L.scene.w, h: L.scene.h } };
  };
  window.Archery._layout = () => A.layout;
  window.Archery._voices = () => ({ unlocked: voicesUnlocked, last: A.lastVoice, keys: VOICE_KEYS.slice() });
  if (window.makeWin98Draggable) window.makeWin98Draggable(win, win.querySelector(".title-bar"));
  loadBest();
  updateHud();
})();
