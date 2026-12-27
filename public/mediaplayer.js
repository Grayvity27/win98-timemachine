/* ===== Windows Media Player 6.4 (미디어 플레이어) — 예전 라디오 @yesguide =====
   1992~2004년 옛날 한국 라디오 방송 1,002편(YouTube @yesguide 전체 목록)을 재생합니다.
   목록 데이터는 mediaplayer-episodes.js(window.WMP_EPISODES) 한 곳에 있습니다.
   YouTube IFrame Player API를 WMP의 검은 화면 안에 그대로 띄우고,
   재생/일시정지/정지, ⏮⏭ 이전·다음 편, 프로그램별 에피소드 목록·검색, 되감기/빨리 감기(±10초),
   음량/음소거, 진행 막대, 절전 모드에서도 계속 재생(isPlaying/isActive)을 지원합니다.
   v5.7: 최소화(_)해도 iframe을 없애지 않고 화면 밖(visibility:hidden)으로만 숨겨 계속 재생,
   MediaSession 메타데이터·잠금 화면 조작, 탭 전환 시 자동 일시정지를 막는 visibilitychange 처리를 더했습니다. */
(function () {
  const win = document.getElementById("mpWindow");
  if (!win) return;
  const $ = (id) => document.getElementById(id);
  const taskBtn = $("taskMediaBtn");
  const sel = $("mpStationSelect");
  const canvas = $("mpCanvas");
  const ctx = canvas ? canvas.getContext("2d") : null;
  const ytFrame = $("mpYtFrame");

  /* @yesguide — 1992~2004 옛날 라디오 방송 전체 목록 (mediaplayer-episodes.js 가 단일 원본) */
  const EPISODES = Array.isArray(window.WMP_EPISODES) ? window.WMP_EPISODES : [];
  window.WMP_EPISODES = EPISODES;

  /* 배경 재생 진단용 상태 (탭 숨김·복귀 횟수, 재개 시도 횟수) */
  const BG = { hiddenCount: 0, lastHiddenAt: 0, lastVisibleAt: 0, resumeNudges: 0, pagehideCount: 0, mediaSessionUpdates: 0 };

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
    wantPlay: false, /* 사용자가 듣고 싶어 하는 상태인지 (배경에서 OS가 멈춰도 이 의도는 유지) */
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
    /* [YYMMDD] 날짜 · [YYYYMM] (예: 199408) · [YYYY] 연도만 있는 제목까지 읽는다 */
    const m = /^\[(\d{2})(\d{2})(\d{2})\]\s*(.*)$/.exec(rest);
    const m6 = /^\[(\d{4})(\d{2})\]\s*(.*)$/.exec(rest);
    const m4 = /^\[(\d{4})\]\s*(.*)$/.exec(rest);
    if (m && parseInt(m[2], 10) >= 1 && parseInt(m[2], 10) <= 12 && parseInt(m[3], 10) >= 1 && parseInt(m[3], 10) <= 31) {
      const yy = parseInt(m[1], 10);
      const year = yy >= 90 ? 1900 + yy : 2000 + yy;
      date = `${year}.${m[2]}.${m[3]}`;
      rest = m[4];
    } else if (m6 && parseInt(m6[2], 10) >= 1 && parseInt(m6[2], 10) <= 12) {
      date = `${m6[1]}.${m6[2]}`;
      rest = m6[3];
    } else if (m4) {
      date = m4[1];
      rest = m4[2];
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
    updateMediaSession();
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
      mp.wantPlay = true;
      setState("playing");
      setNotice(`${parseTitle(EPISODES[mp.idx].title).clean} — 재생 중`);
      ensureVisualLoop();
      pollProgress();
    } else if (st === 3) {
      if (mp.state === "playing" || mp.state === "connecting") setState("connecting");
    } else if (st === 2) {
      /* 탭이 숨겨진 동안 OS·브라우저가 iframe 을 잠시 멈춘 것은 '사용자 일시정지'가 아니다.
         듣고 싶은 상태(wantPlay)를 그대로 두고, 탭으로 돌아오면 이어서 다시 재생한다. */
      if (document.hidden && mp.wantPlay) return;
      if (mp.state === "playing" || mp.state === "connecting") {
        mp.wantPlay = false;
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
    mp.wantPlay = true;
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
      mp.wantPlay = false;
      if (mp.yt && mp.ytReady) { try { mp.yt.pauseVideo(); } catch {} }
      setState("paused");
      setNotice("일시정지됨 — ▶ 를 누르면 이어서 재생됩니다.");
    } else if (mp.state === "paused") {
      mp.wantPlay = true;
      if (mp.yt && mp.ytReady) {
        setState("connecting");
        try { mp.yt.playVideo(); } catch { setState("error"); }
      } else {
        playEpisode(mp.idx);
      }
    }
  }

  function stopPlayback() {
    mp.wantPlay = false;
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

  /* 프로그램별 optgroup + 검색어 · 연도·월 필터로 거른 목록.
     option.value 는 EPISODES 안의 원래 번호(전역 인덱스)라서 고르면 그 방송이 바로 재생됩니다.
     v5.8: 제목의 [970928]·[199408]·[1997] 날짜를 window.WMPDate 로 읽어 연도·월 <select> 와
     키워드(예: 1997-09-28 · 970928 · 9709)를 AND 로 함께 겁니다. 필터를 바꿔도 재생은 건드리지 않습니다. */
  const D = window.WMPDate || null;
  const yearSel = $("mpYearFilter");
  const monthSel = $("mpMonthFilter");
  const dateResetBtn = $("mpDateReset");

  function dateFilterState() {
    const yv = yearSel ? yearSel.value : "";
    const mv = monthSel ? monthSel.value : "";
    return { year: yv, month: yv === "none" ? "" : mv };
  }
  function isDateActive(f) { return !!(f.year || f.month); }
  function dateFilterLabel(f) {
    if (D) return D.filterLabel(f.year, f.month);
    return [f.year && f.year + "년", f.month && f.month + "월"].filter(Boolean).join(" ");
  }
  function syncDateSelectStyles() {
    const f = dateFilterState();
    if (yearSel) yearSel.classList.toggle("mp-date-on", !!f.year);
    if (monthSel) monthSel.classList.toggle("mp-date-on", !!f.month);
    if (dateResetBtn) dateResetBtn.hidden = !isDateActive(f);
  }
  function buildYearOptions() {
    if (!yearSel || !D) return;
    const prev = yearSel.value;
    const rows = D.yearCounts(EPISODES);
    yearSel.innerHTML = "";
    const all = document.createElement("option");
    all.value = ""; all.textContent = "전체 연도";
    yearSel.appendChild(all);
    rows.forEach((r) => {
      const o = document.createElement("option");
      o.value = r.value;
      o.textContent = `${r.label} (${r.count})`;
      yearSel.appendChild(o);
    });
    yearSel.value = rows.some((r) => r.value === prev) ? prev : "";
    syncDateSelectStyles();
  }
  function buildMonthOptions() {
    if (!monthSel || !D) return;
    const f = dateFilterState();
    const prev = monthSel.value;
    monthSel.innerHTML = "";
    if (f.year === "none") {
      const o = document.createElement("option");
      o.value = ""; o.textContent = "날짜 미상";
      monthSel.appendChild(o);
      monthSel.disabled = true;
      monthSel.value = "";
      syncDateSelectStyles();
      return;
    }
    const counts = D.monthCounts(EPISODES, f.year);
    const all = document.createElement("option");
    all.value = ""; all.textContent = "전체 월";
    monthSel.appendChild(all);
    for (let m = 1; m <= 12; m++) {
      const o = document.createElement("option");
      o.value = String(m);
      o.textContent = counts[m] ? `${m}월 (${counts[m]})` : `${m}월`;
      if (!counts[m]) o.disabled = true;
      monthSel.appendChild(o);
    }
    monthSel.disabled = false;
    monthSel.value = (prev && counts[parseInt(prev, 10)]) ? prev : "";
    syncDateSelectStyles();
  }

  function filterIndices(query) {
    const f = dateFilterState();
    const dateOn = isDateActive(f);
    const terms = String(query || "").trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length && !dateOn) return null;
    const out = [];
    EPISODES.forEach((ep, i) => {
      if (dateOn && D && !D.matchesFilter(ep, f.year, f.month)) return;
      if (terms.length) {
        const hay = (ep.title + " " + (ep.g || "") + " " + (ep.dur || "")).toLowerCase();
        if (!terms.every((t) => hay.includes(t) || (D && D.matchTerm(ep, t)))) return;
      }
      out.push(i);
    });
    return out;
  }
  function populateSelect(query) {
    if (!sel) return;
    const f = dateFilterState();
    const dateOn = isDateActive(f);
    const terms = String(query || "").trim().toLowerCase().split(/\s+/).filter(Boolean);
    const filtered = filterIndices(query);
    let indices = filtered === null ? EPISODES.map((_, i) => i) : filtered;
    /* 날짜 필터 중에는 방송일 최신순으로 정렬 */
    if (dateOn && D) indices = D.sortIndices(indices, EPISODES);
    sel.innerHTML = "";
    /* 거르고 있는데 지금 듣는 방송이 결과에 없으면 맨 위에 '지금 듣는 방송'으로 남겨 둔다 */
    if (filtered !== null && !indices.includes(mp.idx)) {
      const cur = document.createElement("optgroup");
      cur.label = "지금 듣는 방송";
      const o = document.createElement("option");
      o.value = String(mp.idx);
      o.textContent = EPISODES[mp.idx].title;
      cur.appendChild(o);
      sel.appendChild(cur);
    }
    const groups = new Map();
    const dateGroupLabel = `${dateFilterLabel(f)} · ${indices.length}편`;
    indices.forEach((i) => {
      const g = dateOn ? dateGroupLabel : (EPISODES[i].g || "옛 라디오 방송");
      if (!groups.has(g)) groups.set(g, []);
      groups.get(g).push(i);
    });
    const frag = document.createDocumentFragment();
    groups.forEach((arr, g) => {
      const og = document.createElement("optgroup");
      og.label = dateOn ? g : `${g} (${arr.length})`;
      arr.forEach((i) => {
        const o = document.createElement("option");
        o.value = String(i);
        o.textContent = EPISODES[i].title;
        if (EPISODES[i].dur) o.title = EPISODES[i].dur;
        og.appendChild(o);
      });
      frag.appendChild(og);
    });
    sel.appendChild(frag);
    if (indices.includes(mp.idx)) sel.value = String(mp.idx);
    else if (sel.options.length) sel.value = sel.options[0].value;
    const cnt = $("mpStationCount");
    if (cnt) {
      const n = filtered === null ? EPISODES.length : indices.length;
      if (dateOn && terms.length) cnt.textContent = `${dateFilterLabel(f)} · 검색 ${n}편`;
      else if (dateOn) cnt.textContent = `${dateFilterLabel(f)} · ${n}편`;
      else if (terms.length) cnt.textContent = `검색 ${n}편 / 전체 ${EPISODES.length}편`;
      else cnt.textContent = `전체 ${EPISODES.length}편`;
    }
    syncDateSelectStyles();
  }
  (function bindStationSearch() {
    const box = $("mpStationSearch");
    const rerun = () => populateSelect(box ? box.value : "");
    if (yearSel) yearSel.addEventListener("change", () => { buildMonthOptions(); rerun(); });
    if (monthSel) monthSel.addEventListener("change", () => { syncDateSelectStyles(); rerun(); });
    if (dateResetBtn) dateResetBtn.addEventListener("click", () => {
      if (yearSel) yearSel.value = "";
      buildMonthOptions();
      if (monthSel) monthSel.value = "";
      syncDateSelectStyles();
      rerun();
    });
    if (!box) return;
    let tmr = 0;
    box.addEventListener("input", () => {
      clearTimeout(tmr);
      tmr = setTimeout(() => populateSelect(box.value), 120);
    });
    box.addEventListener("keydown", (e) => { if (e.key === "Escape") { box.value = ""; populateSelect(""); } });
  })();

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
    win.classList.remove("hidden-win", "minimized");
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
    /* v5.7: 최소화해도 iframe을 지우거나 display:none 으로 감추지 않는다.
       .mp-window.minimized 는 visibility:hidden + pointer-events:none 이라 화면에서만 사라지고
       YouTube 플레이어는 살아 있어서 음악이 계속 나옵니다. */
    mp.open = false;
    win.classList.remove("open");
    win.classList.add("minimized");
    taskBtn.classList.remove("pressed");
    if (mp.raf) { cancelAnimationFrame(mp.raf); mp.raf = 0; }
  }
  function close() {
    /* X(닫기)는 Win98 답게 재생을 멈추고 창을 완전히 닫는다. */
    mp.wantPlay = false;
    mp.open = false;
    win.classList.remove("open", "maximized", "minimized", "mp-showvideo", "mp-playing", "mp-error");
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

  /* ---------- MediaSession (iOS 잠금 화면 · 안드로이드 알림 · PC 미디어 키) ----------
     지금 듣는 방송의 제목·프로그램을 OS 에 알려 주고, 잠금 화면의 ▶/❚❚/⏮/⏭ 버튼을 연결합니다.
     (YouTube iframe 자체 오디오는 iOS Safari 가 화면 잠금·다른 앱 전환 때 멈출 수 있어요 —
      그래서 이 페이지는 탭이 숨겨져도 절대 pauseVideo() 를 부르지 않고,
      탭으로 돌아오면 플레이어가 임의로 멈춘 경우에만 이어 재생을 다시 요청합니다.) */
  const MS_ACTIONS = ["play", "pause", "stop", "previoustrack", "nexttrack", "seekbackward", "seekforward", "seekto"];
  let mediaSessionBound = false;
  function setupMediaSession() {
    if (!("mediaSession" in navigator) || mediaSessionBound) return;
    mediaSessionBound = true;
    const set = (action, fn) => { try { navigator.mediaSession.setActionHandler(action, fn); } catch {} };
    set("play", () => {
      if (mp.state === "paused") togglePlayPause();
      else if (mp.state !== "playing" && mp.state !== "connecting") playEpisode(mp.idx);
      else if (mp.yt && mp.ytReady) { try { mp.yt.playVideo(); } catch {} }
    });
    set("pause", () => { if (mp.state === "playing") togglePlayPause(); else if (mp.yt && mp.ytReady) { try { mp.yt.pauseVideo(); } catch {} } });
    set("stop", () => stopPlayback());
    set("previoustrack", () => stepEpisode(-1, true));
    set("nexttrack", () => stepEpisode(1, true));
    set("seekbackward", (d) => seekBy(-((d && d.seekOffset) || 10)));
    set("seekforward", (d) => seekBy((d && d.seekOffset) || 10));
    set("seekto", (d) => {
      if (d && typeof d.seekTime === "number" && mp.yt && mp.ytReady) {
        try { mp.yt.seekTo(d.seekTime, true); } catch {}
      }
    });
  }
  function teardownMediaSession() {
    if (!("mediaSession" in navigator) || !mediaSessionBound) return;
    mediaSessionBound = false;
    MS_ACTIONS.forEach((action) => { try { navigator.mediaSession.setActionHandler(action, null); } catch {} });
  }
  /* v114: 실제로 WMP를 재생·대기·일시정지한 상태에서만 OS 미디어 컨트롤(아이폰 다이나믹 아일랜드)을 점유한다.
     사이트만 열었거나 정지(idle)된 상태에서는 메타데이터를 비워 아이콘이 뜨지 않게 한다. */
  function isMediaSessionActive() {
    return mp.state === "playing" || mp.state === "paused" || mp.state === "connecting";
  }
  function updateMediaSession() {
    if (!("mediaSession" in navigator)) return;
    try {
      if (!isMediaSessionActive()) {
        try { navigator.mediaSession.metadata = null; } catch {}
        try { navigator.mediaSession.playbackState = "none"; } catch {}
        teardownMediaSession();
        BG.mediaSessionUpdates++;
        return;
      }
      setupMediaSession();
      const ep = EPISODES[mp.idx];
      const info = parseTitle(ep ? ep.title : "");
      if (typeof window.MediaMetadata === "function") {
        navigator.mediaSession.metadata = new window.MediaMetadata({
          title: info.clean || "예전 라디오",
          artist: "예전 라디오 (@yesguide)",
          album: "윈도우 98 웹 타임머신",
          artwork: [{ src: "/icons/mediaplayer.png", sizes: "128x128", type: "image/png" }]
        });
      }
      navigator.mediaSession.playbackState = mp.state === "playing" ? "playing" : (mp.state === "paused" ? "paused" : "none");
      BG.mediaSessionUpdates++;
    } catch {}
  }
  /* 탭에 돌아왔을 때: 듣고 있던 상태(playing)인데 브라우저가 iframe 을 멈춰 두었으면 이어서 재생 */
  function nudgeResumeIfNeeded(reason) {
    /* v114: 듣고 있는 상태(wantPlay)가 아니면 MediaSession을 건드리지 않는다 —
       사이트 진입·탭 전환만으로 다이나믹 아일랜드에 미디어 아이콘이 뜨지 않게 한다. */
    if (!mp.wantPlay || !mp.yt || !mp.ytReady) return;
    try {
      const st = mp.yt.getPlayerState();
      if (st === 2 || st === 5 || st === -1) {
        BG.resumeNudges++;
        BG.lastNudgeReason = reason;
        if (mp.state === "paused") setState("connecting");
        mp.yt.playVideo();
      }
    } catch {}
    updateMediaSession();
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      BG.hiddenCount++;
      BG.lastHiddenAt = Date.now();
      /* 중요: 여기서 pauseVideo() 를 부르지 않는다 (배경으로 가도 계속 재생) */
      return;
    }
    BG.lastVisibleAt = Date.now();
    nudgeResumeIfNeeded("visibilitychange");
  });
  window.addEventListener("pagehide", () => { BG.pagehideCount++; BG.lastPagehideAt = Date.now(); });
  window.addEventListener("pageshow", (e) => { if (e.persisted) nudgeResumeIfNeeded("pageshow"); });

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
    setNotice(`예전 라디오 ${EPISODES.length}편 — YouTube @yesguide (1992~2004 한국 라디오 방송 전체 목록)`);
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
    isMinimized: () => win.classList.contains("minimized"),
    isMounted: () => !!document.querySelector("#mpYtHost iframe"),
    refresh: () => populateSelect(($("mpStationSearch") || {}).value || ""),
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
    debug: () => ({
      state: mp.state,
      open: mp.open,
      minimized: win.classList.contains("minimized"),
      mounted: !!document.querySelector("#mpYtHost iframe"),
      iframeSrc: (() => { const f = document.querySelector("#mpYtHost iframe"); return f ? f.src : ""; })(),
      ytState: (() => { try { return (mp.yt && mp.ytReady) ? mp.yt.getPlayerState() : null; } catch { return null; } })(),
      idx: mp.idx,
      total: EPISODES.length,
      mediaSession: ("mediaSession" in navigator),
      metadata: !!(("mediaSession" in navigator) && navigator.mediaSession.metadata),
      metadataTitle: (("mediaSession" in navigator) && navigator.mediaSession.metadata) ? navigator.mediaSession.metadata.title : "",
      playbackState: (("mediaSession" in navigator) && navigator.mediaSession.playbackState) || "",
      bg: Object.assign({}, BG),
    }),
  };

  buildYearOptions();
  buildMonthOptions();
  populateSelect("");
  refreshUI();
  updateVolumeUI();
  { const box = $("mpStationSearch"); if (box) box.placeholder = `예전 라디오 ${EPISODES.length}편 검색 · 프로그램·날짜·게스트`; }
  /* YouTube IFrame API를 미리 불러 플레이어를 대기시켜 둡니다 (탭 즉시 재생). */
  createYt();
})();
