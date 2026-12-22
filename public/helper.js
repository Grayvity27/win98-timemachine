/* ===== Office Assistant style helper (도우미) ===== */
(function initOfficeHelper() {
  const helper = document.getElementById("officeHelper");
  const bubble = document.getElementById("helperBubble");
  const content = document.getElementById("helperContent");
  const dogBtn = document.getElementById("helperDog");
  const closeBtn = document.getElementById("helperCloseBtn");
  const bootOverlay = document.getElementById("bootOverlay");
  const zoomControls = document.getElementById("zoomControls");
  const stHelper = document.getElementById("stHelper");
  const trayHelperBtn = document.getElementById("trayHelperBtn");
  if (!helper || !bubble || !content || !dogBtn) return;

  const SLEEP_DELAY = 11000; /* 10~12초 동안 건드리지 않으면 웅크리고 잠들어요 */
  let bubbleOpen = false;
  let sleeping = false;
  let hidden = false;
  let dragging = false;
  let idleTimer = null;
  let excitedTimer = null;
  let offsetX = 0, offsetY = 0;

  const ORB = '<span class="helper-orb" aria-hidden="true"></span>';

  /* ---------- real dog sounds (CC0 recordings, Freesound) ----------
     dog-whine.mp3 : "dog crying.wav" by jocelynlopez (freesound.org/s/635114) — CC0
                     large-dog low whimper, 0.0~1.0초 구간만 트림·페이드 (끼잉~)
     dog-pant.mp3  : "Dog Panting" by nataliabm09 (freesound.org/s/533369) — CC0 */
  const DOG_WHINE_URL = "/helper/dog-whine.mp3";
  const DOG_PANT_URL = "/helper/dog-pant.mp3";
  let whineAudio = null, pantAudio = null, lastSoundKind = "";
  function dogSoundEnabled() {
    try { if (typeof sfxOn !== "undefined") return !!sfxOn; } catch {}
    const b = document.getElementById("sfxBtn");
    return !b || b.textContent !== "꺼짐";
  }
  function playDogSound(kind) {
    if (!dogSoundEnabled()) return;
    try {
      let a;
      if (kind === "pant") {
        if (!pantAudio) { pantAudio = new Audio(DOG_PANT_URL); pantAudio.preload = "auto"; }
        a = pantAudio;
      } else {
        if (!whineAudio) { whineAudio = new Audio(DOG_WHINE_URL); whineAudio.preload = "auto"; }
        a = whineAudio;
      }
      try { a.pause(); a.currentTime = 0; } catch {}
      const p = a.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
      lastSoundKind = kind === "pant" ? "pant" : "whine";
      helper.dataset.lastSound = lastSoundKind;
    } catch {}
  }

  /* ---------- bubble views ---------- */
  function greetingHtml() {
    return `
      <div class="helper-title">안녕하세요?</div>
      <p class="helper-text">웹 타임머신 길잡이입니다. 이 타임머신을 사용하는 여러분을 돕는 게 제 일이죠.</p>
      <div class="helper-actions">
        <button type="button" class="helper-action" data-ha="guide">${ORB}<span>타임머신 사용법 알려줘</span></button>
        <button type="button" class="helper-action" data-ha="recommend">${ORB}<span>추억의 사이트 추천해줘</span></button>
        <button type="button" class="helper-action" data-ha="hidden">${ORB}<span>숨은 기능 뭐 있어?</span></button>
        <button type="button" class="helper-action" data-ha="hide">${ORB}<span>길잡이 잠시 숨기기</span></button>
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
      <p class="helper-text">라디오·게임·포도샵·98년 내 방·업데이트 보관함·배경 바꾸기가 숨어 있답니다!</p>
      <div class="helper-actions">
        <button type="button" class="helper-action" data-ha="open" data-open="media">${ORB}<span>미디어 플레이어 (라디오) 열어줘</span></button>
        <button type="button" class="helper-action" data-ha="open" data-open="minesweeper">${ORB}<span>지뢰 찾기 열어줘</span></button>
        <button type="button" class="helper-action" data-ha="open" data-open="freecell">${ORB}<span>프리셀 열어줘</span></button>
        <button type="button" class="helper-action" data-ha="open" data-open="podoshop">${ORB}<span>포도샵 (사진 편집기) 열어줘</span></button>
        <button type="button" class="helper-action" data-ha="open" data-open="saimaeul">${ORB}<span>98년 내 방 · 사진첩·일기장·방명록</span></button>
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

  /* ---------- animations ---------- */
  function retrigger(el, cls) {
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
  }
  function celebrate() {
    retrigger(helper, "excited");
    retrigger(dogBtn, "hop");
    clearTimeout(excitedTimer);
    excitedTimer = setTimeout(() => {
      helper.classList.remove("excited");
      dogBtn.classList.remove("hop");
    }, 1150);
  }
  function poof() {
    retrigger(helper, "poofing");
    setTimeout(() => helper.classList.remove("poofing"), 560);
  }

  /* ---------- idle / sleep ---------- */
  function clearIdle() {
    clearTimeout(idleTimer);
    idleTimer = null;
  }
  function scheduleIdle() {
    clearIdle();
    if (hidden || sleeping || bubbleOpen || dragging) return;
    idleTimer = setTimeout(sleepHelper, SLEEP_DELAY);
  }
  function sleepHelper() {
    if (hidden || sleeping || bubbleOpen || dragging) return;
    clearIdle();
    sleeping = true;
    helper.classList.remove("excited");
    dogBtn.classList.remove("hop");
    helper.classList.add("sleeping");
    dogBtn.setAttribute("aria-label", "자고 있는 웹 타임머신 길잡이 — 누르면 깨워요");
  }
  function wakeHelper(openAfter) {
    const wasSleeping = sleeping;
    if (sleeping) {
      sleeping = false;
      helper.classList.remove("sleeping");
      dogBtn.setAttribute("aria-label", "웹 타임머신 길잡이와 대화하기");
    }
    if (wasSleeping) {
      celebrate();
      poof();
    }
    if (openAfter) openBubble("home");
    else scheduleIdle();
    return wasSleeping;
  }

  /* ---------- bubble open / close ---------- */
  function openBubble(view) {
    bubbleOpen = true;
    hidden = false;
    helper.classList.remove("bubble-open");
    renderView(view || "home");
    void helper.offsetWidth;
    helper.classList.add("bubble-open");
    clearIdle();
  }
  function closeBubble() {
    bubbleOpen = false;
    helper.classList.remove("bubble-open", "bubble-pop");
    scheduleIdle();
  }
  function switchView(view) {
    renderView(view);
    retrigger(helper, "bubble-pop");
    setTimeout(() => helper.classList.remove("bubble-pop"), 220);
    clearIdle();
  }

  /* ---------- hide / show / summon ---------- */
  function hideHelper() {
    clearIdle();
    bubbleOpen = false;
    sleeping = false;
    hidden = true;
    helper.classList.remove("bubble-open", "sleeping", "excited");
    dogBtn.classList.remove("hop");
    dogBtn.setAttribute("aria-label", "웹 타임머신 길잡이와 대화하기");
    retrigger(helper, "dismissing");
    setTimeout(() => {
      if (!hidden) return;
      helper.classList.remove("dismissing");
      helper.classList.add("helper-hidden");
    }, 270);
  }
  function showHelper(openAfter) {
    clearTimeout(excitedTimer);
    if (hidden) {
      hidden = false;
      helper.classList.remove("helper-hidden", "dismissing");
      retrigger(helper, "appearing");
      setTimeout(() => helper.classList.remove("appearing"), 400);
      poof();
      sleeping = false;
      helper.classList.remove("sleeping");
      dogBtn.setAttribute("aria-label", "웹 타임머신 길잡이와 대화하기");
      celebrate();
    } else if (sleeping) {
      wakeHelper(openAfter !== false);
      return;
    } else {
      celebrate();
    }
    if (openAfter !== false) openBubble("home");
    else scheduleIdle();
  }
  function summonHelper() { showHelper(true); }
  function toggleFromTray() {
    if (hidden) { showHelper(true); return; }
    if (sleeping) { wakeHelper(true); return; }
    if (bubbleOpen) closeBubble();
    else { openBubble("home"); celebrate(); }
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
      if (ok) { closeBubble(); celebrate(); }
      else switchView("recommend");
    }
    else if (act === "random") {
      if (typeof handleOpen === "function") handleOpen("random");
      closeBubble(); celebrate();
    }
    else if (act === "open") {
      const kind = btn.dataset.open;
      runOpenAction(kind);
      if (kind !== "saimaeul") { closeBubble(); celebrate(); }
    }
  });
  content.addEventListener("pointerdown", () => { clearIdle(); });
  /* 물음/도움말 항목을 누르면 "헥헥" — 실제 사용자 제스처 안에서 바로 재생되도록 pointerup에서 처리 (iOS 오디오 잠금 해제) */
  content.addEventListener("pointerup", (e) => {
    const btn = e.target.closest("[data-ha]");
    if (!btn || btn.dataset.ha === "hide") return;
    playDogSound("pant");
  });
  /* 키보드(Enter/스페이스)로 항목을 골라도 "헥헥" */
  content.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    const btn = e.target.closest("[data-ha]");
    if (!btn || btn.dataset.ha === "hide") return;
    playDogSound("pant");
  });
  closeBtn.addEventListener("click", (e) => { e.stopPropagation(); hideHelper(); });

  /* ---------- dog tap + drag ---------- */
  function clampOffset(nx, ny) {
    const cs = getComputedStyle(helper);
    const baseRight = parseFloat(cs.right) || 8;
    const baseBottom = parseFloat(cs.bottom) || 36;
    const w = helper.offsetWidth, h = helper.offsetHeight;
    const baseLeft = window.innerWidth - baseRight - w;
    const baseTop = window.innerHeight - baseBottom - h;
    const minX = 4 - baseLeft;
    const maxX = window.innerWidth - 4 - w - baseLeft;
    const minY = 4 - baseTop;
    const maxY = window.innerHeight - 40 - h - baseTop;
    return [Math.min(Math.max(nx, Math.min(minX, maxX)), Math.max(minX, maxX)),
            Math.min(Math.max(ny, minY), Math.max(minY, maxY))];
  }
  function applyOffset(nx, ny) {
    const c = clampOffset(nx, ny);
    offsetX = c[0]; offsetY = c[1];
    helper.style.transform = `translate(${offsetX}px, ${offsetY}px)`;
  }
  let down = null;
  dogBtn.addEventListener("pointerdown", (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    down = { x: e.clientX, y: e.clientY, ox: offsetX, oy: offsetY, moved: false, id: e.pointerId };
    clearIdle();
    try { dogBtn.setPointerCapture(e.pointerId); } catch {}
  });
  dogBtn.addEventListener("pointermove", (e) => {
    if (!down || e.pointerId !== down.id) return;
    const dx = e.clientX - down.x, dy = e.clientY - down.y;
    if (!down.moved && Math.hypot(dx, dy) < 7) return;
    if (!down.moved) {
      down.moved = true;
      dragging = true;
      helper.style.transition = "none";
      clearIdle();
    }
    e.preventDefault();
    applyOffset(down.ox + dx, down.oy + dy);
  });
  function endDogPointer(e) {
    if (!down || (e && e.pointerId !== down.id)) return;
    const moved = down.moved;
    down = null;
    dragging = false;
    helper.style.transition = "";
    if (e && e.type === "pointercancel") { scheduleIdle(); return; }
    if (moved) { scheduleIdle(); return; }
    handleDogTap();
  }
  dogBtn.addEventListener("pointerup", endDogPointer);
  dogBtn.addEventListener("pointercancel", endDogPointer);
  dogBtn.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); });
  dogBtn.addEventListener("contextmenu", (e) => e.preventDefault());

  function handleDogTap() {
    clearIdle();
    playDogSound("whine");
    if (sleeping) { wakeHelper(true); return; }
    if (bubbleOpen) { closeBubble(); celebrateSmall(); }
    else { openBubble("home"); celebrate(); }
  }
  function celebrateSmall() {
    retrigger(helper, "excited");
    clearTimeout(excitedTimer);
    excitedTimer = setTimeout(() => helper.classList.remove("excited"), 800);
  }

  /* ---------- triggers: start menu, tray, keyboard, boot ---------- */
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

  if (bootOverlay) {
    const onBootChange = () => {
      if (bootOverlay.classList.contains("hidden")) {
        if (sleeping) wakeHelper(false); else scheduleIdle();
      } else {
        clearIdle();
        if (sleeping) { sleeping = false; helper.classList.remove("sleeping"); }
        if (bubbleOpen) { bubbleOpen = false; helper.classList.remove("bubble-open"); }
      }
    };
    new MutationObserver(onBootChange).observe(bootOverlay, { attributes: true, attributeFilter: ["class"] });
    onBootChange();
  } else {
    scheduleIdle();
  }

  if (zoomControls) {
    const ieWindow = document.getElementById("ieWindow");
    const syncZoom = () => {
      const active = zoomControls.classList.contains("show") && !!ieWindow && ieWindow.classList.contains("open");
      document.body.classList.toggle("zoom-open", active);
    };
    new MutationObserver(syncZoom).observe(zoomControls, { attributes: true, attributeFilter: ["class", "style"] });
    if (ieWindow) new MutationObserver(syncZoom).observe(ieWindow, { attributes: true, attributeFilter: ["class", "style"] });
    syncZoom();
  }

  window.addEventListener("resize", () => {
    if (offsetX || offsetY) applyOffset(offsetX, offsetY);
  });

  /* expose small API for debugging / verification */
  window.OfficeHelper = {
    summon: summonHelper,
    hide: hideHelper,
    sleep: sleepHelper,
    wake: () => wakeHelper(true),
    toggleTray: toggleFromTray,
    playSound: playDogSound,
    state: () => ({ bubbleOpen, sleeping, hidden, dragging, offsetX, offsetY, lastSound: lastSoundKind })
  };
  window.OfficeHelper.lastSound = () => lastSoundKind;

  renderView("home");
})();
