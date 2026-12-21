/* ===== Windows Media Player 6.4 style radio (미디어 플레이어) ===== */
(function () {
  const win = document.getElementById("mpWindow");
  if (!win) return;
  const $ = (id) => document.getElementById(id);
  const audio = $("mpAudio");
  const taskBtn = $("taskMediaBtn");
  const sel = $("mpStationSelect");
  const canvas = $("mpCanvas");
  const ctx = canvas ? canvas.getContext("2d") : null;
  const HLS_CDN = "https://cdn.jsdelivr.net/npm/hls.js@1.5.17/dist/hls.min.js";

  const STORE_VOL = "win98_mp_vol";
  const STORE_MUTE = "win98_mp_mute";
  const STORE_STATION = "win98_mp_station";
  const STORE_SCALE = "win98_mp_scale";

  const mp = {
    open: false,
    scale: 1, tx: 0, ty: 0, base: null, suppressClickUntil: 0,
    stations: [],
    loadedAt: 0,
    currentId: "",
    state: "idle", /* idle | connecting | playing | paused | error */
    hls: null,
    hlsLoading: null,
    retriedFor: "",
    vol: 0.8,
    muted: false,
    raf: 0,
    bars: [],
    phase: 0,
    seekPct: 0,
    lastTick: 0,
  };

  try {
    const sv = parseFloat(localStorage.getItem(STORE_VOL));
    if (Number.isFinite(sv)) mp.vol = Math.max(0, Math.min(1, sv));
    mp.muted = localStorage.getItem(STORE_MUTE) === "1";
    mp.currentId = localStorage.getItem(STORE_STATION) || "";
    const ss = parseFloat(localStorage.getItem(STORE_SCALE));
    if (Number.isFinite(ss)) mp.scale = Math.max(0.6, Math.min(1.4, ss));
  } catch {}

  function canNativeHls() {
    try { return !!audio.canPlayType("application/vnd.apple.mpegurl"); } catch { return false; }
  }

  function loadHlsScript() {
    if (window.Hls && typeof window.Hls === "function") return Promise.resolve();
    if (mp.hlsLoading) return mp.hlsLoading;
    mp.hlsLoading = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = HLS_CDN;
      s.async = true;
      s.onload = () => {
        mp.hlsLoading = null;
        if (window.Hls) resolve(); else reject(new Error("hls-load"));
      };
      s.onerror = () => { mp.hlsLoading = null; reject(new Error("hls-load")); };
      document.head.appendChild(s);
    });
    return mp.hlsLoading;
  }

  function destroyHls() {
    if (mp.hls) {
      try { mp.hls.destroy(); } catch {}
      mp.hls = null;
    }
  }

  function stationById(id) {
    return mp.stations.find((s) => s.id === id) || null;
  }
  function currentStation() {
    return stationById(mp.currentId) || mp.stations[0] || null;
  }

  function stationLabel(st) {
    if (!st) return "방송국을 고르세요";
    return `${st.name} (${st.freq})`;
  }

  function populateSelect() {
    if (!sel) return;
    sel.innerHTML = "";
    const groups = new Map();
    mp.stations.forEach((st) => {
      const g = st.group || "라디오";
      if (!groups.has(g)) groups.set(g, []);
      groups.get(g).push(st);
    });
    if (groups.size > 1) {
      groups.forEach((list, g) => {
        const og = document.createElement("optgroup");
        og.label = g;
        list.forEach((st) => {
          const o = document.createElement("option");
          o.value = st.id;
          o.textContent = `${st.name}  ${st.freq}`;
          og.appendChild(o);
        });
        sel.appendChild(og);
      });
    } else {
      mp.stations.forEach((st) => {
        const o = document.createElement("option");
        o.value = st.id;
        o.textContent = `${st.name}  ${st.freq}`;
        sel.appendChild(o);
      });
    }
    if (!mp.currentId || !stationById(mp.currentId)) {
      mp.currentId = mp.stations.length ? mp.stations[0].id : "";
    }
    if (mp.currentId) sel.value = mp.currentId;
  }

  function setText(id, text) {
    const el = $(id);
    if (el) el.textContent = text;
  }

  function refreshUI() {
    const st = currentStation();
    win.classList.toggle("mp-playing", mp.state === "playing");
    win.classList.toggle("mp-error", mp.state === "error");
    const name = st ? st.name : "Windows Media Player";
    const freq = st ? st.freq : "인터넷 라디오 6.4";
    setText("mpOverlayStation", name);
    setText("mpOverlayFreq", freq);
    setText("mpMetaStation", st ? st.name : "—");
    setText("mpMetaFreq", st ? st.freq : "—");

    const stateText = {
      idle: "정지됨",
      connecting: "연결 중...",
      playing: "재생 중 (생방송)",
      paused: "일시정지됨",
      error: "재생 실패",
    }[mp.state] || "정지됨";
    setText("mpMetaStatus", stateText);
    setText("mpOverlayState", {
      idle: st ? "▶ 재생을 누르면 생방송이 시작됩니다" : "방송국 목록을 불러오는 중...",
      connecting: "생방송 스트림에 연결하는 중...",
      playing: st ? `${st.group || "라디오"} · 생방송 스트림 연결됨` : "재생 중",
      paused: "일시정지됨 — ▶ 를 누르면 이어서 재생됩니다",
      error: "재생에 실패했습니다 — 다시 ▶ 를 눌러 주세요",
    }[mp.state] || "");

    $("mpPlayBtn")?.classList.toggle("active", mp.state === "playing");
    $("mpPauseBtn")?.classList.toggle("active", mp.state === "paused");
    $("mpMuteBtn")?.classList.toggle("muted", mp.muted);

    if (mp.state !== "playing") {
      // keep last notice when paused/stopped
    }
    updateVolumeUI();
    updateSeekUI();
  }

  function setNotice(text) {
    setText("mpMetaNotice", text);
  }

  function setState(state) {
    mp.state = state;
    refreshUI();
  }

  /* ---------- volume ---------- */
  function updateVolumeUI() {
    const pct = Math.round(mp.vol * 100);
    $("mpMuteBtn")?.classList.toggle("muted", mp.muted);
    const fill = $("mpVolFill"), thumb = $("mpVolThumb"), vol = $("mpVol");
    if (fill) fill.style.width = pct + "%";
    if (thumb) thumb.style.left = `calc(8px + (100% - 16px) * ${pct / 100})`;
    if (vol) vol.setAttribute("aria-valuenow", String(pct));
    try { audio.volume = Math.max(0, Math.min(1, mp.vol)); } catch {}
    audio.muted = mp.muted || mp.vol === 0;
  }
  function setVolumeFromEvent(e) {
    const vol = $("mpVol");
    const r = vol.getBoundingClientRect();
    const x = (e.clientX != null ? e.clientX : 0) - r.left - 8;
    const usable = Math.max(1, r.width - 16);
    mp.vol = Math.max(0, Math.min(1, x / usable));
    if (mp.vol > 0 && mp.muted) {
      mp.muted = false;
      try { localStorage.setItem(STORE_MUTE, "0"); } catch {}
    }
    try { localStorage.setItem(STORE_VOL, String(Math.round(mp.vol * 100))); } catch {}
    updateVolumeUI();
    if (mp.state === "playing" || mp.state === "paused") {
      setNotice(`음량 ${Math.round(mp.vol * 100)}%`);
    }
  }
  (function bindVolume() {
    const vol = $("mpVol");
    if (!vol) return;
    let dragging = false;
    vol.addEventListener("pointerdown", (e) => {
      dragging = true;
      try { vol.setPointerCapture(e.pointerId); } catch {}
      setVolumeFromEvent(e);
      e.preventDefault();
    });
    vol.addEventListener("pointermove", (e) => { if (dragging) setVolumeFromEvent(e); });
    const end = () => { dragging = false; };
    vol.addEventListener("pointerup", end);
    vol.addEventListener("pointercancel", end);
    vol.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowUp") { mp.vol = Math.min(1, mp.vol + 0.05); updateVolumeUI(); e.preventDefault(); }
      else if (e.key === "ArrowLeft" || e.key === "ArrowDown") { mp.vol = Math.max(0, mp.vol - 0.05); updateVolumeUI(); e.preventDefault(); }
    });
  })();

  /* ---------- seek bar (decorative live indicator) ---------- */
  function updateSeekUI() {
    const fill = $("mpSeekFill"), thumb = $("mpSeekThumb");
    const pct = mp.state === "playing" ? mp.seekPct : 0;
    if (fill) fill.style.width = pct + "%";
    if (thumb) thumb.style.left = pct + "%";
  }

  /* ---------- stations ---------- */
  async function loadStations(force) {
    const now = Date.now();
    if (!force && mp.stations.length && now - mp.loadedAt < 120000) return true;
    try {
      const res = await fetch(`/api/radio${force ? "?t=" + now : ""}`, { cache: "no-store" });
      const data = await res.json();
      if (data && Array.isArray(data.stations) && data.stations.length) {
        mp.stations = data.stations.filter((s) => s && s.id && s.url);
        mp.loadedAt = Date.now();
        populateSelect();
        if (!mp.currentId) mp.currentId = mp.stations[0].id;
        if (mp.state === "idle" && !mp.everPlayed) {
          setNotice(`${mp.stations.length}개 방송국 준비됨 — 방송국을 고르고 ▶ 재생을 누르세요.`);
        }
        refreshUI();
        return true;
      }
    } catch {}
    if (!mp.stations.length) {
      setNotice("방송국 목록을 불러오지 못했어요. 잠시 후 다시 열어 주세요.");
      setState("error");
    }
    return false;
  }

  async function refreshStation(id) {
    try {
      const res = await fetch(`/api/radio?id=${encodeURIComponent(id)}&t=${Date.now()}`, { cache: "no-store" });
      const data = await res.json();
      if (data && data.station && data.station.url) {
        const idx = mp.stations.findIndex((s) => s.id === id);
        if (idx >= 0) mp.stations[idx] = { ...mp.stations[idx], ...data.station };
        else mp.stations.push(data.station);
        return data.station;
      }
    } catch {}
    return null;
  }

  /* ---------- playback ---------- */
  function attachAndPlay(st, url) {
    return new Promise((resolve, reject) => {
      destroyHls();
      let settled = false;
      const ok = () => { if (!settled) { settled = true; resolve(); } };
      const fail = (err) => { if (!settled) { settled = true; reject(err instanceof Error ? err : new Error(String(err))); } };
      try { audio.pause(); } catch {}

      if (canNativeHls()) {
        audio.src = url;
        try { audio.load(); } catch {}
        const p = audio.play();
        if (p && typeof p.then === "function") p.then(ok).catch(fail); else ok();
        return;
      }
      loadHlsScript().then(() => {
        if (!window.Hls || !window.Hls.isSupported()) { fail(new Error("hls-unsupported")); return; }
        try {
          const hls = new window.Hls({ enableWorker: true, lowLatencyMode: false, backBufferLength: 30 });
          mp.hls = hls;
          hls.on(window.Hls.Events.MANIFEST_PARSED, () => {
            const p = audio.play();
            if (p && typeof p.then === "function") p.then(ok).catch(fail); else ok();
          });
          hls.on(window.Hls.Events.ERROR, (_evt, data) => {
            if (data && data.fatal) {
              try { hls.destroy(); } catch {}
              if (mp.hls === hls) mp.hls = null;
              fail(new Error("hls-" + (data.type || "error")));
            }
          });
          hls.loadSource(url);
          hls.attachMedia(audio);
        } catch (e) { fail(e); }
      }).catch(fail);
    });
  }

  function startPlayback(id) {
    const st = stationById(id) || currentStation();
    if (!st) {
      setNotice("방송국 목록을 불러오는 중입니다...");
      loadStations(true).then((ok) => { if (ok) startPlayback(); });
      return;
    }
    mp.currentId = st.id;
    if (sel && sel.value !== st.id) sel.value = st.id;
    try { localStorage.setItem(STORE_STATION, st.id); } catch {}
    mp.retriedFor = "";
    setState("connecting");
    setNotice(`${st.desc} — 연결 중...`);

    if (!st.url) {
      refreshStation(st.id).then((fresh) => {
        if (fresh && fresh.url) { startPlayback(st.id); }
        else { setState("error"); setNotice("방송국 주소를 받지 못했습니다. 잠시 후 다시 시도해 주세요."); }
      });
      return;
    }

    attachAndPlay(st, st.url).then(() => {
      mp.everPlayed = true;
      setState("playing");
      setNotice(`${st.desc} — 생방송 스트림 연결됨`);
      ensureVisualLoop();
    }).catch(() => {
      retryWithFreshUrl(st);
    });
  }

  function retryWithFreshUrl(st) {
    if (mp.retriedFor === st.id) {
      setState("error");
      setNotice(`${st.name} 연결에 실패했어요. 다른 방송국을 골라 보거나 잠시 후 다시 ▶ 를 눌러 주세요.`);
      return;
    }
    mp.retriedFor = st.id;
    setState("connecting");
    setNotice("스트림 주소를 새로 받아 다시 연결하는 중...");
    refreshStation(st.id).then((fresh) => {
      if (fresh && fresh.url) {
        attachAndPlay(st, fresh.url).then(() => {
          mp.everPlayed = true;
          setState("playing");
          setNotice(`${st.desc} — 생방송 스트림 연결됨`);
          ensureVisualLoop();
        }).catch(() => {
          setState("error");
          setNotice(`${st.name} 연결에 실패했어요. 다른 방송국을 골라 보거나 잠시 후 다시 ▶ 를 눌러 주세요.`);
        });
      } else {
        setState("error");
        setNotice("새 스트림 주소를 받지 못했습니다. 잠시 후 다시 시도해 주세요.");
      }
    });
  }

  function togglePause() {
    if (mp.state === "playing") {
      try { audio.pause(); } catch {}
      setState("paused");
      setNotice("일시정지됨 — ▶ 를 누르면 이어서 재생됩니다.");
    } else if (mp.state === "paused") {
      setState("connecting");
      const p = audio.play();
      if (p && p.then) {
        p.then(() => { setState("playing"); setNotice(`${(currentStation() || {}).desc || "생방송"} — 다시 재생 중`); }).catch(() => retryWithFreshUrl(currentStation()));
      } else { setState("playing"); }
    }
  }

  function stopPlayback() {
    try { audio.pause(); } catch {}
    destroyHls();
    try { audio.removeAttribute("src"); audio.load(); } catch {}
    mp.seekPct = 0;
    setState("idle");
    const st = currentStation();
    setNotice(st ? `${st.desc} — ▶ 재생을 누르면 생방송이 시작됩니다.` : "방송국을 고르고 ▶ 재생을 누르세요.");
  }

  function stepStation(dir) {
    if (!mp.stations.length) return;
    const idx = Math.max(0, mp.stations.findIndex((s) => s.id === mp.currentId));
    const next = mp.stations[(idx + dir + mp.stations.length) % mp.stations.length];
    if (!next) return;
    mp.currentId = next.id;
    if (sel) sel.value = next.id;
    try { localStorage.setItem(STORE_STATION, next.id); } catch {}
    if (mp.state === "playing" || mp.state === "connecting" || mp.state === "paused") {
      startPlayback(next.id);
    } else {
      refreshUI();
      setNotice(`${next.desc} — ▶ 재생을 누르면 생방송이 시작됩니다.`);
    }
  }

  audio.addEventListener("playing", () => {
    const wasState = mp.state;
    if (wasState !== "playing") setState("playing");
    const st = currentStation();
    if (st) setNotice(`${st.desc} — 생방송 스트림 연결됨`);
    ensureVisualLoop();
  });
  audio.addEventListener("waiting", () => {
    if (mp.state === "connecting" || (mp.state === "playing" && audio.readyState < 3)) {
      setNotice("방송 신호를 기다리는 중...");
    }
  });
  audio.addEventListener("pause", () => {
    if (mp.state === "playing") {
      setState("paused");
      setNotice("일시정지됨 — ▶ 를 누르면 이어서 재생됩니다.");
    }
  });
  audio.addEventListener("error", () => {
    const st = currentStation();
    if (!st) return;
    if (mp.state === "playing" || mp.state === "connecting") retryWithFreshUrl(st);
  });

  /* ---------- canvas visualizer ---------- */
  function sizeCanvas() {
    if (!canvas || !ctx) return;
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(1, Math.round(r.width * dpr));
    const h = Math.max(1, Math.round(r.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w; canvas.height = h;
    }
  }

  function drawVisualizer(ts) {
    if (!ctx || !canvas) return;
    const W = canvas.width, H = canvas.height;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const playing = mp.state === "playing" || mp.state === "connecting";
    const N = 32;
    if (mp.bars.length !== N) mp.bars = new Array(N).fill(0);
    const dt = Math.min(0.05, Math.max(0.01, (ts - (mp.lastTick || ts)) / 1000));
    mp.lastTick = ts;
    if (playing) mp.phase += dt;

    ctx.clearRect(0, 0, W, H);
    // subtle backdrop glow
    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, "#000000");
    bgGrad.addColorStop(1, "#020a16");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    if (playing) {
      // decorative live progress
      mp.seekPct = (mp.seekPct + dt * 3.2) % 100;
      updateSeekUI();
    }
    const baseY = H * 0.93;
    const maxBarH = H * (playing ? 0.72 : 0.2);
    const gap = Math.max(1, Math.round(W * 0.006));
    const barW = Math.max(2, Math.floor((W - gap * (N + 1)) / N));

    const grad = ctx.createLinearGradient(0, baseY, 0, baseY - maxBarH);
    grad.addColorStop(0, "#1244ff");
    grad.addColorStop(0.35, "#00b7ff");
    grad.addColorStop(0.68, "#38f7c8");
    grad.addColorStop(0.86, "#ffe34a");
    grad.addColorStop(1, "#ff6ad5");

    for (let i = 0; i < N; i++) {
      const t = mp.phase;
      const centerBias = Math.sin((i / (N - 1)) * Math.PI);
      let target;
      if (playing) {
        const w1 = Math.sin(t * 2.6 + i * 0.55);
        const w2 = Math.sin(t * 4.9 - i * 0.9 + 1.3);
        const w3 = Math.sin(t * 1.3 + i * 0.21);
        target = 0.18 + 0.5 * Math.abs(w1) * (0.45 + 0.55 * centerBias) + 0.28 * Math.abs(w2) + 0.18 * (0.5 + 0.5 * w3);
        target = Math.max(0.08, Math.min(1, target));
      } else {
        target = 0.05 + 0.05 * (0.5 + 0.5 * Math.sin(t * 1.2 + i * 0.4));
      }
      const cur = mp.bars[i];
      const speed = target > cur ? 9 : 4.5;
      mp.bars[i] = cur + (target - cur) * Math.min(1, dt * speed);

      const bh = Math.max(2 * dpr, mp.bars[i] * maxBarH);
      const x = gap + i * (barW + gap);
      ctx.fillStyle = grad;
      ctx.fillRect(x, baseY - bh, barW, bh);
      // peak cap
      ctx.fillStyle = playing ? "rgba(255,255,255,.85)" : "rgba(120,160,200,.5)";
      ctx.fillRect(x, baseY - bh - 2 * dpr, barW, Math.max(1, Math.round(dpr)));
    }

    // reflection line
    ctx.fillStyle = "rgba(40,120,220,.35)";
    ctx.fillRect(0, baseY + 1, W, Math.max(1, Math.round(dpr)));
  }

  function visualLoop(ts) {
    drawVisualizer(ts || performance.now());
    if (mp.open) mp.raf = requestAnimationFrame(visualLoop);
    else mp.raf = 0;
  }
  function ensureVisualLoop() {
    if (mp.open && !mp.raf) mp.raf = requestAnimationFrame(visualLoop);
  }
  function startVisualLoop() {
    if (!mp.open) return;
    sizeCanvas();
    if (!mp.raf) mp.raf = requestAnimationFrame(visualLoop);
  }

  /* ---------- window controls ---------- */
  function open() {
    mp.open = true;
    win.classList.add("open");
    win.classList.remove("hidden-win");
    taskBtn.classList.remove("hidden");
    taskBtn.classList.add("pressed");
    if (window.bringToFront) window.bringToFront(win);
    if (innerWidth < 700) {
      win.style.position = "fixed";
      win.style.left = "4px";
      win.style.top = "44px";
      win.style.width = "calc(100vw - 8px)";
      win.style.maxWidth = "none";
    }
    ensureOnScreen();
    refreshUI();
    startVisualLoop();
    loadStations(false).then((ok) => {
      if (ok && mp.state === "idle" && !mp.everPlayed) {
        const st = currentStation();
        if (st) setNotice(`${st.desc} — 방송국을 고르고 ▶ 재생을 누르세요.`);
      }
    });
    if (window.playClickSfx) window.playClickSfx(true);
  }
  function minimize() {
    mp.open = false;
    win.classList.remove("open");
    taskBtn.classList.remove("pressed");
    if (mp.raf) { cancelAnimationFrame(mp.raf); mp.raf = 0; }
  }
  function close() {
    mp.open = false;
    win.classList.remove("open", "maximized");
    taskBtn.classList.add("hidden");
    taskBtn.classList.remove("pressed");
    if (mp.raf) { cancelAnimationFrame(mp.raf); mp.raf = 0; }
    try { audio.pause(); } catch {}
    destroyHls();
    try { audio.removeAttribute("src"); audio.load(); } catch {}
    mp.state = "idle";
    refreshUI();
  }
  /* ---------- two-finger pinch resize + one-finger title-bar drag ----------
     #mpWindow를 transform: translate() scale() 로만 조절해 CSS !important 위치 규칙(모바일)과도 충돌하지 않습니다. */
  function readBaseRect() {
    const prev = win.style.transform;
    win.style.transform = "none";
    const r = win.getBoundingClientRect();
    win.style.transform = prev;
    return { left: r.left, top: r.top, width: r.width, height: r.height };
  }
  function maxScaleFor(base) {
    const vw = window.innerWidth || document.documentElement.clientWidth || 390;
    const vh = window.innerHeight || document.documentElement.clientHeight || 844;
    const fitW = (vw - 8) / Math.max(1, base.width);
    const fitH = (vh - 38 - 8) / Math.max(1, base.height);
    return Math.max(0.6, Math.min(1.4, Math.min(fitW, fitH)));
  }
  function applyMpTransform() {
    win.style.transform = `translate(${mp.tx}px, ${mp.ty}px) scale(${mp.scale})`;
    win.dataset.scale = mp.scale.toFixed(3);
  }
  function clampMpTransform() {
    if (!mp.base) mp.base = readBaseRect();
    const b = mp.base;
    const vw = window.innerWidth || document.documentElement.clientWidth || 390;
    const vh = window.innerHeight || document.documentElement.clientHeight || 844;
    const maxS = maxScaleFor(b);
    mp.scale = Math.max(0.6, Math.min(maxS, mp.scale));
    const w = b.width * mp.scale, h = b.height * mp.scale;
    const minTx = 4 - b.left, maxTx = vw - 4 - w - b.left;
    if (maxTx >= minTx) mp.tx = Math.min(maxTx, Math.max(minTx, mp.tx));
    else mp.tx = Math.round((vw - w) / 2) - b.left;
    const minTy = 4 - b.top, maxTy = vh - 38 - 4 - h - b.top;
    if (maxTy >= minTy) mp.ty = Math.min(maxTy, Math.max(minTy, mp.ty));
    else mp.ty = Math.round((vh - 38 - h) / 2) - b.top;
    applyMpTransform();
  }
  function ensureOnScreen() {
    mp.base = readBaseRect();
    if (!mp.base.width || !mp.base.height) return;
    const vw = window.innerWidth || document.documentElement.clientWidth || 390;
    const vh = window.innerHeight || document.documentElement.clientHeight || 844;
    const w = mp.base.width * mp.scale, h = mp.base.height * mp.scale;
    const left = mp.base.left + mp.tx, top = mp.base.top + mp.ty;
    if (left + w < 30 || left > vw - 30 || top + h < 30 || top > vh - 30) { mp.tx = 0; mp.ty = 0; }
    clampMpTransform();
  }

  /* ---------- pointer gestures: 2-finger pinch scale, 1-finger titlebar drag ---------- */
  const mpPointers = new Map();
  let mpGesture = null;
  function mpDist(a, b) { return Math.hypot(b.x - a.x, b.y - a.y); }
  function mpMid(a, b) { return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; }
  function mpVisualRect() {
    const b = mp.base || readBaseRect();
    return { left: b.left + mp.tx, top: b.top + mp.ty, width: b.width * mp.scale, height: b.height * mp.scale };
  }
  win.addEventListener("pointerdown", (e) => {
    if (!mp.open) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    mpPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (mpPointers.size === 2) {
      try { e.preventDefault(); } catch {}
      if (!mp.base) mp.base = readBaseRect();
      const arr = Array.from(mpPointers.values());
      const mid = mpMid(arr[0], arr[1]);
      const rect = mpVisualRect();
      mpGesture = {
        type: "pinch",
        d0: Math.max(12, mpDist(arr[0], arr[1])),
        s0: mp.scale,
        u: (mid.x - rect.left) / Math.max(1, rect.width),
        v: (mid.y - rect.top) / Math.max(1, rect.height),
        maxS: maxScaleFor(mp.base)
      };
      mp.suppressClickUntil = Date.now() + 500;
      try { win.setPointerCapture(e.pointerId); } catch {}
    } else if (mpPointers.size === 1) {
      const onTitle = e.target.closest && e.target.closest(".title-bar") && !e.target.closest("button");
      if (onTitle) {
        if (!mp.base) mp.base = readBaseRect();
        mpGesture = { type: "drag", id: e.pointerId, sx: e.clientX, sy: e.clientY, tx0: mp.tx, ty0: mp.ty };
        try { win.setPointerCapture(e.pointerId); } catch {}
      } else {
        mpGesture = null;
      }
    }
  }, true);
  win.addEventListener("pointermove", (e) => {
    if (!mpPointers.has(e.pointerId)) return;
    mpPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (mpGesture && mpGesture.type === "pinch" && mpPointers.size >= 2) {
      try { e.preventDefault(); e.stopPropagation(); } catch {}
      const arr = Array.from(mpPointers.values());
      const midNow = mpMid(arr[0], arr[1]);
      const d = Math.max(12, mpDist(arr[0], arr[1]));
      const s = Math.max(0.6, Math.min(mpGesture.maxS, mpGesture.s0 * (d / mpGesture.d0)));
      mp.scale = s;
      const b = mp.base;
      const newW = b.width * s, newH = b.height * s;
      mp.tx = (midNow.x - mpGesture.u * newW) - b.left;
      mp.ty = (midNow.y - mpGesture.v * newH) - b.top;
      mp.suppressClickUntil = Date.now() + 400;
      clampMpTransform();
    } else if (mpGesture && mpGesture.type === "drag" && e.pointerId === mpGesture.id) {
      try { e.preventDefault(); } catch {}
      mp.tx = mpGesture.tx0 + (e.clientX - mpGesture.sx);
      mp.ty = mpGesture.ty0 + (e.clientY - mpGesture.sy);
      clampMpTransform();
    }
  }, { passive: false });
  function endMpPointer(e) {
    if (!mpPointers.has(e.pointerId)) return;
    mpPointers.delete(e.pointerId);
    if (mpGesture && mpGesture.type === "pinch") {
      if (mpPointers.size < 2) {
        mpGesture = null;
        try { localStorage.setItem(STORE_SCALE, String(mp.scale)); } catch {}
      }
    } else if (mpGesture && mpGesture.type === "drag" && e.pointerId === mpGesture.id) {
      mpGesture = null;
    }
    if (mpPointers.size === 0) mpGesture = null;
  }
  win.addEventListener("pointerup", endMpPointer);
  win.addEventListener("pointercancel", endMpPointer);
  win.addEventListener("click", (e) => {
    if (Date.now() < mp.suppressClickUntil) { try { e.stopPropagation(); e.preventDefault(); } catch {} }
  }, true);

  /* ---------- events ---------- */
  $("mpMinBtn").onclick = minimize;
  $("mpCloseBtn").onclick = close;
  $("mpMaxBtn").onclick = () => { win.classList.toggle("maximized"); if (window.bringToFront) window.bringToFront(win); sizeCanvas(); };
  $("mpTitleBar").addEventListener("dblclick", () => $("mpMaxBtn").click());
  taskBtn.onclick = () => {
    if (win.classList.contains("open")) minimize(); else open();
  };
  $("mpPlayBtn").onclick = () => {
    if (mp.state === "paused") { togglePause(); return; }
    startPlayback(mp.currentId);
  };
  $("mpPauseBtn").onclick = () => { if (mp.state === "playing") togglePause(); };
  $("mpStopBtn").onclick = stopPlayback;
  $("mpPrevBtn").onclick = () => stepStation(-1);
  $("mpNextBtn").onclick = () => stepStation(1);
  $("mpRewBtn").onclick = () => setNotice("실시간 라디오는 되감기를 할 수 없어요. ⏮ 를 누르면 이전 방송국으로 넘어갑니다.");
  $("mpFfBtn").onclick = () => setNotice("실시간 라디오는 빨리 감기를 할 수 없어요. ⏭ 를 누르면 다음 방송국으로 넘어갑니다.");
  $("mpListBtn").onclick = () => {
    if (sel) { try { sel.focus(); } catch {} sel.scrollIntoView({ block: "nearest" }); }
    setNotice("아래 방송국 목록에서 듣고 싶은 방송국을 고르세요.");
  };
  $("mpMuteBtn").onclick = () => {
    mp.muted = !mp.muted;
    try { localStorage.setItem(STORE_MUTE, mp.muted ? "1" : "0"); } catch {}
    updateVolumeUI();
    setNotice(mp.muted ? "음소거됨 — 다시 누르면 소리가 켜집니다." : `음량 ${Math.round(mp.vol * 100)}%`);
  };
  $("mpWebEventBtn").onclick = () => {
    const groups = [...new Set(mp.stations.map((s) => s.group).filter(Boolean))];
    setNotice(`웹 이벤트: 인터넷 라디오 ${mp.stations.length || 13}개 방송국${groups.length ? " — " + groups.join(" · ") : ""}`);
  };
  sel.addEventListener("change", () => {
    mp.currentId = sel.value;
    try { localStorage.setItem(STORE_STATION, mp.currentId); } catch {}
    if (mp.state === "playing" || mp.state === "connecting" || mp.state === "paused") {
      startPlayback(mp.currentId);
    } else {
      refreshUI();
      const st = currentStation();
      setNotice(st ? `${st.desc} — ▶ 재생을 누르면 생방송이 시작됩니다.` : "");
    }
  });

  // keep station list fresh when the user returns to the app after a long time
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && mp.open && mp.stations.length && Date.now() - mp.loadedAt > 10 * 60 * 1000) {
      loadStations(true);
    }
  });
  window.addEventListener("resize", () => {
    if (!mp.open) return;
    mp.base = readBaseRect();
    clampMpTransform();
    sizeCanvas();
  });

  window.MediaPlayer = {
    open,
    minimize,
    close,
    isPlaying: () => mp.state === "playing",
    isActive: () => mp.state === "playing" || mp.state === "connecting",
    refresh: () => loadStations(true),
    scale: () => mp.scale,
    setScale: (s) => { mp.scale = Number(s) || 1; clampMpTransform(); try { localStorage.setItem(STORE_SCALE, String(mp.scale)); } catch {} }
  };
  refreshUI();
  updateVolumeUI();
})();
