/* ===== 🍇 포도샵 (Podoshop v2) — Win98 retro photo editor =====
   업무용 사진 편집기 미니앱(mini-apps/gs-night-report)의 기능을 100% 브라우저(캔버스 + localStorage)로 포팅:
   - 사진 추가(카메라·앨범, 여러 장) → 보관함(localStorage)
   - 여러 장을 1장으로 합치기 (2~4장 2열 / 5장 이상 3열, 가운데 크롭 정사각 타일)
   - 꾸미기: 텍스트 박스 · 도형 포인트(동그라미·네모·화살표) · 포스트잇 메모 · Y2K/하두리 스티커
     (한 손가락 이동, 두 손가락 크기/회전, 작게/크게/회전 버튼, 되돌리기, 모두 지우기)
   - ✨ 필터/보정: 원본·뽀샤시·따뜻한 필름·쿨톤·레트로 캠·세피아·흑백 + 밝기/대비/채도 (캔버스에 구워 저장)
   - X 닫기 = 작업 초기화(깨끗한 새 시작) / _ 최소화 = 작업 유지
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
    renderGallery();
    /* 사진이 딱 1장이면 바로 꾸미기 스튜디오로 들어가 하단 편집 메뉴(텍스트·도형·포스트잇·스티커·필터)를 기본으로 보여 준다.
       2장 이상이면 [⚡ 여러사진 합치기]를 위해 보관함에 남는다. */
    if (added === 1 && photos.length === 1) {
      showToast("사진을 불러왔어요! 바로 꾸며보세요");
      openStudio(photos[0]);
    } else if (added) {
      showToast(`${added}장 추가했어요! 사진을 눌러 꾸며보세요`);
    }
  }

  async function mergePhotos() {
    if (photos.length < 2) return;
    const btn = $("podoMergeBtn");
    const oldLabel = btn.textContent;
    btn.disabled = true; btn.textContent = "합치는 중...";
    let merged = false;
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
        merged = true;
      } else {
        photos = prev;
        showToast("저장 공간이 부족해 합친 사진을 저장하지 못했어요");
      }
    } catch (e) {
      showToast("합치기에 실패했어요" + (e && e.message ? " (" + e.message + ")" : ""));
    } finally {
      btn.textContent = oldLabel;
      renderGallery();
      if (merged && photos.length === 1) {
        showToast("1장으로 합쳤어요! 바로 꾸며보세요");
        openStudio(photos[0]);
      }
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
    mergeBtn.textContent = photos.length > 1 ? `⚡ 여러사진 합치기 (${photos.length}장)` : "⚡ 여러사진 합치기";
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
    clearArmed: false, clearTimer: null,
    /* ✨ 필터/보정 상태 */
    filterPreset: "original", adj: { brightness: 0, contrast: 0, saturation: 0 },
    filteredCanvas: null, filterRaf: 0
  };
  const cv = $("podoCanvas");

  function resetStudioFilter() {
    studio.filterPreset = "original";
    studio.adj = { brightness: 0, contrast: 0, saturation: 0 };
    studio.filteredCanvas = null;
    if (studio.filterRaf) { cancelAnimationFrame(studio.filterRaf); studio.filterRaf = 0; }
    syncFilterUI();
  }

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
      resetStudioFilter();
      const fp = $("podoFilterPanel"); if (fp) fp.hidden = true;
      buildFilteredBase();
      $("podoGallery").classList.add("podo-hidden");
      $("podoStudio").classList.remove("podo-hidden");
      win.classList.add("podo-studio-open");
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
    resetStudioFilter();
    const fp = $("podoFilterPanel"); if (fp) fp.hidden = true;
    closeSheet();
    $("podoStudio").classList.add("podo-hidden");
    $("podoGallery").classList.remove("podo-hidden");
    win.classList.remove("podo-studio-open");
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

  /* ================= ✨ 필터 / 보정 ================= */
  const FILTER_PRESETS = [
    { id: "original",  name: "원본",       b: 1.00, c: 1.00, s: 1.00, sepia: 0,    tint: [1, 1, 1],       lift: 0  },
    { id: "bbosyashi", name: "뽀샤시",     b: 1.12, c: 0.90, s: 0.96, sepia: 0,    tint: [1.03, 1.0, 1.05], lift: 26 },
    { id: "warm-film", name: "따뜻한 필름", b: 1.05, c: 0.95, s: 1.06, sepia: 0.10, tint: [1.08, 1.02, 0.88], lift: 14 },
    { id: "cool",      name: "쿨톤",       b: 1.02, c: 1.04, s: 1.02, sepia: 0,    tint: [0.90, 1.0, 1.12], lift: 0  },
    { id: "retro-cam", name: "레트로 캠",   b: 1.04, c: 1.08, s: 1.10, sepia: 0.14, tint: [1.07, 1.10, 0.84], lift: 12, vignette: 0.55 },
    { id: "sepia",     name: "세피아",     b: 1.00, c: 1.00, s: 1.00, sepia: 1.0,  tint: [1, 1, 1],       lift: 0  },
    { id: "bw",        name: "흑백",       b: 1.00, c: 1.06, s: 0.00, sepia: 0,    tint: [1, 1, 1],       lift: 0  }
  ];

  /* 캔버스에 필터를 구워 넣는 베이스 이미지 — 슬라이더/프리셋이 바뀔 때만 다시 만듭니다 */
  function buildFilteredBase() {
    if (!studio.bgImg) return null;
    const w = cv.width, h = cv.height;
    if (!studio.filteredCanvas || studio.filteredCanvas.width !== w || studio.filteredCanvas.height !== h) {
      studio.filteredCanvas = document.createElement("canvas");
      studio.filteredCanvas.width = w; studio.filteredCanvas.height = h;
    }
    const c = studio.filteredCanvas, ctx = c.getContext("2d");
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(studio.bgImg, 0, 0, w, h);
    const adj = studio.adj;
    const preset = FILTER_PRESETS.find(p => p.id === studio.filterPreset) || FILTER_PRESETS[0];
    if (preset.id === "original" && !adj.brightness && !adj.contrast && !adj.saturation) return c;
    const bF = preset.b * (1 + adj.brightness / 100);
    const cF = preset.c * (1 + adj.contrast / 100);
    const sF = Math.max(0, preset.s * (1 + adj.saturation / 100));
    const tint = preset.tint || [1, 1, 1];
    const lift = preset.lift || 0, liftF = 1 - lift / 255;
    const sepAmt = preset.sepia || 0;
    const vig = preset.vignette || 0;
    let img;
    try { img = ctx.getImageData(0, 0, w, h); } catch { return c; }
    const d = img.data;
    /* 밝기·대비는 0~255 룩업 테이블로 한 번만 계산 */
    const lut = new Float32Array(256);
    for (let i = 0; i < 256; i++) lut[i] = (i * bF - 128) * cF + 128;
    const rT = tint[0], gT = tint[1], bT = tint[2];
    const cx = w / 2, cy = h / 2, invX = 1 / (cx * cx || 1), invY = 1 / (cy * cy || 1);
    for (let i = 0, p = 0, x = 0, y = 0; i < d.length; i += 4, p++, x++) {
      let r = lut[d[i]], g = lut[d[i + 1]], b = lut[d[i + 2]];
      if (sF !== 1) {
        const gray = 0.299 * r + 0.587 * g + 0.114 * b;
        r = gray + (r - gray) * sF; g = gray + (g - gray) * sF; b = gray + (b - gray) * sF;
      }
      r *= rT; g *= gT; b *= bT;
      if (sepAmt > 0) {
        const sr = 0.393 * r + 0.769 * g + 0.189 * b;
        const sg = 0.349 * r + 0.686 * g + 0.168 * b;
        const sb = 0.272 * r + 0.534 * g + 0.131 * b;
        r += (sr - r) * sepAmt; g += (sg - g) * sepAmt; b += (sb - b) * sepAmt;
      }
      if (lift) { r = lift + r * liftF; g = lift + g * liftF; b = lift + b * liftF; }
      if (vig) {
        if (x >= w) { x = 0; y++; }
        const dx = x - cx, dy = y - cy;
        const d2 = dx * dx * invX + dy * dy * invY;
        if (d2 > 0.5) {
          let t = (d2 - 0.5) / 1.0; if (t > 1) t = 1;
          const k = 1 - vig * t * t;
          r *= k; g *= k; b *= k;
        }
      } else { x = 0; /* y는 쓰지 않음 */ }
      d[i] = r < 0 ? 0 : r > 255 ? 255 : r;
      d[i + 1] = g < 0 ? 0 : g > 255 ? 255 : g;
      d[i + 2] = b < 0 ? 0 : b > 255 ? 255 : b;
    }
    ctx.putImageData(img, 0, 0);
    return c;
  }

  function requestFilterRedraw() {
    if (studio.filterRaf) return;
    studio.filterRaf = requestAnimationFrame(() => {
      studio.filterRaf = 0;
      studio.dragging = false; /* 필터 조작 중에는 이동 드래그를 잠시 멈춤 */
      buildFilteredBase();
      drawStudio();
    });
  }

  function syncFilterUI() {
    const box = $("podoFilterPresets");
    if (box) {
      box.querySelectorAll("[data-fpreset]").forEach(b => b.classList.toggle("active", b.dataset.fpreset === studio.filterPreset));
    }
    const map = [["podoAdjBright", "brightness"], ["podoAdjContrast", "contrast"], ["podoAdjSatur", "saturation"]];
    map.forEach(([id, key]) => {
      const inp = $(id), out = $(id + "Val");
      if (inp) inp.value = String(studio.adj[key] || 0);
      if (out) out.textContent = String(studio.adj[key] || 0);
    });
  }

  function initFilterUI() {
    const box = $("podoFilterPresets");
    if (box && !box.children.length) {
      box.innerHTML = FILTER_PRESETS.map(p => `<button type="button" class="win-btn podo-filter-pill" data-fpreset="${p.id}">${p.name}</button>`).join("");
    }
    if (box) box.addEventListener("click", (e) => {
      const b = e.target.closest("[data-fpreset]");
      if (!b) return;
      studio.filterPreset = b.dataset.fpreset;
      syncFilterUI();
      requestFilterRedraw();
    });
    const map = [["podoAdjBright", "brightness"], ["podoAdjContrast", "contrast"], ["podoAdjSatur", "saturation"]];
    map.forEach(([id, key]) => {
      const inp = $(id), out = $(id + "Val");
      if (!inp) return;
      inp.addEventListener("input", () => {
        studio.adj[key] = Number(inp.value) || 0;
        if (out) out.textContent = String(studio.adj[key]);
        requestFilterRedraw();
      });
    });
    syncFilterUI();
  }

  /* ================= 🎨 스티커 (Y2K · 하두리) ================= */
  function heartPath(ctx, s) {
    ctx.beginPath();
    ctx.moveTo(0, 58 * s);
    ctx.bezierCurveTo(-96 * s, -8 * s, -62 * s, -92 * s, 0, -34 * s);
    ctx.bezierCurveTo(62 * s, -92 * s, 96 * s, -8 * s, 0, 58 * s);
    ctx.closePath();
  }
  function glossyHeart(ctx, cx, cy, size, rot, c1, c2, c3) {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot || 0);
    const s = size / 150;
    ctx.lineJoin = "round";
    heartPath(ctx, s); ctx.lineWidth = 14 * s; ctx.strokeStyle = "#ffffff"; ctx.stroke();
    heartPath(ctx, s);
    const g = ctx.createLinearGradient(0, -70 * s, 0, 66 * s);
    g.addColorStop(0, c1); g.addColorStop(0.5, c2); g.addColorStop(1, c3);
    ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = 5 * s; ctx.strokeStyle = "rgba(110,10,60,.72)"; ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,.78)";
    ctx.beginPath(); ctx.ellipse(-26 * s, -28 * s, 13 * s, 8 * s, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(-38 * s, -10 * s, 4 * s, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  function starShape(ctx, cx, cy, outer, inner, points, rot) {
    ctx.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 ? inner : outer;
      const a = (rot == null ? -Math.PI / 2 : rot) + i * Math.PI / points;
      const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }
  function drawSparkle(ctx, cx, cy, r, color, rot) {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot || 0); ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4, rr = i % 2 ? r * 0.24 : r;
      const x = Math.cos(a) * rr, y = Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath(); ctx.fill(); ctx.restore();
  }
  function kawaiiFace(ctx, cy) {
    ctx.save();
    ctx.fillStyle = "#3b2314";
    ctx.beginPath(); ctx.arc(-22, cy, 8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(22, cy, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.beginPath(); ctx.arc(-25, cy - 3, 2.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(19, cy - 3, 2.6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#3b2314"; ctx.lineWidth = 4; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(0, cy + 4, 10, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    ctx.fillStyle = "rgba(255,110,160,.55)";
    ctx.beginPath(); ctx.ellipse(-38, cy + 8, 10, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(38, cy + 8, 10, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  const STICKERS = [
    {
      id: "heart", name: "하트", w: 200, h: 190,
      draw(ctx) { glossyHeart(ctx, 0, 2, 180, 0, "#ffc2e2", "#ff5ba3", "#e11d6e"); }
    },
    {
      id: "sparkles", name: "반짝반짝", w: 200, h: 200,
      draw(ctx) {
        ctx.save();
        drawSparkle(ctx, -36, -34, 58, "#fff7a8", 0.15);
        drawSparkle(ctx, 38, 6, 40, "#a8f3ff", 0.3);
        drawSparkle(ctx, -12, 52, 30, "#ffffff", 0);
        drawSparkle(ctx, 54, -58, 20, "#ffc4ee", 0.2);
        ctx.fillStyle = "#ffffff";
        [[-72, 22, 4], [72, 60, 5], [-28, -78, 4], [12, 84, 3]].forEach(([x, y, r]) => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); });
        ctx.restore();
      }
    },
    {
      id: "star", name: "별", w: 210, h: 210,
      draw(ctx) {
        ctx.save(); ctx.lineJoin = "round";
        starShape(ctx, 0, 2, 98, 50, 5); ctx.lineWidth = 16; ctx.strokeStyle = "#ffffff"; ctx.stroke();
        starShape(ctx, 0, 2, 98, 50, 5);
        const g = ctx.createLinearGradient(0, -96, 0, 94);
        g.addColorStop(0, "#fff9b0"); g.addColorStop(0.5, "#ffd400"); g.addColorStop(1, "#ff9d00");
        ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = "#b45309"; ctx.stroke();
        kawaiiFace(ctx, -4);
        ctx.restore();
      }
    },
    {
      id: "ribbon", name: "리본", w: 230, h: 170,
      draw(ctx) {
        ctx.save(); ctx.lineJoin = "round";
        const bow = () => {
          /* tails */
          ctx.beginPath(); ctx.moveTo(-10, 14); ctx.quadraticCurveTo(-44, 54, -74, 74); ctx.lineTo(-40, 72); ctx.quadraticCurveTo(-22, 46, -4, 22); ctx.closePath(); ctx.fillStyle = "#ff7ab8"; ctx.fill(); ctx.strokeStyle = "#a61157"; ctx.lineWidth = 5; ctx.stroke();
          ctx.beginPath(); ctx.moveTo(10, 14); ctx.quadraticCurveTo(44, 54, 74, 74); ctx.lineTo(40, 72); ctx.quadraticCurveTo(22, 46, 4, 22); ctx.closePath(); ctx.fillStyle = "#ff7ab8"; ctx.fill(); ctx.stroke();
          /* loops */
          for (const dir of [-1, 1]) {
            ctx.save(); ctx.scale(dir, 1);
            ctx.beginPath(); ctx.moveTo(6, 0); ctx.bezierCurveTo(28, -58, 98, -62, 92, -6); ctx.bezierCurveTo(88, 46, 30, 40, 6, 6); ctx.closePath();
            ctx.lineWidth = 14; ctx.strokeStyle = "#ffffff"; ctx.stroke();
            const g = ctx.createLinearGradient(0, -50, 80, 40); g.addColorStop(0, "#ffd3e9"); g.addColorStop(0.55, "#ff7ab8"); g.addColorStop(1, "#e12b83");
            ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = "#a61157"; ctx.stroke();
            ctx.strokeStyle = "rgba(255,255,255,.7)"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(28, -28); ctx.quadraticCurveTo(58, -40, 76, -22); ctx.stroke();
            ctx.restore();
          }
          /* center knot */
          ctx.beginPath(); ctx.ellipse(0, 3, 24, 27, 0, 0, Math.PI * 2); ctx.fillStyle = "#ff8ec4"; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = "#a61157"; ctx.stroke();
          ctx.beginPath(); ctx.ellipse(-7, -6, 8, 5, -0.5, 0, Math.PI * 2); ctx.fillStyle = "rgba(255,255,255,.75)"; ctx.fill();
        };
        bow();
        ctx.restore();
      }
    },
    {
      id: "catEars", name: "고양이 귀", w: 240, h: 150,
      draw(ctx) {
        ctx.save(); ctx.lineJoin = "round";
        for (const dir of [-1, 1]) {
          ctx.save(); ctx.translate(dir * 62, 6); ctx.scale(dir, 1); ctx.rotate(-0.06);
          ctx.beginPath(); ctx.moveTo(-48, 56); ctx.quadraticCurveTo(-50, -22, -22, -62); ctx.quadraticCurveTo(8, -42, 46, 42); ctx.closePath();
          ctx.lineWidth = 14; ctx.strokeStyle = "#ffffff"; ctx.stroke();
          ctx.fillStyle = "#24242e"; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = "#0b0b10"; ctx.stroke();
          ctx.beginPath(); ctx.moveTo(-26, 42); ctx.quadraticCurveTo(-27, -10, -12, -35); ctx.quadraticCurveTo(5, -18, 24, 34); ctx.closePath();
          ctx.fillStyle = "#ff9dce"; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = "#d85a96"; ctx.stroke();
          ctx.restore();
        }
        ctx.restore();
      }
    },
    {
      id: "sunglasses", name: "선글라스", w: 270, h: 130,
      draw(ctx) {
        ctx.save(); ctx.lineJoin = "round";
        const lens = (dir) => {
          ctx.save(); ctx.scale(dir, 1);
          ctx.beginPath(); ctx.moveTo(12, -14); ctx.quadraticCurveTo(64, -44, 122, -22); ctx.quadraticCurveTo(126, 16, 76, 30); ctx.quadraticCurveTo(22, 32, 12, -14); ctx.closePath();
          ctx.lineWidth = 14; ctx.strokeStyle = "#ffffff"; ctx.stroke();
          const g = ctx.createLinearGradient(20, -30, 100, 30); g.addColorStop(0, "#4b4b5c"); g.addColorStop(0.5, "#16161e"); g.addColorStop(1, "#000000");
          ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = "#000000"; ctx.stroke();
          ctx.save(); ctx.beginPath(); ctx.moveTo(12, -14); ctx.quadraticCurveTo(64, -44, 122, -22); ctx.quadraticCurveTo(126, 16, 76, 30); ctx.quadraticCurveTo(22, 32, 12, -14); ctx.closePath(); ctx.clip();
          ctx.strokeStyle = "rgba(255,255,255,.62)"; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(36, -8); ctx.lineTo(72, -36); ctx.stroke();
          ctx.strokeStyle = "rgba(255,140,210,.55)"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(58, 0); ctx.lineTo(98, -28); ctx.stroke();
          ctx.restore();
          drawSparkle(ctx, 82, -8, 12, "#ffe066", 0.25);
          ctx.restore();
        };
        lens(-1); lens(1);
        ctx.lineWidth = 12; ctx.strokeStyle = "#ffffff"; ctx.beginPath(); ctx.moveTo(-18, -6); ctx.quadraticCurveTo(0, -16, 18, -6); ctx.stroke();
        ctx.lineWidth = 7; ctx.strokeStyle = "#111118"; ctx.beginPath(); ctx.moveTo(-16, -6); ctx.quadraticCurveTo(0, -15, 16, -6); ctx.stroke();
        ctx.restore();
      }
    },
    {
      id: "cherry", name: "체리", w: 200, h: 200,
      draw(ctx) {
        ctx.save(); ctx.lineJoin = "round"; ctx.lineCap = "round";
        /* stems + leaf */
        ctx.lineWidth = 16; ctx.strokeStyle = "#ffffff"; ctx.beginPath(); ctx.moveTo(-36, 44); ctx.quadraticCurveTo(-44, -44, -4, -78); ctx.moveTo(38, 48); ctx.quadraticCurveTo(40, -30, -4, -78); ctx.stroke();
        ctx.lineWidth = 8; ctx.strokeStyle = "#2f7d2a"; ctx.beginPath(); ctx.moveTo(-36, 44); ctx.quadraticCurveTo(-44, -44, -4, -78); ctx.moveTo(38, 48); ctx.quadraticCurveTo(40, -30, -4, -78); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(32, -66, 30, 15, 0.5, 0, Math.PI * 2); ctx.fillStyle = "#4caf50"; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = "#ffffff"; ctx.stroke();
        ctx.beginPath(); ctx.ellipse(32, -66, 28, 13, 0.5, 0, Math.PI * 2); ctx.fillStyle = "#4caf50"; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = "#1d5e1a"; ctx.stroke();
        /* cherries */
        for (const [cx, cy] of [[-36, 46], [38, 50]]) {
          ctx.beginPath(); ctx.arc(cx, cy, 44, 0, Math.PI * 2); ctx.lineWidth = 14; ctx.strokeStyle = "#ffffff"; ctx.stroke();
          ctx.beginPath(); ctx.arc(cx, cy, 44, 0, Math.PI * 2);
          const g = ctx.createRadialGradient(cx - 16, cy - 18, 6, cx, cy, 50); g.addColorStop(0, "#ff8a9a"); g.addColorStop(0.45, "#ef2d3f"); g.addColorStop(1, "#a50f1e");
          ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = "#8a0f19"; ctx.stroke();
          ctx.fillStyle = "rgba(255,255,255,.8)"; ctx.beginPath(); ctx.ellipse(cx - 16, cy - 18, 12, 7, -0.6, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }
    },
    {
      id: "crown", name: "왕관", w: 240, h: 170,
      draw(ctx) {
        ctx.save(); ctx.lineJoin = "round";
        const crownPath = () => {
          ctx.beginPath(); ctx.moveTo(-96, 48); ctx.lineTo(-102, -42); ctx.lineTo(-48, -8); ctx.lineTo(-10, -66); ctx.lineTo(30, -8); ctx.lineTo(100, -42); ctx.lineTo(92, 48); ctx.closePath();
        };
        crownPath(); ctx.lineWidth = 16; ctx.strokeStyle = "#ffffff"; ctx.stroke();
        crownPath(); const g = ctx.createLinearGradient(0, -66, 0, 54); g.addColorStop(0, "#fff59d"); g.addColorStop(0.45, "#ffd400"); g.addColorStop(1, "#e08e00");
        ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = "#8a5300"; ctx.stroke();
        /* jewels */
        [[-60, 20, "#ff4f9a"], [-18, 26, "#22d3ee"], [26, 20, "#ff4f9a"], [66, 26, "#7c3aed"]].forEach(([x, y, c]) => {
          ctx.beginPath(); ctx.arc(x, y, 11, 0, Math.PI * 2); ctx.fillStyle = c; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = "#ffffff"; ctx.stroke();
          ctx.beginPath(); ctx.arc(x - 3, y - 3, 3, 0, Math.PI * 2); ctx.fillStyle = "rgba(255,255,255,.85)"; ctx.fill();
        });
        ctx.font = '700 15px "Courier New", monospace'; ctx.fillStyle = "#b45309"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("♛ WINNER ♛", 0, 45);
        ctx.restore();
      }
    },
    {
      id: "speechBubble", name: "말풍선", w: 280, h: 180,
      draw(ctx) {
        ctx.save(); ctx.lineJoin = "round";
        const bub = () => {
          ctx.beginPath(); ctx.moveTo(-96, -64); ctx.quadraticCurveTo(0, -78, 96, -64); ctx.quadraticCurveTo(126, -62, 126, -28); ctx.lineTo(126, 14); ctx.quadraticCurveTo(126, 48, 94, 50);
          ctx.lineTo(-22, 50); ctx.lineTo(-64, 82); ctx.lineTo(-54, 50); ctx.lineTo(-96, 48); ctx.quadraticCurveTo(-126, 46, -126, 14); ctx.lineTo(-126, -30); ctx.quadraticCurveTo(-126, -64, -96, -64); ctx.closePath();
        };
        bub(); ctx.lineWidth = 24; ctx.strokeStyle = "#ffffff"; ctx.stroke();
        bub(); ctx.fillStyle = "#fff7fc"; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = "#ff5fa2"; ctx.stroke();
        bub(); ctx.fillStyle = "#fff7fc"; ctx.fill();
        ctx.font = '900 54px "Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR", sans-serif'; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.lineWidth = 8; ctx.strokeStyle = "#ff7ab8"; ctx.strokeText("LOVE♡", 0, -10);
        ctx.fillStyle = "#ff2e86"; ctx.fillText("LOVE♡", 0, -10);
        ctx.restore();
      }
    },
    {
      id: "clover", name: "네잎클로버", w: 200, h: 200,
      draw(ctx) {
        ctx.save(); ctx.lineJoin = "round";
        /* stem */
        ctx.lineWidth = 16; ctx.strokeStyle = "#ffffff"; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(0, 10); ctx.quadraticCurveTo(16, 66, 4, 96); ctx.stroke();
        ctx.lineWidth = 7; ctx.strokeStyle = "#1f7a33"; ctx.beginPath(); ctx.moveTo(0, 10); ctx.quadraticCurveTo(16, 66, 4, 96); ctx.stroke();
        for (let i = 0; i < 4; i++) {
          ctx.save(); ctx.rotate(i * Math.PI / 2 + Math.PI / 4); ctx.translate(0, -34);
          heartPath(ctx, 0.62); ctx.lineWidth = 12; ctx.strokeStyle = "#ffffff"; ctx.stroke();
          heartPath(ctx, 0.62); const g = ctx.createLinearGradient(0, -50, 0, 40); g.addColorStop(0, "#9be37b"); g.addColorStop(1, "#2e9e46"); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = "#1b6b2c"; ctx.stroke();
          ctx.restore();
        }
        ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.fillStyle = "#1f7a33"; ctx.fill();
        ctx.restore();
      }
    },
    {
      id: "flower", name: "꽃", w: 200, h: 200,
      draw(ctx) {
        ctx.save(); ctx.lineJoin = "round";
        for (let i = 0; i < 8; i++) {
          ctx.save(); ctx.rotate(i * Math.PI / 4);
          ctx.beginPath(); ctx.ellipse(0, -56, 24, 38, 0, 0, Math.PI * 2);
          ctx.lineWidth = 12; ctx.strokeStyle = "#ffffff"; ctx.stroke();
          ctx.beginPath(); ctx.ellipse(0, -56, 24, 38, 0, 0, Math.PI * 2);
          const g = ctx.createLinearGradient(0, -90, 0, -20); g.addColorStop(0, "#ffffff"); g.addColorStop(1, "#ffd0e6"); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = "#e58ab6"; ctx.stroke();
          ctx.restore();
        }
        ctx.beginPath(); ctx.arc(0, 0, 36, 0, Math.PI * 2); ctx.fillStyle = "#ffe066"; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = "#c98a00"; ctx.stroke();
        kawaiiFace(ctx, -2);
        ctx.restore();
      }
    },
    {
      id: "halo", name: "천사 후광", w: 230, h: 140,
      draw(ctx) {
        ctx.save();
        ctx.lineCap = "round";
        ctx.beginPath(); ctx.ellipse(0, 14, 82, 27, 0, 0, Math.PI * 2); ctx.lineWidth = 26; ctx.strokeStyle = "#ffffff"; ctx.stroke();
        ctx.beginPath(); ctx.ellipse(0, 14, 82, 27, 0, 0, Math.PI * 2);
        const g = ctx.createLinearGradient(-80, -20, 80, 44); g.addColorStop(0, "#fff7a8"); g.addColorStop(0.5, "#ffd400"); g.addColorStop(1, "#f59e0b"); ctx.strokeStyle = g; ctx.lineWidth = 15; ctx.stroke();
        ctx.beginPath(); ctx.ellipse(0, 14, 82, 27, 0, Math.PI * 1.15, Math.PI * 1.85); ctx.strokeStyle = "rgba(255,255,255,.8)"; ctx.lineWidth = 5; ctx.stroke();
        drawSparkle(ctx, -92, -22, 14, "#fff7a8", 0.2); drawSparkle(ctx, 88, -16, 11, "#ffffff", 0.4); drawSparkle(ctx, 62, 46, 8, "#a5f3fc", 0.1);
        ctx.restore();
      }
    },
    {
      id: "bubbles", name: "비눗방울", w: 200, h: 200,
      draw(ctx) {
        ctx.save();
        [[-34, -28, 52], [40, -52, 28], [46, 42, 36], [-52, 46, 22], [0, 72, 15]].forEach(([cx, cy, r]) => {
          const g = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.08, cx, cy, r);
          g.addColorStop(0, "rgba(255,255,255,.85)"); g.addColorStop(0.35, "rgba(190,240,255,.35)"); g.addColorStop(0.8, "rgba(255,180,240,.25)"); g.addColorStop(1, "rgba(140,200,255,.6)");
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
          ctx.lineWidth = 4; ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.stroke();
          ctx.lineWidth = 3; ctx.strokeStyle = "rgba(120,220,255,.75)"; ctx.beginPath(); ctx.arc(cx, cy, r - 3, Math.PI * 0.1, Math.PI * 0.65); ctx.stroke();
          ctx.fillStyle = "rgba(255,255,255,.92)"; ctx.beginPath(); ctx.ellipse(cx - r * 0.35, cy - r * 0.4, r * 0.2, r * 0.12, -0.6, 0, Math.PI * 2); ctx.fill();
        });
        ctx.restore();
      }
    },
    {
      id: "tinyHearts", name: "하트 뿌리기", w: 210, h: 210,
      draw(ctx) {
        ctx.save();
        glossyHeart(ctx, -46, -44, 78, -0.3, "#ffc2e2", "#ff5ba3", "#e11d6e");
        glossyHeart(ctx, 40, -56, 54, 0.28, "#fff3a8", "#ffc400", "#f59e0b");
        glossyHeart(ctx, 52, 36, 70, 0.12, "#d5c4ff", "#8b5cf6", "#6d28d9");
        glossyHeart(ctx, -52, 40, 60, -0.22, "#ffb0a8", "#ff5a4f", "#c81e1e");
        glossyHeart(ctx, -6, 84, 42, 0.06, "#ffc2e2", "#ff7ab8", "#e11d6e");
        ctx.restore();
      }
    },
    {
      id: "haduri", name: "하두리", w: 300, h: 156,
      draw(ctx) {
        ctx.save(); ctx.lineJoin = "round";
        drawRoundedRect(ctx, -150, -78, 300, 156, 34);
        const sg = ctx.createLinearGradient(0, -78, 0, 78);
        sg.addColorStop(0, "#ffffff"); sg.addColorStop(0.28, "#c9d4e2"); sg.addColorStop(0.5, "#8fa0b5"); sg.addColorStop(0.72, "#dbe4ef"); sg.addColorStop(1, "#7c8da3");
        ctx.fillStyle = sg; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = "#26384c"; ctx.stroke();
        drawRoundedRect(ctx, -136, -64, 272, 128, 22);
        const bg = ctx.createLinearGradient(0, -64, 0, 64);
        bg.addColorStop(0, "#35c8ff"); bg.addColorStop(0.35, "#1479e8"); bg.addColorStop(0.72, "#0a3a9e"); bg.addColorStop(1, "#061c58");
        ctx.fillStyle = bg; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = "#e8f7ff"; ctx.stroke();
        ctx.save(); drawRoundedRect(ctx, -136, -64, 272, 128, 22); ctx.clip();
        ctx.fillStyle = "rgba(255,255,255,.06)";
        for (let y = -62; y < 64; y += 6) ctx.fillRect(-136, y, 272, 2);
        const gl = ctx.createLinearGradient(0, -64, 0, -16);
        gl.addColorStop(0, "rgba(255,255,255,.45)"); gl.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = gl; ctx.fillRect(-136, -64, 272, 48);
        ctx.restore();
        ctx.fillStyle = "#7ff3ff";
        [[-124, 44, 8], [-112, 44, 8], [-124, 32, 8], [102, -52, 7], [114, -52, 7], [114, -40, 7]].forEach(([x, y, s]) => ctx.fillRect(x, y, s, s));
        /* retro webcam lens */
        ctx.beginPath(); ctx.arc(-104, -30, 16, 0, Math.PI * 2); ctx.fillStyle = "#0a1830"; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = "#dfe9f2"; ctx.stroke();
        ctx.beginPath(); ctx.arc(-104, -30, 8, 0, Math.PI * 2); ctx.fillStyle = "#23b6ff"; ctx.fill();
        ctx.beginPath(); ctx.arc(-107, -33, 3, 0, Math.PI * 2); ctx.fillStyle = "#ffffff"; ctx.fill();
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.font = '900 56px "Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR", sans-serif';
        ctx.lineWidth = 10; ctx.strokeStyle = "#05265f"; ctx.strokeText("하두리", 14, 6);
        const tg = ctx.createLinearGradient(0, -28, 0, 34);
        tg.addColorStop(0, "#ffffff"); tg.addColorStop(0.55, "#e6f8ff"); tg.addColorStop(1, "#9de6ff");
        ctx.fillStyle = tg; ctx.fillText("하두리", 14, 6);
        ctx.font = '800 15px "Courier New", monospace'; ctx.fillStyle = "#bff4ff";
        ctx.fillText("H A D U R I . C O M", 14, 44);
        drawRoundedRect(ctx, 82, -58, 44, 20, 8); ctx.fillStyle = "#e11d48"; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = "#ffffff"; ctx.stroke();
        ctx.font = '800 11px "Courier New", monospace'; ctx.fillStyle = "#ffffff"; ctx.fillText("CAM", 104, -47);
        drawSparkle(ctx, -136, -66, 13, "#ffffff", 0.2); drawSparkle(ctx, 138, 62, 10, "#bff4ff", 0.4);
        ctx.restore();
      }
    },
    {
      id: "haduriStamp", name: "하두리 스탬프", w: 200, h: 200,
      draw(ctx) {
        ctx.save();
        ctx.beginPath(); ctx.arc(0, 0, 92, 0, Math.PI * 2);
        const sg = ctx.createLinearGradient(0, -92, 0, 92); sg.addColorStop(0, "#ffffff"); sg.addColorStop(0.4, "#b9c6d6"); sg.addColorStop(0.7, "#e2eaf3"); sg.addColorStop(1, "#7d8ea3");
        ctx.fillStyle = sg; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = "#26384c"; ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, 78, 0, Math.PI * 2);
        const bg = ctx.createRadialGradient(-20, -30, 8, 0, 0, 82); bg.addColorStop(0, "#35c8ff"); bg.addColorStop(0.55, "#0f5bd2"); bg.addColorStop(1, "#051a52");
        ctx.fillStyle = bg; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = "#e8f7ff"; ctx.stroke();
        /* lens */
        ctx.beginPath(); ctx.arc(0, -22, 23, 0, Math.PI * 2); ctx.fillStyle = "#0a1830"; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = "#dfe9f2"; ctx.stroke();
        ctx.beginPath(); ctx.arc(0, -22, 11, 0, Math.PI * 2); ctx.fillStyle = "#23b6ff"; ctx.fill();
        ctx.beginPath(); ctx.arc(-4, -26, 4, 0, Math.PI * 2); ctx.fillStyle = "#ffffff"; ctx.fill();
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.font = '900 34px "Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR", sans-serif';
        ctx.lineWidth = 7; ctx.strokeStyle = "#05265f"; ctx.strokeText("하두리", 0, 30);
        ctx.fillStyle = "#ffffff"; ctx.fillText("하두리", 0, 30);
        ctx.font = '800 12px "Courier New", monospace'; ctx.fillStyle = "#bff4ff"; ctx.fillText("H A D U R I", 0, 55);
        drawSparkle(ctx, -52, -54, 11, "#ffffff", 0.2); drawSparkle(ctx, 56, -42, 8, "#bff4ff", 0.4);
        ctx.restore();
      }
    },
    {
      id: "y2k", name: "Y2K", w: 250, h: 140,
      draw(ctx) {
        ctx.save(); ctx.lineJoin = "round";
        ctx.font = 'italic 900 86px "Arial Black", "Arial", "Apple SD Gothic Neo", sans-serif'; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.lineWidth = 20; ctx.strokeStyle = "#ffffff"; ctx.strokeText("Y2K", 0, 2);
        ctx.lineWidth = 10; ctx.strokeStyle = "#4c1d95"; ctx.strokeText("Y2K", 0, 2);
        const g = ctx.createLinearGradient(-90, -40, 90, 46); g.addColorStop(0, "#a5f3fc"); g.addColorStop(0.45, "#c084fc"); g.addColorStop(1, "#ff5fa2");
        ctx.fillStyle = g; ctx.fillText("Y2K", 0, 2);
        ctx.fillStyle = "rgba(255,255,255,.7)"; ctx.beginPath(); ctx.ellipse(-36, -22, 26, 7, -0.3, 0, Math.PI * 2); ctx.fill();
        drawSparkle(ctx, -98, -46, 14, "#fff7a8", 0.2); drawSparkle(ctx, 100, 46, 12, "#a5f3fc", 0.3);
        ctx.restore();
      }
    }
  ];
  const STICKER_MAP = {};
  STICKERS.forEach(s => { STICKER_MAP[s.id] = s; });

  function drawStickerThumb(canvas, def) {
    const w = canvas.width, h = canvas.height, ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, w, h);
    const pad = Math.min(w, h) * 0.08;
    const sc = Math.min((w - pad * 2) / def.w, (h - pad * 2) / def.h);
    ctx.save(); ctx.translate(w / 2, h / 2); ctx.scale(sc, sc); def.draw(ctx); ctx.restore();
  }

  function drawStudio(hideSelection) {
    if (!studio.bgImg) return;
    const ctx = cv.getContext("2d");
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.drawImage(studio.filteredCanvas || studio.bgImg, 0, 0, cv.width, cv.height);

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
      } else if (it.type === "sticker") {
        const def = STICKER_MAP[it.kind] || STICKERS[0];
        bw = def.w; bh = def.h;
        ctx.save(); def.draw(ctx); ctx.restore();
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
    const same = studio.items.filter(it => it.type === type || (type === "sticker" && it.type === "sticker")).length;
    const base = type === "text" ? { x: 0.5, y: 0.2 } : type === "shape" ? { x: 0.5, y: 0.75 } : type === "sticker" ? { x: 0.5, y: 0.44 } : { x: 0.5, y: 0.47 };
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
    } else if (mode === "sticker") {
      box.innerHTML = `
        <div class="podo-sheet-title"><b>🎨 스티커 붙이기</b><span>톡 누르면 사진에 쏙!</span></div>
        <div class="podo-sheet-body">
          <div class="podo-sticker-grid">
            ${STICKERS.map(s => `<button type="button" class="podo-sticker-btn" data-sticker="${s.id}"><canvas data-sk="${s.id}" width="108" height="108"></canvas><span>${s.name}</span></button>`).join("")}
          </div>
          <div class="podo-sheet-actions">
            <button type="button" class="win-btn podo-sheet-btn" id="podoShCancel" style="grid-column:1 / -1;">닫기</button>
          </div>
        </div>`;
      box.querySelectorAll("canvas[data-sk]").forEach(c => {
        const def = STICKER_MAP[c.dataset.sk];
        if (def) drawStickerThumb(c, def);
      });
      box.querySelectorAll("[data-sticker]").forEach(b => b.onclick = () => {
        const def = STICKER_MAP[b.dataset.sticker]; if (!def) return;
        pushHistory();
        const pos = nextPlacement("sticker");
        studio.items.push({ type: "sticker", kind: def.id, x: pos.x, y: pos.y, scale: 1, rot: 0 });
        studio.selIdx = studio.items.length - 1;
        closeSheet();
        updateStudioUI();
        drawStudio();
      });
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
  /* X 닫기 = 작업한 보관함·스튜디오·필터 상태를 모두 비우고 깨끗한 새 시작으로 돌아갑니다.
     (_ 최소화는 win만 숨기므로 작업이 그대로 남습니다.) */
  function closeWin() {
    win.classList.remove("open", "maximized");
    document.body.classList.remove("podo-open");
    const tb = $("taskPodoBtn");
    if (tb) { tb.classList.add("hidden"); tb.classList.remove("pressed"); }
    closeSheet();
    resetClearAllBtn();
    resetClearItemsBtn();
    /* 스튜디오 세션 초기화 */
    studio.open = false; studio.photoId = null; studio.bgImg = null;
    studio.items = []; studio.history = []; studio.selIdx = -1;
    studio.pointers.clear(); studio.dragging = false; studio.pinch.active = false;
    resetStudioFilter();
    const fp = $("podoFilterPanel"); if (fp) fp.hidden = true;
    $("podoStudio").classList.add("podo-hidden");
    $("podoGallery").classList.remove("podo-hidden");
    win.classList.remove("podo-studio-open");
    /* 보관함(localStorage 포함) 깨끗하게 비움 */
    photos = []; mergeBackup = null;
    try { localStorage.removeItem(LS_KEY); } catch {}
    renderGallery();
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
  $("podoAddStickerBtn").onclick = () => openSheet("sticker");
  $("podoSheet").addEventListener("click", (e) => { if (e.target === $("podoSheet")) closeSheet(); });
  initFilterUI();
  $("podoFilterBtn").onclick = () => {
    const panel = $("podoFilterPanel"); if (!panel) return;
    panel.hidden = !panel.hidden;
    if (!panel.hidden) syncFilterUI();
  };
  $("podoFilterCloseBtn").onclick = () => { const panel = $("podoFilterPanel"); if (panel) panel.hidden = true; };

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
    state: () => ({
      photos: photos.length, studioOpen: studio.open, photoId: studio.photoId, items: studio.items.length, selIdx: studio.selIdx, history: studio.history.length,
      filterPreset: studio.filterPreset, adj: { ...studio.adj },
      stickerCount: studio.items.filter(it => it.type === "sticker").length,
      stickerIds: STICKERS.map(s => s.id)
    })
  };

  loadGallery();
  renderGallery();
})();
