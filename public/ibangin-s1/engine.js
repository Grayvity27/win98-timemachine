/* 《이방인》 시즌 1 — 비주얼 노벨 엔진 (진행 저장 · 15초 선택 · DIED · 영상 씬 · 단서 수첩) */
(function () {
  'use strict';
  const STORY = window.IBANGIN_STORY;
  const SAVE_KEY = 'ibangin_s1_save_v1';
  const TIMER_SEC = 15;
  /* 화자별 타자 속도(ms/글자) — 느리고 음산할수록 느리게, 젊고 신경질적일수록 빠르게 */
  const CHAR_MS_DEFAULT = 44;
  const CHAR_MS_BY_WHO = {
    grandma: 88, child: 76, vampire: 64,
    phone: 62, stranger: 62, door: 62, voice: 62, sms: 62,
    seoyeon: 50, park: 50, choi: 50, oh: 50,
    jinhyo: 44, heewon: 44, nar: 44,
    minjae: 34
  };
  function charMsFor(who) {
    if (!who || who === 'nar') return CHAR_MS_DEFAULT;
    const v = CHAR_MS_BY_WHO[who];
    return (typeof v === 'number') ? v : CHAR_MS_DEFAULT;
  }
  /* 심리 상태별 말속도 배율 — 빠를수록 조급·공포, 느릴수록 숨죽임·얼어붙음 */
  const PACE_MULT = { panic: 0.65, whisper: 1.45, shock: 1.65, tense: 1.12, calm: 1.0 };
  const CHAR_MS_MIN = 18, CHAR_MS_MAX = 160;
  const RE_PACE_PANIC = /헉헉|뛰어|도망|비명|빨리|피예요|안 돼|지금 당장|살려|쫓아/;
  const RE_PACE_WHISPER = /숨도 작게|조용히|속삭|낮게|문 좀 열어|쉿|들린다|움직이지 마/;
  const RE_PACE_SHOCK = /그림자가 없|그림자조차|빈터|인간 목소리가 아니|아무것도 없|윤서연입니다|윤서연이 천천히/;
  const RE_PACE_TENSE = /잠깐|누구|뭐야|뭐지|기다려|일단|조심/;
  /* 대사에 pace 표시가 없으면 글에서 심리 상태를 읽는다 — 외침·조급함은 말하는 사람에게만 */
  function inferPace(text, who) {
    const t = text || '';
    if (!t) return 'calm';
    const spoken = !!who && who !== 'nar';
    const bangs = (t.match(/!/g) || []).length;
    if (spoken && (bangs >= 2 || RE_PACE_PANIC.test(t))) return 'panic';
    if (spoken && RE_PACE_WHISPER.test(t)) return 'whisper';
    if (RE_PACE_SHOCK.test(t)) return 'shock';
    if (RE_PACE_TENSE.test(t)) return 'tense';
    return 'calm';
  }
  function paceFor(line) {
    if (line && line.pace && PACE_MULT[line.pace]) return line.pace;
    return inferPace(line && line.t, line && line.who);
  }
  function pacedCharMs(baseMs, pace) {
    const mult = PACE_MULT[pace] || 1;
    return Math.max(CHAR_MS_MIN, Math.min(CHAR_MS_MAX, Math.round(baseMs * mult)));
  }
  /* 문장부호 뒤 자연스러운 쉼(ms) */
  const PAUSE_ELLIPSIS = 340, PAUSE_SENTENCE = 220, PAUSE_COMMA = 120, PAUSE_DASH = 240;
  function punctPause(c) {
    if (c === '…') return PAUSE_ELLIPSIS;
    if (c === '.' || c === '?' || c === '!') return PAUSE_SENTENCE;
    if (c === ',') return PAUSE_COMMA;
    if (c === '—' || c === '―') return PAUSE_DASH;
    return 0;
  }

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

  /* ------------------------------ 요소 ------------------------------ */
  const titleView = $('titleView'), playView = $('playView'), stage = $('stage');
  const titleVideo = $('titleVideo');
  const primaryCta = $('primaryCta'), prologueBtn = $('prologueBtn');
  const progressBadges = $('progressBadges'), routeCards = $('routeCards');
  const endingOverlay = $('endingOverlay');
  const dialogueEl = $('dialogue'), dlgBody = $('dlgBody'), dlgText = $('dlgText'), speakerEl = $('speaker');
  const portraitWrap = $('portraitWrap'), portraitImg = $('portraitImg');
  const choicePanel = $('choicePanel'), choicePrompt = $('choicePrompt'), choiceList = $('choiceList');
  const timerBox = $('timerBox'), timerNum = $('timerNum'), timerFill = $('timerFill');
  const sceneCard = $('sceneCard'), scPlace = $('scPlace'), scTitle = $('scTitle');
  const interludeVeil = $('interludeVeil');
  const videoWrap = $('videoWrap'), sceneVideo = $('sceneVideo'), videoSubs = $('videoSubs'), videoAudioBtn = $('videoAudioBtn');
  const bgmEl = $('bgm');
  const voicemailEl = $('voicemailAudio');
  const hangupEl = $('hangupAudio');
  const sfxHandprintEl = $('sfxHandprint');
  const doorbellEl = $('sfxShopDoorbell');
  const gulpEl = $('sfxWaterGulp');
  const radioEl = $('sfxRadioTuning');
  const clueDrawer = $('clueDrawer'), clueBackdrop = $('clueBackdrop'), ruleList = $('ruleList'), clueList = $('clueList');
  const confirmModal = $('confirmModal'), confirmTitle = $('confirmTitle'), confirmMsg = $('confirmMsg'), confirmOk = $('confirmOk'), confirmCancel = $('confirmCancel');
  const toastEl = $('toast'), routeChip = $('routeChip'), clueCount = $('clueCount');
  const dlgBackBtn = $('dlgBackBtn'), choiceBackBtn = $('choiceBackBtn');
  const cutsceneOverlay = $('cutsceneOverlay'), cutsceneVideo = $('cutsceneVideo'), cutsceneSkip = $('cutsceneSkip'), cutsceneAudioBtn = $('cutsceneAudioBtn');
  const icOverlay = $('incomingCallOverlay'), icPhone = $('icPhone'), icTrack = $('icTrack'), icKnob = $('icKnob'), icHint = $('icHint'), icConn = $('icConn');
  const fxOverlay = $('flashlightOverlay'), fxBase = $('fxBase'), fxTrace = $('fxTrace'), fxCloseBtn = $('fxClose');
  const churchBgVideo = $('churchBgVideo');
  const appEl = $('app');
  const titleExit = $('titleExit');
  const exitHands = Array.prototype.slice.call(document.querySelectorAll('.exit-hand'));

  /* ------------------------------ 저장 ------------------------------ */
  function defaultSave() {
    return {
      v: 1,
      prologueDone: false,
      prologueStep: 0,
      routes: {
        seoul: { step: null, done: false },
        mujindo: { step: null, done: false, branches: { A: false, B: false } }
      },
      branch: null,
      finaleBranch: 'A',
      finaleDone: { A: false, B: false },
      clues: [],
      rules: []
    };
  }
  function loadSave() {
    const base = defaultSave();
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return base;
      const p = JSON.parse(raw);
      if (!p || typeof p !== 'object') return base;
      base.prologueDone = !!p.prologueDone;
      base.prologueStep = Number(p.prologueStep) || 0;
      if (p.routes) {
        if (p.routes.seoul) { base.routes.seoul.step = (p.routes.seoul.step == null ? null : Number(p.routes.seoul.step)); base.routes.seoul.done = !!p.routes.seoul.done; }
        if (p.routes.mujindo) {
          base.routes.mujindo.step = (p.routes.mujindo.step == null ? null : Number(p.routes.mujindo.step));
          base.routes.mujindo.done = !!p.routes.mujindo.done;
          if (p.routes.mujindo.branches) { base.routes.mujindo.branches.A = !!p.routes.mujindo.branches.A; base.routes.mujindo.branches.B = !!p.routes.mujindo.branches.B; }
        }
      }
      base.branch = (p.branch === 'A' || p.branch === 'B') ? p.branch : null;
      base.finaleBranch = (p.finaleBranch === 'A' || p.finaleBranch === 'B') ? p.finaleBranch : (base.branch || 'A');
      if (p.finaleDone) { base.finaleDone.A = !!p.finaleDone.A; base.finaleDone.B = !!p.finaleDone.B; }
      if (Array.isArray(p.clues)) base.clues = p.clues.filter((c) => STORY.CLUES[c]);
      if (Array.isArray(p.rules)) base.rules = p.rules.filter((n) => STORY.RULES[n]);
    } catch (e) { /* 손상된 저장은 초기화 */ }
    return base;
  }
  let save = loadSave();
  function persist() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* 저장 불가 환경 무시 */ }
  }

  /* ------------------------------ 상태 ------------------------------ */
  let view = { screen: 'title', routeKey: null, sceneIdx: 0, scene: null };
  let mode = 'idle';                 // 'lines' | 'choice' | 'dead' | 'ending' | 'idle'
  let queue = [], qIdx = 0, phase = 'scene', selected = false, outroQueued = false;
  let resStartIdx = 0, outroStartIdx = 0;
  let flow = { opt: null };
  let pendingStart = null;

  let soundOn = true;
  let actx = null;
  let bgTop = false;

  let typing = false, typeRAF = 0, typeStart = 0, typeText = '';
  let typeStops = [], currentCharMs = CHAR_MS_DEFAULT, currentWho = 'nar', currentPace = 'calm';
  let timerActive = false, timerEndAt = 0, timerRAF = 0, lastSec = -1, hbTimeout = null;
  let sceneCardTimer = null;
  let interludeTimers = [], interludeActive = false, interludeToken = 0, interludeStartedAt = 0, interludeEndedAt = 0;
  let videoActive = false, videoSubsCfg = [], videoRAF = 0;
  /* v40 — 비루프 장면 영상(m2 파출소, cfg.loop === false)이 끝까지 재생된 뒤 마지막 프레임에 얼어붙어 선택지를 기다리는 상태.
     videoActive(오버레이 표시·stopVideo 대상)는 그대로 true 로 두고, 바다 앰비언스·재생 가드만 이 플래그로 구분한다 */
  let videoHeldLastFrame = false;
  let cutsceneActive = false, cutsceneCb = null;
  /* 수신 전화(밀어서 받기) 오버레이 상태 */
  let callActive = false, callBusy = false;
  let callRingTimer = 0, callRingHold = null, callAnswerTimers = [];
  let icDragId = null, icDragMax = 1, icDragStartX = 0, icDragStartP = 0, icDragP = 0, icLastTap = 0;
  const IC_ANSWER_P = 0.72, IC_RING_MS = 2200;
  /* 손전등 탐색(무진도 m1 선택지 3) 오버레이 상태 */
  let fxActive = false, fxTraceSeen = false, fxCb = null, fxHold = null;
  let fxStartTimer = 0, fxTraceTimer = 0, fxOffTimer = 0, fxHideTimer = 0, fxAmbientTimer = 0;
  let fxAmbient = null, fxSfxGain = null, fxPos = { x: 0, y: 0 };
  /* 대사 줄에 붙은 컷신(line.cutscene)은 한 번 본 줄은 다시 틀지 않는다 */
  const playedLineCutscenes = new WeakSet();

  /* ------------------------------ 오디오 ------------------------------ */
  function ensureAudio() {
    if (!actx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) { try { actx = new AC(); } catch (e) { actx = null; } }
    }
    if (actx && actx.state === 'suspended') { try { actx.resume().catch(() => {}); } catch (e) {} }
  }
  const BGM_VOL = 0.22;
  const BGM_MUTE_DOWN_MS = 80;      // 효과음 시작 → BGM 완전 0까지
  const BGM_MUTE_UP_MS = 70;        // 효과음 끝 → 곧바로 원래 음량까지
  /* BGM 풀 뮤트 — 효과음이 나는 동안 BGM을 완전히 0으로 잠갔다가, 효과음이 끝나는 순간 곧바로 되돌린다.
     · 홀더(ref-count): 효과음마다 홀더를 하나 잡고, 모든 홀더가 풀려야 BGM이 복귀한다(겹쳐도 안 끊김).
     · 홀더마다 '길이 + 여유분'의 안전 폴백 타이머가 붙는다 — 'ended' 이벤트가 안 와도 BGM이 0에 갇히지 않는다.
     · 스킵·되감기·컷신·허브·음소거 토글은 cancelBgmDuck()으로 홀더·타이머를 전부 정리한다.
     · soundOn === false이면 어떤 경로로도 BGM을 올리지 않는다. */
  let bgmMuteSeq = 0;
  const bgmMuteHolders = new Map();  // id -> { id, label, timer, end, refresh }
  let bgmMuteRaf = 0, bgmMuteCur = BGM_VOL, bgmMuteLastFrame = 0, bgmRestoreGuard = 0;
  let voicemailMute = null, hangupMute = null, staticMute = null, vibrateMute = null, handprintMute = null, chimeMute = null, gulpMute = null, radioMute = null;

  function applyBgmVolume(v) {
    bgmMuteCur = Math.max(0, Math.min(1, v));
    try { bgmEl.volume = bgmMuteCur; } catch (e) {}
  }
  function bgmMuteGoal() { return (soundOn && bgmMuteHolders.size === 0) ? BGM_VOL : 0; }
  function bgmMuteTick(now) {
    bgmMuteRaf = 0;
    const dt = bgmMuteLastFrame ? Math.min(120, Math.max(0, now - bgmMuteLastFrame)) : 16;
    bgmMuteLastFrame = now;
    const goal = bgmMuteGoal();
    if (bgmMuteCur === goal) { bgmMuteLastFrame = 0; return; }
    const span = bgmMuteCur > goal ? BGM_MUTE_DOWN_MS : BGM_MUTE_UP_MS;
    const step = (BGM_VOL / Math.max(1, span)) * dt;
    const next = bgmMuteCur > goal ? Math.max(goal, bgmMuteCur - step) : Math.min(goal, bgmMuteCur + step);
    applyBgmVolume(next);
    if (next !== goal) bgmMuteRaf = requestAnimationFrame(bgmMuteTick);
    else bgmMuteLastFrame = 0;
  }
  function kickBgmMute() {
    oceanApply();
    if (bgmMuteRaf) return;
    bgmMuteLastFrame = 0;
    bgmMuteRaf = requestAnimationFrame(bgmMuteTick);
  }
  /* 복귀 램프가 어떤 이유로(백그라운드 rAF 정지 등) 멈춰도 BGM이 0에 남지 않도록 하는 안전장치 */
  function scheduleBgmRestoreGuard() {
    if (bgmRestoreGuard) { clearTimeout(bgmRestoreGuard); bgmRestoreGuard = 0; }
    if (!soundOn || bgmMuteHolders.size) return;
    bgmRestoreGuard = setTimeout(() => {
      bgmRestoreGuard = 0;
      if (!soundOn || bgmMuteHolders.size) return;
      if (bgmMuteCur !== BGM_VOL) {
        if (bgmMuteRaf) { cancelAnimationFrame(bgmMuteRaf); bgmMuteRaf = 0; }
        bgmMuteLastFrame = 0;
        applyBgmVolume(BGM_VOL);
      }
    }, BGM_MUTE_UP_MS + 200);
  }
  function bgmMuteHold(totalMs, label) {
    if (bgmRestoreGuard) { clearTimeout(bgmRestoreGuard); bgmRestoreGuard = 0; }
    const id = ++bgmMuteSeq;
    const rec = { id: id, label: label || '', timer: 0 };
    rec.end = () => bgmMuteEnd(rec);
    rec.refresh = (ms) => {
      if (rec.timer) clearTimeout(rec.timer);
      rec.timer = setTimeout(rec.end, Math.max(60, Number(ms) || 3000));
    };
    rec.refresh(totalMs);
    bgmMuteHolders.set(id, rec);
    kickBgmMute();
    return rec;
  }
  function bgmMuteEnd(rec) {
    if (!rec || !bgmMuteHolders.has(rec.id)) return;
    if (rec.timer) { clearTimeout(rec.timer); rec.timer = 0; }
    bgmMuteHolders.delete(rec.id);
    if (!bgmMuteHolders.size) { kickBgmMute(); scheduleBgmRestoreGuard(); }
  }
  /* 모든 홀더·폴백 타이머를 정리한다.
     rampBack=true → 볼륨을 그대로 둔 채 다음 프레임부터 70ms 램프(스킵 직후 다음 줄 효과음이 이어받을 수 있게)
     기본 → 즉시 원래 음량으로 복귀. soundOn === false이면 볼륨을 0으로 고정하고 절대 올리지 않는다. */
  function cancelBgmDuck(rampBack) {
    if (bgmRestoreGuard) { clearTimeout(bgmRestoreGuard); bgmRestoreGuard = 0; }
    /* v44 — 타이틀 퇴장(손자국) 효과음이 아직 재생 중이면 그 잠금 홀더만은 남긴다.
       전환이 시작되는 3.9s에 startScene 이 cancelBgmDuck()을 불러도 BGM이 손자국 소리 위로 올라오지 않게. */
    const keepHand = (titleExitRunning && handprintMute && bgmMuteHolders.has(handprintMute.id)) ? handprintMute : null;
    bgmMuteHolders.forEach((rec) => { if (rec !== keepHand && rec.timer) clearTimeout(rec.timer); });
    bgmMuteHolders.clear();
    if (keepHand) bgmMuteHolders.set(keepHand.id, keepHand);
    voicemailMute = hangupMute = staticMute = vibrateMute = null;
    chimeMute = null;
    gulpMute = null;
    radioMute = null;
    oceanApply();
    if (!soundOn) {
      if (bgmMuteRaf) { cancelAnimationFrame(bgmMuteRaf); bgmMuteRaf = 0; }
      bgmMuteLastFrame = 0;
      applyBgmVolume(0);
      return;
    }
    if (rampBack || keepHand) { kickBgmMute(); scheduleBgmRestoreGuard(); return; }
    if (bgmMuteRaf) { cancelAnimationFrame(bgmMuteRaf); bgmMuteRaf = 0; }
    bgmMuteLastFrame = 0;
    applyBgmVolume(BGM_VOL);
  }
  function playBgm() {
    if (!soundOn || videoActive || cutsceneActive || view.screen !== 'play') return;
    if (mode === 'dead' || mode === 'ending') return;
    try {
      applyBgmVolume(bgmMuteHolders.size ? 0 : BGM_VOL);
      const p = bgmEl.play();
      if (p && p.catch) p.catch(() => {});
      if (bgmMuteHolders.size) kickBgmMute();
    } catch (e) {}
  }
  function pauseBgm() { try { bgmEl.pause(); } catch (e) {} }
  /* 효과음(오디오 엘리먼트)이 끝나는 순간 — BGM 잠금을 바로 푼다 */
  voicemailEl.addEventListener('ended', () => { if (voicemailMute) { voicemailMute.end(); voicemailMute = null; } });
  hangupEl.addEventListener('ended', () => { if (hangupMute) { hangupMute.end(); hangupMute = null; } });
  /* v44~v45 — 손자국 퇴장 실사 효과음(handprint-exit.mp3)이 끝나는 순간 BGM 잠금을 바로 푼다 */
  sfxHandprintEl.addEventListener('ended', () => { if (handprintMute) { handprintMute.end(); handprintMute = null; } });
  /* v50 — 편의점 문 종소리 실녹음(shop-doorbell.mp3)이 끝나는 순간 BGM 잠금을 바로 푼다 */
  if (doorbellEl) doorbellEl.addEventListener('ended', () => { if (chimeMute) { chimeMute.end(); chimeMute = null; } });
  /* v57 — 생수 꿀꺽(water-gulp.mp3)·구형 라디오 주파수(radio-tuning.mp3) 실녹음이 끝나는 순간 BGM 잠금을 바로 푼다 */
  if (gulpEl) gulpEl.addEventListener('ended', () => { if (gulpMute) { gulpMute.end(); gulpMute = null; } });
  if (radioEl) radioEl.addEventListener('ended', () => { if (radioMute) { radioMute.end(); radioMute = null; } });

  /* v44~v45 — 타이틀 → 게임 전환 실사 효과음: 젖은 손바닥이 유리창에 세 번 닿고(0.40·1.00·1.64s) 끝나는
     handprint-exit.mp3(5.50s, v45 — CC0 1.0 실사 타격 3연타·무변형 미스터리 교체)를 타임라인 0ms부터 재생한다.
     · 라우트 카드 탭(제스처) 안에서 동기 호출되어 iOS Safari 에서도 언락 없이 재생된다.
     · 재생 동안 bgmMuteHold('handprint') 로 BGM 을 완전히 0으로 잠그고, 'ended'(또는 폴백 타이머)에 풀린다. */
  const HANDPRINT_FALLBACK_DUR = 5.50;
  function stopHandprint() {
    try { sfxHandprintEl.pause(); sfxHandprintEl.currentTime = 0; } catch (e) {}
    if (handprintMute) { handprintMute.end(); handprintMute = null; }
  }
  function sfxHandprint() {
    ensureAudio();
    stopHandprint();
    if (!soundOn || !sfxHandprintEl) return;
    const hold = bgmMuteHold(HANDPRINT_FALLBACK_DUR * 1000 + 400, 'handprint');
    handprintMute = hold;
    try {
      sfxHandprintEl.pause();
      sfxHandprintEl.currentTime = 0;
      sfxHandprintEl.volume = 1;
      const p = sfxHandprintEl.play();
      if (p && p.catch) p.catch(() => { if (handprintMute === hold) { hold.end(); handprintMute = null; } });
    } catch (e) { if (handprintMute === hold) { hold.end(); handprintMute = null; } return; }
    const d = (isFinite(sfxHandprintEl.duration) && sfxHandprintEl.duration > 0) ? sfxHandprintEl.duration : HANDPRINT_FALLBACK_DUR;
    hold.refresh(d * 1000 + 350);   /* 실제 길이 + 여유분 — 끝은 'ended' 이벤트가 정확히 알려 준다 */
  }

  function thump(at, f0, f1, dur, vol) {
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(f0, at);
    o.frequency.exponentialRampToValueAtTime(f1, at + dur);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(vol, at + 0.014);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    o.connect(g); g.connect(actx.destination);
    o.start(at); o.stop(at + dur + 0.03);
  }
  function heartbeat() {
    ensureAudio();
    if (!actx || !soundOn) return;
    try {
      const t = actx.currentTime + 0.01;
      thump(t, 58, 38, 0.16, 0.34);
      thump(t + 0.21, 50, 33, 0.18, 0.23);
    } catch (e) {}
  }

  /* ------------------------------ 선택지 특수음 (Web Audio) ------------------------------ */
  let noiseBuf = null, pinkBuf = null;
  let sfxChain = null;               // 현재 재생 중인 특수음 마스터 — 새 특수음 시작 시 정리
  let lastSfx = null;

  function getNoiseBuf() {
    if (!actx) return null;
    if (!noiseBuf) {
      const len = Math.floor(actx.sampleRate * 2);
      noiseBuf = actx.createBuffer(1, len, actx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    return noiseBuf;
  }
  function getPinkBuf() {
    if (!actx) return null;
    if (!pinkBuf) {
      const len = Math.floor(actx.sampleRate * 2);
      pinkBuf = actx.createBuffer(1, len, actx.sampleRate);
      const d = pinkBuf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + w * 0.0555179;
        b1 = 0.99332 * b1 + w * 0.0750759;
        b2 = 0.96900 * b2 + w * 0.1538520;
        b3 = 0.86650 * b3 + w * 0.3104856;
        b4 = 0.55000 * b4 + w * 0.5329522;
        b5 = -0.7616 * b5 - w * 0.0168980;
        d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
        b6 = w * 0.115926;
      }
    }
    return pinkBuf;
  }
  function sfxMaster(vol) {
    const g = actx.createGain();
    g.gain.value = vol;
    g.connect(actx.destination);
    if (sfxChain) { try { sfxChain.disconnect(); } catch (e) {} }
    sfxChain = g;
    return g;
  }
  function noiseNode(buf, at, dur) {
    const s = actx.createBufferSource();
    s.buffer = buf;
    s.loop = true;
    s.start(at, Math.random() * 1.5);
    s.stop(at + dur + 0.05);
    return s;
  }
  function envGain(at, peak, attack, dur, out) {
    const g = actx.createGain();
    const a = Math.min(attack, dur * 0.4);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(peak, at + a);
    g.gain.setValueAtTime(peak, at + Math.max(a, dur - a));
    g.gain.linearRampToValueAtTime(0.0001, at + dur);
    g.connect(out);
    return g;
  }
  function tone(type, freq, at, dur, vol, out, freqEnd) {
    const o = actx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(freq, at);
    if (freqEnd) o.frequency.exponentialRampToValueAtTime(freqEnd, at + dur);
    const g = envGain(at, vol, Math.min(0.012, dur * 0.15), dur, out);
    o.connect(g);
    o.start(at); o.stop(at + dur + 0.03);
  }
  function clickBurst(at, dur, freq, q, vol, out) {
    const src = noiseNode(getNoiseBuf(), at, dur + 0.04);
    const f = actx.createBiquadFilter();
    f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
    const g = envGain(at, vol, 0.0015, dur + 0.008, out);
    src.connect(f); f.connect(g);
  }
  const DTMF = {
    '1': [697, 1209], '2': [697, 1336], '3': [697, 1477],
    '4': [770, 1209], '5': [770, 1336], '6': [770, 1477],
    '7': [852, 1209], '8': [852, 1336], '9': [852, 1477],
    '0': [941, 1336]
  };
  function dtmfTone(d1, d2, at, dur, vol, out) {
    [d1, d2].forEach((f) => {
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(f, at);
      g.gain.setValueAtTime(0.0001, at);
      g.gain.linearRampToValueAtTime(vol, at + 0.004);
      g.gain.setValueAtTime(vol, at + Math.max(0.005, dur - 0.01));
      g.gain.linearRampToValueAtTime(0.0001, at + dur);
      o.connect(g); g.connect(out);
      o.start(at); o.stop(at + dur + 0.015);
    });
  }

  /* 선택지 1 · 바로 다시 건다 — DTMF 다이얼톤(010+8자리)만. 신호음 없이 곧바로 소리샘 안내음(voicemail-off.mp3)이 이어진다 */
  const DIAL_TONES_MS = 1520;
  let lastDialAt = -1e9;
  function sfxDial() {
    ensureAudio();
    if (!actx || !soundOn) return;
    bgmMuteHold(1560, 'dial');   /* DTMF 11자리(1.5s) 동안 BGM 꺼진 채 유지 — 이어지는 소리샘 안내음이 바로 이어받는다 */
    try {
      const t = actx.currentTime + 0.02;
      const master = sfxMaster(0.17);
      let digits = '010';
      for (let i = 0; i < 8; i++) digits += String(Math.floor(Math.random() * 10));
      const step = 0.14, toneDur = 0.08;
      for (let i = 0; i < digits.length; i++) {
        const pair = DTMF[digits[i]] || DTMF['0'];
        dtmfTone(pair[0], pair[1], t + i * step, toneDur, 0.55, master);
      }
    } catch (e) {}
  }

  /* 프롤로그 선택지 1 · 소리샘 안내음 — 다이얼톤이 끝나는 자연스러운 시점에 시작하고,
     재생이 끝나는 순간('ended') BGM을 곧바로 되돌린다. */
  let voicemailTimer = 0;
  const VOICEMAIL_FALLBACK_DUR = 5.75;
  function cancelVoicemailStart() {
    if (voicemailTimer) { clearTimeout(voicemailTimer); voicemailTimer = 0; }
  }
  function stopVoicemail() {
    cancelVoicemailStart();
    try { voicemailEl.pause(); voicemailEl.currentTime = 0; } catch (e) {}
    if (voicemailMute) { voicemailMute.end(); voicemailMute = null; }
  }
  function sfxVoicemail() {
    ensureAudio();
    if (!soundOn || !voicemailEl) return;
    stopHangup();
    cancelVoicemailStart();
    if (voicemailMute) { voicemailMute.end(); voicemailMute = null; }
    const sinceDial = performance.now() - lastDialAt;
    const wait = (sinceDial >= 0 && sinceDial < DIAL_TONES_MS) ? (DIAL_TONES_MS - sinceDial) : 0;
    /* 다이얼톤이 남아 있으면 그 끝부터 안내음이 끝날 때까지('ended') BGM을 0으로 잠근다 */
    const hold = bgmMuteHold(wait + VOICEMAIL_FALLBACK_DUR * 1000 + 400, 'voicemail');
    voicemailMute = hold;
    /* iOS Safari 언락 — 탭 제스처 안에서 요소를 한 번 재생했다 멈춰 둔다 */
    try {
      voicemailEl.pause();
      voicemailEl.currentTime = 0;
      voicemailEl.volume = 0;
      const p0 = voicemailEl.play();
      if (p0 && p0.catch) p0.catch(() => {});
      voicemailEl.pause();
      voicemailEl.currentTime = 0;
      voicemailEl.volume = 1;
    } catch (e) {}
    const start = () => {
      voicemailTimer = 0;
      if (!soundOn || view.screen !== 'play') { if (voicemailMute === hold) { hold.end(); voicemailMute = null; } return; }
      try {
        voicemailEl.pause();
        voicemailEl.currentTime = 0;
        voicemailEl.volume = 1;
        const p = voicemailEl.play();
        if (p && p.catch) p.catch(() => { if (voicemailMute === hold) { hold.end(); voicemailMute = null; } });
      } catch (e) { if (voicemailMute === hold) { hold.end(); voicemailMute = null; } }
      const d = (isFinite(voicemailEl.duration) && voicemailEl.duration > 0) ? voicemailEl.duration : VOICEMAIL_FALLBACK_DUR;
      hold.refresh(d * 1000 + 350);   /* 실제 길이 + 여유분 — 끝은 'ended' 이벤트가 정확히 알려 준다 */
    };
    if (wait > 30) voicemailTimer = setTimeout(start, wait + 20);
    else start();
  }

  /* 선택지 2 · 문자 남기고 기록 열기 — 탭 → 자판 연타 6회 → 상승 whoosh → UI 팝/차임 */
  function sfxSms() {
    ensureAudio();
    if (!actx || !soundOn) return;
    bgmMuteHold(1900, 'sms');
    try {
      const t = actx.currentTime + 0.02;
      const master = sfxMaster(0.34);
      clickBurst(t, 0.05, 2200, 0.7, 0.9, master);
      tone('sine', 2400, t, 0.025, 0.25, master, 1400);
      const kbStart = t + 0.14;
      for (let i = 0; i < 6; i++) {
        const at = kbStart + i * 0.072 + Math.random() * 0.012;
        clickBurst(at, 0.022, 2800 + Math.random() * 900, 0.85, 0.55, master);
        tone('sine', 1900 + Math.random() * 300, at, 0.018, 0.18, master, 900);
      }
      const whStart = kbStart + 6 * 0.072 + 0.06;
      const whDur = 0.42;
      const whSrc = noiseNode(getNoiseBuf(), whStart, whDur + 0.1);
      const whF = actx.createBiquadFilter();
      whF.type = 'bandpass'; whF.Q.value = 1.1;
      whF.frequency.setValueAtTime(420, whStart);
      whF.frequency.exponentialRampToValueAtTime(2600, whStart + whDur);
      const whG = actx.createGain();
      whG.gain.setValueAtTime(0.0001, whStart);
      whG.gain.linearRampToValueAtTime(0.5, whStart + whDur * 0.62);
      whG.gain.linearRampToValueAtTime(0.0001, whStart + whDur);
      whSrc.connect(whF); whF.connect(whG); whG.connect(master);
      const pop = whStart + whDur + 0.12;
      tone('sine', 520, pop, 0.09, 0.5, master, 920);
      tone('sine', 987.77, pop + 0.13, 0.34, 0.34, master);
      tone('sine', 1318.51, pop + 0.24, 0.42, 0.26, master);
      tone('sine', 1975.53, pop + 0.24, 0.36, 0.08, master);
    } catch (e) {}
  }

  /* 선택지 3 · 담배 한 대 — 라이터 찰칵-치익 → 핑크노이즈 숨 exhale 1.4초 */
  function sfxLighter() {
    ensureAudio();
    if (!actx || !soundOn) return;
    bgmMuteHold(2040, 'lighter');
    try {
      const t = actx.currentTime + 0.02;
      const master = sfxMaster(0.24);
      /* 찰칵 — 부싯돌 긁힘: 고역 버스트 + 금속 클릭 */
      clickBurst(t, 0.03, 4600, 1.0, 0.8, master);
      tone('square', 3400, t, 0.012, 0.16, master, 1200);
      const scrSrc = noiseNode(getNoiseBuf(), t + 0.018, 0.105);
      const scrF = actx.createBiquadFilter();
      scrF.type = 'highpass'; scrF.frequency.value = 3200;
      const scrG = envGain(t + 0.018, 0.5, 0.008, 0.075, master);
      scrSrc.connect(scrF); scrF.connect(scrG);
      /* 치익 — 불이 붙는 고역 히스 */
      const hStart = t + 0.14, hDur = 0.3;
      const hSrc = noiseNode(getNoiseBuf(), hStart, hDur + 0.05);
      const hF = actx.createBiquadFilter();
      hF.type = 'bandpass'; hF.Q.value = 0.9;
      hF.frequency.setValueAtTime(4200, hStart);
      hF.frequency.exponentialRampToValueAtTime(2600, hStart + hDur);
      const hG = actx.createGain();
      hG.gain.setValueAtTime(0.0001, hStart);
      hG.gain.linearRampToValueAtTime(0.55, hStart + 0.025);
      hG.gain.exponentialRampToValueAtTime(0.0001, hStart + hDur);
      hSrc.connect(hF); hF.connect(hG); hG.connect(master);
      /* 후— 숨을 내뱉는 소리 */
      const eStart = t + 0.55, eDur = 1.4;
      const eSrc = noiseNode(getPinkBuf(), eStart, eDur + 0.08);
      const eLp = actx.createBiquadFilter();
      eLp.type = 'lowpass'; eLp.Q.value = 0.5;
      eLp.frequency.setValueAtTime(1100, eStart);
      eLp.frequency.exponentialRampToValueAtTime(380, eStart + eDur);
      const eBp = actx.createBiquadFilter();
      eBp.type = 'bandpass'; eBp.Q.value = 0.6; eBp.frequency.value = 700;
      const eG = actx.createGain();
      eG.gain.setValueAtTime(0.0001, eStart);
      eG.gain.linearRampToValueAtTime(0.85, eStart + 0.22);
      eG.gain.linearRampToValueAtTime(0.55, eStart + 0.7);
      eG.gain.linearRampToValueAtTime(0.0001, eStart + eDur);
      eSrc.connect(eLp); eLp.connect(eBp); eBp.connect(eG); eG.connect(master);
    } catch (e) {}
  }

  /* 대사 줄 특수음 · 전화선 전파 노이즈 — 치지지지직
     버스트-끊김(30~90ms 완전 무음)-버스트… 롱 글리치 뒤 '뚝' 컷. 한 줄로 이어지는 소음 벽이 아니다. */
  let staticChain = null;            // 현재 재생 중인 전화선 잡음 마스터 — '뚝' 종료음이 시작되는 순간 바로 끊는다
  function stopStatic() {
    const ch = staticChain;
    staticChain = null;
    if (staticMute) { staticMute.end(); staticMute = null; }
    if (!ch) return;
    if (sfxChain === ch) sfxChain = null;
    try {
      if (actx) {
        const now = actx.currentTime;
        /* 딱 잘라 끊으면 '툭' 하는 팝이 생기므로 20ms만 부드럽게 0으로 내리고 연결을 끊는다 */
        try {
          const cur = ch.gain.value;
          ch.gain.cancelScheduledValues(now);
          ch.gain.setValueAtTime(cur, now);
          ch.gain.linearRampToValueAtTime(0.0001, now + 0.02);
        } catch (e) {}
      }
      setTimeout(() => { try { ch.disconnect(); } catch (e) {} }, 70);
    } catch (e) { try { ch.disconnect(); } catch (e2) {} }
  }
  function sfxStatic() {
    ensureAudio();
    if (!actx || !soundOn) return;
    if (staticMute) { staticMute.end(); staticMute = null; }
    staticMute = bgmMuteHold(1200, 'static');
    try {
      const t = actx.currentTime + 0.02;
      const master = sfxMaster(0.2);
      staticChain = master;
      const dur = 1.1;
      const src = noiseNode(getNoiseBuf(), t, dur + 0.06);

      /* 800~2800Hz 전화선 대역 — 대역 밖은 급하게 잘라내고 살짝 공명을 얹는다 */
      const hp = actx.createBiquadFilter();
      hp.type = 'highpass'; hp.frequency.value = 800; hp.Q.value = 0.7;
      const lp = actx.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.value = 2800; lp.Q.value = 0.7;
      const bp = actx.createBiquadFilter();
      bp.type = 'bandpass'; bp.frequency.value = 1650; bp.Q.value = 0.5;

      /* 낡은 수화기가 찢어지는 듯한 약한 왜곡 */
      const shaper = actx.createWaveShaper();
      const curve = new Float32Array(256);
      for (let i = 0; i < 256; i++) {
        const x = (i / 255) * 2 - 1;
        curve[i] = Math.tanh(x * 2.2) / Math.tanh(2.2);
      }
      shaper.curve = curve; shaper.oversample = '2x';

      /* 하드 게이트 — 버스트 사이는 게인이 0으로 떨어지는 진짜 끊김 */
      const gate = actx.createGain();
      gate.gain.setValueAtTime(0.0001, t);

      /* [시작, 끝, 피크] — 끊김 간격 65ms · 70ms · 80ms (전부 30~90ms) */
      const segs = [
        [0.00, 0.115, 0.70],
        [0.18, 0.335, 0.95],
        [0.405, 0.49, 0.56],
        [0.57, 0.985, 1.0]
      ];
      segs.forEach(([s, e, amp], si) => {
        const a0 = t + s, a1 = t + e;
        gate.gain.setValueAtTime(0.0001, a0);
        gate.gain.linearRampToValueAtTime(amp, a0 + 0.004);
        /* 버스트 내부 크래클 AM — 불규칙한 8~18ms 계단으로 지지직거리게 */
        const n = Math.max(3, Math.round((e - s) / 0.016));
        for (let i = 1; i < n; i++) {
          const at = a0 + (e - s) * (i / n);
          if (at > a0 + 0.007 && at < a1 - 0.01) {
            gate.gain.setValueAtTime(Math.min(1.15, amp * (0.25 + Math.random() * 0.9)), at);
          }
        }
        gate.gain.setValueAtTime(amp * (0.45 + Math.random() * 0.45), a1 - 0.012);
        gate.gain.linearRampToValueAtTime(0.0001, a1);   /* 하드 컷 — 꼬리 없이 뚝 */
        /* 버스트 머리의 날카로운 크래클 틱 */
        clickBurst(a0, 0.014, 1700 + Math.random() * 800, 0.9, 0.32, master);
        if (si === 3) {
          /* 롱 글리치 안쪽 — 빠른 38Hz 플러터로 신호가 끊겼다 붙었다 */
          const flSrc = noiseNode(getNoiseBuf(), a0 + 0.08, 0.3);
          const flF = actx.createBiquadFilter();
          flF.type = 'bandpass'; flF.frequency.value = 1200; flF.Q.value = 2.2;
          const flG = actx.createGain();
          flG.gain.setValueAtTime(0.0001, a0 + 0.08);
          for (let k = 0; k < 8; k++) {
            const at = a0 + 0.085 + k * 0.036;
            flG.gain.setValueAtTime(k % 2 ? 0.0001 : 0.5, at);
            flG.gain.setValueAtTime(k % 2 ? 0.5 : 0.0001, at + 0.017);
          }
          flG.gain.setValueAtTime(0.0001, a0 + 0.38);
          flSrc.connect(flF); flF.connect(flG); flG.connect(master);
        }
      });

      src.connect(hp); hp.connect(lp); lp.connect(bp); bp.connect(shaper); shaper.connect(gate); gate.connect(master);

      /* 잠깐 스미는 낮은 회선 웅— (50/100Hz, 아주 작게) */
      tone('sine', 50, t + 0.55, 0.42, 0.14, master);
      tone('sine', 100, t + 0.55, 0.42, 0.045, master);

      /* 끝 — 짧은 정적 무음 뒤 왜곡된 '뚝' 컷아웃 */
      const cut = t + 1.02;
      tone('sine', 165, cut, 0.075, 0.6, master, 52);
      clickBurst(cut, 0.02, 1250, 0.8, 0.45, master);
    } catch (e) {}
  }

  /* 수화기 '뚝' 끊김 — 저작권 프리 표준 한국 통화 종료음(480Hz+620Hz, 뚜— 뚜— 뚜—) hangup-tone.mp3.
     그 순간 앞서 나던 전화선 잡음(static)은 20ms 램프로 바로 정리하고,
     재생(톤 끝 5.48s) 동안 BGM을 0으로 잠근 뒤 끝나는 순간 곧바로 되돌린다. */
  const HANGUP_FALLBACK_DUR = 5.5;
  const HANGUP_TONE_END = 5.48;      // 파일 안 마지막 톤이 끝나는 지점(뒤 0.5s는 여운 무음)
  function stopHangup() {
    if (hangupEl) {
      try {
        hangupEl.pause();
        hangupEl.currentTime = 0;
      } catch (e) {}
    }
    if (hangupMute) { hangupMute.end(); hangupMute = null; }
  }
  function sfxHangup() {
    ensureAudio();
    if (!soundOn) return;
    if (!hangupEl) { stopStatic(); return; }
    if (hangupMute) { hangupMute.end(); hangupMute = null; }
    const d0 = (isFinite(hangupEl.duration) && hangupEl.duration > 0) ? hangupEl.duration : HANGUP_FALLBACK_DUR;
    const toneEnd = Math.min(d0, HANGUP_TONE_END);
    /* '뚝' 종료음 홀더를 먼저 잡고 잡음(static)을 끊는다 — 두 소리가 맞물려도 BGM이 순간적으로 올라오지 않게 */
    const hold = bgmMuteHold(toneEnd * 1000 + 60, 'hangup');
    hangupMute = hold;
    stopStatic();                    /* '뚝' — 앞선 잡음은 이 순간 끊는다 */
    try {
      hangupEl.pause();
      hangupEl.currentTime = 0;
      hangupEl.volume = 1;
      const p = hangupEl.play();
      if (p && p.catch) p.catch(() => { if (hangupMute === hold) { hold.end(); hangupMute = null; } });
    } catch (e) { if (hangupMute === hold) { hold.end(); hangupMute = null; } return; }
    hold.refresh(toneEnd * 1000 + 60);   /* 마지막 톤이 끝나는 5.48s 직후('ended' 이벤트도 함께) BGM 복귀 */
  }

  /* 대사 줄 특수음 · 휴대전화 진동 — 작업대 위 철판에 놓인 폰이 두 번(0.42s 진동 · 0.35s 정지 · 0.42s 진동) 거칠게 떤다.
     모터 윙윙(118Hz 사각 + 59Hz 서브 + 236Hz 금속성 떨림)을 Web Audio로 합성하고,
     지원 기기(Android 등)에서는 실제 하드웨어 진동도 함께 울린다(iOS Safari는 OS 정책상 navigator.vibrate를 무시). */
  let buzzTimer = 0;
  const BUZZ_PULSES = [[0, 0.42], [0.77, 0.42]];
  const BUZZ_TOTAL_MS = 1190;
  function stopVibrate() {
    if (buzzTimer) { clearTimeout(buzzTimer); buzzTimer = 0; }
    try { appEl.classList.remove('buzz-shake'); } catch (e) {}
    try { if (navigator.vibrate) navigator.vibrate(0); } catch (e) {}
    if (vibrateMute) { vibrateMute.end(); vibrateMute = null; }
  }
  function sfxVibrate() {
    ensureAudio();
    if (!soundOn) return;
    stopVibrate();
    vibrateMute = bgmMuteHold(BUZZ_TOTAL_MS + 80, 'vibrate');   /* 두 박자 진동(1.19s) 내내 BGM 0 */
    /* 화면 미세 떨림 — 두 박자에 딱 맞춘 CSS 애니메이션(translate3d만 사용) */
    try {
      void appEl.offsetWidth;
      appEl.classList.add('buzz-shake');
      buzzTimer = setTimeout(() => { buzzTimer = 0; appEl.classList.remove('buzz-shake'); }, BUZZ_TOTAL_MS + 40);
    } catch (e) {}
    /* 실제 기기 진동 (Android 등 지원 브라우저) */
    try { if (navigator.vibrate) navigator.vibrate([420, 350, 420]); } catch (e) {}
    if (!actx) return;
    try {
      const t = actx.currentTime + 0.02;
      const master = sfxMaster(0.5);
      const setEnv = (g, a0, dur, peak) => {
        const atk = 0.03, rel = 0.075;
        g.gain.setValueAtTime(0.0001, a0);
        g.gain.linearRampToValueAtTime(peak, a0 + atk);
        g.gain.setValueAtTime(peak, a0 + dur - rel);
        g.gain.exponentialRampToValueAtTime(0.0001, a0 + dur);
      };
      BUZZ_PULSES.forEach(([off, dur]) => {
        const a0 = t + off;
        const aEnd = a0 + dur;
        /* 1) 진동 모터 본체 — 낮게 윙— 우는 사각파(118Hz). 모터가 붙는 첫 50ms엔 피치가 살짝 올라간다 */
        const o1 = actx.createOscillator(), g1 = actx.createGain(), lp = actx.createBiquadFilter();
        o1.type = 'square';
        o1.frequency.setValueAtTime(114, a0);
        o1.frequency.linearRampToValueAtTime(119.5, a0 + 0.05);
        o1.frequency.linearRampToValueAtTime(117.6, aEnd);
        lp.type = 'lowpass'; lp.frequency.value = 620; lp.Q.value = 0.8;
        setEnv(g1, a0, dur, 0.5);
        o1.connect(lp); lp.connect(g1); g1.connect(master);
        o1.start(a0); o1.stop(aEnd + 0.05);

        /* 2) 59Hz 서브 — 철판 작업대가 함께 우는 낮은 몸통 */
        const o2 = actx.createOscillator(), g2 = actx.createGain();
        o2.type = 'sine';
        o2.frequency.setValueAtTime(59, a0);
        o2.frequency.linearRampToValueAtTime(58.2, aEnd);
        setEnv(g2, a0, dur, 0.55);
        o2.connect(g2); g2.connect(master);
        o2.start(a0); o2.stop(aEnd + 0.05);

        /* 3) 236Hz 금속성 떨림 — 폰 껍데기·나사가 철판에 부딪히는 거친 질감. 좁은 밴드패스 + 빠른 요동으로 살짝만 */
        const o3 = actx.createOscillator(), g3 = actx.createGain(), bp = actx.createBiquadFilter();
        const am = actx.createGain();
        o3.type = 'sawtooth';
        o3.frequency.setValueAtTime(236, a0);
        o3.frequency.linearRampToValueAtTime(234, aEnd);
        bp.type = 'bandpass'; bp.frequency.value = 780; bp.Q.value = 1.3;
        am.gain.setValueAtTime(0.0001, a0);
        const steps = Math.round(dur / 0.023);
        for (let i = 0; i < steps; i++) {
          const at = a0 + i * (dur / steps);
          am.gain.setValueAtTime(0.45 + Math.random() * 0.55, at);
        }
        setEnv(g3, a0, dur, 0.34);
        o3.connect(bp); bp.connect(am); am.connect(g3); g3.connect(master);
        o3.start(a0); o3.stop(aEnd + 0.05);
      });
    } catch (e) {}
  }
  /* 수신 전화 벨 — 2.2초마다 아주 여리게 울리는 진동벨(두 박자). 기존 진동 합성(사각 118Hz + 59Hz 서브)을 낮춘 음량으로 재사용 */
  const RING_PULSES = [[0, 0.42], [0.70, 0.34]];
  function sfxIncomingRing() {
    ensureAudio();
    if (!actx || !soundOn) return;
    try {
      const t = actx.currentTime + 0.02;
      const master = sfxMaster(0.24);
      RING_PULSES.forEach(([off, dur]) => {
        const a0 = t + off;
        const o1 = actx.createOscillator(), g1 = actx.createGain(), lp = actx.createBiquadFilter();
        o1.type = 'square';
        o1.frequency.setValueAtTime(115, a0);
        o1.frequency.linearRampToValueAtTime(119, a0 + 0.05);
        o1.frequency.linearRampToValueAtTime(117, a0 + dur);
        lp.type = 'lowpass'; lp.frequency.value = 480; lp.Q.value = 0.7;
        g1.gain.setValueAtTime(0.0001, a0);
        g1.gain.linearRampToValueAtTime(0.5, a0 + 0.035);
        g1.gain.setValueAtTime(0.5, a0 + dur - 0.07);
        g1.gain.exponentialRampToValueAtTime(0.0001, a0 + dur);
        o1.connect(lp); lp.connect(g1); g1.connect(master);
        o1.start(a0); o1.stop(a0 + dur + 0.04);
        const o2 = actx.createOscillator(), g2 = actx.createGain();
        o2.type = 'sine';
        o2.frequency.setValueAtTime(58, a0);
        g2.gain.setValueAtTime(0.0001, a0);
        g2.gain.linearRampToValueAtTime(0.45, a0 + 0.04);
        g2.gain.setValueAtTime(0.45, a0 + dur - 0.07);
        g2.gain.exponentialRampToValueAtTime(0.0001, a0 + dur);
        o2.connect(g2); g2.connect(master);
        o2.start(a0); o2.stop(a0 + dur + 0.04);
      });
    } catch (e) {}
  }
  /* 통화 연결 픽업 — 손끝이 유리에 닿는 짧은 '톡' + 부드럽게 올라가는 두 음(660→880, 990→1320Hz) */
  function sfxPickup() {
    ensureAudio();
    if (!actx || !soundOn) return;
    bgmMuteHold(320, 'pickup');
    try {
      const t = actx.currentTime + 0.01;
      const master = sfxMaster(0.4);
      const c = noiseNode(getNoiseBuf(), t, 0.03);
      const hp = actx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 1500; hp.Q.value = 0.7;
      const cg = envGain(t, 0.34, 0.0015, 0.028, master);
      c.connect(hp); hp.connect(cg);
      tone('sine', 660, t + 0.02, 0.085, 0.3, master, 880);
      tone('sine', 990, t + 0.10, 0.11, 0.24, master, 1320);
    } catch (e) {}
  }

  /* 대사 줄 특수음 · 숨죽이기 — 들이마심(0.65s) → 숨 참기 1.1s(심장 두 번 쿵, 쿵) → 떨리는 내쉼(1.25s)
     나는 동안 BGM을 완전히 끄고, 끝나면 곧바로 되돌린다. */
  function sfxHoldbreath() {
    ensureAudio();
    if (!actx || !soundOn) return;
    bgmMuteHold(3100, 'holdbreath');   /* 들이마심 0.65s + 정적 1.1s + 내쉼 1.25s — 끝나는 대로 복귀 */
    try {
      const t = actx.currentTime + 0.02;
      const master = sfxMaster(0.36);

      /* 1) 후드득— 들이마심 0.65초: 900→1300Hz 대역, Q=2.5, 부드러운 상승 엔벨로프 */
      const inDur = 0.65;
      const inSrc = noiseNode(getPinkBuf(), t, inDur + 0.06);
      const inBp = actx.createBiquadFilter();
      inBp.type = 'bandpass'; inBp.Q.value = 2.5;
      inBp.frequency.setValueAtTime(900, t);
      inBp.frequency.exponentialRampToValueAtTime(1300, t + inDur * 0.85);
      const inHp = actx.createBiquadFilter();
      inHp.type = 'highpass'; inHp.frequency.value = 320; inHp.Q.value = 0.6;
      const inG = actx.createGain();
      inG.gain.setValueAtTime(0.0001, t);
      inG.gain.linearRampToValueAtTime(0.50, t + 0.05);
      inG.gain.linearRampToValueAtTime(0.56, t + 0.30);
      inG.gain.linearRampToValueAtTime(0.34, t + 0.50);
      inG.gain.linearRampToValueAtTime(0.0001, t + inDur);
      inSrc.connect(inHp); inHp.connect(inBp); inBp.connect(inG); inG.connect(master);
      /* 들이마실 때 목이 조여드는 아주 옅은 숨결 하이 층 */
      const inAirSrc = noiseNode(getNoiseBuf(), t + 0.02, inDur);
      const inAirF = actx.createBiquadFilter();
      inAirF.type = 'bandpass'; inAirF.Q.value = 1.4; inAirF.frequency.value = 2600;
      const inAirG = envGain(t + 0.02, 0.10, 0.14, inDur - 0.12, master);
      inAirSrc.connect(inAirF); inAirF.connect(inAirG);

      /* 2) 숨을 참는다 — 1.1초의 정적. 그 안에 심장이 두 번, 쿵-쿵 … 쿵-쿵 */
      const h0 = t + inDur + 0.02;               /* 참기 시작 */
      const muffle = actx.createBiquadFilter();
      muffle.type = 'lowpass'; muffle.frequency.value = 190; muffle.Q.value = 0.5;
      muffle.connect(master);
      const lubDub = (at, vol) => {
        const beat = (a, f0, f1, d, v) => {
          const o = actx.createOscillator(), g = actx.createGain();
          o.type = 'sine';
          o.frequency.setValueAtTime(f0, a);
          o.frequency.exponentialRampToValueAtTime(f1, a + d);
          g.gain.setValueAtTime(0.0001, a);
          g.gain.exponentialRampToValueAtTime(v, a + 0.022);
          g.gain.exponentialRampToValueAtTime(0.0001, a + d);
          o.connect(g); g.connect(muffle);
          o.start(a); o.stop(a + d + 0.04);
          /* 폰 스피커에서도 들리게 하는 옅은 2배음 */
          const o2 = actx.createOscillator(), g2 = actx.createGain();
          o2.type = 'triangle';
          o2.frequency.setValueAtTime(f0 * 2, a);
          o2.frequency.exponentialRampToValueAtTime(f1 * 2, a + d);
          g2.gain.setValueAtTime(0.0001, a);
          g2.gain.exponentialRampToValueAtTime(v * 0.16, a + 0.02);
          g2.gain.exponentialRampToValueAtTime(0.0001, a + d * 0.9);
          o2.connect(g2); g2.connect(muffle);
          o2.start(a); o2.stop(a + d + 0.04);
        };
        beat(at, 52, 38, 0.16, vol);              /* 럽 — 52→38Hz */
        beat(at + 0.19, 50, 36, 0.13, vol * 0.62); /* 덥 */
      };
      lubDub(h0 + 0.16, 0.50);
      lubDub(h0 + 0.70, 0.42);

      /* 3) 후— 떨리는 내쉼 1.25초: 420→220Hz 대역, 느린 5Hz 떨림(LFO), 서서히 사그라듦 */
      const outAt = h0 + 1.10;
      const outDur = 1.25;
      const outSrc = noiseNode(getPinkBuf(), outAt, outDur + 0.08);
      const outBp = actx.createBiquadFilter();
      outBp.type = 'bandpass'; outBp.Q.value = 1.3;
      outBp.frequency.setValueAtTime(420, outAt);
      outBp.frequency.exponentialRampToValueAtTime(220, outAt + outDur * 0.9);
      const outLp = actx.createBiquadFilter();
      outLp.type = 'lowpass'; outLp.frequency.value = 1100; outLp.Q.value = 0.5;
      const trem = actx.createGain();
      trem.gain.value = 0.5;
      const lfo = actx.createOscillator();
      lfo.type = 'sine'; lfo.frequency.setValueAtTime(5.4, outAt);
      lfo.frequency.linearRampToValueAtTime(4.4, outAt + outDur);
      const lfoG = actx.createGain();
      lfoG.gain.setValueAtTime(0.20, outAt);
      lfoG.gain.linearRampToValueAtTime(0.13, outAt + outDur);
      lfo.connect(lfoG); lfoG.connect(trem.gain);
      lfo.start(outAt); lfo.stop(outAt + outDur + 0.05);
      const outG = actx.createGain();
      outG.gain.setValueAtTime(0.0001, outAt);
      outG.gain.linearRampToValueAtTime(0.44, outAt + 0.20);
      outG.gain.linearRampToValueAtTime(0.30, outAt + 0.62);
      outG.gain.linearRampToValueAtTime(0.10, outAt + 0.98);
      outG.gain.linearRampToValueAtTime(0.0001, outAt + outDur);
      outSrc.connect(outBp); outBp.connect(outLp); outLp.connect(trem); trem.connect(outG); outG.connect(master);
    } catch (e) {}
  }

  /* 대사 줄 특수음 · 민재의 놀란 숨 — 떨리는 얕은 들이마심 두 모금(0.35초), 여린 음량 */
  function sfxGasp() {
    ensureAudio();
    if (!actx || !soundOn) return;
    bgmMuteHold(460, 'gasp');
    try {
      const t = actx.currentTime + 0.02;
      const master = sfxMaster(0.22);
      const dur = 0.35;
      const src = noiseNode(getPinkBuf(), t, dur + 0.06);
      const bp = actx.createBiquadFilter();
      bp.type = 'bandpass'; bp.Q.value = 2.2;
      bp.frequency.setValueAtTime(820, t);
      bp.frequency.exponentialRampToValueAtTime(1500, t + dur);
      const trem = actx.createGain(); trem.gain.value = 0.6;
      const lfo = actx.createOscillator(); lfo.type = 'sine'; lfo.frequency.value = 12.5;
      const lfoG = actx.createGain(); lfoG.gain.value = 0.28;
      lfo.connect(lfoG); lfoG.connect(trem.gain);
      lfo.start(t); lfo.stop(t + dur + 0.03);
      const env = actx.createGain();
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(0.55, t + 0.045);
      env.gain.linearRampToValueAtTime(0.12, t + 0.115);
      env.gain.linearRampToValueAtTime(0.0001, t + 0.155);
      env.gain.linearRampToValueAtTime(0.46, t + 0.20);
      env.gain.linearRampToValueAtTime(0.0001, t + dur);
      src.connect(bp); bp.connect(trem); trem.connect(env); env.connect(master);
    } catch (e) {}
  }

  /* v45 — 편의점 자동문 알림음 '띵동' 합성 폴백 — 혼자 울리는 두 음(1318→1046Hz). 살짝 내려앉은 피치와 끝의 흐려짐이 으스스함.
     v50 부터는 실제 놋쇠 문 종 실녹음(shop-doorbell.mp3)을 먼저 재생하고, 그게 실패할 때만 이 합성음으로 돌아간다. */
  function sfxChimeSynth() {
    ensureAudio();
    if (!actx || !soundOn) return;
    bgmMuteHold(1650, 'chime');
    try {
      const t = actx.currentTime + 0.02;
      const master = sfxMaster(0.16);
      const bell = (f, at, dur, vol, bend) => {
        const o = actx.createOscillator(), o2 = actx.createOscillator(), g = actx.createGain();
        const g2 = actx.createGain(), lp = actx.createBiquadFilter();
        o.type = 'triangle'; o2.type = 'sine';
        o.frequency.setValueAtTime(f, at);
        o.frequency.exponentialRampToValueAtTime(f * (bend || 1), at + dur);
        o2.frequency.setValueAtTime(f * 2.01, at);
        o2.frequency.exponentialRampToValueAtTime(f * 2.01 * (bend || 1), at + dur);
        g2.gain.value = 0.16;
        lp.type = 'lowpass'; lp.frequency.value = 3600; lp.Q.value = 0.4;
        g.gain.setValueAtTime(0.0001, at);
        g.gain.linearRampToValueAtTime(vol, at + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
        o.connect(g); o2.connect(g2); g2.connect(g); g.connect(lp); lp.connect(master);
        o.start(at); o.stop(at + dur + 0.05); o2.start(at); o2.stop(at + dur + 0.05);
      };
      bell(1318.51 * 0.994, t, 0.52, 0.9, 0.997);
      bell(1046.5 * 0.988, t + 0.40, 1.15, 0.85, 0.966);
    } catch (e) {}
  }

  /* v50 — 편의점 문 종소리: 실제 작은 놋쇠 종 실녹음 shop-doorbell.mp3 (CC0 1.0, BPlayers 'Shop Door Bell Ringing' 0.81–2.06s 구간).
     · 4.503s 단일 '딸랑~' — 재생 동안 BGM 을 잠그고 'ended'(또는 폴백 타이머)에 푼다.
     · 파일이 없거나 재생이 막히면(자동재생 차단·미지원 등) v45 합성 '띵동'으로 폴백한다. */
  const SHOPDOORBELL_FALLBACK_DUR = 4.503;
  function stopChime() {
    try { if (doorbellEl) { doorbellEl.pause(); doorbellEl.currentTime = 0; } } catch (e) {}
    if (chimeMute) { chimeMute.end(); chimeMute = null; }
  }
  function sfxChime() {
    ensureAudio();
    if (!actx || !soundOn) return;
    stopChime();
    if (!doorbellEl || !doorbellEl.getAttribute('src')) { sfxChimeSynth(); return; }
    const hold = bgmMuteHold(SHOPDOORBELL_FALLBACK_DUR * 1000 + 450, 'chime');
    chimeMute = hold;
    let p;
    try {
      doorbellEl.pause();
      doorbellEl.currentTime = 0;
      doorbellEl.volume = 1;
      p = doorbellEl.play();
    } catch (e) {
      if (chimeMute === hold) { hold.end(); chimeMute = null; }
      sfxChimeSynth();
      return;
    }
    if (p && p.then) {
      p.then(() => {
        if (chimeMute !== hold) return;
        const d = (isFinite(doorbellEl.duration) && doorbellEl.duration > 0) ? doorbellEl.duration : SHOPDOORBELL_FALLBACK_DUR;
        hold.refresh(d * 1000 + 450);
      }).catch(() => {
        if (chimeMute === hold) { hold.end(); chimeMute = null; }
        sfxChimeSynth();
      });
    }
  }

  /* v57 — 생수 꿀꺽꿀꺽: 실제 녹음 water-gulp.mp3 (CC0 1.0, anagar 'Human Water Gulp Swallow' 6연발 꿀꺽 3.50s 구간).
     · 재생 동안 BGM 을 잠그고 'ended'(또는 폴백 타이머)에 푼다. 합성 폴백 없음 — 실녹음 전용. */
  const WATERGULP_FALLBACK_DUR = 3.50;
  function stopGulp() {
    try { if (gulpEl) { gulpEl.pause(); gulpEl.currentTime = 0; } } catch (e) {}
    if (gulpMute) { gulpMute.end(); gulpMute = null; }
  }
  function sfxGulp() {
    ensureAudio();
    stopGulp();
    if (!soundOn || !gulpEl || !gulpEl.getAttribute('src')) return;
    const hold = bgmMuteHold(WATERGULP_FALLBACK_DUR * 1000 + 450, 'gulp');
    gulpMute = hold;
    let p;
    try {
      gulpEl.pause();
      gulpEl.currentTime = 0;
      gulpEl.volume = 1;
      p = gulpEl.play();
    } catch (e) {
      if (gulpMute === hold) { hold.end(); gulpMute = null; }
      return;
    }
    if (p && p.then) {
      p.then(() => {
        if (gulpMute !== hold) return;
        const d = (isFinite(gulpEl.duration) && gulpEl.duration > 0) ? gulpEl.duration : WATERGULP_FALLBACK_DUR;
        hold.refresh(d * 1000 + 450);
      }).catch(() => {
        if (gulpMute === hold) { hold.end(); gulpMute = null; }
      });
    }
  }

  /* v57 — 구형 AM 라디오 다이얼: 실제 녹음 radio-tuning.mp3 (CC0 1.0, NobodyYouKnowOf 'Analog AM Radio Tuning' 4.99s 구간).
     · 재생 동안 BGM 을 잠그고 'ended'(또는 폴백 타이머)에 푼다. 합성 폴백 없음 — 실녹음 전용. */
  const RADIOTUNING_FALLBACK_DUR = 4.99;
  function stopRadio() {
    try { if (radioEl) { radioEl.pause(); radioEl.currentTime = 0; } } catch (e) {}
    if (radioMute) { radioMute.end(); radioMute = null; }
  }
  function sfxRadio() {
    ensureAudio();
    stopRadio();
    if (!soundOn || !radioEl || !radioEl.getAttribute('src')) return;
    const hold = bgmMuteHold(RADIOTUNING_FALLBACK_DUR * 1000 + 450, 'radio');
    radioMute = hold;
    let p;
    try {
      radioEl.pause();
      radioEl.currentTime = 0;
      radioEl.volume = 1;
      p = radioEl.play();
    } catch (e) {
      if (radioMute === hold) { hold.end(); radioMute = null; }
      return;
    }
    if (p && p.then) {
      p.then(() => {
        if (radioMute !== hold) return;
        const d = (isFinite(radioEl.duration) && radioEl.duration > 0) ? radioEl.duration : RADIOTUNING_FALLBACK_DUR;
        hold.refresh(d * 1000 + 450);
      }).catch(() => {
        if (radioMute === hold) { hold.end(); radioMute = null; }
      });
    }
  }

  /* v45 — 철문 노크 두 번 '똑. 똑.' — 예의 바르고 차분한 간격(0.44s) */
  function sfxKnock() {
    ensureAudio();
    if (!actx || !soundOn) return;
    bgmMuteHold(950, 'knock');
    try {
      const t = actx.currentTime + 0.02;
      const master = sfxMaster(0.5);
      const hit = (at, vol) => {
        tone('sine', 148, at, 0.12, vol, master, 70);
        const src = noiseNode(getNoiseBuf(), at, 0.06);
        const bp = actx.createBiquadFilter();
        bp.type = 'bandpass'; bp.frequency.value = 520; bp.Q.value = 1.5;
        const g = envGain(at, 0.55, 0.0015, 0.05, master);
        src.connect(bp); bp.connect(g);
        clickBurst(at, 0.012, 2100, 1.6, 0.2, master);
      };
      hit(t, 0.7); hit(t + 0.44, 0.62);
    } catch (e) {}
  }

  /* v45 — 문고리가 천천히 돌아가는 '철컥' — 두 번(0.62s 간격), 금속성 짧은 클릭 */
  function sfxKnob() {
    ensureAudio();
    if (!actx || !soundOn) return;
    bgmMuteHold(1400, 'knob');
    try {
      const t = actx.currentTime + 0.02;
      const master = sfxMaster(0.32);
      const clack = (at, vol) => {
        clickBurst(at, 0.02, 2600, 1.8, vol, master);
        tone('triangle', 820, at, 0.035, vol * 0.16, master, 620);
        tone('sine', 190, at + 0.012, 0.06, vol * 0.2, master, 115);
      };
      clack(t, 0.85); clack(t + 0.62, 0.7);
    } catch (e) {}
  }

  /* v45 — 수화기 너머 두 번 짧게 찌그러지는 소리 '치지직. 치지직.' — static과 같은 대역·왜곡 셰이퍼를 쓰는 짧은 버스트 두 개 */
  function sfxGlitch() {
    ensureAudio();
    if (!actx || !soundOn) return;
    bgmMuteHold(760, 'glitch');
    try {
      const t = actx.currentTime + 0.02;
      const master = sfxMaster(0.2);
      const curve = new Float32Array(256);
      for (let i = 0; i < 256; i++) { const x = (i / 255) * 2 - 1; curve[i] = Math.tanh(x * 2.2) / Math.tanh(2.2); }
      const burst = (at, dur, amp) => {
        const src = noiseNode(getNoiseBuf(), at, dur + 0.05);
        const hp = actx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 800; hp.Q.value = 0.7;
        const lp = actx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2800; lp.Q.value = 0.7;
        const shaper = actx.createWaveShaper(); shaper.curve = curve; shaper.oversample = '2x';
        const g = actx.createGain();
        g.gain.setValueAtTime(0.0001, at);
        g.gain.linearRampToValueAtTime(amp, at + 0.004);
        const n = Math.max(3, Math.round(dur / 0.016));
        for (let i = 1; i < n; i++) {
          g.gain.setValueAtTime(Math.min(1.15, amp * (0.25 + Math.random() * 0.9)), at + dur * (i / n));
        }
        g.gain.setValueAtTime(amp * 0.5, at + dur - 0.012);
        g.gain.linearRampToValueAtTime(0.0001, at + dur);
        src.connect(hp); hp.connect(lp); lp.connect(shaper); shaper.connect(g); g.connect(master);
        clickBurst(at, 0.014, 1800, 0.9, 0.3, master);
      };
      burst(t, 0.14, 0.95);
      burst(t + 0.27, 0.11, 0.78);
    } catch (e) {}
  }

  /* v45 — 수신 전화 벨 한 번(두 박자 진동벨) — 기존 수신 화면 벨(sfxIncomingRing)을 그대로 한 번 울린다 */
  function sfxRing() {
    ensureAudio();
    if (!actx || !soundOn) return;
    bgmMuteHold(1350, 'ring');
    sfxIncomingRing();
  }

  function playChoiceSfx(name) {
    if (!name) return;
    lastSfx = name;
    if (name !== 'hangup') stopHangup();   /* 다른 특수음이 시작되면 남아 있던 종료음·BGM 잠금은 정리 */
    if (!soundOn) return;
    if (name === 'dial') { lastDialAt = performance.now(); sfxDial(); }
    else if (name === 'sms') sfxSms();
    else if (name === 'lighter') sfxLighter();
    else if (name === 'static') sfxStatic();
    else if (name === 'hangup') sfxHangup();
    else if (name === 'holdbreath') sfxHoldbreath();
    else if (name === 'gasp') sfxGasp();
    else if (name === 'voicemail') sfxVoicemail();
    else if (name === 'vibrate') sfxVibrate();
    else if (name === 'chime') sfxChime();
    else if (name === 'gulp') sfxGulp();
    else if (name === 'radio') sfxRadio();
    else if (name === 'knock') sfxKnock();
    else if (name === 'knob') sfxKnob();
    else if (name === 'glitch') sfxGlitch();
    else if (name === 'ring') sfxRing();
  }

  /* 대사 줄·선택지 효과음을 즉시 거둔다 — 줄을 넘기거나 되감을 때(남은 효과음의 BGM 잠금 홀더도 함께 푼다) */
  function stopLineSfx() {
    stopVoicemail();
    stopHangup();
    stopChime();
    stopGulp();
    stopRadio();
    stopStatic();
    stopVibrate();
    /* 수신 전화 벨(진동벨)도 즉시 거둔다 — 음소거 토글 등에서 바로 조용해진다 */
    if (callRingHold) { callRingHold.end(); callRingHold = null; }
    /* 합성 효과음(다이얼·문자·라이터·숨죽이기·놀란 숨)은 마스터 게인을 끊어 바로 멈춘다 */
    if (sfxChain) { try { sfxChain.disconnect(); } catch (e) {} sfxChain = null; }
  }

  /* ------------------------------ 바다 파도·바람 앰비언스 (v39) ------------------------------ */
  /* 무진도 바깥(배경 bg === 'island' — 선착장 m1 · 파출소 m2 · 마을 골목 m3)에서만 깔리는 절차적 환경음.
     · 파도: 핑크빛 노이즈 → 느린 LFO(0.125Hz = 8초 주기)로 저역 통과 필터(190~560Hz)와 스웰 게인을 함께 흔들어
       물결이 밀려왔다 빠지는 소리를 만든다.
     · 포말: 밴드패스 노이즈(≈1.15kHz)로 부서지는 물살의 옅은 '쉬이익'.
     · 바람: 낮은 밴드패스(≈430Hz) 노이즈에 아주 느린 LFO(0.07Hz)로 숨 쉬는 공기 소리.
     · 마스터 게인은 OCEAN_VOL(0.2) 안에서만 움직인다. v25 효과음 ref-count(bgmMuteHolders)를 그대로 따라가
       효과음·전화벨·손전등 홀더가 하나라도 있거나 soundOn 이 꺼져 있거나 영상·컷신 중이면 목표를 0으로 두고
       setTargetAtTime 으로 부드럽게 내려가며(≈0.25s), 풀리면 천천히 다시 올라온다(≈1.2s).
     · 바다 장면을 벗어나거나 허브·타이틀·엔딩·음소거로 가면 짧게 페이드한 뒤 노드를 정리한다(oceanSync/oceanStop). */
  const OCEAN_VOL = 0.2;            /* 파도의 최대 마스터 게인 — 잔잔하게 */
  const OCEAN_SWELL_HZ = 0.125;     /* 8초 주기 파도 한 번 */
  const OCEAN_DOWN_TAU = 0.09;      /* 효과음·영상이 시작되면 ~0.25s 안에 0으로 */
  const OCEAN_UP_TAU = 0.42;        /* 끝나면 ~1.2s 에 걸쳐 천천히 복귀 */
  const OCEAN_KILL_FADE = 0.3;      /* 바다를 벗어날 때 짧은 페이드 */
  let oceanAmb = null, oceanGoalVal = 0, oceanAnalyser = null, oceanDbgBuf = null;

  function oceanShouldPlay() {
    return view.screen === 'play' && !!view.scene && view.scene.bg === 'island' && mode !== 'dead' && mode !== 'ending';
  }
  function oceanGoal() {
    if (!soundOn || !oceanShouldPlay()) return 0;
    if ((videoActive && !videoHeldLastFrame) || cutsceneActive) return 0;   /* v40 — 얼어붙은 마지막 프레임 위로는 파도가 다시 올라온다 */
    if (bgmMuteHolders.size) return 0;
    return OCEAN_VOL;
  }
  function oceanApply() {
    if (!oceanAmb || !actx) return;
    const goal = oceanGoal();
    if (goal === oceanGoalVal) return;
    oceanGoalVal = goal;
    try { oceanAmb.master.gain.setTargetAtTime(goal, actx.currentTime, goal > 0 ? OCEAN_UP_TAU : OCEAN_DOWN_TAU); } catch (e) {}
  }
  function oceanStart() {
    if (oceanAmb) return;
    ensureAudio();
    if (!actx) return;
    try {
      const t = actx.currentTime;
      const master = actx.createGain();
      master.gain.value = 0;
      master.connect(actx.destination);
      oceanAnalyser = actx.createAnalyser();
      oceanAnalyser.fftSize = 2048;
      master.connect(oceanAnalyser);

      /* 파도 스웰 — 8초 주기로 게인 0.18~0.98 사이를 오르내린다 */
      const swell = actx.createGain();
      swell.gain.value = 0.58;
      swell.connect(master);
      const lfoSwell = actx.createOscillator();
      lfoSwell.type = 'sine'; lfoSwell.frequency.value = OCEAN_SWELL_HZ;
      const lfoSwellG = actx.createGain();
      lfoSwellG.gain.value = 0.40;
      lfoSwell.connect(lfoSwellG); lfoSwellG.connect(swell.gain);

      /* 저역 파도 — 핑크 노이즈 → 저역 통과 필터를 같은 LFO 로 190~560Hz 로 쓸어 올린다 */
      const surf = actx.createBufferSource();
      surf.buffer = getPinkBuf(); surf.loop = true;
      const surfLP = actx.createBiquadFilter();
      surfLP.type = 'lowpass'; surfLP.frequency.value = 380; surfLP.Q.value = 0.7;
      const lfoFreqG = actx.createGain();
      lfoFreqG.gain.value = 190;
      lfoSwell.connect(lfoFreqG); lfoFreqG.connect(surfLP.frequency);
      const surfG = actx.createGain();
      surfG.gain.value = 2.4;
      surf.connect(surfLP); surfLP.connect(surfG); surfG.connect(swell);

      /* 포말 — 파도가 부서질 때의 옅은 '쉬이익' */
      const foam = actx.createBufferSource();
      foam.buffer = getNoiseBuf(); foam.loop = true;
      const foamBP = actx.createBiquadFilter();
      foamBP.type = 'bandpass'; foamBP.frequency.value = 1150; foamBP.Q.value = 0.55;
      const foamG = actx.createGain();
      foamG.gain.value = 0.12;
      foam.connect(foamBP); foamBP.connect(foamG); foamG.connect(swell);

      /* 바람 — 낮은 숨결의 히스, 아주 느린 LFO 로 옅게 숨 쉰다 */
      const wind = actx.createBufferSource();
      wind.buffer = getNoiseBuf(); wind.loop = true;
      const windBP = actx.createBiquadFilter();
      windBP.type = 'bandpass'; windBP.frequency.value = 430; windBP.Q.value = 0.8;
      const windG = actx.createGain();
      windG.gain.value = 0.30;
      const lfoWind = actx.createOscillator();
      lfoWind.type = 'sine'; lfoWind.frequency.value = 0.07;
      const lfoWindG = actx.createGain();
      lfoWindG.gain.value = 0.12;
      lfoWind.connect(lfoWindG); lfoWindG.connect(windG.gain);
      wind.connect(windBP); windBP.connect(windG); windG.connect(master);

      surf.start(t, 0.3); foam.start(t, 1.1); wind.start(t, 0.7); lfoSwell.start(t); lfoWind.start(t);
      oceanAmb = { master: master, nodes: [surf, foam, wind, lfoSwell, lfoWind] };
      oceanGoalVal = 0;
      oceanApply();
    } catch (e) {
      oceanAmb = null;
      try { oceanAnalyser = null; } catch (e2) {}
    }
  }
  function oceanStop(fadeSec) {
    const a = oceanAmb;
    if (!a) return;
    oceanAmb = null;
    oceanGoalVal = 0;
    oceanAnalyser = null;
    const ms = Math.max(0, (fadeSec || 0) * 1000);
    try {
      if (actx) {
        const now = actx.currentTime;
        const g = a.master.gain;
        g.cancelScheduledValues(now);
        try { g.setValueAtTime(g.value, now); } catch (e) {}
        g.linearRampToValueAtTime(0.0001, now + Math.max(0.03, ms / 1000));
      }
    } catch (e) {}
    const kill = () => {
      a.nodes.forEach((n) => { try { n.stop(); } catch (e) {} });
      try { a.master.disconnect(); } catch (e) {}
    };
    if (ms > 0) setTimeout(kill, ms + 80);
    else kill();
  }
  /* 현재 장면·음소거 상태에 맞춰 바다 앰비언스를 켜고 끈다(idempotent) */
  function oceanSync() {
    const sea = oceanShouldPlay();
    if (sea && soundOn) {
      oceanStart();
      oceanApply();
    } else if (oceanAmb) {
      if (!sea || !soundOn) oceanStop(OCEAN_KILL_FADE);   /* 바다를 벗어남·음소거 — 짧게 페이드 후 정리 */
      else oceanApply();                                   /* 같은 바다 장면인데 영상·컷신·효과음 — 게인만 0으로 */
    }
  }

  function updateSoundBtns() {
    const t = soundOn ? '🔊' : '🔇';
    $('soundBtn').textContent = t;
    $('titleSoundBtn').textContent = t;
    if (!videoWrap.classList.contains('hidden')) updateVideoAudioBtn();
    updateCutsceneAudioBtn();
  }
  function toggleSound() {
    soundOn = !soundOn;
    updateSoundBtns();
    if (soundOn) {
      ensureAudio();
      if (view.screen === 'play' && mode === 'lines') {
        if (videoActive) {
          if (sceneVideo.muted) {
            sceneVideo.muted = false;
            if (!videoHeldLastFrame) { try { const p = sceneVideo.play(); if (p && p.catch) p.catch(() => {}); } catch (e) {} }
            updateVideoAudioBtn();
          }
          pauseBgm();
        } else {
          playBgm();
        }
      }
    } else {
      pauseBgm();
      stopLineSfx();
      stopHandprint();
      cancelBgmDuck();
    }
    /* 손전등 탐색 중 음소거 토글 — 바다 바람을 바로 끄거나 다시 켜고, BGM 잠금을 유지한다 */
    if (fxActive) {
      if (soundOn) {
        if (!fxHold || !bgmMuteHolders.has(fxHold.id)) fxHold = bgmMuteHold(3600000, 'flashlight');
        fxStartAmbient();
      } else {
        fxStopAmbient(0);
      }
    }
    oceanSync();
  }

  /* ------------------------------ 배경 ------------------------------ */
  function setBg(key) {
    const def = STORY.BG[key] || STORY.BG.store;
    const useKey = STORY.BG[key] ? key : 'store';
    /* 교회 배경은 음소거 루프 영상 레이어 — 촛불·나뭇가지 흔들림이 끊기지 않게 대사·장면 전환에도 유지.
       churchDark(촛불 꺼진 성당)로 넘어가면 켜진 촛불 영상은 숨기고 멈춘다(다시 church 로 돌아오면 재생) */
    const litChurch = useKey === 'church';
    churchBgVideo.classList.toggle('on', litChurch);
    if (litChurch) {
      if (churchBgVideo.paused) { try { const p = churchBgVideo.play(); if (p && p.catch) p.catch(() => {}); } catch (e) {} }
    } else if (!churchBgVideo.paused) {
      try { churchBgVideo.pause(); } catch (e) {}
    }
    if (stage.dataset.bg === useKey) return;
    const next = bgTop ? $('bgA') : $('bgB');
    const cur = bgTop ? $('bgB') : $('bgA');
    const img = next.querySelector('.bg-img');
    img.draggable = false;
    if (img.getAttribute('src') !== def.src) img.src = def.src;
    img.alt = '';
    next.dataset.bg = key;
    next.classList.add('on');
    cur.classList.remove('on');
    bgTop = !bgTop;
    stage.dataset.bg = key;
  }

  /* ------------------------------ 토스트 ------------------------------ */
  let toastQueue = [];
  let toastBusy = false, toastTimer = 0;
  function toast(msg) {
    /* 밀린 토스트가 장면을 넘어가지 않도록 — 대기 중인 것은 최신 하나만 남긴 채 교체, 표시 시간도 짧게 */
    if (toastBusy) toastQueue = [msg]; else toastQueue.push(msg);
    pumpToast();
  }
  function clearToasts() {
    toastQueue = [];
    clearTimeout(toastTimer);
    toastBusy = false;
    toastEl.classList.remove('show');
  }
  function pumpToast() {
    if (toastBusy || !toastQueue.length) return;
    toastBusy = true;
    toastEl.textContent = toastQueue.shift();
    toastEl.classList.add('show');
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('show');
      setTimeout(() => { toastBusy = false; pumpToast(); }, 260);
    }, 1350);
  }

  /* ------------------------------ 단서 / 법칙 ------------------------------ */
  function addClue(id, announce) {
    if (!id || !STORY.CLUES[id] || save.clues.includes(id)) return;
    save.clues.push(id); persist(); updateClueCount();
    if (announce) toast('＋ 단서 · ' + STORY.CLUES[id].label);
  }
  function addRule(n, announce) {
    n = Number(n);
    if (!STORY.RULES[n] || save.rules.includes(n)) return;
    save.rules.push(n); persist(); updateClueCount();
    if (announce) toast('＋ 오컬트 법칙 — ' + STORY.RULES[n].title);
  }
  function applyMeta(meta) {
    if (!meta) return;
    if (meta.rules) meta.rules.forEach((n) => addRule(n, true));
    if (meta.clue) addClue(meta.clue, true);
    if (meta.clues) meta.clues.forEach((c) => addClue(c, true));
  }
  function updateClueCount() { clueCount.textContent = String(save.clues.length); }

  function renderClueDrawer() {
    const rulesHtml = [1, 2, 3].map((n) => {
      const r = STORY.RULES[n], got = save.rules.includes(n);
      return `<div class="clue-item rule ${got ? '' : 'off'}">
        <div class="ci-ico">${got ? '📜' : '🔒'}</div>
        <div><div class="ci-label">법칙 ${n}. ${got ? esc(r.title) : '아직 확인되지 않음'}</div>
        <div class="ci-desc">${got ? esc(r.desc) : '무진도에서 확인해야 한다.'}</div></div></div>`;
    }).join('');
    const cluesHtml = Object.keys(STORY.CLUES).map((id) => {
      const c = STORY.CLUES[id], got = save.clues.includes(id);
      return `<div class="clue-item ${got ? '' : 'off'}">
        <div class="ci-ico">${got ? '🔎' : '·'}</div>
        <div><div class="ci-label">${got ? esc(c.label) : '???'}</div>
        <div class="ci-desc">${got ? esc(c.desc) : '아직 발견하지 못했다.'}</div></div></div>`;
    }).join('');
    ruleList.innerHTML = rulesHtml;
    clueList.innerHTML = cluesHtml;
  }
  function openClue() {
    renderClueDrawer();
    clueBackdrop.classList.remove('hidden');
    clueDrawer.classList.remove('hidden');
  }
  function closeClue() {
    clueBackdrop.classList.add('hidden');
    clueDrawer.classList.add('hidden');
  }

  /* ------------------------------ 확인 모달 ------------------------------ */
  let confirmCb = null;
  function showConfirm(title, msg, okLabel, cb) {
    confirmTitle.textContent = title;
    confirmMsg.textContent = msg;
    confirmOk.textContent = okLabel || '확인';
    confirmCb = cb;
    confirmModal.classList.remove('hidden');
  }
  function hideConfirm() { confirmModal.classList.add('hidden'); confirmCb = null; }
  confirmCancel.addEventListener('click', hideConfirm);
  confirmOk.addEventListener('click', () => { const cb = confirmCb; hideConfirm(); if (cb) cb(); });

  /* ------------------------------ 타이틀 / 허브 ------------------------------ */
  function sceneLabel(routeKey, idx) {
    const r = STORY.routes[routeKey];
    if (!r || !r.scenes[idx]) return '';
    const s = r.scenes[idx];
    // place 예: "DAY 1 · 00:08 · 서울 ..." → "DAY 1 · 00:08"
    const parts = s.place.split('·').map((x) => x.trim());
    return parts.slice(0, 2).join(' · ');
  }

  function renderTitle() {
    const seoul = save.routes.seoul, mujindo = save.routes.mujindo;
    const unlocked = seoul.done && mujindo.done;
    const branches = ['A', 'B'].filter((b) => mujindo.branches[b]);

    /* 진행 배지 */
    const b = [];
    b.push(`<span class="badge ${seoul.done ? 'green' : ''}">${seoul.done ? '이원희 완료' : (seoul.step != null ? '이원희 진행 중' : '이원희')}</span>`);
    b.push(`<span class="badge ${mujindo.done ? 'green' : ''}">${mujindo.done ? '김효진 완료' : (mujindo.step != null ? '김효진 진행 중' : '김효진')}</span>`);
    b.push(`<span class="badge ${unlocked ? 'on' : ''}">${unlocked ? '최종 결말 해금' : '최종 결말 잠김'}</span>`);
    if (save.finaleDone.A || save.finaleDone.B) {
      const doneB = ['A', 'B'].filter((x) => save.finaleDone[x]);
      b.push(`<span class="badge green">엔딩 ${doneB.join('·')} 완료</span>`);
    }
    progressBadges.innerHTML = b.join('');

    /* 상단 CTA */
    if (!save.prologueDone) {
      primaryCta.classList.remove('hidden');
      primaryCta.textContent = '새 게임 — 프롤로그부터';
      primaryCta.dataset.action = 'new';
      prologueBtn.classList.add('hidden');
    } else {
      const inProg = [
        !seoul.done && seoul.step != null ? { k: 'seoul', label: '루트 1 · 서울 편의점' } : null,
        !mujindo.done && mujindo.step != null ? { k: 'mujindo', label: '루트 2 · 무진도' } : null
      ].filter(Boolean);
      if (inProg.length) {
        primaryCta.classList.remove('hidden');
        primaryCta.textContent = '계속하기 — ' + inProg[0].label;
        primaryCta.dataset.action = 'continue';
        primaryCta.dataset.route = inProg[0].k;
      } else {
        primaryCta.classList.add('hidden');
      }
      prologueBtn.classList.remove('hidden');
    }

    /* 루트 카드 */
    const lockNote = save.prologueDone ? '' : ' · 프롤로그 먼저';
    const seoulStatus = seoul.done
      ? '<span class="rc-status done">✓ 이원희 완료</span>'
      : (seoul.step != null
        ? `<span class="rc-status prog">진행 중 · ${esc(sceneLabel('seoul', seoul.step))}</span>`
        : `<span class="rc-status">시작 전${lockNote}</span>`);
    const seoulGo = seoul.done ? '다시 보기 ▸' : (seoul.step != null ? '계속하기 ▸' : '시작하기 ▸');

    const mujStatus = mujindo.done
      ? `<span class="rc-status done">✓ 김효진 완료${branches.length ? ' · 분기 ' + branches.join('/') : ''}</span>`
      : (mujindo.step != null
        ? `<span class="rc-status prog">진행 중 · ${esc(sceneLabel('mujindo', mujindo.step))}</span>`
        : `<span class="rc-status">시작 전${lockNote}</span>`);
    const mujGo = mujindo.done ? '다시 보기 ▸' : (mujindo.step != null ? '계속하기 ▸' : '시작하기 ▸');

    let finaleCard;
    if (!unlocked) {
      finaleCard = `<div class="route-card locked" aria-disabled="true">
        <div class="rc-bg" style="background-image:url('../apocalypse/island-wide.jpg')"></div>
        <div class="rc-grad"></div>
        <div class="rc-body">
          <div class="rc-kicker">PART 3 · FINALE</div>
          <div class="rc-title">최종 결말</div>
          <div class="rc-sub">루트 1 · 서울 편의점과 루트 2 · 무진도를 모두 완료하면 해금됩니다.</div>
          <div class="rc-row"><span class="rc-status">🔒 잠김 — 두 루트 완료 필요</span></div>
        </div>
      </div>`;
    } else {
      const btns = branches.map((br) => {
        const label = br === 'A' ? 'A · 봉인의 계승자' : 'B · 봉인의 파괴';
        const done = save.finaleDone[br] ? ' ✓' : '';
        return `<button type="button" class="rc-branch-btn ${save.finaleDone[br] ? 'done' : ''}" data-finale="${br}">${label}${done} ▸</button>`;
      }).join('');
      const anyBranchDone = branches.some((br) => save.finaleDone[br]);
      finaleCard = `<div class="route-card finale">
        <div class="rc-bg" style="background-image:url('../apocalypse/store-wide.jpg')"></div>
        <div class="rc-grad"></div>
        <div class="rc-body">
          <div class="rc-kicker">PART 3 · FINALE</div>
          <div class="rc-title">최종 결말 — 두 개의 길, 하나의 전화</div>
          <div class="rc-sub">서울의 밤과 무진도의 밤이 육교 아래에서 만난다.${anyBranchDone ? ' 완료한 결말은 ✓ 표시됩니다.' : ''}</div>
        </div>
        <div class="rc-branch-btns">${btns}</div>
      </div>`;
    }

    routeCards.innerHTML = `
      <button type="button" class="route-card" data-route="seoul">
        <div class="rc-bg" style="background-image:url('../apocalypse/store-wide.jpg')"></div>
        <div class="rc-grad"></div>
        <div class="rc-body">
          <div class="rc-kicker">ROUTE 1 · SEOUL · 00:08</div>
          <div class="rc-title">서울 편의점 — 이원희</div>
          <div class="rc-sub">07번 버스가 오지 않는 새벽. 마감 알바 민재와 24시 편의점에 갇힌다.</div>
          <div class="rc-row">${seoulStatus}<span class="rc-go">${seoulGo}</span></div>
        </div>
      </button>
      <button type="button" class="route-card" data-route="mujindo">
        <div class="rc-bg" style="background-image:url('../apocalypse/island-wide.jpg')"></div>
        <div class="rc-grad"></div>
        <div class="rc-body">
          <div class="rc-kicker">ROUTE 2 · MUJINDO · 18:40</div>
          <div class="rc-title">무진도 — 김효진</div>
          <div class="rc-sub">끊긴 전화를 쫓아 온 섬. 사라진 성당 사람들, 그리고 30년 전 봉인의 흔적.</div>
          <div class="rc-row">${mujStatus}<span class="rc-go">${mujGo}</span></div>
        </div>
      </button>
      ${finaleCard}
    `;
  }

  /* ------------------------------ 화면 전환 ------------------------------ */
  /* 타이틀 → 게임 진입 연출: 타이틀이 서서히 사라지며 창문 밖에서 피묻은 손바닥이 타·타·탁 닿는다 */
  /* 타임라인(6s, CSS @keyframes exitHandStamp1·2·3과 동기화):
     탁 400ms · 탁 1000ms · 탁 1640ms → 1.86s~4.86s 3초간 주우우욱 아래로 미끄러짐 → 4.86s~6s 어둠 속으로 */
  const EXIT_HAND_CFG = [
    { at: 400,  x: 3,  y: 13, w: 45, rot: -13, mirror: false, slide: 85,  knock: 0.92, pitch: 1.00 },
    { at: 1000, x: 51, y: 31, w: 43, rot: 10,  mirror: true,  slide: 115, knock: 1.00, pitch: 0.93 },
    { at: 1640, x: 17, y: 49, w: 41, rot: 5,   mirror: false, slide: 190, knock: 1.06, pitch: 1.08 }
  ];
  const EXIT_TITLE_FADE_MS = 5000;
  const EXIT_DISSOLVE_AT_MS = 4000;
  const EXIT_DISSOLVE_MS = 1800;
  const EXIT_SCENE_AT_MS = 3900;   // 유리가 걷히기 시작하는 ~4.0s에 첫 대사가 뒤에서 시작된다
  let exitTimers = [];
  let titleExitRunning = false;
  let exitFromEnding = false;   // 엔딩 요약 화면(#endingOverlay)에서 다음 루트로 들어가는 중인지
  let pendingRouteStart = null;

  function clearExitTimers() { exitTimers.forEach(clearTimeout); exitTimers = []; }
  function hideTitleExitOverlay() {
    titleExit.classList.add('hidden');
    titleExit.classList.remove('dissolve', 'over-ending');
    /* display:none(.hidden)을 쓰지 않는다 — 미리 마운트된 <img> GPU 텍스처를 그대로 유지 */
    exitHands.forEach((img) => { img.classList.remove('stamped'); });
    appEl.classList.remove('exit-shake');
  }
  function stopEndingExitFade() {
    endingOverlay.classList.remove('exiting');
    endingOverlay.style.opacity = '';
  }
  function cancelTitleExit() {
    clearExitTimers();
    stopHandprint();
    hideTitleExitOverlay();
    titleView.classList.remove('exiting');
    titleView.style.opacity = '';
    stopEndingExitFade();
    pendingRouteStart = null;
    titleExitRunning = false;
    exitFromEnding = false;
  }
  /* 이전 장면의 잔상이 전환 페이드 뒤로 비치지 않도록 플레이 화면을 비운다.
     엔딩 요약 화면에서 출발할 때는 그 화면이 손자국 아래에서 천천히 사라져야 하므로 남겨 둔다. */
  function blankPlayStage(keepEndingOverlay) {
    stopTimer();
    abortCutscene();
    stopVideo(false);
    pauseBgm();
    stopLineSfx();
    cancelBgmDuck();
    dismissSceneCard();
    clearToasts();
    hideChoicePanel();
    closeClue();
    document.body.classList.remove('died-on');
    dialogueEl.classList.add('hidden');
    if (!keepEndingOverlay) {
      endingOverlay.classList.add('hidden');
      endingOverlay.innerHTML = '';
    }
    $('bgA').classList.remove('on');
    $('bgB').classList.remove('on');
    churchBgVideo.classList.remove('on');
    try { churchBgVideo.pause(); } catch (e) {}
    stage.dataset.bg = '';
    stage.dataset.mood = '';
    routeChip.textContent = '';
  }
  function runTitleExit(fromEnding) {
    clearExitTimers();
    stopHandprint();
    hideTitleExitOverlay();
    blankPlayStage(!!fromEnding);
    titleExitRunning = true;
    exitFromEnding = !!fromEnding;
    /* 0ms 기준 6초 타임라인에 맞춘 실사 효과음 — 이 함수는 라우트 탭 핸들러 안에서 동기 호출된다 */
    sfxHandprint();
    if (fromEnding) {
      /* 엔딩 요약 화면이 타이틀처럼 4.9초 동안 천천히 사라진다 */
      endingOverlay.classList.remove('exiting');
      void endingOverlay.offsetWidth;         // 애니메이션을 매번 처음부터
      endingOverlay.classList.add('exiting');
    } else {
      titleView.classList.remove('hidden');
      void titleView.offsetWidth;             // 애니메이션을 매번 처음부터
      titleView.classList.add('exiting');
    }
    titleExit.classList.remove('hidden');
    if (fromEnding) titleExit.classList.add('over-ending');
    exitHands.forEach((img, i) => {
      const c = EXIT_HAND_CFG[i];
      img.classList.remove('stamped');
      img.style.left = c.x + '%';
      img.style.top = c.y + '%';
      img.style.width = 'min(' + c.w + 'vw, ' + Math.round(c.w * 5.2) + 'px)';
      img.style.zIndex = String(2 + i);
      img.style.setProperty('--rot', c.rot + 'deg');
      img.style.setProperty('--fx', c.mirror ? '-1' : '1');
      img.style.setProperty('--slide', c.slide + 'px');
    });
    /* 세 손자국 모두 같은 6초 타임라인의 CSS 애니메이션을 한 번에 시작한다(각자 keyframes 안에서 자기 박자에 나타남) */
    void titleExit.offsetWidth;
    exitHands.forEach((img) => { img.classList.add('stamped'); });
    EXIT_HAND_CFG.forEach((c) => {
      exitTimers.push(setTimeout(() => {
        appEl.classList.remove('exit-shake');
        void appEl.offsetWidth;
        appEl.classList.add('exit-shake');
        exitTimers.push(setTimeout(() => appEl.classList.remove('exit-shake'), 280));
      }, c.at));
    });
    exitTimers.push(setTimeout(() => { titleExit.classList.add('dissolve'); }, EXIT_DISSOLVE_AT_MS));
    exitTimers.push(setTimeout(() => {
      if (exitFromEnding) {
        endingOverlay.classList.add('hidden');
        endingOverlay.innerHTML = '';
        stopEndingExitFade();
      } else {
        titleView.classList.add('hidden');
        titleView.classList.remove('exiting');
        try { titleVideo.pause(); } catch (e) {}
      }
    }, EXIT_TITLE_FADE_MS));
    exitTimers.push(setTimeout(() => {
      hideTitleExitOverlay();
      titleExitRunning = false;
      exitFromEnding = false;
      exitTimers = [];
      /* 효과음이 이미 끝났으면 잠금 홀더를 확실히 풀어 BGM을 되돌린다(아직 재생 중이면 'ended'가 푼다) */
      if (handprintMute && (sfxHandprintEl.ended || sfxHandprintEl.paused)) stopHandprint();
    }, EXIT_DISSOLVE_AT_MS + EXIT_DISSOLVE_MS + 60));
  }

  function enterPlayView() {
    if (!exitFromEnding) {
      endingOverlay.classList.add('hidden');
      endingOverlay.innerHTML = '';
    }
    clearToasts();
    closeClue();
    playView.classList.remove('hidden');
    view.screen = 'play';
  }
  function showPlay() {
    cancelTitleExit();
    titleView.classList.add('hidden');
    try { titleVideo.pause(); } catch (e) {}
    enterPlayView();
  }
  function showTitle() {
    cancelTitleExit();
    cancelIncomingCall();
    cancelFlashlight();
    stopTimer();
    abortCutscene();
    stopVideo(false);
    pauseBgm();
    stopLineSfx();
    cancelBgmDuck();
    closeClue();
    dismissSceneCard();
    endingOverlay.classList.add('hidden');
    endingOverlay.innerHTML = '';
    dialogueEl.classList.add('hidden');
    choicePanel.classList.add('hidden');
    document.body.classList.remove('died-on');
    playView.classList.add('hidden');
    titleView.classList.remove('hidden');
    view.screen = 'title';
    view.routeKey = null;
    view.scene = null;
    view.sceneIdx = 0;
    mode = 'idle';
    oceanSync();
    updateBackButtons();
    renderTitle();
    try { titleVideo.play().catch(() => {}); } catch (e) {}
  }

  function startRoute(routeKey, opts) {
    opts = opts || {};
    ensureAudio();
    if (titleExitRunning) return;              // 전환 중 중복 진입 방지
    const endingOpen = mode === 'ending' && !endingOverlay.classList.contains('hidden');
    const fromEnding = view.screen !== 'title' && endingOpen;
    if (view.screen === 'title' || fromEnding) {
      // 타이틀·엔딩 요약 화면 → 새 루트 진입: 빨간 손자국이 천천히 내려앉으며 화면이 서서히 사라지고,
      // 손자국이 걷히기 시작하는 순간에 장면과 첫 대사가 시작된다.
      runTitleExit(fromEnding);
      enterPlayView();
      pendingRouteStart = function () { pendingRouteStart = null; launchRoute(routeKey, opts); };
      exitTimers.push(setTimeout(function () {
        if (pendingRouteStart) pendingRouteStart();
      }, EXIT_SCENE_AT_MS));
      return;
    }
    launchRoute(routeKey, opts);
  }

  function launchRoute(routeKey, opts) {
    if (!titleExitRunning) showPlay();
    else enterPlayView();
    if (routeKey === 'seoul' || routeKey === 'mujindo') {
      if (!save.prologueDone) {
        pendingStart = routeKey;
        startScene('prologue', 0);
        return;
      }
      const r = save.routes[routeKey];
      const idx = (r.step != null && !r.done && !opts.restart) ? Math.min(r.step, STORY.routes[routeKey].scenes.length - 1) : 0;
      startScene(routeKey, idx);
      return;
    }
    if (routeKey === 'prologue') {
      pendingStart = null;
      startScene('prologue', opts.restart ? 0 : Math.min(save.prologueStep || 0, STORY.routes.prologue.scenes.length - 1));
      return;
    }
    if (routeKey === 'finale') {
      pendingStart = null;
      save.finaleBranch = (opts.branch === 'B' ? 'B' : (opts.branch === 'A' ? 'A' : (save.branch || 'A')));
      persist();
      startScene('finale', 0);
    }
  }

  /* ------------------------------ 장면 시작 ------------------------------ */
  function startScene(routeKey, sceneIdx, opts) {
    opts = opts || {};
    stopTimer();
    cancelIncomingCall();
    cancelFlashlight();
    abortCutscene();
    stopVideo(false);
    stopLineSfx();
    cancelBgmDuck();
    dismissSceneCard();
    clearToasts();
    hideChoicePanel();
    document.body.classList.remove('died-on');
    if (!exitFromEnding) {
      endingOverlay.classList.add('hidden');
      endingOverlay.innerHTML = '';
    }

    const route = STORY.routes[routeKey];
    const scene = route.scenes[sceneIdx];
    view.routeKey = routeKey;
    view.sceneIdx = sceneIdx;
    view.scene = scene;

    if (routeKey === 'prologue') {
      save.prologueStep = sceneIdx;
    } else if (routeKey === 'seoul' || routeKey === 'mujindo') {
      const r = save.routes[routeKey];
      if (!r.done) r.step = sceneIdx;
    }
    persist();

    setBg(scene.bg);
    stage.dataset.mood = scene.mood || '';
    updateHud(route, scene, sceneIdx);

    queue = (scene.lines || []).slice();
    qIdx = 0; phase = 'scene'; selected = false; outroQueued = false; flow.opt = null;
    resStartIdx = 0; outroStartIdx = 0;
    mode = 'lines';
    oceanSync();

    /* 영상이 장면 시작과 동시에 뜨는 씬은 제목 카드를 띄우지 않는다(영상 자막과 겹침 방지).
       video.startAt 이 있으면 도입 대사 뒤에 영상이 시작되므로 그때까지는 카드·BGM 을 정상으로 쓴다 */
    const videoStartsNow = !!scene.video && !(scene.video.startAt > 0);
    if (videoStartsNow) setupVideo(scene);
    else if (soundOn) playBgm();

    /* v47 — 소타이틀 단독 인터루드. 대화창·이전 장면을 어두운 베일로 완전히 가린 뒤
       소타이틀(place+title)만 중앙에 띄워 머물다 걷힌 다음에야 새 장면 배경과 대화창·첫 대사를 연다.
       v49 — 이 인터루드는 흐름이 크게 바뀌는 3곳(s6·m10·f1)에서만 띄운다. 나머지 씬은 title/place 문자열을
       그대로 둔 채 인터루드 없이 첫 대사로 바로 이어 간다.
       영상이 즉시 깔리는 씬(v30)은 제목 없이 영상부터 시작한다(죽음 뒤 재시도는 인터루드 생략) */
    const hasSubtitle = !!(scene.title || scene.place);
    if (hasSubtitle && INTERLUDE_SCENES.has(scene.id) && !videoStartsNow && !opts.skipInterlude) {
      startInterlude(scene);
    } else {
      dismissSceneCard();
      renderLine();
    }
    updateClueCount();
  }

  function updateHud(route, scene, sceneIdx) {
    let chip = route.chip;
    if (route.key === 'seoul' || route.key === 'mujindo') chip += ` · ${sceneIdx + 1}/${route.scenes.length}`;
    routeChip.textContent = chip;
  }

  function nextScene() {
    const route = STORY.routes[view.routeKey];
    const idx = view.sceneIdx + 1;
    if (idx < route.scenes.length) startScene(view.routeKey, idx);
  }
  function goToSceneId(id) {
    const route = STORY.routes[view.routeKey];
    const idx = route.scenes.findIndex((s) => s.id === id);
    if (idx >= 0) startScene(view.routeKey, idx);
  }

  /* ------------------------------ 장면 소타이틀 인터루드 (v47) ------------------------------ */
  /* 장면이 바뀔 때 소타이틀(place+title)이 첫 대사와 겹치지 않고 단독으로 떠올랐다 걷히는 '숨 고를 틈'.
     1) 대화창을 숨기고 어두운 베일로 이전 장면을 가린다 2) 소타이틀만 중앙에 천천히 페이드 인(.7s)
     3) 약 2.3초 정적 체류 4) 페이드 아웃(.9s)으로 완전히 걷힌 직후 5) 새 배경이 열리고 첫 대사 타이핑.
     화면을 1회 탭하면 즉시 걷힌다. 루트 진입 빨간 손자국 전환(v23)이 끝나기 전에는 시작하지 않는다 */
  const INTERLUDE_IN_MS = 700;
  const INTERLUDE_HOLD_MS = 2300;
  const INTERLUDE_OUT_MS = 900;
  const INTERLUDE_SKIP_MS = 160;
  /* v49 — 암전 소제목 인터루드를 허용하는 씬은 이 3곳뿐(서울 편의점 마무리 전환·무진도 성당 지하·최종 결말 시작) */
  const INTERLUDE_SCENES = new Set(['s6', 'm10', 'f1']);

  function clearInterlude() {
    interludeToken++;
    interludeTimers.forEach(clearTimeout);
    interludeTimers = [];
    interludeActive = false;
    interludeVeil.classList.remove('on', 'skip');
    sceneCard.classList.remove('show', 'skip');
  }
  function interludeTimer(ms, fn) {
    const id = setTimeout(fn, ms);
    interludeTimers.push(id);
    return id;
  }
  function finishInterlude() {
    if (!interludeActive) return;
    interludeTimers.forEach(clearTimeout);
    interludeTimers = [];
    interludeActive = false;
    interludeEndedAt = performance.now();
    interludeVeil.classList.remove('on', 'skip');
    sceneCard.classList.remove('show', 'skip');
    renderLine();
  }
  function skipInterlude() {
    /* 이미 스킵 페이드가 진행 중이면 연타해도 남은 타이머를 다시 시작하지 않는다 */
    if (!interludeActive || sceneCard.classList.contains('skip')) return;
    const token = interludeToken;
    interludeTimers.forEach(clearTimeout);
    interludeTimers = [];
    sceneCard.classList.add('skip');
    interludeVeil.classList.add('skip');
    sceneCard.classList.remove('show');
    interludeVeil.classList.remove('on');
    interludeTimer(INTERLUDE_SKIP_MS, () => {
      if (token !== interludeToken || !interludeActive) return;
      finishInterlude();
    });
  }
  function startInterlude(scene) {
    clearInterlude();
    dialogueEl.classList.add('hidden');
    hideChoicePanel();
    updateBackButtons();
    const token = interludeToken;
    const begin = () => {
      if (token !== interludeToken || view.screen !== 'play' || view.scene !== scene) return;
      scPlace.textContent = scene.place || '';
      scTitle.textContent = scene.title || '';
      scPlace.classList.toggle('hidden', !scene.place);
      scTitle.classList.toggle('hidden', !scene.title);
      interludeActive = true;
      interludeStartedAt = performance.now();
      interludeEndedAt = 0;
      void sceneCard.offsetWidth;
      interludeVeil.classList.add('on');
      sceneCard.classList.add('show');
      interludeTimer(INTERLUDE_IN_MS + INTERLUDE_HOLD_MS, () => {
        if (token !== interludeToken) return;
        sceneCard.classList.remove('show');
        interludeVeil.classList.remove('on');
        interludeTimer(INTERLUDE_OUT_MS, () => {
          if (token !== interludeToken) return;
          finishInterlude();
        });
      });
    };
    const waitExit = () => {
      if (token !== interludeToken) return;
      /* 루트 진입 손자국 전환(v23)이 걷히기 전에는 소타이틀을 띄우지 않는다 — 겹침 방지 */
      if (titleExitRunning || exitFromEnding) { interludeTimer(100, waitExit); return; }
      begin();
    };
    waitExit();
  }
  function dismissSceneCard(fast) {
    clearTimeout(sceneCardTimer);
    clearInterlude();
    sceneCard.classList.toggle('quick', fast === true);
    sceneCard.classList.remove('show');
  }

  /* ------------------------------ 대화 타이핑 ------------------------------ */
  /* 글자별 등장 시각표 — 화자·심리 상태(pace)별 간격 + 문장부호 뒤 쉼
     말줄임표(… / ...)는 묶음당 한 번 340ms, ?, !, . 문장 끝 220ms, 쉼표 120ms, 대시(—) 240ms */
  function buildPauseTable(text) {
    const n = text.length, p = new Array(n).fill(0);
    let i = 0;
    while (i < n) {
      const c = text[i];
      if (c === '…') {
        let j = i; while (j + 1 < n && text[j + 1] === '…') j++;
        p[j] += PAUSE_ELLIPSIS; i = j + 1; continue;
      }
      if (c === '.' && text.substr(i, 3) === '...') {
        let j = i + 2; while (j + 1 < n && text[j + 1] === '.') j++;
        p[j] += PAUSE_ELLIPSIS; i = j + 1; continue;
      }
      if (c === '.' || c === '?' || c === '!') {
        let j = i; while (j + 1 < n && (text[j + 1] === '.' || text[j + 1] === '?' || text[j + 1] === '!')) j++;
        if (j < n - 1) p[j] += PAUSE_SENTENCE;
        i = j + 1; continue;
      }
      if (c === '—' || c === '―') {
        let j = i; while (j + 1 < n && (text[j + 1] === '—' || text[j + 1] === '―')) j++;
        p[j] += PAUSE_DASH; i = j + 1; continue;
      }
      if (c === ',') { p[i] += PAUSE_COMMA; i++; continue; }
      i++;
    }
    return p;
  }
  function buildTypeStops(text, baseMs) {
    const n = text.length, stops = new Array(n);
    const pauses = buildPauseTable(text || '');
    let t = 0;
    for (let i = 0; i < n; i++) {
      stops[i] = t;
      t += baseMs + pauses[i];
    }
    return stops;
  }
  function startTyping(text, who, pace) {
    typeText = text || '';
    currentWho = who || 'nar';
    currentPace = (pace && PACE_MULT[pace]) ? pace : inferPace(typeText, currentWho);
    currentCharMs = pacedCharMs(charMsFor(currentWho), currentPace);
    typeStops = buildTypeStops(typeText, currentCharMs);
    dlgText.textContent = '';
    dialogueEl.classList.remove('ready');
    if (!typeText.length) { typing = false; dialogueEl.classList.add('ready'); return; }
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      dlgText.textContent = typeText;
      dialogueEl.classList.add('ready');
      typing = false;
      return;
    }
    typing = true;
    typeStart = performance.now();
    cancelAnimationFrame(typeRAF);
    const tick = (now) => {
      if (!typing) return;
      const elapsed = now - typeStart;
      let n = 0;
      while (n < typeText.length && typeStops[n] <= elapsed) n++;
      if (n >= typeText.length) {
        dlgText.textContent = typeText;
        typing = false;
        dialogueEl.classList.add('ready');
        return;
      }
      if (dlgText.textContent.length !== n) dlgText.textContent = typeText.slice(0, n);
      typeRAF = requestAnimationFrame(tick);
    };
    typeRAF = requestAnimationFrame(tick);
  }
  function finishTyping() {
    typing = false;
    cancelAnimationFrame(typeRAF);
    dlgText.textContent = typeText;
    dialogueEl.classList.add('ready');
  }

  function renderLine(opts) {
    opts = opts || {};
    const line = queue[qIdx];
    if (!line) { handleEndOfQueue(); return; }
    /* 대사 줄에 bg 가 붙어 있으면(예: m6 촛불 꺼짐 → churchDark) 그 줄에 다다른 순간부터 장면 배경을 바꾼다.
       그 줄 앞으로 되감으면 마지막 bg 지정을 다시 계산해 장면 기본 배경으로 돌아온다 */
    if (view.scene) {
      let effectiveBg = view.scene.bg;
      for (let i = 0; i <= qIdx && i < queue.length; i++) {
        if (queue[i] && queue[i].bg) effectiveBg = queue[i].bg;
      }
      if (effectiveBg && stage.dataset.bg !== effectiveBg) setBg(effectiveBg);
    }
    /* 영상 씬 도입부 — video.startAt 번째 줄에 이르면 그때부터 영상을 띄운다(그 전 대사는 영상 없이).
       되감기로 그 앞줄로 돌아가면 영상을 걷고 BGM 을 되살린다 */
    const vcfg = view.scene && view.scene.video;
    if (vcfg) {
      const vStart = vcfg.startAt || 0;
      if (qIdx === vStart) { if (!videoActive) setupVideo(view.scene); }
      else if (qIdx < vStart && videoActive) stopVideo(true);
    }
    /* 대사 줄 컷신 — 이 줄에 다다르면 전체 화면 컷신을 먼저 재생하고, 끝난 뒤 그 대사를 띄운다 */
    if (line.cutscene && !opts.noCutscene && !opts.instant && !playedLineCutscenes.has(line)) {
      typing = false;
      cancelAnimationFrame(typeRAF);
      dialogueEl.classList.add('hidden');
      choicePanel.classList.add('hidden');
      startCutscene(line.cutscene, () => {
        playedLineCutscenes.add(line);
        if (view.screen !== 'play') return;
        mode = 'lines';
        renderLine({ silentSfx: opts.silentSfx, noCutscene: true });
      });
      return;
    }
    /* 수신 전화 — 이 줄에 다다르면 '밀어서 받기' 수신 화면을 먼저 띄우고, 받으면 같은 줄을 이어서 표시한다 */
    if (line.incomingCall && !opts.noCall && !opts.instant && !opts.silentSfx) {
      startIncomingCall();
      return;
    }
    /* 대사 줄 특수음 — 줄이 표시되기 시작하는 순간, 탭 제스처 안에서 동기 호출 (iOS Safari 언락) */
    if (line.sfx && !opts.silentSfx && !opts.instant) playChoiceSfx(line.sfx);
    /* 대사 줄이 단서·아이템을 주는 경우 — 이 줄이 뜨는 순간 단서 서랍에 추가(이미 가진 단서는 addClue 가 무시) */
    if (line.clue) applyMeta({ clue: line.clue });
    dialogueEl.classList.remove('hidden');
    choicePanel.classList.add('hidden');
    dialogueEl.classList.remove('ready');
    const ch = line.who ? STORY.CHARS[line.who] : null;
    /* 전화를 걸거나(발신) 끊긴 줄(수화기 '뚝—', 행업·음성사서함·발신음)은 수화기 배지를 붉게 */
    const redPhone = line.sfx === 'dial' || line.sfx === 'voicemail' || line.sfx === 'hangup' || /뚝\s*[—-]/.test(line.t || '');
    if (ch) {
      dialogueEl.classList.remove('narration');
      dlgBody.classList.remove('nar');
      speakerEl.textContent = ch.name;
      dialogueEl.classList.toggle('sms', ch.icon === 'sms');
      if (ch.icon === 'phone') {
        portraitWrap.classList.add('phone');
        portraitWrap.classList.toggle('phone-red', redPhone);
        portraitWrap.classList.remove('sil', 'unknown', 'sms');
        portraitImg.removeAttribute('src');
        portraitImg.alt = '';
      } else if (ch.icon === 'sil') {
        portraitWrap.classList.add('sil');
        portraitWrap.classList.remove('phone', 'phone-red', 'unknown', 'sms');
        portraitImg.removeAttribute('src');
        portraitImg.alt = '';
      } else if (ch.icon === 'sms') {
        portraitWrap.classList.add('sms');
        portraitWrap.classList.remove('phone', 'phone-red', 'sil', 'unknown');
        portraitImg.removeAttribute('src');
        portraitImg.alt = '';
      } else {
        portraitWrap.classList.remove('phone', 'phone-red', 'sil', 'unknown', 'sms');
        portraitImg.src = ch.img;
        portraitImg.alt = ch.name;
      }
    } else if (redPhone) {
      /* 내레이션 줄이어도 끊긴 전화 연출이면 붉은 수화기 배지를 띄운다 */
      dialogueEl.classList.remove('narration', 'sms');
      dlgBody.classList.remove('nar');
      speakerEl.textContent = '';
      portraitWrap.classList.add('phone', 'phone-red');
      portraitWrap.classList.remove('sil', 'unknown', 'sms');
      portraitImg.removeAttribute('src');
      portraitImg.alt = '';
    } else {
      dialogueEl.classList.add('narration');
      dialogueEl.classList.remove('sms');
      dlgBody.classList.add('nar');
      speakerEl.textContent = '';
      portraitWrap.classList.remove('phone', 'phone-red', 'sms');
    }
    startTyping(line.t, line.who, line.pace);
    if (opts.instant) finishTyping();
    updateBackButtons();
  }

  /* ------------------------------ 이전 대사로 (되감기) ------------------------------ */
  function rewindBlockStart() {
    if (phase === 'res') return resStartIdx;
    if (phase === 'outro') return outroStartIdx;
    return 0;
  }
  function updateBackButtons() {
    const alive = view.screen === 'play' && !document.body.classList.contains('died-on') && mode !== 'dead' && mode !== 'ending';
    const lineMode = alive && mode === 'lines' && !dialogueEl.classList.contains('hidden');
    if (lineMode) {
      const can = qIdx > rewindBlockStart();
      dlgBackBtn.classList.remove('hidden');
      dlgBackBtn.disabled = !can;
      dlgBackBtn.setAttribute('aria-disabled', can ? 'false' : 'true');
    } else {
      dlgBackBtn.classList.add('hidden');
      dlgBackBtn.disabled = true;
    }
    const ch = view.scene && view.scene.choice;
    const choiceMode = alive && mode === 'choice' && !!(ch && !ch.timed) && !choicePanel.classList.contains('hidden');
    if (choiceMode && queue.length > 0) {
      choiceBackBtn.classList.remove('hidden');
      choiceBackBtn.disabled = false;
    } else {
      choiceBackBtn.classList.add('hidden');
      choiceBackBtn.disabled = true;
    }
  }
  function rewindLine() {
    if (view.screen !== 'play' || document.body.classList.contains('died-on')) return;
    if (callActive || callBusy) cancelIncomingCall();   /* 수신 화면에서 되감기 → 타이머·오버레이 즉시 정리 */
    if (fxActive) cancelFlashlight();                    /* 손전등 탐색 중 되감기 → 오버레이·소리 즉시 정리 */
    if (mode === 'choice') {
      /* 15초 타이머 선택지에서는 되감기 금지 */
      const ch = view.scene && view.scene.choice;
      if (!ch || ch.timed || selected) return;
      if (!queue.length) return;
      stopTimer();
      hideChoicePanel();
      stopLineSfx();
      cancelBgmDuck();
      mode = 'lines';
      qIdx = queue.length - 1;
      renderLine({ instant: true, silentSfx: true });
      return;
    }
    if (mode !== 'lines') return;
    const start = rewindBlockStart();
    if (qIdx <= start) return;
    stopLineSfx();
    cancelBgmDuck();
    qIdx--;
    renderLine({ instant: true, silentSfx: true });
  }

  function advance() {
    if (view.screen !== 'play' || mode !== 'lines') return;
    if (interludeActive) { skipInterlude(); return; }
    if (typing) { finishTyping(); return; }
    /* 줄을 넘기면 앞 줄의 효과음과 BGM 잠금·폴백 타이머를 정리한다.
       다음 줄에 효과음이 있으면 그 효과음이 같은 틱에서 새 홀더를 잡아 BGM을 0으로 이어받는다 */
    stopLineSfx();
    cancelBgmDuck(true);
    qIdx++;
    renderLine();
  }

  function handleEndOfQueue() {
    const scene = view.scene;
    if (!scene) return;
    if (phase === 'scene') {
      if (scene.choice && !selected) { openChoice(scene); return; }
      advanceAfterScene();
      return;
    }
    if (phase === 'res') {
      if (scene.outro && scene.outro.length && !outroQueued) {
        outroQueued = true;
        outroStartIdx = queue.length;
        queue.push(...scene.outro);
        phase = 'outro';
        renderLine();
        return;
      }
      postChoiceNext();
      return;
    }
    if (phase === 'outro') { postChoiceNext(); return; }
  }

  function advanceAfterScene() {
    const scene = view.scene;
    if (scene.branchNext) {
      const b = save.finaleBranch || save.branch || 'A';
      goToSceneId(scene.branchNext[b] || scene.branchNext.A);
      return;
    }
    if (scene.ending) { showEnding(scene.ending); return; }
    nextScene();
  }
  function postChoiceNext() {
    const opt = flow.opt;
    if (opt && opt.go) { goToSceneId(opt.go); return; }
    advanceAfterScene();
  }

  /* ------------------------------ 선택지 / 타이머 ------------------------------ */
  function openChoice(scene) {
    mode = 'choice';
    stopLineSfx();                   /* 선택지로 넘어가면 남아 있던 효과음·BGM 잠금은 정리 */
    cancelBgmDuck();
    dialogueEl.classList.add('hidden');
    choicePanel.classList.remove('hidden');
    const ch = scene.choice;
    choicePrompt.textContent = ch.prompt || '어떻게 할까.';
    choiceList.innerHTML = ch.options.map((o, i) =>
      `<button type="button" class="choice-btn" data-opt="${i}"><span class="num">${i + 1}</span><span>${esc(o.t)}</span></button>`
    ).join('');
    choiceList.querySelectorAll('.choice-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => { e.stopPropagation(); chooseOption(parseInt(btn.dataset.opt, 10)); });
    });
    if (ch.timed) {
      timerBox.classList.remove('hidden');
      playView.classList.add('timed');
      startTimer(Number(ch.timed) || TIMER_SEC);
    } else {
      timerBox.classList.add('hidden');
      playView.classList.remove('timed', 'urgent');
    }
    updateBackButtons();
  }
  function hideChoicePanel() {
    choicePanel.classList.add('hidden');
    choiceList.innerHTML = '';
    choiceBackBtn.classList.add('hidden');
  }

  function chooseOption(i) {
    if (mode !== 'choice' || selected) return;
    const scene = view.scene;
    if (!scene || !scene.choice) return;
    const ch = scene.choice;
    const opt = ch.options[i];
    if (!opt) return;
    selected = true;
    /* 특수음은 탭 제스처 안에서 동기 호출 (iOS Safari 오디오 언락) */
    playChoiceSfx(opt.sfx);
    stopTimer();
    playView.classList.remove('timed', 'urgent');
    if (ch.rules) applyMeta({ rules: ch.rules });
    if (opt.rules) applyMeta({ rules: opt.rules });
    if (opt.clue) applyMeta({ clue: opt.clue });
    /* 영상 씬(m2 파출소) — 선택지 화면까지는 영상이 계속 루프하다가, 항목을 고르는 순간 350ms 페이드로 사라진 뒤 결과 대사가 이어진다 */
    if (scene.video) fadeOutVideo(true);
    hideChoicePanel();

    flow.opt = opt;
    const res = opt.res || [];
    const proceed = () => {
      mode = 'lines';
      if (res.length) {
        resStartIdx = queue.length;
        queue.push(...res);
        phase = 'res';
        renderLine();
      } else {
        phase = 'res';
        handleEndOfQueue();
      }
    };
    if (opt.go) { mode = 'lines'; goToSceneId(opt.go); return; }
    /* 무진도 m1 선택지 3 — 손전등으로 마을을 훑는 인터랙티브 연출을 먼저 재생하고 결과 대사로 이어진다 */
    if (opt.interactiveFlashlight) {
      startFlashlight(proceed);
      return;
    }
    /* 컷신이 있으면 선택지 탭 제스처 안에서 동기 재생 시작 (iOS Safari 오디오 언락) */
    if (opt.cutscene) {
      startCutscene(opt.cutscene, proceed);
      return;
    }
    mode = 'lines';
    proceed();
  }

  function startTimer(sec) {
    timerActive = true;
    timerEndAt = performance.now() + sec * 1000;
    lastSec = sec;
    timerNum.textContent = String(sec);
    timerFill.style.width = '100%';
    choicePanel.classList.remove('urgent');
    playView.classList.remove('urgent');
    scheduleHeartbeat(1000);
    const loop = () => {
      if (!timerActive) return;
      const rem = Math.max(0, timerEndAt - performance.now());
      const frac = rem / (sec * 1000);
      timerFill.style.width = (frac * 100).toFixed(2) + '%';
      const left = Math.ceil(rem / 1000);
      if (left !== lastSec) {
        lastSec = left;
        timerNum.textContent = String(left);
        if (left <= 5) choicePanel.classList.add('urgent');
      }
      if (rem <= 5000) playView.classList.add('urgent');
      if (rem <= 0) { timerActive = false; triggerDeath(); return; }
      timerRAF = requestAnimationFrame(loop);
    };
    timerRAF = requestAnimationFrame(loop);
  }
  function scheduleHeartbeat(delay) {
    clearTimeout(hbTimeout);
    hbTimeout = setTimeout(() => {
      if (!timerActive) return;
      heartbeat();
      const rem = timerEndAt - performance.now();
      const next = rem > 6500 ? 1000 : (rem > 3000 ? 720 : 500);
      scheduleHeartbeat(next);
    }, delay);
  }
  function stopTimer() {
    timerActive = false;
    cancelAnimationFrame(timerRAF);
    clearTimeout(hbTimeout);
    timerBox.classList.add('hidden');
    choicePanel.classList.remove('urgent');
    playView.classList.remove('timed', 'urgent');
  }

  function triggerDeath() {
    cancelIncomingCall();
    cancelFlashlight();
    timerActive = false;
    cancelAnimationFrame(timerRAF);
    clearTimeout(hbTimeout);
    typing = false;
    cancelAnimationFrame(typeRAF);
    mode = 'dead';
    oceanSync();
    playView.classList.remove('timed', 'urgent');
    updateBackButtons();
    try { if (videoActive) sceneVideo.pause(); } catch (e) {}
    pauseBgm();
    stopLineSfx();
    cancelBgmDuck();
    document.body.classList.add('died-on');
  }
  function retryScene() {
    document.body.classList.remove('died-on');
    startScene(view.routeKey, view.sceneIdx, { skipInterlude: true });
  }
  $('diedRetry').addEventListener('click', (e) => { e.stopPropagation(); retryScene(); });

  /* ------------------------------ DAY 1 영상 씬 ------------------------------ */
  function updateVideoAudioBtn() {
    const muted = sceneVideo.muted;
    videoAudioBtn.textContent = muted ? '🔇' : '🔊';
    videoAudioBtn.setAttribute('aria-label', muted ? '영상 소리 켜기' : '영상 소리 끄기');
    videoAudioBtn.setAttribute('aria-pressed', muted ? 'false' : 'true');
  }
  let videoRevealTimer = null;
  const VIDEO_CARD_CLEAR_MS = 380;   /* 제목 카드가 남아 있으면 .quick 페이드(0.35s)가 끝난 뒤 영상을 띄운다 */
  function setupVideo(scene) {
    const cfg = scene.video;
    videoActive = true;
    oceanApply();
    /* 제목 카드가 아직 떠 있으면 영상 자막과 겹치지 않도록 짧게 부드럽게(.35s) 내려 보낸 뒤 영상을 띄운다 */
    const cardUp = sceneCard.classList.contains('show');
    if (cardUp) dismissSceneCard(true);
    clearTimeout(videoRevealTimer);
    const reveal = () => {
      videoRevealTimer = null;
      if (!videoActive) return;
      playView.classList.add('video-on');
      videoSubsCfg = cfg.subs || [];
      videoWrap.classList.remove('fading');
      videoWrap.classList.remove('hidden');
      videoSubs.textContent = '';
      videoHeldLastFrame = false;
      sceneVideo.loop = cfg.loop !== false;   /* v40 — m2 파출소 영상(loop:false)은 한 번만 재생하고 마지막 프레임에 멈춘다 */
      sceneVideo.volume = 1;
      sceneVideo.muted = !soundOn;
      if (cfg.poster) sceneVideo.poster = cfg.poster;
      sceneVideo.src = cfg.src + (cfg.src.indexOf('?') >= 0 ? '' : '?v=1');   /* v45 — story 쪽에서 캐시버스터를 붙인 src(?v=45)는 그대로 쓴다 */
      updateVideoAudioBtn();
      pauseBgm();

      sceneVideo.onerror = () => {
        if (!videoActive) return;
        videoActive = false;
        videoHeldLastFrame = false;
        cancelAnimationFrame(videoRAF);
        videoWrap.classList.add('hidden');
        playView.classList.remove('video-on');
        oceanApply();
        if (soundOn) playBgm();
      };

      if (soundOn) {
        /* 소리 우선 재생 — 자동재생이 막히면 음소거 폴백 + BGM 복귀 */
        sceneVideo.muted = false;
        updateVideoAudioBtn();
        let p = null;
        try { p = sceneVideo.play(); } catch (e) { p = null; }
        if (p && p.catch) {
          p.catch(() => {
            if (!videoActive) return;
            sceneVideo.muted = true;
            updateVideoAudioBtn();
            try { const p2 = sceneVideo.play(); if (p2 && p2.catch) p2.catch(() => {}); } catch (e2) {}
            if (soundOn && view.screen === 'play' && mode === 'lines') playBgm();
          });
        }
      } else {
        sceneVideo.muted = true;
        updateVideoAudioBtn();
        try { const p = sceneVideo.play(); if (p && p.catch) p.catch(() => {}); } catch (e) {}
      }

      cancelAnimationFrame(videoRAF);
      const tick = () => {
        if (!videoActive) return;
        const t = sceneVideo.currentTime || 0;
        let cur = '';
        for (let i = 0; i < videoSubsCfg.length; i++) {
          const s = videoSubsCfg[i];
          if (t >= s.from && t <= s.to) { cur = s.t; break; }
        }
        if (videoSubs.textContent !== cur) videoSubs.textContent = cur;
        videoRAF = requestAnimationFrame(tick);
      };
      videoRAF = requestAnimationFrame(tick);
    };
    if (cardUp) videoRevealTimer = setTimeout(reveal, VIDEO_CARD_CLEAR_MS);
    else reveal();
  }
  /* 선택지를 고르는 순간처럼 영상이 '서서히 사라져야' 하는 순간 — videoWrap 을 350ms 동안 opacity 1→0 으로 페이드한 뒤
     stopVideo() 로 영상을 멈추고 걷는다. 페이드 중에 장면 전환·되감기 등이 끼어들면 stopVideo() 가 타이머를 취소한다 */
  let videoFadeTimer = null;
  const VIDEO_FADE_MS = 350;
  function fadeOutVideo(resumeBgm) {
    if (!videoActive || videoWrap.classList.contains('hidden')) { stopVideo(resumeBgm); return; }
    clearTimeout(videoFadeTimer);
    videoWrap.classList.add('fading');
    videoFadeTimer = setTimeout(() => {
      videoFadeTimer = null;
      stopVideo(resumeBgm);
    }, VIDEO_FADE_MS);
  }
  function stopVideo(resumeBgm) {
    if (videoFadeTimer) { clearTimeout(videoFadeTimer); videoFadeTimer = null; }
    if (videoRevealTimer) { clearTimeout(videoRevealTimer); videoRevealTimer = null; }
    videoWrap.classList.remove('fading');
    if (!videoWrap.classList.contains('hidden')) {
      try { sceneVideo.pause(); } catch (e) {}
      try { sceneVideo.onerror = null; sceneVideo.removeAttribute('src'); sceneVideo.load(); } catch (e) {}
      videoSubs.textContent = '';
      videoWrap.classList.add('hidden');
    }
    cancelAnimationFrame(videoRAF);
    videoActive = false;
    videoHeldLastFrame = false;
    videoSubsCfg = [];
    playView.classList.remove('video-on');
    oceanApply();
    if (resumeBgm && soundOn && view.screen === 'play') playBgm();
  }
  videoAudioBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!videoActive) return;
    if (sceneVideo.muted) {
      if (!soundOn) { soundOn = true; updateSoundBtns(); oceanSync(); }
      pauseBgm();
      sceneVideo.muted = false;
      if (!videoHeldLastFrame) { try { const p = sceneVideo.play(); if (p && p.catch) p.catch(() => {}); } catch (e2) {} }
    } else {
      sceneVideo.muted = true;
      if (soundOn && mode === 'lines') playBgm();
    }
    updateVideoAudioBtn();
  });
  /* v40 — 한 번만 재생하는 장면 영상(m2 파출소, cfg.loop === false):
     'ended' 가 오면 오버레이를 그대로 둔 채 마지막 프레임에서 멈춘다(숨을 죽이고 선택지를 기다리는 얼어붙은 화면).
     영상 소리는 끝난 상태 그대로 두고, 바다 파도·바람 앰비언스가 침묵 위로 천천히(≈1.2s) 다시 올라온다.
     페이드아웃·정리는 플레이어가 선택지를 고를 때 fadeOutVideo(350ms) → stopVideo 가 맡는다 */
  sceneVideo.addEventListener('ended', () => {
    if (!videoActive) return;
    const cfg = view.scene && view.scene.video;
    if (cfg && cfg.loop !== false) return;
    videoHeldLastFrame = true;
    try { sceneVideo.pause(); } catch (e) {}
    videoSubs.textContent = '';
    oceanSync();
  });

  /* ------------------------------ 선택지 컷신 (전체 화면 세로 영상) ------------------------------ */
  function updateCutsceneAudioBtn() {
    const muted = cutsceneVideo.muted;
    cutsceneAudioBtn.textContent = muted ? '🔇' : '🔊';
    cutsceneAudioBtn.setAttribute('aria-label', muted ? '컷신 소리 켜기' : '컷신 소리 끄기');
    cutsceneAudioBtn.setAttribute('aria-pressed', muted ? 'false' : 'true');
  }
  function startCutscene(src, onDone) {
    cutsceneActive = true;
    oceanApply();
    cutsceneCb = onDone || null;
    mode = 'cutscene';
    updateBackButtons();
    pauseBgm();
    stopLineSfx();
    cancelBgmDuck();
    try { cutsceneVideo.pause(); } catch (e) {}
    cutsceneVideo.loop = false;
    cutsceneVideo.volume = 1;
    cutsceneVideo.muted = !soundOn;
    cutsceneVideo.src = src + (src.indexOf('?') >= 0 ? '' : '?v=42');
    cutsceneOverlay.classList.remove('hidden');
    updateCutsceneAudioBtn();
    if (soundOn) {
      /* 소리 우선 재생 — 선택지 탭 제스처 안에서 동기 호출. 자동재생이 막히면 음소거 폴백 */
      cutsceneVideo.muted = false;
      updateCutsceneAudioBtn();
      let p = null;
      try { p = cutsceneVideo.play(); } catch (e) { p = null; }
      if (p && p.catch) {
        p.catch(() => {
          if (!cutsceneActive) return;
          cutsceneVideo.muted = true;
          updateCutsceneAudioBtn();
          try { const p2 = cutsceneVideo.play(); if (p2 && p2.catch) p2.catch(() => {}); } catch (e2) {}
        });
      }
    } else {
      cutsceneVideo.muted = true;
      updateCutsceneAudioBtn();
      try { const p = cutsceneVideo.play(); if (p && p.catch) p.catch(() => {}); } catch (e) {}
    }
  }
  function finishCutscene(continueFlow) {
    if (!cutsceneActive) return;
    cutsceneActive = false;
    oceanApply();
    const cb = cutsceneCb;
    cutsceneCb = null;
    try { cutsceneVideo.pause(); } catch (e) {}
    try { cutsceneVideo.removeAttribute('src'); cutsceneVideo.load(); } catch (e) {}
    cutsceneOverlay.classList.add('hidden');
    mode = 'lines';
    if (!continueFlow || view.screen !== 'play') return;
    if (soundOn) playBgm();
    if (cb) cb();
  }
  function abortCutscene() {
    if (!cutsceneActive) return;
    cutsceneActive = false;
    oceanApply();
    cutsceneCb = null;
    try { cutsceneVideo.pause(); } catch (e) {}
    try { cutsceneVideo.removeAttribute('src'); cutsceneVideo.load(); } catch (e) {}
    cutsceneOverlay.classList.add('hidden');
  }
  cutsceneVideo.addEventListener('ended', () => { if (cutsceneActive) finishCutscene(true); });
  cutsceneVideo.addEventListener('error', () => { if (cutsceneActive) finishCutscene(true); });
  cutsceneSkip.addEventListener('click', (e) => {
    e.stopPropagation();
    if (cutsceneActive) finishCutscene(true);
  });
  cutsceneAudioBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!cutsceneActive) return;
    if (cutsceneVideo.muted) {
      if (!soundOn) { soundOn = true; updateSoundBtns(); oceanSync(); }
      cutsceneVideo.muted = false;
      try { const p = cutsceneVideo.play(); if (p && p.catch) p.catch(() => {}); } catch (e2) {}
    } else {
      cutsceneVideo.muted = true;
    }
    updateCutsceneAudioBtn();
  });

  /* ------------------------------ 수신 전화 — '밀어서 받기' (v28) ------------------------------ */
  /* 프롤로그 p1 '이원희'의 첫 phone 대사(incomingCall: true)에 다다르면 전체 화면 다크 프로스트 수신 화면을 띄운다.
     · 초록 손잡이(#4ade80/#16a34a)를 오른쪽으로 72% 이상 밀면 받아짐 → unlockAudio() → 픽업 클릭음 → '연결 중…' 250ms → 페이드아웃 → '이원희 (전화)' 대사.
     · 72% 미만에서 놓으면 0으로 스프링백. 트랙 오른쪽 끝 클릭/더블탭 또는 Enter 로도 받을 수 있다(접근성).
     · 대기 중엔 2.2초마다 아주 여린 진동벨(bgmMuteHold 재사용 — BGM 0 유지) + 폰 프레임 미세 떨림(translate3d만). */
  function unlockAudio() {
    ensureAudio();
    if (actx && actx.state === 'suspended') { try { actx.resume().catch(() => {}); } catch (e) {} }
  }
  function callRingTick() {
    if (!callActive || callBusy) return;
    if (!soundOn) return;
    if (callRingHold) callRingHold.end();
    callRingHold = bgmMuteHold(IC_RING_MS + 260, 'ring');
    sfxIncomingRing();
    try { if (navigator.vibrate) navigator.vibrate([420, 280, 340]); } catch (e) {}
  }
  function startCallRing() {
    stopCallRingTimer();
    callRingTick();
    callRingTimer = setInterval(callRingTick, IC_RING_MS);
  }
  function stopCallRingTimer() {
    if (callRingTimer) { clearInterval(callRingTimer); callRingTimer = 0; }
    if (callRingHold) { callRingHold.end(); callRingHold = null; }
    try { if (navigator.vibrate) navigator.vibrate(0); } catch (e) {}
  }
  function icMeasure() {
    const trackW = icTrack.clientWidth || 0;
    const knobW = icKnob.offsetWidth || 0;
    icDragMax = Math.max(1, trackW - knobW - 10);   /* 좌우 5px 여백 */
  }
  function icSetKnob(p, animate) {
    icDragP = Math.max(0, Math.min(1, p));
    icKnob.classList.toggle('snap', animate === true);
    icKnob.style.transform = 'translate3d(' + (icDragP * icDragMax).toFixed(2) + 'px,0,0)';
    icHint.style.opacity = String(Math.max(0, 1 - icDragP * 1.25).toFixed(3));
  }
  function startIncomingCall() {
    if (callActive) return;
    callActive = true; callBusy = false;
    mode = 'call';
    typing = false; cancelAnimationFrame(typeRAF);
    dialogueEl.classList.add('hidden');
    choicePanel.classList.add('hidden');
    icOverlay.classList.remove('hidden', 'out', 'answering');
    icOverlay.setAttribute('aria-hidden', 'false');
    icConn.classList.remove('show');
    icKnob.classList.remove('snap');
    icTrack.classList.remove('dragging');
    icDragId = null; icLastTap = 0;
    icMeasure();
    icSetKnob(0, false);
    icHint.style.transition = 'none';
    void icOverlay.offsetWidth;
    icHint.style.transition = '';
    icOverlay.classList.add('on');
    icPhone.classList.add('ringing');
    document.body.classList.add('call-on');
    updateBackButtons();
    ensureAudio();
    startCallRing();
  }
  function hideIncomingCall() {
    icOverlay.classList.add('hidden');
    icOverlay.classList.remove('on', 'out', 'answering');
    icOverlay.setAttribute('aria-hidden', 'true');
    icConn.classList.remove('show');
    icPhone.classList.remove('ringing');
    document.body.classList.remove('call-on');
    icKnob.classList.remove('snap');
    icTrack.classList.remove('dragging');
    icDragId = null;
  }
  function cancelIncomingCall() {
    const was = callActive || callBusy;
    callActive = false; callBusy = false;
    stopCallRingTimer();
    callAnswerTimers.forEach(clearTimeout);
    callAnswerTimers = [];
    if (was || !icOverlay.classList.contains('hidden')) {
      hideIncomingCall();
      icDragP = 0;
      icKnob.classList.remove('snap');
      icKnob.style.transform = 'translate3d(0,0,0)';
      icHint.style.opacity = '1';
    }
    if (mode === 'call') mode = 'lines';
    if (was) updateBackButtons();
  }
  function answerIncomingCall() {
    if (!callActive || callBusy) return;
    callBusy = true;
    icDragId = null;
    icTrack.classList.remove('dragging');
    stopCallRingTimer();
    icPhone.classList.remove('ringing');
    unlockAudio();                     /* iOS Safari: 포인터/키 제스처 안에서 Web Audio 언락 */
    sfxPickup();
    icMeasure();
    icSetKnob(1, true);                /* 손잡이가 끝까지 스냅 */
    icOverlay.classList.add('answering');
    icConn.classList.add('show');
    callAnswerTimers.push(setTimeout(() => {
      icOverlay.classList.add('out');
      callAnswerTimers.push(setTimeout(() => {
        callAnswerTimers = [];
        hideIncomingCall();
        mode = 'lines';
        callActive = false; callBusy = false;
        cancelBgmDuck(true);
        if (soundOn) playBgm();
        updateBackButtons();
        renderLine({ noCall: true });   /* 같은 줄 — '이원희 (전화)' 대사로 바로 이어간다 */
      }, 270));
    }, 250));
  }
  icKnob.addEventListener('pointerdown', (e) => {
    if (!callActive || callBusy) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    icMeasure();
    icDragId = e.pointerId;
    icDragStartX = e.clientX;
    icDragStartP = icDragP;
    icKnob.classList.remove('snap');
    icTrack.classList.add('dragging');
    try { icKnob.setPointerCapture(e.pointerId); } catch (err) {}
  });
  icKnob.addEventListener('pointermove', (e) => {
    if (icDragId === null || e.pointerId !== icDragId) return;
    e.preventDefault();
    icSetKnob(icDragStartP + (e.clientX - icDragStartX) / icDragMax, false);
  });
  function icEndDrag(e) {
    if (icDragId === null || e.pointerId !== icDragId) return;
    icDragId = null;
    icTrack.classList.remove('dragging');
    try { if (icKnob.hasPointerCapture && icKnob.hasPointerCapture(e.pointerId)) icKnob.releasePointerCapture(e.pointerId); } catch (err) {}
    if (e.type === 'pointercancel') { icSetKnob(0, true); return; }
    if (icDragP >= IC_ANSWER_P) answerIncomingCall();
    else icSetKnob(0, true);
  }
  icKnob.addEventListener('pointerup', icEndDrag);
  icKnob.addEventListener('pointercancel', icEndDrag);
  /* 트랙 오른쪽 끝 클릭 · 더블탭 = 받기 (접근성) */
  icTrack.addEventListener('click', (e) => {
    if (!callActive || callBusy) return;
    if (e.target && e.target.closest && e.target.closest('#icKnob')) return;
    const r = icTrack.getBoundingClientRect();
    const frac = r.width ? (e.clientX - r.left) / r.width : 0;
    const now = performance.now();
    if (frac >= 0.68 || now - icLastTap < 420) { icLastTap = 0; answerIncomingCall(); return; }
    icLastTap = now;
  });
  icTrack.addEventListener('dblclick', (e) => {
    e.preventDefault();
    if (callActive && !callBusy) answerIncomingCall();
  });

  /* ------------------------------ 무진도 m1 · 인터랙티브 손전등 (v29) ------------------------------ */
  /* m1 선택지 3(interactiveFlashlight: true)을 고르면 전체 화면 밤 마을 위에서 손가락/포인터를 따라
     따뜻한 손전등 불빛이 움직인다. 어둠 마스크는 radial-gradient 구멍을 --fx-x/--fx-y 로 옮겨 그린다.
     · 흔적(눈·콧등) 레이어는 기본 opacity 0. 빔이 창문(이미지 기준 75.86%, 37.28%) 반경 11% 안에 들면
       opacity 0.62 로 또렷하게 떠올랐다가 900ms 뒤 0으로 영구히 사라진다(traceSeen = true).
     · BGM은 bgmMuteHold 로 잠그고, 차가운 바다 바람(노이즈 저역 + 느린 LFO)과 손전등 클릭,
       흔적 순간의 낮은 서브 드롭을 Web Audio 로 직접 합성한다(추가 파일 0).
     · 허브·뒤로가기·음소거·장면 시작·타임오버·엔딩은 타이머와 오디오를 모두 정리한다. */
  const FX_TARGET_X = 0.7586, FX_TARGET_Y = 0.3728;
  const FX_HIT_R = 0.11, FX_TRACE_HOLD_MS = 900, FX_TRACE_FADE_MS = 500, FX_CLOSE_READY_MS = 3000;

  function fxRect() { return fxOverlay.getBoundingClientRect(); }
  /* object-fit: cover 로 그려진 이미지 박스의 실제 픽셀 좌표계 — 포인터 → 이미지 정규화 좌표 */
  function fxCoverMap() {
    const r = fxRect();
    const vw = r.width, vh = r.height;
    const iw = fxBase.naturalWidth || 756, ih = fxBase.naturalHeight || 1344;
    const scale = Math.max(vw / iw, vh / ih);
    const rw = iw * scale, rh = ih * scale;
    return { r: r, vw: vw, vh: vh, rw: rw, rh: rh, ox: (vw - rw) / 2, oy: (vh - rh) / 2 };
  }
  function fxTargetClientPoint() {
    const m = fxCoverMap();
    return { x: m.r.left + m.ox + FX_TARGET_X * m.rw, y: m.r.top + m.oy + FX_TARGET_Y * m.rh };
  }
  function fxSetBeam(clientX, clientY) {
    const r = fxRect();
    let x = clientX - r.left, y = clientY - r.top;
    if (x < 0) x = 0; else if (x > r.width) x = r.width;
    if (y < 0) y = 0; else if (y > r.height) y = r.height;
    fxPos.x = x; fxPos.y = y;
    fxOverlay.style.setProperty('--fx-x', x.toFixed(1) + 'px');
    fxOverlay.style.setProperty('--fx-y', y.toFixed(1) + 'px');
  }
  function fxHitAt(clientX, clientY) {
    const m = fxCoverMap();
    const nx = (clientX - m.r.left - m.ox) / m.rw;
    const ny = (clientY - m.r.top - m.oy) / m.rh;
    const dx = (nx - FX_TARGET_X) * m.rw;
    const dy = (ny - FX_TARGET_Y) * m.rh;
    const rad = FX_HIT_R * Math.min(m.rw, m.rh);
    return dx * dx + dy * dy <= rad * rad;
  }
  /* 손전등 켜기/끄기 — 짧고 단단한 스위치 '딸깍' + 노이즈 틱 */
  function sfxFlashClick(on) {
    ensureAudio();
    if (!actx || !soundOn) return;
    try {
      const t = actx.currentTime + 0.005;
      const master = sfxMaster(0.3);
      const src = noiseNode(getNoiseBuf(), t, 0.036);
      const hp = actx.createBiquadFilter();
      hp.type = 'highpass'; hp.frequency.value = on ? 1900 : 1300; hp.Q.value = 0.8;
      const g = envGain(t, 0.5, 0.001, 0.032, master);
      src.connect(hp); hp.connect(g);
      tone('square', on ? 240 : 150, t, 0.026, 0.16, master, on ? 150 : 105);
    } catch (e) {}
  }
  /* 흔적이 떠오르는 순간의 아주 낮은 서브 드롭 — 귀보다 배로 느끼는 한 번의 '웅—' */
  function fxCutTraceSfx() {
    if (fxSfxGain) { try { fxSfxGain.disconnect(); } catch (e) {} fxSfxGain = null; }
  }
  function sfxTraceThump() {
    ensureAudio();
    if (!actx || !soundOn) return;
    fxCutTraceSfx();
    try {
      const t = actx.currentTime + 0.01;
      const out = actx.createGain();
      out.gain.value = 1;
      out.connect(actx.destination);
      fxSfxGain = out;
      const o = actx.createOscillator(), g = actx.createGain(), lp = actx.createBiquadFilter();
      o.type = 'sine';
      o.frequency.setValueAtTime(70, t);
      o.frequency.exponentialRampToValueAtTime(30, t + 0.95);
      lp.type = 'lowpass'; lp.frequency.value = 150; lp.Q.value = 0.5;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.58, t + 0.035);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.2);
      o.connect(lp); lp.connect(g); g.connect(out);
      o.start(t); o.stop(t + 1.24);
      const o2 = actx.createOscillator(), g2 = actx.createGain();
      o2.type = 'triangle';
      o2.frequency.setValueAtTime(148, t + 0.03);
      o2.frequency.linearRampToValueAtTime(139, t + 1.0);
      g2.gain.setValueAtTime(0.0001, t + 0.03);
      g2.gain.linearRampToValueAtTime(0.055, t + 0.14);
      g2.gain.exponentialRampToValueAtTime(0.0001, t + 1.08);
      o2.connect(g2); g2.connect(out);
      o2.start(t + 0.03); o2.stop(t + 1.12);
    } catch (e) {}
  }
  /* 차가운 바다 바람 — 저역 노이즈 + 느린 LFO 로 숨 쉬는 파도, 아주 옅은 공기 소리 */
  function fxStartAmbient() {
    ensureAudio();
    if (!actx || !soundOn || !fxActive) return;
    fxStopAmbient(0);
    try {
      const t = actx.currentTime;
      const out = actx.createGain();
      out.gain.setValueAtTime(0.0001, t);
      out.gain.linearRampToValueAtTime(0.15, t + 0.7);
      out.connect(actx.destination);
      const src = actx.createBufferSource();
      src.buffer = getNoiseBuf(); src.loop = true;
      const lp = actx.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.value = 330; lp.Q.value = 0.6;
      const g1 = actx.createGain(); g1.gain.value = 0.75;
      src.connect(lp); lp.connect(g1); g1.connect(out);
      const lfo = actx.createOscillator(); lfo.type = 'sine'; lfo.frequency.value = 0.12;
      const lfoG = actx.createGain(); lfoG.gain.value = 150;
      lfo.connect(lfoG); lfoG.connect(lp.frequency);
      const src2 = actx.createBufferSource();
      src2.buffer = getNoiseBuf(); src2.loop = true;
      const bp = actx.createBiquadFilter();
      bp.type = 'bandpass'; bp.frequency.value = 640; bp.Q.value = 0.9;
      const g2 = actx.createGain(); g2.gain.value = 0.13;
      src2.connect(bp); bp.connect(g2); g2.connect(out);
      src.start(t); src2.start(t); lfo.start(t);
      fxAmbient = { out: out, nodes: [src, src2, lfo] };
    } catch (e) {}
  }
  function fxStopAmbient(fade) {
    if (fxAmbientTimer) { clearTimeout(fxAmbientTimer); fxAmbientTimer = 0; }
    const a = fxAmbient; fxAmbient = null;
    if (!a) return;
    const ms = fade ? 200 : 0;
    try {
      if (actx) {
        const t = actx.currentTime;
        a.out.gain.cancelScheduledValues(t);
        a.out.gain.setValueAtTime(a.out.gain.value, t);
        a.out.gain.linearRampToValueAtTime(0.0001, t + ms / 1000);
      }
    } catch (e) {}
    const kill = () => {
      a.nodes.forEach((n) => { try { n.stop(); } catch (e) {} });
      try { a.out.disconnect(); } catch (e) {}
    };
    if (ms) fxAmbientTimer = setTimeout(() => { fxAmbientTimer = 0; kill(); }, ms + 60);
    else kill();
  }
  function fxTriggerTrace() {
    if (!fxActive || fxTraceSeen) return;
    fxTraceSeen = true;
    fxTrace.classList.remove('off');
    void fxTrace.offsetWidth;            /* opacity 0 → .62 전환이 매번 처음부터 */
    fxTrace.classList.add('on');
    fxOverlay.classList.add('ready');    /* 흔적을 본 순간 '손전등 끄기'가 또렷해진다 */
    sfxTraceThump();
    clearTimeout(fxTraceTimer);
    fxTraceTimer = setTimeout(() => {
      fxTraceTimer = 0;
      if (!fxActive) return;
      fxTrace.classList.remove('on');
      fxTrace.classList.add('off');      /* 0.5s ease 로 0 — 이후 영구히 빈 창문 */
      fxOffTimer = setTimeout(() => { fxOffTimer = 0; }, FX_TRACE_FADE_MS + 60);
    }, FX_TRACE_HOLD_MS);
  }
  function fxPointer(clientX, clientY) {
    if (!fxActive) return;
    fxSetBeam(clientX, clientY);
    if (!fxOverlay.classList.contains('hint-off')) fxOverlay.classList.add('hint-off');
    if (!fxTraceSeen && fxHitAt(clientX, clientY)) fxTriggerTrace();
  }
  function fxPointerEvent(e) {
    if (!fxActive) return;
    if (e.target && e.target.closest && e.target.closest('button')) return;
    fxPointer(e.clientX, e.clientY);
  }
  fxOverlay.addEventListener('pointerdown', (e) => {
    if (!fxActive) return;
    if (e.target && e.target.closest && e.target.closest('button')) return;
    try { fxOverlay.setPointerCapture(e.pointerId); } catch (err) {}
    fxPointer(e.clientX, e.clientY);
  });
  fxOverlay.addEventListener('pointermove', (e) => { fxPointerEvent(e); });
  fxOverlay.addEventListener('pointerup', (e) => {
    try { if (fxOverlay.hasPointerCapture && fxOverlay.hasPointerCapture(e.pointerId)) fxOverlay.releasePointerCapture(e.pointerId); } catch (err) {}
  });
  fxOverlay.addEventListener('pointercancel', (e) => {
    try { if (fxOverlay.hasPointerCapture && fxOverlay.hasPointerCapture(e.pointerId)) fxOverlay.releasePointerCapture(e.pointerId); } catch (err) {}
  });
  function startFlashlight(cb) {
    if (fxActive) return;
    fxActive = true; fxTraceSeen = false; fxCb = cb || null;
    mode = 'flash';
    typing = false; cancelAnimationFrame(typeRAF);
    dialogueEl.classList.add('hidden');
    choicePanel.classList.add('hidden');
    clearTimeout(fxHideTimer); fxHideTimer = 0;
    clearTimeout(fxStartTimer); fxStartTimer = 0;
    clearTimeout(fxTraceTimer); fxTraceTimer = 0;
    clearTimeout(fxOffTimer); fxOffTimer = 0;
    fxTrace.classList.remove('on', 'off');
    fxOverlay.classList.remove('hidden', 'out', 'ready', 'hint-off');
    fxOverlay.setAttribute('aria-hidden', 'false');
    void fxOverlay.offsetWidth;
    fxOverlay.classList.add('on');
    document.body.classList.add('flash-on');
    ensureAudio();
    /* 미리 마운트된 두 이미지를 디코드해 둔다(iOS Safari 첫 표시 지연 방지) */
    try { if (fxBase.decode) fxBase.decode().catch(() => {}); } catch (e) {}
    try { if (fxTrace.decode) fxTrace.decode().catch(() => {}); } catch (e) {}
    const r = fxRect();
    fxSetBeam(r.left + r.width * 0.5, r.top + r.height * 0.68);
    if (soundOn) {
      fxHold = bgmMuteHold(3600000, 'flashlight');
      sfxFlashClick(true);
      fxStartAmbient();
    }
    fxStartTimer = setTimeout(() => {
      fxStartTimer = 0;
      if (fxActive) fxOverlay.classList.add('ready');
    }, FX_CLOSE_READY_MS);
    updateBackButtons();
  }
  /* 오버레이·타이머·소리를 한 번에 정리. playCb=true 면 흔적 다음의 결과 대사(cb)로 이어진다 */
  function fxTeardown(playCb) {
    const active = fxActive;
    const cb = fxCb;
    fxActive = false; fxCb = null;
    clearTimeout(fxStartTimer); fxStartTimer = 0;
    clearTimeout(fxTraceTimer); fxTraceTimer = 0;
    clearTimeout(fxOffTimer); fxOffTimer = 0;
    clearTimeout(fxHideTimer); fxHideTimer = 0;
    if (fxHold) { try { fxHold.end(); } catch (e) {} fxHold = null; }
    if (active && soundOn) sfxFlashClick(false);
    fxStopAmbient(active ? 180 : 0);
    fxCutTraceSfx();
    fxOverlay.classList.remove('on', 'ready', 'hint-off');
    fxOverlay.classList.add('out');
    fxOverlay.setAttribute('aria-hidden', 'true');
    fxTrace.classList.remove('on', 'off');
    document.body.classList.remove('flash-on');
    fxHideTimer = setTimeout(() => {
      fxHideTimer = 0;
      fxOverlay.classList.add('hidden');
      fxOverlay.classList.remove('out');
    }, 260);
    if (mode === 'flash') mode = 'lines';
    if (playCb) {
      cancelBgmDuck(true);
      if (soundOn) playBgm();
    }
    updateBackButtons();
    if (playCb && cb) cb();
  }
  function closeFlashlight() {
    if (!fxActive) return;
    fxTeardown(true);
  }
  function cancelFlashlight() {
    const was = fxActive || !fxOverlay.classList.contains('hidden');
    if (!was) { fxCb = null; return; }
    fxTeardown(false);
  }
  fxCloseBtn.addEventListener('click', (e) => { e.stopPropagation(); e.preventDefault(); closeFlashlight(); });

  /* ------------------------------ 엔딩 ------------------------------ */
  function showEnding(ending) {
    mode = 'ending';
    oceanSync();
    cancelIncomingCall();
    cancelFlashlight();
    stopTimer();
    abortCutscene();
    stopVideo(false);
    pauseBgm();
    stopLineSfx();
    cancelBgmDuck();
    clearToasts();
    dismissSceneCard();
    dialogueEl.classList.add('hidden');
    hideChoicePanel();
    updateBackButtons();

    if (ending.route === 'prologue') {
      save.prologueDone = true;
      save.prologueStep = 0;
    } else if (ending.route === 'seoul') {
      save.routes.seoul.done = true;
      save.routes.seoul.step = null;
    } else if (ending.route === 'mujindo') {
      save.routes.mujindo.done = true;
      save.routes.mujindo.step = null;
      save.routes.mujindo.branches[ending.branch] = true;
      save.branch = ending.branch;
    } else if (ending.route === 'finale') {
      save.finaleDone = save.finaleDone || { A: false, B: false };
      save.finaleDone[ending.branch] = true;
    }
    if (ending.rules) ending.rules.forEach((n) => addRule(n, false));
    if (ending.clues) ending.clues.forEach((c) => addClue(c, false));
    persist();
    updateClueCount();

    renderEnding(ending);
    endingOverlay.classList.remove('hidden');
  }

  function renderEnding(ending) {
    const seoul = save.routes.seoul, mujindo = save.routes.mujindo;
    const unlocked = seoul.done && mujindo.done;
    const branches = ['A', 'B'].filter((x) => mujindo.branches[x]);

    const isPrologue = ending.route === 'prologue';
    const chev = '<span class="ep-chev" aria-hidden="true">›</span>';
    let rows = '';
    if (isPrologue) {
      /* 프롤로그 완료 화면 — 각 줄을 바로 눌러 루트/최종 결말로 진입 */
      rows += `<button type="button" class="end-prog-row ep-link ${seoul.done ? 'ok' : ''}" data-end-action="route" data-route="seoul" aria-label="루트 1 · 서울 편의점 — 이원희 시작"><span class="ep-l">루트 1 · 서울 편의점 — 이원희</span><span class="ep-r">${seoul.done ? '✓ 완료' : '미완료'}</span>${chev}</button>`;
      rows += `<button type="button" class="end-prog-row ep-link ${mujindo.done ? 'ok' : ''}" data-end-action="route" data-route="mujindo" aria-label="루트 2 · 무진도 — 김효진 시작"><span class="ep-l">루트 2 · 무진도 — 김효진${mujindo.done && branches.length ? ' (분기 ' + branches.join('·') + ')' : ''}</span><span class="ep-r">${mujindo.done ? '✓ 완료' : '미완료'}</span>${chev}</button>`;
      if (unlocked) {
        const fbr = save.branch || branches[0] || 'A';
        rows += `<button type="button" class="end-prog-row ep-link unlock" data-end-action="finale" data-branch="${fbr}" aria-label="최종 결말 PART 3 시작"><span class="ep-l">최종 결말 해금</span><span class="ep-r">PART 3 OPEN</span>${chev}</button>`;
      } else {
        rows += `<div class="end-prog-row ep-locked" aria-disabled="true"><span class="ep-l">최종 결말</span><span class="ep-r">🔒 루트 1·2 완료 시 해금</span></div>`;
      }
    } else {
      rows += `<div class="end-prog-row ${seoul.done ? 'ok' : ''}"><span>루트 1 · 서울 편의점 — 이원희</span><span class="ep-r">${seoul.done ? '✓ 완료' : '미완료'}</span></div>`;
      rows += `<div class="end-prog-row ${mujindo.done ? 'ok' : ''}"><span>루트 2 · 무진도 — 김효진${mujindo.done && branches.length ? ' (분기 ' + branches.join('·') + ')' : ''}</span><span class="ep-r">${mujindo.done ? '✓ 완료' : '미완료'}</span></div>`;
      if (unlocked) {
        const earned = ['A', 'B'].filter((x) => save.finaleDone[x]);
        const label = ending.route === 'finale' ? ('✓ 최종 결말 ' + ending.branch + (earned.length > 1 ? ' · 엔딩 ' + earned.join('·') : '')) : 'PART 3 OPEN';
        rows += `<div class="end-prog-row unlock"><span>최종 결말 해금</span><span class="ep-r">${label}</span></div>`;
      } else {
        rows += `<div class="end-prog-row"><span>최종 결말</span><span class="ep-r">🔒 루트 1·2 완료 시 해금</span></div>`;
      }
    }

    let btns = '';
    let hint = '';
    if (isPrologue) {
      if (pendingStart) {
        const lbl = pendingStart === 'seoul' ? '계속하기 — 루트 1 · 서울 편의점 ▸' : '계속하기 — 루트 2 · 무진도 ▸';
        btns += `<button type="button" class="btn-primary" data-end-action="route" data-route="${pendingStart}">${lbl}</button>`;
        btns += `<button type="button" class="btn-ghost" data-end-action="hub">허브로 — 루트 직접 고르기</button>`;
      } else {
        btns += `<button type="button" class="btn-primary" data-end-action="hub">루트 선택으로 ▸</button>`;
      }
      hint = `<div class="rc-finale-note">이제 두 개의 밤 중 하나를 고를 수 있습니다.<br>두 루트를 모두 완료하면 PART 3 · 최종 결말이 해금됩니다.</div>`;
    } else if (ending.route === 'seoul') {
      if (!mujindo.done) {
        btns += `<button type="button" class="btn-primary" data-end-action="route" data-route="mujindo">다음 루트 — 무진도: 김효진 ▸</button>`;
        btns += `<button type="button" class="btn-ghost" data-end-action="hub">허브로 돌아가기</button>`;
        hint = `<div class="rc-finale-note">무진도 루트를 완료하면 최종 결말이 해금됩니다.</div>`;
      } else {
        const br = save.branch || branches[0] || 'A';
        btns += `<button type="button" class="btn-primary" data-end-action="finale" data-branch="${br}">최종 결말 보기 — 분기 ${br} ▸</button>`;
        btns += `<button type="button" class="btn-ghost" data-end-action="hub">허브로 돌아가기</button>`;
      }
    } else if (ending.route === 'mujindo') {
      if (!seoul.done) {
        btns += `<button type="button" class="btn-primary" data-end-action="route" data-route="seoul">다음 루트 — 서울 편의점: 이원희 ▸</button>`;
        btns += `<button type="button" class="btn-ghost" data-end-action="hub">허브로 돌아가기</button>`;
        hint = `<div class="rc-finale-note">서울 편의점 루트를 완료하면 최종 결말이 해금됩니다.</div>`;
      } else {
        const br = ending.branch || 'A';
        btns += `<button type="button" class="btn-primary" data-end-action="finale" data-branch="${br}">최종 결말 보기 — 분기 ${br} ▸</button>`;
        btns += `<button type="button" class="btn-ghost" data-end-action="hub">허브로 돌아가기</button>`;
        hint = `<div class="rc-finale-note">무진도에서 고른 분기(${br})에 따라 최종 결말이 달라집니다.</div>`;
      }
    } else if (ending.route === 'finale') {
      btns += `<button type="button" class="btn-primary" data-end-action="hub">허브로 돌아가기</button>`;
      const other = ending.branch === 'A' ? 'B' : 'A';
      if (mujindo.branches[other]) {
        const lbl = other === 'A' ? 'A · 봉인의 계승자' : 'B · 봉인의 파괴';
        btns += `<button type="button" class="btn-ghost" data-end-action="finale" data-branch="${other}">다른 분기 엔딩 보기 — ${lbl} ▸</button>`;
      }
    }

    endingOverlay.innerHTML = `
      <div class="end-tag">${esc(ending.tag || '')}</div>
      <h2 class="end-title">${esc(ending.title || '')}</h2>
      <div class="end-ep">${(ending.ep || []).map((p) => `<p>${esc(p)}</p>`).join('')}</div>
      <div class="end-progress">${rows}</div>
      ${hint ? `<div class="end-hint">${hint}</div>` : ''}
      <div class="end-btns">${btns}</div>
    `;
  }

  endingOverlay.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-end-action]');
    if (!btn) return;
    if (titleExitRunning) return;
    const a = btn.dataset.endAction;
    if (a === 'hub') {
      endingOverlay.classList.add('hidden');
      endingOverlay.innerHTML = '';
      showTitle();
    } else if (a === 'route') {
      startRoute(btn.dataset.route || 'seoul');
    } else if (a === 'finale') {
      startRoute('finale', { branch: btn.dataset.branch || 'A' });
    }
  });

  /* ------------------------------ 입력 이벤트 ------------------------------ */
  /* iOS Safari 롱터치 '공유 / 사진 앱에 저장 / 복사하기' 팝업·돋보기 차단 — 이미지·배경·영상 위에서만 */
  function blockLongPressMenu(e) {
    const t = e.target;
    if (t && t.closest && t.closest('img, video, #playView, #stage, #portraitWrap')) e.preventDefault();
  }
  document.addEventListener('contextmenu', blockLongPressMenu, { passive: false });
  document.addEventListener('dragstart', (e) => { const t = e.target; if (t && t.closest && t.closest('img, video')) e.preventDefault(); });
  /* 동적으로 만들어진 <img> 까지 드래그·콜아웃 금지 */
  function lockMediaElements() {
    const media = document.querySelectorAll('img, video');
    for (let i = 0; i < media.length; i++) {
      if (media[i].tagName === 'IMG') media[i].draggable = false;
      media[i].setAttribute('draggable', 'false');
    }
  }
  lockMediaElements();
  playView.addEventListener('click', (e) => {
    if (e.target.closest('button, #hud, #choicePanel, #clueDrawer, #clueBackdrop, #confirmModal, #endingOverlay, #cutsceneOverlay, #incomingCallOverlay, #flashlightOverlay')) return;
    advance();
  });
  dlgBackBtn.addEventListener('click', (e) => { e.stopPropagation(); e.preventDefault(); rewindLine(); });
  choiceBackBtn.addEventListener('click', (e) => { e.stopPropagation(); e.preventDefault(); rewindLine(); });
  dialogueEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); advance(); }
  });
  document.addEventListener('keydown', (e) => {
    if (!confirmModal.classList.contains('hidden')) return;
    if (e.key === 'Escape') { closeClue(); return; }
    if (callActive) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); answerIncomingCall(); }
      return;
    }
    if (view.screen !== 'play') return;
    if (document.body.classList.contains('died-on') || mode === 'dead') return;
    if (mode === 'choice' && view.scene && view.scene.choice) {
      const n = parseInt(e.key, 10);
      if (n >= 1 && n <= view.scene.choice.options.length) { e.preventDefault(); chooseOption(n - 1); }
      return;
    }
    if (mode === 'lines' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); advance(); }
  });

  $('hubBtn').addEventListener('click', (e) => { e.stopPropagation(); if (document.body.classList.contains('died-on')) return; showTitle(); });
  $('soundBtn').addEventListener('click', (e) => { e.stopPropagation(); toggleSound(); });
  $('titleSoundBtn').addEventListener('click', (e) => { e.stopPropagation(); toggleSound(); });
  $('clueBtn').addEventListener('click', (e) => { e.stopPropagation(); openClue(); });
  $('clueClose').addEventListener('click', (e) => { e.stopPropagation(); closeClue(); });
  clueBackdrop.addEventListener('click', (e) => { e.stopPropagation(); closeClue(); });

  primaryCta.addEventListener('click', (e) => {
    e.stopPropagation();
    ensureAudio();
    const act = primaryCta.dataset.action;
    if (act === 'new') startRoute('prologue', { restart: true });
    else if (act === 'continue') startRoute(primaryCta.dataset.route || 'seoul');
  });
  prologueBtn.addEventListener('click', (e) => { e.stopPropagation(); ensureAudio(); startRoute('prologue', { restart: true }); });

  routeCards.addEventListener('click', (e) => {
    const fin = e.target.closest('[data-finale]');
    if (fin) { e.stopPropagation(); ensureAudio(); startRoute('finale', { branch: fin.dataset.finale }); return; }
    const card = e.target.closest('button[data-route]');
    if (card) { e.stopPropagation(); ensureAudio(); startRoute(card.dataset.route); return; }
  });

  $('resetBtn').addEventListener('click', (e) => {
    e.stopPropagation();
    showConfirm('진행 초기화', '저장된 두 개의 밤, 단서, 해금된 결말이 모두 사라집니다. 처음부터 다시 시작할까요?', '초기화', () => {
      try { localStorage.removeItem(SAVE_KEY); } catch (err) {}
      save = defaultSave();
      renderTitle();
      toast('진행 상황을 초기화했습니다.');
    });
  });

  /* ------------------------------ 초기화 ------------------------------ */
  function preloadPortraits() {
    STORY.ALL_PORTRAITS.forEach((src) => { const im = new Image(); im.src = src; });
  }

  /* 피묻은 손자국 WebP를 페이지 초기화 때 미리 디코딩해 둔다(iOS Safari 흰 타일 번쩍임 방지) */
  function preloadExitHands() {
    exitHands.forEach((el) => {
      try { if (el.decode) el.decode().catch(() => {}); } catch (e) {}
    });
    const im = new Image();
    im.src = 'blood-handprint.webp?v=42';
    try { if (im.decode) im.decode().catch(() => {}); } catch (e) {}
  }

  function init() {
    updateSoundBtns();
    updateClueCount();
    renderTitle();
    preloadPortraits();
    preloadExitHands();
    /* 손전등 탐색 두 이미지(베이스·흔적)를 페이지 초기화 때 미리 디코드해 둔다 */
    try { if (fxBase.decode) fxBase.decode().catch(() => {}); } catch (e) {}
    try { if (fxTrace.decode) fxTrace.decode().catch(() => {}); } catch (e) {}
    lockMediaElements();
    try { titleVideo.play().catch(() => {}); } catch (e) {}
    // 아직 표시하지 않은 초상화가 있으면 미리 decoding
    Object.values(STORY.CHARS).forEach((c) => { if (c.img) { const im = new Image(); im.src = c.img; } });
  }
  init();

  /* 테스트/디버그용 최소 훅 */
  window.__ibangin = {
    get state() { return { screen: view.screen, route: view.routeKey, sceneIdx: view.sceneIdx, sceneId: view.scene && view.scene.id, mode, phase, videoActive, cutsceneActive, soundOn, lastSfx, qIdx, queueLen: queue.length, bg: stage.dataset.bg }; },
    get interlude() {
      const cs = (el) => parseFloat(getComputedStyle(el).opacity) || 0;
      return { active: interludeActive, token: interludeToken, startedAt: interludeStartedAt, endedAt: interludeEndedAt,
        durationMs: interludeEndedAt && interludeStartedAt ? Math.round(interludeEndedAt - interludeStartedAt) : 0,
        veilOn: interludeVeil.classList.contains('on'), veilOpacity: cs(interludeVeil),
        cardShow: sceneCard.classList.contains('show'), cardOpacity: cs(sceneCard), cardSkip: sceneCard.classList.contains('skip'),
        dialogueHidden: dialogueEl.classList.contains('hidden'), title: scTitle.textContent, place: scPlace.textContent };
    },
    playSfx: playChoiceSfx,
    get voicemail() { return { exists: !!voicemailEl, paused: voicemailEl ? voicemailEl.paused : true, t: voicemailEl ? voicemailEl.currentTime : 0, dur: voicemailEl && isFinite(voicemailEl.duration) ? voicemailEl.duration : 0, pending: !!voicemailTimer, bgmVol: bgmEl.volume }; },
    get hangup() { return { exists: !!hangupEl, paused: hangupEl ? hangupEl.paused : true, t: hangupEl ? hangupEl.currentTime : 0, dur: hangupEl && isFinite(hangupEl.duration) ? hangupEl.duration : 0, staticOn: !!staticChain, bgmVol: bgmEl.volume }; },
    get doorbell() { return { exists: !!doorbellEl, paused: doorbellEl ? doorbellEl.paused : true, ended: doorbellEl ? doorbellEl.ended : false, t: doorbellEl ? doorbellEl.currentTime : 0, dur: doorbellEl && isFinite(doorbellEl.duration) ? doorbellEl.duration : 0, ready: doorbellEl ? doorbellEl.readyState : 0, src: doorbellEl ? doorbellEl.currentSrc : '', holder: !!chimeMute, bgmVol: bgmEl.volume, lastSfx }; },
    get gulp() { return { exists: !!gulpEl, paused: gulpEl ? gulpEl.paused : true, ended: gulpEl ? gulpEl.ended : false, t: gulpEl ? gulpEl.currentTime : 0, dur: gulpEl && isFinite(gulpEl.duration) ? gulpEl.duration : 0, ready: gulpEl ? gulpEl.readyState : 0, src: gulpEl ? gulpEl.currentSrc : '', holder: !!gulpMute, bgmVol: bgmEl.volume, lastSfx }; },
    get radio() { return { exists: !!radioEl, paused: radioEl ? radioEl.paused : true, ended: radioEl ? radioEl.ended : false, t: radioEl ? radioEl.currentTime : 0, dur: radioEl && isFinite(radioEl.duration) ? radioEl.duration : 0, ready: radioEl ? radioEl.readyState : 0, src: radioEl ? radioEl.currentSrc : '', holder: !!radioMute, bgmVol: bgmEl.volume, lastSfx }; },
    get handprint() { return { exists: !!sfxHandprintEl, paused: sfxHandprintEl ? sfxHandprintEl.paused : true, ended: sfxHandprintEl ? sfxHandprintEl.ended : false, t: sfxHandprintEl ? sfxHandprintEl.currentTime : 0, dur: sfxHandprintEl && isFinite(sfxHandprintEl.duration) ? sfxHandprintEl.duration : 0, ready: sfxHandprintEl ? sfxHandprintEl.readyState : 0, src: sfxHandprintEl ? sfxHandprintEl.currentSrc : '', holder: !!handprintMute, bgmVol: bgmEl.volume, titleExitRunning: !!titleExitRunning }; },
    get bgm() { return { vol: bgmEl.volume, cur: bgmMuteCur, paused: bgmEl.paused, holders: bgmMuteHolders.size, labels: Array.from(bgmMuteHolders.values()).map((r) => r.label), raf: !!bgmMuteRaf, guard: !!bgmRestoreGuard }; },
    get ocean() {
      let rms = 0, peak = 0;
      if (oceanAmb && oceanAnalyser) {
        try {
          if (!oceanDbgBuf || oceanDbgBuf.length !== oceanAnalyser.fftSize) oceanDbgBuf = new Float32Array(oceanAnalyser.fftSize);
          oceanAnalyser.getFloatTimeDomainData(oceanDbgBuf);
          for (let i = 0; i < oceanDbgBuf.length; i++) { const v = oceanDbgBuf[i]; rms += v * v; const a = Math.abs(v); if (a > peak) peak = a; }
          rms = Math.sqrt(rms / oceanDbgBuf.length);
        } catch (e) { rms = 0; peak = 0; }
      }
      return { active: !!oceanAmb, sea: oceanShouldPlay(), goal: oceanGoal(), goalVal: oceanGoalVal,
        gain: oceanAmb ? Math.round(oceanAmb.master.gain.value * 1000) / 1000 : 0,
        rms: Math.round(rms * 10000) / 10000, peak: Math.round(peak * 1000) / 1000,
        vol: OCEAN_VOL, swellHz: OCEAN_SWELL_HZ, nodes: oceanAmb ? oceanAmb.nodes.length : 0 };
    },
    get video() {
      return { active: videoActive, held: videoHeldLastFrame, paused: sceneVideo.paused, ended: sceneVideo.ended,
        loop: sceneVideo.loop, muted: sceneVideo.muted, t: Math.round((sceneVideo.currentTime || 0) * 100) / 100,
        dur: isFinite(sceneVideo.duration) ? Math.round(sceneVideo.duration * 100) / 100 : 0,
        hidden: videoWrap.classList.contains('hidden'), fading: videoWrap.classList.contains('fading'),
        src: sceneVideo.getAttribute('src') || '' };
    },
    get save() { return save; },
    get call() { return { active: callActive, busy: callBusy, progress: icDragP, max: icDragMax, visible: !icOverlay.classList.contains('hidden'), answering: icOverlay.classList.contains('answering'), ringTimer: !!callRingTimer, ringHold: !!callRingHold, timers: callAnswerTimers.length }; },
    answerCall: answerIncomingCall,
    get flashlight() { return { active: fxActive, traceSeen: fxTraceSeen, visible: !fxOverlay.classList.contains('hidden'), opacity: parseFloat(getComputedStyle(fxTrace).opacity) || 0, ready: fxOverlay.classList.contains('ready'), hintOff: fxOverlay.classList.contains('hint-off'), x: fxPos.x, y: fxPos.y, targetX: FX_TARGET_X, targetY: FX_TARGET_Y, hitR: FX_HIT_R, targetClient: fxTargetClientPoint(), cover: (function () { const m = fxCoverMap(); return { rw: m.rw, rh: m.rh, ox: m.ox, oy: m.oy }; })(), ambient: !!fxAmbient }; },
    get queue() { return { qIdx, len: queue.length, phase }; },
    get typing() { return { who: currentWho, pace: currentPace, baseMs: currentCharMs, active: typing, text: typeText, shown: dlgText.textContent.length, totalMs: typeStops.length ? typeStops[typeStops.length - 1] : 0 }; },
    charMs: charMsFor,
    paceOf: (line) => { const p = paceFor(line); return { pace: p, ms: pacedCharMs(charMsFor(line && line.who), p) }; }
  };
})();
