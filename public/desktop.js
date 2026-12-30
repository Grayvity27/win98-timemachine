/* ===== Win98 Web Time Machine desktop ===== */
let PRESETS = [];
let DATES = {};
let currentSite = null;

const $ = (id) => document.getElementById(id);
const urlInput = $("urlInput"), dateInput = $("dateInput");
const favMenu = $("favMenu"), progFavTree = $("progFavTree"), favSidebar = $("favSidebar");
const favToggleBtn = $("favToggleBtn"), welcomeFavGrid = $("welcomeFavGrid");
const metaBar = $("metaBar"), snapshotBar = $("snapshotBar"), originLink = $("originLink");
const welcomeScreen = $("welcomeScreen"), previewFrame = $("previewFrame"), frameScroller = $("frameScroller");
const zoomControls = $("zoomControls"), statusText = $("statusText"), windowTitle = $("windowTitle");
const ieWindow = $("ieWindow"), startMenu = $("startMenu"), progFlyout = $("progFlyout");
const selYear = $("selYear"), selMonth = $("selMonth"), selDay = $("selDay"), dateLoading = $("dateLoading");
const dateBar = $("dateBar");

/* ---------- audio / sfx ---------- */
let audioCtx = null, sfxOn = true, startupPlayed = false;
const BOOTED_KEY = "win98_booted"; /* 이번 탭 세션에서 이미 부팅을 마쳤는지 (부팅 화면 재생 방지) */
/* 절전 모드 화면보호기 영상이 작업표시줄 '소리/꺼짐' 상태를 따를 수 있게 공개 */
window.isSfxOn = () => sfxOn;
window.__win98Muted = false;
function ensureAudio() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) audioCtx = new AC();
  }
  if (audioCtx && audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
  return audioCtx;
}
function playClickSfx(soft) {
  if (!sfxOn) return;
  const ctx = ensureAudio(); if (!ctx) return;
  const go = () => {
    const now = ctx.currentTime;
    const bufSize = Math.floor(ctx.sampleRate * 0.025);
    const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.0045));
    const noise = ctx.createBufferSource(); noise.buffer = buf;
    const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.setValueAtTime(soft ? 1700 : 2200, now); bp.Q.setValueAtTime(1.2, now);
    const ng = ctx.createGain(); ng.gain.setValueAtTime(soft ? 0.45 : 0.65, now);
    noise.connect(bp); bp.connect(ng); ng.connect(ctx.destination); noise.start(now);
    const osc = ctx.createOscillator(), og = ctx.createGain();
    osc.type = "triangle"; osc.frequency.setValueAtTime(soft ? 760 : 950, now);
    osc.frequency.exponentialRampToValueAtTime(soft ? 180 : 220, now + 0.022);
    og.gain.setValueAtTime(soft ? 0.25 : 0.35, now); og.gain.exponentialRampToValueAtTime(0.001, now + 0.025);
    osc.connect(og); og.connect(ctx.destination); osc.start(now); osc.stop(now + 0.028);
  };
  if (ctx.state === "suspended") ctx.resume().then(go).catch(() => {}); else go();
}
function playTone(freqs, dur, type) {
  if (!sfxOn) return;
  const ctx = ensureAudio(); if (!ctx) return;
  try {
    const now = ctx.currentTime;
    freqs.forEach((f, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type || "square"; o.frequency.value = f;
      const t = now + (i * dur * 0.75);
      g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + dur);
    });
  } catch {}
}
window.playClickSfx = playClickSfx;
window.playTone = playTone;

/* ---------- 🐦 v6.1: 실제 녹음 CC0 새 울음소리 (합성 아님) ----------
   public/sfx/bird-*.mp3 — Freesound CC0 1.0 실제 녹음 (상세 출처는 updates.json·보고서 참고) */
const BIRD_FOLDER_NAMES = ["직박구리", "부엉이", "참새", "까치", "제비", "딱따구리", "뻐꾸기", "비둘기"];
const BIRD_SFX = {
  "직박구리": "/sfx/bird-bulbul.mp3",
  "부엉이": "/sfx/bird-owl.mp3",
  "참새": "/sfx/bird-sparrow.mp3",
  "까치": "/sfx/bird-magpie.mp3",
  "제비": "/sfx/bird-swallow.mp3",
  "딱따구리": "/sfx/bird-woodpecker.mp3",
  "뻐꾸기": "/sfx/bird-cuckoo.mp3",
  "비둘기": "/sfx/bird-pigeon.mp3"
};
let lastBirdSfx = null;
const birdRawBuf = {}, birdDecoded = {}, birdLoading = {};
const birdAudioPool = {}; /* v10.5: HTMLAudioElement 폴백·iOS 잠금 해제용 풀 */
function birdKeyForName(name) {
  const s = String(name == null ? "" : name);
  let best = null, bestLen = 0;
  Object.keys(BIRD_SFX).forEach((k) => {
    if (s.indexOf(k) !== -1 && k.length > bestLen) { best = k; bestLen = k.length; }
  });
  return best;
}
function ensureBirdAudioPool() {
  Object.keys(BIRD_SFX).forEach((k) => {
    if (birdAudioPool[k]) return;
    try {
      const a = new Audio(BIRD_SFX[k]);
      a.preload = "auto";
      a.setAttribute("playsinline", "");
      try { a.load(); } catch {}
      birdAudioPool[k] = a;
    } catch {}
  });
}
function prefetchBirdSfx() {
  ensureBirdAudioPool();
  Object.keys(BIRD_SFX).forEach((k) => {
    if (birdRawBuf[k]) return;
    birdRawBuf[k] = fetch(BIRD_SFX[k]).then((r) => (r.ok ? r.arrayBuffer() : null)).catch(() => null);
  });
}
function decodeBirdBuffer(ctx, key) {
  if (birdDecoded[key]) return Promise.resolve(birdDecoded[key]);
  if (birdLoading[key]) return birdLoading[key];
  const rawP = birdRawBuf[key] || (birdRawBuf[key] = fetch(BIRD_SFX[key]).then((r) => (r.ok ? r.arrayBuffer() : null)).catch(() => null));
  birdLoading[key] = rawP.then((ab) => {
    if (!ab) return null;
    return new Promise((resolve) => {
      let done = false;
      const fin = (buf) => { if (!done) { done = true; birdDecoded[key] = buf || null; resolve(buf || null); } };
      try {
        const p = ctx.decodeAudioData(ab.slice(0), fin, () => fin(null));
        if (p && typeof p.then === "function") p.then(fin, () => fin(null));
      } catch { fin(null); }
    });
  }).catch(() => null);
  return birdLoading[key];
}
/* v10.5 — iOS Safari 새소리 무음 버그 수정
   원인: 빈 바탕화면 더블탭 → setTimeout(30ms) 뒤에 createBirdFolder → playBirdSfx 가 '사용자 제스처 처리 밖'에서
   실행됐다. iOS Safari 는 AudioContext.resume()·<audio>.play() 를 사용자 제스처 안에서만 허용하므로
   AudioContext 가 suspended 로 남거나 resume 이 거부돼 소리가 통째로 나지 않았다.
   해결: ① 첫 터치/클릭(pointerdown·touchend·click·keydown, 캡처)에서 AudioContext 와 풀 오디오를 미리 잠금 해제
        ② 미리 받아 둔 8종을 그 자리에서 decodeAudioData 로 캐시
        ③ 폴더 생성은 setTimeout 없이 pointerup 안에서 바로 실행(제스처 동기)
        ④ playBirdSfx 는 디코드 버퍼가 있으면 즉시 재생, 아직이면 미리 만들어 둔 <audio> 로 지연 0 재생 */
let birdAudioUnlocked = false;
function unlockBirdAudio() {
  const ctx = ensureAudio();
  if (ctx) {
    if (ctx.state === "suspended") { try { ctx.resume().catch(() => {}); } catch {} }
    try { const b = ctx.createBuffer(1, 1, ctx.sampleRate || 44100); const s = ctx.createBufferSource(); s.buffer = b; s.connect(ctx.destination); s.start(0); } catch {}
    Object.keys(BIRD_SFX).forEach((k) => { if (!birdDecoded[k]) decodeBirdBuffer(ctx, k).catch(() => null); });
  }
  if (!birdAudioUnlocked) {
    birdAudioUnlocked = true;
    Object.keys(birdAudioPool).forEach((k) => {
      const a = birdAudioPool[k];
      if (!a || a.__unlocked) return;
      try {
        a.muted = true;
        const p = a.play();
        const done = () => { try { a.pause(); a.currentTime = 0; a.muted = false; a.__unlocked = true; } catch {} };
        if (p && typeof p.then === "function") p.then(done, () => { try { a.muted = false; } catch {} });
        else done();
      } catch { try { a.muted = false; } catch {} }
    });
  }
}
["pointerdown", "touchend", "click", "keydown"].forEach((ev) => {
  window.addEventListener(ev, () => { try { unlockBirdAudio(); } catch {} }, { capture: true, passive: true });
});
function playBirdSfx(key) {
  const url = BIRD_SFX[key];
  if (!url) return false;
  const muted = !sfxOn || !!window.__win98Muted || (typeof window.isSfxOn === "function" && !window.isSfxOn());
  lastBirdSfx = { key: key, url: url, time: Date.now(), muted: muted, via: null, ok: false, err: "" };
  window.__lastBirdSfx = lastBirdSfx;
  if (muted) return false;
  const rec = lastBirdSfx;
  const viaAudioEl = () => {
    try {
      let a = birdAudioPool[key];
      if (!a) { a = birdAudioPool[key] = new Audio(url); a.preload = "auto"; }
      try { a.pause(); a.currentTime = 0; } catch {}
      a.muted = false; a.volume = 0.9;
      rec.via = "audio-el";
      const p = a.play();
      if (p && typeof p.then === "function") p.then(() => { rec.ok = true; }, (e) => { rec.err = String((e && e.message) || e); });
      else rec.ok = true;
      return true;
    } catch (e) { rec.err = String((e && e.message) || e); return false; }
  };
  const ctx = ensureAudio();
  if (!ctx) return viaAudioEl();
  if (ctx.state === "suspended") { try { ctx.resume().catch(() => {}); } catch {} }
  const startBuf = (buf) => {
    if (!buf) return viaAudioEl();
    try {
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const g = ctx.createGain();
      g.gain.value = 0.9;
      src.connect(g); g.connect(ctx.destination);
      src.start(0);
      rec.via = "webaudio"; rec.ok = true;
      return true;
    } catch (e) { rec.err = String((e && e.message) || e); return viaAudioEl(); }
  };
  if (birdDecoded[key]) return startBuf(birdDecoded[key]);
  /* 디코드 전이면 지금 바로 <audio> 로 제스처 안에서 재생하고, 디코드는 다음 번을 위해 백그라운드로 */
  decodeBirdBuffer(ctx, key).then((buf) => { if (buf && !birdDecoded[key]) birdDecoded[key] = buf; }).catch(() => null);
  return viaAudioEl();
}
window.playBirdSfx = playBirdSfx;
window.birdKeyForName = birdKeyForName;

/* BIOS POST 사운드: public/sfx/bios-drive.mp3 (Wikimedia Commons "Floppy drive sounds.ogg" by AlepouTheFox, CC0 1.0, 15.38–16.60초 구간을 다듬어 사용) + public/sfx/bios-beep.mp3 (1kHz PC 스피커 POST 비프 합성) */
const BIOS_BEEP_URL = "/sfx/bios-beep.mp3", BIOS_DRIVE_URL = "/sfx/bios-drive.mp3";
let biosRawPromise = null, biosDecoded = null;
function preloadBiosSfx() {
  if (biosRawPromise) return biosRawPromise;
  const get = (u) => fetch(u).then((r) => (r.ok ? r.arrayBuffer() : null)).catch(() => null);
  biosRawPromise = Promise.all([get(BIOS_BEEP_URL), get(BIOS_DRIVE_URL), get("/boot.mp3")])
    .then(([beep, drive, chime]) => ({ beep, drive, chime }));
  return biosRawPromise;
}
function decodeRawAudio(ctx, ab) {
  if (!ctx || !ab) return Promise.resolve(null);
  return new Promise((resolve) => {
    let done = false;
    const fin = (buf) => { if (!done) { done = true; resolve(buf || null); } };
    try {
      const p = ctx.decodeAudioData(ab.slice(0), fin, () => fin(null));
      if (p && typeof p.then === "function") p.then(fin, () => fin(null));
    } catch { fin(null); }
  });
}
function getBiosAssets(ctx) {
  if (biosDecoded) return Promise.resolve(biosDecoded);
  return preloadBiosSfx().then(async (raw) => {
    const [beep, drive, chime] = await Promise.all([
      decodeRawAudio(ctx, raw.beep), decodeRawAudio(ctx, raw.drive), decodeRawAudio(ctx, raw.chime)
    ]);
    biosDecoded = { beep, drive, chime };
    return biosDecoded;
  }).catch(() => null);
}

function playStartupChime() {
  if (!sfxOn || startupPlayed) return;
  startupPlayed = true;
  const ba = $("bootAudio");
  /* iOS에서 <audio>.play()가 막혔을 때를 위한 대비: '전원 켜기' 클릭으로 잠금 해제된 AudioContext로 부팅음을 직접 재생 */
  const viaWebAudio = () => {
    const ctx = audioCtx; if (!ctx || !sfxOn) return;
    getBiosAssets(ctx).then((a) => {
      if (!a || !a.chime || !sfxOn) return;
      try { const src = ctx.createBufferSource(); src.buffer = a.chime; src.connect(ctx.destination); src.start(); } catch {}
    });
  };
  if (!ba) { viaWebAudio(); return; }
  try {
    ba.currentTime = 0;
    const p = ba.play();
    if (p && typeof p.then === "function") p.then(() => {}, () => viaWebAudio());
  } catch { viaWebAudio(); }
}

/* ---------- touch cursor + click animation ---------- */
/* Authentic Windows 98 pointer bitmaps (32x32 canvas, shown at 34px → arrow ≈20px tall) */
const touchCursor = $("touchCursor"), cursorUse = $("cursorUse");
const CURSOR_SCALE = 34 / 32;
const CURSOR_DEFS = {
  arrow: { href: "#ic-cursor", hx: 0, hy: 0 },
  hand:  { href: "#ic-cursor-hand", hx: 5, hy: 0 },
  wait:  { href: "#ic-cursor-wait", hx: 6, hy: 10 },
  text:  { href: "#ic-cursor-text", hx: 4, hy: 8 },
};
let lastPointerType = "mouse";
let lastDown = { x: innerWidth / 2, y: innerHeight / 2 };
let cursorHideTimer = null;
let cursorPos = { x: innerWidth * 0.2, y: innerHeight * 0.2 };
let cursorShown = false;
let cursorDown = false;
let cursorKind = "arrow";
let cursorBusy = 0;
let touchPressed = false;

function cursorKindAt(x, y) {
  if (cursorBusy > 0) return "wait";
  const el = document.elementFromPoint(x, y);
  if (!el) return "arrow";
  if (el.closest("input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit]):not([type=file]), textarea")) return "text";
  if (el.closest("button, a[href], .desk-icon, .tree-row, .snap-chip, label, select, [role='button']")) return "hand";
  return "arrow";
}
function placeCursor(x, y, down) {
  cursorPos = { x, y };
  cursorDown = !!down;
  const d = CURSOR_DEFS[cursorKind] || CURSOR_DEFS.arrow;
  const hx = d.hx * CURSOR_SCALE, hy = d.hy * CURSOR_SCALE;
  touchCursor.style.transformOrigin = `${hx}px ${hy}px`;
  touchCursor.style.transform = `translate(${x - hx}px, ${y - hy}px) scale(${cursorDown ? 0.88 : 1})`;
}
function setCursorKind(kind) {
  if (!CURSOR_DEFS[kind]) kind = "arrow";
  if (kind === cursorKind) return;
  cursorKind = kind;
  cursorUse.setAttribute("href", CURSOR_DEFS[kind].href);
  if (cursorShown) placeCursor(cursorPos.x, cursorPos.y, cursorDown);
}
function armCursorHide() {
  clearTimeout(cursorHideTimer);
  cursorHideTimer = setTimeout(() => { touchCursor.classList.remove("show"); cursorShown = false; }, 1600);
}
function showCursor(x, y, down) {
  placeCursor(x, y, down);
  touchCursor.classList.add("show");
  cursorShown = true;
  armCursorHide();
}
function moveCursor(x, y) {
  setCursorKind(cursorKindAt(x, y));
  placeCursor(x, y, cursorDown);
  if (!cursorShown) { touchCursor.classList.add("show"); cursorShown = true; }
  armCursorHide();
}
function clickVisual(x, y) {
  setCursorKind(cursorKindAt(x, y));
  showCursor(x, y, true);
  playClickSfx(false);
  setTimeout(() => showCursor(x, y, false), 95);
}
/* Loading (hourglass) state — also switches the desktop mouse cursor via body.loading */
function setCursorBusy(on) {
  cursorBusy = Math.max(0, cursorBusy + (on ? 1 : -1));
  document.body.classList.toggle("loading", cursorBusy > 0);
  if (cursorShown) setCursorKind(cursorKindAt(cursorPos.x, cursorPos.y));
}

document.addEventListener("pointerdown", (e) => {
  lastPointerType = e.pointerType || "mouse";
  lastDown = { x: e.clientX, y: e.clientY };
  if (lastPointerType === "touch") {
    touchPressed = true;
    setCursorKind(cursorKindAt(e.clientX, e.clientY));
    const d = CURSOR_DEFS[cursorKind] || CURSOR_DEFS.arrow;
    const hx = d.hx * CURSOR_SCALE, hy = d.hy * CURSOR_SCALE;
    /* bring cursor to touch spot from a little offset like a real mouse */
    const ox = e.clientX - hx - 9, oy = e.clientY - hy - 6;
    touchCursor.classList.add("approach", "show");
    touchCursor.style.transformOrigin = `${hx}px ${hy}px`;
    touchCursor.style.transform = `translate(${ox}px, ${oy}px) scale(1)`;
    cursorShown = true;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        touchCursor.classList.remove("approach");
        showCursor(e.clientX, e.clientY, touchPressed);
      });
    });
    if (!startupPlayed) {
      /* BIOS 전원 게이트/부팅 중에는 부팅음을 직접 울리지 않음(전원 버튼 클릭→POST→스플래시 때 재생) */
      const bov = $("bootOverlay");
      const onBiosGate = bov && !bov.classList.contains("hidden") && !bov.classList.contains("booting") && !bov.classList.contains("fading");
      if (!onBiosGate) playStartupChime();
    }
  }
}, { capture: true, passive: true });

document.addEventListener("pointermove", (e) => {
  if (iconDrag && iconDrag.moved) return; /* 아이콘 끌기 중에는 커서를 따라다니지 않음 */
  if (lastPointerType === "touch" && e.pointerType === "touch") moveCursor(e.clientX, e.clientY);
}, { passive: true });

document.addEventListener("pointerup", (e) => {
  if (e.pointerType === "touch") {
    touchPressed = false;
    setCursorKind(cursorKindAt(e.clientX, e.clientY));
    placeCursor(e.clientX, e.clientY, false);
    armCursorHide();
  }
}, { passive: true });
document.addEventListener("pointercancel", (e) => {
  if (e.pointerType === "touch") {
    touchPressed = false;
    placeCursor(cursorPos.x, cursorPos.y, false);
    armCursorHide();
  }
}, { passive: true });

let synthClick = false;
function animateTouchActivate(el) {
  const x = lastDown.x, y = lastDown.y;
  const isDeskIcon = el.classList.contains("desk-icon") && !!el.closest("#desktopIcons");
  clickVisual(x, y);
  if (isDeskIcon) {
    /* Win98-style double click on desktop icons */
    setTimeout(() => {
      if (!sfxOn) return;
      playClickSfx(true);
      showCursor(x, y, true);
      setTimeout(() => showCursor(x, y, false), 80);
    }, 130);
    setTimeout(() => handleOpen(el.dataset.open), 280);
  } else {
    setTimeout(() => {
      synthClick = true;
      try { el.click(); } finally { setTimeout(() => { synthClick = false; }, 0); }
    }, 115);
  }
}

document.addEventListener("click", (e) => {
  if (clickSuppressed()) {
    if (e.target.closest("#deskIconMenu, #bulkBar, #bulkPickerOverlay")) { /* v12.5 — 길게 누르기 메뉴·선택 바는 직후에도 정상 동작 */ }
    else {
      suppressClickUntil = 0;
      if (e.target.closest("button, a, .tree-row, .desk-icon")) { e.preventDefault(); e.stopPropagation(); return; }
    }
  }
  if (synthClick) return;
  if (lastPointerType !== "touch") return;
  /* v12.5 — 한 손 선택 모드: 아이콘을 탭하면 앱을 열지 않고 체크만 토글 */
  if (bulkSelectMode) {
    const bulkIc = e.target.closest("#desktopIcons > .desk-icon");
    if (bulkIc) { e.preventDefault(); e.stopPropagation(); toggleBulkSelection(bulkIc); return; }
    if (e.target.closest("#bulkBar, #bulkPickerOverlay, #deskIconMenu")) return;
  }
  if (e.target.closest("input, select, textarea, iframe, #mineWindow, #fcWindow, #podoWindow, #mpWindow, #realWindow, #gostopWindow, #archeryWindow, #pichonkunWindow, #apocalypseWindow, #ttWindow, #wallpaperAlbumBtn")) return;
  const el = e.target.closest("button, a, .tree-row, .desk-icon");
  if (!el) return;
  e.preventDefault();
  e.stopPropagation();
  animateTouchActivate(el);
}, true);

document.addEventListener("gesturestart", (e) => e.preventDefault());
document.addEventListener("dblclick", (e) => e.preventDefault(), { passive: false });

/* ---------- desktop icons (mouse) — 위임 처리(폴더 아이콘·되돌린 아이콘도 동일 동작) ---------- */
document.addEventListener("click", (e) => {
  if (lastPointerType === "touch") return;
  if (clickSuppressed()) return; /* v6.4: 길게 누르기 이름 바꾸기 뒤 따라오는 클릭 무시 */
  const ic = e.target.closest("#desktopIcons > .desk-icon");
  if (!ic) return;
  if (bulkSelectMode) { toggleBulkSelection(ic); return; }
  document.querySelectorAll("#desktopIcons > .desk-icon.selected").forEach(x => x.classList.remove("selected"));
  ic.classList.add("selected");
  playClickSfx(true);
});
document.addEventListener("dblclick", (e) => {
  if (clickSuppressed()) return;
  if (bulkSelectMode) return;
  const ic = e.target.closest("#desktopIcons > .desk-icon");
  if (!ic) return;
  e.preventDefault();
  handleOpen(ic.dataset.open);
});

/* ---------- free desktop icon drag & drop + persistence ---------- */
const ICON_POS_KEY = "win98_desktop_icon_positions_v1";
const ICON_DRAG_START = 8;
let iconPositions = {};
let iconDrag = null;
let suppressClickUntil = 0;
let iconArrangeTimer = null;
let iconFixTimer1 = null, iconFixTimer2 = null;
/* v12.5 — 🧩 아이콘 여러 개 묶기: 아이폰식 멀티터치 스택 · 한 손 선택 모드 */
let bulkSelectMode = false;
const bulkSelection = new Set();
let iconLp = null; /* { timer, icon, pointerId } — 아이콘 길게 누르기 메뉴 대기 */
let iconMenuTarget = null;

/* 겹침 판정 규칙: 아이콘 면적의 18% 넘게 겹치면 '가려졌다'고 보고 비켜 놓는다.
   기본 격자 배치(사이 간격 2~3px)는 겹침이 0%라 그대로 둔다. */
const ICON_COLLIDE_RATIO = 0.18;
const ICON_FREE_PAD = 2; /* 비켜 놓을 빈 자리를 고를 때 다른 아이콘과 최소 이만큼은 띄운다 */

function clickSuppressed() { return Date.now() < suppressClickUntil; }
function suppressClicksBriefly(ms) { suppressClickUntil = Date.now() + (ms || 350); }
function desktopIconEls() { return Array.from(document.querySelectorAll("#desktopIcons > .desk-icon")); }

function loadIconPositions() {
  const out = {};
  try {
    const j = JSON.parse(localStorage.getItem(ICON_POS_KEY) || "null");
    if (j && typeof j === "object") {
      Object.keys(j).forEach(id => {
        const p = j[id];
        if (p && typeof p === "object" && Number.isFinite(Number(p.left)) && Number.isFinite(Number(p.top))) {
          out[id] = { left: Math.round(Number(p.left)), top: Math.round(Number(p.top)) };
        }
      });
    }
  } catch {}
  return out;
}
function saveIconPositions() {
  try { localStorage.setItem(ICON_POS_KEY, JSON.stringify(iconPositions)); } catch {}
}
/* 기본(자동 흐름) 레이아웃에서 아이콘이 놓인 자리 — transform을 잠시 비우고 잰다 */
function iconHomeRect(icon) {
  const prev = icon.style.transform;
  icon.style.transform = "none";
  const r = icon.getBoundingClientRect();
  icon.style.transform = prev;
  return { left: r.left, top: r.top };
}
function iconDragBounds(icon) {
  const w = icon.offsetWidth || 64, h = icon.offsetHeight || 60;
  const tb = document.querySelector(".taskbar");
  const tbTop = tb ? tb.getBoundingClientRect().top : window.innerHeight - 34;
  return { minLeft: 4, minTop: 4, maxLeft: Math.max(4, window.innerWidth - w - 4), maxTop: Math.max(4, tbTop - h - 4) };
}
/* 화면에 실제로 보이는 레서판다 도우미(#helperDog)의 상자.
   - helper-hidden 이거나 display:none(예: AzIT·피촌쿤 창이 열려 있는 동안)이면 null
   - v6.2: 레서판다는 작업표시줄 위를 스스로 걸어 다니므로, 이 상자로 아이콘을 밀어내거나
     충돌 검사에 쓰지 않는다(아이콘을 영구히 가리지 않고, 아이콘을 끌어다 놓으면 판다가 알아서 비켜 간다).
     디버깅·검증용으로만 남겨 둔다. */
function helperDogRect() {
  const helper = $("officeHelper"), dog = $("helperDog");
  if (!helper || !dog || helper.classList.contains("helper-hidden")) return null;
  const cs = getComputedStyle(helper);
  if (cs.display === "none" || cs.visibility === "hidden" || Number(cs.opacity) === 0) return null;
  const r = dog.getBoundingClientRect();
  if (r.width < 4 || r.height < 4) return null;
  return { left: r.left - 2, top: r.top - 2, right: r.right + 2, bottom: r.bottom + 2 };
}
function iconBoxAt(icon, left, top) {
  const w = icon.offsetWidth || 64, h = icon.offsetHeight || 60;
  return { left, top, right: left + w, bottom: top + h, width: w, height: h };
}
function rectOverlapRatio(box, other) {
  const w = Math.min(box.right, other.right) - Math.max(box.left, other.left);
  const h = Math.min(box.bottom, other.bottom) - Math.max(box.top, other.top);
  if (w <= 0 || h <= 0) return 0;
  const area = (box.right - box.left) * (box.bottom - box.top);
  return area > 0 ? (w * h) / area : 0;
}
function rectsTouch(a, b, pad) {
  const p = pad || 0;
  return a.left < b.right + p && a.right > b.left - p && a.top < b.bottom + p && a.bottom > b.top - p;
}
function clampIconPos(icon, left, top) {
  const b = iconDragBounds(icon);
  let l = Math.max(b.minLeft, Math.min(b.maxLeft, Math.round(left)));
  let t = Math.max(b.minTop, Math.min(b.maxTop, Math.round(top)));
  /* v6.2: 돌아다니는 레서판다는 아이콘을 막지 않는다 — 끌어다 놓은 자리에 그대로 둔다 */
  return { left: l, top: t };
}
function placeIconAt(icon, left, top) {
  const p = clampIconPos(icon, left, top);
  const home = iconHomeRect(icon);
  icon.style.transform = `translate(${p.left - home.left}px, ${p.top - home.top}px)`;
  icon.classList.add("free-pos");
}

