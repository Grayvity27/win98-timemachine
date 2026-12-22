/* ===== 🏹 활쏘기 (양궁) — Win98 retro finger-drag archery =====
   화면을 꾹 누르면 활시위를 당기며 힘이 차오르고, 손가락으로 끌어 조준선(+)을 과녁 위로 가져갑니다.
   시위가 팽팽해질수록 손이 떨리고 바람이 밀어 조준선을 흔들어요 — 손가락으로 맞서 잡고,
   과녁 한가운데일 때 손을 떼면 화살이 날아가 꽂힙니다.
   - 10발 · 10링 과녁(X10/10~1점) · 바람(방향·세기) · 최고 기록(localStorage) */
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
  /* ---- tuning: 묵직한 활시위 손맛 (v3.11) ---- */
  const DRAW_TIME = 1.35;   /* 최대 장력까지 당기는 시간(초) — 기존 1.05 */
  const HOLD_LIMIT = 4.5;   /* 최대 장력 유지 한도(초), 넘으면 자동 발사 — 기존 3.4 */
  const STRAIN_RATE = 0.45; /* 최대 장력 이후 버틸수록 떨림이 커지는 속도 — 기존 0.85 */
  const STRAIN_MAX = 1.25;  /* 버팀으로 커지는 최대 배율(기존과 동일) */
  const STRAIN_RED = 1.6;   /* 조준링이 빨갛게 달아오르는 버팀 시간(초) — 기존 0.9 */
  const AIM_TAU = 0.065;    /* 손가락 끌기 추적 시정수(초) — 클수록 묵직하게 따라옴 */
  const WIND_CURVE = 1.5;   /* 바람 밀림이 차오르는 곡선 — 클수록 천천히 밀림 */
  /* 시위 장력에 따른 느린 손 떨림 파형 [가중치, 각속도(rad/s), 위상] — 기존 3.1/5.7/9.1 · 2.6/6.6/10.3의 약 41~43% 속도 */
  const SWAY_X = [[1.10, 1.32, 0.5], [0.55, 2.38, 1.9], [0.28, 3.72, 0.2]];
  const SWAY_Y = [[1.00, 1.12, 1.2], [0.50, 2.78, 0.4], [0.26, 4.28, 1.4]];

  const A = {
    open: false, running: false, raf: 0,
    w: 0, h: 0, dpr: 1,
    cx: 0, cy: 0, R: 70,
    t0: performance.now() / 1000,
    phase: "idle", /* idle | aim | flight | wait | done */
    drawing: false, drawStart: 0, power: 0,
    aim: { x: 0, y: 0 }, aimTarget: { x: 0, y: 0 }, drag: null, pointerId: null, needAimReset: true, lastNow: 0,
    wind: 0,
    arrowsLeft: TOTAL_ARROWS, score: 0, best: 0, bestBefore: 0,
    holes: [], popups: [], flight: null,
    timers: [], shotLog: []
  };

  function later(fn, ms) {
    const t = setTimeout(() => { A.timers = A.timers.filter((x) => x !== t); fn(); }, ms);
    A.timers.push(t);
    return t;
  }
  function clearLater() { A.timers.forEach((t) => clearTimeout(t)); A.timers = []; }

  /* ---------- layout ---------- */
  function horizonY() { return A.h * 0.665; }
  function layout() {
    A.R = Math.min(A.w * 0.245, A.h * 0.155, 86);
    A.R = Math.max(48, A.R);
    A.cx = A.w * 0.5;
    /* 과녁을 하늘 높이 띄우지 않고 잔디·지평선 위에 자연스럽게 세운다 */
    A.cy = Math.max(A.R + 36, horizonY() - A.R * 0.78);
  }
  function resize() {
    if (!A.open) return;
    const r = stage.getBoundingClientRect();
    if (r.width < 10 || r.height < 10) return;
    A.w = Math.round(r.width);
    A.h = Math.round(r.height);
    A.dpr = Math.min(2.5, window.devicePixelRatio || 1);
    canvas.width = Math.round(A.w * A.dpr);
    canvas.height = Math.round(A.h * A.dpr);
    ctx.setTransform(A.dpr, 0, 0, A.dpr, 0, 0);
    layout();
    if (A.needAimReset) { A.needAimReset = false; resetAim(); }
    else clampAim();
  }

  /* ---------- helpers ---------- */
  function loadBest() {
    try { const v = parseInt(localStorage.getItem(BEST_KEY) || "0", 10); A.best = Number.isFinite(v) ? v : 0; } catch { A.best = 0; }
  }
  function saveBest() { try { localStorage.setItem(BEST_KEY, String(A.best)); } catch {} }

  /* ---------- aiming: finger-drag reticle + tension sway / wind push ---------- */
  function resetAim() {
    /* 매 화살마다 과녁 한가운데에서 비켜난 자리(아래쪽 좌/우)에서 조준선이 시작된다 */
    const R = A.R;
    const side = Math.random() < 0.5 ? -1 : 1;
    const ax = side * R * (0.78 + Math.random() * 0.30);
    const ay = R * (0.72 + Math.random() * 0.34);
    A.aim.x = A.aimTarget.x = ax;
    A.aim.y = A.aimTarget.y = ay;
    A.drag = null;
    A.pointerId = null;
    clampAim();
  }
  function clampPoint(p) {
    const lim = A.R * 1.62;
    p.x = Math.max(-lim, Math.min(lim, p.x));
    p.y = Math.max(-lim, Math.min(lim, p.y));
    /* 화면 밖으로는 나가지 않게 */
    p.x = Math.max(-(A.cx - 26), Math.min(A.w - 26 - A.cx, p.x));
    p.y = Math.max(-(A.cy - 26), Math.min(A.h - 40 - A.cy, p.y));
  }
  function clampAim() { clampPoint(A.aimTarget); clampPoint(A.aim); }
  /* 시위 장력(power)에 따른 느린 손 떨림 + 바람 밀림 */
  function swayAt(now, power) {
    if (!(power > 0)) return { x: 0, y: 0 };
    const t = now - A.t0;
    const over = A.drawing ? Math.max(0, now - A.drawStart - DRAW_TIME) : 0; /* 최대 장력 이후 버틴 시간 */
    const strain = 1 + Math.min(STRAIN_MAX, over * STRAIN_RATE);
    const amp = A.R * (0.012 + power * 0.074) * strain;
    let x = 0, y = 0;
    for (const [w, wf, ph] of SWAY_X) x += w * Math.sin(t * wf + ph);
    for (const [w, wf, ph] of SWAY_Y) y += w * Math.sin(t * wf + ph);
    x *= amp; y *= amp;
    /* 바람은 서서히 차오르도록 곡선을 완만하게 — 중간 장력에서 밀림이 급해지지 않는다 */
    const wx = A.wind * A.R * 0.17 * (0.32 + 0.68 * Math.pow(power, WIND_CURVE));
    return { x: x + wx, y };
  }
  function reticlePos(now, powerOverride) {
    const power = powerOverride !== undefined ? powerOverride : (A.drawing ? A.power : 0);
    const sw = swayAt(now, power);
    return { x: A.cx + A.aim.x + sw.x, y: A.cy + A.aim.y + sw.y };
  }

  function bowGeo(draw) {
    const bx = A.w / 2;
    const baseY = A.h - 10;
    const topY = baseY - Math.min(A.h * 0.40, 220);
    const midY = (topY + baseY) / 2;
    const bulge = 30 + draw * 26;
    const nockX = bx + 6;
    const nockY = midY + draw * Math.min(72, A.h * 0.12);
    return {
      bx, baseY, topY, midY, bulge, nockX, nockY,
      top: { x: bx, y: topY }, bottom: { x: bx, y: baseY },
      ctrlX: bx + bulge * 2
    };
  }

  /* ---------- game control ---------- */
  function newWind() {
    let w = (Math.random() * 1.7 - 0.85);
    if (Math.abs(w) < 0.12) w = (w < 0 ? -1 : 1) * (0.18 + Math.random() * 0.2);
    A.wind = w;
  }
  function newGame() {
    clearLater();
    A.arrowsLeft = TOTAL_ARROWS;
    A.score = 0;
    A.holes = [];
    A.popups = [];
    A.flight = null;
    A.drawing = false;
    A.power = 0;
    A.shotLog = [];
    A.bestBefore = A.best;
    A.needAimReset = true;
    resetAim();
    newWind();
    A.phase = "aim";
    hideSheet();
    updateHud();
    updatePowerUI();
    setStatus("꾹 누른 채 손가락으로 끌어 조준선을 과녁에 — 힘이 찬 순간 놓으세요!");
  }
  function hideSheet() { const s = $("archSheet"); if (s) s.classList.remove("open"); }
  function showSheet(html) {
    const s = $("archSheet"), box = $("archSheetBox");
    if (!s || !box) return;
    box.innerHTML = html;
    s.classList.add("open");
  }
  function setStatus(t) { const el = $("archStatus"); if (el) el.textContent = t; }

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
  function updatePowerUI() {
    const fill = $("archPowerFill");
    if (!fill) return;
    fill.style.width = Math.round((A.drawing ? A.power : 0) * 100) + "%";
    fill.classList.toggle("full", A.drawing && A.power >= 0.999);
    fill.classList.toggle("low", A.drawing && A.power < 0.5);
  }

  /* ---------- input ---------- */
  function onDown(e) {
    if (A.phase !== "aim" || A.drawing || window.__win98Pinching) return;
    e.preventDefault();
    A.drawing = true;
    A.drawStart = performance.now() / 1000;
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
    const r = canvas.getBoundingClientRect();
    const k = A.w / Math.max(1, r.width);
    /* 목표 지점만 옮기고, 실제 조준선은 update()에서 부드럽게 따라가 무게감을 준다 */
    A.aimTarget.x = A.drag.ax0 + (e.clientX - A.drag.sx) * k;
    A.aimTarget.y = A.drag.ay0 + (e.clientY - A.drag.sy) * k;
    clampAim();
  }
  function cancelDraw() {
    if (!A.drawing) return;
    A.drawing = false;
    A.power = 0;
    A.drag = null;
    A.pointerId = null;
    updatePowerUI();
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
    const now = performance.now() / 1000;
    const power = Math.max(0, Math.min(1, (now - A.drawStart) / DRAW_TIME));
    const ret = reticlePos(now, power);
    const geo = bowGeo(power);
    let ix = ret.x, iy = ret.y, score = 0, label = "", frac = 99, short = false;
    if (power < 0.5) {
      short = true;
      ix = A.cx + (ret.x - A.cx) * 0.5;
      iy = A.cy + A.R + Math.min(70, A.h * 0.1);
      score = 0; label = "힘이 부족!";
    } else {
      frac = Math.hypot(ix - A.cx, iy - A.cy) / A.R;
      if (frac <= 0.05) { score = 10; label = "X10!"; }
      else if (frac <= 0.10) { score = 10; label = "10점!"; }
      else if (frac <= 1) { score = 11 - Math.ceil(frac * 10); label = score + "점"; }
      else { score = 0; label = "빗나감!"; }
    }
    A.flight = {
      x0: geo.nockX + (A.cx - geo.nockX) * 0.12,
      y0: geo.nockY - 70,
      x1: ix, y1: iy,
      t0: now, dur: 0.42,
      score, label, frac, short,
      hole: (!short && frac <= 1) ? { x: ix, y: iy, score, label, fresh: now } : null
    };
    A.phase = "flight";
    A.power = 0;
    updatePowerUI();
    setStatus(label === "X10!" ? "🏹 완벽한 한가운데!" : label === "힘이 부족!" ? "힘이 부족했습니다 — 더 오래 당겨 보세요!" : "화살이 날아갑니다...");
  }
  function land() {
    const f = A.flight;
    if (!f) return;
    A.flight = null;
    const now = performance.now() / 1000;
    if (f.hole) {
      A.holes.push(f.hole);
    }
    A.shotLog.push(f.label);
    A.score += f.score;
    A.arrowsLeft = Math.max(0, A.arrowsLeft - 1);
    const col = f.score >= 10 ? "#ffe066" : f.score >= 7 ? "#ffd0d0" : f.score > 0 ? "#fff" : "#ff9e80";
    A.popups.push({ text: f.label, x: Math.min(A.w - 34, Math.max(34, f.x1)), y: Math.max(14, f.y1 - 12), t0: now, color: col });
    updateHud();
    if (A.arrowsLeft > 0) {
      A.phase = "wait";
      later(() => { if (A.phase !== "wait") return; nextArrow(); }, 780);
    } else {
      A.phase = "done";
      later(showResult, 950);
    }
  }
  function nextArrow() {
    newWind();
    A.phase = "aim";
    A.drawing = false;
    A.power = 0;
    A.needAimReset = true;
    resetAim();
    updateHud();
    updatePowerUI();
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

  /* ---------- drawing ---------- */
  function drawBackground() {
    const w = A.w, h = A.h, horizon = horizonY();
    const g = ctx.createLinearGradient(0, 0, 0, horizon);
    g.addColorStop(0, "#141e4a");
    g.addColorStop(0.45, "#4a3a7a");
    g.addColorStop(0.78, "#d8665a");
    g.addColorStop(1, "#ffbe68");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, horizon + 1);

    /* sun */
    ctx.fillStyle = "rgba(255,224,138,.92)";
    ctx.beginPath(); ctx.arc(w * 0.80, horizon - h * 0.075, Math.min(28, w * 0.075), 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(255,224,138,.35)"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(w * 0.80, horizon - h * 0.075, Math.min(36, w * 0.1), 0, Math.PI * 2); ctx.stroke();

    /* clouds pixel-ish bands */
    ctx.fillStyle = "rgba(255,200,170,.24)";
    for (const [fx, fy, fw] of [[0.10, 0.12, 0.22], [0.58, 0.08, 0.18], [0.30, 0.20, 0.16]]) {
      ctx.fillRect(w * fx, h * fy, w * fw, 5);
      ctx.fillRect(w * (fx + 0.03), h * fy - 4, w * (fw * 0.55), 4);
    }

    /* far mountains */
    ctx.fillStyle = "#2b2f5e";
    ctx.beginPath();
    ctx.moveTo(0, horizon);
    ctx.lineTo(0, horizon - h * 0.09);
    ctx.lineTo(w * 0.16, horizon - h * 0.16);
    ctx.lineTo(w * 0.30, horizon - h * 0.08);
    ctx.lineTo(w * 0.46, horizon - h * 0.18);
    ctx.lineTo(w * 0.63, horizon - h * 0.07);
    ctx.lineTo(w * 0.78, horizon - h * 0.14);
    ctx.lineTo(w * 0.92, horizon - h * 0.05);
    ctx.lineTo(w, horizon - h * 0.09);
    ctx.lineTo(w, horizon);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#1e3a38";
    ctx.beginPath();
    ctx.moveTo(0, horizon);
    ctx.lineTo(0, horizon - h * 0.035);
    ctx.lineTo(w * 0.25, horizon - h * 0.07);
    ctx.lineTo(w * 0.5, horizon - h * 0.025);
    ctx.lineTo(w * 0.75, horizon - h * 0.06);
    ctx.lineTo(w, horizon - h * 0.02);
    ctx.lineTo(w, horizon);
    ctx.closePath(); ctx.fill();

    /* ground (archery field with perspective stripes) */
    const gg = ctx.createLinearGradient(0, horizon, 0, h);
    gg.addColorStop(0, "#257a41");
    gg.addColorStop(1, "#0d3f22");
    ctx.fillStyle = gg;
    ctx.fillRect(0, horizon, w, h - horizon);
    ctx.strokeStyle = "rgba(255,255,255,.16)";
    ctx.lineWidth = 1;
    const vx = w / 2, vy = horizon - 30;
    for (let i = -5; i <= 5; i++) {
      ctx.beginPath();
      ctx.moveTo(vx + i * (w * 0.055), horizon);
      ctx.lineTo(vx + i * (w * 0.30), h);
      ctx.stroke();
    }
    /* distance lines */
    for (const f of [0.16, 0.34, 0.58, 0.84]) {
      const y = horizon + (h - horizon) * f;
      ctx.strokeStyle = "rgba(255,255,255,.10)";
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }
    /* target lane markers on the grass right under the target */
    ctx.fillStyle = "rgba(255,255,255,.5)";
    ctx.fillRect(A.cx - A.R * 1.15, Math.min(h - 6, horizon + 4), A.R * 2.3, 2);
  }

  function ringColor(score) {
    if (score >= 9) return { fill: "#ffd400", text: "#3a2c00" };
    if (score >= 7) return { fill: "#e03131", text: "#fff" };
    if (score >= 5) return { fill: "#2f6fd6", text: "#fff" };
    if (score >= 3) return { fill: "#1c1c22", text: "#fff" };
    return { fill: "#f5f2e8", text: "#222" };
  }

  function drawTarget(now) {
    const { cx, cy, R } = A;
    /* ground shadow */
    ctx.fillStyle = "rgba(0,0,0,.35)";
    ctx.beginPath(); ctx.ellipse(cx + 6, cy + R + 30, R * 0.95, 11, 0, 0, Math.PI * 2); ctx.fill();
    /* stand legs */
    ctx.strokeStyle = "#4a2c12"; ctx.lineWidth = 6; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cx - R * 0.5, cy + R * 0.75); ctx.lineTo(cx - R * 0.78, cy + R + 24);
    ctx.moveTo(cx + R * 0.5, cy + R * 0.75); ctx.lineTo(cx + R * 0.78, cy + R + 24);
    ctx.stroke();
    /* cross bar on the stand */
    ctx.strokeStyle = "#5a3618"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cx - R * 0.66, cy + R + 10); ctx.lineTo(cx + R * 0.66, cy + R + 10); ctx.stroke();
    /* side depth rim (3D look) */
    ctx.fillStyle = "#3a2a1a";
    ctx.beginPath(); ctx.arc(cx + 5, cy + 2, R + 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#8f7a5a";
    ctx.beginPath(); ctx.arc(cx + 5, cy + 2, R + 1, 0, Math.PI * 2); ctx.fill();
    /* target face: white base + colored ring pairs */
    ctx.fillStyle = "#f5f2e8";
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
    const bands = [[0.8, "#1c1c22"], [0.6, "#2f6fd6"], [0.4, "#e03131"], [0.2, "#ffd400"]];
    for (const [f, col] of bands) {
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(cx, cy, R * f, 0, Math.PI * 2); ctx.fill();
    }
    /* ring lines */
    for (const f of [0.9, 0.8, 0.7, 0.6, 0.5, 0.4, 0.3, 0.2, 0.1]) {
      ctx.strokeStyle = "rgba(0,0,0,.5)"; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(cx, cy, R * f, 0, Math.PI * 2); ctx.stroke();
    }
    /* inner X ring (10 zone) */
    ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(cx, cy, R * 0.05, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "#111"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();

    /* ring numbers */
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.font = `700 ${Math.max(7, Math.min(10, R * 0.115))}px Tahoma, sans-serif`;
    for (let s = 1; s <= 9; s++) {
      const f = (10 - s + 0.5) * 0.1;
      const rc = ringColor(s);
      ctx.fillStyle = rc.text;
      ctx.fillText(String(s), cx, cy - R * f);
    }
    /* holes & stuck arrows */
    for (const hole of A.holes) {
      const age = now - hole.fresh;
      const pop = age < 0.25 ? 1 + (0.25 - age) * 2.5 : 1;
      /* short stuck arrow shaft (toward viewer, down-right) */
      ctx.strokeStyle = "#2a1a0c"; ctx.lineWidth = 3.4 * pop; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(hole.x, hole.y); ctx.lineTo(hole.x - 7 * pop, hole.y + 20 * pop); ctx.stroke();
      ctx.strokeStyle = "#d9a65c"; ctx.lineWidth = 1.8 * pop;
      ctx.beginPath(); ctx.moveTo(hole.x, hole.y); ctx.lineTo(hole.x - 7 * pop, hole.y + 20 * pop); ctx.stroke();
      /* fletching */
      ctx.fillStyle = hole.score >= 10 ? "#ffd400" : hole.score > 0 ? "#e53935" : "#999";
      ctx.beginPath();
      ctx.moveTo(hole.x - 6 * pop, hole.y + 16 * pop);
      ctx.lineTo(hole.x - 12 * pop, hole.y + 21 * pop);
      ctx.lineTo(hole.x - 8 * pop, hole.y + 24 * pop);
      ctx.closePath(); ctx.fill();
      /* hole */
      ctx.fillStyle = "#141010";
      ctx.beginPath(); ctx.arc(hole.x, hole.y, 3.4 * pop, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,.7)"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(hole.x, hole.y, 4.6 * pop, 0, Math.PI * 2); ctx.stroke();
    }
  }

  function drawBow(now) {
    const draw = A.phase === "flight" ? 0 : (A.drawing ? easeOutCubic(A.power) : 0);
    const g = bowGeo(draw);
    /* limbs: quadratic curve bowing right */
    const top = g.top, bot = g.bottom, midY = g.midY;
    const ctrlX = g.ctrlX;
    const path = () => {
      ctx.beginPath();
      ctx.moveTo(top.x, top.y);
      ctx.quadraticCurveTo(ctrlX, midY + (g.nockY - midY) * 0.3, bot.x, bot.y);
    };
    ctx.lineCap = "round";
    /* dark outline */
    ctx.strokeStyle = "#2e1808"; ctx.lineWidth = 10;
    path(); ctx.stroke();
    /* wood limb */
    const lg = ctx.createLinearGradient(g.bx, 0, ctrlX, 0);
    lg.addColorStop(0, "#8a4a16"); lg.addColorStop(0.55, "#d9913a"); lg.addColorStop(1, "#7a3f12");
    ctx.strokeStyle = lg; ctx.lineWidth = 6.5;
    path(); ctx.stroke();
    /* highlight */
    ctx.strokeStyle = "rgba(255,220,150,.55)"; ctx.lineWidth = 1.6;
    path(); ctx.stroke();
    /* limb tips */
    ctx.fillStyle = "#3a1c08";
    ctx.fillRect(top.x - 4, top.y - 5, 8, 8);
    ctx.fillRect(bot.x - 4, bot.y - 3, 8, 8);

    /* string: tip → nock → tip */
    ctx.strokeStyle = "#f0f0f0"; ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(top.x + 1, top.y + 2);
    ctx.lineTo(g.nockX, g.nockY);
    ctx.lineTo(bot.x + 1, bot.y - 2);
    ctx.stroke();
    ctx.strokeStyle = "rgba(0,0,0,.35)"; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(top.x + 1, top.y + 2); ctx.lineTo(g.nockX, g.nockY); ctx.lineTo(bot.x + 1, bot.y - 2); ctx.stroke();
    ctx.strokeStyle = "#f4f4f4"; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(top.x + 1, top.y + 2); ctx.lineTo(g.nockX, g.nockY); ctx.lineTo(bot.x + 1, bot.y - 2); ctx.stroke();

    /* arrow while aiming (nocked) — points toward the reticle */
    if (A.phase === "aim" || A.phase === "idle") {
      const rp = reticlePos(now);
      const dx = rp.x - g.nockX, dy = rp.y - g.nockY;
      const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len, uy = dy / len;
      const ax = g.nockX + ux * 8, ay = g.nockY + uy * 8;
      const alen = Math.min(130, Math.max(84, A.h * 0.17));
      const tx = ax + ux * alen, ty = ay + uy * alen;
      ctx.lineCap = "round";
      ctx.strokeStyle = "#2a1a0c"; ctx.lineWidth = 4.4;
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(tx, ty); ctx.stroke();
      ctx.strokeStyle = "#d9a65c"; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(tx, ty); ctx.stroke();
      /* arrowhead */
      ctx.fillStyle = "#dfe5ee";
      ctx.beginPath();
      ctx.moveTo(tx + ux * 7, ty + uy * 7);
      ctx.lineTo(tx - uy * 4, ty + ux * 4);
      ctx.lineTo(tx + uy * 4, ty - ux * 4);
      ctx.closePath(); ctx.fill();
      /* fletching */
      const fx = ax + ux * 14, fy = ay + uy * 14;
      ctx.fillStyle = "#e53935";
      ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx - uy * 6 + ux * 2, fy + ux * 6 + uy * 2); ctx.lineTo(fx + ux * 12, fy + uy * 12); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#f5f5f5";
      ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + uy * 6 + ux * 2, fy - ux * 6 + uy * 2); ctx.lineTo(fx + ux * 12, fy + uy * 12); ctx.closePath(); ctx.fill();
    }
    /* bow hand hint when idle/aim & not drawing */
    if ((A.phase === "aim" || A.phase === "idle") && !A.drawing) {
      const pulse = 0.6 + 0.3 * Math.sin(now * 3.2);
      const ty = Math.min(A.h - 46, A.cy + A.R + 54);
      ctx.save();
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.font = "700 11px Tahoma, 'Malgun Gothic', sans-serif";
      ctx.lineWidth = 3; ctx.strokeStyle = "rgba(20,12,4,.75)";
      ctx.strokeText("꾹 눌러 끌어 조준 · 놓으면 발사", A.w / 2, ty);
      ctx.fillStyle = `rgba(255,240,200,${pulse.toFixed(2)})`;
      ctx.fillText("꾹 눌러 끌어 조준 · 놓으면 발사", A.w / 2, ty);
      ctx.restore();
    }
  }
  function easeOutCubic(x) { return 1 - Math.pow(1 - x, 3); }

  function drawReticle(now) {
    if (A.phase !== "aim" && A.phase !== "idle") return;
    const tension = A.drawing ? A.power : 0;
    const ret = reticlePos(now);
    const dist = Math.hypot(ret.x - A.cx, ret.y - A.cy) / A.R;
    const hot = dist <= 0.10;
    ctx.save();
    ctx.lineCap = "round";
    /* glow when on bullseye */
    if (hot) {
      ctx.strokeStyle = A.drawing ? "rgba(255,230,80,.55)" : "rgba(255,255,255,.28)"; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(ret.x, ret.y, 17, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.strokeStyle = "#1a1414"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(ret.x, ret.y, 14, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = hot ? "#ffe066" : "#ffffff"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(ret.x, ret.y, 14, 0, Math.PI * 2); ctx.stroke();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      ctx.strokeStyle = "#1a1414"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(ret.x + dx * 8, ret.y + dy * 8); ctx.lineTo(ret.x + dx * 22, ret.y + dy * 22); ctx.stroke();
      ctx.strokeStyle = hot ? "#ffe066" : "#ffffff"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(ret.x + dx * 8, ret.y + dy * 8); ctx.lineTo(ret.x + dx * 22, ret.y + dy * 22); ctx.stroke();
    }
    ctx.fillStyle = hot ? "#ff3b30" : "#ffffff";
    ctx.beginPath(); ctx.arc(ret.x, ret.y, 2.6, 0, Math.PI * 2); ctx.fill();
    /* while drawing: tension ring (turns orange→green as power fills, flushes red when straining) */
    if (A.drawing) {
      const over = Math.max(0, now - A.drawStart - DRAW_TIME);
      ctx.strokeStyle = over > STRAIN_RED ? "rgba(255,110,90,.9)" : A.power >= 0.999 ? "rgba(120,255,140,.85)" : "rgba(255,255,255,.60)";
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(ret.x, ret.y, 22, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, A.power)); ctx.stroke();
    }
    /* gentle pulsing ring before drawing: tells the player the reticle is draggable */
    if (!A.drawing && A.phase === "aim") {
      const p = (now * 1.25) % 1;
      ctx.strokeStyle = `rgba(255,255,255,${(0.5 * (1 - p)).toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(ret.x, ret.y, 22 + p * 16, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }

  function drawFlight(now) {
    const f = A.flight;
    if (!f) return;
    const t = Math.min(1, (now - f.t0) / f.dur);
    const e = t * t * (3 - 2 * t);
    const cxp = (f.x0 + f.x1) / 2 + (f.x1 - f.x0) * 0.12;
    const cyp = Math.min(f.y0, f.y1) - Math.max(46, A.h * 0.10);
    const x = (1 - e) * (1 - e) * f.x0 + 2 * (1 - e) * e * cxp + e * e * f.x1;
    const y = (1 - e) * (1 - e) * f.y0 + 2 * (1 - e) * e * cyp + e * e * f.y1;
    const x2 = (1 - Math.min(1, e + 0.04)) * (1 - Math.min(1, e + 0.04)) * f.x0 + 2 * (1 - Math.min(1, e + 0.04)) * Math.min(1, e + 0.04) * cxp + Math.pow(Math.min(1, e + 0.04), 2) * f.x1;
    const y2 = (1 - Math.min(1, e + 0.04)) * (1 - Math.min(1, e + 0.04)) * f.y0 + 2 * (1 - Math.min(1, e + 0.04)) * Math.min(1, e + 0.04) * cyp + Math.pow(Math.min(1, e + 0.04), 2) * f.y1;
    const ang = Math.atan2(y - y2, x - x2);
    const scale = 1 - e * 0.55;
    ctx.save();
    ctx.translate(x, y); ctx.rotate(ang);
    /* shaft */
    ctx.strokeStyle = "#2a1a0c"; ctx.lineWidth = 4.4 * scale; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(64 * scale, 0); ctx.stroke();
    ctx.strokeStyle = "#e0b064"; ctx.lineWidth = 2.2 * scale;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(64 * scale, 0); ctx.stroke();
    /* head */
    ctx.fillStyle = "#e8edf5";
    ctx.beginPath(); ctx.moveTo(74 * scale, 0); ctx.lineTo(58 * scale, -5 * scale); ctx.lineTo(58 * scale, 5 * scale); ctx.closePath(); ctx.fill();
    /* fletching */
    ctx.fillStyle = "#e53935"; ctx.beginPath(); ctx.moveTo(4 * scale, 0); ctx.lineTo(16 * scale, -7 * scale); ctx.lineTo(18 * scale, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.moveTo(4 * scale, 0); ctx.lineTo(16 * scale, 7 * scale); ctx.lineTo(18 * scale, 0); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function drawPopups(now) {
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    for (let i = A.popups.length - 1; i >= 0; i--) {
      const p = A.popups[i];
      const age = now - p.t0;
      if (age > 1.35) { A.popups.splice(i, 1); continue; }
      const a = Math.max(0, 1 - age / 1.35);
      const y = p.y - age * 30;
      const scale = age < 0.14 ? 0.6 + (age / 0.14) * 0.55 : 1.0;
      ctx.save();
      ctx.globalAlpha = Math.min(1, a * 1.8);
      ctx.font = `900 ${Math.round(19 * scale)}px Tahoma, "Malgun Gothic", sans-serif`;
      ctx.lineWidth = 4; ctx.strokeStyle = "rgba(0,0,0,.85)";
      ctx.strokeText(p.text, p.x, y);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, p.x, y);
      ctx.restore();
    }
  }

  function draw(now) {
    ctx.clearRect(0, 0, A.w, A.h);
    drawBackground();
    drawTarget(now);
    drawFlight(now);
    drawBow(now);
    drawReticle(now);
    drawPopups(now);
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
      updatePowerUI();
      if (held > HOLD_LIMIT) release(); /* too long: hand slips → auto release */
    }
    if (A.flight && now - A.flight.t0 >= A.flight.dur) land();
  }

  function loop(ts) {
    if (!A.running) return;
    const now = ts / 1000;
    /* keep t0 aligned with rAF clock (performance.now) */
    update(now);
    draw(now);
    A.raf = requestAnimationFrame(loop);
  }
  function startLoop() { if (A.running) return; A.running = true; A.lastNow = 0; A.raf = requestAnimationFrame(loop); }
  function stopLoop() { A.running = false; cancelAnimationFrame(A.raf); A.raf = 0; }

  /* ---------- events ---------- */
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

  /* ---------- public API ---------- */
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
      if (A.drawing) { A.drawing = false; A.power = 0; updatePowerUI(); }
      stopLoop();
    },
    close() {
      win.classList.remove("open");
      taskBtn.classList.add("hidden");
      taskBtn.classList.remove("pressed");
      A.open = false;
      if (A.drawing) { A.drawing = false; A.power = 0; updatePowerUI(); }
      stopLoop();
    },
    reset() {
      clearLater();
      Api.close();
      hideSheet();
      A.phase = "idle";
      A.arrowsLeft = TOTAL_ARROWS;
      A.score = 0;
      A.holes = [];
      A.popups = [];
      A.flight = null;
      A.shotLog = [];
      A.drawing = false;
      A.power = 0;
      A.wind = 0;
      A.needAimReset = true;
      loadBest();
      updateHud();
      updatePowerUI();
      setStatus("🏹 활쏘기 — 꾹 눌러 끌어 조준하고, 과녁 한가운데일 때 놓으세요");
    }
  };
  window.Archery = Api;
  window.Archery._state = () => A;
  window.Archery._reticle = (now, powerOverride) => reticlePos(now === undefined ? performance.now() / 1000 : now, powerOverride);
  window.Archery._target = () => ({ cx: A.cx, cy: A.cy, R: A.R, w: A.w, h: A.h, horizon: horizonY() });
  if (window.makeWin98Draggable) window.makeWin98Draggable(win, win.querySelector(".title-bar"));
  loadBest();
  updateHud();
})();
