/* ===== 동네 산책 (v6.3) — 2001 은색 메탈 영상 플레이어 =====
   1990~2000년대 한국 동네·거리 기록 73편(dongnae-videos.js, window.DONGNAE_VIDEOS)을 재생합니다.
   모두 임베드 재생이 허용된(playableInEmbed === true) 방송 아카이브·캠코더 영상만 담았습니다.
   은색 메탈 상판: OPEN 목록, ▶ ⏮ ⏹ ⏭, x1 | x2 | FULL, LCD(STOP/PLAY/PAUSE/LOAD/ERR + 시간),
   빨간 CONTROL 음량 슬라이더, − 최소화(iframe 유지·visibility:hidden로 계속 재생), ⏻ 종료(정지 후 닫기).
   목록은 지역·동네별로 묶고 [지역·동네] + [연도] + 검색어를 함께(AND) 걸러 보여 줍니다.
   재생이 막힌 영상을 만나면 화면 안에 NO SIGNAL 안내와 [다음 영상]·[새 창에서 열기] 단추를 띄웁니다.
   화면 안 문구에는 '유튜브'·연도 표기 같은 바깥 이야기를 넣지 않습니다(2000년대 초반 동네 컨셉 유지). */
(function () {
  const win = document.getElementById("dnWindow");
  if (!win) return;
  const $ = (id) => document.getElementById(id);
  const VIDEOS = Array.isArray(window.DONGNAE_VIDEOS) ? window.DONGNAE_VIDEOS : [];
  window.DONGNAE_VIDEOS = VIDEOS;

  const taskBtn = $("taskDongnaeBtn");
  const listEl = $("dnList");
  const regSel = $("dnRegionSel");
  const yearSel = $("dnYearSel");
  const searchBox = $("dnSearch");
  const resetBtn = $("dnFilterReset");
  const countEl = $("dnCount");
  const lcd = $("dnLcd");
  const lcdState = $("dnLcdState");
  const lcdTime = $("dnLcdTime");
  const ytHost = $("dnYtHost");
  const ytFrame = $("dnYtFrame");
  const titleEl = $("dnScreenTitle");
  const idleSub = $("dnIdleSub");
  const progress = $("dnProgress");
  const progFill = $("dnProgressFill");
  const progKnob = $("dnProgressKnob");
  const vol = $("dnVol");
  const volFill = $("dnVolFill");
  const volKnob = $("dnVolKnob");
  const muteBtn = $("dnMuteBtn");
  const openBtn = $("dnOpenBtn");
  const errEl = $("dnErr");
  const errMsg = $("dnErrMsg");
  const errCode = $("dnErrCode");
  const errNext = $("dnErrNext");
  const errOpen = $("dnErrOpen");
  const modeBtns = { x1: $("dnModeX1"), x2: $("dnModeX2"), full: $("dnModeFull") };

  const STORE_VOL = "win98_dn_vol";
  const STORE_MUTE = "win98_dn_mute";

  const PROV_FULL = {
    "서울": "서울특별시", "경기": "경기도", "인천": "인천광역시", "강원": "강원도",
    "충북": "충청북도", "충남": "충청남도", "대전": "대전광역시", "세종": "세종특별자치시",
    "경북": "경상북도", "대구": "대구광역시", "경남": "경상남도", "부산": "부산광역시",
    "울산": "울산광역시", "전북": "전라북도", "전남": "전라남도", "광주": "광주광역시", "제주": "제주도"
  };
  const STATE_LABEL = { idle: "STOP", stopped: "STOP", loading: "LOAD", playing: "PLAY", paused: "PAUSE", error: "ERR" };

  const dn = {
    open: false,
    listOpen: true,
    mode: "x1",
    state: "idle",
    cur: null,
    curIdx: -1,
    visible: [],
    yt: null,
    ytReady: false,
    ytCreating: false,
    pendingPlay: false,
    createdFor: "",
    wantPlay: false,
    vol: 0.8,
    muted: false,
    curTime: 0,
    dur: 0,
    timer: 0,
    suppressListScroll: false
  };

  try {
    const sv = parseFloat(localStorage.getItem(STORE_VOL));
    if (Number.isFinite(sv)) dn.vol = Math.max(0, Math.min(1, sv));
    dn.muted = localStorage.getItem(STORE_MUTE) === "1";
  } catch {}

  /* ---------- formatting ---------- */
  function pad2(n) { return (n < 10 ? "0" : "") + n; }
  function fmtHMS(sec) {
    sec = Math.max(0, Math.floor(Number(sec) || 0));
    return pad2(Math.floor(sec / 3600)) + ":" + pad2(Math.floor((sec % 3600) / 60)) + ":" + pad2(sec % 60);
  }
  function parseDur(s) {
    const m = /^(\d+):(\d{2})(?::(\d{2}))?$/.exec(String(s || "").trim());
    if (!m) return 0;
    if (m[3]) return parseInt(m[1], 10) * 3600 + parseInt(m[2], 10) * 60 + parseInt(m[3], 10);
    return parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  /* ---------- LCD + progress + volume ---------- */
  function updateLcd() {
    const label = STATE_LABEL[dn.state] || "STOP";
    if (lcdState) lcdState.textContent = label;
    if (lcd) lcd.dataset.state = dn.state;
    const cur = dn.state === "idle" || dn.state === "stopped" ? 0 : dn.curTime;
    const tot = dn.state === "idle" || dn.state === "stopped" ? 0 : dn.dur;
    if (lcdTime) lcdTime.textContent = fmtHMS(cur) + "/" + fmtHMS(tot);
    updateProgressUI();
  }
  function setState(st) {
    dn.state = st;
    win.dataset.state = st;
    updateLcd();
    if (st !== "error" && errEl && !errEl.hidden) errEl.hidden = true;
  }
  /* 재생이 막힌 영상: 검은 화면 대신 NO SIGNAL 안내 + 다음 영상 / 새 창에서 열기 */
  function showError(code) {
    if (!errEl) return;
    if (errMsg) errMsg.textContent = "이 영상을 지금은 틀 수 없어요";
    if (errCode) errCode.textContent = "ERR " + (code === undefined || code === null || code === "" ? "?" : code);
    if (errOpen) errOpen.href = "https://www.youtube.com/watch?v=" + encodeURIComponent(dn.cur ? dn.cur.v : "");
    errEl.hidden = false;
  }
  function hideError() {
    if (errEl && !errEl.hidden) errEl.hidden = true;
  }
  function updateProgressUI() {
    if (!progress) return;
    const w = progress.clientWidth || 0;
    if (w <= 0) return;
    let frac = 0;
    if (dn.state !== "idle" && dn.state !== "stopped" && dn.dur > 0) frac = Math.max(0, Math.min(1, dn.curTime / dn.dur));
    const fillW = Math.max(0, Math.round(frac * (w - 8)));
    const knobL = Math.max(4, Math.round(4 + frac * (w - 22)));
    if (progFill) progFill.style.width = fillW + "px";
    if (progKnob) progKnob.style.left = knobL + "px";
  }
  function applyVolume() {
    if (dn.yt && dn.ytReady) {
      try { dn.yt.setVolume(Math.round(dn.vol * 100)); } catch {}
      try { if (dn.muted) dn.yt.mute(); else dn.yt.unMute(); } catch {}
    }
  }
  function updateVolumeUI() {
    if (!vol) return;
    const w = vol.clientWidth || 0;
    const pct = Math.round(dn.vol * 100);
    if (volFill) volFill.style.width = pct + "%";
    if (volKnob) volKnob.style.left = (w > 0 ? Math.round(dn.vol * (w - 7)) : Math.round(dn.vol * 40)) + "px";
    vol.classList.toggle("dn-vol-off", dn.muted || dn.vol === 0);
    vol.setAttribute("aria-valuenow", String(pct));
    vol.setAttribute("aria-valuetext", dn.muted ? "음소거" : pct + "%");
    if (muteBtn) {
      muteBtn.classList.toggle("dn-muted", dn.muted);
      muteBtn.setAttribute("aria-pressed", dn.muted ? "true" : "false");
      muteBtn.title = dn.muted ? "음소거 해제" : "음소거";
    }
  }
  function setVolumeFromEvent(e) {
    if (!vol) return;
    const r = vol.getBoundingClientRect();
    const f = Math.max(0, Math.min(1, (e.clientX - r.left) / Math.max(1, r.width)));
    dn.vol = Math.round(f * 100) / 100;
    if (dn.vol > 0 && dn.muted) dn.muted = false;
    try { localStorage.setItem(STORE_VOL, String(dn.vol)); localStorage.setItem(STORE_MUTE, dn.muted ? "1" : "0"); } catch {}
    updateVolumeUI();
    applyVolume();
  }
  (function bindVolume() {
    if (!vol) return;
    let dragging = false;
    vol.addEventListener("pointerdown", (e) => {
      dragging = true; try { vol.setPointerCapture(e.pointerId); } catch {}
      setVolumeFromEvent(e); e.preventDefault();
    });
    vol.addEventListener("pointermove", (e) => { if (dragging) { setVolumeFromEvent(e); e.preventDefault(); } });
    const end = () => { dragging = false; };
    vol.addEventListener("pointerup", end); vol.addEventListener("pointercancel", end); vol.addEventListener("lostpointercapture", end);
  })();
  if (muteBtn) muteBtn.onclick = () => {
    dn.muted = !dn.muted;
    try { localStorage.setItem(STORE_MUTE, dn.muted ? "1" : "0"); } catch {}
    updateVolumeUI(); applyVolume();
  };

  (function bindSeek() {
    if (!progress) return;
    let dragging = false;
    const seekAt = (e) => {
      if (dn.dur <= 0 || !dn.cur) return;
      const r = progress.getBoundingClientRect();
      const f = Math.max(0, Math.min(1, (e.clientX - r.left) / Math.max(1, r.width)));
      dn.curTime = f * dn.dur;
      if (dn.yt && dn.ytReady) { try { dn.yt.seekTo(dn.curTime, true); } catch {} }
      updateLcd();
    };
    progress.addEventListener("pointerdown", (e) => {
      dragging = true; try { progress.setPointerCapture(e.pointerId); } catch {}
      seekAt(e); e.preventDefault();
    });
    progress.addEventListener("pointermove", (e) => { if (dragging) { seekAt(e); e.preventDefault(); } });
    const end = () => { dragging = false; };
    progress.addEventListener("pointerup", end); progress.addEventListener("pointercancel", end); progress.addEventListener("lostpointercapture", end);
  })();

  /* ---------- video playback (YouTube IFrame Player API, 화면 안에 직접 표시) ---------- */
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
    /* -1 unstarted, 0 ended, 1 playing, 2 paused, 3 buffering, 5 cued */
    if (st === 1) {
      dn.wantPlay = true; dn.pendingPlay = false;
      setState("playing");
      startTimer();
    } else if (st === 3) {
      if (dn.state === "playing" || dn.state === "loading") setState("loading");
    } else if (st === 2) {
      /* 최소화·탭 숨김 중 OS가 잠시 멈춘 것은 사용자 일시정지가 아니므로 그대로 둔다 */
      if (document.hidden && dn.wantPlay) return;
      if (dn.state === "playing" || dn.state === "loading") {
        dn.wantPlay = false;
        setState("paused");
      }
    } else if (st === 0) {
      if (dn.wantPlay && (dn.state === "playing" || dn.state === "loading")) stepVideo(1);
    }
  }
  function createYt() {
    if (dn.yt || dn.ytCreating) return;
    if (!ytFrame) return;
    dn.ytCreating = true;
    ensureYtApi(() => {
      if (dn.yt) { dn.ytCreating = false; return; }
      const v = dn.cur;
      dn.createdFor = v ? v.v : "";
      try {
        dn.yt = new window.YT.Player(ytFrame, {
          width: 388, height: 220,
          videoId: v ? v.v : "",
          playerVars: {
            autoplay: 1, controls: 0, disablekb: 1, playsinline: 1,
            modestbranding: 1, rel: 0, iv_load_policy: 3, fs: 0, enablejsapi: 1
          },
          events: {
            onReady: () => {
              dn.ytReady = true; dn.ytCreating = false;
              applyVolume();
              if (dn.pendingPlay && dn.cur) {
                dn.pendingPlay = false;
                if (dn.cur.v !== dn.createdFor) {
                  try { dn.yt.loadVideoById(dn.cur.v); } catch { setState("error"); }
                } else {
                  try { dn.yt.playVideo(); } catch {}
                }
              }
            },
            onStateChange: (ev) => onYtState(ev && ev.data),
            onError: (ev) => {
              const code = ev && ev.data ? ev.data : "?";
              setState("error");
              showError(code);
              if (titleEl && dn.cur) titleEl.textContent = dn.cur.t;
            }
          }
        });
      } catch {
        dn.ytCreating = false; dn.yt = null; setState("error");
      }
    });
  }
  function startTimer() {
    if (dn.timer) return;
    dn.timer = setInterval(() => {
      if (!dn.yt || !dn.ytReady) return;
      try {
        const t = dn.yt.getCurrentTime();
        const d = dn.yt.getDuration();
        if (Number.isFinite(t) && dn.state !== "stopped" && dn.state !== "idle") dn.curTime = t;
        if (Number.isFinite(d) && d > 0) dn.dur = d;
        if (dn.state === "playing" || dn.state === "loading" || dn.state === "paused") updateLcd();
      } catch {}
    }, 250);
  }
  function selectVideo(i, autoplay) {
    const v = VIDEOS[i];
    if (!v) return;
    dn.curIdx = i; dn.cur = v;
    dn.wantPlay = autoplay !== false;
    dn.pendingPlay = dn.wantPlay;
    dn.curTime = 0; dn.dur = parseDur(v.d);
    win.classList.add("dn-has-video");
    hideError();
    if (titleEl) titleEl.textContent = v.t;
    setState(dn.wantPlay ? "loading" : "paused");
    markPlaying();
    startTimer();
    if (!dn.yt) {
      /* 플레이어를 처음 만들 때는 videoId 로 바로 올린다 */
      dn.pendingPlay = dn.wantPlay;
      createYt();
    } else if (dn.ytReady) {
      dn.pendingPlay = false;
      try {
        if (dn.wantPlay) dn.yt.loadVideoById(v.v);
        else dn.yt.cueVideoById(v.v);
      } catch { setState("error"); }
    }
  }
  function stopPlayback() {
    dn.wantPlay = false; dn.pendingPlay = false;
    if (dn.yt && dn.ytReady) { try { dn.yt.stopVideo(); } catch {} }
    dn.curTime = 0; dn.dur = 0;
    hideError();
    setState("stopped");
  }
  function stepVideo(dir) {
    if (!VIDEOS.length) return;
    const pool = dn.visible.length ? dn.visible : VIDEOS.map((_, i) => i);
    let pos = pool.indexOf(dn.curIdx);
    let next;
    if (pos >= 0) next = pool[(pos + dir + pool.length) % pool.length];
    else next = dir > 0 ? pool[0] : pool[pool.length - 1];
    selectVideo(next, true);
    scrollPlayingIntoViewIfNeeded(next, true);
  }
  function togglePlayPause() {
    if (dn.state === "playing") {
      dn.wantPlay = false;
      try { if (dn.yt && dn.ytReady) dn.yt.pauseVideo(); } catch {}
      setState("paused");
      return;
    }
    if (dn.state === "loading") return;
    if (dn.state === "paused" && dn.cur) {
      dn.wantPlay = true;
      if (dn.yt && dn.ytReady) {
        setState("loading");
        try { dn.yt.playVideo(); } catch { setState("error"); }
      } else selectVideo(dn.curIdx, true);
      return;
    }
    /* idle / stopped / error → 고른 영상(없으면 목록 첫 편)을 처음부터 */
    if (dn.cur && dn.curIdx >= 0) selectVideo(dn.curIdx, true);
    else if (dn.visible.length) { selectVideo(dn.visible[0], true); scrollPlayingIntoViewIfNeeded(dn.visible[0], true); }
  }

  /* ---------- region / year / search filters (WMP-style AND filter) ---------- */
  function buildRegionOptions() {
    if (!regSel) return;
    const counts = new Map();
    const first = new Map();
    VIDEOS.forEach((v) => {
      counts.set(v.k, (counts.get(v.k) || 0) + 1);
      if (!first.has(v.k)) first.set(v.k, v);
    });
    const byProv = new Map();
    VIDEOS.forEach((v) => {
      if (!byProv.has(v.p)) byProv.set(v.p, []);
      const arr = byProv.get(v.p);
      if (!arr.includes(v.k)) arr.push(v.k);
    });
    regSel.innerHTML = "";
    const all = document.createElement("option");
    all.value = ""; all.textContent = "전체 지역 (" + VIDEOS.length + ")";
    regSel.appendChild(all);
    byProv.forEach((keys, prov) => {
      const og = document.createElement("optgroup");
      og.label = PROV_FULL[prov] || prov;
      keys.forEach((k) => {
        const v0 = first.get(k);
        const o = document.createElement("option");
        o.value = k;
        o.dataset.gn = v0.gn;
        o.textContent = v0.r + " (" + counts.get(k) + ")";
        og.appendChild(o);
      });
      regSel.appendChild(og);
    });
  }
  function buildYearOptions() {
    if (!yearSel) return;
    const region = regSel ? regSel.value : "";
    const prev = yearSel.value;
    const counts = new Map();
    let total = 0;
    VIDEOS.forEach((v) => {
      if (region && v.k !== region) return;
      total++;
      counts.set(v.y, (counts.get(v.y) || 0) + 1);
    });
    const years = Array.from(counts.keys()).sort((a, b) => a - b);
    yearSel.innerHTML = "";
    const all = document.createElement("option");
    all.value = ""; all.textContent = "전체 연도 (" + total + ")";
    yearSel.appendChild(all);
    years.forEach((y) => {
      const o = document.createElement("option");
      o.value = String(y);
      o.textContent = y + "년 (" + counts.get(y) + ")";
      yearSel.appendChild(o);
    });
    yearSel.disabled = years.length <= 1;
    yearSel.value = (prev && counts.has(parseInt(prev, 10))) ? prev : "";
  }
  function filterState() {
    return {
      region: regSel ? regSel.value : "",
      year: yearSel ? yearSel.value : "",
      q: searchBox ? searchBox.value : ""
    };
  }
  function regionLabel() {
    if (!regSel || !regSel.value) return "";
    const o = regSel.options[regSel.selectedIndex];
    return o ? (o.dataset.gn || o.textContent.replace(/\s*\(\d+\)$/, "")) : "";
  }
  function syncFilterStyles() {
    const f = filterState();
    if (regSel) regSel.classList.toggle("dn-on", !!f.region);
    if (yearSel) yearSel.classList.toggle("dn-on", !!f.year);
    if (resetBtn) resetBtn.hidden = !(f.region || f.year);
  }
  function matches(v, f, terms) {
    if (f.region && v.k !== f.region) return false;
    if (f.year && String(v.y) !== f.year) return false;
    if (terms.length) {
      const hay = (v.t + " " + v.gn + " " + v.n + " " + (v.dt || "") + " " + v.y + " " + v.d + " " + v.r).toLowerCase();
      for (let i = 0; i < terms.length; i++) if (!hay.includes(terms[i])) return false;
    }
    return true;
  }
  function buildList() {
    if (!listEl) return;
    const f = filterState();
    const terms = String(f.q || "").trim().toLowerCase().split(/\s+/).filter(Boolean);
    const visible = [];
    for (let i = 0; i < VIDEOS.length; i++) if (matches(VIDEOS[i], f, terms)) visible.push(i);
    dn.visible = visible;

    /* 안내줄 */
    if (countEl) {
      const active = !!(f.region || f.year || terms.length);
      if (!active) countEl.textContent = "전체 " + VIDEOS.length + "편";
      else {
        const parts = [];
        if (f.region) parts.push(regionLabel());
        if (f.year) parts.push(f.year + "년");
        if (terms.length) parts.push("검색");
        countEl.textContent = parts.join(" · ") + " " + visible.length + "편";
      }
    }

    if (!visible.length) {
      listEl.innerHTML = '<div class="dn-empty">' + (terms.length ? "‘" + esc(f.q.trim()) + "’" : "고른 조건") + "에 맞는 동네 영상이 없어요.<br>검색어나 지역·연도를 바꿔 보세요.</div>";
      return;
    }

    /* 지역을 고르면 그 안에서 동네별로, 전체면 지역별로 묶는다 */
    const grouped = !!f.region;
    const groups = new Map();
    visible.forEach((i) => {
      const v = VIDEOS[i];
      const key = grouped ? (v.n || "기타") : v.gn;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(i);
    });

    const frag = document.createDocumentFragment();
    groups.forEach((arr, key) => {
      const head = document.createElement("div");
      head.className = "dn-group-h";
      const label = grouped ? (regionLabel() + " · " + key) : key;
      head.innerHTML = "<span>" + esc(label) + '</span><span class="dn-group-n">' + arr.length + "편</span>";
      frag.appendChild(head);
      arr.forEach((i) => {
        const v = VIDEOS[i];
        const b = document.createElement("button");
        b.type = "button";
        b.className = "dn-item" + (i === dn.curIdx ? " playing" : "");
        b.dataset.idx = String(i);
        b.setAttribute("role", "option");
        b.setAttribute("aria-selected", i === dn.curIdx ? "true" : "false");
        const sub = [v.gn + (v.n ? " · " + v.n : ""), v.dt ? v.dt : v.y + "년", v.src === "camcorder" ? "캠코더" : ""].filter(Boolean).join(" · ");
        b.innerHTML =
          '<span class="dn-item-top"><span class="dn-item-mark">' + (i === dn.curIdx ? "▶" : "") + '</span><span class="dn-item-title">' + esc(v.t) + "</span></span>" +
          '<span class="dn-item-meta"><span class="dn-item-region">' + esc(sub) + '</span><span class="dn-item-dur">' + esc(v.d) + "</span></span>";
        frag.appendChild(b);
      });
    });
    listEl.innerHTML = "";
    listEl.appendChild(frag);
    syncFilterStyles();
  }
  function markPlaying() {
    if (!listEl) return;
    const prev = listEl.querySelector(".dn-item.playing");
    if (prev) {
      prev.classList.remove("playing");
      prev.setAttribute("aria-selected", "false");
      const m = prev.querySelector(".dn-item-mark"); if (m) m.textContent = "";
    }
    if (dn.curIdx < 0) return;
    const el = listEl.querySelector('.dn-item[data-idx="' + dn.curIdx + '"]');
    if (el) {
      el.classList.add("playing");
      el.setAttribute("aria-selected", "true");
      const m = el.querySelector(".dn-item-mark"); if (m) m.textContent = "▶";
    }
  }
  function scrollPlayingIntoViewIfNeeded(idx, force) {
    if (!listEl) return;
    const el = listEl.querySelector('.dn-item[data-idx="' + idx + '"]');
    if (el && (force || !dn.suppressListScroll)) {
      try { el.scrollIntoView({ block: "nearest" }); } catch {}
    }
  }
  if (listEl) listEl.addEventListener("click", (e) => {
    const b = e.target.closest ? e.target.closest(".dn-item") : null;
    if (!b || !listEl.contains(b)) return;
    const i = parseInt(b.dataset.idx, 10);
    if (Number.isFinite(i)) selectVideo(i, true);
    if (window.playClickSfx) { try { window.playClickSfx(true); } catch {} }
  });
  if (regSel) regSel.addEventListener("change", () => {
    buildYearOptions();
    buildList();
    syncFilterStyles();
  });
  if (yearSel) yearSel.addEventListener("change", () => { buildList(); syncFilterStyles(); });
  if (resetBtn) resetBtn.addEventListener("click", () => {
    if (regSel) regSel.value = "";
    buildYearOptions();
    if (yearSel) yearSel.value = "";
    buildList();
    syncFilterStyles();
  });
  if (searchBox) {
    let tmr = 0;
    searchBox.addEventListener("input", () => {
      clearTimeout(tmr);
      tmr = setTimeout(() => buildList(), 120);
    });
    searchBox.addEventListener("keydown", (e) => {
      if (e.key === "Escape") { searchBox.value = ""; buildList(); }
    });
  }

  /* ---------- OPEN drawer + x1 / x2 / FULL ---------- */
  function setListOpen(open) {
    dn.listOpen = !!open;
    win.classList.toggle("dn-list-closed", !dn.listOpen);
    if (openBtn) {
      openBtn.setAttribute("aria-expanded", dn.listOpen ? "true" : "false");
      openBtn.title = dn.listOpen ? "영상 목록 접기" : "영상 목록 열기";
    }
    if (dn.listOpen) buildList();
  }
  if (openBtn) openBtn.onclick = () => setListOpen(!dn.listOpen);

  function clearDragStyles() {
    ["position", "left", "top", "right", "bottom", "width", "height", "margin"].forEach((p) => win.style.removeProperty(p));
    delete win.dataset.dragged;
    if (window.__win98ResetPinch) { try { window.__win98ResetPinch(win); } catch {} }
  }
  function setMode(mode) {
    if (mode !== "x1" && mode !== "x2" && mode !== "full") mode = "x1";
    dn.mode = mode;
    win.classList.toggle("dn-mode-x2", mode === "x2");
    win.classList.toggle("dn-mode-full", mode === "full");
    Object.keys(modeBtns).forEach((k) => {
      if (!modeBtns[k]) return;
      modeBtns[k].classList.toggle("on", k === mode);
      modeBtns[k].setAttribute("aria-pressed", k === mode ? "true" : "false");
    });
    clearDragStyles();
    if (window.bringToFront) window.bringToFront(win);
  }
  if (modeBtns.x1) modeBtns.x1.onclick = () => setMode("x1");
  if (modeBtns.x2) modeBtns.x2.onclick = () => setMode("x2");
  if (modeBtns.full) modeBtns.full.onclick = () => setMode(dn.mode === "full" ? "x1" : "full");

  /* ---------- open / minimize / close ---------- */
  function renderAll() {
    const keepRegion = regSel ? regSel.value : "";
    const keepYear = yearSel ? yearSel.value : "";
    buildRegionOptions();
    if (regSel) {
      const ok = keepRegion && Array.from(regSel.options).some((o) => o.value === keepRegion);
      regSel.value = ok ? keepRegion : "";
    }
    buildYearOptions();
    if (yearSel && keepYear) {
      const ok = Array.from(yearSel.options).some((o) => o.value === keepYear);
      yearSel.value = ok ? keepYear : "";
    }
    buildList();
    updateVolumeUI();
    updateLcd();
    if (idleSub) idleSub.textContent = "1990–2000s · 동네·거리 기록 " + VIDEOS.length + "편";
    if (searchBox) searchBox.placeholder = "동네 산책 " + VIDEOS.length + "편 검색 · 동네·날짜·제목";
  }
  function open() {
    if (!dn.open) {
      /* 선택 값을 지키기 위해 지역 목록을 다시 만들지 않는다 */
      if (regSel && !regSel.options.length) buildRegionOptions();
      if (yearSel && !yearSel.options.length) buildYearOptions();
      if (listEl && !listEl.children.length) buildList();
    }
    dn.open = true;
    win.classList.add("open");
    win.classList.remove("minimized", "hidden-win");
    if (taskBtn) { taskBtn.classList.remove("hidden"); taskBtn.classList.add("pressed"); }
    if (window.bringToFront) window.bringToFront(win);
    updateVolumeUI();
    updateLcd();
    requestAnimationFrame(() => { updateProgressUI(); updateVolumeUI(); });
    if (window.playClickSfx) { try { window.playClickSfx(true); } catch {} }
  }
  function minimize() {
    dn.open = false;
    win.classList.remove("open");
    win.classList.add("minimized"); /* visibility:hidden — iframe 은 살아 있어 소리가 계속 난다 */
    if (taskBtn) taskBtn.classList.remove("pressed");
  }
  function close() {
    dn.wantPlay = false; dn.pendingPlay = false;
    dn.open = false;
    hideError();
    win.classList.remove("open", "minimized", "dn-has-video", "dn-mode-x2", "dn-mode-full");
    win.classList.add("dn-mode-x1");
    dn.mode = "x1";
    Object.keys(modeBtns).forEach((k) => {
      if (!modeBtns[k]) return;
      modeBtns[k].classList.toggle("on", k === "x1");
      modeBtns[k].setAttribute("aria-pressed", k === "x1" ? "true" : "false");
    });
    if (taskBtn) { taskBtn.classList.add("hidden"); taskBtn.classList.remove("pressed"); }
    if (dn.yt && dn.ytReady) { try { dn.yt.stopVideo(); } catch {} }
    if (dn.timer) { clearInterval(dn.timer); dn.timer = 0; }
    dn.cur = null; dn.curIdx = -1; dn.curTime = 0; dn.dur = 0;
    if (titleEl) titleEl.textContent = "";
    markPlaying();
    setState("idle");
  }
  if (taskBtn) taskBtn.onclick = () => { if (win.classList.contains("open")) minimize(); else open(); };
  if (errNext) errNext.onclick = () => { if (window.playClickSfx) { try { window.playClickSfx(true); } catch {} } stepVideo(1); };
  if (errOpen) errOpen.addEventListener("click", () => { if (window.playClickSfx) { try { window.playClickSfx(true); } catch {} } });
  if ($("dnMinBtn")) $("dnMinBtn").onclick = minimize;
  if ($("dnCloseBtn")) $("dnCloseBtn").onclick = close;
  if ($("dnPlayBtn")) $("dnPlayBtn").onclick = togglePlayPause;
  if ($("dnStopBtn")) $("dnStopBtn").onclick = stopPlayback;
  if ($("dnPrevBtn")) $("dnPrevBtn").onclick = () => stepVideo(-1);
  if ($("dnNextBtn")) $("dnNextBtn").onclick = () => stepVideo(1);

  window.addEventListener("resize", () => { updateProgressUI(); updateVolumeUI(); });
  document.addEventListener("visibilitychange", () => {
    /* 탭으로 돌아오면 재생 의도가 있는데 멈춰 있을 때 이어 재생 */
    if (!document.hidden && dn.open && dn.wantPlay && dn.state === "paused" && dn.yt && dn.ytReady) {
      try { dn.yt.playVideo(); } catch {}
    }
  });

  renderAll();
  setListOpen(true);
  setMode("x1");

  if (window.makeWin98Draggable) {
    try { window.makeWin98Draggable(win, $("dnTopBar")); } catch {}
  }

  window.Dongnae = {
    open, minimize, close, setMode, setListOpen,
    isPlaying: () => dn.state === "playing",
    isActive: () => dn.state === "playing" || dn.state === "loading",
    isMounted: () => !!(dn.yt && dn.ytReady && document.querySelector("#dnYtHost iframe")),
    videos: VIDEOS,
    selectIndex: (i) => selectVideo(Number(i) || 0, true),
    stop: stopPlayback,
    filter: (opts) => {
      if (!opts) return filterState();
      if ("region" in opts && regSel) { regSel.value = opts.region; buildYearOptions(); }
      if ("year" in opts && yearSel) { yearSel.value = opts.year; if (yearSel.value !== opts.year) yearSel.value = ""; }
      if ("q" in opts && searchBox) searchBox.value = opts.q;
      buildList(); syncFilterStyles();
      return dn.visible.length;
    },
    debug: () => ({
      open: dn.open, state: dn.state, lcd: (lcdState ? lcdState.textContent : "") + " " + (lcdTime ? lcdTime.textContent : ""),
      title: titleEl ? titleEl.textContent : "",
      idx: dn.curIdx, vid: dn.cur ? dn.cur.v : "",
      mode: dn.mode, listOpen: dn.listOpen, listClosedClass: win.classList.contains("dn-list-closed"),
      hasVideoClass: win.classList.contains("dn-has-video"),
      minimized: win.classList.contains("minimized"),
      iframe: (() => { const f = document.querySelector("#dnYtHost iframe"); return f ? f.src : ""; })(),
      ytReady: dn.ytReady, ytState: (() => { try { return dn.yt && dn.ytReady ? dn.yt.getPlayerState() : null; } catch { return null; } })(),
      visible: dn.visible.length, total: VIDEOS.length, vol: dn.vol, muted: dn.muted,
      err: errEl ? !errEl.hidden : false,
      region: regSel ? regSel.value : "", year: yearSel ? yearSel.value : ""
    }),
  };
})();