/* 이 아이콘 상자가 다른 아이콘과 '크게' 겹치는가 (v6.2: 돌아다니는 레서판다는 제외) */
function iconCollides(icon, left, top) {
  const box = iconBoxAt(icon, left, top);
  const list = desktopIconEls();
  for (let i = 0; i < list.length; i++) {
    const ic = list[i];
    if (ic === icon) continue;
    const r = ic.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) continue;
    if (rectOverlapRatio(box, r) > ICON_COLLIDE_RATIO) return true;
  }
  return false;
}
/* 지금 화면에 놓인 다른 아이콘들의 상자 목록 */
function iconObstacleRects(exceptIcon) {
  const out = [];
  desktopIconEls().forEach(ic => {
    if (ic === exceptIcon) return;
    const r = ic.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) out.push({ left: r.left, top: r.top, right: r.right, bottom: r.bottom });
  });
  return out;
}
/* 가장 가까운 '겹치지 않는 빈 자리' 찾기 — 화면 안(작업표시줄 위)을 벗어나지 않고, 다른 아이콘과 떨어진 자리 */
function findNearestFreeIconSpot(icon, left, top, obstacles) {
  const b = iconDragBounds(icon);
  const start = clampIconPos(icon, left, top);
  const obs = obstacles || iconObstacleRects(icon);
  const freeAt = (l, t) => {
    if (l < b.minLeft || l > b.maxLeft || t < b.minTop || t > b.maxTop) return false;
    const cand = iconBoxAt(icon, l, t);
    for (let i = 0; i < obs.length; i++) if (rectsTouch(cand, obs[i], ICON_FREE_PAD)) return false;
    return true;
  };
  if (freeAt(start.left, start.top)) return start;
  const STEP = 4;
  for (let R = 64; R <= 560; R += 64) {
    let best = null, bestD = Infinity;
    for (let dy = -R; dy <= R; dy += STEP) {
      const ty = start.top + dy;
      if (ty < b.minTop || ty > b.maxTop) continue;
      for (let dx = -R; dx <= R; dx += STEP) {
        const d = dx * dx + dy * dy;
        if (d >= bestD) continue;
        const lx = start.left + dx;
        if (lx < b.minLeft || lx > b.maxLeft) continue;
        if (freeAt(lx, ty)) { best = { left: lx, top: ty }; bestD = d; }
      }
    }
    if (best) return best;
  }
  return start;
}
/* 저장된 위치를 모두 붙인 뒤, 다른 아이콘 밑에 파묻힌 아이콘이 있으면 가장 가까운 빈 자리로 꺼내 준다.
   - 기본 자리(끌지 않은) 아이콘을 먼저 자리 잡게 해서, 남이 끌어다 놓은 아이콘 때문에 밀려나지 않게 한다
   - 고친 위치는 저장해서 다음에 열 때도 그대로 보이게 한다
   - v6.2: 돌아다니는 레서판다는 여기서 제외 — 판다가 움직일 때마다 아이콘을 밀어내지 않는다 */
function ensureDesktopIconsVisible(save) {
  if (iconDrag) return;
  const icons = desktopIconEls();
  if (!icons.length) return;
  const accepted = [];
  const collidesAccepted = (box) => {
    for (let i = 0; i < accepted.length; i++) if (rectOverlapRatio(box, accepted[i]) > ICON_COLLIDE_RATIO) return true;
    return false;
  };
  const accept = (ic) => {
    const r = ic.getBoundingClientRect();
    accepted.push({ left: r.left, top: r.top, right: r.right, bottom: r.bottom });
  };
  let changed = false;
  const ordered = icons.filter(ic => !ic.classList.contains("free-pos"))
    .concat(icons.filter(ic => ic.classList.contains("free-pos")));
  ordered.forEach(ic => {
    const r = ic.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return;
    const box = { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height };
    if (!collidesAccepted(box)) { accept(ic); return; }
    const spot = findNearestFreeIconSpot(ic, Math.round(r.left), Math.round(r.top), iconObstacleRects(ic));
    placeIconAt(ic, spot.left, spot.top);
    iconPositions[ic.id] = { left: spot.left, top: spot.top };
    changed = true;
    accept(ic);
  });
  if (changed && save) saveIconPositions();
}
function refreshStoredIconPositions() {
  desktopIconEls().forEach(ic => {
    const p = iconPositions[ic.id];
    if (p) placeIconAt(ic, p.left, p.top);
    else { ic.style.transform = ""; ic.classList.remove("free-pos"); }
  });
  ensureDesktopIconsVisible(true);
}
/* 바탕 화면 아이콘 정렬 결과를 잠깐 띄우는 토스트 */
let desktopToastTimer = null;
function showDesktopToast(msg) {
  let el = $("desktopToast");
  if (!el) {
    el = document.createElement("div");
    el.id = "desktopToast";
    el.className = "desktop-toast";
    el.setAttribute("role", "status");
    el.setAttribute("aria-live", "polite");
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.classList.remove("show");
  void el.offsetWidth;
  el.classList.add("show");
  clearTimeout(desktopToastTimer);
  desktopToastTimer = setTimeout(() => el.classList.remove("show"), 1900);
}
function resetDesktopIconPositions(announce) {
  iconPositions = {};
  try { localStorage.removeItem(ICON_POS_KEY); } catch {}
  desktopIconEls().forEach(ic => { ic.style.transform = ""; ic.classList.remove("free-pos", "dragging", "selected"); });
  clearTimeout(iconFixTimer1); clearTimeout(iconFixTimer2);
  if (announce && statusText) statusText.textContent = "바탕 화면 아이콘을 기본 위치로 정렬했습니다.";
}
/* 아이콘을 기본 자리로 되돌리며 미끄러지듯 정리 + 살짝 튀는 확인 애니메이션 + 토스트 (제스처·시작메뉴·디스플레이 창 공용) */
function arrangeDesktopIconsNow() {
  const root = $("desktopIcons");
  if (root) {
    root.classList.add("arranging");
    void root.offsetWidth;
    clearTimeout(iconArrangeTimer);
    iconArrangeTimer = setTimeout(() => root.classList.remove("arranging"), 480);
  }
  resetDesktopIconPositions(true);
  showDesktopToast("바탕 화면 아이콘을 기본 위치로 정렬했습니다.");
  playClickSfx(true);
}

(function initDesktopIconPlacement() {
  const root = $("desktopIcons");
  if (!root) return;
  iconPositions = loadIconPositions();
  refreshStoredIconPositions();

  /* ---------- v6.5 아이콘 끌기 안정화 (아이폰 사파리 포함) ----------
     - pointermove/pointerup/pointercancel 을 root(#desktopIcons 좁은 기둥)이 아니라 window에서 듣는다.
       아이폰 사파리에서 setPointerCapture가 실패하거나 끌던 중 풀려도 손가락이 화면 어디에 있든
       (창·작업표시줄·빈 바탕화면) 계속 따라오고 손을 떼면 반드시 끝난다.
     - 강제로 활성 포인터를 추적(activePointers)해서, pointerup을 놓쳐 옛 iconDrag가 남아 있어도
       다음 pointerdown 때 자동으로 정리한다(한 번 끌고 나서 모든 아이콘 끌기가 영구히 막히는 문제 방지).
     - lostpointercapture·window blur·visibilitychange에도 안전하게 정리한다. */
  const activePointers = new Set();
  const trackDown = (e) => { activePointers.add(e.pointerId); };
  const trackUp = (e) => { activePointers.delete(e.pointerId); };
  window.addEventListener("pointerdown", trackDown, { capture: true, passive: true });
  window.addEventListener("pointerup", trackUp, { capture: true, passive: true });
  window.addEventListener("pointercancel", trackUp, { capture: true, passive: true });

  function startIconDrag(ic, e) {
    const rect = ic.getBoundingClientRect();
    const home = iconHomeRect(ic);
    /* v12.5 — 한 손 선택 모드에서 끌기 시작하면 선택된 아이콘 전부가 함께 움직일 준비 */
    let stack = [ic.id];
    if (bulkSelectMode) {
      stack = Array.from(bulkSelection).filter(id => { const el = document.getElementById(id); return el && el.parentElement === root; });
      if (stack.indexOf(ic.id) === -1) stack.push(ic.id);
    }
    iconDrag = {
      el: ic, pointerId: e.pointerId, pointerType: e.pointerType,
      startX: e.clientX, startY: e.clientY,
      baseLeft: rect.left, baseTop: rect.top, home, moved: false,
      lastLeft: rect.left, lastTop: rect.top, lastX: e.clientX, lastY: e.clientY,
      stack: stack
    };
    try { ic.setPointerCapture(e.pointerId); } catch {}
    /* v6.4: 폴더 아이콘은 길게 누르면(~500ms, 8px 이내) 이름 바꾸기 대화 상자가 열린다
       v12.5: 일반 아이콘은 길게 누르면 메뉴(여러 개 묶기) — 선택 모드에서는 길게 누르기 메뉴 사용 안 함 */
    if (ic.classList.contains("folder-icon")) {
      cancelIconLongPress();
      if (!bulkSelectMode) startFolderIconLongPress(ic, e.pointerId); else cancelFolderIconLongPress();
    } else {
      cancelFolderIconLongPress();
      if (!bulkSelectMode) startIconLongPress(ic, e.pointerId); else cancelIconLongPress();
    }
  }

  function finishIconDrag(d, e, cancelled) {
    if (!d) return;
    cancelFolderIconLongPress(); /* v6.4: 손을 뗄 때 길게 누르기 타이머 정리 */
    cancelIconLongPress();       /* v12.5 */
    if (iconDrag === d) iconDrag = null;
    d.el.classList.remove("dragging");
    clearFolderDropHighlight();
    try { d.el.releasePointerCapture(d.pointerId); } catch {}
    const groupIds = dragGroupIds(d);
    if (!d.moved) { clearDragStackVisuals(d); return; } /* 이동 없음 → 기존 탭/클릭 흐름 그대로 */
    suppressClicksBriefly(400);
    if (cancelled) {
      restoreIconDragOrigin(d);
      clearDragStackVisuals(d);
      d.el.classList.remove("selected");
      return;
    }
    /* 이벤트에 좌표가 없으면(캡처 상실 등) 마지막으로 따라온 위치를 쓴다 */
    const hasXY = e && typeof e.clientX === "number" && (e.clientX !== 0 || e.clientY !== 0);
    const px = hasXY ? e.clientX : d.lastX;
    const py = hasXY ? e.clientY : d.lastY;
    /* 폴더 아이콘 위에 떨어뜨리면 그 폴더 안으로 쏙! (v6.1 · v12.5 여러 개 스택도 한꺼번에) */
    if (!d.el.classList.contains("folder-icon")) {
      const targetFolder = folderIconAtPoint(px, py, d.el);
      if (targetFolder && targetFolder.dataset.folderId) {
        const folderId = targetFolder.dataset.folderId;
        d.el.classList.remove("selected");
        const ids = groupIds.filter(id => id && id !== "folderIcon-" + folderId);
        if (ids.length > 1) {
          clearDragStackVisuals(d);
          moveIconsToFolder(ids, folderId);
          if (bulkSelectMode) exitBulkSelectMode();
          return;
        }
        clearDragStackVisuals(d);
        moveIconToFolder(d.el.id, folderId);
        if (bulkSelectMode) exitBulkSelectMode();
        return;
      }
    }
    /* v12.5 — 여러 개 묶은 채로 폴더가 아닌 곳에 놓으면 깔끔하게 풀고 제자리로 */
    if (groupIds.length > 1) {
      restoreIconDragOrigin(d);
      clearDragStackVisuals(d);
      showDesktopToast("폴더 아이콘 위에 놓으면 한꺼번에 담겨요!");
      return;
    }
    let pos = clampIconPos(d.el, d.lastLeft, d.lastTop);
    /* 다른 아이콘과 크게 겹치면 → 가장 가까운 빈 자리로 깔끔하게 비켜 놓는다
       (휴지통 같은 아이콘이 다른 아이콘 밑에 파묻히는 일 방지) */
    if (iconCollides(d.el, pos.left, pos.top)) pos = findNearestFreeIconSpot(d.el, pos.left, pos.top);
    iconPositions[d.el.id] = pos;
    saveIconPositions();
    placeIconAt(d.el, pos.left, pos.top);
    clearDragStackVisuals(d);
  }
  /* 손가락이 이미 떨어졌는데 pointerup을 놓친 경우 → 끌던 자리에 내려놓고 정리 */
  function finishStaleIconDrag() {
    if (!iconDrag) return;
    finishIconDrag(iconDrag, null, false);
  }

  root.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const ic = e.target.closest(".desk-icon");
    if (!ic || ic.parentElement !== root) return;
    if (iconDrag) {
      if (iconDrag.pointerId === e.pointerId) return;
      if (activePointers.has(iconDrag.pointerId)) {
        /* v12.5 — 아이폰식 멀티터치 스태킹: 첫 손가락이 아이콘을 쥐고 있는 동안 다른 손가락으로 아이콘을 톡 → 스택에 합류(다시 톡 → 빼기) */
        if (e.pointerType !== "mouse" && !bulkSelectMode && ic !== iconDrag.el && !ic.classList.contains("folder-icon")) {
          if (iconDrag.stack && iconDrag.stack.indexOf(ic.id) !== -1) stackRemoveIcon(iconDrag, ic);
          else stackAddIcon(iconDrag, ic);
          suppressClicksBriefly(500);
          if (e.cancelable) e.preventDefault();
        }
        return; /* 진짜 두 번째 손가락 — 첫 손가락 끌기는 그대로 */
      }
      finishStaleIconDrag(); /* 옛 끌기가 남아 있으면 정리하고 새 끌기 시작 */
    }
    startIconDrag(ic, e);
  });

  window.addEventListener("pointermove", (e) => {
    if (!iconDrag || e.pointerId !== iconDrag.pointerId) return;
    const d = iconDrag;
    d.lastX = e.clientX; d.lastY = e.clientY;
    const dx = e.clientX - d.startX, dy = e.clientY - d.startY;
    if (!d.moved) {
      if (Math.hypot(dx, dy) < ICON_DRAG_START) return; /* 8px 미만 = 평소 탭/클릭 */
      d.moved = true;
      cancelFolderIconLongPress(); /* v6.4: 끌기 시작 → 길게 누르기 이름 바꾸기 취소 */
      cancelIconLongPress();       /* v12.5: 끌기 시작 → 길게 누르기 메뉴 취소 */
      d.el.classList.add("dragging", "selected");
      document.querySelectorAll(".desk-icon.selected").forEach(x => { if (x !== d.el) x.classList.remove("selected"); });
      closeStartAll();
      refreshStackPreview(d);      /* v12.5 — 여러 개 묶음이면 겹친 아이콘 + 숫자 배지 표시 */
      if (touchCursor) { touchCursor.classList.remove("show"); cursorShown = false; }
    }
    if (e.cancelable) e.preventDefault();
    const p = clampIconPos(d.el, d.baseLeft + dx, d.baseTop + dy);
    d.lastLeft = p.left; d.lastTop = p.top;
    d.el.style.transform = `translate(${p.left - d.home.left}px, ${p.top - d.home.top}px)`;
    if (!d.el.classList.contains("folder-icon")) {
      setFolderDropHighlight(folderIconAtPoint(e.clientX, e.clientY, d.el));
    }
  }, { passive: false });

  window.addEventListener("pointerup", (e) => {
    if (!iconDrag || e.pointerId !== iconDrag.pointerId) return;
    finishIconDrag(iconDrag, e, false);
  });
  window.addEventListener("pointercancel", (e) => {
    if (!iconDrag || e.pointerId !== iconDrag.pointerId) return;
    finishIconDrag(iconDrag, e, true);
  });
  /* 캡처가 도중에 풀려도(아이폰 사파리) 끌기는 window 이벤트로 계속된다.
     포인터 자체가 이미 사라졌을 때만(activePointers에 없을 때만) 정리한다. */
  root.addEventListener("lostpointercapture", (e) => {
    if (!iconDrag || e.pointerId !== iconDrag.pointerId) return;
    if (!activePointers.has(e.pointerId)) finishStaleIconDrag();
  }, true);
  window.addEventListener("blur", () => { if (iconDrag) finishIconDrag(iconDrag, null, true); });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && iconDrag) finishIconDrag(iconDrag, null, true);
  });

  /* 검증용 작은 API */
  window.Win98IconDrag = {
    active: () => !!iconDrag,
    state: () => iconDrag ? { id: iconDrag.el.id, pointerId: iconDrag.pointerId, moved: iconDrag.moved, left: iconDrag.lastLeft, top: iconDrag.lastTop, stack: dragGroupIds(iconDrag) } : null,
    staleCheck: () => { if (iconDrag && !activePointers.has(iconDrag.pointerId)) finishStaleIconDrag(); }
  };

  window.addEventListener("resize", refreshStoredIconPositions);
  window.addEventListener("orientationchange", () => setTimeout(refreshStoredIconPositions, 160));
  window.addEventListener("load", refreshStoredIconPositions);
})();

/* 레서판다 도우미가 나타나거나 숨을 때 class 변화만 지켜본다.
   v6.2: 판다는 혼자 걸어 다니므로 style 변화는 감시하지 않는다(자율 배회 중 아이콘 재정렬 스팸 방지).
   ensureDesktopIconsVisible 은 판다를 무시하므로 아이콘은 판다 때문에 밀려나지 않는다. */
(function watchHelperDogForBuriedIcons() {
  const helper = $("officeHelper");
  if (!helper || typeof MutationObserver === "undefined") return;
  const kick = () => {
    clearTimeout(iconFixTimer1);
    if (iconDrag) return;
    if (helper.classList.contains("helper-hidden")) return; /* 숨는 중에는 확인하지 않는다 */
    iconFixTimer1 = setTimeout(() => { if (!iconDrag) ensureDesktopIconsVisible(true); }, 150);
  };
  try {
    new MutationObserver(kick).observe(helper, { attributes: true, attributeFilter: ["class"] });
    new MutationObserver(kick).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  } catch {}
})();

/* ---------- 🐦 v6.1: 새(Bird) 폴더 ----------
   - 바탕화면 빈 곳 더블탭 / 시작 메뉴 / 디스플레이 등록 정보 → 새 폴더(이름은 새 이름 순서대로)
   - 앱 아이콘을 폴더 위로 끌어다 놓으면 폴더 안으로 (localStorage["win98_folders_v1"])
   - 폴더 아이콘 탭 → Win98 폴더 창(아이콘 그리드·이름 변경·밖으로 빼기·폴더 삭제) */
const FOLDERS_KEY = "win98_folders_v1";
/* v10.5 — 한국어 받침에 맞는 조사 자동 선택 (을/를 · 으로/로) */
function koreanJong(word) {
  const s = String(word == null ? "" : word).replace(/\s+$/, "");
  if (!s) return 0;
  const ch = s.charCodeAt(s.length - 1);
  if (ch >= 0xAC00 && ch <= 0xD7A3) return (ch - 0xAC00) % 28; /* 한글 받침 번호(0 없음 · 8 ㄹ) */
  if (ch >= 0x30 && ch <= 0x39) return "013678".indexOf(String.fromCharCode(ch)) !== -1 ? 1 : 0; /* 영·일·삼·육·칠·팔·구 */
  const c = s[s.length - 1].toLowerCase();
  if (c >= "a" && c <= "z") return "lmnr".indexOf(c) !== -1 ? 1 : 0; /* 엘·엠·엔·아르 만 받침 */
  return 0;
}
function koreanHasBatchim(word) { return koreanJong(word) !== 0; }
function josaTail(word, withBatchim, withoutBatchim) { return koreanJong(word) !== 0 ? withBatchim : withoutBatchim; }
function josaRo(word) { const j = koreanJong(word); return (j !== 0 && j !== 8) ? "으로" : "로"; /* ㄹ 받침은 로 */ }
const DESK_ICON_INFO = {};
let folderState = { seq: 0, folders: [] };
let openFolderId = null;
let folderDropTargetEl = null;

function loadFolders() {
  try {
    const j = JSON.parse(localStorage.getItem(FOLDERS_KEY) || "null");
    if (j && Array.isArray(j.folders)) {
      const seenIds = new Set();
      folderState = {
        seq: Number(j.seq) || 0,
        folders: j.folders.filter((f) => f && typeof f.id === "string" && typeof f.name === "string" && !seenIds.has(f.id) && (seenIds.add(f.id), true)).map((f) => ({
          id: f.id,
          name: String(f.name).slice(0, 24),
          items: Array.isArray(f.items) ? f.items.filter((x) => typeof x === "string") : []
        }))
      };
    }
  } catch { folderState = { seq: 0, folders: [] }; }
}
function saveFolders() { try { localStorage.setItem(FOLDERS_KEY, JSON.stringify(folderState)); } catch {} }

function nextBirdFolderName() {
  const used = new Set(folderState.folders.map((f) => f.name));
  for (let i = 0; i < BIRD_FOLDER_NAMES.length; i++) if (!used.has(BIRD_FOLDER_NAMES[i])) return BIRD_FOLDER_NAMES[i];
  for (let n = 2; n < 1000; n++) {
    for (let i = 0; i < BIRD_FOLDER_NAMES.length; i++) {
      const cand = BIRD_FOLDER_NAMES[i] + " " + n;
      if (!used.has(cand)) return cand;
    }
  }
  return "새 " + Date.now();
}

function makeFolderIconEl(folder) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "desk-icon folder-icon";
  b.id = "folderIcon-" + folder.id;
  b.dataset.open = "folder:" + folder.id;
  b.dataset.folderId = folder.id;
  const wrap = document.createElement("span"); wrap.className = "icon-wrap";
  const img = document.createElement("img");
  img.className = "icon hi-res"; img.src = "/icons/folder.png"; img.width = 32; img.height = 32; img.alt = "";
  wrap.appendChild(img);
  const label = document.createElement("span"); label.className = "desk-label"; label.textContent = folder.name;
  b.append(wrap, label);
  return b;
}
function folderIconElById(id) { return document.getElementById("folderIcon-" + id); }
function updateFolderIconLabel(folder) {
  const el = folderIconElById(folder.id);
  if (el) { const lb = el.querySelector(".desk-label"); if (lb) lb.textContent = folder.name; }
}

function restoreDesktopIcon(iconId) {
  const info = DESK_ICON_INFO[iconId];
  const root = $("desktopIcons");
  if (!info || !root) return null;
  let el = document.getElementById(iconId);
  if (el && el.parentElement === root) return el;
  el = document.createElement("button");
  el.type = "button";
  el.className = info.className || "desk-icon";
  el.id = info.id;
  if (info.open) el.dataset.open = info.open;
  el.innerHTML = info.innerHTML;
  root.appendChild(el);
  delete iconPositions[iconId];
  saveIconPositions();
  return el;
}

function moveIconToFolder(iconId, folderId) {
  const info = DESK_ICON_INFO[iconId];
  const f = folderState.folders.find((x) => x.id === folderId);
  if (!info || !f) return false;
  folderState.folders.forEach((x) => { if (x !== f) x.items = x.items.filter((i) => i !== iconId); });
  if (f.items.indexOf(iconId) === -1) f.items.push(iconId);
  const el = document.getElementById(iconId);
  if (el && el.parentElement === $("desktopIcons")) el.remove();
  delete iconPositions[iconId];
  saveIconPositions();
  saveFolders();
  if (openFolderId === folderId) renderFolderWindow();
  ensureDesktopIconsVisible(true);
  showDesktopToast(`'${info.label || "아이콘"}'${josaTail(info.label || "아이콘", "을", "를")} '${f.name}' 폴더에 넣었어요.`);
  playClickSfx(true);
  return true;
}
function moveIconOutOfFolder(iconId, folderId) {
  const f = folderState.folders.find((x) => x.id === folderId);
  if (!f) return false;
  f.items = f.items.filter((x) => x !== iconId);
  saveFolders();
  restoreDesktopIcon(iconId);
  if (openFolderId === folderId) renderFolderWindow();
  ensureDesktopIconsVisible(true);
  const info = DESK_ICON_INFO[iconId];
  showDesktopToast(`'${info ? info.label : "아이콘"}'${josaTail(info ? info.label : "아이콘", "을", "를")} 바탕화면으로 꺼냈어요.`);
  playClickSfx(true);
  return true;
}

function createBirdFolder(opts) {
  opts = opts || {};
  const name = nextBirdFolderName();
  folderState.seq = (Number(folderState.seq) || 0) + 1;
  let id = "f" + folderState.seq;
  while (folderState.folders.some((f) => f.id === id)) { folderState.seq++; id = "f" + folderState.seq; }
  const folder = { id: id, name: name, items: [] };
  folderState.folders.push(folder);
  saveFolders();
  const root = $("desktopIcons");
  const icon = makeFolderIconEl(folder);
  if (root) root.appendChild(icon);
  icon.classList.add("folder-created");
  setTimeout(() => icon.classList.remove("folder-created"), 520);
  if (root) {
    if (Number.isFinite(opts.x) && Number.isFinite(opts.y)) {
      const w = icon.offsetWidth || 64, h = icon.offsetHeight || 60;
      const target = clampIconPos(icon, opts.x - w / 2, opts.y - h / 2);
      const spot = findNearestFreeIconSpot(icon, target.left, target.top);
      iconPositions[icon.id] = { left: spot.left, top: spot.top };
      saveIconPositions();
      placeIconAt(icon, spot.left, spot.top);
    }
    ensureDesktopIconsVisible(true);
  }
  const key = birdKeyForName(name);
  if (key) playBirdSfx(key);
  showDesktopToast(`🐦 새 폴더 '${name}'${josaTail(name, "을", "를")} 만들었어요!`);
  return folder;
}

function deleteFolderById(id) {
  const idx = folderState.folders.findIndex((f) => f.id === id);
  if (idx < 0) return false;
  const f = folderState.folders[idx];
  const moved = f.items.slice();
  moved.forEach((iconId) => restoreDesktopIcon(iconId));
  folderState.folders.splice(idx, 1);
  saveFolders();
  const ficon = folderIconElById(id);
  if (ficon) ficon.remove();
  delete iconPositions["folderIcon-" + id];
  saveIconPositions();
  if (openFolderId === id) closeFolderWindow();
  refreshStoredIconPositions();
  ensureDesktopIconsVisible(true);
  showDesktopToast(moved.length
    ? `'${f.name}' 폴더를 삭제하고 아이콘 ${moved.length}개를 바탕화면으로 꺼냈어요.`
    : `'${f.name}' 폴더를 삭제했어요.`);
  playClickSfx(true);
  return true;
}

/* v6.4: 이름 바꾸기 공통 처리 — 폴더 창의 [이름 변경]과 바탕화면 길게 누르기 대화 상자가 함께 쓴다.
   빈 이름 · 같은 이름 · 중복 이름 검사 → 저장(localStorage) · 아이콘 라벨 · 새 울음소리까지 동일하게 처리 */
function performFolderRename(id, raw) {
  const f = folderState.folders.find((x) => x.id === id);
  if (!f) return { ok: false, msg: "폴더를 찾을 수 없어요." };
  const name = String(raw == null ? "" : raw).replace(/\s+/g, " ").trim().slice(0, 24);
  if (!name) return { ok: false, msg: "폴더 이름을 입력해 주세요." };
  if (name === f.name) return { ok: false, same: true, msg: "현재 이름과 같아요. 새 이름을 입력한 뒤 [이름 변경]을 눌러 주세요." };
  if (folderState.folders.some((x) => x !== f && x.name === name)) return { ok: false, msg: `'${name}' 폴더가 이미 있어요. 다른 이름을 입력해 주세요.` };
  const oldKey = birdKeyForName(f.name);
  f.name = name;
  saveFolders();
  updateFolderIconLabel(f);
  if (openFolderId === id) {
    const t = $("folderWinTitle"); if (t) t.textContent = name;
    const inp = $("folderNameInput"); if (inp) inp.value = name;
  }
  const newKey = birdKeyForName(name);
  if (newKey && newKey !== oldKey) playBirdSfx(newKey);
  const msg = `이름을 '${name}'${josaRo(name)} 바꿨어요.` + (newKey && newKey !== oldKey ? ` ${newKey} 울음소리!` : "");
  showDesktopToast(`폴더 이름을 '${name}'${josaRo(name)} 바꿨어요.`);
  playClickSfx(true);
  return { ok: true, name: name, msg: msg };
}
function renameFolderById(id, raw) {
  const r = performFolderRename(id, raw);
  const el = $("folderStatus"); if (el) el.textContent = r.msg;
  return r.ok;
}

function folderIconAtPoint(x, y, exclude) {
  const root = $("desktopIcons");
  if (!root) return null;
  const list = root.querySelectorAll(":scope > .folder-icon");
  for (let i = 0; i < list.length; i++) {
    const el = list[i];
    if (el === exclude) continue;
    const r = el.getBoundingClientRect();
    if (x >= r.left - 6 && x <= r.right + 6 && y >= r.top - 6 && y <= r.bottom + 6) return el;
  }
  return null;
}
function setFolderDropHighlight(el) {
  if (folderDropTargetEl === el) return;
  if (folderDropTargetEl) folderDropTargetEl.classList.remove("folder-drop-target");
  folderDropTargetEl = el || null;
  if (folderDropTargetEl) folderDropTargetEl.classList.add("folder-drop-target");
}
function clearFolderDropHighlight() { setFolderDropHighlight(null); }

function renderFolderWindow() {
  const f = folderState.folders.find((x) => x.id === openFolderId);
  if (!f) { closeFolderWindow(); return; }
  const title = $("folderWinTitle"); if (title) title.textContent = f.name;
  const iconEl = $("folderWinIcon"); if (iconEl) iconEl.src = "/icons/folder-open-16.png";
  const grid = $("folderGrid");
  if (!grid) return;
  grid.innerHTML = "";
  if (!f.items.length) {
    const empty = document.createElement("div");
    empty.className = "folder-empty";
    empty.textContent = "🐦 빈 폴더예요. 바탕화면 아이콘을 이 폴더 위로 끌어다 놓으면 여기에 담겨요.";
    grid.appendChild(empty);
  } else {
    f.items.forEach((iconId) => {
      const info = DESK_ICON_INFO[iconId];
      if (!info) return;
      const item = document.createElement("div");
      item.className = "folder-item";
      item.dataset.iconId = iconId;
      const openBtn = document.createElement("button");
      openBtn.type = "button";
      openBtn.className = "folder-item-open";
      openBtn.dataset.open = info.open;
      const wrap = document.createElement("span"); wrap.className = "icon-wrap";
      const img = document.createElement("img");
      img.className = info.iconClass || "icon hi-res";
      img.src = info.iconSrc || "/icons/folder.png";
      img.width = 32; img.height = 32; img.alt = "";
      wrap.appendChild(img);
      const lb = document.createElement("span"); lb.className = "folder-item-label"; lb.textContent = info.label || "";
      openBtn.append(wrap, lb);
      const outBtn = document.createElement("button");
      outBtn.type = "button";
      outBtn.className = "folder-item-out";
      outBtn.dataset.out = iconId;
      outBtn.textContent = "밖으로 빼기";
      outBtn.title = "바탕화면으로 꺼내기";
      item.append(openBtn, outBtn);
      grid.appendChild(item);
    });
  }
  const st = $("folderStatus");
  if (st) st.textContent = f.items.length ? `${f.items.length}개 항목 · 아이콘을 누르면 열려요.` : "바탕화면에서 아이콘을 끌어다 놓아 보세요.";
}

