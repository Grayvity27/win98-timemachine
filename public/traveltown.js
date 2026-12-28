/* ===== 🌍 트래블타운 v12.5 — 🔧 건물 수리 복구권 + 🧩 바탕화면 아이콘 묶기 =====
   - v12.5: 🔧 찬스카드 「건물 수리!」(b10)가 순수 연출(꽝) → 실제 효과로! 뽑으면 「🔧 복구권」 ×1 획득 → 상대의 🚀 미사일 폭파·☄️ 메테오·🌀 대지진으로 내 도시가 파괴/레벨 하락될 때 🛡️ 배리어(patriot) → 🛡️ 황금 보호막(shield) 다음 순위로 자동 발동해 피해 무효·자동 복구(복구권 1회 소모 · 타일 복구 연출 🔧✨ · 로그/팝업/내 카드 상태 알약 「🔧 복구권 ×N」 · G.repairFx seq 동기화) · 카드 설명(desc)·획득 로그·발동 로그에 실제 효과 표시 · 기존 50장 카드 동작 100% 유지 · ?v=125 · TravelTown.version 12.5 · update note v12.5(105)
   - v12.4: 사용자 아이폰 실기기 피드백("열받으면 뜨거워지고 느려 · 주사위 애니메이션도 그렇고" / "세계여행 비행기 안착할 땐 스르르 안보였다가 사뿐히 내려앉는 느낌") 반영
     ① 발열·버벅임 최적화: backdrop-filter blur 15곳 제거(보드 중앙 배너·메시지·주사위 합계·손 버튼·소유 타일 헤더·컷인 비네트·스킵 버튼·타이틀 소리 배지·열린 방/닉네임 카드) · 무한 box-shadow/filter/left 애니메이션을 GPU 합성(transform·opacity) 또는 정적 글로우로 전환(LV3·독점 글로우, 피버 보드, 굴리기 버튼 펄스·광택, 손 버튼 라벨 글로우, ×3 배지, 필살기 MAX/버튼, 시작 버튼 광택) · will-change 상주 정리(토큰·금액·건물·손 스프라이트) + 주사위 레이어 승격은 굴림 중에만(.tt-dice-stage.rolling) · SpriteAnim 60fps 캔버스 재도색을 "보이는 캔버스 + 프레임/크로스페이드 알파가 실제로 바뀐 순간"으로 게이트(발열 주범) · 컷인 영상 닫힐 때 pause + src 해제(디코더 반환) · EmotionAnim·SpriteAnim 탭 숨김 시 정지
     ② 세계여행 착륙: 비행 마지막 16%(2.6s 중 ~2.18s→2.6s)에서 wt-jet-fly·비행운·아바타 알약·그림자가 스르르 페이드아웃 → 200ms 숨 고르기 → wt-jet-land 가 목표 칸 위쪽에서 서서히 나타나 cubic-bezier(.22,1,.36,1)로 사뿐히 감속 착륙(1.3s, 스쿼시·섬광·흙먼지·불꽃·카메라 셰이크 제거) + 부드러운 원형 착륙 그림자 + 가벼운 잔파문 링 2겹 + 작은 반짝임 6 + 부드러운 착륙음 wtLand(쾅 저역 제거) · FLIGHT_LAND_MS 520→1000 · v10.8 world-travel-cutin.mp4 컷신·v11.4 10초 타임리미트 모달 100% 유지 · ?v=124 · TravelTown.version 12.4 · update note v12.4(104)
   - v12.3: ✈️ 사용자가 만든 VIP 전용기 3단 아트(흰 배경 플러드필 투명 누끼 RGBA WebP · traveltown/fx/wt-jet-{front,fly,land}.webp?v=123) 통합 — ① 도시 선택 모달(세계여행! timedSec · v11.4 10초 타이머 컷신/모달 100% 유지) 헤더에 전용기(wt-jet-front) 부유 배너 · ② 활공 비행기를 wt-jet-fly 아트로 교체(진행 방향 좌/우에 따라 좌우 반전 · 154°/26° 기수 정렬 회전 · 황금-보라 속도선 · 지면 그림자) · ③ 착륙 임팩트 전면 업그레이드: wt-jet-land 아트가 목적지 타일에 쾅! 강하 스쿼시 · 금/보라 이중 충격파 링 3겹 · 황금 불꽃 파티클 18개 · 흙먼지 퍼프 12개 · 타일 섬광 · 보드 카메라 셰이크(tt-wt-quake) · WebAudio 착륙음 SFX("wtLand": 하강 whoosh→쾅 thud→금속 울림→반짝, window.__win98Muted 존중) · G.flight seq 로 로컬·원격 동기화 · window.__ttFast 면 스킵 · ?v=123 · TravelTown.version 12.3 · update note v12.3(103)
   - v12.2: 🛡️ 패트리어트!(h5)를 🛡️ 배리어! 로 리네임 — 상대 🚀 미사일 폭파·☄️ 메테오를 황금 돔 배리어로 막아낼 때 사용자 영상 barrier-cutin.mp4(640×360 · 24fps · 10.0초 · H.264 faststart CRF26 · 원본 AAC 48kHz 스테레오 그대로 copy · 1.45MB) 시네마틱 컷인 재생(#ttBarrierCutin · #ttMeteorCutin 과 동일한 rgba(6, 4, 14, .84→.97)+blur(6px) 어두운 배경 · 어두운 캡션 박스 · BGM duck(0.12)→복귀 · 화면 탭/건너뛰기 ▶ · G.barrierCutin seq 로 전원 동기화 · 컷인 종료·스킵 후에만 요격 폭발 연출·초토화/처리 진행) · 미사일·메테오 요격 시 제목 「🛡️ 배리어! ○○」·부제 「○○의 황금 돔이 공격을 산산조각 냈다!」 · 배치/요격 로그·팝업·상태 알약 전부 '배리어' · ?v=122 · TravelTown.version 12.2 · update note v12.2(102)
   - v12.1: 🪟 닉네임 라벨 옆 동그란 아바타(.tt-np-av)에 비치던 네모 틀/배경 경계/이중 테두리 제거 — 원인은 160×160 RGB 카드 아트(chars/*.png)를 26px 원형으로 크롭해 오른쪽 파란-분홍 테두리 띠와 네모 배경이 원 안에 비치던 것 · 3D 초상화(portraits/*_joy.webp)에서 흰 배경을 투명 누끼로 따낸 전용 아바타 6장(traveltown/avatars/{jihu,hana,daniel,luna,ren,haru}.webp · 128×128 RGBA · 각 5.6~7.4KB)을 새로 만들어 nickPanelHtml·syncNickAvatar가 이걸 쓰도록 교체(로비·랜딩 공통) · .tt-np-av는 단일 테두리 + 은은한 원형 그라데이션 배경(로비 황동 #b0864a·크림, 랜딩 골드 #ffb81c·하늘빛)만 남기고 바깥 1px 크림 링(box-shadow) 제거 → 이중 테두리 0 · object-fit cover·object-position 50% 50% · 선택 시 팝 애니메이션(.tt-np-av.pop) 유지 · v12.0 타이틀 화면·로고·버튼·오디오·Bgm.setLandingHold 100% 그대로 · ?v=121 · TravelTown.version 12.1 · update note v12.1(101)
   - v12.0: 🎬 입장(타이틀/랜딩) 화면을 사용자가 최종 선택한 6인 완전체 · 보드판 1개 고정 라이브 영상(8초 · title-live-v120.mp4 720×1280 · 24fps · H.264 yuv420p CRF25 faststart 1.62MB · 원본 AAC 48k 스테레오 스트림 그대로 copy · 워터마크 0 · poster=title-live-v120-poster.webp)으로 교체 · 상단 맑은 노을 하늘 공간에 공식 트래블타운 로고(로비 히어로 배너에서 깔끔하게 누끼·2배 업스케일한 투명 PNG/WebP `traveltown/img/tt-logo-v120.webp` · 은은한 드롭섀도 · 6인 얼굴·유람선·열기구·에펠탑 가림 0) · 영상에 그려진 버튼이 없는 새 영상에 맞춰 투명 히트박스 → 실제 럭셔리 입체 버튼 3개(#ttCreateBtn 방 만들기 황금 앰버+브론즈 테두리 · #ttQuickBtn 빠른 입장 코랄·오렌지 골드+브론즈 · #ttSoloBtn 🤖 혼자서 AI와 바로 하기 에메랄드 크리스털+골드)를 하단 목재 테이블 앞쪽 영역에 반투명 웜톤 페이드 위로 콤팩트 배치(터치 높이 46px · 겹침 0) · v11.9의 비디오 스테이지·자동재생/음소거 폴백·Bgm.setLandingHold·소리 배지·화면 전환/닫기 시 영상 정지·BGM 전환 로직 100% 유지 · ?v=120 · TravelTown.version 12.0 · update note v12.0(100)
   - v11.9: 🎬 입장(타이틀/랜딩) 화면을 사용자가 직접 만든 10초 라이브 애니메이션 영상(주사위·황금 카드·비행기·4인 캐릭터 · title-live-v119.mp4 720×1280 · H.264 yuv420p faststart 1.76MB · 원본 AAC 48k 스트림 그대로 · poster=title-live-v119-poster.webp)으로 교체 · 영상에 그려진 방 만들기/빠른 입장/혼자서 AI와 버튼 위에 픽셀 실측 비율(720×1280 → %)로 정확히 맞춘 투명 클릭 히트박스 3개(중복 버튼 0 · hover/active 피드백) · 우상단 🔊 소리 배지 + 영상 빈 곳 한 번 탭 → 즉시 원본 소리(muted=false) · 데스크톱·언락 상태에선 처음부터 원본 소리 재생, iOS Safari 자동재생 정책에 막히면 음소거로 안전 폴백 + 「🔇 소리 켜기」 배지 · 원본 소리 재생 동안 기존 BGM 완전 정지(Bgm.setLandingHold 신설 · 워프 splashHold 와 독립) · 로비/게임 진입·최소화·창 닫기 즉시 영상 pause + hold 해제 → 워프 인트로·게임 BGM 흐름 그대로 · 열려 있는 방·4자리 코드 입장·닉네임 패널은 영상 아래 스크롤 영역에 그대로 · prefers-reduced-motion 포스터 정지 · ?v=119 · TravelTown.version 11.9 · update note v11.9(99)
   - v11.8: 🛎️ 로비 전체(4인 슬롯 카드 · 캐릭터 선택 헤더 & 6인 카드 · 닉네임 패널 · 방 설정 주변)를 빈티지 황동·양피지·가죽 럭셔리 시안에 맞춰 100% 순수 CSS로 통일 — 로비 배경을 하늘색 → 따뜻한 월넛 우드 선실 + 금빛 아우라 + 세로 판자 결로 교체(히어로 배너는 자르지 않고 아래쪽만 우드 톤으로 녹임 · 푸터는 세피아 톤) · 4인 슬롯: 양피지 크림(#fbf5e5→#eee0c1) + 엔틱 골드/브론즈 이중 테두리 + 네 모서리 황동 리벳 · 방장/선택 슬롯은 금빛 광택 테두리 + 사파이어 블루 네임태그(#1d68c4~#4aa8ff) + 진한 브론즈 👑 방장 배지 · 빈 자리 슬롯은 안쪽 점선 브론즈 프레임 + 입체 메탈릭 원형 ＋ 버튼 + 진갈색 빈 자리/친구 초대 · 캐릭터 선택 헤더를 다크 월넛 바 + 사파이어·황동 리본 배지 + 크림 안내 문구 + 사파이어·골드 랜덤/상세 버튼으로 · 6인 카드: 양피지 + 브론즈 이중 테두리 + 모서리 황동 리벳, 선택(.sel)은 황금 글로우 테두리(#e2aa32) + 에메랄드 체크(#4bbf55→#2b8a3e) · 닉네임 패널: 로비 한정 양피지+황동 카드 + 진한 브라운 가죽 입력창(안쪽 스티치 점선 · 밝은 크림 글씨 · caret-color 밝게 · 밝은 베이지 placeholder) + 앰버 골드 랜덤 자동 변경 + 앞 3버튼 아이보리 양피지 + 랜덤(섞어) 사파이어 크리스털·골드 테두리(랜딩 패널은 기존 유지) · 방 설정 배지(.tt-set-badge) 옆에 작은 황동 톱니바퀴 SVG 장식 2개 추가(천천히 회전 · reduced-motion 정지) · 세로 간격 쫀쫀하게 당겨 네 구간이 한 덩어리 보드처럼 이어짐(390×844 스크롤 0 유지) · HTML 구조·이벤트·로직 100% 보존 · ?v=118 · TravelTown.version 11.8 · update note v11.8(98)
   - v11.7: 🛎️ 로비 `방 설정` 패널을 빈티지 황동·양피지 럭셔리 리디자인 — 목표 시안의 가운데 여행 파노라마(트렁크·지구본·에펠탑·자유의 여신상·피사·콜로세움·타지마할·빅벤·피라미드·열기구·여객기·지도·쌍안경·나침반)만 정밀 크롭해 페더 알파 WebP(`traveltown/img/lobby-room-settings-art.webp` · 900×536 · 106KB)로 에셋화(좌우 라벨·버튼·Gemini 워터마크 0) · 카드 외곽을 따뜻한 양피지 크림 그라데이션(`#fbf5e5`→`#ead9ba`) + 엔틱 골드/브론즈 이중 테두리 + 코너 장식·리벳 + `방 설정` 진한 브라운-골드 메탈 배지로 교체 · 오른쪽 세그먼트를 청동 알약 트랙 안에 비선택 아이보리-베이지 메탈릭 · 선택 `.on` 빛나는 사파이어 블루 크리스털 그라데이션+하늘색 글로우로 리디자인(버튼·토글·로직 100% 그대로) · ?v=117 · TravelTown.version 11.7 · update note v11.7(97)
   - v11.6: 🪪 6인 캐릭터 나이·직업 프로필 추가 — CHARS 6인에 ageJob 필드(지후 46세 · 무직 · 하나 32세 · 중소기업 직장인 · 다니엘 27세 · 대기업 직장인 · 루나 24세 · 무명 아이돌 · 렌 35세 · 아르바이트 · 하루 300세 · 영물) 추가 · 캐릭터 상세 보기 모달 각 행의 이름 줄 아래 작은 회색 메타 줄(.tt-cd-meta)로 표시(390px 모바일에서 6인 모두 겹침·잘림·스크롤 없이 한눈에) · 로비 캐릭터 선택 카드는 그대로(슬림 유지) · ?v=116 · TravelTown.version 11.6 · update note v11.6(96)
   - v11.5: 🎙️ 다니엘(daniel) 보이스 16종 전면 리뉴얼 — K-직장인 번아웃 워커홀릭 나르시스트 톤(ko-kr-storyteller-1)으로 16줄(excited·joy·sad·despair 각 01~03 + levelup·welcome_01·select_01·ult_01) 전체 교체 · welcome_01 7.18s 실측 반영 WELCOME_MS.daniel 4110→7180(통행료 환영 인사 뒤 리액션 보이스 겹침 0) · WELCOME_TEXT·SELECT_TEXT 다니엘 새 대사 반영 · 다니엘 보이스 URL만 ?v=115 캐시 버스팅(다른 캐릭터 ?v=103 유지) · 📖 6인 캐릭터 role·desc 리뉴얼(jihu 쉬었음 청년 · hana 직장인 · daniel 워커홀릭 · luna 무명 아이돌 · ren 동네 바보 · haru 영물 — 캐릭터 상세 보기·로비 카드) · ?v=115 · TravelTown.version 11.5 · update note v11.5(95)
   - v11.4: ⏱ 세계여행 도시 선택 10초 타임리미트 — `✈️ 세계여행! 날아갈 도시를 고르세요 (즉시 이동)` 모달(pickCity purpose "travel" · title "세계여행!" · timedSec 10)에만 10초 카운트다운 배지(⏱ 10초→0) + 가로 진행 바 추가(3초 이하 빨간 펄스 강조) · 5초~1초 매 초 째깍 SFX.play("tick") (WebAudio 신규 효과음 · 3초 이하 높은 피치 urgent · window.__win98Muted 존중 · SFX.log 기록) · 0초 만료 시 취소가 아니라 표시된 도시 목록에서 무작위 1곳을 골라 즉시 비행 출발(안내 토스트 「⏱ 시간 초과! 랜덤으로 ○○에 출발!」 · 기존 pickCity 액션 그대로 guiAction → 멀티 동기화 안전) · 사용자가 도시 선택·취소 클릭/모달 닫힘/화면 전환/창 닫기 때 clearInterval 로 타이머·오디오 정리 · 세계여행 타일 칸에만 적용(다른 pickCity·찬스 카드·전세 비행은 그대로) · ?v=114 · TravelTown.version 11.4 · update note v11.4(94)
   - v11.3: ☄️ 메테오! 컷인 자막 정리 — #ttMeteorCutin 오버레이 배경을 더 짙은 반투명 검정(rgba(6, 4, 14, .84)→.97) + blur(6px)로 강화하고, 캡션(「☄️ 메테오! ○○」·「○○의 메테오 · 최대 3칸 초토화!」)을 어두운 캡션 박스 안에 올려 뒤쪽 보드 중앙 문구가 비치지 않게 정리 · ?v=113 · update note v11.3(93)
   - v11.2: ⚖️ 일반 이동으로 남의 도시(LV0~LV3)에 도착했을 때 뜨던 「⚡ 강제 인수 기회!」 팝업(가치 1.5배 인수 제안) OFF — 이제 일반 도착 시에는 통행료만 지불(플레이어·AI 봇 동일) · 찬스 카드「강제 인수권」·다니엘 필살기「적대적 인수」는 그대로 유지 · 😇 천사의 후원(h1)은 선택 팝업 없이 본인 제외 현재 꼴찌(총자산 기준)에게 자동 +30,000G 선물 · ☄️ 메테오!(a6 · 하늘에서 거대 유성이 떨어져 선택 도시 + 양옆 인접 도시 최대 3칸 초토화, LV3 호텔도 한 방에 미보유 LV0 · 보호막 방어 · 발동 시 meteor-cutin.mp4 640×360 10초 오디오 포함 시네마틱 컷인 + BGM duck → 복귀 + 지진급 셰이크 + 거대 폭발 구름/전화면 섬광) · 🛡️ 패트리어트!(h5 · 상대 미사일·메테오 우선 자동 요격, patriot 1 소모 · 보호막 미소모 · 역방향 요격 궤적 + 공중 교차 폭발) · 🔒 비밀 개인 버프(패트리어트·보호막·통행료면제·숫자지정·건설50%·세금면제)는 본인 화면 카드에만 표시(다른 플레이어 카드 완전 비노출 · 중앙 문구/비밀 카드 🤫 가림) · ?v=113 · update note v11.2(92)
   - v11.1: 🌀 출발 스플래시(게임 시작 직후 트래블타운/세계여행 출발!/N명 출발!) 배경을 사용자가 만든 워프 터널 동영상(warp-intro-v111.mp4 · 540×960 · 10초 · H.264 faststart 2.05MB · 원본 AAC 48k stereo 그대로 · 우하단 Gemini 별표 워터마크만 크롭)으로 교체 — 영상 자체 오디오 재생(게임 시작 클릭 제스처 안에서 play() · window.__win98Muted면 muted · 소리 포함 재생 거부 시 음소거 재생+탭으로 즉시 사운드 해제 · 영상 실패 시 기존 캔버스 워프 폴백) · 스플래시 동안 BGM 완전 정지(Bgm.setSplashHold → 일시정지) · 보드 진입(자동 9.8초 또는 3.5초 이후 탭/건너뛰기) 순간 영상 정지 + ingame BGM 처음부터 재생 · 첫 턴 시작은 워프 종료 콜백(Warp.whenDone) · ?v=111 · update note v11.1(91)
   - v11.0: 🖼 세계여행 타일 금테 1:1 정확 정합 — travel.webp 실측 금테(30프레임 중앙값 124×119px · 캔버스 144×119)를 출발·찬스·세금·휴양지·행운상자(금테 144×143~144 = 캔버스 전체)와 같은 타일폭×타일폭 정사각형으로 배치(절대 중앙 · width 116.13% = 144/124 · aspect-ratio 144/124 · object-fit fill 로 세로 4.3% 미세 보정) · v10.9 transform scale(1.20) 제거 · 날개는 좌우 2.7px만 타일 밖(overflow visible · z-index 6) · ?v=110 · update note v11.0(90)
   - v10.9: 🎯 머리 잘림 0 — 6인 24장 3D 원형 초상화를 0.86배로 줄여 흰 원 안에 여백 확보(HUD 동그란 아바타에서 머리·모자·헤드폰 절대 안 잘림 · 로비/순위표 공용 ?v=109) + 우승 모달 순위표 1~4위 아바타를 옛 2D 아이콘 → 3D 원형 초상화(portraits/{id}_joy.webp?v=109)로 통일 · 우승 포디움 스프라이트 상단 여백/overflow:visible 보강(6인 dance 전 프레임 머리 잘림 0px) · 🖼 세계여행 타일 금테를 나머지 5종과 1:1 크기로(그림 scale 1.20 · overflow visible · 양쪽 날개는 이웃 세금 타일/보드 가장자리 위로만) · ✈️ 지후 비행(전세 비행 필살기·지후의 모든 비행)에도 세계여행 비행기 컷인 재생(「✈️ 지후의 전세 비행 · ○○로 출발!」 · 필살기 컷인 종료 뒤 안전 재생 · 건너뛰기/자동 종료/동기화 그대로) · ?v=109 · update note v10.9(89)
   - v10.8: 🏆 특수 칸 6종 / 보드 10곳 전부 움직이는 럭셔리 황금 타일(출발·찬스·행운상자·세금·휴양지·세계여행 → 30프레임/3초 animated RGBA WebP · 중앙 금테 크롭 · 외곽 검은 배경 투명 · 144px 이내 204~318KB · 세계여행은 양쪽 날개 안 잘리게 144×119) + ✈️ 세계여행 시네마틱 컷인(비행 출발 0.36초 뒤 「✈️ ○○로 출발!」 자막 · 무음 H.264 world-travel-cutin.mp4 560×314 2.0초 faststart · 제트기 휙 효과음 · 탭/건너뛰기 스킵 · 포스터 폴백 · 착지 연출로 연결) · ?v=108 · update note v10.8(88)
   - v10.7: ✨ 출발·세계여행·찬스 칸을 럭셔리 타일 아트로 교체(tiles/{start,travel,chance}.webp · 외곽 배경 투명 RGBA WebP · 기존 이모지/글자 0 · object-fit contain 비율 유지 · 타일 보더/배경 제거로 이중 테두리 0) · 라운드 N/25 알약이 아랫줄 LV3 건물 돔 위로 6~10px 뜨도록 press-on 스택 하단 고정(.tt-lift) · ?v=107 · update note v10.7(87)
   - v10.6: 📐 세로 빈 틈 0 — 보유 땅 4열 리스트 높이를 줄 단위(2~9줄)로 먼저 배분하고 남는 세로 높이를 보드판이 100% 흡수(fitBoard: 가로 꽉 370×387 · 배너↔보드 3px · 보드↔작업표시줄 11px) · 로고 배너 슬림(98→64px · object-position 50% 68%) · 보유 땅 빈 줄은 옅은 유령 슬롯 · 짧은 화면(664/620)에서도 잘림 0 · ?v=106 · update note v10.6(86)
   - v10.5: 🎲 3D 주사위 착지 외곽 찌꺼기 0 — 면 크기 0.35px 밀착·라운딩 10px·첫 착지(60%) 순간 결과 면 하나만 남김(.settled, 나머지 5면 visibility hidden → iOS Safari preserve-3d·perspective 옆면 삐져나옴 제거) · ?v=105 · update note v10.5(85)
   - v10.4: 🎲 60fps 진짜 CSS 3D 정육면체 주사위(누끼 스프라이트 0 · 62×62×62 큐브 2개 · perspective 720px · preserve-3d · 6면 translateZ(31px) 정확 조립 · 1~6 카지노 정식 눈 배치[1=루비 레드 · 2~6=딥 사파이어 인셋] · 크림-진주 베벨 + 브러시드 골드 테두리 · 발사→공중 X·Y·Z 2~3바퀴→첫 착지(+14px, 60%)에서 결과 눈 정면 정지→2단 바운스 -9→+3→0 · 높이 연동 바닥 그림자 · 1.0s · prefers-reduced-motion 존중 · 더블! 황금 스파클) · ?v=104 · update note v10.4(84)
   - v10.3: ⚡ 3바퀴 필살기(출발지 3회 통과 → 게이지 0/3→MAX! · 자동 발동 NO · 내 차례·내 화면에서만 반짝이는 ⚡ 필살기! 수동 버튼 · 봇은 45% 확률) · 🎬 6인 시네마틱 RPG 컷인(640×268 크롭 무음 H.264 MP4 + 포스터 WebP · 금속 그라데이션 ULTIMATE 타이틀 · 3.0초 · 1.2초 뒤 건너뛰기) · 🌋 열 때 지진급 다축 화면 셰이크(.tt-quake.tt-ult-shake ±10px·±0.9deg·0.85s) + 📳 navigator.vibrate([90,35,160,40,220,50,120]) + 🔊 WebAudio 서브베이스 지진 굉음·에너지 폭발 · 🎙️ 6인 전용 필살기 보이스 ult_01.mp3 · 6인 전용 효과(지후 ✈️ 전세 비행 · 하나 🛍️ 황금 쇼핑 · 다니엘 💼 적대적 인수 · 루나 🌟 콘서트 앙코르 · 렌 🧭 보물 지도 · 하루 🐾 냥펀치) · ?v=103 · update note v10.3(83)
   - v10.2: 🎙️ 4인 보이스 풀체인지(각 15줄 × 60개 재생성 — 지후=거친 부산 사투리 ko-kr-storyteller-1 · 하나=앙증맞고 밝은 소녀 Aoede 피치업 · 다니엘=나르시스트 엘리트 직장인 ko-kr-podcaster-9 · 렌=맑은 꼬마 모험가 ko-kr-assistant-3 피치업) + 😤 6인 실망/절망 6대사(지후 "아 절단났네!"·"아 이 개...!" · 하나 "아 왜!! 뭔데!!" · 다니엘 "아 뭔데!" · 루나 "아 미친!" · 렌 "아 줴줴이야!" · 하루 "아 절단났다냥!" — sad_01·sad_02·despair_01 슬롯 배치 · 루나·하루는 sad/despair 6줄만 교체) · SELECT_TEXT·welcomeText·WELCOME_MS 새 대사에 맞춤 · 🎵 보이스 src ?v=102 캐시 버스팅 · ?v=102 · update note v10.2(82)
   - v10.1: 🎨 소유 땅 6인 색·글로우 1:1 통일 — 모든 소유 도시(LV0 토지 포함)의 테두리·이름 띠·가격 바·깃발·비비드 2단 글로우와 상단 4열 보유 땅 카드의 테두리·LV 배지를 말·프로필과 같은 단일 색 소스 TOKEN_COLOR(--oc)로 교체(다니엘 골드 #ffb300·렌 #00d26a는 진한 잉크 글씨로 대비 확보 · LV3 호텔·독점 ×3은 더 강한 펄스 글로우 그대로) · 📏 소매 긴 캐릭터(하나·다니엘·루나·렌) 손 버튼 폭 미세 조정 + 굴리기💫↔라운드 N/25 알약 사이 깔끔한 간격(≥4px, 실측 ~12px) · ?v=101 · update note v10.1(81)
   - v10.0: 🎲 캐릭터 카드 꾹 누르기(450ms 롱프레스) → 그 캐릭터 능력치 상세 팝업(맨 위 강조·5칸 게이지 · iOS 콜아웃/선택 차단 · 꾹 누른 뒤 click 무시로 중복 선택·인사 0) · 🎲 랜덤 캐릭터 선택 버튼(남의 캐릭터 제외·직전 캐릭터 제외 · select_01 즉시 재생) · 안내 문구 "꾹 누르면 능력치를 볼 수 있어요!" · 주사위 표시 중 손 버튼 페이드아웃 · 짧은 탭 선택+인사 v9.9 그대로 · ?v=100 · update note v10.0(80)
   - v9.9: 🔴 6인 6색 전용 실사 빨간 버튼(지후 파란 반장갑 · 하나 핑크 리본+히비스커스 꽃반지 · 다니엘 검은 정장 · 루나 라벤더 스팽글+보라 네일+자수정 반지 · 렌 올리브 그린 코트 · 하루 고양이 솜방망이 유지) — 손·메탈박스·빨간 돔 분리 누끼 15프레임 스트립(돔 눌림 20%+탄성 반동 · 780ms) · 🎙️ "환영합니다!" 6인 전원 보이스(welcome_01.mp3 · 하루 "환영합니다냥!") — 남의 땅 도착·통행료 발생 시 땅 주인 목소리 먼저 → 리액션 보이스 순차 재생 · 👋 로비 캐릭터 그리드 탭마다(고르기 전에도 · 이미 선택된 캐릭터도) 그 캐릭터 고유 인사 select_01.mp3 즉시 재생(6인 개별 대사 · v9.3 동일 음성·피치) · 🎲 새 럭셔리 왕실 주사위(금테·왕관/별 엠블럼·황금 글로우·바닥 반사 제거) 9프레임 시트 교체 · 🔤 트래블타운 전체 글꼴 Do Hyeon(도현 · OFL 자체 호스팅 woff2) 통일 · ?v=99 · update note v9.9(79)
   - v9.8: 🚀 대박 꿀잼 확장 팩 — 💎 LV3 호텔 숨쉬는 컬러 글로우 + 같은 색 그룹 독점 ×3 통행료·강렬한 글로우·×3 반짝 배지 · 🚀 미사일 폭파(포물선 비행·폭발 파티클·WebAudio 폭발음·빈 땅 초기화) · ⚡ 강제 인수권(도착 시 또는 카드 · 가치 1.5배) · 🌀 대지진(상/하/좌/우 한 줄 건물 1단계↓ · 화면 셰이크 · 보호막 방어) · 🎭 1등 소매치기(1등 현금 15% / 본인 1등이면 2등 10% 또는 +20,000G) · 🎯 주사위 숫자 지정권(다음 턴 1~6 눈·합계 2~12 지정 · 🎯 알약) · 🎪 피버 라운드(10·20라운드 전 세계 통행료 ×2 · 황금 네온 보드 · 🎪 피버 ×2 알약) · 😇 천사의 후원 · 🛡️ 황금 보호막 · 🏗️ 무료 증축 쿠폰 · 🤝 우정 동맹(2턴 서로 통행료 0원) · 🏦 담보 대출(가치 70% · 🔒 담보 · 🏦 빚 알약 5턴 · 110% 조기 상환 · 만기 은행 압류 · 긴급 담보 대출 구제 팝업) · ✈️ 세계여행 입체 여객기·뱅킹·하얀 이중 비행운·구름 통과·착륙 흔들림+타이어 연기 업그레이드 · ?v=98 · update note v9.8(78)
   - v9.7: 🔴 실사 빨간 아케이드 버튼 3종(남자 지후·다니엘·렌 / 여자 하나·루나 / 고양이 하루) 누끼 스프라이트 · 내 차례에만 보드 중앙 블러 배경 위 버튼+굴리기💫 · 딸깍! ✨ 팝업+실제 클릭음 · 주사위 평소 숨김→뿅 등장→굴림→1.5초 유지→스르르 사라짐 · 상단 프로필 카드 실시간 순위 뱃지(1등👑·2등·3등·꼴찌) · 버프/디버프 미니 알약 · 보유 땅 터치 스크롤 유지·하단 페이드 힌트 · ?v=97 · update note v9.7(77)
   - v9.6: 🌟 6인 전원 100% 3D 전신 움직이는 캐릭터 완전체 — 하나(hana) 고유 GIF 6종(idle·chill·happy·sad·dance·despair · 보라 네온 무대·BD 제거) + 렌(ren) 고유 GIF 6종(idle·chill·dance·sad·despair1·despair) 누끼 스프라이트(15프레임 4×4 240px WebP ?v=96) · 로비 좌석·캐릭터 선택·상세도 하나·렌까지 3D 전신 스프라이트 캔버스(LOBBY_PORTRAIT_CHARS 해제) · 반응 매핑 6인 전원(idle=기본 · chill=통행료 수령 · dance=기쁨·우승 · sad=분노·슬픔·지불자 · despair1=멘붕 · despair=엎드려 절망) · 💬 반응 ±금액 뱃지를 캐릭터 팝아웃 아래쪽(이름·돈 행 위 경계)으로 내려 3D 전신 모션이 머리부터 발끝까지 가림 없이 선명 · ?v=96 · update note v9.6(76)
   - v9.5: 🏠 건물 입구 방향·위치 100% 통일 — lv1.webp 파일 자체를 좌우 미러(문 왼쪽 아래 = LV2·LV3와 같은 남서향 정면 · ?v=95) · 좌·우 열 건물도 지도 안쪽 오프셋/런던·홍콩 특례를 걷어내고 24개 도시 전부 타일 가로 정중앙(50%) · 도시 이름 띠 바로 위에 통일 · 좌·우 열은 바로 위 타일 가격 바·이름 띠를 가리지 않도록 건물을 타일 위쪽 빈 공간에 맞춰 contain 스케일(LV1 3.9 / LV2 4.4 / LV3 4.7cqw)
   - v9.4: 🌸 로비 하나(hana)도 3D 원형 초상화(portraits/hana_joy.webp)로 통일 → 로비 6인 100% 3D · 💬 반응 뱃지 ±금액을 카드 정중앙 기준으로 정렬·콤팩트 폭으로 다듬어 6자리 금액(-100,000G/+24,000G)까지 끝 G 잘림 0 · 🏙 24개 도시 타일 전체: 도시 이름 띠를 가격 바 바로 위(아래쪽)로 이동 · 소유 테두리·이름보다 3D 건물을 앞/위(z-index 34 > 14, 타일 배경보다 위)로 솎아 건물이 맘껏 우뚝 · 가격 바 z38 최상위 · ?v=94 · update note v9.4(74)
   - v9.3: 🎙️ 6인 전원 개별 전용 한국어 보이스 78줄(voice/{hana·ren·luna·daniel·jihu·haru}/{13줄}.mp3 · 하나=ko-kr-podcaster-4 기존 유지 · 렌=ko-kr-podcaster-9 기존 유지 · 루나=ko-kr-assistant-3 밝은 아이돌 톤 · 다니엘=ko-kr-storyteller-1 중후한 사업가 · 지후=ko-kr-assistant-5 소년 피치 · 하루=ko-kr-storyteller-9 고양이 피치 + '~냥!'/'야옹~' 말투) · CharacterVoicePlayer가 charId 기준 재생 · 🏠 실제 3D 아이소메트릭 건물 3종(LV1 빨간 지붕 별장 · LV2 파란 지붕 3층 빌딩 · LV3 돔 대저택 호텔 · 256px 투명 WebP ?v=93 · object-fit contain · 접지 그림자 · 가격 바 z-index 30 분리) · 상단 프로필 카드 반응 팝아웃 둥실둥실 제거(제자리 고정 · 스프라이트 프레임 모션만) · ±금액 뱃지 중복 제거(반응 중 MoneyRoller 미니 뱃지 숨김) · 하단 클립보드 버튼 제거 + 슬림 1줄 바(라운드·상태 문구, 내 차례일 때만 주사위 버튼 선명) + 보드판·HUD·보유 땅 리스트 최대 확대 · 로비 좌석·캐릭터 선택·상세의 렌(ren) 기본 초상화를 3D portraits/ren_joy.webp?v=93로 교체 · ?v=93 · update note v9.3(73)
   - v9.2: 😊 6인 전원(지후·렌·루나·하나·다니엘·하루) 3D 희·노·애·락 원형 얼굴 초상화 — 1536×2048 시트에서 검은 링 자동 원 검출(24개 중심·내부 반지름) → 원 안쪽만 안티에일리어싱 투명 클립 192px RGBA WebP 24장(portraits/{char}_{joy|anger|sad|fun}.webp · 총 207KB) · 상단 HUD 프로필 카드 왼쪽 동그란 아바타 6인 전원 통일(평소 joy / joy*·통행료 수령·우승·대박·레벨업 fun / anger·shock anger / despair*·sad·통행료 지불·파산·세금 sad → 4.5초·리액션 종료 후 joy 복귀) · 반응 중에도 원형 감정 얼굴 그대로 보이고 무테두리 3D 전신 팝아웃(SpriteAnim)은 비켜 동시 노출 · 로비/선택·좌석·상세 전신 모션 유지 · (#15459) 상단 HUD 프로필 카드 위·아래 2단 분리(윗줄 = 원형 얼굴+이름, 아랫줄 = 노란 글씨+빨간 외곽선 다크 와인 돈 행 · 촤를르르륵 롤링 중 + 초록/− 빨강 → 완료 후 노랑 복귀 · 반응 팝아웃·감정 뱃지는 윗줄 기준이라 돈 행을 절대 안 가림) · 하단 '여행 일지' 로그창 기본 화면에서 제거(아낀 세로 공간을 보드판·4열 보유 땅 리스트에 배분 · 중앙 상태 칩·라운드·주사위 버튼 유지) · (#15473) 말 토큰을 타일 경계가 아니라 타일 정중앙 줄에서 보드 안쪽으로 일직선 정렬(좌·우 열 가로 나란히 1→2→3→4 · 상·하 행 세로 줄 · 모서리 대각선 · 인접 타일 경계 침범 0 · 첫 말 연결 점) · (#15485) 도시 교환·선택 팝업 카드에 주인 · LV · 현재 가치 · 통행료 표시 · ?v=92 · update note v9.2(72)
   - v9.1: 💼 다니엘(daniel) 고유 GIF 7종 3D 리뉴얼 — 초고화질 3D 무테두리 투명 누끼 7모션(15프레임 4×4 240px WebP: idle·chill·dance·walk·sad·despair1·despair, 지후·루나·하루와 동일 체제) · 연회색 배경은 rembg isnet-general-use 누끼+색상 알파(노란 !!·화남 마크·눈물·푸른 우울선·보라 스파클) · 어두운 그라데이션 절망(despair)은 isnet-anime 몸통·가방 + 행별 배경 기준 우울선 반투명 알파 · 보라 네온 BAD 댄스는 isnet-general-use∩isnet-anime+opening으로 캐릭터만 + 정지 가방 합성 · 오른쪽 아래 Gemini 별표 워터마크 인페인트 제거 · 다니엘 반응 매핑 7모션 풀 확장(통행료 수령=chill·기쁨/우승=dance·놀람/팝=walk·분노/슬픔/지불자=sad·despair1=despair1·despair2/3=despair) · 보유 땅 칩 레벨 표기 L0~L3 → LV0~LV3 · ?v=91 · update note v9.1(71)
   - v9.0: ✨ 지후(jihu) 고유 GIF 7종 3D 리뉴얼 — 초고화질 3D 무테두리 투명 누끼 7모션(15프레임 4×4 240px WebP: idle·chill·dance·walk·sad·despair1·despair, 루나·하루와 동일 체제) · 보라 네온 무대 BAD 댄스는 양쪽 흰 여백 크롭 후 isnet-general-use∩isnet-anime + opening으로 네온 제거 · 화남 마크(redness)·눈물·파동선·우울선(blueness)·보라 연기(purpleness)·노란 !!·번개(yellow) 색상 알파 · 지후 반응 매핑을 7모션 풀 확장(통행료 수령=chill·기쁨/우승=dance·놀람/팝=walk·분노/슬픔/지불자=sad·despair1=despair1·despair2/3=despair) · ?v=90 · update note v9.0(70)
   - v8.9: 🏙 상단 4개 프로필 카드 바로 아래 4열 보유 땅 미니 리스트(탭 전환 없이 4명의 땅을 한눈에·열마다 세로 스크롤 max-height 58px·주인 색 왼쪽 바+짧은 도시명+L0~L3+3K/4.5K/16K 통행료·구매/레벨업 금빛 flash) · 💰 HUD 보유 금액 롤링 강화(0.95~1.25s · 40ms 스텝 "촤를르르륵" · 원래 크기 그대로 scale≤1.03 · 선명한 초록/빨강 색상 + 슬림 ±금액 미니 뱃지 + 카드 테두리 플래시 링 · moneyTick 9틱+띠링!/7틱+툭 롤링 싱크·볼륨 튜닝) · 👤 HUD 프로필 카드 5인 무테두리 스프라이트 상시 표시(반응 후 얼굴 고정 버그 수정) · ?v=89 · update note v8.9(69)
   - v8.8: 🐱 하루(haru) 고유 GIF 7종 투명 누끼 모션(15프레임 4×4 240px WebP: idle·chill·dance·walk·sad·despair1·despair → SpriteAnim 5인 체제 완성!) · 흰 털 고양이 보호: isnet-general-use 마스크 + 밝기 기반 흰 털 구제(rescue) + 화남 마크(redness)/우울선·안개(blueness) 색상 알파 · 댄스는 isnet-anime∩general 마스크+모폴로지 opening으로 네온 D·빔 제거 · ?v=88 · update note v8.8(68)
   - v8.7: 💜 루나(luna) 고유 GIF 6종 투명 누끼 모션(15프레임 4×4 240px WebP: idle·chill·dance·sad·despair1·despair → SpriteAnim 4인 체제 완성!) · 댄스는 isnet-general-use 세그멘테이션 + 네온 'D' 루프/빔 정리로 캐릭터만 누끼 · 💰 HUD 보유 금액 롤링 카운터(MoneyRoller: 0.55~0.95s easeOutCubic 카운트업/다운 + ±금액 플로팅 뱃지 + 상승 틱-띠링/하강 톡톡툭 moneyTick SFX) · 레벨업 건너뛰기 버튼을 상태 바 위 전용 위치로 옮겨 턴 문구와 겹침 해결 · ?v=87 · update note v8.7(67)
   - v8.6: ✨ 하나·다니엘 투명 누끼 모션(하나 5종·다니엘 6종 → SpriteAnim 공용 14시트) · #14980 리액션을 보드 위가 아니라 상단 HUD 프로필 카드에서 인플레이스 팝아웃(중앙 어두운 오버레이 제거·보드 100% 밝게, ±금액·감정 뱃지 동시 반응) · LV0 토지 통행료 15% 버그 수정(TOLL_PCT [0.15,0.25,0.5,1.0]) · 소유 땅 2.6px 굵은 주인 색 테두리+틴트+주인 색 가격 바 · LV0 도시 랜드마크 보존+깃발 · LV1~3 큰 입체 건물+코너 엠블럼 · 프로필 아래 보유 땅 미니 표(도시·LV·통행료·레벨업 하이라이트) · 레벨업 빛기둥·마법진을 해당 도시 타일 위로 로컬라이즈 · 받침 자동 조사 · 게임 중 X 닫기 완전 정리 · ?v=86 · update note v8.6(66)
   - v8.5: 🕺 지후(jihu) 투명 누끼 16프레임 무테두리 풀 애니메이션(JihuAnim) — 사용자가 보낸 16프레임 GIF 3종(idle·chill·dance)의 체크무늬 배경을 외곽 플러드필 + 1px 안티에일리어싱 언매트로 깨끗이 제거하고 16프레임 바닥 앵커(발끝/의자 밑변) 정렬 → 4×4 240px 셀 WebP RGBA 시트(sprites/jihu-*.webp) · preload+decode 후 재생 · requestAnimationFrame 타이밍 + 프레임 경계 34% 짧은 알파 크로스페이드 · 무테두리(흰 사각 배경·카드 액자 제거, drop-shadow + 둥둥 바운스) · 리액션 분할/단독·미니 팝·HUD 칩·우승 포디움·로비 선택/좌석/상세 아바타 적용 · 통행료 받는 지후=chill(선글라스+포도주스 건배), 기쁨·독점·우승=dance, 기본=idle · 절망/슬픔·분노·놀람은 기존 emotions 유지 · ?v=85 · update note v8.5(65)
   - v8.3: ✨ 레벨업 연출을 황금 빛기둥·룬 마법진·LEVEL UP! 엠블럼으로 리뉴얼(LevelUpFx 캔버스 60fps) — 소환(다크 비네트+회전 룬 마법진) → 강림(하늘에서 꽂히는 주황-황금 빛기둥·4px 흔들림·이중 충격파·십자 반짝별) → 절정(황금 왕관·월계수 LEVEL UP! 엠블럼 펀치인·렌즈 플레어·광택 스윕) → 여운(빛기둥 소멸·별 흩어짐·보드 타일 건물 톡!) · LV0→LV1/LV1→LV2 배지·LV3 MAX! · WebAudio 강림/임팩트 사운드(levelupBeam) · 남녀 음성 유지 · reduced-motion 정지 구도
   - v8.2: 💃 실제 프레임 애니메이션(EmotionAnim) — BAD·기쁨 댄스(joy1→joy2→joy3→joy2 · 240ms/프레임 · 960ms 루프) + 바운스·±7° 힙 스웨이·스쿼시/스트레치 CSS 댄스 + ♪♫✦ 반짝 음표/별 파티클 · 절망(despair1 충격→despair2 주저앉음→despair3 바닥에 엎드림 · 잔떨림 + 세로 우울선·물방울) · 슬픔/분노(anger) 잔잔한 떨림 · 리액션 오버레이/팝/상단 HUD 칩/우승 포디움 전부 적용 · 기쁨 리액션 2.8s 유지 · 감정 프레임 54장 사전 로드/디코드로 흰 깜빡임 0 · prefers-reduced-motion 정지 프레임
   - v8.1: 🎬 입장 히어로를 AI 루프 영상(landing-hero-loop.mp4 · 822×636 · 4.375초 seamless 무음 루프 · poster=landing-hero.webp) 한 장으로 교체 — 풍차 회전·벚꽃 흔들림+꽃잎·별 반짝임·지후 주먹/하나 윙크/다니엘 카드/루나 고개·지구본 비행기까지 한 화면이 통째로 살아 움직임 · v7.9 오버레이(풍차 플레이트·SVG 바퀴·크롭 패치·별·꽃잎) 전부 제거 · muted inline autoplay · prefers-reduced-motion 이면 포스터 정지 화면 · 짧은 iPhone 화면 핏 유지
   - v8.0: ✈️ 세계여행 천천히 곡선 비행(2.6s 2차 베지어 아치 항로·점선 항로 드로잉·지면 그림자·기울기·고도 스케일·승객 아바타 알약·플레이어 색 꼬리) + 착륙 순간 흰 타이어 연기 2덩이·타일 120ms 바운스·실녹음 활주로 타이어 마찰음(plane-fly.mp3·plane-tire-land.mp3 CC0, 로컬·원격 동시 재생)
   - 34칸 세계 보드(출발 → 서울/부산/제주 … 런던) · 도시 24곳(7개 지역) · 찬스 40종(기본 12 + 추가 28)
   - 도시 성장 4단계: 토지 → 주택(+50%) → 빌딩(+100%) → 호텔(+200%) · 통행료 25/50/100%
   - 6명 캐릭터(지후·하나·다니엘·루나·렌·하루) 고유 능력치(행운·재력·투자·이동)
   - Supabase Realtime Broadcast + Presence 로 4인 실시간 동기화 (호스트 권위형 방 상태)
   - AI 봇으로 혼자서도 즉시 플레이 · WebAudio 아케이드 효과음 15종(소리 끔 존중)
   - v7.1: 말 이동 380ms/칸 포물선 홉 · 희·노 리액션 오버레이(통행료 분할/이벤트/파산) · 캐릭터 표정 54종(6명×9표정) · 남녀 한국어 음성 24종(CharacterVoicePlayer)
   - v7.2: 말 토큰·도시 랜드마크 이모지·HUD 감정 얼굴·건물 아이콘 확대 + 음성 24줄 상황·성별 정밀 매칭(독점 완성 joy_02 / 랜드마크 joy_03 / 토지 구매 joy_01 / 파산 despair_02 / 건물 피해 여성 sad_03 / 남의 땅 남성 sad_03)
   - v7.3: 🏠 공개 방 목록 대기실(Presence 채널 traveltown:__lobby__ · 공개/비공개 토글) · ⚡ 빠른 입장 · 건물 배지 SVG 교체로 가격 겹침 0 · 왕실 금빛 주사위 9프레임 롤링 애니메이션 + 1~6 눈금 SVG + CC0 실녹음 주사위 소리(throw/land-wood)
   - v7.4: 🗺️ 상단 랜드마크 배너(board-banner.webp) · 중앙 세계지도 일러스트 보드(board-center.webp) · 금빛 주사위/턴 배지/상태줄 프로스트 오버레이 · 주사위 굴리기 버튼 골드 글로우
   - v7.5: 🏰 컨셉 시트의 아기자기한 건물 일러스트 4단계(buildings/land·lv1·lv2·lv3.webp) · 보드 타일 성장 스프라이트+LV 배지 · 건물 업그레이드 팝업(현재→다음 그림·건설비·통행료) · 빛기둥+황금 날개+별 축하 '레벨 업!' 오버레이 + 남녀 한국어 음성(vo_f/m_levelup.mp3)
   - v7.6: ✨ 입장(랜딩) 화면 리뉴얼 — 히어로 일러스트(landing-hero.webp: 풍차·에펠탑·열기구·콜로세움·자유의 여신상·지후·하나·다니엘·루나) · 하단 여행 데스크 스트립(landing-footer.webp: PASSPORT·지도·나침반·에어메일·쌍안경) · 반짝 광택 CTA 버튼(방 만들기·빠른 입장·혼자서 AI와) · 프로스트 열려 있는 방 카드 · 4칸 방 코드 입력 · 아바타 닉네임 패널
   - v7.7: 🎵 직접 만든 Suno BGM 'Rubato Felt Piano'(bgm/theme.mp3?v=77, -18 LUFS 루프) · 상단바 🎵 1탭 끄기/켜기 + 볼륨 슬라이더 팝오버(tt_bgm_muted/tt_bgm_vol 저장, 음성·주사위·효과음과 완전 독립, 전역 소리 끔 존중) · 메뉴/버튼 '뽁!' 클릭 효과음 · 실기기 iPhone Safari 짧은 화면(390×700/667) 입장 화면 여백 보정(하단 데스크가 초록 버튼을 가리지 않음)
   - v7.9: ✨ 살아 움직이는 입장 화면(로고 주변 흰 별 반짝임·회전 풍차·벚꽃 흔들림+흩날리는 꽃잎·지후 주먹 펌프·하나 윙크·다니엘 카드 흔들기·루나 고개 갸우뚱) · 본판 전용 Suno BGM '야운의 드립'(bgm/ingame.mp3?v=84, -22 LUFS) 크로스페이드 · 랜덤 닉네임 6,050조합 · 짧은 iPhone 화면 초록 버튼 잘림 완전 해결 · 보드 타일 크림 카드+Jua 게임 글꼴
   - v7.8: 🚀 대기실 로비 리뉴얼(목업 965F09D2 — 히어로 배너·황금 방 코드 바[4칸 XZPY·복사/공유]·왕관 방장 좌석·캐릭터 상세 보기·양피지 방 설정·AI봇/게임시작/방나가기 버튼·산토리니 푸터) + 영화급 스타워즈 하이퍼스페이스 워프 게임 시작 오프닝(보라 워프 GIF 30fps 보간 영상 + 캔버스 별 광선 스트릭 + 터빈→스냅 붐→섬광 WebAudio + 타이틀 펀치인 + BGM 더킹, 건너뛰기·reduced-motion 지원)
*/
(function () {
  "use strict";

  const win = document.getElementById("ttWindow");
  if (!win) return;
  const $ = (id) => document.getElementById(id);
  const app = $("ttApp");
  const taskBtn = $("taskTraveltownBtn");
  const VERSION = "12.5";

  /* ============================================================
     상수 · 캐릭터 · 보드 · 규칙
  ============================================================ */
  const CHARS = {
    jihu:   { id: "jihu",   name: "지후",   en: "",       role: "쉬었음 청년", ageJob: "46세 · 무직", desc: "모험가 코스프레 중인 그냥 쉬었음 청년. 동네에선 정상으로 안 본다.", stats: { luck: 3, wealth: 3, invest: 3, move: 4 }, color: "#2f8fe8" },
    hana:   { id: "hana",   name: "하나",   en: "Hana",   role: "직장인", ageJob: "32세 · 중소기업 직장인", desc: "돈 벌어 여행에 다 쓰는 직장인. 아직 철이 없다.", stats: { luck: 4, wealth: 4, invest: 2, move: 3 }, color: "#e85a9a" },
    daniel: { id: "daniel", name: "다니엘", en: "Daniel", role: "워커홀릭", ageJob: "27세 · 대기업 직장인", desc: "대기업 다니는 워커홀릭. 주식과 코인에 전부 꼬라박았다.", stats: { luck: 2, wealth: 5, invest: 5, move: 2 }, color: "#5a6b8c" },
    luna:   { id: "luna",   name: "루나",   en: "Luna",   role: "무명 아이돌", ageJob: "24세 · 무명 아이돌", desc: "5년 차 무명 아이돌. 늘 미래를 걱정한다.", stats: { luck: 5, wealth: 3, invest: 3, move: 4 }, color: "#8a4fd8" },
    ren:    { id: "ren",    name: "렌",     en: "Ren",    role: "동네 바보", ageJob: "35세 · 아르바이트", desc: "지후를 따라다니는 동네 바보 2인조 중 루이지 포지션. 그냥 바보다.", stats: { luck: 3, wealth: 3, invest: 4, move: 5 }, color: "#3a9a55" },
    haru:   { id: "haru",   name: "하루",   en: "Haru",   role: "영물",   ageJob: "300세 · 영물", desc: "300년을 산 영물. 사람이 되기 위해 돌아다닌다.", stats: { luck: 4, wealth: 2, invest: 3, move: 5 }, color: "#e8703a" },
  };
  const CHAR_ORDER = ["jihu", "hana", "daniel", "luna", "ren", "haru"];
  const STAT_KEYS = ["luck", "wealth", "invest", "move"];
  const STAT_LABEL = { luck: "행운", wealth: "재력", invest: "투자", move: "이동" };
  const STAT_ICON = { luck: "🎲", wealth: "💰", invest: "📈", move: "👟" };
  /* v10.0 — 보드 말(토큰 링)·아바타 링 전용 6인 비비드 네온 색 (기존 차분한 팔레트와 별도 · 핑크만큼 쨍하게!) */
  const TOKEN_COLOR = { jihu: "#1e90ff", hana: "#ff2e93", daniel: "#ffb300", luna: "#b44cff", ren: "#00d26a", haru: "#ff6a00" };
  const tokenColor = (charId) => TOKEN_COLOR[charId] || (CHARS[charId] ? CHARS[charId].color : "#2f8fe8");
  /* v10.1 — 밝은 비비드 색(다니엘 골드·렌 에메랄드) 위 글씨는 진한 잉크로 대비 확보 · 나머지는 흰 글씨 */
  const TOKEN_INK = { daniel: "#2b1800", ren: "#05361c" };
  const tokenInk = (charId) => TOKEN_INK[charId] || "#ffffff";
  /* v10.3 — ⚡ 3바퀴 필살기: 출발지 3바퀴 → 게이지 MAX! → 본인 차례·본인 화면에서 직접 탭해 발동 */
  const ULT_COST = 3;
  const ULT_HOLD_MS = 3000;      /* 시네마틱 컷인 길이(3.0초 = 640×268 30프레임 MP4) */
  const ULT_SKIP_AT = 1200;      /* 컷인 시작 1.2초 뒤부터 건너뛰기 가능 */
  /* v10.8 — ✈️ 세계여행 컷인 상태 */
  let lastCutinSeq = 0, cutinShowTimer = null, cutinHideTimer = null, cutinEndTimer = null, cutinOpen = false;
  const travelCutinLog = [];
  /* v11.2 — ☄️ 메테오! 컷인 상태 */
  let lastMeteorCutinSeq = 0, meteorCutinOpen = false, meteorCutinTimer = null, meteorCutinHideTimer = null, meteorCutinSkipTimer = null;
  const meteorCutinLog = [], meteorCutinWaiters = [];
  /* v12.2 — 🛡️ 배리어! 컷인 상태 (황금 돔 컷인 · 10초) */
  let lastBarrierCutinSeq = 0, barrierCutinOpen = false, barrierCutinTimer = null, barrierCutinHideTimer = null, barrierCutinSkipTimer = null;
  const barrierCutinLog = [], barrierCutinWaiters = [];
  const ULT_MEDIA_VER = "103";
  const ULT_BOT_RATE = 0.45;     /* AI 봇 필살기 발동 확률 */
  const ULT_DEFS = {
    jihu:   { emoji: "✈️", name: "전세 비행",     title: "전세 비행!",     desc: "원하는 칸으로 즉시 이동 · 이번 턴 통행료 면제" },
    hana:   { emoji: "🛍️", name: "황금 쇼핑",     title: "황금 쇼핑!",     desc: "보유 땅 1곳 무료 +1단계 증축 + 30,000G" },
    daniel: { emoji: "💼", name: "적대적 인수",   title: "적대적 인수!",   desc: "상대 도시 1곳을 정가의 50%로 강제 인수" },
    luna:   { emoji: "🌟", name: "콘서트 앙코르", title: "콘서트 앙코르!", desc: "모든 상대에게서 15,000G씩 흡수" },
    ren:    { emoji: "🧭", name: "보물 지도",     title: "보물 지도!",     desc: "원하는 주사위 눈(2~12) 지정 + 황금 보호막 1턴" },
    haru:   { emoji: "🐾", name: "냥펀치",        title: "냥펀치!",        desc: "1등(본인이 1등이면 2등) 보유금 20%를 빼앗기" },
  };
  const ultDefOf = (charId) => ULT_DEFS[charId] || ULT_DEFS.jihu;
  const ultMediaSrc = (charId, ext) => `/traveltown/ult/ult-${CHARS[charId] ? charId : "jihu"}.${ext}?v=${ULT_MEDIA_VER}`;
  const tokenInkSh = (charId) => (TOKEN_INK[charId] ? "0 1px 0 rgba(255,255,255,.42)" : "0 1px 1px rgba(0,0,0,.55)");

  const GROUPS = {
    kr:  { label: "한국",      color: "#2f8fe8" },
    jp:  { label: "일본",      color: "#f06292" },
    cn:  { label: "중국",      color: "#4caf50" },
    sea: { label: "동남아",    color: "#ff9f43" },
    oce: { label: "오세아니아", color: "#22b8cf" },
    am:  { label: "아메리카",  color: "#ab47bc" },
    eu:  { label: "유럽",      color: "#5c6bc0" },
  };

  /* 34칸 링: 위(10칸) → 오른쪽(7칸) → 아래(10칸) → 왼쪽(7칸) */
  const TILES = [
    { i: 0,  type: "start",  name: "출발",   icon: "🏁", r: 0, c: 0 },
    { i: 1,  type: "city",   name: "서울",   price: 20000, group: "kr",  icon: "🗼", r: 0, c: 1 },
    { i: 2,  type: "city",   name: "부산",   price: 18000, group: "kr",  icon: "🌉", r: 0, c: 2 },
    { i: 3,  type: "city",   name: "제주",   price: 16000, group: "kr",  icon: "🏝️", r: 0, c: 3 },
    { i: 4,  type: "chance", name: "찬스",   icon: "❓", r: 0, c: 4 },
    { i: 5,  type: "city",   name: "도쿄",   price: 26000, group: "jp",  icon: "🗼", r: 0, c: 5 },
    { i: 6,  type: "city",   name: "오사카", price: 24000, group: "jp",  icon: "🏯", r: 0, c: 6 },
    { i: 7,  type: "city",   name: "후쿠오카", price: 22000, group: "jp", icon: "🏮", r: 0, c: 7 },
    { i: 8,  type: "tax",    name: "세금",   amount: 10000, icon: "💰", r: 0, c: 8 },
    { i: 9,  type: "travel", name: "세계여행", icon: "✈️", r: 0, c: 9 },
    { i: 10, type: "city",   name: "홍콩",   price: 24000, group: "cn",  icon: "🏙️", r: 1, c: 9 },
    { i: 11, type: "city",   name: "상하이", price: 26000, group: "cn",  icon: "🌆", r: 2, c: 9 },
    { i: 12, type: "city",   name: "베이징", price: 28000, group: "cn",  icon: "🏯", r: 3, c: 9 },
    { i: 13, type: "chance", name: "찬스",   icon: "❓", r: 4, c: 9 },
    { i: 14, type: "city",   name: "싱가포르", price: 27000, group: "sea", icon: "🦁", r: 5, c: 9 },
    { i: 15, type: "city",   name: "방콕",   price: 23000, group: "sea", icon: "🛕", r: 6, c: 9 },
    { i: 16, type: "city",   name: "하노이", price: 21000, group: "sea", icon: "🏛️", r: 7, c: 9 },
    { i: 17, type: "lucky",  name: "행운상자", icon: "🎁", r: 8, c: 9 },
    { i: 18, type: "chance", name: "찬스",   icon: "❓", r: 8, c: 8 },
    { i: 19, type: "city",   name: "밴쿠버", price: 30000, group: "am",  icon: "🏔️", r: 8, c: 7 },
    { i: 20, type: "city",   name: "LA",     price: 33000, group: "am",  icon: "🎬", r: 8, c: 6 },
    { i: 21, type: "city",   name: "뉴욕",   price: 35000, group: "am",  icon: "🗽", r: 8, c: 5 },
    { i: 22, type: "tax",    name: "세금",   amount: 10000, icon: "💰", r: 8, c: 4 },
    { i: 23, type: "city",   name: "오클랜드", price: 26000, group: "oce", icon: "⛵", r: 8, c: 3 },
    { i: 24, type: "city",   name: "멜버른", price: 28000, group: "oce", icon: "🎭", r: 8, c: 2 },
    { i: 25, type: "city",   name: "시드니", price: 31000, group: "oce", icon: "🦘", r: 8, c: 1 },
    { i: 26, type: "resort", name: "휴양지", icon: "🌴", r: 8, c: 0 },
    { i: 27, type: "city",   name: "모스크바", price: 29000, group: "eu", icon: "⛪", r: 7, c: 0 },
    { i: 28, type: "city",   name: "암스테르담", price: 25000, group: "eu", icon: "🌷", r: 6, c: 0 },
    { i: 29, type: "city",   name: "베를린", price: 27000, group: "eu",  icon: "🏛️", r: 5, c: 0 },
    { i: 30, type: "chance", name: "찬스",   icon: "❓", r: 4, c: 0 },
    { i: 31, type: "city",   name: "로마",   price: 30000, group: "eu",  icon: "🏟️", r: 3, c: 0 },
    { i: 32, type: "city",   name: "파리",   price: 32000, group: "eu",  icon: "🗼", r: 2, c: 0 },
    { i: 33, type: "city",   name: "런던",   price: 28000, group: "eu",  icon: "🕰️", r: 1, c: 0 },
  ];
  const CITY_IDS = TILES.filter((t) => t.type === "city").map((t) => t.i);
  /* v10.7 — 맨 아랫줄 도시 6곳(밴쿠버·LA·뉴욕·오클랜드·멜버른·시드니): 건물이 보드 중앙으로 솟아 라운드 알약과 겹칠 수 있는 자리 */
  const BOTTOM_CITY_IDS = TILES.filter((t) => t.type === "city" && t.r === 8).map((t) => t.i);
  const START_SALARY = 20000;
  const BASE_MONEY = 200000;
  /* v9.8 — 독점 ×3 · 피버 라운드(10·20) ×2 · 강제 인수 1.5배 · 담보 대출 70% / 이자 10% / 기한 5턴 */
  const MONO_MULT = 3;
  const FEVER_ROUNDS = [10, 20];
  const FEVER_MULT = 2;
  const TAKEOVER_MULT = 1.5;
  const LOAN_PCT = 0.7;
  const LOAN_INTEREST = 0.1;
  const LOAN_TURNS = 5;
  const TAX_AMOUNT = 10000;
  const LENGTHS = { short: 15, basic: 25, endless: 999 };
  const LENGTH_LABEL = { short: "짧게 15턴", basic: "기본 25턴", endless: "끝장전 파산까지" };
  const DIFF_LABEL = { easy: "쉬움", normal: "보통", hard: "어려움" };
  const LEVEL_NAMES = ["토지", "주택", "빌딩", "호텔"];
  const LEVEL_ICON = ["🏕️", "🏠", "🏢", "🏨"];
  const UPGRADE_PCT = [0.5, 1.0, 2.0];      /* 0→1 주택 +50%, 1→2 빌딩 +100%, 2→3 호텔 +200% */
  const TOLL_PCT = [0.15, 0.25, 0.5, 1.0];  /* v8.6 통행료 — 토지 15% · 주택 25% · 빌딩 50% · 호텔 100% */
  const VALUE_MULT = [1, 1.5, 2.5, 4.5];
  /* v7.5 — 컨셉 시트의 아기자기한 일러스트 건물 4단계 스프라이트(256px 투명 WebP) */
  const BUILDING_IMG = ["/traveltown/buildings/land.webp?v=96", "/traveltown/buildings/lv1.webp?v=96", "/traveltown/buildings/lv2.webp?v=96", "/traveltown/buildings/lv3.webp?v=96"];
  /* v10.8 — 🏆 특수 칸 6종 럭셔리 금테 타일 아트 — 30프레임/3초 animated RGBA WebP (중앙 금테 정사각 크롭 · 외곽 검은 배경 투명 · 144px 이내)
     · 출발·찬스·행운상자·세금·휴양지 = 둥근 금테 정사각 크롭 · 세계여행만 양쪽 날개 끝 안 잘리게 여유 크롭(144×119) */
  const TILE_ART = {
    start:  "/traveltown/tiles/start.webp?v=113",
    travel: "/traveltown/tiles/travel.webp?v=113",
    chance: "/traveltown/tiles/chance.webp?v=113",
    rest:   "/traveltown/tiles/rest.webp?v=113",
    tax:    "/traveltown/tiles/tax.webp?v=113",
    bonus:  "/traveltown/tiles/bonus.webp?v=113",
  };
  /* v10.8 — ✈️ 세계여행 시네마틱 컷인 (비행 출발 → 컷인 2.0초 → 착지) · 무음 H.264 MP4 faststart + 포스터 WebP */
  const TRAVEL_CUTIN = {
    mp4: "/traveltown/fx/world-travel-cutin.mp4?v=113",
    webp: "/traveltown/fx/world-travel-cutin.webp?v=113",
    at: 360,      /* 비행 시작(G.flight) 후 이만큼 보여 주고 컷인 등장 (이륙 장면) */
    ms: 2000,     /* 컷인 영상 길이(2.0초) — 끝나면 자동 페이드아웃 → 2.6초 착지 연출 */
    longAt: 15,   /* v10.9 — 제목이 이 글자 수를 넘으면(.long) 작은 글씨로 한 줄에 맞춤(지후 전세 비행 문구) */
  };
  /* v11.2 — ☄️ 메테오! 시네마틱 컷인 (사용자가 만든 영상 · 오디오 포함 · 640×360 · 10.0초 · H.264 faststart + AAC 48kHz 원본 copy · 우하단 워터마크 delogo 제거) */
  const METEOR_CUTIN = {
    mp4: "/traveltown/fx/meteor-cutin.mp4?v=113",
    ms: 10000,     /* 영상 길이 10.0초 */
    skipAt: 1200,  /* 시작 1.2초 뒤부터 건너뛰기 버튼 표시 (화면 탭은 언제든 스킵) */
    duck: 0.12,    /* 컷인 재생 동안 BGM 볼륨 duck 비율 */
  };
  /* v12.2 — 🛡️ 배리어! 시네마틱 컷인 (사용자가 만든 영상 · 오디오 포함 · 640×360 · 10.0초 · H.264 faststart + 원본 AAC 48kHz copy) */
  const BARRIER_CUTIN = {
    mp4: "/traveltown/fx/barrier-cutin.mp4?v=122",
    ms: 10000,     /* 영상 길이 10.0초 */
    skipAt: 1200,  /* 시작 1.2초 뒤부터 건너뛰기 버튼 표시 (화면 탭은 언제든 스킵) */
    duck: 0.12,    /* 컷인 재생 동안 BGM 볼륨 duck 비율 */
  };
  /* v12.3 — ✈️ 세계여행 VIP 전용기 3단 아트 (흰 배경 플러드필 투명 누끼 · RGBA WebP · 512px 이내) */
  const WT_JET = {
    front: "/traveltown/fx/wt-jet-front.webp?v=123",
    fly: "/traveltown/fx/wt-jet-fly.webp?v=123",
    land: "/traveltown/fx/wt-jet-land.webp?v=123",
    flyW: 512, flyH: 353,     /* wt-jet-fly.webp 비율 (기본 기수 방향 = 왼쪽 아래 154°) */
    landW: 512, landH: 329,
  };
  const WING_IMG = "/traveltown/wings.svg";
  const LEVELUP_HOLD_MS = 2800;            /* v8.3 — 빛기둥 강림→엠블럼 절정→여운(건물 톡!) 전체 2.78초 */
  const EMOJI = { joy: "😆", sad: "😢", panic: "😱", despair: "💀", rest: "😴" };

  /* v7.1 — 이동/리액션 타이밍 · 표정 54종 · 남녀 음성 */
  const HOP_MS = 380;              /* 말 한 칸 이동(포물선 홉) */
  const ROLL_PAUSE_MS = 900;       /* 주사위 눈금을 읽을 여유 */
  const TOLL_HOLD_MS = 2600;       /* 통행료 희·노 분할 오버레이 유지 */
  const REACT_HOLD_MS = 2200;      /* 이벤트 리액션 카드 유지 */
  const POP_MS = 1500;             /* 작은 반응 팝업 */
  const FLIGHT_MS = 2600;          /* v8.0 — 세계여행 곡선 비행 활공 시간 (천천히!) */
  const FLIGHT_LAND_MS = 1300;     /* v12.4 — 스르르 페이드아웃 → 잠시 숨 고르기(200ms) → 사뿐히 내려앉아 정착(1.3s)이 끝난 뒤 토큰 착지·도착 모달 */
  /* v9.7 — 실사 빨간 버튼 누름(15프레임 스트립 780ms) · 딸깍! · 주사위 뿅→유지 1.5초→페드아웃 */
  const PRESS_MS = 780;            /* 버튼 꾹! 누르는 15프레임 모션 */
  const PRESS_CLICK_AT = 240;      /* 딸깍! — 손이 버튼을 끝까지 누르는 순간 */
  const PRESS_ROLL_AT = 400;       /* 딸깍! 직후 — 주사위가 뿅 튀어나오는 순간(딸깍 팝업이 한 박자 보이게) */
  const CLICK_POP_MS = 900;        /* 딸깍! ✨ 팝업 유지 */
  const DICE_HOLD_MS = 1500;       /* 주사위 눈금·합계·더블! 유지 시간 */
  const DICE_FADE_MS = 350;        /* 스르르 페드아웃 */
  const STATUS_OUT_MS = 1200;      /* 버프/디버프 풀림 — 뱃지를 1.2초 보여 주고 사라짐 */
  /* v9.9 — 6인 6색 전용 실사 버튼: 지후·하나·다니엘·루나·렌 신규 5종 + 하루(고양이 솜방망이, 기존 btn-press-cat.webp) 유지 */
  const PRESS_KINDS = ["jihu", "hana", "daniel", "luna", "ren", "haru"];
  /* v10.0 — ⏫ 하나·다니엘·루나·렌 버튼은 손목 위 소매(핑크 리본 블라우스·검은 정장+흰 커프스·라벤더 스팽글·올리브 코트)까지 넉넉히 보이도록 위로 확장 재크롭(?v=100) · 지후·하루는 v9.9 그대로 */
  const PRESS_IMG = {
    jihu: "/traveltown/press/btn-press-jihu.webp?v=99", hana: "/traveltown/press/btn-press-hana.webp?v=100",
    daniel: "/traveltown/press/btn-press-daniel.webp?v=100", luna: "/traveltown/press/btn-press-luna.webp?v=100",
    ren: "/traveltown/press/btn-press-ren.webp?v=100", haru: "/traveltown/press/btn-press-cat.webp?v=99",
  };
  const PRESS_ASPECT = { jihu: 304 / 416, hana: 304 / 486, daniel: 304 / 564, luna: 304 / 442, ren: 304 / 476, haru: 304 / 245 };   /* 셀 가로/세로 (v10.0 — 소매까지 확장한 새 셀 높이) */
  const pressKindOf = (charId) => (charId && PRESS_IMG[charId]) ? charId : "jihu";
  const GENDER = { jihu: "m", daniel: "m", ren: "m", hana: "f", luna: "f", haru: "f" };
  const EMOTIONS = ["idle", "joy1", "joy2", "joy3", "shock", "anger", "despair1", "despair2", "despair3"];
  const EXPR_LABEL = { idle: "기본", joy1: "기쁨", joy2: "기쁨", joy3: "신남", shock: "놀람", anger: "슬픔·분노", despair1: "실망", despair2: "절망", despair3: "절망" };
  const EXPR_TO_EMOJI = { joy1: "joy", joy2: "joy", joy3: "joy", shock: "panic", anger: "sad", despair1: "sad", despair2: "despair", despair3: "despair" };
  const EXPR_TO_VOICE = { joy1: "joy", joy2: "joy", joy3: "joy", shock: "sad", anger: "sad", despair1: "sad", despair2: "despair", despair3: "despair" };
  const exprImg = (charId, expr) => "/traveltown/emotions/" + (CHARS[charId] ? charId : "jihu") + "/" + (EMOTIONS.includes(expr) ? expr : "idle") + ".webp";

  /* ============================================================
     v9.2 — 6인 3D 희·노·애·락 원형 얼굴 초상화 (Portraits)
     · 원본 1536×2048 시트(6행×4열)에서 검은 링을 자동 검출해 원 안쪽만
       안티에일리어싱 원형 클립 → 192×192 RGBA WebP 24장 (public/traveltown/portraits/)
     · 행: jihu·ren·luna·hana·daniel·haru / 열: joy(희)·anger(노)·sad(애)·fun(락)
     · 상단 HUD 프로필 카드 왼쪽 동그란 아바타에만 사용(로비·반응 팝아웃은 기존 3D 전신 스프라이트 그대로)
  ============================================================ */
  const PORTRAIT_MOODS = ["joy", "anger", "sad", "fun"];
  const MOOD_LABEL = { joy: "희", anger: "노", sad: "애", fun: "락" };
  const PORTRAIT_VER = "113";   /* v11.3 — 캐시 일괄 갱신(?v=113 · 초상화 24장 그대로) */
  const portraitUrl = (charId, mood) => "/traveltown/portraits/" + (CHARS[charId] ? charId : "jihu") + "_" + (PORTRAIT_MOODS.includes(mood) ? mood : "joy") + ".webp?v=" + PORTRAIT_VER;
  /* v9.3 — 로비 좌석·캐릭터 선택·상세용 기본 초상화: 렌(ren)은 3D 스프라이트가 없어 2D 그림 대신 3D 원형 초상화(joy)를 쓴다
     v9.4 — 하나(hana)도 로비에서는 3D 원형 초상화(hana_joy)로 통일 → 로비 6인 100% 3D
     v9.6 — 하나·렌도 3D 전신 스프라이트가 생겨 로비에서도 6인 전원 3D 전신 움직이는 캔버스로 통일(해제) */
  const LOBBY_PORTRAIT_CHARS = [];
  const lobbyAvatarSrc = (charId) => (LOBBY_PORTRAIT_CHARS.includes(charId) ? portraitUrl(charId, "joy") : "/traveltown/chars/" + (CHARS[charId] ? charId : "jihu") + ".png?v=84");
  /* v12.1 — 닉네임 패널 아바타: 2D 카드 아트(chars/*.png · 불투명 RGB)를 쓰면 네모 배경·오른쪽 테두리 띠가 26px 원 안에 비쳐 '틀'처럼 보임
     → 3D 초상화(portraits/*_joy.webp)의 흰 배경을 투명 누끼로 딴 전용 아바타(traveltown/avatars/{id}.webp · 128×128 RGBA)로 교체 */
  const NICK_AV_VER = "121";
  const nickAvatarSrc = (charId) => "/traveltown/avatars/" + (CHARS[charId] ? charId : "jihu") + ".webp?v=" + NICK_AV_VER;
  /* v9.6 — 로비 아바타가 3D 스프라이트 캔버스로 그려지는 캐릭터 = 6인 전원 */
  const lobbySpriteChar = (charId) => SPR_CHARS.includes(charId) && !LOBBY_PORTRAIT_CHARS.includes(charId);
  /* 표정 → 희·노·애·락: joy*·통행료 수령 → fun · anger/shock → anger · despair*·통행료 지불·파산·세금 → sad · 기본 → joy */
  function portraitMood(expr, side) {
    const ex = String(expr || "idle");
    if (side === "owner") return "fun";
    if (ex.indexOf("joy") === 0) return "fun";
    if (ex === "anger" || ex === "shock") return "anger";
    if (ex.indexOf("despair") === 0 || ex === "sad") return "sad";
    if (side === "payer") return "sad";
    return "joy";
  }
  const Portraits = (function () {
    const imgs = {}, done = {};
    function preload() {
      CHAR_ORDER.forEach((c) => PORTRAIT_MOODS.forEach((m) => {
        const u = portraitUrl(c, m);
        if (imgs[u]) return;
        const im = new Image();
        im.decoding = "async";
        im.onload = () => { done[u] = true; };
        im.onerror = () => { done[u] = false; };
        im.src = u;
        imgs[u] = im;
      }));
    }
    function state() {
      const urls = Object.keys(imgs);
      return { total: urls.length, loaded: urls.filter((u) => done[u] === true).length, urls: urls.slice() };
    }
    return { preload, state, url: portraitUrl, mood: portraitMood };
  })();

  /* ============================================================
     v8.2 — 실제 프레임 애니메이션 (EmotionAnim)
     · joy(기쁨/BAD): joy1 → joy2 → joy3 → joy2 · 240ms/프레임 · 960ms 루프
     · despair(절망): despair1 충격 → despair2 주저앉음 → despair3 바닥 (이후 엎드려 유지)
     · anger(슬픔·분노): 잔잔한 떨림(프레임 고정 + CSS ttTremble)
     · 모든 감정 프레임(6명×9종=54장)을 미리 로드/디코드해 프레임 교체 시 흰 깜빡임 0
     · prefers-reduced-motion 이면 프레임 교체·모션을 멈추고 조용한 정지 프레임
  ============================================================ */
  const EANIM_STEP = 240;
  const EANIM_JOY = ["joy1", "joy2", "joy3", "joy2"];
  const EANIM_DESPAIR = {
    despair1: [[520, "despair1"], [1120, "despair2"], [Infinity, "despair3"]],
    despair2: [[560, "despair2"], [Infinity, "despair3"]],
    despair3: [[Infinity, "despair3"]]
  };
  function eanimCat(expr) {
    if (!expr) return "";
    if (expr.indexOf("joy") === 0) return "joy";
    if (expr.indexOf("despair") === 0) return "despair";
    if (expr === "anger") return "tremble";
    if (expr === "shock") return "shock";
    return "";
  }
  function eanimFrameAt(cat, expr0, elapsed) {
    if (cat === "joy") return EANIM_JOY[Math.floor(Math.max(0, elapsed) / EANIM_STEP) % EANIM_JOY.length];
    if (cat === "despair") {
      const steps = EANIM_DESPAIR[expr0];
      if (!steps) return "despair3";
      for (let i = 0; i < steps.length; i++) if (elapsed < steps[i][0]) return steps[i][1];
      return "despair3";
    }
    return expr0 || "idle";
  }
  const EANIM_FX_JOY = `<span class="tt-art-fx tt-fx-joy" aria-hidden="true"><i style="--x:-8%;--d:0s;--t:1.15s">♪</i><i style="--x:104%;--d:.22s;--t:1.28s">♫</i><i style="--x:8%;--d:.55s;--t:1.05s">✦</i><i style="--x:88%;--d:.1s;--t:1.2s">✧</i><i style="--x:46%;--d:.75s;--t:1.22s">♪</i></span>`;
  const EANIM_FX_DESPAIR = `<span class="tt-art-fx tt-fx-despair" aria-hidden="true"><i style="--x:86%;--d:.1s;--t:1.35s">💧</i><i style="--x:12%;--d:.62s;--t:1.5s">💧</i></span>`;
  const EmotionAnim = (function () {
    let timer = null, reduce = false, frozen = false, frozenAt = 0;
    const preloaded = {};
    const log = [];
    try {
      const m = window.matchMedia("(prefers-reduced-motion: reduce)");
      reduce = m.matches;
      const onChange = () => { reduce = m.matches; };
      if (m.addEventListener) m.addEventListener("change", onChange);
      else if (m.addListener) m.addListener(onChange);
    } catch (e) {}
    function preload() {
      CHAR_ORDER.forEach((c) => EMOTIONS.forEach((e) => {
        const u = exprImg(c, e);
        if (preloaded[u]) return;
        const im = new Image();
        im.decoding = "async";
        im.src = u;
        try { if (im.decode) im.decode().catch(() => {}); } catch (err) {}
        preloaded[u] = im;
      }));
    }
    function currentFrame(cat, expr0, t0) {
      if (reduce) return expr0 || "idle";
      return eanimFrameAt(cat, expr0, Math.max(0, Date.now() - (t0 || Date.now())));
    }
    function tick() {
      if (frozen || document.hidden) return;
      const now = Date.now();
      const els = document.querySelectorAll("[data-eanim]");
      for (let i = 0; i < els.length; i++) {
        const el = els[i];
        const cat = el.dataset.eanim;
        if (!cat || cat === "shock" || cat === "tremble") continue;
        const expr0 = el.dataset.expr0 || "idle";
        const charId = el.dataset.char || "jihu";
        const t0 = Number(el.dataset.t0 || 0) || now;
        const f = currentFrame(cat, expr0, t0);
        if (el.dataset.frame !== f) {
          el.dataset.frame = f;
          const img = el.tagName === "IMG" ? el : el.querySelector("img");
          if (img) {
            const src = exprImg(charId, f);
            if (img.getAttribute("src") !== src) img.setAttribute("src", src);
          }
          log.push({ t: now, where: el.dataset.eanimWhere || "", cat: cat, char: charId, frame: f });
          if (log.length > 80) log.shift();
        }
      }
    }
    function start() {
      preload();
      if (timer) return;
      timer = setInterval(tick, 80);
      tick();
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    function state() {
      return Array.from(document.querySelectorAll("[data-eanim]")).map((el) => {
        const img = el.tagName === "IMG" ? el : el.querySelector("img");
        const cs = null; let anim = "", tf = "";
        try { const s = getComputedStyle(el); anim = s.animationName; tf = s.transform; } catch (e) {}
        return { where: el.dataset.eanimWhere || "", cat: el.dataset.eanim, char: el.dataset.char, expr0: el.dataset.expr0,
          frame: el.dataset.frame, src: img ? img.getAttribute("src") : null, animation: anim, transform: tf };
      });
    }
    function stats() {
      return { running: !!timer, reduce: reduce, frozen: frozen, stepMs: EANIM_STEP, joyFrames: EANIM_JOY.slice(), despairSteps: EANIM_DESPAIR, preloaded: Object.keys(preloaded).length, log: log.slice(-32) };
    }
    function freeze(on) {
      const next = !!on;
      if (next === frozen) return frozen;
      if (next) { frozen = true; frozenAt = Date.now(); }
      else {
        /* v8.2 — 멈춘 시간만큼 기준 시각을 밀어 재개할 때 프레임이 튀지 않는다 */
        const dt = frozenAt ? (Date.now() - frozenAt) : 0;
        frozen = false; frozenAt = 0;
        if (dt > 0) document.querySelectorAll("[data-eanim]").forEach((el) => {
          const t = Number(el.dataset.t0 || 0);
          if (t) el.dataset.t0 = String(t + dt);
        });
        tick();
      }
      return frozen;
    }
    return { start, stop, tick, preload, state, stats, freeze, currentFrame, frameAt: eanimFrameAt, cat: eanimCat, reduce: () => reduce };
  })();

  /* ============================================================
     v8.6 — 투명 누끼 스프라이트 엔진 (SpriteAnim) — 6인 공용
     · v9.1 — 다니엘(daniel) 3D 7종(15f): idle · chill · dance · walk · sad · despair1 · despair
       (구 v8.6 8~12f 2D 6종 → 3D GIF 7종 누끼로 전면 교체)
     · v9.0 — 지후(jihu) 3D 7종(15f): idle · chill · dance · walk · sad · despair1 · despair
       (구 v8.5 16f 2D 3종 idle·chill·dance → 3D GIF 7종 누끼로 전면 교체)
     · v9.6 — 하나(hana) 3D 6종(15f): idle·chill·happy·sad·dance·despair
       · 렌(ren) 3D 6종(15f): idle·chill·dance·sad·despair1·despair → **6인 전원 3D 전신 완전체**(총 39시트)
     · 루나 6종(15f) · 하루 7종(15f)
       = 4×4 셀(240px) WebP RGBA · 하단 중앙 앵커(120, 233)
     · 모든 시트를 preload + img.decode() 후 재생 → 첫 프레임 흰 깜빡임 0
     · requestAnimationFrame 타이밍 + 프레임 경계 34% 알파 크로스페이드(Canvas)
     · GPU 합성(translateZ(0)) · prefers-reduced-motion → 정지 프레임
     · 무대: 로비 선택·좌석·상세 · HUD 프로필 카드(인플레이스 팝아웃) · 우승 포디움
  ============================================================ */
  const SPR_CHARS = ["jihu", "hana", "daniel", "luna", "ren", "haru"];
  const SPRITES = {
    "jihu:idle":    { src: "/traveltown/sprites/jihu-idle.webp?v=96",    frames: 15, cols: 4, rows: 4, cell: 240, step: 200 },
    "jihu:chill":   { src: "/traveltown/sprites/jihu-chill.webp?v=96",   frames: 15, cols: 4, rows: 4, cell: 240, step: 200 },
    "jihu:dance":   { src: "/traveltown/sprites/jihu-dance.webp?v=96",   frames: 15, cols: 4, rows: 4, cell: 240, step: 160 },
    "jihu:walk":    { src: "/traveltown/sprites/jihu-walk.webp?v=96",    frames: 15, cols: 4, rows: 4, cell: 240, step: 170 },
    "jihu:sad":     { src: "/traveltown/sprites/jihu-sad.webp?v=96",     frames: 15, cols: 4, rows: 4, cell: 240, step: 200 },
    "jihu:despair1": { src: "/traveltown/sprites/jihu-despair1.webp?v=96", frames: 15, cols: 4, rows: 4, cell: 240, step: 200 },
    "jihu:despair": { src: "/traveltown/sprites/jihu-despair.webp?v=96",  frames: 15, cols: 4, rows: 4, cell: 240, step: 200 },
    "hana:idle":    { src: "/traveltown/sprites/hana-idle.webp?v=96",    frames: 15, cols: 4, rows: 4, cell: 240, step: 200 },
    "hana:chill":   { src: "/traveltown/sprites/hana-chill.webp?v=96",   frames: 15, cols: 4, rows: 4, cell: 240, step: 200 },
    "hana:happy":   { src: "/traveltown/sprites/hana-happy.webp?v=96",   frames: 15, cols: 4, rows: 4, cell: 240, step: 200 },
    "hana:sad":     { src: "/traveltown/sprites/hana-sad.webp?v=96",     frames: 15, cols: 4, rows: 4, cell: 240, step: 200 },
    "hana:dance":   { src: "/traveltown/sprites/hana-dance.webp?v=96",   frames: 15, cols: 4, rows: 4, cell: 240, step: 160 },
    "hana:despair": { src: "/traveltown/sprites/hana-despair.webp?v=96", frames: 15, cols: 4, rows: 4, cell: 240, step: 200 },
    "daniel:idle":  { src: "/traveltown/sprites/daniel-idle.webp?v=96",  frames: 15, cols: 4, rows: 4, cell: 240, step: 200 },
    "daniel:chill": { src: "/traveltown/sprites/daniel-chill.webp?v=96", frames: 15, cols: 4, rows: 4, cell: 240, step: 200 },
    "daniel:dance": { src: "/traveltown/sprites/daniel-dance.webp?v=96", frames: 15, cols: 4, rows: 4, cell: 240, step: 160 },
    "daniel:walk":  { src: "/traveltown/sprites/daniel-walk.webp?v=96",  frames: 15, cols: 4, rows: 4, cell: 240, step: 170 },
    "daniel:sad":   { src: "/traveltown/sprites/daniel-sad.webp?v=96",   frames: 15, cols: 4, rows: 4, cell: 240, step: 200 },
    "daniel:despair1": { src: "/traveltown/sprites/daniel-despair1.webp?v=96", frames: 15, cols: 4, rows: 4, cell: 240, step: 200 },
    "daniel:despair": { src: "/traveltown/sprites/daniel-despair.webp?v=96", frames: 15, cols: 4, rows: 4, cell: 240, step: 200 },
    "luna:idle":    { src: "/traveltown/sprites/luna-idle.webp?v=96",    frames: 15, cols: 4, rows: 4, cell: 240, step: 200 },
    "luna:chill":   { src: "/traveltown/sprites/luna-chill.webp?v=96",   frames: 15, cols: 4, rows: 4, cell: 240, step: 200 },
    "luna:dance":   { src: "/traveltown/sprites/luna-dance.webp?v=96",   frames: 15, cols: 4, rows: 4, cell: 240, step: 160 },
    "luna:sad":     { src: "/traveltown/sprites/luna-sad.webp?v=96",     frames: 15, cols: 4, rows: 4, cell: 240, step: 200 },
    "luna:despair1": { src: "/traveltown/sprites/luna-despair1.webp?v=96", frames: 15, cols: 4, rows: 4, cell: 240, step: 200 },
    "luna:despair": { src: "/traveltown/sprites/luna-despair.webp?v=96",  frames: 15, cols: 4, rows: 4, cell: 240, step: 200 },
    "haru:idle":    { src: "/traveltown/sprites/haru-idle.webp?v=96",    frames: 15, cols: 4, rows: 4, cell: 240, step: 200 },
    "haru:chill":   { src: "/traveltown/sprites/haru-chill.webp?v=96",   frames: 15, cols: 4, rows: 4, cell: 240, step: 200 },
    "haru:dance":   { src: "/traveltown/sprites/haru-dance.webp?v=96",   frames: 15, cols: 4, rows: 4, cell: 240, step: 160 },
    "haru:walk":    { src: "/traveltown/sprites/haru-walk.webp?v=96",    frames: 15, cols: 4, rows: 4, cell: 240, step: 170 },
    "haru:sad":     { src: "/traveltown/sprites/haru-sad.webp?v=96",     frames: 15, cols: 4, rows: 4, cell: 240, step: 200 },
    "haru:despair1": { src: "/traveltown/sprites/haru-despair1.webp?v=96", frames: 15, cols: 4, rows: 4, cell: 240, step: 200 },
    "haru:despair": { src: "/traveltown/sprites/haru-despair.webp?v=96",  frames: 15, cols: 4, rows: 4, cell: 240, step: 200 },
    "ren:idle":     { src: "/traveltown/sprites/ren-idle.webp?v=96",     frames: 15, cols: 4, rows: 4, cell: 240, step: 200 },
    "ren:chill":    { src: "/traveltown/sprites/ren-chill.webp?v=96",    frames: 15, cols: 4, rows: 4, cell: 240, step: 200 },
    "ren:dance":    { src: "/traveltown/sprites/ren-dance.webp?v=96",    frames: 15, cols: 4, rows: 4, cell: 240, step: 160 },
    "ren:sad":      { src: "/traveltown/sprites/ren-sad.webp?v=96",      frames: 15, cols: 4, rows: 4, cell: 240, step: 200 },
    "ren:despair1": { src: "/traveltown/sprites/ren-despair1.webp?v=96", frames: 15, cols: 4, rows: 4, cell: 240, step: 200 },
    "ren:despair":  { src: "/traveltown/sprites/ren-despair.webp?v=96",  frames: 15, cols: 4, rows: 4, cell: 240, step: 200 },
  };
  const sprHas = (charId, anim) => !!(charId && anim && SPRITES[charId + ":" + anim]);
  const JIHU_XFADE = 0.34; /* 프레임 경계 앞 34% 구간만 이전→다음 프레임 알파 크로스페이드 */
  /* v8.6 — 모션 매핑 (5인 공용):
     · 통행료 '받는 쪽'(owner) → chill (선글라스 + 포도주스 건배)
     · 기쁨/신남(joy1~3) → dance — 지후·하나·다니엘·루나·하루
     · 다니엘 절망(despair2/3) → despair, 슬픔·분노(anger/despair1)·파산 → sad
     · 루나(v8.7): 절망(despair2/3) → despair(바닥 엎드림) · despair1(멘붕 머리 감싸기) → despair1
       · 분노(anger+눈물) → sad · 놀람(shock) → idle(!! 놀란 전신) · 통행료 지불자 → sad/despair/despair1
     · 미니 팝(작은 반응) 기쁨 → 하나 happy · 다니엘 walk · 루나 dance
     · 하루(v8.8): 통행료 받는 하루=chill(리클라이너+포도주스) · 기쁨/신남·우승=dance(BAD 댄스)
       · 통행료 지불자·슬픔/분노=sad(버럭) · despair1(머리 쥐고 멘붕)=despair1 · despair2/3(바닥 엎드림)=despair
       · 놀람(shock)=walk(!! 깜짝 점프) · 기본/로비/선택/좌석/HUD=idle
     · 지후(v9.0 — 3D 7모션): 통행료 받는 지후=chill(선글라스+포도주스) · 기쁨/신남·우승=dance(BAD 댄스)
       · 놀람/미니 팝=walk(!! 깜짝 점프) · 분노/슬픔·통행료 지불자=sad(버럭+눈물)
       · despair1(머리 쥐고 멘붕)=despair1 · despair2/3(바닥 엎드려 절망)=despair · 기본/로비/선택/좌석/HUD=idle
     · 다니엘(v9.1 — 3D 7모션): 통행료 받는 다니엘=chill(선글라스+비치체어+포도주스) · 기쁨/신남·우승=dance(BAD 댄스)
       · 놀람/미니 팝=walk(뚱한 표정→!! 깜짝 점프+파란 땀) · 분노/슬픔·통행료 지불자=sad(버럭+눈물)
       · despair1(머리 쥐고 멘붕+우울선)=despair1 · despair2/3(바닥 엎드려 통곡·우울선)=despair · 기본/로비/선택/좌석/HUD=idle
     · 하나(v9.6 — 3D 6모션): 통행료 받는 하나=chill(선글라스+포도주스) · 기쁨/신남·우승=dance(무대 댄스 · 보라 네온 제거)
       · 미니 팝=happy(밝은 미소) · 분노/슬픔·지불자=sad(머리 감싸고 괴로움+우울선) · despair1=sad · despair2/3(파산)=despair(엎드려 좌절+비구름)
       · 놀람(shock)=idle(!! 놀람) · 기본/로비/선택/좌석/HUD=idle
     · 렌(v9.6 — 3D 6모션): 통행료 받는 렌=chill(선글라스+포도주스+보라 스파클) · 기쁨/신남·우승·미니 팝=dance(!! 점프 댄스)
       · 분노/슬픔·지불자=sad(분노 마크+울음) · despair1(머리 쥐고 멘붕+우울선)=despair1 · despair2/3(파산)=despair(엎드려 좌절+비구름·연기)
       · 놀람(shock)=idle · 기본/로비/선택/좌석/HUD=idle
     · 기본/인사/로비/선택/좌석/HUD → idle · 나머지(놀람 등)는 기존 emotions 유지 */
  function danielReactionAnim(expr) {
    if (expr === "joy1" || expr === "joy2" || expr === "joy3") return "dance";
    if (expr === "idle") return "idle";
    if (expr === "despair2" || expr === "despair3") return "despair";
    if (expr === "despair1") return "despair1";
    if (expr === "anger") return "sad";
    if (expr === "shock") return "walk";
    return "sad";
  }
  function jihuReactionAnim(expr) {
    if (expr === "joy1" || expr === "joy2" || expr === "joy3") return "dance";
    if (expr === "idle") return "idle";
    if (expr === "despair2" || expr === "despair3") return "despair";
    if (expr === "despair1") return "despair1";
    if (expr === "anger") return "sad";
    if (expr === "shock") return "walk";
    return "sad";
  }
  function haruReactionAnim(expr) {
    if (expr === "joy1" || expr === "joy2" || expr === "joy3") return "dance";
    if (expr === "idle") return "idle";
    if (expr === "despair2" || expr === "despair3") return "despair";
    if (expr === "despair1") return "despair1";
    if (expr === "anger") return "sad";
    if (expr === "shock") return "walk";
    return "sad";
  }
  function lunaReactionAnim(expr) {
    if (expr === "joy1" || expr === "joy2" || expr === "joy3") return "dance";
    if (expr === "idle") return "idle";
    if (expr === "despair2" || expr === "despair3") return "despair";
    if (expr === "despair1") return "despair1";
    if (expr === "anger") return "sad";
    if (expr === "shock") return "idle";
    return "sad";
  }
  /* v9.6 — 하나(hana) 6모션: idle(!! 놀람 기본) · chill(선글라스+포도주스) · happy(밝은 미소=미니 팝) · sad(머리 감싸고 괴로움) · dance(무대 댄스) · despair(엎드려 좌절) */
  function hanaReactionAnim(expr) {
    if (expr === "joy1" || expr === "joy2" || expr === "joy3") return "dance";
    if (expr === "idle") return "idle";
    if (expr === "despair2" || expr === "despair3") return "despair";
    if (expr === "despair1") return "sad";
    if (expr === "anger") return "sad";
    if (expr === "shock") return "idle";
    return "sad";
  }
  /* v9.6 — 렌(ren) 6모션: idle(지도 들고 탐색) · chill(선글라스+포도주스) · dance(!! 신난 점프 댄스) · sad(분노 마크+울음) · despair1(머리 쥐고 멘붕) · despair(엎드려 좌절) */
  function renReactionAnim(expr) {
    if (expr === "joy1" || expr === "joy2" || expr === "joy3") return "dance";
    if (expr === "idle") return "idle";
    if (expr === "despair2" || expr === "despair3") return "despair";
    if (expr === "despair1") return "despair1";
    if (expr === "anger") return "sad";
    if (expr === "shock") return "idle";
    return "sad";
  }
  function spriteAnimFor(charId, expr, ctx) {
    if (!SPR_CHARS.includes(charId)) return "";
    ctx = ctx || {};
    if (ctx.motion && sprHas(charId, ctx.motion)) return ctx.motion;
    if (ctx.kind === "toll" && ctx.side === "owner") return sprHas(charId, "chill") ? "chill" : "";
    if (ctx.kind === "toll" && ctx.side === "payer") {
      if (charId === "daniel") return danielReactionAnim(expr);
      if (charId === "luna") return lunaReactionAnim(expr);
      if (charId === "haru") return haruReactionAnim(expr);
      if (charId === "jihu") return jihuReactionAnim(expr);
      if (charId === "hana") return hanaReactionAnim(expr);
      if (charId === "ren") return renReactionAnim(expr);
      return "";
    }
    if (ctx.kind === "single" || ctx.kind === "bankrupt") {
      if (charId === "daniel") return danielReactionAnim(expr);
      if (charId === "luna") return lunaReactionAnim(expr);
      if (charId === "haru") return haruReactionAnim(expr);
      if (charId === "jihu") return jihuReactionAnim(expr);
      if (charId === "hana") return hanaReactionAnim(expr);
      if (charId === "ren") return renReactionAnim(expr);
    }
    if (expr === "idle") return "idle";
    if (expr === "joy1" || expr === "joy2" || expr === "joy3") {
      if (ctx.kind === "pop") {
        if (charId === "hana") return "happy";
        if (charId === "daniel") return "walk";
        if (charId === "luna") return "dance";
        if (charId === "haru") return "dance";
        if (charId === "jihu") return "walk";
        if (charId === "ren") return "dance";
      }
      return "dance";
    }
    if (charId === "jihu") {
      if (expr === "despair2" || expr === "despair3") return "despair";
      if (expr === "despair1") return "despair1";
      if (expr === "anger") return "sad";
      if (expr === "shock") return "walk";
    }
    if (charId === "daniel") {
      if (expr === "despair2" || expr === "despair3") return "despair";
      if (expr === "despair1") return "despair1";
      if (expr === "anger") return "sad";
      if (expr === "shock") return "walk";
    }
    if (charId === "luna") {
      if (expr === "despair2" || expr === "despair3") return "despair";
      if (expr === "despair1") return "despair1";
      if (expr === "anger") return "sad";
      if (expr === "shock") return "idle";
    }
    if (charId === "haru") {
      if (expr === "despair2" || expr === "despair3") return "despair";
      if (expr === "despair1") return "despair1";
      if (expr === "anger") return "sad";
      if (expr === "shock") return "walk";
    }
    if (charId === "hana" || charId === "ren") {
      return charId === "hana" ? hanaReactionAnim(expr) : renReactionAnim(expr);
    }
    return "";
  }
  function jihuAnimFor(charId, expr, ctx) { return spriteAnimFor(charId, expr, ctx); }
  const SPR_EPOCH = Date.now();
  const SpriteAnim = (function () {
    let raf = 0, frozen = false, frozenAt = 0, reduce = false, seekMs = 0, frameOverride = null, observer = null, drawCount = 0;
    const imgs = {}, ready = {}, nodes = new Set(), log = [];
    try {
      const m = window.matchMedia("(prefers-reduced-motion: reduce)");
      reduce = m.matches;
      const onChange = () => { reduce = m.matches; drawAll(); };
      if (m.addEventListener) m.addEventListener("change", onChange);
      else if (m.addListener) m.addListener(onChange);
    } catch (e) {}
    function preload() {
      Object.keys(SPRITES).forEach((k) => {
        if (imgs[k]) return;
        const cfg = SPRITES[k];
        const im = new Image();
        im.decoding = "async";
        im.src = cfg.src;
        imgs[k] = im; ready[k] = false;
        const done = () => { if (!ready[k]) { ready[k] = true; drawAll(); } };
        try {
          if (im.decode) im.decode().then(done).catch(() => { if (im.complete && im.naturalWidth > 0) done(); });
          else im.onload = done;
        } catch (e) { im.onload = done; }
      });
    }
    function whenReady() {
      return Promise.all(Object.keys(SPRITES).map((k) => new Promise((res) => {
        if (!imgs[k]) { const im = new Image(); im.src = SPRITES[k].src; imgs[k] = im; }
        const im = imgs[k];
        if (ready[k]) return res(true);
        let fin = false;
        const ok = () => { if (fin) return; fin = true; ready[k] = true; res(true); };
        const bad = () => { if (fin) return; fin = true; res(false); };
        im.addEventListener("load", ok); im.addEventListener("error", bad);
        try { if (im.decode) im.decode().then(ok, bad); } catch (e) {}
        setTimeout(() => { if (!fin && im.complete && im.naturalWidth > 0) ok(); }, 2500);
      })));
    }
    function drawCell(ctx, img, idx, cfg) {
      const cell = cfg.cell, cols = cfg.cols;
      const sx = (idx % cols) * cell, sy = Math.floor(idx / cols) * cell;
      ctx.drawImage(img, sx, sy, cell, cell, 0, 0, 240, 240);
    }
    function computePos(node, now) {
      const cfg = SPRITES[node.key];
      if (frameOverride != null) return { idx: ((frameOverride % cfg.frames) + cfg.frames) % cfg.frames, frac: 0, elapsed: 0 };
      if (reduce) return { idx: 0, frac: 0, elapsed: 0 };
      const el = Math.max(0, now - node.t0 + seekMs);
      const pos = el / cfg.step;
      const fl = Math.floor(pos);
      return { idx: ((fl % cfg.frames) + cfg.frames) % cfg.frames, frac: pos - fl, elapsed: el };
    }
    /* v12.4 — 발열 최적화: 프레임(15f)은 160~200ms 마다만 바뀌는데 60fps rAF 로 매 프레임 240px 캔버스를 다시 그리던 것을
       "화면에 보이는 캔버스" · "프레임 인덱스/크로스페이드 알파(1/10 단위)가 실제로 바뀐 순간" 에만 그리도록 게이트.
        숨겨진 페인(로비 등 display:none)의 캔버스는 건너뛴다. (약 60fps → 12~18 draws/s) */
    function drawNode(node, now, force) {
      const cfg = SPRITES[node.key], img = imgs[node.key]; if (!cfg || !img) return;
      if (!ready[node.key] || !img.naturalWidth) return;
      if (!force) {
        if (!node.el.isConnected) return;
        if (node.el.getClientRects().length === 0) return;   /* display:none 페인 내부 — 보일 때 다시 그린다 */
      }
      const p = computePos(node, now || Date.now());
      const fadeStart = 1 - JIHU_XFADE;
      let fadeQ = 0, aFade = 0;
      if (p.frac > fadeStart && !reduce && frameOverride == null) {
        aFade = Math.min(1, (p.frac - fadeStart) / JIHU_XFADE);
        fadeQ = Math.round(aFade * 2);   /* v12.4 — 크로스페이드 알파를 2단계(≈50%→100%)로만 재도색: 프레임당 최대 3회 */
      }
      const sig = p.idx + ":" + fadeQ + ":" + (reduce ? 1 : 0) + ":" + (frameOverride == null ? "" : frameOverride);
      if (!force && node.sig === sig) return;
      node.sig = sig;
      drawCount++;   /* v12.4 — 실제 캔버스 재도색 횟수(발열 최적화 검증용) */
      const ctx = node.ctx;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, 240, 240);
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
      drawCell(ctx, img, p.idx, cfg);
      let nf = null;
      if (fadeQ > 0) {
        nf = (p.idx + 1) % cfg.frames;
        ctx.globalAlpha = aFade;
        drawCell(ctx, img, nf, cfg);
        ctx.globalAlpha = 1;
      }
      if (node.frame !== p.idx) {
        node.frame = p.idx; node.next = nf; node.frac = +p.frac.toFixed(3);
        log.push({ t: Date.now(), anim: node.key, where: node.where, frame: p.idx });
        if (log.length > 120) log.shift();
      } else { node.next = nf; node.frac = +p.frac.toFixed(3); }
      const ds = node.el.dataset;
      if (ds.jframe !== String(p.idx)) ds.jframe = String(p.idx);
      if (ds.jnext !== String(nf == null ? "" : nf)) ds.jnext = nf == null ? "" : String(nf);
    }
    function drawAll(force) {
      if (!nodes.size) return;
      const now = Date.now();
      nodes.forEach((n) => { if (n.el.isConnected) drawNode(n, now, force === true); });
    }
    function loop() {
      raf = 0;
      if (!nodes.size) return;
      if (!frozen && !reduce && !document.hidden) drawAll(false);
      if (nodes.size && !frozen && !reduce) raf = requestAnimationFrame(loop);
    }
    function kick() {
      if (raf || frozen || reduce) return;
      raf = requestAnimationFrame(loop);
    }
    function register(el) {
      if (!el || el._sprNode) return el && el._sprNode;
      const key = el.dataset && el.dataset.spr; if (!SPRITES[key]) return null;
      let ctx = null; try { ctx = el.getContext("2d"); } catch (e) {}
      if (!ctx) return null;
      const t0 = Number(el.dataset.t0 || 0) || 0;
      const node = { el, key: key, anim: key.split(":")[1], char: key.split(":")[0], ctx, t0: t0 || SPR_EPOCH, where: el.dataset.sprWhere || "", frame: -1, next: null, frac: 0 };
      el._sprNode = node; nodes.add(node);
      drawNode(node, Date.now(), true);
      kick();
      return node;
    }
    function unregister(el) {
      if (!el || !el._sprNode) return;
      nodes.delete(el._sprNode); el._sprNode = null;
    }
    function scan(root) {
      const r = root || document;
      if (r.querySelectorAll) r.querySelectorAll("canvas[data-spr]").forEach((el) => register(el));
      nodes.forEach((n) => { if (!n.el.isConnected) unregister(n.el); });
      kick();
    }
    function start() {
      if (observer) return;
      preload();
      try {
        observer = new MutationObserver((muts) => {
          let dirty = false;
          muts.forEach((m) => {
            m.addedNodes && m.addedNodes.forEach((nd) => { if (nd.nodeType === 1) { if (nd.matches && nd.matches("canvas[data-spr]")) { register(nd); dirty = true; } else if (nd.querySelectorAll) { nd.querySelectorAll("canvas[data-spr]").forEach((el) => { register(el); dirty = true; }); } } });
            m.removedNodes && m.removedNodes.forEach((nd) => { if (nd.nodeType === 1) { if (nd._sprNode) unregister(nd); else if (nd.querySelectorAll) nd.querySelectorAll("canvas[data-spr]").forEach((el) => unregister(el)); dirty = true; } });
          });
          if (dirty) { scan(); }
        });
        observer.observe(app, { childList: true, subtree: true });
      } catch (e) {}
      scan();
    }
    function stop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } }
    function freeze(on) {
      const next = !!on;
      if (next === frozen) return frozen;
      if (next) { frozen = true; frozenAt = Date.now(); if (raf) { cancelAnimationFrame(raf); raf = 0; } }
      else {
        const dt = frozenAt ? (Date.now() - frozenAt) : 0;
        frozen = false; frozenAt = 0;
        if (dt > 0) nodes.forEach((n) => { if (n.t0) n.t0 += dt; });
        drawAll(true); kick();
      }
      return frozen;
    }
    function seek(ms) { seekMs = Number(ms) || 0; drawAll(true); return seekMs; }
    function setFrame(n) { frameOverride = (n == null || isNaN(Number(n))) ? null : Number(n); drawAll(true); return frameOverride; }
    function state(charFilter) {
      const out = [];
      nodes.forEach((n) => {
        if (!n.el.isConnected) return;
        if (charFilter && n.char !== charFilter) return;
        const r = n.el.getBoundingClientRect();
        out.push({ key: n.key, char: n.char, anim: n.anim, where: n.where, frame: n.frame, next: n.next, frac: n.frac, t0: n.t0, ready: !!ready[n.key], src: SPRITES[n.key].src, frames: SPRITES[n.key].frames, w: Math.round(r.width), h: Math.round(r.height), visible: r.width > 0 && r.height > 0 });
      });
      return out;
    }
    function stats() {
      const loadedKeys = Object.keys(ready).filter((k) => ready[k]);
      return { running: !!raf, frozen: frozen, reduce: reduce, seekMs: seekMs, frameOverride: frameOverride, draws: drawCount, xfade: JIHU_XFADE, anims: SPRITES, loaded: loadedKeys.length, total: Object.keys(SPRITES).length,
        loadedByChar: SPR_CHARS.reduce((o, c) => { o[c] = loadedKeys.filter((k) => k.indexOf(c + ":") === 0).length; return o; }, {}), nodes: nodes.size, log: log.slice(-40) };
    }
    return { start, stop, scan, freeze, seek, setFrame, state, stats, whenReady, preload, drawAll, anims: SPRITES, reduce: () => reduce };
  })();
  const JihuAnim = { state: () => SpriteAnim.state("jihu"), stats: SpriteAnim.stats, whenReady: SpriteAnim.whenReady, freeze: SpriteAnim.freeze, seek: SpriteAnim.seek, setFrame: SpriteAnim.setFrame, scan: SpriteAnim.scan };
  function spriteCanvasHtml(charId, anim, opts) {
    const o = opts || {};
    const t0 = o.t0 == null ? 0 : Number(o.t0);
    const aria = o.aria || (CHARS[charId] ? CHARS[charId].name : "캐릭터");
    const key = charId + ":" + anim;
    return `<canvas class="jihu-canvas sprite-canvas${o.cls ? " " + o.cls : ""}" data-spr="${key}" data-t0="${t0}" data-spr-where="${escapeHtml(o.where || "")}" width="240" height="240" role="img" aria-label="${escapeHtml(aria)}"></canvas>`;
  }
  function jihuCanvasHtml(anim, opts) { return spriteCanvasHtml("jihu", anim, opts); }
  function charCanvasHtml(charId, anim, opts) { return spriteCanvasHtml(charId, anim, opts); }

  /* ============================================================
     💰 v8.7 — HUD 프로필 카드 보유 금액 롤링 카운터(MoneyRoller) + ±금액 플로팅 뱃지
       · 돈이 바뀌면 즉시 점프하지 않고 이전 표시값 → 새 값으로 0.55~0.95초 easeOutCubic 카운트업/다운
       · + 는 초록/금빛 글로우·살짝 확대 펄스, - 는 빨강 글로우·살짝 흔들림
       · 카드 금액 위에서 '+3,000G'(초록·금빛) / '-20,000G'(빨강) 뱃지가 둥실 떠오르며 페이드아웃
         (같은 플레이어에 연속 변화가 오면 뱃지 하나로 합산·재갱신 → 겹침 없음)
       · 효과음 moneyTick(SFX): + 는 상승 틱틱틱-띠링!, - 는 하강 톡톡툭 (전역 소리 끔 존중·동시 제한)
  ============================================================ */
  const MoneyRoller = (function () {
    const st = {};        /* pid -> { shown, from, to, t0, dur, dir, active, lastAt } */
    const els = {};       /* pid -> .tt-chip-money element */
    const badges = {};    /* pid -> { el, delta, dir, timer } */
    const pending = [];   /* [{ pid, delta, dir }] — HUD 재렌더 직후 뱃지 스폰 대기 */
    let raf = 0;
    const now = () => (window.performance && performance.now ? performance.now() : Date.now());
    const easeOutCubic = (p) => 1 - Math.pow(1 - p, 3);
    function fmtMoney(v) { return Math.max(0, Math.round(v)).toLocaleString("en-US") + "G"; }
    /* v8.9 — 0.95~1.25초 롤링(작은 금액 3,000G도 최소 0.95초) */
    function durFor(delta) {
      const a = Math.abs(delta) || 0;
      if (a >= 200000) return 1250;
      if (a >= 100000) return 1180;
      if (a >= 50000) return 1110;
      if (a >= 20000) return 1050;
      if (a >= 10000) return 1010;
      if (a >= 3000) return 970;
      return 950;
    }
    /* v8.9 — '촤를르르륵' 스텝 롤링: ~40ms 칸칸이 숫자가 구르도록 양자화한 easeOutCubic */
    function valAt(s, t) {
      if (!s) return 0;
      if (!s.active) return s.to;
      const p = Math.max(0, Math.min(1, (t - s.t0) / Math.max(1, s.dur)));
      if (p >= 1) return s.to;
      const steps = Math.max(8, Math.round(s.dur / 40));
      const q = Math.floor(p * steps) / steps;
      return s.from + (s.to - s.from) * easeOutCubic(q);
    }
    function chipCls(pid) {
      const s = st[pid];
      if (!s || !s.flashUntil) return "";
      if (now() >= s.flashUntil) { s.flashUntil = 0; return ""; }
      return s.flashDir > 0 ? " money-flash-up" : " money-flash-down";
    }
    function clearChipFlash(pid) {
      const s = st[pid]; if (s) s.flashUntil = 0;
      const el = curEl(pid); const chip = el && el.closest ? el.closest(".tt-chip") : null;
      if (chip) chip.classList.remove("money-flash-up", "money-flash-down");
    }
    function clearBadge(pid) {
      const b = badges[pid]; if (!b) return;
      clearTimeout(b.timer);
      if (b.el && b.el.parentNode) b.el.parentNode.removeChild(b.el);
      delete badges[pid];
    }
    function reset() {
      Object.keys(st).forEach((k) => delete st[k]);
      Object.keys(els).forEach((k) => delete els[k]);
      Object.keys(badges).forEach((k) => clearBadge(k));
      pending.length = 0;
      if (raf) { try { cancelAnimationFrame(raf); } catch (e) {} raf = 0; }
    }
    function curEl(pid) {
      const el = els[pid];
      if (el && !el.isConnected) { delete els[pid]; return null; }
      return el || null;
    }
    /* G의 각 플레이어 money를 이전 목표값과 비교 → 바뀌었으면 롤 시작 + 뱃지/사운드 예약 */
    function observe(G) {
      if (!G || !G.players) return;
      const t = now();
      (G.order || Object.keys(G.players)).forEach((pid) => {
        const p = G.players[pid]; if (!p) return;
        const m = Math.max(0, Math.round(Number(p.money) || 0));
        let s = st[pid];
        if (!s) { st[pid] = { shown: m, from: m, to: m, t0: 0, dur: 0, dir: 0, active: false, lastAt: 0, flashUntil: 0, flashDir: 0 }; return; }
        if (m === s.to && !(p.bankrupt && s.active)) return;
        if (p.bankrupt) {
          /* 파산: 숫자 대신 '파산' 표시 — 직전 목표값에서 0으로 줄었다면 뱃지·소리만 남긴다 */
          if (m !== s.to) {
            const d = m - s.to;
            pending.push({ pid: pid, delta: d, dir: -1 });
            if (d !== 0) { try { SFX.play("moneyTick", { dir: -1, dur: durFor(d), delta: d }); } catch (e) {} }
          }
          s.shown = m; s.from = m; s.to = m; s.active = false; s.dir = 0;
          return;
        }
        if (m === s.to) return;
        const cur = valAt(s, t);
        const delta = m - s.to;
        const dir = delta >= 0 ? 1 : -1;
        s.from = cur; s.to = m; s.t0 = t; s.dur = durFor(delta); s.dir = dir; s.active = true; s.shown = cur; s.lastAt = t;
        if (delta !== 0) {
          s.flashUntil = t + 700; s.flashDir = dir;
          pending.push({ pid: pid, delta: delta, dir: dir });
          try { SFX.play("moneyTick", { dir: dir, dur: s.dur, delta: delta }); } catch (e) {}
        }
      });
      kick();
    }
    function paint(pid, t) {
      const s = st[pid]; if (!s || !s.active) return;
      const el = curEl(pid);
      const p = Math.max(0, Math.min(1, (t - s.t0) / Math.max(1, s.dur)));
      const v = valAt(s, t);
      s.shown = v;
      if (p < 1) { if (el) el.textContent = fmtMoney(v); return; }
      /* 완료 */
      s.active = false; s.shown = s.to; s.from = s.to;
      clearChipFlash(pid);
      if (el) {
        el.textContent = fmtMoney(s.to);
        el.classList.remove("roll-up", "roll-down");
        const done = s.dir > 0 ? "roll-done-up" : "roll-done-down";
        el.classList.add(done);
        setTimeout(() => { try { el.classList.remove(done); } catch (e) {} }, 320);
      }
    }
    function anyActive(t) { return Object.keys(st).some((k) => st[k].active && t < st[k].t0 + st[k].dur); }
    function kick() {
      if (raf) return;
      raf = requestAnimationFrame(function loop() {
        raf = 0;
        const t = now();
        Object.keys(st).forEach((pid) => paint(pid, t));
        if (anyActive(t)) raf = requestAnimationFrame(loop);
      });
    }
    function fxLayer() {
      let layer = app.querySelector("#ttMoneyFx");
      if (!layer) {
        layer = document.createElement("div");
        layer.id = "ttMoneyFx"; layer.className = "tt-money-fx"; layer.setAttribute("aria-hidden", "true");
        app.appendChild(layer);
      }
      return layer;
    }
    function positionBadge(be, moneyEl) {
      const ar = app.getBoundingClientRect();
      const mr = moneyEl.getBoundingClientRect();
      const x = mr.left - ar.left + mr.width / 2;
      const y = mr.top - ar.top - 3;
      be.style.left = Math.round(x) + "px";
      be.style.top = Math.round(y) + "px";
    }
    function spawnBadge(pid, delta, dir) {
      if (!delta) return;
      const el = curEl(pid); if (!el) return;
      const host = el.closest(".tt-chip"); if (!host) return;
      /* v9.3 — 반응 중에는 리액션 뱃지(감정+±금액)가 이미 뜨므로 MoneyRoller 미니 뱃지를 겹쳐 띄우지 않는다(±금액 뱃지 중복 0) */
      if (host.classList.contains("reacting")) { clearBadge(pid); return; }
      let b = badges[pid];
      if (b) {
        /* 같은 플레이어 뱃지가 떠 있는 중이면 하나로 재갱신 → 겹침 없음
           (같은 방향이면 합산, 반대 방향이면 새 변화로 교체) */
        clearTimeout(b.timer);
        b.delta = (b.dir === dir) ? (b.delta + delta) : delta;
        b.dir = b.delta >= 0 ? 1 : -1;
        const be = b.el;
        be.className = "tt-money-float " + (b.dir > 0 ? "up" : "down");
        be.querySelector("b").textContent = (b.dir > 0 ? "+" : "-") + Math.abs(Math.round(b.delta)).toLocaleString("en-US") + "G";
        positionBadge(be, el);
        void be.offsetWidth;
        be.classList.add("go");
        b.timer = setTimeout(() => clearBadge(pid), 1500);
        return;
      }
      const layer = fxLayer();
      const be = document.createElement("span");
      be.className = "tt-money-float " + (dir > 0 ? "up" : "down");
      be.dataset.moneyBadge = pid;
      be.innerHTML = "<b>" + ((dir > 0 ? "+" : "-") + Math.abs(Math.round(delta)).toLocaleString("en-US") + "G") + "</b>";
      layer.appendChild(be);
      positionBadge(be, el);
      void be.offsetWidth;
      be.classList.add("go");
      const timer = setTimeout(() => clearBadge(pid), 1500);
      badges[pid] = { el: be, delta: delta, dir: dir, timer: timer };
    }
    /* HUD innerHTML 재구성 직후: 금액 엘리먼트 재바인딩 + 대기 중 뱃지 스폰 + 롤 시작 */
    function bind(hud) {
      if (!hud) return;
      const t = now();
      hud.querySelectorAll(".tt-chip-money[data-money-pid]").forEach((el) => {
        const pid = el.dataset.moneyPid;
        const s = st[pid]; if (!s) return;
        els[pid] = el;
        /* v9.3 — 리액션 팝아웃이 뜬 카드에는 미니 ±금액 뱃지를 남기지 않는다 */
        const host = el.closest ? el.closest(".tt-chip") : null;
        if (host && host.classList.contains("reacting")) { clearBadge(pid); }
        if (s.active) {
          el.textContent = fmtMoney(valAt(s, t));
          el.classList.add(s.dir > 0 ? "roll-up" : "roll-down");
        }
      });
      if (pending.length) {
        const items = pending.splice(0, pending.length);
        items.forEach((it) => spawnBadge(it.pid, it.delta, it.dir));
      }
      kick();
    }
    function text(pid, money) {
      const s = st[pid];
      if (!s) return fmtMoney(money);
      return fmtMoney(valAt(s, now()));
    }
    function cls(pid) {
      const s = st[pid];
      if (!s || !s.active) return "";
      return s.dir > 0 ? " roll-up" : " roll-down";
    }
    function state() {
      const t = now();
      const players = {};
      Object.keys(st).forEach((k) => {
        const s = st[k];
        players[k] = { shown: Math.round(valAt(s, t)), from: Math.round(s.from), to: Math.round(s.to), dir: s.dir,
          active: !!(s.active && t < s.t0 + s.dur), dur: s.dur,
          progress: s.active ? +Math.max(0, Math.min(1, (t - s.t0) / Math.max(1, s.dur))).toFixed(3) : 1, lastAt: Math.round(s.lastAt || 0),
          flash: !!(s.flashUntil && t < s.flashUntil), flashDir: s.flashDir || 0 };
      });
      const bd = Object.keys(badges).map((k) => {
        const b = badges[k];
        const el = b.el;
        const r = el ? el.getBoundingClientRect() : null;
        return { pid: k, delta: b.delta, dir: b.dir, text: el ? el.textContent : "", cls: el ? el.className : "",
          rect: r ? { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), op: +(Number(el ? getComputedStyle(el).opacity : 0) || 0).toFixed(2) } : null };
      });
      return { now: Math.round(t), players: players, badges: bd, bound: Object.keys(els).filter((k) => els[k] && els[k].isConnected).length,
        texts: Object.keys(els).reduce((o, k) => { o[k] = els[k] && els[k].isConnected ? els[k].textContent : null; return o; }, {}) };
    }
    return { observe, bind, text, cls, chipCls, reset, state };
  })();
  const fmt = (n) => Math.max(0, Math.round(n)).toLocaleString("en-US") + "G";
  const josaRo = (word) => { const c = word.charCodeAt(word.length - 1) - 0xac00; return (c % 28 === 0 || c % 28 === 8) ? "로" : "으로"; };
  /* v8.6 — 받침 자동 판별: "오사카을(를)" 대신 "오사카를", "서울을", "파리를" */
  function hasBatchim(word) {
    const w = String(word || "").trim();
    if (!w) return false;
    const code = w.charCodeAt(w.length - 1);
    if (code < 0xac00 || code > 0xd7a3) return false;   /* 한글 음절이 아니면 받침 없음 취급 */
    return (code - 0xac00) % 28 !== 0;
  }
  function josa(word, pair) {
    const [withB, withoutB] = String(pair || "을|를").split("|");
    return hasBatchim(word) ? withB : withoutB;
  }
  const josaEul = (w) => josa(w, "을|를");
  const josaEun = (w) => josa(w, "은|는");
  const josaI = (w) => josa(w, "이|가");
  const josaGwa = (w) => josa(w, "과|와");
  const fmtN = (n) => Math.round(n).toLocaleString("en-US");
  const sleep = (ms) => new Promise((r) => setTimeout(r, window.__ttFast ? Math.min(ms, 4) : ms));
  const rnd = (n) => Math.floor(Math.random() * n);
  const shuffle = (a) => { const arr = a.slice(); for (let i = arr.length - 1; i > 0; i--) { const j = rnd(i + 1); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
  const charOf = (p) => CHARS[p && p.charId] || CHARS.jihu;

  /* v7.2 — 지역(라인) 독점 판정: 같은 group 도시를 전부 소유 */
  function groupCityIds(g) { return CITY_IDS.filter((i) => TILES[i].group === g); }
  function ownsWholeGroup(p, g) { if (!p || !G) return false; return groupCityIds(g).every((i) => G.tiles[i].owner === p.id); }
  function ownedGroups(p) { if (!p || !G) return []; return Object.keys(GROUPS).filter((g) => ownsWholeGroup(p, g)); }
  function newlyOwnedGroups(p, before) { return ownedGroups(p).filter((g) => !(before || []).includes(g)); }

  /* ============================================================
     v9.8 — 독점 ×3 · 피버 라운드 · 강제 인수 · 담보 대출 · 우정 동맹 헬퍼
  ============================================================ */
  function isFeverRound() { return !!(G && FEVER_ROUNDS.includes(G.round)); }
  function takeoverCost(idx) {
    if (!G || !TILES[idx] || TILES[idx].type !== "city") return 0;
    const st = G.tiles[idx];
    return Math.round((cityValue(TILES[idx].price, st.level) * TAKEOVER_MULT) / 100) * 100;
  }
  function loanOfferOf(idx) {
    if (!G || !TILES[idx] || TILES[idx].type !== "city") return 0;
    const st = G.tiles[idx];
    if (!st || !st.owner || st.collateral) return 0;
    return Math.round((cityValue(TILES[idx].price, st.level) * LOAN_PCT) / 100) * 100;
  }
  function playerDebt(p) {
    if (!G || !p) return 0;
    let d = 0;
    for (const i of CITY_IDS) { const t = G.tiles[i]; if (t.owner === p.id && t.collateral) d += t.collateral.repay; }
    return d;
  }
  function playerDebtTurns(p) {
    if (!G || !p) return 0;
    let tmin = 0;
    for (const i of CITY_IDS) { const t = G.tiles[i]; if (t.owner === p.id && t.collateral) { const tl = t.collateral.turnsLeft; if (!tmin || tl < tmin) tmin = tl; } }
    return tmin;
  }
  function takeLoan(p, idx) {
    if (!G || !p || p.bankrupt) return false;
    const st = G.tiles[idx];
    if (!st || st.owner !== p.id || st.collateral) return false;
    const amount = loanOfferOf(idx);
    if (amount <= 0) return false;
    st.collateral = { pid: p.id, amount: amount, repay: Math.round((amount * (1 + LOAN_INTEREST)) / 100) * 100, turnsLeft: LOAN_TURNS, at: Date.now() };
    p.money += amount;
    pushLog(`🏦 ${p.name}, ${TILES[idx].name} 담보로 ${fmt(amount)} 대출! (${LOAN_TURNS}턴 안에 ${fmt(st.collateral.repay)} 상환)`);
    setEmotion(p, "joy"); fx("coinGain");
    return true;
  }
  function repayLoan(p, idx) {
    if (!G || !p || p.bankrupt) return false;
    const st = G.tiles[idx];
    const c = st && st.collateral;
    if (!c || c.pid !== p.id) return false;
    if (p.money < c.repay) return false;
    p.money -= c.repay; st.collateral = null;
    pushLog(`🏦 ${p.name}, ${TILES[idx].name} 담보 대출 ${fmt(c.repay)} 상환 완료! 담보 해제!`);
    setEmotion(p, "joy"); fx("coinGain");
    return true;
  }
  /* 라운드가 넘어갈 때: 우정 동맹 턴 감소 · 담보 대출 기한 감소/만기 은행 압류 */
  function advanceAlliancesAndLoans() {
    if (!G) return;
    for (const id of G.order) {
      const p = G.players[id]; if (!p) continue;
      if (p.ally && p.ally.turns > 0) {
        p.ally.turns -= 1;
        if (p.ally.turns <= 0) { p.ally = null; }
      }
    }
    const seizedOwners = new Set();
    for (const i of CITY_IDS) {
      const t = G.tiles[i]; if (!t.collateral) continue;
      t.collateral.turnsLeft -= 1;
      if (t.collateral.turnsLeft <= 0) {
        const cp = G.players[t.collateral.pid];
        t.owner = null; t.level = 0; t.tollMult = 1; t.festivalMult = 1; t.festivalTurns = 0; t.collateral = null;
        pushLog(`🏦 은행 압류! ${cp ? cp.name + "의 " : ""}${TILES[i].name}${josaEun(TILES[i].name)} 담보 대출을 갚지 못해 빈 땅이 되었습니다.`);
        if (cp) { setEmotion(cp, "despair"); seizedOwners.add(cp.id); }
        fx("disappoint");
      }
    }
    if (seizedOwners.size) publish();
  }
  /* 대지진 4방향 줄 */
  const QUAKE_LINES = [
    { id: "top", icon: "⬆️", label: "윗 줄", ids: CITY_IDS.filter((i) => TILES[i].r === 0) },
    { id: "bottom", icon: "⬇️", label: "아랫 줄", ids: CITY_IDS.filter((i) => TILES[i].r === 8) },
    { id: "left", icon: "⬅️", label: "왼쪽 줄", ids: CITY_IDS.filter((i) => TILES[i].c === 0) },
    { id: "right", icon: "➡️", label: "오른쪽 줄", ids: CITY_IDS.filter((i) => TILES[i].c === 9) },
  ];

  /* ============================================================
     🔊 WebAudio 효과음 15종 — 소리 끔(window.__win98Muted) 존중
  ============================================================ */
  const SFX = (function () {
    let ac = null, master = null;
    const log = [];
    let lastSound = "";
    let lastMoneyTickAt = 0, moneyTickBusyUntil = 0;   /* v8.7 — 동기화 코인 카운트 틱 쿨다운 */
    const isMuted = () => !!window.__win98Muted;
    function ensure() {
      if (ac) return ac;
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        ac = new AC();
        master = ac.createGain(); master.gain.value = 0.5; master.connect(ac.destination);
      } catch { ac = null; }
      return ac;
    }
    function unlock() {
      const c = ensure();
      if (c && c.state === "suspended") { try { c.resume(); } catch {} }
    }
    function env(g, t0, a, d, peak, end) {
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(peak, t0 + a);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0001, end == null ? 0.0001 : end), t0 + a + d);
    }
    function tone(t0, freq, dur, opt) {
      const c = ac; if (!c) return;
      const o = opt || {};
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = o.type || "sine";
      osc.frequency.setValueAtTime(freq, t0);
      if (o.to) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.to), t0 + (o.slide || dur));
      let node = osc;
      if (o.lp) { const f = c.createBiquadFilter(); f.type = "lowpass"; f.frequency.setValueAtTime(o.lp, t0); if (o.lpTo) f.frequency.exponentialRampToValueAtTime(o.lpTo, t0 + dur); f.Q.value = o.q || 1; osc.connect(f); node = f; }
      node.connect(g); g.connect(master);
      const pk = o.gain == null ? 0.18 : o.gain;
      env(g, t0, o.attack == null ? 0.008 : o.attack, dur, pk, o.end);
      if (o.vib) {
        const l = c.createOscillator(), lg = c.createGain();
        l.frequency.value = o.vibRate || 6; lg.gain.value = o.vib;
        l.connect(lg); lg.connect(osc.frequency); l.start(t0); l.stop(t0 + dur + 0.3);
      }
      osc.start(t0); osc.stop(t0 + dur + 0.25);
    }
    function noise(t0, dur, opt) {
      const c = ac; if (!c) return;
      const o = opt || {};
      const len = Math.max(1, Math.floor(c.sampleRate * dur));
      const buf = c.createBuffer(1, len, c.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = c.createBufferSource(); src.buffer = buf;
      const f = c.createBiquadFilter(); f.type = o.type || "bandpass"; f.frequency.setValueAtTime(o.freq || 1800, t0); f.Q.value = o.q || 1.2;
      if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t0 + dur);
      const g = c.createGain(); env(g, t0, 0.004, dur, o.gain == null ? 0.15 : o.gain, 0.0001);
      src.connect(f); f.connect(g); g.connect(master);
      src.start(t0);
    }
    const note = { C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0, B5: 987.77, C6: 1046.5, D6: 1174.66, E6: 1318.51, G6: 1567.98, A6: 1760.0, C7: 2093.0 };

    const LIB = {
      /* 1. 게임 시작 — 밝은 상승 팡파레 */
      start() {
        const t = ac.currentTime + 0.02;
        [note.C5, note.E5, note.G5, note.C6].forEach((f, i) => tone(t + i * 0.09, f, 0.22, { type: "triangle", gain: 0.22 }));
        tone(t + 0.36, note.C6, 0.65, { type: "triangle", gain: 0.2 });
        tone(t + 0.36, note.E6, 0.65, { type: "sine", gain: 0.14 });
        tone(t + 0.36, note.G5, 0.65, { type: "sine", gain: 0.12 });
        noise(t + 0.36, 0.35, { freq: 5200, q: 1.5, gain: 0.06 });
      },
      /* 2. 출발지 통과 — 경쾌한 두 번 종 */
      passGo() {
        const t = ac.currentTime + 0.01;
        tone(t, note.E6, 0.14, { type: "triangle", gain: 0.2 });
        tone(t + 0.12, note.A6, 0.26, { type: "triangle", gain: 0.2 });
        tone(t + 0.12, note.C6, 0.26, { type: "sine", gain: 0.12 });
        noise(t + 0.1, 0.22, { freq: 6000, q: 0.8, gain: 0.05 });
        tone(t + 0.3, note.E6, 0.18, { type: "sine", gain: 0.12 });
      },
      /* 3. 주사위 — v7.3: 합성음 대신 CC0 실녹음(throw → land-wood) 재생 */
      dice() {
        playDiceSequence();
      },
      /* 4. 말 한 칸 이동 — 가벼운 나무 말 톡 */
      hop() {
        const t = ac.currentTime + 0.005;
        tone(t, 620, 0.055, { type: "sine", to: 880, gain: 0.16 });
        tone(t, 300, 0.03, { type: "triangle", gain: 0.08 });
      },
      /* 5. 도시 구매 */
      buy() {
        const t = ac.currentTime + 0.01;
        tone(t, note.G5, 0.1, { type: "triangle", gain: 0.2 });
        tone(t + 0.09, note.C6, 0.16, { type: "triangle", gain: 0.2 });
        tone(t + 0.18, note.E6, 0.24, { type: "triangle", gain: 0.18 });
        noise(t + 0.16, 0.25, { freq: 6500, q: 1.0, gain: 0.05 });
      },
      /* 6. 건설·업그레이드 — 레벨이 높을수록 풍성한 화음 */
      build(extra) {
        const lv = (extra && extra.level) || 1;
        const t = ac.currentTime + 0.01;
        const seq = lv >= 3 ? [note.C5, note.E5, note.G5, note.C6, note.E6, note.G6] : lv === 2 ? [note.E5, note.G5, note.C6, note.E6] : [note.C5, note.G5, note.C6];
        seq.forEach((f, i) => tone(t + i * 0.065, f, 0.16, { type: "triangle", gain: 0.16 }));
        const end = t + seq.length * 0.065;
        if (lv >= 3) { [note.C6, note.E6, note.G6, note.C5].forEach((f) => tone(end, f, 0.6, { type: "triangle", gain: 0.12 })); noise(end, 0.5, { freq: 7000, q: 0.7, gain: 0.07 }); }
        else if (lv === 2) { [note.C6, note.G5].forEach((f) => tone(end, f, 0.4, { type: "triangle", gain: 0.12 })); }
        noise(end - 0.05, 0.18, { freq: 2600, q: 1.2, gain: 0.09 });
      },
      /* 7. 통행료 받기·보너스 — 반짝이는 코인 아르페지오 */
      coinGain() {
        const t = ac.currentTime + 0.01;
        [note.B5, note.D6, note.F5 * 2, note.B5 * 2].forEach((f, i) => tone(t + i * 0.055, f, 0.16, { type: "triangle", gain: 0.16 }));
        noise(t + 0.05, 0.25, { freq: 7500, q: 0.8, gain: 0.05 });
      },
      /* 8. 통행료 지불 */
      coinLoss() {
        const t = ac.currentTime + 0.01;
        tone(t, note.E5, 0.09, { type: "triangle", gain: 0.16 });
        tone(t + 0.08, note.C5, 0.09, { type: "triangle", gain: 0.15 });
        tone(t + 0.16, note.A4, 0.14, { type: "triangle", gain: 0.14 });
        noise(t, 0.06, { freq: 2400, q: 2, gain: 0.06 });
      },
      /* 9. 세금 — 묵직한 하강 짤랑 */
      tax() {
        const t = ac.currentTime + 0.01;
        tone(t, note.D5, 0.1, { type: "square", lp: 1400, gain: 0.13 });
        tone(t + 0.1, note.A4, 0.12, { type: "square", lp: 1200, gain: 0.13 });
        tone(t + 0.22, note.D4, 0.3, { type: "triangle", gain: 0.2 });
        noise(t, 0.08, { freq: 700, q: 1.2, gain: 0.1 });
      },
      /* 10. 실망·절망 — 만화식 와와와~ 와아아아 추락 트롬본 */
      disappoint() {
        const t = ac.currentTime + 0.02;
        const freqs = [293.66, 277.18, 261.63, 220.0];
        const durs = [0.26, 0.26, 0.28, 0.9];
        let at = t;
        for (let i = 0; i < 4; i++) {
          const f = freqs[i], d = durs[i];
          tone(at, f, d, { type: "sawtooth", lp: 1100, lpTo: i === 3 ? 320 : 800, gain: 0.14, vib: i === 3 ? 5 : 0, vibRate: 6.5, attack: 0.03 });
          tone(at, f / 2, d, { type: "triangle", gain: 0.1, attack: 0.03 });
          at += d + (i === 3 ? 0 : 0.035);
        }
        tone(at, 196.0, 0.5, { type: "sawtooth", lp: 300, gain: 0.09, attack: 0.05 });
      },
      /* 11. 찬스 카드 뒤집기 — 사각 스윕 + 미스터리 트윙클 */
      chance() {
        const t = ac.currentTime + 0.01;
        noise(t, 0.16, { freq: 900, to: 4200, q: 1.0, gain: 0.16 });
        tone(t + 0.14, note.G5, 0.12, { type: "triangle", gain: 0.14 });
        tone(t + 0.24, note.A5, 0.12, { type: "triangle", gain: 0.14 });
        tone(t + 0.34, note.D6, 0.3, { type: "triangle", gain: 0.14, vib: 6, vibRate: 9 });
      },
      /* 12. 세계여행 — 공기 가득 상승 스윕 */
      travel() {
        const t = ac.currentTime + 0.01;
        tone(t, 340, 0.5, { type: "sine", to: 1300, slide: 0.45, gain: 0.16 });
        tone(t + 0.05, 510, 0.45, { type: "triangle", to: 1700, slide: 0.4, gain: 0.08 });
        noise(t, 0.55, { freq: 700, to: 3200, q: 0.7, gain: 0.1 });
        tone(t + 0.48, note.E6, 0.2, { type: "sine", gain: 0.12 });
      },
      /* 13. 행운상자·잭팟 — 축포 팡파레 + 코인 */
      jackpot() {
        const t = ac.currentTime + 0.01;
        [note.C6, note.E6, note.G6, note.C7].forEach((f, i) => tone(t + i * 0.075, f, 0.2, { type: "triangle", gain: 0.2 }));
        tone(t + 0.32, note.C7, 0.7, { type: "triangle", gain: 0.16 });
        tone(t + 0.32, note.G6, 0.7, { type: "triangle", gain: 0.14 });
        tone(t + 0.32, note.E6, 0.7, { type: "triangle", gain: 0.14 });
        for (let i = 0; i < 6; i++) tone(t + 0.35 + i * 0.06, 2400 + Math.random() * 1600, 0.1, { type: "sine", gain: 0.07 });
        noise(t + 0.3, 0.5, { freq: 6500, q: 0.6, gain: 0.08 });
      },
      /* 14. 최종 우승 — 당당한 승리 팡파레 */
      win() {
        const t = ac.currentTime + 0.02;
        const lead = [[note.G4, 0.16], [note.C5, 0.16], [note.E5, 0.16], [note.G5, 0.3], [note.E6, 0.18], [note.G5, 0.18]];
        let at = t;
        lead.forEach(([f, d]) => { tone(at, f, d, { type: "sawtooth", lp: 2400, gain: 0.13, attack: 0.02 }); tone(at, f, d, { type: "triangle", gain: 0.14 }); at += d * 0.92; });
        [note.C6, note.E6, note.G6, note.C7, note.C5].forEach((f) => tone(at, f, 1.1, { type: "triangle", gain: 0.14 }));
        [note.C5, note.G4].forEach((f) => tone(at, f, 1.1, { type: "sawtooth", lp: 1500, gain: 0.08 }));
        noise(at, 0.9, { freq: 7000, q: 0.6, gain: 0.07 });
        for (let i = 0; i < 8; i++) tone(at + 0.1 + i * 0.08, 2200 + Math.random() * 1800, 0.12, { type: "sine", gain: 0.06 });
      },
      /* 내부 보조: 휴식 */
      rest() {
        const t = ac.currentTime + 0.01;
        tone(t, note.A4, 0.25, { type: "sine", to: note.E4, gain: 0.12 });
        tone(t + 0.2, note.E4, 0.4, { type: "sine", gain: 0.1, vib: 4, vibRate: 4 });
      },
      /* 17. v8.3 — 황금 빛기둥 강림 + LEVEL UP! 임팩트 (소환 스웰 → 꽂히는 붐 → 반짝 상승 화음) · 음성보다 낮게 */
      levelupBeam() {
        const t = ac.currentTime + 0.02;
        /* 빛기둥이 하늘에서 떨어지는 스웰 (0.34→0.64s) */
        noise(t + 0.34, 0.30, { type: "bandpass", freq: 520, to: 3200, q: 0.9, gain: 0.06 });
        tone(t + 0.34, 196, 0.30, { type: "sine", to: 660, slide: 0.27, gain: 0.07, attack: 0.1 });
        /* 바닥 꽂힘 (t+0.63s) — 낮은 붐 + 짧은 섬광 */
        tone(t + 0.63, 98, 0.42, { type: "sine", to: 42, slide: 0.34, gain: 0.26, attack: 0.006 });
        tone(t + 0.63, 196, 0.2, { type: "triangle", to: 98, slide: 0.16, gain: 0.1 });
        noise(t + 0.63, 0.22, { type: "bandpass", freq: 2400, to: 420, q: 0.7, gain: 0.09 });
        noise(t + 0.64, 0.4, { type: "highpass", freq: 5200, q: 0.5, gain: 0.035 });
        /* LEVEL UP! 반짝임 (t+0.90s) — 밝은 화음 + 별가루 */
        [note.C6, note.E6, note.G6, note.C7].forEach((f, i) => tone(t + 0.9 + i * 0.05, f, 0.22 + i * 0.06, { type: "triangle", gain: 0.075 }));
        [note.G5, note.C6].forEach((f) => tone(t + 0.92, f, 0.55, { type: "sine", gain: 0.05 }));
        for (let i = 0; i < 5; i++) tone(t + 1.04 + i * 0.07, 2300 + Math.random() * 1500, 0.1, { type: "sine", gain: 0.028 });
      },
      /* 16. v7.7 — 메뉴 버튼 '뽁!' (둥근 나무 방울이 톡 튀는 소리 + 살짝 늦게 따라오는 작은 뽁뽁) */
      pop() {
        const t = ac.currentTime + 0.004;
        /* 뽁! — 사인 320→680Hz 짧은 상승 스윕 */
        tone(t, 320, 0.085, { type: "sine", to: 680, slide: 0.05, gain: 0.34, attack: 0.003 });
        /* 몸통 — 부드러운 삼각파 저역 */
        tone(t, 150, 0.06, { type: "triangle", to: 290, slide: 0.05, gain: 0.11, attack: 0.004 });
        /* 반짝 2차 하모닉 */
        tone(t + 0.01, 660, 0.04, { type: "sine", to: 1040, slide: 0.03, gain: 0.09, attack: 0.002 });
        noise(t, 0.018, { type: "bandpass", freq: 950, q: 1.4, gain: 0.045 });
        /* 뽁뽁 — 살짝 늦게 따라오는 작은 두 번째 뽁 */
        tone(t + 0.072, 390, 0.06, { type: "sine", to: 760, slide: 0.042, gain: 0.2, attack: 0.003 });
      },
      /* 18. v8.7 — 보유 금액 롤링 카운트 효과음: + 는 상승 '틱-틱-틱-띠링!' / - 는 하강 '톡-톡-툭' */
      moneyTick(extra) {
        const o = extra || {};
        const dir = (o.dir == null ? 1 : Number(o.dir)) >= 0 ? 1 : -1;
        const durMs = Math.max(900, Math.min(1250, Number(o.dur) || 1000));
        const ms = Date.now();
        /* 멀티 소리 난무 방지: 한 번에 한 시퀀스 + 전역 110ms 쿨다운 (같은 순간 통행료 ±동시에도 하나만) */
        if (ms < moneyTickBusyUntil || ms - lastMoneyTickAt < 110) return false;
        lastMoneyTickAt = ms;
        moneyTickBusyUntil = ms + Math.round(durMs * 0.28);
        const c = ac; if (!c) return false;
        /* v8.9 — 롤링 시작과 같은 순간(t0)부터 숫자가 구르는 내내 틱이 따라가고, 롤이 끝나는 순간 '띠링!'/'툭' */
        const t0 = c.currentTime + 0.02;
        const dur = durMs / 1000;
        const finishAt = t0 + Math.max(0.5, dur - 0.16);
        const span = Math.max(0.2, finishAt - t0 - 0.08);
        if (dir > 0) {
          /* + : 또렷한 상승 9틱 + 롤 종료 순간 밝은 '띠링!' 피니시 */
          const ticks = 9;
          for (let i = 0; i < ticks; i++) {
            const p = i / (ticks - 1);
            const f = 1046.5 * Math.pow(2, p * 0.86);   /* C6 → ~C7 상승 */
            const at = t0 + p * span;
            tone(at, f, 0.06, { type: "triangle", gain: 0.13, attack: 0.002 });
            tone(at, f * 2.0, 0.04, { type: "sine", gain: 0.05, attack: 0.002 });
            noise(at, 0.022, { type: "highpass", freq: 5200, q: 0.8, gain: 0.03 });
          }
          tone(finishAt, note.E6 * 2, 0.38, { type: "triangle", gain: 0.15, attack: 0.004 });    /* ~2637Hz 띠링 */
          tone(finishAt, note.B5 * 2, 0.38, { type: "sine", gain: 0.09 });
          tone(finishAt + 0.05, note.E6 * 3, 0.24, { type: "sine", gain: 0.05 });
          noise(finishAt, 0.28, { type: "highpass", freq: 6800, q: 0.7, gain: 0.035 });
        } else {
          /* - : 또렷한 하강 7틱 '톡-톡-…' + 롤 종료 순간 낮은 '툭' */
          const ticks = 7;
          for (let i = 0; i < ticks; i++) {
            const p = i / (ticks - 1);
            const f = 720 * Math.pow(2, -p * 0.72);
            const at = t0 + p * span;
            tone(at, f, 0.07, { type: "triangle", lp: 1500, gain: 0.12 - p * 0.02, attack: 0.003 });
            tone(at, f * 0.5, 0.055, { type: "sine", gain: 0.06, attack: 0.004 });
            noise(at, 0.026, { type: "bandpass", freq: 760 - p * 280, q: 1.4, gain: 0.03 });
          }
          tone(finishAt, 190, 0.16, { type: "sine", to: 120, slide: 0.12, gain: 0.14, attack: 0.004 });
          noise(finishAt, 0.06, { type: "bandpass", freq: 420, q: 1.2, gain: 0.05 });
        }
      },
      /* 19. v9.8 — 🚀 미사일 발사: 슝— 상승하는 발사음 + 우우웅 */
      missile() {
        const t = ac.currentTime + 0.01;
        noise(t, 0.62, { type: "bandpass", freq: 380, to: 2800, q: 0.9, gain: 0.16 });
        tone(t, 110, 0.66, { type: "sawtooth", lp: 900, lpTo: 2400, to: 520, slide: 0.6, gain: 0.16, attack: 0.02 });
        tone(t + 0.05, 220, 0.6, { type: "triangle", to: 880, slide: 0.55, gain: 0.08, attack: 0.03 });
      },
      /* 20. v9.8 — 💥 폭발 (WebAudio 깔끔한 저음 붐 + 노이즈 버스트 + 파편)
         · 1차 저역 부밍(180→38Hz) · 2차 밴드패스 폭풍 · 3차 유리 파편 같은 하이 틱들 */
      explosion() {
        const t = ac.currentTime + 0.01;
        tone(t, 180, 0.72, { type: "sine", to: 38, slide: 0.55, gain: 0.42, attack: 0.004 });
        tone(t, 90, 0.5, { type: "triangle", to: 30, slide: 0.4, gain: 0.22, attack: 0.006 });
        noise(t, 0.36, { type: "bandpass", freq: 1300, to: 180, q: 0.7, gain: 0.3 });
        noise(t + 0.02, 0.95, { type: "lowpass", freq: 900, to: 140, q: 0.5, gain: 0.2 });
        noise(t + 0.06, 0.5, { type: "highpass", freq: 2400, q: 0.6, gain: 0.09 });
        for (let i = 0; i < 5; i++) noise(t + 0.12 + i * 0.07, 0.08, { type: "bandpass", freq: 3200 - i * 380, q: 2.2, gain: 0.055 });
      },
      /* 21. v9.8 — 🌀 대지진: 낮게 울리는 지면 럼블 */
      quake() {
        const t = ac.currentTime + 0.01;
        noise(t, 1.05, { type: "lowpass", freq: 190, to: 60, q: 0.8, gain: 0.32 });
        tone(t, 62, 1.0, { type: "sine", to: 34, slide: 0.9, gain: 0.26, attack: 0.02 });
        tone(t + 0.08, 96, 0.85, { type: "triangle", to: 48, slide: 0.75, gain: 0.12, attack: 0.02, vib: 14, vibRate: 11 });
        for (let i = 0; i < 4; i++) noise(t + i * 0.2, 0.12, { type: "bandpass", freq: 1600 - i * 240, q: 1.8, gain: 0.05 });
      },
      /* 22. v9.8 — 🎭 소매치기: 살금 슈윙 + 짤랑 */
      steal() {
        const t = ac.currentTime + 0.01;
        noise(t, 0.16, { type: "bandpass", freq: 2600, to: 900, q: 1.4, gain: 0.14 });
        tone(t + 0.1, note.G5, 0.09, { type: "triangle", gain: 0.14 });
        tone(t + 0.17, note.C6, 0.12, { type: "triangle", gain: 0.14 });
        tone(t + 0.24, note.E6, 0.18, { type: "triangle", gain: 0.12 });
        noise(t + 0.2, 0.2, { freq: 6800, q: 0.9, gain: 0.05 });
      },
      /* 23. v9.8 — 🛡️ 황금 보호막: 반짝 방패 튕김 */
      shield() {
        const t = ac.currentTime + 0.01;
        tone(t, note.E6, 0.16, { type: "triangle", gain: 0.16 });
        tone(t + 0.06, note.B6, 0.2, { type: "sine", gain: 0.13 });
        tone(t + 0.12, note.E7, 0.3, { type: "sine", gain: 0.09 });
        noise(t, 0.24, { freq: 7200, q: 0.8, gain: 0.05 });
      },
      /* 24. v10.3 — ⚡ 필살기 발동: 서브베이스 지진 굉음 + 에너지 폭발 + 금속 임팩트 (필살기 보이스보다 낮게) */
      ult() {
        const t = ac.currentTime + 0.01;
        /* 서브베이스 지진 굉음 */
        tone(t, 68, 1.3, { type: "sine", to: 26, slide: 1.15, gain: 0.4, attack: 0.02 });
        tone(t, 104, 1.05, { type: "triangle", to: 40, slide: 0.95, gain: 0.2, attack: 0.02, vib: 16, vibRate: 12 });
        noise(t, 1.4, { type: "lowpass", freq: 260, to: 70, q: 0.8, gain: 0.3 });
        /* 에너지 폭발 스윕 */
        noise(t + 0.06, 0.5, { type: "bandpass", freq: 520, to: 4200, q: 0.8, gain: 0.22 });
        noise(t + 0.10, 0.65, { type: "highpass", freq: 3600, q: 0.6, gain: 0.08 });
        /* 상승 차지 + 금속 임팩트 화음 */
        tone(t + 0.08, 220, 0.55, { type: "sawtooth", lp: 1400, lpTo: 5200, to: 880, slide: 0.5, gain: 0.12, attack: 0.03 });
        tone(t + 0.42, 130.8, 0.72, { type: "sawtooth", lp: 2600, gain: 0.13, attack: 0.004 });
        tone(t + 0.42, 196, 0.72, { type: "triangle", gain: 0.16, attack: 0.004 });
        [note.C6, note.G6, note.C7].forEach((f, i) => tone(t + 0.44 + i * 0.05, f, 0.4, { type: "sine", gain: 0.07 }));
        for (let i = 0; i < 4; i++) noise(t + 0.6 + i * 0.16, 0.1, { type: "bandpass", freq: 2600 - i * 300, q: 2.0, gain: 0.05 });
      },
      /* 25. v10.3 — 출발지 3바퀴 통과 → 필살기 게이지 한 칸 충전 */
      ultCharge() {
        const t = ac.currentTime + 0.01;
        tone(t, note.A5, 0.12, { type: "triangle", gain: 0.14 });
        tone(t + 0.08, note.E6, 0.22, { type: "triangle", gain: 0.16 });
        noise(t, 0.18, { freq: 6200, q: 1.0, gain: 0.045 });
      },
      /* 26. v11.4 — ⏱ 세계여행 10초 타임리미트 '째깍째깍' (5초~1초 매 초) · urgent(3초 이하)면 더 높고 또렷하게 */
      tick(extra) {
        const o = extra || {};
        const urgent = !!o.urgent;
        const pitch = urgent ? 1.34 : 1.0;
        const vol = urgent ? 1.3 : 1.0;
        const t = ac.currentTime + 0.004;
        /* '째' — 짧고 또렷한 기계식 클릭 (높은 틱) */
        noise(t, 0.02, { type: "bandpass", freq: 3300 * pitch, q: 2.6, gain: 0.15 * vol });
        tone(t, 1720 * pitch, 0.026, { type: "square", lp: 5000, gain: 0.075 * vol, attack: 0.001 });
        tone(t, 860 * pitch, 0.03, { type: "triangle", gain: 0.06 * vol, attack: 0.001 });
        /* '깍' — 살짝 늦게 따라오는 낮은 틱 */
        noise(t + 0.11, 0.026, { type: "bandpass", freq: 2100 * pitch, q: 2.2, gain: 0.15 * vol });
        tone(t + 0.11, 1120 * pitch, 0.036, { type: "triangle", lp: 3400, gain: 0.075 * vol, attack: 0.001 });
      },
      /* 27. v12.4 — ✈️ 세계여행 착륙 ‘사뿐’ (여린 공기 소리 → 부드러운 사인 안착 → 잔잔한 금빛 종소리 · 쾅 저역 제거) */
      wtLand() {
        const t = ac.currentTime + 0.004;
        /* 살랑 내려오는 공기 소리 (짧고 여린 whoosh) */
        noise(t, 0.24, { type: "bandpass", freq: 1800, to: 520, q: 0.9, gain: 0.07 });
        /* 사뿐한 안착 — 부드러운 사인 톤 + 여린 저음 (0.12s 뒤) */
        const h = t + 0.12;
        tone(h, 196, 0.36, { type: "sine", to: 98, slide: 0.3, gain: 0.16, attack: 0.02 });
        tone(h, 392, 0.22, { type: "triangle", to: 260, slide: 0.18, gain: 0.07, attack: 0.02 });
        noise(h, 0.18, { type: "lowpass", freq: 700, q: 0.5, gain: 0.07 });
        /* 잔잔한 금빛 반짝 (높은 종소리) */
        [note.E6, note.A6, note.C7].forEach((f, i) => tone(h + 0.10 + i * 0.06, f, 0.32, { type: "sine", gain: 0.05 }));
        noise(h + 0.14, 0.26, { freq: 6000, q: 0.8, gain: 0.025 });
      },
    };

    function play(type, extra) {
      const entry = { type, at: Date.now(), muted: isMuted() };
      log.push(entry); if (log.length > 200) log.shift();
      lastSound = type;
      if (isMuted()) return false;
      const c = ensure();
      if (!c) return false;
      if (c.state === "suspended") { try { c.resume(); } catch {} }
      const fn = LIB[type];
      if (!fn) return false;
      try { const r = fn(extra || {}); if (r === false) { entry.skipped = true; return false; } return true; } catch (e) { return false; }
    }
    return { play, unlock, log: () => log.slice(), last: () => lastSound, types: () => Object.keys(LIB) };
  })();

  /* ============================================================
     🎧 v7.3 — 실녹음 주사위 효과음 (CC0 / Public Domain) · HTMLAudioElement
       · dice-throw.mp3     : Freesound "Shaking Dice.flac" by qubodup (CC0 1.0)
                              https://freesound.org/people/qubodup/sounds/189320/ — 19.60~20.22s 흔들기 구간
       · dice-land-wood.mp3 : OpenGameArt "Wooden dice on wodden table roll" by Wuzzy (CC0 1.0)
                              https://opengameart.org/content/wooden-dice-on-wodden-table-roll — 앞 0.95s 나무 탁자 굴림/튈김
     window.__win98Muted 이면 재생하지 않고 log 에만 남깁니다.
  ============================================================ */
  const DiceAudio = (function () {
    const SRC = { throw: "/traveltown/sfx/dice-throw.mp3", land: "/traveltown/sfx/dice-land-wood.mp3" };
    const cache = {};
    const log = [];
    const isMuted = () => !!window.__win98Muted;
    function get(kind) {
      if (!(kind in cache)) {
        try {
          const a = new Audio(SRC[kind]);
          a.preload = "auto";
          a.volume = kind === "throw" ? 0.85 : 0.95;
          cache[kind] = a;
        } catch { cache[kind] = null; }
      }
      return cache[kind];
    }
    function play(kind) {
      const entry = { kind: kind, src: SRC[kind], at: Date.now(), muted: isMuted(), played: false, error: "" };
      log.push(entry); if (log.length > 80) log.shift();
      if (entry.muted) return entry;
      try {
        const a = get(kind);
        if (!a) return entry;
        try { a.pause(); } catch {}
        try { a.currentTime = 0; } catch {}
        const pr = a.play();
        if (pr && pr.then) pr.then(() => { entry.played = true; }).catch((e) => { entry.error = String((e && e.message) || e); });
        else entry.played = true;
      } catch (e) { entry.error = String((e && e.message) || e); }
      return entry;
    }
    function preload() { get("throw"); get("land"); }
    return { play, preload, log: () => log.slice(), last: () => log[log.length - 1] || null, sources: SRC };
  })();
  function playDiceSequence() {
    clearTimeout(diceLandTimer); diceLandTimer = null;
    DiceAudio.play("throw");
    /* v10.4 — 착지음(land-wood)을 3D 주사위 첫 착지 순간(+14px · 60% 지점)에 맞춰 싱크 */
    const delay = window.__ttFast ? 4 : Math.round(DICE_ROLL_MS * DICE_IMPACT_AT);
    diceLandTimer = setTimeout(() => { diceLandTimer = null; DiceAudio.play("land"); }, delay);
  }

  /* ============================================================
     🔴 v9.7 — 실사 버튼 "딸깍!" 클릭음 (원본 3종 영상 btn-press-*-v2.mp4 의 누름 순간 오디오만 잘라 정규화)
       · btn-click-man.mp3 / btn-click-woman.mp3 / btn-click-cat.mp3
       · window.__win98Muted 이면 재생하지 않고 log 에만 남깁니다.
  ============================================================ */
  const BtnAudio = (function () {
    const SRC = { man: "/traveltown/sfx/btn-click-man.mp3?v=97", woman: "/traveltown/sfx/btn-click-woman.mp3?v=97", cat: "/traveltown/sfx/btn-click-cat.mp3?v=97" };
    const VOL = { man: 0.9, woman: 0.95, cat: 0.85 };
    /* v9.9 — 6인 캐릭터별 클릭음 매칭: 지후·다니엘·렌=남성 / 하나·루나=여성 / 하루=고양이 */
    const CHAR_SFX = { jihu: "man", daniel: "man", ren: "man", hana: "woman", luna: "woman", haru: "cat" };
    const resolveKind = (kind) => SRC[kind] ? kind : (CHAR_SFX[kind] || "man");
    const cache = {};
    const log = [];
    const isMuted = () => !!window.__win98Muted;
    function get(kind) {
      if (!(kind in cache)) {
        try {
          const a = new Audio(SRC[kind]);
          a.preload = "auto";
          a.volume = VOL[kind] || 0.9;
          cache[kind] = a;
        } catch { cache[kind] = null; }
      }
      return cache[kind];
    }
    function play(kind) {
      const k = resolveKind(kind);
      const entry = { kind: k, char: CHAR_SFX[kind] ? kind : "", src: SRC[k], at: Date.now(), muted: isMuted(), played: false, error: "" };
      log.push(entry); if (log.length > 80) log.shift();
      if (entry.muted) return entry;
      try {
        const a = get(k);
        if (!a) return entry;
        try { a.pause(); } catch {}
        try { a.currentTime = 0; } catch {}
        a.volume = VOL[k] || 0.9;
        const pr = a.play();
        if (pr && pr.then) pr.then(() => { entry.played = true; }).catch((e) => { entry.error = String((e && e.message) || e); });
        else entry.played = true;
      } catch (e) { entry.error = String((e && e.message) || e); }
      return entry;
    }
    function preload() { get("man"); get("woman"); get("cat"); }
    return { play, preload, log: () => log.slice(), last: () => log[log.length - 1] || null, sources: SRC };
  })();

  /* ============================================================
     ✈️ v8.0 — 실녹음 비행기 효과음 (CC0 / Public Domain) · HTMLAudioElement
       · plane-fly.mp3       : Freesound "Jet Plane Flyby.flac" by qubodup (CC0 1.0)
                               https://freesound.org/people/qubodup/sounds/189446/ — 3.50~5.80s 상승 비행 패스 2.3s 구간
       · plane-tire-land.mp3 : Freesound "screeching tyres / tires" by johnnydekk (CC0 1.0)
                               https://freesound.org/people/johnnydekk/sounds/614627/ — 75.80~76.96s 타이어 마찰음
                               + Freesound "R02-24-Airplane Tire Skid.wav" by craigsmith (CC0 1.0)
                               https://freesound.org/people/craigsmith/sounds/479498/ — 0.16~0.58s 실제 여객기 타이어 접지 스키드 레이어
     window.__win98Muted 이면 재생하지 않고 log 에만 남깁니다. (BGM 음소거와 무관)
  ============================================================ */
  const PlaneAudio = (function () {
    const SRC = { fly: "/traveltown/sfx/plane-fly.mp3?v=84", land: "/traveltown/sfx/plane-tire-land.mp3?v=84" };
    const VOL = { fly: 0.82, land: 0.95 };
    const cache = {};
    const log = [];
    const isMuted = () => !!window.__win98Muted;
    function get(kind) {
      if (!(kind in cache)) {
        try {
          const a = new Audio(SRC[kind]);
          a.preload = "auto";
          a.volume = VOL[kind] || 0.85;
          cache[kind] = a;
        } catch { cache[kind] = null; }
      }
      return cache[kind];
    }
    function play(kind) {
      const entry = { kind: kind, src: SRC[kind], at: Date.now(), muted: isMuted(), played: false, error: "" };
      log.push(entry); if (log.length > 80) log.shift();
      if (entry.muted) return entry;
      try {
        const a = get(kind);
        if (!a) return entry;
        try { a.pause(); } catch {}
        try { a.currentTime = 0; } catch {}
        a.volume = VOL[kind] || 0.85;
        const pr = a.play();
        if (pr && pr.then) pr.then(() => { entry.played = true; }).catch((e) => { entry.error = String((e && e.message) || e); });
        else entry.played = true;
      } catch (e) { entry.error = String((e && e.message) || e); }
      return entry;
    }
    function stop() { Object.keys(cache).forEach((k) => { try { cache[k].pause(); cache[k].currentTime = 0; } catch {} }); }
    function preload() { get("fly"); get("land"); }
    return { play, stop, preload, log: () => log.slice(), last: () => log[log.length - 1] || null, sources: SRC };
  })();

  /* ============================================================
     ✈️ v8.0 — 세계여행 천천히 곡선 비행 애니메이션
       · 출발 칸(세계여행) → 도착 도시까지 높은 2차 베지어 아치를 2.6초 동안 천천히 활공
       · 점선 항로가 뒤따라 그려지고 · 보드 위 지면 그림자가 따라 이동 · 기울기(atan2)·고도 스케일
       · 착륙 순간: 흰 타이어 연기 2덩이 + 타일 120ms 바운스 + plane-tire-land.mp3('쯩—!')
       · G.flight 로 로컬·원격 플레이어 모두 같은 순간에 같은 비행을 재생
  ============================================================ */
  /* v9.8 — ✈️ 더 선명하고 입체적인 여객기 일러스트 (그라데이션 동체·조종석 글래스·여객창·먼/가까운 주익·두 엔진·윙렛·플레이어 색 꼬리날개) */
  const PLANE_SVG = `<svg viewBox="0 0 64 40" aria-hidden="true">
    <defs>
      <linearGradient id="ttPlBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".42" stop-color="#eef7ff"/><stop offset=".72" stop-color="#bcd7f4"/><stop offset="1" stop-color="#7fa6d6"/></linearGradient>
      <linearGradient id="ttPlWingBack" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dcecff"/><stop offset="1" stop-color="#8db0db"/></linearGradient>
      <linearGradient id="ttPlWing" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#d9eaff"/><stop offset="1" stop-color="#8fb2dd"/></linearGradient>
      <linearGradient id="ttPlFin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4aa3ff"/><stop offset="1" stop-color="#1b5fc4"/></linearGradient>
      <linearGradient id="ttPlEng" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f9ff"/><stop offset=".55" stop-color="#9fb9dc"/><stop offset="1" stop-color="#4c6f9e"/></linearGradient>
      <linearGradient id="ttPlGlass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9fe0ff"/><stop offset=".5" stop-color="#2f6fbe"/><stop offset="1" stop-color="#123a7a"/></linearGradient>
    </defs>
    <path d="M15 18.6 L4.6 5.2 Q3.8 4.0 5.5 4.0 L9.6 4.0 Q10.5 4.0 11.1 4.8 L20.2 18.2 Z" fill="url(#ttPlFin)" stroke="#123a78" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M8.4 4.6 L10.4 4.6 L15.6 12.4 L13.2 12.4 Z" fill="#bfe3ff" opacity=".8"/>
    <path d="M31 18.4 L19.6 7.6 Q18.6 6.6 20.4 6.6 L25.6 6.6 Q26.6 6.6 27.4 7.3 L41.5 17.6 Z" fill="url(#ttPlWingBack)" stroke="#21497f" stroke-width="1.2" stroke-linejoin="round"/>
    <g transform="translate(27.5 10.8) rotate(-26)"><rect x="-5.2" y="-2.2" width="10.4" height="4.4" rx="2.2" fill="url(#ttPlEng)" stroke="#173f78" stroke-width="1"/><ellipse cx="4.4" cy="0" rx="1.3" ry="1.8" fill="#12315f"/></g>
    <path d="M9.5 19.6 L2.6 12.2 Q2 11.2 3.3 11.2 L6.2 11.2 Q7 11.2 7.5 11.8 L15.2 19.4 Z" fill="#2c7ad8" stroke="#123a78" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M2.6 20.2 C8.6 13.4 25.6 12.4 46.4 15.2 C55.8 16.5 61.4 18.6 63.6 20 C61.4 21.4 55.8 23.5 46.4 24.8 C25.6 27.6 8.6 26.6 2.6 20.2 Z" fill="url(#ttPlBody)" stroke="#123a78" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M4.6 21.6 C20 25.6 42 25.4 60.4 21.2 C50.6 24.8 30 27.2 7.2 24.8 Z" fill="#2c7ad8" opacity=".78"/>
    <path d="M11 22.6 C24 24.6 42 24.3 55 22 C43 24.3 25 24.7 11 22.6 Z" fill="#164a94" opacity=".55"/>
    <path d="M10 17.6 C22 14.4 40 15.2 53 17.6 C40 16.5 24 16.1 10 17.6 Z" fill="#fff" opacity=".9"/>
    <path d="M52.4 16.4 C55.4 16.9 58.2 17.8 60.2 19.1 C56.6 19.4 53.4 19.2 50.4 18.8 L49.6 16.5 Z" fill="url(#ttPlGlass)" stroke="#0e2f63" stroke-width=".8" stroke-linejoin="round"/>
    <path d="M52.6 16.8 C54.8 17.1 56.8 17.7 58.4 18.4 C56 18.4 53.6 18.3 51.6 18.1 Z" fill="#c9f1ff" opacity=".85"/>
    <g fill="#1e4f90"><rect x="44.8" y="17.5" width="2.6" height="1.5" rx=".7"/><rect x="40.4" y="17.1" width="2.6" height="1.5" rx=".7"/><rect x="36" y="16.7" width="2.6" height="1.5" rx=".7"/><rect x="31.6" y="16.4" width="2.6" height="1.5" rx=".7"/><rect x="27.2" y="16.1" width="2.6" height="1.5" rx=".7"/><rect x="22.8" y="15.9" width="2.6" height="1.5" rx=".7"/><rect x="18.4" y="15.9" width="2.6" height="1.5" rx=".7"/></g>
    <path d="M47.6 16.5 v3.4" stroke="#5d82b3" stroke-width=".9" stroke-linecap="round"/>
    <path d="M33.2 20.6 L17.4 34.2 Q16.2 35.3 18.2 35.3 L24.4 35.3 Q25.5 35.3 26.3 34.6 L45.6 21.6 Z" fill="url(#ttPlWing)" stroke="#173f78" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M19.4 34.5 L21.4 34.5 L41.6 21.6 L38.8 21.6 Z" fill="#fff" opacity=".55"/>
    <path d="M17.4 34.2 L15.4 30.6 Q15 29.7 16 29.7 L17.6 29.7 Q18.1 29.7 18.3 30.2 L19.4 33.4 Z" fill="#2c7ad8" stroke="#173f78" stroke-width="1"/>
    <g transform="translate(31 28.4) rotate(40)"><rect x="-5.6" y="-2.5" width="11.2" height="5" rx="2.5" fill="url(#ttPlEng)" stroke="#173f78" stroke-width="1.05"/><ellipse cx="4.9" cy="0" rx="1.4" ry="2" fill="#12315f"/><path d="M-2.6 -1.8 H2.2" stroke="#fff" stroke-width=".8" opacity=".6" stroke-linecap="round"/></g>
    <path d="M6 21.2 C22 24.4 42 24.2 59.6 21.2 C50 23.2 30 25.4 7.4 23.8 Z" fill="#2f86e8" opacity=".85"/>
  </svg>`;
  const FlightFx = (function () {
    let active = null;   /* 진행 중인 비행 */
    let seqNow = 0;
    const log = [];
    const wtLandLog = [];   /* v12.3 — ✈️ 쾅! 착륙 임팩트 기록 */
    let lastWtImpact = null;
    const easeInOutQuad = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
    const layer = () => $("ttFlightLayer");
    /* v12.4 — ✈️ 사뿐 착륙: 전용기가 위쪽에서 서서히 나타나 감속(cubic-bezier(.22,1,.36,1))하며 사뿐히 내려앉는다.
       스쿼시·섬광·흙먼지·불꽃·카메라 셰이크 제거 → 부드러운 원형 착륙 그림자 + 가벼운 잔파문 링 2겹 + 작은 반짝임 6개만 남긴다. */
    const WT_LAND_BREATH_MS = 200;   /* 비행 페이드아웃 끝 → 착륙 아트 등장 전 잠시 숨 고르기 */
    const WT_FLY_FADE_AT = 0.84;     /* 비행 진행률 이 지점부터 wt-jet-fly 가 서서히 사라진다 */
    const WT_LAND_DUR_MS = 1600;     /* 착륙 아트 박스 수명(1.3s 애니메이션 + 여유) */
    function landingImpact(p2, sz, a, entry) {
      const L = layer(); if (!L) return;
      const W = L.clientWidth, H = L.clientHeight;
      let lw = Math.max(124, Math.min(204, W * 0.46));        /* 착륙 제트 아트 폭 */
      /* 가장자리 타일에서도 착륙 아트가 화면 밖으로 잘리지 않도록 살짝 축소 + 안쪽으로 보정 */
      const edge = Math.min(p2.x, W - p2.x, p2.y, H - p2.y);
      if (edge < lw * 0.46) lw = Math.max(118, lw * (0.50 + edge / (lw * 1.15)));
      const hx = lw * 0.40, hy = lw * 0.34;
      let ix = p2.x, iy = p2.y;
      if (ix < hx) ix = Math.min(p2.x + lw * 0.26, hx); else if (ix > W - hx) ix = Math.max(p2.x - lw * 0.26, W - hx);
      if (iy < hy) iy = Math.min(p2.y + lw * 0.18, hy); else if (iy > H - hy) iy = Math.max(p2.y - lw * 0.18, H - hy);
      const reduced = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
      const box = document.createElement("div"); box.className = "tt-wt-impact";
      box.style.left = ix.toFixed(1) + "px"; box.style.top = iy.toFixed(1) + "px";
      box.style.setProperty("--lw", lw.toFixed(1) + "px");
      let ph = `<i class="tt-wt-landshadow"></i><i class="tt-wt-shock s1"></i><i class="tt-wt-shock s2"></i>`;
      /* 가벼운 반짝임 6개 — 전용기 주변에서 잔잔히 떠오르며 사라진다 */
      for (let k = 0; k < 6; k++) {
        const ang = (k / 6) * Math.PI * 2 + 0.35;
        const dist = lw * (0.34 + (k % 3) * 0.12);
        const tx = Math.cos(ang) * dist;
        const ty = Math.sin(ang) * dist * 0.5 - lw * 0.16;
        ph += `<i class="tt-wt-twinkle" style="--tx:${tx.toFixed(1)}px;--ty:${ty.toFixed(1)}px;--d:${(0.52 + (k % 3) * 0.08).toFixed(2)}s;--t:${(0.85 + (k % 2) * 0.2).toFixed(2)}s"></i>`;
      }
      ph += `<img class="tt-wt-landjet" src="${WT_JET.land}" alt="" draggable="false" decoding="async">`;
      box.innerHTML = ph;
      L.appendChild(box);
      /* 사뿐히 내려앉아 정착(1.3s) + 여운 → 박스 정리 */
      a.timers.push(setTimeout(() => { try { if (box.parentNode) box.parentNode.removeChild(box); } catch (e) {} }, WT_LAND_DUR_MS));
      /* 착륙음: 여린 공기 소리 → 부드러운 사인 안착 → 잔잔한 금빛 종소리 (window.__win98Muted 존중 · SFX.play 내부에서 처리) */
      let sfxOk = false;
      try { sfxOk = !!SFX.play("wtLand"); } catch (e) {}
      const rec = { seq: a.seq, pid: a.pid, to: a.to, at: Date.now(), art: WT_JET.land, lw: Math.round(lw), at2: [Math.round(ix), Math.round(iy)], tile2: [Math.round(p2.x), Math.round(p2.y)], quake: false, sfx: "wtLand", sfxOk: sfxOk, muted: !!window.__win98Muted, reduced: reduced,
        style: "float", breathMs: WT_LAND_BREATH_MS, fadeAt: WT_FLY_FADE_AT, landDurMs: 1300, rings: 2, twinkles: 6 };
      wtLandLog.push(rec); if (wtLandLog.length > 30) wtLandLog.shift();
      lastWtImpact = rec;
      entry.impact = rec;
      /* 착륙 아트 로드 실패 시(드묾) 그림자·링·반짝임만으로 연출 유지 */
      const li = box.querySelector(".tt-wt-landjet");
      if (li) li.addEventListener("error", () => { try { li.style.display = "none"; } catch (e) {} });
    }
    function tokenOf(pid) {
      const tok = $("ttTokens"); if (!tok) return null;
      return Array.from(tok.children).find((el) => el.dataset.pid === pid) || null;
    }
    function wipe() {
      if (!active) return;
      const a = active; active = null; seqNow = 0;
      try { cancelAnimationFrame(a.raf); } catch {}
      (a.timers || []).forEach((t) => clearTimeout(t));
      const L = layer(); if (L) L.innerHTML = "";
    }
    function centerOf(idx, W, H) {
      const t = TILES[idx];
      return { x: ((t.c + 0.5) / 10) * W, y: ((t.r + 0.5) / 9) * H };
    }
    function state() {
      if (!active) return { active: false, last: log[log.length - 1] || null, flights: log.length, wtLandLog: wtLandLog.slice(), lastImpact: lastWtImpact, quake: !!(app && app.classList.contains("tt-wt-quake")) };
      const a = active;
      const cx = a.cloudEl ? parseFloat(a.cloudEl.style.opacity || "0") : 0;
      const ji = L_query(".tt-flight-plane .tt-wt-jet-img");
      const li = L_query(".tt-wt-landjet");
      return { active: true, seq: a.seq, pid: a.pid, from: a.from, to: a.to, t: a.t, dur: a.dur, phase: a.phase, landed: !!a.landed,
        plane: { x: Math.round(a.pt.x), y: Math.round(a.pt.y), angle: Math.round(a.ang), scale: Number(a.sc.toFixed(2)), bank: Number((a.bank || 0).toFixed(1)) },
        bank: Number((a.bank || 0).toFixed(1)),
        route: !!L_query(".tt-flight-route"), shadow: !!L_query(".tt-flight-shadow"), pill: !!L_query(".tt-flight-pill"), puffs: L_queryAll(".tt-flight-puff").length,
        contrails: L_queryAll(".tt-contrail").length, contrailLen: a.contrailLen || 0, trailPuffs: L_queryAll(".tt-flight-puff2").length,
        clouds: L_queryAll(".tt-flight-cloud").length, cloudsOpacity: Number(cx.toFixed(2)),
        landRing: L_queryAll(".tt-flight-landring").length, svg: !!L_query(".tt-flight-plane svg"),
        svgPaths: L_queryAll(".tt-flight-plane svg path").length,
        /* v12.3 — ✈️ VIP 전용기 3단 연출 검증 */
        jetImg: !!ji, jetSrc: ji ? (ji.getAttribute("src") || "") : "", jetLoaded: ji ? !!(ji.complete && ji.naturalWidth > 0) : false, jetNatural: ji ? [ji.naturalWidth, ji.naturalHeight] : [0, 0],
        jetFlip: a.flip || 0, jetRot: Math.round(a.rot || 0), speedLines: L_queryAll(".tt-wt-speed").length,
        /* v12.4 — 스르르 페이드아웃 검증: fade(비행기 현재 불투명도) · fadeAt(페이드 시작 진행률) · breath(숨 고르기 구간) */
        fade: a.fo == null ? 1 : +a.fo.toFixed(3), fadeAt: WT_FLY_FADE_AT, breathMs: WT_LAND_BREATH_MS,
        landJet: L_queryAll(".tt-wt-landjet").length, landJetSrc: li ? (li.getAttribute("src") || "") : "", landJetLoaded: li ? !!(li.complete && li.naturalWidth > 0) : false,
        impact: !!L_query(".tt-wt-impact"), shockRings: L_queryAll(".tt-wt-shock").length, dust: L_queryAll(".tt-wt-dust").length, sparks: L_queryAll(".tt-wt-spark").length, flash: L_queryAll(".tt-wt-flash").length,
        landShadow: L_queryAll(".tt-wt-landshadow").length, twinkles: L_queryAll(".tt-wt-twinkle").length,
        landJetOpacity: (() => { const lj = L_query(".tt-wt-landjet"); return lj ? +(+getComputedStyle(lj).opacity).toFixed(3) : null; })(),
        planeOpacity: (() => { const pl = L_query(".tt-flight-plane"); return pl ? +(+getComputedStyle(pl).opacity).toFixed(3) : null; })(),
        quake: !!(app && app.classList.contains("tt-wt-quake")), lastImpact: lastWtImpact, wtLandLog: wtLandLog.slice() };
    }
    function L_query(sel) { const L = layer(); return L ? L.querySelector(sel) : null; }
    function L_queryAll(sel) { const L = layer(); return L ? Array.from(L.querySelectorAll(sel)) : []; }
    function start(f) {
      const L = layer(); if (!L || !f) return false;
      if (active) wipe();
      const W = L.clientWidth, H = L.clientHeight;
      if (!W || !H) return false;
      const p0 = centerOf(f.from, W, H);
      const p2 = centerOf(f.to, W, H);
      const dur = Math.max(300, Number(f.dur) || FLIGHT_MS);
      const player = G && G.players ? G.players[f.pid] : null;
      const charId = (player && player.charId) || f.charId || "jihu";
      const c = charOf(player || { charId: charId });
      /* 기하: 위로 솟는 아치 + 살짝 옆으로 휘는 곡선 */
      const dx = p2.x - p0.x, dy = p2.y - p0.y;
      const dist = Math.hypot(dx, dy) || 1;
      const midX = (p0.x + p2.x) / 2, midY = (p0.y + p2.y) / 2;
      let nx = -dy / dist, ny = dx / dist;
      if (ny > 0) { nx = -nx; ny = -ny; }
      const peakH = Math.max(56, Math.min(dist * 0.40, H * 0.36));
      const desiredApex = Math.min(p0.y, p2.y) - peakH;
      const apexY = Math.max(16, desiredApex);
      const overflow = Math.max(0, 16 - desiredApex);
      /* 높이 여유가 없으면(보드 위쪽 끝) 그만큼 옆으로 크게 휘어 세계지도 위를 가로지르는 아치로 */
      const bend = Math.min(dist * 0.18 + overflow * 0.32, W * 0.30);
      const ctlX = Math.max(18, Math.min(W - 18, midX + nx * bend));
      /* 2차 베지어의 정점이 정확히 apexY — 꼭짓점 파라미터 d 를 풀어 제어점 y 계산 */
      let ctlY;
      {
        const a = p0.y, b = p2.y;
        if (Math.abs(a - b) < 0.5) {
          ctlY = 2 * apexY - a;
        } else {
          const qa = a - b, qb = 2 * (apexY - a), qc = a - apexY;
          const disc = Math.max(0, qb * qb - 4 * qa * qc);
          const r1 = (-qb - Math.sqrt(disc)) / (2 * qa), r2 = (-qb + Math.sqrt(disc)) / (2 * qa);
          const dd = (r1 > 0.002 && r1 < 0.998) ? r1 : r2;
          ctlY = Math.abs(1 - 2 * dd) < 1e-4 ? (2 * apexY - a) : (a * (1 - dd) - b * dd) / (1 - 2 * dd);
        }
      }
      const d = `M ${p0.x.toFixed(2)} ${p0.y.toFixed(2)} Q ${ctlX.toFixed(2)} ${ctlY.toFixed(2)} ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
      /* v12.3 — 전용기 아트에 맞춰 비행기를 크게 (기존 28~48 → 52~96) · 진행 방향에 따라 좌우 반전 */
      const sz = Math.max(52, Math.min(96, W * 0.185));
      const flip = (p2.x >= p0.x) ? -1 : 1;   /* 아트 기본 기수 = 왼쪽 아래(154°) → 오른쪽으로 날면 반전(26°) */
      const baseHeading = flip === 1 ? 154 : 26;
      const charAv = CHARS[charId] ? charId : "jihu";

      L.innerHTML = "";
      /* 1) 점선 항로 SVG (마스크로 드로잉) */
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("class", "tt-flight-svg");
      svg.setAttribute("width", String(W)); svg.setAttribute("height", String(H));
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      svg.innerHTML = `<defs><mask id="ttFlightMask" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}">
          <path id="ttFlightReveal" d="${d}" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round"/>
        </mask></defs>
        <path class="tt-flight-route-under" d="${d}" fill="none" stroke="rgba(8,36,104,.42)" stroke-width="4.6" stroke-linecap="round" transform="translate(0 1.6)" mask="url(#ttFlightMask)"/>
        <path class="tt-flight-route" d="${d}" fill="none" stroke="#fffdf2" stroke-width="2.9" stroke-dasharray="9 7" stroke-linecap="round" mask="url(#ttFlightMask)"/>
        <circle class="tt-flight-dest" cx="${p2.x.toFixed(1)}" cy="${p2.y.toFixed(1)}" r="4.2" fill="none" stroke="#fff" stroke-width="2"/>`;
      L.appendChild(svg);
      try {
        const rev = svg.querySelector("#ttFlightReveal");
        const len = rev.getTotalLength();
        rev.style.strokeDasharray = len + " " + len;
        rev.style.strokeDashoffset = String(len);
        rev.animate([{ strokeDashoffset: String(len) }, { strokeDashoffset: "0" }], { duration: Math.max(200, dur * 0.56), easing: "cubic-bezier(.33,0,.42,1)", fill: "forwards" });
      } catch {}

      /* 2) 지면 그림자 · 하늘 이중 비행운(콘트레일) · 비행기 · 승객 아바타 알약 · 구름 통과 */
      const shadow = document.createElement("div"); shadow.className = "tt-flight-shadow";
      shadow.style.width = (sz * 1.46).toFixed(1) + "px"; shadow.style.height = (sz * 0.48).toFixed(1) + "px";
      const trail = document.createElement("div"); trail.className = "tt-flight-trail tt-wt-trail";
      trail.style.setProperty("--pc", tokenColor(c.id));
      /* v12.3 — 황금-보라 이중 비행운 + 속도선 3줄 */
      trail.innerHTML = `<i class="tt-contrail c1"></i><i class="tt-contrail c2"></i>` +
        `<i class="tt-wt-speed s1" style="--sy:-7px;--sl:52px;--sd:.38s"></i><i class="tt-wt-speed s2" style="--sy:0px;--sl:38px;--sd:.46s"></i><i class="tt-wt-speed s3" style="--sy:6px;--sl:28px;--sd:.42s"></i>`;
      const cloudsWrap = document.createElement("div"); cloudsWrap.className = "tt-flight-clouds";
      cloudsWrap.style.setProperty("--fw", W.toFixed(0) + "px");
      cloudsWrap.setAttribute("aria-hidden", "true");
      let cloudHtml = "";
      for (let ci = 0; ci < 5; ci++) {
        cloudHtml += `<i class="tt-flight-cloud c${ci}" style="--cy:${(8 + ci * 19 + (ci % 2) * 6)}%;--cs:${(0.72 + ci * 0.17).toFixed(2)};--cd:${(ci * 0.07).toFixed(2)}s"></i>`;
      }
      cloudsWrap.innerHTML = cloudHtml;
      const plane = document.createElement("div"); plane.className = "tt-flight-plane tt-wt-plane";
      plane.style.setProperty("--sz", sz.toFixed(1) + "px"); plane.style.setProperty("--pc", tokenColor(c.id));
      /* v12.3 — ✈️ VIP 전용기 활공 아트 (로드 실패 시 기존 SVG 여객기로 안전 폴백) */
      plane.innerHTML = `<img class="tt-wt-jet-img" src="${WT_JET.fly}" alt="" draggable="false" decoding="async"><span class="tt-wt-jet-fallback" hidden>${PLANE_SVG}</span>`;
      const jetImgEl = plane.querySelector(".tt-wt-jet-img");
      let jetSvgMode = false;
      if (jetImgEl) jetImgEl.addEventListener("error", () => {
        jetSvgMode = true; plane.classList.add("tt-flight-plane-svg"); plane.classList.remove("tt-wt-plane");
        plane.innerHTML = PLANE_SVG;
      });
      const pill = document.createElement("div"); pill.className = "tt-flight-pill";
      pill.style.setProperty("--pc", tokenColor(c.id));
      pill.style.width = pill.style.height = Math.max(17, Math.min(24, sz * 0.56)).toFixed(1) + "px";
      pill.innerHTML = `<img src="/traveltown/chars/${charAv}.png?v=84" alt="" draggable="false">`;
      L.append(cloudsWrap, shadow, trail, plane, pill);

      const tok = tokenOf(f.pid);
      if (tok) tok.classList.add("tt-flying");
      const entry = { seq: f.seq, pid: f.pid, from: f.from, to: f.to, at: Date.now(), dur: dur, landedAt: 0, flySound: null, landSound: null };
      log.push(entry); if (log.length > 40) log.shift();
      entry.flySound = PlaneAudio.play("fly");

      const a = active = { seq: f.seq, pid: f.pid, from: f.from, to: f.to, dur: dur, startedAt: performance.now() - Math.max(0, Math.min(dur * 0.4, Date.now() - (Number(f.at) || Date.now()))), t: 0, phase: "fly", landed: false, raf: 0, timers: [], pt: { x: p0.x, y: p0.y }, ang: 0, sc: 0.84, bank: 0, contrailLen: 0, cloudEl: cloudsWrap, lastPuffAt: 0, entry: entry, flip: flip, rot: 0, jetSvg: false, fo: 1 };
      seqNow = f.seq;

      const touchdown = () => {
        if (a.landed) return;
        a.landed = true; a.phase = "breath";
        entry.landedAt = Date.now();
        const fast = !!window.__ttFast;
        /* v12.4 — 활공 비행기는 이미 마지막 구간에서 스르르 사라졌다 → 잠시 숨 고르기(WT_LAND_BREATH_MS) 뒤 사뿐히 내려앉는다 */
        try { plane.remove(); trail.remove(); pill.remove(); shadow.remove(); if (cloudsWrap) cloudsWrap.style.opacity = "0"; } catch (e) {}
        const startLanding = () => {
          if (active !== a) return;
          a.phase = "landing";
          entry.landSound = PlaneAudio.play("land");
          /* v12.4 — ✈️ 사뿐 착륙: 부드러운 착륙 그림자 · 가벼운 잔파문 2겹 · 작은 반짝임 6 · 부드러운 착륙음 (__ttFast 면 스킵) */
          try { landingImpact(p2, sz, a, entry); } catch (e) { console.warn("wt land fx err", e); entry.impact = null; }
          /* 도착 타일 미세 흔들림 — 아주 잔잔하게 */
          const tileEl = document.querySelector(`.tt-tile[data-i="${f.to}"]`);
          if (tileEl) {
            tileEl.classList.remove("tt-land-bump"); void tileEl.offsetWidth; tileEl.classList.add("tt-land-bump");
            a.timers.push(setTimeout(() => tileEl.classList.remove("tt-land-bump"), 420));
          }
        };
        if (fast) {
          entry.impact = null; entry.landSound = null;
        } else {
          a.timers.push(setTimeout(startLanding, WT_LAND_BREATH_MS));
        }
      };

      const frame = (now) => {
        if (active !== a) return;
        const raw = Math.min(1, Math.max(0, (now - a.startedAt) / dur));
        const t = raw, e = easeInOutQuad(t), u = 1 - e;
        const x = u * u * p0.x + 2 * u * e * ctlX + e * e * p2.x;
        const y = u * u * p0.y + 2 * u * e * ctlY + e * e * p2.y;
        const tx = 2 * u * (ctlX - p0.x) + 2 * e * (p2.x - ctlX);
        const ty = 2 * u * (ctlY - p0.y) + 2 * e * (p2.y - ctlY);
        const ang = Math.atan2(ty, tx) * 180 / Math.PI;
        /* v9.8 — 접선 각도 변화로 부드러운 뱅킹 기울기 계산 */
        const e2 = easeInOutQuad(Math.min(1, t + 0.04)), u2 = 1 - e2;
        const tx2 = 2 * u2 * (ctlX - p0.x) + 2 * e2 * (p2.x - ctlX);
        const ty2 = 2 * u2 * (ctlY - p0.y) + 2 * e2 * (p2.y - ctlY);
        let dAng = Math.atan2(ty2, tx2) * 180 / Math.PI - ang;
        while (dAng > 180) dAng -= 360; while (dAng < -180) dAng += 360;
        const bankTarget = Math.max(-14, Math.min(14, dAng * 1.5));
        a.bank = (a.bank || 0) + (bankTarget - (a.bank || 0)) * 0.22;
        const alt = Math.sin(Math.PI * t);
        const sc = 0.84 + 0.51 * Math.pow(Math.max(0, alt), 0.85);   /* 이륙 0.84 → 순항 1.35 → 착륙 0.84 */
        a.t = t; a.pt = { x: x, y: y }; a.ang = ang; a.sc = sc;
        /* v12.3 — 전용기 아트: 기수 정렬 회전(±68° 클램프) + 진행 방향 좌우 반전 + 고도 스케일 · SVG 폴백은 기존 그대로 */
        const rotClamped = Math.max(-68, Math.min(68, ang - baseHeading)) + a.bank * 0.45;
        a.rot = rotClamped;
        if (jetSvgMode) {
          plane.style.transform = `translate(${(x - sz / 2).toFixed(1)}px, ${(y - sz * 0.31).toFixed(1)}px) rotate(${(ang + a.bank * 0.55).toFixed(1)}deg) scale(${sc.toFixed(3)})`;
        } else {
          plane.style.transform = `translate(${(x - sz / 2).toFixed(1)}px, ${(y - sz * 0.3448).toFixed(1)}px) rotate(${rotClamped.toFixed(1)}deg) scale(${(flip * sc).toFixed(3)}, ${sc.toFixed(3)})`;
        }
        const sx = p0.x + (p2.x - p0.x) * e;
        const sy = p0.y + (p2.y - p0.y) * e + sz * 0.12;
        const shSc = 1 - 0.42 * alt;
        /* v12.4 — 비행 마지막 구간(WT_FLY_FADE_AT 부터): wt-jet-fly·비행운·아바타 알약·그림자가 서서히 사라진다(스르르 안 보임) */
        const fo = t <= WT_FLY_FADE_AT ? 1 : Math.max(0, 1 - (t - WT_FLY_FADE_AT) / (1 - WT_FLY_FADE_AT));
        const foE = fo * fo * (3 - 2 * fo);
        a.fo = foE;
        plane.style.opacity = foE.toFixed(3);
        shadow.style.transform = `translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px) translate(-50%, -50%) scale(${shSc.toFixed(3)})`;
        shadow.style.opacity = ((0.68 - 0.30 * alt) * foE).toFixed(3);
        /* v9.8 — 뒤에 길게 남는 하얀 이중 비행운: 진행할수록 길어지고 고도 따라 선명 */
        const clen = sz * (1.0 + 5.6 * e) * (0.75 + 0.45 * alt);
        a.contrailLen = Math.round(clen);
        trail.style.setProperty("--cl", clen.toFixed(1) + "px");
        trail.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${ang.toFixed(1)}deg) translateX(${(-sz * 0.26).toFixed(1)}px) scale(${sc.toFixed(3)})`;
        trail.style.opacity = (Math.min(0.95, 0.12 + 0.85 * alt) * foE).toFixed(3);
        pill.style.transform = `translate(${x.toFixed(1)}px, ${(y - sz * 0.60 * sc).toFixed(1)}px) translate(-50%, -50%)`;
        pill.style.opacity = (Math.min(1, 0.3 + t * 8) * foE).toFixed(3);
        /* 구름 통과 입체감: 순항 고도에서 구름 층이 서서히 드러난다 */
        if (cloudsWrap) cloudsWrap.style.opacity = (Math.max(0, Math.min(1, (alt - 0.18) / 0.55)) * foE).toFixed(3);
        /* 궤적을 따라 남는 흰 연기 조각(곡선 비행운) — 페이드 구간에서는 새로 만들지 않는다 */
        if (!window.__ttFast && alt > 0.25 && t < WT_FLY_FADE_AT && now - a.lastPuffAt > 85) {
          a.lastPuffAt = now;
          const tp = document.createElement("i"); tp.className = "tt-flight-puff2";
          tp.style.left = (x - Math.cos(ang * Math.PI / 180) * sz * 0.26).toFixed(1) + "px";
          tp.style.top = (y - Math.sin(ang * Math.PI / 180) * sz * 0.26).toFixed(1) + "px";
          tp.style.width = tp.style.height = (sz * (0.26 + 0.16 * alt)).toFixed(1) + "px";
          L.appendChild(tp);
          setTimeout(() => { if (tp.parentNode) tp.parentNode.removeChild(tp); }, 1300);
        }
        if (!a.landed && raw >= 1) touchdown();
        if (raw < 1) a.raf = requestAnimationFrame(frame);
        else { a.raf = 0; if (a.phase === "fly") a.phase = "landed"; }
      };
      a.raf = requestAnimationFrame(frame);
      a.timers.push(setTimeout(() => { if (active === a) { plane.remove(); trail.remove(); pill.remove(); shadow.remove(); if (cloudsWrap) cloudsWrap.remove(); } }, dur + 70));
      a.timers.push(setTimeout(() => { if (active === a) { svg.style.transition = "opacity .32s ease"; svg.style.opacity = "0"; } }, dur + 150));
      a.timers.push(setTimeout(() => { if (active === a) wipe(); }, dur + WT_LAND_BREATH_MS + WT_LAND_DUR_MS + 120));
      return true;
    }
    return { start, state, log: () => log.slice(), wipe };
  })();

  /* ============================================================
     🚀 v9.8 — 미사일 폭파 FX (공격 카드 a1)
       · G.missile(호스트 권위 상태)를 로컬·원격 모두 같은 순간에 재생
       · 출발: 공격자 말이 있는 칸 → 목표 도시까지 높은 포물선 아치로 날아가는 미사일 + 연기 꼬리
       · 도착(boom=true 수신): 섬광 · 충격파 링 2겹 · 불꽃/연기 파티클 18개 + 타일 흔들림
       · 폭발음은 G.fx("explosion") → SFX WebAudio(깔끔한 저음 붐+노이즈)
  ============================================================ */
  const MissileFx = (function () {
    let active = null;   /* {seq, phase, to, t, pt, dur, raf, ...} */
    const log = [];
    const layer = () => $("ttFxLayer");
    function tileCenter(idx, L) {
      const t = TILES[idx]; if (!t) return null;
      const el = L ? L.parentElement && L.parentElement.querySelector(`.tt-tile[data-i="${idx}"]`) : null;
      const lr = L.getBoundingClientRect();
      if (el) { const r = el.getBoundingClientRect(); if (r.width > 2) return { x: r.left - lr.left + r.width / 2, y: r.top - lr.top + r.height / 2 }; }
      const t2 = TILES[idx];
      const W = L.clientWidth, H = L.clientHeight;
      return { x: ((t2.c + 0.5) / 10) * W, y: ((t2.r + 0.5) / 9) * H };
    }
    function wipe() {
      if (active) { try { cancelAnimationFrame(active.raf); } catch {} }
      active = null;
      const L = layer(); if (L) L.innerHTML = "";
    }
    function state() {
      const L = layer();
      return {
        active: !!active, phase: active ? active.phase : (L && L.querySelector(".tt-boom") ? "boom" : "idle"),
        seq: active ? active.seq : 0, t: active ? Number((active.t || 0).toFixed(2)) : 0,
        to: active ? active.to : null,
        pos: active ? { x: Math.round(active.pt.x), y: Math.round(active.pt.y) } : null,
        angle: active ? Math.round(active.ang) : 0,
        missile: !!(L && L.querySelector(".tt-missile")), trail: L ? L.querySelectorAll(".tt-missile-dot").length : 0,
        boom: !!(L && L.querySelector(".tt-boom")), particles: L ? L.querySelectorAll(".tt-boom-p").length : 0,
        rings: L ? L.querySelectorAll(".tt-boom-ring").length : 0, core: !!(L && L.querySelector(".tt-boom-core")),
        nuke: !!(L && L.querySelector(".tt-nuke")), nukeCloud: !!(L && L.querySelector(".tt-nuke-cloud")), nukeFlash: !!(document.querySelector(".tt-nuke-flash")),
        nukeParticles: L ? L.querySelectorAll(".tt-nuke-p").length : 0,
        intercept: !!(L && L.querySelector(".tt-intercept")), interceptors: L ? L.querySelectorAll(".tt-interceptor").length : 0, interceptP: L ? L.querySelectorAll(".tt-int-p").length : 0,
        dur: active ? active.dur : 0,
      };
    }
    function start(m) {
      const L = layer(); if (!L || !m) return false;
      wipe();
      const W = L.clientWidth, H = L.clientHeight;
      if (!W || !H) return false;
      const p0 = tileCenter(m.from, L) || { x: W / 2, y: H / 2 };
      const p2 = tileCenter(m.to, L) || { x: W / 2, y: H / 2 };
      const dur = Math.max(120, Number(m.dur) || 1100);
      const dx = p2.x - p0.x, dy = p2.y - p0.y;
      const dist = Math.hypot(dx, dy) || 1;
      const peakH = Math.max(70, Math.min(dist * 0.52, H * 0.46));
      const midX = (p0.x + p2.x) / 2;
      let nx = -dy / dist, ny = dx / dist;
      if (ny > 0) { nx = -nx; ny = -ny; }
      const bend = Math.min(dist * 0.14, W * 0.22);
      const ctlX = Math.max(12, Math.min(W - 12, midX + nx * bend));
      const apexY = Math.max(14, Math.min(p0.y, p2.y) - peakH);
      let ctlY;
      { const a = p0.y, b = p2.y; if (Math.abs(a - b) < 0.5) ctlY = 2 * apexY - a; else { const qa = a - b, qb = 2 * (apexY - a), qc = a - apexY; const disc = Math.max(0, qb * qb - 4 * qa * qc); const r1 = (-qb - Math.sqrt(disc)) / (2 * qa), r2 = (-qb + Math.sqrt(disc)) / (2 * qa); const dd = (r1 > 0.002 && r1 < 0.998) ? r1 : r2; ctlY = Math.abs(1 - 2 * dd) < 1e-4 ? (2 * apexY - a) : (a * (1 - dd) - b * dd) / (1 - 2 * dd); } }
      const ms = document.createElement("div"); ms.className = "tt-missile";
      ms.innerHTML = `<svg viewBox="0 0 40 20" aria-hidden="true"><defs><linearGradient id="ttMsBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6fbff"/><stop offset=".5" stop-color="#b9c9dd"/><stop offset="1" stop-color="#5d718c"/></linearGradient><linearGradient id="ttMsFin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff8a5b"/><stop offset="1" stop-color="#d63a1e"/></linearGradient></defs><path d="M3 10 L0.5 3.6 Q0.2 2.2 1.6 2.8 L8 7.4 Z" fill="url(#ttMsFin)" stroke="#7d1d0c" stroke-width=".8"/><path d="M3 10 L0.5 16.4 Q0.2 17.8 1.6 17.2 L8 12.6 Z" fill="url(#ttMsFin)" stroke="#7d1d0c" stroke-width=".8"/><path d="M28 6.4 C32 7 37.6 8.8 40 10 C37.6 11.2 32 13 28 13.6 Z" fill="#e63946" stroke="#7d1d0c" stroke-width=".9"/><path d="M6 7.2 C12 5.8 24 5.8 31 6.8 C33.2 7.3 34 8.8 34 10 C34 11.2 33.2 12.7 31 13.2 C24 14.2 12 14.2 6 12.8 C4.2 12.3 3.4 11.3 3.4 10 C3.4 8.7 4.2 7.7 6 7.2 Z" fill="url(#ttMsBody)" stroke="#2b3c55" stroke-width="1"/><path d="M12 7.8 H24" stroke="#fff" stroke-width="1.2" opacity=".7" stroke-linecap="round"/><path d="M10 10 H26" stroke="#e63946" stroke-width="1.4" opacity=".85" stroke-linecap="round"/></svg><i class="tt-missile-flame"></i>`;
      if (m.nuclear) ms.classList.add("nuclear");
      ms.style.setProperty("--msz", (m.nuclear ? Math.max(40, Math.min(58, W * 0.13)) : Math.max(32, Math.min(46, W * 0.105))).toFixed(1) + "px");
      L.appendChild(ms);
      const startedAt = performance.now() - Math.max(0, Math.min(dur * 0.35, Date.now() - (Number(m.at) || Date.now())));
      const a = active = { seq: m.seq, phase: "fly", to: m.to, dur: dur, t: 0, pt: { x: p0.x, y: p0.y }, ang: 0, raf: 0, el: ms, startedAt: startedAt, lastDotAt: 0 };
      log.push({ seq: m.seq, from: m.from, to: m.to, at: Date.now() }); if (log.length > 30) log.shift();
      const sz = m.nuclear ? Math.max(40, Math.min(58, W * 0.13)) : Math.max(32, Math.min(46, W * 0.105));
      const frame = (now) => {
        if (active !== a) return;
        const raw = Math.min(1, Math.max(0, (now - a.startedAt) / dur));
        const e = raw * raw * (3 - 2 * raw) * 0.35 + raw * 0.65;   /* 약간 가속 */
        const u = 1 - e;
        const x = u * u * p0.x + 2 * u * e * ctlX + e * e * p2.x;
        const y = u * u * p0.y + 2 * u * e * ctlY + e * e * p2.y;
        const tx = 2 * u * (ctlX - p0.x) + 2 * e * (p2.x - ctlX);
        const ty = 2 * u * (ctlY - p0.y) + 2 * e * (p2.y - ctlY);
        const ang = Math.atan2(ty, tx) * 180 / Math.PI;
        a.t = raw; a.pt = { x: x, y: y }; a.ang = ang;
        a.el.style.transform = `translate(${(x - sz / 2).toFixed(1)}px, ${(y - sz * 0.25).toFixed(1)}px) rotate(${ang.toFixed(1)}deg)`;
        if (now - a.lastDotAt > 42) {
          a.lastDotAt = now;
          const dot = document.createElement("i"); dot.className = "tt-missile-dot";
          dot.style.left = x.toFixed(1) + "px"; dot.style.top = y.toFixed(1) + "px";
          const dots = L.querySelectorAll(".tt-missile-dot");
          if (dots.length > 14) dots[0].remove();
          L.appendChild(dot);
          setTimeout(() => { if (dot.parentNode) dot.parentNode.removeChild(dot); }, 520);
        }
        if (raw < 1) a.raf = requestAnimationFrame(frame);
        else { a.raf = 0; a.phase = "arrived"; }
      };
      a.raf = requestAnimationFrame(frame);
      return true;
    }
    /* 폭발: 목표 타일 위 섬광·충격파·파티클 — boom=true 상태를 받으면 1회 재생
       v11.2 — nuclear=true 면 일반 미사일보다 훨씬 큰 메테오 충돌 폭발 구름 + 전화면 섬광 + 충격파 3겹 + 유성 파티클 */
    function boom(idx, nuclear, blast) {
      const L = layer(); if (!L) return false;
      const W = L.clientWidth, H = L.clientHeight;
      const target = idx != null ? idx : (active ? active.to : null);
      const p2 = (target != null ? tileCenter(target, L) : null) || { x: W / 2, y: H / 2 };
      if (active && active.el) { active.el.remove(); active.el = null; try { cancelAnimationFrame(active.raf); } catch {} active.phase = "boom"; active.t = 1; active.pt = { x: p2.x, y: p2.y }; }
      const box = document.createElement("div"); box.className = nuclear ? "tt-boom tt-nuke" : "tt-boom";
      box.style.left = p2.x.toFixed(1) + "px"; box.style.top = p2.y.toFixed(1) + "px";
      const sz = Math.max(40, Math.min(64, W * 0.16));
      if (nuclear) {
        const ns = Math.max(96, Math.min(156, W * 0.40));
        box.style.setProperty("--nsz", ns.toFixed(1) + "px");
        let ph = `<i class="tt-nuke-core"></i><i class="tt-nuke-shock s1"></i><i class="tt-nuke-shock s2"></i><i class="tt-nuke-shock s3"></i>
          <div class="tt-nuke-cloud"><i class="tt-nuke-cap"></i><i class="tt-nuke-stem"></i><i class="tt-nuke-base"></i><i class="tt-nuke-glow"></i></div>
          <em class="tt-nuke-emoji">☄️</em>`;
        for (let k = 0; k < 30; k++) {
          const ang = (k / 30) * Math.PI * 2 + (k % 4) * 0.17;
          const dist = ns * (0.72 + (k % 6) * 0.2);
          ph += `<i class="tt-nuke-p" style="--px:${(Math.cos(ang) * dist).toFixed(1)}px;--py:${(Math.sin(ang) * dist).toFixed(1)}px;--pd:${(k * 0.014).toFixed(2)}s;--pc:${k % 4 === 0 ? "#ffffff" : k % 4 === 1 ? "#fff27a" : k % 4 === 2 ? "#ff9b2f" : "#ff4a1c"};--ps:${(0.6 + (k % 4) * 0.2).toFixed(2)}"></i>`;
        }
        for (let k = 0; k < 8; k++) {
          ph += `<i class="tt-nuke-smoke" style="--sx:${((k - 3.5) * ns * 0.22).toFixed(1)}px;--sd:${(k * 0.05).toFixed(2)}s"></i>`;
        }
        box.innerHTML = ph;
        L.appendChild(box);
        /* 전화면 섬광 (body에 fixed로 붙여 보드 밖까지 하얗게) */
        try {
          const fl = document.createElement("div"); fl.className = "tt-nuke-flash";
          document.body.appendChild(fl);
          setTimeout(() => { if (fl.parentNode) fl.parentNode.removeChild(fl); }, 900);
        } catch (e) {}
        setTimeout(() => { if (box.parentNode) box.parentNode.removeChild(box); }, 2600);
        /* 폭발한 도시 타일들 모두 흔들림 */
        try {
          const ids = (blast && blast.length ? blast : [target]);
          ids.forEach((ii) => {
            const tel = L.parentElement && L.parentElement.querySelector(`.tt-tile[data-i="${ii}"]`);
            if (tel) { tel.classList.remove("tt-boomed"); void tel.offsetWidth; tel.classList.add("tt-boomed"); setTimeout(() => { try { tel.classList.remove("tt-boomed"); } catch (e) {} }, 620); }
          });
        } catch (e) {}
        return true;
      }
      let ph = `<i class="tt-boom-core"></i><i class="tt-boom-ring r1"></i><i class="tt-boom-ring r2"></i><em class="tt-boom-emoji">💥</em>`;
      for (let k = 0; k < 18; k++) {
        const ang = (k / 18) * Math.PI * 2 + (k % 3) * 0.22;
        const dist = sz * (0.75 + (k % 5) * 0.22);
        ph += `<i class="tt-boom-p" style="--px:${(Math.cos(ang) * dist).toFixed(1)}px;--py:${(Math.sin(ang) * dist).toFixed(1)}px;--pd:${(k * 0.018).toFixed(2)}s;--pc:${k % 3 === 0 ? "#fff3b0" : (k % 3 === 1 ? "#ffb300" : "#ff5a1f")};--ps:${(0.55 + (k % 4) * 0.18).toFixed(2)}"></i>`;
      }
      for (let k = 0; k < 5; k++) {
        ph += `<i class="tt-boom-smoke" style="--sx:${((k - 2) * sz * 0.34).toFixed(1)}px;--sd:${(k * 0.06).toFixed(2)}s"></i>`;
      }
      box.innerHTML = ph;
      L.appendChild(box);
      setTimeout(() => { if (box.parentNode) box.parentNode.removeChild(box); }, 1500);
      /* 목표 타일 흔들림 */
      try {
        const tel = L.parentElement && L.parentElement.querySelector(`.tt-tile[data-i="${target}"]`);
        if (tel) { tel.classList.remove("tt-boomed"); void tel.offsetWidth; tel.classList.add("tt-boomed"); setTimeout(() => { try { tel.classList.remove("tt-boomed"); } catch (e) {} }, 520); }
      } catch (e) {}
      return true;
    }
    /* v11.2 — 🛡️ 배리어 요격: 방어 도시에서 하늘로 역방향 요격 미사일이 솟아 공중에서 교차 폭발 */
    function intercept(from, to, opts) {
      const L = layer(); if (!L) return false;
      const W = L.clientWidth, H = L.clientHeight;
      const o = opts || {};
      const tiles = (o.tiles && o.tiles.length) ? o.tiles : [to];
      const targets = tiles.map((ii) => tileCenter(ii, L)).filter(Boolean);
      const ground = targets.length ? targets[0] : (tileCenter(to, L) || { x: W / 2, y: H / 2 });
      const p0 = tileCenter(from, L) || { x: W / 2, y: H / 2 };
      const mid = { x: (p0.x + ground.x) / 2, y: Math.max(10, Math.min(p0.y, ground.y) - Math.max(32, H * 0.17)) };
      const box = document.createElement("div"); box.className = "tt-intercept";
      box.style.left = mid.x.toFixed(1) + "px"; box.style.top = mid.y.toFixed(1) + "px";
      let ph = `<i class="tt-int-ring r1"></i><i class="tt-int-ring r2"></i><i class="tt-int-core"></i><em class="tt-int-emoji">🛡️</em>`;
      for (let k = 0; k < 16; k++) {
        const ang = (k / 16) * Math.PI * 2 + (k % 3) * 0.2;
        const dist = 34 + (k % 4) * 12;
        ph += `<i class="tt-int-p" style="--px:${(Math.cos(ang) * dist).toFixed(1)}px;--py:${(Math.sin(ang) * dist).toFixed(1)}px;--pd:${(k * 0.02).toFixed(2)}s;--pc:${k % 2 ? "#9be7ff" : "#fff3a8"}"></i>`;
      }
      box.innerHTML = ph;
      L.appendChild(box);
      targets.forEach((g, gi) => {
        const rk = document.createElement("div"); rk.className = "tt-interceptor";
        rk.innerHTML = `<svg viewBox="0 0 40 20" aria-hidden="true"><path d="M3 10 L0.5 3.6 Q0.2 2.2 1.6 2.8 L8 7.4 Z" fill="#7fd0ff" stroke="#0d4a6e" stroke-width=".8"/><path d="M3 10 L0.5 16.4 Q0.2 17.8 1.6 17.2 L8 12.6 Z" fill="#7fd0ff" stroke="#0d4a6e" stroke-width=".8"/><path d="M28 6.4 C32 7 37.6 8.8 40 10 C37.6 11.2 32 13 28 13.6 Z" fill="#4aa8ff" stroke="#0d4a6e" stroke-width=".9"/><path d="M6 7.2 C12 5.8 24 5.8 31 6.8 C33.2 7.3 34 8.8 34 10 C34 11.2 33.2 12.7 31 13.2 C24 14.2 12 14.2 6 12.8 C4.2 12.3 3.4 11.3 3.4 10 C3.4 8.7 4.2 7.7 6 7.2 Z" fill="#dff6ff" stroke="#1c5b86" stroke-width="1"/></svg><i class="tt-int-flame"></i>`;
        rk.style.left = g.x.toFixed(1) + "px"; rk.style.top = g.y.toFixed(1) + "px";
        const dx = mid.x - g.x, dy = mid.y - g.y;
        rk.style.setProperty("--dx", dx.toFixed(1) + "px"); rk.style.setProperty("--dy", dy.toFixed(1) + "px");
        rk.style.setProperty("--rot", (Math.atan2(dy, dx) * 180 / Math.PI).toFixed(1) + "deg");
        rk.style.setProperty("--dly", (gi * 0.07).toFixed(2) + "s");
        L.appendChild(rk);
        setTimeout(() => { if (rk.parentNode) rk.parentNode.removeChild(rk); }, 1300);
      });
      log.push({ seq: 0, from: from, to: to, at: Date.now(), intercept: true }); if (log.length > 30) log.shift();
      setTimeout(() => { if (box.parentNode) box.parentNode.removeChild(box); }, 1900);
      return true;
    }
    function stop() { wipe(); }
    return { start, boom, intercept, wipe, stop, state, log: () => log.slice() };
  })();

  /* ============================================================
     🎙️ CharacterVoicePlayer v9.3 — 6인 전원 개별 전용 한국어 보이스 78줄
       (/traveltown/voice/{char}/{lineId}.mp3 · hana·ren·luna·daniel·jihu·haru × 13줄)
       - charId 기준 재생 (없으면 jihu) · excited/joy/sad/despair 01~03 + levelup
       - window.__win98Muted 이면 audio.play()·speechSynthesis 폴백 모두 건너뜀
       - lastPlayedId[char:emotion] 로 같은 캐릭터·감정의 같은 대사 연속 재생 방지
       - 새 대사 전에 현재 오디오 pause+rewind (겹침 없음)
       - audio.play() 거부 시 speechSynthesis pitch/rate 폴백
  ============================================================ */
  const Voice = (function () {
    const AUDIO_BASE_PATH = "/traveltown/voice";
    const AUDIO_EXT = "mp3";
    const AUDIO_VER = "103";   /* v10.3 — 필살기 보이스 ult_01 추가 캐시 버스팅 (?v=103) */
    const AUDIO_CHAR_VER = { daniel: "115" };   /* v11.5 — 다니엘 보이스 16종 리뉴얼 캐시 버스팅 (?v=115) */
    const LINES = {};
    CHAR_ORDER.forEach((c) => {
      LINES[c] = {
        excited: ["excited_01", "excited_02", "excited_03"], joy: ["joy_01", "joy_02", "joy_03"],
        sad: ["sad_01", "sad_02", "sad_03"], despair: ["despair_01", "despair_02", "despair_03"], levelup: ["levelup"],
        welcome: ["welcome_01"],   /* v9.9 — 남의 땅 도착 시 땅 주인의 "환영합니다!" (하루는 "환영합니다냥!") */
        select: ["select_01"],     /* v9.9 — 로비에서 캐릭터를 고를 때 각자의 고유 인사 */
        ult: ["ult_01"],           /* v10.3 — ⚡ 필살기 전용 샤우팅 */
      };
    });
    const FALLBACK_TEXT = {
      f: { excited: "오예! 신난다!", joy: "와아! 대박이야!", sad: "으앙… 내 돈…", despair: "안 돼… 끝인가 봐…", levelup: "레벨 업!", welcome: "환영합니다!", select: "안녕! 잘 부탁해!" },
      m: { excited: "좋아, 간다!", joy: "크하, 완벽해!", sad: "하… 뼈아프네.", despair: "끝났군…", levelup: "레벨 업!", welcome: "환영합니다!", select: "안녕! 잘 부탁해!" },
    };
    const CHAR_PITCH = { hana: 1.28, ren: 0.9, luna: 1.34, daniel: 0.84, jihu: 1.36, haru: 1.66 };
    let currentAudio = null;
    const lastPlayedId = new Map();   /* `${char}:${emotion}` → 마지막 lineId */
    let seq = 0, lastEntry = null;
    const log = [];
    const isMuted = () => !!window.__win98Muted;
    const genderOf = (charId) => GENDER[charId] || "m";
    const charOfVoice = (charId) => (CHARS[charId] ? charId : "jihu");
    const srcFor = (charId, lineId) => { const ch = charOfVoice(charId); return `${AUDIO_BASE_PATH}/${ch}/${lineId}.${AUDIO_EXT}?v=${AUDIO_CHAR_VER[ch] || AUDIO_VER}`; };
    function pickLine(charId, emotion, explicitId) {
      const ch = charOfVoice(charId);
      const bank = (LINES[ch] && LINES[ch][emotion]) || LINES[ch].joy;
      if (explicitId && bank.includes(explicitId)) return explicitId;
      const key = `${ch}:${emotion}`;
      const prev = lastPlayedId.get(key);
      const pool = bank.filter((id) => id !== prev);
      return pool.length ? pool[rnd(pool.length)] : bank[0];
    }
    function stop() {
      if (!currentAudio) return;
      try { currentAudio.pause(); currentAudio.currentTime = 0; } catch {}
    }
    function isPlaying() {
      try { return !!(currentAudio && !currentAudio.paused && !currentAudio.ended); } catch { return false; }
    }
    function _speakFallback(charId, gender, emotion, text) {
      try {
        const ss = window.speechSynthesis;
        const U = window.SpeechSynthesisUtterance;
        if (!ss || !U) return false;
        const u = new U(text || FALLBACK_TEXT[gender][emotion]);
        u.lang = "ko-KR";
        u.pitch = Math.max(0.5, Math.min(2, (CHAR_PITCH[charId] == null ? (gender === "f" ? 1.25 : 0.9) : CHAR_PITCH[charId]) + ({ excited: 0.16, joy: 0.12, sad: -0.08, despair: -0.2, levelup: 0.18 }[emotion] || 0)));
        u.rate = ({ excited: 1.08, joy: 1.05, sad: 0.92, despair: 0.82, levelup: 1.02 }[emotion] || 1);
        try { ss.cancel(); } catch {}
        ss.speak(u);
        return true;
      } catch { return false; }
    }
    function play(charId, emotion, opts) {
      const o = opts || {};
      const char = charOfVoice(charId);
      const gender = o.gender || genderOf(char);
      let emo = (LINES[char] && LINES[char][emotion]) ? emotion : "joy";
      let lineId;
      if (o.lineId && (/^(excited|joy|sad|despair)_0[1-3]$/.test(o.lineId) || o.lineId === "levelup" || o.lineId === "welcome_01" || o.lineId === "select_01" || o.lineId === "ult_01")) {
        /* 명시적 lineId(예: 파산 despair_02 · 호텔 joy_03 · 통행료 sad_02 · 레벨업 levelup · 환영 welcome_01 · 선택 인사 select_01)가 최우선 */
        emo = o.lineId === "levelup" ? "levelup" : (o.lineId === "welcome_01" ? "welcome" : (o.lineId === "select_01" ? "select" : (o.lineId === "ult_01" ? "ult" : o.lineId.split("_")[0])));
        lineId = o.lineId;
      } else {
        lineId = pickLine(char, emo, null);
      }
      const id = `${char}_${lineId}`;
      const src = srcFor(char, lineId);
      const muted = isMuted();
      const entry = { seq: ++seq, id, char: char, lineId, gender, emotion: emo, charId: char, role: o.role || "", at: Date.now(), src, muted, played: false, fallback: false, error: "" };
      log.push(entry); if (log.length > 120) log.shift();
      lastEntry = entry;
      lastPlayedId.set(`${char}:${emo}`, lineId);
      if (muted) return entry;          /* 소리 끔 — play()도 폴백도 안 함 */
      stop();                            /* 겹침 방지: 이전 대사 정지+되감기 */
      try {
        const a = new Audio(src);
        currentAudio = a;
        a.volume = 0.95;
        const pr = a.play();
        if (pr && pr.then) {
          pr.then(() => { entry.played = true; }).catch((err) => {
            entry.error = String((err && err.message) || err);
            if (!isMuted()) entry.fallback = _speakFallback(char, gender, emo, o.text);
          });
        } else { entry.played = true; }
      } catch (e) {
        entry.error = String(e);
        if (!isMuted()) entry.fallback = _speakFallback(char, gender, emo, o.text);
      }
      return entry;
    }
    return { play, stop, isPlaying, last: () => lastEntry, log: () => log.slice(), genderOf, pickLine, lines: LINES, chars: CHAR_ORDER.slice(), srcFor, basePath: AUDIO_BASE_PATH, ext: AUDIO_EXT };
  })();

  /* ============================================================
     🎵 v7.7 — 트래블타운 BGM (Suno 'Rubato Felt Piano' · /traveltown/bgm/theme.mp3)
       · 입장(랜딩) 화면부터 자동 루프 · iOS Safari 자동재생 제한은 TravelTown 창 안 첫 터치에 해제
       · 상단바 🎵 = 1탭 끄기/켜기, ▾ = 볼륨 슬라이더 팝오버(0~100%)
       · tt_bgm_muted("1"/"0") · tt_bgm_vol("0.45") localStorage 저장
       · 전역 소리 끔(window.__win98Muted)이면 잠시 멈추고, 풀리면 사용자의 BGM 설정대로 재개
       · 캐릭터 음성(CharacterVoicePlayer)·주사위 실녹음(DiceAudio)·SFX·'뽁' 소리와 완전 독립!
  ============================================================ */
  const BGM_SRC = "/traveltown/bgm/theme.mp3?v=84";
  const BGM_INGAME_SRC = "/traveltown/bgm/ingame.mp3?v=84";
  const BGM_TRACKS = { theme: BGM_SRC, ingame: BGM_INGAME_SRC };
  const BGM_DEFAULT_VOL = 0.45;
  const BGM_XFADE_MS = 900; /* v7.9 — 랜딩/로비(theme) ↔ 본판(ingame) 크로스페이드 */
  const Bgm = (function () {
    const players = {};        /* name -> { el, fade } (v7.9 — 두 트랙 동시 제어) */
    let want = false;          /* TravelTown 창이 열려 있고 BGM을 틀고 싶은 상태 */
    let armed = false;         /* iOS 자동재생 차단 → 첫 터치 대기 중 */
    let unlockBound = false;
    let userMuted = false;     /* 🎵 버튼(사용자 BGM 끄기) — localStorage tt_bgm_muted */
    let vol = BGM_DEFAULT_VOL; /* 0~1 — localStorage tt_bgm_vol */
    let lastGlobalMuted = !!window.__win98Muted;
    let duck = 1, duckTimer = null;   /* v7.8 — 워프 오프닝 동안 잠깐 볼륨을 낮췄다가 되돌림 */
    let track = "theme";       /* v7.9 — 지금 틀어야 하는 트랙: theme(랜딩·로비) | ingame(본판) */
    let xfadeTimer = null;
    let splashHold = false;    /* v11.1 — 워프 출발 스플래시 동안 BGM 완전 정지(동영상 소리만 들리게) */
    let landingHold = false;   /* v11.9 — 라이브 타이틀 영상의 원본 소리가 켜져 있는 동안 BGM 완전 정지(겹침 0) */
    const log = [];
    try { userMuted = localStorage.getItem("tt_bgm_muted") === "1"; } catch {}
    try { const v = parseFloat(localStorage.getItem("tt_bgm_vol")); if (isFinite(v) && v >= 0 && v <= 1) vol = v; } catch {}

    const isGlobalMuted = () => !!window.__win98Muted;
    const winOpen = () => win.classList.contains("open");
    const pageHidden = () => !!document.hidden;
    const enabled = () => want && !userMuted && !isGlobalMuted() && winOpen() && !pageHidden() && !splashHold && !landingHold;
    const curPlayer = () => players[track] || null;   /* 없으면 null (ensurePlayer가 만들어 줌) */
    const curAudio = () => { const p = players[track]; return p ? p.el : null; };

    function save() {
      try { localStorage.setItem("tt_bgm_muted", userMuted ? "1" : "0"); } catch {}
      try { localStorage.setItem("tt_bgm_vol", String(Math.round(vol * 100) / 100)); } catch {}
    }
    function note(ev, extra) {
      const a = curAudio();
      const e = Object.assign({ ev: ev, at: Date.now(), muted: userMuted, globalMuted: isGlobalMuted(), vol: vol,
        track: track, paused: a ? a.paused : true, armed: armed, want: want }, extra || {});
      log.push(e); if (log.length > 90) log.shift();
      return e;
    }
    function ensurePlayer(name) {
      if (players[name]) return players[name];
      try {
        const el = new Audio(BGM_TRACKS[name]);
        el.loop = true;
        el.preload = "auto";
        el.volume = 0;
        el.addEventListener("error", () => note("error", { code: el.error ? el.error.code : 0, track: name }));
        players[name] = { el: el, fade: 0 };
        return players[name];
      } catch { return null; }
    }
    function applyGains() {
      const on = enabled();
      Object.keys(players).forEach((name) => {
        const p = players[name];
        const target = on && name === track ? vol * duck * p.fade : 0;
        try { p.el.volume = Math.max(0, Math.min(1, target)); } catch {}
      });
    }
    function playTrack(name) {
      const p = ensurePlayer(name); if (!p) return;
      if (!p.el.paused) return;
      let pr;
      try { pr = p.el.play(); } catch (e) { note("error", { error: String(e), track: name }); armUnlock(); updateUI(); return; }
      if (pr && pr.then) {
        pr.then(() => { armed = false; disarmUnlock(); note("playing", { track: name }); updateUI(); })
          .catch((err) => { note("blocked", { error: String((err && err.name) || err), track: name }); armUnlock(); updateUI(); });
      } else { armed = false; disarmUnlock(); note("playing", { track: name }); }
    }
    function onUnlockTap() {
      if (!enabled()) return;
      const p = ensurePlayer(track); if (!p) return;
      if (!p.el.paused) { armed = false; disarmUnlock(); updateUI(); return; }
      if (p.fade <= 0) p.fade = 1;
      applyGains();
      playTrack(track);
    }
    function armUnlock() {
      if (unlockBound) return;
      unlockBound = true; armed = true;
      win.addEventListener("pointerdown", onUnlockTap, { capture: true, passive: true });
      win.addEventListener("touchstart", onUnlockTap, { capture: true, passive: true });
    }
    function disarmUnlock() {
      if (!unlockBound) return;
      unlockBound = false; armed = false;
      win.removeEventListener("pointerdown", onUnlockTap, { capture: true });
      win.removeEventListener("touchstart", onUnlockTap, { capture: true });
    }
    /* v7.9 — 트랙 전환: 새 트랙은 0→1, 옛 트랙은 1→0으로 부드럽게 크로스페이드 */
    function startXfade(ms) {
      const dur = ms == null ? BGM_XFADE_MS : Math.max(0, Number(ms) || 0);
      clearInterval(xfadeTimer); xfadeTimer = null;
      const names = Object.keys(BGM_TRACKS);
      names.forEach((n) => ensurePlayer(n));
      const start = {}; const t0 = performance.now();
      names.forEach((n) => { start[n] = players[n] ? players[n].fade : 0; });
      const step = () => {
        const k = dur > 0 ? Math.min(1, (performance.now() - t0) / dur) : 1;
        names.forEach((n) => {
          const p = players[n]; if (!p) return;
          const s0 = start[n] || 0;
          const target = n === track ? 1 : 0;
          p.fade = s0 + (target - s0) * k;
        });
        applyGains();
        if (k >= 1) {
          clearInterval(xfadeTimer); xfadeTimer = null;
          names.forEach((n) => {
            const p = players[n]; if (!p) return;
            if (n !== track) {
              p.fade = 0;
              if (!p.el.paused) { try { p.el.pause(); } catch {} }
              try { p.el.currentTime = 0; } catch {}
            }
          });
          applyGains(); updateUI();
        }
      };
      step();
      if (dur > 0) xfadeTimer = setInterval(step, 30);
    }
    function setTrack(name) {
      if (!BGM_TRACKS[name] || name === track) return;
      const old = track;
      track = name;
      note("track", { from: old, to: name });
      if (!enabled()) {
        /* 꺼져 있을 때 트랙이 바뀌면 페이드를 깨끗이 0으로 — 다음에 켤 때 새 트랙이 처음부터 1로 시작 */
        Object.keys(players).forEach((n) => { const p = players[n]; p.fade = 0; if (!p.el.paused) { try { p.el.pause(); } catch {} } });
        updateUI(); return;
      }
      const p = ensurePlayer(track); if (!p) return;
      p.fade = 0.001;
      playTrack(track);
      startXfade(BGM_XFADE_MS);
    }
    function apply() {
      if (enabled()) {
        Object.keys(players).forEach((n) => {
          if (n === track) return;
          const q = players[n];
          if (!q.el.paused) { try { q.el.pause(); } catch {} }
          q.fade = 0;
        });
        const p = ensurePlayer(track);
        if (!p) { updateUI(); return; }
        if (p.el.paused && p.fade <= 0 && !xfadeTimer) p.fade = 1; /* 처음 시작·재개 — 바로 들리게 */
        applyGains();
        if (p.el.paused) playTrack(track);
      } else {
        let stopped = false;
        Object.keys(players).forEach((n) => {
          const el = players[n].el;
          if (!el.paused) { try { el.pause(); stopped = true; } catch {} }
        });
        if (stopped) note("paused");
        applyGains();
      }
      updateUI();
    }
    function start() { want = true; apply(); }
    /* v11.1 — 출발 스플래시 동안 BGM 정지(일시정지) → 스플래시 종료 순간 해제되면 ingame 트랙이 처음부터 재생 */
    function setSplashHold(on) {
      const next = !!on;
      if (splashHold === next) return splashHold;
      splashHold = next;
      note(splashHold ? "splash-hold" : "splash-release");
      if (splashHold) {
        Object.keys(players).forEach((n) => { const el = players[n].el; if (!el.paused) { try { el.pause(); } catch {} } });
        applyGains();
        updateUI();
      } else {
        apply();
      }
      return splashHold;
    }
    /* v11.9 — 라이브 타이틀 영상 원본 소리 재생 중 BGM 정지(별도 hold · 워프 splashHold 와 독립) */
    function setLandingHold(on) {
      const next = !!on;
      if (landingHold === next) return landingHold;
      landingHold = next;
      note(landingHold ? "landing-hold" : "landing-release");
      if (landingHold) {
        Object.keys(players).forEach((n) => { const el = players[n].el; if (!el.paused) { try { el.pause(); } catch {} } });
        applyGains();
        updateUI();
      } else {
        apply();
      }
      return landingHold;
    }
    function stop() {
      want = false;
      Object.keys(players).forEach((n) => { const el = players[n].el; if (!el.paused) { try { el.pause(); } catch {} } });
      note("stop"); disarmUnlock(); updateUI();
    }
    function setMuted(m) { userMuted = !!m; save(); note(userMuted ? "mute" : "unmute"); apply(); }
    function toggle() { setMuted(!userMuted); }
    function setVolume(v) {
      const nv = Math.max(0, Math.min(1, Number(v) || 0));
      vol = nv; save();
      applyGains();
      note("volume", { vol: vol });
      updateUI();
    }
    function syncGlobalMuted() {
      const g = isGlobalMuted();
      if (g !== lastGlobalMuted) { lastGlobalMuted = g; note(g ? "global-mute" : "global-unmute"); apply(); }
    }
    /* v7.8 — BGM 더킹(0~1). rampMs를 주면 부드럽게 올리고 내린다 */
    function setDuck(f, rampMs) {
      const target = Math.max(0, Math.min(1, Number(f) >= 0 ? Number(f) : 1));
      const prev = duck;
      clearInterval(duckTimer); duckTimer = null;
      if (!rampMs) { duck = target; applyGains(); return; }
      const t0 = performance.now();
      duckTimer = setInterval(() => {
        const k = Math.min(1, (performance.now() - t0) / rampMs);
        duck = prev + (target - prev) * k;
        applyGains();
        if (k >= 1) { clearInterval(duckTimer); duckTimer = null; duck = target; applyGains(); }
      }, 25);
      note("duck", { duck: duck });
    }
    function state() {
      const a = curAudio();
      const p = curPlayer();
      const fades = {};
      Object.keys(players).forEach((n) => { fades[n] = +((players[n].fade || 0).toFixed(3)); });
      return {
        src: BGM_TRACKS[track], track: track, tracks: Object.assign({}, BGM_TRACKS),
        themeSrc: BGM_SRC, ingameSrc: BGM_INGAME_SRC,
        muted: userMuted, volume: vol, percent: Math.round(vol * 100),
        playing: !!(a && !a.paused), paused: a ? a.paused : true,
        currentTime: a ? +(a.currentTime || 0).toFixed(2) : 0,
        duration: a && isFinite(a.duration) ? +(a.duration || 0).toFixed(2) : 0,
        loop: a ? !!a.loop : true, wanted: want, armed: armed, globalMuted: isGlobalMuted(), splashHold: splashHold, landingHold: landingHold,
        winOpen: winOpen(), pageHidden: pageHidden(), crossfading: !!xfadeTimer,
        fades: fades,
        audible: !!(a && !a.paused && !a.muted && a.volume > 0),
        duck: +duck.toFixed(3), effectiveVolume: enabled() ? +(vol * duck * (p ? p.fade : 0)).toFixed(3) : 0,
        readyState: a ? a.readyState : 0,
      };
    }
    function updateUI() {
      const btn = $("ttBgmBtn"), ico = $("ttBgmIco"), toggleBtn = $("ttBgmToggle"), range = $("ttBgmRange"), pct = $("ttBgmPct"), wrap = $("ttBgmWrap");
      if (!btn) return;
      const p = Math.round(vol * 100);
      const off = userMuted || vol <= 0;
      if (ico) ico.textContent = userMuted ? "🔇" : (isGlobalMuted() ? "🔕" : "🎵");
      btn.classList.toggle("off", off);
      btn.setAttribute("aria-pressed", userMuted ? "true" : "false");
      btn.setAttribute("aria-label", userMuted ? "배경음악 켜기" : "배경음악 끄기");
      btn.title = userMuted ? "배경음악 켜기" : (isGlobalMuted() ? "전체 소리가 꺼져 있어요" : "배경음악 끄기");
      if (range && document.activeElement !== range) range.value = String(p);
      if (pct) pct.textContent = userMuted ? "꺼짐" : p + "%";
      if (toggleBtn) {
        toggleBtn.textContent = userMuted ? "🔇 꺼짐 — 누르면 켜기" : "🔊 켜짐 — 누르면 끄기";
        toggleBtn.setAttribute("aria-pressed", userMuted ? "true" : "false");
        toggleBtn.classList.toggle("off", userMuted);
      }
      if (wrap) wrap.classList.toggle("muted", off);
    }
    return { start, stop, apply, toggle, setMuted, setVolume, setDuck, setTrack, setSplashHold, setLandingHold, syncGlobalMuted, state, updateUI,
      log: () => log.slice(), source: BGM_SRC, ingameSource: BGM_INGAME_SRC, tracks: BGM_TRACKS, defaultVolume: BGM_DEFAULT_VOL };
  })();
  /* 전역 소리 끔(desktop.js의 sfxBtn → window.__win98Muted)을 즉시 감지 */
  (function hookGlobalMute() {
    let hooked = false;
    try {
      let _gm = !!window.__win98Muted;
      Object.defineProperty(window, "__win98Muted", {
        configurable: true, enumerable: true,
        get() { return _gm; },
        set(v) { _gm = !!v; try { Bgm.syncGlobalMuted(); } catch {} try { LandingHero.syncGlobalMute(); } catch {} },
      });
      hooked = true;
    } catch {}
    if (!hooked) setInterval(() => { try { Bgm.syncGlobalMuted(); } catch {} try { LandingHero.syncGlobalMute(); } catch {} }, 300);
    document.addEventListener("visibilitychange", () => { try { Bgm.apply(); } catch {} });
  })();

  function toggleBgmPop(force) {
    const pop = $("ttBgmPop"), btn = $("ttBgmOpenBtn");
    if (!pop) return;
    const open = force === undefined ? pop.hidden : !!force;
    pop.hidden = !open;
    if (btn) btn.setAttribute("aria-expanded", open ? "true" : "false");
    if (open) { const r = $("ttBgmRange"); if (r) r.value = String(Bgm.state().percent); }
  }
  function closeBgmPop() { const pop = $("ttBgmPop"); if (pop && !pop.hidden) toggleBgmPop(false); }

  /* v7.7 — 실기기 iPhone Safari 높이 대응: #ttView의 실제 높이를 보고 창 높이 클래스를 갱신
     v11.9 — 라이브 타이틀 화면: 영상(720×1280)이 폭 100% 기준 9:16 비율 그대로 흐르고,
     아래 열려 있는 방·코드 입장·닉네임 패널은 스크롤로 이어지므로 히어로 높이 압축 로직은 제거 */
  function fitLandingClass() {
    const v = $("ttView");
    if (!v) return;
    const h = v.clientHeight || 0;
    win.classList.toggle("tt-h-compact", h > 0 && h < 720);
    win.classList.toggle("tt-h-tight", h > 0 && h < 640);
    win.classList.toggle("tt-h-short", h > 0 && h < 592);
  }

  /* ============================================================
     🚀 v8.4 — 단일 소실점(1-Point Perspective) 일체형 하이퍼스페이스 워프 오프닝
       · v7.8 의 컨셉아트 GIF/영상 + 별도 빛줄기 오버레이 이중 구조를 완전히 제거하고,
         풀스크린 <canvas> 하나(DPR 반영·60fps)에서 화면 정중앙 소실점 (cx = w/2, cy = h/2)으로
         모든 별이 하나의 3D z-깊이 수식으로 일제히 방사형 스트릭이 된다.
       · 0.00–0.40s  깊은 우주 정지 대기 — 작은 별빛 반짝임 · 중심 소실점 미세 맥동
       · 0.40–1.55s  스냅 가속 — 모든 별이 같은 소실점에서 굵고 날카로운 광선으로 뻗음
       · 1.55–2.35s  워프 터널 절정 — «트래블타운 · 세계여행 출발!» 타이틀 펀치인
       · 2.35–2.75s  중앙에서 퍼지는 보라-화이트 플래시 → 세계지도 보드로 매끄럽게 전환
       · 색감: 컨셉아트(204C3C75)의 깊은 우주 남색 → 보라/마젠타 → 시안/파랑 → 눈부신 흰색 코어
       · window.__win98Muted 존중 · prefers-reduced-motion 이면 정지 타이틀만 · BGM 더킹
  ============================================================ */
  const WARP_MS = 2750;         /* v11.1 — 캔버스 폴백(동영상 로드 실패 시) 길이 */
  const WARP_SNAP_T = 400;      /* 모든 별이 소실점에서 광선으로 터지는 순간 */
  const WARP_TITLE_T = 1550;    /* 타이틀 펀치인 */
  const WARP_FLASH_T = 2350;    /* 중앙 보라-화이트 플래시 시작 */
  const WARP_CANVAS_SKIP_AT = 650;   /* 캔버스 폴백 건너뛰기 표시 시점 */
  /* v11.1 — 사용자가 만든 워프 터널 동영상(10초 · 540×960 · 원본 오디오 그대로)을 출발 스플래시 배경·소리로 사용
     · 우하단 Gemini 별표 워터마크만 크롭(572×1017 → 540×960, 9:16 유지) · H.264 faststart 2.05MB · AAC 48k stereo는 원본 그대로 */
  const WARP_VIDEO_SRC = "/traveltown/warp/warp-intro-v111.mp4?v=113";
  const WARP_VIDEO_POSTER = "/traveltown/warp/warp-intro-v111-poster.webp?v=113";
  const WARP_VIDEO_MS = 9800;        /* 자동 종료 — 10초 원본의 하이라이트(에너지 코어·번개)까지 재생 */
  const WARP_VIDEO_FADE = 900;       /* 종료 직전 0.9초 영상 음량 페이드아웃(뚝 끊김 0) */
  const WARP_VIDEO_REDUCED_MS = 1500;/* prefers-reduced-motion: 포스터 정지 화면 + 타이틀 */
  const WARP_TITLE_DELAY = 120;      /* 영상 첫 프레임 위로 타이틀 펀치인 */
  const WARP_SKIP_AT = 3500;         /* v11.1 — 건너뛰기 버튼·탭 스킵 허용 시점(최소 3.5초 이후) */
  const Warp = (function () {
    let active = false, startedAt = 0, raf = 0, hideTimer = 0, skipTimer = 0, restoreTimer = 0, endTimer = 0, titleTimer = 0;
    let reduced = false, skipped = false, phase = "idle", frames = 0;
    /* v11.1 — mode: "video"(기본) · "canvas"(동영상 실패 시 폴백) */
    let mode = "", vid = null, videoBlocked = false, videoErr = false, videoDurMs = WARP_VIDEO_MS, doneCbs = [];
    let canvas = null, ctx = null, W = 0, H = 0, dpr = 1, inited = false;
    let stars = [], lastNow = 0, lastT = 0, flashVal = 0, vpX = 0, vpY = 0, focal = 1, maxR = 1;
    let ac = null, audioMaster = null;
    const log = [], audioLog = [];
    let lastAudio = null;
    const STAR_N = 400;

    function note(ev, extra) {
      const e = Object.assign({ ev: ev, at: Date.now(), t: active ? Math.round(performance.now() - startedAt) : -1 }, extra || {});
      log.push(e); if (log.length > 160) log.shift();
      return e;
    }
    const el = (id) => document.getElementById(id);
    const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
    const smooth = (p) => { p = clamp01(p); return p * p * (3 - 2 * p); };

    /* 하나의 3D z-깊이 여행 거리 함수 — 모든 별의 속도·굵기·색이 이 식에서 나온다.
       tau(초) 동안 카메라가 소실점을 향해 나아간 로그-깊이 이동량 U(tau). */
    const WARP_V0 = 1.55, WARP_K = 1.86;
    function travelU(tau) {
      if (tau <= 0) return 0;
      return (WARP_V0 / WARP_K) * (Math.exp(WARP_K * Math.min(tau, 3.2)) - 1);
    }

    function seedStar(s, fresh) {
      s.ang = Math.random() * Math.PI * 2;
      s.z0 = 1.65 + Math.random() * 1.95;           /* 새로 태어난 별: 먼 깊이에서 */
      s.z = s.z0;
      s.vj = 0.82 + Math.random() * 0.42;           /* 깊이 이동 속도 미세 편차 */
      s.w0 = 0.62 + Math.random() * 0.9;            /* 세계 두께 → 광선 굵기 */
      s.hue = Math.random();                        /* 색 온도 편차 */
      s.tw = Math.random() * 6.283;
      const rStart = (0.012 + Math.pow(Math.random(), 1.35) * 0.20) * maxR;
      s.rho = (rStart * s.z0) / focal;              /* 화면 반지름에서 출발 */
      if (fresh) {
        /* 첫 대기 화면: 화면 전체에 고르게 퍼진 작은 별빛 (면적 균등 분포) */
        const zz = 0.72 + Math.random() * 1.85;
        const rr = Math.sqrt(Math.random()) * maxR * 0.98;
        s.z0 = zz; s.z = zz;
        s.rho = (rr * zz) / focal;
      }
    }
    function initStars() {
      stars = [];
      for (let i = 0; i < STAR_N; i++) {
        const s = {};
        seedStar(s, true);
        s.big = Math.random() < 0.16;
        stars.push(s);
      }
    }
    function applyViewport() {
      const cw = W / dpr, ch = H / dpr;
      vpX = cw / 2; vpY = ch / 2;                   /* 정확히 하나의 중앙 소실점 */
      focal = Math.hypot(cw, ch) * 0.52;
      maxR = Math.hypot(cw, ch) * 0.5 + 30;
    }
    function resize() {
      if (!canvas) return;
      const r = canvas.getBoundingClientRect();
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = Math.max(1, Math.round((r.width || 360) * dpr));
      H = Math.max(1, Math.round((r.height || 600) * dpr));
      canvas.width = W; canvas.height = H;
      applyViewport();
    }

    /* ---------- 오디오: 터빈 고조 → 스냅붐·초저역·노이즈 스트릭 → 타이틀 → 플래시 차임 ---------- */
    function ensureAC() {
      if (ac) return ac;
      try { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; ac = new AC(); } catch { ac = null; }
      return ac;
    }
    function warpAudioStart() {
      const rec = { at: Date.now(), played: false, muted: !!window.__win98Muted, reduced: reduced, events: [] };
      audioLog.push(rec); if (audioLog.length > 30) audioLog.shift();
      lastAudio = rec;
      if (window.__win98Muted) { rec.events.push("muted"); return rec; }
      const a = ensureAC(); if (!a) { rec.events.push("no-ctx"); return rec; }
      try { if (a.state === "suspended") a.resume().catch(() => {}); } catch {}
      try {
        const now = a.currentTime + 0.015;
        const sr = a.sampleRate;
        const S = reduced ? 0.18 : WARP_SNAP_T / 1000;
        const TT = reduced ? 0.2 : WARP_TITLE_T / 1000;
        const FT = reduced ? 0.5 : WARP_FLASH_T / 1000;
        const stopAt = now + (reduced ? 0.9 : 2.95);
        const master = a.createGain(); master.gain.value = 0.62; master.connect(a.destination);
        audioMaster = master;

        /* 노이즈 버퍼 (핑크빛) */
        const nlen = Math.floor(sr * 3.1);
        const nbuf = a.createBuffer(1, nlen, sr);
        const nd = nbuf.getChannelData(0);
        let b0 = 0, b1 = 0, b2 = 0;
        for (let i = 0; i < nlen; i++) {
          const wv = Math.random() * 2 - 1;
          b0 = 0.99765 * b0 + wv * 0.0990460; b1 = 0.96300 * b1 + wv * 0.2965164; b2 = 0.57000 * b2 + wv * 1.0526913;
          nd[i] = (b0 + b1 + b2 + wv * 0.1848) * 0.24;
        }
        const mkNoise = () => { const n = a.createBufferSource(); n.buffer = nbuf; n.loop = true; n.start(now); n.stop(stopAt); return n; };

        if (!reduced) {
          /* 1) 터빈 고조 (0 → 0.40s): 낮은 톱니 2개가 같이 상승 + 필터 열림 */
          const hum1 = a.createOscillator(), hum2 = a.createOscillator(), humF = a.createBiquadFilter(), humG = a.createGain();
          hum1.type = "sawtooth"; hum1.frequency.setValueAtTime(42, now); hum1.frequency.exponentialRampToValueAtTime(98, now + S);
          hum2.type = "triangle"; hum2.frequency.setValueAtTime(64, now); hum2.frequency.exponentialRampToValueAtTime(148, now + S);
          humF.type = "lowpass"; humF.frequency.setValueAtTime(190, now); humF.frequency.exponentialRampToValueAtTime(1600, now + S); humF.Q.value = 1.1;
          humG.gain.setValueAtTime(0.0001, now); humG.gain.exponentialRampToValueAtTime(0.17, now + S - 0.02);
          humG.gain.exponentialRampToValueAtTime(0.0001, now + S + 0.05);
          hum1.connect(humF); hum2.connect(humF); humF.connect(humG); humG.connect(master);
          hum1.start(now); hum2.start(now); hum1.stop(stopAt); hum2.stop(stopAt);
          const whine = a.createOscillator(), whG = a.createGain();
          whine.type = "sine"; whine.frequency.setValueAtTime(500, now); whine.frequency.exponentialRampToValueAtTime(2400, now + S);
          whG.gain.setValueAtTime(0.0001, now); whG.gain.exponentialRampToValueAtTime(0.035, now + S); whG.gain.exponentialRampToValueAtTime(0.0001, now + S + 0.06);
          whine.connect(whG); whG.connect(master); whine.start(now); whine.stop(stopAt);

          /* 2) SNAP 직후 하이퍼스페이스 노이즈 스트릭 (0.40 → 2.55s) */
          const ns1 = mkNoise();
          const bp = a.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = 0.8;
          bp.frequency.setValueAtTime(340, now + S);
          bp.frequency.exponentialRampToValueAtTime(5200, now + S + 0.40);
          bp.frequency.setValueAtTime(5200, now + FT);
          bp.frequency.exponentialRampToValueAtTime(1500, now + FT + 0.30);
          const bpG = a.createGain();
          bpG.gain.setValueAtTime(0.0001, now + S - 0.02);
          bpG.gain.exponentialRampToValueAtTime(0.52, now + S + 0.06);
          bpG.gain.exponentialRampToValueAtTime(0.26, now + S + 0.58);
          bpG.gain.linearRampToValueAtTime(0.46, now + FT + 0.02);
          bpG.gain.exponentialRampToValueAtTime(0.0001, now + FT + 0.34);
          ns1.connect(bp); bp.connect(bpG); bpG.connect(master);

          /* 저역 럼블 */
          const ns2 = mkNoise();
          const lp = a.createBiquadFilter(); lp.type = "lowpass"; lp.Q.value = 0.7;
          lp.frequency.setValueAtTime(260, now + S); lp.frequency.exponentialRampToValueAtTime(110, now + FT + 0.2);
          const lpG = a.createGain();
          lpG.gain.setValueAtTime(0.0001, now + S - 0.02);
          lpG.gain.exponentialRampToValueAtTime(0.5, now + S + 0.08);
          lpG.gain.linearRampToValueAtTime(0.34, now + FT + 0.05);
          lpG.gain.exponentialRampToValueAtTime(0.0001, now + FT + 0.38);
          ns2.connect(lp); lp.connect(lpG); lpG.connect(master);

          /* 스냅 크랙 (아주 짧은 고역 틱) */
          const ns3 = mkNoise();
          const hp = a.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 2600;
          const hpG = a.createGain();
          hpG.gain.setValueAtTime(0.0001, now + S - 0.008);
          hpG.gain.exponentialRampToValueAtTime(0.62, now + S + 0.014);
          hpG.gain.exponentialRampToValueAtTime(0.0001, now + S + 0.13);
          ns3.connect(hp); hp.connect(hpG); hpG.connect(master);

          /* 타이틀 펀치인 "쉬익" (1.55s) */
          const ns4 = mkNoise();
          const sw = a.createBiquadFilter(); sw.type = "bandpass"; sw.Q.value = 1.15;
          sw.frequency.setValueAtTime(1050, now + TT - 0.04); sw.frequency.exponentialRampToValueAtTime(3900, now + TT + 0.30);
          const swG = a.createGain();
          swG.gain.setValueAtTime(0.0001, now + TT - 0.05); swG.gain.exponentialRampToValueAtTime(0.22, now + TT + 0.04); swG.gain.exponentialRampToValueAtTime(0.0001, now + TT + 0.46);
          ns4.connect(sw); sw.connect(swG); swG.connect(master);

          /* 3) 플래시 섬광 (2.35s): 고역 반짝임 + 도착 차임 */
          const ns5 = mkNoise();
          const sh = a.createBiquadFilter(); sh.type = "highpass"; sh.frequency.value = 3800;
          const shG = a.createGain();
          shG.gain.setValueAtTime(0.0001, now + FT - 0.02); shG.gain.exponentialRampToValueAtTime(0.34, now + FT + 0.07); shG.gain.exponentialRampToValueAtTime(0.0001, now + FT + 0.50);
          ns5.connect(sh); sh.connect(shG); shG.connect(master);
          [880, 1318.5, 1760].forEach((fq, i) => {
            const o = a.createOscillator(), g = a.createGain();
            o.type = "sine"; o.frequency.value = fq;
            g.gain.setValueAtTime(0.0001, now + FT + 0.05); g.gain.exponentialRampToValueAtTime(0.10 - i * 0.02, now + FT + 0.09); g.gain.exponentialRampToValueAtTime(0.0001, now + FT + 0.48);
            o.connect(g); g.connect(master); o.start(now + FT + 0.05); o.stop(now + FT + 0.52);
          });
          rec.events.push("turbine", "snap", "streaks", "title-swoosh", "flash-chime");
        }

        /* 딥 베이스 BOOM — 스냅 + 플래시 */
        const boom = (t0, f0, f1, dur, vol) => {
          const o = a.createOscillator(), g = a.createGain(), f = a.createBiquadFilter();
          o.type = "sine"; o.frequency.setValueAtTime(f0, now + t0); o.frequency.exponentialRampToValueAtTime(f1, now + t0 + dur * 0.8);
          f.type = "lowpass"; f.frequency.value = 240;
          g.gain.setValueAtTime(0.0001, now + t0); g.gain.exponentialRampToValueAtTime(vol, now + t0 + 0.025);
          g.gain.exponentialRampToValueAtTime(0.0001, now + t0 + dur);
          o.connect(f); f.connect(g); g.connect(master); o.start(now + t0); o.stop(now + t0 + dur + 0.05);
        };
        boom(S, reduced ? 90 : 150, 40, reduced ? 0.55 : 0.85, 0.95);
        if (!reduced) boom(FT + 0.06, 110, 32, 0.5, 0.6);
        rec.events.push("boom");
        rec.played = true;
        rec.ctxState = a.state;
      } catch (e) {
        rec.error = String(e);
        note("audio-error", { err: String(e) });
      }
      return rec;
    }
    function warpAudioStop(fast) {
      const g = audioMaster; audioMaster = null;
      if (!g || !ac) return;
      try {
        const t = ac.currentTime;
        g.gain.cancelScheduledValues(t);
        const cur = Math.max(0.0002, g.gain.value);
        g.gain.setValueAtTime(cur, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + (fast ? 0.12 : 0.28));
      } catch {}
      setTimeout(() => { try { g.disconnect(); } catch {} }, 520);
    }

    /* ---------- 캔버스: 단일 소실점 방사형 워프 ---------- */
    function starColor(z, hue) {
      /* z-깊이 하나로 색이 정해진다: 먼 쪽 시안/파랑 → 보라/마젠타 → 가까워질수록 흰색 코어 */
      const t = clamp01((2.6 - z) / 2.35);
      let r, g, b;
      if (t < 0.52) {
        const k = t / 0.52;
        r = 96 + (196 - 96) * k; g = 205 + (132 - 205) * k; b = 255;
      } else {
        const k = (t - 0.52) / 0.48;
        r = 196 + (255 - 196) * k; g = 132 + (228 - 132) * k; b = 255 - (255 - 245) * k;
      }
      /* 별마다 시안·블루 ↔ 마젠타·핑크 색 가족 편차 (컨셉아트 팔레트) */
      const mix = (a, b, k) => a + (b - a) * k;
      if (hue < 0.30) {
        const k = 0.55;
        r = mix(r, 96, k); g = mix(g, 226, k); b = mix(b, 255, k);
      } else if (hue > 0.72) {
        const k = 0.58;
        r = mix(r, 255, k); g = mix(g, 118, k); b = mix(b, 246, k);
      }
      return [Math.round(r), Math.round(g), Math.round(b)];
    }

    function drawScene(t, now) {
      if (!ctx) return;
      const cw = W / dpr, ch = H / dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;

      /* 1) 깊은 우주 배경 — 남색 → 보라/마젠타 성운 */
      ctx.fillStyle = "#040118";
      ctx.fillRect(0, 0, cw, ch);
      const bgR = Math.max(cw, ch) * 0.85;
      const bg = ctx.createRadialGradient(vpX, vpY, 0, vpX, vpY, bgR);
      bg.addColorStop(0, "rgba(52,22,128,.62)");
      bg.addColorStop(0.40, "rgba(31,12,86,.46)");
      bg.addColorStop(0.78, "rgba(10,6,42,.24)");
      bg.addColorStop(1, "rgba(3,1,16,0)");
      ctx.fillStyle = bg; ctx.fillRect(0, 0, cw, ch);
      /* 좌하단 시안-인디고 · 우측 마젠타 성운 (컨셉아트 색감) */
      const neb1 = ctx.createRadialGradient(cw * 0.10, ch * 0.92, 0, cw * 0.10, ch * 0.92, Math.max(cw, ch) * 0.52);
      neb1.addColorStop(0, "rgba(64,104,220,.26)"); neb1.addColorStop(0.5, "rgba(44,52,170,.12)"); neb1.addColorStop(1, "rgba(20,20,90,0)");
      ctx.fillStyle = neb1; ctx.fillRect(0, 0, cw, ch);
      const neb2 = ctx.createRadialGradient(cw * 0.96, ch * 0.30, 0, cw * 0.96, ch * 0.30, Math.max(cw, ch) * 0.56);
      neb2.addColorStop(0, "rgba(168,64,236,.26)"); neb2.addColorStop(0.5, "rgba(98,40,180,.13)"); neb2.addColorStop(1, "rgba(40,16,90,0)");
      ctx.fillStyle = neb2; ctx.fillRect(0, 0, cw, ch);

      const tau = (t - WARP_SNAP_T) / 1000;

      /* 2) 대기(0 ~ 0.40s): 작은 별빛 정지 + 중심 소실점 미세 맥동 */
      if (t < WARP_SNAP_T) {
        const k = clamp01(t / WARP_SNAP_T);
        ctx.globalCompositeOperation = "lighter";
        for (const s of stars) {
          const R = (focal * s.rho) / s.z;
          if (R > maxR * 1.15) continue;
          const x = vpX + Math.cos(s.ang) * R, y = vpY + Math.sin(s.ang) * R;
          if (x < -3 || x > cw + 3 || y < -3 || y > ch + 3) continue;
          const tw = 0.55 + 0.45 * Math.sin(t * 0.011 * (0.6 + s.vj) + s.tw);
          const a = (0.30 + 0.42 * k) * tw * (s.big ? 1 : 0.78);
          const col = starColor(s.z, s.hue);
          ctx.fillStyle = "rgba(" + col[0] + "," + col[1] + "," + col[2] + "," + a.toFixed(3) + ")";
          ctx.beginPath(); ctx.arc(x, y, s.big ? 1.5 : 0.85, 0, 6.283); ctx.fill();
          if (s.big) {
            ctx.strokeStyle = "rgba(" + col[0] + "," + col[1] + "," + col[2] + "," + (a * 0.42).toFixed(3) + ")";
            ctx.lineWidth = 0.7;
            ctx.beginPath(); ctx.moveTo(x - 4.4, y); ctx.lineTo(x + 4.4, y); ctx.moveTo(x, y - 4.4); ctx.lineTo(x, y + 4.4); ctx.stroke();
          }
        }
        /* 중심 소실점 — 보랏빛 고리 미세 맥동 */
        const pulse = 0.5 + 0.5 * Math.sin((t / 1000) * Math.PI * 2 * 1.45);
        const ringR = Math.min(cw, ch) * 0.050 * (1 + 0.11 * pulse) * (0.8 + 0.2 * k);
        const gl = ctx.createRadialGradient(vpX, vpY, 0, vpX, vpY, ringR * 5.4);
        gl.addColorStop(0, "rgba(255,235,255," + (0.55 + 0.25 * pulse).toFixed(3) + ")");
        gl.addColorStop(0.16, "rgba(210,120,255," + (0.50 + 0.20 * pulse).toFixed(3) + ")");
        gl.addColorStop(0.42, "rgba(128,60,235," + (0.26 + 0.12 * pulse).toFixed(3) + ")");
        gl.addColorStop(1, "rgba(70,30,160,0)");
        ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(vpX, vpY, ringR * 5.4, 0, 6.283); ctx.fill();
        ctx.globalCompositeOperation = "source-over";
        ctx.strokeStyle = "rgba(206,128,255,.96)"; ctx.lineWidth = 2.1;
        ctx.beginPath(); ctx.arc(vpX, vpY, ringR, 0, 6.283); ctx.stroke();
        ctx.strokeStyle = "rgba(255,240,255,.9)"; ctx.lineWidth = 0.9;
        ctx.beginPath(); ctx.arc(vpX, vpY, ringR * 0.74, 0, 6.283); ctx.stroke();
        return;
      }

      /* 3) SNAP 이후 — 3D z-깊이 하나로 일제히 방사형 스트릭 */
      const dt = clamp01((now - lastNow) / 1000) * 1; /* 초 */
      const dtEff = Math.max(0.004, Math.min(0.034, dt || 0.016));
      const dU = travelU(tau) - travelU(tau - dtEff);
      const speedK = smooth(clamp01(tau / 0.5));
      const flashRamp = smooth(clamp01((t - (WARP_FLASH_T - 190)) / 320));
      const fadeExit = 1 - flashRamp * 0.92;

      ctx.globalCompositeOperation = "lighter";
      for (const s of stars) {
        s.z *= Math.exp(-s.vj * dU);
        let recycled = false;
        let R = (focal * s.rho) / s.z;
        /* 화면 밖으로 빠져나간 별은 곧바로 소실점 근처에서 새로 태어나 끊임없는 광선 흐름을 만든다 */
        if (!isFinite(R) || R > maxR * 1.14) { seedStar(s, false); recycled = true; R = (focal * s.rho) / s.z; }
        const c = Math.cos(s.ang), sn = Math.sin(s.ang);
        const x1 = vpX + c * R, y1 = vpY + sn * R;
        if (x1 < -90 && R > maxR) continue;
        if (x1 > cw + 90 && R > maxR) continue;
        if (y1 < -90 && R > maxR) continue;
        if (y1 > ch + 90 && R > maxR) continue;
        /* 꼬리: 같은 z-수식으로 조금 이전 깊이의 투영 위치 — 소실점과 정확히 일직선 */
        const tailMul = 2.0 + 1.8 * speedK;
        let zTail = recycled ? s.z : s.z * Math.exp(s.vj * dU * tailMul);
        let RTail = (focal * s.rho) / Math.max(zTail, 0.012);
        if (RTail > maxR * 1.25) RTail = maxR * 1.25;
        if (RTail > R) RTail = R;
        const x0 = vpX + c * RTail, y0 = vpY + sn * RTail;
        if ((x1 < -30 && x0 < -30) || (x1 > cw + 30 && x0 > cw + 30) || (y1 < -30 && y0 < -30) || (y1 > ch + 30 && y0 > ch + 30)) continue;

        const near = clamp01((s.z0 - s.z) / Math.max(0.2, s.z0 - 0.036));
        const rNorm = clamp01(R / maxR);
        const emerge = smooth(clamp01((s.z0 - s.z) / (s.z0 * 0.22)));
        const col = starColor(s.z, s.hue);
        const a = clamp01((0.34 + 0.66 * speedK) * (0.40 + 0.60 * rNorm) * (0.30 + 0.70 * near) * emerge * fadeExit);
        if (a <= 0.01) continue;
        const lw = (0.62 + 2.75 * near * (0.45 + 0.55 * rNorm)) * s.w0 * (0.68 + 0.32 * speedK);
        ctx.lineCap = "round";
        /* 넓은 컬러 글로우 */
        ctx.strokeStyle = "rgba(" + col[0] + "," + col[1] + "," + col[2] + "," + (a * 0.26).toFixed(3) + ")";
        ctx.lineWidth = lw * 3.0;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
        /* 날카로운 광선 코어 */
        ctx.strokeStyle = "rgba(" + col[0] + "," + col[1] + "," + col[2] + "," + (a * 0.92).toFixed(3) + ")";
        ctx.lineWidth = lw;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
        if (s.big && near > 0.35) {
          ctx.fillStyle = "rgba(255,255,255," + Math.min(1, a * 0.95).toFixed(3) + ")";
          ctx.beginPath(); ctx.arc(x1, y1, lw * 0.72, 0, 6.283); ctx.fill();
        }
      }

      /* 4) 스냅 충격파 링 + 터널 중심 코어 + 터널 링 */
      if (tau >= 0 && tau < 0.62) {
        const q = tau / 0.62;
        const rr = Math.pow(q, 0.62) * maxR;
        ctx.strokeStyle = "rgba(214,156,255," + ((1 - q) * 0.62 * fadeExit).toFixed(3) + ")";
        ctx.lineWidth = 6 * (1 - q) + 1;
        ctx.beginPath(); ctx.arc(vpX, vpY, rr, 0, 6.283); ctx.stroke();
        ctx.strokeStyle = "rgba(255,255,255," + ((1 - q) * 0.4 * fadeExit).toFixed(3) + ")";
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(vpX, vpY, rr * 0.8, 0, 6.283); ctx.stroke();
      }
      const coreK = smooth(clamp01(tau / 0.32));
      const coreR = Math.min(cw, ch) * (0.085 + 0.20 * smooth(clamp01(tau / 1.8)));
      const cg = ctx.createRadialGradient(vpX, vpY, 0, vpX, vpY, coreR * 2.6);
      cg.addColorStop(0, "rgba(255,250,255," + (0.92 * coreK * fadeExit).toFixed(3) + ")");
      cg.addColorStop(0.14, "rgba(236,196,255," + (0.72 * coreK * fadeExit).toFixed(3) + ")");
      cg.addColorStop(0.36, "rgba(168,96,255," + (0.42 * coreK * fadeExit).toFixed(3) + ")");
      cg.addColorStop(0.68, "rgba(88,80,230," + (0.18 * coreK * fadeExit).toFixed(3) + ")");
      cg.addColorStop(1, "rgba(40,50,180,0)");
      ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(vpX, vpY, coreR * 2.6, 0, 6.283); ctx.fill();
      /* 터널을 뚫고 나가는 동심 링 (소실점 중심) */
      if (tau > 0.15) {
        const rk = clamp01((tau - 0.15) / 0.4) * fadeExit;
        for (let i = 0; i < 5; i++) {
          const ph = ((tau * 1.45 + i / 5) % 1 + 1) % 1;
          const rr = Math.pow(ph, 1.7) * maxR * 1.02;
          const aa = Math.sin(ph * Math.PI) * 0.16 * rk;
          ctx.strokeStyle = "rgba(" + (i % 2 ? "186,150,255" : "150,220,255") + "," + aa.toFixed(3) + ")";
          ctx.lineWidth = 1.4 + (1 - ph) * 2.2;
          ctx.beginPath(); ctx.arc(vpX, vpY, rr, 0, 6.283); ctx.stroke();
        }
      }

      /* 5) 중앙에서 퍼지는 보라-화이트 플래시 (2.35 ~ 2.75s) */
      let fl = 0;
      if (t > WARP_FLASH_T - 190) {
        fl = smooth(clamp01((t - (WARP_FLASH_T - 190)) / (WARP_MS - 160 - (WARP_FLASH_T - 190))));
      }
      flashVal = fl;
      if (fl > 0.001) {
        ctx.globalCompositeOperation = "source-over";
        const fr = maxR * (0.18 + 1.55 * fl) + 10;
        const fg = ctx.createRadialGradient(vpX, vpY, 0, vpX, vpY, fr);
        fg.addColorStop(0, "rgba(255,255,255," + (0.98 * fl).toFixed(3) + ")");
        fg.addColorStop(0.22, "rgba(250,232,255," + (0.96 * fl).toFixed(3) + ")");
        fg.addColorStop(0.46, "rgba(206,138,255," + (0.86 * fl).toFixed(3) + ")");
        fg.addColorStop(0.72, "rgba(120,74,220," + (0.56 * fl).toFixed(3) + ")");
        fg.addColorStop(1, "rgba(40,20,90,0)");
        ctx.fillStyle = fg; ctx.fillRect(0, 0, cw, ch);
      }
      ctx.globalCompositeOperation = "source-over";
    }

    function onPhase(ph) {
      const w = el("ttWarp"); if (!w) return;
      if (ph === "tunnel" || ph === "title") {
        const ti = el("ttWarpTitle");
        if (ti) { ti.classList.remove("in"); void ti.offsetWidth; ti.classList.add("in"); }
      }
    }

    function frame(now) {
      if (!active) return;
      const t = performance.now() - startedAt;
      let ph = t < WARP_SNAP_T ? "anticipation" : t < WARP_TITLE_T ? "snap" : t < WARP_FLASH_T ? "tunnel" : t < WARP_MS ? "flash" : "exit";
      if (ph !== phase) { phase = ph; note("phase:" + ph); onPhase(ph); }

      /* 카메라 흔들림: 스냅 직후 + 플래시 직전 */
      const shakeEl = el("ttWarpShake");
      if (shakeEl) {
        let sh = 0;
        if (t >= WARP_SNAP_T && t < WARP_SNAP_T + 420) sh = 4.4 * Math.pow(1 - (t - WARP_SNAP_T) / 420, 1.5);
        else if (t >= WARP_FLASH_T - 260 && t < WARP_FLASH_T + 120) sh = 3.2 * Math.sin(((t - (WARP_FLASH_T - 260)) / 380) * Math.PI);
        if (sh > 0.05) {
          const sx = (Math.random() * 2 - 1) * sh, sy = (Math.random() * 2 - 1) * sh * 0.8;
          shakeEl.style.transform = "translate(" + sx.toFixed(2) + "px," + sy.toFixed(2) + "px)";
        } else shakeEl.style.transform = "translate(0,0)";
      }

      drawScene(t, now);
      lastNow = now; lastT = t;
      frames++;
      if (t >= WARP_MS) { note("timeline-end"); finish(); return; }
      raf = requestAnimationFrame(frame);
    }

    function fillPlayers() {
      const box = el("ttWarpPlayers"); if (!box) return;
      const pids = G && G.order ? G.order.slice() : [];
      const imgs = pids.map((id) => {
        const p = G.players[id] || {};
        const cid = CHARS[p.charId] ? p.charId : "jihu";
        return `<img src="/traveltown/chars/${cid}.png?v=84" alt="" draggable="false">`;
      }).join("");
      if (!pids.length) { box.hidden = true; box.innerHTML = ""; return; }
      box.hidden = false;
      box.innerHTML = `<span class="tt-warp-pavs">${imgs}</span><span class="tt-warp-pcount">${pids.length}명 출발!</span>`;
    }

    function skipAtMs() { return mode === "canvas" ? WARP_CANVAS_SKIP_AT : WARP_SKIP_AT; }

    function recordVideoAudio(played, ev) {
      const rec = { at: Date.now(), played: !!played, muted: !!window.__win98Muted, reduced: reduced, video: true, events: [ev || "video-audio"] };
      audioLog.push(rec); if (audioLog.length > 30) audioLog.shift();
      lastAudio = rec;
      return rec;
    }

    /* v11.1 — 폴백: 동영상을 못 쓸 때 기존 캔버스 하이퍼스페이스 워프(2.75초) */
    function startCanvas(w) {
      mode = "canvas";
      videoDurMs = WARP_MS;
      if (w) { w.classList.remove("video-mode"); w.classList.add("canvas-mode"); }
      phase = reduced ? "reduced" : "anticipation";
      startedAt = performance.now(); lastNow = startedAt; frames = 0;
      note("canvas-fallback");
      if (reduced) {
        phase = "reduced"; note("reduced-motion");
        skipTimer = setTimeout(() => { const ww = el("ttWarp"); if (ww) ww.classList.add("skip-on"); }, 250);
        endTimer = setTimeout(() => finish(), 950);
        return;
      }
      warpAudioStart();
      resize();
      initStars();
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(frame);
      skipTimer = setTimeout(() => { if (active) { const ww = el("ttWarp"); if (ww) ww.classList.add("skip-on"); note("skip-visible"); } }, WARP_CANVAS_SKIP_AT);
    }

    function trigger() {
      if (active || window.__ttFast) { if (window.__ttFast) note("skip-fastmode"); return false; }
      const w = el("ttWarp"); if (!w) return false;
      clearTimeout(hideTimer); clearTimeout(skipTimer); clearTimeout(restoreTimer); clearTimeout(endTimer); clearTimeout(titleTimer);
      active = true; skipped = false; frames = 0; flashVal = 0; mode = ""; videoBlocked = false;
      reduced = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
      startedAt = performance.now(); lastNow = startedAt; phase = reduced ? "reduced" : "anticipation";
      note("start", { reduced: reduced, players: G && G.order ? G.order.length : 0 });
      w.classList.toggle("reduced", reduced);
      w.classList.remove("out", "skip-on");
      const ti = el("ttWarpTitle"); if (ti) { ti.classList.remove("in"); ti.style.opacity = ""; }
      const shk = el("ttWarpShake"); if (shk) shk.style.transform = "translate(0,0)";
      const fEl = el("ttWarpFlash"); if (fEl) fEl.style.opacity = "0";
      fillPlayers();

      w.hidden = false;
      void w.offsetWidth;
      w.classList.add("show");

      /* v11.1 — 출발 스플래시 동안 BGM 완전 정지(게임 BGM은 보드 진입 순간 처음부터) */
      try { Bgm.setSplashHold(true); } catch {}
      try { Bgm.setDuck(0, 0); } catch {}

      /* 동영상이 없거나 로드 실패면 기존 캔버스 워프로 폴백 */
      if (!vid || videoErr || (vid.error && vid.error.code)) { startCanvas(w); return true; }

      mode = "video"; videoDurMs = reduced ? WARP_VIDEO_REDUCED_MS : WARP_VIDEO_MS;
      w.classList.add("video-mode"); w.classList.remove("canvas-mode");

      if (reduced) {
        /* 모션 줄이기: 포스터 정지 화면 + 타이틀만 */
        try { vid.pause(); vid.currentTime = 0; vid.muted = true; vid.volume = 0; } catch {}
        const t0 = el("ttWarpTitle"); if (t0) t0.classList.add("in");
        phase = "reduced"; note("reduced-motion"); recordVideoAudio(false, "reduced-poster");
        endTimer = setTimeout(() => finish(), WARP_VIDEO_REDUCED_MS);
        return true;
      }

      /* 타이틀 펀치인 (영상 첫 프레임 위로) */
      titleTimer = setTimeout(() => { if (active && mode === "video") { const t2 = el("ttWarpTitle"); if (t2) { t2.classList.remove("in"); void t2.offsetWidth; t2.classList.add("in"); } note("title-show"); } }, WARP_TITLE_DELAY);

      /* v11.1 — 동영상 자체 오디오: 게임 시작 클릭 제스처 안에서 동기 재생(전역 음소거면 muted) */
      try { vid.pause(); vid.currentTime = 0; vid.playsInline = true; } catch {}
      try { vid.muted = !!window.__win98Muted; vid.volume = 1; } catch {}
      let pr = null;
      try { pr = vid.play(); } catch (e) { note("video-play-throw", { err: String(e) }); }
      if (pr && pr.then) {
        pr.then(() => {
          if (!active || mode !== "video") return;
          note("video-start", { muted: !!vid.muted });
          recordVideoAudio(!vid.muted, "video-audio");
        }).catch((err) => {
          if (!active || mode !== "video") return;
          /* iOS Safari 자동재생 정책: 소리 포함 재생이 거부되면 음소거로 계속 재생 + 화면 탭 시 즉시 사운드 해제 */
          note("video-blocked", { err: String((err && err.name) || err) });
          videoBlocked = true;
          try { vid.muted = true; } catch {}
          recordVideoAudio(false, "video-audio-blocked-muted");
          let pr2 = null;
          try { pr2 = vid.play(); } catch (e2) {}
          if (pr2 && pr2.then) pr2.catch(() => { if (active && mode === "video") startCanvas(el("ttWarp")); });
        });
      } else {
        note("video-start", { muted: !!vid.muted });
        recordVideoAudio(!vid.muted, "video-audio");
      }

      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(frameVideo);
      /* 건너뛰기 버튼·탭 스킵은 최소 3.5초 이후 */
      skipTimer = setTimeout(() => { if (active && mode === "video") { const ww = el("ttWarp"); if (ww) ww.classList.add("skip-on"); note("skip-visible"); } }, WARP_SKIP_AT);
      return true;
    }

    /* v11.1 — 동영상 모드 프레임 루프: 종료 직전 음량 페이드아웃 · 전역 음소거 동기 · 자동 종료 */
    function frameVideo(now) {
      if (!active || mode !== "video") return;
      const t = performance.now() - startedAt;
      const ph = t < WARP_TITLE_DELAY + 200 ? "anticipation" : t < WARP_VIDEO_MS - WARP_VIDEO_FADE ? "tunnel" : "exit";
      if (ph !== phase) { phase = ph; note("phase:" + ph); }
      if (vid) {
        const gm = !!window.__win98Muted;
        if (!videoBlocked && vid.muted !== gm) { try { vid.muted = gm; note(gm ? "video-mute" : "video-unmute-global"); } catch {} }
        const rem = videoDurMs - t;
        if (!vid.muted) { try { vid.volume = Math.max(0, Math.min(1, rem / WARP_VIDEO_FADE)); } catch {} }
        if (t >= videoDurMs || vid.ended) { note("timeline-end"); finish(); return; }
      }
      frames++;
      raf = requestAnimationFrame(frameVideo);
    }

    /* iOS 폴백: 음소거로 시작된 영상 — 화면을 탭하면 즉시 사운드 해제 */
    function unmuteVideo() {
      if (!vid) return false;
      if (window.__win98Muted) { videoBlocked = false; return false; }
      try { vid.muted = false; vid.volume = 1; } catch {}
      let pr = null;
      try { pr = vid.play(); } catch {}
      const done = () => { videoBlocked = false; note("video-unmuted", { t: +(vid.currentTime || 0).toFixed(2) }); recordVideoAudio(true, "video-audio-unmuted-tap"); };
      if (pr && pr.then) pr.then(done).catch(() => {});
      else done();
      return true;
    }

    function onStageTap() {
      if (!active || reduced) return;
      if (mode === "video" && videoBlocked && vid && vid.muted) { unmuteVideo(); return; }
      if (performance.now() - startedAt >= skipAtMs()) skip();
    }

    function finish() {
      if (!active) return;
      active = false; phase = "done";
      cancelAnimationFrame(raf); raf = 0;
      clearTimeout(skipTimer); clearTimeout(restoreTimer); clearTimeout(endTimer); clearTimeout(titleTimer);
      const wasMode = mode;
      if (wasMode === "video") {
        if (vid) {
          note("video-stop", { at: +(vid.currentTime || 0).toFixed(2), muted: !!vid.muted });
          try { vid.pause(); vid.volume = 1; } catch {}
        }
      } else {
        warpAudioStop(skipped);
      }
      /* v11.1 — 보드 진입 순간: 게임 BGM(ingame)을 처음부터 재생 + 스플래시 정지 해제 */
      try { Bgm.setTrack("ingame"); } catch {}
      try { Bgm.setSplashHold(false); } catch {}
      try { Bgm.setDuck(1, 260); } catch {}
      note("finish", { skipped: skipped, frames: frames, mode: wasMode });
      const w = el("ttWarp");
      if (w && !w.hidden) {
        w.classList.remove("skip-on");
        w.classList.add("out");
        const wait = reduced ? 330 : 380;
        hideTimer = setTimeout(() => {
          if (active) return;
          const ww = el("ttWarp"); if (ww) { ww.hidden = true; ww.classList.remove("show", "out"); }
          if (ctx) { try { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H); } catch {} }
          const shk = el("ttWarpShake"); if (shk) shk.style.transform = "translate(0,0)";
          const fEl = el("ttWarpFlash"); if (fEl) fEl.style.opacity = "0";
          if (vid) { try { vid.currentTime = 0; } catch {} }
          note("hidden");
        }, wait);
      }
      /* 스플래시 종료 대기 콜백(첫 턴 시작 등) */
      const cbs = doneCbs.splice(0, doneCbs.length);
      cbs.forEach((cb) => { try { cb({ skipped: skipped, mode: wasMode }); } catch (e) { console.warn("warp done cb", e); } });
    }
    function whenDone(cb) {
      if (typeof cb !== "function") return;
      if (active) { doneCbs.push(cb); return; }
      setTimeout(cb, 0);
    }
    function skip() {
      if (!active || skipped) return false;
      skipped = true; note("skip");
      finish();
      return true;
    }
    /* v8.4 검증용: 워프 타임라인을 ms 시점에서 결정적으로 정지시켜 한 프레임을 그린다 (v11.1 동영상 모드: 해당 시점 프레임으로 정지) */
    function freeze(ms) {
      if (!active || reduced) return false;
      cancelAnimationFrame(raf); raf = 0;
      if (mode === "video") {
        const tv = Math.max(0, Math.min(videoDurMs - 1, Number(ms) || 0));
        if (vid) { try { vid.pause(); vid.currentTime = tv / 1000; } catch {} }
        phase = tv < WARP_TITLE_DELAY + 200 ? "anticipation" : tv < WARP_VIDEO_MS - WARP_VIDEO_FADE ? "tunnel" : "exit";
        frames++;
        note("freeze", { t: Math.round(tv), mode: "video" });
        return true;
      }
      initStars();
      const t = Math.max(0, Math.min(WARP_MS - 1, Number(ms) || 0));
      const tau = Math.max(0, (t - WARP_SNAP_T) / 1000);
      if (tau > 0) {
        const dt = 0.016;
        for (let tt = 0; tt < tau - 1e-6; tt += dt) {
          const cur = Math.min(tau, tt + dt);
          const dU = travelU(cur) - travelU(tt);
          if (dU <= 0) continue;
          for (const s of stars) {
            s.z *= Math.exp(-s.vj * dU);
            const RR = (focal * s.rho) / s.z;
            if (!isFinite(RR) || RR > maxR * 1.14) seedStar(s, false);
          }
        }
      }
      phase = t < WARP_SNAP_T ? "anticipation" : t < WARP_TITLE_T ? "snap" : t < WARP_FLASH_T ? "tunnel" : "flash";
      if (phase === "tunnel" || phase === "flash") onPhase("tunnel");
      lastNow = performance.now() - 16;
      drawScene(t, performance.now());
      frames++;
      note("freeze", { t: Math.round(t) });
      return true;
    }
    function cancel() {
      if (!active) return;
      skipped = true; finish();
    }
    function init() {
      if (inited) return;
      const w = el("ttWarp"); if (!w) return;
      inited = true;
      canvas = el("ttWarpCanvas");
      try { ctx = canvas ? canvas.getContext("2d") : null; } catch { ctx = null; }
      vid = el("ttWarpVideo");
      if (vid) {
        try { if (!vid.getAttribute("src")) vid.setAttribute("src", WARP_VIDEO_SRC); } catch {}
        vid.addEventListener("error", () => { videoErr = true; note("video-error", { code: vid.error ? vid.error.code : 0 }); });
        vid.addEventListener("ended", () => { if (active && mode === "video") { note("video-ended"); finish(); } });
        vid.addEventListener("loadedmetadata", () => { note("video-meta", { dur: isFinite(vid.duration) ? +vid.duration.toFixed(2) : 0, w: vid.videoWidth, h: vid.videoHeight }); });
        vid.addEventListener("playing", () => { note("video-playing", { muted: !!vid.muted, t: +(vid.currentTime || 0).toFixed(2) }); });
      }
      const sk = el("ttWarpSkip");
      if (sk) sk.addEventListener("click", (e) => { e.stopPropagation(); if (active && performance.now() - startedAt >= skipAtMs()) skip(); });
      const st = el("ttWarpStage");
      if (st) st.addEventListener("click", onStageTap);
      window.addEventListener("resize", () => { if (active && mode === "canvas" && !reduced) resize(); });
    }
    function state() {
      const w = el("ttWarp");
      const v = vid || el("ttWarpVideo");
      return {
        active: active, phase: phase, reduced: reduced, skipped: skipped, frames: frames, mode: mode || null,
        durationMs: videoDurMs, skipAt: skipAtMs(),
        elapsed: active ? Math.round(performance.now() - startedAt) : null,
        stars: stars.length, starPool: STAR_N, flash: +flashVal.toFixed(2),
        overlayVisible: w ? !w.hidden : false,
        show: w ? w.classList.contains("show") : false, out: w ? w.classList.contains("out") : false, skipShown: w ? w.classList.contains("skip-on") : false,
        titleShown: (() => { const t = el("ttWarpTitle"); return t ? t.classList.contains("in") : false; })(),
        canvas: canvas ? { w: canvas.width, h: canvas.height, dpr: dpr, cw: Math.round(W / dpr), ch: Math.round(H / dpr) } : null,
        vp: { x: +vpX.toFixed(2), y: +vpY.toFixed(2) }, focal: +focal.toFixed(1), maxR: +maxR.toFixed(1),
        media: !!el("ttWarpMedia"), gif: !!el("ttWarpGif"), video: !!v,
        singleCanvas: !!canvas && !(w && w.classList.contains("video-mode")),
        videoSrc: WARP_VIDEO_SRC, videoPoster: WARP_VIDEO_POSTER,
        videoState: v ? {
          src: v.currentSrc || v.getAttribute("src") || "", paused: !!v.paused, ended: !!v.ended, muted: !!v.muted, volume: +(v.volume || 0).toFixed(2),
          currentTime: +(v.currentTime || 0).toFixed(2), duration: isFinite(v.duration) ? +v.duration.toFixed(2) : null,
          readyState: v.readyState, networkState: v.networkState, videoWidth: v.videoWidth, videoHeight: v.videoHeight,
          error: v.error ? v.error.code : 0, blocked: videoBlocked, playing: !v.paused && !v.ended && v.readyState >= 2,
        } : null,
        can: canvas ? (() => { try { return !!(ctx && ctx.getContextAttributes && ctx.getContextAttributes().alpha !== undefined); } catch { return false; } })() : false,
        bgmDuck: Bgm.state().duck, bgmVol: Bgm.state().volume, bgmSplashHold: Bgm.state().splashHold,
        audio: lastAudio ? { played: lastAudio.played, muted: lastAudio.muted, events: lastAudio.events.slice(), error: lastAudio.error || "" } : null,
      };
    }
    return { trigger, skip, cancel, init, freeze, state, whenDone, log: () => log.slice(), audioLog: () => audioLog.slice() };
  })();

  /* ============================================================
     🃏 찬스 카드 40종 (기본 12 + 추가 28) — 오타 수정 완료
  ============================================================ */
  const CARDS = [
    /* ---------- 기본 찬스 12 ---------- */
    { id: "b1", pack: "basic", kind: "찬스카드", icon: "✈️", title: "해외여행 찬스!", desc: "원하는 도시로 즉시 이동합니다!", fx: "chance",
      run: async (p, depth) => { const idx = await pickCity(p, { purpose: "travel", title: "해외여행 찬스!", desc: "날아갈 도시를 고르세요", filter: "any" }); if (idx != null) { await flyTo(p, idx, depth); } } },
    { id: "b2", pack: "basic", kind: "찬스카드", icon: "💰", title: "보너스 지원금!", desc: "게임머니 50,000G 획득!", fx: "chance",
      run: async (p) => { give(p, 50000); } },
    { id: "b3", pack: "basic", kind: "찬스카드", icon: "🏙️", title: "건물 가치 상승!", desc: "보유한 도시 1곳의 통행료가 2배!", fx: "chance",
      run: async (p) => {
        const idx = await pickCity(p, { purpose: "valueUp", title: "건물 가치 상승!", desc: "가치를 올릴 내 도시를 고르세요", filter: "own" });
        if (idx == null) { pushLog("🏙️ 보유한 도시가 없어 지원금 30,000G로 대신합니다."); give(p, 30000); return; }
        G.tiles[idx].tollMult *= 2; pushLog(`📈 ${p.name}의 ${TILES[idx].name}, 통행료 2배!`); setEmotion(p, "joy"); fx("coinGain");
      } },
    { id: "b4", pack: "basic", kind: "찬스카드", icon: "🚧", title: "건설 지원!", desc: "원하는 도시에 건물을 1단계 무료로 건설!", fx: "chance",
      run: async (p) => {
        const idx = await pickCity(p, { purpose: "freeBuild", title: "건설 지원!", desc: "무료로 1단계 올릴 내 도시를 고르세요", filter: "ownUpgradable" });
        if (idx == null) { pushLog("🚧 올릴 도시가 없어 30,000G 지원금으로 대신합니다."); give(p, 30000); return; }
        await doUpgrade(p, idx, true);
      } },
    { id: "b5", pack: "basic", kind: "찬스카드", icon: "🧾", title: "세금 면제!", desc: "다음 한 번의 세금 지불을 면제합니다!", fx: "chance",
      run: async (p) => { p.taxFree = true; pushLog(`🧾 ${p.name}, 다음 세금 1회 면제!`, p.id); setEmotion(p, "joy"); } },
    { id: "b6", pack: "basic", kind: "찬스카드", icon: "🎲", title: "한 번 더!", desc: "주사위를 한 번 더 굴립니다!", fx: "chance",
      run: async (p) => { G.extraRoll = true; pushLog(`🎲 ${p.name}, 한 번 더 주사위!`); setEmotion(p, "joy"); } },
    { id: "b7", pack: "basic", kind: "찬스카드", icon: "🌪️", title: "폭풍 이동!", desc: "뒤로 3칸 이동합니다!", fx: "chance",
      run: async (p, depth) => { pushLog(`🌪️ 폭풍에 휩쓸려 ${p.name} 뒤로 3칸!`); fx("travel"); await moveSteps(p, -3); await resolveArrival(p, depth + 1); } },
    { id: "b8", pack: "basic", kind: "찬스카드", icon: "🔒", title: "이동 금지!", desc: "다음 턴 한 번 쉬어갑니다!", fx: "chance",
      run: async (p) => { p.restTurns += 1; pushLog(`🔒 ${p.name}, 이동 금지! 다음 턴 한 번 쉽니다.`); setEmotion(p, "sad"); fx("disappoint"); } },
    { id: "b9", pack: "basic", kind: "찬스카드", icon: "🎁", title: "행운의 선물!", desc: "게임머니 100,000G 획득!", fx: "chance",
      run: async (p) => { give(p, 100000); } },
    /* v12.5 — 🔧 건물 수리!: 뽑으면 복구권 ×1 획득 → 미사일·메테오·대지진으로 내 도시가 파괴/하락될 때 배리어·보호막 다음 순위로 자동 발동(피해 무효·자동 복구) */
    { id: "b10", pack: "basic", kind: "찬스카드", icon: "🔧", title: "건물 수리!", desc: "메테오·미사일·대지진으로 무너지거나 내려갈 내 도시 1곳을 자동으로 1회 복구하는 🔧 복구권을 얻습니다! (배리어·보호막 다음 순위)", fx: "chance",
      run: async (p) => { p.repair = (p.repair || 0) + 1; pushLog(`🔧 ${p.name}, 건물 수리 복구권 ×${p.repair} 획득! 메테오·미사일·대지진 1회 자동 복구!`); setEmotion(p, "joy"); fx("build", { level: 1 }); emitPop(p, "joy2", "🔧 건물 수리 복구권!", { defer: true }); } },
    { id: "b11", pack: "basic", kind: "찬스카드", icon: "🔄", title: "도시 교환!", desc: "다른 플레이어와 도시 1곳을 교환합니다!", fx: "chance",
      run: async (p) => { await doExchange(p); } },
    { id: "b12", pack: "basic", kind: "찬스카드", icon: "❓", title: "랜덤 찬스!", desc: "좋은 일? 나쁜 일? 카드를 열어 확인!", fx: "chance",
      run: async (p, depth) => { const c = drawCard("extra"); if (c) await runCard(p, c, depth + 1); } },

    /* ---------- 추가 이벤트 28 ---------- */
    { id: "e1", pack: "extra", kind: "이벤트카드", icon: "🎰", title: "로또 당첨!", desc: "게임머니 300,000G 획득!", fx: "jackpot",
      run: async (p) => { give(p, 300000, "jackpot"); } },
    { id: "e2", pack: "extra", kind: "이벤트카드", icon: "📈", title: "주식 대박!", desc: "보유한 도시 1곳의 가치가 2배!", fx: "chance",
      run: async (p) => {
        const idx = await pickCity(p, { purpose: "valueUp", title: "주식 대박!", desc: "가치가 2배가 될 내 도시를 고르세요", filter: "own" });
        if (idx == null) { pushLog("📈 보유한 도시가 없어 30,000G로 대신합니다."); give(p, 30000); return; }
        G.tiles[idx].tollMult *= 2; pushLog(`📈 ${p.name}의 ${TILES[idx].name}, 가치 2배!`); setEmotion(p, "joy"); fx("coinGain");
      } },
    { id: "e3", pack: "extra", kind: "이벤트카드", icon: "📉", title: "주식 폭락!", desc: "보유한 도시 1곳의 가치가 절반으로…", fx: "disappoint",
      run: async (p) => {
        const own = CITY_IDS.filter((i) => G.tiles[i].owner === p.id);
        if (!own.length) { pushLog("📉 주식 폭락! 하지만 보유한 도시가 없어 피해를 면했습니다."); return; }
        const idx = own[rnd(own.length)];
        G.tiles[idx].tollMult *= 0.5; pushLog(`📉 ${p.name}의 ${TILES[idx].name}, 가치 절반…`); setEmotion(p, "sad"); fx("disappoint");
      } },
    { id: "e4", pack: "extra", kind: "이벤트카드", icon: "🏘️", title: "부동산 호황!", desc: "3턴 동안 모든 통행료 +50%!", fx: "chance",
      run: async (p) => { setGlobalToll(1.5, 3, "부동산 호황"); pushLog("🏘️ 부동산 호황! 3턴 동안 모든 통행료 +50%!"); setEmotion(p, "joy"); } },
    { id: "e5", pack: "extra", kind: "이벤트카드", icon: "🏚️", title: "부동산 불황…", desc: "3턴 동안 모든 통행료 -50%!", fx: "disappoint",
      run: async (p) => { setGlobalToll(0.5, 3, "부동산 불황"); pushLog("🏚️ 부동산 불황… 3턴 동안 모든 통행료 -50%!"); setEmotion(p, "sad"); fx("disappoint"); } },
    { id: "e6", pack: "extra", kind: "이벤트카드", icon: "🧳", title: "관광객 급증!", desc: "2턴 동안 모든 통행료 2배!", fx: "chance",
      run: async (p) => { setGlobalToll(2, 2, "관광객 급증"); pushLog("🧳 관광객 급증! 2턴 동안 모든 통행료 2배!"); setEmotion(p, "joy"); } },
    { id: "e7", pack: "extra", kind: "이벤트카드", icon: "🕊️", title: "관광객 감소…", desc: "2턴 동안 모든 통행료 50%!", fx: "disappoint",
      run: async (p) => { setGlobalToll(0.5, 2, "관광객 감소"); pushLog("🕊️ 관광객 감소… 2턴 동안 모든 통행료 50%!"); setEmotion(p, "sad"); fx("disappoint"); } },
    { id: "e8", pack: "extra", kind: "이벤트카드", icon: "💣", title: "세금 폭탄!", desc: "게임머니 100,000G를 세금으로 냅니다!", fx: "tax",
      run: async (p) => { pushLog(`💣 ${p.name}, 세금 폭탄 100,000G!`); fx("tax"); setEmotion(p, "despair"); await charge(p, 100000, null, "세금 폭탄"); } },
    { id: "e9", pack: "extra", kind: "이벤트카드", icon: "🏛️", title: "보조금 지원!", desc: "게임머니 150,000G 획득!", fx: "coinGain",
      run: async (p) => { give(p, 150000); } },
    { id: "e10", pack: "extra", kind: "이벤트카드", icon: "🎟️", title: "복권 한 장!", desc: "당첨 복권! 주사위를 즉시 다시 굴립니다!", fx: "chance",
      run: async (p) => { G.extraRoll = true; pushLog(`🎟️ ${p.name}, 복권 당첨! 주사위를 다시 굴립니다!`); setEmotion(p, "joy"); } },
    { id: "e11", pack: "extra", kind: "이벤트카드", icon: "🏆", title: "뜻밖의 유산!", desc: "게임머니 500,000G를 상속받았습니다!", fx: "jackpot",
      run: async (p) => { give(p, 500000, "jackpot"); } },
    { id: "e12", pack: "extra", kind: "이벤트카드", icon: "🏗️", title: "도시 재개발!", desc: "보유한 도시 1곳을 무료로 업그레이드!", fx: "chance",
      run: async (p) => {
        const idx = await pickCity(p, { purpose: "freeBuild", title: "도시 재개발!", desc: "무료로 업그레이드할 내 도시를 고르세요", filter: "ownUpgradable" });
        if (idx == null) { pushLog("🏗️ 재개발할 도시가 없어 40,000G 지원금으로 대신합니다."); give(p, 40000); return; }
        await doUpgrade(p, idx, true);
      } },
    { id: "e13", pack: "extra", kind: "이벤트카드", icon: "🧱", title: "건설비 지원!", desc: "다음 건설 비용이 50% 할인됩니다!", fx: "chance",
      run: async (p) => { p.buildDiscount50 = true; pushLog(`🧱 ${p.name}, 다음 건설 비용 50% 할인!`, p.id); setEmotion(p, "joy"); } },
    { id: "e14", pack: "extra", kind: "이벤트카드", icon: "🚧", title: "건설 규제!", desc: "3턴 동안 건설할 수 없습니다!", fx: "disappoint",
      run: async (p) => { p.noBuildTurns = 3; pushLog(`🚧 ${p.name}, 건설 규제! 3턴 동안 건설 불가.`); setEmotion(p, "sad"); fx("disappoint"); } },
    { id: "e15", pack: "extra", kind: "이벤트카드", icon: "🧳", title: "여행 경비 발생", desc: "여행 경비로 50,000G를 지출합니다.", fx: "coinLoss",
      run: async (p) => { pushLog(`🧳 ${p.name}, 여행 경비 50,000G 지출.`); fx("coinLoss"); setEmotion(p, "sad"); await charge(p, 50000, null, "여행 경비"); } },
    { id: "e16", pack: "extra", kind: "이벤트카드", icon: "🌴", title: "휴식 여행!", desc: "휴양지로 날아가 50,000G를 받습니다!", fx: "travel",
      run: async (p) => { p.pos = 26; fx("travel"); pushLog(`🌴 ${p.name}, 휴양지로 휴식 여행! +50,000G`); give(p, 50000); publish(); await sleep(350); } },
    { id: "e17", pack: "extra", kind: "이벤트카드", icon: "✈️", title: "비행기 연착…", desc: "비행기가 연착되어 1턴 쉽니다.", fx: "disappoint",
      run: async (p) => { p.restTurns += 1; pushLog(`✈️ 비행기 연착… ${p.name}, 1턴 쉽니다.`); setEmotion(p, "sad"); fx("disappoint"); } },
    { id: "e18", pack: "extra", kind: "이벤트카드", icon: "🧳", title: "짐 분실!", desc: "50,000G를 잃거나 1턴 쉬거나 — 선택하세요!", fx: "chance",
      run: async (p) => {
        const c = await choose(p, { title: "짐 분실!", desc: "어떻게 할까요?", options: [{ id: "pay", label: "💸 50,000G 지불" }, { id: "rest", label: "😴 1턴 휴식" }] });
        if (c === "pay") { pushLog(`🧳 ${p.name}, 짐 분실 보상 50,000G 지불.`); fx("coinLoss"); setEmotion(p, "sad"); await charge(p, 50000, null, "짐 분실"); }
        else { p.restTurns += 1; pushLog(`🧳 ${p.name}, 짐을 포기하고 1턴 쉽니다.`); setEmotion(p, "sad"); fx("disappoint"); }
      } },
    { id: "e19", pack: "extra", kind: "이벤트카드", icon: "🤒", title: "건강 이상!", desc: "1턴 쉬거나 병원비 50,000G를 내거나 — 선택하세요!", fx: "chance",
      run: async (p) => {
        const c = await choose(p, { title: "건강 이상!", desc: "어떻게 할까요?", options: [{ id: "rest", label: "😴 1턴 휴식" }, { id: "pay", label: "🏥 병원비 50,000G" }] });
        if (c === "pay") { pushLog(`🏥 ${p.name}, 병원비 50,000G 지불하고 쾌차!`); fx("coinLoss"); setEmotion(p, "sad"); await charge(p, 50000, null, "병원비"); }
        else { p.restTurns += 1; pushLog(`🤒 ${p.name}, 몸살로 1턴 쉽니다.`); setEmotion(p, "sad"); fx("disappoint"); }
      } },
    { id: "e20", pack: "extra", kind: "이벤트카드", icon: "💪", title: "건강 회복!", desc: "모든 상태 이상이 회복되고 주사위를 다시 굴립니다!", fx: "chance",
      run: async (p) => { p.restTurns = 0; p.noBuildTurns = 0; G.extraRoll = true; pushLog(`💪 ${p.name}, 컨디션 회복! 주사위 한 번 더!`); setEmotion(p, "joy"); fx("coinGain"); } },
    { id: "e21", pack: "extra", kind: "이벤트카드", icon: "🤝", title: "행운의 만남!", desc: "상대 1명에게서 100,000G를 받습니다!", fx: "chance",
      run: async (p) => {
        const others = activePlayers().filter((o) => o.id !== p.id && o.money > 0);
        if (!others.length) { pushLog("🤝 행운의 만남! 하지만 받을 돈이 없네요."); return; }
        const o = others[rnd(others.length)];
        const amt = Math.min(100000, o.money);
        o.money -= amt; p.money += amt; pushLog(`🤝 ${p.name}, ${o.name}에게서 ${fmt(amt)} 수령!`); setEmotion(p, "joy"); setEmotion(o, "sad"); fx("coinGain");
      } },
    { id: "e22", pack: "extra", kind: "이벤트카드", icon: "🎫", title: "도시 교환권!", desc: "다른 플레이어와 도시 1곳을 교환합니다!", fx: "chance",
      run: async (p) => { await doExchange(p); } },
    { id: "e23", pack: "extra", kind: "이벤트카드", icon: "🏴‍☠️", title: "도시 강탈!", desc: "다른 플레이어의 도시 1곳을 빼앗습니다!", fx: "chance",
      run: async (p) => {
        const opp = CITY_IDS.filter((i) => { const o = G.tiles[i].owner; return o && o !== p.id; });
        if (!opp.length) { pushLog("🏴‍☠️ 강탈할 도시가 없어 그냥 지나갑니다."); return; }
        opp.sort((a, b) => G.tiles[b].level - G.tiles[a].level || TILES[b].price - TILES[a].price);
        const idx = opp[Math.min(opp.length - 1, rnd(Math.min(3, opp.length)))];
        const victim = G.players[G.tiles[idx].owner];
        const beforeSteal = ownedGroups(p);
        G.tiles[idx].owner = p.id; G.tiles[idx].collateral = null;   /* v9.8 — 강탈 시 담보 해제 */
        pushLog(`🏴‍☠️ ${p.name}, ${victim.name}의 ${TILES[idx].name}${josaEul(TILES[idx].name)} 강탈!`);
        setEmotion(p, "joy"); setEmotion(victim, "panic"); fx("travel");
        const newSteal = newlyOwnedGroups(p, beforeSteal);
        if (newSteal.length) {
          pushLog(`🏆 ${p.name}, ${newSteal.map((g) => GROUPS[g].label).join("·")} 라인 독점 완성!`);
          setFace(p, "joy2"); emitPop(p, "joy2", `🏆 ${GROUPS[newSteal[0]].label} 라인 독점 완성!`, { defer: true, voiceLine: "joy_02" });
        }
      } },
    { id: "e24", pack: "extra", kind: "이벤트카드", icon: "❤️", title: "자선 기부!", desc: "모든 플레이어에게 50,000G를 기부합니다!", fx: "coinLoss",
      run: async (p) => {
        const others = activePlayers().filter((o) => o.id !== p.id);
        pushLog(`❤️ ${p.name}, 모든 플레이어에게 50,000G씩 자선 기부!`);
        setEmotion(p, "sad"); fx("coinLoss");
        for (const o of others) { if (p.bankrupt) break; await charge(p, 50000, o, "자선 기부"); }
      } },
    { id: "e25", pack: "extra", kind: "이벤트카드", icon: "🌩️", title: "폭풍 재해!", desc: "보유한 도시 1곳의 건물이 철거됩니다!", fx: "disappoint",
      run: async (p) => {
        const own = CITY_IDS.filter((i) => G.tiles[i].owner === p.id && G.tiles[i].level > 0);
        if (!own.length) { pushLog("🌩️ 폭풍 재해! 하지만 철거할 건물이 없습니다."); return; }
        const idx = own[rnd(own.length)];
        G.tiles[idx].level = 0; pushLog(`🌩️ 폭풍 재해! ${p.name}의 ${TILES[idx].name} 건물 철거…`); setEmotion(p, "despair"); fx("disappoint");
      } },
    { id: "e26", pack: "extra", kind: "이벤트카드", icon: "🌋", title: "지진 피해!", desc: "보유한 도시 1곳의 건물이 1단계 내려갑니다!", fx: "disappoint",
      run: async (p) => {
        const own = CITY_IDS.filter((i) => G.tiles[i].owner === p.id && G.tiles[i].level > 0);
        if (!own.length) { pushLog("🌋 지진 피해! 하지만 내려갈 건물이 없습니다."); return; }
        const idx = own[rnd(own.length)];
        G.tiles[idx].level -= 1; pushLog(`🌋 지진 피해! ${p.name}의 ${TILES[idx].name} ${LEVEL_NAMES[G.tiles[idx].level]}으로 하락…`); setEmotion(p, "sad"); fx("disappoint");
      } },
    { id: "e27", pack: "extra", kind: "이벤트카드", icon: "🎉", title: "축제 개최!", desc: "보유한 도시 1곳에서 3턴 동안 통행료 3배!", fx: "chance",
      run: async (p) => {
        const idx = await pickCity(p, { purpose: "festival", title: "축제 개최!", desc: "축제를 열 내 도시를 고르세요", filter: "own" });
        if (idx == null) { pushLog("🎉 축제를 열 도시가 없어 아쉽게 끝났습니다."); return; }
        G.tiles[idx].festivalMult = 3; G.tiles[idx].festivalTurns = 3;
        pushLog(`🎉 ${p.name}의 ${TILES[idx].name} 축제 개최! 3턴 동안 통행료 3배!`); setEmotion(p, "joy"); fx("jackpot");
      } },
    { id: "e28", pack: "extra", kind: "이벤트카드", icon: "🔮", title: "비밀의 기회…", desc: "비밀의 문이 열립니다… 랜덤 이벤트!", fx: "chance",
      run: async (p, depth) => { const c = drawCard("extra"); if (c) await runCard(p, c, depth + 1); } },

    /* ---------- v9.8 확장 팩: 공격·역전 카드 5종 (extra) + 착한 도와주기 카드 4종 (basic) ---------- */
    { id: "a1", pack: "extra", kind: "공격카드", icon: "🚀", title: "미사일 폭파!", desc: "상대 소유 도시 1곳(보호막 없음)에 미사일을 발사해 빈 땅(LV0 미보유)으로 초기화!", fx: "chance",
      run: async (p) => {
        const idx = await pickCity(p, { purpose: "missile", title: "🚀 미사일 폭파!", desc: "폭파할 상대 도시를 고르세요 (보호막 없는 도시만!)", filter: "opponentNoShield" });
        if (idx == null) { pushLog("🚀 발사할 도시가 없어 미사일을 회수했습니다."); setEmotion(p, "sad"); return; }
        await fireMissile(p, idx);
      } },
    { id: "a2", pack: "extra", kind: "공격카드", icon: "⚡", title: "강제 인수권!", desc: "남의 도시(LV0~LV2 · 보호막 없음) 1곳을 현재 가치의 1.5배에 내 땅으로 강제 인수!", fx: "chance",
      run: async (p) => {
        const idx = await pickCity(p, { purpose: "takeover", title: "⚡ 강제 인수권!", desc: "인수할 상대 도시(LV0~LV2 · 보호막 없음 · 1.5배 가격)를 고르세요", filter: "opponentTakeover", maxCost: p.money });
        if (idx == null) { pushLog("⚡ 인수할 수 있는 도시가 없어 아쉽게 끝났습니다."); return; }
        await forcedTakeover(p, idx, { viaCard: true });
      } },
    { id: "a3", pack: "extra", kind: "공격카드", icon: "🌀", title: "대지진!", desc: "가로/세로 한 줄(상/하/좌/우)의 모든 건물 레벨 1단계↓ · LV0 유지 · 보호막 도시는 방어!", fx: "chance",
      run: async (p) => { await doQuake(p); } },
    { id: "a4", pack: "extra", kind: "공격카드", icon: "🎭", title: "1등 소매치기!", desc: "현재 1등의 현금 15%를 슬쩍 빼앗아 내게 이전! (본인이 1등이면 2등의 10% 또는 보너스 +20,000G)", fx: "chance",
      run: async (p) => { await doPickpocket(p); } },
    { id: "a5", pack: "extra", kind: "공격카드", icon: "🎯", title: "주사위 숫자 지정권!", desc: "다음 내 턴에 주사위 눈(1~6)을 지정해 합계 2~12로 정확히 그 칸에 착지!", fx: "chance",
      run: async (p) => { p.dicePick = (p.dicePick || 0) + 1; pushLog(`🎯 ${p.name}, 주사위 숫자 지정권 획득! 다음 내 턴에 원하는 숫자로 착지!`, p.id); setEmotion(p, "joy"); fx("coinGain"); emitPop(p, "joy2", "🎯 주사위 숫자 지정권!", { defer: true, voiceLine: "joy_01", secret: p.id }); } },
    /* v11.2 — ☄️ 메테오: 하늘에서 거대 유성이 떨어져 선택한 상대 도시 1곳 + 양옆 인접 도시(최대 3칸)를 초토화 — LV3 호텔도 한 방에 빈 땅(LV0 미보유)으로 초기화 (보호막 소유자는 방어 · 보호막 1회 소모) */
    { id: "a6", pack: "extra", kind: "공격카드", icon: "☄️", title: "메테오!", desc: "하늘에서 거대 유성이 떨어져 상대 도시 1곳과 양옆 인접 도시(최대 3칸)를 초토화! LV3 호텔도 한 방에 빈 땅(LV0 미보유)으로! 🛡️ 황금 보호막이 있는 도시는 방어(보호막 1회 소모)", fx: "chance",
      run: async (p) => {
        const idx = await pickCity(p, { purpose: "nuke", title: "☄️ 메테오!", desc: "메테오로 초토화할 상대 도시를 고르세요 (고른 도시 + 양옆 인접 도시 최대 3칸 · LV3 호텔도 한 방!)", filter: "opponent" });
        if (idx == null) { give(p, 30000, "coinGain"); pushLog(`☄️ ${p.name}, 메테오 목표가 없어 대체 보너스 +${fmt(30000)}!`); emitPop(p, "joy2", "☄️ 메테오 · 대체 보너스!", { delta: "+30,000G", defer: true }); return; }
        await fireNuke(p, idx);
      } },
    { id: "h1", pack: "basic", kind: "찬스카드", icon: "😇", title: "천사의 후원!", desc: "현재 꼴찌에게 +30,000G 선물! 나도 +15,000G + 다음 통행료 1회 면제권! 🛡️", fx: "chance",
      run: async (p) => {
        const others = activePlayers().filter((o) => o.id !== p.id);
        if (!others.length) { give(p, 45000, "coinGain"); p.tollFree = (p.tollFree || 0) + 1; pushLog(`😇 ${p.name}, 천사의 후원! +45,000G + 통행료 면제권!`); return; }
        /* v11.2 — 선택 팝업 없이 본인 제외 활성 플레이어 중 현재 꼴찌(상단 순위 뱃지와 동일한 총자산 기준)에게 자동 선물 */
        const rk = computeRanking();
        let tgt = others[0];
        for (const o of others) { const r = rk[o.id] ? rk[o.id].rank : -1; const b = rk[tgt.id] ? rk[tgt.id].rank : -1; if (r > b) tgt = o; }
        tgt.money += 30000; p.money += 15000; p.tollFree = (p.tollFree || 0) + 1;
        pushLog(`😇 ${p.name}, 꼴찌 ${tgt.name}에게 ${fmt(30000)} 선물! 착한 일 보너스 +${fmt(15000)}!`);
        pushLog(`🛡️ ${p.name}, 통행료 면제권 1회 획득!`, p.id);
        setEmotion(p, "joy"); setEmotion(tgt, "joy"); fx("coinGain");
        emitPop(p, "joy2", "😇 천사의 후원!", { delta: "+15,000G", defer: true });
      } },
    { id: "h2", pack: "basic", kind: "찬스카드", icon: "🛡️", title: "황금 보호막!", desc: "다음 공격 1회(미사일·대지진·강제 인수)를 완벽 방어하는 황금 보호막을 두릅니다!", fx: "chance",
      run: async (p) => { p.shield = (p.shield || 0) + 1; pushLog(`🛡️ ${p.name}, 황금 보호막 장착! 다음 공격 1회 완벽 방어!`, p.id); setEmotion(p, "joy"); fx("shield"); emitPop(p, "joy2", "🛡️ 황금 보호막!", { defer: true, secret: p.id }); } },
    /* v12.2 — 🛡️ 배리어!: 상대의 🚀 미사일 폭파·☄️ 메테오를 황금 돔 배리어로 우선 자동 요격 (보호막보다 먼저 막고 보호막은 소모하지 않음) */
    { id: "h5", pack: "basic", kind: "찬스카드", icon: "🛡️", title: "배리어!", desc: "상대의 🚀 미사일 폭파·☄️ 메테오를 황금 돔 배리어로 자동으로 요격! 내 도시를 노린 공격 1회를 완벽 방어합니다! 🛡️", fx: "chance",
      run: async (p) => { p.patriot = (p.patriot || 0) + 1; pushLog(`🛡️ ${p.name}, 🛡️ 배리어! 배치 완료! 상대 미사일·메테오 1회 자동 요격!`, p.id); setEmotion(p, "joy"); fx("shield"); emitPop(p, "joy2", "🛡️ 배리어 배치!", { defer: true, secret: p.id }); } },
    { id: "h3", pack: "basic", kind: "찬스카드", icon: "🏗️", title: "무료 증축 쿠폰!", desc: "내 도시 하나를 공짜로 1단계 즉시 업그레이드 (LV3까지)!", fx: "chance",
      run: async (p) => {
        const idx = await pickCity(p, { purpose: "freeBuild", title: "🏗️ 무료 증축 쿠폰!", desc: "공짜로 1단계 올릴 내 도시를 고르세요", filter: "ownUpgradable" });
        if (idx == null) { pushLog("🏗️ 올릴 도시가 없어 30,000G 지원금으로 대신합니다."); give(p, 30000); return; }
        await doUpgrade(p, idx, true);
      } },
    { id: "h4", pack: "basic", kind: "찬스카드", icon: "🤝", title: "우정 동맹 (2턴)!", desc: "선택한 친구 1명과 2턴 동안 서로 통행료 0원! (양쪽 🤝 동맹 2턴)", fx: "chance",
      run: async (p) => {
        const others = activePlayers().filter((o) => o.id !== p.id);
        if (!others.length) { give(p, 20000, "coinGain"); pushLog(`🤝 ${p.name}, 우정 동맹! 친구가 없어 +20,000G 보너스!`); return; }
        const opts = others.map((o) => ({ id: o.id, label: `🤝 ${o.name}와 우정 동맹 (2턴 · 서로 통행료 0원)` }));
        const pick = await choose(p, { title: "🤝 우정 동맹!", desc: "2턴 동안 서로 통행료 0원! 함께할 친구를 고르세요", options: opts, kind: "ally" });
        const tgt = (G.players[pick] && pick !== p.id) ? G.players[pick] : others[0];
        p.ally = { pid: tgt.id, turns: 2 }; tgt.ally = { pid: p.id, turns: 2 };
        pushLog(`🤝 ${p.name} ♥ ${tgt.name} 우정 동맹 체결! 2턴 동안 서로 통행료 0원!`);
        setEmotion(p, "joy"); setEmotion(tgt, "joy"); fx("coinGain");
        emitPop(p, "joy2", "🤝 우정 동맹 (2턴)!", { defer: true });
      } },
  ];
  const CARD_BY_ID = {};
  CARDS.forEach((c) => { CARD_BY_ID[c.id] = c; });
  const BASIC_DECK = CARDS.filter((c) => c.pack === "basic").map((c) => c.id);
  const EXTRA_DECK = CARDS.filter((c) => c.pack === "extra").map((c) => c.id);

  /* ============================================================
     🌐 상태 · 모드 (local | host | guest)
  ============================================================ */
  let mode = "local";              /* local: 혼자 AI / host: 방장 / guest: 참가자 */
  let ch = null;
  let L = null;                    /* 로비 상태 (호스트가 관리) */
  let G = null;                    /* 게임 상태 (호스트 권위) */
  let myId = "me";
  /* v7.2 — 닉네임 3모드(기본/랜덤 무협·판타지·섞어/직접 입력) */
  const DEFAULT_NICK = "한니발";
  const NICK_MAX = 10;
  const NICK_POOLS = {
    wuxia: {
      pre: ["청풍", "흑룡", "백호", "적혈", "무영", "화산", "소림", "천마", "비연", "강호", "옥쇄", "월하", "절명", "독고", "자하", "매화", "태산", "북해", "남궁", "모용", "제갈", "당가", "철혈", "금강", "운몽", "창천", "혈풍", "설화", "빙궁", "화염", "뢰전", "청운", "백운", "적룡", "청룡", "현무", "주작", "야차", "나찰", "귀곡", "무림", "진산", "천산", "곤륜", "아미", "공동", "점창", "개방", "일월", "파천", "소요", "청성", "혈마", "월영", "운해"],
      suf: ["검객", "도사", "협객", "신군", "낭자", "장문", "주먹", "소협", "검신", "귀재", "거지", "방주", "도객", "무사", "문주", "장로", "호법", "사제", "검후", "여협", "마두", "살수", "기인", "은자", "포쾌", "표두", "상인", "의원", "약사", "서생", "학사", "군사", "선비", "낭인", "유협", "천재", "괴인", "기협", "광인", "도인", "승려", "니고", "기녀", "대협", "선녀", "신선", "마존", "검황", "도황", "패왕", "검마", "검선", "호걸", "협수", "도령"],
    },
    fantasy: {
      pre: ["별빛", "달빛", "은빛", "불꽃", "서리", "바람", "황금", "그림자", "안개", "천둥", "푸른", "붉은", "신성한", "고대", "심연", "새벽", "노을", "수정", "비취", "호박", "태양", "혜성", "은하", "유성", "성운", "무지개", "초록", "흑요", "백금", "청동", "강철", "에메랄드", "사파이어", "루비", "다이아", "오팔", "마나", "아르카나", "드래곤", "유니콘", "피닉스", "그리핀", "페가수스", "엘프", "드워프", "호빗", "요정", "마녀", "정령", "별하늘", "황혼", "서광", "월광", "달무리", "은하수"],
      suf: ["마법사", "기사", "엘프", "궁수", "드래곤", "팔라딘", "도적", "연금술사", "현자", "소환사", "음유시인", "모험가", "전사", "성기사", "사제", "드루이드", "암살자", "레인저", "바드", "마검사", "주술사", "빙결사", "화염사", "번개술사", "대장장이", "보석상", "항해사", "선장", "비행사", "탐험가", "수호자", "집행자", "기록관", "예언자", "점성술사", "마도사", "학자", "요리사", "약초꾼", "사냥꾼", "추적자", "해적", "왕자", "공주", "백작", "남작", "성주", "기사단장", "신관", "수호령", "대마법사", "용기사", "별지기", "폭풍술사", "정령왕"],
    },
  };
  const NICK_STYLE_LABEL = { wuxia: "⚔️ 무협", fantasy: "🧙 판타지", mix: "🎲 랜덤(섞어)" };
  let nickStyle = "mix";
  try { const s = localStorage.getItem("tt_nick_style"); if (["wuxia", "fantasy", "mix"].includes(s)) nickStyle = s; } catch {}
  let myNick = DEFAULT_NICK;
  try { myNick = (localStorage.getItem("tt_nick") || DEFAULT_NICK).slice(0, NICK_MAX); } catch {}
  let myChar = null;
  let roomCode = null;
  let inRoom = false;
  let lobbyReceived = false;
  let lobbyError = "";
  let connStatus = "offline";
  let joinTimer = null, hostFallbackTimer = null;
  let hostSeen = true;
  let publishFn = null;
  let pendingResolver = null, pendingTimer = null, pendingSeq = 0;
  let botSeq = 0;
  let lastFxSeq = 0;
  let lastFlightSeq = 0;
  let lastGameKey = "";
  let toastMsg = "", toastAt = 0;
  let actionSentAt = 0;
  /* v7.3 — 공개 방 대기실(공용 Presence) · 빠른 입장 */
  const LOBBY_TOPIC = "traveltown:__lobby__";
  const LOBBY_REFRESH_MS = 30000;
  let lobbyCh = null, lobbyConn = "", lobbyPeersRaw = [], lobbyRefreshTimer = null, lobbyTrackSig = "", openRoomsSig = "";
  let lobbyTrackPending = null, lobbyTrackTimer = null, lobbyLastTrackAt = 0;
  /* v7.3 — 왕실 주사위 롤링 애니메이션 · 실녹음 딜레이 타이머 */
  let lastDiceSeq = 0, diceRollTimer = null, diceFrameTimer = null, diceAnimFrame = 0, diceAnimActive = false;
  let diceLandTimer = null;
  /* v9.7 — 주사위 보임 상태머신(hidden → roll → result(1.5s) → fade(0.35s) → hidden) · 실사 버튼 누름 상태 */
  let dicePhase = "hidden", diceHoldTimer = null, diceFadeTimer = null, diceFxSeq = 0;
  let pressAnim = null, pressClickTimer = null, pressRollTimer = null, pressEndTimer = null;
  /* v9.7 — 순위 뱃지·버프/디뱁프 알약 변화 감지 */
  let lastRankMap = {};
  const statusSeen = {}, statusGone = {}, statusAnimated = {}, statusLast = {};
  let statusTimer = null;
  try { myId = (window.SupabaseRealtime && window.SupabaseRealtime.clientKey) || "me"; } catch {}

  const CONN_LABEL = {
    connected: "🟢 실시간 연결됨",
    connecting: "🟡 연결 중…",
    reconnecting: "🟠 재연결 중…",
    error: "🔴 연결 오류",
    closed: "⚪ 연결 끊김",
    offline: "🔵 로컬 AI 모드",
  };

  function setConn(s) { connStatus = s; updateConnBadge(); }
  function updateConnBadge() {
    const el = $("ttConnBadge"); if (!el) return;
    let key = connStatus;
    if (mode === "local") key = "offline";
    else if (mode === "host" && !ch) key = "offline";
    el.dataset.status = key;
    el.textContent = CONN_LABEL[key] || key;
  }

  /* ============================================================
     🎮 게임 엔진 (호스트·로컬에서만 실행)
  ============================================================ */
  function cur() { return G ? G.players[G.order[G.turnIdx]] : null; }
  function activePlayers() { return G ? G.order.map((id) => G.players[id]).filter((p) => !p.bankrupt) : []; }
  function myPlayer() { return G && G.players[myId] ? G.players[myId] : null; }

  function publish() {
    if (!G) return;
    G.rev = (G.rev || 0) + 1;
    if (mode === "host" && ch) { try { ch.send("state", G); } catch {} }
    if (mode === "host") syncLobbyPresence();
    render();
  }
  /* v11.2 — pushLog(text, secretPid): secretPid 를 주면 그 플레이어 본인 화면에만 상세 문구가 보이고
     다른 플레이어 화면(중앙 문구·로그)에는 "✨ 비밀 효과 획득!"으로 가려집니다 */
  const SECRET_MSG_MASK = "✨ 비밀 효과 획득!";
  function pushLog(text, secretPid) {
    if (!G) return;
    G.msg = text; G.msgSeq = (G.msgSeq || 0) + 1; G.msgSecret = secretPid || null;
    G.log = G.log || [];
    G.log.unshift(secretPid ? { t: text, secret: secretPid } : { t: text });
    if (G.log.length > 8) G.log.length = 8;
  }
  function logTextFor(l) { return (l && l.secret && l.secret !== myId) ? SECRET_MSG_MASK : (l ? l.t : ""); }
  function msgTextFor() {
    if (!G) return "";
    return (G.msgSecret && G.msgSecret !== myId) ? SECRET_MSG_MASK : (G.msg || "");
  }
  function fx(type, extra) {
    if (!G) return;
    G.fx = Object.assign({ seq: (G.fx ? G.fx.seq : 0) + 1, type: type }, extra || {});
  }
  /* v7.1 — 표정(6명×9종) + 리액션 오버레이/팝업 */
  function setFace(p, expr) {
    if (!p) return;
    if (!EMOTIONS.includes(expr)) expr = "idle";
    p.face = expr; p.faceSeq = (p.faceSeq || 0) + 1; p.faceAt = Date.now();
    const emo = expr === "idle" ? "" : (EXPR_TO_EMOJI[expr] || "");
    p.emotion = emo; p.emotionSeq = (p.emotionSeq || 0) + 1; p.emotionAt = Date.now();
  }
  function setEmotion(p, emo) {
    if (!p) return;
    const map = { joy: "joy1", sad: "despair1", panic: "shock", despair: "despair2", rest: "idle" };
    p.emotion = emo; p.emotionSeq = (p.emotionSeq || 0) + 1; p.emotionAt = Date.now();
    p.face = map[emo] || "idle"; p.faceSeq = (p.faceSeq || 0) + 1; p.faceAt = Date.now();
  }
  let reactionResolver = null, reactionTimer = null, reactionStartedAt = 0;
  const JOY_DANCE_HOLD_MS = 2800;   /* v8.2 — BAD 댄스(joy1→2→3→2)가 충분히 보이도록 기쁨 리액션 최소 유지 */
  function isJoyReaction(payload) {
    if (!payload) return false;
    if (payload.kind === "joy" || payload.accent === "joy") return true;
    const ex = (payload.single && payload.single.expr) || (payload.right && payload.right.expr) || "";
    return typeof ex === "string" && ex.indexOf("joy") === 0;
  }
  function resetFacePid(pid) {
    if (!G || !G.players) return;
    const p = G.players[pid]; if (!p) return;
    if (G.pop && G.pop.pid === pid) return;
    if (G.reaction) {
      const r = G.reaction;
      const rps = [r.left && r.left.pid, r.right && r.right.pid, r.single && r.single.pid].filter(Boolean);
      if (rps.indexOf(pid) >= 0) return;
    }
    if (p.face && p.face !== "idle") { p.face = "idle"; p.faceSeq = (p.faceSeq || 0) + 1; p.faceAt = Date.now(); }
  }
  function resetFacesFromReaction(r) {
    if (!r || !G) return;
    [r.left && r.left.pid, r.right && r.right.pid, r.single && r.single.pid].filter(Boolean).forEach(resetFacePid);
  }
  async function showReaction(payload, holdMs) {
    if (!G) return;
    let hold = Math.max(2000, holdMs || REACT_HOLD_MS);
    /* v8.2 — 기쁨/독점/잭팟/통행료 수령(BAD 댄스)은 2.8초 이상 보여 준다 */
    if (isJoyReaction(payload)) hold = Math.max(hold, JOY_DANCE_HOLD_MS);
    const seq = (G.reactionSeq = (G.reactionSeq || 0) + 1);
    G.reaction = Object.assign({ seq, holdMs: hold, at: Date.now() }, payload);
    publish();
    reactionStartedAt = Date.now();
    await new Promise((resolve) => {
      reactionResolver = resolve;
      clearTimeout(reactionTimer);
      reactionTimer = setTimeout(() => { if (reactionResolver === resolve) { reactionResolver = null; resolve(); } }, hold);
    });
    if (G && G.reaction && G.reaction.seq === seq) {
      const done = G.reaction; G.reaction = null;
      try { resetFacesFromReaction(done); } catch (e) {}   /* v8.9 — 반응 종료 후 얼굴 고정 방지 */
      publish();
    }
    await sleep(80);
  }
  /* v7.5 — 건물 업그레이드 축하: 빛기둥 + 황금 날개 + 레벨 업! (+LV3 별·축하)
     G.levelup을 실시간 공유해 로컬·원격 모두 같은 순간에 보고 같은 성별 음성을 듣는다. 0.6초 후 건너뛰기 가능 */
  let levelupResolver = null, levelupTimer = null, levelupStartedAt = 0;
  async function showLevelUp(p, idx, fromLv, toLv, cost) {
    if (!G || !p) return;
    const tile = TILES[idx];
    const seq = (G.levelupSeq = (G.levelupSeq || 0) + 1);
    const hold = LEVELUP_HOLD_MS;
    G.levelup = { seq, pid: p.id, name: p.name, charId: p.charId, isBot: !!p.isBot, tile: idx, city: tile.name, fromLv: fromLv, toLv: toLv, cost: cost || 0, holdMs: hold, at: Date.now() };
    publish();
    levelupStartedAt = Date.now();
    await new Promise((resolve) => {
      levelupResolver = resolve;
      clearTimeout(levelupTimer);
      levelupTimer = setTimeout(() => { if (levelupResolver === resolve) { levelupResolver = null; resolve(); } }, hold);
    });
    if (G && G.levelup && G.levelup.seq === seq) { G.levelup = null; publish(); }
    await sleep(80);
  }
  function emitPop(p, expr, title, opts) {
    if (!G || !p) return;
    const o = opts || {};
    setFace(p, expr);
    G.popSeq = (G.popSeq || 0) + 1;
    G.pop = { seq: G.popSeq, pid: p.id, charId: p.charId, name: p.name, isBot: !!p.isBot, expr: expr, title: title, delta: o.delta || "", holdMs: o.holdMs || POP_MS, at: Date.now(), voiceEmotion: o.voiceEmotion || null, voiceLine: o.voiceLine || null, motion: o.motion || null, secret: o.secret || null };
    if (!o.defer) publish();
  }
  async function maybeBankruptReaction(p) {
    if (!p || !p.justBankrupt || p._bankruptShown) return;
    p._bankruptShown = true;
    const info = p.justBankrupt; p.justBankrupt = null;
    setFace(p, "despair3");
    await showReaction({
      kind: "bankrupt", accent: "despair", title: "💀 파산!", sub: (info.reason || "빚") + " — 모든 도시를 잃었어요",
      single: { pid: p.id, name: p.name, charId: p.charId, isBot: !!p.isBot, expr: "despair3", label: "절망", delta: "파산", caption: (info.reason || "빚") + josaEul(info.reason || "빚") + " 갚지 못했어요…", voiceEmotion: "despair", voiceLine: "despair_02" }
    }, 2800);
    p._bankruptShown = false;
  }
  function give(p, amt, sound, text) {
    p.money += amt;
    pushLog(text || `💰 ${p.name} +${fmt(amt)}!`);
    setEmotion(p, "joy");
    fx(sound || "coinGain");
  }

  function cityValue(price, level) { return price * VALUE_MULT[level]; }
  function netWorth(p) {
    let w = p.money;
    if (!G) return w;
    for (const i of CITY_IDS) { const t = G.tiles[i]; if (t.owner === p.id) { w += cityValue(TILES[i].price, t.level); if (t.collateral && t.collateral.pid === p.id) w -= t.collateral.repay; } }   /* v9.8 — 담보 빚은 총자산에서 차감 */
    return Math.round(w);
  }
  function upgradeCost(p, tile, level) {
    if (level >= 3) return 0;
    const raw = tile.price * UPGRADE_PCT[level];
    const inv = charOf(p).stats.invest;
    let disc = 1 - Math.min(0.09, Math.max(0, (inv - 2) * 0.03));
    if (p.buildDiscount50) disc *= 0.5;
    return Math.round((raw * disc) / 100) * 100;
  }
  /* v9.8 — 통행료: LV별 요율 × 시설 배수 × 같은 색 그룹 독점 ×3 × 축제 × 전역 변동 × 🎪 피버 라운드 ×2 */
  function calcTollAt(idx, level) {
    const t = G.tiles[idx], tile = TILES[idx];
    if (!t.owner) return 0;   /* v8.6 — 땅만 사 둔 LV0 토지도 즉시 통행료 15% 징수 */
    let m = t.tollMult || 1;
    const owner = G.players[t.owner];
    if (owner && ownsWholeGroup(owner, tile.group)) m *= MONO_MULT;   /* v9.8 — 같은 색 그룹 독점 ×3 */
    if (t.festivalTurns > 0) m *= (t.festivalMult || 3);
    if (G.global.tollTurns > 0) m *= G.global.tollMult;
    if (isFeverRound()) m *= FEVER_MULT;   /* v9.8 — 10·20라운드 피버 ×2 */
    return Math.round((tile.price * TOLL_PCT[level] * m) / 100) * 100;
  }
  function calcToll(idx) {
    const t = G.tiles[idx];
    if (!t || !t.owner) return 0;
    return calcTollAt(idx, t.level);
  }
  function setGlobalToll(mult, turns, label) {
    G.global.tollMult = mult; G.global.tollTurns = turns; G.global.label = label;
  }

  /* ----- 결정 대기 (호스트 메모리) ----- */
  function ask(pending) {
    return new Promise((resolve) => {
      G.pending = pending;
      pendingResolver = resolve;
      publish();
      clearTimeout(pendingTimer);
      pendingTimer = setTimeout(() => {
        if (G && G.pending && G.pending.id === pending.id) submitAction(pending.pid, { type: "default" });
      }, 45000);
    });
  }
  function waitFor(pid, kind, extra) {
    return ask(Object.assign({ id: ++pendingSeq, pid, kind }, extra || {}));
  }
  function submitAction(pid, action) {
    if (!G || !action || G.phase !== "playing") return false;
    if (action.type === "roll") {
      if (G.pending) return false;
      const p = cur();
      if (!p || p.id !== pid || G.turnState !== "awaitRoll" || G.ult) return false;   /* v10.3 — 필살기 컷인 중에는 굴릴 수 없음 */
      /* v9.8 — 🎯 주사위 숫자 지정권: 다음 내 턴에 원하는 눈(1~6)을 지정해 정확히 착지 */
      let pick = null;
      if (action.pick && p.dicePick > 0) {
        const d1 = Math.max(1, Math.min(6, Math.floor(Number(action.pick.d1) || 0)));
        const d2 = Math.max(1, Math.min(6, Math.floor(Number(action.pick.d2) || 0)));
        if (d1 >= 1 && d2 >= 1) pick = { d1, d2 };
      }
      if (p.dicePick > 0 && !pick) return false;   /* v9.8 — 지정권이 있으면 숫자를 지정해서 굴려야 함 */
      runRoll(p, pick);
      return true;
    }
    /* v9.8 — 🏦 담보 대출 / 상환 (내 도시 대상 · 대기 중이 아닐 때도 가능) */
    if (action.type === "loan" || action.type === "repay") {
      const p = G.players[pid];
      if (!p || p.bankrupt) return false;
      const idx = Number(action.tile);
      if (!CITY_IDS.includes(idx)) return false;
      const ok = action.type === "loan" ? takeLoan(p, idx) : repayLoan(p, idx);
      if (ok) publish();
      return ok;
    }
    /* v10.3 — ⚡ 필살기 수동 발동(본인 차례·awaitRoll·게이지 MAX!) · 건너뛰기(1.2초 뒤) */
    if (action.type === "ult") {
      const p = G.players[pid];
      if (!p || !canUseUlt(p)) return false;
      runUlt(p);
      return true;
    }
    if (action.type === "skipUlt") {
      if (G.ult && ultResolver && Date.now() - ultStartedAt >= ULT_SKIP_AT) {
        clearTimeout(ultTimer);
        const res = ultResolver; ultResolver = null; res();
        return true;
      }
      return false;
    }
    if (action.type === "skipReaction") {
      if (G.reaction && reactionResolver && Date.now() - reactionStartedAt >= 900) {
        clearTimeout(reactionTimer);
        const res = reactionResolver; reactionResolver = null; res();
        return true;
      }
      return false;
    }
    if (action.type === "skipLevelUp") {
      if (G.levelup && levelupResolver && Date.now() - levelupStartedAt >= 600) {
        clearTimeout(levelupTimer);
        const res = levelupResolver; levelupResolver = null; res();
        return true;
      }
      return false;
    }
    const pd = G.pending;
    if (!pd || pd.pid !== pid) return false;
    clearTimeout(pendingTimer);
    G.pending = null;
    const res = pendingResolver; pendingResolver = null;
    if (res) res(action);
    return true;
  }

  /* ----- 턴 진행 ----- */
  async function runTurnStart() {
    if (!G || G.phase !== "playing") return;
    /* v11.1 — 다른 사람이 먼저 건너뛰어 턴이 시작되면 게스트 화면의 스플래시도 바로 걷어 보드가 가리지 않게 */
    try { if (Warp.state().active) Warp.skip(); } catch {}
    const p = cur();
    if (!p) return;
    if (p.bankrupt) return endTurn();
    G.turnSeq = (G.turnSeq || 0) + 1;   /* v10.3 — 한 턴에 출발지 통과 게이지는 최대 +1 */
    G.pending = null;
    if (p.restTurns > 0) {
      p.restTurns -= 1;
      setEmotion(p, "rest"); pushLog(`😴 ${p.name}${josaEun(p.name)} 이번 턴을 쉽니다.`);
      fx("rest"); G.turnState = "resting"; publish();
      await sleep(p.isBot ? 600 : 1000);
      if (!G || G.phase !== "playing") return;
      return endTurn();
    }
    G.turnState = "awaitRoll"; publish();
    if (p.isBot) {
      await sleep(620);
      if (G && G.phase === "playing" && cur().id === p.id && G.turnState === "awaitRoll") {
        /* v10.3 — 🤖 AI 봇도 게이지 MAX!면 45% 확률로 필살기 발동 후 주사위 굴리기 */
        if ((p.ultCharge || 0) >= ULT_COST && !window.__ttFast && Math.random() < ULT_BOT_RATE) {
          await runUlt(p);
          if (!G || G.phase !== "playing") return;
          await sleep(360);
        }
        if (G && G.phase === "playing" && cur().id === p.id && G.turnState === "awaitRoll" && !G.pending && !G.ult) {
          const pk = p.dicePick > 0 ? botDicePick(p) : null;
          submitAction(p.id, pk ? { type: "roll", pick: pk } : { type: "roll" });
        }
      }
    }
  }

  async function runRoll(p, pick) {
    if (!G || G.phase !== "playing") return;
    G.turnState = "rolling";
    let d1, d2, picked = false;
    if (pick && p.dicePick > 0) { d1 = pick.d1; d2 = pick.d2; picked = true; p.dicePick -= 1; }
    else { d1 = 1 + rnd(6); d2 = 1 + rnd(6); }
    G.dice = { d1, d2, by: p.id, seq: (G.dice.seq || 0) + 1, picked: picked };
    fx("dice", { d1, d2 });
    pushLog(picked ? `🎯 ${p.name}, 주사위 숫자 지정! ${d1} + ${d2} = ${d1 + d2}!` : `🎲 ${p.name} 주사위 ${d1} + ${d2} = ${d1 + d2}!`);
    publish();
    await sleep(ROLL_PAUSE_MS);
    if (!G || G.phase !== "playing") return;
    let steps = d1 + d2;
    const mv = charOf(p).stats.move;
    if (!picked && mv >= 4 && Math.random() < (mv - 3) * 0.10) { steps += 1; pushLog(`👟 ${p.name}의 이동 보너스! +1칸 (총 ${steps}칸)`); }
    await moveSteps(p, steps);
    if (!G || G.phase !== "playing") return;
    await resolveArrival(p, 0);
    if (!G || G.phase !== "playing") return;
    if (G.extraRoll) {
      G.extraRoll = false; G.turnState = "awaitRoll"; publish();
      if (p.isBot) {
        await sleep(600);
        if (G.phase === "playing" && cur().id === p.id && G.turnState === "awaitRoll") {
          const pk = p.dicePick > 0 ? botDicePick(p) : null;
          submitAction(p.id, pk ? { type: "roll", pick: pk } : { type: "roll" });
        }
      }
      return;
    }
    await endTurn();
  }

  async function moveSteps(p, n) {
    const d = n >= 0 ? 1 : -1;
    for (let k = 0; k < Math.abs(n); k++) {
      p.pos = (p.pos + d + TILES.length) % TILES.length;
      if (d > 0 && p.pos === 0) {
        p.money += START_SALARY;
        pushLog(`🏁 출발지 통과! ${p.name} 월급 ${fmt(START_SALARY)} 수령!`);
        setFace(p, "joy2"); fx("passGo");
        emitPop(p, "joy2", "🏁 출발지 통과!", { delta: "+" + fmt(START_SALARY), defer: true });
        /* v10.3 — ⚡ 출발지 통과(한 바퀴) → 필살기 게이지 +1 (한 턴 중복 증가 방지) */
        if ((p.ultCharge || 0) < ULT_COST && p._ultLapTurn !== (G.turnSeq || 0)) {
          p._ultLapTurn = G.turnSeq || 0;
          p.ultCharge = Math.min(ULT_COST, (p.ultCharge || 0) + 1);
          G.fx = Object.assign({}, G.fx, { ultCharge: p.ultCharge >= ULT_COST ? "max" : "up" });
          G.ultChargeFx = { seq: (G.ultChargeFxSeq = (G.ultChargeFxSeq || 0) + 1), pid: p.id, charge: p.ultCharge, at: Date.now() };
          pushLog(`⚡ ${p.name}, 필살기 게이지 ${p.ultCharge}/${ULT_COST}!${p.ultCharge >= ULT_COST ? " MAX — 내 차례에 ⚡ 필살기 버튼을 직접 누르세요!" : ""}`);
        }
      } else { fx("hop", { pid: p.id, pos: p.pos }); }
      publish();
      await sleep(HOP_MS);
    }
  }

  async function flyTo(p, idx, depth, opts) {
    /* v8.0 — 출발 칸에서 도착 도시까지 천천히 곡선 비행(로컬·원격 동시 재생) 뒤에 착지 */
    const o = opts || {};
    if (!G || !p || !TILES[idx]) return;
    const from = p.pos;
    const reduced = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const dur = window.__ttFast ? 260 : (reduced ? 900 : FLIGHT_MS);
    const hold = window.__ttFast ? 80 : FLIGHT_LAND_MS;
    const fseq = (G.flightSeq = (G.flightSeq || 0) + 1);
    /* v10.9 — reason: "ult" = 지후 필살기 '전세 비행' · "travel" = 세계여행 칸 · 그 외(찬스 카드 등)는 "" → 컷인 제목·조건 판정에 사용(원격 동기화에도 함께 실려 감) */
    const reason = o.reason || (TILES[from] && TILES[from].type === "travel" ? "travel" : "");
    G.flight = { seq: fseq, pid: p.id, name: p.name, charId: p.charId, from: from, to: idx, dur: dur, at: Date.now(), reason: reason };
    pushLog(`✈️ ${p.name}, ${TILES[idx].name}(으)로 날아갑니다!`);
    publish();
    await sleep(dur + hold);
    if (!G) return;
    if (G.flight && G.flight.seq === fseq) G.flight = null;
    p.pos = idx;
    publish();
    if (o.noArrive) { await sleep(60); return; }
    await sleep(160);
    await resolveArrival(p, (depth || 0) + 1);
  }

  async function resolveArrival(p, depth) {
    if (!G || G.phase !== "playing" || p.bankrupt) return;
    if (depth > 4) return;
    const tile = TILES[p.pos];
    const st = G.tiles[p.pos];
    if (tile.type === "start") {
      pushLog(`🏁 ${p.name}, 출발 칸에 도착! 다음 여행을 준비합니다.`);
      publish(); await sleep(350);
    } else if (tile.type === "city") {
      await resolveCity(p, p.pos, depth);
    } else if (tile.type === "chance") {
      await drawChance(p, depth);
    } else if (tile.type === "tax") {
      if (p.taxFree) { p.taxFree = false; pushLog(`🧾 ${p.name}, 세금 면제권 사용! 세금 0G`); setFace(p, "joy1"); fx("coinGain"); emitPop(p, "joy1", "🧾 세금 면제!", { delta: "0G", defer: true }); }
      else { pushLog(`💸 ${p.name}, 세금 ${fmt(TAX_AMOUNT)} 납부!`); setFace(p, "despair1"); fx("tax"); await charge(p, TAX_AMOUNT, null, "세금");
        if (!p.bankrupt) emitPop(p, "despair1", "💸 세금 납부!", { delta: "-" + fmt(TAX_AMOUNT), defer: true }); }
      publish();
      if (p.bankrupt) await maybeBankruptReaction(p);
      await sleep(450);
    } else if (tile.type === "travel") {
      pushLog(`✈️ ${p.name}, 세계여행! 어느 도시로 날아갈까요?`);
      publish();
      /* v11.4 — ✈️ 세계여행 도시 선택 모달에만 10초 타임리미트(timedSec) 부여 */
      const idx = await pickCity(p, { purpose: "travel", title: "세계여행!", desc: "날아갈 도시를 고르세요 (즉시 이동)", filter: "any", timedSec: 10 });
      if (idx != null && G.phase === "playing") { await flyTo(p, idx, depth); }
    } else if (tile.type === "lucky") {
      await luckyBox(p);
    } else if (tile.type === "resort") {
      pushLog(`🏝️ ${p.name}, 휴양지에서 재충전! 보너스 50,000G!`);
      give(p, 50000, "coinGain");
      fx("travel");
      emitPop(p, "joy2", "🏝️ 휴양지 보너스!", { delta: "+50,000G", defer: true, motion: "chill" });
      publish(); await sleep(450);
    }
  }

  function tollPayerExpr(p, toll, willBankrupt) {
    if (willBankrupt) return "despair3";
    const after = p.money - toll;
    if (toll >= 40000 || after < 30000) return "despair2";
    if (toll >= 15000) return after < 110000 ? "anger" : "shock";
    return "despair1";
  }
  function tollOwnerExpr(toll, level) {
    if (toll >= 40000 || level >= 3) return "joy3";
    if (toll >= 15000) return "joy2";
    return "joy1";
  }

  /* v7.2 — 통행료 지불자 전용 대사: 큰 통행료/빈털터리/파산/남성 남의 땅 밟음 sad_03까지 상황별 정확 매칭 */
  function tollPayerVoiceLine(p, toll, willBankrupt) {
    if (willBankrupt) return null;              /* 파산 카드에서 despair_02 담당 */
    const g = Voice.genderOf(p.charId);
    if (p.money < 40000) return "despair_01";   /* 거의 파산 직전 */
    if (toll >= 30000) return "sad_01";         /* 큰 손실 */
    if (g === "m" && toll < 15000) return "sad_03"; /* 남: "이 칸은 피했어야 했는데" = 남의 도시 땅 밟음 */
    return "sad_02";                             /* 통행료 지불 */
  }
  function tollOwnerVoiceLine(owner, tile, toll) {
    if (ownsWholeGroup(owner, tile.group)) return "joy_02";  /* 라인 독점 소유자만 */
    if (toll < 40000) return "joy_01";                       /* 소·중액 통행료 수령만 */
    return null;                                              /* 큰 통행료 + 독점 아님 → 대사 없음 */
  }

  async function resolveCity(p, idx, depth) {
    const tile = TILES[idx], st = G.tiles[idx];
    if (!st.owner) {
      if (p.money < tile.price) { pushLog(`💸 ${p.name}, ${tile.name} 구매 자금 부족 (${fmt(tile.price)})`); publish(); await sleep(350); return; }
      let action;
      if (p.isBot) { await sleep(480); action = { type: botBuyDecision(p, idx) ? "buy" : "skip" }; }
      else action = await waitFor(p.id, "buy", { tile: idx, price: tile.price });
      if (action.type === "buy" && p.money >= tile.price && !st.owner) {
        const groupsBefore = ownedGroups(p);
        p.money -= tile.price; st.owner = p.id; st.level = 0;
        pushLog(`🏕️ ${p.name}, ${tile.name} 토지 구매! (-${fmt(tile.price)})`);
        const newGroups = newlyOwnedGroups(p, groupsBefore);
        if (newGroups.length) {
          pushLog(`🏆 ${p.name}, ${newGroups.map((g) => GROUPS[g].label).join("·")} 라인 독점 완성!`);
          setFace(p, "joy2"); fx("buy");
          emitPop(p, "joy2", `🏆 ${GROUPS[newGroups[0]].label} 라인 독점 완성!`, { delta: "-" + fmt(tile.price), defer: true, voiceLine: "joy_02" });
        } else {
          setFace(p, "joy1"); fx("buy");
          emitPop(p, "joy1", `🏕️ ${tile.name} 토지 구매!`, { delta: "-" + fmt(tile.price), defer: true, voiceLine: "joy_01" });
        }
      } else { pushLog(`🙅 ${p.name}, ${tile.name} 구매를 넘겼습니다.`); }
      publish(); await sleep(300);
    } else if (st.owner === p.id) {
      if (st.level >= 3) { pushLog(`🏨 ${p.name}의 ${tile.name} 호텔 — 최고 등급!`); publish(); await sleep(300); return; }
      const cost = upgradeCost(p, tile, st.level);
      const blocked = p.noBuildTurns > 0;
      if (p.isBot) {
        await sleep(450);
        if (!blocked && p.money >= cost && botUpgradeDecision(p, idx, cost)) await doUpgrade(p, idx);
        else pushLog(`🏦 ${p.name}, ${tile.name} 저축 중…`);
        publish(); await sleep(250); return;
      }
      const action = await waitFor(p.id, "upgrade", { tile: idx, cost, blocked, level: st.level });
      if (action.type === "upgrade") {
        if (blocked) { pushLog(`🚧 ${p.name}, 건설 규제 중이라 짓지 못합니다.`); setFace(p, "anger"); fx("disappoint"); }
        else if (p.money < cost) { pushLog(`💸 ${p.name}, 건설 자금 부족 (${fmt(cost)})`); setFace(p, "despair1"); fx("disappoint"); }
        else await doUpgrade(p, idx);
      } else { pushLog(`🏦 ${p.name}, ${tile.name}${josaEun(tile.name)} 그대로 두고 저축합니다.`); }
      publish(); await sleep(300);
    } else {
      const owner = G.players[st.owner];
      if (!owner || owner.bankrupt) { publish(); return; }
      /* v9.8 — 🤝 우정 동맹: 서로 통행료 0원 */
      if (p.ally && p.ally.turns > 0 && p.ally.pid === owner.id) {
        pushLog(`🤝 우정 동맹! ${p.name}, ${owner.name}의 ${tile.name} 통행료 0원!`);
        setEmotion(p, "joy"); setEmotion(owner, "joy"); fx("coinGain");
        emitPop(p, "joy2", "🤝 우정 동맹 · 통행료 0원!", { defer: true });
        publish(); await sleep(320); return;
      }
      /* v11.2 — 일반 도착 시 강제 인수 OFF(통행료만 지불). 강제 인수는 찬스 카드「강제 인수권」·다니엘 필살기「적대적 인수」로만 가능 */
      const toll = calcToll(idx);
      if (toll <= 0) { pushLog(`🏕️ ${owner.name}의 ${tile.name} 토지 — 통행료 없음`); publish(); await sleep(300); return; }
      /* v10.3 — ✈️ 지후 필살기 '전세 비행': 이번 턴 통행료 면제 */
      if (p.ultTurnFree) {
        pushLog(`✈️ 전세 비행! ${p.name}, ${tile.name} 통행료 0G (이번 턴 면제)!`);
        setFace(p, "joy2"); fx("coinGain");
        emitPop(p, "joy2", "✈️ 전세 비행 · 통행료 면제!", { delta: "0G", defer: true });
        publish(); await sleep(320); return;
      }
      /* v9.8 — 🛡️ 통행료 면제권 (천사의 후원): 다음 통행료 1회 면제 */
      if (p.tollFree > 0) {
        p.tollFree -= 1;
        pushLog(`🛡️ ${p.name}, 통행료 면제권 사용! ${tile.name} 통행료 0G (남은 면제 ${p.tollFree}회)`);
        setFace(p, "joy1"); fx("coinGain");
        emitPop(p, "joy1", "🛡️ 통행료 면제!", { delta: "0G", defer: true });
        publish(); await sleep(320); return;
      }
      pushLog(`💸 ${p.name}, ${owner.name}의 ${tile.name} 통행료 ${fmt(toll)} 지불!`);
      const ownerBefore = owner.money;
      const willBankrupt = toll > p.money;
      const pExpr = tollPayerExpr(p, toll, willBankrupt);
      const oExpr = tollOwnerExpr(toll, st.level);
      setFace(p, pExpr); setFace(owner, oExpr); fx("coinLoss");
      await charge(p, toll, owner, "통행료");
      const ownerGain = Math.max(0, owner.money - ownerBefore);
      if (ownerGain > 0) pushLog(`💰 ${owner.name}, 통행료 ${fmt(ownerGain)} 수령!`);
      const pLine = tollPayerVoiceLine(p, toll, willBankrupt);
      const ownerLine = tollOwnerVoiceLine(owner, tile, toll);
      const pEmo = pLine ? pLine.split("_")[0] : EXPR_TO_VOICE[pExpr];
      const oEmo = ownerLine ? ownerLine.split("_")[0] : EXPR_TO_VOICE[oExpr];
      publish();
      /* 희·노 분할 리액션 오버레이 — 천천히, 다음 턴을 멈추고 */
      await showReaction({
        kind: "toll", accent: "toll",
        title: `💸 ${tile.name} 통행료!`,
        sub: `${p.name} → ${owner.name}`,
        left: { pid: p.id, name: p.name, charId: p.charId, isBot: !!p.isBot, expr: pExpr, label: EXPR_LABEL[pExpr], delta: "-" + fmt(toll), caption: `${tile.name}${st.level > 0 ? " " + LEVEL_NAMES[st.level] : ""} · ${owner.name}의 도시`, voiceEmotion: pEmo, voiceLine: pLine, voiceSkip: !pLine },
        right: { pid: owner.id, name: owner.name, charId: owner.charId, isBot: !!owner.isBot, expr: oExpr, label: EXPR_LABEL[oExpr], delta: "+" + fmt(ownerGain || toll), caption: `${tile.name} 통행료 수령`, voiceEmotion: oEmo, voiceLine: ownerLine, voiceSkip: !ownerLine },
      }, TOLL_HOLD_MS);
      if (p.bankrupt) await maybeBankruptReaction(p);
      publish(); await sleep(260);
    }
  }

  async function doUpgrade(p, idx, free, opts) {
    const tile = TILES[idx], st = G.tiles[idx];
    if (!st || st.owner !== p.id || st.level >= 3) return;
    const cost = free ? 0 : upgradeCost(p, tile, st.level);
    if (!free && p.money < cost) return;
    if (!free) { p.money -= cost; if (p.buildDiscount50) p.buildDiscount50 = false; }
    st.level += 1;
    const lv = st.level;
    pushLog(`${LEVEL_ICON[lv]} ${p.name}, ${tile.name}에 ${LEVEL_NAMES[lv]} 완성! ${free ? "(무료 건설)" : "(-" + fmt(cost) + ")"}`);
    setFace(p, lv >= 3 ? "joy3" : "joy2");
    fx("build", { level: lv });
    publish();
    if (!(opts && opts.silent)) {
      /* v7.5 — LV1·LV2·LV3 모두 빛기둥+날개+‘레벨 업!’ 축하 + 성별 맞춤 한국어 음성 */
      await showLevelUp(p, idx, lv - 1, lv, free ? 0 : cost);
      publish(); await sleep(120);
    }
  }

  /* v9.8 — 파산 직전 급한 구제: 담보 대출 가능한 내 도시가 있으면 긴급 담보 대출 팝업 (사람) / 자동 대출 (봇) */
  async function emergencyLoanRescue(p, amount, reason) {
    if (!G || !p || p.bankrupt || p.money >= amount) return;
    let guard = 0;
    while (G && G.phase === "playing" && !p.bankrupt && p.money < amount && guard++ < 6) {
      const list = CITY_IDS.filter((i) => { const t = G.tiles[i]; return t.owner === p.id && !t.collateral && loanOfferOf(i) > 0; });
      if (!list.length) break;
      list.sort((a, b) => loanOfferOf(b) - loanOfferOf(a));
      let chosen = null;
      if (p.isBot) { chosen = list[0]; }
      else {
        const a = await waitFor(p.id, "emergencyLoan", {
          need: Math.max(0, amount - p.money), total: amount, reason: reason || "빚",
          list: list.map((i) => ({ tile: i, name: TILES[i].name, amount: loanOfferOf(i), repay: Math.round((loanOfferOf(i) * (1 + LOAN_INTEREST)) / 100) * 100 })),
        });
        if (!a) break;
        if (a.type === "loanPick" && list.includes(Number(a.tile))) chosen = Number(a.tile);
        else break;
      }
      if (chosen == null) break;
      const needBefore = amount - p.money;
      const offerBefore = loanOfferOf(chosen);
      if (!takeLoan(p, chosen)) break;
      pushLog(`🏦 긴급 담보 대출! ${p.name}, ${fmt(Math.min(needBefore, offerBefore))} 부족분을 메웠습니다.`);
      publish();
      await sleep(p.isBot ? 140 : 240);
    }
  }
  async function charge(p, amount, creditor, reason) {
    if (amount <= 0 || p.bankrupt) return true;
    if (p.money < amount) { await emergencyLoanRescue(p, amount, reason); if (!G || G.phase !== "playing" || p.bankrupt) return false; }
    if (p.money >= amount) {
      p.money -= amount;
      if (creditor) creditor.money += amount;
      return true;
    }
    const rest = Math.max(0, p.money);
    p.money = 0;
    if (creditor) creditor.money += rest;
    bankrupt(p, creditor, reason);
    return false;
  }
  function bankrupt(p, creditor, reason) {
    if (p.bankrupt) return;
    p.bankrupt = true; p.restTurns = 0;
    p.justBankrupt = { reason: reason || "빚", creditorId: (creditor && creditor.id) || null, at: Date.now() };
    setFace(p, "despair3");
    let moved = 0;
    for (const i of CITY_IDS) {
      if (G.tiles[i].owner !== p.id) continue;
      G.tiles[i].collateral = null;   /* v9.8 — 파산 시 담보 대출 정리 */
      if (creditor && !creditor.bankrupt) { G.tiles[i].owner = creditor.id; moved++; }
      else { G.tiles[i].owner = null; G.tiles[i].level = 0; G.tiles[i].tollMult = 1; G.tiles[i].festivalTurns = 0; G.tiles[i].festivalMult = 1; }
    }
    pushLog(`💀 ${p.name}, ${reason || "빚"}${josaEul(reason || "빚")} 갚지 못해 파산!${moved ? ` 도시 ${moved}곳은 ${creditor.name}에게 넘어갑니다.` : ""}`);
    fx("disappoint");
  }

  async function endTurn() {
    if (!G || G.phase !== "playing") return;
    const act = activePlayers();
    if (act.length <= 1) { finishGame(act[0] ? act[0].id : null); return; }
    const pNow = cur();
    if (pNow && pNow.noBuildTurns > 0 && !pNow.bankrupt) pNow.noBuildTurns -= 1;
    if (pNow && pNow.ultTurnFree) pNow.ultTurnFree = false;   /* v10.3 — 전세 비행 통행료 면제는 이번 턴까지 */
    let next = G.turnIdx, wrapped = false;
    for (let k = 0; k < G.order.length; k++) {
      next++;
      if (next >= G.order.length) { next = 0; wrapped = true; }
      if (!G.players[G.order[next]].bankrupt) break;
    }
    if (wrapped) {
      G.round += 1;
      if (G.global.tollTurns > 0) { G.global.tollTurns -= 1; if (G.global.tollTurns === 0) { G.global.tollMult = 1; G.global.label = ""; pushLog("📊 통행료 변동 효과가 끝났습니다."); } }
      for (const i of CITY_IDS) { const t = G.tiles[i]; if (t.festivalTurns > 0) { t.festivalTurns -= 1; if (t.festivalTurns === 0) t.festivalMult = 1; } }
      /* v9.8 — 우정 동맹 턴 감소 · 담보 대출 기한 감소/은행 압류 */
      advanceAlliancesAndLoans();
      /* v9.8 — 🎪 피버 라운드 진입/종료 알림 */
      if (FEVER_ROUNDS.includes(G.round)) pushLog(`🎪 피버 라운드! ${G.round}라운드 내내 전 세계 모든 도시 통행료 ×2배!`);
      else if (FEVER_ROUNDS.includes(G.round - 1)) pushLog("🎪 피버 라운드가 끝났습니다.");
      if (G.settings.length !== "endless" && G.round > G.maxRounds) { finishGame(null); return; }
    }
    G.turnIdx = next;
    G.pending = null;
    G.turnState = "waiting";
    publish();
    await sleep(140);
    if (G && G.phase === "playing") runTurnStart();
  }

  function finishGame(forcedWinner) {
    if (!G || G.phase === "over") return;
    clearTimeout(pendingTimer); pendingResolver = null; G.pending = null;
    const all = G.order.map((id) => G.players[id]);
    const rank = all.map((p) => ({
      pid: p.id, name: p.name, charId: p.charId, isBot: p.isBot, bankrupt: p.bankrupt,
      money: Math.round(p.money), worth: netWorth(p), cities: CITY_IDS.filter((i) => G.tiles[i].owner === p.id).length
    }));
    rank.sort((a, b) => (a.bankrupt - b.bankrupt) || (b.worth - a.worth));
    G.ranking = rank;
    G.winnerId = forcedWinner || (rank[0] && !rank[0].bankrupt ? rank[0].pid : null);
    G.phase = "over"; G.turnState = "ended";
    const w = G.winnerId && G.players[G.winnerId];
    if (w) setFace(w, "joy3");
    pushLog(w ? `🏆 최종 우승: ${w.name}! 축하합니다!` : "🏁 게임 종료!");
    fx("win");
    publish();
  }

  /* ============================================================
     ⚡ v10.3 — 3바퀴 필살기: 수동 발동 컷인 + 6인 전용 효과
       · canUseUlt(p): 본인 차례·awaitRoll·대기 없음·게이지 MAX! 일 때만
       · runUlt(p): G.ult 공유(전원 컷인·셰이크·진동·보이스·SFX) → 3.0초 → 실제 효과 → awaitRoll 복귀
  ============================================================ */
  let ultResolver = null, ultTimer = null, ultStartedAt = 0;
  function canUseUlt(p) {
    if (!G || !p || p.bankrupt || G.phase !== "playing") return false;
    const c = cur();
    if (!c || c.id !== p.id) return false;
    if (G.turnState !== "awaitRoll" || G.pending || G.ult || G.reaction || G.levelup || G.card) return false;
    return (p.ultCharge || 0) >= ULT_COST;
  }
  function ultVibrate() {
    /* 📳 진동 모드: 안드로이드·지원 기기에서만 작동, 아이폰·미지원 환경은 조용히 무시(에러 0) */
    try {
      ultVibrateLog.push({ at: Date.now(), supported: typeof navigator !== "undefined" && typeof navigator.vibrate === "function" });
      if (ultVibrateLog.length > 40) ultVibrateLog.shift();
      if (typeof navigator !== "undefined" && navigator.vibrate) navigator.vibrate([90, 35, 160, 40, 220, 50, 120]);
    } catch (_) {}
  }
  async function runUlt(p) {
    if (!G || !p || G.ult) return false;
    const cid = CHARS[p.charId] ? p.charId : "jihu";
    const def = ultDefOf(cid);
    p.ultCharge = 0;   /* 발동 즉시 0/3 리셋 */
    const reduced = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const hold = window.__ttFast ? 140 : (reduced ? 1200 : ULT_HOLD_MS);
    const seq = (G.ultSeq = (G.ultSeq || 0) + 1);
    const prevState = G.turnState;
    G.turnState = "ult";
    G.ult = { seq: seq, pid: p.id, name: p.name, charId: cid, isBot: !!p.isBot, emoji: def.emoji, skill: def.name, title: def.title, desc: def.desc, holdMs: hold, at: Date.now() };
    fx("ult");
    pushLog(`⚡ ${p.name}의 필살기 — ${def.emoji} ${def.title}`);
    publish();
    ultStartedAt = Date.now();
    await new Promise((resolve) => {
      ultResolver = resolve;
      clearTimeout(ultTimer);
      ultTimer = setTimeout(() => { if (ultResolver === resolve) { ultResolver = null; resolve(); } }, hold);
    });
    if (G && G.ult && G.ult.seq === seq) { G.ult = null; publish(); }
    await sleep(120);
    if (!G || G.phase !== "playing" || p.bankrupt) return false;
    await applyUlt(p, cid);
    if (G && G.phase === "playing") {
      G.turnState = (cur() && cur().id === p.id && prevState === "awaitRoll") ? "awaitRoll" : (prevState === "ult" ? "awaitRoll" : prevState);
      publish();
    }
    return true;
  }
  async function applyUlt(p, cid) {
    if (!G || !p) return;
    if (cid === "jihu") {
      /* ✈️ 전세 비행: 원하는 칸 즉시 이동 + 이번 턴 통행료 면제 */
      const idx = await pickCity(p, { purpose: "ult-flight", title: "전세 비행!", desc: "날아갈 칸을 고르세요! 즉시 이동하고 이번 턴 통행료는 무료!", filter: "anyTile" });
      if (idx != null) {
        p.ultTurnFree = true;
        pushLog(`✈️ 전세 비행! ${p.name}, ${TILES[idx].name}(으)로 즉시 이동! (이번 턴 통행료 면제)`);
        setEmotion(p, "joy");
        fx("travel");
        await flyTo(p, idx, 0, { reason: "ult" });   /* v10.9 — 지후 전세 비행도 비행기 컷인 */
      } else pushLog("✈️ 전세 비행! 목적지를 고르지 않아 이동하지 않았습니다.");
    } else if (cid === "hana") {
      /* 🛍️ 황금 쇼핑: 보유 땅 1곳 무료 +1단계 증축(없으면 건너뜀) + 30,000G */
      const ownUp = CITY_IDS.filter((i) => G.tiles[i].owner === p.id && G.tiles[i].level < 3);
      let done = "";
      if (ownUp.length) {
        const idx = await pickCity(p, { purpose: "freeBuild", title: "황금 쇼핑!", desc: "무료로 +1단계 증축할 내 도시를 고르세요!", filter: "ownUpgradable" });
        if (idx != null) { await doUpgrade(p, idx, true); done = `${TILES[idx].name} LV${G.tiles[idx].level} 무료 증축! `; }
      }
      give(p, 30000, "coinGain");
      pushLog(`🛍️ 황금 쇼핑! ${p.name}, ${done}+30,000G!`);
      emitPop(p, "joy3", "🛍️ 황금 쇼핑!", { delta: "+30,000G", defer: true });
      publish(); await sleep(280);
    } else if (cid === "daniel") {
      /* 💼 적대적 인수: 상대 소유 도시 1곳(보호막 없음)을 정가의 50%로 강제 인수 (없거나 돈 부족 시 +35,000G 대체) */
      const halfOf = (i) => Math.round((TILES[i].price * 0.5) / 100) * 100;
      const list = CITY_IDS.filter((i) => { const st = G.tiles[i]; const o = st.owner ? G.players[st.owner] : null; return !!o && o.id !== p.id && !o.bankrupt && !(o.shield > 0) && halfOf(i) <= p.money; });
      if (!list.length) {
        give(p, 35000, "coinGain");
        pushLog(`💼 적대적 인수! 인수할 상대 도시가 없어 ${p.name}, 대체 보너스 +35,000G!`);
        emitPop(p, "joy2", "💼 적대적 인수 · 대체 보너스!", { delta: "+35,000G", defer: true });
        publish(); await sleep(280); return;
      }
      const idx = await pickCity(p, { purpose: "takeover", title: "적대적 인수!", desc: "정가의 50%로 강제 인수할 상대 도시를 고르세요! (보호막 없는 도시만)", filter: "opponentNoShield", maxPay: halfOf });
      if (idx == null) { pushLog(`💼 ${p.name}, 인수 대상이 없어 필살기가 끝났습니다.`); publish(); await sleep(200); return; }
      const tile = TILES[idx], st = G.tiles[idx];
      const owner = G.players[st.owner];
      const cost = halfOf(idx);
      if (!owner || owner.id === p.id || owner.bankrupt || owner.shield > 0 || p.money < cost) { pushLog(`💼 ${tile.name} 인수 불가 — 대상 도시가 바뀌었습니다.`); publish(); await sleep(200); return; }
      const before = ownedGroups(p);
      p.money -= cost; owner.money += cost;
      st.owner = p.id; st.collateral = null; st.festivalTurns = 0; st.festivalMult = 1;
      pushLog(`💼 적대적 인수! ${p.name}, ${owner.name}의 ${tile.name}${josaEul(tile.name)} 정가의 50% ${fmt(cost)}에 강제 인수!`);
      setEmotion(p, "joy"); setEmotion(owner, "panic");
      fx("buy");
      const ng = newlyOwnedGroups(p, before);
      if (ng.length) {
        pushLog(`🏆 ${p.name}, ${ng.map((g) => GROUPS[g].label).join("·")} 라인 독점 완성!`);
        setFace(p, "joy2"); emitPop(p, "joy2", `🏆 ${GROUPS[ng[0]].label} 라인 독점 완성!`, { delta: "-" + fmt(cost), defer: true, voiceLine: "joy_02" });
      } else emitPop(p, "joy1", `💼 ${tile.name} 적대적 인수!`, { delta: "-" + fmt(cost), defer: true, voiceLine: "joy_01" });
      publish(); await sleep(320);
    } else if (cid === "luna") {
      /* 🌟 콘서트 앙코르: 다른 모든 플레이어에게서 15,000G씩 흡수 (보유금 한도 내) */
      let total = 0;
      G.order.forEach((id) => {
        const o = G.players[id];
        if (!o || o.id === p.id || o.bankrupt) return;
        const take = Math.min(15000, Math.max(0, Math.floor(o.money)));
        if (take > 0) { o.money -= take; total += take; setEmotion(o, "sad"); }
      });
      p.money += total;
      if (total > 0) {
        pushLog(`🌟 콘서트 앙코르! ${p.name}, 모든 상대에게서 총 ${fmt(total)} 흡수!`);
        setEmotion(p, "joy"); fx("coinGain");
        emitPop(p, "joy3", "🌟 콘서트 앙코르!", { delta: "+" + fmt(total), defer: true });
      } else pushLog("🌟 콘서트 앙코르! 하지만 흡수할 돈이 없었습니다.");
      publish(); await sleep(320);
    } else if (cid === "ren") {
      /* 🧭 보물 지도: 원하는 주사위 눈(2~12) 지정 + 황금 보호막 1턴 */
      p.shield = (p.shield || 0) + 1;
      p.dicePick = (p.dicePick || 0) + 1;
      pushLog(`🧭 보물 지도! ${p.name}, 보물 상자를 열었습니다!`);
      pushLog(`🛡️ ${p.name}, 원하는 주사위 눈 지정권 + 황금 보호막 1회 획득!`, p.id);
      setEmotion(p, "joy"); fx("shield");
      emitPop(p, "joy2", "🧭 보물 지도!", { defer: true });
      publish(); await sleep(320);
    } else if (cid === "haru") {
      /* 🐾 냥펀치: 현재 1등(본인이 1등이면 2등) 보유금 20%를 뺏어 옴 */
      const rk = computeRanking();
      const alive = G.order.filter((id) => G.players[id] && !G.players[id].bankrupt);
      let victim = null;
      if (rk[p.id] && rk[p.id].rank === 0) {
        const secondId = alive.find((id) => rk[id] && rk[id].rank === 1);
        victim = secondId ? G.players[secondId] : null;
      } else {
        const topId = alive.find((id) => rk[id] && rk[id].rank === 0);
        victim = topId ? G.players[topId] : null;
      }
      const amt = victim ? Math.floor(Math.max(0, victim.money) * 0.20) : 0;
      if (victim && victim.id !== p.id && amt > 0) {
        victim.money -= amt; p.money += amt;
        pushLog(`🐾 냥펀치! ${p.name}, ${victim.name}의 보유금 20% (${fmt(amt)}) 강탈!`);
        setEmotion(p, "joy"); setEmotion(victim, "anger");
        fx("steal");
        emitPop(p, "joy3", "🐾 냥펀치!", { delta: "+" + fmt(amt), defer: true });
      } else pushLog("🐾 냥펀치! 하지만 뺏을 돈이 없었습니다.");
      publish(); await sleep(320);
    }
  }

  /* ----- v9.8 공격·역전·도움 카드 실행부 ----- */
  /* 🚀 미사일 폭파: 포물선 비행 (G.missile 로 전 플레이어 동기화) → 폭발 → 빈 땅(LV0 미보유) 초기화 */
  async function fireMissile(p, idx) {
    if (!G || !p || !TILES[idx] || TILES[idx].type !== "city") return false;
    const tile = TILES[idx], st = G.tiles[idx];
    const victim = st.owner ? G.players[st.owner] : null;
    const from = p.pos;
    const dur = window.__ttFast ? 180 : 1100;
    const boomHold = window.__ttFast ? 90 : 950;
    const seq = (G.missileSeq = (G.missileSeq || 0) + 1);
    G.missile = { seq: seq, pid: p.id, from: from, to: idx, dur: dur, at: Date.now(), boom: false, boomAt: 0, owner: st.owner || null };
    pushLog(`🚀 ${p.name}, ${victim ? victim.name + "의 " : ""}${tile.name}에 미사일을 발사했다!!`);
    setEmotion(p, "joy");
    fx("missile");
    publish();
    await sleep(dur);
    if (!G || G.phase !== "playing") return false;
    fx("explosion");
    /* v12.2 — 🛡️ 배리어 우선 자동 요격: 대상 도시 주인에게 patriot > 0 이면 보호막보다 먼저 요격 (patriot 1 소모 · 피해 0)
       v12.2 — 요격 순간 황금 돔 배리어 시네마틱 컷인 → 끝나거나 스킵한 뒤에 요격 폭발 연출·결과 처리 */
    if (victim && !victim.bankrupt && (victim.patriot || 0) > 0) {
      victim.patriot -= 1;
      if (G.missile && G.missile.seq === seq) G.missile = Object.assign({}, G.missile, { intercepted: true, fullIntercept: true, protectedTiles: [idx], interceptor: victim.id });
      await barrierCutinRun({ pid: victim.id, name: victim.name, ids: [victim.id], atk: p.name, atkId: p.id, kind: "missile", city: tile.name, tiles: [idx] });
      if (!G || G.phase !== "playing") return false;
      if (G.missile && G.missile.seq === seq) G.missile = Object.assign({}, G.missile, { boom: true, boomAt: Date.now() });
      pushLog(`🛡️ 배리어 방어 성공! ${victim.name}의 ${tile.name}이(가) ${p.name}의 미사일을 황금 돔 배리어로 완벽히 막아냈습니다!`);
      setEmotion(victim, "joy"); setEmotion(p, "anger");
      emitPop(victim, "joy2", "🛡️ 배리어 방어 성공!", { defer: true });
      publish();
      await sleep(boomHold + 200);
      if (G && G.missile && G.missile.seq === seq) { G.missile = null; publish(); }
      await sleep(120);
      return true;
    }
    /* v12.5 — 🔧 건물 수리 복구권 자동 발동(배리어 → 보호막 다음 순위): 미사일로 날아갈 도시를 그대로 복구 · 복구권 1회 소모 */
    if (victim && !victim.bankrupt && (victim.repair || 0) > 0) {
      victim.repair -= 1;
      if (G.missile && G.missile.seq === seq) G.missile = Object.assign({}, G.missile, { boom: true, boomAt: Date.now() });
      G.repairFx = { seq: (G.repairFxSeq = (G.repairFxSeq || 0) + 1), tile: idx, pid: victim.id, at: Date.now() };
      pushLog(`🔧 건물 수리! ${victim.name}의 ${tile.name} 자동 복구 — ${p.name}의 미사일 피해를 복구권으로 막았습니다! (남은 복구권 ×${victim.repair})`);
      setEmotion(victim, "joy"); setEmotion(p, "anger");
      emitPop(victim, "joy2", "🔧 건물 수리 복구 성공!", { defer: true });
      publish();
      await sleep(boomHold + 200);
      if (G && G.missile && G.missile.seq === seq) { G.missile = null; publish(); }
      await sleep(120);
      return true;
    }
    if (G.missile && G.missile.seq === seq) G.missile = Object.assign({}, G.missile, { boom: true, boomAt: Date.now() });
    if (victim) setEmotion(victim, "panic");
    /* 빈 땅(LV0 미보유)으로 초기화 — 담보·축제·배수 모두 해제 */
    st.owner = null; st.level = 0; st.tollMult = 1; st.festivalMult = 1; st.festivalTurns = 0; st.collateral = null;
    pushLog(`💥 ${tile.name} 폭파 완료! 미보유 빈 땅(LV0)이 되었습니다.`);
    emitPop(p, "joy3", `🚀 ${tile.name} 폭파 성공!`, { defer: true });
    publish();
    await sleep(boomHold);
    if (G && G.missile && G.missile.seq === seq) { G.missile = null; publish(); }
    await sleep(120);
    return true;
  }

  /* ☄️ 메테오 (v11.2): 하늘에서 거대 유성이 떨어져 선택한 상대 도시 1곳 + 양옆 인접 도시(최대 3칸)를 초토화 — LV3 호텔도 한 방에 빈 땅(LV0 미보유 · 담보 해제) 초기화
     · 🛡️ 황금 보호막 소유 도시는 방어하고 보호막 1회 소모 (대지진과 동일 규칙) · 지진급 셰이크 + 거대 폭발 구름/섬광 */
  async function fireNuke(p, idx) {
    if (!G || !p || !TILES[idx] || TILES[idx].type !== "city") return false;
    const N = TILES.length;
    const blast = [idx - 1, idx, idx + 1].map((i) => (i + N) % N).filter((i) => TILES[i].type === "city");
    const from = p.pos;
    const dur = window.__ttFast ? 180 : 1250;
    const boomHold = window.__ttFast ? 90 : 1900;
    /* v11.2 — ☄️ 메테오! 시네마틱 컷인(오디오 포함)을 먼저 재생 → 끝나거나 탭/건너뛰기 스킵하면 아래 미사일 연출·초토화 진행 */
    if (!window.__ttFast && !window.__ttSkipMeteorCutin) {
      const cs = (G.meteorCutinSeq = (G.meteorCutinSeq || 0) + 1);
      G.meteorCutin = { seq: cs, pid: p.id, name: p.name, to: idx, city: TILES[idx].name, blast: blast.slice(), at: Date.now() };
      publish();
      if (meteorCutinOpen) await new Promise((res) => meteorCutinWaiters.push(res));
      if (G && G.meteorCutin && G.meteorCutin.seq === cs) { G.meteorCutin = null; publish(); }
      if (!G || G.phase !== "playing") return false;
    }
    const seq = (G.missileSeq = (G.missileSeq || 0) + 1);
    G.missile = { seq: seq, pid: p.id, from: from, to: idx, dur: dur, at: Date.now(), boom: false, boomAt: 0, owner: G.tiles[idx].owner || null, nuclear: true, blast: blast.slice() };
    pushLog(`☄️ ${p.name}, ${TILES[idx].name}에 거대한 메테오가 떨어진다!!`);
    setEmotion(p, "joy");
    fx("missile");
    publish();
    await sleep(dur);
    if (!G || G.phase !== "playing") return false;
    fx("explosion");
    vibrateNuke();
    /* v11.2 — 🛡️ 배리어 우선 자동 요격: 폭발 범위 안 도시를 가진 플레이어 중 patriot > 0 이면 그 플레이어의 도시 전부 보호 (patriot 1 소모 · 보호막 소모 없음) */
    const interceptors = {};
    for (const i of blast) {
      const st0 = G.tiles[i]; if (!st0 || !st0.owner) continue;
      const o0 = G.players[st0.owner]; if (!o0 || o0.bankrupt || interceptors[o0.id]) continue;
      if ((o0.patriot || 0) > 0) { interceptors[o0.id] = true; o0.patriot -= 1; }
    }
    const protectedTiles = blast.filter((i) => G.tiles[i] && G.tiles[i].owner && interceptors[G.tiles[i].owner]);
    const ownedInBlast = blast.filter((i) => G.tiles[i] && G.tiles[i].owner && G.players[G.tiles[i].owner] && !G.players[G.tiles[i].owner].bankrupt);
    const fullIntercept = protectedTiles.length > 0 && protectedTiles.length === ownedInBlast.length;
    if (protectedTiles.length) {
      if (G.missile && G.missile.seq === seq) G.missile = Object.assign({}, G.missile, { intercepted: true, fullIntercept: fullIntercept, protectedTiles: protectedTiles.slice(), interceptors: Object.keys(interceptors) });
      /* v12.2 — 🛡️ 배리어! 컷인: 메테오가 떨어진 직후(메테오 컷인 뒤) 요격 플레이어 기준으로 황금 돔 방어 컷인 → 끝나거나 스킵한 뒤에 결과 처리 */
      const intIds = Object.keys(interceptors);
      const firstInt = G.players[intIds[0]];
      await barrierCutinRun({ pid: intIds[0] || null, name: firstInt ? firstInt.name : "", ids: intIds.slice(), atk: p.name, atkId: p.id, kind: "meteor", city: TILES[idx].name, tiles: protectedTiles.slice() });
      if (!G || G.phase !== "playing") return false;
      intIds.forEach((oid) => {
        const o = G.players[oid]; if (!o) return;
        pushLog(`🛡️ 배리어 방어 성공! ${o.name}의 도시가 ${p.name}의 메테오를 황금 돔 배리어로 완벽히 막아냈습니다!`);
        setEmotion(o, "joy"); emitPop(o, "joy2", "🛡️ 배리어 방어 성공!", { defer: true });
      });
      if (!fullIntercept) setEmotion(p, "shock");
    }
    if (G.missile && G.missile.seq === seq) G.missile = Object.assign({}, G.missile, { boom: true, boomAt: Date.now() });
    G.nukeFx = { seq: (G.nukeFxSeq = (G.nukeFxSeq || 0) + 1), tile: idx, blast: blast.slice(), at: Date.now() };
    publish();
    const destroyed = [], blocked = [], repaired = [];
    for (const i of blast) {
      const st = G.tiles[i]; if (!st || !st.owner) continue;
      const owner = G.players[st.owner]; if (!owner || owner.bankrupt) continue;
      if (interceptors[owner.id]) continue;   /* v11.2 — 배리어가 요격한 플레이어 도시는 전부 피해 0 */
      if (owner.shield > 0) {
        owner.shield -= 1; blocked.push(i);
        G.shieldFx = { seq: (G.shieldFxSeq = (G.shieldFxSeq || 0) + 1), tile: i, pid: owner.id, at: Date.now() };
        pushLog(`🛡️ ${owner.name}의 황금 보호막이 ${TILES[i].name}${josaEul(TILES[i].name)} 메테오 충돌에서 지켰습니다!`);
        setFace(owner, "joy2"); emitPop(owner, "joy2", "🛡️ 황금 보호막 방어!", { defer: true });
        continue;
      }
      /* v12.5 — 🔧 건물 수리 복구권 자동 발동(보호막 다음 순위): 초토화될 도시를 그대로 복구 · 복구권 1회 소모 */
      if ((owner.repair || 0) > 0) {
        owner.repair -= 1; repaired.push(i);
        G.repairFx = { seq: (G.repairFxSeq = (G.repairFxSeq || 0) + 1), tile: i, pid: owner.id, at: Date.now() };
        pushLog(`🔧 건물 수리! ${owner.name}의 ${TILES[i].name} 자동 복구 — ${p.name}의 메테오 초토화에서 복구권으로 지켜냈습니다! (남은 복구권 ×${owner.repair})`);
        setEmotion(owner, "joy"); emitPop(owner, "joy2", "🔧 건물 수리 복구 성공!", { defer: true });
        continue;
      }
      destroyed.push({ i: i, owner: owner.id, name: TILES[i].name, lv: st.level });
      st.owner = null; st.level = 0; st.tollMult = 1; st.festivalMult = 1; st.festivalTurns = 0; st.collateral = null;
      if (owner.id !== p.id) setEmotion(owner, "sad");
    }
    if (destroyed.length) pushLog(`☄️ 메테오 충돌 결과 — ${destroyed.map((d) => d.name).join("·")} 초토화! 빈 땅(LV0 미보유)이 되었습니다!`);
    else if (!blocked.length && !protectedTiles.length && !repaired.length) pushLog("☄️ 메테오! 하지만 초토화할 도시가 없었습니다.");
    if (destroyed.some((d) => d.owner === p.id)) setEmotion(p, "sad"); else if (destroyed.length || blocked.length || repaired.length) setEmotion(p, "joy");
    if (fullIntercept) emitPop(p, "anger", "☄️ 메테오 요격당함!", { defer: true });
    else emitPop(p, "joy3", `☄️ 메테오! ${destroyed.length ? destroyed.length + "칸 초토화 성공!" : (repaired.length ? "복구권으로 막힘!" : "전부 방어됨!")}`, { defer: true });
    publish();
    await sleep(boomHold);
    if (G && G.missile && G.missile.seq === seq) { G.missile = null; publish(); }
    await sleep(120);
    return true;
  }

  /* ⚡ 강제 인수: 현재 가치의 1.5배를 내고 내 땅으로 */
  async function forcedTakeover(p, idx, opts) {
    if (!G || !p) return false;
    const tile = TILES[idx], st = G.tiles[idx];
    if (!st.owner || st.owner === p.id) return false;
    const owner = G.players[st.owner];
    const cost = takeoverCost(idx);
    if (p.money < cost) { pushLog(`💸 ${p.name}, 강제 인수 자금 부족 (${fmt(cost)})`); return false; }
    const before = ownedGroups(p);
    p.money -= cost; if (owner) owner.money += cost;
    st.owner = p.id; st.collateral = null; st.festivalMult = 1; st.festivalTurns = 0;
    pushLog(`⚡ ${p.name}, ${owner ? owner.name + "의 " : ""}${tile.name}${josaEul(tile.name)} ${fmt(cost)}에 강제 인수!`);
    setEmotion(p, "joy"); if (owner) setEmotion(owner, "panic");
    fx("buy");
    const ng = newlyOwnedGroups(p, before);
    if (ng.length) {
      pushLog(`🏆 ${p.name}, ${ng.map((g) => GROUPS[g].label).join("·")} 라인 독점 완성!`);
      setFace(p, "joy2"); emitPop(p, "joy2", `🏆 ${GROUPS[ng[0]].label} 라인 독점 완성!`, { delta: "-" + fmt(cost), defer: true, voiceLine: "joy_02" });
    } else {
      emitPop(p, "joy1", `⚡ ${tile.name} 강제 인수!`, { delta: "-" + fmt(cost), defer: true, voiceLine: "joy_01" });
    }
    publish();
    await sleep(opts && opts.viaCard ? 420 : 300);
    return true;
  }

  /* 🌀 대지진: 상/하/좌/우 한 줄 모든 도시 건물 1단계↓ (LV0 유지 · 보호막 방어) + 화면 미세 셰이크 */
  async function doQuake(p) {
    const opts = QUAKE_LINES.map((l) => ({ id: l.id, label: `${l.icon} ${l.label} — ${l.ids.map((i) => TILES[i].name).join("·")}` }));
    const dir = await choose(p, { title: "🌀 대지진!", desc: "가로·세로 한 줄을 고르면 그 줄의 모든 건물이 1단계 내려갑니다 (LV0 유지 · 보호막 도시는 방어)", options: opts, kind: "quake" });
    const line = QUAKE_LINES.find((l) => l.id === dir) || QUAKE_LINES[0];
    await resolveQuake(p, line);
  }
  async function resolveQuake(p, line) {
    G.shake = { seq: (G.shakeSeq = (G.shakeSeq || 0) + 1), at: Date.now() };
    fx("quake");
    pushLog(`🌀 대지진!! ${line.label}의 모든 건물이 흔들립니다!`);
    publish();
    await sleep(window.__ttFast ? 50 : 420);
    if (!G || G.phase !== "playing") return;
    const down = [], blocked = [], repaired = [];
    for (const i of line.ids) {
      const st = G.tiles[i]; if (!st || !st.owner || st.level <= 0) continue;
      const owner = G.players[st.owner]; if (!owner || owner.bankrupt) continue;
      if (owner.shield > 0) {
        owner.shield -= 1; blocked.push(i);
        G.shieldFx = { seq: (G.shieldFxSeq = (G.shieldFxSeq || 0) + 1), tile: i, pid: owner.id, at: Date.now() };
        pushLog(`🛡️ ${owner.name}의 황금 보호막이 ${TILES[i].name}${josaEul(TILES[i].name)} 지켰습니다!`);
        setFace(owner, "joy2"); emitPop(owner, "joy2", "🛡️ 황금 보호막 방어!", { defer: true });
        continue;
      }
      /* v12.5 — 🔧 건물 수리 복구권 자동 발동(보호막 다음 순위): 내려갈 건물을 그대로 지켜냄 · 복구권 1회 소모 */
      if ((owner.repair || 0) > 0) {
        owner.repair -= 1; repaired.push(i);
        G.repairFx = { seq: (G.repairFxSeq = (G.repairFxSeq || 0) + 1), tile: i, pid: owner.id, at: Date.now() };
        pushLog(`🔧 건물 수리! ${owner.name}의 ${TILES[i].name} LV${st.level} 자동 복구 — 대지진에서 복구권으로 지켜냈습니다! (남은 복구권 ×${owner.repair})`);
        setEmotion(owner, "joy"); emitPop(owner, "joy2", "🔧 건물 수리 복구 성공!", { defer: true });
        continue;
      }
      const fromLv = st.level; st.level -= 1;
      down.push({ i: i, owner: owner.id, name: TILES[i].name, fromLv: fromLv, toLv: st.level });
      if (owner.id !== p.id) setEmotion(owner, "sad");
    }
    if (down.length) pushLog(`🌀 대지진 결과 — ${down.map((d) => `${d.name} LV${d.fromLv}→LV${d.toLv}`).join(", ")}`);
    else if (!blocked.length && !repaired.length) pushLog("🌀 대지진! 하지만 무너질 건물이 없었습니다.");
    if (down.some((d) => d.owner === p.id)) setEmotion(p, "sad"); else if (down.length || blocked.length || repaired.length) setEmotion(p, "joy");
    publish();
    await sleep(window.__ttFast ? 60 : 560);
  }

  /* 🎭 1등 소매치기: 1등 현금 15% → 내게 (본인이 1등이면 2등 현금 10% 또는 보너스 +20,000G) */
  async function doPickpocket(p) {
    if (!G || !p) return;
    const rk = computeRanking();
    const alive = G.order.filter((id) => G.players[id] && !G.players[id].bankrupt);
    const topId = alive.find((id) => rk[id] && rk[id].rank === 0);
    let victim = null, pct = 0.15, amt = 0, bonusOnly = false;
    if (topId === p.id) {
      const secondId = alive.find((id) => rk[id] && rk[id].rank === 1);
      const s = secondId ? G.players[secondId] : null;
      if (s && s.money > 0) { victim = s; pct = 0.10; amt = Math.floor(s.money * 0.10); }
      else bonusOnly = true;
    } else if (topId) {
      victim = G.players[topId]; pct = 0.15; amt = Math.floor(victim.money * 0.15);
    }
    if (bonusOnly) {
      give(p, 20000, "coinGain");
      pushLog(`🎭 ${p.name}, 이미 1등! 소매치기 대신 보너스 +${fmt(20000)}!`);
      setEmotion(p, "joy"); emitPop(p, "joy2", "🎭 1등 보너스!", { delta: "+20,000G", defer: true });
      publish(); await sleep(220); return;
    }
    if (!victim || amt <= 0) { pushLog("🎭 소매치기! 하지만 훔칠 현금이 없네요."); publish(); await sleep(220); return; }
    victim.money -= amt; p.money += amt;
    pushLog(`🎭 ${p.name}, 1등 ${victim.name}의 현금 ${Math.round(pct * 100)}% (${fmt(amt)})를 슬쩍 훔쳤습니다!`);
    setEmotion(p, "joy"); setEmotion(victim, "anger");
    fx("steal");
    emitPop(p, "joy3", "🎭 1등 소매치기 성공!", { delta: "+" + fmt(amt), defer: true });
    publish();
    await sleep(320);
  }

  /* ----- 도시 선택·선택지 ----- */
  async function pickCity(p, opts) {
    const f = opts.filter || "own";
    /* v10.3 — 지후 전세 비행(anyTile)은 도시 24곳 + 이벤트 9칸 = 출발 제외 33칸 전부 */
    const srcList = f === "anyTile" ? TILES.filter((t) => t.i !== 0).map((t) => t.i) : CITY_IDS;
    let list = srcList.filter((i) => {
      const t = G.tiles[i];
      if (f === "any") return true;
      if (f === "anyTile") return true;
      if (f === "own") return t.owner === p.id;
      if (f === "ownUpgradable") return t.owner === p.id && t.level < 3;
      if (f === "opponent") return !!t.owner && t.owner !== p.id;
      /* v9.8 — 공격 카드 대상: 보호막 없는 상대 도시 / LV0~LV2 강제 인수 */
      if (f === "opponentNoShield") { const o = t.owner ? G.players[t.owner] : null; return !!o && o.id !== p.id && !o.bankrupt && !(o.shield > 0); }
      if (f === "opponentTakeover") { const o = t.owner ? G.players[t.owner] : null; return !!o && o.id !== p.id && !o.bankrupt && !(o.shield > 0) && t.level <= 2; }
      return false;
    });
    if (opts.exclude) list = list.filter((i) => !opts.exclude.includes(i));
    if (opts.maxCost != null) list = list.filter((i) => takeoverCost(i) <= opts.maxCost);
    if (opts.maxPay != null) list = list.filter((i) => opts.maxPay(i) <= p.money);   /* v10.3 — 다니엘 적대적 인수(정가 50%) */
    if (!list.length) return null;
    if (p.isBot) { await sleep(420); return botPickCity(p, opts.purpose, list); }
    const a = await waitFor(p.id, "pickCity", { purpose: opts.purpose, title: opts.title, desc: opts.desc, list, timedSec: opts.timedSec || 0 });
    if (a && a.type === "pickCity") {
      const v = Number(a.tile);
      if (list.includes(v)) return v;
    }
    return null;
  }
  async function choose(p, opts) {
    if (p.isBot) { await sleep(380); return botChoose(p, opts); }
    const a = await waitFor(p.id, "choice", { title: opts.title, desc: opts.desc, options: opts.options, choiceKind: opts.kind || "", takeoverCost: opts.takeoverCost, toll: opts.toll });
    const ids = opts.options.map((o) => o.id);
    if (a && a.type === "choice" && ids.includes(a.option)) return a.option;
    return ids[ids.length - 1];
  }
  async function doExchange(p) {
    const own = CITY_IDS.filter((i) => G.tiles[i].owner === p.id);
    const opp = CITY_IDS.filter((i) => { const o = G.tiles[i].owner; return o && o !== p.id; });
    if (!own.length || !opp.length) { pushLog("🔄 교환할 도시가 없어 아쉽게 끝났습니다."); return; }
    const mine = await pickCity(p, { purpose: "exchange-own", title: "도시 교환!", desc: "내 도시 1곳을 고르세요", filter: "own" });
    if (mine == null) return;
    const theirs = await pickCity(p, { purpose: "exchange-opp", title: "도시 교환!", desc: "교환할 상대 도시 1곳을 고르세요", filter: "opponent" });
    if (theirs == null) return;
    const ownerId = G.tiles[theirs].owner;
    const beforeP = ownedGroups(p), beforeO = ownedGroups(G.players[ownerId]);
    G.tiles[theirs].owner = p.id; G.tiles[mine].owner = ownerId;
    G.tiles[theirs].collateral = null; G.tiles[mine].collateral = null;   /* v9.8 — 교환 시 담보 해제 */
    pushLog(`🔄 ${p.name}, ${TILES[mine].name} ↔ ${TILES[theirs].name} 교환 완료!`);
    setEmotion(p, "joy"); setEmotion(G.players[ownerId], "panic"); fx("travel");
    const newP = newlyOwnedGroups(p, beforeP), newO = newlyOwnedGroups(G.players[ownerId], beforeO);
    if (newP.length) {
      pushLog(`🏆 ${p.name}, ${newP.map((g) => GROUPS[g].label).join("·")} 라인 독점 완성!`);
      setFace(p, "joy2"); emitPop(p, "joy2", `🏆 ${GROUPS[newP[0]].label} 라인 독점 완성!`, { defer: true, voiceLine: "joy_02" });
    } else if (newO.length) {
      const oP = G.players[ownerId];
      pushLog(`🏆 ${oP.name}, ${newO.map((g) => GROUPS[g].label).join("·")} 라인 독점 완성!`);
      setFace(oP, "joy2"); emitPop(oP, "joy2", `🏆 ${GROUPS[newO[0]].label} 라인 독점 완성!`, { defer: true, voiceLine: "joy_02" });
    }
  }

  /* ----- 찬스 카드 ----- */
  function drawCard(pack) {
    if (!G) return null;
    G.decks = G.decks || { basic: [], extra: [] };
    if (!G.decks[pack] || !G.decks[pack].length) {
      G.decks[pack] = shuffle(pack === "basic" ? BASIC_DECK : EXTRA_DECK);
    }
    const id = G.decks[pack].pop();
    return CARD_BY_ID[id] || null;
  }
  /* v7.1 — 카드 결과 리액션(희·노 오버레이) */
  const CARD_REACT = {
    /* v7.2 — 상황·성별 정밀 매칭: 토지/독점/호텔/랜드마크 전용 joy 대사는 그 상황에서만! */
    b2:  { expr: "joy1", kind: "joy", title: "💰 보너스 지원금!", delta: "+50,000G", hold: 2000, voiceEmotion: "excited", voiceLine: "excited_01" },
    b9:  { expr: "joy2", kind: "joy", title: "🎁 행운의 선물!", delta: "+100,000G", hold: 2100, voiceEmotion: "excited", voiceLine: "excited_01" },
    e9:  { expr: "joy2", kind: "joy", title: "🏛️ 보조금 지원!", delta: "+150,000G", hold: 2100, voiceEmotion: "excited", voiceLine: "excited_01" },
    e1:  { expr: "joy3", kind: "joy", title: "🎰 로또 당첨!", delta: "+300,000G", hold: 2300, voiceEmotion: "excited", voiceLine: "excited_01" },
    e11: { expr: "joy3", kind: "joy", title: "🏆 뜻밖의 유산!", delta: "+500,000G", hold: 2300, voiceEmotion: "excited", voiceLine: "excited_01" },
    e2:  { expr: "joy3", kind: "joy", title: "📈 주식 대박!", delta: "도시 가치 2배!", hold: 2200, voiceEmotion: "excited", voiceLine: "excited_01", skipIf: "지원금" },
    e27: { expr: "joy3", kind: "joy", title: "🎉 축제 개최!", delta: "통행료 3배!", hold: 2200, voiceEmotion: "excited", voiceLine: "excited_01", skipIf: "아쉽게" },
    e8:  { expr: "despair2", kind: "sad", title: "💣 세금 폭탄!", delta: "-100,000G", hold: 2200, voiceEmotion: "sad", voiceLine: "sad_01" },
    e3:  { expr: "despair2", kind: "sad", title: "📉 주식 폭락!", delta: "가치 절반…", hold: 2200, voiceEmotion: "despair", voiceLine: "despair_01", skipIf: "피해를 면했" },
    e25: { expr: "despair2", kind: "sad", title: "🌩️ 폭풍 재해!", delta: "건물 철거…", hold: 2200, voiceEmotion: "sad", voiceByGender: { f: "sad_03", m: "sad_01" }, skipIf: "철거할 건물이 없" },
    e26: { expr: "despair2", kind: "sad", title: "🌋 지진 피해!", delta: "건물 1단계 하락…", hold: 2200, voiceEmotion: "sad", voiceByGender: { f: "sad_03", m: "sad_01" }, skipIf: "내려갈 건물이 없" },
    b8:  { expr: "despair1", kind: "sad", title: "🔒 이동 금지!", delta: "다음 턴 휴식", hold: 2000, voiceEmotion: "despair", voiceLine: "despair_03" },
    e17: { expr: "despair1", kind: "sad", title: "✈️ 비행기 연착…", delta: "1턴 휴식", hold: 2000, voiceEmotion: "despair", voiceLine: "despair_03" },
    e15: { expr: "despair1", kind: "sad", title: "🧳 여행 경비 발생", delta: "-50,000G", hold: 2000, voiceEmotion: "sad", voiceByGender: { f: "sad_01", m: "sad_02" } },
  };
  /* v11.2 — 비밀 버프(배리어·보호막·통행료면제·숫자지정·세금면제·건설할인) 카드: 다른 플레이어 화면에는 내용을 가린다 */
  const SECRET_CARD_IDS = ["h2", "h5", "a5", "b5", "e13"];
  async function revealCard(p, card) {
    G.card = { id: card.id, pack: card.pack, kind: card.kind, icon: card.icon, title: card.title, desc: card.desc, pid: p.id, seq: (G.cardSeq = (G.cardSeq || 0) + 1) };
    setFace(p, "shock");
    fx(card.fx || "chance");
    pushLog(`${card.icon} ${p.name}: ${card.title} — ${card.desc}`, SECRET_CARD_IDS.includes(card.id) ? p.id : null);
    publish();
    if (p.isBot) await sleep(1200);
    else { await waitFor(p.id, "cardAck", {}); }
    G.card = null;
    publish();
  }
  async function runCard(p, card, depth) {
    await revealCard(p, card);
    if (!G || G.phase !== "playing") return;
    await card.run(p, depth || 0);
    publish();
    const r = CARD_REACT[card.id];
    if (p.bankrupt) { await maybeBankruptReaction(p); return; }
    if (!r) return;
    const top = (G.log[0] && G.log[0].t) || "";
    if (r.skipIf && top.includes(r.skipIf)) return;
    setFace(p, r.expr);
    const rGender = Voice.genderOf(p.charId);
    const rLine = r.voiceByGender ? (r.voiceByGender[rGender] || null) : (r.voiceLine || null);
    const rEmo = r.voiceEmotion || (rLine ? rLine.split("_")[0] : EXPR_TO_VOICE[r.expr]);
    await showReaction({
      kind: r.kind, accent: r.kind, title: r.title, sub: `${p.name}${p.isBot ? " 🤖" : ""}`,
      single: { pid: p.id, name: p.name, charId: p.charId, isBot: !!p.isBot, expr: r.expr, label: EXPR_LABEL[r.expr], delta: r.delta, caption: card.title, voiceEmotion: rEmo, voiceLine: rLine, voiceSkip: !rLine }
    }, r.hold || REACT_HOLD_MS);
    publish();
  }
  async function drawChance(p, depth) {
    if (depth > 4) return;
    const card = drawCard("basic");
    if (!card) return;
    await runCard(p, card, depth + 1);
  }
  async function luckyBox(p) {
    pushLog(`🎁 ${p.name}, 행운상자 발견!`);
    publish(); await sleep(350);
    const ownUp = CITY_IDS.filter((i) => G.tiles[i].owner === p.id && G.tiles[i].level < 3);
    const roll = Math.random();
    let delta = "+100,000G";
    /* v9.8 — 행운상자 풀에 공격·도움 카드 10종 추가 (일정 확률로 뽑아 바로 실행 · v11.2 ☄️ a6 메테오 추가) */
    if (roll >= 0.80 && roll < 0.93) {
      const pool = ["a1", "a2", "a3", "a4", "a5", "a6", "h1", "h2", "h3", "h4"];
      const card = CARD_BY_ID[pool[rnd(pool.length)]];
      if (card) { pushLog(`🎁 행운상자에서 특별 카드 발견 — ${card.icon} ${card.title}`); await runCard(p, card, 1); return; }
    }
    if (roll < 0.30) { pushLog(`🎁 행운상자 대박! +150,000G!`); give(p, 150000, "jackpot"); delta = "+150,000G"; }
    else if (roll < 0.50) { pushLog(`🎁 행운상자 초대박! +200,000G!`); give(p, 200000, "jackpot"); delta = "+200,000G"; }
    else if (roll < 0.80) { pushLog(`🎁 행운상자! +100,000G!`); give(p, 100000, "jackpot"); }
    else if (ownUp.length) { const idx = ownUp[rnd(ownUp.length)]; pushLog(`🎁 행운상자: ${TILES[idx].name} 무료 업그레이드!`); await doUpgrade(p, idx, true, { silent: true }); fx("jackpot"); delta = `${TILES[idx].name} 무료 건설`; }
    else { pushLog(`🎁 행운상자! +100,000G!`); give(p, 100000, "jackpot"); }
    setFace(p, "joy3");
    publish();
    await showReaction({
      kind: "joy", accent: "joy", title: "🎁 행운상자 대박!", sub: `${p.name}${p.isBot ? " 🤖" : ""}`,
      single: { pid: p.id, name: p.name, charId: p.charId, isBot: !!p.isBot, expr: "joy3", label: "신남", delta: delta, caption: "행운상자를 열었어요!", voiceEmotion: "excited", voiceLine: "excited_01" }
    }, 2300);
    publish(); await sleep(300);
  }

  /* ----- 봇 인공지능 ----- */
  function diffKeep(kind) {
    const d = G.settings.difficulty;
    if (kind === "buy") return d === "easy" ? 1.7 : d === "hard" ? 1.08 : 1.32;
    if (kind === "upgrade") return d === "easy" ? 2.2 : d === "hard" ? 1.15 : 1.6;
    return 1.3;
  }
  function botBuyDecision(p, idx) {
    const tile = TILES[idx];
    const inv = charOf(p).stats.invest;
    const keep = Math.max(1.02, diffKeep("buy") - (inv - 2) * 0.06);
    return p.money >= tile.price * keep;
  }
  function botUpgradeDecision(p, idx, cost) {
    const keep = diffKeep("upgrade");
    return p.money >= cost * keep;
  }
  function botPickCity(p, purpose, list) {
    const tiers = (i) => cityValue(TILES[i].price, G.tiles[i].level) + (G.tiles[i].level * 20000);
    if (purpose === "exchange-own") { let best = list[0]; for (const i of list) if (tiers(i) < tiers(best)) best = i; return best; }
    if (purpose === "travel") { let best = list[0], bs = -1; for (const i of list) { const t = G.tiles[i]; const s = t.owner === p.id ? -50 : t.owner ? calcToll(i) : TILES[i].price * 0.6; if (s > bs) { bs = s; best = i; } } return best; }
    if (purpose === "ult-flight") { const cities = list.filter((i) => TILES[i].type === "city"); const pool = cities.length ? cities : list; let best = pool[0], bs = -1; for (const i of pool) { const t = G.tiles[i]; const tt = TILES[i]; const s = t.owner === p.id ? -50 : t.owner ? calcToll(i) : (tt.price || 0) * 0.6; if (s > bs) { bs = s; best = i; } } return best; }
    if (purpose === "freeBuild" || purpose === "festival") { let best = list[0]; for (const i of list) if (G.tiles[i].level > G.tiles[best].level || (G.tiles[i].level === G.tiles[best].level && TILES[i].price > TILES[best].price)) best = i; return best; }
    if (purpose === "exchange-opp") { let best = list[0]; for (const i of list) if (tiers(i) > tiers(best)) best = i; return best; }
    /* v9.8 — 미사일·강제 인수: 가장 비싸고 높은 상대 도시 (v11.2 ☄️ 메테오도 동일) */
    if (purpose === "missile" || purpose === "takeover" || purpose === "nuke") { let best = list[0]; for (const i of list) if (tiers(i) > tiers(best)) best = i; return best; }
    let best = list[0]; for (const i of list) if (G.tiles[i].level > G.tiles[best].level || (G.tiles[i].level === G.tiles[best].level && TILES[i].price > TILES[best].price)) best = i; return best;
  }
  function botChoose(p, opts) {
    const ids = opts.options.map((o) => o.id);
    const kind = opts.kind || "";
    /* v9.8 — 대지진: 상대 건물을 많이 무너뜨리고 내 건물 피해가 적은 줄 */
    if (kind === "quake") {
      let best = ids[0], bs = -Infinity;
      for (const id of ids) {
        const line = QUAKE_LINES.find((l) => l.id === id); if (!line) continue;
        let s = 0;
        line.ids.forEach((i) => { const st = G.tiles[i]; if (!st.owner || st.level <= 0) return; const o = G.players[st.owner]; if (!o || o.shield > 0) return; s += st.owner === p.id ? -st.level * 2 : st.level * 2 + 1; });
        if (s > bs) { bs = s; best = id; }
      }
      return best;
    }
    if (kind === "takeover") {
      const cost = Number(opts.takeoverCost) || 0;
      if (ids.includes("takeover") && ids.includes("pay")) return p.money >= cost * 1.35 ? "takeover" : "pay";
    }
    if (kind === "sponsor" || kind === "ally") {
      const rk = computeRanking();
      const others = G.order.map((id) => G.players[id]).filter((o) => o && o.id !== p.id && !o.bankrupt);
      if (others.length) {
        if (kind === "sponsor") others.sort((a, b) => ((rk[b.id] ? rk[b.id].rank : 0) - (rk[a.id] ? rk[a.id].rank : 0)));
        else others.sort((a, b) => ((rk[a.id] ? rk[a.id].rank : 99) - (rk[b.id] ? rk[b.id].rank : 99)));
        if (ids.includes(others[0].id)) return others[0].id;
      }
      return ids[0];
    }
    if (ids.includes("pay") && ids.includes("rest")) return p.money >= 150000 ? "pay" : "rest";
    return ids[0];
  }
  /* v9.8 — 🎯 봇의 주사위 숫자 지정: 착지 칸을 평가해 가장 이득인 합계 선택 */
  function botDicePick(p) {
    let best = 7, bs = -Infinity;
    for (let total = 2; total <= 12; total++) {
      const idx = (p.pos + total) % TILES.length;
      const t = TILES[idx], st = G.tiles[idx];
      let s = 0;
      if (t.type === "city") {
        if (st.owner === p.id) s = st.level < 3 ? 3 : 0;
        else if (st.owner) { const o = G.players[st.owner]; s = (o && o.shield > 0) ? 1 : 6 + st.level * 2; }
        else s = p.money >= t.price ? 5 : -2;
      } else if (t.type === "chance" || t.type === "lucky") s = 4;
      else if (t.type === "tax") s = -4;
      else if (t.type === "resort") s = 3;
      else if (t.type === "travel") s = 2;
      if (s > bs) { bs = s; best = total; }
    }
    const d1 = Math.min(6, best - 1);
    const d2 = best - d1;
    return { d1: d1, d2: d2 };
  }

  /* ============================================================
     🏠 로비 · 방 만들기/참가 · 실시간 연결
  ============================================================ */
  function genCode() {
    const abc = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let s = "";
    try { const a = new Uint8Array(4); (window.crypto || window.msCrypto).getRandomValues(a); for (let i = 0; i < 4; i++) s += abc[a[i] % abc.length]; }
    catch { for (let i = 0; i < 4; i++) s += abc[rnd(abc.length)]; }
    return s;
  }
  function inviteUrl() { return location.origin + "/?game=traveltown&room=" + (roomCode || "CODE"); }
  function mySeat() { return L && L.seats ? L.seats.find((s) => s.id === myId) : null; }
  function seatOfChar(charId) { return L && L.seats ? L.seats.find((s) => s.charId === charId) : null; }
  function usedChars(exceptId) { return new Set((L && L.seats || []).filter((s) => s.id !== exceptId).map((s) => s.charId).filter(Boolean)); }

  function saveNick() { try { localStorage.setItem("tt_nick", myNick); } catch {} }

  /* ============================================================
     🎭 v7.2 — 닉네임 3모드 (기본 닉네임 · 랜덤 자동 변경[무협/판타지/섞어] · 직접 입력)
  ============================================================ */
  let nickSyncTimer = null, nickRollTimer = null, nickRollBusy = false;
  function nickPanelHtml(scope, inputId) {
    return `<div class="tt-nick-panel" data-nick-scope="${scope}">
      <div class="tt-np-row">
        <label for="${inputId}">닉네임</label>
        <span class="tt-np-av" aria-hidden="true"><img src="${nickAvatarSrc(myChar || "jihu")}" alt="" draggable="false" data-char="${CHARS[myChar] ? myChar : "jihu"}"></span>
        <input type="text" id="${inputId}" class="tt-nick-input tt-np-input" maxlength="${NICK_MAX}" placeholder="닉네임" autocomplete="off" spellcheck="false">
        <button type="button" class="tt-np-btn roll" data-nick-action="roll"><span class="tt-np-dice">🎲</span> 랜덤 자동 변경</button>
      </div>
      <div class="tt-np-row2">
        <button type="button" class="tt-np-btn default" data-nick-action="default"><span class="tt-np-ico" aria-hidden="true">📄</span> 기본 닉네임</button>
        <span class="tt-np-pills" role="group" aria-label="랜덤 닉네임 스타일">
          <button type="button" class="tt-np-btn style" data-nick-style="wuxia"><span class="tt-np-ico" aria-hidden="true">⚔️</span> 무협</button>
          <button type="button" class="tt-np-btn style" data-nick-style="fantasy"><span class="tt-np-ico" aria-hidden="true">🧙</span> 판타지</button>
          <button type="button" class="tt-np-btn style" data-nick-style="mix"><span class="tt-np-ico" aria-hidden="true">🔀</span> 랜덤(섞어)</button>
        </span>
      </div>
    </div>`;
  }
  function rollNick() {
    let style = nickStyle;
    if (style === "mix" || !NICK_POOLS[style]) style = Math.random() < 0.5 ? "wuxia" : "fantasy";
    const pool = NICK_POOLS[style];
    let name = "";
    for (let i = 0; i < 24; i++) {
      name = (pool.pre[rnd(pool.pre.length)] + pool.suf[rnd(pool.suf.length)]).slice(0, NICK_MAX);
      if (name !== myNick) break;
    }
    return { name: name, style: style };
  }
  /* v11.9 — 닉네임 패널 왼쪽 동그란 아바타를 지금 선택한 캐릭터 이미지로 즉시 교체 (지후 고정 버그 수정) */
  function currentNickCharId() {
    const seat = mySeat();
    const cid = (seat && seat.charId) || myChar || "jihu";
    return CHARS[cid] ? cid : "jihu";
  }
  function syncNickAvatar(animate) {
    const cid = currentNickCharId();
    const src = nickAvatarSrc(cid);
    let abs = src;
    try { abs = new URL(src, location.href).href; } catch {}
    win.querySelectorAll(".tt-nick-panel .tt-np-av img").forEach((im) => {
      const changed = im.src !== abs;
      if (changed) {
        im.src = src; im.alt = "";
        im.dataset.char = cid;
        if (animate !== false) {
          const av = im.closest(".tt-np-av");
          if (av) { av.classList.remove("pop"); void av.offsetWidth; av.classList.add("pop"); }
        }
      } else if (im.dataset.char !== cid) {
        im.dataset.char = cid;
      }
    });
  }
  function syncNickUI(force) {
    ["ttNickInput", "ttNickLandingInput"].forEach((id) => {
      const el = $(id); if (el && (force || document.activeElement !== el)) el.value = myNick;
    });
    win.querySelectorAll(".tt-nick-panel").forEach((root) => {
      root.querySelectorAll("[data-nick-style]").forEach((b) => b.classList.toggle("on", b.dataset.nickStyle === nickStyle));
    });
    try { syncNickAvatar(true); } catch {}
  }
  function setNickStyle(style) {
    if (!["wuxia", "fantasy", "mix"].includes(style)) return;
    nickStyle = style;
    try { localStorage.setItem("tt_nick_style", nickStyle); } catch {}
    syncNickUI(true);
    showToast(`${NICK_STYLE_LABEL[nickStyle]} 스타일 선택!`);
  }
  function setMyNick(v, opts) {
    const o = opts || {};
    myNick = String(v == null ? "" : v).replace(/\s+/g, " ").trimStart().slice(0, NICK_MAX);
    const seat = mySeat();
    if (seat) seat.name = myNick || (seat.isHost ? "호스트" : "여행자");
    if ((mode === "host" || mode === "local") && L) L.hostName = myNick;
    saveNick();
    if (o.forceInput !== false) syncNickUI(!!o.forceInput);
    const lobbyPane = $("ttPaneLobby");
    if (lobbyPane && lobbyPane.classList.contains("active")) renderLobby();
  }
  function commitNick(silent) {
    if (nickSyncTimer) { clearTimeout(nickSyncTimer); nickSyncTimer = null; }
    saveNick();
    if (mode === "guest" && inRoom) { updateTrack(); sendHello(); }
    if ((mode === "host" || mode === "local") && L) {
      L.hostName = myNick;
      if (mode === "host" && !G) broadcastLobby();
      if (mode === "host") syncLobbyPresence();
    }
    const lobbyPane = $("ttPaneLobby");
    if (lobbyPane && lobbyPane.classList.contains("active")) renderLobby();
    if (!silent && !myNick) { /* 빈 이름은 표시할 때 호스트/여행자로 대체 */ }
  }
  function scheduleNickCommit() {
    if (nickSyncTimer) clearTimeout(nickSyncTimer);
    nickSyncTimer = setTimeout(() => { nickSyncTimer = null; commitNick(true); }, 260);
  }
  function stopNickRoll() {
    if (nickRollTimer) { clearInterval(nickRollTimer); nickRollTimer = null; }
    nickRollBusy = false;
    win.querySelectorAll(".tt-nick-panel.rolling").forEach((r) => r.classList.remove("rolling"));
    win.querySelectorAll(".tt-np-input.rolling").forEach((el) => el.classList.remove("rolling", "flash"));
    win.querySelectorAll(".tt-np-btn.roll").forEach((b) => { b.disabled = false; });
  }
  function rollNickWithAnimation(root, input, btn) {
    if (nickRollBusy) return;
    const result = rollNick();
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setMyNick(result.name, { forceInput: true }); commitNick();
      showToast(`🎲 ${result.name} (${NICK_STYLE_LABEL[result.style]})`); return;
    }
    nickRollBusy = true;
    root.classList.add("rolling"); btn.disabled = true;
    input.classList.add("rolling");
    let ticks = 0;
    const total = 10;
    nickRollTimer = setInterval(() => {
      ticks++;
      input.value = rollNick().name;
      input.classList.toggle("flash", ticks % 2 === 0);
      if (ticks >= total) {
        clearInterval(nickRollTimer); nickRollTimer = null;
        nickRollBusy = false;
        root.classList.remove("rolling"); btn.disabled = false;
        input.classList.remove("rolling", "flash");
        input.value = result.name;
        setMyNick(result.name, { forceInput: true });
        commitNick();
        showToast(`${NICK_STYLE_LABEL[result.style]} 닉네임: ${result.name}`);
      }
    }, 72);
  }
  function bindNickPanel(scope, inputId) {
    const root = win.querySelector(`.tt-nick-panel[data-nick-scope="${scope}"]`);
    const input = $(inputId);
    if (!root || !input) return;
    input.addEventListener("input", (e) => {
      if (nickRollBusy) return;
      setMyNick(e.target.value, { forceInput: false });
      scheduleNickCommit();
    });
    input.addEventListener("change", () => { if (!nickRollBusy) commitNick(); });
    root.addEventListener("click", (e) => {
      const st = e.target.closest("[data-nick-style]");
      if (st) { SFX.unlock(); setNickStyle(st.dataset.nickStyle); return; }
      const btn = e.target.closest("[data-nick-action]"); if (!btn) return;
      SFX.unlock();
      if (btn.dataset.nickAction === "default") {
        stopNickRoll();
        setMyNick(DEFAULT_NICK, { forceInput: true });
        commitNick();
        showToast(`기본 닉네임으로 돌아왔어요: ${DEFAULT_NICK}`);
      } else if (btn.dataset.nickAction === "roll") {
        rollNickWithAnimation(root, input, btn);
      }
    });
  }

  function leaveChannel() {
    clearTimeout(joinTimer); joinTimer = null; clearTimeout(hostFallbackTimer); hostFallbackTimer = null;
    if (ch) { try { ch.leave(); } catch {} ch = null; }
  }
  function teardownRoom() {
    leaveChannel();
    inRoom = false; L = null; G = null; roomCode = null; mode = "local"; lobbyReceived = false; lobbyError = "";
    connStatus = "offline"; pendingResolver = null; clearTimeout(pendingTimer);
    lastGameKey = ""; lastViewKey = ""; lastModalKey = "";
    /* v7.3 — 방을 떠나면 공개 대기실 목록에서도 즉시 내립니다 */
    if (lobbyCh) syncLobbyPresence();
  }

  function connectChannel() {
    leaveChannel();
    if (!window.SupabaseRealtime) { connStatus = "offline"; updateConnBadge(); return; }
    ch = window.SupabaseRealtime.channel("traveltown:" + roomCode, {
      key: myId,
      onStatus: (s) => setConn(s),
      onBroadcast: onChannelMessage,
      onPresence: onPresenceChange,
      onJoined: () => {
        if (mode === "guest") { sendHello(); ch.send("req_hello", { id: myId }); }
        if (mode === "host") { broadcastLobby(); if (G) ch.send("state", G); }
      },
      onReconnected: () => {
        if (mode === "guest") { sendHello(); ch.send("req_hello", { id: myId }); if (L) requestLobby(); }
        if (mode === "host") { broadcastLobby(); if (G) ch.send("state", G); }
      },
      onError: (msg) => { if (mode === "guest" && !lobbyReceived) { /* 대기 */ } },
    });
    ch.join({ key: myId, track: myTrack() });
  }
  function myTrack() { return { id: myId, name: myNick, charId: myChar || "", isHost: mode === "host" }; }

  function broadcastLobby() { if (mode === "host" && ch && L) { try { ch.send("lobby", L); } catch {} } if (mode === "host" && L) syncLobbyPresence(); }
  function requestLobby() { if (ch) { try { ch.send("req_lobby", { id: myId }); } catch {} } }
  function sendHello() { if (ch) { try { ch.send("hello", { id: myId, name: myNick, charId: myChar || "", isHost: mode === "host" }); } catch {} } }
  function updateTrack() { if (ch && ch.isJoined()) { try { ch.track(myTrack()); } catch {} } }

  /* ============================================================
     🏠 v7.3 — 공개 방 목록 대기실 (공용 Presence 채널 traveltown:__lobby__)
       SQL 테이블 없이, 공개 방 호스트가 자기 방 메타를 presence 로 track → 모두가 실시간 수신.
       비공개/로컬 모드/방 나감 이면 즉시 visitor 상태로 바꿔 목록에서 내립니다.
  ============================================================ */
  function lobbyModeLabel() {
    const len = (L && L.settings && L.settings.length) || "basic";
    return len === "short" ? "15턴" : len === "basic" ? "25턴" : "끝장전";
  }
  function lobbyTrackState() {
    if (mode === "host" && inRoom && L && roomCode && roomCode !== "LOCAL" && L.isPublic !== false) {
      const hostName = String(myNick || L.hostName || "호스트").slice(0, NICK_MAX) || "호스트";
      return {
        role: "host", id: myId, code: roomCode,
        hostName: hostName,
        title: hostName + "의 여행방",
        humanCount: (L.seats || []).filter((s) => !s.isBot).length,
        maxPlayers: Number(L.settings && L.settings.maxPlayers) || 4,
        modeLabel: lobbyModeLabel(),
        status: G ? "playing" : "waiting",
        updatedAt: Date.now(),
      };
    }
    return { role: "visitor", id: myId };
  }
  function lobbySigOf(st) {
    return st.role === "host" ? [st.code, st.hostName, st.title, st.humanCount, st.maxPlayers, st.modeLabel, st.status].join("|") : "visitor";
  }
  /* Supabase Presence rate limit(연속 track 초과 → 서버가 채널을 비활성)을 피하려고
     상태가 진짜 바뀐 경우만 전송하고, 전송 간격은 최소 1.1초로 벌립니다. */
  function syncLobbyPresence() {
    if (!lobbyCh) return;
    const st = lobbyTrackState();
    const sig = lobbySigOf(st);
    if (sig === lobbyTrackSig && !lobbyTrackPending) return;
    lobbyTrackSig = sig;
    lobbyTrackPending = st;
    const wait = Math.max(0, 1100 - (Date.now() - lobbyLastTrackAt));
    if (wait === 0) { flushLobbyTrack(); return; }
    if (!lobbyTrackTimer) lobbyTrackTimer = setTimeout(() => { lobbyTrackTimer = null; flushLobbyTrack(); }, wait);
  }
  function flushLobbyTrack() {
    if (!lobbyCh || !lobbyTrackPending) return;
    const st = lobbyTrackPending; lobbyTrackPending = null;
    lobbyLastTrackAt = Date.now();
    try { lobbyCh.track(st); } catch {}
  }
  function ensureLobbyChannel() {
    if (lobbyCh || !window.SupabaseRealtime) return;
    lobbyConn = "connecting"; lobbyTrackPending = null;
    const initial = lobbyTrackState();
    try {
      lobbyCh = window.SupabaseRealtime.channel(LOBBY_TOPIC, {
        key: myId,
        onStatus: (s) => { lobbyConn = s; updateLobbyIndicator(); },
        onPresence: (peers) => { lobbyPeersRaw = peers || []; renderOpenRooms(); },
        onJoined: () => { updateLobbyIndicator(); syncLobbyPresence(); },
        onReconnected: () => { updateLobbyIndicator(); syncLobbyPresence(); },
        onError: () => { lobbyConn = "error"; updateLobbyIndicator(); },
      });
      lobbyCh.join({ key: myId, track: initial });
      lobbyTrackSig = lobbySigOf(initial);
      lobbyLastTrackAt = Date.now();
    } catch (e) { lobbyCh = null; lobbyConn = "error"; }
    if (lobbyRefreshTimer) clearInterval(lobbyRefreshTimer);
    lobbyRefreshTimer = setInterval(() => {
      if (!lobbyCh) return;
      const st = lobbyTrackState();
      if (st.role === "host") { lobbyLastTrackAt = Date.now(); try { lobbyCh.track(st); } catch {} }
    }, LOBBY_REFRESH_MS);
  }
  function leaveLobbyChannel() {
    if (lobbyRefreshTimer) { clearInterval(lobbyRefreshTimer); lobbyRefreshTimer = null; }
    if (lobbyTrackTimer) { clearTimeout(lobbyTrackTimer); lobbyTrackTimer = null; }
    lobbyTrackPending = null;
    if (lobbyCh) { try { lobbyCh.leave(); } catch {} lobbyCh = null; }
    lobbyConn = ""; lobbyTrackSig = ""; lobbyPeersRaw = []; openRoomsSig = "";
  }
  function getLobbyRooms() {
    const rooms = [];
    (lobbyPeersRaw || []).forEach((p) => {
      const metas = (p.metas && p.metas.length ? p.metas : (p.state ? [p.state] : [])).filter((m) => m && m.role === "host" && m.code);
      if (!metas.length) return;
      const m = metas.reduce((a, b) => ((Number(b.updatedAt) || 0) > (Number(a.updatedAt) || 0) ? b : a), metas[0]);
      const code = String(m.code || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4);
      if (!/^[A-Z0-9]{4}$/.test(code)) return;
      const maxP = Math.min(4, Math.max(2, Number(m.maxPlayers) || 4));
      rooms.push({
        code: code,
        hostId: m.id || p.key || "",
        hostName: String(m.hostName || "호스트").slice(0, NICK_MAX),
        title: String(m.title || ((m.hostName || "호스트") + "의 여행방")),
        humanCount: Math.min(maxP, Math.max(1, Number(m.humanCount) || 1)),
        maxPlayers: maxP,
        modeLabel: String(m.modeLabel || "25턴").slice(0, 8),
        status: m.status === "playing" ? "playing" : "waiting",
        updatedAt: Number(m.updatedAt) || 0,
      });
    });
    const byCode = {};
    rooms.forEach((r) => { if (!byCode[r.code] || r.updatedAt > byCode[r.code].updatedAt) byCode[r.code] = r; });
    const list = Object.keys(byCode).map((k) => byCode[k]);
    list.sort((a, b) => {
      const aw = a.status === "waiting" ? 0 : 1, bw = b.status === "waiting" ? 0 : 1;
      if (aw !== bw) return aw - bw;
      if (b.humanCount !== a.humanCount) return b.humanCount - a.humanCount;
      return (b.updatedAt || 0) - (a.updatedAt || 0);
    });
    return list;
  }
  function waitingRooms() {
    return getLobbyRooms().filter((r) => r.status === "waiting" && r.humanCount < r.maxPlayers);
  }
  function updateLobbyIndicator() {
    const live = $("ttOpenLive");
    if (!live) return;
    live.classList.remove("ok", "off", "connecting");
    if (lobbyConn === "connected") { live.textContent = "🔄 실시간"; live.classList.add("ok"); }
    else if (lobbyConn === "error") { live.textContent = "⚪ 오프라인"; live.classList.add("off"); }
    else { live.textContent = "🟡 연결 중…"; live.classList.add("connecting"); }
    renderOpenRooms();
  }
  function renderOpenRooms(force) {
    const listEl = $("ttOpenList"); if (!listEl) return;
    const rooms = getLobbyRooms();
    const waitN = rooms.filter((r) => r.status === "waiting" && r.humanCount < r.maxPlayers).length;
    const sig = JSON.stringify(rooms.map((r) => [r.code, r.hostName, r.humanCount, r.maxPlayers, r.modeLabel, r.status])) + "|" + lobbyConn + "|" + waitN;
    if (!force && sig === openRoomsSig) return;
    const prevRooms = openRoomsSig ? openRoomsSig.split("|")[0] : "";
    openRoomsSig = sig;
    const countEl = $("ttOpenCount"); if (countEl) countEl.textContent = String(rooms.length);
    const hintEl = $("ttQuickHint"); if (hintEl) hintEl.textContent = waitN ? "지금 " + waitN + "개 방 대기 중!" : "새 공개 방 만들기";
    const live = $("ttOpenLive");
    if (live && lobbyConn === "connected" && prevRooms && prevRooms !== sig.split("|")[0]) {
      live.classList.remove("spin"); void live.offsetWidth; live.classList.add("spin");
    }
    if (!rooms.length) {
      listEl.innerHTML = `<div class="tt-open-empty"><span class="tt-open-empty-art" aria-hidden="true">🏘️</span><span class="tt-open-empty-txt">아직 열린 방이 없어요! <br>첫 방을 만들어 보세요!</span></div>`;
      return;
    }
    let h = "";
    rooms.forEach((r) => {
      const playing = r.status === "playing";
      const full = r.humanCount >= r.maxPlayers;
      const dis = playing || full;
      const label = playing ? "진행중" : full ? "만석" : "입장";
      h += `<div class="tt-open-row${dis ? " off" : ""}${playing ? " playing" : ""}" data-code="${escapeHtml(r.code)}">
        <div class="tt-open-info">
          <div class="tt-open-name"><span class="tt-open-home">🏠</span><span class="tt-open-title">${escapeHtml(r.title)}</span><small>${escapeHtml(r.modeLabel)}</small></div>
          <div class="tt-open-meta"><b class="tt-open-code">${escapeHtml(r.code)}</b><span>·</span><span>👥 ${r.humanCount}/${r.maxPlayers}명</span><span>·</span><span class="tt-open-st ${playing ? "playing" : "waiting"}">${playing ? "진행중" : "대기중"}</span></div>
        </div>
        <button type="button" class="tt-btn tt-open-join${dis ? " dis" : " tt-btn-blue"}" data-join="${escapeHtml(r.code)}" ${dis ? "disabled" : ""}>${label}</button>
      </div>`;
    });
    listEl.innerHTML = h;
  }
  function quickMatch() {
    const cands = waitingRooms();
    if (cands.length) {
      /* 인원이 가장 많은 대기 방 → 동률이면 가장 최근 갱신 → 수용 인원 많은 방 */
      const pick = cands.slice().sort((a, b) => (b.humanCount - a.humanCount) || ((b.updatedAt || 0) - (a.updatedAt || 0)) || (b.maxPlayers - a.maxPlayers))[0];
      showToast("⚡ " + pick.hostName + "의 방(" + pick.code + ")에 바로 입장!");
      saveNick();
      joinRoom(pick.code);
    } else {
      showToast("열린 방이 없어 새 공개 방을 만들었어요!");
      saveNick();
      createRoom({ public: true });
    }
  }

  function onPresenceChange(peers) {
    const keys = new Set((peers || []).map((p) => p.key));
    if (mode === "host" && L) {
      let changed = false;
      if (!G) {
        const before = L.seats.length;
        L.seats = L.seats.filter((s) => s.isHost || s.isBot || keys.has(s.id));
        if (L.seats.length !== before) changed = true;
      } else {
        L.seats.forEach((s) => { if (!s.isBot && !s.isHost) { const on = keys.has(s.id); if (s.online !== on) { s.online = on; changed = true; } } });
      }
      if (changed) { broadcastLobby(); render(); }
    }
    if (mode === "guest" && L) {
      const on = keys.has(L.hostId);
      if (on !== hostSeen) { hostSeen = on; render(); }
    }
  }

  function onChannelMessage(event, payload) {
    if (mode === "host") {
      if (event === "hello" || event === "req_hello") {
        if (event === "req_hello" && payload && payload.id && payload.id === myId) { broadcastLobby(); if (G) ch.send("state", G); return; }
        if (event === "hello" && payload && payload.id && payload.id !== myId) hostAcceptGuest(payload);
      } else if (event === "req_lobby" || event === "req_state") {
        broadcastLobby(); if (G) ch.send("state", G);
      } else if (event === "action") {
        if (payload && payload.pid) submitAction(payload.pid, payload.action);
      }
    } else if (mode === "guest") {
      if (event === "lobby" && payload && payload.seats) {
        L = payload; lobbyReceived = true; lobbyError = ""; hostSeen = true;
        clearTimeout(joinTimer); joinTimer = null;
        render();
      } else if (event === "state" && payload && payload.phase) {
        lobbyReceived = true; lobbyError = ""; clearTimeout(joinTimer); joinTimer = null;
        G = payload;
        if (L) { const seat = L.seats.find((s) => s.id === myId); if (seat) seat.online = true; }
        render();
      } else if (event === "deny" && payload) {
        lobbyError = payload.reason || "입장할 수 없어요."; clearTimeout(joinTimer); joinTimer = null; render();
      } else if (event === "backToLobby") {
        G = null; render();
      } else if (event === "req_hello") {
        sendHello();
      }
    }
  }

  function hostAcceptGuest(pay) {
    if (!L) return;
    if (!G) {
      let seat = L.seats.find((s) => s.id === pay.id);
      if (!seat) {
        if (L.seats.length >= (L.settings.maxPlayers || 4)) {
          /* 사람 손님이 오면 AI 봇부터 양보 (봇 한 자리 비켜주기) */
          const bi = L.seats.map((s) => s.isBot).lastIndexOf(true);
          if (bi >= 0) L.seats.splice(bi, 1);
          else { try { ch.send("deny", { to: pay.id, reason: "방이 가득 찼어요 (최대 " + L.settings.maxPlayers + "명)" }); } catch {} return; }
        }
        seat = { id: pay.id, name: (pay.name || "여행자").slice(0, NICK_MAX), charId: null, isBot: false, isHost: false, online: true };
        L.seats.push(seat);
      }
      seat.name = (pay.name || seat.name || "여행자").slice(0, NICK_MAX);
      seat.online = true;
      if (pay.charId && CHAR_ORDER.includes(pay.charId)) assignCharWithBotSwap(seat, pay.charId);
      broadcastLobby(); render();
    } else {
      const seat = L.seats.find((s) => s.id === pay.id);
      if (seat) { seat.online = true; if (pay.charId) seat.charId = pay.charId; }
      broadcastLobby(); if (ch) ch.send("state", G);
    }
  }
  /* 참가자가 고른 캐릭터를 봇이 갖고 있으면 봇을 빈 캐릭터로 옮기고 양보 */
  function assignCharWithBotSwap(seat, charId) {
    if (!L || !CHAR_ORDER.includes(charId)) return;
    const holder = L.seats.find((s) => s.charId === charId && s.id !== seat.id);
    if (holder) {
      if (!holder.isBot) return;
      const used = new Set(L.seats.map((s) => s.charId).filter(Boolean));
      const free = CHAR_ORDER.find((c) => !used.has(c));
      if (!free) return;
      holder.charId = free; holder.name = CHARS[free].name + " 봇";
    }
    seat.charId = charId;
  }

  /* ----- 방 만들기 / 참가 ----- */
  function createRoom(opts) {
    const isPublic = !(opts && (opts.public === false || opts.isPublic === false));
    teardownRoom();
    mode = "host";
    roomCode = genCode();
    inRoom = true; lobbyReceived = true; lobbyError = "";
    /* v7.8 — 방장은 기본 캐릭터 지후와 함께 시작(목업처럼 첫 좌석·캐릭터 카드에 바로 표시) */
    if (!myChar || !CHARS[myChar]) myChar = "jihu";
    L = {
      code: roomCode, hostId: myId, hostName: myNick,
      isPublic: isPublic,
      settings: { maxPlayers: 4, difficulty: "normal", length: "basic" },
      seats: [{ id: myId, name: myNick || "호스트", charId: myChar, isBot: false, isHost: true, online: true }]
    };
    setConn("connecting");
    ensureLobbyChannel();
    syncLobbyPresence();
    render();
    connectChannel();
    clearTimeout(hostFallbackTimer);
    hostFallbackTimer = setTimeout(() => {
      if (mode === "host" && connStatus !== "connected" && !G) { connStatus = "offline"; updateConnBadge(); render(); }
    }, 4500);
  }

  function joinRoom(code) {
    code = String(code || "").trim().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4);
    if (code.length !== 4) { lobbyError = "4자리 방 코드를 입력해 주세요."; render(); return; }
    teardownRoom();
    mode = "guest"; roomCode = code; inRoom = true; lobbyReceived = false; lobbyError = "";
    L = { code, hostId: "", settings: { maxPlayers: 4, difficulty: "normal", length: "basic" }, seats: [] };
    G = null;
    setConn("connecting");
    render();
    connectChannel();
    clearTimeout(joinTimer);
    joinTimer = setTimeout(() => {
      if (mode === "guest" && !lobbyReceived) {
        lobbyError = "호스트를 찾지 못했어요. 방 코드를 확인하거나, 로컬 AI 모드로 먼저 시작해 보세요.";
        render();
      }
    }, 9000);
  }

  function goLocalSolo() {
    teardownRoom();
    mode = "local"; inRoom = true; lobbyReceived = true; lobbyError = ""; roomCode = "LOCAL";
    L = {
      code: "LOCAL", hostId: myId, hostName: myNick,
      settings: { maxPlayers: 4, difficulty: "normal", length: "basic" },
      seats: [{ id: myId, name: myNick || "나", charId: myChar || "jihu", isBot: false, isHost: true, online: true }]
    };
    myChar = myChar || "jihu";
    fillBots();
    render();
  }

  function leaveRoom() {
    teardownRoom();
    render();
  }

  /* ----- 로비 조작 (호스트) ----- */
  function setSetting(key, val) {
    if (!L || !(mode === "host" || mode === "local")) return;
    if (key === "maxPlayers") {
      const n = Number(val);
      if (![2, 3, 4].includes(n)) return;
      const humans = L.seats.filter((s) => !s.isBot).length;
      if (n < humans) { showToast(`참가자 ${humans}명이 있어 ${humans}인 이상으로만 바꿀 수 있어요`); return; }
      L.settings.maxPlayers = n;
      while (L.seats.length > n) {
        const bi = L.seats.map((s) => s.isBot).lastIndexOf(true);
        if (bi < 0) break;
        L.seats.splice(bi, 1);
      }
    } else if (key === "difficulty") {
      if (!DIFF_LABEL[val]) return;
      L.settings.difficulty = val;
    } else if (key === "length") {
      if (!LENGTHS[val]) return;
      L.settings.length = val;
    } else if (key === "isPublic") {
      if (mode !== "host") return;
      const pub = !(val === false || val === "0" || val === 0 || val === "false");
      if ((L.isPublic !== false) === pub) return;
      L.isPublic = pub;
      showToast(pub ? "🏠 공개 방 — 대기실 목록에 보여요!" : "🔒 비공개 방 — 대기실 목록에서 숨겼어요!");
      broadcastLobby(); render(); return;
    }
    broadcastLobby(); render();
  }

  function fillBots() {
    if (!L || !(mode === "host" || mode === "local") || G) return;
    const max = L.settings.maxPlayers || 4;
    const taken = usedChars();
    let changed = false;
    for (const cid of CHAR_ORDER) {
      if (L.seats.length >= max) break;
      if (taken.has(cid)) continue;
      const c = CHARS[cid];
      L.seats.push({ id: "bot_" + cid + "_" + (++botSeq), name: c.name + " 봇", charId: cid, isBot: true, isHost: false, online: true });
      taken.add(cid); changed = true;
    }
    if (changed) { broadcastLobby(); render(); showToast("AI 봇을 채웠어요!"); }
    else showToast("자리가 이미 가득 찼어요");
  }

  /* v9.9 — 로비 캐릭터 선택 인사 (select_01.mp3 · 6인 고유 대사) */
  const SELECT_TEXT = {
    jihu: "야! 준비 다 됐다 아이가! 뭐 하노, 빨리 가자! 오늘 판 내가 다 쓸어 버린다!",
    hana: "우와! 나랑 같이 여행 갈래? 사진 많이 찍자! 응?",
    daniel: "또 저를 부르셨네요… 뭐, 저 없으면 이 판 안 돌아가니까요.",
    luna: "나를 골랐어? 오늘 무대 찢어 버릴게!",
    ren: "지도 다 챙겼어! 얼른 모험 떠나자! 진짜 재밌겠다!",
    haru: "야옹! 좋은 선택이다냥, 같이 놀자냥!",
  };
  function playSelectVoice(charId) {
    if (!CHARS[charId]) return null;
    try { return Voice.play(charId, "select", { lineId: "select_01", role: "select", text: SELECT_TEXT[charId] || "" }); }
    catch (e) { return null; }
  }

  function pickChar(charId) {
    if (!L || !CHARS[charId]) return;
    if (G) return;
    const seat = mySeat();
    if (!seat && mode === "guest") { myChar = charId; try { syncNickAvatar(true); } catch {} updateTrack(); sendHello(); return; }
    if (!seat) return;
    const taken = seatOfChar(charId);
    if (taken && taken.id !== seat.id && !taken.isBot) { showToast(`${CHARS[charId].name}${josaEun(CHARS[charId].name)} ${taken.name}님이 선택했어요`); return; }
    if (taken && taken.id !== seat.id && taken.isBot && (mode === "host" || mode === "local")) {
      const used = new Set(L.seats.map((s) => s.charId).filter(Boolean));
      const free = CHAR_ORDER.find((c) => !used.has(c));
      if (free) { taken.charId = free; taken.name = CHARS[free].name + " 봇"; }
    }
    seat.charId = charId;
    if (seat.id === myId) myChar = charId;
    if (mode === "guest") { updateTrack(); sendHello(); }
    broadcastLobby(); render();
  }

  /* v10.0 — 🎲 랜덤 캐릭터 선택: 다른 플레이어가 고르지 않은 캐릭터 중(직전 캐릭터 제외 · 가능하면) → select_01 즉시 재생 */
  function randomCharCandidates() {
    if (!L) return [];
    const seatMe = mySeat();
    const curChar = (seatMe && seatMe.charId) || (!seatMe ? myChar : "");
    const avail = CHAR_ORDER.filter((cid) => {
      const holder = seatOfChar(cid);
      if (!holder) return true;
      if (seatMe && holder.id === seatMe.id) return true;
      if (holder.isBot && (mode === "host" || mode === "local")) return true;   /* 봇 캐릭터는 비킬 수 있다 */
      return false;
    });
    const pool = avail.filter((cid) => cid !== curChar);
    return pool.length ? pool : avail;
  }
  function randomPickChar() {
    if (!L || G) return "";
    SFX.unlock();
    const list = randomCharCandidates();
    if (!list.length) return "";
    const cid = list[Math.floor(Math.random() * list.length)];
    playSelectVoice(cid);
    pickChar(cid);
    return cid;
  }

  function startGame() {
    if (!L || !(mode === "host" || mode === "local") || G) return;
    if (L.seats.length < 2) { showToast("2명 이상이어야 시작할 수 있어요 — [AI 봇 채우기]를 눌러 보세요!"); render(); return; }
    const taken = new Set(L.seats.map((s) => s.charId).filter(Boolean));
    for (const s of L.seats) {
      if (s.charId && CHARS[s.charId]) continue;
      const cid = CHAR_ORDER.find((c) => !taken.has(c));
      s.charId = cid || CHAR_ORDER[0]; taken.add(s.charId);
    }
    if (mySeat()) myChar = mySeat().charId;
    buildGame();
  }

  function buildGame() {
    const seats = L.seats.slice();
    const order = seats.map((s) => s.id);
    const players = {};
    seats.forEach((s) => {
      const c = charOf(s);
      players[s.id] = {
        id: s.id, name: s.name, charId: s.charId, isBot: !!s.isBot, isHost: !!s.isHost, online: s.online !== false,
        money: BASE_MONEY + Math.max(0, c.stats.wealth - 2) * 15000,
        pos: 0, bankrupt: false, restTurns: 0, taxFree: false, buildDiscount50: false, noBuildTurns: 0,
        /* v9.8 — 🛡️ 보호막 · 🛡️ 통행료면제 · 🎯 주사위 숫자지정 · 🤝 우정 동맹 */
        shield: 0, tollFree: 0, dicePick: 0, ally: null, patriot: 0,   /* v11.2 — 🛡️ 배리어(황금 돔) 요격 */
        repair: 0,   /* v12.5 — 🔧 건물 수리 복구권(미사일·메테오·대지진 1회 자동 복구) */
        ultCharge: 0, ultTurnFree: false, _ultLapTurn: -1,   /* v10.3 — ⚡ 3바퀴 필살기 게이지 */
        emotion: "", emotionSeq: 0, emotionAt: 0, face: "", faceSeq: 0, faceAt: 0,
      };
    });
    G = {
      v: 8, rev: 0, phase: "playing", room: roomCode || "LOCAL", startedAt: Date.now(),
      settings: Object.assign({}, L.settings), maxRounds: LENGTHS[L.settings.length] || 25,
      round: 1, order, turnIdx: 0, players,
      tiles: TILES.map(() => ({ owner: null, level: 0, tollMult: 1, festivalMult: 1, festivalTurns: 0, collateral: null })),
      global: { tollMult: 1, tollTurns: 0, label: "" },
      decks: { basic: shuffle(BASIC_DECK), extra: shuffle(EXTRA_DECK) },
      dice: { d1: 0, d2: 0, seq: 0, by: null },
      pending: null, card: null, cardSeq: 0, fx: { seq: 0, type: "" }, msg: "", msgSeq: 0, log: [],
      extraRoll: false, turnState: "idle", winnerId: null, ranking: null,
      reaction: null, reactionSeq: 0, pop: null, popSeq: 0, levelup: null, levelupSeq: 0,
      /* v9.8 — 미사일 비행·폭발 · 대지진 셰이크 · 보호막 방어 FX 동기화 상태 */
      missile: null, missileSeq: 0, shake: null, shakeSeq: 0, shieldFx: null, shieldFxSeq: 0,
      /* v12.5 — 🔧 복구권 자동 발동 FX 동기화 상태 */
      repairFx: null, repairFxSeq: 0,
      /* v10.3 — ⚡ 필살기 컷인·게이지 충전 FX 공유 상태 */
      ult: null, ultSeq: 0, turnSeq: 0, ultChargeFx: null, ultChargeFxSeq: 0,
    };
    lastFxSeq = 0; lastGameKey = "";
    fx("start");
    pushLog("🌍 트래블타운 시작! " + order.map((id) => players[id].name).join(" · "));
    publish();
    /* v11.1 — 워프 출발 스플래시(동영상 9.8초 또는 3.5초 이후 건너뛰기)가 끝난 뒤 첫 턴 시작 (빠른모드·reduced-motion은 짧게) */
    const firstTurn = () => { if (G && G.phase === "playing") runTurnStart(); };
    if (window.__ttFast) setTimeout(firstTurn, 40);
    else Warp.whenDone(firstTurn);
  }

  function backToLobby() {
    if (mode !== "host" && mode !== "local") return;
    clearTimeout(pendingTimer); pendingResolver = null;
    G = null;
    if (L) L.seats.forEach((s) => { if (!s.isBot && !s.isHost) s.online = true; });
    broadcastLobby();
    if (mode === "host" && ch) ch.send("backToLobby", {});
    render();
  }

  /* ----- UI 동작 ----- */
  function guiAction(action) {
    if (!G) return;
    if (mode === "guest") {
      if (ch) { try { ch.send("action", { pid: myId, action }); } catch {} }
      actionSentAt = Date.now();
      return;
    }
    submitAction(myId, action);
  }

  function copyInvite() {
    const url = inviteUrl();
    const done = () => { showToast("📋 초대 링크를 복사했어요!"); };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(url).then(done).catch(() => fallbackCopy(url, done)); }
      else fallbackCopy(url, done);
    } catch { fallbackCopy(url, done); }
  }
  function fallbackCopy(text, cb) {
    try {
      const ta = document.createElement("textarea"); ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove(); cb();
    } catch { showToast("링크: " + text); }
  }
  /* v7.8 — 대기실 로비 아이콘 · 방 코드 복사 · 초대 링크 공유 · 캐릭터 상세 보기 */
  const ICO_COPY = `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8.5" y="8.5" width="11.5" height="11.5" rx="2.4"/><path d="M15.5 8.5V6.6A2.6 2.6 0 0 0 12.9 4H6.6A2.6 2.6 0 0 0 4 6.6v6.3a2.6 2.6 0 0 0 2.6 2.6h1.9"/></svg>`;
  const ICO_SHARE = `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="12" r="2.3"/><circle cx="17.5" cy="5.6" r="2.3"/><circle cx="17.5" cy="18.4" r="2.3"/><path d="M8.1 10.9l7.3-4.2M8.1 13.1l7.3 4.2"/></svg>`;
  function syncRoomCodeBoxes(code) {
    const boxes = $("ttRoomCodeBoxes"); if (!boxes) return;
    const txt = String(code || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    const show = txt === "LOCAL" ? "AI" : txt.slice(0, 4);
    boxes.querySelectorAll("i").forEach((el, k) => {
      const ch = show[k] || "";
      el.textContent = ch;
      el.classList.toggle("empty", !ch);
    });
  }
  function copyRoomCode() {
    const code = String(roomCode || (L && L.code) || "").toUpperCase();
    if (!code) return;
    const done = () => showToast("📋 방 코드 " + code + " 복사했어요!");
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).then(done).catch(() => fallbackCopy(code, done));
      else fallbackCopy(code, done);
    } catch { fallbackCopy(code, done); }
  }
  function shareInvite() {
    const url = inviteUrl();
    const title = "트래블타운 — 세계여행 보드게임";
    const text = "방 코드 " + (roomCode || (L && L.code) || "") + " 로 함께 출발해요!";
    try {
      if (navigator.share) {
        navigator.share({ title: title, text: text, url: url }).then(() => showToast("📤 초대 링크를 공유했어요!")).catch((e) => {
          if (e && e.name === "AbortError") return;
          copyInvite();
        });
        return;
      }
    } catch {}
    copyInvite();
  }
  /* v10.0 — 캐릭터 상세 모달: 꾹 누른 캐릭터(focusCharId)를 맨 위에 강조 카드로 즉시 표시 */
  let charDetailFocus = "";
  function charDetailRowHtml(cid, focus) {
    const c = CHARS[cid];
    const stats = focus
      ? `<span class="tt-cd-stats tt-cd-stats-big">${STAT_KEYS.map((k) => `<span class="tt-cd-stat"><span class="tt-cd-stat-l">${STAT_ICON[k]} ${STAT_LABEL[k]}</span><b>${c.stats[k]}</b><em class="tt-cd-pips" aria-hidden="true">${[1, 2, 3, 4, 5].map((n) => `<u class="${n <= c.stats[k] ? "on" : ""}"></u>`).join("")}</em></span>`).join("")}</span>`
      : `<span class="tt-cd-stats">${STAT_KEYS.map((k) => `<i>${STAT_ICON[k]} ${STAT_LABEL[k]} <b>${c.stats[k]}</b></i>`).join("")}</span>`;
    return `<div class="tt-cd-row${focus ? " focus" : ""}" data-char="${cid}" style="--cc:${c.color}">
          <span class="tt-cd-av${lobbySpriteChar(cid) ? " jihu-av" : ""}">${lobbySpriteChar(cid) ? charCanvasHtml(cid, "idle", { t0: 0, where: "detail", aria: c.name }) : `<img src="${lobbyAvatarSrc(cid)}" alt="" draggable="false">`}</span>
          <div class="tt-cd-info">
            <b class="tt-cd-name">${c.name}${c.en ? ` <small>${c.en}</small>` : ""} <em>${c.role}</em>${focus ? ` <span class="tt-cd-focus-badge">꾹!</span>` : ""}</b>
            ${c.ageJob ? `<span class="tt-cd-meta">${escapeHtml(c.ageJob)}</span>` : ""}
            <span class="tt-cd-desc">${escapeHtml(c.desc)}</span>
            ${stats}
          </div>
        </div>`;
  }
  function showCharDetail(focusCharId) {
    const modal = $("ttModal"), body = $("ttModalBody"); if (!modal || !body) return false;
    const focus = CHARS[focusCharId] ? focusCharId : "";
    charDetailFocus = focus;
    lastModalKey = "char-detail";
    const order = focus ? [focus].concat(CHAR_ORDER.filter((cid) => cid !== focus)) : CHAR_ORDER.slice();
    const fc = focus ? CHARS[focus] : null;
    body.innerHTML = `<div class="tt-char-detail${focus ? " focus-mode" : ""}" data-focus="${focus}">
      <div class="tt-cd-head"><span aria-hidden="true">📖</span> ${fc ? `${fc.name} 능력치 상세` : "캐릭터 상세 보기"}</div>
      ${fc ? `<div class="tt-cd-tip">👆 꾹 누른 <b style="color:${fc.color}">${fc.name}</b>의 능력치예요! 다른 캐릭터는 아래에 있어요.</div>` : ""}
      <div class="tt-cd-list">${order.map((cid) => charDetailRowHtml(cid, cid === focus)).join("")}</div>
      <div class="tt-modal-btns"><button type="button" class="tt-btn tt-btn-blue" data-act="charDetailClose">닫기</button></div>
    </div>`;
    modal.hidden = false;
    return true;
  }
  /* v10.0 — 캐릭터 카드 꾹 누르기(450ms 롱프레스) → 그 캐릭터 능력치 상세 팝업 즉시 열기 */
  const CHAR_LP_MS = 450;
  const CHAR_LP_MOVE_PX = 10;
  let charLp = null;                     /* { pid, charId, el, x, y, timer, fired } */
  let charLpSuppressUntil = 0;           /* 꾹 누른 직후의 click 무시 마감 시각 */
  let charLpSuppressChar = "";
  function cancelCharLongPress(removeCls) {
    if (!charLp) return;
    clearTimeout(charLp.timer);
    if (removeCls) { try { charLp.el && charLp.el.classList.remove("pressing"); } catch (e) {} }
    charLp = null;
  }
  function charLpIsSuppressing(cid) {
    return Date.now() < charLpSuppressUntil && charLpSuppressChar === (cid || "");
  }
  function onCharGridPointerDown(e) {
    const card = e.target && e.target.closest ? e.target.closest(".tt-char") : null;
    if (!card) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if (charLp) cancelCharLongPress(true);
    const cid = card.dataset.char || "";
    charLp = { pid: e.pointerId, charId: cid, el: card, x: e.clientX || 0, y: e.clientY || 0, fired: false, timer: 0 };
    try { card.classList.add("pressing"); } catch (err) {}
    charLp.timer = setTimeout(() => {
      if (!charLp || charLp.charId !== cid) return;
      charLp.timer = 0; charLp.fired = true;
      charLpSuppressChar = cid; charLpSuppressUntil = Date.now() + 120000;   /* pointerup 때 다시 짧게 조정 */
      try { if (navigator.vibrate) navigator.vibrate(12); } catch (err) {}
      try { SFX.unlock(); } catch (err) {}
      showCharDetail(cid);
    }, CHAR_LP_MS);
  }
  function onCharGridPointerMove(e) {
    if (!charLp) return;
    if (e.pointerId != null && charLp.pid != null && e.pointerId !== charLp.pid) return;
    const dx = (e.clientX || 0) - charLp.x, dy = (e.clientY || 0) - charLp.y;
    if (Math.sqrt(dx * dx + dy * dy) > CHAR_LP_MOVE_PX) cancelCharLongPress(true);
  }
  function onCharGridPointerEnd(e) {
    if (!charLp) return;
    if (e && e.pointerId != null && charLp.pid != null && e.pointerId !== charLp.pid) return;
    const fired = charLp.fired, cid = charLp.charId, el = charLp.el;
    clearTimeout(charLp.timer);
    try { el && el.classList.remove("pressing"); } catch (err) {}
    charLp = null;
    if (fired) { charLpSuppressChar = cid; charLpSuppressUntil = Date.now() + 450; }
  }
  function showToast(msg) { toastMsg = msg; toastAt = Date.now(); renderToast(); }
  function renderToast() {
    const el = $("ttToast"); if (!el) return;
    if (!toastMsg) { el.classList.remove("show"); return; }
    el.textContent = toastMsg; el.classList.add("show");
    clearTimeout(renderToast._t);
    renderToast._t = setTimeout(() => { toastMsg = ""; el.classList.remove("show"); }, 2200);
  }

  /* ============================================================
     🎨 UI — 화면 뼈대 & 렌더링
  ============================================================ */
  const icon = (c) => "/traveltown/chars/" + (CHARS[c] ? c : "jihu") + ".png";

  /* ============================================================
     🎬 v12.0 — 라이브 타이틀 화면: 사용자가 최종 선택한 6인 완전체 · 보드판 1개 고정 영상 (720×1280 · 24fps · 원본 AAC)
       · title-live-v120.mp4 (H.264 yuv420p CRF25 faststart · 1.62MB · 원본 AAC 48k stereo 스트림 그대로)
       · poster=title-live-v120-poster.webp → 로딩 전 깜빡임 0 · prefers-reduced-motion 이면 포스터 정지
       · 상단 노을 하늘에 공식 트래블타운 로고(tt-logo-v120.webp) · 하단 목재 테이블 앞쪽에 실제 럭셔리 버튼 3개
         (#ttCreateBtn · #ttQuickBtn · #ttSoloBtn — v11.9 의 히트박스 자리 그대로, 보이는 버튼으로 교체)
       · iOS Safari 자동재생 정책: 처음엔 muted 로 안전하게 자동 시작 → 화면(또는 우상단 🔊 배지) 한 번 탭
         즉시 muted=false + 원본 소리! 데스크톱·언락된 상태에선 처음부터 원본 소리 재생 시도(막히면 음소거 폴백)
       · 원본 소리가 켜져 있는 동안 기존 BGM 은 Bgm.setLandingHold(true) 로 완전 정지 → 겹침 0
       · 로비/게임(워프 인트로) 진입 · 최소화 · 창 닫기 즉시 영상 pause + hold 해제
  ============================================================ */
  const LIVE_VIDEO_SRC = "/traveltown/video/title-live-v120.mp4?v=120";
  const LIVE_POSTER_SRC = "/traveltown/video/title-live-v120-poster.webp?v=120";
  const LandingHero = (function () {
    let inited = false, wantPlay = false;
    let soundWanted = true;   /* 처음엔 원본 소리 포함 재생 시도 */
    let blocked = false;      /* 소리 포함 자동재생이 브라우저에 막혀 음소거 폴백 중 */
    let holding = false;      /* 우리가 Bgm.setLandingHold(true) 를 걸어 둔 상태 */
    let playSeq = 0;
    const reduce = () => !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const video = () => $("ttHeroVideo");
    const badge = () => $("ttLiveSoundBtn");
    const gm = () => !!window.__win98Muted;
    function isActive() {
      const lp = $("ttPaneLanding");
      return !!(lp && lp.classList.contains("active") && win.classList.contains("open") && !document.hidden);
    }
    function setHold(on) {
      const next = !!on;
      if (holding === next) return;
      holding = next;
      try { Bgm.setLandingHold(next); } catch {}
    }
    function refreshHold() {
      /* 랜딩이 살아 있고 · 원본 소리 모드이고 · 소리 포함 재생이 막히지 않았을 때만 BGM 정지 */
      setHold(!!(wantPlay && isActive() && soundWanted && !blocked && !reduce()));
    }
    function applyMuted() {
      const v = video(); if (!v) return;
      const shouldMute = gm() || !soundWanted || blocked || reduce();
      if (v.muted !== shouldMute) { try { v.muted = shouldMute; } catch {} }
    }
    function updateBadge() {
      const b = badge(); if (!b) return;
      const v = video();
      const on = !!(v && !v.muted && soundWanted && !blocked && !reduce());
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
      const label = on ? "타이틀 영상 소리 끄기" : (gm() ? "전체 소리가 꺼져 있어요" : "타이틀 영상 소리 켜기");
      b.setAttribute("aria-label", label); b.title = label;
      const ico = $("ttLiveSoundIco"), txt = $("ttLiveSoundTxt");
      if (ico) ico.textContent = on ? "🔊" : "🔇";
      if (txt) txt.textContent = on ? "소리 켜짐" : "소리 켜기";
      b.hidden = reduce();
    }
    function startPlay() {
      const v = video(); if (!v) return;
      const seq = ++playSeq;
      const trySound = soundWanted && !blocked && !gm();
      if (trySound) setHold(true); else setHold(false);
      applyMuted();
      let pr = null;
      try { pr = v.play(); } catch (e) {}
      if (pr && pr.then) {
        pr.then(() => {
          if (seq !== playSeq) return;
          if (trySound) blocked = false;
          applyMuted(); refreshHold(); updateBadge();
        }).catch(() => {
          if (seq !== playSeq) return;
          if (!trySound) { updateBadge(); return; }
          /* iOS Safari 자동재생 정책: 소리 포함 재생이 거부되면 음소거로 안전하게 계속 재생 */
          blocked = true; soundWanted = false;
          setHold(false);
          applyMuted(); updateBadge();
          let p2 = null;
          try { p2 = v.play(); } catch (e2) {}
          if (p2 && p2.catch) p2.catch(() => {});
        });
      } else {
        refreshHold(); updateBadge();
      }
    }
    function sync() {
      const v = video(); if (!v) return;
      if (!wantPlay || !isActive()) {
        setHold(false);
        if (v && !v.paused) { try { v.pause(); } catch {} }
        updateBadge();
        return;
      }
      if (reduce()) {
        setHold(false);
        try { v.pause(); v.currentTime = 0; v.muted = true; } catch {}
        updateBadge();
        return;
      }
      if (!v.paused) {
        /* autoplay 속성으로 이미 음소거 재생 중이면 원본 소리로 승격 시도 */
        if (soundWanted && !blocked && !gm() && v.muted) enableSound();
        else { applyMuted(); refreshHold(); updateBadge(); }
        return;
      }
      startPlay();
    }
    /* 🔊 배지 / 빈 화면 한 번 탭 — 즉시 원본 소리 ON */
    function enableSound() {
      const v = video(); if (!v || reduce() || !isActive()) return false;
      if (gm()) {
        soundWanted = true; blocked = false;
        showToast("🔇 전체 소리가 꺼져 있어요 — 작업 표시줄의 소리를 켜 주세요");
        updateBadge();
        return false;
      }
      soundWanted = true; blocked = false;
      setHold(true);
      applyMuted();
      let pr = null;
      try { pr = v.play(); } catch (e) {}
      if (pr && pr.catch) pr.catch(() => {});
      refreshHold(); updateBadge();
      return true;
    }
    function disableSound() {
      soundWanted = false;
      setHold(false);
      applyMuted();
      updateBadge();
    }
    function toggleSound() {
      const v = video(); if (!v || reduce()) return;
      if (soundWanted && !blocked && !v.muted) disableSound();
      else enableSound();
    }
    function syncGlobalMute() {
      const v = video(); if (!v) return;
      applyMuted();
      refreshHold();
      updateBadge();
    }
    function init() {
      if (inited) return;
      const v = video(); if (!v) return;
      inited = true;
      try {
        v.muted = true; v.defaultMuted = true; v.playsInline = true; v.loop = true; v.volume = 1;
        v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.setAttribute("webkit-playsinline", "");
      } catch {}
      try {
        const mq = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
        if (mq) { if (mq.addEventListener) mq.addEventListener("change", sync); else if (mq.addListener) mq.addListener(sync); }
      } catch {}
      document.addEventListener("visibilitychange", sync);
      v.addEventListener("canplay", () => { if (wantPlay && isActive() && v.paused && !reduce()) startPlay(); });
      v.addEventListener("ended", () => { if (wantPlay && isActive() && !reduce()) { try { v.currentTime = 0; } catch {} const p = v.play(); if (p && p.catch) p.catch(() => {}); } });
      const b = badge();
      if (b) b.addEventListener("click", (e) => { e.stopPropagation(); toggleSound(); });
      /* 영상 위 빈 곳을 한 번 탭 → 음소거 상태면 즉시 원본 소리 ON (버튼·배지 탭은 제외) */
      const stage = $("ttLiveStage");
      if (stage) stage.addEventListener("click", (e) => {
        if (e.target.closest && e.target.closest(".tt-live-cta, .tt-live-sound")) return;
        if (!isActive() || reduce()) return;
        const vv = video();
        if (vv && (vv.muted || !soundWanted || blocked)) enableSound();
      });
      /* 창이 닫혀 있을 때 autoplay 속성이 먼저 틀어 둔 영상은 즉시 정지 */
      if (!isActive() && !v.paused) { try { v.pause(); } catch {} }
      updateBadge();
      if (isActive()) sync();
    }
    function start() { wantPlay = true; sync(); }
    function stop() {
      wantPlay = false;
      const v = video();
      if (v) {
        try { if (!v.paused) v.pause(); } catch {}
        try { v.currentTime = 0; } catch {}
      }
      setHold(false);
      updateBadge();
    }
    function state() {
      const v = video();
      const q = (sel) => document.querySelectorAll(sel).length;
      const b = badge();
      return {
        inited: inited, wantPlay: wantPlay, reduced: reduce(),
        hasVideo: !!v,
        src: v ? (v.currentSrc || v.getAttribute("src")) : null,
        poster: v ? v.getAttribute("poster") : null,
        readyState: v ? v.readyState : 0,
        paused: v ? v.paused : null,
        currentTime: v ? +v.currentTime.toFixed(3) : null,
        duration: v && isFinite(v.duration) ? +v.duration.toFixed(3) : null,
        videoWidth: v ? v.videoWidth : 0, videoHeight: v ? v.videoHeight : 0,
        muted: v ? v.muted : null, volume: v ? v.volume : null, loop: v ? v.loop : null, autoplay: v ? v.autoplay : null,
        playsInline: v ? v.playsInline : null,
        soundWanted: soundWanted, blocked: blocked, hold: holding,
        hasAudioTrack: v && v.webkitAudioDecodedByteCount != null ? v.webkitAudioDecodedByteCount > 0 : null,
        badgeText: b ? (b.innerText || b.textContent || "").replace(/\s+/g, " ").trim() : null,
        badgeOn: b ? b.classList.contains("on") : null,
        badgeHidden: b ? !!b.hidden : null,
        oldFx: q(".tt-hero-fx, .tt-fx-stage, .tt-fx-layer, .tt-fx-sp, .tt-fx-crop, .tt-fx-wmplate, .tt-fx-wheel-svg, .tt-fx-sparks, .tt-fx-petals"),
      };
    }
    return { init, start, stop, sync, state, toggleSound, enableSound, disableSound, syncGlobalMute };
  })();

  function initDOM() {
    app.innerHTML = `
      <div class="tt-topbar">
        <div class="tt-brand"><span class="tt-brand-globe">🌍</span><span>트래블타운</span><span class="tt-ver">v${VERSION}</span></div>
        <div class="tt-topbar-right">
          <button type="button" class="tt-loan-btn" id="ttLoanBtn" hidden aria-label="담보 대출" title="🏦 담보 대출"><span aria-hidden="true">🏦</span> 대출</button>
          <div class="tt-bgm" id="ttBgmWrap">
            <button type="button" class="tt-bgm-btn" id="ttBgmBtn" aria-label="배경음악 끄기" aria-pressed="false" title="배경음악 끄기/켜기"><span id="ttBgmIco" aria-hidden="true">🎵</span></button>
            <button type="button" class="tt-bgm-caret" id="ttBgmOpenBtn" aria-label="배경음악 볼륨 조절" aria-haspopup="true" aria-expanded="false" title="배경음악 볼륨">▾</button>
            <div class="tt-bgm-pop" id="ttBgmPop" hidden role="dialog" aria-label="배경음악 설정">
              <div class="tt-bgm-pop-head"><b>🎵 배경음악</b><span class="tt-bgm-pct" id="ttBgmPct">45%</span></div>
              <button type="button" class="tt-bgm-toggle" id="ttBgmToggle" aria-pressed="false">🔊 켜짐 — 누르면 끄기</button>
              <div class="tt-bgm-slider-row">
                <span aria-hidden="true">🔈</span>
                <input type="range" class="tt-bgm-range" id="ttBgmRange" min="0" max="100" step="1" value="45" aria-label="배경음악 볼륨">
                <span aria-hidden="true">🔊</span>
              </div>
              <div class="tt-bgm-note">배경음악만 조절돼요 · 음성·주사위·뽁 소리는 그대로!</div>
            </div>
          </div>
          <div class="tt-conn" id="ttConnBadge" data-status="offline">🔵 로컬 AI 모드</div>
        </div>
      </div>
      <div class="tt-view" id="ttView"></div>
      <div class="tt-toast" id="ttToast" role="status" aria-live="polite"></div>
      <div class="tt-modal" id="ttModal" hidden><div class="tt-modal-card" id="ttModalBody"></div></div>
      <div class="tt-react" id="ttReact" hidden aria-live="assertive"></div>
      <div class="tt-levelup" id="ttLevelUp" hidden aria-live="assertive"></div>
      <div class="tt-pop" id="ttPop" hidden aria-live="polite"></div>
      <div class="tt-loan" id="ttLoan" hidden role="dialog" aria-label="담보 대출"><div class="tt-loan-cardwrap" id="ttLoanBody"></div></div>
      <div class="tt-dicepick" id="ttDicePick" hidden role="dialog" aria-label="주사위 숫자 지정권"><div class="tt-dicepick-cardwrap" id="ttDicePickBody"></div></div>
      <div class="tt-cutin" id="ttCutin" hidden aria-live="assertive" role="dialog" aria-label="세계여행 컷인">
        <div class="tt-cutin-vig" aria-hidden="true"></div>
        <div class="tt-cutin-stage">
          <div class="tt-cutin-screen" id="ttCutinScreen">
            <video class="tt-cutin-video" id="ttCutinVideo" playsinline muted autoplay preload="auto" disablepictureinpicture aria-hidden="true"></video>
            <img class="tt-cutin-poster" id="ttCutinPoster" alt="" draggable="false" hidden>
          </div>
          <div class="tt-cutin-titlewrap">
            <div class="tt-cutin-title" id="ttCutinTitle"></div>
            <div class="tt-cutin-sub" id="ttCutinSub"></div>
          </div>
        </div>
        <button type="button" class="tt-cutin-skip" id="ttCutinSkip">건너뛰기 ▶</button>
      </div>
      <div class="tt-cutin tt-meteor-cutin" id="ttMeteorCutin" hidden aria-live="assertive" role="dialog" aria-label="메테오 컷인">
        <div class="tt-cutin-vig" aria-hidden="true"></div>
        <div class="tt-cutin-stage">
          <div class="tt-cutin-screen" id="ttMeteorScreen">
            <video class="tt-cutin-video" id="ttMeteorVideo" playsinline autoplay preload="auto" disablepictureinpicture aria-hidden="true"></video>
          </div>
          <div class="tt-cutin-titlewrap">
            <div class="tt-cutin-title" id="ttMeteorTitle"></div>
            <div class="tt-cutin-sub" id="ttMeteorSub"></div>
          </div>
        </div>
        <button type="button" class="tt-cutin-skip" id="ttMeteorSkip" hidden>건너뛰기 ▶</button>
      </div>
      <div class="tt-cutin tt-barrier-cutin" id="ttBarrierCutin" hidden aria-live="assertive" role="dialog" aria-label="배리어 컷인">
        <div class="tt-cutin-vig" aria-hidden="true"></div>
        <div class="tt-cutin-stage">
          <div class="tt-cutin-screen" id="ttBarrierScreen">
            <video class="tt-cutin-video" id="ttBarrierVideo" playsinline autoplay preload="auto" disablepictureinpicture aria-hidden="true"></video>
          </div>
          <div class="tt-cutin-titlewrap">
            <div class="tt-cutin-title" id="ttBarrierTitle"></div>
            <div class="tt-cutin-sub" id="ttBarrierSub"></div>
          </div>
        </div>
        <button type="button" class="tt-cutin-skip" id="ttBarrierSkip" hidden>건너뛰기 ▶</button>
      </div>
      <div class="tt-ult" id="ttUlt" hidden aria-live="assertive" role="dialog" aria-label="필살기 컷인">
        <div class="tt-ult-vig" aria-hidden="true"></div>
        <div class="tt-ult-stage">
          <div class="tt-ult-top" id="ttUltTop">✦ ULTIMATE SKILL ✦</div>
          <div class="tt-ult-screen" id="ttUltScreen">
            <video class="tt-ult-video" id="ttUltVideo" playsinline muted autoplay preload="auto" disablepictureinpicture aria-hidden="true"></video>
            <img class="tt-ult-poster" id="ttUltPoster" alt="" draggable="false">
          </div>
          <div class="tt-ult-titlewrap">
            <div class="tt-ult-title" id="ttUltTitle"></div>
            <div class="tt-ult-sub" id="ttUltSub"></div>
          </div>
        </div>
        <button type="button" class="tt-ult-skip" id="ttUltSkip" hidden>건너뛰기 ▶</button>
      </div>
      <div class="tt-warp" id="ttWarp" hidden aria-hidden="true">
        <div class="tt-warp-stage" id="ttWarpStage">
          <div class="tt-warp-shake" id="ttWarpShake">
            <video class="tt-warp-video" id="ttWarpVideo" src="/traveltown/warp/warp-intro-v111.mp4?v=113" poster="/traveltown/warp/warp-intro-v111-poster.webp?v=113" playsinline webkit-playsinline preload="auto" disablepictureinpicture aria-hidden="true"></video>
            <div class="tt-warp-veil" aria-hidden="true"></div>
            <canvas class="tt-warp-canvas" id="ttWarpCanvas" aria-hidden="true"></canvas>
            <div class="tt-warp-flash" id="ttWarpFlash" aria-hidden="true"></div>
            <div class="tt-warp-title" id="ttWarpTitle">
              <div class="tt-warp-logo">트래블타운</div>
              <div class="tt-warp-sub"><span aria-hidden="true">✈️</span> 세계여행 출발! <span aria-hidden="true">✨</span></div>
              <div class="tt-warp-players" id="ttWarpPlayers" hidden></div>
            </div>
          </div>
          <div class="tt-warp-taphint" id="ttWarpTaphint" aria-hidden="true">화면을 탭하면 건너뛰어요</div>
          <button type="button" class="tt-warp-skip" id="ttWarpSkip">건너뛰기 ▶</button>
        </div>
      </div>`;
    app.insertAdjacentHTML("beforeend", ROYAL_DEFS_SVG);

    const landing = document.createElement("section");
    landing.className = "tt-pane tt-landing"; landing.id = "ttPaneLanding";
    landing.innerHTML = `
      <h1 class="tt-sr-only">트래블타운 — 세계여행 부동산 보드게임</h1>
      <div class="tt-landing-scroll">
        <div class="tt-live-stage" id="ttLiveStage">
          <video class="tt-live-video" id="ttHeroVideo" src="${LIVE_VIDEO_SRC}" poster="${LIVE_POSTER_SRC}" width="720" height="1280" autoplay loop muted playsinline webkit-playsinline preload="auto" disablepictureinpicture aria-label="트래블타운 세계여행 보드게임 — 노을 진 테라스에서 지후·하나·다니엘·루나·하루·렌 6명이 보드판을 놓고 노는 타이틀 영상" draggable="false"></video>
          <div class="tt-live-logo" aria-hidden="true"><img src="/traveltown/img/tt-logo-v120.webp?v=120" width="716" height="436" alt="" draggable="false"></div>
          <button type="button" class="tt-live-sound" id="ttLiveSoundBtn" aria-pressed="false" aria-label="타이틀 영상 소리 켜기" title="타이틀 영상 소리 켜기"><span class="tt-live-sound-ico" id="ttLiveSoundIco" aria-hidden="true">🔇</span><span class="tt-live-sound-txt" id="ttLiveSoundTxt">소리 켜기</span></button>
          <div class="tt-live-actions" role="group" aria-label="빠른 시작">
            <div class="tt-live-row">
              <button type="button" class="tt-live-cta tt-live-cta-create" id="ttCreateBtn" aria-label="방 만들기 — 4자리 코드로 친구 초대"><span class="tt-live-cta-main">방 만들기</span><small class="tt-live-cta-sub">4자리 코드로 친구 초대</small></button>
              <button type="button" class="tt-live-cta tt-live-cta-quick" id="ttQuickBtn" aria-label="빠른 입장 — 새 공개 방 만들기"><span class="tt-live-cta-main"><span aria-hidden="true">⚡</span> 빠른 입장</span><small class="tt-live-cta-sub" id="ttQuickHint">새 공개 방 만들기</small></button>
            </div>
            <button type="button" class="tt-live-cta tt-live-cta-solo" id="ttSoloBtn" aria-label="혼자서 AI와 바로 하기"><span class="tt-live-cta-main"><span class="tt-solo-ico" aria-hidden="true">🤖</span> 혼자서 AI와 바로 하기</span></button>
          </div>
        </div>
        <div class="tt-live-extras">
          <div class="tt-live-extras-head"><span aria-hidden="true">🧳</span> 열려 있는 방 · 방 코드 입장 · 닉네임</div>
          <div class="tt-landing-btns">
            <div class="tt-open-rooms" id="ttOpenRooms">
              <div class="tt-open-head"><span class="tt-open-heading">🏠 열려 있는 방 (<b id="ttOpenCount">0</b>)</span><span class="tt-open-live connecting" id="ttOpenLive">🟡 연결 중…</span></div>
              <div class="tt-open-list" id="ttOpenList"><div class="tt-open-empty"><span class="tt-open-empty-art" aria-hidden="true">🏘️</span><span class="tt-open-empty-txt">아직 열린 방이 없어요! <br>첫 방을 만들어 보세요!</span></div></div>
            </div>
            <div class="tt-join-row">
              <div class="tt-code-field" id="ttCodeField">
                <span class="tt-code-hint" id="ttCodeHint">방 코드 4자리 입력</span>
                <span class="tt-code-slots" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
                <input type="text" id="ttJoinCode" class="tt-code-input" maxlength="4" placeholder=" " aria-label="방 코드 4자리" autocomplete="off" autocapitalize="characters" spellcheck="false">
              </div>
              <button type="button" class="tt-btn tt-btn-blue tt-join-btn" id="ttJoinBtn"><span aria-hidden="true">🚪</span> 방 참가하기</button>
            </div>
            ${nickPanelHtml("landing", "ttNickLandingInput")}
            <p class="tt-landing-err" id="ttLandingErr"></p>
          </div>
        </div>
      </div>`;

    $("ttView").appendChild(landing);
    try { LandingHero.init(); } catch {}

    const lobby = document.createElement("section");
    lobby.className = "tt-pane tt-lobby"; lobby.id = "ttPaneLobby";
    lobby.innerHTML = `
      <div class="tt-lobby-hero"><img src="/traveltown/board-banner.webp?v=78" width="1085" height="242" alt="트래블타운 세계여행 보드게임" draggable="false"></div>
      <div class="tt-room-bar">
        <div class="tt-room-code-wrap">
          <span class="tt-room-lbl">방 코드</span>
          <span class="tt-room-code-boxes" id="ttRoomCodeBoxes" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
          <b class="tt-room-code tt-sr-only" id="ttRoomCode">----</b>
          <button type="button" class="tt-rc-icon" id="ttCopyCodeBtn" aria-label="방 코드 복사" title="방 코드 복사">${ICO_COPY}</button>
          <button type="button" class="tt-rc-icon" id="ttShareBtn" aria-label="초대 링크 공유" title="초대 링크 공유">${ICO_SHARE}</button>
        </div>
        <button type="button" class="tt-btn tt-btn-gold tt-btn-sm tt-invite-pill" id="ttCopyInviteBtn"><span aria-hidden="true">🔗</span> 초대 링크 복사</button>
      </div>
      <div class="tt-invite-url" id="ttInviteUrl"></div>
      <div class="tt-seats" id="ttSeats"></div>
      <div class="tt-lobby-scroll" id="ttLobbyScroll">
        <div class="tt-sec-head">
          <div class="tt-sec-title"><span class="tt-sec-chip"><span aria-hidden="true">👤</span> 캐릭터 선택</span><small>꾹 누르면 능력치를 볼 수 있어요!</small></div>
          <div class="tt-sec-actions">
            <button type="button" class="tt-char-random-btn" id="ttCharRandomBtn" aria-label="랜덤 캐릭터 선택" title="랜덤으로 캐릭터 고르기"><span aria-hidden="true">🎲</span> 랜덤</button>
            <button type="button" class="tt-char-detail-btn" id="ttCharDetailBtn"><span aria-hidden="true">📖</span> 캐릭터 상세 보기</button>
          </div>
        </div>
        <div class="tt-char-grid" id="ttCharGrid"></div>
        ${nickPanelHtml("lobby", "ttNickInput")}
        <div class="tt-settings-card">
          <span class="tt-set-orn" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
          <div class="tt-settings-title tt-set-badge"><span class="tt-set-gear" aria-hidden="true">⚙️</span> 방 설정</div>
          <span class="tt-set-gears" aria-hidden="true"><svg class="g1" viewBox="0 0 24 24" width="17" height="17"><defs><linearGradient id="ttSetGearGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe8a8"/><stop offset=".45" stop-color="#c8964a"/><stop offset="1" stop-color="#6f4618"/></linearGradient></defs><path fill="url(#ttSetGearGold)" fill-rule="evenodd" stroke="#4a2d10" stroke-width=".8" d="M9.78 4.0 L10.06 0.97 L13.94 0.97 L14.22 4.0 L16.09 4.78 L18.42 2.83 L21.17 5.58 L19.22 7.91 L20.0 9.78 L23.03 10.06 L23.03 13.94 L20.0 14.22 L19.22 16.09 L21.17 18.42 L18.42 21.17 L16.09 19.22 L14.22 20.0 L13.94 23.03 L10.06 23.03 L9.78 20.0 L7.91 19.22 L5.58 21.17 L2.83 18.42 L4.78 16.09 L4.0 14.22 L0.97 13.94 L0.97 10.06 L4.0 9.78 L4.78 7.91 L2.83 5.58 L5.58 2.83 L7.91 4.78 Z M15.6 12 A3.6 3.6 0 1 0 8.4 12 A3.6 3.6 0 1 0 15.6 12 Z"/></svg><svg class="g2" viewBox="0 0 24 24" width="12" height="12"><path fill="url(#ttSetGearGold)" fill-rule="evenodd" stroke="#4a2d10" stroke-width=".9" d="M9.78 4.0 L10.06 0.97 L13.94 0.97 L14.22 4.0 L16.09 4.78 L18.42 2.83 L21.17 5.58 L19.22 7.91 L20.0 9.78 L23.03 10.06 L23.03 13.94 L20.0 14.22 L19.22 16.09 L21.17 18.42 L18.42 21.17 L16.09 19.22 L14.22 20.0 L13.94 23.03 L10.06 23.03 L9.78 20.0 L7.91 19.22 L5.58 21.17 L2.83 18.42 L4.78 16.09 L4.0 14.22 L0.97 13.94 L0.97 10.06 L4.0 9.78 L4.78 7.91 L2.83 5.58 L5.58 2.83 L7.91 4.78 Z M15.6 12 A3.6 3.6 0 1 0 8.4 12 A3.6 3.6 0 1 0 15.6 12 Z"/></svg></span>
          <div class="tt-set-art" aria-hidden="true"><img src="/traveltown/img/lobby-room-settings-art.webp?v=117" width="900" height="536" alt="" draggable="false"></div>
          <div class="tt-settings" id="ttSettings"></div>
        </div>
        <p class="tt-lobby-note" id="ttLobbyNote"></p>
      </div>
      <div class="tt-lobby-actions" id="ttLobbyActions"></div>
      <div class="tt-lobby-footer" aria-hidden="true"><img src="/traveltown/lobby-footer.webp?v=78" width="820" height="75" alt="" draggable="false"></div>`;
    $("ttView").appendChild(lobby);

    const game = document.createElement("section");
    game.className = "tt-pane tt-game"; game.id = "ttPaneGame";
    game.innerHTML = `
      <div class="tt-hud" id="ttHud"></div>
      <div class="tt-owned-grid" id="ttOwnedGrid" aria-label="보유 땅"></div>
      <div class="tt-hero-banner" id="ttHeroBanner"><img src="/traveltown/board-banner.webp" alt="트래블타운 세계여행 보드게임" draggable="false"></div>
      <div class="tt-board-wrap" id="ttBoardWrap"></div>`;
    $("ttView").appendChild(game);

    $("ttCreateBtn").onclick = () => { SFX.unlock(); createRoom(); };
    $("ttQuickBtn").onclick = () => { SFX.unlock(); quickMatch(); };
    /* v8.9 — iPhone Safari: 첫 터치/포인터 입력에서 WebAudio 컨텍스트를 확실히 깨워 둔다 */
    const unlockAudioOnce = () => { try { SFX.unlock(); } catch (e) {} };
    win.addEventListener("touchstart", unlockAudioOnce, { passive: true, once: true });
    win.addEventListener("pointerdown", unlockAudioOnce, { once: true });
    $("ttOpenList").addEventListener("click", (e) => {
      const b = e.target.closest("[data-join]"); if (!b || b.disabled) return;
      SFX.unlock();
      showToast("🚪 " + b.dataset.join + " 방에 입장!");
      saveNick();
      joinRoom(b.dataset.join);
    });
    $("ttJoinBtn").onclick = () => { SFX.unlock(); const c = $("ttJoinCode").value; const nn = myNick; saveNick(); joinRoom(c); };
    $("ttJoinCode").addEventListener("keydown", (e) => { if (e.key === "Enter") $("ttJoinBtn").click(); });
    $("ttJoinCode").addEventListener("input", (e) => { e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4); syncCodeField(); });
    $("ttJoinCode").addEventListener("focus", () => { $("ttCodeField") && $("ttCodeField").classList.add("focus"); });
    $("ttJoinCode").addEventListener("blur", () => { $("ttCodeField") && $("ttCodeField").classList.remove("focus"); });
    $("ttSoloBtn").onclick = () => { SFX.unlock(); goLocalSolo(); };

    $("ttCopyInviteBtn").onclick = copyInvite;
    /* v9.3 — 게임 하단 클립보드(일지) 버튼 제거: 로비의 초대 링크 복사 버튼은 그대로 유지 */
    /* v7.8 — 방 코드 복사 · 공유 · 캐릭터 상세 보기 · 빈 자리 초대 */
    const copyCodeBtn = $("ttCopyCodeBtn");
    if (copyCodeBtn) copyCodeBtn.onclick = copyRoomCode;
    const shareBtn = $("ttShareBtn");
    if (shareBtn) shareBtn.onclick = shareInvite;
    const charDetailBtn = $("ttCharDetailBtn");
    if (charDetailBtn) charDetailBtn.onclick = () => showCharDetail();
    /* v10.0 — 🎲 랜덤 캐릭터 선택 버튼 */
    const charRandomBtn = $("ttCharRandomBtn");
    if (charRandomBtn) charRandomBtn.onclick = () => { randomPickChar(); };
    $("ttSeats").addEventListener("click", (e) => { if (e.target.closest(".tt-seat.empty")) { SFX.unlock(); copyInvite(); } });
    Warp.init();

    bindNickPanel("landing", "ttNickLandingInput");
    bindNickPanel("lobby", "ttNickInput");
    syncNickUI(true);
    syncCodeField();

    /* v10.0 — 캐릭터 카드 꾹 누르기(450ms 롱프레스) → 능력치 상세 팝업 · 짧은 탭은 v9.9 그대로 선택+select_01 */
    const charGridEl = $("ttCharGrid");
    charGridEl.addEventListener("pointerdown", onCharGridPointerDown);
    charGridEl.addEventListener("pointermove", onCharGridPointerMove);
    charGridEl.addEventListener("pointerup", onCharGridPointerEnd);
    charGridEl.addEventListener("pointercancel", onCharGridPointerEnd);
    charGridEl.addEventListener("contextmenu", (e) => { if (e.target.closest && e.target.closest(".tt-char")) e.preventDefault(); });
    charGridEl.addEventListener("click", (e) => {
      const b = e.target.closest(".tt-char"); if (!b) return;
      const cid = b.dataset.char;
      /* 꾹 눌러 상세 팝업이 열린 직후의 click 은 무시 — 중복 선택·인사 방지 */
      if (charLpIsSuppressing(cid)) { charLpSuppressUntil = 0; charLpSuppressChar = ""; e.preventDefault(); e.stopPropagation(); return; }
      SFX.unlock();
      /* v9.9 — 고르기 전에도 이 캐릭터 저 캐릭터 누를 때마다 그 캐릭터 고유 인사(select_01)를 즉시 재생(이전 재생 정지 · 쿨다운/상태 변경 조건 없음!) */
      playSelectVoice(cid);
      pickChar(cid);
    });
    $("ttSettings").addEventListener("click", (e) => {
      const b = e.target.closest("button[data-key]"); if (!b) return;
      const v = b.dataset.val; setSetting(b.dataset.key, b.dataset.key === "maxPlayers" ? Number(v) : v);
    });
    $("ttLobbyActions").addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      SFX.unlock();
      const id = b.id;
      if (id === "ttFillBotsBtn") fillBots();
      else if (id === "ttStartBtn") startGame();
      else if (id === "ttLeaveBtn") leaveRoom();
      else if (id === "ttRetryJoinBtn") joinRoom(roomCode);
      else if (id === "ttFallbackSoloBtn") goLocalSolo();
    });
    /* v9.6 — 하단 푸른 바 제거: 주사위 버튼은 보드 중앙(.tt-center-ctl) 안에 생성되므로 아래 위임 핸들러로 처리 */
    /* v9.7 — 내 차례엔 실사 버튼(#ttPressBtn), 다른 차례엔 슬림 알약(#ttRollBtn) */
    $("ttPaneGame").addEventListener("click", (e) => {
      const ub = e.target.closest && e.target.closest("#ttUltBtn");
      if (ub && !ub.hidden) { SFX.unlock(); guiAction({ type: "ult" }); return; }
      const pb = e.target.closest && e.target.closest("#ttPressBtn");
      if (pb && !pb.disabled) { SFX.unlock(); triggerPressRoll(); return; }
      const rb = e.target.closest && e.target.closest("#ttRollBtn");
      if (rb && !rb.disabled) { SFX.unlock(); guiAction({ type: "roll" }); }
    });
    $("ttBoardWrap").addEventListener("click", (e) => { if (e.target.closest(".tt-board")) SFX.unlock(); });
    const ultSkipBtn = $("ttUltSkip");
    if (ultSkipBtn) ultSkipBtn.addEventListener("click", () => { if (ultSkipBtn.hidden) return; SFX.unlock(); guiAction({ type: "skipUlt" }); });
    /* v10.8 — 세계여행 컷인: 어디를 탭하거나 건너뛰기 버튼을 누르면 즉시 닫기 */
    const cutinEl = $("ttCutin");
    if (cutinEl) cutinEl.addEventListener("click", () => { if (!cutinOpen) return; SFX.unlock(); travelCutinHide(true); });
    /* v11.2 — ☄️ 메테오 컷인: 화면 어디를 탭하거나 건너뛰기 버튼을 누르면 즉시 스킵 */
    const meteorEl = $("ttMeteorCutin");
    if (meteorEl) meteorEl.addEventListener("click", () => { if (!meteorCutinOpen) return; SFX.unlock(); meteorCutinClose(true); });
    /* v12.2 — 🛡️ 배리어 컷인: 화면 어디를 탭하거나 건너뛰기 버튼을 누르면 즉시 스킵 */
    const barrierEl = $("ttBarrierCutin");
    if (barrierEl) barrierEl.addEventListener("click", () => { if (!barrierCutinOpen) return; SFX.unlock(); barrierCutinClose(true); });

    $("ttModal").addEventListener("click", (e) => {
      const b = e.target.closest("button[data-act]"); if (!b) return;
      const act = b.dataset.act;
      SFX.unlock();
      /* v11.4 — 모달 버튼(도시 선택 · 취소 등)을 누르는 순간 세계여행 카운트다운·째깍 정지 */
      try { stopWorldTimer("click:" + act); } catch (e2) {}
      if (act === "charDetailClose") { $("ttModal").hidden = true; lastModalKey = ""; charDetailFocus = ""; }
      else if (act === "again") { backToLobby(); }
      else if (act === "leave") { leaveRoom(); }
      else if (act === "skipReaction") { guiAction({ type: "skipReaction" }); }
      else if (b.dataset.tile != null) guiAction({ type: b.dataset.type, tile: Number(b.dataset.tile) });
      else if (b.dataset.option) guiAction({ type: "choice", option: b.dataset.option });
      else guiAction({ type: act });
    });
    $("ttReact").addEventListener("click", (e) => {
      const b = e.target.closest("button[data-act]"); if (!b) return;
      SFX.unlock();
      if (b.dataset.act === "skipReaction") guiAction({ type: "skipReaction" });
    });
    $("ttLevelUp").addEventListener("click", (e) => {
      /* v7.5 — 레벨 업 축하 오버레이: 0.6초 후 버튼·오버레이 아무 곳이나 눌러 건너뛰기 */
      SFX.unlock();
      guiAction({ type: "skipLevelUp" });
    });

    /* v9.8 — 🏦 담보 대출 버튼·모달 · 🎯 주사위 숫자 지정권 선택기 */
    const loanBtnEl = $("ttLoanBtn");
    if (loanBtnEl) loanBtnEl.onclick = () => { SFX.unlock(); loanOpen = !loanOpen; lastLoanHtml = ""; renderLoanModal(); };
    const loanEl = $("ttLoan");
    if (loanEl) loanEl.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-loan-act]"); if (!b) return;
      SFX.unlock();
      const act = b.dataset.loanAct;
      if (act === "close") { loanOpen = false; lastLoanHtml = ""; renderLoanModal(); return; }
      if (act === "loan" || act === "repay") {
        const tile = Number(b.dataset.tile);
        const me = myPlayer();
        if (act === "repay") {
          const c = G && G.tiles[tile] ? G.tiles[tile].collateral : null;
          if (!c || !me || me.money < c.repay) { showToast("💸 상환 자금이 부족해요"); return; }
        }
        guiAction({ type: act, tile: tile });
      }
    });
    const dpkEl = $("ttDicePick");
    if (dpkEl) dpkEl.addEventListener("click", (e) => {
      const num = e.target.closest("button[data-dp]");
      if (num) {
        SFX.unlock();
        const v = Number(num.dataset.val) || 0;
        if (num.dataset.dp === "d1") dicePickSel.d1 = v; else dicePickSel.d2 = v;
        renderDicePick();
        return;
      }
      if (e.target.closest("#ttDicePickGo")) {
        if (dicePickSel.d1 && dicePickSel.d2) { SFX.unlock(); guiAction({ type: "roll", pick: { d1: dicePickSel.d1, d2: dicePickSel.d2 } }); }
        return;
      }
      if (e.target.closest("#ttDicePickAuto")) {
        SFX.unlock();
        const me = myPlayer(); if (!me) return;
        const pick = botDicePick(me);
        dicePickSel.d1 = pick.d1; dicePickSel.d2 = pick.d2;
        renderDicePick();
        guiAction({ type: "roll", pick: pick });
      }
    });

    win.addEventListener("pointerdown", () => SFX.unlock(), { capture: true, passive: true });

    /* v7.7 — 🎵 BGM 1탭 끄기/켜기 · ▾ 볼륨 팝오버 · 뽁뽁! 버튼 클릭 효과음 */
    $("ttBgmBtn").addEventListener("click", (e) => { e.stopPropagation(); Bgm.toggle(); });
    $("ttBgmOpenBtn").addEventListener("click", (e) => { e.stopPropagation(); toggleBgmPop(); });
    $("ttBgmToggle").addEventListener("click", (e) => { e.stopPropagation(); Bgm.toggle(); });
    const bgmRange = $("ttBgmRange");
    bgmRange.addEventListener("input", () => {
      const v = Number(bgmRange.value);
      if (Bgm.state().muted && v > 0) Bgm.setMuted(false);
      Bgm.setVolume(v / 100);
    });
    bgmRange.addEventListener("change", () => { Bgm.setVolume(Number(bgmRange.value) / 100); });
    win.addEventListener("pointerdown", (e) => { if (!e.target.closest || !e.target.closest("#ttBgmWrap")) closeBgmPop(); }, true);
    window.addEventListener("keydown", (e) => { if (e.key === "Escape") closeBgmPop(); });
    /* 메뉴·로비·닉네임 알약·방 목록 등 모든 버튼에 귀여운 '뽁!' — BGM 꺼짐과 무관(전역 소리 끔만 존중) */
    app.addEventListener("click", (e) => {
      const b = e.target.closest && e.target.closest("button");
      if (!b || b.disabled) return;
      if (b.classList && b.classList.contains("tt-press-btn")) return;   /* v9.7 — 실사 버튼은 딸깍! 실제 클릭음만 */
      /* v10.0 — 캐릭터 카드 꾹 누르기 직후의 click 은 뽁 소리도 내지 않는다 */
      if (b.classList && b.classList.contains("tt-char") && charLpIsSuppressing(b.dataset.char || "")) return;
      SFX.unlock();
      SFX.play("pop");
    }, true);
    Bgm.updateUI();
    fitLandingClass();
    try {
      if (window.ResizeObserver) {
        const ro = new ResizeObserver(() => fitLandingClass());
        ro.observe($("ttView"));
        const scEl = document.querySelector(".tt-landing-scroll"); if (scEl) ro.observe(scEl);
        const btnsEl = document.querySelector(".tt-landing-btns"); if (btnsEl) ro.observe(btnsEl);
        const heroVidEl = $("ttHeroVideo");
        if (heroVidEl) {
          heroVidEl.addEventListener("loadedmetadata", () => { try { fitLandingClass(); } catch {} });
          heroVidEl.addEventListener("loadeddata", () => { try { fitLandingClass(); } catch {} });
          if (heroVidEl.readyState >= 1) setTimeout(() => { try { fitLandingClass(); } catch {} }, 60);
        }
      }
    } catch {}
    window.addEventListener("resize", fitLandingClass);
    window.addEventListener("resize", fitBoard);
    window.addEventListener("orientationchange", () => setTimeout(() => { try { fitLandingClass(); } catch {} try { fitBoard(); } catch {} }, 80));

    window.addEventListener("keydown", (e) => {
      if (!win.classList.contains("open") || !G) return;
      if (document.activeElement && ["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) return;
      const rb = $("ttRollBtn"); const pb = $("ttPressBtn");
      if (e.key === " " && ((pb && !pb.closest("[hidden]") && !pb.disabled) || (rb && !rb.disabled))) { e.preventDefault(); (pb && !pb.closest("[hidden]") ? pb : rb).click(); }
    });
    /* v8.2 — 감정 프레임 애니메이션(EmotionAnim) 시작 + 54장 사전 로드 */
    try { EmotionAnim.start(); } catch (e) {}
    /* v9.2 — 6인 3D 희·노·애·락 원형 초상화 24장 사전 로드 */
    try { Portraits.preload(); } catch (e) {}
    /* v8.6 — 지후·하나·다니엘 투명 누끼 스프라이트(SpriteAnim) 시작 + 14장 시트 사전 로드/decode */
    try { SpriteAnim.start(); } catch (e) {}
  }

  /* ---------- 랜딩 ---------- */
  /* v7.6 — 4칸 방 코드 입력: 투명 input과 미러링되는 4개 슬롯 + 힌트 문구 */
  function syncCodeField() {
    const inp = $("ttJoinCode"), field = $("ttCodeField");
    if (!inp || !field) return;
    const v = String(inp.value || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4);
    field.classList.toggle("has-val", !!v);
    field.querySelectorAll(".tt-code-slots i").forEach((slot, i) => {
      slot.textContent = v[i] || "";
      slot.classList.toggle("on", !!v[i]);
    });
  }
  function renderLanding() {
    const err = $("ttLandingErr");
    if (err) err.textContent = lobbyError || "";
    const jc = $("ttJoinCode");
    if (jc && !jc.value && roomCode) jc.value = roomCode;
    syncCodeField();
    syncNickUI();
    updateConnBadge();
    updateLobbyIndicator();
    try { fitLandingClass(); } catch {}
  }

  /* ---------- 로비 ---------- */
  function renderLobby() {
    if (!L) return;
    const rcTxt = String(roomCode || L.code || "----");
    $("ttRoomCode").textContent = rcTxt;
    syncRoomCodeBoxes(rcTxt);
    const iu = $("ttInviteUrl");
    iu.textContent = mode === "guest" ? "초대 링크로 친구를 부르세요" : inviteUrl();
    const nick = $("ttNickInput");
    if (nick && document.activeElement !== nick) nick.value = myNick;
    syncNickUI();

    const seatsEl = $("ttSeats");
    const max = L.settings ? L.settings.maxPlayers : 4;
    let sh = "";
    for (let k = 0; k < max; k++) {
      const s = L.seats[k];
      if (s) {
        const c = CHARS[s.charId];
        sh += `<div class="tt-seat ${s.isHost ? "host" : ""} ${s.isBot ? "bot" : ""} ${s.id === myId ? "me" : ""}" data-seat="${escapeHtml(s.id)}">
          ${s.isHost ? `<span class="tt-seat-crown" aria-hidden="true">👑</span>` : ""}
          <div class="tt-seat-av${lobbySpriteChar(s.charId) ? " jihu-av" : ""}" style="--pc:${c ? c.color : "#9aa7bb"}">${s.charId ? (lobbySpriteChar(s.charId) ? charCanvasHtml(s.charId, "idle", { t0: 0, where: "seat", aria: CHARS[s.charId].name }) : `<img src="${lobbyAvatarSrc(s.charId)}" alt="" draggable="false">`) : `<span>?</span>`}</div>
          <div class="tt-seat-name">${escapeHtml(s.name || "여행자")}</div>
          <div class="tt-seat-tag">${s.isHost ? "👑 방장" : s.isBot ? "🤖 AI" : s.id === myId ? "나" : (s.online === false ? "오프라인" : "참가자")}</div>
        </div>`;
      } else {
        sh += `<div class="tt-seat empty" data-invite="1" title="누르면 초대 링크 복사"><div class="tt-seat-plus" aria-hidden="true">＋</div><div class="tt-seat-empty-t">빈 자리</div><div class="tt-seat-empty-s">친구 초대</div></div>`;
      }
    }
    seatsEl.innerHTML = sh;

    const grid = $("ttCharGrid");
    const seatMe = mySeat();
    let gh = "";
    CHAR_ORDER.forEach((cid) => {
      const c = CHARS[cid];
      const holder = seatOfChar(cid);
      const mine = (seatMe && seatMe.charId === cid) || (!seatMe && myChar === cid);
      const takenByOther = holder && !(seatMe && holder.id === seatMe.id);
      gh += `<button type="button" class="tt-char ${mine ? "sel" : ""} ${takenByOther ? "taken" : ""}" data-char="${cid}" style="--cc:${c.color}">
        <span class="tt-char-av${lobbySpriteChar(cid) ? " jihu-av" : ""}">${lobbySpriteChar(cid) ? charCanvasHtml(cid, "idle", { t0: 0, where: "select", aria: CHARS[cid].name }) : `<img src="${lobbyAvatarSrc(cid)}" alt="">`}</span>
        <span class="tt-char-info">
          <span class="tt-char-name">${c.name}${c.en ? ` <small>${c.en}</small>` : ""}<em>${c.role}</em></span>
          <span class="tt-char-stats">${STAT_KEYS.map((k) => `<i title="${STAT_LABEL[k]} ${c.stats[k]}">${STAT_ICON[k]}${c.stats[k]}</i>`).join("")}</span>
        </span>
        ${mine ? `<span class="tt-char-check">✓</span>` : ""}
        ${takenByOther ? `<span class="tt-char-taken">${escapeHtml(holder.name || "선택됨")}</span>` : ""}
      </button>`;
    });
    grid.innerHTML = gh;

    const isHost = mode === "host" || mode === "local";
    const set = L.settings;
    const seg = (key, val, label, active, dis) => `<button type="button" class="tt-set-opt ${active ? "on" : ""}" data-key="${key}" data-val="${val}" ${dis ? "disabled" : ""}>${label}</button>`;
    $("ttSettings").innerHTML = `
      <div class="tt-set-row"><span class="tt-set-lbl">🏠 방 공개</span><div class="tt-seg">${seg("isPublic", "1", "🏠 공개", L.isPublic !== false, mode !== "host")}${seg("isPublic", "0", "🔒 비공개", L.isPublic === false, mode !== "host")}</div></div>
      <div class="tt-set-row"><span class="tt-set-lbl">👥 인원</span><div class="tt-seg">${[2, 3, 4].map((n) => seg("maxPlayers", n, n + "인", set.maxPlayers === n, !isHost)).join("")}</div></div>
      <div class="tt-set-row"><span class="tt-set-lbl">🤖 AI 난이도</span><div class="tt-seg">${["easy", "normal", "hard"].map((d) => seg("difficulty", d, DIFF_LABEL[d], set.difficulty === d, !isHost)).join("")}</div></div>
      <div class="tt-set-row"><span class="tt-set-lbl">⏱ 게임 시간</span><div class="tt-seg">${["short", "basic", "endless"].map((l) => seg("length", l, l === "short" ? "15턴" : l === "basic" ? "25턴" : "끝장전", set.length === l, !isHost)).join("")}</div></div>`;

    const note = $("ttLobbyNote");
    const actions = $("ttLobbyActions");
    if (mode === "guest") {
      if (lobbyError) {
        note.textContent = "⚠️ " + lobbyError;
        actions.innerHTML = `<button type="button" class="tt-btn tt-btn-blue" id="ttRetryJoinBtn"><span aria-hidden="true">🔄</span> 다시 찾기</button><button type="button" class="tt-btn tt-btn-green" id="ttFallbackSoloBtn"><span aria-hidden="true">🤖</span> 로컬 AI로 시작</button><button type="button" class="tt-btn tt-btn-ghost2" id="ttLeaveBtn"><span aria-hidden="true">🚪</span> 나가기</button>`;
      } else {
        note.textContent = !L.seats.some((s) => s.id === myId) ? "호스트에게 입장 요청 중…" : !hostSeen ? "🟠 호스트 연결을 기다리는 중…" : "✅ 입장 완료! 캐릭터를 고르고 호스트의 시작을 기다리세요.";
        actions.innerHTML = `<div class="tt-wait-start">⏳ 호스트가 [게임 시작]을 누르면 출발합니다</div><button type="button" class="tt-btn tt-btn-ghost2" id="ttLeaveBtn"><span aria-hidden="true">🚪</span> 방 나가기</button>`;
      }
    } else {
      note.textContent = L.seats.length < 2 ? "친구를 초대하거나 [AI 봇 채우기]로 봇과 함께 출발하세요!" : `${L.seats.length}명 준비 완료! [게임 시작]을 누르세요.`;
      actions.innerHTML = `<button type="button" class="tt-btn tt-btn-blue" id="ttFillBotsBtn"><span aria-hidden="true">🤖</span> AI 봇 채우기</button><button type="button" class="tt-btn tt-btn-gold tt-btn-start" id="ttStartBtn" ${L.seats.length < 2 ? "disabled" : ""}><span class="tt-start-spark" aria-hidden="true">✦</span><span>▶ 게임 시작</span><span class="tt-start-spark" aria-hidden="true">✦</span></button><button type="button" class="tt-btn tt-btn-ghost2" id="ttLeaveBtn"><span aria-hidden="true">🚪</span> 방 나가기</button>`;
    }
    updateConnBadge();
  }

  function escapeHtml(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch])); }

  /* ---------- 게임 화면 ---------- */
  function gameKey() { return G ? [G.room, G.startedAt || 0, G.order.join(",")].join("|") : ""; }

  /* v7.3 — 왕실 금빛×네이비 주사위 눈금면 (실녹음·롤링 GIF와 같은 재질: 금테 + 흰 면 + 남색 옆면 + 파란 보석) */
  const ROYAL_DEFS_SVG = `<svg width="0" height="0" style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true" focusable="false"><defs>
    <linearGradient id="ttGoldGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff2b0"/><stop offset=".26" stop-color="#ffd45a"/><stop offset=".56" stop-color="#d9991f"/><stop offset=".8" stop-color="#f7c64a"/><stop offset="1" stop-color="#9a6410"/></linearGradient>
    <linearGradient id="ttFaceGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#f6f4f8"/><stop offset="1" stop-color="#dcd9e4"/></linearGradient>
    <radialGradient id="ttPipGrad" cx=".42" cy=".34" r=".74"><stop offset="0" stop-color="#62709c"/><stop offset=".36" stop-color="#1c2444"/><stop offset=".78" stop-color="#0a0e22"/><stop offset="1" stop-color="#04060e"/></radialGradient>
    <linearGradient id="ttNavyGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f4f82"/><stop offset=".45" stop-color="#1c2545"/><stop offset="1" stop-color="#0d1228"/></linearGradient>
    <radialGradient id="ttGemGrad" cx=".36" cy=".3" r=".82"><stop offset="0" stop-color="#c4efff"/><stop offset=".45" stop-color="#3fa2f5"/><stop offset="1" stop-color="#1648a8"/></radialGradient>
  </defs></svg>`;
  const ROYAL_PIPS = {
    1: [[32, 29.5]],
    2: [[19.5, 17.5], [44.5, 41.5]],
    3: [[19.5, 17.5], [32, 29.5], [44.5, 41.5]],
    4: [[19.5, 17.5], [44.5, 17.5], [19.5, 41.5], [44.5, 41.5]],
    5: [[19.5, 17.5], [44.5, 17.5], [32, 29.5], [19.5, 41.5], [44.5, 41.5]],
    6: [[19.5, 16.8], [44.5, 16.8], [19.5, 29.5], [44.5, 29.5], [19.5, 42.2], [44.5, 42.2]],
  };
  const ROYAL_EMBLEM = {
    crown: `<g transform="translate(32,60.2)"><path d="M-6.6 2.2 L-6.6 -2.4 L-3.2 -0.7 L0 -4.7 L3.2 -0.7 L6.6 -2.4 L6.6 2.2 Z" fill="url(#ttGoldGrad)" stroke="#6d4508" stroke-width="0.7" stroke-linejoin="round"/><rect x="-6.6" y="2.8" width="13.2" height="1.7" rx="0.7" fill="#ffd75e" stroke="#6d4508" stroke-width="0.5"/></g>`,
    star: `<polygon points="32,55.9 33.2,58.8 36.3,59 33.9,61 34.6,64 32,62.4 29.4,64 30.1,61 27.7,59 30.8,58.8" fill="url(#ttGoldGrad)" stroke="#6d4508" stroke-width="0.7" stroke-linejoin="round"/>`,
  };
  function royalGem(cx, cy) {
    return `<g transform="translate(${cx},${cy}) rotate(45)"><rect x="-2.9" y="-2.9" width="5.8" height="5.8" rx="1.5" fill="url(#ttGemGrad)" stroke="#1d4f9e" stroke-width="0.9"/></g><circle cx="${cx - 0.9}" cy="${cy - 1}" r="0.95" fill="#eaf8ff" opacity=".92"/>`;
  }
  function royalDieSvg(v, emblem) {
    const val = Number(v) || 0;
    const pips = ROYAL_PIPS[val] || [];
    const pipHtml = pips.map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="4.7" fill="url(#ttPipGrad)"/><circle cx="${p[0] - 1.5}" cy="${p[1] - 1.65}" r="1.25" fill="#fff" opacity=".78"/>`).join("");
    const q = val ? "" : `<text x="32" y="39" text-anchor="middle" font-size="25" font-weight="900" fill="#9aa3c4" font-family="Arial,Helvetica,sans-serif">?</text>`;
    return `<svg class="tt-royal-svg" viewBox="0 0 64 72" aria-hidden="true">
      <rect x="1.6" y="1.6" width="60.8" height="68.8" rx="13" fill="url(#ttGoldGrad)" stroke="#6d4508" stroke-width="2.2"/>
      <rect x="4.6" y="4.6" width="54.8" height="62.8" rx="10.4" fill="none" stroke="#fff6c8" stroke-width="1" opacity=".65"/>
      <rect x="7.2" y="7.2" width="49.6" height="45.2" rx="8" fill="url(#ttFaceGrad)" stroke="#bdb4c8" stroke-width="1.3"/>
      <ellipse cx="21" cy="14" rx="12" ry="4.4" fill="#fff" opacity=".8" transform="rotate(-14 21 14)"/>
      ${pipHtml}${q}
      ${royalGem(8.6, 8.6)}${royalGem(55.4, 8.6)}${royalGem(8.6, 50.4)}${royalGem(55.4, 50.4)}
      <rect x="7.2" y="54.8" width="49.6" height="11.4" rx="5" fill="url(#ttNavyGrad)" stroke="#e6b13c" stroke-width="1.4"/>
      ${ROYAL_EMBLEM[emblem] || ROYAL_EMBLEM.crown}
    </svg>`;
  }

  /* v10.4 — 60fps 진짜 CSS 3D 정육면체 주사위 (구 누끼 주사위 시트 의존성 0)
     · 62×62×62 큐브 2개: perspective 720px · transform-style preserve-3d · 6면 translateZ(31px) 정확 조립
     · 1~6 카지노 정식 눈 배치(1 = 큼직한 루비 레드 · 2~6 = 딥 사파이어/에보니 오목 인셋) · 크림-진주 베벨 + 브러시드 골드 테두리
     · 1.0s: 발사 → 공중 X·Y·Z 2~3바퀴 고속 회전 → 첫 착지(+14px · 60%) 순간 정확히 결과 눈이 정면 → 2단 탄성 바운스(-9→+3→0)
     · 바닥 그림자(타원형 blur)는 높이에 따라 크기·투명도 연동 · prefers-reduced-motion 존중 · seq 해시로 멀티 참가자 모두 같은 궤적 */
  const DICE_ROLL_MS = 1000;                                 /* v10.4 — 토스+2단 바운스 1.0s */
  const DICE_IMPACT_AT = 0.60;                               /* 첫 착지(+14px) 시점 = 600ms */
  const DICE_FACE_BASE = { 1: [0, 0], 2: [-90, 0], 3: [0, -90], 4: [0, 90], 5: [90, 0], 6: [0, 180] };
  const DICE_PIPS = {
    1: [[2, 2]],
    2: [[1, 1], [3, 3]],
    3: [[1, 1], [2, 2], [3, 3]],
    4: [[1, 1], [1, 3], [3, 1], [3, 3]],
    5: [[1, 1], [1, 3], [2, 2], [3, 1], [3, 3]],
    6: [[1, 1], [2, 1], [3, 1], [1, 3], [2, 3], [3, 3]],
  };
  function diceFacePips(v) {
    return (DICE_PIPS[v] || []).map(([r, c]) => `<span class="tt-pip${v === 1 ? " tt-pip-one" : ""}" style="grid-area:${r}/${c}"></span>`).join("");
  }
  function diceCubeHtml() {
    let h = "";
    for (let v = 1; v <= 6; v++) h += `<div class="tt-cube-face tt-face-f${v}" data-val="${v}" aria-hidden="true">${diceFacePips(v)}</div>`;
    return h;
  }
  let diceAnims = [];                                         /* 진행 중인 WAAPI 애니메이션(회전·호핑·그림자) */
  let diceSettleTimer = null;                                 /* v10.5 — 첫 착지 순간 결과 면만 남기는 settle 타이머 */
  let diceSpinInfo = [];                                      /* 이번 굴림의 계산된 회전 정보(검증 API용) */
  function diceSeed(seq, salt) {                              /* seq 기반 결정적 해시(멀티 참가자 모두 같은 궤적) */
    let x = (Math.imul(((seq | 0) + 0x9e3779b9) | 0, 0x27d4eb2d) ^ Math.imul((salt | 0) + 1, 0x165667b1)) >>> 0;
    x = Math.imul(x ^ (x >>> 15), 0x2c1b3c6d) >>> 0;
    x = Math.imul(x ^ (x >>> 12), 0x297a2d39) >>> 0;
    return ((x ^ (x >>> 15)) >>> 0) / 4294967296;
  }
  function diceReducedMotion() { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); }
  function cancelDiceAnims() {
    clearTimeout(diceSettleTimer); diceSettleTimer = null;
    const arr = diceAnims; diceAnims = [];
    arr.forEach((a) => { try { a.cancel(); } catch (e) {} });
  }
  function setDiceSettled(on) {
    ["ttDice1", "ttDice2"].forEach((id) => { const d = $(id); if (d) d.classList.toggle("settled", !!on); });
  }
  function diceFinalTransform(v) {
    const b = DICE_FACE_BASE[v] || DICE_FACE_BASE[1];
    return `rotateX(${b[0]}deg) rotateY(${b[1]}deg) rotateZ(0deg)`;
  }
  /* v10.4 — 검증용: 현재 큐브 회전(합성 행렬) 기준으로 정면(+Z)을 가장 똑바로 향하는 눈금면을 계산 */
  function diceFaceFront(dieEl) {
    if (!dieEl) return null;
    const cs = getComputedStyle(dieEl);
    const cube = new DOMMatrix(cs.transform && cs.transform !== "none" ? cs.transform : undefined);
    let best = null;
    dieEl.querySelectorAll(".tt-cube-face").forEach((f) => {
      const fs = getComputedStyle(f).transform;
      const m = cube.multiply(new DOMMatrix(fs && fs !== "none" ? fs : undefined));
      const o = m.transformPoint(new DOMPoint(0, 0, 0));
      const n = m.transformPoint(new DOMPoint(0, 0, 1));
      const nx = n.x - o.x, ny = n.y - o.y, nz = n.z - o.z;
      if (!best || nz > best.nz) best = { val: +f.dataset.val, nz: +nz.toFixed(4), nx: +nx.toFixed(3), ny: +ny.toFixed(3) };
    });
    return best;
  }
  function diceMatOf(el) {
    if (!el) return null;
    const t = getComputedStyle(el).transform;
    if (!t || t === "none") return { ty: 0, tx: 0, sx: 1, sy: 1, opacity: +(getComputedStyle(el).opacity) };
    const m = new DOMMatrix(t);
    return { tx: +m.m41.toFixed(2), ty: +m.m42.toFixed(2), tz: +m.m43.toFixed(2),
      sx: +(Math.hypot(m.m11, m.m12, m.m13)).toFixed(3), sy: +(Math.hypot(m.m21, m.m22, m.m23)).toFixed(3),
      opacity: +getComputedStyle(el).opacity };
  }
  function diceRotOf(dieEl) {
    if (!dieEl) return null;
    const t = getComputedStyle(dieEl).transform;
    if (!t || t === "none") return { x: 0, y: 0, z: 1 };
    const m = new DOMMatrix(t);
    const n = m.transformPoint(new DOMPoint(0, 0, 1));
    return { x: +n.x.toFixed(3), y: +n.y.toFixed(3), z: +n.z.toFixed(3) };
  }
  function animateDice3D(seq, vals) {
    cancelDiceAnims();
    const fast = !!window.__ttFast;
    const reduced = !fast && diceReducedMotion();
    const dur = fast ? 90 : DICE_ROLL_MS;
    const imp = DICE_IMPACT_AT;
    const info = [];
    for (let i = 0; i < 2; i++) {
      const val = (vals[i] >= 1 && vals[i] <= 6) ? vals[i] : 1;
      const die = $("ttDice" + (i + 1)), hop = $("ttDiceHop" + (i + 1)), sh = $("ttDiceShadow" + (i + 1));
      if (!die || !hop) continue;
      const base = DICE_FACE_BASE[val];
      die.dataset.val = String(val);
      die.classList.remove("settled");   /* v10.5 — 공중 회전 중에는 6면 모두 보이게 */
      const r = (k) => diceSeed(seq * 3 + 1, i * 17 + k);
      /* 수평 드리프트 — 공중에서 두 주사위가 좌우로 살짝 갈라졌다가 착지 */
      const drift = i === 0 ? -(5 + r(1) * 4) : (5 + r(1) * 4);
      /* 회전 — 세 축 모두 2~3바퀴 · 두 주사위가 서로 다른 속도/방향(Z축 반대) */
      const tx = 2, ty = 2, tz = i === 0 ? 2 : -2;
      const ex = 40 + r(2) * 300, ey = 40 + r(3) * 300, ez = 40 + r(4) * 300;
      const finalX = base[0] + tx * 360, finalY = base[1] + ty * 360, finalZ = tz * 360;
      const startX = finalX - tx * 360 - ex, startY = finalY - ty * 360 - ey, startZ = finalZ - tz * 360 - ez;
      const finalT = `rotateX(${finalX}deg) rotateY(${finalY}deg) rotateZ(${finalZ}deg)`;
      const startT = `rotateX(${startX}deg) rotateY(${startY}deg) rotateZ(${startZ}deg)`;
      info.push({ die: i + 1, val: val, turns: [+((tx * 360 + ex) / 360).toFixed(2), +((ty * 360 + ey) / 360).toFixed(2), +((Math.abs(tz) * 360 + ez) / 360).toFixed(2)],
        start: [+startX.toFixed(1), +startY.toFixed(1), +startZ.toFixed(1)], final: [finalX, finalY, finalZ], drift: +drift.toFixed(1) });
      /* 최종 자세를 인라인으로도 저장(페이드아웃 후 애니메이션 취소돼도 결과 눈 정면 유지) */
      die.style.transform = finalT;
      hop.style.transform = "translate(0px, 0px) scale(1)"; hop.style.opacity = "1";
      if (sh) { sh.style.transform = "translateX(-50%) scale(1)"; sh.style.opacity = ".85"; }
      if (reduced || typeof die.animate !== "function") continue;   /* prefers-reduced-motion: 정면 결과 자세로 정지 */

      /* 1) 큐브 3D 회전 — 첫 착지(imp) 순간 정확히 결과 눈이 정면에 오도록 계산·정지 */
      diceAnims.push(die.animate([
        { offset: 0, transform: startT, easing: "cubic-bezier(.22,.58,.32,1)" },
        { offset: imp, transform: finalT },
        { offset: 1, transform: finalT },
      ], { duration: dur, fill: "both" }));

      /* 2) 호핑 + 스쿼시/스트레치 — 발사 → -64px 정점 → +14px 첫 착지 → -9px → +3px → 0px */
      diceAnims.push(hop.animate([
        { offset: 0, transform: "translate(0px, 12px) scale(.58)", opacity: 0 },
        { offset: 0.06, transform: "translate(0px, 2px) scale(.86)", opacity: 1, easing: "cubic-bezier(.12,.72,.28,1)" },
        { offset: 0.27, transform: `translate(${drift.toFixed(1)}px, -64px) scale(1.08)`, opacity: 1, easing: "ease-in-out" },
        { offset: 0.34, transform: `translate(${(drift * 0.9).toFixed(1)}px, -60px) scale(1.08)`, opacity: 1, easing: "cubic-bezier(.55,.02,.82,.42)" },
        { offset: 0.52, transform: `translate(${(drift * 0.35).toFixed(1)}px, -22px) scale(1.03)`, opacity: 1, easing: "cubic-bezier(.6,.02,.85,.4)" },
        { offset: imp, transform: "translate(0px, 14px) scale(.97)", opacity: 1, easing: "cubic-bezier(.18,.72,.32,1)" },
        { offset: 0.69, transform: "translate(0px, -9px) scale(1.035)", opacity: 1, easing: "cubic-bezier(.55,0,.85,.45)" },
        { offset: 0.78, transform: "translate(0px, 3px) scale(.992)", opacity: 1, easing: "cubic-bezier(.18,.72,.32,1)" },
        { offset: 0.87, transform: "translate(0px, -1.5px) scale(1.008)", opacity: 1, easing: "cubic-bezier(.5,0,.8,.5)" },
        { offset: 0.94, transform: "translate(0px, 0px) scale(1)", opacity: 1 },
        { offset: 1, transform: "translate(0px, 0px) scale(1)", opacity: 1 },
      ], { duration: dur, fill: "both" }));

      /* 3) 바닥 그림자 — 높이 따라 크기·투명도 연동 */
      if (sh) {
        const sx = (dx) => `translateX(calc(-50% + ${dx.toFixed(1)}px))`;
        diceAnims.push(sh.animate([
          { offset: 0, transform: `${sx(0)} scale(.55)`, opacity: 0 },
          { offset: 0.06, transform: `${sx(0)} scale(.72)`, opacity: .5 },
          { offset: 0.27, transform: `${sx(drift)} scale(.54)`, opacity: .36 },
          { offset: 0.34, transform: `${sx(drift * 0.9)} scale(.56)`, opacity: .38 },
          { offset: 0.52, transform: `${sx(drift * 0.35)} scale(.82)`, opacity: .6 },
          { offset: imp, transform: `${sx(0)} scale(1.12)`, opacity: 1 },
          { offset: 0.69, transform: `${sx(0)} scale(.84)`, opacity: .6 },
          { offset: 0.78, transform: `${sx(0)} scale(1.04)`, opacity: .92 },
          { offset: 0.87, transform: `${sx(0)} scale(.97)`, opacity: .78 },
          { offset: 0.94, transform: `${sx(0)} scale(1)`, opacity: .85 },
          { offset: 1, transform: `${sx(0)} scale(1)`, opacity: .85 },
        ], { duration: dur, fill: "both" }));
      }
    }
    diceSpinInfo = info;
    /* v10.5 — 첫 착지(60%) 순간 정확히 결과 눈이 정면에 오면, 그 뒤(바운스·정지)에는 결과 면 하나만 보이게 한다 */
    if (reduced) { setDiceSettled(true); }
    else {
      clearTimeout(diceSettleTimer);
      diceSettleTimer = setTimeout(() => { diceSettleTimer = null; setDiceSettled(true); }, Math.max(0, Math.round(dur * imp)));
    }
  }
  function startDiceRollAnim() {
    clearTimeout(diceRollTimer); clearInterval(diceFrameTimer);
    clearTimeout(diceHoldTimer); clearTimeout(diceFadeTimer); diceHoldTimer = null; diceFadeTimer = null;
    cancelDiceAnims();
    const tok = ++diceFxSeq;
    diceAnimActive = true; diceAnimFrame = 0; dicePhase = "roll";
    const stage = $("ttDiceStage"); if (stage) stage.classList.add("rolling");
    const layer = $("ttDiceLayer"); if (layer) { layer.classList.add("show"); layer.classList.remove("fade", "dbl"); }
    const sum = $("ttDiceSum"); if (sum) { sum.classList.remove("show", "dbl"); sum.innerHTML = ""; }
    const ctr = $("ttCenter"); if (ctr) ctr.classList.add("dice-show");
    const seq = (G && G.dice ? G.dice.seq : 0) | 0;
    const v1 = (G && G.dice && G.dice.d1) || (1 + Math.floor(diceSeed(seq, 91) * 6));
    const v2 = (G && G.dice && G.dice.d2) || (1 + Math.floor(diceSeed(seq, 92) * 6));
    animateDice3D(seq, [v1, v2]);
    const total = window.__ttFast ? 90 : DICE_ROLL_MS;
    diceRollTimer = setTimeout(() => {
      diceRollTimer = null;
      if (tok !== diceFxSeq) return;
      diceAnimActive = false;
      const st = $("ttDiceStage"); if (st) st.classList.remove("rolling");
      dicePhase = "result";
      renderDiceSum();
      render();
      const hold = window.__ttFast ? 220 : DICE_HOLD_MS;
      diceHoldTimer = setTimeout(() => {
        diceHoldTimer = null;
        if (tok !== diceFxSeq) return;
        dicePhase = "fade";
        const l = $("ttDiceLayer"); if (l) l.classList.add("fade");
        diceFadeTimer = setTimeout(() => {
          diceFadeTimer = null;
          if (tok !== diceFxSeq) return;
          hideDiceLayer();
          try { if (G) render(); } catch (e) {}
        }, window.__ttFast ? 40 : DICE_FADE_MS);
      }, hold);
    }, total);
  }
  function renderDiceSum() {
    const sumEl = $("ttDiceSum");
    if (!sumEl || !G || !G.dice) return;
    const v1 = G.dice.d1 || 0, v2 = G.dice.d2 || 0;
    if (!(v1 + v2 > 0)) return;
    const dbl = v1 === v2;
    sumEl.innerHTML = `<b>${v1}</b> + <b>${v2}</b> = <strong>${v1 + v2}</strong>` + (dbl ? `<em class="tt-dice-dbl">더블!</em>` : "");
    sumEl.classList.toggle("dbl", dbl);
    sumEl.classList.add("show");
    const layer = $("ttDiceLayer"); if (layer) layer.classList.toggle("dbl", dbl);   /* v10.4 — 더블! 황금 스파클 */
  }
  function hideDiceLayer() {
    clearTimeout(diceHoldTimer); clearTimeout(diceFadeTimer); diceHoldTimer = null; diceFadeTimer = null;
    cancelDiceAnims();
    setDiceSettled(false);
    diceAnimActive = false; dicePhase = "hidden"; diceFxSeq++;
    const layer = $("ttDiceLayer"); if (layer) layer.classList.remove("show", "fade", "dbl");
    const stage = $("ttDiceStage"); if (stage) stage.classList.remove("rolling");
    const sum = $("ttDiceSum"); if (sum) { sum.classList.remove("show", "dbl"); sum.innerHTML = ""; }
    const ctr = $("ttCenter"); if (ctr) ctr.classList.remove("dice-show");
  }
  function stopDiceRollAnim() {
    clearTimeout(diceRollTimer); clearInterval(diceFrameTimer); diceRollTimer = null; diceFrameTimer = null;
    clearTimeout(diceHoldTimer); clearTimeout(diceFadeTimer); diceHoldTimer = null; diceFadeTimer = null;
    cancelDiceAnims();
    setDiceSettled(false);
    diceAnimActive = false; dicePhase = "hidden"; diceFxSeq++;
    const st = $("ttDiceStage"); if (st) st.classList.remove("rolling");
    const layer = $("ttDiceLayer"); if (layer) layer.classList.remove("show", "fade", "dbl");
    const sum = $("ttDiceSum"); if (sum) { sum.classList.remove("show", "dbl"); sum.innerHTML = ""; }
    const ctr = $("ttCenter"); if (ctr) ctr.classList.remove("dice-show");
  }
  /* v9.7 — 실사 빨간 버튼 탭: 손이 꾹 내려와 [딸깍! ✨ + 실제 클릭음] → 주사위 굴림 요청 */
  function triggerPressRoll() {
    if (!G || G.phase !== "playing") return false;
    const now = Date.now();
    if (pressAnim && pressAnim.until > now) return false;
    const me = myPlayer(), cp = cur();
    if (!me || !cp || cp.id !== myId || G.turnState !== "awaitRoll" || G.pending) return false;
    const kind = pressKindOf(me.charId);
    const btn = $("ttPressBtn"), sp = $("ttPressSprite");
    if (!btn || !sp) return false;
    pressAnim = { kind: kind, t0: now, until: now + PRESS_MS };
    if (sp.dataset.kind !== kind) sp.dataset.kind = kind;
    sp.classList.remove("run"); btn.classList.remove("down");
    void sp.offsetWidth;
    sp.classList.add("run"); btn.classList.add("down");
    const ctr = $("ttCenter"); if (ctr) ctr.classList.remove("clicked");
    clearTimeout(pressClickTimer);
    pressClickTimer = setTimeout(() => {
      pressClickTimer = null;
      if (!pressAnim) return;
      BtnAudio.play(pressAnim.kind);
      const c = $("ttCenter"); if (c) { c.classList.remove("clicked"); void c.offsetWidth; c.classList.add("clicked"); }
    }, PRESS_CLICK_AT);
    clearTimeout(pressRollTimer);
    pressRollTimer = setTimeout(() => {
      pressRollTimer = null;
      try { if (pressAnim && G && G.phase === "playing" && cur().id === myId && G.turnState === "awaitRoll" && !G.pending) guiAction({ type: "roll" }); } catch (e) {}
    }, PRESS_ROLL_AT);
    clearTimeout(pressEndTimer);
    pressEndTimer = setTimeout(() => {
      pressEndTimer = null;
      pressAnim = null;
      const b = $("ttPressBtn"), s = $("ttPressSprite");
      if (b) b.classList.remove("down");
      if (s) s.classList.remove("run");
      try { if (G) render(); } catch (e) {}
    }, PRESS_MS + 30);
    try { render(); } catch (e) {}
    return true;
  }

  function buildBoardDOM() {
    lastDiceSeq = 0; stopDiceRollAnim();
    clearTimeout(pressClickTimer); clearTimeout(pressRollTimer); clearTimeout(pressEndTimer); pressAnim = null;
    lastRankMap = {};
    lastMissileSeq = 0; lastMissileBoomSeq = 0; lastShakeSeq = 0; lastShieldFxSeq = 0; lastRepairFxSeq = 0; lastLoanHtml = ""; dicePickSel = { d1: 0, d2: 0, key: "" };
    lastHudHtml = ""; lastOwnedHtml = ""; ogScrollTops = {};
    Object.keys(statusSeen).forEach((k) => delete statusSeen[k]);
    Object.keys(statusGone).forEach((k) => delete statusGone[k]);
    Object.keys(statusAnimated).forEach((k) => delete statusAnimated[k]);
    Object.keys(statusLast).forEach((k) => delete statusLast[k]);
    clearTimeout(statusTimer); statusTimer = null;
    const wrap = $("ttBoardWrap");
    const board = document.createElement("div"); board.className = "tt-board"; board.id = "ttBoard";
    TILES.forEach((t) => {
      const el = document.createElement("div");
      el.className = "tt-tile tt-t-" + t.type + (t.type === "city" && t.name.length >= 4 ? " long" : "");
      el.dataset.i = t.i;
      el.style.gridRow = String(t.r + 1); el.style.gridColumn = String(t.c + 1);
      if (t.type === "city") el.style.setProperty("--g", GROUPS[t.group].color);
      /* v8.4 — 타일 위치(상·하·좌·우 가장자리)에 따라 건물이 보드 안쪽으로 솟는 방향을 정한다 */
      if (t.type === "city") {
        el.classList.add("tt-r-" + t.r, "tt-c-" + t.c);
        if (t.r === 0) el.classList.add("tt-e-top");
        else if (t.r === 8) el.classList.add("tt-e-bot");
        else if (t.c === 0) el.classList.add("tt-e-left");
        else if (t.c === 9) el.classList.add("tt-e-right");
      } else if ((t.r === 0 || t.r === 8) && (t.c === 0 || t.c === 9)) el.classList.add("tt-e-corner");
      let inner = "";
      if (t.type === "city") inner = `<span class="tt-tile-head"><span class="tt-tile-name">${t.name}</span></span><span class="tt-tile-land" aria-hidden="true">${t.icon}</span><span class="tt-tile-price">${fmtN(t.price)}</span><span class="tt-tile-bld"></span><span class="tt-tile-flag" aria-hidden="true"><svg viewBox="0 0 12 12"><path d="M3 1.4v9.2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M3.8 2h5.6L8 4.2l1.4 2.2H3.8z" fill="currentColor"/></svg></span><span class="tt-tile-x3" aria-hidden="true">×3</span><span class="tt-tile-lock" aria-hidden="true">🔒<b>담보</b></span>`;
      else if (t.type === "start" || t.type === "travel" || t.type === "chance" || t.type === "resort" || t.type === "tax" || t.type === "lucky") {
        /* v10.8 — 구 이모지·글자 대신 럭셔리 타일 아트 한 장 (출발·세계여행·모든 찬스·휴양지·모든 세금·행운상자 = 특수 칸 10/10) */
        el.classList.add("tt-t-art");
        el.setAttribute("aria-label", t.type === "tax" ? `${t.name} ${fmtN(t.amount || TAX_AMOUNT)}` : t.name);
        inner = `<img class="tt-tile-art" src="${TILE_ART[t.type === "lucky" ? "bonus" : t.type === "resort" ? "rest" : t.type]}" alt="" draggable="false" decoding="async">`;
      }
      el.innerHTML = inner;
      board.appendChild(el);
    });
    const center = document.createElement("div"); center.className = "tt-center"; center.id = "ttCenter";
    center.innerHTML = `
      <div class="tt-dice-layer" id="ttDiceLayer" aria-hidden="true">
        <div class="tt-dice-sparks" id="ttDiceSparks" aria-hidden="true"><i>✦</i><i>✧</i><i>✦</i><i>✧</i><i>✦</i><i>✧</i><i>✦</i><i>✧</i></div>
        <div class="tt-dice-stage" id="ttDiceStage">
          <div class="tt-dice-shadows" id="ttDiceShadows" aria-hidden="true">
            <span class="tt-dice-shadow" id="ttDiceShadow1"></span>
            <span class="tt-dice-shadow" id="ttDiceShadow2"></span>
          </div>
          <div class="tt-dice-scene" id="ttDiceScene">
            <div class="tt-dice-pair" id="ttDicePair">
              <div class="tt-dice-hop" id="ttDiceHop1">
                <div class="tt-die3d" id="ttDice1" data-val="0">${diceCubeHtml()}</div>
              </div>
              <div class="tt-dice-hop" id="ttDiceHop2">
                <div class="tt-die3d" id="ttDice2" data-val="0">${diceCubeHtml()}</div>
              </div>
            </div>
          </div>
        </div>
        <div class="tt-dice-sum" id="ttDiceSum"></div>
      </div>
      <div class="tt-turn-banner" id="ttTurnBanner">—</div>
      <div class="tt-center-msg" id="ttMsg"></div>
      <div class="tt-press-zone" id="ttPressZone" hidden>
        <div class="tt-press-blur">
          <button type="button" class="tt-press-btn" id="ttPressBtn" aria-label="주사위 굴리기">
            <span class="tt-press-sprite" id="ttPressSprite" aria-hidden="true"></span>
          </button>
          <div class="tt-press-label" id="ttPressLabel">굴리기<i class="tt-press-tw">💫</i></div>
          <span class="tt-click-pop" id="ttClickPop" aria-hidden="true">딸깍!<em class="tt-clk-stars"><i>✨</i><i>⭐</i><i>✦</i><i>💫</i></em></span>
        </div>
      </div>
      <div class="tt-center-ctl" id="ttCenterCtl">
        <div class="tt-round" id="ttRound">라운드 1</div>
        <button type="button" class="tt-btn tt-btn-roll" id="ttRollBtn">🎲 주사위 굴리기</button>
        <button type="button" class="tt-ult-btn" id="ttUltBtn" hidden aria-label="필살기 발동"><span class="tt-ult-btn-main">⚡ 필살기!</span><small id="ttUltBtnSub">필살기</small></button>
      </div>`;
    board.appendChild(center);
    const tokens = document.createElement("div"); tokens.className = "tt-tokens"; tokens.id = "ttTokens";
    board.appendChild(tokens);
    /* v8.0 — 세계여행 곡선 비행 오버레이 레이어 (토큰과 같은 좌표계) */
    const flightLayer = document.createElement("div"); flightLayer.className = "tt-flight-layer"; flightLayer.id = "ttFlightLayer";
    board.appendChild(flightLayer);
    /* v9.8 — 미사일·폭발·보호막 방어 FX 레이어 */
    const fxLayer = document.createElement("div"); fxLayer.className = "tt-fx-layer"; fxLayer.id = "ttFxLayer";
    board.appendChild(fxLayer);
    wrap.innerHTML = "";
    wrap.appendChild(board);
  }

  /* ============================================================
     🎭 v7.1 — 말 홉 애니메이션 · 희·노 리액션 오버레이 · 팝업 · 음성 트리거
  ============================================================ */
  function hopToken(el) {
    const img = el && el.querySelector("img");
    if (!img || !img.animate) return;
    try {
      if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      img.animate([
        { transform: "translateY(0) scale(1)" },
        { transform: "translateY(-46%) scale(1.14)", offset: 0.42 },
        { transform: "translateY(0) scale(1)" },
      ], { duration: HOP_MS, easing: "cubic-bezier(.3,.05,.5,1)" });
    } catch {}
  }

  let lastReactionSeq = 0, lastPopSeq = 0, popHideTimer = null, popVoiceTimer = null, voiceTimer = null, voiceWelcomeTimer = null;
  /* v9.3 — 내 말 머리 위 반짝이는 황금 화살표(로컬 myId 기준 본인 말에만) */
  const OWN_ARROW_HTML = `<span class="tt-own-arrow" data-own-arrow="1" aria-hidden="true"><svg viewBox="0 0 24 20" focusable="false"><defs><linearGradient id="ttOwnArrowG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffde0"/><stop offset=".42" stop-color="#ffdd3d"/><stop offset="1" stop-color="#f58a00"/></linearGradient></defs><path d="M4 2.6 H20 L12 17 Z" fill="url(#ttOwnArrowG)" stroke="#fff8c8" stroke-width="1.7" stroke-linejoin="round"/><path d="M7.4 5.4 H16.6 L12 13.2 Z" fill="#fff8b8" opacity=".72"/><circle class="tt-own-sp s1" cx="2.6" cy="3.6" r="1.35" fill="#fff"/><circle class="tt-own-sp s2" cx="21.6" cy="6" r="1.15" fill="#fff"/><circle class="tt-own-sp s3" cx="19.5" cy="1.8" r=".85" fill="#fffbe0"/></svg></span>`;
  function reactionVoice(r) {
    if (!r) return null;
    let side = null;
    if (r.kind === "toll" && r.left && r.right) {
      side = (r.left.pid === myId) ? r.left : ((r.right.pid === myId) ? r.right : r.left);
    } else {
      side = r.single || r.left || r.right;
    }
    if (!side) return null;
    /* v7.2 — 명시된 상황별 lineId만 재생(Voice가 문맥 없는 joy/despair 대사를 무작위로 고르지 않도록) */
    if (side.voiceSkip || !side.voiceLine) return null;
    const gender = Voice.genderOf(side.charId);
    const lineId = side.voiceLine;
    const emotion = side.voiceEmotion || lineId.split("_")[0];
    return { charId: side.charId, gender: gender, emotion: emotion, lineId: lineId, role: side.pid === myId ? "me" : "other", pid: side.pid };
  }
  /* v9.9 — 땅 주인 "환영합니다!" (하루는 "환영합니다냥!") — 통행료 도착 리액션에서 먼저 재생하고, 끝나면 리액션 보이스를 순차 재생(겹침 0) */
  const WELCOME_MS = { jihu: 4040, hana: 3340, daniel: 7180, luna: 640, ren: 3030, haru: 1300 };   /* v11.5 — 다니엘 새 welcome_01 실측 7.18s(7180ms) 반영 */
  const WELCOME_GAP_MS = 150;
  const WELCOME_TEXT = {
    jihu: "어이구, 반갑다 아이가! 통행료 챙겨 놨나? 얼른 내라!",
    hana: "어서 와! 내 땅에 왔으니까 환영해! 통행료도 내고!",
    daniel: "하… 어차피 집에도 못 가는데, 제 땅에서 쉬다 가세요. 통행료는 깔끔하게 정산 부탁해요.",
    luna: "환영합니다!",
    ren: "우와, 환영합니다! 여기 내 땅이야! 통행료 내야 해!",
    haru: "환영합니다냥!",
  };
  const welcomeText = (charId) => WELCOME_TEXT[charId] || "환영합니다!";
  function playReactionVoice(r) {
    const v = reactionVoice(r);
    /* 통행료 리액션 = 남의 땅에 도착 → 땅 주인(right) 목소리로 환영 인사 먼저 */
    let wOwner = null;
    if (r && r.kind === "toll" && r.right && r.right.charId) {
      const oc = CHARS[r.right.charId] ? r.right.charId : "jihu";
      wOwner = { charId: oc, pid: r.right.pid, role: r.right.pid === myId ? "me" : "other" };
    }
    if (wOwner) {
      clearTimeout(voiceWelcomeTimer); clearTimeout(voiceTimer);
      const wMs = WELCOME_MS[wOwner.charId] || 800;
      voiceWelcomeTimer = setTimeout(() => {
        Voice.play(wOwner.charId, "welcome", { lineId: "welcome_01", role: wOwner.role, text: welcomeText(wOwner.charId) });
      }, 100);
      if (v) {
        const text = Voice.lines[v.charId] ? (({ f: { excited: "오예! 신난다!", joy: "와아! 대박이야!", sad: "으앙… 내 돈…", despair: "안 돼… 끝인가 봐…" }, m: { excited: "좋아, 간다!", joy: "크하, 완벽해!", sad: "하… 뼈아프네.", despair: "끝났군…" } })[v.gender][v.emotion]) : "";
        voiceTimer = setTimeout(() => { Voice.play(v.charId, v.emotion, { gender: v.gender, lineId: v.lineId, role: v.role, text: text }); }, 100 + wMs + WELCOME_GAP_MS);
      }
      return;
    }
    if (!v) return;
    const text = Voice.lines[v.charId] ? (({ f: { excited: "오예! 신난다!", joy: "와아! 대박이야!", sad: "으앙… 내 돈…", despair: "안 돼… 끝인가 봐…" }, m: { excited: "좋아, 간다!", joy: "크하, 완벽해!", sad: "하… 뼈아프네.", despair: "끝났군…" } })[v.gender][v.emotion]) : "";
    const delay = r.kind === "toll" ? 420 : 170;
    clearTimeout(voiceTimer);
    voiceTimer = setTimeout(() => { Voice.play(v.charId, v.emotion, { gender: v.gender, lineId: v.lineId, role: v.role, text: text }); }, delay);
  }
  function reactFootHtml(r) {
    return `<div class="tt-react-foot">
      <div class="tt-react-bar"><i style="animation-duration:${Math.max(1000, r.holdMs || 2200)}ms"></i></div>
      <button type="button" class="tt-react-skip" data-act="skipReaction">건너뛰기 ▶</button>
    </div>`;
  }
  /* v8.6 — 리액션은 보드를 가리지 않는다: 상단 HUD 프로필 카드에서 인플레이스로 반응!
     (사용자 요청 — "판에서 하면 안되고 각 캐릭터 프로필에서 해야 해..전체를 하면 가리잖아")
     · 중앙 어두운 스크림 + 대형 캐릭터 오버레이 제거 → 보드는 100% 밝고 그대로
     · 통행료 지불자/수령자 등 해당 플레이어의 프로필 카드만 빛나는 테두리 + 살짝 확대
     · 카드 밖으로 튀어나온 무테두리 투명 누끼 스프라이트(64~78px) + 금액·감정 뱃지 팝 */
  function hudReactFor(pid) {
    if (!G) return null;
    const r = G.reaction;
    if (r) {
      let s = null, side = "";
      if (r.kind === "toll" && r.left && r.right) {
        if (r.left.pid === pid) { s = r.left; side = "payer"; }
        else if (r.right.pid === pid) { s = r.right; side = "owner"; }
      } else {
        const one = r.single || r.left || r.right;
        if (one && one.pid === pid) { s = one; side = "solo"; }
      }
      if (s) {
        const kind = r.kind === "toll" ? "toll" : "single";
        const anim = spriteAnimFor(s.charId, s.expr, { kind: kind, side: side, motion: s.motion });
        const joy = side === "owner" || (s.expr && String(s.expr).indexOf("joy") === 0) || r.kind === "joy";
        const lbl = (s.label || (side === "payer" ? "슬픔" : "기쁨"));
        const tag = side === "payer" ? "노·" + lbl : (joy ? "희·" + lbl : "노·" + lbl);
        return { src: "reaction", seq: r.seq, at: r.at || Date.now(), pid: s.pid, charId: CHARS[s.charId] ? s.charId : "jihu", expr: s.expr || "idle", label: tag, delta: s.delta || "", joy: joy, anim: anim, caption: r.title || "", side: side };
      }
    }
    const pop = G.pop;
    if (pop && pop.pid === pid && (Date.now() - (pop.at || 0)) <= (pop.holdMs || POP_MS) + 80) {
      const joy = !!(pop.expr && String(pop.expr).indexOf("joy") === 0);
      const anim = spriteAnimFor(pop.charId, pop.expr, { kind: "pop", motion: pop.motion });
      const popSecret = !!(pop.secret && pop.secret !== myId);
      return { src: "pop", seq: 100000 + (pop.seq || 0), at: pop.at || Date.now(), pid: pop.pid, charId: CHARS[pop.charId] ? pop.charId : "jihu", expr: pop.expr || "idle", label: (joy ? "희·" : (pop.expr === "idle" ? "" : "노·")) + (EXPR_LABEL[pop.expr] || ""), delta: popSecret ? "" : (pop.delta || ""), joy: joy, anim: anim, caption: popSecret ? SECRET_MSG_MASK : (pop.title || ""), side: "pop" };
    }
    return null;
  }
  function renderReaction() {
    /* v8.6 — 중앙 리액션 오버레이는 더 이상 그리지 않는다(보드 가림 0). 음성만 재생하고 HUD 카드가 반응한다 */
    const el = $("ttReact");
    if (el && !el.hidden) { el.hidden = true; el.classList.remove("show"); el.innerHTML = ""; el.dataset.seq = ""; }
    const r = G && G.reaction;
    if (!r) { if (lastReactionSeq) lastReactionSeq = 0; return; }
    if (r.seq === lastReactionSeq) return;
    lastReactionSeq = r.seq;
    playReactionVoice(r);
  }
  function renderPop() {
    /* v8.6 — 미니 팝업도 중앙에 띄우지 않고 HUD 프로필 카드에서 팝아웃 반응 + 음성만 */
    const el = $("ttPop");
    if (el && !el.hidden) { el.hidden = true; el.innerHTML = ""; el.classList.remove("show"); }
    const pop = G && G.pop;
    if (!pop) { lastPopSeq = 0; return; }
    if (pop.seq === lastPopSeq) return;
    lastPopSeq = pop.seq;
    /* v7.2 — 토지 구매 joy_01 / 라인 독점 joy_02 등 팝업 전용 음성 */
    if (pop.voiceLine) {
      const pEmo = pop.voiceEmotion || pop.voiceLine.split("_")[0];
      clearTimeout(popVoiceTimer);
      popVoiceTimer = setTimeout(() => {
        if (!G || G.reaction) return;
        Voice.play(pop.charId, pEmo, { lineId: pop.voiceLine, role: pop.pid === myId ? "me" : "other" });
      }, 220);
    }
    clearTimeout(popHideTimer);
    popHideTimer = setTimeout(() => {
      if (G && G.pop && G.pop.seq === pop.seq) {
        const pid0 = G.pop.pid;
        G.pop = null;
        try { resetFacePid(pid0); } catch (e) {}   /* v8.9 — 팝 종료 후 얼굴 고정 방지 */
        try { if (lastViewKey === "game") renderGame(); } catch (e) {}
      }
    }, pop.holdMs || POP_MS);
  }

  /* ============================================================
     ✨ v8.3 — 황금 빛기둥 · 룬 마법진 · LEVEL UP! 엠블럼 레벨업 (LevelUpFx)
       · 0.00~0.35s 소환 : 보드 위 다크 비네트(0.5~0.6 · 보드는 보임) + 바닥 룬 마법진 펼침·회전
       · 0.35~0.65s 강림 : 하늘에서 주황-황금 빛기둥이 꽂힘 → 4px 미세 흔들림 + 이중 충격파 + 십자 별
       · 0.85~1.95s 절정 : 황금 왕관·월계수 LEVEL UP! 엠블럼 펀치인 + 렌즈 플레어 · 광택 스윕
       · 1.90~2.78s 여운 : 빛기둥 가늘어지며 소멸 · 마법진/별 흩어짐 + 보드 타일 건물 톡! 튀어오름
       · 에셋: levelup/beam.webp · magic-circle.webp = 레퍼런스 JPG(77B6B39E)의 밝기를 알파로 바꿔 검은
         배경을 완전히 걷어낸 RGBA(캔버스 'lighter' 가산 합성) · emblem.webp = GIF(DBD823AC) 프레임 6의
         왕관+월계수 LEVEL UP! 엠블럼 2× 업스케일(알파 스무딩 · 디프린지) RGBA
       · prefers-reduced-motion → 절정 정지 구도, window.__win98Muted → SFX·음성 생략
  ============================================================ */
  const LevelUpFx = (function () {
    const SRC = {
      emblem: "/traveltown/levelup/emblem.webp?v=84",
      beam: "/traveltown/levelup/beam.webp?v=84",
      circle: "/traveltown/levelup/magic-circle.webp?v=84",
    };
    const imgs = {}, ready = {};
    Object.keys(SRC).forEach((k) => {
      const im = new Image();
      im.decoding = "async";
      im.onload = () => { ready[k] = true; };
      im.onerror = () => { ready[k] = false; };
      im.src = SRC[k];
      imgs[k] = im;
    });
    /* 타임라인(ms) — 전체 2.78초 */
    const TL = { scrimIn: 300, unfold: 360, beamStart: 360, land: 640, emblemIn: 850, settle: 1300, flare: 1030, afterglow: 1900, end: 2780 };
    const REDUCE_T = 1500; /* 동작 줄이기: 절정 순간의 정지 구도 */
    const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
    const easeOutCubic = (p) => 1 - Math.pow(1 - p, 3);
    const easeOutQuad = (p) => 1 - (1 - p) * (1 - p);
    const smooth = (p) => { p = clamp(p, 0, 1); return p * p * (3 - 2 * p); };
    function rng(seed) { let a = seed >>> 0; return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
    const isReduced = () => !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

    let root = null, stageEl = null, scrimEl = null, canvasEl = null, ctx = null, labelEl = null, skipBtn = null;
    let tileEl = null, tilePop = false, m = null, stars = [], raf = 0, startedAt = 0, frozenAt = null, active = false, curSeq = 0, curLu = null, reducedMode = false;
    let events = [];

    function preload() { Object.keys(imgs).forEach((k) => { if (imgs[k].complete && imgs[k].naturalWidth > 0) ready[k] = true; }); }

    function build(lu) {
      const lv = Math.max(1, Math.min(3, lu.toLv || 1));
      const fromLv = lu.fromLv != null ? Math.max(0, lu.fromLv) : Math.max(0, lv - 1);
      const badge = lv >= 3 ? "MAX!" : "LV" + fromLv + " → LV" + lv;
      root.innerHTML = `<div class="tt-lu-stage lv-${lv}" data-kind="levelup" data-lu-seq="${lu.seq}">
        <div class="tt-lu-scrim"></div>
        <canvas class="tt-lu-canvas" aria-hidden="true"></canvas>
        <div class="tt-lu-labels">
          <div class="tt-lu-badge"><b>${badge}</b><span>${LEVEL_NAMES[lv]}</span></div>
          <div class="tt-lu-who">${escapeHtml(lu.name || "")}${lu.isBot ? " 🤖" : ""} · ${escapeHtml(lu.city || "")}</div>
          ${lv >= 3 ? `<div class="tt-lu-final">🏆 최고 등급 랜드마크 완성!</div>` : ""}
        </div>
        <button type="button" class="tt-lu-skip" data-act="skipLevelUp">건너뛰기 ▶</button>
      </div>`;
      stageEl = root.querySelector(".tt-lu-stage");
      scrimEl = root.querySelector(".tt-lu-scrim");
      canvasEl = root.querySelector(".tt-lu-canvas");
      labelEl = root.querySelector(".tt-lu-labels");
      skipBtn = root.querySelector(".tt-lu-skip");
      tileEl = null; tilePop = false;
      const old = document.querySelector(".tt-tile.lu-pop"); if (old) old.classList.remove("lu-pop");
    }

    function measure() {
      /* v8.6 — 전체 화면이 아니라 '업그레이드된 도시 타일'의 실제 화면 좌표(중심)에 집중 */
      const W = root.clientWidth || 382;
      const H = root.clientHeight || 700;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const tile = curLu && curLu.tile != null ? document.querySelector(`.tt-tile[data-i="${curLu.tile}"]`) : null;
      const rr = root.getBoundingClientRect();
      let tx = W / 2, ty = H * 0.42, tw = 40, th = 40, hasTile = false;
      if (tile) {
        const r = tile.getBoundingClientRect();
        if (r.width > 4) { tx = r.left - rr.left + r.width / 2; ty = r.top - rr.top + r.height / 2; tw = r.width; th = r.height; hasTile = true; }
      }
      const cx = Math.max(46, Math.min(W - 46, tx));
      const cyFloor = ty + th * 0.30;
      const R = Math.max(24, tw * 0.86);
      const emblemW = Math.min(W * 0.9, Math.max(100, tw * 2.85));
      const emblemH = emblemW * (398 / 736);
      let cyEmblem = cyFloor - th * 0.98;
      cyEmblem = Math.max(emblemH / 2 + 4, Math.min(H - emblemH / 2 - 34, cyEmblem));
      const beamBot = tw * 1.30, beamTop = tw * 0.30, beamH = th * 2.05;
      const circleW = tw * 2.2, circleH = circleW * (460 / 908);
      const beamImgW = tw * 2.1;
      m = { W: W, H: H, dpr: dpr, cx: cx, emblemW: emblemW, emblemH: emblemH, cyEmblem: cyEmblem, cyFloor: cyFloor, R: R, ratio: 0.34,
        beamBot: beamBot, beamTop: beamTop, beamH: beamH, circleW: circleW, circleH: circleH, cs: circleW / 908, beamImgW: beamImgW,
        tile: hasTile, tileRect: { x: tx, y: ty, w: tw, h: th }, tileBottom: ty + th / 2, tileTop: ty - th / 2 };
      canvasEl.width = Math.max(1, Math.round(W * dpr));
      canvasEl.height = Math.max(1, Math.round(H * dpr));
      canvasEl.style.width = W + "px";
      canvasEl.style.height = H + "px";
      ctx = canvasEl.getContext("2d");
      labelEl.style.left = Math.round(Math.max(86, Math.min(W - 86, cx))) + "px";
      labelEl.style.width = "172px";
      labelEl.style.top = Math.round(Math.min(H - 92, m.tileBottom + 3)) + "px";
      /* v8.7 — 건너뛰기 버튼을 맨 아래 상태 바('다니엘 봇 생각 중…')와 겹치지 않는 전용 위치(바 바로 위)로 */
      if (skipBtn) {
        const bot = app.querySelector(".tt-bottom");
        const bTop = bot ? (bot.getBoundingClientRect().top - rr.top) : (H - 56);
        const skipTop = Math.max(8, Math.min(H - 34, Math.round(bTop - 34)));
        skipBtn.style.top = skipTop + "px";
        skipBtn.style.bottom = "auto";
        m.skipTop = skipTop;
      }
      stars = makeStars((curSeq || 1) * 7919 + 13);
    }

    function makeStars(seed) {
      const r = rng(seed);
      const out = [];
      /* 강림 충돌 순간 바닥에서 솟구치는 십자 반짝별 (v8.6 타일 크기에 맞춰 속도 스케일) */
      const k = Math.max(0.25, m.R / 150);
      for (let i = 0; i < 30; i++) {
        const ox = (r() * 2 - 1) * m.R * 0.95;
        const oy = (r() * 2 - 1) * m.R * 0.26;
        out.push({
          y0: m.cyFloor + oy, ox: ox, vx: (r() * 2 - 1) * 34 * k, vy: -(58 + r() * 150) * k, g: 14 * r() * k,
          size: 2.2 + r() * 4.6, born: TL.land - 10 + r() * 170, life: 950 + r() * 1050,
          tw: 3 + r() * 5, ph: r() * 6.28, rot: (r() * 2 - 1) * 0.35, tone: r(), long: 0.6 + r() * 0.8,
        });
      }
      /* 절정: 엠블럼 주위에서 피어오르는 작은 별가루 */
      for (let i = 0; i < 20; i++) {
        out.push({
          y0: m.cyEmblem + (r() * 2 - 1) * m.emblemH * 0.48, ox: (r() * 2 - 1) * m.emblemW * 0.52, vx: (r() * 2 - 1) * 12 * k, vy: -(12 + r() * 46) * k, g: -4 * r() * k,
          size: 1.5 + r() * 3.2, born: TL.emblemIn + r() * 640, life: 760 + r() * 720,
          tw: 4 + r() * 5, ph: r() * 6.28, rot: (r() * 2 - 1) * 0.3, tone: r(), long: 0.5 + r() * 0.7,
        });
      }
      /* 여운: 흩어지며 위로 사라지는 티끌 */
      for (let i = 0; i < 14; i++) {
        out.push({
          y0: m.cyFloor + (r() * 2 - 1) * m.R * 0.2, ox: (r() * 2 - 1) * m.R * 0.85, vx: (r() * 2 - 1) * 30 * k, vy: -(24 + r() * 60) * k, g: 0,
          size: 1.2 + r() * 2.0, born: TL.afterglow - 260 + r() * 300, life: 650 + r() * 450,
          tw: 4 + r() * 5, ph: r() * 6.28, rot: 0, tone: r(), long: 0.4,
        });
      }
      return out;
    }

    function drawGlyph(g, i, w, h) {
      const bits = (i * 73 + 19) & 63;
      g.beginPath();
      g.moveTo(0, -h); g.lineTo(0, h);
      if (bits & 1) { g.moveTo(0, -h * 0.55); g.lineTo(w, -h * 0.15); }
      if (bits & 2) { g.moveTo(0, -h * 0.05); g.lineTo(-w, h * 0.35); }
      if (bits & 4) { g.moveTo(0, h * 0.15); g.lineTo(w, h * 0.55); }
      if (bits & 8) { g.moveTo(-w, h * 0.72); g.lineTo(w, h * 0.72); }
      if (bits & 16) { g.moveTo(-w, -h * 0.7); g.lineTo(w, -h * 0.7); }
      if (bits & 32) { g.moveTo(w, -h * 0.32); g.lineTo(w, h * 0.3); }
      g.stroke();
    }

    /* 바닥 룬 마법진 (원근 투영 회전): 바깥 룬·눈금 링은 시계 방향, 안쪽 별 문양은 반시계 방향 */
    function drawRunes(g, T) {
      const mth = m;
      const p = clamp(T / TL.unfold, 0, 1);
      const e = easeOutCubic(p);
      const after = clamp((T - TL.afterglow) / 560, 0, 1);
      const boost = 1 + 0.35 * Math.max(0, 1 - T / 760);
      const alpha = e * (1 - after * after) * boost;
      if (alpha <= 0.004) return;
      const R = mth.R;
      const spin = 0.00055 * T + 0.15;
      const spin2 = -0.0009 * T;
      const col = (a) => "rgba(255,205,95," + Math.min(1, a * alpha).toFixed(3) + ")";
      g.save();
      g.translate(mth.cx, mth.floorCy);
      g.scale(1, mth.ratio);
      g.globalCompositeOperation = "lighter";
      g.lineCap = "round";
      g.save();
      g.rotate(spin);
      g.strokeStyle = col(0.8);
      g.lineWidth = 2.2;
      g.beginPath(); g.arc(0, 0, R * 0.985, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = col(0.45);
      g.lineWidth = 1.4;
      g.beginPath(); g.arc(0, 0, R * 0.935, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = col(0.75);
      g.lineWidth = 1.8;
      g.beginPath();
      for (let i = 0; i < 48; i++) {
        const a = (i / 48) * Math.PI * 2;
        const r1 = R * 0.94, r2 = R * (i % 4 === 0 ? 1.0 : 0.975);
        g.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
        g.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
      }
      g.stroke();
      g.strokeStyle = col(0.92);
      g.lineWidth = 2.0;
      for (let i = 0; i < 26; i++) {
        const a = (i / 26) * Math.PI * 2;
        g.save();
        g.rotate(a);
        g.translate(R * 0.845, 0);
        g.rotate(Math.PI / 2);
        drawGlyph(g, i, R * 0.052, R * 0.072);
        g.restore();
      }
      g.restore();
      g.save();
      g.rotate(spin2);
      g.strokeStyle = col(0.7);
      g.lineWidth = 1.8;
      g.beginPath(); g.arc(0, 0, R * 0.6, 0, Math.PI * 2); g.stroke();
      g.setLineDash([R * 0.05, R * 0.035]);
      g.strokeStyle = col(0.6);
      g.lineWidth = 1.6;
      g.beginPath(); g.arc(0, 0, R * 0.69, 0, Math.PI * 2); g.stroke();
      g.setLineDash([]);
      g.strokeStyle = col(0.8);
      g.lineWidth = 1.8;
      g.beginPath();
      for (let i = 0; i <= 8; i++) {
        const a = ((i * 3) / 8) * Math.PI * 2;
        const x = Math.cos(a) * R * 0.6, y = Math.sin(a) * R * 0.6;
        if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
      }
      g.stroke();
      g.restore();
      g.restore();
    }

    /* GIF 레퍼런스 느낌의 넓은 반투명 황금 빛기둥 콘 (JPG 빛기둥 뒤에 가산 · 5겹 겹침으로 가장자리 소프트) */
    function drawCone(g, T, alpha, thin, drop) {
      const mth = m;
      const landed = T >= TL.land;
      const bottom = landed ? mth.cyFloor : mth.cyFloor - drop * 0.9;
      const topY = mth.cyFloor - mth.beamH;
      if (bottom <= topY + 8) return;
      const wBot = mth.beamBot * (1 - 0.55 * thin);
      const wTop = mth.beamTop * (1 - 0.5 * thin);
      const layers = [[1.0, 0.08], [0.82, 0.10], [0.64, 0.12], [0.47, 0.14], [0.32, 0.16]];
      g.save();
      g.globalCompositeOperation = "lighter";
      for (let i = 0; i < layers.length; i++) {
        const w = layers[i][0], peak = layers[i][1] * alpha;
        const grad = g.createLinearGradient(0, topY, 0, bottom);
        grad.addColorStop(0, "rgba(255,195,85,0)");
        grad.addColorStop(0.3, "rgba(255,188,72," + (peak * 0.28).toFixed(3) + ")");
        grad.addColorStop(0.72, "rgba(255,198,86," + (peak * 0.62).toFixed(3) + ")");
        grad.addColorStop(1, "rgba(255,226,140," + peak.toFixed(3) + ")");
        g.fillStyle = grad;
        g.beginPath();
        g.moveTo(mth.cx - wTop * w, topY); g.lineTo(mth.cx + wTop * w, topY);
        g.lineTo(mth.cx + wBot * w, bottom); g.lineTo(mth.cx - wBot * w, bottom);
        g.closePath(); g.fill();
      }
      g.restore();
    }

    /* 수평 헤일로 링 — 빛기둥 중간(레퍼런스 JPG의 헤일로 높이) + 바닥 위를 감싸는 링 */
    function drawHalo(g, T, bAlpha, thin, drop) {
      const mth = m;
      const col = (a) => "rgba(255,214,120," + Math.min(1, a * bAlpha).toFixed(3) + ")";
      const colB = (a) => "rgba(255,250,228," + Math.min(1, a * bAlpha).toFixed(3) + ")";
      /* (1) 빛기둥 중간 헤일로: 빛기둥과 함께 내려온다 */
      const yMid = mth.cyFloor - mth.beamH * 0.45 - drop;
      if (yMid > -30 && yMid < mth.cyFloor) {
        const pulse = 0.82 + 0.18 * Math.sin(T * 0.02);
        const rx = mth.R * 0.62 * (1 - 0.25 * thin);
        g.save();
        g.translate(mth.cx, yMid);
        g.globalCompositeOperation = "lighter";
        g.strokeStyle = col(0.5 * pulse);
        g.lineWidth = 5;
        g.beginPath(); g.ellipse(0, 0, rx, rx * 0.15, 0, 0, Math.PI * 2); g.stroke();
        g.strokeStyle = colB(0.85 * pulse);
        g.lineWidth = 1.5;
        g.beginPath(); g.ellipse(0, 0, rx, rx * 0.15, 0, 0, Math.PI * 2); g.stroke();
        g.restore();
      }
      /* (2) 바닥 위 에너지 링: 착지 순간 팽창 → 호흡 */
      if (T >= TL.land) {
        const k = clamp((T - TL.land) / 520, 0, 1);
        const e = easeOutCubic(k);
        const rx = mth.R * (0.28 + 0.42 * e) * (1 - 0.35 * thin);
        const yB = mth.cyFloor - 70 - 10 * e + Math.sin(T * 0.006) * 4;
        const a = (0.55 + 0.45 * Math.sin(T * 0.011)) * (0.65 + 0.35 * e);
        g.save();
        g.translate(mth.cx, yB);
        g.globalCompositeOperation = "lighter";
        g.strokeStyle = col(a * 0.55);
        g.lineWidth = 4.5;
        g.beginPath(); g.ellipse(0, 0, rx, rx * 0.2, 0, 0, Math.PI * 2); g.stroke();
        g.strokeStyle = colB(a * 0.9);
        g.lineWidth = 1.5;
        g.beginPath(); g.ellipse(0, 0, rx, rx * 0.2, 0, 0, Math.PI * 2); g.stroke();
        g.restore();
      }
    }

    function drawFlash(g, T) {
      const q = (T - TL.land) / 460;
      if (q <= 0 || q >= 1) return;
      const mth = m;
      const a = Math.pow(1 - q, 2);
      const rad = mth.R * (0.35 + 1.05 * easeOutQuad(q));
      g.save();
      g.globalCompositeOperation = "lighter";
      const gr = g.createRadialGradient(mth.cx, mth.cyFloor, 0, mth.cx, mth.cyFloor, rad);
      gr.addColorStop(0, "rgba(255,255,242," + (a * 0.95).toFixed(3) + ")");
      gr.addColorStop(0.3, "rgba(255,226,140," + (a * 0.62).toFixed(3) + ")");
      gr.addColorStop(1, "rgba(255,170,50,0)");
      g.fillStyle = gr;
      g.beginPath(); g.arc(mth.cx, mth.cyFloor, rad, 0, Math.PI * 2); g.fill();
      const sw = mth.R * 2.6 * (0.42 + 0.62 * q);
      const sg = g.createLinearGradient(mth.cx - sw, 0, mth.cx + sw, 0);
      sg.addColorStop(0, "rgba(255,220,140,0)");
      sg.addColorStop(0.5, "rgba(255,250,228," + (a * 0.9).toFixed(3) + ")");
      sg.addColorStop(1, "rgba(255,220,140,0)");
      g.fillStyle = sg;
      g.fillRect(mth.cx - sw, mth.cyFloor - 1.4 - 2.4 * q, sw * 2, 2.8 + 4.8 * q);
      g.restore();
    }

    function drawShock(g, T) {
      const mth = m;
      const waves = [{ t0: TL.land, dur: 560, max: 2.0 }, { t0: TL.land + 100, dur: 680, max: 2.55 }, { t0: TL.land + 230, dur: 760, max: 3.1 }];
      for (let k = 0; k < waves.length; k++) {
        const wv = waves[k];
        const q = (T - wv.t0) / wv.dur;
        if (q <= 0 || q >= 1) continue;
        const rad = mth.R * (0.32 + (wv.max - 0.32) * easeOutCubic(q));
        const a = Math.pow(1 - q, 1.5) * (k === 0 ? 1 : 0.8);
        g.save();
        g.translate(mth.cx, mth.floorCy);
        g.scale(1, mth.ratio);
        g.globalCompositeOperation = "lighter";
        g.strokeStyle = "rgba(255,186,64," + (a * 0.5).toFixed(3) + ")";
        g.lineWidth = (k === 0 ? 9 : 6) * (1 - q) + 2.5;
        g.beginPath(); g.arc(0, 0, rad, 0, Math.PI * 2); g.stroke();
        g.strokeStyle = "rgba(255,250,224," + (a * 0.95).toFixed(3) + ")";
        g.lineWidth = k === 0 ? 3.2 : 2.2;
        g.beginPath(); g.arc(0, 0, rad, 0, Math.PI * 2); g.stroke();
        g.restore();
      }
    }

    function drawStar(g, x, y, r, a, tone, rot, long) {
      if (a <= 0.01 || r <= 0.2) return;
      const c = tone < 0.3 ? "255,246,205" : (tone < 0.62 ? "255,218,105" : "255,176,55");
      g.save();
      g.translate(x, y);
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, r * 2.1);
      gr.addColorStop(0, "rgba(" + c + "," + (a * 0.5).toFixed(3) + ")");
      gr.addColorStop(1, "rgba(" + c + ",0)");
      g.fillStyle = gr;
      g.beginPath(); g.arc(0, 0, r * 2.1, 0, Math.PI * 2); g.fill();
      g.rotate(rot);
      g.fillStyle = "rgba(255,252,236," + Math.min(1, a * 1.05).toFixed(3) + ")";
      g.beginPath();
      for (let i = 0; i < 8; i++) {
        const ang = (i * Math.PI) / 4 - Math.PI / 2;
        const rr = i % 2 === 0 ? r * ((i === 0 || i === 4) ? long + 0.5 : 1) : r * 0.14;
        const px = Math.cos(ang) * rr, py = Math.sin(ang) * rr;
        if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
      }
      g.closePath(); g.fill();
      g.restore();
    }

    function drawStars(g, T) {
      const endFade = 1 - clamp((T - 2400) / 350, 0, 1);
      if (endFade <= 0) return;
      const cx = m.cx;
      g.save();
      g.globalCompositeOperation = "lighter";
      for (let i = 0; i < stars.length; i++) {
        const st = stars[i];
        const dt = T - st.born;
        if (dt < 0 || dt > st.life) continue;
        const q = dt / st.life;
        const sec = dt / 1000;
        const x = cx + st.ox + st.vx * sec;
        const y = st.y0 + st.vy * sec + st.g * sec * sec;
        const tw = 0.6 + 0.4 * Math.sin(dt * 0.014 * st.tw + st.ph);
        const a = clamp(dt / 110, 0, 1) * Math.pow(1 - q, 1.25) * tw * endFade;
        const sz = st.size * (1 + 0.22 * Math.sin(dt * 0.01 + st.ph));
        drawStar(g, x, y, sz, a, st.tone, st.rot + dt * 0.0006, st.long);
      }
      g.restore();
    }

    function drawEmblemGlow(g, a, y) {
      const mth = m;
      const r = mth.emblemW * 0.62;
      const gr = g.createRadialGradient(mth.cx, y, r * 0.1, mth.cx, y, r);
      gr.addColorStop(0, "rgba(255,214,120," + (0.42 * a).toFixed(3) + ")");
      gr.addColorStop(0.55, "rgba(255,176,60," + (0.22 * a).toFixed(3) + ")");
      gr.addColorStop(1, "rgba(255,150,40,0)");
      g.save();
      g.globalCompositeOperation = "lighter";
      g.fillStyle = gr;
      g.beginPath(); g.arc(mth.cx, y, r, 0, Math.PI * 2); g.fill();
      g.restore();
    }

    function drawFlare(g, x, y, r, a) {
      if (a <= 0.01 || r <= 0.5) return;
      g.save();
      g.translate(x, y);
      g.globalCompositeOperation = "lighter";
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, r * 0.55);
      gr.addColorStop(0, "rgba(255,255,245," + (a * 0.98).toFixed(3) + ")");
      gr.addColorStop(0.35, "rgba(255,240,180," + (a * 0.7).toFixed(3) + ")");
      gr.addColorStop(1, "rgba(255,200,90,0)");
      g.fillStyle = gr;
      g.beginPath(); g.arc(0, 0, r * 0.55, 0, Math.PI * 2); g.fill();
      const streak = (ang, len, w) => {
        g.save();
        g.rotate(ang);
        const sg = g.createLinearGradient(-len, 0, len, 0);
        sg.addColorStop(0, "rgba(255,240,200,0)");
        sg.addColorStop(0.5, "rgba(255,252,235," + (a * 0.95).toFixed(3) + ")");
        sg.addColorStop(1, "rgba(255,240,200,0)");
        g.fillStyle = sg;
        g.beginPath();
        g.moveTo(-len, 0); g.lineTo(0, -w); g.lineTo(len, 0); g.lineTo(0, w);
        g.closePath(); g.fill();
        g.restore();
      };
      streak(0, r * 1.9, 1.6);
      streak(Math.PI / 2, r * 1.35, 1.4);
      streak(Math.PI / 4, r * 0.55, 1.0);
      streak(-Math.PI / 4, r * 0.55, 1.0);
      g.restore();
    }

    function drawSheen(g, T, emAlpha, emY) {
      const mth = m;
      const p = (T - (TL.emblemIn + 230)) / 560;
      if (p <= 0 || p >= 1) return;
      const bx = mth.cx + (-mth.emblemW * 0.72 + p * mth.emblemW * 1.44);
      const a = Math.sin(p * Math.PI) * emAlpha;
      g.save();
      g.globalCompositeOperation = "lighter";
      g.globalAlpha = a * 0.9;
      g.translate(bx, emY - mth.emblemH * 0.06);
      g.rotate(0.34);
      const wB = mth.emblemW * 0.025;
      const hB = mth.emblemH * 0.4;
      const grad = g.createLinearGradient(-wB * 2.4, 0, wB * 2.4, 0);
      grad.addColorStop(0, "rgba(255,255,255,0)");
      grad.addColorStop(0.5, "rgba(255,252,236,0.95)");
      grad.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = grad;
      g.fillRect(-wB * 2.4, -hB, wB * 4.8, hB * 2);
      g.restore();
    }

    function tileRect() {
      if (!tileEl) return null;
      const r = tileEl.getBoundingClientRect(), rr = root.getBoundingClientRect();
      if (!r.width) return null;
      return { x: r.left - rr.left + r.width / 2, y: r.top - rr.top + r.height / 2, w: r.width, h: r.height };
    }

    function draw(T) {
      const mth = m;
      if (!mth || !ctx) return;
      const g = ctx;
      const W = mth.W, H = mth.H, dpr = mth.dpr, cx = mth.cx, s = mth.s;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, W, H);

      /* 다크 비네트: 소환 시 0.5~0.6 정도로 어두워지고(보드는 보임) 여운에서 풀림 */
      let sc = smooth(clamp(T / TL.scrimIn, 0, 1));
      if (T > TL.afterglow) sc *= 1 - Math.pow(clamp((T - TL.afterglow) / 640, 0, 1), 1.35);
      scrimEl.style.opacity = "0";   /* v8.6 — 보드가 어두워지지 않도록 다크 비네트 제거 */

      /* 미세 화면 흔들림 (강림 충돌 0.64~1.02s · 4px 이내) */
      let shx = 0, shy = 0;
      if (T >= TL.land && T < TL.land + 400) {
        const q = 1 - (T - TL.land) / 400;
        const amp = 4 * q * q;
        shx = Math.sin((T - TL.land) * 0.09) * amp;
        shy = Math.cos((T - TL.land) * 0.12) * amp * 0.8;
      }
      stageEl.style.transform = (shx || shy) ? "translate(" + shx.toFixed(2) + "px," + shy.toFixed(2) + "px)" : "";

      /* 1) 바닥 룬 마법진 (회전) */
      drawRunes(g, T);

      /* 2) 마법진 이미지 (JPG 유래 · 가산 합성) */
      const pIn = clamp(T / TL.unfold, 0, 1);
      const eIn = easeOutCubic(pIn);
      const pop = pIn < 1 ? 1 + 0.08 * Math.sin(pIn * Math.PI) : 1;
      const cScale = (0.58 + 0.42 * eIn) * pop;
      const afterK = clamp((T - TL.afterglow) / 560, 0, 1);
      const cAlpha = clamp(T / 220, 0, 1) * (1 - afterK * afterK) * (0.93 + 0.07 * Math.sin(T * 0.017));
      if (ready.circle && cAlpha > 0.003) {
        g.save();
        g.globalCompositeOperation = "lighter";
        g.globalAlpha = cAlpha;
        g.translate(cx, mth.cyFloor);
        g.scale(cScale, cScale);
        g.drawImage(imgs.circle, -mth.circleW / 2, -mth.circleH / 2, mth.circleW, mth.circleH);
        g.restore();
      }

      /* 3) 빛기둥: 0.36s 시작 → 0.64s 바닥 꽂힘, 1.90s부터 가늘어지며 소멸 */
      const dropP = clamp((T - TL.beamStart) / (TL.land - TL.beamStart), 0, 1);
      const beamIn = clamp((T - TL.beamStart) / 70, 0, 1);
      const thin = clamp((T - TL.afterglow) / 640, 0, 1);
      const bAlpha = beamIn * (1 - thin * thin);
      if (bAlpha > 0.003) {
        const drop = (1 - Math.pow(dropP, 2.3)) * (mth.beamH + 24);
        const sxScale = 1 - 0.7 * Math.pow(thin, 1.25);
        drawCone(g, T, bAlpha, thin, drop);
        drawHalo(g, T, bAlpha, thin, drop);
        if (ready.beam) {
          g.save();
          g.globalCompositeOperation = "lighter";
          g.globalAlpha = bAlpha;
          g.translate(cx, mth.cyFloor - mth.beamH - drop);
          g.scale(sxScale, 1);
          g.drawImage(imgs.beam, -mth.beamImgW / 2, 0, mth.beamImgW, mth.beamH);
          g.restore();
        }
      }

      /* 4) 절정: LEVEL UP! 엠블럼 (펀치인 → 정착 → 여운에서 페이드) */
      const emOut = clamp((T - 2340) / 400, 0, 1);
      const emAlpha = clamp((T - TL.emblemIn) / 110, 0, 1) * (1 - emOut);
      if (ready.emblem && T > TL.emblemIn - 20 && emAlpha > 0.003) {
        const p = clamp((T - TL.emblemIn) / 460, 0, 1);
        let eScale;
        if (p < 0.45) eScale = 1.68 + (0.93 - 1.68) * easeOutCubic(p / 0.45);
        else if (p < 0.74) eScale = 0.93 + (1.045 - 0.93) * easeOutCubic((p - 0.45) / 0.29);
        else eScale = 1.045 + (1.0 - 1.045) * easeOutCubic((p - 0.74) / 0.26);
        if (T > TL.settle) eScale *= 1 + 0.012 * Math.sin((T - TL.settle) * 0.0042);
        const rot = T < TL.settle ? (-5 * Math.pow(1 - p, 2) * Math.PI) / 180 : 0;
        const floatY = T > TL.settle ? Math.sin((T - TL.settle) * 0.0052) * 2.2 : 0;
        const emY = mth.cyEmblem + floatY - emOut * 12;
        drawEmblemGlow(g, emAlpha, emY);
        g.save();
        g.globalAlpha = emAlpha;
        g.translate(cx, emY);
        g.rotate(rot);
        g.scale(eScale, eScale);
        g.drawImage(imgs.emblem, -mth.emblemW / 2, -mth.emblemH / 2, mth.emblemW, mth.emblemH);
        g.restore();
        drawSheen(g, T, emAlpha, emY);
      }

      /* 5) 충돌 섬광·충격파 */
      drawShock(g, T);
      drawFlash(g, T);
      /* 6) 렌즈 플레어 (절정) */
      const fl = T - TL.flare;
      if (fl > 0 && fl < 900) {
        const q = fl / 900;
        const k1 = Math.sin(clamp(q / 0.78, 0, 1) * Math.PI);
        drawFlare(g, cx + mth.emblemW * 0.215, mth.cyEmblem - mth.emblemH * 0.17, mth.emblemW * 0.3 * k1, k1);
        const k2 = Math.sin(clamp((q - 0.2) / 0.62, 0, 1) * Math.PI);
        drawFlare(g, cx - mth.emblemW * 0.27, mth.cyEmblem + mth.emblemH * 0.12, mth.emblemW * 0.13 * k2, k2 * 0.9);
      }
      drawStars(g, T);

      /* 7) 여운: 보드 타일 건물 톡! 튀어오름 + 금빛 링·별 */
      if (!reducedMode && T >= TL.afterglow - 20 && !tilePop) {
        if (!tileEl) tileEl = document.querySelector(".tt-tile[data-i='" + (curLu ? curLu.tile : -1) + "']");
        if (tileEl) { tileEl.classList.remove("lu-pop"); void tileEl.offsetWidth; tileEl.classList.add("lu-pop"); tilePop = true; events.push({ t: Math.round(T), ev: "tilePop" }); }
      }
      if (tilePop && T >= TL.afterglow) {
        const q = clamp((T - TL.afterglow) / 640, 0, 1);
        const tr = tileRect();
        if (tr && q < 1) {
          const a = Math.pow(1 - q, 1.4);
          const rr = Math.max(tr.w, tr.h) * (0.5 + 1.25 * easeOutCubic(q));
          g.save();
          g.globalCompositeOperation = "lighter";
          g.translate(tr.x, tr.y);
          const gr = g.createRadialGradient(0, 0, 0, 0, 0, rr * 1.25);
          gr.addColorStop(0, "rgba(255,240,170," + (a * 0.55).toFixed(3) + ")");
          gr.addColorStop(1, "rgba(255,180,60,0)");
          g.fillStyle = gr;
          g.beginPath(); g.arc(0, 0, rr * 1.25, 0, Math.PI * 2); g.fill();
          g.strokeStyle = "rgba(255,235,150," + (a * 0.95).toFixed(3) + ")";
          g.lineWidth = 2.4 * (1 - q) + 0.6;
          g.beginPath(); g.arc(0, 0, rr, 0, Math.PI * 2); g.stroke();
          g.restore();
          if (q < 0.62) {
            const qq = q / 0.62;
            for (let i = 0; i < 6; i++) {
              const ang = (i / 6) * Math.PI * 2 + 0.4;
              const dd = rr * 0.4 + rr * 0.9 * easeOutCubic(qq);
              drawStar(g, tr.x + Math.cos(ang) * dd, tr.y + Math.sin(ang) * dd - qq * 10, 3.2 * (1 - qq * 0.5), Math.sin(qq * Math.PI) * 0.95, i % 2 ? 0.2 : 0.75, ang, 0.8);
            }
          }
        }
      }

      /* 8) 라벨 (LV 배지 · 이름/도시 · 최고 등급) */
      const labIn = clamp((T - (TL.emblemIn + 190)) / 260, 0, 1);
      const labOut = clamp((T - 2340) / 380, 0, 1);
      if (labelEl) {
        labelEl.style.opacity = (labIn * (1 - labOut)).toFixed(3);
        const ly = (1 - easeOutCubic(labIn)) * 10 - labOut * 8;
        labelEl.style.transform = "translateX(-50%) translateY(" + ly.toFixed(1) + "px) scale(" + (0.86 + 0.14 * easeOutCubic(labIn)).toFixed(3) + ")";
      }
    }

    function loop(now) {
      if (!active) return;
      const T = frozenAt != null ? frozenAt : now - startedAt;
      draw(T);
      if (frozenAt == null && T < TL.end) raf = requestAnimationFrame(loop);
      else { raf = 0; if (frozenAt == null) { active = false; events.push({ t: Math.round(T), ev: "done" }); } }
    }

    function start(lu, rootEl) {
      stop();
      root = rootEl; curLu = lu; curSeq = lu.seq || 0;
      events = [];
      reducedMode = isReduced();
      preload();
      build(lu);
      root.classList.toggle("tt-lu-reduced", reducedMode);
      measure();
      stageEl.style.transform = "";
      if (reducedMode) {
        frozenAt = REDUCE_T;
        active = false;
        draw(REDUCE_T);
        events.push({ t: REDUCE_T, ev: "reduced-static" });
        return;
      }
      active = true;
      frozenAt = null;
      startedAt = performance.now();
      raf = requestAnimationFrame(loop);
      events.push({ t: 0, ev: "start" });
    }

    function stop() {
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      active = false; frozenAt = null;
      if (tileEl) tileEl.classList.remove("lu-pop");
      const old = document.querySelector(".tt-tile.lu-pop"); if (old) old.classList.remove("lu-pop");
      if (root) root.classList.remove("tt-lu-reduced");
      stageEl = null; canvasEl = null; ctx = null; labelEl = null; skipBtn = null; scrimEl = null; root = null; tileEl = null; tilePop = false;
    }

    function freeze(ms) {
      if (!active && ms == null) return false;
      if (ms == null) { frozenAt = null; if (active && !raf) raf = requestAnimationFrame(loop); return true; }
      if (!m) return false;
      frozenAt = ms; draw(ms); return true;
    }

    function state() {
      const T = active ? (frozenAt != null ? frozenAt : performance.now() - startedAt) : (frozenAt != null ? frozenAt : 0);
      return { active: active, t: Math.round(T), frozen: frozenAt, seq: curSeq, reduced: reducedMode,
        assets: Object.assign({}, ready), stage: !!stageEl,
        canvas: canvasEl ? { w: canvasEl.width, h: canvasEl.height } : null,
        metrics: m ? { W: m.W, H: m.H, cx: Math.round(m.cx), cyEmblem: Math.round(m.cyEmblem), cyFloor: Math.round(m.cyFloor), emblemW: Math.round(m.emblemW), emblemH: Math.round(m.emblemH), R: Math.round(m.R), tile: m.tile, tileRect: m.tileRect ? { x: Math.round(m.tileRect.x), y: Math.round(m.tileRect.y), w: Math.round(m.tileRect.w), h: Math.round(m.tileRect.h) } : null } : null,
        tilePop: tilePop,
        skip: skipBtn ? (() => { const r = skipBtn.getBoundingClientRect(); const br = app.querySelector(".tt-bottom"); const b = br ? br.getBoundingClientRect() : null; return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), top: skipBtn.style.top, bottomBarTop: b ? Math.round(b.top) : null, overlapBottomBar: b ? r.bottom > b.top + 0.5 : null }; })() : null,
        events: events.slice(-24) };
    }

    return { preload: preload, start: start, stop: stop, state: state, freeze: freeze, isReduced: isReduced, TL: TL, SRC: SRC };
  })();

  /* v8.3 — ✨ 레벨 업 연출: LevelUpFx(캔버스 60fps) + LV 배지·이름/도시 라벨 + 남녀 '레벨 업!' 음성.
     G.levelup을 실시간 공유해 로컬·원격 모두 같은 순간에 보고 같은 성별 음성을 듣는다. 0.6초 후 건너뛰기 가능 */
  let lastLevelUpSeq = 0, levelUpVoiceTimer = null;
  function renderLevelUp() {
    const el = $("ttLevelUp"); if (!el) return;
    const lu = G && G.levelup;
    if (!lu) {
      if (lastLevelUpSeq) { LevelUpFx.stop(); el.hidden = true; el.classList.remove("show"); el.innerHTML = ""; el.dataset.seq = ""; lastLevelUpSeq = 0; clearTimeout(levelUpVoiceTimer); }
      return;
    }
    if (lu.seq === lastLevelUpSeq) return;
    lastLevelUpSeq = lu.seq;
    clearTimeout(levelUpVoiceTimer);
    const lv = Math.max(1, Math.min(3, lu.toLv || 1));
    el.dataset.lv = String(lv);
    el.dataset.seq = String(lu.seq);
    el.hidden = false;
    el.classList.remove("show");
    LevelUpFx.start(lu, el);
    void el.offsetWidth;
    el.classList.add("show");
    const reduced = LevelUpFx.isReduced();
    try { SFX.unlock(); } catch {}
    if (!reduced) { try { SFX.play("levelupBeam"); } catch {} }
    /* 음성: 업그레이드한 플레이어 캐릭터의 성별과 같은 목소리 (여성=하나·루나·하루 / 남성=지후·다니엘·렌) */
    const gender = Voice.genderOf(lu.charId);
    levelUpVoiceTimer = setTimeout(() => {
      Voice.play(lu.charId, "levelup", { gender: gender, lineId: "levelup", role: lu.pid === myId ? "me" : "other", text: "레벨 업!" });
    }, reduced ? 120 : 600);
  }

  let lastTurnVoiceKey = "";
  function maybeTurnVoice() {
    if (!G || G.phase !== "playing") return;
    if (G.turnState !== "awaitRoll" || G.pending || G.reaction || G.ult) return;
    const curP = cur();
    if (!curP || curP.id !== myId) return;
    const key = [G.room, G.round, G.turnIdx, G.dice ? G.dice.seq : 0].join("|");
    if (key === lastTurnVoiceKey) return;
    lastTurnVoiceKey = key;
    const last = Voice.last();
    if (last && Date.now() - last.at < 2200) return;
    if (Voice.isPlaying()) return;
    if (Math.random() < 0.32) {
      setTimeout(() => {
        if (!G || G.reaction || Voice.isPlaying()) return;
        Voice.play(myChar || curP.charId, "excited", { role: "turn" });
      }, 140);
    }
  }

  /* v8.9 — 프로필 카드 바로 아래 4열 '보유 땅' 미니 리스트 (탭 전환 없이 4명의 땅을 한눈에!)
     · 각 열은 G.order 순서로 상단 프로필 카드와 1:1 정렬 (grid-template-columns: repeat(N, 1fr))
     · 땅 칩: 주인 색 왼쪽 바 + 짧은 도시명 + LV0~LV3 배지 + 통행료(3K/4.5K/16K)
     · 목록은 max-height 58px 안에서 세로 스크롤 → 보드판·하단 주사위 버튼 보호 */
  let stripFlashes = {}, stripFlashTimer = null, lastCityLv = {}, lastCityOwner = {};
  let faceExpireTimer = null;   /* v9.2 — HUD 원형 얼굴 4.5초 만료 → joy 복귀 재렌더 */
  function fmtTollShort(n) {
    const v = Math.max(0, Math.round(Number(n) || 0));
    if (v >= 1000) { const k = Math.round((v / 1000) * 10) / 10; return String(k).replace(/\.0$/, "") + "K"; }
    return String(v);
  }
  /* v9.7 — 보유 땅 4열 스크롤 유지: 렌더때마다 innerHTML 을 김아엎으면 iOS 터치 스크롤이 맨 위로 밖다
     · 내용이 그대로면 DOM 재생성 0 · 바뀔 때는 열별 scrollTop 을 기억해 그대로 복원 */
  let lastOwnedHtml = "", ogScrollTops = {}, ogScrollBound = false;
  function updateOgFade(list) {
    if (!list) return;
    const col = list.closest ? list.closest(".tt-og-col") : null;
    if (!col) return;
    const scrollable = list.scrollHeight > list.clientHeight + 1;
    const more = scrollable && (list.scrollHeight - list.scrollTop - list.clientHeight > 2);
    col.classList.toggle("scrollable", scrollable);
    col.classList.toggle("more", more);
  }
  function bindOwnedScroll() {
    const grid = $("ttOwnedGrid"); if (!grid || ogScrollBound) return; ogScrollBound = true;
    grid.addEventListener("scroll", (e) => {
      const list = e.target;
      if (!list || !list.classList || !list.classList.contains("tt-og-list")) return;
      const pid = list.dataset.ogList; if (pid) ogScrollTops[pid] = list.scrollTop;
      updateOgFade(list);
    }, true);
  }
  function renderOwnedGrid() {
    const el = $("ttOwnedGrid"); if (!el) return;
    bindOwnedScroll();
    if (!G || !G.players) { el.innerHTML = ""; lastOwnedHtml = ""; el.style.removeProperty("--cols"); el.dataset.count = "0"; return; }
    const ids = (G.order || []).filter((id) => G.players[id]);
    el.style.setProperty("--cols", String(Math.max(1, ids.length)));
    el.dataset.count = String(ids.length);
    const tNow = Date.now();
    /* 렌더 전 현재 스크롤 위치 기억 */
    el.querySelectorAll(".tt-og-list").forEach((l) => { const pid = l.dataset.ogList; if (pid) ogScrollTops[pid] = l.scrollTop; });
    const html = ids.map((pid) => {
      const p = G.players[pid];
      const owned = CITY_IDS.filter((i) => G.tiles[i] && G.tiles[i].owner === pid);
      if (!owned.length) return `<div class="tt-og-col" data-og-pid="${escapeHtml(pid)}"><div class="tt-og-none">🏙 없음</div></div>`;
      const chips = owned.map((i) => {
        const t = G.tiles[i], tile = TILES[i];
        const toll = calcToll(i);
        const fl = stripFlashes[i] && stripFlashes[i].until > tNow;
        /* v9.8 — 독점 ×3 배지 · 🔒 담보 배지 */
        const mono = ownsWholeGroup(p, tile.group);
        const coll = !!t.collateral;
        return `<span class="tt-og-chip${fl ? " flash" : ""}${mono ? " mono" : ""}${coll ? " coll" : ""}" data-i="${i}" data-lv="${t.level}" data-mono="${mono ? 1 : 0}" data-coll="${coll ? 1 : 0}" style="--own:${tokenColor(p.charId)};--oc:${tokenColor(p.charId)};--ink:${tokenInk(p.charId)};--ink-sh:${tokenInkSh(p.charId)}" title="${escapeHtml(tile.name)} · LV${t.level} ${LEVEL_NAMES[t.level]} · 통행료 ${fmtN(toll)}G${mono ? " · 독점 ×3" : ""}${coll ? " · 🔒 담보" : ""}"><b class="tt-og-name">${escapeHtml(tile.name)}</b><i class="tt-og-lv">LV${t.level}</i>${mono ? `<i class="tt-og-x3">×3</i>` : ""}${coll ? `<i class="tt-og-lock" aria-label="담보">🔒</i>` : ""}<em class="tt-og-toll">${toll > 0 ? fmtTollShort(toll) : "—"}</em></span>`;
      }).join("");
      return `<div class="tt-og-col" data-og-pid="${escapeHtml(pid)}"><div class="tt-og-list" data-og-list="${escapeHtml(pid)}">${chips}</div></div>`;
    }).join("");
    if (html === lastOwnedHtml) {
      /* 내용 동일 → DOM 보존(스크롤이 튕기지 않는다) · 페이드 힌트만 갱신 */
      el.querySelectorAll(".tt-og-list").forEach((l) => updateOgFade(l));
      return;
    }
    lastOwnedHtml = html;
    el.innerHTML = html;
    el.querySelectorAll(".tt-og-list").forEach((l) => {
      const pid = l.dataset.ogList;
      const st = ogScrollTops[pid] || 0;
      if (st > 0) l.scrollTop = st;
      updateOgFade(l);
    });
    try { fitBoard(); } catch (e) {}
  }

  /* ============================================================
     v9.7 — 🏆 실시간 순위 뱃지(1등👑·2등·3등·꼴찌) + 🛡 버프/디뱁프 미니 알약
  ============================================================ */
  function computeRanking() {
    const out = {};
    if (!G || !G.players) return out;
    const ids = (G.order || []).filter((id) => G.players[id]);
    const items = ids.map((id, i) => {
      const p = G.players[id];
      return { id: id, idx: i, worth: netWorth(p), money: Math.round(Number(p.money) || 0), bankrupt: !!p.bankrupt };
    });
    items.sort((a, b) => (a.bankrupt - b.bankrupt) || (b.worth - a.worth) || (b.money - a.money) || (a.idx - b.idx));
    items.forEach((it, i) => { out[it.id] = { rank: i, total: items.length, worth: it.worth, money: it.money, last: i === items.length - 1 }; });
    return out;
  }
  function rankBadgeHtml(pid, rk) {
    if (!rk) return "";
    let cls = "r3", txt = "3등";
    if (rk.rank === 0) { cls = "r1"; txt = "👑 1등"; }
    else if (rk.last) { cls = "last"; txt = "꼴찌"; }
    else if (rk.rank === 1) { cls = "r2"; txt = "2등"; }
    else { cls = "r3"; txt = "3등"; }
    return `<span class="tt-rank ${cls}" data-rank="${rk.rank + 1}" data-rank-pid="${escapeHtml(pid)}" title="총자산 ${fmt(rk.worth)} · 현금 ${fmt(rk.money)}">${txt}</span>`;
  }
  /* 이 플레이어에게 지금 걸려 있는 효과 전부(실제 코드의 지속 효과만) */
  function playerStatusList(pid) {
    const p = G && G.players ? G.players[pid] : null;
    const out = [];
    if (!p || p.bankrupt) return out;
    const add = (id, kind, icon, text) => out.push({ id: id, kind: kind, icon: icon, text: text, key: id + ":" + text });
    if (p.restTurns > 0) add("rest", "debuff", "🔒", "쉼 " + p.restTurns + "턴");
    if (p.noBuildTurns > 0) add("nobuild", "debuff", "🚧", "건설금지 " + p.noBuildTurns + "턴");
    /* v11.2 — 🔒 비밀 개인 버프는 본인 카드(p.id === myId)에서만 표시! 다른 플레이어 카드에서는 완전히 숨김 (누구든 대칭 적용) */
    if (pid === myId) {
      if (p.taxFree) add("taxfree", "buff", "🧾", "세금면제");
      if (p.buildDiscount50) add("build50", "buff", "🧱", "건설 50%");
    }
    /* v9.8 — 🎪 피버 · 🛡️ 보호막 · 🛡️ 통행료면제 · 🎯 숫자지정 · 🤝 동맹 · 🏦 빚 */
    if (isFeverRound()) add("fever", "buff", "🎪", "피버 ×2");
    if (pid === myId) {
      if (p.patriot > 0) add("patriot", "buff", "🛡️", "배리어 ×" + p.patriot);
      if (p.shield > 0) add("shield", "buff", "🛡️", "보호막 ×" + p.shield);
      if (p.repair > 0) add("repair", "buff", "🔧", "복구권 ×" + p.repair);   /* v12.5 — 🔧 건물 수리 복구권 */
      if (p.tollFree > 0) add("tollfree", "buff", "🛡️", "통행료면제 ×" + p.tollFree);
      if (p.dicePick > 0) add("dicepick", "buff", "🎯", "숫자지정 ×" + p.dicePick);
    }
    if (p.ally && p.ally.turns > 0) { const al = G.players[p.ally.pid]; if (al && !al.bankrupt) add("ally", "buff", "🤝", "동맹 " + p.ally.turns + "턴"); }
    const debt = playerDebt(p);
    if (debt > 0) add("debt", "debuff", "🏦", "빚 -" + fmtTollShort(debt) + " " + playerDebtTurns(p) + "턴");
    const cp = cur();
    if (G.extraRoll && cp && cp.id === pid) add("extra", "buff", "🎲", "한 번 더");
    let up = 1, upN = 0, down = 0, fest = 0, festN = 0;
    for (const i of CITY_IDS) {
      const t = G.tiles[i]; if (!t || t.owner !== pid) continue;
      const tm = Number(t.tollMult) || 1;
      if (tm > 1) { up = Math.max(up, tm); upN++; }
      if (tm < 1) down++;
      if (t.festivalTurns > 0) { fest = Math.max(fest, t.festivalTurns); festN++; }
    }
    if (up > 1) add("tollup", "buff", "✨", "×" + up + (upN > 1 ? "·" + upN + "곳" : ""));
    if (fest > 0) add("fest", "buff", "🎉", "축제 " + fest + "턴" + (festN > 1 ? "·" + festN + "곳" : ""));
    if (down > 0) add("tolldown", "debuff", "📉", "반값" + (down > 1 ? "·" + down + "곳" : ""));
    if (G.global && G.global.tollTurns > 0) {
      const gm = Number(G.global.tollMult) || 1;
      const lab = String(G.global.label || "통행료 변동");
      let icon = "📊", word = lab;
      if (/호황/.test(lab)) { icon = "🏘️"; word = "호황"; }
      else if (/불황/.test(lab)) { icon = "🏚️"; word = "불황"; }
      else if (/급증/.test(lab)) { icon = "🧳"; word = "급증×" + gm; }
      else if (/감소/.test(lab)) { icon = "🕊️"; word = "감소×" + gm; }
      add("global", gm > 1 ? "buff" : "debuff", icon, word + " " + G.global.tollTurns + "턴");
    }
    return out;
  }
  function statusRowHtml(pid, now) {
    const list = playerStatusList(pid);
    const curFk = {};
    const items = [];
    list.forEach((x) => {
      const fk = pid + "|" + x.key; curFk[fk] = 1;
      if (!(fk in statusSeen)) { statusSeen[fk] = now; statusAnimated[fk] = false; }
      if (statusGone[fk]) delete statusGone[fk];
      statusLast[fk] = { kind: x.kind, icon: x.icon, text: x.text };
      items.push({ fk: fk, kind: x.kind, icon: x.icon, text: x.text, out: false });
    });
    /* 방금 풀린 효과 — 1.2초 동안 줄그은 흔적을 남기고 스르르 사라짐 */
    Object.keys(statusSeen).forEach((fk) => {
      if (fk.indexOf(pid + "|") !== 0 || curFk[fk]) return;
      const info = statusLast[fk];
      if (!info) { delete statusSeen[fk]; return; }
      if (!statusGone[fk]) statusGone[fk] = { fk: fk, pid: pid, kind: info.kind, icon: info.icon, text: info.text, until: now + STATUS_OUT_MS };
    });
    let wait = 0;
    Object.keys(statusGone).forEach((fk) => {
      const g = statusGone[fk]; if (g.pid !== pid) return;
      if (now >= g.until) { delete statusGone[fk]; delete statusSeen[fk]; delete statusLast[fk]; delete statusAnimated[fk]; delete statusAnimated[fk + "|out"]; return; }
      items.push({ fk: fk, kind: g.kind, icon: g.icon, text: g.text, out: true });
      wait = Math.max(wait, g.until - now);
    });
    const html = items.map((it) => {
      const fresh = !it.out && !statusAnimated[it.fk];
      const cls = "tt-pill " + it.kind + (it.out ? " out" : "") + (fresh ? " in-" + it.kind : "");
      return `<span class="${cls}" data-pill="${escapeHtml(it.fk)}"><i>${it.icon}</i>${it.out ? `<s>${escapeHtml(it.text)}</s>` : escapeHtml(it.text)}</span>`;
    }).join("");
    return { html: html, wait: wait };
  }
  function flashStatusPills(hud, now) {
    if (!hud) return;
    hud.querySelectorAll(".tt-pill").forEach((el) => {
      const fk = el.dataset.pill; if (!fk) return;
      try {
        if (el.classList.contains("in-buff") && !statusAnimated[fk]) {
          statusAnimated[fk] = true;
          el.animate([
            { transform: "scale(.45)", opacity: .3, filter: "brightness(2.1)" },
            { transform: "scale(1.22)", opacity: 1, filter: "brightness(1.35)", offset: .55 },
            { transform: "scale(1)", opacity: 1, filter: "brightness(1)" }
          ], { duration: 620, easing: "cubic-bezier(.2,1.5,.5,1)" });
        } else if (el.classList.contains("in-debuff") && !statusAnimated[fk]) {
          statusAnimated[fk] = true;
          el.animate([
            { transform: "translateX(0) scale(.5)", opacity: .2 }, 
            { transform: "translateX(-2.5px) scale(1.2)", opacity: 1, offset: .25 },
            { transform: "translateX(2.5px) scale(1.12)", offset: .42 },
            { transform: "translateX(-1.5px) scale(1.06)", offset: .58 },
            { transform: "translateX(1.2px) scale(1)", offset: .74 },
            { transform: "translateX(0) scale(1)", opacity: 1 }
          ], { duration: 760, easing: "ease-out" });
        } else if (el.classList.contains("out") && !statusAnimated[fk + "|out"]) {
          statusAnimated[fk + "|out"] = true;
          el.animate([
            { opacity: 1, transform: "translateY(0) scale(1)" },
            { opacity: 1, transform: "translateY(-1px) scale(1.06)", offset: .18 },
            { opacity: 0, transform: "translateY(-5px) scale(.86)" }
          ], { duration: STATUS_OUT_MS, easing: "ease-in", fill: "forwards" });
        }
      } catch (e) {}
    });
  }
  const rankAnimated = {};
  let lastHudHtml = "";
  function flashRankBadges(hud) {
    if (!hud) return;
    hud.querySelectorAll(".tt-rank").forEach((el) => {
      const pid = el.dataset.rankPid, rk = el.dataset.rank;
      if (!pid) return;
      const key = pid + ":" + rk;
      const prev = lastRankMap[pid];
      if (prev !== undefined && prev !== rk && !rankAnimated[key]) {
        Object.keys(rankAnimated).forEach((k) => { if (k.indexOf(pid + ":") === 0) delete rankAnimated[k]; });
        rankAnimated[key] = true;
        try {
          el.animate([
            { transform: "scale(1)" }, { transform: "scale(1.45) rotate(-6deg)", offset: .4 },
            { transform: "scale(.95) rotate(3deg)", offset: .7 }, { transform: "scale(1) rotate(0)" }
          ], { duration: 560, easing: "cubic-bezier(.2,1.5,.5,1)" });
        } catch (e) {}
      }
      lastRankMap[pid] = rk;
    });
  }

  let fitBoardRaf = 0;
  /* v10.6 — 세로 빈 틈 0: 세로 예산을 '보유 땅 줄 수(2~9줄)'로 먼저 배분한 뒤 남은 높이를 보드판이 100% 흡수
     · 보드판이 가로 꽉(10:10.45)이 되는 선에서 보유 땅 줄 수를 최대한 많이 잡고(기본 5~7줄),
       남는 세로(최대 1줄 = ~24px, 10:11 이내)는 보드판 높이로 흡수 → 배너↔보드·보드↔작업표시줄 빈 틈 0
     · 세로가 모자라면(짧은 화면) 10:10.45 비율 그대로 가로를 줄여 맞춤 → 잘림 0 */
  function fitBoard() {
    if (fitBoardRaf) return;
    fitBoardRaf = requestAnimationFrame(() => {
      fitBoardRaf = 0;
      const wrap = $("ttBoardWrap"), board = $("ttBoard"), game = $("ttPaneGame"), og = $("ttOwnedGrid");
      if (!wrap || !board || !game) return;
      const cs = getComputedStyle(wrap);
      const padL = parseFloat(cs.paddingLeft || 0), padR = parseFloat(cs.paddingRight || 0);
      const padT = parseFloat(cs.paddingTop || 0), padB = parseFloat(cs.paddingBottom || 0);
      const wAvail = wrap.clientWidth - padL - padR;
      const paneH = game.clientHeight;
      if (wAvail <= 10 || paneH <= 10) return;
      const hudEl = $("ttHud"), bnEl = $("ttHeroBanner");
      const hudH = hudEl ? hudEl.offsetHeight : 0;
      const bnH = bnEl ? bnEl.offsetHeight : 0;
      const avail = paneH - hudH - bnH;            // 보유 땅 + 보드판(wrap 패딩 포함) 세로 예산
      const hNat = wAvail * 1.045;                 // 가로 꽉일 때 보드판 자연 높이(10:10.45)
      const ROW = 24, OG_CHROME = 5;               // 보유 땅 한 줄 = 칩 22.6 + 간격 1.4 · 위아래 패딩 5
      let rows = Math.floor((avail - hNat - padT - padB - OG_CHROME) / ROW);
      rows = Math.max(2, Math.min(9, rows));
      let ogH = rows * ROW + OG_CHROME;
      let hAvail = avail - ogH - padT - padB;
      if (hAvail < 120) {                          // 아주 짧은 화면: 한 줄 더 줄여 보드판을 지킨다
        rows = Math.max(1, rows - 1); ogH = rows * ROW + OG_CHROME; hAvail = avail - ogH - padT - padB;
      }
      if (og) og.style.height = ogH + "px";
      let w, h;
      if (hAvail >= hNat) { w = wAvail; h = hAvail; }   // 가로 꽉 + 남는 세로는 보드판이 전부 흡수
      else { h = hAvail; w = h / 1.045; }                // 세로에 맞춘 비율 유지(가로 여백은 가운데)
      board.style.width = (Math.floor(w * 2) / 2) + "px";
      board.style.height = (Math.floor(h * 2) / 2) + "px";
    });
  }
  /* ============================================================
     v9.8 — 🚀 미사일·🌀 대지진 셰이크·🛡️ 보호막 방어 FX · 🏦 담보 대출 모달 · 🎯 주사위 지정권 선택기
  ============================================================ */
  let lastMissileSeq = 0, lastMissileBoomSeq = 0, lastShakeSeq = 0, lastShieldFxSeq = 0, lastRepairFxSeq = 0;
  /* v10.3 — ⚡ 필살기 컷인 컨트롤러 상태 */
  let lastUltSeq = 0, lastUltChargeSeq = 0, ultQuakeTimer = null, ultSkipTimer = null, ultHideTimer = null;
  const ultCutinLog = [], ultVibrateLog = [], nukeVibrateLog = [];
  function triggerUltQuake() {
    try {
      app.classList.remove("tt-quake", "tt-ult-shake"); void app.offsetWidth;
      app.classList.add("tt-quake", "tt-ult-shake");
      clearTimeout(ultQuakeTimer);
      ultQuakeTimer = setTimeout(() => { try { app.classList.remove("tt-quake", "tt-ult-shake"); } catch (e) {} }, 900);
    } catch (e) {}
  }
  function ultCutinPlay(u) {
    const el = $("ttUlt"); if (!el || !u) return;
    const cid = CHARS[u.charId] ? u.charId : "jihu";
    const def = ultDefOf(cid);
    lastUltSeq = u.seq;
    clearTimeout(ultHideTimer);
    el.hidden = false;
    el.classList.remove("out", "fallback");
    el.classList.add("show");
    el.dataset.char = cid; el.dataset.seq = String(u.seq);
    el.style.setProperty("--uc", tokenColor(cid));
    const title = $("ttUltTitle");
    if (title) { title.textContent = def.title; title.classList.remove("in"); void title.offsetWidth; title.classList.add("in"); }
    const sub = $("ttUltSub"); if (sub) sub.textContent = `${u.name}의 필살기 · ${def.desc}`;
    const top = $("ttUltTop"); if (top) { top.classList.remove("in"); void top.offsetWidth; top.classList.add("in"); }
    const skip = $("ttUltSkip");
    if (skip) { skip.hidden = true; clearTimeout(ultSkipTimer); ultSkipTimer = setTimeout(() => { if (skip && G && G.ult && G.ult.seq === u.seq) skip.hidden = false; }, ULT_SKIP_AT); }
    const v = $("ttUltVideo"), img = $("ttUltPoster");
    if (v && img) {
      const webp = ultMediaSrc(cid, "webp"), mp4 = ultMediaSrc(cid, "mp4");
      img.src = webp; img.hidden = true;
      try {
        v.poster = webp; v.muted = true; v.defaultMuted = true; v.playsInline = true;
        v.setAttribute("playsinline", ""); v.setAttribute("webkit-playsinline", "");
        v.onerror = () => { el.classList.add("fallback"); img.hidden = false; };
        v.src = mp4;
        try { v.currentTime = 0; } catch (e) {}
        const pr = v.play();
        if (pr && pr.catch) pr.catch(() => { el.classList.add("fallback"); img.hidden = false; });
      } catch (e) { el.classList.add("fallback"); img.hidden = false; }
    }
    /* 🌋 지진급 셰이크 + 📳 진동 + 🎙️ 필살기 보이스(ult_01) */
    triggerUltQuake();
    ultVibrate();
    try { Voice.play(cid, "ult", { lineId: "ult_01", text: "필살기!", role: u.pid === myId ? "me" : "other" }); } catch (e) {}
    ultCutinLog.push({ seq: u.seq, charId: cid, title: def.title, at: Date.now(), pid: u.pid, isBot: !!u.isBot, media: ultMediaSrc(cid, "mp4") });
    if (ultCutinLog.length > 40) ultCutinLog.shift();
  }
  function ultCutinHide() {
    const el = $("ttUlt"); if (!el) return;
    clearTimeout(ultSkipTimer);
    el.classList.remove("show");
    el.classList.add("out");
    clearTimeout(ultHideTimer);
    ultHideTimer = setTimeout(() => {
      const e = $("ttUlt"); if (e) { e.hidden = true; e.classList.remove("show", "out", "fallback"); }
      const v = $("ttUltVideo"); if (v) { try { v.pause(); } catch (err) {} }
      const sk = $("ttUltSkip"); if (sk) sk.hidden = true;
    }, 260);
  }
  /* ============================================================
     ✈️ v10.8 — 세계여행 시네마틱 컷인 (출발 → 컷인 2.0초 → 착지)
       · G.flight.seq 가 새로 바뀌는 순간(로컬·원격 동기화) 아래 중 하나면
         0.36초 뒤 컷인 등장: 「✈️ ○○로 출발!」 자막 + world-travel-cutin.mp4(무음 playsinline) + 제트기 휙 효과음
         ① 세계여행 칸에서 출발한 비행 ② ✈️ 지후(jihu)의 비행 — 전세 비행 필살기(reason==="ult") 포함
       · 2.0초 재생(또는 ended) → 페이드아웃 → 기존 2.6초 곡선 비행의 착지 연출로 자연스럽게 이어짐
       · 컷인 어디를 탭하거나 건너뛰기 버튼 → 즉시 닫기 · 영상 재생 실패 시 포스터 WebP 폴백
       · v10.9 — 지후 전세 비행이면 제목 「✈️ 지후의 전세 비행 · ○○로 출발!」 · 필살기 컷인(#ttUlt)이 열려 있으면
         닫힌 뒤에만 재생해 두 컷인이 겹치지 않음
  ============================================================ */
  function travelCutinQualifies(f) {
    if (!f || !TILES[f.to] || !TILES[f.from]) return false;
    if (TILES[f.from].type === "travel") return true;              /* ① 세계여행 칸 출발 */
    if (f.reason === "ult" && f.charId === "jihu") return true;   /* ②-1 ✈️ 지후 필살기 '전세 비행' */
    if (f.charId === "jihu") return true;                         /* ②-2 ✈️ 지후의 모든 비행(찬스 해외여행 등) */
    return false;
  }
  /* v12.4 — 발열 최적화: 컷인 영상이 닫힌 뒤 디코더·버퍼를 완전히 해제한다 (pause 만으로는 iOS 가 디코더를 잡고 있을 수 있음).
     다음에 열릴 때 각 Show 함수가 v.src 를 다시 넣어 재생한다. */
  function releaseCutinVideo(v) {
    if (!v) return;
    try { if (!v.paused) v.pause(); } catch (e) {}
    try { v.removeAttribute("src"); v.load(); } catch (e) {}
  }
  function travelCutinHide(skipped) {
    clearTimeout(cutinShowTimer); clearTimeout(cutinEndTimer);
    if (!cutinOpen) return;
    cutinOpen = false;
    const el = $("ttCutin");
    if (el) { el.classList.remove("show"); el.classList.add("out"); }
    clearTimeout(cutinHideTimer);
    cutinHideTimer = setTimeout(() => {
      const e = $("ttCutin"); if (e) { e.hidden = true; e.classList.remove("show", "out", "fallback"); }
      releaseCutinVideo($("ttCutinVideo"));
      const sk = $("ttCutinSkip"); if (sk) sk.hidden = true;
    }, 260);
    const last = travelCutinLog[travelCutinLog.length - 1];
    if (last && !last.endedAt) { last.endedAt = Date.now(); last.skipped = !!skipped; }
  }
  function travelCutinShow(f) {
    const el = $("ttCutin"), v = $("ttCutinVideo"), img = $("ttCutinPoster"), t = $("ttCutinTitle"), s = $("ttCutinSub"), sk = $("ttCutinSkip");
    if (!el || !f || !TILES[f.to] || !TILES[f.from]) return false;
    if (!travelCutinQualifies(f)) return false;   /* 세계여행 칸 출발 · 지후의 비행(전세 비행 필살기 포함)만 */
    const dest = TILES[f.to], origin = TILES[f.from];
    const jihuUlt = (f.reason === "ult" && f.charId === "jihu");
    const jihuFly = (f.charId === "jihu" && origin.type !== "travel");
    clearTimeout(cutinShowTimer); clearTimeout(cutinEndTimer); clearTimeout(cutinHideTimer);
    el.hidden = false;
    el.classList.remove("out", "fallback");
    el.classList.add("show");
    el.dataset.seq = String(f.seq || 0);
    el.dataset.kind = jihuUlt ? "jihu-ult" : (jihuFly ? "jihu-fly" : "travel");
    lastCutinSeq = f.seq || 0;
    if (t) {
      const title = jihuUlt ? `✈️ 지후의 전세 비행 · ${dest.name}${josaRo(dest.name)} 출발!` : `✈️ ${dest.name}${josaRo(dest.name)} 출발!`;
      t.textContent = title;
      t.classList.toggle("long", title.length > TRAVEL_CUTIN.longAt);
      t.classList.remove("in"); void t.offsetWidth; t.classList.add("in");
    }
    if (s) s.textContent = jihuUlt
      ? `${f.name}의 필살기 · ${origin.name} → ${dest.name}`
      : (jihuFly ? `${f.name}의 비행 · ${origin.name} → ${dest.name}` : `${f.name}의 세계여행 · ${origin.name} → ${dest.name}`);
    if (sk) sk.hidden = false;
    if (v && img) {
      img.src = TRAVEL_CUTIN.webp; img.hidden = true;
      try {
        v.poster = TRAVEL_CUTIN.webp; v.muted = true; v.defaultMuted = true; v.playsInline = true;
        v.setAttribute("playsinline", ""); v.setAttribute("webkit-playsinline", "");
        v.onerror = () => { el.classList.add("fallback"); img.hidden = false; };
        v.onended = () => { try { travelCutinHide(false); } catch (e) {} };
        v.src = TRAVEL_CUTIN.mp4;
        try { v.currentTime = 0; } catch (e) {}
        const pr = v.play();
        if (pr && pr.catch) pr.catch(() => { el.classList.add("fallback"); img.hidden = false; });
      } catch (e) { el.classList.add("fallback"); img.hidden = false; }
    }
    cutinOpen = true;
    /* 🔊 제트기 휙! — 컷인 등장과 함께 상승 비행 패스(CC0 plane-fly) 한 번 더 */
    try { PlaneAudio.play("fly"); } catch (e) {}
    /* 영상 ended 가 안 오는 환경(포스터 폴백 등) 대비 안전 타이머 */
    cutinEndTimer = setTimeout(() => { try { travelCutinHide(false); } catch (e) {} }, TRAVEL_CUTIN.ms + 120);
    travelCutinLog.push({ seq: f.seq, pid: f.pid, from: f.from, to: f.to, name: f.name, dest: dest.name, charId: f.charId || "", reason: f.reason || "", kind: jihuUlt ? "jihu-ult" : (jihuFly ? "jihu-fly" : "travel"), title: t ? t.textContent : "", sub: s ? s.textContent : "", at: Date.now(), media: TRAVEL_CUTIN.mp4 });
    if (travelCutinLog.length > 40) travelCutinLog.shift();
    return true;
  }
  function travelCutinTrigger(f) {
    if (!f || window.__ttFast) return;
    if (!travelCutinQualifies(f)) return;   /* v10.9 — 조건 밖 비행이면 타이머도 걸지 않음 */
    const reduced = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    if (reduced) return;
    clearTimeout(cutinShowTimer);
    const waitAndShow = () => {
      if (!G || !G.flight || G.flight.seq !== f.seq) return;
      /* v10.9 — ⚡ 필살기 컷인(#ttUlt)이 아직 열려 있으면 닫힌 뒤에 재생(두 컷인 겹침 0) */
      if (G.ult) { cutinShowTimer = setTimeout(waitAndShow, 150); return; }
      try { travelCutinShow(G.flight); } catch (e) {}
    };
    cutinShowTimer = setTimeout(waitAndShow, TRAVEL_CUTIN.at);
  }
  function travelCutinReset() {
    clearTimeout(cutinShowTimer); clearTimeout(cutinHideTimer); clearTimeout(cutinEndTimer);
    cutinShowTimer = cutinHideTimer = cutinEndTimer = null; cutinOpen = false;
    const el = $("ttCutin"); if (el) { el.hidden = true; el.classList.remove("show", "out", "fallback"); }
    releaseCutinVideo($("ttCutinVideo"));
    const sk = $("ttCutinSkip"); if (sk) sk.hidden = true;
  }
  /* ============================================================
     v11.2 — ☄️ 메테오! 시네마틱 컷인 (오디오 포함)
       · G.meteorCutin 이 새 seq 로 바뀌는 순간(로컬·원격 동기화) 중앙 오버레이로 meteor-cutin.mp4 재생
       · 컷인 동안 BGM 은 짜게 duck(0.12) → 메테오 영상 오디오가 주인공 · 끝나면 BGM 복귀
       · window.__win98Muted 존중 · 자동재생 거부 시 음소거 재생 폴백 · 영상 실패 시 CSS 메테오 폭발만
       · 화면 탭 / [건너뛰기 ▶](1.2초 뒤) → 즉시 스킵 · 10.35초 안전 타이머
       · fireNuke() 가 waiters 로 컷인 종료를 기다렸다가 도시 3칸 초토화 → BGM 복귀
  ============================================================ */
  function meteorCutinShow(info) {
    const el = $("ttMeteorCutin"), v = $("ttMeteorVideo"), t = $("ttMeteorTitle"), s = $("ttMeteorSub"), sk = $("ttMeteorSkip");
    if (!el || !info) return false;
    if (meteorCutinOpen) meteorCutinClose(false, true);
    clearTimeout(meteorCutinTimer); clearTimeout(meteorCutinHideTimer); clearTimeout(meteorCutinSkipTimer);
    el.hidden = false; el.classList.remove("out", "fallback"); el.classList.add("show");
    el.dataset.seq = String(info.seq || 0);
    if (t) {
      const title = `☄️ 메테오! ${info.city || ""}`;
      t.textContent = title;
      t.classList.remove("in"); void t.offsetWidth; t.classList.add("in");
    }
    if (s) s.textContent = `${info.name || ""}의 메테오 · 최대 3칸 초토화!`;
    if (sk) sk.hidden = true;
    if (v) {
      const failFallback = () => { try { el.classList.add("fallback"); setTimeout(() => { try { if (meteorCutinOpen) meteorCutinClose(true); } catch (e) {} }, 500); } catch (e) {} };
      try {
        try { v.pause(); } catch (e) {}
        v.playsInline = true; v.setAttribute("playsinline", ""); v.setAttribute("webkit-playsinline", "");
        v.onerror = failFallback;
        v.onended = () => { try { meteorCutinClose(false); } catch (e) {} };
        v.src = METEOR_CUTIN.mp4;
        try { v.currentTime = 0; } catch (e) {}
        const gMuted = !!window.__win98Muted;
        v.muted = gMuted; v.defaultMuted = gMuted; try { v.volume = gMuted ? 0 : 1; } catch (e) {}
        const pr = v.play();
        if (pr && pr.catch) pr.catch(() => {
          /* iOS 등 자동재생 거부 → 음소거로 재생 계속 (영상은 보이게) */
          try { v.muted = true; v.defaultMuted = true; const pr2 = v.play(); if (pr2 && pr2.catch) pr2.catch(failFallback); } catch (e2) { failFallback(); }
        });
      } catch (e) { failFallback(); }
    }
    try { Bgm.setDuck(METEOR_CUTIN.duck, 200); } catch (e) {}
    try { triggerNukeQuake(); } catch (e) {}
    try { vibrateNuke(); } catch (e) {}
    meteorCutinOpen = true;
    meteorCutinSkipTimer = setTimeout(() => { try { const b = $("ttMeteorSkip"); if (b) b.hidden = false; } catch (e) {} }, window.__ttFast ? 50 : METEOR_CUTIN.skipAt);
    meteorCutinTimer = setTimeout(() => { try { meteorCutinClose(false); } catch (e) {} }, METEOR_CUTIN.ms + 350);
    meteorCutinLog.push({ seq: info.seq, pid: info.pid, name: info.name, city: info.city, to: info.to, blast: (info.blast || []).slice(), at: Date.now(), media: METEOR_CUTIN.mp4, muted: !!window.__win98Muted });
    if (meteorCutinLog.length > 40) meteorCutinLog.shift();
    return true;
  }
  function meteorCutinClose(skipped, silent) {
    clearTimeout(meteorCutinTimer); clearTimeout(meteorCutinSkipTimer);
    const wasOpen = meteorCutinOpen;
    meteorCutinOpen = false;
    const el = $("ttMeteorCutin");
    if (el) { el.classList.remove("show"); el.classList.add("out"); }
    clearTimeout(meteorCutinHideTimer);
    const finish = () => {
      const e = $("ttMeteorCutin"); if (e) { e.hidden = true; e.classList.remove("show", "out", "fallback"); }
      releaseCutinVideo($("ttMeteorVideo"));
      const sk = $("ttMeteorSkip"); if (sk) sk.hidden = true;
    };
    if (silent) finish(); else meteorCutinHideTimer = setTimeout(finish, 240);
    if (wasOpen) {
      try { Bgm.setDuck(1, 450); } catch (e) {}
      const last = meteorCutinLog[meteorCutinLog.length - 1];
      if (last && !last.endedAt) { last.endedAt = Date.now(); last.skipped = !!skipped; }
    }
    while (meteorCutinWaiters.length) { try { meteorCutinWaiters.shift()(); } catch (e) {} }
  }
  function meteorCutinReset() {
    clearTimeout(meteorCutinTimer); clearTimeout(meteorCutinHideTimer); clearTimeout(meteorCutinSkipTimer);
    meteorCutinTimer = meteorCutinHideTimer = meteorCutinSkipTimer = null; meteorCutinOpen = false; lastMeteorCutinSeq = 0;
    const el = $("ttMeteorCutin"); if (el) { el.hidden = true; el.classList.remove("show", "out", "fallback"); }
    const v = $("ttMeteorVideo"); if (v) { try { v.pause(); } catch (e) {} }
    releaseCutinVideo(v);
    const sk = $("ttMeteorSkip"); if (sk) sk.hidden = true;
    while (meteorCutinWaiters.length) { try { meteorCutinWaiters.shift()(); } catch (e) {} }
  }
  /* ============================================================
     v12.2 — 🛡️ 배리어! 시네마틱 컷인 (황금 돔 · 오디오 포함)
       · G.barrierCutin 이 새 seq 로 바뀌는 순간(로컬·원격 동기화) 중앙 오버레이로 barrier-cutin.mp4 재생
       · 컷인 동안 BGM 은 duck(0.12) → 배리어 영상 오디오가 주인공 · 끝나면 BGM 복귀
       · window.__win98Muted 존중 · 자동재생 거부 시 음소거 재생 폴백 · 영상 실패 시 CSS 폴백만
       · 화면 탭 / [건너뛰기 ▶](1.2초 뒤) → 즉시 스킵 · 10.35초 안전 타이머
       · fireMissile()·fireNuke() 가 barrierCutinRun() 으로 컷인 종료를 기다렸다가 요격 결과·초토화 진행
  ============================================================ */
  function barrierCutinShow(info) {
    const el = $("ttBarrierCutin"), v = $("ttBarrierVideo"), t = $("ttBarrierTitle"), s = $("ttBarrierSub"), sk = $("ttBarrierSkip");
    if (!el || !info) return false;
    if (barrierCutinOpen) barrierCutinClose(false, true);
    clearTimeout(barrierCutinTimer); clearTimeout(barrierCutinHideTimer); clearTimeout(barrierCutinSkipTimer);
    el.hidden = false; el.classList.remove("out", "fallback"); el.classList.add("show");
    el.dataset.seq = String(info.seq || 0);
    if (t) {
      const title = `🛡️ 배리어! ${info.name || ""}`;
      t.textContent = title;
      t.classList.remove("in"); void t.offsetWidth; t.classList.add("in");
    }
    if (s) s.textContent = `${info.name || ""}의 황금 돔이 공격을 산산조각 냈다!`;
    if (sk) sk.hidden = true;
    if (v) {
      const failFallback = () => { try { el.classList.add("fallback"); setTimeout(() => { try { if (barrierCutinOpen) barrierCutinClose(true); } catch (e) {} }, 500); } catch (e) {} };
      try {
        try { v.pause(); } catch (e) {}
        v.playsInline = true; v.setAttribute("playsinline", ""); v.setAttribute("webkit-playsinline", "");
        v.onerror = failFallback;
        v.onended = () => { try { barrierCutinClose(false); } catch (e) {} };
        v.src = BARRIER_CUTIN.mp4;
        try { v.currentTime = 0; } catch (e) {}
        const gMuted = !!window.__win98Muted;
        v.muted = gMuted; v.defaultMuted = gMuted; try { v.volume = gMuted ? 0 : 1; } catch (e) {}
        const pr = v.play();
        if (pr && pr.catch) pr.catch(() => {
          /* iOS 등 자동재생 거부 → 음소거로 재생 계속 (영상은 보이게) */
          try { v.muted = true; v.defaultMuted = true; const pr2 = v.play(); if (pr2 && pr2.catch) pr2.catch(failFallback); } catch (e2) { failFallback(); }
        });
      } catch (e) { failFallback(); }
    }
    try { Bgm.setDuck(BARRIER_CUTIN.duck, 200); } catch (e) {}
    try { vibrateBarrier(); } catch (e) {}
    barrierCutinOpen = true;
    barrierCutinSkipTimer = setTimeout(() => { try { const b = $("ttBarrierSkip"); if (b) b.hidden = false; } catch (e) {} }, window.__ttFast ? 50 : BARRIER_CUTIN.skipAt);
    barrierCutinTimer = setTimeout(() => { try { barrierCutinClose(false); } catch (e) {} }, BARRIER_CUTIN.ms + 350);
    barrierCutinLog.push({ seq: info.seq, pid: info.pid || null, name: info.name || "", ids: (info.ids || (info.pid ? [info.pid] : [])).slice(), atk: info.atk || "", atkId: info.atkId || null, kind: info.kind || "missile", city: info.city || "", tiles: (info.tiles || []).slice(), at: Date.now(), media: BARRIER_CUTIN.mp4, muted: !!window.__win98Muted });
    if (barrierCutinLog.length > 40) barrierCutinLog.shift();
    return true;
  }
  function barrierCutinClose(skipped, silent) {
    clearTimeout(barrierCutinTimer); clearTimeout(barrierCutinSkipTimer);
    const wasOpen = barrierCutinOpen;
    barrierCutinOpen = false;
    const el = $("ttBarrierCutin");
    if (el) { el.classList.remove("show"); el.classList.add("out"); }
    clearTimeout(barrierCutinHideTimer);
    const finish = () => {
      const e = $("ttBarrierCutin"); if (e) { e.hidden = true; e.classList.remove("show", "out", "fallback"); }
      releaseCutinVideo($("ttBarrierVideo"));
      const sk = $("ttBarrierSkip"); if (sk) sk.hidden = true;
    };
    if (silent) finish(); else barrierCutinHideTimer = setTimeout(finish, 240);
    if (wasOpen) {
      try { Bgm.setDuck(1, 450); } catch (e) {}
      const last = barrierCutinLog[barrierCutinLog.length - 1];
      if (last && !last.endedAt) { last.endedAt = Date.now(); last.skipped = !!skipped; }
    }
    while (barrierCutinWaiters.length) { try { barrierCutinWaiters.shift()(); } catch (e) {} }
  }
  function barrierCutinReset() {
    clearTimeout(barrierCutinTimer); clearTimeout(barrierCutinHideTimer); clearTimeout(barrierCutinSkipTimer);
    barrierCutinTimer = barrierCutinHideTimer = barrierCutinSkipTimer = null; barrierCutinOpen = false; lastBarrierCutinSeq = 0;
    const el = $("ttBarrierCutin"); if (el) { el.hidden = true; el.classList.remove("show", "out", "fallback"); }
    const v = $("ttBarrierVideo"); if (v) { try { v.pause(); } catch (e) {} }
    releaseCutinVideo(v);
    const sk = $("ttBarrierSkip"); if (sk) sk.hidden = true;
    while (barrierCutinWaiters.length) { try { barrierCutinWaiters.shift()(); } catch (e) {} }
  }
  /* v12.2 — 🛡️ 배리어! 컷인 실행: G.barrierCutin 발행 → 로컬·원격 동시 재생 → 끝나거나 스킵될 때까지 대기 → 상태 정리 */
  async function barrierCutinRun(info) {
    if (!G || window.__ttFast || window.__ttSkipBarrierCutin) return false;
    const cs = (G.barrierCutinSeq = (G.barrierCutinSeq || 0) + 1);
    G.barrierCutin = Object.assign({ seq: cs, at: Date.now() }, info || {});
    publish();
    if (barrierCutinOpen) await new Promise((res) => barrierCutinWaiters.push(res));
    if (G && G.barrierCutin && G.barrierCutin.seq === cs) { G.barrierCutin = null; publish(); }
    return true;
  }
  function vibrateBarrier() {
    try {
      const vib = typeof navigator !== "undefined" && typeof navigator.vibrate === "function";
      if (vib) navigator.vibrate([90, 40, 160]);
      return vib;
    } catch (e) { return false; }
  }
  /* v11.2 — 비-iOS 진동(지원 기기만) + 로그 */
  function vibrateNuke() {
    try {
      const vib = typeof navigator !== "undefined" && typeof navigator.vibrate === "function";
      nukeVibrateLog.push({ at: Date.now(), supported: vib });
      if (nukeVibrateLog.length > 40) nukeVibrateLog.shift();
      if (vib) navigator.vibrate([140, 50, 260, 70, 360]);
      return vib;
    } catch (e) { return false; }
  }
  let quakeShakeTimer = null, shieldBlockTimer = null, repairBlockTimer = null;
  let loanOpen = false, lastLoanHtml = "";
  let dicePickSel = { d1: 0, d2: 0, key: "" };
  function triggerQuakeShake() {
    try {
      app.classList.remove("tt-quake"); void app.offsetWidth; app.classList.add("tt-quake");
      clearTimeout(quakeShakeTimer);
      quakeShakeTimer = setTimeout(() => { try { app.classList.remove("tt-quake"); } catch (e) {} }, 640);
    } catch (e) {}
  }
  /* v11.2 — ☄️ 메테오 충돌: v10.3 필살기와 같은 지진급 다축 셰이크(.tt-quake.tt-ult-shake ±10px·±0.9deg) */
  let nukeQuakeTimer = null;
  function triggerNukeQuake() {
    try {
      app.classList.remove("tt-quake", "tt-ult-shake"); void app.offsetWidth;
      app.classList.add("tt-quake", "tt-ult-shake");
      clearTimeout(nukeQuakeTimer);
      nukeQuakeTimer = setTimeout(() => { try { app.classList.remove("tt-quake", "tt-ult-shake"); } catch (e) {} }, 950);
    } catch (e) {}
  }
  /* v12.5 — 🔧 건물 수리 복구권 자동 발동 연출: 타일에 반짝 복구 펄스 + 🔧✨ 버스트 */
  function playRepairFx(idx) {
    const layer = $("ttFxLayer"), tileEl = document.querySelector(`.tt-tile[data-i="${idx}"]`);
    if (tileEl) {
      tileEl.classList.remove("tt-shield-block", "tt-repair-pulse"); void tileEl.offsetWidth; tileEl.classList.add("tt-shield-block", "tt-repair-pulse");
      clearTimeout(repairBlockTimer);
      repairBlockTimer = setTimeout(() => { try { tileEl.classList.remove("tt-shield-block", "tt-repair-pulse"); } catch (e) {} }, 1080);
    }
    if (!layer || !tileEl) return;
    const lr = layer.getBoundingClientRect(), r = tileEl.getBoundingClientRect();
    const s = document.createElement("div"); s.className = "tt-shield-burst tt-repair-burst";
    s.style.left = (r.left - lr.left + r.width / 2).toFixed(1) + "px";
    s.style.top = (r.top - lr.top + r.height / 2).toFixed(1) + "px";
    s.style.setProperty("--ss", Math.max(34, r.width * 1.5).toFixed(1) + "px");
    s.innerHTML = `<i>🔧</i><b>✨</b>`;
    layer.appendChild(s);
    setTimeout(() => { if (s.parentNode) s.parentNode.removeChild(s); }, 1120);
  }
  function playShieldBlock(idx) {
    const layer = $("ttFxLayer"), tileEl = document.querySelector(`.tt-tile[data-i="${idx}"]`);
    if (tileEl) {
      tileEl.classList.remove("tt-shield-block"); void tileEl.offsetWidth; tileEl.classList.add("tt-shield-block");
      clearTimeout(shieldBlockTimer);
      shieldBlockTimer = setTimeout(() => { try { tileEl.classList.remove("tt-shield-block"); } catch (e) {} }, 1080);
    }
    if (!layer || !tileEl) return;
    const lr = layer.getBoundingClientRect(), r = tileEl.getBoundingClientRect();
    const s = document.createElement("div"); s.className = "tt-shield-burst";
    s.style.left = (r.left - lr.left + r.width / 2).toFixed(1) + "px";
    s.style.top = (r.top - lr.top + r.height / 2).toFixed(1) + "px";
    s.style.setProperty("--ss", Math.max(34, r.width * 1.5).toFixed(1) + "px");
    s.innerHTML = `<i>🛡️</i><b>✨</b>`;
    layer.appendChild(s);
    setTimeout(() => { if (s.parentNode) s.parentNode.removeChild(s); }, 1120);
  }
  function dicePickOpenNow() {
    const me = myPlayer(), cp = cur();
    return !!(G && G.phase === "playing" && me && cp && cp.id === myId && cp.id === me.id && G.turnState === "awaitRoll" && !G.pending && !G.reaction && !G.levelup && !G.card && !G.ult && (me.dicePick || 0) > 0 && !me.isBot);
  }
  function renderDicePick() {
    const el = $("ttDicePick"), body = $("ttDicePickBody");
    if (!el || !body) return;
    const open = dicePickOpenNow();
    if (!open) { if (!el.hidden) { el.hidden = true; el.dataset.open = "0"; } return; }
    const me = myPlayer();
    const key = [G.round, G.turnIdx, G.dice ? G.dice.seq : 0, me.dicePick].join("|");
    if (dicePickSel.key !== key) dicePickSel = { d1: 0, d2: 0, key: key };
    const row = (which, sel) => [1, 2, 3, 4, 5, 6].map((n) => `<button type="button" class="tt-dp-num${sel === n ? " on" : ""}" data-dp="${which}" data-val="${n}" aria-pressed="${sel === n}">${n}</button>`).join("");
    const sum = (dicePickSel.d1 && dicePickSel.d2) ? dicePickSel.d1 + dicePickSel.d2 : 0;
    const rec = botDicePick(me);
    body.innerHTML = `<div class="tt-dp-card">
      <div class="tt-dp-banner">🎯 주사위 숫자 지정권!</div>
      <div class="tt-dp-desc">원하는 주사위 눈(1~6)을 고르면 그 합계만큼 정확히 착지해요! <small>지정권 ×${me.dicePick}</small></div>
      <div class="tt-dp-rows">
        <div class="tt-dp-row"><span class="tt-dp-lbl">🎲 주사위 1</span><div class="tt-dp-nums">${row("d1", dicePickSel.d1)}</div></div>
        <div class="tt-dp-row"><span class="tt-dp-lbl">🎲 주사위 2</span><div class="tt-dp-nums">${row("d2", dicePickSel.d2)}</div></div>
      </div>
      <div class="tt-dp-sum">${sum ? `합계 <b>${dicePickSel.d1} + ${dicePickSel.d2} = ${sum}</b>칸!` : "두 주사위 눈을 골라 주세요"}</div>
      <div class="tt-dp-btns">
        <button type="button" class="tt-btn tt-btn-gold tt-btn-big" id="ttDicePickGo" ${sum ? "" : "disabled"}>🎲 이 숫자로 굴리기!</button>
        <button type="button" class="tt-btn tt-btn-blue" id="ttDicePickAuto">✨ 추천 숫자로 (${rec.d1}+${rec.d2})</button>
      </div>
    </div>`;
    if (el.hidden) el.hidden = false;
    el.dataset.open = "1"; el.dataset.d1 = String(dicePickSel.d1); el.dataset.d2 = String(dicePickSel.d2);
  }
  function renderLoanModal() {
    const el = $("ttLoan"), body = $("ttLoanBody"), btn = $("ttLoanBtn");
    if (btn) btn.hidden = !(G && G.phase === "playing");
    if (!el || !body) return;
    const me = myPlayer();
    if (!loanOpen || !G || G.phase !== "playing" || !me || me.bankrupt) { if (!el.hidden) el.hidden = true; lastLoanHtml = ""; return; }
    const cols = CITY_IDS.filter((i) => G.tiles[i].owner === me.id);
    const loanable = cols.filter((i) => !G.tiles[i].collateral && loanOfferOf(i) > 0);
    const coll = cols.filter((i) => G.tiles[i].collateral && G.tiles[i].collateral.pid === me.id);
    const debt = playerDebt(me);
    const loanCards = loanable.map((i) => {
      const tile = TILES[i], st = G.tiles[i], amt = loanOfferOf(i), repay = Math.round((amt * (1 + LOAN_INTEREST)) / 100) * 100;
      return `<div class="tt-loan-item" data-tile="${i}" data-loan-item="1">
        <span class="tt-li-ico">${tile.icon}</span>
        <span class="tt-li-info"><b>${escapeHtml(tile.name)}</b><small>LV${st.level} ${LEVEL_NAMES[st.level]} · 가치 ${fmtN(cityValue(tile.price, st.level))}G</small></span>
        <span class="tt-li-amt"><b>+${fmtN(amt)}G</b><small>상환 ${fmtN(repay)}G</small></span>
        <button type="button" class="tt-btn tt-btn-gold tt-loan-act" data-loan-act="loan" data-tile="${i}">🏦 대출</button>
      </div>`;
    }).join("");
    const collCards = coll.map((i) => {
      const tile = TILES[i], t = G.tiles[i], c = t.collateral;
      const canPay = me.money >= c.repay;
      return `<div class="tt-loan-item coll" data-tile="${i}" data-loan-item="1" data-coll="1">
        <span class="tt-li-ico">🔒</span>
        <span class="tt-li-info"><b>${escapeHtml(tile.name)}</b><small>LV${t.level} ${LEVEL_NAMES[t.level]} · 남은 ${c.turnsLeft}턴</small></span>
        <span class="tt-li-amt"><b>상환 ${fmtN(c.repay)}G</b><small>원금 ${fmtN(c.amount)}G + 이자 10%</small></span>
        <button type="button" class="tt-btn tt-btn-green tt-loan-act" data-loan-act="repay" data-tile="${i}" ${canPay ? "" : "disabled"}>💰 상환</button>
      </div>`;
    }).join("");
    const html = `<div class="tt-loan-card">
      <div class="tt-loan-head"><b>🏦 담보 대출</b><button type="button" class="tt-loan-x" data-loan-act="close" aria-label="담보 대출 닫기">✕</button></div>
      <div class="tt-loan-info">보유 현금 <b>${fmt(me.money)}</b>${debt > 0 ? ` · 🏦 빚 <b class="debt">-${fmt(debt)}</b>` : ""}</div>
      <div class="tt-loan-note">내 도시를 담보로 현재 가치의 70%를 즉시 대출! 기한 5턴 · 조기 상환은 이자 10% 포함 · 기한 내 못 갚으면 은행 압류(빈 땅)!</div>
      <div class="tt-loan-sec">🏦 대출 가능한 내 도시${loanCards ? ` (${loanable.length})` : ""}</div>
      <div class="tt-loan-list">${loanCards || `<div class="tt-loan-empty">대출 가능한 도시가 없어요</div>`}</div>
      <div class="tt-loan-sec">🔒 담보 잡힌 도시${collCards ? ` (${coll.length})` : ""}</div>
      <div class="tt-loan-list">${collCards || `<div class="tt-loan-empty">담보 잡힌 도시가 없어요</div>`}</div>
    </div>`;
    if (el.hidden) el.hidden = false;
    if (html === lastLoanHtml) return;
    lastLoanHtml = html;
    body.innerHTML = html;
  }

  function renderGame() {
    if (!G) return;
    if (gameKey() !== lastGameKey) {
      lastGameKey = gameKey();
      buildBoardDOM();
      lastFxSeq = 0;
      lastFlightSeq = 0;
      lastMeteorCutinSeq = 0;
      lastBarrierCutinSeq = 0;
      lastCityLv = {}; lastCityOwner = {}; stripFlashes = {};
      try { MoneyRoller.reset(); } catch (e) {}   /* v8.7 — 새 판: 롤링 상태 초기화 */
      PlaneAudio.preload();
    }
    if (G.fx && G.fx.seq && G.fx.seq !== lastFxSeq) {
      lastFxSeq = G.fx.seq;
      if (G.fx.type) { SFX.play(G.fx.type, G.fx); }
    }
    /* v11.2 — ☄️ 메테오! 시네마틱 컷인 (G.meteorCutin seq 변화 감지 → 로컬·원격 같은 순간 재생) */
    if (G.meteorCutin && G.meteorCutin.seq && G.meteorCutin.seq !== lastMeteorCutinSeq) {
      lastMeteorCutinSeq = G.meteorCutin.seq;
      try { meteorCutinShow(G.meteorCutin); } catch (e) {}
    } else if (!G.meteorCutin && lastMeteorCutinSeq) {
      lastMeteorCutinSeq = 0;
      if (meteorCutinOpen) { try { meteorCutinClose(true); } catch (e) {} }
    }
    /* v12.2 — 🛡️ 배리어! 시네마틱 컷인 (G.barrierCutin seq 변화 감지 → 로컬·원격 같은 순간 재생) */
    if (G.barrierCutin && G.barrierCutin.seq && G.barrierCutin.seq !== lastBarrierCutinSeq) {
      lastBarrierCutinSeq = G.barrierCutin.seq;
      try { barrierCutinShow(G.barrierCutin); } catch (e) {}
    } else if (!G.barrierCutin && lastBarrierCutinSeq) {
      lastBarrierCutinSeq = 0;
      if (barrierCutinOpen) { try { barrierCutinClose(true); } catch (e) {} }
    }
    /* v8.0 — 세계여행 비행 시작 감지 (로컬·원격 모두 동일 seq → 같은 순간 재생) */
    if (G.flight && G.flight.seq && G.flight.seq !== lastFlightSeq) {
      lastFlightSeq = G.flight.seq;
      FlightFx.start(G.flight);
      travelCutinTrigger(G.flight);   /* v10.8 — 세계여행 칸 출발이면 이륙 0.36초 뒤 시네마틱 컷인 */
    }
    /* v9.8 — 🚀 미사일 발사·폭발 · 🌀 대지진 셰이크 · 🛡️ 보호막 방어 FX 동기화 */
    if (G.missile && G.missile.seq) {
      if (G.missile.seq !== lastMissileSeq) {
        lastMissileSeq = G.missile.seq; lastMissileBoomSeq = 0;
        MissileFx.start(G.missile);
      }
      if (G.missile.boom && lastMissileBoomSeq !== G.missile.seq) {
        lastMissileBoomSeq = G.missile.seq;
        if (G.missile.intercepted) {
          /* v11.2 — 🛡️ 배리어 요격: 피해 없음 · 하늘에서 역방향 요격 궤적 + 공중 교차 폭발. 메테오가 일부만 막히면 지상 충돌 폭발도 같이 연출 */
          if (G.missile.nuclear && !G.missile.fullIntercept) { MissileFx.boom(G.missile.to, true, G.missile.blast); triggerNukeQuake(); }
          MissileFx.intercept(G.missile.from, G.missile.to, { nuclear: !!G.missile.nuclear, tiles: G.missile.protectedTiles || [G.missile.to], full: !!G.missile.fullIntercept });
        } else {
          MissileFx.boom(G.missile.to, !!G.missile.nuclear, G.missile.blast);
          if (G.missile.nuclear) triggerNukeQuake();
        }
      }
    } else if (lastMissileSeq) { lastMissileSeq = 0; lastMissileBoomSeq = 0; MissileFx.wipe(); }
    if (G.shake && G.shake.seq && G.shake.seq !== lastShakeSeq) {
      lastShakeSeq = G.shake.seq;
      triggerQuakeShake();
    }
    if (G.shieldFx && G.shieldFx.seq && G.shieldFx.seq !== lastShieldFxSeq) {
      lastShieldFxSeq = G.shieldFx.seq;
      playShieldBlock(G.shieldFx.tile);
    }
    /* v12.5 — 🔧 건물 수리 복구권 자동 발동 FX (로컬·원격 같은 순간) */
    if (G.repairFx && G.repairFx.seq && G.repairFx.seq !== lastRepairFxSeq) {
      lastRepairFxSeq = G.repairFx.seq;
      playRepairFx(G.repairFx.tile);
    }
    /* v10.3 — ⚡ 필살기: 게이지 충전음 · 시네마틱 컷인(전원 동기화) */
    if (G.ultChargeFx && G.ultChargeFx.seq && G.ultChargeFx.seq !== lastUltChargeSeq) {
      lastUltChargeSeq = G.ultChargeFx.seq;
      try { if (!window.__win98Muted) SFX.play("ultCharge"); } catch (e) {}
    }
    if (G.ult && G.ult.seq && G.ult.seq !== lastUltSeq) ultCutinPlay(G.ult);
    else if (!G.ult && lastUltSeq) { lastUltSeq = 0; ultCutinHide(); }
    try { MoneyRoller.observe(G); } catch (e) {}   /* v8.7 — 보유 금액 변화 감지 → 롤링·뱃지·틱 소리 */
    const hud = $("ttHud");
    const curP = cur();
    const rankMap = computeRanking();   /* v9.7 — 총자산(현금+땅·건물 가치, 동점→현금) 실시간 순위 */
    const nowMs = Date.now();
    let hh = "";
    let faceExpireAt = 0;
    let statusWait = 0;
    G.order.forEach((id) => {
      const p = G.players[id];
      const c = charOf(p);
      const cid = CHARS[p.charId] ? p.charId : "jihu";   /* v8.9 — charId 누락 시에도 5인 스프라이트로 안전 매핑 */
      const isCur = curP && curP.id === id && G.phase === "playing";
      const cities = CITY_IDS.filter((i) => G.tiles[i].owner === id).length;
      const uc = p.bankrupt ? 0 : Math.max(0, Math.min(ULT_COST, p.ultCharge || 0));   /* v10.3 — ⚡ 필살기 게이지 0~3 */
      /* v8.6 — 반응은 보드를 가리지 않고 이 프로필 카드에서 인플레이스로 팝아웃한다 */
      const rx = hudReactFor(id);
      /* v8.9 — 얼굴 표정은 반응/팝 중이거나 방금 바뀐 4.5초 동안만 유효(고정 얼굴로 스프라이트가 가려지던 버그 수정) */
      const rawFace = (p.face && p.face !== "idle") ? p.face : "idle";
      const face = (rx || (rawFace !== "idle" && (Date.now() - (p.faceAt || 0)) < 4500)) ? rawFace : "idle";
      if (!rx && face !== "idle") {
        const rem = 4500 - (Date.now() - (p.faceAt || 0));
        if (rem > 0 && (!faceExpireAt || rem < faceExpireAt)) faceExpireAt = rem;
      }
      /* v9.2 — 왼쪽 동그란 아바타 = 6인 전원 3D 희·노·애·락 원형 얼굴 초상화
         · 평소/대기 {char}_joy.webp · 반응·감정 중 joy*·통행료 수령→fun, anger/shock→anger, despair*·sad·통행료 지불→sad
         · 카드 밖으로 튀어나오는 무테두리 3D 전신 팝아웃(reactHtml · SpriteAnim)은 그대로 유지 */
      const mood = portraitMood(rx ? (rx.expr || face) : face, rx ? rx.side : "");
      const cat = (!rx && face !== "idle") ? eanimCat(face) : "";
      const eanCls = (cat && cat !== "shock") ? " eanim eanim-" + cat : "";
      const chipAv = `<span class="tt-chip-av tt-face-av" data-mood="${mood}" data-char="${escapeHtml(cid)}"><img class="tt-face-img" src="${portraitUrl(cid, mood)}" alt="${escapeHtml(c.name)} ${MOOD_LABEL[mood]}" draggable="false"></span>`;
      let reactHtml = "";
      if (rx) {
        const rxChar = CHARS[rx.charId] ? rx.charId : cid;
        const rxImg = rx.anim
          ? charCanvasHtml(rxChar, rx.anim, { t0: rx.at, where: rx.src, aria: c.name })
          : `<img class="tt-chip-pop-img" src="${exprImg(rxChar, rx.expr)}" alt="">`;
        reactHtml = `<span class="tt-chip-pop" data-react-src="${rx.src}" data-react-seq="${rx.seq}" data-react-anim="${escapeHtml(rx.charId + ":" + (rx.anim || ""))}">${rxImg}<span class="tt-chip-badge ${rx.joy ? "joy" : "sad"}">${rx.delta ? `<b>${escapeHtml(rx.delta)}</b>` : ""}<small>${escapeHtml(rx.label || "")}</small></span></span>`;
      }
      hh += `<div class="tt-chip ${isCur ? "active" : ""} ${p.bankrupt ? "dead" : ""} ${id === myId ? "me" : ""} ${face !== "idle" ? "has-face" : ""}${eanCls}${rx ? " reacting react-" + (rx.joy ? "joy" : "sad") : ""}${MoneyRoller.chipCls(id)}" data-pid="${escapeHtml(id)}" data-face="${face}" data-face-seq="${p.faceSeq || 0}"${rx ? ` data-react-src="${rx.src}" data-react-seq="${rx.seq}"` : ""} style="--pc:${tokenColor(p.charId)}" title="${escapeHtml(p.name)} · 도시 ${cities}곳">
        ${rankBadgeHtml(id, rankMap[id])}
        <span class="tt-chip-top">
          ${chipAv}
          <span class="tt-chip-name">${escapeHtml(p.name)}${(p.isBot && !/봇|bot/i.test(String(p.name || ""))) ? " 🤖" : ""}${p.bankrupt ? " 💀" : ""}</span>
        </span>
        <span class="tt-chip-money${p.bankrupt ? "" : MoneyRoller.cls(id)}" data-money-pid="${escapeHtml(id)}">${p.bankrupt ? "파산" : MoneyRoller.text(id, p.money)}</span>
        <span class="tt-chip-ult${uc >= ULT_COST ? " max" : ""}" data-ult-pid="${escapeHtml(id)}" data-ult="${uc}" title="필살기 게이지 ${uc}/${ULT_COST}"><i class="tt-ult-bolt" aria-hidden="true">⚡</i><span class="tt-ult-segs">${[1, 2, 3].map((n) => `<i${n <= uc ? " class=\"on\"" : ""}></i>`).join("")}</span><em>${uc >= ULT_COST ? "MAX!" : uc + "/3"}</em></span>
        ${(() => { const sr = statusRowHtml(id, nowMs); if (sr.wait > statusWait) statusWait = sr.wait; return `<span class="tt-chip-status" data-status-pid="${escapeHtml(id)}">${sr.html}</span>`; })()}
        ${face !== "idle" && !rx ? `<span class="tt-chip-mood ${face.startsWith("joy") ? "joy" : (face === "shock" ? "shock" : "sad")}">${EXPR_LABEL[face]}</span>` : ""}
        ${reactHtml}
      </div>`;
    });
    if (lastHudHtml !== hh) { hud.innerHTML = hh; lastHudHtml = hh; }
    try { MoneyRoller.bind(hud); } catch (e) {}
    try { flashStatusPills(hud, nowMs); flashRankBadges(hud); } catch (e) {}
    /* v9.7 — 방금 풀린 효과 알약이 사라질 때 한 번 더 렌더해 정리 */
    clearTimeout(statusTimer);
    if (statusWait > 0) {
      statusTimer = setTimeout(() => { statusTimer = null; try { if (lastViewKey === "game" && G) renderGame(); } catch (e) {} }, statusWait + 40);
    }
    /* v9.2 — 4.5초 표정 만료 후 자연스럽게 joy(희) 기본 얼굴로 복귀하도록 재렌더 */
    clearTimeout(faceExpireTimer);
    if (faceExpireAt > 0) {
      faceExpireTimer = setTimeout(() => {
        try { if (lastViewKey === "game" && G) renderGame(); } catch (e) {}
      }, faceExpireAt + 40);
    }

    const board = $("ttBoard");
    if (board) {
      for (const i of CITY_IDS) {
        const el = board.querySelector(`.tt-tile[data-i="${i}"]`);
        if (!el) continue;
        const st = G.tiles[i];
        const ownP = st.owner ? G.players[st.owner] : null;
        el.classList.toggle("owned", !!ownP);
        el.classList.remove("lv-0", "lv-1", "lv-2", "lv-3");
        if (ownP) {
          const tc = tokenColor(ownP.charId);
          el.classList.add("lv-" + st.level);
          el.style.setProperty("--own", tc); el.style.setProperty("--oc", tc);
          el.style.setProperty("--ink", tokenInk(ownP.charId)); el.style.setProperty("--ink-sh", tokenInkSh(ownP.charId));
        }
        /* v8.9 — 보유 땅 칩: 새로 사거나(주인 변경) 레벨업하면 그 열의 도시 칩을 금빛으로 반짝 */
        const prevLv = lastCityLv[i];
        const prevOwner = lastCityOwner[i] || null;
        if (ownP && (prevOwner !== st.owner || (prevLv != null && st.level > prevLv))) {
          stripFlashes[i] = { lv: st.level, until: Date.now() + 2300 };
          clearTimeout(stripFlashTimer);
          stripFlashTimer = setTimeout(() => {
            const tNow = Date.now();
            Object.keys(stripFlashes).forEach((k) => { if (stripFlashes[k].until <= tNow) delete stripFlashes[k]; });
            try { if (lastViewKey === "game" && G) renderOwnedGrid(); } catch (e) {}
          }, 2350);
        }
        lastCityLv[i] = st.level;
        lastCityOwner[i] = st.owner || null;
        const bld = el.querySelector(".tt-tile-bld");
        if (bld) {
          /* v8.6 — LV0(토지)은 도시 상징 랜드마크를 그대로 두고 깃발·테두리·색 가격 바로 표시.
             LV1~3만 큼직한 2.5D 입체 건물 + 상징 미니 엠블럼(tt-tile-land)을 코너에 남긴다 */
          const bkey = ownP ? (st.level + ":" + (ownP.charId || "")) : "";
          if (bld.dataset.k !== bkey) {
            bld.dataset.k = bkey;
            bld.innerHTML = (ownP && st.level > 0)
              ? `<img class="tt-bld-img" src="${BUILDING_IMG[st.level]}" alt="${LEVEL_NAMES[st.level]}" draggable="false"><span class="tt-bld-pill">LV${st.level}</span>`
              : "";
          }
        }
        el.classList.toggle("fest", !!(st.festivalTurns > 0));
        el.classList.toggle("up", !!(st.tollMult && st.tollMult > 1));
        el.classList.toggle("down", !!(st.tollMult && st.tollMult < 1));
        /* v9.8 — LV3 호텔 숨쉬는 글로우 · 같은 색 그룹 독점 ×3 (글로우 + ×3 배지) · 🔒 담보 표시 */
        el.classList.toggle("mono", !!(ownP && ownsWholeGroup(ownP, TILES[i].group)));
        el.classList.toggle("coll", !!(st.collateral && ownP));
      }
      /* v9.8 — 🎪 피버 라운드(10·20) 황금 네온 보드 */
      board.classList.toggle("fever", isFeverRound());
      renderOwnedGrid();
      const tok = $("ttTokens");
      if (tok) {
        const byPos = {};
        G.order.forEach((id) => { const p = G.players[id]; if (p.bankrupt) return; (byPos[p.pos] = byPos[p.pos] || []).push(p); });
        const wanted = G.order.filter((id) => !G.players[id].bankrupt);
        /* v7.2 — 한 칸에 1명이면 30px 큼직하게, 2~4명이면 22~25px로 부채꼴 팬아웃 */
        /* v7.2 — 한 칸에 1명이면 30px 큼직하게, 2~4명이면 컴팩트하게 나란히 */
        const FAN_SIZE = { 1: 30, 2: 25, 3: 23, 4: 21 };
        /* v9.2 — (#15473) 말 토큰을 타일 옆·아래 경계선 위가 아니라 타일 정중앙 줄에서 보드 안쪽으로 일직선 정렬
           · 좌·우 열: 타일 정중앙 Y 그대로 유지 → 보드 안쪽으로 1번→2번→3번→4번 가로로 나란히
           · 위·아래 행: 타일 정중앙 X 그대로 유지 → 보드 안쪽(아래·위)으로 줄 세움
           · 모서리: 해당 모서리에서 보드 중앙을 향하는 대각선
           · 어느 경우에도 인접 타일의 경계(사잇선)를 절대 침범하지 않는다 */
        const tokW = tok.clientWidth || 352, tokH = tok.clientHeight || 337;
        const colW = (tokW - 18) / 10, rowH = (tokH - 16) / 9;   /* 타일 간격 2px */
        /* v10.3 — (#17098/#17101) 물과 기름 분리 배치: 같은 칸에 2명 이상 모이면 얼굴이 절대 가려지지 않게 톡 밀려남
           · 2명 = 좌·우 대칭(중심 간격 1.12×지름) · 3명 = 삼각형(≥1.08×지름) · 4명 = 2×2 다이아몬드 그리드(≥1.10×지름)
           · 모든 무리는 타일 안쪽(보드 중앙 방향) 축으로만 퍼져 보드 밖으로 넘치지 않는다 */
        const posOf = (p) => {
          const list = byPos[p.pos] || [p]; const n = Math.min(4, list.length);
          const k = Math.max(0, list.findIndex((x) => x.id === p.id));
          const tile = TILES[p.pos];
          /* 작은 화면에서도 말이 타일 행 높이를 넘지 않도록 상한 */
          const size = Math.max(18, Math.min(FAN_SIZE[n], rowH - 2)), r = size / 2;
          const tx = tile.c * (colW + 2), ty = tile.r * (rowH + 2);
          const left = tx, right = tx + colW, top = ty, bottom = ty + rowH;
          const midX = (left + right) / 2, midY = (top + bottom) / 2;
          const gap = 1.6;                  /* 타일 테두리 ↔ 첫 말 사이 여백 */
          const corner = (tile.r === 0 || tile.r === 8) && (tile.c === 0 || tile.c === 9);
          let ax, ay, inX, inY, tgX, tgY, align, dir;
          if (corner) {
            const sx = tile.c === 0 ? 1 : -1, sy = tile.r === 0 ? 1 : -1;
            const d = (gap + r) * 0.7071;
            ax = (tile.c === 0 ? right : left) + sx * d;
            ay = (tile.r === 0 ? bottom : top) + sy * d;
            inX = sx * 0.7071; inY = sy * 0.7071; tgX = -sy * 0.7071; tgY = sx * 0.7071;
            align = "corner"; dir = (sy > 0 ? "s" : "n") + (sx > 0 ? "e" : "w");
          } else if (tile.c === 0) {
            /* 왼쪽 열 — 타일 정중앙 Y · 보드 안쪽(오른쪽)으로. 여럿이면 세로로 나란히 분리 */
            ax = right + gap + r; ay = midY; inX = 1; inY = 0; tgX = 0; tgY = 1; align = "left"; dir = "w";
          } else if (tile.c === 9) {
            /* 오른쪽 열 — 타일 정중앙 Y · 보드 안쪽(왼쪽)으로. 여럿이면 세로로 나란히 분리 */
            ax = left - gap - r; ay = midY; inX = -1; inY = 0; tgX = 0; tgY = 1; align = "right"; dir = "e";
          } else if (tile.r === 0) {
            /* 위쪽 행 — 타일 정중앙 X · 보드 안쪽(아래)으로. 여럿이면 좌·우 대칭 분리 */
            ax = midX; ay = bottom + gap + r; inX = 0; inY = 1; tgX = 1; tgY = 0; align = "top"; dir = "n";
          } else {
            /* 아래쪽 행 — 타일 정중앙 X · 보드 안쪽(위)으로. 여럿이면 좌·우 대칭 분리 */
            ax = midX; ay = top - gap - r; inX = 0; inY = -1; tgX = 1; tgY = 0; align = "bottom"; dir = "s";
          }
          const P = (inward, tangent) => ({ x: ax + inX * inward * size + tgX * tangent * size, y: ay + inY * inward * size + tgY * tangent * size });
          let off;
          if (n <= 1) off = P(0, 0);
          else if (n === 2) off = P(0.10, k === 0 ? -0.60 : 0.60);                              /* 좌·우 대칭 · 간격 1.20×지름 */
          else if (n === 3) off = k === 0 ? P(0.06, 0) : P(1.04, k === 1 ? -0.64 : 0.64);       /* 삼각형 · 최소 간격 1.17×지름 */
          else off = P(k < 2 ? 0.30 : 1.48, (k === 0 || k === 2) ? -0.60 : 0.60);               /* 2×2 다이아몬드 그리드 · 간격 1.18~1.20×지름 */
          let x = off.x, y = off.y;
          /* 보드 밖으로 넘치지 않게 안쪽으로 클램프 */
          x = Math.max(r + 1, Math.min(tokW - r - 1, x));
          y = Math.max(r + 1, Math.min(tokH - r - 1, y));
          return { left: (x / tokW) * 100, top: (y / tokH) * 100, size: size, count: list.length, idx: k, align: align, dir: dir };
        };
        const existing = Array.from(tok.children);
        const sameSet = existing.length === wanted.length && existing.every((el, idx) => el.dataset.pid === wanted[idx]);   /* v10.3 — wanted는 id 문자열 배열(.id 아님!) · 토큰을 다시 만들지 않고 제자리에서 스프링 이동 */
        if (sameSet) {
          wanted.forEach((id) => {
            const p = G.players[id]; const c = charOf(p);
            const el = tok.querySelector(`.tt-token[data-pid="${CSS.escape(id)}"]`);
            if (!el) return;
            const prevPos = Number(el.dataset.pos);
            const pos = posOf(p);
            const moved = prevPos !== p.pos;
            /* v10.3 — (#17098/#17101) 새 말이 같은 칸에 들어오거나 빠지면 기존 말이 스프링처럼 톡 밀려남 (0.25s) */
            const prevIdx = Number(el.dataset.idx), prevN = Number(el.dataset.n);
            if (!moved && (prevIdx !== pos.idx || prevN !== pos.count)) {
              el.style.transitionTimingFunction = "cubic-bezier(0.34, 1.56, 0.64, 1)";
              el.style.transitionDuration = "250ms";
              clearTimeout(el._ttSpringT);
              el._ttSpringT = setTimeout(() => { try { el.style.transitionTimingFunction = ""; el.style.transitionDuration = ""; } catch (e) {} }, 300);
              el.classList.remove("tt-tok-bump"); void el.offsetWidth; el.classList.add("tt-tok-bump");
              clearTimeout(el._ttBumpT);
              el._ttBumpT = setTimeout(() => { try { el.classList.remove("tt-tok-bump"); } catch (e) {} }, 340);
            }
            const wasFlying = el.classList.contains("tt-flying");
            const nowFlying = !!(G.flight && G.flight.pid === id && G.flight.seq === lastFlightSeq);
            const wrapJump = moved && Math.abs(p.pos - prevPos) > 2;
            if (nowFlying) {
              /* 비행 중에는 말 토큰을 숨기고 출발 칸에 그대로 둔다 */
              el.classList.add("tt-flying");
              el.style.left = pos.left + "%"; el.style.top = pos.top + "%";
            } else if (wasFlying) {
              /* 착륙 — 토큰이 활주로에 닿는 순간 도착 칸으로 바로 내려앉는다 */
              el.classList.remove("tt-flying");
              el.style.transition = "none";
              el.style.left = pos.left + "%"; el.style.top = pos.top + "%";
              void el.offsetWidth;
              el.style.transition = "";
              el.classList.remove("tt-landed"); void el.offsetWidth; el.classList.add("tt-landed");
              clearTimeout(el._ttLandT); el._ttLandT = setTimeout(() => el.classList.remove("tt-landed"), 480);
            } else if (wrapJump) {
              /* 링을 한 바퀴 넘어갈 때는 보드 가로지르는 직선 이동을 막고 순간이동 */
              el.style.transition = "none";
              el.style.left = pos.left + "%"; el.style.top = pos.top + "%";
              void el.offsetWidth;
              el.style.transition = "";
            } else {
              el.style.left = pos.left + "%"; el.style.top = pos.top + "%";
            }
            el.style.setProperty("--pc", tokenColor(p.charId));
            el.style.setProperty("--tk", pos.size + "px");
            el.classList.toggle("fan", pos.count > 1);
            el.classList.toggle("lead", pos.count > 1 && pos.idx === 0);
            el.dataset.align = pos.align; el.dataset.dir = pos.dir; el.dataset.idx = String(pos.idx); el.dataset.n = String(pos.count);
            el.classList.toggle("active", !!(curP && curP.id === id && G.phase === "playing"));
            /* v9.3 — 내 말 위 반짝이는 황금 화살표는 게임 내내 계속(타인 말에는 없음) */
            if (id === myId && !el.querySelector(".tt-own-arrow")) el.insertAdjacentHTML("beforeend", OWN_ARROW_HTML);
            if (id !== myId) { const oa = el.querySelector(".tt-own-arrow"); if (oa) oa.remove(); }
            el.dataset.pos = String(p.pos);
            if (moved && !wasFlying) hopToken(el);
            const emoEl = el.querySelector(".tt-emo");
            if (p.emotion) {
              if (!emoEl || emoEl.dataset.seq !== String(p.emotionSeq || 0)) {
                const ne = document.createElement("i"); ne.className = "tt-emo tt-emo-" + p.emotion; ne.dataset.seq = String(p.emotionSeq || 0); ne.textContent = EMOJI[p.emotion] || "";
                if (emoEl) emoEl.replaceWith(ne); else el.appendChild(ne);
              }
            } else if (emoEl) emoEl.remove();
          });
        } else {
          let th = "";
          wanted.forEach((id) => {
            const p = G.players[id]; const c = charOf(p); const pos = posOf(p);
            const emo = p.emotion ? `<i class="tt-emo tt-emo-${p.emotion}" data-seq="${p.emotionSeq || 0}">${EMOJI[p.emotion] || ""}</i>` : "";
            const isCur = curP && curP.id === id && G.phase === "playing";
            const nowFlying = !!(G.flight && G.flight.pid === id && G.flight.seq === lastFlightSeq);
            th += `<div class="tt-token ${isCur ? "active" : ""} ${id === myId ? "me" : ""} ${pos.count > 1 ? "fan" : ""} ${pos.count > 1 && pos.idx === 0 ? "lead" : ""} ${nowFlying ? "tt-flying" : ""}" data-pid="${escapeHtml(id)}" data-pos="${p.pos}" data-align="${pos.align}" data-dir="${pos.dir}" data-idx="${pos.idx}" data-n="${pos.count}" style="left:${pos.left}%;top:${pos.top}%;--pc:${tokenColor(p.charId)};--tk:${pos.size}px"><img src="${icon(p.charId)}" alt=""><span class="tt-token-name">${escapeHtml(p.name)}</span>${emo}${id === myId ? OWN_ARROW_HTML : ""}</div>`;
          });
          tok.innerHTML = th;
        }
      }
    }

    /* v9.7 — 주사위는 평소 숨김 · 새 주사위 seq(로컬·원격 동일) → 뿅 등장 → 굴림 → 결과 1.5초 → 스르르 사라짐
       v10.4 — CSS 3D 정육면체: 눈금 조립은 buildBoardDOM에서 1회, 굴림·착지 자세는 startDiceRollAnim/animateDice3D가 담당 */
    const stageEl = $("ttDiceStage");
    if (G.dice && G.dice.seq && G.dice.seq !== lastDiceSeq) {
      lastDiceSeq = G.dice.seq;
      if (G.phase === "playing") startDiceRollAnim();
    }
    if (stageEl) stageEl.classList.toggle("rolling", !!diceAnimActive);

    const tb = $("ttTurnBanner");
    if (tb) {
      if (G.phase === "over") tb.textContent = "🏁 게임 종료!";
      else if (curP) tb.innerHTML = `<b style="color:${charOf(curP).color}">${escapeHtml(curP.name)}</b>의 차례${curP.isBot ? " 🤖" : ""}`;
    }
    const msg = $("ttMsg");
    if (msg) msg.textContent = msgTextFor() || "주사위를 굴려 출발하세요!";

    const roundEl = $("ttRound");
    if (roundEl) roundEl.textContent = G.settings.length === "endless" ? `라운드 ${G.round} · 끝장전` : `라운드 ${G.round}/${G.maxRounds}`;

    const logEl = $("ttLog");
    if (logEl) {
      const lines = (G.log || []).slice(0, 12);
      logEl.innerHTML = lines.map((l, idx) => `<div class="tt-log-line ${idx === 0 ? "now" : ""}">${escapeHtml(logTextFor(l))}</div>`).join("") || `<div class="tt-log-line">주사위를 굴려 세계여행을 시작하세요!</div>`;
    }
    const effEl = $("ttEffects");
    if (effEl) {
      const effs = [];
      if (isFeverRound()) effs.push("🎪 피버 ×2 (전 세계 통행료 2배!)");
      if (G.global.tollTurns > 0) effs.push(`📊 ${G.global.label || "통행료 변동"} ×${G.global.tollMult} (${G.global.tollTurns}턴)`);
      const fest = CITY_IDS.filter((i) => G.tiles[i].festivalTurns > 0).map((i) => `🎉 ${TILES[i].name} ×3`);
      if (fest.length) effs.push(fest.join(" "));
      effEl.textContent = effs.length ? effs.join(" · ") : "✨ 시장 평온";
      effEl.classList.toggle("hot", effs.length > 0);
    }

    /* v9.7 — 실사 버튼(#ttPressBtn): 본인 차례(awaitRoll) + 본인 화면에만! 누르는 중에는 유지 */
    const meP = myPlayer();
    const myTurnNow = !!(curP && meP && curP.id === myId && G.phase === "playing");
    const canRoll = !!(myTurnNow && G.turnState === "awaitRoll" && !G.pending && !G.ult);
    const pickOpen = dicePickOpenNow();
    const pressActive = !!(pressAnim && pressAnim.until > Date.now());
    const showPress = ((canRoll && !pickOpen) || pressActive) && G.phase === "playing";
    const pz = $("ttPressZone"), psp = $("ttPressSprite");
    if (psp) {
      const pKind = pressKindOf(meP ? meP.charId : "jihu");
      if (psp.dataset.kind !== pKind) {
        psp.dataset.kind = pKind;
        psp.style.backgroundImage = `url("${PRESS_IMG[pKind]}")`;
        const asp = PRESS_ASPECT[pKind] || PRESS_ASPECT.jihu;
        psp.style.aspectRatio = `304 / ${Math.round(304 / asp)}`;
      }
    }
    if (pz) pz.hidden = !showPress;
    const ctrEl = $("ttCenter");
    if (ctrEl) {
      ctrEl.classList.toggle("press-on", showPress);
      /* v10.7 — 아랫줄 도시에 건물(LV1+)이 있으면 중앙 스택을 올려 라운드 알약이 돔 위로 6~10px 뜨게 */
      let botBld = false;
      for (let bi = 0; bi < BOTTOM_CITY_IDS.length; bi++) {
        const bt = G.tiles[BOTTOM_CITY_IDS[bi]];
        if (bt && bt.owner && bt.level >= 1) { botBld = true; break; }
      }
      ctrEl.classList.toggle("tt-lift", showPress && botBld);
    }

    const rb = $("ttRollBtn");
    if (rb) {
      const myTurn = myTurnNow;
      let label = "🎲 주사위 굴리기", dis = true;
      if (G.phase === "over") { label = "🏁 게임 종료"; dis = true; }
      else if (myTurn && G.turnState === "awaitRoll" && !G.pending) { label = "🎲 주사위 굴리기"; dis = false; }
      else if (myTurn && G.pending) { label = "👇 선택지를 골라 주세요"; dis = true; }
      else if (myTurn && G.turnState === "rolling") { label = "🎲 주사위 굴리는 중…"; dis = true; }
      else if (myTurn && G.turnState === "resting") { label = "😴 이번 턴은 쉽니다"; dis = true; }
      else if (myTurn && (G.turnState === "ult" || G.ult)) { label = "⚡ 필살기 발동 중…"; dis = true; }
      else if (curP) { label = curP.isBot ? `🤖 ${curP.name} 생각 중…` : `⏳ ${curP.name} 차례…`; dis = true; }
      rb.textContent = label;
      rb.disabled = dis;
      rb.classList.toggle("ready", !dis);
      rb.classList.toggle("myturn", !!myTurn);
      /* 내 차례엔 실사 버튼이 주사위 굴리기를 맡는다 → 슬림 알약 숨김 */
      rb.style.display = showPress ? "none" : "";
    }
    const inv = $("ttInviteSmall");
    if (inv) inv.style.display = (mode === "local") ? "none" : "";
    /* v10.3 — ⚡ 필살기 수동 발동 버튼: 게이지 MAX! + 본인 차례(awaitRoll) + 본인 화면에만 반짝이며 표시 (자동 발동 절대 NO) */
    const ubEl = $("ttUltBtn");
    if (ubEl) {
      const myIdNow = !!(meP && curP && curP.id === myId);
      const ultReady = !!(myIdNow && G.phase === "playing" && G.turnState === "awaitRoll" && !G.pending && !G.ult && meP && !meP.bankrupt && (meP.ultCharge || 0) >= ULT_COST);
      ubEl.hidden = !ultReady;
      if (ultReady) {
        const ud = ultDefOf(meP.charId);
        const subEl = $("ttUltBtnSub");
        if (subEl) subEl.textContent = ud.name;
        ubEl.style.setProperty("--uc", tokenColor(meP.charId));
      }
      ubEl.dataset.ready = ultReady ? "1" : "0";
    }

    renderReaction();
    renderPop();
    renderLevelUp();
    renderDicePick();
    renderLoanModal();
    maybeTurnVoice();
    renderModal();
    try { fitBoard(); } catch (e) {}
  }

  /* ---------- v11.4 — ⏱ 세계여행 도시 선택 10초 타임리미트 ---------- */
  const PICK_TIMER_TICK_FROM = 5;   /* v11.4 — 5초~1초 구간에서만 째깍 소리 (10~6초는 무음) */
  const PICK_TIMER_URGENT_AT = 3;   /* 3초 이하: 빨간 펄스 강조 + 높은 피치 째깍 */
  let worldTimer = null;            /* { pendingId, total, deadline, lastSec, active, endReason, ticks:[], pickedTile, pickedName, list } */
  let worldTimerInterval = null;

  function worldTimerState() {
    if (!worldTimer) return { active: false, pendingId: 0, total: 0, secsLeft: 0, remainMs: 0, lastSec: 0, tickFrom: PICK_TIMER_TICK_FROM, urgentAt: PICK_TIMER_URGENT_AT, ticks: [], endReason: "", pickedTile: null, pickedName: "", list: [] };
    const remain = worldTimer.active ? Math.max(0, worldTimer.deadline - Date.now()) : 0;
    return {
      active: !!worldTimer.active, pendingId: worldTimer.pendingId, total: worldTimer.total,
      secsLeft: worldTimer.active ? Math.ceil(remain / 1000) : worldTimer.lastSec,
      remainMs: Math.round(remain), lastSec: worldTimer.lastSec,
      tickFrom: PICK_TIMER_TICK_FROM, urgentAt: PICK_TIMER_URGENT_AT,
      ticks: worldTimer.ticks.slice(), endReason: worldTimer.endReason || "",
      pickedTile: worldTimer.pickedTile, pickedName: worldTimer.pickedName || "",
      list: (worldTimer.list || []).slice(),
    };
  }
  /* 타이머·오디오 정리(clearInterval) — 선택·취소·만료·모달 닫힘·화면 전환·창 닫기 모두 여기로 */
  function stopWorldTimer(reason) {
    if (worldTimerInterval) { clearInterval(worldTimerInterval); worldTimerInterval = null; }
    if (worldTimer && worldTimer.active) {
      worldTimer.active = false;
      if (!worldTimer.endReason) worldTimer.endReason = reason || "stopped";
    }
    return worldTimerState();
  }
  /* 0초 만료 — 취소가 아니라 지금 모달에 표시된 도시 목록 중 무작위 1곳을 골라 즉시 비행 출발 */
  function finishWorldTimer() {
    if (worldTimerInterval) { clearInterval(worldTimerInterval); worldTimerInterval = null; }
    const st = worldTimer;
    if (!st || st.endReason) return;
    st.active = false;
    st.endReason = "timeout";
    const pd = (G && G.phase === "playing" && !G.card) ? G.pending : null;
    if (!pd || pd.id !== st.pendingId || pd.kind !== "pickCity") return;   /* 이미 닫힌 모달이면 아무것도 안 함 */
    const list = (pd.list && pd.list.length) ? pd.list : st.list;
    if (!list || !list.length) return;
    const tile = Number(list[Math.floor(Math.random() * list.length)]);
    if (!TILES[tile]) return;
    st.pickedTile = tile; st.pickedName = TILES[tile].name;
    try { showToast(`⏱ 시간 초과! 랜덤으로 ${TILES[tile].name}에 출발!`); } catch (e) {}
    /* 기존 도시 선택 버튼과 완전히 같은 액션(pickCity)으로 제출 → 싱글·멀티 동기화 동일 흐름 */
    try { guiAction({ type: "pickCity", tile: tile }); } catch (e) {}
  }
  function startWorldTimer(pd, list) {
    stopWorldTimer("restart");
    const total = Math.max(1, Math.round(Number(pd.timedSec) || 10)) * 1000;
    const st = { pendingId: pd.id, total, deadline: Date.now() + total, lastSec: -1, active: true, endReason: "", ticks: [], pickedTile: null, pickedName: "", list: (list || []).slice() };
    worldTimer = st;
    const boxEl = $("ttPickTimer"), numEl = $("ttTimerNum"), fillEl = $("ttTimerFill");
    const paint = () => {
      if (worldTimer !== st || !st.active) return;
      const remain = Math.max(0, st.deadline - Date.now());
      const secs = Math.ceil(remain / 1000);
      if (fillEl) fillEl.style.width = (remain / total * 100).toFixed(2) + "%";
      if (secs !== st.lastSec) {
        const prev = st.lastSec;
        st.lastSec = secs;
        if (numEl) numEl.textContent = String(secs);
        if (boxEl) {
          boxEl.classList.toggle("urgent", secs <= PICK_TIMER_URGENT_AT && secs > 0);
          boxEl.classList.toggle("zero", secs <= 0);
          boxEl.dataset.secs = String(secs);
        }
        /* v11.4 — 5초~1초: 매 초 째깍 소리 (3초 이하부터는 높은 피치로 긴장감 있게) */
        if (prev !== -1 && secs >= 1 && secs <= PICK_TIMER_TICK_FROM) {
          const urgent = secs <= PICK_TIMER_URGENT_AT;
          st.ticks.push({ sec: secs, urgent: urgent, at: Date.now(), muted: !!window.__win98Muted });
          try { SFX.play("tick", { urgent: urgent, sec: secs }); } catch (e) {}
        }
      }
      if (remain <= 0) finishWorldTimer();
    };
    paint();
    worldTimerInterval = setInterval(paint, 80);
  }

  /* ---------- 모달 (구매/건설/찬스/선택/우승) ---------- */
  let lastModalKey = "";
  let overShownAt = 0;   /* v8.2 — 우승 포디움 BAD 댄스의 프레임 위상 기준 */
  function modalKey() {
    if (!G) return "";
    if (G.phase === "over") return "over:" + (G.winnerId || "") + ":" + G.rev;
    if (G.card) return "card:" + G.card.seq;
    if (G.pending) return "pending:" + G.pending.id;
    return "";
  }
  function renderModal() {
    const modal = $("ttModal"), body = $("ttModalBody");
    const key = modalKey();
    if (G.phase !== "over") overShownAt = 0;
    if (!key) { modal.hidden = true; body.innerHTML = ""; lastModalKey = ""; stopWorldTimer("closed"); return; }
    if (key === lastModalKey) return;
    lastModalKey = key;
    /* v11.4 — 세계여행 타이머: 같은 timed pickCity 모달이 유지될 때만 살리고, 다른 모달로 바뀌면 정리 */
    { const _tpd = (G.phase === "playing" && !G.card) ? G.pending : null;
      if (!(_tpd && _tpd.kind === "pickCity" && (_tpd.timedSec || 0) > 0 && worldTimer && worldTimer.active && worldTimer.pendingId === _tpd.id)) stopWorldTimer("change"); }
    const me = myPlayer();

    if (G.phase === "over") {
      if (!overShownAt) overShownAt = Date.now();
      modal.hidden = false; modal.dataset.kind = "over";
      const w = G.winnerId ? G.players[G.winnerId] : null;
      const isHost = mode === "host" || mode === "local";
      let rh = "";
      (G.ranking || []).forEach((r, i) => {
        const med = ["🥇", "🥈", "🥉", "4️⃣"][i] || (i + 1) + "위";
        rh += `<div class="tt-rank-row ${r.pid === G.winnerId ? "win" : ""} ${r.bankrupt ? "dead" : ""}">
          <span class="tt-rank-med">${med}</span>
          <img class="tt-rank-av" src="${portraitUrl(r.charId, "joy")}" alt="">
          <span class="tt-rank-name">${escapeHtml(r.name)}${r.isBot ? " 🤖" : ""}${r.bankrupt ? " 💀" : ""}</span>
          <span class="tt-rank-worth"><b>${fmt(r.worth)}</b><small>🏙${r.cities} · 현금 ${fmt(r.money)}</small></span>
        </div>`;
      });
      body.innerHTML = `<div class="tt-podium">
        <div class="tt-podium-crown">🏆</div>
        ${w ? (SPR_CHARS.includes(w.charId)
          ? `<span class="tt-podium-av jihu-av" data-tt-jihu="dance" data-winner="${escapeHtml(w.charId)}">${charCanvasHtml(w.charId, "dance", { t0: overShownAt, where: "podium", aria: "우승" })}</span><div class="tt-podium-name">${escapeHtml(w.name)} 최종 우승!</div><div class="tt-podium-worth">총 자산 ${fmt(netWorth(w))}</div>`
          : `<img class="tt-podium-av eanim-joy" data-eanim="joy" data-char="${escapeHtml(w.charId || "jihu")}" data-expr0="joy3" data-frame="joy3" data-t0="${overShownAt}" data-eanim-where="podium" src="${exprImg(w.charId, "joy3")}" alt=""><div class="tt-podium-name">${escapeHtml(w.name)} 최종 우승!</div><div class="tt-podium-worth">총 자산 ${fmt(netWorth(w))}</div>`)
          : `<div class="tt-podium-name">게임 종료</div>`}
        <div class="tt-ranking">${rh}</div>
        <div class="tt-modal-btns">
          ${isHost ? `<button type="button" class="tt-btn tt-btn-gold" data-act="again">🔁 다시 하기</button>` : ""}
          <button type="button" class="tt-btn tt-btn-ghost2" data-act="leave">🚪 나가기</button>
        </div></div>`;
      return;
    }

    if (G.card) {
      modal.hidden = false; modal.dataset.kind = "card";
      const c = G.card; const actor = G.players[c.pid];
      const mineCard = c.pid === myId && !(actor && actor.isBot);
      if (SECRET_CARD_IDS.includes(c.id) && c.pid !== myId) {
        /* v11.2 — 비밀 카드는 다른 플레이어 화면에서 내용 비공개 (🤫) */
        body.innerHTML = `<div class="tt-chance tt-chance-secret">
          <div class="tt-chance-kind">비밀 카드</div>
          <div class="tt-chance-icon">🤫</div>
          <div class="tt-chance-title">비밀 카드!</div>
          <div class="tt-chance-desc">누군가 비밀 카드를 확인하고 있어요…</div>
          <div class="tt-chance-by">${escapeHtml(actor ? actor.name : "")}${actor && actor.isBot ? " 🤖" : ""}</div>
          <div class="tt-chance-wait">${actor && actor.isBot ? "🤖 확인 중…" : "⏳ 확인을 기다리는 중…"}</div>
        </div>`;
        return;
      }
      body.innerHTML = `<div class="tt-chance tt-chance-${c.pack}">
        <div class="tt-chance-kind">${c.pack === "basic" ? "찬스 카드" : "이벤트 카드"}</div>
        <div class="tt-chance-icon">${c.icon}</div>
        <div class="tt-chance-title">${escapeHtml(c.title)}</div>
        <div class="tt-chance-desc">${escapeHtml(c.desc)}</div>
        <div class="tt-chance-by">${escapeHtml(actor ? actor.name : "")}${actor && actor.isBot ? " 🤖" : ""}</div>
        ${mineCard ? `<button type="button" class="tt-btn tt-btn-gold tt-btn-big" data-act="cardAck">확인!</button>` : `<div class="tt-chance-wait">${actor && actor.isBot ? "🤖 확인 중…" : "⏳ 확인을 기다리는 중…"}</div>`}
      </div>`;
      return;
    }

    const pd = G.pending;
    if (!pd) { modal.hidden = true; lastModalKey = ""; return; }
    const mine = pd.pid === myId;
    if (!mine) { modal.hidden = true; lastModalKey = ""; return; }
    modal.hidden = false; modal.dataset.kind = pd.kind;
    if (pd.kind === "buy") {
      const tile = TILES[pd.tile]; const g = GROUPS[tile.group];
      body.innerHTML = `<div class="tt-decide tt-decide-city" style="--g:${g.color}">
        <div class="tt-decide-banner">🏕️ 도시 도착!</div>
        <div class="tt-decide-ico">${tile.icon}</div>
        <div class="tt-decide-title">${tile.name} <small>${g.label}</small></div>
        <div class="tt-decide-row"><span>토지 구매가</span><b>${fmt(tile.price)}</b></div>
        <div class="tt-decide-row"><span>보유 게임머니</span><b>${fmt(me.money)}</b></div>
        <div class="tt-decide-note">주택 ${fmtN(tile.price * 0.5)} · 빌딩 ${fmtN(tile.price * 1.0)} · 호텔 ${fmtN(tile.price * 2.0)} 단계별 건설!</div>
        <div class="tt-modal-btns">
          <button type="button" class="tt-btn tt-btn-gold" data-act="buy" data-type="buy" data-tile="${pd.tile}" ${me.money < pd.price ? "disabled" : ""}>🏕️ 구매 ${fmt(tile.price)}</button>
          <button type="button" class="tt-btn tt-btn-ghost2" data-act="skip" data-type="skip">넘기기</button>
        </div></div>`;
    } else if (pd.kind === "upgrade") {
      const tile = TILES[pd.tile]; const st = G.tiles[pd.tile]; const g = GROUPS[tile.group];
      const nextLv = Math.min(3, st.level + 1);
      const nextToll = Math.round(tile.price * TOLL_PCT[nextLv] * (st.tollMult || 1) / 100) * 100;
      const curToll = calcToll(pd.tile);
      const canPay = !pd.blocked && me.money >= pd.cost;
      const nextName = LEVEL_NAMES[nextLv];
      body.innerHTML = `<div class="tt-decide tt-decide-upgrade" style="--g:${g.color}">
        <div class="tt-decide-banner">🏗️ 건물 업그레이드</div>
        <div class="tt-upg-preview" aria-label="${LEVEL_NAMES[st.level]} → ${nextName}">
          <div class="tt-upg-card cur lv-${st.level}"><span class="tt-upg-lvt">LV${st.level}</span><img src="${BUILDING_IMG[st.level]}" alt="${LEVEL_NAMES[st.level]}" draggable="false"><small>${LEVEL_NAMES[st.level]}</small></div>
          <div class="tt-upg-arrow">➜</div>
          <div class="tt-upg-card next lv-${nextLv}"><span class="tt-upg-lvt">LV${nextLv}</span><img src="${BUILDING_IMG[nextLv]}" alt="${nextName}" draggable="false"><small>${nextName}</small></div>
        </div>
        <div class="tt-upg-title">${tile.name} <small>${g.label}</small></div>
        <div class="tt-upg-q">${tile.name}의 건물을 <b>LV${nextLv} ${nextName}</b>${josaRo(nextName)} 업그레이드 하시겠습니까?</div>
        <div class="tt-upg-badges">
          <span class="tt-upg-badge cost"><i>🏗️</i> 건설비 <b>${pd.blocked ? "건설 규제 중" : fmt(pd.cost)}</b>${me.buildDiscount50 && !pd.blocked ? `<em>50% 할인</em>` : ""}</span>
          <span class="tt-upg-badge toll"><i>💰</i> 통행료 <b>${fmt(nextToll)}</b></span>
        </div>
        <div class="tt-decide-note">${nextName} 완성 시 통행료 ${fmt(curToll)} → ${fmt(nextToll)} (${Math.round(TOLL_PCT[nextLv] * 100)}%) · 보유 ${fmt(me.money)}</div>
        <div class="tt-modal-btns">
          <button type="button" class="tt-btn tt-btn-green tt-upg-ok" data-act="upgrade" data-type="upgrade" ${canPay ? "" : "disabled"}>✓ 업그레이드</button>
          <button type="button" class="tt-btn tt-btn-red tt-upg-cancel" data-act="skip" data-type="skip">✕ 취소</button>
        </div></div>`;
    } else if (pd.kind === "pickCity") {
      let cards = "";
      (pd.list || []).forEach((i) => {
        const t = TILES[i]; const st = G.tiles[i]; const g = t.group ? GROUPS[t.group] : { color: "#7e9cc8", label: "이벤트" };
        const own = st.owner ? G.players[st.owner] : null;
        const toll = st.owner ? calcToll(i) : 0;
        const val = t.price ? cityValue(t.price, st.level) : 0;   /* v9.2 — 현재 가치 = 매입가 + 건설비 합계 (LV0 매입가 · LV1 ×1.5 · LV2 ×2.5 · LV3 ×4.5) */
        const pc = own ? charOf(own).color : "#9aa7bb";
        const who = own ? (own.id === pd.pid ? "내 도시" : escapeHtml(own.name)) : (t.type === "city" ? "미보유" : "이벤트 칸");
        /* v10.3 — 지후 전세 비행: 도시가 아닌 칸(찬스·세금·세계여행·행운상자·휴양지)도 고를 수 있게 표시 */
        const nonCityNote = t.type === "tax" ? "세금 10,000G" : t.type === "chance" ? "찬스 카드" : t.type === "lucky" ? "행운상자" : t.type === "resort" ? "휴양지 +50,000G" : t.type === "travel" ? "세계여행" : "이동";
        cards += `<button type="button" class="tt-pick-city${t.type !== "city" ? " tt-pick-special" : ""}" data-act="pick" data-type="pickCity" data-tile="${i}" data-lv="${st.level}" data-val="${val}" data-toll="${toll}" style="--g:${g.color};--pc:${pc}" title="${escapeHtml(t.name)}${t.price ? ` · LV${st.level} ${LEVEL_NAMES[st.level]} · 가치 ${fmt(val)} · 통행료 ${own ? fmt(toll) : "없음"}` : " · 이벤트 칸"}">
          <span class="tt-pick-ico">${t.icon}</span>
          <span class="tt-pick-name">${t.name}</span>
          <span class="tt-pick-owner">${who}</span>
          <span class="tt-pick-meta">${t.price ? `<i class="tt-pick-lv">LV${st.level}</i><b class="tt-pick-val">${fmtN(val)}G</b>` : `<i class="tt-pick-lv">${t.type === "start" ? "출발" : "EVENT"}</i><b class="tt-pick-val">${t.type === "resort" ? "50K" : "이벤트"}</b>`}</span>
          <span class="tt-pick-toll">${own ? `통행료 ${fmtN(toll)}G` : (t.price ? `매입가 ${fmtN(t.price)}G` : nonCityNote)}</span>
        </button>`;
      });
      /* v11.4 — ✈️ 세계여행 타일의 도시 선택 모달(timedSec)에만 10초 카운트다운 배지 + 진행 바 */
      const timedSec = Math.max(0, Number(pd.timedSec) || 0);
      body.innerHTML = `<div class="tt-decide tt-decide-pick${timedSec ? " tt-decide-timed" : ""}">
        ${timedSec ? `<div class="tt-wt-head" aria-hidden="true">
          <div class="tt-wt-head-rays"></div>
          <div class="tt-wt-head-runway"></div>
          <img class="tt-wt-head-jet" src="${WT_JET.front}" alt="" draggable="false" decoding="async">
          <span class="tt-wt-head-badge">✦ VIP 전용기 ✦</span>
        </div>` : ""}
        <div class="tt-decide-banner">✈️ ${escapeHtml(pd.title || "도시 선택")}</div>
        <div class="tt-decide-desc">${escapeHtml(pd.desc || "")}</div>
        ${timedSec ? `<div class="tt-pick-timer" id="ttPickTimer" data-secs="${timedSec}" role="timer" aria-label="남은 시간 ${timedSec}초">
          <div class="tt-pick-timer-row">
            <span class="tt-pick-timer-badge">⏱ <b id="ttTimerNum">${timedSec}</b>초</span>
            <span class="tt-pick-timer-hint">시간 초과 시 랜덤 도시로 출발!</span>
          </div>
          <div class="tt-pick-timer-track"><i class="tt-pick-timer-fill" id="ttTimerFill"></i></div>
        </div>` : ""}
        <div class="tt-pick-grid">${cards}</div>
        <div class="tt-modal-btns"><button type="button" class="tt-btn tt-btn-ghost2" data-act="default" data-type="default">취소</button></div>
      </div>`;
      if (timedSec) startWorldTimer(pd, pd.list);
    } else if (pd.kind === "choice") {
      const opts = (pd.options || []).map((o) => `<button type="button" class="tt-btn tt-btn-gold" data-act="choice" data-option="${o.id}">${o.label}</button>`).join("");
      body.innerHTML = `<div class="tt-decide tt-decide-choice">
        <div class="tt-decide-banner">🤔 ${escapeHtml(pd.title || "선택")}</div>
        <div class="tt-decide-desc">${escapeHtml(pd.desc || "")}</div>
        <div class="tt-modal-btns col">${opts}</div></div>`;
    } else if (pd.kind === "emergencyLoan") {
      /* v9.8 — 🏦 파산 직전 긴급 담보 대출 구제 팝업 */
      const cardsHtml = (pd.list || []).map((c) => `<button type="button" class="tt-loan-pick" data-act="loanPick" data-type="loanPick" data-tile="${c.tile}" data-amt="${c.amount}" data-repay="${c.repay}">
          <span class="tt-lp-ico">🏦</span>
          <span class="tt-lp-name">${escapeHtml(c.name)}</span>
          <span class="tt-lp-amt">+${fmtN(c.amount)}G</span>
          <span class="tt-lp-repay">상환 ${fmtN(c.repay)}G</span>
        </button>`).join("");
      body.innerHTML = `<div class="tt-decide tt-decide-loan">
        <div class="tt-decide-banner">🏦 긴급 담보 대출!</div>
        <div class="tt-decide-desc">${escapeHtml(pd.reason || "빚")} ${fmt(pd.total || 0)}을 갚지 못하면 파산!<br>내 도시를 담보로 <b>${fmt(pd.need || 0)}</b> 부족분을 긴급 대출하세요 (기한 5턴 · 이자 10%)</div>
        <div class="tt-loan-picks">${cardsHtml}</div>
        <div class="tt-modal-btns"><button type="button" class="tt-btn tt-btn-ghost2" data-act="default" data-type="default">💀 파산 감수</button></div>
      </div>`;
    } else {
      modal.hidden = true; lastModalKey = "";
    }
  }

  /* ---------- 마스터 렌더 ---------- */
  let lastViewKey = "";
  function render() {
    updateConnBadge();
    const landing = $("ttPaneLanding"), lobby = $("ttPaneLobby"), game = $("ttPaneGame");
    if (!landing) return;
    let view = "landing";
    if (G && G.phase) view = "game";
    else if (inRoom && L) view = "lobby";
    if (view !== lastViewKey) {
      lastViewKey = view;
      landing.classList.toggle("active", view === "landing");
      lobby.classList.toggle("active", view === "lobby");
      game.classList.toggle("active", view === "game");
      /* v7.8 — 게임 화면으로 넘어가는 순간 스타워즈 하이퍼스페이스 워프 오프닝 (호스트·로컬·게스트 모두) */
      /* v7.9 — 게임(본판)이면 ingame.mp3, 랜딩·로비면 theme.mp3로 크로스페이드 (워프 없이 바로 갈 때도 전환) */
      if (view === "game") {
        let warpStarted = false;
        try { warpStarted = Warp.trigger(); } catch (e) { console.warn("warp error", e); }
        if (!warpStarted) { try { Bgm.setTrack("ingame"); } catch {} }
      }
      else {
        try { Warp.cancel(); } catch {}
        try { Bgm.setTrack("theme"); } catch {}
      }
      if (view !== "game") {
        const m = $("ttModal"); if (m) m.hidden = true; lastModalKey = "";
        const r = $("ttReact"); if (r) { r.hidden = true; r.classList.remove("show"); r.innerHTML = ""; }
        try { LevelUpFx.stop(); } catch {}
        const lu = $("ttLevelUp"); if (lu) { lu.hidden = true; lu.classList.remove("show"); lu.innerHTML = ""; }
        const p = $("ttPop"); if (p) { p.hidden = true; p.classList.remove("show"); p.innerHTML = ""; }
        lastReactionSeq = 0; lastPopSeq = 0; lastLevelUpSeq = 0;
        try { MoneyRoller.reset(); } catch (e) {}
        /* v9.8 — 대출 모달·주사위 지정권·대출 버튼도 닫고 숨김 */
        loanOpen = false; lastLoanHtml = "";
        const lnEl = $("ttLoan"); if (lnEl) lnEl.hidden = true;
        const lbEl = $("ttLoanBtn"); if (lbEl) lbEl.hidden = true;
        const dpEl = $("ttDicePick"); if (dpEl) dpEl.hidden = true;
        /* v10.3 — 필살기 컷인 정리 */
        clearTimeout(ultSkipTimer); clearTimeout(ultHideTimer);
        const ulEl = $("ttUlt"); if (ulEl) { ulEl.hidden = true; ulEl.classList.remove("show", "out", "fallback"); }
        lastUltSeq = 0; lastUltChargeSeq = 0;
        /* v10.8 — 세계여행 컷인 정리 */
        try { travelCutinReset(); } catch (e) {}
        try { meteorCutinReset(); } catch (e) {}
        try { barrierCutinReset(); } catch (e) {}
        /* v11.4 — 세계여행 10초 타임리미트 정리 */
        try { stopWorldTimer("view"); } catch (e) {}
      }
    }
    if (view === "landing") { renderLanding(); try { LandingHero.start(); } catch {} }
    else { try { LandingHero.stop(); } catch {}; if (view === "lobby") renderLobby(); else renderGame(); }
    renderToast();
  }

  /* ============================================================
     공개 API · 창 열기/닫기
  ============================================================ */
  function open(opts) {
    win.classList.add("open");
    document.body.classList.add("tt-window-open");
    if (taskBtn) { taskBtn.classList.remove("hidden"); taskBtn.classList.add("pressed"); }
    if (window.bringToFront) window.bringToFront(win);
    if (window.playClickSfx) window.playClickSfx(true);
    if (!app.dataset.ready) { app.dataset.ready = "1"; initDOM(); }
    ensureLobbyChannel();
    try { DiceAudio.preload(); } catch {}
    try { BtnAudio.preload(); } catch {}
    try { fitLandingClass(); } catch {}
    const room = opts && opts.room ? String(opts.room).toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4) : "";
    if (room && !inRoom) {
      const jc = $("ttJoinCode"); if (jc) jc.value = room;
      joinRoom(room);
    } else render();
    /* v11.9 — 랜딩 라이브 영상이 원본 소리를 먼저 잡으면 BGM 은 그 뒤에 시작(겹침 0) */
    try { Bgm.start(); } catch {}
  }
  function minimize() { win.classList.remove("open"); document.body.classList.remove("tt-window-open"); if (taskBtn) taskBtn.classList.remove("pressed"); try { LandingHero.stop(); } catch {} try { Bgm.stop(); } catch {} try { closeBgmPop(); } catch {} }
  /* v8.6 — 게임 중 X를 눌러도 즉시 깔끔하게 닫힘: 대기 중인 반응·레벨업·선택·타이머·RAF·워프·비행·
     BGM·실시간 채널을 모두 정리하고 바탕화면으로 돌아간다 ("X 누르면 게임에서 안 나가" 수정) */
  function close() {
    try { win.classList.remove("open"); } catch (e) {}
    try { document.body.classList.remove("tt-window-open"); } catch (e) {}
    if (taskBtn) { taskBtn.classList.add("hidden"); taskBtn.classList.remove("pressed"); }
    /* 대기 중인 게임 흐름 해제 */
    try { G && (G.reaction = null); } catch (e) {}
    try { G && (G.levelup = null); } catch (e) {}
    try { G && (G.pending = null); } catch (e) {}
    try { G && (G.pop = null); } catch (e) {}
    try { clearTimeout(reactionTimer); reactionTimer = null; if (reactionResolver) { const r = reactionResolver; reactionResolver = null; r(); } } catch (e) {}
    try { clearTimeout(levelupTimer); levelupTimer = null; if (levelupResolver) { const r = levelupResolver; levelupResolver = null; r(); } } catch (e) {}
    try { clearTimeout(pendingTimer); pendingTimer = null; pendingResolver = null; } catch (e) {}
    try { clearTimeout(popHideTimer); popHideTimer = null; } catch (e) {}
    try { clearTimeout(popVoiceTimer); popVoiceTimer = null; } catch (e) {}
    try { clearTimeout(levelUpVoiceTimer); levelUpVoiceTimer = null; } catch (e) {}
    try { clearTimeout(voiceTimer); voiceTimer = null; clearTimeout(voiceWelcomeTimer); voiceWelcomeTimer = null; } catch (e) {}
    try { stopDiceRollAnim(); } catch (e) {}
    try { clearTimeout(pressClickTimer); clearTimeout(pressRollTimer); clearTimeout(pressEndTimer); pressClickTimer = null; pressRollTimer = null; pressEndTimer = null; pressAnim = null; clearTimeout(statusTimer); statusTimer = null; } catch (e) {}
    try { Warp.cancel(); } catch (e) {}
    try { LevelUpFx.stop(); } catch (e) {}
    try { MoneyRoller.reset(); } catch (e) {}
    try { MissileFx.wipe(); } catch (e) {}
    try { clearTimeout(ultSkipTimer); clearTimeout(ultHideTimer); clearTimeout(ultQuakeTimer); app.classList.remove("tt-quake", "tt-ult-shake"); const ule = $("ttUlt"); if (ule) { ule.hidden = true; ule.classList.remove("show", "out", "fallback"); } const ulv = $("ttUltVideo"); if (ulv) { try { ulv.pause(); } catch (e2) {} } lastUltSeq = 0; } catch (e) {}
    try { travelCutinReset(); } catch (e) {}
    try { meteorCutinReset(); } catch (e) {}
    try { barrierCutinReset(); } catch (e) {}
    try { stopWorldTimer("close"); } catch (e) {}
    try { loanOpen = false; lastLoanHtml = ""; const lnE = $("ttLoan"); if (lnE) lnE.hidden = true; const dpE = $("ttDicePick"); if (dpE) dpE.hidden = true; const lbE = $("ttLoanBtn"); if (lbE) lbE.hidden = true; } catch (e) {}
    try { if (FlightFx && FlightFx.stop) FlightFx.stop(); } catch (e) {}
    try { if (PlaneAudio && PlaneAudio.stop) PlaneAudio.stop(); } catch (e) {}
    try { Voice.stop(); } catch (e) {}
    try { Bgm.stop(); } catch (e) {}
    try { LandingHero.stop(); } catch (e) {}
    try { closeBgmPop(); } catch (e) {}
    try { teardownRoom(); } catch (e) {}
    try { leaveLobbyChannel(); } catch (e) {}
    try {
      const r = $("ttReact"); if (r) { r.hidden = true; r.classList.remove("show"); r.innerHTML = ""; r.dataset.seq = ""; }
      const lu = $("ttLevelUp"); if (lu) { lu.hidden = true; lu.classList.remove("show"); lu.innerHTML = ""; lu.dataset.seq = ""; }
      const p = $("ttPop"); if (p) { p.hidden = true; p.classList.remove("show"); p.innerHTML = ""; }
      const m = $("ttModal"); if (m) m.hidden = true;
      lastReactionSeq = 0; lastPopSeq = 0; lastLevelUpSeq = 0; lastModalKey = ""; lastViewKey = "";
      const os = $("ttOwnedGrid"); if (os) { os.innerHTML = ""; os.style.removeProperty("--cols"); }
      lastHudHtml = ""; lastOwnedHtml = ""; ogScrollTops = {}
      if (os) { os.dataset.count = "0"; }
      const pz = $("ttPressZone"); if (pz) pz.hidden = true;
    } catch (e) {}
  }
  function reset() {
    teardownRoom();
    stopDiceRollAnim();
    try { cancelCharLongPress(true); charLpSuppressUntil = 0; charLpSuppressChar = ""; } catch (e) {}
    try { Warp.cancel(); } catch {}
    leaveLobbyChannel();
    lastGameKey = ""; lastViewKey = ""; lastModalKey = "";
    close();
    render();
  }

  const Api = {
    version: VERSION,
    _refresh: () => { try { publish(); return true; } catch (e) { return false; } },
    boardMetrics: () => {
      const b = $("ttBoard"), tok = $("ttTokens");
      if (!b) return null;
      const br = b.getBoundingClientRect(), tr = tok ? tok.getBoundingClientRect() : null;
      return { x: +br.x.toFixed(1), y: +br.y.toFixed(1), w: +br.width.toFixed(1), h: +br.height.toFixed(1), tokW: tok ? tok.clientWidth : 0, tokH: tok ? tok.clientHeight : 0, tr: tr ? { x: +tr.x.toFixed(1), y: +tr.y.toFixed(1), w: +tr.width.toFixed(1), h: +tr.height.toFixed(1) } : null };
    },
    open, close, minimize, reset,
    state: () => G,
    lobby: () => L,
    mode: () => mode,
    myId: () => myId,
    room: () => roomCode,
    connStatus: () => connStatus,
    soundLog: () => SFX.log(),
    soundTypes: () => SFX.types(),
    lastSound: () => SFX.last(),
    playSound: (t, extra) => SFX.play(t, extra),
    playMoneyTick: (opts) => SFX.play("moneyTick", (opts && typeof opts === "object") ? opts : { dir: (opts === -1 || opts === "-") ? -1 : 1, dur: 720 }),
    lastVoice: () => Voice.last(),
    voiceLog: () => Voice.log(),
    voiceLines: () => JSON.parse(JSON.stringify(Voice.lines)),
    speakVoice: (charId, emotion, opts) => Voice.play(charId, emotion, opts),
    stopVoice: () => Voice.stop(),
    /* v9.3 — 6인 개별 보이스 78줄 검증 API */
    voiceChars: () => Voice.chars,
    voiceSrcFor: (charId, lineId) => Voice.srcFor(charId, lineId),
    reaction: () => (G ? G.reaction : null),
    levelUp: () => (G ? G.levelup : null),
    /* v8.3 — 빛기둥·마법진 레벨업 연출 검증 API */
    levelUpFx: () => LevelUpFx.state(),
    levelUpFxSrc: () => Object.assign({}, LevelUpFx.SRC),
    _luFreeze: (ms) => LevelUpFx.freeze(ms == null ? null : Number(ms)),
    _debugLevelUp: (pid, idx, toLv) => {
      if (!G || !G.players || !G.tiles) return Promise.resolve(false);
      const p = G.players[pid] || G.players[myId] || (G.order && G.players[G.order[0]]);
      let tIdx = (idx != null) ? Number(idx) : -1;
      if (!TILES[tIdx] || TILES[tIdx].type !== "city") tIdx = TILES.findIndex((t) => t.type === "city");
      if (!p || tIdx < 0) return Promise.resolve(false);
      const lv = Math.max(1, Math.min(3, toLv || 2));
      G.tiles[tIdx].owner = p.id; G.tiles[tIdx].level = lv;
      publish();
      return showLevelUp(p, tIdx, lv - 1, lv, 0).then(() => true).catch((e) => { console.warn("levelup err", e); return false; });
    },
    timings: () => ({ hopMs: HOP_MS, rollPauseMs: ROLL_PAUSE_MS, tollHoldMs: TOLL_HOLD_MS, reactHoldMs: REACT_HOLD_MS, popMs: POP_MS, flightMs: FLIGHT_MS, flightLandMs: FLIGHT_LAND_MS }),
    _debugArrive: (pid, idx) => { const p = G && G.players[pid]; if (!p) return Promise.resolve(false); p.pos = idx; publish(); return resolveArrival(p, 0).then(() => true).catch((e) => { console.warn("arrive err", e); return false; }); },
    /* v8.0 — 세계여행 곡선 비행 검증 API */
    _debugFly: (pid, idx, opts) => { const p = G && G.players && G.players[pid]; if (!p || !TILES[idx] || TILES[idx].type !== "city") return Promise.resolve(false); return flyTo(p, idx, 0, opts).then(() => true).catch((e) => { console.warn("fly err", e); return false; }); },
    flight: () => FlightFx.state(),
    flightLog: () => FlightFx.log(),
    /* v12.3 — ✈️ 세계여행 VIP 전용기 3단 아트(모달 헤더·활공·쾅 착륙) 검증 API */
    wtJetSrc: () => Object.assign({}, WT_JET),
    wtJetLog: () => (FlightFx.state().wtLandLog || []).slice(),
    planeAudioLog: () => PlaneAudio.log(),
    planeAudioSources: () => Object.assign({}, PlaneAudio.sources),
    _planeAudioStop: () => PlaneAudio.stop(),
    tiles: () => TILES,
    chars: () => CHARS,
    cards: () => CARDS.map((c) => ({ id: c.id, pack: c.pack, title: c.title, desc: c.desc })),
    _submit: (pid, action) => submitAction(pid, action),
    _createRoom: createRoom,
    _joinRoom: joinRoom,
    _setSetting: setSetting,
    _fillBots: fillBots,
    _pickChar: pickChar,
    _startGame: startGame,
    _leaveRoom: leaveRoom,
    _copyInvite: copyInvite,
    /* v7.3 — 공개 방 대기실 · 빠른 입장 · 왕실 주사위 검증 API */
    lobbyRooms: () => getLobbyRooms(),
    lobbyTrack: () => lobbyTrackState(),
    lobbyConn: () => lobbyConn,
    _lobbyPeers: () => lobbyPeersRaw,
    _quickMatch: quickMatch,
    diceAnim: () => ({ active: diceAnimActive, mode: "css3d", seq: lastDiceSeq, d1: G && G.dice ? G.dice.d1 : 0, d2: G && G.dice ? G.dice.d2 : 0, rollMs: DICE_ROLL_MS, impactAt: DICE_IMPACT_AT, spins: diceSpinInfo.map((s) => Object.assign({}, s)) }),
    diceSheets: () => [],
    dicePreload: () => [],
    diceCubeHtml: () => diceCubeHtml(),
    diceFront: (n) => diceFaceFront($("ttDice" + (n || 1))),
    _royalDie: (v, emblem) => royalDieSvg(v, emblem || "crown"),
    /* v7.4 — 새 배너·세계지도 보드 아트 검증 API */
    boardArt: () => { const bn = document.querySelector(".tt-hero-banner img"), cn = document.querySelector(".tt-center");
      return { banner: bn ? { ok: bn.complete && bn.naturalWidth > 0, w: bn.naturalWidth, h: bn.naturalHeight, src: bn.getAttribute("src") } : null,
        center: cn ? getComputedStyle(cn).backgroundImage : null, centerLogo: !!document.querySelector(".tt-center-logo") }; },
    diceAudioLog: () => DiceAudio.log(),
    /* v9.7 — 실사 버튼 3종 · 딸깍 · 주사위 보임 상태 · 순위 뱃지 · 버프/디뱁프 알약 검증 API */
    pressKindOf: (charId) => pressKindOf(charId),
    pressImg: (kind) => PRESS_IMG[kind] || "",
    pressKinds: () => PRESS_KINDS.slice(),
    pressImgAll: () => Object.assign({}, PRESS_IMG),
    pressAspect: () => Object.assign({}, PRESS_ASPECT),
    welcomeMs: () => Object.assign({}, WELCOME_MS),
    selectText: () => Object.assign({}, SELECT_TEXT),
    /* v10.0 — 꼭 누르기 능력치 상세 · 랜덤 캐릭터 선택 · 비비드 말 색 검증 API */
    longPressMs: () => CHAR_LP_MS,
    tokenColors: () => Object.assign({}, TOKEN_COLOR),
    tokenColorOf: (cid) => tokenColor(cid),
    tokenInkOf: (cid) => tokenInk(cid),
    charDetailState: () => {
      const m = $("ttModal"), b = $("ttModalBody");
      const rows = b ? Array.from(b.querySelectorAll(".tt-cd-row")) : [];
      const fr = b ? b.querySelector(".tt-cd-row.focus") : null;
      const head = b ? b.querySelector(".tt-cd-head") : null;
      return {
        open: !!(m && !m.hidden), focus: charDetailFocus,
        headText: head ? head.textContent.replace(/\s+/g, " ").trim() : "",
        rowChars: rows.map((r) => r.dataset.char), focusFirst: !!(fr && rows[0] === fr),
        metas: rows.map((r) => { const m = r.querySelector(".tt-cd-meta"); return m ? m.textContent.trim() : ""; }),
        focusStats: fr ? Array.from(fr.querySelectorAll(".tt-cd-stats-big .tt-cd-stat")).map((e) => e.textContent.trim()) : [],
        pipsOn: fr ? fr.querySelectorAll(".tt-cd-pips u.on").length : 0,
      };
    },
    _showCharDetail: (cid) => showCharDetail(cid),
    _randomPickChar: () => randomPickChar(),
    randomCandidates: () => randomCharCandidates(),
    playSelectVoice: (charId) => playSelectVoice(charId),
    pressState: () => {
      const pz = $("ttPressZone"), sp = $("ttPressSprite"), btn = $("ttPressBtn"), cy = $("ttCenter"), pop = $("ttClickPop"), lb = $("ttPressLabel");
      const rectOf = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return { x: +r.x.toFixed(1), y: +r.y.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1), r: +r.right.toFixed(1), b: +r.bottom.toFixed(1) }; };
      const spCs = sp ? getComputedStyle(sp) : null;
      return {
        visible: !!(pz && !pz.hidden && getComputedStyle(pz).visibility !== "hidden"),
        /* v10.0 — 주사위 표시 중 손 버튼 페이드아웃 검증용 */
        zoneOpacity: pz ? +getComputedStyle(pz).opacity : null, zoneVisibility: pz ? getComputedStyle(pz).visibility : null,
        centerDiceShow: !!(cy && cy.classList.contains("dice-show")),
        hiddenAttr: !!(pz && pz.hidden), kind: sp ? sp.dataset.kind || "" : "", img: spCs ? spCs.backgroundImage : "",
        running: !!(sp && sp.classList.contains("run")), down: !!(btn && btn.classList.contains("down")),
        animating: pressAnim ? { kind: pressAnim.kind, until: pressAnim.until } : null,
        clicked: !!(cy && cy.classList.contains("clicked")), label: lb ? lb.textContent : "", popText: pop ? pop.textContent : "",
        zoneRect: rectOf(pz && !pz.hidden ? pz : null), btnRect: rectOf(pz && !pz.hidden ? btn : null), spriteRect: rectOf(pz && !pz.hidden ? sp : null),
        labelRect: rectOf(pz && !pz.hidden ? lb : null), blurRect: rectOf(pz && !pz.hidden ? pz.querySelector(".tt-press-blur") : null),
        popRect: rectOf(pop), centerRect: rectOf($("ttCenter")), rollDisplay: rbDisplay(),
        bgPos: spCs ? spCs.backgroundPosition : "", frame: sp ? sp.dataset.frame || "" : "",
      };
      function rbDisplay() { const r = $("ttRollBtn"); return r ? getComputedStyle(r).display : ""; }
    },
    diceState: () => {
      const l = $("ttDiceLayer"), st = $("ttDiceStage"), sum = $("ttDiceSum"), ctr = $("ttCenter");
      const rectOf = (e) => { if (!e || getComputedStyle(e).display === "none") return null; const r = e.getBoundingClientRect(); return { x: +r.x.toFixed(1), y: +r.y.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1), r: +r.right.toFixed(1), b: +r.bottom.toFixed(1) }; };
      return { phase: dicePhase, shown: !!(l && l.classList.contains("show")), fading: !!(l && l.classList.contains("fade")), rolling: !!(st && st.classList.contains("rolling")),
        layerShown: l ? getComputedStyle(l).display !== "none" : false, layerOpacity: l ? +getComputedStyle(l).opacity : 0,
        sumText: sum ? sum.textContent : "", sumShown: !!(sum && sum.classList.contains("show")), sumCls: sum ? sum.className : "",
        double: !!(sum && sum.classList.contains("dbl")), centerDiceShow: !!(ctr && ctr.classList.contains("dice-show")),
        layerRect: rectOf(l), stageRect: rectOf(st && l && l.classList.contains("show") ? st : null), sumRect: rectOf(sum && l && l.classList.contains("show") ? sum : null),
        d1: G && G.dice ? G.dice.d1 : 0, d2: G && G.dice ? G.dice.d2 : 0, seq: G && G.dice ? G.dice.seq : 0,
        /* v10.4 — CSS 3D 정육면체 검증: 정면 눈금·회전(+Z 법선)·호핑 y·그림자 */
        front1: diceFaceFront($("ttDice1")), front2: diceFaceFront($("ttDice2")),
        rot1: diceRotOf($("ttDice1")), rot2: diceRotOf($("ttDice2")),
        hop1: diceMatOf($("ttDiceHop1")), hop2: diceMatOf($("ttDiceHop2")),
        shadow1: diceMatOf($("ttDiceShadow1")), shadow2: diceMatOf($("ttDiceShadow2")),
        cubeSize: (() => { const e = $("ttDice1"); return e ? [+e.offsetWidth, +e.offsetHeight] : null; })(),
        scenePerspective: (() => { const e = $("ttDiceScene"); return e ? getComputedStyle(e).perspective : null; })()
      };
    },
    btnAudioLog: () => BtnAudio.log(),
    btnAudioSources: () => Object.assign({}, BtnAudio.sources),
    rankings: () => { const r = computeRanking(); const o = {}; Object.keys(r).forEach((k) => { o[k] = Object.assign({}, r[k]); }); return o; },
    statusList: (pid) => playerStatusList(pid == null ? myId : pid),
    statusPills: () => {
      const out = {};
      document.querySelectorAll(".tt-chip-status").forEach((row) => {
        const pid = row.dataset.statusPid;
        out[pid] = Array.from(row.querySelectorAll(".tt-pill")).map((el) => ({ text: el.textContent, cls: el.className, pid: el.dataset.pill }));
      });
      return out;
    },
    _debugStatus: () => { const o = {}; G.order.forEach((id) => { o[id] = playerStatusList(id); }); return o; },
    _press: () => triggerPressRoll(),
    diceAudioSources: () => Object.assign({}, DiceAudio.sources),
    /* v7.7 — BGM·뽁 효과음 검증 API */
    bgm: () => Bgm.state(),
    bgmLog: () => Bgm.log(),
    bgmSource: BGM_SRC,
    bgmIngameSource: BGM_INGAME_SRC,
    bgmTracks: Object.assign({}, BGM_TRACKS),
    bgmToggle: () => { Bgm.toggle(); return Bgm.state(); },
    bgmSetVolume: (v) => { Bgm.setVolume(v); return Bgm.state(); },
    bgmSetTrack: (n) => { Bgm.setTrack(n); return Bgm.state(); },
    /* v7.9 — 살아있는 입장 히어로 FX · 랜덤 닉네임 풀 검증 API */
    landingFx: () => LandingHero.state(),
    landingHero: () => LandingHero.state(),
    _landingFxStart: () => LandingHero.start(),
    _landingFxStop: () => LandingHero.stop(),
    nickPools: () => ({ wuxia: NICK_POOLS.wuxia.pre.length + "×" + NICK_POOLS.wuxia.pre.length, fantasy: NICK_POOLS.fantasy.pre.length + "×" + NICK_POOLS.fantasy.pre.length }),
    nickStats: () => {
      const out = {};
      let total = 0;
      Object.keys(NICK_POOLS).forEach((k) => {
        const p = NICK_POOLS[k]; const combos = new Set(); let maxLen = 0;
        p.pre.forEach((a) => p.suf.forEach((b) => { const c = a + b; combos.add(c); if (c.length > maxLen) maxLen = c.length; }));
        out[k] = { pre: p.pre.length, suf: p.suf.length, combos: combos.size, maxLen: maxLen };
        total += combos.size;
      });
      out.total = total;
      return out;
    },
    /* v7.8 — 스타워즈 워프 오프닝 검증 API */
    warp: () => Warp.state(),
    warpLog: () => Warp.log(),
    warpAudioLog: () => Warp.audioLog(),
    _warpSkip: () => Warp.skip(),
    _warpTrigger: () => Warp.trigger(),
    _warpFreeze: (ms) => Warp.freeze(ms),
    /* v8.2 — 실제 프레임 애니메이션(BAD 댄스·절망) 검증 API */
    emotionAnim: () => EmotionAnim.state(),
    emotionAnimStats: () => EmotionAnim.stats(),
    emotionFrameAt: (cat, expr0, elapsed) => EmotionAnim.frameAt(cat, expr0, elapsed),
    _emotionPreload: () => { EmotionAnim.preload(); return true; },
    _emotionTick: () => { EmotionAnim.tick(); return EmotionAnim.state(); },
    _emotionFreeze: (on) => EmotionAnim.freeze(on),
    /* v9.2 — 6인 3D 희·노·애·락 원형 초상화 검증 API */
    portraits: () => Portraits.state(),
    portraitUrl: (charId, mood) => portraitUrl(charId, mood),
    portraitMood: (expr, side) => portraitMood(expr, side),
    lobbyAvatarSrc: (charId) => lobbyAvatarSrc(charId),
    nickAvatarSrc: (charId) => nickAvatarSrc(charId),
    lobbyPortraitChars: () => LOBBY_PORTRAIT_CHARS.slice(),
    lobbySpriteChar: (charId) => lobbySpriteChar(charId),
    buildingSrc: (lv) => BUILDING_IMG[lv] || BUILDING_IMG[1],
    _portraitsPreload: () => { Portraits.preload(); return true; },
    /* v8.5 — 지후 16프레임 투명 누끼 스프라이트(무테두리) 검증 API */
    jihuAnim: () => JihuAnim.state(),
    jihuAnimStats: () => JihuAnim.stats(),
    jihuAnims: () => Object.keys(SPRITES).filter((k) => k.indexOf("jihu:") === 0).reduce((o, k) => { o[k.split(":")[1]] = Object.assign({}, SPRITES[k]); return o; }, {}),
    jihuMotionFor: (charId, expr, ctx) => jihuAnimFor(charId, expr, ctx || {}),
    _jihuReady: () => JihuAnim.whenReady(),
    _jihuFreeze: (on) => JihuAnim.freeze(on),
    _jihuSeek: (ms) => JihuAnim.seek(ms),
    _jihuFrame: (n) => JihuAnim.setFrame(n),
    _jihuScan: () => { JihuAnim.scan(); return JihuAnim.state(); },
    /* v8.6 — 지후·하나·다니엘 공용 투명 누끼 스프라이트(SpriteAnim) 검증 API */
    spriteAnim: (char) => SpriteAnim.state(char || null),
    spriteAnimStats: () => SpriteAnim.stats(),
    spriteAnims: () => Object.keys(SPRITES).reduce((o, k) => { o[k] = Object.assign({}, SPRITES[k]); return o; }, {}),
    spriteMotionFor: (charId, expr, ctx) => spriteAnimFor(charId, expr, ctx || {}),
    spriteHas: (charId, anim) => sprHas(charId, anim),
    _sprReady: () => SpriteAnim.whenReady(),
    _sprFreeze: (on) => SpriteAnim.freeze(on),
    _sprSeek: (ms) => SpriteAnim.seek(ms),
    _sprFrame: (n) => SpriteAnim.setFrame(n),
    _sprScan: () => { SpriteAnim.scan(); return SpriteAnim.state(); },
    /* v8.7 — 보유 금액 롤링 카운터·±금액 뱃지 검증 API */
    moneyRoller: () => MoneyRoller.state(),
    _ownedGrid: () => { renderOwnedGrid(); return true; },
    tollPct: () => TOLL_PCT.slice(),
    calcToll: (idx) => calcToll(Number(idx)),
    hasBatchim: (w) => hasBatchim(w),
    _josa: (w, pair) => josa(w, pair || "을|를"),
    _debugReaction: (payload, holdMs) => {
      if (!G) return false;
      showReaction(payload || {}, holdMs || TOLL_HOLD_MS).catch(() => {});
      return true;
    },
    /* v8.5 — 지후 3종 모션 라이브 확인용 반응 페이로드 (dance = 단독 기쁨 / chill = 통행료 수령자 / idle = 기본) */
    _debugJihuReaction: (mode) => {
      if (!G) return false;
      const p = G.players[myId] || (G.order && G.players[G.order[0]]);
      if (!p) return false;
      if (mode === "chill") {
        const other = G.order.map((id) => G.players[id]).find((x) => x && x.id !== p.id) || p;
        showReaction({
          kind: "toll", accent: "toll", title: "💸 파리 통행료!", sub: `${other.name} → ${p.name}`,
          left: { pid: other.id, name: other.name, charId: other.charId, isBot: !!other.isBot, expr: "despair2", label: "절망", delta: "-40,000G", caption: "파리 호텔 · " + p.name + "의 도시", voiceSkip: true },
          right: { pid: p.id, name: p.name, charId: "jihu", isBot: !!p.isBot, expr: "joy3", label: "신남", delta: "+40,000G", caption: "파리 통행료 수령", voiceSkip: true },
        }, TOLL_HOLD_MS).catch(() => {});
      } else {
        showReaction({
          kind: "joy", accent: "joy", title: mode === "idle" ? "🏁 출발!" : "🎁 행운상자 대박!", sub: `${p.name}${p.isBot ? " 🤖" : ""}`,
          single: { pid: p.id, name: p.name, charId: "jihu", isBot: !!p.isBot, expr: mode === "idle" ? "idle" : "joy3", label: mode === "idle" ? "기본" : "신남", delta: mode === "idle" ? "" : "+200,000G", caption: mode === "idle" ? "지후 기본 대기" : "행운상자를 열었어요!", voiceSkip: true },
        }, 2600).catch(() => {});
      }
      return true;
    },
    _debugApplyCard: (cardId) => { const c = CARD_BY_ID[cardId]; if (!G || !c || !G.players[myId]) return Promise.resolve(false); return runCard(G.players[myId], c, 0).then(() => true).catch((e) => { console.warn("card error", cardId, e); return false; }); },
    /* v9.8 — 확장 팩 검증 API: 글로우·독점×3·피버·미사일·대지진·소매치기·주사위지정·동맹·보호막·담보대출 */
    _debugApplyCardTo: (pid, cardId) => { const c = CARD_BY_ID[cardId]; if (!G || !c || !G.players[pid]) return Promise.resolve(false); return runCard(G.players[pid], c, 0).then(() => true).catch((e) => { console.warn("card error", cardId, e); return false; }); },
    _debugCardById: (id) => (CARD_BY_ID[id] ? { id: CARD_BY_ID[id].id, icon: CARD_BY_ID[id].icon, title: CARD_BY_ID[id].title, desc: CARD_BY_ID[id].desc, pack: CARD_BY_ID[id].pack } : null),
    _debugDecks: () => ({ basic: BASIC_DECK.slice(), extra: EXTRA_DECK.slice() }),
    fever: () => isFeverRound(),
    feverRounds: () => FEVER_ROUNDS.slice(),
    feverMult: () => FEVER_MULT,
    monoMult: () => MONO_MULT,
    calcTollAt: (idx, lv) => calcTollAt(Number(idx), Number(lv)),
    tileInfo: (idx) => { if (!G) return null; const t = G.tiles[idx], tile = TILES[idx]; const own = t.owner ? G.players[t.owner] : null; return { i: idx, owner: t.owner || null, ownerName: own ? own.name : null, level: t.level, toll: calcToll(idx), mono: !!(own && ownsWholeGroup(own, tile.group)), collateral: t.collateral ? Object.assign({}, t.collateral) : null, festivalTurns: t.festivalTurns, tollMult: t.tollMult }; },
    takeoverCost: (idx) => takeoverCost(Number(idx)),
    loanOffer: (idx) => loanOfferOf(Number(idx)),
    playerDebt: (pid) => playerDebt(G && G.players[pid || myId]),
    _debugLoan: (pid, idx) => { const p = G && G.players[pid]; if (!p) return false; const ok = takeLoan(p, Number(idx)); if (ok) publish(); return ok; },
    _debugRepay: (pid, idx) => { const p = G && G.players[pid]; if (!p) return false; const ok = repayLoan(p, Number(idx)); if (ok) publish(); return ok; },
    _debugMissile: (pid, idx) => { const p = G && G.players[pid]; if (!p || !TILES[idx] || TILES[idx].type !== "city") return Promise.resolve(false); return fireMissile(p, Number(idx)).then((r) => !!r).catch((e) => { console.warn("missile err", e); return false; }); },
    _debugNuke: (pid, idx) => { const p = G && G.players[pid]; if (!p || !TILES[idx] || TILES[idx].type !== "city") return Promise.resolve(false); return fireNuke(p, Number(idx)).then((r) => !!r).catch((e) => { console.warn("nuke err", e); return false; }); },
    nukeVibrateLog: () => nukeVibrateLog.slice(),
    _debugPickpocket: (pid) => { const p = G && G.players[pid]; if (!p) return Promise.resolve(false); return doPickpocket(p).then(() => true).catch((e) => { console.warn("pickpocket err", e); return false; }); },
    _debugQuake: (pid, dir) => { const p = G && G.players[pid]; if (!p) return Promise.resolve(false); const line = QUAKE_LINES.find((l) => l.id === dir) || QUAKE_LINES[0]; return resolveQuake(p, line).then(() => true).catch((e) => { console.warn("quake err", e); return false; }); },
    missileState: () => MissileFx.state(),
    missileLog: () => MissileFx.log(),
    _loanOpen: (on) => { loanOpen = on !== false; lastLoanHtml = ""; try { renderLoanModal(); } catch (e) {} return loanOpen; },
    loanState: () => ({ open: loanOpen, visible: !!($("ttLoan") && !$("ttLoan").hidden), btnVisible: !!($("ttLoanBtn") && !$("ttLoanBtn").hidden), html: $("ttLoanBody") ? $("ttLoanBody").innerText : "" }),
    dicePickState: () => { const el = $("ttDicePick"); return { open: !!(el && !el.hidden), d1: dicePickSel.d1, d2: dicePickSel.d2, selKey: dicePickSel.key, visible: !!(el && !el.hidden) }; },
    _debugGiveDicePick: (pid) => { const p = G && G.players[pid || myId]; if (!p) return false; p.dicePick = (p.dicePick || 0) + 1; publish(); return true; },
    /* v10.3 — ⚡ 3바퀴 필살기 검증 API */
    ultCost: () => ULT_COST,
    ultHoldMs: () => ULT_HOLD_MS,
    ultSkipAt: () => ULT_SKIP_AT,
    ultBotRate: () => ULT_BOT_RATE,
    ultDefs: () => JSON.parse(JSON.stringify(ULT_DEFS)),
    ultSrc: (charId, ext) => ultMediaSrc(charId, ext || "mp4"),
    ultCutinLog: () => ultCutinLog.slice(),
    ultVibrateLog: () => ultVibrateLog.slice(),
    ultState: () => {
      const el = $("ttUlt"), v = $("ttUltVideo"), t = $("ttUltTitle"), sk = $("ttUltSkip"), img = $("ttUltPoster"), ub = $("ttUltBtn");
      const me = myPlayer();
      return {
        active: !!(G && G.ult), ult: G && G.ult ? Object.assign({}, G.ult) : null,
        overlayHidden: el ? !!el.hidden : null, overlayShow: el ? el.classList.contains("show") : false, overlayFallback: el ? el.classList.contains("fallback") : false,
        title: t ? t.textContent : "", sub: $("ttUltSub") ? $("ttUltSub").textContent : "",
        videoSrc: v ? v.getAttribute("src") : "", videoCurrent: v ? v.currentSrc : "", videoPaused: v ? !!v.paused : null, videoReady: v ? v.readyState : null, videoTime: v ? +(v.currentTime || 0).toFixed(2) : null,
        poster: img ? img.getAttribute("src") : "", posterShown: img ? !img.hidden : null,
        skipShown: sk ? !sk.hidden : null,
        quakeClass: app.classList.contains("tt-quake") && app.classList.contains("tt-ult-shake"),
        btnHidden: ub ? !!ub.hidden : null, btnText: ub ? ub.textContent : "", btnRect: (ub && !ub.hidden) ? (() => { const r = ub.getBoundingClientRect(); return { x: +r.x.toFixed(1), y: +r.y.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1) }; })() : null,
        meUlt: me ? (me.ultCharge || 0) : 0, turnState: G ? G.turnState : "", myTurn: !!(G && cur() && cur().id === myId),
      };
    },
    _debugUltCharge: (pid, n) => { const p = G && G.players[pid || myId]; if (!p) return false; p.ultCharge = Math.max(0, Math.min(ULT_COST, n == null ? ULT_COST : Number(n))); publish(); return p.ultCharge; },
    _debugUltFire: (pid) => { const p = G && G.players[pid]; if (!p) return Promise.resolve(false); if (G.ult) return Promise.resolve(false); return runUlt(p).then(() => true).catch((e) => { console.warn("ult err", e); return false; }); },
    _debugMoveSteps: (pid, n) => { const p = G && G.players[pid]; if (!p) return Promise.resolve(false); return moveSteps(p, Number(n) || 0).then(() => true).catch(() => false); },
    /* v10.8 — ✈️ 세계여행 시네마틱 컷인 검증 API */
    meteorCutin: () => METEOR_CUTIN,
    meteorCutinLog: () => meteorCutinLog.slice(),
    meteorCutinSkip: () => { if (!meteorCutinOpen) return false; meteorCutinClose(true); return true; },
    meteorCutinState: () => {
      const el = $("ttMeteorCutin"), v = $("ttMeteorVideo"), t = $("ttMeteorTitle"), s = $("ttMeteorSub"), sk = $("ttMeteorSkip");
      const r = el ? el.querySelector(".tt-cutin-screen") : null, rb = r ? r.getBoundingClientRect() : null;
      return {
        open: meteorCutinOpen, hidden: el ? !!el.hidden : null, show: el ? el.classList.contains("show") : false, out: el ? el.classList.contains("out") : false, fallback: el ? el.classList.contains("fallback") : false,
        title: t ? t.textContent : "", sub: s ? s.textContent : "",
        videoSrc: v ? v.getAttribute("src") : "", videoCurrent: v ? v.currentSrc : "", videoPaused: v ? !!v.paused : null, videoReady: v ? v.readyState : null, videoTime: v ? +(v.currentTime || 0).toFixed(2) : null, videoDuration: v && isFinite(v.duration) ? +v.duration.toFixed(2) : null,
        videoW: v ? v.videoWidth : 0, videoH: v ? v.videoHeight : 0, muted: v ? !!v.muted : null, volume: v ? +v.volume.toFixed(2) : null,
        skipShown: sk ? !sk.hidden : false, screenRect: rb ? { x: +rb.x.toFixed(1), y: +rb.y.toFixed(1), w: +rb.width.toFixed(1), h: +rb.height.toFixed(1) } : null,
        lastSeq: lastMeteorCutinSeq,
      };
    },
    /* v12.2 — 🛡️ 배리어! 시네마틱 컷인 검증 API */
    barrierCutin: () => BARRIER_CUTIN,
    barrierCutinLog: () => barrierCutinLog.slice(),
    barrierCutinSkip: () => { if (!barrierCutinOpen) return false; barrierCutinClose(true); return true; },
    barrierCutinState: () => {
      const el = $("ttBarrierCutin"), v = $("ttBarrierVideo"), t = $("ttBarrierTitle"), s = $("ttBarrierSub"), sk = $("ttBarrierSkip");
      const r = el ? el.querySelector(".tt-cutin-screen") : null, rb = r ? r.getBoundingClientRect() : null;
      return {
        open: barrierCutinOpen, hidden: el ? !!el.hidden : null, show: el ? el.classList.contains("show") : false, out: el ? el.classList.contains("out") : false, fallback: el ? el.classList.contains("fallback") : false,
        title: t ? t.textContent : "", sub: s ? s.textContent : "",
        videoSrc: v ? v.getAttribute("src") : "", videoCurrent: v ? v.currentSrc : "", videoPaused: v ? !!v.paused : null, videoReady: v ? v.readyState : null, videoTime: v ? +(v.currentTime || 0).toFixed(2) : null, videoDuration: v && isFinite(v.duration) ? +v.duration.toFixed(2) : null,
        videoW: v ? v.videoWidth : 0, videoH: v ? v.videoHeight : 0, muted: v ? !!v.muted : null, volume: v ? +v.volume.toFixed(2) : null,
        skipShown: sk ? !sk.hidden : false, screenRect: rb ? { x: +rb.x.toFixed(1), y: +rb.y.toFixed(1), w: +rb.width.toFixed(1), h: +rb.height.toFixed(1) } : null,
        lastSeq: lastBarrierCutinSeq,
      };
    },
    travelCutin: () => TRAVEL_CUTIN,
    travelCutinLog: () => travelCutinLog.slice(),
    travelCutinState: () => {
      const el = $("ttCutin"), v = $("ttCutinVideo"), img = $("ttCutinPoster"), t = $("ttCutinTitle"), s = $("ttCutinSub"), sk = $("ttCutinSkip");
      const r = el ? el.querySelector(".tt-cutin-screen") : null, rb = r ? r.getBoundingClientRect() : null;
      return {
        open: cutinOpen, hidden: el ? !!el.hidden : null, show: el ? el.classList.contains("show") : false, out: el ? el.classList.contains("out") : false, fallback: el ? el.classList.contains("fallback") : false,
        title: t ? t.textContent : "", sub: s ? s.textContent : "",
        videoSrc: v ? v.getAttribute("src") : "", videoCurrent: v ? v.currentSrc : "", videoPaused: v ? !!v.paused : null, videoReady: v ? v.readyState : null, videoTime: v ? +(v.currentTime || 0).toFixed(2) : null, videoDuration: v && isFinite(v.duration) ? +v.duration.toFixed(2) : null,
        videoW: v ? v.videoWidth : 0, videoH: v ? v.videoHeight : 0, poster: img ? img.getAttribute("src") : "", posterShown: img ? !img.hidden : null,
        skipShown: sk ? !sk.hidden : false, screenRect: rb ? { x: +rb.x.toFixed(1), y: +rb.y.toFixed(1), w: +rb.width.toFixed(1), h: +rb.height.toFixed(1) } : null,
        lastSeq: lastCutinSeq,
      };
    },
    travelCutinSkip: () => { if (!cutinOpen) return false; travelCutinHide(true); return true; },
    /* v11.4 — ⏱ 세계여행 도시 선택 10초 타임리미트 검증 API */
    worldPickTimer: () => worldTimerState(),
    worldPickTimerCfg: () => ({ totalSec: 10, tickFromSec: PICK_TIMER_TICK_FROM, urgentAtSec: PICK_TIMER_URGENT_AT }),
    _worldTimerStop: (reason) => stopWorldTimer(reason || "debug"),
    _debugWorldTravelModal: (pid) => {
      const p = G && G.players && G.players[pid || myId];
      if (!p) return Promise.resolve(false);
      const tIdx = TILES.findIndex((t) => t.type === "travel");
      if (tIdx < 0) return Promise.resolve(false);
      p.pos = tIdx; publish();
      return resolveArrival(p, 0).then(() => true).catch((e) => { console.warn("world travel err", e); return false; });
    },
  };
  window.TravelTown = Api;
  window.__win98TravelTownSound = SFX;
  if (window.makeWin98Draggable) window.makeWin98Draggable(win, win.querySelector(".title-bar"));
  if (taskBtn) taskBtn.onclick = () => { if (win.classList.contains("open")) minimize(); else open(); };
  const minBtn = $("ttMinBtn"), closeBtn = $("ttCloseBtn");
  if (minBtn) minBtn.onclick = minimize;
  if (closeBtn) {
    closeBtn.onclick = (e) => { try { e.preventDefault(); e.stopPropagation(); } catch (err) {} close(); };
    /* 터치·드래그 제스처 중에도 클릭이 씹히지 않도록 pointerup/touchend 보강 (close는 여러 번 불려도 안전) */
    closeBtn.addEventListener("pointerup", (e) => { try { e.stopPropagation(); } catch (err) {} });
    closeBtn.addEventListener("touchend", (e) => { try { if (win.classList.contains("open")) { e.preventDefault(); e.stopPropagation(); close(); } } catch (err) {} }, { passive: false });
  }
})();
