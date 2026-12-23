/* ===== 🦊 v6.5 레서판다 도우미 (자율 배회 · 16프레임 픽셀 스프라이트 · 목덜미 집기 물리) =====
   - 사용자가 보내 준 4×4 레서판다 스프라이트 시트(public/images/redpanda-sheet.png)를
     작업표시줄 바로 위를 따라 좌우로 뽈뽈 돌아다니며 표정 풍부하게 논다.
   - 프레임(0~15): 0 잠(zzz) · 1 웅크림 · 2 하품 · 3 앉아있기 · 4 눈감기(깜박)
                    5~8 걷기 4프레임 · 9 놀람(!!) · 10 손 흔들기 · 11 신남(양손 만세)
                    12 나비 향해 손 뻗기 · 13 나비 쫓아 점프 · 14 궁금한 듯 위 보기 · 15 졸린 한숨
   - 소리: Wikimedia Commons "Red panda twittering.ogg" (Public Domain) 실제 녹음만
     고역 통과·저역 통과 필터로 주변 소음을 걷어 낸 public/sfx/redpanda-chirp.mp3 · redpanda-happy.mp3
     (자율 배회 중에는 소리를 내지 않고, 탭·깨우기·메뉴 항목·집기 시작 때만 재생)
   - v6.5 목덜미 집기: 짧게 탭하면 기존처럼 메뉴, 8px 넘게 끌면 목덜미를 잡아 축늘어진 자세
     (public/images/redpanda-dangle.png)로 매달려 흔들림(진자 스프링) → 놓으면 중력 낙하 → 착지
     바운스(스쿼시) → 놀람(9)→앉기(3) 회복 → 새 x 위치에서 자율 배회 재개.
     锚은 목덜미(transform-origin: 50% 14%) — 커서/손가락이 목덜미를 잡고 몸이 아래로 매달린다.
*/
(function initRedPandaHelper() {
  const helper = document.getElementById("officeHelper");
  const bubble = document.getElementById("helperBubble");
  const content = document.getElementById("helperContent");
  const dogBtn = document.getElementById("helperDog");
  const pandaEl = document.getElementById("helperPanda");
  const closeBtn = document.getElementById("helperCloseBtn");
  const bootOverlay = document.getElementById("bootOverlay");
  const stHelper = document.getElementById("stHelper");
  const trayHelperBtn = document.getElementById("trayHelperBtn");
  if (!helper || !bubble || !content || !dogBtn || !pandaEl) return;
  const wrap = helper.querySelector(".helper-dog-wrap");
  const tail = bubble.querySelector(".helper-tail");

  /* ---------- sprite frames ---------- */
  const FRAME = { SLEEP_Z: 0, SLEEP: 1, YAWN: 2, SIT: 3, BLINK: 4, WALK: [5, 6, 7, 8], SURPRISE: 9, WAVE: 10, HAPPY: 11, REACH: 12, JUMP: 13, CURIOUS: 14, SIGH: 15 };
  const SHEET_POS = [];
  for (let i = 0; i < 16; i++) {
    const col = i % 4, row = Math.floor(i / 4);
    SHEET_POS.push(`${(col * 100) / 3}% ${(row * 100) / 3}%`);
  }
  let frame = -1;
  function setFrame(i) {
    if (i === frame) return;
    frame = i;
    pandaEl.style.backgroundPosition = SHEET_POS[i];
    dogBtn.dataset.frame = String(i);
  }

  /* ---------- real red panda sounds (Public Domain recording) ----------
     원본: Wikimedia Commons "File:Red panda twittering.ogg" — uploaded by Mizunoryu (2008-01-11), Public domain (PD-self)
     가공: highpass 1600Hz(24dB/oct) ×2 + lowpass 6500Hz → 0.24~1.80s twitter 구간(redpanda-chirp)
           0.24~1.80s 中 twitter / 6.40~7.22s 구간(redpanda-happy), 페이드·음량 정규화 */
  const SOUND_URL = { chirp: "/sfx/redpanda-chirp.mp3", happy: "/sfx/redpanda-happy.mp3" };
  const audioPool = {};
  let lastSound = "", lastSoundUrl = "";
  function soundEnabled() {
    try { if (window.__win98Muted) return false; } catch {}
    try { if (typeof sfxOn !== "undefined") return !!sfxOn; } catch {}
    const b = document.getElementById("sfxBtn");
    return !b || b.textContent !== "꺼짐";
  }
  function playPandaSound(kind) {
    const key = kind === "happy" ? "happy" : "chirp";
    const url = SOUND_URL[key];
    lastSound = key; lastSoundUrl = url;
    const enabled = soundEnabled();
    helper.dataset.lastSound = key;
    try { window.__lastRedPandaSfx = { kind: key, url, at: Date.now(), muted: !enabled }; } catch {}
    if (!enabled) return;
    try {
      let a = audioPool[key];
      if (!a) { a = new Audio(url); a.preload = "auto"; audioPool[key] = a; }
      try { a.pause(); a.currentTime = 0; } catch {}
      const p = a.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
    } catch {}
  }

  /* ---------- bubble views ---------- */
  const ORB = '<span class="helper-orb" aria-hidden="true"></span>';

  function greetingHtml() {
    return `
      <div class="helper-title">안녕하세요?</div>
      <p class="helper-text">웹 타임머신 <b>레서판다 도우미</b>예요. 바탕화면 아래를 뽈뽈 돌아다니며 길을 안내해 드릴게요.</p>
      <div class="helper-actions">
        <button type="button" class="helper-action" data-ha="guide">${ORB}<span>타임머신 사용법 알려줘</span></button>
        <button type="button" class="helper-action" data-ha="recommend">${ORB}<span>추억의 사이트 추천해줘</span></button>
        <button type="button" class="helper-action" data-ha="hidden">${ORB}<span>숨은 기능 뭐 있어?</span></button>
        <button type="button" class="helper-action" data-ha="hide">${ORB}<span>레서판다 잠시 숨기기</span></button>
      </div>`;
  }

  function guideHtml() {
    return `
      <div class="helper-title">타임머신 사용법</div>
      <p class="helper-text">이렇게 사용해 보세요!</p>
      <div class="helper-actions">
        <div class="helper-line">${ORB}<span>주소창에 옛날 주소를 넣고 <b>날짜</b>를 고른 뒤 <b>[이동]</b>을 누르면 그날의 페이지가 열립니다.</span></div>
        <div class="helper-line">${ORB}<span>작업표시줄 오른쪽 <b>시계</b>를 누르면 달력(날짜 및 시간 등록 정보)이 열려 옛날 날짜로 바로 여행할 수 있어요.</span></div>
        <div class="helper-line">${ORB}<span>미리보기 화면은 <b>두 손가락</b>으로 벌려 확대·축소할 수 있고 <b>[PC맞춤]</b>을 누르면 화면에 딱 맞춰 보여 줍니다.</span></div>
        <div class="helper-line">${ORB}<span>위쪽 <b>Winamp</b>를 열면 그 시절 노래 16곡을 들을 수 있어요.</span></div>
      </div>
      <div class="helper-footer"><button type="button" class="helper-back" data-ha="home">◀ 처음으로</button></div>`;
  }

  function recommendHtml() {
    const picks = [
      ["naver", "네이버"],
      ["daum", "다음"],
      ["yahoo", "야후! 코리아"],
      ["haduri", "하두리"]
    ];
    let rows = "";
    picks.forEach(([id, fallback]) => {
      let p = null;
      try { p = (typeof PRESETS !== "undefined" ? PRESETS : []).find(x => x.id === id); } catch {}
      const name = p ? p.label : fallback;
      rows += `<button type="button" class="helper-action" data-ha="site" data-site="${id}">${ORB}<span>${name}</span></button>`;
    });
    return `
      <div class="helper-title">추억의 사이트 추천</div>
      <p class="helper-text">어느 시절로 떠나 볼까요? 눌러 보세요!</p>
      <div class="helper-actions">
        ${rows}
        <button type="button" class="helper-action" data-ha="random">${ORB}<span>타임워프 — 아무 시절이나 랜덤으로!</span></button>
      </div>
      <div class="helper-footer"><button type="button" class="helper-back" data-ha="home">◀ 처음으로</button></div>`;
  }

  function hiddenFeaturesHtml() {
    return `
      <div class="helper-title">숨은 기능들</div>
      <p class="helper-text">라디오·게임·포도샵·AzIT·업데이트 보관함·배경 바꾸기가 숨어 있답니다!</p>
      <div class="helper-actions">
        <button type="button" class="helper-action" data-ha="open" data-open="media">${ORB}<span>미디어 플레이어 (라디오) 열어줘</span></button>
        <button type="button" class="helper-action" data-ha="open" data-open="minesweeper">${ORB}<span>지뢰 찾기 열어줘</span></button>
        <button type="button" class="helper-action" data-ha="open" data-open="freecell">${ORB}<span>프리셀 열어줘</span></button>
        <button type="button" class="helper-action" data-ha="open" data-open="podoshop">${ORB}<span>포도샵 (사진 편집기) 열어줘</span></button>
        <button type="button" class="helper-action" data-ha="open" data-open="saimaeul">${ORB}<span>AzIT · 사진첩·일기장·방명록</span></button>
        <button type="button" class="helper-action" data-ha="open" data-open="trash">${ORB}<span>휴지통 = 업데이트 내역 보관함</span></button>
        <button type="button" class="helper-action" data-ha="open" data-open="bg">${ORB}<span>바탕화면 배경 바꾸기 (내 앨범 사진도 OK)</span></button>
      </div>
      <div class="helper-footer"><button type="button" class="helper-back" data-ha="home">◀ 처음으로</button></div>`;
  }

  function renderView(name) {
    if (name === "guide") content.innerHTML = guideHtml();
    else if (name === "recommend") content.innerHTML = recommendHtml();
    else if (name === "hidden") content.innerHTML = hiddenFeaturesHtml();
    else content.innerHTML = greetingHtml();
    content.scrollTop = 0;
  }

  /* ---------- roaming engine ---------- */
  const WALK_SPEED = 26;        /* px/s — 폰 화면(390px)을 ~13초에 천천히 가로지르는 속도 */
  const WALK_FPS = 8;           /* 걷기 4프레임 순환 속도 */
  const SLEEP_DELAY = 15000;    /* 15초 동안 아무도 건드리지 않으면 웅크려 잠들어요 */
  const PANDA_FALLBACK = 80;

  let x = 12;                   /* .office-helper 의 왼쪽 좌표(px) */
  let dir = -1;                 /* -1 = 왼쪽, +1 = 오른쪽 (스프라이트 원본은 왼쪽을 봄) */
  let state = "walk";           /* walk | pose | steps | sleep */
  let pose = { name: "idle", end: 0 };
  let walkUntil = 0;
  let walkFrameAcc = 0, walkFrameIdx = 0;
  let steps = null, stepIdx = 0, stepEnd = 0, stepsDone = null;
  let sleepT0 = 0;
  let blinkOn = false, blinkNext = 0;
  let lastInteract = performance.now();
  let bubbleOpen = false, hidden = false, sleeping = false;
  let lastNow = performance.now();
  let iconCheckAt = 0;
  let rafId = 0;

  /* ---------- v6.5 목덜미 집기·출렁임·낙하 물리 ---------- */
  const GRAB_THRESHOLD = 8;      /* 이만큼 움직이면 탭이 아니라 집기 */
  const GRAB_TAP_MAX_MS = 700;
  const ANCHOR_X = 0.5, ANCHOR_Y = 0.14; /* 목덜미(스프라이트 상단 중앙) — transform-origin과 같은 지점 */
  const ANG_MAX = 28;            /* 최대 기울기(도) */
  const PEND_K = 140, PEND_C = 12; /* 진자 스프링 상수·감쇠 (언더댐핑이라 잠시 출렁) */
  const PEND_GAIN = 0.03;        /* 좌우 속도(px/s) → 기울기(도) */
  const GRAVITY = 2400;          /* px/s² */
  let liftY = 0;                 /* 지면(작업표시줄 위)에서 들어 올린 높이(px) */
  let angle = 0, angleVel = 0;   /* 진자 기울기(도)와 각속도 */
  let grabVx = 0;                /* 끌고 다닐 때의 좌우 속도(px/s, 평활) */
  let fall = null;               /* 낙하 중 { vy, vx } */
  let landT0 = 0, landAmp = 0;   /* 착지 스쿼시-스트레치 */
  let squashX = 1, squashY = 1;

  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function clampAngle(v) { return clamp(v, -ANG_MAX, ANG_MAX); }
  function pandaH() { return helper.offsetHeight || pandaSize(); }
  function anchorOffsetY() { return pandaH() * ANCHOR_Y; }
  function stageBottomPx() { return parseFloat(helper.style.bottom) || (33 + envSafeBottom()); }
  function envSafeBottom() { return 0; }
  /* 지면에 있을 때 .office-helper 상자 상단의 화면 y 좌표 */
  function groundBoxTop() { return window.innerHeight - stageBottomPx() - pandaH(); }
  function maxLift() { return Math.max(0, groundBoxTop() - 4); }
  function clampLift(v) { return clamp(v, 0, maxLift()); }

  function pandaSize() { return helper.offsetWidth || PANDA_FALLBACK; }
  function minX() { return 2; }
  function maxX() { return Math.max(2, window.innerWidth - pandaSize() - 2); }
  function clampX(v) { return Math.min(maxX(), Math.max(minX(), v)); }
  function startX() { return clampX(window.innerWidth - pandaSize() - 10); }

  function applyFlip() { pandaEl.style.setProperty("--flip", dir > 0 ? "-1" : "1"); }
  function applyX() { helper.style.transform = `translate3d(${x.toFixed(2)}px, ${(-liftY).toFixed(2)}px, 0)`; }
  function applyPendulum() {
    if (!wrap) return;
    wrap.style.transform = `rotate(${angle.toFixed(2)}deg) scale(${squashX.toFixed(4)}, ${squashY.toFixed(4)})`;
  }
  function setDangle(on) {
    helper.classList.toggle("dangling", !!on);
    if (on) {
      frame = -1;               /* 시트로 돌아갈 때 프레임을 다시 칠하도록 */
      pandaEl.style.setProperty("--flip", "1");
      if (wrap) wrap.style.transformOrigin = "50% 14%";
    }
  }

  function syncStageBottom() {
    const tb = document.querySelector(".taskbar");
    const r = tb ? tb.getBoundingClientRect() : null;
    const top = r && r.height > 0 ? r.top : window.innerHeight - 33;
    helper.style.bottom = Math.max(0, Math.round(window.innerHeight - top)) + "px";
  }

  function bootShowing() {
    return !!(bootOverlay && !bootOverlay.classList.contains("hidden") && !bootOverlay.classList.contains("fading"));
  }

  function retrigger(el, cls) {
    if (!el) return;
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
  }

  /* ---------- icon safety: 아이콘 위로 걸어가지 않고 부드럽게 되돌아서요 ---------- */
  function pandaBoxAt(nx) {
    const w = pandaSize();
    const r = dogBtn.getBoundingClientRect();
    const h = r.height || w;
    const dx = nx - x;
    return { left: r.left + dx + w * 0.08, right: r.right + dx - w * 0.08, top: r.top + h * 0.10, bottom: r.bottom - 2 };
  }
  function overlapRatio(a, b) {
    const w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
    const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
    if (w <= 0 || h <= 0) return 0;
    const area = Math.max(1, (a.right - a.left) * (a.bottom - a.top));
    return (w * h) / area;
  }
  function blocksIcon(nx) {
    const box = pandaBoxAt(nx);
    if (box.bottom <= 0 || box.top >= window.innerHeight) return false;
    const icons = document.querySelectorAll("#desktopIcons .desk-icon, .desk-icon");
    for (let i = 0; i < icons.length; i++) {
      const ic = icons[i];
      if (ic.offsetParent === null) continue;
      const r = ic.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) continue;
      if (overlapRatio(box, { left: r.left, top: r.top, right: r.right, bottom: r.bottom }) > 0.24) return true;
    }
    return false;
  }

  /* ---------- sequences & poses ---------- */
  function beginStep(now) {
    const s = steps[stepIdx];
    setFrame(s.f);
    if (s.hop) { retrigger(wrap, "hop"); }
    else if (wrap) wrap.classList.remove("hop");
    stepEnd = now + s.ms;
  }
  function runSteps(list, done) {
    steps = list; stepIdx = 0; stepsDone = done || null;
    beginStep(performance.now());
    state = "steps";
  }
  function startPose(name, end, now) {
    state = "pose";
    pose = { name, end };
    blinkOn = false;
    if (name === "idle" || name === "blink") { blinkNext = now + 650 + Math.random() * 700; setFrame(FRAME.SIT); }
    else if (name === "curious") setFrame(FRAME.CURIOUS);
    else if (name === "yawn") setFrame(FRAME.YAWN);
    else if (name === "sigh") setFrame(FRAME.SIGH);
  }
  function settleIdle(now, holdMs) {
    steps = null; stepsDone = null;
    if (wrap) wrap.classList.remove("hop");
    startPose("idle", now + (holdMs || 0), now);
  }
  function updateIdleBlink(now) {
    if (now >= blinkNext) {
      if (!blinkOn) { blinkOn = true; setFrame(FRAME.BLINK); blinkNext = now + 170; }
      else { blinkOn = false; setFrame(FRAME.SIT); blinkNext = now + 1500 + Math.random() * 1700; }
    }
  }
  function startSleep(now) {
    if (hidden || bubbleOpen) return;
    steps = null; stepsDone = null;
    if (wrap) wrap.classList.remove("hop");
    state = "sleep"; sleeping = true; sleepT0 = now;
    helper.classList.add("sleeping");
    dogBtn.setAttribute("aria-label", "자고 있는 레서판다 도우미 — 누르면 깨워요");
    setFrame(FRAME.SLEEP_Z);
  }
  function wake(openAfter) {
    const wasSleeping = sleeping;
    if (sleeping) {
      sleeping = false;
      helper.classList.remove("sleeping");
      dogBtn.setAttribute("aria-label", "레서판다 도우미와 대화하기");
    }
    return wasSleeping;
  }

  function startWalk(now) {
    let nd = dir;
    if (x <= minX() + 2) nd = 1;
    else if (x >= maxX() - 2) nd = -1;
    else if (Math.random() < 0.34) nd = -dir;
    dir = nd;
    let dist = 70 + Math.random() * 150;
    let target = clampX(x + dir * dist);
    if (Math.abs(target - x) < 24) {
      dir = -dir; applyFlip();
      target = clampX(x + dir * dist);
    }
    if (blocksIcon(target) || blocksIcon(clampX(x + dir * 26))) {
      dir = -dir; applyFlip();
      target = clampX(x + dir * dist);
    }
    applyFlip();
    state = "walk";
    walkFrameAcc = 0; walkFrameIdx = 0;
    setFrame(FRAME.WALK[0]);
    walkUntil = now + Math.max(450, (Math.abs(target - x) / WALK_SPEED) * 1000);
    iconCheckAt = now + 220;
  }

  function decideNext(now) {
    if (bubbleOpen || hidden) return;
    if (now - lastInteract > SLEEP_DELAY) { startSleep(now); return; }
    const r = Math.random();
    if (r < 0.36) { startWalk(now); }
    else if (r < 0.52) { startPose("idle", now + 1300 + Math.random() * 1300, now); }
    else if (r < 0.62) { startPose("curious", now + 1150 + Math.random() * 650, now); }
    else if (r < 0.71) { startPose("yawn", now + 1050 + Math.random() * 450, now); }
    else if (r < 0.80) { startPose("sigh", now + 1250 + Math.random() * 450, now); }
    else if (r < 0.90) { runSteps([{ f: FRAME.REACH, ms: 620 }, { f: FRAME.JUMP, ms: 760, hop: true }, { f: FRAME.HAPPY, ms: 720 }], null); }
    else if (r < 0.95) { runSteps([{ f: FRAME.WAVE, ms: 760 }], null); }
    else { runSteps([{ f: FRAME.HAPPY, ms: 780, hop: true }], null); }
  }

  function stepWalk(dt, now) {
    let nx = x + dir * WALK_SPEED * dt;
    if (nx <= minX() || nx >= maxX()) { nx = clampX(nx); }
    if (now >= iconCheckAt) {
      iconCheckAt = now + 240;
      if (blocksIcon(clampX(x + dir * 22))) {
        const back = clampX(x - dir * 22);
        if (!blocksIcon(back)) {
          dir = -dir; applyFlip();
          walkUntil = now + 600 + Math.random() * 900;
        } else {
          walkUntil = now; /* 양쪽 다 막히면 멈춰서 다음 행동으로 */
        }
      }
    }
    x = nx; applyX();
    walkFrameAcc += dt;
    const step = 1 / WALK_FPS;
    while (walkFrameAcc >= step) {
      walkFrameAcc -= step;
      walkFrameIdx = (walkFrameIdx + 1) % FRAME.WALK.length;
      setFrame(FRAME.WALK[walkFrameIdx]);
    }
    if (now >= walkUntil || x <= minX() + 0.5 || x >= maxX() - 0.5) {
      if (x >= maxX() - 0.5) dir = -1;
      else if (x <= minX() + 0.5) dir = 1;
      applyFlip();
      decideNext(now);
    }
  }

  function stepGrabbed(dt) {
    /* 손이 멈추면 좌우 속도가 잦아들어 몸이 스스로 0도로 돌아온다 */
    grabVx *= Math.exp(-dt * 7);
    const target = clampAngle(grabVx * PEND_GAIN);
    angleVel += (PEND_K * (target - angle) - PEND_C * angleVel) * dt;
    angle = clampAngle(angle + angleVel * dt);
    helper.dataset.angle = angle.toFixed(1);
    applyPendulum();
  }

  function stepFalling(dt, now) {
    const f = fall || (fall = { vy: 0, vx: grabVx });
    f.vy += GRAVITY * dt;
    liftY -= f.vy * dt;
    x = clampX(x + f.vx * dt);
    f.vx *= Math.exp(-dt * 2.2);
    /* 떨어지는 동안에도 몸이 살짝 흔들리며 0도로 돌아온다 */
    angleVel += (PEND_K * (0 - angle) - PEND_C * angleVel) * dt;
    angle = clampAngle(angle + angleVel * dt);
    helper.dataset.angle = angle.toFixed(1);
    if (liftY <= 0) {
      liftY = 0;
      landPanda(now);
      return;
    }
    applyX();
    applyPendulum();
  }

  /* 착지 후 스쿼시-스트레치(scaleY .88 / scaleX 1.12 → 1) 감쇠 */
  function stepSquash(now) {
    if (!landAmp) return;
    const t = (now - landT0) / 1000;
    const k = landAmp * Math.exp(-t / 0.11) * Math.cos(t * 22);
    squashY = 1 - 0.12 * k;
    squashX = 1 + 0.12 * k;
    if (Math.abs(k) < 0.02) {
      landAmp = 0; squashX = 1; squashY = 1;
      if (wrap) { wrap.style.transform = ""; wrap.style.transformOrigin = ""; }
      helper.style.removeProperty("--squash");
    } else {
      applyPendulum();
    }
  }

  function tick(now) {
    rafId = requestAnimationFrame(tick);
    const dt = Math.min(0.06, Math.max(0, (now - lastNow) / 1000));
    lastNow = now;
    if (hidden || bootShowing() || document.hidden) return;
    stepSquash(now);

    if (state === "grabbed") { stepGrabbed(dt); return; }
    if (state === "falling") { stepFalling(dt, now); return; }

    if (state === "sleep") {
      const ph = (now - sleepT0) % 3800;
      setFrame(ph < 3000 ? FRAME.SLEEP_Z : FRAME.SLEEP);
      return;
    }
    if (steps) {
      if (now >= stepEnd) {
        stepIdx++;
        if (stepIdx < steps.length) beginStep(now);
        else {
          const d = stepsDone;
          steps = null; stepsDone = null;
          if (wrap) wrap.classList.remove("hop");
          if (typeof d === "function") d(now);
          else if (bubbleOpen) settleIdle(now, 1e9);
          else decideNext(now);
          /* 안전장치: 동작이 끝났는데 아무 상태로도 넘어가지 않았으면 배회를 재개한다 */
          if (!steps && state === "steps" && !bubbleOpen && !hidden) decideNext(now);
        }
      }
      return;
    }
    if (bubbleOpen) {
      if (state !== "pose" || pose.name !== "idle") settleIdle(now, 1e9);
      updateIdleBlink(now);
      return;
    }
    if (state === "walk") { stepWalk(dt, now); return; }
    if (state === "pose") {
      if (pose.name === "idle") updateIdleBlink(now);
      if (now >= pose.end) decideNext(now);
    }
  }

  /* ---------- bubble open / close (판다 옆에 붙어서 따라와요) ---------- */
  function positionBubble() {
    if (!bubbleOpen) return;
    const bw = bubble.offsetWidth || 238;
    const w = pandaSize();
    const center = x + w / 2;
    let viewLeft = Math.round(center - bw / 2);
    viewLeft = Math.max(8, Math.min(window.innerWidth - bw - 8, viewLeft));
    bubble.style.left = (viewLeft - x) + "px";
    bubble.style.right = "auto";
    if (tail) {
      let tleft = Math.round(center - viewLeft - 6);
      tleft = Math.max(14, Math.min(bw - 28, tleft));
      tail.style.left = tleft + "px";
      tail.style.right = "auto";
    }
  }
  function openBubble(view) {
    bubbleOpen = true;
    hidden = false;
    helper.classList.remove("bubble-open");
    renderView(view || "home");
    void helper.offsetWidth;
    helper.classList.add("bubble-open");
    positionBubble();
    requestAnimationFrame(positionBubble);
    lastInteract = performance.now();
    if (state === "sleep") { wake(true); startPose("idle", performance.now() + 1e9, performance.now()); }
  }
  function closeBubble() {
    bubbleOpen = false;
    helper.classList.remove("bubble-open", "bubble-pop");
    const now = performance.now();
    lastInteract = now;
    if (state !== "sleep" && !steps) settleIdle(now, 320);
  }
  function switchView(view) {
    renderView(view);
    retrigger(helper, "bubble-pop");
    setTimeout(() => helper.classList.remove("bubble-pop"), 220);
    positionBubble();
    lastInteract = performance.now();
  }

  /* ---------- hide / show / summon ---------- */
  /* 공중에 매달리거나 떨어지는 중이면 안전하게 내려놓고 정리 (숨기기·리셋 때) */
  function cancelGrabState() {
    if (state === "grabbed" || state === "falling") {
      pointer = null; fall = null; state = "pose";
    }
    liftY = 0; angle = 0; angleVel = 0; grabVx = 0; landAmp = 0; squashX = 1; squashY = 1;
    helper.classList.remove("grabbed", "falling", "dangling");
    document.body.classList.remove("helper-dragging");
    if (wrap) { wrap.style.transform = ""; wrap.style.transformOrigin = ""; }
    helper.removeAttribute("data-landed");
  }
  function hideHelper() {
    cancelGrabState();
    bubbleOpen = false;
    hidden = true;
    steps = null; stepsDone = null;
    if (wrap) wrap.classList.remove("hop");
    sleeping = false;
    helper.classList.remove("bubble-open", "sleeping", "excited");
    dogBtn.setAttribute("aria-label", "레서판다 도우미와 대화하기");
    bubble.style.left = "0px";
    retrigger(helper, "dismissing");
    setTimeout(() => {
      if (!hidden) return;
      helper.classList.remove("dismissing");
      helper.classList.add("helper-hidden");
    }, 270);
  }
  /* 동작(탭·소환)이 끝났을 때 — 말풍선이 열려 있으면 앉아 있고, 닫혀 있으면 바로 배회를 재개한다 */
  function resumeAfterAction() {
    const t = performance.now();
    if (bubbleOpen) settleIdle(t, 1e9);
    else if (!hidden) decideNext(t);
  }
  function showHelper(openAfter) {
    lastInteract = performance.now();
    const now = performance.now();
    if (hidden) {
      hidden = false;
      helper.classList.remove("helper-hidden", "dismissing");
      retrigger(helper, "appearing");
      setTimeout(() => helper.classList.remove("appearing"), 420);
      retrigger(helper, "poofing");
      setTimeout(() => helper.classList.remove("poofing"), 500);
      sleeping = false;
      helper.classList.remove("sleeping");
      dogBtn.setAttribute("aria-label", "레서판다 도우미와 대화하기");
      x = clampX(x); applyX();
      runSteps([{ f: FRAME.SURPRISE, ms: 300 }, { f: FRAME.WAVE, ms: 700 }], () => {
        if (!bubbleOpen) settleIdle(performance.now(), 380);
      });
      playPandaSound("chirp");
      if (openAfter !== false) openBubble("home");
      return;
    }
    if (sleeping) {
      wake(true);
      runSteps([{ f: FRAME.SURPRISE, ms: 300 }, { f: FRAME.HAPPY, ms: 780, hop: true }], () => {
        resumeAfterAction();
      });
      playPandaSound("chirp");
      if (openAfter !== false) openBubble("home");
      else settleIdle(now, 500);
      return;
    }
    playPandaSound("chirp");
    runSteps([{ f: FRAME.HAPPY, ms: 820, hop: true }], () => {
      resumeAfterAction();
    });
    if (openAfter !== false) openBubble("home");
  }
  function summonHelper() { showHelper(true); }
  function toggleFromTray() {
    lastInteract = performance.now();
    if (hidden) { showHelper(true); return; }
    /* v6.5: 보이는 중이면 메뉴가 열려 있든 닫혀 있든 트레이 아이콘으로 레서판다를 숨긴다 */
    hideHelper();
  }

  /* ---------- actions ---------- */
  function openRecommendedSite(id) {
    let p = null;
    try { p = (typeof PRESETS !== "undefined" ? PRESETS : []).find(x => x.id === id); } catch {}
    if (!p) return false;
    if (typeof openIeWindow === "function") openIeWindow();
    if (typeof openPreset === "function") { openPreset(p); return true; }
    return false;
  }
  function runOpenAction(kind) {
    if (kind === "minesweeper") { if (window.Minesweeper) window.Minesweeper.open(); }
    else if (kind === "freecell") { if (window.FreeCell) window.FreeCell.open(); }
    else if (kind === "saimaeul") { if (typeof handleOpen === "function") handleOpen("saimaeul"); }
    else if (kind === "podoshop") { if (window.PodoShop) window.PodoShop.open(); }
    else if (kind === "media") { if (window.MediaPlayer) window.MediaPlayer.open(); }
    else if (kind === "trash") { if (typeof openRecycleWindow === "function") openRecycleWindow(); }
    else if (kind === "bg") { if (typeof openDisplayWindow === "function") openDisplayWindow(); }
  }

  content.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-ha]");
    if (!btn) return;
    e.stopPropagation();
    const act = btn.dataset.ha;
    if (act === "guide") { switchView("guide"); }
    else if (act === "recommend") { switchView("recommend"); }
    else if (act === "hidden") { switchView("hidden"); }
    else if (act === "home") { switchView("home"); }
    else if (act === "hide") { hideHelper(); }
    else if (act === "site") {
      const ok = openRecommendedSite(btn.dataset.site);
      if (ok) { closeBubble(); cheer(); }
      else switchView("recommend");
    }
    else if (act === "random") {
      if (typeof handleOpen === "function") handleOpen("random");
      closeBubble(); cheer();
    }
    else if (act === "open") {
      const kind = btn.dataset.open;
      runOpenAction(kind);
      if (kind !== "saimaeul") { closeBubble(); cheer(); }
    }
  });
  content.addEventListener("pointerdown", () => { lastInteract = performance.now(); });
  /* 메뉴 항목을 누르면 짧은 "짹짹" (실제 레서판다 소리) — 실제 사용자 제스처 안에서 재생 (iOS 오디오 잠금 해제) */
  content.addEventListener("pointerup", (e) => {
    const btn = e.target.closest("[data-ha]");
    if (!btn || btn.dataset.ha === "hide") return;
    playPandaSound("happy");
    cheer();
  });
  content.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    const btn = e.target.closest("[data-ha]");
    if (!btn || btn.dataset.ha === "hide") return;
    playPandaSound("happy");
  });
  function cheer() {
    lastInteract = performance.now();
    retrigger(helper, "excited");
    retrigger(wrap, "hop");
    clearTimeout(cheer.timer);
    cheer.timer = setTimeout(() => { helper.classList.remove("excited"); if (wrap) wrap.classList.remove("hop"); }, 760);
  }
  /* v6.5: 말풍선 ✕ 단추는 말풍선만 닫고 레서판다는 그대로 배회하게 둔다 */
  closeBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    lastInteract = performance.now();
    if (bubbleOpen) closeBubble();
  });

  /* ---------- v6.5 목덜미 잡기 · 진자 출렁임 · 중력 낙하 ---------- */
  function moveGrabTo(px, py) {
    /* 목덜미(50% 14%)를 커서/손가락 바로 아래에 매단다 */
    x = clampX(px - pandaSize() * ANCHOR_X);
    liftY = clampLift(groundBoxTop() + anchorOffsetY() - py);
    applyX();
  }
  function beginGrab(px, py) {
    const now = performance.now();
    lastInteract = now;
    if (bubbleOpen) closeBubble();
    bubbleOpen = false;
    if (sleeping) wake(true);
    hidden = false;
    steps = null; stepsDone = null;
    if (wrap) wrap.classList.remove("hop");
    helper.classList.remove("bubble-open", "bubble-pop", "sleeping", "excited");
    helper.classList.add("grabbed");
    document.body.classList.add("helper-dragging");
    dogBtn.setAttribute("aria-label", "레서판다 도우미를 목덜미에 매달아 옮기는 중 — 놓으면 내려와요");
    state = "grabbed";
    fall = null; landAmp = 0; squashX = 1; squashY = 1;
    angle = 0; angleVel = 0; grabVx = 0;
    if (wrap) { wrap.style.transformOrigin = "50% 14%"; }
    setDangle(true);
    applyPendulum();
    moveGrabTo(px, py);
    helper.dataset.mode = state;
    playPandaSound("chirp");
  }
  function releaseGrab() {
    if (state !== "grabbed") return;
    state = "falling";
    helper.classList.remove("grabbed");
    helper.classList.add("falling");
    document.body.classList.remove("helper-dragging");
    dogBtn.setAttribute("aria-label", "레서판다 도우미와 대화하기");
    fall = { vy: 0, vx: clamp(grabVx, -900, 900) * 0.5 };
    angleVel = clamp(angleVel, -260, 260);
    helper.dataset.mode = state;
  }
  function landPanda(now) {
    helper.classList.remove("falling");
    setDangle(false);
    document.body.classList.remove("helper-dragging");
    fall = null; grabVx = 0;
    angle = 0; angleVel = 0;
    /* 착지 순간 scaleY .88 / scaleX 1.12 → 스프링처럼 1로 돌아온다 */
    landT0 = now; landAmp = 1;
    squashX = 1.12; squashY = 0.88;
    if (wrap) wrap.style.transformOrigin = "50% 100%";
    applyFlip();
    applyPendulum();
    runSteps([{ f: FRAME.SURPRISE, ms: 210 }, { f: FRAME.SIT, ms: 260 }], resumeAfterLanding);
    state = "steps";
    helper.dataset.mode = state;
    helper.dataset.landed = "1";
    setTimeout(() => helper.removeAttribute("data-landed"), 600);
  }
  function resumeAfterLanding(now) {
    landAmp = 0; squashX = 1; squashY = 1;
    if (wrap) { wrap.style.transform = ""; wrap.style.transformOrigin = ""; }
    if (hidden) return;
    if (bubbleOpen) { settleIdle(now, 1e9); return; }
    lastInteract = now;
    /* 아이콘 위에 떨어졌으면 아이콘을 건드리지 않고 빈 쪽으로 살살 걸어 나간다 */
    if (blocksIcon(clampX(x))) {
      const rFree = !blocksIcon(clampX(x + 26));
      const lFree = !blocksIcon(clampX(x - 26));
      if (rFree && !lFree) dir = 1;
      else if (lFree && !rFree) dir = -1;
    }
    startWalk(now);
  }

  /* ---------- panda tap / grab ---------- */
  let pointer = null;
  dogBtn.addEventListener("pointerdown", (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    if (e.isPrimary === false) return;
    e.stopPropagation();
    const now = performance.now();
    pointer = { id: e.pointerId, x: e.clientX, y: e.clientY, t: now, lastX: e.clientX, lastT: now, vx: 0, grabbed: false };
    lastInteract = now;
    try { dogBtn.setPointerCapture(e.pointerId); } catch {}
  });
  dogBtn.addEventListener("pointermove", (e) => {
    if (!pointer || e.pointerId !== pointer.id) return;
    const now = performance.now();
    const px = e.clientX, py = e.clientY;
    if (!pointer.grabbed) {
      if (Math.hypot(px - pointer.x, py - pointer.y) < GRAB_THRESHOLD) return;
      pointer.grabbed = true;
      pointer.lastX = px; pointer.lastT = now; pointer.vx = 0;
      e.preventDefault();
      beginGrab(px, py);
    }
    e.preventDefault();
    const dt = Math.max(0.004, (now - pointer.lastT) / 1000);
    const inst = (px - pointer.lastX) / dt;
    pointer.vx = pointer.vx * 0.55 + clamp(inst, -1600, 1600) * 0.45;
    pointer.lastX = px; pointer.lastT = now;
    lastInteract = now;
    if (state === "grabbed") {
      grabVx = pointer.vx;
      moveGrabTo(px, py);
    }
  });
  function endDogPointer(e, cancelled) {
    if (!pointer || (e && e.pointerId !== undefined && e.pointerId !== pointer.id)) return;
    const p = pointer;
    pointer = null;
    try { if (dogBtn.hasPointerCapture && dogBtn.hasPointerCapture(p.id)) dogBtn.releasePointerCapture(p.id); } catch {}
    if (p.grabbed) {
      if (e && e.preventDefault) e.preventDefault();
      releaseGrab();
      return;
    }
    const moved = e && typeof e.clientX === "number" ? Math.hypot(e.clientX - p.x, e.clientY - p.y) : 0;
    const quick = performance.now() - p.t < GRAB_TAP_MAX_MS;
    if (cancelled || moved >= GRAB_THRESHOLD || !quick) return;
    handlePandaTap();
  }
  dogBtn.addEventListener("pointerup", (e) => endDogPointer(e, false));
  dogBtn.addEventListener("pointercancel", (e) => endDogPointer(e, true));
  dogBtn.addEventListener("lostpointercapture", (e) => {
    /* 캡처를 뺏겨도 공중에 멈춰 있지 않게 그대로 떨어뜨린다 */
    if (pointer && pointer.id === e.pointerId && pointer.grabbed) { pointer = null; releaseGrab(); }
  });
  dogBtn.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); });
  dogBtn.addEventListener("contextmenu", (e) => e.preventDefault());

  function handlePandaTap() {
    const now = performance.now();
    lastInteract = now;
    playPandaSound("chirp");
    if (sleeping) {
      wake(true);
      runSteps([{ f: FRAME.SURPRISE, ms: 320 }, { f: FRAME.HAPPY, ms: 820, hop: true }], () => {
        resumeAfterAction();
      });
      openBubble("home");
      return;
    }
    if (bubbleOpen) {
      closeBubble();
      runSteps([{ f: FRAME.WAVE, ms: 720 }], null);
      return;
    }
    /* 놀람(!!) → 손 흔들기 → 신남(만세) → 메뉴 열기 */
    runSteps([{ f: FRAME.SURPRISE, ms: 340 }, { f: FRAME.WAVE, ms: 420 }, { f: FRAME.HAPPY, ms: 820, hop: true }], () => {
      resumeAfterAction();
    });
    openBubble("home");
  }

  /* ---------- triggers: start menu, tray, keyboard ---------- */
  if (stHelper) {
    stHelper.addEventListener("click", (e) => {
      e.stopPropagation();
      if (typeof closeStartAll === "function") closeStartAll();
      summonHelper();
    });
  }
  if (trayHelperBtn) {
    trayHelperBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleFromTray();
    });
  }
  document.addEventListener("keydown", (e) => {
    const t = e.target;
    const typing = t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable);
    const key = (e.key || "").toLowerCase();
    if (typing) return;
    if (key === "h" && ((e.metaKey && !e.ctrlKey && !e.altKey) || (e.ctrlKey && e.altKey))) {
      e.preventDefault();
      summonHelper();
    } else if (key === "escape" && bubbleOpen) {
      closeBubble();
    } else if (key === "escape" && hidden) {
      showHelper(false);
    }
  });

  window.addEventListener("resize", () => {
    syncStageBottom();
    x = clampX(x); liftY = clampLift(liftY); applyX();
    positionBubble();
  });
  window.addEventListener("orientationchange", () => setTimeout(() => { syncStageBottom(); x = clampX(x); liftY = clampLift(liftY); applyX(); positionBubble(); }, 180));

  /* ---------- reset (shutdown/restart) ---------- */
  function reset() {
    bubbleOpen = false; hidden = false; sleeping = false;
    steps = null; stepsDone = null; pointer = null;
    liftY = 0; angle = 0; angleVel = 0; grabVx = 0; fall = null; landAmp = 0; squashX = 1; squashY = 1;
    helper.classList.remove("bubble-open", "bubble-pop", "sleeping", "excited", "helper-hidden", "dismissing", "appearing", "poofing", "grabbed", "falling", "dangling");
    document.body.classList.remove("helper-dragging");
    if (wrap) { wrap.classList.remove("hop"); wrap.style.transform = ""; wrap.style.transformOrigin = ""; }
    helper.removeAttribute("data-landed");
    helper.dataset.mode = "pose";
    dogBtn.setAttribute("aria-label", "레서판다 도우미와 대화하기");
    bubble.style.left = "0px";
    renderView("home");
    x = startX(); dir = -1; applyFlip(); applyX();
    lastInteract = performance.now();
    startPose("idle", performance.now() + 500, performance.now());
  }

  /* ---------- boot ---------- */
  syncStageBottom();
  x = startX(); dir = -1;
  applyFlip(); applyX();
  startPose("idle", performance.now() + 700, performance.now());
  if (bootOverlay) {
    new MutationObserver(() => {
      if (!bootShowing()) { lastInteract = performance.now(); syncStageBottom(); x = clampX(x); applyX(); }
    }).observe(bootOverlay, { attributes: true, attributeFilter: ["class"] });
  }
  lastNow = performance.now();
  rafId = requestAnimationFrame(tick);

  /* expose small API for debugging / verification */
  window.OfficeHelper = {
    summon: summonHelper,
    hide: hideHelper,
    sleep: () => startSleep(performance.now()),
    wake: () => { wake(true); openBubble("home"); },
    toggleTray: toggleFromTray,
    playSound: playPandaSound,
    reset,
    positionBubble,
    state: () => ({
      mode: state, sleeping, hidden, bubbleOpen, x: Math.round(x), y: Math.round(liftY), angle: Number(angle.toFixed(2)),
      dir, frame, lastSound, lastSoundUrl,
      dangling: helper.classList.contains("dangling"), grabbed: helper.classList.contains("grabbed"),
      falling: helper.classList.contains("falling"),
      dangleImage: helper.classList.contains("dangling") ? getComputedStyle(pandaEl).backgroundImage : "",
      sleepingClass: helper.classList.contains("sleeping"),
      hiddenClass: helper.classList.contains("helper-hidden")
    })
  };
  window.OfficeHelper.grabAt = (px, py) => { beginGrab(px, py); };
  window.OfficeHelper.release = () => releaseGrab();
  window.OfficeHelper.lastSound = () => lastSound;

  renderView("home");
})();
