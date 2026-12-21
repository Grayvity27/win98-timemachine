/* ===== Windows 98 Minesweeper ===== */
(function () {
  const win = document.getElementById("mineWindow");
  const boardEl = document.getElementById("msBoard");
  const mineCountEl = document.getElementById("msMineCount");
  const timerEl = document.getElementById("msTimer");
  const smileyUse = document.getElementById("msSmileyUse");
  const statusEl = document.getElementById("msStatusText");
  const flagModeBtn = document.getElementById("msFlagMode");
  const taskBtn = document.getElementById("taskMineBtn");

  const LEVELS = {
    beginner: { rows: 8, cols: 8, mines: 10, label: "초급 8x8 / 10" },
    intermediate: { rows: 16, cols: 16, mines: 40, label: "중급 16x16 / 40" },
    expert: { rows: 16, cols: 30, mines: 99, label: "고급 30x16 / 99" }
  };
  let level = "beginner";
  let cfg = { ...LEVELS.beginner };
  let cells = [], started = false, over = false, won = false, flags = 0, timer = 0, timerId = null, smiley = "smile";
  let flagMode = false;
  let firstMove = true;

  /* 7-segment display */
  const SEG = {
    0: "abcdef", 1: "bc", 2: "abged", 3: "abgcd", 4: "fgbc", 5: "afgcd",
    6: "afgedc", 7: "abc", 8: "abcdefg", 9: "abfgcd", "-": "g", " ": ""
  };
  function segSvgs(str) {
    const digits = String(str).slice(-3).padStart(3, " ");
    let html = "";
    for (const ch of digits) {
      const on = SEG[ch] || "";
      const seg = (id, x, y, w, h, horizontal) => on.includes(id)
        ? `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#ff0000"/>` : "";
      html += `<svg width="13" height="23" viewBox="0 0 13 23" shape-rendering="crispEdges">` +
        `<rect x="0" y="0" width="13" height="23" fill="#000"/>` +
        seg("a", 3, 2, 7, 2, true) + seg("b", 10, 4, 2, 6) + seg("c", 10, 12, 2, 6) +
        seg("d", 3, 17, 7, 2, true) + seg("e", 1, 12, 2, 6) + seg("f", 1, 4, 2, 6) + seg("g", 3, 10, 7, 2, true) +
        `</svg>`;
    }
    return html;
  }
  function updateCounters() {
    const remain = Math.max(-99, cfg.mines - flags);
    mineCountEl.innerHTML = segSvgs(remain);
    timerEl.innerHTML = segSvgs(Math.min(999, timer));
  }
  function setSmiley(which) {
    smiley = which;
    smileyUse.setAttribute("href", "#sm-" + which);
  }
  function updateStatus() {
    statusEl.textContent = won ? "승리! 새 기록을 확인해 보세요." : over ? "지뢰를 밟았습니다. F2로 새 게임." : "";
  }

  function startTimer() {
    stopTimer();
    timerId = setInterval(() => {
      if (over) return;
      timer = Math.min(999, timer + 1);
      updateCounters();
    }, 1000);
  }
  function stopTimer() { if (timerId) { clearInterval(timerId); timerId = null; } }

  function bestKey() { return "win98_ms_best_v1"; }
  function getBest() { try { return JSON.parse(localStorage.getItem(bestKey()) || "{}"); } catch { return {}; } }
  function saveBest(sec) {
    const b = getBest();
    const prev = b[level];
    if (!prev || sec < prev) { b[level] = sec; try { localStorage.setItem(bestKey(), JSON.stringify(b)); } catch {} return true; }
    return false;
  }

  function neighbors(r, c) {
    const out = [];
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      const nr = r + dr, nc = c + dc;
      if (nr >= 0 && nr < cfg.rows && nc >= 0 && nc < cfg.cols) out.push([nr, nc]);
    }
    return out;
  }
  function idx(r, c) { return r * cfg.cols + c; }
  function cellAt(r, c) { return cells[idx(r, c)]; }

  function placeMines(sr, sc) {
    const safe = new Set([idx(sr, sc), ...neighbors(sr, sc).map(([r, c]) => idx(r, c))]);
    const pool = [];
    for (let i = 0; i < cfg.rows * cfg.cols; i++) if (!safe.has(i)) pool.push(i);
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    pool.slice(0, cfg.mines).forEach(i => { cells[i].mine = true; });
    cells.forEach(cell => {
      if (cell.mine) return;
      let n = 0;
      neighbors(cell.r, cell.c).forEach(([r, c]) => { if (cellAt(r, c).mine) n++; });
      cell.adj = n;
    });
  }

  function paintCell(cell) {
    const el = cell.el;
    el.className = "ms-cell" + (cell.revealed ? " revealed" : "") + (cell.state === "flag" ? " flagged" : "") + (cell.state === "q" ? " question" : "") + (cell.revealed && cell.mine ? " mine" : "") + (cell.hit ? " mine-hit" : "") + (cell.wrongFlag ? " wrongflag" : "");
    if (cell.revealed && !cell.mine && cell.adj > 0) {
      el.textContent = String(cell.adj);
      el.className += " ms-num-" + cell.adj;
    } else {
      el.textContent = "";
    }
  }

  function newGame(keepLevel) {
    stopTimer();
    started = false; over = false; won = false; flags = 0; timer = 0; firstMove = true;
    setSmiley("smile"); updateStatus();
    boardEl.innerHTML = "";
    boardEl.style.gridTemplateColumns = `repeat(${cfg.cols}, 16px)`;
    cells = [];
    for (let r = 0; r < cfg.rows; r++) {
      for (let c = 0; c < cfg.cols; c++) {
        const cell = { r, c, mine: false, adj: 0, revealed: false, state: "", el: null, hit: false, wrongFlag: false };
        const el = document.createElement("button");
        el.type = "button"; el.className = "ms-cell"; el.dataset.r = r; el.dataset.c = c;
        el.setAttribute("aria-label", `칸 ${r + 1},${c + 1}`);
        cell.el = el;
        boardEl.appendChild(el);
        cells.push(cell);
      }
    }
    updateCounters();
    updateStatus();
  }

  function revealCell(cell) {
    if (over || cell.revealed || cell.state === "flag") return;
    if (cell.state === "q") { cell.state = ""; paintCell(cell); return; }
    if (!started) {
      started = true;
      placeMines(cell.r, cell.c);
      startTimer();
    }
    if (cell.mine) {
      cell.hit = true; cell.revealed = true; paintCell(cell);
      loseGame();
      return;
    }
    floodReveal(cell);
    checkWin();
  }
  function floodReveal(start) {
    const stack = [start];
    while (stack.length) {
      const cell = stack.pop();
      if (cell.revealed || cell.state === "flag") continue;
      cell.revealed = true; cell.state = "";
      paintCell(cell);
      if (cell.adj === 0) {
        neighbors(cell.r, cell.c).forEach(([r, c]) => {
          const n = cellAt(r, c);
          if (!n.revealed && !n.mine) stack.push(n);
        });
      }
    }
  }
  function toggleFlag(cell) {
    if (over || cell.revealed) return;
    if (cell.state === "") { cell.state = "flag"; flags++; }
    else if (cell.state === "flag") { cell.state = "q"; flags--; }
    else { cell.state = ""; }
    paintCell(cell); updateCounters();
    checkWin();
  }
  function chord(cell) {
    if (over || !cell.revealed || cell.adj <= 0) return;
    const ns = neighbors(cell.r, cell.c).map(([r, c]) => cellAt(r, c));
    const f = ns.filter(n => n.state === "flag").length;
    if (f === cell.adj) ns.forEach(n => { if (!n.revealed && n.state !== "flag") revealCell(n); });
  }

  function loseGame() {
    over = true; stopTimer(); setSmiley("dead"); updateStatus();
    cells.forEach(cell => {
      if (cell.mine && !cell.state) { cell.revealed = true; }
      if (cell.mine && cell.state === "flag") { cell.state = ""; cell.revealed = true; }
      if (!cell.mine && cell.state === "flag") { cell.wrongFlag = true; }
      paintCell(cell);
    });
    if (window.playTone) window.playTone([180, 90, 60], 0.35, "sawtooth");
  }
  function checkWin() {
    if (over) return;
    const total = cfg.rows * cfg.cols;
    const revealed = cells.filter(c => c.revealed && !c.mine).length;
    if (revealed === total - cfg.mines) {
      over = true; won = true; stopTimer(); setSmiley("cool");
      cells.forEach(cell => { if (cell.mine && cell.state !== "flag") { cell.state = "flag"; flags++; paintCell(cell); } });
      updateCounters();
      const isBest = saveBest(timer);
      updateStatus();
      if (window.playTone) window.playTone([523, 659, 784, 1047], 0.18, "square");
      if (isBest) setTimeout(() => alert(`새 최고 기록! ${cfg.label}\n${timer}초`), 120);
    }
  }

  /* events */
  let pressTimer = null, pressCell = null, pressStart = null, longFired = false;
  let lastClickKey = "", lastClickTime = 0;
  boardEl.addEventListener("pointerdown", (e) => {
    const el = e.target.closest(".ms-cell"); if (!el) return;
    const cell = cellAt(+el.dataset.r, +el.dataset.c);
    if (e.button === 2) return;
    pressCell = cell; longFired = false; pressStart = { x: e.clientX, y: e.clientY };
    if (!over && started) setSmiley("ooh");
    if (e.pointerType === "touch") {
      clearTimeout(pressTimer);
      pressTimer = setTimeout(() => {
        longFired = true; toggleFlag(pressCell); setSmiley(over ? smiley : "smile");
      }, 420);
    }
  });
  boardEl.addEventListener("pointermove", (e) => {
    if (pressStart && e.pointerType === "touch" && Math.hypot(e.clientX - pressStart.x, e.clientY - pressStart.y) > 10) clearTimeout(pressTimer);
  });
  boardEl.addEventListener("pointerup", (e) => {
    clearTimeout(pressTimer);
    if (!over && smiley === "ooh") setSmiley("smile");
    if (!pressCell) return;
    if (e.pointerType === "touch") {
      if (longFired) { pressCell = null; return; }
      e.preventDefault();
      const cell = pressCell; pressCell = null;
      if (flagMode) { toggleFlag(cell); return; }
      const key = cell.r + "," + cell.c, now = Date.now();
      if (cell.revealed && cell.adj > 0 && key === lastClickKey && now - lastClickTime < 380) { chord(cell); lastClickTime = 0; return; }
      lastClickKey = key; lastClickTime = now;
      if (!cell.revealed) revealCell(cell); else if (cell.adj > 0) chord(cell);
    } else {
      const cell = pressCell; pressCell = null;
      if (flagMode) { toggleFlag(cell); return; }
      if (cell.revealed && cell.adj > 0) {
        const key = cell.r + "," + cell.c, now = Date.now();
        if (key === lastClickKey && now - lastClickTime < 380) { chord(cell); lastClickTime = 0; return; }
        lastClickKey = key; lastClickTime = now;
        chord(cell);
      } else revealCell(cell);
    }
  });
  boardEl.addEventListener("pointercancel", () => { clearTimeout(pressTimer); pressCell = null; if (smiley === "ooh") setSmiley("smile"); });
  boardEl.addEventListener("contextmenu", (e) => {
    e.preventDefault();
    const el = e.target.closest(".ms-cell"); if (!el) return;
    toggleFlag(cellAt(+el.dataset.r, +el.dataset.c));
  });
  boardEl.addEventListener("dblclick", (e) => {
    const el = e.target.closest(".ms-cell"); if (!el) return;
    const cell = cellAt(+el.dataset.r, +el.dataset.c);
    if (cell.revealed && cell.adj > 0) chord(cell);
  });

  document.getElementById("msSmiley").onclick = () => newGame();
  flagModeBtn.onclick = () => {
    flagMode = !flagMode; flagModeBtn.classList.toggle("active", flagMode);
    flagModeBtn.textContent = "깃발 모드: " + (flagMode ? "ON" : "OFF");
  };

  /* menus */
  const gameMenuBtn = document.getElementById("msGameMenuBtn"), gameMenu = document.getElementById("msGameMenu");
  const helpMenuBtn = document.getElementById("msHelpMenuBtn"), helpMenu = document.getElementById("msHelpMenu");
  function closeMenus() { gameMenu.classList.remove("open"); helpMenu.classList.remove("open"); gameMenuBtn.classList.remove("open"); helpMenuBtn.classList.remove("open"); }
  gameMenuBtn.onclick = (e) => { e.stopPropagation(); const on = !gameMenu.classList.contains("open"); closeMenus(); if (on) { gameMenu.classList.add("open"); gameMenuBtn.classList.add("open"); } };
  helpMenuBtn.onclick = (e) => { e.stopPropagation(); const on = !helpMenu.classList.contains("open"); closeMenus(); if (on) { helpMenu.classList.add("open"); helpMenuBtn.classList.add("open"); } };
  document.addEventListener("click", closeMenus);
  gameMenu.onclick = (e) => e.stopPropagation(); helpMenu.onclick = (e) => e.stopPropagation();

  gameMenu.addEventListener("click", (e) => {
    const btn = e.target.closest("button"); if (!btn) return;
    const act = btn.dataset.ms; closeMenus();
    if (act === "new") newGame();
    else if (act === "beginner" || act === "intermediate" || act === "expert") { level = act; cfg = { ...LEVELS[act] }; newGame(); }
    else if (act === "custom") {
      const r = parseInt(prompt("세로 칸 수 (9~24):", String(cfg.rows)) || "", 10);
      const c = parseInt(prompt("가로 칸 수 (9~30):", String(cfg.cols)) || "", 10);
      const m = parseInt(prompt("지뢰 수:", String(Math.max(10, Math.floor(cfg.rows * cfg.cols * 0.15)))) || "", 10);
      if (!r || !c || !m) return;
      const rows = Math.min(24, Math.max(4, r)), cols = Math.min(30, Math.max(4, c));
      const mines = Math.min(rows * cols - 9, Math.max(1, m));
      level = "custom"; cfg = { rows, cols, mines, label: `사용자 지정 ${cols}x${rows} / ${mines}` }; newGame();
    } else if (act === "records") {
      const b = getBest();
      const fmt = (k) => b[k] ? b[k] + "초" : "기록 없음";
      alert(`최고 기록\n\n초급 (8x8 / 10): ${fmt("beginner")}\n중급 (16x16 / 40): ${fmt("intermediate")}\n고급 (30x16 / 99): ${fmt("expert")}`);
    } else if (act === "exit") Api.close();
  });
  helpMenu.addEventListener("click", (e) => {
    const btn = e.target.closest("button"); if (!btn) return;
    const act = btn.dataset.ms; closeMenus();
    if (act === "help") alert("지뢰 찾기 (Windows 98)\n\n· 탭/클릭: 칸 열기\n· 길게 누르기(또는 우클릭): 깃발 → 물음표 → 없음\n· 열린 숫자 칸을 빠르게 두 번 탭: 주변 자동 열기\n· 첫 번째 칸은 항상 안전합니다.\n· F2: 새 게임");
    else if (act === "about") alert("지뢰 찾기\nWindows 98 스타일 재현\n\n초급 8x8 / 10 · 중급 16x16 / 40 · 고급 30x16 / 99");
  });

  window.addEventListener("keydown", (e) => {
    if (win.classList.contains("open") && e.key === "F2") { e.preventDefault(); newGame(); }
  });

  const Api = {
    open() {
      win.classList.add("open");
      taskBtn.classList.remove("hidden"); taskBtn.classList.add("pressed");
      if (!cells.length) newGame();
      if (innerWidth < 640) {
        win.style.left = "4px"; win.style.top = "44px"; win.style.position = "fixed";
      }
    },
    minimize() { win.classList.remove("open"); taskBtn.classList.remove("pressed"); },
    close() { win.classList.remove("open"); taskBtn.classList.add("hidden"); stopTimer(); },
    reset() { Api.close(); level = "beginner"; cfg = { ...LEVELS.beginner }; newGame(); }
  };
  window.Minesweeper = Api;
  document.getElementById("mineMinBtn").onclick = () => Api.minimize();
  document.getElementById("mineCloseBtn").onclick = () => Api.close();
  taskBtn.onclick = () => { if (win.classList.contains("open")) Api.minimize(); else Api.open(); };
  if (window.makeWin98Draggable) window.makeWin98Draggable(win, win.querySelector(".title-bar"));
})();
