/* ===== RealPlayer (리얼플레이어) — 인터넷 생방송 라디오 =====
   KBS·MBC·SBS·EBS·YTN·국악방송·TBS 13개 생방송 스트림(api/radio.py, HLS)을
   Win98풍 RealPlayer 창에서 재생합니다. (이전 미디어 플레이어의 라디오 기능을 옮겨 온 것)
   - 최소화/복원, 두 손가락 크기 조절, 제목줄 끌기
   - 절전 모드에서도 계속 재생 (window.RealPlayer.isPlaying / isActive)
   - 시스템 종료 시 깨끗이 초기화 */
(function () {
  const win = document.getElementById("realWindow");
  if (!win) return;
  const $ = (id) => document.getElementById(id);
  const audio = $("realAudio");
  const taskBtn = $("taskRealBtn");
  const sel = $("realStationSelect");
  const canvas = $("realCanvas");
  const ctx = canvas ? canvas.getContext("2d") : null;
  const HLS_CDN = "https://cdn.jsdelivr.net/npm/hls.js@1.5.17/dist/hls.min.js";

  const STORE_VOL = "win98_real_vol";
  const STORE_MUTE = "win98_real_mute";
  const STORE_STATION = "win98_real_station";
  const STORE_SCALE = "win98_real_scale";

  const rp = {
    open: false,
    scale: 1, tx: 0, ty: 0, base: null, suppressClickUntil: 0,
    stations: [],
    loadedAt: 0,
    currentId: "",
    state: "idle", /* idle | connecting | playing | paused | error */
    hls: null,
    hlsLoading: null,
    retriedFor: "",
    everPlayed: false,
    vol: 0.8,
    muted: false,
    raf: 0,
    bars: [],
    phase: 0,
    spin: 0,
    seekPct: 0,
    lastTick: 0,
  };

  try {
    const sv = parseFloat(localStorage.getItem(STORE_VOL));
    if (Number.isFinite(sv)) rp.vol = Math.max(0, Math.min(1, sv));
    rp.muted = localStorage.getItem(STORE_MUTE) === "1";
    rp.currentId = localStorage.getItem(STORE_STATION) || "";
    const ss = parseFloat(localStorage.getItem(STORE_SCALE));
    if (Number.isFinite(ss)) rp.scale = Math.max(0.6, Math.min(1.4, ss));
  } catch {}

  function canNativeHls() {
    try { return !!audio.canPlayType("application/vnd.apple.mpegurl"); } catch { return false; }
  }

  function loadHlsScript() {
    if (window.Hls && typeof window.Hls === "function") return Promise.resolve();
    if (rp.hlsLoading) return rp.hlsLoading;
    rp.hlsLoading = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = HLS_CDN;
      s.async = true;
      s.onload = () => {
        rp.hlsLoading = null;
        if (window.Hls) resolve(); else reject(new Error("hls-load"));
      };
      s.onerror = () => { rp.hlsLoading = null; reject(new Error("hls-load")); };
      document.head.appendChild(s);
    });
    return rp.hlsLoading;
  }

  function destroyHls() {
    if (rp.hls) {
      try { rp.hls.destroy(); } catch {}
      rp.hls = null;
    }
  }

  function stationById(id) {
    return rp.stations.find((s) => s.id === id) || null;
  }
  function currentStation() {
    return stationById(rp.currentId) || rp.stations[0] || null;
  }

  function populateSelect() {
    if (!sel) return;
    sel.innerHTML = "";
    const groups = new Map();
    rp.stations.forEach((st) => {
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
      rp.stations.forEach((st) => {
        const o = document.createElement("option");
        o.value = st.id;
        o.textContent = `${st.name}  ${st.freq}`;
        sel.appendChild(o);
      });
    }
    if (!rp.currentId || !stationById(rp.currentId)) {
      rp.currentId = rp.stations.length ? rp.stations[0].id : "";
    }
    if (rp.currentId) sel.value = rp.currentId;
  }

  function setText(id, text) {
    const el = $(id);
    if (el) el.textContent = text;
  }

  function refreshUI() {
    const st = currentStation();
    win.classList.toggle("real-playing", rp.state === "playing");
    win.classList.toggle("mp-error", rp.state === "error");
    setText("realOverlayStation", st ? st.name : "RealPlayer");
    setText("realOverlayFreq", st ? `${st.group || "라디오"} · ${st.freq}` : "인터넷 생방송 라디오 · 13개 방송국");
    setText("realMetaStation", st ? st.name : "—");
    setText("realMetaFreq", st ? st.freq : "—");

    const stateText = {
      idle: "정지됨",
      connecting: "연결 중...",
      playing: "재생 중 (생방송)",
      paused: "일시정지됨",
      error: "재생 실패",
    }[rp.state] || "정지됨";
    setText("realMetaStatus", stateText);
    setText("realOverlayState", {
      idle: st ? "▶ 재생을 누르면 생방송이 시작됩니다" : "방송국 목록을 불러오는 중...",
      connecting: "생방송 스트림에 연결하는 중...",
      playing: st ? `${st.desc}` : "재생 중",
      paused: "일시정지됨 — ▶ 를 누르면 이어서 재생됩니다",
      error: "재생에 실패했습니다 — 다시 ▶ 를 눌러 주세요",
    }[rp.state] || "");

    $("realPlayBtn")?.classList.toggle("active", rp.state === "playing");
    $("realPauseBtn")?.classList.toggle("active", rp.state === "paused");
    $("realMuteBtn")?.classList.toggle("muted", rp.muted);
    updateVolumeUI();
    updateSeekUI();
  }

  function setNotice(text) {
    setText("realMetaNotice", text);
  }

  function setState(state) {
    rp.state = state;
    refreshUI();
  }

  /* ---------- volume ---------- */
  function updateVolumeUI() {
    const pct = Math.round(rp.vol * 100);
    const isMuted = rp.muted || rp.vol === 0;
    $("realMuteBtn")?.classList.toggle("muted", isMuted);
    const fill = $("realVolFill"), thumb = $("realVolThumb"), vol = $("realVol"), val = $("realVolVal");
    if (fill) fill.style.width = pct + "%";
    if (thumb) thumb.style.left = `calc(8px + (100% - 16px) * ${pct / 100})`;
    if (vol) {
      vol.setAttribute("aria-valuenow", String(pct));
      vol.setAttribute("aria-valuetext", isMuted ? "음소거" : pct + "%");
    }
    if (val) {
      val.textContent = isMuted ? "음소거" : pct + "%";
      val.classList.toggle("muted", isMuted);
    }
    try { audio.volume = Math.max(0, Math.min(1, rp.vol)); } catch {}
    audio.muted = isMuted;
  }
  function setVolumeFromEvent(e) {
    const vol = $("realVol");
    if (!vol) return;
    const r = vol.getBoundingClientRect();
    const x = (e.clientX != null ? e.clientX : 0) - r.left - 8;
    const usable = Math.max(1, r.width - 16);
    rp.vol = Math.max(0, Math.min(1, x / usable));
    if (rp.vol > 0 && rp.muted) {
      rp.muted = false;
      try { localStorage.setItem(STORE_MUTE, "0"); } catch {}
    }
    try { localStorage.setItem(STORE_VOL, String(Math.round(rp.vol * 100))); } catch {}
    updateVolumeUI();
    if (rp.state === "playing" || rp.state === "paused") {
      setNotice(`음량 ${Math.round(rp.vol * 100)}%`);
    }
  }
  (function bindVolume() {
    const vol = $("realVol");
    if (!vol) return;
    let dragging = false;
    vol.addEventListener("pointerdown", (e) => {
      dragging = true;
      try { vol.setPointerCapture(e.pointerId); } catch {}
      setVolumeFromEvent(e);
      e.preventDefault();
    });
    vol.addEventListener("pointermove", (e) => { if (dragging) { setVolumeFromEvent(e); e.preventDefault(); } });
    const end = () => { dragging = false; };
    vol.addEventListener("pointerup", end);
    vol.addEventListener("pointercancel", end);
    vol.addEventListener("lostpointercapture", end);
    vol.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowUp") { rp.vol = Math.min(1, rp.vol + 0.05); try { localStorage.setItem(STORE_VOL, String(Math.round(rp.vol * 100))); } catch {} updateVolumeUI(); e.preventDefault(); }
      else if (e.key === "ArrowLeft" || e.key === "ArrowDown") { rp.vol = Math.max(0, rp.vol - 0.05); try { localStorage.setItem(STORE_VOL, String(Math.round(rp.vol * 100))); } catch {} updateVolumeUI(); e.preventDefault(); }
    });
  })();

  /* ---------- seek bar (live indicator) ---------- */
  function updateSeekUI() {
    const fill = $("realSeekFill"), thumb = $("realSeekThumb");
    const pct = rp.state === "playing" ? rp.seekPct : 0;
    if (fill) fill.style.width = pct + "%";
    if (thumb) thumb.style.left = pct + "%";
  }

  /* ---------- stations ---------- */
  async function loadStations(force) {
    const now = Date.now();
    if (!force && rp.stations.length && now - rp.loadedAt < 120000) return true;
    try {
      const res = await fetch(`/api/radio${force ? "?t=" + now : ""}`, { cache: "no-store" });
      const data = await res.json();
      if (data && Array.isArray(data.stations) && data.stations.length) {
        rp.stations = data.stations.filter((s) => s && s.id && s.url);
        rp.loadedAt = Date.now();
        populateSelect();
        if (!rp.currentId) rp.currentId = rp.stations[0].id;
        if (rp.state === "idle" && !rp.everPlayed) {
          setNotice(`${rp.stations.length}개 방송국 준비됨 — 방송국을 고르고 ▶ 재생을 누르세요.`);
        }
        refreshUI();
        return true;
      }
    } catch {}
    if (!rp.stations.length) {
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
        const idx = rp.stations.findIndex((s) => s.id === id);
        if (idx >= 0) rp.stations[idx] = { ...rp.stations[idx], ...data.station };
        else rp.stations.push(data.station);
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
          rp.hls = hls;
          hls.on(window.Hls.Events.MANIFEST_PARSED, () => {
            const p = audio.play();
            if (p && typeof p.then === "function") p.then(ok).catch(fail); else ok();
          });
          hls.on(window.Hls.Events.ERROR, (_evt, data) => {
            if (data && data.fatal) {
              try { hls.destroy(); } catch {}
              if (rp.hls === hls) rp.hls = null;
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
    rp.currentId = st.id;
    if (sel && sel.value !== st.id) sel.value = st.id;
    try { localStorage.setItem(STORE_STATION, st.id); } catch {}
    rp.retriedFor = "";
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
      rp.everPlayed = true;
      setState("playing");
      setNotice(`${st.desc} — 생방송 스트림 연결됨`);
      ensureVisualLoop();
    }).catch(() => {
      retryWithFreshUrl(st);
    });
  }

  function retryWithFreshUrl(st) {
    if (!st) return;
    if (rp.retriedFor === st.id) {
      setState("error");
      setNotice(`${st.name} 연결에 실패했어요. 다른 방송국을 골라 보거나 잠시 후 다시 ▶ 를 눌러 주세요.`);
      return;
    }
    rp.retriedFor = st.id;
    setState("connecting");
    setNotice("스트림 주소를 새로 받아 다시 연결하는 중...");
    refreshStation(st.id).then((fresh) => {
      if (fresh && fresh.url) {
        attachAndPlay(st, fresh.url).then(() => {
          rp.everPlayed = true;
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
    if (rp.state === "playing") {
      try { audio.pause(); } catch {}
      setState("paused");
      setNotice("일시정지됨 — ▶ 를 누르면 이어서 재생됩니다.");
    } else if (rp.state === "paused") {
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
    rp.seekPct = 0;
    setState("idle");
    const st = currentStation();
    setNotice(st ? `${st.desc} — ▶ 재생을 누르면 생방송이 시작됩니다.` : "방송국을 고르고 ▶ 재생을 누르세요.");
  }

  function stepStation(dir) {
    if (!rp.stations.length) return;
    const idx = Math.max(0, rp.stations.findIndex((s) => s.id === rp.currentId));
    const next = rp.stations[(idx + dir + rp.stations.length) % rp.stations.length];
    if (!next) return;
    rp.currentId = next.id;
    if (sel) sel.value = next.id;
    try { localStorage.setItem(STORE_STATION, next.id); } catch {}
    startPlayback(next.id);
  }

  audio.addEventListener("playing", () => {
    if (rp.state !== "playing") setState("playing");
    const st = currentStation();
    if (st) setNotice(`${st.desc} — 생방송 스트림 연결됨`);
    ensureVisualLoop();
  });
  audio.addEventListener("waiting", () => {
    if (rp.state === "connecting" || (rp.state === "playing" && audio.readyState < 3)) {
      setNotice("방송 신호를 기다리는 중...");
    }
  });
  audio.addEventListener("pause", () => {
    if (rp.state === "playing") {
      setState("paused");
      setNotice("일시정지됨 — ▶ 를 누르면 이어서 재생됩니다.");
    }
  });
  audio.addEventListener("error", () => {
    const st = currentStation();
    if (!st) return;
    if (rp.state === "playing" || rp.state === "connecting") retryWithFreshUrl(st);
  });

  /* ---------- canvas: classic RealPlayer logo + blue halo + equalizer ---------- */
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

  function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }

  function drawRealLogo(c, cx, cy, rad, lit) {
    /* classic blue glowing halo */
    const halo = c.createRadialGradient(cx, cy, rad * 0.15, cx, cy, rad * 1.55);
    halo.addColorStop(0, lit ? "rgba(70,140,255,.95)" : "rgba(40,90,200,.75)");
    halo.addColorStop(0.38, lit ? "rgba(26,84,230,.65)" : "rgba(20,60,160,.5)");
    halo.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = halo;
    c.beginPath();
    c.arc(cx, cy, rad * 1.55, 0, Math.PI * 2);
    c.fill();

    /* black speech bubble (ellipse + tail) */
    const rx = rad * 0.92, ry = rad * 0.60;
    c.fillStyle = "#05060a";
    c.beginPath();
    c.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    c.fill();
    c.beginPath();
    c.moveTo(cx + rx * 0.12, cy + ry * 0.55);
    c.lineTo(cx + rx * 0.72, cy + ry * 1.22);
    c.lineTo(cx + rx * 0.58, cy + ry * 0.42);
    c.closePath();
    c.fill();
    /* soft blue rim */
    c.strokeStyle = lit ? "rgba(110,170,255,.55)" : "rgba(70,110,190,.35)";
    c.lineWidth = Math.max(1, rad * 0.045);
    c.beginPath();
    c.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    c.stroke();

    /* white italic 'real' */
    c.fillStyle = "#ffffff";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = `italic 900 ${Math.round(rad * 0.78)}px "Arial Black", Arial, "Helvetica Neue", sans-serif`;
    c.fillText("real", cx - rad * 0.02, cy + rad * 0.02);
  }

  function drawVisualizer(ts) {
    if (!ctx || !canvas) return;
    const W = canvas.width, H = canvas.height;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const playing = rp.state === "playing";
    const connecting = rp.state === "connecting";
    const dt = Math.min(0.05, Math.max(0.008, (ts - (rp.lastTick || ts)) / 1000));
    rp.lastTick = ts;
    if (playing) rp.phase += dt;
    if (playing || connecting) { rp.spin += dt * (connecting ? 2.6 : 0.9); rp.seekPct = (rp.seekPct + dt * 3.2) % 100; updateSeekUI(); }

    /* black + deep blue backdrop */
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#000206");
    bg.addColorStop(1, "#01081c");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    const cx = W * 0.5, cy = H * 0.36;
    const rad = Math.min(W * 0.105, H * 0.24);

    /* rotating dotted wheel (connecting / playing) */
    if (playing || connecting) {
      const R = rad * 1.65;
      const spokes = 16;
      for (let i = 0; i < spokes; i++) {
        const a = rp.spin + (i / spokes) * Math.PI * 2;
        const len = R * (0.16 + 0.10 * ((i % 4) / 3));
        ctx.strokeStyle = `rgba(120,175,255,${0.25 + 0.55 * ((i % 4) / 3)})`;
        ctx.lineWidth = Math.max(1, 1.6 * dpr);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
        ctx.lineTo(cx + Math.cos(a) * (R + len * 0.35), cy + Math.sin(a) * (R + len * 0.35));
        ctx.stroke();
      }
    }

    drawRealLogo(ctx, cx, cy, rad, playing);

    /* 'RealPlayer' wordmark under the bubble */
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `900 ${Math.round(H * 0.135)}px "Arial Black", Arial, "Helvetica Neue", sans-serif`;
    ctx.shadowColor = "rgba(40,110,255,.8)";
    ctx.shadowBlur = 6 * dpr;
    ctx.fillText("RealPlayer", cx, cy + rad * 0.95);
    ctx.shadowBlur = 0;
    ctx.shadowColor = "transparent";

    /* equalizer bars along the bottom while playing */
    const N = 28;
    if (rp.bars.length !== N) rp.bars = new Array(N).fill(0);
    const baseY = H * 0.965;
    const gap = Math.max(1, Math.round(W * 0.005));
    const barW = Math.max(2, Math.floor((W - gap * (N + 1)) / N));
    const maxH = H * (playing ? 0.15 : 0.045);
    const grad = ctx.createLinearGradient(0, baseY, 0, baseY - maxH);
    grad.addColorStop(0, "#1b47e0");
    grad.addColorStop(0.55, "#3ea2ff");
    grad.addColorStop(1, "#b6e6ff");
    for (let i = 0; i < N; i++) {
      const t = rp.phase;
      let target = 0.12;
      if (playing) {
        const w1 = Math.sin(t * 3.1 + i * 0.62);
        const w2 = Math.sin(t * 5.4 - i * 0.85 + 1.1);
        target = 0.22 + 0.42 * Math.abs(w1) + 0.30 * Math.abs(w2);
        target = Math.max(0.1, Math.min(1, target));
      }
      const cur = rp.bars[i];
      rp.bars[i] = cur + (target - cur) * Math.min(1, dt * (target > cur ? 8 : 4));
      const bh = Math.max(1 * dpr, rp.bars[i] * maxH);
      const x = gap + i * (barW + gap);
      ctx.fillStyle = grad;
      ctx.fillRect(x, baseY - bh, barW, bh);
    }
  }

  function visualLoop(ts) {
    drawVisualizer(ts || performance.now());
    if (rp.open) rp.raf = requestAnimationFrame(visualLoop);
    else rp.raf = 0;
  }
  function ensureVisualLoop() {
    if (rp.open && !rp.raf) rp.raf = requestAnimationFrame(visualLoop);
  }
  function startVisualLoop() {
    if (!rp.open) return;
    sizeCanvas();
    if (!rp.raf) rp.raf = requestAnimationFrame(visualLoop);
  }

  /* ---------- window controls ---------- */
  function open() {
    rp.open = true;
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
      if (ok && rp.state === "idle" && !rp.everPlayed) {
        const st = currentStation();
        if (st) setNotice(`${st.desc} — 방송국을 고르고 ▶ 재생을 누르세요.`);
      }
    });
    if (window.playClickSfx) window.playClickSfx(true);
  }
  function minimize() {
    rp.open = false;
    win.classList.remove("open");
    taskBtn.classList.remove("pressed");
    if (rp.raf) { cancelAnimationFrame(rp.raf); rp.raf = 0; }
  }
  function close() {
    rp.open = false;
    win.classList.remove("open", "maximized", "real-playing", "mp-error");
    taskBtn.classList.add("hidden");
    taskBtn.classList.remove("pressed");
    if (rp.raf) { cancelAnimationFrame(rp.raf); rp.raf = 0; }
    try { audio.pause(); } catch {}
    destroyHls();
    try { audio.removeAttribute("src"); audio.load(); } catch {}
    rp.state = "idle";
    rp.seekPct = 0;
    refreshUI();
  }

  /* ---------- two-finger pinch resize + one-finger title-bar drag ---------- */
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
  function applyRpTransform() {
    win.style.transform = `translate(${rp.tx}px, ${rp.ty}px) scale(${rp.scale})`;
    win.dataset.scale = rp.scale.toFixed(3);
  }
  function clampRpTransform() {
    if (!rp.base) rp.base = readBaseRect();
    const b = rp.base;
    const vw = window.innerWidth || document.documentElement.clientWidth || 390;
    const vh = window.innerHeight || document.documentElement.clientHeight || 844;
    const maxS = maxScaleFor(b);
    rp.scale = Math.max(0.6, Math.min(maxS, rp.scale));
    const w = b.width * rp.scale, h = b.height * rp.scale;
    const minTx = 4 - b.left, maxTx = vw - 4 - w - b.left;
    if (maxTx >= minTx) rp.tx = Math.min(maxTx, Math.max(minTx, rp.tx));
    else rp.tx = Math.round((vw - w) / 2) - b.left;
    const minTy = 4 - b.top, maxTy = vh - 38 - 4 - h - b.top;
    if (maxTy >= minTy) rp.ty = Math.min(maxTy, Math.max(minTy, rp.ty));
    else rp.ty = Math.round((vh - 38 - h) / 2) - b.top;
    applyRpTransform();
  }
  function ensureOnScreen() {
    rp.base = readBaseRect();
    if (!rp.base.width || !rp.base.height) return;
    const vw = window.innerWidth || document.documentElement.clientWidth || 390;
    const vh = window.innerHeight || document.documentElement.clientHeight || 844;
    const w = rp.base.width * rp.scale, h = rp.base.height * rp.scale;
    const left = rp.base.left + rp.tx, top = rp.base.top + rp.ty;
    if (left + w < 30 || left > vw - 30 || top + h < 30 || top > vh - 30) { rp.tx = 0; rp.ty = 0; }
    clampRpTransform();
  }

  /* ---------- pointer gestures ---------- */
  const rpPointers = new Map();
  let rpGesture = null;
  function rpDist(a, b) { return Math.hypot(b.x - a.x, b.y - a.y); }
  function rpMid(a, b) { return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; }
  function rpVisualRect() {
    const b = rp.base || readBaseRect();
    return { left: b.left + rp.tx, top: b.top + rp.ty, width: b.width * rp.scale, height: b.height * rp.scale };
  }
  win.addEventListener("pointerdown", (e) => {
    if (!rp.open) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    rpPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (rpPointers.size === 2) {
      try { e.preventDefault(); } catch {}
      if (!rp.base) rp.base = readBaseRect();
      const arr = Array.from(rpPointers.values());
      const mid = rpMid(arr[0], arr[1]);
      const rect = rpVisualRect();
      rpGesture = {
        type: "pinch",
        d0: Math.max(12, rpDist(arr[0], arr[1])),
        s0: rp.scale,
        u: (mid.x - rect.left) / Math.max(1, rect.width),
        v: (mid.y - rect.top) / Math.max(1, rect.height),
        maxS: maxScaleFor(rp.base)
      };
      rp.suppressClickUntil = Date.now() + 500;
      try { win.setPointerCapture(e.pointerId); } catch {}
    } else if (rpPointers.size === 1) {
      const onTitle = e.target.closest && e.target.closest(".title-bar") && !e.target.closest("button");
      if (onTitle) {
        if (!rp.base) rp.base = readBaseRect();
        rpGesture = { type: "drag", id: e.pointerId, sx: e.clientX, sy: e.clientY, tx0: rp.tx, ty0: rp.ty };
        try { win.setPointerCapture(e.pointerId); } catch {}
      } else {
        rpGesture = null;
      }
    }
  }, true);
  win.addEventListener("pointermove", (e) => {
    if (!rpPointers.has(e.pointerId)) return;
    rpPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (rpGesture && rpGesture.type === "pinch" && rpPointers.size >= 2) {
      try { e.preventDefault(); e.stopPropagation(); } catch {}
      const arr = Array.from(rpPointers.values());
      const midNow = rpMid(arr[0], arr[1]);
      const d = Math.max(12, rpDist(arr[0], arr[1]));
      const s = Math.max(0.6, Math.min(rpGesture.maxS, rpGesture.s0 * (d / rpGesture.d0)));
      rp.scale = s;
      const b = rp.base;
      const newW = b.width * s, newH = b.height * s;
      rp.tx = (midNow.x - rpGesture.u * newW) - b.left;
      rp.ty = (midNow.y - rpGesture.v * newH) - b.top;
      rp.suppressClickUntil = Date.now() + 400;
      clampRpTransform();
    } else if (rpGesture && rpGesture.type === "drag" && e.pointerId === rpGesture.id) {
      try { e.preventDefault(); } catch {}
      rp.tx = rpGesture.tx0 + (e.clientX - rpGesture.sx);
      rp.ty = rpGesture.ty0 + (e.clientY - rpGesture.sy);
      clampRpTransform();
    }
  }, { passive: false });
  function endRpPointer(e) {
    if (!rpPointers.has(e.pointerId)) return;
    rpPointers.delete(e.pointerId);
    if (rpGesture && rpGesture.type === "pinch") {
      if (rpPointers.size < 2) {
        rpGesture = null;
        try { localStorage.setItem(STORE_SCALE, String(rp.scale)); } catch {}
      }
    } else if (rpGesture && rpGesture.type === "drag" && e.pointerId === rpGesture.id) {
      rpGesture = null;
    }
    if (rpPointers.size === 0) rpGesture = null;
  }
  win.addEventListener("pointerup", endRpPointer);
  win.addEventListener("pointercancel", endRpPointer);
  win.addEventListener("click", (e) => {
    if (Date.now() < rp.suppressClickUntil) { try { e.stopPropagation(); e.preventDefault(); } catch {} }
  }, true);

  /* ---------- events ---------- */
  $("realMinBtn").onclick = minimize;
  $("realCloseBtn").onclick = close;
  $("realMaxBtn").onclick = () => { win.classList.toggle("maximized"); if (window.bringToFront) window.bringToFront(win); sizeCanvas(); };
  $("realTitleBar").addEventListener("dblclick", () => $("realMaxBtn").click());
  taskBtn.onclick = () => {
    if (win.classList.contains("open")) minimize(); else open();
  };
  $("realPlayBtn").onclick = () => {
    if (rp.state === "paused") { togglePause(); return; }
    startPlayback(rp.currentId);
  };
  $("realPauseBtn").onclick = () => { if (rp.state === "playing") togglePause(); };
  $("realStopBtn").onclick = stopPlayback;
  $("realPrevBtn").onclick = () => stepStation(-1);
  $("realNextBtn").onclick = () => stepStation(1);
  $("realListBtn").onclick = () => {
    if (sel) { try { sel.focus(); } catch {} sel.scrollIntoView({ block: "nearest" }); }
    setNotice("아래 방송국 목록에서 듣고 싶은 방송국을 고르세요.");
  };
  $("realMuteBtn").onclick = () => {
    rp.muted = !rp.muted;
    try { localStorage.setItem(STORE_MUTE, rp.muted ? "1" : "0"); } catch {}
    updateVolumeUI();
    setNotice(rp.muted ? "음소거됨 — 다시 누르면 소리가 켜집니다." : `음량 ${Math.round(rp.vol * 100)}%`);
  };
  sel.addEventListener("change", () => {
    rp.currentId = sel.value;
    try { localStorage.setItem(STORE_STATION, rp.currentId); } catch {}
    const st = currentStation();
    if (st) setNotice(`${st.name} — 선택한 방송국을 바로 재생합니다...`);
    /* 어떤 상태(정지·오류 포함)에서도 방송국을 고르면 즉시 재생 */
    startPlayback(rp.currentId);
  });

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && rp.open && rp.stations.length && Date.now() - rp.loadedAt > 10 * 60 * 1000) {
      loadStations(true);
    }
  });
  window.addEventListener("resize", () => {
    if (!rp.open) return;
    rp.base = readBaseRect();
    clampRpTransform();
    sizeCanvas();
  });

  window.RealPlayer = {
    open,
    minimize,
    close,
    isPlaying: () => rp.state === "playing",
    isActive: () => rp.state === "playing" || rp.state === "connecting",
    refresh: () => loadStations(true),
    scale: () => rp.scale,
    setScale: (s) => { rp.scale = Number(s) || 1; clampRpTransform(); try { localStorage.setItem(STORE_SCALE, String(rp.scale)); } catch {} },
    state: () => rp.state,
    station: () => currentStation(),
    stationCount: () => rp.stations.length,
  };
  refreshUI();
  updateVolumeUI();
})();
