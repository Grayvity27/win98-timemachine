/* =====================================================================
   98년 내 방 — original, copyright-clean retro pixel-art room app
   (warm sunset bedroom · photos · diary · guestbook · YouTube BGM · room settings)
   ===================================================================== */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  function todayStr() { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function nowTimeStr() { const d = new Date(); return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); }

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
  const BGM_LS = "saimaeul_bgm_v1";
  const ROOM_ART_DEFAULT = "/saimaeul/assets/room-98.jpg";

  /* ---------- copyright cleanup of legacy text ---------- */
  const WORD_MAP = [
    [/싸이마을/g, "98년 내 방"],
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
      profile: { name: "한니발", intro: "오늘도 98년 감성으로 놀러오세요 :)", avatarType: "pickle", avatarMood: "smile", avatarMode: "minimi", photoData: "" },
      room98: { roomName: "98년 내 방", mood: "sunset", showHotspots: true },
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
        { name: "봄날의토끼", note: "98년 내 방 1호 이웃", type: "rabbit", mood: "smile" },
        { name: "98년생개발자", note: "레트로 웹 동호회", type: "student", mood: "surprise" }
      ],
      visits: { lastDate: "", today: 1, total: 0 },
      diary: [
        { id: uid(), date: "2026-12-18", title: "겨울방학 첫날", body: "창밖에 눈이 와요. 따뜻한 코코아 한 잔 마시면서 옛날 홈페이지를 구경했어요. 다들 추억 속으로 여행 가요!", pw: "1234", author: "한니발", type: "carnival", mood: "😊" },
        { id: uid(), date: "2026-12-15", title: "내 방 꾸미기", body: "오늘은 방에 포스터를 붙이고 책상 위 모니터를 닦았어요. 노을이 들 때마다 방 전체가 주황빛으로 물들어요.", pw: "1234", author: "한니발", type: "carnival", mood: "🥰" },
        { id: uid(), date: "2026-12-10", title: "그땐 그랬지", body: "1999년 겨울엔 PC방에서 친구들이랑 프리셀도 하고, 오늘 같은 방에서 음악을 들었죠. 그 감성을 다시 만들어 봐요.", pw: "1234", author: "한니발", type: "student", mood: "😌" }
      ],
      photos: [
        { id: uid(), data: samplePhoto("sunset"), w: 800, h: 600, title: "노을 지는 창가", caption: "노을 지는 창가", desc: "98년 겨울, 창밖으로 노을이 질 때마다 방 안이 주황빛으로 가득 찼어요.\n그때 그 공기를 사진에 담아 봅니다.", stickers: [{ id: uid(), type: "star", xPct: 78, yPct: 20, scale: 1.05, rot: 8 }], music: null, date: "2026-12-14" },
        { id: uid(), data: samplePhoto("computer"), w: 800, h: 600, title: "내 첫 번째 PC", caption: "내 첫 번째 PC", desc: "모니터가 두툼하고 본체는 더 두툼했던 시절. 켜질 때 나던 그 소리가 아직도 기억나요.", stickers: [], music: null, date: "2026-12-12" },
        { id: uid(), data: samplePhoto("cassette"), w: 800, h: 600, title: "98 MIX 테이프", caption: "98 MIX 테이프", desc: "A면에는 좋아하던 노래를, B면에는 친구가 불러 준 노래를 녹음했어요.", stickers: [{ id: uid(), type: "note", xPct: 22, yPct: 24, scale: 1.1, rot: -10 }, { id: uid(), type: "heart", xPct: 82, yPct: 78, scale: 1, rot: 6 }], music: null, date: "2026-12-09" }
      ],
      guestbook: [
        { id: uid(), nickname: "카니발", pw: "", content: "안녕하세요 한니발님! 98년 내 방 첫 방명록이에요. 노을 들어오는 창가가 정말 아늑하네요. 자주 놀러올게요 ✿", date: "2026-12-19 09:12", scrap: true, type: "pickle", mood: "smile", reply: false },
        { id: uid(), nickname: "봄날의토끼", pw: "1234", content: "방 분위기 너무 좋아요~ 방명록 남기고 갑니다!", date: "2026-12-17 21:40", scrap: false, type: "rabbit", mood: "smile", reply: false },
        { id: uid(), nickname: "98년생개발자", pw: "1234", content: "배경음악이 너무 좋아요. 이 방에 오래 있고 싶어요!", date: "2026-12-16 14:05", scrap: true, type: "student", mood: "surprise", reply: false }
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

  /* clean legacy Cyworld-parody wording from anything the user stored */
  if (!isFresh) {
    const cleaned = deepClean(S);
    S = Object.assign(S, cleaned);
    if (S.profile && typeof S.profile.name === "string") {
      const owner = cleanOwnerName(S.profile.name);
      S.profile.name = owner || "한니발";
    }
  }
  if (!S.room98 || typeof S.room98 !== "object") S.room98 = { roomName: "98년 내 방", mood: "sunset", showHotspots: true };
  if (!S.room98.roomName || /^(한니발)?의?\s*내 방$/.test(S.room98.roomName) || S.room98.roomName === "한니발의 내 방") S.room98.roomName = S.room98.roomName === "98년 내 방" ? S.room98.roomName : "98년 내 방";
  if (!["sunset", "night", "dawn"].includes(S.room98.mood)) S.room98.mood = "sunset";
  if (typeof S.room98.showHotspots !== "boolean") S.room98.showHotspots = true;
  if (!S.profile.name || !cleanOwnerName(S.profile.name)) S.profile.name = "한니발";
  if (!S.profile.intro) S.profile.intro = def.profile.intro;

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

  /* ---------- ask / confirm modal ---------- */
  let askResolver = null;
  function openAsk(opt) {
    return new Promise((resolve) => {
      askResolver = resolve;
      $("askTitle").textContent = opt.title || "확인";
      const body = $("askBody");
      body.innerHTML = `<p class="ask-msg">${esc(opt.message || "")}</p>
        ${opt.input ? `<input id="askInput" class="field" type="${opt.inputType || "text"}" maxlength="${opt.maxLength || 40}" placeholder="${esc(opt.placeholder || "")}" value="${esc(opt.defaultValue || "")}" autocomplete="off">` : ""}
        <div class="ask-actions">
          <button type="button" class="btn btn-ghost btn-sm" id="askNo">${esc(opt.cancelText || "취소")}</button>
          <button type="button" class="btn ${opt.danger ? "btn-danger" : "btn-amber"} btn-sm" id="askYes">${esc(opt.okText || "확인")}</button>
        </div>`;
      const m = $("askModal"); m.classList.add("open");
      const done = (val) => { m.classList.remove("open"); askResolver = null; resolve(val); };
      $("askNo").onclick = () => done(null);
      $("askYes").onclick = () => {
        if (opt.input) {
          const el = $("askInput");
          if (!el.value.trim()) { el.focus(); return; }
          done(el.value.trim());
        } else done(true);
      };
      if (opt.input) {
        const el = $("askInput");
        setTimeout(() => { try { el.focus(); } catch {} }, 60);
        el.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); $("askYes").click(); } });
      }
      m.onclick = (e) => { if (e.target === m) done(null); };
    });
  }
  function confirmAsk(message, opt) {
    return openAsk(Object.assign({ title: "확인", message, okText: "확인", cancelText: "취소" }, opt || {}));
  }
  function askPassword(pw, message) {
    return openAsk({
      title: "비밀번호 확인",
      message: message || "비밀번호를 입력해 주세요. (기본 1234)",
      input: true, inputType: "password", placeholder: "비밀번호", okText: "확인", maxLength: 12
    }).then((val) => {
      if (val === null) return false;
      if (String(val) !== String(pw || "1234")) { showToast("비밀번호가 맞지 않아요."); return false; }
      return true;
    });
  }
  if ($("askCancel")) $("askCancel").onclick = () => { if (askResolver) { $("askModal").classList.remove("open"); const r = askResolver; askResolver = null; r(null); } };

  /* =====================================================================
     PICKLE ARTWORK (painterly retro SVG, rim-lit for the sunset room)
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
  function getCustomChar() {
    return (S.room && S.room.minimi && S.room.minimi.mode === "custom" && minimiCustomImg) ? minimiCustomImg : "";
  }
  function renderPickle() {
    const art = $("pickleArt"); if (!art) return;
    const custom = getCustomChar();
    art.innerHTML = custom ? `<img src="${custom}" alt="내 캐릭터">` : pickleSVG();
    $("pickleWrap").classList.toggle("custom", !!custom);
  }

  const PICKLE_LINES = ["어서 와요!", "오늘 하루 어땠어요?", "방 안에 노을이 예쁘게 들었어요", "여기 앉아 같이 쉬어요", "♪ 음악 한 곡 틀어 볼까요?", "텔레비전에 내 사진이 흘러가요"];
  let pickleLineIdx = 0, pickleBubbleTimer = null;
  function showPickleBubble(text, ms) {
    const b = $("pickleBubble"); if (!b) return;
    b.textContent = text; b.classList.add("show");
    clearTimeout(pickleBubbleTimer);
    pickleBubbleTimer = setTimeout(() => b.classList.remove("show"), ms || 2600);
  }
  function pokePickle() {
    pickleLineIdx = (pickleLineIdx + 1) % PICKLE_LINES.length;
    showPickleBubble(PICKLE_LINES[pickleLineIdx], 2800);
    const w = $("pickleWrap"); if (!w) return;
    w.classList.remove("hop"); void w.offsetWidth; w.classList.add("hop");
    setTimeout(() => w.classList.remove("hop"), 780);
  }

  /* =====================================================================
     AMBIENT DUST MOTES (canvas over the sunlit beam)
     ===================================================================== */
  let dustRAF = 0, dustParticles = [];
  function initDust() {
    const cv = $("dustCanvas"), stage = $("roomStage");
    if (!cv || !stage) return;
    const ctx = cv.getContext("2d");
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0, H = 0, dpr = 1;
    function resize() {
      const r = stage.getBoundingClientRect();
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = Math.max(1, Math.round(r.width * dpr)); H = Math.max(1, Math.round(r.height * dpr));
      cv.width = W; cv.height = H;
    }
    function spawn(init) {
      // beam region roughly from the window (top-left) down toward the floor (bottom-center)
      const depth = init ? Math.random() : Math.random() * .35;
      const t = Math.random(); // along beam 0..1
      // window upper point around (x .07-.30, y .10-.42); beam spreads toward (x .30-.72, y .78-.97)
      const sx = 0.08 + t * 0.90 * 0.55 + Math.random() * 0.08; // center-ish path
      const x0 = 0.10 + t * 0.42 + (Math.random() - .5) * 0.14 * (0.4 + t);
      const y0 = 0.10 + t * 0.72 + (Math.random() - .5) * 0.16 * (0.5 + t);
      return {
        x: x0 + (depth * 0.05), y: y0,
        vx: 0.006 + Math.random() * 0.012,
        vy: 0.004 + Math.random() * 0.010,
        r: 0.7 + Math.random() * 1.7,
        phase: Math.random() * Math.PI * 2,
        sway: 0.004 + Math.random() * 0.010,
        speed: 0.25 + Math.random() * 0.5,
        a: 0.25 + Math.random() * 0.55
      };
    }
    const COUNT = 34;
    dustParticles = Array.from({ length: COUNT }, () => spawn(true));
    resize();
    let last = performance.now();
    function frame(now) {
      const dt = Math.min(50, now - last) / 1000; last = now;
      ctx.clearRect(0, 0, W, H);
      const minX = W * 0.05, maxX = W * 0.76, minY = H * 0.08, maxY = H * 0.94;
      for (let i = 0; i < dustParticles.length; i++) {
        const p = dustParticles[i];
        if (!reduced) {
          p.x += p.vx * dt * p.speed * 4;
          p.y += p.vy * dt * p.speed * 4;
          p.phase += dt * 0.7;
        }
        const sx = p.x + Math.sin(p.phase) * p.sway * 2;
        if (sx * W > maxX || p.y * H > maxY) { dustParticles[i] = spawn(false); continue; }
        const px = sx * W, py = p.y * H;
        const tw = 0.55 + 0.45 * Math.sin(now * 0.0013 + p.phase * 2.2);
        const alpha = p.a * tw * (1 - Math.max(0, (p.x - 0.35) * 0.6));
        const rad = p.r * dpr;
        const g = ctx.createRadialGradient(px, py, 0, px, py, rad * 2.6);
        g.addColorStop(0, `rgba(255,232,190,${(alpha).toFixed(3)})`);
        g.addColorStop(0.45, `rgba(255,208,140,${(alpha * .55).toFixed(3)})`);
        g.addColorStop(1, "rgba(255,190,110,0)");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(px, py, rad * 2.6, 0, Math.PI * 2); ctx.fill();
      }
      dustRAF = requestAnimationFrame(frame);
    }
    if (dustRAF) cancelAnimationFrame(dustRAF);
    dustRAF = requestAnimationFrame(frame);
    window.addEventListener("resize", resize);
  }

  /* =====================================================================
     ROOM HEADER / MOOD / HOTSPOTS
     ===================================================================== */
  function renderRoomHeader() {
    const roomName = (S.room98 && S.room98.roomName) || "98년 내 방";
    const owner = cleanOwnerName(S.profile.name) || "한니발";
    document.title = roomName;
    if ($("topRoomName")) $("topRoomName").textContent = roomName;
    if ($("roomName")) $("roomName").textContent = roomName;
    if ($("ownerName")) $("ownerName").textContent = owner;
    if ($("roomBio")) $("roomBio").textContent = S.profile.intro || "";
    if ($("visitToday")) $("visitToday").textContent = S.visits.today;
    if ($("visitTotal")) $("visitTotal").textContent = (S.visits.total || 0).toLocaleString();
    applyMoodUI();
    applyHotspotUI();
    renderRoomBg();
    renderPickle();
    renderFriendSay();
  }
  function applyMoodUI() {
    const m = S.room98.mood || "sunset";
    const stage = $("roomStage"); if (stage) stage.dataset.mood = m;
    $$(".mood-chip").forEach(b => b.classList.toggle("active", b.dataset.mood === m));
  }
  function applyHotspotUI() {
    const show = S.room98.showHotspots !== false;
    const hs = $("hotspots"); if (hs) hs.classList.toggle("off", !show);
    const tg = $("hotspotToggle");
    if (tg) { tg.classList.toggle("on", show); tg.setAttribute("aria-pressed", show ? "true" : "false"); }
  }
  function renderRoomBg() {
    const img = $("roomImg"), stage = $("roomStage"); if (!img) return;
    const custom = !!roomBgImg;
    img.src = custom ? roomBgImg : ROOM_ART_DEFAULT;
    if (stage) stage.classList.toggle("custom-bg", custom);
  }
  function setMood(m) {
    if (!["sunset", "night", "dawn"].includes(m)) return;
    S.room98.mood = m; persist(); applyMoodUI();
    if (currentTab === "settings") renderSheet("settings");
  }
  function renderFriendSay() {
    const wrap = $("friendSayList"); if (!wrap) return;
    const list = (S.friendSay || []).slice(0, 5);
    wrap.innerHTML = list.length
      ? list.map(f => `<div class="say-item"><span class="say-who">${esc(f.name || "손님")}</span><span class="say-text">${esc(f.text || "")}</span></div>`).join("")
      : `<div class="say-empty">아직 남긴 말이 없어요. 첫 한마디를 남겨 보세요!</div>`;
  }

  /* =====================================================================
     TABS / SHEETS / DOCK
     ===================================================================== */
  const TABS = ["room", "photo", "diary", "guestbook", "bgm", "settings"];
  const TAB_ALIAS = { home: "room", profile: "settings", music: "bgm" };
  const SHEET_TITLES = { photo: "사진첩", diary: "일기장", guestbook: "방명록", bgm: "BGM 플레이리스트", settings: "내 방 설정" };
  let currentTab = "room";
  function normalizeTab(tab) {
    let t = String(tab == null ? "" : tab).trim().toLowerCase().replace(/^#/, "");
    if (TAB_ALIAS[t] === "settings" || t === "profile") return "settings";
    if (TAB_ALIAS[t]) t = TAB_ALIAS[t];
    return TABS.includes(t) ? t : "room";
  }
  function showTab(tab) {
    tab = normalizeTab(tab);
    currentTab = tab;
    document.body.dataset.tab = tab;
    const roomView = $("roomView"), sheetView = $("sheetView");
    if (roomView) roomView.classList.toggle("hidden", tab !== "room");
    if (sheetView) sheetView.classList.toggle("hidden", tab === "room");
    $$(".dock-btn").forEach(b => b.classList.toggle("active", b.dataset.tab === tab));
    if (tab === "room") { try { history.replaceState(null, "", location.pathname + location.search); } catch {} renderRoomHeader(); return; }
    renderSheet(tab);
    try { history.replaceState(null, "", location.pathname + location.search + (tab === "room" ? "" : "#" + tab)); } catch {}
  }
  function renderSheet(tab) {
    if ($("sheetTitle")) $("sheetTitle").textContent = SHEET_TITLES[tab] || "";
    if ($("sheetMeta")) $("sheetMeta").textContent = "";
    const body = $("sheetBody"); if (!body) return;
    body.scrollTop = 0;
    if (tab === "photo") renderPhotoSheet(body);
    else if (tab === "diary") renderDiarySheet(body);
    else if (tab === "guestbook") renderGuestbookSheet(body);
    else if (tab === "bgm") renderBgmSheet(body);
    else if (tab === "settings") renderSettingsSheet(body);
  }
  function refreshCurrentSheet() { if (currentTab !== "room") renderSheet(currentTab); }

  /* =====================================================================
     STICKERS & PHOTOS
     ===================================================================== */
  /* original hand-drawn SVG stickers (consistent on every device) */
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
        opt.tools.innerHTML = `<span class="tiny">아래 스티커를 탭해 사진에 붙이고, 사진 위에서 끌어서 옮겨요.</span>`;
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

  /* ---------- PHOTO SHEET ---------- */
  let uploadDraft = null, uploadStickers = [], uploadMusicDraft = null, uploadEditor = null;
  function renderPhotoSheet(body) {
    uploadDraft = null; uploadStickers = []; uploadMusicDraft = null; uploadEditor = null;
    if ($("sheetTitle")) $("sheetTitle").textContent = "사진첩";
    if ($("sheetMeta")) $("sheetMeta").textContent = "총 " + S.photos.length + "장";
    body.innerHTML = `
      <button type="button" class="btn btn-pink btn-wide photo-composer-toggle" id="photoUploadToggle" aria-expanded="false" aria-controls="photoUploadBox">📸 새 사진 올리기 <span id="photoToggleArrow">▾</span></button>
      <div class="panel photo-composer hidden" id="photoUploadBox">
        <div class="form-row photo-file-row">
          <label class="btn btn-amber btn-sm file-label" for="photoFile">📁 사진 고르기</label>
          <input type="file" id="photoFile" accept="image/*" class="file-hidden" aria-label="사진 고르기">
          <span class="tiny" id="photoFileName">선택된 사진 없음</span>
        </div>
        <div class="photo-stage-wrap" id="photoEditorHost" style="display:none"></div>
        <div class="sticker-palette" id="pePalette"></div>
        <div class="sticker-tools" id="peTools"></div>
        <div class="form-row mt8"><label for="photoTitle">제목</label><input id="photoTitle" class="field" maxlength="40" placeholder="사진 제목 (짧게)"></div>
        <label class="tiny" for="photoDesc" style="display:block;margin:2px 0 4px;">설명</label>
        <textarea id="photoDesc" class="textarea" maxlength="800" placeholder="사진에 대한 설명을 여러 줄로 적어 보세요."></textarea>
        <div class="form-row mt8"><label for="photoMusicUrl">🎵 음악</label><input id="photoMusicUrl" class="field" type="text" inputmode="url" maxlength="200" placeholder="유튜브 링크를 붙여넣어요" autocomplete="off"></div>
        <div class="tiny" id="photoMusicStatus" style="min-height:16px;margin-bottom:8px;"></div>
        <div class="btn-row"><button type="button" class="btn btn-amber" id="photoUpBtn">사진 올리기</button><span class="tiny">사진은 자동으로 줄여 이 브라우저에 저장돼요.</span></div>
      </div>
      <div class="photo-feed" id="photoGrid"></div>`;

    const box = $("photoUploadBox"), toggle = $("photoUploadToggle");
    toggle.onclick = () => {
      const open = !box.classList.contains("hidden");
      box.classList.toggle("hidden", open);
      toggle.setAttribute("aria-expanded", open ? "false" : "true");
      if ($("photoToggleArrow")) $("photoToggleArrow").textContent = open ? "▾" : "▴";
      if (!open && box.scrollIntoView) setTimeout(() => box.scrollIntoView({ behavior: "smooth", block: "nearest" }), 50);
    };

    let photoMusicTimer = null;
    $("photoFile").onchange = (e) => {
      const f = e.target.files && e.target.files[0];
      e.target.value = "";
      if (!f) return;
      $("photoFileName").textContent = f.name || "사진 선택됨";
      resizeImageFile(f, 600, (dataUrl, w, h) => {
        uploadDraft = { dataUrl, w, h }; uploadStickers = [];
        const host = $("photoEditorHost"); host.style.display = "";
        uploadEditor = mountStickerEditor({ host, palette: $("pePalette"), tools: $("peTools"), dataUrl, w, h, stickers: uploadStickers, onChange: () => {} });
      }, { quality: 0.82 });
    };
    $("photoMusicUrl").addEventListener("input", () => {
      clearTimeout(photoMusicTimer);
      const raw = $("photoMusicUrl").value.trim(), st = $("photoMusicStatus");
      if (!raw) { uploadMusicDraft = null; st.textContent = ""; return; }
      const vid = parseYoutubeId(raw);
      if (!vid) { uploadMusicDraft = null; st.textContent = "유튜브 주소를 확인해 주세요. (youtu.be/... 또는 watch?v=...)"; return; }
      if (uploadMusicDraft && uploadMusicDraft.youtubeId === vid) return;
      st.textContent = "♪ 곡 제목을 확인하는 중...";
      photoMusicTimer = setTimeout(async () => {
        const title = await fetchYoutubeTitle(vid);
        if ($("photoMusicUrl").value.trim() !== raw) return;
        uploadMusicDraft = { youtubeId: vid, url: raw, title: title || ("YouTube 음악 (" + vid + ")") };
        if ($("photoMusicStatus")) $("photoMusicStatus").textContent = "♪ " + uploadMusicDraft.title;
      }, 450);
    });
    $("photoUpBtn").onclick = async () => {
      if (!uploadDraft) { showToast("사진 파일을 먼저 골라 주세요."); return; }
      const btn = $("photoUpBtn"); if (btn.disabled) return;
      const title = $("photoTitle").value.trim() || "내가 올린 사진";
      const desc = $("photoDesc").value.trim();
      const rawUrl = $("photoMusicUrl").value.trim();
      if (rawUrl && !parseYoutubeId(rawUrl)) { showToast("유튜브 링크를 확인해 주세요."); return; }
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
          id: uid(), data: uploadDraft.dataUrl, w: uploadDraft.w, h: uploadDraft.h,
          title, caption: title, desc, stickers: uploadStickers.map(st => Object.assign({}, st)),
          music, date: todayStr()
        });
        persist();
        showToast("사진을 올렸어요!");
        renderPhotoSheet(body);
        return;
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = oldTxt; }
      }
    };
    renderPhotoFeed();
  }

  function renderPhotoFeed() {
    const grid = $("photoGrid"); if (!grid) return;
    if ($("sheetMeta") && currentTab === "photo") $("sheetMeta").textContent = "총 " + S.photos.length + "장";
    grid.innerHTML = "";
    if (!S.photos.length) {
      grid.innerHTML = `<div class="empty-state">아직 사진이 없어요.<br>첫 사진을 올려 보세요!</div>`;
      return;
    }
    S.photos.forEach(ph => {
      const el = document.createElement("article"); el.className = "photo-card"; el.dataset.pid = ph.id;
      const mu = photoMusic(ph), t = photoTitle(ph), d = photoDesc(ph), stCount = photoStickers(ph).length;
      el.innerHTML = `
        <button type="button" class="photo-open" data-open="${esc(ph.id)}" aria-label="${esc(t)} 크게 보기">
          ${photoStageHTML(ph)}
        </button>
        <div class="photo-body">
          <div class="photo-head">
            <button type="button" class="photo-title-btn" data-open="${esc(ph.id)}">${esc(t)}</button>
            <span class="photo-date">${esc(ph.date || "")}</span>
          </div>
          ${d ? `<p class="photo-desc">${esc(d)}</p>` : `<p class="photo-desc empty">설명이 없어요. 크게 보기에서 설명·스티커·음악을 꾸밀 수 있어요.</p>`}
          <div class="photo-tags">
            ${mu ? `<button type="button" class="tag-pill music" data-play="${esc(ph.id)}" data-pmid="${esc(ph.id)}">▶ ♪ ${esc(mu.title)} <span data-pm-state></span></button>` : ""}
            ${stCount ? `<span class="tag-pill">스티커 ${stCount}개</span>` : ""}
          </div>
          <div class="photo-actions">
            <button type="button" class="btn btn-ghost btn-sm" data-open="${esc(ph.id)}">크게 보기</button>
            <button type="button" class="btn btn-danger btn-sm" data-del="${esc(ph.id)}">삭제</button>
          </div>
        </div>`;
      el.querySelectorAll("[data-open]").forEach(b => b.onclick = () => openPhotoModal(ph.id));
      const pb = el.querySelector("[data-play]");
      if (pb) pb.onclick = (e) => { e.stopPropagation(); openPhotoModal(ph.id, { autoplay: true }); };
      el.querySelector("[data-del]").onclick = () => deletePhoto(ph.id);
      grid.appendChild(el);
    });
    updatePhotoMusicBars();
  }

  async function deletePhoto(id) {
    const ok = await confirmAsk("이 사진을 삭제할까요?", { okText: "삭제", danger: true });
    if (!ok) return;
    const i = S.photos.findIndex(x => x.id === id);
    if (i >= 0) S.photos.splice(i, 1);
    if (photoBgm && photoBgm.photoId === id) exitPhotoBgm(false);
    if (photoModal.id === id) closePhotoModal();
    persist();
    if (currentTab === "photo") { if ($("sheetMeta")) $("sheetMeta").textContent = "총 " + S.photos.length + "장"; renderPhotoFeed(); }
    showToast("사진을 삭제했어요.");
  }

  /* ---------- PHOTO MODAL ---------- */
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
      ${d ? `<p class="photo-desc">${esc(d)}</p>` : ""}
      ${mu ? `<div class="modal-music-bar" data-pmid="${esc(ph.id)}">
        <span style="flex:0 0 auto;">🎵</span>
        <span class="mm-title">${esc(mu.title)}</span>
        <span class="mm-state" data-pm-state></span>
        <button type="button" class="btn btn-ghost btn-xs" data-pm-btn>▶ 음악 듣기</button>
      </div>` : ""}
      <div class="btn-row mt12" style="justify-content:flex-end;">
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
      <div class="form-row mt8"><label for="editPhotoTitle">제목</label><input id="editPhotoTitle" class="field" maxlength="40" value="${esc(photoTitle(ph))}"></div>
      <label class="tiny" for="editPhotoDesc" style="display:block;margin:2px 0 4px;">설명</label>
      <textarea id="editPhotoDesc" class="textarea" maxlength="800" placeholder="사진에 대한 설명을 여러 줄로 적어 보세요.">${esc(photoDesc(ph))}</textarea>
      <div class="form-row mt8"><label for="editPhotoMusic">🎵 음악</label><input id="editPhotoMusic" class="field" type="text" inputmode="url" maxlength="200" value="${esc(photoMusic(ph) ? (photoMusic(ph).url || ("https://youtu.be/" + photoMusic(ph).youtubeId)) : "")}" placeholder="유튜브 링크를 붙여넣어요" autocomplete="off"></div>
      <div class="tiny" id="editPhotoMusicStatus" style="min-height:16px;margin-bottom:8px;"></div>
      <div class="btn-row" style="justify-content:flex-end;">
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
        if ($("editPhotoMusic").value.trim() !== raw) return;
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
      if (currentTab === "photo") renderPhotoFeed();
      showToast("사진을 수정했어요!");
    };
  }
  if ($("photoModal")) $("photoModal").addEventListener("click", (e) => { if (e.target === $("photoModal")) closePhotoModal(); });
  if ($("photoModalClose")) $("photoModalClose").onclick = closePhotoModal;

  /* =====================================================================
     DIARY
     ===================================================================== */
  const DIARY_MOODS = [
    ["😊", "설레임"], ["🥰", "행복"], ["😌", "평온"], ["😢", "뻔한 슬픔"], ["🔥", "신남"], ["🌙", "밤"], ["☕", "여유"]
  ];
  function diaryMoodEmoji(m) {
    if (!m) return "😊";
    if (DIARY_MOODS.some(x => x[0] === m)) return m;
    if (m === "smile") return "😊";
    if (m === "cry") return "😢";
    if (m === "surprise") return "😮";
    return "😊";
  }
  let diaryEditId = null, diaryMood = "😊";
  function renderDiarySheet(body) {
    if ($("sheetTitle")) $("sheetTitle").textContent = "일기장";
    if ($("sheetMeta")) $("sheetMeta").textContent = "총 " + S.diary.length + "편";
    const editing = diaryEditId ? S.diary.find(d => d.id === diaryEditId) : null;
    if (editing) diaryMood = diaryMoodEmoji(editing.mood);
    body.innerHTML = `
      <div class="panel diary-editor">
        <div class="card-head"><span class="card-title">${editing ? "✎ 일기 고치기" : "📖 오늘의 일기"}</span><span class="tiny">${editing ? "고친 뒤 저장을 눌러 주세요" : "오늘 있었던 일을 적어 보세요"}</span></div>
        <div class="form-grid2">
          <div><label class="mini-label" for="diaryDate">날짜</label><input id="diaryDate" class="field" type="date" value="${esc(editing ? (editing.date || todayStr()) : todayStr())}"></div>
          <div><label class="mini-label" for="diaryPw">비밀번호 (기본 1234)</label><input id="diaryPw" class="field" type="text" maxlength="12" placeholder="1234" value="${esc(editing ? (editing.pw || "") : "")}"></div>
        </div>
        <div class="tiny" style="margin:0 0 5px 2px;">오늘 기분</div>
        <div class="mood-picks" id="diaryMoodPicks">
          ${DIARY_MOODS.map(([e, l]) => `<button type="button" class="mood-opt${e === diaryMood ? " on" : ""}" data-mood="${e}">${e} ${l}</button>`).join("")}
        </div>
        <div class="form-row"><label for="diaryTitle">제목</label><input id="diaryTitle" class="field" maxlength="60" placeholder="오늘의 제목" value="${esc(editing ? editing.title : "")}"></div>
        <textarea id="diaryBody" class="textarea" maxlength="1200" placeholder="오늘 있었던 일을 적어 보세요.">${esc(editing ? editing.body : "")}</textarea>
        <div class="btn-row mt8">
          <button type="button" class="btn btn-pink" id="diarySaveBtn">${editing ? "수정 저장" : "일기 남기기"}</button>
          ${editing ? `<button type="button" class="btn btn-ghost btn-sm" id="diaryCancelEdit">취소</button>` : ""}
        </div>
      </div>
      <div class="section-label">지난 일기</div>
      <div class="diary-list" id="diaryList"></div>`;

    $$("#diaryMoodPicks .mood-opt").forEach(b => b.onclick = () => {
      diaryMood = b.dataset.mood;
      $$("#diaryMoodPicks .mood-opt").forEach(x => x.classList.toggle("on", x === b));
    });
    if ($("diaryCancelEdit")) $("diaryCancelEdit").onclick = () => { diaryEditId = null; renderSheet("diary"); };
    $("diarySaveBtn").onclick = () => {
      const title = $("diaryTitle").value.trim(), text = $("diaryBody").value.trim();
      const date = $("diaryDate").value || todayStr();
      const pw = $("diaryPw").value.trim() || "1234";
      if (!title || !text) { showToast("제목과 내용을 적어 주세요."); return; }
      if (editing) {
        editing.title = title; editing.body = text; editing.date = date; editing.pw = pw; editing.mood = diaryMood;
        diaryEditId = null;
        showToast("일기를 고쳤어요!");
      } else {
        S.diary.unshift({ id: uid(), date, title, body: text, pw, author: cleanOwnerName(S.profile.name) || "한니발", type: "pickle", mood: diaryMood });
        showToast("일기를 남겼어요!");
      }
      persist();
      renderSheet("diary");
    };
    const list = $("diaryList");
    if (!S.diary.length) { list.innerHTML = `<div class="empty-state">아직 일기가 없어요.<br>첫 일기를 적어 보세요!</div>`; return; }
    S.diary.forEach(d => {
      const el = document.createElement("article"); el.className = "diary-item";
      el.innerHTML = `
        <div class="diary-meta">
          <span class="diary-mood" aria-hidden="true">${diaryMoodEmoji(d.mood)}</span>
          <span class="diary-date">${esc(d.date || "")}</span>
          <span>${esc(cleanOwnerName(d.author) || "한니발")}</span>
          <span class="item-actions">
            <button type="button" class="btn btn-ghost btn-xs" data-edit="${esc(d.id)}">수정</button>
            <button type="button" class="btn btn-danger btn-xs" data-del="${esc(d.id)}">삭제</button>
          </span>
        </div>
        <h3 class="diary-title">${esc(d.title || "")}</h3>
        <p class="diary-text">${esc(d.body || "")}</p>`;
      el.querySelector("[data-edit]").onclick = () => {
        diaryEditId = d.id; diaryMood = diaryMoodEmoji(d.mood); renderSheet("diary");
        try { $("sheetBody").scrollTo({ top: 0, behavior: "smooth" }); } catch {}
      };
      el.querySelector("[data-del]").onclick = async () => {
        if (!(await askPassword(d.pw, "이 일기를 지우려면 비밀번호를 입력해 주세요. (기본 1234)"))) return;
        const i = S.diary.findIndex(x => x.id === d.id); if (i >= 0) S.diary.splice(i, 1);
        if (diaryEditId === d.id) diaryEditId = null;
        persist(); renderSheet("diary"); showToast("일기를 삭제했어요.");
      };
      list.appendChild(el);
    });
  }

  /* =====================================================================
     GUESTBOOK
     ===================================================================== */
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
  function renderGuestbookSheet(body) {
    if ($("sheetTitle")) $("sheetTitle").textContent = "방명록";
    if ($("sheetMeta")) $("sheetMeta").textContent = "총 " + S.guestbook.length + "개";
    body.innerHTML = `
      <div class="panel">
        <div class="card-head"><span class="card-title">✎ 방명록 남기기</span><span class="tiny">인사 한마디 남겨 주세요</span></div>
        <div class="form-grid2">
          <div><label class="mini-label" for="gbNick">닉네임</label><input id="gbNick" class="field" maxlength="20" placeholder="닉네임" value="${esc(cleanOwnerName(S.profile.name) || "")}"></div>
          <div><label class="mini-label" for="gbPw">비밀번호 (비워도 돼요)</label><input id="gbPw" class="field" maxlength="12" placeholder="1234"></div>
        </div>
        <textarea id="gbContent" class="textarea" maxlength="400" placeholder="방명록에 인사 한마디 남겨 주세요."></textarea>
        <div class="btn-row mt8" style="justify-content:space-between;">
          <label class="gb-check"><input type="checkbox" id="gbScrap"> ♡ 스크랩</label>
          <button type="button" class="btn btn-pink btn-sm" id="gbSaveBtn">방명록 남기기</button>
        </div>
      </div>
      <div class="section-label">다녀간 사람들</div>
      <div class="gb-list" id="gbList"></div>`;
    $("gbSaveBtn").onclick = () => {
      const nickname = $("gbNick").value.trim(), content = $("gbContent").value.trim(), pw = $("gbPw").value.trim() || "1234";
      if (!nickname || !content) { showToast("닉네임과 내용을 적어 주세요."); return; }
      const masked = maskContact(content);
      S.guestbook.unshift({ id: uid(), nickname, pw, content: masked.text, date: todayStr() + " " + nowTimeStr(), scrap: $("gbScrap").checked, type: "pickle", mood: "smile", reply: false });
      persist();
      if (masked.masked) showToast("연락처로 보이는 내용은 자동으로 가려서 저장했어요.");
      else showToast("방명록을 남겼어요!");
      renderSheet("guestbook");
    };
    const list = $("gbList");
    if (!S.guestbook.length) { list.innerHTML = `<div class="empty-state">아직 방명록이 없어요.<br>첫 인사를 남겨 보세요!</div>`; return; }
    S.guestbook.forEach(g => {
      const el = document.createElement("article"); el.className = "gb-item";
      el.innerHTML = `
        <div class="gb-meta">
          <span class="gb-author">${esc(g.nickname || "손님")}</span>
          <span class="gb-date">${esc(g.date || "")}</span>
          ${g.scrap ? `<span class="gb-scrap">★ 스크랩</span>` : ""}
          <span class="item-actions"><button type="button" class="btn btn-danger btn-xs" data-del="${esc(g.id)}">삭제</button></span>
        </div>
        <p class="gb-text">${esc(g.content || "")}</p>`;
      el.querySelector("[data-del]").onclick = async () => {
        if (!(await askPassword(g.pw, "이 방명록을 지우려면 비밀번호를 입력해 주세요. (기본 1234)"))) return;
        const i = S.guestbook.findIndex(x => x.id === g.id); if (i >= 0) S.guestbook.splice(i, 1);
        persist(); renderSheet("guestbook"); showToast("방명록을 삭제했어요.");
      };
      list.appendChild(el);
    });
  }

  /* =====================================================================
     SETTINGS (프로필 · 내 방 설정)
     ===================================================================== */
  function renderSettingsSheet(body) {
    if ($("sheetTitle")) $("sheetTitle").textContent = "내 방 설정";
    if ($("sheetMeta")) $("sheetMeta").textContent = "프로필 · 분위기 · 배경";
    const owner = cleanOwnerName(S.profile.name) || "한니발";
    const customChar = getCustomChar();
    const mood = S.room98.mood || "sunset";
    const totalMemories = S.photos.length + S.diary.length + S.guestbook.length;
    body.innerHTML = `
      <div class="section-label">프로필</div>
      <div class="panel">
        <div class="setting-preview-row">
          <div class="profile-photo" id="pfPhotoPreview">${S.profile.avatarMode === "photo" && S.profile.photoData ? `<img src="${esc(S.profile.photoData)}" alt="프로필 사진">` : pickleSVG()}</div>
          <div class="setting-preview-col">
            <div style="font-size:14px;font-weight:800;color:#ffe9c4;" id="pfPreviewName">${esc(owner)}</div>
            <div class="tiny" id="pfPreviewIntro" style="margin-top:2px;">${esc(S.profile.intro || "")}</div>
          </div>
        </div>
        <div class="form-row"><label for="pfRoomName">방 이름</label><input id="pfRoomName" class="field" maxlength="30" value="${esc(S.room98.roomName || "98년 내 방")}" placeholder="98년 내 방"></div>
        <div class="form-row"><label for="pfName">주인 이름</label><input id="pfName" class="field" maxlength="20" value="${esc(owner)}" placeholder="한니발"></div>
        <label class="tiny" for="pfIntro" style="display:block;margin:2px 0 4px;">한 줄 소개</label>
        <textarea id="pfIntro" class="textarea" style="min-height:64px;" maxlength="140" placeholder="방 소개를 적어 보세요.">${esc(S.profile.intro || "")}</textarea>
        <div class="btn-row mt8">
          <button type="button" class="btn btn-amber btn-sm" id="pfSaveBtn">저장</button>
          <label class="btn btn-ghost btn-sm file-label" for="pfPhotoFile">📷 프로필 사진 고르기</label>
          <input type="file" id="pfPhotoFile" accept="image/*" class="file-hidden" aria-label="프로필 사진 고르기">
          ${S.profile.avatarMode === "photo" && S.profile.photoData ? `<button type="button" class="btn btn-ghost btn-sm" id="pfPhotoReset">기본 캐릭터로</button>` : ""}
        </div>
      </div>

      <div class="section-label">방 안의 캐릭터</div>
      <div class="panel">
        <div class="setting-preview-row">
          <div class="setting-thumb" style="width:86px;aspect-ratio:1;margin:0;flex:0 0 auto;">
            ${customChar ? `<img src="${esc(customChar)}" alt="내 캐릭터" style="object-fit:cover;">` : `<div style="padding:8px;">${pickleSVG()}</div>`}
          </div>
          <div class="setting-preview-col">
            <div style="font-size:13px;font-weight:700;color:#ffe9c4;">카니발 (피클)</div>
            <div class="tiny" style="margin-top:2px;">${customChar ? "내가 넣은 캐릭터 사진이 방 안에 서 있어요." : "노을빛에 물든 기본 카니발 그림이 방 안에 서 있어요."}</div>
            <div class="btn-row mt8">
              <label class="btn btn-ghost btn-sm file-label" for="roomCharFile">📷 내 캐릭터 사진 넣기</label>
              <input type="file" id="roomCharFile" accept="image/*" class="file-hidden" aria-label="방 안 캐릭터 사진 고르기">
              ${customChar ? `<button type="button" class="btn btn-ghost btn-sm" id="roomCharReset">기본 카니발로</button>` : ""}
            </div>
          </div>
        </div>
      </div>

      <div class="section-label">방 배경 그림</div>
      <div class="panel">
        <div class="setting-thumb" style="max-width:100%;">
          <img src="${esc(roomBgImg || ROOM_ART_DEFAULT)}" alt="방 배경 미리보기">
        </div>
        <div class="tiny" style="margin-bottom:8px;">${roomBgImg ? "내가 넣은 배경 사진을 쓰는 중이에요." : "기본 노을 지는 방 그림을 쓰는 중이에요."}</div>
        <div class="btn-row">
          <label class="btn btn-ghost btn-sm file-label" for="roomBgFile">📷 내 배경 사진 넣기</label>
          <input type="file" id="roomBgFile" accept="image/*" class="file-hidden" aria-label="방 배경 사진 고르기">
          ${roomBgImg ? `<button type="button" class="btn btn-ghost btn-sm" id="roomBgReset">기본 방 그림으로</button>` : ""}
        </div>
      </div>

      <div class="section-label">방 분위기</div>
      <div class="panel">
        <div class="mood-options">
          <button type="button" class="chip mood-chip${mood === "sunset" ? " active" : ""}" data-mood="sunset">🌇 노을 오후</button>
          <button type="button" class="chip mood-chip${mood === "night" ? " active" : ""}" data-mood="night">🌙 깊은 밤</button>
          <button type="button" class="chip mood-chip${mood === "dawn" ? " active" : ""}" data-mood="dawn">🌅 새벽 블루</button>
        </div>
        <div class="toggle-row mt12">
          <div><div class="tr-title">방 안 이름표 보기</div><div class="tr-sub">텔레비전·공책·오디오·포스터·창가 위에 메뉴 이름표를 띄워요.</div></div>
          <button type="button" class="switch" id="pfHotspotSwitch" role="switch" aria-checked="${S.room98.showHotspots !== false ? "true" : "false"}" aria-label="이름표 보기"></button>
        </div>
      </div>

      <div class="section-label">방문 기록</div>
      <div class="panel">
        <div class="stat-grid">
          <div class="stat-cell"><span>오늘 방문</span><b>${S.visits.today}</b></div>
          <div class="stat-cell"><span>누적 방문</span><b>${(S.visits.total || 0).toLocaleString()}</b></div>
          <div class="stat-cell"><span>저장된 추억</span><b>${totalMemories}</b></div>
        </div>
        <div class="tiny" style="margin-top:9px;line-height:1.6;">사진 ${S.photos.length}장 · 일기 ${S.diary.length}편 · 방명록 ${S.guestbook.length}개 · 남긴 말 ${S.friendSay.length}개<br>모든 내용은 이 브라우저에만 저장돼요.</div>
      </div>`;

    $$(".mood-options .mood-chip", body).forEach(b => b.onclick = () => setMood(b.dataset.mood));

    $("pfSaveBtn").onclick = () => {
      const roomName = $("pfRoomName").value.trim() || "98년 내 방";
      const ownerName = $("pfName").value.trim() || "한니발";
      const intro = $("pfIntro").value.trim();
      S.room98.roomName = roomName;
      S.profile.name = ownerName;
      S.profile.intro = intro;
      persist(); renderRoomHeader();
      renderSheet("settings");
      showToast("내 방 설정을 저장했어요!");
    };
    $("pfPhotoFile").onchange = (e) => {
      const f = e.target.files && e.target.files[0]; e.target.value = "";
      if (!f) return;
      resizeImageSquare(f, 480, (dataUrl) => {
        S.profile.photoData = dataUrl; S.profile.avatarMode = "photo";
        persist(); renderSheet("settings"); showToast("프로필 사진을 바꿨어요!");
      });
    };
    if ($("pfPhotoReset")) $("pfPhotoReset").onclick = () => {
      S.profile.photoData = ""; S.profile.avatarMode = "minimi"; persist(); renderSheet("settings"); showToast("기본 캐릭터로 되돌렸어요!");
    };
    $("roomCharFile").onchange = (e) => {
      const f = e.target.files && e.target.files[0]; e.target.value = "";
      if (!f) return;
      resizeImageSquare(f, 360, (dataUrl) => {
        try { localStorage.setItem(MINIMI_IMG_LS, dataUrl); } catch { showToast("저장 공간이 가득 찼어요."); return; }
        minimiCustomImg = dataUrl;
        S.room.minimi.mode = "custom"; persist(); renderPickle(); renderSheet("settings");
        showToast("내 캐릭터 사진을 방 안에 세웠어요!");
      });
    };
    if ($("roomCharReset")) $("roomCharReset").onclick = () => {
      minimiCustomImg = ""; try { localStorage.removeItem(MINIMI_IMG_LS); } catch {}
      S.room.minimi.mode = "dot"; persist(); renderPickle(); renderSheet("settings");
      showToast("기본 카니발로 되돌렸어요!");
    };
    $("roomBgFile").onchange = (e) => {
      const f = e.target.files && e.target.files[0]; e.target.value = "";
      if (!f) return;
      resizeImageFile(f, 900, (dataUrl) => {
        try { localStorage.setItem(ROOM_BG_IMG_LS, dataUrl); } catch { showToast("저장 공간이 가득 찼어요."); return; }
        roomBgImg = dataUrl; renderRoomBg(); renderSheet("settings");
        showToast("내 배경 사진을 방에 넣었어요!");
      }, { quality: 0.82 });
    };
    if ($("roomBgReset")) $("roomBgReset").onclick = () => {
      roomBgImg = ""; try { localStorage.removeItem(ROOM_BG_IMG_LS); } catch {}
      renderRoomBg(); renderSheet("settings"); showToast("기본 방 그림으로 되돌렸어요!");
    };
    $("pfHotspotSwitch").onclick = () => {
      S.room98.showHotspots = !(S.room98.showHotspots !== false);
      persist(); applyHotspotUI();
      const sw = $("pfHotspotSwitch"); if (sw) sw.setAttribute("aria-checked", S.room98.showHotspots ? "true" : "false");
      showToast(S.room98.showHotspots ? "이름표를 보여 줄게요." : "이름표를 숨겼어요. 방만 조용히 볼 수 있어요.");
    };
  }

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
  const BGM_UNLOCK_HINT = "화면을 한 번 톡 누르면 BGM이 바로 재생돼요 ♪";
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
                else if (bgmState === "photo") { bgmState = "photo_paused"; updateBgmNow(); renderBgmList(); setBgmStatus("사진첩 배경음악이 끝났어요."); }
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
    const el = $("bgmStatus"); if (el) el.textContent = msg || "";
    const st = $("bgmNowState");
    if (st) { const txt = msg || ""; st.textContent = txt || bgmStateLabel(); st.classList.toggle("armed", !!txt && /터치하면/.test(txt)); }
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
    const t = inPhoto ? { title: "사진첩 · " + photoBgm.title } : currentTrack();
    const titleTxt = t ? t.title : "";
    const titleEl = $("bgmTitle");
    if (titleEl) { const txt = inPhoto ? "♪ " + t.title : "♪ " + titleTxt; if (titleEl.textContent !== txt) titleEl.textContent = txt; }
    const nowTitle = $("bgmNowTitle");
    if (nowTitle) nowTitle.textContent = inPhoto ? t.title : titleTxt;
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
    const st = $("bgmNowState");
    if (st && !(($("bgmStatus") || {}).textContent || "")) {
      st.textContent = bgmStateLabel();
      st.classList.toggle("armed", armed);
    }
    updatePhotoMusicBars();
  }
  function renderBgmList() {
    const list = $("bgmList"); if (!list) return;
    const inPhoto = !!(photoBgm && (bgmState === "photo" || bgmState === "photo_paused"));
    list.innerHTML = (inPhoto ? `
      <div class="bgm-item active">
        <button type="button" class="bgm-item-play" id="bgmPhotoReturn"><span class="bgm-item-ico">♪</span><span class="bgm-item-title">[사진첩] ${esc(photoBgm.title)} · 목록으로</span></button>
      </div>` : "") + bgmList.map((t, i) => `
      <div class="bgm-item${!inPhoto && i === bgmIndex ? " active" : ""}">
        <button type="button" class="bgm-item-play" data-idx="${i}"><span class="bgm-item-ico">▶</span><span class="bgm-item-title">${esc(t.title)}</span></button>
        <button type="button" class="bgm-item-del" data-del="${i}" title="삭제" aria-label="곡 삭제">✕</button>
      </div>`).join("");
    const ret = $("bgmPhotoReturn"); if (ret) ret.onclick = () => exitPhotoBgm(true);
    list.querySelectorAll("[data-idx]").forEach(b => b.onclick = () => {
      if (photoBgm) { photoBgm = null; stopYtInternal(); bgmState = "stopped"; bgmLoadedKey = ""; }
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
      setBgmStatus("곡을 삭제했어요.");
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
    const wasHinted = ($("bgmStatus") && $("bgmStatus").textContent === BGM_UNLOCK_HINT);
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
    if ($("bgmStatus") && $("bgmStatus").textContent === BGM_UNLOCK_HINT) setBgmStatus("");
  }

  /* ---------- photo-level BGM ---------- */
  let photoBgm = null;
  function playPhotoBgm(ph) {
    const mu = photoMusic(ph); if (!mu) return;
    const same = !!(photoBgm && photoBgm.vid === mu.youtubeId);
    if (!same) {
      const prevIdx = photoBgm ? photoBgm.prevIndex : bgmIndex;
      const prevWas = photoBgm ? photoBgm.prevWasPlaying : (bgmState === "playing" && bgmPlayingConfirmed);
      photoBgm = { vid: mu.youtubeId, title: mu.title || "사진첩 배경음악", photoId: ph.id, prevIndex: prevIdx, prevWasPlaying: prevWas };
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
    if (wasPhoto && prevWas && resumePrev !== false) { bgmState = "playing"; playBgm(); setBgmStatus("BGM 목록의 이전 곡으로 돌아왔어요."); }
    else if (wasPhoto) setBgmStatus("BGM 목록으로 돌아왔어요.");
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
    $$(".modal-music-bar[data-pmid], .tag-pill.music[data-pmid]").forEach(bar => {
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

  /* ---------- BGM sheet ---------- */
  function renderBgmSheet(body) {
    if ($("sheetTitle")) $("sheetTitle").textContent = "BGM 플레이리스트";
    if ($("sheetMeta")) $("sheetMeta").textContent = "YouTube " + bgmList.length + "곡";
    const inPhoto = !!(photoBgm && (bgmState === "photo" || bgmState === "photo_paused"));
    const cur = inPhoto ? { title: "사진첩 · " + photoBgm.title } : currentTrack();
    body.innerHTML = `
      <div class="panel">
        <div class="bgm-now-card">
          <div class="bgm-now-disc" id="bgmNowDisc" aria-hidden="true"></div>
          <div class="bgm-now-info">
            <div class="bgm-now-label">NOW PLAYING</div>
            <div class="bgm-now-title" id="bgmNowTitle">${esc(cur ? cur.title : "")}</div>
            <div class="bgm-now-state" id="bgmNowState">${esc(bgmStateLabel())}</div>
          </div>
        </div>
        <div class="bgm-controls">
          <button type="button" class="btn btn-amber btn-sm" id="bgmSheetPlay">▶ 재생</button>
          <button type="button" class="btn btn-ghost btn-sm" id="bgmSheetPause">⏸ 일시정지</button>
          <button type="button" class="btn btn-ghost btn-sm" id="bgmSheetStop">■ 정지</button>
          <button type="button" class="btn btn-ghost btn-sm" id="bgmSheetNext">⏭ 다음 곡</button>
        </div>
        <div class="btn-row" style="margin-bottom:10px;">
          <button type="button" class="btn btn-pink btn-sm" id="bgmSheetAdd">＋ 유튜브 링크 추가</button>
          <span class="tiny">유튜브 주소만 재생할 수 있어요 · 저장된 목록은 이 브라우저에 남아요</span>
        </div>
        <div class="bgm-add-row hidden" id="bgmAddRow">
          <input id="bgmUrlInput" class="field" type="text" maxlength="200" placeholder="youtu.be/... 또는 영상 ID" autocomplete="off">
          <button type="button" class="btn btn-amber btn-sm" id="bgmAddSubmit">추가</button>
        </div>
        <div class="bgm-list" id="bgmList"></div>
      </div>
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
    $("bgmSheetNext").onclick = () => { if (photoBgm) exitPhotoBgm(false); bgmState = "playing"; playNextTrack(); };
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
    if ($("sheetMeta")) $("sheetMeta").textContent = "YouTube " + bgmList.length + "곡";
    setBgmStatus("플레이리스트에 추가했어요. 목록에서 눌러 재생해 보세요!");
  }

  /* mini persistent BGM bar controls */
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
        if (bgmAutoPending) nudgeBgmOnUserGesture();
        else if (ytReady && ytPlayer) startYtAudibleAttempt();
        else startYtCurrent();
        return;
      }
      if (bgmState === "stopped") setBgmStatus("");
      playBgm();
    };
    if ($("bgmQuickNext")) $("bgmQuickNext").onclick = () => { bgmUserTouched = true; if (photoBgm) exitPhotoBgm(false); bgmState = "playing"; playNextTrack(); };
    if ($("bgmQuickList")) $("bgmQuickList").onclick = () => showTab("bgm");
  }

  /* =====================================================================
     BOOT
     ===================================================================== */
  function bindDock() {
    $$(".dock-btn").forEach(b => b.onclick = () => showTab(b.dataset.tab));
    if ($("sheetBack")) $("sheetBack").onclick = () => showTab("room");
    if ($("hotspotToggle")) $("hotspotToggle").onclick = () => {
      S.room98.showHotspots = !(S.room98.showHotspots !== false);
      persist(); applyHotspotUI();
      showToast(S.room98.showHotspots ? "이름표를 보여 줄게요." : "이름표를 숨겼어요.");
    };
    $$(".hotspot").forEach(b => b.onclick = () => showTab(b.dataset.tab));
    $$(".view-room .mood-chip").forEach(b => b.onclick = () => setMood(b.dataset.mood));
    if ($("pickleWrap")) {
      $("pickleWrap").addEventListener("click", pokePickle);
      $("pickleWrap").addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pokePickle(); } });
    }
    if ($("friendSayBtn")) $("friendSayBtn").onclick = () => {
      const inp = $("friendSayInput"); const t = inp.value.trim();
      if (!t) { showToast("한마디를 적어 주세요."); return; }
      S.friendSay.unshift({ id: uid(), name: cleanOwnerName(S.profile.name) || "한니발", text: maskContact(t).text, date: todayStr() });
      persist(); inp.value = ""; renderFriendSay(); showToast("한마디를 남겼어요!");
    };
    if ($("friendSayInput")) $("friendSayInput").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); $("friendSayBtn").click(); } });
  }

  function boot() {
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      if ($("photoModal").classList.contains("open")) { closePhotoModal(); return; }
      if ($("askModal").classList.contains("open") && askResolver) { const r = askResolver; askResolver = null; $("askModal").classList.remove("open"); r(null); }
    });
    bindDock();
    bindBgmBar();
    renderRoomHeader();
    initDust();
    renderBgmList();
    updateBgmNow();
    setTimeout(() => { try { showPickleBubble("어서 와요!", 3400); } catch {} }, 650);

    /* autoplay attempt inside the room */
    try { sessionStorage.removeItem("saimaeul_autoplay"); } catch {}
    setTimeout(() => { try { autoplayBgmOnEnter(); } catch {} }, 0);

    /* initial tab from hash */
    const rawHash = decodeURIComponent((location.hash || "").replace(/^#/, "")).trim().toLowerCase();
    if (rawHash && rawHash !== "home") showTab(rawHash);
    else showTab("room");
    window.addEventListener("hashchange", () => {
      const h = decodeURIComponent((location.hash || "").replace(/^#/, "")).trim().toLowerCase();
      showTab(h || "room");
    });
  }

  /* debug / test hook */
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
  window.Room98 = { state: () => S, showTab, setMood, pickleSVG };

  boot();
})();
