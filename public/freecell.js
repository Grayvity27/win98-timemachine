/* ===== Windows 98 FreeCell ===== */
(function () {
  const win = document.getElementById("fcWindow");
  const topEl = document.getElementById("fcTop");
  const tabEl = document.getElementById("fcTableau");
  const gameNoEl = document.getElementById("fcGameNo");
  const scoreEl = document.getElementById("fcScore");
  const timeEl = document.getElementById("fcTime");
  const msgEl = document.getElementById("fcMsg");
  const taskBtn = document.getElementById("taskFcBtn");
  const SUITS = ["club", "diamond", "heart", "spade"];
  const SUIT_CHARS = { club: "♣", diamond: "♦", heart: "♥", spade: "♠" };
  const RANKS = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
  function isRed(card) { return card.suit === 1 || card.suit === 2; }
  function rankOf(card) { return card.id % 13; }
  function suitOf(card) { return Math.floor(card.id / 13); }
  function cardObj(id) { return { id, suit: suitOf(id), rank: rankOf(id) }; }

  function suitSvg(suitIdx, px) {
    const color = (suitIdx === 1 || suitIdx === 2) ? "#d00000" : "#000";
    const fill = color;
    if (suitIdx === 2) { /* heart */
      return `<svg width="${px}" height="${px}" viewBox="0 0 7 6" shape-rendering="crispEdges"><g fill="${fill}"><rect x="1" y="0" width="2" height="1"/><rect x="4" y="0" width="2" height="1"/><rect x="0" y="1" width="7" height="2"/><rect x="1" y="3" width="5" height="1"/><rect x="2" y="4" width="3" height="1"/><rect x="3" y="5" width="1" height="1"/></g></svg>`;
    }
    if (suitIdx === 1) { /* diamond */
      return `<svg width="${px}" height="${px}" viewBox="0 0 7 7" shape-rendering="crispEdges"><g fill="${fill}"><rect x="3" y="0" width="1" height="7"/><rect x="2" y="1" width="3" height="5"/><rect x="1" y="2" width="5" height="3"/><rect x="0" y="3" width="7" height="1"/></g></svg>`;
    }
    if (suitIdx === 3) { /* spade */
      return `<svg width="${px}" height="${px}" viewBox="0 0 7 7" shape-rendering="crispEdges"><g fill="${fill}"><rect x="3" y="0" width="1" height="7"/><rect x="2" y="1" width="3" height="1"/><rect x="1" y="2" width="5" height="2"/><rect x="0" y="3" width="7" height="2"/><rect x="1" y="5" width="2" height="1"/><rect x="4" y="5" width="2" height="1"/><rect x="2" y="6" width="3" height="1"/></g></svg>`;
    }
    return `<svg width="${px}" height="${px}" viewBox="0 0 7 7" shape-rendering="crispEdges"><g fill="${fill}"><rect x="2" y="0" width="3" height="1"/><rect x="1" y="1" width="5" height="2"/><rect x="2" y="3" width="3" height="1"/><rect x="3" y="4" width="1" height="3"/><rect x="1" y="5" width="2" height="1"/><rect x="4" y="5" width="2" height="1"/><rect x="0" y="6" width="7" height="1"/></g></svg>`;
  }

  let state = null;
  let dealNo = 1;
  let selected = null; /* {zone:'col'|'free', index, cardIndex?} */
  let undoStack = [];
  let moves = 0, score = 0, seconds = 0, timerId = null, started = false, finished = false;
  let lastTap = { key: "", time: 0 };

  function msDeal(n) {
    let s = (n >>> 0);
    const rnd = () => { s = (Math.imul(s, 214013) + 2531011) >>> 0; return (s >>> 16) & 0x7fff; };
    const deck = Array.from({ length: 52 }, (_, i) => i);
    const cols = Array.from({ length: 8 }, () => []);
    for (let i = 0; i < 52; i++) {
      const left = 52 - i;
      const j = rnd() % left;
      cols[i % 8].push(cardObj(deck[j]));
      deck[j] = deck[left - 1];
    }
    return cols;
  }
  function cloneState() {
    return {
      cols: state.cols.map(c => c.map(card => ({ ...card }))),
      free: state.free.map(card => card ? { ...card } : null),
      homes: [...state.homes]
    };
  }
  function pushUndo() { undoStack.push({ ...cloneState(), score, moves }); if (undoStack.length > 200) undoStack.shift(); }

  function newGame(no) {
    dealNo = Number(no) || dealNo;
    const cols = msDeal(dealNo);
    state = { cols, free: [null, null, null, null], homes: [0, 0, 0, 0] }; /* homes[suit] = count of cards placed */
    selected = null; undoStack = []; moves = 0; score = 0; seconds = 0; started = false; finished = false;
    stopTimer(); msgEl.textContent = ""; render();
  }

  function totalHome() { return state.homes.reduce((a, b) => a + b, 0); }
  function maxMovableTo(destEmpty) {
    const emptyFree = state.free.filter(c => !c).length;
    const emptyCols = state.cols.filter(c => c.length === 0).length - (destEmpty ? 1 : 0);
    return (emptyFree + 1) * Math.pow(2, Math.max(0, emptyCols));
  }
  function canPlaceOnColumn(card, col) {
    if (!col.length) return true;
    const top = col[col.length - 1];
    return isRed(top) !== isRed(card) && top.rank === card.rank + 1;
  }
  function isSequence(cards) {
    for (let i = 0; i < cards.length - 1; i++) {
      if (isRed(cards[i]) === isRed(cards[i + 1])) return false;
      if (cards[i].rank !== cards[i + 1].rank + 1) return false;
    }
    return true;
  }
  function canPlaceHome(card) {
    return state.homes[card.suit] === card.rank;
  }

  function startTimer() {
    if (started || finished) return;
    started = true;
    timerId = setInterval(() => { seconds++; timeEl.textContent = "시간: " + seconds; }, 1000);
  }
  function stopTimer() { if (timerId) { clearInterval(timerId); timerId = null; } }

  function moveCards(fromZone, fromIndex, cardIndex, toZone, toIndex) {
    /* returns true if moved */
    let moving = [];
    if (fromZone === "col") {
      const col = state.cols[fromIndex];
      if (cardIndex < 0 || cardIndex >= col.length) return false;
      moving = col.slice(cardIndex);
      if (!isSequence(moving)) return false;
    } else if (fromZone === "free") {
      const c = state.free[fromIndex]; if (!c) return false;
      moving = [c];
    } else return false;

    if (toZone === "home") {
      if (moving.length !== 1) return false;
      const card = moving[0];
      if (!canPlaceHome(card)) return false;
      pushUndo();
      if (fromZone === "col") state.cols[fromIndex].pop(); else state.free[fromIndex] = null;
      state.homes[card.suit]++; score += 10; moves++;
      startTimer(); selected = null; msgEl.textContent = ""; render(); checkWin();
      if (window.playClickSfx) window.playClickSfx(true);
      return true;
    }
    if (toZone === "free") {
      if (moving.length !== 1 || state.free[toIndex]) return false;
      pushUndo();
      if (fromZone === "col") state.cols[fromIndex].pop(); else state.free[fromIndex] = null;
      state.free[toIndex] = moving[0]; score = Math.max(0, score - 1); moves++;
      startTimer(); selected = null; render();
      if (window.playClickSfx) window.playClickSfx(true);
      return true;
    }
    if (toZone === "col") {
      if (fromZone === "col" && fromIndex === toIndex) return false;
      const dest = state.cols[toIndex];
      if (!canPlaceOnColumn(moving[0], dest)) return false;
      if (moving.length > maxMovableTo(dest.length === 0)) { msgEl.textContent = "옮길 수 있는 카드 수를 초과했습니다"; return false; }
      pushUndo();
      if (fromZone === "col") state.cols[fromIndex].splice(cardIndex, moving.length);
      else state.free[fromIndex] = null;
      moving.forEach(c => dest.push(c));
      score = Math.max(0, score - 1); moves++;
      startTimer(); selected = null; msgEl.textContent = ""; render();
      if (window.playClickSfx) window.playClickSfx(true);
      return true;
    }
    return false;
  }

  function autoToHome(zone, index, cardIndex) {
    let card = null;
    if (zone === "col") {
      const col = state.cols[index]; if (!col.length) return false;
      if (cardIndex === undefined) cardIndex = col.length - 1;
      if (cardIndex !== col.length - 1) return false;
      card = col[col.length - 1];
    } else if (zone === "free") { card = state.free[index]; if (!card) return false; }
    if (!card || !canPlaceHome(card)) { msgEl.textContent = "홈셀로 옮길 수 없습니다"; return false; }
    return moveCards(zone, index, cardIndex, "home", card.suit);
  }

  function doUndo() {
    if (!undoStack.length) { msgEl.textContent = "되돌릴 수 있는 동작이 없습니다"; return; }
    const s = undoStack.pop();
    state = { cols: s.cols, free: s.free, homes: s.homes }; score = s.score; moves = s.moves;
    selected = null; msgEl.textContent = ""; render();
  }

  function findHint() {
    /* prefer auto-to-home */
    for (let i = 0; i < 4; i++) if (state.free[i] && canPlaceHome(state.free[i])) return { zone: "free", index: i };
    for (let i = 0; i < 8; i++) { const col = state.cols[i]; if (col.length && canPlaceHome(col[col.length - 1])) return { zone: "col", index: i, cardIndex: col.length - 1 }; }
    /* tableau to tableau */
    for (let i = 0; i < 8; i++) {
      const col = state.cols[i]; if (!col.length) continue;
      /* find longest movable sequence ending at top */
      let start = col.length - 1;
      while (start > 0 && isSequence(col.slice(start - 1)) && isRed(col[start - 1]) !== isRed(col[start]) && col[start - 1].rank === col[start].rank + 1) start--;
      for (let j = 0; j < 8; j++) {
        if (i === j) continue;
        if (canPlaceOnColumn(col[start], state.cols[j]) && (state.cols[j].length > 0 || start > 0)) return { zone: "col", index: i, cardIndex: start, toCol: j };
      }
    }
    /* to free cell */
    const emptyFree = state.free.findIndex(c => !c);
    if (emptyFree >= 0) for (let i = 0; i < 8; i++) if (state.cols[i].length) return { zone: "col", index: i, cardIndex: state.cols[i].length - 1, toFree: emptyFree };
    return null;
  }

  function showHint() {
    const hint = findHint(); if (!hint) { msgEl.textContent = "가능한 이동이 없습니다"; return; }
    msgEl.textContent = hint.zone === "free" ? `힌트: 프리셀 ${hint.index + 1} 카드를 홈셀로` : `힌트: ${hint.index + 1}번째 열의 노란 카드를 ${hint.toCol !== undefined ? (hint.toCol + 1) + "번째 열로" : hint.toFree !== undefined ? "프리셀 " + (hint.toFree + 1) + "로" : "홈셀로"}`;
    const el = document.querySelector(`.fc-card[data-zone="${hint.zone}"][data-index="${hint.index}"]${hint.cardIndex !== undefined ? `[data-ci="${hint.cardIndex}"]` : ""}`);
    if (el) { el.classList.add("hint"); setTimeout(() => el.classList.remove("hint"), 1300); }
  }

  function cardHTML(card, zone, index, ci) {
    if (!card) return "";
    const red = isRed(card);
    const top = zone !== "col" || ci === state.cols[index].length - 1;
    return `<div class="fc-card ${red ? "red" : "black"}${selected && selected.zone === zone && selected.index === index && selected.ci === ci ? " selected" : ""}" data-zone="${zone}" data-index="${index}" data-ci="${ci}">
      <span class="rank">${RANKS[card.rank]}</span>
      <span class="suit">${suitSvg(card.suit, 9)}</span>
      <span class="big-suit">${suitSvg(card.suit, 22)}</span>
    </div>`;
  }

  function render() {
    if (!state) return;
    gameNoEl.textContent = "게임 #" + dealNo;
    scoreEl.textContent = "점수: " + score;
    timeEl.textContent = "시간: " + seconds;
    let html = "";
    for (let i = 0; i < 4; i++) {
      const c = state.free[i];
      html += `<div class="fc-slot freecell${selected && selected.zone === "free" && selected.index === i ? " drop-target" : ""}" data-zone="free" data-index="${i}">` +
        (c ? cardHTML(c, "free", i, 0) : `<span class="slot-label">${i + 1}</span>`) + `</div>`;
    }
    for (let s = 0; s < 4; s++) {
      const count = state.homes[s];
      const topCard = count > 0 ? { id: s * 13 + (count - 1), suit: s, rank: count - 1 } : null;
      html += `<div class="fc-slot fc-home" data-zone="home" data-index="${s}">` + (topCard ? cardHTML(topCard, "home", s, 0) : `<span class="slot-label">${SUIT_CHARS[SUITS[s]]}</span>`) + `</div>`;
    }
    topEl.innerHTML = html;

    let t = "";
    for (let i = 0; i < 8; i++) {
      const col = state.cols[i];
      t += `<div class="fc-col${selected ? " drop-target" : ""}" data-zone="col" data-index="${i}"><div class="fc-stack">`;
      if (!col.length) t += `<div class="fc-slot" data-zone="col" data-index="${i}"></div>`;
      else col.forEach((card, ci) => { t += cardHTML(card, "col", i, ci); });
      t += `</div></div>`;
    }
    tabEl.innerHTML = t;
  }

  function handleCardClick(zone, index, ci) {
    if (finished) return;
    if (zone === "home") return;
    const key = zone + ":" + index + ":" + ci, now = Date.now();
    const isDouble = key === lastTap.key && now - lastTap.time < 380;
    lastTap = { key, time: now };
    const col = zone === "col" ? state.cols[index] : null;
    /* if something selected, try moving there first */
    if (selected) {
      if (selected.zone === zone && selected.index === index) { selected = null; render(); return; }
      if (zone === "col") {
        const destLen = state.cols[index].length;
        if (destLen === 0) {
          if (moveCards(selected.zone, selected.index, selected.ci, "col", index)) return;
        } else {
          /* clicked on a card: move onto this column */
          if (moveCards(selected.zone, selected.index, selected.ci, "col", index)) return;
        }
      } else if (zone === "free") {
        if (moveCards(selected.zone, selected.index, selected.ci, "free", index)) return;
      }
    }
    /* selecting a card */
    if (zone === "free") {
      if (isDouble) { autoToHome("free", index); return; }
      selected = { zone: "free", index, ci: 0 }; render(); return;
    }
    if (zone === "col") {
      const c = state.cols[index];
      if (!c.length) return;
      if (ci === c.length - 1) {
        if (isDouble) { if (autoToHome("col", index)) return; }
        selected = { zone: "col", index, ci: c.length - 1 }; render(); return;
      }
      /* multi-card sequence selection */
      const seq = c.slice(ci);
      if (isSequence(seq)) { selected = { zone: "col", index, ci }; render(); }
    }
  }

  function handleSlotClick(zone, index) {
    if (finished) return;
    if (zone === "free") {
      if (selected) moveCards(selected.zone, selected.index, selected.ci, "free", index);
      return;
    }
    if (zone === "home") { if (selected) moveCards(selected.zone, selected.index, selected.ci, "home", index); return; }
    if (zone === "col") {
      if (selected) moveCards(selected.zone, selected.index, selected.ci, "col", index);
      else if (!state.cols[index].length) { /* nothing */ }
    }
  }

  function checkWin() {
    if (totalHome() === 52) {
      finished = true; stopTimer();
      msgEl.textContent = "승리!";
      if (window.playTone) window.playTone([523, 659, 784, 1047, 1319], 0.16, "square");
      saveStats(true);
      playWinAnimation();
      setTimeout(() => alert(`축하합니다! 게임 #${dealNo}을(를) 이겼습니다.\n시간: ${seconds}초 · 점수: ${score}`), 900);
    }
  }
  function saveStats(wonFlag) {
    if (!started && !wonFlag) return;
    try {
      const st = JSON.parse(localStorage.getItem("win98_fc_stats_v1") || "{}");
      st.played = (st.played || 0) + (wonFlag ? 1 : 0);
      if (wonFlag) { st.won = (st.won || 0) + 1; st.streak = (st.streak || 0) + 1; st.bestStreak = Math.max(st.bestStreak || 0, st.streak); st.bestTime = st.bestTime ? Math.min(st.bestTime, seconds) : seconds; }
      localStorage.setItem("win98_fc_stats_v1", JSON.stringify(st));
    } catch {}
  }
  function playWinAnimation() {
    const cards = Array.from(win.querySelectorAll(".fc-card"));
    const target = topEl.querySelector(".fc-slot.fc-home") || topEl;
    const tr = target.getBoundingClientRect();
    cards.forEach((el, i) => {
      const r = el.getBoundingClientRect();
      const ghost = document.createElement("div");
      ghost.className = el.className;
      ghost.innerHTML = el.innerHTML;
      ghost.style.cssText = `position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;z-index:9997;pointer-events:none;transition:transform .55s ease-in, opacity .55s;`;
      document.body.appendChild(ghost);
      setTimeout(() => {
        ghost.style.transform = `translate(${tr.left - r.left}px, ${tr.top - r.top}px) scale(.55)`;
        ghost.style.opacity = "0.2";
      }, 30 + i * 22);
      setTimeout(() => ghost.remove(), 900 + i * 22);
    });
  }

  /* events (delegated) */
  function bindBoard(el) {
    el.addEventListener("click", (e) => {
      const card = e.target.closest(".fc-card");
      const slot = e.target.closest(".fc-slot");
      if (card) {
        const zone = card.dataset.zone, index = +card.dataset.index, ci = +card.dataset.ci;
        if (zone === "home") return;
        handleCardClick(zone, index, ci);
      } else if (slot) {
        handleSlotClick(slot.dataset.zone, +slot.dataset.index);
      } else {
        const col = e.target.closest(".fc-col");
        if (col) handleSlotClick("col", +col.dataset.index);
      }
    });
    el.addEventListener("contextmenu", (e) => e.preventDefault());
    /* swipe up → home */
    let sw = null;
    el.addEventListener("pointerdown", (e) => {
      const card = e.target.closest(".fc-card");
      sw = card ? { x: e.clientX, y: e.clientY, zone: card.dataset.zone, index: +card.dataset.index, ci: +card.dataset.ci } : null;
    });
    el.addEventListener("pointerup", (e) => {
      if (!sw) return;
      const dy = e.clientY - sw.y, dx = e.clientX - sw.x;
      if (dy < -24 && Math.abs(dy) > Math.abs(dx) && sw.zone !== "home") {
        if (sw.zone === "free") autoToHome("free", sw.index); else autoToHome("col", sw.index, sw.ci);
      }
      sw = null;
    });
  }
  bindBoard(topEl); bindBoard(tabEl);

  /* menus */
  const gameMenuBtn = document.getElementById("fcGameMenuBtn"), gameMenu = document.getElementById("fcGameMenu");
  const helpMenuBtn = document.getElementById("fcHelpMenuBtn"), helpMenu = document.getElementById("fcHelpMenu");
  function closeMenus() { gameMenu.classList.remove("open"); helpMenu.classList.remove("open"); }
  gameMenuBtn.onclick = (e) => { e.stopPropagation(); const on = !gameMenu.classList.contains("open"); closeMenus(); if (on) gameMenu.classList.add("open"); };
  helpMenuBtn.onclick = (e) => { e.stopPropagation(); const on = !helpMenu.classList.contains("open"); closeMenus(); if (on) helpMenu.classList.add("open"); };
  document.addEventListener("click", closeMenus);
  gameMenu.onclick = (e) => e.stopPropagation(); helpMenu.onclick = (e) => e.stopPropagation();
  gameMenu.addEventListener("click", (e) => {
    const btn = e.target.closest("button"); if (!btn) return;
    const act = btn.dataset.fc; closeMenus();
    if (act === "new") newGame(dealNo);
    else if (act === "select") {
      const raw = prompt("게임 번호를 입력하세요 (1~1000000):", String(dealNo));
      if (!raw) return;
      const n = parseInt(raw, 10);
      if (!n || n < 1 || n > 1000000) { alert("1에서 1000000 사이의 번호를 입력해 주세요."); return; }
      newGame(n);
    }
    else if (act === "undo") doUndo();
    else if (act === "hint") showHint();
    else if (act === "stats") {
      let st = {}; try { st = JSON.parse(localStorage.getItem("win98_fc_stats_v1") || "{}"); } catch {}
      const pct = st.played ? Math.round((st.won || 0) / st.played * 100) : 0;
      alert(`프리셀 통계\n\n게임 수: ${st.played || 0}\n승리: ${st.won || 0}\n승률: ${pct}%\n연승: ${st.streak || 0} (최고 ${st.bestStreak || 0})\n최고 시간: ${st.bestTime ? st.bestTime + "초" : "기록 없음"}`);
    }
    else if (act === "exit") Api.close();
  });
  helpMenu.addEventListener("click", (e) => {
    const btn = e.target.closest("button"); if (!btn) return;
    const act = btn.dataset.fc; closeMenus();
    if (act === "help") alert("프리셀 (Windows 98)\n\n· 카드를 탭해 선택하고, 옮길 곳(열/프리셀/홈셀)을 탭하세요.\n· 카드를 더블탭하거나 위로 밀면 홈셀로 보냅니다.\n· 프리셀 4칸, 홈셀 4칸, 8개 열로 52장을 옮기세요.\n· 빨강/검정 교대, 내림차순으로 쌓습니다.\n· F2: 새 게임");
    else if (act === "about") alert("프리셀\nWindows 98 스타일 재현\n\n게임 번호로 같은 판을 다시 열 수 있습니다.");
  });
  window.addEventListener("keydown", (e) => {
    if (win.classList.contains("open") && e.key === "F2") { e.preventDefault(); newGame(dealNo); }
  });

  const Api = {
    open() {
      win.classList.add("open");
      taskBtn.classList.remove("hidden"); taskBtn.classList.add("pressed");
      if (!state) newGame(Math.floor(Math.random() * 32000) + 1);
      if (innerWidth < 700) { win.style.position = "fixed"; win.style.left = "4px"; win.style.top = "44px"; win.style.width = "calc(100vw - 8px)"; }
    },
    minimize() { win.classList.remove("open"); taskBtn.classList.remove("pressed"); },
    close() { win.classList.remove("open"); taskBtn.classList.add("hidden"); stopTimer(); }
  };
  window.FreeCell = Api;
  document.getElementById("fcMinBtn").onclick = () => Api.minimize();
  document.getElementById("fcCloseBtn").onclick = () => Api.close();
  taskBtn.onclick = () => { if (win.classList.contains("open")) Api.minimize(); else Api.open(); };
  if (window.makeWin98Draggable) window.makeWin98Draggable(win, win.querySelector(".title-bar"));
})();