function openFolderWindow(id) {
  const f = folderState.folders.find((x) => x.id === id);
  const fw = $("folderWindow");
  if (!f || !fw) return;
  openFolderId = id;
  const inp = $("folderNameInput"); if (inp) inp.value = f.name;
  renderFolderWindow();
  fw.classList.add("open");
  fw.classList.remove("hidden-win", "minimized");
  bringToFront(fw);
  const key = birdKeyForName(f.name);
  if (key) playBirdSfx(key);
}
function closeFolderWindow() {
  const fw = $("folderWindow");
  if (fw) fw.classList.remove("open");
  openFolderId = null;
}

function bindFolderWindow() {
  const fw = $("folderWindow");
  if (!fw) return;
  const closeBtn = $("folderCloseBtn"); if (closeBtn) closeBtn.onclick = () => { closeFolderWindow(); playClickSfx(true); };
  const renameBtn = $("folderRenameBtn");
  if (renameBtn) renameBtn.onclick = () => { if (openFolderId) renameFolderById(openFolderId, $("folderNameInput").value); };
  const input = $("folderNameInput");
  if (input) input.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); if (renameBtn) renameBtn.click(); } });
  const delBtn = $("folderDeleteBtn");
  if (delBtn) delBtn.onclick = () => { if (openFolderId) deleteFolderById(openFolderId); };
  const grid = $("folderGrid");
  if (grid) grid.addEventListener("click", (e) => {
    const outBtn = e.target.closest(".folder-item-out");
    if (outBtn) { if (openFolderId) moveIconOutOfFolder(outBtn.dataset.out, openFolderId); return; }
    const openBtn = e.target.closest(".folder-item-open");
    if (openBtn) { const name = openBtn.dataset.open; closeFolderWindow(); handleOpen(name); }
  });
  makeDraggable(fw, $("folderTitleBar"));
}

/* ---------- 🐦 v6.4: 바탕화면 폴더 아이콘 길게 누르기(~500ms) → 폴더 이름 바꾸기 대화 상자 ----------
   - 터치(아이폰 사파리)와 마우스 모두: 폴더 아이콘을 500ms 동안 8px 이내로 누르고 있으면 열림
   - 8px 넘게 움직이면(끌기) 취소, 손을 떼면 취소, 두 번째 손가락이 닿으면 취소
   - 길게 누르기가 터지면 따라오는 클릭/탭을 막아 폴더 창이 곧바로 열리지 않게 한다
   - 빈 바탕화면 길게 누르기(디스플레이 등록 정보)는 .desk-icon 제외 규칙으로 그대로 유지 */
const FOLDER_RENAME_LONGPRESS_MS = 500;
let folderLp = null; /* { timer, icon, pointerId, folderId } — 대기 중인 폴더 아이콘 길게 누르기 */
let folderRenameState = { folderId: null, openedAt: 0, guardUntil: 0, holdGuard: false, holdPointerId: null };

function cancelFolderIconLongPress() {
  if (folderLp) {
    if (folderLp.timer) clearTimeout(folderLp.timer);
    folderLp = null;
  }
}
function startFolderIconLongPress(icon, pointerId) {
  cancelFolderIconLongPress();
  const folderId = icon.dataset.folderId;
  if (!folderId) return;
  const lp = { timer: 0, icon: icon, pointerId: pointerId, folderId: folderId };
  lp.timer = setTimeout(() => {
    if (folderLp !== lp) return;
    lp.timer = 0;
    folderLp = null;
    if (!icon.isConnected || iconDrag === null || iconDrag.el !== icon || iconDrag.moved) return;
    fireFolderIconLongPress(icon, folderId, lp.pointerId);
  }, FOLDER_RENAME_LONGPRESS_MS);
  folderLp = lp;
}
function fireFolderIconLongPress(icon, folderId, pointerId) {
  /* 이번 포인터의 끌기 상태를 정리해, 손을 떼기 전에 움직여도 아이콘이 끌려가지 않게 한다 */
  if (iconDrag && iconDrag.el === icon) {
    try { icon.releasePointerCapture(iconDrag.pointerId); } catch {}
    icon.classList.remove("dragging");
    iconDrag = null;
  }
  suppressClicksBriefly(650);  /* 손을 뗄 때 따라오는 클릭/탭 → 폴더 창 열림 방지 */
  lastEmptyTapUp = null;       /* 빈 바탕화면 더블탭으로 오인되지 않게 */
  closeStartAll();
  /* 시각·촉각 피드백: 아이콘이 톡 튀는 펄스 + 라벨 강조 + 짧은 진동 */
  icon.classList.remove("folder-rename-fire");
  void icon.offsetWidth;
  icon.classList.add("folder-rename-fire");
  setTimeout(() => icon.classList.remove("folder-rename-fire"), 600);
  try { if (typeof navigator.vibrate === "function") navigator.vibrate(12); } catch {}
  playClickSfx(true);
  openFolderRenameDialog(folderId, { holdGuard: true, holdPointerId: pointerId });
}
/* 대기 중에 다른 손가락이 닿으면(핀치 등) 길게 누르기 취소 */
document.addEventListener("pointerdown", (e) => {
  if (folderLp && e.pointerId !== folderLp.pointerId) cancelFolderIconLongPress();
}, { capture: true, passive: true });
document.addEventListener("pointercancel", (e) => {
  if (folderLp && e.pointerId === folderLp.pointerId) cancelFolderIconLongPress();
}, { capture: true, passive: true });
/* 길게 누르고 있던 손가락을 떼기 전까지는 대화 상자 클릭을 막는다(손을 떼며 생기는 클릭으로 취소·확인·배경 닫힘이 눌리지 않게) */
["pointerup", "pointercancel"].forEach((ev) => document.addEventListener(ev, (e) => {
  if (!folderRenameState.holdGuard) return;
  if (folderRenameState.holdPointerId != null && e.pointerId !== folderRenameState.holdPointerId) return;
  folderRenameState.holdGuard = false;
  folderRenameState.holdPointerId = null;
  folderRenameState.guardUntil = performance.now() + 220;
  suppressClicksBriefly(450);
}, { capture: true, passive: true }));

function folderRenameGuarded() {
  return performance.now() < folderRenameState.guardUntil;
}
function setFolderRenameStatus(msg, warn) {
  const st = $("folderRenameStatus");
  if (!st) return;
  st.textContent = msg || "";
  st.classList.toggle("warn", !!warn);
}
function openFolderRenameDialog(folderId, opts) {
  opts = opts || {};
  const f = folderState.folders.find((x) => x.id === folderId);
  const ov = $("folderRenameOverlay"), inp = $("folderRenameInput");
  if (!f || !ov || !inp) return false;
  folderRenameState.folderId = folderId;
  folderRenameState.openedAt = performance.now();
  folderRenameState.holdGuard = !!opts.holdGuard;
  folderRenameState.holdPointerId = opts.holdPointerId != null ? opts.holdPointerId : null;
  folderRenameState.guardUntil = folderRenameState.holdGuard ? Infinity : folderRenameState.openedAt + (opts.guardMs != null ? opts.guardMs : 0);
  const cur = $("folderRenameCurrent"); if (cur) cur.textContent = f.name;
  inp.value = f.name;
  setFolderRenameStatus("", false);
  ov.classList.add("open");
  ov.setAttribute("aria-hidden", "false");
  const focusDelay = opts.focusDelay != null ? opts.focusDelay : 30;
  setTimeout(() => {
    if (folderRenameState.folderId !== folderId) return;
    try {
      inp.focus({ preventScroll: true });
      inp.setSelectionRange(0, inp.value.length);
    } catch {}
  }, focusDelay);
  return true;
}
function closeFolderRenameDialog() {
  const ov = $("folderRenameOverlay"), inp = $("folderRenameInput");
  if (ov) { ov.classList.remove("open"); ov.setAttribute("aria-hidden", "true"); }
  if (inp) { try { inp.blur(); } catch {} }
  folderRenameState.folderId = null;
  folderRenameState.holdGuard = false;
  folderRenameState.holdPointerId = null;
  folderRenameState.guardUntil = 0;
}
function submitFolderRenameDialog() {
  if (folderRenameGuarded()) return;
  const id = folderRenameState.folderId;
  const f = folderState.folders.find((x) => x.id === id);
  const inp = $("folderRenameInput");
  if (!f || !inp) { closeFolderRenameDialog(); return; }
  const clean = String(inp.value == null ? "" : inp.value).replace(/\s+/g, " ").trim().slice(0, 24);
  if (!clean) {
    setFolderRenameStatus("폴더 이름을 입력해 주세요.", true);
    try { inp.focus({ preventScroll: true }); } catch {}
    return;
  }
  if (clean === f.name) { closeFolderRenameDialog(); return; } /* 이름을 그대로 두고 확인 → 그냥 닫기 */
  const r = performFolderRename(id, inp.value);
  if (!r.ok) {
    setFolderRenameStatus(r.msg, true);
    try { inp.focus({ preventScroll: true }); inp.setSelectionRange(0, inp.value.length); } catch {}
    return;
  }
  const fs = $("folderStatus"); if (fs) fs.textContent = r.msg;
  closeFolderRenameDialog();
}
function bindFolderRenameDialog() {
  const ov = $("folderRenameOverlay");
  if (!ov) return;
  const okBtn = $("folderRenameOkBtn"), cancelBtn = $("folderRenameCancelBtn"), closeBtn = $("folderRenameCloseBtn"), inp = $("folderRenameInput");
  if (okBtn) okBtn.addEventListener("click", () => submitFolderRenameDialog());
  if (cancelBtn) cancelBtn.addEventListener("click", () => { if (folderRenameGuarded()) return; playClickSfx(true); closeFolderRenameDialog(); });
  if (closeBtn) closeBtn.addEventListener("click", () => { if (folderRenameGuarded()) return; playClickSfx(true); closeFolderRenameDialog(); });
  ov.addEventListener("click", (e) => { if (e.target === ov && !folderRenameGuarded()) closeFolderRenameDialog(); });
  if (inp) {
    inp.addEventListener("keydown", (e) => {
      if (e.key === "Enter") { e.preventDefault(); submitFolderRenameDialog(); }
      else if (e.key === "Escape") { e.preventDefault(); closeFolderRenameDialog(); }
    });
    inp.addEventListener("input", () => setFolderRenameStatus("", false));
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && folderRenameState.folderId) closeFolderRenameDialog();
  });
}

(function initBirdFolders() {
  const root = $("desktopIcons");
  if (!root) return;
  root.querySelectorAll(":scope > .desk-icon").forEach((ic) => {
    if (!ic.id || ic.classList.contains("folder-icon")) return;
    const img = ic.querySelector("img.icon");
    const lb = ic.querySelector(".desk-label");
    DESK_ICON_INFO[ic.id] = {
      id: ic.id,
      open: ic.dataset.open || "",
      label: lb ? lb.textContent : "",
      innerHTML: ic.innerHTML,
      className: ic.className,
      iconSrc: img ? img.getAttribute("src") || "" : "",
      iconClass: img ? img.className : "icon hi-res"
    };
  });
  loadFolders();
  /* 알 수 없거나 중복된 아이콘 항목 정리 */
  const seen = new Set();
  folderState.folders.forEach((f) => {
    f.items = f.items.filter((iconId) => {
      if (!DESK_ICON_INFO[iconId] || seen.has(iconId)) return false;
      seen.add(iconId);
      return true;
    });
  });
  /* 폴더 안에 들어 있는 앱 아이콘은 바탕화면에서 치운다 */
  seen.forEach((iconId) => {
    const el = document.getElementById(iconId);
    if (el && el.parentElement === root) el.remove();
    delete iconPositions[iconId];
  });
  /* 저장된 폴더 아이콘 복원 */
  folderState.folders.forEach((f) => {
    if (!folderIconElById(f.id)) root.appendChild(makeFolderIconEl(f));
  });
  saveFolders();
  saveIconPositions();
  ensureDesktopIconsVisible(true);
  bindFolderWindow();
  bindFolderRenameDialog();
  /* v6.4: 폴더 아이콘 길게 누르기 중에 브라우저 기본 메뉴(콜아웃·컨텍스트 메뉴)가 뜨지 않게 */
  root.addEventListener("contextmenu", (e) => { if (e.target.closest(".folder-icon")) e.preventDefault(); });
  prefetchBirdSfx();
})();
window.BirdFolders = {
  state: () => folderState,
  create: createBirdFolder,
  open: openFolderWindow,
  close: closeFolderWindow,
  rename: renameFolderById,
  renameDialog: openFolderRenameDialog,
  closeRenameDialog: closeFolderRenameDialog,
  remove: deleteFolderById,
  moveIn: moveIconToFolder,
  moveOut: moveIconOutOfFolder,
  nextName: nextBirdFolderName,
  keyForName: birdKeyForName,
  playSound: playBirdSfx,
  lastSound: () => lastBirdSfx,
  BIRD_NAMES: BIRD_FOLDER_NAMES,
  BIRD_SFX: BIRD_SFX
};

/* ============================================================
   🧩 v12.5 — 바탕화면 아이콘 여러 개 묶기
   ① 아이폰식 멀티터치 스태킹: 한 손가락으로 아이콘을 끄는 중에 다른 손가락으로 아이콘을 톡톡 → 스택(겹친 아이콘 + 숫자 배지)
   ② 한 손 선택 모드(여러 개 묶기): 아이콘 길게 누르기(또는 우클릭) 메뉴 → 아이콘 탭으로 체크 → [폴더에 넣기] 또는 폴더로 끌어다 놓기
   ============================================================ */
function dragGroupIds(d) {
  if (!d) return [];
  if (Array.isArray(d.stack) && d.stack.length) return d.stack.slice();
  return d.el ? [d.el.id] : [];
}
function restoreIconDragOrigin(d) {
  if (!d || !d.el) return;
  const prev = iconPositions[d.el.id];
  if (prev) placeIconAt(d.el, prev.left, prev.top);
  else { d.el.style.transform = ""; d.el.classList.remove("free-pos"); }
}
function refreshStackPreview(d) {
  if (!d || !d.el) return;
  const el = d.el;
  const ids = dragGroupIds(d);
  el.querySelectorAll(".stack-ghost, .stack-badge").forEach((n) => n.remove());
  const multi = ids.length > 1;
  el.classList.toggle("stacking", multi);
  if (multi) el.dataset.stackCount = String(ids.length); else el.removeAttribute("data-stack-count");
  if (!multi) return;
  /* 마지막에 합류한 아이콘 최대 2개의 그림을 뒤에 겹쳐 보여 준다 */
  const others = ids.slice(1).map((id) => document.getElementById(id)).filter(Boolean).slice(-2);
  others.forEach((o, k) => {
    const img = o.querySelector("img.icon");
    if (!img) return;
    const g = document.createElement("img");
    g.className = "stack-ghost"; g.alt = ""; g.draggable = false;
    g.src = img.getAttribute("src") || img.src;
    g.style.setProperty("--gh", String(k + 1));
    el.insertBefore(g, el.firstChild);
  });
  const b = document.createElement("span");
  b.className = "stack-badge";
  b.textContent = String(ids.length);
  el.appendChild(b);
}
function stackAddIcon(d, ic) {
  if (!d || !ic || ic === d.el || ic.classList.contains("folder-icon")) return false;
  if (!Array.isArray(d.stack)) d.stack = d.el ? [d.el.id] : [];
  if (d.stack.indexOf(ic.id) !== -1) return false;
  d.stack.push(ic.id);
  ic.classList.add("stack-picked");
  refreshStackPreview(d);
  try { if (typeof navigator.vibrate === "function") navigator.vibrate(10); } catch {}
  playClickSfx(false);
  return true;
}
function stackRemoveIcon(d, ic) {
  if (!d || !ic || !Array.isArray(d.stack)) return false;
  const i = d.stack.indexOf(ic.id);
  if (i < 0 || ic === d.el) return false;
  d.stack.splice(i, 1);
  ic.classList.remove("stack-picked");
  refreshStackPreview(d);
  playClickSfx(false);
  return true;
}
function clearDragStackVisuals(d) {
  if (!d) return;
  (d.stack || []).forEach((id) => { const el = document.getElementById(id); if (el) el.classList.remove("stack-picked"); });
  if (d.el) {
    d.el.classList.remove("stacking");
    d.el.removeAttribute("data-stack-count");
    d.el.querySelectorAll(".stack-ghost, .stack-badge").forEach((n) => n.remove());
  }
}
/* 여러 아이콘을 한 번에 폴더로 — 바탕화면에 남아 있는 아이콘만 이동하고 한 번에 저장 */
function moveIconsToFolder(iconIds, folderId) {
  const root = $("desktopIcons");
  const f = folderState.folders.find((x) => x.id === folderId);
  if (!root || !f) return 0;
  const moved = [];
  (iconIds || []).forEach((iconId) => {
    const info = DESK_ICON_INFO[iconId];
    if (!info) return;
    const el = document.getElementById(iconId);
    if (!el || el.parentElement !== root) return;
    folderState.folders.forEach((x) => { if (x !== f) x.items = x.items.filter((i) => i !== iconId); });
    if (f.items.indexOf(iconId) === -1) f.items.push(iconId);
    el.remove();
    delete iconPositions[iconId];
    moved.push(iconId);
  });
  if (!moved.length) return 0;
  saveIconPositions();
  saveFolders();
  if (openFolderId === folderId) renderFolderWindow();
  ensureDesktopIconsVisible(true);
  const names = moved.map((id) => (DESK_ICON_INFO[id] && DESK_ICON_INFO[id].label) || "아이콘");
  showDesktopToast(`'${f.name}' 폴더에 ${moved.length}개를 넣었어요! (${names.slice(0, 3).join("·")}${names.length > 3 ? " 등" : ""})`);
  playClickSfx(true);
  return moved.length;
}
/* ----- 아이콘 길게 누르기(또는 우클릭) 메뉴 ----- */
const ICON_MENU_LONGPRESS_MS = 500;
let iconMenuGuard = null; /* { pointerId } — 메뉴를 연 손가락이 떨어질 때까지 클릭 방지 */
function cancelIconLongPress() {
  if (iconLp) { if (iconLp.timer) clearTimeout(iconLp.timer); iconLp = null; }
}
function startIconLongPress(icon, pointerId) {
  cancelIconLongPress();
  if (bulkSelectMode) return;
  if (!icon || icon.classList.contains("folder-icon")) return;
  const lp = { timer: 0, icon: icon, pointerId: pointerId };
  lp.timer = setTimeout(() => {
    if (iconLp !== lp) return;
    lp.timer = 0; iconLp = null;
    if (!icon.isConnected || iconDrag === null || iconDrag.el !== icon || iconDrag.moved) return;
    fireIconLongPress(icon, lp.pointerId);
  }, ICON_MENU_LONGPRESS_MS);
  iconLp = lp;
}
function fireIconLongPress(icon, pointerId) {
  if (iconDrag && iconDrag.el === icon) {
    try { icon.releasePointerCapture(iconDrag.pointerId); } catch {}
    icon.classList.remove("dragging");
    clearDragStackVisuals(iconDrag);
    iconDrag = null;
  }
  iconMenuGuard = { pointerId: pointerId };
  suppressClicksBriefly(650);
  lastEmptyTapUp = null;
  closeStartAll();
  icon.classList.remove("icon-menu-fire");
  void icon.offsetWidth;
  icon.classList.add("icon-menu-fire");
  setTimeout(() => icon.classList.remove("icon-menu-fire"), 580);
  try { if (typeof navigator.vibrate === "function") navigator.vibrate(12); } catch {}
  playClickSfx(true);
  const r = icon.getBoundingClientRect();
  openIconMenu(icon, Math.min(window.innerWidth - 10, r.right + 2), Math.min(window.innerHeight - 80, r.bottom - 2));
}
function openIconMenu(icon, x, y) {
  const menu = $("deskIconMenu");
  if (!menu || !icon) return;
  iconMenuTarget = icon;
  const title = $("deskIconMenuTitle");
  const lb = icon.querySelector(".desk-label");
  if (title) title.textContent = lb ? lb.textContent : "아이콘";
  menu.hidden = false;
  menu.style.left = "0px"; menu.style.top = "0px";
  const mw = menu.offsetWidth || 152, mh = menu.offsetHeight || 68;
  const left = Math.max(6, Math.min(window.innerWidth - mw - 6, x - mw + 6));
  const top = Math.max(6, Math.min(window.innerHeight - mh - 6, y));
  menu.style.left = left + "px"; menu.style.top = top + "px";
  playClickSfx(true);
}
function closeIconMenu() {
  const menu = $("deskIconMenu");
  if (menu && !menu.hidden) menu.hidden = true;
  iconMenuTarget = null;
}
/* ----- 한 손 선택 모드(여러 개 묶기) ----- */
function pruneBulkSelection() {
  const root = $("desktopIcons");
  Array.from(bulkSelection).forEach((id) => {
    const el = document.getElementById(id);
    if (!el || !root || el.parentElement !== root || el.classList.contains("folder-icon")) {
      bulkSelection.delete(id);
      if (el) {
        el.classList.remove("bulk-selected");
        const c = el.querySelector(".bulk-check"); if (c) c.remove();
      }
    }
  });
}
function setBulkSelected(iconEl, on) {
  if (!iconEl || iconEl.classList.contains("folder-icon")) return;
  if (on) {
    bulkSelection.add(iconEl.id);
    iconEl.classList.add("bulk-selected");
    if (!iconEl.querySelector(".bulk-check")) {
      const c = document.createElement("span");
      c.className = "bulk-check";
      c.setAttribute("aria-hidden", "true");
      c.textContent = "✓";
      iconEl.appendChild(c);
    }
  } else {
    bulkSelection.delete(iconEl.id);
    iconEl.classList.remove("bulk-selected");
    const c = iconEl.querySelector(".bulk-check"); if (c) c.remove();
  }
}
function toggleBulkSelection(iconEl) {
  if (!iconEl) return;
  if (iconEl.classList.contains("folder-icon")) {
    showDesktopToast("폴더는 선택할 수 없어요! 폴더에 넣을 아이콘을 골라 주세요.");
    return;
  }
  const on = !bulkSelection.has(iconEl.id);
  setBulkSelected(iconEl, on);
  playClickSfx(true);
  try { if (typeof navigator.vibrate === "function") navigator.vibrate(8); } catch {}
  renderBulkBar();
}
function renderBulkBar() {
  pruneBulkSelection();
  const bar = $("bulkBar");
  if (bar) bar.hidden = !bulkSelectMode;
  const txt = $("bulkBarText");
  if (txt) txt.textContent = bulkSelection.size + "개 선택됨";
  const put = $("bulkBarPutBtn");
  if (put) put.disabled = bulkSelection.size === 0;
  document.body.classList.toggle("bulk-mode", bulkSelectMode);
}
function enterBulkSelectMode(seedId) {
  closeIconMenu();
  closeStartAll();
  bulkSelectMode = true;
  bulkSelection.clear();
  document.querySelectorAll("#desktopIcons > .desk-icon.bulk-selected").forEach((el) => {
    el.classList.remove("bulk-selected");
    const c = el.querySelector(".bulk-check"); if (c) c.remove();
  });
  if (seedId) {
    const seed = document.getElementById(seedId);
    if (seed && seed.parentElement === $("desktopIcons") && !seed.classList.contains("folder-icon")) setBulkSelected(seed, true);
  }
  renderBulkBar();
  playClickSfx(true);
  showDesktopToast("여러 개 묶기 — 아이콘을 탭해서 고르세요!");
}
function exitBulkSelectMode() {
  const was = bulkSelectMode;
  bulkSelectMode = false;
  bulkSelection.clear();
  document.querySelectorAll("#desktopIcons > .desk-icon.bulk-selected").forEach((el) => el.classList.remove("bulk-selected"));
  document.querySelectorAll("#desktopIcons .bulk-check").forEach((el) => el.remove());
  closeBulkPicker();
  renderBulkBar();
  if (was) playClickSfx(true);
}
function openBulkFolderPicker() {
  pruneBulkSelection();
  renderBulkBar();
  if (!bulkSelection.size) { showDesktopToast("먼저 담을 아이콘을 골라 주세요!"); return; }
  const ov = $("bulkPickerOverlay"), list = $("bulkPickerList"), sub = $("bulkPickerSub");
  if (!ov || !list) return;
  closeIconMenu();
  const names = Array.from(bulkSelection).map((id) => (DESK_ICON_INFO[id] && DESK_ICON_INFO[id].label) || id);
  if (sub) {
    const preview = names.slice(0, 3).join("·") + (names.length > 3 ? " 등" : "");
    sub.textContent = `선택한 ${names.length}개 (${preview})를 어느 폴더에 넣을까요?`;
  }
  list.innerHTML = "";
  if (!folderState.folders.length) {
    const empty = document.createElement("div");
    empty.className = "bulk-picker-empty";
    empty.textContent = "아직 폴더가 없어요! 아래 [🐦 새 폴더 만들어 담기]로 바로 만들 수 있어요.";
    list.appendChild(empty);
  } else {
    folderState.folders.forEach((f) => {
      const btn = document.createElement("button");
      btn.type = "button"; btn.className = "bulk-folder-btn"; btn.dataset.folderId = f.id;
      const img = document.createElement("img"); img.className = "icon"; img.src = "/icons/folder.png"; img.width = 32; img.height = 32; img.alt = "";
      const nm = document.createElement("span"); nm.className = "bulk-folder-name"; nm.textContent = f.name;
      const cnt = document.createElement("span"); cnt.className = "bulk-folder-count"; cnt.textContent = f.items.length + "개";
      btn.appendChild(img); btn.appendChild(nm); btn.appendChild(cnt);
      btn.addEventListener("click", () => { bulkMoveSelectedToFolder(f.id); });
      list.appendChild(btn);
    });
  }
  ov.classList.add("open");
  ov.setAttribute("aria-hidden", "false");
  playClickSfx(true);
}
function closeBulkPicker() {
  const ov = $("bulkPickerOverlay");
  if (ov) { ov.classList.remove("open"); ov.setAttribute("aria-hidden", "true"); }
}
function bulkMoveSelectedToFolder(folderId) {
  pruneBulkSelection();
  const ids = Array.from(bulkSelection);
  if (!ids.length) { showDesktopToast("먼저 담을 아이콘을 골라 주세요!"); return 0; }
  const n = moveIconsToFolder(ids, folderId);
  if (n > 0) { closeBulkPicker(); exitBulkSelectMode(); }
  return n;
}
(function initIconBulkOps() {
  const root = $("desktopIcons");
  if (!root) return;
  /* 우클릭(마우스) → 아이콘 메뉴 */
  root.addEventListener("contextmenu", (e) => {
    const ic = e.target.closest(".desk-icon");
    if (!ic || ic.parentElement !== root) return;
    e.preventDefault();
    if (bulkSelectMode || ic.classList.contains("folder-icon")) return;
    openIconMenu(ic, e.clientX, e.clientY);
  });
  /* 길게 누르기 대기 중 다른 손가락·취소·뗌 → 정리 / 메뉴 바깥을 누르면 닫기 */
  document.addEventListener("pointerdown", (e) => {
    if (iconLp && e.pointerId !== iconLp.pointerId) cancelIconLongPress();
    const menu = $("deskIconMenu");
    if (menu && !menu.hidden && !(e.target.closest && e.target.closest("#deskIconMenu"))) closeIconMenu();
  }, { capture: true, passive: true });
  document.addEventListener("pointercancel", (e) => {
    if (iconLp && e.pointerId === iconLp.pointerId) cancelIconLongPress();
  }, { capture: true, passive: true });
  ["pointerup", "pointercancel"].forEach((ev) => document.addEventListener(ev, (e) => {
    if (iconLp && e.pointerId === iconLp.pointerId) cancelIconLongPress();
    if (iconMenuGuard && (iconMenuGuard.pointerId == null || e.pointerId === iconMenuGuard.pointerId)) {
      iconMenuGuard = null;
      suppressClicksBriefly(450);
      lastEmptyTapUp = null;
    }
  }, { capture: true, passive: true }));

  const menuBulk = $("deskIconMenuBulk");
  if (menuBulk) menuBulk.addEventListener("click", () => {
    const ic = iconMenuTarget;
    closeIconMenu();
    if (ic) enterBulkSelectMode(ic.id);
  });
  const putBtn = $("bulkBarPutBtn");
  if (putBtn) putBtn.addEventListener("click", () => openBulkFolderPicker());
  const cancelBtn = $("bulkBarCancelBtn");
  if (cancelBtn) cancelBtn.addEventListener("click", () => exitBulkSelectMode());
  const pkClose = $("bulkPickerCloseBtn");
  if (pkClose) pkClose.addEventListener("click", () => { closeBulkPicker(); playClickSfx(true); });
  const pkCancel = $("bulkPickerCancelBtn");
  if (pkCancel) pkCancel.addEventListener("click", () => { closeBulkPicker(); playClickSfx(true); });
  const pkNew = $("bulkPickerNewBtn");
  if (pkNew) pkNew.addEventListener("click", () => {
    pruneBulkSelection();
    if (!bulkSelection.size) { showDesktopToast("먼저 담을 아이콘을 골라 주세요!"); return; }
    const f = createBirdFolder({ source: "bulk-select" });
    if (f) bulkMoveSelectedToFolder(f.id);
  });
  const pkOv = $("bulkPickerOverlay");
  if (pkOv) pkOv.addEventListener("click", (e) => { if (e.target === pkOv) closeBulkPicker(); });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" && e.key !== "Esc") return;
    const ov = $("bulkPickerOverlay");
    if (ov && ov.classList.contains("open")) { closeBulkPicker(); return; }
    const menu = $("deskIconMenu");
    if (menu && !menu.hidden) { closeIconMenu(); return; }
    if (bulkSelectMode) exitBulkSelectMode();
  });
  /* 검증용 API */
  window.Win98IconBulk = {
    active: () => bulkSelectMode,
    selected: () => Array.from(bulkSelection),
    enter: enterBulkSelectMode,
    exit: exitBulkSelectMode,
    toggle: (id) => { const el = document.getElementById(id); if (el) toggleBulkSelection(el); return Array.from(bulkSelection); },
    moveTo: (folderId) => bulkMoveSelectedToFolder(folderId),
    folders: () => folderState.folders.map((f) => ({ id: f.id, name: f.name, items: f.items.slice() })),
    openPicker: openBulkFolderPicker,
    openMenu: (id) => { const el = document.getElementById(id); if (el) openIconMenu(el, 200, 200); },
    menuOpen: () => { const m = $("deskIconMenu"); return !!(m && !m.hidden); }
  };
})();

