/* ===== NSN Messenger v6.0 — 2000년대 초 메신저 감성의 오리지널 리메이크 =====
   - 메인 창: 친구 목록 · 내 상태/상태 메시지 · 그룹 접기 · 즐겨쓰는 메뉴 · 회전 배너
   - 1:1 대화 창: 타이핑 표시 · 자동 답장 · 이모티콘 · 창 흔들기 · 쪽지 · .txt 저장
   - 저장: localStorage["nsn_state_v1"] (서버 연동은 window.NSN_ADAPTER 자리로 다음 단계에)
   - 효과음: public/sfx/nsn-*.mp3 — Freesound CC0 1.0 실제 녹음 (합성 아님)
*/
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const mainWin = $("nsnWindow"), chatWin = $("nsnChatWindow");
  if (!mainWin || !chatWin) return;

  const STORE_KEY = "nsn_state_v1";
  const APP_VERSION = "6.0";

  /* ---------- 상태 정의 ---------- */
  const STATUS = {
    online: { label: "온라인", active: true },
    away: { label: "자리 비움", active: true },
    busy: { label: "다른 용무 중", active: true },
    dnd: { label: "바쁨", active: true },
    brb: { label: "곧 돌아옴", active: true },
    offline: { label: "오프라인", active: false },
  };
  const statusLabel = (s) => (STATUS[s] || STATUS.online).label;
  const isOnline = (s) => !!(STATUS[s] || STATUS.online).active;

  /* ---------- 기본(시드) 데이터 ---------- */
  function seedState() {
    const now = Date.now();
    return {
      version: 1,
      me: { name: "한니발", status: "online", message: "오늘도 평화로운 98년 데스크탑" },
      groups: [
        { id: "g_school", name: "학교", collapsed: false },
        { id: "g_town", name: "동네 친구", collapsed: false },
      ],
      contacts: [
        { id: "c_dream", name: "(*)꿈을 이루어 주소서(*)", email: "dream@nsn.co.kr", groupId: "g_school", status: "online", message: "오늘도 도서관 3층 자리 맡아둠 ㅋㅋ" },
        { id: "c_why", name: "왜 사냐건 웃지요", email: "whysoserious@nsn.co.kr", groupId: "g_school", status: "away", message: "점심 먹고 나른한 오후" },
        { id: "c_pcbang", name: "PC방 카운터 알바중", email: "pcbang_3@nsn.co.kr", groupId: "g_school", status: "busy", message: "3번 자리 정리 중 · 1시간 1,000원" },
        { id: "c_radio", name: "새벽 라디오 듣는 중", email: "night_radio@nsn.co.kr", groupId: "g_school", status: "online", message: "새벽 2시 라디오 켜 둔 사람" },
        { id: "c_freestyle", name: "프리스타일 들으면서", email: "freestyle_64mb@nsn.co.kr", groupId: "g_school", status: "offline", message: "MP3 64MB 꽉 채웠다 · 128kbps" },
        { id: "c_hardwork", name: "열심히.부지런히.놀자^^", email: "playhard@nsn.co.kr", groupId: "g_school", status: "offline", message: "놀 때는 진짜 열심히 놀기" },
        { id: "c_retro", name: "레트로 감성", email: "retro98@nsn.co.kr", groupId: "g_school", status: "offline", message: "배경음악 찾는 중" },
        { id: "c_snack", name: "분식집 사장님 아들", email: "tteokbokki@nsn.co.kr", groupId: "g_town", status: "online", message: "떡볶이 사리 추가는 사랑입니다" },
        { id: "c_arcade", name: "오락실 고수", email: "arcade_2f@nsn.co.kr", groupId: "g_town", status: "away", message: "인형뽑기 3번 도전 중" },
        { id: "c_soccer", name: "골목길 축구왕", email: "soccer_king@nsn.co.kr", groupId: "g_town", status: "brb", message: "저녁 6시에 놀이터에서 봐" },
        { id: "c_pager", name: "삐삐 요정", email: "pager_016@nsn.co.kr", groupId: "g_town", status: "offline", message: "삐삐 치면 콜백 해 드려요" },
      ],
      chats: {},
      notes: [
        { id: "n_welcome", dir: "in", contactId: "c_dream", fromName: "(*)꿈을 이루어 주소서(*)", toName: "한니발", text: "안녕! NSN Messenger 6.0에 온 걸 환영해 ㅎㅎ\n친구 이름을 누르면 대화가 열리고, 오프라인 친구에게는 쪽지를 남길 수 있어!", ts: now - 3600000, unread: true },
      ],
      settings: { sounds: true, nudgeSound: true, autoReply: true },
      meta: { activeChatId: null, activeTab: "friends", notesBox: "in", updatedAt: 0 },
    };
  }

  const uid = (p) => p + "_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const meName = () => (state.me.name || "").trim() || "나";

  /* ---------- 저장소 계층 (localStorage) — 다음 단계에서 서버 어댑터로 교체/병행 ---------- */
  function normalizeState(data, base) {
    const out = base;
    if (!data || typeof data !== "object") return out;
    if (data.me && typeof data.me === "object") {
      if (typeof data.me.name === "string") out.me.name = data.me.name;
      if (STATUS[data.me.status]) out.me.status = data.me.status;
      if (typeof data.me.message === "string") out.me.message = data.me.message;
    }
    if (Array.isArray(data.groups) && data.groups.length) {
      const gs = data.groups.filter((g) => g && g.id && typeof g.name === "string")
        .map((g) => ({ id: String(g.id), name: String(g.name), collapsed: !!g.collapsed }));
      if (gs.length) out.groups = gs;
    }
    if (Array.isArray(data.contacts)) {
      const gids = new Set(out.groups.map((g) => g.id));
      out.contacts = data.contacts.filter((c) => c && c.id && typeof c.name === "string").map((c) => ({
        id: String(c.id),
        name: String(c.name),
        email: typeof c.email === "string" ? c.email : "",
        groupId: gids.has(c.groupId) ? c.groupId : out.groups[0].id,
        status: STATUS[c.status] ? c.status : "offline",
        message: typeof c.message === "string" ? c.message : "",
        createdAt: Number(c.createdAt) || Date.now(),
      }));
    }
    if (data.chats && typeof data.chats === "object") {
      out.chats = {};
      Object.keys(data.chats).forEach((k) => {
        if (!Array.isArray(data.chats[k])) return;
        out.chats[k] = data.chats[k].filter((m) => m && typeof m.text === "string").map((m) => ({
          from: (m.from === "me" || m.from === "them" || m.from === "system") ? m.from : "them",
          text: String(m.text),
          ts: Number(m.ts) || Date.now(),
        }));
      });
    }
    if (Array.isArray(data.notes)) {
      out.notes = data.notes.filter((n) => n && typeof n.text === "string").map((n) => ({
        id: String(n.id || uid("n")),
        dir: n.dir === "out" ? "out" : "in",
        contactId: String(n.contactId || ""),
        fromName: String(n.fromName || ""),
        toName: String(n.toName || ""),
        text: String(n.text),
        ts: Number(n.ts) || Date.now(),
        unread: !!n.unread,
      }));
    }
    if (data.settings && typeof data.settings === "object") {
      out.settings.sounds = data.settings.sounds !== false;
      out.settings.nudgeSound = data.settings.nudgeSound !== false;
      out.settings.autoReply = data.settings.autoReply !== false;
    }
    if (data.meta && typeof data.meta === "object") {
      if (typeof data.meta.activeChatId === "string") out.meta.activeChatId = data.meta.activeChatId;
      if (["friends", "notes", "sound", "info"].includes(data.meta.activeTab)) out.meta.activeTab = data.meta.activeTab;
      if (["in", "out"].includes(data.meta.notesBox)) out.meta.notesBox = data.meta.notesBox;
    }
    return out;
  }

  const NSNStorage = {
    key: STORE_KEY,
    load() {
      const base = seedState();
      let raw = null;
      try { raw = localStorage.getItem(STORE_KEY); } catch { return base; }
      if (!raw) return base;
      try { return normalizeState(JSON.parse(raw), base); } catch { return base; }
    },
    save(s) {
      try {
        s.meta.updatedAt = Date.now();
        localStorage.setItem(STORE_KEY, JSON.stringify(s));
        return true;
      } catch { return false; }
    },
    reset() { try { localStorage.removeItem(STORE_KEY); } catch {} },
  };
  window.NSNStorage = NSNStorage;

  let state = NSNStorage.load();
  const saveState = () => NSNStorage.save(state);

  /* ---------- 앱 런타임 상태 ---------- */
  const app = {
    open: false,
    chatOpen: false,
    minimized: false,
    currentChatId: state.meta.activeChatId || null,
    tab: state.meta.activeTab || "friends",
    notesBox: state.meta.notesBox || "in",
    editingId: null,
    deleteArmed: false,
    bannerIdx: 0,
    bannerTimer: null,
    typingTimer: null,
    replyTimers: new Set(),
    toastTimer: null,
    shakeTimer: null,
    deleteResetTimer: null,
    lastNudgeAt: 0,
    lastReplyAt: 0,
    lastSoundPlayed: "",
    lastSoundBlocked: "",
    lastReplyText: "",
  };
  if (!getContact(app.currentChatId)) app.currentChatId = null;

  const taskBtn = $("taskNsnBtn");
  const contactListEl = $("nsnContactList");
  const chatLogEl = $("nsnChatLog");
  const typingEl = $("nsnChatTyping");
  const chatInputEl = $("nsnChatInput");
  const chatTitleEl = $("nsnChatTitle");
  const menuPopEl = $("nsnMenuPop");
  const toastEl = $("nsnToast");

  /* ---------- 공통 유틸 ---------- */
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  }
  function fmtTime(ts) {
    const d = new Date(Number(ts) || Date.now());
    return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
  }
  function stamp() {
    const d = new Date();
    const p = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}_${p(d.getHours())}${p(d.getMinutes())}`;
  }
  function getContact(id) { return id ? state.contacts.find((c) => c.id === id) || null : null; }
  function getGroup(id) { return state.groups.find((g) => g.id === id) || null; }
  function contactsOf(groupId) { return state.contacts.filter((c) => c.groupId === groupId); }

  /* ---------- 아바타 (오리지널 버디) ---------- */
  function buddySvg(status) {
    const active = isOnline(status);
    let body = "#5ccf72", dark = "#1c5c31", hi = "#c4f5cd";
    if (!active) { body = "#aab2c3"; dark = "#596173"; hi = "#dde1ea"; }
    else if (status === "away") { body = "#8dd18a"; dark = "#2e6a3c"; hi = "#d8f4d6"; }
    else if (status === "busy" || status === "dnd") { body = "#63c98a"; dark = "#1f5a3a"; hi = "#cdf2db"; }
    else if (status === "brb") { body = "#74cf96"; dark = "#22613f"; hi = "#d4f2e0"; }
    const eyes = active
      ? `<circle cx="9" cy="11.2" r="1.9" fill="#fff"/><circle cx="15" cy="11.2" r="1.9" fill="#fff"/><circle cx="9.25" cy="11.55" r="0.95" fill="#10233f"/><circle cx="15.25" cy="11.55" r="0.95" fill="#10233f"/>`
      : `<path d="M7.5 11.6 h2.8 M13.7 11.6 h2.8" stroke="#3f4656" stroke-width="1.25" stroke-linecap="round" fill="none"/>`;
    const mouth = active
      ? `<path d="M8.6 15 Q12 17.7 15.4 15" stroke="${dark}" stroke-width="1.15" fill="none" stroke-linecap="round"/>`
      : `<path d="M9.4 16 h5.2" stroke="#3f4656" stroke-width="1.15" stroke-linecap="round" fill="none"/>`;
    return `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12.5" r="10.6" fill="#ffffff" opacity=".85"/><circle cx="12" cy="12.5" r="9.5" fill="${dark}"/><circle cx="12" cy="12.5" r="7.9" fill="${body}"/><ellipse cx="8.3" cy="7.9" rx="2.6" ry="1.6" fill="${hi}"/>${eyes}${mouth}</svg>`;
  }

  /* ---------- 효과음 (실제 녹음 CC0 / 합성 아님) ---------- */
  const SFX = {
    online: { src: "/sfx/nsn-online.mp3", vol: 0.55 },
    msg: { src: "/sfx/nsn-msg.mp3", vol: 0.78 },
    nudge: { src: "/sfx/nsn-nudge.mp3", vol: 0.85 },
    note: { src: "/sfx/nsn-note.mp3", vol: 0.7 },
  };
  function soundsAllowed(kind, force) {
    if (window.__win98Muted) return false;
    if (typeof window.isSfxOn === "function" && !window.isSfxOn()) return false;
    if (!force) {
      if (!state.settings.sounds) return false;
      if (kind === "nudge" && !state.settings.nudgeSound) return false;
    }
    return true;
  }
  function playSfx(kind, force) {
    const def = SFX[kind];
    if (!def) return false;
    if (!soundsAllowed(kind, force)) { app.lastSoundBlocked = kind; return false; }
    try {
      const a = new Audio(def.src);
      a.preload = "auto";
      a.volume = def.vol;
      app.lastSoundPlayed = kind;
      const p = a.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
      try { window.__nsnLastAudio = a; } catch {}
      return true;
    } catch { return false; }
  }

  /* ---------- 토스트 (오른쪽 아래에서 슬라이드 업) ---------- */
  function showToast(text, sub) {
    if (!toastEl) return;
    const txt = $("nsnToastTxt");
    if (txt) txt.innerHTML = escapeHtml(text) + (sub ? `<span class="nsn-toast-sub">${escapeHtml(sub)}</span>` : "");
    toastEl.classList.add("show");
    clearTimeout(app.toastTimer);
    app.toastTimer = setTimeout(() => toastEl.classList.remove("show"), 3600);
  }
  function hideToast() { if (toastEl) toastEl.classList.remove("show"); }

  /* ---------- 내 상태 ---------- */
  function applyMe(syncInputs) {
    const st = state.me.status || "online";
    const lbl = $("nsnMyStateLabel");
    if (lbl) lbl.textContent = "(" + statusLabel(st) + ")";
    const av = $("nsnAvatarMe");
    if (av) av.innerHTML = buddySvg(st);
    if (syncInputs) {
      const ni = $("nsnNickInput"), mi = $("nsnMyMsgInput"), ss = $("nsnStatusSel");
      if (ni && document.activeElement !== ni) ni.value = state.me.name || "";
      if (mi && document.activeElement !== mi) mi.value = state.me.message || "";
      if (ss) ss.value = STATUS[st] ? st : "online";
    }
  }

  /* ---------- 친구 목록 렌더 ---------- */
  function renderContacts() {
    if (!contactListEl) return;
    const frag = [];
    state.groups.forEach((g) => {
      const cs = contactsOf(g.id);
      const activeCount = cs.filter((c) => isOnline(c.status)).length;
      const sorted = cs.slice().sort((a, b) => (isOnline(b.status) ? 1 : 0) - (isOnline(a.status) ? 1 : 0));
      frag.push(`<button type="button" class="nsn-group-head${g.collapsed ? " collapsed" : ""}" data-group="${escapeHtml(g.id)}" aria-expanded="${g.collapsed ? "false" : "true"}"><span class="nsn-group-chev">▾</span><span>${escapeHtml(g.name)} <span class="nsn-group-count">(${activeCount}/${cs.length})</span></span></button>`);
      if (!g.collapsed) {
        if (!sorted.length) frag.push(`<div class="nsn-group-empty">아직 대화 상대가 없어요. [＋ 대화 상대 추가]로 초대해 보세요.</div>`);
        sorted.forEach((c) => {
          const st = STATUS[c.status] ? c.status : "offline";
          const active = app.currentChatId === c.id ? " active" : "";
          const off = isOnline(st) ? "" : " offline";
          frag.push(`<button type="button" class="nsn-row${active}${off}" data-contact="${escapeHtml(c.id)}"><span class="nsn-row-ico">${buddySvg(st)}</span><span class="nsn-row-main"><span class="nsn-row-line1"><b class="nsn-row-name">${escapeHtml(c.name)}</b><span class="nsn-row-state st-${st}">(${statusLabel(st)})</span></span><span class="nsn-row-msg">${escapeHtml(c.message || "")}</span></span></button>`);
        });
      }
    });
    contactListEl.innerHTML = frag.join("");
  }

  function toggleGroup(groupId) {
    const g = getGroup(groupId);
    if (!g) return;
    g.collapsed = !g.collapsed;
    saveState();
    renderContacts();
  }

  /* ---------- 쪽지함 ---------- */
  function unreadCount() { return state.notes.filter((n) => n.dir === "in" && n.unread).length; }
  function updateBadge() {
    const n = unreadCount();
    const b = $("nsnNoteBadge");
    if (b) { b.textContent = String(n); b.classList.toggle("hidden", n <= 0); }
    const sum = $("nsnNotesSummary");
    if (sum) sum.textContent = `받은 ${state.notes.filter((x) => x.dir === "in").length} · 보낸 ${state.notes.filter((x) => x.dir === "out").length}`;
  }
  function renderNotes() {
    const box = $("nsnNoteList");
    if (!box) return;
    const inTab = $("nsnNotesInTab"), outTab = $("nsnNotesOutTab");
    if (inTab) inTab.classList.toggle("active", app.notesBox === "in");
    if (outTab) outTab.classList.toggle("active", app.notesBox === "out");
    const items = state.notes.filter((n) => n.dir === app.notesBox).slice().sort((a, b) => b.ts - a.ts);
    if (!items.length) {
      box.innerHTML = `<div class="nsn-empty">${app.notesBox === "in" ? "받은 쪽지가 없어요." : "보낸 쪽지가 없어요."}<br>대화 창에서 [쪽지] 버튼을 눌러 쪽지를 남겨 보세요.</div>`;
    } else {
      box.innerHTML = items.map((n) => {
        const who = app.notesBox === "in" ? (n.fromName || "알 수 없음") : (n.toName || "알 수 없음");
        const head = (app.notesBox === "in" ? "보낸 사람: " : "받는 사람: ") + who;
        const un = n.dir === "in" && n.unread;
        return `<button type="button" class="nsn-note-item${un ? " unread" : ""}" data-note="${escapeHtml(n.id)}"><span class="nsn-note-item-head">${un ? '<span class="nsn-note-new">NEW</span>' : ""}<span class="who">${escapeHtml(head)}</span><span class="when">${fmtTime(n.ts)}</span></span><span class="nsn-note-item-body">${escapeHtml(n.text)}</span></button>`;
      }).join("");
    }
    updateBadge();
  }
  function openNote(noteId) {
    const n = state.notes.find((x) => x.id === noteId);
    if (!n) return;
    if (n.unread) { n.unread = false; saveState(); renderNotes(); }
  }
  function setNotesBox(box) {
    app.notesBox = box === "out" ? "out" : "in";
    state.meta.notesBox = app.notesBox;
    saveState();
    renderNotes();
  }

  /* ---------- 알림·소리 설정 ---------- */
  function syncSettingsUI() {
    const s = state.settings;
    const a = $("nsnSetSounds"), b = $("nsnSetNudge"), c = $("nsnSetAutoReply");
    if (a) a.checked = !!s.sounds;
    if (b) b.checked = !!s.nudgeSound;
    if (c) c.checked = !!s.autoReply;
  }

  /* ---------- 탭 전환 ---------- */
  function switchTab(tab) {
    const tabs = ["friends", "notes", "sound", "info"];
    if (!tabs.includes(tab)) tab = "friends";
    app.tab = tab;
    state.meta.activeTab = tab;
    saveState();
    document.querySelectorAll(".nsn-tab").forEach((b) => {
      const on = b.dataset.nsnTab === tab;
      b.classList.toggle("active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    const map = { friends: "nsnPanelFriends", notes: "nsnPanelNotes", sound: "nsnPanelSound", info: "nsnPanelInfo" };
    Object.keys(map).forEach((k) => {
      const p = $(map[k]);
      if (p) p.classList.toggle("hidden", k !== tab);
    });
    if (tab === "notes") renderNotes();
    if (tab === "sound") syncSettingsUI();
  }

  /* ---------- 채팅 ---------- */
  function pushMsg(contactId, from, text) {
    if (!state.chats[contactId]) state.chats[contactId] = [];
    const m = { from, text: String(text), ts: Date.now() };
    state.chats[contactId].push(m);
    return m;
  }
  function ensureWelcome(c) {
    if (!state.chats[c.id]) state.chats[c.id] = [];
    if (!state.chats[c.id].length) {
      pushMsg(c.id, "system", `${c.name}님과의 대화를 시작합니다.`);
      if (!isOnline(c.status)) pushMsg(c.id, "system", `${c.name}님은 지금 오프라인입니다. 메시지는 쪽지로 남겨 보세요.`);
      saveState();
    }
  }

  /* 이모티콘 렌더링 */
  const EMOJI_LIST = [":)", ":D", ";P", "T_T", "^o^", "(L)", "-_-", ">_<", "ㅎㅎ", "^^"];
  const EMOJI_CHAR = { ":)": "🙂", ":D": "😄", ";P": "😜", ";p": "😜", "T_T": "😭", "^o^": "😆", "(L)": "❤️", "-_-": "😑", ">_<": "😣" };
  const EMO_RE = /(:D|:\)|;P|;p|T_T|\^o\^|\(L\)|-_-|>_<|(?:ㅎㅎ)+|\^\^)/g;
  function renderEmo(text) {
    const s = String(text);
    let out = "", last = 0, m;
    EMO_RE.lastIndex = 0;
    while ((m = EMO_RE.exec(s))) {
      out += escapeHtml(s.slice(last, m.index));
      const tok = m[0];
      if (EMOJI_CHAR[tok]) out += `<span class="nsn-emo">${EMOJI_CHAR[tok]}</span>`;
      else if (tok.indexOf("ㅎ") === 0) out += `<span class="nsn-ha">${escapeHtml(tok)}</span>`;
      else if (tok === "^^") out += `<span class="nsn-ha nsn-ha2">^^</span>`;
      else out += escapeHtml(tok);
      last = m.index + tok.length;
    }
    out += escapeHtml(s.slice(last));
    return out;
  }

  function renderChatHeader(c) {
    if (!c) return;
    if (chatTitleEl) chatTitleEl.textContent = c.name + "님과의 대화";
    const pst = $("nsnChatPeerStatus");
    if (pst) { pst.textContent = "(" + statusLabel(c.status) + ")"; pst.className = "nsn-chat-peer-status" + (isOnline(c.status) ? "" : " st-offline"); }
    const pm = $("nsnChatPeerMsg");
    if (pm) pm.textContent = c.message ? "· " + c.message : "";
    const pi = $("nsnChatPeerIcon");
    if (pi) pi.innerHTML = buddySvg(c.status);
    const cnt = $("nsnChatFootCount");
    if (cnt) cnt.textContent = `${(state.chats[c.id] || []).length}개 메시지 · ${fmtTime(Date.now())}`;
    if (chatInputEl) chatInputEl.placeholder = isOnline(c.status) ? "메시지를 입력하세요" : "오프라인 친구 · 메시지 또는 쪽지 보내기";
    const ei = $("nsnChatIcon");
    if (ei) ei.src = "/icons/nsn-16.png";
  }

  function renderMessages(c) {
    if (!c || !chatLogEl) return;
    const arr = state.chats[c.id] || [];
    const icon = buddySvg(c.status);
    chatLogEl.innerHTML = arr.map((m) => {
      if (m.from === "system") return `<div class="nsn-sys">${escapeHtml(m.text)}</div>`;
      const t = `<span class="nsn-time">${fmtTime(m.ts)}</span>`;
      if (m.from === "me") return `<div class="nsn-line nsn-line-me"><div class="nsn-bubble nsn-bubble-me">${renderEmo(m.text)}${t}</div></div>`;
      return `<div class="nsn-line nsn-line-them"><span class="nsn-line-ico">${icon}</span><div class="nsn-bubble nsn-bubble-them">${renderEmo(m.text)}${t}</div></div>`;
    }).join("");
    chatLogEl.scrollTop = chatLogEl.scrollHeight;
    const cnt = $("nsnChatFootCount");
    if (cnt) cnt.textContent = `${arr.length}개 메시지`;
  }

  function showTyping() { if (typingEl) typingEl.hidden = false; }
  function hideTyping() { if (typingEl) typingEl.hidden = true; }
  function hideEmojiPop() { const p = $("nsnEmojiPop"); if (p) p.hidden = true; }

  function openChat(contactId, fromRestore) {
    const c = getContact(contactId);
    if (!c) return;
    app.currentChatId = c.id;
    state.meta.activeChatId = c.id;
    ensureWelcome(c);
    app.chatOpen = true;
    app.restoreChatId = c.id;
    if (!app.open) {
      mainWin.classList.add("open");
      mainWin.classList.remove("minimized", "hidden-win");
      app.open = true;
    }
    document.body.classList.add("nsn-window-open");
    chatWin.classList.add("open");
    chatWin.classList.remove("minimized", "hidden-win");
    if (!fromRestore) hideTyping();
    hideEmojiPop();
    renderChatHeader(c);
    renderMessages(c);
    renderContacts();
    setTaskVisible(true); setTaskPressed(true);
    app.minimized = false;
    if (!fromRestore && window.bringToFront) window.bringToFront(chatWin);
    saveState();
    ensureBannerTimer();
  }

  function hideChat() {
    chatWin.classList.remove("open", "nsn-shaking");
    app.chatOpen = false;
    app.restoreChatId = null;
    hideTyping(); hideEmojiPop();
    const ns = $("nsnNoteSheet"); if (ns) ns.hidden = true;
    if (app.open) setTaskPressed(true);
    renderContacts();
  }

  function scheduleTypingAndReply(contactId, userText) {
    clearTimeout(app.typingTimer);
    app.typingTimer = setTimeout(() => {
      if (app.currentChatId === contactId && app.chatOpen) showTyping();
    }, 150);
    const delay = 1000 + Math.floor(Math.random() * 650);
    const t = setTimeout(() => {
      app.replyTimers.delete(t);
      if (app.currentChatId !== contactId) return;
      hideTyping();
      const c = getContact(contactId);
      if (!c) return;
      const reply = pickReply(c, userText);
      pushMsg(contactId, "them", reply);
      app.lastReplyAt = Date.now();
      app.lastReplyText = reply;
      saveState();
      if (app.chatOpen) {
        renderChatHeader(c);
        renderMessages(c);
        playSfx("msg");
      } else {
        showToast(`[${c.name}]님이 메시지를 보냈습니다.`, reply.slice(0, 34));
        playSfx("msg");
        renderContacts();
      }
    }, delay);
    app.replyTimers.add(t);
  }

  function sendMessage() {
    if (!chatInputEl) return;
    const text = chatInputEl.value.trim();
    const c = getContact(app.currentChatId);
    if (!text || !c) return;
    pushMsg(c.id, "me", text);
    chatInputEl.value = "";
    hideEmojiPop();
    saveState();
    renderChatHeader(c);
    renderMessages(c);
    callAdapter("sendMessage", c, text);
    if (!isOnline(c.status)) {
      const tip = "오프라인 상태예요. 상단 [쪽지] 버튼으로 쪽지를 남겨 보세요.";
      const arr = state.chats[c.id] || [];
      if (!arr.some((m) => m.from === "system" && m.text === tip)) {
        pushMsg(c.id, "system", tip);
        saveState();
        renderMessages(c);
      }
      return;
    }
    if (!state.settings.autoReply) return;
    scheduleTypingAndReply(c.id, text);
  }

  function doNudge() {
    const c = getContact(app.currentChatId);
    if (!c) return;
    if (!app.chatOpen) return;
    chatWin.classList.remove("nsn-shaking");
    void chatWin.offsetWidth; /* 애니메이션 재시작 */
    chatWin.classList.add("nsn-shaking");
    clearTimeout(app.shakeTimer);
    app.shakeTimer = setTimeout(() => chatWin.classList.remove("nsn-shaking"), 760);
    app.lastNudgeAt = Date.now();
    playSfx("nudge");
    pushMsg(c.id, "system", "상대방의 대화창을 흔들었습니다!");
    saveState();
    renderChatHeader(c);
    renderMessages(c);
    callAdapter("nudge", c);
    if (isOnline(c.status) && state.settings.autoReply && Math.random() < 0.7) {
      const lines = [
        "ㅋㅋㅋㅋ 흔들지 마~ 깜짝이야!",
        "으악! 창이 흔들려~ ㅋㅋㅋ",
        "놀랐잖아 ㅋㅋㅋ 지금 음악 듣고 있었어 ^^",
        "똑똑똑! 나 여기 있어 ㅎㅎ",
      ];
      const reply = lines[Math.floor(Math.random() * lines.length)];
      const t = setTimeout(() => {
        app.replyTimers.delete(t);
        if (app.currentChatId !== c.id) return;
        hideTyping();
        const cc = getContact(c.id);
        if (!cc) return;
        pushMsg(c.id, "them", reply);
        app.lastReplyAt = Date.now();
        app.lastReplyText = reply;
        saveState();
        if (app.chatOpen) { renderChatHeader(cc); renderMessages(cc); playSfx("msg"); }
      }, 1100 + Math.floor(Math.random() * 500));
      app.replyTimers.add(t);
    }
  }

  /* ---------- 자동 답장 문구 ---------- */
  const GENERIC_REPLIES = [
    "ㅋㅋㅋ 진짜? 대박이다",
    "나도 그 생각 했어 ㅋㅋㅋ",
    "잠깐만, 지금 좋은 노래 나와서 듣는 중 ㅎㅎ",
    "오늘 뭐 해? 나는 숙제 좀 하다 말고 놀고 있어 ㅋㅋ",
    "ㅎㅎㅎ 그거 어디서 봤어? 나한테도 알려 줘",
    "아 진짜 오랜만이다 ㅠㅠ 요즘 잘 지내지?",
    "메신저 하다가 엄마한테 등짝 맞을 뻔 ㅋㅋㅋ",
    "오늘 저녁에 PC방 갈래? 1시간 1,000원이야 :D",
    "주말에 놀이터에서 만나자! 늦으면 5분만 기다려 줌 ㅎ",
    "대박 ㅋㅋㅋ 이모티콘 좀 더 보내 줘 ^^",
  ];
  const PERSONAL_REPLIES = {
    c_dream: [
      "도서관 3층 창가 자리 비워 뒀어 ㅎㅎ 이리 와!",
      "오늘 시험 끝나고 떡볶이 먹으러 갈래? :D",
      "공부는 무슨 ㅋㅋㅋ 일단 그 자리만 지키고 있어 T_T",
      "꿈은 이루어진다 ^^ 아자아자!",
    ],
    c_why: [
      "웃으면 복이 온다더니 ㅋㅋㅋ 오늘도 웃는 중",
      "점심 뭐 먹었어? 나는 아직도 고민 중 ㅠㅠ",
      "세상은 넓고 할 일은 많은데 나는 누워 있다 ㅎㅎ",
      "그렇게 물으면 내가 뭐라 대답해야 돼 ㅋㅋㅋ",
    ],
    c_pcbang: [
      "3번 자리 지금 비어 있어! 빨리 와서 앉아 ㅋㅋ",
      "오늘 1시간 1,000원! 2시간 끊으면 콜라 서비스 ^^",
      "손님 와서 이따 답장할게 ㅠㅠ",
      "피시방에서 숙제하면 집중 잘 돼 :D",
    ],
    c_radio: [
      "지금 라디오에서 신청곡 나오는 중이야 ㅎㅎ",
      "새벽 2시에 듣는 라디오가 제일 좋아 ^^",
      "이 노래 알아? 2001년에 엄청 유행했잖아 :D",
      "심야 라디오 사연 보내면 소개해 줄게 ㅋㅋ",
    ],
    c_freestyle: [
      "MP3 64MB에 프리스타일 디스코 꽉 채웠어 ㅎㅎ",
      "지금 이어폰 끼고 듣는 중이야 ^^",
      "나중에 CD 구워서 빌려줄게 :D",
      "128kbps라도 이 맛이야 ㅋㅋㅋ",
    ],
    c_hardwork: [
      "놀 때는 진짜 열심히 놀아야 해 ^^",
      "공부 끝나고 놀이터에서 봐 ㅎㅎ",
      "오늘도 부지런히 놀 준비 완료 :D",
      "열심히.부지런히.놀자! 이게 내 좌우명 ㅋㅋ",
    ],
    c_retro: [
      "그 시절 노래 찾고 있었어 ㅎㅎ 추천해 줄게",
      "레트로 감성은 영원하다 ^^",
      "옛날 배경음악 듣다가 눈물 날 뻔 T_T",
      "이모티콘도 옛날 거 쓰자 ㅋㅋㅋ :D",
    ],
    c_snack: [
      "떡볶이 사리 추가는 사랑이에요 ^^",
      "순대 한 접시 서비스로 챙겨 줄게 ㅎㅎ",
      "지금 김말이 막 튀겨 나왔어 :D",
      "매워도 참아야 한다니까 ㅋㅋㅋ",
    ],
    c_arcade: [
      "인형뽑기 3번째 도전 중인데 조금만 더 가면 돼!",
      "오락실 2층에서 한 판 어때? :D",
      "오늘 경품으로 미니 인형 걸려 있어 ㅎㅎ",
      "동전 좀 바꿔 와 ㅋㅋㅋ",
    ],
    c_soccer: [
      "저녁 6시에 놀이터에서 봐! 늦으면 내가 뛴다 ㅎㅎ",
      "오늘 골 넣기 성공하면 아이스크림 쏜다 :D",
      "공 차는 거 오랜만이야 ^^",
      "골키퍼는 내가 할게! ㅋㅋㅋ",
    ],
    c_pager: [
      "삐삐 쳤으니까 콜백 해 드릴게요 ㅎㅎ",
      "016-0000 번호 기억해 둬 ^^",
      "공중전화에서 연락 줄게 ㅋㅋㅋ",
      "삐삐 배터리 다 됐어 T_T",
    ],
  };
  const lastReplyCache = {};
  function pick(arr, key) {
    if (!arr || !arr.length) return "";
    if (arr.length === 1) return arr[0];
    let v = "", tries = 0;
    do {
      v = arr[Math.floor(Math.random() * arr.length)];
      tries++;
    } while (v === lastReplyCache[key] && tries < 6);
    lastReplyCache[key] = v;
    return v;
  }
  function pickReply(c, userText) {
    const t = String(userText || "");
    if (/안녕|하이|반가|왔어|출석/i.test(t)) return pick(["안녕! 오랜만이다 ㅎㅎ 오늘 뭐 해?", "안녕~ 메신저 켜 놓고 있었지 ㅋㅋ", "하이하이 ^^ 반가워!"], "hi");
    if (/뭐\s*해|뭐함|머해|뭐하고/.test(t)) return pick(["메신저 켜 놓고 멍때리는 중 ㅋㅋ 너는?", "숙제 하다가 도망왔어 ㅎㅎ", "음악 들으면서 친구 기다리는 중 ^^"], "what");
    if (/밥|먹|배고|점심|저녁/.test(t)) return pick(["나 방금 김치찌개 먹었어 ㅋㅋ 너는 뭐 먹었어?", "떡볶이 먹고 싶다 ㅠㅠ 같이 가?", "아직 안 먹었어~ 뭐 먹을지 고민 중 ㅎㅎ"], "food");
    if (/놀|게임|피시방|pc방|오락실/i.test(t)) return pick(["좋지! PC방 3번 자리 비워 둘게 ㅋㅋ", "오락실 한 판 하러 갈래? :D", "놀러 가자! 숙제는 내일의 나에게 ㅎㅎ"], "play");
    if (/시험|공부|숙제|도서관|학교/.test(t)) return pick(["아 시험 얘기 하지 마 ㅠㅠ 도서관 자리 맡아 놨어", "오늘은 진짜 공부해야 해 T_T", "학교 끝나고 도서관에서 만나자 ㅎㅎ"], "study");
    if (/보고\s*싶|사랑|좋아해|고마워/.test(t)) return pick(["나도 보고 싶었어 ㅎㅎ", "어이~ 갑자기 왜 그래 ㅋㅋㅋ", "고맙다는 말은 아이스크림으로 받을게 :D"], "love");
    if (/ㅋㅋ|ㅎㅎ|웃겨/.test(t)) return pick(["ㅋㅋㅋㅋ 웃겨 진짜", "ㅎㅎㅎㅎ 나도 빵 터졌어 ^^", "ㅋㅋㅋㅋㅋ 숨 넘어갈 뻔"], "lol");
    if (/[?？]/.test(t)) return pick(["글쎄~ 나도 잘 모르겠어 ㅋㅋ 어떻게 생각해?", "음, 좋은 질문이네 :D 나라면 그렇게 할래!", "그거 궁금했어? 나중에 만나서 얘기하자 ㅎㅎ"], "q");
    const personal = PERSONAL_REPLIES[c.id];
    if (personal && personal.length) return pick(personal, c.id);
    return pick(GENERIC_REPLIES, "generic");
  }
  function pickNoteReply(c, text) {
    if (/보고|안녕|하이/.test(text)) return "나도 보고 싶었어 ㅎㅎ 답장 고마워!";
    if (/놀|게임|피시방|오락/.test(text)) return "좋아! 주말에 놀러 가자 :D";
    if (/공부|시험|숙제/.test(text)) return "화이팅! 나도 옆에서 응원할게 ^^";
    if (/밥|먹|떡볶이/.test(text)) return "배고파 ㅠㅠ 나중에 떡볶이 먹으러 가자!";
    return pick(["쪽지 잘 봤어! 나중에 메신저 켜 둘게 ㅎㅎ", "답장 고마워 ^^ 조만간 연락할게!", "확인했어 ㅋㅋ 좋은 하루 보내!"], "note");
  }

  /* ---------- 쪽지 보내기 (대화 창 안 시트) ---------- */
  function openNoteSheet() {
    const c = getContact(app.currentChatId);
    if (!c) return;
    const sheet = $("nsnNoteSheet");
    if (!sheet) return;
    $("nsnNoteSheetTitle").textContent = `쪽지 보내기 — ${c.name}`;
    $("nsnNoteText").value = "";
    $("nsnNoteError").textContent = "";
    sheet.hidden = false;
    setTimeout(() => { try { $("nsnNoteText").focus(); } catch {} }, 40);
  }
  function closeNoteSheet() { const s = $("nsnNoteSheet"); if (s) s.hidden = true; }
  function sendNote() {
    const c = getContact(app.currentChatId);
    if (!c) return;
    const text = $("nsnNoteText").value.trim();
    if (!text) { $("nsnNoteError").textContent = "쪽지 내용을 적어 주세요."; return; }
    const note = { id: uid("n"), dir: "out", contactId: c.id, fromName: meName(), toName: c.name, text, ts: Date.now(), unread: false };
    state.notes.unshift(note);
    pushMsg(c.id, "system", "쪽지를 보냈습니다. 쪽지함에서 확인할 수 있어요.");
    saveState();
    closeNoteSheet();
    renderChatHeader(c);
    renderMessages(c);
    renderNotes();
    showToast(`[${c.name}]님에게 쪽지를 보냈습니다.`, "쪽지함 · 보낸 쪽지");
    playSfx("note");
    callAdapter("sendNote", c, text);
    if (state.settings.autoReply) {
      const t = setTimeout(() => {
        app.replyTimers.delete(t);
        const cc = getContact(c.id);
        if (!cc) return;
        state.notes.unshift({ id: uid("n"), dir: "in", contactId: cc.id, fromName: cc.name, toName: meName(), text: pickNoteReply(cc, text), ts: Date.now(), unread: true });
        saveState();
        renderNotes();
        showToast(`쪽지가 도착했습니다: [${cc.name}]`, "쪽지함에서 확인해 보세요");
        playSfx("note");
      }, 5200);
      app.replyTimers.add(t);
    }
  }

  /* ---------- 대화 내용 저장 (.txt) ---------- */
  function saveChatLog() {
    const c = getContact(app.currentChatId);
    if (!c) return;
    const lines = [];
    lines.push("NSN Messenger 대화 내용 저장");
    lines.push(`대화 상대: ${c.name} (${statusLabel(c.status)})`);
    lines.push(`저장 시각: ${new Date().toLocaleString("ko-KR")}`);
    lines.push("----------------------------------------");
    (state.chats[c.id] || []).forEach((m) => {
      if (m.from === "system") lines.push(`* ${m.text}`);
      else lines.push(`[${fmtTime(m.ts)}] ${m.from === "me" ? meName() : c.name}: ${m.text}`);
    });
    try {
      const blob = new Blob(["\ufeff" + lines.join("\r\n")], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const safe = c.name.replace(/[\\/:*?"<>|]/g, "_").slice(0, 20);
      a.href = url;
      a.download = `NSN_${safe}_${stamp()}.txt`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      showToast("대화 내용을 .txt 파일로 저장했어요.", a.download);
    } catch {}
  }

  /* ---------- 대화 상대 추가/편집/삭제 대화상자 ---------- */
  function fillGroupSelect() {
    const sel = $("nsnCfGroup");
    if (!sel) return;
    const cur = sel.value;
    sel.innerHTML = state.groups.map((g) => `<option value="${escapeHtml(g.id)}">${escapeHtml(g.name)}</option>`).join("");
    if (state.groups.some((g) => g.id === cur)) sel.value = cur;
  }
  function resetDeleteArm() {
    app.deleteArmed = false;
    clearTimeout(app.deleteResetTimer);
    const del = $("nsnCfDeleteBtn");
    if (del) del.textContent = "삭제";
  }
  function openContactDialog(mode, presetGroupId, contactId) {
    const dlg = $("nsnContactDialog");
    if (!dlg) return;
    resetDeleteArm();
    $("nsnCfError").textContent = "";
    fillGroupSelect();
    const nameEl = $("nsnCfName"), emailEl = $("nsnCfEmail"), groupEl = $("nsnCfGroup"), statusEl = $("nsnCfStatus"), msgEl = $("nsnCfMsg");
    const delBtn = $("nsnCfDeleteBtn");
    if (mode === "edit" && getContact(contactId)) {
      const c = getContact(contactId);
      app.editingId = c.id;
      $("nsnContactDialogTitle").textContent = "대화 상대 편집";
      $("nsnCfSaveBtn").textContent = "수정 저장";
      nameEl.value = c.name;
      emailEl.value = c.email || "";
      groupEl.value = c.groupId;
      statusEl.value = STATUS[c.status] ? c.status : "online";
      msgEl.value = c.message || "";
      if (delBtn) delBtn.hidden = false;
      dlg.setAttribute("aria-label", "대화 상대 편집");
    } else {
      app.editingId = null;
      $("nsnContactDialogTitle").textContent = "대화 상대 추가";
      $("nsnCfSaveBtn").textContent = "추가하기";
      nameEl.value = "";
      emailEl.value = "";
      groupEl.value = (presetGroupId && getGroup(presetGroupId)) ? presetGroupId : state.groups[0].id;
      statusEl.value = "online";
      msgEl.value = "";
      if (delBtn) delBtn.hidden = true;
      dlg.setAttribute("aria-label", "대화 상대 추가");
    }
    dlg.hidden = false;
    setTimeout(() => { try { nameEl.focus(); } catch {} }, 40);
  }
  function refocusAfterDialog() {
    /* 대화 창에서 ✎ 편집을 열었을 때는 대화 상대 창을 앞으로 불러온 뒤, 닫으면 대화 창으로 되돌아감 */
    if (app.chatOpen && getContact(app.currentChatId) && window.bringToFront) {
      try { window.bringToFront(chatWin); } catch {}
    }
  }
  function closeContactDialog() {
    const dlg = $("nsnContactDialog");
    if (dlg) dlg.hidden = true;
    app.editingId = null;
    resetDeleteArm();
    refocusAfterDialog();
  }
  function submitContactForm() {
    const err = $("nsnCfError");
    const name = $("nsnCfName").value.trim();
    const email = $("nsnCfEmail").value.trim();
    const groupId = getGroup($("nsnCfGroup").value) ? $("nsnCfGroup").value : state.groups[0].id;
    const status = STATUS[$("nsnCfStatus").value] ? $("nsnCfStatus").value : "online";
    const message = $("nsnCfMsg").value.trim();
    if (!name) { err.textContent = "표시 이름을 입력해 주세요."; $("nsnCfName").focus(); return; }
    if (name.length > 28) { err.textContent = "이름은 28자까지 쓸 수 있어요."; return; }
    if (app.editingId) {
      const c = getContact(app.editingId);
      if (!c) { closeContactDialog(); return; }
      c.name = name; c.email = email; c.groupId = groupId; c.status = status; c.message = message;
      saveState();
      closeContactDialog();
      renderContacts();
      const cur = getContact(app.currentChatId);
      if (cur) { renderChatHeader(cur); renderMessages(cur); }
      showToast(`[${name}]님 정보를 저장했어요.`, "대화 상대 편집");
    } else {
      const c = { id: uid("c"), name, email, groupId, status, message, createdAt: Date.now() };
      state.contacts.push(c);
      saveState();
      closeContactDialog();
      renderContacts();
      showToast(`[${name}]님을 대화 상대에 추가했어요.`, "친구 목록에서 눌러 대화를 시작하세요");
    }
  }
  function deleteEditingContact() {
    const del = $("nsnCfDeleteBtn"), err = $("nsnCfError");
    if (!app.editingId) return;
    if (!app.deleteArmed) {
      app.deleteArmed = true;
      if (del) del.textContent = "정말 삭제할까요?";
      if (err) err.textContent = "한 번 더 누르면 대화 상대와 대화 내용이 삭제돼요.";
      clearTimeout(app.deleteResetTimer);
      app.deleteResetTimer = setTimeout(resetDeleteArm, 3500);
      return;
    }
    const id = app.editingId;
    const c = getContact(id);
    const nm = c ? c.name : "";
    state.contacts = state.contacts.filter((x) => x.id !== id);
    delete state.chats[id];
    if (app.currentChatId === id) { hideChat(); app.currentChatId = null; state.meta.activeChatId = null; }
    saveState();
    closeContactDialog();
    renderAll();
    showToast(`[${nm}]님을 대화 상대에서 삭제했어요.`, "대화 내용도 함께 지워짐");
  }

  /* ---------- 그룹 관리 대화상자 ---------- */
  function renderGroupRows() {
    const box = $("nsnGroupRows");
    if (!box) return;
    box.innerHTML = state.groups.map((g) => {
      const cnt = contactsOf(g.id).length;
      return `<div class="nsn-group-row" data-group-row="${escapeHtml(g.id)}"><input type="text" maxlength="18" value="${escapeHtml(g.name)}" aria-label="그룹 이름"><span style="font-size:9px;color:#607596;flex-shrink:0;">${cnt}명</span><button type="button" class="win-btn" data-group-save="${escapeHtml(g.id)}">저장</button><button type="button" class="win-btn nsn-danger" data-group-del="${escapeHtml(g.id)}">삭제</button></div>`;
    }).join("");
  }
  function openGroupDialog() {
    const dlg = $("nsnGroupDialog");
    if (!dlg) return;
    $("nsnGroupError").textContent = "";
    $("nsnNewGroupName").value = "";
    renderGroupRows();
    dlg.hidden = false;
  }
  function closeGroupDialog() { const d = $("nsnGroupDialog"); if (d) d.hidden = true; }
  function saveGroupRename(groupId) {
    const row = document.querySelector(`[data-group-row="${CSS.escape(groupId)}"]`);
    const g = getGroup(groupId);
    if (!row || !g) return;
    const input = row.querySelector("input");
    const name = (input.value || "").trim();
    const err = $("nsnGroupError");
    if (!name) { err.textContent = "그룹 이름을 입력해 주세요."; return; }
    if (state.groups.some((x) => x.id !== groupId && x.name === name)) { err.textContent = "같은 이름의 그룹이 이미 있어요."; return; }
    g.name = name;
    saveState();
    err.textContent = "";
    renderGroupRows();
    renderContacts();
    fillGroupSelect();
    showToast(`그룹 이름을 [${name}](으)로 바꿨어요.`, "그룹 관리");
  }
  function deleteGroup(groupId) {
    const err = $("nsnGroupError");
    const g = getGroup(groupId);
    if (!g) return;
    if (state.groups.length <= 1) { err.textContent = "그룹이 하나 이상 있어야 해요."; return; }
    if (contactsOf(groupId).length > 0) { err.textContent = "대화 상대가 있는 그룹은 삭제할 수 없어요. 먼저 대화 상대를 다른 그룹으로 옮겨 주세요."; return; }
    state.groups = state.groups.filter((x) => x.id !== groupId);
    saveState();
    err.textContent = "";
    renderGroupRows();
    renderContacts();
    fillGroupSelect();
    showToast(`그룹 [${g.name}]을(를) 삭제했어요.`, "그룹 관리");
  }
  function addGroup() {
    const err = $("nsnGroupError");
    const input = $("nsnNewGroupName");
    const name = (input.value || "").trim();
    if (!name) { err.textContent = "새 그룹 이름을 입력해 주세요."; return; }
    if (state.groups.some((x) => x.name === name)) { err.textContent = "같은 이름의 그룹이 이미 있어요."; return; }
    state.groups.push({ id: uid("g"), name, collapsed: false });
    saveState();
    err.textContent = "";
    input.value = "";
    renderGroupRows();
    renderContacts();
    fillGroupSelect();
    showToast(`새 그룹 [${name}]을(를) 만들었어요.`, "그룹 관리");
  }

  /* ---------- 메뉴 ---------- */
  function menuItems(menu) {
    const hasChat = !!getContact(app.currentChatId) && app.chatOpen;
    if (menu === "file") {
      return [
        { label: "내 상태 메시지 편집", act: () => { _focusMyMsg(); } },
        { label: "대화 내용 저장 (.txt)", act: saveChatLog, dis: !hasChat },
        { sep: true },
        { label: "종료 (X)", act: closeApp },
      ];
    }
    if (menu === "action") {
      return [
        { label: "대화 상대 추가", act: () => openContactDialog("add") },
        { label: "쪽지 보내기", act: openNoteSheet, dis: !hasChat },
        { label: "창 흔들기 (똑똑!)", act: doNudge, dis: !hasChat },
        { sep: true },
        { label: "대화 내용 저장 (.txt)", act: saveChatLog, dis: !hasChat },
      ];
    }
    if (menu === "tools") {
      return [
        { label: "쪽지함", act: () => switchTab("notes") },
        { label: "알림·소리 설정", act: () => switchTab("sound") },
        { label: "그룹 관리", act: () => { switchTab("friends"); openGroupDialog(); } },
        { sep: true },
        { label: "NSN Messenger 정보", act: () => switchTab("info") },
      ];
    }
    return [
      { label: "NSN Messenger 정보", act: () => switchTab("info") },
      { label: "친구 목록으로", act: () => switchTab("friends") },
    ];
  }
  function _focusMyMsg() {
    const mi = $("nsnMyMsgInput");
    if (mi) { try { mi.focus(); mi.select(); } catch {} }
  }
  function showMenu(menu, btn) {
    if (!menuPopEl) return;
    if (!menuPopEl.hidden && menuPopEl.dataset.menu === menu) { hideMenu(); return; }
    menuPopEl.dataset.menu = menu;
    menuPopEl.innerHTML = menuItems(menu).map((it) => {
      if (it.sep) return `<div class="nsn-menu-sep"></div>`;
      return `<button type="button" role="menuitem" data-nsn-act="${escapeHtml(it.label)}"${it.dis ? " disabled style=\"opacity:.45;cursor:default;\"" : ""}>${escapeHtml(it.label)}</button>`;
    }).join("");
    menuPopEl.hidden = false;
    document.querySelectorAll(".nsn-menu-btn").forEach((b) => b.classList.toggle("active", b === btn));
  }
  function hideMenu() {
    if (!menuPopEl) return;
    menuPopEl.hidden = true;
    menuPopEl.dataset.menu = "";
    document.querySelectorAll(".nsn-menu-btn").forEach((b) => b.classList.remove("active"));
  }
  function runMenuAction(label) {
    const menu = menuPopEl ? menuPopEl.dataset.menu : "";
    const item = menuItems(menu).find((it) => it.label === label);
    hideMenu();
    if (item && typeof item.act === "function") item.act();
  }

  /* ---------- 회전 배너 (오리지널 공익 광고풍) ---------- */
  const BANNERS = [
    {
      id: "dongnae", text: "우리 동네 소식을 빠르게", sub: "동네 산책 · 2000~2005 풍경 702편", tag: "바로가기 ▸",
      art: `<svg viewBox="0 0 34 34" shape-rendering="crispEdges"><rect x="1" y="1" width="32" height="32" rx="5" fill="#7fd6f2"/><rect x="1" y="22" width="32" height="11" rx="2" fill="#8fd47a"/><rect x="4" y="4" width="11" height="8" fill="#fff7cf" stroke="#8a6a12"/><rect x="5" y="6" width="9" height="1.4" fill="#c99a1a"/><rect x="5" y="8.4" width="6" height="1.4" fill="#c99a1a"/><rect x="12" y="16" width="2" height="9" fill="#7c5a2a"/><rect x="18" y="14" width="12" height="9" fill="#ffe066" stroke="#8a6a12"/><rect x="20" y="16.5" width="8" height="1.6" fill="#6b4c0a"/><rect x="20" y="19" width="5" height="1.4" fill="#6b4c0a"/><rect x="20" y="26" width="2" height="5" fill="#7c5a2a"/><rect x="26" y="26" width="2" height="5" fill="#7c5a2a"/></svg>`,
    },
    {
      id: "saimaeul", text: "내 방에 놀러 오세요", sub: "AzIT · 98년 내 방", tag: "바로가기 ▸",
      art: `<svg viewBox="0 0 34 34" shape-rendering="crispEdges"><rect x="1" y="1" width="32" height="32" rx="5" fill="#bfe6ff"/><rect x="4" y="15" width="26" height="14" fill="#fff3d6" stroke="#8a6a12"/><polygon points="2,16 17,5 32,16" fill="#f28fb0" stroke="#8a3a56"/><rect x="8" y="19" width="6" height="6" fill="#9fd8ff" stroke="#3a6a9a"/><rect x="20" y="19" width="6" height="10" fill="#c98a4a" stroke="#6a4a1a"/><rect x="22" y="21" width="2" height="2" fill="#ffe066"/><rect x="24" y="8" width="4" height="4" fill="#ff5a6a"/><rect x="23" y="9" width="1.5" height="1.5" fill="#ff5a6a"/><rect x="27.5" y="9" width="1.5" height="1.5" fill="#ff5a6a"/></svg>`,
    },
    {
      id: "media", text: "오늘 밤도 안전운전 ~", sub: "미디어 플레이어로 라디오 듣기", tag: "바로가기 ▸",
      art: `<svg viewBox="0 0 34 34" shape-rendering="crispEdges"><rect x="1" y="1" width="32" height="32" rx="5" fill="#cfd8e8"/><rect x="4" y="8" width="26" height="18" rx="2" fill="#f4f6fb" stroke="#5b6f92"/><rect x="7" y="11" width="9" height="6" fill="#26364f"/><rect x="8" y="12.5" width="7" height="1.4" fill="#7fe0d3"/><circle cx="23" cy="16" r="4" fill="#9fb0cc"/><circle cx="23" cy="16" r="1.6" fill="#fff"/><circle cx="12" cy="22" r="2" fill="#ffd84a" stroke="#8a6a12"/><rect x="16" y="4" width="2" height="6" fill="#1b5fd1"/><rect x="18" y="4" width="5" height="2" fill="#1b5fd1"/></svg>`,
    },
  ];
  function renderBanner(i, animated) {
    const b = BANNERS[i % BANNERS.length];
    const art = $("nsnBannerArt"), txt = $("nsnBannerTxt"), tag = $("nsnBannerTag"), btn = $("nsnBanner");
    if (!b || !txt) return;
    if (art) art.innerHTML = b.art;
    txt.innerHTML = `${escapeHtml(b.text)}<span class="nsn-banner-sub">${escapeHtml(b.sub)}</span>`;
    if (tag) tag.textContent = b.tag;
    if (btn) { btn.dataset.banner = b.id; btn.title = `${b.text} · ${b.sub}`; }
    if (animated && btn) { btn.classList.remove("swap"); void btn.offsetWidth; btn.classList.add("swap"); }
  }
  function ensureBannerTimer() {
    if (app.bannerTimer) return;
    app.bannerTimer = setInterval(() => {
      app.bannerIdx = (app.bannerIdx + 1) % BANNERS.length;
      renderBanner(app.bannerIdx, true);
    }, 4500);
  }
  function stopBannerTimer() { if (app.bannerTimer) { clearInterval(app.bannerTimer); app.bannerTimer = null; } }

  /* ---------- 창 열기/닫기/최소화 ---------- */
  function setTaskVisible(v) { if (taskBtn) taskBtn.classList.toggle("hidden", !v); }
  function setTaskPressed(p) { if (taskBtn) taskBtn.classList.toggle("pressed", !!p); }
  function clearReplyTimers() {
    app.replyTimers.forEach((t) => clearTimeout(t));
    app.replyTimers.clear();
    clearTimeout(app.typingTimer);
    clearTimeout(app.shakeTimer);
    hideTyping();
    chatWin.classList.remove("nsn-shaking");
  }
  function openMain() {
    const wasOpen = app.open;
    if (!wasOpen) {
      mainWin.classList.add("open");
      mainWin.classList.remove("minimized", "hidden-win");
      app.open = true;
      app.minimized = false;
      document.body.classList.add("nsn-window-open");
      if (window.bringToFront) window.bringToFront(mainWin);
      renderAll();
      playSfx("online");
      showToast(`[${meName()}]님이 로그인했습니다.`, state.me.message || `상태: ${statusLabel(state.me.status)}`);
    } else {
      mainWin.classList.remove("minimized", "hidden-win");
      if (window.bringToFront) window.bringToFront(mainWin);
    }
    setTaskVisible(true);
    setTaskPressed(true);
    ensureBannerTimer();
  }
  function minimizeApp() {
    app.restoreChatId = app.chatOpen ? app.currentChatId : null;
    mainWin.classList.remove("open");
    chatWin.classList.remove("open", "nsn-shaking");
    app.open = false;
    app.chatOpen = false;
    app.minimized = true;
    setTaskVisible(true);
    setTaskPressed(false);
    hideMenu(); hideEmojiPop(); hideTyping();
    const ns = $("nsnNoteSheet"); if (ns) ns.hidden = true;
    stopBannerTimer();
  }
  function restoreApp() {
    openMain();
    if (app.restoreChatId) {
      const id = app.restoreChatId;
      app.restoreChatId = null;
      if (getContact(id)) openChat(id, true);
    }
  }
  function closeApp() {
    clearReplyTimers();
    hideChat();
    mainWin.classList.remove("open", "minimized", "hidden-win");
    app.open = false;
    app.chatOpen = false;
    app.minimized = false;
    app.restoreChatId = null;
    document.body.classList.remove("nsn-window-open");
    setTaskVisible(false);
    setTaskPressed(false);
    hideMenu();
    const cd = $("nsnContactDialog"); if (cd) cd.hidden = true;
    const gd = $("nsnGroupDialog"); if (gd) gd.hidden = true;
    hideToast();
    stopBannerTimer();
  }
  function toggleFromTaskbar() {
    if (app.open || app.chatOpen) minimizeApp();
    else restoreApp();
  }

  /* ---------- 서버 연동 어댑터 자리 (다음 단계: Supabase / Firebase 등) ----------
     window.NSN_ADAPTER = {
       isRemote: true,
       async searchFriends(query) { ... },
       async sendMessage(contact, text) { ... },
       async sendNote(contact, text) { ... },
       async nudge(contact) { ... },
       onMessage(handler) { ... }, // handler({ contactId, text }) 를 부르면 대화에 도착
     };
     isRemote: true 인 어댑터가 있으면 위 메서드를 자동으로 호출하고,
     onMessage 핸들러로 들어온 메시지를 대화·쪽지함에 반영합니다. ---------- */
  window.NSN_ADAPTER = window.NSN_ADAPTER || {
    isRemote: false,
    note: "local-only (NSN v6.0). 서버 연동 시 이 객체를 교체하세요.",
  };
  function callAdapter(method, ...args) {
    const a = window.NSN_ADAPTER;
    if (!a || a.isRemote !== true || typeof a[method] !== "function") return;
    try {
      const r = a[method](...args);
      if (r && typeof r.catch === "function") r.catch(() => {});
    } catch {}
  }
  function initAdapterListener() {
    const a = window.NSN_ADAPTER;
    if (!a || a.isRemote !== true || typeof a.onMessage !== "function") return;
    try {
      a.onMessage((msg) => {
        if (!msg || !msg.contactId || typeof msg.text !== "string") return;
        const c = getContact(msg.contactId);
        if (!c) return;
        pushMsg(c.id, "them", msg.text);
        saveState();
        if (app.chatOpen && app.currentChatId === c.id) { renderChatHeader(c); renderMessages(c); }
        else { showToast(`[${c.name}]님이 메시지를 보냈습니다.`, msg.text.slice(0, 34)); }
        playSfx("msg");
      });
    } catch {}
  }

  /* ---------- 전체 렌더 ---------- */
  function renderAll() {
    applyMe(true);
    renderContacts();
    renderNotes();
    syncSettingsUI();
    const c = getContact(app.currentChatId);
    if (c) {
      renderChatHeader(c);
      if (chatLogEl && state.chats[c.id]) renderMessages(c);
    }
    if (!app.bannerTimer) renderBanner(app.bannerIdx, false);
  }

  /* ---------- 이벤트 연결 ---------- */
  // 탭
  document.querySelectorAll(".nsn-tab").forEach((b) => {
    b.addEventListener("click", () => switchTab(b.dataset.nsnTab));
  });
  // 내 상태
  const nickInput = $("nsnNickInput"), myMsgInput = $("nsnMyMsgInput"), statusSel = $("nsnStatusSel");
  if (nickInput) nickInput.addEventListener("input", () => { state.me.name = nickInput.value; saveState(); });
  if (myMsgInput) myMsgInput.addEventListener("input", () => { state.me.message = myMsgInput.value; saveState(); });
  if (statusSel) statusSel.addEventListener("change", () => {
    const prev = state.me.status;
    state.me.status = STATUS[statusSel.value] ? statusSel.value : "online";
    saveState();
    applyMe(false);
    renderContacts();
    if (state.me.status === "online" && prev !== "online") {
      playSfx("online");
      showToast(`[${meName()}]님이 로그인했습니다.`, `상태: 온라인`);
    } else if (state.me.status === "offline" && prev !== "offline") {
      showToast(`[${meName()}]님이 오프라인으로 표시했어요.`, "친구들에게 오프라인으로 보여요");
    }
  });
  // 친구 목록 (그룹 접기 / 대화 열기)
  if (contactListEl) contactListEl.addEventListener("click", (e) => {
    const gh = e.target.closest(".nsn-group-head");
    if (gh && contactListEl.contains(gh)) { toggleGroup(gh.dataset.group); return; }
    const row = e.target.closest(".nsn-row");
    if (row && contactListEl.contains(row)) { openChat(row.dataset.contact); }
  });
  // 즐겨쓰는 메뉴
  const addBtn = $("nsnAddContactBtn"); if (addBtn) addBtn.addEventListener("click", () => openContactDialog("add"));
  const grpBtn = $("nsnManageGroupsBtn"); if (grpBtn) grpBtn.addEventListener("click", openGroupDialog);
  // 배너
  const bannerBtn = $("nsnBanner");
  if (bannerBtn) bannerBtn.addEventListener("click", () => {
    const id = bannerBtn.dataset.banner;
    if (id && typeof window.handleOpen === "function") window.handleOpen(id);
  });
  // 메뉴
  document.querySelectorAll(".nsn-menu-btn").forEach((b) => {
    b.addEventListener("click", (e) => { e.stopPropagation(); showMenu(b.dataset.nsnMenu, b); });
  });
  if (menuPopEl) menuPopEl.addEventListener("click", (e) => {
    const it = e.target.closest("button[data-nsn-act]");
    if (it && !it.disabled) runMenuAction(it.dataset.nsnAct);
  });
  document.addEventListener("pointerdown", (e) => {
    if (!e.target.closest("#nsnMenuPop, .nsn-menu-btn")) hideMenu();
    if (!e.target.closest("#nsnEmojiPop, #nsnEmojiBtn")) hideEmojiPop();
  }, true);
  // 창 버튼
  const minBtn = $("nsnMinBtn"); if (minBtn) minBtn.addEventListener("click", minimizeApp);
  const closeBtn = $("nsnCloseBtn"); if (closeBtn) closeBtn.addEventListener("click", closeApp);
  if (taskBtn) taskBtn.addEventListener("click", toggleFromTaskbar);
  // 쪽지함 탭
  const ni = $("nsnNotesInTab"), no = $("nsnNotesOutTab");
  if (ni) ni.addEventListener("click", () => setNotesBox("in"));
  if (no) no.addEventListener("click", () => setNotesBox("out"));
  const noteList = $("nsnNoteList");
  if (noteList) noteList.addEventListener("click", (e) => {
    const it = e.target.closest(".nsn-note-item");
    if (it) openNote(it.dataset.note);
  });
  // 설정 스위치
  const setSounds = $("nsnSetSounds"); if (setSounds) setSounds.addEventListener("change", () => { state.settings.sounds = setSounds.checked; saveState(); });
  const setNudge = $("nsnSetNudge"); if (setNudge) setNudge.addEventListener("change", () => { state.settings.nudgeSound = setNudge.checked; saveState(); });
  const setAuto = $("nsnSetAutoReply"); if (setAuto) setAuto.addEventListener("change", () => { state.settings.autoReply = setAuto.checked; saveState(); });
  // 소리 미리 듣기
  document.querySelectorAll("[data-nsn-sfx]").forEach((b) => {
    b.addEventListener("click", () => { playSfx(b.dataset.nsnSfx, true); });
  });
  // 대화 창 버튼
  const chatMin = $("nsnChatMinBtn"); if (chatMin) chatMin.addEventListener("click", hideChat);
  const chatClose = $("nsnChatCloseBtn"); if (chatClose) chatClose.addEventListener("click", hideChat);
  const chatEdit = $("nsnChatEditBtn"); if (chatEdit) chatEdit.addEventListener("click", () => {
    if (app.currentChatId && getContact(app.currentChatId)) {
      if (window.bringToFront) window.bringToFront(mainWin);
      openContactDialog("edit", null, app.currentChatId);
    }
  });
  const nudgeBtn = $("nsnChatNudgeBtn"); if (nudgeBtn) nudgeBtn.addEventListener("click", doNudge);
  const noteBtn = $("nsnChatNoteBtn"); if (noteBtn) noteBtn.addEventListener("click", openNoteSheet);
  const saveBtn = $("nsnChatSaveBtn"); if (saveBtn) saveBtn.addEventListener("click", saveChatLog);
  const sendBtn = $("nsnChatSendBtn"); if (sendBtn) sendBtn.addEventListener("click", sendMessage);
  if (chatInputEl) chatInputEl.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  });
  // 이모티콘 선택기
  const emojiBtn = $("nsnEmojiBtn"), emojiPop = $("nsnEmojiPop");
  if (emojiBtn && emojiPop) {
    emojiPop.innerHTML = EMOJI_LIST.map((t) => `<button type="button" data-emoji="${escapeHtml(t)}">${escapeHtml(t)}</button>`).join("");
    emojiBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      emojiPop.hidden = !emojiPop.hidden;
    });
    emojiPop.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-emoji]");
      if (!b || !chatInputEl) return;
      const tok = b.dataset.emoji;
      const cur = chatInputEl.value;
      chatInputEl.value = cur && !/\s$/.test(cur) ? cur + " " + tok : cur + tok;
      emojiPop.hidden = true;
      try { chatInputEl.focus(); } catch {}
    });
  }
  // 쪽지 시트
  const noteCancel = $("nsnNoteCancelBtn"), noteCancelX = $("nsnNoteCancelX");
  if (noteCancel) noteCancel.addEventListener("click", closeNoteSheet);
  if (noteCancelX) noteCancelX.addEventListener("click", closeNoteSheet);
  const noteSend = $("nsnNoteSendBtn"); if (noteSend) noteSend.addEventListener("click", sendNote);
  // 대화 상대 dialog
  const cfCancel = $("nsnCfCancelBtn"); if (cfCancel) cfCancel.addEventListener("click", closeContactDialog);
  const cfX = $("nsnContactDialogX"); if (cfX) cfX.addEventListener("click", closeContactDialog);
  const cfForm = $("nsnContactForm"); if (cfForm) cfForm.addEventListener("submit", (e) => { e.preventDefault(); submitContactForm(); });
  const cfDel = $("nsnCfDeleteBtn"); if (cfDel) cfDel.addEventListener("click", deleteEditingContact);
  // 그룹 dialog
  const gdX = $("nsnGroupDialogX"); if (gdX) gdX.addEventListener("click", closeGroupDialog);
  const gdDone = $("nsnGroupDoneBtn"); if (gdDone) gdDone.addEventListener("click", closeGroupDialog);
  const gdAdd = $("nsnAddGroupBtn"); if (gdAdd) gdAdd.addEventListener("click", addGroup);
  const gdRows = $("nsnGroupRows");
  if (gdRows) gdRows.addEventListener("click", (e) => {
    const sv = e.target.closest("[data-group-save]");
    if (sv) { saveGroupRename(sv.dataset.groupSave); return; }
    const dl = e.target.closest("[data-group-del]");
    if (dl) { deleteGroup(dl.dataset.groupDel); }
  });
  const newGroupInput = $("nsnNewGroupName");
  if (newGroupInput) newGroupInput.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); addGroup(); } });
  // 전체화면 밖 닫기 등 — ESC 로 대화상자/메뉴 닫기
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (!$("nsnContactDialog").hidden) { closeContactDialog(); return; }
    if (!$("nsnGroupDialog").hidden) { closeGroupDialog(); return; }
    if (!$("nsnNoteSheet").hidden) { closeNoteSheet(); return; }
    if (menuPopEl && !menuPopEl.hidden) { hideMenu(); return; }
  });

  // 제목 표시줄 드래그
  if (window.makeWin98Draggable) {
    try { window.makeWin98Draggable(mainWin, $("nsnTitleBar")); } catch {}
    try { window.makeWin98Draggable(chatWin, $("nsnChatTitleBar")); } catch {}
  }

  /* ---------- 초기화 ---------- */
  renderBanner(app.bannerIdx, false);
  renderAll();
  switchTab(app.tab);
  initAdapterListener();

  /* ---------- 공개 API ---------- */
  window.NSN = {
    version: APP_VERSION,
    open: openMain,
    close: closeApp,
    minimize: minimizeApp,
    restore: restoreApp,
    openChat,
    hideChat,
    switchTab,
    sendMessage,
    nudge: doNudge,
    saveChatLog,
    addContact(data) {
      if (!data || !data.name) return null;
      const c = {
        id: uid("c"), name: String(data.name).trim(), email: String(data.email || ""),
        groupId: getGroup(data.groupId) ? data.groupId : state.groups[0].id,
        status: STATUS[data.status] ? data.status : "online",
        message: String(data.message || ""), createdAt: Date.now(),
      };
      state.contacts.push(c); saveState(); renderContacts(); return c;
    },
    getState: () => state,
    getChat: (id) => ((state.chats || {})[id || app.currentChatId] || []).slice(),
    debug: () => ({
      version: APP_VERSION,
      open: app.open, chatOpen: app.chatOpen, minimized: app.minimized,
      tab: app.tab, notesBox: app.notesBox, currentChatId: app.currentChatId,
      shaking: chatWin.classList.contains("nsn-shaking"), lastNudgeAt: app.lastNudgeAt,
      lastReplyAt: app.lastReplyAt, lastReplyText: app.lastReplyText,
      lastSoundPlayed: app.lastSoundPlayed, lastSoundBlocked: app.lastSoundBlocked,
      unread: unreadCount(), contacts: state.contacts.length, groups: state.groups.length,
      bannerIdx: app.bannerIdx, typing: !typingEl.hidden,
      adapter: { isRemote: !!(window.NSN_ADAPTER && window.NSN_ADAPTER.isRemote) },
      storageKey: STORE_KEY,
    }),
  };
})();
