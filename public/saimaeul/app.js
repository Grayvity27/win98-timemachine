/* =====================================================================
   AzIT — v4.3 Threads-style single-column feed
   (cover banner · profile · dead-simple composer · unified feed ·
    photo lightbox + stickers · YouTube BGM · settings drawer)
   ===================================================================== */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const pad2 = (n) => String(n).padStart(2, "0");
  function todayStr() { const d = new Date(); return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate()); }
  function nowTimeStr() { const d = new Date(); return pad2(d.getHours()) + ":" + pad2(d.getMinutes()); }

  const IS_EMBED = (function () {
    try {
      if (new URLSearchParams(location.search).get("embed") === "1") return true;
      return window.self !== window.top;
    } catch (e) { return true; }
  })();
  if (IS_EMBED) document.documentElement.classList.add("embed");

  /* ---------- storage keys (same as the old app so nothing is lost) ---------- */
  const LS_KEY = "saimaeul_v1";
  const MINIMI_IMG_LS = "saimaeul_minimi_img";
  const ROOM_BG_IMG_LS = "saimaeul_room_bg_img";
  const ROOM_ART_DEFAULT = "/saimaeul/assets/room-98.jpg";

  /* ---------- v4.8: 글꼴 선택기 (상업적 이용 무료 · SIL OFL 한글 글꼴 10종) ---------- */
  const FONT_LS = "azit_font_v1";
  const AZ_FONTS = [
    { key: "pretendard", name: "프리텐다드", tag: "기본", k: 1,
      family: "'Pretendard Variable', Pretendard, 'Apple SD Gothic Neo', system-ui, sans-serif",
      href: "https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css" },
    { key: "noto-sans-kr", name: "본고딕", tag: "", k: .97,
      family: "'Noto Sans KR', 'Apple SD Gothic Neo', sans-serif",
      href: "https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400..800&display=swap" },
    { key: "ibm-plex-sans-kr", name: "IBM Plex Sans KR", tag: "", k: 1,
      family: "'IBM Plex Sans KR', 'Apple SD Gothic Neo', sans-serif",
      href: "https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+KR:wght@400;500;700&display=swap" },
    { key: "gowun-dodum", name: "고운돋움", tag: "", k: 1.03,
      family: "'Gowun Dodum', 'Apple SD Gothic Neo', sans-serif",
      href: "https://fonts.googleapis.com/css2?family=Gowun+Dodum&display=swap" },
    { key: "gowun-batang", name: "고운바탕", tag: "", k: 1,
      family: "'Gowun Batang', 'Apple SD Gothic Neo', serif",
      href: "https://fonts.googleapis.com/css2?family=Gowun+Batang:wght@400;700&display=swap" },
    { key: "nanum-myeongjo", name: "나눔명조", tag: "", k: .99,
      family: "'Nanum Myeongjo', 'Apple SD Gothic Neo', serif",
      href: "https://fonts.googleapis.com/css2?family=Nanum+Myeongjo:wght@400;700;800&display=swap" },
    { key: "nanum-pen", name: "나눔손글씨 펜", tag: "", k: 1.22,
      family: "'Nanum Pen Script', 'Apple SD Gothic Neo', cursive",
      href: "https://fonts.googleapis.com/css2?family=Nanum+Pen+Script&display=swap" },
    { key: "gamja-flower", name: "감자꽃", tag: "", k: 1.18,
      family: "'Gamja Flower', 'Apple SD Gothic Neo', cursive",
      href: "https://fonts.googleapis.com/css2?family=Gamja+Flower&display=swap" },
    { key: "jua", name: "주아", tag: "", k: 1,
      family: "'Jua', 'Apple SD Gothic Neo', sans-serif",
      href: "https://fonts.googleapis.com/css2?family=Jua&display=swap" },
    { key: "galmuri", name: "갈무리 (도트)", tag: "", k: 1.06,
      family: "'Galmuri11', 'Apple SD Gothic Neo', sans-serif",
      href: "https://cdn.jsdelivr.net/npm/galmuri@2.40.3/dist/galmuri.css" }
  ];
  const FONT_SAMPLE = "오늘도 편하게 놀러오세요";
  let activeFontKey = "pretendard";
  try {
    const savedFont = localStorage.getItem(FONT_LS);
    if (savedFont && AZ_FONTS.some(f => f.key === savedFont)) activeFontKey = savedFont;
  } catch {}
  function fontByKey(key) { return AZ_FONTS.find(f => f.key === key) || AZ_FONTS[0]; }
  function loadFontStylesheet(key) {
    const f = fontByKey(key);
    if (!f || !f.href || document.getElementById("az-font-css-" + f.key)) return;
    const link = document.createElement("link");
    link.id = "az-font-css-" + f.key;
    link.rel = "stylesheet";
    link.href = f.href;
    document.head.appendChild(link);
  }
  function loadAllFontStylesheets() { AZ_FONTS.forEach(f => loadFontStylesheet(f.key)); }
  function applyFont(key, persistChoice) {
    const f = fontByKey(key);
    activeFontKey = f.key;
    document.documentElement.setAttribute("data-az-font", f.key);
    loadFontStylesheet(f.key);
    if (persistChoice) { try { localStorage.setItem(FONT_LS, f.key); } catch {} }
  }
  applyFont(activeFontKey, false);

  /* ---------- copyright cleanup of legacy text ---------- */
  const WORD_MAP = [
    [/싸이마을/g, "AzIT"],
    [/98년 내 방/g, "AzIT"],
    [/싸이월드/g, "추억의 방"],
    [/미니홈피/g, "내 방"],
    [/미니룸/g, "내 방"],
    [/일촌평/g, "남긴 말"],
    [/일촌/g, "단짝"],
    [/도토리/g, "조약돌"],
    [/알밤/g, "포인트"],
    [/퍼가요/g, "담아가기"],
    [/투데이/gi, "오늘"]
  ];
  function cleanText(s) {
    let out = String(s == null ? "" : s);
    for (const [re, rep] of WORD_MAP) out = out.replace(re, rep);
    return out;
  }
  function deepClean(v) {
    if (typeof v === "string") return cleanText(v);
    if (Array.isArray(v)) return v.map(deepClean);
    if (v && typeof v === "object") { const o = {}; for (const k in v) o[k] = deepClean(v[k]); return o; }
    return v;
  }
  function cleanOwnerName(n) {
    return cleanText(n || "").replace(/의\s*내\s*방\s*$/, "").trim();
  }

  /* ---------- sample artwork (originals, pure SVG) ---------- */
  function samplePhoto(kind) {
    const svgs = {
      sunset: `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#262b78"/><stop offset=".42" stop-color="#b9557e"/><stop offset=".72" stop-color="#ffab63"/><stop offset="1" stop-color="#ffe3ab"/></linearGradient></defs><rect width="800" height="600" fill="url(#g)"/><circle cx="520" cy="352" r="74" fill="#fff3c9" opacity=".95"/><g fill="#1a1d4a" opacity=".82"><path d="M0 476 L150 408 L302 474 L470 396 L640 482 L800 424 L800 600 L0 600Z"/></g><g fill="#121436"><rect x="86" y="428" width="126" height="172"/><rect x="238" y="472" width="92" height="128"/><rect x="558" y="448" width="156" height="152"/><g fill="#ffd77a"><rect x="108" y="458" width="22" height="26"/><rect x="160" y="458" width="22" height="26"/><rect x="108" y="510" width="22" height="26"/><rect x="590" y="478" width="26" height="30"/><rect x="650" y="478" width="26" height="30"/></g></g></svg>`,
      computer: `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2b3169"/><stop offset="1" stop-color="#161a3e"/></linearGradient><linearGradient id="scr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9be8ff"/><stop offset="1" stop-color="#3a8fd6"/></linearGradient></defs><rect width="800" height="600" fill="url(#bg)"/><rect x="0" y="470" width="800" height="130" fill="#5b3a34"/><rect x="170" y="120" width="460" height="330" rx="22" fill="#d9c8a6" stroke="#6b4b32" stroke-width="10"/><rect x="210" y="158" width="380" height="250" rx="10" fill="url(#scr)" stroke="#3a2a20" stroke-width="8"/><rect x="330" y="450" width="140" height="34" fill="#b09c78" stroke="#6b4b32" stroke-width="8"/><rect x="270" y="484" width="260" height="26" rx="6" fill="#c9b38c" stroke="#6b4b32" stroke-width="7"/><circle cx="580" cy="428" r="9" fill="#ff8b54"/><rect x="232" y="182" width="150" height="18" rx="4" fill="#ffffff" opacity=".55"/><rect x="232" y="212" width="230" height="12" rx="4" fill="#ffffff" opacity=".35"/><rect x="232" y="234" width="190" height="12" rx="4" fill="#ffffff" opacity=".35"/></svg>`,
      cassette: `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600"><defs><linearGradient id="cbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d2a55"/><stop offset="1" stop-color="#1b1638"/></linearGradient></defs><rect width="800" height="600" fill="url(#cbg)"/><circle cx="640" cy="120" r="120" fill="#ffb46b" opacity=".18"/><rect x="150" y="160" width="500" height="310" rx="26" fill="#f3c98e" stroke="#8a5a32" stroke-width="12"/><rect x="190" y="200" width="420" height="120" rx="14" fill="#2b2440"/><circle cx="290" cy="260" r="38" fill="#f7e7c9" stroke="#8a5a32" stroke-width="8"/><circle cx="510" cy="260" r="38" fill="#f7e7c9" stroke="#8a5a32" stroke-width="8"/><circle cx="290" cy="260" r="12" fill="#8a5a32"/><circle cx="510" cy="260" r="12" fill="#8a5a32"/><rect x="330" y="244" width="140" height="32" rx="8" fill="#463a66"/><rect x="210" y="350" width="380" height="70" rx="12" fill="#ff9ec4" opacity=".9"/><text x="400" y="396" text-anchor="middle" font-family="sans-serif" font-size="30" font-weight="700" fill="#3a1730">SIDE A · 98 MIX</text></svg>`
    };
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgs[kind] || svgs.sunset);
  }

  /* ---------- defaults ---------- */
  function defaultState() {
    return {
      profile: { name: "한니발", intro: "오늘도 편하게 놀러오세요 :)", avatarType: "pickle", avatarMood: "smile", avatarMode: "minimi", photoData: "" },
      room98: { roomName: "AzIT", theme: "dusk" },
      likes: {},
      room: { bg: "pink", items: {}, pos: {}, minimi: { mode: "dot", type: "pickle", mood: "smile" } },
      acorns: 0,
      todayMood: { emoji: "😊", label: "설레임" },
      friendSay: [
        { id: uid(), name: "카니발", text: "한니발님 방은 들어올 때마다 98년으로 돌아가는 기분이에요!", date: "2026-12-19" },
        { id: uid(), name: "봄날의토끼", text: "노을빛 내 방 너무 예뻐요. 자주 놀러올게요 ✿", date: "2026-12-18" },
        { id: uid(), name: "98년생개발자", text: "BGM 플레이리스트 최고! 링크 추가 기능 좋아요.", date: "2026-12-17" }
      ],
      friends: [
        { name: "카니발", note: "AI 단짝 · 항상 접속 중", type: "pickle", mood: "smile" },
        { name: "봄날의토끼", note: "AzIT 1호 이웃", type: "rabbit", mood: "smile" },
        { name: "98년생개발자", note: "레트로 웹 동호회", type: "student", mood: "surprise" }
      ],
      visits: { lastDate: "", today: 1, total: 0 },
      diary: [
        { id: uid(), date: "2026-12-18", title: "겨울방학 첫날", body: "창밖에 눈이 와요. 따뜻한 코코아 한 잔 마시면서 옛날 홈페이지를 구경했어요. 다들 추억 속으로 여행 가요!", pw: "", author: "한니발", type: "pickle", mood: "😊" },
        { id: uid(), date: "2026-12-15", title: "내 방 꾸미기", body: "오늘은 방에 포스터를 붙이고 책상 위 모니터를 닦았어요. 노을이 들 때마다 방 전체가 주황빛으로 물들어요.", pw: "", author: "한니발", type: "pickle", mood: "🥰" },
        { id: uid(), date: "2026-12-10", title: "그땐 그랬지", body: "1999년 겨울엔 PC방에서 친구들이랑 프리셀도 하고, 오늘 같은 방에서 음악을 들었죠. 그 감성을 다시 만들어 봐요.", pw: "", author: "한니발", type: "pickle", mood: "😌" }
      ],
      photos: [
        { id: uid(), data: samplePhoto("sunset"), w: 800, h: 600, title: "노을 지는 창가", caption: "노을 지는 창가", desc: "98년 겨울, 창밖으로 노을이 질 때마다 방 안이 주황빛으로 가득 찼어요.\n그때 그 공기를 사진에 담아 봅니다.", stickers: [{ id: uid(), type: "star", xPct: 78, yPct: 20, scale: 1.05, rot: 8 }], music: null, date: "2026-12-14" },
        { id: uid(), data: samplePhoto("computer"), w: 800, h: 600, title: "내 첫 번째 PC", caption: "내 첫 번째 PC", desc: "모니터가 두툼하고 본체는 더 두툼했던 시절. 켜질 때 나던 그 소리가 아직도 기억나요.", stickers: [], music: null, date: "2026-12-12" },
        { id: uid(), data: samplePhoto("cassette"), w: 800, h: 600, title: "98 MIX 테이프", caption: "98 MIX 테이프", desc: "A면에는 좋아하던 노래를, B면에는 친구가 불러 준 노래를 녹음했어요.", stickers: [{ id: uid(), type: "note", xPct: 22, yPct: 24, scale: 1.1, rot: -10 }, { id: uid(), type: "heart", xPct: 82, yPct: 78, scale: 1, rot: 6 }], music: null, date: "2026-12-09" }
      ],
      guestbook: [
        { id: uid(), nickname: "카니발", pw: "", content: "안녕하세요 한니발님! AzIT 첫 방명록이에요. 노을 들어오는 창가가 정말 아늑하네요. 자주 놀러올게요 ✿", date: "2026-12-19 09:12", scrap: true, type: "pickle", mood: "smile", reply: false },
        { id: uid(), nickname: "봄날의토끼", pw: "", content: "방 분위기 너무 좋아요~ 방명록 남기고 갑니다!", date: "2026-12-17 21:40", scrap: false, type: "rabbit", mood: "smile", reply: false },
        { id: uid(), nickname: "98년생개발자", pw: "", content: "배경음악이 너무 좋아요. 이 방에 오래 있고 싶어요!", date: "2026-12-16 14:05", scrap: true, type: "student", mood: "surprise", reply: false }
      ],
      meetProfiles: [], meetMessages: [], meetBlocked: [], meetReports: {}
    };
  }

  /* ---------- load / migrate ---------- */
  let S = null;
  try {
    const raw = localStorage.getItem(LS_KEY);
    S = raw ? JSON.parse(raw) : null;
  } catch { S = null; }
  const isFresh = !(S && S.profile);
  if (!S || !S.profile) S = defaultState();
  const def = defaultState();
  for (const k in def) if (S[k] === undefined) S[k] = def[k];
  if (!S.profile) S.profile = def.profile;
  if (!S.room) S.room = def.room;
  if (!S.room.minimi) S.room.minimi = { mode: "dot", type: "pickle", mood: "smile" };
  if (!S.visits) S.visits = def.visits;
  if (!Array.isArray(S.diary)) S.diary = [];
  if (!Array.isArray(S.photos)) S.photos = [];
  if (!Array.isArray(S.guestbook)) S.guestbook = [];
  if (!Array.isArray(S.friendSay)) S.friendSay = [];
  if (!S.likes || typeof S.likes !== "object") S.likes = {};

  /* remember the saved title before legacy-word cleanup so a custom title stays as typed */
  const savedRoomName = (S.room98 && typeof S.room98.roomName === "string") ? S.room98.roomName.trim() : "";

  /* clean legacy wording from anything the user stored */
  if (!isFresh) {
    const cleaned = deepClean(S);
    S = Object.assign(S, cleaned);
    if (S.profile && typeof S.profile.name === "string") {
      const owner = cleanOwnerName(S.profile.name);
      S.profile.name = owner || "한니발";
    }
  }
  if (!S.room98 || typeof S.room98 !== "object") S.room98 = { roomName: "AzIT", theme: "dusk" };
  /* v4.2 rename: only the old default room titles migrate to AzIT; a custom title typed by the user stays */
  const OLD_DEFAULT_ROOM_NAMES = ["98년 내 방", "싸이마을"];
  const isLegacyAutoRoom = /^(한니발)?의?\s*내 방$/.test(savedRoomName);
  if (!savedRoomName || OLD_DEFAULT_ROOM_NAMES.includes(savedRoomName) || isLegacyAutoRoom) S.room98.roomName = "AzIT";
  else S.room98.roomName = savedRoomName;
  if (S.room98.theme !== "dusk" && S.room98.theme !== "dawn") {
    // legacy v4.0 mood: "dawn" → 새벽 블루, else 노을 다크
    S.room98.theme = S.room98.mood === "dawn" ? "dawn" : "dusk";
  }
  if (!S.profile.name || !cleanOwnerName(S.profile.name)) S.profile.name = "한니발";
  /* v4.2: the old default one-line intro also refreshes to the new default; a custom intro stays */
  const OLD_DEFAULT_INTRO = "오늘도 98년 감성으로 놀러오세요 :)";
  if (!S.profile.intro || S.profile.intro === OLD_DEFAULT_INTRO) S.profile.intro = def.profile.intro;

  let minimiCustomImg = "";
  try { minimiCustomImg = localStorage.getItem(MINIMI_IMG_LS) || ""; } catch { minimiCustomImg = ""; }
  let roomBgImg = "";
  try { roomBgImg = localStorage.getItem(ROOM_BG_IMG_LS) || ""; } catch { roomBgImg = ""; }

  function persist() {
    try { localStorage.setItem(LS_KEY, JSON.stringify(S)); }
    catch (e) { showToast("저장 공간이 가득 찼어요. 사진을 조금 줄여 주세요."); }
  }

  /* ---------- visitors ---------- */
  (function countVisit() {
    const t = todayStr();
    if (S.visits.lastDate !== t) {
      S.visits.lastDate = t;
      S.visits.today = 1 + Math.floor(Math.random() * 18);
      S.visits.total = (S.visits.total || 0) + 1 + Math.floor(Math.random() * 7);
      persist();
    } else if (!S.visits.today) { S.visits.today = 1; persist(); }
  })();

  /* ---------- toast ---------- */
  let toastTimer = null;
  function showToast(msg) {
    const el = $("toast"); if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2400);
  }

  /* ---------- confirm modal (simple confirm, no password barrier) ---------- */
  let askResolver = null;
  function closeAsk(val) {
    const m = $("askModal");
    if (m) m.classList.remove("open");
    const r = askResolver; askResolver = null;
    if (r) r(val);
  }
  function openAsk(opt) {
    return new Promise((resolve) => {
      askResolver = resolve;
      $("askTitle").textContent = opt.title || "확인";
      $("askBody").innerHTML = `<p class="ask-msg">${esc(opt.message || "")}</p>
        <div class="ask-actions">
          <button type="button" class="btn btn-ghost btn-sm" id="askNo">${esc(opt.cancelText || "취소")}</button>
          <button type="button" class="btn ${opt.danger ? "btn-danger" : "btn-amber"} btn-sm" id="askYes">${esc(opt.okText || "확인")}</button>
        </div>`;
      const m = $("askModal"); m.classList.add("open");
      $("askNo").onclick = () => closeAsk(null);
      $("askYes").onclick = () => closeAsk(true);
      m.onclick = (e) => { if (e.target === m) closeAsk(null); };
    });
  }
  function confirmAsk(message, opt) {
    return openAsk(Object.assign({ title: "확인", message, okText: "확인", cancelText: "취소" }, opt || {}));
  }
  if ($("askCancel")) $("askCancel").onclick = () => { if (askResolver) closeAsk(null); else $("askModal").classList.remove("open"); };

  /* =====================================================================
     AVATAR ARTWORK (painterly retro SVG, rim-lit)
     ===================================================================== */
  function pickleSVG() {
    return `<svg viewBox="0 0 140 160" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="카니발">
  <defs>
    <radialGradient id="pkBody" cx="34%" cy="26%" r="86%">
      <stop offset="0%" stop-color="#fff0f6"/>
      <stop offset="26%" stop-color="#ffc0d8"/>
      <stop offset="62%" stop-color="#ff8ab5"/>
      <stop offset="100%" stop-color="#c2528c"/>
    </radialGradient>
    <linearGradient id="pkEar" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#ffdca8"/>
      <stop offset="46%" stop-color="#ffc08a"/>
      <stop offset="100%" stop-color="#ff9ec4"/>
    </linearGradient>
    <linearGradient id="pkRimL" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#ffe2a4" stop-opacity=".95"/>
      <stop offset="28%" stop-color="#ffc97a" stop-opacity=".38"/>
      <stop offset="58%" stop-color="#ff9ec4" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="pkShadeR" x1="0" y1="0" x2="1" y2="0">
      <stop offset="58%" stop-color="#2a2f7a" stop-opacity="0"/>
      <stop offset="100%" stop-color="#232a78" stop-opacity=".52"/>
    </linearGradient>
    <radialGradient id="pkEye" cx="50%" cy="40%" r="62%">
      <stop offset="0%" stop-color="#ffffff"/><stop offset="100%" stop-color="#e6eaff"/>
    </radialGradient>
    <linearGradient id="pkLip" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#ffe2b8"/><stop offset="100%" stop-color="#f6b078"/>
    </linearGradient>
    <clipPath id="pkClip"><path d="M70 33 C45 33 27 52 25 82 C23 113 43 137 70 137 C97 137 117 113 115 82 C113 52 95 33 70 33 Z"/></clipPath>
  </defs>
  <ellipse class="pk-shadow" cx="70" cy="150" rx="44" ry="7.5" fill="rgba(15,8,36,.58)"/>
  <ellipse cx="49" cy="139" rx="15" ry="9.5" fill="#ffbd92" stroke="#c25a86" stroke-width="2.4"/>
  <ellipse cx="91" cy="139" rx="15" ry="9.5" fill="#ffbd92" stroke="#c25a86" stroke-width="2.4"/>
  <path d="M47 48 C36 40 26 23 31 12 C38 5 51 15 58 36 Z" fill="url(#pkEar)" stroke="#c25a86" stroke-width="2.6" stroke-linejoin="round"/>
  <path d="M93 48 C104 40 114 23 109 12 C102 5 89 15 82 36 Z" fill="url(#pkEar)" stroke="#c25a86" stroke-width="2.6" stroke-linejoin="round"/>
  <ellipse cx="18" cy="99" rx="9" ry="13.5" transform="rotate(-18 18 99)" fill="#ffb7d0" stroke="#c25a86" stroke-width="2.3"/>
  <g class="pk-arm-wave" style="transform-box: view-box; transform-origin: 122px 97px">
    <ellipse cx="122" cy="99" rx="9" ry="13.5" transform="rotate(18 122 99)" fill="#ffa3c5" stroke="#c25a86" stroke-width="2.3"/>
  </g>
  <path d="M70 33 C45 33 27 52 25 82 C23 113 43 137 70 137 C97 137 117 113 115 82 C113 52 95 33 70 33 Z" fill="url(#pkBody)" stroke="#c25a86" stroke-width="2.8"/>
  <g clip-path="url(#pkClip)">
    <ellipse cx="36" cy="70" rx="22" ry="48" fill="#ffd27a" opacity=".28" style="mix-blend-mode: screen"/>
    <rect x="24" y="30" width="92" height="114" fill="url(#pkRimL)" style="mix-blend-mode: screen"/>
    <rect x="24" y="30" width="92" height="114" fill="url(#pkShadeR)" style="mix-blend-mode: multiply"/>
    <ellipse cx="70" cy="48" rx="34" ry="17" fill="#fff0f6" opacity=".24"/>
    <path d="M51 36 C34 46 27 61 26 82 C25 104 36 122 52 134" fill="none" stroke="#ffca7a" stroke-width="3.4" stroke-linecap="round" opacity=".8"/>
    <path d="M112 60 C116 82 112 108 98 124" fill="none" stroke="#3a3f9e" stroke-width="3.4" stroke-linecap="round" opacity=".55"/>
  </g>
  <ellipse cx="38" cy="101" rx="9.5" ry="6" fill="#ff6f9c" opacity=".40"/>
  <ellipse cx="102" cy="101" rx="9.5" ry="6" fill="#ff5f8f" opacity=".30"/>
  <g class="pk-eyes">
    <ellipse cx="52" cy="80" rx="11.5" ry="14.5" fill="url(#pkEye)" stroke="#d56b93" stroke-width="1.6"/>
    <ellipse cx="88" cy="80" rx="11.5" ry="14.5" fill="url(#pkEye)" stroke="#d56b93" stroke-width="1.6"/>
    <circle cx="54" cy="82" r="5.6" fill="#2a1438"/><circle cx="90" cy="82" r="5.6" fill="#2a1438"/>
    <circle cx="52" cy="79.3" r="2" fill="#ffffff"/><circle cx="88" cy="79.3" r="2" fill="#ffffff"/>
    <circle cx="56.4" cy="85" r="1.1" fill="#b295e0" opacity=".9"/><circle cx="92.4" cy="85" r="1.1" fill="#b295e0" opacity=".9"/>
  </g>
  <ellipse cx="70" cy="104" rx="13" ry="7.5" fill="url(#pkLip)" stroke="#cc7f56" stroke-width="1.8"/>
  <path d="M61 103 Q70 108.5 79 103" fill="none" stroke="#a9523f" stroke-width="1.6" stroke-linecap="round"/>
</svg>`;
  }
  function ownerAvatarHTML() {
    if (S.profile && S.profile.avatarMode === "photo" && S.profile.photoData) {
      return `<img src="${esc(S.profile.photoData)}" alt="프로필 사진">`;
    }
    return pickleSVG();
  }
  function avatarHTML(author, isOwner) {
    if (isOwner) return ownerAvatarHTML();
    const name = String(author || "").trim() || "?";
    const pal = ["#5b6cff", "#e0709a", "#4fb3a5", "#d08a4e", "#8a6fe0", "#3f8fd0"];
    let h = 0;
    for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
    return `<span class="avatar-letter" style="background:${pal[h % pal.length]}">${esc(name.slice(0, 1))}</span>`;
  }

  /* =====================================================================
     TIME HELPERS
     ===================================================================== */
  function parseWhen(s) {
    if (!s) return 0;
    const str = String(s).trim();
    const m = str.match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}))?/);
    if (m) return new Date(+m[1], +m[2] - 1, +m[3], m[4] ? +m[4] : 0, m[5] ? +m[5] : 0).getTime();
    const t = Date.parse(str);
    return isNaN(t) ? 0 : t;
  }
  function formatWhen(it) {
    const s = String(it.dateText || "").trim();
    const hm = s.match(/[ T](\d{2}):(\d{2})/);
    if (!it.ts && !s) return "";
    const d = new Date(it.ts || parseWhen(s));
    if (isNaN(d.getTime())) return s;
    const now = new Date();
    const sameY = d.getFullYear() === now.getFullYear();
    const sameD = sameY && d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
    let out;
    if (sameD) out = "오늘";
    else if (sameY) out = (d.getMonth() + 1) + "월 " + d.getDate() + "일";
    else out = d.getFullYear() + ". " + (d.getMonth() + 1) + ". " + d.getDate() + ".";
    if (hm) out += " " + hm[1] + ":" + hm[2];
    else if (it.hasCreated && sameD) out += " " + pad2(d.getHours()) + ":" + pad2(d.getMinutes());
    return out;
  }

  /* =====================================================================
     STICKERS & PHOTOS
     ===================================================================== */
  const STICKER_DEFS = {
    heart: { name: "하트", svg: `<svg viewBox="0 0 32 32"><path d="M16 28C6 21 3 15 3 10.5 3 6.7 6 4 9.5 4 12 4 14.5 5.4 16 7.6 17.5 5.4 20 4 22.5 4 26 4 29 6.7 29 10.5 29 15 26 21 16 28Z" fill="#ff6f9c" stroke="#7a2448" stroke-width="2"/><path d="M8.5 9.2C9.2 7.8 10.5 7 11.8 7" stroke="#ffd6e4" stroke-width="2" stroke-linecap="round" fill="none"/></svg>` },
    star: { name: "별", svg: `<svg viewBox="0 0 32 32"><path d="M16 3 19.8 11.3 28.8 12.4 22.2 18.5 23.9 27.4 16 23 8.1 27.4 9.8 18.5 3.2 12.4 12.2 11.3Z" fill="#ffd84d" stroke="#8a5a16" stroke-width="2" stroke-linejoin="round"/><path d="M13 10.5 15.5 6.5" stroke="#fff6bd" stroke-width="1.8" stroke-linecap="round"/></svg>` },
    sparkle: { name: "반짝", svg: `<svg viewBox="0 0 32 32"><path d="M16 2C17.4 10 19.5 13 28 16 19.5 19 17.4 22 16 30 14.6 22 12.5 19 4 16 12.5 13 14.6 10 16 2Z" fill="#8fe4ff" stroke="#2a6a8a" stroke-width="1.8"/><circle cx="16" cy="16" r="2.4" fill="#fff"/></svg>` },
    ribbon: { name: "리본", svg: `<svg viewBox="0 0 32 32"><path d="M15 16C10 9 4 8 3 12 2 16 5 20 15 16Z" fill="#ff6f9c" stroke="#7a2448" stroke-width="2"/><path d="M17 16C22 9 28 8 29 12 30 16 27 20 17 16Z" fill="#ff6f9c" stroke="#7a2448" stroke-width="2"/><path d="M14 18 9 29 13 27 16 19 19 27 23 29 18 18Z" fill="#e05080" stroke="#7a2448" stroke-width="1.8" stroke-linejoin="round"/><circle cx="16" cy="16" r="3.4" fill="#ffd0e2" stroke="#7a2448" stroke-width="1.8"/></svg>` },
    clover: { name: "클로버", svg: `<svg viewBox="0 0 32 32"><path d="M16 17 17 30" stroke="#2f8a4a" stroke-width="2.4" stroke-linecap="round"/><circle cx="11" cy="11" r="6.2" fill="#5cc46a" stroke="#246a38" stroke-width="1.8"/><circle cx="21" cy="11" r="6.2" fill="#5cc46a" stroke="#246a38" stroke-width="1.8"/><circle cx="11" cy="20" r="5.4" fill="#6fd47c" stroke="#246a38" stroke-width="1.8"/><circle cx="21" cy="20" r="5.4" fill="#6fd47c" stroke="#246a38" stroke-width="1.8"/><circle cx="16" cy="15.5" r="2.2" fill="#ffd84d"/></svg>` },
    note: { name: "음표", svg: `<svg viewBox="0 0 32 32"><path d="M14 24 14 7 26 4 26 20" fill="none" stroke="#6b5bd8" stroke-width="2.6" stroke-linejoin="round"/><ellipse cx="10" cy="24" rx="5.4" ry="4" fill="#6b5bd8" stroke="#2f2878" stroke-width="1.8"/><ellipse cx="22" cy="20" rx="5.4" ry="4" fill="#6b5bd8" stroke="#2f2878" stroke-width="1.8"/><path d="M14 10 26 7" stroke="#b6aaf0" stroke-width="2" stroke-linecap="round"/></svg>` },
    flower: { name: "꽃", svg: `<svg viewBox="0 0 32 32"><g fill="#ff9ec4" stroke="#7a2448" stroke-width="1.6"><ellipse cx="16" cy="7" rx="4.6" ry="5.6"/><ellipse cx="24.5" cy="13.5" rx="5.6" ry="4.6"/><ellipse cx="21" cy="23.5" rx="4.6" ry="5.4" transform="rotate(24 21 23.5)"/><ellipse cx="11" cy="23.5" rx="4.6" ry="5.4" transform="rotate(-24 11 23.5)"/><ellipse cx="7.5" cy="13.5" rx="5.6" ry="4.6"/></g><circle cx="16" cy="15.5" r="4.2" fill="#ffd84d" stroke="#8a5a16" stroke-width="1.6"/></svg>` },
    smiley: { name: "웃음", svg: `<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="12.5" fill="#ffe066" stroke="#8a5a16" stroke-width="2"/><circle cx="11.5" cy="13" r="1.8" fill="#3b2633"/><circle cx="20.5" cy="13" r="1.8" fill="#3b2633"/><path d="M10.5 19.5C12.5 23 19.5 23 21.5 19.5" fill="none" stroke="#3b2633" stroke-width="2" stroke-linecap="round"/><ellipse cx="7.8" cy="18" rx="2" ry="1.3" fill="#ff9ec4"/><ellipse cx="24.2" cy="18" rx="2" ry="1.3" fill="#ff9ec4"/></svg>` },
    bear: { name: "곰돌이", svg: `<svg viewBox="0 0 32 32"><circle cx="7.5" cy="8.5" r="4.6" fill="#b08055" stroke="#4a2e1c" stroke-width="1.8"/><circle cx="24.5" cy="8.5" r="4.6" fill="#b08055" stroke="#4a2e1c" stroke-width="1.8"/><circle cx="16" cy="17.5" r="11" fill="#b08055" stroke="#4a2e1c" stroke-width="2"/><ellipse cx="16" cy="21.5" rx="6" ry="4.6" fill="#f2dcc0"/><circle cx="11.8" cy="15.5" r="1.8" fill="#3b2633"/><circle cx="20.2" cy="15.5" r="1.8" fill="#3b2633"/><ellipse cx="16" cy="19" rx="2.4" ry="1.6" fill="#3b2633"/></svg>` },
    cherry: { name: "체리", svg: `<svg viewBox="0 0 32 32"><path d="M11 22C11 12 15 6 21 4" fill="none" stroke="#2f8a4a" stroke-width="2.2" stroke-linecap="round"/><path d="M22 21C21 14 20 9 17 6" fill="none" stroke="#2f8a4a" stroke-width="2.2" stroke-linecap="round"/><path d="M18 5C22 3 26 5 27 8C23 9 20 8 18 5Z" fill="#5cc46a" stroke="#246a38" stroke-width="1.6"/><circle cx="11" cy="23" r="6.4" fill="#e84a5f" stroke="#6a1c2c" stroke-width="2"/><circle cx="22" cy="22" r="6.4" fill="#e84a5f" stroke="#6a1c2c" stroke-width="2"/><circle cx="9" cy="21" r="1.6" fill="#ffd0d8"/><circle cx="20" cy="20" r="1.6" fill="#ffd0d8"/></svg>` },
    good: { name: "GOOD", svg: `<svg viewBox="0 0 32 32"><rect x="2" y="6" width="28" height="20" rx="6" fill="#5b8fd9" stroke="#1f3a6a" stroke-width="2"/><text x="16" y="20.5" text-anchor="middle" font-family="Arial, sans-serif" font-size="9.5" font-weight="800" fill="#ffffff">GOOD</text></svg>` },
    love: { name: "LOVE", svg: `<svg viewBox="0 0 32 32"><rect x="2" y="6" width="28" height="20" rx="6" fill="#ff6f9c" stroke="#7a2448" stroke-width="2"/><text x="16" y="20.5" text-anchor="middle" font-family="Arial, sans-serif" font-size="9.5" font-weight="800" fill="#ffffff">LOVE</text></svg>` },
    moon: { name: "달", svg: `<svg viewBox="0 0 32 32"><path d="M21 4C12 5 6 12 7 20C8 27 15 30 22 27C16 25 12 20 13 13C13.6 9 17 6 21 4Z" fill="#ffe066" stroke="#8a5a16" stroke-width="2" stroke-linejoin="round"/><path d="M24 7 25 10 28 11 25 12 24 15 23 12 20 11 23 10Z" fill="#fff3b0"/></svg>` },
    cassette: { name: "테이프", svg: `<svg viewBox="0 0 32 32"><rect x="3" y="8" width="26" height="17" rx="4" fill="#f3c98e" stroke="#7a4e24" stroke-width="2"/><rect x="6.5" y="11.5" width="19" height="6.5" rx="2" fill="#3a2b4a"/><circle cx="11.5" cy="14.8" r="2.2" fill="#f7e7c9"/><circle cx="20.5" cy="14.8" r="2.2" fill="#f7e7c9"/><rect x="8" y="20.5" width="16" height="2.6" rx="1.3" fill="#ff9ec4"/></svg>` }
  };
  const STICKER_KEYS = Object.keys(STICKER_DEFS);

  function photoTitle(ph) { return String((ph && (ph.title || ph.caption)) || "내가 올린 사진").trim() || "내가 올린 사진"; }
  function photoDesc(ph) { return String((ph && ph.desc) || "").trim(); }
  function photoMusic(ph) { return (ph && ph.music && ph.music.youtubeId) ? ph.music : null; }
  function photoStickers(ph) { return (ph && Array.isArray(ph.stickers)) ? ph.stickers : []; }

  function stickerHTML(st) {
    const def = STICKER_DEFS[st.type] || STICKER_DEFS.star;
    const sc = clamp(Number(st.scale) || 1, .4, 3.2);
    const rot = Number(st.rot) || 0;
    const x = clamp(st.xPct == null ? 50 : Number(st.xPct), 0, 100);
    const y = clamp(st.yPct == null ? 50 : Number(st.yPct), 0, 100);
    return `<span class="p-sticker" data-sid="${esc(st.id || "")}" style="left:${x.toFixed(2)}%;top:${y.toFixed(2)}%;--sc:${sc.toFixed(2)};transform:translate(-50%,-50%) rotate(${rot.toFixed(1)}deg)" title="${esc(def.name)}">${def.svg}</span>`;
  }
  function photoStageHTML(ph, opts) {
    opts = opts || {};
    const w = Number(ph.w) || 0, h = Number(ph.h) || 0;
    const hasAr = w > 0 && h > 0;
    return `<div class="p-stage${opts.editable ? " editable" : ""}${hasAr ? "" : " auto"}" style="${hasAr ? `aspect-ratio:${w} / ${h};` : ""}">
      <img src="${esc(ph.data || "")}" alt="${esc(photoTitle(ph))}" draggable="false">
      <div class="sticker-layer">${photoStickers(ph).map(stickerHTML).join("")}</div>
    </div>`;
  }

  /* generic sticker editor: mounts into opt.host, mutates opt.stickers array */
  function mountStickerEditor(opt) {
    const stickers = opt.stickers;
    let selectedId = null;
    opt.host.innerHTML = `<div class="p-stage editable" style="${opt.w && opt.h ? `aspect-ratio:${opt.w} / ${opt.h};` : ""}">
        <img src="${esc(opt.dataUrl)}" alt="사진 미리보기" draggable="false">
        <div class="sticker-layer"></div>
      </div>`;
    const stage = opt.host.querySelector(".p-stage");
    const layer = stage.querySelector(".sticker-layer");
    function selected() { return stickers.find(s => s.id === selectedId) || null; }
    function renderTools() {
      if (!opt.tools) return;
      const st = selected();
      if (!st) {
        opt.tools.innerHTML = `<span class="tiny">스티커를 탭해 붙이고, 사진 위에서 끌어서 옮겨요.</span>`;
        return;
      }
      opt.tools.innerHTML = `<button type="button" class="btn btn-ghost btn-xs" data-act="big">＋ 크게</button>
        <button type="button" class="btn btn-ghost btn-xs" data-act="small">－ 작게</button>
        <button type="button" class="btn btn-ghost btn-xs" data-act="rotL">↺</button>
        <button type="button" class="btn btn-ghost btn-xs" data-act="rotR">↻</button>
        <button type="button" class="btn btn-danger btn-xs" data-act="del">🗑 삭제</button>`;
      const doAct = (act) => {
        const cur = selected(); if (!cur) return;
        if (act === "big") cur.scale = clamp((Number(cur.scale) || 1) + .2, .4, 3.2);
        else if (act === "small") cur.scale = clamp((Number(cur.scale) || 1) - .2, .4, 3.2);
        else if (act === "rotL") cur.rot = (Number(cur.rot) || 0) - 12;
        else if (act === "rotR") cur.rot = (Number(cur.rot) || 0) + 12;
        else if (act === "del") { const i = stickers.findIndex(s => s.id === cur.id); if (i >= 0) stickers.splice(i, 1); selectedId = null; }
        redraw(); if (opt.onChange) opt.onChange();
      };
      opt.tools.querySelectorAll("[data-act]").forEach(b => b.onclick = () => doAct(b.dataset.act));
    }
    function bindStickers() {
      layer.querySelectorAll(".p-sticker").forEach((el) => {
        el.addEventListener("pointerdown", (ev) => {
          ev.preventDefault(); ev.stopPropagation();
          selectedId = el.dataset.sid;
          const st = stickers.find(s => s.id === selectedId); if (!st) return;
          const rect = stage.getBoundingClientRect();
          const startX = ev.clientX, startY = ev.clientY, sx = Number(st.xPct) || 50, sy = Number(st.yPct) || 50;
          layer.querySelectorAll(".p-sticker").forEach(x => x.classList.toggle("selected", x.dataset.sid === selectedId));
          el.classList.add("dragging");
          try { el.setPointerCapture(ev.pointerId); } catch {}
          const onMove = (mv) => {
            const dx = ((mv.clientX - startX) / rect.width) * 100;
            const dy = ((mv.clientY - startY) / rect.height) * 100;
            st.xPct = clamp(sx + dx, 0, 100); st.yPct = clamp(sy + dy, 0, 100);
            el.style.left = st.xPct.toFixed(2) + "%"; el.style.top = st.yPct.toFixed(2) + "%";
          };
          const onUp = () => {
            el.classList.remove("dragging");
            el.removeEventListener("pointermove", onMove);
            el.removeEventListener("pointerup", onUp);
            el.removeEventListener("pointercancel", onUp);
            renderTools();
            if (opt.onChange) opt.onChange();
          };
          el.addEventListener("pointermove", onMove);
          el.addEventListener("pointerup", onUp);
          el.addEventListener("pointercancel", onUp);
          renderTools();
        });
      });
    }
    function redraw() {
      layer.innerHTML = stickers.map(stickerHTML).join("");
      layer.querySelectorAll(".p-sticker").forEach(x => x.classList.toggle("selected", x.dataset.sid === selectedId));
      bindStickers();
      renderTools();
    }
    stage.addEventListener("pointerdown", (e) => {
      if (e.target.closest(".p-sticker")) return;
      selectedId = null; redraw();
    });
    if (opt.palette) {
      opt.palette.innerHTML = STICKER_KEYS.map(k => `<button type="button" class="sticker-opt" data-sk="${k}" title="${esc(STICKER_DEFS[k].name)}" aria-label="${esc(STICKER_DEFS[k].name)} 스티커 붙이기">${STICKER_DEFS[k].svg}</button>`).join("");
      opt.palette.querySelectorAll("[data-sk]").forEach(b => b.onclick = () => {
        const st = { id: uid(), type: b.dataset.sk, xPct: 50 + (Math.random() * 18 - 9), yPct: 50 + (Math.random() * 18 - 9), scale: 1, rot: Math.round(Math.random() * 16 - 8) };
        stickers.push(st); selectedId = st.id; redraw(); if (opt.onChange) opt.onChange();
      });
    }
    redraw();
    return { redraw, getSelected: selected };
  }

  /* ---------- image helpers ---------- */
  function readImageFile(file, cb) {
    const fr = new FileReader();
    fr.onload = () => { const img = new Image(); img.onload = () => cb(img); img.onerror = () => showToast("사진을 읽지 못했어요."); img.src = fr.result; };
    fr.onerror = () => showToast("사진 파일을 읽지 못했어요.");
    fr.readAsDataURL(file);
  }
  function resizeImageFile(file, maxSize, cb, opts) {
    opts = opts || {};
    if (!file) return;
    if (file.type && !/^image\//.test(file.type)) { showToast("사진 파일만 고를 수 있어요."); return; }
    readImageFile(file, (img) => {
      let w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
      const sc = Math.min(1, maxSize / Math.max(w, h));
      w = Math.max(1, Math.round(w * sc)); h = Math.max(1, Math.round(h * sc));
      const c = document.createElement("canvas"); c.width = w; c.height = h;
      const ctx = c.getContext("2d"); ctx.fillStyle = "#12142e"; ctx.fillRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      cb(c.toDataURL("image/jpeg", opts.quality || 0.82), w, h);
    });
  }
  function resizeImageSquare(file, size, cb) {
    if (!file) return;
    if (file.type && !/^image\//.test(file.type)) { showToast("사진 파일만 고를 수 있어요."); return; }
    readImageFile(file, (img) => {
      const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
      const s = Math.min(iw, ih);
      const c = document.createElement("canvas"); c.width = size; c.height = size;
      c.getContext("2d").drawImage(img, (iw - s) / 2, (ih - s) / 2, s, s, 0, 0, size, size);
      cb(c.toDataURL("image/jpeg", 0.86));
    });
  }

  /* ---------- YouTube helpers ---------- */
  function parseYoutubeId(raw) {
    const s = String(raw || "").trim();
    if (!s) return "";
    const m = s.match(/(?:v=|youtu\.be\/|shorts\/|embed\/|live\/)([A-Za-z0-9_-]{11})/) || s.match(/^([A-Za-z0-9_-]{11})$/);
    return m ? m[1] : "";
  }
  async function fetchYoutubeTitle(vid) {
    try {
      const res = await fetch("https://www.youtube.com/oembed?url=" + encodeURIComponent("https://www.youtube.com/watch?v=" + vid) + "&format=json");
      if (res.ok) { const d = await res.json(); if (d && d.title) return d.title; }
    } catch {}
    return "";
  }

  /* =====================================================================
     MOODS
     ===================================================================== */
  const DIARY_MOODS = [
    ["😊", "설레임"], ["🥰", "행복"], ["😌", "평온"], ["😢", "울적함"], ["🔥", "신남"], ["🌙", "밤"], ["☕", "여유"]
  ];
  function diaryMoodEmoji(m) {
    if (!m) return "";
    if (DIARY_MOODS.some(x => x[0] === m)) return m;
    if (m === "smile") return "😊";
    if (m === "cry") return "😢";
    if (m === "surprise") return "😮";
    return String(m).slice(0, 2);
  }

  /* =====================================================================
     HEADER / THEME / COVER
     ===================================================================== */
  function applyTheme() {
    const th = S.room98.theme === "dawn" ? "dawn" : "dusk";
    document.body.dataset.theme = th;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", th === "dawn" ? "#0d1322" : "#111322");
  }
  function renderCover() {
    const img = $("coverImg"); if (!img) return;
    const want = roomBgImg || ROOM_ART_DEFAULT;
    if (img.getAttribute("src") !== want) img.src = want;
  }
  function renderHeader() {
    const roomName = (S.room98 && S.room98.roomName) || "AzIT";
    const owner = cleanOwnerName(S.profile.name) || "한니발";
    document.title = roomName;
    if ($("topRoomName")) $("topRoomName").textContent = roomName;
    if ($("ownerName")) $("ownerName").textContent = owner;
    if ($("roomBio")) $("roomBio").textContent = S.profile.intro || "";
    if ($("visitToday")) $("visitToday").textContent = S.visits.today;
    const pa = $("profileAvatar"); if (pa) pa.innerHTML = ownerAvatarHTML();
    const ca = $("composerAvatar"); if (ca) ca.innerHTML = ownerAvatarHTML();
    applyTheme();
    renderCover();
  }

  /* =====================================================================
     FEED (v4.7: 홈 · 사진 · 일기 3탭 — 방명록은 UI에서 숨김, 저장 데이터는 보존)
     ===================================================================== */
  let currentFilter = "home";

  function buildFeed() {
    const owner = cleanOwnerName(S.profile.name) || "한니발";
    const items = [];
    let seq = 0;
    S.photos.forEach((ph) => {
      items.push({
        key: "photo:" + ph.id, kind: "photo", id: ph.id, ref: ph,
        author: owner, isOwner: true,
        ts: Number(ph.createdAt) || parseWhen(ph.date), dateText: ph.date || "", hasCreated: !!ph.createdAt,
        mood: ph.mood || "", title: photoTitle(ph), text: photoDesc(ph), seq: seq++
      });
    });
    S.diary.forEach((d) => {
      const a = cleanOwnerName(d.author) || owner;
      items.push({
        key: "diary:" + d.id, kind: "diary", id: d.id, ref: d,
        author: a, isOwner: a === owner,
        ts: Number(d.createdAt) || parseWhen(d.date), dateText: d.date || "", hasCreated: !!d.createdAt,
        mood: d.mood || "", title: d.title || "", text: d.body || "", seq: seq++
      });
    });
    items.sort((a, b) => (b.ts - a.ts) || (a.seq - b.seq));
    return items;
  }
  function itemMatchesFilter(it, filter) {
    if (filter === "photo" || filter === "diary") return it.kind === filter;
    return true;
  }
  function postTagHTML(it) {
    const label = it.kind === "photo" ? "사진" : "일기";
    const em = diaryMoodEmoji(it.mood);
    return `<span class="post-tag">${label}${em ? " · " + em : ""}</span>`;
  }

  /* ---------- 홈(대문) 요약 카드 ---------- */
  function dotDate(s) { return String(s || "").replace(/-/g, "."); }
  function latestOf(arr) {
    return arr.slice().sort((a, b) => ((Number(b.createdAt) || parseWhen(b.date)) - (Number(a.createdAt) || parseWhen(a.date))) || 0)[0] || null;
  }
  function renderHomeCards() {
    const wrap = $("homeView"); if (!wrap) return;
    const lp = latestOf(S.photos || []);
    const ld = latestOf(S.diary || []);
    const photoCount = (S.photos || []).length;
    const diaryCount = (S.diary || []).length;

    let pThumb, pTitle, pSub;
    if (lp) {
      pThumb = `<span class="sc-thumb sc-thumb-photo"><img src="${esc(lp.data)}" alt="${esc(photoTitle(lp))}" draggable="false"></span>`;
      pTitle = esc(photoTitle(lp));
      const ds = photoDesc(lp).replace(/\s+/g, " ").trim();
      pSub = `${esc(dotDate(lp.date))}${ds ? " · " + esc(ds) : ""}`;
    } else {
      pThumb = `<span class="sc-thumb sc-thumb-empty" aria-hidden="true">📷</span>`;
      pTitle = "아직 사진이 없어요";
      pSub = "눌러서 첫 사진을 올려 보세요";
    }

    let dThumb, dTitle, dSub;
    if (ld) {
      const em = diaryMoodEmoji(ld.mood) || "📝";
      dThumb = `<span class="sc-thumb sc-thumb-diary" aria-hidden="true">${esc(em)}</span>`;
      dTitle = esc(ld.title || String(ld.body || "").split("\n")[0].slice(0, 26) || "오늘의 일기");
      const body = String(ld.body || "").replace(/\s+/g, " ").trim();
      dSub = `${esc(dotDate(ld.date))}${body ? " · " + esc(body) : ""}`;
    } else {
      dThumb = `<span class="sc-thumb sc-thumb-empty" aria-hidden="true">📝</span>`;
      dTitle = "아직 일기가 없어요";
      dSub = "눌러서 첫 일기를 써 보세요";
    }

    wrap.innerHTML = `
      <button type="button" class="summary-card sc-photo" id="homePhotoCard" data-goto="photo" aria-label="사진 탭 열기, 사진 ${photoCount}장">
        ${pThumb}
        <span class="sc-body">
          <span class="sc-label"><span class="sc-emoji" aria-hidden="true">📷</span>사진 <b class="sc-count">${photoCount}장</b></span>
          <span class="sc-main">${pTitle}</span>
          <span class="sc-sub">${pSub}</span>
        </span>
        <span class="sc-arrow" aria-hidden="true">›</span>
      </button>
      <button type="button" class="summary-card sc-diary" id="homeDiaryCard" data-goto="diary" aria-label="일기 탭 열기, 일기 ${diaryCount}개">
        ${dThumb}
        <span class="sc-body">
          <span class="sc-label"><span class="sc-emoji" aria-hidden="true">📝</span>일기 <b class="sc-count">${diaryCount}개</b></span>
          <span class="sc-main">${dTitle}</span>
          <span class="sc-sub">${dSub}</span>
        </span>
        <span class="sc-arrow" aria-hidden="true">›</span>
      </button>`;
    $$(".summary-card", wrap).forEach(c => { c.onclick = () => setFilter(c.dataset.goto); });
  }
  function renderPostHTML(it) {
    const ph = it.kind === "photo" ? it.ref : null;
    const liked = !!(S.likes && S.likes[it.key]);
    const mu = ph ? photoMusic(ph) : null;
    const t = formatWhen(it);
    return `<article class="post" data-key="${esc(it.key)}">
      <div class="post-avatar" aria-hidden="true">${avatarHTML(it.author, it.isOwner)}</div>
      <div class="post-main">
        <div class="post-head">
          <span class="post-author">${esc(it.author)}</span>
          ${t ? `<span class="post-time">${esc(t)}</span>` : ""}
          ${postTagHTML(it)}
        </div>
        ${it.title ? `<div class="post-title">${esc(it.title)}</div>` : ""}
        ${it.text ? `<div class="post-text">${esc(it.text)}</div>` : ""}
        ${ph ? `<button type="button" class="post-photo" data-open="${esc(ph.id)}" aria-label="${esc(photoTitle(ph))} 크게 보기">${photoStageHTML(ph)}</button>` : ""}
        ${mu ? `<button type="button" class="music-chip" data-pmid="${esc(ph.id)}" data-play="${esc(ph.id)}">▶ <span class="mc-title">♪ ${esc(mu.title)}</span><span data-pm-state></span></button>` : ""}
        <div class="post-actions">
          <button type="button" class="act-btn act-like${liked ? " on" : ""}" data-like="${esc(it.key)}" aria-pressed="${liked ? "true" : "false"}"><span class="heart">♥</span><span>좋아요</span></button>
          <span class="act-spacer"></span>
          <button type="button" class="act-btn act-edit" data-edit="${esc(it.key)}">수정</button>
          <button type="button" class="act-btn act-del" data-del="${esc(it.key)}">삭제</button>
        </div>
      </div>
    </article>`;
  }
  function renderFeed() {
    renderHomeCards();
    const list = $("feedList"); if (!list) return;
    const home = $("homeView"), listView = $("listView");
    const isHome = currentFilter === "home";
    if (home) home.classList.toggle("hidden", !isHome);
    if (listView) listView.classList.toggle("hidden", isHome);
    if (isHome) { updatePhotoMusicBars(); return; }
    const isPhoto = currentFilter === "photo";
    const lbl = $("tabActionLabel");
    if (lbl) lbl.textContent = isPhoto ? "사진 올리기" : "일기 쓰기";
    const actBtn = $("tabActionBtn");
    if (actBtn) { actBtn.dataset.action = isPhoto ? "photo" : "diary"; actBtn.setAttribute("aria-label", isPhoto ? "사진 올리기 (사진 탭)" : "일기 쓰기 (일기 탭)"); }
    const all = buildFeed();
    const items = all.filter(it => itemMatchesFilter(it, currentFilter));
    if (!items.length) {
      const nm = isPhoto ? "사진" : "일기";
      const act = isPhoto ? "+ 사진 올리기" : "+ 일기 쓰기";
      list.innerHTML = `<div class="feed-empty">아직 ${nm} 게시물이 없어요.<br>위 '${act}'를 눌러 첫 ${nm}을 남겨 보세요!</div>`;
    } else {
      list.innerHTML = items.map(renderPostHTML).join("");
      $$(".post", list).forEach((el) => {
        const key = el.dataset.key;
        const it = items.find(x => x.key === key);
        if (!it) return;
        const likeBtn = el.querySelector("[data-like]");
        if (likeBtn) likeBtn.onclick = () => {
          if (!S.likes) S.likes = {};
          if (S.likes[key]) delete S.likes[key]; else S.likes[key] = true;
          persist();
          const on = !!S.likes[key];
          likeBtn.classList.toggle("on", on);
          likeBtn.setAttribute("aria-pressed", on ? "true" : "false");
        };
        const openBtn = el.querySelector("[data-open]");
        if (openBtn) openBtn.onclick = () => openPhotoModal(it.id);
        const playBtn = el.querySelector("[data-play]");
        if (playBtn) playBtn.onclick = (e) => { e.stopPropagation(); if (it.ref) togglePhotoMusic(it.ref); };
        const editBtn = el.querySelector("[data-edit]");
        if (editBtn) editBtn.onclick = () => openEditFor(it);
        const delBtn = el.querySelector("[data-del]");
        if (delBtn) delBtn.onclick = () => deleteFeedItem(it);
      });
    }
    updatePhotoMusicBars();
  }
  function setFilter(f) {
    const next = (f === "photo" || f === "diary") ? f : "home";
    const changed = next !== currentFilter;
    currentFilter = next;
    $$("#filterPills .filter-pill").forEach(b => {
      const on = b.dataset.filter === currentFilter;
      b.classList.toggle("active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
      b.setAttribute("aria-selected", on ? "true" : "false");
    });
    renderFeed();
    const sc = $("feedScroll"), bar = $("filterPills");
    if (sc && changed) {
      const top = currentFilter === "home" ? 0 : Math.max(0, bar ? bar.offsetTop : 0);
      try { sc.scrollTo({ top, behavior: "smooth" }); } catch { sc.scrollTop = top; }
    }
  }
  function spliceById(arr, id) {
    const i = arr.findIndex(x => x.id === id);
    if (i >= 0) arr.splice(i, 1);
    return i >= 0;
  }
  async function deleteFeedItem(it) {
    const ok = await confirmAsk("이 게시물을 삭제할까요?", { title: "삭제 확인", okText: "삭제", danger: true });
    if (!ok) return;
    if (it.kind === "photo") {
      spliceById(S.photos, it.id);
      if (typeof photoBgm !== "undefined" && photoBgm && photoBgm.photoId === it.id) exitPhotoBgm(false);
      if (photoModal.id === it.id) closePhotoModal();
    } else if (it.kind === "diary") spliceById(S.diary, it.id);
    else if (it.kind === "guest") spliceById(S.guestbook, it.id);
    else if (it.kind === "say") spliceById(S.friendSay, it.id);
    persist();
    renderFeed();
    if ($("photoModal").classList.contains("open") && it.kind === "photo") closePhotoModal();
    showToast("삭제했어요.");
  }

  /* ---------- edit modal (diary / guestbook / notes) ---------- */
  function closeEditModal() { const m = $("editModal"); if (m) m.classList.remove("open"); }
  function openEditFor(it) {
    if (it.kind === "photo") { openPhotoModal(it.id); startPhotoEdit(it.id); return; }
    let title = "수정", html = "", save = null;
    if (it.kind === "diary") {
      title = "일기 수정";
      html = `<label class="edit-label" for="editTitle">제목</label>
        <input id="editTitle" class="field" maxlength="60" value="${esc(it.ref.title || "")}" autocomplete="off">
        <label class="edit-label" for="editText">내용</label>
        <textarea id="editText" class="textarea" maxlength="1200">${esc(it.ref.body || "")}</textarea>`;
      save = () => {
        const tt = $("editTitle").value.trim(), tx = $("editText").value.trim();
        if (!tt && !tx) { showToast("내용을 적어 주세요."); return false; }
        it.ref.title = tt || tx.split("\n")[0].slice(0, 30) || "오늘의 일기";
        it.ref.body = tx || tt;
        showToast("일기를 수정했어요.");
        return true;
      };
    } else if (it.kind === "guest") {
      title = "방명록 수정";
      html = `<label class="edit-label" for="editText">내용</label>
        <textarea id="editText" class="textarea" maxlength="400">${esc(it.ref.content || "")}</textarea>`;
      save = () => {
        const tx = $("editText").value.trim();
        if (!tx) { showToast("내용을 적어 주세요."); return false; }
        it.ref.content = maskContact(tx).text;
        showToast("방명록을 수정했어요.");
        return true;
      };
    } else {
      title = "남긴 말 수정";
      html = `<label class="edit-label" for="editTitle">한마디</label>
        <input id="editTitle" class="field" maxlength="120" value="${esc(it.ref.text || "")}" autocomplete="off">`;
      save = () => {
        const tx = $("editTitle").value.trim();
        if (!tx) { showToast("한마디를 적어 주세요."); return false; }
        it.ref.text = maskContact(tx).text;
        showToast("수정했어요.");
        return true;
      };
    }
    $("editModalTitle").textContent = title;
    $("editModalBody").innerHTML = html + `<div class="edit-actions">
        <button type="button" class="btn btn-ghost btn-sm" id="editCancel">취소</button>
        <button type="button" class="btn btn-amber btn-sm" id="editSave">저장</button>
      </div>`;
    $("editModal").classList.add("open");
    $("editCancel").onclick = closeEditModal;
    $("editSave").onclick = () => {
      if (save()) { persist(); closeEditModal(); renderFeed(); }
    };
    const first = $("editTitle") || $("editText");
    if (first) setTimeout(() => { try { first.focus(); } catch {} }, 60);
  }
  if ($("editModalClose")) $("editModalClose").onclick = closeEditModal;
  if ($("editModal")) $("editModal").addEventListener("click", (e) => { if (e.target === $("editModal")) closeEditModal(); });

  /* contact masking for guestbook entries */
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

  /* =====================================================================
     COMPOSER (dead-simple inline posting)
     ===================================================================== */
  let cpType = "diary";
  let cpMood = "";
  let cpDraft = null, cpStickers = [], cpEditor = null;
  let cpMusicDraft = null, cpMusicTimer = null;

  function renderComposerMoods() {
    const wrap = $("cpMoods"); if (!wrap) return;
    wrap.innerHTML = DIARY_MOODS.map(([e, l]) => `<button type="button" class="mood-opt${e === cpMood ? " on" : ""}" data-mood="${e}" title="${esc(l)}" aria-label="${esc(l)}">${e}</button>`).join("");
    $$(".mood-opt", wrap).forEach(b => b.onclick = () => {
      cpMood = (cpMood === b.dataset.mood) ? "" : b.dataset.mood;
      renderComposerMoods();
    });
  }
  function updateComposerPlaceholder() {
    const ta = $("cpText"), ti = $("cpTitle");
    if (ta) ta.placeholder = cpType === "photo" ? "사진에 대한 이야기를 적어 보세요 (선택)" : "오늘 있었던 일을 적어 보세요...";
    if (ti) ti.placeholder = cpType === "photo" ? "사진 제목 (선택)" : "제목 (선택)";
  }
  function setComposerType(t, opts) {
    cpType = (t === "photo") ? "photo" : "diary";
    $$(".cp-type").forEach(b => b.classList.toggle("active", b.dataset.ptype === cpType));
    const box = $("cpPhotoBox");
    if (box) box.classList.toggle("hidden", cpType !== "photo");
    updateComposerPlaceholder();
    const phInput = $("cpPhotoFile");
    if (cpType === "photo" && !cpDraft && phInput && !(opts && opts.silent)) {
      try { phInput.click(); } catch {}
    }
  }
  function openComposer(opts) {
    const panel = $("composerPanel"), trig = $("composerTrigger");
    if (!panel) return;
    panel.classList.remove("hidden");
    if (trig) trig.setAttribute("aria-expanded", "true");
    if (!(opts && opts.noFocus)) setTimeout(() => { try { $("cpText").focus(); } catch {} }, 40);
  }
  /* v4.7: 사진 탭의 '+ 사진 올리기' / 일기 탭의 '+ 일기 쓰기' → 작성기 열고 모드까지 맞춰 줌 */
  function openComposerFor(type) {
    const want = type === "photo" ? "photo" : "diary";
    openComposer({ noFocus: want === "photo" });
    if (want === "photo") setComposerType("photo");
    else setComposerType("diary", { silent: true });
    const c = $("composer"), sc = $("feedScroll");
    if (c && sc) {
      const top = Math.max(0, c.offsetTop - 6);
      try { sc.scrollTo({ top, behavior: "smooth" }); } catch { sc.scrollTop = top; }
    }
    if (want === "diary") setTimeout(() => { try { $("cpText").focus(); } catch {} }, 320);
  }
  function closeComposer(resetAll) {
    const panel = $("composerPanel"), trig = $("composerTrigger");
    if (panel) panel.classList.add("hidden");
    if (trig) trig.setAttribute("aria-expanded", "false");
    if (resetAll) resetComposer();
  }
  function resetComposer() {
    cpDraft = null; cpStickers = []; cpEditor = null; cpMusicDraft = null; cpType = "diary"; cpMood = "";
    clearTimeout(cpMusicTimer);
    if ($("cpTitle")) $("cpTitle").value = "";
    if ($("cpText")) $("cpText").value = "";
    if ($("cpMusicUrl")) $("cpMusicUrl").value = "";
    if ($("cpMusicStatus")) $("cpMusicStatus").textContent = "";
    if ($("cpPhotoName")) $("cpPhotoName").textContent = "선택된 사진 없음";
    const host = $("cpPhotoEditor"); if (host) { host.style.display = "none"; host.innerHTML = ""; }
    if ($("cpPalette")) $("cpPalette").style.display = "none";
    if ($("cpTools")) $("cpTools").style.display = "none";
    setComposerType("diary", { silent: true });
    renderComposerMoods();
  }
  function initComposer() {
    renderComposerMoods();
    updateComposerPlaceholder();
    const trig = $("composerTrigger");
    if (trig) trig.onclick = () => {
      const panel = $("composerPanel");
      if (panel && panel.classList.contains("hidden")) openComposer();
      else closeComposer(false);
    };
    if ($("cpCancel")) $("cpCancel").onclick = () => closeComposer(true);
    $$(".cp-type").forEach(b => b.onclick = () => setComposerType(b.dataset.ptype));
    if ($("cpPhotoFile")) $("cpPhotoFile").onchange = (e) => {
      const f = e.target.files && e.target.files[0]; e.target.value = "";
      if (!f) return;
      if ($("cpPhotoName")) $("cpPhotoName").textContent = f.name || "사진 선택됨";
      resizeImageFile(f, 600, (dataUrl, w, h) => {
        cpDraft = { dataUrl, w, h }; cpStickers = [];
        const host = $("cpPhotoEditor");
        if (!host) return;
        host.style.display = "";
        if ($("cpPalette")) $("cpPalette").style.display = "";
        if ($("cpTools")) $("cpTools").style.display = "";
        cpEditor = mountStickerEditor({ host, palette: $("cpPalette"), tools: $("cpTools"), dataUrl, w, h, stickers: cpStickers, onChange: () => {} });
        setComposerType("photo", { silent: true });
      }, { quality: 0.82 });
    };
    if ($("cpMusicUrl")) $("cpMusicUrl").addEventListener("input", () => {
      clearTimeout(cpMusicTimer);
      const raw = $("cpMusicUrl").value.trim(), st = $("cpMusicStatus");
      if (!raw) { cpMusicDraft = null; st.textContent = ""; return; }
      const vid = parseYoutubeId(raw);
      if (!vid) { cpMusicDraft = null; st.textContent = "유튜브 주소를 확인해 주세요. (youtu.be/... 또는 watch?v=...)"; return; }
      if (cpMusicDraft && cpMusicDraft.youtubeId === vid) return;
      st.textContent = "♪ 곡 제목을 확인하는 중...";
      cpMusicTimer = setTimeout(async () => {
        const title = await fetchYoutubeTitle(vid);
        if (!$("cpMusicUrl") || $("cpMusicUrl").value.trim() !== raw) return;
        cpMusicDraft = { youtubeId: vid, url: raw, title: title || ("YouTube 음악 (" + vid + ")") };
        if ($("cpMusicStatus")) $("cpMusicStatus").textContent = "♪ " + cpMusicDraft.title;
      }, 450);
    });
    if ($("cpSubmit")) $("cpSubmit").onclick = submitComposer;
  }

  async function submitComposer() {
    const btn = $("cpSubmit"); if (btn && btn.disabled) return;
    const owner = cleanOwnerName(S.profile.name) || "한니발";
    const title = ($("cpTitle") ? $("cpTitle").value.trim() : "");
    const text = ($("cpText") ? $("cpText").value.trim() : "");
    const mood = cpMood || "";

    if (cpType === "photo") {
      if (!cpDraft) { showToast("사진을 먼저 골라 주세요."); setComposerType("photo"); return; }
      const rawUrl = ($("cpMusicUrl") ? $("cpMusicUrl").value.trim() : "");
      if (rawUrl && !parseYoutubeId(rawUrl)) { showToast("유튜브 링크를 확인해 주세요."); return; }
      if (btn) { btn.disabled = true; btn.textContent = "올리는 중..."; }
      try {
        let music = null;
        if (rawUrl) {
          const vid = parseYoutubeId(rawUrl);
          let mt = (cpMusicDraft && cpMusicDraft.youtubeId === vid) ? cpMusicDraft.title : "";
          if (!mt) mt = (await fetchYoutubeTitle(vid)) || ("YouTube 음악 (" + vid + ")");
          music = { youtubeId: vid, url: rawUrl, title: mt };
        }
        const finalTitle = title || "내가 올린 사진";
        S.photos.unshift({
          id: uid(), data: cpDraft.dataUrl, w: cpDraft.w, h: cpDraft.h,
          title: finalTitle, caption: finalTitle, desc: text,
          stickers: cpStickers.map(st => Object.assign({}, st)),
          music, mood, date: todayStr(), createdAt: Date.now()
        });
        persist();
        showToast("사진을 올렸어요!");
        afterPost("photo");
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = "올리기"; }
      }
      return;
    }

    if (cpType === "diary") {
      if (!title && !text) { showToast("내용을 적어 주세요."); return; }
      const finalTitle = title || text.split("\n")[0].trim().slice(0, 30) || "오늘의 일기";
      S.diary.unshift({
        id: uid(), date: todayStr(), createdAt: Date.now(), title: finalTitle, body: text || title,
        pw: "", author: owner, type: "pickle", mood
      });
      persist();
      showToast("일기를 남겼어요!");
      afterPost("diary");
      return;
    }
  }
  /* v4.7: 올린 글이 그 탭(사진/일기)에 바로 보이게 이동 */
  function afterPost(kind) {
    closeComposer(true);
    setFilter(kind === "photo" ? "photo" : "diary");
    requireScrollToTopOfFeed();
  }
  function requireScrollToTopOfFeed() {
    const sc = $("feedScroll"); if (!sc) return;
    const bar = $("filterPills");
    const top = bar ? Math.max(0, bar.offsetTop) : 0;
    try { sc.scrollTo({ top, behavior: "smooth" }); } catch { sc.scrollTop = top; }
  }

  /* =====================================================================
     PHOTO LIGHTBOX MODAL
     ===================================================================== */
  let photoModal = { id: null, mode: "view" };
  let editStickers = [], editEditor = null, editMusicDraft = null, editMusicTimer = null;

  function openPhotoModal(id, opts) {
    const ph = S.photos.find(x => x.id === id); if (!ph) return;
    photoModal = { id, mode: "view" };
    $("photoModal").classList.add("open");
    renderPhotoModal();
    if (opts && opts.autoplay && photoMusic(ph)) playPhotoBgm(ph);
  }
  function closePhotoModal() {
    const m = $("photoModal"); if (m) m.classList.remove("open");
    photoModal = { id: null, mode: "view" };
    updatePhotoMusicBars();
  }
  function renderPhotoModal() {
    const body = $("photoModalBody"); if (!body) return;
    const ph = S.photos.find(x => x.id === photoModal.id);
    if (!ph) { closePhotoModal(); return; }
    if (photoModal.mode === "edit") { renderPhotoModalEdit(body, ph); return; }
    $("photoModalTitle").textContent = "사진 보기";
    const mu = photoMusic(ph), d = photoDesc(ph);
    body.innerHTML = `
      <div class="modal-photo-meta"><span class="modal-photo-title">${esc(photoTitle(ph))}</span><span class="tiny">${esc(ph.date || "")}</span></div>
      <div class="photo-stage-wrap">${photoStageHTML(ph)}</div>
      ${d ? `<p class="post-text" style="margin-top:10px;">${esc(d)}</p>` : ""}
      ${mu ? `<div class="modal-music-bar" data-pmid="${esc(ph.id)}">
        <span style="flex:0 0 auto;">🎵</span>
        <span class="mm-title">${esc(mu.title)}</span>
        <span class="mm-state" data-pm-state></span>
        <button type="button" class="btn btn-ghost btn-xs" data-pm-btn>▶ 음악 듣기</button>
      </div>` : ""}
      <div class="btn-row" style="justify-content:flex-end;margin-top:12px;">
        <button type="button" class="btn btn-ghost btn-sm" id="photoEditBtn">✎ 수정</button>
        <button type="button" class="btn btn-danger btn-sm" id="photoDeleteBtn">삭제</button>
      </div>`;
    $("photoEditBtn").onclick = () => startPhotoEdit(ph.id);
    $("photoDeleteBtn").onclick = () => deletePhoto(ph.id);
    const pmb = body.querySelector("[data-pm-btn]");
    if (pmb) pmb.onclick = () => togglePhotoMusic(ph);
    updatePhotoMusicBars();
  }
  function startPhotoEdit(id) {
    const ph = S.photos.find(x => x.id === id); if (!ph) return;
    photoModal.mode = "edit";
    editStickers = photoStickers(ph).map(st => Object.assign({}, st));
    editMusicDraft = photoMusic(ph) ? Object.assign({}, photoMusic(ph)) : null;
    renderPhotoModal();
  }
  function renderPhotoModalEdit(body, ph) {
    $("photoModalTitle").textContent = "사진 수정";
    body.innerHTML = `
      <div class="photo-stage-wrap" id="editStageHost"></div>
      <div class="sticker-palette" id="editPalette"></div>
      <div class="sticker-tools" id="editTools"></div>
      <label class="edit-label" for="editPhotoTitle">제목</label>
      <input id="editPhotoTitle" class="field" maxlength="40" value="${esc(photoTitle(ph))}">
      <label class="edit-label" for="editPhotoDesc">설명</label>
      <textarea id="editPhotoDesc" class="textarea" maxlength="800" placeholder="사진에 대한 설명을 적어 보세요.">${esc(photoDesc(ph))}</textarea>
      <label class="edit-label" for="editPhotoMusic">🎵 음악</label>
      <input id="editPhotoMusic" class="field" type="text" inputmode="url" maxlength="200" value="${esc(photoMusic(ph) ? (photoMusic(ph).url || ("https://youtu.be/" + photoMusic(ph).youtubeId)) : "")}" placeholder="유튜브 링크를 붙여넣어요" autocomplete="off">
      <div class="cp-music-status" id="editPhotoMusicStatus"></div>
      <div class="edit-actions">
        <button type="button" class="btn btn-ghost btn-sm" id="editPhotoCancel">취소</button>
        <button type="button" class="btn btn-amber btn-sm" id="editPhotoSave">저장</button>
      </div>`;
    editEditor = mountStickerEditor({ host: $("editStageHost"), palette: $("editPalette"), tools: $("editTools"), dataUrl: ph.data, w: ph.w, h: ph.h, stickers: editStickers, onChange: () => {} });
    if ($("editPhotoMusicStatus")) $("editPhotoMusicStatus").textContent = editMusicDraft ? "♪ " + editMusicDraft.title : "";
    $("editPhotoMusic").addEventListener("input", () => {
      clearTimeout(editMusicTimer);
      const raw = $("editPhotoMusic").value.trim(), st = $("editPhotoMusicStatus");
      if (!raw) { editMusicDraft = null; st.textContent = ""; return; }
      const vid = parseYoutubeId(raw);
      if (!vid) { editMusicDraft = null; st.textContent = "유튜브 주소를 확인해 주세요. (youtu.be/... 또는 watch?v=...)"; return; }
      if (editMusicDraft && editMusicDraft.youtubeId === vid) return;
      st.textContent = "♪ 곡 제목을 확인하는 중...";
      editMusicTimer = setTimeout(async () => {
        const title = await fetchYoutubeTitle(vid);
        if (!$("editPhotoMusic") || $("editPhotoMusic").value.trim() !== raw) return;
        editMusicDraft = { youtubeId: vid, url: raw, title: title || ("YouTube 음악 (" + vid + ")") };
        if ($("editPhotoMusicStatus")) $("editPhotoMusicStatus").textContent = "♪ " + editMusicDraft.title;
      }, 450);
    });
    $("editPhotoCancel").onclick = () => { photoModal.mode = "view"; renderPhotoModal(); };
    $("editPhotoSave").onclick = async () => {
      const raw = $("editPhotoMusic").value.trim();
      if (raw && !parseYoutubeId(raw)) { showToast("유튜브 링크를 확인해 주세요."); return; }
      const btn = $("editPhotoSave"); if (btn.disabled) return;
      btn.disabled = true;
      let music = null;
      if (raw) {
        const vid = parseYoutubeId(raw);
        let mt = (editMusicDraft && editMusicDraft.youtubeId === vid) ? editMusicDraft.title : "";
        if (!mt) mt = (await fetchYoutubeTitle(vid)) || ("YouTube 음악 (" + vid + ")");
        music = { youtubeId: vid, url: raw, title: mt };
      }
      ph.title = $("editPhotoTitle").value.trim() || "내가 올린 사진";
      ph.caption = ph.title;
      ph.desc = $("editPhotoDesc").value.trim();
      ph.stickers = editStickers.map(st => Object.assign({}, st));
      ph.music = music;
      persist();
      photoModal.mode = "view";
      renderPhotoModal();
      renderFeed();
      showToast("사진을 수정했어요!");
    };
  }
  async function deletePhoto(id) {
    const ph = S.photos.find(x => x.id === id); if (!ph) return;
    await deleteFeedItem({ key: "photo:" + id, kind: "photo", id, ref: ph });
  }
  if ($("photoModal")) $("photoModal").addEventListener("click", (e) => { if (e.target === $("photoModal")) closePhotoModal(); });
  if ($("photoModalClose")) $("photoModalClose").onclick = closePhotoModal;

  /* =====================================================================
     SETTINGS DRAWER
     ===================================================================== */
  function openSettings() {
    loadAllFontStylesheets();
    renderSettings();
    const m = $("settingsModal"); if (m) m.classList.add("open");
  }
  function closeSettings() { const m = $("settingsModal"); if (m) m.classList.remove("open"); }
  function setTheme(th) {
    S.room98.theme = th === "dawn" ? "dawn" : "dusk";
    persist();
    applyTheme();
    renderSettings();
  }
  function renderSettings() {
    const body = $("settingsBody"); if (!body) return;
    const owner = cleanOwnerName(S.profile.name) || "한니발";
    const theme = S.room98.theme === "dawn" ? "dawn" : "dusk";
    const total = S.photos.length + S.diary.length;
    body.innerHTML = `
      <div class="set-label">프로필</div>
      <div class="set-card">
        <div class="setting-preview-row">
          <div class="profile-photo" id="setAvatarPreview">${ownerAvatarHTML()}</div>
          <div class="setting-preview-col">
            <div class="set-preview-name">${esc(owner)}</div>
            <div class="tiny" style="margin-top:2px;">${esc(S.profile.intro || "")}</div>
          </div>
        </div>
        <div class="form-row"><label for="setRoomName">방 이름</label><input id="setRoomName" class="field" maxlength="30" value="${esc(S.room98.roomName || "AzIT")}" placeholder="AzIT" autocomplete="off"></div>
        <div class="form-row"><label for="setOwnerName">주인 이름</label><input id="setOwnerName" class="field" maxlength="20" value="${esc(owner)}" placeholder="한니발" autocomplete="off"></div>
        <label class="edit-label" for="setBio" style="margin-left:0;">한 줄 소개</label>
        <textarea id="setBio" class="textarea set-textarea" maxlength="140" placeholder="한 줄 소개를 적어 보세요.">${esc(S.profile.intro || "")}</textarea>
        <div class="btn-row" style="margin-top:8px;">
          <button type="button" class="btn btn-amber btn-sm" id="setSaveBtn">저장</button>
          <label class="btn btn-ghost btn-sm file-label" for="setAvatarFile">📷 프로필 사진</label>
          <input type="file" id="setAvatarFile" accept="image/*" class="file-hidden" aria-label="프로필 사진 고르기">
          ${S.profile.avatarMode === "photo" && S.profile.photoData ? `<button type="button" class="btn btn-ghost btn-sm" id="setAvatarReset">기본 캐릭터</button>` : ""}
        </div>
      </div>

      <div class="set-label">커버 배너</div>
      <div class="set-card">
        <div class="set-cover-thumb"><img src="${esc(roomBgImg || ROOM_ART_DEFAULT)}" alt="커버 미리보기"></div>
        <div class="tiny" style="margin-bottom:8px;">${roomBgImg ? "내가 올린 사진을 커버로 쓰는 중이에요." : "기본 노을빛 방 그림을 커버로 쓰는 중이에요."}</div>
        <div class="btn-row">
          <label class="btn btn-ghost btn-sm file-label" for="setCoverFile">📷 커버 사진 바꾸기</label>
          <input type="file" id="setCoverFile" accept="image/*" class="file-hidden" aria-label="커버 사진 고르기">
          ${roomBgImg ? `<button type="button" class="btn btn-ghost btn-sm" id="setCoverReset">기본 방으로</button>` : ""}
        </div>
      </div>

      <div class="set-label">화면 분위기</div>
      <div class="set-card">
        <div class="theme-opts">
          <button type="button" class="theme-opt${theme === "dusk" ? " active" : ""}" data-theme="dusk"><b><span class="theme-dot" style="background:#f4b961"></span>노을 다크</b><span>따뜻한 호박빛 · 깊은 남색</span></button>
          <button type="button" class="theme-opt${theme === "dawn" ? " active" : ""}" data-theme="dawn"><b><span class="theme-dot" style="background:#9dc2ff"></span>새벽 블루</b><span>차분한 새벽빛 · 푸른 남색</span></button>
        </div>
      </div>

      <div class="set-label">글꼴</div>
      <div class="set-card font-card">
        <div class="tiny font-note">상업적 이용이 자유로운 무료 글꼴(SIL OFL) 10종이에요. 눌러서 바로 바꿔 보세요 — 지금 글꼴: <b id="fontNowName" style="color:var(--amber-2);">${esc(fontByKey(activeFontKey).name)}</b></div>
        <div class="font-opts" role="radiogroup" aria-label="AzIT 글꼴 선택">
          ${AZ_FONTS.map(f => `
          <button type="button" class="font-opt${f.key === activeFontKey ? " active" : ""}" data-font-key="${f.key}" role="radio" aria-checked="${f.key === activeFontKey ? "true" : "false"}" aria-label="${esc(f.name)} 글꼴" style="font-family:${f.family};--fc-k:${f.k};">
            <span class="font-opt-text">
              <span class="font-opt-name">${esc(f.name)}${f.tag ? `<i class="font-opt-tag">${esc(f.tag)}</i>` : ""}</span>
              <span class="font-opt-sample">${esc(FONT_SAMPLE)}</span>
            </span>
            <span class="font-opt-check" aria-hidden="true">✓</span>
          </button>`).join("")}
        </div>
      </div>

      <div class="set-label">방문 · 기록</div>
      <div class="set-card">
        <div class="stat-grid">
          <div class="stat-cell"><span>오늘 방문</span><b>${S.visits.today}</b></div>
          <div class="stat-cell"><span>누적 방문</span><b>${(S.visits.total || 0).toLocaleString()}</b></div>
          <div class="stat-cell"><span>저장된 추억</span><b>${total}</b></div>
        </div>
        <div class="tiny" style="margin-top:9px;line-height:1.6;">사진 ${S.photos.length}장 · 일기 ${S.diary.length}편<br>모든 내용은 이 브라우저에만 저장돼요.</div>
      </div>`;

    $("setSaveBtn").onclick = () => {
      S.room98.roomName = $("setRoomName").value.trim() || "AzIT";
      S.profile.name = cleanOwnerName($("setOwnerName").value) || "한니발";
      S.profile.intro = $("setBio").value.trim();
      persist();
      renderHeader();
      renderFeed();
      renderSettings();
      showToast("설정을 저장했어요!");
    };
    $("setAvatarFile").onchange = (e) => {
      const f = e.target.files && e.target.files[0]; e.target.value = "";
      if (f) applyAvatarPhoto(f);
    };
    if ($("setAvatarReset")) $("setAvatarReset").onclick = resetAvatarPhoto;
    $("setCoverFile").onchange = (e) => {
      const f = e.target.files && e.target.files[0]; e.target.value = "";
      if (!f) return;
      resizeImageFile(f, 900, (dataUrl) => {
        try { localStorage.setItem(ROOM_BG_IMG_LS, dataUrl); } catch { showToast("저장 공간이 가득 찼어요."); return; }
        roomBgImg = dataUrl; renderCover(); renderSettings();
        showToast("커버 사진을 바꿨어요!");
      }, { quality: 0.82 });
    };
    if ($("setCoverReset")) $("setCoverReset").onclick = () => {
      roomBgImg = ""; try { localStorage.removeItem(ROOM_BG_IMG_LS); } catch {}
      renderCover(); renderSettings();
      showToast("기본 방 그림으로 되돌렸어요!");
    };
    $$(".theme-opt", body).forEach(b => b.onclick = () => setTheme(b.dataset.theme));
    $$(".font-opt", body).forEach(b => b.onclick = () => setFont(b.dataset.fontKey, body));
  }
  function setFont(key, scope) {
    const f = fontByKey(key);
    applyFont(f.key, true);
    const root = scope || $("settingsBody");
    if (root) {
      $$(".font-opt", root).forEach(x => {
        const on = x.dataset.fontKey === f.key;
        x.classList.toggle("active", on);
        x.setAttribute("aria-checked", on ? "true" : "false");
      });
      const cur = $("fontNowName"); if (cur) cur.textContent = f.name;
    }
    showToast(f.name + " 글꼴로 바꿨어요!");
  }
  if ($("openSettings")) $("openSettings").onclick = openSettings;
  if ($("settingsClose")) $("settingsClose").onclick = closeSettings;
  if ($("settingsModal")) $("settingsModal").addEventListener("click", (e) => { if (e.target === $("settingsModal")) closeSettings(); });

  /* =====================================================================
     PROFILE AVATAR QUICK MENU (v4.3) — tap the profile circle to change it
     ===================================================================== */
  function isCustomAvatar() {
    return !!(S.profile && S.profile.avatarMode === "photo" && S.profile.photoData);
  }
  function applyAvatarPhoto(file) {
    if (!file) return;
    resizeImageSquare(file, 480, (dataUrl) => {
      S.profile.photoData = dataUrl; S.profile.avatarMode = "photo";
      persist(); renderHeader(); renderFeed();
      if ($("settingsModal") && $("settingsModal").classList.contains("open")) renderSettings();
      showToast("프로필 사진을 바꿨어요!");
    });
  }
  function resetAvatarPhoto() {
    S.profile.photoData = ""; S.profile.avatarMode = "minimi";
    persist(); renderHeader(); renderFeed();
    if ($("settingsModal") && $("settingsModal").classList.contains("open")) renderSettings();
    showToast("기본 캐릭터로 되돌렸어요!");
  }
  function positionAvatarSheet() {
    const sheet = $("avatarSheet"), card = $("avatarPopCard");
    const anchor = $("avatarMenuBtn") || $("profileAvatar");
    if (!sheet || !card || !anchor || !sheet.classList.contains("open")) return;
    const r = anchor.getBoundingClientRect();
    const vw = window.innerWidth || document.documentElement.clientWidth;
    const vh = window.innerHeight || document.documentElement.clientHeight;
    const w = Math.min(286, vw - 24);
    card.style.width = w + "px";
    const h = card.offsetHeight;
    const left = clamp(r.left, 12, Math.max(12, vw - w - 12));
    let top = r.bottom + 10;
    if (top + h > vh - 12) top = Math.max(12, r.top - h - 10);
    card.style.left = Math.round(left) + "px";
    card.style.top = Math.round(top) + "px";
  }
  function openAvatarSheet() {
    const sheet = $("avatarSheet"); if (!sheet) return;
    const nm = $("avatarPopName"); if (nm) nm.textContent = cleanOwnerName(S.profile.name) || "한니발";
    const rst = $("avatarResetBtn"); if (rst) rst.classList.toggle("hidden", !isCustomAvatar());
    sheet.classList.add("open");
    if ($("avatarMenuBtn")) $("avatarMenuBtn").setAttribute("aria-expanded", "true");
    positionAvatarSheet();
  }
  function closeAvatarSheet() {
    const sheet = $("avatarSheet"); if (!sheet) return;
    sheet.classList.remove("open");
    if ($("avatarMenuBtn")) $("avatarMenuBtn").setAttribute("aria-expanded", "false");
  }
  if ($("avatarMenuBtn")) $("avatarMenuBtn").onclick = openAvatarSheet;
  if ($("avatarSheet")) $("avatarSheet").addEventListener("click", (e) => { if (e.target === $("avatarSheet")) closeAvatarSheet(); });
  if ($("avatarCloseBtn")) $("avatarCloseBtn").onclick = closeAvatarSheet;
  if ($("avatarPickFile")) $("avatarPickFile").onchange = (e) => {
    const f = e.target.files && e.target.files[0]; e.target.value = "";
    closeAvatarSheet();
    if (f) applyAvatarPhoto(f);
  };
  if ($("avatarPickLabel")) $("avatarPickLabel").addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if ($("avatarPickFile")) $("avatarPickFile").click();
    }
  });
  if ($("avatarResetBtn")) $("avatarResetBtn").onclick = () => { closeAvatarSheet(); resetAvatarPhoto(); };
  if ($("avatarEditNameBtn")) $("avatarEditNameBtn").onclick = () => {
    closeAvatarSheet();
    openSettings();
    setTimeout(() => {
      const el = $("setOwnerName"); if (!el) return;
      try { el.scrollIntoView({ block: "center", behavior: "smooth" }); } catch { try { el.scrollIntoView(); } catch {} }
      try { el.focus({ preventScroll: true }); } catch { el.focus(); }
      try { el.select(); } catch {}
    }, 90);
  };
  window.addEventListener("resize", positionAvatarSheet);

  /* =====================================================================
     BGM — YouTube only (no synthetic music), iOS-honest armed state
     ===================================================================== */
  const BGM_LS_KEY = "saimaeul_bgm_v1";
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
  let bgmPlayingConfirmed = false, bgmMigrated = false;
  try {
    const saved = JSON.parse(localStorage.getItem(BGM_LS_KEY) || "null");
    if (saved && Array.isArray(saved.list) && saved.list.length) {
      const oldIdx = Math.max(0, Math.min(saved.list.length - 1, Number(saved.index) || 0));
      let mappedIdx = 0, kept = 0;
      const filtered = [];
      saved.list.forEach((t, i) => {
        if (isOrganBgmTrack(t)) { bgmMigrated = true; return; }
        if (i === oldIdx) mappedIdx = kept;
        filtered.push(Object.assign({}, t)); kept++;
      });
      if (filtered.length) { bgmList = filtered; bgmIndex = Math.max(0, Math.min(filtered.length - 1, mappedIdx)); }
      else bgmMigrated = true;
    }
  } catch { bgmList = []; }
  if (!bgmList.length) { bgmList = DEFAULT_BGM.map(t => Object.assign({}, t)); bgmIndex = 0; }
  function persistBgm() { try { localStorage.setItem(BGM_LS_KEY, JSON.stringify({ list: bgmList, index: bgmIndex })); } catch {} }
  if (bgmMigrated) persistBgm();

  let ytApiPromise = null, ytPlayer = null, ytReady = false, ytPendingPlay = false, ytFails = 0;
  const IS_IOS = /iP(hone|ad|od)/.test(navigator.userAgent || "") || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  let bgmAutoPending = false, bgmAutoplayCheckTimer = null;
  let bgmUserTouched = false, bgmMutedFallback = false, bgmTapHintOn = false, bgmMutedFallbackTried = false;
  let bgmStatusMsg = "";
  let bgmStatusTimer = null;
  const BGM_UNLOCK_HINT = "♪ 터치하면 재생";
  const BGM_UNLOCK_EVENTS = ["pointerdown", "touchstart", "touchend", "click", "keydown"];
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
  function ytIsMutedSafe() { try { return !!(ytPlayer && ytPlayer.isMuted && ytPlayer.isMuted()); } catch { return false; } }
  function ytPlayerStateSafe() { try { return (ytReady && ytPlayer && ytPlayer.getPlayerState) ? ytPlayer.getPlayerState() : -1; } catch { return -1; } }
  function ensureYtPlayer(initialVid) {
    if (ytPlayer && ytReady) return Promise.resolve();
    if (ytPlayer && !ytReady) {
      return new Promise((resolve) => {
        const t0 = Date.now();
        const iv = setInterval(() => { if (ytReady || !ytPlayer || Date.now() - t0 > 9000) { clearInterval(iv); resolve(); } }, 120);
      });
    }
    return loadYtApi().then(() => new Promise((resolve) => {
      if (!(window.YT && window.YT.Player)) { resolve(); return; }
      ytPlayer = new window.YT.Player("ytBgmHost", {
        height: "1", width: "1", videoId: initialVid || "",
        playerVars: { autoplay: 0, playsinline: 1, controls: 0, disablekb: 1, rel: 0, enablejsapi: 1, iv_load_policy: 3, fs: 0, origin: window.location.origin },
        events: {
          onReady: () => { ytReady = true; resolve(); try { handleYtReady(); } catch {} },
          onStateChange: (ev) => {
            try {
              if (ev.data === window.YT.PlayerState.PLAYING) {
                ytFails = 0;
                if (ytIsMutedSafe()) {
                  bgmPlayingConfirmed = false; bgmMutedFallback = true; bgmTapHintOn = true;
                  updateBgmNow(); setBgmStatus(BGM_UNLOCK_HINT); armBgmAutoplayUnlock();
                  return;
                }
                bgmMutedFallback = false; bgmPlayingConfirmed = true;
                setBgmStatus(""); confirmBgmAutoPlaying(); updateBgmNow();
              } else if (ev.data === window.YT.PlayerState.CUED || ev.data === window.YT.PlayerState.PAUSED || ev.data === window.YT.PlayerState.BUFFERING) {
                bgmPlayingConfirmed = false; updateBgmNow();
                if (IS_IOS && (ev.data === window.YT.PlayerState.CUED || ev.data === window.YT.PlayerState.PAUSED) && bgmAutoPending && (bgmState === "playing" || bgmState === "photo")) {
                  bgmTapHintOn = true; updateBgmNow();
                }
              }
              if (ev.data === window.YT.PlayerState.ENDED) {
                bgmPlayingConfirmed = false;
                if (bgmState === "playing") playNextTrack();
                else if (bgmState === "photo") { bgmState = "photo_paused"; updateBgmNow(); renderBgmList(); setBgmStatus("사진 배경음악이 끝났어요."); }
              }
            } catch {}
          },
          onAutoplayBlocked: () => {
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
  function setBgmStatus(msg) {
    bgmStatusMsg = msg || "";
    clearTimeout(bgmStatusTimer);
    updateBgmNow();
  }
  function flashBgmStatus(msg, ms) {
    setBgmStatus(msg);
    clearTimeout(bgmStatusTimer);
    bgmStatusTimer = setTimeout(() => { if (bgmStatusMsg === msg) setBgmStatus(""); }, ms || 2400);
  }
  function isYtPlayingNow() {
    try { return !!(ytReady && ytPlayer && ytPlayer.getPlayerState && ytPlayer.getPlayerState() === 1); } catch { return false; }
  }
  function bgmStateLabel() {
    const playing = bgmPlayingConfirmed && (bgmState === "playing" || bgmState === "photo");
    if (playing) return "재생중";
    if (bgmState === "paused" || bgmState === "photo_paused") return "일시정지";
    if (bgmState === "playing" || bgmState === "photo") return "♪ 터치하면 재생";
    return "정지됨";
  }
  function updateBgmNow() {
    const inPhoto = !!(photoBgm && (bgmState === "photo" || bgmState === "photo_paused"));
    const t = inPhoto ? { title: "사진 · " + photoBgm.title } : currentTrack();
    const titleTxt = t ? t.title : "";
    const titleEl = $("bgmTitle");
    if (titleEl) { const txt = "♪ " + titleTxt; if (titleEl.textContent !== txt) titleEl.textContent = txt; }
    const nowTitle = $("bgmNowTitle");
    if (nowTitle) nowTitle.textContent = titleTxt;
    const playing = bgmPlayingConfirmed && (bgmState === "playing" || bgmState === "photo");
    const armed = !!(bgmAutoPending && bgmTapHintOn && !playing && (bgmState === "playing" || bgmState === "photo"));
    const bar = $("bgmBar");
    if (bar) { bar.classList.toggle("playing", playing); bar.classList.toggle("armed", armed); }
    const qp = $("bgmQuickPlay");
    if (qp) { qp.textContent = playing ? "⏸" : "▶"; qp.setAttribute("aria-label", playing ? "일시정지" : "재생"); }
    const sp = $("bgmSheetPlay");
    if (sp) sp.textContent = playing ? "⏸ 일시정지" : "▶ 재생";
    const disc = $("bgmNowDisc");
    if (disc) disc.classList.toggle("spin", playing);
    const statusText = bgmStatusMsg || bgmStateLabel();
    const isArmedText = /터치하면/.test(statusText);
    const st = $("bgmNowState");
    if (st) { st.textContent = statusText; st.classList.toggle("armed", isArmedText); }
    const bs = $("bgmStatus");
    if (bs) { if (bs.textContent !== statusText) bs.textContent = statusText; bs.classList.toggle("armed", isArmedText); }
    updatePhotoMusicBars();
  }
  function renderBgmList() {
    const list = $("bgmList"); if (!list) return;
    const inPhoto = !!(photoBgm && (bgmState === "photo" || bgmState === "photo_paused"));
    list.innerHTML = (inPhoto ? `
      <div class="bgm-item active">
        <button type="button" class="bgm-item-play" id="bgmPhotoReturn"><span class="bgm-item-ico">♪</span><span class="bgm-item-title">[사진] ${esc(photoBgm.title)} · 목록으로</span></button>
      </div>` : "") + bgmList.map((t, i) => `
      <div class="bgm-item${!inPhoto && i === bgmIndex ? " active" : ""}">
        <button type="button" class="bgm-item-play" data-idx="${i}"><span class="bgm-item-ico">▶</span><span class="bgm-item-title">${esc(t.title)}</span></button>
        <button type="button" class="bgm-item-del" data-del="${i}" title="삭제" aria-label="곡 삭제">✕</button>
      </div>`).join("");
    const ret = $("bgmPhotoReturn"); if (ret) ret.onclick = () => exitPhotoBgm(true);
    list.querySelectorAll("[data-idx]").forEach(b => b.onclick = () => {
      if (photoBgm) { photoBgm = null; stopYtInternal(); bgmState = "stopped"; bgmLoadedKey = ""; }
      bgmUserTouched = true;
      bgmIndex = +b.dataset.idx; persistBgm(); bgmState = "playing"; playBgm();
    });
    list.querySelectorAll("[data-del]").forEach(b => b.onclick = (e) => {
      e.stopPropagation();
      const idx = +b.dataset.del;
      if (!inPhoto && idx === bgmIndex && bgmState !== "stopped") stopBgmInternal();
      bgmList.splice(idx, 1);
      if (!bgmList.length) { bgmList = DEFAULT_BGM.map(t => Object.assign({}, t)); bgmIndex = 0; }
      else if (bgmIndex >= bgmList.length) bgmIndex = bgmList.length - 1;
      persistBgm(); renderBgmList(); updateBgmNow();
      flashBgmStatus("곡을 삭제했어요.", 2200);
    });
  }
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
        if (ytReady && ytPlayer) return;
        ytPendingPlay = false;
        if (bgmState === "playing") { stopBgmInternal(); setBgmStatus("YouTube 플레이어를 불러오지 못했어요. 잠시 후 다시 눌러 주세요."); }
      });
      return;
    }
    if (IS_IOS && !bgmUserTouched) {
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
      if (ytReady && ytPlayer) startYtAudibleAttempt(); else startYtCurrent();
      return;
    }
    stopYtInternal();
    bgmLoadedKey = t.id;
    bgmState = "playing"; bgmPlayingConfirmed = false;
    updateBgmNow(); renderBgmList();
    startYtCurrent();
  }
  function pauseBgm(silent) {
    if (bgmState !== "playing") return;
    cancelBgmAutoplay();
    clearTimeout(bgmAutoplayCheckTimer);
    bgmState = "paused"; bgmPlayingConfirmed = false;
    pauseYtInternal(); ytPendingPlay = false;
    updateBgmNow(); renderBgmList();
    if (!silent) setBgmStatus("일시정지됨");
  }
  function stopBgmInternal() {
    cancelBgmAutoplay();
    clearTimeout(bgmAutoplayCheckTimer);
    bgmState = "stopped"; bgmPlayingConfirmed = false; bgmLoadedKey = ""; ytPendingPlay = false; ytFails = 0;
    stopYtInternal();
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
  function startYtAudibleAttempt() {
    if (!(ytReady && ytPlayer)) return;
    bgmMutedFallbackTried = false;
    try { if (ytPlayer.unMute) ytPlayer.unMute(); } catch {}
    try { if (ytPlayer.setVolume) ytPlayer.setVolume(100); } catch {}
    try { ytPlayer.playVideo(); } catch {}
    scheduleBgmAutoplayCheck(1200);
  }
  function scheduleBgmAutoplayCheck(delay) {
    clearTimeout(bgmAutoplayCheckTimer);
    bgmAutoplayCheckTimer = setTimeout(() => {
      if (bgmState !== "playing" && bgmState !== "photo") return;
      if (isCurrentBgmAudiblyPlaying()) {
        bgmPlayingConfirmed = true; bgmMutedFallback = false; updateBgmNow(); confirmBgmAutoPlaying(); return;
      }
      if (ytPlayerStateSafe() === 3) { scheduleBgmAutoplayCheck(1500); return; }
      bgmPlayingConfirmed = false; updateBgmNow();
      if (!(bgmState === "playing" || bgmState === "photo")) return;
      bgmTapHintOn = true; updateBgmNow();
      if (!bgmAutoPending) return;
      setBgmStatus(BGM_UNLOCK_HINT);
      if (isYtPlayingNow() && ytIsMutedSafe()) { bgmMutedFallback = true; armBgmAutoplayUnlock(); return; }
      if (IS_IOS && bgmUserTouched && !bgmMutedFallbackTried && ytReady && ytPlayer) {
        bgmMutedFallbackTried = true; bgmMutedFallback = true;
        try { if (ytPlayer.mute) ytPlayer.mute(); ytPlayer.playVideo(); } catch {}
        scheduleBgmAutoplayCheck(1200);
        return;
      }
      armBgmAutoplayUnlock();
    }, delay == null ? 1200 : delay);
  }
  function isUserAddedBgmTrack(t) { return !!(t && t.type === "yt" && t.vid && t.id !== ("yt-" + t.vid)); }
  function pickAutoplayBgmIndex() {
    if (!Array.isArray(bgmList) || !bgmList.length) return 0;
    const cur = bgmList[bgmIndex];
    if (isUserAddedBgmTrack(cur)) return bgmIndex;
    const userIdx = bgmList.findIndex(isUserAddedBgmTrack);
    if (userIdx >= 0) return userIdx;
    if (cur && cur.type === "yt") return bgmIndex;
    const ytIdx = bgmList.findIndex(t => t && t.type === "yt");
    if (ytIdx >= 0) return ytIdx;
    return 0;
  }
  function isCurrentBgmAudiblyPlaying() {
    try {
      if (photoBgm) return isYtPlayingNow() && !ytIsMutedSafe();
      const t = currentTrack(); if (!t) return false;
      return isYtPlayingNow() && !ytIsMutedSafe();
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
    const wasHinted = (bgmStatusMsg === BGM_UNLOCK_HINT);
    disarmBgmAutoplayUnlock();
    if (wasHinted) setBgmStatus("");
  }
  function nudgeBgmOnUserGesture() {
    if (!bgmAutoPending) return;
    if (bgmState !== "playing" && bgmState !== "photo") return;
    if (ytReady && ytPlayer) startYtAudibleAttempt();
  }
  function onBgmUnlockGesture() { bgmUserTouched = true; nudgeBgmOnUserGesture(); }
  function armBgmAutoplayUnlock() {
    if (bgmAutoPending) { updateBgmNow(); return; }
    bgmAutoPending = true;
    BGM_UNLOCK_EVENTS.forEach(ev => document.addEventListener(ev, onBgmUnlockGesture, { capture: true, passive: true }));
    updateBgmNow();
  }
  function autoplayBgmOnEnter() {
    if (photoBgm) return;
    const saveIdx = bgmIndex;
    bgmIndex = pickAutoplayBgmIndex();
    if (bgmIndex !== saveIdx) persistBgm();
    bgmState = "playing";
    bgmPlayingConfirmed = false;
    bgmLoadedKey = "";
    bgmMutedFallback = false; bgmMutedFallbackTried = false; bgmTapHintOn = false;
    playBgm();
    armBgmAutoplayUnlock();
    if (!IS_IOS) scheduleBgmAutoplayCheck(1800);
  }
  function cancelBgmAutoplay() {
    if (!bgmAutoPending) return;
    disarmBgmAutoplayUnlock();
    if (bgmStatusMsg === BGM_UNLOCK_HINT) setBgmStatus("");
  }

  /* ---------- photo-level BGM ---------- */
  let photoBgm = null;
  function playPhotoBgm(ph) {
    const mu = photoMusic(ph); if (!mu) return;
    const same = !!(photoBgm && photoBgm.vid === mu.youtubeId);
    if (!same) {
      const prevIdx = photoBgm ? photoBgm.prevIndex : bgmIndex;
      const prevWas = photoBgm ? photoBgm.prevWasPlaying : (bgmState === "playing" && bgmPlayingConfirmed);
      photoBgm = { vid: mu.youtubeId, title: mu.title || "사진 배경음악", photoId: ph.id, prevIndex: prevIdx, prevWasPlaying: prevWas };
    } else { photoBgm.photoId = ph.id; photoBgm.title = mu.title || photoBgm.title; }
    bgmUserTouched = true;
    announcePlay(); setBgmStatus("");
    if (bgmState === "photo_paused" && bgmLoadedKey === "photo-" + mu.youtubeId) {
      bgmState = "photo"; bgmPlayingConfirmed = false; updateBgmNow(); renderBgmList();
      if (ytReady && ytPlayer) startYtAudibleAttempt();
      return;
    }
    stopYtInternal(); ytPendingPlay = false; ytFails = 0;
    bgmLoadedKey = "photo-" + mu.youtubeId;
    bgmState = "photo"; bgmPlayingConfirmed = false;
    updateBgmNow(); renderBgmList();
    if (!(ytReady && ytPlayer)) {
      ytPendingPlay = true;
      ensureYtPlayer(mu.youtubeId).then(() => {
        if (ytReady && ytPlayer) return;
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
    cancelBgmAutoplay(); clearTimeout(bgmAutoplayCheckTimer);
    bgmState = "photo_paused"; bgmPlayingConfirmed = false; pauseYtInternal(); ytPendingPlay = false;
    updateBgmNow(); renderBgmList();
    if (!silent) setBgmStatus("일시정지됨");
  }
  function stopPhotoBgm() {
    if (bgmState !== "photo" && bgmState !== "photo_paused") { if (photoBgm) photoBgm = null; return; }
    cancelBgmAutoplay(); clearTimeout(bgmAutoplayCheckTimer);
    stopYtInternal(); ytPendingPlay = false; ytFails = 0;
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
    if (wasPhoto) { clearTimeout(bgmAutoplayCheckTimer); stopYtInternal(); bgmState = "stopped"; bgmPlayingConfirmed = false; bgmLoadedKey = ""; ytPendingPlay = false; }
    bgmIndex = Math.max(0, Math.min(bgmList.length - 1, Number(prevIndex) || 0));
    updateBgmNow(); renderBgmList();
    if (wasPhoto && prevWas && resumePrev !== false) { bgmState = "playing"; playBgm(); flashBgmStatus("BGM 목록의 이전 곡으로 돌아왔어요.", 2600); }
    else if (wasPhoto) flashBgmStatus("BGM 목록으로 돌아왔어요.", 2400);
  }
  function isPhotoMusicActive(ph) {
    const mu = photoMusic(ph);
    return !!(mu && photoBgm && photoBgm.vid === mu.youtubeId && (bgmState === "photo" || bgmState === "photo_paused"));
  }
  function togglePhotoMusic(ph) {
    const mu = photoMusic(ph); if (!mu) return;
    if (isPhotoMusicActive(ph)) {
      if (bgmState === "photo") pausePhotoBgm(false); else stopPhotoBgm();
    } else playPhotoBgm(ph);
  }
  function updatePhotoMusicBars() {
    $$(".modal-music-bar[data-pmid], .music-chip[data-pmid]").forEach(bar => {
      const pid = bar.dataset.pmid;
      const ph = S.photos.find(x => x.id === pid);
      const mu = photoMusic(ph);
      if (!mu) return;
      const active = isPhotoMusicActive(ph);
      bar.classList.toggle("now", active);
      const st = bar.querySelector("[data-pm-state]");
      if (st) st.textContent = active ? (bgmState === "photo" ? (bgmPlayingConfirmed ? " · 재생중 ♪" : " · 준비 중") : " · 일시정지") : "";
      const pbtn = bar.querySelector("[data-pm-btn]");
      if (pbtn) pbtn.textContent = active ? (bgmState === "photo" ? "⏸ 일시정지" : "▶ 이어 듣기") : "▶ 음악 듣기";
    });
  }

  /* ---------- BGM playlist bottom sheet ---------- */
  function openBgmSheet() {
    const m = $("bgmSheetModal"); if (!m) return;
    renderBgmSheet();
    m.classList.add("open");
  }
  function closeBgmSheet() { const m = $("bgmSheetModal"); if (m) m.classList.remove("open"); }
  function renderBgmSheet() {
    const body = $("bgmSheetBody"); if (!body) return;
    const inPhoto = !!(photoBgm && (bgmState === "photo" || bgmState === "photo_paused"));
    const cur = inPhoto ? { title: "사진 · " + photoBgm.title } : currentTrack();
    body.innerHTML = `
      <div class="bgm-now-card">
        <div class="bgm-now-disc" id="bgmNowDisc" aria-hidden="true"></div>
        <div class="bgm-now-info">
          <div class="bgm-now-label">NOW PLAYING</div>
          <div class="bgm-now-title" id="bgmNowTitle">${esc(cur ? cur.title : "")}</div>
          <div class="bgm-now-state" id="bgmNowState">${esc(bgmStatusMsg || bgmStateLabel())}</div>
        </div>
      </div>
      <div class="bgm-controls">
        <button type="button" class="btn btn-amber btn-sm" id="bgmSheetPlay">▶ 재생</button>
        <button type="button" class="btn btn-ghost btn-sm" id="bgmSheetPause">⏸ 일시정지</button>
        <button type="button" class="btn btn-ghost btn-sm" id="bgmSheetStop">■ 정지</button>
        <button type="button" class="btn btn-ghost btn-sm" id="bgmSheetNext">⏭ 다음 곡</button>
      </div>
      <div class="btn-row" style="margin-bottom:10px;">
        <button type="button" class="btn btn-ghost btn-sm" id="bgmSheetAdd">＋ 유튜브 링크 추가</button>
        <span class="tiny">유튜브 주소만 재생해요 · 목록은 이 브라우저에 저장돼요</span>
      </div>
      <div class="bgm-add-row hidden" id="bgmAddRow">
        <input id="bgmUrlInput" class="field" type="text" maxlength="200" placeholder="youtu.be/... 또는 영상 ID" autocomplete="off">
        <button type="button" class="btn btn-amber btn-sm" id="bgmAddSubmit">추가</button>
      </div>
      <div class="bgm-list" id="bgmList"></div>
      <div class="tiny" style="margin:10px 2px 0;line-height:1.6;">아이폰 사파리에서는 첫 화면 터치 한 번이 있어야 소리가 나와요. 소리가 실제로 나기 전에는 ‘재생중’으로 표시하지 않고 ‘♪ 터치하면 재생’이라고 알려 드려요.</div>`;

    $("bgmSheetPlay").onclick = () => {
      bgmUserTouched = true;
      if (bgmState === "photo" || bgmState === "photo_paused") {
        const wasPrev = photoBgm ? photoBgm.prevWasPlaying : false;
        exitPhotoBgm(true);
        if (!wasPrev && bgmState !== "playing") playBgm();
        return;
      }
      if (bgmState === "playing") {
        if (bgmPlayingConfirmed) { pauseBgm(false); return; }
        setBgmStatus("");
        if (bgmAutoPending) nudgeBgmOnUserGesture();
        else if (ytReady && ytPlayer) startYtAudibleAttempt();
        else startYtCurrent();
        return;
      }
      if (bgmState === "stopped") setBgmStatus("");
      playBgm();
    };
    $("bgmSheetPause").onclick = () => { if (bgmState === "photo") { pausePhotoBgm(false); return; } pauseBgm(false); };
    $("bgmSheetStop").onclick = () => { if (bgmState === "photo" || bgmState === "photo_paused") { stopPhotoBgm(); return; } stopBgm(); };
    $("bgmSheetNext").onclick = () => { bgmUserTouched = true; if (photoBgm) exitPhotoBgm(false); bgmState = "playing"; playNextTrack(); };
    $("bgmSheetAdd").onclick = () => {
      const row = $("bgmAddRow"); row.classList.toggle("hidden");
      if (!row.classList.contains("hidden")) $("bgmUrlInput").focus();
    };
    $("bgmAddSubmit").onclick = addBgmFromUrl;
    $("bgmUrlInput").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); addBgmFromUrl(); } });
    renderBgmList();
    updateBgmNow();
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
    flashBgmStatus("플레이리스트에 추가했어요. 목록에서 눌러 재생해 보세요!", 3000);
  }
  if ($("bgmSheetClose")) $("bgmSheetClose").onclick = closeBgmSheet;
  if ($("bgmSheetModal")) $("bgmSheetModal").addEventListener("click", (e) => { if (e.target === $("bgmSheetModal")) closeBgmSheet(); });

  /* slim persistent BGM bar controls */
  function bindBgmBar() {
    if ($("bgmQuickPlay")) $("bgmQuickPlay").onclick = () => {
      bgmUserTouched = true;
      if (bgmState === "photo" || bgmState === "photo_paused") {
        const wasPrev = photoBgm ? photoBgm.prevWasPlaying : false;
        exitPhotoBgm(true);
        if (!wasPrev && bgmState !== "playing") playBgm();
        return;
      }
      if (bgmState === "playing") {
        if (bgmPlayingConfirmed) { pauseBgm(false); return; }
        setBgmStatus("");
        if (bgmAutoPending) nudgeBgmOnUserGesture();
        else if (ytReady && ytPlayer) startYtAudibleAttempt();
        else startYtCurrent();
        return;
      }
      if (bgmState === "stopped") setBgmStatus("");
      playBgm();
    };
    if ($("bgmQuickNext")) $("bgmQuickNext").onclick = () => { bgmUserTouched = true; if (photoBgm) exitPhotoBgm(false); bgmState = "playing"; playNextTrack(); };
    if ($("bgmQuickList")) $("bgmQuickList").onclick = openBgmSheet;
  }

  /* =====================================================================
     BOOT
     ===================================================================== */
  function boot() {
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      if ($("avatarSheet") && $("avatarSheet").classList.contains("open")) { closeAvatarSheet(); return; }
      if ($("askModal").classList.contains("open")) { closeAsk(null); return; }
      if ($("editModal").classList.contains("open")) { closeEditModal(); return; }
      if ($("photoModal").classList.contains("open")) { closePhotoModal(); return; }
      if ($("settingsModal").classList.contains("open")) { closeSettings(); return; }
      if ($("bgmSheetModal").classList.contains("open")) { closeBgmSheet(); return; }
    });
    $$("#filterPills .filter-pill").forEach(b => b.onclick = () => setFilter(b.dataset.filter));
    if ($("tabActionBtn")) $("tabActionBtn").onclick = () => openComposerFor(currentFilter === "photo" ? "photo" : "diary");
    initComposer();
    bindBgmBar();
    renderHeader();
    renderFeed();
    renderBgmList();
    updateBgmNow();

    /* autoplay attempt */
    setTimeout(() => { try { autoplayBgmOnEnter(); } catch {} }, 0);
  }

  /* debug / test hooks */
  window.SaimBgm = {
    state: () => {
      let ps = -1;
      try { ps = (ytReady && ytPlayer && ytPlayer.getPlayerState) ? ytPlayer.getPlayerState() : -1; } catch {}
      return {
        bgmState, bgmIndex, track: currentTrack() ? currentTrack().title : "",
        trackId: currentTrack() ? currentTrack().id : "", trackType: currentTrack() ? currentTrack().type : "",
        ytReady, playerState: ps, autoPending: bgmAutoPending,
        audiblyPlaying: isCurrentBgmAudiblyPlaying(), playingConfirmed: bgmPlayingConfirmed, photoBgm: !!photoBgm,
        muted: ytIsMutedSafe(), isIos: IS_IOS, userTouched: bgmUserTouched, mutedFallback: bgmMutedFallback,
        tapHint: !!($("bgmBar") && $("bgmBar").classList.contains("armed")),
        uiPlayBtn: ($("bgmQuickPlay") || {}).textContent || "",
        sheetPlayBtn: ($("bgmSheetPlay") || {}).textContent || "",
        list: bgmList.map(t => ({ id: t.id, type: t.type, title: t.title })),
        status: ($("bgmStatus") || {}).textContent || ""
      };
    }
  };
  window.Room98 = { state: () => S, setFilter, renderFeed, renderHeader, openSettings, openBgmSheet, openPhotoModal, openAvatarSheet, closeAvatarSheet, openComposerFor, pickleSVG, setFont: (k) => setFont(k), fonts: AZ_FONTS, activeFont: () => activeFontKey };

  boot();
})();