/* ---------- window open/close helpers ---------- */
function openIeWindow() {
  ieWindow.classList.add("open");
  ieWindow.classList.remove("minimized", "hidden-win");
  $("taskIeBtn").classList.remove("hidden");
  $("taskIeBtn").classList.add("pressed");
  bringToFront(ieWindow);
  /* v5.6: IE를 열면 즐겨찾기 사이드바가 기본으로 펼쳐진 상태 */
  ensureFavPanelOpen();
  rescaleFrameSoon();
}
function minimizeIeWindow() {
  ieWindow.classList.remove("open");
  $("taskIeBtn").classList.remove("pressed");
}
function closeIeWindow() {
  ieWindow.classList.remove("open", "maximized");
  $("taskIeBtn").classList.add("hidden");
}
/* ---------- AzIT: 바탕화면 내장 Win98 창 (iframe) ----------
   - 최소화(_)는 창만 숨기고 iframe은 그대로 둔다 → BGM 계속 재생, 탭·스크롤 유지
   - 닫기(✕)·시스템 종료는 iframe을 about:blank로 비워 BGM까지 정지 */
const SAIMAEUL_EMBED_SRC = "/saimaeul?embed=1";
function mountSaimaeulFrame() {
  const f = $("saimaeulFrame"); if (!f) return;
  if (f.dataset.loaded === "1" && f.getAttribute("src") === SAIMAEUL_EMBED_SRC) return;
  f.dataset.loaded = "1";
  f.src = SAIMAEUL_EMBED_SRC;
}
function unmountSaimaeulFrame() {
  const f = $("saimaeulFrame"); if (!f) return;
  delete f.dataset.loaded;
  try { f.src = "about:blank"; } catch {}
}
function openSaimaeul() {
  const w = $("saimaeulWindow"); if (!w) return;
  mountSaimaeulFrame();
  w.classList.add("open");
  w.classList.remove("hidden-win", "minimized");
  document.body.classList.add("saimaeul-window-open");
  const tb = $("taskSaimaeulBtn");
  if (tb) { tb.classList.remove("hidden"); tb.classList.add("pressed"); }
  bringToFront(w);
}
function minimizeSaimaeulWindow() {
  const w = $("saimaeulWindow"); if (!w) return;
  w.classList.remove("open");
  /* display:none 대신 visibility:hidden(.minimized)으로 숨겨 iframe을 계속 살려 둔다 → BGM·스크롤 유지 */
  w.classList.add("minimized");
  document.body.classList.remove("saimaeul-window-open");
  try { const f = $("saimaeulFrame"); if (f && f.contentWindow) f.contentWindow.blur(); } catch {}
  const tb = $("taskSaimaeulBtn"); if (tb) tb.classList.remove("pressed");
}
function toggleMaximizeSaimaeulWindow() {
  const w = $("saimaeulWindow"); if (!w) return;
  w.classList.toggle("maximized");
  bringToFront(w);
}
function closeSaimaeulWindow() {
  const w = $("saimaeulWindow"); if (!w) return;
  w.classList.remove("open", "maximized", "minimized");
  document.body.classList.remove("saimaeul-window-open");
  const tb = $("taskSaimaeulBtn");
  if (tb) { tb.classList.add("hidden"); tb.classList.remove("pressed"); }
  unmountSaimaeulFrame();
}
window.openSaimaeul = openSaimaeul;
/* ---------- 피촌쿤 액션: 바탕화면 내장 Win98 창 (iframe) ----------
   - 최소화(_)는 창만 숨기고 iframe은 그대로 둔다 → 게임 상태·소리 유지
   - 닫기(✕)·시스템 종료는 iframe을 about:blank로 비워 게임 소리를 바로 끊는다 */
const PICHONKUN_EMBED_SRC = "/games/pichonkun/index.html";
function mountPichonkunFrame() {
  const f = $("pichonkunFrame"); if (!f) return;
  if (f.dataset.loaded === "1" && f.getAttribute("src") === PICHONKUN_EMBED_SRC) return;
  f.dataset.loaded = "1";
  f.src = PICHONKUN_EMBED_SRC;
}
function unmountPichonkunFrame() {
  const f = $("pichonkunFrame"); if (!f) return;
  delete f.dataset.loaded;
  try { f.src = "about:blank"; } catch {}
}
function openPichonkun() {
  const w = $("pichonkunWindow"); if (!w) return;
  mountPichonkunFrame();
  w.classList.add("open");
  w.classList.remove("hidden-win", "minimized");
  document.body.classList.add("pichonkun-window-open");
  const tb = $("taskPichonkunBtn");
  if (tb) { tb.classList.remove("hidden"); tb.classList.add("pressed"); }
  bringToFront(w);
}
function minimizePichonkunWindow() {
  const w = $("pichonkunWindow"); if (!w) return;
  w.classList.remove("open");
  /* display:none 대신 visibility:hidden(.minimized)으로 숨겨 iframe을 계속 살려 둔다 → 게임 상태·소리 유지 */
  w.classList.add("minimized");
  document.body.classList.remove("pichonkun-window-open");
  try { const f = $("pichonkunFrame"); if (f && f.contentWindow) f.contentWindow.blur(); } catch {}
  const tb = $("taskPichonkunBtn"); if (tb) tb.classList.remove("pressed");
}
function toggleMaximizePichonkunWindow() {
  const w = $("pichonkunWindow"); if (!w) return;
  w.classList.toggle("maximized");
  bringToFront(w);
}
function closePichonkunWindow() {
  const w = $("pichonkunWindow"); if (!w) return;
  w.classList.remove("open", "maximized", "minimized");
  document.body.classList.remove("pichonkun-window-open");
  const tb = $("taskPichonkunBtn");
  if (tb) { tb.classList.add("hidden"); tb.classList.remove("pressed"); }
  unmountPichonkunFrame();
}
window.openPichonkun = openPichonkun;
window.Pichonkun = {
  open: openPichonkun,
  close: closePichonkunWindow,
  minimize: minimizePichonkunWindow,
  toggleMaximize: toggleMaximizePichonkunWindow,
  isOpen: () => { const w = $("pichonkunWindow"); return !!(w && w.classList.contains("open")); },
  isMounted: () => { const f = $("pichonkunFrame"); return !!(f && f.dataset.loaded === "1"); },
};
/* ---------- 🧛 이방인 (v12.8): 바탕화면 내장 Win98 창 (iframe) ----------
   - 최소화(_)는 창만 숨기고 iframe은 그대로 둔다 → 게임 상태·사이렌 소리 유지
   - 닫기(✕)·시스템 종료는 iframe을 about:blank로 비워 소리를 바로 끊는다 */
const APOCALYPSE_EMBED_SRC = "/apocalypse/index.html?v=133";
function mountApocalypseFrame() {
  const f = $("apocalypseFrame"); if (!f) return;
  if (f.dataset.loaded === "1" && f.getAttribute("src") === APOCALYPSE_EMBED_SRC) return;
  f.dataset.loaded = "1";
  f.src = APOCALYPSE_EMBED_SRC;
}
function unmountApocalypseFrame() {
  const f = $("apocalypseFrame"); if (!f) return;
  delete f.dataset.loaded;
  try { f.src = "about:blank"; } catch {}
}
function openApocalypse() {
  const w = $("apocalypseWindow"); if (!w) return;
  mountApocalypseFrame();
  w.classList.add("open");
  w.classList.remove("hidden-win", "minimized");
  document.body.classList.add("apocalypse-window-open");
  const tb = $("taskApocalypseBtn");
  if (tb) { tb.classList.remove("hidden"); tb.classList.add("pressed"); }
  bringToFront(w);
}
function minimizeApocalypseWindow() {
  const w = $("apocalypseWindow"); if (!w) return;
  w.classList.remove("open");
  w.classList.add("minimized");
  document.body.classList.remove("apocalypse-window-open");
  try { const f = $("apocalypseFrame"); if (f && f.contentWindow) f.contentWindow.blur(); } catch {}
  const tb = $("taskApocalypseBtn"); if (tb) tb.classList.remove("pressed");
}
function toggleMaximizeApocalypseWindow() {
  const w = $("apocalypseWindow"); if (!w) return;
  w.classList.toggle("maximized");
  bringToFront(w);
}
function closeApocalypseWindow() {
  const w = $("apocalypseWindow"); if (!w) return;
  w.classList.remove("open", "maximized", "minimized");
  document.body.classList.remove("apocalypse-window-open");
  const tb = $("taskApocalypseBtn");
  if (tb) { tb.classList.add("hidden"); tb.classList.remove("pressed"); }
  unmountApocalypseFrame();
}
window.openApocalypse = openApocalypse;
window.Apocalypse = {
  open: openApocalypse,
  close: closeApocalypseWindow,
  minimize: minimizeApocalypseWindow,
  toggleMaximize: toggleMaximizeApocalypseWindow,
  isOpen: () => { const w = $("apocalypseWindow"); return !!(w && w.classList.contains("open")); },
  isMounted: () => { const f = $("apocalypseFrame"); return !!(f && f.dataset.loaded === "1"); },
};
function openMyPcWindow() {
  const w = $("myPcWindow"); if (!w) return;
  w.classList.add("open"); w.classList.remove("hidden-win");
  $("taskMyPcBtn").classList.remove("hidden"); $("taskMyPcBtn").classList.add("pressed");
  bringToFront(w);
}
function minimizeMyPcWindow() { $("myPcWindow").classList.remove("open"); $("taskMyPcBtn").classList.remove("pressed"); }
function closeMyPcWindow() { $("myPcWindow").classList.remove("open"); $("taskMyPcBtn").classList.add("hidden"); try { showRadioFolder(false); } catch {} }

function handleOpen(name) {
  closeStartAll();
  if (typeof name === "string" && name.indexOf("folder:") === 0) { openFolderWindow(name.slice(7)); return; }
  if (name === "myPc") { openMyPcWindow(); }
  else if (name === "ie") { openIeWindow(); }
  else if (name === "saimaeul") openSaimaeul();
  else if (name === "winamp") openWinamp();
  else if (name === "media") { if (window.MediaPlayer) window.MediaPlayer.open(); }
  else if (name === "real") { if (window.RealPlayer) window.RealPlayer.open(); }
  else if (name === "dongnae") { if (window.Dongnae) window.Dongnae.open(); }
  else if (name === "nsn") { if (window.NSN) window.NSN.open(); }
  else if (name === "minesweeper") { if (window.Minesweeper) window.Minesweeper.open(); }
  else if (name === "freecell") { if (window.FreeCell) window.FreeCell.open(); }
  else if (name === "gostop") { if (window.Gostop) window.Gostop.open(); }
  else if (name === "traveltown") { if (window.TravelTown) window.TravelTown.open(); }
  else if (name === "archery") { if (window.Archery) window.Archery.open(); }
  else if (name === "pichonkun") openPichonkun();
  else if (name === "apocalypse") openApocalypse();
  else if (name === "foodmap") { window.location.href = "/foodmap/?v=3"; }
  else if (name === "random") { openIeWindow(); if (PRESETS.length) openPreset(PRESETS[Math.floor(Math.random() * PRESETS.length)]); }
  else if (name === "trash") { openRecycleWindow(); }
  else if (name === "podoshop") { if (window.PodoShop) window.PodoShop.open(); }
}
window.handleOpen = handleOpen;

/* ---------- IE content / zoom / iframe pinch ---------- */
let currentScale = 1;
function getFitScale() {
  const w = frameScroller.clientWidth || window.innerWidth - 20;
  return Math.min(1, Math.max(0.32, +(w / 960).toFixed(2)));
}
function applyScale(s) {
  currentScale = Math.min(3.0, Math.max(0.28, s));
  previewFrame.style.transform = `scale(${currentScale})`;
  const ratio = currentScale * innerPinch;
  const h = Math.max(1400, Math.round((frameScroller.clientHeight || 500) / Math.max(0.2, ratio)));
  previewFrame.style.height = h + "px";
}
let innerPinch = 1; /* inner iframe pinch factor 0.5~3.0 applied to iframe document wrapper */

function ensureZoomWrap(doc) {
  let w = doc.getElementById("__win98_zoomwrap");
  if (!w) {
    w = doc.createElement("div");
    w.id = "__win98_zoomwrap";
    const body = doc.body;
    if (!body) return null;
    while (body.firstChild) w.appendChild(body.firstChild);
    body.appendChild(w);
    w.style.transformOrigin = "0 0";
    w.style.imageRendering = "pixelated";
  }
  return w;
}
function applyInnerZoom(z) {
  innerPinch = Math.min(3.0, Math.max(0.5, z));
  try {
    const doc = previewFrame.contentDocument;
    if (doc && doc.body) {
      const w = ensureZoomWrap(doc);
      if (w) {
        w.style.transform = innerPinch === 1 ? "" : `scale(${innerPinch})`;
        w.style.width = innerPinch === 1 ? "" : (960 / innerPinch) + "px";
      }
    }
  } catch {}
  applyScale(currentScale);
}

