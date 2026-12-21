/* ===== 🌙 절전 모드 — Windows 98 Plus! 화면보호기 (미스터리 / 비행기 랜덤) =====
   시작 메뉴 > 절전 모드: 열려 있던 창과 작업은 그대로 두고, 전체 화면으로
   Windows 98 Plus! 화면보호기 영상 두 편 중 하나를 무작위로 골라 골라
   (public/saver-mystery.mp4 미스터리 · public/saver-plane.mp4 비행기)
   4:3 원본 비율 그대로(object-fit: contain, 검은 바탕) 반복 재생합니다.
   - 작업표시줄 '소리'가 켜져 있으면 시작 메뉴 탭 제스처 안에서 소리와 함께 재생을 시도하고,
     브라우저가 소리 있는 자동 재생을 막으면 음소거로 바꿔 장면은 항상 재생합니다.
   - 화면 아무 곳이나 탭/클릭/키 입력하면 영상을 멈추고 처음으로 되돌린 뒤
     열려 있던 창·작업 그대로 즉시 깨어납니다.
   - 영상을 불러오지 못할 때만 가벼운 별빛 화면으로 대체합니다. */
(function initWin98Saver() {
  "use strict";
  const overlay = document.getElementById("saverOverlay");
  const video = document.getElementById("saverVideo");
  const canvas = document.getElementById("saverCanvas");
  const labelEl = document.getElementById("saverLabel");
  if (!overlay || !video) return;

  const HINT_MUSIC = "🌙 화면보호기 · 🎵 음악 계속 재생 중 · 터치하면 깨어납니다";
  const SAVERS = [
    { id: "mystery", name: "미스터리 화면보호기", src: "/saver-mystery.mp4" },
    { id: "plane", name: "비행기 화면보호기", src: "/saver-plane.mp4" }
  ];

  let active = false;
  let fallback = false;
  let wakeGuardUntil = 0;
  let labelTimer = 0;
  let musicKept = false; /* 절전 모드에 들어온 순간 Winamp/라디오가 재생 중이었는지 */
  let chosen = SAVERS[0]; /* 이번 절전 모드에서 무작위로 고른 화면보호기 */

  function hintFor() {
    return `🌙 ${chosen.name} · 화면을 터치하면 깨어납니다`;
  }

  /* ---------- Winamp · 미디어 플레이어 라디오 재생 중인지 ---------- */
  function isMusicPlaying() {
    try { if (typeof window.isAnyMusicPlaying === "function" && window.isAnyMusicPlaying()) return true; } catch (_) {}
    try { if (typeof window.isWinampPlaying === "function" && window.isWinampPlaying()) return true; } catch (_) {}
    try {
      if (window.MediaPlayer) {
        if (typeof window.MediaPlayer.isPlaying === "function" && window.MediaPlayer.isPlaying()) return true;
        if (typeof window.MediaPlayer.isActive === "function" && window.MediaPlayer.isActive()) return true;
      }
    } catch (_) {}
    return false;
  }

  /* ---------- 작업표시줄 소리(소리/꺼짐) 상태 ---------- */
  function soundOn() {
    try { if (typeof window.isSfxOn === "function") return !!window.isSfxOn(); } catch (_) {}
    return true;
  }

  /* ---------- subtle bottom hint ---------- */
  function showHint(text) {
    if (!labelEl) return;
    labelEl.textContent = text || hintFor();
    labelEl.classList.add("show");
    clearTimeout(labelTimer);
    labelTimer = setTimeout(() => labelEl.classList.remove("show"), 4200);
  }

  /* ---------- video playback ---------- */
  function playWithSoundThenMute() {
    /* 음악·라디오가 재생 중이면 화면보호기 영상은 반드시 음소거:
       소리 있는 영상이 시작되면 휴대폰(iOS)·브라우저가 기존 오디오(YouTube/HLS)를 멈추거나 오디오 세션을 빼앗을 수 있어요. */
    if (musicKept) {
      video.muted = true;
      let pm = null;
      try { pm = video.play(); } catch (_) { pm = null; }
      if (pm && typeof pm.catch === "function") {
        pm.catch(() => { if (active && !fallback) beginFallback(); });
      }
      return;
    }
    /* 시작 메뉴 탭 제스처 안에서 호출되므로 소리 켜진 재생을 먼저 시도 */
    video.muted = !soundOn();
    let p = null;
    try { p = video.play(); } catch (_) { p = null; }
    if (p && typeof p.catch === "function") {
      p.catch(() => {
        if (!active || fallback) return;
        if (video.muted) { beginFallback(); return; }
        /* 브라우저가 소리 있는 자동 재생을 막음 → 음소거로 전환해 장면은 항상 재생 */
        video.muted = true;
        let p2 = null;
        try { p2 = video.play(); } catch (_) { p2 = null; }
        if (p2 && typeof p2.catch === "function") {
          p2.catch(() => { if (active && !fallback) beginFallback(); });
        }
      });
    }
  }
  function resetVideo() {
    try { video.pause(); } catch (_) {}
    try { if (video.readyState > 0) video.currentTime = 0; } catch (_) {}
  }
  function resumeIfActive() {
    if (!active || fallback) return;
    try { video.play().catch(() => {}); } catch (_) {}
  }
  video.loop = true;
  try { video.playsInline = true; video.setAttribute("webkit-playsinline", ""); } catch (_) {}
  video.addEventListener("error", () => { if (active && !fallback) beginFallback(); });
  video.addEventListener("ended", () => {
    /* loop 속성을 무시하는 브라우저용 안전장치 */
    if (!active || fallback) return;
    try { video.currentTime = 0; } catch (_) {}
    resumeIfActive();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") resumeIfActive();
  });

  /* ---------- 영상을 불러오지 못했을 때만: 가벼운 별빛 대체 화면 ---------- */
  let fbRaf = 0, fbStars = [], fbW = 0, fbH = 0, fbLast = 0, fbCtx = null;
  function fbResize() {
    if (!canvas || !fbCtx) return;
    fbW = window.innerWidth || document.documentElement.clientWidth || 390;
    fbH = window.innerHeight || document.documentElement.clientHeight || 844;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(fbW * dpr);
    canvas.height = Math.round(fbH * dpr);
    fbCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function fbNewStar(fresh) {
    return {
      sx: (Math.random() * 2 - 1) * fbW * 0.62,
      sy: (Math.random() * 2 - 1) * fbH * 0.62,
      z: fresh ? 0.05 + Math.random() * 0.93 : 0.92 + Math.random() * 0.14
    };
  }
  function fbFrame(now) {
    if (!active || !fallback) return;
    const dt = Math.min(0.05, (now - fbLast) / 1000 || 0.016);
    fbLast = now;
    fbCtx.fillStyle = "#000";
    fbCtx.fillRect(0, 0, fbW, fbH);
    const cx = fbW / 2, cy = fbH / 2;
    for (let i = 0; i < fbStars.length; i++) {
      const s = fbStars[i];
      const dz = dt * (0.20 + (1 - s.z) * 0.52);
      s.z -= dz;
      if (s.z <= 0.045) { fbStars[i] = fbNewStar(false); continue; }
      const k2 = 1 / s.z, k1 = 1 / Math.min(1.5, s.z + dz * 3.2);
      const x1 = cx + s.sx * k1, y1 = cy + s.sy * k1;
      const x2 = cx + s.sx * k2, y2 = cy + s.sy * k2;
      if (x2 < -90 || x2 > fbW + 90 || y2 < -90 || y2 > fbH + 90) { fbStars[i] = fbNewStar(false); continue; }
      const b = Math.max(0.24, Math.min(1, (1 - s.z) * 1.2 + 0.22));
      fbCtx.strokeStyle = "rgba(220,235,255," + (0.30 + b * 0.70).toFixed(3) + ")";
      fbCtx.lineWidth = Math.max(1, b * 2.6);
      fbCtx.lineCap = "round";
      fbCtx.beginPath(); fbCtx.moveTo(x1, y1); fbCtx.lineTo(x2, y2); fbCtx.stroke();
    }
    fbRaf = requestAnimationFrame(fbFrame);
  }
  function beginFallback() {
    if (fallback || !canvas) return;
    fallback = true;
    try { video.pause(); } catch (_) {}
    overlay.classList.add("fallback");
    fbCtx = canvas.getContext("2d");
    fbResize();
    fbStars = [];
    for (let i = 0; i < 520; i++) fbStars.push(fbNewStar(true));
    showHint(musicKept ? "🌙 별빛 화면보호기 · 🎵 음악 계속 재생 중 · 터치하면 깨어납니다" : "🌙 별빛 화면보호기 · 화면을 터치하면 깨어납니다");
    fbLast = performance.now();
    cancelAnimationFrame(fbRaf);
    fbRaf = requestAnimationFrame(fbFrame);
  }
  function endFallback() {
    fallback = false;
    cancelAnimationFrame(fbRaf);
    fbRaf = 0;
    overlay.classList.remove("fallback");
  }

  /* ================= wake / listeners ================= */
  function wakeClickGuard(e) {
    if (Date.now() >= wakeGuardUntil) return;
    e.stopPropagation();
    e.stopImmediatePropagation();
    e.preventDefault();
  }
  function onWake(e) {
    if (!active) return;
    try { e.preventDefault(); e.stopPropagation(); } catch (_) {}
    wake();
  }
  function onKeyWake(e) {
    if (!active) return;
    if (e.key === "Tab" || e.key === "Shift" || e.key === "Control" || e.key === "Alt" || e.key === "Meta") return;
    try { e.preventDefault(); e.stopPropagation(); } catch (_) {}
    wake();
  }
  function onResize() {
    if (!active) return;
    if (fallback) fbResize();
  }

  function start() {
    if (active) return;
    active = true;
    /* Winamp · 미디어 플레이어 라디오가 재생 중이면 음악을 멈추지 않고,
       화면보호기 영상만 음소거로 조용히 틀어 둡니다. */
    musicKept = isMusicPlaying();
    endFallback();
    overlay.classList.add("active");
    overlay.classList.toggle("with-music", musicKept);
    overlay.setAttribute("aria-hidden", "false");
    document.body.classList.add("saver-active");
    wakeGuardUntil = Date.now() + 250; /* 시작 메뉴 탭이 바로 깨우지 않게 */
    overlay.addEventListener("pointerdown", onWake, { capture: true, passive: false });
    overlay.addEventListener("touchstart", onWake, { capture: true, passive: false });
    window.addEventListener("keydown", onKeyWake, true);
    window.addEventListener("resize", onResize);
    /* 매번 절전 모드에 들어올 때마다 미스터리/비행기 중 하나를 무작위로 선택 */
    chosen = SAVERS[Math.floor(Math.random() * SAVERS.length)] || SAVERS[0];
    try {
      if (video.getAttribute("src") !== chosen.src) video.setAttribute("src", chosen.src);
    } catch (_) {}
    resetVideo();
    if (musicKept) video.muted = true;
    showHint(musicKept ? HINT_MUSIC : hintFor());
    playWithSoundThenMute();
    /* 재생 중이던 음악·라디오는 절전 모드에서도 그대로 계속 재생됩니다. */
  }
  function wake() {
    if (!active) return;
    active = false;
    clearTimeout(labelTimer);
    if (labelEl) labelEl.classList.remove("show");
    resetVideo();
    endFallback();
    overlay.classList.remove("active", "with-music");
    musicKept = false;
    overlay.setAttribute("aria-hidden", "true");
    document.body.classList.remove("saver-active");
    overlay.removeEventListener("pointerdown", onWake, true);
    overlay.removeEventListener("touchstart", onWake, true);
    window.removeEventListener("keydown", onKeyWake, true);
    window.removeEventListener("resize", onResize);
    /* 깨어난 탭이 아래 데스크톱 버튼을 바로 누르지 않게 잠깐 클릭을 막음 */
    wakeGuardUntil = Date.now() + 450;
    window.addEventListener("click", wakeClickGuard, true);
    setTimeout(() => {
      window.removeEventListener("click", wakeClickGuard, true);
    }, 560);
  }

  window.Win98Saver = {
    start,
    wake,
    isActive: () => active,
    musicKept: () => musicKept,
    videoMuted: () => !!video.muted,
    mode: () => (fallback ? "starfield" : chosen.id),
    modeName: () => (fallback ? "별빛 화면보호기" : chosen.name),
    source: () => chosen.src
  };
})();
