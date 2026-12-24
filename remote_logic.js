(function() {
    'use strict';

    // ══════════════════════════════════════════════════════════════════════════
    //  비상 스위치 (EMERGENCY SWITCH)
    //  · 배포할 때 false 로 바꾸면 해당 영역 '전체'가 꺼진다 (설치 자체를 하지 않음 → 비용 0).
    //  · 사용자 개인 토글 · 자동 호환성 판정(nbCompat)보다 항상 우선한다.
    //  · true(기본)일 때는 아무 것도 달라지지 않는다. 반영은 페이지 새로고침 후.
    //  · 대시보드의 해당 토글은 회색 '(관리자 잠금)'으로 표시된다.
    //
    //  multiHelper      다중 모니터링 도우미 전체 — 전체 밝기 바, Alt+Q 교대 패널/자동 시작,
    //                   기체 선택 모달 우측 고정, 삭제 확인창 기체명 표기, 순찰 진행 리마인더 토스트
    //  drivingStatusBar 개입카드(/remote/multiple/driving) 페이지 레이아웃 재정렬 전체 —
    //                   상태바 상단 이동, 헤더/임무바/여백 압축, '다음 개입 요청' 자동 OFF
    //  hotkeys          게임패드 커스텀 핫키 전체 — D-PAD 밝기·화질·자동정지·지도·프리셋, R3 횡단하기
    //  fanfare          히든 팡파레 모드 — 터치패드 좌우 5왕복 → LT+RT 1초 → 개입카드(주행) 화면에서만 30초간 쌍검 듀얼리스트 몬스터 사냥(화면 중앙 소형 창 · 좌스틱 이동·우스틱 조준·RT 빙결·LT 화염·RB 쌍검·LB 반격). 켜진 동안 페이지에는 두 스틱·LB/RB/LT/RT가 0으로 보임
    //  autoStart        터치패드 중앙 0.5초 누르기 → 별도 유저스크립트(관제 시작 자동 클릭)의 Ctrl+F8 키 이벤트를 대신 발생(개입 요청 목록 화면에서만)
    //  dsHaptics        DualSense 햅틱 모듈(WebHID) — 어댑티브 트리거·R3 진동·라이트바 네온 보라 고정 (설정창: Alt+Q 대시보드 테마 버튼 오른쪽 🎮 버튼, 사용자명이 NB_DS_USERS 일 때만 보임)
    // ══════════════════════════════════════════════════════════════════════════
    const FEATURE_SWITCH = Object.freeze({
        multiHelper: true,
        drivingStatusBar: true,
        hotkeys: true,
        dsHaptics: true,
        copyInfo: true,       // 슬랙 보고용 복사 — 터치패드 우측을 누른 채 □ △ ○ × 버튼 → 그 칸의 커스텀 문구 복사 + '□ 복사됨' 토스트 / 좌측 클릭: 현시각 담당자 현황 (콘솔 nbCopy.copy() = 기본 '기체명+123+cc.' 복사)
        fanfare: true,        // 히든 팡파레 모드 — 터치패드 좌우 5왕복 → LT+RT 1초 홀드 → 개입카드(주행) 화면에서만 30초간 쌍검 듀얼리스트 몬스터 사냥(화면 중앙 소형 창). 켜져 있는 동안 페이지에는 두 스틱·LB/RB/LT/RT 입력이 0으로 보임. false면 모듈 전체 비활성
        autoStart: true,      // 터치패드 중앙을 0.5초 누르면 'NCC 개입요청 자동 관제 시작' 유저스크립트의 Ctrl+F8 과 같은 동작(개입 요청 목록 화면에서만). false면 중앙 누르기는 아무 일도 안 함
        dsLed: true,          // 패드 연결 시 라이트바를 네온 보라색 고정으로(연결당 1회만 전송, 패턴/타이머 없음). false면 LED는 전혀 건드리지 않음
    });
    window.nbSwitch = FEATURE_SWITCH;   // 콘솔 확인용(읽기 전용): nbSwitch
    const NB_DS_USERS = ['최윤혁'];     // DualSense 설정 버튼(Alt+Q 대시보드 테마 버튼 오른쪽)이 보이는 사용자 — 저장된 성명(neubie_user_name)이 여기 있을 때만. 추가는 ['최윤혁', '홍길동']

    // 성남 배터리 조회용 숨김 iframe(data-nb-batt-probe) 안에서는 이 스크립트를 돌리지 않는다.
    // (부모 페이지가 같은 origin의 iframe DOM을 직접 읽으므로 iframe 쪽 주입은 불필요,
    //  Alt+Q 핸들러·fetch 가로채기 등이 중복 설치되는 것을 막는다. 다른 용도의 iframe에는 영향 없음)
    try { if (window.frameElement && window.frameElement.hasAttribute('data-nb-batt-probe')) return; } catch (e) {}

    if (window.neubieEngineLoaded) return;
    window.neubieEngineLoaded = true;

	// ── Paperlogy 폰트 ──
    (function loadPaperlogyFont() {
        if (document.getElementById('neubie-paperlogy-font')) return;
        const link = document.createElement('link');
        link.id = 'neubie-paperlogy-font';
        link.rel = 'stylesheet';
        link.type = 'text/css';
        link.href = 'https://cdn.jsdelivr.net/gh/fonts-archive/Paperlogy/subsets/Paperlogy-dynamic-subset.css';
        document.head.appendChild(link);
    })();

    const currUrl = window.location.href;
    const NEUBIE_HOSTS = ['go.neubie.ai', 'ncc.neubility.ai'];
    const isNeubieSite = NEUBIE_HOSTS.some(h => currUrl.includes(h));

    /* ============================================================
        SECTION 1. 상태 및 설정
       ============================================================ */
    const isHandoverPage = () =>
        (NEUBIE_HOSTS.some(h => location.href.includes(`${h}/ko/remote/multiple`)) &&
        !location.href.includes('/driving'));

    const isBrightnessPage = isHandoverPage;
    
       const config = {
        targetIds: ['44', '56', '65', '109'],
        batteryIds: [
			// monitoringId = NCC 모니터링 페이지 번호(/ko/monitoring/N), keyword = 사이드바 기체명 검증용
			{ id: '221', name: '성남 판교', shortName: '성남 판교', monitoringId: '142', keyword: '판교' },
			{ id: '222', name: '성남 서현', shortName: '성남 서현', monitoringId: '145', keyword: '서현' },
			{ id: '224', name: '성남 율동', shortName: '성남 율동', monitoringId: '144', keyword: '율동' },
			{ id: '223', name: '성남 야탑', shortName: '성남 야탑', monitoringId: '143', keyword: '야탑' }
		],
        sheetId: "1tLo6Xeq6KJx6zW-fcw8H38jdjxyS2yre5oWY7cxky70"
    };

    // ── [관리자 설정 기본값] ──────────────────────────────────────────
    // 원격 설정(remote_admin_config.json) 로드는 제거됨. 항상 아래 고정값으로 동작한다.
    const ADMIN_CONFIG = { maxMonitorSlots: 6, locked: false, patrolRemind: true, parkingToast: true };

    // 다중 모니터링 도우미 기능이 (사용자 토글 ON) && (관리자 잠금 아님) 상태인지 —
    // 기존에 여러 곳에서 반복되던 localStorage 직접 조회를 이 함수 하나로 통일한다.
    const isHandoverFeatureOn = () =>
        FEATURE_SWITCH.multiHelper && !ADMIN_CONFIG.locked && localStorage.getItem('neubie_handover_enabled') !== 'false';

    // ── 골든아워 + 눈 테마 (라벤더→살구 노을 하늘 헤더 + 눈 덮인 전나무 숲 + 처마 전구 줄 / 본문은 따뜻한 크림·딥 플럼) ──
    const NB_THEMES = {
        light: { bg: '#fff8f1', bgTop: '#fff8f1', bgBot: '#fdf0e2', card: '#fffaf3', border: '#f0d8c4', text: '#33203a', accent: '#6d3fc7', purple: '#7048e8', isDark: false,
                 muted: '#6f5878', hdrText: '#3a2150', hair: '#f0d8c4', line: '#e3c6b0', row: '#fbeee0', field: '#ffffff', ctl: 'rgba(255,255,255,.8)',
                 nameBg: 'rgba(255,255,255,.85)', nameText: '#3a2150', neutralBg: '#fbeee0',
                 band: 'linear-gradient(180deg,#c6b0e6 0%,#f3b3bf 58%,#fcd3a6 100%)',
                 titleCss: 'background:linear-gradient(#3a2150,#3a2150);',
                 cardShadow: '0 6px 16px rgba(120,60,60,.12)',
                 shadow: '0 20px 50px rgba(90,40,120,0.35)',
                 decor: { sun: '#fff1c9', sunGlowR: 70, ridge: '#fff8f1', far: '#a68ab8', mid: '#7a5a92', near: '#4b3368', snow: '#fffaf4', wire: '#6a4aa3',
                          bulbs: ['#ffcf5a', '#ff8f6a', '#ff6b82', '#fff0b0'], flake: '#ffffff', flakeOp: .9, bulbGlow: .22, bulbGlowR: 10 } },
        dark:  { bg: '#241838', bgTop: '#241838', bgBot: '#1a1230', card: '#2a1f3f', border: '#4a3668', text: '#f7eefa', accent: '#b9a6ff', purple: '#c9b8fb', isDark: true,
                 muted: '#c9b7d6', hdrText: '#f2e3f7', hair: '#4f3b70', line: '#6f5a90', row: '#35294c', field: '#1a1230', ctl: 'rgba(255,255,255,.12)',
                 nameBg: 'rgba(255,255,255,.12)', nameText: '#fff6fb', neutralBg: '#35294c',
                 band: 'linear-gradient(180deg,#0e0a20 0%,#3a2150 58%,#c4694a 100%)',
                 titleCss: 'background:linear-gradient(#fff4e6,#fff4e6);',
                 cardShadow: '0 6px 16px rgba(0,0,0,.35)',
                 shadow: '0 20px 50px rgba(0,0,0,0.8)',
                 decor: { sun: '#ffd08a', sunGlowR: 80, ridge: '#241838', far: '#3a2656', mid: '#241a40', near: '#0d0a1e', snow: '#a894c8', wire: '#8a6aa0',
                          bulbs: ['#ffd36a', '#ff9a6a', '#ff6b82', '#fff0b0'], flake: '#ffffff', flakeOp: .55, bulbGlow: .3, bulbGlowR: 13 } }
    };

    // ── UI 개편: 레인보우 → 퍼플 그라데이션 외곽선 (패널·카드·버튼 공통) ──
    // 사용법: `border:2px solid transparent; background: linear-gradient(면색,면색) padding-box, ${RAINBOW} border-box;`
    // 골든아워 + 눈: 패널·카드·버튼 외곽선은 테마의 따뜻한 단색 선 (기존 호출부 호환을 위해 이름 유지)
    const CARD_LINE = () => { const c = getNbTheme().border; return `linear-gradient(${c}, ${c})`; };
    const rainbowBg = (fill) => `linear-gradient(${fill}, ${fill}) padding-box, ${CARD_LINE()} border-box`;

    // 선형 아이콘(이모지 대체) — nbIcon('map', 18, '#0e7490')
    const NB_ICON_PATHS = {
        clip:     '<path d="M9 4h6v3H9z"/><path d="M7 5H5v16h14V5h-2"/><path d="M9 12h6M9 16h4"/>',
        map:      '<path d="M9 4l-6 2v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',
        monitor:  '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
        gamepad:  '<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 10v5M4.5 12.5h5"/><circle cx="16" cy="11.5" r="1"/><circle cx="18.5" cy="14" r="1"/>',
        battery:  '<rect x="2" y="7" width="17" height="10" rx="2"/><path d="M22 11v2"/><path d="M6 10v4M10 10v4"/>',
        calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
        folder:   '<path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>',
        tag:      '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.2"/>',
        check:    '<path d="M5 12l5 5L20 7"/>',
        clock:    '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
        chevron:  '<path d="M6 9l6 6 6-6"/>',
    };
    function nbIcon(name, size = 17, color = 'currentColor', sw = 2) {
        return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0; display:inline-block; vertical-align:middle;">${NB_ICON_PATHS[name] || ''}</svg>`;
    }

    // NCC 패널 제목과 동일한 네온 그린(블랙 믹싱) 그라데이션 텍스트 스타일 — 토글/2x2 버튼 라벨,
    // 일일 업무 카드 제목, 파일명 생성기 제목 등 '제목'류 텍스트에 공통으로 재사용
    // NCC 패널 메인 제목 전용 그라데이션(블랙→그린) — 하위 라벨들은 가독성 문제로
    // 그라데이션을 걷어내고 테마 기본 텍스트색(라이트=검정/다크=흰색)으로 되돌림
    const NCC_TITLE_GRADIENT = 'background:linear-gradient(90deg,#0e7490,#22c55e); -webkit-background-clip:text; background-clip:text; -webkit-text-fill-color:transparent; color:transparent;';

    // 호버 효과 공통 파란색 — 라이트/다크 상관없이 항상 이 톤 하나로 통일
    // (T.accent를 쓰면 라이트모드에서 짙은 네이비가 나와 너무 진해 보이는 문제가 있었음)
    const HOVER_ACCENT = '#8b6cf0';
    // 온오프 토글의 ON 상태와 동일한 그린 — 다중모니터링/배송순찰띠띠 호버 전용
    const GREEN_HOVER = '#34cfc4';
    // 버튼/토글/호버 공통 에메랄드 톤 (파스텔 에메랄드 — '원격 조종' 버튼 계열)
    const EMERALD = '#14a89b';
    const EMERALD_RGB = '20,168,155';

    function getNbTheme() {
        return NB_THEMES[localStorage.getItem('neubie_theme') || 'dark'];
    }

    // ── 스케줄표+좌석배치도(nso) 위젯 전용 다크/라이트 테마 ──
    // 메인 ALT+Q 레이아웃(neubie_theme/NB_THEMES)과는 별개의 상태로 관리.
    // 다크 = 기존 snoopy_camping 배경, 라이트 = snoopy_waves 배경 + ALT+Q 라이트모드와 같은 크림톤.
    const NSO_THEMES = {
        dark: {
            bgImage: "linear-gradient(to bottom, #1a2240 0%, transparent 30%), url('https://raw.githubusercontent.com/ubase00070/monitoring_data_vault/main/ego_trippin/snoopy_camping.jpg')",
            bgColor: '#1a2240',
            text: '#e2e8f0',
            muted: '#94a3b8',
            muted2: '#64748b',
            idx: '#333333',
            calWrapBg: 'rgba(15,17,23,.3)',
            dowBg: 'rgba(15,17,23,.7)',
            cardBg: '#1a1d27',
            cardBorder: '#2e3347',
            inputBg: '#0f1117',
            dayBg: '#1a1d27',
            dayBorder: '#2e3347',
            btnBg: '#22263a',
            btnColor: '#94a3b8',
            seatEmptyBg: '#0f1117',
            seatEmptyBorder: '#2e3347',
            seatOffBg: '#22263a',
            presentText: '#22c55e',
            presentSoft: 'rgba(34,197,94,.65)',
            closeBg: '#3b0000',
            closeBorder: '#ef4444',
            closeColor: '#ef4444',
        },
        light: {
            bgImage: "linear-gradient(to bottom, #f3ecdb 0%, #f3ecdb 10%, transparent 40%), url('https://raw.githubusercontent.com/ubase00070/monitoring_data_vault/main/ego_trippin/snoopy_waves.jpg')",
            bgColor: '#f3ecdb',
            text: '#2b2418',
            muted: '#7a6f57',
            muted2: '#8a7f66',
            idx: '#a89b7c',
            calWrapBg: 'rgba(226,215,189,.55)',
            dowBg: 'rgba(226,215,189,.85)',
            cardBg: '#e2d7bd',
            cardBorder: '#cbbd98',
            inputBg: '#f8f3e7',
            dayBg: '#ebe2cc',
            dayBorder: '#cbbd98',
            btnBg: '#e2d7bd',
            btnColor: '#5c5340',
            seatEmptyBg: '#f8f3e7',
            seatEmptyBorder: '#cbbd98',
            seatOffBg: '#e2d7bd',
            presentText: '#15803d',
            presentSoft: 'rgba(21,128,61,.8)',
            closeBg: '#fbe4e4',
            closeBorder: '#dc2626',
            closeColor: '#dc2626',
        }
    };
    function getNsoTheme() {
        return NSO_THEMES[localStorage.getItem('nv_nso_theme') === 'dark' ? 'dark' : 'light'];
    }

    // 기체 네이밍 매핑 데이터
    const ROBOT_MAP = {
        "20": { site: "송도 요기요", unit: "#013", ho: 1 }, // 1호기
        "86": { site: "송도 요기요", unit: "#055", ho: 2 }, // 2호기
        "80": { site: "송도 요기요", unit: "#091", ho: 3 }, // 3호기
        "29": { site: "송도 요기요", unit: "#023", ho: 4 }, // 4호기
        "32": { site: "송도 요기요", unit: "#026", ho: 5 }, // 5호기
        "87": { site: "송도 요기요", unit: "#056", ho: 6 }, // 6호기
        "7": { site: "송도 요기요", unit: "#043", ho: 7 }, // 7호기
        "57": { site: "송도 요기요", unit: "#061", ho: 8 }, // 8호기

        "2": { site: "송도 요기요", unit: "#081", ho: 10 }, // 10호기 고장
        "51": { site: "송도 요기요", unit: "#050", ho: 11 }, // 11호기 고장
        "71": { site: "송도 요기요", unit: "#075", ho: 15 }, // 15호기 고장
        "72": { site: "송도 요기요", unit: "#076", ho: 13 }, // 13호기
        "129": { site: "송도 요기요", unit: "#082", ho: 14 }, // 14호기

        "27": { site: "역삼 요기요", unit: "#021", ho: 3 }, // 3호기
        "152": { site: "역삼 요기요", unit: "#114", ho: 5 }, // 5호기
        "78": { site: "역삼 요기요", unit: "#086", ho: 2 }, // 2호기
        "153": { site: "역삼 요기요", unit: "#118", ho: 6 }, // 6호기
        "45": { site: "역삼 요기요", unit: "#044", ho: 9 }, // 9호기

        "134": { site: "역삼 요기요", unit: "#098", ho: 4 }, // 4호기 고장
        "1": { site: "역삼 요기요", unit: "#016", ho: 7 }, // 7호기 고장
        "146": { site: "역삼 요기요", unit: "#084", ho: 12 }, // 12호기 고장

        "260": { site: "성수 요기요", unit: "#233", ho: 1 }, // 1호기
        "174": { site: "성수 요기요", unit: "#154", ho: 2 }, // 2호기
        "23": { site: "성수 요기요", unit: "#017", ho: 3 }, // 3호기

        "46": { site: "성남 삼평동", unit: "#045", ho: 1 },  // 1호기
        "55": { site: "성남 삼평동", unit: "#054", ho: 4 }, // 4호기
        "133": { site: "성남 삼평동", unit: "#087", ho: 5 }, // 5호기
        "132": { site: "성남 삼평동", unit: "#088", ho: 6 }, // 6호기
        "135": { site: "성남 삼평동", unit: "#092", ho: 7 }, // 7호기
        "136": { site: "성남 삼평동", unit: "#093", ho: 8 }, // 8호기

        "137": { site: "성남 서현동", unit: "#094", ho: 1 }, // 1호기
        "122": { site: "성남 서현동", unit: "#095", ho: 2 }, // 2호기
		"53": { site: "성남 서현동", unit: "#052", ho: 3 }, // 3호기
		"54": { site: "성남 서현동", unit: "#053", ho: 4 }, // 4호기

        "68": { site: "파주 LGD", unit: "#072", ho: 1 }, // 엘리 1호기
        "106": { site: "파주 LGD", unit: "#078", ho: 2 }, // 엘리 2호기
        "62": { site: "파주 LGD", unit: "#066", ho: 3 }, // 엘리 3호기
        "66": { site: "아산 스테이그린", unit: "#070", ho: 1 }, // 그린 1호기
        "67": { site: "아산 스테이그린", unit: "#071", ho: 2 }, // 그린 2호기
        "60": { site: "가평 니모 캠핑장", unit: "#064", ho: 1 }, // 가평 1호기
        "119": { site: "가평 니모 캠핑장", unit: "#085", ho: 2 }, // 가평 2호기
        "19": { site: "송도 국제캠핑장", unit: "#041", ho: 1 }, // 국캠 1호기
        "92": { site: "송도 국제캠핑장", unit: "#135", ho: 2 }, // 국캠 2호기
        "97": { site: "송도 국제캠핑장", unit: "#122", ho: 3 }, // 국캠 3호기
        "125": { site: "대관령 솔내음 캠핑장", unit: "#110", ho: 1 }, // 대관령 1호기
        "127": { site: "대관령 솔내음 캠핑장", unit: "#115", ho: 2 }, // 대관령 2호기
        "214": { site: "진천 힐사이드 캠핑장", unit: "#194" }, // 진천
        "99": { site: "삼성인력개발원", unit: "#124" }, // 인개원
		"107": { site: "광주 낭만글램핑", unit: "#080", ho: 1 }, // 낭만글램핑 1호기
		"121": { site: "광주 낭만글램핑", unit: "#090", ho: 2 }, // 낭만글램핑 2호기

        "236": { site: "Hitachi Building Systems", unit: "#178" }, // 히타치 배달
        "168": { site: "서산 뜨레 바베큐", unit: "#145" }, // 서산 뜨레 바베큐

		"173": { site: "자연스런 캠핑장", unit: "#153" }, // 자연스런캠핑장 1호기
		"158": { site: "자연스런 캠핑장", unit: "#140" }, // 자연스런캠핑장 2호기
		
		"294": { site: "충남대학교병원", unit: "#302", nm: "두비" }, // 충남대학교병원 두비
		"304": { site: "충남대학교병원", unit: "#311", nm: "달비" }, // 충남대학교병원 달비
		"309": { site: "충남대학교병원", unit: "#316", nm: "달비(대체)" }, // 충남대학교병원 달비(대체)

		"312": { site: "수원 힐스테이트 푸르지오", unit: "#318", ho: 318 }, // 수원 힐스테이트 318호기
		"313": { site: "수원 힐스테이트 푸르지오", unit: "#319", ho: 319 }, // 수원 힐스테이트 319호기
    
		"315": { site: "반포 래미안 트리니원", unit: "#320", ho: 320 }, // 반포 래미안 트리니원 320호기
		"316": { site: "반포 래미안 트리니원", unit: "#321", ho: 321 }, // 반포 래미안 트리니원 321호기
		"317": { site: "반포 래미안 트리니원", unit: "#322", ho: 322 }, // 반포 래미안 트리니원 322호기
		"318": { site: "반포 래미안 트리니원", unit: "#323", ho: 323 }, // 반포 래미안 트리니원 323호기

		"380": { site: "잠실 리센츠 뉴비오더", unit: "#338", ho: 338 }, // 리센츠 뉴비오더 1호기
		"383": { site: "잠실 리센츠 뉴비오더", unit: "#341", ho: 341 }, // 리센츠 뉴비오더 2호기
    };

    // "/monitoring/56"이 "/monitoring/560"에도 부분매칭되는 걸 방지 — 숫자를 정확히 추출해서 완전일치로 비교
    function isTargetMonitoringUrl(url) {
        const m = url && url.match(/\/monitoring\/(\d+)/);
        return !!(m && config.targetIds.includes(m[1]));
    }
    const isAutoTarget = isTargetMonitoringUrl(currUrl);
    // 수동 토글(localStorage) 값은 그대로 존중하고, "현재 사이트가 대상인지"만 매번 새로 계산하는 헬퍼
    function computeIsMapOpt() {
        return localStorage.getItem('neubie_opt_map') === 'true' || isTargetMonitoringUrl(location.href);
    }
    const state = {
        isMapOpt: localStorage.getItem('neubie_opt_map') === 'true' || isAutoTarget,
        isQueueOpt: localStorage.getItem('neubie_opt_queue') === 'true',
        isTaskVisible: localStorage.getItem('neubie_opt_task') === 'true',
        lastBatteryData: [],
        myTodayTasks: JSON.parse(localStorage.getItem('neubie_my_tasks') || "[]"),
        monitorSchedule: null,
    };

	
	async function fetchWithTimeout(url, options = {}, timeoutMs = 15000) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), timeoutMs);
        try {
            return await fetch(url, { ...options, signal: controller.signal });
        } finally {
            clearTimeout(timer);
        }
    }
	
    function showHandoverToast(message, type) {
        const existing = document.getElementById('neubie-ho-toast');
        if (existing) existing.remove();

        const colors = {
            progress: { bg: '#1e293b', text: '#e2e8f0' },
            success:  { bg: '#166534', text: '#ffffff' },
            fail:     { bg: '#7f1d1d', text: '#ffffff' },
        };
        const c = colors[type] || colors.progress;

        const el = document.createElement('div');
        el.id = 'neubie-ho-toast';
        el.textContent = message;
        el.style.cssText = `
            position:fixed; top:12px; left:50%; transform:translateX(-50%);
            background:${c.bg}; color:${c.text};
            padding:8px 18px; border-radius:10px;
            font-size:13px; font-weight:700;
            z-index:99999999; pointer-events:none;
            box-shadow:0 4px 16px rgba(0,0,0,.4);
            transition:opacity .3s ease;
        `;
        document.body.appendChild(el);

        if (type !== 'progress') {
            setTimeout(() => {
                el.style.opacity = '0';
                setTimeout(() => el.remove(), 300);
            }, 3000);
        }
    }

    function getKSTDate() {
        const utcMs = Date.now() + (new Date().getTimezoneOffset() * 60000);
        return new Date(utcMs + 9 * 60 * 60000);
    }
    function getKSTMinutes() {
        return getKSTDate().getMinutes();
    }

    const taskChannel = new BroadcastChannel('neubie_task_sync');

    /* ============================================================
        SECTION 1-1. 정식 패치 감지(compat) — "원본이 바뀌었으면 원본 그대로"
        - 아래 3개 기능은 '지금 NCC의 모습'을 기대하고 그 위에 덧씌운다.
            modalDock  : 기체 선택 모달이 화면 중앙에 뜬다 → 우측 패널 옆으로 보냄
            brightness : NCC에 다중 전체 밝기가 없다 → 우리 슬라이더로 video filter 적용
            cardLayout : 카드가 flex/grid order로 정렬되고 기체명(.bg-prmary-50)이 있다 → 순서 변경
        - 기대한 모습과 다르면 '공식 패치가 이뤄졌다'고 보고 그 기능을 끄고 원본을 건드리지 않는다.
        - 판정이 틀렸을 때를 위한 안전장치(콘솔에서):
            nbCompat.report()               현재 판정과 근거 표 출력
            nbCompat.force('modalDock','legacy')   강제로 '기존 모습' 취급(우리 기능 사용)
            nbCompat.force('modalDock','native')   강제로 '정식 패치' 취급(우리 기능 끔)
            nbCompat.force('modalDock', null)      강제 해제(자동 판정으로 복귀)
            nbCompat.recheck()              다음 틱에 모두 다시 판정
       ============================================================ */
    const NB_COMPAT = (() => {
        const LABEL = { modalDock: '기체 모달 위치 고정', brightness: '전체 밝기 조절', cardLayout: '카메라 카드 배치' };
        const LS_FORCE = 'neubie_compat_force_', LS_LAST = 'neubie_compat_last_';
        const state = {};              // key -> { verdict, why, at }
        const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
        const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* 무시 */ } };
        const forced = k => { const v = lsGet(LS_FORCE + k); return (v === 'legacy' || v === 'native') ? v : null; };

        // 판정 결과: 강제값 > 이번 세션 판정 > (persist 기능만) 지난번 판정 > 'legacy'(=현재 동작 그대로)
        function is(key) {
            return forced(key) || (state[key] && state[key].verdict) || lsGet(LS_LAST + key) || 'legacy';
        }
        // 알림(토스트): 다른 토스트와 겹치거나 지워버리지 않도록 전용 요소를 화면 좌하단에 따로 둔다
        function notify(text) {
            try {
                document.getElementById('nb-compat-toast')?.remove();
                const el = document.createElement('div');
                el.id = 'nb-compat-toast';
                el.textContent = text;
                el.style.cssText = 'position:fixed;left:16px;bottom:16px;max-width:420px;background:#1e293b;color:#e2e8f0;border:1px solid #475569;padding:8px 14px;border-radius:10px;font-size:12px;font-weight:700;z-index:99999999;pointer-events:none;box-shadow:0 4px 16px rgba(0,0,0,.4);';
                document.body.appendChild(el);
                setTimeout(() => { if (el.isConnected) el.remove(); }, 6000);   // 내 요소만 지운다
            } catch (e) { /* 무시 */ }
        }
        function set(key, verdict, why, opt) {
            const cur = state[key];
            if (cur && cur.verdict === verdict && cur.why === why) return;   // 변화 없으면 아무 것도 안 함(매 틱 호출돼도 비용 거의 0)
            const prev = cur && cur.verdict;
            state[key] = { verdict, why, at: new Date().toLocaleTimeString('ko-KR', { hour12: false }) };
            if (opt && opt.persist) lsSet(LS_LAST + key, verdict);   // 다음 접속 때 깜빡임 없이 바로 같은 판정으로 시작
            if (prev !== verdict) {
                console.info(`[neubie-compat] ${LABEL[key] || key}: ${prev || '-'} → ${verdict} (${why})`);
                // 사용자에게는 '정식 패치'로 판정됐을 때 기능별로 하루 한 번만 알려준다(새로고침마다 뜨지 않게).
                if (verdict === 'native' && !forced(key)) {
                    const day = new Date().toDateString();
                    if (lsGet('neubie_compat_toast_' + key) !== day) {
                        lsSet('neubie_compat_toast_' + key, day);
                        notify(`원본이 업데이트되어 '${LABEL[key] || key}' 도우미를 끄고 원본 화면을 그대로 둡니다`);
                    }
                }
            }
        }
        // 이 스크립트가 만든 요소인지(원본 요소 탐지에서 제외하기 위함)
        const isOwn = el => !!(el && el.closest && el.closest('[id^="neubie-"],[id^="ho-"],[id^="nb-"],[class^="nb-"],[class*=" nb-"],[class*="ho-remote"]'));

        const api = {
            epoch: 0, is, set, isOwn,
            report() {
                const rows = Object.keys(LABEL).map(k => ({
                    기능: LABEL[k], 키: k, 적용판정: is(k), 강제: forced(k) || '-',
                    자동판정: (state[k] && state[k].verdict) || '(아직 판정 전)', 근거: (state[k] && state[k].why) || '-', 시각: (state[k] && state[k].at) || '-'
                }));
                console.table(rows); return rows;
            },
            force(key, v) {
                if (!LABEL[key]) { console.warn('[neubie-compat] 키: ' + Object.keys(LABEL).join(', ')); return; }
                if (v === 'legacy' || v === 'native') lsSet(LS_FORCE + key, v);
                else { try { localStorage.removeItem(LS_FORCE + key); } catch (e) { /* 무시 */ } }
                api.epoch++;
                console.info(`[neubie-compat] ${LABEL[key]} 강제값: ${v || '해제'}`);
            },
            recheck() { api.epoch++; Object.keys(state).forEach(k => delete state[k]); console.info('[neubie-compat] 다시 판정합니다'); },
        };
        window.nbCompat = api;
        return api;
    })();

    /* ============================================================
        SECTION 2. 맵 최적화 코어 & 네이밍 유틸리티
       ============================================================ */
    const originalFetch = window.fetch;
    window.fetch = async (...args) => {
        const url = typeof args[0] === 'string' ? args[0] : args[0].url;
        // 최적화 대상 URL 감지
        if (state.isMapOpt && url && (url.includes('nodes?') || url.includes('sites?') || url.includes('paths?'))) {
            // 데이터를 빈 배열로 반환하여 렌더링 방지
            return new Response(JSON.stringify({ data: [], items: [], total: 0 }), {
                status: 200,
                headers: { 'Content-Type': 'application/json' }
            });
        }
        return originalFetch(...args);
    };

    function injectMapStyle() {
        const currentUrl = window.location.href;
        const isCurrentTarget = isTargetMonitoringUrl(currentUrl);
        let style = document.getElementById('neubie-map-opt-style');

        // 타겟 사이트가 아니거나 최적화가 꺼져있으면, 이전에 켜져 있던 스타일을 확실히 비워서 해제
        if (!isCurrentTarget || !state.isMapOpt) {
            if (style) style.textContent = "";
            return;
        }

        if (!style) {
            style = document.createElement('style');
            style.id = 'neubie-map-opt-style';
            document.head.appendChild(style);
        }

        style.textContent = `
            /* [1] 노드(Path 점) 제거: 렌더링 부하의 주범 차단 */
            [data-qk^="node-marker"],
            gmp-advanced-marker:has([data-qk^="node-marker"]) {
                display: none !important;
            }

            /* [1-1] data-qk가 아예 없는 마커(대부분 경로 위 흰 점) 제거.
               기체/대기장소/스테이션은 모두 data-qk를 갖고 있으므로 이 규칙에 걸리지 않음.
               미니맵은 아래 [3]에서 이 규칙보다 나중에(우선순위 높게) 다시 보존시킴. */
            gmp-advanced-marker:not(:has([data-qk])) {
                display: none !important;
            }

            /* [2] 대기장소 마커 반전 로직 (글자 방향 보존) */
            gmp-advanced-marker:has([data-qk*="base-marker-대기장소"]) {
                display: block !important;
                visibility: visible !important;
                z-index: 500 !important;
            }

            /* 핀 아이콘(SVG)만 180도 회전 */
            gmp-advanced-marker:has([data-qk*="base-marker-대기장소"]) svg {
                transform: rotate(180deg) !important;
            }

            /* 레이아웃 구조만 반전시키고, 글자(span/div)의 회전은 방지 */
            gmp-advanced-marker:has([data-qk*="base-marker-대기장소"]) div.flex-col {
                display: flex !important;
                flex-direction: column-reverse !important; /* 아이콘과 글자 순서 바꿈 */
                transform: translateY(18px) !important;    /* 핀이 거꾸로 꽂히는 위치 보정 */
            }

            /* 글자(이름)는 정방향 유지 */
            gmp-advanced-marker:has([data-qk*="base-marker-대기장소"]) span,
            gmp-advanced-marker:has([data-qk*="base-marker-대기장소"]) div {
                transform: rotate(0deg) !important; 
            }

            /* [3] 기체·스테이션·미니맵 마커 절대 보존 */
            gmp-advanced-marker:has([data-qk*="robot"]),
            gmp-advanced-marker:has([data-qk*="station-marker"]),
            div[class*="MiniMap"] gmp-advanced-marker {
                display: block !important;
                visibility: visible !important;
                z-index: 1000 !important;
            }

            /* [4] 렌더링 성능 가속 */
            .gm-style canvas { contain: strict !important; }
            aside { box-shadow: none !important; contain: layout paint !important; }
        `;
    }

    // 네이밍용 시간 보정 유틸리티
    const getFormattedDate = (dateObj) => {
        const y = dateObj.getFullYear();
        const m = String(dateObj.getMonth() + 1).padStart(2, '0');
        const d = String(dateObj.getDate()).padStart(2, '0');
        return `${y}${m}${d}`;
    };
    const getFormattedHour = (dateObj) => String(dateObj.getHours()).padStart(2, '0');
    const getCalculatedTime = (offsetMinutes) => {
        const now = new Date();
        now.setMinutes(now.getMinutes() - offsetMinutes);
        return now;
    };
    const isWeekend = () => {
        // return true;
        const day = new Date().getDay();
        return (day === 6 || day === 0);
    };

    // 기체 트래킹 로직 (/new 대응)
    function updateRobotContext() {
	    const path = window.location.href;
	    if (NEUBIE_HOSTS.some(h => path.includes(`${h}/ko/remote/robot/`))) {
	        const idMatch = path.match(/\/ko\/remote\/robot\/(\d+)/);
	        const robotNum = idMatch ? idMatch[1] : null;
	        if (robotNum && ROBOT_MAP[robotNum]) {
	            let history = JSON.parse(localStorage.getItem('neubie_robot_history') || '[]');
	            const newData = { id: robotNum, timestamp: Date.now() };
	            history = [newData, ...history.filter(h => h.id !== robotNum)].slice(0, 3);
	            localStorage.setItem('neubie_robot_history', JSON.stringify(history));
	        }
	    }
	}
    updateRobotContext();

    /* ============================================================
        SECTION 3. UI 컴포넌트 생성
       ============================================================ */
    function createContainer(id, width, top, left, right = 'auto') {
        const el = document.createElement('div');
        el.id = id;
        Object.assign(el.style, {
            position: 'fixed', top: top, left: left, right: right,
            width: width, backgroundColor: '#111111', color: '#fff',
            borderRadius: '24px', padding: '20px', zIndex: '1000000',
            fontFamily: 'Pretendard, sans-serif', boxShadow: '0 20px 50px rgba(0,0,0,0.8)',
            border: '4px solid transparent', display: 'none', transform: left === '50%' ? 'translate(-50%, -50%)' : 'none',
            backgroundImage: 'linear-gradient(#111111, #111111), linear-gradient(135deg, #2fbf8d, #6fdcb8)',
            backgroundOrigin: 'border-box',
            backgroundClip: 'padding-box, border-box',
            maxHeight: '90vh', overflowY: 'auto', overflowX: 'hidden',
            boxSizing: 'border-box',
        });
        return el;
    }

    const dashboard = createContainer('neubie-dashboard', 'min(880px, 96vw)', '50%', '50%');
    dashboard.style.padding = '15px'; // 전체 레이아웃이 커 보인다는 피드백 — 외곽 패딩만 살짝 축소

    // ── 대시보드 전체 배율(줌) 조정 ──
    // 콘솔/코드에서 window.setDashboardZoom(0.95) 처럼 호출하면 즉시 반영되고
    // localStorage에 저장돼 다음 로드 때도 유지된다. window.adjustDashboardZoom(3)은
    // 현재 값에 +3%p 하는 식으로 상대 조정할 때 쓰면 편하다.
    const DEFAULT_DASHBOARD_ZOOM = 0.95;
    function getDashboardZoom() {
        const saved = parseFloat(localStorage.getItem('neubie_dashboard_zoom'));
        return isNaN(saved) ? DEFAULT_DASHBOARD_ZOOM : saved;
    }
    window.setDashboardZoom = function(scale) {
        localStorage.setItem('neubie_dashboard_zoom', scale);
        dashboard.style.zoom = scale;
        console.log(`✅ 대시보드 배율 ${Math.round(scale * 100)}%로 설정됨`);
    };
    window.adjustDashboardZoom = function(deltaPercent) {
        const next = Math.round((getDashboardZoom() * 100 + deltaPercent)) / 100;
        window.setDashboardZoom(next);
    };
    dashboard.style.zoom = getDashboardZoom();


    (function ensureNoOverflowForUser() {
        const userName = localStorage.getItem('neubie_user_name');
        const styleId = 'neubie-dash-overflow-fix';
        if (document.getElementById(styleId)) return;
        const st = document.createElement('style');
        st.id = styleId;
        st.textContent = `
            #neubie-dashboard, #neubie-dashboard * {
                max-width: 100% !important;
                box-sizing: border-box !important;
            }
            #neubie-dashboard select,
            #neubie-dashboard input,
            #neubie-dashboard button {
                min-width: 0 !important;
            }

            #neubie-dashboard, #neubie-dashboard *,
            #neubie-battery-popup, #neubie-battery-popup *,
            #neubie-secret-overlay, #neubie-secret-overlay *,
            #neubie-schedule-overlay, #neubie-schedule-overlay *,
            #neubie-shared-popup, #neubie-shared-popup * {
                font-family: 'Paperlogy', 'Pretendard', 'Noto Sans KR', sans-serif !important;
            }

            #nso-seat-grid, #nso-seat-grid * {
                font-family: 'Pretendard', 'Noto Sans KR', sans-serif !important;
            }
        `;
        document.head.appendChild(st);
    })();
	
    function makeDraggable(handleEl, targetEl) {
        let isDragging = false, startX, startY, startLeft, startTop;

        handleEl.style.cursor = 'grab';

        handleEl.addEventListener('mousedown', (e) => {
            const tag = e.target.tagName;
            if (tag === 'INPUT' || tag === 'BUTTON' || tag === 'SELECT' || tag === 'TEXTAREA' || tag === 'A') return;

            isDragging = true;
            targetEl.dataset.dragging = 'true';

            const rect = targetEl.getBoundingClientRect();
            targetEl.style.transform = 'none';
            targetEl.style.left = rect.left + 'px';
            targetEl.style.top = rect.top + 'px';
            targetEl.style.right = 'auto';
            targetEl.style.bottom = 'auto';

            startX = e.clientX;
            startY = e.clientY;
            startLeft = parseFloat(targetEl.style.left);
            startTop = parseFloat(targetEl.style.top);

            handleEl.style.cursor = 'grabbing';
            e.preventDefault();
        });

        document.addEventListener('mousemove', (e) => {
            if (!isDragging) return;
            let newLeft = startLeft + (e.clientX - startX);
            let newTop  = startTop  + (e.clientY - startY);

            newLeft = Math.max(0, Math.min(newLeft, window.innerWidth  - targetEl.offsetWidth));
            newTop  = Math.max(0, Math.min(newTop,  window.innerHeight - targetEl.offsetHeight));
            targetEl.style.left = newLeft + 'px';
            targetEl.style.top  = newTop  + 'px';
        });

        document.addEventListener('mouseup', () => {
            if (!isDragging) return;
            isDragging = false;
            targetEl.dataset.dragging = 'false';
            handleEl.style.cursor = 'grab';
        });
    }

    const injectUI = () => { 
        if (document.body) {
            document.body.append(dashboard);
        } 
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', injectUI);
    else injectUI();

    /* ============================================================
        SECTION 4. 배터리 및 업무 연동 로직
       ============================================================ */
    // 성남 배터리 현황은 대시보드(Alt+Q) 안의 카드다. 카드를 '만들고 그리는' 것은 캐시된 값만 쓰며
    // 어떤 조회(iframe)도 시작하지 않는다 — 조회는 오직 카드의 [조회] 버튼을 눌렀을 때만 시작된다.
    const battRoot = () => document.getElementById('neubie-battery-card');

    function buildBatteryCard(T) {
        const card = document.createElement('div');
        card.id = 'neubie-battery-card';
        card.style.cssText = `box-sizing:border-box; min-width:0; min-height:0; padding:12px; display:flex; flex-direction:column; gap:8px; border:1px solid transparent; border-radius:18px; background:${rainbowBg(T.card)}; box-shadow:${T.cardShadow}; color:${T.text}; position:relative; overflow:hidden;`;

        const header = document.createElement('div');
        header.style.cssText = 'display:flex; align-items:center; justify-content:space-between; gap:8px; height:24px; flex:none;';
        const titleEl = document.createElement('div');
        titleEl.style.cssText = `display:flex; align-items:center; gap:7px; font-size:16px; font-weight:800; white-space:nowrap; color:${T.text};`;
        titleEl.innerHTML = `${nbIcon('battery', 18, '#16a34a')}<span>성남 배터리 현황</span>`;

        const actions = document.createElement('div');
        actions.style.cssText = 'display:flex; align-items:center; gap:6px; min-width:0;';
        const metaEl = document.createElement('span');
        metaEl.id = 'neubie-battery-meta';
        metaEl.style.cssText = `font-size:12px; color:${T.isDark ? '#b4b8c0' : '#7a6f57'}; white-space:nowrap; flex-shrink:0;`;
        const refreshBtn = document.createElement('button');
        refreshBtn.id = 'neubie-battery-refresh';
        refreshBtn.style.cssText = 'border:none; border-radius:6px; height:24px; min-width:82px; padding:0 10px; font-size:12px; font-weight:800; flex-shrink:0; white-space:nowrap; transition:0.2s;';
        refreshBtn.onclick = () => runBatteryFetch();
        const copyBtn = document.createElement('button');
        copyBtn.textContent = '복사';
        copyBtn.style.cssText = `background:${EMERALD}; color:#fff; border:none; height:24px; padding:0 12px; flex-shrink:0; border-radius:6px; cursor:pointer; font-weight:800; font-size:12px; transition:0.2s;`;
        copyBtn.onclick = (e) => copyToClipboard(e.currentTarget);
        actions.append(metaEl, refreshBtn, copyBtn);
        header.append(titleEl, actions);
        card.appendChild(header);

        const list = document.createElement('div');
        list.id = 'neubie-battery-list';
        // 2×2 원형 게이지 — 링(잔량 %) + 이름 + 상태 칩. 색/값은 renderBatteryRows 가 채운다.
        list.style.cssText = 'flex:1; min-height:0; display:grid; grid-template-columns:repeat(2, minmax(0,1fr)); grid-template-rows:repeat(2, minmax(0,1fr)); gap:8px;';
        const ringTrack = T.isDark ? 'rgba(255,255,255,0.12)' : '#f0dccb';
        config.batteryIds.forEach((c, i) => {
            const item = document.createElement('div');
            item.dataset.batteryId = c.id;
            item.dataset.idx = String(i);
            item.style.cssText = `min-height:0; min-width:0; box-sizing:border-box; display:flex; align-items:center; gap:12px; padding:0 12px; border-radius:12px; background:${T.field}; border:1px solid ${T.hair};`;
            item.innerHTML = `
                <div class="bat-ring" style="flex:none; width:60px; height:60px; border-radius:50%; display:flex; align-items:center; justify-content:center; background:conic-gradient(#666 0%, ${ringTrack} 0);">
                    <div class="bat-pct" style="width:46px; height:46px; border-radius:50%; background:${T.field}; display:flex; align-items:center; justify-content:center; font-size:13px; font-weight:900; color:${T.muted}; white-space:nowrap;">-</div>
                </div>
                <div style="min-width:0; display:flex; flex-direction:column; align-items:flex-start; gap:4px;">
                    <span class="bat-name" style="max-width:100%; font-size:14px; font-weight:800; color:${T.text}; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${c.name}</span>
                    <span class="bat-val" style="padding:2px 8px; border-radius:999px; font-size:11.5px; font-weight:700; white-space:nowrap; background:${T.isDark ? 'rgba(255,255,255,0.08)' : '#ece6dc'}; color:${T.muted};">조회 전</span>
                </div>`;
            list.appendChild(item);
        });
        card.appendChild(list);
        // 쿨다운이 끝난(=2분 넘게 지난/기록 없는) 상태에서는 카드 전체를 흐리게 덮고 가운데 [조회] 버튼만 보여준다
        const cover = document.createElement('div');
        cover.id = 'neubie-battery-cover';
        cover.style.cssText = `position:absolute; inset:0; z-index:3; display:none; align-items:center; justify-content:center; border-radius:12px; background:${T.isDark ? 'rgba(30,30,34,0.55)' : 'rgba(255,255,255,0.5)'}; backdrop-filter:blur(7px); -webkit-backdrop-filter:blur(7px);`;
        const coverBtn = document.createElement('button');
        coverBtn.type = 'button';
        coverBtn.textContent = '성남 배터리 조회';
        coverBtn.style.cssText = `height:43px; min-width:150px; padding:0 22px; font-size:15px; white-space:nowrap; font-weight:800; cursor:pointer; color:${T.text}; border:2px solid transparent; border-radius:12px; background:${rainbowBg(T.card)}; box-shadow:0 2px 12px rgba(194,91,181,0.35);`;
        coverBtn.onclick = () => runBatteryFetch();
        cover.appendChild(coverBtn);
        card.appendChild(cover);
        return card;
    }

    // ══════════════════════════════════════════════════════════
    //  성남 배터리 현황 — 화면(DOM) 읽기 방식 (코드에서 API를 호출하지 않음)
    //  · 4개 기체 페이지(/ko/monitoring/N)를 같은 origin 숨김 iframe으로 1초 간격 순차 오픈
    //  · 사이드바 텍스트(기체명 / 로봇 전원 / 임무 진행)가 확정되면 그 iframe은 즉시 제거
    //  · 조회는 카드의 [조회] 버튼을 눌렀을 때만 시작된다. Alt+Q 를 열거나 새로고침해도 자동 조회는 절대 없다.
    //  · 한 번 조회하면 BATT_COOLDOWN_MS(2분) 동안 재조회 불가([재조회 ##:##]). 다음 조회 가능 시각을 localStorage에
    //    저장하므로 새로고침·다른 탭에서도 카운트가 이어지고, 그동안은 마지막으로 읽은 값을 그대로 보여준다.
    //  · 실패/타임아웃된 기체는 그 자리에서 재시도하지 않고 '확인 불가'로 두며, 다음 조회 때 다시 시도한다.
    //  · 사이트에 기체 카드 자체가 없는 경우(우측에 '검색 결과가 없어요.')는 타임아웃을 기다리지 않고 짧은 확인 후 바로 '확인 불가'로 판정한다.
    // ══════════════════════════════════════════════════════════
    const BATT_COOLDOWN_MS = 2 * 60 * 1000;     // 재조회 간격
    const BATT_STAGGER_MS = 1000;               // iframe 순차 오픈 간격
    const BATT_READ_TIMEOUT_MS = 20000;         // 기체 1대 최대 대기
    const BATT_POLL_MS = 500;                   // iframe DOM 확인 주기
    // ── 저사양 PC 배려 (경량화) ──
    //  · BATT_MAX_PARALLEL: 동시에 열어 두는 iframe 최대 수 (4대를 한꺼번에 열지 않고 N개씩 순서대로 — 값이 작을수록 가볍고 조금 느림)
    //  · 숨김 iframe 안에서 지도 스크립트·이미지·분석 스크립트를 받지 않게 한다 (기체 상태는 화면 텍스트로 읽으므로 필요 없음).
    //    NCC 요청(API/웹소켓)은 건드리지 않는다. 끄기(비교용): localStorage.setItem('neubie_batt_lite','0')
    const BATT_MAX_PARALLEL = 2;
    const BATT_LITE_KEY = 'neubie_batt_lite';
    // 페이지가 막 뜬 직후에는 기체명만 먼저 나오고 원격 데이터(웹소켓)가 아직 안 와서 'OFF'(꺼짐, 임무 '-')처럼 보이는
    // 구간이 있다. 그래서 '순찰/충전'처럼 데이터가 와야만 나오는 값은 즉시 확정하고,
    // 'OFF/대기'처럼 로딩 중 기본값과 구별이 안 되는 값은 같은 값이 일정 시간 유지돼야 확정한다.
    const BATT_OFF_CONFIRM_MS = 3000;
    const BATT_IDLE_CONFIRM_MS = 3000;
    // 기체 카드가 아예 없는 사이트(사이드바에 '검색 결과가 없어요.' 표시)는 타임아웃(20초)까지 기다리지 않고,
    // 그 상태가 이 시간 동안 끊김 없이 유지되면 '확인 불가'로 바로 확정한다. (로딩 중 깜빡임 오탐 방지용 확인 시간)
    const BATT_NOCARD_CONFIRM_MS = 4000;
    const BATT_CACHE_KEY = 'neubie_batt_cache';
    const BATT_NEXT_KEY = 'neubie_batt_next_at';
    const BATT_STATUS_STYLE = {
        '순찰 중':  { border: '#3b82f6' },
        '충전 중':  { border: '#22c55e' },
        '대기 중':  { border: '#9ca3af' },
        'OFF':      { border: '#4b5563' },
        '확인 불가': { border: '#666' },
    };
    let _battRunning = false;
    let _battDone = 0;
    let _battTicker = null;
    const _battLoading = new Set();

    // '이 사이트에는 기체 카드가 없다'는 것을 적극적 증거로 판단한다. (카드가 아직 안 보이는 것만으로는 판정하지 않음 — 로딩 중일 수 있으므로)
    //  모두 만족해야 true:
    //   ① 기체 카드(li[data-qk="robot-card"])가 없고
    //   ② '로봇 전원' / '임무 진행' 라벨도 없으며
    //   ③ 사이드바에 빈 목록 안내 문구('검색 결과가 없어요')가 실제로 표시되어 있다.
    //  페이지 로드 실패/로그인 화면 등은 ③ 문구가 없으므로 true가 되지 않고, 기존처럼 타임아웃 경로로 간다.
    function hasNoRobotCard(doc) {
        try {
            if (!doc || !doc.body) return false;
            if (doc.querySelector('[data-qk="robot-card"]')) return false;
            let emptyMsg = false;
            const walker = doc.createTreeWalker(doc.body, 4 /* SHOW_TEXT */);
            let tn;
            while ((tn = walker.nextNode())) {
                const t = tn.nodeValue.trim();
                if (!t) continue;
                if (t === '로봇 전원' || t === '임무 진행') return false;
                if (t.replace(/\s+/g, ' ').includes('검색 결과가 없어요')) emptyMsg = true;
            }
            return emptyMsg;
        } catch (e) { return false; }
    }

    // 사이드바 텍스트로 기체 상태를 읽는다. 아직 값이 확정되지 않았으면 null.
    // 반환: { status, battery, definitive } — definitive=true면 즉시 확정, false면 연속 일치 확인 필요
    function parseBatterySidebar(doc, keyword) {
        if (!doc || !doc.body) return null;

        const labels = {};
        const walker = doc.createTreeWalker(doc.body, 4 /* SHOW_TEXT */);
        let tn;
        while ((tn = walker.nextNode())) {
            const t = tn.nodeValue.trim();
            if ((t === '로봇 전원' || t === '임무 진행') && !labels[t]) labels[t] = tn.parentElement;
            if (labels['로봇 전원'] && labels['임무 진행']) break;
        }
        if (!labels['로봇 전원']) return null;

        // 라벨 옆의 값 텍스트 (라벨만 감싼 래퍼면 한 단계 위로 올라가서 읽음)
        const readRow = (labelEl) => {
            let node = labelEl;
            for (let i = 0; i < 3; i++) {
                const row = node.parentElement;
                if (!row) return null;
                const val = row.textContent.replace(node.textContent.trim(), '').trim();
                if (val || row.children.length > 1) return { row, val };
                node = row;
            }
            return null;
        };

        const power = readRow(labels['로봇 전원']);
        if (!power) return null;

        // 사이드바 카드에 기대한 기체명이 있는지 확인 (탭/페이지가 엉뚱한 기체를 가리키는 경우 방지)
        let card = power.row, titled = false;
        for (let i = 0; i < 8 && card; i++, card = card.parentElement) {
            if (card.textContent.includes(keyword)) { titled = true; break; }
        }
        if (!titled) return null;

        const isOff = power.val.includes('꺼짐');
        const isOn = power.val.includes('켜짐');
        if (!isOff && !isOn) return null;   // '-' 등 아직 로딩 중

        if (isOff) return { status: 'OFF', battery: null, definitive: false };

        const m = power.val.match(/(\d{1,3})\s*%/);
        if (!m) return null;                // 켜짐인데 배터리 값이 아직 없음
        const battery = parseInt(m[1], 10);

        const charging = !!power.row.querySelector('svg, img') || /⚡|충전/.test(power.val);
        if (charging) return { status: '충전 중', battery, definitive: true };

        // 임무 진행에 순찰 / 대기장소 / 스테이션이 보이면 순찰 시나리오 안에서 움직이는 중이다
        // (대기장소·스테이션 = 순찰 중 복귀 이동). 모두 '순찰 중'으로 취급한다.
        const mission = labels['임무 진행'] ? readRow(labels['임무 진행']) : null;
        if (mission && /순찰|대기장소|스테이션/.test(mission.val)) return { status: '순찰 중', battery, definitive: true };
        return { status: '대기 중', battery, definitive: false };
    }

    // ── 숨김 iframe 경량화 ──
    // 새 페이지가 막 만들어진 직후(앱 스크립트가 실행되기 전)에 같은 origin 창을 찾아 지도/이미지 로딩 경로를 막는다.
    // 실패해도 (못 찾거나 예외) 아무 영향 없이 예전처럼 동작한다.
    function isBattLiteOn() { try { return localStorage.getItem(BATT_LITE_KEY) !== '0'; } catch (e) { return true; } }
    function patchProbeWindow(w) {
        if (w.__nbLite) return;
        w.__nbLite = 1;
        const bump = () => { window.__nbBattLiteBlocked = (window.__nbBattLiteBlocked | 0) + 1; };   // 숫자(원시값)만 남긴다 — iframe 객체를 붙잡지 않게
        const HEAVY = /(maps\.googleapis\.com|maps\.gstatic\.com|google\.com\/maps|googletagmanager|google-analytics|clarity\.ms|hotjar|sentry)/i;
        try {   // 이미지: src/srcset 설정 무시 (<img>, new Image)
            const d = Object.getOwnPropertyDescriptor(w.HTMLImageElement.prototype, 'src');
            Object.defineProperty(w.HTMLImageElement.prototype, 'src', {
                configurable: true, enumerable: true,
                get() { return d.get.call(this); },
                set() { bump(); }
            });
            const d2 = Object.getOwnPropertyDescriptor(w.HTMLImageElement.prototype, 'srcset');
            if (d2) Object.defineProperty(w.HTMLImageElement.prototype, 'srcset', {
                configurable: true, enumerable: true, get() { return d2.get.call(this); }, set() {}
            });
            const sa = w.Element.prototype.setAttribute;
            w.Element.prototype.setAttribute = function (n, v) {
                const t = this.tagName;
                if ((t === 'IMG' || t === 'SOURCE' || t === 'VIDEO' || t === 'AUDIO') && /^(src|srcset)$/i.test(n)) { bump(); return; }
                return sa.apply(this, arguments);
            };
        } catch (e) {}
        try {   // 지도·분석 스크립트와 외부 폰트 스타일은 문서에 붙이지 않는다
            ['appendChild', 'insertBefore'].forEach(k => {
                const o = w.Node.prototype[k];
                w.Node.prototype[k] = function (n) {
                    try {
                        if (n && n.tagName === 'SCRIPT' && HEAVY.test(String(n.src || ''))) { bump(); return n; }
                        if (n && n.tagName === 'LINK' && /font|googleapis|gstatic/i.test(String(n.href || ''))) { bump(); return n; }
                    } catch (e) {}
                    return o.apply(this, arguments);
                };
            });
        } catch (e) {}
        try {   // CSS 배경 이미지
            const st = w.document.createElement('style');
            st.textContent = '*,*::before,*::after{background-image:none!important}';
            (w.document.head || w.document.documentElement).appendChild(st);
        } catch (e) {}
    }
    function installProbeLite(f) {
        if (!isBattLiteOn()) return;
        const t0 = Date.now();
        const tick = () => {
            try {
                const w = f.contentWindow;
                if (!w || !f.isConnected || w.__nbLite) return;
                const href = w.location.href;
                if (href && href !== 'about:blank' && w.document && w.document.documentElement) { patchProbeWindow(w); return; }
            } catch (e) { return; }
            if (Date.now() - t0 < 4000) setTimeout(tick, 0);
        };
        tick();
    }
    // 읽기가 끝난 iframe: 진행 중인 로딩을 멈추고 비운 뒤 제거 (저사양 PC에서 메모리/CPU를 빨리 돌려준다)
    function killProbeFrame(f) {
        try { f.contentWindow && f.contentWindow.stop && f.contentWindow.stop(); } catch (e) {}
        try { f.src = 'about:blank'; } catch (e) {}
        try { f.remove(); } catch (e) {}
    }

    // 숨김 iframe으로 기체 1대를 읽고, 값이 확정되면(또는 타임아웃) iframe을 제거한다. 재시도 없음.
    function readBatteryViaIframe(c) {
        return new Promise(resolve => {
            const f = document.createElement('iframe');
            f.setAttribute('data-nb-batt-probe', c.id);
            f.setAttribute('aria-hidden', 'true');
            f.tabIndex = -1;
            // display:none 이면 렌더가 지연될 수 있어, 정상 크기로 두고 투명 처리만 한다
            f.style.cssText = 'position:fixed; left:0; top:0; width:1440px; height:900px; border:0; opacity:0; pointer-events:none; z-index:-1;';
            f.src = `${location.origin}/ko/monitoring/${c.monitoringId}`;

            let done = false, lastKey = '', stableSince = 0, noCardSince = 0;
            let poll = null, killer = null;
            const finish = (r) => {
                if (done) return;
                done = true;
                clearInterval(poll);
                clearTimeout(killer);
                killProbeFrame(f);
                resolve(r);
            };
            killer = setTimeout(() => finish({ ok: false }), BATT_READ_TIMEOUT_MS);
            poll = setInterval(() => {
                let doc;
                try { doc = f.contentDocument; } catch (e) { finish({ ok: false }); return; }   // 교차 출처/차단
                if (!doc || !doc.body) return;
                const r = parseBatterySidebar(doc, c.keyword);
                if (!r) {
                    lastKey = ''; stableSince = 0;
                    // 기체 카드가 없는 사이트: 상태가 BATT_NOCARD_CONFIRM_MS 동안 계속 유지되면 즉시 '확인 불가' 확정
                    if (hasNoRobotCard(doc)) {
                        if (!noCardSince) noCardSince = Date.now();
                        else if (Date.now() - noCardSince >= BATT_NOCARD_CONFIRM_MS) finish({ ok: false, noCard: true });
                    } else noCardSince = 0;
                    return;
                }
                noCardSince = 0;
                const key = `${r.status}|${r.battery}`;
                if (key !== lastKey) { lastKey = key; stableSince = Date.now(); }
                const need = r.status === 'OFF' ? BATT_OFF_CONFIRM_MS : BATT_IDLE_CONFIRM_MS;
                if (r.definitive || Date.now() - stableSince >= need) finish({ ok: true, status: r.status, battery: r.battery });
            }, BATT_POLL_MS);

            document.body.appendChild(f);
            installProbeLite(f);   // 지도·이미지 로딩 차단 (페이지가 막 만들어지는 순간에 적용)
        });
    }

    function loadBatteryCache() {
        try {
            const o = JSON.parse(localStorage.getItem(BATT_CACHE_KEY));
            return (o && o.rows) ? o : { rows: {} };
        } catch (e) { return { rows: {} }; }
    }
    function saveBatteryRow(id, row) {
        const cache = loadBatteryCache();
        cache.rows[id] = row;
        try { localStorage.setItem(BATT_CACHE_KEY, JSON.stringify(cache)); } catch (e) {}
    }
    // 다음 조회까지 남은 ms (시계가 어긋나 있어도 최대 쿨다운 길이로 제한)
    function getBatteryCooldownMs() {
        const next = parseInt(localStorage.getItem(BATT_NEXT_KEY), 10) || 0;
        return Math.min(BATT_COOLDOWN_MS, Math.max(0, next - Date.now()));
    }
    function latestBatteryReadAt(cache) {
        return Object.values((cache || loadBatteryCache()).rows).reduce((mx, r) => Math.max(mx, (r && r.at) || 0), 0);
    }

    // ── 원형 게이지 '주르르륵' 채움 (JS 구동) ──
    //  · CSS @property / '동작 줄이기' 설정과 무관하게 항상 동작. 링 4개의 conic-gradient 만 프레임마다 다시 그림(가벼움)
    //  · 처음 그릴 때(대시보드 열 때) 0 → 현재값, 링마다 90ms 간격으로 차례로 / 조회 후 값이 바뀌면 이전값 → 새 값
    //  · 값이 그대로면 아무것도 안 함. 0%(조회 전·조회 중)로 가는 건 애니메이션 없이 바로 비움
    //  · 아래 RING_FILL_MS 한 줄로 시간 조절 (2000 = 2초)
    const RING_FILL_MS = 2000;
    //  · 다시 그릴 때(테마 전환 / Alt+Q 재오픈) 애니메이션은 마지막 재생 후 30초가 지나야 다시 보여준다.
    //    쿨다운 중에는 같은 값을 애니메이션 없이 바로 채워서 그린다. 조회 후 값이 실제로 바뀌는 애니메이션은 그대로 재생.
    const RING_REPLAY_COOLDOWN_MS = 30000;
    let _ringPlayStamp = 0;   // 마지막으로 링 애니메이션이 시작된 시각
    const ringEase = t => -(Math.cos(Math.PI * t) - 1) / 2;   // easeInOutSine: 부드럽게 출발해 일정하게 흐르다 천천히 멈춤
    function animateRing(ringEl, color, track, toPct, idx) {
        const draw = v => { ringEl.style.background = `conic-gradient(${ringEl._color} ${v.toFixed(1)}%, ${ringEl._track} 0)`; };
        ringEl._color = color; ringEl._track = track;
        if (ringEl._cur == null) ringEl._cur = 0;
        if (ringEl._to === toPct) { if (!ringEl._raf) draw(ringEl._cur); return; }   // 목표 그대로: 색만 갱신
        if (ringEl._raf) { cancelAnimationFrame(ringEl._raf); ringEl._raf = 0; }
        const first = ringEl._to == null;
        ringEl._to = toPct;
        if (toPct <= 0) { ringEl._cur = 0; draw(0); return; }
        const now0 = Date.now(), since = now0 - _ringPlayStamp;
        // 같은 그리기 묶음(링 4개, 500ms 이내)은 함께 재생하고, 그 뒤 30초 안의 새 링은 애니메이션 없이 바로 채움
        if (first && since > 500 && since < RING_REPLAY_COOLDOWN_MS) { ringEl._cur = toPct; draw(toPct); return; }
        if (!first || since >= RING_REPLAY_COOLDOWN_MS) _ringPlayStamp = now0;
        const from = ringEl._cur, delay = first ? idx * 90 : 0;
        let t0 = null;
        const step = (now) => {
            if (!ringEl.isConnected) { ringEl._raf = 0; return; }
            if (t0 === null) t0 = now + delay;
            const t = Math.min(1, Math.max(0, (now - t0) / RING_FILL_MS));
            ringEl._cur = from + (toPct - from) * ringEase(t);
            draw(ringEl._cur);
            if (t < 1) ringEl._raf = requestAnimationFrame(step);
            else { ringEl._raf = 0; ringEl._cur = toPct; }
        };
        ringEl._raf = requestAnimationFrame(step);
    }

    // 캐시(마지막으로 읽은 값)를 화면에 그리고 복사용 데이터(state.lastBatteryData)를 갱신한다. 서버 요청 없음.
    function renderBatteryRows() {
        const cache = loadBatteryCache();
        const T = getNbTheme();

        state.lastBatteryData = config.batteryIds.map(c => {
            const r = cache.rows[c.id];
            return {
                shortName: c.shortName,
                battery: (r && r.battery != null) ? `${r.battery}%` : '- %',
                statusText: r ? r.status : '확인 불가',
            };
        });

        const ringTrack = T.isDark ? 'rgba(255,255,255,0.12)' : '#f0dccb';
        const chipNeutral = { bg: T.isDark ? 'rgba(255,255,255,0.08)' : '#ece6dc', fg: T.muted };
        config.batteryIds.forEach(c => {
            const root = battRoot();
            const item = root && root.querySelector(`[data-battery-id="${c.id}"]`);
            if (!item) return;   // 대시보드가 닫혀 있으면 그릴 곳이 없음 (복사용 데이터만 갱신됨)
            const nameEl = item.querySelector('.bat-name');
            const valEl = item.querySelector('.bat-val');
            const ringEl = item.querySelector('.bat-ring');
            const pctEl = item.querySelector('.bat-pct');
            const r = cache.rows[c.id];
            const paint = (pctText, pctColor, ringColor, pct, valText, chip) => {
                nameEl.textContent = c.name;
                pctEl.textContent = pctText; pctEl.style.color = pctColor;
                animateRing(ringEl, ringColor, ringTrack, pct, Number(item.dataset.idx) || 0);
                valEl.textContent = valText; valEl.style.background = chip.bg; valEl.style.color = chip.fg;
            };

            if (_battLoading.has(c.id)) { paint('…', T.muted, '#666', 0, '조회 중…', chipNeutral); return; }
            if (!r) { paint('-', T.muted, '#666', 0, '조회 전', chipNeutral); return; }
            const hasBat = r.battery != null;
            const pct = hasBat ? Math.max(0, Math.min(100, Number(r.battery) || 0)) : 0;
            // 색은 배터리 잔량이 아니라 상태로만 정한다: 순찰 중=파랑, 충전 중=녹색, 대기 중=회색, OFF=검정 계열
            //  → 링 색은 상태색, 칩/숫자 글씨는 배경 대비를 맞춘 짙은(다크모드는 밝은) 같은 계열 색
            const ringColor = {
                '순찰 중': T.isDark ? '#60a5fa' : '#2563eb',
                '충전 중': '#22c55e',
                '대기 중': T.isDark ? '#b0b5bd' : '#6b7280',
                'OFF':     T.isDark ? '#6b7280' : '#1f2937',
            }[r.status] || '#888';
            const chip = ({
                '순찰 중': T.isDark ? { bg: 'rgba(96,165,250,0.18)',  fg: '#93c5fd' } : { bg: '#e0e8ff', fg: '#1c3a9e' },
                '충전 중': T.isDark ? { bg: 'rgba(34,197,94,0.18)',   fg: '#86efac' } : { bg: '#d6f3e3', fg: '#0a5d36' },
                '대기 중': T.isDark ? { bg: 'rgba(176,181,189,0.16)', fg: '#d1d5db' } : { bg: '#e5e7eb', fg: '#374151' },
                'OFF':     T.isDark ? { bg: 'rgba(107,114,128,0.25)', fg: '#d1d5db' } : { bg: '#d4d4d8', fg: '#1f2937' },
            })[r.status] || chipNeutral;
            paint(hasBat ? `${r.battery}%` : '-', chip.fg, ringColor, pct, r.status, chip);
        });

        updateBatteryToolbar(cache, T);
    }

    // 기준 시각 / 조회 진행 상황 / 재조회 버튼(카운트다운)
    function updateBatteryToolbar(cache, T) {
        const root = battRoot();
        const metaEl = root && root.querySelector('#neubie-battery-meta');
        const btn = root && root.querySelector('#neubie-battery-refresh');
        if (!metaEl || !btn) return;
        cache = cache || loadBatteryCache();
        T = T || getNbTheme();

        const latest = latestBatteryReadAt(cache);
        if (_battRunning) metaEl.textContent = `조회 중… (${_battDone}/${config.batteryIds.length})`;
        else if (latest) { const d = new Date(latest); metaEl.textContent = `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')} 기준`; }
        else metaEl.textContent = '조회 기록 없음';

        const cd = getBatteryCooldownMs();
        const canRun = !_battRunning && cd === 0;
        const coverEl = root.querySelector('#neubie-battery-cover');
        if (coverEl) coverEl.style.display = canRun ? 'flex' : 'none';
        if (_battRunning) btn.textContent = '조회 중…';
        else if (cd > 0) {
            const s = Math.ceil(cd / 1000);
            btn.textContent = `재조회 ${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
        } else btn.textContent = latest ? '재조회' : '조회';   // 조회 기록이 없으면 '조회', 한 번이라도 읽었으면 '재조회'

        btn.disabled = !canRun;
        btn.style.background = canRun ? EMERALD : (T.isDark ? '#3a3a3a' : '#cbbd98');
        btn.style.color = canRun ? '#fff' : (T.isDark ? '#8b8b8b' : '#7a6f57');
        btn.style.cursor = canRun ? 'pointer' : 'not-allowed';
    }

    // 대시보드가 열려있는 동안만 1초마다 카운트다운 갱신 (닫히면 스스로 멈춤). 표시만 갱신할 뿐 조회는 하지 않는다.
    function startBatteryTicker() {
        if (_battTicker) return;
        _battTicker = setInterval(() => {
            if (dashboard.style.display !== 'block' || !battRoot()) {
                clearInterval(_battTicker);
                _battTicker = null;
                return;
            }
            updateBatteryToolbar();
        }, 1000);
    }

    async function runBatteryFetch() {
        if (_battRunning || getBatteryCooldownMs() > 0) return;
        _battRunning = true;
        _battDone = 0;
        // 실행 시작 즉시 잠금 — 조회 도중 새로고침/다른 탭에서도 재조회가 열리지 않게 한다
        localStorage.setItem(BATT_NEXT_KEY, String(Date.now() + BATT_COOLDOWN_MS));
        config.batteryIds.forEach(c => _battLoading.add(c.id));
        renderBatteryRows();

        try {
            let _slots = BATT_MAX_PARALLEL; const _waiters = [];
            const acquire = () => new Promise(res => { if (_slots > 0) { _slots--; res(); } else _waiters.push(res); });
            const release = () => { const n = _waiters.shift(); if (n) n(); else _slots++; };
            await Promise.all(config.batteryIds.map(async (c, i) => {
                await new Promise(r => setTimeout(r, i * BATT_STAGGER_MS));
                let res = null;
                await acquire();   // 동시에 열려 있는 iframe 수 제한
                try { res = await readBatteryViaIframe(c); } catch (e) { res = null; } finally { release(); }
                saveBatteryRow(c.id, (res && res.ok)
                    ? { status: res.status, battery: res.battery, at: Date.now() }
                    : { status: '확인 불가', battery: null, at: Date.now() });
                _battLoading.delete(c.id);
                _battDone++;
                renderBatteryRows();
            }));
        } finally {
            _battRunning = false;
            _battLoading.clear();
            // 마지막 iframe이 제거된 시점부터 2분
            localStorage.setItem(BATT_NEXT_KEY, String(Date.now() + BATT_COOLDOWN_MS));
            renderBatteryRows();
        }
    }

    // 다른 탭이 조회한 결과/쿨다운도 열려있는 대시보드에 반영
    window.addEventListener('storage', (e) => {
        if ((e.key === BATT_CACHE_KEY || e.key === BATT_NEXT_KEY) && dashboard.style.display === 'block') renderBatteryRows();
    });

    function copyToClipboard(btn) {
        const now = new Date();
        let hour = now.getHours();
        if (now.getMinutes() >= 50) hour = (hour + 1) % 24;
        let copyText = `[${String(hour).padStart(2,'0')}시 성남 기체 배터리 현황]\n`;
        state.lastBatteryData.forEach(item => {
            copyText += `• ${item.shortName}: ${item.battery} (${item.statusText})\n`;
        });
        navigator.clipboard.writeText(copyText).then(() => {
            const originalText = btn.textContent;
            const originalBg   = btn.style.background;
            const originalColor = btn.style.color;
            btn.textContent    = '복사됨';
            btn.style.background = HOVER_ACCENT;
            btn.style.color = '#fff';
            setTimeout(() => {
                btn.textContent    = originalText;
                btn.style.background = originalBg;
                btn.style.color = originalColor;
            }, 1500);
        }).catch(() => {
            alert('복사 실패 — 클립보드 권한을 확인해주세요.');
        });
    }

    /* ============================================================
        SECTION 4-1. [서버 동기화] GitHub JSON 기반 업무 로드
       ============================================================ */
    // ── 전체 근무자 명단 (오늘 휴무자 포함) ──
    // seat_map.json은 좌석배치용 2차원 배열이라, 한 칸에 "안대관/이준"처럼 여러 명이
    // '/'로 같이 적혀있는 경우가 있어 개별 이름으로 쪼개서 평탄화한다.
    // 세션 중엔 한 번만 받아오면 되므로 메모리에 캐싱(부담 없는 가벼운 조회).
    let cachedStaffRoster = null;
    async function getStaffRoster() {
        if (cachedStaffRoster) return cachedStaffRoster;
        try {
            const res = await fetch(
                'https://raw.githubusercontent.com/ubase00070/monitoring_data_vault/main/monthly_schedule/seat_map.json',
                { cache: 'no-store' }
            );
            const seatMap = await res.json();
            const names = new Set();
            (seatMap || []).forEach(row => {
                (row || []).forEach(cell => {
                    String(cell).split('/').forEach(n => {
                        const trimmed = n.trim();
                        if (trimmed) names.add(trimmed);
                    });
                });
            });
            cachedStaffRoster = names;
            return names;
        } catch (e) {
            console.warn('[이름 검증] 근무자 명단 로드 실패:', e);
            return null; // 조회 실패 시엔 검증을 건너뛰어 정상 이름까지 막지 않도록 함
        }
    }

    /* TASK-SYNC-START */
    // ── 서버 동기화 주기 ──
    // syncTasksFromServer 는 맨 아래의 매분 타이머가 호출한다. 이 호출은 '알림 발동 / 09·18시 버튼 상태 / 남은 시간 표기'처럼
    // 시간이 흐르면서 달라지는 것들을 분 단위로 다시 계산하는 역할도 겸하므로 매분 호출은 그대로 유지한다.
    // 다만 '서버에서 새로 받아오는 네트워크 요청'은 시간대별로 간격을 둔다 (그 사이의 매분 호출은 받아 둔 데이터로 화면/알림만 다시 계산):
    //   09:00~09:20        : 2분마다
    //   09:20~11:00        : 5분마다
    //   18:00~다음날 09:00 : 1시간마다
    //   11:00~18:00        : 20분마다
    // 이름 변경·대시보드 열기처럼 사용자가 직접 일으킨 동기화(force)는 언제나 새로 받아온다.
    const TASK_SYNC_TOLERANCE_MS = 5000;            // 분 타이머의 미세한 오차로 한 주기(분)를 더 건너뛰지 않게 하는 여유
    const TASK_OPEN_REFETCH_MIN_MS = 10000;          // Alt+Q 로 열 때 서버를 다시 받는 최소 간격 (10초)
    let _lastTaskSyncAt = 0;                        // 마지막으로 서버 조회를 시작한 시각 (0 = 곧바로 다시 시도)
    function getTaskSyncIntervalMs() {
        const d = new Date(), m = d.getHours() * 60 + d.getMinutes();
        if (m >= 9 * 60 && m < 9 * 60 + 20) return 2 * 60 * 1000;          // 09:00~09:20
        if (m >= 9 * 60 + 20 && m < 11 * 60) return 5 * 60 * 1000;         // 09:20~11:00
        if (m >= 18 * 60 || m < 9 * 60) return 60 * 60 * 1000;             // 18:00~다음날 09:00
        return 20 * 60 * 1000;                                             // 11:00~18:00
    }

    // ── 시트 구조 변경 대응: 담당자 칸에 '서형민\n메인2: 미배정'처럼 부가 줄이 붙어 오는 경우 정리 ──
    // 첫 줄 = 메인 담당자(슬래시로 여러 명 가능), '메인2: 이름' 줄 = 보조 메인. '미배정/없음/-'은 비어 있는 것으로 본다.
    // 정리 결과: t.user = 메인 이름만 / t.main2 = 실제 배정된 메인2 이름 배열(없으면 빈 배열)
    // 이렇게 한 곳에서 정리해 두면 일치 비교, 로테이션 시간표, 전임자/후임자 표기가 모두 깨끗한 이름을 쓴다.
    const NB_UNASSIGNED_RE = /^(미배정|미정|없음|후보\s*없음|-|–|—)?$/;
    function nbCleanName(v) {
        return String(v == null ? '' : v).split(/\r?\n/)[0].trim();
    }
    function normalizeTaskRow(t) {
        if (!t || typeof t !== 'object') return t;
        const lines = String(t.user == null ? '' : t.user).split(/\r?\n/).map(l => l.trim()).filter(Boolean);
        const main2 = [];
        lines.slice(1).forEach(l => {
            const m = /^메인\s*\d*\s*[:：]\s*(.*)$/.exec(l);
            if (!m) return;
            m[1].split('/').map(n => n.trim()).forEach(n => { if (!NB_UNASSIGNED_RE.test(n)) main2.push(n); });
        });
        const out = Object.assign({}, t, { user: lines[0] || '', main2 });
        ['subUser', 'selfUser', 'prevUser', 'nextUser'].forEach(k => { if (k in out) out[k] = nbCleanName(out[k]); });
        return out;
    }

    // daily_tasks 의 monitoring 항목으로 24시간 로테이션 시간표(메인/서브)를 만든다.
    // (전임자/후임자 표기와 순찰 감지 폴백이 이 시간표를 쓴다)
    function buildMonitorSchedule(data) {
        const schedule = {}, subSchedule = {};
        data.forEach(t => {
            if (t && t.type === 'monitoring' && /^\d{2}:\d{2}$/.test(t.rawTime || '')) {
                schedule[t.rawTime] = t.user || '';
                subSchedule[t.rawTime] = t.subUser || '';
            }
        });
        return { schedule, subSchedule };
    }

    // ── 서브 모니터링 표시 규칙 ──
    // 서브 모니터링 임무는 기본적으로 일일 업무 목록에서 숨기되, 비중이 늘어난 시간대(SUB_MON_SHOW_HOURS: 10·15·16·22~04시)에 배정된 건만 표시한다.
    // 시작 시각은 rawTime(예: '10:00')을 우선 보고, 없으면 업무 텍스트의 첫 'HH:MM' 또는 'N시'에서 읽는다.
    const SUB_MON_SHOW_HOURS = [10, 15, 16, 22, 23, 0, 1, 2, 3, 4];
    function isHiddenSubMonitoring(t) {
        const content = String((t && t.content) || '');
        if (!/서브\s*모니터링/.test(content)) return false;   // 서브 모니터링이 아니면 숨길 대상 아님
        const src = String((t && t.rawTime) || '');
        let h = null;
        const m1 = /(\d{1,2}):\d{2}/.exec(src) || /(\d{1,2}):\d{2}/.exec(content);
        if (m1) h = parseInt(m1[1], 10);
        else { const m2 = /(\d{1,2})\s*시/.exec(content); if (m2) h = parseInt(m2[1], 10); }
        return !SUB_MON_SHOW_HOURS.includes(h);
    }

    // 받아 둔 데이터로 화면·알림을 처리한다 (네트워크 없음) — 서버에서 새로 받았을 때와, 받아 둔 데이터를 매분 다시 계산할 때 공용
    function applyTaskData(data) {
        if (!Array.isArray(data)) throw new Error('tasks 응답 형식 오류');   // 서버 오류 응답이 정상 데이터를 덮어쓰지 않게 함
        const myName = localStorage.getItem('neubie_user_name');
        data = data.map(normalizeTaskRow);   // 담당자 칸의 '\n메인2: …' 같은 부가 줄 제거 (원본 구조 변경 대응)
        state.monitorSchedule = buildMonitorSchedule(data);
        window.currentAllTasks = data; // 인계 체인(전임자/후임자) 조회용 — 필터링 전 전체 목록

        const myTasks = data.map(t => {
            // 메인2로 배정된 사람에게도 같은 업무가 보이도록, 이 경우엔 담당자를 나로 바꾼 사본을 사용
            const viaMain2 = !String(t.user || '').split('/').map(n => n.trim()).includes(myName) && (t.main2 || []).includes(myName);
            if (!viaMain2) return t;
            const copy = Object.assign({}, t, { user: myName });
            // 내가 메인이 아니라 '메인2'로 배정된 다중 모니터링이면 목록에 '다중 모니터링(메인2)'로 표기
            if (String(t.content || '').includes('다중 모니터링') && !String(t.content).includes('(메인2)')) {
                copy.isMain2 = true;
                copy.content = String(t.content).replace('다중 모니터링', '다중 모니터링(메인2)');
            }
            return copy;
        }).filter(t => {
            // 담당자란에 '홍길동/임꺽정'처럼 여러 명이 슬래시로 같이 적힌 경우, 그중 한 명이라도
            // 나와 일치하면 그 업무는 나한테도 표시되어야 함 (seat_map.json 파싱 때와 동일한 관례)
            const assignees = String(t.user || '').split('/').map(n => n.trim());
            if (!assignees.includes(myName)) return false;
            // '서브 모니터링 임무'는 SUB_MON_SHOW_HOURS 배정분만 표시하고 나머지는 숨긴다 (띄어쓰기 유무 모두 대응)
            if (isHiddenSubMonitoring(t)) return false;
            // next_0700_handover(내일 07시 다중모니터링 통합 인계 스냅샷)는
            // 00:00~07:10 사이에만 미리보기로 표시. 그 이후엔 같은 07:00 업무가
            // 정규 monitoring 항목으로 자연스럽게 이어지므로 중복 표시를 막는다.
            if (t.type === 'next_0700_handover') {
                return new Date().getHours() < 7;
            }
            return true;
        });
        // 서브 모니터링은 별도 업무 행이 아니라 monitoring 행의 subUser 칸에 들어 있다.
        // 내가 서브로 배정된 시각이 SUB_MON_SHOW_HOURS(10·15·16·22~04시)이면 '서브 모니터링' 업무를 만들어 목록에 넣는다.
        // (앞뒤 담당자 표기 없이 '시각 + 서브 모니터링'만 표시)
        data.forEach(t => {
            if (!t || t.type !== 'monitoring' || !/^\d{2}:\d{2}$/.test(t.rawTime || '')) return;
            const hour = parseInt(t.rawTime.slice(0, 2), 10);
            if (!SUB_MON_SHOW_HOURS.includes(hour)) return;
            const subs = String(t.subUser || '').split('/').map(n => n.trim());
            if (!myName || !subs.includes(myName)) return;
            myTasks.push({ user: myName, type: 'sub_monitoring', content: '서브 모니터링', rawTime: t.rawTime, main2: [] });
        });
        window.currentMyTasks = myTasks;
        checkAndTriggerNotifications(myTasks);

        renderTaskList(myTasks);
        if (typeof window.syncTiddiButtonState === 'function') window.syncTiddiButtonState();
        if (typeof window.syncGangnamButtonState === 'function') window.syncGangnamButtonState();
    }

    function syncTasksFromServer(force) {
        if (typeof window.nbDlvRefresh === 'function') window.nbDlvRefresh();   // 이름이 바뀌었을 수 있음 → 내 배달 버튼도 다시 계산 (변화 없으면 아무 일도 안 함)
        const myName = localStorage.getItem('neubie_user_name');
        if (!myName) {
            window.currentMyTasks = [];
            renderTaskList([]); // 이름이 비어있으면 즉시 '배정된 업무가 없습니다' 상태로 표시
            return;
        }

        // 이미 받아 둔 데이터가 있고 아직 새로 받을 때가 아니면 → 네트워크 없이 그 데이터로만 다시 계산
        const hasCache = Array.isArray(window.currentAllTasks);
        if (!force && hasCache && (Date.now() - _lastTaskSyncAt) < getTaskSyncIntervalMs() - TASK_SYNC_TOLERANCE_MS) {
            try { applyTaskData(window.currentAllTasks); } catch (e) { console.log('Local apply failed'); }
            return;
        }
        _lastTaskSyncAt = Date.now();

        // daily_tasks는 서버리스 프록시(api/tasks) 경유 — GitHub Contents API를
        // 인증된 채로 직접 조회해서 raw.githubusercontent.com의 CDN 캐시 지연(몇 분)을
        // 우회함.
        // ※ api/tasks 에는 ?t=Date.now() 나 cache:'no-store' 를 붙이지 않는다 — 서버가 시간대별로 CDN 캐시(08:30~10:00 3초 / 그 외 60초)를
        //   걸어 두었는데, URL 이 매번 달라지면 그 캐시가 무력화되어 모든 PC 의 요청이 함수 실행으로 이어진다.
        const dataUrl = 'https://multimonitoring.vercel.app/api/tasks';

        fetch(dataUrl).then(r => r.json()).then(data => {
            applyTaskData(data);
        }).catch(err => {
            _lastTaskSyncAt = 0;   // 실패하면 다음 분에 바로 다시 시도 (기존과 동일)
            console.log("Sync failed");
        });
    }
    /* TASK-SYNC-END */

    // 레이아웃 노출 여부와 상관없이 알림만 전담하는 함수
    function checkAndTriggerNotifications(tasks) {
        const interval = parseInt(localStorage.getItem('neubie_remind_int') || '0');
        if (interval === 0) return;

        // 매일 반복되는 동일한 이름의 업무가 많아서(예: '역삼요기요 15:30' 매일 반복),
        // '오늘 날짜'를 값에 같이 저장해두고 읽을 때마다 비교한다 — 날짜가 다르면(어제
        // 이전 값이 자정 정리 없이 그대로 남아있는 경우) 오늘 처음 보는 것으로 간주해 리셋.
        const todayStr = new Date().toDateString();

        tasks.forEach(t => {
            const timeKey = t.rawTime || t.time;
            const status = getTaskStatus(timeKey); 
            
            const isMultiMon = t.content && t.content.includes("다중 모니터링");
            const targetInterval = isMultiMon ? (interval + 10) : interval;

            // 예전엔 remainMin이 targetInterval과 '정확히' 같을 때만 발동했는데, 그 1분을
            // 체크가 못 잡고 지나가면(예: 탭이 백그라운드라 크롬이 타이머를 스로틀링해서
            // 그 순간 체크가 늦게 돎) 그날은 영영 알림이 안 가는 문제가 있었다.
            // '정확히 그 1분' 대신 '그 이하 ~ 2분 이내' 범위로 넉넉하게 잡아서,
            // 체크 한두 번을 놓쳐도 그다음 체크에서 여전히 잡히도록 한다.
            if (status.remainMin <= targetInterval && status.remainMin > targetInterval - 2) {
                const taskKey = `${t.content}_${timeKey}_${targetInterval}`;
                const storageKey = `neubie_notified_${taskKey}`;

                // 저장 형식: "YYYY년 M월 D일 요일:카운트". 날짜가 오늘이 아니면(=예전 값이
                // 정리 안 되고 남아있는 것) 무조건 0부터 다시 시작한다. 예전엔 setTimeout으로
                // 자정에 지우는 방식이었는데, 탭이 자정 전에 닫히면 그 정리가 영영 실행되지
                // 않아 예전 카운트가 계속 남아 다음날 알림을 영구적으로 막아버리는 문제가 있었다.
                const raw = localStorage.getItem(storageKey) || '';
                const sepIdx = raw.lastIndexOf(':');
                const storedDate = sepIdx >= 0 ? raw.slice(0, sepIdx) : '';
                const storedCount = sepIdx >= 0 ? raw.slice(sepIdx + 1) : '';
                const notifiedCount = (storedDate === todayStr) ? (parseInt(storedCount) || 0) : 0;

                if (notifiedCount < 2) {
                    const displayMin = isMultiMon ? status.remainMin - 10 : status.remainMin;
                    triggerReminder(t.content, displayMin);
                    localStorage.setItem(storageKey, `${todayStr}:${notifiedCount + 1}`);
                }
            }
        });
    }

    /* ============================================================
        SECTION 4-2 시간 계산 및 상태 판단
       ============================================================ */
    function getTaskStatus(rawTime, isMonitoring) {
        const times = String(rawTime).match(/\d{2}:\d{2}/g);
        if (!times) return { isExpired: false, remainMin: 999, score: 0 };
        
        const now = new Date();
        const startTimeStr = times[0];
        const endTimeStr = times[times.length - 1];

        const [sH, sM] = startTimeStr.split(':').map(Number);
        const [eH, eM] = endTimeStr.split(':').map(Number);
        
        // 07시 기준 상대 점수 계산 (자정 전후 시간 역전 방지)
        const getRelativeScore = (h, m) => {
            let relHour = h - 7;
            if (relHour < 0) relHour += 24;
            return relHour * 60 + m;
        };

        const currScore = getRelativeScore(now.getHours(), now.getMinutes());
        const startScore = getRelativeScore(sH, sM);
        const endScore = getRelativeScore(eH, eM);

        let remainMin = startScore - currScore;
        
        // 다중 모니터링은 10분 일찍 오도록 계산
        if (isMonitoring) {
            remainMin -= 10; 
        }

        return {
            isExpired: currScore > endScore,
            remainMin: remainMin,
            score: startScore
        };
    }

    function triggerReminder(content, remainMin) {
        // notifType 체크 제거 — 항상 Type1(점멸)만 실행
        if (!document.getElementById('neubie-alarm-style')) {
            const s = document.createElement('style');
            s.id = 'neubie-alarm-style';
            s.textContent = `
                @keyframes neubie-alarm-blink {
                    0%, 100% { border-color: #000; box-shadow: 0 10px 25px rgba(0,0,0,0.5); }
                    50% { border-color: #10b981; box-shadow: 0 0 30px rgba(16,185,129,0.9); }
                }
                @keyframes neubie-fadein {
                    from { opacity:0; transform:translateX(-50%) translateY(-10px); }
                    to   { opacity:1; transform:translateX(-50%) translateY(0); }
                }
            `;
            document.head.appendChild(s);
        }
        const alarmDiv = document.createElement('div');
        alarmDiv.style.cssText = `
            position:fixed; top:16px; left:50%; transform:translateX(-50%);
            background:linear-gradient(135deg,#10b981,#2dd4bf);
            color:#fff; padding:15px 30px; border-radius:14px;
            z-index:9999999; font-weight:bold; font-size:16px;
            border:3px solid #000; display:flex; align-items:center; gap:10px;
            box-shadow:0 8px 30px rgba(0,0,0,0.5);
            animation:neubie-fadein 0.3s ease, neubie-alarm-blink 0.5s step-end 0.3s infinite;
        `;
        alarmDiv.innerHTML = `⚠️ <b>[업무 알림]</b> ${content} 시작 ${remainMin}분 전입니다!`;
        document.body.appendChild(alarmDiv);
        setTimeout(() => {
            alarmDiv.style.opacity = '0';
            alarmDiv.style.transition = '0.5s';
            setTimeout(() => alarmDiv.remove(), 500);
        }, 7000);
    }

    /* ============================================================
    SECTION 4-3. UI 렌더링 및 07시 기준 정렬/알림 제어
   ============================================================ */
    // ── 인계 체인(전임자 > 본인 > 후임자) 대상 업무 판별 ──
    // '다중 모니터링'과 '부산 국립과학관' 관련 업무만 하루 동안 여러 사람이 돌아가며
    // 맡는 로테이션 성격이라, 같은 그룹의 전체 인원을 시간순으로 나열해 앞뒤를 찾는다.
    function getHandoverGroupKey(t) {
        if (!t || !t.content) return null;
        if (t.content.includes('다중 모니터링')) return '다중 모니터링';
        // '부산과학관 ... HUB B 출근 / 자비에 재부팅 / 임무받기 ON' 업무는 제외하고,
        // '부산국립과학관 170,171호기 임무'만 인계 체인 대상으로 삼는다 ('국립' 포함 여부로 구분)
        if (t.content.includes('국립과학관')) return '부산 국립과학관';
        return null;
    }

    function getHandoverNeighbors(myTask, allTasks) {
        const key = getHandoverGroupKey(myTask);
        if (!key) return null;

        // '다중 모니터링'은 개인별 할일 매칭이 아니라, monitoring 항목으로 만든
        // 24시간 로테이션 표(state.monitorSchedule.schedule)가 진짜 출처 —
        // 개인별 항목으로 앞뒤를 찾으면 "본인 → 본인" 같은 오류가 생길 수 있다.
        if (key === '다중 모니터링') {
            const timeMatch = String(myTask.rawTime || myTask.time).match(/\d{2}:\d{2}/);
            if (!timeMatch) return null;
            const hourNum = parseInt(timeMatch[0].slice(0, 2), 10);

            // 06시(오늘 로테이션의 마지막 순번)와 07시(내일 로테이션의 첫 순번)는
            // 서로 다른 하루 주기를 넘나드는 경계다. schedule은 '하나의 07:00~06:00'
            // 주기만 담고 있어서, 06시의 '다음'을 단순히 schedule['07:00']으로 구하면
            // 그건 내일이 아니라 '오늘 자신의(이미 지나간) 07시'를 가리키게 되는 버그가
            // 있었다 — 이 두 경계 방향은 GAS가 만들어둔 next_0700_handover 스냅샷으로
            // 정확히 채운다.
            if (Array.isArray(allTasks)) {
                if (hourNum === 7) {
                    const snap = allTasks.find(t => t.type === 'next_0700_handover' && t.selfUser === myTask.user);
                    if (snap) return { prev: snap.prevUser || null, next: snap.nextUser || null };
                }
                if (hourNum === 6) {
                    const snap = allTasks.find(t => t.type === 'next_0700_handover' && t.prevUser === myTask.user);
                    if (snap) {
                        const prevSchedule = (state.monitorSchedule && state.monitorSchedule.schedule) ? state.monitorSchedule.schedule['05:00'] : null;
                        return { prev: prevSchedule || null, next: snap.selfUser || null };
                    }
                }
                // 스냅샷을 못 찾으면(구버전 데이터 등) 아래 스케줄 기반 계산으로 안전하게 폴백
            }

            if (!state.monitorSchedule || !state.monitorSchedule.schedule) return null;
            const schedule = state.monitorSchedule.schedule;
            const prevHourKey = String((hourNum - 1 + 24) % 24).padStart(2, '0') + ':00';
            const nextHourKey = String((hourNum + 1) % 24).padStart(2, '0') + ':00';
            return {
                prev: schedule[prevHourKey] || null,
                next: schedule[nextHourKey] || null,
            };
        }

        // 그 외('부산 국립과학관' 등)는 daily_tasks 전체에서 같은 그룹을 시간순 정렬해서 앞뒤 탐색
        if (!Array.isArray(allTasks)) return null;

        const group = allTasks
            .filter(t => getHandoverGroupKey(t) === key)
            .map(t => ({ t, score: getTaskStatus(t.rawTime || t.time).score }))
            .sort((a, b) => a.score - b.score);

        const idx = group.findIndex(g =>
            g.t.user === myTask.user &&
            (g.t.rawTime || g.t.time) === (myTask.rawTime || myTask.time) &&
            g.t.content === myTask.content
        );
        if (idx === -1) return null;

        return {
            prev: idx > 0 ? group[idx - 1].t.user : null,
            next: idx < group.length - 1 ? group[idx + 1].t.user : null,
        };
    }

    function renderTaskList(tasks) {
        const T = getNbTheme();
        const currentInt = localStorage.getItem('neubie_remind_int') || '0';

        function getTaskStatus(rawTime) {
            if (!rawTime) return { isExpired: false, remainMin: -1, score: 0 };

            const now = new Date();
            const timeMatch = String(rawTime).match(/\d{2}:\d{2}/);
            if (!timeMatch) return { isExpired: false, remainMin: -1, score: 0 };

            const [tHour, tMin] = timeMatch[0].split(':').map(Number);

            // 07시 기준 Relative Score 계산 (07:00 -> 0점, 익일 06:00 -> 1380점)
            const getRelativeScore = (h, m) => {
                let relHour = h - 7;
                if (relHour < 0) relHour += 24;
                return relHour * 60 + m;
            };

            const currScore = getRelativeScore(now.getHours(), now.getMinutes());
            const taskScore = getRelativeScore(tHour, tMin);

            const remainMin = taskScore - currScore;
            const isExpired = taskScore < currScore;

            return { isExpired, remainMin, score: taskScore };
        }

        const validTasks = tasks
            .filter(t => {
                const content = t.content || "";
                const rawTime = t.rawTime || "";
                return content.trim() !== "" && !String(rawTime).includes("1899")
                    && !isHiddenSubMonitoring(t);   // 서브 모니터링은 SUB_MON_SHOW_HOURS 배정분만 표시
            })
            .sort((a, b) => {
                // '내일 07시' 미리보기(next_0700_handover)는 rawTime이 '07:00'이라
                // 상대점수 계산상 항상 0점(=가장 이른 순번)이 나와버려서, 그대로 두면
                // 리스트 맨 위로 올라가는 문제가 있었다 — 항상 맨 아래로 고정한다.
                const scoreA = a.type === 'next_0700_handover' ? Infinity : getTaskStatus(a.rawTime || a.time).score;
                const scoreB = b.type === 'next_0700_handover' ? Infinity : getTaskStatus(b.rawTime || b.time).score;
                return scoreA - scoreB;
            });

        const inlineContainer = document.getElementById('inline-task-container');
        if (inlineContainer) inlineContainer.innerHTML = '';
        const container = inlineContainer || document.createElement('div'); // fallback

        // 일일 업무 카드 최하단 격려 메시지 — 내 업무가 모두 종료됐을 때만 한 줄로 표시, 그 전에는 아예 없음
        // ('내일 07시' 미리보기 행은 업무 종료 판단에서 제외)
        const prevDoneMsg = document.getElementById('nb-done-msg');
        if (prevDoneMsg) prevDoneMsg.remove();
        const realTasks = validTasks.filter(t => t.type !== 'next_0700_handover');
        const allDone = realTasks.length > 0 && realTasks.every(t => getTaskStatus(t.rawTime || t.time).isExpired);
        if (allDone && inlineContainer) {
            const doneName = localStorage.getItem('neubie_user_name') || '사용자';
            const doneEl = document.createElement('div');
            doneEl.id = 'nb-done-msg';
            doneEl.textContent = `${doneName}님, 일일 업무를 완료하셨군요! 수고하셨습니다! 🎉`;
            doneEl.style.cssText = `flex:none; margin-top:6px; padding:6px 8px; border-radius:8px; box-sizing:border-box; text-align:center; font-size:13px; font-weight:600; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; background:${T.isDark ? 'rgba(74,222,128,0.12)' : 'rgba(22,163,74,0.10)'}; color:${T.isDark ? '#86efac' : '#166534'};`;
            inlineContainer.after(doneEl);
        }

        if (validTasks.length === 0) {
            if (inlineContainer) inlineContainer.innerHTML = `<div style="color:#666; font-size:14px; padding:8px 0;">배정된 업무가 없습니다.</div>`;
            return;
        }

        validTasks.forEach(t => {
            const timeKey = t.rawTime || t.time;
            const interval = parseInt(localStorage.getItem('neubie_remind_int') || '0');

            // 다중 모니터링 업무 전용 오프셋 (+10분)
            const isMultiMon = t.content && t.content.includes("다중 모니터링");
            const targetInterval = isMultiMon ? (interval + 10) : interval;

            const item = document.createElement('div');
            const isMon = t.type === 'monitoring' || t.type === 'next_0700_handover';
            const status = t.type === 'next_0700_handover'
                ? { isExpired: false, remainMin: 999, score: 0 }
                : getTaskStatus(timeKey, isMon);
            const prefixStyle = status.isExpired
                ? 'text-decoration: line-through; color: #777; opacity: 0.7;'
                : `color: ${T.text};`;
            const chainDimStyle = status.isExpired ? 'opacity: 0.55;' : '';

            item.style.cssText = `
                background:${status.isExpired ? 'rgba(60, 60, 60, 0.1)' : (isMon ? 'rgba(59, 130, 246, 0.15)' : 'rgba(251, 191, 36, 0.15)')};
                border-left:4px solid ${status.isExpired ? '#555' : (isMon ? '#3b82f6' : '#fbbf24')};
                padding:0 8px; border-radius:8px; margin-bottom:5px; font-size:13px; transition: 0.3s;
                display: grid;
                grid-template-columns: 92px minmax(0, 1fr) 18px;
                align-items: center;
                gap: 6px;
                overflow: hidden;
                height: 30px;
                flex: none;
                box-sizing: border-box;
            `;

            // 시간 표시는 원칙적으로 '업무 텍스트에 실제로 적힌 그대로'를 따른다.
            // task류('부산 국립과학관' 포함) 콘텐츠는 항상 "[09:30~10:00] ..."처럼 맨 앞에
            // 실제 시간(범위 또는 단일 시각)이 박혀있으므로 그걸 그대로 추출해서 보여준다.
            // 다중 모니터링(monitoring/next_0700_handover)은 콘텐츠에 시간 정보가 없으니
            // 기존처럼 rawTime의 단일 시각("09:00")을 그대로 쓴다.
            let displayTime;
            if (t.type === 'task') {
                const rangeMatch = String(t.content || '').match(/\d{2}:\d{2}(~\d{2}:\d{2})?/);
                displayTime = rangeMatch ? rangeMatch[0] : ((String(timeKey).length > 10) ? String(timeKey).match(/\d{2}:\d{2}/)?.[0] : timeKey);
            } else {
                displayTime = (String(timeKey).length > 10) ? String(timeKey).match(/\d{2}:\d{2}/)?.[0] : timeKey;
            }

            // 인계 체인 표기 — '다중 모니터링' / '부산 국립과학관' 업무는 전임자/후임자를 이름 박스로 표기
            const HANDOVER_DISPLAY_LABEL = { '다중 모니터링': '다중 모니터링', '부산 국립과학관': '부산국립과학관' };
            const handoverKey = getHandoverGroupKey(t);
            const neighbors = getHandoverNeighbors(t, window.currentAllTasks);

            // displayTime이 이미 시간을 따로 보여주고 있으니, 본문 텍스트 맨 앞의
            // "[09:30~10:00]" 같은 중복 시간 표기는 제거한다 (task류에만 붙어있던 표기)
            const bodyText = t.type === 'task'
                ? String(t.content || '').replace(/^\[\d{2}:\d{2}(~\d{2}:\d{2})?\]\s*/, '')
                : t.content;

            const nameChip = (name, isSelf) => `<span style="display:inline-flex; align-items:center; justify-content:center; min-width:36px; padding:2px 6px; margin:0 1px; border-radius:6px; box-sizing:border-box; font-size:${isSelf ? '12px' : '11px'}; font-weight:${isSelf ? '800' : '500'}; background:${isSelf ? '#22c55e' : (T.isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.08)')}; color:${isSelf ? '#062e13' : (T.isDark ? 'rgba(255,255,255,0.8)' : 'rgba(0,0,0,0.65)')};">${name}</span>`;
            // 취소선은 '업무텍스트' 부분에만 걸리도록 별도 span으로 분리 — 이름박스/화살표를 감싸는
            // 조상 요소엔 text-decoration을 절대 두지 않는다(자식에서 none으로 덮어써도 브라우저에 따라
            // 취소선이 새어나오는 문제가 있었음). 이름박스는 대신 opacity로만 흐리게 처리.
            let displayContent = `<span style="${prefixStyle}">${bodyText}</span>`;
            let layoutLen = bodyText.length;
            if (neighbors && (neighbors.prev || neighbors.next)) {
                const chainParts = [];
                if (neighbors.prev) chainParts.push(nameChip(neighbors.prev, false));
                chainParts.push(nameChip(t.user, true));
                if (neighbors.next) chainParts.push(nameChip(neighbors.next, false));
                const chainHtml = chainParts.join(' <span style="font-size:10px; opacity:0.55;">→</span> ');
                let prefix = HANDOVER_DISPLAY_LABEL[handoverKey] || bodyText;
                if (t.isMain2 && !prefix.includes('(메인2)')) prefix += '(메인2)';
                displayContent = `<span style="${prefixStyle}">${prefix}</span><span style="margin-left:10px; ${chainDimStyle}">${chainHtml}</span>`;
                layoutLen = prefix.length + 25; // 체인 표기가 붙으면 길어진 것으로 간주해 2줄 표시 판단
            }

            const contentSpan = `<span class="nb-tk" style="font-size:13px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; display:block;"><span class="nb-tk-in" style="display:inline-block;">${displayContent}</span></span>`;

            item.innerHTML = `
                <span style="color:${status.isExpired ? '#777' : (T.isDark ? '#fbbf24' : '#1a1a1a')}; white-space:nowrap;">${displayTime || ''}</span>
                <div style="font-weight:500; min-width:0; overflow:hidden;">
                    ${contentSpan}
                </div>
                <div style="display:flex; align-items:center; justify-content:flex-end;">${status.isExpired ? nbIcon('check', 16, '#16a34a', 3) : nbIcon('clock', 16, T.isDark ? '#fbbf24' : '#b45309', 2.2)}</div>
            `;
            container.appendChild(item);
        });
        nbFitTaskTexts(container);
    }

    // 일일 업무 글자 맞춤: 한 줄 → 넘치면 두 줄 → 그래도 넘치면 마퀴(좌우로 흐름)
    function nbFitTaskTexts(root, tries = 0) {
        if (!document.getElementById('nb-tk-style')) {
            const st = document.createElement('style'); st.id = 'nb-tk-style';
            st.textContent = '@keyframes nbTkMq { 0%, 15% { transform:translateX(0); } 85%, 100% { transform:translateX(var(--tk-shift, 0px)); } }';
            document.head.appendChild(st);
        }
        const els = Array.from(root.querySelectorAll('.nb-tk'));
        if (!els.length) return;
        if (els[0].clientWidth === 0) {   // 열리는 중이라 아직 안 보임 — 잠깐 뒤 한두 번만 재시도 (닫힌 대시보드에선 타이머를 쌓지 않는다)
            if (tries < 2 && root.isConnected) {
                clearTimeout(window._nbTkTimer);
                window._nbTkTimer = setTimeout(() => nbFitTaskTexts(root, tries + 1), 80);
            }
            return;
        }
        els.forEach(o => {
            const inn = o.firstElementChild;
            o.style.cssText = 'font-size:13px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; display:block;';
            inn.style.cssText = 'display:inline-block;'; inn.style.animation = '';
            if (o.scrollWidth <= o.clientWidth + 1) return;                       // 한 줄로 충분
            o.style.cssText = 'font-size:11.5px; line-height:1.15; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden;';
            inn.style.cssText = 'display:inline;';
            if (o.scrollHeight <= o.clientHeight + 1) return;                     // 두 줄로 충분
            o.style.cssText = 'font-size:12px; white-space:nowrap; overflow:hidden; display:block;';   // 마퀴
            inn.style.cssText = 'display:inline-block;';
            const over = inn.scrollWidth - o.clientWidth;
            if (over > 2) {
                inn.style.setProperty('--tk-shift', (-Math.ceil(over) - 4) + 'px');
                inn.style.animation = `nbTkMq ${Math.max(4, over / 30 + 3).toFixed(1)}s ease-in-out infinite alternate`;
            }
        });
    }

    taskChannel.onmessage = (e) => {
        if (e.data.type === 'TASK_UPDATE') {
            state.myTodayTasks = e.data.tasks;
            localStorage.setItem('neubie_my_tasks', JSON.stringify(e.data.tasks));
            renderTaskList(state.myTodayTasks);
        }
    };

    /* ============================================================
        SECTION 5. 줄을 서시오 & 중복 관제 완화(구버전 잔여물 style)
       ============================================================ */

    function injectConfigUI() {
        if (document.getElementById('neubie-engine-popup-style')) return;

        const style = document.createElement('style');
        style.id = 'neubie-engine-popup-style';
        style.innerHTML = `
            /* 딜레이 안내 팝업 스타일 */
                .marquee-wrap {
                    overflow: hidden;
                    flex: 1;
                    min-width: 0;
                    white-space: nowrap;
                }
                .marquee-text {
                    display: inline-block;
                    white-space: nowrap;
                    animation: marquee-scroll 18s linear 2s infinite;
                }
                .marquee-static {
                    display: inline-block;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    max-width: 100%;
                }
                @keyframes marquee-scroll {
                    0%   { transform: translateX(0); }
                    40%  { transform: translateX(-50%); }
                    60%  { transform: translateX(-50%); }
                    100% { transform: translateX(0); }
                }
        `;
        document.head.appendChild(style);
    }

    /* ============================================================
        SECTION 6-1. 내 최근 배달 3건 → 파일명 자동 완성 (영상 파일명 생성기 하단 1행)
       ============================================================ */
    // 데이터 = 서버(api/delivery-poll)가 슬랙 배차 알림을 파싱해 둔 '오늘 배달 목록' — 배달 로그 보드와 같은 주소·같은 서버 캐시를 쓴다.
    // 내 배달 = 수행자(이모지로 판정)가 내 이름이거나, 인계 전 수행자에 내 이름이 있는 건. 그중 최근 3건을 '최신 → 오래된' 순서로 왼쪽부터 버튼에 올린다.
    // 버튼 글자 = '사이트 - 기체명', 누르면 파일명 복사: 날짜_시_사이트_기체명_#주문번호_내이름 (주문번호가 없으면 '#None', 날짜·시는 배정 시각 기준)
    //
    // ■ 호출 부담 방어 (한 번에 20명 안팎이 쓰는 도구 — GitHub·Vercel 한도 보호)
    //   1) 주소는 배달 로그 보드와 똑같이 ?view=day&date=… 만 쓴다. ?t=Date.now() 나 cache:'no-store' 를 붙이지 않는다
    //      (서버가 60초 엣지 캐시 + 30초 stale-while-revalidate + 함수 메모를 걸어 두어, 몇 명이 부르든 GitHub 읽기는 분당 1~2번 수준)
    //   2) 패널이 열려 있고 탭이 보일 때만, 08:00~23:00 에만 조회 — 닫혀 있거나 백그라운드 탭이면 네트워크 0
    //   3) 2분 주기 + 탭마다 다른 0~30초 지터 + 확인 주기(5초)의 시작 위상도 탭마다 무작위 (여러 PC 가 같은 초에 몰리지 않게) + 어떤 경우에도 30초 안에 두 번 부르지 않음
    //   4) 같은 브라우저의 탭들은 localStorage 의 캐시·잠금을 공유 — 탭이 여러 개여도 2분에 한 번만 조회
    //   5) 실패하면 지수 백오프(30초→최대 10분)하고, 마지막 성공 데이터로 버튼은 계속 동작 (서버가 GitHub 장애 때 stale 로 주는 응답도 정상 취급)
    //   6) [동시 접속 분산] 패널을 연 직후·탭이 다시 보일 때의 조회도 0~3초 / 0~2초 무작위로 미룬다 (화면은 예전처럼 바로 그림). 교대 시간에 여러 명이 같은 초에 열어도 서버에 한꺼번에 몰리지 않는다
    //   7) [상한 안전장치] 이 브라우저에서 최근 1시간 조회 횟수가 45번에 닿으면(정상은 약 26번) 더 부르지 않고 마지막 데이터로 버튼 유지 / 저장하는 배달 건수 상한 600
    const DLV_API = 'https://multimonitoring.vercel.app/api/delivery-poll';
    const DLV_POLL_MS = 2 * 60 * 1000;                              // 조회 주기
    const DLV_JITTER_MS = Math.floor(Math.random() * 30000);        // 이 탭의 고정 지터 (0~30초)
    const DLV_TICK_MS = 5 * 1000;                                   // '지금 조회할 때인가' 확인 간격 (확인만 — 네트워크는 쓰지 않음). 촘촘할수록 지터가 실제로 퍼진다(15초 단위면 3칸으로 뭉쳤음)
    const DLV_MIN_GAP_MS = 30 * 1000;                               // 이 탭에서 두 조회 사이 최소 간격
    const DLV_BACKOFF_MIN_MS = 30 * 1000, DLV_BACKOFF_MAX_MS = 10 * 60 * 1000;
    const DLV_CACHE_KEY = 'neubie_dlv_cache', DLV_LOCK_KEY = 'neubie_dlv_lock';
    const DLV_LOG_KEY = 'neubie_dlv_fetchlog', DLV_MAX_PER_HOUR = 45;   // 안전장치: 최근 1시간 조회 횟수 상한 (정상 동작은 시간당 약 26번 — 버그·무한 반복 대비)
    const DLV_MAX_ITEMS = 600;                                      // 안전장치: 서버가 이상하게 큰 응답을 줘도 저장·계산하는 배달 건수 상한 (하루 정상 분량은 100건 안팎)
    const DLV_NAME_SEP = '_';                                       // 파일명 칸 구분자 (기존 파일명과 같은 '_')
    const DLV_TAG = Math.random().toString(36).slice(2);            // 잠금 소유자 표시
    let _dlvCard = null, _dlvBusy = false, _dlvTickTimer = null, _dlvLastFetchAt = 0, _dlvStatus = 'idle', _dlvBreakerWarnedAt = 0;

    // 근무일 = 07:00 기준 (서버·배달 로그 보드와 같은 날짜 규칙. PC 시간대와 무관하게 KST 로 계산)
    const dlvOpDate = () => {
        const d = new Date(Date.now() + (9 - 7) * 3600 * 1000);
        return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0');
    };
    const dlvInWindow = () => { const d = new Date(), m = d.getHours() * 60 + d.getMinutes(); return m >= 8 * 60 && m <= 23 * 60; };   // 서버 크론 08:00~22:58 + 마지막 읽기
    const dlvMyName = () => String(localStorage.getItem('neubie_user_name') || '').trim();
    const dlvNorm = s => String(s || '').normalize('NFC').replace(/\s+/g, '');                // 공백·자모 분리 차이 무시

    function dlvReadCache() {
        try { const c = JSON.parse(localStorage.getItem(DLV_CACHE_KEY) || 'null'); return (c && typeof c === 'object') ? c : null; } catch (e) { return null; }
    }
    function dlvWriteCache(c) { try { localStorage.setItem(DLV_CACHE_KEY, JSON.stringify(c)); } catch (e) { /* 저장 공간 문제는 무시 — 이 탭 메모리 동작에는 영향 없음 */ } }
    function dlvTryLock() {   // 다른 탭이 조회 중이면 false
        try {
            const now = Date.now(), cur = JSON.parse(localStorage.getItem(DLV_LOCK_KEY) || 'null');
            if (cur && cur.until > now && cur.id !== DLV_TAG) return false;
            localStorage.setItem(DLV_LOCK_KEY, JSON.stringify({ id: DLV_TAG, until: now + 20000 }));
            const chk = JSON.parse(localStorage.getItem(DLV_LOCK_KEY) || 'null');
            return !!chk && chk.id === DLV_TAG;
        } catch (e) { return true; }   // localStorage 가 막혀 있으면 잠금 없이 진행 (위의 간격·백오프 제한은 그대로 적용)
    }
    function dlvUnlock() {
        try { const cur = JSON.parse(localStorage.getItem(DLV_LOCK_KEY) || 'null'); if (cur && cur.id === DLV_TAG) localStorage.removeItem(DLV_LOCK_KEY); } catch (e) {}
    }

    // 서버 응답에서 필요한 칸만 추려 저장 (완료 건 + '배달 중'(기체 배정됨) 건)
    function dlvSlim(d) {
        const pick = (x, run) => ({ t: String(x.threadTs || ''), s: x.site || '', r: x.robot || '', o: x.orderNo || '', i: String(x.robotId || ''), p: x.performer || '', h: Array.isArray(x.handoverFrom) ? x.handoverFrom : [], a: Number(x.assignedTs) || 0, run: run });
        const out = [];
        (Array.isArray(d.deliveries) ? d.deliveries : []).forEach(x => { if (x) out.push(pick(x, 0)); });
        (Array.isArray(d.inProgress) ? d.inProgress : []).forEach(x => { if (x && x.status === 'RUNNING' && x.robot) out.push(pick(x, 1)); });
        if (out.length > DLV_MAX_ITEMS) out.splice(0, out.length - DLV_MAX_ITEMS);   // 상한을 넘으면 오래된 것부터 버림
        return out;
    }

    // ── 안전장치: 최근 1시간 조회 횟수 (탭이 여러 개여도 같은 localStorage 로 합산. 미래 시각(시계 되감김)은 무시) ──
    function dlvRecentFetches() {
        try { const now = Date.now(); return (JSON.parse(localStorage.getItem(DLV_LOG_KEY) || '[]') || []).filter(t => typeof t === 'number' && t <= now && now - t < 3600000); } catch (e) { return []; }
    }
    function dlvLogFetch() {
        try { const a = dlvRecentFetches(); a.push(Date.now()); localStorage.setItem(DLV_LOG_KEY, JSON.stringify(a.slice(-(DLV_MAX_PER_HOUR + 5)))); } catch (e) { /* 기록 실패는 무시 */ }
    }
    async function dlvFetch() {
        if (_dlvBusy) return;
        _dlvBusy = true; _dlvLastFetchAt = Date.now(); dlvLogFetch();
        const date = dlvOpDate();
        const ctrl = new AbortController(), to = setTimeout(() => ctrl.abort(), 15000);
        try {
            const res = await fetch(DLV_API + '?view=day&date=' + date, { signal: ctrl.signal });
            if (!res.ok) { const e = new Error('HTTP ' + res.status); e.retryAfter = parseInt(res.headers.get('retry-after') || '0', 10) || 0; throw e; }
            const d = await res.json();
            if (!d || d.ok !== true) throw new Error('응답 형식 오류');
            dlvWriteCache({ date: date, at: Date.now(), nextOk: 0, fails: 0, stale: !!d.stale, items: dlvSlim(d) });
            _dlvStatus = 'idle';
        } catch (e) {
            const c = dlvReadCache() || {};
            const fails = (c.fails || 0) + 1;
            const wait = Math.max(Math.min(DLV_BACKOFF_MAX_MS, DLV_BACKOFF_MIN_MS * Math.pow(2, fails - 1)), (e.retryAfter || 0) * 1000);
            dlvWriteCache(Object.assign({}, c, { date: c.date || date, fails: fails, nextOk: Date.now() + wait + Math.floor(Math.random() * 5000) }));
            _dlvStatus = 'fail';
            console.warn('[내 배달] 조회 실패:', e.message, '→', Math.round(wait / 1000) + '초 뒤 다시 시도');
        } finally {
            clearTimeout(to); _dlvBusy = false; dlvUnlock(); dlvRender();
        }
    }

    const dlvCardLive = () => !!(_dlvCard && _dlvCard.isConnected && _dlvCard.getClientRects().length > 0);   // 패널이 열려 있고 카드가 보일 때만
    function dlvTick() {
        if (!dlvCardLive()) return;
        dlvRender();                                                    // 이름·캐시가 바뀐 경우에만 화면이 실제로 갱신됨
        if (document.hidden || !dlvMyName()) return;
        const now = Date.now(), c = dlvReadCache();
        if (!dlvInWindow() && c && c.date === dlvOpDate() && Array.isArray(c.items)) return;   // 조회 시간(08~23시) 밖에는 갱신 안 함 — 단, 오늘(~다음날 07시) 데이터가 아직 없으면 한 번은 받아온다
        // 아래 세 검사는 PC 시계가 되감겨도(시간 동기화 등) 영영 막히지 않게, '미래 시각'으로 찍힌 값은 믿지 않는다
        const gap = now - _dlvLastFetchAt;
        if (gap >= 0 && gap < DLV_MIN_GAP_MS) return;
        if (c && c.nextOk && now < c.nextOk && c.nextOk - now <= DLV_BACKOFF_MAX_MS + 10000) return;       // 백오프 중
        const age = (c && c.at) ? now - c.at : Infinity;
        if (c && c.date === dlvOpDate() && age >= 0 && age < (DLV_POLL_MS + DLV_JITTER_MS)) return;         // 아직 신선 (다른 탭이 받은 것 포함)
        if (dlvRecentFetches().length >= DLV_MAX_PER_HOUR) {            // 안전장치 작동: 평소(시간당 약 26번)보다 훨씬 많이 불렀다면 어딘가 잘못된 것 → 더 부르지 않고 마지막 데이터로 버튼 유지
            if (now - _dlvBreakerWarnedAt > 600000) { _dlvBreakerWarnedAt = now; console.warn('[내 배달] 최근 1시간 조회 횟수가 상한(' + DLV_MAX_PER_HOUR + '번)에 닿아 조회를 잠시 멈춥니다.'); }
            return;
        }
        if (!dlvTryLock()) return;                                      // 다른 탭이 조회 중
        dlvFetch();
    }

    // ── 내 배달 고르기 · 이름 만들기 ──
    const dlvKeyOf = x => x.a || parseFloat(x.t) || 0;                  // 최근순 기준 = 배정 시각(없으면 스레드 시각)
    function dlvMine(items, me) {
        const key = dlvNorm(me);
        if (!key) return [];
        return items.filter(x => dlvNorm(x.p) === key || (x.h || []).some(n => dlvNorm(n) === key))
            .sort((a, b) => dlvKeyOf(b) - dlvKeyOf(a)).slice(0, 3);
    }
    function dlvSplit(x) {   // 기체명이 사이트명으로 시작하면('역삼동 (요기요) 9호기') 앞부분을 떼어 사이트가 두 번 나오지 않게
        const site = String(x.s || '').trim(), robot0 = String(x.r || '').trim();
        const robot = (site && robot0.startsWith(site)) ? (robot0.slice(site.length).replace(/^[\s\-·_]+/, '') || robot0) : robot0;
        return { site: site, robot: robot };
    }
    // ── 기체번호(#311) 찾기: 슬랙 이름 → ROBOT_MAP ──
    // 파일명의 '충남대학교병원_#311' 은 ROBOT_MAP(로봇 id → 사이트·기체번호)의 값이다. 슬랙 글에는 '#311' 이 없는 경우가 많아 아래 순서로 연결한다.
    //  ① slack 별칭   ROBOT_MAP 항목에 slack: '트리니원 3호기' (문자열/배열)를 적어 두면 그 이름이 곧 그 기체 — 자동 연결이 안 되는 '예외'에만 쓴다
    //  ② 로봇 id      서버가 슬랙의 기체명 링크(/remote/robot/숫자)에서 뽑아 준 id → ROBOT_MAP[id] (이름 속 [229호기] 와 어긋나면 믿지 않음)
    //  ③ 사이트+번호  슬랙 사이트명을 ROBOT_MAP 사이트명과 맞춘 뒤(띄어쓰기·괄호·'동'·단어 순서 무시):
    //                 이름 속 기체번호(#229 / [229호기] / 319호기)가 있으면 그 번호로, 없으면 '9호기'(ho)·이름(nm)으로, 사이트에 기체 1대뿐이면 그 기체
    //                 (ho / nm 은 ROBOT_MAP 줄 끝 주석 '// 9호기' 에서 자동으로 만들어 둔 값. 새 기체를 ROBOT_MAP 에 추가할 때 같이 적어 주세요)
    //  ④ 번호만       사이트가 안 맞아도 이름 속 기체번호가 ROBOT_MAP 에 딱 하나 있으면 그 기체
    //  못 찾으면 null → 버튼에 ⚠ 가 붙고 파일명은 슬랙 이름으로 만든다 (틀린 번호가 조용히 들어가는 것보다 낫다). 콘솔에서 nbDlvDiag() 로 못 찾은 목록을 볼 수 있다.
    const dlvSiteKey = s => String(s || '').normalize('NFC').toLowerCase().replace(/[()\[\]{}_\-·,.]/g, ' ').split(/\s+/).filter(Boolean)
        .map(t => (t.length > 2 && t.endsWith('동')) ? t.slice(0, -1) : t).sort().join(' ');       // '역삼동 (요기요)' = '역삼 요기요', '수원 힐스테이트_바로고' = '수원 힐스테이트 바로고'
    function dlvLabelNums(robot) {
        const r = String(robot || ''), br = /\[\s*(\d{2,4})\s*호기\s*\]/.exec(r);                     // '바로고 1호기 [229호기]' → 229
        const all = [...r.replace(/\[[^\]]*\]/g, ' ').matchAll(/(\d+)\s*호기/g)].map(m => parseInt(m[1], 10));
        const idx = all.length ? all[all.length - 1] : null;                                       // '역삼동 (요기요) 9호기' → 9
        return { unitN: br ? parseInt(br[1], 10) : (idx !== null && idx >= 100 ? idx : null), idx: idx };   // 3자리 이상 호기('319호기')는 기체번호
    }
    let _dlvIdx = null;
    function dlvIndex() {
        if (_dlvIdx) return _dlvIdx;
        const all = [], bySite = {};
        Object.keys(ROBOT_MAP).forEach(id => {
            const e = ROBOT_MAP[id]; if (!e) return;
            const ent = { id: id, site: e.site, unit: e.unit, ho: e.ho, nm: e.nm, slack: [].concat(e.slack || []).map(dlvNorm) }, k = dlvSiteKey(e.site);
            all.push(ent); (bySite[k] = bySite[k] || []).push(ent);
        });
        return (_dlvIdx = { all: all, bySite: bySite });
    }
    function dlvResolve(x) {
        const ix = dlvIndex(), robot = String(x.r || ''), n = dlvLabelNums(robot), unitStr = n.unitN ? '#' + String(n.unitN).padStart(3, '0') : null;
        const out = (e, how) => ({ site: e.site, unit: e.unit, how: how });
        const key = dlvNorm(robot);
        if (key) { const hit = ix.all.filter(e => e.slack.includes(key)); if (hit.length === 1) return out(hit[0], 'alias'); }                       // ①
        const byId = x.i && ROBOT_MAP[x.i];
        if (byId && !(unitStr && byId.unit !== unitStr)) {                                                                                           // ②
            // 같은 기체(id)가 사이트를 옮겨 다녀 ROBOT_MAP 에 같은 id 줄이 둘 이상이면(23·174·260) JS 객체에는 마지막 줄만 남는다.
            // 슬랙의 사이트가 ROBOT_MAP 의 '다른' 사이트로 인식되면, 기체번호는 id 에서 / 사이트 이름은 슬랙 쪽(ROBOT_MAP 표기)에서 가져온다.
            const cs = ix.bySite[dlvSiteKey(x.s)];
            if (cs && cs.length && dlvSiteKey(byId.site) !== dlvSiteKey(x.s)) return { site: cs[0].site, unit: byId.unit, how: 'id*' };
            return out(byId, 'id');
        }
        const cands = ix.bySite[dlvSiteKey(x.s)] || [];
        if (cands.length) {                                                                                                                         // ③
            let hit = unitStr ? cands.filter(e => e.unit === unitStr) : [];
            if (hit.length === 1) return out(hit[0], 'unit');
            if (n.idx !== null) { hit = cands.filter(e => e.ho === n.idx); if (hit.length === 1) return out(hit[0], 'ho'); }
            hit = cands.filter(e => e.nm && robot.includes(e.nm)); if (hit.length === 1) return out(hit[0], 'name');
            if (cands.length === 1 && cands[0].ho === undefined && (n.idx === null || n.idx === 1)) return out(cands[0], 'single');
        }
        if (unitStr) { const hit = ix.all.filter(e => e.unit === unitStr); if (hit.length === 1) return out(hit[0], 'unit*'); }                       // ④
        return null;
    }
    const DLV_HOW = { alias: 'slack 별칭', id: '링크 id', 'id*': '링크 id + 슬랙 사이트', unit: '기체번호', ho: '호기', name: '이름', single: '단일 기체', 'unit*': '기체번호(사이트명 불일치)' };

    function dlvLabel(x) { const p = dlvSplit(x); return (p.site && p.robot) ? p.site + ' - ' + p.robot : (p.robot || p.site || '(기체 정보 없음)'); }
    const dlvClean = s => String(s || '').replace(/[\\/:*?"<>|]/g, '-').replace(/\s+/g, ' ').trim();   // 파일명에 못 쓰는 글자 치환
    function dlvFileName(x, me) {
        const p = dlvSplit(x), d = new Date((dlvKeyOf(x) || Date.now() / 1000) * 1000), rs = dlvResolve(x);
        const parts = [getFormattedDate(d), getFormattedHour(d)];
        if (rs) { parts.push(dlvClean(rs.site)); parts.push(dlvClean(rs.unit)); }      // ROBOT_MAP 기준: '충남대학교병원_#311' (기존 파일명과 같은 모양)
        else { if (p.site) parts.push(dlvClean(p.site)); if (p.robot) parts.push(dlvClean(p.robot)); }   // 못 찾으면 슬랙 이름으로
        let name = parts.join(DLV_NAME_SEP);
        name += DLV_NAME_SEP + '#' + (dlvClean(x.o) || 'None');   // 주문번호가 없으면 '#None' 으로 자리를 남긴다
        if (me) name += DLV_NAME_SEP + dlvClean(me);
        return name;
    }

    // ── 화면 ──
    // ■ 폭 방어 (중요): 대시보드 목록(#dashboard-list)은 한 칸짜리 grid 라서, 안의 요소가 가진 '최소 폭'(nowrap 글자의 길이)만큼 칸이 넓어지고
    //   옆 칸(다중 모니터링·띠띠·배터리/스케줄 카드)이 패널 밖으로 잘려 나간다. 그래서 이 행은 폭 계산에 아예 참여하지 않게 한다:
    //   width:0 + min-width:100% (= 내용 폭은 0 으로 계산하고, 실제 폭은 부모 폭을 그대로 채움) + contain:inline-size.
    // ■ 모양: 버튼 하나 = 두 줄(사이트 / 기체명) + 초록 외곽선 + 테두리 위에 걸친 작은 '배정 시각'(높이를 늘리지 않음).
    //   글자가 길면 평소엔 … 으로 줄이고, 커서를 올린 동안만 좌우로 흘려 끝까지 보여준다.
    function dlvBuildCss(t) {
        const fillBg = c => `linear-gradient(${c}, ${c}) padding-box, ${CARD_LINE()} border-box`;
        return `
            #nbDlvRow { display:flex; flex-direction:column; gap:8px; min-width:0; min-height:0; height:100%; box-sizing:border-box; padding-top:10px; }
            .nb-dlv-slot { position:relative; min-width:0; flex:1; min-height:0; }
            .nb-dlv-btn { display:flex; flex-direction:column; justify-content:center; align-items:stretch; width:100%; height:100%; min-width:0; padding:5px 6px 1px; box-sizing:border-box; overflow:hidden; text-align:center;
                color:${t.text}; border:2px solid transparent; border-radius:10px; cursor:pointer; transition:background .2s, color .2s, box-shadow .2s;
                background:${fillBg(t.fill)}; }
            .nb-dlv-btn:hover:not(:disabled) { background:${fillBg(t.hoverBg)}; color:${t.hoverText}; box-shadow:0 0 10px rgba(168,85,247,.4); }
            .nb-dlv-btn.copied, .nb-dlv-btn.copied:hover:not(:disabled) { background:${fillBg(t.accent)}; color:#fff; }
            .nb-dlv-btn.copied.fail, .nb-dlv-btn.copied.fail:hover:not(:disabled) { background:${fillBg('#ef4444')}; }
            .nb-dlv-btn:disabled { cursor:default; }
            .nb-dlv-btn.empty .nb-dlv-ln { color:#8d8d95; font-weight:600; font-size:12.5px; }
            .nb-dlv-btn.empty, .nb-dlv-btn.note { border:1.5px dashed ${t.border}; background:transparent; box-shadow:none; opacity:.55; }
            .nb-dlv-btn.note { opacity:.85; }
            .nb-dlv-ln { display:block; min-width:0; max-width:100%; overflow:hidden; white-space:nowrap; text-overflow:ellipsis; line-height:1.15; font-size:11.5px; font-weight:600; }
            .nb-dlv-ln.l1 { font-size:12.5px; font-weight:800; }
            .nb-dlv-btn.copied .l2 { display:none; }
            .nb-dlv-time { position:absolute; top:-9px; left:8px; z-index:2; max-width:calc(100% - 16px); overflow:hidden; text-overflow:ellipsis; padding:0 6px; border-radius:8px; border:1.5px solid transparent; font-size:12px; font-weight:800; line-height:16px; white-space:nowrap; pointer-events:none; background:linear-gradient(${t.card}, ${t.card}) padding-box, ${CARD_LINE()} border-box; color:${t.timeText}; }; color:${t.timeText}; }
            .nb-dlv-ln.mq { text-align:left; text-overflow:clip; }
            .nb-dlv-ln.mq .nb-dlv-txt { display:inline-block; animation:nbDlvMq var(--mq-dur, 6s) ease-in-out infinite alternate; }
            @keyframes nbDlvMq { 0%, 18% { transform:translateX(0); } 82%, 100% { transform:translateX(var(--mq-shift, 0px)); } }
            @media (prefers-reduced-motion: reduce) { .nb-dlv-ln.mq .nb-dlv-txt { animation:none; } }
        `;
    }
    // 커서를 올린 동안만: 칸보다 긴 줄을 좌우로 오가며 끝까지 보여준다 (평소엔 … 로 줄임). 커서를 치우면 원위치.
    function dlvMqStart(btn) {
        btn.querySelectorAll('.nb-dlv-ln').forEach(ln => {
            const over = ln.scrollWidth - ln.clientWidth;
            if (over > 2) {
                ln.style.setProperty('--mq-shift', (-Math.ceil(over) - 2) + 'px');
                ln.style.setProperty('--mq-dur', Math.max(3, over / 35 + 2).toFixed(1) + 's');
                ln.classList.add('mq');
            }
        });
    }
    function dlvMqStop(btn) { btn.querySelectorAll('.nb-dlv-ln').forEach(ln => { ln.classList.remove('mq'); ln.style.removeProperty('--mq-shift'); ln.style.removeProperty('--mq-dur'); }); }
    const dlvSetText = (btn, l1, l2) => {
        const e1 = btn.querySelector('.l1'), e2 = btn.querySelector('.l2');
        e1.querySelector('.nb-dlv-txt').textContent = l1; e1.style.display = l1 ? '' : 'none';
        e2.querySelector('.nb-dlv-txt').textContent = l2; e2.style.display = l2 ? '' : 'none';
    };

    function dlvRender() {
        const card = _dlvCard;
        if (!card || !card.isConnected) return;
        const row = card.querySelector('#nbDlvRow');
        if (!row) return;
        const me = dlvMyName(), c = dlvReadCache();
        const hasData = !!(c && c.date === dlvOpDate() && Array.isArray(c.items));
        const inWin = dlvInWindow();
        const sig = [me, c && c.at, c && c.fails, hasData, _dlvStatus, inWin].join('|');
        if (card._dlvSig === sig) return;                               // 달라진 게 없으면 DOM 을 건드리지 않음
        card._dlvSig = sig;

        const mine = (me && hasData) ? dlvMine(c.items, me) : [];
        let note = '';
        if (!me) note = '성명을 입력하면 내 배달이 표시돼요';
        else if (!hasData) note = (_dlvStatus === 'fail' || (c && c.fails)) ? '배달 정보를 불러오지 못했어요' : '불러오는 중…';   // 조회 시간 밖이라도 오늘 데이터가 없으면 한 번 받아오므로 '불러오는 중…' 표시
        const ageMin = (c && c.at) ? Math.floor((Date.now() - c.at) / 60000) : 0;
        const staleWarn = (ageMin >= 6 || (c && c.stale)) ? '\n⚠ ' + (c && c.stale ? '서버가 마지막 정상 데이터를 대신 보내는 중' : '마지막 갱신 ' + ageMin + '분 전') : '';

        row.querySelectorAll('.nb-dlv-slot').forEach((slot, i) => {
            const btn = slot.querySelector('.nb-dlv-btn'), tm = slot.querySelector('.nb-dlv-time'), x = mine[i];
            let l1 = '배달 건 없음', l2 = '', time = '', fileName = '', title = '', kind = 'empty';
            if (note && i === 0) { l1 = note; kind = 'note'; }
            else if (x) {
                const p = dlvSplit(x), rs = dlvResolve(x), d = new Date(dlvKeyOf(x) * 1000), hm = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
                l1 = (rs ? '' : '⚠ ') + (p.site || p.robot || '(기체 정보 없음)'); l2 = p.site ? p.robot : '';   // 1줄 = 사이트, 2줄 = 기체명
                time = hm + ' 배달 건 - ' + me; fileName = dlvFileName(x, me); kind = 'item';
                title = dlvLabel(x) + '\n' + hm + ' 배정 · ' + (x.o ? '주문번호 ' + x.o : '주문번호 없음') + (x.run ? ' · 진행 중' : '') + '\n'
                    + (rs ? '기체번호: ' + rs.site + ' ' + rs.unit + ' (' + (DLV_HOW[rs.how] || rs.how) + ')' : '⚠ ROBOT_MAP 에서 기체번호를 못 찾아 슬랙 이름으로 만들었어요') + '\n→ ' + fileName + staleWarn;
            }
            btn.dataset.name = fileName; btn.title = title; btn.disabled = kind !== 'item';
            btn.classList.toggle('empty', kind === 'empty'); btn.classList.toggle('note', kind === 'note');
            tm.textContent = time; tm.style.display = time ? '' : 'none';
            if (btn.dataset.copied === '1') { btn.dataset.l1 = l1; btn.dataset.l2 = l2; return; }   // '복사됨' 표시 중이면 끝난 뒤 새 글자로 복원
            dlvMqStop(btn); dlvSetText(btn, l1, l2);
            if (btn.matches(':hover') && kind === 'item') dlvMqStart(btn);
        });
    }

    function dlvFlash(btn, ok) {
        if (btn._flashTimer) clearTimeout(btn._flashTimer);
        const e1 = btn.querySelector('.l1 .nb-dlv-txt'), e2 = btn.querySelector('.l2 .nb-dlv-txt');
        if (btn.dataset.copied !== '1') { btn.dataset.copied = '1'; btn.dataset.l1 = e1.textContent; btn.dataset.l2 = e2.textContent; }
        dlvMqStop(btn); btn.classList.add('copied'); btn.classList.toggle('fail', !ok); e1.textContent = ok ? '복사됨' : '복사 실패';
        btn._flashTimer = setTimeout(() => {
            btn.classList.remove('copied', 'fail'); btn.dataset.copied = '0'; btn._flashTimer = null;
            dlvSetText(btn, btn.dataset.l1 || '', btn.dataset.l2 || '');
            if (btn.matches(':hover') && !btn.disabled) dlvMqStart(btn);
        }, 1500);
    }
    async function dlvCopy(text) {
        try { await navigator.clipboard.writeText(text); return true; } catch (e) { /* 아래 폴백 */ }
        try {   // 클립보드 권한이 막힌 환경 폴백
            const ta = document.createElement('textarea'); ta.value = text; ta.style.cssText = 'position:fixed;opacity:0;left:-9999px;';
            document.body.appendChild(ta); ta.select(); const ok = document.execCommand('copy'); ta.remove(); return !!ok;
        } catch (e) { return false; }
    }

    function dlvMount(card) {
        _dlvCard = card;
        const row = card.querySelector('#nbDlvRow');
        if (!row) return;
        row.addEventListener('click', async (e) => {
            const btn = e.target.closest('.nb-dlv-btn');
            if (!btn || btn.disabled || !btn.dataset.name) return;
            dlvFlash(btn, await dlvCopy(btn.dataset.name));
        });
        row.querySelectorAll('.nb-dlv-btn').forEach(btn => {
            btn.addEventListener('mouseenter', () => { if (!btn.disabled && btn.dataset.copied !== '1') dlvMqStart(btn); });
            btn.addEventListener('mouseleave', () => dlvMqStop(btn));
            btn.addEventListener('focus', () => { if (!btn.disabled && btn.dataset.copied !== '1') dlvMqStart(btn); });
            btn.addEventListener('blur', () => dlvMqStop(btn));
        });
        if (!_dlvTickTimer) {
            _dlvTickTimer = -1;                                          // (자리 표시: 아래 타이머가 시작되기 전에 또 만들어지지 않게)
            setTimeout(() => { _dlvTickTimer = setInterval(dlvTick, DLV_TICK_MS); }, Math.floor(Math.random() * DLV_TICK_MS));   // 확인 주기의 시작 위상을 탭마다 무작위로
            document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(dlvTick, Math.floor(Math.random() * 2000)); });   // 탭이 다시 보일 때도 0~2초 분산
            window.addEventListener('storage', e => { if (e.key === DLV_CACHE_KEY || e.key === 'neubie_user_name') dlvRender(); });   // 다른 탭이 새로 받았거나 이름이 바뀐 경우
        }
        // 패널을 연 직후: 화면은 예전처럼 바로(50ms) 그리고, 서버 조회 확인만 무작위로 살짝 미룬다 — 교대 시간에 여러 명이 같은 초에 열어도 한꺼번에 몰리지 않게.
        // 받아 둔 데이터가 있으면 0~3초, 없으면(그날 첫 조회라 '불러오는 중…') 0~0.8초만 미룬다. 캐시가 신선하면 어차피 네트워크는 쓰지 않는다.
        setTimeout(dlvRender, 50);
        const c0 = dlvReadCache(), hadCache = !!(c0 && c0.date === dlvOpDate() && Array.isArray(c0.items));
        setTimeout(dlvTick, 50 + Math.floor(Math.random() * (hadCache ? 3000 : 800)));
    }

    // 콘솔에서 nbDlvDiag() — 받아 둔 오늘 배달 전체(내 것만이 아니라 모두)가 ROBOT_MAP 에 어떻게 연결되는지 표로 보여 준다. '못 찾음'만 ROBOT_MAP 에 보강하면 된다.
    window.nbDlvDiag = function () {
        const c = dlvReadCache();
        if (!c || !Array.isArray(c.items)) { console.log('[내 배달] 받아 둔 데이터가 없습니다. 패널을 연 채로 잠시 기다린 뒤 다시 실행하세요.'); return null; }
        const rows = c.items.map(x => { const r = dlvResolve(x); return { 슬랙사이트: x.s, 슬랙기체명: x.r, 링크id: x.i || '-', 수행자: x.p || '-', 결과: r ? r.site + ' ' + r.unit : '❌ 못 찾음', 방식: r ? (DLV_HOW[r.how] || r.how) : '-' }; });
        console.table(rows);
        const miss = [...new Set(rows.filter(r => r.방식 === '-').map(r => r.슬랙사이트 + '  |  ' + r.슬랙기체명))];
        console.log('[내 배달] 오늘 ' + rows.length + '건 중 못 찾은 기체 ' + miss.length + '종' + (miss.length ? ' — ROBOT_MAP 해당 줄에 slack: \'슬랙기체명\' 을 추가하세요:\n  ' + miss.join('\n  ') : ' ✔'));
        return rows;
    };
    window.nbDlvRefresh = dlvRender;                                    // 이름 변경 등 외부에서 다시 그리라고 부를 때 (변화 없으면 아무 일도 안 함)

    /* ============================================================
        SECTION 7. 스마트 네이밍 엔진 카드
       ============================================================ */
    function createNamingCard() {
        const isWknd = isWeekend();
        const T = getNbTheme();
        // 라이트모드에서도 다크 전용 색이 그대로 남아있던 문제 — 입력칸/버튼을 테마에 맞게 분기
        // (순백색은 너무 튀어서, 크림톤과는 구분되는 차분한 아이보리 톤을 사용)
        const fieldBg = T.field;
        const fieldBorder = T.isDark ? '#4a3a7a' : T.line;
        const fieldText = T.isDark ? '#fff' : T.text;
        const neutralBtnBg = T.neutralBg;
        const neutralBtnBorder = T.isDark ? '#4a3a7a' : T.line;
        const neutralBtnText = T.isDark ? '#e8dcfa' : T.text;
        const neutralBtnHoverBg = T.isDark ? '#3d2d68' : HOVER_ACCENT;
        const neutralBtnHoverBorder = T.isDark ? '#6a4aa3' : HOVER_ACCENT;
        const neutralBtnHoverText = T.isDark ? neutralBtnText : '#fff';
        // 다중 모니터링 / 배송·순찰 띠띠 전용 호버 — 온오프 토글과 동일한 그린, 다크/라이트 공통
        const subBtnHoverBg = GREEN_HOVER;
        const subBtnHoverBorder = GREEN_HOVER;
        const subBtnHoverText = '#04332f';
        const card = document.createElement('div');
        card.id = 'namingSection';
        card.style.cssText = `
            display:flex; flex-direction:column; height:100%; min-width:0; box-sizing:border-box; padding:10px 12px; border-radius:18px;
            border:1px solid transparent; background:${rainbowBg(T.card)}; box-shadow:${T.cardShadow};
        `;

        const history = JSON.parse(localStorage.getItem('neubie_robot_history') || '[]');
        let dropdownOptions = history.map(h => {
            const info = ROBOT_MAP[h.id] || { site: "미등록", unit: "#" + h.id };
            return `<option value="${h.id}">${info.site} ${info.unit}</option>`;
        }).join('');

        // 복사 효과 공통 함수
        // resetBg/resetColor를 명시적으로 받는 이유: getComputedStyle로 "클릭 시점"의 색을
        // 읽으면, 클릭이라는 행위 자체가 마우스가 버튼 위에 있어야만 가능하므로 항상
        // :hover 상태의 색(.sub-btn 버튼들은 초록)을 "원래 색"으로 잘못 캡처하게 됨.
        // 그 값을 인라인 스타일로 복원하면 인라인이 CSS보다 우선이라 hover가 끝나도
        // 계속 초록으로 고정되는 버그가 있었음 — 그래서 실제 평상시 색을 파라미터로 직접 넘김.
        const COPY_SUCCESS_COLOR = HOVER_ACCENT; // 알림 테스트 호버와 동일한 블루톤
        const COPY_SUCCESS_TEXT = '#fff';
        const applyCopyEffect = (btn, resetBg, resetColor) => {
            btn = (btn && btn.closest && btn.closest('button')) || btn;   // 버튼 안쪽 글자(span)를 눌러도 버튼에 적용
            if (btn._copyEffectTimer) clearTimeout(btn._copyEffectTimer);

            if (btn.dataset.copyEffectActive !== 'true') {
                btn.dataset.copyOriginalText = btn.innerHTML;   // 두 줄 라벨(이름+보조줄)도 그대로 복원되도록 HTML 로 보관
                btn.dataset.copyEffectActive = 'true';
            }

            btn.textContent = '복사됨';
            btn.style.background = COPY_SUCCESS_COLOR;
            btn.style.color = COPY_SUCCESS_TEXT;

            btn._copyEffectTimer = setTimeout(() => {
                btn.innerHTML = btn.dataset.copyOriginalText;
                btn.style.background = resetBg;
                btn.style.color = resetColor;
                btn.dataset.copyEffectActive = 'false';
                btn._copyEffectTimer = null;
            }, 1500);
        };

        // ── 부산 국립과학관 배송/순찰 띠띠 설정 ──
        const TTIDDI_CONFIG = {
            site: '부산 국립과학관',
            units: { delivery: '#171', patrol: '#170' },  
            deliveryActive: true   // ← 배송 띠띠 기체 입고 중이면 false, 복귀하면 true로 한 글자만 바꾸면 끝
        };

        // 버튼에 표기할 '유효 시간대' — 실제 복사 시 쓰이는 getCalculatedTime()과 동일한 보정 로직
        const multiHourLabel = getFormattedHour(getCalculatedTime(10)) + '시';

        // 생성기 버튼 라벨: 이름(크게) + 보조줄(작게). 잠금/활성 색은 CSS(:disabled, 그룹 클래스)가 정한다.
        const nbTileHtml = (name, sub) => `<span class="nb-t1">${name}</span>${sub ? `<span class="nb-t2">${sub}</span>` : ''}`;
        const setTile = (btn, name, sub) => { btn.innerHTML = nbTileHtml(name, sub); };
        const missionKey = st => [st.canCopy, st.blink, st.name, st.sub].join('|');

        // 내 일일 업무에서 content 가 re 에 맞는 임무를 찾아 버튼 상태(복사 가능/점멸/라벨)를 계산한다.
        function computeMissionState(re, label) {
            const mine = (window.currentMyTasks || []).filter(t => t && re.test(String(t.content || '')));
            if (!mine.length) return { canCopy: false, blink: false, name: label, sub: '임무 없음' };

            const now = new Date();
            const nowMin = now.getHours() * 60 + now.getMinutes();
            const rel = m => (((m - 420) % 1440) + 1440) % 1440;   // 07시 기준 상대 분 (자정 전후 역전 방지)
            const nowRel = rel(nowMin);
            const items = [];
            mine.forEach(t => {
                const c = String(t.content || ''), r = String(t.rawTime || t.time || '');
                let times = c.match(/\d{2}:\d{2}/g) || r.match(/\d{2}:\d{2}/g);
                if (!times) { const h = /(\d{1,2})\s*시/.exec(c); if (h) times = [String(h[1]).padStart(2, '0') + ':00']; }
                if (!times) return;
                const [sh, sm] = times[0].split(':').map(Number);
                const sMin = sh * 60 + sm;
                let dur = 60;   // 종료 시각이 안 적혀 있으면 1시간
                if (times.length > 1) { const [eh, em] = times[times.length - 1].split(':').map(Number); dur = ((eh * 60 + em - sMin + 1440) % 1440) || 60; }
                const s = rel(sMin);
                items.push({ sMin, hh: String(sh).padStart(2, '0'), s, e: s + dur });
            });
            if (!items.length) return { canCopy: false, blink: false, name: label, sub: '임무 없음' };

            const active = items.find(i => nowRel >= i.s && nowRel < i.e);
            const started = items.filter(i => i.s <= nowRel).sort((a, b) => b.s - a.s)[0];
            const pick = active || started;
            if (!pick) {   // 오늘 임무가 아직 하나도 시작 전
                const next = items.slice().sort((a, b) => a.s - b.s)[0];
                return { canCopy: false, blink: false, name: label, sub: `${next.hh}시 예정` };
            }
            const date = new Date();
            if (pick.sMin > nowMin) date.setDate(date.getDate() - 1);   // 어제 밤 임무를 자정 넘어 보는 경우
            return { canCopy: true, blink: !!active, name: label, sub: `${pick.hh}시 임무`, hh: pick.hh, date };
        }
        // ── 강남구청 1호기 임무 버튼 ──
        // 내 일일 업무에 '14:00~15:00 강남구 영동대로 (강남구청 1호기) - 1:1 관제 주행' 이 있을 때만 활성, 현재 시간대면 점멸.
        //  · 다른 점: 임무가 '1+1=2시간' 단위로 배정돼 번호가 2시간 이어진다. Worker 는 시작 시각(08·13·17시) 키 하나에만 번호를 올리므로
        //    내 시각이 둘째 시간(09·14·18시)이면 한 시간 앞 키를 찾아 같은 번호를 쓴다. (파일명의 시각은 내 업무 시각 그대로)
        //  · 번호를 못 찾으면 번호 없이 복사한다.
        const GANGNAM_CONFIG = { site: '강남구 영동대로', unit: '#324' };

        const GN_TASK_RE = /강남구청|강남구\s*영동대로/;
        const GN_TASK_URLS = [
            'https://raw.githubusercontent.com/ubase00070/monitoring_data_vault/main/gangnam_task.json',
            'https://patrol-watch-worker.ubase00070.workers.dev/gangnam'
        ];
        window.__gnNo = window.__gnNo || {};   // { 내 시각 키: { no, at } }
        function gnKeys(date, hh) {   // [내 시각 키, 한 시간 앞 키] 예: 20261120_14 → ['20261120_14', '20261120_13']
            const d = new Date(date.getFullYear(), date.getMonth(), date.getDate(), parseInt(hh, 10));
            const p = new Date(d.getTime() - 3600 * 1000);
            const k = x => `${getFormattedDate(x)}_${getFormattedHour(x)}`;
            return [k(d), k(p)];
        }
        function gnCachedNo(keys) {
            const c = window.__gnNo[keys[0]];
            return (c && c.no && Date.now() - c.at < 30 * 60 * 1000) ? c.no : '';
        }
        async function gnFetchNo(keys) {
            for (const url of GN_TASK_URLS) {
                const ctrl = new AbortController(), to = setTimeout(() => ctrl.abort(), 2000);
                try {
                    const r = await fetch(url + '?t=' + Date.now(), { cache: 'no-store', signal: ctrl.signal });
                    if (!r.ok) continue;
                    const j = await r.json();
                    const no = keys.map(k => j && j.tasks && j.tasks[k] && j.tasks[k].task_no).find(Boolean);
                    if (no) { window.__gnNo[keys[0]] = { no: String(no), at: Date.now() }; return String(no); }
                } catch (e) { /* 다음 주소로 */ }
                finally { clearTimeout(to); }
            }
            return '';
        }
        function gnPrefetch() {
            try {
                const s = computeGangnamState();
                if (!s.canCopy) return;
                const keys = gnKeys(s.date, s.hh);
                if (!gnCachedNo(keys)) gnFetchNo(keys);
            } catch (e) { /* 미리 받기 실패는 무시 */ }
        }
        function computeGangnamState() { return computeMissionState(GN_TASK_RE, '강남구청'); }
        const gnState = computeGangnamState();

        // ── 배송/순찰 띠띠 버튼 상태 계산 (휴관 여부 + 09~18시 시간대 잠금) ──
        // 카드 최초 렌더링과, syncTasksFromServer가 도는 매분 주기적 동기화 양쪽에서 재사용.
        // 휴관일이면 시간 표기 없이 항상 '(휴관)'만 붙고, 시간대와 무관하게 항상 잠긴다.
        // 개관일이면 09~18시에만 '(##시)'와 함께 풀리고, 그 외엔 잠긴다.
        function computeTiddiButtonState() {
            // GAS 쪽에서 담당자란에 '휴무'가 적힌 행은 daily_tasks.json에 아예 안 실리므로,
            // 오늘자 전체 업무 목록에 '국립과학관' 업무가 하나도 없으면 휴관으로 판단한다.
            // 요일을 하드코딩하지 않아 대체공휴일로 휴관일이 밀려도 자동으로 맞게 반영됨.
            // (window.currentAllTasks가 아직 로드 전이면 섣불리 '휴관'으로 단정하지 않음)
            const isClosed = Array.isArray(window.currentAllTasks)
                && !window.currentAllTasks.some(t => t.content && t.content.includes('국립과학관'));
            const hourNow = new Date().getHours();
            const isActive = !isClosed && hourNow >= 9 && hourNow < 18;
            const hourLabel = getFormattedHour(getCalculatedTime(10)) + '시';
            const sub = isClosed ? '휴관' : (isActive ? hourLabel : '09~18시');   // 두 줄 표기: '과학관' / '14시' (잠겨 있을 땐 이용 시간대 안내)
            return { isClosed, isActive, name: '과학관', sub };
        }

        const tiddiState = computeTiddiButtonState();
        const isTiddiActive = tiddiState.isActive;

        // 매분 syncTasksFromServer가 돌 때 같이 호출되어, 새로고침 없이도 09시 진입/이탈이나
        // 휴관 여부 변화를 그때그때 버튼에 반영한다. (패널이 닫혀있으면 btnCombined가 없어
        // 조용히 아무 일도 하지 않음)
        // 다만 매분 호출되긴 해도, 계산 결과가 직전과 동일하면 DOM은 아예 건드리지 않는다
        // (상태가 실제로 바뀌는 순간 — 09시/18시 경계, 휴관 상태 전환 — 에만 실제로 갱신됨).
        window.syncTiddiButtonState = function() {
            const btn = document.getElementById('btnCombined');
            if (!btn) return;
            const s = computeTiddiButtonState();
            if (btn.dataset.copyEffectActive === 'true') return;   // '복사됨' 표시 중엔 다음 틱에
            const stateKey = s.isActive + '|' + s.name + '|' + s.sub;
            if (window._nbLastTiddiStateKey === stateKey) return; // 변화 없음 → 스킵
            window._nbLastTiddiStateKey = stateKey;

            btn.disabled = !s.isActive;   // 잠금 색은 CSS(:disabled)가 처리
            setTile(btn, s.name, s.sub);
        };

        // 매분 업무 동기화 때 같이 호출 — 임무 시작/종료 경계에서 점멸/잠금/라벨을 갱신 (변화 없으면 DOM 안 건드림)
        function syncMissionButton(id, compute) {
            const btn = document.getElementById(id);
            if (!btn) return;
            if (btn.dataset.copyEffectActive === 'true') return;   // '복사됨' 표시 중엔 다음 틱에
            const s = compute();
            const key = missionKey(s);
            if (btn.dataset.ywKey === key) return;
            btn.dataset.ywKey = key;

            btn.disabled = !s.canCopy;   // 잠금 색은 CSS(:disabled)가 처리
            btn.classList.toggle('nb-yw-blink', s.blink);
            setTile(btn, s.name, s.sub);
        }
        window.syncGangnamButtonState = function() { syncMissionButton('btnGangnam', computeGangnamState); };

        card.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:8px; flex:none;">
                <span style="display:flex; align-items:center; gap:7px; font-size:15px; color:${T.text}; font-weight:800; white-space:nowrap;">${nbIcon('tag', 17, '#0e7490')}영상 파일명 생성기</span>
                <button id="openDriveTodayBtn" style="display:inline-flex; align-items:center; gap:6px; background:${neutralBtnBg}; color:${neutralBtnText}; border:1px solid ${neutralBtnBorder}; padding:0 14px; height:32px; box-sizing:border-box; border-radius:8px; font-size:14px; font-weight:800; cursor:pointer; white-space:nowrap;">${nbIcon('folder', 17)}구글 영상 드라이브</button>
            </div>
            <div style="display:grid; grid-template-columns:150px minmax(0,1fr); gap:10px; flex:1; min-height:0;">
                <div id="nbDlvRow">
                    ${[0, 1, 2].map(i => `<div class="nb-dlv-slot" data-slot="${i}"><button type="button" class="nb-dlv-btn empty" disabled><span class="nb-dlv-ln l1"><span class="nb-dlv-txt"></span></span><span class="nb-dlv-ln l2"><span class="nb-dlv-txt"></span></span></button><span class="nb-dlv-time" style="display:none"></span></div>`).join('')}
                </div>
                <div style="display:flex; flex-direction:column; gap:6px; min-width:0; min-height:0; padding-top:10px; box-sizing:border-box;">
                    <div class="nb-row" style="display:flex; gap:0; min-width:0;">
                        <button id="btnMulti" class="sub-btn nb-g nb-g-lav" style="flex:77; min-width:0; border-top-right-radius:0; border-bottom-right-radius:0;">${nbTileHtml('다중 모니터링', multiHourLabel)}</button>
                        <button id="btnMultiSub" class="sub-btn nb-g nb-g-lav" style="flex:23; min-width:0; border-top-left-radius:0; border-bottom-left-radius:0; margin-left:-2px;">${nbTileHtml('서브', multiHourLabel)}</button>
                    </div>
                    <div class="nb-row" style="display:flex; gap:0; min-width:0;">
                        <button id="btnCombined" class="sub-btn nb-g nb-g-mint" ${isTiddiActive ? '' : 'disabled'} style="flex:1; min-width:0; border-top-right-radius:0; border-bottom-right-radius:0;">${nbTileHtml(tiddiState.name, tiddiState.sub)}</button>
                        <button id="btnGangnam" class="sub-btn nb-g nb-g-mint${gnState.blink ? ' nb-yw-blink' : ''}" ${gnState.canCopy ? '' : 'disabled'} data-yw-key="${missionKey(gnState)}" style="flex:1; min-width:0; border-top-left-radius:0; border-bottom-left-radius:0; margin-left:-2px;">${nbTileHtml(gnState.name, gnState.sub)}</button>
                    </div>
                    <div class="nb-row" style="display:flex; gap:0; min-width:0;">
                        <button id="btnEmpty1" class="sub-btn nb-g nb-g-mint" disabled style="flex:1; min-width:0; border-top-right-radius:0; border-bottom-right-radius:0;">${nbTileHtml(' - ', '')}</button>
                        <button id="btnEmpty2" class="sub-btn nb-g nb-g-mint" disabled style="flex:1; min-width:0; border-top-left-radius:0; border-bottom-left-radius:0; margin-left:-2px;">${nbTileHtml(' - ', '')}</button>
                    </div>
                    <div style="height:1px; background:${T.border}; flex:none; margin:1px 0;"></div>
                    <div style="display:flex; gap:5px; min-width:0; flex:none; height:32px;">
                        <div style="position:relative; flex:2; min-width:0;">
                            <select id="robotSelector" style="width:100%; height:100%; background:${fieldBg}; color:${fieldText}; border:1px solid ${fieldBorder}; border-radius:6px; font-size:13px; font-weight:bold; padding:0 18px 0 8px; box-sizing:border-box; appearance:none; -webkit-appearance:none; -moz-appearance:none; text-overflow:ellipsis;">
                                ${dropdownOptions || '<option>최근 배달 기체 미감지</option>'}
                            </select>
                            <span style="position:absolute; right:6px; top:50%; transform:translateY(-50%); pointer-events:none; color:#aaa; font-size:11px;">▾</span>
                        </div>
                        <input type="text" id="taskInput" placeholder="주문번호" style="flex:1; min-width:0; background:${fieldBg}; color:${fieldText}; border:1px solid ${fieldBorder}; padding:0 8px; border-radius:6px; font-size:13px; font-weight:bold; height:100%; box-sizing:border-box;">
                        <button id="copyFileName" style="width:58px; flex-shrink:0; background:${EMERALD}; color:white; border:none; padding:0; border-radius:6px; cursor:pointer; font-weight:bold; font-size:14px; white-space:nowrap; height:100%; box-sizing:border-box;">복사</button>
                    </div>
                </div>
            </div>
        `;

        let btnStyleTag = document.getElementById('naming-btn-style');
        if (!btnStyleTag) {
            btnStyleTag = document.createElement('style');
            btnStyleTag.id = 'naming-btn-style';
            document.head.appendChild(btnStyleTag);
        }
        // 생성기 버튼 그룹색: 다중/서브=보라, 과학관·강남구청=민트, 잠금/빈 버튼(:disabled)=회색 — 왼쪽 색 띠 + 이름(크게)/보조줄(작게)
        const NBG = T.isDark ? {
            lav:   { bg: 'rgba(180,140,255,0.17)', bd: '#6f4fb0', n: '#eadfff', s: '#bfa6f0', bar: '#a47cf0' },
            mint:  { bg: 'rgba(74,222,128,0.14)',  bd: '#2f8f58', n: '#cdf6dd', s: '#88dba8', bar: '#4ade80' },
            lock:  { bg: '#2e2342',                bd: '#45356a', n: '#bcb0cc', s: '#9d90b0', bar: '#5a4a7c' },
        } : {
            lav:   { bg: '#ece0f7', bd: '#bea3df', n: '#3a1f66', s: '#5e4590', bar: '#8a64cf' },
            mint:  { bg: '#dcefdd', bd: '#8cc79a', n: '#12401f', s: '#2f6a40', bar: '#3a9a5a' },
            lock:  { bg: '#eee6df', bd: '#d6c9be', n: '#5a4f58', s: '#685c66', bar: '#b9aeb4' },
        };
        const nbTileCss = Object.keys(NBG).filter(k => k !== 'lock').map(k => `.sub-btn.nb-g-${k} { --g-bg:${NBG[k].bg}; --g-bd:${NBG[k].bd}; --g-n:${NBG[k].n}; --g-s:${NBG[k].s}; --g-bar:${NBG[k].bar}; }`).join(' ')
            + ` .sub-btn.nb-g { position:relative; display:flex; flex-direction:column; align-items:center; justify-content:center; padding:0 3px 0 8px; background:var(--g-bg); border:2px solid var(--g-bd); color:var(--g-n); }`
            + ` .sub-btn.nb-g::before { content:''; position:absolute; left:0; top:0; bottom:0; width:5px; background:var(--g-bar); }`
            + ` .nb-t1 { max-width:100%; font-size:15.5px; font-weight:900; line-height:1.15; color:var(--g-n); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }`
            + ` .nb-t2 { max-width:100%; margin-top:3px; font-size:11.5px; font-weight:700; line-height:1.15; color:var(--g-s); white-space:nowrap; }`
            + ` .sub-btn.nb-g:hover:not(:disabled) { background:var(--g-bg); color:var(--g-n); filter:brightness(${T.isDark ? 1.25 : 0.94}); }`
            + ` .sub-btn.nb-g:disabled { background:${NBG.lock.bg}; border-color:${NBG.lock.bd}; color:${NBG.lock.n}; cursor:not-allowed; }`
            + ` .sub-btn.nb-g:disabled::before { background:${NBG.lock.bar}; }`
            + ` .sub-btn.nb-g:disabled .nb-t1 { color:${NBG.lock.n}; } .sub-btn.nb-g:disabled .nb-t2 { color:${NBG.lock.s}; }`;
        btnStyleTag.textContent = `.sub-btn { height:43px; background:${rainbowBg(neutralBtnBg)}; color:${neutralBtnText}; border:2px solid transparent; padding:0 4px; border-radius:10px; font-size:14px; font-weight:bold; cursor:pointer; flex:1; min-width:0; box-sizing:border-box; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; transition:0.2s; } .sub-btn:hover:not(:disabled) { background:${rainbowBg(subBtnHoverBg)}; color:${subBtnHoverText}; } @keyframes nbYwBlink { 0%, 100% { box-shadow:0 0 0 2px rgba(239,68,68,.95), 0 0 9px 1px rgba(239,68,68,.5); } 50% { box-shadow:0 0 0 2px rgba(239,68,68,.12), 0 0 0 0 rgba(239,68,68,0); } } .sub-btn.nb-yw-blink { position:relative; z-index:1; animation:nbYwBlink 1.5s ease-in-out infinite; } .nb-row { flex:1 1 0; min-height:36px; } .nb-row > .sub-btn { height:auto; } ${nbTileCss}`;

        // ── 내 최근 배달 3버튼 (SECTION 6-1) — 테마 색은 다른 버튼들과 같은 값을 쓴다 ──
        let dlvStyleTag = document.getElementById('naming-dlv-style');
        if (!dlvStyleTag) { dlvStyleTag = document.createElement('style'); dlvStyleTag.id = 'naming-dlv-style'; document.head.appendChild(dlvStyleTag); }
        dlvStyleTag.textContent = dlvBuildCss({ text: neutralBtnText, border: neutralBtnBorder, hoverBg: subBtnHoverBg, hoverText: subBtnHoverText, card: T.card, accent: HOVER_ACCENT,
            fill: T.isDark ? '#3a4a43' : '#eaf1df', timeText: T.isDark ? '#6ee7b7' : '#047857' });   // 연한 그린 기운이 도는 바탕 + 시각 글자색
        dlvMount(card);

        setTimeout(() => {
			// 영상 드라이브 열기 → 오늘 날짜 폴더로 이동 (없으면 루트 폴더로 폴백)
            const openDriveBtn = card.querySelector('#openDriveTodayBtn');
            if (openDriveBtn) {
                openDriveBtn.onmouseenter = () => {
                    openDriveBtn.style.background = subBtnHoverBg;
                    openDriveBtn.style.borderColor = subBtnHoverBorder;
                    openDriveBtn.style.color = subBtnHoverText;
                };
                openDriveBtn.onmouseleave = () => {
                    openDriveBtn.style.background = neutralBtnBg;
                    openDriveBtn.style.borderColor = neutralBtnBorder;
                    openDriveBtn.style.color = neutralBtnText;
                };
                openDriveBtn.onclick = async () => {
                    const ROOT_FOLDER_URL = 'https://drive.google.com/drive/folders/0AJPzAP1RZ6FhUk9PVA';
                    const todayStr = getFormattedDate(new Date()); // 예: "20260721"

                    let targetUrl = ROOT_FOLDER_URL;

                    try {
                        const res = await fetch('https://multimonitoring.vercel.app/api/drive');
                        const data = await res.json();
                        if (data?.folders?.[todayStr]) {
                            targetUrl = data.folders[todayStr];
                        } else if (data?.root) {
                            targetUrl = data.root; // 오늘자 폴더 없으면 루트로 폴백
                        }
                    } catch (e) {
                        console.warn('[영상 드라이브] 폴더 정보 조회 실패 → 루트로 이동:', e);
                    }

                    window.open(targetUrl, '_blank');
                };
            }
			
            // 개별 기체 파일명 복사
            const copyBtn = card.querySelector('#copyFileName');
            if (copyBtn) {
                copyBtn.onclick = (e) => {
                    const robotId = card.querySelector('#robotSelector').value;
                    const taskRaw = card.querySelector('#taskInput').value.trim();
                    const taskNo = taskRaw ? "_#" + taskRaw : "";
                    const info = ROBOT_MAP[robotId] || { site: "알수없음", unit: "#000" };
                    const time = new Date();
                    const myName = localStorage.getItem('neubie_user_name') || '';
					const finalName = `${getFormattedDate(time)}_${getFormattedHour(time)}_${info.site}_${info.unit}${taskNo}${myName ? '_' + myName : ''}`;
                    navigator.clipboard.writeText(finalName);
                    applyCopyEffect(e.target, EMERALD, 'white');
                };
            }

            // 다중 모니터링 버튼
            const multiBtn = card.querySelector('#btnMulti');
            if (multiBtn) {
                multiBtn.onclick = (e) => {
                    const time = getCalculatedTime(10); 
                    const myName = localStorage.getItem('neubie_user_name') || '';
					const finalName = `${getFormattedDate(time)}_${getFormattedHour(time)}_다중모니터링${myName ? '_' + myName : ''}`;
                    navigator.clipboard.writeText(finalName);
                    applyCopyEffect(e.target, '', '');
                };
            }

            // 서브 모니터링 버튼 — 다중 모니터링과 완전히 동일한 로직, 복사되는 텍스트만 "서브모니터링"
            const multiSubBtn = card.querySelector('#btnMultiSub');
            if (multiSubBtn) {
                multiSubBtn.onclick = (e) => {
                    const time = getCalculatedTime(10);
                    const myName = localStorage.getItem('neubie_user_name') || '';
					const finalName = `${getFormattedDate(time)}_${getFormattedHour(time)}_서브모니터링${myName ? '_' + myName : ''}`;
                    navigator.clipboard.writeText(finalName);
                    applyCopyEffect(e.target, '', '');
                };
            }

            // 배송/순찰 띠띠 버튼
            const combinedBtn = card.querySelector('#btnCombined');
			if (combinedBtn) combinedBtn.onclick = (e) => {
				const time = getCalculatedTime(10);
				const myName = localStorage.getItem('neubie_user_name') || '';
				const unitsText = TTIDDI_CONFIG.deliveryActive
					? `${TTIDDI_CONFIG.units.delivery}, ${TTIDDI_CONFIG.units.patrol}`
					: TTIDDI_CONFIG.units.patrol;
				const finalName = `${getFormattedDate(time)}_${getFormattedHour(time)}_${TTIDDI_CONFIG.site}_${unitsText}${myName ? '_' + myName : ''}`;
				navigator.clipboard.writeText(finalName);
				applyCopyEffect(e.target, '', '');
			};

            // 강남구청 버튼 — 내 강남구청 임무 시각 기준: 20261120_08_강남구 영동대로_#324_#123456_홍길동
            //  (번호는 2시간 임무의 시작 시각 키에서 가져온다 — gnKeys 참고)
            const gnBtn = card.querySelector('#btnGangnam');
            if (gnBtn) {
                gnBtn.onmouseenter = gnPrefetch;
                gnPrefetch();   // 카드가 그려질 때 미리 받아 둠
                gnBtn.onclick = async (e) => {
                    const s = computeGangnamState();   // 클릭 시점 기준으로 다시 계산
                    if (!s.canCopy) return;
                    const myName = localStorage.getItem('neubie_user_name') || '';
                    const keys = gnKeys(s.date, s.hh);
                    let no = gnCachedNo(keys);
                    if (!no) {   // 아직 못 받았으면 최대 2.5초만 기다림 — 못 찾으면 번호 없이 복사
                        try { no = await Promise.race([gnFetchNo(keys), new Promise(r => setTimeout(() => r(''), 2500))]); } catch (err) { no = ''; }
                    }
                    const finalName = `${keys[0]}_${GANGNAM_CONFIG.site}_${GANGNAM_CONFIG.unit}${no ? '_#' + no : ''}${myName ? '_' + myName : ''}`;
                    navigator.clipboard.writeText(finalName);
                    applyCopyEffect(e.target, '', '');
                };
            }


        }, 10);

        return card;
    }

    /* ============================================================
        SECTION 8. 대시보드 및 초기화
       ============================================================ */
    // ── 헤더 장식: 골든아워 하늘 + 해 + 눈 덮인 전나무 + 처마 전구 줄 (정적 SVG 1개 · 애니메이션/타이머 없음, 테마별 1회 생성 후 재사용) ──
    const _nbDecorCache = {};
    function _nbRng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
    const _f1 = n => n.toFixed(1);
    function _nbStar4(x, y, s, c) { return `<path d="M${_f1(x)} ${_f1(y - s)}Q${_f1(x)} ${_f1(y)} ${_f1(x + s)} ${_f1(y)}Q${_f1(x)} ${_f1(y)} ${_f1(x)} ${_f1(y + s)}Q${_f1(x)} ${_f1(y)} ${_f1(x - s)} ${_f1(y)}Q${_f1(x)} ${_f1(y)} ${_f1(x)} ${_f1(y - s)}Z" fill="${c}"/>`; }
    // 가지가 아래로 처진 전나무 한 그루 (가지 윗면을 따라 눈이 쌓임). lights/star 가 있으면 가지 끝 전구/꼭대기 별
    function _nbFir(cx, h, col, snowCol, D, lights, star) {
        const rnd = _nbRng(Math.floor(cx) * 7 + h), base = 84, n = Math.max(4, Math.floor(h / 7.2)), top = base - h, dy = h / (n + 0.8), wm = h * 0.37, kk = Math.max(0.55, h / 58);
        let fills = '', snows = '', lamps = '';
        for (const sg of [1, -1]) {
            const R = []; for (let k = 0; k < n; k++) R.push(wm * (0.22 + 0.78 * Math.pow((k + 1) / n, 0.9)) * (0.86 + rnd() * 0.28));
            let d = `M${_f1(cx - sg * 0.8)} ${_f1(top)}`, prevT = null;
            for (let k = 0; k < n; k++) {
                const T = [cx + sg * R[k], top + (k + 1) * dy + dy * 0.15 * rnd()];
                let N, ctrl;
                if (k === 0) { N = [cx - sg * 0.8, top]; ctrl = [cx + sg * R[0] * 0.30, top + dy * 0.30]; }
                else {
                    N = [cx + sg * R[k - 1] * 0.30, top + k * dy + dy * 0.30];
                    d += `Q${_f1(cx + sg * R[k - 1] * 0.52)} ${_f1(prevT[1] + dy * 0.10)} ${_f1(N[0])} ${_f1(N[1])}`;
                    ctrl = [cx + sg * (R[k - 1] * 0.30 + (R[k] - R[k - 1] * 0.30) * 0.45), N[1] - dy * 0.02];
                }
                d += `Q${_f1(ctrl[0])} ${_f1(ctrl[1])} ${_f1(T[0])} ${_f1(T[1])}`;
                if (rnd() > 0.18) {   // 눈: 가지 윗면을 따라 끝으로 갈수록 두껍게 (몇몇 가지는 눈 없음)
                    const up = [], lo = [];
                    for (let i = 0; i <= 6; i++) {
                        const t = 0.12 + 0.88 * i / 6, u = 1 - t;
                        const x = u * u * N[0] + 2 * u * t * ctrl[0] + t * t * T[0], y = u * u * N[1] + 2 * u * t * ctrl[1] + t * t * T[1];
                        up.push([x, y]); lo.push([x - sg * 0.5 * kk, y + (0.35 + 2.0 * Math.pow(t, 1.3)) * kk * (0.7 + rnd() * 0.6)]);
                    }
                    let sd = `M${_f1(up[0][0])} ${_f1(up[0][1])}` + up.slice(1).map(q => `L${_f1(q[0])} ${_f1(q[1])}`).join('')
                        + `Q${_f1(T[0] + sg * 0.9 * kk)} ${_f1(T[1] + 1.8 * kk)} ${_f1(lo[6][0])} ${_f1(lo[6][1])}`;
                    for (let i = 6; i > 0; i--) sd += `Q${_f1((lo[i][0] + lo[i - 1][0]) / 2)} ${_f1((lo[i][1] + lo[i - 1][1]) / 2 + (0.5 + rnd() * 0.9) * kk)} ${_f1(lo[i - 1][0])} ${_f1(lo[i - 1][1])}`;
                    snows += `<path d="${sd}Z"/>`;
                }
                if (lights && rnd() > 0.5) {
                    const c = lights[(k + (sg > 0 ? 0 : 2)) % lights.length], px = T[0] - sg * 2.2, py = T[1] + 1.8;
                    lamps += `<circle cx="${_f1(px)}" cy="${_f1(py)}" r="4.2" fill="${c}" opacity="${D.dark ? .22 : 0}"/><circle cx="${_f1(px)}" cy="${_f1(py)}" r="1.9" fill="${c}"/>`;
                }
                prevT = T;
            }
            d += `L${_f1(cx - sg * 0.8)} ${base + 2}L${_f1(cx - sg * 0.8)} ${_f1(top)}Z`;
            fills += `<path d="${d}" fill="${col}"/>`;
        }
        let out = fills + `<g fill="${snowCol}" opacity=".95">${snows}</g>` + lamps;
        if (star) out += `<circle cx="${_f1(cx)}" cy="${_f1(top - 1)}" r="${D.dark ? 9 : 6}" fill="${star}" opacity="${D.dark ? .35 : .18}"/>` + _nbStar4(cx, top - 1, 5.5, star);
        return out;
    }
    function _nbBuildDecorSvg(T) {
        const D = Object.assign({ dark: T.isDark }, T.decor), W = 900, H = 110, rnd = _nbRng(15);
        let flakes = '';
        for (let i = 0; i < 30; i++) flakes += `<circle cx="${Math.floor(rnd() * W)}" cy="${Math.floor(rnd() * 70)}" r="${(1 + rnd() * 1.4).toFixed(1)}" fill="${D.flake}" opacity="${D.flakeOp}"/>`;
        let trees = '';
        [[465, 26], [620, 28], [700, 26]].forEach(([x, h]) => trees += _nbFir(x, h, D.far, D.snow, D));
        [[420, 36], [662, 36]].forEach(([x, h]) => trees += _nbFir(x, h, D.mid, D.snow, D));
        trees += _nbFir(328, 60, D.near, D.snow, D, D.bulbs, null) + _nbFir(560, 54, D.near, D.snow, D, D.bulbs, D.bulbs[0]);
        const yy = [24, 30, 26, 32, 26, 30, 24];
        let bulbs = '';
        for (let i = 0, x = 20; x < W; i++, x += 64) {
            const y = yy[i % 7] + (i % 2 ? 4 : 0), c = D.bulbs[i % 4];
            bulbs += `<circle cx="${x}" cy="${y + 8}" r="${D.bulbGlowR}" fill="${c}" opacity="${D.bulbGlow}"/><ellipse cx="${x}" cy="${y + 7}" rx="4.5" ry="6" fill="${c}"/><line x1="${x}" y1="${y - 4}" x2="${x}" y2="${y + 1}" stroke="${D.wire}" stroke-width="1.2"/>`;
        }
        return `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="position:absolute; right:0; bottom:-10px; display:block;">`
            + flakes
            + `<path d="M${390 - D.sunGlowR} 96A${D.sunGlowR} ${D.sunGlowR} 0 0 1 ${390 + D.sunGlowR} 96Z" fill="${D.sun}" opacity=".35"/><path d="M340 96A50 50 0 0 1 440 96Z" fill="${D.sun}"/>`
            + trees
            + `<path d="M0 80Q140 69 300 78T590 76T900 72V110H0Z" fill="${D.ridge}"/>`
            + `<path d="M0 14Q112 38 225 17T450 19T675 17T900 15" fill="none" stroke="${D.wire}" stroke-width="1.4" opacity=".7"/>`
            + bulbs + `</svg>`;
    }
    function buildViceDecor(T) {   // 이름 유지 (호출부 호환)
        const key = T.isDark ? 'd' : 'l';
        if (!_nbDecorCache[key]) _nbDecorCache[key] = _nbBuildDecorSvg(T);
        const wrap = document.createElement('div');
        wrap.setAttribute('aria-hidden', 'true');
        wrap.style.cssText = 'position:absolute; left:0; right:0; top:0; bottom:-1px; pointer-events:none; overflow:hidden;';   // 줌(0.95)으로 생기는 소수점 틈 방지
        wrap.innerHTML = _nbDecorCache[key];
        return wrap;
    }

    async function renderDashboard() {
        dashboard.innerHTML = '';
        const T = getNbTheme();
        dashboard.style.backgroundColor = T.bg;
        dashboard.style.color = T.text;
        dashboard.style.backgroundImage = `linear-gradient(180deg, ${T.bgTop}, ${T.bgBot}), ${CARD_LINE()}`;   // 골든아워: 위→아래 은은한 그라데이션 면 + 얇은 단색 외곽선
        dashboard.style.borderWidth = '1px';
        dashboard.style.boxShadow = T.shadow;
        dashboard.style.borderRadius = '22px';
        
        // 헤더 컨테이너 (제목 + 성명 입력창 + X 버튼 인라인 배치)
        const headerContainer = document.createElement('div');
        // 헤더 띠: 대시보드 패딩(15px)을 상쇄해 가장자리까지 붙인 석양 하늘 + 해 + 야자수
        headerContainer.style.cssText = `position:relative; overflow:hidden; display:flex; justify-content:space-between; align-items:flex-start; margin:-15px -15px 10px; padding:0 22px; height:96px; box-sizing:border-box; background:${T.band} no-repeat 0 0 / 100% calc(100% - 2px) ${T.decor.ridge};`;   // 맨 아래 2px 은 능선색으로 깔아 줌(0.95) 소수점 틈에 하늘색이 비치지 않게
        // 전역 CSS(#neubie-dashboard * { max-width:100% !important })가 음수 마진으로 넓힌 헤더 띠를 잘라내므로, 이 요소만 !important 로 예외 처리
        headerContainer.style.setProperty('max-width', 'calc(100% + 30px)', 'important');
        headerContainer.appendChild(buildViceDecor(T));

        const title = document.createElement('h2');
        title.textContent = '관제 도우미';
        title.style.cssText = `${T.titleCss} -webkit-background-clip:text; background-clip:text; -webkit-text-fill-color:transparent; color:transparent; font-size:21px; letter-spacing:0; flex:0 1 auto; width:fit-content; margin:0; font-weight:900; white-space:nowrap; min-width:0; overflow:hidden; text-overflow:ellipsis;`;

        // ── 패치노트 NEW 뱃지 제어 ──────────────────────────────────
		// 문자열을 넣으면 패치노트에 빨간 '`' 뱃지가 점멸하며 뜸.
		// 빈 문자열('')로 비우면 뱃지가 사라짐.
		const PATCH_NOTE_NEW_CONTENT = '';

        // ── 패치노트 내용 ──────────────────────────────────────
        // 아래 patchItems 배열에 버전별 내용을 추가하세요 (버튼 라벨의 날짜도 이 배열의
        // 맨 위(patchItems[0].date) 값을 그대로 가져다 쓰므로, 여기 날짜만 바꾸면 버튼도 같이 갱신됨)
        const patchItems = [
            {
                version: 'v1.1',
                date: '2026-12-17',
                items: [
					'주차 감지 리마인더 06:05',
					'리센츠/엘스/가평자이 미순찰 리마인더',
                    '영상 파일명 생성기: 본인 최근 배달 3건 자동 텍스트 버튼',
                    '다중 모니터링 자동 시작 최대 12대',
                    'D-PAD UP 커스텀 핫키(원격페이지: UP 1초 홀드 시 설정창/버튼 입력 시 적용)',
                    '다중 기체 삭제 시 기체명 표기, 모니터링 생성 모달 우측 고정',
                    '맵 최적화 속도 개선(Dot 제거, 비타겟 site 이동 반영)',
                    '다음 개입 요청 토글 자동 OFF',
                ]
            },
        ];
        const latestPatchShortDate = patchItems[0].date.slice(2).replace(/-/g, '.'); // '2026-08-29' → '26.08.29'

        const patchBtn = document.createElement('button');
        patchBtn.textContent = `패치노트`;
        patchBtn.title = '패치노트';
        patchBtn.style.cssText = `
			position:relative;
            background:${T.ctl}; border:1px solid ${T.hair}; color:${T.text};
            border-radius:7px; padding:0 10px; height:28px; box-sizing:border-box; cursor:pointer;
            font-size:14px; margin-left:6px; vertical-align:middle; white-space:nowrap; flex-shrink:0;
            transition:all 0.2s;
        `;
		
		if (PATCH_NOTE_NEW_CONTENT.trim()) {
			const newBadge = document.createElement('span');
			newBadge.textContent = 'NEW';
			newBadge.title = PATCH_NOTE_NEW_CONTENT; // 마우스 올리면 내용 미리보기(선택사항)
			newBadge.style.cssText = `
				position:absolute; top:-8px; right:-4px;
				background:#ef4444; color:#fff; font-size:9px; font-weight:bold;
				padding:1px 4px; border-radius:8px; line-height:1.4;
				pointer-events:none; white-space:nowrap;
				animation: neubie-blink 1.5s ease-in-out infinite;
			`;
			patchBtn.appendChild(newBadge);
		}
		
        patchBtn.onmouseenter = () => { patchBtn.style.borderColor=GREEN_HOVER; patchBtn.style.color=GREEN_HOVER; };
        patchBtn.onmouseleave = () => { patchBtn.style.borderColor=T.hair; patchBtn.style.color=T.text; };
        patchBtn.onclick = () => {
            // 이미 열려있으면(패치노트 버튼 재클릭) 닫기만 하고 종료 — X버튼 없이도 닫는 방법
            if (isSharedPopupOpen('patch')) {
                hideSharedPopup();
                return;
            }

            const patchBox = document.createElement('div');
            patchBox.style.cssText = `background:transparent; color:${T.text}; pointer-events:auto; width:100%; box-sizing:border-box;`;
            const patchClose = document.createElement('button');
            patchClose.textContent = '✕';
            patchClose.style.cssText = `
                position:absolute; top:6px; right:8px;
                background:transparent; border:none; color:#aaa;
                font-size:20px; cursor:pointer; padding:4px 8px; border-radius:6px;
            `;
            patchClose.onmouseenter = () => { patchClose.style.color = T.isDark ? '#fff' : '#000'; };
            patchClose.onmouseleave = () => { patchClose.style.color='#aaa'; };
            patchClose.onclick = () => hideSharedPopup();

            // patchItems는 위(버튼 라벨 생성 시점)에서 이미 선언됨 — 여기서는 그대로 재사용

            const patchContent = document.createElement('div');
            patchContent.style.cssText = "display:grid; gap:10px;";
            patchItems.forEach(patch => {
                const section = document.createElement('div');
                section.style.cssText = 'padding:2px 4px;';
                const versionRow = document.createElement('div');
                versionRow.style.cssText = "display:flex; align-items:center; gap:8px; margin-bottom:10px;";
                versionRow.innerHTML = `
                    <span style="font-size:15px; font-weight:bold; color:#60a5fa;">${patch.version}</span>
                    <span style="font-size:12px; color:#666;">${patch.date}</span>
                `;
                const itemList = document.createElement('ul');
                itemList.style.cssText = "margin:0; padding-left:18px; display:grid; gap:6px;";
                patch.items.forEach(item => {
                    const li = document.createElement('li');
                    li.textContent = item;
                    li.style.cssText = `font-size:13px; color:${T.text}; line-height:1.5;`;
                    itemList.appendChild(li);
                });
                section.appendChild(versionRow);
                section.appendChild(itemList);
                patchContent.appendChild(section);
            });

            patchBox.appendChild(patchClose);
            patchBox.appendChild(patchContent);
            showSharedPopup('patch', patchBox);
        };

        // 이름 입력 및 닫기 버튼 영역
        const nameArea = document.createElement('div');
        nameArea.style.cssText = `position:relative; z-index:1; display:flex; align-items:center; gap:8px; font-size:15px; color:${T.hdrText}; height:30px; margin-top:45px;`;   // 왼쪽(제목/패치노트/테마)과 같은 높이·같은 중심선
        const currentName = localStorage.getItem('neubie_user_name') || "";
        
        nameArea.innerHTML = `
            <span>성명:</span>
            <input type="text" id="inline-name-input" value="${currentName}" placeholder="이름"
                style="width:60px; border:1px solid ${T.line}; outline:none; height:28px; padding:0 6px; 
                    font-size:15px; font-weight:bold; color:${T.nameText}; background:${T.nameBg}; 
                    border-radius:10px; text-align:center; box-sizing:border-box;">
            <button id="all-close-btn" style="background:linear-gradient(135deg,#ff6b6b,#d6336c); color:white; border:none; border-radius:6px; width:28px; height:28px; cursor:pointer; font-weight:bold; display:flex; align-items:center; justify-content:center; font-size:14px; box-sizing:border-box; flex:none;">✕</button>
        `;

        // ── 다크/라이트 토글 (패치노트 옆, 누르면 이모지가 바뀜) ──
        const themeBtn = document.createElement('button');
        // 테마 토글: 흰/보라 테두리 알약 + 현재 모드는 색 칩(라이트=황금 해, 다크=보라 달)으로 강조, 반대쪽은 흐리게
        const _tgBorder = T.isDark ? 'rgba(255,255,255,0.7)' : '#6d4aa0';
        const _seg = (emoji, active) => `<span style="display:inline-flex; align-items:center; justify-content:center; width:26px; height:22px; border-radius:7px; font-size:14px; line-height:1; ${active ? 'background:' + (T.isDark ? '#7b5bd0' : '#ffd36a') + '; box-shadow:0 0 0 1px ' + (T.isDark ? 'rgba(255,255,255,0.35)' : 'rgba(109,74,160,0.45)') + ';' : 'opacity:0.55;'}">${emoji}</span>`;
        themeBtn.innerHTML = _seg('🌙', T.isDark) + _seg('☀️', !T.isDark);   // 두 이모지를 항상 함께 표시, 현재 모드가 강조됨
        themeBtn.title = T.isDark ? '다크 모드 (클릭: 라이트로 전환)' : '라이트 모드 (클릭: 다크로 전환)';
        themeBtn.setAttribute('aria-label', '테마 전환');
        themeBtn.style.cssText = `
            background:${T.isDark ? 'rgba(255,255,255,0.16)' : '#ffffff'}; border:1.5px solid ${_tgBorder}; color:${T.text};
            border-radius:9px; padding:0 3px; height:28px; box-sizing:border-box; cursor:pointer; flex-shrink:0; display:inline-flex; gap:2px; align-items:center;
            font-size:14px; line-height:1; margin-left:6px; vertical-align:middle;
            box-shadow:0 1px 3px rgba(0,0,0,0.25);
            transition:all 0.2s;
        `;
        themeBtn.onmouseenter = () => { themeBtn.style.borderColor = GREEN_HOVER; };
        themeBtn.onmouseleave = () => { themeBtn.style.borderColor = _tgBorder; };
        themeBtn.onclick = () => {
            localStorage.setItem('neubie_theme', T.isDark ? 'light' : 'dark');
            ['neubie-shared-popup', 'neubie-secret-overlay'].forEach(id => {
                const el = document.getElementById(id);
                if (el) el.remove();
            });
            renderDashboard();
        };

        const titleWrap = document.createElement('div');
        titleWrap.style.cssText = "position:relative; z-index:1; display:flex; align-items:center; gap:0; min-width:0; height:30px; margin-top:45px;";   // 전구 줄 아래, 능선 위 — 오른쪽(성명/X)과 같은 높이·같은 중심선
        titleWrap.appendChild(title);
        titleWrap.appendChild(patchBtn);
        titleWrap.appendChild(themeBtn);
        // DualSense 설정 버튼 — 다크/라이트 버튼 오른쪽. localStorage 에 저장된 사용자명이 NB_DS_USERS 에 있을 때만 보인다(다른 사람에게는 아예 만들지 않음).
        if (window.nbDsPanel && NB_DS_USERS.includes(String(localStorage.getItem('neubie_user_name') || '').trim())) {
            const dsBtn = document.createElement('button');
            dsBtn.type = 'button'; dsBtn.dataset.nbDsOpen = '1';
            dsBtn.innerHTML = nbIcon('gamepad', 17, T.isDark ? '#ffffff' : '#6d4aa0');
            dsBtn.title = 'DualSense 설정 (진동 · 트리거 · 터치패드)';
            dsBtn.setAttribute('aria-label', 'DualSense 설정');
            dsBtn.style.cssText = `
                background:${T.isDark ? 'rgba(255,255,255,0.16)' : '#ffffff'}; border:1.5px solid ${_tgBorder}; color:${T.text};
                border-radius:9px; padding:0 8px; height:28px; box-sizing:border-box; cursor:pointer; flex-shrink:0; display:inline-flex; align-items:center; justify-content:center;
                margin-left:6px; vertical-align:middle; box-shadow:0 1px 3px rgba(0,0,0,0.25); transition:all 0.2s;
            `;
            dsBtn.onmouseenter = () => { dsBtn.style.borderColor = GREEN_HOVER; };
            dsBtn.onmouseleave = () => { dsBtn.style.borderColor = _tgBorder; };
            dsBtn.onclick = () => { if (isSharedPopupOpen('ds-haptics')) hideSharedPopup(); else showSharedPopup('ds-haptics', window.nbDsPanel.build(T)); };
            titleWrap.appendChild(dsBtn);
        }


        const gamepadToggleUI = createToggleRow(nbIcon('gamepad', 19, '#0e7490'), FEATURE_SWITCH.hotkeys ? '패드 키변경/테스트' : '패드 키변경/테스트 (관리자 잠금)', !isDpadBindingOff(),
            (on) => {
                localStorage.setItem('neubie_dpad_binding', on ? 'on' : 'off');
            },
            () => {
                if (window.isSharedPopupOpen && window.isSharedPopupOpen('gamepad-menu')) {
                    window.hideSharedPopup();
                } else {
                    openGamepadMenuOverlay();
                }
            }
        );
        const gamepadBtn = gamepadToggleUI.row;
        if (!FEATURE_SWITCH.hotkeys) {   // 비상 스위치 OFF → 다중 도우미 토글과 같은 회색 잠금 표시
            gamepadToggleUI.input.disabled = true;
            gamepadBtn.style.opacity = '0.45'; gamepadBtn.style.filter = 'grayscale(1)'; gamepadBtn.style.cursor = 'not-allowed';
        }
        // 게임패드 가이드 오버레이(#gp-toggle)에서 토글해도 이 행이 즉시 반영되도록 전역 sync 함수 노출
        window.syncGamepadTile = () => {
            const on = !isDpadBindingOff();
            gamepadToggleUI.input.checked = on;
            gamepadToggleUI.applyVisual(on);
        };

        headerContainer.appendChild(titleWrap);
        headerContainer.appendChild(nameArea);
        dashboard.appendChild(headerContainer);

        makeDraggable(title, dashboard);   // 드래그는 제목 글자를 눌렀을 때만

        setTimeout(() => {
            const input = document.getElementById('inline-name-input');
            if (input) {
                input.onchange = async () => {
                    const newName = input.value.trim();

                    // 전체 근무자 명단(오늘 휴무자 포함)에 없는 이름이면 저장하지 않고
                    // 디폴트('사용자') 상태로 되돌림. 명단 조회 실패 시엔 검증을 건너뜀.
                    if (newName) {
                        const roster = await getStaffRoster();
                        if (roster && roster.size > 0 && !roster.has(newName)) {
                            input.style.borderColor = '#ef4444';
                            localStorage.removeItem('neubie_user_name');
                            syncTasksFromServer(true);
                            setTimeout(() => renderDashboard(), 350);
                            return;
                        }
                    }

                    localStorage.setItem('neubie_user_name', newName);
                    
                    // 이름 저장 시 현재 선택된 알림 시간도 강제로 한 번 더 저장
                    const intervalSelect = document.getElementById('remind-inline');
                    if (intervalSelect) {
                        localStorage.setItem('neubie_remind_int', intervalSelect.value);
                    }

                    syncTasksFromServer(true);
                    renderDashboard();
                };
            }

            const remindInline = document.getElementById('remind-inline');
            if (remindInline) {
                remindInline.onchange = (e) => {
                    localStorage.setItem('neubie_remind_int', e.target.value);
                };
            }

            // X 버튼 클릭 시 통합 종료 실행
            const closeBtn = document.getElementById('all-close-btn');
            if (closeBtn) closeBtn.onclick = closeAllPopups;
        }, 0);

        const list = document.createElement('div');
        list.id = 'dashboard-list';
        list.style.cssText = "display:flex; flex-direction:column; gap:10px; width:100%; box-sizing:border-box;";

        // 1. 일일 업무 카드 (좌) — 업무가 5개를 넘으면 카드 '안에서' 스크롤되어 아래 영역을 밀거나 넘치지 않는다.
        //    패치노트 / 설명(Click!) / 패드 팝업도 이 카드 위(#neubie-shared-popup 레이어)에 뜬다.
        const taskCard = document.createElement('div');
        taskCard.id = 'neubie-task-card';
        taskCard.style.cssText = `
            position:relative; box-sizing:border-box; min-width:0; height:100%;
            padding:12px; border-radius:18px; border:1px solid transparent;
            background:${rainbowBg(T.card)}; box-shadow:${T.cardShadow};
            display:flex; flex-direction:column; gap:8px; overflow:hidden;
        `;
        const storedName = localStorage.getItem('neubie_user_name') || "사용자";
        const currentInt = localStorage.getItem('neubie_remind_int') || '0';
        taskCard.innerHTML = `
            <div style="display:flex; align-items:center; justify-content:space-between; gap:6px; height:24px; flex:none;">
                <div style="display:flex; align-items:center; gap:7px; font-weight:800; font-size:16px; flex:1; min-width:0; overflow:hidden; white-space:nowrap; color:${T.text};">${nbIcon('clip', 17, '#7c3aed')}<span style="min-width:0; overflow:hidden; text-overflow:ellipsis;">${storedName}의 일일 업무</span></div>
                <select id="remind-inline" style="flex:none; background:${T.field}; color:${T.isDark ? '#fff' : T.text}; border:1px solid ${T.isDark ? '#4a3a7a' : T.line}; font-size:12px; font-weight:bold; border-radius:6px; height:22px; padding:0 4px;">
                    <option value="0" ${currentInt === '0' ? 'selected' : ''}>알림 없음</option>
                    <option value="3" ${currentInt === '3' ? 'selected' : ''}>3분 전 알림</option>
                    <option value="5" ${currentInt === '5' ? 'selected' : ''}>5분 전 알림</option>
                </select>
            </div>
        `;

        const taskInline = document.createElement('div');
        taskInline.id = 'inline-task-container';
        taskInline.style.cssText = 'flex:1; min-height:0; overflow-y:auto; overflow-x:hidden; padding-right:2px; scrollbar-width:thin;';
        taskCard.appendChild(taskInline);

        // 팝업 레이어 — 평소엔 숨김. 열리면 일일 업무 카드 전체를 덮고(스크롤 가능), X를 누르면 닫혀 다시 업무 목록이 보인다.
        const popupLayer = document.createElement('div');
        popupLayer.id = 'neubie-shared-popup';
        popupLayer.style.cssText = `position:absolute; inset:0; z-index:5; display:none; background:${T.card}; border-radius:12px; overflow:hidden;`;
        taskCard.appendChild(popupLayer);

        // 위 줄: 일일 업무(좌) | 성남 배터리 현황(우) — 높이는 업무 5줄이 스크롤 없이 들어가는 크기
        const rowTop = document.createElement('div');
        rowTop.style.cssText = 'display:grid; grid-template-columns:minmax(0, 1.12fr) minmax(0, 1fr); gap:10px; height:236px; flex:none;';
        const batteryCard = buildBatteryCard(T);
        rowTop.append(taskCard, batteryCard);
        list.appendChild(rowTop);

        // ON/OFF 상태를 색이 채워진 알약형 배지로 명확하게 표기
        function styleOnOffBadge(el, isOn) {
            el.style.cssText = `
                font-size:11px; font-weight:800; letter-spacing:0.4px;
                padding:2px 8px; border-radius:999px; line-height:1.4;
                background:${isOn ? EMERALD : 'rgba(148,148,148,0.55)'};
                color:${isOn ? '#fff' : '#fff'};
            `;
        }

        // 세로로 긴 토글 행 — 아이콘+라벨(클릭 시 설명 팝업) + 확실한 클릭형 ON/OFF 스위치
        function createToggleRow(icon, label, isOn, onToggle, onLabelClick) {
            const row = document.createElement('div');
            row.style.cssText = `
                display:flex; align-items:center; justify-content:space-between;
                flex:1; min-height:40px; border-bottom:1px solid ${T.border}; border-radius:8px; padding:0 6px;
                background:transparent; gap:10px;
            `;
            const clickHint = '';   // '설명 Click!' 안내 표기 제거 — 라벨을 누르면 곧바로 팝업이 열린다
            row.innerHTML = `
                <span class="nb-toggle-label" style="display:flex; align-items:center; gap:9px; font-size:16px; font-weight:800;">
                    <span style="font-size:18px;">${icon}</span><span style="color:${T.text};">${label}</span>${clickHint}
                </span>
                <label style="position:relative; display:inline-block; width:54px; height:24px; flex-shrink:0; cursor:pointer;">
                    <input type="checkbox" ${isOn ? 'checked' : ''} class="nb-toggle-input" style="opacity:0; width:0; height:0;">
                    <span class="nb-toggle-track" style="position:absolute; inset:0; background:${isOn ? EMERALD : (T.isDark ? '#55545c' : '#c9be9c')}; border-radius:999px; transition:background .15s;">
                        <span class="nb-toggle-text" style="position:absolute; top:50%; transform:translateY(-50%); ${isOn ? 'left:7px;' : 'right:6px;'} font-size:9px; font-weight:800; letter-spacing:0.3px; color:#fff;">${isOn ? 'ON' : 'OFF'}</span>
                    </span>
                    <span class="nb-toggle-knob" style="position:absolute; top:3px; left:${isOn ? '33px' : '3px'}; width:18px; height:18px; background:#fff; border-radius:50%; transition:left .15s; box-shadow:0 1px 3px rgba(0,0,0,0.3);"></span>
                </label>
            `;
            const input = row.querySelector('.nb-toggle-input');
            const track = row.querySelector('.nb-toggle-track');
            const knob = row.querySelector('.nb-toggle-knob');
            const text = row.querySelector('.nb-toggle-text');
            const applyVisual = (on) => {
                track.style.background = on ? EMERALD : (T.isDark ? '#55545c' : '#c9be9c');
                knob.style.left = on ? '33px' : '3px';
                text.textContent = on ? 'ON' : 'OFF';
                text.style.left = on ? '7px' : 'auto';
                text.style.right = on ? 'auto' : '6px';
            };
            input.addEventListener('change', () => {
                applyVisual(input.checked);
                onToggle(input.checked);
            });
            if (onLabelClick) {
                const labelEl = row.querySelector('.nb-toggle-label');
                // 행 어디를 눌러도 설명이 열린다 — 단, ON/OFF 스위치(<label>)를 누를 때는 제외
                row.onclick = (e) => { if (e.target.closest('label')) return; onLabelClick(e); };
                row.style.cursor = 'pointer';
                row.style.transition = 'background 0.15s';
                row.onmouseenter = () => { row.style.background = 'rgba(91,155,247,0.14)'; };
                row.onmouseleave = () => { row.style.background = 'transparent'; };
            }
            return { row, input, applyVisual };
        }

        // ON/OFF가 없는 일반 타일용 — 고정 색상 네온 호버 (rgb 트리플렛만 전달, 예: '52,209,88')
        function attachStaticNeonHover(el, rgb) {
            const base = `0 0 6px rgba(${rgb},0.35), inset 0 0 8px rgba(${rgb},0.1)`;
            const hover = `0 0 18px 2px rgba(${rgb},0.95), 0 0 5px rgba(${rgb},0.8), inset 0 0 10px rgba(${rgb},0.3)`;
            el.onmouseenter = () => { el.style.boxShadow = hover; };
            el.onmouseleave = () => { el.style.boxShadow = base; };
        }

        // ── 팝업들의 '공유 창' 시스템 ──────────────────────────────
        // 패치노트 / 맵최적화·다중모니터링 설명(Click!) / 패드 메뉴·가이드·테스터는 모두 일일 업무 카드 위의
        // 하나의 레이어(#neubie-shared-popup)를 공유한다. 다른 트리거를 누르면 새 창이 뜨는 게 아니라
        // 떠 있는 레이어의 '내용물만' 교체된다. 내용이 길면 레이어 안에서 스크롤된다.
        function showSharedPopup(key, boxEl) {
            const layer = document.getElementById('neubie-shared-popup');
            if (!layer) return;
            layer.dataset.key = key;
            layer.innerHTML = '';
            // 각 팝업 박스는 따로 크기를 갖지 않고 일일 업무 카드 크기에 맞춘다
            Object.assign(boxEl.style, {
                position: 'relative', width: '100%', height: '100%', maxHeight: 'none',
                overflowY: 'auto', overflowX: 'hidden', boxSizing: 'border-box',
                borderRadius: '0', border: 'none', boxShadow: 'none', padding: '12px 14px',
            });
            if (boxEl.dataset.fit === '1') { boxEl.style.overflow = 'hidden'; boxEl.style.display = 'flex'; boxEl.style.flexDirection = 'column'; boxEl.style.padding = '10px 12px'; }
            layer.appendChild(boxEl);
            layer.style.display = 'block';
        }

        function hideSharedPopup() {
            const layer = document.getElementById('neubie-shared-popup');
            if (!layer) return;
            layer.style.display = 'none';
            layer.innerHTML = '';   // 내용 제거 (컨트롤러 테스터 루프도 이때 스스로 종료됨)
            delete layer.dataset.key;
        }

        function isSharedPopupOpen(key) {
            const layer = document.getElementById('neubie-shared-popup');
            return !!(layer && layer.style.display === 'block' && layer.dataset.key === key);
        }

        // 다른 스코프(패드 메뉴/가이드/테스터 등)에서도 호출 가능하도록 전역 노출
        window.showSharedPopup = showSharedPopup;
        window.hideSharedPopup = hideSharedPopup;
        window.isSharedPopupOpen = isSharedPopupOpen;

        // 요기요 최적화 — 토글 행 (아이콘 + 라벨 클릭=설명, 스위치 클릭=on/off)
        const mapToggleUI = createToggleRow(nbIcon('map', 19, '#0e7490'), 'NCC 맵 최적화', state.isMapOpt,
            (on) => {
                state.isMapOpt = on;
                localStorage.setItem('neubie_opt_map', state.isMapOpt);
                injectMapStyle();
            },
            () => mapInfoBtn.click() // 기존 설명 팝업 그대로 재사용
        );
        const mapToggle = mapToggleUI.row;

        // ⓘ 요기요 페이지 최적화 기능 설명 버튼
        const mapInfoBtn = document.createElement('button');
        mapInfoBtn.textContent = 'i';
        mapInfoBtn.title = '기능 설명';
        mapInfoBtn.style.cssText = `
            width:22px; height:22px; border-radius:50%; border:2px solid #aaa;
            background:transparent; color:#aaa; font-size:13px; font-weight:bold;
            cursor:pointer; display:flex; align-items:center; justify-content:center;
            margin-right:8px; flex-shrink:0; line-height:1; padding:0;
            transition:border-color 0.2s, color 0.2s;
        `;
        mapInfoBtn.onmouseenter = () => { mapInfoBtn.style.borderColor='#60a5fa'; mapInfoBtn.style.color='#60a5fa'; };
        mapInfoBtn.onmouseleave = () => { mapInfoBtn.style.borderColor='#aaa'; mapInfoBtn.style.color='#aaa'; };
        mapInfoBtn.onclick = (e) => {
            e.stopPropagation();

            // 같은 버튼 재클릭 시 닫기만 하고 종료 — X버튼 없이도 닫는 방법
            if (isSharedPopupOpen('map-info')) {
                hideSharedPopup();
                return;
            }

            const mapInfoBox = document.createElement('div');
            mapInfoBox.style.cssText = `
                background:${T.card}; color:${T.text}; border-radius:18px; pointer-events:auto;
                border:1.5px solid ${T.accent}; padding:36px 40px 32px 40px;
                width:100%; box-sizing:border-box; max-height:70vh; overflow-y:auto;
                position:relative; box-shadow:0 10px 50px rgba(0,0,0,0.7);
            `;
            const mapInfoTitle = document.createElement('div');
            mapInfoTitle.textContent = '기능 설명';
            mapInfoTitle.style.cssText = `font-size:17px; font-weight:800; margin-bottom:10px; color:${T.accent};`;
            const mapInfoClose = document.createElement('button');
            mapInfoClose.textContent = '✕';
            mapInfoClose.style.cssText = `
                position:absolute; top:6px; right:8px;
                background:transparent; border:none; color:#aaa;
                font-size:20px; cursor:pointer; line-height:1; padding:4px 8px;
                border-radius:6px; transition:color 0.2s;
            `;
            mapInfoClose.onmouseenter = () => { mapInfoClose.style.color = T.isDark ? '#fff' : '#000'; };
            mapInfoClose.onmouseleave = () => { mapInfoClose.style.color='#aaa'; };
            mapInfoClose.onclick = () => hideSharedPopup();
            const mapInfoContent = document.createElement('div');
            mapInfoContent.style.cssText = `font-size:13px; line-height:1.8; color:${T.text};`;
            mapInfoContent.innerHTML = `
                역삼 요기요 / 송도 요기요 / 성수 요기요 / 성남 삼평동<br>
                흰색 마커 및 Dot을 숨겨서 페이지 최적화<br>
                비타겟 site로 이동 시 원래대로 보임<br>
                대기장소 마커(주황)을 역방향으로 뒤집어서 식별하기 쉽도록 함<br>
                기존 NCC 상 아이콘 숨기기 기능은 여전히 작동<br>
            `;
            mapInfoBox.appendChild(mapInfoClose);
            mapInfoBox.appendChild(mapInfoTitle);
            mapInfoBox.appendChild(mapInfoContent);
            showSharedPopup('map-info', mapInfoBox);
        };

		// 다중 모니터링 기능 — 토글 행 (관리자 잠금 시 회색으로 비활성화)
        const queueLocked = ADMIN_CONFIG.locked || !FEATURE_SWITCH.multiHelper;   // 비상 스위치 OFF도 '잠금'으로 표시
        const queueEnabled = !queueLocked && localStorage.getItem('neubie_handover_enabled') === 'true';
        const queueToggleUI = createToggleRow(nbIcon('monitor', 19, '#0e7490'), queueLocked ? '다중 모니터링 도우미 (관리자 잠금)' : '다중 모니터링 도우미', queueEnabled,
            (on) => {
                if (queueLocked) return; // input.disabled로 이미 막히지만 방어적으로 한 번 더 체크
                localStorage.setItem('neubie_handover_enabled', on);
                const bar = document.getElementById('neubie-brightness-bar');
                if (!on && bar) {
                    bar.remove();
                } else if (on && !bar && isBrightnessPage()) {
                    injectMasterBrightness();
                }
            },
            () => queueInfoBtn.click() // 기존 설명 팝업 그대로 재사용
        );
        const queueToggle = queueToggleUI.row;
        if (queueLocked) {
            queueToggleUI.input.disabled = true;
            queueToggle.style.opacity = '0.45';
            queueToggle.style.filter = 'grayscale(1)';
            queueToggle.style.cursor = 'not-allowed';
        }

        if (!document.getElementById('neubie-blink-style')) {
            const blinkStyle = document.createElement('style');
            blinkStyle.id = 'neubie-blink-style';
            blinkStyle.textContent = `
                @keyframes neubie-blink {
                    0%, 100% { opacity: 1; }
                    50% { opacity: 0.15; }
                }
            `;
            document.head.appendChild(blinkStyle);
        }
        // ⓘ 정보 버튼
        const queueInfoBtn = document.createElement('button');
        queueInfoBtn.textContent = 'i';
        queueInfoBtn.title = '기능 설명';
        queueInfoBtn.style.cssText = `
            width:22px; height:22px; border-radius:50%; border:2px solid #aaa;
            background:transparent; color:#aaa; font-size:13px; font-weight:bold;
            cursor:pointer; display:flex; align-items:center; justify-content:center;
            margin-right:8px; flex-shrink:0; line-height:1; padding:0;
            transition:border-color 0.2s, color 0.2s;
        `;
        queueInfoBtn.onmouseenter = () => { queueInfoBtn.style.borderColor='#60a5fa'; queueInfoBtn.style.color='#60a5fa'; };
        queueInfoBtn.onmouseleave = () => { queueInfoBtn.style.borderColor='#aaa'; queueInfoBtn.style.color='#aaa'; };
        queueInfoBtn.onclick = () => {
            // 같은 버튼 재클릭 시 닫기만 하고 종료 — X버튼 없이도 닫는 방법
            if (isSharedPopupOpen('queue-info')) {
                hideSharedPopup();
                return;
            }

            const queueInfoBox = document.createElement('div');
            queueInfoBox.style.cssText = `
                background:${T.card}; color:${T.text}; border-radius:18px; pointer-events:auto;
                border:1.5px solid ${T.accent}; padding:36px 40px 32px 40px;
                width:100%; box-sizing:border-box; max-height:70vh; overflow-y:auto;
                position:relative; box-shadow:0 10px 50px rgba(0,0,0,0.7);
            `;
            const queueInfoTitle = document.createElement('div');
            queueInfoTitle.textContent = '기능 설명';
            queueInfoTitle.style.cssText = `font-size:17px; font-weight:800; margin-bottom:10px; color:${T.accent};`;
            const queueInfoClose = document.createElement('button');
            queueInfoClose.textContent = '✕';
            queueInfoClose.style.cssText = `
                position:absolute; top:6px; right:8px;
                background:transparent; border:none; color:#aaa;
                font-size:20px; cursor:pointer; line-height:1; padding:4px 8px;
                border-radius:6px; transition:color 0.2s;
            `;
            queueInfoClose.onmouseenter = () => { queueInfoClose.style.color = T.isDark ? '#fff' : '#000'; };
            queueInfoClose.onmouseleave = () => { queueInfoClose.style.color='#aaa'; };
            queueInfoClose.onclick = () => hideSharedPopup();
            const queueInfoContent = document.createElement('div');
            queueInfoContent.id = 'neubie-queue-info-content';
            queueInfoContent.style.cssText = `font-size:13px; line-height:1.8; color:${T.text}; font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;`;
            queueInfoContent.innerHTML = `
				리센츠/엘스/가평자이 미순찰 리마인더<br>
                자동 시작 1 / 자동 시작 2(2는 시작하기 수동 클릭)<br>
				삭제 레이아웃 기체명 표기<br>
				모니터링 생성 모달 우측 고정<br>
				기체 카메라 밝기 한 번에 조절<br>
				카메라 위치 스왑<br>
            `;

            queueInfoBox.appendChild(queueInfoClose);
            queueInfoBox.appendChild(queueInfoTitle);
            queueInfoBox.appendChild(queueInfoContent);
            showSharedPopup('queue-info', queueInfoBox);
        };

        // 아래 줄 좌측: 토글 카드(맵 최적화 / 다중 도우미 / 패드) + 스케줄표·좌석도 버튼
        const toggleCard = document.createElement('div');
        toggleCard.style.cssText = `display:flex; flex-direction:column; flex:1; min-height:0; padding:4px 10px; box-sizing:border-box; border:1px solid transparent; border-radius:18px; background:${rainbowBg(T.card)}; box-shadow:${T.cardShadow};`;
        toggleCard.appendChild(mapToggle);
        toggleCard.appendChild(queueToggle);
        toggleCard.appendChild(gamepadBtn);
        if (gamepadBtn.style) gamepadBtn.style.borderBottom = 'none';

        const scheduleCard = document.createElement('button');
        scheduleCard.type = 'button';
        scheduleCard.style.cssText = `flex:none; height:43px; display:flex; align-items:center; justify-content:center; gap:8px; cursor:pointer; font-size:14.5px; font-weight:700; color:${T.text}; border:1px solid transparent; border-radius:14px; background:${rainbowBg(T.card)}; box-sizing:border-box; transition:box-shadow .15s;`;
        scheduleCard.innerHTML = `${nbIcon('calendar', 18, '#0e7490')}<span>스케줄표/좌석도</span>`;
        window._neubieScheduleCard = scheduleCard;
        scheduleCard.onmouseenter = () => { scheduleCard.style.boxShadow = '0 0 12px rgba(168,85,247,0.45)'; };
        scheduleCard.onmouseleave = () => { scheduleCard.style.boxShadow = 'none'; };
        scheduleCard.onclick = () => {
            const isActive = scheduleCard.style.outline !== 'none' && scheduleCard.style.outline !== '';
            scheduleCard.style.outline = isActive ? 'none' : '2px solid #ef4444';
            if (!isActive) openScheduleOverlay();
        };

        const leftCol = document.createElement('div');
        leftCol.style.cssText = 'display:flex; flex-direction:column; gap:8px; min-width:0; min-height:0;';
        leftCol.append(toggleCard, scheduleCard);

        const rowBottom = document.createElement('div');
        rowBottom.style.cssText = 'display:grid; grid-template-columns:minmax(0, 1fr) minmax(0, 1.7fr); gap:10px; height:270px; flex:none;';   // 토글 : 영상 파일명 생성기 = 1 : 1.7 (생성기 버튼을 더 넓게)
        rowBottom.append(leftCol, createNamingCard());
        list.appendChild(rowBottom);

        dashboard.appendChild(list);

        if (window.currentMyTasks && window.currentMyTasks.length > 0) {
            renderTaskList(window.currentMyTasks);
        } else {
            taskInline.innerHTML = `<div style="color:#666; font-size:14px; padding:8px 0;">배정된 업무가 없습니다.</div>`;
        }
        // 배터리: 저장된 값/카운트다운만 복원 — 서버·iframe 조회는 '조회' 버튼을 눌러야만 시작
        renderBatteryRows();
        startBatteryTicker();
    }

    function closeAllPopups() {
        dashboard.style.display = 'none';

		document.getElementById('ho-remote-peek')?.remove();
    	document.getElementById('ho-remote-panel')?.remove();
		
        const sharedPopup = document.getElementById('neubie-shared-popup');
        if (sharedPopup) { sharedPopup.style.display = 'none'; sharedPopup.innerHTML = ''; delete sharedPopup.dataset.key; }
        const secretOverlay = document.getElementById('neubie-secret-overlay');
        if (secretOverlay) secretOverlay.style.display='none';
    }

    // ── 유효성 검증 (1시간 이내 데이터) ──
	const isDataValid = (updatedAt) => {
        if (!updatedAt) return false;
        // +09:00 명시로 한국시간 고정
        const updated = new Date(updatedAt.replace(' ', 'T') + '+09:00');
        return (Date.now() - updated.getTime()) < 20 * 60 * 1000;
    };

    // ── 순찰 감지 Gist 폴백 (handover.json 데이터가 없을 때만 사용) ──
    const PATROL_LIVE_URL = 'https://gist.githubusercontent.com/ubase00070/bd7773a059217fb81b0be90c961fcc22/raw/patrol_watch_live.json';
    let _lastSrc = 'handover';
    // gist 폴백은 서버에 taken을 못 남기므로, 이 탭에서 시작한 기체를 교대 시각 단위로 보관 (6대 초과 시 다음 클릭에 나머지 진행)
    const _gistTaken = { key: '', set: new Set() };
    const gistTakenKey = () => { const k = getKSTDate(); return `${k.getDate()}-${(k.getMinutes() >= 40 ? k.getHours() + 1 : k.getHours()) % 24}`; };
    const gistTakenList = () => { const key = gistTakenKey(); if (_gistTaken.key !== key) { _gistTaken.key = key; _gistTaken.set.clear(); } return [..._gistTaken.set]; }; // 'handover' | 'gist' — 마지막 조회 결과의 출처
    const kstStamp = () => {
        const d = getKSTDate(), p = n => String(n).padStart(2, '0');
        return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
    };
    // 표기용 이름: 교대 직전(=현시각 모니터링 요원) 시간표(state.monitorSchedule). :00~:02엔 직전 시각 담당자가 인계자.
    const outgoingMonitorName = () => {
        const k = getKSTDate();
        const h = k.getMinutes() >= 40 ? k.getHours() : (k.getHours() + 23) % 24;
        return state.monitorSchedule?.schedule?.[`${String(h).padStart(2, '0')}:00`] || '순찰 감지';
    };
    const gistFallback = async () => {
        const k = getKSTDate(), min = k.getMinutes();
        if (!(min >= 40 || min <= 2)) return null; // 교대 시간대(:40~:02)에만
        try {
            const res = await fetchWithTimeout(`${PATROL_LIVE_URL}?t=${Date.now()}`, { cache: 'no-store' }, 6000);
            if (!res.ok) return null;
            const j = await res.json();
            if (!Array.isArray(j.records)) return null;
            const m = /^(\d{1,2}):(\d{2})/.exec(j.updated_at || '');
            if (!m) return null;
            const nowMin = k.getHours() * 60 + min;
            if (((nowMin - (+m[1] * 60 + +m[2])) + 1440) % 1440 > 10) return null; // 10분 넘게 갱신 없으면 신뢰 X
            const ongoing = j.records.filter(r => r && (r.status === 'ongoing' || r.status === 'anomaly') && r.robot_full);
            if (!ongoing.length) return null;
            // 가장 많은 기체를 순찰 중인 current_operator = 인계자
            const cnt = {};
            ongoing.forEach(r => { if (r.current_operator) cnt[r.current_operator] = (cnt[r.current_operator] || 0) + 1; });
            const outgoing = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0];
            const mine = outgoing ? ongoing.filter(r => r.current_operator === outgoing) : ongoing;
            const units = [...new Set(mine.map(r => r.robot_full.trim()))];
            if (!units.length) return null;
            return { data: { updatedAt: kstStamp(), units, taken: gistTakenList(), handover_by: outgoingMonitorName(), _src: 'gist' } };
        } catch (e) { console.log('gistFallback error:', e); return null; }
    };
    // handover.json 우선 → 유효 데이터(20분 이내 + 기체 있음)가 없을 때만 gist
    // slot: 1 | 2 — 지정하면 새 인계 저장소(api/handover_new, handover_new_{slot}.json)만 읽고 gist 폴백은 쓰지 않는다.
    const githubGet = async (slot) => {
        if (slot) {
            try {
                const res = await fetchWithTimeout(`https://multimonitoring.vercel.app/api/handover_new?slot=${slot}&t=${Date.now()}`, { cache: 'no-store' }, 6000);
                if (res.ok) { _lastSrc = 'handover'; return { data: await res.json() }; }
                console.log('githubGet(slot) 실패:', slot, res.status);
            } catch (e) { console.log('githubGet(slot) 오류:', slot, e); }
            return null;
        }
        let hand = null;
        try {
            const res = await fetchWithTimeout(`https://multimonitoring.vercel.app/api/handover?t=${Date.now()}`, { cache: 'no-store' }, 6000);
            if (res.ok) hand = { data: await res.json() };
        } catch (e) { console.log('githubGet error:', e); }
        if (hand && isDataValid(hand.data?.updatedAt) && (hand.data.units || []).length) {
            _lastSrc = 'handover';
            return hand;
        }
        const g = await gistFallback();
        if (g) {
            // 시크릿 탭 간 taken 공유를 위해 gist 결과를 handover.json에 승격(PUT). 다른 탭은 이후 정상 handover 데이터로 읽는다.
            try {
                const again = await fetchWithTimeout(`https://multimonitoring.vercel.app/api/handover?t=${Date.now()}`, { cache: 'no-store' }, 6000);
                if (again.ok) {
                    const cur = await again.json();
                    if (isDataValid(cur?.updatedAt) && (cur.units || []).length) { _lastSrc = 'handover'; return { data: cur }; } // 그 사이 다른 탭이 먼저 승격함
                }
                const put = await fetch('https://multimonitoring.vercel.app/api/handover', {
                    method: 'PUT', headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ handover_by: g.data.handover_by, units: g.data.units }),
                });
                if (put.ok) { _lastSrc = 'handover'; return { data: { ...g.data, taken: [] } }; }
                console.log('gist 승격 PUT 실패:', put.status);
            } catch (e) { console.log('gist 승격 오류:', e); }
            _lastSrc = 'gist'; return g; // 승격 실패 시 이 탭 로컬 taken으로만 동작
        }
        _lastSrc = 'handover';
        return hand; // 기존 '만료/없음' 메시지 흐름 유지
    };
    // 표시 문구: 이름 - (##대)
    const loadedMsg = (data) => `${data._src === 'gist' ? '순찰감지' : '로드됨'} (${data.handover_by || '?'} - ${(data.units || []).length}대)`;

    // ── 새 인계 저장소(handover_new_1 / handover_new_2.json) 기준 상태 문구 ──
    // 한 슬롯의 상태: ok(유효) / old(20분 경과) / empty(기체 없음) / none(데이터 없음) / fail(조회 실패)
    const slotState = (result) => {
        if (!result) return { st: 'fail' };
        const d = result.data || {};
        if (!d.updatedAt) return { st: 'none' };
        const units = d.units || [];
        if (!isDataValid(d.updatedAt)) return { st: 'old', by: d.handover_by, n: units.length };
        if (!units.length) return { st: 'empty', by: d.handover_by };
        const left = units.filter(u => !(d.taken || []).includes(u)).length;
        return { st: 'ok', by: d.handover_by, n: units.length, left };
    };
    const slotText = (slot, x) => {
        const who = x.by ? `${x.by} - ` : '';
        switch (x.st) {
            case 'ok': return `${slot}번 로드됨 (${who}${x.n}대${x.left !== x.n ? `, 남은 ${x.left}대` : ''})`;
            case 'old': return `${slot}번 20분 경과 (${who}${x.n}대)`;
            case 'empty': return `${slot}번 기체 없음`;
            case 'none': return `${slot}번 데이터 없음`;
            default: return `${slot}번 조회 실패`;
        }
    };
    // results: [slot1 결과, slot2 결과] → { msg, color, anyValid, key }
    const slotSummary = (results) => {
        const xs = results.map(slotState);
        const okCount = xs.filter(x => x.st === 'ok').length;
        const hasOld = xs.some(x => x.st === 'old');
        const msg = xs.map((x, i) => slotText(i + 1, x)).join(' · ') + (okCount && okCount < 2 && hasOld ? ' — 오래된 쪽은 사용 불가' : '');
        let color = '#22c55e';                       // 두 슬롯 모두 유효
        if (okCount === 0) color = hasOld ? '#ef4444' : '#f59e0b';
        else if (okCount < 2) color = '#f59e0b';     // 한쪽만 유효
        return { msg, color, anyValid: okCount > 0, key: xs.map(x => x.st).join(',') };
    };
    const checkSlots = async () => {
        const results = await Promise.all([1, 2].map(n => githubGet(n).catch(() => null)));
        return { results, ...slotSummary(results) };
    };

    // ── 핸드오버 레이아웃 ──────────────────────────────────
	async function initHandoverLayout() {
		let panel = document.getElementById('ho-remote-panel');
        if (panel) {
            panel.style.top = '0px';
            const r = await checkSlots();
            const dpMsgEl = document.getElementById('ho-dp-msg');
            if (dpMsgEl) {
                dpMsgEl.textContent = r.msg;
                dpMsgEl.style.color = r.color;
                dpMsgEl.title = r.msg;
                if (!r.anyValid) {
                    document.querySelectorAll('.ho-remote-cell').forEach(c => {
                        c.textContent = '—';
                        Object.assign(c.style, { background: 'rgba(255,255,255,0.45)', color: '#b0bec5',
                            border: '1.5px dashed #c8d2e0', cursor: 'default' });
                        c.dataset.unit = ''; c.dataset.selected = 'false'; c.dataset.done = 'false';
                    });
                }
            }
            return;
        }

		panel = document.createElement('div');
		panel.id = 'ho-remote-panel';
		Object.assign(panel.style, {
			position: 'fixed', top: '0px', left: '50%', transform: 'translateX(-50%)',
			zIndex: '2147483646', width: '690px',
			background: '#1c1c1f',
			backgroundImage: 'linear-gradient(#1c1c1f, #1c1c1f), linear-gradient(90deg, #0e7490, #2fbf8d)',
			backgroundOrigin: 'border-box', backgroundClip: 'padding-box, border-box',
			borderRadius: '0 0 14px 14px', padding: '7px 8px 9px',
			fontFamily: 'Pretendard,sans-serif',
			boxShadow: '0 8px 32px rgba(0,0,0,0.5), 0 0 16px rgba(47,191,141,0.14)',
			border: '1px solid transparent', borderTop: 'none',
			transition: 'top 0.28s cubic-bezier(0.4,0,0.2,1)',
		});
		document.body.appendChild(panel);

		// ── DP 상태 메시지 (로그 바 — 잘 안 보인다는 피드백으로 텍스트 확대) ──
		const dpMsg = document.createElement('span');
		dpMsg.id = 'ho-dp-msg';
		Object.assign(dpMsg.style, {
			fontSize: '12px', color: '#9ca3af',
			overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
			flex: '1', minWidth: '0',
			background: 'rgba(255,255,255,0.06)',
			borderRadius: '5px',
			padding: '3px 8px',
		});
		dpMsg.textContent = '로딩 중...';

		// 자리가 좁아 말줄임(…)될 수 있으므로 마우스를 올리면 전체 문구가 툴팁으로 보이게 한다.
		const setDpMsg = (msg, color = '#9ca3af') => {
			dpMsg.textContent = msg;
			dpMsg.title = msg;
			dpMsg.style.color = color;
		};

		// ── 그리드 셀 ──
		const MAX_UNITS = ADMIN_CONFIG.maxMonitorSlots; // 관리자 설정값 (기본 6, 확장 시 9)

		const cellIdle = c => {
			Object.assign(c.style, { background: 'rgba(47,191,141,0.14)', color: '#e5f9ee',
				border: '1.5px solid #5ed3ae', cursor: 'pointer', fontWeight: '600' });
			c.dataset.selected = 'false';
		};
		const cellEmpty = c => {
			c.textContent = '—';
			Object.assign(c.style, { background: 'rgba(255,255,255,0.03)', color: '#6b7280',
				border: '1.5px dashed rgba(47,191,141,0.4)', cursor: 'default', fontWeight: '400' });
			c.dataset.unit = ''; c.dataset.selected = 'false'; c.dataset.done = 'false';
		};

		// ── 공통 버튼 스타일 헬퍼 ──
		const mkBtn = (text, bg, extra = {}) => {
			const b = document.createElement('button');
			b.textContent = text;
			Object.assign(b.style, {
				background: bg, color: '#fff', border: 'none',
				padding: '4px 10px', borderRadius: '6px', fontSize: '13px',
				fontWeight: '700', cursor: 'pointer', fontFamily: 'Pretendard,sans-serif',
				whiteSpace: 'nowrap', flexShrink: '0',
				...extra,
			});
			return b;
		};

		// ── 헤더 행 (1줄로 모든 버튼 + 로그) ──
		const headerRow = document.createElement('div');
		Object.assign(headerRow.style, {
			display: 'flex', alignItems: 'center', gap: '5px',
			marginBottom: '5px', paddingBottom: '5px',
			borderBottom: '1px solid rgba(255,255,255,0.08)',
			flexWrap: 'nowrap',
		});

		// 카메라 배치 새로고침 버튼 (기존 '다중 파일명'/'성남 배터리' 자리로 이동)
		const posBtn = mkBtn('카메라 배치 새로고침', '#26292f', { border: '1px solid #3cc79a', color: '#5ed3ae' });

		// 교대 받기 버튼
		const fetchBtn = mkBtn('교대 기체 로드', 'linear-gradient(135deg, #2fbf8d, #6fdcb8)',
			{ color: '#06382a', boxShadow: '0 0 10px rgba(47,191,141,0.45)' });

		headerRow.appendChild(posBtn);
		headerRow.appendChild(fetchBtn);
		headerRow.appendChild(dpMsg);

		// 우측: 자동 시작
		const rightBtns = document.createElement('div');
		Object.assign(rightBtns.style, { marginLeft: 'auto', display: 'flex', gap: '5px', flexShrink: '0' });

		const autoBtn1 = mkBtn('자동 시작 1️⃣', 'linear-gradient(135deg, #1fa98a, #3cc79a)',
			{ color: '#fff', boxShadow: '0 0 10px rgba(47,191,141,0.4)', padding: '4px 8px' });
		const autoBtn2 = mkBtn('자동 시작 2️⃣', 'linear-gradient(135deg, #1fa98a, #3cc79a)',
			{ color: '#fff', boxShadow: '0 0 10px rgba(47,191,141,0.4)', padding: '4px 8px' });

		rightBtns.appendChild(autoBtn1);
		rightBtns.appendChild(autoBtn2);
		headerRow.appendChild(rightBtns);
		panel.appendChild(headerRow);

		// ── 그리드 ──
		const grid = document.createElement('div');
		Object.assign(grid.style, {
			display: 'grid', gridTemplateColumns: `repeat(${MAX_UNITS},1fr)`, gap: '3px',
		});

		const cells = Array.from({ length: MAX_UNITS }, (_, i) => {
			const cell = document.createElement('button');
			cell.className = 'ho-remote-cell';
			cell.dataset.idx = i;
			cell.dataset.unit = '';
			cell.dataset.selected = 'false';
			cell.dataset.done = 'false';
			cell.textContent = '—';
			Object.assign(cell.style, {
				height: '31px', borderRadius: '7px', border: '1.5px dashed rgba(47,191,141,0.4)',
				background: 'rgba(255,255,255,0.03)', color: '#6b7280', fontSize: '10px',
				fontFamily: 'Pretendard,sans-serif', cursor: 'default',
				display: 'flex', alignItems: 'center', justifyContent: 'center',
				textAlign: 'center', lineHeight: '1.3', padding: '3px',
			});
			grid.appendChild(cell);
			return cell;
		});

		panel.appendChild(grid);

		const patchTaken = async (names, slot) => {
			if (!slot && _lastSrc === 'gist') { gistTakenList(); (names || []).forEach(n => _gistTaken.set.add(n)); return true; } // gist 폴백은 handover.json에 기록하지 않고 이 탭에만 보관
			try {
				const res = await fetch(slot ? 'https://multimonitoring.vercel.app/api/handover_new' : 'https://multimonitoring.vercel.app/api/handover', {
					method: 'PATCH',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify(slot ? { slot, addTaken: names } : { addTaken: names }),
				});
				if (!res.ok) { console.log('patchTaken 실패:', res.status); return false; }
				return true;
			} catch (e) {
				console.log('patchTaken 오류:', e);
				return false;
			}
		};

		// ── 교대받기 버튼 ──
		let _fetchBtnRunning = false;
        fetchBtn.addEventListener('click', async () => {
            if (_fetchBtnRunning) return;
            _fetchBtnRunning = true;
            fetchBtn.disabled = true;
            fetchBtn.style.opacity = '0.5';
            try {
                setDpMsg('데이터 확인 중...', '#3b82f6');
                const r = await checkSlots();
                setDpMsg(r.msg, r.color);
            } finally {
                _fetchBtnRunning = false;
                fetchBtn.disabled = false;
                fetchBtn.style.opacity = '1';
            }
        });

		// ── Auto select ──
		// maxSuccesses: 이번 호출에서 "새로 체크"해도 되는 최대 개수(남은 모니터링 자리 수).
		// 이미 모달에서 체크돼 있던 기체는 이 예산을 소모하지 않는다. 기본값 Infinity면
		// 예산 제한 없이 후보 리스트를 끝까지 순서대로 시도한다(기존 자동시작/인계 버튼과 동일 동작).
		const AUTO_CLICK_DELAY_MS = 400; // 기체 체크박스를 하나씩 누르는 간격 (기존 80ms → 눈으로 따라갈 수 있는 속도)
		// autoConfirm=false면 체크까지만 하고 '시작하기'는 누르지 않는다(사용자가 기체를 더 추가한 뒤 직접 시작).
		const runAutoSelect = async (units, maxSuccesses = Infinity, autoConfirm = true) => {
			let modal = document.querySelector('[data-qk="remote-multiple-select-robot-dialog"]');
			if (!modal) {
				setDpMsg('모달 대기 중...', '#3b82f6');
				modal = await new Promise(resolve => {
					const t = setTimeout(() => resolve(null), 8000);
					const obs = new MutationObserver(() => {
						const el = document.querySelector('[data-qk="remote-multiple-select-robot-dialog"]');
						if (el) { clearTimeout(t); obs.disconnect(); resolve(el); }
					});
					obs.observe(document.body, { childList: true, subtree: true });
				});
			}
			if (!modal) { setDpMsg('모달 없음', '#ef4444'); return { confirmed: false, checkedUnits: [] }; }

            // ── 체크박스가 실제로 나타날 때까지 대기 (최대 15초) ──
            setDpMsg('기체 목록 로딩 대기 중...', '#94a3b8');
            const isReady = await new Promise(resolve => {
                // 이미 있으면 즉시 통과
                if (modal.querySelector('input[type="checkbox"]')) { resolve(true); return; }
                const t = setTimeout(() => { obs.disconnect(); resolve(false); }, 15000);
                const obs = new MutationObserver(() => {
                    if (modal.querySelector('input[type="checkbox"]')) {
                        clearTimeout(t); obs.disconnect(); resolve(true);
                    }
                });
                obs.observe(modal, { childList: true, subtree: true });
            });
            if (!isReady) { setDpMsg('기체 목록 로딩 실패 (타임아웃)', '#ef4444'); return { confirmed: false, checkedUnits: [] }; }

            // 클릭 이벤트만 쐈다고 바로 성공 처리하지 않고, 실제로 checkbox.checked가 바뀌는지
            // 짧게 폴링해서 확인한다. "이미 실시간 모니터링 중"/"off 상태" 등으로 체크가 막혀있는
            // 기체는 클릭해도 checked가 안 바뀌므로 false를 반환 → 자연스럽게 스킵된다.
            // NCC는 선택 불가 기체(OFF 등) 행 위에 반투명 흰색 오버레이(absolute inset-0 bg-white opacity-70)를
            // 라벨의 형제 요소로 덮어 클릭을 막는다. input은 disabled가 아니라서 합성 click은 그대로 통과해
            // 체크돼 버리고, 그러면 '시작하기'가 all-or-nothing으로 전부 거절된다 → 오버레이가 있으면 건드리지 않는다.
            const isBlockedRow = (label) => {
				const p = label && label.parentElement;
				if (!p) return false;
				for (const el of p.children) {
					if (el === label) continue;
					const c = el.classList;
					if (c && c.contains('absolute') && c.contains('inset-0') && (c.contains('bg-white') || c.contains('opacity-70'))) return true;
				}
				return false;
			};
            const reactCheck = async (label) => {
				if (!label) return false;
				const checkbox = label.querySelector('input[type="checkbox"]');
				if (!checkbox) return false;
				if (isBlockedRow(label)) {
					// 선택 불가 기체: 클릭하지 않는다. 이미 체크돼 있으면(이전 시도 잔여 등) 풀어서 시작 거절을 막는다.
					if (checkbox.checked) label.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
					return false;
				}
				if (checkbox.checked) return true;
				label.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
				for (let i = 0; i < 6; i++) {
					await new Promise(r => setTimeout(r, 50));
					if (checkbox.checked) return true;
				}
				return false; // 클릭해도 반영 안 됨 — 체크 불가 기체로 판단, 스킵
			};

			const checkedUnits = [];
			const skippedUnits = [];
			const skipReason = {}; // 기체명 → 건너뛴 사유
			const skipNote = () => skippedUnits.length
				? ` · 제외 ${skippedUnits.map(n => `${n}(${skipReason[n] || '체크 불가'})`).join(', ')}`
				: '';
			let remaining = maxSuccesses;
			for (let i = 0; i < units.length && remaining > 0; i++) {
				const name = units[i];
				setDpMsg(`${name} (${i+1}/${units.length}, 남은 자리 ${remaining === Infinity ? '-' : remaining})`, '#3b82f6');
				let clicked = false;
				let wasAlreadyChecked = false;
				let foundLabel = false;
				let blocked = false;

				const labels = document.querySelectorAll('label');
				for (const label of labels) {
					const text = label.querySelector('div.px-12 span')?.textContent.trim();
					if (!text) continue;
					if (text === name) {
						foundLabel = true;
						blocked = isBlockedRow(label);
						wasAlreadyChecked = !!label.querySelector('input[type="checkbox"]')?.checked;
						clicked = await reactCheck(label);
						break;
					}
				}

				if (clicked) {
					checkedUnits.push(name);
					if (!wasAlreadyChecked) remaining--; // 원래부터 체크돼 있던 건 자리를 새로 소모하지 않음
				} else {
					skippedUnits.push(name); // 체크 불가 — 자리 안 쓰고 다음 후보로
					skipReason[name] = !foundLabel ? '목록에 없음' : blocked ? 'OFF 등 선택 불가' : '체크 안 됨';
				}
				await new Promise(r => setTimeout(r, AUTO_CLICK_DELAY_MS)); // 눈으로 체크되는 게 보일 정도의 간격
			}

			if (!checkedUnits.length) {
				setDpMsg(skippedUnits.length ? `새로고침 후 재시도하세요 (${skippedUnits.map(n => `${n}(${skipReason[n] || '체크 불가'})`).join(', ')})` : '선택된 기체 없음', '#ef4444');
				return { confirmed: false, checkedUnits: [] };
			}

			const attempted = checkedUnits.length + skippedUnits.length;
			if (!autoConfirm) {
				setDpMsg(`${checkedUnits.length}/${attempted} 선택 완료${skipNote()} — 기체를 더 추가하고 시작하기를 직접 눌러주세요`, skippedUnits.length ? '#f59e0b' : '#22c55e');
				return { confirmed: false, manual: true, checkedUnits };
			}
			setDpMsg(`${checkedUnits.length}/${attempted} 선택 완료${skipNote()}, 시작하기 대기 중...`, skippedUnits.length ? '#f59e0b' : '#22c55e');

			// ✅ 시작하기 버튼이 활성화될 때까지 폴링 (최대 3초)
			const confirmBtn = await new Promise(resolve => {
				const interval = setInterval(() => {
					const btn = document.querySelector('[data-qk="remote-multiple-select-robot-dialog-confirm-button"]');
					if (btn && !btn.disabled) { clearInterval(interval); resolve(btn); }
				}, 100);
				setTimeout(() => { clearInterval(interval); resolve(null); }, 3000);
			});

			if (confirmBtn) {
				confirmBtn.click();
				setDpMsg('추가 확인 중...', '#3b82f6');

				// [수정] "하나라도 뜨면 전부 성공"으로 뭉개지 않고, 시도한 기체 각각이 실제로
				// 카드로 나타났는지 개별 확인한다. taken 처리는 이 확인을 통과한 기체만 대상이 된다.
				const confirmedUnits = await new Promise(resolve => {
					const deadline = Date.now() + 4000;
					const check = () => {
						const cardNames = [...document.querySelectorAll('.flex.h-full.w-full.items-center.justify-center.overflow-hidden .p-3')]
							.map(el => el.textContent.trim());
						const appeared = checkedUnits.filter(name => cardNames.some(c => c.includes(name)));
						if (appeared.length === checkedUnits.length || Date.now() > deadline) {
							resolve(appeared);
						} else {
							setTimeout(check, 300);
						}
					};
					check();
				});

				if (confirmedUnits.length) {
					const rejected = checkedUnits.filter(n => !confirmedUnits.includes(n));
					if (rejected.length) {
						setDpMsg(`${confirmedUnits.length}/${checkedUnits.length}대 반영 완료 (거절: ${rejected.join(', ')})`, '#f59e0b');
					} else {
						setDpMsg('완료! ✅', '#22c55e');
					}
					return { confirmed: true, checkedUnits: confirmedUnits };  // ← 실제로 붙은 기체만 taken 대상으로 반환
				} else {
					setDpMsg(`거절됨 (이미 모니터링 중 등) — taken 처리 안 함, 다시 시도해주세요`, '#ef4444');
					return { confirmed: false, checkedUnits: [] };   // ← 실패 시 완전히 빈 배열 반환
				}
			} else {
				setDpMsg('시작하기 버튼을 직접 눌러주세요', '#f59e0b');
				return { confirmed: false, checkedUnits };
			}
		};

		// ── 예정기체 자동 시작 전용 상한값 ──
		// [수정] 원래 여기 있던 countCheckedInModal()(모달 안 체크된 라벨 전체를 세서
		// "남은 자리"를 미리 계산하던 함수)을 제거함. 실측 결과 이 카운트가 실제 라이브
		// 모니터링 대수와 안 맞아서, 자리가 남아있는데도 "이미 N대 모니터링 중"으로
		// 오탐 차단되는 버그가 있었음. 이제는 신뢰가 검증된 방식(후보 이름 하나하나를
		// 찾아서 그 라벨만 확인하는 reactCheck/wasAlreadyChecked)에만 의존한다.
		const MAX_MONITOR_SLOTS = ADMIN_CONFIG.maxMonitorSlots; // 관리자 설정값 (MAX_UNITS와 동일 값 공유)

		// 자동 시작 1/2 공통 로직 — 읽어오는 json(slot 1/2 → handover_new_N.json)만 다르고, 선택/시작/taken 처리는 동일
		let _autoRunning = false;
		const runAutoStart = async (slot) => {
			if (_autoRunning) return;
			_autoRunning = true;
			const allBtns = [autoBtn1, autoBtn2];
			allBtns.forEach(b => { b.disabled = true; b.style.opacity = '0.6'; });
			try {
				const modal = document.querySelector('[data-qk="remote-multiple-select-robot-dialog"]');
				if (!modal) {
					setDpMsg('NCC에서 기체 선택 모달을 먼저 열어주세요', '#f59e0b');
					return;
				}

				const result = await githubGet(slot);
				if (!result || !isDataValid(result.data?.updatedAt)) {
					setDpMsg(`자동 시작 ${slot}번: 교대 기체 데이터가 없거나 20분이 지났습니다`, '#f59e0b');
					return;
				}

				const { units = [], taken = [] } = result.data;
				const available = units.filter(u => !taken.includes(u)).slice(0, MAX_MONITOR_SLOTS);

				if (!available.length) {
					setDpMsg('배정 가능한 기체가 없습니다 (전체 배정 완료)', '#94a3b8');
					return;
				}

				// 2번은 '시작하기'를 누르지 않는다 (남는 자리에 직접 기체를 검색·추가한 뒤 수동 시작)
				const manualStart = slot === 2;
				const { confirmed, manual, checkedUnits } = await runAutoSelect(available, Infinity, !manualStart);

				if (!checkedUnits.length) return;

				if (manual) {
					return; // 2번: 체크까지만. 시작은 사용자가 직접 하며 taken 반영·확인은 하지 않음
				} else if (confirmed) {
					let ok = await patchTaken(checkedUnits, slot);
					if (!ok) ok = await patchTaken(checkedUnits, slot); // 실패 시 1회 재시도
					if (ok) {
						setDpMsg(`${checkedUnits.length}대 시작 및 서버 반영 완료`, '#22c55e');
					} else {
						setDpMsg(`${checkedUnits.join(', ')} 카메라는 연결됐지만 서버 반영에 실패했어요 — 다른 탭에서 중복 시도될 수 있으니 새로고침 후 확인해주세요`, '#ef4444');
					}
				} else {
					setDpMsg(`${checkedUnits.join(', ')} 체크됨 — 시작하기 버튼을 직접 누르면 taken 반영은 되지 않습니다`, '#f59e0b');
				}
			} finally {
				setTimeout(() => {
					_autoRunning = false;
					allBtns.forEach(b => { b.disabled = false; b.style.opacity = '1'; });
				}, 2000);
			}
		};
		autoBtn1.addEventListener('click', () => runAutoStart(1));
		autoBtn2.addEventListener('click', () => runAutoStart(2));

		// ── [호환성] 카메라 카드 배치: 카드가 flex/grid order로 정렬되고 기체명 요소가 있는 '지금 구조'일 때만 동작 ──
		//    구조가 다르거나 원본이 자체 드래그 정렬을 넣었으면 '정식 패치'로 보고 카드를 전혀 건드리지 않는다.
		const CARD_SEL = '.flex.h-full.w-full.items-center.justify-center.overflow-hidden .p-3';
		const judgeCardLayout = () => {
			const cards = [...document.querySelectorAll(CARD_SEL)];
			if (!cards.length) return { v: 'unknown' };   // 기체가 아직 없음 → 판정 보류(기존 안내 문구 유지)
			// 원본 코드는 '기체명 없는 카드'가 섞여 있어도 동작했다(이름 자리에 '—' 표시). 같은 UX를 지키려고 '전부 없을 때'만 구조 변경으로 본다.
			const named = cards.filter(c => (c.querySelector('.bg-prmary-50')?.textContent || '').trim()).length;
			if (!named) return { v: 'native', why: `카드 ${cards.length}개 모두에서 기체명 요소(.bg-prmary-50)를 못 찾음` };
			const orderable = cards.filter(c => c.parentElement && /flex|grid/.test(getComputedStyle(c.parentElement).display)).length;
			if (!orderable) return { v: 'native', why: `카드 부모가 모두 flex/grid가 아님(order 정렬 불가, display=${cards[0].parentElement ? getComputedStyle(cards[0].parentElement).display : '-'})` };
			const dnd = document.querySelector('[data-qk*="drag" i],[data-qk*="reorder" i],[data-qk*="sortable" i]')
				|| cards.find(c => c.draggable || c.closest('[draggable="true"]'));
			if (dnd) return { v: 'native', why: '원본이 자체 드래그/정렬 기능을 제공하는 것으로 보임' };
			return { v: 'legacy', why: `카드 ${cards.length}개(기체명 ${named}) · 정렬 가능 ${orderable}` };
		};
		// true = 기존 구조(우리 기능 사용), false = 정식 패치(카드를 건드리지 않음)
		let _posDimmed = false;
		const cardLayoutUsable = () => {
			const r = judgeCardLayout();
			if (r.v !== 'unknown') NB_COMPAT.set('cardLayout', r.v, r.why);
			const usable = NB_COMPAT.is('cardLayout') !== 'native';
			if (!usable) {   // 양보할 때만 버튼/안내를 건드린다(기존 모습일 때는 DOM이 원본 스크립트와 완전히 동일)
				posBtn.style.opacity = '0.45'; posBtn.title = '원본 카드 배치가 변경되어 이 기능은 쓰지 않습니다'; _posDimmed = true;
				setDpMsg('원본 카드 배치가 변경되어 배치 기능은 끕니다 (원본 그대로 유지)', '#94a3b8');
			} else if (_posDimmed) { posBtn.style.opacity = ''; posBtn.title = ''; _posDimmed = false; }
			return usable;
		};

		posBtn.addEventListener('click', () => {
			if (!cardLayoutUsable()) return;
			const cards = [...document.querySelectorAll(CARD_SEL)];
			if (!cards.length) {
				setDpMsg('현재 추가된 기체가 없습니다', '#f59e0b');
				return;
			}

			cards.sort((a, b) => parseInt(a.style.order || '0') - parseInt(b.style.order || '0'));

			const names = cards.map(c =>
				c.querySelector('.bg-prmary-50')?.textContent?.trim() || '—'
			);

			cells.forEach((cell, i) => {
				if (names[i]) {
					cell.textContent = names[i];
					cell.dataset.unit = names[i];
					cell.dataset.done = 'false';
					cell.dataset.selected = 'false';
					cell.draggable = true;
					cellIdle(cell);
				} else {
					cellEmpty(cell);
				}
			});

			// 드래그 이벤트 중복 방지 — 최초 1회만
			if (!cells[0]._dragRegistered) {
				let dragSrc = null;
				cells.forEach(cell => {
					cell._dragRegistered = true;
					cell.addEventListener('dragstart', () => { dragSrc = cell; cell.style.opacity = '0.4'; });
					cell.addEventListener('dragend', () => { cell.style.opacity = '1'; });
					cell.addEventListener('dragover', e => e.preventDefault());
					cell.addEventListener('drop', () => {
						if (!dragSrc || dragSrc === cell) return;
						if (!cardLayoutUsable()) return;   // 그 사이 원본 구조가 바뀌었다면 카드(order)를 건드리지 않음
						[dragSrc.textContent, cell.textContent] = [cell.textContent, dragSrc.textContent];
						[dragSrc.dataset.unit, cell.dataset.unit] = [cell.dataset.unit, dragSrc.dataset.unit];
						const allCards = [...document.querySelectorAll(
							'.flex.h-full.w-full.items-center.justify-center.overflow-hidden .p-3'
						)];
						cells.forEach((c, idx) => {
							const targetCard = allCards.find(ac =>
								ac.querySelector('.bg-prmary-50')?.textContent?.trim() === c.dataset.unit
							);
							if (targetCard) targetCard.style.order = String(idx);
						});
						const order = cells.filter(c => c.dataset.unit).map(c => c.dataset.unit);
						localStorage.setItem('neubie_card_order', JSON.stringify(order));
						setDpMsg('순서 저장됨', '#22c55e');
					});
				});
			}

			setDpMsg('드래그로 순서를 변경하세요', '#3b82f6');
		});

		// ── 자동 Fetch (패널 열릴 때 1회) — 새 인계 저장소 1번·2번 기준 ──
		setDpMsg('인계 데이터 확인 중...', '#3b82f6');
		const slotsNow = await checkSlots();
		setDpMsg(slotsNow.msg, slotsNow.color);

        // ── 20분 만료 감시 (30초마다) — 슬롯별로 유효 여부가 바뀔 때만 문구 갱신 ──
        clearInterval(window.__hoExpiryTimer);   // 패널 재생성 시 이전 타이머 정리 (누적 방지)
        let lastKey = slotsNow.key;
        const expiryInterval = window.__hoExpiryTimer = setInterval(() => {
            if (!panel.isConnected) { clearInterval(expiryInterval); return; }   // 패널이 제거됐으면 타이머 종료
            if (panel.style.top !== '0px') return;   // 패널 닫혀있으면 스킵
            const sum = slotSummary(slotsNow.results);
            if (sum.key !== lastKey) {
                lastKey = sum.key;
                setDpMsg(sum.msg + ' (만료됨)', sum.color);
            }
            if (!sum.anyValid) clearInterval(expiryInterval);
        }, 30000);

		// 패널 외부 클릭 시 닫기 (패널이 재생성돼도 리스너는 document에 1번만 등록)
		if (!window.__hoOutsideBound) {
			window.__hoOutsideBound = true;
			document.addEventListener('mousedown', (e) => {
				const p = document.getElementById('ho-remote-panel');
				if (!p) return;
				if (p.contains(e.target)) return;
				if (e.target.closest('[data-qk="remote-multiple-select-robot-dialog"]')) return;
				p.style.top = '-300px';
			});
		}
	}
	// ── 핸드오버 레이아웃 끝 ──────────────────────────────
	
	function isMonitoringPage() {
		return NEUBIE_HOSTS.some(h => location.href.includes(`${h}/ko/remote/multiple/monitoring`));
	}

    // 게임패드 커스텀 바인딩 — 명시적으로 켜거나 끈 적이 없으면 기본 ON
	function isDpadBindingOff() {
		if (!FEATURE_SWITCH.hotkeys) return true;   // 비상 스위치 OFF: 개인 설정과 무관하게 항상 OFF
		const stored = localStorage.getItem('neubie_dpad_binding');
		if (stored === 'off') return true;
		if (stored === 'on') return false;
		return false;
	}

    /* ============================================================
        SECTION 9. 전체 밝기 마스터 컨트롤
       ============================================================ */
    const BRIGHTNESS = {
        MIN: 20,
        MAX: 100,
        DEFAULT: 50,
        STORAGE_KEY: 'neubie_brightness',
    };

	// ── [호환성] 전체 밝기: NCC에 '다중 전체 밝기'가 없고 video filter를 원본이 안 쓰는 동안만 동작 ──
	//    원본에 같은 컨트롤이 생기거나, 우리가 쓴 filter를 원본이 직접 바꾸기 시작하면 '정식 패치'로 보고
	//    슬라이더를 걷어내고 우리가 바꿔둔 filter를 원래대로 돌려놓는다(원본이 쓴 값은 건드리지 않음).
	const BRIGHT_VIDEO_SEL = 'video[data-qk="remote-multiple-front-cam"]';
	let _brightForeign = '';         // 원본이 filter를 직접 건드린 근거(한 번 감지되면 새로고침/강제 해제 전까지 유지 — 깜빡임 방지)
	let _brightCtrlQk = '', _brightCtrlText = '', _brightTextScanAt = 0;

	// 느슨한 판정(오판 방지): 원본 변경 증거는 '연속으로 확인될 때만' 인정한다 — 한 번 스친 값/요소로는 양보하지 않는다
	//  · 컨트롤·문구: 스캔이 2회 연속 같은 증거를 찾아야 함(첫 발견 3초 뒤 재확인 스캔이 자동으로 한 번 더 돈다)
	//  · filter: 우리 값과 다른 brightness() 값이 3틱(약 4.5초) 연속 유지돼야 함. 우리가 슬라이더로 덮어쓰면 카운트는 0으로 돌아간다
	const BRIGHT_SCAN_CONFIRM = 2, BRIGHT_FOREIGN_CONFIRM = 3;
	let _brightScanHits = 0, _brightForeignHits = 0, _brightConfirmTimer = null;
	let _brightEpoch = 0, _brightScanAt = 0, _brightScanBusy = false, _brightMarked = false;   // _brightMarked: 우리가 filter를 쓴 적이 있을 때만 원본 변경 검사/복원을 한다(평소 비용 0)
	const _idle = window.requestIdleCallback ? (f => window.requestIdleCallback(f, { timeout: 3000 })) : (f => setTimeout(f, 200));

	// (b) 우리가 쓴 filter를 원본이 (비어 있지 않은 다른 값으로) 바꿨는가 — video 12개 안팎의 문자열 비교뿐이라 매우 가볍다
	function brightnessForeignCheck(peek) {   // peek=true: 이미 확정된 결과만 본다(카운트 안 함 — 슬라이더 조작 직전 호출용)
		if (_brightForeign) return true;
		if (!_brightMarked) { _brightForeignHits = 0; return false; }
		let seen = '';
		const vs = document.getElementsByTagName('video');   // 태그 인덱스 조회 — 선택자 매칭/배열 생성 없이 12개 안팎만 훑는다
		for (let i = 0; i < vs.length; i++) {
			const mark = vs[i].getAttribute('data-nb-bright');
			if (mark === null) continue;
			const f = vs[i].style.filter;
			if (f && f !== mark && /brightness\(/i.test(f)) { seen = `원본이 video filter를 직접 변경(${f})`; break; }
		}
		if (peek) return false;
		if (!seen) { _brightForeignHits = 0; return false; }
		if (++_brightForeignHits >= BRIGHT_FOREIGN_CONFIRM) { _brightForeign = seen; return true; }   // 연속 유지될 때만 확정
		return false;
	}

	// (a) 원본에 '다중 전체 밝기' 컨트롤이 생겼는가 — DOM을 훑는 일이라 15초에 한 번, 브라우저가 한가할 때만 돈다
	function scanNativeBrightnessControl() {
		let qk = '';
		const cands = document.querySelectorAll('[data-qk*="brightness" i]');
		for (let i = 0; i < cands.length; i++) {
			const q = cands[i].getAttribute('data-qk') || '';
			if (/multiple/i.test(q) && !NB_COMPAT.isOwn(cands[i])) { qk = q; break; }   // 다중 페이지 전용 접두사(remote-multiple-*) + brightness
		}
		let hit = '';
		const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);   // 요소 배열을 만들지 않고 텍스트 노드만 순회
		for (let n = w.nextNode(); n; n = w.nextNode()) {
			const v = n.nodeValue;
			if (v.length > 30) continue;
			const t = v.trim();
			if (t.length <= 14 && /^전체\s*(기체\s*)?(화면\s*)?밝기(\s*조절)?$/.test(t) && !NB_COMPAT.isOwn(n.parentElement)) { hit = t; break; }   // 글자 전체가 '전체 밝기' 류일 때만
		}
		if (!qk && !hit) { _brightScanHits = 0; _brightCtrlQk = ''; _brightCtrlText = ''; return; }
		_brightScanHits++;
		if (_brightScanHits < BRIGHT_SCAN_CONFIRM) {   // 첫 발견: 아직 인정하지 않고 3초 뒤 한 번 더 확인한다
			_brightCtrlQk = ''; _brightCtrlText = '';
			clearTimeout(_brightConfirmTimer);
			_brightConfirmTimer = setTimeout(() => { if (!document.hidden) _idle(scanNativeBrightnessControl); }, 3000);
			return;
		}
		_brightCtrlQk = qk ? `원본 컨트롤 발견 data-qk=${qk}` : '';
		_brightCtrlText = hit ? `원본에 '${hit}' 문구 발견` : '';
	}

	function brightnessCompatTick() {
		if (document.hidden) return;   // 숨겨진 탭에서는 아무 일도 하지 않음
		if (_brightEpoch !== NB_COMPAT.epoch) { _brightEpoch = NB_COMPAT.epoch; _brightForeign = ''; _brightCtrlQk = ''; _brightCtrlText = ''; _brightScanAt = 0; _brightScanHits = 0; _brightForeignHits = 0; clearTimeout(_brightConfirmTimer); }   // force/recheck 시 초기화
		const now = Date.now();
		if (_brightScanAt === 0) { _brightScanAt = now; scanNativeBrightnessControl(); }   // 첫 판정은 바를 만들기 전에 동기로(만들었다 지우는 깜빡임 방지)
		else if (now - _brightScanAt >= 15000 && !_brightScanBusy) {
			_brightScanAt = now; _brightScanBusy = true;
			_idle(() => { try { scanNativeBrightnessControl(); } finally { _brightScanBusy = false; } });
		}
		brightnessForeignCheck();
		const why = _brightCtrlQk || _brightCtrlText || _brightForeign;
		if (why) NB_COMPAT.set('brightness', 'native', why);
		else NB_COMPAT.set('brightness', 'legacy', '원본에 전체 밝기 컨트롤/filter 사용 없음');
		if (NB_COMPAT.is('brightness') === 'native') releaseBrightness();
	}

	// 우리가 건 filter 정리 — 아직 우리 값이면 원래 값으로 복원, 원본이 바꾼 값이면 그대로 두고 표식만 제거
	function releaseBrightness() {
		if (!_brightMarked) return;
		_brightMarked = false;
		const vs = document.getElementsByTagName('video');
		for (let i = 0; i < vs.length; i++) {
			const v = vs[i], mark = v.getAttribute('data-nb-bright');
			if (mark === null) continue;
			if (v.style.filter === mark) v.style.filter = v.getAttribute('data-nb-orig-filter') || '';
			v.removeAttribute('data-nb-bright'); v.removeAttribute('data-nb-orig-filter');
		}
	}

	function applyBrightnessToAll(value) {
		if (brightnessForeignCheck(true)) NB_COMPAT.set('brightness', 'native', _brightForeign);   // 슬라이더 조작 직전에도 원본이 건드렸는지 가볍게 확인
		if (NB_COMPAT.is('brightness') === 'native') return;   // 정식 패치: 원본 밝기 그대로
		const brightnessVal = value / 50; // 20~100 → 0.0~2.0 (50이 기준 1.0)
		document.querySelectorAll(BRIGHT_VIDEO_SEL).forEach(v => {
			if (v.dataset.nbBright === undefined) v.dataset.nbOrigFilter = v.style.filter || '';   // 원본 값 보관(양보할 때 복원)
			v.style.filter = `brightness(${brightnessVal})`;
			v.dataset.nbBright = v.style.filter;   // 브라우저가 정규화한 값으로 기록 → 나중에 비교
			_brightMarked = true;
		});
		localStorage.setItem(BRIGHTNESS.STORAGE_KEY, value);
	}

    // ── UI 생성 ───────────────────────────────────────────
    function injectMasterBrightness() {
        if (document.getElementById('neubie-brightness-bar')) return;
        brightnessCompatTick();
        if (NB_COMPAT.is('brightness') === 'native') return;   // 정식 패치: 슬라이더를 만들지 않음

        const savedVal = parseInt(localStorage.getItem(BRIGHTNESS.STORAGE_KEY) ?? BRIGHTNESS.DEFAULT);

        // 슬라이더 자체(트랙+손잡이) 커스텀 스타일 — 네온 그린 메탈릭 느낌.
        // 트랙을 두껍게(16px) 만들어서 '전체 밝기' 라벨이 그 안에 자연스럽게 스며들도록 함.
        if (!document.getElementById('neubie-brightness-style')) {
            const style = document.createElement('style');
            style.id = 'neubie-brightness-style';
            style.textContent = `
                #neubie-master-brightness {
                    -webkit-appearance: none;
                    appearance: none;
                    background: rgba(255,255,255,0.08);
                    border-radius: 999px;
                    height: 15px;
                    width: 100%;
                    margin: 0; padding: 0;
                    outline: none;
                    display: block;
                }
                #neubie-master-brightness::-webkit-slider-thumb {
                    -webkit-appearance: none;
                    width: 12px; height: 12px; border-radius: 50%;
                    background: linear-gradient(135deg, #d9f7ec, #2fbf8d);
                    border: 1.5px solid #052e1c;
                    box-shadow: 0 0 6px rgba(47,191,141,0.85), 0 1px 2px rgba(0,0,0,0.4);
                    cursor: pointer;
                    margin-top: 1.5px;
                }
                #neubie-master-brightness::-moz-range-thumb {
                    width: 12px; height: 12px; border-radius: 50%;
                    background: linear-gradient(135deg, #d9f7ec, #2fbf8d);
                    border: 1.5px solid #052e1c;
                    box-shadow: 0 0 6px rgba(47,191,141,0.85);
                    cursor: pointer;
                }
                #neubie-master-brightness::-moz-range-track {
                    background: rgba(255,255,255,0.08);
                    border-radius: 999px;
                    height: 15px;
                }
            `;
            document.head.appendChild(style);
        }

        const bar = document.createElement('div');
        bar.id = 'neubie-brightness-bar';
        Object.assign(bar.style, {
            position: 'fixed',
            top: '2px',
            left: '60px',
            zIndex: '2147483640',
            background: '#14161a',
            backgroundImage: 'linear-gradient(#14161a, #14161a), linear-gradient(90deg, #0e7490, #2fbf8d)',
            backgroundOrigin: 'border-box',
            backgroundClip: 'padding-box, border-box',
            border: '1px solid transparent',
            borderRadius: '8px',
            padding: '4px 8px',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            width: '150px',
            boxSizing: 'border-box',
            boxShadow: '0 2px 14px rgba(0,0,0,0.5), 0 0 10px rgba(47,191,141,0.14)',
            fontFamily: 'Pretendard, sans-serif',
            userSelect: 'none',
        });

        // ── 슬라이더 + 그 위에 스며든 '전체 밝기' 라벨 ──
        const sliderWrap = document.createElement('div');
        Object.assign(sliderWrap.style, { position: 'relative', flex: '1', minWidth: '0', height: '15px' });

        const slider = document.createElement('input');
        slider.type = 'range';
        slider.id = 'neubie-master-brightness';
        slider.min = BRIGHTNESS.MIN;
        slider.max = BRIGHTNESS.MAX;
        slider.value = savedVal;
        slider.style.cursor = 'pointer';

        // 라벨은 트랙 위에 얹히기만 하고, 클릭/드래그는 그대로 아래 슬라이더로 통과시킴
        const trackLabel = document.createElement('span');
        trackLabel.textContent = '전체 밝기 조절';
        Object.assign(trackLabel.style, {
            position: 'absolute', inset: '0',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '9px', fontWeight: '700', letterSpacing: '0.2px',
            color: '#fff',
            textShadow: '0 0 3px rgba(0,0,0,0.65), 0 1px 2px rgba(0,0,0,0.55)',
            pointerEvents: 'none',
        });

        sliderWrap.appendChild(slider);
        sliderWrap.appendChild(trackLabel);

        const infoBtn = document.createElement('span');
        infoBtn.textContent = 'i';
        Object.assign(infoBtn.style, {
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            width: '12px', height: '12px', borderRadius: '50%', flexShrink: '0',
            background: '#3b82f6', color: '#fff', fontSize: '9px', fontWeight: '700',
            fontStyle: 'italic', fontFamily: 'Georgia, serif',
            cursor: 'pointer',
        });

        const valueLabel = document.createElement('span');
        valueLabel.style.cssText = 'color:#5ed3ae; font-size:12px; font-weight:700; min-width:20px; text-align:right; flex-shrink:0;';
        valueLabel.textContent = savedVal;

        // 슬라이더 값에 맞춰 채워진(초록) 구간과 안 채워진(어두운) 구간의 경계를 실시간 계산
        const updateSliderFill = (v) => {
            const pct = ((v - BRIGHTNESS.MIN) / (BRIGHTNESS.MAX - BRIGHTNESS.MIN)) * 100;
            slider.style.background =
                `linear-gradient(90deg, #2fbf8d 0%, #8fe3c8 ${pct}%, rgba(255,255,255,0.08) ${pct}%, rgba(255,255,255,0.08) 100%)`;
        };
        updateSliderFill(savedVal);

        slider.addEventListener('input', () => {
            const v = slider.value;
            valueLabel.textContent = v;
            updateSliderFill(v);
            applyBrightnessToAll(v);
        });

        bar.appendChild(sliderWrap);
        bar.appendChild(valueLabel);
        bar.appendChild(infoBtn);
        document.body.appendChild(bar);

        infoBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            toggleBrightnessInfoPopup();
        });

        setTimeout(() => applyBrightnessToAll(savedVal), 800);
    }

    // ── 밝기 인포 팝업 — 화면 좌상단 끝에 붙어서 뜨고, 바깥 클릭/자기 자신 클릭 시 닫힘 ──
    function toggleBrightnessInfoPopup() {
        const existing = document.getElementById('neubie-brightness-info');
        if (existing) { existing.remove(); return; }

        // 팝업 시작 위치를 '전체 기체 밝기' 바에 딱 맞춰 정렬 — 뷰포트 좌상단 모서리가 아니라
        // 실제 바의 위치를 실측해서 그 바로 아래, 왼쪽 끝을 맞춰 배치한다.
        const bar = document.getElementById('neubie-brightness-bar');
        const barRect = bar ? bar.getBoundingClientRect() : { left: 60, bottom: 45 };

        const popup = document.createElement('div');
        popup.id = 'neubie-brightness-info';
        Object.assign(popup.style, {
            position: 'fixed',
            top: `${barRect.bottom + 4}px`,
            left: `${barRect.left}px`,
            zIndex: '2147483641',
            background: '#dcfce7',
            color: '#14532d',
            fontSize: '10px', fontWeight: '500', lineHeight: '1.4',
            padding: '6px 10px',
            borderRadius: '8px',
            boxShadow: '0 2px 10px rgba(0,0,0,0.3)',
            cursor: 'pointer',
            maxWidth: '190px',
            fontFamily: 'Pretendard, sans-serif',
        });
        popup.innerHTML = 'ALT+Q로 교대 기체를 자동 시작하거나<br>카메라 배치를 변경해보세요.';
        popup.addEventListener('click', (e) => { e.stopPropagation(); popup.remove(); });
        document.body.appendChild(popup);

        setTimeout(() => {
            document.addEventListener('click', function outsideClose(ev) {
                if (!popup.contains(ev.target)) {
                    popup.remove();
                    document.removeEventListener('click', outsideClose);
                }
            });
        }, 0);
    }

    // ── multiple/driving 페이지 진입 시 자동 주입 / 이탈 시 제거 ──
    function checkBrightnessBar() {
		const bar = document.getElementById('neubie-brightness-bar');
		if (!(isHandoverFeatureOn() && isBrightnessPage())) { if (bar) bar.remove(); return; }   // 기능 OFF/다른 페이지 → 원본 감지도 하지 않음(비용 0)
		brightnessCompatTick();                                      // 원본 변화 감지(양보/복귀)
		if (NB_COMPAT.is('brightness') === 'native') {               // 정식 패치 → 우리 슬라이더는 두지 않는다
			if (bar) { bar.remove(); document.getElementById('neubie-brightness-info')?.remove(); }
			return;
		}
		if (!bar) injectMasterBrightness();
	}

    // URL 변경 감지 (기존 setInterval과 연동)
    const _origCheckBrightness = checkBrightnessBar;
    setInterval(_origCheckBrightness, 1500);
    _origCheckBrightness(); // 최초 1회

    window.addEventListener('keydown', (e) => {
        if (e.altKey && (e.code === 'KeyQ' || e.code === 'KeyB')) {
			e.preventDefault();
			const _isAltB = e.code === 'KeyB';   // Alt+B: 배터리가 대시보드 안으로 들어와 Alt+Q와 동일하게 대시보드를 토글

			// remote/multiple 페이지면 핸드오버 레이아웃
			if (!_isAltB && isHandoverPage() && isHandoverFeatureOn()) {
				const existing = document.getElementById('ho-remote-panel');
				if (existing) {
					const isOpen = existing.style.top === '0px';
					existing.style.top = isOpen ? '-300px' : '0px';
				} else {
					initHandoverLayout();
				}
				return;
			}

            window.openScheduleOverlay = async function() {
            const now = new Date();
            const curKey = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}`;
            const SCHEDULE_URL = `https://raw.githubusercontent.com/ubase00070/monitoring_data_vault/main/monthly_schedule/schedule_for_mobile_${curKey}.json`;
            
            let overlay = document.getElementById('neubie-schedule-overlay');
            if (overlay) {
			  // 좌석모달 닫기
			  const m = overlay.querySelector('#nso-seat-modal');
			  if(m){ m.style.opacity='0'; m.style.pointerEvents='none'; }
			  const b = overlay.firstElementChild;
			  if(b) b.style.filter='';
			  overlay.style.display='flex';
              // 재열기 시에도 fetch
              fetch(SCHEDULE_URL+'?t='+Date.now())
                .then(r=>r.json())
                .then(data=>{
                  const key=monthKey(data);
                  if(key){ setCache(key,data); currentMonthKey=key; }
                  scheduleData=data;
                  const updated=overlay.querySelector('#nso-updated');
                  if(updated&&data.updatedAt) updated.textContent=new Date(data.updatedAt).toLocaleString('ko-KR')+' 데이터 기준';
                  renderCal();
                  const n1=overlay.querySelector('#nso-name1')?.value.trim();
                  const n2=overlay.querySelector('#nso-name2')?.value.trim();
                  if(n1||n2) runCompare();
                }).catch(()=>{});
			  return;
			}

            let SEAT_MAP = null;
            const seatRes = await fetch('https://raw.githubusercontent.com/ubase00070/monitoring_data_vault/main/monthly_schedule/seat_map.json?t='+Date.now());
            SEAT_MAP = await seatRes.json();
            const PARTITION_AFTER = 1;

            overlay = document.createElement('div');
            overlay.id = 'neubie-schedule-overlay';
            overlay.style.cssText = `
                position:fixed; inset:0; z-index:2147483646;
                background:transparent;
                display:flex; align-items:flex-start; justify-content:center; padding-top:20px;
                font-family:'Apple SD Gothic Neo','Noto Sans KR',sans-serif;
            `;

            let nsoTheme = localStorage.getItem('nv_nso_theme') === 'dark' ? 'dark' : 'light';

            const box = document.createElement('div');
            box.style.cssText = `
                border-radius:16px; padding:20px;
                width:min(96vw,820px); max-height:92vh;
				margin-top:0;
                overflow-y:auto; position:relative;
                background-size: 100% auto;
                background-position: center bottom;
                background-repeat: no-repeat;
                box-shadow: 0 4px 40px rgba(0,0,0,0.7);
                transition: background-color .2s ease;
            `;

            // CSS 변수는 overlay에 설정 — 좌석 모달이 나중에 box 밖(overlay 직속)으로
            // 옮겨가도(openSeat 참고) 같은 값을 계속 상속받도록 하기 위함
            function applyNsoTheme() {
                const NT = NSO_THEMES[nsoTheme];
                Object.entries({
                    '--nso-text': NT.text, '--nso-muted': NT.muted, '--nso-muted2': NT.muted2, '--nso-idx': NT.idx,
                    '--nso-cal-wrap-bg': NT.calWrapBg, '--nso-dow-bg': NT.dowBg,
                    '--nso-card-bg': NT.cardBg, '--nso-card-border': NT.cardBorder, '--nso-input-bg': NT.inputBg,
                    '--nso-day-bg': NT.dayBg, '--nso-day-border': NT.dayBorder,
                    '--nso-btn-bg': NT.btnBg, '--nso-btn-color': NT.btnColor,
                    '--nso-seat-empty-bg': NT.seatEmptyBg, '--nso-seat-empty-border': NT.seatEmptyBorder, '--nso-seat-off-bg': NT.seatOffBg,
                    '--nso-present-text': NT.presentText, '--nso-present-soft': NT.presentSoft,
                    '--nso-close-bg': NT.closeBg, '--nso-close-border': NT.closeBorder, '--nso-close-color': NT.closeColor,
                }).forEach(([k, v]) => overlay.style.setProperty(k, v));
                box.style.color = NT.text;
                box.style.backgroundImage = NT.bgImage;
                box.style.backgroundColor = NT.bgColor;
                const toggleBtn = box.querySelector('#nso-theme-toggle');
                if (toggleBtn) toggleBtn.textContent = nsoTheme === 'light' ? '☀️' : '🌙';
            }

            let nsoZoom = parseInt(localStorage.getItem('nv_nso_zoom') || '100');
            let scheduleData = null, compareResult = null;
            let calMode = localStorage.getItem('nv_nso_cal_mode') || 'work';
            let currentMonthKey = '', sel1 = '', sel2 = '';

            const LS = 'nv_data_cache';
            const getCache = () => { try{ return JSON.parse(localStorage.getItem(LS)||'{}'); }catch(e){ return {}; } };
            const setCache = (k,v) => { try{ const c=getCache(); c[k]=v; localStorage.setItem(LS,JSON.stringify(c)); }catch(e){} };
            const monthKey = d => { if(!d?.dates?.length) return ''; const [m]=d.dates[0].split('/').map(Number); return `${new Date().getFullYear()}-${String(m).padStart(2,'0')}`; };

            box.innerHTML = `
                <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
                <div style="display:flex;align-items:center;gap:8px;">
                    <span style="font-size:20px;font-weight:700;color:#4f8ef7;">📅 스케줄표 + 좌석 배치도</span>
                    <span id="nso-status" style="font-size:12px;color:var(--nso-muted);">로딩 중...</span>
                    <span id="nso-dot" style="width:7px;height:7px;border-radius:50%;background:#eab308;display:inline-block;"></span>
                    <span id="nso-updated" style="font-size:12px;color:var(--nso-muted2);"></span>
                </div>
                <div style="display:flex;align-items:center;gap:6px;">
                  <button id="nso-theme-toggle" title="다크/라이트 모드 전환" style="width:26px;height:26px;border:none;border-radius:5px;background:var(--nso-btn-bg);color:var(--nso-btn-color);font-size:14px;cursor:pointer;">🌙</button>
                  <button id="nso-zoom-out" style="width:26px;height:26px;border:none;border-radius:5px;background:var(--nso-btn-bg);color:var(--nso-btn-color);font-size:14px;cursor:pointer;">-</button>
                  <span id="nso-zoom-label" style="font-size:12px;color:var(--nso-muted);min-width:36px;text-align:center;">100%</span>
                  <button id="nso-zoom-in" style="width:26px;height:26px;border:none;border-radius:5px;background:var(--nso-btn-bg);color:var(--nso-btn-color);font-size:14px;cursor:pointer;">+</button>
                  <button id="nso-close" style="width:28px;height:28px;border:none;border-radius:5px;background:var(--nso-close-bg);border:1px solid var(--nso-close-border);color:var(--nso-close-color);font-size:16px;cursor:pointer;">✕</button>
                </div>
                </div>

                <!-- 달력 -->
                <div style="margin-bottom:120px;background:var(--nso-cal-wrap-bg);border-radius:12px;padding:12px;">
                <div style="display:flex;align-items:center;margin-bottom:10px;position:relative;">
                  <div style="font-size:11px;color:var(--nso-muted2);position:absolute;left:0;">(날짜 클릭 → 좌석 배치도)</div>
                  <div style="flex:1;display:flex;align-items:center;justify-content:center;gap:8px;">
                    <button id="nso-prev" style="width:28px;height:28px;border:1px solid var(--nso-card-border);border-radius:5px;background:var(--nso-btn-bg);color:var(--nso-btn-color);font-size:14px;cursor:pointer;">◀</button>
                    <div id="nso-cal-title" style="font-size:16px;font-weight:700;color:var(--nso-text);">로딩 중...</div>
                    <button id="nso-next" style="width:28px;height:28px;border:1px solid var(--nso-card-border);border-radius:5px;background:var(--nso-btn-bg);color:var(--nso-btn-color);font-size:14px;cursor:pointer;">▶</button>
                  </div>
                  <button id="nso-cal-mode" style="position:absolute;right:0;font-size:12px;padding:3px 8px;border-radius:6px;border:1px solid #f97316;background:rgba(249,115,22,0.1);color:#f97316;cursor:pointer;white-space:nowrap;">근무 기준</button>
                </div>
                <div id="nso-cal-grid" style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;"></div>
                </div>

                <!-- 검색 패널 -->
                <div style="position:sticky;bottom:0;background:var(--nso-card-bg);border:1px solid var(--nso-card-border);border-radius:9px;padding:12px 14px;margin-top:12px;">
                <div style="font-size:14px;color:var(--nso-muted);margin-bottom:9px;">👥 스케줄 비교(입력 시 저장됨)</div>
                <div style="display:flex;gap:6px;align-items:center;width:100%;">
                    <div style="flex:1;min-width:0;">
                    <input id="nso-name1" type="text" placeholder="이름..." autocomplete="off"
                        style="width:100%;background:var(--nso-input-bg);border:1.5px solid #f97316;border-radius:5px;padding:8px 10px;color:var(--nso-text);font-size:14px;box-sizing:border-box;"/>
                    </div>
                    <div style="flex:1;min-width:0;">
                    <input id="nso-name2" type="text" placeholder="이름..." autocomplete="off"
                        style="width:100%;background:var(--nso-input-bg);border:1.5px solid #a855f7;border-radius:5px;padding:8px 10px;color:var(--nso-text);font-size:14px;box-sizing:border-box;"/>
                    </div>
                    <button id="nso-compare" style="flex-shrink:0;padding:6px 14px;border:none;border-radius:5px;cursor:pointer;font-size:14px;font-weight:600;background:#4f8ef7;color:#fff;white-space:nowrap;">비교</button>
                    <button id="nso-clear" style="flex-shrink:0;padding:6px 14px;border:none;border-radius:5px;cursor:pointer;font-size:14px;font-weight:600;background:var(--nso-btn-bg);color:var(--nso-muted);border:1px solid var(--nso-card-border);white-space:nowrap;">초기화</button>
                </div>
                <div id="nso-overlap" style="font-size:13px;color:var(--nso-muted);padding:5px 10px;background:var(--nso-btn-bg);border-radius:5px;margin-top:7px;display:none;"></div>
                </div>

                <!-- 좌석 모달 -->
                <div id="nso-seat-modal" style="position:fixed;inset:0;background:transparent;display:flex;align-items:center;justify-content:center;z-index:2147483647;opacity:0;pointer-events:none;transition:opacity .18s;">
                <div style="background:var(--nso-card-bg);border:1px solid var(--nso-card-border);border-radius:12px;padding:18px;width:min(96vw,900px);max-height:92vh;overflow-y:auto;">
                    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;">
                    <div style="display:flex;align-items:center;justify-content:space-between;width:100%;">
                      <div style="font-size:16px;font-weight:700;color:var(--nso-text);">🪑 좌석 배치 — <span id="nso-seat-date" style="color:#4f8ef7;"></span></div>
                      <div style="font-size:16px;color:var(--nso-muted2);">(아무 데나 클릭하면 닫힘)</div>
                    </div>
                    </div>
                    <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:11px;font-size:12px;color:var(--nso-muted);">
                    <span><span style="width:8px;height:8px;border-radius:2px;background:#22c55e;display:inline-block;margin-right:3px;"></span>출근</span>
                    <span><span style="width:8px;height:8px;border-radius:2px;background:#eab308;display:inline-block;margin-right:3px;"></span>연차/반차/반반차/공가</span>
                    <span><span style="width:8px;height:8px;border-radius:2px;background:var(--nso-seat-off-bg);border:1px solid var(--nso-card-border);display:inline-block;margin-right:3px;"></span>미출근</span>
                    </div>
                    <div id="nso-seat-grid" style="display:grid;grid-template-columns:repeat(9,1fr);gap:6px;"></div>
                </div>
                </div>
            `;

            overlay.appendChild(box);
            document.body.appendChild(overlay);
            applyNsoTheme();

            box.querySelector('#nso-theme-toggle').onclick = () => {
                nsoTheme = nsoTheme === 'light' ? 'dark' : 'light';
                localStorage.setItem('nv_nso_theme', nsoTheme);
                applyNsoTheme();
                renderCal();
                if (sel1 || sel2) runCompare();
            };

            const DOW=['일','월','화','수','목','금','토'];
            const DOW_CLS=['#f87171','var(--nso-muted)','var(--nso-muted)','var(--nso-muted)','var(--nso-muted)','var(--nso-muted)','#60a5fa'];

            function renderCal() {
                const grid = box.querySelector('#nso-cal-grid');
                const title = box.querySelector('#nso-cal-title');
                if(!grid||!title||!scheduleData?.dates?.length) return;
                const [m0]=scheduleData.dates[0].split('/').map(Number);
                const year=new Date().getFullYear();
                title.textContent=`${year}년 ${m0}월`;
                const dim=new Date(year,m0,0).getDate();
                const today=new Date();
                grid.innerHTML='';
                DOW.forEach((d,i)=>{
                const el=document.createElement('div');
                el.style.cssText=`text-align:center;font-size:14px;font-weight:600;padding:4px 0;color:${DOW_CLS[i]};background:var(--nso-dow-bg);border-radius:3px;`;
                el.textContent=d; grid.appendChild(el);
                });
                const firstDow=new Date(year,m0-1,1).getDay();
                for(let i=0;i<firstDow;i++){
                const el=document.createElement('div'); grid.appendChild(el);
                }
                for(let d=1;d<=dim;d++){
                const dow=new Date(year,m0-1,d).getDay();
                const label=`${m0}/${d}`;
                const info=compareResult?compareResult[label]:null;
                const isToday=today.getFullYear()===year&&today.getMonth()===m0-1&&today.getDate()===d;
                const el=document.createElement('div');
                el.style.cssText=`background:var(--nso-day-bg);border:1.5px solid ${isToday?'#4f8ef7':'var(--nso-day-border)'};border-radius:6px;padding:5px 4px;min-height:70px;cursor:pointer;transition:all .12s;position:relative;`;
                const numEl=document.createElement('div');
                numEl.style.cssText=`font-size:14px;font-weight:600;color:${dow===0?'#f87171':dow===6?'#60a5fa':isToday?'#4f8ef7':'var(--nso-muted2)'};margin-bottom:3px;`;
                numEl.textContent=d; el.appendChild(numEl);
                if(info){
                    const {d1,d2,w1,w2}=info;
                    const isLeave1=d1?.status==='annual'||d1?.status==='public'||d1?.status==='dispatch';
                    const isLeave2=d2?.status==='annual'||d2?.status==='public'||d2?.status==='dispatch';
                    const show1 = calMode==='work' ? (w1 && !isLeave1) : (d1 ? (!w1||isLeave1) : false);
                    const show2 = calMode==='work' ? (w2 && !isLeave2) : (d2 ? (!w2||isLeave2) : false);

                    if(show1){
                      const b=document.createElement('div');
                      const st=d1?.status||'work';
                      const isOff1 = calMode!=='work';
                      b.style.cssText=`font-size:13px;border-radius:3px;padding:1px 4px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.4;
                        background:rgba(249,115,22,.18);
                        color:#f97316;
                        ${st==='half'||st==='half-half'?'border:1px dashed #f97316;':''}`;
                      const n1v=box.querySelector('#nso-name1').value.trim();
                      b.textContent=st==='half'?`${n1v}(반차)`:st==='half-half'?`${n1v}(반반차)`:
                        isOff1&&st==='annual'?`${n1v}(연차)`:
                        isOff1&&st==='public'?`${n1v}(공가)`:n1v;
                        isOff1&&st==='dispatch'?`${n1v}(파견)`:n1v;
                      el.appendChild(b);
                    }
                    if(show2){
                      const b=document.createElement('div');
                      const st=d2?.status||'work';
                      const isOff2 = calMode!=='work';
                      b.style.cssText=`font-size:13px;border-radius:3px;padding:1px 4px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.4;
                        background:rgba(168,85,247,.18);
                        color:#a855f7;
                        ${st==='half'||st==='half-half'?'border:1px dashed #a855f7;':''}`;
                      const n2v=box.querySelector('#nso-name2').value.trim();
                      b.textContent=st==='half'?`${n2v}(반차)`:st==='half-half'?`${n2v}(반반차)`:
                        isOff2&&st==='annual'?`${n2v}(연차)`:
                        isOff2&&st==='public'?`${n2v}(공가)`:n2v;
                        isOff2&&st==='dispatch'?`${n2v}(파견)`:n2v;
                      el.appendChild(b);
                    }
                }
                el.addEventListener('click',()=>openSeat(label));
                grid.appendChild(el);
                }
            }

            // 비교
            function runCompare(){
                sel1=box.querySelector('#nso-name1').value.trim();
                sel2=box.querySelector('#nso-name2').value.trim();
                if(!scheduleData||(!sel1&&!sel2)) return;
                const s1=scheduleData.staff.find(s=>s.name===sel1);
                const s2=scheduleData.staff.find(s=>s.name===sel2);
                if(!s1&&!s2) return;
                try{ localStorage.setItem('nv_name1',sel1); localStorage.setItem('nv_name2',sel2); }catch(e){}
                compareResult={};
                let c1=0,c2=0,ov=0;
                let off1=0,off2=0,offOv=0;
                for(const date of scheduleData.dates){
                const d1=s1?s1.schedule[date]:null, d2=s2?s2.schedule[date]:null;
                const w1=d1?d1.working:false, w2=d2?d2.working:false;
                const p1=d1?d1.present:false, p2=d2?d2.present:false;
                if(p1)c1++; if(p2)c2++; if(p1&&p2)ov++;
                if(!p1||(d1?.status==='annual'||d1?.status==='public'||d1?.status==='dispatch')) off1++;
                if(!p2||(d2?.status==='annual'||d2?.status==='public'||d2?.status==='dispatch')) off2++;
                if((!p1||(d1?.status==='annual'||d1?.status==='public'||d1?.status==='dispatch'))&&
                    (!p2||(d2?.status==='annual'||d2?.status==='public'||d2?.status==='dispatch'))) offOv++;
                compareResult[date]={d1,d2,w1,w2};
                }
                const d1Show=calMode==='work'?c1:off1;
                const d2Show=calMode==='work'?c2:off2;
                const ovShow=calMode==='work'?ov:offOv;
                const modeLabel=calMode==='work'?'근무':'휴무';
                const ov2=box.querySelector('#nso-overlap');
                if(ov2){
                ov2.style.display='block';
                ov2.innerHTML=
                    (s1?`<span style="color:#f97316;font-weight:700">${sel1}</span> <strong>${d1Show}일</strong>`:'') +
                    (s1&&s2?' | ':'') +
                    (s2?`<span style="color:#a855f7;font-weight:700">${sel2}</span> <strong>${d2Show}일</strong>`:'') +
                    (s1&&s2?` | ${modeLabel}겹침 <strong style="color:#4f8ef7">${ovShow}일</strong>`:'');
                }
                renderCal();
            }

            // 좌석 배치
            function openSeat(dateLabel){
              if(!scheduleData) return;
              const modal = box.querySelector('#nso-seat-modal') || overlay.querySelector('#nso-seat-modal');
              if(!modal) return;

              if(modal.parentNode === box) overlay.appendChild(modal);

              overlay.querySelector('#nso-seat-date').textContent=dateLabel;
            
              const pw=scheduleData.staff
                .filter(s=>s.schedule[dateLabel]?.present)
                .map(s=>({name:s.name,shiftType:s.shiftType,workTime:s.workTime,status:s.schedule[dateLabel].status}));
              const leaveMap={};
              scheduleData.staff.forEach(s=>{
                const d=s.schedule[dateLabel];
                if(d&&(d.status==='annual'||d.status==='public'||d.status==='dispatch')) leaveMap[s.name]=d.status;
              });
              renderSeat(pw,leaveMap);
              modal.style.opacity='1'; modal.style.pointerEvents='all';
              box.style.filter='blur(4px)';

              modal.onclick = () => {
                modal.style.opacity='0'; modal.style.pointerEvents='none';
                box.style.filter='';
              };
            }

            function renderSeat(pw,leaveMap){
                const pMap=Object.fromEntries(pw.map(w=>[w.name,w]));
                const grid=overlay.querySelector('#nso-seat-grid')
                if(!grid) return;
                grid.innerHTML='';
                let idx=0;
                for(let row=0;row<SEAT_MAP.length;row++){
                if(row===PARTITION_AFTER+1){
                    const pl=document.createElement('div');
                    pl.style.cssText='grid-column:1/-1;height:2px;background:linear-gradient(90deg,transparent,var(--nso-muted2) 20%,var(--nso-muted2) 80%,transparent);border-radius:1px;margin:3px 0;opacity:.35;';
                    grid.appendChild(pl);
                }
                for(let col=0;col<SEAT_MAP[row].length;col++){
                    const raw=SEAT_MAP[row][col]; idx++;
                    const el=document.createElement('div');
                    if(!raw){
                    el.style.cssText='background:var(--nso-seat-empty-bg);border:1.5px dashed var(--nso-seat-empty-border);border-radius:6px;padding:6px 2px;min-height:100px;';
                    el.innerHTML=`<span style="position:absolute;top:2px;right:3px;font-size:12px;color:var(--nso-idx);">${idx}</span>`;
                    grid.appendChild(el); continue;
                    }
                    const occ=raw.split('/').map(n=>n.trim());
                    const onPpl=occ.filter(n=>pMap[n]);
                    const isOn=onPpl.length>0;
                    const isHalf=isOn&&onPpl.some(n=>pMap[n].status==='half'||pMap[n].status==='half-half');
                    const bg=isOn?(isHalf?'rgba(234,179,8,.12)':'rgba(34,197,94,.15)'):'var(--nso-seat-off-bg)';
                    const bc=isOn?(isHalf?'#eab308':'#22c55e'):'var(--nso-card-border)';
                    el.style.cssText=`background:${bg};border:1.5px solid ${bc};border-radius:6px;padding:6px 2px;text-align:center;font-size:.62rem;font-weight:600;min-height:100px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;position:relative;${isOn?'':`opacity:.35;`}`;
                    el.innerHTML=`<span style="position:absolute;top:2px;right:3px;font-size:.48rem;color:var(--nso-idx);">${idx}</span>`;
                    if(occ.length>1){
                    const sd=document.createElement('div');
                    sd.style.cssText='display:flex;flex-direction:column;align-items:center;width:100%;gap:0;';
                    occ.forEach((name,i)=>{
                        const w=pMap[name];
                        const sp=document.createElement('div');
                        sp.style.cssText='display:flex;flex-direction:column;align-items:center;';
                        const ne=document.createElement('div');
                        ne.style.cssText=`font-size:13px;line-height:1.25;font-weight:700;color:${w?(isHalf?'#eab308':'var(--nso-present-text)'):'var(--nso-muted2)'};`;
                        ne.textContent=name; sp.appendChild(ne);
                        if(leaveMap[name]){
                        const bd=document.createElement('div');
                        bd.style.cssText='font-size:12px;border-radius:2px;padding:0 3px;margin-top:1px;font-weight:700;background:rgba(234,179,8,.25);color:#eab308;';
                        bd.textContent=leaveMap[name]==='annual'?'연차':leaveMap[name]==='dispatch'?'파견':'공가'; sp.appendChild(bd);
                        }
                        if(w&&(w.status==='half'||w.status==='half-half')){
                        const bd=document.createElement('div');
                        bd.style.cssText='font-size:12px;border-radius:2px;padding:0 3px;margin-top:1px;font-weight:700;background:rgba(234,179,8,.25);color:#eab308;';
                        bd.textContent=w.status==='half'?'반차':'반반차'; sp.appendChild(bd);
                        }
                        if(w){
                        const te=document.createElement('div');
                        te.style.cssText=`font-size:13px;color:${isHalf?'rgba(234,179,8,.75)':'var(--nso-present-soft)'};line-height:1.2;margin-top:1px;`;
                        te.textContent=w.workTime||w.shiftType||''; sp.appendChild(te);
                        }
                        sd.appendChild(sp);
                        if(i<occ.length-1){
                        const dv=document.createElement('div');
                        dv.style.cssText='font-size:.46rem;color:var(--nso-muted2);line-height:1;';
                        dv.textContent='/'; sd.appendChild(dv);
                        }
                    });
                    el.appendChild(sd);
                    } else {
                    const w=pMap[raw];
                    const ne=document.createElement('div');
                    ne.style.cssText=`font-size:13px;line-height:1.25;font-weight:700;color:${isOn?(isHalf?'#eab308':'var(--nso-present-text)'):'var(--nso-muted)'};`;
                    ne.textContent=raw; el.appendChild(ne);
                    if(leaveMap[raw]){
                        const bd=document.createElement('div');
                        bd.style.cssText='font-size:12px;border-radius:2px;padding:0 3px;margin-top:1px;font-weight:700;background:rgba(234,179,8,.25);color:#eab308;';
                        bd.textContent=leaveMap[raw]==='annual'?'연차':leaveMap[raw]==='dispatch'?'파견':'공가'; el.appendChild(bd);
                    }
                    if(w){
                        if(w.status==='half'||w.status==='half-half'){
                        const bd=document.createElement('div');
                        bd.style.cssText='font-size:12px;border-radius:2px;padding:0 3px;margin-top:1px;font-weight:700;background:rgba(234,179,8,.25);color:#eab308;';
                        bd.textContent=w.status==='half'?'반차':'반반차'; el.appendChild(bd);
                        }
                        const te=document.createElement('div');
                        te.style.cssText=`font-size:13px;color:${isHalf?'rgba(234,179,8,.75)':'var(--nso-present-soft)'};line-height:1.2;margin-top:1px;`;
                        te.textContent=w.workTime||w.shiftType||''; el.appendChild(te);
                    }
                    }
                    el.addEventListener('mouseenter', ev=>{
                    const NT=getNsoTheme();
                    let tip=document.getElementById('nso-tooltip');
                    if(!tip){ tip=document.createElement('div'); tip.id='nso-tooltip';
                        document.body.appendChild(tip);
                    }
                    tip.style.cssText=`position:fixed;background:${NT.cardBg};border:1px solid ${NT.cardBorder};border-radius:7px;padding:9px 12px;font-size:12px;z-index:2147483647;pointer-events:none;max-width:210px;line-height:1.55;box-shadow:0 4px 24px rgba(0,0,0,.45);`;
                    let html='';
                    occ.forEach((name,i)=>{
                        const w=pMap[name];
                        html+=`<div style="font-weight:700;color:${NT.text};margin-bottom:2px;">${name}</div>`;
                        if(w){
                        const ko={work:'출근',half:'반차','half-half':'반반차',annual:'연차',public:'공가',dispatch:'파견',off:'휴무',empty:'미출근'};
                        html+=`<div style="color:${NT.muted};">근무조: <span style="color:${NT.text};">${w.shiftType}</span></div>`;
                        html+=`<div style="color:${NT.muted};">시간: <span style="color:${NT.text};">${w.workTime}</span></div>`;
                        html+=`<div style="color:${NT.muted};">상태: <span style="color:${NT.text};">${ko[w.status]||w.status}</span></div>`;
                        } else { html+=`<div style="color:${NT.muted2};">미출근</div>`; }
                        if(i<occ.length-1) html+=`<hr style="border:none;border-top:1px solid ${NT.cardBorder};margin:4px 0;">`;
                    });
                    tip.innerHTML=html;
                    tip.style.display='block';
                    let x=ev.clientX+13, y=ev.clientY+13;
                    if(x+210>window.innerWidth) x=ev.clientX-220;
                    if(y+130>window.innerHeight) y=ev.clientY-140;
                    tip.style.left=x+'px'; tip.style.top=y+'px';
                    });
                    el.addEventListener('mouseleave',()=>{ const t=document.getElementById('nso-tooltip'); if(t) t.style.display='none'; });
                    grid.appendChild(el);
                }
                }
            }

            // 줌 버튼
            const updateZoom = (z) => {
			  nsoZoom = Math.max(100, Math.min(150, z));
			  localStorage.setItem('nv_nso_zoom', nsoZoom);
			  box.style.zoom = `${nsoZoom}%`; 
			  box.style.transform = '';      
			  box.querySelector('#nso-zoom-label').textContent = nsoZoom + '%';
			};
              box.querySelector('#nso-zoom-in').onclick = () => updateZoom(nsoZoom+10);
              box.querySelector('#nso-zoom-out').onclick = () => updateZoom(nsoZoom-10);
              box.querySelector('#nso-zoom-label').textContent = nsoZoom + '%';
			  box.style.zoom = `${nsoZoom}%`;

            box.querySelector('#nso-cal-mode').textContent = calMode==='work'?'근무 기준':'휴무 기준';
            
            const updateCalModeBtn = () => {
              const btn = box.querySelector('#nso-cal-mode');
              btn.textContent = calMode==='work'?'근무 기준':'휴무 기준';
              btn.style.borderColor = calMode==='work'?'#f97316':'#a855f7';
              btn.style.color = calMode==='work'?'#f97316':'#a855f7';
            };
            updateCalModeBtn();
            box.querySelector('#nso-cal-mode').onclick = () => {
              calMode = calMode==='work'?'off':'work';
              localStorage.setItem('nv_nso_cal_mode', calMode);
              updateCalModeBtn();
              if(sel1||sel2) runCompare(); else renderCal();
            };

            box.querySelector('#nso-close').onclick = () => {
                overlay.style.display = 'none';
                if (window._neubieScheduleCard) window._neubieScheduleCard.style.outline = 'none';
            };
            const BASE_URL = 'https://raw.githubusercontent.com/ubase00070/monitoring_data_vault/main/monthly_schedule/';

            async function loadMonthFromGithub(newKey) {
            const c = getCache();
            if(c[newKey] && new Date(c[newKey].updatedAt).toDateString()===new Date().toDateString()){
                currentMonthKey=newKey; scheduleData=c[newKey]; renderCal();
                if(sel1||sel2) runCompare();
                return;
            }
            status.textContent='로딩 중...'; dot.style.background='#eab308';
            try {
                const url = `${BASE_URL}schedule_for_mobile_${newKey}.json?t=${Date.now()}`;
                const res = await fetch(url);
                if(!res.ok) throw new Error('없음');
                const data = await res.json();
                setCache(newKey, data);
                currentMonthKey=newKey; scheduleData=data;
                status.textContent='완료'; dot.style.background='#22c55e';
                renderCal();
                if(sel1||sel2) runCompare();
            } catch(e) {
                status.textContent=`${newKey} 데이터 없음`; dot.style.background='#ef4444';
            }
            }

            box.querySelector('#nso-prev').onclick = () => {
            if(!currentMonthKey) return;
            const [y,m]=currentMonthKey.split('-').map(Number);
            const d=new Date(y,m-2,1);
            const newKey=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;
            loadMonthFromGithub(newKey);
            };

            box.querySelector('#nso-next').onclick = () => {
            if(!currentMonthKey) return;
            const [y,m]=currentMonthKey.split('-').map(Number);
            const d=new Date(y,m,1);
            const newKey=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;
            loadMonthFromGithub(newKey);
            };
            box.querySelector('#nso-compare').onclick = runCompare;
            box.querySelector('#nso-name1').addEventListener('keydown',e=>{ if(e.key==='Enter') box.querySelector('#nso-name2').focus(); });
            box.querySelector('#nso-name2').addEventListener('keydown',e=>{ if(e.key==='Enter') runCompare(); });
            box.querySelector('#nso-clear').onclick = () => {
                box.querySelector('#nso-name1').value=''; box.querySelector('#nso-name2').value='';
                sel1=''; sel2=''; compareResult=null;
                box.querySelector('#nso-overlap').style.display='none';
                renderCal();
            };

            try{
                const n1=localStorage.getItem('nv_name1')||'';
                const n2=localStorage.getItem('nv_name2')||'';
                if(n1) box.querySelector('#nso-name1').value=n1;
                if(n2) box.querySelector('#nso-name2').value=n2;
            }catch(e){}

            const status = box.querySelector('#nso-status');
            const dot = box.querySelector('#nso-dot');
            const updated = box.querySelector('#nso-updated');

            status.textContent='로딩 중...'; dot.style.background='#eab308';
            fetch(SCHEDULE_URL+'?t='+Date.now())
                .then(r=>r.json())
                .then(data=>{
                const key=monthKey(data);
                if(key){ setCache(key,data); currentMonthKey=key; }
                scheduleData=data;
                status.textContent='갱신 완료'; dot.style.background='#22c55e';
                if(data.updatedAt) updated.textContent=new Date(data.updatedAt).toLocaleString('ko-KR') + ' 데이터 기준';
                renderCal();
                const n1=box.querySelector('#nso-name1').value.trim();
                const n2=box.querySelector('#nso-name2').value.trim();
                if(n1||n2) runCompare();
                })
                .catch(()=>{ status.textContent='로드 실패'; dot.style.background='#ef4444'; });
            }

            window.openGamepadMenuOverlay = function() {
                const T = getNbTheme();
                const box = document.createElement('div');
                box.style.cssText = `background:${T.card}; color:${T.text}; border-radius:16px; padding:20px; width:100%; box-sizing:border-box; box-shadow:0 4px 40px rgba(0,0,0,0.7); pointer-events:auto;`;
                box.innerHTML = `
                    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;">
                        <span style="font-size:16px;font-weight:700;">🎮 패드 기능 & 테스터</span>
                        <button id="gpm-close" style="position:absolute; top:6px; right:8px; background:transparent; border:none; color:#aaa; font-size:20px; cursor:pointer; line-height:1; padding:4px 8px; border-radius:6px; transition:color 0.2s;">✕</button>
                    </div>
                    <div style="display:flex; flex-direction:column; gap:8px;">
                        <button id="gpm-guide" style="padding:10px; border-radius:8px; border:1px solid ${T.border}; background:transparent; color:${T.text}; cursor:pointer; text-align:left; font-size:14px;">🕹️ D-PAD 기능 변경점 설명</button>
                        <button id="gpm-tester" style="padding:10px; border-radius:8px; border:1px solid ${T.border}; background:transparent; color:${T.text}; cursor:pointer; text-align:left; font-size:14px;">🎮 컨트롤러 기능 작동 테스터</button>
                    </div>
                `;
                box.querySelector('#gpm-close').onclick = () => window.hideSharedPopup();
                { const _x = box.querySelector('#gpm-close'); const _d = getNbTheme().isDark; _x.onmouseenter = () => { _x.style.color = _d ? '#fff' : '#000'; }; _x.onmouseleave = () => { _x.style.color = '#aaa'; }; }
                box.querySelector('#gpm-guide').onclick = () => openGamepadGuideOverlay();
                box.querySelector('#gpm-tester').onclick = () => openGamepadTesterOverlay();
                window.showSharedPopup('gamepad-menu', box);
            };

            // 실시간 컨트롤러 테스터 — 사용자가 벡터화한 xbox_skeleton.svg 원본(여백 크롭) + 버튼별 투명 오버레이 + 스틱 기울임 시 캡 이동
            window.openGamepadTesterOverlay = function() {
                const box = document.createElement('div');
                box.dataset.fit = '1';
                { const TT = getNbTheme(); box.style.cssText = `background:${TT.isDark ? '#1e1e2e' : TT.card}; color:${TT.isDark ? '#e2e8f0' : TT.text}; width:100%; box-sizing:border-box; pointer-events:auto;`; }
                box.innerHTML = `
                    <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:4px; gap:10px; flex:none;">
                        <span style="font-size:15px; font-weight:700;">🎮 컨트롤러 기능 작동 테스터</span>
                        <button id="gpt-close" style="position:absolute; top:6px; right:8px; background:transparent; border:none; color:#aaa; font-size:20px; cursor:pointer; line-height:1; padding:4px 8px; border-radius:6px; transition:color 0.2s;">✕</button>
                    </div>
                    <div id="gpt-status" style="text-align:center; font-size:11px; color:${getNbTheme().isDark ? '#94a3b8' : '#5b5340'}; margin-bottom:4px; flex:none;">컨트롤러의 아무 버튼이나 눌러 연결하세요</div>
                    <div style="background:#f4ede0; border-radius:10px; padding:6px; flex:1; min-height:0; width:100%; box-sizing:border-box; display:flex;">
                    <svg viewBox="71 229 1251 930" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg" style="width:100%; height:100%; display:block; min-height:0;">
<path d="M0 0 C17.02 14.78 28.91 33.44 34.51 55.31 C34.81 56.29 35.11 57.27 35.41 58.28 C41.36 80.44 38.7 106.8 28.51 127.31 C28.23 127.89 27.95 128.47 27.67 129.06 C14.18 156.81 -7.86 175 -36.3 186.12 C-62.17 194.83 -91.15 193.22 -115.75 181.46 C-146.03 166.39 -164.89 143.27 -175.63 111.42 C-178.14 102.33 -178.8 93.86 -178.74 84.44 C-178.75 83.25 -178.75 82.06 -178.76 80.83 C-178.7 51.36 -166.63 26.24 -146.49 5.31 C-145.63 4.34 -145.63 4.34 -144.75 3.35 C-107.92 -37.09 -39.44 -33.37 0 0 Z " fill="#FDFDFD" transform="translate(1069.48876953125,444.68798828125)"/>
<path d="M0 0 C0.74 0.59 1.47 1.18 2.23 1.79 C21.3 17.65 33.82 42.58 37 67 C38.5 90.55 36.07 109.77 26 131 C25.52 132.04 25.03 133.08 24.53 134.15 C11.41 160.12 -12.6 176.82 -39.38 186.44 C-67.86 194.91 -98.01 191.08 -123.89 177.18 C-151.24 161.85 -168.06 136.95 -177.1 107.4 C-183.94 79.09 -177.99 49.25 -163.27 24.61 C-160.23 19.7 -156.9 15.26 -153 11 C-152.27 10.2 -152.27 10.2 -151.53 9.38 C-111.59 -33.94 -45.08 -38.44 0 0 Z " fill="#FDFDFD" transform="translate(617,662)"/>
<path d="M0 0 C2.3 -0 4.61 -0.01 6.91 -0.01 C13.17 -0.02 19.43 -0.01 25.69 0 C31.77 0.01 37.85 0.01 43.93 0.01 C56.35 -0 68.77 0 81.19 0.02 C93.49 0.03 105.78 0.04 118.07 0.04 C118.84 0.04 119.61 0.04 120.4 0.04 C123.51 0.04 126.63 0.04 129.74 0.04 C158.07 0.05 186.4 0.06 214.74 0.09 C241.45 0.11 268.16 0.12 294.88 0.13 C295.7 0.13 296.53 0.13 297.37 0.13 C300.7 0.13 304.02 0.13 307.34 0.13 C308.99 0.13 310.65 0.13 312.3 0.13 C313.95 0.13 315.61 0.13 317.26 0.13 C343.57 0.13 369.89 0.15 396.21 0.16 C403.9 0.16 411.59 0.17 419.29 0.17 C435.45 0.17 451.62 0.18 467.79 0.2 C474.47 0.2 481.16 0.21 487.84 0.21 C493.96 0.21 500.08 0.21 506.21 0.22 C508.42 0.23 510.63 0.23 512.84 0.23 C527.58 0.22 542.14 0.24 556.66 3.18 C557.56 3.36 558.45 3.53 559.38 3.72 C602.17 12.36 641.32 31.41 673.22 61.37 C673.75 61.86 674.28 62.36 674.83 62.87 C687.82 75.13 698.42 88.8 707.22 104.37 C707.61 105.04 708 105.72 708.4 106.41 C718.23 123.58 725.15 141.95 732.22 160.37 C732.67 161.53 732.67 161.53 733.13 162.72 C741.37 184.19 749.39 205.75 757.22 227.37 C757.51 228.16 757.79 228.95 758.09 229.76 C759.99 235.01 761.89 240.25 763.78 245.5 C764.4 247.22 765.02 248.94 765.64 250.66 C768.46 258.46 771.25 266.22 773.54 274.19 C774.25 276.47 775.11 278.63 776.03 280.83 C779.27 288.71 781.69 296.88 784.28 304.99 C785.08 307.48 785.88 309.97 786.68 312.46 C787.17 314 787.66 315.54 788.15 317.08 C789.5 321.28 790.96 325.42 792.53 329.54 C793.45 331.99 794.29 334.46 795.12 336.94 C795.45 337.93 795.78 338.92 796.13 339.94 C796.47 340.97 796.81 342 797.16 343.05 C797.51 344.13 797.87 345.2 798.24 346.31 C801.49 356.14 804.56 366.01 807.38 375.98 C807.63 376.89 807.89 377.8 808.16 378.74 C808.42 379.66 808.67 380.57 808.94 381.51 C810.41 386.66 811.98 391.74 813.72 396.8 C816.76 405.71 819.12 414.8 821.55 423.88 C822.41 427.05 823.31 430.21 824.22 433.37 C826.2 440.23 828.07 447.12 829.94 454.01 C831.09 458.26 832.25 462.5 833.47 466.73 C839.97 489.28 844.78 512.34 849.58 535.31 C850.14 537.99 850.72 540.66 851.31 543.33 C854.85 559.84 857.05 576.63 859.22 593.37 C859.31 594.03 859.41 594.69 859.5 595.37 C860.39 602.27 860.38 609.13 860.39 616.07 C860.39 617.38 860.4 618.7 860.4 620.05 C860.4 622.83 860.41 625.61 860.41 628.38 C860.41 631.18 860.41 633.99 860.43 636.79 C860.5 652.39 860.3 667.83 858.45 683.34 C858.14 686.06 857.94 688.79 857.74 691.52 C857.26 696.78 856.19 701.85 854.97 706.99 C854.75 707.94 854.53 708.89 854.3 709.87 C847.09 740.22 835.34 769.01 807.97 786.55 C785.29 799.93 761.17 803.48 735.28 803.68 C734.02 803.71 732.75 803.74 731.44 803.77 C705.62 803.94 685.54 788.17 667.85 770.99 C659.09 762.31 651.17 753.08 643.69 743.28 C642.11 741.23 640.52 739.19 638.92 737.15 C628.77 724.23 619.01 711.05 609.43 697.7 C601.57 686.76 593.45 676.03 585.22 665.37 C584.69 664.68 584.16 663.99 583.62 663.29 C574.3 651.22 564.49 639.63 554.22 628.37 C553.37 627.41 552.52 626.45 551.64 625.47 C526.34 597.19 493.12 573.83 454.22 571.37 C448.74 571.22 443.27 571.22 437.79 571.23 C436.14 571.22 434.49 571.22 432.83 571.22 C428.32 571.21 423.81 571.21 419.29 571.21 C414.41 571.21 409.53 571.2 404.66 571.19 C394 571.18 383.35 571.17 372.69 571.17 C366.03 571.16 359.37 571.16 352.71 571.16 C334.26 571.14 315.8 571.13 297.35 571.13 C296.17 571.13 294.99 571.13 293.77 571.13 C292 571.13 292 571.13 290.19 571.13 C287.79 571.13 285.39 571.13 283 571.13 C281.81 571.13 280.62 571.13 279.4 571.13 C260.14 571.12 240.89 571.11 221.63 571.08 C201.84 571.06 182.05 571.05 162.25 571.04 C151.15 571.04 140.05 571.04 128.95 571.02 C119.49 571 110.04 571 100.58 571.01 C95.76 571.01 90.94 571.01 86.13 571 C81.7 570.98 77.28 570.98 72.86 571 C71.27 571 69.68 571 68.09 570.99 C54.38 570.92 40.53 572.17 27.6 577.05 C26.9 577.31 26.2 577.57 25.49 577.83 C-4.68 589.35 -31.94 613.51 -51.64 638.66 C-53.66 641.21 -55.76 643.65 -57.9 646.09 C-65.38 654.62 -72.11 663.65 -78.85 672.76 C-81.38 676.18 -83.95 679.58 -86.51 682.98 C-91.83 690.03 -97.07 697.13 -102.22 704.3 C-109.52 714.49 -117.13 724.44 -124.78 734.37 C-125.3 735.05 -125.83 735.73 -126.37 736.43 C-129.46 740.45 -132.59 744.43 -135.78 748.37 C-136.43 749.18 -136.43 749.18 -137.1 750.01 C-155.63 772.77 -179.18 798.87 -209.78 803.37 C-214.65 803.61 -219.53 803.61 -224.4 803.62 C-225.44 803.62 -225.44 803.62 -226.5 803.62 C-238.15 803.6 -249.39 802.88 -260.78 800.37 C-261.55 800.2 -262.31 800.03 -263.1 799.86 C-288.1 794.21 -309.54 780.5 -323.69 758.78 C-338.08 735.8 -343.59 709.82 -346.47 683.21 C-346.67 681.39 -346.88 679.56 -347.1 677.74 C-354.13 618.95 -344.3 560.53 -330.53 503.51 C-329.49 499.14 -328.54 494.76 -327.59 490.37 C-326.25 484.2 -324.63 478.15 -322.84 472.1 C-321.59 467.69 -320.49 463.25 -319.4 458.8 C-317.03 449.17 -314.36 439.65 -311.58 430.13 C-310.76 427.29 -309.94 424.46 -309.12 421.62 C-304.85 406.82 -300.37 392.08 -295.78 377.37 C-295.56 376.68 -295.35 375.99 -295.13 375.28 C-288.14 352.86 -280.95 330.52 -273.43 308.27 C-272.29 304.88 -271.15 301.49 -270.02 298.1 C-207.14 110.32 -207.14 110.32 -172.85 73.59 C-170.98 71.59 -169.22 69.53 -167.47 67.43 C-154.95 53.17 -139.12 41.83 -122.78 32.37 C-122.17 32.01 -121.55 31.64 -120.92 31.27 C-101.71 19.95 -81.33 12.04 -59.78 6.37 C-58.81 6.1 -57.83 5.84 -56.83 5.56 C-38.18 0.83 -19.15 -0.08 0 0 Z M-57.28 14.24 C-58.28 14.5 -59.28 14.76 -60.3 15.03 C-113.11 29.08 -160.32 61.27 -188.2 108.78 C-196.15 122.75 -202.2 137.45 -208.02 152.41 C-208.79 154.4 -209.57 156.38 -210.35 158.37 C-234.21 218.96 -255.7 280.51 -276.03 342.37 C-276.25 343.05 -276.48 343.74 -276.71 344.44 C-281.71 359.66 -286.64 374.89 -291.16 390.26 C-292.12 393.51 -293.1 396.76 -294.09 400 C-301.84 425.65 -308.98 451.45 -315.78 477.37 C-316.07 478.46 -316.36 479.55 -316.65 480.67 C-325.58 514.55 -332.98 548.88 -337.31 583.66 C-337.79 587.43 -338.31 591.2 -338.84 594.96 C-344.58 638.13 -342.8 689.14 -327.78 730.37 C-327.5 731.13 -327.23 731.89 -326.94 732.67 C-323.52 741.89 -319.61 750.39 -313.78 758.37 C-313.12 759.28 -312.47 760.19 -311.8 761.13 C-295.59 782.33 -270.77 790.99 -245.18 794.54 C-229.71 796.38 -212.27 798.01 -197.78 791.37 C-196.8 790.95 -195.82 790.54 -194.8 790.12 C-172.54 779.99 -154.64 759.18 -139.78 740.37 C-139.28 739.73 -138.77 739.09 -138.25 738.44 C-129.17 726.93 -120.43 715.2 -111.78 703.37 C-103.83 692.5 -95.8 681.7 -87.61 671.01 C-84.04 666.34 -80.5 661.65 -77 656.92 C-68.43 645.34 -59.02 634.61 -49.24 624.05 C-47.15 621.77 -45.11 619.46 -43.09 617.12 C-36.32 609.35 -28.86 602.75 -20.78 596.37 C-20.27 595.96 -19.76 595.55 -19.23 595.12 C-0.57 580.2 21.87 566.64 46.1 564.25 C46.93 564.17 47.75 564.08 48.61 564 C57.02 563.21 65.38 563.08 73.82 563.09 C75.5 563.09 77.18 563.08 78.86 563.08 C83.41 563.06 87.97 563.06 92.53 563.06 C97.46 563.06 102.4 563.05 107.34 563.04 C118.11 563.01 128.87 563.01 139.64 563 C146.37 563 153.11 562.99 159.84 562.98 C178.53 562.96 197.21 562.95 215.89 562.94 C217.08 562.94 218.28 562.94 219.5 562.94 C221.92 562.94 224.34 562.94 226.75 562.94 C227.95 562.94 229.15 562.94 230.39 562.94 C231.59 562.94 232.79 562.94 234.03 562.94 C253.49 562.94 272.96 562.91 292.42 562.87 C312.46 562.84 332.49 562.82 352.52 562.82 C363.75 562.82 374.98 562.81 386.21 562.78 C395.76 562.75 405.32 562.75 414.88 562.76 C419.75 562.77 424.61 562.77 429.48 562.74 C477.07 562.53 512.84 575.81 547.22 609.37 C548.24 610.36 548.24 610.36 549.29 611.37 C556.96 618.84 564.51 626.27 571.12 634.7 C573.11 637.22 575.16 639.66 577.24 642.09 C583.16 648.99 588.75 656.11 594.22 663.37 C594.9 664.27 594.9 664.27 595.6 665.19 C605.09 677.76 614.43 690.45 623.73 703.16 C631.7 714.05 639.87 724.77 648.22 735.37 C648.96 736.31 649.7 737.25 650.45 738.22 C652.35 740.63 654.28 743 656.22 745.37 C656.63 745.87 657.05 746.38 657.47 746.89 C673.88 766.77 695.85 792.43 723.22 795.37 C754.44 797.05 789.01 792.75 813.59 771.77 C844.9 743.11 850.53 695.58 852.36 655.31 C852.6 648.02 852.66 640.73 852.66 633.43 C852.66 632.31 852.66 631.19 852.66 630.04 C852.64 608.51 850.75 587.59 847.22 566.37 C846.93 564.6 846.93 564.6 846.64 562.79 C845.38 555.27 843.86 547.82 842.22 540.37 C842.06 539.62 841.89 538.87 841.72 538.1 C838.19 521.95 834.64 505.81 830.58 489.78 C829.48 485.44 828.45 481.08 827.45 476.72 C825.28 467.27 822.72 457.97 819.95 448.68 C817.7 441.09 815.62 433.46 813.6 425.8 C811.47 417.79 809.18 409.93 806.45 402.09 C804.96 397.59 803.68 393.05 802.41 388.49 C799.37 377.68 795.97 367.01 792.5 356.33 C791.49 353.21 790.5 350.09 789.51 346.97 C784.48 331.18 779.29 315.44 773.97 299.74 C773.76 299.12 773.55 298.49 773.33 297.85 C764.1 270.58 754.35 243.5 744.38 216.5 C743.25 213.45 742.13 210.41 741.02 207.37 C732.15 183.2 723.03 159.16 713.22 135.37 C712.82 134.39 712.42 133.41 712 132.41 C705.6 116.95 697.52 102.58 687.22 89.37 C686.61 88.55 685.99 87.73 685.36 86.89 C670.29 67.54 651.46 51.53 630.22 39.37 C629.56 38.98 628.9 38.59 628.22 38.19 C606.51 25.47 584 17.26 559.41 12.05 C558.22 11.8 557.02 11.55 555.8 11.28 C554.05 10.93 554.05 10.93 552.26 10.57 C551.24 10.36 550.22 10.15 549.17 9.94 C535.75 8 522.22 8.22 508.7 8.23 C506.42 8.22 504.14 8.22 501.87 8.22 C495.64 8.21 489.41 8.21 483.18 8.21 C477.14 8.21 471.11 8.2 465.07 8.19 C448.91 8.18 432.75 8.17 416.59 8.17 C408.94 8.16 401.29 8.16 393.64 8.16 C367.41 8.14 341.18 8.13 314.96 8.13 C313.31 8.13 311.67 8.13 310.02 8.13 C308.37 8.13 306.73 8.13 305.08 8.13 C301.77 8.13 298.47 8.13 295.16 8.13 C294.34 8.13 293.52 8.13 292.68 8.13 C266.11 8.12 239.54 8.11 212.98 8.08 C184.85 8.06 156.72 8.05 128.59 8.04 C125.5 8.04 122.41 8.04 119.31 8.04 C118.17 8.04 118.17 8.04 117.01 8.04 C104.8 8.04 92.59 8.03 80.37 8.02 C68.09 8 55.8 8 43.51 8.01 C36.86 8.01 30.21 8.01 23.56 8 C17.46 7.98 11.36 7.98 5.26 8 C3.07 8 0.88 8 -1.32 7.99 C-20.19 7.92 -38.99 9.29 -57.28 14.24 Z " fill="#C7D9EC" transform="translate(440.77955627441406,334.63250732421875)"/>
<path d="M0 0 C0.85 0.63 1.69 1.25 2.56 1.9 C22.24 17.08 37.46 39.02 41.31 64 C44.96 93.09 39.34 120.46 21.31 143.94 C4.24 164.52 -18.24 178.29 -45 182 C-73.98 184.39 -100.56 177.27 -122.94 158.5 C-135.52 147.56 -144.8 134.48 -151 119 C-151.36 118.17 -151.71 117.33 -152.08 116.47 C-161.4 93.27 -160.12 66.94 -150.78 44.04 C-139.45 17.68 -120.04 -0.04 -94.12 -11.81 C-63.41 -23.68 -26.63 -19.89 0 0 Z M-112 32 C-112.59 32.58 -113.18 33.17 -113.79 33.77 C-126.9 47.68 -131.72 65.81 -131.46 84.41 C-131.22 91.6 -130.55 98.23 -128 105 C-127.47 106.48 -127.47 106.48 -126.93 107.99 C-119.47 127.37 -105.92 141.2 -87.42 150.27 C-69.58 157.99 -49.52 158.35 -31.44 151.31 C-12.42 143.49 2.6 129.5 10.71 110.46 C17.88 91.16 18.56 72.03 10.27 52.9 C4.17 39.6 -4.21 29.73 -16 21 C-16.95 20.28 -16.95 20.28 -17.91 19.54 C-47.58 -1.04 -88.09 7.46 -112 32 Z " fill="#FCFDFD" transform="translate(915,662)"/>
<path d="M0 0 C1.41 0.52 2.83 1.03 4.24 1.54 C17.77 6.63 28.55 14.01 39 24 C40.01 24.9 40.01 24.9 41.05 25.82 C54.73 38.46 62.64 56.22 67 74 C67.23 74.88 67.45 75.76 67.69 76.66 C73.16 101.27 66.66 128.61 53.62 149.78 C39.09 172.05 15.38 188.19 -10.5 194.09 C-16.76 195.3 -22.95 195.29 -29.31 195.25 C-31.01 195.26 -31.01 195.26 -32.75 195.27 C-43.6 195.25 -54.21 194.15 -64.44 190.38 C-65.15 190.12 -65.86 189.86 -66.59 189.59 C-91 180.36 -111.16 161.44 -121.96 137.78 C-123.38 134.54 -124.7 131.28 -126 128 C-126.51 126.72 -126.51 126.72 -127.03 125.41 C-134.99 103.5 -132.88 76.91 -123.39 55.88 C-122.93 54.93 -122.47 53.98 -122 53 C-121.26 51.45 -121.26 51.45 -120.51 49.87 C-107.63 24.35 -85.79 8.11 -59.3 -1.32 C-41.74 -6.74 -17.08 -6.79 0 0 Z M-41.54 22.05 C-57.87 23.12 -72.74 32.79 -84 44 C-84.69 44.65 -85.37 45.3 -86.08 45.98 C-98.38 58.54 -105.04 76.29 -105.38 93.69 C-104.6 116.78 -96.32 134.65 -80.07 150.94 C-64.17 165.75 -44.4 169.77 -23.38 169.14 C-18.32 168.85 -13.75 167.7 -9 166 C-8.01 165.65 -7.02 165.3 -6 164.93 C13.64 157.34 27.73 143.78 36.75 124.86 C44.1 108.05 45.18 86.58 38.48 69.38 C34.45 60.2 29.6 52.56 23 45 C22.48 44.39 21.96 43.77 21.43 43.14 C10.42 31.08 -6.79 23.17 -23 22 C-29.19 21.79 -35.36 21.93 -41.54 22.05 Z " fill="#FCFDFD" transform="translate(430,432)"/>
<path d="M0 0 C11.4 6.61 17.81 14.87 21.51 27.49 C22.94 34.04 22.89 40.57 22.84 47.23 C22.85 48.74 22.85 50.25 22.86 51.75 C22.86 54.89 22.85 58.02 22.83 61.15 C22.81 65.15 22.82 69.14 22.85 73.13 C22.86 76.23 22.86 79.34 22.85 82.44 C22.85 83.91 22.85 85.38 22.86 86.85 C22.9 95.03 22.62 102.01 18.31 109.19 C17.78 110.09 17.24 111 16.69 111.94 C11.12 117.22 3.66 120.23 -3.99 120.4 C-4.83 120.42 -5.67 120.43 -6.54 120.45 C-10.4 120.51 -14.27 120.56 -18.13 120.59 C-20.15 120.61 -22.18 120.65 -24.2 120.7 C-46.86 121.22 -46.86 121.22 -55.69 114.19 C-62.18 106.97 -63.79 101.14 -63.85 91.51 C-63.86 90.21 -63.87 88.9 -63.88 87.55 C-63.88 86.13 -63.89 84.71 -63.89 83.3 C-63.89 82.58 -63.9 81.85 -63.9 81.11 C-63.91 77.29 -63.92 73.48 -63.93 69.66 C-63.93 65.74 -63.96 61.82 -63.99 57.91 C-64 54.87 -64.01 51.83 -64.01 48.8 C-64.01 47.36 -64.02 45.91 -64.04 44.47 C-64.16 29.61 -61.4 17.95 -51 6.94 C-46.35 2.48 -41.68 -0.49 -35.69 -2.81 C-34.75 -3.18 -33.81 -3.54 -32.85 -3.92 C-21.99 -6.98 -9.85 -5.14 0 0 Z " fill="#FCFCFC" transform="translate(1079.9875,260.0125)"/>
<path d="M0 0 C17.02 14.78 28.91 33.44 34.51 55.31 C34.81 56.29 35.11 57.27 35.41 58.28 C41.36 80.44 38.7 106.8 28.51 127.31 C28.23 127.89 27.95 128.47 27.67 129.06 C14.18 156.81 -7.86 175 -36.3 186.12 C-62.17 194.83 -91.15 193.22 -115.75 181.46 C-146.03 166.39 -164.89 143.27 -175.63 111.42 C-178.14 102.33 -178.8 93.86 -178.74 84.44 C-178.75 83.25 -178.75 82.06 -178.76 80.83 C-178.7 51.36 -166.63 26.24 -146.49 5.31 C-145.63 4.34 -145.63 4.34 -144.75 3.35 C-107.92 -37.09 -39.44 -33.37 0 0 Z M-130.49 2.31 C-131.02 2.71 -131.54 3.11 -132.09 3.51 C-149.48 16.82 -160.83 34.55 -167.49 55.31 C-167.83 56.37 -168.17 57.44 -168.53 58.53 C-175.24 83.86 -169.79 110.48 -157.5 133.06 C-153.26 140.26 -148.3 146.33 -142.49 152.31 C-141.48 153.43 -141.48 153.43 -140.45 154.58 C-125.72 170.38 -103.11 181.43 -81.49 182.45 C-52.11 183.27 -27.04 178.53 -4.49 158.31 C-3.98 157.86 -3.47 157.41 -2.95 156.95 C9.44 145.8 17.57 132.82 23.51 117.31 C23.82 116.62 24.12 115.93 24.43 115.22 C33.61 93.84 31.14 67.13 22.91 45.97 C14.07 24.28 -1.19 6.83 -21.49 -4.69 C-22.47 -5.25 -23.46 -5.81 -24.48 -6.4 C-57.82 -24.22 -100.51 -20.31 -130.49 2.31 Z " fill="#C7DAEC" transform="translate(1069.48876953125,444.68798828125)"/>
<path d="M0 0 C17.01 14.77 28.93 33.45 34.51 55.31 C34.81 56.33 35.11 57.34 35.41 58.39 C40.44 77.61 38.96 100.85 31.51 119.31 C31.15 120.24 30.79 121.17 30.42 122.13 C18.3 152.46 -3.44 172.01 -32.95 184.81 C-58.14 194.67 -87.64 193.84 -112.49 183.31 C-140.17 170.81 -161.04 149.67 -172.29 121.3 C-176.9 108.93 -178.82 97.62 -178.74 84.44 C-178.75 83.25 -178.75 82.06 -178.76 80.83 C-178.7 51.36 -166.63 26.24 -146.49 5.31 C-145.63 4.34 -145.63 4.34 -144.75 3.35 C-132.5 -10.11 -113.69 -18.33 -96.49 -22.69 C-95.36 -23.03 -94.24 -23.38 -93.08 -23.73 C-61.36 -32.19 -24.5 -20.73 0 0 Z M-130.49 2.31 C-131.02 2.71 -131.54 3.11 -132.09 3.51 C-152.58 19.19 -164.57 41.07 -170.09 66.05 C-173.31 92.6 -168.19 119.31 -152.49 141.31 C-149.05 145.54 -145.29 149.42 -141.49 153.31 C-140.84 154.03 -140.2 154.75 -139.53 155.49 C-124.51 171.79 -101.35 181.41 -79.49 182.45 C-48.57 183.37 -24.07 175.67 -0.77 154.88 C10.52 144.18 18.09 131.85 23.51 117.31 C23.9 116.31 24.29 115.3 24.69 114.26 C33.96 88.72 30.32 61.44 19.1 37.28 C7.98 15.75 -9.98 -0.61 -32.11 -10.13 C-33.22 -10.6 -33.22 -10.6 -34.35 -11.09 C-45.96 -15.79 -57.28 -17.22 -69.74 -17.13 C-70.42 -17.12 -71.1 -17.12 -71.8 -17.12 C-93.75 -16.96 -112.85 -11 -130.49 2.31 Z " fill="#C7DAEC" transform="translate(469.48876953125,444.68798828125)"/>
<path d="M0 0 C0.74 0.59 1.47 1.18 2.23 1.79 C21.3 17.65 33.82 42.58 37 67 C38.5 90.55 36.07 109.77 26 131 C25.52 132.04 25.03 133.08 24.53 134.15 C11.41 160.12 -12.6 176.82 -39.38 186.44 C-67.86 194.91 -98.01 191.08 -123.89 177.18 C-151.24 161.85 -168.06 136.95 -177.1 107.4 C-183.94 79.09 -177.99 49.25 -163.27 24.61 C-160.23 19.7 -156.9 15.26 -153 11 C-152.27 10.2 -152.27 10.2 -151.53 9.38 C-111.59 -33.94 -45.08 -38.44 0 0 Z M-135 5 C-135.92 5.75 -136.84 6.49 -137.79 7.26 C-154.84 21.78 -165.53 42.22 -170 64 C-170.19 64.9 -170.38 65.8 -170.57 66.72 C-173.26 87.26 -170.1 107.41 -161 126 C-160.57 126.89 -160.14 127.79 -159.7 128.71 C-147.93 151.79 -127.01 169.43 -102.45 177.57 C-76.16 185.73 -48.3 183.49 -23.75 170.94 C-13.94 165.68 -5.87 158.76 2 151 C2.73 150.28 3.46 149.56 4.21 148.82 C21.7 130.44 29.71 105.04 29.4 80.07 C28.5 50.95 16.57 26.66 -4.38 6.69 C-17.44 -4.77 -33.21 -11.96 -50 -16 C-50.93 -16.23 -51.86 -16.45 -52.81 -16.69 C-81.95 -22.65 -112.5 -14.17 -135 5 Z " fill="#C7DAEC" transform="translate(617,662)"/>
<path d="M0 0 C1.57 1.34 3.14 2.7 4.69 4.06 C5.49 4.73 6.3 5.39 7.13 6.07 C24.14 20.5 34.83 39.77 40.69 61.06 C40.88 61.72 41.08 62.39 41.28 63.07 C43.03 69.7 43.03 76.33 43 83.16 C43 85.16 43.02 87.16 43.05 89.16 C43.06 101.89 41.01 113.85 36.44 125.75 C36.13 126.55 35.83 127.36 35.51 128.18 C25.03 155.03 3.76 175.55 -22.31 187.21 C-47.58 197.98 -78.11 199.11 -103.77 189.1 C-114.96 184.5 -124.86 178.59 -134.31 171.06 C-135.15 170.39 -135.99 169.73 -136.86 169.04 C-151.97 156.3 -161.65 139.37 -168.31 121.06 C-168.65 120.14 -168.99 119.21 -169.34 118.25 C-177.76 92.75 -174.66 63.53 -163.13 39.58 C-149.6 13.39 -126.97 -7.05 -98.81 -16.25 C-96.65 -16.84 -94.49 -17.41 -92.31 -17.94 C-90.54 -18.38 -90.54 -18.38 -88.72 -18.84 C-58.58 -25.48 -24.55 -19.24 0 0 Z M-141.9 21.99 C-152.39 34.68 -159.23 49.19 -163.31 65.06 C-163.56 65.97 -163.8 66.87 -164.05 67.8 C-169.53 91.88 -163.25 117.75 -151.34 138.84 C-135.99 163.18 -113.3 179.11 -85.38 185.94 C-57.89 190.75 -29.96 185.23 -7.06 169.17 C-2.56 165.72 1.6 161.98 5.69 158.06 C6.32 157.48 6.96 156.89 7.62 156.29 C22.8 141.91 33.53 117.9 34.88 97.14 C34.95 94.15 34.97 91.18 34.94 88.19 C34.93 87.13 34.92 86.08 34.91 84.99 C34.53 57.42 23.67 34.58 4.88 14.81 C-14.98 -4.3 -41.2 -13.54 -68.46 -13.42 C-96.85 -12.65 -123.17 0.82 -141.9 21.99 Z " fill="#C7DAEC" transform="translate(922.3125,656.9375)"/>
<path d="M0 0 C1.3 -0.01 1.3 -0.01 2.62 -0.03 C5.47 -0.06 8.33 -0.08 11.19 -0.1 C12.17 -0.11 13.14 -0.11 14.15 -0.12 C19.33 -0.15 24.51 -0.18 29.69 -0.2 C33.96 -0.21 38.24 -0.25 42.52 -0.3 C47.69 -0.36 52.86 -0.39 58.03 -0.4 C60 -0.41 61.96 -0.43 63.93 -0.46 C82.49 -0.72 82.49 -0.72 88.88 4.56 C95.07 11.15 96.81 16.45 96.7 25.39 C96.15 31.05 93.78 35.27 89.55 39.02 C83.38 43.34 79 44.66 71.63 44.63 C70.33 44.64 70.33 44.64 69.01 44.65 C66.16 44.68 63.32 44.68 60.47 44.68 C58.48 44.68 56.49 44.69 54.51 44.7 C50.34 44.71 46.18 44.72 42.02 44.71 C36.7 44.7 31.38 44.73 26.06 44.77 C21.95 44.8 17.85 44.8 13.74 44.8 C11.78 44.8 9.82 44.81 7.86 44.83 C-12.08 44.99 -12.08 44.99 -18.57 39.21 C-20.73 36.86 -20.73 36.86 -22.07 34.58 C-22.54 33.83 -23 33.07 -23.48 32.29 C-26.2 27.1 -26.23 21.94 -25.57 16.21 C-23.3 9.37 -18.83 4.69 -12.57 1.21 C-8.42 -0.02 -4.3 0.03 0 0 Z " fill="#FBFBFB" transform="translate(910.572998046875,249.791259765625)"/>
<path d="M0 0 C0.86 -0.01 1.72 -0.02 2.61 -0.03 C5.47 -0.05 8.32 -0.06 11.17 -0.06 C13.16 -0.07 15.15 -0.08 17.13 -0.09 C21.31 -0.11 25.48 -0.12 29.65 -0.12 C34.97 -0.12 40.3 -0.16 45.63 -0.21 C49.73 -0.24 53.84 -0.24 57.95 -0.25 C59.92 -0.25 61.88 -0.26 63.84 -0.28 C83.96 -0.48 83.96 -0.48 91.44 5.31 C93.7 7.66 93.7 7.66 95.01 9.93 C95.46 10.69 95.92 11.44 96.38 12.22 C99.13 17.64 99.47 23.65 97.83 29.49 C95.13 35.59 90.27 40.34 84.35 43.38 C80.5 44.61 76.83 44.6 72.83 44.6 C71.98 44.6 71.12 44.61 70.24 44.62 C67.41 44.64 64.59 44.64 61.77 44.64 C59.8 44.65 57.83 44.66 55.86 44.66 C51.73 44.67 47.61 44.68 43.48 44.68 C38.2 44.68 32.93 44.7 27.65 44.74 C23.59 44.76 19.52 44.76 15.45 44.76 C13.51 44.77 11.56 44.77 9.62 44.79 C6.89 44.81 4.17 44.8 1.44 44.79 C0.65 44.8 -0.15 44.81 -0.97 44.83 C-7.46 44.75 -12.67 42.85 -17.58 38.53 C-18.03 37.96 -18.47 37.39 -18.93 36.81 C-19.39 36.24 -19.86 35.67 -20.33 35.09 C-24.59 28.9 -24.36 22.65 -23.56 15.31 C-21.24 8.91 -16.42 4.91 -10.91 1.19 C-7.34 -0.15 -3.76 0 0 0 Z " fill="#FCFCFC" transform="translate(414.55712890625,249.693603515625)"/>
<g id="gpt-stick-rs-cap" transform="translate(0,0)"><path d="M0 0 C0.68 0.47 1.36 0.94 2.05 1.42 C16.85 12.89 26.87 32.45 29.73 50.69 C31.02 61.61 30.94 73.37 28 84 C27.54 85.72 27.54 85.72 27.07 87.46 C20.48 109.48 6.7 125.53 -13.14 136.78 C-19.24 139.97 -25.31 142.38 -32 144 C-32.65 144.17 -33.31 144.34 -33.98 144.51 C-39.47 145.86 -44.61 146.32 -50.25 146.25 C-51.08 146.24 -51.91 146.24 -52.76 146.23 C-76.76 145.81 -96.85 135.92 -113.51 118.87 C-128.73 101.34 -135.76 79.34 -134.23 56.27 C-131.98 33.82 -120.09 13.36 -102.78 -0.82 C-70.47 -24.87 -32.29 -22.5 0 0 Z M-106 14 C-106.59 14.58 -107.18 15.17 -107.79 15.77 C-120.9 29.68 -125.72 47.81 -125.46 66.41 C-125.22 73.6 -124.55 80.23 -122 87 C-121.47 88.48 -121.47 88.48 -120.93 89.99 C-113.47 109.37 -99.92 123.2 -81.42 132.27 C-63.58 139.99 -43.52 140.35 -25.44 133.31 C-6.42 125.49 8.6 111.5 16.71 92.46 C23.88 73.16 24.56 54.03 16.27 34.9 C10.17 21.6 1.79 11.73 -10 3 C-10.95 2.28 -10.95 2.28 -11.91 1.54 C-41.58 -19.04 -82.09 -10.54 -106 14 Z " fill="#090909" transform="translate(909,680)"/></g>
<g id="gpt-stick-ls-cap" transform="translate(0,0)"><path d="M0 0 C14.37 13.29 24.35 34.26 25.36 53.69 C25.99 74.95 20.24 96.03 6.09 112.4 C5.51 113.12 4.93 113.84 4.33 114.59 C-7.81 129.14 -27.04 139.38 -45.91 141.4 C-72.41 142.79 -93.84 137.23 -114.11 119.47 C-129.56 104.79 -138.78 83.53 -139.4 62.29 C-139.49 39.43 -131.79 18.66 -115.74 2.16 C-82.64 -30.12 -34.52 -28.94 0 0 Z M-67.45 -13.55 C-83.78 -12.48 -98.65 -2.81 -109.91 8.4 C-110.6 9.05 -111.28 9.7 -111.99 10.38 C-124.29 22.94 -130.95 40.69 -131.29 58.09 C-130.51 81.18 -122.23 99.05 -105.98 115.34 C-90.08 130.14 -70.31 134.17 -49.29 133.53 C-44.23 133.25 -39.66 132.1 -34.91 130.4 C-33.92 130.05 -32.93 129.69 -31.91 129.33 C-12.27 121.73 1.82 108.18 10.84 89.26 C18.19 72.45 19.27 50.98 12.57 33.77 C8.54 24.59 3.69 16.96 -2.91 9.4 C-3.43 8.78 -3.95 8.17 -4.48 7.54 C-15.49 -4.52 -32.7 -12.43 -48.91 -13.6 C-55.1 -13.81 -61.27 -13.67 -67.45 -13.55 Z " fill="#080808" transform="translate(455.91015625,467.6015625)"/></g>
<path d="M0 0 C3.62 3.62 4.25 6.47 4.44 11.44 C4.05 20.5 0.06 25.71 -6 32 C-6.53 32.55 -7.05 33.09 -7.6 33.66 C-9.41 35.53 -11.23 37.39 -13.06 39.25 C-13.65 39.85 -14.24 40.46 -14.85 41.08 C-22.29 48.53 -27.87 50.99 -38.4 51.33 C-47.07 50.23 -53.01 42.74 -59 37 C-59.93 36.12 -60.86 35.24 -61.82 34.34 C-68.45 27.94 -74.53 21.72 -75.31 12.19 C-75.25 7.8 -73.85 5.39 -71 2 C-67.01 -1.67 -63.02 -3.4 -58 -5.19 C-57.3 -5.45 -56.6 -5.71 -55.88 -5.97 C-38.65 -12.27 -15.38 -10.59 0 0 Z " fill="#FBFBFB" transform="translate(1033,457)"/>
<path d="M0 0 C5.27 3.06 9.58 7.36 13.94 11.56 C14.82 12.4 15.71 13.23 16.62 14.09 C23.5 20.73 29.86 27.28 30.38 37.25 C30.29 42.17 29.16 45.09 25.96 48.81 C22.08 52.17 17.74 53.89 12.94 55.56 C12.04 55.88 11.15 56.2 10.23 56.53 C-6.13 61.48 -24.44 59.21 -39.81 52.12 C-44.56 49.53 -47.33 46.76 -49.06 41.56 C-49.34 39.36 -49.34 39.36 -49.44 36.88 C-49.49 36.07 -49.54 35.26 -49.59 34.43 C-47.94 25.43 -39.94 18.95 -33.75 12.81 C-32.84 11.88 -31.93 10.95 -30.99 9.99 C-22.27 1.28 -12.61 -5.53 0 0 Z " fill="#F9F9F9" transform="translate(556.0625,764.4375)"/>
<path d="M0 0 C5.23 4.6 7.45 8.83 9.31 15.38 C9.63 16.44 9.63 16.44 9.96 17.52 C14.43 32.57 13.24 46.47 8.62 61.31 C8.25 62.6 8.25 62.6 7.87 63.91 C6.03 69.56 2.88 72.55 -1.69 76.12 C-6.21 78.13 -10.04 78.15 -14.62 76.51 C-21.9 73.07 -27.09 68.35 -32.69 62.62 C-33.99 61.35 -33.99 61.35 -35.31 60.06 C-41.39 53.93 -46.28 47.79 -48 39.18 C-47.62 24.51 -35.74 15.6 -26.05 5.76 C-18.65 -1.01 -9.58 -4.79 0 0 Z " fill="#FBFBFB" transform="translate(612.375,705.6875)"/>
<path d="M0 0 C4.67 2.32 8.33 6.01 12.05 9.6 C13.13 10.65 14.22 11.68 15.31 12.7 C17.2 14.48 19.07 16.27 20.94 18.06 C21.53 18.62 22.13 19.18 22.74 19.75 C28.01 24.92 31.64 30.99 32.12 38.5 C31.52 49.31 23.56 56.82 16.25 63.94 C15.34 64.86 14.43 65.78 13.49 66.73 C7.85 72.31 2.84 77.03 -5.16 78.59 C-10.71 78.52 -15.36 78.12 -19.44 74.06 C-29.13 59.35 -31.13 38.84 -27.72 21.79 C-25.35 12.98 -22.2 5.3 -14.44 0.06 C-10 -2.16 -4.63 -1.26 0 0 Z " fill="#FCFCFC" transform="translate(495.4375,705.9375)"/>
<path d="M0 0 C2.98 2.55 4.7 5.17 5.34 9.08 C5.51 18.85 1.08 24.39 -5.43 31.34 C-6.28 32.22 -7.13 33.1 -8 34 C-8.45 34.48 -8.91 34.96 -9.38 35.45 C-14.47 40.83 -19.22 45.82 -26 49 C-26.63 49.35 -27.25 49.7 -27.89 50.07 C-30.32 51.14 -32.1 51.33 -34.75 51.38 C-35.55 51.4 -36.35 51.43 -37.17 51.46 C-46.32 49.97 -52.07 43.52 -58.27 37.2 C-59.81 35.62 -61.38 34.06 -62.95 32.51 C-74.43 20.96 -74.43 20.96 -74.44 12 C-74.27 6.83 -73.78 3.78 -70 0 C-51.48 -14.37 -18.58 -12.43 0 0 Z " fill="#FCFCFC" transform="translate(580,674)"/>
<path d="M0 0 C7.3 3.94 9.49 10.27 12 17.81 C17.2 35.22 15.9 52.23 8.5 68.86 C6.09 73.24 3.55 76.39 -1.19 78.23 C-7.77 79.56 -13.13 78.05 -18.91 74.82 C-21.83 72.79 -23.86 70.53 -26.07 67.74 C-27.85 65.64 -29.65 63.76 -31.63 61.85 C-32.25 61.25 -32.88 60.64 -33.52 60.02 C-34.78 58.81 -36.04 57.61 -37.31 56.42 C-42.06 51.81 -44.72 47.88 -45.59 41.14 C-45.58 40.16 -45.57 39.18 -45.57 38.17 C-45.57 37.19 -45.58 36.21 -45.59 35.2 C-44.5 27.1 -38.58 21.89 -33.19 16.23 C-32.74 15.76 -32.29 15.28 -31.83 14.79 C-23.41 5.9 -13.35 -4.66 0 0 Z " fill="#FBFBFB" transform="translate(1063.19140625,487.765625)"/>
<path d="M0 0 C1.48 0.07 1.48 0.07 2.98 0.13 C12.02 2.19 18.19 9.33 24.5 15.69 C25.38 16.55 26.27 17.42 27.18 18.31 C32.84 23.98 38.27 29.51 38.69 37.94 C38.01 44.02 36.56 48.12 31.81 52.06 C18.77 61.06 -0.62 61.9 -15.91 59.54 C-19.68 58.7 -23.21 57.4 -26.75 55.88 C-27.54 55.56 -28.32 55.25 -29.13 54.93 C-34.54 52.55 -38.07 49.23 -40.75 43.88 C-40.99 41.77 -40.99 41.77 -41.06 39.25 C-41.1 38.43 -41.14 37.62 -41.18 36.77 C-39.85 27.74 -33.57 22.13 -27.32 16.04 C-25.81 14.56 -24.31 13.07 -22.81 11.57 C-15.66 4.49 -10.45 -0.62 0 0 Z " fill="#FCFCFC" transform="translate(1000.75,546.125)"/>
<path d="M0 0 C6.54 2.82 11.55 8.2 16.6 13.09 C17.93 14.38 19.29 15.64 20.64 16.89 C27.85 23.73 32.24 29.32 32.74 39.49 C32.94 48.59 27.27 54.37 21.3 60.64 C19.56 62.39 17.81 64.13 16.05 65.87 C15.17 66.76 14.3 67.64 13.39 68.56 C12.54 69.41 11.68 70.26 10.8 71.14 C10.03 71.91 9.26 72.67 8.47 73.46 C2.85 78.18 -1.97 79.07 -9.11 78.82 C-13.24 78.34 -15.03 77.48 -17.95 74.49 C-25.38 63.39 -27.47 52.87 -27.39 39.68 C-27.41 38.5 -27.43 37.32 -27.45 36.1 C-27.44 24.87 -25.23 13.4 -17.95 4.49 C-12.36 -0.58 -7.41 -1.93 0 0 Z " fill="#FBFBFB" transform="translate(946.94921875,488.5078125)"/>
<path d="M0 0 C6.94 4.64 12.08 12.56 13.75 20.75 C14.82 31.2 12.24 40.75 5.58 48.96 C-1.31 55.67 -9.66 58.74 -19.13 59.12 C-28.33 58.94 -35.53 54.88 -42.25 48.75 C-49.11 41.18 -50.85 33.24 -50.6 23.22 C-49.72 14.37 -45.78 7.7 -39.25 1.75 C-26.96 -7.6 -13.32 -7.38 0 0 Z " fill="#FBFBFB" transform="translate(617.25390625,506.25)"/>
<path d="M0 0 C7.32 5.19 13.32 11.95 15 21 C15.97 31.27 15.14 39.38 9 48 C3 54.96 -3.99 59.29 -13.17 60.38 C-23.37 60.76 -30.49 58.4 -38.31 51.88 C-45.76 44.61 -48.45 38.31 -48.62 28 C-48.5 18.63 -46.12 12.16 -39.75 5.19 C-28.79 -4.96 -13.21 -7.8 0 0 Z " fill="#FDFDFD" transform="translate(821,505)"/>
<path d="M0 0 C8.99 7.53 14.22 16.45 17.09 27.75 C17.36 31.07 17.36 31.07 17.38 34.52 C17.4 35.83 17.41 37.14 17.42 38.48 C17.43 39.89 17.43 41.3 17.43 42.71 C17.44 44.17 17.44 45.64 17.45 47.1 C17.46 50.17 17.47 53.24 17.46 56.3 C17.46 60.2 17.49 64.1 17.53 68.01 C17.55 71.03 17.55 74.06 17.55 77.09 C17.55 78.52 17.56 79.96 17.58 81.4 C17.68 91.8 17.04 101.49 10.03 109.69 C0.26 118.19 -12.21 117.41 -24.41 117.33 C-27.47 117.32 -30.52 117.35 -33.57 117.39 C-35.54 117.39 -37.5 117.39 -39.47 117.38 C-40.37 117.4 -41.27 117.41 -42.19 117.42 C-49.67 117.31 -56.19 115.09 -61.83 110.03 C-69.82 101.66 -69.38 91.51 -69.38 80.64 C-69.38 79.07 -69.39 77.5 -69.4 75.92 C-69.41 72.63 -69.41 69.34 -69.41 66.05 C-69.4 61.86 -69.43 57.67 -69.47 53.49 C-69.5 50.24 -69.5 46.99 -69.5 43.74 C-69.5 42.2 -69.51 40.65 -69.53 39.11 C-69.67 25.31 -66.71 13.99 -56.91 3.75 C-40.92 -11 -17.91 -12.94 0 0 Z M-53.91 12.75 C-58.9 20.26 -61.01 26.36 -61.08 35.36 C-61.1 36.68 -61.11 38 -61.12 39.36 C-61.13 40.79 -61.14 42.22 -61.14 43.65 C-61.15 44.38 -61.15 45.1 -61.16 45.85 C-61.18 49.69 -61.19 53.53 -61.2 57.37 C-61.21 61.33 -61.25 65.28 -61.29 69.23 C-61.31 72.28 -61.32 75.34 -61.32 78.39 C-61.33 79.85 -61.34 81.3 -61.36 82.76 C-61.61 93.45 -61.61 93.45 -56.91 102.75 C-52.99 106.29 -50.6 107.87 -45.37 107.93 C-44.43 107.94 -43.49 107.96 -42.52 107.97 C-40.98 107.98 -40.98 107.98 -39.42 107.99 C-38.37 108 -37.33 108.01 -36.25 108.02 C-34.02 108.03 -31.8 108.04 -29.58 108.05 C-26.18 108.07 -22.79 108.11 -19.4 108.15 C-17.24 108.16 -15.08 108.17 -12.92 108.18 C-11.91 108.2 -10.9 108.21 -9.85 108.23 C-4.04 108.21 -0.38 107.85 4.09 103.75 C7.62 99.27 8.6 96.33 8.64 90.65 C8.65 89.97 8.66 89.29 8.67 88.58 C8.7 86.33 8.7 84.09 8.7 81.84 C8.7 80.26 8.71 78.69 8.72 77.11 C8.74 73.81 8.74 70.5 8.73 67.2 C8.71 63 8.75 58.79 8.79 54.59 C8.82 51.33 8.82 48.07 8.82 44.82 C8.82 43.27 8.83 41.72 8.85 40.17 C8.99 28 6.7 18.63 -1.66 9.32 C-9.74 1.85 -18.62 -0.7 -29.39 -0.58 C-39.19 0.35 -47.57 5.32 -53.91 12.75 Z " fill="#0A0A0A" transform="translate(330.00625,259.99609375)"/>
<path d="M0 0 C11.4 6.61 17.81 14.87 21.51 27.49 C22.94 34.04 22.89 40.57 22.84 47.23 C22.85 48.74 22.85 50.25 22.86 51.75 C22.86 54.89 22.85 58.02 22.83 61.15 C22.81 65.15 22.82 69.14 22.85 73.13 C22.86 76.23 22.86 79.34 22.85 82.44 C22.85 83.91 22.85 85.38 22.86 86.85 C22.9 95.03 22.62 102.01 18.31 109.19 C17.78 110.09 17.24 111 16.69 111.94 C11.12 117.22 3.66 120.23 -3.99 120.4 C-4.83 120.42 -5.67 120.43 -6.54 120.45 C-10.4 120.51 -14.27 120.56 -18.13 120.59 C-20.15 120.61 -22.18 120.65 -24.2 120.7 C-46.86 121.22 -46.86 121.22 -55.69 114.19 C-62.18 106.97 -63.79 101.14 -63.85 91.51 C-63.86 90.21 -63.87 88.9 -63.88 87.55 C-63.88 86.13 -63.89 84.71 -63.89 83.3 C-63.89 82.58 -63.9 81.85 -63.9 81.11 C-63.91 77.29 -63.92 73.48 -63.93 69.66 C-63.93 65.74 -63.96 61.82 -63.99 57.91 C-64 54.87 -64.01 51.83 -64.01 48.8 C-64.01 47.36 -64.02 45.91 -64.04 44.47 C-64.16 29.61 -61.4 17.95 -51 6.94 C-46.35 2.48 -41.68 -0.49 -35.69 -2.81 C-34.75 -3.18 -33.81 -3.54 -32.85 -3.92 C-21.99 -6.98 -9.85 -5.14 0 0 Z M-46.69 14.19 C-52.62 21.87 -55.91 29.09 -55.98 38.91 C-55.99 40.21 -56 41.5 -56.02 42.84 C-56.02 44.23 -56.02 45.63 -56.02 47.03 C-56.03 48.48 -56.04 49.93 -56.04 51.38 C-56.06 54.41 -56.06 57.44 -56.06 60.47 C-56.06 64.34 -56.09 68.21 -56.12 72.08 C-56.14 75.07 -56.15 78.06 -56.14 81.06 C-56.15 82.48 -56.16 83.91 -56.17 85.33 C-56.25 93.34 -56.19 99.41 -51.69 106.19 C-47.86 109.74 -45.41 111.31 -40.24 111.35 C-39.32 111.36 -38.4 111.37 -37.45 111.38 C-36.45 111.38 -35.45 111.39 -34.42 111.39 C-32.88 111.4 -32.88 111.4 -31.31 111.41 C-29.14 111.42 -26.96 111.42 -24.79 111.43 C-21.46 111.44 -18.14 111.47 -14.82 111.5 C-12.71 111.51 -10.6 111.51 -8.48 111.52 C-7.49 111.53 -6.5 111.54 -5.48 111.55 C0.84 111.53 5.31 111.21 9.98 106.51 C15.44 99.7 15.14 92.6 15 84.22 C15 82.78 15 81.34 15 79.89 C15 76.88 14.97 73.87 14.93 70.86 C14.88 67.03 14.87 63.19 14.87 59.36 C14.87 56.38 14.85 53.41 14.83 50.43 C14.82 49.02 14.82 47.61 14.81 46.19 C14.77 34 13.4 23.71 5.31 14.19 C-2.17 6.81 -10.76 3.07 -21.25 2.69 C-31.32 3.06 -39.59 7.05 -46.69 14.19 Z " fill="#060606" transform="translate(1079.9875,260.0125)"/>
<path d="M0 0 C0.86 -0.01 1.72 -0.02 2.61 -0.03 C5.47 -0.05 8.32 -0.06 11.17 -0.06 C13.16 -0.07 15.15 -0.08 17.13 -0.09 C21.31 -0.11 25.48 -0.12 29.65 -0.12 C34.97 -0.12 40.3 -0.16 45.63 -0.21 C49.73 -0.24 53.84 -0.24 57.95 -0.25 C59.92 -0.25 61.88 -0.26 63.84 -0.28 C83.96 -0.48 83.96 -0.48 91.44 5.31 C93.7 7.66 93.7 7.66 95.01 9.93 C95.46 10.69 95.92 11.44 96.38 12.22 C99.13 17.64 99.47 23.65 97.83 29.49 C95.13 35.59 90.27 40.34 84.35 43.38 C80.5 44.61 76.83 44.6 72.83 44.6 C71.98 44.6 71.12 44.61 70.24 44.62 C67.41 44.64 64.59 44.64 61.77 44.64 C59.8 44.65 57.83 44.66 55.86 44.66 C51.73 44.67 47.61 44.68 43.48 44.68 C38.2 44.68 32.93 44.7 27.65 44.74 C23.59 44.76 19.52 44.76 15.45 44.76 C13.51 44.77 11.56 44.77 9.62 44.79 C6.89 44.81 4.17 44.8 1.44 44.79 C0.65 44.8 -0.15 44.81 -0.97 44.83 C-7.46 44.75 -12.67 42.85 -17.58 38.53 C-18.03 37.96 -18.47 37.39 -18.93 36.81 C-19.39 36.24 -19.86 35.67 -20.33 35.09 C-24.59 28.9 -24.36 22.65 -23.56 15.31 C-21.24 8.91 -16.42 4.91 -10.91 1.19 C-7.34 -0.15 -3.76 0 0 0 Z M-14.56 15.31 C-16.16 18.51 -15.91 21.82 -15.56 25.31 C-13.6 30.65 -10.64 33.76 -5.56 36.31 C-2.95 36.42 -0.36 36.47 2.25 36.48 C3.06 36.49 3.87 36.5 4.7 36.5 C7.38 36.52 10.05 36.53 12.73 36.54 C13.65 36.55 14.56 36.55 15.5 36.56 C20.35 36.58 25.2 36.59 30.04 36.6 C35.04 36.61 40.04 36.65 45.03 36.69 C48.88 36.71 52.73 36.72 56.58 36.72 C58.42 36.73 60.26 36.74 62.1 36.76 C64.69 36.78 67.27 36.78 69.86 36.78 C70.61 36.79 71.36 36.8 72.14 36.82 C77.65 36.76 81.8 35.3 86.44 32.31 C89.51 29.14 89.71 26.13 89.94 21.87 C89.84 18.12 89.55 15.7 87.19 12.74 C82.28 8.39 78.59 8 72.13 7.97 C71.29 7.96 70.46 7.95 69.6 7.93 C66.83 7.9 64.07 7.88 61.3 7.86 C60.36 7.86 59.41 7.85 58.44 7.84 C53.43 7.81 48.42 7.78 43.41 7.77 C38.25 7.75 33.09 7.7 27.92 7.63 C23.94 7.58 19.97 7.57 15.99 7.56 C14.08 7.56 12.18 7.54 10.28 7.51 C-3.96 6.84 -3.96 6.84 -14.56 15.31 Z " fill="#030303" transform="translate(414.55712890625,249.693603515625)"/>
<path d="M0 0 C1.3 -0.01 1.3 -0.01 2.62 -0.03 C5.47 -0.06 8.33 -0.08 11.19 -0.1 C12.17 -0.11 13.14 -0.11 14.15 -0.12 C19.33 -0.15 24.51 -0.18 29.69 -0.2 C33.96 -0.21 38.24 -0.25 42.52 -0.3 C47.69 -0.36 52.86 -0.39 58.03 -0.4 C60 -0.41 61.96 -0.43 63.93 -0.46 C82.49 -0.72 82.49 -0.72 88.88 4.56 C95.07 11.15 96.81 16.45 96.7 25.39 C96.15 31.05 93.78 35.27 89.55 39.02 C83.38 43.34 79 44.66 71.63 44.63 C70.33 44.64 70.33 44.64 69.01 44.65 C66.16 44.68 63.32 44.68 60.47 44.68 C58.48 44.68 56.49 44.69 54.51 44.7 C50.34 44.71 46.18 44.72 42.02 44.71 C36.7 44.7 31.38 44.73 26.06 44.77 C21.95 44.8 17.85 44.8 13.74 44.8 C11.78 44.8 9.82 44.81 7.86 44.83 C-12.08 44.99 -12.08 44.99 -18.57 39.21 C-20.73 36.86 -20.73 36.86 -22.07 34.58 C-22.54 33.83 -23 33.07 -23.48 32.29 C-26.2 27.1 -26.23 21.94 -25.57 16.21 C-23.3 9.37 -18.83 4.69 -12.57 1.21 C-8.42 -0.02 -4.3 0.03 0 0 Z M-15.95 15.02 C-17.93 18.91 -18.24 20.89 -17.57 25.21 C-15.25 30.38 -12.75 33.71 -7.57 36.21 C-4.71 36.5 -2.07 36.63 0.79 36.61 C1.62 36.62 2.45 36.63 3.31 36.63 C6.04 36.65 8.78 36.65 11.52 36.64 C13.42 36.65 15.33 36.65 17.24 36.66 C21.23 36.67 25.22 36.66 29.22 36.65 C34.33 36.64 39.44 36.66 44.55 36.69 C48.49 36.71 52.43 36.71 56.36 36.71 C58.25 36.7 60.13 36.71 62.02 36.72 C64.66 36.74 67.29 36.73 69.93 36.71 C70.71 36.72 71.48 36.73 72.28 36.74 C77.48 36.67 80.41 35.47 84.43 32.21 C87.32 28.91 88.32 26.3 88.74 21.9 C88.36 17.44 87.29 15.6 84.43 12.21 C79.69 8.33 75.89 7.63 69.95 7.69 C69.12 7.68 68.29 7.68 67.43 7.67 C64.7 7.65 61.97 7.66 59.24 7.68 C57.33 7.67 55.43 7.67 53.52 7.67 C49.54 7.66 45.55 7.67 41.56 7.69 C36.46 7.71 31.35 7.7 26.25 7.67 C22.32 7.66 18.38 7.66 14.45 7.67 C12.57 7.68 10.69 7.67 8.8 7.66 C6.17 7.65 3.54 7.67 0.91 7.69 C0.13 7.68 -0.64 7.67 -1.44 7.67 C-8.07 7.77 -11.73 10.03 -15.95 15.02 Z " fill="#030303" transform="translate(910.572998046875,249.791259765625)"/>
<path d="M0 0 C1.48 0.07 1.48 0.07 2.98 0.13 C12.02 2.19 18.19 9.33 24.5 15.69 C25.38 16.55 26.27 17.42 27.18 18.31 C32.84 23.98 38.27 29.51 38.69 37.94 C38.01 44.02 36.56 48.12 31.81 52.06 C18.77 61.06 -0.62 61.9 -15.91 59.54 C-19.68 58.7 -23.21 57.4 -26.75 55.88 C-27.54 55.56 -28.32 55.25 -29.13 54.93 C-34.54 52.55 -38.07 49.23 -40.75 43.88 C-40.99 41.77 -40.99 41.77 -41.06 39.25 C-41.1 38.43 -41.14 37.62 -41.18 36.77 C-39.85 27.74 -33.57 22.13 -27.32 16.04 C-25.81 14.56 -24.31 13.07 -22.81 11.57 C-15.66 4.49 -10.45 -0.62 0 0 Z M-10.55 11.89 C-11.24 12.53 -11.92 13.16 -12.63 13.82 C-13.33 14.5 -14.03 15.18 -14.75 15.88 C-15.45 16.54 -16.14 17.21 -16.86 17.9 C-18.97 19.96 -21.05 22.04 -23.12 24.12 C-23.84 24.83 -24.55 25.54 -25.28 26.27 C-26.3 27.29 -26.3 27.29 -27.34 28.33 C-27.94 28.94 -28.55 29.55 -29.18 30.18 C-31.72 32.93 -32.71 34.55 -33.12 38.31 C-32.68 42.57 -31.99 43.22 -28.75 45.88 C-25.75 47.39 -25.75 47.39 -22.44 48.56 C-21.35 48.98 -20.26 49.4 -19.14 49.82 C-5.41 54.08 10.97 53.04 23.94 46.81 C27.2 45.09 27.2 45.09 29.25 42.88 C30.13 39.11 30.14 35.45 28.21 32.03 C26.34 29.84 24.32 27.88 22.25 25.88 C21.03 24.62 19.8 23.37 18.59 22.11 C17.25 20.74 15.9 19.37 14.56 18 C13.91 17.33 13.26 16.67 12.58 15.98 C11.95 15.35 11.32 14.72 10.68 14.07 C10.11 13.5 9.55 12.94 8.97 12.35 C4.95 8.9 1.15 8.22 -4.04 8.4 C-7.16 8.95 -8.27 9.75 -10.55 11.89 Z " fill="#080808" transform="translate(1000.75,546.125)"/>
<path d="M0 0 C2.98 2.55 4.7 5.17 5.34 9.08 C5.51 18.85 1.08 24.39 -5.43 31.34 C-6.28 32.22 -7.13 33.1 -8 34 C-8.45 34.48 -8.91 34.96 -9.38 35.45 C-14.47 40.83 -19.22 45.82 -26 49 C-26.63 49.35 -27.25 49.7 -27.89 50.07 C-30.32 51.14 -32.1 51.33 -34.75 51.38 C-35.55 51.4 -36.35 51.43 -37.17 51.46 C-46.32 49.97 -52.07 43.52 -58.27 37.2 C-59.81 35.62 -61.38 34.06 -62.95 32.51 C-74.43 20.96 -74.43 20.96 -74.44 12 C-74.27 6.83 -73.78 3.78 -70 0 C-51.48 -14.37 -18.58 -12.43 0 0 Z M-58 3 C-58.85 3.35 -59.7 3.7 -60.57 4.06 C-63.46 5.51 -65.54 6.73 -66.67 9.86 C-67 13.98 -66.54 16.26 -64.07 19.65 C-61.38 22.51 -58.57 25.21 -55.69 27.88 C-54.7 28.82 -53.71 29.76 -52.73 30.71 C-50.92 32.44 -49.1 34.16 -47.27 35.87 C-45.93 37.13 -44.6 38.41 -43.32 39.72 C-40.92 42.04 -38.97 42.18 -35.75 42.25 C-34.63 42.29 -34.63 42.29 -33.48 42.33 C-27.84 41.58 -23.96 38.34 -20.07 34.4 C-19.2 33.52 -18.32 32.64 -17.41 31.72 C-16.51 30.8 -15.61 29.89 -14.69 28.94 C-13.31 27.55 -13.31 27.55 -11.9 26.14 C-5.71 20.38 -5.71 20.38 -3.62 12.62 C-3.58 11.85 -3.53 11.08 -3.48 10.29 C-4.28 6.8 -6.02 5.9 -9 4 C-24.7 -2.59 -42.16 -3.82 -58 3 Z " fill="#080808" transform="translate(580,674)"/>
<path d="M0 0 C4.67 2.32 8.33 6.01 12.05 9.6 C13.13 10.65 14.22 11.68 15.31 12.7 C17.2 14.48 19.07 16.27 20.94 18.06 C21.53 18.62 22.13 19.18 22.74 19.75 C28.01 24.92 31.64 30.99 32.12 38.5 C31.52 49.31 23.56 56.82 16.25 63.94 C15.34 64.86 14.43 65.78 13.49 66.73 C7.85 72.31 2.84 77.03 -5.16 78.59 C-10.71 78.52 -15.36 78.12 -19.44 74.06 C-29.13 59.35 -31.13 38.84 -27.72 21.79 C-25.35 12.98 -22.2 5.3 -14.44 0.06 C-10 -2.16 -4.63 -1.26 0 0 Z M-14.38 10.07 C-21.48 23.44 -22.79 41.59 -18.44 56.06 C-15.98 64.11 -15.98 64.11 -10.44 70.06 C-6.59 70.73 -4.91 70.35 -1.55 68.32 C1.41 66.17 3.91 63.96 6.49 61.37 C7.37 60.49 8.25 59.61 9.15 58.7 C10.05 57.79 10.95 56.88 11.88 55.94 C12.79 55.02 13.71 54.1 14.66 53.15 C21.05 47.1 21.05 47.1 23.06 38.94 C23.13 38.03 23.21 37.12 23.28 36.18 C22.16 31.32 18.96 28.58 15.56 25.06 C14.89 24.33 14.23 23.6 13.54 22.85 C11.45 20.57 9.33 18.35 7.19 16.12 C6.48 15.36 5.78 14.59 5.05 13.8 C0.76 9.38 -2.25 7.17 -8.5 6.84 C-11.08 7.14 -12.73 8.05 -14.38 10.07 Z " fill="#070707" transform="translate(495.4375,705.9375)"/>
<path d="M0 0 C3.62 3.62 4.25 6.47 4.44 11.44 C4.05 20.5 0.06 25.71 -6 32 C-6.53 32.55 -7.05 33.09 -7.6 33.66 C-9.41 35.53 -11.23 37.39 -13.06 39.25 C-13.65 39.85 -14.24 40.46 -14.85 41.08 C-22.29 48.53 -27.87 50.99 -38.4 51.33 C-47.07 50.23 -53.01 42.74 -59 37 C-59.93 36.12 -60.86 35.24 -61.82 34.34 C-68.45 27.94 -74.53 21.72 -75.31 12.19 C-75.25 7.8 -73.85 5.39 -71 2 C-67.01 -1.67 -63.02 -3.4 -58 -5.19 C-57.3 -5.45 -56.6 -5.71 -55.88 -5.97 C-38.65 -12.27 -15.38 -10.59 0 0 Z M-66 8 C-66.72 12.55 -67.04 15.4 -64.48 19.33 C-62.57 21.47 -60.59 23.51 -58.52 25.51 C-56.8 27.2 -55.13 28.93 -53.46 30.68 C-52.23 31.95 -50.99 33.23 -49.75 34.5 C-49.16 35.11 -48.57 35.72 -47.96 36.35 C-43.76 40.59 -40.64 42.71 -34.56 43.38 C-28.34 42.72 -24.36 38.61 -20.07 34.3 C-19.2 33.42 -18.32 32.54 -17.41 31.64 C-16.51 30.73 -15.61 29.81 -14.69 28.88 C-13.77 27.96 -12.85 27.04 -11.9 26.09 C-5.71 20.36 -5.71 20.36 -3.56 12.62 C-3.64 9.04 -3.65 8.35 -6.25 5.69 C-22.39 -2.69 -51.65 -6.35 -66 8 Z " fill="#070707" transform="translate(1033,457)"/>
<path d="M0 0 C7.3 3.94 9.49 10.27 12 17.81 C17.2 35.22 15.9 52.23 8.5 68.86 C6.09 73.24 3.55 76.39 -1.19 78.23 C-7.77 79.56 -13.13 78.05 -18.91 74.82 C-21.83 72.79 -23.86 70.53 -26.07 67.74 C-27.85 65.64 -29.65 63.76 -31.63 61.85 C-32.25 61.25 -32.88 60.64 -33.52 60.02 C-34.78 58.81 -36.04 57.61 -37.31 56.42 C-42.06 51.81 -44.72 47.88 -45.59 41.14 C-45.58 40.16 -45.57 39.18 -45.57 38.17 C-45.57 37.19 -45.58 36.21 -45.59 35.2 C-44.5 27.1 -38.58 21.89 -33.19 16.23 C-32.74 15.76 -32.29 15.28 -31.83 14.79 C-23.41 5.9 -13.35 -4.66 0 0 Z M-27.07 21.86 C-28.2 22.98 -28.2 22.98 -29.36 24.13 C-30.45 25.22 -30.45 25.22 -31.56 26.34 C-32.21 26.99 -32.86 27.64 -33.53 28.31 C-36.77 32.05 -37.43 34.99 -37.65 39.94 C-36.12 47.55 -30.13 52.72 -24.82 57.92 C-24.07 58.67 -23.33 59.41 -22.57 60.18 C-15.83 67.21 -15.83 67.21 -7.07 70.67 C-3.71 70.16 -2.65 69.53 -0.19 67.23 C7.38 54.13 8.14 37.63 5.04 23.02 C3.46 17.53 1.48 12.64 -2.19 8.23 C-11.94 3.36 -20.94 15.67 -27.07 21.86 Z " fill="#070707" transform="translate(1063.19140625,487.765625)"/>
<path d="M0 0 C5.23 4.6 7.45 8.83 9.31 15.38 C9.63 16.44 9.63 16.44 9.96 17.52 C14.43 32.57 13.24 46.47 8.62 61.31 C8.25 62.6 8.25 62.6 7.87 63.91 C6.03 69.56 2.88 72.55 -1.69 76.12 C-6.21 78.13 -10.04 78.15 -14.62 76.51 C-21.9 73.07 -27.09 68.35 -32.69 62.62 C-33.99 61.35 -33.99 61.35 -35.31 60.06 C-41.39 53.93 -46.28 47.79 -48 39.18 C-47.62 24.51 -35.74 15.6 -26.05 5.76 C-18.65 -1.01 -9.58 -4.79 0 0 Z M-23.38 15.31 C-24.51 16.42 -25.65 17.53 -26.8 18.63 C-27.97 19.77 -29.14 20.92 -30.31 22.06 C-30.87 22.6 -31.42 23.15 -32 23.71 C-35.95 27.65 -39.12 30.99 -39.75 36.75 C-39.09 42.99 -36.19 46.88 -31.81 51.2 C-30.93 52.08 -30.05 52.95 -29.15 53.85 C-27.78 55.19 -27.78 55.19 -26.38 56.56 C-25.46 57.47 -24.54 58.38 -23.6 59.32 C-17.35 66.14 -17.35 66.14 -8.94 68.81 C-5.43 68.69 -4.7 68.62 -2.06 66.12 C5.19 52.21 6.89 35.12 2.62 20.12 C0.1 12.07 0.1 12.07 -5.38 6.31 C-14.03 4.77 -17.58 9.41 -23.38 15.31 Z " fill="#070707" transform="translate(612.375,705.6875)"/>
<path d="M0 0 C6.54 2.82 11.55 8.2 16.6 13.09 C17.93 14.38 19.29 15.64 20.64 16.89 C27.85 23.73 32.24 29.32 32.74 39.49 C32.94 48.59 27.27 54.37 21.3 60.64 C19.56 62.39 17.81 64.13 16.05 65.87 C15.17 66.76 14.3 67.64 13.39 68.56 C12.54 69.41 11.68 70.26 10.8 71.14 C10.03 71.91 9.26 72.67 8.47 73.46 C2.85 78.18 -1.97 79.07 -9.11 78.82 C-13.24 78.34 -15.03 77.48 -17.95 74.49 C-25.38 63.39 -27.47 52.87 -27.39 39.68 C-27.41 38.5 -27.43 37.32 -27.45 36.1 C-27.44 24.87 -25.23 13.4 -17.95 4.49 C-12.36 -0.58 -7.41 -1.93 0 0 Z M-12.76 10.68 C-20.52 22.4 -20.66 38.28 -18.6 51.75 C-17.2 58.61 -15.02 65.42 -9.95 70.49 C-4.81 70.89 -2.16 70.4 2.05 67.49 C3.78 65.93 5.46 64.32 7.1 62.68 C8.02 61.75 8.95 60.82 9.91 59.86 C10.38 59.38 10.86 58.9 11.35 58.4 C12.81 56.93 14.27 55.46 15.74 53.99 C22.19 48.15 22.19 48.15 24.3 40.24 C24.34 39.12 24.34 39.12 24.38 37.98 C23.63 32.33 20.39 28.46 16.45 24.57 C15.57 23.69 14.69 22.81 13.78 21.9 C12.86 21.01 11.94 20.11 10.99 19.18 C10.06 18.26 9.14 17.34 8.19 16.4 C2.45 10.23 2.45 10.23 -5.26 8.05 C-8.92 8.14 -9.75 8.33 -12.76 10.68 Z " fill="#080808" transform="translate(946.94921875,488.5078125)"/>
<path d="M0 0 C5.27 3.06 9.58 7.36 13.94 11.56 C14.82 12.4 15.71 13.23 16.62 14.09 C23.5 20.73 29.86 27.28 30.38 37.25 C30.29 42.17 29.16 45.09 25.96 48.81 C22.08 52.17 17.74 53.89 12.94 55.56 C12.04 55.88 11.15 56.2 10.23 56.53 C-6.13 61.48 -24.44 59.21 -39.81 52.12 C-44.56 49.53 -47.33 46.76 -49.06 41.56 C-49.34 39.36 -49.34 39.36 -49.44 36.88 C-49.49 36.07 -49.54 35.26 -49.59 34.43 C-47.94 25.43 -39.94 18.95 -33.75 12.81 C-32.84 11.88 -31.93 10.95 -30.99 9.99 C-22.27 1.28 -12.61 -5.53 0 0 Z M-30.94 21.19 C-31.59 21.83 -32.25 22.48 -32.92 23.14 C-38.94 29.18 -38.94 29.18 -41.56 37.12 C-41.37 40.6 -41.37 40.6 -39.19 42.75 C-25.96 50.42 -10.78 52.76 4.19 49.38 C10.46 47.61 17.25 45.25 21.94 40.56 C22.47 37.22 22.62 34.72 20.86 31.73 C16.88 26.55 12.56 21.85 7.94 17.25 C7.25 16.55 6.57 15.85 5.86 15.12 C1.04 10.3 -2.97 7.07 -9.88 5.94 C-18.58 6.41 -25.12 15.46 -30.94 21.19 Z " fill="#060606" transform="translate(556.0625,764.4375)"/>
<path d="M0 0 C7.32 5.19 13.32 11.95 15 21 C15.97 31.27 15.14 39.38 9 48 C3 54.96 -3.99 59.29 -13.17 60.38 C-23.37 60.76 -30.49 58.4 -38.31 51.88 C-45.76 44.61 -48.45 38.31 -48.62 28 C-48.5 18.63 -46.12 12.16 -39.75 5.19 C-28.79 -4.96 -13.21 -7.8 0 0 Z M-34.81 12.88 C-39.57 18.69 -40.49 23.85 -40.3 31.26 C-39.48 38.66 -35.54 42.9 -30 47.55 C-23.75 52.07 -17.53 51.66 -10 51 C-3.27 49.3 1.09 44.53 5 39 C7.69 33.74 7.77 27.79 7 22 C4.48 14.8 -0.47 9.25 -7.29 5.86 C-18.28 2.36 -27.18 4.74 -34.81 12.88 Z " fill="#090909" transform="translate(821,505)"/>
<path d="M0 0 C6.94 4.64 12.08 12.56 13.75 20.75 C14.82 31.2 12.24 40.75 5.58 48.96 C-1.31 55.67 -9.66 58.74 -19.13 59.12 C-28.33 58.94 -35.53 54.88 -42.25 48.75 C-49.11 41.18 -50.85 33.24 -50.6 23.22 C-49.72 14.37 -45.78 7.7 -39.25 1.75 C-26.96 -7.6 -13.32 -7.38 0 0 Z M-37.09 12.05 C-41.6 18.53 -43.23 23.85 -42.25 31.75 C-39.7 39.57 -35.31 44.47 -28.52 48.88 C-22.36 51.25 -13.46 51.04 -7.34 48.58 C-1.27 44.64 3.17 39.96 4.75 32.75 C5.46 23.73 4.75 18 -0.5 10.56 C-6.14 4.8 -10.13 3.31 -18.13 3.12 C-26.61 3.2 -31.79 5.42 -37.09 12.05 Z " fill="#090909" transform="translate(617.25390625,506.25)"/>
<path d="M0 0 C0.66 0.33 1.32 0.66 2 1 C-6.25 9.25 -14.5 17.5 -23 26 C-23.66 25.67 -24.32 25.34 -25 25 C-6.76 4.82 -6.76 4.82 0 0 Z " fill="#181818" transform="translate(1045,490)"/>
<path d="M0 0 C0.66 0.33 1.32 0.66 2 1 C-0.64 3.64 -3.28 6.28 -6 9 C-6.66 8.67 -7.32 8.34 -8 8 C-3.38 2.25 -3.38 2.25 0 0 Z " fill="#E0E0E0" transform="translate(1039.3,269.2)"/>
<path d="M0 0 C0.66 0.33 1.32 0.66 2 1 C0.88 2.17 -0.25 3.34 -1.38 4.5 C-2 5.15 -2.63 5.8 -3.27 6.47 C-5 8 -5 8 -7 8 C-5.51 4.2 -3.24 2.39 0 0 Z " fill="#1F1F1F" transform="translate(896,252)"/>
<path d="M0 0 C0.99 0.33 1.98 0.66 3 1 C2.53 1.35 2.05 1.7 1.56 2.06 C-0.68 4.84 -0.67 7.51 -1 11 C-1.33 11 -1.66 11 -2 11 C-2.05 9.54 -2.09 8.08 -2.12 6.62 C-2.16 5.41 -2.16 5.41 -2.2 4.16 C-2 2 -2 2 0 0 Z " fill="#E5E5E5" transform="translate(969,463)"/>
<g id="gpt-marks">
<circle id="gpt-mark-ls" cx="399" cy="528" r="70" fill="none" opacity="0"/>
<circle id="gpt-mark-rs" cx="857" cy="744" r="70" fill="none" opacity="0"/>
<ellipse id="gpt-mark-y" cx="998" cy="478" rx="38" ry="29" fill="none" opacity="0"/>
<ellipse id="gpt-mark-b" cx="1048" cy="526" rx="29" ry="38" fill="none" opacity="0"/>
<ellipse id="gpt-mark-x" cx="950" cy="528" rx="28" ry="38" fill="none" opacity="0"/>
<ellipse id="gpt-mark-a" cx="1000" cy="576" rx="38" ry="28" fill="none" opacity="0"/>
<ellipse id="gpt-mark-up" cx="546" cy="694" rx="38" ry="29" fill="none" opacity="0"/>
<ellipse id="gpt-mark-right" cx="595" cy="744" rx="29" ry="38" fill="none" opacity="0"/>
<ellipse id="gpt-mark-left" cx="497" cy="744" rx="29" ry="38" fill="none" opacity="0"/>
<ellipse id="gpt-mark-down" cx="546" cy="793" rx="38" ry="29" fill="none" opacity="0"/>
<circle id="gpt-mark-view" cx="599" cy="533" r="31" fill="none" opacity="0"/>
<circle id="gpt-mark-menu" cx="804" cy="533" r="31" fill="none" opacity="0"/>
<rect id="gpt-mark-lt" x="269" y="259" width="70" height="110" rx="35" fill="none" opacity="0"/>
<rect id="gpt-mark-rt" x="1024" y="262" width="70" height="110" rx="35" fill="none" opacity="0"/>
<rect id="gpt-mark-lb" x="397" y="252" width="110" height="40" rx="18" fill="none" opacity="0"/>
<rect id="gpt-mark-rb" x="891" y="252" width="110" height="40" rx="18" fill="none" opacity="0"/>
</g>
</svg>
                    </div>
                `;
                box.querySelector('#gpt-close').onclick = () => window.hideSharedPopup();
                { const _x = box.querySelector('#gpt-close'); const _d = getNbTheme().isDark; _x.onmouseenter = () => { _x.style.color = _d ? '#fff' : '#000'; }; _x.onmouseleave = () => { _x.style.color = '#aaa'; }; }
                window.showSharedPopup('gamepad-tester', box);

                // 버튼 index → 오버레이 id 매핑 (xbox_skeleton.svg 좌표 분석 기준)
                const btnMap = {
                    0: 'gpt-mark-a', 1: 'gpt-mark-b', 2: 'gpt-mark-x', 3: 'gpt-mark-y',
                    4: 'gpt-mark-lb', 5: 'gpt-mark-rb',
                    8: 'gpt-mark-view', 9: 'gpt-mark-menu',
                    12: 'gpt-mark-up', 13: 'gpt-mark-down', 14: 'gpt-mark-left', 15: 'gpt-mark-right'
                };
                let connected = false;
                const STICK_DEADZONE = 0.15;
                const STICK_MOVE_RANGE = 34; // svg 좌표계(1378 기준) 안에서 캡이 움직이는 최대 거리

                function mark(id, on) {
                    const el = box.querySelector('#' + id);
                    if (!el) return;
                    el.setAttribute('fill', on ? '#000' : 'none');
                    el.setAttribute('opacity', on ? '0.85' : '0');
                }

                function moveStick(capId, x, y) {
                    const g = box.querySelector('#' + capId);
                    if (!g) return;
                    g.setAttribute('transform', `translate(${(x * STICK_MOVE_RANGE).toFixed(1)},${(y * STICK_MOVE_RANGE).toFixed(1)})`);
                }

                function gpTesterLoop() {
                    if (!document.body.contains(box)) return; // 팝업이 다른 내용으로 교체/닫힘 → 루프 자동 종료
                    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
                    const gp = pads[0];
                    const statusEl = box.querySelector('#gpt-status');
                    if (gp) {
                        if (!connected) { connected = true; if (statusEl) statusEl.textContent = '✅ ' + gp.id; }
                        for (const idx in btnMap) {
                            mark(btnMap[idx], gp.buttons[idx] && gp.buttons[idx].pressed);
                        }
                        mark('gpt-mark-lt', gp.buttons[6] && gp.buttons[6].value > 0.5);
                        mark('gpt-mark-rt', gp.buttons[7] && gp.buttons[7].value > 0.5);

                        const lx = gp.axes[0] || 0, ly = gp.axes[1] || 0;
                        const rx = gp.axes[2] || 0, ry = gp.axes[3] || 0;
                        const lsTilted = Math.abs(lx) > STICK_DEADZONE || Math.abs(ly) > STICK_DEADZONE;
                        const rsTilted = Math.abs(rx) > STICK_DEADZONE || Math.abs(ry) > STICK_DEADZONE;
                        const lsClicked = gp.buttons[10] && gp.buttons[10].pressed;
                        const rsClicked = gp.buttons[11] && gp.buttons[11].pressed;
                        mark('gpt-mark-ls', lsTilted || lsClicked);
                        mark('gpt-mark-rs', rsTilted || rsClicked);
                        moveStick('gpt-stick-ls-cap', lx, ly);
                        moveStick('gpt-stick-rs-cap', rx, ry);
                    } else if (connected) {
                        connected = false;
                        if (statusEl) statusEl.textContent = '컨트롤러의 아무 버튼이나 눌러 연결하세요';
                        moveStick('gpt-stick-ls-cap', 0, 0);
                        moveStick('gpt-stick-rs-cap', 0, 0);
                    }
                    requestAnimationFrame(gpTesterLoop);
                }
                requestAnimationFrame(gpTesterLoop);
            };

            window.openGamepadGuideOverlay = function() {
                const box = document.createElement('div');
                box.dataset.fit = '1';
                { const TT = getNbTheme(); box.style.cssText = `background:${TT.isDark ? '#1e1e2e' : TT.card}; color:${TT.isDark ? '#e2e8f0' : TT.text}; width:100%; box-sizing:border-box; pointer-events:auto;`; }
                box.innerHTML = `
                    <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:6px; gap:10px; flex:none;">
                        <span style="font-size:15px; font-weight:700;">🎮 D-PAD 기능 변경점 설명</span>
                        <button id="gp-close" style="position:absolute; top:6px; right:8px; background:transparent; border:none; color:#aaa; font-size:20px; cursor:pointer; line-height:1; padding:4px 8px; border-radius:6px; transition:color 0.2s;">✕</button>
                    </div>
                    <img src="https://raw.githubusercontent.com/ubase00070/monitoring_data_vault/main/ego_trippin/xbox_binding.jpg"
                         style="border-radius:8px; display:block; width:100%; flex:1; min-height:0; object-fit:contain;" />
                `;
                box.querySelector('#gp-close').onclick = () => window.hideSharedPopup();
                { const _x = box.querySelector('#gp-close'); const _d = getNbTheme().isDark; _x.onmouseenter = () => { _x.style.color = _d ? '#fff' : '#000'; }; _x.onmouseleave = () => { _x.style.color = '#aaa'; }; }
                window.showSharedPopup('gamepad-guide', box);
            };

			// 그 외 페이지는 기존 대시보드
			const sharedPopupEl = document.getElementById('neubie-shared-popup');
			const scheduleOverlayEl = document.getElementById('neubie-schedule-overlay');
              const isAnyOpen = (dashboard.style.display === 'block' ||
              (scheduleOverlayEl && scheduleOverlayEl.style.display === 'flex'));
			
			if (isAnyOpen) {
				closeAllPopups();
                if(scheduleOverlayEl){
				  scheduleOverlayEl.style.display='none';
				  const m = scheduleOverlayEl.querySelector('#nso-seat-modal');
				  if(m){ m.style.opacity='0'; m.style.pointerEvents='none'; }
				  const b = scheduleOverlayEl.querySelector('.schedule-box');
				  if(b) b.style.filter='';
				}
			} else {
				renderDashboard();
				dashboard.style.display = 'block';
				// 연타 방지: 직전 서버 조회 후 10초 안에 다시 열면 네트워크 없이 받아 둔 데이터로만 그린다 (실패로 0 이 된 경우엔 바로 재시도)
				syncTasksFromServer(Date.now() - _lastTaskSyncAt >= TASK_OPEN_REFETCH_MIN_MS);
			}
		}
    });

	let neubieInterventionEntry = { time: null, scenario: null };

    let lastUrl = location.href;

    // 브라우저의 뒤로가기/앞으로가기 대응 (이벤트 발생 시에만)
    window.addEventListener('popstate', () => {
        closeAllPopups();
    });

    // 화면 어디든 클릭했을 때 주소 확인
    // NCC에서 메뉴를 클릭해 이동 시 즉각 닫히게
    document.addEventListener('click', () => {
        setTimeout(() => {
            if (location.href !== lastUrl) {
                const prevUrl = lastUrl;  // ← 이전 URL 먼저 저장
                lastUrl = location.href;

				
				if (!location.href.includes('/monitoring')) {
					document.getElementById('neubie-unmonitored-panel')?.remove();
				}


                closeAllPopups();
                updateRobotContext();
                state.isMapOpt = computeIsMapOpt();
                // 맵 최적화 재적용/해제 — 타겟 여부와 무관하게 항상 호출 (비타겟이면 함수 내부에서 스타일을 비움)
                injectMapStyle();
                setTimeout(() => injectMapStyle(), 1000);
                setTimeout(() => injectMapStyle(), 3000);
                setTimeout(() => injectMapStyle(), 6000);
				
				setTimeout(() => patchDrivingPageLayout(), 1500);
                setTimeout(() => patchDrivingPageLayout(), 3000);
				setTimeout(() => patchDrivingPageLayout(), 6000);

                if (/\/driving\/\d+/.test(location.pathname)) {
					setTimeout(() => captureInterventionEntry(), 1500);
                }
            }
        }, 100);
    }, true);

    // 클릭 없이 코드로만 주소가 바뀌는 경우를 대비 (간격 2초)
    setInterval(() => {
        if (location.href !== lastUrl) {
            const prevUrl = lastUrl;  // ← 이전 URL 먼저 저장
            lastUrl = location.href;


			if (!location.href.includes('/monitoring')) {
				document.getElementById('neubie-unmonitored-panel')?.remove();
			}

            closeAllPopups();
            updateRobotContext();

            state.isMapOpt = computeIsMapOpt();
            // 맵 최적화 재적용/해제 — 타겟 여부와 무관하게 항상 호출 (비타겟이면 함수 내부에서 스타일을 비움)
            injectMapStyle();
            setTimeout(() => injectMapStyle(), 1000);
            setTimeout(() => injectMapStyle(), 3000);
            setTimeout(() => injectMapStyle(), 6000);
			
			setTimeout(() => patchDrivingPageLayout(), 1500);
            setTimeout(() => patchDrivingPageLayout(), 3000);
			setTimeout(() => patchDrivingPageLayout(), 6000);

            if (/\/driving\/\d+/.test(location.pathname)) {
				setTimeout(() => captureInterventionEntry(), 1500);
            }
        }
    }, 2000);
    
	// ── 개입 카드 진입 정보 캡처 + 표시 ──
    function captureInterventionEntry() {
        if (!/\/driving\/\d+/.test(location.pathname)) return;
        const senarioEl = document.querySelector('.max-w-190.font-size-14.truncate.font-medium.text-mono-800');
        neubieInterventionEntry = {
            time: Date.now(),
            scenario: scenarioEl ? scenarioEl.textContent.trim() : null
        };
    }

    function showInterventionInfoOverlay() {
        const entry = neubieInterventionEntry;
        if (!entry.time) return;

        document.getElementById('neubie-intervention-info')?.remove();
        const panel = document.createElement('div');
        panel.id = 'neubie-intervention-info';
        panel.style.cssText = `
            position:fixed; top:4px; left:50%; transform:translateX(-50%);
            z-index:999999; pointer-events:none;
            display:flex; align-items:center; gap:20px;
            background:rgba(18,18,36,0.95); border:1px solid #6a6aaa; border-radius:14px;
            padding:12px 28px; font-family:'Pretendard','Noto Sans KR',sans-serif;
            color:#e2e8f0; white-space:nowrap; box-shadow:0 4px 20px rgba(0,0,0,0.5);
        `;
        const timeStr = new Date(entry.time).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
        panel.innerHTML = `
            <div style="text-align:center;">
                <div style="font-size:11px; color:#aab; margin-bottom:2px;">진입 시각</div>
                <div style="font-size:16px; font-weight:700;">${timeStr}</div>
            </div>
            <div style="width:1px; height:28px; background:#3a3a5a;"></div>
            <div style="text-align:center;">
                <div style="font-size:11px; color:#aab; margin-bottom:2px;">진입 당시 시나리오</div>
                <div style="font-size:15px; font-weight:600; color:#ffd080;">${entry.scenario || '(확인 안 됨)'}</div>
            </div>
        `;
        document.body.appendChild(panel);
        setTimeout(() => panel.remove(), 3000);
    }
	
	// ── 개입 페이지 레이아웃 ──
    function patchDrivingPageLayout() {
        if (!FEATURE_SWITCH.drivingStatusBar) return;   // 비상 스위치: OFF면 개입 페이지 레이아웃/상태바/자동 OFF 전부 건드리지 않음
        if (!location.href.includes('/remote/multiple/driving/')) return;

        // 구버전 전용 마커 확인 — 신버전(리뉴얼)이면 이 패치 전체를 건너뜀
        // (header 태그나 범용 flex 유틸만으로는 신/구 구분이 안 돼서, 구버전에만 있는 고유 클래스로 게이트)
        const isLegacyLayout = document.querySelector('.rounded-8.flex.flex-row.items-center.justify-between.truncate.bg-red-50.px-8')
                             || document.querySelector('.relative.overflow-hidden.w-full.h-58');
        if (!isLegacyLayout) return;

        // 헤더 flex-col 재구성
        const header = document.querySelector('header');
        if (header) {
            header.style.flexDirection = 'column';
            header.style.alignItems = 'flex-start';
            header.style.justifyContent = 'center';
            header.style.paddingTop = '2px';
            header.style.paddingBottom = '2px';
            header.style.gap = '1px';
        }

        // 상태바를 빨간뱃지 아래로 이동 (없으면 해결완료 버튼 앞 fallback)
		const redBadge = document.querySelector(
			'.rounded-8.flex.flex-row.items-center.justify-between.truncate.bg-red-50.px-8'
		);
		const statusBar = Array.from(document.querySelectorAll('div.flex.items-center.justify-between'))
			.find(el => el.textContent.includes('LTE') && !el.querySelector('.bg-red-50') && el.getBoundingClientRect().height < 60);
		const resolveBtn = Array.from(document.querySelectorAll('button'))
			.find(el => el.textContent.trim() === '해결 완료' || el.textContent.trim() === '해결완료');

		if (statusBar && redBadge) {
			redBadge.parentElement.insertBefore(statusBar, redBadge.nextSibling);
			statusBar.style.marginLeft = '';

			// 신규 추가 — 상태바가 확실히 상단으로 이동(=개입 해결 확인)되면 "다음 개입 요청"을 자동 OFF
			try {
				const switchEl = document.querySelector('[data-qk="auto-intervention-change-switch"]');
				if (switchEl) {
					const input = switchEl.querySelector('input[type="checkbox"]');
					const isOn = input ? input.checked : switchEl.getAttribute('aria-checked') === 'true';
					if (isOn) {
						switchEl.querySelector('label')?.click() || switchEl.click();
					}
				}
			} catch (e) { /* 상태 판별 실패 시 아무 것도 안 하고 조용히 넘어감 (안전) */ }
			
		} else if (statusBar && resolveBtn) {
			resolveBtn.parentElement.insertBefore(statusBar, resolveBtn);
			statusBar.style.marginLeft = '-240px';
		}

        // 임무 바 높이 조정
        const missionWrapper = document.querySelector('.relative.overflow-hidden.w-full.h-58');
        if (missionWrapper) {
            missionWrapper.style.height = '64px';
            missionWrapper.style.paddingTop = '4px';
            missionWrapper.style.paddingBottom = '4px';
        }

        // 컨테이너 gap/padding 압축
        const container = document.querySelector('.flex.h-full.w-full.flex-col[class*="gap-16"][class*="pt-14"]');
        if (container) {
            container.style.gap = '6px';
            container.style.paddingTop = '6px';
        }
    }

    // 페이지 진입 시 + URL 변경 시 자동 실행 (DOM 렌더링 대기)
    setTimeout(() => patchDrivingPageLayout(), 1500);
    setTimeout(() => patchDrivingPageLayout(), 3000);
    setTimeout(() => patchDrivingPageLayout(), 6000);

	// ── 게임패드 바인딩 ──
	if (FEATURE_SWITCH.hotkeys && !window.neubieGamepadBound) {   // 비상 스위치 OFF면 100ms 폴링 타이머 자체를 만들지 않음
	    window.neubieGamepadBound = true;
	    let dpadWasPressed = { up: false, right: false, down: false, left: false };
		let dpadUpHoldStart = null;
	    let dpadUpTriggered = false;

        // ── 히든 기능: 우측 스틱 클릭(R3) 길게 → 사이드바 '횡단하기' 버튼 클릭 ──
        //  · 스크립트 로드 시점에 이름이 HIDDEN_CROSS_USERS 에 있어야 활성 (이름 변경 후 새로고침 필요)
        //  · 활성 이후에도 매 틱 현재 이름을 재확인 → 이름이 바뀌면 즉시 비활성
        const HIDDEN_CROSS_USERS = ['최윤혁', '이민수'];   // ← 이름 추가는 여기: ['최윤혁', '홍길동']
        const isHiddenCrossUser = () => HIDDEN_CROSS_USERS.includes(localStorage.getItem('neubie_user_name') || '');
        const HIDDEN_CROSS_ARMED = isHiddenCrossUser();
        const HIDDEN_CROSS_HOLD_MS = 200;   // 주행 중 오조작 방지용 길게 누르기
        let r3HoldStart = null, r3Fired = false;
        const resetR3 = () => { r3HoldStart = null; r3Fired = false; };
        const clickCrossButton = () => {
            const norm = s => (s || '').replace(/\s+/g, '');
            const find = scope => [...scope.querySelectorAll('div,button,span')]
                .filter(el => { const t = norm(el.textContent); return t.startsWith('횡단하기') && t.length <= 8; });
            // 사이드바(aside)에서 먼저 찾고, 없으면(신버전 /new 등 레이아웃이 다른 경우) 문서 전체에서 찾는다
            const hits = find(document.querySelector('aside') || document);
            const all = hits.length ? hits : find(document);
            const el = all[all.length - 1];   // 문서 순서상 마지막 = 가장 안쪽 (클릭은 상위로 버블링)
            if (el && !el.closest('[disabled],[aria-disabled="true"]')) el.click();
        };
        const handleR3Tick = (pressed) => {
            if (!pressed) { resetR3(); return; }
            if (r3HoldStart === null) r3HoldStart = performance.now();
            else if (!r3Fired && performance.now() - r3HoldStart >= HIDDEN_CROSS_HOLD_MS) {
                r3Fired = true;   // 떼기 전까지 1회만
                clickCrossButton();
            }
        };

        // ── 신버전 대응: data-qk 없는 라벨 버튼 하이브리드 파인더 ──
        function findLabelButton(label) {
            const aside = document.querySelector('aside');
            const scope = aside || document;
            return [...scope.querySelectorAll('button')]
                .find(b => b.textContent.trim().startsWith(label));
        }
        function getLabelButtonState(label) {
            const btn = findLabelButton(label);
            if (!btn) return null;
            return btn.textContent.trim().slice(label.length).trim();
        }

	    // 맵 헤드 방향 일치
	    const syncMap = () => {
	        const btn = document.querySelector('[data-qk="location-robot-sync-button"]');
	        if (!btn) return;
	        const opts = { bubbles: true, cancelable: true, view: window };
	        btn.dispatchEvent(new MouseEvent('mousedown', opts));
	        btn.dispatchEvent(new MouseEvent('mouseup', opts));
	        btn.dispatchEvent(new MouseEvent('click', opts));
	        setTimeout(() => {
	            btn.dispatchEvent(new MouseEvent('mousedown', opts));
	            btn.dispatchEvent(new MouseEvent('mouseup', opts));
	            btn.dispatchEvent(new MouseEvent('click', opts));
	        }, 400);
	    };
	
	    // 밝기 조절 헬퍼
        const changeBrightness = (direction) => {
            // 신버전: hover 슬라이더
            const rangeInput = document.querySelector('input[type="range"][min="0.5"][max="3"]');
            if (rangeInput) {
                const BRIGHTNESS_STEP = 0.1;
                const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
                let val = parseFloat(rangeInput.value);
                val = direction === 'up' ? Math.min(val + BRIGHTNESS_STEP, 3) : Math.max(val - BRIGHTNESS_STEP, 0.5);
                val = Math.round(val * 10) / 10;
                nativeSetter.call(rangeInput, val);
                rangeInput.dispatchEvent(new Event('input', { bubbles: true }));
                rangeInput.dispatchEvent(new Event('change', { bubbles: true }));
                syncMap();
                return;
            }

            // 구버전: 드롭다운 방식 (폴백)
            const wrapper = document.querySelector('[data-qk="remote-robot-cam-brightness-select-select-wrapper"]')
                        || document.querySelector('[data-qk="driving-robot-cam-brightness-select-select-wrapper"]');
            const input = document.querySelector('[data-qk="remote-robot-cam-brightness-select"]')
                    || document.querySelector('[data-qk="driving-robot-cam-brightness-select"]');
            wrapper?.click();
            setTimeout(() => {
                const options = [...document.querySelectorAll(
                    '[data-qk="remote-robot-cam-brightness-select-option"], [data-qk="driving-robot-cam-brightness-select-option"]'
                )];
                const currentVal = parseFloat(input?.value || '1');
                const currentIdx = options.findIndex(o => parseFloat(o.textContent.replace('밝기 ', '')) === currentVal);
                const nextIdx = direction === 'up'
                    ? Math.min(currentIdx + 1, options.length - 1)
                    : Math.max(currentIdx - 1, 0);
                options[nextIdx]?.click();
                syncMap();
            }, 150);
        };

        // 화질 조절 헬퍼 (신규 — 오디오 select와 data-qk 중복이라 input value로 필터링)
        const changeQuality = (direction) => {
            const wrapper = [...document.querySelectorAll('[data-qk$="bitrate-select-select-wrapper"]')]
                .find(el => {
                    const inp = el.querySelector('input');
                    return inp && /^[1-5]$/.test(inp.value);
                });
            if (!wrapper) return;

            const input = wrapper.querySelector('input');
            const labels = ['최소', '낮음', '중간', '높음', '최대'];
            const currentIdx = parseInt(input.value, 10) - 1;

            wrapper.click();
            setTimeout(() => {
                const options = [...document.querySelectorAll('[data-qk$="bitrate-select-option"]')];
                const nextIdx = direction === 'up'
                    ? Math.min(currentIdx + 1, labels.length - 1)
                    : Math.max(currentIdx - 1, 0);
                options[nextIdx]?.click();
                syncMap();
            }, 150);
        };
	
	    // ══════════════════════════════════════════════════════════
	    //  D-PAD ↑ 프리셋 — 짧게 누르면 저장된 값(밝기/화질/지도 확대/자동정지) 일괄 적용,
	    //  1초 홀드하면 화면 상단 중앙에 설정 토스트가 뜬다.
	    //  · 별도 타이머/루프 없음: 아래 기존 100ms 폴링이 handleDpadUpTick()만 호출한다.
	    //  · 토스트는 포커스를 가져가지 않으며(pointer 클릭 전까지), 조작이 없으면 3초 뒤 사라진다.
	    //  · 일반 접속(/remote/robot/N[/new])과 개입카드(/remote/multiple/driving/...) 모두 동일 경로.
	    // ══════════════════════════════════════════════════════════
	    const PRESET_KEY = 'neubie_dpad_up_preset';
	    const PRESET_HOLD_MS = 1000;
	    const PRESET_PANEL_AUTO_CLOSE_MS = 3000;   // 마지막 조작 후 이 시간이 지나면 자동 종료
	    const PRESET_SELECT_OPEN_GRACE_MS = 10000;  // 드롭다운 목록을 펼친 동안엔 고르는 시간을 넉넉히 준다
	    const QUALITY_LABELS = ['최소', '낮음', '중간', '높음', '최대'];
	    const presetSleep = ms => new Promise(r => setTimeout(r, ms));

	    // 주소로 페이지 종류/신버전 여부 판별 (신버전 = 경로에 /new 세그먼트)
	    const getPresetPageMode = () => {
	        const p = location.pathname;
	        return {
	            kind: /\/remote\/robot\/\d+/.test(p) ? 'robot'
	                : (p.includes('/remote/multiple/driving/') ? 'driving' : null),
	            isNew: /\/new(?:\/|$)/.test(p),
	        };
	    };

	    // ── 저장/불러오기 (localStorage) ──
	    const sanitizePreset = (o) => {
	        if (!o || typeof o !== 'object') return null;
	        let b = parseFloat(o.brightness);
	        b = Number.isFinite(b) ? Math.round(Math.min(3, Math.max(0.5, b)) * 10) / 10 : null;
	        let q = parseInt(o.quality, 10);
	        q = (q >= 1 && q <= 5) ? q : null;
	        let z = parseInt(o.zoom, 10);
	        z = (z >= 1 && z <= 5) ? z : 0;
	        const a = (o.adas === 'on' || o.adas === 'off') ? o.adas : null;   // 자동정지: 'on' | 'off' | null(변경 안 함)
	        return { brightness: b, quality: q, zoom: z, adas: a };   // null / 0 = "변경 안 함"
	    };
	    const loadPreset = () => {
	        try { return sanitizePreset(JSON.parse(localStorage.getItem(PRESET_KEY))); }
	        catch (e) { return null; }
	    };
	    const savePreset = (p) => {
	        try { localStorage.setItem(PRESET_KEY, JSON.stringify(p)); return true; }
	        catch (e) { return false; }
	    };

	    // ── 현재 화면 상태 읽기 ──
	    const getBrightnessRange = () => document.querySelector('input[type="range"][min="0.5"][max="3"]');
	    const getBrightnessWrapper = () => document.querySelector('[data-qk*="cam-brightness-select-select-wrapper"]');
	    // 오디오 select와 data-qk가 겹치므로 input value가 1~5인 것(=영상 화질)만 선택
	    const getQualityWrapper = () => [...document.querySelectorAll('[data-qk$="bitrate-select-select-wrapper"]')]
	        .find(el => { const i = el.querySelector('input'); return i && /^[1-5]$/.test(i.value); });
	    const readBrightness = () => {
	        const r = getBrightnessRange();
	        const raw = r ? r.value : getBrightnessWrapper()?.querySelector('input')?.value;
	        const v = parseFloat(raw);
	        return Number.isFinite(v) ? Math.round(v * 10) / 10 : null;
	    };
	    const readQuality = () => {
	        const v = parseInt(getQualityWrapper()?.querySelector('input')?.value, 10);
	        return (v >= 1 && v <= 5) ? v : null;
	    };

	    // ── 자동정지(ADAS) 스위치: 현재 상태 읽기 / 원하는 상태로 맞추기 (이미 같으면 건드리지 않음) ──
	    const getAdasSwitch = () => document.querySelector('[data-qk="remote-robot-cam-adas-switch"]')
	                             || document.querySelector('[data-qk="driving-robot-cam-adas-switch"]');
	    const readAdas = () => {
	        const el = getAdasSwitch();
	        if (el) {
	            const input = el.matches('input[type="checkbox"]') ? el : el.querySelector('input[type="checkbox"]');
	            if (input) return input.checked ? 'on' : 'off';
	            const aria = el.getAttribute('aria-checked') ?? el.querySelector('[aria-checked]')?.getAttribute('aria-checked');
	            if (aria === 'true') return 'on';
	            if (aria === 'false') return 'off';
	            return null;
	        }
	        const s = getLabelButtonState('자동정지');   // 신버전: data-qk 없는 라벨 버튼 ("자동정지 ON")
	        return s === 'ON' ? 'on' : (s === 'OFF' ? 'off' : null);
	    };
	    const clickAdas = () => {
	        const el = getAdasSwitch();
	        if (el) (el.querySelector('label') || el).click();
	        else findLabelButton('자동정지')?.click();
	    };
	    const setAdas = async (want) => {
	        const cur = readAdas();
	        if (cur == null) return 'fail';
	        if (cur === want) return 'same';
	        clickAdas();
	        await presetSleep(250);
	        return readAdas() === want ? 'changed' : 'fail';   // 클릭 후 실제로 바뀌었는지 확인
	    };


	    // ── 드롭다운에서 옵션 하나 선택 (열기 → 옵션 대기 → 클릭). 실패 시 열린 채 두지 않고 닫는다 ──
	    const pickFromDropdown = async (wrapper, optSel, match, fallbackIdx) => {
	        if (!wrapper) return false;
	        const waitOpts = async (maxMs) => {
	            for (let t = 0; t < maxMs; t += 50) {
	                const found = [...document.querySelectorAll(optSel)];
	                if (found.length) return found;
	                await presetSleep(50);
	            }
	            return [];
	        };
	        let opts = [...document.querySelectorAll(optSel)];   // 이미 열려 있으면 다시 누르지 않음(닫힘 방지)
	        if (!opts.length) {
	            wrapper.click();
	            opts = await waitOpts(500);
	            if (!opts.length) {                               // 폴백: 마우스 이벤트 전체 합성
	                const o = { bubbles: true, cancelable: true, view: window };
	                ['mousedown', 'mouseup', 'click'].forEach(t => wrapper.dispatchEvent(new MouseEvent(t, o)));
	                opts = await waitOpts(500);
	            }
	        }
	        if (!opts.length) return false;
	        const hit = opts.find(match) || (fallbackIdx != null ? opts[fallbackIdx] : null);
	        if (!hit) { wrapper.click(); return false; }          // 못 찾으면 목록 닫기
	        (hit.querySelector('span') || hit).click();
	        await presetSleep(200);
	        return true;
	    };

	    // ── 밝기: 신버전은 슬라이더, 구버전은 드롭다운. 주소(/new)로 우선순위를 정하고 안 되면 다른 방식으로 폴백 ──
	    // 반환: 'same'(이미 그 값) | 'changed' | 'fail' | null(이 방식 사용 불가)
	    const setBrightnessBySlider = (v) => {
	        const rng = getBrightnessRange();
	        if (!rng) return null;
	        if (Math.abs(parseFloat(rng.value) - v) < 0.001) return 'same';
	        const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
	        nativeSetter.call(rng, String(v));
	        rng.dispatchEvent(new Event('input', { bubbles: true }));
	        rng.dispatchEvent(new Event('change', { bubbles: true }));
	        return 'changed';
	    };
	    const setBrightnessByDropdown = async (v) => {
	        const wrapper = getBrightnessWrapper();
	        if (!wrapper) return null;
	        const cur = parseFloat(wrapper.querySelector('input')?.value);
	        if (Math.abs(cur - v) < 0.001) return 'same';
	        const ok = await pickFromDropdown(wrapper, '[data-qk*="cam-brightness-select-option"]',
	            li => Math.abs(parseFloat(li.textContent.replace(/[^\d.]/g, '')) - v) < 0.001);
	        return ok ? 'changed' : 'fail';
	    };
	    const setBrightness = async (v, mode) => {
	        const bySlider = async () => setBrightnessBySlider(v);
	        const byDropdown = () => setBrightnessByDropdown(v);
	        for (const fn of (mode.isNew ? [bySlider, byDropdown] : [byDropdown, bySlider])) {
	            const r = await fn();
	            if (r === 'same' || r === 'changed') return r;
	        }
	        return 'fail';
	    };

	    // ── 화질: 신/구버전 공통 드롭다운 (1=최소 … 5=최대) ──
	    const setQuality = async (level) => {
	        const wrapper = getQualityWrapper();
	        if (!wrapper) return 'fail';
	        if (parseInt(wrapper.querySelector('input').value, 10) === level) return 'same';
	        const label = QUALITY_LABELS[level - 1];
	        const ok = await pickFromDropdown(wrapper, '[data-qk$="bitrate-select-option"]',
	            li => li.textContent.replace(/화질/g, '').trim() === label, level - 1);
	        return ok ? 'changed' : 'fail';
	    };

	    // ── 지도 확대: Google Map 인스턴스를 React fiber에서 1회 찾아 캐시 (이후엔 탐색 없음) ──
	    let cachedMap = null;
	    const findGoogleMapInstance = () => {
	        const isMap = o => { try { return o && typeof o === 'object' && typeof o.getZoom === 'function' && typeof o.setZoom === 'function' && typeof o.getCenter === 'function'; } catch (e) { return false; } };
	        const SKIP = new Set(['return', 'alternate', 'child', 'sibling', '_debugOwner', '_owner', '_debugHookTypes']);
	        let budget = 60000;
	        const search = (root, maxDepth = 5) => {
	            const seen = new WeakSet(), q = [[root, 0]];
	            while (q.length && budget-- > 0) {
	                const [o, d] = q.shift();
	                if (!o || (typeof o !== 'object' && typeof o !== 'function')) continue;
	                if (o instanceof Node || o === window || seen.has(o)) continue;
	                seen.add(o);
	                if (isMap(o)) return o;
	                if (d >= maxDepth) continue;
	                let keys; try { keys = Object.keys(o); } catch (e) { continue; }
	                for (const k of keys) {
	                    if (SKIP.has(k)) continue;
	                    let v; try { v = o[k]; } catch (e) { continue; }
	                    q.push([v, k === 'next' ? d : d + 1]);   // 훅 연결 리스트는 깊이에 안 셈
	                }
	            }
	            return null;
	        };
	        let node = document.querySelector('.gm-style') || document.querySelector('[aria-label="지도"]');
	        while (node) {
	            const fk = Object.keys(node).find(k => k.startsWith('__reactFiber$'));
	            if (fk) {
	                let f = node[fk];
	                while (f) {
	                    const m = search(f.memoizedProps) || search(f.memoizedState) ||
	                              (f.stateNode && !(f.stateNode instanceof Node) ? search(f.stateNode) : null);
	                    if (m) return m;
	                    f = f.return;
	                }
	            }
	            node = node.parentElement;
	        }
	        return null;
	    };
	    const getMapInstance = () => {
	        try { if (cachedMap && cachedMap.getDiv().isConnected) return cachedMap; } catch (e) {}
	        cachedMap = null;
	        try { cachedMap = findGoogleMapInstance(); } catch (e) {}
	        return cachedMap;
	    };
	    const zoomMapIn = (steps) => {
	        const map = getMapInstance();
	        if (!map) return 'fail';
	        map.setZoom(Math.min(21, map.getZoom() + steps));   // LT를 steps번 누른 것과 같은 상대 확대
	        return 'changed';
	    };

	    // ── 적용 결과 안내(포커스/클릭 영향 없음, 잠깐 표시 후 제거) ──
	    let presetNoticeEl = null, presetNoticeTimer = null;
	    const showPresetNotice = (text, ms = 2000, warn = false) => {
	        clearTimeout(presetNoticeTimer);
	        if (!presetNoticeEl || !presetNoticeEl.isConnected) {
	            presetNoticeEl = document.createElement('div');
	            presetNoticeEl.id = 'neubie-dpad-preset-notice';
	            document.body.appendChild(presetNoticeEl);
	        }
	        const top = (presetPanelEl && presetPanelEl.isConnected) ? presetPanelEl.getBoundingClientRect().bottom + 6 : 4;
	        presetNoticeEl.style.cssText = `
	            position:fixed; top:${top}px; left:50%; transform:translateX(-50%);
	            z-index:999999; pointer-events:none; white-space:nowrap;
	            background:rgba(18,18,36,0.95); border:1px solid ${warn ? '#f59e0b' : '#6a6aaa'};
	            border-radius:12px; padding:8px 18px; font-size:14px; font-weight:600;
	            font-family:'Pretendard','Noto Sans KR',sans-serif; color:${warn ? '#fcd34d' : '#e2e8f0'};
	            box-shadow:0 4px 20px rgba(0,0,0,0.5);
	        `;
	        presetNoticeEl.textContent = text;
	        presetNoticeTimer = setTimeout(() => { presetNoticeEl?.remove(); presetNoticeEl = null; }, ms);
	    };

	    // ── 프리셋 적용 ──
	    let presetBusy = false;
	    const applyPreset = async () => {
	        if (presetBusy) return;
	        const p = loadPreset();
	        if (!p) {                                   // 저장된 프리셋이 없으면 설정 토스트를 열어 안내
	            openPresetPanel();
	            showPresetNotice('저장된 프리셋이 없습니다. 값을 고르고 저장해 주세요', 2500, true);
	            return;
	        }
	        if (p.brightness == null && p.quality == null && !p.zoom && !p.adas) {
	            showPresetNotice('프리셋에 적용할 항목이 없습니다 (모두 변경 안 함)', 2000, true);
	            return;
	        }
	        presetBusy = true;
	        try {
	            const mode = getPresetPageMode();
	            const parts = [];
	            let anyFail = false;
	            const track = (label, r) => {
	                if (r === 'fail') anyFail = true;
	                parts.push(r === 'fail' ? `${label} ✕` : label);
	            };
	            if (p.brightness != null) track(`밝기 ${p.brightness}`, await setBrightness(p.brightness, mode));
	            if (p.quality != null)    track(`화질 ${QUALITY_LABELS[p.quality - 1]}`, await setQuality(p.quality));
	            if (p.adas)               track(`자동정지 ${p.adas.toUpperCase()}`, await setAdas(p.adas));
	            syncMap();                              // 다른 D-pad 동작과 동일하게, 값이 이미 같아도 항상 맵 헤드 방향 재동기화
	            if (p.zoom) await presetSleep(450);     // syncMap의 두 번째 클릭(400ms) 이후에 확대해야 되돌려지지 않음
	            if (p.zoom) track(`지도 +${p.zoom}`, zoomMapIn(p.zoom));
	            showPresetNotice(`프리셋 적용 · ${parts.join(' · ')}`, 2000, anyFail);
	        } catch (e) {
	            console.error('[neubie] D-pad 프리셋 적용 실패', e);
	        } finally {
	            presetBusy = false;
	        }
	    };

	    // ── 설정 토스트 (포커스를 가져가지 않음. 마우스 클릭 전에는 3초 뒤 자동 종료) ──
	    let presetPanelEl = null, presetPanelTimer = null;
	    const closePresetPanel = () => {
	        clearTimeout(presetPanelTimer);
	        presetPanelTimer = null;
	        if (presetPanelEl) { presetPanelEl.remove(); presetPanelEl = null; }
	    };
	    const openPresetPanel = () => {
	        closePresetPanel();
	        const saved = loadPreset();
	        const init = saved || { brightness: readBrightness(), quality: readQuality(), zoom: 0, adas: null };

	        const opt = (value, text, selected) => `<option value="${value}"${selected ? ' selected' : ''}>${text}</option>`;
	        let bOpts = opt('', '변경 안 함', init.brightness == null);
	        for (let i = 5; i <= 30; i++) {
	            const v = i / 10;
	            bOpts += opt(v, v, init.brightness != null && Math.abs(init.brightness - v) < 0.001);
	        }
	        let qOpts = opt('', '변경 안 함', init.quality == null);
	        QUALITY_LABELS.forEach((l, i) => { qOpts += opt(i + 1, l, init.quality === i + 1); });
	        let zOpts = opt('', '변경 안 함', !init.zoom);
	        for (let i = 1; i <= 5; i++) zOpts += opt(i, `${i}회 확대`, init.zoom === i);
	        const aOpts = opt('', '변경 안 함', !init.adas) + opt('on', 'ON', init.adas === 'on') + opt('off', 'OFF', init.adas === 'off');

	        const selCss = `background:#23233f; color:#e2e8f0; border:1px solid #4a4a7a; border-radius:6px; padding:2px 4px; font-size:12px; height:24px; color-scheme:dark; min-width:76px;`;
	        const lblCss = `display:flex; align-items:center; gap:5px; font-size:12px; color:#aab;`;
	        const panel = document.createElement('div');
	        panel.id = 'neubie-dpad-preset-panel';
	        panel.style.cssText = `
	            position:fixed; top:4px; left:50%; transform:translateX(-50%);
	            z-index:1000000; background:rgba(18,18,36,0.97); border:1px solid #6a6aaa; border-radius:10px;
	            padding:4px 8px 4px 12px; font-family:'Pretendard','Noto Sans KR',sans-serif; color:#e2e8f0;
	            box-shadow:0 4px 24px rgba(0,0,0,0.6); white-space:nowrap;
	            display:flex; align-items:center; gap:12px;
	        `;
	        panel.innerHTML = `
	            <span title="저장 후 짧게 누르면 적용 · 1초 홀드하면 이 설정창" style="font-size:12px; font-weight:700; cursor:default;">🎮 D-PAD ↑</span>
	            <label style="${lblCss}">밝기<select data-k="brightness" style="${selCss}">${bOpts}</select></label>
	            <label style="${lblCss}">화질<select data-k="quality" style="${selCss}">${qOpts}</select></label>
	            <label style="${lblCss}">지도 확대<select data-k="zoom" style="${selCss}">${zOpts}</select></label>
	            <label style="${lblCss}">자동정지<select data-k="adas" style="${selCss}">${aOpts}</select></label>
	            <button data-act="save" style="height:24px; padding:0 12px; border:none; border-radius:6px; background:#3b82f6; color:#fff; font-size:12px; font-weight:700; cursor:pointer;">저장</button>
	            <button data-act="close" style="width:22px; height:22px; border:none; border-radius:5px; background:transparent; color:#94a3b8; font-size:13px; cursor:pointer; line-height:1;">✕</button>
	        `;

	        // 조작이 없으면 3초 뒤 자동 종료. 클릭/선택/포커스 해제 때마다 3초를 다시 센다.
	        // (이벤트 리스너와 타이머는 이 패널이 떠 있는 동안에만 존재 — 상시 감시 없음)
	        let closing = false;
	        const bump = (ms = PRESET_PANEL_AUTO_CLOSE_MS) => {
	            if (closing) return;
	            clearTimeout(presetPanelTimer);
	            presetPanelTimer = setTimeout(closePresetPanel, ms);
	        };
	        panel.addEventListener('pointerenter', () => { if (!closing) clearTimeout(presetPanelTimer); });   // 마우스가 도착하는 동안은 대기
	        panel.addEventListener('pointerleave', () => bump());
	        panel.addEventListener('pointerdown', e => bump(e.target.closest?.('select') ? PRESET_SELECT_OPEN_GRACE_MS : undefined), true);
	        panel.addEventListener('focusout', () => bump());
	        panel.addEventListener('change', () => bump());

	        // 다른 입력창(예: 문장 송출)의 포커스를 빼앗지 않도록, 빈 곳 mousedown은 포커스 이동을 막는다
	        panel.addEventListener('mousedown', e => { if (!e.target.closest('select, button')) e.preventDefault(); });
	        // 패널 안 키 입력이 NCC 단축키로 새지 않게 차단 (Esc = 닫기)
	        panel.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') closePresetPanel(); });
	        // 값을 고른 뒤 포커스를 풀어, 이후 방향키 등이 select 값을 바꾸지 않게 함
	        panel.addEventListener('change', e => { e.target.blur?.(); });
	        panel.addEventListener('click', e => {
	            const act = e.target.closest('button')?.dataset.act;
	            if (act === 'close') { closePresetPanel(); return; }
	            if (act !== 'save') return;
	            const g = k => panel.querySelector(`[data-k="${k}"]`).value;
	            const ok = savePreset(sanitizePreset({ brightness: g('brightness'), quality: g('quality'), zoom: g('zoom'), adas: g('adas') }));
	            closing = true;
	            clearTimeout(presetPanelTimer);
	            panel.innerHTML = `<div style="padding:2px 10px; font-size:13px; font-weight:700; color:${ok ? '#86efac' : '#fca5a5'};">${ok ? '✓ 프리셋 저장됨' : '저장 실패 (브라우저 저장소 사용 불가)'}</div>`;
	            presetPanelTimer = setTimeout(closePresetPanel, 700);
	        });

	        document.body.appendChild(panel);   // focus() 호출 없음
	        presetPanelEl = panel;
	        bump();
	    };

	    // ── D-pad UP 상태 머신: 기존 100ms 폴링에서 매 틱 호출 (짧게 = 떼는 순간 적용 / 1초 = 설정 토스트) ──
	    const resetDpadUp = () => {
	        dpadWasPressed.up = false;
	        dpadUpHoldStart = null;
	        dpadUpTriggered = false;
	    };
	    const handleDpadUpTick = (pressed) => {
	        if (pressed) {
	            if (!dpadWasPressed.up) {
	                dpadWasPressed.up = true;
	                dpadUpHoldStart = performance.now();
	                dpadUpTriggered = false;
	            } else if (!dpadUpTriggered && performance.now() - dpadUpHoldStart >= PRESET_HOLD_MS) {
	                dpadUpTriggered = true;
	                try { openPresetPanel(); } catch (e) { console.error('[neubie] 프리셋 설정창 열기 실패', e); }
	            }
	        } else if (dpadWasPressed.up) {
	            const wasHold = dpadUpTriggered;
	            resetDpadUp();
	            if (!wasHold) applyPreset().catch(e => console.error('[neubie] 프리셋 적용 실패', e));
	        }
	    };
	    window.neubieDpadPreset = { open: openPresetPanel, apply: applyPreset, close: closePresetPanel };   // 콘솔 테스트용

	    setInterval(() => {
			if(isDpadBindingOff()) return;
	        const gp = navigator.getGamepads()[0];
	        if (!gp) { resetDpadUp(); resetR3(); return; }
	        const isDrivingPage = location.href.includes('/remote/multiple/driving/')
	                           || location.href.includes('/remote/robot/');
	        if (!isDrivingPage) { closePresetPanel(); resetDpadUp(); resetR3(); return; }
	        const padOnBtn = document.querySelector('[data-qk="remote-robot-controller-game-pad-segmented-control-ON"]')
                            || document.querySelector('[data-qk="remote-robot-game-pad-segmented-control-ON"]');
            const isGamepadOn = padOnBtn
                ? padOnBtn.classList.contains('bg-white')
                : getLabelButtonState('게임패드') === 'ON';
	        if (!isGamepadOn) {
	            dpadWasPressed = { up: false, right: false, down: false, left: false };
	            resetR3();
	            dpadUpHoldStart = null;
				dpadUpTriggered = false;
				return;
	        }
	
	        // D-pad up (12) — 짧게: 저장된 프리셋(밝기/화질/지도 확대/자동정지) 적용 / 1.5초 홀드: 프리셋 설정 토스트
			handleDpadUpTick(!!gp.buttons[12]?.pressed);
	
	        // D-pad right (15) — 밝기 올리기 + 맵 재동기화
	        const rightBtn = gp.buttons[15];
	        if (rightBtn?.pressed && !dpadWasPressed.right) {
	            dpadWasPressed.right = true;
	            changeBrightness('up');
	        } else if (!rightBtn?.pressed) {
	            dpadWasPressed.right = false;
	        }
	
	        // D-pad down (13) — 자동 긴급 정지 토글 + 맵 재동기화
	        const downBtn = gp.buttons[13];
	        if (downBtn?.pressed && !dpadWasPressed.down) {
	            dpadWasPressed.down = true;
	            const el = document.querySelector('[data-qk="remote-robot-cam-adas-switch"]')
                        || document.querySelector('[data-qk="driving-robot-cam-adas-switch"]');
                if (el) {
                    el.querySelector('label')?.click();
                } else {
                    findLabelButton('자동정지')?.click();
                }
	            syncMap();
	        } else if (!downBtn?.pressed) {
	            dpadWasPressed.down = false;
	        }
	
	        // D-pad left (14) — 밝기 내리기 + 맵 재동기화
	        const leftBtn = gp.buttons[14];
	        if (leftBtn?.pressed && !dpadWasPressed.left) {
	            dpadWasPressed.left = true;
	            changeBrightness('down');
	        } else if (!leftBtn?.pressed) {
	            dpadWasPressed.left = false;
	        }

	        // R3 (11) — 히든: 길게 누르면 '횡단하기' (이름 조건은 위 HIDDEN_CROSS_* 참고)
	        if (HIDDEN_CROSS_ARMED && isHiddenCrossUser()) {
	            handleR3Tick(!!gp.buttons[11]?.pressed);
	        } else {
	            resetR3();
	        }

	    }, 100);
	}

    // ══════════════════════════════════════════════════════════
    //  모니터링 생성 모달 위치 조정
    //  — 기체가 1대 이상 연결돼 있으면 우측 "로봇 (n)" 패널 자리에 맞춰 도킹
    //    (기체 카메라 화면을 가리지 않도록), 0대(패널 없음)면 NCC 기본(중앙) 유지
    // ══════════════════════════════════════════════════════════
    function setupMonitoringDialogReposition() {
        const STYLE_ID = 'nb-modal-reposition';
        let cachedPanel = null;   // 이미 찾은 패널을 재사용 — 매번 전체 DOM을 다시 스캔하지 않기 위함

        // "로봇 (n)" 헤더 텍스트를 가진 우측 패널 DOM을 찾는다 (캐시 우선)
        function findRobotPanel() {
            if (cachedPanel && cachedPanel.isConnected) return cachedPanel;

            const headers = [...document.querySelectorAll('span, div')].filter(el =>
                el.children.length === 0 && /^로봇\s*\(\d+\)$/.test(el.textContent.trim())
            );
            if (!headers.length) { cachedPanel = null; return null; }

            let headerBlock = headers[0];
            while (headerBlock && !(headerBlock.className && headerBlock.className.includes('border-b'))) {
                headerBlock = headerBlock.parentElement;
            }
            if (!headerBlock) headerBlock = headers[0].parentElement;

            const headerRect = headerBlock.getBoundingClientRect();
            let panel = headerBlock, guard = 0;
            while (panel.parentElement && guard++ < 15) {
                const parent = panel.parentElement;
                const pRect = parent.getBoundingClientRect();
                if (pRect.width - headerRect.width > 100) break;   // 너비가 갑자기 커지면 오버슈트 → 직전 걸로 확정
                panel = parent;
                if (pRect.height > headerRect.height * 1.3) break; // 헤더보다 확실히 커지면 여기가 패널
            }
            cachedPanel = panel;
            return panel;
        }

        // ── [호환성] 원본 모달이 '화면 가운데에 뜨는 모습'일 때만 우측 도킹을 건다 ──
        //    가운데가 아니면(=원본이 이미 위치를 바꿈/정식 패치) 우리 CSS를 걷어내고 원본 그대로 둔다.
        //    판정은 모달이 새로 뜰 때 한 번만: 우리 CSS를 같은 프레임 안에서 잠깐 끄고 '원본이 원래 그리는 위치'를 잰다.
        const DLG_SEL = '[data-qk="remote-multiple-select-robot-dialog"]';
        const judged = new WeakMap();   // 모달 요소 → 판정 당시 epoch

        function ensureProbeStyle() {   // 측정하는 동안만 트랜지션을 꺼서 '이전 위치'가 재어지지 않게 함
            if (document.getElementById('nb-modal-probe-style')) return;
            const s = document.createElement('style');
            s.id = 'nb-modal-probe-style';
            s.textContent = `html.nb-modal-probing div:has(> ${DLG_SEL}), html.nb-modal-probing ${DLG_SEL} { transition: none !important; }`;
            document.head.appendChild(s);
        }

        const tries = new WeakMap();    // 모달 요소 → { n: 측정 시도 횟수, at: 마지막 시도 시각 }
        function judgeDialogPosition(style) {
            const dlg = document.querySelector(DLG_SEL);
            if (!dlg || judged.get(dlg) === NB_COMPAT.epoch) return;
            // 크기 0(숨겨진 채 남아 있는 모달 등)이라 판정을 못 하는 경우를 대비한 상한 — 0.5초 간격, 최대 5회만 시도하고 포기
            const tr = tries.get(dlg) || { n: 0, at: 0 }, nowT = Date.now();
            if (tr.n >= 5 || nowT - tr.at < 500) return;
            tr.n++; tr.at = nowT; tries.set(dlg, tr);
            ensureProbeStyle();
            const root = document.documentElement;
            let rect = null, wrapPos = '';
            root.classList.add('nb-modal-probing');
            if (style) style.disabled = true;                  // 우리 CSS 잠깐 OFF
            try {
                rect = dlg.getBoundingClientRect();
                wrapPos = dlg.parentElement ? getComputedStyle(dlg.parentElement).position : '';
            } finally {
                if (style) { style.disabled = false; void dlg.getBoundingClientRect(); }   // 즉시 복원(그려지기 전이라 깜빡임 없음)
                root.classList.remove('nb-modal-probing');
            }
            if (!rect || rect.width < 50 || rect.height < 50) return;   // 아직 그려지는 중 → 다음 틱에 다시 판정
            judged.set(dlg, NB_COMPAT.epoch);
            const vw = root.clientWidth, cx = rect.left + rect.width / 2;
            // 가로 중앙 허용 오차 12%(1920px 기준 약 230px): 진입 애니메이션 오차와, 사이드바/우측 패널을 뺀 영역의 중앙에 뜨는 경우까지 '기존 모습'으로 본다.
            // (정식 패치로 우측/좌측에 붙으면 중앙에서 700px 넘게 벗어나므로 확실히 구분된다. 래퍼 position은 진단 표기용으로만 남긴다)
            const centered = Math.abs(cx - vw / 2) <= Math.max(48, vw * 0.12);
            NB_COMPAT.set('modalDock', centered ? 'legacy' : 'native',
                `모달 중앙 오차 ${Math.round(cx - vw / 2)}px, 래퍼 position=${wrapPos || '-'}`, { persist: true });
        }

        function applyModalPosition() {
            const panel = findRobotPanel();
            let style = document.getElementById(STYLE_ID);

            if (!panel) { if (style) style.remove(); return; }  // 기체 0대 → NCC 기본(중앙) 유지

            judgeDialogPosition(style);
            if (NB_COMPAT.is('modalDock') === 'native') { if (style) style.remove(); return; }   // 정식 패치: 원본 위치 그대로

            const rect = panel.getBoundingClientRect();
            if (!style) {
                style = document.createElement('style');
                style.id = STYLE_ID;
                document.head.appendChild(style);
            }
            const css = `
                div:has(> [data-qk="remote-multiple-select-robot-dialog"]) {
                    left: auto !important;
                    right: ${window.innerWidth - rect.right}px !important;
                    top: ${rect.top}px !important;
                    height: ${rect.height}px !important;
                    bottom: auto !important;
                    transform: none !important;
                }
                [data-qk="remote-multiple-select-robot-dialog"] {
                    width: clamp(260px, ${rect.width}px, 38vw) !important;
                    max-width: clamp(260px, ${rect.width}px, 38vw) !important;
                    height: 100% !important;
                    max-height: 100% !important;
                    border-radius: 10px !important;
                    display: flex !important;
                    flex-direction: column !important;
                    overflow-y: auto !important;
                }
            `;
            // 같은 내용이면 다시 쓰지 않는다 — DOM이 바뀔 때마다 문서 전체 스타일 재계산이 일어나던 것을 막는다
            if (style.dataset.nbCss !== css) { style.textContent = css; style.dataset.nbCss = css; }
        }

        let debounceTimer = null;
        const scheduleApply = () => {
            clearTimeout(debounceTimer);
            debounceTimer = setTimeout(applyModalPosition, 80);
        };

        // ── "모달이 뜨는 걸 감지해서 반응"하지 않고, 로봇 목록 패널의 상태를
        //    항상 미리 CSS 규칙에 반영해둔다. 이러면 모달이 언제 태어나든
        //    그 순간 이미 우측 도킹용 규칙이 스타일시트에 있어서, 중앙에 잠깐
        //    그려졌다가 우측으로 튀는 깜빡임 없이 처음부터 최종 위치로 그려진다.
        //    (감시 범위는 body 전체지만, 콜백 자체는 setTimeout 재설정뿐이라 가볍고
        //    실제 무거운 연산(findRobotPanel 전체 스캔)은 캐시 덕분에 패널이 이미
        //    확보돼 있으면 건너뛰므로 지속적인 부담은 없다) ──
        const obs = new MutationObserver(scheduleApply);
        obs.observe(document.body, { childList: true, subtree: true });
        window._nbMonitoringDialogObserver = obs;

        applyModalPosition();   // 스크립트 로드 시 이미 기체가 연결돼 있을 수 있으므로 최초 1회 즉시 동기화

        // 창 크기 변경(윈도우 스냅 등) 시 항상 재계산 — 모달 열림 여부와 무관하게
        // 규칙을 최신 상태로 유지해야 다음에 모달이 열릴 때도 깜빡임이 없다
        window.addEventListener('resize', scheduleApply);
    }
    if (FEATURE_SWITCH.multiHelper) setupMonitoringDialogReposition();   // 비상 스위치 OFF면 옵저버 설치 자체를 안 함

    // ══════════════════════════════════════════════════════════
    //  로봇 삭제 확인 팝업에 대상 기체명 표기
    //  — "로봇을 삭제하시겠습니까?"만 뜨면 어떤 기체인지 헷갈리므로,
    //    휴지통 버튼을 누른 시점의 기체명을 캡처해뒀다가 팝업 제목에 삽입
    // ══════════════════════════════════════════════════════════
    function setupDeleteConfirmRobotName() {
        // 한글 종성(받침) 유무에 따라 '을/를' 조사 선택
        // (이름 끝에 괄호 등 비한글 문자가 붙는 경우를 대비해, 마지막 '한글' 글자를 기준으로 판단)
        function withEulReul(word) {
            if (!word) return word;
            const match = word.trim().match(/[가-힣](?=[^가-힣]*$)/);
            if (!match) return word; // 한글 완성형 글자가 없으면(영문/숫자만) 그대로
            const code = match[0].charCodeAt(0);
            const hasBatchim = (code - 0xAC00) % 28 !== 0;
            return word + (hasBatchim ? '을' : '를');
        }

        // 기체명 뒤에 붙는 시리얼번호 제거
        // - 자체 기체: N + 영숫자 5~8자리 (예: N15021L9)
        // - 제휴사(요기요 등) 기체: N + 영문 + '-' + 숫자 (예: NAAAKA1-1221226038)
        function stripSerial(text) {
            return text ? text.replace(/\s*N[0-9A-Z]{4,20}(-[0-9A-Z]+)?\s*$/i, '').trim() : text;
        }

        document.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-qk="monitoring-robots-dialog-delete-button"]');
            if (!btn) return;
            const row = btn.parentElement;
            const infoBlock = row && row.querySelector('.space-y-6');
            const nameEl = infoBlock && infoBlock.firstElementChild;
            const robotName = stripSerial(nameEl ? nameEl.textContent.trim() : null);
            if (!robotName) return;

            // 상시 옵저버 대신, 삭제 버튼을 누른 그 순간에만 짧게(최대 2초, 100ms 간격)
            // 확인 팝업이 뜨는지 지켜본다 — 평소엔 이 클릭 리스너 하나 말고 아무 비용이 없음.
            let attempts = 0;
            const poll = setInterval(() => {
                attempts++;
                const titleEl = [...document.querySelectorAll('div, p, span')].find(el =>
                    el.children.length === 0 && el.textContent.trim() === '로봇을 삭제하시겠습니까?'
                );
                if (titleEl && !titleEl.dataset.nbPatched) {
                    titleEl.textContent = `'${robotName}'${withEulReul(robotName).slice(robotName.length)} 삭제하시겠습니까?`;
                    titleEl.dataset.nbPatched = '1';
                    clearInterval(poll);
                } else if (attempts >= 20) {
                    clearInterval(poll); // 2초 내 못 찾으면 포기 (좀비 타이머 방지)
                }
            }, 100);
        }, true);
    }
    if (FEATURE_SWITCH.multiHelper) setupDeleteConfirmRobotName();   // 비상 스위치 OFF면 클릭 리스너도 안 만듦

    injectConfigUI();
    // 맵 최적화 초기 적용 (기존엔 SPA 라우트 전환 시에만 호출되어, 새로고침/최초 진입 시
    // fetch 차단이 레이스에서 밀리면 CSS 백업이 한 번도 안 걸리는 경우가 있었음)
    if (state.isMapOpt) {
        setTimeout(() => injectMapStyle(), 300);
        setTimeout(() => injectMapStyle(), 1000);
        setTimeout(() => injectMapStyle(), 3000);
        setTimeout(() => injectMapStyle(), 6000);
    }
    
    if (localStorage.getItem('neubie_user_name')) {
        syncTasksFromServer();
    }

    /* ============================================================
        순찰 진행 리마인더 토스트
        - admin 이 (API 없이) 점검해 둔 '이상 신호' JSON 을 읽어, 다중 모니터링 화면에 접속해 있는 사용자에게만 안내한다.
        - 평소엔 10초마다 시각만 로컬에서 비교(요청 없음). 점검 시각 직후 약 4분 창 안에서만 30초 간격으로 읽고, 화면이 숨겨진 탭은 건너뛴다.
        - 같은 점검 시각에 최대 2회(1차 · admin 2분 재점검 후 2차)만 띄운다.
       ============================================================ */
    (function patrolRemind() {
        const API = 'https://multimonitoring.vercel.app/api/battery?name=patrol_remind';
        const SLOTS = ['46|09:00', '46|14:00', '75|10:30', '75|16:00', '268|10:00', '268|15:00'];   // admin 의 PR_SLOTS 와 같아야 함 (주소|점검 시각)
        const FROM_S = 75, TO_S = 540, GAP_MS = 30000, SHOW_MS = 15000;   // 점검 시각 +75초 ~ +9분 사이에만 읽음 (admin 이 늦게 기록해도 놓치지 않도록 admin 의 8분 유예보다 길게)
        const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
        const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* 무시 */ } };
        const pad = n => String(n).padStart(2, '0');
        let st = {}, stDay = '', lastFetch = 0, busy = false;

        function dayKey() { const k = getKSTDate(); return k.getFullYear() + '-' + pad(k.getMonth() + 1) + '-' + pad(k.getDate()); }
        function loadSt() {
            const d = dayKey(); if (d === stDay) return;
            stDay = d; try { st = JSON.parse(lsGet('neubie_pr_' + d) || '{}') || {}; } catch (e) { st = {}; }
            try { for (let i = localStorage.length - 1; i >= 0; i--) { const k = localStorage.key(i); if (k && /^neubie_pr_\d{4}-/.test(k) && k !== 'neubie_pr_' + d) localStorage.removeItem(k); } } catch (e) { /* 무시 */ }
        }
        const saveSt = () => lsSet('neubie_pr_' + stDay, JSON.stringify(st));

        function stack() {
            let box = document.getElementById('neubie-pr-stack');
            if (!box) {
                box = document.createElement('div'); box.id = 'neubie-pr-stack';
                box.style.cssText = 'position:fixed;left:50%;bottom:28px;transform:translateX(-50%);display:flex;flex-direction:column;gap:8px;align-items:center;z-index:99999999;pointer-events:none;';
                document.body.appendChild(box);
            }
            return box;
        }
        function toast(unit, time) {
            const el = document.createElement('div');
            el.textContent = `${unit} - ${time} 순찰 진행 여부 확인바랍니다`;
            el.style.cssText = 'background:#1e293b;color:#fff;border:2px solid #ef4444;padding:12px 22px;border-radius:12px;font-size:15px;font-weight:700;box-shadow:0 6px 20px rgba(0,0,0,.45);opacity:0;transform:translateY(8px);transition:opacity .3s ease,transform .3s ease;max-width:90vw;text-align:center;';
            stack().appendChild(el);
            try {   // 빨간 테두리가 1.5초 주기로 부드럽게 점멸 (눈에 띌 정도만)
                el.animate([
                    { borderColor: '#ef4444', boxShadow: '0 6px 20px rgba(0,0,0,.45), 0 0 10px 2px rgba(239,68,68,.65)' },
                    { borderColor: 'rgba(239,68,68,.15)', boxShadow: '0 6px 20px rgba(0,0,0,.45), 0 0 0 0 rgba(239,68,68,0)' },
                    { borderColor: '#ef4444', boxShadow: '0 6px 20px rgba(0,0,0,.45), 0 0 10px 2px rgba(239,68,68,.65)' }
                ], { duration: 1500, iterations: Infinity, easing: 'ease-in-out' });
            } catch (e) { /* 애니메이션 미지원이면 고정 빨간 테두리 */ }
            requestAnimationFrame(() => { el.style.opacity = '1'; el.style.transform = 'none'; });
            setTimeout(() => { el.style.opacity = '0'; setTimeout(() => { el.remove(); const b = document.getElementById('neubie-pr-stack'); if (b && !b.children.length) b.remove(); }, 350); }, SHOW_MS);
        }

        async function tick() {
            try {
                if (busy || document.hidden || !FEATURE_SWITCH.multiHelper || ADMIN_CONFIG.patrolRemind === false || !isHandoverPage()) return;
                loadSt();
                const k = getKSTDate(), nowS = k.getHours() * 3600 + k.getMinutes() * 60 + k.getSeconds(), now = Date.now();
                const due = [];   // 지금 읽어야 하는 점검 시각들
                SLOTS.forEach(key => {
                    const [hh, mm] = key.split('|')[1].split(':').map(Number), s = st[key] || {};
                    if (s.done) return;
                    if (!s.n) { const e = nowS - (hh * 3600 + mm * 60); if (e >= FROM_S && e <= TO_S) due.push(key); }
                    else if (s.n === 1 && s.next && now >= s.next + FROM_S * 1000) { if (now <= s.next + TO_S * 1000) due.push(key); else { s.done = 1; saveSt(); } }
                });
                if (!due.length || now - lastFetch < GAP_MS) return;
                busy = true; lastFetch = now;
                let data = null;
                try { const r = await fetchWithTimeout(API + '&t=' + now, { cache: 'no-store' }, 8000); if (r.ok) { const j = await r.json(); data = j && j.data; } } catch (e) { /* 다음 틱에 다시 */ }
                if (!data || data.day !== stDay || !data.items) return;
                due.forEach(key => {
                    const rec = data.items[key], s = st[key] || (st[key] = {});
                    if (!rec) return;   // 아직 admin 이 기록 전 → 창 안에서 다시 읽음
                    if (!s.n) {   // 1차
                        if (rec.r < 1) return;
                        if (rec.units && rec.units.length) { s.n = 1; s.next = rec.next || 0; if (!s.next) s.done = 1; saveSt(); rec.units.forEach(u => toast(u, rec.time)); } else s.done = 1;   // 상태를 먼저 저장해 두어, 화면 표시 중 오류가 나도 같은 토스트가 반복되지 않게 함
                    } else if (rec.r === 2) {   // 2차 (admin 재점검 결과)
                        s.n = 2; s.done = 1; saveSt();
                        if (rec.units && rec.units.length) rec.units.forEach(u => toast(u, rec.time));
                    }
                });
                saveSt();
            } catch (e) { /* 알림 실패는 조용히 무시 */ } finally { busy = false; }
        }
        setInterval(tick, 10000);
    })();

    /* ============================================================
        주차 확인 토스트 (admin '무선 기체 주차' 점검의 '확인 요망' 기체 안내)
        - 06:05 에 딱 1명에게만 띄운다. (04:05 안내는 삭제됨) 순위대로 훑어, 그 시각 다중(메인) · 서브로 배정된 사람은 건너뛰고 첫 번째 사람이 받는다. (메인2 는 건너뛰지 않는다)
          08시 점검 결과는 admin 이 json 에만 저장하고 토스트는 없다 (출근한 admin 사용자가 직접 확인).
        - 누가 받을지는 daily_tasks 만으로 각 PC 가 똑같이 계산한다 → PC 끼리 통신 불필요, 주차 json 을 읽는 건 받을 사람 PC 한 대뿐.
        - 출근 여부는 구분하지 않는다. 받을 사람이 미출근이면 그 슬롯은 안내가 없고, 그대로 미주차면 다음 점검에서 다시 안내된다.
        - 순위 4명이 전부 다중/서브면 → ##:50 에 1순위 사람이 (조건 없이) 받는다.
       ============================================================ */
    (function parkingToast() {
        const API = 'https://multimonitoring.vercel.app/api/battery?name=parking_check';
        const TASKS_API = 'https://multimonitoring.vercel.app/api/tasks';   // ※ 쿼리/no-store 를 붙이지 않는다 (서버 CDN 캐시 유지)
        const SLOTS = [   // 월초 근무표가 바뀌면 여기 이름만 고치면 된다
            { id: '06', hh: 6, ranks: ['백진홍', '이지윤', '이준', '김소연'], subBlocks: true }
        ];
        const DECIDE_S = 270, A_FROM = 300, A_TO = 1200, B_FROM = 3000, B_TO = 3480;   // 정시 이후 초: 4분 30초 결정 · 05~20분 읽기 · 50~58분 재안내
        const GAP_MS = 30000, SHOW_MS = 10000, PER_BATCH = 2;
        const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
        const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* 무시 */ } };
        const pad = n => String(n).padStart(2, '0');
        let busy = false;

        const dayKey = k => k.getFullYear() + '-' + pad(k.getMonth() + 1) + '-' + pad(k.getDate());
        function load(day, id) {
            let st = {}; try { st = JSON.parse(lsGet('neubie_pk_' + day + '_' + id) || '{}') || {}; } catch (e) { st = {}; }
            try { for (let i = localStorage.length - 1; i >= 0; i--) { const kk = localStorage.key(i); if (kk && /^neubie_pk_\d{4}-/.test(kk) && kk.indexOf('neubie_pk_' + day) !== 0) localStorage.removeItem(kk); } } catch (e) { /* 무시 */ }
            return st;
        }
        const save = (day, id, st) => lsSet('neubie_pk_' + day + '_' + id, JSON.stringify(st));

        async function freshTasks() {   // 밤에는 daily_tasks 동기화가 60분 간격이라, 결정 직전에 한 번 새로 받는다 (후보 PC 만)
            try {
                const r = await fetchWithTimeout(TASKS_API, {}, 8000);
                const d = r.ok ? await r.json() : null;
                if (Array.isArray(d)) return d.map(normalizeTaskRow);
            } catch (e) { /* 받아 둔 것 사용 */ }
            return Array.isArray(window.currentAllTasks) ? window.currentAllTasks : [];
        }
        function blockedSet(tasks, sl) {   // 그 시각 다중(메인) · 서브 담당자
            const out = new Set(), key = pad(sl.hh) + ':00';
            tasks.forEach(t => {
                if (!t || t.type !== 'monitoring' || t.rawTime !== key) return;
                String(t.user || '').split('/').forEach(n => { n = n.trim(); if (n) out.add(n); });
                if (sl.subBlocks) String(t.subUser || '').split('/').forEach(n => { n = n.trim(); if (n) out.add(n); });
            });
            return out;
        }

        function stack() {
            let box = document.getElementById('neubie-pr-stack');
            if (!box) {
                box = document.createElement('div'); box.id = 'neubie-pr-stack';
                box.style.cssText = 'position:fixed;left:50%;bottom:28px;transform:translateX(-50%);display:flex;flex-direction:column;gap:8px;align-items:center;z-index:99999999;pointer-events:none;';
                document.body.appendChild(box);
            }
            return box;
        }
        function toast(unit) {
            const PEACH = '#ffb38a', RGB = '255,179,138';
            const el = document.createElement('div');
            el.textContent = `${unit} 기체 주차 확인 바랍니다.`;
            el.style.cssText = `background:#1e293b;color:#fff;border:2px solid ${PEACH};padding:12px 22px;border-radius:12px;font-size:15px;font-weight:700;box-shadow:0 6px 20px rgba(0,0,0,.45);opacity:0;transform:translateY(8px);transition:opacity .3s ease,transform .3s ease;max-width:90vw;text-align:center;`;
            stack().appendChild(el);
            try {
                el.animate([
                    { borderColor: PEACH, boxShadow: `0 6px 20px rgba(0,0,0,.45), 0 0 10px 2px rgba(${RGB},.7)` },
                    { borderColor: `rgba(${RGB},.15)`, boxShadow: `0 6px 20px rgba(0,0,0,.45), 0 0 0 0 rgba(${RGB},0)` },
                    { borderColor: PEACH, boxShadow: `0 6px 20px rgba(0,0,0,.45), 0 0 10px 2px rgba(${RGB},.7)` }
                ], { duration: 1500, iterations: Infinity, easing: 'ease-in-out' });
            } catch (e) { /* 미지원이면 고정 테두리 */ }
            requestAnimationFrame(() => { el.style.opacity = '1'; el.style.transform = 'none'; });
            setTimeout(() => { el.style.opacity = '0'; setTimeout(() => { el.remove(); const b = document.getElementById('neubie-pr-stack'); if (b && !b.children.length) b.remove(); }, 350); }, SHOW_MS - 350);
        }
        function showAll(units) {   // 2대씩 묶어 10초 간격
            for (let i = 0; i < units.length; i += PER_BATCH) {
                const batch = units.slice(i, i + PER_BATCH);
                setTimeout(() => batch.forEach(toast), (i / PER_BATCH) * SHOW_MS);
            }
        }

        async function tick() {
            if (busy || document.hidden || ADMIN_CONFIG.parkingToast === false) return;
            busy = true;
            try {
                const me = String(lsGet('neubie_user_name') || '').trim();
                if (!me) return;
                const k = getKSTDate(), sec = k.getHours() * 3600 + k.getMinutes() * 60 + k.getSeconds(), day = dayKey(k);
                for (const sl of SLOTS) {
                    if (!sl.ranks.includes(me)) continue;   // 후보가 아니면 아무것도 안 함 (요청도 없음)
                    const e = sec - sl.hh * 3600;
                    if (e < DECIDE_S || e > B_TO) continue;
                    const st = load(day, sl.id);
                    if (st.done) continue;
                    if (!st.role) {   // 누가 받을지 결정 (모든 후보 PC 가 같은 데이터로 같은 결과를 냄)
                        const blocked = blockedSet(await freshTasks(), sl);
                        const cur = load(day, sl.id); if (cur.role || cur.done) continue;   // 다른 탭이 먼저 결정했으면 그쪽 결과 사용
                        const first = sl.ranks.find(n => !blocked.has(n));
                        st.role = first ? (first === me ? 'main' : 'none') : (sl.ranks[0] === me ? 'fallback' : 'none');
                        if (st.role === 'none') st.done = 1;
                        save(day, sl.id, st);
                        if (st.done) continue;
                    }
                    const inA = e >= A_FROM && e <= A_TO, inB = e >= B_FROM && e <= B_TO;
                    if (!((st.role === 'main' && inA) || inB)) continue;
                    const now = Date.now();
                    if (now - (parseInt(lsGet('neubie_pk_gap'), 10) || 0) < GAP_MS) continue;   // 같은 PC 의 다른 탭이 방금 읽었으면 건너뜀 (탭끼리 localStorage 공유)
                    lsSet('neubie_pk_gap', String(now));
                    let pk = null;
                    try { const r = await fetchWithTimeout(API + '&t=' + now, { cache: 'no-store' }, 8000); if (r.ok) { const j = await r.json(); pk = j && j.data; } } catch (er) { /* 다음 틱에 다시 */ }
                    if (!pk || pk.date !== day || !pk.slots || !pk.slots[sl.id] || !pk.res || !pk.res[sl.id]) continue;   // 아직 admin 점검 전/중
                    if (load(day, sl.id).done) continue;   // 읽는 사이 다른 탭이 이미 띄웠으면 중단
                    const units = Object.keys(pk.res[sl.id]).filter(u => pk.res[sl.id][u] && pk.res[sl.id][u].s === 'miss');
                    st.done = 1; save(day, sl.id, st);   // 먼저 저장 → 화면 오류가 나도 반복되지 않음
                    if (units.length) showAll(units);
                }
            } catch (e) { /* 알림 실패는 조용히 무시 */ } finally { busy = false; }
        }
        setInterval(tick, 10000);
    })();

    let lastNotifiedMin = -1; 

	setInterval(() => {
	    const now = new Date();
	    const currentFullMin = now.getHours() * 60 + now.getMinutes();
	
	    if (lastNotifiedMin === currentFullMin) return;
	
	    lastNotifiedMin = currentFullMin; 
	    syncTasksFromServer(); 
	    
	}, 1000);

    /* ============================================================
        SECTION 13-3. 기체 정보 복사 (슬랙 보고용)
       ------------------------------------------------------------
        · 일반 접속 페이지(…/remote/robot/번호)의 기체명(헤더의 큰 글씨)을 읽어 다음 형태로 클립보드에 복사한다.
              부산 EDC 호반써밋 1호기
              (빈 줄)
              123
              (빈 줄)
              cc. @이규은(0700-1600)(U)
          · 맨 위 = 지금 보고 있는 기체명, 123 = 붙여넣은 뒤 직접 고칠 자리, cc. = 현시각 모니터링 요원 이름표(N시 담당 = (N-1):50 ~ N:50).
          · 이름표는 근무자 명단(NB_PERSONNEL)의 '이름 + 근무시간'으로 만든다. 명단에 없으면 '@이름'만 붙인다.
        · 기본 복사 실행: 콘솔 nbCopy.copy() (터치패드 우측 클릭은 아래의 커스텀 문구 전용).
        · 커스텀 문구(□ △ ○ × 네 칸): 터치패드 우측을 누른 채(홀드) □(네모) △(세모) ○(동그라미) ×(엑스) 버튼 중 하나를 누르면 그 칸의 문구를 복사하고 '□ 복사됨' 같은 토스트가 뜬다.
          복사된 뒤에는 두 버튼을 어떻게 떼든 상관없다. 우클릭만 하면 아무 일도 없고, 버튼을 먼저 누른 뒤 우클릭해도 복사되지 않는다(우클릭이 먼저). 글씨를 써서 인식하는 방식은 없어졌다.
          · 위의 기본 복사(기체명+123+cc.)는 이제 터치패드에서는 동작하지 않고 콘솔 nbCopy.copy() 로만 실행된다.
          · 문구는 설정창(Alt+Q → 테마 버튼 오른쪽 🎮 → 터치패드 탭)에서 입력한다: 굵게(B / Ctrl+B)·줄바꿈 지원. 저장: localStorage neubie_tp_cfg (이 사이트 주소별로 따로 저장됨).
          · 문구 안의 @이름 / @이름(0900-1800)(U): 근무자 명단에 있으면 슬랙 멘션 링크로 복사 → 슬랙에서 엔터 없이 바로 태그. 명단에 없는 이름은 글자 그대로.
          · 문구 안의 {기체} = 지금 보고 있는 기체명 · {다중} = 현시각 다중 모니터링 담당 이름표(N시 담당 = (N-1):50 ~ N:50, 예전 {담당}과 같음) · {띠띠} = 현시각 부산국립과학관 담당 이름표(정각 기준: H:00 ~ 다음 H:00).
          · 맨 끝에 cc. 담당 태그를 자동으로 붙이는 체크박스는 없다 — 필요하면 문구 끝에 'cc. {다중}' 처럼 직접 적는다.
        · 터치패드 좌측 1/3 클릭 → 현시각 담당자 현황 토스트(5초, 이름만·태그 아님, 현재 담당은 노란색). 맨 위에 현재 시각(초까지, 1초마다 갱신), 그 아래:
              다중    전임자  현재  후임자        ← 일일 업무표와 같은 앞뒤(06시/07시 경계는 인계 스냅샷). 현재가 굵은 노란색
                      (서브)  (서브) (서브)       ← 각 칸의 서브 모니터링 (알 수 없는 칸은 '(?)')
              과학관  전임자  현재  후임자        ← 오늘 국립과학관 업무를 시간순으로 놓고, 지금 시간에 걸친 업무의 바로 앞·뒤 업무 담당
              강남구  현재                        ← 강남구 영동대로 임무가 이 시간에 있을 때만
          다중·서브는 (N-1):50 ~ N:50 규칙, 과학관·강남구는 정각 한 시간(H:00 ~ 다음 H:00) 규칙. 담당이 없으면 '없음', 목록을 못 받았으면 '확인 안 됨', 앞뒤가 없으면 '-'.
        · 완료/실패는 화면 상단 중앙에 2초간 토스트로 알린다. 토스트가 겹치면 위에서 아래로 차례로 쌓이고(최대 5개), 같은 문구는 새로 쌓지 않고 시간만 연장한다.
        · 비상 스위치: FEATURE_SWITCH.copyInfo = false
        · 기체명만 굵게 + 이름표는 슬랙 멘션 링크: text/html(<b>기체명</b>, <a href="https://slack.com/team/슬랙ID">@이름…</a>)과 text/plain을 함께 복사한다.
          슬랙에 붙여넣으면 기체명은 굵게, 이름표는 엔터 없이 바로 태그가 된다. 서식을 모르는 곳엔 일반 글자(@이름(시간)(U))로 붙는다.
        · 콘솔: nbCopy.copy() / nbCopy.text()·nbCopy.html()(복사 없이 결과만 확인) / nbCopy.tagMode('name'|'id') / nbCopy.customText(n)·customHtml(n)·copyCustom(n)·phrase(n)·setPhrase(n, [[글자, 굵게0/1], …])
       ============================================================ */
    // 터치패드 설정(커스텀 문구 'ph' (옛 필기 학습 샘플 'smp' 는 더 이상 쓰지 않음))은 한 키에 함께 저장한다. 읽기/쓰기는 항상 '읽고 → 일부만 바꾸고 → 쓰기'로 서로 덮어쓰지 않게 한다.
    const NB_TP_KEY = 'neubie_tp_cfg';
    const NB_TP_LABELS = ['', '□', '△', '○', '×'], NB_TP_N = 4;   // 터치패드 복사 슬롯 4개: 슬롯 1~4 = □(네모) · △(세모) · ○(동그라미) · ×(엑스) — 터치패드 우측을 누른 채 해당 버튼을 누르면 복사. 저장 키는 슬롯 번호(1~4)
    function nbTpRead() {
        try {
            const c = JSON.parse(localStorage.getItem(NB_TP_KEY) || 'null');
            if (!c || typeof c !== 'object') return {};
            if (c.v === 1) {   // 옛 저장(숫자 1~5): 1번('1')만 그대로 이어받고, 2~5번 문구·학습 필기와 '현시각 다중' 체크는 legacy 로 옮겨 둔다(지우지는 않음)
                const lg = {};
                ['ph', 'smp'].forEach(k => { if (c[k]) { const keep = {}, old = {}; Object.keys(c[k]).forEach(x => { (x === '1' ? keep : old)[x] = c[k][x]; }); c[k] = keep; if (Object.keys(old).length) lg[k] = old; } });
                if (c.cc) { lg.cc = c.cc; delete c.cc; }
                if (Object.keys(lg).length) c.legacy = Object.assign(c.legacy || {}, lg);
                c.v = 2;
            }
            if (c.v === 2) {   // v2 → v3: 글자 2번이 'O'(원)에서 '^'(산 모양)로 바뀜 — 문구는 그대로 이어받고, 원 모양으로 학습시킨 '내 필기'만 legacy 로 옮겨 둔다(지우지는 않음)
                if (c.smp && c.smp['2']) { c.legacy = Object.assign(c.legacy || {}, { smpO: c.smp['2'] }); delete c.smp['2']; }
                c.v = 3;
            }
            return c;
        } catch (e) { return {}; }
    }
    function nbTpWrite(fn) { try { const c = nbTpRead(); fn(c); c.v = 3; localStorage.setItem(NB_TP_KEY, JSON.stringify(c)); return true; } catch (e) { return false; } }
    const NB_PERSONNEL = [
        ['김지훈', '(0700-1600)(U)', 'U07LD5HA6KC'], ['오정훈', '(0700-1600)(U)', 'U081BN7R3FX'], ['호덕진', '(0700-1600)(U)', 'U0AQ3C9SC2J'],
        ['이기완', '(0700-1600)(U)', 'U0ARS0PD2AW'], ['김경환', '(0800-1700)(U)', 'U0837ER4DH7'], ['박효선', '(0800-1700)(U)', 'U07PFT5K2GN'],
        ['안혜림', '(0900-1800)(U)', 'U07SD6LAGFJ'], ['최윤혁', '(0900-1800)(U)', 'U09LVJW0LTD'], ['신현철', '(0900-1800)(U)', 'U09N857TDQU'],
        ['이민수', '(0900-1800)(U)', 'U0B7A5G2Z0W'], ['김한석', '(0900-1800)(U)', 'U0BTYEVB2GN'], ['김미소', '(0900-1800)(U)', 'U0C0CB5JZ7S'],
        ['이규은', '(0700-1600)(U)', 'U0C0CB4SZCG'], ['조천호', '(0700-1600)(U)', 'U0BUW1ZM5JS'], ['이수성', '(0900-1800)(U)', 'U0BVDCNHGCA'],
        ['김지영', '(0900-1800)(U)', 'U0C0TPXJPL0'], ['임미선', '(0900-1800)(U)', 'U0C14DUBVT9'], ['이현경', '(0900-1800)(U)', 'U0C320QEG03'],
        ['석승찬', '(1000-1900)(U)', 'U0ARNJ37WBF'], ['한승완', '(1000-1900)(U)', 'U0AS4T1N4MP'], ['김동진', '(1100-2000)(U)', 'U0A75MK1TND'],
        ['송주현', '(1100-2000)(U)', 'U0833HRE3QD'], ['송태영', '(1100-2000)(U)', 'U0AJ44Z38F4'], ['신은정', '(1100-2000)(U)', 'U0A4XRZG3BQ'],
        ['장재원', '(1100-2000)(U)', 'U0876898WG6'], ['박효빈', '(1400-2300)(U)', 'U0A32RYP77F'], ['권재윤', '(1400-2300)(U)', 'U0ARAGTJD9D'],
        ['김가은', '(1500-2400)(U)', 'U0A152QPH16'], ['서형민', '(1500-2400)(U)', 'U0A0ANUTX5G'], ['김도형', '(1500-2400)(U)', 'U0B9Q6RQRFG'],
        ['최성환', '(1500-2400)(U)', 'U07FBS6APHA'], ['이규순', '(1800-0300)(U)', 'U081BN70T0D'], ['강철환', '(1800-0300)(U)', 'U0854PMM3B3'],
        ['박수연', '(1800-0300)(U)', 'U07E7AMFUQ2'], ['신지섭', '(1800-0300)(U)', 'U07KCEM6DU7'], ['박은선', '(1900-0400)(U)', 'U07L9T58G3E'],
        ['박계원', '(1900-0400)(U)', 'U07RUM3AMCP'], ['최선호', '(2000-0500)(U)', 'U07EL0TSG0H'], ['최정기', '(2000-0500)(U)', 'U07EW4HTGCQ'],
        ['이지윤', '(2200-0700)(U)', 'U07E77CTBU3'], ['이준', '(2200-0700)(U)', 'U0ARPU34Z9C'], ['백진홍', '(2200-0700)(U)', 'U0BVBEXR9F0'],
        ['김소연', '(2200-0700)(U)', 'U08552CSB3K'], ['임다연', '(2200-0700)(U)', 'U07MBG99B1S'], ['임아연', '(2200-0700)(U)', 'U07MMMNQZ1P'],
        ['안대관', '(2330-0830)(U)', 'U07E4DMLYR3'],
    ];
    const nbCopyInfo = (() => {
        const BODY = '123';                                   // 붙여넣은 뒤 직접 바꿀 자리
        const KEY = 'neubie_copy_cfg';
        let tagMode = 'name';                                 // 'name' → @이름(시간)(U) · 'id' → <@슬랙ID> (슬랙에서 태그로 바뀌는지 시험용)
        try { const c = JSON.parse(localStorage.getItem(KEY) || 'null'); if (c && (c.tagMode === 'name' || c.tagMode === 'id')) tagMode = c.tagMode; } catch (e) {}
        const PMAP = new Map(NB_PERSONNEL.map(x => [x[0], x]));
        let lastAt = 0;
        function robotName() {
            for (const sel of ['header span.font-size-24.font-bold', 'span.font-size-24.font-bold', 'header span.font-size-24', 'header span.font-bold']) {   // 일반 접속 / 개입카드 페이지 공통 헤더의 기체명 (뒤쪽은 클래스가 조금 달라졌을 때의 예비)
                const el = document.querySelector(sel);
                const t = el && String(el.textContent || '').replace(/\s+/g, ' ').trim();
                if (t) return t;
            }
            return '';
        }
        // 현시각 모니터링 요원: N시 담당 = (N-1):50 ~ N:50. 예) 14시 담당은 13:50~14:50 → 13:55에도 14시 담당이 이미 근무 중.
        // 즉 분이 50 이상이면 '다음 시'의 슬롯, 아니면 '현재 시'의 슬롯. 한 칸에 '이름/이름'처럼 여럿이면 모두.
        // 반환: 이름 배열 / 확인 불가면 null.
        function currentNames() {
            const sch = state.monitorSchedule && state.monitorSchedule.schedule;
            if (!sch) return null;
            const k = getKSTDate(), hh = k.getHours(), slot = k.getMinutes() >= 50 ? (hh + 1) % 24 : hh;
            let v;
            if (slot === 7 && hh === 6) {
                // 06:50~06:59의 '07시 담당'은 내일 로테이션의 첫 순번이라 schedule['07:00'](오늘 07시)이 아니다 → GAS가 만든 인계 스냅샷으로 찾는다.
                // (06시 담당자를 전임자로 가진 next_0700_handover 의 selfUser). 못 찾으면 틀린 사람을 태그하지 않도록 '확인 불가'로 둔다.
                const prev = sch['06:00'], snap = (window.currentAllTasks || []).find(t => t && t.type === 'next_0700_handover' && t.prevUser === prev);
                if (!snap || !snap.selfUser) return null;
                v = snap.selfUser;
            } else v = sch[String(slot).padStart(2, '0') + ':00'];
            return String(v || '').split('/').map(x => x.trim()).filter(Boolean);
        }
        // 현시각 서브 모니터링: 다중과 같은 슬롯 규칙((N-1):50 ~ N:50)으로 monitoring 행의 subUser 칸을 읽는다. 06:50대 '07시 담당' 서브는 인계 스냅샷에 없어서 확인 불가(null).
        function subNames() {
            const sch = state.monitorSchedule && state.monitorSchedule.subSchedule;
            if (!sch) return null;
            const k = getKSTDate(), hh = k.getHours(), slot = k.getMinutes() >= 50 ? (hh + 1) % 24 : hh;
            if (slot === 7 && hh === 6) return null;
            return String(sch[String(slot).padStart(2, '0') + ':00'] || '').split('/').map(x => x.trim()).filter(Boolean);
        }
        function tag(name) {
            const p = PMAP.get(name);
            if (!p) return '@' + name;
            return tagMode === 'id' ? '<@' + p[2] + '>' : '@' + p[0] + p[1];
        }
        function build() {
            const robot = robotName(), names = currentNames();
            const cc = names && names.length ? 'cc. ' + names.map(tag).join(' ') + ' ' : '';
            const esc = x => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
            // 서식(html)쪽 이름표는 슬랙 멘션 링크(https://slack.com/team/슬랙ID)로 만든다 → 슬랙에 붙여넣으면 자동완성 목록·엔터 없이 바로 태그가 된다.
            // (명단에 슬랙ID가 없는 이름은 링크 없이 @이름 글자만)
            const mention = n => { const p = PMAP.get(n); return p ? '<a href="https://slack.com/team/' + esc(p[2]) + '" data-link-type="mention" data-slack-id="' + esc(p[2]) + '">@' + esc(p[0] + p[1]) + '</a>' : esc('@' + n); };
            const ccHtml = names && names.length ? 'cc. ' + names.map(mention).join(' ') + ' ' : '';
            // 일반 텍스트(text/plain) + 서식 텍스트(text/html: 기체명만 굵게). 붙여넣는 곳이 서식을 지원하면(슬랙 등) 기체명만 굵게 들어간다.
            return { robot, names, text: robot ? robot + '\n\n' + BODY + (cc ? '\n\n' + cc : '') : '',
                html: robot ? '<p><b>' + esc(robot) + '</b></p><p><br></p><p>' + esc(BODY) + '</p>' + (ccHtml ? '<p><br></p><p>' + ccHtml + '</p>' : '') : '' };
        }
        // 토스트: 화면 위 가운데에 세로로 쌓인다(새 토스트가 아래에 붙음, 최대 5개). 같은 문구가 이미 떠 있으면 새로 쌓지 않고 시간만 연장한다.
        // kind: 생략=초록(성공) · true=빨강(실패) · 'info'=파랑(확인용) · 'roster'=어두운 색(현황 표). ms: 떠 있는 시간(기본 2000)
        function stackEl() {
            let st = document.getElementById('nb-copy-toast-stack');
            if (!st || !st.isConnected) {
                st = document.createElement('div'); st.id = 'nb-copy-toast-stack';
                st.style.cssText = 'position:fixed;top:14px;left:50%;transform:translateX(-50%);z-index:2147483647;display:flex;flex-direction:column;align-items:center;gap:6px;pointer-events:none;';
                (document.body || document.documentElement).appendChild(st);
            }
            return st;
        }
        function dismiss(el, ms) {
            clearTimeout(el.__t);
            el.__t = setTimeout(() => { el.style.opacity = '0'; setTimeout(() => { if (el.style.opacity === '0') el.remove(); }, 250); }, ms);
        }
        function mkToast(kind, key) {
            const el = document.createElement('div'); el.className = 'nb-copy-toast'; el.dataset.key = key || '';
            el.style.cssText = 'padding:7px 16px;border-radius:999px;font:600 13px/1.2 system-ui,-apple-system,"Malgun Gothic",sans-serif;color:#fff;box-shadow:0 4px 14px rgba(0,0,0,.35);pointer-events:none;transition:opacity .25s;white-space:nowrap;opacity:1;';
            el.style.background = kind === 'roster' ? '#1f2937' : kind === 'info' ? '#2563eb' : kind ? '#b91c1c' : '#16a34a';
            const st = stackEl(); st.appendChild(el);
            while (st.children.length > 5) st.firstElementChild.remove();
            return el;
        }
        function toast(msg, bad, ms) {
            try {
                const dur = ms || 2000, st = stackEl(), key = 't:' + msg + '|' + bad;
                let el = [...st.children].find(x => x.dataset.key === key && x.style.opacity !== '0');
                if (!el) { el = mkToast(bad, key); el.textContent = msg; }
                el.style.opacity = '1'; dismiss(el, dur);
            } catch (e) {}
        }
        // 터치패드 좌클릭: 지금 누가 담당인지 이름만 보여 주는 현황 토스트(5초). 슬랙용 텍스트가 아니라 태그 없이 이름만. 현재 시각은 초까지(떠 있는 동안 1초마다 갱신). 현재 담당은 노란색.
        //   다중   전임자 현재 후임자          ← 가운데(현재)가 굵은 노란색
        //          (서브) (서브) (서브)        ← 각 칸의 서브 모니터링
        //   과학관 전임자 현재 후임자
        //   강남구 현재                        ← 강남구 영동대로 임무가 이 시간에 있을 때만
        // 반환(테스트·콘솔용): { time:'HH:MM:SS', rows:[{ label, cells:[전,현,후], sub:[..]|undefined }…] }
        function roster() {
            try {
                const clock = () => { const k = getKSTDate(), z = n => String(n).padStart(2, '0'); return z(k.getHours()) + ':' + z(k.getMinutes()) + ':' + z(k.getSeconds()); };
                const cell = (a, empty) => a === null ? '-' : a.length ? a.join('/') : (empty || '-');
                const subCell = a => a === null ? '(?)' : '(' + (a.length ? a.join('/') : '없음') + ')';
                const rows = [];
                const mc = mainChain();
                if (mc) rows.push({ label: '다중', cells: [cell(mc.prev), mc.cur === null ? '확인 안 됨' : cell(mc.cur, '없음'), cell(mc.next)], sub: [subCell(mc.subPrev), subCell(mc.subCur), subCell(mc.subNext)] });
                else rows.push({ label: '다중', cells: ['-', '확인 안 됨', '-'] });
                const tc = missionChain(c => c.includes('국립과학관'));
                rows.push({ label: '과학관', cells: tc ? [cell(tc.prev), cell(tc.cur, '없음'), cell(tc.next)] : ['-', '확인 안 됨', '-'] });
                const gn = gangnamNames(); if (gn && gn.length) rows.push({ label: '강남구', cells: [gn.join('/')], one: true });
                const st = stackEl(); let el = [...st.children].find(x => x.dataset.key === 'roster' && x.style.opacity !== '0');
                if (!el) { el = mkToast('roster', 'roster'); el.style.borderRadius = '12px'; el.style.padding = '9px 18px 11px'; }
                clearInterval(el.__tick); el.textContent = '';
                const h = document.createElement('div'); h.style.cssText = 'font-size:15px;font-weight:700;margin-bottom:5px;text-align:center;font-variant-numeric:tabular-nums;'; el.appendChild(h);
                const setH = () => { h.textContent = '🕐 ' + clock(); }; setH();
                el.__tick = setInterval(() => { if (!el.isConnected) clearInterval(el.__tick); else setH(); }, 1000);
                const g = document.createElement('div'); g.style.cssText = 'display:grid;grid-template-columns:46px auto auto auto;column-gap:14px;row-gap:2px;align-items:baseline;'; el.appendChild(g);
                const put = (txt, css, span) => { const d = document.createElement('div'); d.textContent = txt; d.style.cssText = css + (span ? 'grid-column:span ' + span + ';' : ''); g.appendChild(d); };
                rows.forEach(r => {
                    put(r.label, 'color:#9ca3af;font-weight:600;');
                    if (r.one) put(r.cells[0], 'font-weight:800;color:#fcd34d;', 3);
                    else r.cells.forEach((c, i) => put(c, i === 1 ? 'font-weight:800;color:' + (c === '없음' || c === '확인 안 됨' ? '#9ca3af' : '#fcd34d') + ';' : 'font-weight:600;color:#9ca3af;'));   // 현재 담당 = 부드러운 노랑(#fcd34d)
                    if (r.sub) { put('', ''); r.sub.forEach((c, i) => put(c, 'font-size:11.5px;font-weight:600;color:' + (i === 1 ? '#e8d48a' : '#6b7280') + ';')); }
                });
                el.style.opacity = '1'; dismiss(el, 5000);
                return { time: clock(), rows };
            } catch (e) { return null; }
        }
        async function write(text, html) {   // 반환: 'rich'(굵은 글씨 포함) | 'plain'(서식 없이) | ''(실패)
            try {
                if (html && navigator.clipboard.write && typeof ClipboardItem !== 'undefined') {
                    await navigator.clipboard.write([new ClipboardItem({ 'text/html': new Blob([html], { type: 'text/html' }), 'text/plain': new Blob([text], { type: 'text/plain' }) })]);
                    return 'rich';
                }
            } catch (e) { /* 서식 복사가 막히면 일반 텍스트로 */ }
            try { await navigator.clipboard.writeText(text); return 'plain'; } catch (e) { /* 아래 폴백 */ }
            try {   // 폴백: 임시 입력칸 + execCommand (사용자 동작 직후가 아니면 막힐 수 있음)
                const ta = document.createElement('textarea'); ta.value = text; ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;';
                document.body.appendChild(ta); ta.select(); const ok = document.execCommand('copy'); ta.remove(); return ok ? 'plain' : '';
            } catch (e) { return ''; }
        }
        async function copy() {
            const now = Date.now(); if (now - lastAt < 400) return false; lastAt = now;   // 연속 입력 방지
            const b = build();
            if (!b.robot) { toast('⚠️ 기체명을 찾지 못했어요 (일반 접속 페이지에서 사용)', true); return false; }
            const ok = await write(b.text, b.html);
            if (!ok) { toast('⚠️ 복사 실패 — 화면을 한 번 클릭하고 다시 눌러 주세요', true); return false; }
            toast('✅ 복사 완료!' + (b.names === null ? ' (근무자 확인 안 됨 — 이름표 없이 복사)' : !b.names.length ? ' (현시각 근무자 없음)' : '') + (ok === 'plain' ? ' (서식 없이)' : ''));
            return true;
        }
        // ── 커스텀 문구(□ △ ○ ×) ──────────────────────────────────────────────
        // 문구는 [[글자, 굵게0/1], …] 조각 목록으로 저장한다(줄바꿈은 글자 안의 \n). 복사할 때마다 저장소에서 새로 읽는다.
        //  · @이름 또는 @이름(0900-1800)(U): 근무자 명단에 있으면 슬랙 멘션 링크로(엔터 없이 바로 태그), 없으면 글자 그대로.
        //  · {기체}: 지금 보고 있는 기체명 · {다중}(={담당}): 현시각 다중 모니터링 이름표(들) · {띠띠}: 현시각 과학관 이름표(들) — 글자 사이에 넣어 쓰는 선택 기능.
        const NAMES_DESC = NB_PERSONNEL.map(x => x[0]).sort((a, b) => b.length - a.length);
        function normRuns(r) {
            if (!Array.isArray(r)) return [];
            const out = []; let total = 0;
            for (const x of r) {
                if (!Array.isArray(x)) continue;
                let t = String(x[0] == null ? '' : x[0]).replace(/\r/g, '').replace(/\u00a0/g, ' ');
                if (!t) continue;
                if (total + t.length > 2000) t = t.slice(0, 2000 - total);   // 한 문구 2000자 상한
                total += t.length; const b = x[1] ? 1 : 0;
                if (out.length && out[out.length - 1][1] === b) out[out.length - 1][0] += t; else out.push([t, b]);
                if (total >= 2000) break;
            }
            while (out.length) { const l = out[out.length - 1], t = l[0].replace(/\s+$/, ''); if (t) { l[0] = t; break; } out.pop(); }   // 끝의 공백·빈 줄은 버림
            return out;
        }
        function phrase(n) { const c = nbTpRead(); return normRuns(c.ph && c.ph[String(n)]); }
        function setPhrase(n, runs) { const r = normRuns(runs); return nbTpWrite(c => { c.ph = c.ph || {}; if (r.length) c.ph[String(n)] = r; else delete c.ph[String(n)]; }); }
        // 현시각 과학관(띠띠) 담당: 오늘 업무 중 '국립과학관' 임무 담당자. 다중(:50 기준)과 달리 정각 기준 — H시 담당 = H:00 ~ 다음 H:00 (임무 시간이 그 한 시간과 겹치는 사람, 여럿이면 모두).
        // 반환: 이름 배열 / 업무 목록을 아직 못 받았으면 null.  (오늘 국립과학관 업무가 없으면 빈 배열)
        function ttiddiNames() { return missionNames(c => c.includes('국립과학관')); }
        function gangnamNames() { return missionNames(c => /강남구청|강남구\s*영동대로/.test(c)); }
        const usersOf = u => String(u || '').split(/[\/\n]/).map(n => n.trim()).filter(Boolean);
        // 업무 목록(window.currentAllTasks)에서 match(content)에 맞는 업무를 모아 07시 기준 시간순으로 돌려준다. 각 항목: { users:[이름…], sMin(시작 분), dur(길이 분) }. 목록을 못 받았으면 null.
        // 시각은 content 의 HH:MM 들(처음=시작, 마지막=끝, 하나뿐이면 60분) → 없으면 rawTime/time → 없으면 '9시' 같은 표기.
        function missionItems(match) {
            const all = window.currentAllTasks; if (!Array.isArray(all)) return null;
            const out = [];
            for (const t of all) {
                if (!t || !t.user || !match(String(t.content || ''))) continue;
                const c = String(t.content), r = String(t.rawTime || t.time || '');
                let times = c.match(/\d{2}:\d{2}/g) || r.match(/\d{2}:\d{2}/g);
                if (!times) { const h = /(\d{1,2})\s*시/.exec(c); if (h) times = [String(h[1]).padStart(2, '0') + ':00']; }
                if (!times) continue;
                const [sh, sm] = times[0].split(':').map(Number), sMin = sh * 60 + sm;
                let dur = 60;   // 종료 시각이 없으면 1시간
                if (times.length > 1) { const [eh, em] = times[times.length - 1].split(':').map(Number); dur = ((eh * 60 + em - sMin + 1440) % 1440) || 60; }
                out.push({ users: usersOf(t.user), sMin, dur });
            }
            const rel = m => (((m - 420) % 1440) + 1440) % 1440;   // 07:00 = 0 (일일 업무표와 같은 하루 기준)
            return out.map((x, i) => [x, i]).sort((a, b) => rel(a[0].sMin) - rel(b[0].sMin) || a[1] - b[1]).map(x => x[0]);
        }
        const isNowItem = (it, hStart) => (it.sMin - hStart + 1440) % 1440 < 60 || (hStart - it.sMin + 1440) % 1440 < it.dur;   // 그 업무가 이번 정각 한 시간(H:00~다음 H:00)에 걸치는가
        function missionNames(match) {
            const items = missionItems(match); if (!items) return null;
            const hStart = getKSTDate().getHours() * 60, out = [];
            items.filter(it => isNowItem(it, hStart)).forEach(it => it.users.forEach(n => { if (!out.includes(n)) out.push(n); }));
            return out;
        }
        // 일일 업무표처럼 [전임자, 현재, 후임자] — 과학관: 오늘 같은 그룹 업무를 시간순으로 놓고, 지금 시간에 걸친 업무들의 바로 앞·뒤 업무 담당. (지금 임무가 없으면 현재 칸은 비고, 지난 마지막/다음 첫 업무가 앞/뒤)
        function missionChain(match) {
            const items = missionItems(match); if (!items) return null;
            const hStart = getKSTDate().getHours() * 60, rel = m => (((m - 420) % 1440) + 1440) % 1440, hRel = rel(hStart);
            const idx = items.map((it, i) => isNowItem(it, hStart) ? i : -1).filter(i => i >= 0);
            let prev, next;
            if (idx.length) { prev = items[idx[0] - 1]; next = items[idx[idx.length - 1] + 1]; }
            else { prev = items.filter(it => rel(it.sMin) < hRel).pop(); next = items.find(it => rel(it.sMin) >= hRel + 60); }
            const cur = []; idx.forEach(i => items[i].users.forEach(n => { if (!cur.includes(n)) cur.push(n); }));
            return { prev: prev ? prev.users : null, cur, next: next ? next.users : null };
        }
        // 다중 [전임자, 현재, 후임자] + 각 칸의 서브. 앞뒤는 일일 업무표와 같은 getHandoverNeighbors(06시/07시 경계는 인계 스냅샷)를 쓴다. 서브는 07시 경계를 넘는 칸은 알 수 없어 null(= '?').
        function mainChain() {
            const sch = state.monitorSchedule && state.monitorSchedule.schedule; if (!sch) return null;
            const sub = (state.monitorSchedule && state.monitorSchedule.subSchedule) || {};
            const k = getKSTDate(), hh = k.getHours(), slot = k.getMinutes() >= 50 ? (hh + 1) % 24 : hh, key = h => String((h + 24) % 24).padStart(2, '0') + ':00';
            let prev = null, next = null;
            if (slot === 7 && hh === 6) {   // 06:50~06:59 의 '07시 담당' = 내일 로테이션 첫 순번 → 인계 스냅샷
                const snap = (window.currentAllTasks || []).find(t => t && t.type === 'next_0700_handover' && t.prevUser === sch['06:00']);
                if (snap) { prev = usersOf(snap.prevUser); next = usersOf(snap.nextUser); }
            } else {
                const r = getHandoverNeighbors({ content: '다중 모니터링', rawTime: key(slot), user: sch[key(slot)] || '' }, window.currentAllTasks);
                if (r) { prev = r.prev ? usersOf(r.prev) : null; next = r.next ? usersOf(r.next) : null; }
            }
            const sb = h => usersOf(sub[key(h)]);
            return { prev, cur: currentNames(), next,
                subPrev: slot === 7 ? null : sb(slot - 1), subCur: slot === 7 && hh === 6 ? null : sb(slot), subNext: slot === 6 ? null : sb(slot + 1) };
        }
        function parseItems(runs) {
            const out = [], isHan = ch => /[가-힣]/.test(ch || '');
            for (const [t, b] of runs) {
                let buf = '';
                const flush = () => { if (buf) { out.push({ k: 't', s: buf, b }); buf = ''; } };
                for (let i = 0; i < t.length;) {
                    const ch = t[i];
                    if (ch === '{') {   // {기체} 기체명 · {다중} 현시각 다중 모니터링 담당(= 예전 {담당}, 그대로 동작) · {띠띠} 현시각 부산국립과학관 담당
                        const tk = ['{기체}', '{다중}', '{띠띠}', '{담당}'].find(x => t.startsWith(x, i));
                        if (tk) { flush(); out.push({ k: tk === '{기체}' ? 'robot' : tk === '{띠띠}' ? 'tt' : 'who', b }); i += tk.length; continue; }
                    }
                    if (ch === '@') {
                        const nm = NAMES_DESC.find(x => t.startsWith(x, i + 1));
                        if (nm) {
                            let j = i + 1 + nm.length; const m = /^\(\d{4}-\d{4}\)\(U\)/.exec(t.slice(j));
                            if (m) j += m[0].length;
                            // '@이준호'처럼 명단 이름 뒤에 한글이 더 붙으면(명단에 없는 다른 사람) 엉뚱한 사람을 태그하지 않도록 글자 그대로 둔다. ('님'은 허용)
                            if (m || !isHan(t[j]) || t[j] === '님') { flush(); out.push({ k: 'm', name: nm, b }); i = j; continue; }
                        }
                    }
                    buf += ch; i++;
                }
                flush();
            }
            return out;
        }
        function buildCustom(n) {
            const runs = phrase(n);
            if (!runs.length) return { empty: true };
            let robotMissing = false, namesState = 'ok';
            const notes = [], note = x => { if (!notes.includes(x)) notes.push(x); };
            const items = [];
            const addNames = nm => nm.forEach((x, i) => { if (i) items.push({ k: 't', s: ' ', b: 0 }); items.push({ k: 'm', name: x, b: 0 }); });
            for (const it of parseItems(runs)) {
                if (it.k === 'robot') { const r = robotName(); if (!r) robotMissing = true; else items.push({ k: 't', s: r, b: it.b }); }
                else if (it.k === 'who') {
                    const nm = currentNames();
                    if (nm === null) { namesState = 'unknown'; note('근무자 확인 안 됨 — 이름표 없이 복사'); } else if (!nm.length) { namesState = 'none'; note('현시각 근무자 없음'); } else addNames(nm);
                } else if (it.k === 'tt') {
                    const nm = ttiddiNames();
                    if (nm === null) note('과학관 담당 확인 안 됨'); else if (!nm.length) note('현시각 과학관 담당 없음'); else addNames(nm);
                } else items.push(it);
            }
            const lines = [[]];
            for (const it of items) {
                if (it.k !== 't') { lines[lines.length - 1].push(it); continue; }
                it.s.split('\n').forEach((part, i) => { if (i) lines.push([]); if (part) lines[lines.length - 1].push({ k: 't', s: part, b: it.b }); });
            }
            const esc = x => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
            const sp = x => esc(x).replace(/ {2,}/g, m => ' ' + '&nbsp;'.repeat(m.length - 1));
            const mHtml = nm => { const p = PMAP.get(nm); return p ? '<a href="https://slack.com/team/' + esc(p[2]) + '" data-link-type="mention" data-slack-id="' + esc(p[2]) + '">@' + esc(p[0] + p[1]) + '</a>' : esc('@' + nm); };
            const lastIt = items[items.length - 1], tail = lastIt && lastIt.k === 'm' ? ' ' : '';   // 이름표로 끝나면 뒤에 공백(이어 쓸 때 태그에 붙지 않게)
            const text = lines.map(l => l.map(it => it.k === 'm' ? tag(it.name) : it.s).join('')).join('\n') + tail;
            const html = lines.map(l => l.length ? '<p>' + l.map(it => it.k === 'm' ? mHtml(it.name) : (it.b ? '<b>' + sp(it.s) + '</b>' : sp(it.s))).join('') + (l === lines[lines.length - 1] ? tail : '') + '</p>' : '<p><br></p>').join('');
            if (!text.trim()) return { empty: true };   // 본문이 비었으면 복사할 것이 없음
            return { n, text, html, robotMissing, namesState, notes };
        }
        async function copyCustom(n) {
            const now = Date.now(); if (now - lastAt < 400) return false; lastAt = now;
            const b = buildCustom(n);
            if (b.empty) { toast('⚠️ ' + NB_TP_LABELS[n] + ' 문구가 비어 있어요', true); return false; }
            if (b.robotMissing) { toast('⚠️ 기체명을 찾지 못했어요 ({기체} 사용 중 — 일반 접속 페이지에서 사용)', true); return false; }
            const ok = await write(b.text, b.html);
            if (!ok) { toast('⚠️ 복사 실패 — 화면을 한 번 클릭하고 다시 눌러 주세요', true); return false; }
            toast('✅ ' + NB_TP_LABELS[n] + ' 복사됨' + b.notes.map(x => ' (' + x + ')').join('') + (ok === 'plain' ? ' (서식 없이)' : ''));
            return true;
        }
        return {
            copyCustom, roster, ttiddiNames, gangnamNames, subNames, currentNames, phrase, setPhrase, customText: n => buildCustom(n).text, customHtml: n => buildCustom(n).html, toast,
            copy, text: () => build().text, html: () => build().html, tagMode(m) { if (m === 'name' || m === 'id') { tagMode = m; try { localStorage.setItem(KEY, JSON.stringify({ tagMode: m })); } catch (e) {} } return tagMode; },
        };
    })();
    if (FEATURE_SWITCH.copyInfo) window.nbCopy = nbCopyInfo;

    /* ============================================================
        SECTION 13-4. 게임패드 가리개(공용) — 이 스크립트가 쓰는 입력이 NCC 페이지에도 전달되어 로봇이 움직이지 않도록,
        페이지가 읽는 navigator.getGamepads() 값에서 해당 입력만 0으로 가린다(이 스크립트 안의 읽기는 영향 없음: 우리는 USB 리포트를 직접 읽는다).
       ------------------------------------------------------------
        · 켜는 이유(키): 'fan' = 팡파레 모드(두 스틱 축0~3 + LB/RB/LT/RT 버튼4~7) · 'face' = 터치패드 우측 홀드 중 □△○× 선택(버튼0~3)
        · 여러 이유가 동시에 켜져 있으면 합쳐서 가리고, 모두 꺼지면 원래 getGamepads 로 복원한다.
       ============================================================ */
    const nbPadShield = (() => {
        const want = { fan: false, face: false }; let saved = null;
        const masked = (k, i) => (want.fan && i >= 4 && i <= 7) || (want.face && i >= 0 && i <= 3);
        function apply() {
            const any = want.fan || want.face;
            if (any && !saved && navigator.getGamepads) {
                const own = Object.getOwnPropertyDescriptor(navigator, 'getGamepads'), real = navigator.getGamepads.bind(navigator);
                const mask = p => ({ id: p.id, index: p.index, connected: p.connected, mapping: p.mapping, timestamp: p.timestamp,
                    axes: Array.from(p.axes || [], (v, i) => want.fan && i < 4 ? 0 : v),
                    buttons: Array.from(p.buttons || [], (b, i) => masked('b', i) ? { pressed: false, touched: false, value: 0 } : b),
                    vibrationActuator: p.vibrationActuator, hapticActuators: p.hapticActuators });
                saved = { own };
                try { Object.defineProperty(navigator, 'getGamepads', { configurable: true, writable: true, value: function () { const ps = real() || []; return Array.from(ps, p => p && /054c|dualsense|wireless controller/i.test(p.id) ? mask(p) : p); } }); } catch (e) { saved = null; }
            } else if (!any && saved) {
                const s0 = saved; saved = null;
                try { if (s0.own) Object.defineProperty(navigator, 'getGamepads', s0.own); else delete navigator.getGamepads; } catch (e) {}
            }
        }
        return { set(k, on) { if (want[k] === !!on) return; want[k] = !!on; apply(); }, get active() { return !!saved; }, get want() { return Object.assign({}, want); } };
    })();
    window.nbPadShield = nbPadShield;

    /* ============================================================
        SECTION 13-5. 팡파레 치트모드(히든) — 쌍검 듀얼리스트 30초 몬스터 사냥 · 개입카드(주행) 화면에서만
       ------------------------------------------------------------
        · 켜는 법(주행 화면 /remote/multiple/driving 에서만 인식): 터치패드를 좌↔우로 5왕복(= 가장자리 사이를 10번 가로지르기, 전부
          3초 안에: SW_WIN) → 5초 안에 LT+RT 동시 1초 홀드 → 모드 ON. (준비 완료 순간 패드가 짧게 '징' — 켜질 때도 짧게 '톡')
        · 화면: 주행 화면 정중앙에 작은 창(가로 최대 560px · 화면 폭의 44% 이하, 16:10)이 뜬다. 클릭은 아래 페이지로 그대로 통과(pointer-events:none).
        · 조작: 왼쪽 스틱 = 이동 · 오른쪽 스틱 = 조준 · RT = 빙결 검기(관통 검기 3줄기+냉기→얼음→파쇄) · LT = 화염 검기(넓은 부채꼴+점화·해빙)
          · RB = 쌍검 휘두르기(사거리 넓은 부채꼴을 X자로 두 번 벰) · LB = 반격(적 머리 위 '!'가 뜰 때 눌러 공격을 튕겨내면 되받아침). 누르고 있으면 연속.
        · 귀여운 칩비 쌍검 듀얼리스트(주인공)가 좀비·해골·박쥐·정예 해골 족장을 상대한다(적 등장 초당 약 1.44마리, 이펙트는 절제). 생명력이 0이 되면 자동 회복(영약).
        · 정확히 30초 뒤 완전히 꺼진다(화면 요소·타이머·입력 차단 모두 제거, '모드 종료' 안내만 2.5초). 다시 쓰려면 처음부터 다시 켜야 한다.
        · 주행 화면을 벗어나면(URL 변경·뒤로가기) 즉시 해제. 다른 화면에서는 스와이프/LT+RT를 아예 보지 않는다.
        · 안전장치: 준비 완료~종료 동안 페이지가 읽는 게임패드 값에서 두 스틱(축 0~3)과 LB/RB/LT/RT(버튼 4~7)만 0으로 가려, 플레이하다가 로봇이 움직이지 않게 한다
          (이 스크립트 안의 D-PAD·R3 핫키 등은 그대로 동작). 입력은 WebHID(USB) 리포트에서 직접 읽는다 — USB 연결에서만 켜진다.
        · 비상 스위치: FEATURE_SWITCH.fanfare = false 면 이 모듈은 아무것도 하지 않는다.
       ============================================================ */
    const nbFanfare = (() => {
        if (!FEATURE_SWITCH.fanfare) return null;
        const MODE_MS = 30000, MODE = 30, MAX_P = 150, TAU = Math.PI * 2;   // 모드 지속 30초 · 입자 최대 150개
        const SW_L = 700, SW_R = 1220, SW_WIN = 3000, SW_PASSES = 10, ARM_MS = 5000, HOLD_MS = 1000, TRIG_ON = 60;
        const BTN_ON = 110, BTN_OFF = 70;   // 트리거(L2/R2) 아날로그 → '눌림' 판정(켜짐 110 / 꺼짐 70 히스테리시스)
        const hooks = { rumble: null, shot: null };
        // 진단 기록(콘솔 nbFanfare.log()): 최근 40개 사건 — 준비·LT+RT 홀드 시작/끊김(그때 L2/R2 값)·켜짐·꺼짐·오류. 개인정보 없음, 저장 안 함.
        const LOG = []; let peakL = 0, peakR = 0; const T0 = Date.now();
        const lg = m => { LOG.push(((Date.now() - T0) / 1000).toFixed(1) + 's ' + m); if (LOG.length > 40) LOG.shift(); };
        const onPage = () => location.pathname.includes('/remote/multiple/driving');
        const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[(Math.random() * a.length) | 0];
        const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
        const eOut = t => 1 - (1 - t) * (1 - t), eIn = t => t * t, eIO = t => t * t * (3 - 2 * t);
        const INK = '#1a1522';
        const st = { passes: [], zone: null, zoneAt: 0, armedUntil: 0, holdAt: 0, on: false, endAt: 0, lx: 128, ly: 128, rx: 128, ry: 128, repAt: 0, btn: { lt: false, rt: false, lb: false, rb: false }, mute: { lt: false, rt: false, lb: false, rb: false } };
        let root = null, cv = null, g = null, arenaEl = null, rafId = 0, endTimer = 0, pageTimer = 0, armTimer = 0, overTimer = 0, lastT = 0, lastBuzz = 0;
        // ── 게임 상태 ──
        const CFG = { rate: .42, spawn: 1.44, fx: 2 };
        let W = 0, H = 0, DPR = 1, S = 1, LW = 0, LH = 0, ground = null, tmp = null, tmpK = 1, gT = 0, modeT = MODE, over = false, overT = 0;
        const IN = { ax: 1, ay: 0, cast: false, aimAt: -99, mvx: 0, mvy: 0, mvm: 0, castF: false, castFire: false, castDual: false, guard: false };
        function buzz() { const t = Date.now(); if (t - lastBuzz < 150) return; lastBuzz = t; try { if (hooks.shot) hooks.shot(); } catch (e) {} }

        // ── 게임패드 가리개: 페이지가 읽는 값에서만 스틱 2개·LB/RB/LT/RT 를 0으로(공용 nbPadShield 의 'fan') ──
        let shield = false;
        function shieldOn() { shield = true; nbPadShield.set('fan', true); }
        function shieldOff() { shield = false; nbPadShield.set('fan', false); }

        // ── 준비(arm) 단계 ──
        function disarm() { if (st.armedUntil) lg('준비 해제(시간 초과/화면 이탈) 최대 L2=' + peakL + ' R2=' + peakR); st.armedUntil = 0; st.holdAt = 0; clearInterval(armTimer); armTimer = 0; if (!st.on) shieldOff(); }
        function arm(now) {
            st.passes = []; st.zone = null; st.armedUntil = now + ARM_MS; st.holdAt = 0; peakL = peakR = 0; lg('준비 완료(5왕복 인식) — ' + location.pathname); shieldOn();
            clearInterval(armTimer); armTimer = setInterval(() => { if (!onPage() || (!st.on && Date.now() >= st.armedUntil)) disarm(); }, 200);
            try { if (hooks.rumble) hooks.rumble(); } catch (e) {}
        }

        // ── 입력(DualSense USB 입력 리포트 0x01 — [0..1] 왼쪽 스틱, [2..3] 오른쪽 스틱, [4] L2, [5] R2, [8] 디지털 버튼(bit0 L1, bit1 R1, bit2 L2, bit3 R2), [32..35] 터치 1) ──
        const hyst = (on, v, dig) => dig ? true : on ? v >= BTN_OFF : v >= BTN_ON;
        function feed(d) {
            if (!d || d.byteLength < 40) return;
            const now = Date.now();
            if (st.on) {
                st.lx = d.getUint8(0); st.ly = d.getUint8(1); st.rx = d.getUint8(2); st.ry = d.getUint8(3); st.repAt = now;
                const b8 = d.getUint8(8), raw = { lt: hyst(st.btn.lt, d.getUint8(4), b8 & 0x04), rt: hyst(st.btn.rt, d.getUint8(5), b8 & 0x08), lb: !!(b8 & 0x01), rb: !!(b8 & 0x02) };
                for (const k in raw) { if (!raw[k]) st.mute[k] = false; st.btn[k] = raw[k] && !st.mute[k]; }   // 켜질 때 누르고 있던 LT/RT 는 한 번 떼기 전까지 무시
                return;
            }
            if (!onPage()) { if (st.passes.length || st.zone || st.armedUntil) { st.passes = []; st.zone = null; disarm(); } return; }
            if (st.armedUntil) {
                if (now >= st.armedUntil) { disarm(); return; }
                const l2 = d.getUint8(4), r2 = d.getUint8(5); if (l2 > peakL) peakL = l2; if (r2 > peakR) peakR = r2;
                const l = l2 >= TRIG_ON || (d.getUint8(8) & 0x04) !== 0, r = r2 >= TRIG_ON || (d.getUint8(8) & 0x08) !== 0;
                if (l && r) { if (!st.holdAt) { st.holdAt = now; lg('LT+RT 홀드 시작 L2=' + l2 + ' R2=' + r2); } else if (now - st.holdAt >= HOLD_MS) activate(); }
                else { if (st.holdAt) lg('LT+RT 홀드 끊김(' + (now - st.holdAt) + 'ms) L2=' + l2 + ' R2=' + r2); st.holdAt = 0; }
                return;
            }
            // 터치패드 왕복 세기
            while (st.passes.length && now - st.passes[0] > SW_WIN) st.passes.shift();   // 3초보다 오래된 가로지름은 버린다
            const o = 32, c = d.getUint8(o);
            if (c & 0x80) return;
            const x = d.getUint8(o + 1) | ((d.getUint8(o + 2) & 0x0F) << 8), z = x < SW_L ? 'L' : x > SW_R ? 'R' : null;
            if (!z) return;
            if (z === st.zone) { st.zoneAt = now; return; }
            if (st.zone) st.passes.push(now);   // 반대쪽 가장자리에 닿음 = 한 번 가로지름
            st.zone = z; st.zoneAt = now;
            if (st.passes.length >= SW_PASSES) arm(now);   // 최근 3초 안에 10번(= 5왕복)
        }
        function readInput() {   // 최신 리포트 → 게임 입력. 리포트가 0.3초 넘게 안 오면 모두 중립
            const fresh = Date.now() - st.repAt < 300;
            const mx = fresh ? (st.lx - 128) / 127 : 0, my = fresh ? (st.ly - 128) / 127 : 0, rx = fresh ? (st.rx - 128) / 127 : 0, ry = fresh ? (st.ry - 128) / 127 : 0;
            const m = Math.hypot(mx, my); IN.mvm = m > .28 ? Math.min(1, (m - .28) / .55) : 0; IN.mvx = mx / (m || 1); IN.mvy = my / (m || 1);   // 왼쪽 스틱 = 이동
            const rm = Math.hypot(rx, ry); if (rm > .3) { IN.ax = rx / rm; IN.ay = ry / rm; IN.aimAt = gT; }                                          // 오른쪽 스틱 = 조준
            IN.castF = fresh && st.btn.rt; IN.castFire = fresh && st.btn.lt; IN.castDual = fresh && st.btn.rb; IN.guard = fresh && st.btn.lb;       // RT 빙결 · LT 화염 · RB 쌍검 · LB 반격
            IN.cast = IN.castF || IN.castFire || IN.castDual || IN.guard;
        }

        // ── 켜기 / 끄기 ──
        function activate() {
            if (st.on || !onPage()) return;
            lg('켜는 중');
            st.on = true; st.endAt = Date.now() + MODE_MS; st.armedUntil = 0; st.holdAt = 0; st.lx = st.ly = st.rx = st.ry = 128; st.repAt = Date.now();
            st.btn = { lt: false, rt: false, lb: false, rb: false }; st.mute = { lt: true, rt: true, lb: false, rb: false };   // 켜는 순간 누르고 있던 LT+RT 는 떼기 전까지 스킬로 안 나감
            clearInterval(armTimer); armTimer = 0; shieldOn();
            try { build(); } catch (e) { lg('화면 만들기 오류: ' + (e && e.message)); stop('error'); return; }
            try { if (hooks.shot) hooks.shot(); } catch (e) {}   // 켜졌다는 확인용 짧은 진동
            endTimer = setInterval(() => { if (Date.now() >= st.endAt) stop('timeout'); }, 200);
            pageTimer = setInterval(() => { if (!onPage()) stop('leave'); }, 300);
            window.addEventListener('popstate', onPop);
            lastT = performance.now(); rafId = requestAnimationFrame(loop);
        }
        function onPop() { if (st.on && !onPage()) stop('leave'); }
        function stop(why) {
            if (!st.on && !root) return;
            lg('종료: ' + why);
            st.on = false; st.passes = []; st.zone = null; st.armedUntil = 0; st.holdAt = 0; st.btn = { lt: false, rt: false, lb: false, rb: false };
            cancelAnimationFrame(rafId); rafId = 0; clearInterval(endTimer); clearInterval(pageTimer); clearInterval(armTimer); endTimer = pageTimer = armTimer = 0;
            window.removeEventListener('popstate', onPop); window.removeEventListener('resize', resize);
            shieldOff(); const fKills = kills; blades = []; parts = []; decals = []; pops = []; enemies = []; ground = tmp = null;
            const showOver = why === 'timeout' && root;
            if (root) { if (showOver) { if (arenaEl) arenaEl.remove(); const ov = document.createElement('div'); ov.setAttribute('data-nb-fanfare-over', '1');
                ov.style.cssText = 'position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);';
                ov.innerHTML = '<div style="background:rgba(17,24,39,.88);border:1px solid rgba(255,255,255,.18);border-radius:14px;padding:14px 22px;text-align:center;font-weight:700;color:#e8eef8;font-size:16px;">모드 종료 ⚔️<div style="margin-top:4px;color:#9ca3af;font-weight:500;font-size:13px;">처치 ' + fKills + '마리 · 30초가 지나 완전히 꺼졌어요 — 다시 켜야 사용할 수 있어요</div></div>';
                root.appendChild(ov); const r = root; clearTimeout(overTimer); overTimer = setTimeout(() => { r.remove(); if (root === r) { root = null; } }, 2500); cv = g = arenaEl = null; }
              else { clearTimeout(overTimer); root.remove(); root = cv = g = arenaEl = null; } }
        }

        // ── 화면 요소: 화면 정중앙의 작은 창(가로 최대 560px · 화면 폭의 44% 이하, 16:10) — 클릭은 그대로 아래 페이지로 통과 ──
        function resize() {
            if (!cv || !arenaEl) return;
            const ox = LW ? P.x / LW : .5, oy = LH ? P.y / LH : .56;
            DPR = Math.min(window.devicePixelRatio || 1, 1.5);
            const aw = Math.round(Math.max(320, Math.min(560, window.innerWidth * .44, (window.innerHeight - 90) * 1.6)));
            arenaEl.style.width = aw + 'px'; arenaEl.style.height = Math.round(aw / 1.6) + 'px';
            W = aw; H = Math.round(aw / 1.6); cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
            S = clamp(Math.min(W / 820, H / 500), .5, 1.7); LW = W / S; LH = H / S;
            P.x = clamp(ox * LW, 46, LW - 46); P.y = clamp(oy * LH, 120, LH - 44);
            tmpK = DPR * S; tmp = document.createElement('canvas'); tmp.width = Math.ceil(340 * tmpK); tmp.height = Math.ceil(390 * tmpK);
            buildGround();
            for (const e of enemies) { e.x = clamp(e.x, 30, LW - 30); e.y = clamp(e.y, 70, LH - 40); }
        }
        function build() {
            if (root) { clearTimeout(overTimer); root.remove(); }
            root = document.createElement('div'); root.id = 'nb-fanfare-root'; root.setAttribute('aria-hidden', 'true');
            root.style.cssText = 'position:fixed;inset:0;z-index:2147483600;pointer-events:none;';
            arenaEl = document.createElement('div'); arenaEl.style.cssText = 'position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);border-radius:10px;overflow:hidden;box-shadow:0 0 0 2px rgba(120,190,225,.4),0 10px 40px rgba(0,0,0,.6);background:#10171b;';
            cv = document.createElement('canvas'); cv.style.cssText = 'display:block;width:100%;height:100%;'; g = cv.getContext('2d');
            arenaEl.appendChild(cv); root.appendChild(arenaEl); document.body.appendChild(root);
            gT = 0; LW = LH = 0; resize(); initGame();
            window.addEventListener('resize', resize);
        }

        function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
        function buildGround() {
          ground = document.createElement('canvas'); ground.width = cv.width; ground.height = cv.height;
          const c = ground.getContext('2d'), k = DPR * S, R = mulberry(7); c.setTransform(k, 0, 0, k, 0, 0);
          const bg = c.createRadialGradient(P.x, P.y, 40, P.x, P.y, Math.max(LW, LH) * .75); bg.addColorStop(0, '#32444b'); bg.addColorStop(.55, '#222f35'); bg.addColorStop(1, '#10171b');
          c.fillStyle = bg; c.fillRect(0, 0, LW, LH);
          // 판석
          for (let y = -30, row = 0; y < LH + 40; y += 44 + R() * 8, row++) { let x = -((R() * 90) | 0); while (x < LW + 60) { const w = 62 + R() * 56, h = 40 + R() * 10, v = (R() - .5) * 14; const L = 24 + v;
              c.fillStyle = `hsl(196 ${14 + R() * 6}% ${L}%)`; c.beginPath(); c.roundRect(x + 1.5, y + 1.5, w - 3, h - 3, 5); c.fill();
              c.strokeStyle = 'rgba(255,255,255,.055)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x + 5, y + h - 4); c.lineTo(x + 5, y + 4); c.lineTo(x + w - 6, y + 4); c.stroke();
              c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + w - 3, y + 4); c.lineTo(x + w - 3, y + h - 3); c.lineTo(x + 5, y + h - 3); c.stroke();
              x += w + R() * 2; } }
          // 이끼·얼룩
          for (let i = 0; i < 46; i++) { const x = R() * LW, y = R() * LH, r = 26 + R() * 70, gr = c.createRadialGradient(x, y, 0, x, y, r); const moss = R() < .55; gr.addColorStop(0, moss ? 'rgba(86,120,92,.20)' : 'rgba(10,18,22,.28)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gr; c.fillRect(x - r, y - r, r * 2, r * 2); }
          // 균열
          c.strokeStyle = 'rgba(8,12,15,.55)'; c.lineWidth = 1.6; c.lineCap = 'round';
          for (let i = 0; i < 26; i++) { let x = R() * LW, y = R() * LH; c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 5; j++) { x += (R() - .5) * 34; y += (R() - .2) * 26; c.lineTo(x, y); } c.stroke(); }
          // 소품(플레이어 주변은 비움)
          const free = (x, y) => Math.hypot(x - P.x, y - P.y) > 120;
          const rock = (x, y, s) => { c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(x + 3, y + 5 * s, 13 * s, 5 * s, 0, 0, TAU); c.fill(); c.fillStyle = '#4a5860'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y, 12 * s, 8 * s, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.ellipse(x - 3 * s, y - 3 * s, 6 * s, 3 * s, -.3, 0, TAU); c.fill(); };
          const tuft = (x, y) => { c.strokeStyle = '#5f8a62'; c.lineWidth = 2; c.lineCap = 'round'; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(x + i * 3, y); c.quadraticCurveTo(x + i * 4, y - 8, x + i * 6 + (R() - .5) * 4, y - 12 - R() * 5); c.stroke(); } };
          const bones = (x, y) => { c.strokeStyle = INK; c.lineWidth = 4.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 9, y + 2); c.lineTo(x + 9, y - 3); c.stroke(); c.strokeStyle = '#dcd5bf'; c.lineWidth = 2.4; c.stroke(); c.fillStyle = '#dcd5bf'; c.strokeStyle = INK; c.lineWidth = 1.6; for (const [dx, dy] of [[-10, 2], [10, -3]]) { c.beginPath(); c.arc(x + dx, y + dy, 2.6, 0, TAU); c.fill(); c.stroke(); } };
          for (let i = 0; i < 16; i++) { const x = R() * LW, y = R() * LH; if (free(x, y)) rock(x, y, .7 + R() * .8); }
          for (let i = 0; i < 18; i++) { const x = R() * LW, y = R() * LH; if (free(x, y)) tuft(x, y); }
          for (let i = 0; i < 6; i++) { const x = R() * LW, y = R() * LH; if (free(x, y)) bones(x, y); }
          // 부서진 기둥(가장자리)
          const pillar = (x, y, w, h) => { c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(x + w / 2 + 8, y + h, w * .8, 12, 0, 0, TAU); c.fill(); const gr = c.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, '#5c6c75'); gr.addColorStop(.5, '#7d8f98'); gr.addColorStop(1, '#3d4a52'); c.fillStyle = gr; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.roundRect(x, y, w, h, 6); c.fill(); c.stroke(); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 2; for (let yy = y + 16; yy < y + h; yy += 24) { c.beginPath(); c.moveTo(x + 3, yy); c.lineTo(x + w - 3, yy); c.stroke(); } };
          pillar(-12, LH * .1, 52, LH * .26); pillar(LW - 44, LH * .16, 52, LH * .22); pillar(LW * .03, LH * .72, 50, LH * .2); pillar(LW * .92, LH * .66, 50, LH * .24);
          // 비네트 + 차가운 안개
          c.setTransform(1, 0, 0, 1, 0, 0); const v = c.createRadialGradient(ground.width / 2, ground.height * .56, Math.min(ground.width, ground.height) * .28, ground.width / 2, ground.height / 2, Math.max(ground.width, ground.height) * .72);
          v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(2,5,8,.78)'); c.fillStyle = v; c.fillRect(0, 0, ground.width, ground.height);
        }

        /* ───────── 그리기 도구 ───────── */
        const shape = (c, path, fill, lw = 3, stroke = INK) => { c.beginPath(); path(c); if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { c.lineWidth = lw; c.strokeStyle = stroke; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); } };
        const ell = (x, y, rx, ry, rot = 0) => c => c.ellipse(x, y, rx, ry, rot, 0, TAU);
        const rr = (x, y, w, h, r) => c => c.roundRect(x, y, w, h, r);
        const poly = pts => c => { c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.closePath(); };
        const grad = (c, x0, y0, x1, y1, stops) => { const gr = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, col]) => gr.addColorStop(o, col)); return gr; };

        /* ───────── 플레이어(칩비 듀얼리스트) ───────── */
        const P = { ctr: 0, ctrCd: 0, ctrBlock: 0, guardK: 0, hit2: 0, sl: [], skill: 'frost', cdMax: .42, x: 0, y: 0, walk: 0, face: 1, castT: 99, sgn: 1, fired: true, cd: 0, life: 1, hurtT: 0, lunge: 0, flask: 0 };
        const DUAL_R = 175, big = () => P.skill === 'dual' || P.skill === 'counter';
        const castDur = () => big() ? clamp(CFG.rate * 1.1, .3, .55) : clamp(CFG.rate * .9, .2, .5);
        function swordAngles(off) {   // 로컬(오른쪽을 보는 좌표계) 각도들. off=왼손 검(반대 방향으로 휘두름)
          const a = Math.atan2(IN.ay, IN.ax), la = P.face > 0 ? a : Math.PI - a;
          const bg = big(), sg = off ? -P.sgn : P.sgn, idle = off ? -2.15 : -1.05, amp = (off && !bg) ? .7 : 1;
          const a0 = bg ? 1.1 : 1.55, a1 = bg ? 1.1 : 1.25;
          return { la, idle, start: la - a0 * amp * sg, end: la + a1 * amp * sg };
        }
        function swordNow(off) {
          const A = swordAngles(off), T = castDur(), tW = .22 * T, tS = .30 * T, t = P.castT - (off ? .02 : 0);
          let ang = A.idle, glow = 0, ph = 0, k = 0;
          if (t < tW) { k = t / tW; ang = lerp(A.idle, A.start, eOut(k)); ph = 1; glow = k * .4; }
          else if (t < tW + tS) { k = (t - tW) / tS; ang = lerp(A.start, A.end, eIn(k)); ph = 2; glow = 1; }
          else if (t < T) { k = (t - tW - tS) / (T - tW - tS); ang = lerp(A.end, A.idle, eIO(k)); ph = 3; glow = 1 - k; }
          const g = P.guardK; if (g > .01) { ang = lerp(ang, A.la + (off ? .3 : -.3), g); glow = Math.max(glow, g * .3); ph = Math.max(ph, 0); }
          return { ang, glow, ph, k, A };
        }
        function drawSword(c, hx, hy, ang, glow, kind) {
          const F = kind === 'fire', D = kind === 'dual' || kind === 'counter', GC = kind === 'counter';
          c.save(); c.translate(hx, hy); c.rotate(ang);
          // 가죽 감은 손잡이 + 둥근 폼멜
          shape(c, rr(-11, -2.6, 12, 5.2, 2), '#4a3025', 2.4);
          c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1; for (const x of [-8, -5, -2]) { c.beginPath(); c.moveTo(x, -2.4); c.lineTo(x + 1.4, 2.4); c.stroke(); }
          shape(c, ell(-12, 0, 3.4, 3.4), '#9aa6b3', 2.2);
          // 휘어진 크로스가드(강철 + 황동 리벳)
          shape(c, c => { c.moveTo(1.5, -9); c.quadraticCurveTo(5.4, -7, 5, -2.6); c.lineTo(5, 2.6); c.quadraticCurveTo(5.4, 7, 1.5, 9); c.lineTo(-.6, 7); c.quadraticCurveTo(1.6, 3, 1.6, 0); c.quadraticCurveTo(1.6, -3, -.6, -7); c.closePath(); }, '#8e9aa8', 2.4);
          c.fillStyle = '#d2a44a'; c.beginPath(); c.arc(3.2, 0, 1.3, 0, TAU); c.fill();
          // 칼날(약간 긴 롱소드)
          const L = 50, bl = grad(c, 5, 0, 5 + L, 0, [[0, glow > .05 ? (F ? '#fff1d6' : D ? '#ffffff' : '#e6fbff') : '#e1e7ee'], [1, glow > .05 ? (F ? '#ffb766' : GC ? '#ffd98a' : D ? '#d4deee' : '#9fe3ff') : '#aab8c7']]);
          shape(c, poly([[5, -3.6], [5 + L - 10, -3.6], [5 + L, 0], [5 + L - 10, 3.6], [5, 3.6]]), bl, 2.6);
          c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(9, 0); c.lineTo(5 + L - 13, 0); c.stroke();
          c.strokeStyle = 'rgba(90,110,130,.35)'; c.lineWidth = 1; c.beginPath(); c.moveTo(9, 1.8); c.lineTo(5 + L - 14, 1.8); c.stroke();
          if (glow > .05) { c.globalAlpha = .35 * glow; c.fillStyle = F ? '#ffc88a' : GC ? '#ffe3a0' : D ? '#ffffff' : '#bff0ff'; c.beginPath(); c.moveTo(5, -6.5); c.lineTo(5 + L - 4, -6); c.lineTo(5 + L + 5, 0); c.lineTo(5 + L - 4, 6); c.lineTo(5, 6.5); c.fill(); c.globalAlpha = 1; }
          c.restore();
        }
        function drawPlayer(c) {
          const sw = swordNow(), sw2 = swordNow(true), A = sw.A, t = gT, f = P.face, mk = P.walk;
          const hurt = P.hurtT > 0, castTouch = sw.ph > 0;
          const stride = Math.sin(t * 13) * mk;
          const bob = Math.sin(t * 2.6) * 1.2 * (castTouch ? .3 : 1) * (1 - mk) - Math.abs(stride) * 2.4;
          const sq = hurt ? 1 + Math.sin(P.hurtT * 40) * .05 : 1;
          const a = Math.atan2(IN.ay, IN.ax);
          c.save(); c.translate(P.x + Math.cos(a) * P.lunge, P.y + Math.sin(a) * P.lunge * .6); c.scale(f * sq, 1 / sq);
          const eyeDx = Math.cos(A.la) * 1.9, eyeDy = Math.sin(A.la) * 1.5;
          const fl = Math.sin(t * 5) * 2.2 + (castTouch ? 4 : 0) + mk * 5;
          const hb = bob;
          // 망토(뒤, 너덜너덜한 밑단)
          shape(c, c => { c.moveTo(-8, -40 + hb * .5); c.quadraticCurveTo(-24 - fl * .4, -30, -27 - fl * .9, -9 + fl * .3); c.lineTo(-22 - fl * .8, -13 + fl * .2); c.lineTo(-19 - fl * .6, -5); c.lineTo(-14 - fl * .4, -11); c.lineTo(-10 - fl * .3, -4); c.lineTo(-5, -12); c.quadraticCurveTo(-4, -26, 2, -38); c.closePath(); }, grad(c, -26, -40, -6, -6, [[0, '#8a2f33'], [1, '#4d1a21']]), 2.8);
          // 높게 묶은 말총머리(뒤)
          const pt = Math.sin(t * 4) * 3 + (castTouch ? 5 : 0) + mk * 6;
          c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 13; c.beginPath(); c.moveTo(-7, -82 + hb); c.quadraticCurveTo(-30 - pt, -92 + hb, -35 - pt, -66 + hb + pt * .4); c.stroke();
          c.strokeStyle = '#3a2833'; c.lineWidth = 9; c.beginPath(); c.moveTo(-7, -82 + hb); c.quadraticCurveTo(-30 - pt, -92 + hb, -35 - pt, -66 + hb + pt * .4); c.stroke();
          c.strokeStyle = 'rgba(190,150,160,.35)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-12, -86 + hb); c.quadraticCurveTo(-30 - pt, -94 + hb, -34 - pt, -72 + hb + pt * .4); c.stroke();
          // 뒤통수 머리
          shape(c, ell(-2, -62 + hb, 25, 24), '#33222c', 3);
          // 다리/장화(걸을 때 번갈아)
          const l1 = stride * 4, l2 = -stride * 4;
          shape(c, rr(-13, -16, 10, 16 + l1 * .5, 4), '#2f2a35', 2.8); shape(c, rr(3, -16, 10, 16 + l2 * .5, 4), '#2f2a35', 2.8);
          shape(c, rr(-15.5 + l1 * .6, -8 + l1 * .3, 14, 9, 3.5), '#5a3f31', 2.6); shape(c, rr(2 + l2 * .6, -8 + l2 * .3, 15, 9, 3.5), '#5a3f31', 2.6);
          shape(c, rr(-15.5 + l1 * .6, -9 + l1 * .3, 14, 3.6, 1.8), '#8a6648', 2); shape(c, rr(2 + l2 * .6, -9 + l2 * .3, 15, 3.6, 1.8), '#8a6648', 2);
          // 몸통: 가죽 브리건딘 + 리벳
          shape(c, c => { c.moveTo(-14, -14); c.lineTo(14, -14); c.quadraticCurveTo(16, -26, 12.5, -38); c.lineTo(-12.5, -38); c.quadraticCurveTo(-16, -26, -14, -14); c.closePath(); }, grad(c, 0, -38, 0, -14, [[0, '#6a4a35'], [1, '#43301f']]), 3);
          c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = 1.3; for (const y of [-31, -25]) { c.beginPath(); c.moveTo(-12, y); c.lineTo(12, y); c.stroke(); }
          c.fillStyle = '#d6bd7e'; for (const y of [-34.5, -28, -21.5]) for (const x of [-7.5, 0, 7.5]) { c.beginPath(); c.arc(x, y, 1.15, 0, TAU); c.fill(); }
          // 사선 가죽 끈 + 버클
          c.strokeStyle = INK; c.lineWidth = 6.4; c.beginPath(); c.moveTo(-11, -38); c.lineTo(12, -18); c.stroke(); c.strokeStyle = '#2b1d16'; c.lineWidth = 3.6; c.beginPath(); c.moveTo(-11, -38); c.lineTo(12, -18); c.stroke();
          shape(c, rr(-2.6, -30, 5.2, 5.2, 1.2), '#d6a64a', 1.8);
          // 허리띠 + 붉은 천 자락(탄 스커트)
          shape(c, rr(-14.5, -20, 29, 5.6, 2.4), '#2b1d16', 2.4); shape(c, rr(-3.2, -20.6, 6.4, 7, 1.6), '#d6a64a', 2);
          shape(c, c => { c.moveTo(-9, -15); c.lineTo(1, -15); c.lineTo(0, -6 + stride * 1.2); c.lineTo(-3.5, -9); c.lineTo(-6.5, -5 - stride); c.lineTo(-10, -9); c.closePath(); }, '#a93a3b', 2.2);
          shape(c, c => { c.moveTo(4, -15); c.lineTo(12, -15); c.lineTo(11, -8 - stride); c.lineTo(8, -10.5); c.lineTo(5.5, -6 + stride); c.closePath(); }, '#8f2d33', 2.2);
          // 왼쪽 어깨: 작은 가죽 어깨받이
          shape(c, ell(-13.5, -36, 6.2, 4.8), '#4a3025', 2.6);
          // 왼손 검(쌍검): 왼팔 + 장갑. 평소엔 머리 뒤로 비스듬히, 휘두를 때는 맨 위에 그린다
          const piv2 = [-13, -35], h2x = piv2[0] + Math.cos(sw2.ang) * 10, h2y = piv2[1] + Math.sin(sw2.ang) * 10, offTop = sw2.ph > 0 || P.guardK > .3;
          c.strokeStyle = INK; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(piv2[0], piv2[1]); c.lineTo(h2x, h2y); c.stroke();
          c.strokeStyle = '#5a3f31'; c.lineWidth = 5.6; c.beginPath(); c.moveTo(piv2[0], piv2[1]); c.lineTo(h2x, h2y); c.stroke();
          c.strokeStyle = '#a7b3c0'; c.lineWidth = 5.6; c.beginPath(); c.moveTo(piv2[0] + (h2x - piv2[0]) * .55, piv2[1] + (h2y - piv2[1]) * .55); c.lineTo(h2x, h2y); c.stroke();
          shape(c, ell(h2x, h2y, 4.4, 4.4), '#3a2a22', 2.2);
          if (!offTop) drawSword(c, h2x, h2y, sw2.ang, sw2.glow, P.skill);
          // 목 천(빨강) — 작게
          shape(c, rr(-10, -41.5 + hb * .3, 20, 6.4, 3.2), '#b0403f', 2.4);
          // 검 든 팔(가죽 소매 + 강철 팔보호대)
          const piv = [13, -35], hx = piv[0] + Math.cos(sw.ang) * 10, hy = piv[1] + Math.sin(sw.ang) * 10;
          c.strokeStyle = INK; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(piv[0], piv[1]); c.lineTo(hx, hy); c.stroke();
          c.strokeStyle = '#5a3f31'; c.lineWidth = 5.6; c.beginPath(); c.moveTo(piv[0], piv[1]); c.lineTo(hx, hy); c.stroke();
          c.strokeStyle = '#a7b3c0'; c.lineWidth = 5.6; c.beginPath(); c.moveTo(piv[0] + (hx - piv[0]) * .55, piv[1] + (hy - piv[1]) * .55); c.lineTo(hx, hy); c.stroke();
          shape(c, ell(hx, hy, 4.4, 4.4), '#3a2a22', 2.2);
          // 오른쪽 어깨: 겹겹이 쌓인 큰 강철 견갑(듀얼리스트의 상징)
          shape(c, ell(14.5, -35.5, 10.6, 7.2, -.25), '#7e8a98', 2.8); shape(c, ell(14, -38.5, 9.4, 5.8, -.25), '#a3afbc', 2.8);
          c.fillStyle = '#d6bd7e'; for (const [x, y] of [[9.5, -37], [14, -40], [18.5, -37]]) { c.beginPath(); c.arc(x, y, 1.1, 0, TAU); c.fill(); }
          c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(9, -41.5); c.quadraticCurveTo(14, -44.5, 19.5, -40.5); c.stroke();
          // 머리
          shape(c, ell(0, -63 + hb, 23.5, 22), '#ffe3cf', 3);
          // 옆으로 넘긴 앞머리(비대칭) + 짙은 갈색
          shape(c, c => { c.moveTo(-24, -62 + hb); c.quadraticCurveTo(-27, -88 + hb, 1, -88 + hb); c.quadraticCurveTo(27, -88 + hb, 24.5, -66 + hb); c.quadraticCurveTo(21, -77 + hb, 12, -77.5 + hb); c.quadraticCurveTo(1, -77 + hb, -8, -73 + hb); c.quadraticCurveTo(-14, -69 + hb, -16.5, -60 + hb); c.quadraticCurveTo(-20, -61 + hb, -24, -62 + hb); c.closePath(); }, '#3a2833', 3);
          c.strokeStyle = 'rgba(210,170,180,.35)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-15, -84 + hb); c.quadraticCurveTo(-3, -88 + hb, 9, -85 + hb); c.stroke();
          // 말총머리 묶는 끈(머리 뒤 가장자리)
          shape(c, ell(-17.5, -83.5 + hb, 2.8, 4, -.9), '#b0403f', 2);
          // 얼굴
          const ex = 9.2, ey = -60 + hb, st = hurt ? 2 : (castTouch ? 1 : 0);
          if (st === 2) { c.strokeStyle = INK; c.lineWidth = 2.6; c.lineCap = 'round'; for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(sx * ex - sx * 4, ey - 4); c.lineTo(sx * ex + sx * 3, ey); c.lineTo(sx * ex - sx * 4, ey + 4); c.stroke(); } }
          else for (const sx of [-1, 1]) { const x = sx * ex, ry = st === 1 ? 5.4 : 6.6;
            shape(c, ell(x, ey, 5.2, ry), '#2a1c1c', 2); c.fillStyle = grad(c, 0, ey - ry, 0, ey + ry, [[0, '#7b4a22'], [1, '#f0b24a']]); c.beginPath(); c.ellipse(x + eyeDx * .5, ey + 1 + eyeDy * .4, 3.7, ry - 1.6, 0, 0, TAU); c.fill();
            c.fillStyle = '#fff'; c.beginPath(); c.arc(x + eyeDx * .5 - 1.4, ey - 2 + eyeDy * .3, 1.8, 0, TAU); c.arc(x + eyeDx * .5 + 1.5, ey + 2.4, .95, 0, TAU); c.fill();
            c.strokeStyle = '#2b1d1f'; c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath();
            if (st === 1) { c.moveTo(x - sx * 6, ey - ry - 2.6 + (sx > 0 ? 2.2 : 0)); c.lineTo(x + sx * 6, ey - ry - 2 + (sx > 0 ? -1.6 : 2.2)); }
            else { c.moveTo(x - sx * 5.4, ey - ry - 2.6 - (sx < 0 ? 1.2 : 0)); c.lineTo(x + sx * 5.4, ey - ry - 3.6 + (sx < 0 ? 0 : 1.2)); }
            c.stroke(); }
          // 볼터치 + 뺨 흉터(듀얼리스트 느낌)
          c.fillStyle = 'rgba(255,120,120,.34)'; c.beginPath(); c.ellipse(-15, -52 + hb, 4, 2.4, 0, 0, TAU); c.ellipse(15, -52 + hb, 4, 2.4, 0, 0, TAU); c.fill();
          if (!hurt) { c.strokeStyle = 'rgba(150,70,70,.75)'; c.lineWidth = 1.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-17.5, -57 + hb); c.lineTo(-11.5, -51 + hb); c.stroke(); c.lineWidth = 1; c.beginPath(); c.moveTo(-16, -52.5 + hb); c.lineTo(-13.4, -55 + hb); c.moveTo(-14.6, -50.4 + hb); c.lineTo(-17.6, -52.2 + hb); c.stroke(); }
          c.strokeStyle = INK; c.fillStyle = '#8a3a3a'; c.lineWidth = 2; c.lineCap = 'round';
          if (st === 1) { c.beginPath(); c.ellipse(1, -50 + hb, 3.3, 3.8, 0, 0, TAU); c.fill(); c.stroke(); } else if (st === 2) { c.beginPath(); c.moveTo(-3, -49 + hb); c.quadraticCurveTo(0, -52 + hb, 3, -49 + hb); c.stroke(); } else { c.beginPath(); c.moveTo(-3.4, -49.6 + hb); c.quadraticCurveTo(1, -46 + hb, 4.2, -50.4 + hb); c.stroke(); }
          // 검(맨 위)
          if (offTop) drawSword(c, h2x, h2y, sw2.ang, sw2.glow, P.skill);
          drawSword(c, hx, hy, sw.ang, sw.glow, P.skill);
          c.restore();
        }

        /* ───────── 적 ───────── */
        const KINDS = {
          zom: { hp: 4, sp: 62, r: 22, dmg: .035, name: '' },
          ske: { hp: 3, sp: 98, r: 20, dmg: .03, name: '' },
          bat: { hp: 2, sp: 138, r: 17, dmg: .02, name: '' },
          chief: { hp: 16, sp: 56, r: 38, dmg: .08, name: '해골 족장' }
        };
        let enemies = [], blades = [], parts = [], decals = [], pops = [], kills = 0, spawnAcc = 0, eliteAcc = 0, flaskT = 0;
        function spawn(kind, x, y) {
          const K = KINDS[kind]; let sx = x, sy = y;
          if (sx == null) for (let n = 0; n < 8; n++) { const a = Math.random() * TAU, d = rnd(260, 470); sx = clamp(P.x + Math.cos(a) * d * 1.25, 30, LW - 30); sy = clamp(P.y + Math.sin(a) * d * .85, 70, LH - 40); if (Math.hypot(sx - P.x, (sy - P.y) * 1.2) > 210) break; }
          const e = { k: kind, x: sx, y: sy, hp: K.hp, hpMax: K.hp, r: K.r, sp: K.sp * rnd(.92, 1.08), t: 0, ph: rnd(0, TAU), chill: 0, chillT: 0, frozen: 0, imm: 0, kx: 0, ky: 0, atk: rnd(.2, .8), hitT: 0, dead: 0, face: 1, sc: kind === 'chief' ? 1.75 : 1, windT: 0 };
          e.x = clamp(e.x, 30, LW - 30); e.y = clamp(e.y, 70, LH - 40);
          enemies.push(e); return e;
        }
        function tint(c, e, col, al) { /* 실루엣에 색 덮기용 임시 캔버스 사용 */ }
        function drawEnemyBody(c, e) {   // 발 위치가 (0,0)
          const t = e.t + e.ph, k = e.k, fz = e.frozen > 0, sc = e.sc, mv = fz ? 0 : 1;
          c.save(); c.scale(sc, sc);
          const face = e.face;
          c.scale(face, 1);
          if (k === 'zom') {
            const sh = Math.sin(t * 5) * mv, bounce = Math.abs(sh) * 2.2, tilt = sh * .06;
            c.rotate(tilt); c.translate(0, -bounce);
            shape(c, rr(-12, -12, 9, 12, 4), '#6e8a6a', 2.6); shape(c, rr(3, -12, 9, 12, 4), '#6e8a6a', 2.6);
            shape(c, c => { c.moveTo(-16, -12); c.quadraticCurveTo(-21, -32, -10, -40); c.lineTo(10, -40); c.quadraticCurveTo(21, -32, 16, -12); c.closePath(); }, grad(c, 0, -40, 0, -12, [[0, '#86a37f'], [1, '#6c8767']]), 3);
            shape(c, c => { c.moveTo(-16, -14); c.lineTo(16, -14); c.lineTo(18, -6); c.lineTo(10, -9); c.lineTo(4, -4); c.lineTo(-3, -9); c.lineTo(-9, -4); c.lineTo(-17, -8); c.closePath(); }, '#8a6a47', 2.4);
            shape(c, c => { c.moveTo(-6, -38); c.lineTo(-2, -26); c.lineTo(3, -37); c.closePath(); }, '#a07c52', 1.8);
            const ar = Math.sin(t * 5 + 1) * 1.6 * mv;
            for (const [sy, ax] of [[-34, 0], [-28, 1]]) { c.strokeStyle = INK; c.lineWidth = 8.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(10, sy); c.lineTo(25, sy - 2 + ar * (ax ? -1 : 1)); c.stroke(); c.strokeStyle = '#86a37f'; c.lineWidth = 5; c.stroke(); }
            c.save(); c.translate(0, -52); c.rotate(-tilt * 2.4 + .05);
            shape(c, ell(0, 0, 22, 20.5), '#9bb893', 3);
            shape(c, c => { c.moveTo(-3, -19.5); c.quadraticCurveTo(-8, -32, -1, -30); c.quadraticCurveTo(0, -27, 1, -20); c.moveTo(6, -19); c.quadraticCurveTo(12, -28, 9, -31); c.quadraticCurveTo(5, -26, 3, -19); }, null, 2.2, '#4d4a36');
            shape(c, ell(-8, -3, 7.4, 8.2), '#f6f3e4', 2.4); c.fillStyle = INK; c.beginPath(); c.arc(-7 + Math.sin(t * 2) * .8, -2, 2.8, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(-8, -4, 1, 0, TAU); c.fill();
            c.strokeStyle = INK; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(6.5, -6); c.lineTo(13, 0); c.moveTo(13, -6); c.lineTo(6.5, 0); c.stroke();
            c.strokeStyle = 'rgba(40,60,40,.7)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-14, -14); c.lineTo(-8, -12); c.moveTo(-12, -11); c.lineTo(-11, -16); c.stroke();
            shape(c, c => { c.moveTo(-9, 10); c.quadraticCurveTo(-3, 6.5, 0, 10); c.quadraticCurveTo(4, 13.5, 9, 9.5); c.quadraticCurveTo(4, 17, 0, 14); c.quadraticCurveTo(-5, 13, -9, 10); }, '#4a3030', 2); c.fillStyle = '#f6f3e4'; c.fillRect(-3.4, 10, 3.4, 3.4); c.fillRect(2.5, 9.6, 3.2, 3.2);
            c.restore();
          } else if (k === 'ske' || k === 'chief') {
            const sh = Math.sin(t * 9) * mv, hop = Math.abs(Math.sin(t * 6)) * 3.2 * mv, clack = (Math.sin(t * 11) > .6 ? 1.6 : 0) * mv, boneC = k === 'chief' ? '#d8d0b6' : '#efe9d6';
            c.translate(0, -hop);
            c.strokeStyle = INK; c.lineWidth = 6.6; c.lineCap = 'round'; for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(sx * 6, -16); c.lineTo(sx * 8 + sh * sx * 2.4, -4); c.stroke(); }
            c.strokeStyle = boneC; c.lineWidth = 3.4; for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(sx * 6, -16); c.lineTo(sx * 8 + sh * sx * 2.4, -4); c.stroke(); }
            for (const sx of [-1, 1]) shape(c, ell(sx * 9 + sh * sx * 2.4, -2.5, 5.4, 3), boneC, 2.2);
            shape(c, rr(-9, -34, 18, 20, 7), '#d7ceb4', 2.8);
            c.strokeStyle = 'rgba(70,60,50,.8)'; c.lineWidth = 2; c.lineCap = 'round'; for (const y of [-29, -24, -19]) { c.beginPath(); c.moveTo(-6, y); c.quadraticCurveTo(0, y + 2.6, 6, y); c.stroke(); } c.beginPath(); c.moveTo(0, -33); c.lineTo(0, -15); c.stroke();
            // 방패(왼팔), 검(오른팔)
            shape(c, ell(-17, -25 + sh * 1.2, 9, 9.6), '#8d6a45', 2.6); c.strokeStyle = '#d0b070'; c.lineWidth = 1.8; c.beginPath(); c.arc(-17, -25 + sh * 1.2, 5.6, 0, TAU); c.stroke(); c.fillStyle = '#d0b070'; c.beginPath(); c.arc(-17, -25 + sh * 1.2, 1.8, 0, TAU); c.fill();
            c.save(); c.translate(15, -27); c.rotate(-.5 + sh * .22 + (e.windT > 0 ? -.9 * e.windT : 0));
            shape(c, rr(-3, -3, 8, 6, 2), '#cdbd9a', 2.2);
            shape(c, poly([[5, -3.2], [28, -3.2], [34, 0], [28, 3.2], [5, 3.2]]), grad(c, 0, -3, 0, 3, [[0, '#a8a79a'], [1, '#76726a']]), 2.4); c.fillStyle = '#8b4a2c'; c.beginPath(); c.arc(16, 1, 1.6, 0, TAU); c.arc(25, -1, 1.2, 0, TAU); c.fill(); c.restore();
            c.save(); c.translate(0, -50 + hop * .2); c.rotate(sh * .04);
            shape(c, ell(0, 0, 22.5, 20), boneC, 3);
            shape(c, c => { c.moveTo(-13, 14); c.quadraticCurveTo(0, 22 + clack, 13, 14); c.lineTo(11, 8); c.lineTo(-11, 8); c.closePath(); }, '#e2dac2', 2.6);
            c.strokeStyle = 'rgba(80,70,55,.85)'; c.lineWidth = 1.8; for (const x of [-6, -2, 2, 6]) { c.beginPath(); c.moveTo(x, 8.5); c.lineTo(x, 13.5 + clack * .4); c.stroke(); }
            for (const sx of [-1, 1]) { shape(c, ell(sx * 8.2, -2, 6.6, 7.6, sx * .15), '#251c2c', 2.4); c.fillStyle = k === 'chief' ? '#ff6a3c' : '#ffcb5c'; c.beginPath(); c.arc(sx * 8 + Math.cos(0) * 1, -1.4, 1.8, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.arc(sx * 8 - 1, -3.4, .9, 0, TAU); c.fill(); }
            shape(c, poly([[0, 3.4], [-2.4, 8], [2.4, 8]]), '#352a38', 1.6);
            c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-12, -12); c.lineTo(-7, -7); c.stroke();
            if (k === 'chief') {
              shape(c, c => { c.moveTo(-24, -4); c.quadraticCurveTo(-26, -30, 0, -30); c.quadraticCurveTo(26, -30, 24, -4); c.lineTo(17, -9); c.lineTo(-17, -9); c.closePath(); }, grad(c, 0, -30, 0, -6, [[0, '#7c8794'], [1, '#4c5662']]), 3);
              shape(c, rr(-3, -30, 6, 20, 2), '#5d6874', 2.2);
              for (const sx of [-1, 1]) shape(c, c => { c.moveTo(sx * 21, -14); c.quadraticCurveTo(sx * 36, -18, sx * 30, -36); c.quadraticCurveTo(sx * 26, -26, sx * 16, -22); c.closePath(); }, '#e7dfc5', 2.6);
            }
            c.restore();
          } else if (k === 'bat') {
            const fl = Math.sin(t * 16) * mv, y0 = -34 + Math.sin(t * 4) * 3 * mv;
            c.translate(0, y0);
            for (const sx of [-1, 1]) { c.save(); c.scale(sx, 1); c.rotate(-.35 + fl * .7);
              shape(c, c => { c.moveTo(6, -2); c.quadraticCurveTo(22, -26, 40, -14); c.quadraticCurveTo(34, -10, 36, -3); c.quadraticCurveTo(28, -6, 26, 3); c.quadraticCurveTo(18, -1, 15, 7); c.quadraticCurveTo(10, 3, 6, 5); c.closePath(); }, grad(c, 6, -20, 40, 0, [[0, '#6a5a85'], [1, '#463a5e']]), 2.8);
              c.strokeStyle = 'rgba(20,12,30,.6)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(8, -1); c.lineTo(34, -11); c.moveTo(8, 1); c.lineTo(27, 0); c.stroke(); c.restore(); }
            shape(c, ell(0, 0, 14, 13.5), '#7b6a98', 2.8); shape(c, ell(0, 5, 8, 6.4), '#a898c2', 0);
            for (const sx of [-1, 1]) shape(c, poly([[sx * 4, -10], [sx * 11, -25], [sx * 13, -8]]), '#7b6a98', 2.6);
            for (const sx of [-1, 1]) { shape(c, ell(sx * 5.8, -2, 4.9, 5.4), '#fffaf0', 2.2); c.fillStyle = INK; c.beginPath(); c.arc(sx * 5.4 + 0.5, -1.4, 2.6, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(sx * 5.4 - .4, -2.8, .9, 0, TAU); c.fill(); }
            c.fillStyle = '#4a1d2d'; c.strokeStyle = INK; c.lineWidth = 1.8; c.beginPath(); c.moveTo(-3.6, 6); c.quadraticCurveTo(0, 9.5, 3.6, 6); c.quadraticCurveTo(0, 7.2, -3.6, 6); c.fill(); c.stroke(); c.fillStyle = '#fff'; for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(sx * 2.6, 6.6); c.lineTo(sx * 1.6, 9.8); c.lineTo(sx * .8, 7.4); c.fill(); }
          }
          c.restore();
        }
        function drawFrozenBlock(c, e) {
          const bat = e.k === 'bat', sc = e.sc, w = (bat ? 36 : 29) * sc, h = (bat ? 54 : 86) * sc, y1 = bat ? -8 : 6;
          const top = y1 - h;
          c.save();
          const pts = [[-w, y1 - 6], [-w - 4, top + h * .35], [-w * .55, top + 4], [0, top - 5], [w * .6, top + 6], [w + 4, top + h * .38], [w, y1 - 4], [w * .4, y1 + 5], [-w * .5, y1 + 4]];
          c.beginPath(); poly(pts)(c); c.fillStyle = 'rgba(160,222,255,.34)'; c.fill(); c.lineWidth = 2.6; c.strokeStyle = 'rgba(232,250,255,.92)'; c.lineJoin = 'round'; c.stroke();
          c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-w * .62, top + h * .3); c.lineTo(-w * .36, top + h * .08); c.moveTo(-w * .74, top + h * .5); c.lineTo(-w * .74, top + h * .66); c.stroke();
          c.strokeStyle = 'rgba(190,235,255,.5)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(w * .1, top + 6); c.lineTo(-w * .05, top + h * .4); c.lineTo(w * .3, top + h * .7); c.stroke();
          c.restore();
        }
        function drawEnemy(c, e) {
          const sc = e.sc, rise = eOut(clamp(e.t / .45, 0, 1));
          const needTint = e.hitT > 0 || e.chill > 0 || e.frozen > 0 || e.burn > 0;
          c.save(); c.translate(e.x + e.kx * 0, e.y);
          const pop = rise < 1 ? rise : 1;
          c.scale(1, pop); c.globalAlpha = clamp(e.dead ? 1 - e.dead / .28 : pop * 1.2, 0, 1);
          if (e.dead) { const k = e.dead / .28; c.scale(1 + k * .25, 1 - k * .4); }
          if (!needTint) { drawEnemyBody(c, e); }
          else {
            const T = tmp.getContext('2d'); T.setTransform(1, 0, 0, 1, 0, 0); T.clearRect(0, 0, tmp.width, tmp.height);
            T.setTransform(tmpK, 0, 0, tmpK, 170 * tmpK, 330 * tmpK); drawEnemyBody(T, e);
            T.setTransform(1, 0, 0, 1, 0, 0); T.globalCompositeOperation = 'source-atop';
            if (e.hitT > 0) { T.fillStyle = `rgba(255,255,255,${clamp(e.hitT / .12, 0, 1) * .75})`; T.fillRect(0, 0, tmp.width, tmp.height); }
            const ca = e.frozen > 0 ? .5 : clamp(e.chill * .15, 0, .45);
            if (ca > 0) { T.fillStyle = `rgba(110,200,255,${ca})`; T.fillRect(0, 0, tmp.width, tmp.height); }
            if (e.burn > 0 && e.frozen <= 0) { T.fillStyle = `rgba(255,120,40,${.2 + .07 * Math.sin(gT * 14 + e.ph)})`; T.fillRect(0, 0, tmp.width, tmp.height); }
            T.globalCompositeOperation = 'source-over';
            c.drawImage(tmp, -170, -330, 340, 390);
          }
          if (e.frozen > 0) drawFrozenBlock(c, e);
          c.restore();
        }

        /* ───────── 스킬: 빙결 검기 ───────── */
        function startCast(kind) { P.skill = kind; P.castT = 0; P.cd = P.cdMax = CFG.rate * ({ fire: 1.15, dual: 1.5, counter: 1.1 }[kind] || 1); P.sgn = -P.sgn; P.fired = false; P.faceLock = P.face; }
        function fireBlades() {
          if (P.skill === 'dual') { dualSweep(); P.hit2 = .12; return; }
          const a = Math.atan2(IN.ay, IN.ax), a0 = P.castA ?? a;
          const sw = swordAngles(); const pivx = P.x + P.face * 13, pivy = P.y - 34;
          P.sl.push({ kind: P.skill, t: 0, d: .24, cx: pivx, cy: pivy, a0: sw.start, a1: sw.end, f: P.face, sgn: P.sgn });
          P.lunge = 7;
          curKind = P.skill; const fire = P.skill === 'fire', fan = fire ? [[0, 1.0, .9], [-.34, .8, .84], [.34, .8, .84]] : [[0, 1.0, 1], [-.21, .78, .94], [.21, .78, .94]], hs = new Set();   // 한 번 휘두를 때 검기 3줄기는 적 하나에게 한 번만 피해(넓게 훑는 용도)
          for (const [da, s, sp] of fan) { const an = a + da; blades.push({ x: P.x + Math.cos(an) * 34, y: P.y - 20 + Math.sin(an) * 22, vx: Math.cos(an) * 790 * sp, vy: Math.sin(an) * 790 * sp * .9, a: an, s, t: 0, life: .72, hit: hs, tr: [], tt: 0, kind: P.skill }); }
          const n = [4, 7, 11][CFG.fx - 1]; for (let i = 0; i < n; i++) addPart({ k: 'mote', x: P.x + Math.cos(a) * 40 + rnd(-10, 10), y: P.y - 20 + Math.sin(a) * 26 + rnd(-10, 10), vx: Math.cos(a) * rnd(60, 190) + rnd(-40, 40), vy: Math.sin(a) * rnd(60, 190) + rnd(-50, 10), d: rnd(.3, .55), r: rnd(1.6, 2.8) });
        }
        let curKind = 'frost';
        const wrapA = a => { while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return a; };
        function dualSweep() {
          const A1 = swordAngles(false), A2 = swordAngles(true), cx = P.x, cy = P.y - 34;
          for (const A of [A1, A2]) P.sl.push({ kind: 'dual', t: 0, d: .34, cx, cy, a0: A.start, a1: A.end, f: P.face, R: DUAL_R, th: 58, sq: .78 });
          P.lunge = 11; P.dualA = Math.atan2(IN.ay, IN.ax); buzz(); dualHit();
        }
        function dualHit() {   // 부채꼴(사거리 DUAL_R, 반각 약 63°)을 두 번 벤다
          const a = P.dualA ?? 0; let any = false;
          for (const e of enemies) {
            if (e.dead || e.t < .35) continue;
            const dx = e.x - P.x, dy = (e.y - P.y) * 1.2, d = Math.hypot(dx, dy) || 1;
            if (d > DUAL_R + e.r * .5 || Math.abs(wrapA(Math.atan2(dy, dx) - a)) > 1.1 + Math.min(.5, e.r / Math.max(d, 30) * .6)) continue;
            any = true; e.hp -= e.frozen > 0 ? 2 : 1; e.hitT = .12; e.kx += dx / d * 80; e.ky += dy / d * 80 / 1.2;
            const n = [1, 2, 3][CFG.fx - 1]; for (let i = 0; i < n; i++) addPart({ k: 'spark', rgb: '255,246,225', x: e.x + rnd(-8, 8), y: e.y - 30 * e.sc + rnd(-8, 8), vx: rnd(-90, 90), vy: rnd(-110, 10), d: rnd(.18, .3), r: rnd(2, 3.2) });
            if (e.hp <= 0) kill(e);
          }
          return any;
        }
        function parry(e) {   // 반격: 막아낸 순간 되받아친다
          P.ctr = 0; P.ctrCd = .5; P.ctrBlock = .15;
          const dx = e.x - P.x, dy = e.y - P.y, d = Math.hypot(dx, dy) || 1; IN.ax = dx / d; IN.ay = dy / d; IN.aimAt = gT; P.face = dx >= 0 ? 1 : -1;
          startCast('counter'); P.fired = true;
          const A1 = swordAngles(false), A2 = swordAngles(true);
          for (const A of [A1, A2]) P.sl.push({ kind: 'counter', t: 0, d: .26, cx: P.x, cy: P.y - 34, a0: A.start, a1: A.end, f: P.face, R: 124, th: 34, sq: .8 });
          P.lunge = 8;
          for (const q of enemies) { if (q.dead || q.t < .3) continue; const ex = q.x - P.x, ey = (q.y - P.y) * 1.2, dd = Math.hypot(ex, ey) || 1, hit = q === e;
            if (!hit && dd > 124 + q.r * .4) continue;
            q.hp -= hit ? (q.frozen > 0 ? 6 : 3) : (q.frozen > 0 ? 2 : 1); q.hitT = .14; q.kx += ex / dd * (hit ? 170 : 110); q.ky += ey / dd * (hit ? 170 : 110) / 1.2; if (hit) q.atk = 1.5;
            for (let i = 0; i < [2, 3, 5][CFG.fx - 1]; i++) addPart({ k: 'spark', rgb: '255,226,140', x: q.x + rnd(-8, 8), y: q.y - 30 * q.sc + rnd(-8, 8), vx: rnd(-100, 100), vy: rnd(-120, 10), d: rnd(.2, .34), r: rnd(2, 3.4) });
            if (q.hp <= 0) kill(q); }
          decals.push({ x: P.x, y: P.y + 2, r: 64, t: 0, d: .5, k: 'ring', col: '255,226,150' });
          pops.push({ x: P.x, y: P.y - 120, t: 0, d: .9, s: '튕겨내기!' }); buzz();
        }
        function addPart(p) { p.t = 0; if (curKind === 'fire' && !p.rgb && (p.k === 'mote' || p.k === 'spark')) p.rgb = '255,178,96'; if (parts.length > [90, 150, 230][CFG.fx - 1]) parts.shift(); parts.push(p); }
        function drawCrescent(c, x, y, a, s, alpha, glow, kind) {
          const F = kind === 'fire', D = kind === 'dual';
          c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s);
          const T = 24, L = 42, tipBack = -10;
          const path = (ctx, k) => { ctx.moveTo(tipBack, -L * k); ctx.quadraticCurveTo(T * 2.1 * k, 0, tipBack, L * k); ctx.quadraticCurveTo(T * .35 * k - 2, 0, tipBack, -L * k); ctx.closePath(); };
          if (glow) { c.globalAlpha = alpha * .22; c.fillStyle = F ? '#ffa660' : D ? '#e8eefc' : '#9fe0ff'; c.beginPath(); path(c, 1.32); c.fill(); }
          c.globalAlpha = alpha; c.fillStyle = grad(c, -14, 0, T, 0, F ? [[0, 'rgba(255,110,40,.88)'], [.55, 'rgba(255,205,120,.97)'], [1, '#fff6dc']] : D ? [[0, 'rgba(150,170,205,.9)'], [.55, 'rgba(225,233,248,.97)'], [1, '#fff']] : [[0, 'rgba(120,205,245,.85)'], [.55, 'rgba(205,243,255,.97)'], [1, '#fff']]);
          c.beginPath(); path(c, 1); c.fill(); c.lineWidth = 2; c.strokeStyle = F ? `rgba(220,90,35,${.9 * alpha})` : D ? `rgba(110,130,165,${.9 * alpha})` : `rgba(90,185,235,${.9 * alpha})`; c.lineJoin = 'round'; c.stroke();
          c.strokeStyle = F ? `rgba(255,248,225,${.9 * alpha})` : `rgba(255,255,255,${.9 * alpha})`; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-4, -L * .62); c.quadraticCurveTo(T * .9, 0, -4, L * .62); c.stroke();
          c.restore();
        }
        function drawSlash(c) {
          for (let q = P.sl.length - 1; q >= 0; q--) {
            const s = P.sl[q], k = s.t / s.d; if (k >= 1) { P.sl.splice(q, 1); continue; }
            const sweepK = clamp(k / .45, 0, 1), fade = 1 - clamp((k - .35) / .65, 0, 1);
            const total = (s.a1 - s.a0), cur = s.a0 + total * eOut(sweepK);
            const toW = la => s.f > 0 ? la : Math.PI - la;
            const N = 18, R1 = s.R || 66, TH = s.th || 22, col = { fire: '255,200,130', dual: '238,244,255', counter: '255,228,150' }[s.kind] || '205,243,255';
            c.save(); c.translate(s.cx, s.cy); c.scale(1, s.sq || 1);
            for (let i = 0; i < N; i++) {
              const u0 = i / N, u1 = (i + 1) / N, a0 = toW(lerp(s.a0, cur, u0)), a1 = toW(lerp(s.a0, cur, u1));
              const th = Math.sin(Math.PI * clamp((u0 + u1) / 2, 0, 1)) ** .6, ri = R1 - 6 - TH * th, al = (.06 + .8 * Math.pow((u0 + u1) / 2, 1.6)) * fade;
              c.fillStyle = `rgba(${col},${al})`; c.beginPath(); c.arc(0, 0, R1, a0, a1, a1 < a0); c.arc(0, 0, ri, a1, a0, a1 >= a0); c.closePath(); c.fill();
            }
            c.restore();
          }
        }

        /* ───────── 갱신 ───────── */
        function hitEnemy(e, b) {
          b.hit.add(e); const fire = b.kind === 'fire'; const dmg = fire ? 1 : (e.frozen > 0 ? 2 : 1); e.hp -= dmg; e.hitT = .12;
          const dx = b.vx, dy = b.vy, m = Math.hypot(dx, dy) || 1; e.kx += dx / m * 70; e.ky += dy / m * 70 * .8;
          if (fire) {
            if (e.frozen > 0) { e.frozen = 0; e.imm = .8; const n = [2, 3, 5][CFG.fx - 1]; for (let i = 0; i < n; i++) addPart({ k: 'puff', x: e.x + rnd(-12, 12), y: e.y - rnd(10, 50) * e.sc, vx: rnd(-30, 30), vy: rnd(-70, -30), d: rnd(.4, .7), r: rnd(5, 8) }); }   // 해빙(녹는 김)
            else { e.burn = 2.4; e.chill = 0; }
          }
          else if (e.frozen <= 0 && e.imm <= 0) { e.chill++; e.chillT = 2.2; if (e.chill >= (e.k === 'chief' ? 4 : 2)) { e.frozen = e.k === 'chief' ? 1.4 : 1.7; e.chill = 0; e.imm = 2.2; addIce(e, 4); } }
          const n = [2, 3, 5][CFG.fx - 1]; for (let i = 0; i < n; i++) addPart({ k: 'spark', x: e.x + rnd(-8, 8), y: e.y - 30 * e.sc + rnd(-8, 8), vx: rnd(-90, 90), vy: rnd(-110, 10), d: rnd(.18, .32), r: rnd(2, 3.4) });
          if (e.hp <= 0) kill(e);
        }
        function addIce(e, n) { const m = Math.round(n * [.6, 1, 1.5][CFG.fx - 1]); for (let i = 0; i < m; i++) addPart({ k: 'shard', x: e.x + rnd(-14, 14) * e.sc, y: e.y - rnd(10, 60) * e.sc, vx: rnd(-60, 60), vy: rnd(-90, -10), g: 520, rot: rnd(0, TAU), vr: rnd(-6, 6), d: rnd(.35, .6), r: rnd(3, 5.5) }); }
        function kill(e) {
          if (e.dead) return; e.dead = .0001; kills++; const wasFrozen = e.frozen > 0;
          if (wasFrozen) { const n = [8, 13, 19][CFG.fx - 1] * (e.k === 'chief' ? 1.6 : 1); for (let i = 0; i < n; i++) { const a = rnd(0, TAU), sp = rnd(120, 330); addPart({ k: 'shard', x: e.x + rnd(-12, 12) * e.sc, y: e.y - rnd(8, 66) * e.sc, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * .7 - 160, g: 760, rot: rnd(0, TAU), vr: rnd(-12, 12), d: rnd(.5, .9), r: rnd(3.5, 7.5) * (e.k === 'chief' ? 1.4 : 1), big: true }); }
            decals.push({ x: e.x, y: e.y + 2, r: 34 * e.sc, t: 0, d: 1.2, k: 'ring' }); e.shatter = true; }
          else { const n = [3, 5, 7][CFG.fx - 1]; for (let i = 0; i < n; i++) addPart({ k: 'puff', x: e.x + rnd(-10, 10), y: e.y - rnd(8, 40) * e.sc, vx: rnd(-50, 50), vy: rnd(-70, -10), d: rnd(.35, .6), r: rnd(6, 10) }); }
          if (e.k === 'chief') pops.push({ x: e.x, y: e.y - 110, t: 0, d: 1.2, s: '해골 족장 처치!' });
        }
        function update(dt) {
          gT += dt;
          readInput();
          if (over) { blades.length = 0; P.castT = 99; P.sl.length = 0; P.ctr = 0; }   // 끝나기 직전 0.4초는 정지(새로 안 나옴)
          // 이동(좌스틱) — 조준(우스틱)과 별개. 우스틱을 안 쓰면 잠깐 뒤 이동 방향을 바라본다
          const walking = !over && IN.mvm > 0;
          if (walking && !IN.cast && P.castT >= 99 && gT - IN.aimAt > .9) { IN.ax = IN.mvx; IN.ay = IN.mvy; }
          if (walking) { const sp = 150 * IN.mvm * (P.ctr > 0 ? .5 : P.castT < 99 ? .6 : 1); P.x = clamp(P.x + IN.mvx * sp * dt, 46, LW - 46); P.y = clamp(P.y + IN.mvy * sp * dt * .85, 120, LH - 44); }
          P.walk += ((walking ? 1 : 0) - P.walk) * Math.min(1, dt * 10);
          if (P.castT >= 99) P.face = IN.ax >= 0 ? 1 : -1;   // 휘두르는 동안은 보는 방향 고정
          if (P.castT < 99) P.castT += dt;
          P.cd -= dt; P.lunge = Math.max(0, P.lunge - dt * 60); P.hurtT = Math.max(0, P.hurtT - dt);
          P.ctr = Math.max(0, P.ctr - dt); P.ctrCd = Math.max(0, P.ctrCd - dt); P.ctrBlock = Math.max(0, P.ctrBlock - dt);
          P.guardK += ((P.ctr > 0 ? 1 : 0) - P.guardK) * Math.min(1, dt * 16);
          const canAct = P.castT >= 99 || P.castT > castDur() * .6;
          if (IN.guard && !over && P.ctrCd <= 0 && P.ctr <= 0 && canAct) { P.ctr = .6; P.ctrCd = 1.4; P.castT = 99; P.sl.length = 0; }
          if (!over && P.ctr <= 0 && P.cd <= 0) { const held = [IN.castF && 'frost', IN.castFire && 'fire', IN.castDual && 'dual'].filter(Boolean); if (held.length) startCast(held[(held.indexOf(P.skill) + 1) % held.length]); }
          if (!P.fired && P.castT >= castDur() * (.22 + .30 * .45)) { P.fired = true; fireBlades(); }
          if (P.castT >= castDur() + .05 && P.castT < 98) P.castT = 99;
          for (const q of P.sl) q.t += dt;
          if (P.hit2 > 0) { P.hit2 -= dt; if (P.hit2 <= 0) dualHit(); }
          P.life = Math.min(1, P.life + .02 * dt);
          // 스폰
          if (!over) spawnAcc += dt * CFG.spawn; while (spawnAcc >= 1) { spawnAcc -= 1; if (enemies.filter(e => !e.dead).length < 34) spawn(pick(['zom', 'zom', 'zom', 'ske', 'ske', 'bat', 'bat'])); }
          if (!over) eliteAcc += dt; if (eliteAcc > 22) { eliteAcc = 0; if (!enemies.some(e => e.k === 'chief' && !e.dead)) spawn('chief'); }
          // 검기
          for (let bi = blades.length - 1; bi >= 0; bi--) { const b = blades[bi]; curKind = b.kind; b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.tt += dt;
            if (b.tt > .028) { b.tt = 0; b.tr.push({ x: b.x, y: b.y, t: 0 }); if (b.tr.length > [2, 4, 6][CFG.fx - 1]) b.tr.shift(); }
            b.tr.forEach(q => q.t += dt);
            if (b.t > .05 && Math.random() < dt * [14, 26, 40][CFG.fx - 1]) addPart({ k: 'mote', x: b.x - b.vx * .02 + rnd(-8, 8), y: b.y + rnd(-14, 14), vx: rnd(-30, 30), vy: rnd(-30, 30), d: rnd(.25, .45), r: rnd(1.4, 2.4) });
            for (const e of enemies) { if (e.dead || b.hit.has(e) || e.t < .35) continue; const ex = e.x, ey = e.y - (e.k === 'bat' ? 34 : 30 * e.sc); if (Math.hypot(ex - b.x, ey - b.y) < e.r * .9 + 30 * b.s) hitEnemy(e, b); }
            if (b.t > b.life || b.x < -80 || b.x > LW + 80 || b.y < -80 || b.y > LH + 80) blades.splice(bi, 1); }
          curKind = 'frost';
          // 적
          for (const e of enemies) {
            e.t += dt; e.hitT = Math.max(0, e.hitT - dt); e.imm = Math.max(0, e.imm - dt);
            if (e.dead) { e.dead += dt; continue; }
            if (over) continue;
            if (e.frozen > 0) { e.frozen -= dt; if (e.frozen <= 0) { addIce(e, 3); } }
            if (e.burn > 0) { e.burn -= dt; e.hp -= .55 * dt; if (Math.random() < dt * [3, 5, 8][CFG.fx - 1]) addPart({ k: 'ember', x: e.x + rnd(-9, 9) * e.sc, y: e.y - rnd(14, 52) * e.sc, vx: rnd(-14, 14), vy: rnd(-60, -30), d: rnd(.3, .5), r: rnd(1.8, 2.8) }); if (e.hp <= 0) { kill(e); continue; } }
            if (e.chill > 0) { e.chillT -= dt; if (e.chillT <= 0) { e.chill--; e.chillT = 1.2; } }
            e.kx *= Math.pow(.0008, dt); e.ky *= Math.pow(.0008, dt); e.x += e.kx * dt * 6; e.y += e.ky * dt * 6;
            const dx = P.x - e.x, dy = P.y - e.y, d = Math.hypot(dx, dy) || 1; e.face = dx >= 0 ? 1 : -1;
            const stop = 40 + e.r * .6;
            if (e.t < .45 || e.frozen > 0) { e.atk = Math.max(e.atk, .3); continue; }
            const slow = 1 - Math.min(.55, e.chill * .17);
            if (d > stop) { let vx = dx / d, vy = dy / d; if (e.k === 'bat') { const z = Math.sin(e.t * 5 + e.ph) * .9; const px = -vy, py = vx; vx += px * z; vy += py * z; } const m = Math.hypot(vx, vy) || 1; e.x += vx / m * e.sp * slow * dt; e.y += vy / m * e.sp * slow * dt * .85; e.windT = 0; }
            else { e.atk -= dt; if (e.atk < .3) e.windT = clamp(1 - e.atk / .3, 0, 1); if (e.atk <= 0) { e.atk = rnd(1.0, 1.5) / (e.k === 'chief' ? 1.1 : 1); e.windT = 0; if (P.ctr > 0) parry(e); else if (P.ctrBlock <= 0) hurtPlayer(KINDS[e.k].dmg, e); } }
          }
          // 겹침 방지
          const live = enemies.filter(e => !e.dead);
          for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) { const a = live[i], b = live[j]; if (a.t < .45 || b.t < .45) continue; const dx = b.x - a.x, dy = (b.y - a.y) * 1.3, d = Math.hypot(dx, dy) || .01, min = (a.r + b.r) * .72; if (d < min) { const push = (min - d) * .5 * Math.min(1, dt * 12) / d; if (a.frozen <= 0) { a.x -= dx * push; a.y -= dy * push / 1.3; } if (b.frozen <= 0) { b.x += dx * push; b.y += dy * push / 1.3; } } }
          // 사망 정리(파쇄는 즉시, 일반은 연출 후)
          enemies = enemies.filter(e => !(e.dead && (e.shatter || e.dead > .3)));
          // 입자
          for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.t += dt; if (p.t >= p.d) { parts.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; if (p.g) p.vy += p.g * dt; else { p.vx *= Math.pow(.2, dt); p.vy *= Math.pow(.2, dt); } if (p.vr) p.rot += p.vr * dt; }
          for (let i = decals.length - 1; i >= 0; i--) { decals[i].t += dt; if (decals[i].t > decals[i].d) decals.splice(i, 1); }
          for (let i = pops.length - 1; i >= 0; i--) { pops[i].t += dt; if (pops[i].t > pops[i].d) pops.splice(i, 1); }
          flaskT = Math.max(0, flaskT - dt);
        }
        function hurtPlayer(d, e) {
          buzz();
          P.life -= d; P.hurtT = .28; P.kx = 0;
          if (P.life <= 0) { P.life = 1; flaskT = 1.1; pops.push({ x: P.x, y: P.y - 120, t: 0, d: 1.2, s: '생명력 영약!' }); for (const q of enemies) if (!q.dead && Math.hypot(q.x - P.x, q.y - P.y) < 130) { q.kx += (q.x - P.x) * 1.2; q.ky += (q.y - P.y) * 1.2; q.atk = 1.5; } }
        }

        /* ───────── 렌더 ───────── */
        function drawGroundFX(c) {
          // 조준 표시(바닥)
          const a = Math.atan2(IN.ay, IN.ax), pul = .5 + .5 * Math.sin(gT * 5), warm = IN.castFire && !IN.castF, AC = warm ? '255,200,130' : '160,225,250';
          c.save(); c.translate(P.x, P.y + 4); c.scale(1, .62); c.strokeStyle = 'rgba(150,215,240,.20)'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 74, 0, TAU); c.stroke(); c.lineWidth = 1.2; c.beginPath(); c.arc(0, 0, 62, 0, TAU); c.stroke();
          for (let i = 0; i < 12; i++) { const q = i * TAU / 12 + gT * .05; c.beginPath(); c.moveTo(Math.cos(q) * 62, Math.sin(q) * 62); c.lineTo(Math.cos(q) * 74, Math.sin(q) * 74); c.stroke(); } c.restore();
          c.save(); c.translate(P.x, P.y + 2);
          const ex = Math.cos(a) * 178, ey = Math.sin(a) * 178 * .86;
          const gr = c.createLinearGradient(0, 0, ex, ey); gr.addColorStop(0, `rgba(${AC},0)`); gr.addColorStop(.35, `rgba(${AC},.11)`); gr.addColorStop(1, `rgba(${AC},0)`);
          const spread = .22; c.fillStyle = gr; c.beginPath(); c.moveTo(0, 0);
          for (const s of [-1, 1]) { const aa = a + s * spread; c.lineTo(Math.cos(aa) * 200, Math.sin(aa) * 200 * .86); } c.closePath(); c.fill();
          // 셰브론
          const cx = Math.cos(a) * 112, cy = Math.sin(a) * 112 * .86; c.translate(cx, cy); c.rotate(Math.atan2(Math.sin(a) * .86, Math.cos(a))); c.globalAlpha = .55 + .25 * pul; c.strokeStyle = warm ? '#ffd9a8' : '#bfeaff'; c.lineWidth = 3; c.lineCap = 'round'; c.lineJoin = 'round';
          c.beginPath(); c.moveTo(-6, -9); c.lineTo(5, 0); c.lineTo(-6, 9); c.stroke(); c.globalAlpha = .28; c.beginPath(); c.moveTo(-18, -9); c.lineTo(-7, 0); c.lineTo(-18, 9); c.stroke(); c.restore();
          if (P.guardK > .05) { c.save(); c.translate(P.x, P.y - 10); c.globalAlpha = P.guardK * (.6 + .2 * Math.sin(gT * 22)); c.strokeStyle = '#ffe3a0'; c.lineWidth = 3.2; c.lineCap = 'round'; c.beginPath(); c.ellipse(0, 0, 56, 40, 0, a - .95, a + .95); c.stroke(); c.globalAlpha *= .5; c.lineWidth = 1.6; c.beginPath(); c.ellipse(0, 0, 64, 46, 0, a - .7, a + .7); c.stroke(); c.restore(); }
          // 얼음 자국
          for (const e of enemies) if (e.frozen > 0 && !e.dead) { c.fillStyle = `rgba(200,238,255,${.25 * clamp(e.frozen / .4, 0, 1)})`; c.beginPath(); c.ellipse(e.x, e.y + 2, 30 * e.sc, 11 * e.sc, 0, 0, TAU); c.fill(); }
          for (const d of decals) { const k = d.t / d.d; c.strokeStyle = `rgba(${d.col || '210,242,255'},${.55 * (1 - k)})`; c.lineWidth = 3 * (1 - k); c.beginPath(); c.ellipse(d.x, d.y, d.r * (.4 + eOut(k)), d.r * (.4 + eOut(k)) * .45, 0, 0, TAU); c.stroke(); }
        }
        function drawShadow(c, x, y, r, a = .38) { c.fillStyle = `rgba(0,0,0,${a})`; c.beginPath(); c.ellipse(x, y + 2, r, r * .36, 0, 0, TAU); c.fill(); }
        function drawParts(c) {
          for (const p of parts) { const k = p.t / p.d, al = 1 - k;
            if (p.k === 'spark') { c.fillStyle = `rgba(${p.rgb || '235,250,255'},${al})`; c.save(); c.translate(p.x, p.y); c.rotate(Math.PI / 4); const r = p.r * (1 - k * .5); c.fillRect(-r / 2, -r / 2, r, r); c.restore(); }
            else if (p.k === 'ember') { c.fillStyle = `rgba(255,${150 + (1 - al) * 40 | 0},70,${al * .85})`; c.beginPath(); c.arc(p.x, p.y, p.r * (1 - k * .5), 0, TAU); c.fill(); }
            else if (p.k === 'mote') { c.fillStyle = `rgba(${p.rgb || '200,240,255'},${al * .8})`; c.beginPath(); c.arc(p.x, p.y, p.r * (1 - k * .4), 0, TAU); c.fill(); }
            else if (p.k === 'puff') { c.fillStyle = `rgba(210,215,225,${al * .5})`; c.beginPath(); c.arc(p.x, p.y, p.r * (.6 + k * .9), 0, TAU); c.fill(); }
            else if (p.k === 'shard') { c.save(); c.translate(p.x, p.y); c.rotate(p.rot); const r = p.r; c.globalAlpha = Math.min(1, al * 1.6); c.fillStyle = p.big ? 'rgba(190,232,255,.9)' : 'rgba(205,240,255,.85)'; c.strokeStyle = 'rgba(245,252,255,.95)'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(0, -r * 1.5); c.lineTo(r * .8, 0); c.lineTo(0, r * 1.1); c.lineTo(-r * .7, 0); c.closePath(); c.fill(); c.stroke(); c.restore(); } }
        }
        function drawHUD(c) {
          c.setTransform(DPR, 0, 0, DPR, 0, 0);
          // 생명력 구슬
          const r = clamp(H * .092, 26, 46), cx = r + 12, cy = H - r - 10;
          c.save(); c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.fillStyle = '#12090b'; c.fill(); c.clip();
          const lv = cy + r - 2 * r * clamp(P.life, 0, 1), wv = Math.sin(gT * 2.2) * 2.5;
          const lg = c.createLinearGradient(0, cy - r, 0, cy + r); lg.addColorStop(0, '#e1414a'); lg.addColorStop(1, '#6b0f1b'); c.fillStyle = lg; c.beginPath(); c.moveTo(cx - r, lv); for (let x = -r; x <= r; x += 6) c.lineTo(cx + x, lv + Math.sin(x * .12 + gT * 2.2) * 2.4 + wv * .2); c.lineTo(cx + r, cy + r); c.lineTo(cx - r, cy + r); c.closePath(); c.fill();
          c.fillStyle = 'rgba(255,255,255,.2)'; c.beginPath(); c.ellipse(cx - r * .32, cy - r * .42, r * .3, r * .15, -.6, 0, TAU); c.fill();
          if (flaskT > 0) { c.fillStyle = `rgba(255,255,255,${flaskT * .5})`; c.fillRect(cx - r, cy - r, r * 2, r * 2); }
          c.restore();
          const rg = c.createLinearGradient(cx - r, cy - r, cx + r, cy + r); rg.addColorStop(0, '#caa261'); rg.addColorStop(.5, '#6e522c'); rg.addColorStop(1, '#2d2012');
          c.strokeStyle = rg; c.lineWidth = 7; c.beginPath(); c.arc(cx, cy, r + 2, 0, TAU); c.stroke(); c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 2; c.beginPath(); c.arc(cx, cy, r + 6, 0, TAU); c.stroke();
          // 스킬 슬롯 4개 (LB 반격 / LT 화염 / RT 빙결 / RB 쌍검)
          const sz = clamp(H * .12, 34, 48), gap = 15, y0 = H - sz - 8, x0 = W / 2 - (sz * 4 + gap * 3) / 2;
          const slot = (i, kind, key, label, c1, c2) => {
            const sx = x0 + i * (sz + gap);
            c.fillStyle = 'rgba(10,16,20,.8)'; c.strokeStyle = rg; c.lineWidth = 4; c.beginPath(); c.roundRect(sx, y0, sz, sz, 8); c.fill(); c.stroke();
            c.save(); c.beginPath(); c.roundRect(sx + 3, y0 + 3, sz - 6, sz - 6, 6); c.clip(); const ig = c.createLinearGradient(sx, y0, sx, y0 + sz); ig.addColorStop(0, c1); ig.addColorStop(1, c2); c.fillStyle = ig; c.fillRect(sx, y0, sz, sz);
            c.translate(sx + sz / 2, y0 + sz / 2);
            if (kind === 'counter') { c.strokeStyle = '#ffe3a0'; c.lineWidth = 2.4; c.beginPath(); c.arc(0, 0, sz * .3, 0, TAU); c.stroke(); c.strokeStyle = '#e4ebf5'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(-sz * .2, sz * .2); c.lineTo(sz * .2, -sz * .2); c.moveTo(sz * .2, sz * .2); c.lineTo(-sz * .2, -sz * .2); c.stroke(); }
            else if (kind === 'dual') { c.scale(.5, .5); drawCrescent(c, -4, -6, -.7, 1, 1, false, 'dual'); drawCrescent(c, -4, 6, .7, 1, 1, false, 'dual'); }
            else { c.translate(-2, 0); c.scale(.56, .56); drawCrescent(c, 0, 0, -.5, 1, 1, false, kind); }
            c.restore();
            const cdk = kind === 'counter' ? clamp(P.ctrCd / 1.4, 0, 1) : clamp(P.cd / (P.cdMax || CFG.rate), 0, 1);
            if (cdk > 0) { c.save(); c.beginPath(); c.roundRect(sx + 3, y0 + 3, sz - 6, sz - 6, 6); c.clip(); c.fillStyle = 'rgba(0,0,0,.55)'; c.beginPath(); c.moveTo(sx + sz / 2, y0 + sz / 2); c.arc(sx + sz / 2, y0 + sz / 2, sz, -Math.PI / 2, -Math.PI / 2 + TAU * cdk); c.closePath(); c.fill(); c.restore(); }
            c.fillStyle = '#e8f4fb'; c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 3; c.textAlign = 'center'; c.font = '800 10px system-ui'; c.strokeText(key, sx + sz - 11, y0 + sz - 5); c.fillText(key, sx + sz - 11, y0 + sz - 5);
            c.font = '700 9.5px system-ui'; c.fillStyle = { fire: '#ffd2a0', counter: '#ffe3a0', dual: '#e6edf9' }[kind] || '#bfe3f5'; c.strokeText(label, sx + sz / 2, y0 - 4); c.fillText(label, sx + sz / 2, y0 - 4);
          };
          slot(0, 'counter', 'LB', '반격', '#6a5320', '#2b200b'); slot(1, 'fire', 'LT', '화염 검기', '#7a3418', '#2e130b'); slot(2, 'frost', 'RT', '빙결 검기', '#2c5d78', '#122b3a'); slot(3, 'dual', 'RB', '쌍검 휘두르기', '#4a5568', '#1c222b');
          // 남은 시간 막대 + 처치 수
          const tk = clamp(modeT / MODE, 0, 1); c.fillStyle = 'rgba(0,0,0,.5)'; c.fillRect(0, 0, W, 5); c.fillStyle = tk > .25 ? '#7cc8ee' : '#e8795a'; c.fillRect(0, 0, W * tk, 5);
          const hs = `처치 ${kills}   ❄ ${modeT.toFixed(1)}s`; c.font = '800 13px system-ui'; c.fillStyle = '#f3e9c9'; c.textAlign = 'center'; c.lineWidth = 3; c.strokeStyle = 'rgba(0,0,0,.7)'; c.strokeText(hs, W / 2, 24); c.fillText(hs, W / 2, 24);
        }
        function render() {
          g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(ground, 0, 0);
          g.setTransform(DPR * S, 0, 0, DPR * S, 0, 0);
          drawGroundFX(g);
          // 그림자
          for (const e of enemies) if (!e.dead || !e.shatter) drawShadow(g, e.x, e.y, (e.k === 'bat' ? 15 : 20) * e.sc * (e.t < .45 ? eOut(e.t / .45) : 1), e.dead ? .38 * (1 - e.dead / .28) : .38);
          drawShadow(g, P.x, P.y, 25, .42);
          // 깊이 정렬
          const list = enemies.map(e => ({ y: e.y, e })); list.push({ y: P.y, p: 1 }); list.sort((a, b) => a.y - b.y);
          for (const it of list) { if (it.p) drawPlayer(g); else if (!(it.e.dead && it.e.shatter)) drawEnemy(g, it.e); }
          drawSlash(g);
          // 검기
          for (const b of blades) { b.tr.forEach((q, i) => drawCrescent(g, q.x, q.y, b.a, b.s * (.7 + .2 * i / b.tr.length), (1 - q.t / .12) * .25 * ((i + 1) / b.tr.length), false, b.kind)); const fadeK = clamp((b.life - b.t) / .15, 0, 1); drawCrescent(g, b.x, b.y, b.a, b.s * (.7 + .3 * eOut(clamp(b.t / .08, 0, 1))), fadeK, true, b.kind); }
          drawParts(g);
          // 말풍선(처치 문구 등)
          for (const p of pops) { const k = p.t / p.d; g.globalAlpha = 1 - clamp((k - .6) / .4, 0, 1); g.font = '800 17px system-ui'; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = 'rgba(10,10,20,.85)'; g.fillStyle = '#ffe9a8'; g.strokeText(p.s, p.x, p.y - k * 24); g.fillText(p.s, p.x, p.y - k * 24); g.globalAlpha = 1; }
          // 공격 예고 '!'
          for (const e of enemies) if (!e.dead && e.windT > .35 && e.frozen <= 0) { const x = e.x, y = e.y - (e.k === 'bat' ? 58 : 100 * (e.sc > 1 ? 1.3 : 1)) - Math.sin(gT * 30) * 1.2; g.fillStyle = 'rgba(20,14,8,.85)'; g.beginPath(); g.arc(x, y, 8.6, 0, TAU); g.fill(); g.fillStyle = '#ffd25e'; g.beginPath(); g.arc(x, y, 7, 0, TAU); g.fill(); g.fillStyle = '#3a2208'; g.font = '900 12px system-ui'; g.textAlign = 'center'; g.fillText('!', x, y + 4.3); }
          // 정예 이름표 + 체력바
          for (const e of enemies) { if (e.dead || e.t < .45) continue; if (e.k === 'chief') { const w = 96, x = e.x - w / 2, y = e.y - 128; g.fillStyle = 'rgba(0,0,0,.7)'; g.beginPath(); g.roundRect(x - 2, y - 2, w + 4, 9, 4); g.fill(); g.fillStyle = '#e0b43a'; g.beginPath(); g.roundRect(x, y, w * clamp(e.hp / e.hpMax, 0, 1), 5, 3); g.fill(); g.font = '800 13px system-ui'; g.textAlign = 'center'; g.lineWidth = 3.4; g.strokeStyle = 'rgba(0,0,0,.85)'; g.fillStyle = '#f6d86a'; g.strokeText(KINDS.chief.name, e.x, y - 6); g.fillText(KINDS.chief.name, e.x, y - 6); g.strokeStyle = 'rgba(240,200,70,.55)'; g.lineWidth = 2; g.beginPath(); g.ellipse(e.x, e.y + 2, 44, 16, 0, 0, TAU); g.stroke(); }
            else if (e.hp < e.hpMax) { const w = 34, x = e.x - w / 2, y = e.y - (e.k === 'bat' ? 66 : 82); g.fillStyle = 'rgba(0,0,0,.65)'; g.beginPath(); g.roundRect(x - 1.5, y - 1.5, w + 3, 6, 3); g.fill(); g.fillStyle = '#d9473f'; g.beginPath(); g.roundRect(x, y, w * clamp(e.hp / e.hpMax, 0, 1), 3, 2); g.fill(); } }
          drawHUD(g);
        }
        function initGame() { modeT = MODE; over = false; overT = 0; P.x = LW / 2; P.y = LH * .56; P.walk = 0; enemies = []; blades = []; parts = []; decals = []; pops = []; kills = 0; P.life = 1; spawnAcc = 0; eliteAcc = 0; P.castT = 99; P.sl.length = 0; P.ctr = P.ctrCd = P.ctrBlock = P.guardK = P.hit2 = 0; for (let i = 0; i < 4; i++) { const e = spawn(pick(['zom', 'ske', 'zom', 'bat'])); e.t = .2 * i; } }

        function loop(ts) {
            if (!st.on || !g) return; rafId = requestAnimationFrame(loop);
            const dt = Math.max(0, Math.min(.05, (ts - lastT) / 1000 || 0)); lastT = ts;   // (첫 프레임 타임스탬프가 activate 시각보다 앞설 수 있어 음수 방지)
            const left = st.endAt - Date.now(); modeT = Math.max(0, left / 1000); over = left <= 400;
            update(dt); render();
        }
        const dbgApi = { get P() { return P; }, get enemies() { return enemies; }, get blades() { return blades; }, IN, CFG, spawn, update, render, parry, dualHit, initGame };   // 테스트용
        return { feed, stop, hooks, get on() { return st.on; }, get armed() { return st.armedUntil > Date.now(); }, log: () => LOG.slice(), debug: dbgApi,
            state: () => ({ kills, enemies: enemies.length, blades: blades.length, life: P.life, skill: P.skill, passes: st.passes.length, zone: st.zone, armed: st.armedUntil > Date.now(), on: st.on, parts: parts.length, shield: shield, t: +modeT.toFixed(1), px: Math.round(P.x), py: Math.round(P.y), ax: IN.ax, ay: IN.ay, mvm: IN.mvm, ctr: P.ctr, burning: enemies.filter(e => e.burn > 0).length }),
            MODE_MS, SW_PASSES, ARM_MS, HOLD_MS, MAX_P };
    })();
    if (nbFanfare) window.nbFanfare = nbFanfare;

    /* ============================================================
        SECTION 14. DualSense 햅틱 모듈 (WebHID) — 어댑티브 트리거 + 진동
       ------------------------------------------------------------
        · 크롬 게임패드 API(getGamepads)에는 어댑티브 트리거/DualSense 진동 제어가 없어서,
          WebHID(navigator.hid)로 패드에 '출력 리포트'를 직접 보낸다. (DualSense 테스트 페이지와 같은 방식)
        · USB 유선: 리포트 0x02 (패드가 선언한 길이, 보통 47바이트). 블루투스: 리포트 0x31 (77바이트, 끝에 CRC32) — 미검증.
        · 입력(R3/L3)은 게임패드 API(buttons[11]/[10])와 USB 입력 리포트 두 군데서 읽는다. 중복은 쿨다운으로 거른다.
        · 설정창: Alt+Q 대시보드 다크/라이트 버튼 오른쪽의 🎮 버튼(저장된 사용자명이 NB_DS_USERS 일 때만 보임) → 일일 업무 카드 자리에 뜬다. 탭: 진동·트리거 / 터치패드.
        · '트리거 적용'을 누르면 설정이 이 브라우저 localStorage(neubie_ds_cfg)에 저장되고, 이후 페이지를 열거나 USB를 다시 꽂을 때 설정창 없이 자동 적용된다.
          저장된 적이 없으면(= 한 번도 '적용'을 안 눌렀으면) 패드에 아무 신호도 보내지 않는다.
        · 비상 스위치: FEATURE_SWITCH.dsHaptics = false → 이 모듈은 설치되지 않는다(버튼·이벤트·타이머 모두 없음).
        · 콘솔 도구: nbDs.trigger('R'|'L', {type:'cont'|'section'|'ramp'|'zones'|'off', start, end, force, force2, zones:[10칸 0~8]}) / nbDs.raw('R', [11바이트])
                     nbDs.rumble(왼쪽0~255, 오른쪽0~255, ms) / nbDs.rumbleMode('both'|'v1'|'v2'|'chrome') / nbDs.off() / nbDs.status() / nbDs.diag()
       ============================================================ */
    (function dsHaptics() {
        if (!FEATURE_SWITCH.dsHaptics) return;
        if (window.top !== window) return;   // iframe 안에서는 동작하지 않는다(같은 패드를 여러 곳에서 동시에 제어하지 않도록)
        if (!navigator.hid) { console.info('[neubie-ds] 이 브라우저는 WebHID를 지원하지 않아 DualSense 햅틱을 쓰지 않습니다'); return; }
        // 같은 페이지에 이 모듈이 두 번 실행되면(스크립트가 중복 설치된 경우 등) 두 개가 같은 패드에 동시에 신호를 보내 서로 방해하므로, 먼저 뜬 쪽만 동작한다.
        const DE = document.documentElement, INST = Math.random().toString(36).slice(2, 7);
        if (DE.getAttribute('data-nb-ds-inst') || window.nbDs) { console.warn('[neubie-ds] 이 페이지에는 이미 DualSense 모듈이 실행 중입니다(중복 설치 의심) — 이 사본은 동작하지 않습니다'); DE.setAttribute('data-nb-ds-dup', INST); return; }
        DE.setAttribute('data-nb-ds-inst', INST);
        const ST = { opens: 0, closes: 0, hidConn: 0, hidDisc: 0, focusEv: 0, blurEv: 0, rel: 0, t0: Date.now() };   // 진단용 카운터(전송 내용은 바꾸지 않음)

        const VID = 0x054C, PIDS = [0x0CE6, 0x0DF2];   // DualSense, DualSense Edge
        const S = {
            dev: null, mode: null, outLen: 0, probed: false, log: [], seq: 0, q: Promise.resolve(),
            trig: { L: { type: 'off', start: 0, end: 255, force: 160, force2: 8 }, R: { type: 'off', start: 0, end: 255, force: 160, force2: 8 } },
            rumble: { left: 255, right: 255, ms: 300, onBtn: true, pat: 'simple', mode: 'both' },   // R3 진동 설정(+ 공통 mode). pat: simple/heart/rattle/taps · mode: both(호환 v1+v2)/v1/v2/chrome(크롬 표준 진동)
            saved: null,      // '적용'을 눌러 저장된 트리거 설정(자동 적용 대상). 편집만 하고 적용 안 한 값은 여기에 없다.
            l3: { left: 255, right: 255, ms: 300, onBtn: false, pat: 'simple' },   // L3 진동 설정(기본 꺼짐 — 설정창에서 '사용'을 켜면 동작)
            rumbleTimers: [], lastBtn: { L3: 0, R3: 0 }, padBtn: { L3: false, R3: false }, hidBtn: { L3: false, R3: false }, poll: null, trigActive: false, manualOff: false,
        };
        const OFF_TRIG = Object.freeze({ L: { type: 'off' }, R: { type: 'off' } });
        const LS_KEY = 'neubie_ds_cfg';
        const dup = o => JSON.parse(JSON.stringify(o));
        const VIB_PATS = ['simple', 'heart', 'rattle', 'taps'];
        function loadCfg() {
            try {
                const c = JSON.parse(localStorage.getItem(LS_KEY) || 'null'); if (!c || typeof c !== 'object') return;
                if (c.trig) {
                    ['L', 'R'].forEach(k => { const t = c.trig[k]; if (t && ['off', 'cont', 'section', 'ramp', 'zones', 'raw'].includes(t.type)) Object.assign(S.trig[k], dup(t)); });
                    S.saved = dup(S.trig);
                }
                if (c.rumble) {
                    ['left', 'right'].forEach(k => { if (Number.isFinite(+c.rumble[k])) S.rumble[k] = clamp(+c.rumble[k], 0, 255); });
                    if (Number.isFinite(+c.rumble.ms)) S.rumble.ms = clamp(+c.rumble.ms, 20, 3000);
                    if (typeof c.rumble.onBtn === 'boolean') S.rumble.onBtn = c.rumble.onBtn;
                    if (['both', 'v1', 'v2', 'chrome'].includes(c.rumble.mode)) S.rumble.mode = c.rumble.mode;
                    if (VIB_PATS.includes(c.rumble.pat)) S.rumble.pat = c.rumble.pat;
                }
                if (c.l3) {
                    ['left', 'right'].forEach(k => { if (Number.isFinite(+c.l3[k])) S.l3[k] = clamp(+c.l3[k], 0, 255); });
                    if (Number.isFinite(+c.l3.ms)) S.l3.ms = clamp(+c.l3.ms, 20, 3000);
                    if (typeof c.l3.onBtn === 'boolean') S.l3.onBtn = c.l3.onBtn;
                    if (VIB_PATS.includes(c.l3.pat)) S.l3.pat = c.l3.pat;
                }
            } catch (e) { /* 저장값이 깨졌으면 기본값 */ }
        }
        function saveCfg() { try { localStorage.setItem(LS_KEY, JSON.stringify({ v: 1, trig: S.saved || dup(OFF_TRIG), rumble: S.rumble, l3: S.l3 })); } catch (e) {} }

        // ── CRC32 (블루투스 리포트용, zlib과 같은 다항식) ──
        const CRC_T = (() => { const t = new Uint32Array(256); for (let i = 0; i < 256; i++) { let c = i; for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1); t[i] = c >>> 0; } return t; })();
        function crc32(bytes, seed) {
            let c = 0xFFFFFFFF;
            for (let i = 0; i < bytes.length; i++) c = CRC_T[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
            return (~c) >>> 0;
        }

        const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v | 0));
        loadCfg();
        // 트리거 효과 11바이트(모드 1 + 파라미터 10). type: off / cont(연속 저항) / section(구간 저항)
        function effectBytes(e) {
            const b = new Uint8Array(11);
            if (e.type === 'cont') { b[0] = 0x01; b[1] = clamp(e.start, 0, 255); b[2] = clamp(e.force, 0, 255); }
            else if (e.type === 'section') { b[0] = 0x02; b[1] = clamp(e.start, 0, 255); b[2] = clamp(e.end, 0, 255); b[3] = clamp(e.force, 0, 255); }
            else if (e.type === 'ramp' || e.type === 'zones') {
                // 모드 0x21(구간별 세기): 트리거 행정을 10구간(0=손 뗀 상태 쪽 ~ 9=끝까지)으로 나눠 구간마다 세기 0~8을 따로 준다.
                // ramp: 시작구간~끝구간 사이를 시작세기→끝세기로 직선 증가, 끝구간 이후는 끝세기 유지. zones: 10개 배열을 그대로 사용.
                const z = new Array(10).fill(0);
                if (e.type === 'zones') { for (let i = 0; i < 10; i++) z[i] = clamp((e.zones || [])[i] || 0, 0, 8); }
                else {
                    const a = clamp(e.start, 0, 9), c = clamp(e.end, 0, 9), s0 = clamp(e.force, 1, 8), s1 = clamp(e.force2 == null ? 8 : e.force2, 1, 8), hi = Math.max(a, c);
                    for (let i = a; i < 10; i++) z[i] = i >= hi ? s1 : Math.round(s0 + (s1 - s0) * (i - a) / Math.max(1, hi - a));
                }
                let mask = 0, str = 0;
                for (let i = 0; i < 10; i++) if (z[i] > 0) { mask |= (1 << i); str |= ((z[i] - 1) & 7) << (3 * i); }
                b[0] = 0x21; b[1] = mask & 0xFF; b[2] = (mask >> 8) & 0xFF;
                b[3] = str & 0xFF; b[4] = (str >>> 8) & 0xFF; b[5] = (str >>> 16) & 0xFF; b[6] = (str >>> 24) & 0xFF;
            }
            else if (e.type === 'raw') { for (let i = 0; i < 11; i++) b[i] = clamp(e.bytes[i] || 0, 0, 255); }
            return b;
        }

        // 공통 출력(47바이트): valid_flag로 '이번에 바꿀 항목'만 지정 → 진동만 보낼 때 트리거 효과는 그대로 유지된다
        function buildCommon(parts) {
            const c = new Uint8Array(47);
            if (parts.rumble) {
                // 펌웨어마다 진동 명령 형식이 달라 세 가지를 지원한다(약하게 느껴지면 설정창 '방식'을 바꿔 비교).
                //  both: 호환 진동 v1+v2 비트를 모두 켬 · v1: 구형 방식(비트0+1) · v2: 신형 펌웨어 방식(햅틱 선택 + flag2 비트2)
                const m = S.rumble.mode;
                if (m !== 'v2') c[0] |= 0x01;   // COMPATIBLE_VIBRATION
                c[0] |= 0x02;                   // HAPTICS_SELECT
                if (m !== 'v1') c[38] |= 0x04;  // COMPATIBLE_VIBRATION2 (신형 펌웨어)
                c[2] = clamp(parts.rumble.right, 0, 255);   // 오른쪽(작은/고주파) 모터
                c[3] = clamp(parts.rumble.left, 0, 255);    // 왼쪽(큰/저주파) 모터
            }
            if (parts.led) {               // 라이트바(터치패드 둘레) RGB — 고정색 1회 전송용
                c[1] |= 0x04;              // LIGHTBAR_CONTROL_ENABLE
                c[44] = clamp(parts.led.r, 0, 255); c[45] = clamp(parts.led.g, 0, 255); c[46] = clamp(parts.led.b, 0, 255);
            }
            if (parts.ledSetup) { c[38] |= 0x02; c[41] = 0x02; }   // LIGHTBAR_SETUP(기본 파란 불 끄기) — 색과 같은 리포트로 함께 보낸다
            if (parts.trig) {
                const TG = parts.trig === true ? S.trig : parts.trig;   // true=화면 편집값, 객체=지정한 설정(저장값/전부 끄기)
                c[0] |= 0x0C;      // RIGHT_TRIGGER_EFFECT | LEFT_TRIGGER_EFFECT
                c.set(effectBytes(TG.R), 10);
                c.set(effectBytes(TG.L), 21);
            }
            return c;
        }
        function frame(parts) {   // → { id, data }
            const common = buildCommon(parts);
            if (S.mode === 'bt') {
                const d = new Uint8Array(77);
                S.seq = (S.seq + 1) & 0x0F;
                d[0] = S.seq << 4; d[1] = 0x10;
                d.set(common, 2);
                const crcIn = new Uint8Array(2 + 73); crcIn[0] = 0xA2; crcIn[1] = 0x31; crcIn.set(d.subarray(0, 73), 2);
                const crc = crc32(crcIn);
                d[73] = crc & 0xFF; d[74] = (crc >>> 8) & 0xFF; d[75] = (crc >>> 16) & 0xFF; d[76] = (crc >>> 24) & 0xFF;
                return { id: 0x31, data: d };
            }
            // USB: 길이는 패드가 선언한 값에 정확히 맞춘다(윈도우 크롬은 다르면 'Failed to write the report'). 선언을 못 읽으면 47.
            const d = new Uint8Array(S.outLen || 47); d.set(common.subarray(0, d.length), 0);
            return { id: 0x02, data: d };
        }
        window.__nbDsFrame = frame;   // 단위 테스트용(읽기만)

        // sendReport는 겹쳐 부르면 실패할 수 있어 한 줄로 세워서 보낸다
        function send(parts, quiet) {   // quiet=true: 성공은 진단 기록에 남기지 않음(자주 보내는 것)
            const dev = S.dev;
            if (!dev || !dev.opened || !S.mode) return Promise.resolve(false);
            S.q = S.q.then(() => txOnce(dev, frame(parts), quiet));
            return S.q;
        }
        // 전송 기록(진단용) + USB 쓰기 실패 시 리포트 길이를 바꿔가며 자동 재시도(성공한 길이는 기억)
        const errTxt = e => ((e && e.name) ? e.name + ': ' : '') + ((e && e.message) || e);
        function logTx(t) { S.log.push(new Date().toLocaleTimeString('ko-KR', { hour12: false }) + ' ' + t); if (S.log.length > 14) S.log.shift(); }
        async function txOnce(dev, f, quiet) {
            try { await dev.sendReport(f.id, f.data); if (!quiet) logTx('OK  id=0x' + f.id.toString(16) + ' len=' + f.data.length); return true; }
            catch (e) {
                logTx('FAIL id=0x' + f.id.toString(16) + ' len=' + f.data.length + ' ' + errTxt(e));
                if (S.mode !== 'usb' || S.probed) { setStatus('전송 실패: ' + errTxt(e), true); return false; }
                S.probed = true;   // 연결당 한 번만 탐색
                const tried = [f.data.length];
                for (const L of [47, 63, 62, 48, 64, 32]) {
                    if (tried.includes(L)) continue; tried.push(L);
                    const d = new Uint8Array(L); d.set(f.data.subarray(0, Math.min(L, f.data.length)));
                    try { await dev.sendReport(0x02, d); S.outLen = L; logTx('OK  (길이 보정) id=0x2 len=' + L); setStatus('연결됨 · USB · 리포트 길이를 ' + L + '바이트로 자동 보정함'); return true; }
                    catch (e2) { logTx('FAIL (재시도) len=' + L + ' ' + errTxt(e2)); }
                }
                setStatus('전송 실패(길이 ' + tried.join('/') + ' 모두): ' + errTxt(e) + ' — 「진단」 내용을 알려주세요', true);
                return false;
            }
        }
        function statLine() {
            const now = Date.now();
            return '통계: 열기 ' + ST.opens + ' 닫기 ' + ST.closes + ' · HID connect ' + ST.hidConn + ' disconnect ' + ST.hidDisc + ' · 터치패드 x=' + TP.x + ' y=' + TP.y + ' 클릭 ' + TP.n + '회(' + (TP.zone || '-') + ')' + ' · 창 focus ' + ST.focusEv + ' blur ' + ST.blurEv + ' · hasFocus=' + document.hasFocus() + ' hidden=' + document.hidden + ' · 인스턴스 ' + INST + (DE.getAttribute('data-nb-ds-dup') ? ' (중복 사본 감지됨!)' : '') + ' · ' + location.host + ' · 경과 ' + Math.round((now - ST.t0) / 1000) + '초';
        }
        function describeDev(dev) {
            const sum = rs => (rs || []).map(r => '0x' + r.reportId.toString(16) + '=' + ((r.items || []).reduce((a, it) => a + (it.reportSize || 0) * (it.reportCount || 0), 0) >> 3) + 'B').join(' ');
            const cols = (dev && dev.collections || []).map((c, i) => `  #${i} usagePage=0x${(c.usagePage || 0).toString(16)} usage=0x${(c.usage || 0).toString(16)} 입력[${sum(c.inputReports)}] 출력[${sum(c.outputReports)}] 피처[${sum(c.featureReports)}]`);
            return ['제품: ' + (dev ? (dev.productName + ' vid=0x' + dev.vendorId.toString(16) + ' pid=0x' + dev.productId.toString(16) + ' opened=' + dev.opened) : '연결 없음'),
                '모드: ' + S.mode + ' / 사용 길이: ' + (S.outLen || '(미확인→47)') + ' / 자동보정 시도: ' + S.probed,
                '컬렉션:'].concat(cols, ['최근 전송 기록:'], S.log.map(x => '  ' + x), [statLine(), 'UA: ' + navigator.userAgent]).join('\n');
        }

        // '적용'/'끄기'는 패드에 보내는 동시에 이 브라우저에 저장한다 → 이후 자동 적용 대상
        function applyTriggers() { S.saved = dup(S.trig); saveCfg(); S.trigActive = ['L', 'R'].some(k => S.trig[k].type !== 'off'); return send({ trig: true }); }
        function triggersOff() { S.trig.L.type = 'off'; S.trig.R.type = 'off'; S.saved = dup(S.trig); saveCfg(); S.trigActive = false; return send({ trig: true }); }
        const sleep = ms => new Promise(r => setTimeout(r, ms));
        // 저장된 설정을 패드에 다시 보낸다(연결/재연결/탭 복귀 때). 저장된 적이 없거나 전부 '끄기'면 아무 것도 보내지 않는다.
        // 라이트바 고정색(네온 보라). 물리적으로 연결될 때마다 딱 1번만 보낸다(포커스 전환/재연결 때는 다시 보내지 않음 — 색은 패드에 그대로 남음).
        const LED_RGB = [176, 38, 255];
        async function applyLedOnce() {
            if (!FEATURE_SWITCH.dsLed || S.ledSent) return;
            if (await send({ ledSetup: true, led: { r: LED_RGB[0], g: LED_RGB[1], b: LED_RGB[2] } }, true)) S.ledSent = true;
        }
        async function applySaved() {
            let ok = true;
            await applyLedOnce();
            if (S.saved && ['L', 'R'].some(k => S.saved[k] && S.saved[k].type !== 'off')) {
                S.trigActive = true;
                ok = await send({ trig: S.saved });
                if (!ok) { await sleep(500); S.probed = false; ok = await send({ trig: S.saved }); }   // 막 꽂은 직후엔 첫 전송이 실패할 수 있어 한 번 더
            }
            return ok;
        }
        // 진동 패턴 → [좌, 우, 지속ms] 단계 목록 (좌=큰 모터, 우=작은 모터, 0/0은 쉼). 단계 최소 길이는 25ms.
        function patSteps(pat, L, R, ms) {
            const on = d => [L, R, d], off = d => [0, 0, d], rep = (arr, n) => { let o = []; for (let i = 0; i < n; i++) o = o.concat(arr); return o; };
            if (pat === 'heart') return rep([on(110), off(170)], 3).slice(0, -1);          // 쿵 · 쿵 · 쿵 (세 번)
            if (pat === 'rattle') return rep([on(30), off(25)], 10).slice(0, -1);          // 드르륵 — 짧고 빠른 연속 떨림(약 0.5초)
            if (pat === 'taps') return rep([on(70), off(90)], 4).slice(0, -1);             // 연타 — 톡·톡·톡·톡 네 번
            return [on(clamp(ms || 300, 20, 3000))];                                        // 단순 — 길이 ms 동안 한 번
        }
        function clearRumble() { S.rumbleTimers.forEach(clearTimeout); S.rumbleTimers = []; }
        if (nbFanfare) { nbFanfare.hooks.rumble = () => { if (S.dev && S.dev.opened) rumble(140, 140, 160, 'simple'); }; nbFanfare.hooks.shot = () => { if (S.dev && S.dev.opened) rumble(70, 70, 70, 'simple'); }; }   // 준비 완료 '징' / 발사 '톡'(약하고 짧게)   // 팡파레 모드 '준비 완료' 신호 — 패드가 짧게 징
        function rumble(left, right, ms, pat) {
            clearRumble();
            const steps = patSteps(pat || 'simple', clamp(left, 0, 255), clamp(right, 0, 255), ms || S.rumble.ms);
            const chrome = S.rumble.mode === 'chrome';
            const fire = (l, r, d) => {
                if (chrome) {   // 크롬이 직접 지원하는 표준 진동(vibrationActuator) — HID로 직접 보내지 않는다
                    if (!l && !r) return;
                    try {
                        const g = Array.from(navigator.getGamepads() || []).find(x => x && /054c|dualsense|wireless controller/i.test(x.id));
                        if (g && g.vibrationActuator && g.vibrationActuator.playEffect) g.vibrationActuator.playEffect('dual-rumble', { startDelay: 0, duration: d, weakMagnitude: r / 255, strongMagnitude: l / 255 });
                        else logTx('크롬 표준 진동 사용 불가(vibrationActuator 없음)');
                    } catch (e) { logTx('크롬 표준 진동 실패 ' + errTxt(e)); }
                } else send({ rumble: { left: l, right: r } });
            };
            let t = 0;
            steps.forEach(([l, r, d], i) => { if (t === 0) fire(l, r, d); else S.rumbleTimers.push(setTimeout(() => fire(l, r, d), t)); t += d; });
            if (!chrome) S.rumbleTimers.push(setTimeout(() => send({ rumble: { left: 0, right: 0 } }), t));   // 마지막에 반드시 정지
        }

        // ── 연결 ──
        async function openDevice(dev) {
            if (S.dev && S.dev !== dev) await closeDevice();
            if (!dev.opened) await dev.open();
            const ids = []; S.outLen = 0;
            (dev.collections || []).forEach(c => (c.outputReports || []).forEach(r => {
                ids.push(r.reportId);
                if (r.reportId === 0x02) { let bits = 0; (r.items || []).forEach(it => { bits += (it.reportSize || 0) * (it.reportCount || 0); }); if (bits >= 8) S.outLen = bits >> 3; }
            }));
            S.mode = ids.includes(0x31) ? 'bt' : (ids.includes(0x02) ? 'usb' : null);
            S.dev = dev; S.probed = false; ST.opens++;
            if (!S.mode) { setStatus('연결됨, 하지만 출력 리포트(0x02/0x31)를 찾지 못했습니다', true); return; }
            if (S.mode === 'bt') { try { await dev.receiveFeatureReport(0x05); } catch (e) { /* 이미 확장 모드일 수 있음 */ } }
            dev.addEventListener('inputreport', onInputReport);
            startPoll();
            setStatus('연결됨 · ' + (S.mode === 'usb' ? 'USB' : '블루투스(미검증)'));
            refreshUI();
        }
        // quiet=true: 신호 없이 연결만 놓는다(백그라운드 탭 전환용 — 패드에 이미 걸린 효과는 그대로 둔다)
        // quiet=false: 트리거 저항/진동을 먼저 끄고 놓는다(저장된 설정은 건드리지 않음)
        async function closeDevice(quiet, msg) {
            clearRumble();
            stopPoll();
            tpReset();   // 패드가 끊기면 터치패드 누름·버튼 선택 상태와 가리개를 남기지 않도록
            const dev = S.dev; if (dev) ST.closes++;
            if (dev) {
                try { dev.removeEventListener('inputreport', onInputReport); } catch (e) {}
                try { if (dev.opened) { if (!quiet) { if (S.trigActive) await send({ trig: OFF_TRIG }); await send({ rumble: { left: 0, right: 0 } }); } await dev.close(); } } catch (e) {}
            }
            S.dev = null; S.mode = null; if (!quiet) S.trigActive = false;
            setStatus(msg || '연결 안 됨'); refreshUI();
        }
        async function pick() {
            try {
                const ds = await navigator.hid.requestDevice({ filters: PIDS.map(p => ({ vendorId: VID, productId: p })) });
                if (ds && ds[0]) { S.manualOff = false; await openDevice(ds[0]); await applySaved(); stopWatch(); hideReconnectToast(); }
            } catch (e) { setStatus('연결 실패: ' + (e && e.message || e), true); }
        }
        // 이미 허용된 패드가 있으면 설정창 없이 자동 연결 + 저장된 설정 적용. 막 꽂은 직후엔 열기가 실패할 수 있어 몇 번 재시도.
        // 지금 이 창이 '사용자가 보고 있는(포커스된) 창'인가 — 다중 모니터링처럼 NCC 창이 여러 개 보여도 패드는 포커스된 창 하나만 제어한다
        const isActive = () => !document.hidden && document.hasFocus();
        let reconnTimer = null, watchTimer = null, toastDismissed = false;
        // 패드는 꽂혀 있는데(게임패드 API가 봄) 크롬이 이 사이트의 패드 접근 허용을 잊은 경우: 사용자 클릭이 있어야만 허용 창을 띄울 수 있으므로,
        // 설정창을 열 필요 없이 한 번 클릭으로 허용 창을 띄우는 작은 안내를 화면 왼쪽 아래에 띄운다(저장된 설정이 있을 때만).
        function showReconnectToast() {
            if (toastDismissed || document.getElementById('nb-ds-toast')) return;
            const t = document.createElement('div'); t.id = 'nb-ds-toast';
            t.style.cssText = 'position:fixed;left:16px;bottom:64px;z-index:2147483000;display:flex;align-items:center;gap:8px;background:#1f2937;color:#fff;border:1px solid #475569;border-radius:10px;padding:7px 10px;font:12px/1.3 Pretendard,system-ui,sans-serif;box-shadow:0 4px 18px rgba(0,0,0,.45);';
            const b = document.createElement('button'); b.type = 'button'; b.textContent = '🎮 DualSense 다시 연결';
            b.style.cssText = 'background:#0e7490;color:#fff;border:0;border-radius:7px;padding:5px 10px;cursor:pointer;font-size:12px;font-weight:700;';
            b.onclick = () => { pick(); };   // 클릭 안에서 바로 호출해야 크롬이 허용 창을 띄워 준다
            const x = document.createElement('button'); x.type = 'button'; x.textContent = '✕'; x.title = '이 페이지에서는 다시 안 띄움';
            x.style.cssText = 'background:transparent;color:#9ca3af;border:0;cursor:pointer;font-size:14px;padding:0 2px;';
            x.onclick = () => { toastDismissed = true; hideReconnectToast(); };
            t.append(b, x); (document.body || document.documentElement).appendChild(t);
        }
        function hideReconnectToast() { const t = document.getElementById('nb-ds-toast'); if (t) t.remove(); }
        const padSeen = () => { try { return Array.from(navigator.getGamepads() || []).some(g => g && /054c|dualsense|wireless controller/i.test(g.id)); } catch (e) { return false; } };
        async function autoConnect(tries) {
            clearTimeout(reconnTimer);
            if (document.hidden || S.manualOff || (S.dev && S.dev.opened)) return;
            if (!document.hasFocus()) { if (tries > 1) reconnTimer = setTimeout(() => autoConnect(tries - 1), 700); return; }   // 포커스가 없으면(다른 창) 잡지 않는다 — 막 로드된 직후엔 포커스 판정이 늦을 수 있어 몇 번 재확인
            const again = (why) => {
                logTx('자동연결 ' + why + ' (남은 시도 ' + (tries - 1) + ')');
                if (tries > 1) { reconnTimer = setTimeout(() => autoConnect(tries - 1), 700); return; }
                if (padSeen()) {
                    setStatus('패드는 보이지만 연결 권한이 없습니다 — 「DualSense 연결」을 한 번 눌러 허용해 주세요', true);
                    if (S.saved && ['L', 'R'].some(k => S.saved[k] && S.saved[k].type !== 'off')) showReconnectToast();
                }
            };
            try {
                const ds = await navigator.hid.getDevices();
                const d = ds.find(x => x.vendorId === VID && PIDS.includes(x.productId));
                if (!d) return again('허용된 패드가 목록에 없음');   // 막 꽂은 직후엔 목록에 늦게 나타날 수 있어 재시도
                await openDevice(d); await applySaved(); stopWatch(); hideReconnectToast(); logTx('자동연결 성공');
            } catch (e) {
                if (tries > 1) again('실패: ' + errTxt(e));
                else setStatus('자동 연결 실패(다른 탭/프로그램이 패드를 쓰는 중일 수 있음): ' + errTxt(e), true);
            }
        }
        // 'connect' 이벤트를 놓쳐도 되도록: 패드가 빠진 뒤에는 2초마다 '허용된 패드가 다시 보이는지'를 확인(로컬 조회뿐, 최대 5분, 연결되면 즉시 중단)
        function startWatch() {
            stopWatch(); let n = 0;
            watchTimer = setInterval(() => { if (++n > 150) return stopWatch(); if (!padSeen()) hideReconnectToast(); if (isActive() && !S.manualOff && !(S.dev && S.dev.opened)) autoConnect(1); }, 2000);
        }
        function stopWatch() { clearInterval(watchTimer); watchTimer = null; }

        // ── L3 / R3 입력 → 진동 (각각 따로 설정) ──
        function onBtn(which) {   // which: 'R3' | 'L3'
            const now = Date.now();
            if (now - S.lastBtn[which] < 300) return;   // 두 입력원(게임패드 API / HID 리포트)이 같은 클릭을 두 번 알려도 한 번만
            S.lastBtn[which] = now;
            const V = which === 'L3' ? S.l3 : S.rumble;
            if (V.onBtn) rumble(V.left, V.right, V.ms, V.pat);
        }
        // ── 터치패드(USB 입력 리포트): 손가락 좌표 + 클릭 → 구역(좌/중앙/우) ──
        // 입력 리포트(리포트ID 제외) 구조: [9] 버튼2(bit1 = 터치패드 클릭), [32..35] 손가락1, [36..39] 손가락2.
        // 손가락 4바이트: [0] bit7=1이면 접촉 없음(하위 7비트=ID) · x = [1] | ([2]&0x0F)<<8 (0~1919) · y = [2]>>4 | [3]<<4 (0~1079)
        // 클릭 구역: 우측(x ≥ 1280) = 누른 채로(홀드) □ △ ○ × 버튼을 누르면 그 칸의 문구를 복사 — 우클릭만 하면 아무 일도 없다,
        //            중앙 = 0.5초 이상 누르면 '관제 시작' 단축키(Ctrl+F8 키 이벤트, 개입 요청 목록 화면에서만), 좌측 = 현시각 담당자 현황 토스트(다중·서브·과학관·강남구 이름만, 5초).
        // 얼굴 버튼(USB 입력 리포트 [7] 상위 4비트): bit4 = □(네모) · bit5 = ×(엑스) · bit6 = ○(동그라미) · bit7 = △(세모). 복사는 '우측을 누른 채' 이 버튼이 새로 눌린 순간 한 번만 —
        // 복사된 뒤에는 어느 버튼을 먼저 떼든 상관없다. 우측을 누르는 동안(그리고 직후 0.4초)은 페이지가 읽는 게임패드 값에서 버튼 0~3 을 가려 NCC 쪽 단축키가 같이 눌리지 않게 한다.
        const TP = { click: false, x: -1, y: -1, lastAt: 0, n: 0, zone: '', cAt: 0, st: {}, last: null, rHold: false, face: 0, rT: 0, shT: 0, lastFace: null };   // cAt = 중앙 클릭을 누르기 시작한 시각(0 = 중앙 누름 아님/이미 실행함)
        const AUTOSTART_HOLD_MS = 500;
        // 구역(x 0~1919): 가로 3등분 — 좌 < 640 · 중앙 640~1279 · 우 ≥ 1280 (애매한 띠 없음).
        // 중앙은 오작동 비용이 커서 조건이 하나 더 있다: ① 손가락 하나일 때만 ② 처음 닿은 자리가 중앙 근처(여유 50px) ③ 0.5초 누르는 동안 위치가 중앙 근처(여유 50px)를 벗어나지 않을 때만.
        const TP_L = 640, TP_R = 1280, TP_C0 = 640, TP_C1 = 1279, TP_CS0 = 590, TP_CS1 = 1330;
        const tpZone = x => x < TP_L ? 'left' : x >= TP_R ? 'right' : 'center';
        function tpScan(d) {
            if (d.byteLength < 40) return;
            const fing = [null, null]; let ax = -1, ay = -1;
            for (let i = 0; i < 2; i++) {
                const o = 32 + i * 4, c = d.getUint8(o);
                if (c & 0x80) continue;   // 접촉 없음
                const x = d.getUint8(o + 1) | ((d.getUint8(o + 2) & 0x0F) << 8), y = (d.getUint8(o + 2) >> 4) | (d.getUint8(o + 3) << 4);
                fing[i] = { id: c & 0x7F, x, y };
                if (ax < 0) { ax = x; ay = y; }
            }
            if (ax >= 0) { TP.x = ax; TP.y = ay; TP.lastAt = Date.now(); }
            const live = fing.filter(Boolean);   // 손가락이 처음 닿은 x 를 기억(누르는 순간 손가락이 미끄러져도 '처음 의도한 자리'를 알 수 있게)
            for (const f of live) if (!(f.id in TP.st)) TP.st[f.id] = f.x;
            for (const k of Object.keys(TP.st)) if (!live.some(f => f.id === +k)) delete TP.st[k];
            const click = (d.getUint8(9) & 0x02) !== 0;
            if (click && !TP.click) {
                const x = ax >= 0 ? ax : (Date.now() - TP.lastAt < 500 ? TP.x : -1);   // 클릭 순간 접촉이 안 읽히면 직전 좌표(0.5초 이내)
                if (x >= 0) {
                    let z = tpZone(x);
                    if (z === 'center') { const x0 = ax >= 0 && fing[0] ? TP.st[fing[0].id] : undefined; if (live.length !== 1 || (x0 != null && (x0 < TP_CS0 || x0 > TP_CS1))) z = ''; }   // 손가락 둘이거나 처음 닿은 자리가 중앙이 아니면 중앙으로 안 침
                    TP.n++; TP.zone = z; TP.last = { x, y: ay >= 0 ? ay : TP.y, z, at: Date.now() };
                    if (z === 'right' && FEATURE_SWITCH.copyInfo) { TP.rHold = true; nbPadShield.set('face', true); }   // 우측을 누르기 시작 — 이 상태에서 □△○× 를 누르면 복사
                    try { if (tpPaint) tpPaint(); } catch (e) {}
                    if (FEATURE_SWITCH.copyInfo) {
                        if (z === 'left') nbCopyInfo.roster();   // 현시각 담당자 현황(이름만, 5초)
                    }
                    TP.cAt = (z === 'center' && FEATURE_SWITCH.autoStart) ? Date.now() : 0;   // 중앙 누르기 시작 — 0.5초 이상 누르고 있으면 '관제 시작' 단축키(아래)
                    if (TP.cAt && asOnList()) asBarStart();   // 중앙 상단 초록 진행바(0.5초 동안 차오름)
                } else TP.cAt = 0;
            }
            if (click && TP.cAt && ax >= 0 && (ax < TP_CS0 || ax > TP_CS1)) { TP.cAt = 0; asBarCancel(); }   // 누르는 동안 손가락이 중앙에서 벗어나면 취소
            if (click && TP.cAt && Date.now() - TP.cAt >= AUTOSTART_HOLD_MS) { TP.cAt = 0; autoStart(); }   // 누른 채 0.5초 — 한 번 누를 때 한 번만
            if (!click) { if (TP.cAt) asBarCancel(); TP.cAt = 0; }                                            // 0.5초 전에 놓았으면 무효(진행바 즉시 사라짐)
            TP.click = click;
            // 우측을 누른 채 □△○× — 새로 눌린 버튼 하나당 한 번 복사(우측을 먼저 누른 뒤에 눌러야 함)
            const face = (d.getUint8(7) >> 4) & 0x0F, nw = face & ~TP.face; TP.face = face;
            if (TP.rHold) {
                clearTimeout(TP.rT); TP.rT = setTimeout(tpReleaseHold, 1500);   // 리포트가 끊기면(분리·창 이동) 1.5초 뒤 스스로 풀림
                if (!click) tpReleaseHold();                                    // 우측을 뗌 — 가리개는 0.4초 뒤 해제(막 뗀 버튼이 페이지로 새지 않게)
                else if (nw) { const slot = nw & 0x01 ? 1 : nw & 0x08 ? 2 : nw & 0x04 ? 3 : nw & 0x02 ? 4 : 0; if (slot) { TP.lastFace = { slot, at: Date.now() }; nbCopyInfo.copyCustom(slot); try { if (tpPaint) tpPaint(); } catch (e) {} } }
            }
        }
        function tpReleaseHold() { TP.rHold = false; clearTimeout(TP.rT); clearTimeout(TP.shT); TP.shT = setTimeout(() => { if (!TP.rHold) nbPadShield.set('face', false); }, 400); }
        function tpReset() { TP.rHold = false; TP.click = false; TP.face = 0; TP.cAt = 0; clearTimeout(TP.rT); clearTimeout(TP.shT); nbPadShield.set('face', false); try { asBarCancel(); } catch (e) {} }
        // 중앙 0.5초 누르기 → 'NCC 개입요청 자동 관제 시작' 유저스크립트의 Ctrl+F8 과 같은 동작: 그 스크립트가 window 의 keydown(캡처)을 듣고
        // e.code/ctrlKey 만 보므로(isTrusted 검사 없음) 같은 키 이벤트를 만들어 보낸다. 그 스크립트는 개입 요청 '목록'(…/remote/multiple/driving)에서만 의미가 있고,
        // 개입 중 화면(…/driving/숫자)에서 보내면 카드를 못 찾아 실패 처리 → 이전 화면 복귀(AHK)가 걸릴 수 있어, 목록 화면에서만 보낸다.
        const asOnList = () => /\/remote\/multiple\/driving\/?$/.test(location.pathname);
        // 중앙 상단의 작고 초록색인 진행바: 누르는 순간 0 → 0.5초 동안 차오르고, 반영(키 이벤트 전송)되면 밝은 초록 + '✓ 반영'으로 잠깐 머문 뒤 사라진다. 0.5초 전에 놓으면 바로 사라진다.
        const AB = { el: null, fill: null, txt: null, t: 0 };
        function asBarMake() {
            if (AB.el && AB.el.isConnected) return;
            const el = document.createElement('div'); el.id = 'nb-autostart-bar'; el.setAttribute('aria-hidden', 'true');
            el.style.cssText = 'position:fixed;top:10px;left:50%;transform:translateX(-50%);z-index:2147483500;pointer-events:none;display:flex;flex-direction:column;align-items:center;gap:3px;opacity:0;transition:opacity .12s;';
            el.innerHTML = '<div style="width:120px;height:7px;border-radius:4px;background:rgba(17,24,39,.6);border:1px solid rgba(255,255,255,.28);overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,.3);"><i data-f style="display:block;height:100%;width:0;background:#22c55e;"></i></div>'
                + '<span data-t style="font:700 11px system-ui,-apple-system,sans-serif;color:#fff;background:rgba(17,24,39,.7);border-radius:6px;padding:1px 7px;">관제 시작</span>';
            (document.body || document.documentElement).appendChild(el);
            AB.el = el; AB.fill = el.querySelector('[data-f]'); AB.txt = el.querySelector('[data-t]');
        }
        function asBarStart() {
            asBarMake(); clearTimeout(AB.t);
            AB.fill.style.transition = 'none'; AB.fill.style.width = '0'; AB.fill.style.background = '#22c55e'; AB.txt.textContent = '관제 시작'; AB.txt.style.color = '#fff';
            AB.el.style.opacity = '1'; void AB.fill.offsetWidth;
            AB.fill.style.transition = 'width ' + AUTOSTART_HOLD_MS + 'ms linear'; AB.fill.style.width = '100%';
        }
        function asBarDone() {
            if (!AB.el || !AB.el.isConnected) return;
            AB.fill.style.transition = 'none'; AB.fill.style.width = '100%'; AB.fill.style.background = '#4ade80'; AB.txt.textContent = '✓ 반영'; AB.txt.style.color = '#86efac';
            AB.el.style.opacity = '1'; clearTimeout(AB.t); AB.t = setTimeout(asBarCancel, 600);
        }
        function asBarCancel() { clearTimeout(AB.t); if (AB.el) { AB.el.style.opacity = '0'; const el = AB.el; AB.t = setTimeout(() => { if (el.style.opacity === '0') { el.remove(); if (AB.el === el) AB.el = null; } }, 200); } }
        function autoStart() {
            if (!asOnList()) { try { nbCopyInfo.toast('관제 시작 단축키는 개입 요청 목록 화면에서만 동작해요', 'info'); } catch (e) {} return; }
            window.dispatchEvent(new KeyboardEvent('keydown', { code: 'F8', key: 'F8', ctrlKey: true, bubbles: true, cancelable: true }));
            asBarDone();
        }
        function onInputReport(e) {   // USB 입력 리포트 0x01: data[8] bit7 = R3, bit6 = L3
            if (e.reportId !== 0x01 || S.mode !== 'usb' || e.data.byteLength < 9) return;
            if (FEATURE_SWITCH.copyInfo || FEATURE_SWITCH.autoStart) tpScan(e.data);
            if (nbFanfare) nbFanfare.feed(e.data);   // 히든 팡파레 모드(SECTION 13-5) — 터치패드 왕복·LT+RT 홀드·(켜진 뒤) 두 스틱·LB/RB/LT/RT
            const b8 = e.data.getUint8(8);
            [['R3', 0x80], ['L3', 0x40]].forEach(([k, m]) => { const down = (b8 & m) !== 0; if (down && !S.hidBtn[k]) onBtn(k); S.hidBtn[k] = down; });
        }
        function startPoll() {
            if (S.poll) return;
            S.poll = setInterval(() => {
                if (document.hidden) return;
                const ps = (navigator.getGamepads && navigator.getGamepads()) || [];
                for (const p of ps) {
                    if (p && /054c|dualsense|wireless controller/i.test(p.id)) {
                        [['R3', 11], ['L3', 10]].forEach(([k, i]) => { const down = !!(p.buttons[i] && p.buttons[i].pressed); if (down && !S.padBtn[k]) onBtn(k); S.padBtn[k] = down; });
                        return;
                    }
                }
                S.padBtn.R3 = S.padBtn.L3 = false;
            }, 100);   // R3 확인 주기 0.1초(눌림 감지 지연 최대 0.1초 — 체감 거의 없음, 부하 최소)
        }
        function stopPoll() { if (S.poll) { clearInterval(S.poll); S.poll = null; } S.padBtn = { L3: false, R3: false }; S.hidBtn = { L3: false, R3: false }; }

        // USB를 뺐다 꽂기: 빠지면 정리, 다시 꽂히면(허용된 패드) 설정창 없이 자동 연결 + 저장된 설정 재적용
        navigator.hid.addEventListener('disconnect', e => {
            if (e.device === S.dev) {
                ST.hidDisc++; stopPoll(); clearRumble(); tpReset();
                try { S.dev.removeEventListener('inputreport', onInputReport); } catch (err) {}
                S.dev = null; S.mode = null; S.trigActive = false; S.ledSent = false; logTx('연결 끊김(disconnect 이벤트)'); setStatus('연결 끊김 — 다시 꽂으면 자동 연결됩니다'); refreshUI();
                startWatch();
            }
        });
        navigator.hid.addEventListener('connect', e => {
            logTx('connect 이벤트'); ST.hidConn++;
            if (e.device && e.device.vendorId === VID && PIDS.includes(e.device.productId)) { clearTimeout(reconnTimer); reconnTimer = setTimeout(() => autoConnect(8), 400); }
        });
        window.addEventListener('gamepadconnected', e => {   // 게임패드 API가 패드를 다시 인식한 순간에도 한 번 더 시도(HID 이벤트 보강)
            if (/054c|dualsense|wireless controller/i.test(e.gamepad && e.gamepad.id || '') && !(S.dev && S.dev.opened)) { clearTimeout(reconnTimer); reconnTimer = setTimeout(() => autoConnect(8), 600); }
        });
        // 여러 NCC 탭 중 지금 보는 탭만 패드를 잡는다(안 보이는 탭은 놓음 — 효과는 패드에 그대로 남음). 탭으로 돌아오면 다시 연결 + 재적용.
        // 놓을 때 깜빡임/숨쉬기/경고 패턴이 '꺼진 순간'에 멈추지 않도록 고정색으로 마무리한다.
        async function releaseQuiet(msg) {
            clearTimeout(reconnTimer);
            if (!(S.dev && S.dev.opened)) return;
            await closeDevice(true, msg);
        }
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) releaseQuiet('백그라운드 탭 — 패드 연결을 잠시 놓음');
            else autoConnect(4);
        });
        // 다른 창으로 포커스가 옮겨가면 놓고, 돌아오면 다시 잡는다. (iframe 클릭처럼 잠깐 blur만 되는 경우는 거른다)
        let blurTimer = null;
        window.addEventListener('blur', () => { ST.blurEv++; clearTimeout(blurTimer); blurTimer = setTimeout(() => { if (!document.hasFocus()) releaseQuiet('다른 창 사용 중 — 패드 연결을 잠시 놓음'); }, 250); });
        window.addEventListener('focus', () => { ST.focusEv++; clearTimeout(blurTimer); autoConnect(4); });
        window.addEventListener('pagehide', () => { if (S.dev && S.dev.opened && S.trigActive) { send({ trig: OFF_TRIG }); send({ rumble: { left: 0, right: 0 } }); } });   // 새로고침/닫기 때 저항이 남지 않게(최선) — 새 페이지가 열리면 저장된 설정을 다시 적용

        // ── UI ── (Alt+Q 대시보드 테마/일일 업무 카드 크기에 맞는 '공유 창'으로 뜬다. 대시보드 쪽 🎮 버튼이 nbDsPanel.build(T)를 호출)
        let panel = null, stEl = null, curT = null;
        S.statusText = '연결 안 됨'; S.statusBad = false; S.tab = 'vib'; S.tpView = 'phr';
        function paintStatus() { if (stEl) { stEl.textContent = S.statusText; stEl.style.color = S.statusBad ? '#ef4444' : (curT && curT.isDark ? '#a7f3d0' : '#047857'); } }
        function setStatus(t, bad) { S.statusText = t; S.statusBad = !!bad; paintStatus(); if (bad) console.warn('[neubie-ds] ' + t); }
        function row(label, ...els) { const d = document.createElement('div'); d.style.cssText = 'display:flex;align-items:center;gap:5px;margin:2px 0;flex-wrap:wrap;'; if (label) { const l = document.createElement('span'); l.textContent = label; l.style.cssText = 'min-width:24px;font-weight:700;'; d.append(l); } d.append(...els); return d; }
        function fieldCss() { return `background:${curT.field};color:${curT.text};border:1px solid ${curT.line};border-radius:6px;padding:1px 3px;font-size:12px;height:22px;box-sizing:border-box;`; }
        function num(init, min, max, onch) { const i = document.createElement('input'); i.type = 'number'; i.min = min; i.max = max; i.value = init; i.style.cssText = fieldCss() + 'width:42px;'; i.addEventListener('change', () => onch(clamp(+i.value || 0, min, max))); return i; }
        function mkBtn(text, fn, color) { const b = document.createElement('button'); b.type = 'button'; b.textContent = text; b.style.cssText = `background:${color || '#6b7280'};color:#fff;border:0;border-radius:7px;padding:0 9px;height:24px;cursor:pointer;font-size:12px;`; b.addEventListener('click', fn); return b; }
        const lab = t => { const x = document.createElement('span'); x.textContent = t; x.style.cssText = `color:${curT.muted};font-size:12px;`; return x; };
        const ctl = {};
        function buildTrigRow(k) {
            const sel = document.createElement('select'); sel.style.cssText = fieldCss() + 'width:104px;';
            [['off', '끄기'], ['cont', '연속 저항'], ['section', '구간 저항(일정)'], ['ramp', '점점 진하게']].forEach(([v, t]) => { const o = document.createElement('option'); o.value = v; o.textContent = t; sel.appendChild(o); });
            const t = S.trig[k];
            const iS = num(t.start, 0, 255, v => t.start = v), iE = num(t.end, 0, 255, v => t.end = v), iF = num(t.force, 0, 255, v => t.force = v), iF2 = num(t.force2, 0, 255, v => t.force2 = v);
            const lS = lab('시작'), lE = lab('끝'), lF = lab('강도'), lf2 = lab('끝강도');
            // 점점 진하게일 때는 입력 의미가 달라지므로 라벨을 바꿔 보여준다: 구간 [시작]~[끝] 강도 [시작]→[끝] (한 줄에 들어가도록 짧게)
            const showF2 = () => { const ramp = t.type === 'ramp'; iF2.style.display = lf2.style.display = ramp ? '' : 'none'; lS.textContent = ramp ? '구간' : '시작'; lE.textContent = ramp ? '~' : '끝'; lF.textContent = ramp ? '강도' : '강도'; lf2.textContent = ramp ? '→' : '끝강도'; lS.title = lE.title = ramp ? '시작 구간 ~ 끝 구간 (0~9)' : ''; lF.title = lf2.title = ramp ? '시작 세기 → 끝 세기 (1~8)' : ''; iS.title = iE.title = ramp ? '구간 0~9' : '0~255'; iF.title = iF2.title = ramp ? '세기 1~8' : '0~255'; }; showF2();
            sel.value = t.type;
            sel.addEventListener('change', () => {
                t.type = sel.value;
                if (t.type === 'ramp') { t.start = 0; t.end = 9; t.force = 1; t.force2 = 8; } else if (t.type === 'cont' || t.type === 'section') { t.start = 0; t.end = 255; t.force = 160; }
                iS.value = t.start; iE.value = t.end; iF.value = t.force; iF2.value = t.force2; showF2();
            });
            ctl[k] = { sel };
            return row(k === 'L' ? 'L2' : 'R2', sel, lS, iS, lE, iE, lF, iF, lf2, iF2);
        }
        function refreshUI(force) {
            if (!panel || (!force && !panel.isConnected)) return;
            const on = !!(S.dev && S.dev.opened && S.mode);
            panel.querySelectorAll('[data-ds-need]').forEach(b => { b.disabled = !on; b.style.opacity = on ? '1' : '.4'; });
            const c = panel.querySelector('.nb-ds-conn'); if (c) c.textContent = on ? '연결 해제' : 'DualSense 연결';
        }
        // ── 터치패드 탭: □ △ ○ × 커스텀 문구 입력(굵게·줄바꿈) + 터치패드 확인 ──
        function domToRuns(root) {   // 입력칸(contenteditable) → [[글자, 굵게0/1], …]  (줄바꿈은 글자 안의 \n)
            const runs = [], push = (t, b) => { if (t) runs.push([t, b ? 1 : 0]); };
            const bold = el => { const fw = el.style && el.style.fontWeight; return el.tagName === 'B' || el.tagName === 'STRONG' || fw === 'bold' || +fw >= 600; };
            (function walk(node, b) {
                for (const c of node.childNodes) {
                    if (c.nodeType === 3) push(c.nodeValue.replace(/​/g, ''), b);
                    else if (c.nodeType === 1) {
                        if (c.tagName === 'BR') push('\n', 0);
                        else if (c.tagName === 'DIV' || c.tagName === 'P') { if (runs.length && !/\n$/.test(runs[runs.length - 1][0])) push('\n', 0); walk(c, b || bold(c)); }
                        else walk(c, b || bold(c));
                    }
                }
            })(root, false);
            return runs;
        }
        function fillEditor(ed, runs) {
            ed.textContent = '';
            for (const [t, bd] of runs) t.split('\n').forEach((part, i) => { if (i) ed.appendChild(document.createElement('br')); if (part) { const tn = document.createTextNode(part); if (bd) { const e = document.createElement('b'); e.appendChild(tn); ed.appendChild(e); } else ed.appendChild(tn); } });
        }
        function buildTpPane(T) {
            const pane = document.createElement('div');
            const st = document.createElement('style');
            st.textContent = `.nb-tp-ed:empty:before{content:attr(data-ph);color:${T.muted};opacity:.7;pointer-events:none}.nb-tp-ed b{font-weight:800}`;
            pane.appendChild(st);
            // 도구줄: 굵게 버튼 + 사용법 한 줄
            const boldBtn = document.createElement('button'); boldBtn.type = 'button'; boldBtn.textContent = 'B'; boldBtn.title = '선택한 글자를 굵게/굵게 해제 (Ctrl+B)';
            const boldCss = on => `background:${on ? '#2563eb' : curT.field};color:${on ? '#fff' : curT.text};border:1px solid ${on ? '#2563eb' : curT.line};border-radius:6px;width:26px;height:22px;font-weight:900;font-size:13px;cursor:pointer;padding:0;`;
            boldBtn.style.cssText = boldCss(false);
            let lastEd = null;
            const doBold = () => { if (!lastEd || !lastEd.isConnected) return; lastEd.focus(); document.execCommand('bold'); lastEd.dispatchEvent(new Event('input')); syncBold(); };
            const syncBold = () => { let on = false; try { on = !!lastEd && document.activeElement === lastEd && document.queryCommandState('bold'); } catch (e) {} boldBtn.style.cssText = boldCss(on); };
            boldBtn.addEventListener('mousedown', e => e.preventDefault());   // 버튼을 눌러도 입력칸의 선택/커서가 풀리지 않게
            boldBtn.addEventListener('click', doBold);
            const onSel = () => { if (!pane.isConnected) { document.removeEventListener('selectionchange', onSel); return; } syncBold(); };
            document.addEventListener('selectionchange', onSel);
            const hint = lab('Enter 줄바꿈 · @이름=슬랙 태그 · {기체} {다중} {띠띠}');
            hint.title = '문구 복사: 터치패드 우측(오른쪽 끝)을 누른 채로 □ △ ○ × 버튼 중 하나를 누르면 그 칸의 문구가 복사됩니다(복사된 뒤에는 어느 버튼을 먼저 떼도 상관없음). 우클릭만 하면 아무 일도 없습니다.\n· Enter: 줄바꿈 / B 또는 Ctrl+B: 굵게\n· 끝에 담당 태그가 필요하면 문구에 cc. {다중} 처럼 적으세요\n· @이규은 또는 @이규은(0900-1800)(U): 근무자 명단에 있으면 슬랙에서 엔터 없이 바로 태그가 됩니다. 예) cc. @이규은(0900-1800)(U)\n· {기체}: 지금 보고 있는 기체명\n· {다중}: 현시각 다중 모니터링 담당 이름표(N시 담당 = (N-1):50 ~ N:50, {담당}도 같은 뜻)\n· {띠띠}: 현시각 부산국립과학관 담당 이름표(H:00 ~ 다음 H:00 정각, 임무가 그 한 시간에 걸치면 모두)\n· 터치패드 중앙 클릭: 인식된 글자를 확정하고 토스트로 확인(2초)';
            const hint2 = lab('터치패드 구역과 마지막 클릭/버튼 확인'); hint2.style.display = 'none';
            const spc = document.createElement('span'); spc.style.cssText = 'flex:1;min-width:4px;';
            const viewBtn = mkBtn('🎯 터치패드 확인', () => { S.tpView = S.tpView === 'prac' ? 'phr' : 'prac'; showView(); }, '#7c3aed'); viewBtn.style.cssText += 'white-space:nowrap;flex:none;'; viewBtn.title = '터치패드 좌/중앙/우 구역과 마지막 클릭 위치, 마지막으로 누른 □△○× 를 확인합니다';
            const tools = row('', boldBtn, hint, hint2, spc, viewBtn); tools.style.flexWrap = 'nowrap'; pane.append(tools);
            const phr = document.createElement('div'); pane.appendChild(phr);
            // □ △ ○ × 입력칸(슬롯 1~4)
            for (let n = 1; n <= NB_TP_N; n++) {
                const lb = document.createElement('span'); lb.textContent = NB_TP_LABELS[n]; lb.style.cssText = `min-width:18px;height:22px;border-radius:6px;background:${T.accent};color:#fff;font-weight:800;font-size:12px;display:inline-flex;align-items:center;justify-content:center;flex:none;`;
                const ed = document.createElement('div'); ed.contentEditable = 'true'; ed.spellcheck = false; ed.className = 'nb-tp-ed'; ed.dataset.n = String(n); ed.dataset.ph = '커스텀 ' + NB_TP_LABELS[n] + ' 문구 (비워 두면 사용 안 함)';
                ed.style.cssText = fieldCss() + 'width:100%;height:auto;min-height:22px;max-height:64px;overflow-y:auto;padding:2px 6px;white-space:pre-wrap;word-break:break-word;outline:none;line-height:1.35;';
                fillEditor(ed, nbCopyInfo.phrase(n));
                const save = () => nbCopyInfo.setPhrase(n, domToRuns(ed));
                ed.addEventListener('input', save);
                ed.addEventListener('focus', () => { lastEd = ed; syncBold(); });
                ed.addEventListener('blur', () => { save(); });
                ['keydown', 'keyup', 'keypress'].forEach(t => ed.addEventListener(t, e => { if (!e.altKey) e.stopPropagation(); }));   // 입력 중 키가 NCC 페이지 단축키로 새지 않게(Alt+Q는 통과)
                ed.addEventListener('keydown', e => {
                    if (e.key === 'Enter') { e.preventDefault(); document.execCommand('insertLineBreak'); }
                    else if ((e.ctrlKey || e.metaKey) && !e.altKey && (e.key === 'b' || e.key === 'B')) { e.preventDefault(); doBold(); }
                });
                ed.addEventListener('paste', e => {   // 서식·그림은 버리고 글자만(줄바꿈 유지)
                    e.preventDefault();
                    const t = ((e.clipboardData && e.clipboardData.getData('text/plain')) || '').replace(/\r/g, '');
                    t.split('\n').forEach((line, i) => { if (i) document.execCommand('insertLineBreak'); if (line) document.execCommand('insertText', false, line); });
                });
                ed.addEventListener('drop', e => e.preventDefault());
                const cp = mkBtn('복사', () => nbCopyInfo.copyCustom(n), '#0e7490'); cp.title = '이 문구를 지금 복사해 봅니다(터치패드 우측 + 버튼과 같은 결과)'; cp.style.flex = 'none';
                const r = row('', lb, ed, cp); r.style.flexWrap = 'nowrap'; r.style.alignItems = 'flex-start'; r.style.margin = '3px 0'; phr.appendChild(r);
            }
            // 터치패드 확인
            const prac = document.createElement('div'); prac.style.cssText = 'display:none;gap:8px;align-items:flex-start;margin-top:4px;';
            const CW = 168, CH = 95, cv = document.createElement('canvas'); cv.width = CW; cv.height = CH; cv.style.cssText = `flex:none;width:${CW}px;height:${CH}px;border:1px solid ${T.line};border-radius:6px;background:${T.field};`;
            const side = document.createElement('div'); side.style.cssText = 'flex:1;min-width:0;display:flex;flex-direction:column;gap:3px;';
            const info = document.createElement('div'); info.style.cssText = `font-size:11.5px;line-height:1.4;color:${T.muted};white-space:pre-wrap;`;
            side.append(info); prac.append(cv, side); pane.appendChild(prac);
            const showView = () => {
                const pr = S.tpView === 'prac';
                phr.style.display = pr ? 'none' : ''; prac.style.display = pr ? 'flex' : 'none';
                boldBtn.style.display = hint.style.display = pr ? 'none' : ''; hint2.style.display = pr ? '' : 'none';
                viewBtn.textContent = pr ? '◂ 문구' : '🎯 터치패드 확인'; if (pr) paint();
            };
            const paint = () => {
                if (!cv.isConnected) return;
                const g = cv.getContext('2d'); g.clearRect(0, 0, CW, CH);
                const sx = CW / 1920, sy = CH / 1080;
                g.strokeStyle = T.line; g.lineWidth = 1; g.globalAlpha = .6; [TP_L, TP_R].forEach(x => { g.beginPath(); g.moveTo(x * sx, 0); g.lineTo(x * sx, CH); g.stroke(); }); g.globalAlpha = .12; g.fillStyle = T.accent; g.fillRect(TP_C0 * sx, 0, (TP_C1 - TP_C0) * sx, CH); g.globalAlpha = 1;   // 선 = 좌/우 경계, 옅은 면 = 중앙(관제 시작) 핵심
                if (TP.last && Date.now() - TP.last.at < 4000) { g.fillStyle = TP.last.z === 'center' ? '#22c55e' : TP.last.z ? T.accent : '#9ca3af'; g.beginPath(); g.arc(TP.last.x * sx, TP.last.y * sy, 5, 0, 6.3); g.fill(); }   // 마지막 클릭 위치(4초)
                let txt;
                if (!(S.dev && S.dev.opened && S.mode === 'usb')) txt = 'USB로 연결하면 터치패드/버튼 입력을 확인할 수 있어요';
                else txt = '우측(오른쪽 1/3 끝)을 누른 채 □ △ ○ × 중 하나를 누르면 그 칸의 문구가 복사돼요';
                const lc = TP.last && Date.now() - TP.last.at < 4000 ? '\n마지막 클릭: x=' + TP.last.x + ' → ' + ({ left: '좌측', right: '우측', center: '중앙(관제 시작 0.5초)', '': '애매한 자리/무시' }[TP.last.z]) : '';
                const lf = TP.lastFace && Date.now() - TP.lastFace.at < 4000 ? '\n마지막 선택: ' + NB_TP_LABELS[TP.lastFace.slot] + ' 복사 시도' : '';
                info.textContent = txt + lc + lf + (info.dataset.msg ? '\n▶ ' + info.dataset.msg : '');
            };
            tpPaint = paint; showView();
            return pane;
        }
        let tpPaint = null;
        function buildBox(T) {
            curT = T; Object.keys(ctl).forEach(k => delete ctl[k]);
            const box = panel = document.createElement('div');
            box.className = 'nb-ds-box';
            box.style.cssText = `background:transparent;color:${T.text};pointer-events:auto;width:100%;box-sizing:border-box;font-size:12px;line-height:1.3;`;
            const x = document.createElement('button'); x.textContent = '✕';
            x.style.cssText = 'position:absolute;top:6px;right:8px;background:transparent;border:none;color:#aaa;font-size:20px;cursor:pointer;padding:4px 8px;border-radius:6px;';
            x.onmouseenter = () => { x.style.color = T.isDark ? '#fff' : '#000'; }; x.onmouseleave = () => { x.style.color = '#aaa'; };
            x.onclick = () => window.hideSharedPopup && window.hideSharedPopup();
            // 1줄: 제목 + 상태
            const head = document.createElement('div'); head.style.cssText = 'display:flex;align-items:baseline;gap:10px;margin:0 28px 3px 0;flex-wrap:wrap;';
            const title = document.createElement('div'); title.innerHTML = nbIcon('gamepad', 16, T.accent) + '<span style="margin-left:6px;">DualSense</span>'; title.style.cssText = 'font-size:14px;font-weight:700;display:flex;align-items:center;white-space:nowrap;';
            title.title = 'USB 유선 연결 권장 · 「적용·저장」한 설정은 이 브라우저에 저장되어 패드를 다시 꽂거나 새로고침해도 자동 적용됩니다. 엑박패드에는 영향이 없습니다. 시작/끝/강도: 연속·구간은 0~255, 점점 진하게는 구간 0~9 · 세기 1~8.';
            stEl = document.createElement('div'); stEl.style.cssText = 'font-weight:600;font-size:11.5px;'; paintStatus();
            head.append(title, stEl);
            // 2줄: 연결/진단 + 탭(진동·트리거 / 터치패드)
            const conn = mkBtn('DualSense 연결', () => { if (S.dev && S.dev.opened) { S.manualOff = true; closeDevice(false); } else pick(); }, '#0e7490'); conn.className = 'nb-ds-conn';
            const ta = document.createElement('textarea'); ta.readOnly = true; ta.style.cssText = fieldCss() + 'display:none;width:100%;height:120px;margin-top:4px;font:11px/1.35 monospace;box-sizing:border-box;';
            const dg = mkBtn('진단', () => { const t = describeDev(S.dev); console.log('[neubie-ds] 진단\n' + t); ta.value = t; ta.style.display = 'block'; ta.select(); try { navigator.clipboard.writeText(t); } catch (e) {} }, '#4b5563');
            const tabCss = on => `background:${on ? '#2563eb' : 'transparent'};color:${on ? '#fff' : T.text};border:1px solid ${on ? '#2563eb' : T.line};border-radius:7px;padding:0 10px;height:24px;cursor:pointer;font-size:12px;font-weight:${on ? 700 : 500};`;
            const mkTab = (id, text) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = text; b.dataset.dsTab = id; b.addEventListener('click', () => { S.tab = id; showTab(); if (id === 'tp' && tpPaint) tpPaint(); }); return b; };
            const tabVib = mkTab('vib', '진동 · 트리거'), tabTp = mkTab('tp', '터치패드');
            const bar = document.createElement('div'); bar.style.cssText = 'display:flex;gap:5px;margin:2px 0 4px;flex-wrap:wrap;align-items:center;';
            const sp = document.createElement('span'); sp.style.cssText = 'flex:1;min-width:6px;';
            bar.append(conn, dg, sp, tabVib, tabTp);
            box.append(x, head, bar);
            // 진동·트리거 탭
            const paneVib = document.createElement('div');
            const b1 = mkBtn('트리거 적용·저장', () => applyTriggers(), '#2563eb'); b1.dataset.dsNeed = '1';
            const b2 = mkBtn('트리거 끄기', () => { ctl.L.sel.value = 'off'; ctl.R.sel.value = 'off'; triggersOff(); }, '#6b7280'); b2.dataset.dsNeed = '1';
            const modeSel = (() => { const e = document.createElement('select'); e.style.cssText = fieldCss(); [['both', '방식:기본'], ['v2', '방식:v2'], ['v1', '방식:v1'], ['chrome', '방식:크롬']].forEach(([v, t]) => { const o = document.createElement('option'); o.value = v; o.textContent = t; e.appendChild(o); }); e.value = S.rumble.mode; e.style.width = '84px'; e.title = '진동 방식(기본=v1+v2 / v2=신형 펌웨어 / v1=구형 / 크롬=크롬 표준 진동) — 진동이 약하면 바꿔서 각 줄의 "테스트"로 비교해 보세요'; e.addEventListener('change', () => { S.rumble.mode = e.value; saveCfg(); }); return e; })();
            const vbar = document.createElement('div'); vbar.style.cssText = 'display:flex;gap:5px;margin:2px 0 3px;flex-wrap:wrap;'; vbar.append(b1, b2, modeSel);
            paneVib.append(vbar, buildTrigRow('L'), buildTrigRow('R'));
            // 진동 두 줄: R3 / L3 각각 사용·패턴·좌우 세기·길이(단순 패턴만) — 패턴은 단순/심장박동(쿵×3)/드르륵/연타
            const PATS = [['simple', '단순'], ['heart', '심장박동'], ['rattle', '드르륵'], ['taps', '연타']];   // 심장박동 = 쿵·쿵·쿵(세 번)
            const vibRow = (name, V) => {
                const cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = V.onBtn; cb.addEventListener('change', () => { V.onBtn = cb.checked; saveCfg(); });
                const lb = document.createElement('label'); lb.style.cssText = 'display:flex;align-items:center;gap:3px;cursor:pointer;white-space:nowrap;'; lb.append(cb); lb.title = name + ' 누르면 진동 사용';
                const ps = document.createElement('select'); ps.style.cssText = fieldCss() + 'width:76px;'; ps.title = '진동 패턴 (심장박동 = 쿵·쿵·쿵 세 번)'; PATS.forEach(([v, t]) => { const o = document.createElement('option'); o.value = v; o.textContent = t; ps.appendChild(o); }); ps.value = V.pat;
                const msIn = num(V.ms, 20, 3000, v => { V.ms = v; saveCfg(); }); msIn.style.width = '44px';
                const syncMs = () => { const on = V.pat === 'simple'; msIn.disabled = !on; msIn.style.opacity = on ? '1' : '.4'; msIn.title = on ? '' : '이 패턴은 길이가 정해져 있어요(단순 패턴에서만 사용)'; }; syncMs();
                ps.addEventListener('change', () => { V.pat = ps.value; saveCfg(); syncMs(); });
                const bt = mkBtn('테스트', () => rumble(V.left, V.right, V.ms, V.pat), '#7c3aed'); bt.dataset.dsNeed = '1';
                const lv = num(V.left, 0, 255, v => { V.left = v; saveCfg(); }), rv = num(V.right, 0, 255, v => { V.right = v; saveCfg(); }); lv.style.width = rv.style.width = '44px';
                const ml = lab('길이'); ml.title = '밀리초(ms) — 단순 패턴에서만 사용';
                return row(name, lb, ps, lab('좌'), lv, lab('우'), rv, ml, msIn, bt);
            };
            paneVib.append(vibRow('R3', S.rumble), vibRow('L3', S.l3));
            // 터치패드 탭
            const paneTp = buildTpPane(T);
            function showTab() {
                const tp = S.tab === 'tp';
                paneVib.style.display = tp ? 'none' : ''; paneTp.style.display = tp ? '' : 'none';
                tabVib.style.cssText = tabCss(!tp); tabTp.style.cssText = tabCss(tp);
            }
            box.append(paneVib, paneTp, ta);
            showTab();
            refreshUI(true);
            return box;
        }
        function init() { autoConnect(6); }
        init();
        window.nbDsPanel = { build: buildBox };   // 대시보드(Alt+Q)의 🎮 버튼이 사용

        window.nbDs = {
            trigger(side, e) { const k = (String(side).toUpperCase() === 'L') ? 'L' : 'R'; Object.assign(S.trig[k], { type: 'cont' }, e || {}); if (ctl[k]) ctl[k].sel.value = S.trig[k].type; return applyTriggers(); },
            raw(side, bytes) { const k = (String(side).toUpperCase() === 'L') ? 'L' : 'R'; S.trig[k] = { type: 'raw', bytes: Array.from(bytes || []), start: 0, end: 255, force: 0 }; return applyTriggers(); },
            rumble(l, r, ms, pat) { return rumble(l == null ? 200 : l, r == null ? 120 : r, ms, pat); },   // pat: 'simple'|'heart'|'rattle'|'taps'
            off() { if (ctl.L) { ctl.L.sel.value = 'off'; ctl.R.sel.value = 'off'; } return triggersOff(); },
            rumbleMode(m) { if (['both', 'v1', 'v2', 'chrome'].includes(m)) { S.rumble.mode = m; saveCfg(); } return S.rumble.mode; },
            diag() { return describeDev(S.dev); },
            status() { return { connected: !!(S.dev && S.dev.opened), transport: S.mode, trig: JSON.parse(JSON.stringify(S.trig)), rumble: Object.assign({}, S.rumble), l3: Object.assign({}, S.l3) }; },
        };
    })();

})();