let imgQueueToken = 0;
let docTouchBound = false;
function showFrameHtml(html) {
  welcomeScreen.style.display = "none";
  frameScroller.style.display = "block";
  zoomControls.classList.add("show");
  innerPinch = 1;
  applyScale(getFitScale());
  const myToken = ++imgQueueToken;
  const proxied = (html || "").replace(
    /https:\/\/web\.archive\.org\/web\/(\d+im_\/[^"'\s>]+)/gi,
    (_, rest) => location.origin + "/api/img?u=" + encodeURIComponent("https://web.archive.org/web/" + rest)
  );
  previewFrame.onload = () => {
    if (myToken !== imgQueueToken) return;
    try {
      const doc = previewFrame.contentDocument;
      if (!doc) return;
      const imgs = Array.from(doc.querySelectorAll("img"));
      const retryImg = (im) => {
        if (im.dataset.retried) { im.style.visibility = "hidden"; return; }
        im.dataset.retried = "1";
        setTimeout(() => {
          if (myToken !== imgQueueToken) return;
          const src = im.getAttribute("src") || "";
          if (!src) return;
          im.addEventListener("error", () => { im.style.visibility = "hidden"; }, { once: true });
          im.src = src + (src.includes("?") ? "&" : "?") + "r=1";
        }, 800 + Math.floor(Math.random() * 1200));
      };
      imgs.forEach((im) => {
        im.loading = "eager";
        if (im.complete && im.naturalWidth === 0 && im.getAttribute("src")) retryImg(im);
        else im.addEventListener("error", () => retryImg(im));
      });
      /* inner-document pinch + one-finger scroll handling */
      bindDocTouch(doc);
      ensureZoomWrap(doc);
    } catch {}
  };
  previewFrame.srcdoc = proxied;
  frameScroller.scrollTo(0, 0);
}

function bindDocTouch(doc) {
  if (!doc || doc.__win98TouchBound) return;
  doc.__win98TouchBound = true;
  let pinchD0 = 0, pinchBase = 1, singleY = 0, singleTop = 0, singleMode = false;
  doc.addEventListener("touchstart", (e) => {
    if (e.touches.length === 2) {
      singleMode = false;
      pinchD0 = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
      pinchBase = innerPinch;
      e.preventDefault();
    } else if (e.touches.length === 1) {
      singleMode = true; singleY = e.touches[0].clientY;
      singleTop = frameScroller.scrollTop;
    }
  }, { passive: false });
  doc.addEventListener("touchmove", (e) => {
    if (e.touches.length === 2 && pinchD0 > 8) {
      e.preventDefault();
      const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
      const z = Math.min(3.0, Math.max(0.5, pinchBase * (d / pinchD0)));
      applyInnerZoom(z);
    } else if (e.touches.length === 1 && singleMode) {
      e.preventDefault();
      frameScroller.scrollTop = singleTop - (e.touches[0].clientY - singleY);
    }
  }, { passive: false });
  doc.addEventListener("touchend", (e) => {
    if (e.touches.length < 2) pinchD0 = 0;
    if (e.touches.length === 0) singleMode = false;
  }, { passive: true });
}

/* outer frame pinch/scroll too */
let outerPinchD0 = 0, outerPinchBase = 1, outerSingleY = 0, outerTop = 0;
frameScroller.addEventListener("touchstart", (e) => {
  if (e.touches.length === 2) {
    outerPinchD0 = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
    outerPinchBase = innerPinch;
  } else if (e.touches.length === 1) { outerSingleY = e.touches[0].clientY; outerTop = frameScroller.scrollTop; }
}, { passive: true });
frameScroller.addEventListener("touchmove", (e) => {
  if (e.touches.length === 2 && outerPinchD0 > 8) {
    e.preventDefault();
    const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
    applyInnerZoom(Math.min(3.0, Math.max(0.5, outerPinchBase * (d / outerPinchD0))));
  } else if (e.touches.length === 1 && outerPinchD0 === 0) {
    e.preventDefault();
    frameScroller.scrollTop = outerTop - (e.touches[0].clientY - outerSingleY);
  }
}, { passive: false });
frameScroller.addEventListener("touchend", (e) => { if (e.touches.length < 2) outerPinchD0 = 0; }, { passive: true });

$("zoomOutBtn").onclick = () => applyInnerZoom(innerPinch - 0.15);
$("zoomInBtn").onclick = () => applyInnerZoom(innerPinch + 0.15);
$("zoomFitBtn").onclick = () => { innerPinch = 1; applyInnerZoom(1); applyScale(getFitScale()); };

/* ---------- history / recent ---------- */
let recentItems = [];
function recordRecent(title, action) {
  recentItems = [{ title, action }, ...recentItems.filter(x => x.title !== title)].slice(0, 5);
  renderRecent();
}
function renderRecent() {
  const rb = $("recentBox"); if (!rb) return;
  if (!recentItems.length) { rb.innerHTML = `<span style="font-size:10px;color:#666;padding:3px 5px;">아직 본 사이트가 없어요</span>`; return; }
  rb.innerHTML = "";
  recentItems.forEach(it => {
    const b = document.createElement("button"); b.type = "button"; b.className = "recent-sub"; b.textContent = "• " + it.title;
    b.onclick = () => { closeStartAll(); it.action(); };
    rb.appendChild(b);
  });
}
renderRecent();

let historyStack = [], historyIdx = -1;
const navBackBtn = $("navBackBtn");
function pushHistory(entry) {
  historyStack = historyStack.slice(0, historyIdx + 1);
  historyStack.push(entry);
  historyIdx = historyStack.length - 1;
  navBackBtn.disabled = historyIdx <= 0;
}
navBackBtn.onclick = () => {
  if (historyIdx <= 0) return;
  historyIdx--; navBackBtn.disabled = historyIdx <= 0;
  const item = historyStack[historyIdx]; if (item) item.restore();
};

function showHome() {
  frameScroller.style.display = "none";
  zoomControls.classList.remove("show");
  metaBar.classList.remove("show");
  dateBar.style.display = "none";
  welcomeScreen.style.display = "flex";
  windowTitle.textContent = "Internet Explorer - 윈도우 98 웹 타임머신";
  statusText.textContent = "준비됨";
  currentSite = null;
  snapLoadToken++;
  const tc = $("trayClock");
  if (tc) tc.title = "날짜 및 시간 등록 정보";
}
$("navHomeBtn").onclick = () => { showHome(); pushHistory({ restore: showHome }); };

/* ---------- date picker (year / month / day) ---------- */
let datesByUrl = {}, dateLoadToken = 0;
let suppressDateEvents = false;

function pad2(v) { return String(parseInt(v, 10) || 0).padStart(2, "0"); }
function normDateStr(d) {
  const m = String(d || "").trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  return m ? `${m[1]}-${pad2(m[2])}-${pad2(m[3])}` : String(d || "").slice(0, 10);
}
function dateStrFromSnap(snap) {
  const ts = String((snap && snap.ts) || "");
  if (/^\d{8}/.test(ts)) return `${ts.slice(0, 4)}-${ts.slice(4, 6)}-${ts.slice(6, 8)}`;
  return normDateStr(snap && snap.date);
}
function findDateEntry(p) {
  if (!p) return null;
  if (p.id && DATES[p.id]) return DATES[p.id];
  const key = (p.url || "").replace(/^www\./, "").toLowerCase();
  for (const k in DATES) {
    const e = DATES[k];
    if ((e.url || "").replace(/^www\./, "").toLowerCase() === key) return e;
  }
  return null;
}
function urlHostKey(u) {
  return String(u || "").replace(/^https?:\/\//i, "").replace(/^www\./i, "").replace(/\/.*$/, "").toLowerCase();
}
function findPresetBySite(p) {
  if (!p) return null;
  if (p.id) { const hit = PRESETS.find(x => x.id === p.id); if (hit) return hit; }
  const key = urlHostKey(p.url);
  return PRESETS.find(x => urlHostKey(x.url) === key) || null;
}
function presetGoldenDate(preset) {
  const ts = String((preset && preset.ts) || "");
  return /^\d{8}/.test(ts) ? `${ts.slice(0, 4)}-${ts.slice(4, 6)}-${ts.slice(6, 8)}` : normDateStr(preset && preset.date);
}

function fillSelect(sel, pairs, selectedVal) {
  sel.innerHTML = "";
  pairs.forEach(([val, label]) => {
    const o = document.createElement("option"); o.value = val; o.textContent = label;
    if (val === selectedVal) o.selected = true;
    sel.appendChild(o);
  });
  if (selectedVal && !pairs.some(([v]) => v === selectedVal) && pairs.length) sel.value = pairs[0][0];
}
function fillSelectWithMissing(sel, pairs, selectedVal, missingLabel) {
  fillSelect(sel, pairs, selectedVal);
  if (selectedVal && sel.value !== selectedVal) {
    const o = document.createElement("option");
    o.value = selectedVal; o.textContent = missingLabel;
    o.selected = true;
    sel.insertBefore(o, sel.firstChild);
    sel.value = selectedVal;
  }
}
function formatDayLabel(d) { return String(parseInt(d, 10)) + "일"; }
function populateMonths(entry, yy, m, d) {
  const months = Object.keys((entry.years || {})[yy] || {}).sort();
  fillSelect(selMonth, months.map(v => [v, parseInt(v, 10) + "월"]), m);
  populateDays(entry, yy, selMonth.value, d);
}
function populateDays(entry, yy, mm, d) {
  const days = Object.keys(((entry.years || {})[yy] || {})[mm] || {}).sort();
  fillSelect(selDay, days.map(v => [v, formatDayLabel(v)]), d);
}

/* Sync the year/month/day selects with the given date. Missing year/month/day
   for a valid snapshot date are injected as options so all displays agree. */
function setupDatePicker(p, dateStr) {
  const entry = findDateEntry(p);
  const date = normDateStr(dateStr || (p && p.date));
  const [y, m, d] = date.split("-");
  if (!entry || !entry.years || !Object.keys(entry.years).length) {
    dateBar.style.display = "none";
    return;
  }
  dateBar.style.display = "flex";
  const yrs = Object.keys(entry.years || {}).sort();
  suppressDateEvents = true;
  fillSelectWithMissing(selYear, yrs.map(v => [v, v + "년"]), y, y + "년");
  const yy = selYear.value;
  const months = Object.keys((entry.years || {})[yy] || {}).sort();
  fillSelectWithMissing(selMonth, months.map(v => [v, parseInt(v, 10) + "월"]), m, parseInt(m, 10) + "월");
  const mm = selMonth.value;
  const days = Object.keys(((entry.years || {})[yy] || {})[mm] || {}).sort();
  fillSelectWithMissing(selDay, days.map(v => [v, formatDayLabel(v)]), d, formatDayLabel(d));
  suppressDateEvents = false;
  dateLoading.textContent = "";
  dateBar.dataset.siteId = (p && p.id) || "";
}

/* Single source of truth for every date display:
   <input type="date">, 년/월/일 selects, and the blue badge in the snapshot bar. */
function syncDateUI(dateStr, ts, site, opts) {
  opts = opts || {};
  const date = normDateStr(dateStr);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return;
  const [y, m, d] = date.split("-");

  dateInput.value = date;
  if (date < dateInput.min) dateInput.min = date;
  if (date > dateInput.max) dateInput.max = date;

  const targetSite = site || currentSite || {};
  setupDatePicker(targetSite, date);
  const trayClock = $("trayClock");
  if (trayClock) trayClock.title = `날짜 및 시간 등록 정보 — 타임머신 날짜: ${date}`;

  const preset = findPresetBySite(targetSite);
  const golden = preset ? presetGoldenDate(preset) : "";
  const isFav = !!preset && (date === golden || date === normDateStr(preset.date) || opts.favorite === true);
  const chipText = isFav ? `${date} ★ 즐겨찾기` : (opts.golden ? `${date} ★` : `${date}`);
  const chip = document.createElement("button");
  chip.type = "button";
  chip.className = "snap-chip selected";
  chip.dataset.date = date;
  chip.textContent = chipText;
  chip.onclick = () => { if (targetSite && targetSite.url) travelToDate(targetSite.url, date); };

  if (isFav || opts.singleChip) {
    snapshotBar.innerHTML = "";
    snapshotBar.appendChild(chip);
  } else {
    const chips = Array.from(snapshotBar.querySelectorAll(".snap-chip"));
    if (chips.length) {
      let hit = chips.find(c => c.dataset.date === date);
      if (hit) chips.forEach(c => c.classList.toggle("selected", c === hit));
      else { chips.forEach(c => c.classList.remove("selected")); snapshotBar.insertBefore(chip, snapshotBar.firstChild); }
    } else {
      snapshotBar.appendChild(chip);
    }
  }
  metaBar.classList.add("show");
}

function onDateSelectChange() {
  if (suppressDateEvents || !currentSite) return;
  const entry = findDateEntry(currentSite);
  if (!entry) return;
  suppressDateEvents = true;
  populateMonths(entry, selYear.value, selMonth.value, selDay.value);
  populateDays(entry, selYear.value, selMonth.value, selDay.value);
  suppressDateEvents = false;
  const yy = selYear.value, mm = selMonth.value, dd = selDay.value;
  if (!yy || !mm || !dd) return;
  const dateStr = `${yy}-${mm}-${dd}`;
  const ts = ((entry.years[yy] || {})[mm] || {})[dd];
  syncDateUI(dateStr, ts, currentSite, { golden: !!ts });
  if (!ts) return;
  const orig = currentSite.orig || (currentSite.url.startsWith("http") ? currentSite.url : "http://" + currentSite.url);
  dateLoading.textContent = "불러오는 중...";
  statusText.textContent = `${dateStr} 로딩 중...`;
  loadSnapshot({ ts, date: dateStr, original: orig, archive_url: `https://web.archive.org/web/${ts}/${orig}`, site: currentSite }, false, true);
}
[selYear, selMonth, selDay].forEach(sel => sel.addEventListener("change", onDateSelectChange));

/* When the <input type="date"> changes, mirror it into the selects/badge right away.
   Navigation still happens when [이동] is pressed. */
function onDateInputChange() {
  const date = normDateStr(dateInput.value);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return;
  syncDateUI(date, "", currentSite, {});
  const entry = findDateEntry(currentSite);
  if (entry) {
    const y = date.slice(0, 4), m = date.slice(5, 7), d = date.slice(8, 10);
    const ts = ((entry.years || {})[y] || {})[m] ? (((entry.years[y] || {})[m] || {})[d] || "") : "";
    statusText.textContent = `날짜 선택됨 · ${date}`;
  }
}
dateInput.addEventListener("change", onDateInputChange);

/* ---------- snapshot loader ---------- */
let snapLoadToken = 0;
async function loadSnapshot(snap, fromHistory, keepDateBar) {
  const myLoadToken = ++snapLoadToken;
  const site = snap.site || currentSite || { id: (findPresetBySite({ url: snap.original }) || {}).id || null, url: snap.original || "", orig: snap.original };
  if (site && !site.orig && snap.original) site.orig = snap.original;
  currentSite = site;
  const dateStr = dateStrFromSnap(snap);
  if (!keepDateBar) dateBar.style.display = "none";
  syncDateUI(dateStr, snap.ts, site, { golden: !!snap.ts, singleChip: !!site.id });
  snapshotBar.querySelectorAll(".snap-chip[data-date]").forEach(c => c.classList.toggle("selected", c.dataset.date === dateStr));
  statusText.textContent = `${dateStr} 로딩 중...`;
  originLink.href = snap.archive_url;
  windowTitle.textContent = `${snap.original} (${dateStr}) - Internet Explorer`;
  setCursorBusy(true);
  try {
    const res = await fetch(`/api/preview?ts=${encodeURIComponent(snap.ts)}&url=${encodeURIComponent(snap.original)}`);
    const data = await res.json();
    if (myLoadToken !== snapLoadToken) return;
    if (!data.ok) { statusText.textContent = data.error || "불러오기 실패"; dateLoading.textContent = ""; return; }
    showFrameHtml(data.html);
    statusText.textContent = `완료 · ${dateStr}`;
    dateLoading.textContent = "";
    if (!fromHistory) pushHistory({ restore: () => loadSnapshot(snap, true, keepDateBar) });
  } catch (e) {
    if (myLoadToken !== snapLoadToken) return;
    statusText.textContent = "불러오기 실패";
    dateLoading.textContent = "";
  } finally {
    setCursorBusy(false);
  }
}

function openPreset(p, fromHistory) {
  snapLoadToken++;
  currentSite = p;
  urlInput.value = p.url;
  originLink.href = p.archive_url;
  windowTitle.textContent = `${p.url} (${p.date}) - Internet Explorer`;
  snapshotBar.innerHTML = "";
  syncDateUI(p.date, p.ts, p, { favorite: true, singleChip: true });
  showFrameHtml(p.html);
  statusText.textContent = `완료 · ${p.date} (즉시 로딩)`;
  recordRecent(p.label, () => { openIeWindow(); openPreset(p); });
  highlightTreeSite(p.id);
  if (!fromHistory) pushHistory({ restore: () => { openIeWindow(); openPreset(p, true); } });
}

/* ---------- favorites tree (2-level) ---------- */
const TREE_CATS = [
  { key: "portal", name: "포털·검색", ids: ["naver", "daum", "yahoo", "empas", "lycos", "dreamwiz", "chollian", "hitel", "nownuri", "netian", "hanmir", "simmani", "altavista"] },
  { key: "community", name: "커뮤니티", ids: ["freechal", "damoim", "skylove", "sayclub", "buddybuddy", "iloveschool", "dcinside", "humoruniv", "haduri"] },
  { key: "game", name: "게임·음악", ids: ["hangame", "netmarble", "nexon", "bugs", "soribada"] }
];
const TREE_KEY = "win98_tree_state_v1";
let treeState = {};
try { treeState = JSON.parse(localStorage.getItem(TREE_KEY) || "{}"); } catch { treeState = {}; }
if (treeState.oldSites === undefined) treeState.oldSites = true;
["portal", "community", "game"].forEach(k => { if (treeState[k] === undefined) treeState[k] = true; });

function saveTreeState() { try { localStorage.setItem(TREE_KEY, JSON.stringify(treeState)); } catch {} }
function shortSiteName(p) { return (p.label || "").replace(/\s*\([^)]*\)\s*$/, "").trim() || p.url; }

function makeTreeRow({ depth, label, icon, hasChildren, open, active, onClick, id }) {
  const row = document.createElement("button");
  row.type = "button";
  row.className = "tree-row tree-indent-" + depth + (active ? " active" : "");
  row.innerHTML = `<span class="tri">${hasChildren ? (open ? "▾" : "▸") : "·"}</span>${icon || ""}<span class="tree-label"></span>`;
  row.querySelector(".tree-label").textContent = label;
  row.onclick = onClick;
  if (id) row.dataset.site = id;
  return row;
}

function buildTree(container, opts) {
  container.innerHTML = "";
  /* top-level 1: AzIT */
  const saimaeulRow = document.createElement("button");
  saimaeulRow.type = "button"; saimaeulRow.className = "tree-row";
  saimaeulRow.innerHTML = `<span class="tri">·</span><img class="icon" src="/icons/saimaeul-16.png" width="16" height="16" alt=""><span class="tree-label">AzIT</span>`;
  saimaeulRow.onclick = (e) => { if (opts.closeStart) closeStartAll(); openSaimaeul(); };
  container.appendChild(saimaeulRow);

  /* top-level 2: 옛날 사이트 */
  const oldRow = makeTreeRow({
    depth: 0, label: "옛날 사이트", hasChildren: true, open: treeState.oldSites,
    icon: `<img class="icon" src="/icons/${treeState.oldSites ? "folder-open" : "folder"}-16.png" width="16" height="16" alt="">`,
    onClick: () => { treeState.oldSites = !treeState.oldSites; saveTreeState(); buildTrees(); }
  });
  container.appendChild(oldRow);
  const oldBox = document.createElement("div");
  oldBox.className = "tree-children" + (treeState.oldSites ? " open" : "");
  container.appendChild(oldBox);

  TREE_CATS.forEach(cat => {
    const catPs = cat.ids.map(id => PRESETS.find(p => p.id === id)).filter(Boolean);
    if (catPs.length < 3) return;
    const catRow = makeTreeRow({
      depth: 1, label: cat.name, hasChildren: true, open: treeState[cat.key],
      icon: `<img class="icon" src="/icons/${treeState[cat.key] ? "folder-open" : "folder"}-16.png" width="16" height="16" alt="">`,
      onClick: () => { treeState[cat.key] = !treeState[cat.key]; saveTreeState(); buildTrees(); }
    });
    oldBox.appendChild(catRow);
    const catBox = document.createElement("div");
    catBox.className = "tree-children" + (treeState[cat.key] ? " open" : "");
    oldBox.appendChild(catBox);
    catPs.forEach(p => {
      const leaf = makeTreeRow({
        depth: 2, label: shortSiteName(p), id: p.id,
        active: currentSite && currentSite.id === p.id,
        onClick: () => { if (opts.closeStart) closeStartAll(); openIeWindow(); openPreset(p); }
      });
      catBox.appendChild(leaf);
    });
  });
}

function buildTrees() {
  buildTree(favMenu, { closeStart: false });
  buildTree(progFavTree, { closeStart: true });
}
function highlightTreeSite(id) {
  document.querySelectorAll(".tree-row[data-site]").forEach(r => r.classList.toggle("active", r.dataset.site === id));
}

function renderWelcomeGrid() {
  welcomeFavGrid.innerHTML = "";
  TREE_CATS.forEach(cat => {
    const catPs = cat.ids.map(id => PRESETS.find(p => p.id === id)).filter(Boolean);
    if (!catPs.length) return;
    const row = document.createElement("div"); row.className = "fav-tree-row";
    row.innerHTML = `<div class="fav-tree-name">${cat.name}</div>`;
    const wrap = document.createElement("div"); wrap.className = "fav-tree-dates";
    catPs.forEach(p => {
      const b = document.createElement("button"); b.type = "button"; b.className = "win-btn";
      b.textContent = `${shortSiteName(p)} (${p.date.slice(0, 7)})`;
      b.onclick = () => openPreset(p);
      wrap.appendChild(b);
    });
    row.appendChild(wrap); welcomeFavGrid.appendChild(row);
  });
}

function renderFavorites() { buildTrees(); renderWelcomeGrid(); }

Promise.all([
  fetch("/presets.json").then(r => r.json()).catch(() => []),
  fetch("/dates.json").then(r => r.json()).catch(() => ({}))
]).then(([presets, dates]) => {
  PRESETS = Array.isArray(presets) ? presets : [];
  DATES = dates || {};
  renderFavorites();
});

/* v5.6: 즐겨찾기 사이드바 열림/닫힘 상태를 한 곳에서 관리 (기본 열림) */
function rescaleFrameSoon() {
  setTimeout(() => { if (frameScroller.style.display === "block") applyScale(getFitScale()); }, 20);
}
function setFavPanelOpen(open) {
  favSidebar.classList.toggle("open", open);
  favToggleBtn.classList.toggle("active", open);
  favToggleBtn.setAttribute("aria-pressed", open ? "true" : "false");
  const tab = $("favOpenTab");
  if (tab) tab.style.display = open ? "none" : "inline-flex";
  rescaleFrameSoon();
}
function ensureFavPanelOpen() {
  if (!favSidebar.classList.contains("open") || !favToggleBtn.classList.contains("active")) setFavPanelOpen(true);
}
favToggleBtn.onclick = () => setFavPanelOpen(!favSidebar.classList.contains("open"));
$("favCollapseBtn").onclick = () => setFavPanelOpen(false);
$("favOpenTab").onclick = () => setFavPanelOpen(true);
/* 첫 로드부터 열림 상태 (HTML 기본값과 동기화) */
setFavPanelOpen(true);

/* ---------- search form ---------- */
async function runSearch(url, dateVal) {
  const mySeq = ++snapLoadToken;
  const clean = String(url || "").replace(/^https?:\/\//i, "").replace(/\/+$/, "");
  const hit = PRESETS.find(p => urlHostKey(p.url) === urlHostKey(clean) && normDateStr(p.date) === normDateStr(dateVal));
  if (hit) { openIeWindow(); urlInput.value = hit.url; openPreset(hit); return; }
  urlInput.value = clean;
  statusText.textContent = `${dateVal} "${url}" 검색 중...`;
  setCursorBusy(true);
  try {
    const res = await fetch(`/api/search?url=${encodeURIComponent(url)}&date=${encodeURIComponent(dateVal)}`);
    const data = await res.json();
    if (mySeq !== snapLoadToken) return;
    if (!data.ok || !data.snapshots.length) { statusText.textContent = data.error || "기록을 찾지 못했습니다."; return; }
    snapshotBar.innerHTML = "";
    const site = { id: (findPresetBySite({ url: clean }) || {}).id || null, url: clean, orig: data.snapshots[0].original };
    data.snapshots.forEach((s, i) => {
      const c = document.createElement("button"); c.type = "button"; c.className = "snap-chip" + (i === 0 ? " selected" : "");
      c.dataset.date = dateStrFromSnap(s);
      c.textContent = dateStrFromSnap(s);
      c.onclick = () => { snapshotBar.querySelectorAll(".snap-chip").forEach(x => x.classList.remove("selected")); c.classList.add("selected"); loadSnapshot({ ...s, site }); };
      snapshotBar.appendChild(c);
    });
    metaBar.classList.add("show");
    await loadSnapshot({ ...data.snapshots[0], site });
  } catch { if (mySeq === snapLoadToken) statusText.textContent = "검색 실패"; }
  finally { setCursorBusy(false); }
}
$("searchForm").onsubmit = (e) => { e.preventDefault(); runSearch(urlInput.value.trim(), dateInput.value || "2000-04-08"); };

/* ---------- start menu / taskbar ---------- */
function closeStartAll() {
  startMenu.classList.remove("open");
  progFlyout.classList.remove("open");
  $("stProgToggle").classList.remove("active");
}
$("startBtn").onclick = (e) => {
  e.stopPropagation();
  const next = !startMenu.classList.contains("open");
  closeStartAll();
  if (next) startMenu.classList.add("open");
};
startMenu.onclick = (e) => e.stopPropagation();
progFlyout.onclick = (e) => e.stopPropagation();
document.addEventListener("click", closeStartAll);

$("stProgToggle").onclick = () => {
  const on = progFlyout.classList.toggle("open");
  $("stProgToggle").classList.toggle("active", on);
};
$("stFavOpen").onclick = () => {
  closeStartAll(); openIeWindow();
  ensureFavPanelOpen();
};
$("subIe");
document.querySelectorAll("[data-open]").forEach(el => {
  if (el.classList.contains("desk-icon")) return;
  el.addEventListener("click", () => handleOpen(el.dataset.open));
});
$("stRecentToggle").onclick = () => $("recentBox").classList.toggle("open");
$("stShare").onclick = () => { closeStartAll(); $("shareBtn").click(); };
$("stHome").onclick = () => { closeStartAll(); openIeWindow(); showHome(); pushHistory({ restore: showHome }); };
$("shareBtn").onclick = async () => {
  const shareUrl = location.href;
  if (navigator.share) { try { await navigator.share({ title: "윈도우 98 웹 타임머신", text: "옛날 네이버·야후 구경하기!", url: shareUrl }); return; } catch {} }
  try { await navigator.clipboard.writeText(shareUrl); statusText.textContent = "링크가 복사됐습니다!"; } catch {}
};

/* IE window controls */
$("ieMinBtn").onclick = minimizeIeWindow;
$("ieMaxBtn").onclick = () => { ieWindow.classList.toggle("maximized"); setTimeout(() => { if (frameScroller.style.display === "block") applyScale(getFitScale()); }, 30); };
$("ieCloseBtn").onclick = closeIeWindow;
$("taskIeBtn").onclick = () => { if (ieWindow.classList.contains("open")) minimizeIeWindow(); else openIeWindow(); };
$("ieTitleBar").addEventListener("dblclick", () => $("ieMaxBtn").click());
$("iconMyPc").dataset.open = "myPc";

/* shutdown stops YouTube playback immediately */
function stopWinampPlayback() {
  waPlaying = false;
  clearInterval(waSpecTimer);
  try { if (ytReady && ytPlayer && typeof ytPlayer.stopVideo === "function") ytPlayer.stopVideo(); } catch {}
  if (waSpecEl) waSpecEl.querySelectorAll(".wa-bar").forEach(b => b.style.height = "2px");
  const wt = $("waTime"); if (wt) wt.textContent = "00:00";
  const ws = $("waStatus"); if (ws) ws.textContent = "정지됨";
}
window.stopWinampPlayback = stopWinampPlayback;

/* 절전 모드(화면보호기)에서도 배경음악·라디오를 계속 재생하기 위해 현재 재생 상태를 알려 줌 */
window.isWinampPlaying = () => !!waPlaying;
window.isAnyMusicPlaying = () => {
  try { if (waPlaying) return true; } catch {}
  try {
    if (window.MediaPlayer) {
      if (typeof window.MediaPlayer.isPlaying === "function" && window.MediaPlayer.isPlaying()) return true;
      if (typeof window.MediaPlayer.isActive === "function" && window.MediaPlayer.isActive()) return true;
    }
  } catch {}
  try {
    if (window.RealPlayer) {
      if (typeof window.RealPlayer.isPlaying === "function" && window.RealPlayer.isPlaying()) return true;
      if (typeof window.RealPlayer.isActive === "function" && window.RealPlayer.isActive()) return true;
    }
  } catch {}
  try {
    if (window.Dongnae) {
      if (typeof window.Dongnae.isPlaying === "function" && window.Dongnae.isPlaying()) return true;
      if (typeof window.Dongnae.isActive === "function" && window.Dongnae.isActive()) return true;
    }
  } catch {}
  return false;
};

/* 시스템 종료 = 모든 창·앱·브라우저·게임·편집기 상태를 100% 초기화해 깨끗한 데스크톱으로 */
function resetDesktopForShutdown() {
  closeStartAll();
  /* Winamp 정지 + 창/위치/임시 추가곡 초기화 */
  try { closeWinamp(); } catch {}
  stopWinampPlayback();
  try {
    for (let i = WA_TRACKS.length - 1; i >= 0; i--) if (WA_TRACKS[i] && WA_TRACKS[i].added) WA_TRACKS.splice(i, 1);
    waIdx = 0; waScale = 1; waX = 0; waY = 0;
    waWin.style.transform = ""; waWin.style.position = ""; waWin.style.left = ""; waWin.style.top = "";
    waWin.style.right = ""; waWin.style.bottom = ""; waWin.style.width = ""; waWin.style.height = ""; waWin.style.margin = "";
    delete waWin.dataset.dragged;
    if (typeof renderWaList === "function") renderWaList();
  } catch {}
  /* Internet Explorer: 홈 + 방문 기록/주소/미리보기 초기화 */
  closeIeWindow();
  showHome();
  historyStack = []; historyIdx = -1; navBackBtn.disabled = true;
  if (urlInput) urlInput.value = "";
  if (snapshotBar) snapshotBar.innerHTML = "";
  if (metaBar) metaBar.classList.remove("show");
  try { previewFrame.srcdoc = ""; previewFrame.style.transform = ""; previewFrame.style.height = ""; } catch {}
  try { innerPinch = 1; currentScale = 1; } catch {}
  /* 기본 창들 */
  if ($("myPcWindow")) closeMyPcWindow();
  try { closeSaimaeulWindow(); } catch {}
  try { closePichonkunWindow(); } catch {}
  try { closeApocalypseWindow(); } catch {}
  try { closeRecycleWindow(); } catch {}
  try { closeNotepadWindow(); } catch {}
  try { closeDisplayWindow(); } catch {}
  try {
    const dtw = $("dateTimeWindow");
    if (dtw) {
      try { dtCancelAnim(); } catch {}
      clearInterval(dtClockTimer); dtClockTimer = null; dtMinimizing = false;
      dtw.classList.remove("open", "dt-minimizing");
      dtw.style.transform = ""; dtw.style.opacity = "";
      try { dtSetTrayPressed(false); } catch {}
    }
  } catch {}
  /* 게임·플레이어·편집기 */
  try { if (window.Minesweeper) { if (window.Minesweeper.reset) window.Minesweeper.reset(); else window.Minesweeper.close(); } } catch {}
  try { if (window.FreeCell) { if (window.FreeCell.reset) window.FreeCell.reset(); else window.FreeCell.close(); } } catch {}
  try { if (window.Gostop) { if (window.Gostop.reset) window.Gostop.reset(); else window.Gostop.close(); } } catch {}
  try { if (window.TravelTown) { if (window.TravelTown.reset) window.TravelTown.reset(); else window.TravelTown.close(); } } catch {}
  try { if (window.Archery) { if (window.Archery.reset) window.Archery.reset(); else window.Archery.close(); } } catch {}
  try { if (window.MediaPlayer) window.MediaPlayer.close(); } catch {}
  try { if (window.RealPlayer) window.RealPlayer.close(); } catch {}
  try { if (window.Dongnae) window.Dongnae.close(); } catch {}
  try { if (window.PodoShop) window.PodoShop.close(); } catch {}
  try { if (window.NSN) window.NSN.close(); } catch {}
  /* 레서판다 도우미 말풍선 닫고 초기 상태로 */
  try {
    const oh = $("officeHelper");
    if (oh) oh.classList.remove("bubble-open", "bubble-pop", "sleeping", "excited");
    if (window.OfficeHelper && window.OfficeHelper.reset) window.OfficeHelper.reset();
  } catch {}
  /* 작업표시줄 버튼·남은 창 흔적 싹 정리 */
  document.querySelectorAll(".task-btn").forEach(b => { b.classList.add("hidden"); b.classList.remove("pressed"); });
  document.querySelectorAll(".win-window").forEach(w => {
    w.classList.remove("open", "maximized", "minimized", "hidden-win"); w.style.zIndex = "";
    if (window.__win98ResetPinch) { try { window.__win98ResetPinch(w); } catch {} }
  });
  document.querySelectorAll(".start-item.active").forEach(b => b.classList.remove("active"));
  startupPlayed = false;
}

$("stShutdown").onclick = () => {
  closeStartAll();
  resetDesktopForShutdown();
  try { sessionStorage.removeItem(BOOTED_KEY); } catch {}
  if (sfxOn) { const sa = $("shutdownAudio"); if (sa) { sa.currentTime = 0; sa.play().catch(() => {}); } }
  resetBootOverlay();
};

/* 절전 모드: 열린 창·작업은 그대로 두고 전체 화면 Win98 Plus! 미스터리 화면보호기 영상 */
$("stSleep").onclick = () => {
  closeStartAll();
  playClickSfx(true);
  if (window.Win98Saver) window.Win98Saver.start();
};

function updateClock() {
  const d = new Date(), h = d.getHours(), ap = h < 12 ? "오전" : "오후", h12 = h % 12 || 12;
  const m = String(d.getMinutes()).padStart(2, "0");
  const el = $("trayClock"); if (el) el.textContent = `${ap} ${h12}:${m}`;
}
updateClock(); setInterval(updateClock, 30000);

/* ---------- Date/Time Properties (tray clock) ---------- */
const DT_MIN_YEAR = 1996, DT_MAX_YEAR = Math.max(2024, new Date().getFullYear());
let dtSelected = "", dtViewY = 0, dtViewM = 0, dtClockTimer = null;
function dtTodayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}
function dtParse(dateStr) {
  const [y, m, d] = normDateStr(dateStr).split("-").map(Number);
  return { y, m, d };
}
function dtBuildYearMonthSelects() {
  const ySel = $("dtYear"), mSel = $("dtMonth");
  if (!ySel || !mSel) return;
  ySel.innerHTML = ""; mSel.innerHTML = "";
  for (let y = DT_MIN_YEAR; y <= DT_MAX_YEAR; y++) {
    const o = document.createElement("option"); o.value = String(y); o.textContent = y + "년"; ySel.appendChild(o);
  }
  for (let m = 1; m <= 12; m++) {
    const o = document.createElement("option"); o.value = pad2(m); o.textContent = m + "월"; mSel.appendChild(o);
  }
}
function dtInitTicks() {
  const g = $("dtTicks");
  if (!g || g.childNodes.length) return;
  const ns = "http://www.w3.org/2000/svg";
  for (let i = 0; i < 12; i++) {
    const a = i * 30 * Math.PI / 180, r1 = i % 3 === 0 ? 24 : 26, r2 = 29;
    const l = document.createElementNS(ns, "line");
    l.setAttribute("x1", (32 + Math.sin(a) * r1).toFixed(2));
    l.setAttribute("y1", (32 - Math.cos(a) * r1).toFixed(2));
    l.setAttribute("x2", (32 + Math.sin(a) * r2).toFixed(2));
    l.setAttribute("y2", (32 - Math.cos(a) * r2).toFixed(2));
    l.setAttribute("stroke", "#000"); l.setAttribute("stroke-width", i % 3 === 0 ? "1.5" : "1");
    g.appendChild(l);
  }
}
const DT_WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];
function dtUpdateSelectionLabel() {
  const lab = $("dtCurrentDate");
  if (!lab) return;
  const { y, m, d } = dtParse(dtSelected);
  const wd = DT_WEEKDAYS[new Date(y, m - 1, d).getDay()] || "";
  lab.textContent = `${dtSelected} (${wd})`;
}
function dtRenderCalendar() {
  const title = $("dtCalTitle"), daysEl = $("dtDays"), ySel = $("dtYear"), mSel = $("dtMonth");
  if (!daysEl) return;
  title.textContent = `${dtViewY}년 ${dtViewM}월`;
  if (ySel) ySel.value = String(dtViewY);
  if (mSel) mSel.value = pad2(dtViewM);
  const entry = findDateEntry(currentSite);
  const today = dtTodayStr();
  const first = new Date(dtViewY, dtViewM - 1, 1);
  const gridStart = new Date(dtViewY, dtViewM - 1, 1 - first.getDay());
  daysEl.innerHTML = "";
  for (let i = 0; i < 42; i++) {
    const dObj = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i);
    const y = dObj.getFullYear(), m = dObj.getMonth() + 1, d = dObj.getDate();
    const dateStr = `${y}-${pad2(m)}-${pad2(d)}`;
    const b = document.createElement("button");
    b.type = "button"; b.className = "dt-day"; b.dataset.date = dateStr;
    b.innerHTML = `<span class="dt-num">${d}</span>`;
    if (m !== dtViewM) b.classList.add("other-month");
    if (dateStr === today) b.classList.add("today");
    if (dateStr === dtSelected) b.classList.add("selected");
    if (entry && entry.years && entry.years[y] && entry.years[y][pad2(m)] && entry.years[y][pad2(m)][pad2(d)]) b.classList.add("has-snap");
    b.onclick = () => {
      dtSelected = dateStr;
      if (y !== dtViewY || m !== dtViewM) { dtViewY = y; dtViewM = m; }
      dtRenderCalendar();
      playClickSfx(true);
    };
    daysEl.appendChild(b);
  }
  dtUpdateSelectionLabel();
}
function dtRenderAnalog() {
  const now = new Date();
  const s = now.getSeconds(), min = now.getMinutes(), h = now.getHours() % 12;
  const setHand = (id, deg) => { const el = $(id); if (el) el.setAttribute("transform", `rotate(${deg} 32 32)`); };
  setHand("dtHandHour", h * 30 + min * 0.5);
  setHand("dtHandMin", min * 6 + s * 0.1);
  setHand("dtHandSec", s * 6);
  const dig = $("dtDigital");
  if (dig) { const ap = now.getHours() < 12 ? "오전" : "오후"; dig.textContent = `${ap} ${now.getHours() % 12 || 12}:${pad2(now.getMinutes())}:${pad2(now.getSeconds())}`; }
}
function dtShiftMonth(delta) {
  const total = dtViewY * 12 + (dtViewM - 1) + delta;
  const ny = Math.floor(total / 12), nm = total % 12 + 1;
  if (ny < DT_MIN_YEAR || ny > DT_MAX_YEAR) return;
  dtViewY = ny; dtViewM = nm;
  dtRenderCalendar();
}
let dtMinimizing = false, dtAnim = null;
function dtPrefersReducedMotion() {
  return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
}
function dtSetTrayPressed(on) {
  const clock = $("trayClock"); if (!clock) return;
  clock.classList.toggle("is-open", !!on);
  clock.setAttribute("aria-pressed", on ? "true" : "false");
}
/* Transform that shrinks the dialog down onto the tray clock (bottom-right). */
function dtTrayFlightTransform() {
  const w = $("dateTimeWindow"), clock = $("trayClock");
  if (!w || !clock) return null;
  const wr = w.getBoundingClientRect(), cr = clock.getBoundingClientRect();
  if (!wr.width || !wr.height || !cr.width || !cr.height) return null;
  const dx = (cr.left + cr.width / 2) - (wr.left + wr.width / 2);
  const dy = (cr.top + cr.height / 2) - (wr.top + wr.height / 2);
  const sx = Math.max(0.05, cr.width / wr.width);
  const sy = Math.max(0.05, cr.height / wr.height);
  return `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
}
function dtCancelAnim() {
  if (!dtAnim) return;
  dtAnim.onfinish = null; dtAnim.oncancel = null;
  try { dtAnim.cancel(); } catch (_) {}
  dtAnim = null;
}
function dtAnimateOpen() {
  const w = $("dateTimeWindow"); if (!w || dtPrefersReducedMotion() || typeof w.animate !== "function") return;
  const from = dtTrayFlightTransform(); if (!from) return;
  dtCancelAnim();
  dtAnim = w.animate(
    [
      { transform: from, opacity: 0.35 },
      { transform: "translate(0px, 0px) scale(1, 1)", opacity: 1 }
    ],
    { duration: 230, easing: "cubic-bezier(0.2, 0.8, 0.3, 1)", fill: "none" }
  );
  dtAnim.onfinish = () => { dtAnim = null; };
  dtAnim.oncancel = () => { dtAnim = null; };
}
function openDateTimeWindow() {
  const w = $("dateTimeWindow"); if (!w) return;
  dtInitTicks();
  dtBuildYearMonthSelects();
  if (w.dataset.dragged) {
    w.style.position = ""; w.style.left = ""; w.style.top = ""; w.style.right = ""; w.style.bottom = "";
    w.style.width = ""; w.style.height = ""; delete w.dataset.dragged;
  }
  const initDate = /^\d{4}-\d{2}-\d{2}$/.test(dateInput.value) ? dateInput.value : dtTodayStr();
  dtSelected = initDate;
  const { y, m } = dtParse(initDate);
  dtViewY = Math.min(DT_MAX_YEAR, Math.max(DT_MIN_YEAR, y)); dtViewM = m;
  dtCancelAnim();
  dtMinimizing = false;
  w.classList.remove("dt-minimizing");
  w.style.transform = ""; w.style.opacity = "";
  w.classList.add("open"); w.classList.remove("hidden-win");
  dtSetTrayPressed(true);
  bringToFront(w);
  dtRenderCalendar();
  dtRenderAnalog();
  clearInterval(dtClockTimer); dtClockTimer = setInterval(dtRenderAnalog, 1000);
  dtAnimateOpen();
  playClickSfx(true);
}
function closeDateTimeWindow() {
  const w = $("dateTimeWindow"); if (!w) return;
  clearInterval(dtClockTimer); dtClockTimer = null;
  if (!w.classList.contains("open") || dtMinimizing) return;
  const finish = () => {
    dtCancelAnim();
    w.classList.remove("open", "dt-minimizing");
    w.style.transform = ""; w.style.opacity = "";
    dtMinimizing = false;
    dtSetTrayPressed(false);
  };
  const to = dtTrayFlightTransform();
  if (!to || dtPrefersReducedMotion() || typeof w.animate !== "function") { finish(); return; }
  dtMinimizing = true;
  w.classList.add("dt-minimizing");
  dtCancelAnim();
  dtAnim = w.animate(
    [
      { transform: "translate(0px, 0px) scale(1, 1)", opacity: 1 },
      { transform: to, opacity: 0 }
    ],
    { duration: 220, easing: "cubic-bezier(0.4, 0, 1, 1)", fill: "forwards" }
  );
  dtAnim.onfinish = () => { if (dtAnim) finish(); };
  dtAnim.oncancel = () => { if (dtAnim) finish(); };
}
function toggleDateTimeWindow() {
  const w = $("dateTimeWindow"); if (!w) return;
  if (w.classList.contains("open") && !dtMinimizing) closeDateTimeWindow();
  else openDateTimeWindow();
}
/* Travel to a chosen date: open IE if needed and load the current site (or default portal). */
async function travelToDate(rawUrl, dateStr) {
  const date = normDateStr(dateStr);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return;
  const clean = String(rawUrl || "").trim().replace(/^https?:\/\//i, "").replace(/\/+$/, "");
  const preset = PRESETS.find(p => urlHostKey(p.url) === urlHostKey(clean));
  const hitPreset = PRESETS.find(p => urlHostKey(p.url) === urlHostKey(clean) && normDateStr(p.date) === date);
  openIeWindow();
  if (hitPreset) { urlInput.value = hitPreset.url; openPreset(hitPreset); return; }
  const orig = preset && preset.orig ? preset.orig : (clean.startsWith("http") ? clean : "http://" + clean);
  const site = { id: preset ? preset.id : null, url: preset ? preset.url : clean, orig };
  const entry = findDateEntry(site);
  const y = date.slice(0, 4), m = date.slice(5, 7), d = date.slice(8, 10);
  const ts = entry && entry.years && entry.years[y] && entry.years[y][m] && entry.years[y][m][d];
  urlInput.value = site.url;
  if (ts) {
    currentSite = site;
    snapshotBar.innerHTML = "";
    syncDateUI(date, ts, site, { golden: true, singleChip: true });
    statusText.textContent = `${date} 로딩 중...`;
    await loadSnapshot({ ts, date, original: orig, archive_url: `https://web.archive.org/web/${ts}/${orig}`, site }, false, true);
  } else {
    syncDateUI(date, "", site, {});
    await runSearch(clean, date);
  }
}
async function dtApply(closeAfter) {
  const date = normDateStr(dtSelected);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return;
  if (closeAfter) closeDateTimeWindow();
  let url = "";
  if (ieWindow.classList.contains("open") && currentSite && currentSite.url) url = currentSite.url;
  else url = String(urlInput.value || "").trim() || ((PRESETS.find(p => p.id === "naver") || PRESETS[0] || {}).url) || "www.naver.com";
  playClickSfx(true);
  await travelToDate(url, date);
}
(function initDateTimeDialog() {
  const w = $("dateTimeWindow"), clock = $("trayClock");
  if (!w) return;
  if (clock) {
    clock.setAttribute("role", "button"); clock.setAttribute("tabindex", "0");
    clock.setAttribute("aria-pressed", "false");
    const toggle = (e) => { if (e) e.stopPropagation(); toggleDateTimeWindow(); };
    clock.addEventListener("click", toggle);
    clock.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(e); } });
  }
  $("dtCloseBtn").onclick = closeDateTimeWindow;
  $("dtCancelBtn").onclick = closeDateTimeWindow;
  $("dtOkBtn").onclick = () => dtApply(true);
  $("dtApplyBtn").onclick = () => dtApply(false);
  $("dtTodayBtn").onclick = () => {
    const t = dtTodayStr(); dtSelected = t;
    const { y, m } = dtParse(t);
    dtViewY = Math.min(DT_MAX_YEAR, Math.max(DT_MIN_YEAR, y)); dtViewM = m;
    dtRenderCalendar(); dtRenderAnalog(); playClickSfx(true);
  };
  $("dtPrevMonth").onclick = () => dtShiftMonth(-1);
  $("dtNextMonth").onclick = () => dtShiftMonth(1);
  $("dtPrevYear").onclick = () => dtShiftMonth(-12);
  $("dtNextYear").onclick = () => dtShiftMonth(12);
  $("dtMonth").addEventListener("change", () => { dtViewM = parseInt($("dtMonth").value, 10); dtRenderCalendar(); });
  $("dtYear").addEventListener("change", () => { dtViewY = parseInt($("dtYear").value, 10); dtRenderCalendar(); });
  dtBuildYearMonthSelects();
  dtInitTicks();
  makeDraggable(w, $("dtTitleBar"));
})();

