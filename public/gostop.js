/* ===== 🎴 맞고 (고스톱) — Win98 retro 1:1 Go-Stop =====
   48장 화투(12달 × 4장)로 컴퓨터와 1:1 맞고를 칩니다.
   - 손패 10장씩 · 바닥(깔린 패) 20장 · 더미 8장
   - 뻑(설사) / 쪽 / 따닥 / 쓸 / 폭탄 / 쌍피 / 고도리 / 홍단·청단·초단 / 고·스톱 / 피박·광박·멍따·고박·나가리
   - 바닥에 같은 달 패가 2장이면 가져올 패를 고르고, 7점 이상이면 고/스톱을 고릅니다. */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const win = $("gostopWindow");
  if (!win) return;
  const taskBtn = $("taskGostopBtn");

  const KIND_NAME = { g: "광", y: "열끗", d: "띠", p: "피", pp: "쌍피" };
  const KIND_ORDER = { g: 0, y: 1, d: 2, pp: 3, p: 4 };
  const VALUE = { g: 14, y: 8, d: 7, pp: 4, p: 2 };
  const RIBBON = { 1: "홍단", 2: "홍단", 3: "홍단", 4: "초단", 5: "초단", 7: "초단", 6: "청단", 9: "청단", 10: "청단", 12: "비띠" };
  const BG = { 1: "#e7f3e3", 2: "#fdeaf1", 3: "#fde6ef", 4: "#eee7fb", 5: "#e3f1fd", 6: "#ffe6e3", 7: "#ffe5e1", 8: "#fff5d6", 9: "#fff2cf", 10: "#ffe7d1", 11: "#f0e3cd", 12: "#dde3ee" };
  const GO_MIN = 7;

  let G = null;
  let session = { me: 0, ai: 0, round: 1, nagari: 0 };
  let timers = [];
  let uidSeq = 1;

  function later(fn, ms) {
    const t = setTimeout(() => { timers = timers.filter((x) => x !== t); fn(); }, ms);
    timers.push(t);
    return t;
  }
  function clearTimers() { timers.forEach((t) => clearTimeout(t)); timers = []; }

  /* ---------- real recorded hwatu "탁! 착!" sounds (Freesound, CC0) ----------
     hwatu-hit.mp3  ← "Card Slap1" by mmarin2358 (freesound.org/s/774754, CC0) — 책상에 화투패를 탁! 내려치는 소리
     hwatu-flip.mp3 ← "flipCard.wav" by Splashdust (freesound.org/s/84322, CC0) — 패를 착! 뒤집는 소리 */
  const SFX_SRC = { hit: "/gostop/hwatu-hit.mp3", flip: "/gostop/hwatu-flip.mp3" };
  const sfxPools = { hit: [], flip: [] };
  const sfxIdx = { hit: 0, flip: 0 };
  let sfxInit = false, sfxUnlocked = false;
  function initSfx() {
    if (sfxInit) return;
    sfxInit = true;
    for (const kind of ["hit", "flip"]) {
      for (let i = 0; i < 3; i++) {
        try { const a = new Audio(SFX_SRC[kind]); a.preload = "auto"; sfxPools[kind].push(a); } catch {}
      }
    }
  }
  function sfxAllowed() { return !(window.isSfxOn && !window.isSfxOn()); }
  function unlockHwatuSfx() {
    if (sfxUnlocked) return;
    sfxUnlocked = true;
    try {
      initSfx();
      for (const kind of ["hit", "flip"]) {
        for (const a of sfxPools[kind]) {
          try { a.muted = true; } catch {}
          const p = a.play();
          const done = () => { try { a.pause(); a.currentTime = 0; } catch {} a.muted = false; };
          if (p && p.then) p.then(done).catch(() => { a.muted = false; });
          else done();
        }
      }
    } catch {}
  }
  function playHwatuSfx(kind, opts) {
    if (!sfxAllowed()) return;
    try {
      initSfx();
      const pool = sfxPools[kind];
      if (!pool || !pool.length) return;
      const a = pool[sfxIdx[kind]++ % pool.length];
      try { a.muted = false; a.currentTime = 0; } catch {}
      a.volume = (opts && opts.volume !== undefined) ? opts.volume : 1;
      a.playbackRate = kind === "hit" ? (0.95 + Math.random() * 0.09) : (0.97 + Math.random() * 0.06);
      const p = a.play();
      if (p && p.catch) p.catch(() => {});
    } catch {}
  }
  function playHitDouble() { playHwatuSfx("hit"); setTimeout(() => playHwatuSfx("hit"), 58); }

  /* ---------- deck ---------- */
  function buildDeck() {
    const out = [];
    const add = (m, k, a) => { CARD_ART_KEYS.add(a); out.push({ uid: "c" + (uidSeq++), m, k, a }); };
    // 1~10월: 광/열끗/띠 중 해당 패 1장 + 피 2장(피 두 장은 그림이 다르다: p1 / p2)
    add(1, "g", "01-g"); add(1, "d", "01-d"); add(1, "p", "01-p1"); add(1, "p", "01-p2");
    add(2, "y", "02-y"); add(2, "d", "02-d"); add(2, "p", "02-p1"); add(2, "p", "02-p2");
    add(3, "g", "03-g"); add(3, "d", "03-d"); add(3, "p", "03-p1"); add(3, "p", "03-p2");
    add(4, "y", "04-y"); add(4, "d", "04-d"); add(4, "p", "04-p1"); add(4, "p", "04-p2");
    add(5, "y", "05-y"); add(5, "d", "05-d"); add(5, "p", "05-p1"); add(5, "p", "05-p2");
    add(6, "y", "06-y"); add(6, "d", "06-d"); add(6, "p", "06-p1"); add(6, "p", "06-p2");
    add(7, "y", "07-y"); add(7, "d", "07-d"); add(7, "p", "07-p1"); add(7, "p", "07-p2");
    add(8, "g", "08-g"); add(8, "y", "08-y"); add(8, "p", "08-p1"); add(8, "p", "08-p2");
    add(9, "y", "09-y"); add(9, "d", "09-d"); add(9, "p", "09-p1"); add(9, "p", "09-p2");
    add(10, "y", "10-y"); add(10, "d", "10-d"); add(10, "p", "10-p1"); add(10, "p", "10-p2");
    add(11, "g", "11-g"); add(11, "pp", "11-pp"); add(11, "p", "11-p1"); add(11, "p", "11-p2");
    add(12, "g", "12-g"); add(12, "y", "12-y"); add(12, "d", "12-d"); add(12, "pp", "12-pp");
    return out;
  }
  function shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  /* ---------- authentic hwatu 48-card art ----------
     Wikimedia Commons "SVG Hwatu (with Japanese-style artwork)" 48장 세트 (만든이 Mliu92, CC BY-SA 4.0)
     /gostop/cards/01-g.svg ~ 12-pp.svg : 월(01~12)-종류(g 광 / y 열끗 / d 띠 / pp 쌍피 / p1·p2 피) */
  const CARD_ART_KEYS = new Set();
  function artURL(card) {
    return "/gostop/cards/" + card.a + ".svg";
  }
  function artHTML(card) {
    return `<img class="hw-art-img" src="${artURL(card)}" alt="" draggable="false" decoding="async" onerror="this.style.display='none'">`;
  }
  let artPreloaded = false;
  function preloadArt() {
    if (artPreloaded) return;
    artPreloaded = true;
    CARD_ART_KEYS.forEach((key) => { try { const im = new Image(); im.src = "/gostop/cards/" + key + ".svg"; } catch {} });
  }

  function kindLabel(card) {
    if (card.k === "d") return RIBBON[card.m] || "띠";
    return KIND_NAME[card.k];
  }
  function monthLabel(card) {
    return `${card.m}월 ${kindLabel(card)}${card.k === "pp" ? " ×2" : ""}`;
  }
  function cardHTML(card, extra, tag) {
    const t = tag || "div";
    const rib = card.k === "d" ? ({ "홍단": " rib-hong", "초단": " rib-cho", "청단": " rib-cheong", "비띠": " rib-bi" }[RIBBON[card.m]] || "") : "";
    const cls = `hw-card m${card.m} k-${card.k}${rib}${extra ? " " + extra : ""}`;
    const inner = `<span class="hw-art">${artHTML(card)}</span><span class="hw-mnum">${card.m}</span><span class="hw-kind">${kindLabel(card)}</span>`;
    if (t === "button") {
      return `<button type="button" class="${cls}" data-uid="${card.uid}" aria-label="${monthLabel(card)}">${inner}</button>`;
    }
    return `<div class="${cls}" data-uid="${card.uid}" aria-label="${monthLabel(card)}">${inner}</div>`;
  }

  /* ---------- score ---------- */
  function calcScore(cards) {
    const gwang = cards.filter((c) => c.k === "g");
    const yeol = cards.filter((c) => c.k === "y");
    const tti = cards.filter((c) => c.k === "d");
    const piPips = cards.reduce((s, c) => s + (c.k === "pp" ? 2 : c.k === "p" ? 1 : 0), 0);
    const parts = [];
    let gwangPts = 0;
    if (gwang.length === 5) { gwangPts = 15; parts.push("오광 15점"); }
    else if (gwang.length === 4) { gwangPts = 4; parts.push("4광 4점"); }
    else if (gwang.length === 3) {
      if (gwang.some((c) => c.m === 12)) { gwangPts = 2; parts.push("비광 3광 2점"); }
      else { gwangPts = 3; parts.push("3광 3점"); }
    }
    let yeolPts = 0;
    if (yeol.length >= 5) { yeolPts += yeol.length - 4; parts.push(`열끗 ${yeol.length}장 ${yeol.length - 4}점`); }
    const godori = [2, 4, 8].every((m) => yeol.some((c) => c.m === m));
    if (godori) { yeolPts += 5; parts.push("고도리 5점"); }
    let ttiPts = 0;
    if (tti.length >= 5) { ttiPts += tti.length - 4; parts.push(`띠 ${tti.length}장 ${tti.length - 4}점`); }
    const hasD = (m) => tti.some((c) => c.m === m);
    if ([1, 2, 3].every(hasD)) { ttiPts += 3; parts.push("홍단 3점"); }
    if ([6, 9, 10].every(hasD)) { ttiPts += 3; parts.push("청단 3점"); }
    if ([4, 5, 7].every(hasD)) { ttiPts += 3; parts.push("초단 3점"); }
    let piPts = 0;
    if (piPips >= 10) { piPts = piPips - 9; parts.push(`피 ${piPips}장 ${piPts}점`); }
    const total = gwangPts + yeolPts + ttiPts + piPts;
    return {
      total, parts, gwang: gwang.length, yeol: yeol.length, tti: tti.length, piPips,
      hasPi: piPts > 0, hasGwang: gwangPts > 0, hasMeong: yeol.length >= 7
    };
  }
  function applyGo(base, gc) {
    if (gc === 0) return base;
    if (gc === 1) return base + 1;
    if (gc === 2) return base + 2;
    return (base + gc) * Math.pow(2, gc - 2);
  }
  function computeFinal(winner) {
    const loser = winner === "me" ? "ai" : "me";
    const sc = calcScore(G.taken[winner]);
    const lsc = calcScore(G.taken[loser]);
    const notes = [];
    let s = sc.total;
    const gc = G.goCount[winner];
    if (gc === 1) { s += 1; notes.push("1고 +1"); }
    else if (gc === 2) { s += 2; notes.push("2고 +2"); }
    else if (gc >= 3) { const m = Math.pow(2, gc - 2); s = (s + gc) * m; notes.push(`${gc}고 ×${m}`); }
    let mult = 1;
    if (sc.hasPi && lsc.piPips <= 7) { mult *= 2; notes.push("피박 ×2"); }
    if (sc.hasGwang && lsc.gwang === 0) { mult *= 2; notes.push("광박 ×2"); }
    if (sc.hasMeong) { mult *= 2; notes.push("멍따 ×2"); }
    if (G.mult > 1) { mult *= G.mult; notes.push(`흔들기·폭탄 ×${G.mult}`); }
    if (G.goCount[loser] > 0) { mult *= 2; notes.push("고박 ×2"); }
    if (session.nagari > 0) { const nm = Math.pow(2, session.nagari); mult *= nm; notes.push(`나가리 ${session.nagari}판 ×${nm}`); }
    return { sc, lsc, base: sc.total, mult, notes, final: s * mult };
  }

  /* ---------- helpers ---------- */
  function removeFromBoard(card) { const i = G.board.findIndex((c) => c.uid === card.uid); if (i >= 0) G.board.splice(i, 1); }
  function removeFromHand(p, card) { const a = G.hand[p]; const i = a.findIndex((c) => c.uid === card.uid); if (i >= 0) a.splice(i, 1); }
  function removeFromTaken(p, card) { const a = G.taken[p]; const i = a.findIndex((c) => c.uid === card.uid); if (i >= 0) a.splice(i, 1); }
  function takeCards(p, cards) { for (const c of cards) if (!G.taken[p].some((x) => x.uid === c.uid)) G.taken[p].push(c); }
  function steal(toP, n, msg) {
    const fromP = toP === "me" ? "ai" : "me";
    const pool = G.taken[fromP].filter((c) => c.k === "p" || c.k === "pp");
    pool.sort((a, b) => (a.k === "pp" ? 1 : 0) - (b.k === "pp" ? 1 : 0));
    let got = 0;
    for (const c of pool) {
      if (got >= n) break;
      removeFromTaken(fromP, c);
      G.taken[toP].push(c);
      got++;
    }
    if (msg) {
      setMsg(got ? msg : msg.replace(/[!！].*$/, "") + " (상대 피 없음)");
      flashNote(msg);
    }
    return got;
  }
  function pickBest(cards) {
    return cards.slice().sort((a, b) => (VALUE[b.k] - VALUE[a.k]) || (a.m - b.m))[0];
  }

  /* ---------- message / notes ---------- */
  function setMsg(t) { const el = $("gsMsg"); if (el) el.textContent = t; }
  let noteTimer = 0;
  function flashNote(t) {
    const el = $("gsNote");
    if (!el) return;
    el.textContent = t;
    el.classList.add("show");
    clearTimeout(noteTimer);
    noteTimer = setTimeout(() => el.classList.remove("show"), 1500);
  }

  /* ---------- game setup ---------- */
  function newRound() {
    clearTimers();
    hideSheet();
    const all = shuffle(buildDeck());
    /* 패 돌리는 소리 (착-착-착) */
    playHwatuSfx("flip", { volume: 0.85 }); later(() => playHwatuSfx("flip", { volume: 0.8 }), 70); later(() => playHwatuSfx("flip", { volume: 0.75 }), 140);
    const handMe = all.splice(0, 10);
    const handAi = all.splice(0, 10);
    const board = all.splice(0, 20);
    const deck = all;
    const sortHand = (a) => a.slice().sort((x, y) => x.m - y.m || KIND_ORDER[x.k] - KIND_ORDER[y.k]);
    G = {
      deck, board, hand: { me: sortHand(handMe), ai: sortHand(handAi) }, taken: { me: [], ai: [] },
      turn: "me", phase: "play", goCount: { me: 0, ai: 0 }, lastGoScore: { me: 0, ai: 0 },
      mult: 1, beok: null, pendedPlaced: null, turnCtx: null, pendingFlips: 0, clearedDone: false, pick: null, result: null
    };
    session.round = session.round || 1;
    const ctMe = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].find((m) => G.hand.me.filter((c) => c.m === m).length === 4);
    const ctAi = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].find((m) => G.hand.ai.filter((c) => c.m === m).length === 4);
    if (ctMe || ctAi) {
      const w = ctMe ? "me" : "ai";
      const m = ctMe || ctAi;
      const final = 10;
      session[w] += final;
      G.phase = "over";
      G.result = { winner: w, chongtong: true, final, notes: [`${m}월 패 4장 총통! ${w === "me" ? "내가" : "컴퓨터가"} 바로 승리`], sc: { parts: [] }, mult: 1 };
      session.round++;
      render();
      showResultSheet(G.result);
      return;
    }
    startTurn();
  }

  function startTurn() {
    if (!G || G.phase === "over") return;
    G.clearedDone = false; G.turnCtx = null; G.pendedPlaced = null; G.pendingFlips = 0; G.pick = null;
    if (!G.hand[G.turn].length) {
      const other = G.turn === "me" ? "ai" : "me";
      if (!G.hand[other].length) { gameOverNoStop(); return; }
      G.turn = other;
    }
    if (G.turn === "me") {
      G.phase = "play";
      setMsg("내 차례 — 손패를 누르세요");
      render();
    } else {
      G.phase = "ai";
      setMsg("컴퓨터 차례...");
      render();
      later(aiPlay, 750);
    }
  }

  /* ---------- player hand card ---------- */
  function mePlayCard(uid) {
    if (!G || G.phase !== "play" || G.turn !== "me") return;
    const idx = G.hand.me.findIndex((c) => c.uid === uid);
    if (idx < 0) return;
    const card = G.hand.me[idx];
    const handSame = G.hand.me.filter((c) => c.m === card.m);
    const boardSame = G.board.filter((c) => c.m === card.m);
    if (handSame.length >= 3 && boardSame.length === 1) { doBomb("me", card.m); return; }
    playHwatuSfx("hit");
    if (boardSame.length === 1 || boardSame.length >= 3) setTimeout(() => playHwatuSfx("hit"), 58);
    removeFromHand("me", card);
    if (!boardSame.length) {
      G.board.push(card);
      G.pendedPlaced = card;
      G.turnCtx = { handCard: card, handMatchedMonth: 0 };
      G.phase = "anim";
      setMsg(`${monthLabel(card)}를 바닥에 내려놓습니다`);
      render();
      later(() => flipDeck("me"), 560);
    } else if (boardSame.length === 1) {
      removeFromBoard(boardSame[0]);
      takeCards("me", [card, boardSame[0]]);
      G.turnCtx = { handCard: card, handMatchedMonth: card.m, captured: [card, boardSame[0]] };
      G.phase = "anim";
      setMsg(`${monthLabel(card)} — ${boardSame[0].m}월 ${kindLabel(boardSame[0])}와 짝!`);
      render();
      later(() => flipDeck("me"), 560);
    } else if (boardSame.length === 2) {
      G.phase = "pick";
      G.pick = { by: "me", card, options: boardSame.slice(), source: "hand" };
      setMsg("같은 달 패가 2장! 가져올 패를 고르세요");
      render();
      showPickSheet(boardSame, "바닥에 같은 달 패가 2장 있어요 — 가져올 패를 고르세요");
    } else {
      /* 바닥에 3장(뻑) → 4장 모두 가져옴 */
      const owner = G.beok && G.beok.month === card.m ? G.beok.owner : null;
      for (const c of boardSame) removeFromBoard(c);
      takeCards("me", [card, ...boardSame]);
      if (G.beok && G.beok.month === card.m) G.beok = null;
      if (owner) steal("me", owner === "me" ? 2 : 1, owner === "me" ? "자뻑! 피 2장을 뺏어옵니다!" : "뻑을 먹었습니다! 피 한 장!");
      G.turnCtx = { handCard: card, handMatchedMonth: 0 };
      G.phase = "anim";
      setMsg(`${monthLabel(card)} — 바닥 3장과 함께 4장 모두 가져옵니다!`);
      render();
      later(() => flipDeck("me"), 560);
    }
  }

  function choosePickOption(uid) {
    if (!G || G.phase !== "pick" || !G.pick) return;
    const opt = G.pick.options.find((c) => c.uid === uid);
    if (!opt) return;
    const { by, card, source } = G.pick;
    G.pick = null;
    hideSheet();
    playHwatuSfx("hit");
    removeFromBoard(opt);
    takeCards(by, [card, opt]);
    G.phase = "anim";
    if (source === "hand") {
      G.turnCtx = { handCard: card, handMatchedMonth: 0, twoOnBoardMonth: card.m };
      setMsg(`${monthLabel(card)} — ${opt.m}월 ${kindLabel(opt)}를 가져옵니다`);
      render();
      later(() => flipDeck(by), 520);
    } else {
      setMsg(`뒤집힌 ${monthLabel(card)} — ${opt.m}월 ${kindLabel(opt)}를 가져옵니다`);
      render();
      later(() => finishFlip(by), 520);
    }
  }

  /* ---------- bomb ---------- */
  function doBomb(player, month) {
    if (!G || G.turn !== player) return;
    const handCards = G.hand[player].filter((c) => c.m === month).slice(0, 3);
    const boardCard = G.board.find((c) => c.m === month);
    if (handCards.length < 3 || !boardCard) return;
    playHitDouble();
    for (const c of handCards) removeFromHand(player, c);
    removeFromBoard(boardCard);
    takeCards(player, [...handCards, boardCard]);
    G.mult *= 2;
    steal(player, 1, "💣 폭탄! " + month + "월 4장을 한꺼번에 먹고 피 한 장! (판 점수 ×2)");
    G.phase = "anim";
    G.pendingFlips = 2;
    G.turnCtx = { handCard: handCards[0], handMatchedMonth: 0 };
    setMsg(player === "me" ? `💣 폭탄! ${month}월 4장 획득 — 더미를 두 번 뒤집습니다` : `컴퓨터 💣 폭탄! ${month}월 4장 획득`);
    render();
    later(() => flipDeck(player), 650);
  }

  /* ---------- deck flip ---------- */
  function flipDeck(player) {
    if (!G || G.phase === "over") return;
    if (!G.deck.length) { finishFlip(player); return; }
    playHwatuSfx("flip");
    const card = G.deck.pop();
    const ctx = G.turnCtx || {};
    const isLast = G.deck.length === 0 && !G.hand.me.length && !G.hand.ai.length;
    setMsg(`${card.m}월 ${kindLabel(card)} 뒤집힘!`);

    /* 뻑: 낸 패로 바닥 패를 먹었는데 뒤집은 패도 같은 달 → 세 장을 바닥에 쌓음 */
    if (ctx.handMatchedMonth && card.m === ctx.handMatchedMonth && ctx.captured) {
      const pair = ctx.captured;
      for (const c of pair) removeFromTaken(player, c);
      G.board.push(pair[0], pair[1], card);
      G.beok = { month: card.m, owner: player };
      ctx.captured = null; ctx.handMatchedMonth = 0;
      setMsg(player === "me" ? `뻑! ${card.m}월 세 장이 바닥에 쌓였습니다` : `컴퓨터 뻑! ${card.m}월 세 장이 바닥에 쌓였습니다`);
      flashNote("뻑! (설사) 세 장이 바닥에 쌓임");
      render();
      later(() => finishFlip(player), 750);
      return;
    }

    const matches = G.board.filter((c) => c.m === card.m);
    if (matches.length === 0) {
      G.board.push(card);
      render();
      later(() => finishFlip(player), 560);
    } else if (matches.length === 1) {
      const m = matches[0];
      removeFromBoard(m);
      takeCards(player, [m, card]);
      if (G.pendedPlaced && G.pendedPlaced.uid === m.uid) {
        if (!isLast) steal(player, 1, player === "me" ? "쪽! 낸 패와 뒤집힌 패가 짝 — 피 한 장!" : "컴퓨터 쪽! 피 한 장을 가져갑니다");
      } else if (ctx.twoOnBoardMonth === card.m) {
        if (!isLast) steal(player, 1, player === "me" ? "따닥! 네 장 모두 가져오고 피 한 장!" : "컴퓨터 따닥! 피 한 장을 가져갑니다");
      }
      setMsg(`${card.m}월 ${kindLabel(card)} — 바닥의 ${kindLabel(m)}와 짝!`);
      render();
      later(() => finishFlip(player), 620);
    } else if (matches.length === 2) {
      if (player === "me") {
        G.phase = "pick";
        G.pick = { by: "me", card, options: matches.slice(), source: "deck" };
        setMsg("뒤집힌 패로 가져올 패를 고르세요");
        render();
        showPickSheet(matches, "뒤집힌 패와 같은 달 패가 2장 — 가져올 패를 고르세요");
      } else {
        const best = pickBest(matches);
        removeFromBoard(best);
        takeCards("ai", [card, best]);
        setMsg(`컴퓨터가 ${card.m}월 ${kindLabel(best)}를 가져갑니다`);
        render();
        later(() => finishFlip("ai"), 620);
      }
    } else {
      /* 바닥 3장(뻑) 마지막 패 */
      const owner = G.beok && G.beok.month === card.m ? G.beok.owner : null;
      for (const c of matches) removeFromBoard(c);
      takeCards(player, [card, ...matches]);
      if (G.beok && G.beok.month === card.m) G.beok = null;
      if (owner) steal(player, owner === player ? 2 : 1, owner === player ? "자뻑! 피 2장!" : (player === "me" ? "뻑을 먹었습니다! 피 한 장!" : "컴퓨터가 뻑을 먹었습니다! 피 한 장"));
      setMsg(`${card.m}월 ${kindLabel(card)} — 쌓인 4장을 모두 가져갑니다!`);
      render();
      later(() => finishFlip(player), 700);
    }
  }

  function finishFlip(player) {
    if (!G || G.phase === "over") return;
    if (G.pendingFlips > 0) {
      G.pendingFlips--;
      G.turnCtx = {};
      later(() => flipDeck(player), 560);
      return;
    }
    finishTurn(player);
  }

  /* ---------- end of turn ---------- */
  function finishTurn(player) {
    if (!G || G.phase === "over") return;
    if (G.board.length === 0 && !G.clearedDone) {
      G.clearedDone = true;
      steal(player, 1, player === "me" ? "쓸! 바닥을 모두 가져왔습니다 — 피 한 장!" : "컴퓨터 쓸! 피 한 장을 가져갑니다");
      render();
    }
    const sc = calcScore(G.taken[player]);
    const bothEmpty = !G.hand.me.length && !G.hand.ai.length;
    if (sc.total >= GO_MIN && sc.total > G.lastGoScore[player]) {
      if (bothEmpty || !G.hand[player].length) { settle(player, "stop"); return; }
      if (player === "me") {
        G.phase = "go";
        render();
        showGoSheet(sc);
        return;
      }
      G.phase = "anim";
      render();
      later(() => aiGoDecision(sc), 800);
      return;
    }
    if (bothEmpty) { gameOverNoStop(); return; }
    advanceTurn(player);
  }

  function advanceTurn(from) {
    if (!G || G.phase === "over") return;
    G.clearedDone = false; G.turnCtx = null; G.pendedPlaced = null; G.pendingFlips = 0; G.pick = null;
    let next = from === "me" ? "ai" : "me";
    if (!G.hand[next].length) {
      if (!G.hand[from].length) { gameOverNoStop(); return; }
      next = from;
    }
    G.turn = next;
    startTurn();
  }

  /* ---------- AI ---------- */
  function aiPlay() {
    if (!G || G.phase !== "ai" || G.turn !== "ai") return;
    const hand = G.hand.ai;
    if (!hand.length) { advanceTurn("me"); return; }
    for (const c of hand) {
      const same = hand.filter((x) => x.m === c.m);
      if (same.length >= 3 && G.board.filter((b) => b.m === c.m).length === 1) { doBomb("ai", c.m); return; }
    }
    let best = null, bestVal = -1;
    for (const c of hand) {
      const ms = G.board.filter((b) => b.m === c.m);
      if (ms.length) {
        const val = Math.max(...ms.map((b) => VALUE[b.k])) * 10 + VALUE[c.k];
        if (val > bestVal) { bestVal = val; best = c; }
      }
    }
    if (!best) {
      const sorted = hand.slice().sort((a, b) => (VALUE[a.k] - VALUE[b.k]) || (b.m - a.m));
      best = sorted[0];
    }
    aiPlayCard(best);
  }
  function aiPlayCard(card) {
    removeFromHand("ai", card);
    const matches = G.board.filter((c) => c.m === card.m);
    playHwatuSfx("hit");
    if (matches.length === 1 || matches.length >= 3) setTimeout(() => playHwatuSfx("hit"), 58);
    G.phase = "anim";
    setMsg(`컴퓨터가 ${monthLabel(card)}를 냅니다`);
    if (!matches.length) {
      G.board.push(card);
      G.pendedPlaced = card;
      G.turnCtx = { handCard: card, handMatchedMonth: 0 };
      render();
      later(() => flipDeck("ai"), 650);
    } else if (matches.length === 1) {
      removeFromBoard(matches[0]);
      takeCards("ai", [card, matches[0]]);
      G.turnCtx = { handCard: card, handMatchedMonth: card.m, captured: [card, matches[0]] };
      render();
      later(() => flipDeck("ai"), 650);
    } else if (matches.length === 2) {
      const pick = pickBest(matches);
      removeFromBoard(pick);
      takeCards("ai", [card, pick]);
      G.turnCtx = { handCard: card, handMatchedMonth: 0, twoOnBoardMonth: card.m };
      render();
      later(() => flipDeck("ai"), 650);
    } else {
      const owner = G.beok && G.beok.month === card.m ? G.beok.owner : null;
      for (const c of matches) removeFromBoard(c);
      takeCards("ai", [card, ...matches]);
      if (G.beok && G.beok.month === card.m) G.beok = null;
      if (owner) steal("ai", owner === "ai" ? 2 : 1, owner === "ai" ? "컴퓨터 자뻑! 피 2장" : "컴퓨터가 뻑을 먹었습니다! 피 한 장");
      G.turnCtx = { handCard: card, handMatchedMonth: 0 };
      render();
      later(() => flipDeck("ai"), 650);
    }
  }
  function aiGoDecision(sc) {
    if (!G || G.phase === "over") return;
    if (!G.hand.ai.length) { settle("ai", "stop"); return; }
    let go = false;
    if (sc.total < 9) go = true;
    else if (sc.total < 12 && Math.random() < 0.3) go = true;
    if (G.goCount.ai >= 2) go = false;
    if (go) {
      G.goCount.ai++;
      G.lastGoScore.ai = sc.total;
      setMsg(`컴퓨터: "고!" (${G.goCount.ai}고)`);
      flashNote(`컴퓨터 고! (${G.goCount.ai}고)`);
      render();
      later(() => advanceTurn("ai"), 850);
    } else {
      setMsg("컴퓨터가 스톱했습니다!");
      render();
      later(() => settle("ai", "stop"), 750);
    }
  }

  /* ---------- go / stop (player) ---------- */
  function meGo() {
    if (!G || G.phase !== "go") return;
    hideSheet();
    G.goCount.me++;
    G.lastGoScore.me = calcScore(G.taken.me).total;
    setMsg(`고! (${G.goCount.me}고) — 계속합니다`);
    flashNote(`고! (${G.goCount.me}고)`);
    advanceTurn("me");
  }
  function meStop() {
    if (!G || G.phase !== "go") return;
    hideSheet();
    settle("me", "stop");
  }

  /* ---------- settlement ---------- */
  function settle(winner, reason) {
    if (!G) return;
    clearTimers();
    G.phase = "over";
    const r = computeFinal(winner);
    session[winner] += r.final;
    if (session.nagari > 0) session.nagari = 0;
    session.round++;
    G.result = { winner, reason, ...r };
    setMsg(winner === "me" ? `🎉 이겼습니다! +${r.final}점` : `컴퓨터 승리 (+${r.final}점)`);
    render();
    showResultSheet(G.result);
  }
  function nagari() {
    clearTimers();
    G.phase = "over";
    session.nagari++;
    session.round++;
    G.result = { nagari: true };
    setMsg("나가리! 아무도 스톱하지 못했습니다 — 다음 판 점수 ×2");
    render();
    showNagariSheet();
  }
  function gameOverNoStop() {
    if (!G) return;
    const sm = calcScore(G.taken.me).total, sa = calcScore(G.taken.ai).total;
    if (sm < GO_MIN && sa < GO_MIN) { nagari(); return; }
    if (sm === sa) { nagari(); return; }
    settle(sm > sa ? "me" : "ai", "auto");
  }

  /* ---------- sheets ---------- */
  function showSheet(html) {
    const sheet = $("gsSheet"), box = $("gsSheetBox");
    if (!sheet || !box) return;
    box.innerHTML = html;
    sheet.classList.add("open");
  }
  function hideSheet() {
    const sheet = $("gsSheet");
    if (sheet) sheet.classList.remove("open");
  }
  function showPickSheet(options, title) {
    showSheet(`<div class="gs-sheet-title">${title}</div>
      <div class="gs-pick-row">${options.map((c) => `<button type="button" class="gs-pick-btn" data-uid="${c.uid}">${cardHTML(c, "pick")}<span>${monthLabel(c)}</span></button>`).join("")}</div>`);
    const box = $("gsSheetBox");
    box.querySelectorAll(".gs-pick-btn").forEach((b) => { b.onclick = () => choosePickOption(b.dataset.uid); });
  }
  function showGoSheet(sc) {
    const stop = computeFinal("me");
    const nxt = G.goCount.me + 1;
    const goPreview = applyGo(sc.total, nxt);
    const opp = calcScore(G.taken.ai).total;
    showSheet(`<div class="gs-sheet-title">🎉 ${sc.total}점 달성!</div>
      <div class="gs-breakdown">${sc.parts.map((p) => `<span>${p}</span>`).join("")}</div>
      <div class="gs-go-info">
        <div>🛑 <b>스톱</b>하면 지금 바로 승리 — <b>${stop.final}점</b>${stop.notes.length ? ` <small>(${stop.notes.join(", ")})</small>` : ""}</div>
        <div>🔥 <b>고</b>(${nxt}고)를 부르면 계속 — 현재 기준 <b>${goPreview}점</b> · 상대 ${opp}점</div>
      </div>
      <div class="gs-sheet-btns">
        <button type="button" class="win-btn gs-stop-btn" id="gsStopBtn">🛑 스톱 (Stop)</button>
        <button type="button" class="win-btn gs-go-btn" id="gsGoBtn">🔥 고 (Go)</button>
      </div>`);
    $("gsStopBtn").onclick = meStop;
    $("gsGoBtn").onclick = meGo;
  }
  function showResultSheet(r) {
    const winTxt = r.winner === "me" ? "🎉 이겼습니다!" : "😢 컴퓨터가 이겼습니다";
    let html = `<div class="gs-sheet-title">${r.chongtong ? "🀄 총통!" : winTxt}</div>`;
    if (r.chongtong) {
      html += `<div class="gs-notes">${r.notes.map((n) => `<span>${n}</span>`).join("")}</div>`;
    } else {
      html += `<div class="gs-breakdown">${r.sc.parts.map((p) => `<span>${p}</span>`).join("")}</div>`;
      if (r.notes.length) html += `<div class="gs-notes">${r.notes.map((n) => `<span>${n}</span>`).join("")}</div>`;
      html += `<div class="gs-final">${r.winner === "me" ? "내 점수" : "컴퓨터 점수"} <b>+${r.final}점</b></div>`;
    }
    html += `<div class="gs-total">누적: 나 ${session.me}점 · 컴 ${session.ai}점</div>
      <div class="gs-sheet-btns"><button type="button" class="win-btn gs-again-btn" id="gsAgainBtn">🔄 새 게임</button></div>`;
    showSheet(html);
    const again = $("gsAgainBtn");
    if (again) again.onclick = () => { hideSheet(); newRound(); };
  }
  function showNagariSheet() {
    showSheet(`<div class="gs-sheet-title">나가리 (무승부)</div>
      <div class="gs-go-info">아무도 7점을 못 넘기고 패가 다 떨어졌습니다.<br>다음 판은 점수가 <b>2배</b>가 됩니다! (연속 나가리 ${session.nagari}판)</div>
      <div class="gs-sheet-btns"><button type="button" class="win-btn gs-again-btn" id="gsAgainBtn">🔄 다음 판</button></div>`);
    const again = $("gsAgainBtn");
    if (again) again.onclick = () => { hideSheet(); newRound(); };
  }

  /* ---------- render ---------- */
  function pileHTML(cards) {
    const groups = { g: [], y: [], d: [], p: [] };
    cards.forEach((c) => { if (c.k === "pp" || c.k === "p") groups.p.push(c); else groups[c.k].push(c); });
    const titles = { g: "광", y: "열끗", d: "띠", p: "피" };
    return ["g", "y", "d", "p"].map((key) => {
      const arr = groups[key].slice().sort((a, b) => a.m - b.m || KIND_ORDER[a.k] - KIND_ORDER[b.k]);
      const cnt = key === "p" ? arr.reduce((s, c) => s + (c.k === "pp" ? 2 : 1), 0) : arr.length;
      return `<div class="gs-pile gs-pile-${key}">
        <div class="gs-pile-head"><span>${titles[key]}</span><b>${cnt}</b></div>
        <div class="gs-pile-cards">${arr.map((c) => cardHTML(c, "mini")).join("") || `<span class="gs-pile-empty">—</span>`}</div>
      </div>`;
    }).join("");
  }

  function render() {
    if (!G) return;
    /* AI hand (backs) */
    const aiHandEl = $("gsAiHand");
    if (aiHandEl) aiHandEl.innerHTML = G.hand.ai.map(() => `<div class="hw-card back gs-back"></div>`).join("") || `<span class="gs-empty-hand">패 없음</span>`;
    /* Player hand */
    const myHandEl = $("gsMyHand");
    if (myHandEl) {
      const playable = G.phase === "play" && G.turn === "me";
      myHandEl.innerHTML = G.hand.me.map((c) => {
        const sameMonthBoard = G.board.filter((b) => b.m === c.m);
        const handSame = G.hand.me.filter((x) => x.m === c.m);
        let ex = "";
        if (sameMonthBoard.length) ex += " match";
        if (handSame.length >= 3 && sameMonthBoard.length === 1) ex += " bomb";
        if (!playable) ex += " lock";
        return cardHTML(c, ex, "button");
      }).join("") || `<span class="gs-empty-hand">패 없음</span>`;
      myHandEl.classList.toggle("active", playable);
    }
    /* Board */
    const boardEl = $("gsBoard");
    if (boardEl) {
      const sorted = G.board.slice().sort((a, b) => a.m - b.m || KIND_ORDER[a.k] - KIND_ORDER[b.k]);
      boardEl.innerHTML = sorted.map((c) => {
        let ex = "";
        if (G.phase === "pick" && G.pick && G.pick.options.some((o) => o.uid === c.uid)) ex += " pickable";
        if (G.beok && G.beok.month === c.m && sorted.filter((x) => x.m === c.m).length >= 3) ex += " beok";
        return cardHTML(c, ex);
      }).join("") || `<div class="gs-board-empty">바닥이 비었습니다</div>`;
    }
    /* Piles */
    const myPiles = $("gsMyPiles"), aiPiles = $("gsAiPiles");
    if (myPiles) myPiles.innerHTML = pileHTML(G.taken.me);
    if (aiPiles) aiPiles.innerHTML = pileHTML(G.taken.ai);
    /* Score chips */
    const scMe = calcScore(G.taken.me), scAi = calcScore(G.taken.ai);
    const set = (id, t) => { const e = $(id); if (e) e.textContent = t; };
    set("gsMyScore", scMe.total + "점");
    set("gsAiScore", scAi.total + "점");
    set("gsMyGo", G.goCount.me ? `${G.goCount.me}고` : "");
    set("gsAiGo", G.goCount.ai ? `${G.goCount.ai}고` : "");
    set("gsHudScore", `나 ${session.me} · 컴 ${session.ai}`);
    set("gsHudRound", `${session.round}판` + (session.nagari ? ` · 나가리 ×${Math.pow(2, session.nagari)}` : ""));
    set("gsDeckCount", `더미 ${G.deck.length}장`);
    const deckEl = $("gsDeck");
    if (deckEl) deckEl.classList.toggle("empty", G.deck.length === 0);
    /* Turn indicator */
    const turnEl = $("gsTurnLabel");
    if (turnEl) {
      turnEl.textContent = G.phase === "over" ? "판 종료" : (G.turn === "me" ? "🙂 내 차례" : "🤖 컴퓨터 차례");
      turnEl.classList.toggle("my-turn", G.turn === "me" && G.phase !== "over");
    }
    const myBar = $("gsMyBar"), aiBar = $("gsAiBar");
    if (myBar) myBar.classList.toggle("active-turn", G.turn === "me" && G.phase !== "over");
    if (aiBar) aiBar.classList.toggle("active-turn", G.turn === "ai" && G.phase !== "over");
    set("gsStatus", G.phase === "over" ? "판이 끝났습니다 — [새 게임]을 누르세요" : (G.turn === "me" ? "내 차례 — 손패를 누르세요" : "컴퓨터 차례"));
    set("gsStatus2", `내 패 ${G.hand.me.length}장 · 컴 패 ${G.hand.ai.length}장`);
  }

  /* ---------- events ---------- */
  $("gsMyHand").addEventListener("click", (e) => {
    const btn = e.target.closest(".hw-card");
    if (!btn) return;
    mePlayCard(btn.dataset.uid);
  });
  win.addEventListener("pointerdown", unlockHwatuSfx, { capture: true, passive: true });
  $("gsNewBtn").onclick = () => { hideSheet(); newRound(); };
  $("gsMinBtn").onclick = () => Api.minimize();
  $("gsCloseBtn").onclick = () => Api.close();
  taskBtn.onclick = () => { if (win.classList.contains("open")) Api.minimize(); else Api.open(); };
  window.addEventListener("keydown", (e) => {
    if (!win.classList.contains("open")) return;
    if (e.key === "F2") { e.preventDefault(); hideSheet(); newRound(); }
  });

  /* ---------- public API ---------- */
  const Api = {
    open() {
      win.classList.add("open");
      taskBtn.classList.remove("hidden");
      taskBtn.classList.add("pressed");
      preloadArt();
      if (!G) { newRound(); }
      else { render(); }
      if (window.bringToFront) window.bringToFront(win);
      if (window.playClickSfx) window.playClickSfx(true);
    },
    minimize() { win.classList.remove("open"); taskBtn.classList.remove("pressed"); },
    close() { win.classList.remove("open"); taskBtn.classList.add("hidden"); taskBtn.classList.remove("pressed"); hideSheet(); },
    reset() {
      clearTimers();
      Api.close();
      hideSheet();
      G = null;
      session = { me: 0, ai: 0, round: 1, nagari: 0 };
      setMsg("손패를 눌러 시작하세요!");
    }
  };
  window.Gostop = Api;
  window.Gostop._state = () => G;
  if (window.makeWin98Draggable) window.makeWin98Draggable(win, win.querySelector(".title-bar"));
})();
