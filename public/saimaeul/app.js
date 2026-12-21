/* ===== 싸이마을 - 자체 제작 미니홈피 (순정 도트) ===== */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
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
      room: { bg: "pink", items: { bed: true, desk: true, window: true, rug: true, poster: true, shelf: true }, minimi: { mode: "dot", type: "pickle", mood: "smile" } },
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

  /* ---------- miniroom ---------- */
  const ROOM_BGS = {
    pink: { name: "분홍 방", wall: "#fde7ef", pattern: "#f8d3e0", floor: "#e8c9a8", floor2: "#d9b894", accent: "#d48fa8" },
    sky: { name: "하늘 방", wall: "#dff3ff", pattern: "#c9e6fa", floor: "#d8c4a0", floor2: "#c8b28c", accent: "#6aa9d8" },
    mint: { name: "민트 방", wall: "#e2f7ea", pattern: "#c9eed8", floor: "#e0d0b0", floor2: "#cfbd98", accent: "#66b083" },
    yellow: { name: "노랑 방", wall: "#fff5cf", pattern: "#f7e7a8", floor: "#e6cba0", floor2: "#d4b887", accent: "#d4a53a" }
  };
  const ROOM_BG_IMG_LS = "saimaeul_room_bg_img";
  let roomBgImg = "";
  try { roomBgImg = localStorage.getItem(ROOM_BG_IMG_LS) || ""; } catch { roomBgImg = ""; }

  function roomSvg() {
    const bg = ROOM_BGS[S.room.bg] || ROOM_BGS.pink;
    const customBg = !!roomBgImg;
    const it = S.room.items || {};
    const P = (u, v, h) => [ +(160 * u + 160 * v).toFixed(1), +(148 - 32 * u + 40 * v - (h || 0)).toFixed(1) ];
    const pts = (arr) => arr.map(p => p.join(",")).join(" ");
    const poly = (arr, fill, extra) => `<polygon points="${pts(arr)}" fill="${fill}"${extra ? " " + extra : ""}/>`;
    const line = (a, b, stroke, w, o) => `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${stroke}" stroke-width="${w || 1}"${o ? ` opacity="${o}"` : ""}/>`;
    /* isometric box sitting on the floor (or on h0) */
    const box = (u0, u1, v0, v1, h, topC, frontC, sideC, h0) => {
      h0 = h0 || 0;
      let out = "";
      out += poly([P(u0, v1, h), P(u1, v1, h), P(u1, v1, h0), P(u0, v1, h0)], frontC);
      out += poly([P(u1, v0, h), P(u1, v1, h), P(u1, v1, h0), P(u1, v0, h0)], sideC);
      out += poly([P(u0, v0, h), P(u1, v0, h), P(u1, v1, h), P(u0, v1, h)], topC);
      return out;
    };
    let s = `<svg viewBox="0 0 320 190" preserveAspectRatio="xMidYMid meet" style="shape-rendering:crispEdges;image-rendering:${customBg ? "auto" : "pixelated"};">`;
    if (customBg) {
      /* 내 배경 사진: 방 프레임 전체에 꽉 채워(cover) 깔고, 가구·미니미가 그 위에 선다 */
      s += `<image href="${roomBgImg}" x="0" y="0" width="320" height="190" preserveAspectRatio="xMidYMid slice" style="image-rendering:auto;"/>`;
      s += `<rect x="0" y="118" width="320" height="72" fill="#000" opacity=".12"/>`;
      s += `<rect x="0" y="0" width="320" height="190" fill="#ffffff" opacity=".05"/>`;
    } else {
      /* floor diamond + two walls meeting at a diagonal corner */
      s += poly([P(0, 0), P(1, 0), P(1, 1), P(0, 1)], bg.floor);
      for (let k = 1; k < 6; k++) {
        const t = k / 6;
        s += line(P(0, t), P(1, t), bg.floor2, 1, .75);
        s += line(P(t, 0), P(t, 1), bg.floor2, 1, .45);
      }
      s += poly([[0, 34], [160, 6], [160, 116], [0, 148]], bg.wall);
      s += poly([[160, 6], [320, 34], [320, 148], [160, 116]], bg.wall);
      /* wallpaper stripes following each wall */
      for (let k = 0; k < 8; k++) {
        const t0 = k / 8, t1 = t0 + 0.055;
        const lx0 = 160 * t0, lx1 = 160 * t1;
        s += poly([[lx0, 34 - 28 * t0], [lx1, 34 - 28 * t1], [lx1, 148 - 32 * t1], [lx0, 148 - 32 * t0]], bg.pattern, 'opacity=".65"');
        const rx0 = 160 + 160 * t0, rx1 = 160 + 160 * t1;
        s += poly([[rx0, 6 + 28 * t0], [rx1, 6 + 28 * t1], [rx1, 116 + 32 * t1], [rx0, 116 + 32 * t0]], bg.pattern, 'opacity=".65"');
      }
      s += line([0, 34], [160, 6], "#ffffff", 2, .55);
      s += line([160, 6], [320, 34], "#ffffff", 2, .55);
      s += poly([[0, 139], [160, 107], [160, 116], [0, 148]], bg.accent);
      s += poly([[160, 107], [320, 139], [320, 148], [160, 116]], bg.accent);
      s += line([160, 6], [160, 116], bg.accent, 1, .55);
    }
    /* rug */
    if (it.rug !== false) {
      s += poly([P(0.14, 0.56), P(0.54, 0.56), P(0.62, 0.92), P(0.22, 0.92)], "#b98fd4");
      s += poly([P(0.19, 0.61), P(0.49, 0.61), P(0.55, 0.86), P(0.25, 0.86)], "#e2c6f0");
      s += poly([P(0.27, 0.67), P(0.42, 0.67), P(0.45, 0.79), P(0.30, 0.79)], "#c9a0dc");
    }
    /* window on the left wall */
    if (it.window !== false) {
      s += poly([[22, 58], [96, 45], [96, 94], [22, 107]], "#8b5a2b");
      s += poly([[26, 62], [92, 50], [92, 90], [26, 102]], "#9ad8ff");
      s += poly([[26, 62], [92, 50], [92, 59], [26, 71]], "#c4ecff");
      s += poly([[34, 92], [52, 89], [58, 84], [42, 86]], "#ffffff");
      s += poly([[66, 61], [80, 58.5], [84, 62], [70, 64.5]], "#ffffff");
      s += poly([[57, 49], [61, 48.4], [61, 97.4], [57, 98.2]], "#8b5a2b");
      s += poly([[26, 80], [92, 68], [92, 72], [26, 84]], "#8b5a2b");
      s += poly([[15, 56], [27, 54], [27, 106], [15, 108]], "#ffb6c1");
      s += poly([[91, 44], [104, 42], [104, 95], [91, 94]], "#ffb6c1");
      s += line([21, 58], [21, 106], "#ffd0e2", 1);
      s += line([97, 46], [97, 93], "#ffd0e2", 1);
      s += line([13, 55], [105, 41], "#b89a6a", 2);
    }
    /* poster on the right wall */
    if (it.poster !== false) {
      s += poly([[221, 52], [271, 61], [271, 106], [221, 97]], "#8b5a2b");
      s += poly([[225, 56], [267, 63], [267, 102], [225, 94]], "#fff6d6");
      s += poly([[239, 68], [245, 68], [247, 72], [243, 77], [241, 77], [237, 72]], "#ff7aa8");
      s += poly([[247, 68], [253, 69], [255, 73], [251, 78], [249, 78], [245, 72]], "#ff7aa8");
      s += line([230, 86], [262, 92], "#d48fa8", 1.5);
      s += line([231, 90], [255, 95], "#d48fa8", 1.5);
    }
    /* bookshelf on the right wall */
    if (it.shelf !== false) {
      s += poly([[283, 89], [316, 95], [316, 118], [283, 112]], "#8b5a2b");
      s += poly([[285, 92], [314, 97], [314, 101], [285, 96]], "#6b442a");
      s += poly([[286, 96], [290, 97], [290, 110], [286, 109]], "#e05050");
      s += poly([[292, 97], [296, 98], [296, 112], [292, 111]], "#3d5a9a");
      s += poly([[298, 98], [302, 99], [302, 113], [298, 112]], "#74c97a");
      s += poly([[304, 99], [308, 100], [308, 114], [304, 113]], "#f0a040");
      s += poly([[283, 104], [316, 110], [316, 113], [283, 107]], "#6b442a");
    }
    /* bed (left) */
    if (it.bed !== false) {
      s += box(0.05, 0.42, 0.12, 0.56, 14, "#ffb6c1", "#8b5a2b", "#6b442a");
      s += box(0.07, 0.40, 0.14, 0.54, 17, "#ffd0e2", "#d48fa8", "#b06a86");
      s += poly([P(0.08, 0.16, 20), P(0.24, 0.16, 20), P(0.24, 0.28, 20), P(0.08, 0.28, 20)], "#ffffff");
      s += poly([P(0.24, 0.16, 20), P(0.24, 0.28, 20), P(0.24, 0.28, 17), P(0.24, 0.16, 17)], "#e0d6c8");
      s += poly([P(0.08, 0.28, 20), P(0.24, 0.28, 20), P(0.24, 0.28, 17), P(0.08, 0.28, 17)], "#cfc3b0");
      s += line(P(0.26, 0.20, 17.5), P(0.26, 0.50, 17.5), "#ff8fb3", 2);
    }
    /* desk with computer (right) */
    if (it.desk !== false) {
      s += box(0.76, 0.98, 0.52, 0.80, 24, "#c98f5a", "#8b5a2b", "#6b442a");
      s += box(0.82, 0.94, 0.56, 0.66, 46, "#e8e4d8", "#b8b4a8", "#9a968a", 24);
      s += poly([P(0.84, 0.66, 43), P(0.92, 0.66, 43), P(0.92, 0.66, 29), P(0.84, 0.66, 29)], "#008080");
      s += poly([P(0.855, 0.66, 41), P(0.905, 0.66, 41), P(0.905, 0.66, 33), P(0.855, 0.66, 33)], "#66d9ff");
      s += line(P(0.96, 0.56, 24), P(0.96, 0.56, 42), "#6b442a", 2);
      s += poly([P(0.90, 0.54, 42), P(0.96, 0.53, 48), P(0.99, 0.58, 44), P(0.93, 0.59, 41)], "#ffe066");
    }
    /* small plant near the front-left corner */
    s += line([113, 171], [113, 158], "#5b3a29", 2);
    s += poly([[107, 152], [113, 149], [113, 155], [107, 157]], "#74c97a");
    s += poly([[113, 150], [120, 152], [120, 158], [113, 155]], "#4fae62");
    s += poly([[109, 146], [115, 144], [113, 151], [108, 151]], "#b9ecb9");
    s += poly([[109, 157], [117, 157], [116, 166], [110, 166]], "#b07a4a");
    /* standing minimi (room-only character, separate from the cover avatar) */
    const rm = getRoomMinimi();
    const mPos = P(0.30, 0.70, 0);
    const mx = Math.round(mPos[0] - 24), my = Math.round(mPos[1] - 48);
    s += `<rect x="${mPos[0] - 22}" y="${mPos[1] - 5}" width="44" height="6" fill="#000" opacity=".18"/>`;
    if (rm.mode === "custom") {
      s += `<g transform="translate(${mx},${my})"><g class="minimi-sprite minimi-custom-hop"><image href="${rm.img}" x="0" y="0" width="48" height="48" preserveAspectRatio="xMidYMax meet" image-rendering="pixelated"/></g></g>`;
    } else if (rm.type === "pickle") {
      s += `<g transform="translate(${mx},${my}) scale(3.0)">${pickleAnimatedRects(rm.mood)}</g>`;
    } else {
      const mr = minimiRects(rm.type, rm.mood, false);
      s += `<g transform="translate(${mx},${my}) scale(3.0)"><g class="minimi-sprite minimi-hop">${mr}</g></g>`;
    }
    s += `<rect x="1" y="1" width="318" height="188" fill="none" stroke="#b89a6a" stroke-width="2"/>`;
    s += `</svg>`;
    return s;
  }
  function renderRoom() {
    const markup = roomSvg();
    const bgName = (ROOM_BGS[S.room.bg] || ROOM_BGS.pink).name;
    document.querySelectorAll(".miniroom-canvas").forEach(el => {
      el.innerHTML = markup;
      el.classList.toggle("has-custom-bg", !!roomBgImg);
      if (roomBgImg) el.style.backgroundImage = 'url("' + roomBgImg + '")';
      else el.style.backgroundImage = "";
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
      <div class="photo-upload-box">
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
      <div class="photo-grid" id="photoGrid"></div>`;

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
    renderPhotoGrid(p);
  }

  function renderPhotoGrid(p) {
    const grid = p && $("photoGrid"); if (!grid) return;
    const tot = p.querySelector(".tab-head .tiny"); if (tot) tot.textContent = "총 " + S.photos.length + "장";
    grid.innerHTML = "";
    if (!S.photos.length) { grid.innerHTML = `<div class="tiny" style="padding:4px 0;">아직 사진이 없어요. 첫 사진을 올려 보세요!</div>`; return; }
    S.photos.forEach(ph => {
      const el = document.createElement("div"); el.className = "photo-card"; el.dataset.pid = ph.id;
      const mu = photoMusic(ph), t = photoTitle(ph), d = photoDesc(ph);
      const snip = d ? (d.length > 70 ? d.slice(0, 70) + "…" : d) : "";
      el.innerHTML = `
        <button type="button" class="photo-open" data-open="${ph.id}" aria-label="${esc(t)} 크게 보기">
          <div class="photo-thumb">${photoStageHTML(ph)}</div>
        </button>
        ${mu ? `<button type="button" class="photo-music-badge" data-play="${ph.id}" title="이 사진의 배경음악 듣기">♪ ${esc(mu.title)}</button>` : ""}
        <div class="photo-cap">
          <button type="button" class="photo-title-btn" data-open="${ph.id}">${esc(t)}</button>
          ${snip ? `<div class="photo-desc-snip">${esc(snip)}</div>` : ""}
          <div class="photo-meta"><span class="tiny">${esc(ph.date)}</span><button type="button" class="btn-dot small" data-del="${ph.id}">삭제</button></div>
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
      <div class="side-title" style="margin-top:8px;">미니룸 아이템</div>
      <div class="item-list" id="roomItems"></div>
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
    [["bed", "침대"], ["desk", "책상"], ["window", "창문"], ["rug", "러그"], ["poster", "포스터"], ["shelf", "선반"]].forEach(([k, label]) => {
      const b = document.createElement("button"); b.type = "button";
      b.className = "item-chip" + (S.room.items[k] !== false ? " on" : "");
      b.textContent = label;
      b.onclick = () => { S.room.items[k] = S.room.items[k] === false; persist(); renderRoom(); renderProfile(p); };
      itemsWrap.appendChild(b);
    });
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
        playerVars: { playsinline: 1, controls: 0, disablekb: 1, rel: 0 },
        events: {
          onReady: () => {
            ytReady = true; resolve();
            /* onReady가 되면 곧바로 playVideo() 시도 (데스크톱·안드로이드는 무음제한 없이 재생됨) */
            try {
              if (ytPendingPlay || bgmState === "playing" || bgmState === "photo") {
                ytPlayer.playVideo();
                scheduleBgmAutoplayCheck(1200);
              }
            } catch {}
          },
          onStateChange: (ev) => {
            try {
              if (ev.data === window.YT.PlayerState.PLAYING) {
                ytFails = 0; bgmPlayingConfirmed = true; setBgmStatus(""); confirmBgmAutoPlaying(); updateBgmNow();
              } else if (ev.data === window.YT.PlayerState.CUED || ev.data === window.YT.PlayerState.PAUSED || ev.data === window.YT.PlayerState.BUFFERING) {
                bgmPlayingConfirmed = false; updateBgmNow();
                if ((ev.data === window.YT.PlayerState.CUED || ev.data === window.YT.PlayerState.PAUSED) && bgmAutoPending && (bgmState === "playing" || bgmState === "photo")) setBgmStatus(BGM_UNLOCK_HINT);
              }
              if (ev.data === window.YT.PlayerState.ENDED) {
                bgmPlayingConfirmed = false;
                if (bgmState === "playing") playNextTrack();
                else if (bgmState === "photo") { bgmState = "photo_paused"; updateBgmNow(); renderBgmList(); setBgmStatus("사진첩 배경음악이 끝났어요."); }
              }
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
    /* 실제로 유튜브가 PLAYING(1)을 알려온 뒤에만 재생중 표시 (iOS 자동재생 차단 때 거짓 '재생중' 방지) */
    const playing = bgmPlayingConfirmed && (bgmState === "playing" || bgmState === "photo");
    const dock = $("bgmDock"); if (dock) dock.classList.toggle("playing", playing);
    const disc = $("bgmDisc"); if (disc) disc.classList.toggle("playing", playing);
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
        if (!ytPendingPlay) return;
        if (ytReady && ytPlayer) { ytPendingPlay = false; try { ytPlayer.playVideo(); } catch {} scheduleBgmAutoplayCheck(1200); }
        else { ytPendingPlay = false; stopBgmInternal(); setBgmStatus("YouTube 플레이어를 불러오지 못했어요. 잠시 후 다시 눌러 주세요."); }
      });
      return;
    }
    try { ytPlayer.loadVideoById(t.vid); ytPlayer.playVideo(); } catch {}
    scheduleBgmAutoplayCheck(1200);
  }
  function playBgm() {
    const t = currentTrack(); if (!t) return;
    if (photoBgm) photoBgm = null;
    announcePlay();
    setBgmStatus("");
    if (bgmState === "paused" && bgmLoadedKey === t.id) {
      bgmState = "playing"; bgmPlayingConfirmed = false; updateBgmNow(); renderBgmList();
      if (t.type === "organ") startOrgan();
      else if (ytReady && ytPlayer) { try { ytPlayer.unMute && ytPlayer.unMute(); ytPlayer.playVideo(); } catch {} scheduleBgmAutoplayCheck(1200); } else startYtCurrent();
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
     - 노래가 터지면(사용자가 직접 추가한 유튜브 곡 우선 → 현재/첫 곡 → 오르골) 자동으로 재생을 시도합니다.
     - 브라우저가 소리 있는 자동재생을 막으면(특히 iOS Safari) 첫 터치/클릭/키 입력 순간에
       AudioContext.resume() 와 ytPlayer.playVideo() 를 바로 호출해 재생을 이어 붙입니다. */
  const BGM_UNLOCK_HINT = "화면을 한 번 톡 누르면 BGM이 바로 재생돼요 ♪";
  const BGM_UNLOCK_EVENTS = ["pointerdown", "touchstart", "touchend", "click", "keydown"];
  let bgmAutoPending = false, bgmAutoHintTimer = null, bgmAutoplayCheckTimer = null;
  let bgmAutoIndex = -1;

  /* onReady/playVideo 뒤 ~1.2초 안에 유튜브가 PLAYING(1)을 보내지 않으면(iOS 무음 차단)
     거짓 '재생중'을 내리고 안내 문구를 띄운 뒤, 첫 터치 제스처에서 unMute()+playVideo()를 다시 호출합니다. */
  function scheduleBgmAutoplayCheck(delay) {
    clearTimeout(bgmAutoplayCheckTimer);
    bgmAutoplayCheckTimer = setTimeout(() => {
      if (bgmState !== "playing" && bgmState !== "photo") return;
      if (isYtPlayingNow()) {
        bgmPlayingConfirmed = true; updateBgmNow(); confirmBgmAutoPlaying(); return;
      }
      bgmPlayingConfirmed = false; updateBgmNow();
      if (bgmState === "playing" || bgmState === "photo") setBgmStatus(BGM_UNLOCK_HINT);
      if (!bgmAutoPending) armBgmAutoplayUnlock();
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
      if (photoBgm) return isYtPlayingNow();
      const t = currentTrack(); if (!t) return false;
      if (t.type === "organ") return false;
      return isYtPlayingNow(); /* PLAYING(1)만 '재생중'으로 인정 (/ 버퍼링 3은 아직 아님) */
    } catch { return false; }
  }
  function disarmBgmAutoplayUnlock() {
    BGM_UNLOCK_EVENTS.forEach(ev => document.removeEventListener(ev, onBgmUnlockGesture, true));
    clearTimeout(bgmAutoHintTimer);
    bgmAutoPending = false;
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
    /* 사용자 제스처 바로 안에서 unMute + playVideo (iOS Safari 자동재생 잠금 해제) */
    try {
      if (ytReady && ytPlayer) {
        try { if (ytPlayer.unMute) ytPlayer.unMute(); } catch {}
        try { if (ytPlayer.setVolume) ytPlayer.setVolume(100); } catch {}
        try { ytPlayer.playVideo(); } catch {}
        scheduleBgmAutoplayCheck(900);
      }
    } catch {}
  }
  function onBgmUnlockGesture() { nudgeBgmOnUserGesture(); }
  function armBgmAutoplayUnlock() {
    if (bgmAutoPending) return;
    bgmAutoPending = true;
    BGM_UNLOCK_EVENTS.forEach(ev => document.addEventListener(ev, onBgmUnlockGesture, { capture: true, passive: true }));
    clearTimeout(bgmAutoHintTimer);
    bgmAutoHintTimer = setTimeout(() => {
      if (!bgmAutoPending) return;
      if (isCurrentBgmAudiblyPlaying()) { confirmBgmAutoPlaying(); return; }
      if (bgmState === "playing" || bgmState === "photo") {
        bgmPlayingConfirmed = false; updateBgmNow(); setBgmStatus(BGM_UNLOCK_HINT);
      }
    }, 1200);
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
    playBgm();
    armBgmAutoplayUnlock();
    /* onReady/playVideo 후 1.2초 안에 PLAYING(1)이 아니면 안내 문구 + 첫 터치 잠금해제 */
    scheduleBgmAutoplayCheck(1200);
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
      if (ytReady && ytPlayer) { try { ytPlayer.unMute && ytPlayer.unMute(); ytPlayer.playVideo(); } catch {} scheduleBgmAutoplayCheck(1200); }
      return;
    }
    stopOrgan(); stopYtInternal(); ytPendingPlay = false; ytFails = 0;
    bgmLoadedKey = "photo-" + mu.youtubeId;
    bgmState = "photo"; bgmPlayingConfirmed = false;
    updateBgmNow(); renderBgmList();
    if (!(ytReady && ytPlayer)) {
      ytPendingPlay = true;
      ensureYtPlayer(mu.youtubeId).then(() => {
        if (!ytPendingPlay || bgmState !== "photo") return;
        if (ytReady && ytPlayer) { ytPendingPlay = false; try { ytPlayer.playVideo(); } catch {} scheduleBgmAutoplayCheck(1200); }
        else { ytPendingPlay = false; stopPhotoBgm(); setBgmStatus("YouTube 플레이어를 불러오지 못했어요. 잠시 후 다시 눌러 주세요."); }
      });
    } else {
      try { ytPlayer.loadVideoById(mu.youtubeId); ytPlayer.playVideo(); } catch {}
      scheduleBgmAutoplayCheck(1200);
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
    if (bgmState === "photo" || bgmState === "photo_paused") {
      const wasPrev = photoBgm ? photoBgm.prevWasPlaying : false;
      exitPhotoBgm(true);
      if (!wasPrev && bgmState !== "playing") playBgm();
      return;
    }
    if (bgmState === "playing") return; if (bgmState === "stopped") setBgmStatus(""); playBgm();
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