/* ---------- Recycle Bin (Time Machine update archive) ---------- */
let UPDATES = null, updatesLoading = null, selectedUpdateIdx = -1, currentNotepadIdx = -1;

async function loadUpdates() {
  if (UPDATES) return UPDATES;
  if (!updatesLoading) {
    updatesLoading = fetch("/updates.json")
      .then(r => r.json())
      .then(d => { UPDATES = Array.isArray(d) ? d : (d && d.items) || []; return UPDATES; })
      .catch(() => { updatesLoading = null; return []; });
  }
  return updatesLoading;
}
async function renderRecycleList() {
  const tbody = $("recycleTbody"); if (!tbody) return;
  const items = await loadUpdates();
  tbody.innerHTML = "";
  if (!items.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td"); td.colSpan = 4;
    td.style.textAlign = "center"; td.style.color = "#666"; td.style.padding = "16px 4px";
    td.textContent = "업데이트 내역을 불러오지 못했습니다. 잠시 후 다시 열어 주세요.";
    tr.appendChild(td); tbody.appendChild(tr);
    const st = $("recycleStatus"); if (st) st.textContent = "항목 0개";
    return;
  }
  items.forEach((it, i) => {
    const tr = document.createElement("tr");
    tr.dataset.idx = String(i);
    if (i === selectedUpdateIdx) tr.classList.add("selected");
    const mk = (cls, text, title) => {
      const td = document.createElement("td"); td.className = cls; td.textContent = text || "";
      if (title) td.title = title;
      return td;
    };
    const tdName = mk("cell-name", it.name, it.name);
    const ico = document.createElement("img");
    ico.className = "icon file-ico"; ico.src = "/icons/notepad-16.png"; ico.width = 14; ico.height = 14; ico.alt = "";
    tdName.prepend(ico);
    const tdVer = mk("cell-ver", it.version);
    const tdDate = mk("cell-date", it.date);
    const tdSize = mk("cell-size", it.size);
    tr.append(tdName, tdVer, tdDate, tdSize);
    tr.addEventListener("click", () => selectUpdate(i));
    tbody.appendChild(tr);
  });
  const st = $("recycleStatus"); if (st) st.textContent = `항목 ${items.length}개`;
}
function selectUpdate(i) {
  const items = UPDATES || [];
  if (!items[i]) return;
  selectedUpdateIdx = i;
  document.querySelectorAll("#recycleTbody tr").forEach(tr => tr.classList.toggle("selected", tr.dataset.idx === String(i)));
  playClickSfx(true);
  openNotepadUpdate(i);
}
function renderNotepadContent(it) {
  const body = $("notepadBody"); if (!body) return;
  body.innerHTML = "";
  const add = (cls, text, tag) => {
    const el = document.createElement(tag || "div"); el.className = cls; el.textContent = text; body.appendChild(el); return el;
  };
  add("np-title", it.name);
  add("np-meta", `버전: ${it.version || "-"}   ·   업데이트 날짜: ${it.date || "-"}   ·   크기: ${it.size || "-"}   ·   구분: ${it.kind || "-"}`);
  add("np-summary", it.summary || "");
  add("np-subhead", "변경 내역");
  const ol = document.createElement("ol");
  ol.className = "np-list";
  (it.details || []).forEach(line => {
    const li = document.createElement("li"); li.textContent = line; ol.appendChild(li);
  });
  body.appendChild(ol);
  add("np-foot", "— 윈도우 98 웹 타임머신 · 휴지통 업데이트 보관함 —");
}
function openNotepadUpdate(i) {
  const items = UPDATES || [];
  const it = items[i]; if (!it) return;
  currentNotepadIdx = i;
  const w = $("notepadWindow"); if (!w) return;
  const title = `${it.name} - 메모장`;
  $("notepadTitle").textContent = title;
  w.dataset.file = it.name;
  const tb = $("taskNotepadBtn");
  tb.classList.remove("hidden"); tb.classList.add("pressed");
  $("taskNotepadLabel").textContent = title;
  tb.title = title;
  $("notepadStatus").textContent = "읽기 전용 — 업데이트 내역";
  $("notepadMeta").textContent = `${it.version || ""} · ${it.date || ""}`;
  renderNotepadContent(it);
  $("npFileMenu").classList.remove("open");
  w.classList.add("open"); w.classList.remove("hidden-win");
  bringToFront(w);
  statusText.textContent = title;
  const body = $("notepadBody"); if (body) body.scrollTop = 0;
}
function minimizeNotepadWindow() {
  $("notepadWindow").classList.remove("open");
  $("taskNotepadBtn").classList.remove("pressed");
}
function closeNotepadWindow() {
  const w = $("notepadWindow"); if (!w) return;
  w.classList.remove("open", "maximized");
  const tb = $("taskNotepadBtn"); tb.classList.add("hidden"); tb.classList.remove("pressed");
  $("npFileMenu").classList.remove("open");
  currentNotepadIdx = -1;
  if ($("recycleWindow") && $("recycleWindow").classList.contains("open")) bringToFront($("recycleWindow"));
  statusText.textContent = "준비됨";
}
function openRecycleWindow() {
  const w = $("recycleWindow"); if (!w) return;
  w.classList.add("open"); w.classList.remove("hidden-win");
  const tb = $("taskRecycleBtn"); tb.classList.remove("hidden"); tb.classList.add("pressed");
  bringToFront(w);
  renderRecycleList();
  statusText.textContent = "휴지통 — 타임머신 업데이트 보관함";
}
function minimizeRecycleWindow() {
  $("recycleWindow").classList.remove("open");
  $("taskRecycleBtn").classList.remove("pressed");
}
function closeRecycleWindow() {
  const w = $("recycleWindow"); if (!w) return;
  w.classList.remove("open", "maximized");
  $("taskRecycleBtn").classList.add("hidden"); $("taskRecycleBtn").classList.remove("pressed");
}
if ($("recycleWindow")) {
  $("recycleMinBtn").onclick = minimizeRecycleWindow;
  $("recycleCloseBtn").onclick = closeRecycleWindow;
  $("recycleCloseToolBtn").onclick = closeRecycleWindow;
  $("recycleMaxBtn").onclick = () => { const w = $("recycleWindow"); w.classList.toggle("maximized"); bringToFront(w); };
  $("recycleTitleBar").addEventListener("dblclick", () => $("recycleMaxBtn").click());
  $("taskRecycleBtn").onclick = () => {
    const w = $("recycleWindow");
    if (w.classList.contains("open")) minimizeRecycleWindow(); else openRecycleWindow();
  };
  $("recycleInfoBtn").onclick = () => {
    const items = UPDATES || [];
    if (!items.length) return;
    selectedUpdateIdx = 0;
    document.querySelectorAll("#recycleTbody tr").forEach(tr => tr.classList.toggle("selected", tr.dataset.idx === "0"));
    const st = $("recycleStatus"); if (st) st.textContent = `업데이트 정보 · 최신 ${items[0].version || ""} (${items[0].date || ""})`;
    playClickSfx(true);
    openNotepadUpdate(0);
  };
  makeDraggable($("recycleWindow"), $("recycleTitleBar"));
}
if ($("notepadWindow")) {
  $("notepadMinBtn").onclick = minimizeNotepadWindow;
  $("notepadCloseBtn").onclick = closeNotepadWindow;
  $("notepadMaxBtn").onclick = () => { const w = $("notepadWindow"); w.classList.toggle("maximized"); bringToFront(w); };
  $("notepadTitleBar").addEventListener("dblclick", () => $("notepadMaxBtn").click());
  $("taskNotepadBtn").onclick = () => {
    const w = $("notepadWindow");
    if (w.classList.contains("open")) minimizeNotepadWindow();
    else if (currentNotepadIdx >= 0) {
      w.classList.add("open"); w.classList.remove("hidden-win");
      $("taskNotepadBtn").classList.add("pressed");
      bringToFront(w);
    }
  };
  $("npFileBtn").onclick = (e) => { e.stopPropagation(); $("npFileMenu").classList.toggle("open"); };
  $("npFileMenu").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.np === "exit") closeNotepadWindow();
  });
  document.addEventListener("click", (e) => { if (!e.target.closest(".np-menu-wrap")) $("npFileMenu").classList.remove("open"); });
  makeDraggable($("notepadWindow"), $("notepadTitleBar"));
}
document.querySelectorAll(".win-window").forEach(w => w.addEventListener("pointerdown", () => bringToFront(w), true));

/* ---------- desktop background wallpaper & display properties ---------- */
const BG_KEY = "win98_desktop_bg";
const FIT_KEY = "win98_wallpaper_fit";
const POS_KEY = "win98_wallpaper_pos";
const CUSTOM_KEY = "win98_custom_wallpaper";
const CUSTOM_NAME_KEY = "win98_custom_wallpaper_name";
const FIT_LABELS = { cover: "채우기 (화면에 꽉 차게)", contain: "전체 보기 (사진 안 잘리게)", repeat: "바둑판식" };
let deskWall = { source: "meadow", fit: "cover", custom: "", customName: "", posX: 50, posY: 50 };

function clampPos(v) {
  const n = Number(v);
  if (!Number.isFinite(n)) return 50;
  return Math.max(0, Math.min(100, Math.round(n)));
}
function wallpaperPos() {
  return `${clampPos(deskWall.posX)}% ${clampPos(deskWall.posY)}%`;
}
function parseWallpaperPos(raw) {
  if (!raw) return null;
  try {
    const j = JSON.parse(raw);
    if (j && typeof j === "object") {
      const x = j.x != null ? j.x : j.posX; const y = j.y != null ? j.y : j.posY;
      if (x != null || y != null) return { posX: clampPos(x != null ? x : 50), posY: clampPos(y != null ? y : 50) };
    }
  } catch {}
  const m = String(raw).match(/^(-?\d+(?:\.\d+)?)%?\s+(-?\d+(?:\.\d+)?)%?$/);
  if (m) return { posX: clampPos(m[1]), posY: clampPos(m[2]) };
  return null;
}

function loadWallState() {
  let source = "meadow", fit = "cover", custom = "", customName = "", posX = 50, posY = 50;
  try {
    const s = localStorage.getItem(BG_KEY);
    if (s === "teal" || s === "meadow" || s === "album") source = s;
    const f = localStorage.getItem(FIT_KEY);
    if (f === "cover" || f === "contain" || f === "repeat") fit = f;
    custom = localStorage.getItem(CUSTOM_KEY) || "";
    customName = localStorage.getItem(CUSTOM_NAME_KEY) || "";
    const p = parseWallpaperPos(localStorage.getItem(POS_KEY));
    if (p) { posX = p.posX; posY = p.posY; }
  } catch {}
  if (source === "album" && !custom) source = "meadow";
  return { source, fit, custom, customName, posX, posY };
}
function saveWallState() {
  try { localStorage.setItem(BG_KEY, deskWall.source); } catch {}
  try { localStorage.setItem(FIT_KEY, deskWall.fit); } catch {}
  try { localStorage.setItem(POS_KEY, wallpaperPos()); } catch {}
}
function wallpaperUrl() {
  return deskWall.source === "album" ? deskWall.custom : "/wallpaper.jpg";
}
function updateCrtPreview() {
  const scr = $("crtScreen"); if (!scr) return;
  if (deskWall.source === "teal") {
    scr.style.backgroundImage = "none"; scr.style.backgroundColor = "#008080";
    scr.style.backgroundSize = ""; scr.style.backgroundRepeat = ""; scr.style.backgroundPosition = "";
    return;
  }
  scr.style.backgroundImage = `url("${wallpaperUrl()}")`;
  scr.style.backgroundColor = "#008080";
  if (deskWall.fit === "contain") {
    scr.style.backgroundSize = "contain"; scr.style.backgroundRepeat = "no-repeat"; scr.style.backgroundPosition = wallpaperPos();
  } else if (deskWall.fit === "repeat") {
    scr.style.backgroundSize = "50% auto"; scr.style.backgroundRepeat = "repeat"; scr.style.backgroundPosition = wallpaperPos();
  } else {
    scr.style.backgroundSize = "cover"; scr.style.backgroundRepeat = "no-repeat"; scr.style.backgroundPosition = wallpaperPos();
  }
}
function syncDisplayControls() {
  document.querySelectorAll("#wallpaperOptions .wp-option").forEach(b => {
    const wp = b.dataset.wp;
    if (!wp) return;
    b.classList.toggle("active", wp === deskWall.source && (wp !== "album" || !!deskWall.custom));
  });
  document.querySelectorAll('#fitOptions input[name="wpFit"]').forEach(r => { r.checked = r.value === deskWall.fit; });
  const savedBtn = $("albumSavedBtn");
  if (savedBtn) {
    if (deskWall.custom) {
      savedBtn.style.display = "flex";
      $("albumSavedThumb").style.backgroundImage = `url("${deskWall.custom}")`;
      $("albumSavedLabel").textContent = `내 앨범 사진 — ${deskWall.customName || "내 사진"}`;
    } else {
      savedBtn.style.display = "none";
    }
  }
  const info = $("albumFileName");
  if (info) info.textContent = deskWall.source === "meadow" ? "기본 배경: 초원 (wallpaper.jpg)" : deskWall.source === "teal" ? "기본 배경: 윈도우 98 청록색 (#008080)" : "";
  const xr = $("posXRange"), yr = $("posYRange");
  const px = clampPos(deskWall.posX), py = clampPos(deskWall.posY);
  if (xr) xr.value = String(px);
  if (yr) yr.value = String(py);
  if ($("posXValue")) $("posXValue").textContent = `${px}%`;
  if ($("posYValue")) $("posYValue").textContent = `${py}%`;
  document.querySelectorAll(".pos-btn").forEach(b => {
    const axis = b.dataset.axis, val = Number(b.dataset.val);
    b.classList.toggle("active", val === (axis === "x" ? px : py));
  });
}
function setDisplayMsg(text) {
  const el = $("displayMsg"); if (!el) return;
  el.textContent = text || "";
}
function applyWallpaper(opts) {
  const desk = $("desktop"); if (!desk) return;
  const saving = !opts || opts.save !== false;
  document.body.classList.toggle("bg-teal", deskWall.source === "teal");
  if (deskWall.source === "teal") {
    desk.style.backgroundImage = "none";
    desk.style.backgroundSize = "";
    desk.style.backgroundRepeat = "";
    desk.style.backgroundPosition = "";
  } else {
    desk.style.backgroundImage = `url("${wallpaperUrl()}")`;
    if (deskWall.fit === "contain") {
      desk.style.backgroundSize = "contain";
      desk.style.backgroundRepeat = "no-repeat";
      desk.style.backgroundPosition = wallpaperPos();
    } else if (deskWall.fit === "repeat") {
      desk.style.backgroundSize = "50% auto";
      desk.style.backgroundRepeat = "repeat";
      desk.style.backgroundPosition = wallpaperPos();
    } else {
      desk.style.backgroundSize = "cover";
      desk.style.backgroundRepeat = "no-repeat";
      desk.style.backgroundPosition = wallpaperPos();
    }
  }
  updateCrtPreview();
  syncDisplayControls();
  if (saving) saveWallState();
}
function openDisplayWindow() {
  const w = $("displayWindow"); if (!w) return;
  w.classList.add("open"); w.classList.remove("hidden-win");
  bringToFront(w);
  updateCrtPreview();
  syncDisplayControls();
  setDisplayMsg("");
}
function closeDisplayWindow() { const w = $("displayWindow"); if (w) w.classList.remove("open"); }

function chooseWallpaper(source) {
  if (source === "album" && !deskWall.custom) { $("wallpaperFileInput").click(); return; }
  deskWall.source = source;
  applyWallpaper();
  setDisplayMsg(source === "meadow" ? "기본 초원 배경을 적용했습니다." : source === "teal" ? "윈도우 98 청록색 배경을 적용했습니다." : "내 앨범 사진을 적용했습니다.");
  playClickSfx(true);
}
function resizeImageToDataUrl(img, maxDim, quality) {
  const w0 = img.naturalWidth || img.width, h0 = img.naturalHeight || img.height;
  const scale = Math.min(1, maxDim / Math.max(w0, h0));
  const w = Math.max(1, Math.round(w0 * scale)), h = Math.max(1, Math.round(h0 * scale));
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  const ctx = cv.getContext("2d");
  ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0, w, h);
  return cv.toDataURL("image/jpeg", quality);
}
function handleWallpaperFile(file) {
  if (!file) return;
  if (file.type && !file.type.startsWith("image/")) { setDisplayMsg("사진(이미지) 파일만 고를 수 있습니다."); return; }
  setDisplayMsg("사진을 불러오는 중...");
  const objUrl = URL.createObjectURL(file);
  const img = new Image();
  img.onload = () => {
    URL.revokeObjectURL(objUrl);
    const attempts = [[1200, 0.82], [900, 0.75], [640, 0.65], [480, 0.55]];
    let dataUrl = "", saved = false;
    for (let i = 0; i < attempts.length; i++) {
      try { dataUrl = resizeImageToDataUrl(img, attempts[i][0], attempts[i][1]); }
      catch { dataUrl = ""; break; }
      try { localStorage.setItem(CUSTOM_KEY, dataUrl); saved = true; break; }
      catch { /* 저장 공간 부족 → 더 작게 다시 시도 */ }
    }
    if (!dataUrl) { setDisplayMsg("사진을 처리하지 못했습니다. 다른 사진으로 다시 시도해 주세요."); return; }
    const name = (file.name || "내 사진").replace(/\.[^.]+$/, "") || "내 사진";
    if (saved) {
      try { localStorage.setItem(CUSTOM_NAME_KEY, file.name || name); } catch {}
      deskWall.customName = file.name || name;
      setDisplayMsg("내 사진 앨범 사진을 배경화면으로 적용했습니다. (채우기 — 사진 위치는 아래에서 조절)");
    } else {
      deskWall.customName = file.name || name;
      setDisplayMsg("저장 공간이 부족해 사진을 기기에 저장하지 못했습니다. (이번 화면에만 적용 · 채우기)");
    }
    deskWall.custom = dataUrl;
    deskWall.source = "album";
    // 채우기(cover)를 유지하고 위치는 가운데(50% 50%)부터 시작한다.
    deskWall.fit = "cover";
    deskWall.posX = 50;
    deskWall.posY = 50;
    if (saved) {
      applyWallpaper();
    } else {
      try { localStorage.setItem(FIT_KEY, deskWall.fit); localStorage.setItem(POS_KEY, wallpaperPos()); } catch {}
      applyWallpaper({ save: false });
    }
  };
  img.onerror = () => {
    URL.revokeObjectURL(objUrl);
    setDisplayMsg("사진을 읽지 못했습니다. 지원되지 않는 형식이면 사진첩에서 JPEG로 바꿔 다시 시도해 주세요.");
  };
  img.src = objUrl;
}

deskWall = loadWallState();
applyWallpaper({ save: false });

$("stBgToggle").onclick = (e) => {
  e.stopPropagation();
  closeStartAll();
  openDisplayWindow();
  playClickSfx(true);
};
if ($("stIconArrange")) {
  $("stIconArrange").onclick = (e) => {
    e.stopPropagation();
    closeStartAll();
    arrangeDesktopIconsNow();
  };
}
if ($("stNewFolder")) {
  $("stNewFolder").onclick = (e) => {
    e.stopPropagation();
    closeStartAll();
    createBirdFolder({ source: "start-menu" });
  };
}
if ($("displayWindow")) {
  $("displayCloseBtn").onclick = closeDisplayWindow;
  makeDraggable($("displayWindow"), $("displayTitleBar"));
  document.querySelectorAll("#wallpaperOptions .wp-option").forEach(btn => {
    if (btn.id === "wallpaperAlbumBtn") return;
    btn.addEventListener("click", () => chooseWallpaper(btn.dataset.wp));
  });
  $("wallpaperAlbumBtn").onclick = () => { setDisplayMsg(""); $("wallpaperFileInput").click(); };
  $("wallpaperFileInput").addEventListener("change", (e) => {
    const f = e.target.files && e.target.files[0];
    e.target.value = "";
    handleWallpaperFile(f);
  });
  document.querySelectorAll('#fitOptions input[name="wpFit"]').forEach(r => {
    r.addEventListener("change", () => {
      if (!r.checked) return;
      deskWall.fit = r.value;
      applyWallpaper();
      setDisplayMsg(`표시 방법: ${FIT_LABELS[deskWall.fit]}`);
    });
  });
  const setPos = (axis, val) => {
    const v = clampPos(val);
    if (axis === "x") deskWall.posX = v; else deskWall.posY = v;
    applyWallpaper();
    setDisplayMsg(`사진 위치: 가로 ${clampPos(deskWall.posX)}% · 세로 ${clampPos(deskWall.posY)}%`);
  };
  const xr = $("posXRange"), yr = $("posYRange");
  if (xr) xr.addEventListener("input", () => { setPos("x", xr.value); playClickSfx(true); });
  if (yr) yr.addEventListener("input", () => { setPos("y", yr.value); playClickSfx(true); });
  document.querySelectorAll(".pos-btn").forEach(b => {
    b.addEventListener("click", () => { setPos(b.dataset.axis, Number(b.dataset.val)); playClickSfx(true); });
  });
  $("wpApplyBtn").onclick = () => { applyWallpaper(); setDisplayMsg("바탕 화면에 적용했습니다."); playClickSfx(true); };
  $("wpOkBtn").onclick = () => {
    applyWallpaper();
    closeDisplayWindow();
    statusText.textContent = `배경: ${deskWall.source === "teal" ? "청록색" : deskWall.source === "album" ? "내 사진 앨범" : "초원"} · ${FIT_LABELS[deskWall.fit]} · 위치 ${wallpaperPos()}`;
  };
  $("wpResetBtn").onclick = () => {
    deskWall = { source: "meadow", fit: "cover", custom: "", customName: "", posX: 50, posY: 50 };
    try { localStorage.removeItem(CUSTOM_KEY); localStorage.removeItem(CUSTOM_NAME_KEY); localStorage.removeItem(POS_KEY); } catch {}
    applyWallpaper();
    setDisplayMsg("기본값(초원 배경 · 채우기 · 위치 50% 50%)으로 복원했습니다.");
  };
  if ($("wpNewFolderBtn")) {
    $("wpNewFolderBtn").onclick = () => {
      const f = createBirdFolder({ source: "display-window" });
      if (f) setDisplayMsg(`🐦 새 폴더 '${f.name}'${josaTail(f.name, "을", "를")} 바탕화면에 만들었습니다.`);
    };
  }
  if ($("wpIconArrangeBtn")) {
    $("wpIconArrangeBtn").onclick = () => {
      arrangeDesktopIconsNow();
      setDisplayMsg("바탕 화면 아이콘을 기본 위치로 정렬했습니다.");
    };
  }
}

/* empty desktop: right-click → display properties / double-tap → new bird folder / long-press (550ms) → display properties */
function isEmptyDesktopTarget(t) {
  if (!t || !(t instanceof Element)) return false;
  if (t.closest(".win-window, .start-menu, .sub-flyout, .taskbar, .desk-icon, .winamp-win, .boot-overlay, #touchCursor, .office-helper, #officeHelper, .saver-overlay, #saverOverlay")) return false;
  return !!t.closest(".desktop, .desktop-icons");
}
function clearIconSelection() {
  document.querySelectorAll(".desk-icon.selected").forEach(x => x.classList.remove("selected"));
}
function openDisplayFromEmptyDesktop() {
  closeStartAll();
  clearIconSelection();
  openDisplayWindow();
  playClickSfx(true);
}
function createBirdFolderFromEmptyDesktop(x, y) {
  closeStartAll();
  clearIconSelection();
  createBirdFolder({ x: x, y: y, source: "desktop-double-tap" });
}
document.addEventListener("contextmenu", (e) => {
  if (!isEmptyDesktopTarget(e.target)) return;
  e.preventDefault();
  openDisplayFromEmptyDesktop();
});
/* 마우스 더블클릭 → 새 폴더 만들기 (터치 더블탭은 위 pointerup 처리에서 한 번만) */
document.addEventListener("dblclick", (e) => {
  if (lastPointerType === "touch" || lastPointerType === "pen") return;
  if (clickSuppressed()) return;
  if (!isEmptyDesktopTarget(e.target)) return;
  e.preventDefault();
  createBirdFolderFromEmptyDesktop(e.clientX, e.clientY);
}, true);
/* 빈 바탕화면 한 번 탭: 시작 메뉴 닫기(기존 closeStartAll) + 아이콘 선택 해제 (v12.5: 여러 개 묶기 중이면 종료) */
document.addEventListener("click", (e) => {
  if (isEmptyDesktopTarget(e.target)) {
    clearIconSelection();
    if (bulkSelectMode) exitBulkSelectMode();
  }
}, true);

const EMPTY_LONGPRESS_MS = 550;
let lpTimer = null, lpStart = null, lastEmptyTapUp = null;
document.addEventListener("pointerdown", (e) => {
  if (e.pointerType !== "touch" && e.pointerType !== "pen") return;
  if (bulkSelectMode) return;   /* v12.5 — 여러 개 묶기 중에는 빈 바탕화면 길게 누르기(디스플레이 창) 잠금 */
  if (!isEmptyDesktopTarget(e.target)) return;
  lpStart = { x: e.clientX, y: e.clientY };
  clearTimeout(lpTimer);
  lpTimer = setTimeout(() => { lpTimer = null; lastEmptyTapUp = null; suppressClicksBriefly(450); openDisplayFromEmptyDesktop(); }, EMPTY_LONGPRESS_MS);
}, { passive: true, capture: true });
document.addEventListener("pointermove", (e) => {
  if (lpTimer && lpStart && Math.hypot(e.clientX - lpStart.x, e.clientY - lpStart.y) > 10) { clearTimeout(lpTimer); lpTimer = null; }
}, { passive: true, capture: true });
["pointerup", "pointercancel"].forEach(ev => document.addEventListener(ev, () => { clearTimeout(lpTimer); lpTimer = null; }, { passive: true, capture: true }));

