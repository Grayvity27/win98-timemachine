/* ===== 🏹 활쏘기 (양궁) v5.4 — 당김 2배 느리게·과녁 접근 난이도 상향 =====
   공식 컨셉 아트(public/archery/board.webp, 1504×840)를 실제 게임 화면으로 사용합니다.
   - v5.4 당김 2배 느리게·접근 난이도 상향: 시작할 때 조준링 둘레의 장력 원이 너무 빨리 채워진다는
     피드백으로 DRAW_TIME을 1.15초→2.30초로 2배 늘려 묵직하게 당기게 했고, HOLD_LIMIT도 8.0→9.5초로
     늘려 만장 후 조준 여유(약 7.2초)는 그대로 유지했습니다. 과녁 노란 한가운데로 너무 쉽게 다가가지
     않도록 시작 반지름을 0.42~0.68R→0.55~0.85R(파랑·검정 링 바깥쪽)으로 넓히고, 상대 드래그 배율
     STEER_GAIN 0.55→0.35(손가락 50px→약 17.5px, 0.32R), 추적 시정수 AIM_TAU 0.07→0.11초로 무거운
     활 관성을 줬습니다. 스프라이트 3종·호흡 흔들림·잔떨림·10점 화면 흔들림은 v5.3 그대로입니다.
   - v5.3 흔들림 확대·난이도 상향: 손가락을 정중앙에 딱 두고 가만히 있어도 10점에 머물지 못하도록
     자동 호흡 드리프트 진폭을 2배로 넓혔습니다(장력 0: 0.07R→0.12R, 만장: 0.17R→0.36R).
     박자는 v5.2보다 아주 살짝만 생동감 있게(가로 약 11.2초 0.56 rad/s·세로 약 7.7초 0.82 rad/s)하고,
     활을 오래 버틸수록 팔 피로 잔떨림도 0.015R→0.045R로 서서히 자랍니다. 조준 물리·스프라이트·
     10점 화면 흔들림 등 v5.2의 손맛은 그대로입니다.
   - v5.2 무게감 튜닝: 끄는 손가락 이동 대비 조준선 배율을 1.2배→0.55배로 낮추고 추적 시정수를
     0.012초→0.07초로 늘려 툭툭 튀지 않고 묵직하게 따라옵니다. 자동 호흡 흔들림은 약 3배 느리게
     (가로 주기 약 15초·세로 약 10초, 만장 진폭 약 0.17R) — 가만히 1.5초에 약 0.10R, 3.5초면
     노란 10점 링을 벗어나 빨강·파랑으로 흘러갑니다. 끝자락 잔떨림도 느리고 잔잔하게 낮췄습니다.
   - v5.2 10점 명중 화면 흔들림: 화살이 노란 10점 링에 꽂히는 순간 장면이 좌우·위아래로 ±5~6px
     줄어드는 임팩트 펀치(0.30초, X10은 0.35초)가 울리고, 9점 이하에서는 흔들리지 않습니다.
   - v5.1 도트 궁수 스프라이트 3종: 배경과 같은 16비트 화풍으로 만든 archer-idle.webp(활 내림),
     archer-draw.webp(활 올려 만장·겨냥), archer-release.webp(발사 반동)를 같은 발/골반 기준점에
     겹쳐 그립니다. 대기 호흡·당김 떨림·발사 반동은 좌표 흔들림으로 살립니다.
   - v5.1/v5.2 진짜 양궁 조준: 매 발 조준선은 과녁 중심에서 벗어난 곳(반지름 0.42R~0.68R)에서 무작위로
     시작합니다(손끝으로 순간이동하지 않음). 끄는 손가락 이동량에 비례해 상대적으로 움직입니다(0.55배).
   - v5.2 호흡 흔들림: 활을 당기면 가로 약 15초·세로 약 10초의 느린 호흡·8자 드리프트가 장력에 따라
     커져 만장 시 진폭 약 0.17R — 가만히 있으면 천천히 노란 10점 링을 벗어나 흔들립니다. 유지 한도가
     가까워질수록 잔떨림이 커지고, 바람 밀림은 최대 약 0.04R로 약하지만 실제로 화살을 밀어냅니다.
   - v4.9 클래식 검은 링 조준선(흰 헤일로 + 검정 이중 링 + 중심점), 꽂힌 화살·미니 과녁 탄착점,
     3발×3라운드 9발 토너먼트·점수 음성(Aoede)·신호등·합성 효과음(twang/thud)은 그대로입니다.
   - 과녁은 아트 픽셀 기준 중심 (771.5, 211) · 반지름 152 → 10등분 링과 판정 100% 일치
   - 점수 음성 안내: 여성 목소리 Aoede (/sfx/archery/score-10.mp3 … score-1.mp3, score-miss.mp3)
     + 시위 튕김(twang)·과녁 명중(thud) 소리(WebAudio 합성, 소리 끄기 토글 존중) */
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
  const TOTAL_ARROWS = 9;
  const SET_SIZE = [3, 3, 3];
  const FONT = "Tahoma, 'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif";

  /* ---- tuning v5.4: 당김 2배 느리게·과녁 접근 난이도 상향 ----
     - 매 발 조준선은 과녁 중심에서 벗어난 곳(반지름 AIM_START_MIN~AIM_START_MAX, 0.55~0.85R)에서
       무작위로 시작. 누른 자리로 순간이동하지 않고, 끄는 상대 이동량(STEER_GAIN 0.35배)만큼만 움직인다.
     - 손가락/마우스 추적: AIM_TAU 0.11초 — 무거운 활 관성으로 묵직하고 둔하게 따라온다.
     - 당김(v5.4): DRAW_TIME 2.30초 — 시작 시 원(장력 링)이 채워지는 속도를 2배 느리게.
       만장 후에는 HOLD_LIMIT 9.5초까지 약 7.2초를 조준할 수 있다.
     - 호흡·8자 드리프트(v5.3): 가로 주기 약 11.2초(0.56 rad/s), 세로 주기 약 7.7초(0.82 rad/s),
       진폭 0.12R(장력 0) → 0.36R(만장). v5.2의 2배 이상 폭 — 정중앙에 대고 있어도 노란 10점을 벗어나
       빨강·파랑까지 크게 쓸고 지나간다. 박자는 v5.2보다 살짝만 빠르고 여전히 차분하다.
     - 팔 피로 잔떨림(v5.3): 만장 후 버티는 시간이 HOLD_LIMIT(9.5초)에 가까워질수록 0.015R→0.045R로
       서서히 커져 오래 버티는 것이 오히려 불리해진다. */
  const DRAW_TIME = 2.30;   /* v5.4: 최대 장력까지 당기는 시간(초) — 1.15→2.30 (원 채우는 속도 2배 느리게) */
  const HOLD_LIMIT = 9.5;   /* v5.4: 최대 장력 유지 한도(초) — 8.0→9.5, 만장 후 약 7.2초 조준 여유, 넘으면 자동 발사 */
  const STRAIN_RATE = 0.05; /* 최대 장력 이후 버틸수록 흔들림이 커지는 속도 */
  const STRAIN_MAX = 1.25;
  const STRAIN_RED = 5.5;   /* 조준링이 빨갛게 달아오르는 버팀 시간(초) */
  const AIM_TAU = 0.11;     /* v5.4: 끄는 손가락 추적 시정수(초) — 0.07→0.11, 무거운 활 관성 */
  const STEER_GAIN = 0.35;  /* v5.4: 상대 드래그 이동 배율 — 0.55→0.35 (50px 드래그→약 17.5px / 0.32R) */
  const AIM_START_MIN = 0.55; /* v5.4: 매 발 시작 반지름 최소(R) — 0.42→0.55, 파랑·검정 링 바깥쪽 */
  const AIM_START_MAX = 0.85; /* v5.4: 매 발 시작 반지름 최대(R) — 0.68→0.85 */
  const WIND_CURVE = 1.5;
  const WIND_PUSH = 0.042;  /* 바람 밀림 계수(R 단위) — 최대 약 0.04R */
  /* 8자(figure-8) 드리프트 v5.3: 가로는 주기 약 11.2초(0.56 rad/s), 세로는 약 7.7초(0.82 rad/s)라
     어느 순간에 잡아도 멈추지 않고 천천히 계속 흐른다(v5.2 15초/10초보다 살짝만 생동감 있게).
     보조 하모닉도 같은 비율로 함께 조정했다 — [가중치, 각속도 rad/s, 위상] */
  const SWAY_X = [[0.85, 0.56, 0.4], [0.15, 0.257, 1.1]];
  const SWAY_Y = [[0.78, 0.82, 1.0], [0.22, 0.426, 2.3]];
  const SWAY_BASE = 0.12;   /* 장력 0일 때 드리프트 진폭(R) — v5.3: 0.07→0.12 */
  const SWAY_RANGE = 0.24;  /* 장력 1일 때 더해지는 진폭(R) → 만장 합 0.36R (v5.3: 0.17→0.36R) */
  const TREMOR_MIN = 0.015; /* v5.3: 만장 직후 팔 피로 잔떨림 진폭(R) */
  const TREMOR_MAX = 0.045; /* v5.3: HOLD_LIMIT(자동 발사)에 가까워질 때 잔떨림 진폭(R) */
  const ROUND_LEN = 3;

  /* ---- board artwork coordinates (board.webp: 1504×840) ---- */
  const BOARD = { W: 1504, H: 840 };
  const SCENE = { x: 450, y: 0, w: 1054, h: 663 };
  const TGT = { x: 771.5, y: 211, R: 152 };   /* scene-local target centre + face radius (px) */
  const LIGHT_G = { x: 766, y: 604 };          /* scene-local bulb centres */
  const LIGHT_A = { x: 854, y: 604 };
  const BOW_PT = { x: 385, y: 381 };           /* scene-local arrow release point (archer-draw.webp 활 앞, 만장) */
  const BEZEL_TILE = { x: 580, y: 722, w: 64, h: 64 };
  const MINI_TGT = { cx: 335.5, cy: 103, R: 70 }; /* mini scoreboard target inside board coords (crop 265,33,141,141) */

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
    shotStart: 0, shotTime: 0, release: null, roundBanner: null,
    shake: null, /* v5.2: 10점 명중 순간의 화면 흔들림(임팩트 펀치) */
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

  /* v5.1: 16비트 도트 궁수 스프라이트 3종 — 장면(scene) 좌표 기준으로 같은 발/골반 위치에 맞춰져 있다.
     idle = 활 내림 대기 / draw = 활 올려 만장 / release = 발사 반동 */
  const SPR = {
    idle:    { src: "/archery/archer-idle.webp",    x: 41,    y: 270,   img: new Image(), ok: false },
    draw:    { src: "/archery/archer-draw.webp",    x: -2.6,  y: 165.5, img: new Image(), ok: false },
    release: { src: "/archery/archer-release.webp", x: -10.5, y: 171.5, img: new Image(), ok: false }
  };
  Object.keys(SPR).forEach((k) => {
    const s = SPR[k];
    s.img.onload = () => { s.ok = true; if (A.open) resize(); };
    s.img.onerror = () => { s.ok = false; };
    s.img.src = s.src;
  });
  function sprReady() { return SPR.idle.ok && SPR.draw.ok && SPR.release.ok; }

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
    try {
      const v = parseInt(localStorage.getItem(BEST_KEY) || "0", 10);
      /* v4.9: 9발=90점 만점으로 바뀌어, 예전 100점 만점 기록이 90을 넘으면 새 기록으로 이어받지 않는다 */
      A.best = Number.isFinite(v) && v >= 0 && v <= TOTAL_ARROWS * 10 ? v : 0;
    } catch { A.best = 0; }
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
  function setRange(i) { return i === 0 ? [0, 3] : i === 1 ? [3, 6] : [6, TOTAL_ARROWS]; }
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

  /* ================= tiny WebAudio sfx (twang / thud) ================= */
  let sfxCtx = null;
  function sfxOk() { return !(typeof window.isSfxOn === "function" && !window.isSfxOn()); }
  function getSfxCtx() {
    if (!sfxOk()) return null;
    try {
      if (!sfxCtx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; sfxCtx = new AC(); }
      if (sfxCtx.state === "suspended") sfxCtx.resume().catch(() => {});
      return sfxCtx;
    } catch { return null; }
  }
  function playTwang() {
    /* 활시위가 튕기는 소리: 짧은 하강 삼각파 + 노이즈 */
    const ac = getSfxCtx(); if (!ac) return;
    try {
      const t = ac.currentTime;
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = "triangle";
      o.frequency.setValueAtTime(320, t);
      o.frequency.exponentialRampToValueAtTime(105, t + 0.16);
      g.gain.setValueAtTime(0.16, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.20);
      o.connect(g).connect(ac.destination);
      o.start(t); o.stop(t + 0.22);
      const len = Math.floor(ac.sampleRate * 0.09), buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
      const n = ac.createBufferSource(), ng = ac.createGain(), bp = ac.createBiquadFilter();
      n.buffer = buf; bp.type = "bandpass"; bp.frequency.value = 1500; bp.Q.value = 0.9;
      ng.gain.value = 0.10;
      n.connect(bp).connect(ng).connect(ac.destination);
      n.start(t);
    } catch {}
  }
  function playThud(score) {
    /* 과녁에 꽂히는 소리: 낮은 둔탁한 사인 버스트 (+ 10점은 밝은 종소리) */
    const ac = getSfxCtx(); if (!ac) return;
    try {
      const t = ac.currentTime;
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(150, t);
      o.frequency.exponentialRampToValueAtTime(55, t + 0.09);
      g.gain.setValueAtTime(0.22, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
      o.connect(g).connect(ac.destination);
      o.start(t); o.stop(t + 0.14);
      if (score >= 10) {
        const o2 = ac.createOscillator(), g2 = ac.createGain();
        o2.type = "sine"; o2.frequency.setValueAtTime(1320, t + 0.03);
        g2.gain.setValueAtTime(0.0001, t + 0.03);
        g2.gain.exponentialRampToValueAtTime(0.09, t + 0.05);
        g2.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
        o2.connect(g2).connect(ac.destination);
        o2.start(t + 0.03); o2.stop(t + 0.45);
      }
    } catch {}
  }

  /* v5.2: 10점 명중 화면 흔들림(임팩트 펀치) — 화살이 꽂히는 순간 시작해 0.30~0.35초 동안
     좌우·위아래로 ±5~6px 줄어드는 감쇠 진동. 장면을 아주 살짝 확대해 가장자리가 드러나지 않게 한다. */
  const SHAKE_Y_RATIO = 0.90; /* 세로 흔들림은 가로의 90% */
  function shakeAt(now) {
    const s = A.shake;
    if (!s) return { x: 0, y: 0, k: 0, ax: 0, ay: 0 };
    const age = now - s.t0;
    if (age < 0) return { x: 0, y: 0, k: 0, ax: 0, ay: 0 };
    if (age >= s.dur) { A.shake = null; return { x: 0, y: 0, k: 0, ax: 0, ay: 0 }; }
    const k = Math.pow(1 - age / s.dur, 2); /* 처음엔 세게, 부드럽게 가라앉는 감쇠 */
    const ax = s.amp, ay = s.amp * SHAKE_Y_RATIO;
    const x = (Math.sin(age * 92 + 0.4) * 0.7 + Math.sin(age * 131 + 1.0) * 0.3) * ax * k;
    const y = (Math.sin(age * 73 + 1.9) * 0.75 + Math.sin(age * 109 + 0.3) * 0.25) * ay * k;
    return { x, y, k, ax, ay };
  }

  /* ================= aiming: R-unit coords ================= */
  function resetAim() {
    /* v5.4: 매 발마다 조준선이 과녁 중심에서 벗어난 곳(반지름 0.55R~0.85R)에서 무작위로 시작한다.
       노란 10점 링 위에서 시작하는 일은 없고, 손끝으로 순간이동하지도 않는다. */
    const ang = Math.random() * Math.PI * 2;
    const rad = AIM_START_MIN + Math.random() * (AIM_START_MAX - AIM_START_MIN);
    A.aim.x = A.aimTarget.x = Math.cos(ang) * rad;
    A.aim.y = A.aimTarget.y = Math.sin(ang) * rad;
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

  /* v5.1: 장력(power)에 따른 느린 호흡·8자 드리프트 + 유지 한도 끝자락의 잔떨림 + 약한 바람 밀림 (단위: R) */
  function swayAt(now, power) {
    if (!(power > 0)) return { x: 0, y: 0 };
    const t = now - A.t0;
    const over = A.drawing ? Math.max(0, now - A.drawStart - DRAW_TIME) : 0;
    const held = A.drawing ? Math.max(0, now - A.drawStart) : 0;
    const strain = 1 + Math.min(STRAIN_MAX, over * STRAIN_RATE);
    const amp = (SWAY_BASE + SWAY_RANGE * Math.pow(power, 0.9)) * strain;
    let x = 0, y = 0;
    for (const [w, f, ph] of SWAY_X) x += w * Math.sin(t * f + ph);
    for (const [w, f, ph] of SWAY_Y) y += w * Math.sin(t * f + ph);
    x *= amp; y *= amp;
    /* v5.3: 팔 피로 잔떨림 — 만장(DRAW_TIME) 직후 0.015R에서 시작해 자동 발사 한도(HOLD_LIMIT)에
       가까워질수록 0.045R까지 서서히(제곱) 커진다. 오래 버틸수록 조준이 흔들려 오래 버티는 것이 불리해진다. */
    if (held > DRAW_TIME) {
      const near = Math.max(0, Math.min(1, (held - DRAW_TIME) / (HOLD_LIMIT - DRAW_TIME)));
      const tr = TREMOR_MIN + (TREMOR_MAX - TREMOR_MIN) * near * near;
      x += (Math.sin(t * 3.1 + 1.1) + 0.5 * Math.sin(t * 4.6)) * tr;
      y += (Math.cos(t * 2.7 + 0.4) + 0.5 * Math.sin(t * 4.1 + 2.1)) * tr;
    }
    const wx = A.wind * WIND_PUSH * (0.35 + 0.65 * Math.pow(power, WIND_CURVE));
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
    A.release = null;
    A.shake = null;
    A.roundBanner = { t0: performance.now() / 1000, round: 1 };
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
    setStatus("화면을 누른 채 끌어 조준선을 한가운데로! — 힘이 찬 순간 놓으면 발사");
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
  function scenePoint(e) {
    const r = canvas.getBoundingClientRect();
    const k = A.w / Math.max(1, r.width);
    return { x: (e.clientX - r.left) * k, y: (e.clientY - r.top) * k };
  }
  function inScene(e) {
    const L = A.layout;
    if (!L) return false;
    const p = scenePoint(e);
    const sc = L.scene;
    return p.x >= sc.x && p.x <= sc.x + sc.w && p.y >= sc.y && p.y <= sc.y + sc.h;
  }
  function onDown(e) {
    unlockVoices();
    if (A.phase !== "aim" || A.drawing || window.__win98Pinching) return;
    if (!inScene(e)) return;
    e.preventDefault();
    if (!A.layout) return;
    A.drawing = true;
    A.drawStart = performance.now() / 1000;
    A.shotStart = A.drawStart;
    A.power = 0;
    A.pointerId = e.pointerId;
    /* v5.1: 누른 자리로 조준선을 순간이동시키지 않는다. 조준선은 이번 발에 무작위로 정해진
       시작 위치(과녁 중심에서 0.55~0.85R)에 있고, 여기서 끄는 상대 이동량만큼만 움직인다. */
    A.drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, ax0: A.aim.x, ay0: A.aim.y };
    try { canvas.setPointerCapture(e.pointerId); } catch {}
    setStatus("활을 당기는 중 — 조준선을 끌어 과녁 한가운데로 옮기고, 힘이 찬 순간 놓으세요!");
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
    A.aimTarget.x = A.drag.ax0 + (px / L.tgt.R) * STEER_GAIN;
    A.aimTarget.y = A.drag.ay0 + (py / L.tgt.R) * STEER_GAIN;
    clampAim();
  }
  function cancelDraw() {
    if (!A.drawing) return;
    A.drawing = false;
    A.power = 0;
    A.drag = null;
    A.pointerId = null;
    setStatus("화면을 누른 채 끌어 조준선을 한가운데로! — 힘이 찬 순간 놓으면 발사");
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
    if (power < 0.42) {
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
    A.release = { t0: now };
    A.phase = "flight";
    A.power = 0;
    playTwang();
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
    /* v5.2: 10점 명중 순간의 화면 흔들림 — X10은 0.35초·±6.4px, 10점은 0.30초·±5.6px. 9점 이하는 흔들지 않는다. */
    A.shake = f.score >= 10 ? { t0: now, dur: f.x10 ? 0.35 : 0.30, amp: f.x10 ? 6.4 : 5.6, score: f.score, x10: f.x10 } : null;
    A.popups.push({ text: badge.text, x: f.ox, y: f.oy, t0: now, score: f.score, x10: f.x10 });
    playThud(f.score);
    playVoice(f.score);
    updateHud();
    const roundDone = A.shots.length % ROUND_LEN === 0;
    const rNo = setOfShot(idx) + 1;
    if (!(roundDone && A.arrowsLeft === 0)) {
      setStatus(f.score > 0
        ? `${f.label} — ROUND ${rNo} 합계 ${setSum(setOfShot(idx))}점 · 총점 ${A.score}점`
        : `빗나감 — ROUND ${rNo} 합계 ${setSum(setOfShot(idx))}점 · 총점 ${A.score}점`);
    }
    if (A.arrowsLeft > 0) {
      A.phase = "wait";
      later(() => { if (A.phase !== "wait") return; nextArrow(); }, roundDone ? 2600 : 850);
    } else {
      A.phase = "done";
      later(showResult, 1150);
    }
  }
  function currentSet() {
    return Math.min(2, Math.floor(Math.min(A.shots.length, TOTAL_ARROWS - 1) / ROUND_LEN));
  }
  /* 표시용 현재 라운드: 라운드의 마지막 화살이 꽂힌 뒤 다음 화살이 시작되기 전까지는
     방금 끝난 라운드의 3발과 미니 과녁 탄착점을 그대로 보여 줍니다. */
  function displaySet() {
    if (A.phase === "done") return 2;
    if (A.phase === "wait" && A.shots.length > 0 && A.shots.length % ROUND_LEN === 0) {
      return Math.max(0, A.shots.length / ROUND_LEN - 1);
    }
    return currentSet();
  }
  function nextArrow() {
    newWind();
    const round = setOfShot(A.shots.length);
    if (A.shots.length > 0 && A.shots.length % ROUND_LEN === 0) {
      /* 새 3발 라운드 시작 — 지난 라운드에 꽂힌 화살들을 정리하고 라운드 배너 표시 */
      A.holes = [];
      A.roundBanner = { t0: performance.now() / 1000, round: round + 1 };
      setStatus("ROUND " + (round + 1) + " 시작! — 화살 3발, 누른 채 끌어 조준하세요");
    } else {
      setStatus("화면을 누른 채 끌어 조준선을 한가운데로! — 힘이 찬 순간 놓으면 발사");
    }
    A.phase = "aim";
    A.drawing = false;
    A.power = 0;
    A.release = null;
    A.needAimReset = true;
    resetAim();
    A.shotStart = performance.now() / 1000;
    A.shotTime = 0;
    updateHud();
  }
  function showResult() {
    const total = A.score;
    const maxScore = TOTAL_ARROWS * 10;
    const prevBest = A.best;
    const isNew = total > prevBest;
    if (isNew) { A.best = total; saveBest(); }
    updateHud();
    const counts = {};
    A.shotLog.forEach((l) => { counts[l] = (counts[l] || 0) + 1; });
    const order = ["X10!", "10점!", "9점", "8점", "7점", "6점", "5점", "4점", "3점", "2점", "1점", "빗나감!", "힘이 부족!"];
    const breakdown = order.filter((k) => counts[k]).map((k) => `<span>${k} ×${counts[k]}</span>`).join("");
    showSheet(`<div class="arch-sheet-title">🏹 3라운드 종료!</div>
      <div class="arch-result-score">총점 <b>${total}</b>점 <small>/ ${maxScore}점</small></div>
      <div class="arch-result-breakdown">${breakdown || "<span>기록 없음</span>"}</div>
      <div class="arch-result-best">${isNew ? "🎉 신기록! 최고 기록 " + total + "점" : "최고 기록 " + A.best + "점"}</div>
      <div class="arch-sheet-btns"><button type="button" class="win-btn arch-again-btn" id="archAgainBtn">🔄 다시 도전</button></div>`);
    const again = $("archAgainBtn");
    if (again) again.onclick = () => newGame();
    setStatus(`3라운드 종료! ${total}점 / ${maxScore}점 — 최고 기록 ${A.best}점`);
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

  function drawMiniDotsAt(cx, cy, r, shots, dotScale) {
    for (const s of shots) {
      let dx = s.x, dy = s.y;
      const d = Math.hypot(dx, dy);
      if (d > 0.94) { dx = dx / d * 0.94; dy = dy / d * 0.94; }
      const px = cx + dx * r, py = cy + dy * r;
      const dr = Math.max(1.7, r * (dotScale || 0.09));
      ctx.beginPath(); ctx.arc(px, py, dr + 0.8, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(0,0,0,0.82)"; ctx.fill();
      ctx.beginPath(); ctx.arc(px, py, dr, 0, Math.PI * 2);
      ctx.fillStyle = s.score >= 10 ? "#ffe84a" : s.score > 0 ? "#ffffff" : "#c9ccd6";
      ctx.fill();
    }
  }

  function shotShort(s) {
    if (s.x10) return "X";
    if (s.score > 0) return String(s.score);
    return "0";
  }

  /* ================= wide layout (whole arcade board) ================= */
  function drawRoundWide(rect, i, active) {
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
      text(shots.length + "/" + ROUND_LEN + "발", rect.x + rect.w - 14, cy + 16, 20, "#3a3f55", "right", null, 700);
    } else {
      text("— — —", tx, cy + 14, 24, "#5a5d6e", "left", null, 500);
    }
    if (active) {
      ctx.save();
      ctx.strokeStyle = "#ffd400"; ctx.lineWidth = 6;
      rr(rect.x + 3, rect.y + 3, rect.w - 6, rect.h - 6, 8); ctx.stroke();
      ctx.restore();
    }
  }
  function drawWide(now, L) {
    const s = L.s;
    ctx.save();
    ctx.scale(s, s);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(IMG, 0, 0, BOARD.W, BOARD.H);
    /* pixel-art archer is drawn in board (= scene-local offset) coordinates, clipped to the scene */
    ctx.save();
    ctx.beginPath();
    ctx.rect(SCENE.x, SCENE.y, SCENE.w, SCENE.h);
    ctx.clip();
    ctx.translate(SCENE.x, SCENE.y);
    drawArcherBody(now);
    ctx.restore();

    /* bottom-bar meters */
    drawMeter(WIDE.bar1, A.drawing ? A.power : 0, "tension");
    const grip = A.drawing ? Math.max(0, 1 - (now - A.drawStart) / HOLD_LIMIT) : 0;
    drawMeter(WIDE.bar2, grip, "grip");

    /* left scoreboard — summary box: current round's 3 arrow scores + TOT */
    const cur = displaySet();
    const curShots = shotsOfSet(cur);
    for (let i = 0; i < 3; i++) {
      text((i + 1) + ":", WIDE.rowsX, WIDE.rowsY[i], 27, "#14141c", "left");
      const sh = curShots[i];
      text(sh ? shotShort(sh) : "-", WIDE.rowValX, WIDE.rowsY[i], 27, sh ? (sh.score >= 10 ? "#a11b14" : "#14141c") : "#3c3c48", "left");
    }
    text("TOT", WIDE.tot.cx, WIDE.tot.labelY, 24, "#14141c", "center");
    ctx.strokeStyle = "#14141c"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(WIDE.tot.lineX0, WIDE.tot.lineY); ctx.lineTo(WIDE.tot.lineX1, WIDE.tot.lineY); ctx.stroke();
    text(String(A.score), WIDE.tot.cx, WIDE.tot.valY, 30, "#a11b14", "center");
    /* hit dots on the scoreboard mini target */
    drawMiniDotsAt(MINI_TGT.cx, MINI_TGT.cy, MINI_TGT.R, curShots, 0.085);

    /* left scoreboard — round boxes */
    for (let i = 0; i < 3; i++) drawRoundWide(WIDE.rounds[i], i, i === cur && A.phase !== "done");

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

    /* rows 1/2/3 = current round's 3 arrow scores (classic scoreboard) */
    const cur = displaySet();
    const curShots = shotsOfSet(cur);
    for (let i = 0; i < 3; i++) {
      const y = b.y + 17 + i * 16.5;
      text((i + 1) + ":", b.x + 12, y, 12, "#14141c", "left");
      const sh = curShots[i];
      text(sh ? shotShort(sh) : "-", b.x + 34, y, 12, sh ? (sh.score >= 10 ? "#a11b14" : "#14141c") : "#3c3c48", "left");
    }
    /* TOT = tournament total */
    const tx = b.x + b.w * 0.5 - 22;
    text("TOT", tx, b.y + 16, 11.5, "#14141c", "center");
    ctx.strokeStyle = "#14141c"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(tx - 17, b.y + 23.5); ctx.lineTo(tx + 17, b.y + 23.5); ctx.stroke();
    text(String(A.score), tx, b.y + 42, 24, "#a11b14", "center");
    /* mini target icon (art crop) + live hit dots */
    const mc = WIDE.miniCrop;
    const ix = b.x + b.w - 56, iy = b.y + 7, isz = 52;
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(IMG, mc.sx, mc.sy, mc.sw, mc.sh, ix, iy, isz, isz);
    drawMiniDotsAt(ix + isz * 0.5, iy + isz * 0.496, isz * 0.496, curShots, 0.10);
    ctx.restore();
  }

  function drawRoundNarrow(box, i, active) {
    const shots = shotsOfSet(i);
    ctx.save();
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    rr(box.x + 1.5, box.y + 2.5, box.w, box.h, 4); ctx.fill();
    ctx.fillStyle = "#93929a";
    rr(box.x, box.y, box.w, box.h, 4); ctx.fill();
    ctx.strokeStyle = "#0c2a18"; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,0.30)"; ctx.lineWidth = 1;
    rr(box.x + 2, box.y + 2, box.w - 4, box.h - 4, 3); ctx.stroke();

    text("ROUND " + (i + 1), box.x + 8, box.y + 14, 10, active ? "#000080" : "#161b36", "left", null, active ? 900 : 800);
    text(shots.length ? String(setSum(i)) : "-", box.x + box.w - 8, box.y + 14, 12, "#161b36", "right");
    const r = 19;
    drawMiniTarget(box.x + 10 + r, box.y + 52, r, shots, 0.14);
    const vx = box.x + 10 + r * 2 + 8;
    if (shots.length) {
      const vals = shots.map(shotShort).join(" ");
      text(vals, vx, box.y + 44, 12, "#11131c", "left");
      text("×" + shots.length, vx, box.y + 62, 10, "#3a3f55", "left", null, 700);
    } else {
      text(active ? (A.drawing ? "🎯 겨냥" : "▶ 조준") : "— — —", vx, box.y + 44, 10.5, active ? "#000080" : "#5a5d6e", "left", null, active ? 800 : 500);
    }
    if (active) {
      ctx.strokeStyle = "#ffd400"; ctx.lineWidth = 2;
      rr(box.x + 1, box.y + 1, box.w - 2, box.h - 2, 4); ctx.stroke();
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

  /* v5.2: 좁은 화면을 장면(과녁)과 하단 패널로 나눠 그린다 — 화면 흔들림은 장면에만 적용된다 */
  function drawNarrowScene(now, L) {
    /* scene */
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(IMG, SCENE.x, SCENE.y, SCENE.w, SCENE.h, L.scene.x, L.scene.y, L.scene.w, L.scene.h);
    /* v5.1 pixel-art archer sprites (scene-local board pixels, clipped to the scene) */
    drawArcher(now, L);
  }
  function drawNarrowPanel(now, L) {
    /* bezel background for the panel area */
    const pat = getBezelPattern();
    if (pat) { ctx.fillStyle = pat; ctx.fillRect(0, L.scene.h, L.Wc, L.Hc - L.scene.h); }
    else { ctx.fillStyle = "#1a6b40"; ctx.fillRect(0, L.scene.h, L.Wc, L.Hc - L.scene.h); }
    ctx.fillStyle = "rgba(0,0,0,0.28)";
    ctx.fillRect(0, L.scene.h, L.Wc, 2);
    drawSummaryNarrow(L.summary);
    const cur = displaySet();
    for (let i = 0; i < 3; i++) drawRoundNarrow(L.rounds[i], i, i === cur && A.phase !== "done");
    drawConsoleNarrow(now, L);
  }

  /* ================= v5.1 pixel-art archer (16-bit sprite poses) =================
     배경과 같은 화풍의 도트 스프라이트 3장을 같은 발/골반 기준점(장면 좌표)에 겹쳐 그립니다.
     프레임마다 새로 그리지 않고, 아주 약한 호흡·떨림·반동만 좌표에 더합니다. */
  function sstep(a, b, x) { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
  function archerState(now) {
    if (A.drawing) {
      const p = Math.max(0, Math.min(1, A.power));
      if (p < 0.22) {
        /* 활을 막 들기 시작한 순간: 대기 자세에서 아주 살짝 들썩인다 */
        return { key: "idle", dx: 0, dy: Math.sin(now * 27) * 1.1 * p };
      }
      /* 당김 자세: 0.22~0.58 구간에서 자세가 완전히 올라오며 12px 정도 떠오른다 */
      const rise = 1 - sstep(0.22, 0.58, p);
      const over = Math.max(0, now - A.drawStart - DRAW_TIME);
      const jit = Math.min(1, over / 2.4);
      const shake = 0.45 + 2.6 * jit * jit;
      const sx = Math.sin(now * 39.0) * shake + Math.sin(now * 23.0) * shake * 0.4;
      const sy = Math.cos(now * 34.0) * shake * 0.7;
      return { key: "draw", dx: sx, dy: rise * 12 + sy };
    }
    if (A.release) {
      const tau = now - A.release.t0;
      if (A.phase === "flight" || A.phase === "wait" || A.phase === "done") {
        if (tau < 0.42) {
          /* 발사 반동: 뒤로 살짝 젖혀졌다가 잔진동이 가라앉는다 */
          const kick = tau < 0.16 ? Math.sin(Math.min(1, tau / 0.16) * Math.PI) : 0;
          const decay = Math.exp(-tau * 11);
          return {
            key: "release",
            dx: -kick * 4 + Math.sin(tau * 72) * 2.2 * decay,
            dy: -kick * 1.5 + Math.cos(tau * 58) * 1.8 * decay
          };
        }
        A.release = null; /* 반동 끝 → 대기 자세 */
      } else {
        A.release = null;
      }
    }
    return { key: "idle", dx: 0, dy: Math.sin(now * 1.55) * 1.6 };
  }
  function drawArcher(now, L) {
    if (!L) return;
    const sc = L.scene.sc;
    ctx.save();
    ctx.beginPath();
    ctx.rect(L.scene.x, L.scene.y, L.scene.w, L.scene.h);
    ctx.clip();
    ctx.translate(L.scene.x, L.scene.y);
    ctx.scale(sc, sc);
    drawArcherBody(now);
    ctx.restore();
  }
  function drawArcherBody(now) {
    const st = archerState(now);
    const s = SPR[st.key] || SPR.idle;
    if (!s || !s.ok) return;
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(s.img, s.x + st.dx, s.y + st.dy);
    ctx.restore();
  }

  /* ================= scene overlays ================= */
  function lightStates(now) {
    const aimReady = A.phase === "aim" && !A.drawing;
    const drawing = A.drawing;
    /* 초록: 조준 가능(깜빡임) / 주황: 활을 당기는 중 — 유지 한도가 가까워지면 빠르게 깜빡임 */
    const g = aimReady ? 0.72 + 0.28 * (0.5 + 0.5 * Math.sin(now * 5.2)) : 0;
    let a = 0;
    if (drawing) {
      const held = now - A.drawStart;
      if (held > HOLD_LIMIT - 1.5) a = Math.sin(now * 34) > 0 ? 1 : 0.12;
      else a = 0.80 + 0.20 * Math.sin(now * 9);
    }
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
    /* v4.9: 발사한 화살이 꽂힌 좌표에 기울어진 자루·깃털·그림자와 함께 박혀 있습니다.
       자루는 사수(왼쪽 아래) 쪽으로 비스듬히 뻗칩니다: 방향 (-0.74, +0.67) */
    const t = L.tgt, sc = L.scene.sc;
    const DX = -0.74, DY = 0.67;
    for (const h of A.holes) {
      const x = t.x + h.x * t.R, y = t.y + h.y * t.R;
      const age = now - (h.fresh || 0);
      const pop = age < 0.22 ? 1 + (0.22 - age) * 2.2 : 1;
      const len = t.R * 0.40 * pop;
      const tx = x + DX * len, ty = y + DY * len;
      const nx = 0.67, ny = 0.74; /* perpendicular to shaft */
      ctx.save();
      ctx.lineCap = "round";
      /* drop shadow */
      ctx.strokeStyle = "rgba(0,0,0,0.28)"; ctx.lineWidth = Math.max(2.6, t.R * 0.062);
      ctx.beginPath(); ctx.moveTo(x + 2.2, y + 3.2); ctx.lineTo(tx + 2.2, ty + 3.2); ctx.stroke();
      /* shaft outline + wood */
      ctx.strokeStyle = "#241508"; ctx.lineWidth = Math.max(2.6, t.R * 0.060);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(tx, ty); ctx.stroke();
      ctx.strokeStyle = "#d9a85e"; ctx.lineWidth = Math.max(1.5, t.R * 0.032);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(tx, ty); ctx.stroke();
      /* fletching: two feathers near the tail */
      const fx0 = tx - DX * 4, fy0 = ty - DY * 4;
      const fl = len * 0.30, fw = Math.max(3.2, t.R * 0.085);
      const colA = h.score >= 10 ? "#ffd400" : h.score > 0 ? "#e53935" : "#9aa0aa";
      const colB = h.score >= 10 ? "#fff3a8" : "#f4efe2";
      for (const sgn of [-1, 1]) {
        ctx.fillStyle = sgn < 0 ? colA : colB;
        ctx.beginPath();
        ctx.moveTo(fx0 - DX * fl, fy0 - DY * fl);
        ctx.lineTo(fx0 + sgn * nx * fw, fy0 + sgn * ny * fw);
        ctx.lineTo(fx0 - DX * fl * 0.55 + sgn * nx * fw * 0.9, fy0 - DY * fl * 0.55 + sgn * ny * fw * 0.9);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = "rgba(30,16,6,0.55)"; ctx.lineWidth = 1; ctx.stroke();
      }
      /* nock cap */
      ctx.fillStyle = "#2a180c"; ctx.beginPath(); ctx.arc(tx, ty, Math.max(1.8, t.R * 0.035), 0, Math.PI * 2); ctx.fill();
      /* entry hole */
      const hr = Math.max(2.2, t.R * 0.052);
      ctx.fillStyle = "#141010";
      ctx.beginPath(); ctx.arc(x, y, hr * pop, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.82)"; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.arc(x, y, hr * pop + 1.4, 0, Math.PI * 2); ctx.stroke();
      /* fresh impact sparkle */
      if (age < 0.18) {
        ctx.strokeStyle = `rgba(255,246,190,${(0.85 * (1 - age / 0.18)).toFixed(3)})`;
        ctx.lineWidth = 1.6;
        for (let i = 0; i < 6; i++) {
          const ang = i * Math.PI / 3 + 0.3, r0 = hr + 2 + age * 30, r1 = r0 + 5;
          ctx.beginPath(); ctx.moveTo(x + Math.cos(ang) * r0, y + Math.sin(ang) * r0);
          ctx.lineTo(x + Math.cos(ang) * r1, y + Math.sin(ang) * r1); ctx.stroke();
        }
      }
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
    /* v4.9 클래식 검은 링 조준선: 흰 헤일로 + 얇은 검정 이중 링 + 작은 중심점 */
    if (A.phase !== "aim" && A.phase !== "idle") return;
    const t = L.tgt;
    const p = reticlePos(now);
    const dist = Math.hypot(p.x - t.x, p.y - t.y) / t.R;
    const hot = dist <= 0.10;
    const r1 = Math.max(7.5, Math.min(13, t.R * 0.165));
    ctx.save();
    ctx.lineCap = "round";
    /* soft golden glow when sitting on the 10 ring */
    if (hot) {
      const gg = ctx.createRadialGradient(p.x, p.y, r1 * 0.4, p.x, p.y, r1 * 2.4);
      gg.addColorStop(0, A.drawing ? "rgba(255,236,140,0.42)" : "rgba(255,255,255,0.22)");
      gg.addColorStop(1, "rgba(255,236,140,0)");
      ctx.fillStyle = gg;
      ctx.beginPath(); ctx.arc(p.x, p.y, r1 * 2.4, 0, Math.PI * 2); ctx.fill();
    }
    /* outer ring: white halo then thin black ring */
    ctx.strokeStyle = "rgba(255,255,255,0.94)"; ctx.lineWidth = Math.max(4.2, r1 * 0.46);
    ctx.beginPath(); ctx.arc(p.x, p.y, r1, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "#0b0b10"; ctx.lineWidth = Math.max(2.0, r1 * 0.21);
    ctx.beginPath(); ctx.arc(p.x, p.y, r1, 0, Math.PI * 2); ctx.stroke();
    /* inner thin ring */
    ctx.strokeStyle = "rgba(255,255,255,0.90)"; ctx.lineWidth = Math.max(2.4, r1 * 0.26);
    ctx.beginPath(); ctx.arc(p.x, p.y, r1 * 0.46, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "#0b0b10"; ctx.lineWidth = Math.max(1.2, r1 * 0.115);
    ctx.beginPath(); ctx.arc(p.x, p.y, r1 * 0.46, 0, Math.PI * 2); ctx.stroke();
    /* tiny centre dot */
    ctx.fillStyle = "rgba(255,255,255,0.95)";
    ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(1.9, r1 * 0.22), 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#0b0b10";
    ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(1.1, r1 * 0.115), 0, Math.PI * 2); ctx.fill();
    /* tiny inner ticks (N/E/S/W) between inner ring and outer ring */
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const a0 = r1 * 0.60, a1 = r1 * 0.82;
      ctx.strokeStyle = "rgba(255,255,255,0.9)"; ctx.lineWidth = Math.max(2.2, r1 * 0.22);
      ctx.beginPath(); ctx.moveTo(p.x + dx * a0, p.y + dy * a0); ctx.lineTo(p.x + dx * a1, p.y + dy * a1); ctx.stroke();
      ctx.strokeStyle = "#0b0b10"; ctx.lineWidth = Math.max(1.2, r1 * 0.10);
      ctx.beginPath(); ctx.moveTo(p.x + dx * a0, p.y + dy * a0); ctx.lineTo(p.x + dx * a1, p.y + dy * a1); ctx.stroke();
    }
    /* tension arc outside the ring while drawing */
    if (A.drawing) {
      const over = Math.max(0, now - A.drawStart - DRAW_TIME);
      const col = over > STRAIN_RED ? "rgba(255,96,70,0.95)" : A.power >= 0.999 ? "rgba(96,232,110,0.95)" : "rgba(255,255,255,0.75)";
      ctx.strokeStyle = "rgba(0,0,0,0.35)"; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(p.x, p.y, r1 * 1.72, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, A.power)); ctx.stroke();
      ctx.strokeStyle = col; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(p.x, p.y, r1 * 1.72, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, A.power)); ctx.stroke();
    }
    /* gentle pulsing hint before drawing */
    if (!A.drawing && A.phase === "aim") {
      const ph = (now * 0.9) % 1;
      ctx.strokeStyle = `rgba(0,0,0,${(0.34 * (1 - ph)).toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(p.x, p.y, r1 * 1.55 + ph * r1 * 0.9, 0, Math.PI * 2); ctx.stroke();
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
    if (L.mode !== "wide") drawNarrowPanel(now, L);
    /* v5.2: 10점 명중 화면 흔들림 — 장면(좁은 화면) 또는 보드 전체(넓은 화면)를 흔들며 그린다.
       가장자리가 드러나지 않도록 흔들림 크기에 맞춰 아주 살짝 확대(펀치 줌)한다. */
    const sh = shakeAt(now);
    let shaken = false;
    if (sh.k > 0) {
      const clip = L.mode === "wide" ? { x: 0, y: 0, w: A.w, h: A.h } : { x: L.scene.x, y: L.scene.y, w: L.scene.w, h: L.scene.h };
      const z = 1 + Math.max(2 * sh.ax / clip.w, 2 * sh.ay / clip.h) * sh.k * 1.2;
      const cx = clip.x + clip.w / 2, cy = clip.y + clip.h / 2;
      ctx.save();
      ctx.beginPath(); ctx.rect(clip.x, clip.y, clip.w, clip.h); ctx.clip();
      ctx.translate(sh.x, sh.y);
      ctx.translate(cx, cy); ctx.scale(z, z); ctx.translate(-cx, -cy);
      shaken = true;
    }
    if (L.mode === "wide") drawWide(now, L);
    else drawNarrowScene(now, L);
    drawLights(now, L);
    drawHoles(now, L);
    drawFlash(now, L);
    drawFlight(now, L);
    drawReticle(now, L);
    drawPopups(now, L);
    if (shaken) ctx.restore();
  }

  function update(now) {
    const dt = A.lastNow > 0 ? Math.min(0.05, Math.max(0.001, now - A.lastNow)) : 0.016;
    A.lastNow = now;
    if (A.drawing) {
      /* 끌기 추적: 목표 지점으로 묵직하게 따라가며 활시위 무게를 느끼게 한다 (v5.4 AIM_TAU 0.11초) */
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
      A.release = null;
      A.shake = null;
      A.roundBanner = null;
      A.lastShot = null;
      A.lastVoice = null;
      A.drawing = false;
      A.power = 0;
      A.wind = 0;
      A.needAimReset = true;
      loadBest();
      updateHud();
      setStatus("🏹 활쏘기 — 화면을 누른 채 끌어 조준선을 옮기고, 힘이 찬 순간 놓으세요");
    }
  };
  window.Archery = Api;
  window.Archery._state = () => A;
  window.Archery._assetsReady = () => imgReady && sprReady();
  window.Archery._reticle = (now, powerOverride) => reticlePos(now === undefined ? performance.now() / 1000 : now, powerOverride);
  window.Archery._shake = (now) => shakeAt(now === undefined ? performance.now() / 1000 : now);
  window.Archery._target = () => {
    const L = A.layout;
    if (!L) return null;
    return { cx: L.tgt.x, cy: L.tgt.y, R: L.tgt.R, w: A.w, h: A.h, mode: L.mode, scene: { x: L.scene.x, y: L.scene.y, w: L.scene.w, h: L.scene.h } };
  };
  window.Archery._layout = () => A.layout;
  window.Archery._sprite = () => archerState(performance.now() / 1000);
  window.Archery._spritesReady = () => ({ idle: SPR.idle.ok, draw: SPR.draw.ok, release: SPR.release.ok });
  window.Archery._voices = () => ({ unlocked: voicesUnlocked, last: A.lastVoice, keys: VOICE_KEYS.slice() });
  if (window.makeWin98Draggable) window.makeWin98Draggable(win, win.querySelector(".title-bar"));
  loadBest();
  updateHud();
})();
