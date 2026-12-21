/* ===== 싸이마을 - 자체 제작 미니홈피 (순정 도트) ===== */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  /* 데스크톱 바탕화면의 Win98 창(iframe) 안에 들어온 경우: ?embed=1 또는 부모 창 존재 */
  const IS_EMBED = (function () {
    try {
      if (new URLSearchParams(location.search).get("embed") === "1") return true;
      return window.self !== window.top;
    } catch (e) { return true; }
  })();
  if (IS_EMBED) document.documentElement.classList.add("embed");
  const LS_KEY = "saimaeul_v1";
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- 미니미 픽셀 도트 ---------- */
  const PAL = {
    K: "#2a1a1a", W: "#ffffff", P: "#ff9ec4", p: "#ffd0e2", B: "#a9744f", b: "#d9a97c",
    Y: "#ffe066", y: "#fff2a8", G: "#74c97a", g: "#b9ecb9", C: "#8fd6e8", V: "#e6ddff",
    S: "#ffd9b8", H: "#5b3a29", N: "#3d5a9a", R: "#e05050", O: "#f0a040",
    A: "#ff8eb3", a: "#ffc4d8", X: "#ff9f43", e: "#ffd9a8", f: "#ffe9cc", r: "#ff6f9c"
  };
  const MOODS = {
    smile: { E: "#1a1a1a", M: "#c03050", blush: true },
    cry: { E: "#3d7fd6", M: "#3d7fd6", tear: true },
    surprise: { E: "#1a1a1a", M: "#d04060", o: true }
  };
  const MINIMI = {
    carnival: { name: "분홍 카니발", map: [
      "................", "...KK....KK.....", "..KPPK..KPPK....", "..KPPK..KPPK....",
      ".KPPPPPPPPPPK...", ".KPPPPPPPPPPK...", "KPPpPPPPPPpPPK..", "KPPPEEPPPPEEPK..",
      "KPPPPPPMMPPPPK..", "KPPPPPPPPPPPPK..", "KpPPPPPPPPPPpK..", ".KPPPPPPPPPPK...",
      ".KPPPPPPPPPPK...", "..KKPPPPPPKK....", "...KKKKKKKK.....", "................"
    ], small: ["..K..K..", ".KPPKPK.", "KPPPPPPK", "KPPEEPPK", "KPPMMPPK", ".KPPPPK.", "..KKKK..", "........"] },
    pickle: { name: "카니발 (피클)", map: [
      "...f.f....f.f...", "..feefXXXXfeef..", "...eeeKAAKeee...", "...XKAAAAAAKX...",
      "..XKAAAAAAAAKX..", "KAKAWWAAAAWWAKAK", "KAKWWEWAAWEWWKAK", ".XKWEEWAAWEEWKX.",
      "KAKAWWAAAAWWAKAK", "KAKRAAAAAAAARKAK", ".XKAAAAMMAAAAKX.", "KAAKAAAAAAAAKAAK",
      "KA..KAAAAAAK..AK", ".....XKAAKKAAK..", "............AK..", "................"
    ], small: ["..e..e..", ".eAAAAe.", "AWWAAWWA", "AWEAAWEA", "AAAMMAAA", "AAAAAAAA", ".AAAAAA.", "..A..A.."] },
    cat: { name: "고양이", map: [
      "................", "..KK........KK..", ".KBBK......KBBK.", ".KBBK......KBBK.",
      "..KBBKKKKKKBBK..", "..KBBBBBBBBBBK..", ".KBBWBBBBBBWBBK.", ".KBBBEEBBEEBBBK.",
      ".KBBBBMMMMBBBBK.", ".KBBBBBBBBBBBBK.", ".KbBBBBBBBBBBbK.", "..KBBBBBBBBBBK..",
      "..KBBWBBBBWBBK..", "...KKKKKKKKKK...", "................", "................"
    ], small: ["K.K..K.K", "KBBKKBBK", "KBBBBBBK", "KBEEBEEK", "KBBMMBBK", ".KBBBBK.", "..KKKK..", "........"] },
    bear: { name: "곰", map: [
      "................", "...KK......KK...", "..KBBK....KBBK..", "..KBBK....KBBK..",
      "..KBBBKKKKBBBK..", ".KBBBBBBBBBBBBK.", ".KBBbBBBBBBbBBK.", ".KBBBEEBBEEBBBK.",
      ".KBBBBBBBBBBBBK.", ".KBBBBMMMMBBBBK.", ".KbBBBBBBBBBBbK.", "..KBBBBBBBBBBK..",
      "..KBBbBBBBbBBK..", "...KKKKKKKKKK...", "................", "................"
    ], small: ["..K..K..", ".KBBBBK.", "KBBBBBBK", "KBEEBEEK", "KBBMMBBK", "KbBBBBbK", ".KBBBBK.", "..KKKK.."] },
    rabbit: { name: "토끼", map: [
      "..KK........KK..", ".KWWK......KWWK.", ".KWWK......KWWK.", ".KWWK......KWWK.",
      ".KWWWK....KWWWK.", "..KWWKKKKKKWWK..", "..KWWWWWWWWWWK..", ".KWWEEWWWWEEWWK.",
      ".KWWWWWMMWWWWWK.", ".KWWWWWWWWWWWWK.", ".KWWWWWWWWWWWWK.", "..KWWWWWWWWWWK..",
      "..KWWpWWWWpWWK..", "...KKKKKKKKKK...", "................", "................"
    ], small: ["K.K..K.K", "KWK..KWK", "KWWKKWWK", "KWEEWEEK", "KWWMMWWK", ".KWWWWK.", "..KKKK..", "........"] },
    chick: { name: "병아리", map: [
      ".....KKKKKK.....", "....KYYYYYYK....", "...KYYYYYYYYK...", "...KYYYYYYYYK...",
      "..KYYYEEYYEEYK..", "..KYYYYYYYYYYK..", "..KYYYYMMYYYYK..", "..KYYYYYYYYYYK..",
      ".KYYyYYYYYYyYYK.", ".KYYYYYYYYYYYYK.", "..KYYYYYYYYYYK..", "...KYYYYYYYYK...",
      "....KKYYYYKK....", "......KKKK......", "................", "................"
    ], small: ["..KKKK..", ".KYYYYK.", "KYEEYEEK", "KYYMMYYK", "KYYYYYYK", ".KYYYYK.", "..KKKK..", "........"] },
    dino: { name: "공룡", map: [
      "................", ".....KKKKKK.....", "....KGGGGGGK....", "...KGGGGGGGGK...",
      "...KGGEEGGEEGK..", "...KGGGGGGGGK...", "...KGGGMMMGGK...", "...KGGGGGGGGK...",
      "..KGGgGGGGgGGK..", "..KGGGGGGGGGGK..", ".KGGGKKKKGGGGK..", ".KGGGGGGGGGGGK..",
      ".KGGK....KGGGK..", ".KKK......KKK...", "................", "................"
    ], small: [".KKKKKK.", "KGGGGGGK", "KGEEGEEK", "KGGMMGGK", "KGGGGGGK", "KGKKKKGK", "KGK..KGK", ".KK..KK."] },
    ghost: { name: "유령", map: [
      "................", ".....KKKKKK.....", "....KVVVVVVK....", "...KVVVVVVVVK...",
      "...KVVVVVVVVK...", "..KVVVEEVVEEVVK.", "..KVVVVVVVVVVVK.", "..KVVVVVMMVVVVK.",
      "..KVVVVVVVVVVVK.", "..KVVVVVVVVVVVK.", "..KVVWpVVpVVVVK.", "..KVVVVVVVVVVVK.",
      "..KVVKVVKVVKVVK.", "..KKK.KK.KK.KKK.", "................", "................"
    ], small: ["..KKKK..", ".KVVVVK.", "KVEEVEEK", "KVVMMVVK", "KVVVVVVK", "KVKVVKVK", "KKKKKKKK", "........"] },
    student: { name: "학생복", map: [
      ".....KKKKKK.....", "....KHHHHHHK....", "...KHHHHHHHHK...", "...KHSSSSSSHK...",
      "...KSSSSSSSSK...", "...KSEESSEESK...", "...KSSSSMMSSK...", "...KSSSSSSSSK...",
      "....KKSSSSKK....", "...KNNNNNNNNK...", "..KNNNNNNNNNNK..", "..KNNWKNNKWNNK..",
      "..KNNNWWWWNNNK..", "..KNNNNNNNNNNK..", "...KKK....KKK...", "................"
    ], small: ["..KKKK..", ".KHHHHK.", ".KSSSSK.", ".KSEESK.", ".KSSMMSK", ".KNNNNK.", "KNNWNNNK", ".KK..KK."] }
  };
  window.MINIMI_KEYS = Object.keys(MINIMI);

  function pickleMouthColor(mood) { return mood === "cry" ? "#4d8fe0" : "#f08a3c"; }
  function minimiRects(type, mood, small) {
    const def = MINIMI[type] || MINIMI.carnival;
    const map = small ? def.small : def.map;
    const md = MOODS[mood] || MOODS.smile;
    const isPickle = type === "pickle";
    let out = "";
    for (let y = 0; y < map.length; y++) {
      const row = map[y];
      for (let x = 0; x < row.length; x++) {
        const ch = row[x];
        if (ch === "." || ch === " ") continue;
        let color = PAL[ch];
        if (ch === "E") color = md.E;
        if (ch === "M") color = isPickle ? pickleMouthColor(mood) : md.M;
        if (!color) continue;
        out += `<rect x="${x}" y="${y}" width="1" height="1" fill="${color}"/>`;
      }
    }
    if (!isPickle) {
      if (md.blush && !small) { out += `<rect x="4" y="9" width="1" height="1" fill="#ff8fb3"/><rect x="11" y="9" width="1" height="1" fill="#ff8fb3"/>`; }
      if (md.tear) { const ty = small ? 4 : 8; const tx1 = small ? 2 : 5, tx2 = small ? 5 : 10; out += `<rect x="${tx1}" y="${ty}" width="1" height="1" fill="#7fc8ff"/><rect x="${tx2}" y="${ty}" width="1" height="1" fill="#7fc8ff"/>`; }
      if (md.o && !small) { out += `<rect x="7" y="8" width="2" height="1" fill="#7a2030"/>`; }
    }
    return out;
  }

  /* ---------- 미니룸 피클 도트 미니미: 2~3프레임 스텝 애니메이션 파츠 ---------- */
  function pickleAnimatedRects(mood) {
    const map = (MINIMI.pickle && MINIMI.pickle.map) || [];
    const md = MOODS[mood] || MOODS.smile;
    const rect = (x, y, c) => `<rect x="${x}" y="${y}" width="1" height="1" fill="${c}"/>`;
    let glow = "", earL = "", earR = "", handL = "", handR = "", eyesOpen = "", body = "";
    for (let y = 0; y < map.length; y++) {
      const row = map[y];
      for (let x = 0; x < row.length; x++) {
        const ch = row[x];
        if (ch === "." || ch === " ") continue;
        let col = PAL[ch];
        if (ch === "E") col = md.E;
        if (ch === "M") col = pickleMouthColor(mood);
        if (!col) continue;
        if (ch === "X") { glow += rect(x, y, col); continue; }
        if (y <= 2 && (ch === "e" || ch === "f")) { if (x <= 7) earL += rect(x, y, col); else earR += rect(x, y, col); continue; }
        if ((ch === "W" || ch === "E") && y >= 5 && y <= 8 && ((x >= 3 && x <= 6) || (x >= 9 && x <= 12))) { eyesOpen += rect(x, y, col); continue; }
        if (x <= 1 && y >= 5 && y <= 6) { handL += rect(x, y, col); continue; }
        if (x >= 14 && y >= 5 && y <= 6) { handR += rect(x, y, col); continue; }
        body += rect(x, y, col);
      }
    }
    const eyesClosed = rect(3, 7, "#2a1a1a") + rect(4, 7, "#2a1a1a") + rect(5, 7, "#2a1a1a") + rect(6, 7, "#2a1a1a")
      + rect(9, 7, "#2a1a1a") + rect(10, 7, "#2a1a1a") + rect(11, 7, "#2a1a1a") + rect(12, 7, "#2a1a1a");
    return `<g class="pickle-glow">${glow}</g>`
      + `<g class="minimi-sprite pickle-hop">`
      + `<g class="pickle-ear-l">${earL}</g><g class="pickle-ear-r">${earR}</g>`
      + `<g class="pickle-hand-l">${handL}</g><g class="pickle-hand-r">${handR}</g>`
      + `<g>${body}</g>`
      + `<g class="pickle-eyes-open">${eyesOpen}</g><g class="pickle-eyes-closed">${eyesClosed}</g>`
      + `</g>`;
  }
  function minimiSvg(type, mood, size, small) {
    const px = size || 48;
    const vb = small ? "0 0 8 8" : "0 0 16 16";
    return `<svg width="${px}" height="${px}" viewBox="${vb}" style="shape-rendering:crispEdges;display:block;">${minimiRects(type, mood, small)}</svg>`;
  }
  window.minimiSvg = minimiSvg;

  /* ---------- sample photo pixel drawings ---------- */
  function pixelPhoto(kind) {
    const c = document.createElement("canvas"); c.width = 160; c.height = 120;
    const x = c.getContext("2d");
    const px = (x0, y0, w, h, col) => { x.fillStyle = col; x.fillRect(x0, y0, w, h); };
    if (kind === "sunset") {
      px(0, 0, 160, 70, "#ffb07c"); px(0, 40, 160, 30, "#ff8c69"); px(0, 70, 160, 50, "#3d5a9a");
      px(60, 22, 40, 40, "#ffe066"); px(70, 12, 20, 10, "#ffe066"); px(50, 32, 10, 20, "#ffe066"); px(100, 32, 10, 20, "#ffe066");
      px(20, 82, 40, 4, "#fff3b0"); px(100, 90, 44, 4, "#fff3b0"); px(50, 74, 30, 3, "#ffd0a0");
      px(120, 60, 4, 16, "#2f4a80"); px(112, 66, 20, 3, "#2f4a80");
    } else if (kind === "bear") {
      px(0, 0, 160, 120, "#bfe6f5"); px(0, 90, 160, 30, "#8fd694");
      x.drawImage; /* pixel bear */
      const tmp = document.createElement("div"); tmp.innerHTML = minimiSvg("bear", "smile", 72);
      /* draw map manually */
      drawMinimi2D(x, "bear", "smile", 44, 22, 5);
      px(10, 100, 30, 4, "#5fa86a"); px(120, 104, 24, 4, "#5fa86a");
    } else if (kind === "computer") {
      px(0, 0, 160, 120, "#c0c0c0"); px(0, 0, 160, 14, "#000080");
      px(30, 24, 100, 66, "#e8e4d8"); px(36, 30, 88, 52, "#008080");
      px(42, 36, 20, 3, "#00ffff"); px(42, 44, 50, 3, "#00ffff"); px(42, 52, 36, 3, "#00ffff");
      px(64, 90, 32, 12, "#a8a8a8"); px(46, 104, 68, 6, "#808080");
    } else {
      px(0, 0, 160, 120, "#ffe3ee"); px(20, 30, 120, 70, "#ffffff");
      drawMinimi2D(x, "carnival", "smile", 44, 24, 5);
      px(20, 30, 120, 4, "#d48fa8");
    }
    return c.toDataURL("image/jpeg", 0.82);
  }
  function drawMinimi2D(ctx, type, mood, ox, oy, scale) {
    const def = MINIMI[type] || MINIMI.carnival;
    const md = MOODS[mood] || MOODS.smile;
    def.map.forEach((row, y) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i]; if (ch === "." || ch === " ") continue;
        let col = PAL[ch]; if (ch === "E") col = md.E; if (ch === "M") col = type === "pickle" ? pickleMouthColor(mood) : md.M; if (!col) continue;
        ctx.fillStyle = col; ctx.fillRect(ox + i * scale, oy + y * scale, scale, scale);
      }
    });
  }

  /* ---------- photo stickers (직접 그린 레트로 도트 스티커) ---------- */
  function gGrid(w, h) { return Array.from({ length: h }, () => new Array(w).fill(".")); }
  function gSet(g, x, y, ch) { x = Math.round(x); y = Math.round(y); if (g[y] && x >= 0 && x < g[0].length) g[y][x] = ch; }
  function gRect(g, x0, y0, w, h, ch) { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) gSet(g, x, y, ch); }
  function gEllipse(g, cx, cy, rx, ry, ch) {
    for (let y = 0; y < g.length; y++) for (let x = 0; x < g[0].length; x++) {
      const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
      if (dx * dx + dy * dy <= 1) g[y][x] = ch;
    }
  }
  function gPoly(g, pts, ch) {
    for (let y = 0; y < g.length; y++) for (let x = 0; x < g[0].length; x++) {
      const px = x + 0.5, py = y + 0.5; let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) inside = !inside;
      }
      if (inside) g[y][x] = ch;
    }
  }
  function gLine(g, x0, y0, x1, y1, ch, th) {
    const r = (th || 1) / 2, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = 0; y < g.length; y++) for (let x = 0; x < g[0].length; x++) {
      const px = x + 0.5, py = y + 0.5;
      let t = ((px - x0) * dx + (py - y0) * dy) / L; t = Math.max(0, Math.min(1, t));
      const ex = px - (x0 + dx * t), ey = py - (y0 + dy * t);
      if (ex * ex + ey * ey <= r * r) g[y][x] = ch;
    }
  }
  function gStar(cx, cy, R, r, n, off) {
    const pts = [];
    for (let i = 0; i < n * 2; i++) {
      const a = (Math.PI * 2 * i) / (n * 2) + (off == null ? -Math.PI / 2 : off);
      const rr = i % 2 ? r : R;
      pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
    }
    return pts;
  }
  function gFont3(ch) {
    const F = {
      G: ["###", "#..", "#.#", "#.#", "###"], O: ["###", "#.#", "#.#", "#.#", "###"],
      D: ["##.", "#.#", "#.#", "#.#", "##."], L: ["#..", "#..", "#..", "#..", "###"],
      V: ["#.#", "#.#", "#.#", "#.#", ".#."], E: ["###", "#..", "##.", "#..", "###"]
    };
    return F[ch] || ["...", "...", "...", "...", "..."];
  }
  function gBadge(word, bgChar, fgChar) {
    const g = gGrid(18, 11);
    gRect(g, 1, 2, 16, 7, bgChar);
    for (let i = 0; i < word.length; i++) {
      const glyph = gFont3(word[i]), gx = 2 + i * 4;
      for (let r = 0; r < glyph.length; r++) for (let c = 0; c < 3; c++) if (glyph[r][c] === "#") gSet(g, gx + c, 3 + r, fgChar);
    }
    return g;
  }
  function gHeart16() {
    const g = gGrid(16, 16);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const X = (x + 0.5 - 8) / 5.1, Y = -(y + 0.5 - 8.5) / 5.1;
      const v = Math.pow(X * X + Y * Y - 1, 3) - X * X * Math.pow(Y, 3);
      if (v <= 0) g[y][x] = "R";
    }
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      if (g[y][x] === "R" && ((x - 5.0) * (x - 5.0) + (y - 5.2) * (y - 5.2) <= 2.4)) g[y][x] = "r";
    }
    return g;
  }
  function gGridSvg(g, pal, outline) {
    const h = g.length, w = g[0].length;
    const filled = (x, y) => y >= 0 && y < h && x >= 0 && x < w && g[y][x] !== "." && g[y][x] !== " ";
    let out = `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">`;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const ch = g[y][x];
      if (ch !== "." && ch !== " " && pal[ch]) { out += `<rect x="${x}" y="${y}" width="1" height="1" fill="${pal[ch]}"/>`; continue; }
      if (outline && (filled(x + 1, y) || filled(x - 1, y) || filled(x, y + 1) || filled(x, y - 1))) {
        out += `<rect x="${x}" y="${y}" width="1" height="1" fill="${outline}"/>`;
      }
    }
    return out + "</svg>";
  }
  const STICKER_DEFS = (function () {
    const OUT = "#3b2633";
    const defs = {};
    const add = (key, name, grid, pal) => { defs[key] = { key, name, w: grid[0].length, h: grid.length, svg: gGridSvg(grid, pal, OUT) }; };
    add("heart", "하트", gHeart16(), { R: "#ff5c8a", r: "#ffc2d6" });
    (function () {
      const g = gGrid(16, 16);
      gPoly(g, gStar(8, 8.4, 7.2, 3.1, 5), "Y");
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (g[y][x] === "Y" && (x - 6.2) * (x - 6.2) + (y - 6.4) * (y - 6.4) <= 1.9) g[y][x] = "y";
      add("star", "별", g, { Y: "#ffe066", y: "#fff6b8" });
    })();
    (function () {
      const g = gGrid(16, 16);
      gPoly(g, gStar(8, 8, 7.4, 1.9, 4, 0), "C");
      gEllipse(g, 8, 8, 1.8, 1.8, "W");
      add("sparkle", "반짝", g, { C: "#8fd6e8", W: "#ffffff" });
    })();
    (function () {
      const g = gGrid(16, 16);
      gPoly(g, [[7, 8.5], [3.2, 15], [6.4, 15], [8.6, 9.6]], "D");
      gPoly(g, [[9, 8.5], [12.8, 15], [9.6, 15], [7.4, 9.6]], "D");
      gPoly(g, [[7.5, 7], [0.8, 2.4], [1.4, 10.8]], "R");
      gPoly(g, [[8.5, 7], [15.2, 2.4], [14.6, 10.8]], "R");
      gEllipse(g, 8, 7, 1.9, 1.9, "r");
      gEllipse(g, 4.3, 6.4, 1.1, 1.1, "r");
      gEllipse(g, 11.7, 6.4, 1.1, 1.1, "r");
      add("ribbon", "리본", g, { R: "#ff6f9c", r: "#ffd0e2", D: "#e05080" });
    })();
    (function () {
      const g = gGrid(16, 16);
      gLine(g, 8, 9, 8.8, 15, "s", 1.4);
      gEllipse(g, 5.2, 5.2, 2.8, 2.8, "G");
      gEllipse(g, 10.8, 5.2, 2.8, 2.8, "G");
      gEllipse(g, 5.2, 10.2, 2.8, 2.8, "G");
      gEllipse(g, 10.8, 10.2, 2.8, 2.8, "G");
      gEllipse(g, 5.0, 5.0, 1.1, 1.1, "l");
      gEllipse(g, 8, 7.7, 0.9, 0.9, "s");
      add("clover", "클로버", g, { G: "#5cc46a", l: "#b9ecb9", s: "#2f8a4a" });
    })();
    (function () {
      const g = gGrid(16, 16);
      gLine(g, 8.6, 3.0, 8.6, 12.8, "N", 1.7);
      gPoly(g, [[8.6, 1.6], [13.8, 3.8], [13.8, 6.2], [8.6, 4.1]], "d");
      gEllipse(g, 5.3, 12.3, 3.2, 2.3, "N");
      gEllipse(g, 4.4, 11.6, 1.0, 0.7, "n");
      add("note", "음표", g, { N: "#7a6bd8", n: "#b6aaf0", d: "#5a4ec0" });
    })();
    (function () {
      const g = gGrid(16, 16);
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + (Math.PI * 2 * i) / 5;
        gEllipse(g, 8 + Math.cos(a) * 3.4, 8 + Math.sin(a) * 3.4, 2.5, 2.5, "P");
      }
      gEllipse(g, 8, 8, 2.2, 2.2, "Y");
      gEllipse(g, 8, 8, 0.9, 0.9, "y");
      gEllipse(g, 7.1, 4.4, 0.9, 0.9, "p");
      add("flower", "꽃", g, { P: "#ff9ec4", p: "#ffd0e2", Y: "#ffd84d", y: "#fff2a8" });
    })();
    (function () {
      const g = gGrid(16, 16);
      gEllipse(g, 8, 8, 6.5, 6.5, "Y");
      gEllipse(g, 3.6, 9.4, 1.1, 0.7, "p");
      gEllipse(g, 12.4, 9.4, 1.1, 0.7, "p");
      gEllipse(g, 5.3, 6.5, 1.0, 1.5, "K");
      gEllipse(g, 10.7, 6.5, 1.0, 1.5, "K");
      gLine(g, 5.1, 10.3, 6.6, 11.5, "K", 1.5);
      gLine(g, 6.6, 11.5, 9.4, 11.5, "K", 1.5);
      gLine(g, 9.4, 11.5, 10.9, 10.3, "K", 1.5);
      add("smiley", "웃음", g, { Y: "#ffe066", K: "#3b2633", p: "#ff9ec4" });
    })();
    (function () {
      const g = gGrid(16, 16);
      gEllipse(g, 3.9, 4.1, 2.3, 2.3, "B");
      gEllipse(g, 12.1, 4.1, 2.3, 2.3, "B");
      gEllipse(g, 3.9, 4.1, 1.0, 1.0, "b");
      gEllipse(g, 12.1, 4.1, 1.0, 1.0, "b");
      gEllipse(g, 8, 8.8, 5.6, 5.2, "B");
      gEllipse(g, 8, 10.7, 3.0, 2.3, "b");
      gEllipse(g, 5.4, 8.0, 0.9, 1.2, "K");
      gEllipse(g, 10.6, 8.0, 0.9, 1.2, "K");
      gEllipse(g, 8, 9.5, 1.2, 0.8, "K");
      gLine(g, 8, 10.2, 8, 11.0, "K", 1.0);
      add("bear", "곰돌이", g, { B: "#b08055", b: "#f2dcc0", K: "#3b2633" });
    })();
    (function () {
      const g = gGrid(16, 16);
      gLine(g, 5.4, 10, 8.2, 3.2, "s", 1.2);
      gLine(g, 10.6, 10, 8.2, 3.2, "s", 1.2);
      gEllipse(g, 11.1, 3.4, 2.3, 1.3, "G");
      gEllipse(g, 5.2, 11.6, 2.9, 2.7, "R");
      gEllipse(g, 10.8, 11.6, 2.9, 2.7, "R");
      gEllipse(g, 4.4, 10.8, 0.8, 0.6, "W");
      gEllipse(g, 10.0, 10.8, 0.8, 0.6, "W");
      add("cherry", "체리", g, { s: "#2f8a4a", G: "#5cc46a", R: "#e84a5f", W: "#ffffff" });
    })();
    add("good", "GOOD", gBadge("GOOD", "B", "W"), { B: "#5b8fd9", W: "#ffffff" });
    add("love", "LOVE", gBadge("LOVE", "B", "W"), { B: "#ff6f9c", W: "#ffffff" });
    return defs;
  })();
  const STICKER_KEYS = Object.keys(STICKER_DEFS);
  window.STICKER_KEYS = STICKER_KEYS;

  /* ---------- photo album helpers: 제목·설명, 스티커 배치, 음악 ---------- */
  function photoTitle(ph) { return String((ph && (ph.title || ph.caption)) || "내가 올린 사진").trim() || "내가 올린 사진"; }
  function photoDesc(ph) { return String((ph && ph.desc) || "").trim(); }
  function photoMusic(ph) { return (ph && ph.music && ph.music.youtubeId) ? ph.music : null; }
  function photoStickers(ph) { return (ph && Array.isArray(ph.stickers)) ? ph.stickers : []; }
  const STICKER_BASE_PCT = 13;
  function clampPct(v) { v = Number(v); if (!isFinite(v)) return 50; return Math.max(0, Math.min(100, v)); }
  function photoAspectStyle(ph) {
    if (ph && ph.w && ph.h) return `aspect-ratio:${ph.w} / ${ph.h};--ar-num:${(ph.w / ph.h).toFixed(4)};`;
    return "--ar-num:1.3333;";
  }
  function photoStickerEl(st, selected) {
    const def = STICKER_DEFS[st.type] || STICKER_DEFS.heart;
    const sc = Math.max(0.4, Math.min(3, Number(st.scale) || 1));
    return `<div class="photo-sticker${selected ? " selected" : ""}" data-sid="${esc(st.id)}" style="left:${clampPct(st.xPct).toFixed(2)}%;top:${clampPct(st.yPct).toFixed(2)}%;width:${(STICKER_BASE_PCT * sc).toFixed(2)}%;" title="${esc(def.name)}">${def.svg}</div>`;
  }
  function photoStageHTML(ph, opts) {
    opts = opts || {};
    const auto = !(ph && ph.w && ph.h);
    return `<div class="photo-stage${opts.editable ? " editable" : ""}" style="${photoAspectStyle(ph)}"${auto ? ' data-autoar="1"' : ""}>
      <img src="${ph.data}" alt="${esc(photoTitle(ph))}" draggable="false">
      <div class="sticker-layer">${photoStickers(ph).map(st => photoStickerEl(st, opts.selectedId === st.id)).join("")}</div>
    </div>`;
  }
  function fixStageAspects(root) {
    (root || document).querySelectorAll('.photo-stage[data-autoar="1"]').forEach(st => {
      const img = st.querySelector("img"); if (!img) return;
      const apply = () => {
        if (img.naturalWidth && img.naturalHeight) {
          st.style.aspectRatio = img.naturalWidth + " / " + img.naturalHeight;
          st.style.setProperty("--ar-num", (img.naturalWidth / img.naturalHeight).toFixed(4));
        }
      };
      if (img.complete) apply(); else img.addEventListener("load", apply, { once: true });
    });
  }

  /* ---------- storage / default state ---------- */
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function todayStr() { return new Date().toISOString().slice(0, 10); }
  function defaultState() {
    return {
      profile: { name: "한니발의 미니홈피", intro: "오늘도 98년 감성으로 놀러오세요 :)", avatarMode: "minimi", avatarType: "carnival", avatarMood: "smile", photoData: "" },
      room: { bg: "pink", items: { bed: true, desk: true, window: true, rug: true, poster: true, shelf: true, clock: true, lamp: true, plant: true, plushie: true }, pos: {}, minimi: { mode: "dot", type: "pickle", mood: "smile" } },
      acorns: 36,
      todayMood: { emoji: "😊", label: "설레임" },
      friendSay: [
        { id: uid(), name: "카니발", text: "한니발님 홈피는 들어올 때마다 98년으로 돌아가는 기분이에요!", date: "2026-12-19" },
        { id: uid(), name: "봄날의토끼", text: "미니룸 분홍 벽지 너무 예뻐요. 자주 놀러올게요 ✿", date: "2026-12-18" },
        { id: uid(), name: "98년생개발자", text: "BGM 플레이리스트 최고! 링크 추가 기능 좋아요.", date: "2026-12-17" }
      ],
      friends: [
        { name: "카니발", note: "AI 단짝 · 항상 접속 중", type: "ghost", mood: "smile" },
        { name: "봄날의토끼", note: "싸이마을 1호 이웃", type: "rabbit", mood: "smile" },
        { name: "98년생개발자", note: "레트로 웹 동호회", type: "student", mood: "surprise" }
      ],
      visits: { lastDate: "", today: 1, total: 1284 },
      diary: [
        { id: uid(), date: "2026-12-18", title: "겨울방학 첫날", body: "창밖에 눈이 와요. 따뜻한 코코아 한 잔 마시면서 옛날 홈페이지를 구경했어요. 다들 추억 속으로 여행 가요!", pw: "1234", author: "한니발", type: "carnival", mood: "smile" },
        { id: uid(), date: "2026-12-15", title: "미니룸 꾸미기", body: "오늘은 미니룸에 책상이랑 포스터를 붙였어요. 분홍 벽지에 노란 램프가 포인트예요.", pw: "1234", author: "한니발", type: "carnival", mood: "smile" },
        { id: uid(), date: "2026-12-10", title: "그땐 그랬지", body: "1999년 겨울엔 PC방에서 친구들이랑 프리셀도 하고, 싸이마을 같은 미니홈피에 글도 남겼죠. 그 감성을 다시 만들어 봐요.", pw: "1234", author: "한니발", type: "student", mood: "smile" }
      ],
      photos: [
        { id: uid(), data: pixelPhoto("sunset"), caption: "1999년 겨울의 노을", date: "2026-12-14" },
        { id: uid(), data: pixelPhoto("bear"), caption: "곰돌이와 함께 찍은 사진", date: "2026-12-12" },
        { id: uid(), data: pixelPhoto("computer"), caption: "내 첫 번째 PC", date: "2026-12-09" }
      ],
      guestbook: [
        { id: uid(), nickname: "카니발", pw: "", content: "안녕하세요 한니발님! 싸이마을 첫 방명록이에요. 미니룸이 정말 아기자기하네요. 자주 놀러올게요 ✿", date: "2026-12-19 09:12", scrap: true, type: "ghost", mood: "smile", reply: false },
        { id: uid(), nickname: "봄날의토끼", pw: "1234", content: "홈피 너무 예뻐요~ 방명록 남기고 갑니다!", date: "2026-12-17 21:40", scrap: false, type: "rabbit", mood: "smile", reply: false },
        { id: uid(), nickname: "98년생개발자", pw: "1234", content: "배경음악이 너무 좋아요. 단짝 신청합니다!", date: "2026-12-16 14:05", scrap: true, type: "student", mood: "surprise", reply: false }
      ],
      meetProfiles: [
        { id: "p1", owner: false, nickname: "봄날의토끼", gender: "여", birth: "2001-04-12", ageGroup: "20대", region: "서울", intro: "도서관과 카페를 좋아하는 평범한 회사원이에요. 주말엔 사진 찍으러 다녀요.", tags: ["사진", "카페", "영화"], avatarType: "rabbit", avatarMood: "smile", photoData: "", wantGender: "남", wantAge: "20대", wantRegion: "서울", visible: "all", createdAt: "2026-12-18T10:00:00Z", reports: 0, hidden: false },
        { id: "p2", owner: false, nickname: "야구하는곰", gender: "남", birth: "1994-08-03", ageGroup: "30대", region: "경기", intro: "주말마다 야구장 가고 냉면 먹으러 다녕요. 편하게 이야기 나눠요.", tags: ["야구", "음악", "드라이브"], avatarType: "bear", avatarMood: "smile", photoData: "", wantGender: "여", wantAge: "20대", wantRegion: "전체", visible: "all", createdAt: "2026-12-17T09:00:00Z", reports: 0, hidden: false },
        { id: "p3", owner: false, nickname: "추억수집가", gender: "여", birth: "1992-02-20", ageGroup: "30대", region: "부산", intro: "옛날 만화책과 영화를 좋아해요. 바다 보면서 커피 마시는 거 좋아합니다.", tags: ["영화", "바다", "커피"], avatarType: "cat", avatarMood: "cry", photoData: "", wantGender: "남", wantAge: "30대", wantRegion: "전체", visible: "photo", createdAt: "2026-12-15T12:00:00Z", reports: 0, hidden: false },
        { id: "p4", owner: false, nickname: "98년생개발자", gender: "남", birth: "1998-11-01", ageGroup: "20대", region: "서울", intro: "레트로 웹 사이트 만드는 게 취미예요. 주말엔 전시회도 봅니다.", tags: ["개발", "전시", "음악"], avatarType: "student", avatarMood: "smile", photoData: "", wantGender: "여", wantAge: "20대", wantRegion: "서울", visible: "all", createdAt: "2026-12-14T08:00:00Z", reports: 0, hidden: false }
      ],
      meetMessages: [
        { id: "m1", from: "봄날의토끼", to: "한니발", text: "안녕하세요! 프로필 보고 인사 남겨요. 주말에 시간 괜찮으세요?", date: "2026-12-19 11:20", read: false, direction: "in" },
        { id: "m2", from: "야구하는곰", to: "한니발", text: "반가워요~ 대화 나눠요!", date: "2026-12-18 17:02", read: true, direction: "in" }
      ],
      meetBlocked: [],
      meetReports: {}
    };
  }

  let S = null;
  try {
    const raw = localStorage.getItem(LS_KEY);
    S = raw ? JSON.parse(raw) : null;
  } catch { S = null; }
  if (!S || !S.profile) S = defaultState();
  /* migrate missing keys */
  const def = defaultState();
  for (const k in def) if (S[k] === undefined) S[k] = def[k];
  if (!S.room) S.room = def.room;
  if (!S.room.items) S.room.items = def.room.items;
  if (!S.room.minimi) S.room.minimi = { mode: "dot", type: "pickle", mood: "smile" };
  if (!S.room.pos) S.room.pos = {};

  /* ---------- 미니룸 미니미 (대문 사진/대문 미니미와 분리, 내 피클 캐릭터는 전용 키에 저장) ---------- */
  const MINIMI_IMG_LS = "saimaeul_minimi_img";
  let minimiCustomImg = "";
  try { minimiCustomImg = localStorage.getItem(MINIMI_IMG_LS) || ""; } catch { minimiCustomImg = ""; }
  function getRoomMinimi() {
    const rm = (S.room && S.room.minimi) || {};
    const type = MINIMI[rm.type] ? rm.type : "pickle";
    const mood = MOODS[rm.mood] ? rm.mood : "smile";
    if (rm.mode === "custom" && minimiCustomImg) return { mode: "custom", type, mood, img: minimiCustomImg };
    return { mode: "dot", type, mood };
  }

  function persist() {
    try { localStorage.setItem(LS_KEY, JSON.stringify(S)); }
    catch (e) { alert("저장 공간이 가득 찼어요. 사진을 조금 줄여 주세요."); }
  }

  /* ---------- visitors ---------- */
  (function countVisit() {
    const t = todayStr();
    if (S.visits.lastDate !== t) {
      S.visits.lastDate = t;
      S.visits.today = 1 + Math.floor(Math.random() * 18);
      S.visits.total = (S.visits.total || 0) + 1 + Math.floor(Math.random() * 7);
      persist();
    }
  })();

  function addAcorn(n) { S.acorns += n; persist(); renderAcorns(); }
  function renderAcorns() { const el = $("acornCount"); if (el) el.textContent = S.acorns; }

  /* ---------- miniroom (modular layered pixel-art room) ---------- */
  const ROOM_BGS = {
    pink: {
      name: "분홍 방", wall: "#fde9f0", wall2: "#f8d5e3", pattern: "#f0b9d0",
      trim: "#d98ea9", trimHi: "#f4c3d5", floor: "#d9a877", floor2: "#b9834f", floorHi: "#ebc397",
      accent: "#b98fd4", rug: "#c9a0dc", rug2: "#edd8f6", blanket: "#ff9ec4", blanket2: "#ffd0e2",
      curtain: "#ffb6c1", curtain2: "#ffd9e2", sky1: "#6fc3f2", sky2: "#b9e6ff"
    },
    sky: {
      name: "하늘 방", wall: "#e2f3ff", wall2: "#cde7fa", pattern: "#a9d2ee",
      trim: "#6aa9d8", trimHi: "#b5dcf5", floor: "#d8c4a0", floor2: "#b89c72", floorHi: "#ecdfc6",
      accent: "#5c9bd0", rug: "#8fc3e8", rug2: "#d2eafb", blanket: "#8fc3e8", blanket2: "#cfe8fa",
      curtain: "#a9d6f5", curtain2: "#d9eefc", sky1: "#4fb2e8", sky2: "#a8e0ff"
    },
    mint: {
      name: "민트 방", wall: "#e3f7ea", wall2: "#cdeede", pattern: "#a8ddc0",
      trim: "#66b083", trimHi: "#b6e5c8", floor: "#e0d0b0", floor2: "#c0a67e", floorHi: "#f0e4ca",
      accent: "#4f9f72", rug: "#8fd0ae", rug2: "#d2f2e2", blanket: "#7cc79a", blanket2: "#c2ead0",
      curtain: "#9bd9b6", curtain2: "#d4f3e2", sky1: "#6fc3f2", sky2: "#b9e6ff"
    },
    yellow: {
      name: "노랑 방", wall: "#fff5cf", wall2: "#fbe9a9", pattern: "#f2d67c",
      trim: "#d4a53a", trimHi: "#f2d98e", floor: "#e6cba0", floor2: "#c9aa76", floorHi: "#f4e3c2",
      accent: "#c9922a", rug: "#f0cf7a", rug2: "#fbf0c9", blanket: "#ffb84d", blanket2: "#ffe0a8",
      curtain: "#ffd98a", curtain2: "#fff1cc", sky1: "#6fc3f2", sky2: "#b9e6ff"
    }
  };
  const ROOM_BG_IMG_LS = "saimaeul_room_bg_img";
  let roomBgImg = "";
  try { roomBgImg = localStorage.getItem(ROOM_BG_IMG_LS) || ""; } catch { roomBgImg = ""; }

  const RPAL = {
    wood: "#8b5a2b", woodD: "#6b442a", woodL: "#c98f5a", woodHi: "#eec08b", woodXL: "#f6d9b0",
    ink: "#3a2a20", cream: "#fff6dc", white: "#ffffff", shade: "#2a1a12"
  };

  /* compact pixel rect list -> one <path> per colour */
  function roomPx(list) {
    const by = new Map();
    for (const [x, y, w, h, c] of list) {
      let arr = by.get(c);
      if (!arr) { arr = []; by.set(c, arr); }
      arr.push(`M${x} ${y}h${w}v${h}h${-w}z`);
    }
    let out = "";
    by.forEach((d, c) => { out += `<path d="${d.join("")}" fill="${c}"/>`; });
    return out;
  }
  const rfmt = (n) => (Number.isInteger(n) ? String(n) : String(Math.round(n * 100) / 100));
  function rq(pts, fill, extra) {
    return `<polygon points="${pts.map(p => rfmt(p[0]) + "," + rfmt(p[1])).join(" ")}" fill="${fill}"${extra ? " " + extra : ""}/>`;
  }
  /* floor projection F(u,v) in 160x95 room space */
  function roomF(u, v) { return [80 * (u + v), 74 - 16 * u + 16 * v]; }
  /* wall projection: left wall x 0..80, right wall x 80..160 */
  function wallPt(left, s, t) {
    if (left) {
      const x = 80 * s, yTop = 16 - 14 * s, yBot = 74 - 16 * s;
      return [x, yTop + t * (yBot - yTop)];
    }
    const x = 80 + 80 * s, yTop = 2 + 14 * s, yBot = 58 + 16 * s;
    return [x, yTop + t * (yBot - yTop)];
  }

  /* ---------- room background: wallpaper + crown/base molding + hardwood planks ---------- */
  function roomBgArt(bg) {
    let s = "";
    /* walls */
    s += rq([[0, 16], [80, 2], [80, 58], [0, 74]], bg.wall);
    s += rq([[80, 2], [160, 16], [160, 74], [80, 58]], bg.wall);
    /* striped wallpaper following each wall + pixel motif dots */
    for (let x = 0; x < 160; x += 8) {
      const x0 = x, x1 = x + 8, left = x < 80;
      let t0, t1, b0, b1;
      if (left) {
        t0 = 16 - 14 * (x0 / 80); t1 = 16 - 14 * (x1 / 80);
        b0 = 74 - 16 * (x0 / 80); b1 = 74 - 16 * (x1 / 80);
      } else {
        t0 = 2 + 14 * ((x0 - 80) / 80); t1 = 2 + 14 * ((x1 - 80) / 80);
        b0 = 58 + 16 * ((x0 - 80) / 80); b1 = 58 + 16 * ((x1 - 80) / 80);
      }
      const alt = Math.floor(x / 8) % 2 === 0;
      if (alt) s += rq([[x0, t0], [x1, t1], [x1, b1], [x0, b0]], bg.wall2);
      s += rq([[x0, t0], [x0 + 1, t0 + 0.18], [x0 + 1, b0 + 0.2], [x0, b0]], bg.wall, 'opacity=".6"');
      for (let k = 0; k < 5; k++) {
        const tt = 0.18 + k * 0.19 + (alt ? 0.09 : 0);
        if (tt > 0.86) continue;
        const cx = left ? (x0 + 4) / 80 : (x0 - 80 + 4) / 80;
        const wp = wallPt(left, cx, tt);
        const mx = Math.round(wp[0] - 1), my = Math.round(wp[1]);
        if (alt) {
          /* tiny 3x3 heart-ish motif on the dark stripes */
          s += `<rect x="${mx}" y="${my}" width="2" height="1" fill="${bg.pattern}"/>`
            + `<rect x="${mx - 1}" y="${my + 1}" width="4" height="1" fill="${bg.pattern}"/>`
            + `<rect x="${mx}" y="${my + 2}" width="2" height="1" fill="${bg.pattern}"/>`;
        } else {
          s += `<rect x="${mx}" y="${my + 1}" width="2" height="2" fill="${bg.pattern}"/>`;
        }
      }
    }
    /* crown molding */
    s += rq([[0, 16], [80, 2], [80, 4.6], [0, 18.6]], bg.trim);
    s += rq([[80, 2], [160, 16], [160, 18.6], [80, 4.6]], bg.trim);
    s += rq([[0, 17.4], [80, 3.4], [80, 4.6], [0, 18.6]], bg.trimHi);
    s += rq([[80, 3.4], [160, 17.4], [160, 18.6], [80, 4.6]], bg.trimHi);
    s += rq([[0, 19.4], [80, 5.4], [80, 6], [0, 20]], bg.wall, 'opacity=".55"');
    s += rq([[80, 5.4], [160, 19.4], [160, 20], [80, 6]], bg.wall, 'opacity=".55"');
    /* baseboard */
    s += rq([[0, 70], [80, 54], [80, 58], [0, 74]], bg.trim);
    s += rq([[80, 54], [160, 70], [160, 74], [80, 58]], bg.trim);
    s += rq([[0, 70], [80, 54], [80, 55.2], [0, 71.2]], bg.trimHi);
    s += rq([[80, 54], [160, 70], [160, 71.2], [80, 55.2]], bg.trimHi);
    for (let x = 5; x < 80; x += 9) {
      const y = 71.6 - 0.2 * x;
      s += `<rect x="${x}" y="${rfmt(y)}" width="1" height="2" fill="${bg.trim}"/>`;
      s += `<rect x="${x + 80}" y="${rfmt(y + 56)}" width="1" height="2" fill="${bg.trim}"/>`;
    }
    /* hardwood floor diamond */
    s += rq([[0, 74], [80, 58], [160, 74], [80, 90]], bg.floor);
    /* plank bands parallel to u, alternate tone + staggered joints + knots */
    const bands = 8;
    for (let k = 0; k < bands; k++) {
      const v0 = k / bands, v1 = (k + 1) / bands;
      const a = roomF(0, v0), b = roomF(1, v0), c = roomF(1, v1), d = roomF(0, v1);
      if (k % 2 === 0) s += rq([a, b, c, d], bg.floorHi, 'opacity=".62"');
      if (k > 0) s += `<line x1="${rfmt(a[0])}" y1="${rfmt(a[1])}" x2="${rfmt(b[0])}" y2="${rfmt(b[1])}" stroke="${bg.floor2}" stroke-width="1" opacity=".8"/>`;
      const us = [(k * 0.37 + 0.18) % 1, (k * 0.61 + 0.55) % 1];
      us.forEach(u => {
        const p0 = roomF(u, v0), p1 = roomF(u, v1);
        s += `<line x1="${rfmt(p0[0])}" y1="${rfmt(p0[1])}" x2="${rfmt(p1[0])}" y2="${rfmt(p1[1])}" stroke="${bg.floor2}" stroke-width="1" opacity=".55"/>`;
      });
    }
    [[0.30, 0.42], [0.62, 0.30], [0.48, 0.74], [0.76, 0.58], [0.24, 0.66]].forEach(([u, v]) => {
      const p = roomF(u, v);
      s += `<rect x="${Math.round(p[0])}" y="${Math.round(p[1])}" width="2" height="1" fill="${bg.floor2}"/>`;
    });
    /* floor front edge + soft highlight near window */
    s += `<line x1="0" y1="74" x2="80" y2="90" stroke="${bg.floor2}" stroke-width="1"/>`;
    s += `<line x1="80" y1="90" x2="160" y2="74" stroke="${bg.floor2}" stroke-width="1"/>`;
    s += rq([[18, 78], [56, 70], [108, 84], [70, 88]], "#ffffff", 'opacity=".07"');
    return s;
  }

  /* ---------- modular pixel-art props (all coordinates in 160x95 room space) ---------- */
  function drawWindow(bg) {
    let s = "";
    /* warm sunlight patch on the floor */
    s += rq([[12, 51], [45, 43], [114, 82], [64, 88]], "#fff8c8", 'opacity=".22"');
    /* curtain rod + finials */
    s += `<line x1="2" y1="21" x2="53" y2="12.4" stroke="${RPAL.woodD}" stroke-width="2"/>`;
    s += `<rect x="1" y="20" width="3" height="3" fill="${RPAL.wood}"/>`;
    s += `<rect x="51" y="10" width="4" height="3" fill="${RPAL.wood}"/>`;
    /* window frame (outer dark, mid wood, highlight) */
    s += rq([[7, 22], [46, 14], [46, 42], [7, 50]], RPAL.woodD);
    s += rq([[8, 23], [45, 15], [45, 41], [8, 49]], RPAL.wood);
    s += rq([[9, 24.4], [44, 16.6], [44, 39.4], [9, 47]], RPAL.woodHi);
    /* sky bands, hill, clouds, sun */
    s += rq([[10, 25.6], [43, 17.8], [43, 39.2], [10, 47]], bg.sky2);
    s += rq([[10, 25.6], [43, 17.8], [43, 24.8], [10, 32.6]], bg.sky1);
    s += rq([[10, 42], [43, 34.2], [43, 39.2], [10, 47]], "#8fd694");
    s += rq([[10, 42], [20, 39.6], [25, 40.8], [10, 44.3]], "#6cbb78");
    const cloud = (x, y, w) => {
      s += `<rect x="${x}" y="${y}" width="${w}" height="2" fill="#ffffff"/>`
        + `<rect x="${x + 2}" y="${y - 2}" width="${w - 4}" height="2" fill="#ffffff"/>`;
      return s;
    };
    cloud(13, 31, 9); cloud(26, 27, 9); cloud(30, 36, 7);
    s += `<rect x="37" y="21" width="3" height="3" fill="#ffe066"/>`;
    /* window muntins */
    s += rq([[25, 22.4], [27, 21.9], [27, 42.9], [25, 43.4]], RPAL.woodL);
    s += rq([[25, 22.4], [26, 22.2], [26, 43.1], [25, 43.4]], RPAL.woodHi);
    s += rq([[10, 34.6], [43, 26.8], [43, 28.8], [10, 36.6]], RPAL.woodL);
    s += rq([[10, 34.6], [43, 26.8], [43, 27.5], [10, 35.3]], RPAL.woodHi);
    s += `<line x1="9" y1="47.4" x2="44" y2="39.6" stroke="${RPAL.woodXL}" stroke-width="1"/>`;
    /* windowsill */
    s += rq([[5, 49], [48, 40.5], [48, 44], [5, 52.5]], RPAL.wood);
    s += rq([[5, 49], [48, 40.5], [48, 42], [5, 50.5]], RPAL.woodHi);
    s += rq([[7, 52], [10, 51.3], [10, 55.6], [7, 56.2]], RPAL.woodD);
    s += rq([[43, 44.4], [46, 43.7], [46, 48.2], [43, 48.9]], RPAL.woodD);
    /* curtains with folds, tie-back and scalloped hem */
    s += rq([[3, 20.5], [11, 19.1], [11, 53.5], [3, 55.5]], bg.curtain);
    s += rq([[5, 21], [7, 20.7], [7, 52.2], [5, 52.8]], bg.curtain2);
    s += rq([[9, 19.5], [10.5, 19.2], [10.5, 52.8], [9, 53.3]], bg.curtain2);
    s += rq([[3, 45.6], [11, 44], [11, 46.6], [3, 48.2]], bg.accent, 'opacity=".85"');
    for (let i = 0; i < 4; i++) s += `<rect x="${3 + i * 2}" y="${rfmt(55 - i * 0.42)}" width="2" height="2" fill="${bg.curtain}"/>`;
    s += rq([[44, 13.5], [52, 12.2], [52, 46.6], [44, 48.2]], bg.curtain);
    s += rq([[46, 14], [48, 13.6], [48, 46.8], [46, 47.3]], bg.curtain2);
    s += rq([[50, 12.8], [51.5, 12.5], [51.5, 46.4], [50, 46.8]], bg.curtain2);
    s += rq([[44, 40.8], [52, 39.4], [52, 42], [44, 43.6]], bg.accent, 'opacity=".85"');
    for (let i = 0; i < 4; i++) s += `<rect x="${44 + i * 2}" y="${rfmt(47.8 - i * 0.34)}" width="2" height="2" fill="${bg.curtain}"/>`;
    /* curtain rings */
    [4, 9, 45, 50].forEach((x) => {
      const y = Math.round(20.8 - (x - 4) * 0.168);
      s += `<rect x="${x}" y="${y}" width="2" height="2" fill="${RPAL.woodHi}"/>`;
    });
    return s;
  }

  function drawPoster() {
    let s = "";
    /* wooden frame */
    s += rq([[112, 12], [134, 16.5], [134, 33], [112, 29]], RPAL.woodD);
    s += rq([[113.5, 13.5], [132.5, 17.5], [132.5, 31.5], [113.5, 28]], RPAL.wood);
    s += rq([[115, 15.5], [131, 19], [131, 30.5], [115, 27.5]], "#fff6d6");
    s += rq([[116, 16.6], [130, 19.8], [130, 20.5], [116, 17.3]], "#f3c7d6");
    /* pixel heart (follows wall slant a little) */
    const hrows = ["..X.X..", ".XXXXX.", "XXXXXXX", "XXXXXXX", ".XXXXX.", "..XXX..", "...X..."];
    hrows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== "X") continue;
        const x = 119 + i;
        const y = 18 + j + Math.round(i * 0.2);
        s += `<rect x="${x}" y="${y}" width="1" height="1" fill="${(i === 1 && j === 2) || (i === 5 && j === 2) ? "#ffb3cc" : "#ff7aa8"}"/>`;
      }
    });
    /* caption line + corner tape */
    s += rq([[116.5, 24.4], [129.5, 27], [129.5, 28], [116.5, 25.4]], "#d48fa8");
    s += rq([[118, 26.4], [125, 27.8], [125, 28.6], [118, 27.2]], "#e8b3c8");
    s += rq([[112, 12], [118, 13.2], [118, 15], [112, 13.8]], "#ffe9a8", 'opacity=".9"');
    return s;
  }

  function drawClock() {
    let s = "";
    /* little shadow + top knob */
    s += rq([[93, 13], [105, 15], [105, 23], [93, 21]], "#000000", 'opacity=".12"');
    s += `<rect x="97" y="9" width="2" height="2" fill="${RPAL.woodD}"/>`;
    /* octagonal retro wall clock */
    s += rq([[95, 12], [101, 12], [104, 15], [104, 19], [101, 22], [95, 22], [92, 19], [92, 15]], RPAL.woodD);
    s += rq([[96, 13.5], [100, 13.5], [102, 16], [102, 18.5], [100, 20.5], [96, 20.5], [94, 18.5], [94, 16]], "#fffaf0");
    s += `<rect x="98" y="14" width="1" height="1" fill="#b89a6a"/>`
      + `<rect x="101" y="17" width="1" height="1" fill="#b89a6a"/>`
      + `<rect x="98" y="20" width="1" height="1" fill="#b89a6a"/>`
      + `<rect x="95" y="17" width="1" height="1" fill="#b89a6a"/>`;
    s += `<rect x="98" y="15" width="1" height="3" fill="${RPAL.ink}"/>`
      + `<rect x="98" y="17" width="3" height="1" fill="${RPAL.ink}"/>`
      + `<rect x="98" y="17" width="1" height="1" fill="#e05050"/>`;
    return s;
  }

  function drawShelf() {
    let s = "";
    /* shelf board with highlight + brackets */
    s += rq([[136, 26], [158, 30], [158, 34], [136, 30]], RPAL.woodD);
    s += rq([[136, 26], [158, 30], [158, 31.6], [136, 27.6]], RPAL.woodHi);
    s += rq([[136, 30], [158, 34], [158, 34.6], [136, 30.6]], RPAL.wood);
    s += rq([[139, 31], [142, 31.6], [142, 38], [139, 38]], RPAL.wood);
    s += rq([[152, 33.6], [155, 34.2], [155, 40.6], [152, 40.6]], RPAL.wood);
    /* colourful books */
    const shelfY = (x) => 26 + (x - 136) * 0.2;
    [[138, 3, 8, "#e05050", "#ffb3b3"], [141, 3, 8, "#3d5a9a", "#a9c4f0"], [144, 2, 7, "#74c97a", "#c9f0cd"],
     [146, 3, 7, "#f0a040", "#ffe0b0"], [149, 2, 6, "#9b6bd6", "#dcc6f5"], [151, 3, 6, "#e05050", "#ffb3b3"]]
      .forEach(([x, w, h, c, hi]) => {
        const by = Math.round(shelfY(x) * 2) / 2;
        s += `<rect x="${x}" y="${rfmt(by - h)}" width="${w}" height="${h}" fill="${c}"/>`;
        s += `<rect x="${x}" y="${rfmt(by - h)}" width="1" height="${h}" fill="${hi}"/>`;
        s += `<rect x="${x}" y="${rfmt(by - 2)}" width="${w}" height="1" fill="#ffffff" opacity=".55"/>`;
      });
    /* tiny vase with leaf on the right end */
    s += `<rect x="154.5" y="23.5" width="3" height="6" fill="#e8a878"/>`
      + `<rect x="154.5" y="23.5" width="1" height="6" fill="#ffd0b0"/>`
      + `<rect x="155" y="21" width="1" height="3" fill="#4f9a4f"/>`
      + `<rect x="153.5" y="20.5" width="2" height="2" fill="#74c97a"/>`
      + `<rect x="156.5" y="19.5" width="2" height="2" fill="#b9ecb9"/>`;
    return s;
  }

  function drawRug(bg) {
    let s = "";
    const corner = (u, v) => {
      const p = roomF(u, v);
      return [Math.round(p[0] * 2) / 2, Math.round(p[1] * 2) / 2];
    };
    const quadUV = (u0, u1, v0, v1, fill, extra) =>
      rq([corner(u0, v0), corner(u1, v0), corner(u1, v1), corner(u0, v1)], fill, extra);
    /* fringe tassels along the front edge */
    for (let u = 0.16; u <= 0.745; u += 0.035) {
      const a = corner(u, 0.92), b = corner(u, 0.968);
      s += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${bg.rug2}" stroke-width="1"/>`;
    }
    for (let v = 0.46; v <= 0.92; v += 0.07) {
      const a = corner(0.16, v), b = corner(0.125, v);
      s += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${bg.rug2}" stroke-width="1"/>`;
      const c = corner(0.74, v), d = corner(0.775, v);
      s += `<line x1="${c[0]}" y1="${c[1]}" x2="${d[0]}" y2="${d[1]}" stroke="${bg.rug2}" stroke-width="1"/>`;
    }
    /* rug body, inset border and inner panel */
    s += quadUV(0.16, 0.74, 0.46, 0.92, bg.rug);
    s += quadUV(0.19, 0.71, 0.50, 0.88, bg.rug2, 'opacity=".8"');
    s += quadUV(0.225, 0.675, 0.54, 0.84, bg.rug);
    /* woven diamond motifs */
    const motif = (u, v, col) => {
      const p = corner(u, v);
      const px = Math.round(p[0]), py = Math.round(p[1]);
      s += `<rect x="${px - 1}" y="${py}" width="3" height="1" fill="${col}"/>`
        + `<rect x="${px}" y="${py - 1}" width="1" height="3" fill="${col}"/>`;
    };
    [0.31, 0.45, 0.59].forEach(u => motif(u, 0.66, bg.accent));
    [0.38, 0.52].forEach(u => motif(u, 0.76, bg.rug2));
    /* dashed stitch border */
    const st = [corner(0.18, 0.49), corner(0.72, 0.49), corner(0.72, 0.89), corner(0.18, 0.89)];
    s += `<polygon points="${st.map(p => p.join(",")).join(" ")}" fill="none" stroke="${bg.accent}" stroke-width="1" stroke-dasharray="2 2" opacity=".65"/>`;
    return s;
  }

  function drawBed(bg) {
    const L = [];
    /* floor shadow */
    L.push([4, 31, 46, 3, "#000000"]);
    /* headboard (left) with heart carving */
    L.push([1, 4, 6, 27, RPAL.woodD], [2, 4, 5, 26, RPAL.wood], [2, 6, 1, 21, RPAL.woodL]);
    L.push([3, 1, 3, 2, RPAL.woodD], [2, 2, 5, 2, RPAL.wood], [1, 4, 6, 2, RPAL.woodD]);
    L.push([3, 9, 1, 1, "#ffd0e2"], [5, 9, 1, 1, "#ffd0e2"], [3, 10, 3, 2, "#ffd0e2"], [4, 12, 1, 1, "#ffd0e2"]);
    /* footboard (right) */
    L.push([46, 10, 6, 22, RPAL.woodD], [46, 10, 5, 21, RPAL.wood], [47, 11, 1, 16, RPAL.woodL]);
    L.push([47, 8, 4, 2, RPAL.woodD], [48, 7, 2, 1, RPAL.wood]);
    /* wooden rail + legs */
    L.push([6, 25, 42, 5, RPAL.woodD], [6, 25, 42, 1, RPAL.woodL], [6, 29, 4, 5, RPAL.woodD], [44, 29, 4, 5, RPAL.woodD], [24, 30, 4, 4, RPAL.woodD]);
    /* mattress */
    L.push([7, 15, 41, 11, "#c9bca6"], [8, 16, 39, 9, "#fff8ec"], [8, 23, 39, 2, "#e9dfcc"], [45, 16, 2, 9, "#e4d8c2"]);
    L.push([9, 17, 36, 1, "#ffffff"]);
    /* fluffy pillow with two pink stripes */
    L.push([9, 9, 14, 9, "#c9bfae"], [10, 10, 12, 7, "#ffffff"], [10, 15, 12, 2, "#e8e2d6"], [11, 10, 7, 1, "#ffffff"]);
    L.push([12, 12, 2, 3, "#ffd0e2"], [16, 12, 2, 3, "#ffd0e2"]);
    /* cosy blanket: folded top, quilt stripes, hanging drape with scalloped hem */
    L.push([22, 12, 24, 5, bg.blanket2], [22, 12, 24, 1, "#ffffff"]);
    L.push([22, 17, 24, 8, bg.blanket]);
    for (let i = 0; i < 6; i++) L.push([23 + i * 4, 18, 2, 7, bg.blanket2]);
    L.push([22, 17, 24, 1, bg.blanket2]);
    L.push([22, 25, 24, 5, bg.blanket]);
    for (let i = 0; i < 6; i++) L.push([22 + i * 4, 30, 4, 2, bg.blanket]);
    L.push([22, 25, 24, 1, bg.blanket2]);
    /* little heart patch on the blanket */
    const patch = [".X.X.", "XXXXX", "XXXXX", ".XXX.", "..X.."];
    patch.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] === "X") L.push([31 + i, 19 + j, 1, 1, "#fff0f6"]);
    });
    return roomPx(L);
  }

  function drawPlushie() {
    const L = [];
    /* teddy bear plush sitting on the bed */
    L.push([1, 11, 10, 2, "#000000"]);
    L.push([1, 0, 2, 2, "#a87343"], [9, 0, 2, 2, "#a87343"], [1, 0, 1, 1, "#ffd0e2"], [9, 0, 1, 1, "#ffd0e2"]);
    L.push([2, 1, 8, 6, "#b07a4a"], [2, 1, 8, 1, "#c98f5a"], [3, 6, 6, 1, "#966233"]);
    /* ears inner + face */
    L.push([4, 3, 1, 1, "#3a2a20"], [7, 3, 1, 1, "#3a2a20"]);
    L.push([5, 4, 2, 1, "#5b3a29"], [5, 5, 2, 1, "#f6e0c0"]);
    L.push([3, 4, 1, 1, "#ff9ec4"], [8, 4, 1, 1, "#ff9ec4"]);
    /* body, cream belly, arms, legs, bow */
    L.push([3, 7, 6, 5, "#b07a4a"], [4, 8, 4, 3, "#f6e0c0"]);
    L.push([1, 7, 2, 4, "#a87343"], [9, 7, 2, 4, "#a87343"]);
    L.push([2, 11, 3, 2, "#a87343"], [7, 11, 3, 2, "#a87343"], [3, 12, 1, 1, "#f6e0c0"], [8, 12, 1, 1, "#f6e0c0"]);
    L.push([4, 7, 1, 2, "#ff7aa8"], [7, 7, 1, 2, "#ff7aa8"], [5, 7, 2, 1, "#e05050"]);
    return roomPx(L);
  }

  function drawDesk(bg) {
    const L = [];
    /* shadow under the desk */
    L.push([2, 34, 50, 3, "#000000"]);
    /* desk top slab */
    L.push([0, 16, 52, 5, "#b9834f"], [0, 16, 52, 4, "#d9a56f"], [0, 16, 52, 1, RPAL.woodHi], [0, 20, 52, 1, RPAL.woodD]);
    /* left legs + right drawer cabinet */
    L.push([2, 21, 4, 14, RPAL.woodD], [2, 21, 1, 14, RPAL.woodL], [7, 21, 2, 13, RPAL.woodD]);
    L.push([32, 21, 18, 14, RPAL.woodD], [33, 22, 16, 12, RPAL.wood]);
    L.push([35, 23, 12, 5, RPAL.woodL], [35, 23, 12, 1, RPAL.woodHi], [40, 25, 2, 1, RPAL.woodD]);
    L.push([35, 29, 12, 4, RPAL.woodL], [35, 29, 12, 1, RPAL.woodHi], [40, 30, 2, 1, RPAL.woodD]);
    /* retro PC tower tucked under the left side */
    L.push([9, 23, 9, 12, "#8f866f"], [10, 23, 7, 11, "#d8cfbc"], [10, 24, 5, 1, "#8f866f"], [10, 26, 5, 1, "#8f866f"], [10, 28, 5, 1, "#8f866f"]);
    L.push([11, 31, 1, 1, "#4fd06a"], [14, 23, 3, 11, "#c3b9a2"]);
    /* CRT monitor */
    L.push([10, 0, 22, 14, "#4a4136"], [11, 1, 20, 12, "#e8e0cc"], [11, 1, 20, 1, "#fff8e8"], [29, 2, 2, 10, "#c3b9a2"]);
    L.push([13, 3, 16, 9, "#0d5c6b"], [14, 4, 14, 2, "#1f8fa0"], [14, 6, 14, 3, "#167a8c"], [14, 9, 14, 2, "#2a6f95"]);
    L.push([14, 10, 14, 1, "#3f9a57"], [15, 4, 4, 1, "#6fe0f0"], [14, 5, 1, 1, "#ffffff"], [16, 5, 1, 1, "#ffe066"], [18, 5, 1, 1, "#ffffff"]);
    L.push([24, 12, 4, 1, "#ffe066"]);
    L.push([18, 13, 6, 2, "#b8b0a0"], [16, 15, 10, 1, "#9a968a"], [17, 16, 8, 1, "#d8cfbc"]);
    /* speakers left & right of monitor */
    [3, 34].forEach((sx) => {
      L.push([sx, 7, 5, 9, "#4a4136"], [sx + 1, 8, 3, 7, "#d8cfbc"], [sx + 2, 8, 1, 1, "#8f866f"], [sx + 1, 10, 3, 3, "#4a4136"], [sx + 2, 11, 1, 1, "#b8b0a0"]);
    });
    /* keyboard, mouse, mug */
    L.push([6, 17, 22, 3, "#4a4136"], [7, 17, 20, 2, "#e4dcc8"], [14, 18, 6, 1, "#8f866f"]);
    for (let kx = 8; kx < 26; kx += 2) if (kx < 13 || kx > 20) L.push([kx, 18, 1, 1, "#8f866f"]);
    L.push([31, 17, 4, 3, "#4a4136"], [31, 17, 3, 2, "#e4dcc8"], [34, 16, 1, 1, "#8f866f"], [35, 15, 2, 1, "#8f866f"]);
    L.push([43, 14, 3, 3, "#ff8eb3"], [43, 14, 3, 1, "#ffc4d8"], [46, 15, 1, 1, "#ff8eb3"], [44, 12, 1, 2, "#ffffff"]);
    return roomPx(L);
  }

  function drawLamp() {
    let s = "";
    /* warm halo */
    s += `<circle cx="8" cy="8" r="16" fill="#ffe066" opacity=".15"/>`;
    s += `<circle cx="8" cy="8" r="9" fill="#fff2a8" opacity=".2"/>`;
    /* pole, pull-chain and base */
    s += roomPx([
      [7, 12, 2, 34, RPAL.woodD], [7, 12, 1, 34, RPAL.woodL], [10, 17, 1, 8, "#d4a53a"], [9, 25, 2, 2, "#ffe066"],
      [3, 46, 10, 2, RPAL.wood], [2, 48, 12, 2, RPAL.woodD], [4, 44, 8, 2, RPAL.woodL]
    ]);
    /* glowing shade */
    s += roomPx([
      [7, 0, 2, 2, RPAL.woodD],
      [4, 2, 8, 4, "#fff2a8"], [2, 6, 12, 4, "#ffe066"], [1, 10, 14, 2, "#e8a93a"],
      [5, 3, 2, 6, "#fffbe0"], [10, 3, 1, 6, "#fffbe0"]
    ]);
    return s;
  }

  function drawPlant() {
    const L = [];
    L.push([2, 22, 12, 3, "#000000"]);
    /* pot */
    L.push([1, 15, 14, 3, "#e8a878"], [1, 17, 14, 1, "#c97d4d"], [3, 18, 10, 6, "#d98b5a"], [11, 18, 2, 6, "#b86a3f"], [4, 18, 1, 5, "#f0b48c"], [3, 15, 10, 1, "#6b442a"]);
    /* stem + leaves */
    L.push([7, 8, 2, 7, "#4f9a4f"]);
    L.push([1, 7, 5, 3, "#4fae62"], [2, 6, 3, 2, "#74c97a"], [0, 11, 4, 2, "#74c97a"]);
    L.push([9, 6, 6, 3, "#4fae62"], [11, 5, 3, 2, "#74c97a"], [12, 10, 4, 2, "#74c97a"]);
    L.push([5, 1, 3, 4, "#74c97a"], [7, 0, 3, 3, "#b9ecb9"], [4, 3, 3, 3, "#4fae62"], [8, 2, 4, 3, "#4fae62"], [6, 2, 1, 2, "#d6f5d6"]);
    L.push([9, 1, 2, 2, "#ffe066"]);
    return roomPx(L);
  }

  const ROOM_ITEM_DEFS = {
    window: { label: "창문", x: 0, y: 0, draw: (bg) => drawWindow(bg) },
    poster: { label: "포스터", x: 0, y: 0, draw: () => drawPoster() },
    clock: { label: "벽시계", x: 0, y: 0, draw: () => drawClock() },
    shelf: { label: "선반", x: 0, y: 0, draw: () => drawShelf() },
    rug: { label: "러그", x: 0, y: 0, draw: (bg) => drawRug(bg) },
    bed: { label: "침대", x: 2, y: 46, draw: (bg) => drawBed(bg) },
    plushie: { label: "인형", x: 26, y: 50, draw: () => drawPlushie() },
    desk: { label: "책상", x: 104, y: 42, draw: (bg) => drawDesk(bg) },
    lamp: { label: "스탠드", x: 55, y: 32, draw: () => drawLamp() },
    plant: { label: "화분", x: 112, y: 60, draw: () => drawPlant() }
  };
  const ROOM_ITEM_ORDER = ["window", "poster", "clock", "shelf", "rug", "bed", "plushie", "desk", "lamp", "plant"];

  function roomItemSvg(key, bg) {
    const def = ROOM_ITEM_DEFS[key];
    if (!def) return "";
    const pos = (S.room.pos && S.room.pos[key]) || {};
    const dx = def.x + (Number(pos.x) || 0);
    const dy = def.y + (Number(pos.y) || 0);
    return `<g class="room-item" data-room-item="${key}" transform="translate(${rfmt(dx)},${rfmt(dy)})">${def.draw(bg)}</g>`;
  }

  function roomSvg() {
    const bg = ROOM_BGS[S.room.bg] || ROOM_BGS.pink;
    const customBg = !!roomBgImg;
    const it = S.room.items || {};
    let s = `<svg viewBox="0 0 320 190" preserveAspectRatio="xMidYMid meet" style="shape-rendering:crispEdges;image-rendering:${customBg ? "auto" : "pixelated"};">`;
    if (customBg) {
      /* 내 배경 사진: 방 전체에 깔고 그 위에 가구·미니미가 선다 */
      s += `<image href="${roomBgImg}" x="0" y="0" width="320" height="190" preserveAspectRatio="xMidYMid slice" style="image-rendering:auto;"/>`;
      s += `<rect x="0" y="118" width="320" height="72" fill="#000" opacity=".12"/>`;
      s += `<rect x="0" y="0" width="320" height="190" fill="#ffffff" opacity=".05"/>`;
    }
    /* 160x95 pixel-art space scaled 2x into the 320x190 viewBox */
    s += `<g transform="scale(2)">`;
    if (!customBg) s += roomBgArt(bg);
    ROOM_ITEM_ORDER.forEach((key) => {
      if (it[key] !== false) s += roomItemSvg(key, bg);
    });
    /* standing minimi (room-only character, separate from the cover avatar) */
    const rm = getRoomMinimi();
    const mx = 68, my = 56; /* base point (80, 80) */
    s += `<rect x="69" y="78" width="22" height="4" fill="#000" opacity=".18"/>`;
    if (rm.mode === "custom") {
      s += `<g transform="translate(${mx},${my})"><g class="minimi-sprite minimi-custom-hop"><image href="${rm.img}" x="0" y="0" width="24" height="24" preserveAspectRatio="xMidYMax meet" image-rendering="pixelated"/></g></g>`;
    } else if (rm.type === "pickle") {
      s += `<g transform="translate(${mx},${my}) scale(1.5)">${pickleAnimatedRects(rm.mood)}</g>`;
    } else {
      s += `<g transform="translate(${mx},${my}) scale(1.5)"><g class="minimi-sprite minimi-hop">${minimiRects(rm.type, rm.mood, false)}</g></g>`;
    }
    s += `<rect x="0.75" y="0.75" width="158.5" height="93.5" fill="none" stroke="#b89a6a" stroke-width="1.5"/>`;
    s += `</g></svg>`;
    return s;
  }

  function bindRoomPreviewDrag(el) {
    if (el.dataset.roomDrag === "1") return;
    el.dataset.roomDrag = "1";
    let drag = null;
    el.addEventListener("pointerdown", (e) => {
      if (el.id !== "profileRoomPreview") return;
      const g = e.target && e.target.closest ? e.target.closest("[data-room-item]") : null;
      if (!g) return;
      const key = g.getAttribute("data-room-item");
      const def = ROOM_ITEM_DEFS[key];
      const svg = el.querySelector("svg");
      if (!def || !svg) return;
      const r = svg.getBoundingClientRect();
      const sc = Math.min(r.width / 320, r.height / 190) * 2; /* CSS px per 160-space unit */
      const pos = (S.room.pos && S.room.pos[key]) || {};
      drag = { key, id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: Number(pos.x) || 0, oy: Number(pos.y) || 0, sc, g, def };
      try { svg.setPointerCapture(e.pointerId); } catch {}
      el.classList.add("dragging-item");
      e.preventDefault();
      e.stopPropagation();
    });
    el.addEventListener("pointermove", (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const sc = Math.max(0.2, drag.sc);
      let nx = drag.ox + (e.clientX - drag.sx) / sc;
      let ny = drag.oy + (e.clientY - drag.sy) / sc;
      nx = Math.max(-60, Math.min(60, nx));
      ny = Math.max(-45, Math.min(35, ny));
      nx = Math.max(-20 - drag.def.x, Math.min(150 - drag.def.x, nx));
      ny = Math.max(-10 - drag.def.y, Math.min(80 - drag.def.y, ny));
      if (!S.room.pos) S.room.pos = {};
      S.room.pos[drag.key] = { x: Math.round(nx), y: Math.round(ny) };
      drag.g.setAttribute("transform", `translate(${rfmt(drag.def.x + S.room.pos[drag.key].x)},${rfmt(drag.def.y + S.room.pos[drag.key].y)})`);
      e.preventDefault();
    });
    const end = (e) => {
      if (!drag || (e && e.pointerId !== drag.id)) return;
      drag = null;
      el.classList.remove("dragging-item");
      persist();
    };
    el.addEventListener("pointerup", end);
    el.addEventListener("pointercancel", end);
  }

  function renderRoom() {
    const markup = roomSvg();
    const bgName = (ROOM_BGS[S.room.bg] || ROOM_BGS.pink).name;
    document.querySelectorAll(".miniroom-canvas").forEach(el => {
      el.innerHTML = markup;
      el.classList.toggle("has-custom-bg", !!roomBgImg);
      if (roomBgImg) el.style.backgroundImage = 'url("' + roomBgImg + '")';
      else el.style.backgroundImage = "";
      bindRoomPreviewDrag(el);
    });
    const cap = $("roomCaption"); if (cap) cap.textContent = "미니룸 · " + (roomBgImg ? "내 배경 사진" : bgName);
    const note = $("roomBgModeNote");
    if (note) note.textContent = roomBgImg ? "내 배경 사진을 쓰는 중이에요 · 아래 4가지 색은 기본 배경으로 되돌리면 적용돼요." : "지금 배경: " + bgName;
    const rb = $("roomBgResetBtn");
    if (rb) { rb.disabled = !roomBgImg; rb.title = roomBgImg ? "기본 색 배경으로 되돌리기" : "이미 기본 배경이에요"; }
  }
  function applyRoomBgImage(file) {
    if (!file) return;
    if (file.type && !/^image\//.test(file.type)) { alert("사진 파일만 고를 수 있어요."); return; }
    resizeImageFile(file, 900, (dataUrl) => {
      try { localStorage.setItem(ROOM_BG_IMG_LS, dataUrl); }
      catch (e) { alert("저장 공간이 가득 찼어요. 사진을 조금 줄여 주세요."); return; }
      roomBgImg = dataUrl;
      renderRoom();
      showToast("내 배경 사진을 미니룸에 넣었어요!");
    }, { quality: 0.82 });
  }
  function restoreRoomBg() {
    if (!roomBgImg) return;
    roomBgImg = "";
    try { localStorage.removeItem(ROOM_BG_IMG_LS); } catch {}
    renderRoom();
    showToast("기본 배경으로 되돌렸어요!");
  }

  /* ---------- side / top render ---------- */
  function avatarHTML(size, small) {
    const p = S.profile;
    if (p.avatarMode === "photo" && p.photoData) return `<img src="${p.photoData}" alt="프로필 사진">`;
    return minimiSvg(p.avatarType || "carnival", p.avatarMood || "smile", size, small);
  }

  /* ---------- 대문 사진: 사진앨범·카메라에서 선택 / 미니미로 되돌리기 ---------- */
  function showToast(msg) {
    const el = $("saimToast"); if (!el) return;
    el.textContent = msg; el.classList.add("show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove("show"), 2000);
  }
  function resizeImageSquare(file, size, cb) {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const s = Math.max(1, Math.min(img.naturalWidth || img.width, img.naturalHeight || img.height));
        const sx = Math.floor(((img.naturalWidth || img.width) - s) / 2);
        const sy = Math.floor(((img.naturalHeight || img.height) - s) / 2);
        const c = document.createElement("canvas"); c.width = size; c.height = size;
        const ctx = c.getContext("2d");
        ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
        ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, size, size);
        ctx.drawImage(img, sx, sy, s, s, 0, 0, size, size);
        cb(c.toDataURL("image/jpeg", 0.85));
      };
      img.onerror = () => alert("이미지를 읽을 수 없어요.");
      img.src = reader.result;
    };
    reader.onerror = () => alert("사진 파일을 읽을 수 없어요.");
    reader.readAsDataURL(file);
  }
  function applyAvatarPhotoFile(file) {
    if (!file) return;
    if (file.type && !/^image\//.test(file.type)) { alert("사진 파일만 고를 수 있어요."); return; }
    resizeImageSquare(file, 480, (dataUrl) => {
      S.profile.photoData = dataUrl;
      S.profile.avatarMode = "photo";
      persist();
      renderHeader();
      renderAvatarModal();
      closeAvatarModal();
      showToast("대문 사진이 변경되었어요!");
    });
  }
  function restoreMinimiAvatar() {
    S.profile.avatarMode = "minimi";
    persist();
    renderHeader();
    renderAvatarModal();
    closeAvatarModal();
    showToast("대문을 도트 미니미로 되돌렸어요!");
  }

  /* ---------- 미니룸 미니미: 도트 선택 / 내 피클 캐릭터 사진 ---------- */
  function resizeImageMinimi(file, maxSize, cb) {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const w0 = img.naturalWidth || img.width, h0 = img.naturalHeight || img.height;
        const r = Math.min(1, maxSize / Math.max(w0, h0));
        const w = Math.max(1, Math.round(w0 * r)), h = Math.max(1, Math.round(h0 * r));
        const c = document.createElement("canvas"); c.width = w; c.height = h;
        const ctx = c.getContext("2d");
        ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
        ctx.clearRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        let dataUrl;
        try { dataUrl = c.toDataURL("image/png"); } catch { dataUrl = c.toDataURL("image/jpeg", 0.85); }
        cb(dataUrl);
      };
      img.onerror = () => alert("이미지를 읽을 수 없어요.");
      img.src = reader.result;
    };
    reader.onerror = () => alert("사진 파일을 읽을 수 없어요.");
    reader.readAsDataURL(file);
  }
  function applyRoomMinimiImage(file) {
    if (!file) return;
    if (file.type && !/^image\//.test(file.type)) { alert("사진 파일만 고를 수 있어요."); return; }
    resizeImageMinimi(file, 144, (dataUrl) => {
      try { localStorage.setItem(MINIMI_IMG_LS, dataUrl); }
      catch (e) { alert("저장 공간이 가득 찼어요. 사진을 조금 줄여 주세요."); return; }
      minimiCustomImg = dataUrl;
      const cur = getRoomMinimi();
      S.room.minimi = { mode: "custom", type: cur.type, mood: cur.mood };
      persist();
      renderHeader();
      renderRoomMinimiGridUI();
      showToast("미니룸 미니미를 내 피클 캐릭터로 바꿨어요!");
    });
  }
  function restoreRoomMinimiDot() {
    const cur = getRoomMinimi();
    const type = MINIMI[cur.type] ? cur.type : "pickle";
    S.room.minimi = { mode: "dot", type, mood: cur.mood || "smile" };
    persist();
    renderHeader();
    renderRoomMinimiGridUI();
    showToast("미니룸을 도트 미니미로 되돌렸어요!");
  }
  function updateRoomMinimiPreview() {
    const big = $("roomMinimiBig"); if (!big) return;
    const rm = getRoomMinimi();
    if (rm.mode === "custom") big.innerHTML = `<img src="${rm.img}" alt="내 피클 캐릭터 미니미">`;
    else big.innerHTML = minimiSvg(rm.type, rm.mood, 72);
    const lbl = $("roomMinimiModeLabel");
    if (lbl) lbl.textContent = rm.mode === "custom" ? "· 내 피클 캐릭터" : "· " + ((MINIMI[rm.type] || MINIMI.pickle).name);
    const rb = $("roomMinimiResetBtn");
    if (rb) {
      rb.disabled = rm.mode !== "custom";
      rb.title = rm.mode === "custom" ? "도트 미니미로 되돌리기" : "이미 도트 미니미로 되어 있어요";
    }
  }
  function renderRoomMinimiGridUI() {
    const grid = $("roomMinimiGrid"); if (!grid) return;
    const rm = getRoomMinimi();
    grid.innerHTML = "";
    Object.keys(MINIMI).forEach(key => {
      const b = document.createElement("button"); b.type = "button";
      b.className = "minimi-opt" + (rm.mode === "dot" && rm.type === key ? " selected" : "");
      b.innerHTML = minimiSvg(key, "smile", 40) + `<span>${MINIMI[key].name}</span>`;
      b.onclick = () => {
        S.room.minimi = { mode: "dot", type: key, mood: (S.room.minimi && S.room.minimi.mood) || "smile" };
        persist(); renderHeader(); renderRoomMinimiGridUI();
      };
      grid.appendChild(b);
    });
    updateRoomMinimiPreview();
  }
  if ($("roomMinimiFile")) { /* input lives inside the profile tab; bound after each renderProfile */ }
  if ($("avatarRoomMinimiBtn")) $("avatarRoomMinimiBtn").onclick = () => {
    closeAvatarModal();
    showTab("profile");
    setTimeout(() => { const g = $("roomMinimiGrid"); if (g && g.scrollIntoView) g.scrollIntoView({ behavior: "smooth", block: "center" }); }, 140);
  };
  function renderAvatarModal() {
    const pv = $("avatarModalPreview"); if (pv) pv.innerHTML = avatarHTML(96);
    const rb = $("avatarRestoreBtn");
    if (rb) {
      const isPhoto = S.profile.avatarMode === "photo" && !!S.profile.photoData;
      rb.disabled = !isPhoto;
      rb.title = isPhoto ? "도트 미니미로 되돌리기" : "이미 도트 미니미로 되어 있어요";
    }
  }
  function openAvatarModal() { const m = $("avatarModal"); if (!m) return; renderAvatarModal(); m.classList.add("open"); }
  function closeAvatarModal() { const m = $("avatarModal"); if (m) m.classList.remove("open"); }
  if ($("profileAvatar")) {
    $("profileAvatar").onclick = openAvatarModal;
    $("profileAvatar").onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openAvatarModal(); } };
  }
  if ($("avatarModalClose")) $("avatarModalClose").onclick = closeAvatarModal;
  if ($("avatarModal")) $("avatarModal").addEventListener("click", (e) => { if (e.target === $("avatarModal")) closeAvatarModal(); });
  if ($("avatarPhotoInput")) $("avatarPhotoInput").onchange = (e) => {
    const f = e.target.files && e.target.files[0];
    e.target.value = "";
    applyAvatarPhotoFile(f);
  };
  if ($("avatarMinimiBtn")) $("avatarMinimiBtn").onclick = () => {
    closeAvatarModal();
    showTab("profile");
    setTimeout(() => { const g = $("minimiGrid"); if (g && g.scrollIntoView) g.scrollIntoView({ behavior: "smooth", block: "center" }); }, 140);
  };
  if ($("avatarRestoreBtn")) $("avatarRestoreBtn").onclick = restoreMinimiAvatar;

  const TODAY_MOODS = [["😊", "설레임"], ["🥰", "행복"], ["😌", "평온"], ["😎", "쿨함"], ["😢", "뻔한 슬픔"], ["🔥", "신남"], ["🍀", "행운"]];
  function renderMood() {
    const m = S.todayMood || { emoji: "😊", label: "설레임" };
    const em = $("moodEmoji"), lb = $("moodLabel"), pick = $("moodPick");
    if (em) em.textContent = m.emoji;
    if (lb) lb.textContent = m.label;
    if (!pick) return;
    pick.innerHTML = TODAY_MOODS.map(([e, l]) => `<button type="button" class="mood-opt${(e === m.emoji && l === m.label) ? " on" : ""}" data-emoji="${e}" data-label="${l}">${e} ${l}</button>`).join("");
    pick.querySelectorAll(".mood-opt").forEach(b => b.onclick = (ev) => {
      ev.stopPropagation();
      S.todayMood = { emoji: b.dataset.emoji, label: b.dataset.label };
      persist(); pick.classList.add("hidden"); renderMood();
    });
  }
  if ($("moodBox")) {
    const toggleMood = (e) => { if (e) e.stopPropagation(); $("moodPick").classList.toggle("hidden"); };
    $("moodBox").onclick = toggleMood;
    $("moodBox").onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggleMood(e); } };
    document.addEventListener("click", (e) => {
      const pick = $("moodPick");
      if (pick && !e.target.closest("#moodBox") && !e.target.closest("#moodPick")) pick.classList.add("hidden");
    });
  }

  function renderHeader() {
    if ($("profileAvatar")) $("profileAvatar").innerHTML = avatarHTML(96);
    const hmName = (S.profile.name || "한니발의 미니홈피").trim() || "한니발의 미니홈피";
    if ($("profileName")) $("profileName").textContent = hmName;
    if ($("profileIntro")) $("profileIntro").textContent = S.profile.intro;
    if ($("homeTitle")) $("homeTitle").textContent = hmName;
    if ($("winTitleText")) $("winTitleText").textContent = "싸이마을 - " + hmName;
    document.title = "싸이마을 - " + hmName;
    if ($("todayCount")) $("todayCount").textContent = S.visits.today;
    if ($("totalCount")) $("totalCount").textContent = S.visits.total.toLocaleString();
    if ($("roomToday")) $("roomToday").textContent = S.visits.today;
    if ($("roomTotal")) $("roomTotal").textContent = S.visits.total.toLocaleString();
    renderMood();
    renderAcorns();
    renderFriends();
    renderRoom();
  }
  function renderFriends() {
    const sel = $("waveSelect");
    if ($("friendCount")) $("friendCount").textContent = "(" + S.friends.length + ")";
    if (sel) {
      sel.innerHTML = `<option value="">단짝 골라 파도타기 ▾</option>` + S.friends.map(f => `<option value="${esc(f.name)}">${esc(f.name)} — ${esc(f.note || "")}</option>`).join("");
      sel.onchange = () => {
        const f = S.friends.find(x => x.name === sel.value);
        sel.value = "";
        if (f) openFriendHome(f);
      };
    }
    const fl = $("friendList"); if (!fl) return;
    fl.innerHTML = "";
    S.friends.forEach(f => {
      const d = document.createElement("div"); d.className = "friend-row";
      d.innerHTML = `<span class="mini-avatar">${minimiSvg(f.type, f.mood || "smile", 20, true)}</span><span><span class="dot">›</span> ${esc(f.name)}<br><span class="tiny">${esc(f.note || "")}</span></span>`;
      d.onclick = () => openFriendHome(f);
      fl.appendChild(d);
    });
  }

  /* ---------- tabs ---------- */
  let currentTab = "home";
  /* 만남 게시판은 잠시 내려 두었어요. 예전 #meet / #match 링크나 저장된 탭은 홈으로 돌아갑니다. */
  const SAIM_TABS = ["home", "profile", "diary", "photo", "guestbook"];
  const RETIRED_TABS = ["meet", "match", "meeting", "만남", "matchmaking"];
  function normalizeTab(tab) {
    const t = String(tab == null ? "" : tab).trim().toLowerCase().replace(/^#/, "");
    if (SAIM_TABS.includes(t)) return t;
    return "home";
  }
  function showTab(tab) {
    tab = normalizeTab(tab);
    currentTab = tab;
    document.querySelectorAll(".bm-tab").forEach(b => b.classList.toggle("active", b.dataset.tab === tab));
    document.querySelectorAll(".win-menubar [data-goto]").forEach(b => b.classList.toggle("active", b.dataset.goto === tab));
    renderPanel();
    if (window.innerWidth <= 520) {
      const sc = document.querySelector(".saim-scroll");
      const rp = document.querySelector(".page-right");
      if (sc && rp) {
        const top = rp.getBoundingClientRect().top + sc.scrollTop;
        const stageTop = document.querySelector(".db-stage");
        const base = stageTop ? stageTop.getBoundingClientRect().top + sc.scrollTop + 30 : top;
        sc.scrollTo({ top: Math.max(0, base), behavior: "smooth" });
      }
    }
  }
  document.querySelectorAll(".bm-tab").forEach(b => b.onclick = () => showTab(b.dataset.tab));
  document.querySelectorAll("[data-goto]").forEach(b => b.onclick = () => showTab(b.dataset.goto));

  function renderPanel() {
    const p = $("mhPanel");
    if (currentTab === "home") renderHome(p);
    else if (currentTab === "diary") renderDiary(p);
    else if (currentTab === "photo") renderPhoto(p);
    else if (currentTab === "guestbook") renderGuestbook(p);
    else if (currentTab === "profile") renderProfile(p);
    else renderHome(p);
  }

  /* ----- home (diary book right page) ----- */
  function renderHome(p) {
    const news = [];
    if (S.photos[0]) news.push({ tab: "photo", badge: "사진첩", cls: "badge-photo", text: S.photos[0].caption, date: S.photos[0].date || "" });
    if (S.diary[0]) news.push({ tab: "diary", badge: "다이어리", cls: "badge-diary", text: S.diary[0].title, date: S.diary[0].date || "" });
    if (S.guestbook[0]) news.push({ tab: "guestbook", badge: "방명록", cls: "badge-gb", text: S.guestbook[0].nickname + ": " + String(S.guestbook[0].content || "").slice(0, 24), date: String(S.guestbook[0].date || "").slice(0, 10) });
    if (S.diary[1]) news.push({ tab: "diary", badge: "다이어리", cls: "badge-diary", text: S.diary[1].title, date: S.diary[1].date || "" });
    if (S.guestbook[1] && news.length < 4) news.push({ tab: "guestbook", badge: "방명록", cls: "badge-gb", text: S.guestbook[1].nickname + ": " + String(S.guestbook[1].content || "").slice(0, 24), date: String(S.guestbook[1].date || "").slice(0, 10) });
    p.innerHTML = `
      <div class="home-updated">
        <div class="un-list">
          <div class="sec-cap">Updated news <small>새 소식</small></div>
          ${news.slice(0, 4).map(n => `<button type="button" class="un-item" data-go="${n.tab}"><span class="badge ${n.cls}">${n.badge}</span><span class="un-text">${esc(n.text)}</span><span class="un-date">${esc(String(n.date).slice(5, 10))}</span></button>`).join("")}
        </div>
        <div class="un-counters">
          <button type="button" class="uc-cell" data-go="diary"><span>다이어리</span><b>${S.diary.length}/${S.diary.length}</b></button>
          <button type="button" class="uc-cell" data-go="photo"><span>사진첩</span><b>${S.photos.length}/${S.photos.length}</b></button>
          <button type="button" class="uc-cell" data-go="guestbook"><span>방명록</span><b>${S.guestbook.length}/${S.guestbook.length}</b></button>
          <div class="uc-cell"><span>알밤</span><b id="acornCount">${S.acorns}</b></div>
        </div>
      </div>
      <div class="home-room">
        <div class="sec-cap room-cap"><span>Mini Room</span><small>Storyroom</small><em>날 키운 싸이마을, 추억은 돌아왔어!</em></div>
        <div class="miniroom-canvas" id="miniroomCanvas"></div>
        <div class="miniroom-links"><button type="button" class="link-btn" data-go="profile">▸ 미니룸 꾸미기</button><span class="tiny">|</span><span class="tiny">배경·가구는 프로필 탭에서 바꿔요 · ${esc(roomBgImg ? "내 배경 사진" : (ROOM_BGS[S.room.bg] || ROOM_BGS.pink).name)}</span></div>
      </div>
      <div class="home-friends">
        <div class="sec-cap">What friends say <small>단짝 한마디</small></div>
        <div id="friendSayList"></div>
        <div class="fs-form"><input id="friendSayInput" class="input98" type="text" maxlength="120" placeholder="단짝에게 한마디 남겨 보세요"><button type="button" class="btn-dot small pink" id="friendSayBtn">한마디 쓰기</button></div>
      </div>`;
    p.querySelectorAll("[data-go]").forEach(b => b.onclick = () => showTab(b.dataset.go));
    $("friendSayBtn").onclick = () => {
      const t = $("friendSayInput").value.trim();
      if (!t) { alert("한마디를 적어 주세요."); return; }
      S.friendSay.unshift({ id: uid(), name: (S.profile.name || "한니발").replace(/의 미니홈피$/, ""), text: t, date: todayStr() });
      persist(); $("friendSayInput").value = ""; renderFriendSay();
    };
    renderRoom();
    renderFriendSay();
  }
  function renderFriendSay() {
    const wrap = $("friendSayList"); if (!wrap) return;
    const list = (S.friendSay || []).slice(0, 6);
    wrap.innerHTML = list.length
      ? list.map(f => `<div class="fs-item"><span class="fs-badge">${esc(f.name)}</span><span class="fs-text">${esc(f.text)}</span></div>`).join("")
      : `<div class="tiny" style="padding:3px 0;">첫 한마디를 남겨 보세요!</div>`;
  }

  /* ----- diary ----- */
  function renderDiary(p) {
    p.innerHTML = `
      <div class="tab-head"><span class="tab-title">다이어리</span><span class="tiny">총 ${S.diary.length}편</span></div>
      <div style="border:1px dashed #d8cbb0;background:#fffaf3;padding:6px;margin-bottom:8px;">
        <div class="form-row"><label>제목</label><input id="diaryTitle" class="input98" style="flex:1;min-width:120px;" maxlength="60" placeholder="오늘의 제목"></div>
        <div class="form-row"><label>비밀번호</label><input id="diaryPw" class="input98" style="width:74px;" maxlength="12" placeholder="1234"></div>
        <textarea id="diaryBody" class="input98" maxlength="1200" placeholder="오늘 있었던 일을 적어 보세요."></textarea>
        <div class="pixel-btn-row" style="margin-top:4px;"><button type="button" class="btn-dot pink" id="diarySaveBtn">글 남기기 (+2 알밤)</button></div>
      </div>
      <div id="diaryList"></div>`;
    $("diarySaveBtn").onclick = () => {
      const title = $("diaryTitle").value.trim(), body = $("diaryBody").value.trim(), pw = $("diaryPw").value.trim() || "1234";
      if (!title || !body) { alert("제목과 내용을 적어 주세요."); return; }
      S.diary.unshift({ id: uid(), date: todayStr(), title, body, pw, author: S.profile.name.replace(/의 미니홈피$/, ""), type: S.profile.avatarType, mood: S.profile.avatarMood });
      persist(); addAcorn(2); renderDiary(p);
    };
    const list = $("diaryList");
    S.diary.forEach(d => {
      const el = document.createElement("div"); el.className = "diary-item";
      el.innerHTML = `<h4>${esc(d.title)}</h4>
        <div class="diary-meta"><span class="mini-avatar">${minimiSvg(d.type || "carnival", d.mood || "smile", 20, true)}</span><span>${esc(d.author || "한니발")}</span><span>${esc(d.date)}</span><button type="button" class="btn-dot small" data-del="${d.id}">삭제</button></div>
        <div class="diary-body">${esc(d.body)}</div>`;
      el.querySelector("[data-del]").onclick = () => deleteWithPw(S.diary, d.id, d.pw, () => renderDiary(p));
      list.appendChild(el);
    });
  }
  function deleteWithPw(arr, id, pw, after) {
    const input = prompt("비밀번호를 입력하세요 (기본 1234):");
    if (input === null) return;
    if (String(input) !== String(pw || "1234")) { alert("비밀번호가 맞지 않아요."); return; }
    const i = arr.findIndex(x => x.id === id); if (i >= 0) arr.splice(i, 1);
    persist(); after();
  }

  /* ----- photos ----- */
  let uploadPhotoDraft = null, uploadStickers = [], uploadMusicDraft = null;
  let photoModal = { id: null, mode: "view", edit: null };
  const ytTitleCache = {};
  async function fetchYoutubeTitle(vid) {
    if (!vid) return "";
    if (ytTitleCache[vid]) return ytTitleCache[vid];
    try {
      const res = await fetch("https://www.youtube.com/oembed?url=" + encodeURIComponent("https://www.youtube.com/watch?v=" + vid) + "&format=json");
      if (res.ok) { const d = await res.json(); if (d && d.title) { ytTitleCache[vid] = d.title; return d.title; } }
    } catch {}
    return "";
  }

  /* ----- sticker editor: 사진 위에 스티커 붙이기·끌어 옮기기·크기·삭제 ----- */
  function mountStickerEditor(opt) {
    const stageHost = opt.stageHost, selBar = opt.selBar, palette = opt.palette;
    const stickers = opt.stickers;
    let selectedId = "";
    const notify = () => { if (opt.onChange) opt.onChange(stickers); };
    function photoLike() { return { data: opt.dataUrl, w: opt.w, h: opt.h, stickers, title: opt.title || "사진" }; }
    function renderSelBar() {
      if (!selBar) return;
      const st = stickers.find(x => x.id === selectedId);
      if (!st) { selBar.innerHTML = `<span>스티커를 눌러 선택하거나 아래 팔레트에서 붙여 보세요.</span>`; return; }
      const def = STICKER_DEFS[st.type] || { name: "스티커" };
      selBar.innerHTML = `<span class="sel-name">${esc(def.name)}</span>
        <button type="button" class="btn-dot small" data-sact="minus" title="스티커 작게">－ 작게</button>
        <button type="button" class="btn-dot small" data-sact="plus" title="스티커 크게">＋ 크게</button>
        <button type="button" class="btn-dot small pink" data-sact="del" title="스티커 삭제">✕ 삭제</button>`;
      selBar.querySelectorAll("[data-sact]").forEach(b => b.onclick = () => {
        const cur = stickers.find(x => x.id === selectedId); if (!cur) return;
        const act = b.dataset.sact;
        if (act === "del") {
          const i = stickers.findIndex(x => x.id === selectedId);
          if (i >= 0) stickers.splice(i, 1);
          selectedId = ""; notify(); renderStage(); return;
        }
        const delta = act === "plus" ? 0.2 : -0.2;
        cur.scale = Math.max(0.5, Math.min(2.6, Math.round(((Number(cur.scale) || 1) + delta) * 10) / 10));
        notify(); renderStage();
      });
    }
    function bind() {
      const stage = stageHost.querySelector(".photo-stage"); if (!stage) return;
      stage.addEventListener("pointerdown", (e) => {
        if (e.target.closest(".photo-sticker")) return;
        if (selectedId) { selectedId = ""; renderStage(); }
      });
      stage.querySelectorAll(".photo-sticker").forEach(el => {
        const sid = el.dataset.sid;
        el.addEventListener("pointerdown", (e) => {
          e.preventDefault(); e.stopPropagation();
          const st = stickers.find(x => x.id === sid); if (!st) return;
          if (selectedId !== sid) {
            selectedId = sid;
            stageHost.querySelectorAll(".photo-sticker.selected").forEach(x => x.classList.remove("selected"));
            el.classList.add("selected");
            renderSelBar();
          }
          const rect = stage.getBoundingClientRect(); if (!rect.width || !rect.height) return;
          const startX = e.clientX, startY = e.clientY, ox = Number(st.xPct) || 0, oy = Number(st.yPct) || 0;
          let moved = false;
          el.classList.add("dragging");
          try { el.setPointerCapture(e.pointerId); } catch {}
          const onMove = (ev) => {
            ev.preventDefault();
            const nx = ox + ((ev.clientX - startX) / rect.width) * 100;
            const ny = oy + ((ev.clientY - startY) / rect.height) * 100;
            st.xPct = Math.round(clampPct(nx) * 100) / 100;
            st.yPct = Math.round(clampPct(ny) * 100) / 100;
            el.style.left = st.xPct + "%"; el.style.top = st.yPct + "%";
            moved = true;
          };
          const onUp = () => {
            window.removeEventListener("pointermove", onMove);
            window.removeEventListener("pointerup", onUp);
            window.removeEventListener("pointercancel", onUp);
            el.classList.remove("dragging");
            if (moved) notify();
          };
          window.addEventListener("pointermove", onMove);
          window.addEventListener("pointerup", onUp);
          window.addEventListener("pointercancel", onUp);
        });
      });
    }
    function renderStage() {
      stageHost.innerHTML = photoStageHTML(photoLike(), { editable: true, selectedId });
      fixStageAspects(stageHost);
      bind();
      renderSelBar();
    }
    function renderPalette() {
      if (!palette) return;
      palette.innerHTML = STICKER_KEYS.map(k => {
        const d = STICKER_DEFS[k];
        return `<button type="button" class="sticker-opt" data-sticker="${k}" title="${esc(d.name)} 스티커 붙이기" aria-label="${esc(d.name)} 스티커 붙이기">${d.svg}<span>${esc(d.name)}</span></button>`;
      }).join("");
      const SPOTS = [[50, 52], [34, 40], [66, 42], [40, 70], [64, 70], [50, 28], [24, 58], [76, 58], [30, 28], [72, 28], [50, 82], [22, 42]];
      palette.querySelectorAll("[data-sticker]").forEach(b => b.onclick = () => {
        const sp = SPOTS[stickers.length % SPOTS.length];
        const st = { id: uid(), type: b.dataset.sticker, xPct: sp[0] + Math.round(Math.random() * 6 - 3), yPct: sp[1] + Math.round(Math.random() * 6 - 3), scale: 1.2 };
        stickers.push(st);
        selectedId = st.id;
        notify(); renderStage();
      });
    }
    renderPalette();
    renderStage();
    return { renderStage, destroy() { stageHost.innerHTML = ""; } };
  }

  /* ----- photo upload tab ----- */
  function renderPhoto(p) {
    uploadPhotoDraft = null; uploadStickers = []; uploadMusicDraft = null;
    p.innerHTML = `
      <div class="tab-head"><span class="tab-title">사진첩</span><span class="tiny">총 ${S.photos.length}장</span></div>
      <button type="button" class="btn-dot pink photo-upload-toggle" id="photoUploadToggle" aria-expanded="false" aria-controls="photoUploadBox">📸 새 사진 올리기 <span class="photo-toggle-arrow">▾</span></button>
      <div class="photo-upload-box hidden" id="photoUploadBox">
        <div class="photo-up-title">🖼️ 새 사진 올리기 <span class="tiny">· 설명·스티커·음악 꾸미기</span></div>
        <div class="form-row photo-file-row">
          <label class="btn-dot small pink photo-file-label" for="photoFile">📁 사진 고르기</label>
          <input type="file" id="photoFile" accept="image/*" class="vh-file" aria-label="사진 고르기">
          <span class="tiny" id="photoFileName">선택된 사진 없음</span>
        </div>
        <div class="photo-editor hidden" id="photoEditor">
          <div class="pe-stage-host" id="peStageHost"></div>
          <div class="pe-selbar" id="peSelBar"></div>
          <div class="sticker-palette" id="pePalette"></div>
          <div class="tiny">스티커를 탭해 사진에 붙이고, 사진 위에서 끌어서 옮겨요. 붙인 스티커를 누르면 크기·삭제 버튼이 나와요.</div>
        </div>
        <div class="form-row"><label for="photoTitle">제목</label><input id="photoTitle" class="input98" style="flex:1;min-width:110px;" maxlength="40" placeholder="사진 제목 (짧게)"></div>
        <label class="photo-field-label" for="photoDesc">설명</label>
        <textarea id="photoDesc" class="input98 photo-desc-input" maxlength="800" placeholder="사진에 대한 설명을 여러 줄로 적어 보세요."></textarea>
        <div class="form-row photo-music-row"><label for="photoMusicUrl">🎵 음악</label><input id="photoMusicUrl" class="input98" type="text" inputmode="url" maxlength="200" placeholder="유튜브 링크를 붙여넣어요" autocomplete="off"></div>
        <div class="photo-music-status" id="photoMusicStatus"></div>
        <div class="pixel-btn-row"><button type="button" class="btn-dot blue" id="photoUpBtn">올리기 (+3 알밤)</button><span class="tiny">사진은 자동으로 줄여 이 브라우저에 저장돼요.</span></div>
      </div>
      <div class="photo-feed" id="photoGrid"></div>`;

    $("photoFile").onchange = (e) => {
      const f = e.target.files && e.target.files[0];
      e.target.value = "";
      if (!f) return;
      if (f.type && !/^image\//.test(f.type)) { alert("사진 파일만 고를 수 있어요."); return; }
      $("photoFileName").textContent = f.name || "사진 선택됨";
      resizeImageFile(f, 600, (dataUrl, w, h) => {
        uploadPhotoDraft = { dataUrl, w, h };
        uploadStickers = [];
        $("photoEditor").classList.remove("hidden");
        mountStickerEditor({
          stageHost: $("peStageHost"), selBar: $("peSelBar"), palette: $("pePalette"),
          dataUrl, w, h, stickers: uploadStickers,
          onChange: (arr) => { uploadStickers = arr; }
        });
      });
    };

    let muTimer = null;
    $("photoMusicUrl").addEventListener("input", () => {
      clearTimeout(muTimer);
      const raw = $("photoMusicUrl").value.trim(), st = $("photoMusicStatus");
      if (!raw) { uploadMusicDraft = null; st.textContent = ""; st.classList.remove("loading"); return; }
      const vid = parseYoutubeId(raw);
      if (!vid) { uploadMusicDraft = null; st.textContent = "유튜브 주소를 확인해 주세요. (youtu.be/... 또는 watch?v=...)"; st.classList.remove("loading"); return; }
      if (uploadMusicDraft && uploadMusicDraft.youtubeId === vid) return;
      st.textContent = "♪ 곡 제목을 확인하는 중..."; st.classList.add("loading");
      muTimer = setTimeout(async () => {
        const title = await fetchYoutubeTitle(vid);
        if ($("photoMusicUrl").value.trim() !== raw) return;
        uploadMusicDraft = { youtubeId: vid, url: raw, title: title || ("YouTube 음악 (" + vid + ")") };
        st.classList.remove("loading");
        st.textContent = "♪ " + uploadMusicDraft.title;
      }, 450);
    });

    $("photoUpBtn").onclick = async () => {
      if (!uploadPhotoDraft) { alert("사진 파일을 먼저 골라 주세요."); return; }
      const btn = $("photoUpBtn"); if (btn.disabled) return;
      const title = $("photoTitle").value.trim() || "내가 올린 사진";
      const desc = $("photoDesc").value.trim();
      const rawUrl = $("photoMusicUrl").value.trim();
      if (rawUrl && !parseYoutubeId(rawUrl)) { alert("유튜브 링크를 확인해 주세요."); return; }
      btn.disabled = true; const oldTxt = btn.textContent; btn.textContent = "올리는 중...";
      try {
        let music = null;
        if (rawUrl) {
          const vid = parseYoutubeId(rawUrl);
          let mt = (uploadMusicDraft && uploadMusicDraft.youtubeId === vid) ? uploadMusicDraft.title : "";
          if (!mt) mt = (await fetchYoutubeTitle(vid)) || ("YouTube 음악 (" + vid + ")");
          music = { youtubeId: vid, url: rawUrl, title: mt };
        }
        S.photos.unshift({
          id: uid(), data: uploadPhotoDraft.dataUrl, w: uploadPhotoDraft.w, h: uploadPhotoDraft.h,
          title, caption: title, desc, stickers: uploadStickers.map(st => ({ ...st })), music, date: todayStr()
        });
        persist(); addAcorn(3);
      } finally {
        btn.disabled = false; btn.textContent = oldTxt;
      }
      showToast("사진을 올렸어요! (+3 알밤)");
      renderPhoto(p);
    };
    const uploadBox = $("photoUploadBox"), toggleBtn = $("photoUploadToggle");
    toggleBtn.onclick = () => {
      const isOpen = uploadBox.classList.toggle("hidden") === false;
      toggleBtn.setAttribute("aria-expanded", isOpen ? "true" : "false");
      toggleBtn.classList.toggle("open", isOpen);
      if (isOpen && uploadBox.scrollIntoView) setTimeout(() => uploadBox.scrollIntoView({ behavior: "smooth", block: "nearest" }), 40);
    };
    renderPhotoGrid(p);
  }

  function renderPhotoGrid(p) {
    const grid = p && $("photoGrid"); if (!grid) return;
    const tot = p.querySelector(".tab-head .tiny"); if (tot) tot.textContent = "총 " + S.photos.length + "장";
    grid.innerHTML = "";
    if (!S.photos.length) { grid.innerHTML = `<div class="tiny" style="padding:4px 0;">아직 사진이 없어요. 첫 사진을 올려 보세요!</div>`; return; }
    S.photos.forEach(ph => {
      const el = document.createElement("article"); el.className = "photo-card photo-post"; el.dataset.pid = ph.id;
      const mu = photoMusic(ph), t = photoTitle(ph), d = photoDesc(ph);
      const stCount = photoStickers(ph).length;
      el.innerHTML = `
        <button type="button" class="photo-open" data-open="${ph.id}" aria-label="${esc(t)} 크게 보기">
          <div class="photo-thumb">${photoStageHTML(ph)}</div>
        </button>
        <div class="photo-post-body">
          <div class="photo-post-head">
            <button type="button" class="photo-title-btn" data-open="${ph.id}">${esc(t)}</button>
            <span class="photo-post-date tiny">${esc(ph.date)}</span>
          </div>
          ${d ? `<div class="photo-post-desc">${esc(d)}</div>` : `<div class="photo-post-desc empty tiny">설명이 없어요. ✎ 크게 보기에서 설명·스티커·음악을 꾸밀 수 있어요.</div>`}
          <div class="photo-post-tags">
            ${mu ? `<button type="button" class="photo-music-badge" data-play="${ph.id}" title="이 사진의 배경음악 듣기">▶ ♪ ${esc(mu.title)}</button>` : ""}
            ${stCount ? `<span class="photo-sticker-count">스티커 ${stCount}개</span>` : ""}
          </div>
          <div class="photo-meta">
            <span class="photo-post-actions">
              <button type="button" class="btn-dot small" data-open="${ph.id}">크게 보기</button>
              <button type="button" class="btn-dot small" data-del="${ph.id}">삭제</button>
            </span>
          </div>
        </div>`;
      el.querySelectorAll("[data-open]").forEach(b => b.onclick = () => openPhotoModal(ph.id));
      const pb = el.querySelector("[data-play]");
      if (pb) pb.onclick = (e) => { e.stopPropagation(); openPhotoModal(ph.id, { autoplay: true }); };
      el.querySelector("[data-del]").onclick = () => {
        const i = S.photos.findIndex(x => x.id === ph.id);
        if (i >= 0) S.photos.splice(i, 1);
        if (photoBgm && photoBgm.photoId === ph.id) exitPhotoBgm(false);
        if (photoModal.id === ph.id) closePhotoModal();
        persist(); renderPhotoGrid(p); showToast("사진을 삭제했어요.");
      };
      grid.appendChild(el);
    });
    fixStageAspects(grid);
  }
  function refreshPhotoGrid() {
    const panel = $("mhPanel");
    if (panel && currentTab === "photo" && $("photoGrid")) renderPhotoGrid(panel);
  }

  /* ----- photo detail / edit modal ----- */
  function openPhotoModal(id, opts) {
    const ph = S.photos.find(x => x.id === id); if (!ph) return;
    const modal = $("photoModal"); if (!modal) return;
    photoModal = { id, mode: "view", edit: null };
    modal.classList.add("open");
    renderPhotoModal();
    if (opts && opts.autoplay) { if (photoMusic(ph)) playPhotoBgm(ph); }
  }
  function closePhotoModal() {
    const modal = $("photoModal"); if (modal) modal.classList.remove("open");
    photoModal = { id: null, mode: "view", edit: null };
  }
  function renderPhotoModal() {
    const body = $("photoModalBody"); if (!body) return;
    const ph = S.photos.find(x => x.id === photoModal.id);
    if (!ph) { closePhotoModal(); return; }
    $("photoModalTitle").textContent = photoModal.mode === "edit" ? "사진 수정" : "사진 보기";
    if (photoModal.mode === "edit") { renderPhotoModalEdit(body, ph); return; }
    const mu = photoMusic(ph), t = photoTitle(ph), desc = photoDesc(ph);
    body.innerHTML = `
      <div class="photo-detail-stage">${photoStageHTML(ph)}</div>
      ${mu ? `<div class="photo-music-bar" data-pmid="${ph.id}">
          <span class="pmb-title">♪ ${esc(mu.title)}</span>
          <span class="pmb-state tiny" data-pm-state></span>
          <div class="pmb-btns">
            <button type="button" class="btn-dot small" data-pm="play" title="재생" aria-label="사진 배경음악 재생">▶</button>
            <button type="button" class="btn-dot small" data-pm="pause" title="일시정지" aria-label="사진 배경음악 일시정지">⏸</button>
            <button type="button" class="btn-dot small" data-pm="stop" title="정지" aria-label="사진 배경음악 정지">■</button>
            <button type="button" class="btn-dot small blue" data-pm="list" title="BGM 플레이리스트로 돌아가기">← BGM 목록</button>
          </div>
        </div>` : `<div class="photo-music-bar none"><span class="tiny">배경음악 없음 · ✎ 수정에서 유튜브 링크를 붙일 수 있어요</span></div>`}
      <div class="photo-detail-title">${esc(t)}</div>
      <div class="photo-detail-meta tiny">${esc(ph.date)}${photoStickers(ph).length ? " · 스티커 " + photoStickers(ph).length + "개" : ""}</div>
      <div class="photo-detail-desc">${desc ? esc(desc) : `<span class="tiny">설명이 없어요. ✎ 수정에서 여러 줄 설명을 적어 보세요.</span>`}</div>
      <div class="pixel-btn-row photo-detail-actions">
        <button type="button" class="btn-dot pink" id="photoEditStart">✎ 설명·스티커·음악 수정</button>
        <button type="button" class="btn-dot small" id="photoModalClose2">닫기</button>
      </div>`;
    fixStageAspects(body);
    body.querySelectorAll("[data-pm]").forEach(b => b.onclick = () => {
      const act = b.dataset.pm;
      if (act === "play") playPhotoBgm(ph);
      else if (act === "pause") pausePhotoBgm();
      else if (act === "stop") stopPhotoBgm();
      else if (act === "list") {
        if (photoBgm) exitPhotoBgm(true);
        else { setBgmStatus("BGM 목록에서 곡을 눌러 재생할 수 있어요."); showToast("위쪽 BGM 플레이어 목록을 확인해 주세요!"); }
      }
    });
    $("photoEditStart").onclick = startPhotoEdit;
    $("photoModalClose2").onclick = closePhotoModal;
    updatePhotoMusicBars();
  }
  function startPhotoEdit() {
    const ph = S.photos.find(x => x.id === photoModal.id); if (!ph) return;
    const mu = photoMusic(ph);
    photoModal.mode = "edit";
    photoModal.edit = {
      stickers: photoStickers(ph).map(st => ({ ...st })),
      music: mu ? { ...mu } : null,
      musicUrl: mu ? (mu.url || ("https://youtu.be/" + mu.youtubeId)) : ""
    };
    renderPhotoModal();
  }
  function renderPhotoModalEdit(body, ph) {
    const ed = photoModal.edit;
    body.innerHTML = `
      <div class="pe-stage-host" id="photoEditStageHost"></div>
      <div class="pe-selbar" id="photoEditSelBar"></div>
      <div class="sticker-palette" id="photoEditPalette"></div>
      <div class="tiny photo-edit-note">스티커를 탭해 사진에 붙이고 끌어서 옮겨요. 스티커를 누르면 크기·삭제 버튼이 나와요.</div>
      <div class="form-row"><label for="photoEditTitle">제목</label><input id="photoEditTitle" class="input98" style="flex:1;min-width:110px;" maxlength="40" value="${esc(photoTitle(ph))}" placeholder="사진 제목"></div>
      <label class="photo-field-label" for="photoEditDesc">설명</label>
      <textarea id="photoEditDesc" class="input98 photo-desc-input" maxlength="800" placeholder="사진에 대한 설명을 여러 줄로 적어 보세요.">${esc(photoDesc(ph))}</textarea>
      <div class="form-row photo-music-row"><label for="photoEditMusicUrl">🎵 음악</label><input id="photoEditMusicUrl" class="input98" type="text" inputmode="url" maxlength="200" placeholder="유튜브 링크 붙여넣기 (비우면 삭제)" value="${esc(ed.musicUrl)}" autocomplete="off"></div>
      <div class="photo-music-status" id="photoEditMusicStatus">${ed.music ? "♪ " + esc(ed.music.title) : ""}</div>
      <div class="pixel-btn-row">
        <button type="button" class="btn-dot blue" id="photoEditSave">저장</button>
        <button type="button" class="btn-dot small" id="photoEditCancel">취소</button>
      </div>`;
    mountStickerEditor({
      stageHost: $("photoEditStageHost"), selBar: $("photoEditSelBar"), palette: $("photoEditPalette"),
      dataUrl: ph.data, w: ph.w || 0, h: ph.h || 0, title: photoTitle(ph), stickers: ed.stickers,
      onChange: (arr) => { photoModal.edit.stickers = arr; }
    });
    let muTimer = null;
    $("photoEditMusicUrl").addEventListener("input", () => {
      clearTimeout(muTimer);
      const raw = $("photoEditMusicUrl").value.trim(), st = $("photoEditMusicStatus");
      if (!raw) { photoModal.edit.music = null; photoModal.edit.musicUrl = ""; st.textContent = ""; st.classList.remove("loading"); return; }
      const vid = parseYoutubeId(raw);
      if (!vid) { photoModal.edit.music = null; st.textContent = "유튜브 주소를 확인해 주세요."; st.classList.remove("loading"); return; }
      if (photoModal.edit.music && photoModal.edit.music.youtubeId === vid) { photoModal.edit.musicUrl = raw; return; }
      st.textContent = "♪ 곡 제목을 확인하는 중..."; st.classList.add("loading");
      muTimer = setTimeout(async () => {
        const title = await fetchYoutubeTitle(vid);
        if ($("photoEditMusicUrl").value.trim() !== raw) return;
        photoModal.edit.music = { youtubeId: vid, url: raw, title: title || ("YouTube 음악 (" + vid + ")") };
        photoModal.edit.musicUrl = raw;
        st.classList.remove("loading");
        st.textContent = "♪ " + photoModal.edit.music.title;
      }, 450);
    });
    $("photoEditCancel").onclick = () => { photoModal.mode = "view"; photoModal.edit = null; renderPhotoModal(); };
    $("photoEditSave").onclick = async () => {
      const btn = $("photoEditSave"); if (btn.disabled) return;
      const titleV = $("photoEditTitle").value.trim() || "내가 올린 사진";
      const descV = $("photoEditDesc").value.trim();
      const rawUrl = $("photoEditMusicUrl").value.trim();
      if (rawUrl && !parseYoutubeId(rawUrl)) { alert("유튜브 링크를 확인해 주세요."); return; }
      btn.disabled = true; const oldTxt = btn.textContent; btn.textContent = "저장 중...";
      try {
        let music = null;
        if (rawUrl) {
          const vid = parseYoutubeId(rawUrl);
          let mt = (photoModal.edit.music && photoModal.edit.music.youtubeId === vid) ? photoModal.edit.music.title : "";
          if (!mt) mt = (await fetchYoutubeTitle(vid)) || ("YouTube 음악 (" + vid + ")");
          music = { youtubeId: vid, url: rawUrl, title: mt };
        }
        const oldVid = ph.music && ph.music.youtubeId;
        ph.title = titleV; ph.caption = titleV; ph.desc = descV;
        ph.stickers = photoModal.edit.stickers.map(st => ({ ...st }));
        ph.music = music;
        persist();
        if (photoBgm && photoBgm.photoId === ph.id && (!music || music.youtubeId !== oldVid || music.youtubeId !== photoBgm.vid)) exitPhotoBgm(false);
        photoModal.mode = "view"; photoModal.edit = null;
        renderPhotoModal(); refreshPhotoGrid();
        showToast("사진을 수정했어요!");
      } finally { btn.disabled = false; btn.textContent = oldTxt; }
    };
  }

  function resizeImageFile(file, maxSize, cb, opts) {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        let w = img.width, h = img.height;
        const r = Math.min(1, maxSize / Math.max(w, h));
        w = Math.max(1, Math.round(w * r)); h = Math.max(1, Math.round(h * r));
        const c = document.createElement("canvas"); c.width = w; c.height = h;
        const ctx = c.getContext("2d"); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
        ctx.drawImage(img, 0, 0, w, h);
        cb(c.toDataURL("image/jpeg", (opts && opts.quality) || 0.82), w, h);
      };
      img.onerror = () => alert("이미지를 읽을 수 없어요.");
      img.src = reader.result;
    };
    reader.onerror = () => alert("사진 파일을 읽을 수 없어요.");
    reader.readAsDataURL(file);
  }

  /* ----- guestbook ----- */
  function renderGuestbook(p) {
    p.innerHTML = `
      <div class="tab-head"><span class="tab-title">방명록</span><span class="tiny">총 ${S.guestbook.length}개 · 스크랩 ${S.guestbook.filter(g => g.scrap).length}개</span></div>
      <div style="border:1px dashed #d8cbb0;background:#fffaf3;padding:6px;margin-bottom:8px;">
        <div class="form-row"><label>닉네임</label><input id="gbNick" class="input98" style="width:110px;" maxlength="20" placeholder="닉네임"></div>
        <div class="form-row"><label>비밀번호</label><input id="gbPw" class="input98" style="width:80px;" maxlength="12" placeholder="1234"></div>
        <textarea id="gbContent" class="input98" maxlength="400" placeholder="방명록에 인사 한마디 남겨 주세요."></textarea>
        <div class="form-row" style="margin-top:4px;"><label style="min-width:auto;"><input type="checkbox" id="gbScrap"> 스크랩</label><button type="button" class="btn-dot pink" id="gbSaveBtn">방명록 남기기 (+1 알밤)</button></div>
      </div>
      <div id="gbList"></div>`;
    $("gbSaveBtn").onclick = () => {
      const nickname = $("gbNick").value.trim(), content = $("gbContent").value.trim(), pw = $("gbPw").value.trim() || "1234";
      if (!nickname || !content) { alert("닉네임과 내용을 적어 주세요."); return; }
      const masked = maskContact(content);
      S.guestbook.unshift({ id: uid(), nickname, pw, content: masked.text, date: todayStr() + " " + new Date().toTimeString().slice(0, 5), scrap: $("gbScrap").checked, type: S.profile.avatarType, mood: S.profile.avatarMood, reply: false });
      persist(); addAcorn(1);
      if (masked.masked) alert("연락처로 보이는 내용은 자동으로 가려서 저장했어요.");
      renderGuestbook(p);
    };
    const list = $("gbList");
    S.guestbook.forEach(g => {
      const el = document.createElement("div"); el.className = "gb-item" + (g.reply ? " reply" : "");
      el.innerHTML = `<div class="gb-meta"><span class="mini-avatar">${minimiSvg(g.type || "carnival", g.mood || "smile", 20, true)}</span><b>${esc(g.nickname)}</b><span>${esc(g.date)}</span>${g.scrap ? `<span class="scrap-badge">★ 스크랩</span>` : ""}<button type="button" class="btn-dot small" data-del="${g.id}" style="margin-left:auto;">삭제</button></div><div class="gb-body">${esc(g.content)}</div>`;
      el.querySelector("[data-del]").onclick = () => deleteWithPw(S.guestbook, g.id, g.pw, () => renderGuestbook(p));
      list.appendChild(el);
    });
  }
  $("friendRequestBtn").onclick = () => {
    const name = prompt("단짝 신청할 닉네임을 적어 주세요:", "카니발");
    if (!name) return;
    if (S.friends.some(f => f.name === name)) { alert("이미 단짝이에요!"); return; }
    S.friends.push({ name: name.trim(), note: "새 단짝", type: "carnival", mood: "smile" });
    S.acorns += 5; persist(); renderHeader();
    alert(name + "님께 단짝 신청을 보냈어요! 수락되면 목록에 표시됩니다. (+5 알밤)");
  };

  /* ----- profile ----- */
  let pickMinimi = { type: "carnival", mood: "smile" };
  function renderProfile(p) {
    pickMinimi = { type: S.profile.avatarType || "carnival", mood: S.profile.avatarMood || "smile" };
    p.innerHTML = `
      <div class="tab-head"><span class="tab-title">프로필 · 미니홈피 꾸미기</span></div>
      <div class="form-row"><label for="pfName">미니홈피 이름</label><input id="pfName" class="input98" style="flex:1;min-width:140px;" maxlength="30" value="${esc(S.profile.name)}" placeholder="한니발의 미니홈피"></div>
      <div class="tiny" style="margin:-2px 0 6px 0;">왼쪽 대문·상단 제목·창 제목에 바로 반영돼요 (입력하면 자동 저장).</div>
      <div class="form-row"><label>한 줄 소개</label><input id="pfIntro" class="input98" style="flex:1;min-width:140px;" maxlength="100" value="${esc(S.profile.intro)}"></div>
      <div class="side-title" style="margin-top:8px;">대문 미니미 고르기 (왼쪽 대문 도트 캐릭터)</div>
      <div class="tiny">왼쪽 대문 전용이에요. 미니룸 안에 서 있는 캐릭터는 아래 ‘미니룸 미니미’에서 따로 골라요.</div>
      <div class="form-row"><label>표정</label>
        <button type="button" class="btn-dot small mood-btn" data-mood="smile">웃음</button>
        <button type="button" class="btn-dot small mood-btn" data-mood="cry">울음</button>
        <button type="button" class="btn-dot small mood-btn" data-mood="surprise">놀람</button>
      </div>
      <div class="minimi-grid" id="minimiGrid"></div>
      <div class="minimi-preview">
        <div class="big" id="minimiBig"></div>
        <div><div class="tiny">16x16 축소용 도트</div><div class="small" id="minimiSmall"></div></div>
        <div class="minimi-actions">
          <button type="button" class="btn-dot pink" id="minimiApplyBtn">대문 미니미로 저장</button>
          <label class="btn-dot small" for="pfPhotoFile">📷 사진앨범·카메라에서 선택</label>
          <button type="button" class="btn-dot small" id="minimiRestoreBtn">대문 미니미로 되돌리기</button>
          <input type="file" id="pfPhotoFile" accept="image/*" class="vh-file">
        </div>
      </div>
      <div class="side-title" style="margin-top:12px;">미니룸 미니미 (방 안에 서 있는 캐릭터)</div>
      <div class="tiny">대문 사진·대문 미니미와 따로 바뀌어요. 기본은 카니발 (피클) 도트이고, 내 피클 캐릭터 사진도 넣을 수 있어요.</div>
      <div class="minimi-grid" id="roomMinimiGrid"></div>
      <div class="minimi-preview room-minimi-preview">
        <div class="big" id="roomMinimiBig"></div>
        <div><div class="tiny">미니룸 미니미 <span id="roomMinimiModeLabel"></span></div><div class="tiny">폴짝 뛰고 눈 깜빡이는 도트 미니미</div></div>
        <div class="minimi-actions">
          <label class="btn-dot small pink" for="roomMinimiFile">📷 내 피클 캐릭터 사진 넣기</label>
          <button type="button" class="btn-dot small" id="roomMinimiResetBtn">도트 미니미로 되돌리기</button>
          <input type="file" id="roomMinimiFile" accept="image/*" class="vh-file">
        </div>
      </div>
      <div class="side-title" style="margin-top:10px;">미니룸 배경 (4색 + 내 사진)</div>
      <div class="tiny">방 색을 누르면 아래 미리보기와 홈 화면 미니룸에 바로 바뀌어요. 내 사진을 넣으면 그 위에 가구와 미니미가 서요.</div>
      <div class="miniroom-canvas profile-room-preview" id="profileRoomPreview"></div>
      <div class="tiny" id="roomBgModeNote" style="margin:3px 0 2px;"></div>
      <div class="room-bg-opts" id="roomBgOpts"></div>
      <div class="room-bg-actions">
        <label class="btn-dot small pink" for="roomBgFile">📷 사진앨범·카메라에서 내 배경 넣기</label>
        <button type="button" class="btn-dot small" id="roomBgResetBtn">기본 배경으로 되돌리기</button>
        <input type="file" id="roomBgFile" accept="image/*" class="vh-file" aria-label="미니룸 배경으로 쓸 사진 고르기">
      </div>
      <div class="side-title" style="margin-top:8px;">미니룸 아이템 · 배치 꾸미기</div>
      <div class="tiny" style="margin-bottom:3px;">이름을 누르면 아이템을 켜고 꺼요. 아래 미리보기에서 아이템을 손가락으로 끌면 자리를 옮길 수 있어요.</div>
      <div class="item-list" id="roomItems"></div>
      <div class="pixel-btn-row" style="margin-top:6px;"><button type="button" class="btn-dot small" id="roomPosResetBtn">↺ 아이템 위치 초기화</button><span class="tiny">옮긴 가구를 처음 자리로 되돌려요.</span></div>
      <div class="pixel-btn-row" style="margin-top:10px;"><button type="button" class="btn-dot blue" id="pfSaveBtn">프로필 저장</button><span class="tiny">모든 변경은 이 브라우저에 자동 저장됩니다.</span></div>`;

    function renderMinimiPicker() {
      const grid = $("minimiGrid"); grid.innerHTML = "";
      Object.keys(MINIMI).forEach(key => {
        const b = document.createElement("button"); b.type = "button";
        b.className = "minimi-opt" + (pickMinimi.type === key ? " selected" : "");
        b.innerHTML = minimiSvg(key, pickMinimi.mood, 40) + `<span>${MINIMI[key].name}</span>`;
        b.onclick = () => { pickMinimi.type = key; renderMinimiPicker(); };
        grid.appendChild(b);
      });
      $("minimiBig").innerHTML = minimiSvg(pickMinimi.type, pickMinimi.mood, 72);
      $("minimiSmall").innerHTML = minimiSvg(pickMinimi.type, pickMinimi.mood, 16, true);
      document.querySelectorAll(".mood-btn").forEach(b => b.classList.toggle("pink", b.dataset.mood === pickMinimi.mood));
    }
    renderMinimiPicker();
    renderRoomMinimiGridUI();
    document.querySelectorAll(".mood-btn").forEach(b => b.onclick = () => { pickMinimi.mood = b.dataset.mood; renderMinimiPicker(); });
    $("minimiApplyBtn").onclick = () => {
      S.profile.avatarType = pickMinimi.type; S.profile.avatarMood = pickMinimi.mood; S.profile.avatarMode = "minimi";
      persist(); renderHeader(); alert("미니미가 저장되었어요!");
    };
    $("pfPhotoFile").onchange = (e) => {
      const f = e.target.files && e.target.files[0];
      e.target.value = "";
      if (!f) return;
      resizeImageSquare(f, 480, (dataUrl) => {
        S.profile.photoData = dataUrl; S.profile.avatarMode = "photo";
        persist(); renderHeader(); showToast("프로필 사진이 변경되었어요!");
      });
    };
    $("minimiRestoreBtn").onclick = () => { restoreMinimiAvatar(); renderProfile(p); };
    $("roomMinimiFile").onchange = (e) => {
      const f = e.target.files && e.target.files[0];
      e.target.value = "";
      applyRoomMinimiImage(f);
    };
    $("roomMinimiResetBtn").onclick = restoreRoomMinimiDot;
    $("roomBgFile").onchange = (e) => {
      const f = e.target.files && e.target.files[0];
      e.target.value = "";
      applyRoomBgImage(f);
    };
    $("roomBgResetBtn").onclick = restoreRoomBg;
    const bgOpts = $("roomBgOpts"); bgOpts.innerHTML = "";
    Object.keys(ROOM_BGS).forEach(k => {
      const b = document.createElement("button"); b.type = "button";
      b.className = "room-bg-opt" + (S.room.bg === k ? " selected" : "");
      b.innerHTML = `<div class="room-bg-swatch" style="background:${ROOM_BGS[k].wall};border-bottom:8px solid ${ROOM_BGS[k].floor};"></div>${ROOM_BGS[k].name}`;
      b.onclick = () => {
        S.room.bg = k; persist(); renderProfile(p);
        showToast(roomBgImg ? (ROOM_BGS[k].name + " 색을 골랐어요 · ‘기본 배경으로 되돌리기’를 누르면 적용돼요") : (ROOM_BGS[k].name + " 배경으로 바꿨어요!"));
      };
      bgOpts.appendChild(b);
    });
    let nameTimer = null;
    $("pfName").addEventListener("input", () => {
      clearTimeout(nameTimer);
      nameTimer = setTimeout(() => {
        const el = $("pfName"); if (!el) return;
        const v = el.value.trim(); if (!v) return;
        S.profile.name = v; persist(); renderHeader();
      }, 350);
    });
    const itemsWrap = $("roomItems"); itemsWrap.innerHTML = "";
    ROOM_ITEM_ORDER.forEach((k) => {
      const def = ROOM_ITEM_DEFS[k]; if (!def) return;
      const b = document.createElement("button"); b.type = "button";
      b.className = "item-chip" + (S.room.items[k] !== false ? " on" : "");
      b.textContent = def.label;
      b.title = def.label + " 켜기 / 끄기";
      b.onclick = () => { S.room.items[k] = S.room.items[k] === false; persist(); renderRoom(); renderProfile(p); };
      itemsWrap.appendChild(b);
    });
    $("roomPosResetBtn").onclick = () => {
      S.room.pos = {}; persist(); renderProfile(p);
      showToast("미니룸 가구를 처음 자리로 되돌렸어요!");
    };
    $("pfSaveBtn").onclick = () => {
      const name = $("pfName").value.trim(), intro = $("pfIntro").value.trim();
      if (!name) { alert("미니홈피 이름을 적어 주세요."); return; }
      S.profile.name = name; S.profile.intro = intro;
      persist(); renderHeader(); alert("프로필이 저장되었어요!");
    };
    renderRoom();
  }

  /* ---------- BGM (오르골 + 유튜브 링크 플레이리스트) ---------- */
  let bgmTimer = null, bgmStep = 0, bgmOn = false, bgmCtx = null;
  const MELODY = [523, 659, 784, 659, 587, 698, 880, 698, 523, 659, 784, 1047, 880, 784, 659, 587];
  function bgmTick() {
    if (!bgmOn) return;
    try {
      if (!bgmCtx) bgmCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (bgmCtx.state === "suspended") bgmCtx.resume();
      if (bgmCtx.state === "running") confirmBgmAutoPlaying();
      const now = bgmCtx.currentTime;
      const o = bgmCtx.createOscillator(), g = bgmCtx.createGain();
      o.type = "square"; o.frequency.value = MELODY[bgmStep % MELODY.length];
      g.gain.setValueAtTime(0.06, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
      o.connect(g); g.connect(bgmCtx.destination); o.start(now); o.stop(now + 0.34);
      bgmStep++;
    } catch {}
  }

  const BGM_LS = "saimaeul_bgm_v1";
  /* 자체 작곡 오르골(organ)은 뺐습니다 — 이제 플레이리스트는 유튜브 곡만 사용합니다. */
  const DEFAULT_BGM = [
    { id: "yt-7mJLmpuxzaQ", type: "yt", vid: "7mJLmpuxzaQ", title: "브라운아이즈 - 벌써 일년 (2001)" },
    { id: "yt-d5OyqB4bOHE", type: "yt", vid: "d5OyqB4bOHE", title: "god - 촛불 하나 (2000)" },
    { id: "yt-dYIT_jeUBKg", type: "yt", vid: "dYIT_jeUBKg", title: "프리스타일 - Y (Please Tell Me Why)" },
    { id: "yt-Ddw83SZD6Go", type: "yt", vid: "Ddw83SZD6Go", title: "쿨 - 아로하 (2001)" }
  ];
  function isOrganBgmTrack(t) {
    return !!(t && (t.type === "organ" || t.id === "organ" || t.id === "yt-organ" || /오르골\s*\(자체\s*작곡\)/.test(t.title || "")));
  }
  let bgmList = [], bgmIndex = 0, bgmState = "stopped", bgmLoadedKey = "";
  let bgmPlayingConfirmed = false; /* 유튜브가 실제로 PLAYING(1)을 보내기 전에는 UI에 '재생중'을 표시하지 않음 */
  let bgmMigrated = false;
  try {
    const saved = JSON.parse(localStorage.getItem(BGM_LS) || "null");
    if (saved && Array.isArray(saved.list) && saved.list.length) {
      const oldIdx = Math.max(0, Math.min(saved.list.length - 1, Number(saved.index) || 0));
      let mappedIdx = 0, kept = 0;
      const filtered = [];
      saved.list.forEach((t, i) => {
        if (isOrganBgmTrack(t)) { bgmMigrated = true; return; }
        if (i === oldIdx) mappedIdx = kept;
        filtered.push({ ...t }); kept++;
      });
      if (filtered.length) {
        bgmList = filtered;
        bgmIndex = Math.max(0, Math.min(filtered.length - 1, mappedIdx));
      } else {
        bgmMigrated = true;
      }
    }
  } catch { bgmList = []; }
  if (!bgmList.length) { bgmList = DEFAULT_BGM.map(t => ({ ...t })); bgmIndex = 0; }
  function persistBgm() { try { localStorage.setItem(BGM_LS, JSON.stringify({ list: bgmList, index: bgmIndex })); } catch {} }
  if (bgmMigrated) persistBgm();

  let ytApiPromise = null, ytPlayer = null, ytReady = false, ytPendingPlay = false, ytFails = 0;
  /* iPhone·iPad(iOS Safari·크롬·인앱 웹뷰 모두 WebKit)는 새 문서에서 소리 있는 자동재생을 막습니다.
     그래서 iOS에서는 유튜브 플레이어를 미리 준비(prepare)만 해 두고, 첫 터치 순간 playVideo()를
     바로 호출해 재생합니다. 미리 재생을 시도해 차단당하면 그 상태가 남아 첫 터치에도 잘 안 걸립니다. */
  const IS_IOS = /iP(hone|ad|od)/.test(navigator.userAgent || "") || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  let bgmAutoPending = false, bgmAutoplayCheckTimer = null;
  let bgmAutoIndex = -1;
  let bgmUserTouched = false, bgmMutedFallback = false, bgmTapHintOn = false, bgmMutedFallbackTried = false;
  /* 어떤 터치든 '사용자가 페이지와 상호작용했다'는 사실은 항상 기록
     (플레이어가 준비되기 전에 터치한 경우에도 onReady에서 재생을 시도할 수 있게) */
  ["pointerdown", "touchstart", "keydown"].forEach(ev =>
    document.addEventListener(ev, () => { bgmUserTouched = true; }, { capture: true, passive: true })
  );
  function loadYtApi() {
    if (window.YT && window.YT.Player) return Promise.resolve();
    if (ytApiPromise) return ytApiPromise;
    ytApiPromise = new Promise((resolve) => {
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = function () { try { if (prev) prev(); } catch {} resolve(); };
      const sc = document.createElement("script");
      sc.src = "https://www.youtube.com/iframe_api";
      sc.async = true;
      document.head.appendChild(sc);
      setTimeout(resolve, 9000);
    });
    return ytApiPromise;
  }
  function ytIsMutedSafe() {
    try { return !!(ytPlayer && ytPlayer.isMuted && ytPlayer.isMuted()); } catch { return false; }
  }
  function ytPlayerStateSafe() {
    try { return (ytReady && ytPlayer && ytPlayer.getPlayerState) ? ytPlayer.getPlayerState() : -1; } catch { return -1; }
  }
  function ensureYtPlayer(initialVid) {
    if (ytPlayer && ytReady) return Promise.resolve();
    if (ytPlayer && !ytReady) {
      return new Promise((resolve) => {
        const t0 = Date.now();
        const iv = setInterval(() => {
          if (ytReady || !ytPlayer || Date.now() - t0 > 9000) { clearInterval(iv); resolve(); }
        }, 120);
      });
    }
    return loadYtApi().then(() => new Promise((resolve) => {
      if (!(window.YT && window.YT.Player)) { resolve(); return; }
      ytPlayer = new window.YT.Player("ytBgmHost", {
        height: "1", width: "1", videoId: initialVid || "",
        /* autoplay: 0 — 플레이어만 조용히 준비해 두고, 언제 재생할지는 아래 로직이 정합니다 */
        playerVars: {
          autoplay: 0, playsinline: 1, controls: 0, disablekb: 1, rel: 0,
          enablejsapi: 1, iv_load_policy: 3, fs: 0, origin: window.location.origin
        },
        events: {
          onReady: () => {
            ytReady = true; resolve();
            try { handleYtReady(); } catch {}
          },
          onStateChange: (ev) => {
            try {
              if (ev.data === window.YT.PlayerState.PLAYING) {
                ytFails = 0;
                if (ytIsMutedSafe()) {
                  /* 무음 상태로 재생 중(iOS 자동재생 차단 우회): 아직 소리는 안 나므로 첫 터치에서 unMute */
                  bgmPlayingConfirmed = false; bgmMutedFallback = true; bgmTapHintOn = true;
                  updateBgmNow(); setBgmStatus(BGM_UNLOCK_HINT); armBgmAutoplayUnlock();
                  return;
                }
                bgmMutedFallback = false; bgmPlayingConfirmed = true;
                setBgmStatus(""); confirmBgmAutoPlaying(); updateBgmNow();
              } else if (ev.data === window.YT.PlayerState.CUED || ev.data === window.YT.PlayerState.PAUSED || ev.data === window.YT.PlayerState.BUFFERING) {
                bgmPlayingConfirmed = false; updateBgmNow();
                if (IS_IOS && (ev.data === window.YT.PlayerState.CUED || ev.data === window.YT.PlayerState.PAUSED) && bgmAutoPending && (bgmState === "playing" || bgmState === "photo")) {
                  /* iOS: 준비만 된 상태(CUED) → 첫 터치 안내를 계속 보여 줌 */
                  bgmTapHintOn = true; updateBgmNow();
                }
              }
              if (ev.data === window.YT.PlayerState.ENDED) {
                bgmPlayingConfirmed = false;
                if (bgmState === "playing") playNextTrack();
                else if (bgmState === "photo") { bgmState = "photo_paused"; updateBgmNow(); renderBgmList(); setBgmStatus("사진첩 배경음악이 끝났어요."); }
              }
            } catch {}
          },
          onAutoplayBlocked: () => {
            /* 브라우저가 자동재생을 막았다고 알려 오면 곧바로 첫 터치 안내로 전환 */
            try {
              if (bgmState !== "playing" && bgmState !== "photo") return;
              bgmPlayingConfirmed = false; bgmTapHintOn = true;
              updateBgmNow(); setBgmStatus(BGM_UNLOCK_HINT);
              armBgmAutoplayUnlock();
            } catch {}
          },
          onError: () => {
            if (bgmState === "photo" || bgmState === "photo_paused") {
              stopPhotoBgm();
              setBgmStatus("이 유튜브 영상을 바로 재생할 수 없어요. 링크를 확인해 주세요.");
              return;
            }
            if (bgmState !== "playing") return;
            ytFails++;
            if (ytFails >= Math.max(2, bgmList.length)) {
              stopBgmInternal(); setBgmStatus("재생할 수 있는 곡이 없어요. 링크를 확인해 주세요."); return;
            }
            setBgmStatus("이 영상을 바로 재생할 수 없어요. 다음 곡으로 넘어갑니다.");
            setTimeout(() => { if (bgmState === "playing") playNextTrack(); }, 900);
          }
        }
      });
      setTimeout(resolve, 9000);
    }));
  }

  /* onReady: 플레이어가 준비된 순간. iOS에서는 첫 터치 전까지 재생을 시도하지 않고 기다립니다. */
  function handleYtReady() {
    if (bgmState !== "playing" && bgmState !== "photo") { ytPendingPlay = false; return; }
    ytPendingPlay = false;
    if (IS_IOS && !bgmUserTouched) {
      bgmTapHintOn = true;
      updateBgmNow(); setBgmStatus(BGM_UNLOCK_HINT); armBgmAutoplayUnlock();
      return;
    }
    startYtAudibleAttempt();
  }

  function currentTrack() { return bgmList[bgmIndex] || bgmList[0]; }
  function setBgmStatus(msg) { const el = $("bgmStatus"); if (el) el.textContent = msg || ""; }
  function isYtPlayingNow() {
    try { return !!(ytReady && ytPlayer && ytPlayer.getPlayerState && ytPlayer.getPlayerState() === 1); } catch { return false; }
  }
  function updateBgmNow() {
    const inPhoto = !!(photoBgm && (bgmState === "photo" || bgmState === "photo_paused"));
    const t = inPhoto ? { title: "♪ 사진첩 · " + photoBgm.title } : currentTrack();
    const titleEl = $("bgmTitle");
    if (titleEl) { const txt = t ? t.title : ""; if (titleEl.textContent !== txt) titleEl.textContent = txt; }
    /* 실제로 유튜브가 소리 있는 PLAYING(1)을 알려온 뒤에만 재생중 표시 (iOS 자동재생 차단 때 거짓 '재생중' 방지) */
    const playing = bgmPlayingConfirmed && (bgmState === "playing" || bgmState === "photo");
    /* 첫 터치를 기다리는 '재생 준비' 상태 → BGM 바에 '♪ 터치하면 재생' 깜빡임 */
    const armed = !!(bgmAutoPending && bgmTapHintOn && !playing && (bgmState === "playing" || bgmState === "photo"));
    const dock = $("bgmDock"); if (dock) { dock.classList.toggle("playing", playing); dock.classList.toggle("armed", armed); }
    const disc = $("bgmDisc"); if (disc) disc.classList.toggle("playing", playing);
    const headHint = $("bgmHeadHint"); if (headHint) headHint.hidden = armed;
    const pb = $("bgmPlayBtn");
    if (pb) pb.textContent = bgmState === "playing" ? (playing ? "▶ 재생중" : "▶ 재생") : (bgmState === "photo" ? "▶ 사진BGM" : "▶ 재생");
    updatePhotoMusicBars();
  }
  function renderBgmList() {
    const list = $("bgmList"); if (!list) return;
    const inPhoto = !!(photoBgm && (bgmState === "photo" || bgmState === "photo_paused"));
    list.innerHTML = (inPhoto ? `
      <div class="bgm-item active photo-mode-item">
        <button type="button" class="bgm-item-play" id="bgmPhotoReturn" title="BGM 목록으로 돌아가기">
          <span class="bgm-item-ico">♪</span><span class="bgm-item-title">[사진첩] ${esc(photoBgm.title)} · 목록으로</span>
        </button>
      </div>` : "") + bgmList.map((t, i) => `
      <div class="bgm-item${!inPhoto && i === bgmIndex ? " active" : ""}">
        <button type="button" class="bgm-item-play" data-idx="${i}">
          <span class="bgm-item-ico">${t.type === "organ" ? "♪" : "▶"}</span><span class="bgm-item-title">${esc(t.title)}</span>
        </button>
        ${t.type === "organ" ? "" : `<button type="button" class="bgm-del" data-del="${i}" title="삭제" aria-label="곡 삭제">✕</button>`}
      </div>`).join("");
    const ret = $("bgmPhotoReturn"); if (ret) ret.onclick = () => exitPhotoBgm(true);
    list.querySelectorAll("[data-idx]").forEach(b => b.onclick = () => {
      if (photoBgm) { photoBgm = null; stopOrgan(); stopYtInternal(); bgmState = "stopped"; bgmLoadedKey = ""; }
      bgmIndex = +b.dataset.idx; persistBgm(); bgmState = "playing"; playBgm();
    });
    list.querySelectorAll("[data-del]").forEach(b => b.onclick = (e) => {
      e.stopPropagation();
      const idx = +b.dataset.del;
      if (!inPhoto && idx === bgmIndex && bgmState !== "stopped") stopBgmInternal();
      bgmList.splice(idx, 1);
      if (!bgmList.length) { bgmList = DEFAULT_BGM.map(t => ({ ...t })); bgmIndex = 0; }
      else if (bgmIndex >= bgmList.length) bgmIndex = bgmList.length - 1;
      persistBgm(); renderBgmList(); updateBgmNow();
      setBgmStatus("곡을 삭제했어요.");
    });
  }
  function startOrgan() {
    if (bgmOn) return;
    bgmOn = true; bgmStep = 0;
    bgmTick(); bgmTimer = setInterval(bgmTick, 360);
  }
  function stopOrgan() { bgmOn = false; clearInterval(bgmTimer); bgmTimer = null; bgmStep = 0; }
  function stopYtInternal() { if (ytPlayer && ytReady && ytPlayer.stopVideo) { try { ytPlayer.stopVideo(); } catch {} } }
  function pauseYtInternal() { if (ytPlayer && ytReady && ytPlayer.pauseVideo) { try { ytPlayer.pauseVideo(); } catch {} } }

  const audioBus = ("BroadcastChannel" in window) ? new BroadcastChannel("win98-audio") : null;
  if (audioBus) audioBus.onmessage = (e) => {
    if (e.data && e.data.from === "winamp" && e.data.type === "play") {
      if (bgmState === "playing") { pauseBgm(true); setBgmStatus("Winamp이 재생 중이라 BGM을 잠시 멈췄어요."); }
      else if (bgmState === "photo") { pausePhotoBgm(true); setBgmStatus("Winamp이 재생 중이라 사진 BGM을 잠시 멈췄어요."); }
    }
  };
  function announcePlay() { if (audioBus) { try { audioBus.postMessage({ from: "saimaeul", type: "play" }); } catch {} } }

  function startYtCurrent() {
    const t = currentTrack();
    if (!t || t.type !== "yt") return;
    bgmPlayingConfirmed = false;
    updateBgmNow();
    if (!(ytReady && ytPlayer)) {
      ytPendingPlay = true;
      ensureYtPlayer(t.vid).then(() => {
        if (ytReady && ytPlayer) return; /* onReady(handleYtReady)가 이미 재생/대기 처리를 마췄습니다 */
        ytPendingPlay = false;
        if (bgmState === "playing") { stopBgmInternal(); setBgmStatus("YouTube 플레이어를 불러오지 못했어요. 잠시 후 다시 눌러 주세요."); }
      });
      return;
    }
    if (IS_IOS && !bgmUserTouched) {
      /* iOS: 첫 터치 전에는 무리하게 틀지 않고 준비만 해 둡니다 (다음 곡으로 넘어간 경우 곡만 미리 바꿔 끼워 둠) */
      try { if (ytPlayer.loadVideoById) ytPlayer.loadVideoById(t.vid); } catch {}
      bgmTapHintOn = true; updateBgmNow(); setBgmStatus(BGM_UNLOCK_HINT); armBgmAutoplayUnlock();
      return;
    }
    try { ytPlayer.loadVideoById(t.vid); } catch {}
    startYtAudibleAttempt();
  }
  function playBgm() {
    const t = currentTrack(); if (!t) return;
    if (photoBgm) photoBgm = null;
    announcePlay();
    setBgmStatus("");
    if (bgmState === "paused" && bgmLoadedKey === t.id) {
      bgmState = "playing"; bgmPlayingConfirmed = false; updateBgmNow(); renderBgmList();
      if (t.type === "organ") startOrgan();
      else if (ytReady && ytPlayer) startYtAudibleAttempt(); else startYtCurrent();
      return;
    }
    stopOrgan(); stopYtInternal();
    bgmLoadedKey = t.id;
    bgmState = "playing"; bgmPlayingConfirmed = false;
    updateBgmNow(); renderBgmList();
    if (t.type === "organ") startOrgan();
    else startYtCurrent();
  }
  function pauseBgm(silent) {
    if (bgmState !== "playing") return;
    cancelBgmAutoplay();
    clearTimeout(bgmAutoplayCheckTimer);
    bgmState = "paused"; bgmPlayingConfirmed = false;
    stopOrgan(); pauseYtInternal(); ytPendingPlay = false;
    updateBgmNow(); renderBgmList();
    if (!silent) setBgmStatus("일시정지됨");
  }
  function stopBgmInternal() {
    cancelBgmAutoplay();
    clearTimeout(bgmAutoplayCheckTimer);
    bgmState = "stopped"; bgmPlayingConfirmed = false; bgmLoadedKey = ""; ytPendingPlay = false; ytFails = 0;
    stopOrgan(); stopYtInternal();
    updateBgmNow(); renderBgmList();
  }
  function stopBgm() { stopBgmInternal(); setBgmStatus("정지됨"); }
  function playNextTrack() {
    if (!bgmList.length) return;
    bgmIndex = (bgmIndex + 1) % bgmList.length;
    persistBgm();
    bgmState = "playing";
    playBgm();
  }

  /* ---------- BGM 자동재생: 미니홈피에 들어오면 노래가 바로 나와요 ----------
     - 데스크톱·안드로이드: 들어오자마자 소리 있는 자동재생을 시도하고, 막히면 첫 터치 순간에
       다시 playVideo()를 호출합니다.
     - iOS: 플레이어를 미리 준비만 해 두고, 첫 터치 순간(같은 제스처 안)에 playVideo()를 호출합니다.
       그래도 막히면 무음 자동재생으로 시작해 두고, 다음 터치에 unMute()로 소리만 켭니다.
     - 소리가 아직 안 날 때는 BGM 바에 '♪ 터치하면 재생'이 살랑살랑 깜빡여 준비됐음을 알려 줍니다. */
  const BGM_UNLOCK_HINT = "화면을 한 번 톡 누르면 BGM이 바로 재생돼요 ♪";
  const BGM_UNLOCK_EVENTS = ["pointerdown", "touchstart", "touchend", "click", "keydown"];

  /* 사용자 제스처 안(또는 데스크톱 자동 시도)에서 곧바로 소리 있는 재생을 시도합니다. */
  function startYtAudibleAttempt() {
    if (!(ytReady && ytPlayer)) return;
    bgmMutedFallbackTried = false;
    try { if (ytPlayer.unMute) ytPlayer.unMute(); } catch {}
    try { if (ytPlayer.setVolume) ytPlayer.setVolume(100); } catch {}
    try { ytPlayer.playVideo(); } catch {}
    scheduleBgmAutoplayCheck(1200);
  }

  /* 재생 시도 뒤 ~1.2초 안에 소리 있는 PLAYING(1)이 확인되지 않으면(자동재생 차단 등)
     첫 터치 안내를 띄우고, iOS에서는 무음 자동재생으로라도 시작해 둡니다. */
  function scheduleBgmAutoplayCheck(delay) {
    clearTimeout(bgmAutoplayCheckTimer);
    bgmAutoplayCheckTimer = setTimeout(() => {
      if (bgmState !== "playing" && bgmState !== "photo") return;
      if (isCurrentBgmAudiblyPlaying()) {
        bgmPlayingConfirmed = true; bgmMutedFallback = false; updateBgmNow(); confirmBgmAutoPlaying(); return;
      }
      if (ytPlayerStateSafe() === 3) { scheduleBgmAutoplayCheck(1500); return; } /* 버퍼링 중이면 조금 더 기다림 */
      bgmPlayingConfirmed = false; updateBgmNow();
      if (!(bgmState === "playing" || bgmState === "photo")) return;
      bgmTapHintOn = true; updateBgmNow();
      if (!bgmAutoPending) return;
      setBgmStatus(BGM_UNLOCK_HINT);
      if (isYtPlayingNow() && ytIsMutedSafe()) { bgmMutedFallback = true; armBgmAutoplayUnlock(); return; }
      if (IS_IOS && bgmUserTouched && !bgmMutedFallbackTried && ytReady && ytPlayer) {
        /* iOS에서 첫 터치 뒤에도 소리 있는 재생이 안 걸리면 무음 자동재생으로 시작해 두고
           (iOS는 무음 자동재생 허용), 다음 터치에서 unMute()만 하면 소리가 나게 합니다. */
        bgmMutedFallbackTried = true; bgmMutedFallback = true;
        try { if (ytPlayer.mute) ytPlayer.mute(); ytPlayer.playVideo(); } catch {}
        scheduleBgmAutoplayCheck(1200);
        return;
      }
      armBgmAutoplayUnlock();
    }, delay == null ? 1200 : delay);
  }

  function isUserAddedBgmTrack(t) {
    return !!(t && t.type === "yt" && t.vid && t.id !== ("yt-" + t.vid));
  }
  function pickAutoplayBgmIndex() {
    if (!Array.isArray(bgmList) || !bgmList.length) return 0;
    const cur = bgmList[bgmIndex];
    if (isUserAddedBgmTrack(cur)) return bgmIndex;            /* 지금 곡이 내가 추가한 유튜브 곡이면 그 곡 */
    const userIdx = bgmList.findIndex(isUserAddedBgmTrack);   /* 내가 추가한 유튜브 곡이 있으면 그 곡 우선 */
    if (userIdx >= 0) return userIdx;
    if (cur && cur.type === "yt") return bgmIndex;            /* 현재 곡 */
    const ytIdx = bgmList.findIndex(t => t && t.type === "yt");
    if (ytIdx >= 0) return ytIdx;                              /* 첫 유튜브 곡 */
    return 0;                                                  /* 마지막엔 추억의 오르골 */
  }
  function isCurrentBgmAudiblyPlaying() {
    try {
      if (photoBgm) return isYtPlayingNow() && !ytIsMutedSafe();
      const t = currentTrack(); if (!t) return false;
      if (t.type === "organ") return false;
      return isYtPlayingNow() && !ytIsMutedSafe(); /* PLAYING(1)이면서 음소거가 아닐 때만 '소리 나는 재생' */
    } catch { return false; }
  }
  function disarmBgmAutoplayUnlock() {
    BGM_UNLOCK_EVENTS.forEach(ev => document.removeEventListener(ev, onBgmUnlockGesture, true));
    bgmAutoPending = false; bgmTapHintOn = false; bgmMutedFallback = false; bgmMutedFallbackTried = false;
    updateBgmNow();
  }
  function confirmBgmAutoPlaying() {
    if (!bgmAutoPending) return;
    if (!isCurrentBgmAudiblyPlaying()) return;
    const wasHinted = ($("bgmStatus") && $("bgmStatus").textContent === BGM_UNLOCK_HINT);
    disarmBgmAutoplayUnlock();
    if (wasHinted) setBgmStatus("");
  }
  function nudgeBgmOnUserGesture() {
    if (!bgmAutoPending) return;
    if (bgmState !== "playing" && bgmState !== "photo") return; /* 사용자가 직접 멈춘 상태면 건드리지 않음 */
    try {
      if (!bgmCtx) bgmCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (bgmCtx && bgmCtx.state === "suspended") { const pr = bgmCtx.resume(); if (pr && pr.catch) pr.catch(() => {}); }
    } catch {}
    /* 사용자 제스처 바로 안에서(동기 호출!) unMute + setVolume + playVideo */
    if (ytReady && ytPlayer) startYtAudibleAttempt();
  }
  function onBgmUnlockGesture() {
    bgmUserTouched = true;
    nudgeBgmOnUserGesture();
  }
  function armBgmAutoplayUnlock() {
    if (bgmAutoPending) { updateBgmNow(); return; }
    bgmAutoPending = true;
    BGM_UNLOCK_EVENTS.forEach(ev => document.addEventListener(ev, onBgmUnlockGesture, { capture: true, passive: true }));
    updateBgmNow();
  }
  function autoplayBgmOnEnter() {
    if (photoBgm) return; /* 사진첩 배경음악이 이미 흐르고 있으면 그대로 둠 */
    const saveIdx = bgmIndex;
    /* 페이지를 새로 열면 항상 처음 상태이므로 저장된 인덱스를 기준으로 곡을 고름 */
    bgmIndex = pickAutoplayBgmIndex();
    bgmAutoIndex = bgmIndex;
    if (bgmIndex !== saveIdx) persistBgm();
    bgmState = "playing";
    bgmPlayingConfirmed = false;
    bgmLoadedKey = "";
    bgmMutedFallback = false; bgmMutedFallbackTried = false; bgmTapHintOn = false;
    playBgm();
    armBgmAutoplayUnlock();
    if (!IS_IOS) {
      /* 데스크톱·안드로이드: onReady에서 곧바로 소리 있는 재생을 시도하고,
         시간 안에 PLAYING이 아니면 첫 터치 안내로 바꿉니다. */
      scheduleBgmAutoplayCheck(1800);
    }
    /* iOS: onReady에서 플레이어만 준비해 두고 첫 터치를 기다립니다(handleYtReady). */
  }
  function cancelBgmAutoplay() {
    if (!bgmAutoPending) return;
    disarmBgmAutoplayUnlock();
    if ($("bgmStatus") && $("bgmStatus").textContent === BGM_UNLOCK_HINT) setBgmStatus("");
  }

  /* ---------- photo BGM: 사진에 붙인 유튜브 곡을 BGM 플레이어로 재생 / 목록 복귀 ---------- */
  let photoBgm = null; // { vid, title, photoId, prevIndex, prevWasPlaying }
  function playPhotoBgm(ph) {
    const mu = photoMusic(ph); if (!mu) return;
    const same = !!(photoBgm && photoBgm.vid === mu.youtubeId);
    if (!same) {
      const prevIdx = photoBgm ? photoBgm.prevIndex : bgmIndex;
      const prevWas = photoBgm ? photoBgm.prevWasPlaying : (bgmState === "playing");
      photoBgm = { vid: mu.youtubeId, title: mu.title || "사진첩 배경음악", photoId: ph.id, prevIndex: prevIdx, prevWasPlaying: prevWas };
    } else {
      photoBgm.photoId = ph.id; photoBgm.title = mu.title || photoBgm.title;
    }
    announcePlay(); setBgmStatus("");
    if (bgmState === "photo_paused" && bgmLoadedKey === "photo-" + mu.youtubeId) {
      bgmState = "photo"; bgmPlayingConfirmed = false; updateBgmNow(); renderBgmList();
      if (ytReady && ytPlayer) startYtAudibleAttempt();
      return;
    }
    stopOrgan(); stopYtInternal(); ytPendingPlay = false; ytFails = 0;
    bgmLoadedKey = "photo-" + mu.youtubeId;
    bgmState = "photo"; bgmPlayingConfirmed = false;
    updateBgmNow(); renderBgmList();
    if (!(ytReady && ytPlayer)) {
      ytPendingPlay = true;
      ensureYtPlayer(mu.youtubeId).then(() => {
        if (ytReady && ytPlayer) return; /* onReady(handleYtReady)가 이미 처리 */
        ytPendingPlay = false;
        if (bgmState === "photo") { stopPhotoBgm(); setBgmStatus("YouTube 플레이어를 불러오지 못했어요. 잠시 후 다시 눌러 주세요."); }
      });
    } else {
      try { ytPlayer.loadVideoById(mu.youtubeId); } catch {}
      startYtAudibleAttempt();
    }
  }
  function pausePhotoBgm(silent) {
    if (bgmState !== "photo") return;
    cancelBgmAutoplay();
    clearTimeout(bgmAutoplayCheckTimer);
    bgmState = "photo_paused"; bgmPlayingConfirmed = false; pauseYtInternal(); ytPendingPlay = false;
    updateBgmNow(); renderBgmList();
    if (!silent) setBgmStatus("일시정지됨");
  }
  function stopPhotoBgm() {
    if (bgmState !== "photo" && bgmState !== "photo_paused") { if (photoBgm) photoBgm = null; return; }
    cancelBgmAutoplay();
    clearTimeout(bgmAutoplayCheckTimer);
    stopYtInternal(); stopOrgan(); ytPendingPlay = false; ytFails = 0;
    bgmState = "stopped"; bgmPlayingConfirmed = false; bgmLoadedKey = "";
    if (photoBgm) bgmIndex = Math.max(0, Math.min(bgmList.length - 1, Number(photoBgm.prevIndex) || 0));
    photoBgm = null;
    updateBgmNow(); renderBgmList();
    setBgmStatus("정지됨");
  }
  function exitPhotoBgm(resumePrev) {
    if (!photoBgm) return;
    const prevIndex = photoBgm.prevIndex, prevWas = photoBgm.prevWasPlaying;
    const wasPhoto = bgmState === "photo" || bgmState === "photo_paused";
    photoBgm = null;
    if (wasPhoto) { clearTimeout(bgmAutoplayCheckTimer); stopYtInternal(); stopOrgan(); bgmState = "stopped"; bgmPlayingConfirmed = false; bgmLoadedKey = ""; ytPendingPlay = false; }
    bgmIndex = Math.max(0, Math.min(bgmList.length - 1, Number(prevIndex) || 0));
    updateBgmNow(); renderBgmList();
    if (wasPhoto && prevWas && resumePrev !== false) {
      bgmState = "playing"; playBgm();
      setBgmStatus("BGM 목록의 이전 곡으로 돌아왔어요.");
    } else if (wasPhoto) {
      setBgmStatus("BGM 목록으로 돌아왔어요. 목록에서 곡을 눌러 재생해 보세요.");
    }
  }
  function updatePhotoMusicBars() {
    document.querySelectorAll(".photo-music-bar[data-pmid]").forEach(bar => {
      const ph = S.photos.find(x => x.id === bar.dataset.pmid);
      const mu = photoMusic(ph); if (!mu) return;
      const active = !!(photoBgm && photoBgm.vid === mu.youtubeId && (bgmState === "photo" || bgmState === "photo_paused"));
      bar.classList.toggle("now", active);
      const st = bar.querySelector("[data-pm-state]");
      if (st) st.textContent = active ? (bgmState === "photo" ? "재생 중 ♪" : "일시정지") : "";
    });
  }

  if ($("bgmPlayBtn")) $("bgmPlayBtn").onclick = () => {
    bgmUserTouched = true;
    if (bgmState === "photo" || bgmState === "photo_paused") {
      const wasPrev = photoBgm ? photoBgm.prevWasPlaying : false;
      exitPhotoBgm(true);
      if (!wasPrev && bgmState !== "playing") playBgm();
      return;
    }
    if (bgmState === "playing") {
      /* 아직 소리가 안 나는 대기/무음 상태라면, 이 클릭(사용자 제스처) 안에서 바로 재생합니다 */
      if (!bgmPlayingConfirmed) {
        if (bgmAutoPending) nudgeBgmOnUserGesture();
        else if (ytReady && ytPlayer) startYtAudibleAttempt();
        else startYtCurrent();
      }
      return;
    }
    if (bgmState === "stopped") setBgmStatus(""); playBgm();
  };
  if ($("bgmPauseBtn")) $("bgmPauseBtn").onclick = () => { if (bgmState === "photo") { pausePhotoBgm(false); return; } pauseBgm(false); };
  if ($("bgmStopBtn")) $("bgmStopBtn").onclick = () => { if (bgmState === "photo" || bgmState === "photo_paused") { stopPhotoBgm(); return; } stopBgm(); };
  if ($("bgmNextBtn")) $("bgmNextBtn").onclick = () => { if (photoBgm) exitPhotoBgm(false); bgmState = "playing"; playNextTrack(); };
  if ($("bgmAddBtn")) $("bgmAddBtn").onclick = () => {
    const row = $("bgmAddRow");
    row.classList.toggle("hidden");
    if (!row.classList.contains("hidden")) $("bgmUrlInput").focus();
  };
  function parseYoutubeId(raw) {
    const s = String(raw || "").trim();
    if (!s) return "";
    const m = s.match(/(?:v=|youtu\.be\/|shorts\/|embed\/|live\/)([A-Za-z0-9_-]{11})/) || s.match(/^([A-Za-z0-9_-]{11})$/);
    return m ? m[1] : "";
  }
  async function addBgmFromUrl() {
    const vid = parseYoutubeId($("bgmUrlInput").value);
    if (!vid) { setBgmStatus("유튜브 주소나 11자리 영상 ID를 넣어 주세요."); return; }
    if (bgmList.some(t => t.vid === vid)) { setBgmStatus("이미 플레이리스트에 있는 곡이에요."); return; }
    const btn = $("bgmAddSubmit");
    btn.disabled = true; btn.textContent = "확인 중...";
    let title = "YouTube 영상 (" + vid + ")";
    try {
      const res = await fetch("https://www.youtube.com/oembed?url=" + encodeURIComponent("https://www.youtube.com/watch?v=" + vid) + "&format=json");
      if (res.ok) { const d = await res.json(); if (d && d.title) title = d.title; }
    } catch {}
    bgmList.push({ id: "yt-" + vid + "-" + uid().slice(-4), type: "yt", vid, title });
    persistBgm(); renderBgmList(); updateBgmNow();
    $("bgmUrlInput").value = ""; $("bgmAddRow").classList.add("hidden");
    btn.disabled = false; btn.textContent = "추가";
    setBgmStatus("플레이리스트에 추가했어요. 목록에서 눌러 재생해 보세요!");
  }
  if ($("bgmAddSubmit")) $("bgmAddSubmit").onclick = addBgmFromUrl;
  if ($("bgmUrlInput")) $("bgmUrlInput").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); addBgmFromUrl(); } });

  renderBgmList();
  updateBgmNow();

  /* 페이지에 들어오자마자 BGM 자동재생 시도 (desktop의 싸이마을 아이콘은 ?autoplay=1 을 붙여 들어옴) */
  try { sessionStorage.removeItem("saimaeul_autoplay"); } catch {}
  setTimeout(() => { try { autoplayBgmOnEnter(); } catch {} }, 0);

  /* 간단한 BGM 상태 조회 API (디버깅·자동검증용) */
  window.SaimBgm = {
    state: () => {
      let ps = -1;
      try { ps = (ytReady && ytPlayer && ytPlayer.getPlayerState) ? ytPlayer.getPlayerState() : -1; } catch {}
      return {
        bgmState, bgmOn, bgmIndex, track: currentTrack() ? currentTrack().title : "",
        trackId: currentTrack() ? currentTrack().id : "", trackType: currentTrack() ? currentTrack().type : "",
        ytReady, playerState: ps, organCtx: bgmCtx ? bgmCtx.state : "", autoPending: bgmAutoPending,
        audiblyPlaying: isCurrentBgmAudiblyPlaying(), playingConfirmed: bgmPlayingConfirmed, photoBgm: !!photoBgm,
        muted: ytIsMutedSafe(), isIos: IS_IOS, userTouched: bgmUserTouched, mutedFallback: bgmMutedFallback,
        tapHint: !!(($("bgmDock") || {}).classList && $("bgmDock").classList.contains("armed")),
        uiPlayBtn: ($("bgmPlayBtn") || {}).textContent || "",
        list: bgmList.map(t => ({ id: t.id, type: t.type, title: t.title })),
        status: ($("bgmStatus") || {}).textContent || ""
      };
    }
  };

  /* ---------- contact masking ---------- */
  function maskContact(text) {
    let out = String(text || "");
    let masked = false;
    const patterns = [
      /01[016789][-.\s]?\d{3,4}[-.\s]?\d{4}/g,
      /(카카오톡?|카톡|kakao|kakaotalk|kakao\s*id|오픈채팅)(\s*(아이디|id))?\s*[:：]?\s*[A-Za-z0-9_.-]{3,}/gi,
      /\b(?=[A-Za-z0-9_.-]{5,}\b)(?=[A-Za-z0-9_.-]*[A-Za-z])(?=[A-Za-z0-9_.-]*\d)[A-Za-z0-9_.-]+\b/g,
      /(계좌|농협|국민|신한|우리|하나|카카오뱅크|토스)\s*[:：]?\s*[\d-]{6,}/g,
      /\b\d{2,4}[-.\s]\d{3,4}[-.\s]\d{4}\b/g,
      /\b[\w.+-]+@[\w-]+\.[\w.]+\b/g
    ];
    patterns.forEach(re => {
      out = out.replace(re, (m) => {
        masked = true;
        const visible = m.slice(0, 2);
        return visible + m.slice(2).replace(/[A-Za-z0-9가-힣]/g, "*");
      });
    });
    return { text: out, masked };
  }
  window.maskContact = maskContact;

  /* ---------- meet data adapter ---------- */
  const LocalMeetAdapter = {
    async listProfiles() { return JSON.parse(JSON.stringify(S.meetProfiles)); },
    async saveProfile(profile) {
      const i = S.meetProfiles.findIndex(x => x.id === profile.id);
      if (i >= 0) S.meetProfiles[i] = profile; else S.meetProfiles.unshift(profile);
      persist(); return profile;
    },
    async listMessages() { return JSON.parse(JSON.stringify(S.meetMessages)); },
    async sendMessage(msg) { S.meetMessages.unshift(msg); persist(); return msg; },
    async reportProfile(id, reason) {
      const p = S.meetProfiles.find(x => x.id === id); if (!p) return;
      p.reports = (p.reports || 0) + 1;
      p.reportReasons = p.reportReasons || []; p.reportReasons.push(reason);
      if (p.reports >= 3) p.hidden = true;
      persist();
    },
    async blockProfile(id) { if (!S.meetBlocked.includes(id)) S.meetBlocked.push(id); persist(); },
    async unblockProfile(id) { S.meetBlocked = S.meetBlocked.filter(x => x !== id); persist(); }
  };
  const ApiMeetAdapter = {
    async listProfiles() { const r = await fetch("/api/profiles"); const d = await r.json(); return d.profiles || []; },
    async saveProfile(profile) { const r = await fetch("/api/profiles", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(profile) }); return r.json(); },
    async listMessages() { return []; },
    async sendMessage(msg) { return msg; },
    async reportProfile() {}, async blockProfile() {}, async unblockProfile() {}
  };
  const MeetStore = LocalMeetAdapter; /* 나중에 서버 DB를 붙일 때 ApiMeetAdapter로 교체 */
  window.MeetStore = MeetStore;

  function ageFromBirth(birth) {
    if (!birth) return 0;
    const b = new Date(birth), n = new Date();
    let age = n.getFullYear() - b.getFullYear();
    const m = n.getMonth() - b.getMonth();
    if (m < 0 || (m === 0 && n.getDate() < b.getDate())) age--;
    return age;
  }
  function ageGroupOf(age) {
    if (age < 20) return "10대";
    if (age < 30) return "20대";
    if (age < 40) return "30대";
    if (age < 50) return "40대";
    return "50대+";
  }
  const REGIONS = ["서울", "경기", "인천", "부산", "대구", "대전", "광주", "울산", "기타"];
  const AGE_GROUPS = ["20대", "30대", "40대", "50대+"];
  let meetFilter = { gender: "", age: "", region: "", tag: "" };
  let meetMsgBox = "in";

  function renderMeet(p) {
    const myProfile = S.meetProfiles.find(x => x.owner);
    p.innerHTML = `
      <div class="tab-head"><span class="tab-title">만남 게시판</span>
        <span class="pixel-btn-row"><button type="button" class="btn-dot small" id="meetMsgBtn">쪽지함</button><button type="button" class="btn-dot small" id="meetBlockedBtn">차단 목록</button></span>
      </div>
      <div class="meet-notice">이 페이지는 추억 재현용 데모이며, 실제 회원·매칭 서비스가 아닙니다. 모든 프로필은 이 브라우저에만 저장됩니다. 지인 초대 없이 누구나 직접 프로필을 등록하는 공개 방식입니다.</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px;">
        <button type="button" class="btn-dot pink" id="meetRegBtn">내 프로필 ${myProfile ? "수정" : "등록"}</button>
        <button type="button" class="btn-dot" id="meetClearBtn">필터 초기화</button>
      </div>
      <div class="meet-filter">
        <select id="mfGender" class="input98"><option value="">성별 전체</option><option value="남">남</option><option value="여">여</option></select>
        <select id="mfAge" class="input98"><option value="">연령대 전체</option>${AGE_GROUPS.map(a => `<option value="${a}">${a}</option>`).join("")}</select>
        <select id="mfRegion" class="input98"><option value="">지역 전체</option>${REGIONS.map(r => `<option value="${r}">${r}</option>`).join("")}</select>
        <input id="mfTag" class="input98" style="flex:1;min-width:90px;" placeholder="관심사 검색 (예: 음악)">
      </div>
      <div id="meetRegBox" class="hidden" style="border:2px solid #d48fa8;background:#fff7fa;padding:8px;margin-bottom:8px;"></div>
      <div id="meetListWrap"></div>
      <div class="meet-notice" style="margin-top:8px;">안전 장치: 만 19세 이상만 등록 가능 · 신고 3회 누적 시 자동 숨김 · 연락처 패턴 자동 마스킹 · 차단한 상대는 목록과 쪽지에서 가려집니다.</div>`;

    $("mfGender").value = meetFilter.gender; $("mfAge").value = meetFilter.age; $("mfRegion").value = meetFilter.region; $("mfTag").value = meetFilter.tag;
    ["mfGender", "mfAge", "mfRegion"].forEach(id => $(id).onchange = () => { meetFilter.gender = $("mfGender").value; meetFilter.age = $("mfAge").value; meetFilter.region = $("mfRegion").value; renderMeetList(); });
    $("mfTag").oninput = () => { meetFilter.tag = $("mfTag").value.trim().toLowerCase(); renderMeetList(); };
    $("meetClearBtn").onclick = () => { meetFilter = { gender: "", age: "", region: "", tag: "" }; renderMeet(p); };
    $("meetRegBtn").onclick = () => openMeetReg(p);
    $("meetMsgBtn").onclick = () => openMsgBox("in");
    $("meetBlockedBtn").onclick = () => openBlockedList();

    renderMeetList();
    if (myProfile) { /* nothing else */ }
  }

  function renderMeetList() {
    const wrap = $("meetListWrap"); if (!wrap) return;
    let list = S.meetProfiles.filter(pr => !S.meetBlocked.includes(pr.id) && !pr.hidden && (pr.reports || 0) < 3);
    if (meetFilter.gender) list = list.filter(pr => pr.gender === meetFilter.gender);
    if (meetFilter.age) list = list.filter(pr => pr.ageGroup === meetFilter.age);
    if (meetFilter.region) list = list.filter(pr => pr.region === meetFilter.region);
    if (meetFilter.tag) list = list.filter(pr => (pr.tags || []).join(" ").toLowerCase().includes(meetFilter.tag) || (pr.intro || "").toLowerCase().includes(meetFilter.tag));
    list = [...list].sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));
    if (!list.length) { wrap.innerHTML = `<div class="tiny" style="padding:10px;text-align:center;">조건에 맞는 프로필이 없어요.</div>`; return; }
    let html = `<table class="meet-table"><thead><tr><th>프로필</th><th>성별/나이</th><th>지역</th><th>소개</th><th>관심사</th><th>관리</th></tr></thead><tbody>`;
    list.forEach(pr => {
      const av = (pr.avatarMode === "photo" && pr.photoData) ? `<img src="${pr.photoData}" alt="">` : minimiSvg(pr.avatarType || "carnival", pr.avatarMood || "smile", 30);
      const maskedIntro = maskContact(pr.intro || "").text;
      html += `<tr>
        <td><div class="meet-profile"><span class="av">${av}</span><span><b>${esc(pr.nickname)}</b>${pr.owner ? ` <span class="tag">내 프로필</span>` : ""}<br><span class="tiny">${esc(pr.createdAt || "").slice(0, 10)}</span></span></div></td>
        <td>${esc(pr.gender)} · ${esc(pr.ageGroup)} (${esc(pr.region)})</td>
        <td>${esc(pr.region)}</td>
        <td>${esc(maskedIntro)}<br><span class="tiny">찾는 상대: ${esc(pr.wantGender || "무관")} · ${esc(pr.wantAge || "무관")} · ${esc(pr.wantRegion || "무관")}${pr.visible === "photo" ? " · 사진 비공개" : ""}</span></td>
        <td>${(pr.tags || []).map(t => `<span class="tag">${esc(t)}</span>`).join("")}</td>
        <td><div class="pixel-btn-row">
          <button type="button" class="btn-dot small" data-act="wave" data-id="${pr.id}">파도타기</button>
          <button type="button" class="btn-dot small" data-act="msg" data-id="${pr.id}">쪽지</button>
          <button type="button" class="btn-dot small" data-act="report" data-id="${pr.id}">신고</button>
          <button type="button" class="btn-dot small" data-act="block" data-id="${pr.id}">차단</button>
        </div></td></tr>`;
    });
    html += `</tbody></table>`;
    wrap.innerHTML = html;
    wrap.querySelectorAll("button[data-act]").forEach(b => b.onclick = async () => {
      const id = b.dataset.id, act = b.dataset.act;
      const pr = S.meetProfiles.find(x => x.id === id); if (!pr) return;
      if (act === "wave") openFriendHome({ name: pr.nickname, note: pr.intro, type: pr.avatarType, mood: pr.avatarMood }, pr);
      else if (act === "msg") openSendMsg(pr);
      else if (act === "report") {
        const reason = prompt("신고 사유를 선택해 주세요:\n1. 부적절한 사진\n2. 사기·광고\n3. 욕설·비하\n4. 기타 (번호 또는 내용 입력)", "1");
        if (!reason) return;
        await MeetStore.reportProfile(id, reason);
        const updated = S.meetProfiles.find(x => x.id === id);
        if (updated && (updated.reports || 0) >= 3) alert("신고가 3회 누적되어 해당 프로필이 자동으로 숨겨졌습니다.");
        else alert("신고가 접수되었습니다. (누적 " + ((updated && updated.reports) || 1) + "회)");
        renderMeetList();
      } else if (act === "block") {
        if (!confirm(pr.nickname + "님을 차단할까요? 목록과 쪽지에서 완전히 가려집니다.")) return;
        await MeetStore.blockProfile(id); renderMeetList(); alert("차단되었습니다.");
      }
    });
  }

  function openMeetReg(p) {
    const box = $("meetRegBox");
    const my = S.meetProfiles.find(x => x.owner) || {};
    box.classList.remove("hidden");
    box.innerHTML = `
      <div class="side-title">내 만남 프로필 등록</div>
      <div class="form-row"><label>닉네임</label><input id="mrNick" class="input98" style="flex:1;" maxlength="16" value="${esc(my.nickname || "")}"></div>
      <div class="form-row"><label>성별</label><select id="mrGender" class="input98"><option value="남">남</option><option value="여">여</option></select>
        <label style="min-width:auto;">생년월일</label><input type="date" id="mrBirth" class="input98" value="${esc(my.birth || "")}"></div>
      <div class="form-row"><label>지역</label><select id="mrRegion" class="input98">${REGIONS.map(r => `<option value="${r}">${r}</option>`).join("")}</select>
        <span class="tiny">만 19세 이상만 등록할 수 있습니다.</span></div>
      <div class="form-row"><label>소개</label><input id="mrIntro" class="input98" style="flex:1;" maxlength="120" value="${esc(my.intro || "")}" placeholder="한 줄 소개"></div>
      <div class="form-row"><label>관심사</label><input id="mrTags" class="input98" style="flex:1;" value="${esc((my.tags || []).join(", "))}" placeholder="예: 음악, 영화, 카페"></div>
      <div class="form-row"><label>찾는 상대</label>
        <select id="mrWantGender" class="input98"><option value="무관">성별 무관</option><option value="남">남</option><option value="여">여</option></select>
        <select id="mrWantAge" class="input98"><option value="무관">연령 무관</option>${AGE_GROUPS.map(a => `<option value="${a}">${a}</option>`).join("")}</select>
        <select id="mrWantRegion" class="input98"><option value="전체">지역 무관</option>${REGIONS.map(r => `<option value="${r}">${r}</option>`).join("")}</select>
      </div>
      <div class="form-row"><label>공개 범위</label>
        <label style="min-width:auto;"><input type="radio" name="mrVisible" value="all" checked> 전체 공개</label>
        <label style="min-width:auto;"><input type="radio" name="mrVisible" value="photo"> 사진만 비공개</label>
        <label style="min-width:auto;"><input type="radio" name="mrAvatar" value="minimi" checked> 미니미</label>
        <label style="min-width:auto;"><input type="radio" name="mrAvatar" value="photo"> 사진 올리기</label>
        <input type="file" id="mrPhotoFile" accept="image/*" class="input98" style="max-width:150px;">
      </div>
      <div class="tiny">※ 전화번호·카톡ID·계좌번호 등 연락처는 자동으로 가려집니다.</div>
      <div class="pixel-btn-row" style="margin-top:6px;"><button type="button" class="btn-dot pink" id="mrSaveBtn">등록하기</button><button type="button" class="btn-dot small" id="mrCancelBtn">닫기</button></div>`;
    $("mrGender").value = my.gender || "남"; $("mrRegion").value = my.region || "서울";
    $("mrWantGender").value = my.wantGender || "무관"; $("mrWantAge").value = my.wantAge || "무관"; $("mrWantRegion").value = my.wantRegion || "전체";
    if (my.visible) document.querySelectorAll("input[name=mrVisible]").forEach(r => r.checked = r.value === my.visible);
    let uploadedPhoto = my.photoData || "";
    $("mrPhotoFile").onchange = (e) => {
      const f = e.target.files[0]; if (!f) return;
      resizeImageFile(f, 320, (d) => { uploadedPhoto = d; document.querySelector('input[name=mrAvatar][value=photo]').checked = true; });
    };
    $("mrCancelBtn").onclick = () => box.classList.add("hidden");
    $("mrSaveBtn").onclick = async () => {
      const nickname = $("mrNick").value.trim(), birth = $("mrBirth").value, intro = $("mrIntro").value.trim();
      if (!nickname) { alert("닉네임을 적어 주세요."); return; }
      if (!birth) { alert("생년월일을 입력해 주세요."); return; }
      const age = ageFromBirth(birth);
      if (age < 19) { alert("만 19세 이상만 등록할 수 있습니다. (현재 " + age + "세)"); return; }
      const masked = maskContact(intro);
      if (masked.masked) alert("연락처로 보이는 내용은 자동으로 가려서 등록합니다.");
      const avatarMode = document.querySelector('input[name=mrAvatar]:checked').value === "photo" && uploadedPhoto ? "photo" : "minimi";
      const profile = {
        id: my.id || "me_" + uid(),
        owner: true,
        nickname,
        gender: $("mrGender").value,
        birth,
        ageGroup: ageGroupOf(age),
        region: $("mrRegion").value,
        intro: masked.text,
        tags: $("mrTags").value.split(/[,\s]+/).map(s => s.trim()).filter(Boolean).slice(0, 8),
        avatarMode, avatarType: my.avatarType || S.profile.avatarType || "carnival", avatarMood: my.avatarMood || "smile", photoData: uploadedPhoto,
        wantGender: $("mrWantGender").value, wantAge: $("mrWantAge").value, wantRegion: $("mrWantRegion").value,
        visible: document.querySelector('input[name=mrVisible]:checked').value,
        createdAt: my.createdAt || new Date().toISOString(),
        reports: my.reports || 0, hidden: false
      };
      await MeetStore.saveProfile(profile);
      alert("프로필이 등록되었습니다!");
      renderMeet(p);
    };
  }

  function openSendMsg(pr) {
    const modal = $("meetModal"); modal.classList.add("open");
    $("meetModalTitle").textContent = pr.nickname + "님께 쪽지 보내기";
    $("meetModalBody").innerHTML = `<textarea id="sendMsgText" class="input98" maxlength="500" placeholder="쪽지 내용을 적어 주세요."></textarea>
      <div class="tiny" style="margin:4px 0;">연락처로 보이는 내용은 자동으로 가려집니다.</div>
      <div class="pixel-btn-row"><button type="button" class="btn-dot pink" id="sendMsgBtn">쪽지 보내기</button></div>`;
    $("sendMsgBtn").onclick = async () => {
      const text = $("sendMsgText").value.trim(); if (!text) { alert("내용을 적어 주세요."); return; }
      const masked = maskContact(text);
      if (masked.masked) alert("연락처로 보이는 내용은 자동으로 가려서 보냅니다.");
      const myName = (S.meetProfiles.find(x => x.owner) || {}).nickname || "한니발";
      await MeetStore.sendMessage({ id: "m_" + uid(), from: myName, to: pr.nickname, text: masked.text, date: todayStr() + " " + new Date().toTimeString().slice(0, 5), read: true, direction: "sent" });
      modal.classList.remove("open");
      alert("쪽지를 보냈습니다. (보낸 편지함에서 확인할 수 있어요)");
    };
  }

  function openMsgBox(tab) {
    meetMsgBox = tab || "in";
    const modal = $("meetModal"); modal.classList.add("open");
    $("meetModalTitle").textContent = "쪽지함";
    function draw() {
      let msgs = S.meetMessages.filter(m => m.direction === "in" || m.direction === "sent");
      msgs = msgs.filter(m => {
        const other = m.direction === "in" ? m.from : m.to;
        const pr = S.meetProfiles.find(x => x.nickname === other);
        return !pr || !S.meetBlocked.includes(pr.id);
      });
      msgs.filter(m => m.direction === meetMsgBox).sort((a, b) => String(b.date).localeCompare(String(a.date))).forEach(() => {});
      const listIn = msgs.filter(m => m.direction === "in"), listSent = msgs.filter(m => m.direction === "sent");
      const arr = meetMsgBox === "in" ? listIn : listSent;
      $("meetModalBody").innerHTML = `
        <div class="msg-tabs">
          <button type="button" class="btn-dot small ${meetMsgBox === "in" ? "pink" : ""}" id="msgTabIn">받은 편지함 (${listIn.length})</button>
          <button type="button" class="btn-dot small ${meetMsgBox === "sent" ? "pink" : ""}" id="msgTabSent">보낸 편지함 (${listSent.length})</button>
        </div>
        ${arr.length ? arr.map(m => {
          const other = m.direction === "in" ? m.from : m.to;
          const pr = S.meetProfiles.find(x => x.nickname === other);
          return `<div class="msg-item"><div class="mhead"><b>${m.direction === "in" ? "보낸 사람: " : "받는 사람: "}${esc(other)}</b><span>${esc(m.date)}</span></div>
            <div>${esc(m.text)}</div>
            <div class="pixel-btn-row" style="margin-top:3px;">
              ${pr ? `<button type="button" class="btn-dot small" data-msg-report="${pr.id}">신고</button><button type="button" class="btn-dot small" data-msg-block="${pr.id}">차단</button>` : ""}
              <button type="button" class="btn-dot small" data-msg-del="${m.id}">삭제</button>
            </div></div>`;
        }).join("") : `<div class="tiny" style="padding:8px;text-align:center;">쪽지가 없어요.</div>`}`;
      $("msgTabIn").onclick = () => { meetMsgBox = "in"; draw(); };
      $("msgTabSent").onclick = () => { meetMsgBox = "sent"; draw(); };
      $("meetModalBody").querySelectorAll("[data-msg-report]").forEach(b => b.onclick = async () => {
        const reason = prompt("신고 사유:", "욕설·비하"); if (!reason) return;
        await MeetStore.reportProfile(b.dataset.msgReport, reason); alert("신고가 접수되었습니다."); draw();
      });
      $("meetModalBody").querySelectorAll("[data-msg-block]").forEach(b => b.onclick = async () => {
        if (!confirm("이 상대를 차단할까요?")) return;
        await MeetStore.blockProfile(b.dataset.msgBlock);
        const pr = S.meetProfiles.find(x => x.id === b.dataset.msgBlock);
        if (pr) S.meetMessages = S.meetMessages.filter(m => m.from !== pr.nickname && m.to !== pr.nickname);
        persist(); draw(); renderMeetList();
      });
      $("meetModalBody").querySelectorAll("[data-msg-del]").forEach(b => b.onclick = () => {
        S.meetMessages = S.meetMessages.filter(m => m.id !== b.dataset.msgDel); persist(); draw();
      });
    }
    draw();
  }

  function openBlockedList() {
    const modal = $("meetModal"); modal.classList.add("open");
    $("meetModalTitle").textContent = "차단 목록";
    const blocked = S.meetProfiles.filter(p => S.meetBlocked.includes(p.id));
    $("meetModalBody").innerHTML = blocked.length ? blocked.map(p => `<div class="msg-item"><b>${esc(p.nickname)}</b> <button type="button" class="btn-dot small" data-unblock="${p.id}">차단 해제</button></div>`).join("") : `<div class="tiny">차단한 상대가 없습니다.</div>`;
    $("meetModalBody").querySelectorAll("[data-unblock]").forEach(b => b.onclick = async () => {
      await MeetStore.unblockProfile(b.dataset.unblock); openBlockedList(); renderMeetList();
    });
  }

  function openFriendHome(f, meetProfile) {
    const modal = $("meetModal"); modal.classList.add("open");
    $("meetModalTitle").textContent = f.name + "님의 미니홈피";
    const type = f.type || "carnival", mood = f.mood || "smile";
    $("meetModalBody").innerHTML = `
      <div style="display:flex;gap:8px;align-items:center;background:#fff7fa;border:1px dashed #d48fa8;padding:6px;">
        <div style="width:64px;height:64px;background:#fff;border:1px solid #b89a6a;">${minimiSvg(type, mood, 62)}</div>
        <div><b style="font-size:12px;color:#b03a6b;">${esc(f.name)}</b><br><span class="tiny">${esc(f.note || "")}</span>
        ${meetProfile ? `<br><span class="tiny">${esc(meetProfile.gender)} · ${esc(meetProfile.ageGroup)} · ${esc(meetProfile.region)}</span>` : ""}</div>
      </div>
      ${meetProfile ? `<div style="margin-top:6px;font-size:10px;line-height:1.6;">${esc(maskContact(meetProfile.intro || "").text)}<br>${(meetProfile.tags || []).map(t => `<span class="tag">${esc(t)}</span>`).join("")}</div>` : ""}
      <div class="side-title" style="margin-top:8px;">방명록 한 줄</div>
      <textarea id="waveMsg" class="input98" maxlength="200" placeholder="이 미니홈피에 인사 남기기"></textarea>
      <div class="pixel-btn-row" style="margin-top:4px;"><button type="button" class="btn-dot pink" id="waveSend">인사 남기기</button>
      ${meetProfile && !meetProfile.owner ? `<button type="button" class="btn-dot small" id="waveDm">쪽지 보내기</button>` : ""}</div>`;
    $("waveSend").onclick = () => {
      const text = $("waveMsg").value.trim(); if (!text) return;
      const masked = maskContact(text);
      S.guestbook.unshift({ id: uid(), nickname: "한니발", pw: "1234", content: masked.text, date: todayStr() + " " + new Date().toTimeString().slice(0, 5), scrap: false, type: S.profile.avatarType, mood: S.profile.avatarMood, reply: false });
      persist(); modal.classList.remove("open"); alert(f.name + "님의 미니홈피에 인사를 남겼어요! (내 방명록에도 기록됩니다)");
      if (masked.masked) alert("연락처로 보이는 내용은 자동으로 가려졌어요.");
    };
    if ($("waveDm")) $("waveDm").onclick = () => openSendMsg(meetProfile);
  }

  /* ---------- boot ---------- */
  document.addEventListener("contextmenu", (e) => { if (e.target.closest(".miniroom, .minimi-grid, .photo-card")) e.preventDefault(); });
  if ($("photoModal")) $("photoModal").addEventListener("click", (e) => { if (e.target === $("photoModal")) closePhotoModal(); });
  if ($("photoModalClose")) $("photoModalClose").onclick = closePhotoModal;
  if ($("editProfileBtn")) $("editProfileBtn").onclick = () => showTab("profile");
  if ($("historyBtn")) $("historyBtn").onclick = () => {
    const modal = $("meetModal"); modal.classList.add("open");
    $("meetModalTitle").textContent = "방문 히스토리";
    $("meetModalBody").innerHTML = `<div class="msg-item">오늘 방문자 <b>${S.visits.today}</b>명</div><div class="msg-item">총 방문자 <b>${S.visits.total.toLocaleString()}</b>명</div><div class="tiny">미니홈피 기록은 이 브라우저에 저장됩니다.</div>`;
  };
  /* ---------- 창 버튼 / 바탕화면 ---------- */
  function leaveSaimaeulToDesktop() {
    if (IS_EMBED) {
      /* 데스크톱 창 안에서는 페이지 이동 대신 부모 창에 최소화를 요청 */
      try { window.parent.postMessage({ type: "saimaeul-minimize" }, location.origin); } catch {}
      return;
    }
    /* 단독으로 연 경우: 부팅 화면 없이 바탕화면으로 */
    window.location.href = "/?skipboot=1";
  }
  ["winMinBtn", "winMaxBtn", "winCloseBtn", "desktopMenuBtn"].forEach((id) => {
    const b = $(id); if (b) b.onclick = leaveSaimaeulToDesktop;
  });
  renderHeader();

  /* 만남 게시판은 잠시 내려 두었어요 — #meet / #match 링크나 저장된 meet 탭은 홈(home)으로 깔끔하게 대체 */
  (function migrateRetiredTabs() {
    const retire = (v) => RETIRED_TABS.includes(String(v || "").trim().toLowerCase().replace(/^#/, ""));
    try {
      if (S && typeof S === "object") {
        ["lastTab", "tab", "currentTab", "activeTab", "savedTab"].forEach(k => { if (retire(S[k])) S[k] = "home"; });
      }
      try {
        const rawS = localStorage.getItem(LS_KEY);
        if (rawS) {
          const obj = JSON.parse(rawS);
          let changed = false;
          ["lastTab", "tab", "currentTab", "activeTab", "savedTab"].forEach(k => { if (retire(obj[k])) { obj[k] = "home"; changed = true; } });
          if (changed) localStorage.setItem(LS_KEY, JSON.stringify(obj));
        }
      } catch {}
      ["saimaeul_tab", "saimaeul_last_tab", "saimaeul_active_tab", "saimaeul_tab_v1"].forEach(k => {
        let v = null; try { v = localStorage.getItem(k); } catch {}
        if (v == null) { try { v = sessionStorage.getItem(k); } catch {} }
        if (v != null && retire(v)) { try { localStorage.setItem(k, "home"); sessionStorage.setItem(k, "home"); } catch {} }
      });
    } catch {}
  })();
  function hashTabRequest() {
    try {
      const raw = decodeURIComponent((location.hash || "").replace(/^#/, "")).trim().toLowerCase();
      if (!raw) return "";
      if (RETIRED_TABS.includes(raw)) return "__retired__";
      return SAIM_TABS.includes(raw) ? raw : "";
    } catch { return ""; }
  }
  function clearRetiredHash() {
    try { history.replaceState(null, "", location.pathname + location.search); } catch { try { location.hash = ""; } catch {} }
  }
  const bootHashTab = hashTabRequest();
  if (bootHashTab === "__retired__") clearRetiredHash();
  showTab(bootHashTab && bootHashTab !== "__retired__" ? bootHashTab : "home");
  window.addEventListener("hashchange", () => {
    const req = hashTabRequest();
    if (!req) return;
    if (req === "__retired__") { clearRetiredHash(); showTab("home"); return; }
    showTab(req);
  });
})();