/* 터치 더블탭(350ms·30px 이내) → 새(bird) 폴더 만들기 */
const EMPTY_DBL_TAP_MS = 350, EMPTY_DBL_TAP_DIST = 30;
document.addEventListener("pointerup", (e) => {
  if (e.pointerType !== "touch" && e.pointerType !== "pen") return;
  if (bulkSelectMode) { lastEmptyTapUp = null; return; }   /* v12.5 — 여러 개 묶기 중에는 빈 바탕화면 두 번 탭(새 폴더) 잠금 */
  if (iconDrag) { lastEmptyTapUp = null; return; }
  if (clickSuppressed()) { lastEmptyTapUp = null; return; }
  if (!isEmptyDesktopTarget(e.target)) { lastEmptyTapUp = null; return; }
  const now = performance.now();
  if (lastEmptyTapUp && now - lastEmptyTapUp.t <= EMPTY_DBL_TAP_MS &&
      Math.hypot(e.clientX - lastEmptyTapUp.x, e.clientY - lastEmptyTapUp.y) <= EMPTY_DBL_TAP_DIST) {
    lastEmptyTapUp = null;
    closeStartAll();
    clearIconSelection();
    suppressClicksBriefly(450);
    const tx = e.clientX, ty = e.clientY;
    /* v10.5: setTimeout 을 거치면 iOS Safari 사용자 제스처가 끊겨 새소리가 무음이 된다 — pointerup 안에서 바로 생성·재생 */
    createBirdFolderFromEmptyDesktop(tx, ty);
    return;
  }
  lastEmptyTapUp = { t: now, x: e.clientX, y: e.clientY };
}, { passive: true, capture: true });
document.addEventListener("pointercancel", (e) => {
  if (e.pointerType === "touch" || e.pointerType === "pen") lastEmptyTapUp = null;
}, { passive: true, capture: true });

/* ---------- 한 손가락을 대고 있는 상태에서 다른 손가락으로 톡 → 바탕화면 아이콘 자동 정렬 (v5.5) ---------- */
const ARRANGE_HOLD_MIN_MS = 60;   /* 1번 손가락이 먼저 닿아 있어야 하는 최소 시간 (거의 동시에 닿는 핀치·두 손가락 탭 제외) */
const ARRANGE_TAP_MAX_MS = 350;   /* 2번 손가락은 이 안(350ms)에 떼야 '톡'으로 인정 */
const ARRANGE_TAP_MAX_PX = 14;    /* 2번 손가락이 이보다 많이 움직이면 취소 */
const ARRANGE_HOLD_MAX_PX = 18;   /* 1번 손가락은 '대고 있는' 상태 — 이보다 많이 움직이면 취소 */
const desktopHoldFingers = new Map(); /* pointerId -> { x, y, t, moved } : 빈 바탕화면에 닿아 있는 손가락 */
let arrangeTap = null;            /* 2번 손가락 후보 { id, x, y, t, moved, holdId } */
let arrangeGestureAt = 0;

function cancelArrangeTap() { arrangeTap = null; }
function firstHeldFinger() {
  let best = null;
  desktopHoldFingers.forEach((v, id) => { if (!best || v.t < best.t) best = { id, x: v.x, y: v.y, t: v.t, moved: v.moved }; });
  return best;
}

document.addEventListener("pointerdown", (e) => {
  if (e.pointerType !== "touch" && e.pointerType !== "pen") return;
  if (bulkSelectMode) return;   /* v12.5 — 여러 개 묶기 중에는 아이콘 정렬 두 손가락 제스처 잠금 */
  const now = performance.now();
  const onEmpty = isEmptyDesktopTarget(e.target);
  if (desktopHoldFingers.size > 0) {
    /* 두 번째 손가락 */
    cancelArrangeTap();
    if (!onEmpty) return;                        /* 창·아이콘·작업표시줄 위는 제외 */
    if (iconDrag && iconDrag.moved) return;      /* 아이콘을 끄는 중이면 무시 */
    if (window.__win98Pinching) return;          /* 창 핀치 중이면 무시 */
    const hold = firstHeldFinger();
    if (!hold || hold.moved) return;
    if (now - hold.t < ARRANGE_HOLD_MIN_MS) return;
    /* 600ms 길게 누르기(디스플레이 창)가 먼저 터지지 않게 멈춘다 */
    clearTimeout(lpTimer); lpTimer = null; lpStart = null;
    arrangeTap = { id: e.pointerId, x: e.clientX, y: e.clientY, t: now, moved: false, holdId: hold.id };
    return;
  }
  if (!onEmpty) return;
  if (iconDrag) return; /* 아이콘을 끄는 중이면 새 손가락은 무시 */
  desktopHoldFingers.set(e.pointerId, { x: e.clientX, y: e.clientY, t: now, moved: false });
}, { capture: true, passive: true });

document.addEventListener("pointermove", (e) => {
  if (e.pointerType !== "touch" && e.pointerType !== "pen") return;
  const hold = desktopHoldFingers.get(e.pointerId);
  if (hold) {
    if (!hold.moved && Math.hypot(e.clientX - hold.x, e.clientY - hold.y) > ARRANGE_HOLD_MAX_PX) {
      hold.moved = true;
      if (arrangeTap && arrangeTap.holdId === e.pointerId) cancelArrangeTap();
    }
    return;
  }
  if (arrangeTap && e.pointerId === arrangeTap.id && !arrangeTap.moved) {
    if (Math.hypot(e.clientX - arrangeTap.x, e.clientY - arrangeTap.y) > ARRANGE_TAP_MAX_PX) arrangeTap.moved = true;
  }
}, { capture: true, passive: true });

document.addEventListener("pointerup", (e) => {
  if (e.pointerType !== "touch" && e.pointerType !== "pen") return;
  const cand = arrangeTap;
  if (cand && e.pointerId === cand.id) {
    arrangeTap = null;
    const hold = desktopHoldFingers.get(cand.holdId);
    const quick = performance.now() - cand.t <= ARRANGE_TAP_MAX_MS;
    if (!cand.moved && quick && hold && !hold.moved && !(iconDrag && iconDrag.moved) && !window.__win98Pinching) {
      arrangeGestureAt = performance.now();
      hold.arranged = true;
      clearTimeout(lpTimer); lpTimer = null; lpStart = null;
      lastEmptyTapUp = null;                  /* 뒤따르는 빈 바탕화면 더블탭(디스플레이 창) 방지 */
      suppressClicksBriefly(600);
      arrangeDesktopIconsNow();
    }
    return;
  }
  if (desktopHoldFingers.has(e.pointerId)) {
    const hold = desktopHoldFingers.get(e.pointerId);
    desktopHoldFingers.delete(e.pointerId);
    if (arrangeTap && arrangeTap.holdId === e.pointerId) cancelArrangeTap();
    /* 아이콘 정렬 제스처에 쓰인 손가락이 늦게 떨어져도, 그 뒤 첫 탭이 더블탭으로 오인되지 않게 */
    if ((hold && hold.arranged) || performance.now() - arrangeGestureAt < 700) lastEmptyTapUp = null;
  }
}, { capture: true, passive: true });

document.addEventListener("pointercancel", (e) => {
  if (e.pointerType !== "touch" && e.pointerType !== "pen") return;
  if (arrangeTap && e.pointerId === arrangeTap.id) arrangeTap = null;
  desktopHoldFingers.delete(e.pointerId);
}, { passive: true, capture: true });

/* ---------- 부팅 시퀀스: 1) BIOS POST (메모리 카운트업·드라이브 탐지·띡! 비프) → 2) Win98 부팅 스플래시 GIF(~3초, 탭하면 건너뛰기) → 바탕화면 ---------- */
const BOOT_SPLASH_MS = 3000;
const BIOS_MEM_MS = 1050;            /* 0K → 65536K OK */
const BIOS_MEM_STEP = 2048;          /* Award BIOS처럼 2048K 단위로 올라감 (32단계 ≈ 초당 30틱) */
const BIOS_MEM_TOTAL = 65536;
const BIOS_PNP_MS = 1020;            /* Award Plug and Play BIOS Extension 블록 */
const BIOS_DRIVE_MS = 1100;          /* 드르르르륵 — 플로피/HDD 헤드 시크 */
const BIOS_DET_MS = [1180, 1440, 1690, 1930]; /* Detecting 4줄 */
const BIOS_DMI_MS = 2250;            /* Verifying DMI Pool Data + 점 13개 */
const BIOS_DOT_MS = 22, BIOS_DOT_N = 13;
const BIOS_DEL_MS = 2560;            /* Press DEL to enter SETUP */
const BIOS_BEEP_MS = 2760;           /* 띡! 단발 비프 */
const BIOS_SPLASH_MS = 3050;         /* Win98 스플래시 + 부팅음 */
let bootSplashTimer = null, biosRaf = null, biosRunId = 0, biosStartedAt = 0;
let biosLastMemK = -1, biosLastDots = -1;
let biosSfxNodes = [];
function clearBootSplashTimer() {
  if (bootSplashTimer) { clearTimeout(bootSplashTimer); bootSplashTimer = null; }
}
function finishBootToDesktop(instant) {
  const ov = $("bootOverlay");
  if (!ov) return;
  clearBootSplashTimer();
  if (ov.dataset.bootDone === "1") return;
  ov.dataset.bootDone = "1";
  /* IE stays closed on boot: clean teal desktop only */
  if (window.Win98Saver && window.Win98Saver.isActive()) window.Win98Saver.wake();
  closeIeWindow();
  showHome();
  maybeOpenTravelTownFromQuery();
  if (instant) { ov.classList.add("hidden"); ov.classList.remove("posting", "booting", "fading"); return; }
  ov.classList.add("fading");
  setTimeout(() => { ov.classList.add("hidden"); ov.classList.remove("posting", "booting", "fading"); }, 430);
}
/* ?game=traveltown&room=CODE 로 들어오면 부팅 뒤 트래블타운 창을 바로 열고 방에 입장 */
function maybeOpenTravelTownFromQuery() {
  try {
    const sp = new URLSearchParams(location.search);
    if (sp.get("game") !== "traveltown") return;
    const room = (sp.get("room") || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4);
    let tries = 0;
    const timer = setInterval(() => {
      if (window.TravelTown) { clearInterval(timer); window.TravelTown.open(room ? { room: room } : undefined); }
      else if (++tries > 40) clearInterval(timer);
    }, 80);
  } catch {}
}
/* BIOS POST 화면을 '전원 켜기' 직전 상태(헤더 + 프로세서 + 깜빡이는 커서)로 되돌림 */
function resetBiosLines() {
  ["biosMemLine", "biosPnp1", "biosPnp2", "biosPnp3", "biosDet0", "biosDet1", "biosDet2", "biosDet3", "biosDet4", "biosDmi0", "biosDmi", "biosDel"].forEach((id) => { const el = $(id); if (el) el.hidden = true; });
  const v = $("biosMemVal"); if (v) v.textContent = "0K";
  const d = $("biosDmiDots"); if (d) d.textContent = "";
  const c = $("biosEndCursor"); if (c) c.hidden = false;
  biosLastMemK = -1; biosLastDots = -1;
}
function stopBiosPost() {
  biosRunId++;
  if (biosRaf) { cancelAnimationFrame(biosRaf); biosRaf = null; }
  biosSfxNodes.forEach((n) => { try { n.stop(0); } catch {} });
  biosSfxNodes = [];
}
function resetBootOverlay() {
  clearBootSplashTimer();
  stopBiosPost();
  resetBiosLines();
  const ov = $("bootOverlay");
  if (!ov) return;
  try { const ba = $("bootAudio"); if (ba) { ba.pause(); ba.currentTime = 0; } } catch {}
  ov.classList.remove("posting", "booting", "fading");
  ov.classList.remove("hidden");
  delete ov.dataset.bootDone;
}
/* '전원 켜기' 클릭 하나로 iOS 오디오 잠금 해제: <audio> 프라임(재생→즉시 정지) + AudioContext resume */
function primeBootAudio() {
  const ba = $("bootAudio"); if (!ba) return;
  try {
    ba.currentTime = 0;
    const p = ba.play();
    if (p && typeof p.catch === "function") p.catch(() => {});
    ba.pause();
    ba.currentTime = 0;
  } catch {}
}
/* BIOS POST 소리를 클릭 시각 기준 타임라인에 맞춰 예약(디코딩이 늦으면 남은 시간만큼만 늦춤) */
function scheduleBiosPostSfx(runId) {
  const ctx = audioCtx;
  if (!ctx || !sfxOn) return;
  getBiosAssets(ctx).then((assets) => {
    if (!assets || runId !== biosRunId || !sfxOn) return;
    const elapsed = performance.now() - biosStartedAt;
    const at = (ms, buf, gain, isBeep) => {
      const remMs = ms - elapsed;
      if (remMs < -120) return;
      const when = ctx.currentTime + Math.max(0, remMs / 1000);
      try {
        if (buf) {
          const src = ctx.createBufferSource(); src.buffer = buf;
          const g = ctx.createGain(); g.gain.value = gain;
          src.connect(g); g.connect(ctx.destination); src.start(when);
          biosSfxNodes.push(src);
        } else if (isBeep) {
          /* mp3 디코딩 실패 시 오실레이터로 띡! 대체 */
          const osc = ctx.createOscillator(), g = ctx.createGain();
          osc.type = "square"; osc.frequency.setValueAtTime(1000, when);
          g.gain.setValueAtTime(0.0001, when);
          g.gain.linearRampToValueAtTime(0.16, when + 0.003);
          g.gain.setValueAtTime(0.16, when + 0.068);
          g.gain.exponentialRampToValueAtTime(0.0001, when + 0.098);
          osc.connect(g); g.connect(ctx.destination);
          osc.start(when); osc.stop(when + 0.1);
          biosSfxNodes.push(osc);
        }
      } catch {}
    };
    at(BIOS_DRIVE_MS, assets.drive, 0.92, false);
    at(BIOS_BEEP_MS, assets.beep, 0.9, true);
  }).catch(() => {});
}
function enterBootSplash() {
  stopBiosPost();
  const ov = $("bootOverlay"); if (!ov) return;
  ov.classList.remove("posting");
  ov.classList.add("booting");
  clearBootSplashTimer();
  bootSplashTimer = setTimeout(() => finishBootToDesktop(false), BOOT_SPLASH_MS);
  playStartupChime();
}
$("bootEnterBtn").onclick = (e) => {
  e.stopPropagation();
  const ov = $("bootOverlay");
  if (!ov || ov.classList.contains("posting") || ov.classList.contains("booting")) return;
  const ctx = ensureAudio();
  primeBootAudio();
  if (ctx) getBiosAssets(ctx).catch(() => {});
  try { sessionStorage.setItem(BOOTED_KEY, "1"); } catch {}
  delete ov.dataset.bootDone;
  ov.classList.remove("fading", "hidden", "booting");
  ov.classList.add("posting");
  resetBiosLines();
  const runId = ++biosRunId;
  biosStartedAt = performance.now();
  $("biosMemLine").hidden = false;
  scheduleBiosPostSfx(runId);
  cancelAnimationFrame(biosRaf);
  const tick = (now) => {
    if (runId !== biosRunId || !ov.classList.contains("posting") || ov.dataset.bootDone === "1") { biosRaf = null; return; }
    const t = Math.max(0, now - biosStartedAt);
    const show = (id, on) => { const el = $(id); if (el && el.hidden === on) el.hidden = !on; };
    /* Memory Test : 0K → 65536K OK */
    const steps = Math.min(BIOS_MEM_TOTAL / BIOS_MEM_STEP, Math.floor((t / BIOS_MEM_MS) * (BIOS_MEM_TOTAL / BIOS_MEM_STEP)));
    const k = Math.min(BIOS_MEM_TOTAL, steps * BIOS_MEM_STEP);
    if (k !== biosLastMemK) {
      biosLastMemK = k;
      $("biosMemVal").textContent = k >= BIOS_MEM_TOTAL ? k + "K OK" : k + "K";
    }
    /* Award PnP → Detecting 4줄 */
    show("biosPnp1", t >= BIOS_PNP_MS); show("biosPnp2", t >= BIOS_PNP_MS); show("biosPnp3", t >= BIOS_PNP_MS);
    show("biosDet0", t >= BIOS_DET_MS[0]);
    show("biosDet1", t >= BIOS_DET_MS[0]); show("biosDet2", t >= BIOS_DET_MS[1]);
    show("biosDet3", t >= BIOS_DET_MS[2]); show("biosDet4", t >= BIOS_DET_MS[3]);
    /* Verifying DMI Pool Data + 점이 차례로 찍힘 */
    show("biosDmi0", t >= BIOS_DMI_MS); show("biosDmi", t >= BIOS_DMI_MS);
    const dots = t < BIOS_DMI_MS ? 0 : Math.min(BIOS_DOT_N, Math.floor((t - BIOS_DMI_MS) / BIOS_DOT_MS));
    if (dots !== biosLastDots) { biosLastDots = dots; $("biosDmiDots").textContent = ".".repeat(dots); }
    /* Press DEL to enter SETUP — 맨 아래 커서를 이 줄 끝으로 옮김 */
    if (t >= BIOS_DEL_MS && $("biosDel").hidden) { $("biosDel").hidden = false; $("biosEndCursor").hidden = true; }
    if (t >= BIOS_SPLASH_MS) { biosRaf = null; enterBootSplash(); return; }
    biosRaf = requestAnimationFrame(tick);
  };
  biosRaf = requestAnimationFrame(tick);
};
/* BIOS POST 중 어디든 탭하면 스플래시로 건너뛰고, 스플래시에서 다시 탭하면 바탕화면으로 */
$("bootOverlay").addEventListener("click", () => {
  const ov = $("bootOverlay");
  if (!ov || ov.dataset.bootDone === "1") return;
  if (ov.classList.contains("posting")) { enterBootSplash(); return; }
  if (ov.classList.contains("booting")) finishBootToDesktop(false);
});
/* ?skipboot=1 또는 이번 세션에서 이미 부팅한 뒤 돌아온 경우: BIOS·스플래시 부팅 화면 모두 건너뛰고 바로 바탕화면 */
(function initBootSkip() {
  let skip = false;
  try {
    if (new URLSearchParams(location.search).get("skipboot") === "1") skip = true;
    if (sessionStorage.getItem(BOOTED_KEY) === "1") skip = true;
  } catch {}
  if (!skip) { preloadBiosSfx(); return; }
  resetBootOverlay();
  $("bootOverlay").classList.add("hidden");
  $("bootOverlay").dataset.bootDone = "1";
  startupPlayed = true; /* 부팅 화면을 건너뛰었으니 부팅음도 울리지 않게 */
  try { sessionStorage.setItem(BOOTED_KEY, "1"); } catch {}
  if (window.Win98Saver && window.Win98Saver.isActive()) window.Win98Saver.wake();
  closeIeWindow();
  showHome();
  maybeOpenTravelTownFromQuery();
  try {
    const sp = new URLSearchParams(location.search);
    if (sp.has("skipboot")) {
      sp.delete("skipboot");
      const qs = sp.toString();
      history.replaceState(null, "", location.pathname + (qs ? "?" + qs : "") + location.hash);
    }
  } catch {}
})();
$("sfxBtn").onclick = (e) => { e.stopPropagation(); sfxOn = !sfxOn; window.__win98Muted = !sfxOn; $("sfxBtn").textContent = sfxOn ? "소리" : "꺼짐"; if (sfxOn) playClickSfx(); };
document.addEventListener("pointerdown", (e) => {
  const ov = $("bootOverlay");
  const onBiosScreen = ov && !ov.classList.contains("hidden") && !ov.classList.contains("booting") && !ov.classList.contains("fading");
  if (!startupPlayed && !onBiosScreen) playStartupChime();
  if (e.pointerType !== "touch" && e.target.closest("button, a")) playClickSfx(true);
}, { passive: true });

/* ---------- Winamp + YouTube ---------- */
const WA_TRACKS = [
  { title: "Y2K - 헤어진 후에 (1999)", vid: "_wGhBICSc38", dur: "3:33" },
  { title: "브라운아이즈 - 벌써 일년 (2001)", vid: "7mJLmpuxzaQ", dur: "4:20" },
  { title: "god - 촛불 하나 (2000)", vid: "d5OyqB4bOHE", dur: "3:31" },
  { title: "조성모 - 가시나무 (1998)", vid: "s_vBf5Do-D8", dur: "4:12" },
  { title: "조성모 - To Heaven (1998)", vid: "OYkf3QXmErM", dur: "4:27" },
  { title: "박효신 - 좋은 사람 (2003)", vid: "W7CcTfUu-mg", dur: "4:34" },
  { title: "박효신 - 바보 (2000)", vid: "jkKoA3VIi0M", dur: "4:19" },
  { title: "박효신 - 눈의 꽃 (2004)", vid: "sr3JaQ3h7YA", dur: "5:08" },
  { title: "H.O.T. - 캔디 (1996)", vid: "XQwsh9Ob2e0", dur: "3:56" },
  { title: "핑클 - 영원한 사랑 (1999)", vid: "wGbdFm9dAko", dur: "3:50" },
  { title: "S.E.S. - Dreams Come True (1998)", vid: "udTfbgydspY", dur: "3:48" },
  { title: "쿨 - 해변의 여인 (1997)", vid: "Vyo8YI-S_yU", dur: "3:47" },
  { title: "쿨 - 아로하 (2001)", vid: "Ddw83SZD6Go", dur: "4:02" },
  { title: "김범수 - 보고 싶다 (2000)", vid: "xtmxOrT_55A", dur: "4:46" },
  { title: "플라이 투 더 스카이 - Missing You (2001)", vid: "hE8kr4UuTTQ", dur: "4:05" },
  { title: "보아 - No.1 (2002)", vid: "ceZc-5p3g1w", dur: "3:42" }
];
window.WA_TRACKS = WA_TRACKS;
let waIdx = 0, waPlaying = false, ytPlayer = null, ytReady = false, waSpecTimer = null;
const audioBus = ("BroadcastChannel" in window) ? new BroadcastChannel("win98-audio") : null;
if (audioBus) audioBus.onmessage = (e) => {
  if (e.data && e.data.from === "saimaeul" && e.data.type === "play" && waPlaying) {
    waPlaying = false; startSpecAnim(false);
    const ws = $("waStatus"); if (ws) ws.textContent = "AzIT BGM 재생 중 (Winamp 멈춤)";
    if (ytReady && ytPlayer) { try { ytPlayer.pauseVideo(); } catch {} }
  }
};
function announceWinampPlay() { if (audioBus) { try { audioBus.postMessage({ from: "winamp", type: "play" }); } catch {} } }

