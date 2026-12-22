/* ===== Windows Media Player 6.4 (미디어 플레이어) — 예전 라디오 @yesguide =====
   1995~2002년 옛날 한국 라디오 방송 30편(YouTube @yesguide)을 재생합니다.
   YouTube IFrame Player API를 WMP의 검은 화면 안에 그대로 띄우고,
   재생/일시정지/정지, ⏮⏭ 이전·다음 편, 에피소드 목록, 되감기/빨리 감기(±10초),
   음량/음소거, 진행 막대, 절전 모드에서도 계속 재생(isPlaying/isActive)을 지원합니다. */
(function () {
  const win = document.getElementById("mpWindow");
  if (!win) return;
  const $ = (id) => document.getElementById(id);
  const taskBtn = $("taskMediaBtn");
  const sel = $("mpStationSelect");
  const canvas = $("mpCanvas");
  const ctx = canvas ? canvas.getContext("2d") : null;
  const ytFrame = $("mpYtFrame");

  /* @yesguide — 1995~2002 옛날 라디오 방송 목록 (정확한 제목 · YouTube ID) */
  const EPISODES = [
    { vid: "fUwIfoak6Wo", title: "[961125] 별이 빛나는 밤에 10000회 기념 특집방송 1회.avi" },
    { vid: "tX43wAqicb0", title: "[960927] 박소현의 FM데이트 추석특집.avi" },
    { vid: "q1UMPc018BI", title: "[020105] 김원희의 정오의 희망곡 - 지오디.avi" },
    { vid: "ry_EF38GpEo", title: "[010507] 정성화,박희진의 별이 빛나는 밤에 - 양파, 유희열.avi" },
    { vid: "SjV8TcIeLi4", title: "[950304] 이문세의 별이 빛나는 밤에 - 신승훈.avi" },
    { vid: "uz3HzFnhn0U", title: "[950225] 이문세의 별이 빛나는 밤에 - 신승훈.avi" },
    { vid: "JmrFWjkOf5U", title: "[010531] 홍경민의 자유선언 - 김건모, 유희열.avi" },
    { vid: "K2j5haKs02I", title: "[010616] 이소라의 FM음악도시 - 유희열.avi" },
    { vid: "2Er05qnBPYM", title: "[010623] 이소라의 FM음악도시 - 유희열.avi" },
    { vid: "n9NcD7T3II4", title: "[000509] 유희열의 FM음악도시 - 윤종신.avi" },
    { vid: "OdNWq_WsPL8", title: "[000508] 유희열의 FM음악도시 - 봄여름가을겨울.avi" },
    { vid: "Lp-A2WhOCRk", title: "[960110] 박소현의 FM데이트 - GIRL.avi" },
    { vid: "Yh9qV2cp_nQ", title: "[010630] 이소라의 FM음악도시 - 유희열.avi" },
    { vid: "dxVvy2kz0ac", title: "[990806] 오미희의 가요응접실 - 유희열.avi" },
    { vid: "r3bUy0fNBrI", title: "[990806] 꿈과 음악사이에 - 유희열.avi" },
    { vid: "A7dpilfd2EI", title: "[990401] 유희열의 FM음악도시.avi" },
    { vid: "yXRwNHNXLAA", title: "[000724] 유희열의 FM음악도시 - 이승환.avi" },
    { vid: "phdjAAPwN7I", title: "[960426] 박소현의 FM데이트 - 터보, 손지창.avi" },
    { vid: "e9DINX0PsGw", title: "[960427] 김현철의 디스크쇼 공개방송.avi" },
    { vid: "LpFdAgjZXQI", title: "[960427] 신해철의 FM음악도시.avi" },
    { vid: "U4hi5LV6LA4", title: "[991017] 윤종신의 자유지대 마지막 방송 - 장호일.avi" },
    { vid: "HndplNv2H9w", title: "[960812] 이문세의 별이 빛나는 밤에 - 신승훈.avi" },
    { vid: "5FiZa871SZs", title: "[990129] 유희열의 FM음악도시 공개방송.avi" },
    { vid: "J_m-jIbQxP4", title: "[001001] 유희열의 FM음악도시 3주년 특집 - 김장훈.avi" },
    { vid: "4u3WEPZXCKs", title: "[990927] 유희열의 FM음악도시 - 이재훈.avi" },
    { vid: "xr27FVcVTkY", title: "[000725] 유희열의 FM음악도시 - 윤종신.avi" },
    { vid: "BX4qqMZjExM", title: "[001031] 유희열의 FM음악도시 - 한동준, 장필순.avi" },
    { vid: "hgZbLsy79QQ", title: "[001018] 유희열의 FM음악도시 - 이적, 구성애.avi" },
    { vid: "5z81lhHeGB8", title: "[990823] 유희열의 FM음악도시 - 남희석.avi" },
    { vid: "8FRxQVCk6UM", title: "[960330] 박소현의 FM데이트 - 김원준.avi" },
  ];
  window.WMP_EPISODES = EPISODES;

  const STORE_VOL = "win98_mp_vol";
  const STORE_MUTE = "win98_mp_mute";
  const STORE_EP = "win98_mp_episode";
  const STORE_SCALE = "win98_mp_scale";

  const mp = {
    open: false,
    scale: 1, tx: 0, ty: 0, base: null, suppressClickUntil: 0,
    idx: 0,
    state: "idle", /* idle | connecting | playing | paused | error */
    yt: null,
    ytReady: false,
    ytCreating: false,
    pendingPlay: false,
    started: false,
    vol: 0.8,
    muted: false,
    raf: 0,
    bars: [],
    phase: 0,
    lastTick: 0,
    curTime: 0,
    dur: 0,
    lastPoll: 0,
    timeText: "00:00 / 00:00",
  };

  try {
    const sv = parseFloat(localStorage.getItem(STORE_VOL));
    if (Number.isFinite(sv)) mp.vol = Math.max(0, Math.min(1, sv));
    mp.muted = localStorage.getItem(STORE_MUTE) === "1";
    const se = parseInt(localStorage.getItem(STORE_EP) || "0", 10);
    if (Number.isFinite(se) && se >= 0 && se < EPISODES.length) mp.idx = se;
    const ss = parseFloat(localStorage.getItem(STORE_SCALE));
    if (Number.isFinite(ss)) mp.scale = Math.max(0.6, Math.min(1.4, ss));
  } catch {}

  /* ---------- title parsing ---------- */
  function parseTitle(title) {
    const t = String(title || "");
    let date = "";
    let rest = t.replace(/\.avi$/i, "");
    const m = /^\[(\d{2})(\d{2})(\d{2})\]\s*(.*)$/.exec(rest);
    if (m) {
      const yy = parseInt(m[1], 10);
      const year = yy >= 90 ? 1900 + yy : 2000 + yy;
      date = `${year}.${m[2]}.${m[3]}`;
      rest = m[4];
    }
    const parts = rest.split(/\s+-\s+/);
    return {
      date,
      show: parts[0] || rest || t,
      guest: parts.length > 1 ? parts.slice(1).join(", ") : "",
      clean: t.replace(/\.avi$/i, ""),
    };
  }

  function setText(id, text) {
    const el = $(id);
    if (el) el.textContent = text;
  }

  function refreshUI() {
    const ep = EPISODES[mp.idx];
    const info = parseTitle(ep ? ep.title : "");
    const showVideo = mp.started && (mp.state === "playing" || mp.state === "connecting" || mp.state === "paused");
    win.classList.toggle("mp-playing", mp.state === "playing");
    win.classList.toggle("mp-error", mp.state === "error");
    win.classList.toggle("mp-showvideo", !!showVideo);

    setText("mpOverlayStation", info.show || "Windows Media Player");
    setText("mpOverlayFreq", info.date + (info.guest ? ` · ${info.guest}` : " · 예전 라디오"));
    setText("mpMetaStation", info.show || "—");
    setText("mpMetaFreq", info.date + (info.guest ? ` · ${info.guest}` : ""));

    const stateText = {
      idle: "정지됨",
      connecting: "불러오는 중...",
      playing: "재생 중",
      paused: "일시정지됨",
      error: "재생 실패",
    }[mp.state] || "정지됨";
    setText("mpMetaStatus", stateText);
    setText("mpOverlayState", {
      idle: "에피소드를 고르고 ▶ 재생을 누르세요",
      connecting: "옛날 라디오 방송을 불러오는 중...",
      playing: info.guest ? `▶ 재생 중 — ${info.guest}` : "▶ 재생 중",
      paused: "일시정지됨 — ▶ 를 누르면 이어서 재생됩니다",
      error: "재생에 실패했습니다 — 다른 에피소드를 골라 다시 ▶ 를 눌러 주세요",
    }[mp.state] || "");

    $("mpPlayBtn")?.classList.toggle("active", mp.state === "playing");
    $("mpPauseBtn")?.classList.toggle("active", mp.state === "paused");
    $("mpMuteBtn")?.classList.toggle("muted", mp.muted);
    updateVolumeUI();
    updateSeekUI();
  }

  function setNotice(text) { setText("mpMetaNotice", text); }
  function setState(state) { mp.state = state; refreshUI(); }

  /* ---------- volume (YouTube player) ---------- */
  function applyVol() {
    if (!mp.yt || !mp.ytReady) return;
    try {
      mp.yt.setVolume(Math.round(mp.vol * 100));
      if (mp.muted || mp.vol === 0) mp.yt.mute(); else mp.yt.unMute();
    } catch {}
  }
  function updateVolumeUI() {
    const pct = Math.round(mp.vol * 100);
    const isMuted = mp.muted || mp.vol === 0;
    $("mpMuteBtn")?.classList.toggle("muted", isMuted);
    const fill = $("mpVolFill"), thumb = $("mpVolThumb"), vol = $("mpVol"), val = $("mpVolVal");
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
    applyVol();
  }
  function setVolumeFromEvent(e) {
    const vol = $("mpVol");
    if (!vol) return;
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
    vol.addEventListener("pointermove", (e) => { if (dragging) { setVolumeFromEvent(e); e.preventDefault(); } });
    const end = () => { dragging = false; };
    vol.addEventListener("pointerup", end);
    vol.addEventListener("pointercancel", end);
    vol.addEventListener("lostpointercapture", end);
    vol.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowUp") { mp.vol = Math.min(1, mp.vol + 0.05); updateVolumeUI(); e.preventDefault(); }
      else if (e.key === "ArrowLeft" || e.key === "ArrowDown") { mp.vol = Math.max(0, mp.vol - 0.05); updateVolumeUI(); e.preventDefault(); }
    });
  })();

  /* ---------- seek bar (real progress + tap to seek) ---------- */
  function fmtTime(sec) {
    sec = Math.max(0, Math.floor(sec || 0));
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return (h > 0 ? h + ":" : "") + String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
  }
  function updateSeekUI() {
    const fill = $("mpSeekFill"), thumb = $("mpSeekThumb"), time = $("mpTime");
    const pct = mp.dur > 0 ? Math.min(100, Math.max(0, (mp.curTime / mp.dur) * 100)) : 0;
    if (fill) fill.style.width = pct + "%";
    if (thumb) thumb.style.left = pct + "%";
    if (time) time.textContent = mp.timeText;
  }
  function pollProgress() {
    if (!mp.yt || !mp.ytReady) return;
    try {
      const cur = typeof mp.yt.getCurrentTime === "function" ? mp.yt.getCurrentTime() || 0 : 0;
      const dur = typeof mp.yt.getDuration === "function" ? mp.yt.getDuration() || 0 : 0;
      mp.curTime = cur; mp.dur = dur;
      mp.timeText = `${fmtTime(cur)} / ${fmtTime(dur)}`;
      updateSeekUI();
    } catch {}
  }
  function seekToFraction(fr) {
    if (!mp.yt || !mp.ytReady || !mp.dur) return;
    try {
      const t = Math.max(0, Math.min(mp.dur - 1, fr * mp.dur));
      mp.yt.seekTo(t, true);
      mp.curTime = t;
      updateSeekUI();
      setNotice(`재생 위치 ${fmtTime(t)}`);
    } catch {}
  }
  (function bindSeek() {
    const bar = $("mpSeek");
    if (!bar) return;
    bar.style.cursor = "pointer";
    const onTap = (e) => {
      if ((mp.state !== "playing" && mp.state !== "paused") || !mp.dur) return;
      const track = bar.querySelector(".mp-seek-track");
      if (!track) return;
      const r = track.getBoundingClientRect();
      const fr = Math.max(0, Math.min(1, (e.clientX - r.left) / Math.max(1, r.width)));
      seekToFraction(fr);
    };
    bar.addEventListener("click", onTap);
  })();

  /* ---------- YouTube IFrame Player API ---------- */
  function ensureYtApi(cb) {
    if (window.YT && window.YT.Player) { cb(); return; }
    const q = (window.__ytReadyQueue = window.__ytReadyQueue || []);
    q.push(cb);
    if (!window.__ytChained) {
      window.__ytChained = true;
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = function () {
        try { if (typeof prev === "function") prev(); } catch {}
        const list = window.__ytReadyQueue || [];
        window.__ytReadyQueue = [];
        list.forEach((fn) => { try { fn(); } catch {} });
      };
      if (!document.getElementById("ytApiScript")) {
        const s = document.createElement("script");
        s.id = "ytApiScript";
        s.src = "https://www.youtube.com/iframe_api";
        document.head.appendChild(s);
      }
    }
  }

  function onYtState(st) {
    /* YT.PlayerState: -1 unstarted, 0 ended, 1 playing, 2 paused, 3 buffering, 5 cued */
    if (st === 1) {
      mp.started = true;
      mp.pendingPlay = false;
      setState("playing");
      setNotice(`${parseTitle(EPISODES[mp.idx].title).clean} — 재생 중`);
      ensureVisualLoop();
      pollProgress();
    } else if (st === 3) {
      if (mp.state === "playing" || mp.state === "connecting") setState("connecting");
    } else if (st === 2) {
      if (mp.state === "playing" || mp.state === "connecting") {
        setState("paused");
        setNotice("일시정지됨 — ▶ 를 누르면 이어서 재생됩니다.");
      }
    } else if (st === 0) {
      /* 끝나면 다음 편 자동 재생 (정지 버튼·종료로 멈춘 뒤의 이벤트는 무시) */
      if (mp.started && (mp.state === "playing" || mp.state === "connecting")) stepEpisode(1, true);
    }
  }

  function createYt() {
    if (mp.yt || mp.ytCreating) return;
    if (!ytFrame) return;
    mp.ytCreating = true;
    ensureYtApi(() => {
      if (mp.yt || !ytFrame) { mp.ytCreating = false; return; }
      const ep = EPISODES[mp.idx];
      mp.yt = new window.YT.Player(ytFrame, {
        width: 388,
        height: 186,
        videoId: ep ? ep.vid : "",
        playerVars: {
          autoplay: 0, controls: 0, disablekb: 1, playsinline: 1,
          modestbranding: 1, rel: 0, iv_load_policy: 3, fs: 0, loop: 0
        },
        events: {
          onReady: () => {
            mp.ytReady = true;
            mp.ytCreating = false;
            applyVol();
            if (mp.pendingPlay) {
              mp.pendingPlay = false;
              try { mp.yt.loadVideoById(EPISODES[mp.idx].vid); } catch {}
            }
          },
          onStateChange: (ev) => onYtState(ev.data),
          onError: (ev) => {
            setState("error");
            const code = ev && ev.data ? ev.data : "?";
            setNotice(`이 방송을 재생하지 못했어요 (YouTube 오류 ${code}). 다른 에피소드를 골라 ▶ 를 눌러 주세요.`);
          }
        }
      });
    });
  }

  /* ---------- playback control ---------- */
  function playEpisode(i) {
    const idx = ((i % EPISODES.length) + EPISODES.length) % EPISODES.length;
    mp.idx = idx;
    try { localStorage.setItem(STORE_EP, String(idx)); } catch {}
    if (sel) sel.value = String(idx);
    mp.curTime = 0; mp.dur = 0; mp.timeText = "00:00 / 00:00";
    setState("connecting");
    const info = parseTitle(EPISODES[idx].title);
    setNotice(`${info.clean} — 불러오는 중...`);
    createYt();
    if (mp.yt && mp.ytReady && typeof mp.yt.loadVideoById === "function") {
      try {
        mp.yt.loadVideoById(EPISODES[idx].vid);
      } catch {
        setState("error");
        setNotice("재생을 시작하지 못했어요. 다시 ▶ 를 눌러 주세요.");
      }
    } else {
      mp.pendingPlay = true;
    }
  }

  function togglePlayPause() {
    if (mp.state === "playing") {
      if (mp.yt && mp.ytReady) { try { mp.yt.pauseVideo(); } catch {} }
      setState("paused");
      setNotice("일시정지됨 — ▶ 를 누르면 이어서 재생됩니다.");
    } else if (mp.state === "paused") {
      if (mp.yt && mp.ytReady) {
        setState("connecting");
        try { mp.yt.playVideo(); } catch { setState("error"); }
      } else {
        playEpisode(mp.idx);
      }
    }
  }

  function stopPlayback() {
    if (mp.yt && mp.ytReady) { try { mp.yt.stopVideo(); } catch {} }
    mp.started = false;
    mp.curTime = 0; mp.dur = 0; mp.timeText = "00:00 / 00:00";
    setState("idle");
    const info = parseTitle(EPISODES[mp.idx].title);
    setNotice(`${info.clean} — ▶ 재생을 누르면 다시 재생됩니다.`);
  }

  function stepEpisode(dir, autoplay) {
    const next = ((mp.idx + dir) % EPISODES.length + EPISODES.length) % EPISODES.length;
    if (!autoplay && !(mp.state === "playing" || mp.state === "connecting" || mp.state === "paused")) {
      mp.idx = next;
      try { localStorage.setItem(STORE_EP, String(next)); } catch {}
      if (sel) sel.value = String(next);
      mp.curTime = 0; mp.dur = 0; mp.timeText = "00:00 / 00:00";
      refreshUI();
      const info = parseTitle(EPISODES[next].title);
      setNotice(`${info.clean} — ▶ 재생을 누르면 재생됩니다.`);
      return;
    }
    playEpisode(next);
  }

  function seekBy(sec) {
    if (!mp.yt || !mp.ytReady) return;
    if (mp.state !== "playing" && mp.state !== "paused") {
      setNotice("재생 중일 때 되감기/빨리 감기를 할 수 있어요.");
      return;
    }
    try {
      const cur = typeof mp.yt.getCurrentTime === "function" ? mp.yt.getCurrentTime() || 0 : 0;
      const dur = typeof mp.yt.getDuration === "function" ? mp.yt.getDuration() || 0 : 0;
      if (!dur) return;
      const to = Math.max(0, Math.min(dur - 1, cur + sec));
      mp.yt.seekTo(to, true);
      mp.curTime = to; mp.dur = dur;
      mp.timeText = `${fmtTime(to)} / ${fmtTime(dur)}`;
      updateSeekUI();
      setNotice(`${sec > 0 ? "빨리 감기" : "되감기"} ${Math.abs(sec)}초 → ${fmtTime(to)}`);
    } catch {}
  }

  function populateSelect() {
    if (!sel) return;
    sel.innerHTML = "";
    EPISODES.forEach((ep, i) => {
      const o = document.createElement("option");
      o.value = String(i);
      o.textContent = ep.title;
      sel.appendChild(o);
    });
    sel.value = String(mp.idx);
  }

  /* ---------- canvas visualizer (idle / connecting background) ---------- */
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

    if (ts - mp.lastPoll > 250) {
      mp.lastPoll = ts;
      if (mp.state === "playing" || mp.state === "paused") pollProgress();
    }

    ctx.clearRect(0, 0, W, H);
    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, "#000000");
    bgGrad.addColorStop(1, "#020a16");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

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
      ctx.fillStyle = playing ? "rgba(255,255,255,.85)" : "rgba(120,160,200,.5)";
      ctx.fillRect(x, baseY - bh - 2 * dpr, barW, Math.max(1, Math.round(dpr)));
    }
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
  /* v4.6: 창을 열면(아이콘·시작 메뉴·작업표시줄) 자동으로 마지막 에피소드를 바로 재생.
     openEpisode()는 open({ autoplay:false })로 연 뒤 원하는 편을 직접 재생해 중복 재생을 막는다. */
  function open(opts) {
    const autoplay = !(opts && opts.autoplay === false);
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
    createYt();
    if (autoplay && !window.__win98Muted && (mp.state === "idle" || mp.state === "error")) {
      playEpisode(mp.idx);
    }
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
    win.classList.remove("open", "maximized", "mp-showvideo", "mp-playing", "mp-error");
    taskBtn.classList.add("hidden");
    taskBtn.classList.remove("pressed");
    if (mp.raf) { cancelAnimationFrame(mp.raf); mp.raf = 0; }
    if (mp.yt && mp.ytReady) { try { mp.yt.stopVideo(); } catch {} }
    mp.started = false;
    mp.pendingPlay = false;
    mp.state = "idle";
    mp.curTime = 0; mp.dur = 0; mp.timeText = "00:00 / 00:00";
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
    if (mp.state === "paused") { togglePlayPause(); return; }
    if (mp.state === "playing") return;
    playEpisode(mp.idx);
  };
  $("mpPauseBtn").onclick = () => { if (mp.state === "playing") togglePlayPause(); };
  $("mpStopBtn").onclick = stopPlayback;
  $("mpPrevBtn").onclick = () => stepEpisode(-1, true);
  $("mpNextBtn").onclick = () => stepEpisode(1, true);
  $("mpRewBtn").onclick = () => seekBy(-10);
  $("mpFfBtn").onclick = () => seekBy(10);
  $("mpListBtn").onclick = () => {
    if (sel) { try { sel.focus(); } catch {} sel.scrollIntoView({ block: "nearest" }); }
    setNotice("아래 에피소드 목록에서 듣고 싶은 옛날 라디오 방송을 고르세요.");
  };
  $("mpMuteBtn").onclick = () => {
    mp.muted = !mp.muted;
    try { localStorage.setItem(STORE_MUTE, mp.muted ? "1" : "0"); } catch {}
    updateVolumeUI();
    setNotice(mp.muted ? "음소거됨 — 다시 누르면 소리가 켜집니다." : `음량 ${Math.round(mp.vol * 100)}%`);
  };
  $("mpWebEventBtn").onclick = () => {
    setNotice(`예전 라디오 ${EPISODES.length}편 — YouTube @yesguide (1995~2002 한국 라디오 방송)`);
  };
  sel.addEventListener("change", () => {
    const idx = parseInt(sel.value, 10) || 0;
    mp.idx = idx;
    try { localStorage.setItem(STORE_EP, String(idx)); } catch {}
    const info = parseTitle(EPISODES[idx].title);
    setNotice(`${info.clean} — 선택한 방송을 바로 재생합니다...`);
    /* 어떤 상태(정지·오류 포함)에서도 목록에서 고르면 즉시 재생 */
    playEpisode(idx);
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
    refresh: () => {},
    scale: () => mp.scale,
    setScale: (s) => { mp.scale = Number(s) || 1; clampMpTransform(); try { localStorage.setItem(STORE_SCALE, String(mp.scale)); } catch {} },
    episodes: EPISODES,
    currentIndex: () => mp.idx,
    state: () => mp.state,
    /* Explorer의 예전 라디오 목록(.avi)에서 누르면 창을 열고 바로 재생 */
    openEpisode: (i) => {
      const idx = Number(i) || 0;
      if (!mp.open) open({ autoplay: false });
      playEpisode(idx);
    },
    playEpisode,
  };

  populateSelect();
  refreshUI();
  updateVolumeUI();
  /* YouTube IFrame API를 미리 불러 플레이어를 대기시켜 둡니다 (탭 즉시 재생). */
  createYt();
})();
