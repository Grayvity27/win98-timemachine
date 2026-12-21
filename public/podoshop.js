/* ===== 🍇 포도샵 (Podoshop) — Win98 retro photo editor =====
   업무용 사진 편집기 미니앱(mini-apps/gs-night-report)의 기능을 100% 브라우저(캔버스 + localStorage)로 포팅:
   - 사진 추가(카메라·앨범, 여러 장) → 보관함(localStorage)
   - 여러 장을 1장으로 합치기 (2~4장 2열 / 5장 이상 3열, 가운데 크롭 정사각 타일)
   - 꾸미기: 텍스트 박스 · 도형 포인트(동그라미·네모·화살표) · 포스트잇 메모
     (한 손가락 이동, 두 손가락 크기/회전, 작게/크게/회전 버튼, 되돌리기, 모두 지우기)
   - 저장 · 공유(navigator.share / 다운로드)                                                  */
(function initPodoShop() {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const win = $("podoWindow");
  if (!win) return;

  const LS_KEY = "podoshop_gallery_v1";
  const MAX_PHOTOS = 10;
  const MAX_UPLOAD_CHARS = 200000; /* localStorage 용량(약 5MB)을 아껴 쓰기 위한 상한 */
  const MAX_SAVE_CHARS = 360000;

  let photos = [];           /* [{ id, dataUrl, ts }] */
  let mergeBackup = null;    /* 합치기 직전 사진 목록 (↩ 합치기 취소용) */
  let toastTimer = null;
  let clearAllArmed = false, clearAllTimer = null;

  /* ---------- helpers ---------- */
  function newId() { return "p_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function showToast(msg) {
    const el = $("podoToast"); if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
  }
  function loadImg(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("decode_error"));
      img.src = src;
    });
  }

  /* ---------- gallery storage (localStorage) ---------- */
  function loadGallery() {
    try {
      const raw = JSON.parse(localStorage.getItem(LS_KEY) || "[]");
      if (Array.isArray(raw)) photos = raw.filter(p => p && p.id && typeof p.dataUrl === "string" && p.dataUrl.startsWith("data:image")).slice(0, MAX_PHOTOS);
    } catch { photos = []; }
  }
  function persistGallery() {
    try { localStorage.setItem(LS_KEY, JSON.stringify(photos)); return true; }
    catch { return false; }
  }

  /* ---------- image compression ---------- */
  function canvasScaled(img, maxSide) {
    let w = img.naturalWidth || img.width || 1, h = img.naturalHeight || img.height || 1;
    if (maxSide && (w > maxSide || h > maxSide)) {
      const r = Math.min(maxSide / w, maxSide / h);
      w = Math.max(1, Math.round(w * r)); h = Math.max(1, Math.round(h * r));
    }
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#111214"; ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    return c;
  }
  function encodeJpegUnder(canvas, maxChars, qualities) {
    let best = "";
    for (const q of qualities) {
      best = canvas.toDataURL("image/jpeg", q);
      if (!maxChars || best.length <= maxChars) break;
    }
    return best;
  }
  function encodeCanvasSmart(canvas, maxChars) {
    let url = encodeJpegUnder(canvas, maxChars, [0.86, 0.76, 0.64, 0.52, 0.42, 0.34]);
    if (url.length <= maxChars) return url;
    let side = Math.max(canvas.width, canvas.height);
    for (let i = 0; i < 3 && url.length > maxChars; i++) {
      side = Math.round(side * 0.8);
      const r = Math.min(side / canvas.width, side / canvas.height, 1);
      const c2 = document.createElement("canvas");
      c2.width = Math.max(1, Math.round(canvas.width * r)); c2.height = Math.max(1, Math.round(canvas.height * r));
      const x2 = c2.getContext("2d");
      x2.fillStyle = "#111214"; x2.fillRect(0, 0, c2.width, c2.height);
      x2.drawImage(canvas, 0, 0, c2.width, c2.height);
      url = encodeJpegUnder(c2, maxChars, [0.8, 0.68, 0.54, 0.42, 0.34]);
    }
    return url;
  }
  async function compressPhotoFile(file) {
    const objUrl = URL.createObjectURL(file);
    try {
      const img = await loadImg(objUrl);
      let maxSide = 1280, dataUrl = "";
      for (let attempt = 0; attempt < 5; attempt++) {
        const c = canvasScaled(img, maxSide);
        dataUrl = encodeJpegUnder(c, MAX_UPLOAD_CHARS, [0.82, 0.70, 0.58, 0.46, 0.36]);
        if (dataUrl.length <= MAX_UPLOAD_CHARS) break;
        maxSide = Math.max(240, Math.round(maxSide * 0.76));
      }
      return dataUrl;
    } finally {
      try { URL.revokeObjectURL(objUrl); } catch {}
    }
  }
  function drawCoverSquare(ctx, img, dx, dy, dw, dh) {
    const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
    const ir = iw / ih, tr = dw / dh;
    let sx, sy, sw, sh;
    if (ir > tr) { sh = ih; sw = ih * tr; sx = (iw - sw) / 2; sy = 0; }
    else { sw = iw; sh = iw / tr; sx = 0; sy = (ih - sh) / 2; }
    ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
  }

  /* ---------- gallery actions ---------- */
  async function handleFiles(fileList) {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    if (photos.length >= MAX_PHOTOS) {
      showToast(`사진이 너무 많아요 (최대 ${MAX_PHOTOS}장). 사진을 지우거나 [비우기] 후 다시 시도해 주세요.`);
      return;
    }
    const list = files.slice(0, MAX_PHOTOS - photos.length);
    let added = 0;
    showToast(`${list.length}장 불러오는 중...`);
    for (const f of list) {
      try {
        const dataUrl = await compressPhotoFile(f);
        const prev = photos.slice();
        photos.push({ id: newId(), dataUrl, ts: Date.now() });
        if (!persistGallery()) {
          photos = prev;
          showToast("저장 공간이 부족해요. 사진을 지우거나 [비우기] 후 다시 시도해 주세요.");
          break;
        }
        mergeBackup = null;
        added++;
        renderGallery();
      } catch (e) {
        showToast("사진을 불러오지 못했어요" + (e && e.message === "decode_error" ? " (지원하지 않는 이미지 형식)" : ""));
      }
    }
    if (added) showToast(`${added}장 추가했어요! 사진을 눌러 꾸며보세요`);
    renderGallery();
  }

  async function mergePhotos() {
    if (photos.length < 2) return;
    const btn = $("podoMergeBtn");
    const oldLabel = btn.textContent;
    btn.disabled = true; btn.textContent = "합치는 중...";
    try {
      const imgs = [];
      for (const p of photos) imgs.push(await loadImg(p.dataUrl));
      const n = imgs.length;
      const cols = n <= 4 ? 2 : 3;
      const rows = Math.ceil(n / cols);
      let cell = cols === 2 ? 520 : 360;
      if (rows * cell > 2800) cell = Math.max(220, Math.floor(2800 / rows));
      const gap = 8;
      const W = cols * cell + (cols - 1) * gap;
      const H = rows * cell + (rows - 1) * gap;
      const c = document.createElement("canvas"); c.width = W; c.height = H;
      const ctx = c.getContext("2d");
      ctx.fillStyle = "#111214"; ctx.fillRect(0, 0, W, H);
      imgs.forEach((im, i) => {
        const col = i % cols, row = Math.floor(i / cols);
        drawCoverSquare(ctx, im, col * (cell + gap), row * (cell + gap), cell, cell);
      });
      const dataUrl = encodeCanvasSmart(c, MAX_SAVE_CHARS);
      const prev = photos.slice();
      photos = [{ id: newId(), dataUrl, ts: Date.now() }];
      if (persistGallery()) {
        mergeBackup = prev;
        showToast("1장으로 합쳤어요! 사진을 눌러 꾸며보세요");
      } else {
        photos = prev;
        showToast("저장 공간이 부족해 합친 사진을 저장하지 못했어요");
      }
    } catch (e) {
      showToast("합치기에 실패했어요" + (e && e.message ? " (" + e.message + ")" : ""));
    } finally {
      btn.textContent = oldLabel;
      renderGallery();
    }
  }

  function undoMerge() {
    if (!mergeBackup) return;
    photos = mergeBackup; mergeBackup = null;
    persistGallery(); renderGallery();
    showToast("합치기 전 사진으로 되돌렸어요");
  }

  function deletePhoto(idx) {
    if (idx < 0 || idx >= photos.length) return;
    photos.splice(idx, 1);
    mergeBackup = null;
    persistGallery(); renderGallery();
    showToast("사진을 삭제했어요");
  }

  function resetClearAllBtn() {
    clearAllArmed = false;
    clearTimeout(clearAllTimer);
    const b = $("podoClearAllBtn");
    if (b) { b.textContent = "비우기"; b.classList.remove("podo-confirm"); }
  }
  function onClearAllClick() {
    if (!photos.length) return;
    const btn = $("podoClearAllBtn");
    if (!clearAllArmed) {
      clearAllArmed = true;
      btn.textContent = "진짜 비울까요?";
      btn.classList.add("podo-confirm");
      clearTimeout(clearAllTimer);
      clearAllTimer = setTimeout(resetClearAllBtn, 3200);
      return;
    }
    resetClearAllBtn();
    photos = []; mergeBackup = null;
    persistGallery(); renderGallery();
    showToast("보관함을 모두 비웠어요");
  }

  function dataUrlToBlob(dataUrl) {
    const parts = String(dataUrl).split(",");
    const mime = (parts[0].match(/data:([^;]+);/) || [])[1] || "image/jpeg";
    const bin = atob(parts[1] || "");
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new Blob([bytes], { type: mime });
  }
  async function sharePhoto(p) {
    if (!p) return;
    try {
      const blob = dataUrlToBlob(p.dataUrl);
      const d = new Date();
      const stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}_${String(d.getHours()).padStart(2, "0")}${String(d.getMinutes()).padStart(2, "0")}`;
      const filename = `podoshop_${stamp}.jpg`;
      if (navigator.share && navigator.canShare) {
        try {
          const file = new File([blob], filename, { type: blob.type || "image/jpeg" });
          if (navigator.canShare({ files: [file] })) {
            await navigator.share({ files: [file], title: "포도샵에서 꾸민 사진" });
            showToast("공유 창을 열었어요");
            return;
          }
        } catch (e) {
          if (e && e.name === "AbortError") return;
        }
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = filename;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => { try { URL.revokeObjectURL(url); } catch {} }, 5000);
      showToast("사진 파일을 내려받았어요");
    } catch {
      showToast("공유 창을 여는 데 실패했어요");
    }
  }

  /* ---------- render: gallery ---------- */
  function renderGallery() {
    const grid = $("podoGrid"), empty = $("podoEmpty"), tip = $("podoGalleryTip");
    if (!grid) return;
    const has = photos.length > 0;
    const mergeBtn = $("podoMergeBtn");
    mergeBtn.disabled = photos.length < 2;
    mergeBtn.textContent = photos.length > 1 ? `⚡ 1장 합치기 (${photos.length}장)` : "⚡ 1장 합치기";
    $("podoShareBtn").disabled = !has;
    $("podoClearAllBtn").disabled = !has;
    $("podoMergeUndoBtn").hidden = !mergeBackup;
    grid.classList.toggle("podo-single", photos.length === 1);
    grid.hidden = !has;
    empty.style.display = has ? "none" : "flex";
    tip.hidden = !has;
    grid.innerHTML = "";
    photos.forEach((p, i) => {
      const card = document.createElement("div");
      card.className = "podo-card"; card.dataset.idx = String(i);
      const img = document.createElement("img");
      img.src = p.dataUrl; img.alt = `사진 ${i + 1}`; img.draggable = false;
      const idx = document.createElement("span");
      idx.className = "podo-idx";
      idx.textContent = photos.length === 1 ? "터치해서 꾸미기" : String(i + 1);
      const shareBtn = document.createElement("button");
      shareBtn.type = "button"; shareBtn.className = "podo-card-btn podo-card-share";
      shareBtn.textContent = "📤"; shareBtn.title = "저장·공유"; shareBtn.dataset.action = "share"; shareBtn.setAttribute("aria-label", "사진 저장·공유");
      const delBtn = document.createElement("button");
      delBtn.type = "button"; delBtn.className = "podo-card-btn podo-card-del";
      delBtn.textContent = "✕"; delBtn.title = "삭제"; delBtn.dataset.action = "del"; delBtn.setAttribute("aria-label", "사진 삭제");
      card.append(img, idx, shareBtn, delBtn);
      grid.appendChild(card);
    });
    updateStatusbar();
  }

  function updateStatusbar() {
    const st = $("podoStatus"), meta = $("podoStatusMeta");
    if (!st) return;
    if (studio.open) {
      st.textContent = `꾸미는 중 · 붙인 것 ${studio.items.length}개`;
      meta.textContent = `붙인 것 ${studio.items.length}개`;
    } else if (photos.length) {
      st.textContent = "사진을 누르면 꾸미기 창이 열려요";
      meta.textContent = `사진 ${photos.length}장`;
    } else {
      st.textContent = "준비됨";
      meta.textContent = "사진 0장";
    }
  }

  /* ================= 꾸미기 스튜디오 ================= */
  const studio = {
    open: false, photoId: null, bgImg: null, items: [], selIdx: -1, history: [],
    pointers: new Map(), dragging: false, dragOffX: 0, dragOffY: 0,
    gestureSnap: null, gestureChanged: false,
    pinch: { active: false, startDist: 0, startAngle: 0, startScale: 1, startRot: 0, startMid: null, startItemX: 0.5, startItemY: 0.5 },
    clearArmed: false, clearTimer: null
  };
  const cv = $("podoCanvas");

  function openStudio(photo) {
    if (!photo) return;
    const img = new Image();
    img.onload = () => {
      studio.photoId = photo.id;
      studio.bgImg = img;
      studio.items = [];
      studio.history = [];
      studio.selIdx = -1;
      studio.pointers.clear();
      studio.dragging = false; studio.pinch.active = false;
      cv.width = img.naturalWidth || img.width;
      cv.height = img.naturalHeight || img.height;
      studio.open = true;
      $("podoGallery").classList.add("podo-hidden");
      $("podoStudio").classList.remove("podo-hidden");
      closeSheet();
      drawStudio();
      updateStudioUI();
      $("podoGalleryScroll").scrollTop = 0;
    };
    img.onerror = () => showToast("사진을 불러오지 못했어요");
    img.src = photo.dataUrl;
  }

  function closeStudio() {
    if (!studio.open) return;
    studio.open = false;
    studio.bgImg = null;
    studio.items = [];
    studio.history = [];
    studio.selIdx = -1;
    studio.pointers.clear();
    studio.dragging = false; studio.pinch.active = false;
    closeSheet();
    $("podoStudio").classList.add("podo-hidden");
    $("podoGallery").classList.remove("podo-hidden");
    renderGallery();
  }

  function updateStudioUI() {
    const selOk = studio.open && studio.selIdx >= 0 && studio.selIdx < studio.items.length;
    const selBar = $("podoSelBar");
    if (selBar) selBar.classList.toggle("show", selOk);
    const undoBtn = $("podoUndoBtn");
    if (undoBtn) undoBtn.disabled = !studio.history.length;
    if (!studio.clearArmed) {
      const cb = $("podoClearItemsBtn");
      if (cb) { cb.textContent = "모두 지우기"; cb.classList.remove("podo-confirm"); }
    }
    updateStatusbar();
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  const FONT_TEXT = '700 42px "Malgun Gothic", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif';
  const FONT_NOTE = '700 34px "Gaegu", "Malgun Gothic", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif';

  function drawStudio(hideSelection) {
    if (!studio.bgImg) return;
    const ctx = cv.getContext("2d");
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.drawImage(studio.bgImg, 0, 0, cv.width, cv.height);

    const baseUnit = Math.max(cv.width, cv.height) / 1000;

    studio.items.forEach((it, idx) => {
      ctx.save();
      ctx.translate(it.x * cv.width, it.y * cv.height);
      ctx.rotate((it.rot || 0) * Math.PI / 180);
      const sc = (it.scale || 1) * baseUnit;
      ctx.scale(sc, sc);

      let bw = 180, bh = 80;

      if (it.type === "text") {
        ctx.font = FONT_TEXT;
        const lines = String(it.text || "텍스트").split("\n");
        const lineH = 54;
        const maxW = Math.max(...lines.map(l => ctx.measureText(l).width), 60);
        bw = maxW + 40;
        bh = lines.length * lineH + 24;
        if (it.bg !== "none") {
          ctx.fillStyle = it.bg === "dark" ? "rgba(0,0,0,0.72)" : "rgba(255,255,255,0.88)";
          drawRoundedRect(ctx, -bw / 2, -bh / 2, bw, bh, 16);
          ctx.fill();
        }
        ctx.fillStyle = it.color || "#FFFFFF";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        lines.forEach((l, li) => {
          const ly = -bh / 2 + 12 + lineH * (li + 0.5);
          if (it.bg === "none") {
            ctx.lineWidth = 6;
            ctx.strokeStyle = "rgba(0,0,0,0.75)";
            ctx.strokeText(l, 0, ly);
          }
          ctx.fillText(l, 0, ly);
        });
      } else if (it.type === "shape") {
        ctx.strokeStyle = it.color || "#EF4444";
        ctx.fillStyle = it.color || "#EF4444";
        ctx.lineWidth = 12;
        if (it.shape === "circle") {
          bw = 170; bh = 170;
          ctx.beginPath();
          ctx.arc(0, 0, 76, 0, Math.PI * 2);
          ctx.stroke();
        } else if (it.shape === "rect") {
          bw = 210; bh = 140;
          drawRoundedRect(ctx, -98, -64, 196, 128, 12);
          ctx.stroke();
        } else if (it.shape === "arrow") {
          bw = 190; bh = 100;
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          ctx.beginPath();
          ctx.moveTo(-80, 0);
          ctx.lineTo(66, 0);
          ctx.moveTo(30, -34);
          ctx.lineTo(74, 0);
          ctx.lineTo(30, 34);
          ctx.stroke();
        }
      } else if (it.type === "note") {
        ctx.font = FONT_NOTE;
        const lines = String(it.text || "메모").split("\n");
        const lineH = 44;
        const maxW = Math.max(...lines.map(l => ctx.measureText(l).width), 120);
        bw = Math.max(210, maxW + 52);
        bh = Math.max(150, lines.length * lineH + 66);

        ctx.shadowColor = "rgba(0,0,0,0.32)";
        ctx.shadowBlur = 18;
        ctx.shadowOffsetY = 8;
        ctx.fillStyle = it.noteColor || "#FEF08A";
        ctx.fillRect(-bw / 2, -bh / 2, bw, bh);
        ctx.shadowColor = "transparent";

        ctx.fillStyle = "rgba(255,255,255,0.48)";
        ctx.fillRect(-38, -bh / 2 - 10, 76, 22);

        ctx.fillStyle = "rgba(0,0,0,0.08)";
        ctx.beginPath();
        ctx.moveTo(bw / 2 - 26, bh / 2);
        ctx.lineTo(bw / 2, bh / 2 - 26);
        ctx.lineTo(bw / 2, bh / 2);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = "#1F2937";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        lines.forEach((l, li) => {
          ctx.fillText(l, 0, -bh / 2 + 44 + lineH * (li + 0.5));
        });
      }

      it._bw = bw * sc;
      it._bh = bh * sc;

      if (!hideSelection && idx === studio.selIdx) {
        ctx.strokeStyle = "#3B82F6";
        ctx.lineWidth = 4;
        ctx.setLineDash([10, 8]);
        ctx.strokeRect(-bw / 2 - 10, -bh / 2 - 10, bw + 20, bh + 20);
      }
      ctx.restore();
    });
  }

  function getCanvasPointFromClient(clientX, clientY) {
    const rect = cv.getBoundingClientRect();
    return {
      x: (clientX - rect.left) * (cv.width / rect.width),
      y: (clientY - rect.top) * (cv.height / rect.height)
    };
  }
  function findHitItem(pt) {
    for (let i = studio.items.length - 1; i >= 0; i--) {
      const it = studio.items[i];
      const cx = it.x * cv.width, cy = it.y * cv.height;
      const hw = (it._bw || 140) / 2 + 24;
      const hh = (it._bh || 100) / 2 + 24;
      if (Math.abs(pt.x - cx) <= hw && Math.abs(pt.y - cy) <= hh) return i;
    }
    return -1;
  }

  /* ---------- undo history ---------- */
  function pushHistory() {
    studio.history.push(JSON.stringify(studio.items));
    if (studio.history.length > 40) studio.history.shift();
    updateStudioUI();
  }
  function undoLast() {
    if (!studio.history.length) return;
    const snap = studio.history.pop();
    try { studio.items = JSON.parse(snap); } catch { studio.items = []; }
    studio.selIdx = studio.items.length ? studio.items.length - 1 : -1;
    updateStudioUI();
    drawStudio();
    showToast("되돌렸어요");
  }
  function markGestureChanged() {
    if (studio.gestureChanged || studio.gestureSnap == null) return;
    studio.gestureChanged = true;
    studio.history.push(studio.gestureSnap);
    if (studio.history.length > 40) studio.history.shift();
    updateStudioUI();
  }

  /* ---------- pointer gestures: 1 finger drag, 2 finger pinch/rotate ---------- */
  function pointerList() { return Array.from(studio.pointers.values()); }
  function twoPointerGeom() {
    const p = pointerList();
    const a = p[0], b = p[1];
    return {
      dist: Math.max(10, Math.hypot(b.x - a.x, b.y - a.y)),
      angle: Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI,
      mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
    };
  }
  function beginPinchIfNeeded() {
    if (studio.pointers.size < 2) return;
    if (studio.selIdx < 0 || studio.selIdx >= studio.items.length) studio.selIdx = studio.items.length ? studio.items.length - 1 : -1;
    if (studio.selIdx < 0) return;
    const g = twoPointerGeom();
    const it = studio.items[studio.selIdx];
    studio.pinch = {
      active: true,
      startDist: g.dist, startAngle: g.angle,
      startScale: it.scale || 1, startRot: it.rot || 0,
      startMid: getCanvasPointFromClient(g.mid.x, g.mid.y),
      startItemX: it.x, startItemY: it.y
    };
    studio.dragging = false;
    studio.gestureSnap = JSON.stringify(studio.items);
    studio.gestureChanged = false;
  }

  cv.addEventListener("pointerdown", (e) => {
    if (!studio.open) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    try { e.preventDefault(); } catch {}
    try { cv.setPointerCapture(e.pointerId); } catch {}
    studio.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (studio.pointers.size === 1) {
      studio.pinch.active = false;
      const pt = getCanvasPointFromClient(e.clientX, e.clientY);
      const hit = findHitItem(pt);
      studio.selIdx = hit;
      updateStudioUI();
      if (hit >= 0) {
        studio.dragging = true;
        studio.gestureSnap = JSON.stringify(studio.items);
        studio.gestureChanged = false;
        studio.dragOffX = pt.x - studio.items[hit].x * cv.width;
        studio.dragOffY = pt.y - studio.items[hit].y * cv.height;
      } else {
        studio.dragging = false;
      }
      drawStudio();
    } else if (studio.pointers.size === 2) {
      beginPinchIfNeeded();
      updateStudioUI();
      drawStudio();
    }
  });

  cv.addEventListener("pointermove", (e) => {
    if (!studio.open || !studio.pointers.has(e.pointerId)) return;
    try { e.preventDefault(); } catch {}
    studio.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (studio.pointers.size === 1 && studio.dragging && studio.selIdx >= 0 && !studio.pinch.active) {
      const pt = getCanvasPointFromClient(e.clientX, e.clientY);
      const it = studio.items[studio.selIdx]; if (!it) return;
      const nx = Math.max(0.04, Math.min(0.96, (pt.x - studio.dragOffX) / cv.width));
      const ny = Math.max(0.04, Math.min(0.96, (pt.y - studio.dragOffY) / cv.height));
      if (nx !== it.x || ny !== it.y) {
        markGestureChanged();
        it.x = nx; it.y = ny;
        drawStudio();
      }
    } else if (studio.pointers.size >= 2 && studio.pinch.active && studio.selIdx >= 0) {
      const g = twoPointerGeom();
      const it = studio.items[studio.selIdx]; if (!it) return;
      const p = studio.pinch;
      const mid = getCanvasPointFromClient(g.mid.x, g.mid.y);
      const nextScale = Math.max(0.35, Math.min(3.2, p.startScale * (g.dist / p.startDist)));
      const nextRot = (p.startRot + (g.angle - p.startAngle)) % 360;
      const nextX = Math.max(0.04, Math.min(0.96, p.startItemX + (mid.x - p.startMid.x) / cv.width));
      const nextY = Math.max(0.04, Math.min(0.96, p.startItemY + (mid.y - p.startMid.y) / cv.height));
      if (nextScale !== it.scale || nextRot !== it.rot || nextX !== it.x || nextY !== it.y) {
        markGestureChanged();
        it.scale = nextScale; it.rot = nextRot; it.x = nextX; it.y = nextY;
        drawStudio();
      }
    }
  });

  function endStudioPointer(e) {
    if (!studio.pointers.has(e.pointerId)) return;
    studio.pointers.delete(e.pointerId);
    if (studio.pointers.size < 2) studio.pinch.active = false;
    if (studio.pointers.size === 0) {
      studio.dragging = false;
      studio.gestureSnap = null;
    } else if (studio.pointers.size === 1 && studio.selIdx >= 0) {
      /* 두 손가락 중 하나를 떼면 남은 손가락으로 계속 끌 수 있게 */
      const only = pointerList()[0];
      const pt = getCanvasPointFromClient(only.x, only.y);
      const it = studio.items[studio.selIdx];
      if (it) {
        studio.dragging = true;
        studio.dragOffX = pt.x - it.x * cv.width;
        studio.dragOffY = pt.y - it.y * cv.height;
        studio.gestureSnap = JSON.stringify(studio.items);
        studio.gestureChanged = false;
      }
    }
    updateStudioUI();
  }
  cv.addEventListener("pointerup", endStudioPointer);
  cv.addEventListener("pointercancel", endStudioPointer);
  cv.addEventListener("contextmenu", (e) => e.preventDefault());

  /* ---------- selection buttons ---------- */
  function adjustSelected(kind) {
    const it = studio.items[studio.selIdx];
    if (!it) return;
    pushHistory();
    if (kind === "smaller") it.scale = Math.max(0.4, (it.scale || 1) - 0.15);
    else if (kind === "bigger") it.scale = Math.min(3.2, (it.scale || 1) + 0.15);
    else if (kind === "rotate") it.rot = ((it.rot || 0) + 15) % 360;
    drawStudio();
  }
  function deleteSelected() {
    if (studio.selIdx < 0 || studio.selIdx >= studio.items.length) return;
    pushHistory();
    studio.items.splice(studio.selIdx, 1);
    studio.selIdx = -1;
    updateStudioUI();
    drawStudio();
  }
  function resetClearItemsBtn() {
    studio.clearArmed = false;
    clearTimeout(studio.clearTimer);
    const cb = $("podoClearItemsBtn");
    if (cb) { cb.textContent = "모두 지우기"; cb.classList.remove("podo-confirm"); }
  }
  function onClearItemsClick() {
    const cb = $("podoClearItemsBtn");
    if (!studio.items.length) { showToast("지울 것이 없어요"); return; }
    if (!studio.clearArmed) {
      studio.clearArmed = true;
      cb.textContent = "진짜 지울까요?";
      cb.classList.add("podo-confirm");
      clearTimeout(studio.clearTimer);
      studio.clearTimer = setTimeout(resetClearItemsBtn, 3200);
      return;
    }
    resetClearItemsBtn();
    pushHistory();
    studio.items = [];
    studio.selIdx = -1;
    updateStudioUI();
    drawStudio();
    showToast("붙인 것을 모두 지웠어요 (되돌리기 가능)");
  }

  /* ---------- add text / shape / note sheet ---------- */
  function closeSheet() {
    const s = $("podoSheet");
    if (s) s.classList.remove("open");
  }
  /* 새로 붙이는 것은 종류별 기본 자리에서 조금씩 비켜 놓아, 여러 개를 올려도 서로 가리지 않게 */
  function nextPlacement(type) {
    const same = studio.items.filter(it => it.type === type).length;
    const base = type === "text" ? { x: 0.5, y: 0.2 } : type === "shape" ? { x: 0.5, y: 0.75 } : { x: 0.5, y: 0.47 };
    if (!same) return { x: base.x, y: base.y };
    const step = Math.ceil(same / 2);
    const dx = (same % 2 ? 1 : -1) * 0.09 * step;
    const dy = (same % 2 ? 1 : 0) * 0.09 + 0.13 * (step - 1);
    return { x: Math.max(0.12, Math.min(0.88, base.x + dx)), y: Math.max(0.12, Math.min(0.88, base.y + dy)) };
  }
  function openSheet(mode) {
    if (!studio.open) return;
    const sheet = $("podoSheet"), box = $("podoSheetBox");
    let selColor = mode === "shape" ? "#EF4444" : "#FFFFFF";
    let selBg = "dark";
    let selShape = "circle";
    let selNoteColor = "#FEF08A";

    const dots = (list, cls, attr) => list.map((c, i) => `<button type="button" class="podo-color ${i === 0 ? "active" : ""}" ${attr}="${c}" style="background:${c};" aria-label="${cls} ${c}"></button>`).join("");

    if (mode === "text") {
      box.innerHTML = `
        <div class="podo-sheet-title"><b>텍스트 박스 추가</b><span>사진에 글씨를 얹어요</span></div>
        <div class="podo-sheet-body">
          <textarea id="podoShText" class="podo-textarea" maxlength="140" placeholder="사진에 넣을 글자를 입력하세요"></textarea>
          <div class="podo-opt-row">
            <button type="button" class="win-btn podo-pill active" data-bg="dark">어두운 배경</button>
            <button type="button" class="win-btn podo-pill" data-bg="light">밝은 배경</button>
            <button type="button" class="win-btn podo-pill" data-bg="none">배경 없음</button>
          </div>
          <div class="podo-colors">${dots(["#FFFFFF", "#111214", "#FACC15", "#EF4444"], "글자색", "data-col")}</div>
          <div class="podo-sheet-actions">
            <button type="button" class="win-btn podo-sheet-btn" id="podoShCancel">취소</button>
            <button type="button" class="win-btn podo-sheet-btn podo-primary" id="podoShAdd">사진에 올리기</button>
          </div>
        </div>`;
      box.querySelectorAll("[data-bg]").forEach(b => b.onclick = () => {
        box.querySelectorAll("[data-bg]").forEach(x => x.classList.remove("active"));
        b.classList.add("active");
        selBg = b.getAttribute("data-bg");
      });
      box.querySelectorAll("[data-col]").forEach(b => b.onclick = () => {
        box.querySelectorAll("[data-col]").forEach(x => x.classList.remove("active"));
        b.classList.add("active");
        selColor = b.getAttribute("data-col");
      });
      box.querySelector("#podoShAdd").onclick = () => {
        const t = ($("podoShText").value || "").trim();
        if (!t) { showToast("글자를 입력해 주세요"); return; }
        pushHistory();
        const pos = nextPlacement("text");
        studio.items.push({ type: "text", text: t, bg: selBg, color: selColor, x: pos.x, y: pos.y, scale: 1, rot: 0 });
        studio.selIdx = studio.items.length - 1;
        closeSheet();
        updateStudioUI();
        drawStudio();
      };
    } else if (mode === "shape") {
      box.innerHTML = `
        <div class="podo-sheet-title"><b>도형 포인트 추가</b><span>강조하고 싶은 곳에 쏙</span></div>
        <div class="podo-sheet-body">
          <div class="podo-opt-row">
            <button type="button" class="win-btn podo-pill active" data-sh="circle">⭕ 동그라미</button>
            <button type="button" class="win-btn podo-pill" data-sh="rect">⬜ 네모 박스</button>
            <button type="button" class="win-btn podo-pill" data-sh="arrow">➡ 화살표</button>
          </div>
          <div class="podo-colors">${dots(["#EF4444", "#FACC15", "#22C55E", "#3B82F6", "#FFFFFF"], "선 색", "data-col")}</div>
          <div class="podo-sheet-actions">
            <button type="button" class="win-btn podo-sheet-btn" id="podoShCancel">취소</button>
            <button type="button" class="win-btn podo-sheet-btn podo-primary" id="podoShAdd">사진에 올리기</button>
          </div>
        </div>`;
      box.querySelectorAll("[data-sh]").forEach(b => b.onclick = () => {
        box.querySelectorAll("[data-sh]").forEach(x => x.classList.remove("active"));
        b.classList.add("active");
        selShape = b.getAttribute("data-sh");
      });
      box.querySelectorAll("[data-col]").forEach(b => b.onclick = () => {
        box.querySelectorAll("[data-col]").forEach(x => x.classList.remove("active"));
        b.classList.add("active");
        selColor = b.getAttribute("data-col");
      });
      box.querySelector("#podoShAdd").onclick = () => {
        pushHistory();
        const pos = nextPlacement("shape");
        studio.items.push({ type: "shape", shape: selShape, color: selColor, x: pos.x, y: pos.y, scale: 1, rot: 0 });
        studio.selIdx = studio.items.length - 1;
        closeSheet();
        updateStudioUI();
        drawStudio();
      };
    } else if (mode === "note") {
      box.innerHTML = `
        <div class="podo-sheet-title"><b>포스트잇 메모 붙이기</b><span>짧은 메모를 사진에 쏙</span></div>
        <div class="podo-sheet-body">
          <textarea id="podoShNote" class="podo-textarea" maxlength="140" placeholder="포스트잇에 적을 메모를 입력하세요"></textarea>
          <div class="podo-colors">${dots(["#FEF08A", "#FBCFE8", "#A7F3D0", "#BAE6FD"], "메모지 색", "data-nc")}</div>
          <div class="podo-sheet-actions">
            <button type="button" class="win-btn podo-sheet-btn" id="podoShCancel">취소</button>
            <button type="button" class="win-btn podo-sheet-btn podo-primary" id="podoShAdd">포스트잇 붙이기</button>
          </div>
        </div>`;
      box.querySelectorAll("[data-nc]").forEach(b => b.onclick = () => {
        box.querySelectorAll("[data-nc]").forEach(x => x.classList.remove("active"));
        b.classList.add("active");
        selNoteColor = b.getAttribute("data-nc");
      });
      box.querySelector("#podoShAdd").onclick = () => {
        const t = ($("podoShNote").value || "").trim();
        if (!t) { showToast("메모 내용을 적어주세요"); return; }
        pushHistory();
        const pos = nextPlacement("note");
        studio.items.push({ type: "note", text: t, noteColor: selNoteColor, x: pos.x, y: pos.y, scale: 1, rot: -3 });
        studio.selIdx = studio.items.length - 1;
        closeSheet();
        updateStudioUI();
        drawStudio();
      };
    }
    const cancel = box.querySelector("#podoShCancel");
    if (cancel) cancel.onclick = closeSheet;
    sheet.classList.add("open");
    updateStudioUI();
  }

  /* ---------- save edited photo back to local gallery ---------- */
  async function saveStudio() {
    if (!studio.open || !studio.bgImg || !studio.photoId) return;
    const btn = $("podoSaveBtn");
    const old = btn.textContent;
    btn.disabled = true; btn.textContent = "저장 중...";
    try {
      drawStudio(true);
      const dataUrl = encodeCanvasSmart(cv, MAX_SAVE_CHARS);
      const target = photos.findIndex(p => p.id === studio.photoId);
      if (target < 0) throw new Error("photo_missing");
      const prevPhotos = photos.slice();
      const prevUrl = photos[target].dataUrl;
      photos[target] = { ...photos[target], dataUrl, ts: Date.now() };
      if (!persistGallery()) {
        photos = prevPhotos;
        showToast("저장 공간이 부족해 저장하지 못했어요. 보관함을 비우고 다시 시도해 주세요.");
        return;
      }
      mergeBackup = null;
      showToast("저장했어요! 포도샵 보관함에 담겼어요");
      closeStudio();
    } catch (e) {
      showToast("저장에 실패했어요" + (e && e.message && e.message !== "photo_missing" ? " (" + e.message + ")" : ""));
    } finally {
      btn.disabled = false; btn.textContent = old;
      drawStudio();
    }
  }

  /* ================= window open / minimize / close ================= */
  function openWin() {
    win.classList.add("open");
    win.classList.remove("hidden-win");
    document.body.classList.add("podo-open");
    const tb = $("taskPodoBtn");
    if (tb) { tb.classList.remove("hidden"); tb.classList.add("pressed"); }
    try { if (typeof bringToFront === "function") bringToFront(win); } catch {}
    if (studio.open) { drawStudio(); updateStudioUI(); }
    else renderGallery();
  }
  function minimizeWin() {
    win.classList.remove("open");
    document.body.classList.remove("podo-open");
    const tb = $("taskPodoBtn");
    if (tb) tb.classList.remove("pressed");
  }
  function closeWin() {
    win.classList.remove("open", "maximized");
    document.body.classList.remove("podo-open");
    const tb = $("taskPodoBtn");
    if (tb) { tb.classList.add("hidden"); tb.classList.remove("pressed"); }
    closeSheet();
    resetClearAllBtn();
    resetClearItemsBtn();
  }

  /* ---------- wiring ---------- */
  const fileInput = $("podoFileInput");
  function pickFiles() {
    try { fileInput.value = ""; } catch {}
    fileInput.click();
  }
  $("podoAddPhotoBtn").onclick = pickFiles;
  $("podoEmptyAddBtn").onclick = pickFiles;
  fileInput.addEventListener("change", (e) => {
    const files = e.target.files;
    handleFiles(files).finally(() => { try { fileInput.value = ""; } catch {} });
  });

  $("podoMergeBtn").onclick = mergePhotos;
  $("podoMergeUndoBtn").onclick = undoMerge;
  $("podoShareBtn").onclick = () => { if (photos.length) sharePhoto(photos[0]); };
  $("podoClearAllBtn").onclick = onClearAllClick;

  $("podoGrid").addEventListener("click", (e) => {
    const actBtn = e.target.closest("[data-action]");
    if (actBtn) {
      const card = actBtn.closest(".podo-card");
      const i = card ? Number(card.dataset.idx) : -1;
      if (actBtn.dataset.action === "del") deletePhoto(i);
      else if (actBtn.dataset.action === "share") sharePhoto(photos[i]);
      return;
    }
    const card = e.target.closest(".podo-card");
    if (card) openStudio(photos[Number(card.dataset.idx)]);
  });

  $("podoStudioClose").onclick = closeStudio;
  $("podoUndoBtn").onclick = undoLast;
  $("podoClearItemsBtn").onclick = onClearItemsClick;
  $("podoSaveBtn").onclick = saveStudio;
  $("podoSmallerBtn").onclick = () => adjustSelected("smaller");
  $("podoBiggerBtn").onclick = () => adjustSelected("bigger");
  $("podoRotateBtn").onclick = () => adjustSelected("rotate");
  $("podoDeleteBtn").onclick = deleteSelected;
  $("podoAddTextBtn").onclick = () => openSheet("text");
  $("podoAddShapeBtn").onclick = () => openSheet("shape");
  $("podoAddNoteBtn").onclick = () => openSheet("note");
  $("podoSheet").addEventListener("click", (e) => { if (e.target === $("podoSheet")) closeSheet(); });

  $("podoMinBtn").onclick = minimizeWin;
  $("podoCloseBtn").onclick = closeWin;
  $("podoMaxBtn").onclick = () => {
    win.classList.toggle("maximized");
    try { if (typeof bringToFront === "function") bringToFront(win); } catch {}
  };
  $("podoTitleBar").addEventListener("dblclick", () => $("podoMaxBtn").click());
  $("taskPodoBtn").onclick = () => {
    if (win.classList.contains("open")) minimizeWin(); else openWin();
  };
  if (typeof window.makeWin98Draggable === "function") window.makeWin98Draggable(win, $("podoTitleBar"));

  /* ---------- expose API ---------- */
  window.PodoShop = {
    open: openWin,
    minimize: minimizeWin,
    close: closeWin,
    isOpen: () => win.classList.contains("open"),
    state: () => ({ photos: photos.length, studioOpen: studio.open, photoId: studio.photoId, items: studio.items.length, selIdx: studio.selIdx, history: studio.history.length })
  };

  loadGallery();
  renderGallery();
})();