const waSpecEl = $("waSpec");
for (let i = 0; i < 14; i++) { const b = document.createElement("div"); b.className = "wa-bar"; waSpecEl.appendChild(b); }
const waEqEl = $("waEq");
(function buildEq() {
  const scale = document.createElement("div");
  scale.className = "wa-eq-scale";
  scale.innerHTML = `<span>+12dB</span><span>0dB</span><span>-12dB</span>`;
  waEqEl.appendChild(scale);
  const labels = ["PRE", "60", "170", "310", "600", "1K", "3K", "6K", "12K", "14K", "16K"];
  const pos = [26, 18, 22, 20, 24, 17, 21, 23, 19, 22, 20];
  labels.forEach((lbl, idx) => {
    const col = document.createElement("div"); col.className = "wa-eq-col";
    col.innerHTML = `<div class="wa-eq-track"><div class="wa-eq-thumb" style="top:${pos[idx]}px"></div></div><span class="wa-eq-lbl">${lbl}</span>`;
    waEqEl.appendChild(col);
  });
})();
function fmtTime(sec) { sec = Math.max(0, Math.floor(sec || 0)); return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`; }
function renderWaList() {
  const pl = $("waPlaylist"); pl.innerHTML = "";
  WA_TRACKS.forEach((t, i) => {
    const btn = document.createElement("button"); btn.type = "button";
    btn.className = "wa-track" + (i === waIdx ? " active" : "");
    btn.innerHTML = `<span class="wa-track-title">${i + 1}. ${t.title}</span><span>${t.dur || "--:--"}</span>`;
    btn.onclick = () => playWaTrack(i);
    pl.appendChild(btn);
  });
  $("waTitle").textContent = `${waIdx + 1}. ${WA_TRACKS[waIdx].title}`;
  updatePlaylistTime();
  const active = pl.querySelector(".wa-track.active");
  if (active) setTimeout(() => active.scrollIntoView({ block: "nearest" }), 30);
}
function updatePlaylistTime(cur) {
  const totalSec = WA_TRACKS.reduce((a, t) => a + (function () { const p = String(t.dur || "").split(":"); return p.length === 2 ? (+p[0]) * 60 + (+p[1]) : 0; })(), 0);
  const c = cur !== undefined ? cur : (ytReady && ytPlayer && typeof ytPlayer.getCurrentTime === "function" ? ytPlayer.getCurrentTime() || 0 : 0);
  const el = $("waPlTime"); if (el) el.textContent = `${fmtTime(c)} / ${fmtTime(totalSec)}`;
}
renderWaList();

function loadYtApi() {
  if (window.YT && window.YT.Player) return;
  if (document.getElementById("ytApiScript")) return;
  const s = document.createElement("script"); s.id = "ytApiScript"; s.src = "https://www.youtube.com/iframe_api"; document.head.appendChild(s);
}
function enrichFromPlayer() {
  if (!ytReady || !ytPlayer) return;
  try {
    const data = typeof ytPlayer.getVideoData === "function" ? ytPlayer.getVideoData() : null;
    const track = WA_TRACKS[waIdx];
    if (data && data.title && track && track.added && track.title !== data.title) {
      track.title = data.title; renderWaList();
    }
    const dur = typeof ytPlayer.getDuration === "function" ? ytPlayer.getDuration() : 0;
    if (dur > 0 && track && (track.added || !track.dur || track.dur === "YouTube")) {
      track.dur = fmtTime(dur); renderWaList();
    }
  } catch {}
}
window.onYouTubeIframeAPIReady = function () {
  ytPlayer = new YT.Player("ytPlayerHost", {
    height: "1", width: "1", videoId: WA_TRACKS[waIdx].vid, playerVars: { playsinline: 1 },
    events: {
      onReady: () => { ytReady = true; },
      onStateChange: (ev) => {
        if (ev.data === YT.PlayerState.PLAYING || ev.data === YT.PlayerState.BUFFERING) enrichFromPlayer();
        if (ev.data === YT.PlayerState.ENDED) {
          if ($("waRepeatBtn").classList.contains("on")) playWaTrack(waIdx);
          else if ($("waShuffleBtn").classList.contains("on")) playWaTrack(Math.floor(Math.random() * WA_TRACKS.length));
          else playWaTrack((waIdx + 1) % WA_TRACKS.length);
        }
      }
    }
  });
};
function startSpecAnim(on) {
  clearInterval(waSpecTimer);
  if (!on) { waSpecEl.querySelectorAll(".wa-bar").forEach(b => b.style.height = "2px"); return; }
  waSpecTimer = setInterval(() => {
    waSpecEl.querySelectorAll(".wa-bar").forEach(b => { b.style.height = (2 + Math.floor(Math.random() * 13)) + "px"; });
    if (ytReady && ytPlayer && typeof ytPlayer.getCurrentTime === "function") {
      const sec = ytPlayer.getCurrentTime() || 0;
      $("waTime").textContent = fmtTime(sec);
      const dur = (typeof ytPlayer.getDuration === "function" ? ytPlayer.getDuration() : 0) || 1;
      const pct = Math.min(100, (sec / dur) * 100);
      const fill = $("waSeekFill"), knob = $("waSeekKnob");
      if (fill) fill.style.width = pct + "%";
      if (knob) knob.style.left = "calc(" + pct + "% - 5px)";
      updatePlaylistTime(sec);
      enrichFromPlayer();
    }
  }, 220);
}
function playWaTrack(idx) {
  waIdx = idx; renderWaList(); loadYtApi(); waPlaying = true; announceWinampPlay();
  $("waStatus").textContent = "재생 중 (YouTube)";
  startSpecAnim(true);
  const go = () => { if (ytReady && ytPlayer) { ytPlayer.loadVideoById(WA_TRACKS[waIdx].vid); ytPlayer.playVideo(); setTimeout(enrichFromPlayer, 900); } };
  if (ytReady && ytPlayer) go(); else setTimeout(go, 1200);
}
/* Winamp window show/hide. Inline display is set explicitly (not only via CSS class)
   and the window is re-clamped on screen, brought to front, and forced to repaint so
   restoring from the taskbar works reliably on iOS Safari too. */
function ensureWinampVisible() {
  const w = $("winampWin"); if (!w) return;
  const vw = window.innerWidth || document.documentElement.clientWidth || 390;
  const vh = window.innerHeight || document.documentElement.clientHeight || 844;
  let r = w.getBoundingClientRect();
  const off = !r.width || !r.height || r.right < 30 || r.left > vw - 30 || r.bottom < 30 || r.top > vh - 30;
  if (off) {
    waX = 0; waY = 0; waScale = 1;
    w.style.transform = "";
    w.style.position = ""; w.style.left = ""; w.style.top = ""; w.style.right = ""; w.style.bottom = "";
    w.style.width = ""; w.style.height = ""; w.style.margin = "";
    delete w.dataset.dragged;
    r = w.getBoundingClientRect();
  }
  if (r.width && r.height) {
    let dx = 0, dy = 0;
    const m = 4;
    if (r.right > vw - m) dx = vw - m - r.right;
    if (r.left < m) dx = m - r.left;
    if (r.bottom > vh - 38) dy = vh - 38 - r.bottom;
    if (r.top < m) dy = m - r.top;
    if (dx || dy) { waX += dx; waY += dy; updateWaTransform(); }
  }
}
function openWinamp() {
  const w = $("winampWin"); if (!w) return;
  w.classList.remove("minimized", "hidden-win");
  w.classList.add("open");
  w.style.display = "flex";
  w.style.visibility = "visible";
  w.style.opacity = "1";
  $("taskWaBtn").classList.remove("hidden"); $("taskWaBtn").classList.add("pressed");
  if (typeof bringToFront === "function") bringToFront(w);
  if ((parseInt(w.style.zIndex || "0", 10) || 0) < 80) w.style.zIndex = "80";
  try { ensureWinampVisible(); } catch {}
  void w.offsetWidth; /* iOS Safari repaint nudge after display:none -> flex */
  loadYtApi();
}
function minimizeWinamp() {
  const w = $("winampWin"); if (!w) return;
  w.classList.remove("open");
  w.style.display = "none";
  $("taskWaBtn").classList.remove("pressed");
}
function closeWinamp() {
  const w = $("winampWin"); if (!w) return;
  w.classList.remove("open", "minimized");
  w.style.display = "";
  $("taskWaBtn").classList.add("hidden"); $("taskWaBtn").classList.remove("pressed");
  stopWinampPlayback();
}
let waToggleAt = 0;
function toggleWinamp() {
  const now = Date.now();
  if (now - waToggleAt < 320) return; /* ignore duplicate/ghost activation from a single tap */
  waToggleAt = now;
  const w = $("winampWin");
  const shown = w.classList.contains("open") && w.style.display !== "none";
  if (shown) minimizeWinamp(); else openWinamp();
}
$("winampTopBtn").onclick = toggleWinamp;
$("waMinBtn").onclick = minimizeWinamp;
$("waCloseBtn").onclick = closeWinamp;
$("taskWaBtn").onclick = toggleWinamp;
$("waPlay").onclick = () => playWaTrack(waIdx);
$("waPause").onclick = () => { waPlaying = false; startSpecAnim(false); $("waStatus").textContent = "일시정지"; if (ytReady && ytPlayer) ytPlayer.pauseVideo(); };
$("waStop").onclick = () => { waPlaying = false; startSpecAnim(false); $("waTime").textContent = "00:00"; $("waStatus").textContent = "정지됨"; const f=$("waSeekFill"), k=$("waSeekKnob"); if(f)f.style.width="0%"; if(k)k.style.left="0%"; if (ytReady && ytPlayer) ytPlayer.stopVideo(); };
$("waEjectBtn").onclick = () => $("waStop").click();
$("waPrev").onclick = () => playWaTrack((waIdx - 1 + WA_TRACKS.length) % WA_TRACKS.length);
$("waNext").onclick = () => playWaTrack((waIdx + 1) % WA_TRACKS.length);
["waShuffleBtn", "waRepeatBtn", "waEqOnBtn", "waEqAutoBtn"].forEach(id => {
  const b = $(id); if (b) b.onclick = () => b.classList.toggle("on");
});
if ($("waEqBtn")) $("waEqBtn").onclick = () => {
  const on = $("waEqPanel").classList.toggle("collapsed");
  $("waEqBtn").classList.toggle("on", !on);
};
if ($("waPlBtn")) $("waPlBtn").onclick = () => {
  const on = $("waPlPanel").classList.toggle("collapsed");
  $("waPlBtn").classList.toggle("on", !on);
};
if ($("waPresetsBtn")) $("waPresetsBtn").onclick = () => alert("EQ 프리셋\n\nRock · Pop · Classic · Jazz (데모 스킨)");
if ($("waSelBtn")) $("waSelBtn").onclick = () => { if (WA_TRACKS.length) alert("플레이리스트 " + WA_TRACKS.length + "곡이 모두 선택되었습니다."); };
if ($("waMiscBtn")) $("waMiscBtn").onclick = () => alert("Winamp 2.x 클래식 스킨\n유튜브 백그라운드 재생 · " + WA_TRACKS.length + "곡");
if ($("waRemBtn")) $("waRemBtn").onclick = () => {
  if (WA_TRACKS.length <= 1) return;
  WA_TRACKS.splice(waIdx, 1); if (waIdx >= WA_TRACKS.length) waIdx = WA_TRACKS.length - 1;
  renderWaList();
};
$("waAddBtn").onclick = async () => {
  const raw = prompt("추가할 유튜브 영상 주소(URL)나 ID를 입력하세요:");
  if (!raw) return;
  const m = raw.match(/(?:v=|youtu\.be\/|shorts\/)([A-Za-z0-9_-]{11})/) || raw.match(/^([A-Za-z0-9_-]{11})$/);
  if (!m) { alert("유튜브 주소를 확인해 주세요!"); return; }
  const vid = m[1];
  let title = "불러오는 중... (YouTube)";
  let dur = "--:--";
  try {
    const res = await fetch("https://www.youtube.com/oembed?url=" + encodeURIComponent("https://www.youtube.com/watch?v=" + vid) + "&format=json");
    if (res.ok) { const data = await res.json(); if (data.title) title = data.title; }
  } catch {}
  WA_TRACKS.push({ title, vid, dur, added: true });
  renderWaList();
  playWaTrack(WA_TRACKS.length - 1);
};

/* Winamp drag + pinch */
const waWin = $("winampWin");
let waScale = 1, waX = 0, waY = 0, waPinchDist = 0, waPinchBase = 1;
let waDrag = false, waDragSX = 0, waDragSY = 0, waDragBX = 0, waDragBY = 0;
function updateWaTransform() { waWin.style.transform = `translate(${waX}px, ${waY}px) scale(${waScale})`; }
waWin.addEventListener("touchstart", (e) => {
  if (e.target.closest("button, .wa-track, .wa-titlebar")) return;
  if (e.touches.length === 2) {
    waDrag = false;
    waPinchDist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
    waPinchBase = waScale;
  } else if (e.touches.length === 1) {
    waDrag = true; waDragSX = e.touches[0].clientX; waDragSY = e.touches[0].clientY; waDragBX = waX; waDragBY = waY;
  }
}, { passive: true });
waWin.addEventListener("touchmove", (e) => {
  if (e.touches.length === 2 && waPinchDist > 10) {
    e.preventDefault();
    const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
    waScale = Math.min(1.35, Math.max(0.55, waPinchBase * (d / waPinchDist))); updateWaTransform();
  } else if (e.touches.length === 1 && waDrag) {
    e.preventDefault(); waX = waDragBX + (e.touches[0].clientX - waDragSX); waY = waDragBY + (e.touches[0].clientY - waDragSY); updateWaTransform();
  }
}, { passive: false });
waWin.addEventListener("touchend", (e) => { if (e.touches.length < 2) waPinchDist = 0; if (e.touches.length === 0) waDrag = false; });

/* generic window dragging by title bar (mouse + touch) */
let winZTop = 40;
function bringToFront(win) {
  if (!win) return;
  winZTop = Math.max(winZTop, 40) + 1;
  win.style.zIndex = String(winZTop);
}
window.bringToFront = bringToFront;
function makeDraggable(win, handle) {
  let sx = 0, sy = 0, bx = 0, by = 0, drag = false, dragMode = "layout";
  let ptx0 = 0, pty0 = 0;
  const start = (x, y) => {
    if (win.classList.contains("maximized")) return;
    /* 두 손가락 핀치로 확대/축소된 창은 transform 값을 직접 움직여 드래그한다 */
    const ps = window.__win98PinchState ? window.__win98PinchState(win) : null;
    if (ps && ps.base && win.style.transform && win.style.transform !== "none") {
      drag = true; dragMode = "pinch"; sx = x; sy = y; ptx0 = ps.tx; pty0 = ps.ty;
      return;
    }
    dragMode = "layout";
    const r = win.getBoundingClientRect();
    if (!win.dataset.dragged) {
      win.style.position = "fixed"; win.style.left = r.left + "px"; win.style.top = r.top + "px";
      win.style.right = "auto"; win.style.bottom = "auto"; win.style.margin = "0";
      win.style.width = r.width + "px"; win.style.height = r.height + "px";
      win.dataset.dragged = "1";
    }
    drag = true; sx = x; sy = y; bx = parseFloat(win.style.left) || r.left; by = parseFloat(win.style.top) || r.top;
  };
  const move = (x, y) => {
    if (!drag) return;
    if (dragMode === "pinch") {
      const ps = window.__win98PinchState && window.__win98PinchState(win);
      if (!ps || !ps.base) { drag = false; return; }
      ps.tx = ptx0 + (x - sx); ps.ty = pty0 + (y - sy);
      if (window.__win98PinchApply) window.__win98PinchApply(win);
      return;
    }
    const nx = Math.max(-40, Math.min(innerWidth - 60, bx + (x - sx)));
    const ny = Math.max(0, Math.min(innerHeight - 70, by + (y - sy)));
    win.style.left = nx + "px"; win.style.top = ny + "px";
  };
  handle.addEventListener("pointerdown", (e) => { if (e.target.closest("button")) return; start(e.clientX, e.clientY); try { handle.setPointerCapture(e.pointerId); } catch {} });
  handle.addEventListener("pointermove", (e) => { if (drag) { e.preventDefault(); move(e.clientX, e.clientY); } });
  handle.addEventListener("pointerup", () => { drag = false; });
  handle.addEventListener("pointercancel", () => { drag = false; });
}
makeDraggable(ieWindow, $("ieTitleBar"));
makeDraggable(waWin, $("waTitleBar"));
window.makeWin98Draggable = makeDraggable;

window.addEventListener("resize", () => { if (frameScroller.style.display === "block") applyScale(getFitScale()); });

/* myPc window controls */
if ($("myPcWindow")) {
  $("myPcMinBtn").onclick = minimizeMyPcWindow;
  $("myPcCloseBtn").onclick = closeMyPcWindow;
  $("taskMyPcBtn").onclick = () => { if ($("myPcWindow").classList.contains("open")) minimizeMyPcWindow(); else openMyPcWindow(); };
  $("myPcWindow").querySelectorAll("[data-pc]").forEach(b => b.addEventListener("dblclick", () => {
    if (b.dataset.pc === "drive") { closeMyPcWindow(); openIeWindow(); showHome(); }
    else if (b.dataset.pc === "radio") { showRadioFolder(true); }
    else alert("Windows 98 웹 타임머신\n\n이 컴퓨터는 옛날 인터넷을 여행하는 추억용 데스크입니다.");
  }));
  makeDraggable($("myPcWindow"), $("myPcWindow").querySelector(".title-bar"));
}

/* AzIT 내장 창 controls + iframe에서 오는 최소화 요청 */
if ($("saimaeulWindow")) {
  $("saimaeulMinBtn").onclick = minimizeSaimaeulWindow;
  $("saimaeulMaxBtn").onclick = toggleMaximizeSaimaeulWindow;
  $("saimaeulCloseBtn").onclick = closeSaimaeulWindow;
  $("taskSaimaeulBtn").onclick = () => {
    if ($("saimaeulWindow").classList.contains("open")) minimizeSaimaeulWindow();
    else openSaimaeul();
  };
  $("saimaeulTitleBar").addEventListener("dblclick", toggleMaximizeSaimaeulWindow);
  makeDraggable($("saimaeulWindow"), $("saimaeulTitleBar"));
}
/* 피촌쿤 액션 내장 창 controls */
if ($("pichonkunWindow")) {
  $("pichonkunMinBtn").onclick = minimizePichonkunWindow;
  $("pichonkunMaxBtn").onclick = toggleMaximizePichonkunWindow;
  $("pichonkunCloseBtn").onclick = closePichonkunWindow;
  $("taskPichonkunBtn").onclick = () => {
    if ($("pichonkunWindow").classList.contains("open")) minimizePichonkunWindow();
    else openPichonkun();
  };
  $("pichonkunTitleBar").addEventListener("dblclick", toggleMaximizePichonkunWindow);
  makeDraggable($("pichonkunWindow"), $("pichonkunTitleBar"));
}
/* 🧛 이방인 내장 창 controls */
if ($("apocalypseWindow")) {
  $("apocalypseMinBtn").onclick = minimizeApocalypseWindow;
  $("apocalypseMaxBtn").onclick = toggleMaximizeApocalypseWindow;
  $("apocalypseCloseBtn").onclick = closeApocalypseWindow;
  $("taskApocalypseBtn").onclick = () => {
    if ($("apocalypseWindow").classList.contains("open")) minimizeApocalypseWindow();
    else openApocalypse();
  };
  $("apocalypseTitleBar").addEventListener("dblclick", toggleMaximizeApocalypseWindow);
  makeDraggable($("apocalypseWindow"), $("apocalypseTitleBar"));
}
window.addEventListener("message", (e) => {
  if (e.origin !== window.location.origin) return;
  const d = e.data;
  if (!d || typeof d !== "object") return;
  if (d.type === "saimaeul-minimize") {
    const w = $("saimaeulWindow");
    if (w && w.classList.contains("open")) minimizeSaimaeulWindow();
  }
});

/* ---------- 내 컴퓨터 ▸ 예전 라디오 목록 (.avi 목록 보기) ----------
   v5.8: WMP와 같은 window.WMPDate 파서로 연도·월 <select> 필터를 겁니다(검색어와 AND). */
const radioYearSel = () => $("mpcRadioYear");
const radioMonthSel = () => $("mpcRadioMonth");
const radioDateResetBtn = () => $("mpcRadioDateReset");
function radioDateApi() { return window.WMPDate || null; }
function radioDateFilterState() {
  const ys = radioYearSel(), ms = radioMonthSel();
  const yv = ys ? ys.value : "";
  const mv = ms ? ms.value : "";
  return { year: yv, month: yv === "none" ? "" : mv };
}
function radioDateActive(f) { return !!(f.year || f.month); }
function radioDateLabel(f) {
  const D = radioDateApi();
  if (D) return D.filterLabel(f.year, f.month);
  return [f.year && f.year + "년", f.month && f.month + "월"].filter(Boolean).join(" ");
}
function syncRadioDateStyles() {
  const f = radioDateFilterState();
  const ys = radioYearSel(), ms = radioMonthSel(), rb = radioDateResetBtn();
  if (ys) ys.classList.toggle("mp-date-on", !!f.year);
  if (ms) ms.classList.toggle("mp-date-on", !!f.month);
  if (rb) rb.hidden = !radioDateActive(f);
}
function buildRadioYearOptions() {
  const ys = radioYearSel();
  const D = radioDateApi();
  const eps = window.WMP_EPISODES || [];
  if (!ys || !D) return;
  const prev = ys.value;
  const rows = D.yearCounts(eps);
  ys.innerHTML = "";
  const all = document.createElement("option");
  all.value = ""; all.textContent = "전체 연도";
  ys.appendChild(all);
  rows.forEach((r) => {
    const o = document.createElement("option");
    o.value = r.value;
    o.textContent = `${r.label} (${r.count})`;
    ys.appendChild(o);
  });
  ys.value = rows.some((r) => r.value === prev) ? prev : "";
  syncRadioDateStyles();
}
function buildRadioMonthOptions() {
  const ms = radioMonthSel();
  const D = radioDateApi();
  const eps = window.WMP_EPISODES || [];
  if (!ms || !D) return;
  const f = radioDateFilterState();
  const prev = ms.value;
  ms.innerHTML = "";
  if (f.year === "none") {
    const o = document.createElement("option");
    o.value = ""; o.textContent = "날짜 미상";
    ms.appendChild(o);
    ms.disabled = true;
    ms.value = "";
    syncRadioDateStyles();
    return;
  }
  const counts = D.monthCounts(eps, f.year);
  const all = document.createElement("option");
  all.value = ""; all.textContent = "전체 월";
  ms.appendChild(all);
  for (let m = 1; m <= 12; m++) {
    const o = document.createElement("option");
    o.value = String(m);
    o.textContent = counts[m] ? `${m}월 (${counts[m]})` : `${m}월`;
    if (!counts[m]) o.disabled = true;
    ms.appendChild(o);
  }
  ms.disabled = false;
  ms.value = (prev && counts[parseInt(prev, 10)]) ? prev : "";
  syncRadioDateStyles();
}
function initRadioDateFilters() {
  const ys = radioYearSel();
  if (!ys || ys.options.length) { syncRadioDateStyles(); return; }
  buildRadioYearOptions();
  buildRadioMonthOptions();
}

function buildRadioList(query) {
  const list = $("mpcRadioList");
  if (!list) return;
  const eps = (window.WMP_EPISODES || []);
  const D = radioDateApi();
  const f = radioDateFilterState();
  const dateOn = radioDateActive(f) && !!D;
  const terms = String(query || "").trim().toLowerCase().split(/\s+/).filter(Boolean);
  let shown = [];
  eps.forEach((ep, i) => {
    if (dateOn && !D.matchesFilter(ep, f.year, f.month)) return;
    if (terms.length) {
      const hay = (ep.title + " " + (ep.g || "") + " " + (ep.dur || "")).toLowerCase();
      if (!terms.every((t) => hay.includes(t) || D.matchTerm(ep, t))) return;
    }
    shown.push(i);
  });
  if (dateOn) shown = D.sortIndices(shown, eps);
  list.innerHTML = "";
  const count = $("mpcRadioCount");
  if (count) {
    const tag = [];
    if (dateOn) tag.push(radioDateLabel(f));
    if (terms.length) tag.push("검색");
    count.textContent = tag.length ? `(${tag.join(" · ")} ${shown.length}개 / 전체 ${eps.length}개 파일)` : `(${eps.length}개 파일)`;
  }
  if (!eps.length) {
    list.innerHTML = '<div class="mpc-radio-empty">라디오 목록을 불러오지 못했습니다.</div>';
    return;
  }
  if (!shown.length) {
    list.innerHTML = `<div class="mpc-radio-empty">${terms.length ? "검색어" : "선택한 날짜"}와 맞는 옛 라디오 방송이 없습니다.</div>`;
    return;
  }
  const frag = document.createDocumentFragment();
  shown.forEach((i) => {
    const ep = eps[i];
    const b = document.createElement("button");
    b.type = "button";
    b.className = "mpc-radio-item";
    b.dataset.radioIdx = String(i);
    b.title = ep.dur ? `${ep.title} (${ep.dur})` : ep.title;
    const img = document.createElement("img");
    img.src = "/icons/avi-16.png"; img.width = 16; img.height = 16; img.alt = "";
    const nm = document.createElement("span");
    nm.className = "mpc-radio-name";
    nm.textContent = ep.title;
    const dt = document.createElement("span");
    dt.className = "mpc-radio-date";
    if (D) dt.textContent = D.short(D.parseTitle(ep.title));
    else {
      const m = /^\[(\d{2})(\d{2})(\d{2})\]/.exec(ep.title || "");
      const m6 = /^\[(\d{4})(\d{2})\]/.exec(ep.title || "");
      const m4 = /^\[(\d{4})\]/.exec(ep.title || "");
      if (m) dt.textContent = `${m[1]}.${m[2]}.${m[3]}`;
      else if (m6) dt.textContent = `${m6[1].slice(2)}.${m6[2]}`;
      else if (m4) dt.textContent = `${m4[1].slice(2)}`;
    }
    b.append(img, nm, dt);
    if (ep.dur) {
      const du = document.createElement("span");
      du.className = "mpc-radio-dur";
      du.textContent = ep.dur;
      b.append(du);
    }
    b.addEventListener("click", () => {
      try {
        if (window.MediaPlayer && window.MediaPlayer.openEpisode) window.MediaPlayer.openEpisode(i);
      } catch {}
      if (window.playClickSfx) window.playClickSfx(true);
    });
    frag.appendChild(b);
  });
  list.appendChild(frag);
  syncRadioDateStyles();
}
function showRadioFolder(show) {
  const home = $("myPcHome"), view = $("myPcRadioView");
  if (!home || !view) return;
  if (show) {
    initRadioDateFilters();
    buildRadioList(($("mpcRadioSearch") || {}).value || "");
    home.hidden = true; home.style.display = "none";
    view.hidden = false; view.style.display = "flex";
    const list = $("mpcRadioList"); if (list) list.scrollTop = 0;
  } else {
    view.hidden = true; view.style.display = "none";
    home.hidden = false; home.style.display = "flex";
  }
  const w = $("myPcWindow");
  if (w) w.classList.toggle("myPc-radio-mode", !!show);
}
(function bindPcRadio() {
  const folder = $("pcRadioFolder");
  if (folder) {
    folder.addEventListener("click", (e) => { e.preventDefault(); showRadioFolder(true); });
  }
  const up = $("mpcRadioUpBtn");
  if (up) up.addEventListener("click", () => showRadioFolder(false));
  const box = $("mpcRadioSearch");
  const rerun = () => buildRadioList(box ? box.value : "");
  if (box) {
    let tmr = 0;
    box.addEventListener("input", () => { clearTimeout(tmr); tmr = setTimeout(rerun, 120); });
    box.addEventListener("keydown", (e) => { if (e.key === "Escape") { box.value = ""; rerun(); } });
  }
  const ys = radioYearSel(), ms = radioMonthSel(), rb = radioDateResetBtn();
  if (ys) ys.addEventListener("change", () => { buildRadioMonthOptions(); rerun(); });
  if (ms) ms.addEventListener("change", () => { syncRadioDateStyles(); rerun(); });
  if (rb) rb.addEventListener("click", () => {
    if (ys) ys.value = "";
    buildRadioMonthOptions();
    if (ms) ms.value = "";
    syncRadioDateStyles();
    rerun();
  });
})();

/* ===== 모든 .win-window 창 두 손가락 핀치 리사이즈 (0.6x ~ 1.4x, 화면 안으로 제한) =====
   - mpWindow(미디어 플레이어)·realWindow(리얼플레이어)는 각자 자체 핀치 구현이 있어 제외
   - podoWindow 는 사진 편집 캔버스(#podoStage) 안의 두 손가락 제스처(사진 크기/회전)를 건드리지 않도록
     캔버스 밖(제목줄·갤러리 등)에서 시작한 핀치만 창 크기 조절로 처리 */
(function initWin98WindowPinch() {
  const SKIP = { mpWindow: 1, realWindow: 1 };
  const states = new WeakMap();
  const CLS = "win-pinching";
  const screenSize = () => ({
    vw: window.innerWidth || document.documentElement.clientWidth || 390,
    vh: window.innerHeight || document.documentElement.clientHeight || 844
  });
  function readBaseRect(win) {
    const prev = win.style.transform;
    win.style.transform = "none";
    const r = win.getBoundingClientRect();
    win.style.transform = prev;
    return { left: r.left, top: r.top, width: r.width, height: r.height };
  }
  function maxScaleFor(base) {
    const { vw, vh } = screenSize();
    const fitW = (vw - 8) / Math.max(1, base.width);
    const fitH = (vh - 38 - 8) / Math.max(1, base.height);
    return Math.max(0.6, Math.min(1.4, Math.min(fitW, fitH)));
  }
  function getState(win) {
    let s = states.get(win);
    if (!s) {
      s = { scale: 1, tx: 0, ty: 0, base: null, pointers: new Map(), gesture: null, suppressUntil: 0, pinching: false };
      states.set(win, s);
    }
    return s;
  }
  function applyTransform(win, s) {
    if (Math.abs(s.scale - 1) < 0.002) {
      /* 1배로 돌아오면 원래 자리·크기로 딱 되돌린다 */
      s.scale = 1; s.tx = 0; s.ty = 0;
      win.style.transform = ""; win.style.transformOrigin = ""; delete win.dataset.scale;
      return;
    }
    win.style.transformOrigin = "top left";
    win.style.transform = `translate(${s.tx.toFixed(2)}px, ${s.ty.toFixed(2)}px) scale(${s.scale.toFixed(4)})`;
    win.dataset.scale = s.scale.toFixed(3);
  }
  function clampState(s) {
    const b = s.base; if (!b) return;
    const { vw, vh } = screenSize();
    const w = b.width * s.scale, h = b.height * s.scale;
    const minTx = 4 - b.left, maxTx = vw - 4 - w - b.left;
    if (maxTx >= minTx) s.tx = Math.min(maxTx, Math.max(minTx, s.tx));
    else s.tx = Math.round((vw - w) / 2) - b.left;
    const minTy = 4 - b.top, maxTy = vh - 38 - 4 - h - b.top;
    if (maxTy >= minTy) s.ty = Math.min(maxTy, Math.max(minTy, s.ty));
    else s.ty = Math.round((vh - 38 - h) / 2) - b.top;
  }
  function clearPinch(win, s) {
    s.scale = 1; s.tx = 0; s.ty = 0; s.base = null; s.gesture = null; s.pinching = false; s.pointers.clear();
    win.style.transform = ""; win.style.transformOrigin = ""; delete win.dataset.scale;
    win.classList.remove(CLS);
    window.__win98Pinching = false;
  }
  function resetWin(win) {
    const s = states.get(win);
    if (s) clearPinch(win, s);
    else { win.style.transform = ""; win.style.transformOrigin = ""; delete win.dataset.scale; win.classList.remove(CLS); }
  }
  function beginPinch(win, s, e) {
    const pts = Array.from(s.pointers.values());
    const base = readBaseRect(win);
    const vr = win.getBoundingClientRect();
    const transformed = !!(win.style.transform && win.style.transform !== "none");
    const curScale = transformed ? (parseFloat(win.dataset.scale || "1") || 1) : 1;
    s.base = base;
    s.scale = curScale;
    s.tx = transformed ? vr.left - base.left : 0;
    s.ty = transformed ? vr.top - base.top : 0;
    const rect = { left: base.left + s.tx, top: base.top + s.ty, width: base.width * s.scale, height: base.height * s.scale };
    const mid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
    s.gesture = {
      d0: Math.max(12, Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y)),
      s0: s.scale,
      u: (mid.x - rect.left) / Math.max(1, rect.width),
      v: (mid.y - rect.top) / Math.max(1, rect.height),
      maxS: maxScaleFor(base)
    };
    s.pinching = true;
    s.suppressUntil = Date.now() + 520;
    window.__win98Pinching = true;
    win.classList.add(CLS);
    try { window.dispatchEvent(new CustomEvent("win98pinchstart", { detail: { win } })); } catch {}
    try { win.setPointerCapture(e.pointerId); } catch {}
  }
  function endPointer(win, s, e) {
    if (!s.pointers.has(e.pointerId)) return;
    s.pointers.delete(e.pointerId);
    if (s.pinching && s.pointers.size < 2) {
      s.pinching = false; s.gesture = null;
      win.classList.remove(CLS);
      window.__win98Pinching = false;
      s.suppressUntil = Date.now() + 360;
    }
  }
  function bind(win) {
    if (!win || !win.id || SKIP[win.id]) return;
    const s = getState(win);
    win.addEventListener("pointerdown", (e) => {
      if (!win.classList.contains("open") || win.classList.contains("hidden-win")) return;
      if (e.pointerType === "mouse" && e.button !== 0) return;
      if (win.id === "podoWindow" && e.target.closest && e.target.closest("#podoStage, #podoCanvas")) return;
      s.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (s.pointers.size === 2) {
        try { e.preventDefault(); } catch {}
        beginPinch(win, s, e);
      }
    }, true);
    win.addEventListener("pointermove", (e) => {
      if (!s.pointers.has(e.pointerId)) return;
      s.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (s.gesture && s.pointers.size >= 2) {
        try { e.preventDefault(); e.stopPropagation(); } catch {}
        const pts = Array.from(s.pointers.values());
        const g = s.gesture;
        const d = Math.max(12, Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y));
        s.scale = Math.max(0.6, Math.min(g.maxS, g.s0 * (d / g.d0)));
        const midNow = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
        const b = s.base;
        s.tx = (midNow.x - g.u * b.width * s.scale) - b.left;
        s.ty = (midNow.y - g.v * b.height * s.scale) - b.top;
        s.suppressUntil = Date.now() + 420;
        clampState(s);
        applyTransform(win, s);
      }
    }, { capture: true, passive: false });
    /* iOS Safari 에서도 두 손가락 스크롤·확대가 끼어들지 않도록 터치 이동을 막는다 */
    const inPodoStage = (e) => !!(win.id === "podoWindow" && e.target && e.target.closest && e.target.closest("#podoStage, #podoCanvas"));
    win.addEventListener("touchstart", (e) => {
      if (inPodoStage(e)) return;
      if (e.touches && e.touches.length >= 2 && e.cancelable) {
        try { e.preventDefault(); } catch {}
      }
    }, { passive: false });
    win.addEventListener("touchmove", (e) => {
      if (inPodoStage(e)) return;
      if (e.touches && e.touches.length >= 2 && (s.pinching || s.pointers.size >= 2) && e.cancelable) {
        try { e.preventDefault(); } catch {}
      }
    }, { passive: false });
    window.addEventListener("pointerup", (e) => endPointer(win, s, e), true);
    window.addEventListener("pointercancel", (e) => endPointer(win, s, e), true);
    win.addEventListener("click", (e) => {
      if (Date.now() < s.suppressUntil) { try { e.stopPropagation(); e.preventDefault(); } catch {} return; }
      if (e.target.closest && e.target.closest(".max-btn")) clearPinch(win, s);
    }, true);
  }
  document.querySelectorAll(".win-window").forEach(bind);

  window.__win98PinchState = (win) => states.get(win) || null;
  window.__win98PinchApply = (win) => {
    const s = states.get(win); if (!s || !s.base) return;
    clampState(s); applyTransform(win, s);
  };
  window.__win98ResetPinch = resetWin;
})();
