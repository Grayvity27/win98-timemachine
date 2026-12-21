/* ===== 🌙 절전 모드 — Windows 98 스크린세이버 (별빛 · 3D 파이프 · 통통 튀는 윈98 로고) =====
   시작 메뉴 > 절전 모드: 열려 있던 창과 작업은 그대로 두고 전체 화면 스크린세이버를 보여 줍니다.
   화면 아무 곳이나 탭/클릭/키 입력하면 즉시 깨어나 원래 화면으로 돌아갑니다.
   3가지 클래식 세이버가 11초마다 부드럽게 자동 전환됩니다. */
(function initWin98Saver() {
  "use strict";
  const overlay = document.getElementById("saverOverlay");
  const canvas = document.getElementById("saverCanvas");
  const labelEl = document.getElementById("saverLabel");
  if (!overlay || !canvas) return;
  const ctx = canvas.getContext("2d");

  const MODES = [
    { id: "starfield", name: "날아다니는 별빛 (Starfield Simulation)" },
    { id: "pipes", name: "3D 파이프 (3D Pipes)" },
    { id: "logo", name: "통통 튀는 윈98 로고 (Flying Windows)" }
  ];
  const MODE_MS = 11000;
  const DPR = Math.min(2, window.devicePixelRatio || 1);

  let active = false;
  let rafId = 0;
  let lastT = 0;
  let modeIndex = 0;
  let modeStart = 0;
  let W = 0, H = 0;
  let labelTimer = 0;
  let wakeGuardUntil = 0;

  /* ---------- canvas sizing ---------- */
  function resize() {
    W = window.innerWidth || document.documentElement.clientWidth || 390;
    H = window.innerHeight || document.documentElement.clientHeight || 844;
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }

  /* ================= 1) 날아다니는 별빛 (Starfield Simulation) ================= */
  const stars = [];
  function resetStar(s, fresh) {
    /* z=1 평면의 화면 좌표를 무작위로 골라 모든 별이 화면 가득 퍼지게 */
    s.sx = (Math.random() * 2 - 1) * W * 0.62;
    s.sy = (Math.random() * 2 - 1) * H * 0.62;
    s.z = fresh ? 0.05 + Math.random() * 0.93 : 0.92 + Math.random() * 0.14;
    s.tint = Math.random();
    s.size = 0.8 + Math.random() * 1.3;
  }
  function initStarfield() {
    stars.length = 0;
    for (let i = 0; i < 680; i++) {
      const s = {};
      resetStar(s, true);
      stars.push(s);
    }
  }
  function drawStarfield(dt) {
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, W, H);
    const cx = W / 2, cy = H / 2;
    /* 은은한 중심 빛무리 */
    const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(W, H) * 0.32);
    glow.addColorStop(0, "rgba(50,110,220,0.26)");
    glow.addColorStop(0.45, "rgba(30,60,140,0.10)");
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      const dz = dt * (0.20 + (1 - s.z) * 0.52);
      s.z -= dz;
      if (s.z <= 0.045) { resetStar(s, false); continue; }
      const k2 = 1 / s.z;
      const k1 = 1 / Math.min(1.5, s.z + dz * 3.2);
      const x1 = cx + s.sx * k1, y1 = cy + s.sy * k1;
      const x2 = cx + s.sx * k2, y2 = cy + s.sy * k2;
      if (x2 < -90 || x2 > W + 90 || y2 < -90 || y2 > H + 90) {
        if (s.z < 0.42) resetStar(s, false);
        continue;
      }
      const b = Math.max(0.24, Math.min(1, (1 - s.z) * 1.2 + 0.22));
      const r = 215 + Math.floor(s.tint * 40);
      const g = 228 + Math.floor(s.tint * 24);
      const bl = 255;
      ctx.strokeStyle = "rgba(" + r + "," + g + "," + bl + "," + (0.30 + b * 0.70).toFixed(3) + ")";
      ctx.lineWidth = Math.max(1.0, b * 3.0 * s.size);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      if (b > 0.55) {
        ctx.fillStyle = "rgba(255,255,255," + (0.55 + b * 0.42).toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(x2, y2, Math.max(0.9, b * 1.9 * s.size), 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  /* ================= 2) 3D 파이프 (3D Pipes) ================= */
  const PIPE_COLORS = [
    { base: "#2fbf71", light: "#a7f3c4", dark: "#0f6b3a" },
    { base: "#3b82f6", light: "#bfdbfe", dark: "#1e40af" },
    { base: "#a855f7", light: "#e9d5ff", dark: "#5b21b6" },
    { base: "#ef4444", light: "#fecaca", dark: "#991b1b" },
    { base: "#f59e0b", light: "#fde68a", dark: "#92400e" },
    { base: "#06b6d4", light: "#a5f3fc", dark: "#0e7490" },
    { base: "#ec4899", light: "#fbcfe8", dark: "#9d174d" }
  ];
  const PIPE_DIRS = [
    [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]
  ];
  const pipes = {
    segs: [], pos: { x: 0, y: 0, z: 0 }, dir: [1, 0, 0], color: PIPE_COLORS[0],
    cell: 26, acc: 0, stepMs: 95, bounds: { x: 6, y: 4.5, z: 6 }, turns: []
  };
  function pipeProject(x, y, z, cell) {
    const cos30 = Math.cos(Math.PI / 6), sin30 = 0.5;
    return {
      x: W / 2 + (x - z) * cos30 * cell,
      y: H / 2 + (x + z) * sin30 * cell - y * cell
    };
  }
  function pipeTurn() {
    const d = pipes.dir;
    const opts = [];
    for (const cand of PIPE_DIRS) {
      /* 같은 축 반대 방향(되돌리기) 제외 */
      if (cand[0] === -d[0] && cand[1] === -d[1] && cand[2] === -d[2]) continue;
      if (cand[0] === d[0] && cand[1] === d[1] && cand[2] === d[2]) continue;
      const nx = pipes.pos.x + cand[0], ny = pipes.pos.y + cand[1], nz = pipes.pos.z + cand[2];
      if (Math.abs(nx) > pipes.bounds.x || Math.abs(ny) > pipes.bounds.y || Math.abs(nz) > pipes.bounds.z) continue;
      opts.push(cand);
    }
    if (opts.length) {
      pipes.dir = opts[Math.floor(Math.random() * opts.length)];
      if (Math.random() < 0.30) pipes.color = PIPE_COLORS[Math.floor(Math.random() * PIPE_COLORS.length)];
    } else {
      pipes.dir = [-d[0], -d[1], -d[2]];
    }
  }
  function pipeStep() {
    const d = pipes.dir;
    let nx = pipes.pos.x + d[0], ny = pipes.pos.y + d[1], nz = pipes.pos.z + d[2];
    if (Math.abs(nx) > pipes.bounds.x || Math.abs(ny) > pipes.bounds.y || Math.abs(nz) > pipes.bounds.z) {
      pipeTurn();
      return;
    }
    const from = { x: pipes.pos.x, y: pipes.pos.y, z: pipes.pos.z };
    const to = { x: nx, y: ny, z: nz };
    pipes.segs.push({ from, to, color: pipes.color });
    pipes.pos.x = nx; pipes.pos.y = ny; pipes.pos.z = nz;
    if (Math.random() < 0.26) {
      const before = pipes.dir;
      pipeTurn();
      if (pipes.dir !== before) pipes.turns.push({ x: nx, y: ny, z: nz, color: pipes.color });
    }
    if (pipes.segs.length > 200) initPipes();
  }
  function initPipes() {
    pipes.segs = [];
    pipes.turns = [];
    const cell = Math.max(16, Math.min(W, H) / 18);
    pipes.cell = cell;
    pipes.bounds = {
      x: Math.max(3, Math.floor((W * 0.44) / (cell * 0.87))),
      y: Math.max(2.5, Math.floor((H * 0.40) / cell)),
      z: Math.max(3, Math.floor((W * 0.44) / (cell * 0.87)))
    };
    pipes.pos = { x: 0, y: 0, z: 0 };
    pipes.dir = PIPE_DIRS[Math.floor(Math.random() * PIPE_DIRS.length)];
    pipes.color = PIPE_COLORS[Math.floor(Math.random() * PIPE_COLORS.length)];
    pipes.acc = 0;
    pipes.stepMs = 52;
    for (let i = 0; i < 9; i++) pipeStep();
  }
  function drawPipeSegment(seg, cell) {
    const a = pipeProject(seg.from.x, seg.from.y, seg.from.z, cell);
    const b = pipeProject(seg.to.x, seg.to.y, seg.to.z, cell);
    const wBase = cell * 0.52;
    ctx.lineCap = "round";
    /* dark outline */
    ctx.strokeStyle = seg.color.dark;
    ctx.lineWidth = wBase + Math.max(2, cell * 0.09);
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    /* body */
    ctx.strokeStyle = seg.color.base;
    ctx.lineWidth = wBase;
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    /* cylinder highlight */
    const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    const side = ny > 0 ? 1 : -1;
    const ox = nx * side * cell * 0.13, oy = ny * side * cell * 0.13;
    ctx.strokeStyle = seg.color.light;
    ctx.globalAlpha = 0.75;
    ctx.lineWidth = Math.max(1.5, wBase * 0.24);
    ctx.beginPath(); ctx.moveTo(a.x + ox, a.y + oy); ctx.lineTo(b.x + ox, b.y + oy); ctx.stroke();
    ctx.globalAlpha = 1;
  }
  function drawPipeJoint(p, cell) {
    const q = pipeProject(p.x, p.y, p.z, cell);
    const r = cell * 0.31;
    const g = ctx.createRadialGradient(q.x - r * 0.35, q.y - r * 0.4, r * 0.1, q.x, q.y, r);
    g.addColorStop(0, p.color.light);
    g.addColorStop(0.55, p.color.base);
    g.addColorStop(1, p.color.dark);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(q.x, q.y, r, 0, Math.PI * 2); ctx.fill();
  }
  function drawPipes(dt) {
    const cell = pipes.cell;
    pipes.acc += dt * 1000;
    while (pipes.acc >= pipes.stepMs) { pipes.acc -= pipes.stepMs; pipeStep(); }
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < pipes.segs.length; i++) drawPipeSegment(pipes.segs[i], cell);
    for (let i = 0; i < pipes.turns.length; i++) drawPipeJoint(pipes.turns[i], cell);
    if (pipes.segs.length) {
      const last = pipes.segs[pipes.segs.length - 1];
      drawPipeJoint({ x: last.to.x, y: last.to.y, z: last.to.z, color: last.color }, cell);
    }
  }

  /* ================= 3) 통통 튀는 윈98 로고 (Flying Windows) ================= */
  let logoCanvas = null;
  const logos = [];
  function buildLogoCanvas() {
    const c = document.createElement("canvas");
    c.width = 640; c.height = 260;
    const g = c.getContext("2d");
    /* 4색 물결 깃발 */
    const panes = [
      { x: 18, y: 52, w: 102, h: 92, color: "#f25022", tilt: -10 },
      { x: 126, y: 34, w: 102, h: 92, color: "#7fba00", tilt: -10 },
      { x: 18, y: 150, w: 102, h: 92, color: "#00a4ef", tilt: -10 },
      { x: 126, y: 132, w: 102, h: 92, color: "#ffb900", tilt: -10 }
    ];
    panes.forEach(p => {
      g.save();
      g.shadowColor = "rgba(0,0,0,0.55)";
      g.shadowBlur = 10;
      g.shadowOffsetY = 4;
      g.beginPath();
      g.moveTo(p.x, p.y + p.tilt);
      g.quadraticCurveTo(p.x + p.w * 0.5, p.y - 6, p.x + p.w, p.y + p.tilt * 0.4);
      g.lineTo(p.x + p.w, p.y + p.h + p.tilt * 0.4);
      g.quadraticCurveTo(p.x + p.w * 0.5, p.y + p.h - 6, p.x, p.y + p.h + p.tilt);
      g.closePath();
      const grad = g.createLinearGradient(p.x, p.y - 10, p.x + p.w, p.y + p.h + 10);
      grad.addColorStop(0, p.color);
      grad.addColorStop(1, "rgba(0,0,0,0.28)");
      g.fillStyle = p.color;
      g.fill();
      g.shadowColor = "transparent";
      const gloss = g.createLinearGradient(p.x, p.y, p.x, p.y + p.h * 0.55);
      gloss.addColorStop(0, "rgba(255,255,255,0.45)");
      gloss.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gloss;
      g.fill();
      g.lineWidth = 3;
      g.strokeStyle = "rgba(255,255,255,0.55)";
      g.stroke();
      g.restore();
    });
    /* 텍스트 — Microsoft Windows 98 */
    g.textBaseline = "alphabetic";
    g.textAlign = "left";
    g.font = '700 24px "Arial", "Helvetica", sans-serif';
    g.fillStyle = "#cfe3ff";
    g.shadowColor = "rgba(0,0,0,0.6)";
    g.shadowBlur = 6;
    g.fillText("Microsoft®", 258, 72);
    g.font = '900 76px "Arial Black", "Arial", "Helvetica", sans-serif';
    g.lineJoin = "round";
    g.lineWidth = 10;
    g.strokeStyle = "#0b2a6b";
    g.strokeText("Windows", 254, 152);
    g.shadowColor = "transparent";
    const wg = g.createLinearGradient(0, 88, 0, 156);
    wg.addColorStop(0, "#ffffff");
    wg.addColorStop(0.55, "#dbeafe");
    wg.addColorStop(1, "#93c5fd");
    g.fillStyle = wg;
    g.fillText("Windows", 254, 152);
    g.font = '900 58px "Arial Black", "Arial", "Helvetica", sans-serif';
    g.lineWidth = 8;
    g.strokeStyle = "#5b2b00";
    g.strokeText("98", 552, 152);
    const ng = g.createLinearGradient(0, 96, 0, 156);
    ng.addColorStop(0, "#fff7cc");
    ng.addColorStop(0.5, "#ffc400");
    ng.addColorStop(1, "#f97316");
    g.fillStyle = ng;
    g.fillText("98", 552, 152);
    g.font = '700 18px "Arial", sans-serif';
    g.fillStyle = "rgba(255,255,255,0.75)";
    g.fillText("Windows 98 Screensaver", 258, 196);
    return c;
  }
  function initLogo() {
    if (!logoCanvas) logoCanvas = buildLogoCanvas();
    logos.length = 0;
    const baseW = Math.min(W * 0.62, 520);
    const defs = [
      { w: baseW, x: W * 0.32, y: H * 0.30, vx: 150, vy: 118, rot: -0.12, vr: 0.35 },
      { w: baseW * 0.55, x: W * 0.72, y: H * 0.68, vx: -115, vy: 150, rot: 0.2, vr: -0.55 },
      { w: baseW * 0.38, x: W * 0.5, y: H * 0.5, vx: 95, vy: -130, rot: 0.05, vr: 0.42 }
    ];
    defs.forEach((d, i) => {
      logos.push({ ...d, h: d.w * (260 / 640), squish: 0, t: i * 1.7 });
    });
  }
  function drawLogoMode(dt, t) {
    /* 잔상이 남도록 반투명 검정으로 지움 */
    ctx.fillStyle = "rgba(0,0,0,0.26)";
    ctx.fillRect(0, 0, W, H);
    for (const L of logos) {
      L.t += dt;
      L.x += L.vx * dt;
      L.y += L.vy * dt;
      L.rot += L.vr * dt;
      const halfW = L.w / 2, halfH = L.h / 2;
      const pad = 16;
      if (L.x - halfW < pad) { L.x = pad + halfW; L.vx = Math.abs(L.vx); L.squish = 1; }
      else if (L.x + halfW > W - pad) { L.x = W - pad - halfW; L.vx = -Math.abs(L.vx); L.squish = 1; }
      if (L.y - halfH < pad) { L.y = pad + halfH; L.vy = Math.abs(L.vy); L.squish = 1; }
      else if (L.y + halfH > H - pad) { L.y = H - pad - halfH; L.vy = -Math.abs(L.vy); L.squish = 1; }
      L.squish = Math.max(0, L.squish - dt * 3.2);
      const sq = Math.sin(L.squish * Math.PI * 2) * L.squish * 0.12;
      ctx.save();
      ctx.translate(L.x, L.y);
      ctx.rotate(L.rot + Math.sin(L.t * 1.3) * 0.03);
      ctx.scale(1 + sq, 1 - sq);
      ctx.globalAlpha = 0.96;
      ctx.drawImage(logoCanvas, -halfW, -halfH, L.w, L.h);
      ctx.restore();
    }
    /* 아주 옅은 비네트 */
    const vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.25, W / 2, H / 2, Math.max(W, H) * 0.75);
    vg.addColorStop(0, "rgba(0,0,0,0)");
    vg.addColorStop(1, "rgba(0,0,0,0.35)");
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);
  }

  /* ================= mode switching + loop ================= */
  function showLabel(text) {
    if (!labelEl) return;
    labelEl.textContent = text;
    labelEl.classList.add("show");
    clearTimeout(labelTimer);
    labelTimer = setTimeout(() => labelEl.classList.remove("show"), 3400);
  }
  function beginMode(index) {
    modeIndex = ((index % MODES.length) + MODES.length) % MODES.length;
    modeStart = performance.now();
    const m = MODES[modeIndex];
    if (m.id === "starfield") initStarfield();
    else if (m.id === "pipes") initPipes();
    else if (m.id === "logo") initLogo();
    if (labelEl) labelEl.dataset.mode = m.id;
    showLabel("🌙 " + m.name + " · 화면을 터치하면 깨어납니다");
  }
  function frame(now) {
    if (!active) return;
    const dt = Math.min(0.05, (now - lastT) / 1000 || 0.016);
    lastT = now;
    if (now - modeStart >= MODE_MS) {
      ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H);
      beginMode(modeIndex + 1);
    }
    const m = MODES[modeIndex];
    if (m.id === "starfield") drawStarfield(dt);
    else if (m.id === "pipes") drawPipes(dt);
    else drawLogoMode(dt, now / 1000);
    rafId = requestAnimationFrame(frame);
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
    try { e.preventDefault(); e.stopPropagation(); } catch {}
    wake();
  }
  function onKeyWake(e) {
    if (!active) return;
    if (e.key === "Tab" || e.key === "Shift" || e.key === "Control" || e.key === "Alt" || e.key === "Meta") return;
    try { e.preventDefault(); e.stopPropagation(); } catch {}
    wake();
  }
  function onResize() {
    if (!active) return;
    resize();
    const m = MODES[modeIndex];
    if (m.id === "starfield") initStarfield();
    else if (m.id === "pipes") initPipes();
    else if (m.id === "logo") initLogo();
  }

  function start() {
    if (active) return;
    active = true;
    resize();
    overlay.classList.add("active");
    overlay.setAttribute("aria-hidden", "false");
    document.body.classList.add("saver-active");
    wakeGuardUntil = Date.now() + 250; /* 시작 버튼 탭이 바로 깨우지 않게 */
    overlay.addEventListener("pointerdown", onWake, { capture: true, passive: false });
    overlay.addEventListener("touchstart", onWake, { capture: true, passive: false });
    window.addEventListener("keydown", onKeyWake, true);
    window.addEventListener("resize", onResize);
    beginMode(0);
    lastT = performance.now();
    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(frame);
  }
  function wake() {
    if (!active) return;
    active = false;
    cancelAnimationFrame(rafId);
    rafId = 0;
    clearTimeout(labelTimer);
    overlay.classList.remove("active");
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
    mode: () => (MODES[modeIndex] ? MODES[modeIndex].id : ""),
    modeName: () => (MODES[modeIndex] ? MODES[modeIndex].name : ""),
    nextMode: () => { if (active) { ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H); beginMode(modeIndex + 1); } }
  };
})();
