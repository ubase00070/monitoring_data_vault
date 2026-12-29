/* [배포 위치] 이 파일은 프라이빗 레포 ubase00070/monitoring_no_limit 의 루트(battery_board_admin.js)에 둔다 — Tampermonkey "뉴비고 도우미 (admin)" 가 읽기 전용 토큰으로 받아 주입한다.
   · 이 파일이 읽는 '데이터·이미지'(daily_tasks*.json · patrol_*.json · remote_admin_config.json · monthly_schedule · ego_trippin · animal_crossing · ato)는 퍼블릭 레포 monitoring_data_vault 에 그대로 둔다 (브라우저가 토큰 없이 직접 받으므로 프라이빗으로 옮기면 안 됨).
   · 서버 저장(bb_backup_*.json: memo · battery_status · patrol_remind)은 vercel api/battery 가 monitoring_no_limit 에 쓴다 — 이 파일은 토큰을 갖지 않는다. */
/* battery_board_admin.js — battery_board.js v6.9 기반 관리자판 (별도 파일). 기존 기능 유지 + 960×1040 레이아웃 / 일일 업무표 / 펼침 그리드 / 캠핑장·HW·SW. 맨 아래 'ADMIN 확장' 참고 */
/* ============================================================
   battery_board.js v6.9k [무선충전 점검의 '순찰 중' 제외를 NCC 카드(iframe) 판정만으로 · 다중 모니터링 피드 수신 완전 삭제] v6.9j [강남구청 확인을 gangnam_task.json 으로 교체 · 다중 모니터링 기체 카드 화면/순찰 일정/통계 삭제 · 왼쪽 아래=다중/과학관 업무표 · 오른쪽 아래=일일 업무 배정(시트 에러용·배정자+서브 복사·서브 반영 내역 삭제) · ⛔ 순찰중단은 헤더 버튼 팝업] v6.9i [합산 통계·메모 버튼을 일일 업무 배정표 위로 이동] v6.9h [무선 기체 주차 그리드·점검·THEM·Kill All 삭제 / 그 자리에 다중·과학관 상시 표시] v6.9g [퇴사자 오정훈·석승찬(12/31) 추가] v6.9f [개입: 확정된 지난 날짜(07:00 마감 이후)는 이 브라우저에서 1회만 받고 저장 — 재요청 없음] v6.9e [개입 막대 70% / 관리자 골드 뱃지 / 배달 현황 개명·진행중 점만 / 삭제 이력 버튼(이석 현황 제목줄) / 제목 '관리 보드'] v6.9d [개입 막대 80% 압축 / 이석 횟수 박스 / 시간 추이 왼쪽·전체 추이 먼저 / 배달 로그 '##:##:## 기준.'] v6.9c [개입 자세히·개인별: 내역 검색창 / 배달 내역 기체명 굵기 완화] v6.9b [사라진 글: 확인 시각 초 단위 표시 · 서버 6분 주기 안내] v6.9a [이석 현황: 하단 '🗑 사라진 글' 버튼 → 사라진 이석/착석 메시지 기록 창] v6.9 [배달 통계 평균 소요시간 / 개입 통계 기본정렬·동률 규칙 / 배달 로그 하단 안내] v6.8 [개입 통계: 주간/야간 뱃지 · 동료 대비 열] v6.7 [개입 누적 통계에 점유율 열] v6.6 [이석 오늘·달력 / 누적 통계 버튼 통일 / 헤더 높이 통일 / 스테이 그린 확인 시각] v6.5 [배달 로그 '누적 통계' 추가] v6.4 [UI 전면 개편: 순찰·배달 열 + 다중/개입/이석 3분할 그리드. 로직 변경 없음 — 빠진 요소는 CSS로만 숨김] v6.3 (배경 이미지 · 방전 로그 · 이석/착석 현황 슬라이드 전환 추가 · 배달 기체 로그 · 하루 기준 07:00 · 금일 배달 건수 배지 · 고정 버튼 3종 무지개 파스텔+이모지)
   NCC 종합 모니터 — 템퍼몽키 inject
   ============================================================ */

(function () {
    'use strict';


    // 수집기가 "일부 사이트만 받은 데이터"(data-bb-partial=1)를 보내도 안전하게 처리할 수 있음을 알린다 (수집기가 이 값을 확인하고 전달)
    window.__bbPartialOk = true;

    // ══ 퇴사자 처리 ═══════════════════════════════════════════════════════════════════
    // 퇴사자가 나오면 아래 목록에 '이름: 퇴사일(YYYY-MM-DD)' 한 줄만 추가하면 된다. (기록·건수·평균 같은 통계 값은 절대 지우지 않고 화면 표시만 바꿈)
    //   · 퇴사일 '다음 날'부터: 합산 통계 · 개입 현황(누적/시간추이 포함) · 이석 현황(시간대별 명단 포함)의 이름에 취소선 + 흐리게(뱃지 없음)
    //   · 퇴사일이 속한 달의 '다음달 1일'부터: 위 화면들에서 그 사람의 줄·카드·칩을 아예 가림 (합계·평균 등 숫자는 그대로 유지)
    //   · 판단 기준 날짜 = 지금(한국 시간) 날짜. 예) 유재헌 11/11 퇴사 → 지금은 뱃지, 12/1 부터 가림 / 이기완 11/30 퇴사 → 12/1 에 바로 가림(뱃지 없이)
    //   ※ 일일 업무 배정표(admin 의 재배정·양원LH·배정 통계)는 이 목록을 보지 않음 — 그쪽은 기존 로직 그대로
    const BB_RESIGNED = {
        '유재헌': '2026-11-11',
        '이기완': '2026-11-30',
        '오정훈': '2026-12-31',
        '석승찬': '2026-12-31'
    };
    const BBRESIGN = (function () {
        const todayKst = () => { try { return new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' }); } catch (e) { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); } };
        const nextMonth1 = ymd => { const p = String(ymd).split('-').map(Number); if (!p[0] || !p[1]) return '9999-12-31'; const y = p[1] === 12 ? p[0] + 1 : p[0], m = p[1] === 12 ? 1 : p[1] + 1; return y + '-' + String(m).padStart(2, '0') + '-01'; };
        const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
        // 0 = 해당 없음 · 1 = 퇴사 뱃지 · 2 = 화면에서 가림
        function state(name) {
            if (!name) return 0;
            const k = String(name).trim(), day = BB_RESIGNED[k]; if (!day) return 0;
            const t = todayKst();
            if (t >= nextMonth1(day)) return 2;
            return t > day ? 1 : 0;
        }
        const hidden = name => state(name) === 2;
        const html = name => state(name) === 1 ? '<span class="bb-rsg-n">' + esc(name) + '</span>' : esc(name == null ? '' : name);
        const fill = (el, name) => {
            if (state(name) !== 1) { el.textContent = name == null ? '' : name; return el; }
            const n = document.createElement('span'); n.className = 'bb-rsg-n'; n.textContent = name;
            el.textContent = ''; el.append(n); return el;
        };
        try {
            const st = document.createElement('style'); st.id = 'bb-rsg-style';
            st.textContent = '.bb-rsg-n { text-decoration:line-through; text-decoration-thickness:2px; opacity:.55; }';
            (document.head || document.documentElement).appendChild(st);
        } catch (e) { /* 스타일을 못 붙여도 동작은 유지 */ }
        return { state, hidden, html, fill };
    })();

    // 관리자(김용욱·차현모·안혜림·신지섭·박수연): 배달 로그 · 개입 현황 · 이석 현황 화면에서는 이름을 아예 표시하지 않음.
    //   · 서버에 저장된 JSON 에는 그대로 남아 있으므로, 필요하면 저장 데이터를 직접 보거나 '누적(합산) 통계' 검색창에서 이름으로 찾는다 (그쪽은 가리지 않음)
    //   · 화면에서만 빼는 것이라 서버·캐시(localStorage)에 저장되는 값은 건드리지 않는다
    const BBADM = (function () {
        const names = ['김용욱', '차현모', '안혜림', '신지섭', '박수연'];
        const hidden = n => { const t = String(n == null ? '' : n); return !!t && names.some(a => t.includes(a)); };
        return { names, hidden };
    })();

    // ══ 화면 잠금 ═══════════════════════════════════════════════════════════
    // 클릭(마우스·터치)이 BB_LOCK_IDLE_MIN 분 동안 한 번도 없으면 Alt+Z 보드 화면만 가린다 — 탭이 백그라운드여도, 가만히 있어도 동일. (브라우저 탭·NCC 페이지는 그대로 쓸 수 있음)
    //   · 보드를 크림색 막으로 덮어 '무엇이 있는지만' 안 보이게 할 뿐이라, 그 아래 보드·iframe·자동 점검은 평소대로 계속 돈다.
    //   · 잠금 상태는 localStorage('bba_lock')에 남겨서 새로고침/탭 재오픈을 해도 그대로 잠겨 있다. 비밀번호를 맞게 입력해야만 풀림 (틀린 횟수 제한 없음).
    //   · 마지막 클릭 시각도 localStorage('bba_lock_last')에 남겨, 오래 방치했다가 다시 열면 열자마자 잠긴다.
    //   · 헤더의 🔒 버튼(테마 버튼 왼쪽) = 수동 잠금.
    //   · 18:00 ~ 08:00 사이에는 자동 잠금을 걸지 않는다(수동 잠금만) — 카운트가 한창 진행 중이어도 18:00 부터는 중단. 08:00 이 되면 어떤 상태든(이미 켜져 있었든, 08:15 에 처음 열었든) 그날 1회는 무조건 잠그고 시작한다(08:00 에 이미 잠겨 있었다면 그것으로 인정). 그 뒤 18:00 전까지는 클릭이 60분 없으면 잠김.
    //   ※ 이 잠금은 화면 가림 용도입니다(브라우저 안에서 도는 코드라 개발자도구를 아는 사람까지 막지는 못함).
    //   ※ 비밀번호를 비워 두면 잠금 기능 전체가 꺼진다(자기 자신을 못 푸는 사고 방지). 비번을 잊었을 때: 이 상수를 바꾸거나 콘솔에서 localStorage.removeItem('bba_lock').
    const BB_LOCK_PASSWORD = 'target';  // ← 비밀번호 (한/영 상태가 달라도 같은 자판 키면 통과)
    const BB_LOCK_IDLE_MIN = 60;        // 이 시간(분) 동안 클릭이 없으면 자동 잠금
    const BB_LOCK_PAUSE_FROM = '18:00'; // 이 시각부터 BB_LOCK_PAUSE_TO 전까지는 자동 잠금을 걸지 않음 (진행 중이던 카운트도 중단 · 수동 🔒 버튼은 항상 가능)
    const BB_LOCK_PAUSE_TO = '08:00';   //   · 이 시각이 되면 그날 1회는 무조건 잠그고(이미 잠겨 있었으면 그대로) 시작 · 그 뒤 BB_LOCK_PAUSE_FROM 전까지 클릭이 BB_LOCK_IDLE_MIN 분 없으면 잠김
    const BB_LOCK_DEBUG = false;        // true: 로드될 때와 비밀번호가 틀릴 때마다 콘솔(F12)에 입력값·설정값을 찍어 줌 (확인 끝나면 false 로)
    const BBLOCK = (function () {
        const K_LOCK = 'bba_lock', K_LAST = 'bba_lock_last', IDLE_MS = BB_LOCK_IDLE_MIN * 60 * 1000, STARS = 12;
        const hmMin = t => { const q = String(t).split(':'); return (+q[0] || 0) * 60 + (+q[1] || 0); }, PAUSE_A = hmMin(BB_LOCK_PAUSE_FROM), PAUSE_B = hmMin(BB_LOCK_PAUSE_TO);
        const inPause = ts => { const d = new Date(ts), m = d.getHours() * 60 + d.getMinutes(); return PAUSE_A > PAUSE_B ? (m >= PAUSE_A || m < PAUSE_B) : (m >= PAUSE_A && m < PAUSE_B); };   // 마지막 클릭이 '카운트 쉬는 시간대'에 있었는가
        // 자동 잠금 규칙
        //   · 쉬는 시간대(18:00~08:00)에는 자동 잠금 없음 — 카운트가 진행 중이어도 18:00 에 중단 (아침 08:00 에 아래 '아침 1회 잠금' 이 대신 잠금)
        //   · 아침 1회 잠금: 08:00 이후 처음 확인되는 순간(08:00 정각이든 08:15 에 처음 열었든) 그날 1회 무조건 잠금. 이미 잠겨 있으면 그것으로 인정. 기록: localStorage 'bba_lock_morning' = 'YYYY-MM-DD'
        //   · 그 외(08:00~18:00): 마지막 클릭 + BB_LOCK_IDLE_MIN 분
        const K_MORN = 'bba_lock_morning';
        const ymdOf = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
        const pauseStartTs = () => { const d = new Date(); d.setHours(Math.floor(PAUSE_A / 60), PAUSE_A % 60, 0, 0); return d.getTime(); };   // 오늘의 쉬는 시간 시작 시각 (18:00)
        const morningNeeded = () => !inPause(Date.now()) && lsg(K_MORN) !== ymdOf(new Date());   // 08:00~18:00 인데 오늘 아침 잠금을 아직 안 했음
        // 최윤혁 휴무일에는 자동 잠금을 걸지 않는다 (수동 🔒 · 이미 잠긴 상태는 그대로).
        //   근무표 = 아래 자동점검 코드가 받아 localStorage('bba_chi_YYYY-MM' = {w: {'월/일': 1 …}}) 에 저장해 둔 값을 읽는다 (업무일 기준: 07:00 전은 전날).
        //   근무표를 아직 못 받았거나(저장값 없음) 근무일이 하나도 안 읽힌 경우는 '모르는 상태'로 보고 평소처럼 자동 잠금.
        const chiOff = () => {
            try {
                const d = new Date(); if (d.getHours() < 7) d.setDate(d.getDate() - 1);
                const o = JSON.parse(lsg('bba_chi_' + d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0')) || 'null');
                if (!o || !o.w || typeof o.w !== 'object' || !Object.keys(o.w).length) return false;
                return !o.w[(d.getMonth() + 1) + '/' + d.getDate()];
            } catch (e) { return false; }
        };
        const lsg = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
        const lss = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* 저장 못 해도 이번 화면에서는 동작 */ } };
        // 한/영 상태가 달라서 틀리는 경우를 막기 위해, 한글로 입력됐더라도 '같은 자판 키'면 같은 비밀번호로 본다 (두벌식: 한글 → gksrmf)
        const CHO = ['r', 'R', 's', 'e', 'E', 'f', 'a', 'q', 'Q', 't', 'T', 'd', 'w', 'W', 'c', 'z', 'x', 'v', 'g'];
        const JUN = ['k', 'o', 'i', 'O', 'j', 'p', 'u', 'P', 'h', 'hk', 'ho', 'hl', 'y', 'n', 'nj', 'np', 'nl', 'b', 'm', 'ml', 'l'];
        const JONG = ['', 'r', 'R', 'rt', 's', 'sw', 'sg', 'e', 'f', 'fr', 'fa', 'fq', 'ft', 'fx', 'fv', 'fg', 'a', 'q', 'qt', 't', 'T', 'd', 'w', 'c', 'z', 'x', 'v', 'g'];
        const JAMO = { 'ㄱ': 'r', 'ㄲ': 'R', 'ㄳ': 'rt', 'ㄴ': 's', 'ㄵ': 'sw', 'ㄶ': 'sg', 'ㄷ': 'e', 'ㄸ': 'E', 'ㄹ': 'f', 'ㄺ': 'fr', 'ㄻ': 'fa', 'ㄼ': 'fq', 'ㄽ': 'ft', 'ㄾ': 'fx', 'ㄿ': 'fv', 'ㅀ': 'fg', 'ㅁ': 'a', 'ㅂ': 'q', 'ㅃ': 'Q', 'ㅄ': 'qt', 'ㅅ': 't', 'ㅆ': 'T', 'ㅇ': 'd', 'ㅈ': 'w', 'ㅉ': 'W', 'ㅊ': 'c', 'ㅋ': 'z', 'ㅌ': 'x', 'ㅍ': 'v', 'ㅎ': 'g',
            'ㅏ': 'k', 'ㅐ': 'o', 'ㅑ': 'i', 'ㅒ': 'O', 'ㅓ': 'j', 'ㅔ': 'p', 'ㅕ': 'u', 'ㅖ': 'P', 'ㅗ': 'h', 'ㅘ': 'hk', 'ㅙ': 'ho', 'ㅚ': 'hl', 'ㅛ': 'y', 'ㅜ': 'n', 'ㅝ': 'nj', 'ㅞ': 'np', 'ㅟ': 'nl', 'ㅠ': 'b', 'ㅡ': 'm', 'ㅢ': 'ml', 'ㅣ': 'l' };
        const toKeys = v => Array.from(String(v).normalize('NFC')).map(ch => {
            const c = ch.charCodeAt(0);
            if (c >= 0xAC00 && c <= 0xD7A3) { const n = c - 0xAC00; return CHO[Math.floor(n / 588)] + JUN[Math.floor((n % 588) / 28)] + JONG[n % 28]; }
            return JAMO[ch] || ch;
        }).join('');
        const hasHg = v => /[\u3131-\u3163\uAC00-\uD7A3]/.test(v);
        // 한글 모드로 쳐진 경우는 영문 대소문자 정보가 사라지므로(Shift+a 도 ㅁ) 그 경로에서만 대소문자는 무시하고 비교
        const samePw = (a, b) => { const x = String(a).normalize('NFC'), y = String(b).normalize('NFC'); return x === y || x.toLowerCase() === y.toLowerCase() || toKeys(x) === toKeys(y) || ((hasHg(x) || hasHg(y)) && toKeys(x).toLowerCase() === toKeys(y).toLowerCase()); };
        let locked = false, last = Date.now(), lastW = 0, el = null, inp = null, msg = null, stars = null, toastEl = null, toastT = 0;
        const st = document.createElement('style');
        st.id = 'bb-lock-style';
        st.textContent = `
        /* 잠금 중에는 보드(#bb-wrap)와 보드가 body 에 따로 띄우는 팝업(#bb-…)을 안 보이게만 한다 — visibility 라서 스크립트·iframe·자동 점검은 그대로 동작 */
        html.bb-locked #bb-wrap, html.bb-locked body > [id^="bb-"]:not(#bb-lock):not(#bb-lock-toast) { visibility:hidden !important; }
        #bb-lock { position:fixed; z-index:2147483000; display:none; align-items:center; justify-content:center; flex-direction:column; gap:14px; box-sizing:border-box; border-radius:16px; border:3px solid #cbb88a;
                   background:linear-gradient(135deg,#f8f1de,#f0e2c0); -webkit-backdrop-filter:blur(40px); backdrop-filter:blur(40px); box-shadow:0 24px 60px rgba(60,45,20,.35);
                   font-family:'Paperlogy','Lato',-apple-system,'Malgun Gothic',sans-serif; user-select:none; }
        #bb-lock .lk-ic { font-size:34px; line-height:1; filter:drop-shadow(0 2px 6px rgba(90,70,30,.35)); }
        #bb-lock .lk-field { position:relative; width:272px; height:48px; border-radius:14px; background:rgba(255,255,255,.62); border:1.5px solid #b3a687; box-shadow:0 6px 18px rgba(90,70,30,.22); transition:border-color .15s, background .15s; }
        #bb-lock .lk-field:focus-within { border-color:#8a6f3a; background:rgba(255,255,255,.85); }
        #bb-lock .lk-stars { position:absolute; inset:0; display:flex; align-items:center; justify-content:center; gap:7px; pointer-events:none; }
        #bb-lock .lk-stars i { font-style:normal; font-weight:900; font-size:24px; line-height:1; color:#6b5a3c; transform:translateY(5px); }
        #bb-lock .lk-stars i.p { animation:bbLkP .28s ease-out; }
        @keyframes bbLkP { 0% { transform:translateY(5px) scale(1); color:#6b5a3c; } 40% { transform:translateY(0) scale(1.55); color:#e07a1f; } 100% { transform:translateY(5px) scale(1); } }
        #bb-lock .lk-in { position:absolute; inset:0; width:100%; height:100%; box-sizing:border-box; padding:0 12px; border:0; outline:0; background:transparent; color:transparent; caret-color:transparent; -webkit-text-fill-color:transparent; font-size:16px; text-shadow:none; }
        #bb-lock .lk-in::selection { background:transparent; }
        #bb-lock .lk-msg { min-height:18px; font-size:13px; font-weight:700; color:#c2410c; }
        #bb-lock .lk-field.bad { border-color:#dc2626; animation:bbLkS .38s; }
        @keyframes bbLkS { 0%,100% { transform:translateX(0); } 20% { transform:translateX(-9px); } 40% { transform:translateX(8px); } 60% { transform:translateX(-6px); } 80% { transform:translateX(4px); } }
        #bb-lock-toast { position:fixed; left:50%; top:18px; transform:translateX(-50%); z-index:2147483646; display:none; padding:9px 16px; border-radius:10px; background:rgba(30,30,40,.92); color:#fff; font:700 13px/1.4 'Paperlogy','Lato',sans-serif; box-shadow:0 6px 20px rgba(0,0,0,.4); }
        #bb-lock-btn { min-width:38px; padding:0 8px; font-size:calc(18px * var(--bb-ts, 1)); display:inline-flex; align-items:center; gap:5px; white-space:nowrap; }
        #bb-lock-btn .tm { font-size:calc(14px * var(--bb-ts, 1)); font-weight:800; font-variant-numeric:tabular-nums; letter-spacing:.2px; }
        #bb-lock-btn.soon .tm { color:#d93a35; }
        `;
        (document.head || document.documentElement).appendChild(st);
        function build() {
            if (el) return;
            el = document.createElement('div');
            el.id = 'bb-lock';
            el.setAttribute('role', 'dialog'); el.style.display = 'none';
            el.innerHTML = '<div class="lk-ic">🔒</div><div class="lk-field"><div class="lk-stars">' + '<i>*</i>'.repeat(STARS) + '</div>' +
                '<input class="lk-in" type="text" inputmode="text" name="bb-lk-' + Math.random().toString(36).slice(2) + '" autocomplete="off" spellcheck="false" autocapitalize="off" aria-label="비밀번호"></div><div class="lk-msg"></div>';
            document.documentElement.appendChild(el);
            inp = el.querySelector('.lk-in'); msg = el.querySelector('.lk-msg'); stars = el.querySelectorAll('.lk-stars i');
            const fld = el.querySelector('.lk-field');
            inp.addEventListener('input', () => {   // 글자 수가 드러나지 않게, 별 12개 중 아무거나 하나가 반짝이기만 함
                msg.textContent = '';
                const s = stars[Math.floor(Math.random() * STARS)]; s.classList.remove('p'); void s.offsetWidth; s.classList.add('p');
            });
            const submit = () => {
                if (!locked) return;
                if (samePw(inp.value, BB_LOCK_PASSWORD)) { inp.value = ''; unlock(); return; }
                if (BB_LOCK_DEBUG) { const cc = v => Array.from(String(v)).map(ch => ch.charCodeAt(0).toString(16)).join(' '); console.log('[BB 잠금] 틀림 — 입력 ' + JSON.stringify(inp.value) + ' (' + inp.value.length + '자, 코드 ' + cc(inp.value) + ', 자판키 ' + toKeys(inp.value) + ') / 설정 ' + JSON.stringify(BB_LOCK_PASSWORD) + ' (' + BB_LOCK_PASSWORD.length + '자, 코드 ' + cc(BB_LOCK_PASSWORD) + ', 자판키 ' + toKeys(BB_LOCK_PASSWORD) + ')'); }
                inp.value = ''; msg.textContent = '비밀번호가 맞지 않습니다';
                fld.classList.remove('bad'); void fld.offsetWidth; fld.classList.add('bad');
            };
            inp.addEventListener('keydown', e => {
                if (e.key !== 'Enter' && e.code !== 'Enter' && e.code !== 'NumpadEnter') return;
                e.preventDefault();
                setTimeout(submit, 40);   // 한글을 치던 중 Enter 를 누르면 마지막 글자가 확정된 뒤에 비교해야 해서 잠깐 기다림
            });
            el.addEventListener('mousedown', e => { if (e.target !== inp) { e.preventDefault(); inp.focus(); } });   // 막의 빈 곳을 눌러도 입력칸으로 포커스
        }
        // 보드(#bb)와 같은 자리·크기로 맞춤 (줌·창 크기가 바뀌어도 따라감). 보드가 닫혀 있으면 막도 숨김 — 잠금 상태는 그대로 유지
        let syncT = 0;
        function sync() {
            if (!el) return;
            const b = document.getElementById('bb');
            if (!locked || !b || getComputedStyle(b).display === 'none') { el.style.display = 'none'; return; }
            const r = b.getBoundingClientRect();
            el.style.left = r.left + 'px'; el.style.top = r.top + 'px'; el.style.width = r.width + 'px'; el.style.height = r.height + 'px';
            if (el.style.display !== 'flex') { el.style.display = 'flex'; if (inp && !inp.matches(':focus')) focusIfFree(); }
        }
        function focusIfFree() {   // 사용자가 NCC 페이지의 다른 입력칸에 글을 쓰는 중이면 포커스를 빼앗지 않음
            const ae = document.activeElement, w = document.getElementById('bb-wrap');
            if (!ae || ae === document.body || ae === document.documentElement || (w && w.contains(ae))) { try { inp.focus(); } catch (e) { /* 무시 */ } }
        }
        function show() {
            build(); locked = true; document.documentElement.classList.add('bb-locked');
            inp.value = ''; msg.textContent = '';
            sync(); clearInterval(syncT); syncT = setInterval(sync, 150);
            if (el.style.display === 'flex') setTimeout(focusIfFree, 0);
        }
        function hide() { locked = false; document.documentElement.classList.remove('bb-locked'); clearInterval(syncT); if (el) el.style.display = 'none'; }
        function lock() { if (!BB_LOCK_PASSWORD) return false; lss(K_LOCK, '1'); show(); return true; }
        function unlock() { lss(K_LOCK, null); hide(); touch(true); }
        function touch(force) {   // 마지막 클릭 시각 갱신 (저장은 2초에 한 번만)
            last = Date.now();
            if (force || last - lastW > 2000) { lastW = last; lss(K_LAST, String(last)); }
        }
        function lastClick() { const v = +lsg(K_LAST) || 0; return Math.max(last, v); }
        function check() {
            if (!BB_LOCK_PASSWORD) return;
            if (locked) { if (morningNeeded()) lss(K_MORN, ymdOf(new Date())); return; }   // 08:00 에 이미 잠겨 있었다면 아침 1회 잠금을 한 것으로 인정
            if (lsg(K_LOCK) === '1') { if (morningNeeded()) lss(K_MORN, ymdOf(new Date())); lock(); return; }
            if (chiOff()) return;
            if (morningNeeded()) { lss(K_MORN, ymdOf(new Date())); lock(); return; }   // 아침 1회: 켜져 있었든 늦게 열었든 08:00 이후 첫 확인 때 무조건 잠금
            if (!inPause(Date.now()) && Date.now() >= lastClick() + IDLE_MS) lock();
        }
        function toast(t) {
            if (!toastEl) { toastEl = document.createElement('div'); toastEl.id = 'bb-lock-toast'; (document.body || document.documentElement).appendChild(toastEl); }
            toastEl.textContent = t; toastEl.style.display = 'block'; clearTimeout(toastT); toastT = setTimeout(() => { toastEl.style.display = 'none'; }, 4500);
        }
        // 사람이 직접 한 클릭만 센다 (isTrusted) — 스크립트가 만든 가짜 클릭(자동 점검 등)은 방치 시간을 늘리지 못함
        ['mousedown', 'click', 'touchstart'].forEach(n => window.addEventListener(n, e => { if (e.isTrusted && !locked) touch(false); }, true));
        window.addEventListener('storage', e => {   // 다른 탭에서 잠그거나 풀면 이 탭도 따라감
            if (e.key !== K_LOCK) return;
            if (e.newValue === '1') { if (!locked && BB_LOCK_PASSWORD) show(); } else if (locked) hide();
        });
        ['visibilitychange', 'focus', 'pageshow'].forEach(n => window.addEventListener(n, check));
        setInterval(check, 10000);   // 백그라운드 탭은 브라우저가 타이머를 늦추지만, 시각(타임스탬프)으로 비교하므로 늦어도 60분 + 1분 안에 잠김
        // 시작: 비번이 비어 있으면 기능 끔 / 잠긴 채 새로고침했거나 오래 방치했다 열었으면 열자마자 잠금
        if (BB_LOCK_DEBUG) console.log('[BB 잠금] 로드됨 · 설정된 비밀번호 ' + BB_LOCK_PASSWORD.length + '자 · 자동 잠금 ' + BB_LOCK_IDLE_MIN + '분 · 현재 잠금 상태 ' + (lsg(K_LOCK) === '1' ? '잠김' : '풀림'));
        if (!BB_LOCK_PASSWORD) { if (lsg(K_LOCK) === '1') lss(K_LOCK, null); console.warn('[BB] 화면 잠금: BB_LOCK_PASSWORD 가 비어 있어 꺼져 있음'); }
        else { if (!lsg(K_LAST)) touch(true); check(); }
        return { lock, isLocked: () => locked, toast, enabled: () => !!BB_LOCK_PASSWORD,
            chiOff, remainMs: () => (locked || !BB_LOCK_PASSWORD || chiOff()) ? null : Math.max(0, lastClick() + IDLE_MS - Date.now()),
            paused: () => !locked && !!BB_LOCK_PASSWORD && !chiOff() && (inPause(Date.now()) || lastClick() + IDLE_MS >= pauseStartTs()) };   // 지금이 쉬는 시간대이거나, 카운트가 끝나기 전에 18:00 이 되어 중단될 예정이면 ⏸   // 자동 잠금까지 남은 시간(ms) — 잠겨 있거나 기능이 꺼져 있으면 null
    })();
    // ══ /화면 잠금 ══════════════════════════════════════════════════════════

    // ============================================================
    // 배경 이미지 — 기체 카드 영역부터 하단까지만 (헤더의 3가지 테마 색은 그대로 보임)
    //   레포 monitoring_data_vault/ego_trippin/snoopy_snow.jpg (1920×1080). 이미지를 바꿔 올렸다면 ?v= 숫자를 올리면 캐시가 갱신됨.
    //   투명도: 0.05(거의 안 보임) ~ 0.15(또렷) — 카드·글자를 가리지 않고 '뒤에 그림이 있구나' 정도로만 보이게 하려면 0.08~0.10
    // ============================================================
    const BB_BG_URL = 'https://raw.githubusercontent.com/ubase00070/monitoring_data_vault/main/ego_trippin/snoopy_snow.jpg?v=1';
    const BB_BG_OPACITY = 0.11;
    const BB_BG_FADE_PX = 56;   // 배경 이미지 상단 경계를 부드럽게 풀어주는 구간(px). 0 이면 예전처럼 뚝 끊김, 클수록 더 길게 번짐

    // ============================================================
    // SECTION 0. 스타일
    // ============================================================
    const style = document.createElement('style');
    style.textContent = `
		@font-face {
			font-family: 'Paperlogy';
			font-weight: 400;
			font-display: swap;
			src: url('https://cdn.jsdelivr.net/gh/projectnoonnu/2408-3@1.0/Paperlogy-4Regular.woff2') format('woff2');
		}
		@font-face {
			font-family: 'Paperlogy';
			font-weight: 700;
			font-display: swap;
			src: url('https://cdn.jsdelivr.net/gh/projectnoonnu/2408-3@1.0/Paperlogy-7Bold.woff2') format('woff2');
		}
		@font-face {
			font-family: 'Paperlogy';
			font-weight: 900;
			font-display: swap;
			src: url('https://cdn.jsdelivr.net/gh/projectnoonnu/2408-3@1.0/Paperlogy-9Black.woff2') format('woff2');
		}
		@import url('https://fonts.googleapis.com/css2?family=Lato:wght@400;700;900&display=swap');
        :root {
			--bg:#141519; --sur:#232630; --sur2:#2a2e3a;
			--bd:#3a3f4c; --bd2:#454b5a; --tx:#e4e6ea; --mu:#8b929c;
			--row-bd:#454b5a;   /* 기체 카드 외곽선 (--bd 보다 살짝 진하게) */
			--gn:#4d9d6d; --gn2:rgba(77,157,109,.12);
			--bl:#5b8fd1; --bl2:rgba(91,143,209,.12);
			--wh:rgba(228,230,234,.05); --gy:#5a6069;
			--rd:#d16464; --rd2:rgba(209,100,100,.14); --ye:#d1a355;
			--or:#cf8a4f; --or2:rgba(207,138,79,.12);
			--pk:#ff2d92; --pk2:rgba(255,45,146,.14);   /* 배달 = 진한 핫핑크 (카드 호버의 연핑크와 확실히 구분) */
			--offdot:#4b5563;
			--off-main:#c3c9d4; --off-date:#b3bac6; --off-sub:#9aa3b2;   /* OFF 슬롯 글자색 (다크) */
			--standby-batt:var(--tx);
			--bg-fill:linear-gradient(var(--bg), var(--bg));
			--pct-fill:rgba(240,240,255,.93);
			--pct-shadow:0 1px 3px rgba(0,0,0,.95), 0 0 6px rgba(0,0,0,.7);
		}

        #bb.bb-light {
            --bg:#f2e4c4; --off-main:#5b5442; --off-date:#635c4a; --off-sub:#736b58;   /* OFF 슬롯 글자색 (라이트: 대비 5~7:1) */ --sur:#f8f3e6; --sur2:#efe6d2;
            --bd:#cabf9d; --bd2:#b3a687; --tx:#2b2418; --mu:#7a6f5c;
            --row-bd:#bcb08e;   /* 기체 카드 외곽선 (--bd 보다 살짝 진하게) */
            --wh:rgba(0,0,0,.05);
            --gn:#22c55e; --gn2:rgba(34,197,94,.10);
            --bl:#3b82f6; --bl2:rgba(59,130,246,.10);
            --gy:#4b5563;
            --rd:#ef4444; --rd2:rgba(239,68,68,.12); --ye:#fbbf24;
            --or:#f97316; --or2:rgba(249,115,22,.12);
            --pk:#ff1493; --pk2:rgba(255,20,147,.10);
            --offdot:#b4b2a9;
            --standby-batt:#98a2ae;
            --bg-fill:linear-gradient(180deg, #cfe8f0 0%, #e8ecdc 45%, #f2e4c4 85%);
            --pct-fill:rgba(30,25,15,.95);
            --pct-shadow:0 1px 2px rgba(255,255,255,.9), 0 0 4px rgba(255,255,255,.6);
        }
        #bb.bb-light.theme-sunset  { --bg-fill:linear-gradient(180deg, #f7d4c4 0%, #f0dfc9 45%, #f2e4c4 85%); }
        #bb.bb-light.theme-blossom { --bg-fill:linear-gradient(180deg, #f6dde3 0%, #f2e2d2 45%, #f2e4c4 85%); }
        #bb.bb-light .bb-mi.standby { --ac:#8a7f68; }

        #bb-wrap * { box-sizing:border-box; }

        /* ── 메인 패널 ── */
        #bb {
            display:none; position:fixed; top:50%; left:50%;
            transform:translate(-50%,-50%);
            width:1714px;   /* 1490px 대비 +15% — 우측 다중 모니터링 영역 확보 */
            height:990px; max-height:100vh; overflow-y:auto; overflow-x:hidden;   /* 기본 크기 = 즐겨찾기 20대 + 안내 문구가 들어가는 높이 (955 = 104 + 20 + 774 + 51 + 6) + 여유 25px.
               즐겨찾기가 정확히 최대(20대)일 때 예전엔 여유가 0이라 카드 실측 높이가 ROW_H(33px) 가정과 1~2px만 어긋나도(줄간격 렌더링 반올림) 카드 영역(.bb-list-wrap)에 스크롤이 생겼음 — 그 여유분 */
            border:3px solid transparent; border-radius:16px;
            background-image: var(--bg-fill), linear-gradient(135deg, #d9b8ff, #9333ea);
            background-origin: border-box;
            background-clip: padding-box, border-box;
            box-shadow:0 24px 60px rgba(0,0,0,.75);
            z-index:9999999; font-family:'Paperlogy','Lato',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;
			font-weight:900;
			color:var(--tx); flex-direction:column;
			        }
        #bb.bb-light { -webkit-text-stroke: 0.4px currentColor; }
        #bb.open { display:flex; }
		
		#bb, #bb * {
			font-weight: 450 !important;
		}
		
        /* ── 헤더 ── */
        .bb-hd {
            display:flex; flex-direction:column; align-items:center;
            padding:9px 14px 7px; min-height:104px; justify-content:center;   /* 124 → 104: 세로 공간을 카드 영역에 돌려줌 (동숲 주민 100px 이 들어가는 높이) */
            border-radius:16px 16px 0 0;
            flex-shrink:0; position:relative; gap:3px;
        }
        .bb-hd-titlebox {
            position:relative; display:inline-flex; flex-direction:column; align-items:center; gap:3px;
            padding:7px 28px 6px; border-radius:12px;
            border:2.5px solid transparent;
            background-image: linear-gradient(var(--bg), var(--bg)), linear-gradient(135deg, #d9b8ff, #9333ea);
            background-origin: border-box; background-clip: padding-box, border-box;
            cursor:grab;
        }
        .bb-hd-title {
            font-size:calc(24px * var(--bb-ts, 1)); font-weight:900;
            background:linear-gradient(135deg, #6366f1, #ec4899);
            -webkit-background-clip:text; background-clip:text; color:transparent;
            text-shadow:0 0 10px rgba(99,102,241,.45), 0 0 14px rgba(236,72,153,.35);
            display:flex; align-items:center; gap:7px;
        }
        .bb-hd-time { display:flex; align-items:baseline; gap:8px; }
        .bb-clock { font-family:'Paperlogy','Lato',monospace; font-size:calc(15px * var(--bb-ts, 1)); font-weight:900; color:var(--mu); letter-spacing:.8px; }
        .bb-ref   { font-size:calc(14px * var(--bb-ts, 1)); color:var(--mu); font-weight:700; }
        /* 헤더 우측 = [버튼 2줄: 테마·줌·백업·검색] (동숲 주민과 배달/방전/이상 알림 3종은 제목 박스 좌우에 따로 배치) */
        .bb-hd-rightwrap {
            position:absolute; right:14px; top:50%; transform:translateY(-50%);
            display:flex; align-items:center; gap:10px; z-index:500;
        }
        .bb-hd-right { position:relative; display:flex; flex-direction:column; align-items:stretch; gap:6px; }
        .bb-hd-right-row { display:flex; align-items:center; gap:6px; }
        .bb-hd-right-row.right { justify-content:flex-end; }   /* 2줄: 검색창을 오른쪽 끝에 (왼쪽은 비워 둠) */
        .bb-hd-right-row.spread { justify-content:space-between; }   /* 1줄: 테마 버튼(좌) ··· 백업/복원/✕(우) */
        .bb-hd-grp { display:flex; align-items:center; gap:6px; }

        .bb-hd-ico { font-size:calc(14px * var(--bb-ts, 1)); line-height:1; }


        /* 목록 백업/복원 팝업 */
        #bb-bk-pop {
            display:none; position:absolute; top:100%; right:0; margin-top:8px; z-index:600;
            padding:8px 10px 10px; border-radius:10px;
            background:var(--bg); border:2px solid var(--bd2); box-shadow:0 8px 24px rgba(0,0,0,.45);
        }
        #bb-bk-pop.open { display:block; }
        .bb-bk-title { font-size:calc(15px * var(--bb-ts, 1)); font-weight:900; color:var(--tx); margin-bottom:7px; white-space:nowrap; }
        .bb-bk-btns { display:flex; gap:6px; }
        .bb-bk-name { min-width:64px; }


        /* ── 고정 버튼 3종 (왼쪽 동숲 주민의 왼쪽): 3행 — [🔥 배터리 소모 TOP5] / [🐢 저속충전 TOP5] / [🚫 임무 OFF] ── */
        .bb-fixbtns {
            position:absolute; right:calc(50% + 261px); top:50%; transform:translateY(-50%);   /* 오른쪽 끝 = 왼쪽 동숲 주민(제목 왼쪽 151~251px)에서 10px 왼쪽 */
            width:140px; display:grid; grid-template-columns:1fr; gap:4px; z-index:50;   /* 높이 3×26 + 2×4 = 86px (헤더 104px 안) · z-index 는 카드 영역의 .bb-tools(3) 보다 높아야 함 — 안 그러면 그 안의 방전/저속충전 팝업(.bb-fbp, z-index:600)이 같은 z-index:3 인 .bb-tools 뒤로 깔림(같은 값이면 DOM 순서로 승부가 나는데 .bb-tools 가 더 뒤에 있어서 이긴다) */
        }
        /* ── 우측 3종 버튼 (오른쪽 동숲 주민의 오른쪽): 3행 — [🚫 임무 OFF] / [🪫 방전 로그] / [📋 이상 알림] — 왼쪽 고정 버튼과 같은 폭(140px)·높이(26px)·간격(4px) ── */
        .bb-rbtns {
            position:absolute; left:calc(50% + 261px); top:50%; transform:translateY(-50%);   /* 왼쪽 = 오른쪽 동숲 주민(제목 오른쪽 151~251px)에서 10px 오른쪽 */
            width:140px; display:grid; grid-template-columns:1fr; gap:4px; z-index:50;   /* 위와 같은 이유로 .bb-tools 보다 높게 */
        }
        .bb-rbtns > button, .bb-fixbtns > .bb-fb {   /* 좌·우 6개 버튼 공통: 같은 크기(140×26) · 같은 글자 크기(11px) */
            position:relative; width:100%; height:26px; padding:0 2px; gap:2px; border-radius:7px; border:1.5px solid var(--bd2);
            font-size:calc(13px * var(--bb-ts, 1)); font-weight:800;   /* 방전 로그(최근 30일) 같은 긴 이름이 140px 안에 들어가도록 (양쪽 여유 약 6px) */ font-family:inherit; white-space:nowrap; overflow:visible;
            display:inline-flex; align-items:center; justify-content:center; box-sizing:border-box; cursor:pointer;
        }
        .bb-fb {
            position:relative; height:26px; padding:0 7px; border-radius:7px; border:1.5px solid var(--bd2);
            background:var(--sur2); color:var(--tx); font-size:calc(14px * var(--bb-ts, 1)); font-weight:800; font-family:inherit;
            cursor:pointer; white-space:nowrap; box-sizing:border-box;
        }
        .bb-fb:hover { border-color:var(--mu); }
        .bb-fixbtns > .bb-fb-empty { cursor:default; }   /* 빈 버튼: 자리 유지용 (기능은 나중에 추가) */
        .bb-fixbtns > .bb-fb-empty:hover { border-color:var(--bd2); }
        .bb-fb.active { background:var(--bg); border-color:var(--tx); }
        /* 버튼 색: 옅은 무지개 (분홍 배달 → 주황 방전 → 파랑 이상 알림 / 노랑 저속충전 → 보라 임무 OFF). 목록 창이 열려 있으면(active) 같은 색을 한 톤 진하게 + 진한 테두리 */
        #bb-fb-dis  { background:#ffdcc2; border-color:#f0b98d; color:#5a3413; }
        #bb-fb-dis:hover  { background:#ffd0ae; border-color:#e59d62; }
        #bb-fb-dis.active { background:#ffc59b; border-color:#8a4a17; }
        #bb-fb-drain { background:#ffd3cc; border-color:#f0a59c; color:#5c1d16; }
        #bb-fb-drain:hover { background:#ffc4bb; border-color:#e5857a; }
        #bb-fb-drain.active { background:#ffb3a7; border-color:#8a2b1f; }
        #bb-fb-slow { background:#fff3b5; border-color:#e8d374; color:#514510; }
        #bb-fb-slow:hover { background:#ffec96; border-color:#d9bd45; }
        #bb-fb-slow.active { background:#ffe680; border-color:#7d6a0a; }
        #bb-fb-dlog { background:#e6dcff; border-color:#c4b3f0; color:#3b2b66; }
        #bb-fb-dlog:hover { background:#dccfff; border-color:#a893e6; }
        #bb-fb-neglect { background:#ffe1b8; border-color:#eab476; color:#5c3d12; }   /* 방치/미주차: 주차 표지판 느낌의 연한 주황빛 */
        #bb-fb-neglect:hover { background:#ffd394; border-color:#dd9a48; }
        #bb-fb-neglect.active { background:#ffc772; border-color:#8a5a12; }
        .bb-fb-n {   /* 버튼 모서리에 겹쳐 뜨는 숫자 배지 (폭을 차지하지 않음). 3개 버튼 모두 표시, 0 이면 연한 회색 */
            display:none; position:absolute; top:-7px; right:-5px; min-width:17px; height:17px; padding:0 4px;
            border-radius:9px; box-sizing:border-box; color:#fff; font-size:calc(12px * var(--bb-ts, 1)); font-weight:900; line-height:17px;
            text-align:center; box-shadow:0 1px 3px rgba(0,0,0,.3);
        }
        .bb-fb-n.on { display:block; }
        .bb-fb-n.r { background:#dc2626; }
        .bb-fb-n.o { background:#ea580c; }
        .bb-fb-n.b { background:#3b82f6; }
        .bb-fb-n.g { background:#16a34a; }   /* 저속충전 배지: 충전 중인 기체 중에서 감지하는 것이라 초록 */
        .bb-fb-n.y { background:#eab308; }   /* 방치/미주차 배지: 노랑 */
        .bb-fb-n.pk { background:var(--pk); }   /* 배달 로그 배지: 카드의 '배달 중' 표시와 같은 핑크 */
        .bb-fb-n.z { background:var(--sur); color:var(--mu); border:1px solid var(--bd2); line-height:15px; box-shadow:none; }   /* 0대 */

        /* 고정 버튼 목록 창 (버튼 아래에 뜸, 열어 둔 채로 2분마다 자동 갱신) */
        .bb-fbp {
            display:none; position:absolute; left:0; top:calc(100% + 10px); width:480px; max-height:560px;
            flex-direction:column; z-index:600; background:var(--bg); border:2px solid var(--bd2);
            border-radius:10px; box-shadow:0 8px 24px rgba(0,0,0,.35); overflow:hidden;
        }
        .bb-fbp.open { display:flex; }
        .bb-fbp-hd { display:flex; align-items:center; gap:8px; padding:8px 10px 8px 14px; border-bottom:1px solid var(--bd); flex-shrink:0; }
        .bb-fbp-title { font-size:calc(17px * var(--bb-ts, 1)); font-weight:900; color:var(--tx); }
        .bb-fbp-cnt { flex:1; font-size:calc(14px * var(--bb-ts, 1)); font-weight:800; color:var(--mu); }
        .bb-fbp-x {
            width:30px; height:30px; border-radius:6px; flex-shrink:0; cursor:pointer;
            background:rgba(239,68,68,.15); border:1px solid rgba(239,68,68,.3); color:var(--rd); font-size:calc(20px * var(--bb-ts, 1)); font-weight:900;
            display:flex; align-items:center; justify-content:center;
        }
        .bb-fbp-x:hover { background:rgba(239,68,68,.3); }
        .bb-fbp-body { overflow-y:auto; padding:6px 8px 8px; min-height:0; }
        .bb-fbp-note { font-size:calc(12.5px * var(--bb-ts, 1)); line-height:1.45; color:var(--mu); padding:2px 6px 8px; }
        .bb-fbp-empty { padding:22px 8px; text-align:center; font-size:calc(15px * var(--bb-ts, 1)); font-weight:700; color:var(--mu); }
        .bb-fbp-foot { font-size:calc(12.5px * var(--bb-ts, 1)); line-height:1.45; color:var(--mu); padding:6px 6px 2px; }
        .bb-fbp-row {
            display:flex; align-items:center; gap:8px; padding:7px 10px; margin-bottom:5px; border-radius:8px;
            background:var(--sur); border:1.5px solid var(--bd); cursor:pointer; color:var(--tx);
        }
        .bb-fbp-row:hover { background:#f9a8d4; }
        .bb-fbp-dot { width:10px; height:10px; border-radius:50%; flex-shrink:0; }
        .bb-fbp-main { flex:1; min-width:0; display:flex; flex-direction:column; gap:2px; }
        .bb-fbp-line { display:flex; align-items:center; gap:6px; min-width:0; }
        .bb-fbp-name { font-size:calc(15px * var(--bb-ts, 1)); font-weight:800; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
        .bb-fbp-tag { flex-shrink:0; font-size:calc(12px * var(--bb-ts, 1)); font-weight:900; padding:1px 7px; border-radius:9px; }
        .bb-fbp-tag.sure { background:#dc2626; color:#fff; }
        .bb-fbp-tag.est { background:rgba(234,88,12,.15); color:#c2410c; border:1px solid rgba(234,88,12,.5); padding:0 6px; }
        .bb-fbp-sub { font-size:calc(13px * var(--bb-ts, 1)); color:var(--mu); white-space:nowrap; }
        .bb-fbp-now { font-size:calc(14px * var(--bb-ts, 1)); font-weight:800; white-space:nowrap; flex-shrink:0; }
        .bb-fbp-row.sc { display:block; }
        .bb-sc-l1 { display:flex; align-items:center; gap:8px; }
        .bb-sc-l1 .bb-fbp-name { flex:1; min-width:0; }
        .bb-sc-bat { font-size:calc(15px * var(--bb-ts, 1)); font-weight:900; flex-shrink:0; }
        .bb-sc-l2 { display:flex; align-items:center; gap:10px; margin-top:6px; }
        .bb-sc-bar { position:relative; flex:1; min-width:0; height:12px; border-radius:6px; background:var(--sur2); border:1px solid var(--bd2); box-sizing:border-box; overflow:hidden; }
        .bb-sc-base { position:absolute; left:0; top:0; bottom:0; background:rgba(120,110,90,.32); }   /* 충전을 시작하기 전의 배터리 (회색) */
        .bb-sc-fill { position:absolute; top:0; bottom:0; }                                            /* 충전으로 채운 구간 (색: 더딜수록 붉게) */
        .bb-sc-fill.sev-r { background:#dc2626; } .bb-sc-fill.sev-o { background:#ea580c; } .bb-sc-fill.sev-g { background:#16a34a; }
        .bb-sc-rate, .bb-sc-eta { font-size:calc(13px * var(--bb-ts, 1)); color:var(--mu); white-space:nowrap; }
        .bb-sc-l3 { margin-top:4px; font-size:calc(13px * var(--bb-ts, 1)); color:var(--mu); }
        .bb-sc-l3 b { color:var(--tx); font-weight:800; }
        .bb-sc-eta { margin-left:auto; }
        .bb-dr-st { flex-shrink:0; font-size:calc(13px * var(--bb-ts, 1)); font-weight:700; color:var(--mu); }   /* 배터리 소모 목록: 기체의 현재 상태(순찰 중/배달 중 …) */

        /* 동숲 캐릭터 (헤더: 제목 박스 오른쪽) — 캐릭터 선택/저장은 예전 그대로, 캠핑장 배경만 제외 */
        #bb-walker-wrap {   /* 우측 주민: 제목 박스 오른쪽 (좌측 주민과 좌우 대칭, 제목 박스에서 10px 띄움) */
            position:absolute; left:calc(50% + 151px); top:50%; transform:translateY(-50%);
            width:100px; height:100px; z-index:2;
        }
        #bb-walker {
            width:100%; height:100%;
            background-size:contain; background-repeat:no-repeat; background-position:center bottom;
            cursor:pointer; transition:transform .15s;
        }
        #bb-walker:active { transform:scale(0.92); }
        #bb-walker-l { width:100%; height:100%; object-fit:cover; display:block; cursor:default; border:0; }   /* 아토(토끼): <img> 로 표시해야 움짤(webp)이 계속 반복 재생됨 (배경 이미지는 브라우저에 따라 한 번만 재생될 수 있음) */
        #bb-walker-wrap-l {   /* 좌측 주민: 제목 박스 왼쪽 (제목 박스 왼쪽 끝에서 10px 띄워 오른쪽 끝을 맞춤) */
            position:absolute; right:calc(50% + 151px); top:50%; transform:translateY(-50%);
            width:100px; height:100px; z-index:1;
        }
        .bb-walker-arrow {
            position:absolute; top:50%; transform:translateY(-50%);
            width:22px; height:22px; border-radius:50%;
            background:rgba(20,20,22,.55); border:1px solid rgba(255,255,255,.2);
            color:#fff; font-size:calc(17px * var(--bb-ts, 1)); font-weight:900; line-height:1; padding:0;
            display:flex; align-items:center; justify-content:center;
            cursor:pointer; z-index:2;
            opacity:0; transition:opacity .15s, background .15s;
        }
        #bb-walker-wrap:hover .bb-walker-arrow, #bb-walker-wrap:hover #bb-walker-toggle,
        #bb-walker-wrap-l:hover #bb-walker-l-toggle { opacity:1; }   /* 좌측(아토)은 화살표가 없으므로 토글 버튼만 */
        .bb-walker-arrow.left  { left:0; }
        .bb-walker-arrow.right { right:0; }
        .bb-walker-arrow:hover { background:rgba(20,20,22,.85); }
        .bb-walker-arrow:active { transform:translateY(-50%) scale(0.9); }
        #bb-walker-toggle, #bb-walker-l-toggle {
            position:absolute; top:0; right:0; min-width:34px; height:20px; padding:0 6px;
            border-radius:6px; background:var(--sur2); border:1px solid var(--bd2);
            color:var(--tx); font-size:calc(13px * var(--bb-ts, 1)); font-weight:900; cursor:pointer;
            display:flex; align-items:center; justify-content:center;
            z-index:2; opacity:0; transition:opacity .15s, background .15s, color .15s;
        }
        #bb-walker-toggle:hover, #bb-walker-l-toggle:hover { border-color:var(--mu); }
        #bb-walker-toggle.off, #bb-walker-l-toggle.off { opacity:1; color:var(--rd); border-color:rgba(239,68,68,.3); background:rgba(239,68,68,.1); }
        /* 말풍선: 캐릭터 왼쪽으로 뜸(가운데 제목 위를 덮어도 무방). 클릭을 가로채지 않도록 pointer-events:none */
        #bb-walker-bubble {
            position:absolute; top:50%; right:calc(100% + 14px); transform:translateY(-50%);
            width:250px; min-height:50px; box-sizing:border-box;
            background:#fdf6e3; border-radius:20px; padding:10px 18px;
            font-size:calc(17px * var(--bb-ts, 1)); color:#5c4a2a; font-weight:700; line-height:1.4;
            box-shadow:0 4px 12px rgba(0,0,0,.35);
            z-index:3; display:none; pointer-events:none;
            font-family:'Paperlogy','Lato',-apple-system,sans-serif; -webkit-text-stroke:0;
        }
        #bb-walker-bubble.open { display:block; }
        #bb-walker-bubble::after {
            content:''; position:absolute; top:50%; right:-13px; transform:translateY(-50%);
            width:0; height:0;
            border-top:8px solid transparent; border-bottom:8px solid transparent;
            border-left:14px solid #fdf6e3;
        }
        #bb-walker-bubble b { font-weight:900; color:#a8460c; }

        .bb-btn {
            height:32px; padding:0 12px; border-radius:6px; border:1px solid var(--bd2);
            background:var(--sur2); color:var(--tx); font-size:calc(16px * var(--bb-ts, 1));
            font-family:inherit; font-weight:700; cursor:pointer; white-space:nowrap;
            display:inline-flex; align-items:center; justify-content:center; box-sizing:border-box;
        }
        .bb-btn:hover { border-color:var(--mu); }
        #bb-theme-btn, #bb-lighttheme-btn { min-width:38px; padding:0 8px; font-size:calc(18px * var(--bb-ts, 1)); }   /* 이모지만 표시 */
        .bb-btn.rm {
            border-color:rgba(239,68,68,.3); color:var(--rd); background:rgba(239,68,68,.15);
            min-width:76px; text-align:center;   /* ← 이 두 개 추가 */
        }
        .bb-btn.rm:hover { background:rgba(239,68,68,.25); }
        .bb-xbtn {
            width:32px; height:32px; border-radius:6px;
            background:rgba(239,68,68,.15); border:1px solid rgba(239,68,68,.3);
            color:var(--rd); font-size:calc(15px * var(--bb-ts, 1)); cursor:pointer;
            display:flex; align-items:center; justify-content:center; font-weight:900;
        }
        .bb-xbtn:hover { background:rgba(239,68,68,.3); }
        /* 글자 키우기: 본문 글자는 --bb-tg 배율 그대로, 버튼은 그 40% 만큼만(버튼이 커지지 않게), 상단 헤더는 원래 크기 유지(레이아웃 보존) */
        button, [role="button"], .bb-hd, .bb-hd * { --bb-ts: calc(1 + (var(--bb-tg, 1) - 1) * .4); }
        .bb-hd, .bb-hd * { --bb-ts: 1 !important; }
        .zoom-btn {
            padding:3px 8px; border-radius:5px; border:1px solid var(--bd2);
            background:var(--sur2); color:var(--tx); font-size:14px;
            font-weight:900; cursor:pointer; line-height:1.5; font-family:inherit;
        }
        .zoom-label { font-size:16px; color:var(--tx); font-weight:700; min-width:34px; text-align:center; }

        /* 검색 */
        .bb-si-wrap { position:relative; flex:0 0 230px; min-width:230px; }   /* 폭 고정 230px (안내 문구가 잘리지 않는 폭) — 남는 자리는 채우지 않고 비워 둠 */
        .bb-si-excl {   /* 검색창 왼쪽: 요기요/성남형 배달 기체 제외 체크박스 (2줄 라벨) */
            display:flex; align-items:center; gap:5px; flex:0 0 auto; cursor:pointer; user-select:none;
            padding:3px 8px; border-radius:8px; border:1.5px solid var(--bd2); background:var(--sur2);
        }
        .bb-si-excl:hover { border-color:var(--mu); }
        .bb-si-excl input { width:14px; height:14px; margin:0; flex-shrink:0; accent-color:var(--bl); cursor:pointer; }
        .bb-si-excl .tx { display:flex; flex-direction:column; line-height:1.15; font-size:calc(12.5px * var(--bb-ts, 1)); font-weight:700; color:var(--mu); }
        .bb-si-excl input:checked ~ .tx { color:var(--tx); }
        .bb-si {
            width:100%; box-sizing:border-box; max-width:100%; background:var(--sur2); border:1px solid var(--bd2);
            border-radius:7px; padding:6px 10px 6px 26px;
            color:var(--tx); font-size:calc(16px * var(--bb-ts, 1)); outline:none; font-family:inherit;
        }
        .bb-si:focus { border-color:var(--bl); }
        .bb-si::placeholder { color:var(--mu); }
        .bb-si-icon { position:absolute; left:8px; top:50%; transform:translateY(-50%); font-size:calc(16px * var(--bb-ts, 1)); color:var(--mu); pointer-events:none; }
        #bb-dd {
            position:absolute; top:calc(100% + 4px); right:0; width:300px;   /* 입력창은 좁아도 목록은 넓게 */
            background:var(--sur2); border:1px solid var(--bd2);
            border-radius:8px; overflow:hidden;
            box-shadow:0 8px 24px rgba(0,0,0,.7); z-index:99999999; display:none;
            max-height:240px; overflow-y:auto;
        }
        #bb-dd.open { display:block; }
        .bb-di {
            padding:8px 12px; font-size:calc(16px * var(--bb-ts, 1)); font-weight:700; cursor:pointer;
            display:flex; align-items:center; gap:6px;
            border-bottom:1px solid var(--bd); color:var(--tx);
            transition:background .1s;
        }
        .bb-di:last-child { border-bottom:none; }
        .bb-di:hover, .bb-di.bb-di-focus { background:var(--bd); }
        .bb-di-name { flex:1; }
        .bb-di-icon { font-size:calc(14px * var(--bb-ts, 1)); flex-shrink:0; }
        .bb-di-plus { font-size:calc(17px * var(--bb-ts, 1)); color:var(--gn); font-weight:900; flex-shrink:0; margin-left:4px; }

        /* ── 기체 리스트 (통합 그리드: 한 줄 = 기체 1대) ── */
        /* 본문 = 좌(기체 리스트 + 퀵바) | 우(다중 모니터링 중 기체) */
        .bb-body { display:flex; align-items:stretch; flex:1 1 auto; min-height:0; }   /* 남는 높이를 차지하고, 넘치면 카드 영역이 줄어들며 그 안에서 스크롤 */
        /* 배경 이미지: 이 본문(기체 카드 영역 ~ 하단)에만 깔림. z-index:-1 = #bb 의 테마 색 배경 위, 모든 카드·글자 아래. 클릭은 통과 */
        .bb-body { position:relative; }
        .bb-body::before {
            content:''; position:absolute; inset:0; z-index:-1; pointer-events:none;
            background:url('${BB_BG_URL}') center / cover no-repeat; opacity:${BB_BG_OPACITY};
            /* 상단 경계 페이드: 맨 위는 투명 → BB_BG_FADE_PX 아래부터 완전히 보임 (헤더 테마 색과 자연스럽게 섞임). ease-out 형태로 여러 단계를 줘서 띠(밴딩) 없이 부드럽게 */
            -webkit-mask-image:linear-gradient(to bottom, transparent 0, rgba(0,0,0,.18) ${BB_BG_FADE_PX * 0.25}px, rgba(0,0,0,.5) ${BB_BG_FADE_PX * 0.55}px, rgba(0,0,0,.85) ${BB_BG_FADE_PX * 0.8}px, #000 ${BB_BG_FADE_PX}px);
                    mask-image:linear-gradient(to bottom, transparent 0, rgba(0,0,0,.18) ${BB_BG_FADE_PX * 0.25}px, rgba(0,0,0,.5) ${BB_BG_FADE_PX * 0.55}px, rgba(0,0,0,.85) ${BB_BG_FADE_PX * 0.8}px, #000 ${BB_BG_FADE_PX}px);
        }
        .bb-main { flex:0 0 1340px; min-width:0; min-height:0; display:flex; flex-direction:column; }   /* 1340 = 카드 318×4 + 간격 12×3 + 좌우 여백 16×2 (퀵바 내용이 길어져도 우측 영역을 밀지 않도록 고정) */
        /* 기체 카드 영역: 기체가 많아 창이 화면보다 커지면 창 전체가 아니라 이 영역 안에서만 스크롤 (스크롤바 = 다중 모니터링 영역 바로 왼쪽) */
        .bb-list-wrap {
            flex:1 1 auto; min-height:0; overflow-y:auto; overflow-x:hidden;
            padding:10px 8px 10px 16px; scrollbar-gutter:stable;   /* 스크롤바 자리를 항상 확보 → 생겼다 사라져도 카드가 밀리지 않음 */
        }
        .bb-list-wrap::-webkit-scrollbar { width:6px; }
        .bb-list-wrap::-webkit-scrollbar-track { background:transparent; }
        .bb-list-wrap::-webkit-scrollbar-thumb { background:var(--bd2); border-radius:3px; }
        .bb-list-wrap::-webkit-scrollbar-thumb:hover { background:var(--mu); }
        @supports not selector(::-webkit-scrollbar) { .bb-list-wrap { scrollbar-width:thin; scrollbar-color:var(--bd2) transparent; } }
        /* 카드 제거 모드: '모든 기체 카드 영역'(즐겨찾기 + 카드 목록)만 또렷하게 두르고, 나머지(헤더·퀵바·다중 모니터링/이석 패널)는 살짝 어둡게 — 지금 무엇을 골라야 하는지 한눈에 보이도록 */
        #bb.bb-rm-mode .bb-hd, #bb.bb-rm-mode .bb-quick, #bb.bb-rm-mode .bb-mm {
            opacity:.4; filter:saturate(.6); transition:opacity .25s ease, filter .25s ease;
        }
        #bb.bb-rm-mode .bb-list-wrap {
            box-shadow:inset 0 0 0 3px var(--rd), inset 0 0 22px 2px rgba(239,68,68,.35); transition:box-shadow .25s ease;
            /* 안쪽으로만 번지는 그림자(inset)를 씀 — 바깥쪽(outset) 그림자는 #bb 자체의 overflow-x:hidden 에 걸려 왼쪽이 잘려 보였음 */
            /* border-radius 는 일부러 안 씀 — overflow-y:auto 스크롤 컨테이너에 border-radius 를 같이 주면
               브라우저 네이티브 스크롤바가 둥근 모서리 자리에서 어긋나게 그려지면서(특히 스크롤 중) 빨간 테두리가
               스크롤바에 걸려 잘려 보이는 현상이 있었음. 각진 테두리로 바꿔 스크롤바와 겹치는 자리를 없앰 */
        }
        /* 카드 영역 = [즐겨찾기] [순찰 중 + 배달 중] [그 외 (2열)] — 각 영역은 '제목 줄(카드 1줄 높이) + 카드 칸'이고, 카드가 넘치면 그 영역 안에서만 스크롤됨 */
        .bb-lists { --row-h:33px; --row-gap:5px; --col-h:793px; display:flex; align-items:flex-start; gap:12px; }   /* 793 = 제목 1줄 + 카드 20줄 (33×21 + 5×20) */
        .bb-fcol, .bb-mid, .bb-oth {
            position:relative; height:var(--col-h); box-sizing:border-box; flex:0 0 auto;
            display:flex; flex-direction:column; gap:var(--row-gap);
            outline:2px solid var(--bd2); outline-offset:3px; border-radius:8px;   /* 다중 모니터링 영역(.bb-mm-box) 테두리와 같은 색·두께. 열 사이 간격 12px 안에 들어가도록 offset 3px */
        }
        /* 영역 외곽선: 각 제목 줄과 같은 색의 얇은 선 (즐겨찾기 골드 / 순찰 파랑 / 배달 핑크) */
        .bb-fcol { outline:1.5px solid #f2c230; }
        .bb-oth  { outline:1.5px solid #3b82f6; }
        .bb-mid  { outline:1.5px solid #ff1493; }
        .bb-fcol, .bb-mid { width:318px; }
        .bb-oth { width:648px; }   /* 순찰 기체 = 2·3열 */   /* 318×2 + 12 */
        .bb-scroll {   /* 영역 안의 카드 칸 — 넘치면 이 칸만 스크롤 (스크롤바는 숨기고 휠로 이동). 안쪽 여백 2px + 음수 마진 2px = 위치는 그대로, 카드 호버 테두리가 잘리지 않게 하는 용도 */
            display:grid; grid-auto-rows:var(--row-h); row-gap:var(--row-gap); align-content:start;
            box-sizing:border-box; padding:2px; margin:-2px; min-height:0; overflow-y:auto; overflow-x:hidden;
        }
        .bb-scroll::-webkit-scrollbar { width:8px; }   /* 카드가 넘칠 때만 나타남 — 나타나면 카드가 8px 좁아지며 자리를 내줌 */
        .bb-scroll::-webkit-scrollbar-track { background:rgba(0,0,0,.08); border-radius:4px; }
        .bb-scroll::-webkit-scrollbar-thumb { background:var(--mu); border-radius:4px; }
        .bb-scroll::-webkit-scrollbar-thumb:hover { background:var(--tx); }
        @supports not selector(::-webkit-scrollbar) { .bb-scroll { scrollbar-width:thin; scrollbar-color:var(--mu) rgba(0,0,0,.08); } }
        .bb-row-star { flex-shrink:0; margin-left:-2px; font-size:calc(14px * var(--bb-ts, 1)); line-height:1; color:#d4a017; }   /* 순찰/배달 열로 옮겨 간 즐겨찾기 기체 표시 */
        .bb-fcol > .bb-scroll { flex:1 1 auto; width:322px; }   /* 폭 고정: 접히는 동안 내용이 다시 배치되지 않고 잘리며 슬라이드됨 */
        .bb-fcol > .bb-colhd { width:318px; }
        /* 즐겨찾기 열 접기: 접으면 왼쪽 골드 세로줄(레일)이 되고, 오른쪽 열들이 왼쪽으로 슬라이드해서 당겨짐 */
        .bb-fcol { overflow:clip; overflow-clip-margin:4px; transition:width .3s cubic-bezier(.4,0,.2,1); }
        .bb-fcol.collapsed { width:46px; }
        .bb-fcol > .bb-colhd, .bb-fcol > .bb-scroll { visibility:visible; transition:visibility 0s; }
        .bb-fcol.collapsed > .bb-colhd, .bb-fcol.collapsed > .bb-scroll { visibility:hidden; transition:visibility 0s .3s; }   /* 접힌 뒤에는 클릭/포커스도 막음 */
        .bb-colhd.fav { position:relative; }
        .bb-fold, .bb-fold-rail .ar {
            width:24px; height:24px; padding:0; flex:none; border-radius:6px; border:1px solid rgba(63,46,0,.35);
            background:rgba(63,46,0,.12); color:#3f2e00; cursor:pointer; display:flex; align-items:center; justify-content:center;
        }
        .bb-fold:hover, .bb-fold-rail .ar:hover { background:rgba(63,46,0,.26); }
        .bb-fold svg, .bb-fold-rail .ar svg { width:14px; height:14px; display:block; }
        .bb-fold { position:absolute; left:5px; top:50%; transform:translateY(-50%); }
        .bb-fold-rail {
            position:absolute; left:0; top:0; bottom:0; width:46px; box-sizing:border-box; z-index:3;
            display:flex; flex-direction:column; align-items:center; gap:10px; padding:6px 0 10px;
            border-radius:8px; border:1.5px solid #c79a0a; background:#f2c230; color:#3f2e00; cursor:pointer;
            opacity:0; pointer-events:none; transition:opacity .12s;
        }
        .bb-fcol.collapsed .bb-fold-rail { opacity:1; pointer-events:auto; transition:opacity .2s .12s; }
        .bb-fold-rail:hover { filter:brightness(1.06); }
        .bb-fold-rail .rt { writing-mode:vertical-rl; font-size:calc(20px * var(--bb-ts, 1)); letter-spacing:3px; white-space:nowrap; }
        #bb .bb-fold-rail .rt { font-weight:700 !important; }
        .bb-fold-rail .rn { min-width:26px; height:20px; padding:0 6px; box-sizing:border-box; border-radius:10px; font-size:calc(15px * var(--bb-ts, 1)); line-height:20px; text-align:center; background:rgba(63,46,0,.15); }
        .bb-fold-rail.warn { background:#ef4444; border-color:#b91c1c; color:#fff; }
        .bb-fold-rail.warn .rn { background:rgba(255,255,255,.28); }
        .bb-fold-rail.bb-drop-over { filter:brightness(1.12); }
        /* 정렬 방식 토글 (이름순 ↔ 상태별): 두 선택지가 처음부터 나란히 보이고, 노란 알약이 현재 방식 쪽에 놓임 */
        .bb-sortseg {
            position:relative; flex:1 1 0; min-width:0; height:var(--row-h); box-sizing:border-box; padding:2px;
            display:grid; grid-template-columns:1fr 1fr; align-items:center; border-radius:8px; border:1.5px solid var(--bd2);
            background:var(--sur2); cursor:pointer; user-select:none; outline:none;
        }
        .bb-sortseg:hover, .bb-sortseg:focus-visible { border-color:var(--mu); }
        .bb-sortseg .thumb {
            position:absolute; top:2px; bottom:2px; left:2px; width:calc(50% - 2px); box-sizing:border-box; border-radius:6px;
            background:#fff3b5; border:1.5px solid #d9bd45; box-shadow:0 1px 3px rgba(0,0,0,.2);
            transition:transform .22s cubic-bezier(.4,0,.2,1);
        }
        .bb-sortseg.status .thumb { transform:translateX(100%); }
        .bb-sortseg .seg { position:relative; z-index:1; text-align:center; font-size:calc(15.5px * var(--bb-ts, 1)); white-space:nowrap; color:var(--mu); transition:color .2s; }
        #bb .bb-sortseg .seg { font-weight:700 !important; }
        .bb-sortseg:not(.status) .seg[data-mode="name"], .bb-sortseg.status .seg[data-mode="status"] { color:#4a3f0d; }
        .bb-sec-deliv { flex:1 1 auto; }   /* 배달 기체 = 4열 전체 */
        .bb-scroll:empty { align-content:center; }
        .bb-scroll:empty::after { content:attr(data-empty); text-align:center; font-size:calc(14.5px * var(--bb-ts, 1)); line-height:1.4; color:var(--mu); }
        .bb-list { grid-template-columns:repeat(2,minmax(0,1fr)); column-gap:12px; grid-auto-flow:column; }   /* 그 외: 3열 → 4열 순서로 세로 우선 채움 (행 수는 JS 가 지정) */
        .bb-scroll.bb-drop-over { background:rgba(96,165,250,.10); border-radius:8px; }
        /* 제목 줄: 카드 1줄과 같은 높이 · 글자는 크게 · 색 = 즐겨찾기 골드 / 순찰 파랑 / 배달 핑크 / 그 외 검정 */
        .bb-colhd {
            height:var(--row-h); flex:0 0 auto; box-sizing:border-box; display:flex; align-items:center; justify-content:center; gap:8px;
            border-radius:8px; border:1.5px solid; font-size:calc(20px * var(--bb-ts, 1)); letter-spacing:.3px; white-space:nowrap; overflow:hidden;
        }
        #bb .bb-colhd { font-weight:700 !important; }
        .bb-colhd .n { min-width:26px; height:20px; padding:0 7px; border-radius:10px; font-size:calc(15px * var(--bb-ts, 1)); line-height:20px; text-align:center; background:rgba(255,255,255,.28); }
        .bb-colhd.fav    { background:#f2c230; border-color:#c79a0a; color:#3f2e00; }
        .bb-colhd.fav .n { background:rgba(63,46,0,.15); }
        .bb-colhd.patrol { background:#3b82f6; border-color:#2563eb; color:#fff; }
        .bb-colhd.deliv  { background:#ff1493; border-color:#d10a77; color:#fff; }
        .bb-colhd.oth    { background:#a3a9b2; border-color:#737a85; color:#1f2328; }
        .bb-colhd.oth .n { background:rgba(255,255,255,.4); }
        .bb-colhd.warn   { background:#ef4444; border-color:#b91c1c; color:#fff; }
        .bb-oth-hd { display:grid; grid-template-columns:318px 318px; column-gap:12px; flex:0 0 auto; }   /* 3열 제목(그 외) | 4열 제목 자리(이름 순 정렬 / 카드 제거 버튼) */
        .bb-tools { display:flex; gap:6px; align-items:stretch; height:var(--row-h); }
        .bb-tool-btn { flex:1 1 0; min-width:0; height:33px; padding:0 8px; gap:6px; font-size:calc(16px * var(--bb-ts, 1)); }
        .bb-tool-btn.rm { min-width:0; }
        #bb-rmbtn { background:#dbeeff; border-color:#a9d2f5; color:#1f4a6e; }                     /* 카드 제거: 옅은 파스텔 하늘색 */
        #bb-rmbtn:hover { background:#c9e5ff; border-color:#87bff0; }
        #bb-rmbtn.rm { background:#8ec8f7; border-color:#4a9fe0; color:#0f3556; }                  /* 제거 모드(완료 대기): 진한 하늘색으로 활성 표시 */
        #bb-rmbtn.rm:hover { background:#7dbef3; }
        .bb-tool-ico { display:inline-flex; width:16px; height:16px; flex-shrink:0; }
        .bb-tool-ico svg { width:16px; height:16px; display:block; }
        .bb-list-empty {
            grid-column:1 / -1; grid-row:1; padding:56px 8px; text-align:center;
            font-size:calc(17px * var(--bb-ts, 1)); color:var(--mu);
        }

        @keyframes bb-warnBlink {
            0%,100% { border-color:var(--rd); box-shadow:0 0 0 1px var(--rd); }
            50%     { border-color:transparent; box-shadow:none; }
        }
        @keyframes bb-marquee { 0%{transform:translateX(0)} 100%{transform:translateX(-60%)} }
        @keyframes bb-pctSlide {
            0%     { transform:translateX(0);    opacity:1; }
            42%    { transform:translateX(0);    opacity:1; }
            50%    { transform:translateX(-10px);  opacity:0; }
            50.01% { transform:translateX(8px);   opacity:0; }
            92%    { transform:translateX(8px);   opacity:0; }
            100%   { transform:translateX(0);    opacity:1; }
        }

        .bb-row {
            position:relative; display:flex; align-items:center; gap:6px;
            height:33px; padding:0 6px 0 8px;   /* 30px → 33px (+10%) */ border-radius:8px;
            background:var(--sur); border:1.5px solid var(--row-bd, var(--bd));
            cursor:grab;
            user-select:none;
            transition:background .15s, opacity .15s;   /* 외곽선(border-color/box-shadow)은 transition 없이 즉시 반응 */
        }
        .bb-row.delivering { border-color:var(--pk); box-shadow:0 0 0 1px var(--pk); }   /* 배달 중: 핫핑크 외곽선 (호버보다 먼저 선언 → 호버 시에는 연핑크로 바뀜) */
        .bb-row:hover { border-color:#f9a8d4; box-shadow:0 0 0 1px #f9a8d4; }   /* 연핑크, 1.5px → 약 2.5px */
        .bb-row:active { cursor:grabbing; }
        .bb-row.warn-bat { animation:bb-warnBlink .8s infinite; }
        .bb-row.dragging { opacity:.3; }
        .bb-row.dragover { border-color:var(--bl)!important; box-shadow:0 0 0 1px var(--bl); }
        .bb-row.selectable { cursor:pointer; }
        .bb-row.selectable:hover { border-color:rgba(239,68,68,.5); background:rgba(239,68,68,.04); box-shadow:0 0 0 1px rgba(239,68,68,.5); }
        .bb-row.selected { border-color:var(--rd)!important; background:var(--rd2)!important; }
        .bb-row.selected::after {
            content:'✕'; position:absolute; top:50%; left:50%;
            transform:translate(-50%,-50%);
            color:var(--rd); font-size:calc(20px * var(--bb-ts, 1)); font-weight:900; opacity:.9; pointer-events:none;
        }
        .bb-row-dot { width:10px; height:10px; border-radius:50%; flex-shrink:0; }   /* 8 → 10px */
        .bb-row-name {
            flex:1; min-width:0; font-size:calc(17px * var(--bb-ts, 1)); font-weight:700; color:var(--tx);
            white-space:nowrap; overflow:hidden; text-overflow:ellipsis;
        }
        .bb-row-name.bb-marquee { overflow:visible; animation:bb-marquee 3s linear 0.5s 1 forwards; }

        /* 우측 배터리 슬롯 — 폭을 고정해 모든 행의 배터리 바 위치를 열 안에서 정렬 */
        /* 전원 OFF 슬롯: 두 줄 (1줄 "OFF | 마지막 통신" / 2줄 "09/19, 17:53"), 오른쪽 정렬 */
        .bb-row-off {   /* 두 줄 모두 왼쪽 정렬 (슬롯 자체는 카드 오른쪽 끝에 붙음) */
            display:flex; flex-direction:column; align-items:flex-start; justify-content:center;
            flex-shrink:0; min-width:56px; line-height:1;
        }
        .bb-off-l1, .bb-off-l2 { display:flex; align-items:baseline; white-space:nowrap; }
        .bb-off-a { display:inline-block; min-width:29px; }   /* 두 줄의 첫 칸 폭을 맞춰 "|" 가 세로로 정렬됨 */
        .bb-off-tag { font-size:calc(13px * var(--bb-ts, 1)); font-weight:900; letter-spacing:.2px; color:var(--off-main); }
        .bb-off-sep { font-style:normal; font-size:calc(12px * var(--bb-ts, 1)); margin:0 4px; color:var(--off-sub); opacity:.55; }
        .bb-off-lbl { font-size:calc(11.5px * var(--bb-ts, 1)); color:var(--off-sub); }
        .bb-off-l2 {
            margin-top:3px; font-size:calc(12.5px * var(--bb-ts, 1)); color:var(--off-date);
            font-variant-numeric:tabular-nums; letter-spacing:.2px;
        }
        .bb-off-none { color:var(--off-date); }
        .bb-row-batt {
            position:relative; display:inline-block; width:56px; height:20px; border-radius:4px;
            background:var(--sur2); border:1.5px solid var(--bd2);
            overflow:hidden; box-sizing:border-box; vertical-align:middle; flex-shrink:0;
        }
        .bb-row-batt-fill { position:absolute; left:0; top:0; bottom:0; transition:width .5s ease; }
        .bb-row-batt-pct {
            position:absolute; inset:0; display:flex; align-items:center; justify-content:center;
            font-size:calc(14px * var(--bb-ts, 1)); font-weight:900; font-family:'Paperlogy','Lato',monospace;   /* 11 → 12px */
            color:var(--pct-fill); text-shadow:var(--pct-shadow);
            letter-spacing:-0.3px; pointer-events:none; white-space:nowrap;
        }
        .bb-row-batt-pct.lowbat, .bb-row-pctx.lowbat { color:#dc2626; }   /* 배터리 21% 이하: 수치 글자도 빨간색으로 */
        .bb-row-pct-wrap {
            position:relative; display:inline-block; width:56px; height:20px;
            overflow:hidden; flex-shrink:0; text-align:right;
        }
        .bb-row-pct-val, .bb-row-pct-off {
            position:absolute; top:0; right:0; white-space:nowrap;
            animation:bb-pctSlide 8s ease-in-out infinite;
        }
        .bb-row-pct-val { display:flex; align-items:center; height:20px; }
        .bb-row-pct-off { font-size:calc(13px * var(--bb-ts, 1)); font-weight:900; line-height:20px; color:rgba(239,68,68,.8); animation-delay:-4s; }
        /* 카드 전체 배터리바 모드 (#bb.bb-wbatt): 카드 배경이 배터리 바가 됨 — 배터리 % 만큼 상태색으로 채워지고, 수치는 오른쪽 정렬 그대로. 두 표현을 모두 그려 두고 CSS 로만 전환 (전환할 때 다시 그리지 않음) */
        .bb-row-wbar { display:none; position:absolute; inset:0; z-index:-1; border-radius:6.5px; overflow:hidden; pointer-events:none; }
        .bb-row-wbar > i { position:absolute; left:0; top:0; bottom:0; }
        .bb-row-pctx { display:none; min-width:56px; text-align:right; font-size:calc(15px * var(--bb-ts, 1)); font-weight:900; font-family:'Paperlogy','Lato',monospace; color:var(--tx); white-space:nowrap; }
        #bb.bb-wbatt .bb-row { isolation:isolate; }   /* 채움(z-index:-1)이 카드 배경 위, 글자 아래에 깔리도록 */
        #bb.bb-wbatt .bb-row-wbar { display:block; }
        #bb.bb-wbatt .bb-row-batt { display:none; }
        #bb.bb-wbatt .bb-row-pctx { display:inline-block; }
        /* 카드 전체 모드: 상태 점이 채움과 같은 색이라 묻히므로 크림색 링 + 얇은 진한 테두리를 둘러 채움 위/빈 곳 어디서나 또렷하게 */
        #bb.bb-wbatt .bb-row-dot { box-shadow:0 0 0 1px #fffaf0, 0 0 0 1.5px rgba(43,36,24,.5); margin:0 2px 0 1px; }
        .bb-row-plug { font-size:calc(13px * var(--bb-ts, 1)); line-height:1; flex-shrink:0; }   /* 있을 때만 표시 (자리 예약 없음) — 배터리 바 왼쪽 */

        /* ── 우측: 다중 모니터링 중 기체 (세로 직사각형 영역) ── */
        .bb-mm { flex:1 1 0; min-width:0; position:relative; margin:10px 16px 10px 6px; }
        .bb-mm-box {
            position:absolute; inset:0; display:block;
            border:2px solid var(--bd2); border-radius:8px; background:var(--bg); overflow:hidden;
        }
        .bb-mm-head {
            flex:0 0 auto; padding:5px 8px 4px; text-align:center;
            background:var(--sur); border-bottom:1px solid var(--bd);
        }
        .bb-mm-title { font-size:calc(18.5px * var(--bb-ts, 1)); font-weight:900; color:var(--tx); }
        .bb-mm-count { color:var(--rd); }
        .bb-mm-note { font-size:calc(13.5px * var(--bb-ts, 1)); font-weight:400; color:var(--mu); white-space:nowrap; }
        .bb-mm-sub { margin-top:1px; font-size:calc(13.5px * var(--bb-ts, 1)); line-height:1.3; color:var(--mu); }
        .bb-mm-sub.warn { color:var(--or); }
        .bb-mm-body {
            flex:1 1 auto; min-height:0; overflow-y:auto;
            display:flex; flex-direction:column; gap:5px; padding:6px;
        }
        .bb-mm-body:empty::before {   /* 카드가 들어오면 자동으로 사라지는 빈 상태 문구 */
            content:'다중 모니터링 중인 기체 없음'; margin:auto; font-size:calc(15px * var(--bb-ts, 1)); color:var(--mu);
        }
        .bb-mm-card {   /* 기체 카드 = 기존 행(30px) 두 줄 두께 (30 + 5 + 30) */
            flex:0 0 auto; height:65px; box-sizing:border-box;
            display:flex; flex-direction:column; justify-content:center; gap:5px;
            padding:0 10px;
            background:var(--sur); border:1.5px solid var(--bd); border-radius:8px;
        }
        /* 1줄: 기체명 · 순찰 중 · 시작 시각 ··········· 요원 */
        .bb-mm-l1 { display:flex; align-items:baseline; gap:8px; min-width:0; }
        .bb-mm-name {
            flex:0 1 auto; min-width:0; font-size:calc(17px * var(--bb-ts, 1)); font-weight:700; color:var(--tx);
            white-space:nowrap; overflow:hidden; text-overflow:ellipsis;
        }
        .bb-mm-st { flex-shrink:0; display:inline-flex; align-items:center; gap:5px; font-size:calc(15px * var(--bb-ts, 1)); color:var(--bl); white-space:nowrap; }
        .bb-mm-dot { width:8px; height:8px; border-radius:50%; background:var(--bl); }
        .bb-mm-since { flex-shrink:0; margin-left:-3px; font-size:calc(14px * var(--bb-ts, 1)); color:var(--mu); white-space:nowrap; }
        .bb-mm-staff {
            flex:0 1 auto; min-width:0; max-width:45%; margin-left:auto;
            font-size:calc(15px * var(--bb-ts, 1)); color:var(--tx); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;
        }
        #bb.bb-light .bb-mm-staff { color:#000; }   /* 라이트: 검정 (굵기는 기본) — 다크는 배경이 어두워 밝은 글자색 유지 */
        /* 2줄: 현재 POI ··········· N분째 미갱신 */
        .bb-mm-l2 { display:flex; align-items:baseline; gap:6px; min-width:0; font-size:calc(15px * var(--bb-ts, 1)); }
        .bb-mm-poi { flex:0 1 auto; min-width:0; color:var(--tx); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
        .bb-mm-act { flex-shrink:0; font-size:calc(14px * var(--bb-ts, 1)); color:var(--mu); white-space:nowrap; }
        .bb-mm-stale { flex-shrink:0; margin-left:auto; color:var(--or); white-space:nowrap; }
        .bb-mm-card.anomaly { border-color:var(--or); animation:bb-mmBlink 1s infinite; }
        #bb.bb-light .bb-mm-stale, #bb.bb-light .bb-mm-sub.warn { color:#c2410c; }
        @keyframes bb-mmBlink {
            0%,100% { border-color:var(--or); box-shadow:0 0 0 1px var(--or); }
            50%     { border-color:transparent; box-shadow:none; }
        }

        /* ══════════════════════════════════════════════════════════
           이석/착석 현황 (SECTION 17) — 다중 모니터링 영역과 좌우 슬라이드 전환
           ══════════════════════════════════════════════════════════ */
        .bb-mm-track { display:flex; width:200%; height:100%; transition:transform .32s cubic-bezier(.4,0,.2,1); }
        .bb-mm-track.att { transform:translateX(-50%); }
        .bb-mm-page { flex:0 0 50%; width:50%; min-width:0; height:100%; display:flex; flex-direction:column; position:relative; }
        .bb-mm-head { position:relative; padding-right:66px; }   /* 우측 '이석 »' 버튼 자리 */
        .bb-mm-nav {
            height:26px; padding:0 9px; border-radius:6px; border:1.5px solid var(--bd2);
            background:var(--sur2); color:var(--tx); font-size:calc(15px * var(--bb-ts, 1)); font-family:inherit;
            cursor:pointer; white-space:nowrap; display:inline-flex; align-items:center; justify-content:center; flex:none;
        }
        .bb-mm-nav:hover { border-color:var(--mu); }
        #bb-iv-all { background:#ffd9e4; border-color:#f2a7bf; color:#5c2233; }   /* 이석 현황 / 개입카드 현황의 '자세히': 카드 제거(#bb-rmbtn)와 같은 파스텔 연핑크 */
        #bb-iv-all:hover { background:#ffc9d9; border-color:#ea86a5; }
        #bb-att-detailbtn { background:#d6f5e3; border-color:#8fd3ac; color:#14532d; }   /* 이석 현황 '누적 통계': 개입카드와 같은 녹색 */
        #bb-att-detailbtn:hover { background:#c3efd5; border-color:#6fc496; }
        #bb-att-detailbtn.on { background:#9fe3bd; border-color:#4fb57d; }
        .bb-att-cal-h { display:flex; align-items:center; justify-content:space-between; margin-bottom:6px; }
        .bb-att-cal-h .t { font-size:calc(16px * var(--bb-ts, 1)); color:var(--tx); }
        .bb-att-cal-h button { height:24px; min-width:28px; padding:0 6px; border-radius:6px; border:1.5px solid var(--bd2); background:var(--sur2,var(--sur)); color:var(--tx); cursor:pointer; font-size:calc(16px * var(--bb-ts, 1)); line-height:1; }
        .bb-att-cal-h button[disabled] { opacity:.35; cursor:default; }
        .bb-mm-goatt { position:absolute; right:8px; top:50%; transform:translateY(-50%); height:auto; padding:5px 9px; gap:5px; }
        /* 두 줄 버튼 공통: 화살표(« »)는 글자 옆에 따로 두고, 두 줄 글자는 같은 크기 · 가운데 정렬 */
        .bb-mm-nav .ar { flex:none; font-size:calc(16px * var(--bb-ts, 1)); line-height:1; }
        .bb-mm-nav .tx { display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; font-size:calc(15px * var(--bb-ts, 1)); line-height:1.25; }
        .bb-mm-nav .tx span { font-size:calc(15px * var(--bb-ts, 1)); }
        /* 다중 모니터링에 '미갱신' 이상이 하나라도 있으면 다중 카드(.bb-mm-card.anomaly)와 같은 색·같은 점멸 */
        .bb-att-back.alert { border-color:var(--or); color:#c2410c; animation:bb-mmBlink 1s infinite; }
        /* « 다중 = 두 줄 버튼: 1줄 '« 다중', 2줄 '미갱신'(다중 모니터링에 미갱신 기체가 있을 때만) → 왜 깜빡이는지 한눈에 */
        .bb-att-back { height:auto; align-self:stretch; padding:0 7px; gap:3px; }   /* 제목이 한 줄에 들어가도록 폭을 최소화 */
        .bb-att-back .l2 { display:none; }
        .bb-att-back.alert .l2 { display:block; }

        .bb-att-head { flex:0 0 auto; position:relative; padding:6px 8px; background:var(--sur); border-bottom:1px solid var(--bd); display:grid; grid-template-columns:auto minmax(0,1fr); column-gap:8px; row-gap:6px; align-items:center; z-index:3; }
        .bb-att-back { grid-row:1 / 3; grid-column:1; }
        .bb-att-title { grid-column:2; min-width:0; text-align:left; font-size:calc(16px * var(--bb-ts, 1)); line-height:1.25; color:var(--tx); }
        .bb-att-title .n { color:var(--rd); }
        .bb-att-title .sep { color:var(--mu); }
        .bb-att-title .past { color:var(--or); }
        .bb-att-r2 { grid-column:2; min-width:0; display:flex; align-items:center; gap:5px; }
        .bb-att-mbtn { min-width:40px; padding:0 6px; }
        .bb-att-r2 .bb-mm-nav { padding:0 6px; }
        .bb-att-mbtn.on { border-color:var(--bl); color:var(--bl); background:var(--bl2); }
        .bb-att-stat { margin-left:auto; font-size:calc(13.5px * var(--bb-ts, 1)); color:var(--mu); white-space:nowrap; }
        .bb-att-stat.warn { color:#c2410c; }
        .bb-att-cal {
            display:none; position:absolute; left:8px; top:100%; margin-top:4px; width:272px; padding:10px 10px 8px;
            background:var(--sur); border:1.5px solid var(--bd2); border-radius:10px; box-shadow:0 10px 28px rgba(0,0,0,.35);
        }
        .bb-att-cal.open { display:block; }
        .bb-att-cal-title { text-align:center; font-size:calc(16px * var(--bb-ts, 1)); color:var(--tx); margin-bottom:6px; }
        .bb-att-cal-grid { display:grid; grid-template-columns:repeat(7,1fr); gap:3px; }
        .bb-att-dow { font-size:calc(13.5px * var(--bb-ts, 1)); color:var(--mu); text-align:center; padding-bottom:3px; }
        .bb-att-day { position:relative; height:30px; display:flex; align-items:center; justify-content:center; border-radius:6px; font-size:calc(15px * var(--bb-ts, 1)); color:var(--mu); border:1.5px solid transparent; opacity:.55; }
        .bb-att-day.has { color:var(--tx); opacity:1; cursor:pointer; }
        .bb-att-day.has:hover { background:var(--sur2); }
        .bb-att-day.today { border-color:var(--bl); opacity:1; color:var(--tx); }
        .bb-att-day.sel { background:var(--bl); color:#fff; border-color:var(--bl); opacity:1; }
        .bb-att-day .dot { position:absolute; bottom:2px; left:50%; transform:translateX(-50%); width:3px; height:3px; border-radius:50%; background:var(--gn); }
        .bb-att-day.sel .dot { background:#fff; }

        .bb-att-body { flex:1 1 auto; min-height:0; overflow-y:auto; padding:6px; display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:6px; align-content:start; }
        .bb-att-msg { grid-column:1 / -1; padding:34px 8px; text-align:center; font-size:calc(15px * var(--bb-ts, 1)); color:var(--mu); }
        .bb-att-msg.warn { color:#c2410c; }
        .bb-att-retry { text-decoration:underline; cursor:pointer; font-weight:700; }
        .bb-att-card {
            box-sizing:border-box; min-width:0; height:64px; padding:5px 7px; border:3px solid var(--bd2); border-radius:9px; background:var(--sur);   /* 58 → 64px: 확인사항 색줄까지 3줄이 들어가면서 부족해진 세로 공간 확보 */
            display:flex; flex-direction:column; justify-content:center; gap:2px; cursor:pointer;
        }
        .bb-att-card:hover { filter:brightness(1.03); }
        /* 관리자 동그라미 버튼(이석 현황 제목 왼쪽) — 동작은 근무자 카드와 같음: 누르면 이석 로그 창, 이석 중이면 빨간 외곽선, 퇴근/미근무는 회색 */
        .bb-att-mgs { flex:0 0 auto; display:inline-flex; align-items:center; gap:4px; margin-right:6px; }
        .bb-att-mg { box-sizing:border-box; width:24px; height:24px; padding:0; border-radius:50%; border:2px solid #b79af0; background:#e9defc; color:#4c2f8f; font-family:inherit; font-size:calc(14.5px * var(--bb-ts, 1)); font-weight:900; line-height:1; cursor:pointer; display:inline-flex; align-items:center; justify-content:center; }
        .bb-att-mg:hover { filter:brightness(1.05); }
        .bb-att-mg.sel { outline:2px solid var(--tx); outline-offset:1px; }
        .bb-att-mg.off { background:#cfc8b4; border-color:#a39b84; color:#4a4436; }
        .bb-att-mg.none { background:#cfc8b4; border-color:#a39b84; color:#4a4436; cursor:default; opacity:.7; }
        .bb-att-mg.away { border-color:#ef4444; box-shadow:0 0 8px -2px rgba(239,68,68,.6); animation:bb-att-away-blink 2s ease-in-out infinite; }
        .bb-att-card.sel { outline:2px solid var(--tx); outline-offset:1px; }
        /* 이석 중인 근무자 카드는 빨간 테두리 고정 (퇴근자는 회색, 그 외는 기본 테두리) */
        .bb-att-card.away { border-color:#ef4444; box-shadow:0 0 8px -2px rgba(239,68,68,.6); animation:bb-att-away-blink 2s ease-in-out infinite; }   /* 겹선(0 0 0 1px) 제거로 살짝 얇게 · 2초 주기로 아주 옅게만 점멸 */
        @keyframes bb-att-away-blink { 0%, 100% { opacity:1; } 50% { opacity:.72; } }
        .bb-att-card.off { background:#cfc8b4; }
        .bb-att-card.off .bb-att-name, .bb-att-card.off .bb-att-cnt, .bb-att-card.off .bb-att-tot { color:#4a4436; }
        .bb-att-l1 { display:flex; align-items:baseline; justify-content:space-between; gap:4px; min-width:0; }
        .bb-att-name { min-width:0; font-size:calc(16px * var(--bb-ts, 1)); color:var(--tx); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
        .bb-att-cnt { flex:none; font-size:calc(14px * var(--bb-ts, 1)); color:var(--mu); padding:0 6px; border-radius:6px; border:1px solid color-mix(in srgb, var(--tx) 26%, transparent); background:color-mix(in srgb, var(--tx) 7%, transparent); color:var(--tx); line-height:1.45; }   /* 횟수만 작은 박스로 감싸 시간(##분 ##초)과 구분 */
        .bb-att-tot { font-size:calc(14.5px * var(--bb-ts, 1)); color:var(--tx); white-space:nowrap; }
        /* 확인사항 개수(0~4개) → 이석 시간 아래 얇은 색줄로 표시 (카드 테두리는 이석 중 여부만 나타내므로 건드리지 않음). 파스텔톤: 0=연두 · 1~2=연노랑 · 3=연주황 · 4=연빨강 */
        .bb-att-vbar { height:4px; flex:0 0 auto; border-radius:2px; }   /* flex-shrink:0 — 카드 높이가 빠듯해도 이 줄만 짜부라들지 않게 */
        .bb-att-vbar.v0 { background:#8fd66b; }
        .bb-att-vbar.v1 { background:#f5d442; }
        .bb-att-vbar.v2 { background:#ffab5c; }
        .bb-att-vbar.v3 { background:#ff7a68; }
        .bb-att-legend { flex:0 0 auto; display:flex; justify-content:center; align-items:center; gap:9px; padding:5px 6px 6px; border-top:1px solid var(--bd); font-size:calc(14px * var(--bb-ts, 1)); color:var(--mu); white-space:nowrap; }
        .bb-mm-legend { flex:0 0 auto; display:flex; justify-content:center; align-items:center; gap:9px; padding:5px 6px 6px; border-top:1px solid var(--bd); font-size:calc(14px * var(--bb-ts, 1)); color:var(--mu); white-space:nowrap; }   /* 다중 모니터링 하단 안내 — 이석 현황 하단(.bb-att-legend)과 같은 모양 */

        /* 카드 클릭 → 이석 로그 (다중 영역 왼쪽에 뜨는 작은 창) / 상세 로그 (화면 중앙) — 둘 다 보드 밖 최상위 패널 */
        #bb-att-pop, #bb-att-detail, #bb-att-plog {
            --bg:#f2e4c4; --sur:#f8f3e6; --sur2:#efe6d2; --bd:#cabf9d; --bd2:#b3a687; --tx:#2b2418; --mu:#7a6f5c;
            --rd:#ef4444; --or:#f97316; --pk:#ff1493; --bl:#3b82f6; --gn:#22c55e;
            display:none; position:fixed; color:var(--tx); font-family:'Paperlogy','Lato',-apple-system,sans-serif;
            border:3px solid transparent; border-radius:14px;
            background-image:linear-gradient(var(--sur),var(--sur)), linear-gradient(135deg, #d9b8ff, #9333ea);
            background-origin:border-box; background-clip:padding-box,border-box;
            box-shadow:0 18px 46px rgba(0,0,0,.55); z-index:99999998; box-sizing:border-box;
        }
        #bb-att-pop * , #bb-att-detail *, #bb-att-plog * { box-sizing:border-box; }
        #bb-att-pop.open { display:block; }
        #bb-att-pop { width:372px; max-height:min(640px, 90vh); overflow-y:auto; padding:12px 14px 12px; transform:scale(var(--bb-pop-zoom,1)); transform-origin:center center; }   /* #bb 밖 최상위 패널이라 본판 줌을 못 받으므로 별도 변수로 동기화 (80~90%로는 축소 안 함) */
        .bb-att-ph { display:flex; align-items:baseline; gap:8px; margin-bottom:8px; }
        .bb-att-ph b { font-size:calc(20px * var(--bb-ts, 1)); font-weight:900; }
        .bb-att-ph span { font-size:calc(14px * var(--bb-ts, 1)); color:var(--mu); }
        .bb-att-ph .x { margin-left:auto; cursor:pointer; color:#b91c1c; font-size:calc(18px * var(--bb-ts, 1)); font-weight:900; padding:0 4px; }
        .bb-att-vs { display:flex; flex-direction:column; gap:4px; padding:2px 0 10px; font-size:calc(16px * var(--bb-ts, 1)); }
        .bb-att-vs .hit { color:#e11d74; font-weight:900; }
        .bb-att-vs .ok { color:#9a8e6c; }
        .bb-att-lt { width:100%; border-collapse:collapse; font-size:calc(16px * var(--bb-ts, 1)); }
        .bb-att-lt th { text-align:left; font-size:calc(14.5px * var(--bb-ts, 1)); color:var(--mu); padding:4px 4px 6px; border-bottom:2px solid var(--bd); font-weight:700; }
        .bb-att-lt th:last-child, .bb-att-lt td:last-child { text-align:right; }
        .bb-att-lt td { padding:6px 4px; border-bottom:1px solid var(--bd); white-space:nowrap; font-variant-numeric:tabular-nums; }
        .bb-att-lt td.seq { color:var(--mu); }
        .bb-att-lt .tag { margin-left:4px; font-size:calc(12.5px * var(--bb-ts, 1)); color:var(--mu); }
        .bb-att-lt .tag.ed { color:#e11d74; }
        .bb-att-lt .no { color:#e11d74; font-weight:700; }
        .bb-att-lt .ing { color:var(--or); font-size:calc(14px * var(--bb-ts, 1)); margin-right:4px; }
        .bb-att-lt .long { color:#e11d74; font-weight:700; }
        .bb-att-lt .est { color:#b45309; font-style:italic; }   /* 미기입 보정치가 표시된 소요시간 칸 */

        /* 이름 클릭 → 그 달 일자별 이석 로그 (상세 로그 창 위에 뜸) */
        #bb-att-plog { top:50%; left:50%; transform:translate(-50%,-50%) scale(var(--bb-pop-zoom,1)); width:min(560px, 94vw); max-height:86vh; overflow:hidden; flex-direction:column; z-index:99999999; }
        #bb-att-plog.open { display:flex; }
        .bb-att-lh { flex:0 0 auto; display:flex; align-items:center; gap:10px; padding:13px 16px; border-bottom:1px solid var(--bd); }
        .bb-att-lh .t { flex:1 1 auto; min-width:0; font-size:calc(20px * var(--bb-ts, 1)); font-weight:900; }
        .bb-att-lh .x { flex:none; width:32px; height:32px; border-radius:8px; background:rgba(239,68,68,.18); border:1px solid rgba(239,68,68,.5); color:#b91c1c; font-size:calc(19px * var(--bb-ts, 1)); font-weight:900; cursor:pointer; display:flex; align-items:center; justify-content:center; }
        .bb-att-lsum { flex:0 0 auto; padding:8px 16px 0; font-size:calc(15px * var(--bb-ts, 1)); color:var(--mu); }
        .bb-att-lb { flex:1 1 auto; min-height:0; overflow-y:auto; padding:2px 16px 16px; }
        .bb-att-ld { margin-top:14px; }
        .bb-att-ldh { display:flex; align-items:baseline; gap:10px; padding-bottom:4px; margin-bottom:2px; border-bottom:1px solid var(--bd); font-size:calc(17px * var(--bb-ts, 1)); font-weight:900; }
        .bb-att-ldh .c { font-size:calc(14px * var(--bb-ts, 1)); font-weight:700; color:var(--mu); }
        .bb-att-ll { padding:3px 12px; font-size:calc(16px * var(--bb-ts, 1)); font-variant-numeric:tabular-nums; }
        .bb-att-ll.over { color:#e11d74; font-weight:700; }
        .bb-att-ll.no { color:#c2410c; font-weight:700; }
        .bb-att-ll.est { color:#b45309; font-weight:400; font-style:italic; }   /* 미기입이지만 평균으로 추정치를 채운 항목 — 순수 미기입(.no)보다는 덜 강조 */
        .bb-att-ll .ed { margin-left:6px; color:var(--bl); font-weight:700; }
        .bb-att-le { padding:3px 12px; font-size:calc(15px * var(--bb-ts, 1)); font-style:italic; color:var(--mu); }

        #bb-att-detail { top:50%; left:50%; transform:translate(-50%,-50%) scale(var(--bb-pop-zoom,1)); width:min(1240px, 96vw); height:88vh; max-height:88vh; overflow:hidden; flex-direction:column; font-weight:700; }   /* 높이 고정: 이름 검색으로 표가 짧아져도 창 크기는 그대로 */   /* 폰트는 Paperlogy 맞음 — 기본(Regular 400)이 얇아 보여서 Bold(700)로 */
        #bb-att-detail.open { display:flex; }
        .bb-att-dh { flex:0 0 auto; display:flex; align-items:center; gap:14px; padding:14px 18px; border-bottom:1px solid var(--bd); }
        .bb-att-dh .t { font-size:calc(22px * var(--bb-ts, 1)); font-weight:900; white-space:nowrap; flex:0 0 auto; }   /* 제목은 줄바꿈 없이, 남는 자리에서 포디움 카드가 줄바꿈 */
        .bb-att-dh select { height:34px; padding:0 10px; border-radius:8px; border:1.5px solid var(--bd2); background:var(--sur2); color:var(--tx); font-size:calc(16px * var(--bb-ts, 1)); font-family:inherit; }
        .bb-att-dh .x { margin-left:auto; width:34px; height:34px; border-radius:8px; background:rgba(239,68,68,.18); border:1px solid rgba(239,68,68,.5); color:#b91c1c; font-size:calc(20px * var(--bb-ts, 1)); font-weight:900; cursor:pointer; display:flex; align-items:center; justify-content:center; }
        /* 누적 통계 = 이석 시간대별 명단 (SECTION 17) */
        .bb-att-dh { flex-wrap:wrap; gap:8px 12px; }
        .bb-rs-seg { display:inline-flex; flex:0 0 auto; border:1.5px solid var(--bd2); border-radius:8px; overflow:hidden; }
        .bb-rs-seg button { height:34px; padding:0 14px; border:0; background:var(--sur2); color:var(--mu); font-family:inherit; font-size:calc(15px * var(--bb-ts, 1)); font-weight:700; cursor:pointer; }
        .bb-rs-seg button.on { background:#b3cdf8; color:#1e3a8a; font-weight:900; }
        .bb-rs-chk { display:inline-flex; align-items:center; gap:6px; flex:0 0 auto; font-size:calc(15px * var(--bb-ts, 1)); font-weight:700; white-space:nowrap; cursor:pointer; user-select:none; }
        .bb-rs-chk input { width:16px; height:16px; margin:0; accent-color:#2563eb; cursor:pointer; }
        .bb-rs-btn { height:34px; padding:0 14px; border-radius:8px; border:1.5px solid var(--bd2); background:var(--sur2); color:var(--tx); font-family:inherit; font-size:calc(15px * var(--bb-ts, 1)); font-weight:700; cursor:pointer; }
        .bb-rs-btn:hover { border-color:var(--bl); color:var(--bl); }
        .bb-rs-st { font-size:calc(14px * var(--bb-ts, 1)); color:var(--mu); }
        .bb-rs-st.warn { color:#c2410c; font-weight:700; }
        .bb-rs-lg { flex:0 0 auto; display:flex; flex-wrap:wrap; gap:2px 12px; padding:8px 18px 0; font-size:calc(13.5px * var(--bb-ts, 1)); line-height:1.45; color:var(--mu); }
        .bb-rs-note { flex:0 0 auto; padding:6px 18px 10px; font-size:calc(13px * var(--bb-ts, 1)); line-height:1.45; color:var(--mu); }
        .bb-rs-sc { flex:1 1 auto; min-height:0; overflow-x:auto; overflow-y:scroll; margin:8px 12px 0; border:1px solid var(--bd); border-radius:10px; background:var(--sur2); }
        .bb-rs-msg { padding:40px 20px; text-align:center; font-size:calc(16px * var(--bb-ts, 1)); color:var(--mu); }
        .bb-rs-msg.warn { color:#c2410c; font-weight:700; }
        .bb-rs-bw { display:grid; gap:10px; padding:10px; justify-content:center; align-content:start; min-width:0; }
        .bb-rs-bp { display:flex; flex-direction:column; border:1px solid var(--bd); border-radius:10px; background:var(--sur); overflow:hidden; min-width:0; min-height:0; }
        .bb-rs-bp .hd { flex:0 0 auto; height:46px; background:var(--sur2); padding:2px 6px; display:flex; flex-direction:column; justify-content:center; align-items:center; text-align:center; border-bottom:1px solid var(--bd); font-size:calc(17px * var(--bb-ts, 1)); line-height:1.25; }
        .bb-rs-bp .hd span { color:var(--mu); font-size:calc(12.5px * var(--bb-ts, 1)); white-space:nowrap; }
        .bb-rs-bp .hb { flex:1; min-height:0; display:flex; gap:10px; padding:6px 8px; }
        .bb-rs-hcol { flex:1 1 0; min-width:0; display:flex; flex-direction:column; justify-content:flex-start; }
        .bb-rs-hr { flex:1 1 0; max-height:30px; min-height:0; display:flex; align-items:center; gap:5px; cursor:pointer; font-size:calc(14px * var(--bb-ts, 1)); }
        .bb-rs-hr .hn { flex:0 0 3.4em; text-align:right; font-weight:700; white-space:nowrap; overflow:hidden; letter-spacing:-.02em; }
        .bb-rs-hr .ht { flex:1; min-width:0; height:72%; max-height:18px; display:flex; align-items:center; gap:4px; }
        .bb-rs-hr .ht i { display:block; height:100%; border-radius:2px; box-shadow:inset 0 0 0 1px rgba(60,45,20,.18); flex:0 0 auto; max-width:calc(100% - 34px); }
        .bb-rs-hr .ht b { font-size:calc(12.5px * var(--bb-ts, 1)); font-weight:700; white-space:nowrap; font-variant-numeric:tabular-nums; }
        .bb-rs-bp .hb[data-d="m"] .bb-rs-hr { font-size:calc(13px * var(--bb-ts, 1)); }
        .bb-rs-bp .hb[data-d="m"] .bb-rs-hr .ht b { font-size:calc(11.5px * var(--bb-ts, 1)); }
        .bb-rs-bp .hb[data-d="x"] .bb-rs-hr { font-size:calc(12px * var(--bb-ts, 1)); }
        .bb-rs-bp .hb[data-d="x"] .bb-rs-hr .ht b { font-size:calc(11px * var(--bb-ts, 1)); }
        .bb-rs-hr.few { opacity:.6; }
        .bb-rs-hr.hl { background:color-mix(in srgb, #8f73d4 28%, transparent); box-shadow:inset 0 0 0 1.5px #8f73d4; border-radius:4px; opacity:1; }
        .bb-rs-bw.dim .bb-rs-hr:not(.hl) { opacity:.3; }
        .bb-rs-fl { display:grid; grid-template-columns:repeat(4, minmax(0, 1fr)); gap:10px; padding:10px; }
        .bb-rs-fc { border:1px solid var(--bd); border-radius:10px; background:var(--sur); padding:6px 8px 2px; min-width:0; }
        .bb-rs-fc .fh { display:flex; flex-wrap:wrap; align-items:center; gap:0 6px; min-width:0; font-size:calc(14px * var(--bb-ts, 1)); }
        .bb-rs-fc .fh b { font-size:calc(16px * var(--bb-ts, 1)); }
        .bb-rs-fc .fh small { color:var(--mu); font-size:calc(11.5px * var(--bb-ts, 1)); }
        .bb-rs-fc .fh span { color:var(--mu); font-size:calc(12.5px * var(--bb-ts, 1)); margin-left:auto; }
        .bb-rs-fc .fh i { width:10px; height:10px; border-radius:3px; box-shadow:inset 0 0 0 1px rgba(60,45,20,.28); }
        .bb-rs-fc .fh em { font-style:normal; font-size:calc(12px * var(--bb-ts, 1)); }
        .bb-rs-fc svg { display:block; width:100%; height:auto; }
        .bb-rs-fc.hl { box-shadow:0 0 0 2px #8f73d4; background:color-mix(in srgb, #8f73d4 10%, var(--sur)); }
        .bb-rs-fl.dim .bb-rs-fc:not(.hl) { opacity:.35; }
        .bb-rs-fx { font-size:9.5px; fill:#7a6f5c; }
        .bb-rs-fy { font-size:9px; fill:#7a6f5c; }
        .bb-rs-fp { font-size:10.5px; font-weight:700; fill:#2b2418; }

        /* ── 하단 퀵바: 한 줄에 4개 그룹 (제목 | 켜진 기체 동그라미) ── */
        .bb-quick {
            flex-shrink:0; display:flex; flex-wrap:nowrap; align-items:stretch; gap:8px;
            padding:8px 16px 8px; border-top:1px solid var(--bd);   /* 10/14 → 8/8 */
        }
        .bb-qline {
            flex:1 1 auto; min-width:0; display:flex; align-items:stretch; min-height:34px;
            border:2px solid var(--bd2); border-radius:8px;
            background:var(--bg); overflow:hidden;
        }
        .bb-qline-title {
            flex:0 0 auto; display:flex; align-items:center; justify-content:center;
            padding:0 12px; font-size:calc(18.5px * var(--bb-ts, 1)); font-weight:900; color:var(--tx);
            background:var(--sur); border-right:1px solid var(--bd); white-space:nowrap;
        }
        .bb-qline-circles {
            flex:1; min-width:0; display:flex; flex-wrap:wrap; align-items:center;
            gap:4px; padding:2px 10px;
        }
        .bb-qline-none { font-size:calc(15px * var(--bb-ts, 1)); color:var(--mu); white-space:nowrap; }
        .bb-mi {
            width:23px; height:23px; border-radius:50%; flex-shrink:0;   /* 26 → 23px (-10%) */
            border:2px solid var(--ac,var(--gy));
            color:var(--ac,var(--gy)); font-size:calc(13.5px * var(--bb-ts, 1)); font-weight:900;
            display:flex; align-items:center; justify-content:center;
            font-family:'Paperlogy','Lato',monospace;
        }
        #bb.bb-light .bb-mi { color:#2b2418; box-shadow:0 0 4px var(--ac); }
        .bb-mi.charging   { --ac:var(--gn); }
        .bb-mi.patrolling { --ac:var(--bl); }
        .bb-mi.delivering { --ac:var(--pk); }
        .bb-mi.standby    { --ac:#c8ccd4; }
        .bb-mi.docking    { --ac:var(--ye); }

        #bb-dlog-panel {
            display:none; position:fixed;
            top:50%; left:50%; transform:translate(-50%,-50%);
            width:640px; min-height:420px; max-height:82vh; overflow-y:auto;   /* 최소 높이 확보 — 배달 건수가 적어 패널이 짧아지면 달력 드롭다운이 패널의 overflow-y:auto 에 잘려 스크롤이 생기던 문제 방지 */
            border:3px solid transparent; border-radius:14px;
            background-image: linear-gradient(var(--sur), var(--sur)), linear-gradient(135deg, #d9b8ff, #9333ea);
            background-origin: border-box;
            background-clip: padding-box, border-box;
            box-shadow:0 24px 64px rgba(0,0,0,.9);
            z-index:99999999;
        }
        #bb-dlog-panel.open { display:block; }
        #bb-dlog-panel .bb-ap-title { color:var(--tx); }   /* 다른 로그 패널과 달리 항상 밝은 배경이라 검정 계열 글자로 */
        .bb-dlog-head { position:relative; display:flex; align-items:center; gap:8px; padding:10px 14px; border-bottom:1px solid var(--bd); }
        .bb-dlog-date-lbl { font-size:calc(15px * var(--bb-ts, 1)); font-weight:800; color:var(--mu); margin-left:2px; }
        .bb-dlog-note { margin-left:auto; font-size:calc(13px * var(--bb-ts, 1)); font-weight:700; color:var(--mu); text-align:right; line-height:1.5; }
        .bb-dlog-note br { content:''; }
        #bb-dlog-panel .bb-fbp-row:hover { background:transparent; outline:1.5px solid var(--pk); outline-offset:-1.5px; }   /* 카드 전체 분홍 채움 대신 외곽선만 */
        .bb-dlog-kpi { display:flex; gap:8px; padding:10px 14px 4px; flex-wrap:wrap; }
        .bb-dlog-kpi > div { flex:1; min-width:88px; background:var(--sur2); border:1px solid var(--bd2); border-radius:9px; padding:8px 10px; }
        .bb-dlog-kpi .l { font-size:calc(13px * var(--bb-ts, 1)); color:var(--mu); font-weight:700; }
        .bb-dlog-kpi .v { font-size:calc(20px * var(--bb-ts, 1)); font-weight:900; color:var(--tx); margin-top:2px; }
        .bb-dlog-sub { font-size:calc(14px * var(--bb-ts, 1)); font-weight:800; color:var(--mu); padding:12px 14px 4px; }
        .bb-fbp-right { display:flex; align-items:center; gap:10px; flex-shrink:0; }
        .bb-fbp-who { font-size:calc(14px * var(--bb-ts, 1)); font-weight:800; color:var(--tx); white-space:nowrap; }
        .bb-fbp-time { display:flex; flex-direction:column; align-items:flex-end; gap:1px; flex-shrink:0; }
        .bb-fbp-time .l { font-size:calc(11.5px * var(--bb-ts, 1)); color:var(--mu); font-weight:700; white-space:nowrap; }
        .bb-fbp-time .v { font-size:calc(14px * var(--bb-ts, 1)); font-weight:800; color:var(--tx); white-space:nowrap; }
        /* 배달 로그 패널 안 텍스트만 1px씩 키움 (다른 고정 버튼 팝업 방전 로그 등과 공유하는 클래스라 여기서만 덮어씀) */
        #bb-dlog-panel .bb-fbp-name { font-size:calc(16px * var(--bb-ts, 1)); font-weight:700; white-space:normal; line-height:1.3; }   /* 긴 '사이트 - 기체명' 이 말줄임(…)으로 잘려 호기명이 가려지지 않도록 줄바꿈 허용 */
        #bb-dlog-panel .bb-fbp-sub { font-size:calc(14px * var(--bb-ts, 1)); }
        #bb-dlog-panel .bb-fbp-who { font-size:calc(15px * var(--bb-ts, 1)); }
        #bb-dlog-panel .bb-fbp-time .l { font-size:calc(12.5px * var(--bb-ts, 1)); }
        #bb-dlog-panel .bb-fbp-time .v { font-size:calc(15px * var(--bb-ts, 1)); }
        .bb-dlog-meta { display:flex; align-items:center; gap:12px; }   /* '배정 …' 과 '주문번호 …' 사이 간격 */
        .bb-dlog-ord { display:inline-flex; align-items:center; gap:4px; }
        .bb-dlog-copy {
            display:inline-flex; align-items:center; gap:2px;
            border:none; background:transparent; cursor:pointer; line-height:1;
            padding:2px 4px; border-radius:4px; opacity:.8;
        }
        .bb-dlog-copy:hover { opacity:1; background:var(--sur2); }
        .bb-dlog-copy-ico { font-size:calc(18px * var(--bb-ts, 1)); line-height:1; }
        .bb-dlog-copy-lbl { display:none; }
        /* 진행 중 카드: 점선 분홍 테두리 + 깜빡이는 점 / 배정 대기는 연하게 */
        .bb-dlog-grp { font-size:calc(13px * var(--bb-ts, 1)); font-weight:800; color:var(--mu); padding:8px 4px 3px; }
        #bb-dlog-panel .bb-dlog-run { border-style:dashed; border-color:var(--pk); }
        #bb-dlog-panel .bb-dlog-run .bb-fbp-dot { animation:bbDlogPulse 1.4s ease-in-out infinite; }
        #bb-dlog-panel .bb-dlog-run.wait { border-color:var(--bd2); opacity:.75; }
        #bb-dlog-panel .bb-dlog-run.wait .bb-fbp-dot { animation:none; }
        .bb-dlog-tag { flex-shrink:0; font-size:calc(12px * var(--bb-ts, 1)); font-weight:800; padding:1px 7px; border-radius:8px; background:var(--pk2); color:var(--pk); }
        #bb-dlog-panel .bb-dlog-run.wait .bb-dlog-tag { background:var(--sur2); color:var(--mu); }
        @keyframes bbDlogPulse { 0%,100% { opacity:1; } 50% { opacity:.3; } }
        .bb-ap-hd {
            padding:14px 16px; border-bottom:1px solid #4a5070;
            background:var(--sur);
            border-radius:12px 12px 0 0;
            display:flex; justify-content:space-between; align-items:center;
            position:sticky; top:0; z-index:1;
        }
        .bb-ap-title { font-size:calc(18px * var(--bb-ts, 1)); font-weight:900; color:#ffffff; }
        .bb-ap-close {
            width:34px; height:34px; border-radius:8px;   /* 26 → 34px (알림 상세 / 알림 로그 창) */
            background:rgba(239,68,68,.25); border:1px solid rgba(239,68,68,.6);
            color:#fca5a5; font-size:calc(20px * var(--bb-ts, 1)); cursor:pointer;
            display:flex; align-items:center; justify-content:center; font-weight:900;
        }


        /* ── 기체 Info 패널 ── */
        #bb-info-card-panel {
            display:none; position:fixed;
            top:50%; left:50%; transform:translate(-50%,-50%) scale(var(--bb-pop-zoom,1));
            width:840px;
            border:3px solid transparent; border-radius:12px;
            background-image: linear-gradient(var(--sur), var(--sur)), linear-gradient(135deg, #d9b8ff, #9333ea);
            background-origin: border-box;
            background-clip: padding-box, border-box;
            box-shadow:0 16px 48px rgba(0,0,0,.9);
            z-index:999999999; font-family:'Paperlogy','Lato',sans-serif;
            color:var(--tx); overflow:hidden;
                    }
        .bb-icp-flex { display:flex; align-items:stretch; }
        .bb-icp-left { flex:0 0 260px; min-width:0; }
        .bb-icp-right { flex:1; min-width:0; border-left:1px solid var(--bd); padding:10px 16px; }
        .bb-icp-wbl-log { margin-top:10px; display:flex; flex-direction:column; gap:6px; }
        .bb-icp-wbl-line { font-size:calc(17px * var(--bb-ts, 1)); line-height:1.5; color:var(--tx); }
        .bb-wbl-scroll { flex:1; min-width:0; overflow-x:auto; overflow-y:hidden; cursor:grab; scrollbar-width:thin; }
        .bb-wbl-scroll::-webkit-scrollbar { height:6px; }
        .bb-wbl-scroll::-webkit-scrollbar-thumb { background:var(--bd2); border-radius:3px; }
        #bb-info-card-panel.bb-light {
            --bg:#f2e4c4; --sur:#f8f3e6; --sur2:#efe6d2;
            --bd:#cabf9d; --bd2:#b3a687; --tx:#2b2418; --mu:#7a6f5c;
            --wh:rgba(0,0,0,.05);
            --gn:#22c55e; --gn2:rgba(34,197,94,.10);
            --bl:#3b82f6; --bl2:rgba(59,130,246,.10);
            --gy:#4b5563;
            --rd:#ef4444; --rd2:rgba(239,68,68,.12); --ye:#fbbf24;
            --or:#f97316; --or2:rgba(249,115,22,.12);
            --pk:#ff1493; --pk2:rgba(255,20,147,.10);
            --offdot:#b4b2a9;
            --standby-batt:#98a2ae;
        }  
        #bb-info-card-panel.open { display:block; }
        .bb-icp-hd {
            padding:11px 14px; background:var(--sur);
            border-bottom:1px solid var(--bd);
            display:flex; justify-content:space-between; align-items:center;
        }
        .bb-icp-asof { font-size:calc(14px * var(--bb-ts, 1)); color:var(--mu); font-weight:400; margin-left:4px; }
        .bb-icp-hd { cursor:move; }
        .bb-icp-title { font-size:calc(18px * var(--bb-ts, 1)); font-weight:900; color:var(--tx); flex:1; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
        .bb-icp-badge {
            font-size:calc(15px * var(--bb-ts, 1)); font-weight:900; padding:3px 8px;
            border-radius:5px; flex-shrink:0; margin-left:6px;
        }
        .bb-icp-badge.ok       { background:rgba(34,197,94,.15);  color:var(--gn); }
		.bb-icp-badge.warn     { background:rgba(251,191,36,.15); color:var(--ye); }
		.bb-icp-badge.crit     { background:rgba(239,68,68,.15);  color:var(--rd); }
		.bb-icp-badge.patrol   { background:rgba(59,130,246,.15); color:var(--bl); }
		.bb-icp-badge.deliver  { background:rgba(255,20,147,.15); color:var(--pk); }
		.bb-icp-badge.standby  { background:rgba(200,204,212,.15); color:#c8ccd4; }
		.bb-icp-badge.off      { background:rgba(75,85,99,.15);   color:#6b7280; }
        .bb-icp-close {
            width:30px; height:30px; border-radius:6px; flex-shrink:0;   /* 22 → 30px (기체 정보 창) */
            background:rgba(239,68,68,.15); border:1px solid rgba(239,68,68,.3);
            color:var(--rd); font-size:calc(20px * var(--bb-ts, 1)); cursor:pointer;
            display:flex; align-items:center; justify-content:center; font-weight:900;
            margin-left:6px;
        }
        .bb-icp-section {
            padding:7px 14px; border-bottom:1px solid var(--bd);
        }
        .bb-icp-section:last-child { border-bottom:none; }
        .bb-icp-section-title {
            font-size:calc(15px * var(--bb-ts, 1)); font-weight:900; color:var(--mu);
            letter-spacing:.5px; margin-bottom:4px; text-transform:uppercase;
        }
        #bb-icp-wbl-title-text { font-weight:900; font-size:calc(17px * var(--bb-ts, 1)); }
        .bb-icp-row {
            display:flex; justify-content:space-between; align-items:center;
            padding:3px 0; font-size:calc(17px * var(--bb-ts, 1));
        }
        .bb-icp-label { color:var(--mu); font-weight:700; }
        .bb-icp-value { color:var(--tx); font-weight:700; text-align:right; display:flex; align-items:center; gap:4px; }
        .bb-icp-bar { font-size:calc(15px * var(--bb-ts, 1)); color:var(--gn); letter-spacing:-1px; }

        /* ── 제거 힌트 ── */
        .bb-rmhint { font-size:calc(14px * var(--bb-ts, 1)); color:var(--rd); font-weight:700; display:none; opacity:.85; }
        .bb-rmhint.show { display:block; }

        /* ══════════════════════════════════════════════════════════
           v6.4 UI 전면 개편 — 아래는 화면 배치만 바꾸는 오버라이드 (로직은 그대로)
           · 숨김 처리한 요소(배터리 소모/저속충전/순찰 후 미주차/방전 로그/이상 로그/목록 백업·복원/제외 검색/기체 검색/
             퀵바/즐겨찾기 열/전체 배터리바 버튼/UP/갱신 카운트다운)도 DOM 에는 남아 있어 기존 로직이 그대로 동작함
           ══════════════════════════════════════════════════════════ */
        #bb .bb-fixbtns, #bb .bb-rbtns, #bb #bb-theme-btn, #bb #bb-backup-btn, #bb #bb-restore-btn,
        #bb #bb-bk-pop, #bb .bb-hd-right-row.right, #bb .bb-quick, #bb .bb-fcol, #bb .bb-ref,
        #bb .bb-mm-goatt, #bb #bb-att-back, #bb #bb-iv-go, #bb #bb-iv-back, #bb #bb-dlog-close { display:none !important; }

        /* 아토 2호 / 동숲 주민 2: 기존 캐릭터(제목 박스에서 151~251px)에서 8px 띄워 바깥쪽에 배치 */
        #bb #bb-walker-wrap-l2 { position:absolute; right:calc(50% + 259px); top:50%; transform:translateY(-50%); width:100px; height:100px; z-index:1; }
        #bb #bb-walker-l2 { width:100%; height:100%; object-fit:cover; display:block; border:0; }
        #bb #bb-walker-wrap-r2 { position:absolute; left:calc(50% + 259px); top:calc(50% - 8px); transform:translateY(-50%); width:100px; height:100px; z-index:2; }
        #bb #bb-walker-r2 { width:100%; height:100%; background-size:contain; background-repeat:no-repeat; background-position:center bottom; }
        #bb .bb-mm-lap { flex-shrink:0; padding:0 7px; border-radius:999px; border:1px solid var(--bd2); background:var(--sur2); font-size:calc(13.5px * var(--bb-ts, 1)); line-height:17px; color:var(--tx); white-space:nowrap; }
        #bb-walker-wrap-r2:hover .bb-walker-arrow { opacity:1; }
        /* 테마·줌·닫기 버튼: 우상단 고정 */
        #bb .bb-hd-rightwrap { left:auto; right:14px; top:10px; transform:none; }
        #bb .bb-hd-right-row.spread { justify-content:flex-start; gap:12px; }

        /* 본문: [순찰 + 배달 열] [다중 모니터링] [개입 현황] [이석 현황] */
        /* v6.4b: 4열 동일 폭 = [배달 로그] [다중 모니터링] [개입 현황] [이석 현황] — 순찰/배달 기체 그리드는 숨김 */
        #bb .bb-body { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); column-gap:10px; padding:0 16px; }
        #bb .bb-main { flex:none; width:auto; min-width:0; }
        #bb .bb-list-wrap { display:flex; flex-direction:column; padding:10px 0; scrollbar-gutter:auto; }
        #bb .bb-lists { flex:1 1 0; min-height:0; }
        #bb .bb-oth { display:none !important; }
        #bb .bb-mid { flex:1 1 0; min-height:0; width:auto; height:auto; outline:none; }
        #bb .bb-mid > .bb-colhd, #bb .bb-mid > .bb-sec-deliv { display:none !important; }
        #bb .bb-lists { flex-direction:column; align-items:stretch; gap:12px; }
        #bb .bb-oth { width:512px; }
        #bb .bb-oth { height:380px; }
        #bb .bb-oth-hd { grid-template-columns:1fr 1fr; }
        #bb .bb-sec-deliv { flex:0 0 118px; grid-template-columns:repeat(2,minmax(0,1fr)); column-gap:12px; }

        /* 배달 로그: 팝업 → 배달 열 안에 펼쳐서 표시 */
        #bb #bb-dlog-panel {
            display:flex !important; flex-direction:column; position:relative; top:auto; left:auto; transform:none;
            width:auto; min-height:0; max-height:none; flex:1 1 0; overflow:visible; z-index:auto;
            border:2px solid var(--bd2); border-radius:8px; background:color-mix(in srgb, var(--bg) 60%, transparent); box-shadow:none;
        }
        #bb #bb-dlog-panel .bb-ap-hd { position:relative; display:grid; grid-template-columns:46px minmax(0,1fr) 46px; column-gap:8px; row-gap:6px; align-items:center; padding:6px 8px; border-bottom:1px solid var(--bd); border-radius:6px 6px 0 0; }
        #bb #bb-dlog-panel .bb-ap-title { grid-column:2; grid-row:1; text-align:center; font-size:calc(16px * var(--bb-ts, 1)); line-height:1.25; }
        #bb #bb-dlog-panel .bb-dlog-head { grid-column:2; grid-row:2; position:static; padding:0; border-bottom:0; justify-content:center; gap:5px; min-width:0; }
        #bb #bb-dlog-panel #bb-dlog-date-lbl { display:none; }
        #bb #bb-dlog-panel .bb-dlog-note { margin-left:6px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; line-height:1.25; font-size:calc(13.5px * var(--bb-ts, 1)); min-width:0; }
        #bb #bb-dlog-panel #bb-dl-stats-btn { grid-column:3; grid-row:1 / 3; align-self:stretch; height:auto; padding:0 6px; margin-left:0; }
        #bb #bb-dlog-panel .bb-att-cal { z-index:30; }
        #bb #bb-dlog-panel .bb-dlog-kpi { padding:6px 10px 2px; }
        #bb #bb-dlog-panel .bb-dlog-kpi .v { font-size:calc(17px * var(--bb-ts, 1)); }
        #bb #bb-dlog-panel .bb-dlog-sub { padding:6px 10px 2px; }
        #bb #bb-dlog-body { flex:1 1 auto; min-height:0; overflow-y:auto; padding:0 6px 6px; }
        #bb #bb-dlog-panel .bb-att-legend { overflow:hidden; text-overflow:ellipsis; font-size:calc(13.5px * var(--bb-ts, 1)); }

        /* 배달 내역: 주문번호는 카드 셋째 줄에 항상 표시 (끝에 복사 이모지 버튼) */

        /* 다중 / 개입 / 이석: 한 상자 안의 슬라이드 → 나란히 놓인 3개의 그리드 */
        #bb .bb-mm { grid-column:2 / span 3; margin:10px 0; }
        #bb .bb-mm-box { display:flex; gap:10px; border:0; background:none; border-radius:0; overflow:visible; }
        #bb .bb-mm-track { display:contents; transform:none !important; }
        #bb .bb-mm-page, #bb #bb-iv-page {
            flex:1 1 0; width:auto; min-width:0; height:100%; position:relative; inset:auto; z-index:auto;
            transform:none !important; visibility:visible !important; transition:none;
            border:2px solid var(--bd2); border-radius:8px; background:color-mix(in srgb, var(--bg) 60%, transparent); overflow:hidden;   /* 반투명: 비율(60%)을 낮추면 배경이 더 보임 */
        }
        #bb #bb-mm-page-multi { order:1; }
        #bb #bb-iv-page { order:2; }
        #bb #bb-mm-page-att { order:3; }
        #bb .bb-mm-head, #bb .bb-mm-head.bb-iv-hd { padding:5px 8px 4px; }
        #bb .bb-iv-head { column-gap:0; }
        #bb .bb-att-head { grid-template-columns:46px minmax(0,1fr) 46px; column-gap:8px; }
        #bb .bb-att-head .bb-att-title, #bb .bb-att-head .bb-att-r2 { grid-column:2; }
        #bb #bb-att-detailbtn { grid-column:3; grid-row:1 / 3; align-self:stretch; height:auto; padding:0 6px; }
        /* 네 그리드(배달 로그·다중·개입·이석) 제목 헤더 높이 통일 */
        #bb .bb-mm-head, #bb .bb-att-head, #bb .bb-iv-head, #bb #bb-dlog-panel .bb-ap-hd { box-sizing:border-box; height:64px; flex:0 0 auto; }
        #bb .bb-mm-head { display:flex; flex-direction:column; justify-content:center; }
        #bb .bb-att-body { grid-template-columns:repeat(3,minmax(0,1fr)); }   /* 근무자 카드 한 줄에 3명 */

        /* 개입/이석 그리드 헤더: 제목·버튼 중앙정렬 */
        #bb .bb-att-title { text-align:center; }
        #bb .bb-att-r2 { justify-content:center; }
        #bb .bb-att-stat { margin-left:6px; }
    `;
    document.head.appendChild(style);

    // ============================================================
    // SECTION 0b. HTML
    // ============================================================
    // 카드 영역 마지막 칸 버튼용 아이콘 (SVG — 글자색을 그대로 따라감)
    const ICON_TRASH = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 4.2h11"/><path d="M6.2 4.2V2.6h3.6v1.6"/><path d="M4.1 4.2l.7 9h6.4l.7-9"/><path d="M6.9 6.8v4.4M9.1 6.8v4.4"/></svg>';
    const ICON_CHECK = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8.5l3.2 3.2L13 4.8"/></svg>';

    const wrap = document.createElement('div');
    wrap.id = 'bb-wrap';
    wrap.innerHTML = `
        <div id="bb">
            <!-- 헤더 -->
            <div class="bb-hd">
                <!-- 좌: 고정 버튼 3종 (왼쪽 동숲 주민의 왼쪽) -->
                <div class="bb-fixbtns" id="bb-fixbtns">
                    <button id="bb-fb-drain" class="bb-fb" data-mode="drain" title="충전 중이 아닌 기체를 최근 6시간 안의 하락 기록으로 배터리가 빨리 닳는 순으로 (상위 5대) · 오른쪽 위 숫자 = 지금 소모 속도를 측정 중인 기체 수">🔥 배터리 소모 TOP5<b class="bb-fb-n"></b></button>
                    <button id="bb-fb-slow" class="bb-fb" data-mode="slow" title="충전 중(100% 미만)인 기체를 충전을 시작한 때부터 지금까지의 평균 속도가 더딘 순으로 (상위 5대) · 오른쪽 위 숫자 = 목록에 오른 기체 수(최대 5) · 실제 충전 중인 기체 수는 열었을 때 표시">🐢 저속충전 TOP5<b class="bb-fb-n"></b></button>
                    <button id="bb-fb-neglect" class="bb-fb" data-mode="neglect" title="순찰을 마치고 대기 중으로 바뀐 지 20분(측정 기록 2회)이 지났는데도 그대로인 기체 · 배달 전용 등 일부 기체는 빠짐 · 오른쪽 위 숫자 = 해당 기체 수">🅿️ 순찰 후 미주차<b class="bb-fb-n"></b></button>
                    <div class="bb-fbp" id="bb-fbp">
                        <div class="bb-fbp-hd">
                            <span class="bb-fbp-title" id="bb-fbp-title"></span>
                            <span class="bb-fbp-cnt" id="bb-fbp-cnt"></span>
                            <span class="bb-fbp-x" id="bb-fbp-x">✕</span>
                        </div>
                        <div class="bb-fbp-body" id="bb-fbp-body"></div>
                    </div>
                </div>
                <!-- 좌: 아토(토끼) — 제목 박스 왼쪽, ato/ato01~30.webp 중 2분마다 랜덤 표시. 캐릭터 선택 화살표 없음 -->
                <div id="bb-walker-wrap-l">
                    <img id="bb-walker-l" alt="">
                    <button id="bb-walker-l-toggle" title="아토 끄기">아토</button>
                </div>
                <!-- 좌: 아토 2호 — 아토 왼쪽에 간격을 두고 한 마리 더 (켜기/끄기는 아토와 함께) -->
                <div id="bb-walker-wrap-l2">
                    <img id="bb-walker-l2" alt="">
                </div>
                <div class="bb-hd-titlebox" id="bb-drag-handle">
                    <div class="bb-hd-title">
                        관리 보드
                        <span id="bb-cyh-tag" style="font-size:calc(18px * var(--bb-ts, 1));color:var(--mu);font-weight:400;">by CYH</span>
                    </div>
                    <div class="bb-hd-time">
                        <div class="bb-clock" id="bb-clk">00:00:00</div>
                        <div class="bb-ref" id="bb-ref">— 초 후 갱신</div>
                    </div>
                                    </div>
                <!-- 우: 동숲 주민 1 (제목 박스 오른쪽, 말풍선 있음) -->
                <div id="bb-walker-wrap">
                    <div id="bb-walker" title="클릭: 말풍선 켜기/끄기"></div>
                    <button id="bb-walker-prev" class="bb-walker-arrow left" title="이전 캐릭터">‹</button>
                    <button id="bb-walker-next" class="bb-walker-arrow right" title="다음 캐릭터">›</button>
                    <button id="bb-walker-toggle" title="동숲 주민 끄기">동숲</button>
                    <div id="bb-walker-bubble"><span id="bb-walker-bubble-text"></span></div>
                </div>
                <!-- 우: 동숲 주민 2 — 주민 오른쪽에 같은 간격으로 한 명 더 (다음 캐릭터, 말풍선 없음, 켜기/끄기는 주민과 함께) -->
                <div id="bb-walker-wrap-r2">
                    <div id="bb-walker-r2"></div>
                    <button id="bb-walker-r2-prev" class="bb-walker-arrow left" title="이전 캐릭터">‹</button>
                    <button id="bb-walker-r2-next" class="bb-walker-arrow right" title="다음 캐릭터">›</button>
                </div>
                <!-- 우: 3종 버튼 (오른쪽 동숲 주민의 오른쪽) — 배달 로그 / 방전 로그 / 이상 알림. 왼쪽 고정 버튼 3행과 같은 폭·높이·간격 -->
                <div class="bb-rbtns" id="bb-fixbtns-r">
                    <button id="bb-fb-dlog" class="bb-fb" title="배달 현황 · 오늘(근무일) 요약이 기본, 달력 버튼으로 다른 날짜 조회 · 오른쪽 위 숫자 = 오늘 완료 건수">🚚 배달 현황<b class="bb-fb-n"></b></button>
                    <button id="bb-fb-dis" class="bb-fb" data-mode="dis" title="최근 30일 방전 기록 · 오른쪽 위 숫자 = 방전 건수(같은 기체라도 건별로 셈)">🪫 방전 로그(최근 30일)<b class="bb-fb-n"></b></button>
                </div>
                <!-- 우: 버튼 2줄 (테마/줌/백업/검색) -->
                <div class="bb-hd-rightwrap">
                    <div class="bb-hd-right" id="bb-hd-right">
                        <div class="bb-hd-right-row spread">
                            <div class="bb-hd-grp">
                                <button id="bb-theme-btn" class="bb-btn">-</button>
                                <button id="bb-lighttheme-btn" class="bb-btn" title="배경 테마 전환">☁️</button>
                                <button id="bb-zoom-out" class="zoom-btn">－</button>
                                <span id="bb-zoom-label" class="zoom-label">100%</span>
                                <button id="bb-zoom-in"  class="zoom-btn">＋</button>
                            </div>
                            <div class="bb-hd-grp">
                                <button id="bb-backup-btn" class="bb-btn">목록 백업</button>
                                <button id="bb-restore-btn" class="bb-btn">목록 복원</button>
                                <div class="bb-xbtn" id="bb-closebtn">✕</div>
                            </div>
                        </div>
                        <div class="bb-hd-right-row right">   <!-- 왼쪽은 빈 공간 (나중에 추가할 버튼용) -->
                            <label class="bb-si-excl" id="bb-si-excl-wrap" title="체크하면 하단 퀵바의 요기요/성남형 배달 기체(역삼동·송도 신도시·성수동·성남형)와 '제주 홍보용역'이 포함된 기체는 검색 결과에서 빠집니다">
                                <input type="checkbox" id="bb-si-excl">
                                <span class="tx"><span class="l1">요기요/성남형</span><span class="l2">제주 제외 검색</span></span>
                            </label>
                            <div class="bb-si-wrap" id="bb-search-wrap">
                                <span class="bb-si-icon">🔍</span>
                                <input class="bb-si" id="bb-si" placeholder="기체를 검색해서 추가하세요" title="기체명을 검색한 뒤 목록에서 클릭하면 추가됩니다" autocomplete="off">
                                <div id="bb-dd"></div>
                            </div>
                        </div>
                        <!-- 목록 백업/복원 팝업: 이름 버튼을 누르면 확인 후 실행 -->
                        <div id="bb-bk-pop">
                            <div class="bb-bk-title" id="bb-bk-title">누구 이름으로 백업하시겠습니까?</div>
                            <div class="bb-bk-btns">
                                <button class="bb-btn bb-bk-name" data-name="최윤혁">최윤혁</button>
                                <button class="bb-btn bb-bk-name" data-name="안혜림">안혜림</button>
                                <button class="bb-btn bb-bk-name" data-name="신지섭">신지섭</button>
                                <button class="bb-btn bb-bk-name" data-name="박수연">박수연</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 본문: 좌(기체 리스트 + 하단 퀵바) | 우(다중 모니터링 중 기체) -->
            <div class="bb-body">
                <div class="bb-main">
                    <div class="bb-list-wrap">
                      <div class="bb-lists">
                        <!-- 1열: 즐겨찾기 (최대 20대) -->
                        <div class="bb-fcol" id="bb-fcol">
                            <div class="bb-colhd fav" id="bb-hd-fav">
                                <button class="bb-fold" id="bb-fold-btn" title="즐겨찾기 열 접기"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3L5 8l5 5"/></svg></button>
                                <span class="t">즐겨찾기</span><span class="n">0/20</span>
                            </div>
                            <div class="bb-scroll" id="bb-fav" data-empty="카드를 끌어다 놓으세요 (최대 20대)" title="즐겨찾기(최대 20대) — 여기에 끌어다 놓은 기체는 이 영역 안에서만 정렬됩니다"></div>
                            <div class="bb-fold-rail" id="bb-fold-rail" title="즐겨찾기 펼치기">
                                <button class="ar" tabindex="-1"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3l5 5-5 5"/></svg></button>
                                <span class="rn">0</span>
                                <span class="rt">즐겨찾기</span>
                            </div>
                        </div>
                        <!-- 2~3열: 순찰 기체 (2열 그리드) — 제목 옆 자리(3열 제목 자리)에 이름순/상태별 토글, 카드 제거 버튼 -->
                        <div class="bb-oth">
                            <div class="bb-oth-hd">
                                <div class="bb-colhd patrol" id="bb-hd-patrol"><span class="t">순찰 기체</span><span class="n">0</span></div>
                                <div class="bb-tools" id="bb-tools">
                                    <div class="bb-sortseg" id="bb-sortname-btn" role="switch" aria-checked="false" tabindex="0"><i class="thumb"></i><span class="seg" data-mode="name">이름순</span><span class="seg" data-mode="status">상태별</span></div>
                                    <button class="bb-btn bb-tool-btn" id="bb-rmbtn" title="카드를 골라서 목록에서 제거"><span class="bb-tool-ico">${ICON_TRASH}</span><span class="bb-tool-lbl">카드 제거</span></button>
                                </div>
                            </div>
                            <div class="bb-scroll bb-list" id="bb-list" data-empty="해당 기체 없음"></div>
                        </div>
                        <!-- 4열: 배달 기체 (DELIVERY_SITE_IDS + ROBOT_KIND_OVERRIDE 의 'delivery') -->
                        <div class="bb-mid">
                            <div class="bb-colhd deliv" id="bb-hd-deliv"><span class="t">배달 기체</span><span class="n">0</span></div>
                            <div class="bb-scroll bb-sec-deliv" id="bb-col-deliv" data-empty="배달 기체 없음" title="배달 기체 (사이트 기준 자동 분류)"></div>
                    <div id="bb-dlog-panel">
                        <div class="bb-ap-hd">
                            <div class="bb-ap-title" id="bb-dlog-title">🚚 배달 현황</div>
                            <div class="bb-ap-close" id="bb-dlog-close">✕</div>
                            <div class="bb-dlog-head">
                                <button class="bb-mm-nav bb-att-mbtn" id="bb-dlog-today">오늘</button>
                                <button class="bb-mm-nav bb-att-mbtn" id="bb-dlog-cal-btn">달력</button>
                                <span class="bb-dlog-date-lbl" id="bb-dlog-date-lbl"></span>
                                <span class="bb-dlog-note" id="bb-dlog-note"></span>
                                <div class="bb-att-cal" id="bb-dlog-cal"></div>
                            </div>
                        </div>
                        <div class="bb-dlog-kpi" id="bb-dlog-kpi"></div>
                        <div class="bb-dlog-sub" id="bb-dlog-sub">배달 내역</div>
                        <div id="bb-dlog-body"></div>
                        <div class="bb-att-legend">진행 중인 배달은 맨 위, 완료 건은 최신순으로 표시됩니다.</div>
                    </div>
                        </div>
                      </div>
                    </div>

                    <!-- 하단 퀵바: 역삼 | 송도 | 성수 | 삼평/서현 (켜진 기체만, 한 줄) -->
                    <div class="bb-quick" id="bb-quick"></div>
                </div>

                <!-- 다중 모니터링 중 기체 — patrol_watch_live.json 을 1분마다 받아 #bb-mm-body 에 카드 렌더 (SECTION 16)
                     ↔ 이석/착석 현황 (SECTION 17): 같은 영역 안에서 좌우 슬라이드 전환. 새로고침하면 항상 다중이 기본 -->
                <div class="bb-mm">
                    <div class="bb-mm-box">
                        <div class="bb-mm-track" id="bb-mm-track">
                            <div class="bb-mm-page" id="bb-mm-page-multi">
                                <div class="bb-mm-head">
                                    <div class="bb-mm-title" id="bb-mm-title">다중 모니터링 기체</div>
                                    <div class="bb-mm-sub" id="bb-mm-sub">불러오는 중…</div>
                                    <button class="bb-mm-nav bb-mm-goatt" id="bb-mm-goatt" title="이석 현황으로 전환"><span class="tx"><span class="l1">이석</span><span class="l2">현황</span></span><span class="ar">»</span></button>
                                </div>
                                <div class="bb-mm-body" id="bb-mm-body"></div>
                                <div class="bb-mm-legend">일정 시간 동안 POI 미변화 시 카드가 점멸합니다.</div>
                            </div>
                            <div class="bb-mm-page" id="bb-mm-page-att">
                                <div class="bb-att-head">
                                    <button class="bb-mm-nav bb-att-back" id="bb-att-back" title="다중 모니터링으로 돌아가기"><span class="ar">«</span><span class="tx"><span class="l1">다중</span><span class="l2">미갱신</span></span></button>
                                    <div class="bb-att-title" id="bb-att-title">이석 현황</div>
                                    <div class="bb-att-r2" id="bb-att-r2">
                                        <button class="bb-mm-nav bb-att-mbtn" id="bb-att-today" title="실시간 현황으로 돌아가기">오늘</button>
                                        <button class="bb-mm-nav bb-att-mbtn" id="bb-att-cal-btn" title="이전달/이번달 날짜 선택">달력</button>
                                        <span class="bb-att-stat" id="bb-att-stat"></span>
                                    </div>
                                    <button class="bb-mm-nav" id="bb-att-detailbtn" title="이석 시간대별 명단"><span class="tx"><span class="l1">누적</span><span class="l2">통계</span></span></button>
                                    <div class="bb-att-cal" id="bb-att-cal"></div>
                                </div>
                                <div class="bb-att-body" id="bb-att-body"></div>
                                <div class="bb-att-legend">이석 중이면 카드에 빨간 테두리가 표시됩니다.</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

        </div>

        <!-- 기체 Info 패널 -->
        <div id="bb-info-card-panel">
            <div class="bb-icp-hd">
                <div class="bb-icp-title" id="bb-icp-title">기체 정보</div>
                <div class="bb-icp-badge ok" id="bb-icp-badge">정상</div>
                <div class="bb-icp-close" id="bb-icp-close">✕</div>
            </div>
            <div id="bb-icp-body"></div>
        </div>

        <!-- 이석 로그 창(카드 클릭) / 상세 로그 창(월별 통계) — SECTION 17 -->
        <div id="bb-att-pop"></div>
        <div id="bb-att-detail">
            <div class="bb-att-dh">
                <div class="t" id="bb-att-dtitle">이석 시간대별 명단</div>
                <select id="bb-att-dsel" title="월 선택"></select>
                <div class="bb-rs-seg" id="bb-rs-view"></div>
                <label class="bb-rs-chk" style="display:none"><input type="checkbox" id="bb-rs-mgr"></label>
                <label class="bb-rs-chk" title="착석 미기입 이석을 그 사람의 평균 소요시간으로 채워 계산"><input type="checkbox" id="bb-rs-est" checked> 미기입 평균 보정</label>
                <button type="button" class="bb-rs-btn" id="bb-rs-reload">새로고침</button>
                <span class="bb-rs-st" id="bb-rs-status"></span>
                <div class="bb-rs-seg" id="bb-rs-sort" title="인원별 흐름 카드 정렬 (이석 시간 순 = 하루 평균 이석이 긴 사람부터)"></div>
                <div class="x" id="bb-att-dclose">✕</div>
            </div>
            <div class="bb-rs-sc" id="bb-rs-scroll"></div>
            <div class="bb-rs-lg" id="bb-rs-legend"></div>
            <div class="bb-rs-note" id="bb-rs-note"></div>
        </div>
        <div id="bb-att-plog"></div>
    `;
    document.body.appendChild(wrap);

    const bbEl = document.getElementById('bb');
    // 다크모드는 삭제됨 → 항상 라이트. (#bb-theme-btn 은 아래 '카드 배터리바 표기 방식' 버튼으로 재활용)
    const applyBbTheme = () => {
		bbEl.classList.add('bb-light');
		document.getElementById('bb-info-card-panel').classList.add('bb-light');
	};
    applyBbTheme();

    // 라이트모드 배경 테마 순환: 구름(기본) → 노을 → 벚꽃 → 구름 ...
    const LIGHT_THEME_LABELS = { cloud: '☁️', sunset: '🌇', blossom: '🌸' };                       // 버튼에는 이모지만
    const LIGHT_THEME_NAMES  = { cloud: '구름', sunset: '노을', blossom: '벚꽃' };                 // 툴팁용 이름
    const LIGHT_THEME_ORDER  = ['cloud', 'sunset', 'blossom'];
    const applyLightTheme = () => {
        const t = localStorage.getItem('bb_light_theme') || 'cloud';
        bbEl.classList.toggle('theme-sunset', t === 'sunset');
        bbEl.classList.toggle('theme-blossom', t === 'blossom');
        const ltBtn = document.getElementById('bb-lighttheme-btn');
        ltBtn.textContent = LIGHT_THEME_LABELS[t];
        ltBtn.title = `배경 테마: ${LIGHT_THEME_NAMES[t]} (클릭: 다음 테마)`;
    };
    applyLightTheme();
    {   // 🔒 화면 잠금 버튼 — 배경 테마 버튼 바로 왼쪽
        const ltb = document.getElementById('bb-lighttheme-btn'), lkb = document.createElement('button');
        lkb.id = 'bb-lock-btn'; lkb.className = 'bb-btn'; lkb.innerHTML = '<span class="ic">🔒</span><span class="tm"></span>';
        const lkTm = lkb.querySelector('.tm');
        const lkTick = () => {   // 자동 잠금까지 남은 시간 (클릭이 있을 때마다 다시 채워짐)
            const ms = BBLOCK.remainMs();
            if (BBLOCK.paused()) { if (lkTm.textContent !== '⏸') lkTm.textContent = '⏸'; lkb.classList.remove('soon'); lkb.title = '화면 잠금 — 누르면 바로 잠깁니다 (비밀번호 입력으로 해제)\n자동 잠금 쉬는 시간 (' + BB_LOCK_PAUSE_FROM + '~' + BB_LOCK_PAUSE_TO + ') · ' + BB_LOCK_PAUSE_TO + ' 에 1회 무조건 잠기고, 이후 ' + BB_LOCK_PAUSE_FROM + ' 전까지 클릭이 ' + BB_LOCK_IDLE_MIN + '분 없으면 자동으로 잠김'; return; }
            if (ms == null) { if (lkTm.textContent) lkTm.textContent = ''; lkb.classList.remove('soon'); if (BBLOCK.chiOff() && BBLOCK.enabled() && !BBLOCK.isLocked()) lkb.title = '화면 잠금 — 누르면 바로 잠깁니다 (비밀번호 입력으로 해제)\n최윤혁 휴무일이라 자동 잠금은 걸리지 않습니다'; return; }
            const sec = Math.ceil(ms / 1000), t = Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
            if (lkTm.textContent !== t) lkTm.textContent = t;
            lkb.classList.toggle('soon', sec <= 300);
            lkb.title = '화면 잠금 — 누르면 바로 잠깁니다 (비밀번호 입력으로 해제)\n자동 잠금까지 ' + t + ' · 클릭이 ' + BB_LOCK_IDLE_MIN + '분 없으면 자동으로 잠김';
        };
        lkb.addEventListener('click', () => { if (!BBLOCK.lock()) BBLOCK.toast('잠금 비밀번호가 설정되지 않았습니다 — 파일 위쪽 BB_LOCK_PASSWORD 에 비밀번호를 적어 주세요'); });
        lkTick(); setInterval(lkTick, 1000);
        ltb.parentNode.insertBefore(lkb, ltb);
    }
    document.getElementById('bb-lighttheme-btn').addEventListener('click', () => {
        const cur = localStorage.getItem('bb_light_theme') || 'cloud';
        const next = LIGHT_THEME_ORDER[(LIGHT_THEME_ORDER.indexOf(cur) + 1) % LIGHT_THEME_ORDER.length];
        localStorage.setItem('bb_light_theme', next);
        applyLightTheme();
    });


    // 카드 배터리바 표기 방식 (☁️ 테마 버튼 왼쪽 버튼): 🟩 기본 = 카드 전체가 배터리바 ↔ 🔋 = 카드 오른쪽 작은 배터리바 (선택은 로컬 스토리지 'bb_batt_mode' 에 저장. 저장된 값이 없으면 카드 전체 모드)
    const BATT_MODE_KEY = 'bb_batt_mode';
    const isWideBatt = () => { try { return localStorage.getItem(BATT_MODE_KEY) !== 'small'; } catch { return true; } };
    const applyBattMode = () => {
        const wide = isWideBatt();
        bbEl.classList.toggle('bb-wbatt', wide);
        const btn = document.getElementById('bb-theme-btn');
        btn.textContent = wide ? '🟩' : '🔋';
        btn.title = wide ? '카드 배터리 표시: 카드 전체가 배터리바 (클릭: 오른쪽 작은 배터리바로)' : '카드 배터리 표시: 오른쪽 작은 배터리바 (클릭: 카드 전체를 배터리바로)';
    };
    applyBattMode();
    document.getElementById('bb-theme-btn').addEventListener('click', () => {
        try { localStorage.setItem(BATT_MODE_KEY, isWideBatt() ? 'small' : 'wide'); } catch {}
        applyBattMode();
    });

    // ============================================================
    // SECTION 1. 상수 & 상태
    // ============================================================
    const MAX = 80;   // 기체 카드(즐겨찾기 + 일반) 최대 80대
    const LS = 'bb_ids';
    const LS_FAV = 'bb_fav_ids';   // 즐겨찾기(1열) 기체 — ids 와 겹치지 않음

    const STL = { charging:'충전 중', patrolling:'순찰 중', delivering:'배달 중', standby:'대기 중', docking:'도킹 중', off:'OFF' };
    const STI = { charging:'🟢', patrolling:'🔵', delivering:'🩷', standby:'⚪', docking:'🟡', off:'⚫' };

    const DELIVERY_TYPES = ['ALL', 'OPENAPI_DELIVERY', 'NB_ORDER_DELIVERY', 'DELIVERY'];
    const FORCE_PATROL_SITE_IDS = [24];   // 삼성인력개발원
	const DELIVERY_SITE_IDS = [25,27,44,47,48,53,56,65,86,109,118,141,171,180,207,241,250,256,265];

    // ============================================================
    // 기체별 순찰/배달 지정 (사이트 기본 분류보다 항상 우선)
    //  - 순찰·배달 겸용 사이트(예: 250)처럼, 사이트 단위 분류로는 맞지 않는 기체만 여기에 적는다.
    //  - 키 = 기체 id (이름이 바뀌어도 변하지 않음), 값 = 'delivery'(배달 기체 그리드) | 'patrol'(순찰 기체 그리드)
    //  - 여기에 없는 기체는 기존 규칙(FORCE_PATROL_SITE_IDS / serviceType / DELIVERY_SITE_IDS) 그대로
    //  - 예)  '12345': 'delivery',   // 250 ○○ 1호기
    //         '12346': 'patrol',     // 250 ○○ 2호기
    // ============================================================
    const ROBOT_KIND_OVERRIDE = {
        // 여기에 기체 id를 추가하세요
    };
    // → 'delivery' | 'patrol' | null(지정 없음). raw 객체 또는 기체 id(문자열/숫자) 모두 받음
    function kindOverride(rawOrId) {
        const id = (rawOrId && typeof rawOrId === 'object') ? rawOrId.id : rawOrId;
        const k = ROBOT_KIND_OVERRIDE[String(id)];
        return (k === 'delivery' || k === 'patrol') ? k : null;
    }

    // ============================================================
    // 통합 리스트 이전용 상수
    //  - 예전 "고정 그리드(무선 기체 사이트)"는 사이트별로 자동 표시되던 영역이었음.
    //  - 지금은 화면에 그룹/사이트 개념이 없고 모든 기체가 ids 하나로 관리됨.
    //  - 이 배열은 "예전에 자동 표시되던 사이트의 기체"를 ids에 1회 편입(migrateLegacyFixed)할 때만 사용.
    // ============================================================
    const LS_UNIFIED = 'bb_unified_v1';
    const LEGACY_FIXED_SITE_IDS = [142, 145, 144, 143, 150, 151, 180, 193, 132, 137];

    // 상태별 색상 (리스트 행 + 배터리 증감 그래프 공용)
    const STATUS_AC = {
        charging:'var(--gn)', patrolling:'var(--bl)', standby:'var(--standby-batt)',
        off:'var(--offdot)', delivering:'var(--pk)', docking:'var(--ye)',
    };

    // 하단 퀵바 그룹 — keywords가 기체명에 포함되면 해당 그룹. 켜진 기체만 표시.
    const MONITOR_GROUPS = [
        { id:'yeoksam',  label:'역삼',     full:'역삼 요기요',    keywords:['역삼동'] },
        { id:'songdo',   label:'송도',     full:'송도 요기요',    keywords:['송도 신도시'] },
        { id:'seongsu',  label:'성수',     full:'성수 요기요',    keywords:['성수동'] },
        { id:'seongnam', label:'삼평/서현', full:'성남 삼평/서현', keywords:['성남형'] },
    ];

    let DB = [];
    let ids = load();
    let favIds = loadFav().filter(id => !ids.includes(id));
    const FAV_MAX = 20;   // 즐겨찾기는 최대 20대 (20대 + 하단 안내 문구까지 한 화면에 들어가도록 세로 공간을 잡아 둠)
    // 20대를 넘긴 즐겨찾기(예: 저장된 값, 백업 복원)는 초과분을 일반 목록 앞쪽으로 옮김. 옮긴 대수를 반환
    function clampFav() {
        if (favIds.length <= FAV_MAX) return 0;
        const overflow = favIds.splice(FAV_MAX);
        ids = [...overflow, ...ids];
        return overflow.length;
    }
    // 카드 총 개수가 MAX(80대)를 넘으면 일반 목록의 뒤쪽부터 뺌 (기체 데이터 자체는 그대로, 필요하면 검색해서 다시 추가). 뺀 대수를 반환
    function clampTotal() {
        const over = ids.length + favIds.length - MAX;
        if (over <= 0) return 0;
        ids.splice(ids.length - over, over);
        return over;
    }
    let _trimNotice = 0;   // 시작할 때 목록을 줄였다면 그 대수 (화면이 뜬 뒤 한 번 안내)
    {
        const movedFav = clampFav();
        _trimNotice = clampTotal();
        if (movedFav || _trimNotice) save();
    }
    const ROW_H = 33;      // 카드 한 줄 높이(px) — CSS .bb-row 와 같게
    let rmMode = false, rmSet = new Set(), isOpen = false;
    let fetchLock = false;
    let lastRaw = [];
    let topmostZ = 100000000;
    let _patrolReady = false;   // SECTION 16(다중 모니터링) 초기화 끝난 뒤 true
    // 정렬 / 열 분류 설정 (render() 가 열 때 바로 쓰므로 여기서 먼저 선언)
    const SORT_MODE_KEY = 'bb_sort_mode';
    let _sortMode = 'name';   // 'name' = 이름 순 / 'status' = 상태별
    try { if (localStorage.getItem(SORT_MODE_KEY) === 'status') _sortMode = 'status'; } catch {}
    // 이름 순 정렬 예외: 아래 묶음의 기체는 정렬해도 항상 '이 순서대로' 붙어 있음 (묶음 전체는 묶음 안에서 이름이 가장 앞서는 기체의 자리에 놓임)
    //   기체명 비교는 공백을 빼고 전각 문자(예: '１')를 반각으로 바꾼 값으로 하므로 띄어쓰기/전각 차이에 영향받지 않음. 묶음을 추가/수정하려면 여기만 고치면 됨.
    const SORT_PINNED_GROUPS = [
        ['배송 띠띠', '순찰 띠띠'],
        ['두비', '달비'],
        ['성남시 판교역 1호기', '성남시 서현역 1호기', '성남시 율동공원 1호기', '성남시 야탑역 1호기'],
    ];
    const sortNormName = n => String(n || '').normalize('NFKC').replace(/\s+/g, '');
    const sortPinInfo = (() => {   // 정규화한 기체명 → { rep: 묶음 대표 이름(묶음 내 이름순 최상위), idx: 묶음 내 순서 }
        const m = new Map();
        SORT_PINNED_GROUPS.forEach(g => {
            const rep = [...g].sort((x, y) => x.localeCompare(y, 'ko', { numeric: true }))[0];
            g.forEach((n, idx) => m.set(sortNormName(n), { rep, idx }));
        });
        return m;
    })();

    const sortStatusRank = { charging: 0, docking: 1, standby: 2, off: 3 };   // 상태별 정렬 순서: 충전 중 → 도킹 중 → 대기 중 → OFF (그 밖은 맨 뒤)
    function nameCmp(a, b) {   // 기체 객체 비교: 이름 순 (SORT_PINNED_GROUPS 묶음은 항상 지정한 순서로 붙어 있음)
        const pa = sortPinInfo.get(sortNormName(a.name)), pb = sortPinInfo.get(sortNormName(b.name));
        const c = (pa ? pa.rep : a.name).localeCompare(pb ? pb.rep : b.name, 'ko', { numeric: true });   // 1호기 < 2호기 < 10호기
        if (c !== 0) return c;
        if (pa && pb) return pa.idx - pb.idx;
        return a.name.localeCompare(b.name, 'ko', { numeric: true });
    }
    function statusCmp(a, b) { return ((sortStatusRank[a.status] ?? 4) - (sortStatusRank[b.status] ?? 4)) || nameCmp(a, b); }
    // 열 분류 예외: 이 기체는 순찰 중/배달 중이어도 해당 열에 넣지 않음 ('그 외' 또는 즐겨찾기 열에 표시)

    // ============================================================
    // SECTION 2. localStorage 헬퍼
    // ============================================================
    function load() {
        try {
            const s = localStorage.getItem(LS);
            if (!s) return [];
            const p = JSON.parse(s);
            return Array.isArray(p) ? p : [];
        } catch { return []; }
    }
    function loadFav() {
        try {
            const p = JSON.parse(localStorage.getItem(LS_FAV) || '[]');
            return Array.isArray(p) ? p : [];
        } catch { return []; }
    }
    function save() {
        localStorage.setItem(LS, JSON.stringify(ids));
        localStorage.setItem(LS_FAV, JSON.stringify(favIds));
    }

    // ============================================================
    // SECTION 3. 파싱
    // ============================================================
    function parseRobotStatus(raw) {
        const rs = raw.robotStatus ?? {};
        const battery = raw.battery ?? rs.battery ?? 0;
        let status;
        if (!rs.isConnecting) {
            status = 'off';
        } else if (rs.isCharging || rs.isWirelessChargerConnected) {
            status = 'charging';
        } else if (rs.isOnWirelessChargerDock) {
            status = 'docking';
        } else if (kindOverride(raw) === 'patrol') {   // 기체별 지정(순찰)
			status = raw.currentScenario ? 'patrolling' : 'standby';
		} else if (kindOverride(raw) === 'delivery') {   // 기체별 지정(배달)
			status = raw.currentScenario ? 'delivering' : 'standby';
        } else if (FORCE_PATROL_SITE_IDS.includes(raw.site?.id) || ['PATROL','OPENAPI_PATROL'].includes(raw.service?.serviceType)) {
			status = raw.currentScenario ? 'patrolling' : 'standby';
		} else if (DELIVERY_TYPES.includes(raw.service?.serviceType)) {
			status = raw.currentScenario ? 'delivering' : 'standby';
		} else {
            status = 'standby';
        }
        return { battery: Math.round(battery), status };
    }

    // ============================================================
    // SECTION 6. bb_robots_data 리스너
    // ============================================================
    // 실제 데이터 갱신 주기: 로더(뉴비고 도우미)가 2분마다 이벤트를 쏘도록 이미 바뀌었지만,
    // 혹시 모를 이중 안전장치로 여기서도 최소 UPDATE_INTERVAL_MS(2분)에 한 번만 처리
    const UPDATE_INTERVAL_MS = 2 * 60 * 1000;
    let _lastProcessedAt = 0;
    let _fbReady = false;   // SECTION 17(고정 버튼) 준비 완료 여부
    document.addEventListener('bb_robots_data', function(e) {
        // [수집기 방식] 데이터는 수집기(iframe 응답 읽기)가 보낸다 — NCC API 를 호출하지 않으므로 오프라인 모드와 무관하게 받는다.
        // (수집 중단은 수집기의 bb_collect_pause / 원격 collector_off 로 한다)
        if (fetchLock) return;
        if (Date.now() - _lastProcessedAt < UPDATE_INTERVAL_MS) return;
        _lastProcessedAt = Date.now();
        ns = RS;   // 갱신 카운트다운을 실제 데이터 처리 시점에 맞춰 리셋 (독립적으로 120초를 도는 것과 실제 주기가 조금씩 어긋나던 것 보정 — ns/RS 는 아래 SECTION 8에서 선언되지만, 이 콜백은 초기 실행이 끝난 뒤 이벤트로 나중에 호출되므로 그때는 이미 선언되어 있어 문제없음)
        fetchLock = true;
        try {
            let allRaw;
            try { allRaw = JSON.parse(e.detail); } catch { fetchLock = false; return; }
            lastRaw = allRaw;

            const seenIds = new Set();
            DB = [];
            allRaw.forEach(raw => {
                const id = String(raw.id);
                if (seenIds.has(id)) return;
                seenIds.add(id);
                const parsed = parseRobotStatus(raw);
                const siteId = raw.site?.id;
                DB.push({
                    id, name: raw.nickname || raw.name || id,
                    status: parsed.status, battery: parsed.battery,
                    loading: false, siteId,
                    canDispatch: raw.canDispatch ?? true,
                    raw,  // Info 패널용 원본 데이터
                });
            });
            // 일부 사이트만 받은 데이터(수집기가 data-bb-partial=1 로 표시)면 목록 정리/편입을 건너뛴다 — 못 받은 사이트의 기체가 목록에서 지워지지 않도록
            const _partialData = document.documentElement.getAttribute('data-bb-partial') === '1';
            if (DB.length > 0 && !_partialData) {
                migrateLegacyFixed();   // 구 고정 그리드 기체를 통합 리스트로 1회 편입
                ids = ids.filter(id => DB.some(x => x.id === id));
                favIds = favIds.filter(id => DB.some(x => x.id === id));
                save();
            }

            if (_patrolReady) { try { rebuildPatrolView(); } catch (err) { console.warn('[BB] 다중 모니터링 재구성 실패:', err); } }   // 장기 순찰 기체 카드(SECTION 16)는 NCC 상태가 갱신될 때마다 다시 판단

            logBatteryPattern(DB);
            try { dcUpdateLocal(); } catch (err) { console.error('[BB] 방전 기록 계산 오류:', err); }   // 배터리 로그 → 방전 기록 (로컬 저장, 최근 30일)
            try { sampleChargeBuffer(DB); } catch (err) { console.error('[BB] 충전 관측 오류:', err); }   // 저속충전 계산용 (2분마다 1회 기록)
            wblOthersAutoDownloadTick();

            renderMonitorGrid(allRaw);   // 하단 퀵바
            if (_fbReady && isOpen) refreshFixedTools();   // 고정 버튼 3종: 배지 + 열려 있는 목록 창 (2분마다, 보드가 열려 있을 때만 — 닫혀 있으면 열 때 계산)

            if (isOpen) {
                render();
                if (document.activeElement === document.getElementById('bb-si')) showDd();
            }
        } catch(err) {
            console.error('[BB] 처리 오류:', err);
        } finally {
            fetchLock = false;
        }
    });

    // ============================================================
    // SECTION 7. 열기/닫기
    // ============================================================
    function openBoard() {
        isOpen = true;
        document.getElementById('bb').classList.add('open');
        render();
        renderMonitorGrid(lastRaw);   // 하단 퀵바
        if (_fbReady) refreshFixedTools();
        if (_attReady) attOnOpen();   // 이석 화면을 보고 있었다면 즉시 최신 정보로 (SECTION 17)
    }
    function closeBoard() {
        isOpen = false;
        document.getElementById('bb').classList.remove('open');
        window.__bbIvSpClose?.();   // 개입 통계 팝업 (SECTION 18)
        window.__bbIvTrClose?.();   // 개입 시간추이 팝업 (SECTION 18)
        window.__bbTotClose?.();    // 합산 통계 팝업 (SECTION 18)
        window.__bbDlSpClose?.();   // 배달 누적 통계 팝업 (SECTION 19)
        // (기체 정보 창은 보드를 닫아도 유지 — 창의 ✕ 로만 닫음)
        if (rmMode) { rmMode = false; rmSet.clear(); updateRmUI(); }
        hideDd();
        if (_attReady) attCloseFloating();   // 이석 로그/달력/상세 로그 창도 함께 닫음 (SECTION 17)
    }

    // 근태(Pointless) 페이지에서는 자동으로 열지 않음
    if (!/\/awayboard\.html/i.test(location.pathname)) {
        openBoard();
    }

    document.addEventListener('keydown', e => {
        if (!e.altKey || e.code !== 'KeyZ') return;
        e.preventDefault();
        const h = location.host;
        const allowed =
            ((h === 'go.neubie.ai' || h.endsWith('.neubility.ai')) && location.pathname.includes('/ko/notification')) ||
            h.endsWith('vercel.app');
        if (!allowed) return;
        isOpen ? closeBoard() : openBoard();
    });

    // ============================================================
    // SECTION 8. 시계 & 카운트다운
    // ============================================================
    function tick() {
        const n = new Date(), p = x => String(x).padStart(2,'0');
        const el = document.getElementById('bb-clk');
        if (el) el.textContent = `${p(n.getHours())}:${p(n.getMinutes())}:${p(n.getSeconds())}`;
    }
    setInterval(tick, 1000); tick();

    const RS = 120; let ns = RS;
    setInterval(() => {
        ns--;
        if (ns <= 0) ns = RS;
        const m = Math.floor(ns / 60), s = ns % 60;
        const el = document.getElementById('bb-ref');
        if (el) el.textContent = m > 0 ? `${m}분 ${String(s).padStart(2,'0')}초 후 갱신` : `${s}초 후 갱신`;
    }, 1000);

    // ============================================================
    // SECTION 8b. 하단 퀵바 렌더 — 한 줄에 4개 그룹, 켜진 기체만 동그라미로 표시
    //   동그라미 색 = 현재 상태(충전/순찰/배달/대기/도킹), 숫자 = 호기, 마우스 올리면 기체명 | 상태
    // ============================================================
    function renderMonitorGrid(rawList) {
        const el = document.getElementById('bb-quick');
        if (!el) return;
        el.innerHTML = '';

        const nameOf = r => r.nickname || r.name || '';
        const numOf  = r => parseInt(nameOf(r).match(/(\d+)호기/)?.[1] || '0', 10);

        MONITOR_GROUPS.forEach(group => {
            const onRobots = rawList
                .filter(r => group.keywords.some(kw => nameOf(r).includes(kw)))
                .sort((a, b) => numOf(a) - numOf(b))
                .filter(r => parseRobotStatus(r).status !== 'off');

            const line = document.createElement('div');
            line.className = 'bb-qline';
            line.innerHTML = `<div class="bb-qline-title" title="${group.full || group.label}">${group.label}</div>`;

            const circles = document.createElement('div');
            circles.className = 'bb-qline-circles';
            if (onRobots.length === 0) {
                circles.innerHTML = '<span class="bb-qline-none">모든 기체 OFF</span>';
            }
            onRobots.forEach((r, i) => {
                const parsed = parseRobotStatus(r);
                const c = document.createElement('div');
                c.className = `bb-mi ${parsed.status}`;
                c.title = `${nameOf(r)} | ${STL[parsed.status]}`;
                c.textContent = nameOf(r).match(/(\d+)호기/)?.[1] || (i + 1);
                c.style.cursor = 'pointer';
                c.addEventListener('click', () => {   // 퀵바 동그라미 클릭 → 그 기체의 Info 패널 (카드 목록에 없어도 열림)
                    const rec = DB.find(x => x.id === String(r.id));
                    if (rec) openInfoCardPanel(rec);
                });
                circles.appendChild(c);
            });
            line.appendChild(circles);
            el.appendChild(line);
        });
    }

    // ============================================================
    // SECTION 9. 기체 리스트 렌더 (통합 그리드: 한 줄 = 기체 1대)
    // ============================================================

    // 예전 고정 그리드 사이트의 기체를 ids 앞쪽에 편입 (이미 있는 기체는 건너뜀)
    function prependLegacyFixed() {
        const order = s => { const i = LEGACY_FIXED_SITE_IDS.indexOf(s); return i === -1 ? 999 : i; };
        const num = n => parseInt((n.match(/(\d+)호기/) || [])[1] || '0', 10);
        const legacy = DB.filter(r => LEGACY_FIXED_SITE_IDS.includes(r.siteId) && !ids.includes(r.id) && !favIds.includes(r.id))
            .sort((a, b) => (order(a.siteId) - order(b.siteId)) || (num(a.name) - num(b.name)))
            .map(r => r.id);
        if (legacy.length) ids = [...legacy, ...ids];
    }

    // 업데이트 직후 최초 1회만 실행 — 이후에는 사용자가 지운 기체가 되살아나지 않음
    function migrateLegacyFixed() {
        if (localStorage.getItem(LS_UNIFIED) === '1') return;
        prependLegacyFixed();
        save();
        localStorage.setItem(LS_UNIFIED, '1');
    }

    function render() {
        const list = document.getElementById('bb-list');
        const fav  = document.getElementById('bb-fav');
        const colD = document.getElementById('bb-col-deliv');
        if (!list || !fav || !colD) return;
        const pick = arr => arr.map(id => DB.find(x => x.id === id)).filter(Boolean);
        const favRobots = pick(favIds);
        const robots    = pick(ids);
        // 기체 종류로 자동 분류: 배달 기체 = DELIVERY_SITE_IDS 사이트 → 4열 / 그 외는 모두 순찰 기체 → 2·3열
        // 제외: 하단 퀵바 기체(MONITOR_GROUPS 키워드)는 이 열들에 표시·집계하지 않음 (제주 기체는 순찰 기체로 취급). 즐겨찾기는 항상 1열
        const inName = (r, kws) => kws.some(k => String(r.name).includes(k));
        const skip = r => MONITOR_GROUPS.some(g => inName(r, g.keywords));
        const isD = r => { const k = kindOverride(r.id); return k ? k === 'delivery' : DELIVERY_SITE_IDS.includes(r.siteId); };   // 기체별 지정 > 사이트 기본
        const cmp = _sortMode === 'status' ? statusCmp : nameCmp;   // 모든 열 공통 정렬 (이름순 ↔ 상태별)
        const favHere = favRobots.slice().sort(cmp);
        const shown = robots.filter(r => !skip(r));
        // 열 안에서는 그 열의 본업 기체(순찰 열 = 순찰 중, 배달 열 = 배달 중)가 항상 맨 앞 → 나머지는 선택한 정렬(이름순/상태별)
        const first = st => (x, y) => ((y.status === st) - (x.status === st)) || cmp(x, y);
        const deliveryRobots = shown.filter(isD).sort(first('delivering'));
        const otherRobots = shown.filter(r => !isD(r)).sort(first('patrolling'));

        const bodies = [fav, colD, list];
        const keep = bodies.map(el => el.scrollTop);   // 2분마다 다시 그려도 보던 스크롤 위치 유지
        fav.replaceChildren(...favHere.map(r => makeRow(r, true)));   // 비면 :empty 안내 문구가 보임
        colD.replaceChildren(...deliveryRobots.map(r => makeRow(r, false)));
        const setN = (id, txt) => { const n = document.querySelector(`#${id} .n`); if (n) n.textContent = txt; };
        setN('bb-hd-fav', `${favRobots.length}/${FAV_MAX}`);
        const rail = document.getElementById('bb-fold-rail');   // 접힌 즐겨찾기 레일: 등록된 대수 표시
        if (rail) { rail.querySelector('.rn').textContent = favRobots.length; rail.title = `즐겨찾기 ${favRobots.length}대 — 클릭: 펼치기`; }
        setN('bb-hd-patrol', otherRobots.length);
        setN('bb-hd-deliv', deliveryRobots.length);

        // 그 외: 2열 세로 우선 채움 (3열을 20칸 채운 뒤 4열). 40대를 넘으면 행이 늘어나고 이 영역만 스크롤
        list.style.gridTemplateRows = `repeat(${Math.max(20, Math.ceil(otherRobots.length / 2))}, ${ROW_H}px)`;
        if (robots.length === 0 && favRobots.length === 0) {
            const msg = document.createElement('div');
            msg.className = 'bb-list-empty';
            msg.textContent = DB.length === 0 ? '기체 데이터 로딩 중...' : '표시할 기체가 없습니다. 오른쪽 위 검색창에서 기체를 추가하세요.';
            list.replaceChildren(msg);
        } else {
            list.replaceChildren(...otherRobots.map(r => makeRow(r, false)));
        }
        bodies.forEach((el, i) => { el.scrollTop = keep[i]; });
    }

    // 마지막 통신 시각(ISO) → { date:'09/19', time:'17:53', short:'09/19 | 17:53', full:'2026-09-19 17:53:12' } (한국 시간 기준, 없으면 null)
    const _kstFmt = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
    });
    function fmtLastConn(iso) {
        if (!iso) return null;
        const d = new Date(iso);
        if (isNaN(d.getTime())) return null;
        const p = Object.fromEntries(_kstFmt.formatToParts(d).map(x => [x.type, x.value]));
        const hh = p.hour === '24' ? '00' : p.hour;
        return { date: `${p.month}/${p.day}`, time: `${hh}:${p.minute}`, short: `${p.month}/${p.day} | ${hh}:${p.minute}`, full: `${p.year}-${p.month}-${p.day} ${hh}:${p.minute}:${p.second}` };
    }

    // 임무 OFF 판정: 전원 ON + 임무(배차) 불가 + 배터리 22% 이상 + 순찰/배달/대기 중이 아님. 카드의 "임무 OFF" 표시와 고정 버튼 목록이 같은 기준을 쓰도록 한 곳에서 정의
    function isMissionOff(r) {
        const off = r.status === 'off';
        const lowBat = !off && !r.loading && r.battery <= 21;
        return !r.canDispatch && !off && !r.loading && !lowBat
            && r.status !== 'patrolling' && r.status !== 'delivering' && r.status !== 'standby';
    }

    // 방치/미주차 판정: 순찰 중 → 대기 중으로 바뀐 지 배터리 로그 기록 2회(10분 간격이라 20분)가 지나도 그대로인 기체.
    //   목적: 순찰을 마치고 주차(도킹)를 안 해 다음 순찰에 지장이 가는 걸 미리 잡아내는 것 — 배달 임무 중 잠깐 대기하는 것과는 다름
    //   도킹 중(docking)은 대기 중(standby)이 아니므로 별도 상태로 구분되어 이 판정에 걸리지 않음
    const NG_MIN_RUN = 2;   // '대기 중' 기록이 이만큼(회) 연속돼야 방치로 봄
    const NG_EXCLUDE_NAMES = ['배송띠띠', '순찰띠띠', '삼성인력개발원1호기', '318호기', '319호기', '두비', '달비', '인재개발원1호기', '김포풍무센트럴푸르지오1호기', '부천위브1호기', '잠실리센츠아파트1호기', '잠실리센츠아파트2호기', '잠실엘스아파트1호기', '잠실엘스아파트2호기', '김포캐슬앤파밀리에1호기', '김포캐슬앤파밀리에2호기', '부산서면비스타동원1호기', '아주대학교1호기', '아주대학교2호기', '지제역 푸르지오엘리아츠 1호기', '용인 고진역 힐스테이트 1호기', '평택고덕 디에트르 1호기', ' 평택고덕 디에트르 2호기'];   // 이름으로 직접 제외 (공백 무시, 정확히 일치할 때만)
    const ngKey = name => String(name || '').replace(/\s+/g, '');
    function ngExcluded(r) {   // 위 이름 목록이거나, 요기요/삼평서현 등 '배달'로 설정된 기체면 카운팅 대상에서 뺌
        if (NG_EXCLUDE_NAMES.includes(ngKey(r.name))) return true;
        const k = kindOverride(r.id);   // 기체별 지정이 있으면 그대로 따름
        if (k) return k === 'delivery';
        return !FORCE_PATROL_SITE_IDS.includes(r.siteId) &&
            (DELIVERY_TYPES.includes(r.raw?.service?.serviceType) || DELIVERY_SITE_IDS.includes(r.siteId));
    }
    function ngSeriesFor(id, logs) {   // 순찰 후 미주차 판정 전용: 2분마다 쌓이는 관측(chgBuf, 충전 속도 계산용)은 섞지 않고 10분 단위 배터리 로그만 본다
        const pts = logs.get(id)?.pts;                         //   (fbSeriesFor 는 chgBuf 를 섞어서 '기록 2회'가 20분이 아니라 몇 분 만에 채워질 수 있었음 — 그게 이 버그의 원인)
        return pts ? [...pts.values()].sort((a, b) => a.ts - b.ts) : [];
    }
    function ngCheck(id, logs) {   // → 방치로 판단되면 { since:방치 시작 추정 시각, minutes:그 뒤 지난 분(추정) } / 아니면 null
        const pts = ngSeriesFor(id, logs);
        if (pts.length < NG_MIN_RUN + 1 || pts[pts.length - 1].st !== 'standby') return null;   // 최신 기록도 대기 중이어야 함 (다시 순찰 나갔으면 해제)
        let i = pts.length - 1;
        while (i > 0 && pts[i - 1].st === 'standby') i--;   // 대기 중이 시작된 지점까지 거슬러 올라감
        if (pts.length - i < NG_MIN_RUN) return null;       // 대기 중 기록이 아직 2회가 안 됨 (20분 안 지남)
        if (i === 0 || pts[i - 1].st !== 'patrolling') return null;   // 대기 중 직전 기록이 '순찰 중'이어야 함
        // since = 마지막 순찰 기록과 첫 대기 기록의 중간 시각(추정) — 로그가 10분 간격이라 실제 전환 시점은 이 두 기록 사이 어딘가에 있음.
        //   마지막 순찰 기록을 그대로 쓰면 항상 최대 10분 더 길게, 첫 대기 기록을 쓰면 항상 최대 10분 더 짧게 나와 한쪽으로 치우치므로, 중간값을 써서 오차를 양쪽 ±5분으로 줄임
        const since = (pts[i - 1].ts + pts[i].ts) / 2;
        return { since, minutes: Math.round((Date.now() - since) / 60000) };
    }
    function computeNeglect(logs) {
        const out = [];
        DB.filter(r => r.status === 'standby' && !r.loading && !ngExcluded(r)).forEach(r => {
            const hit = ngCheck(r.id, logs);
            if (hit) out.push({ r, ...hit });
        });
        return out.sort((a, b) => b.minutes - a.minutes);
    }

    function makeRow(r, isFav) {
        const ac = STATUS_AC[r.status] || 'var(--mu)';
        const off = r.status === 'off';
        const lowBat = !off && !r.loading && r.battery <= 21;
        const showMissionOff = isMissionOff(r);
        const showPlug = r.status !== 'patrolling' && r.status !== 'delivering' && !!r.raw?.robotStatus?.isWiredChargerConnected;

        const row = document.createElement('div');
        row.className = `bb-row${r.status === 'delivering' ? ' delivering' : ''}${lowBat ? ' warn-bat' : ''}${rmMode ? ' selectable' : ''}${rmSet.has(r.id) ? ' selected' : ''}`;
        row.dataset.id = r.id;
        row.dataset.fav = isFav ? '1' : '';
        const lastConn = off ? fmtLastConn(r.raw?.robotStatus?.lastConnectedAt) : null;
        row.title = `${r.name} | ${STL[r.status] || ''}` + (off ? ` | 마지막 통신 ${lastConn ? lastConn.full : '기록 없음'}` : '');

        const fillW = Math.max(0, Math.min(100, Number(r.battery) || 0));
        const wbar = off ? '' : `<span class="bb-row-wbar"><i style="width:${fillW}%;background:${ac};background:color-mix(in srgb, ${ac} 40%, transparent);box-shadow:inset -2px 0 0 ${ac};"></i></span>`;   // 카드 전체 배터리바 모드용 채움 (글자가 읽히도록 상태색을 옅게, 끝선만 진하게)
        const battInner = off
            ? `<span class="bb-row-off">
                   <span class="bb-off-l1"><b class="bb-off-a bb-off-tag">OFF</b><i class="bb-off-sep">|</i><span class="bb-off-lbl">마지막 통신</span></span>
                   <span class="bb-off-l2">${lastConn
                       ? `<span class="bb-off-a bb-off-date">${lastConn.date}</span><i class="bb-off-sep">|</i><span class="bb-off-time">${lastConn.time}</span>`
                       : '<span class="bb-off-none">기록 없음</span>'}</span>
               </span>`
            : `<span class="bb-row-batt" style="border-color:${ac};">
                   <span class="bb-row-batt-fill" style="width:${r.battery}%;background:${ac};"></span>
                   <span class="bb-row-batt-pct${lowBat ? ' lowbat' : ''}">${r.battery}%</span>
               </span><span class="bb-row-pctx${lowBat ? ' lowbat' : ''}">${r.battery}%</span>`;
        const battHtml = showMissionOff
            ? `<span class="bb-row-pct-wrap">
                   <span class="bb-row-pct-val">${battInner}</span>
                   <span class="bb-row-pct-off">임무 OFF</span>
               </span>`
            : battInner;

        row.innerHTML = `
            ${wbar}
            <span class="bb-row-dot" style="background:${ac};"></span>
            <span class="bb-row-name">${r.name}</span>
            ${showPlug ? '<span class="bb-row-plug" title="유선 충전 연결">🔌</span>' : ''}
            ${battHtml}
        `;

        if (rmMode) {
            row.onclick = () => toggleSel(r.id);
        } else {
            row.draggable = true;
            row.addEventListener('dragstart', dstart);
            row.addEventListener('dragover',  dover);
            row.addEventListener('dragleave', dleave);
            row.addEventListener('drop',      ddrop);
            row.addEventListener('dragend',   dend);
            row.addEventListener('click', e => {   // 한 번 클릭 → Info 패널 (드래그로 옮길 때는 click 이 발생하지 않음)
                e.stopPropagation();
                openInfoCardPanel(r);
            });
        }

        // 이름이 잘리면 마우스 올릴 때 한 번 흘러가며 전체 표시
        const nameEl = row.querySelector('.bb-row-name');
        row.addEventListener('mouseenter', () => {
            if (nameEl.scrollWidth > nameEl.clientWidth) nameEl.classList.add('bb-marquee');
        });
        row.addEventListener('mouseleave', () => {
            nameEl.classList.remove('bb-marquee');
            nameEl.style.transform = '';
        });
        return row;
    }

    // ============================================================
    // SECTION 9b. 기체 Info 패널
    // ============================================================
    // ============================================================
    // 배터리 증감 로그 (하루 = 07:00~익일 07:00, 24시간 연속 기록 / 날짜가 바뀌면 자동 초기화)
    // ============================================================
    const WBL_KEY = 'bb_battery_log';
    const WBL_DAY_START_H = 7;   // ★ 하루 시작 시각(시). 배터리 로그·어제 데이터·그래프가 이 값 하나를 따름 (심야 업로드 02:50 은 별개)
    const WBL_SCHEME_V = 7;      // 데이터 버전 표식 — 기준을 07:00 으로 바꾼 뒤 만들어진 데이터에만 붙음 (표식이 없으면 예전 03:00 기준 데이터로 보고 1회 정리)

    // toISOString()은 UTC 기준이라 한국 시각 새벽 0~9시대엔 날짜가 하루 밀려버림 -> 로컬 날짜를 직접 조립
    function wblLocalDateStr(d) {
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const dd = String(d.getDate()).padStart(2, '0');
        return `${y}-${m}-${dd}`;
    }

    // 'YYYY-MM-DD' -> '00월 00일'
    function wblFormatMonthDay(dayKey) {
        if (!dayKey) return '';
        const [, m, d] = dayKey.split('-');
        return `${m}월 ${d}일`;
    }

    function wblGetDayKey() {   // 로그의 하루 = 07:00 ~ 익일 07:00. 쉬는 시간대 없이 항상 값이 있음 (00~06시는 전날 것)
        const now = new Date();
        if (now.getHours() >= WBL_DAY_START_H) return wblLocalDateStr(now);
        const y = new Date(now); y.setDate(y.getDate() - 1);
        return wblLocalDateStr(y);
    }

    // 예전(03:00 기준) 데이터 → 07:00 기준으로 1회 정리: 그 하루의 앞쪽 03:00~06:59 기록은 새 기준으로는 '전날'에 속하므로 버림
    // (새 기준 데이터는 v 표식이 있어 건드리지 않음. 00:00~02:59 기록은 어느 기준이든 '그날의 뒤쪽'이라 그대로 유지)
    function wblUpgradeData(data) {
        if (!data || data.v === WBL_SCHEME_V) return false;
        const lo = 3 * 60, hi = WBL_DAY_START_H * 60;
        Object.values(data.entries || {}).forEach(e => {
            e.log = (e.log || []).filter(p => { const m = wblToMin(p.t); return m < lo || m >= hi; });
        });
        data.v = WBL_SCHEME_V;
        return true;
    }
    function wblLoad() {
        try {
            const raw = localStorage.getItem(WBL_KEY);
            if (!raw) return null;
            const d = JSON.parse(raw);
            if (wblUpgradeData(d)) wblSave(d);
            return d;
        } catch { return null; }
    }
    function wblSave(data) {
        try { localStorage.setItem(WBL_KEY, JSON.stringify(data)); } catch {}
    }
    function wblEnsureDay() {
        const dayKey = wblGetDayKey();
        if (!dayKey) return null;
        let data = wblLoad();
        if (!data || data.day !== dayKey) {
            data = { day: dayKey, v: WBL_SCHEME_V, entries: {} };   // 날짜 바뀌면 통째로 초기화(=자동 삭제)
            wblSave(data);
        }
        return data;
    }

    let _wblLastSlot = null;

    function logBatteryPattern(dbList) {
        const dayKey = wblGetDayKey();
        if (!dayKey) return;

        const now = new Date();
        const slotMin = Math.floor(now.getMinutes() / 10) * 10;
        const slotLabel = `${String(now.getHours()).padStart(2,'0')}:${String(slotMin).padStart(2,'0')}`;
        if (_wblLastSlot === slotLabel) return;   // 같은 10분 슬롯 중복 기록 방지
        _wblLastSlot = slotLabel;

        const data = wblEnsureDay();
        if (!data) return;

        dbList.forEach(r => {
            if (!data.entries[r.id]) data.entries[r.id] = { name: r.name, log: [] };
            const log = data.entries[r.id].log;
            if (log.length > 0 && log[log.length - 1].t === slotLabel) return;   // 새로고침 등으로 같은 슬롯이 이미 저장돼있으면 재기록 안 함
            log.push({
                t: slotLabel,
                status: r.status,
                battery: r.status === 'off' ? null : r.battery,
            });
        });

        wblSave(data);
    }

    const WBL_STL = { charging:'충전 중', patrolling:'순찰 중', delivering:'배달 중', standby:'대기 중', docking:'도킹 중', off:'OFF' };

    function wblToMin(hhmm) { const [h,m] = hhmm.split(':').map(Number); return h*60+m; }

    // 로그 시각을 그날 00:00 기준 분으로 변환 (하루가 07:00에 시작하므로 00:00~06:59는 다음날로 간주해 +1440)
    function wblDayAdjMin(hhmm) {
        const m = wblToMin(hhmm);
        return m < WBL_DAY_START_H*60 ? m + 1440 : m;
    }

    function wblLoadYesterdaySnapshot() {
        try {
            const raw = localStorage.getItem('bb_battery_log_yesterday');
            if (!raw) return null;
            const d = JSON.parse(raw);
            if (wblUpgradeData(d)) { try { localStorage.setItem('bb_battery_log_yesterday', JSON.stringify(d)); } catch {} }
            return d;
        } catch { return null; }
    }

    function wblGetSourceData(source) {
        if (source && typeof source === 'object') return source;   // 기체 배터리 점검(30분 간격)이 자기 데이터를 넘겨 같은 그래프를 재사용
        if (source === 'yesterday') {
            return wblLoadYesterdaySnapshot();
        }
        const dayKey = wblGetDayKey();
        if (!dayKey) return null;
        return wblEnsureDay();
    }

    // 원시 로그 포인트를 상태가 이어지는 구간(segment) 단위로 묶음
    function wblGetSegments(robotId, source) {
        const data = wblGetSourceData(source);
        const entry = data?.entries?.[robotId];
        if (!entry || entry.log.length === 0) return [];

        const sortedLog = [...entry.log].sort((a, b) => wblDayAdjMin(a.t) - wblDayAdjMin(b.t));
        const segments = [];
        sortedLog.forEach(pt => {
            const last = segments[segments.length - 1];
            if (last && last.status === pt.status) {
                last.end = pt.t;
                last.endBattery = pt.battery;
            } else {
                segments.push({ status: pt.status, start: pt.t, end: pt.t, startBattery: pt.battery, endBattery: pt.battery });
            }
        });
        return segments;
    }

    // 상태별 색상 dot + 구간 요약 텍스트(HTML) 목록 반환 — 기체 Info 패널의 "오늘 배터리 증감 추이" 로그에 사용
    function wblSummarizeToday(robotId, source) {
        const segments = wblGetSegments(robotId, source);
        if (segments.length === 0) return null;

        return segments.map(seg => {
            const durMin = Math.max(10, wblDayAdjMin(seg.end) - wblDayAdjMin(seg.start) + 10);   // 자정을 넘는 구간도 정확히
            const label = WBL_STL[seg.status] || seg.status;
            const dotColor = STATUS_AC[seg.status] || '#3b82f6';
            const dot = `<span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:${dotColor};margin-right:5px;"></span>`;
            const head = `${dot}${label} ${seg.start}~${seg.end}`;

            if (seg.status === 'off' || seg.startBattery == null || seg.endBattery == null) {
                return head;
            }
            const delta = seg.endBattery - seg.startBattery;
            if (delta === 0) {
                return `${head} · ${seg.startBattery}% 유지`;
            }
            const rate = durMin > 0 ? (delta / durMin * 60).toFixed(1) : '0';
            return `${head} · ${seg.startBattery}%→${seg.endBattery}% (시간당 ${rate>0?'+':''}${rate}%)`;
        });
    }


    // 오늘 07:00 기준 분(min) 좌표로 SVG 선그래프 그리기 (하루 24시간) (미측정 구간은 점선으로 끊음)
    function wblRenderChartSVG(robotId, source) {
        const isLight = bbEl.classList.contains('bb-light');
        const gridEdge  = isLight ? '#b3a687' : '#3a3a40';
        const gridMid   = isLight ? '#cabf9d' : '#242428';
        const tickLine  = isLight ? '#cabf9d' : '#1c1c20';
        const labelText = isLight ? '#7a6f5c' : '#9ca3af';
        const hintText  = isLight ? '#7a6f5c' : '#6b7280';
        const dotFill   = isLight ? '#2b2418' : '#e5e7eb';
        const haloColor = isLight ? '#f8f3e6' : '#0d1117';
        const data = wblGetSourceData(source);
        if (!data) return `<div style="font-size:calc(15px * var(--bb-ts, 1));color:var(--mu);padding:30px;text-align:center;">${source==='yesterday' ? '어제' : '오늘'} 기록된 데이터 없음</div>`;
        const entry = data.entries[robotId];
        if (!entry || entry.log.length === 0) return `<div style="font-size:calc(15px * var(--bb-ts, 1));color:var(--mu);padding:30px;text-align:center;">${source==='yesterday' ? '어제' : '오늘'} 기록된 데이터 없음</div>`;

        const PX_PER_MIN = 2.9, H = 252, PADX = 19, PADT = 17, PADB = 31;
        const dayStartMin = WBL_DAY_START_H * 60;
        const own = !!(source && typeof source === 'object');
        const spanMin = (source === 'yesterday' || (own && source.full))
            ? 24 * 60   // 어제는 이미 끝난 하루(07:00~익일07:00, 24시간)이니 항상 전체 구간
            : Math.max(60, (() => { const n=new Date(); let m=n.getHours()*60+n.getMinutes(); if (n.getHours()<WBL_DAY_START_H) m += 1440; return m; })() - dayStartMin);
        const W = Math.round(spanMin * PX_PER_MIN + PADX * 2);

        const xOf = (hhmm) => {
            let m = wblToMin(hhmm);
            if (m < dayStartMin) m += 1440;
            return PADX + (m - dayStartMin) * PX_PER_MIN;
        };
        const yOf = (pct) => PADT + (1 - pct/100) * (H - PADT - PADB);

        // 실측 포인트만 모아서 연속 구간으로 쪼갬 — 미측정(off 또는 값 없음)이 나오면 선을 끊음
        const sortedLog = [...entry.log].sort((a, b) => wblDayAdjMin(a.t) - wblDayAdjMin(b.t));
        const runs = [];
        sortedLog.forEach(pt => {
            if (pt.battery == null) { runs.push(null); return; }
            const last = runs[runs.length - 1];
            if (Array.isArray(last)) last.push(pt); else runs.push([pt]);
        });
        const dataRuns = runs.filter(Array.isArray);

        // 각 run 안에서도 상태가 바뀌는 지점마다 색이 바뀌도록 다시 쪼갬(경계점은 공유해서 선은 끊기지 않게)
        const colorSegs = [];
        dataRuns.forEach(run => {
            let cur = [run[0]];
            for (let i = 1; i < run.length; i++) {
                if (run[i].status !== cur[cur.length - 1].status) {
                    cur.push(run[i]);               // 상태 바뀌는 지점을 경계점
                    colorSegs.push({ status: cur[0].status, points: cur });
                    cur = [run[i]];
                } else {
                    cur.push(run[i]);
                }
            }
            colorSegs.push({ status: cur[0].status, points: cur });
        });

        const BTC = { bt: 'var(--gn)', btl: 'var(--rd)', btz: 'var(--or)' };
        const colorOf = (status) => (own && BTC[status]) || STATUS_AC[status] || '#3b82f6';

        const polylines = colorSegs.map(seg => {
            const pts = seg.points.map(pt => `${xOf(pt.t).toFixed(1)},${yOf(pt.battery).toFixed(1)}`).join(' ');
            return `<polyline points="${pts}" fill="none" style="stroke:${colorOf(seg.status)}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>`;
        });
        const areaFills = colorSegs.map(seg => {
            const pts = seg.points.map(pt => `${xOf(pt.t).toFixed(1)},${yOf(pt.battery).toFixed(1)}`).join(' ');
            const x0 = xOf(seg.points[0].t).toFixed(1), x1 = xOf(seg.points[seg.points.length-1].t).toFixed(1);
            const base = yOf(0).toFixed(1);
            return `<polygon points="${x0},${base} ${pts} ${x1},${base}" style="fill:${colorOf(seg.status)}" fill-opacity="0.12"/>`;
        });
        const dots = colorSegs.flatMap(seg => seg.points.map(pt =>
            `<circle cx="${xOf(pt.t).toFixed(1)}" cy="${yOf(pt.battery).toFixed(1)}" r="3.4" style="fill:${colorOf(pt.status)}" stroke="${haloColor}" stroke-width="1.3"/>`
        ));
        // 같은 배터리 값이 연속되면(예: 09:00~16:00 계속 100%) 중간은 점만 찍고,
        // 그 구간의 시작점과 끝점에만 숫자를 표기해서 가독성을 높임
        const dotLabels = [];
        colorSegs.forEach(seg => {
            const pts = seg.points;
            let i = 0;
            while (i < pts.length) {
                let j = i;
                while (j + 1 < pts.length && pts[j + 1].battery === pts[i].battery) j++;
                const idxToLabel = j > i ? [i, j] : [i];   // 같은 값 구간이면 시작+끝, 단일 지점이면 그 지점만
                idxToLabel.forEach(idx => {
                    const pt = pts[idx];
                    const above = pt.battery >= 92;   // 100%에 가까우면 그래프 상단에 눌려서 잘리니 아래쪽에 표기
                    const ty = yOf(pt.battery) + (above ? 13 : -7);
                    dotLabels.push(`<text x="${xOf(pt.t).toFixed(1)}" y="${ty.toFixed(1)}" font-size="10" font-weight="700"
                                text-anchor="middle" fill="${dotFill}"
                                stroke="${haloColor}" stroke-width="2.4" paint-order="stroke fill">${pt.battery}%</text>`);
                });
                i = j + 1;
            }
        });

        // x축: 정시(00분) 라벨
        const xTicks = [];
        for (let m = Math.ceil(dayStartMin/60)*60; m <= dayStartMin + spanMin; m += 60) {
            const hh = String(Math.floor((m % 1440) / 60)).padStart(2,'0');
            xTicks.push({ x: PADX + (m - dayStartMin) * PX_PER_MIN, label: `${hh}:00` });
        }

        // x축: 정시 사이 10분 단위 보조 눈금(10/20/30/40/50) — 시간대를 더 세밀하게 가늠할 수 있도록
        const xMinorTicks = [];
        for (let m = dayStartMin; m <= dayStartMin + spanMin; m += own ? 30 : 10) {
            if (m % 60 === 0) continue;   // 정시는 xTicks에서 이미 표기
            xMinorTicks.push({ x: PADX + (m - dayStartMin) * PX_PER_MIN, label: String(m % 60) });
        }

        const yLabels = [100,75,50,25,0].map(p =>
            `<div style="position:absolute;top:${(yOf(p)-8).toFixed(1)}px;left:0;font-size:calc(16px * var(--bb-ts, 1));font-weight:700;color:${labelText};">${p}</div>`
        ).join('');

        return `
            <div style="display:flex;">
                <div style="position:relative;width:31px;height:${H}px;flex-shrink:0;">${yLabels}</div>
                <div class="bb-wbl-scroll" id="bb-wbl-scroll">
                    <svg width="${W}" height="${H}" style="display:block;">
                        ${[0,25,50,75,100].map(p => `<line x1="${PADX}" y1="${yOf(p)}" x2="${W-PADX}" y2="${yOf(p)}" stroke="${p===0||p===100?gridEdge:gridMid}" stroke-width="1" stroke-dasharray="${p===0||p===100?'0':'3,3'}"/>`).join('')}
                        ${xTicks.map(t => `<line x1="${t.x.toFixed(1)}" y1="${PADT}" x2="${t.x.toFixed(1)}" y2="${H-PADB}" stroke="${tickLine}" stroke-width="1"/>`).join('')}
                        ${areaFills.join('')}
                        ${polylines.join('')}
                        ${dots.join('')}
                        ${dotLabels.join('')}
                        ${xTicks.map(t => `<text x="${t.x.toFixed(1)}" y="${H-8}" font-size="14" font-weight="700" fill="${labelText}" text-anchor="middle">${t.label}</text>`).join('')}
                        ${xMinorTicks.map(t => `<text x="${t.x.toFixed(1)}" y="${H-8}" font-size="8" font-weight="500" fill="${labelText}" fill-opacity="0.55" text-anchor="middle">${t.label}</text>`).join('')}
                    </svg>
                </div>
            </div>
            <div style="display:flex; align-items:center; gap:6px; margin-top:4px; padding:0 4px 0 30px; font-size:calc(12px * var(--bb-ts, 1)); color:${hintText};">
                ↔️ 그래프를 좌우로 드래그하면 시간대를 이동할 수 있어요
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:10px; margin-top:6px; padding:0 4px 0 30px;">
                ${(own ? ['bt', 'btl'] : Object.keys(WBL_STL)).map(st => `
                    <span style="display:flex; align-items:center; gap:4px; font-size:calc(13px * var(--bb-ts, 1)); color:var(--mu);">
                        <span style="width:10px; height:10px; border-radius:50%; background:${colorOf(st)};"></span>${own ? (st === 'bt' ? '정상' : '배터리 부족(21% 이하)') : WBL_STL[st]}
                    </span>`).join('')}
            </div>
        `;
    }
	
	function wblMergeImported(remote) {
		if (!remote || remote.day !== wblGetDayKey()) return false;
		wblUpgradeData(remote);   // 아직 예전(03:00 기준) 스크립트를 쓰는 PC 가 올린 데이터라도 07:00 기준으로 정리한 뒤 병합
		const local = wblEnsureDay();
		if (!local) return false;

		Object.keys(remote.entries).forEach(id => {
			const remoteEntry = remote.entries[id];
			if (!local.entries[id]) {
				local.entries[id] = remoteEntry;   // 로컬에 아예 없던 로봇 -> 통째로 채움
			} else {
				// CYH(원격) 데이터가 더 신뢰도 높음 -> 겹치는 시간대는 CYH 값으로 덮어쓰고,
				// 로컬에만 있는 시간대(CYH가 아직 안 올린 이후 시간대)는 그대로 유지
				const seen = new Set();
				const merged = [];
				remoteEntry.log.forEach(p => { merged.push(p); seen.add(p.t); });
				local.entries[id].log.forEach(p => { if (!seen.has(p.t)) { merged.push(p); seen.add(p.t); } });
				local.entries[id].log = merged.sort((a, b) => wblDayAdjMin(a.t) - wblDayAdjMin(b.t));
			}
		});

		wblSave(local);
		return true;
	}

	// ============================================================
	// 배터리 로그 다운로드 (업로드·저장 로직은 삭제됨 — 이 보드는 서버 파일을 읽기만 함)
	// - 다운로드: CYH 제외 전원, 24시간 30분 주기 자동(실패시 1분 뒤 1회 재시도) (+ 수동 강제 버튼)
	// - 병합: CYH 데이터가 겹치는 시간대는 덮어씀(더 연속적이고 정확하다고 판단)
	// - 어제 데이터: 트래킹 데이(07:00~익일07:00) 기준 하루 전 스냅샷, 세션당 1회만 로드
	// ============================================================
	const WBL_HANDOVER_NAME = '배터리 증감 추이 데이터';
	const WBL_YESTERDAY_NAME = '배터리 증감 추이 데이터_어제';

	function wblTodayStr() {
		return wblLocalDateStr(new Date());
	}

	// 트래킹 데이 기준 "어제" 날짜 계산 (07:00~익일07:00 하루 주기를 그대로 하루 앞으로 민 것)
	function wblYesterdayDayKey() {
		const todayTrackingKey = wblGetDayKey() || wblLocalDateStr(new Date());
		const d = new Date(todayTrackingKey + 'T12:00:00');
		d.setDate(d.getDate() - 1);
		return wblLocalDateStr(d);
	}

	async function wblDoDownload() {
		try {
			const res = await fetch(`${BACKUP_BASE}?name=${encodeURIComponent(WBL_HANDOVER_NAME)}`);
			if (!res.ok) return false;
			const remote = await res.json();
			if (!remote?.data) return false;
			const ok = wblMergeImported(remote.data);
			if (ok) console.log('[BB] 배터리 로그 불러오기 완료 (' + new Date().toTimeString().slice(0,5) + ')');
			return ok;
		} catch (e) { console.log('[BB] 배터리 로그 불러오기 실패:', e.message); return false; }
	}

	// 그 외 사용자 자동 다운로드 — 24시간, 30분 슬롯당 1회 시도, 실패시 1분 뒤 1회만 재시도
	let _wblDlRetryTimer = null;
	async function wblOthersAutoDownloadTick() {
		if (localStorage.getItem('bb_is_cyh') === '1') return;

		const last = parseInt(localStorage.getItem('bb_wbl_dl_last') || '0', 10);
		if (Date.now() - last < 30 * 60 * 1000) return;   // 마지막 시도(또는 새로고침 시 즉시 로드)로부터 30분 안 지남

		localStorage.setItem('bb_wbl_dl_last', String(Date.now()));   // 이번 시도로 30분 카운트 리셋
		const ok = await wblDoDownload();
		if (ok) return;

		// 1분 뒤 딱 1회만 재시도 (성공하든 실패하든, 다음 자동 시도는 위에서 이미 리셋해둔 30분 뒤)
		if (_wblDlRetryTimer) clearTimeout(_wblDlRetryTimer);
		_wblDlRetryTimer = setTimeout(async () => {
			await wblDoDownload();
		}, 60 * 1000);
	}

	// 새로고침(스크립트 재실행) 시점에 한 번 즉시 로드 — 그 시점부터 30분 카운트가 자연스럽게 시작됨
	function wblTriggerImmediateLoadOnRefresh() {
	    if (localStorage.getItem('bb_is_cyh') === '1') {
	        const dayKey = wblGetDayKey();
	        const local = wblLoad();
	        const hasToday = local && local.day === dayKey && Object.keys(local.entries || {}).length > 0;
	        if (!hasToday) wblDoDownload();   // 새 브라우저 등 → 서버 진행분으로 한 번 따라잡기 (병합 방식이라 안전)
	        return;
	    }
	    localStorage.setItem('bb_wbl_dl_last', String(Date.now()));
	    wblDoDownload();
	}

	// 어제자 데이터 — 이미 확보된 상태면 재조회 안 함(가벼운 guard). 성공 전이면 호출될 때마다 서버를 다시 확인.
	// _어제 이관이 아직 안 됐다면(= CYH가 아직 그날 첫 업로드를 안 한 상태), 지금 이 데이터를 확인 중인 사람이
	// WBL_HANDOVER_NAME(진행분)을 대신 확인해서 어제 것이 맞으면 직접 이관해준다.
	async function wblLoadYesterdayOnce() {
		const targetKey = wblYesterdayDayKey();
		if (localStorage.getItem('bb_wbl_yesterday_loaded_for') === targetKey) return;   // 이미 이 '어제'는 확보됨
		try {
			const res = await fetch(`${BACKUP_BASE}?name=${encodeURIComponent(WBL_YESTERDAY_NAME)}`);
			if (res.ok) {
				const remote = await res.json();
				if (remote?.data?.day === targetKey) {
					localStorage.setItem('bb_battery_log_yesterday', JSON.stringify(remote.data));
					localStorage.setItem('bb_wbl_yesterday_loaded_for', targetKey);
					console.log('[BB] 어제자 배터리 로그 로드 완료 (' + targetKey + ')');
					return;
				}
			}

			// _어제 자리에 아직 없다면 — 진행분(WBL_HANDOVER_NAME)이 어제 것인지 확인해서 대신 이관
			const handoverRes = await fetch(`${BACKUP_BASE}?name=${encodeURIComponent(WBL_HANDOVER_NAME)}`);
			if (!handoverRes.ok) return;
			const handover = await handoverRes.json();
			if (handover?.data?.day !== targetKey) return;   // 그것도 어제 게 아니면 정말 데이터 없음

			localStorage.setItem('bb_battery_log_yesterday', JSON.stringify(handover.data));
			localStorage.setItem('bb_wbl_yesterday_loaded_for', targetKey);
			console.log('[BB] 어제자 배터리 로그 이관+로드 완료 (' + targetKey + ')');
		} catch (e) { console.log('[BB] 어제자 배터리 로그 로드 실패:', e.message); }
	}

    try { window.__bbaWbl = { chart: wblRenderChartSVG, md: wblFormatMonthDay, dayStart: WBL_DAY_START_H, z: () => ++topmostZ }; } catch (e) { /* 무시 */ }   // [admin] 기체 배터리 점검 패널이 같은 그래프를 재사용
    function openInfoCardPanel(r) {
        const raw = r.raw;
        if (!raw) return;
        const rs = raw.robotStatus ?? {};
        const panel   = document.getElementById('bb-info-card-panel');
        const titleEl = document.getElementById('bb-icp-title');
        const badgeEl = document.getElementById('bb-icp-badge');
        const bodyEl  = document.getElementById('bb-icp-body');

        titleEl.textContent = r.name;
        const asof = document.createElement('span');   // 창이 오래 열려 있어도 언제 기준 정보인지 알 수 있게
        asof.className = 'bb-icp-asof';
        const _n = new Date(), _p = x => String(x).padStart(2, '0');
        asof.textContent = ` ${_p(_n.getHours())}:${_p(_n.getMinutes())}:${_p(_n.getSeconds())} 조회`;
        titleEl.appendChild(asof);

        // 이상 판단
        const cpu  = rs.cpuUsage ?? 0;
        const gps  = rs.navpvtHorzAccuracy ?? 0;
        const tmpL = rs.chassisLeftTemperature ?? 0;
        const tmpR = rs.chassisRightTemperature ?? 0;

        const issues = [];
        if (cpu >= 90) issues.push('warn');
		else if (cpu >= 80) issues.push('warn');
        if (tmpL < 0 || tmpR < 0) issues.push('warn');
		else if (tmpL >= 60 || tmpR >= 60) issues.push('warn');
        else if (tmpL >= 55 || tmpR >= 55) issues.push('warn');
        if (Math.abs(tmpL - tmpR) >= 10) issues.push('warn');

        const statusBadgeMap = {
			charging:   { label:'🟢 충전 중',  cls:'ok' },
			patrolling: { label:'🔵 순찰 중',  cls:'patrol' },
			delivering: { label:'🩷 배달 중',  cls:'deliver' },
			standby:    { label:'⚪ 대기 중',  cls:'standby' },
			docking:    { label:'🟡 도킹 중',  cls:'warn' },
			off:        { label:'⚫ OFF',      cls:'off' },
		};
		const badgeInfo = statusBadgeMap[r.status] || { label:r.status, cls:'ok' };
		badgeEl.className = `bb-icp-badge ${badgeInfo.cls}`;
		badgeEl.textContent = badgeInfo.label;

        // CPU 바
        const filled = Math.floor(cpu / 10);
        const cpuBar = '█'.repeat(filled) + '░'.repeat(10 - filled);
        const cpuDot = cpu >= 90 ? '🔴' : cpu >= 80 ? '🟠' : '🟢';

        // GPS 텍스트
		const gpsTxt = (gps === 0 || gps == null) ? '수신 불가 🔴'
			: gps.toLocaleString();

        // 섀시 온도
        const tmpTxt = (tmpL < 0 || tmpR < 0)
            ? `좌${tmpL}° 우${tmpR}° (센서이상)`
            : `좌${tmpL}° 우${tmpR}°`;
        const tmpDot = (tmpL < 0 || tmpR < 0) ? '🔴'
            : (tmpL >= 60 || tmpR >= 60) ? '🔴'
            : (tmpL >= 55 || tmpR >= 55) ? '🟠'
            : Math.abs(tmpL - tmpR) >= 10 ? '🟠' : '🟢';

        // ADAS
        const adasDot = rs.isOnAdas ? '🟢' : '🟠';

		function formatRelTime(isoStr) {
		    if (!isoStr) return '-';
		    const d = new Date(isoStr);
		    const diffMin = Math.floor((Date.now() - d.getTime()) / 60000);
		    const hm = d.toLocaleTimeString('ko-KR', { hour:'2-digit', minute:'2-digit', hour12:false });
		
		    if (diffMin < 60) return `${hm} (${diffMin}분 전)`;
		    if (diffMin < 1440) return `${hm} (${Math.floor(diffMin / 60)}시간 전)`;
		
		    // 24시간(1440분) 이상이면 날짜로 표기
		    const p = x => String(x).padStart(2, '0');
		    return `${p(d.getMonth() + 1)}/${p(d.getDate())} ${hm}`;
		}
		
		// 마지막 조작
		const lastOp = rs.lastOperatedUserName || '-';
		const lastOpAt = formatRelTime(rs.lastOperatedAt);
		
		// 마지막 통신 신호
		const lastConnAt = formatRelTime(rs.lastConnectedAt);

        // SW 버전 & 하드웨어
        const swVer  = raw.version?.softwareVersion?.swVersion ?? '-';
        const swShort = swVer.split('-')[0];
        const mdVer  = raw.version?.mechanicalDesignVersion?.mdVer ?? '-';
        const relayMajor = raw.version?.relayVersion?.relayFwMajor ?? 1;
        const relayMinor = raw.version?.relayVersion?.relayFwMinor ?? 0;

        const wblChartSvg = wblRenderChartSVG(r.id, 'today');
        const wblLines = wblSummarizeToday(r.id, 'today');
        const wblHtml = wblLines
            ? wblLines.map(line => `<div class="bb-icp-wbl-line">${line}</div>`).join('')
            : `<div class="bb-icp-wbl-line" style="color:var(--mu);">오늘 기록된 데이터 없음</div>`;

        bodyEl.innerHTML = `
            <div class="bb-icp-flex">
                <div class="bb-icp-left">
                    <div class="bb-icp-section">
                        <div class="bb-icp-section-title">조작/연결 기록</div>
                        <div class="bb-icp-row">
                            <span class="bb-icp-label">마지막 조작자</span>
                            <span class="bb-icp-value">${lastOp}</span>
                        </div>
                        <div class="bb-icp-row">
                            <span class="bb-icp-label">마지막 개입</span>
                            <span class="bb-icp-value">${lastOpAt}</span>
                        </div>
                        <div class="bb-icp-row">
                            <span class="bb-icp-label">마지막 통신</span>
                            <span class="bb-icp-value">${lastConnAt}</span>
                        </div>
                    </div>
                    <div class="bb-icp-section">
                        <div class="bb-icp-section-title">기체 상태 지표</div>
                        <div class="bb-icp-row">
                            <span class="bb-icp-label">CPU</span>
                            <span class="bb-icp-value">
                                <span class="bb-icp-bar">${cpuBar}</span>${cpu}% ${cpuDot}
                            </span>
                        </div>
                        <div class="bb-icp-row">
                            <span class="bb-icp-label">GPS 정확도</span>
                            <span class="bb-icp-value">${gpsTxt}</span>
                        </div>
                        <div class="bb-icp-row">
                            <span class="bb-icp-label">섀시 온도</span>
                            <span class="bb-icp-value">${tmpTxt} ${tmpDot}</span>
                        </div>
                        <div class="bb-icp-row">
                            <span class="bb-icp-label">ADAS</span>
                            <span class="bb-icp-value">${rs.isOnAdas ? 'ON' : 'OFF'} ${adasDot}</span>
                        </div>
                    </div>
                    <div class="bb-icp-section">
                        <div class="bb-icp-section-title">하드웨어</div>
                        <div class="bb-icp-row">
                            <span class="bb-icp-label">SW 버전</span>
                            <span class="bb-icp-value">${swShort}</span>
                        </div>
                        <div class="bb-icp-row">
                            <span class="bb-icp-label">기체 세대</span>
                            <span class="bb-icp-value">${mdVer}세대</span>
                        </div>
                        <div class="bb-icp-row">
                            <span class="bb-icp-label">Relay FW</span>
                            <span class="bb-icp-value">${relayMajor}.${relayMinor}</span>
                        </div>
                    </div>
                </div>
                <div class="bb-icp-right">
                    <div class="bb-icp-section-title" style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
                        <span id="bb-icp-wbl-title-text">오늘 배터리 증감 추이${wblGetSourceData('today')?.day ? ' [' + wblFormatMonthDay(wblGetSourceData('today').day) + ']' : ''}</span>
                        <span style="display:flex;gap:6px;flex-shrink:0;">
                            <button class="bb-btn" id="bb-icp-wbl-toggle" style="font-size:calc(15px * var(--bb-ts, 1));font-weight:900;padding:3px 8px;">어제 데이터 보기</button>
                        </span>
                    </div>
                    <div id="bb-icp-wbl-chart">${wblChartSvg}</div>
                    <div class="bb-icp-wbl-log" id="bb-icp-wbl-log">${wblHtml}</div>
                </div>
            </div>
        `;

        panel.classList.add('open');
        panel.style.zIndex = ++topmostZ;
        registerInfoPanelClose();

        let wblCurrentSource = 'today';
        function wireWblScroll() {   // 그래프를 다시 그릴 때마다(오늘↔어제 전환 포함) #bb-wbl-scroll 이 새 DOM으로 교체되므로, 그때마다 휠 스크롤을 다시 붙여줘야 함
            const sc = document.getElementById('bb-wbl-scroll');
            if (!sc) return;
            sc.scrollLeft = sc.scrollWidth;
            sc.addEventListener('wheel', e => {   // 마우스 휠(세로 스크롤)로도 그래프를 좌우로 넘길 수 있게. 트랙패드처럼 이미 가로로 휠하는 경우는 브라우저 기본 동작 그대로 둠
                if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
                e.preventDefault();
                sc.scrollLeft += e.deltaY;
            }, { passive: false });
        }
        document.getElementById('bb-icp-wbl-toggle').addEventListener('click', async () => {
            wblCurrentSource = wblCurrentSource === 'today' ? 'yesterday' : 'today';
            document.getElementById('bb-icp-wbl-toggle').textContent = wblCurrentSource === 'today' ? '어제 데이터 보기' : '오늘 데이터 보기';
            if (wblCurrentSource === 'yesterday') {
                await wblLoadYesterdayOnce();   // 새로고침 없이도 방금 이관된 최신 데이터를 확인
            }
            const wblDay = wblGetSourceData(wblCurrentSource)?.day;
            const wblDateSuffix = wblDay ? ` [${wblFormatMonthDay(wblDay)}]` : '';
            document.getElementById('bb-icp-wbl-title-text').textContent = (wblCurrentSource === 'today' ? '오늘 배터리 증감 추이' : '어제 배터리 증감 추이') + wblDateSuffix;
            document.getElementById('bb-icp-wbl-chart').innerHTML = wblRenderChartSVG(r.id, wblCurrentSource);
            const lines = wblSummarizeToday(r.id, wblCurrentSource);
            document.getElementById('bb-icp-wbl-log').innerHTML = lines
                ? lines.map(line => `<div class="bb-icp-wbl-line">${line}</div>`).join('')
                : `<div class="bb-icp-wbl-line" style="color:var(--mu);">${wblCurrentSource === 'yesterday' ? '어제' : '오늘'} 기록된 데이터 없음</div>`;
            requestAnimationFrame(wireWblScroll);
        });
        requestAnimationFrame(wireWblScroll);
        }

        function closeInfoCardPanel() {
            document.getElementById('bb-info-card-panel').classList.remove('open');
        }
        // 창 바깥을 누르면 닫히는 처리는 아래(document mousedown)에서 한 번만 등록
        function registerInfoPanelClose() {}

    // ============================================================
    // SECTION 10. 제거 모드
    // ============================================================
    function toggleRm() {
        if (!rmMode) { rmMode = true; rmSet.clear(); }
        else {
            if (rmSet.size > 0) { ids = ids.filter(id => !rmSet.has(id)); favIds = favIds.filter(id => !rmSet.has(id)); save(); }
            rmMode = false; rmSet.clear();
        }
        updateRmUI(); render();
    }

    function updateRmUI() {
        const btn = document.getElementById('bb-rmbtn');
        const ico = btn.querySelector('.bb-tool-ico'), lbl = btn.querySelector('.bb-tool-lbl');
        bbEl.classList.toggle('bb-rm-mode', rmMode);   // 카드 영역만 강조 + 나머지는 어둡게 (CSS)
        if (rmMode) { btn.classList.add('rm'); lbl.textContent = '완료'; ico.innerHTML = ICON_CHECK; }
        else        { btn.classList.remove('rm'); lbl.textContent = '카드 제거'; ico.innerHTML = ICON_TRASH; }
    }

    function toggleSel(id) {
        if (rmSet.has(id)) rmSet.delete(id); else rmSet.add(id);
        render();
    }

    // ============================================================
    // SECTION 11. 드래그 앤 드롭
    // ============================================================
    let dsrc = null;
    function dstart(e) { dsrc = this.dataset.id; this.classList.add('dragging'); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', dsrc); }
    function dover(e)  {
        e.stopPropagation();   // 영역(즐겨찾기/일반) 하이라이트와 겹치지 않게
        if (!dsrc || this.dataset.id === dsrc) return;
        e.preventDefault();
        document.querySelectorAll('.bb-row.dragover').forEach(c => { if (c !== this) c.classList.remove('dragover'); });
        this.classList.add('dragover');
    }
    function dleave(e) { if (this.contains(e.relatedTarget)) return; this.classList.remove('dragover'); }
    function ddrop(e)  {
        e.preventDefault(); e.stopPropagation();
        const tid = this.dataset.id;
        if (!dsrc || tid === dsrc) return;
        this.classList.remove('dragover');
        moveRobot(dsrc, this.dataset.fav === '1', tid);   // 놓은 카드가 속한 영역(즐겨찾기/일반)으로, 그 카드 자리에 삽입
    }
    function dend() {
        dsrc = null;
        document.querySelectorAll('.bb-row').forEach(c => c.classList.remove('dragging', 'dragover'));
        document.querySelectorAll('.bb-drop-over').forEach(c => c.classList.remove('bb-drop-over'));
    }

    // id 를 toFav 영역으로 이동. beforeId 가 있으면 그 카드 자리에, 없으면 영역 맨 끝에 넣음
    let _favWarnTimer = null;
    function flashFavFull() {   // 즐겨찾기 제목 줄을 잠깐 경고 문구로 바꿈 (2.5초)
        const el = document.getElementById('bb-hd-fav');
        if (!el) return;
        const t = el.querySelector('.t');
        t.textContent = `최대 ${FAV_MAX}대까지 등록 가능`;
        el.classList.add('warn');
        const rail = document.getElementById('bb-fold-rail');
        if (rail) rail.classList.add('warn');
        clearTimeout(_favWarnTimer);
        _favWarnTimer = setTimeout(() => { t.textContent = '즐겨찾기'; el.classList.remove('warn'); if (rail) rail.classList.remove('warn'); }, 2500);
    }
    function moveRobot(id, toFav, beforeId) {
        const srcArr = favIds.includes(id) ? favIds : ids;
        const dstArr = toFav ? favIds : ids;
        const si = srcArr.indexOf(id);
        if (si === -1) return;
        if (toFav && !favIds.includes(id) && favIds.length >= FAV_MAX) { flashFavFull(); return; }   // 가득 찼으면 등록 안 함
        const di = beforeId ? dstArr.indexOf(beforeId) : -1;
        if (beforeId && di === -1) return;
        srcArr.splice(si, 1);
        dstArr.splice(beforeId ? di : dstArr.length, 0, id);
        save(); render();
    }
    // 빈 공간에 놓기: 즐겨찾기 영역이면 즐겨찾기 맨 끝, 일반 영역이면 일반 맨 끝 (즐겨찾기 해제)
    function bindDropZone(el, toFav) {
        if (!el) return;
        el.addEventListener('dragover',  e => { if (!dsrc) return; e.preventDefault(); el.classList.add('bb-drop-over'); });
        el.addEventListener('dragleave', e => { if (el.contains(e.relatedTarget)) return; el.classList.remove('bb-drop-over'); });
        el.addEventListener('drop',      e => { e.preventDefault(); el.classList.remove('bb-drop-over'); if (dsrc) moveRobot(dsrc, toFav, null); });
    }
    bindDropZone(document.getElementById('bb-fav'),  true);
    bindDropZone(document.getElementById('bb-col-deliv'), false);
    bindDropZone(document.getElementById('bb-list'), false);
    bindDropZone(document.getElementById('bb-fold-rail'), true);   // 접힌 상태에서 카드를 레일에 놓아도 즐겨찾기로 등록

    // 즐겨찾기 열 접기/펼치기 (선택은 이 PC 에 저장 — 목록 백업과는 별개)
    const FAV_FOLD_KEY = 'bb_fav_collapsed';
    function setFavFold(collapsed) {
        const col = document.getElementById('bb-fcol');
        if (!col) return;
        col.classList.toggle('collapsed', collapsed);
        try { localStorage.setItem(FAV_FOLD_KEY, collapsed ? '1' : '0'); } catch {}
    }
    try { document.getElementById('bb-fcol').classList.toggle('collapsed', localStorage.getItem(FAV_FOLD_KEY) === '1'); } catch {}
    document.getElementById('bb-fold-btn').addEventListener('click', () => setFavFold(true));
    document.getElementById('bb-fold-rail').addEventListener('click', () => setFavFold(false));

    // ============================================================
    // SECTION 12. 검색 & 드롭다운
    // ============================================================
    let ddFocusIdx = -1;

    function showDd() {
        const siEl = document.getElementById('bb-si');
        const ddEl = document.getElementById('bb-dd');
        const q    = siEl.value.trim();
        const exclOn = document.getElementById('bb-si-excl')?.checked;
        const SI_EXTRA_EXCL_KWS = ['제주 홍보용역'];   // 요기요/성남형 외에 검색에서 추가로 빼는 이름 키워드 (하단 퀵바 MONITOR_GROUPS와는 무관)
        const exclKws = exclOn ? [...MONITOR_GROUPS.flatMap(g => g.keywords), ...SI_EXTRA_EXCL_KWS] : null;   // 요기요/성남형/제주 제외 검색: 켜져 있으면 이 키워드가 이름에 들어간 기체는 검색 결과에서 뺌
        const res  = DB.filter(r => (q===''||r.name.includes(q)) && !ids.includes(r.id) && !favIds.includes(r.id) && (!exclKws || !exclKws.some(k => r.name.includes(k))))
                       .sort((a,b) => a.name.localeCompare(b.name,'ko',{numeric:true}));

        if (ids.length + favIds.length >= MAX) {
            ddEl.innerHTML = `<div class="bb-di" style="color:var(--mu);cursor:default;">이미 최대 ${MAX}대 등록됨</div>`;
        } else if (res.length === 0) {
            ddEl.innerHTML = `<div class="bb-di" style="color:var(--mu);cursor:default;">${DB.length===0?'기체 데이터 로딩 중...':'검색 결과 없음'}</div>`;
        } else {
            ddEl.innerHTML = res.map(r =>
                `<div class="bb-di" data-rid="${r.id}">
                    <span class="bb-di-name">${r.name}</span>
                    <span class="bb-di-icon">${STI[r.status]}</span>
                </div>`
            ).join('');
            ddEl.querySelectorAll('.bb-di[data-rid]').forEach(el => {
                el.addEventListener('mousedown', e => {
                    e.preventDefault(); e.stopPropagation();
                    addRobot(el.dataset.rid);
                });
            });
        }
        ddEl.classList.add('open');
    }

    function hideDd() { const d = document.getElementById('bb-dd'); if (d) d.classList.remove('open'); }
    function addRobot(id) {
        if (ids.length + favIds.length >= MAX) return;
        if (!ids.includes(id) && !favIds.includes(id)) { ids.push(id); save(); render(); }
        showDd(); document.getElementById('bb-si').focus();
    }

    // ============================================================
    // SECTION 14. 이벤트 바인딩
    // ============================================================
    document.getElementById('bb-closebtn').addEventListener('click', closeBoard);
    document.getElementById('bb-rmbtn').addEventListener('click', toggleRm);

    document.getElementById('bb-icp-close').addEventListener('click', () => {
        closeInfoCardPanel();
    });
    // 창 바깥을 누르면 닫힘. 카드/목록의 기체를 눌러 다른 기체를 여는 경우엔 닫혔다가 바로 새로 열림
    document.addEventListener('mousedown', e => {
        const panel = document.getElementById('bb-info-card-panel');
        if (!panel.classList.contains('open')) return;
        if (e.target.closest && e.target.closest('#bb-info-card-panel')) return;
        panel.classList.remove('open');
    }, true);

    // ── 기체 정보 창 이동: 헤더를 잡고 끌기 (창이 계속 떠 있으므로 원하는 곳으로 옮겨 둘 수 있게)
    (function() {
        const panel = document.getElementById('bb-info-card-panel');
        const hd = panel.querySelector('.bb-icp-hd');
        let drag = null;
        hd.addEventListener('mousedown', e => {
            if (e.target.closest('#bb-icp-close, button, input')) return;
            const r = panel.getBoundingClientRect();
            panel.style.left = r.left + 'px';
            panel.style.top = r.top + 'px';
            panel.style.transform = 'none';   // 중앙 정렬(translate) 해제 후 px 좌표로 이동
            drag = { dx: e.clientX - r.left, dy: e.clientY - r.top };
            e.preventDefault();
        });
        document.addEventListener('mousemove', e => {
            if (!drag) return;
            const x = Math.max(0, Math.min(window.innerWidth - panel.offsetWidth, e.clientX - drag.dx));
            const y = Math.max(0, Math.min(window.innerHeight - 60, e.clientY - drag.dy));   // 헤더는 항상 화면 안에
            panel.style.left = x + 'px';
            panel.style.top = y + 'px';
        });
        document.addEventListener('mouseup', () => { drag = null; });
    })();

    // ── "by CYH" 5회 연속 클릭(2초 이내) → 이 PC를 제작자(CYH) PC로 표시 ──
    (function() {
        const tag = document.getElementById('bb-cyh-tag');
        let clickTimes = [];
        function applyCyhStyle() {
            const isCyh = localStorage.getItem('bb_is_cyh') === '1';
            tag.style.color = isCyh ? '#eab308' : 'var(--mu)';
        }
        applyCyhStyle();
        tag.addEventListener('click', () => {
            const now = Date.now();
            clickTimes.push(now);
            clickTimes = clickTimes.filter(t => now - t <= 2000);
            if (clickTimes.length >= 5) {
                clickTimes = [];
                const cur = localStorage.getItem('bb_is_cyh') === '1';
                localStorage.setItem('bb_is_cyh', cur ? '0' : '1');
                applyCyhStyle();
            }
        });
    })();

    // 정렬 방식 토글: 이름 순 정렬 ↔ 상태별 정렬 (선택은 저장됨). 영역(즐겨찾기/순찰/배달/그 외)은 그대로이고 각 영역 안의 순서만 바뀜
    function applySortBtn() {
        const el = document.getElementById('bb-sortname-btn');
        if (!el) return;
        const st = _sortMode === 'status';
        el.classList.toggle('status', st);
        el.setAttribute('aria-checked', st ? 'true' : 'false');
        el.title = (st ? '지금: 상태별 정렬 (충전 중 → 도킹 중 → 대기 중 → OFF, 같은 상태끼리는 이름 순 · 순찰/배달 열은 즐겨찾기 먼저)'
                       : '지금: 이름순 정렬 (모든 열을 이름 순으로)') + ' — 클릭: 정렬 방식 전환';
    }
    function setSortMode(mode) {
        if (mode === _sortMode) return;
        _sortMode = mode;
        try { localStorage.setItem(SORT_MODE_KEY, _sortMode); } catch {}
        applySortBtn();
        render();
    }
    (function() {
        const el = document.getElementById('bb-sortname-btn');
        el.addEventListener('click', e => {
            const seg = e.target.closest('.seg');
            setSortMode(seg ? seg.dataset.mode : (_sortMode === 'status' ? 'name' : 'status'));   // 글자를 직접 누르면 그 방식으로, 그 밖(여백)을 누르면 반대쪽으로
        });
        el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSortMode(_sortMode === 'status' ? 'name' : 'status'); } });
    })();
    applySortBtn();

    const siEl = document.getElementById('bb-si');
    siEl.addEventListener('click', showDd);
    siEl.addEventListener('input', () => { ddFocusIdx = -1; showDd(); });
    siEl.addEventListener('keydown', e => {
        const ddEl = document.getElementById('bb-dd');
        const items = ddEl.querySelectorAll('.bb-di[data-rid]');
        if (!items.length) return;
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            ddFocusIdx = Math.min(ddFocusIdx + 1, items.length - 1);
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            ddFocusIdx = Math.max(ddFocusIdx - 1, 0);
        } else if (e.key === 'Enter' && ddFocusIdx >= 0) {
            e.preventDefault();
            addRobot(items[ddFocusIdx].dataset.rid);
            ddFocusIdx = -1;
            return;
        }
        items.forEach((el, i) => el.classList.toggle('bb-di-focus', i === ddFocusIdx));
    });

    document.addEventListener('mousedown', e => {
        if (!e.target.closest('#bb-search-wrap') && !e.target.closest('#bb-dd')) hideDd();
    });

    // 요기요/성남형 제외 검색 체크박스: 선택 상태를 저장해 두고, 열려 있으면 목록을 바로 다시 그림
    const siExclKey = 'bb_si_excl_delivery';
    const siExclEl = document.getElementById('bb-si-excl');
    siExclEl.checked = localStorage.getItem(siExclKey) === '1';
    siExclEl.addEventListener('change', () => {
        localStorage.setItem(siExclKey, siExclEl.checked ? '1' : '0');
        if (document.getElementById('bb-dd').classList.contains('open')) showDd();
    });

	// 동숲 주민 공통 데이터 (우측: 말풍선 있음 / 좌측: 말풍선 없음 — 같은 캐릭터 목록을 씀)
	const WALKER_BASE = 'https://raw.githubusercontent.com/ubase00070/monitoring_data_vault/main/animal_crossing/';
	const walkerFiles = [
			{ name: 'Walker',   variants: ['Walker.webp', 'Walker_2.webp', 'Walker_3.webp', 'Walker_4.webp', 'Walker_5.webp'] },
			{ name: 'Scoot',    variants: ['Scoot.webp', 'Scoot_2.webp', 'Scoot_3.webp', 'Scoot_4.webp', 'Scoot_5.webp'] },
			{ name: 'Octavian', variants: ['Octavian.webp', 'Octavian_2.webp', 'Octavian_3.webp'] },
			{ name: 'Bluebear', variants: ['Bluebear.webp', 'Bluebear_2.webp', 'Bluebear_3.webp'] },
			{ name: 'Bones',    variants: ['Bones.webp', 'Bones_2.webp', 'Bones_3.webp', 'Bones_4.webp', 'Bones_5.webp'] },
			{ name: 'Coco',     variants: ['Coco.webp', 'Coco_2.webp', 'Coco_3.webp', 'Coco_4.webp'] },
            { name: 'Cookie',   variants: ['Cookie.webp', 'Cookie_2.webp', 'Cookie_3.webp'] },
            { name: 'Curt',     variants: ['Curt.webp', 'Curt_2.webp', 'Curt_3.webp', 'Curt_4.webp'] },
			{ name: 'Egbert',   variants: ['Egbert.webp', 'Egbert_2.webp', 'Egbert_3.webp', 'Egbert_4.webp'] },
            { name: 'Filbert',  variants: ['Filbert.webp', 'Filbert_2.webp', 'Filbert_3.webp'] },
			{ name: 'Joey',     variants: ['Joey.webp'] },
			{ name: 'Marina',   variants: ['Marina.webp', 'Marina_2.webp', 'Marina_3.webp', 'Marina_4.webp'] },
            { name: 'Rudy',     variants: ['Rudy.webp', 'Rudy_2.webp', 'Rudy_3.webp', 'Rudy_4.webp'] },
            { name: 'Sable',    variants: ['Sable.webp', 'Sable_2.webp', 'Sable_3.webp'] },
			{ name: 'Sherb',    variants: ['Sherb.webp', 'Sherb_2.webp'] },
		];
		
	const ROTATE_MS = 2 * 60 * 60 * 1000;   // 2시간마다 배리에이션 교체 (원하는 시간으로 조정)

	// 동숲 주민 (헤더 우측) — 캐릭터 선택(bb_walker_idx)·표시 on/off(bb_walker_on)는 예전 그대로, 캠핑장 배경만 제외
	(function() {
		const WALKER_IDX_KEY = 'bb_walker_idx';   // 캐릭터 선택 (기존 키 그대로 유지 — 순서 안 바꿨으니 호환됨)
		let charIdx = parseInt(localStorage.getItem(WALKER_IDX_KEY), 10);
		if (isNaN(charIdx) || charIdx < 0 || charIdx >= walkerFiles.length) charIdx = 0;
		const WALKER_IDX2_KEY = 'bb_walker_idx2';   // [UI 개편] 두 번째 주민 캐릭터 선택 (저장)
		let charIdx2 = parseInt(localStorage.getItem(WALKER_IDX2_KEY), 10);
		if (isNaN(charIdx2) || charIdx2 < 0 || charIdx2 >= walkerFiles.length) charIdx2 = (charIdx + 1) % walkerFiles.length;

		const walkerEl = document.getElementById('bb-walker');
		const toggleEl = document.getElementById('bb-walker-toggle');

		function currentVariantFile() {
			const variants = walkerFiles[charIdx].variants;
			// 시간 기준으로 결정 — 저장할 필요 없이 항상 같은 계산이 나옴 (새로고침해도 일관됨)
			const vIdx = Math.floor(Date.now() / ROTATE_MS) % variants.length;
			return variants[vIdx];
		}

		function renderWalker() {
			walkerEl.style.backgroundImage = `url('${WALKER_BASE}${currentVariantFile()}')`;
			// [UI 개편] 오른쪽 두 번째 주민: 다음 캐릭터 (같은 시간 기준 배리에이션)
			const r2 = document.getElementById('bb-walker-r2');
			if (r2) { const c2 = walkerFiles[charIdx2].variants; r2.style.backgroundImage = `url('${WALKER_BASE}${c2[Math.floor(Date.now() / ROTATE_MS) % c2.length]}')`; }
		}
		renderWalker();

		function goToChar(delta) {
			const leftIdx = parseInt(localStorage.getItem('bb_walker_left_idx'), 10);   // (좌측이 이제 아토로 바뀌어 항상 비어있음 → 사실상 건너뜀 없이 그냥 다음 캐릭터로 이동)
			let next = charIdx;
			do { next = (next + delta + walkerFiles.length) % walkerFiles.length; } while (next === leftIdx);
			charIdx = next;
			localStorage.setItem(WALKER_IDX_KEY, String(charIdx));
			renderWalker();
		}

		const BUBBLE_KEY = 'bb_walker_bubble';   // 말풍선 켜짐 여부 저장
		walkerEl.addEventListener('click', () => {
			toggleBubble();
			localStorage.setItem(BUBBLE_KEY, bubbleVisible ? '1' : '0');
		});

		document.getElementById('bb-walker-prev').addEventListener('click', (e) => {
			e.stopPropagation();
			goToChar(-1);
		});
		document.getElementById('bb-walker-next').addEventListener('click', (e) => {
			e.stopPropagation();
			goToChar(1);
		});
		
		// ============================================================
		// 말풍선 — 알림 순차 재생 + 잡담
		// ============================================================
		const bubbleEl = document.getElementById('bb-walker-bubble');
		const bubbleTextEl = document.getElementById('bb-walker-bubble-text');
		let bubbleVisible = true;
		let bubbleTypeTimer = null;
		let bubbleNextTimer = null;

		// 캐릭터별 고유 말투(맨 끝에 붙는 접미사). 없는 캐릭터는 잡담 텍스트만 표기.
		const SPEECH_SUFFIX = {
			Bluebear: '두근',
			Bones:    '옙',
            Coco:     '삐용',
            Cookie:   '초롱초롱',
			Curt:     '음',
            Egbert:   '짜잔',
			Filbert:  '예용',
			Joey:     '그래유',
            Marina:   '캬캬',
			Octavian: '쭉쭉',
            Rudy:     '그러거나',
			Scoot:    '꾸왁',
			Walker:   '컹컹',
		};
		function applySpeech(name, msg) {
			const suffix = SPEECH_SUFFIX[name];
			return {
				plain: suffix ? `${msg} ${suffix}` : msg,
				suffix: suffix || '',
			};
		}

		// 잡담
		const IDLE_LINES = [
			'예를 들어서 그러면은 만약에...',
			'팀장님아! 혜림님!',
			'콜 많아요! 대기부터 할게요!',
			'AS 잡아! AS!',
			'리센츠 기체가 수영을 했으면 좋겠어.',
			'코웨이 선생님의 ASMR이 필요해...',
			'오늘 날씨엔 순찰하기 딱이야.',
			'본사에 몰래 다녀올까 고민 중이야.',
            '영양맛점 8500원... 너무 혜자야',
            '영화는 정보를 모르고 보는 것도 재밌어',
            '시간으로 쌓은 관계는 계속 생각나는 법이야.',
            '오해가 있으면 풀면 되지',
            '우리 나이엔 건강부터 챙겨야지.',
			'동Zlㄴ 늼!',
            '인생이 치킨인 것인가, 치킨이 인생인 것인가',
            '외계인이 어딨냐고? 저기 있잖아. 달.',
            '올해가 가장 시원한 거래. 세상에',
            '안녕.',
            '파손이 있나요?',
            '서비스 중단하시죠',
			'이번 주 무값이 심상치 않아.',
			'박물관 화석 도감 아직도 다 못 채웠어...',
			'마음의 소리는 가끔 들어야 몸이 편해.',
			'커피 한 잔이면 오전이 다 풀린다니까.',
			'낙엽 밟는 소리, 이게 인생이지.',
			'책상 정리하다가 옛날 편지를 발견했어.',
			'별똥별 소원은 세 번 빌어야 진짜래.',
			'오늘의 명언: 물은 셀프.',
			'새 가구 배치 고민하다 하루가 다 갔어.',
			'달팽이도 자기 속도로는 1등이야.',
			'K.K.의 노래는 언제 들어도 좋아.',
			'잠깐 쉬었다 가는 것도 순찰이지.',
			'매미 소리 들으니까 여름이구나 싶다.',
			'구름 모양이 딱 도넛 같아.',
			'발밑 조심, 두더지 구멍이야.',
			'가끔은 멍 때리는 것도 회복이더라.',
			'섬 주민 평균 행복 지수, 오늘은 맑음.',
			'화분에 물 주는 걸 깜빡했어, 큰일이야.',
			'물고기 그림자만 봐도 심장이 뛰어.',
			'오늘의 다짐: 내일은 미루지 말자, 아마도.',
			'옷장 앞에서 30분째 고민 중이야.',
			'잔디 밟을 땐 사뿐사뿐.',
			'야간 순찰엔 별이 최고의 동료지.',
			'물때 맞춰야 조개 캐기 성공이야.',
			'누가 내 등껍질 좀 대신 메줘...',
			'오늘도 무사히, 그거면 충분해.',
			'가끔은 아무 이유 없이 그냥 좋은 날도 있어.',
			'오늘은 벌레 채집망 들고 나가볼까 해.',
			'잡초 뽑다가 손이 초록색이 됐어.',
			'사다리 없인 섬 반대편도 못 가... 슬프다.',
			'철광석 캐다가 손목이 남아나질 않아.',
			'너굴 상점 오늘 세일한다더라.',
			'유리병 편지, 오늘은 누가 보냈으려나.',
			'불꽃놀이 보러 가는 길이 제일 설레.',
			'이번 계절 과일은 아직 안 익었어.',
			'눈사람 만들다가 머리만 세 번 굴렸어.',
			'다리 놓는 공사, 언제 끝나려나.',
			'지형 정리하다가 하루가 다 갔어.',
			'너굴마일 모으는 재미, 은근 중독적이야.',
			'울타리 색깔 고르다가 밤샜어.',
			'카페 커피 한 잔이면 하루가 리셋돼.',
			'미술관 그림, 가짜인지 진짜인지 아직도 헷갈려.',
			'잡초는 뽑아도 뽑아도 끝이 없어.',
			'비 오는 날엔 집콕이 최고지.',
			'편지 쓰다가 할 말이 너무 많아졌어.',
			'벌한테 쐬였어... 안 웃겨.',
			'도구는 꼭 닳기 직전에 부러지더라.',
			'장대높이뛰기, 오늘도 실패했어.',
			'가리비 캐려고 잠수했다가 숨 넘어갈 뻔.',
			'돌 캐다가 벌한테 습격당했어.',
			'오늘의 목표: 무리하지 않기. 아마도.',
			'낚싯대 부러졌어... 오늘 운세 왜 이래.',
			'텐트 치다가 말뚝을 잃어버렸어.',
			'별자리 도감 채우는 재미, 은근 쏠쏠해.',
			'모래성 쌓다가 파도에 다 무너졌어.',
			'선물 상자 흔들어보는 거, 그거 반칙이야.',
			'오늘은 유독 매미가 시끄럽네.',
			'단풍잎 하나 주워서 책갈피로 썼어.',
			'튤립 심어놓고 매일 물 주는 중이야.',
			'뗏목 타고 무인도 다녀오는 길이야.',
			'우체통에 편지가 쌓였어, 답장부터 하자.',
			'모기한테 물렸어... 여름은 늘 그렇지.',
			'양초 만들다가 손에 다 묻었어.',
			'그물 던졌는데 장화만 걸렸어.',
			'단골 카페 자리, 오늘도 그 자리.',
			'별똥별 놓쳤어... 다음엔 꼭 본다.',
			'낙엽 쓸다가 또 놀아버렸어.',
			'오늘의 격언: 서두르면 물고기 놓친다.',
			'마음 편한 하루, 그게 최고의 하루야.',
		];

		function typeBubbleText({ plain, suffix }) {
			clearInterval(bubbleTypeTimer);
			bubbleTextEl.textContent = '';
			let i = 0;
			bubbleTypeTimer = setInterval(() => {
				bubbleTextEl.textContent += plain[i];
				i++;
				if (i >= plain.length) {
					clearInterval(bubbleTypeTimer);
					if (suffix) {
						const base = plain.slice(0, plain.length - suffix.length);
						bubbleTextEl.innerHTML = `${base}<b>${suffix}</b>`;   // 타이핑 끝난 순간 접미사만 볼드로 교체
					}
					bubbleNextTimer = setTimeout(playNextBubbleStep, 5000);
				}
			}, 40);
		}

		function playNextBubbleStep() {
			if (!bubbleVisible) return;
			const charName = walkerFiles[charIdx].name;
			const line = IDLE_LINES[Math.floor(Math.random() * IDLE_LINES.length)];
			typeBubbleText(applySpeech(charName, line));
		}

		function toggleBubble() {
			bubbleVisible = !bubbleVisible;
			bubbleEl.classList.toggle('open', bubbleVisible);
			if (bubbleVisible) {
				playNextBubbleStep();
			} else {
				clearInterval(bubbleTypeTimer);
				clearTimeout(bubbleNextTimer);
			}
		}
		
		// ── 말풍선은 기본 꺼짐 (켜두면 리스트 위쪽을 가려서). 캐릭터를 클릭하면 켜지고, 선택은 저장됨 ──
		bubbleVisible = localStorage.getItem(BUBBLE_KEY) === '1';
		bubbleEl.classList.toggle('open', bubbleVisible);
		if (bubbleVisible) { playNextBubbleStep(); }

		// 교체 시점을 놓치지 않도록 주기적으로 재확인 (API 호출 없음, 순수 화면 갱신)
		setInterval(renderWalker, 60 * 1000);   // 1분마다 체크

		// ── 표시 on/off 토글 (기본 ON, localStorage 저장) ──
		const WALKER_TOGGLE_KEY = 'bb_walker_on';
		let walkerOn = localStorage.getItem(WALKER_TOGGLE_KEY);
		walkerOn = walkerOn === null ? true : walkerOn === '1';

		[['bb-walker-r2-prev', -1], ['bb-walker-r2-next', 1]].forEach(([id, d]) => {   // [UI 개편] 두 번째 주민 캐릭터 고르기
			const b = document.getElementById(id);
			if (b) b.addEventListener('click', e => {
				e.stopPropagation();
				charIdx2 = (charIdx2 + d + walkerFiles.length) % walkerFiles.length;
				localStorage.setItem(WALKER_IDX2_KEY, String(charIdx2));
				renderWalker();
			});
		});

		function applyWalkerToggle() {
			walkerEl.style.display = walkerOn ? '' : 'none';
			const r2w = document.getElementById('bb-walker-wrap-r2'); if (r2w) r2w.style.display = walkerOn ? '' : 'none';   // [UI 개편] 두 번째 주민도 함께
			toggleEl.classList.toggle('off', !walkerOn);
			toggleEl.textContent = walkerOn ? '동숲' : '🚫';
			toggleEl.title = walkerOn ? '동숲 주민 끄기' : '동숲 주민 켜기';
			if (!walkerOn && bubbleVisible) toggleBubble();   // 캐릭터 끌 때 말풍선/타이머도 같이 정리
		}
		
		applyWalkerToggle();

		toggleEl.addEventListener('click', () => {
			walkerOn = !walkerOn;
			localStorage.setItem(WALKER_TOGGLE_KEY, walkerOn ? '1' : '0');
			applyWalkerToggle();
		});
    })();


    // ── 아토(토끼) — 제목 박스 왼쪽 ────────────────────────────────
    //  옛 '동숲 주민 2'를 대체: 캐릭터 선택 없이 ato/ato01~30.webp 중 하나를 2분마다 무작위로 보여줌. 표시 on/off·저장은 예전과 동일.
    (function() {
        const wrapEl = document.getElementById('bb-walker-wrap-l');
        if (!wrapEl) return;
        const el = document.getElementById('bb-walker-l');
        const toggleEl = document.getElementById('bb-walker-l-toggle');
        const BUNNY_BASE = 'https://raw.githubusercontent.com/ubase00070/monitoring_data_vault/main/ato/';   // 저장소 바로 아래 ato 폴더 (animal_crossing 하위 아님 — 실제 업로드 위치에 맞춤)
        const BUNNY_COUNT = 30;
        const BUNNY_INTERVAL_MS = 2 * 60 * 1000;   // 2분마다 교체
        const bunnyFile = n => 'ato' + String(n).padStart(2, '0') + '.webp';

        for (let n = 1; n <= BUNNY_COUNT; n++) { new Image().src = BUNNY_BASE + bunnyFile(n); }   // 미리 받아둬서 교체될 때 깜빡임 없이 바로 표시

        let lastN = 0;
        const el2 = document.getElementById('bb-walker-l2'), wrapEl2 = document.getElementById('bb-walker-wrap-l2');
        function render() {
            let n; do { n = 1 + Math.floor(Math.random() * BUNNY_COUNT); } while (BUNNY_COUNT > 1 && n === lastN);   // 같은 그림이 바로 연달아 나오지 않도록
            lastN = n;
            el.src = BUNNY_BASE + bunnyFile(n);
            // [UI 개편] 아토 2호: 아토와 다른 그림
            if (el2) { let m; do { m = 1 + Math.floor(Math.random() * BUNNY_COUNT); } while (BUNNY_COUNT > 1 && m === n); el2.src = BUNNY_BASE + bunnyFile(m); }
        }
        render();
        setInterval(render, BUNNY_INTERVAL_MS);

        // 애니메이션 웹피(webp)는 파일에 저장된 반복 횟수가 무한이 아니면 <img> 라도 몇 번 돌다가 멈춤(브라우저의 오래된 버그이자 흔한 인코딩 문제).
        //   src 를 지웠다가 그대로 다시 넣으면(네트워크 요청 없이 캐시에서 즉시) 애니메이션이 처음부터 다시 재생되므로,
        //   멈출 새도 없이 주기적으로 재시작시켜서 사실상 끊김 없이 반복되는 것처럼 보이게 함
        const BUNNY_RESTART_MS = 6000;
        setInterval(() => {
            if (!on || !el.src || document.hidden) return;   // 탭이 백그라운드면 리페인트할 필요 없음
            const src = el.src;
            el.src = '';
            el.src = src;
            if (el2 && el2.src) { const s2 = el2.src; el2.src = ''; el2.src = s2; }
        }, BUNNY_RESTART_MS);

        // 표시 on/off (기본 ON, 저장)
        const LEFT_ON_KEY = 'bb_walker_left_on';
        let on = localStorage.getItem(LEFT_ON_KEY);
        on = on === null ? true : on === '1';
        function applyToggle() {
            el.style.display = on ? '' : 'none';
            if (wrapEl2) wrapEl2.style.display = on ? '' : 'none';
            toggleEl.classList.toggle('off', !on);
            toggleEl.textContent = on ? '아토' : '🚫';
            toggleEl.title = on ? '아토 끄기' : '아토 켜기';
        }
        applyToggle();
        toggleEl.addEventListener('click', () => {
            on = !on;
            localStorage.setItem(LEFT_ON_KEY, on ? '1' : '0');
            applyToggle();
        });
    })();


    // ============================================================
    // SECTION 17. 고정 버튼 3종 (제목 영역, 왼쪽 동숲 주민의 왼쪽)
    //   배터리 소모 TOP5 / 저속충전 기체 TOP5 / 임무 OFF 기체 (왼쪽) + 방전 로그(최근 30일) (오른쪽 3종 버튼 중 가운데)
    //   2분마다 데이터가 갱신될 때 버튼의 숫자 배지와, 열려 있는 목록 창이 함께 새로고침됨 (창을 띄워 둔 채로도)
    //   계산량은 기체 수(≈90대)에 비례하는 반복 몇 번뿐이라 갱신 한 번에 수 ms 수준
    // ============================================================
    const FB_DISCHARGE_PCT = 2;          // 배터리가 이 값(%) 이하에 도달한 뒤 OFF 되면 "방전"
    const FB_EST_MAX_PCT = 3;            // '방전 추정': OFF 직전 마지막 기록이 이 값(%) 이하면 추정 (하락 속도 추산 없이 이 기록 하나만 봄)
    const FB_ZERO_ENTRY_PCT = 10;        // '0% 유지' 방전 확정: 0% 도달 전 FB_ZERO_ENTRY_MIN 분 안에 이 값(%) 미만으로 내려온 기록이 있어야 함 (100% 인데 잠깐 0% 로 찍히는 버그성 표기 걸러내기)
    const FB_ZERO_ENTRY_MIN = 60;
    const FB_ZERO_NEXT_MAX_MIN = 30;     // 0% 도달 기록과 '다음 10분 기록' 사이가 이보다 길면(기록 끊김) 다음 기록으로 보지 않음
    const FB_REBOOT_RECOVER_PCT = 21;    // 0% 직전·직후가 둘 다 이 값(%) 이상이면(부천 위브 1호기 사례) 방전이 아니라 재부팅 중 배터리 오표기로 보고 제외
    const FB_CHG_MIN_MIN = 20;           // 충전 속도를 재려면 연속 충전이 이만큼(분) 이상 관측돼야 함
    const FB_CHG_GAP_MIN = 40;           // 기록이 이 시간(분) 넘게 끊기면 그 사이 충전이 이어졌는지 알 수 없어 그 앞은 자름
    const FB_SLOW_TOP = 5;               // 저속충전 목록에 보여줄 기체 수
    const FB_DRAIN_TOP = 5;              // 배터리 소모 목록에 보여줄 기체 수
    const FB_DRAIN_WINDOW_H = 6;         // 배터리 소모: 최근 이 시간(h) 안의 하락 기록만 봄 (한참 전에 빨리 닳은 기록은 무시)
    const FB_DRAIN_MIN_MIN = 30;         // 소모 속도를 재려면 (충전이 아닌 상태가) 이만큼(분) 이상 관측돼야 함 — 1% 단위 표기 오차가 속도에 크게 얹히지 않도록 충전(20분)보다 조금 길게
    const FB_DRAIN_RISE_PCT = 2;         // 충전 표시가 없어도 배터리가 이 값(%)보다 크게 오른 지점이 있으면 그 앞은 다른 사이클로 보고 자름
    const FB_DRAIN_REL_R = 2.0, FB_DRAIN_REL_O = 1.4;   // 기준(전체 중앙값) 대비 이 배수 이상이면 빨강 / 주황
    const FB_DRAIN_ABS_R = 15, FB_DRAIN_ABS_O = 10;     // 기준 속도를 못 구할 때(측정된 기체가 적거나 중앙값이 ~0) 절대 속도(%/h) 기준
    const FB_CHG_PEER_PCT = 15;          // "동급" = 배터리 % 차이가 이 이내인 충전 중 기체
    const FB_CHG_PEER_MIN = 3;           // 동급이 이 수 이상이어야 그 중앙값을 기준으로 삼음 (모자라면 충전 중 전체 중앙값)
    const FB_CHG_BUF_MS = 3 * 3600 * 1000;

    const fbEsc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const fbMedian = arr => { const a = [...arr].sort((x, y) => x - y), m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; };
    function fbFmtTs(ts) {
        const d = new Date(ts), p = n => String(n).padStart(2, '0');
        return `${p(d.getMonth() + 1)}/${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
    }
    // 배터리 로그 점 → 실제 시각(ms). 로그의 하루는 07:00 시작 ~ 익일 07:00 (00~06시 표기는 다음 날로 봄)
    const _fbDayBase = {};   // 날짜별 00:00 시각(ms) — 점마다 Date 를 새로 만들지 않도록 하루 한 번만 계산
    function fbPointTs(dayKey, t) {
        let base = _fbDayBase[dayKey];
        if (base === undefined) { const [y, m, d] = dayKey.split('-').map(Number); base = _fbDayBase[dayKey] = new Date(y, m - 1, d).getTime(); }
        return base + wblDayAdjMin(t) * 60000;
    }

    // ── 충전 속도 계산용: 2분마다의 관측(시각·배터리·상태)을 최근 3시간만 메모리에 보관 (10분 단위 로그를 촘촘하게 보완) ──
    const chgBuf = new Map();
    function sampleChargeBuffer(list) {
        const now = Date.now();
        list.forEach(r => {
            let a = chgBuf.get(r.id);
            if (!a) { a = []; chgBuf.set(r.id, a); }
            a.push({ ts: now, bat: r.battery, st: r.status });
            while (a.length && a[0].ts < now - FB_CHG_BUF_MS) a.shift();
        });
    }

    // ── 방전 로그(최근 30일): 배터리 로그에서 FB_DISCHARGE_PCT% 이하 → OFF 로 이어진 기체 ──
    let _fbLogCache = null;   // { rawY, rawT, logs } — 로그 원본 문자열이 그대로면 이전 결과를 재사용 (로그는 10분마다만 바뀜, 어제 로그는 하루 종일 그대로)
    function fbLoadLogs() {   // 어제 스냅샷 + 오늘 로그를 기체별 시간순 점으로 (같은 시각이 겹치면 오늘 것이 우선)
        const rawY = localStorage.getItem('bb_battery_log_yesterday') || '', rawT = localStorage.getItem(WBL_KEY) || '';
        if (_fbLogCache && _fbLogCache.rawY === rawY && _fbLogCache.rawT === rawT) return _fbLogCache.logs;
        const byId = new Map();
        [wblLoadYesterdaySnapshot(), wblLoad()].forEach(data => {
            if (!data || !data.day || !data.entries) return;
            Object.entries(data.entries).forEach(([id, e]) => {
                let o = byId.get(id);
                if (!o) { o = { name: e.name, pts: new Map() }; byId.set(id, o); }
                (e.log || []).forEach(p => { const ts = fbPointTs(data.day, p.t); o.pts.set(ts, { ts, st: p.status, bat: p.battery }); });
            });
        });
        _fbLogCache = { rawY, rawT, logs: byId };
        return byId;
    }
    // OFF 직전 마지막 기록(pts[i])이 방전인지 판정:
    //   'sure' = 2% 이하가 기록된 뒤 OFF (방전) / 'est' = 로그(10분 간격) 사이에 2%~0%를 지나친 것으로 보임 (방전 추정) / null = 방전 아님
    // 재부팅 오표기 판정: 0% 로 찍힌 지점(pts[i]) 직전 기록이 FB_REBOOT_RECOVER_PCT% 이상이었고,
    // (OFF 로 찍힌 지점은 건너뛰고) 그다음 살아난 첫 기록도 FB_REBOOT_RECOVER_PCT% 이상이면 → 방전이 아니라 재부팅 중 0% 오표기
    // 아직 살아난 기록이 없으면(막 꺼진 직후라 판단 불가) 기존대로 방전 추정 유지
    function fbIsRebootGlitch(pts, i) {
        const p = pts[i];
        if (p.bat !== 0) return false;
        const prev = pts[i - 1];
        if (!prev || prev.bat == null || prev.bat < FB_REBOOT_RECOVER_PCT) return false;
        for (let k = i + 1; k < pts.length; k++) {
            const n = pts[k];
            if (n.st === 'off') continue;
            if (n.bat == null) continue;
            return n.bat >= FB_REBOOT_RECOVER_PCT;
        }
        return false;
    }
    function fbDischargeKind(pts, i, offTs) {
        const p = pts[i];
        if (p.st === 'off' || p.bat == null) return null;
        if (p.bat <= FB_DISCHARGE_PCT) return p.bat === 0 && !fbIsRebootGlitch(pts, i) ? 'est' : (p.bat === 0 ? null : 'sure');   // 0% 로 찍힌 직후 꺼짐은 '추정' (0% 는 버그성 표기일 수 있어서) — 1~2% 까지 정직하게 내려온 뒤 꺼짐은 확정. 단, 재부팅 오표기(아래)로 확인되면 방전으로 보지 않음
        if (p.st === 'charging' || p.bat > FB_EST_MAX_PCT) return null;   // 충전 중에 꺼졌거나, OFF 직전 마지막 기록이 FB_EST_MAX_PCT% 초과면 방전으로 보지 않음
        return 'est';   // FB_EST_MAX_PCT%(3%) 이하 기록을 본 뒤 꺼졌으므로 방전 추정 (하락 속도 추산은 하지 않음)
    }
    // 0% 유지 규칙 — 꺼지지 않고 0% 로 버티는 기체 (방전 과정에서 꼭 정직하게 꺼지지는 않음)
    //   ① 0% 도달 전 1시간 안에 10% 미만으로 내려온 기록이 있고 → 0% 도달 → 바로 다음 10분 기록에도 0% 이면 = 방전 확정
    //   ② 0% 도달 → 바로 다음 10분 기록에서 OFF 이면 = 방전 추정 (fbDischargeKind 에서 처리)
    //   다음 10분 기록까지 보는 이유: 실제로는 배터리가 넉넉한데 한 번만 0% 로 찍히는 버그성 표기를 걸러내기 위해
    const fbZeroOn = p => !!p && p.bat === 0 && p.st !== 'off' && p.st !== 'charging';   // 켜져 있으면서(충전 중 아님) 0% 인 기록
    function fbZeroRunStart(pts, i) {   // 연속된 0% 기록 중 첫 번째 위치
        let s = i;
        while (s > 0 && fbZeroOn(pts[s - 1])) s--;
        return s;
    }
    function fbZeroHolds(pts) {   // → Map(0% 첫 기록 위치 → 방전 확정 이벤트). 꺼지지 않고 0% 를 유지하는 방전만 여기서 잡음
        const out = new Map();
        for (let i = 0; i < pts.length - 1; i++) {
            const p = pts[i], q = pts[i + 1];
            if (!fbZeroOn(p) || fbZeroOn(pts[i - 1])) continue;                  // 0% 가 이어질 때는 첫 기록에서만 판정
            if ((q.ts - p.ts) / 60000 > FB_ZERO_NEXT_MAX_MIN || !fbZeroOn(q)) continue;   // 바로 다음 기록도 (켜진 채) 0% 여야 함
            let entered = false;   // 0% 도달 전 1시간 안에 10% 미만(0 초과)으로 내려온 기록
            for (let k = i - 1; k >= 0 && p.ts - pts[k].ts <= FB_ZERO_ENTRY_MIN * 60000; k--) {
                const o = pts[k];
                if (o.st !== 'off' && o.st !== 'charging' && o.bat != null && o.bat > 0 && o.bat < FB_ZERO_ENTRY_PCT) { entered = true; break; }
            }
            if (entered) out.set(i, { ts: p.ts, bat: 0, exact: false, kind: 'sure', hold: true });
        }
        return out;
    }
    /* DISCHARGE-LOG-START */
    // ── 방전 로그(최근 30일) ──
    // 원본: 배터리 로그(어제+오늘, 10분 단위)에서 'FB_DISCHARGE_PCT% 이하 → OFF' 로 이어진 지점(방전) 또는 그렇게 지나친 것으로 보이는 지점(방전 추정)
    // 저장: 이 PC(bb_discharge_local)에만 — 배터리 로그는 하루가 지나면 초기화되지만 방전 기록은 30일 동안 남음 (서버 파일 업로드/다운로드는 없음)
    // 병합: 같은 기체의 90분 이내 기록은 같은 방전으로 보고 더 확실한 쪽(확정 > 추정, 정확한 시각 > 10분 슬롯 시각)을 채택
    // 공용 헬퍼 (원래 배달 로그 섹션에 있었지만 방전 로그 쪽도 그대로 가져다 씀 — 배달 로그를 지우면서 이 두 개만 여기로 옮김)
    function dvDayIdx(day) { return Math.floor(new Date(day + 'T00:00:00Z').getTime() / 86400000); }   // 'YYYY-MM-DD' → 1970-01-01 이후 며칠째 (날짜 비교·정리용)
    const DC_RETENTION_DAYS = 30;
    const DC_LOCAL_KEY = 'bb_discharge_local';           // { days:{일자:{기체id:{name,ev:[{ts,bat,kind,exact}]}}}, up:{일자:마지막 업로드 서명} }
    const DC_SAME_MS = 90 * 60000;                       // 같은 기체의 이 시간(분) 이내 기록은 같은 방전
    const DC_JUST_OFF_WINDOW_MS = 24 * 3600000;          // '방금 꺼져서 로그에 OFF 칸이 아직 없는' 경우는 마지막 기록이 이 시간 안일 때만 인정
    const DC_RANK = { sure: 2, est: 1 };

    function dcDayKey(ts) { return wblLocalDateStr(new Date(ts - WBL_DAY_START_H * 3600000)); }   // 배터리 로그의 하루(07:00~익일 07:00) 기준 날짜
    function dcCutoffIdx() { return dvDayIdx(wblGetDayKey() || wblTodayStr()) - (DC_RETENTION_DAYS - 1); }
    function dcPrune(days) {   // 30일(오늘 포함) 넘은 날짜는 잘라냄
        const cutoff = dcCutoffIdx();
        Object.keys(days).forEach(d => { if (dvDayIdx(d) < cutoff) delete days[d]; });
        return days;
    }
    function dcNormEv(x) {
        if (!x || !Number.isFinite(x.ts) || !DC_RANK[x.kind]) return null;
        const o = { ts: Math.round(x.ts), bat: Number.isFinite(x.bat) ? x.bat : null, kind: x.kind, exact: !!x.exact };
        if (x.hold) o.hold = true;   // 꺼지지 않고 0% 를 유지한 방전
        return o;
    }
    function dcCombine(a, b) {   // 같은 방전의 두 기록 → 더 확실한 종류(확정 > 추정)를 쓰고, 시각은 정확한 쪽이 있으면 그것을 씀
        const hi = DC_RANK[b.kind] > DC_RANK[a.kind] ? b : a;
        const ex = a.exact ? a : (b.exact ? b : null);
        const o = { ts: ex ? ex.ts : hi.ts, bat: hi.bat, kind: hi.kind, exact: !!ex };
        if (hi.hold) o.hold = true;
        return o;
    }
    function dcMergeEvents(list, incoming) {   // list 에 incoming 을 합침. 바뀐 게 있으면 true
        let changed = false;
        (incoming || []).forEach(raw => {
            const x = dcNormEv(raw);
            if (!x) return;
            const i = list.findIndex(e => Math.abs(e.ts - x.ts) <= DC_SAME_MS);
            if (i < 0) { list.push(x); changed = true; return; }
            const m = dcCombine(list[i], x), o = list[i];
            if (m.ts !== o.ts || m.bat !== o.bat || m.kind !== o.kind || m.exact !== o.exact || !!m.hold !== !!o.hold) { list[i] = m; changed = true; }
        });
        if (changed) list.sort((a, b) => a.ts - b.ts);
        return changed;
    }
    // 배터리 로그 전체에서 방전(추정 포함) 지점을 모두 찾음 → [{ id, name, ev:{ts,bat,kind,exact} }]
    function dcExtract(logs) {
        const now = Date.now(), curById = new Map(DB.map(r => [r.id, r])), out = [];
        logs.forEach((o, id) => {
            const pts = [...o.pts.values()].sort((a, b) => a.ts - b.ts);
            const cur = curById.get(id), name = cur?.name || o.name;
            const holds = fbZeroHolds(pts);   // 꺼지지 않고 0% 를 유지한 방전 (확정)
            holds.forEach(ev => out.push({ id, name, ev }));
            for (let i = 0; i < pts.length - 1; i++) {
                const q = pts[i + 1];
                if (q.st !== 'off') continue;
                if (holds.has(fbZeroRunStart(pts, i))) continue;   // 0% 유지 방전이 이미 확정돼 있으면(뒤늦게 꺼진 것) 같은 방전을 또 넣지 않음
                const kind = fbDischargeKind(pts, i, q.ts);
                if (kind) out.push({ id, name, ev: { ts: q.ts, bat: pts[i].bat, exact: false, kind } });
            }
            // 방금 꺼져서 로그에 OFF 칸이 아직 없는 경우: 지금 OFF → 마지막 통신 시각(서버 시각)을 OFF 시각으로
            const last = pts[pts.length - 1];
            if (cur && cur.status === 'off' && last && last.st !== 'off' && last.ts >= now - DC_JUST_OFF_WINDOW_MS && !holds.has(fbZeroRunStart(pts, pts.length - 1))) {
                const lc = Date.parse(cur.raw?.robotStatus?.lastConnectedAt || '');
                const exact = !!lc && lc >= last.ts;
                const kind = fbDischargeKind(pts, pts.length - 1, exact ? lc : last.ts + 10 * 60000);
                if (kind) out.push({ id, name, ev: { ts: exact ? lc : last.ts, bat: last.bat, exact, kind } });
            }
        });
        return out;
    }

    function dcLoadLocal() {
        try { const o = JSON.parse(localStorage.getItem(DC_LOCAL_KEY) || 'null'); if (o && o.days) return { days: o.days, up: o.up || {} }; } catch {}
        return { days: {}, up: {} };
    }
    function dcSaveLocal(o) { try { localStorage.setItem(DC_LOCAL_KEY, JSON.stringify(o)); } catch {} }

    // 2분마다(데이터 갱신 때, 보드가 닫혀 있어도) 호출 — 배터리 로그에서 방전을 찾아 이 PC 의 30일 기록에 반영
    // 감지 당시엔 살아난 기록이 아직 없어 '방전 추정'으로 저장됐지만, 이후 로그가 쌓이며 재부팅 오표기였음이 뒤늦게 확인되는 경우 → 되돌려 지움
    // (서버에 이미 올라간 기록은 병합이 추가만 하고 지우지는 않아 이 정정이 자동으로 안 올라감 — 필요하면 서버 파일도 따로 정리해야 함)
    function dcPruneRebootGlitches(loc, logs) {
        let changed = false;
        Object.keys(loc.days).forEach(day => {
            const d = loc.days[day];
            Object.keys(d).forEach(id => {
                const o = logs.get(id);
                if (!o) return;
                const pts = [...o.pts.values()].sort((a, b) => a.ts - b.ts);
                const before = d[id].ev.length;
                d[id].ev = d[id].ev.filter(ev => {
                    if (ev.kind !== 'est' || ev.bat !== 0) return true;
                    const i = pts.findIndex(p => p.bat === 0 && Math.abs(p.ts - ev.ts) <= 15 * 60000);
                    return i < 0 ? true : !fbIsRebootGlitch(pts, i);
                });
                if (d[id].ev.length !== before) changed = true;
                if (!d[id].ev.length) delete d[id];
            });
            if (!Object.keys(d).length) delete loc.days[day];
        });
        return changed;
    }
    function dcUpdateLocal() {
        const logs = fbLoadLogs();
        const found = dcExtract(logs);
        const loc = dcLoadLocal(), cutoff = dcCutoffIdx();
        let changed = false;
        found.forEach(f => {
            const day = dcDayKey(f.ev.ts);
            if (dvDayIdx(day) < cutoff) return;
            const d = loc.days[day] || (loc.days[day] = {});
            const r = d[f.id] || (d[f.id] = { name: f.name, ev: [] });
            if (f.name && r.name !== f.name) { r.name = f.name; changed = true; }
            if (dcMergeEvents(r.ev, [f.ev])) changed = true;
        });
        if (dcPruneRebootGlitches(loc, logs)) changed = true;
        const nb = Object.keys(loc.days).length;
        dcPrune(loc.days);
        if (Object.keys(loc.days).length !== nb) changed = true;
        Object.keys(loc.up).forEach(d => { if (!loc.days[d]) delete loc.up[d]; });
        if (changed) dcSaveLocal(loc);
        return changed;
    }

    // 화면용: 이 PC 기록(최근 30일)을 기체별로 합쳐서(90분 이내는 같은 방전) 최근 순으로
    function dcBuildView() {
        const byRobot = new Map(), cutoff = dcCutoffIdx();
        [dcLoadLocal().days].forEach(src => {
            Object.keys(src || {}).forEach(day => {
                if (dvDayIdx(day) < cutoff) return;
                Object.keys(src[day] || {}).forEach(id => {
                    const x = src[day][id];
                    if (!x || !Array.isArray(x.ev)) return;
                    const r = byRobot.get(id) || byRobot.set(id, { name: x.name || id, ev: [] }).get(id);
                    if (x.name) r.name = x.name;   // 나중에 합치는 이 PC 기록의 이름이 우선
                    dcMergeEvents(r.ev, x.ev);
                });
            });
        });
        const curById = new Map(DB.map(r => [r.id, r])), events = [], now = Date.now();
        byRobot.forEach((r, id) => {
            if (!r.ev.length) return;
            const cur = curById.get(id);
            r.ev.forEach(e => events.push({ id, name: cur?.name || r.name, cur, n: r.ev.length, ...e }));
        });
        events.sort((a, b) => b.ts - a.ts);
        const robots = new Set(events.map(e => e.id)).size;
        return { events, robots, sure: events.filter(e => e.kind === 'sure').length, est: events.filter(e => e.kind === 'est').length,
                 recentSure: events.some(e => e.kind === 'sure' && now - e.ts < 24 * 3600000) };
    }
    /* DISCHARGE-LOG-END */

    // ── 저속충전 기체 TOP5: 충전 중(100% 미만) 기체를 "충전 중 기간 전체"의 평균 속도가 더딘 순으로 ──
    //   속도 = (지금 배터리 − 이번 충전을 시작했을 때 배터리) ÷ 충전한 시간.  60분 같은 짧은 창이 아니라 몇 시간짜리 충전 전체를 본다.
    function fbSeriesFor(id, logs) {   // 배터리 로그(어제+오늘, 10분 단위) + 최근 2분 관측을 시간순으로 합침 (같은 시각이면 2분 관측 우선)
        const m = new Map(logs.get(id)?.pts || []);
        (chgBuf.get(id) || []).forEach(p => m.set(p.ts, p));
        return [...m.values()].sort((a, b) => a.ts - b.ts);
    }
    // 지금까지 이어진 '충전 중' 구간의 시작을 찾아 평균 속도를 계산.
    //   null = 아직 재기엔 짧음(측정 중) / {full:true} = 이번 충전 중 100% 에 이미 도달한 적 있음(더딘 기체가 아님)
    function fbChargeRun(id, logs, now, curBat) {
        const pts = fbSeriesFor(id, logs);
        let start = null, prevTs = now, trunc = true, hitFull = false;
        for (let i = pts.length - 1; i >= 0; i--) {   // 최신부터 거꾸로, 충전 중이 이어지는 동안
            const p = pts[i];
            if (p.ts > now) continue;
            if (p.st !== 'charging' || p.bat == null) { trunc = false; break; }        // 충전이 아닌 지점을 만나면 거기가 시작 직전
            if (prevTs - p.ts > FB_CHG_GAP_MIN * 60000) { trunc = false; break; }      // 기록이 오래 끊겼으면 그 앞은 알 수 없음
            if (p.bat >= 100) hitFull = true;
            start = p; prevTs = p.ts;
        }
        if (!start) return null;
        if (hitFull) return { full: true };
        const dtMin = (now - start.ts) / 60000;
        if (dtMin < FB_CHG_MIN_MIN) return null;
        return { rate: (curBat - start.bat) / dtMin * 60, dtMin, startBat: start.bat, startTs: start.ts, trunc };   // rate = %/시간
    }
    function computeSlowCharge(logs) {
        const now = Date.now();
        const charging = DB.filter(r => r.status === 'charging' && !r.loading && r.battery < 100);
        const measured = [], measuring = [];
        let fullHist = 0;
        charging.forEach(r => {
            const run = fbChargeRun(r.id, logs, now, r.battery);
            if (!run) measuring.push(r);
            else if (run.full) fullHist++;
            else measured.push({ r, ...run });
        });
        measured.forEach(m => {
            // 충전 속도는 배터리가 찰수록 자연히 느려지므로, 배터리 %가 비슷한 기체끼리 비교 (동급이 모자라면 충전 중 전체와 비교)
            let pool = measured.filter(o => o !== m && Math.abs(o.r.battery - m.r.battery) <= FB_CHG_PEER_PCT);
            m.peer = pool.length >= FB_CHG_PEER_MIN;
            if (!m.peer) pool = measured.filter(o => o !== m);
            m.ref = pool.length >= FB_CHG_PEER_MIN ? fbMedian(pool.map(o => o.rate)) : null;
            m.rel = (m.ref != null && m.ref > 0.5) ? Math.max(0, m.rate) / m.ref : null;   // 기준 속도 대비 (1 = 동급 중앙값과 같음)
            m.score = m.rel != null ? m.rel : m.rate;
            m.eta = m.rate > 0.5 ? (100 - m.r.battery) / m.rate : Infinity;                 // 완충까지 시간(h)
            m.sev = m.rel != null ? (m.rel < 0.4 ? 'r' : m.rel < 0.7 ? 'o' : 'g')
                                  : (m.rate <= 0.5 ? 'r' : m.eta > 24 ? 'o' : 'g');
        });
        measured.sort((a, b) => a.score - b.score || a.rate - b.rate);
        return { top: measured.slice(0, FB_SLOW_TOP), measured: measured.length, measuring: measuring.length, fullHist, charging: charging.length,
                 severe: measured.filter(m => m.sev === 'r').length };
    }
    // ── 배터리 소모 TOP5: 충전 중이 아닌(켜져 있는) 기체를 "최근 6시간 안" 하락 속도가 빠른 순으로 (저속충전의 반대) ──
    //   속도 = (구간 시작 배터리 − 지금 배터리) ÷ 관측한 시간.  구간 = 지금까지 이어진 '충전/OFF 가 아닌' 기록, 단 최근 FB_DRAIN_WINDOW_H 시간까지만.
    //   null = 아직 재기엔 짧음(측정 중) / { rate, dtMin, startBat, startTs, cap } (cap = 6시간 창에 걸려 잘림)
    function fbDrainRun(id, logs, now, curBat) {
        const pts = fbSeriesFor(id, logs), winStart = now - FB_DRAIN_WINDOW_H * 3600000;
        let start = null, prevTs = now, newerBat = curBat, cap = false;
        for (let i = pts.length - 1; i >= 0; i--) {   // 최신부터 거꾸로, 충전/OFF 가 아닌 동안
            const p = pts[i];
            if (p.ts > now) continue;
            if (p.st === 'charging' || p.st === 'off' || p.bat == null) break;         // 충전/OFF 를 만나면 거기가 시작 직전
            if (prevTs - p.ts > FB_CHG_GAP_MIN * 60000) break;                          // 기록이 오래 끊겼으면 그 앞은 알 수 없음
            if (p.bat < newerBat - FB_DRAIN_RISE_PCT) break;                            // 충전 표시 없이 배터리가 오른 지점 → 그 앞은 다른 사이클
            if (p.ts < winStart) { cap = true; break; }                                 // 6시간보다 오래된 기록은 보지 않음
            start = p; prevTs = p.ts; newerBat = p.bat;
        }
        if (!start) return null;
        const dtMin = (now - start.ts) / 60000;
        if (dtMin < FB_DRAIN_MIN_MIN) return null;
        return { rate: (start.bat - curBat) / dtMin * 60, dtMin, startBat: start.bat, startTs: start.ts, cap };   // rate = %/시간 (양수 = 닳는 중)
    }
    function computeFastDrain(logs) {
        const now = Date.now();
        const active = DB.filter(r => r.status !== 'charging' && r.status !== 'off' && !r.loading && r.battery != null);
        const measured = [], measuring = [];
        active.forEach(r => {
            const run = fbDrainRun(r.id, logs, now, r.battery);
            if (!run) measuring.push(r); else measured.push({ r, ...run });
        });
        const ref = measured.length >= FB_CHG_PEER_MIN ? fbMedian(measured.map(m => m.rate)) : null;   // 측정된 기체 전체의 중앙값 = 이 기체들의 '보통' 소모 속도
        measured.forEach(m => {
            m.rel = (ref != null && ref > 0.5) ? m.rate / ref : null;   // 1 = 보통과 같음
            m.sev = m.rel != null ? (m.rel >= FB_DRAIN_REL_R ? 'r' : m.rel >= FB_DRAIN_REL_O ? 'o' : 'g')
                                  : (m.rate >= FB_DRAIN_ABS_R ? 'r' : m.rate >= FB_DRAIN_ABS_O ? 'o' : 'g');
            m.eta = m.rate > 0.5 ? m.r.battery / m.rate : Infinity;      // 0% 까지 남은 시간(h)
        });
        const dropping = measured.filter(m => m.rate > 0).sort((a, b) => b.rate - a.rate);   // 닳고 있는 기체만, 빠른 순
        return { top: dropping.slice(0, FB_DRAIN_TOP), dropping: dropping.length, measured: measured.length, measuring: measuring.length, active: active.length,
                 severe: measured.filter(m => m.sev === 'r').length };
    }
    function fbDurText(min) {
        const t = Math.round(min), h = Math.floor(t / 60), m = t % 60;
        return h ? `${h}시간${m ? ` ${m}분` : ''}` : `${m}분`;
    }
    function fbEtaText(h) {
        if (h < 1) return `약 ${Math.max(1, Math.round(h * 60))}분`;
        if (h > 48) return '48시간 이상';
        return `약 ${h < 10 ? h.toFixed(1) : Math.round(h)}시간`;
    }

    // ── 화면 ──
    let _fbMode = null, _fbData = null;
    function fbCompute() {
        const logs = fbLoadLogs();   // 어제+오늘 배터리 로그는 한 번만 읽어 방전/저속충전 계산에 함께 씀
        _fbData = {
            dis: dcBuildView(),   // 이 PC 기록 + 서버 기록 (최근 30일)
            sc: computeSlowCharge(logs),
            dr: computeFastDrain(logs),
            mo: DB.filter(isMissionOff).sort((a, b) => a.name.localeCompare(b.name, 'ko', { numeric: true })),
            ng: computeNeglect(logs),
        };
        return _fbData;
    }
    function fbSetBadge(btnId, n, cls) {
        const b = document.querySelector(`#${btnId} .bb-fb-n`);
        if (!b) return;
        b.textContent = n > 99 ? '99+' : String(n);
        b.className = `bb-fb-n on ${n > 0 ? cls : 'z'}`;   // 0 이어도 숫자를 보여줌 (0 은 연한 회색)
    }
    function fbStateChip(cur) {
        if (!cur) return { ac: 'var(--mu)', txt: '조회 불가' };
        return { ac: STATUS_AC[cur.status] || 'var(--mu)', txt: `${STL[cur.status] || ''}${cur.status !== 'off' ? ` ${cur.battery}%` : ''}` };
    }
    function fbHtmlDis(d) {
        const ev = d.dis.events;
        let h = `<div class="bb-fbp-note">${FB_DISCHARGE_PCT}% 이하로 확인된 뒤 꺼졌거나, 0% 가 다음 10분 기록까지 이어지면 '방전' · 0% 로 찍힌 직후 꺼졌거나, ${FB_EST_MAX_PCT}% 이하 기록을 본 뒤 꺼지면 '방전 추정'</div>`;
        if (!ev.length) h += `<div class="bb-fbp-empty">최근 30일 동안 방전된 기체가 없습니다 ✓</div>`;
        else h += ev.map(e => {
            const st = fbStateChip(e.cur);
            const est = e.kind === 'est';
            const tip = est ? (e.bat === 0 ? `${e.name} · 0% 기록 다음에 꺼짐 — 0% 표기가 버그성일 수도 있어 방전으로 추정` : `${e.name} · 마지막 기록 ${e.bat}% 다음 10분 사이에 꺼짐 — ${FB_EST_MAX_PCT}% 이하 기록을 본 뒤 꺼져 방전으로 추정`)
                : (e.hold ? `${e.name} · 10% 미만으로 내려온 뒤 0% 에 도달했고, 다음 10분 기록에서도 0% 라서 방전 확정 (꺼지지 않고 버티는 중일 수 있음)` : e.name);
            return `<div class="bb-fbp-row" data-rid="${fbEsc(e.id)}" title="${fbEsc(tip)}">
                <span class="bb-fbp-dot" style="background:${st.ac};"></span>
                <span class="bb-fbp-main">
                    <span class="bb-fbp-line"><span class="bb-fbp-name">${fbEsc(e.name)}</span><span class="bb-fbp-tag ${est ? 'est' : 'sure'}">${est ? '방전 추정' : '방전'}</span></span>
                    <span class="bb-fbp-sub">${fbFmtTs(e.ts)}${e.exact ? '' : '경'} ${e.hold ? '0% 도달 · 다음 기록도 0%' : 'OFF'}${e.bat != null && !e.hold ? ` · 마지막 배터리 ${e.bat}%` : ''}${e.n > 1 ? ` · 30일 내 ${e.n}회` : ''}</span>
                </span>
                <span class="bb-fbp-now">현재 ${fbEsc(st.txt)}</span>
            </div>`;
        }).join('');
        return h;
    }
    function fbClock(ts) {   // 오늘이면 "08:50", 다른 날이면 "09/19 23:10"
        const d = new Date(ts), p = n => String(n).padStart(2, '0');
        const same = d.toDateString() === new Date().toDateString();
        return `${same ? '' : `${p(d.getMonth() + 1)}/${p(d.getDate())} `}${p(d.getHours())}:${p(d.getMinutes())}`;
    }
    function fbHtmlSlow(d) {
        const sc = d.sc;
        let h = `<div class="bb-fbp-note">충전을 시작한 뒤 지금까지의 평균 속도가 느린 순 ${FB_SLOW_TOP}대 · 막대가 붉을수록 더딤</div>`;
        if (!sc.charging) return h + `<div class="bb-fbp-empty">현재 충전 중인 기체가 없습니다.</div>`;
        if (!sc.measured) return h + `<div class="bb-fbp-empty">아직 충전 속도를 계산할 데이터가 부족합니다<br><span style="font-size:calc(13px * var(--bb-ts, 1));font-weight:600;">충전 ${FB_CHG_MIN_MIN}분 이상 지나야 계산됩니다 · 충전 중 ${sc.charging}대</span></div>`;
        h += sc.top.map(m => {
            const r = m.r;
            const rateTxt = m.rate > 0 ? `+${m.rate.toFixed(1)}%/h` : m.rate === 0 ? '증가 없음' : `${m.rate.toFixed(1)}%/h (감소)`;
            const eta = m.eta === Infinity ? '완충 예상 불가' : `완충까지 ${fbEtaText(m.eta)}`;
            const lo = Math.min(m.startBat, r.battery), hi = Math.max(m.startBat, r.battery);
            const since = `${fbClock(m.startTs)}${m.trunc ? ' 이전' : ''}부터 충전`;
            const dur = `${fbDurText(m.dtMin)}${m.trunc ? ' 이상' : ''}째`;
            return `<div class="bb-fbp-row sc" data-rid="${fbEsc(r.id)}" title="${fbEsc(`${r.name} · ${since} · ${m.startBat}% → ${r.battery}% · 평균 ${rateTxt}`)}">
                <div class="bb-sc-l1"><span class="bb-fbp-dot" style="background:${STATUS_AC.charging};"></span><span class="bb-fbp-name">${fbEsc(r.name)}</span><span class="bb-sc-bat">${r.battery}%</span></div>
                <div class="bb-sc-l2">
                    <span class="bb-sc-bar"><i class="bb-sc-base" style="width:${lo}%;"></i><i class="bb-sc-fill sev-${m.sev}" style="left:${lo}%;width:${Math.max(1.5, hi - lo)}%;"></i></span>
                    <span class="bb-sc-rate">${rateTxt}</span>
                    <span class="bb-sc-eta">${eta}</span>
                </div>
                <div class="bb-sc-l3"><b>${since}</b> · ${dur} · ${m.startBat}% → ${r.battery}%</div>
            </div>`;
        }).join('');
        return h + `<div class="bb-fbp-foot">충전 중 ${sc.charging}대 · 측정 중 ${sc.measured}대${sc.measuring ? ` · 데이터 부족 ${sc.measuring}대` : ''}</div>`;
    }
    function fbHtmlDrain(d) {
        const dr = d.dr;
        let h = `<div class="bb-fbp-note">충전 중이 아닌 기체의 최근 ${FB_DRAIN_WINDOW_H}시간 안 하락 기록으로 소모가 빠른 순 ${FB_DRAIN_TOP}대 · 막대가 붉을수록 빠름</div>`;
        if (!dr.active) return h + `<div class="bb-fbp-empty">충전 중이 아닌 기체가 없습니다.</div>`;
        if (!dr.measured) return h + `<div class="bb-fbp-empty">아직 소모 속도를 계산할 데이터가 부족합니다<br><span style="font-size:calc(13px * var(--bb-ts, 1));font-weight:600;">충전이 끝난 뒤 ${FB_DRAIN_MIN_MIN}분 이상 지나야 계산됩니다 · 사용 중 ${dr.active}대</span></div>`;
        if (!dr.top.length) return h + `<div class="bb-fbp-empty">배터리가 줄어들고 있는 기체가 없습니다 ✓</div>` + `<div class="bb-fbp-foot">사용 중 ${dr.active}대 · 측정 중 ${dr.measured}대${dr.measuring ? ` · 데이터 부족 ${dr.measuring}대` : ''}</div>`;
        h += dr.top.map(m => {
            const r = m.r;
            const rateTxt = `-${m.rate.toFixed(1)}%/h`;
            const eta = m.eta === Infinity ? '방전 예상 불가' : `방전까지 ${fbEtaText(m.eta)}`;
            const lo = Math.min(m.startBat, r.battery), hi = Math.max(m.startBat, r.battery);   // 막대: 회색 = 지금 남은 배터리 / 색 = 그동안 닳은 구간
            const since = m.cap ? `최근 ${FB_DRAIN_WINDOW_H}시간 기준` : `${fbClock(m.startTs)}부터 소모`;
            const dur = m.cap ? `${fbDurText(m.dtMin)} 관측` : `${fbDurText(m.dtMin)}째`;
            return `<div class="bb-fbp-row sc" data-rid="${fbEsc(r.id)}" title="${fbEsc(`${r.name} · ${since} · ${m.startBat}% → ${r.battery}% · 평균 ${rateTxt}`)}">
                <div class="bb-sc-l1"><span class="bb-fbp-dot" style="background:${STATUS_AC[r.status] || 'var(--mu)'};"></span><span class="bb-fbp-name">${fbEsc(r.name)}</span><span class="bb-dr-st">${fbEsc(STL[r.status] || '')}</span><span class="bb-sc-bat">${r.battery}%</span></div>
                <div class="bb-sc-l2">
                    <span class="bb-sc-bar"><i class="bb-sc-base" style="width:${lo}%;"></i><i class="bb-sc-fill sev-${m.sev}" style="left:${lo}%;width:${Math.max(1.5, hi - lo)}%;"></i></span>
                    <span class="bb-sc-rate">${rateTxt}</span>
                    <span class="bb-sc-eta">${eta}</span>
                </div>
                <div class="bb-sc-l3"><b>${since}</b> · ${dur} · ${m.startBat}% → ${r.battery}%</div>
            </div>`;
        }).join('');
        return h + `<div class="bb-fbp-foot">사용 중 ${dr.active}대 · 측정 중 ${dr.measured}대${dr.measuring ? ` · 데이터 부족 ${dr.measuring}대` : ''}</div>`;
    }
    function fbHtmlNeglect(d) {
        const note = `<div class="bb-fbp-note">순찰 중 → 대기 중으로 바뀐 지 20분(측정 기록 2회)이 지나도 그대로인 기체 · 배달 전용 등 일부 기체는 빠짐</div>`;
        if (!d.ng.length) return note + `<div class="bb-fbp-empty">현재 방치·미주차로 보이는 기체가 없습니다 ✓</div>`;
        return note + d.ng.map(x => {
            const r = x.r;
            return `<div class="bb-fbp-row" data-rid="${fbEsc(r.id)}" title="${fbEsc(`${r.name} · 순찰 종료~대기 전환 약 ${fbClock(x.since)} 무렵으로 추정`)}">
                <span class="bb-fbp-dot" style="background:${STATUS_AC[r.status] || 'var(--mu)'};"></span>
                <span class="bb-fbp-main"><span class="bb-fbp-name">${fbEsc(r.name)}</span></span>
                <span class="bb-fbp-now">방치 약 ${fbDurText(x.minutes)}째</span>
            </div>`;
        }).join('');
    }
    function fbRender() {
        const pop = document.getElementById('bb-fbp');
        if (!pop) return;
        document.querySelectorAll('.bb-fb[data-mode]').forEach(b => b.classList.toggle('active', b.dataset.mode === _fbMode));
        if (_fbMode) { const host = document.getElementById(_fbMode === 'dis' ? 'bb-fixbtns-r' : 'bb-fixbtns'); if (host && pop.parentNode !== host) host.appendChild(pop); }   // 방전 로그는 오른쪽 버튼 아래, 나머지는 왼쪽 버튼 아래에서 열림
        pop.classList.toggle('open', !!_fbMode);
        if (!_fbMode) return;
        const d = _fbData || fbCompute();
        const T = {
            dis:  ['방전 로그(최근 30일)',    `${d.dis.robots}대${d.dis.events.length !== d.dis.robots ? ` · ${d.dis.events.length}건` : ''}`],
            drain:['배터리 소모 기체 TOP5',   `사용 중 ${d.dr.active}대`],
            slow: ['저속충전 기체 TOP5',     `충전 중 ${d.sc.charging}대`],
            neglect: ['순찰 후 미주차 기체',  `${d.ng.length}대`],
        }[_fbMode];
        document.getElementById('bb-fbp-title').textContent = T[0];
        document.getElementById('bb-fbp-cnt').textContent = T[1];
        const body = document.getElementById('bb-fbp-body');
        const keep = body.scrollTop;   // 2분마다 새로 그려도 보던 위치 유지
        body.innerHTML = _fbMode === 'dis' ? fbHtmlDis(d) : _fbMode === 'drain' ? fbHtmlDrain(d) : _fbMode === 'slow' ? fbHtmlSlow(d) : fbHtmlNeglect(d);
        body.scrollTop = keep;
    }
    function refreshFixedTools() {   // 2분 갱신마다 + 열 때마다 호출: 배지와 (열려 있다면) 목록 창을 최신으로
        try {
            fbCompute();
            fbSetBadge('bb-fb-dis', _fbData.dis.events.length, _fbData.dis.recentSure ? 'r' : 'o');   // 숫자 = 최근 30일 방전 '건' 수 (같은 기체라도 건별로 셈). 최근 24시간 안에 확정 방전이 있으면 빨강, 그 밖에는 주황
            fbSetBadge('bb-fb-drain', _fbData.dr.top.length, 'b');   // 배터리 소모: 배지는 목록에 오른 기체 수 (최대 FB_DRAIN_TOP 대). 실제 대수는 버튼 툴팁에 표시
            const bdr = document.getElementById('bb-fb-drain');
            if (bdr) bdr.title = `충전 중이 아닌 기체를 최근 ${FB_DRAIN_WINDOW_H}시간 안의 하락 기록으로 배터리가 빨리 닳는 순으로 (상위 ${FB_DRAIN_TOP}대) · 오른쪽 위 숫자 = 목록에 오른 기체 수 (최대 ${FB_DRAIN_TOP}) · 소모 속도 측정 중 ${_fbData.dr.measured}대 (그중 배터리가 줄고 있는 기체 ${_fbData.dr.dropping}대)`;
            fbSetBadge('bb-fb-slow', _fbData.sc.top.length, 'g');   // 저속충전: TOP5 버튼이므로 배지는 목록에 오른 기체 수(최대 5)만. 실제 측정 대수는 열었을 때 "충전 중 ##대"로 표시
            fbSetBadge('bb-fb-neglect', _fbData.ng.length, 'y');   // 방치/미주차: 노랑
            fbRender();
        } catch (err) { console.error('[BB] 고정 버튼 갱신 오류:', err); }
    }
    document.querySelectorAll('.bb-fb[data-mode]').forEach(btn => btn.addEventListener('click', () => {
        _fbMode = _fbMode === btn.dataset.mode ? null : btn.dataset.mode;   // 같은 버튼을 다시 누르면 닫힘
        refreshFixedTools();
    }));
    document.getElementById('bb-fbp-x').addEventListener('click', () => { _fbMode = null; fbRender(); });
    document.getElementById('bb-fbp-body').addEventListener('click', e => {
        const row = e.target.closest('[data-rid]');
        if (!row) return;
        const r = DB.find(x => x.id === row.dataset.rid);
        if (r) openInfoCardPanel(r);   // 기체 정보 창(배터리 그래프 포함)
    });
    // 바깥을 누르면 닫힘. 버튼/목록 창 안쪽과, 목록에서 연 기체 정보 창 안쪽은 바깥으로 보지 않음 (그 창들을 함께 쓰는 중이므로)
    document.addEventListener('mousedown', e => {
        if (!_fbMode) return;
        if (e.target.closest && e.target.closest('#bb-fixbtns, #bb-fb-dis, #bb-fbp, #bb-info-card-panel')) return;
        _fbMode = null;
        fbRender();
    }, true);
    _fbReady = true;
    refreshFixedTools();

    // ── 줌 기능
    (function() {
        const ZOOM_KEY = 'bba_zoom', ZOOM_MIN = 0.8, ZOOM_MAX = 1.3, ZOOM_STEP = 0.1;
        let zoom = parseFloat(localStorage.getItem(ZOOM_KEY)) || 0.8;   // [admin] 기본 80%
        // 글자 키우기 배율 — 보드/버튼 크기(레이아웃)는 그대로 두고 글자(font-size)만 이 배율로 커짐. 모든 font-size 가 calc(Npx * var(--bb-ts)) 로 되어 있음. 1.0 = 예전 크기
        const TS_KEY = 'bba_ts', TS_DEFAULT = 1.2;
        let ts = parseFloat(localStorage.getItem(TS_KEY)); if (!(ts >= 0.8 && ts <= 1.6)) ts = TS_DEFAULT;
        document.documentElement.style.setProperty('--bb-tg', ts); document.documentElement.style.setProperty('--bb-ts', ts);

        function applyZoom() {
            const bb = document.getElementById('bb');
            if (!bb) return;
            const isDragged = bb.style.left !== '' && bb.style.left !== '50%';
            if (isDragged) {
                bb.style.transform = `scale(${zoom})`;
                bb.style.transformOrigin = 'top left';
            } else {
                bb.style.transform = `translate(-50%, -50%) scale(${zoom})`;
                bb.style.transformOrigin = 'center center';
            }
            document.getElementById('bb-zoom-label').textContent = Math.round(zoom * 100) + '%';
            document.getElementById('bb-zoom-in').disabled  = zoom >= ZOOM_MAX;
            document.getElementById('bb-zoom-out').disabled = zoom <= ZOOM_MIN;
            localStorage.setItem(ZOOM_KEY, zoom.toFixed(1));
            // 개입카드/다중/이석 그리드의 팝업들(#bb 밖에 떠 있는 최상위 패널)은 #bb 의 scale 변형을 상속받지 못해
            // 줌이 걸려도 그대로였음 — 이 변수로 같이 커지게 하되, 축소(80~90%)까지는 따라가지 않도록 1 밑으로는 내려가지 않게 함
            document.documentElement.style.setProperty('--bb-pop-zoom', Math.max(1, zoom));
        }
        document.getElementById('bb-zoom-in').addEventListener('click', () => {
            if (zoom < ZOOM_MAX) { zoom = Math.round((zoom + ZOOM_STEP) * 10) / 10; applyZoom(); }
        });
        document.getElementById('bb-zoom-out').addEventListener('click', () => {
            if (zoom > ZOOM_MIN) { zoom = Math.round((zoom - ZOOM_STEP) * 10) / 10; applyZoom(); }
        });
        applyZoom();
    })();

    // ── 드래그 이동
    (function() {
        const handle = document.getElementById('bb-drag-handle');
        const bb     = document.getElementById('bb');
        let dragging = false, ox = 0, oy = 0;
        handle.addEventListener('mousedown', e => {
            if (e.target.closest('button')) return;   // UP 같은 버튼 클릭은 드래그로 취급하지 않음
            dragging = true;
            const rect = bb.getBoundingClientRect();
            ox = e.clientX - rect.left;
            oy = e.clientY - rect.top;
            handle.style.cursor = 'grabbing';
            e.preventDefault();
        });
        document.addEventListener('mousemove', e => {
            if (!dragging) return;
            const zoom = parseFloat(localStorage.getItem('bba_zoom')) || 0.8;
            const w = bb.offsetWidth  * zoom;
            const h = bb.offsetHeight * zoom;
            let x = e.clientX - ox;
            let y = e.clientY - oy;
            x = Math.max(0, Math.min(window.innerWidth  - w, x));
            y = Math.max(0, Math.min(window.innerHeight - h, y));
            bb.style.left      = x + 'px';
            bb.style.top       = y + 'px';
            bb.style.transform = `scale(${zoom})`;
            bb.style.transformOrigin = 'top left';
        });
        document.addEventListener('mouseup', () => {
            dragging = false;
            handle.style.cursor = '';
        });
    })();

    // ── 백업/복원
    const BACKUP_BASE = 'https://multimonitoring.vercel.app/api/battery';

    wblTriggerImmediateLoadOnRefresh();
    wblLoadYesterdayOnce();

    const bkPop = document.getElementById('bb-bk-pop');
    let bkMode = null;   // 'backup' | 'restore'

    function closeBkPop() { bkPop.classList.remove('open'); bkMode = null; }
    function toggleBkPop(mode) {
        if (bkMode === mode) { closeBkPop(); return; }   // 같은 버튼을 다시 누르면 닫힘
        bkMode = mode;
        document.getElementById('bb-bk-title').textContent = mode === 'backup' ? '누구 이름으로 백업하시겠습니까?' : '누구의 백업으로 복원하시겠습니까?';
        bkPop.classList.add('open');
    }
    document.getElementById('bb-backup-btn').addEventListener('click', e => { e.stopPropagation(); toggleBkPop('backup'); });
    document.getElementById('bb-restore-btn').addEventListener('click', e => { e.stopPropagation(); toggleBkPop('restore'); });
    bkPop.addEventListener('click', e => {
        const b = e.target.closest('.bb-bk-name');
        if (!b) return;
        const mode = bkMode, name = b.dataset.name;
        closeBkPop();
        if (mode === 'backup') doBackup(name); else if (mode === 'restore') doRestore(name);
    });
    document.addEventListener('mousedown', e => {   // 바깥을 누르면 닫힘
        if (!bkMode) return;
        if (bkPop.contains(e.target) || e.target.closest('#bb-backup-btn, #bb-restore-btn')) return;
        closeBkPop();
    });

    // 목록 백업 = 서버의 이름별 JSON 한 파일에 전부 저장:
    //   최윤혁 → { ids: [...전체(즐겨찾기 먼저)...], fav: [...즐겨찾기 순서...], name, savedAt }
    // (서버 api/battery 가 fav 를 함께 저장하도록 업데이트되어 있어야 함. 구버전 서버는 fav 를 버리므로 저장 후 다시 읽어 확인한다.)
    const FAV_BACKUP_PREFIX = '배터리_즐겨찾기_';   // 예전 방식(별도 기록)으로 저장된 백업을 복원할 때만 읽음

    async function postJson(body) {
        const res = await fetch(BACKUP_BASE, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
        let json = {};
        try { json = await res.json(); } catch {}
        return { ok: res.ok && json.ok !== false, json };
    }
    async function fetchBackup(name) {   // 이름별 백업 기록 읽기 (없으면 null)
        try {
            const res = await fetch(`${BACKUP_BASE}?name=${encodeURIComponent(name)}`, { cache: 'no-store' });
            if (!res.ok) return null;
            return await res.json();
        } catch { return null; }
    }
    // 예전 방식: 즐겨찾기만 별도 기록({data:{fav}})으로 저장했던 백업 → 배열, 없으면 null
    async function fetchLegacyFavBackup(name) {
        const json = await fetchBackup(FAV_BACKUP_PREFIX + name);
        const fav = json?.data?.fav;
        return Array.isArray(fav) ? fav.map(String) : null;
    }

    async function doBackup(name) {
        const total = ids.length + favIds.length;
        if (!confirm(`"${name}" 이름으로 현재 목록(${total}대)을 백업하시겠습니까?`)) return;
        try {
            const main = await postJson({ ids: [...favIds, ...ids], fav: favIds, name });   // ids = 전체(구버전 호환), fav = 즐겨찾기 순서
            if (!main.ok || main.json.ok !== true) { alert('❌ 백업하지 못했습니다. 잠시 후 다시 시도해 주세요.'); return; }

            // fav 가 실제로 저장됐는지 다시 읽어서 확인 (서버가 fav 를 지원하지 않으면 조용히 버려지기 때문)
            const back = await fetchBackup(name);
            const favSaved = Array.isArray(back?.fav) && JSON.stringify(back.fav.map(String)) === JSON.stringify(favIds.map(String));

            if (favSaved) alert(`✅ 현재 목록 ${total}대(즐겨찾기 ${favIds.length}대 포함)를 "${name}" 이름으로 백업했습니다.`);
            else alert(`⚠️ 현재 목록 ${total}대는 "${name}" 이름으로 백업했지만, 즐겨찾기 정보는 저장하지 못했습니다.\n백업 서버가 즐겨찾기 저장을 지원하도록 업데이트되어 있는지 확인해 주세요.`);
        } catch { alert('❌ 네트워크 오류로 백업하지 못했습니다. 연결 상태를 확인해 주세요.'); }
    }

    async function doRestore(name) {
        if (!confirm(`"${name}" 님의 백업으로 복원하시겠습니까?\n현재 목록(${ids.length + favIds.length}대)은 백업 내용으로 교체됩니다.`)) return;
        try {
            const res = await fetch(`${BACKUP_BASE}?name=${encodeURIComponent(name)}`, { cache: 'no-store' });
            const data = await res.json();
            if (!data.ids || !data.ids.length) { alert(`❌ "${name}" 님의 백업이 저장되어 있지 않습니다.`); return; }

            const allIds = data.ids.map(String);   // 전체 목록 (즐겨찾기 + 일반)
            let favBackup = Array.isArray(data.fav) ? data.fav.map(String) : null;   // 같은 파일에 저장된 즐겨찾기 순서
            if (!favBackup) favBackup = await fetchLegacyFavBackup(name);            // 예전 방식으로 저장된 백업 호환

            if (favBackup) {
                favIds = favBackup.filter((id, i, a) => allIds.includes(id) && a.indexOf(id) === i);
            } else {
                favIds = favIds.filter(id => allIds.includes(id));   // 즐겨찾기 정보가 없는 백업 → 지금 즐겨찾기를 유지(백업에 있는 기체만)
            }
            ids = allIds.filter(id => !favIds.includes(id));
            const moved = clampFav();   // 즐겨찾기 20대 초과분은 일반 목록으로
            const trimmed = clampTotal();   // 카드 총 80대 초과분은 일반 목록의 뒤쪽부터 뺌
            const clampNote = (moved ? `\n즐겨찾기는 최대 ${FAV_MAX}대까지라서 초과한 ${moved}대는 일반 목록으로 옮겼습니다.` : '')
                + (trimmed ? `\n기체 카드는 최대 ${MAX}대까지라서 목록 뒤쪽 ${trimmed}대는 뺐습니다.` : '');
            // 통합 리스트 이전 전에 만든 백업에는 예전 고정 그리드 기체가 없음 → 하나도 없으면 앞쪽에 편입
            const hasLegacy = [...favIds, ...ids].some(id => LEGACY_FIXED_SITE_IDS.includes(DB.find(x => x.id === id)?.siteId));
            if (!hasLegacy) prependLegacyFixed();
            save(); render();

            const total = ids.length + favIds.length;
            const say = m => alert(m);
            if (favBackup) {
                say(`✅ "${name}" 님의 백업으로 복원했습니다. (현재 목록 ${total}대, 즐겨찾기 ${favIds.length}대 포함)` + clampNote);
            } else if (favIds.length) {
                say(`✅ "${name}" 님의 백업으로 복원했습니다. (현재 목록 ${total}대)\n이 백업에는 즐겨찾기 정보가 없어서, 지금 쓰시던 즐겨찾기 ${favIds.length}대를 그대로 유지했습니다.` + clampNote);
            } else {
                say(`✅ "${name}" 님의 백업으로 복원했습니다. (현재 목록 ${total}대)\n이 백업에는 즐겨찾기 정보가 없어서 모두 일반 목록으로 불러왔습니다.\n즐겨찾기를 지정한 뒤 다시 백업하시면 다음부터 함께 복원됩니다.` + clampNote);
            }
        } catch { alert('❌ 네트워크 오류로 복원하지 못했습니다. 연결 상태를 확인해 주세요.'); }
    }

    // ============================================================
    // SECTION 16. 다중 모니터링 — patrol_watch_live.json (Cloudflare Worker가 약 1분 간격으로 Gist에 게시)
    //  - 갱신 주기: 기체 데이터(bb_robots_data, 2분)와 무관하게 이 파일만 30초마다 독립적으로 받아온다.
    //    (Worker 가 파일을 새로 게시하는 주기는 약 1분 — 30초 조회는 새 게시본을 최대 30초 안에 잡아내기 위함)
    //  - 표시 대상: status 가 'ongoing' | 'anomaly' 인 기체 (finished / wrong_duplicate 는 숨김)
    //  - "N분째 POI 미갱신" 판정과 기체별 허용 시간은 Worker(index.js)가 유일한 기준이다.
    //    (기체마다 순찰 시 POI 간격이 달라 기체별 허용 시간이 다름 — 표는 Worker 의 UNITS / POI_OVERRIDE_MIN)
    //    여기서는 status('anomaly') 와 limit_min 을 그대로 표시만 한다. 판정 기준을 이 파일에 또 두면 두 파일이 어긋난다.
    // ============================================================
    //  읽는 순서: ① Cloudflare Worker /live (Durable Object — 원본, 30초 갱신) → ② 실패하면 Gist raw (미러·백업)
    //  Worker 가 실패하면 60초 동안은 Worker 를 건너뛰고 Gist 만 읽는다 (장애 중 매번 15초씩 기다리지 않도록).
    const PATROL_WORKER_URL = 'https://patrol-watch-worker.ubase00070.workers.dev/live';
    const PATROL_LIVE_URL = 'https://gist.githubusercontent.com/ubase00070/bd7773a059217fb81b0be90c961fcc22/raw/patrol_watch_live.json';   // 백업(Gist 미러)
    // [admin] 다중 모니터링 피드(Worker/Gist) 수신은 삭제됨 — 카드 화면이 없고, 무선충전 점검의 '순찰 중' 판정은 NCC 카드의 '임무 진행' 글자로 한다.
    let _patrolBusy = false;
    let _patrolSig = null;
    let _patrolLastUpdated = null;
    let _patrolAnomaly = { n: 0, max: 0 };   // 미갱신(이상) 카드 수 / 최대 미갱신 분 — 이석 화면의 '« 다중' 버튼 점멸에 사용 (SECTION 17)

    // ── 3시간 넘게 순찰하는 기체 (Worker 감시 창 초과 대응) ──────────────
    //  Worker 는 Slack 조회 부담 때문에 최근 3시간의 배정 메시지만 보므로, 순찰이 3시간을 넘기면 피드(patrol_watch_live.json)에서 카드가 사라진다.
    //  여기에 적은 기체는 피드에 기록이 없어도 NCC 상태가 '순찰 중'이면 보드가 카드를 대신 유지한다. (POI 는 확인할 수 없으므로 '미표기')
    //  key = NCC 기체명(전체), 값 = 카드에 표시할 이름 (Worker UNITS 의 짧은 이름과 같게)
    const PATROL_LONG_UNITS = {
        '전주천(덕진구) 1호기': '전주시 전주천',
    };
    const PATROL_KEEP_LS = 'bb_patrol_keep';            // 마지막으로 피드에서 본 시작 시각·담당자 (새로고침해도 이어서 표시)
    const PATROL_KEEP_MAX_MS = 3 * 3600 * 1000;         // 마지막으로 본 지 이보다 오래되면 그 정보는 쓰지 않음
    let _patrolKeep = (() => { try { return JSON.parse(localStorage.getItem(PATROL_KEEP_LS)) || {}; } catch { return {}; } })();
    let _patrolKeepSavedAt = 0;
    let _patrolFeed = null;   // 마지막으로 받은 피드 { records, updated_at } — NCC 상태(DB)가 갱신될 때도 카드를 다시 판단하기 위해 보관

    // ── (호환용) 간소화명 → NCC 기체명(전체) ─────────────────────────
    //  Worker 가 records[].robot_full 을 내려주므로 평소에는 쓰이지 않는다. 예전 Worker 가 게시한 JSON 이거나
    //  robot_full 이 없을 때만 카드 클릭 매칭에 사용. (같은 간소화명을 쓰는 기체가 여럿이면 배열)
    const PATROL_FULL_NAMES = {
        '용인 고진': '용인 고진역 힐스테이트 1호기',
        '경희대 1': '경희대학교 국제캠퍼스 1호기',
        '경희대 2': '경희대학교 국제캠퍼스 2호기',
        '성남 판교': '성남시 판교역 1호기',
        '성남 서현': '성남시 서현역 １호기',
        '성남 율동': '성남시 율동공원 1호기',
        '성남 야탑': '성남시 야탑역 1호기',
        '부산 호반 1': '부산 EDC 호반써밋 1호기',
        '부산 호반 2': '부산 EDC 호반써밋 2호기',
        '부산 수자인 1': '부산 EDC 수자인 1호기',
        '부산 수자인 2': '부산 EDC 수자인 2호기',
        '파주': '파주 디에트르더클래스 1호기',
        '리센츠 1': '잠실 리센츠 아파트 1호기',
        '리센츠 2': '잠실 리센츠 아파트 2호기',
        '평택 1': '평택고덕 디에트르 1호기',
        '평택 2': '평택고덕 디에트르 2호기',
        '부산 서면': '부산 서면비스타동원 1호기',
        '부천 위브': '부천 위브 1호기',
        '잠실 레이크': '잠실 레이크팰리스 1호기',
        '엘스 1': '잠실 엘스 아파트 1호기',
        '엘스 2': '잠실 엘스 아파트 2호기',
        '인력개발원': '삼성인력개발원 1호기',
        '고양 래미안': '고양 래미안 휴레스트 1호기',
        '창원대 1': '창원대학교 1호기',
        '창원대 2': '창원대학교 2호기',
        '한성대': '한성대학교 1호기',
        '김포 풍무': '김포풍무센트럴푸르지오 1호기',
        '강남 래미안': '강남 래미안블레스티지 1호기',
        '김포 1': '김포 캐슬앤파밀리에 1호기',
        '김포 2': '김포 캐슬앤파밀리에 2호기',
        '지제': '지제역 푸르지오엘리아츠 1호기',
        '부경대': ['부경대 1호기', '부경대 2호기'],
        'DMZ': 'DMZ 캠프 그리브스 1호기',
        '쉴더스': '롯데마트부산CFC(쉴더스) 1호기',
        '두루아이 3': '두루아이 3호기',
        '두루아이 4': '두루아이 4호기',
        '두루아이 5': '두루아이 5호기',
        '중앙대': ['중앙대학교 1호기'],
        '잠실 르엘': '잠실 르엘 1호기',
        '신동백': '신동백 롯데캐슬 에코1단지 1호기',
        '청담 르엘': '청담르엘 1호기',
        '전주천': '전주시 전주천 1호기',
        '전주천(완산구)': '전주시 전주천(완산구) 1호기',
        '인재개발원': '인재개발원 1호기',
        '아주대 1': '아주대학교 1호기',
        '아주대 2': '아주대학교 2호기',
        '서강대': '서강대학교 1호기',
        '광교 풍경채': ['광교 풍경채 1호기', '광교풍경채(대체 기체) 1호기'],
        '동백SK': '동백SK아펠바움 1차 1호기',
        '구리 롯데캐슬': '구리역 롯데캐슬 시그니처 1호기',
        '동대문구 회기동': '동대문구회기동 1호기(쉴드플러스)',
        '더샵남천': '더샵남천프레스티지 1호기',
        '장애인고용공단 1': '한국장애인고용공단 1호기',
        '장애인고용공단 2': '한국장애인고용공단 2호기',
        '양원LH': '서울 양원 LH 1단지 1호기',
        '한미반도체': '한미반도체 1호기',
        '순천향': '순천향대학교 1호기',
		'전주시 덕진구': '전주천(덕진구) 1호기',
		'수원센트럴 1': '수원센트럴 1호기',
		'수원센트럴 2': '수원센트럴 2호기',
    };

    // poi_text → { poi: 현재 POI명, act: 이동 중/도착/복귀 중, unit: 기체 전체 이름(있을 때) }
    //  예) "[사이트][기체] [명덕동 코스5]로 이동합니다."  → { poi:'명덕동 코스5', act:'이동 중' }
    //      "[[SK쉴더스] 순천향대학교][순천향대학교 1호기] 대기장소에 도착했어요." → { poi:'대기장소', act:'도착' }
    //      "(아직 POI 갱신 없음)" → { poi:'아직 POI 갱신 없음', act:'' }
    function patrolParsePoi(text) {
        const raw = (text || '').trim();
        if (!raw) return { poi: '', act: '', unit: '' };
        if (/^\(.*\)$/.test(raw)) return { poi: raw.slice(1, -1), act: '', unit: '' };

        // 앞쪽 최상위 [ ] 묶음 최대 3개 = 사이트 / 기체 / POI (중첩 괄호 대응)
        let i = 0;
        const groups = [];
        while (groups.length < 3) {
            while (i < raw.length && /\s/.test(raw[i])) i++;
            if (raw[i] !== '[') break;
            let depth = 0, j = i;
            for (; j < raw.length; j++) {
                if (raw[j] === '[') depth++;
                else if (raw[j] === ']' && --depth === 0) break;
            }
            if (j >= raw.length) break;
            groups.push(raw.slice(i + 1, j));
            i = j + 1;
        }
        const rest = raw.slice(i).trim();

        let poi, tail;
        if (groups.length >= 3) {
            poi = groups[2]; tail = rest;
        } else {   // [POI] 없이 "대기장소에 도착했어요." / "스테이션에 도착했어요." 형태
            const m = /^(.*?)(?:으로|로|에)?\s*(이동합니다|도착했습니다|도착했어요|복귀합니다)/.exec(rest);
            poi = m ? m[1].trim() : rest;
            tail = m ? m[2] : '';
        }
        let act = '';
        if (/이동/.test(tail)) act = '이동 중';
        else if (/도착/.test(tail)) act = '도착';
        else if (/복귀/.test(tail)) act = '복귀 중';
        return { poi: poi.replace(/[.\s]+$/, ''), act, unit: groups[1] || '' };   // unit = 메시지의 [기체 전체 이름]
    }

    // "HH:MM(:SS)" → 하루 중 분 (잘못된 값이면 null)
    function patrolHm(str) {
        const m = /^(\d{1,2}):(\d{2})/.exec(str || '');
        return m ? (+m[1]) * 60 + (+m[2]) : null;
    }
    // 순찰 시작 후 경과 분: 기준 시각(피드 게시 시각) - 시작 시각. 자정을 넘겨도 맞도록 24시간 순환 처리
    function patrolAgeMin(startHhmm, refMin) {
        const st = patrolHm(startHhmm);
        if (st === null || refMin === null) return null;
        let age = (refMin - st + 1440) % 1440;
        if (age > 720) age -= 1440;   // 기준 시각보다 살짝 뒤(시계 오차)로 찍힌 값은 "방금 시작"으로 취급
        return age;
    }

    // records → 표시용 카드: 이상(anomaly) 먼저(오래 멈춘 순), 이상 없는 기체는 순찰 시작이 최근인 순 (위가 최신)
    function buildPatrolCards(records, refMin = null, extraCards = []) {
        const seen = new Set();
        return (records || [])
            .filter(r => r && (r.status === 'ongoing' || r.status === 'anomaly'))
            .filter(r => {   // 완전히 동일한 레코드만 중복 제거 (짧은 이름이 같은 다른 기체는 그대로 둠)
                const k = [r.robot, r.start_hhmm, r.poi_text].join('|');
                if (seen.has(k)) return false;
                seen.add(k);
                return true;
            })
            .map(r => {
                const p = patrolParsePoi(r.poi_text);
                const stale = Number.isFinite(r.stale_min) ? r.stale_min : 0;
                const limit = Number.isFinite(r.limit_min) ? r.limit_min : undefined;   // Worker 가 판정에 쓴 허용 시간(분)
                const anomaly = r.status === 'anomaly';                                  // 판정은 Worker 것을 그대로 (기준이 한 곳)

                return {
                    robot: r.robot || '(이름 없음)',
                    staff: Array.isArray(r.staff_list) ? r.staff_list : [],
                    anomaly, stale,
                    lap: Number.isFinite(r.lap) ? r.lap : null, lapTotal: Number.isFinite(r.lap_total) ? r.lap_total : null,   // 바퀴수 (Worker 의 lap / lap_total)
                    poi: p.poi || r.poi_text || '-',
                    act: p.act,
                    unit: p.unit,
                    full: r.robot_full || '',   // NCC 기체명(전체) — Worker 가 내려줌
                    start: r.start_hhmm || '',   // 순찰 시작 시각 (Worker 의 start_hhmm)
                    age: patrolAgeMin(r.start_hhmm, refMin),   // 시작 후 경과 분 (작을수록 최근)
                    tip: `${r.robot} | 시작 ${r.start_hhmm || '-'} | ${r.poi_text || ''}` + (limit !== undefined ? ` | 허용 ${limit}분` : '') + ' | 클릭: 기체 정보',
                };
            })
            .concat(extraCards)   // 장기 순찰 기체 카드(피드에 없어서 보드가 대신 만든 것)도 같은 기준으로 정렬
            .sort((a, b) => {
                if (a.anomaly !== b.anomaly) return b.anomaly - a.anomaly;
                if (a.anomaly) return (b.stale - a.stale) || a.robot.localeCompare(b.robot, 'ko', { numeric: true });
                // 이상 없음: 최근에 시작한 순찰이 위. 시작 시각 정보가 없는 카드는 맨 아래
                const aa = a.age ?? Infinity, bb = b.age ?? Infinity;
                if (aa !== bb) return aa - bb;
                // 기준 시각을 모를 때(피드에 updated_at 없음)는 시각 문자열 내림차순
                if (a.age === null && b.age === null && a.start !== b.start) return b.start.localeCompare(a.start);
                return a.robot.localeCompare(b.robot, 'ko', { numeric: true });
            });
    }

    // ── 카드 → NCC 기체(DB) 매칭 ─────────────────────────────────────
    const normName = n => String(n || '').normalize('NFKC').replace(/\s+/g, ' ').trim();   // 전각 '１호기' 등도 같게 취급

    function findPatrolRobot(c) {
        const byName = new Map(DB.map(r => [normName(r.name), r]));
        // 1) Worker 가 내려준 기체 전체 이름 (가장 정확)
        for (const name of [c.full, c.unit]) {   // 2) 없으면 POI 메시지 속 [기체 전체 이름]
            if (!name) continue;
            const hit = byName.get(normName(name));
            if (hit) return hit;
        }
        // 3) (호환) 하드코딩 표: 간소화명 → 전체 기체명
        const found = [].concat(PATROL_FULL_NAMES[c.robot] || []).map(f => byName.get(normName(f))).filter(Boolean);
        if (found.length <= 1) return found[0] || null;
        return found.find(r => r.status === 'patrolling') || found[0];   // 후보가 여럿이면 순찰 중인 기체 우선
    }

    function renderPatrolCards(cards) {
        const body = document.getElementById('bb-mm-body');
        if (!body) return;
        const mk = (tag, cls, text) => {
            const el = document.createElement(tag);
            el.className = cls;
            if (text !== undefined) el.textContent = text;
            return el;
        };
        const frag = document.createDocumentFragment();
        cards.forEach(c => {
            const el = mk('div', 'bb-mm-card' + (c.anomaly ? ' anomaly' : ''));
            el.title = c.tip;
            el.dataset.full = c.full || '';   // [admin] NCC 기체명(전체) — 무선충전 점검에서 '순찰 중' 기체를 가려내는 데 사용

            // 1줄: 기체명 · 순찰 중 ··· 요원
            const l1 = mk('div', 'bb-mm-l1');
            const st = mk('span', 'bb-mm-st');
            st.append(mk('span', 'bb-mm-dot'), document.createTextNode('순찰 중'));
            l1.append(
                mk('span', 'bb-mm-name', c.robot),
                st,
                ...(c.start ? [mk('span', 'bb-mm-since', `${c.start}부터`)] : []),   // 예: 22:35부터 (순찰 중 옆)
                ...((c.lap && c.lapTotal) ? [mk('span', 'bb-mm-lap', `${c.lap}/${c.lapTotal} 바퀴`)] : []),   // 예: 6/21 바퀴
                mk('span', 'bb-mm-staff', c.staff.length ? c.staff.join('·') : (c.carried ? '담당 미표기' : '담당 없음'))
            );

            // 2줄: 현재 POI ··· N분째 POI 미갱신(이상일 때만, 우측)
            const l2 = mk('div', 'bb-mm-l2');
            l2.append(mk('span', 'bb-mm-poi', c.poi));
            if (c.act) l2.append(mk('span', 'bb-mm-act', c.act));
            if (c.anomaly) l2.append(mk('span', 'bb-mm-stale', `${c.stale}분째 POI 미갱신`));

            el.append(l1, l2);
            frag.appendChild(el);
        });
        body.replaceChildren(frag);   // 카드가 없으면 body 가 비어 빈 상태 문구(:empty)가 자동 표시됨
    }

    let _patrolStatus = { text: '불러오는 중…', warn: false };
    let _patrolFlashTimer = null;
    function paintPatrolStatus(text, warn) {
        const sub = document.getElementById('bb-mm-sub');
        if (sub) { sub.textContent = text; sub.classList.toggle('warn', !!warn); }
    }
    function setPatrolStatus(text, warn) {
        _patrolStatus = { text, warn: !!warn };
        if (!_patrolFlashTimer) paintPatrolStatus(text, warn);   // 안내 문구가 떠 있는 동안은 끝난 뒤 최신 상태로 복구
    }
    function flashPatrolNotice(msg) {   // 잠깐(3초) 보였다가 원래 상태 문구로 복구
        paintPatrolStatus(msg, true);
        clearTimeout(_patrolFlashTimer);
        _patrolFlashTimer = setTimeout(() => {
            _patrolFlashTimer = null;
            paintPatrolStatus(_patrolStatus.text, _patrolStatus.warn);
        }, 3000);
    }
    function setPatrolTitle(count) {
        const t = document.getElementById('bb-mm-title');
        if (!t) return;
        t.textContent = '';
        const n = document.createElement('span');
        n.className = 'bb-mm-count';   // 대수만 빨간색
        n.textContent = `${count}대`;
        t.append('다중 모니터링 기체 ', n);
    }

    // 피드에 기록이 없는데 NCC 상태가 '순찰 중'인 장기 순찰 기체 → 대신 유지하는 카드 (POI 미표기)
    function buildLongPatrolCards(records, refMin) {
        const out = [];
        for (const [full, shortName] of Object.entries(PATROL_LONG_UNITS)) {
            const key = normName(full);
            // Worker 가 이 기체의 기록(진행/완료/오배정 무엇이든)을 갖고 있으면 그쪽이 기준. 3시간이 지나 기록 자체가 없을 때만 대신 유지.
            if ((records || []).some(r => r && normName(r.robot_full) === key)) continue;
            const rb = DB.find(r => normName(r.name) === key);
            if (!rb || rb.status !== 'patrolling') continue;   // NCC 가 순찰 중으로 알려 줄 때만
            const k = _patrolKeep[full];
            const keep = (k && Date.now() - k.seenAt < PATROL_KEEP_MAX_MS) ? k : null;   // 피드에서 마지막으로 본 시작 시각·담당자
            const start = (keep && keep.start) || '';
            out.push({
                robot: shortName,
                staff: (keep && Array.isArray(keep.staff)) ? keep.staff : [],
                anomaly: false, stale: 0,
                poi: '미표기', act: '', unit: '',
                full,
                start,
                age: patrolAgeMin(start, refMin),
                carried: true,
                tip: `${shortName} | 순찰 3시간 초과 — NCC 상태가 순찰 중이라 카드 유지, POI 미표기 | 클릭: 기체 정보`,
            });
        }
        return out;
    }

    // 피드에 있는 장기 순찰 기체의 시작 시각·담당자를 기억해 둔다 (3시간이 지나 피드에서 사라진 뒤 카드에 이어서 표시)
    function rememberLongPatrol(cards) {
        let changed = false;
        for (const full of Object.keys(PATROL_LONG_UNITS)) {
            const c = cards.find(x => !x.carried && normName(x.full) === normName(full));
            if (!c) continue;
            const prev = _patrolKeep[full];
            if (!prev || prev.start !== c.start || JSON.stringify(prev.staff) !== JSON.stringify(c.staff)) changed = true;
            _patrolKeep[full] = { start: c.start, staff: c.staff, seenAt: Date.now() };   // seenAt 은 메모리에서는 매번 갱신
        }
        if (changed || (Object.keys(_patrolKeep).length && Date.now() - _patrolKeepSavedAt > 5 * 60 * 1000)) {   // 저장은 바뀔 때 + 5분에 한 번
            _patrolKeepSavedAt = Date.now();
            try { localStorage.setItem(PATROL_KEEP_LS, JSON.stringify(_patrolKeep)); } catch {}
        }
    }

    // 마지막으로 받은 피드 + 현재 NCC 상태(DB) → 카드 목록/카운트/미갱신 표시를 다시 계산해 그린다.
    // (피드는 30초마다, NCC 상태는 2분마다 갱신되므로 둘 중 어느 쪽이 바뀌어도 이 함수로 다시 판단)
    function rebuildPatrolView() {
        if (!_patrolFeed) return;
        const refMin = patrolHm(_patrolFeed.updated_at);   // 기준 = Worker 가 게시한 시각(KST)
        let longCards = [];
        try { longCards = buildLongPatrolCards(_patrolFeed.records, refMin); }
        catch (e) { console.warn('[BB] 장기 순찰 카드 계산 실패:', e.message); }
        const cards = buildPatrolCards(_patrolFeed.records, refMin, longCards);
        try { rememberLongPatrol(cards); } catch {}
        const anomalies = cards.filter(c => c.anomaly);
        _patrolAnomaly = { n: anomalies.length, max: anomalies.reduce((m, c) => Math.max(m, c.stale || 0), 0) };
        syncAttBackAlert();   // 이석 화면에 가 있어도 다중의 미갱신을 놓치지 않도록
        const sig = JSON.stringify(cards);
        if (sig !== _patrolSig) {   // 바뀐 게 없으면 다시 그리지 않음 (점멸 애니메이션/스크롤 유지)
            _patrolSig = sig;
            renderPatrolCards(cards);
        }
        setPatrolTitle(cards.length);
    }

    function refreshPatrolLive() { return Promise.resolve(); }   // [admin] 수신 없음 (board 의 호출부와 호환용 빈 함수)
    _patrolReady = true;

    // ============================================================
    // SECTION 17. 이석/착석 현황 — 다중 모니터링 영역과 좌우 슬라이드 전환 (awayboard 이식)
    //  - 데이터: multimonitoring.vercel.app/api (Slack → 서버가 1분마다 수집·정리한 결과). NCC API(2분)/다중 모니터링(30초)과 완전히 별개.
    //  - 이석 화면이 실제로 보일 때만 30초마다 조회 (다중 화면이거나 보드가 닫혀 있거나 탭이 가려져 있으면 요청 없음)
    //  - 확인사항 판정 / 카드 색상 레벨(lv) / 카드 순서(근무 시작 시각순)는 서버가 계산해서 내려줌 → 여기서는 표시만 한다.
    //    (판정 기준을 이 파일에 또 두면 서버와 어긋남 — 기준은 서버 lib/attendance-core.js 한 곳)
    //  - 새로고침하면 항상 다중 화면이 기본 (전환 상태를 저장하지 않음)
    // ============================================================
    var _ivAlertHook = null;   // SECTION 18 이 등록하는 '다중 »' 버튼 점멸 동기화 함수
    var _attReady = false;   // SECTION 17 초기화가 끝난 뒤 true (openBoard 가 로딩 중에 먼저 호출되므로 var 로 선언 — _patrolReady 와 같은 방식)
    const ATT_API = 'https://multimonitoring.vercel.app/api';
    const ATT_REFRESH_MS = 30 * 1000;   // 서버는 1분 간격으로 수집 → 30초마다 확인해 새 데이터를 최대 30초 안에 반영
    const ATT_STALE_MIN = 15;           // 서버 갱신 시각(heartbeat 10분)이 이보다 오래되면 '수집 지연' 경고
    const ATT_QUIET = [3 * 60, 8 * 60]; // cron-job.org 에서 수집을 멈추는 시간대(KST 03:00~08:00) — 크론 스케줄을 바꾸면 여기도 맞출 것. 이 시간대에는 '수집 지연' 경고를 내지 않음
    const ATT_VIOL_LABELS = ['15분 초과 이석', '착석 미기입', '메시지 편집됨', '출근 60분 이내 이석'];   // '착석 60분 이내 재이석'은 '자세히' 표와 마찬가지로 근무자 카드에서도 집계·표시하지 않음
    const ATT_EXCLUDE = ['차현모', '김용욱', '이연지', '정우솔'];
    // 관리자: 업무상 자리를 자주 비워 일반 근무자와 같은 기준으로 평가할 수 없음 → 근무자 카드/누적 통계 표에서 숨기고,
    // 이석 현황 제목 왼쪽의 동그란 버튼(안·박·신) / 누적 통계 검색창 옆 버튼으로만 본다. 순서 = 버튼 순서
    const ATT_MGRS = [{ ab: '안', name: '안혜림' }, { ab: '박', name: '박수연' }, { ab: '신', name: '신지섭' }];
    const attMgrOf = s => ATT_MGRS.find(m => (s.name || '').includes(m.name) || (s.dn || '').includes(m.name)) || null;

    let _attView = 'multi';   // 'multi' | 'att'
    let _attDate = null;      // null = 실시간, 'YYYY-MM-DD' = 과거 기록
    let _attLive = null;      // 마지막으로 받은 실시간 데이터
    let _attDay = null;       // { date, stats, msg } 과거 기록
    let _attFail = false, _attBusy = false, _attSig = null;
    let _attPopId = null, _attCalWhich = null, _attPlogKey = '';
    let _attPopAvgYm = null, _attPopAvgMap = null;   // 카드 팝업(실시간 이석 로그)의 미기입 보정용 — 이번 달 사람별 평균 캐시
    const _attMonthCache = {}, _attSchedCache = {}, _attDayCache = {}, _attSchedErr = {};

    const $att = id => document.getElementById(id);
    const attEl = (tag, cls, text) => {
        const el = document.createElement(tag);
        if (cls) el.className = cls;
        if (text !== undefined) el.textContent = text;
        return el;
    };
    const attPad = n => String(n).padStart(2, '0');
    const attKst = ms => new Date((ms === undefined ? Date.now() : ms) + 9 * 3600 * 1000);   // getUTC* 로 읽으면 KST
    const attYmd = d => d.getUTCFullYear() + '-' + attPad(d.getUTCMonth() + 1) + '-' + attPad(d.getUTCDate());
    const attHM = ms => { const d = attKst(ms); return attPad(d.getUTCHours()) + ':' + attPad(d.getUTCMinutes()); };
    const attKstMin = ms => { const d = attKst(ms); return d.getUTCHours() * 60 + d.getUTCMinutes() + d.getUTCSeconds() / 60; };
    function attAddDays(ymd, n) { const d = new Date(ymd + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return attYmd(d); }
    function attDur(sec) {
        if (sec === null || sec === undefined) return '-';
        const t = Math.round(sec);
        return Math.floor(t / 60) + '분 ' + (t % 60) + '초';
    }
    function attDurHM(sec) {   // 60분 미만 'N분 N초', 이상 'N시간 N분'
        if (sec === null || sec === undefined) return '-';
        const m = Math.floor(sec / 60);
        return m < 60 ? attDur(sec) : (Math.floor(m / 60) + '시간 ' + (m % 60) + '분');
    }
    function attOnShift(shift, minOfDay) {   // shift = [시작분, 종료분] (자정 넘김 처리). 근무시간을 모르면 근무 중으로 취급
        if (!shift) return true;
        const s = shift[0], e = shift[1];
        if (s === e) return true;
        return s < e ? (minOfDay >= s && minOfDay < e) : (minOfDay >= s || minOfDay < e);
    }
    // 실시간 스레드 날짜 (서버가 내려준 date 우선, 아직 없으면 05:00 기준으로 추정)
    const attLiveDate = () => (_attLive && _attLive.date) || attYmd(attKst(Date.now() - 5 * 3600 * 1000));
    // [이전달, 이번달] = 'YYYY-MM' 2개 — 조회 가능한 달은 항상 이 두 개뿐
    function attMonths() {
        const p = attLiveDate().split('-').map(Number);
        const prev = new Date(Date.UTC(p[0], p[1] - 2, 1));
        return [prev.getUTCFullYear() + '-' + attPad(prev.getUTCMonth() + 1), p[0] + '-' + attPad(p[1])];
    }

    /* ───────── 화면 전환 ───────── */
    function attSetView(v) {
        _attView = v;
        $att('bb-mm-track').classList.toggle('att', v === 'att');
        if (v === 'att') { attRender(); if (!_attDate) attRefreshLive(); }
        else attCloseFloating();
    }
    function attCloseFloating() { attClosePop(); attCloseCal(); attCloseDetail(); attClosePlog(); window.__bbRuleClose?.(); window.__bbDelsClose?.(); }
    // 보드를 다시 열 때 (openBoard 에서 호출)
    function attOnOpen() { if (_attView === 'att' && !_attDate) attRefreshLive(); }

    // 다중 모니터링에 '미갱신' 이상이 하나라도 있으면 « 다중 버튼이 그 카드와 같은 색·점멸 (refreshPatrolLive 에서 호출)
    function syncAttBackAlert() {
        const b = $att('bb-att-back');
        if (!b) return;
        const a = _patrolAnomaly;
        b.classList.toggle('alert', a.n > 0);
        b.title = a.n > 0 ? `다중 모니터링 ${a.n}대 POI 미갱신 (최대 ${a.max}분째) — 클릭하면 다중 화면으로` : '다중 모니터링으로 돌아가기';
        if (_ivAlertHook) _ivAlertHook();
    }

    /* ───────── 데이터 로드 ───────── */
    async function attFetchJson(url, ms = 15000) {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), ms);
        try {
            const res = await fetch(url, { signal: ctrl.signal });
            if (res.status === 404) return { _404: true };
            if (!res.ok) throw new Error('HTTP ' + res.status);
            return await res.json();
        } finally { clearTimeout(timer); }
    }

    /* ── 요약(summary) 파일 — 이석: no_limit/attendance/_summary/YYYY-MM.json (api/attendance-data?action=summary) ──
          지난(확정된) 날짜의 이석 기록을 월 파일 하나로 받는다. 날짜별 항목: { none:1 } | { s:(합산 통계용 이석 요약), st:(그날 stats 중 이석 화면이 쓰는 필드만) }
          파일이 없거나 형식이 다르면 null → 각 화면이 예전처럼 날짜별 archive 로 받는다 */
    let _attSumC = {};
    function attSumDoc(ym, fresh) {
        const c = _attSumC[ym]; if (c && !fresh && Date.now() - c.at < 10 * 60000) return c.p;
        const p = attFetchJson(ATT_API + '/attendance-data?action=summary&ym=' + ym).then(x => (x && !x._404 && x.v === 1 && x.days && typeof x.days === 'object') ? x : null).catch(() => null);
        _attSumC[ym] = { at: Date.now(), p }; return p;
    }
    const attSumReset = () => { _attSumC = {}; };
    // 하루 stats → 요약용 배열 [[이름, 표시이름, 근무[시작,끝], 이석횟수, 총이석초, [[이석, 착석, 소요초, 편집플래그(1=이석,2=착석)], …]], …]
    const attStToSum = stats => (stats || []).map(s => [s.name || '', s.dn || null, (Array.isArray(s.shift) && s.shift.length === 2) ? s.shift : null, s.awayCount || 0, Math.round(s.totalAwaySec || 0),
        (s.log || []).map(l => [l.away || null, l.back || null, typeof l.durationSec === 'number' ? l.durationSec : null, (l.awayEdited ? 1 : 0) | (l.backEdited ? 2 : 0)])]);
    // 요약용 배열 → archive 의 stats 와 같은 모양 (이석 누적통계·일자별 로그가 읽는 필드만)
    const attStFromSum = st => (st || []).map(a => ({ name: a[0], dn: a[1] || undefined, shift: a[2] || undefined, awayCount: a[3], totalAwaySec: a[4],
        log: (a[5] || []).map(l => ({ away: l[0], back: l[1], durationSec: l[2], awayEdited: !!(l[3] & 1), backEdited: !!(l[3] & 2) })) }));

    async function attRefreshLive() {
        if (_attBusy) return;
        _attBusy = true;
        try {
            const data = await attFetchJson(ATT_API + '/attendance');
            if (!data || !Array.isArray(data.stats)) throw new Error('데이터 형식 오류');
            data.stats = data.stats.filter(s => !ATT_EXCLUDE.some(n => (s.name || '').includes(n)));
            _attLive = data; _attLive._at = Date.now(); _attFail = false;
        } catch (e) {
            console.warn('[BB] 이석 현황 갱신 실패:', e.message);
            _attFail = true;
        } finally { _attBusy = false; }
        if (_attView === 'att' && !_attDate) attRender();
    }

    async function attLoadDay(ds) {
        const hit = _attDayCache[ds];
        if (hit && Date.now() - hit.at < (ds >= attAddDays(attLiveDate(), -2) ? 5 * 60000 : 3600000)) { _attDay = hit.v; attRender(); return; }
        _attDay = { date: ds, stats: null, msg: '불러오는 중…' };
        attRender();
        try {
            const d = await attFetchJson(ATT_API + '/attendance-data?action=archive&date=' + ds);
            if (_attDate !== ds) return;   // 그 사이 다른 날짜/실시간으로 바뀜
            _attDay = d._404 ? { date: ds, stats: [], msg: '이 날짜의 기록이 없습니다' } : { date: ds, stats: d.stats || [], msg: '' };
            _attDayCache[ds] = { at: Date.now(), v: _attDay };
        } catch (e) {
            console.warn('[BB] 이석 기록 조회 실패:', e.message);
            if (_attDate !== ds) return;
            _attDay = { date: ds, stats: null, msg: '⚠ 불러오기 실패 — 날짜를 다시 선택해 주세요', warn: true };
        }
        attRender();
    }

    async function attGetDates(ym) {   // 그 달에 기록(일별 json)이 있는 날짜 목록 (5분 캐시)
        const c = _attMonthCache['d' + ym];
        if (c && Date.now() - c.at < 5 * 60000) return c.v;
        const d = await attFetchJson(ATT_API + '/attendance-data?action=dates&ym=' + ym);
        const v = (d && Array.isArray(d.dates)) ? d.dates : [];
        _attMonthCache['d' + ym] = { at: Date.now(), v };
        return v;
    }
    async function attGetSchedule(ym) {   // 스케줄(근무일수 계산용, 1시간 캐시). 실패하면 null → 근무일수는 '기록이 있는 날'로 대체
        const c = _attSchedCache[ym];
        if (c && Date.now() - c.at < (c.v ? 3600000 : 5 * 60000)) return c.v;
        let v = null, err = '';
        const url = ATT_API + '/schedule?ym=' + ym;
        try {
            const d = await attFetchJson(url);
            if (d && d._404) err = '404 (경로 없음)';
            else if (!d || !Array.isArray(d.staff)) err = '응답에 staff 목록이 없음';
            else v = d;
        } catch (e) { err = e.message; }   // 'Failed to fetch' = 대부분 CORS 차단(응답에 Access-Control-Allow-Origin 없음) 또는 네트워크 오류
        if (!v) console.warn('[BB] 스케줄 조회 실패:', url, '→', err);
        _attSchedErr[ym] = err;
        _attSchedCache[ym] = { at: Date.now(), v };
        return v;
    }

    /* ───────── 카드 화면 ───────── */
    const attStatsRaw = () => _attDate ? (_attDay && _attDay.date === _attDate ? _attDay.stats : null) : (_attLive ? _attLive.stats : null);
    const attStats = () => { const a = attStatsRaw(); return Array.isArray(a) ? a.filter(s => !BBADM.hidden(s.name) && !BBADM.hidden(s.dn)) : a; };   // 관리자는 이석 현황 어디에도 표시하지 않음
    const attViol = s => s.v || [0, 0, 0, 0, 0];

    function attRender() {
        const live = !_attDate, stats = attStats(), now = Date.now(), nowMin = attKstMin(now);

        // 제목: 이석/착석 현황 (금일 날짜) - 현재 이석 ##명
        const ds = live ? attLiveDate() : _attDate, dp = ds.split('-').map(Number);
        const title = $att('bb-att-title');
        title.textContent = '이석 현황 (' + dp[1] + '/' + dp[2] + ')';
        if (live && stats) {
            const awayN = stats.filter(s => !attMgrOf(s) && s.lastStatus === '이석' && attOnShift(s.shift, nowMin)).length;   // 관리자는 현재 이석 인원 수에서 제외
            title.append(attEl('span', 'sep', ' - '), '현재 이석 ', attEl('span', 'n', awayN + '명'));
        } else if (!live) {
            title.append(attEl('span', 'sep', ' - '), attEl('span', 'past', '과거 기록'));
        }

        // 관리자 버튼(안·박·신)은 더 이상 표시하지 않음 — 예전 버튼이 남아 있으면 정리만
        $att('bb-att-r2').querySelectorAll('.bb-att-mgs').forEach(n => n.remove());

        // 2번째 줄: 이전달/이번달 버튼 (자동 반영), 과거 조회 중이면 '오늘로'
        $att('bb-att-today').classList.toggle('on', live);
        $att('bb-att-cal-btn').classList.toggle('on', !live);

        // 상태 문구
        const st = $att('bb-att-stat');
        let text = '', warn = false;
        if (live) {
            if (!_attLive) { text = _attFail ? '⚠ 불러오기 실패' : '불러오는 중…'; warn = _attFail; }
            else {
                const upd = Date.parse(_attLive.updated || ''), nm = attKstMin(now), quiet = nm >= ATT_QUIET[0] && nm < ATT_QUIET[1];
                if (quiet && !_attFail) { text = '야간 수집 중지 (03~09시) — 09시에 이어서 반영됩니다'; }
                else if (_attFail) { text = '⚠ 불러오기 실패 · 마지막 ' + attHM(_attLive._at) + ' 기준'; warn = true; }
                else if (Number.isFinite(upd) && (now - upd) / 60000 > ATT_STALE_MIN) { text = '⚠ 수집 지연 · 서버 마지막 갱신 ' + attHM(upd); warn = true; }
                else text = attHM(_attLive._at) + ' 기준';
            }
        }
        st.title = text;   // 전체 문구는 툴팁으로 — 화면에는 좁은 자리에 맞게 짧게
        st.textContent = text.startsWith('야간 수집 중지') ? '야간 중지' : (warn ? '⚠ ' + (((text.match(/\d{2}:\d{2}/) || [])[0]) ? (text.match(/\d{2}:\d{2}/)[0] + ' 기준') : '실패') : text);
        st.classList.toggle('warn', warn);

        // 카드 (한 행에 3명, 서버가 근무 시작 시각순으로 정렬해서 내려줌)
        const body = $att('bb-att-body');
        if (!stats) {
            const m = live ? (_attFail ? '⚠ 이석 현황을 불러오지 못했습니다' : '불러오는 중…') : ((_attDay && _attDay.msg) || '불러오는 중…');
            body.replaceChildren(attEl('div', 'bb-att-msg' + ((live ? _attFail : (_attDay && _attDay.warn)) ? ' warn' : ''), m));
            attClosePop();
            return;
        }
        const regular = stats.filter(s => !attMgrOf(s) && !BBRESIGN.hidden(s.dn || s.name) && !BBRESIGN.hidden(s.name));   // 관리자는 카드를 만들지 않음 (제목 옆 버튼으로)
        if (!regular.length) {
            body.replaceChildren(attEl('div', 'bb-att-msg', live ? '아직 이석 기록이 없습니다' : ((_attDay && _attDay.msg) || '기록이 없습니다')));
            attClosePop();
            return;
        }
        const frag = document.createDocumentFragment();
        regular.forEach(s => {
            const v = attViol(s), n = v.slice(0, ATT_VIOL_LABELS.length).filter(x => x > 0).length;   // 재이석60분내(v[4])는 더 이상 세지 않음
            const off = live && !attOnShift(s.shift, nowMin);
            const away = live && !off && s.lastStatus === '이석';
            const el = attEl('div', 'bb-att-card' + (off ? ' off' : '') + (away ? ' away' : '') + (s.userId === _attPopId ? ' sel' : ''));
            el.dataset.uid = s.userId;
            el.title = `${s.dn || s.name}${s.label ? ' (' + s.label + ')' : ''} · 이석 ${s.awayCount}회 · ${attDur(s.totalAwaySec)} · 확인사항 ${n}개` + (away ? ' · 이석 중' : '') + (off ? ' · 퇴근' : '');
            const l1 = attEl('div', 'bb-att-l1');
            l1.append(BBRESIGN.fill(attEl('span', 'bb-att-name'), s.dn || s.name), attEl('span', 'bb-att-cnt', s.awayCount + '회'));
            const vLv = n === 0 ? 'v0' : n <= 2 ? 'v1' : n === 3 ? 'v2' : 'v3';   // 0개=연두 · 1~2개=연노랑 · 3개=연주황 · 4~5개=연빨강
            el.append(l1, attEl('div', 'bb-att-tot', attDur(s.totalAwaySec)), attEl('div', 'bb-att-vbar ' + vLv));
            frag.appendChild(el);
        });
        body.replaceChildren(frag);
        if (_attPopId) attRenderPop(true);   // 열려 있는 이석 로그도 최신 값으로 (확인사항 실시간 반영)
    }

    /* ───────── 카드 클릭 → 이석 로그 ───────── */
    function attClosePop() {
        _attPopId = null;
        $att('bb-att-pop').classList.remove('open');
        document.querySelectorAll('.bb-att-card.sel, .bb-att-mg.sel').forEach(c => c.classList.remove('sel'));
    }
    function attTogglePop(uid) {
        if (_attPopId === uid) { attClosePop(); return; }
        attCloseCal();
        _attPopId = uid;
        document.querySelectorAll('.bb-att-card.sel, .bb-att-mg.sel').forEach(c => c.classList.remove('sel'));
        const card = document.querySelector('.bb-att-card[data-uid="' + uid + '"], .bb-att-mg[data-uid="' + uid + '"]');
        if (card) card.classList.add('sel');
        attRenderPop(true);
    }
    async function attRefreshPopAvgCache(ym) {   // 카드 팝업용 이번 달 사람별 평균 캐시 — 실패해도 조용히 넘어가고 다음 주기(2분마다)에 재시도
        try {
            const doc = await attGetDayLogs(ym);
            _attPopAvgYm = ym; _attPopAvgMap = attAvgByName(doc);
            if (_attPopId) attRenderPop(false);   // 캐시가 갱신됐으니 열려 있는 팝업을 최신 값으로 (위치는 그대로 유지)
        } catch (e) { /* 다음 주기에 재시도 */ }
    }
    function attRenderPop(place) {
        const stats = attStats(), s = stats && stats.find(x => x.userId === _attPopId);
        if (!s) { attClosePop(); return; }
        const pop = $att('bb-att-pop'), live = !_attDate, v = attViol(s);

        const hd = attEl('div', 'bb-att-ph');
        const x = attEl('div', 'x', '✕'); x.addEventListener('click', attClosePop);
        hd.append(BBRESIGN.fill(attEl('b', ''), s.dn || s.name), attEl('span', '', s.label || ''), x);

        const vs = attEl('div', 'bb-att-vs');
        ATT_VIOL_LABELS.forEach((label, i) => {
            const hit = v[i] > 0;
            vs.appendChild(attEl('div', hit ? 'hit' : 'ok', (hit ? '⚠️ ' : '✅ ') + label + (hit ? (v[i] > 1 ? ' ×' + v[i] : '') : ' 없음')));
        });

        // 미기입 보정: (a)퇴근 (b)뒤에 다른 기록 있음 (c)휴게시간 돌입 — 셋 중 하나면 확정. 과거 날짜는 항상 확정으로 봄
        const nowMin = attKstMin(Date.now()), dt = live ? attLiveDate() : _attDate;
        const ym = dt.slice(0, 7);
        if (_attPopAvgYm !== ym) attRefreshPopAvgCache(ym);   // 아직 이 달 캐시가 없으면 백그라운드로 받아옴 (도착하면 알아서 다시 그림)
        const avgSec = _attPopAvgYm === ym && _attPopAvgMap ? (_attPopAvgMap[s.dn || s.name] ?? null) : null;
        const tupleLog = (s.log || []).map(l => [l.away, l.back]);

        const log = s.log || [];
        let body;
        if (!log.length) body = attEl('div', 'bb-att-msg', '기록 없음');
        else {
            body = attEl('table', 'bb-att-lt');
            const hr = body.createTHead().insertRow();
            ['#', '이석', '착석', '소요시간'].forEach(h => hr.appendChild(attEl('th', '', h)));
            const tb = body.createTBody();
            log.forEach((l, i) => {
                const tr = tb.insertRow();
                tr.appendChild(attEl('td', 'seq', String(i + 1)));
                tr.appendChild(attEl('td', '', l.away || '-'));
                const confirmed = !l.back && l.away && attEntryConfirmed(dt, i, tupleLog, s.dn || s.name, s.shift, attLiveDate(), nowMin);
                const isLiveOngoing = live && l.away && !l.back && i === log.length - 1 && s.lastStatus === '이석' && !confirmed;   // 확정되기 전까지만 '진행중' 카운트 표시
                const canEstimate = confirmed && avgSec != null;
                const tdB = attEl('td', '');
                if (l.back) { tdB.append(l.back); if (l.durationSec === 0) tdB.appendChild(attEl('span', 'tag', '동시기입')); }
                else if (canEstimate) tdB.appendChild(attEl('span', 'no est', '미기입'));
                else tdB.appendChild(attEl('span', 'no', '미기입'));
                if (l.awayEdited || l.backEdited) tdB.appendChild(attEl('span', 'tag ed', '편집됨'));
                tr.appendChild(tdB);
                const tdD = attEl('td', '');
                if (isLiveOngoing) {   // 지금 이석 중인 마지막 줄 → 경과 시간
                    const p = l.away.split(':'), a = (+p[0]) * 60 + (+p[1]) + (+p[2]) / 60;
                    let d = attKstMin(Date.now()) - a; if (d < 0) d += 1440;
                    tdD.appendChild(attEl('span', 'ing', Math.round(d) + '분째'));
                    tdD.append(attDur(l.durationSec));
                } else if (canEstimate) {
                    tdD.append(attDur(avgSec) + ' 평균값'); tdD.className = 'est';
                } else {
                    tdD.append(attDur(l.durationSec));
                }
                if (typeof l.durationSec === 'number' && l.durationSec >= 900) tdD.className = 'long';
                tr.appendChild(tdD);
            });
        }
        pop.replaceChildren(hd, vs, body);
        pop.classList.add('open');
        if (place) attPlacePop();
    }
    // 창은 다중 영역 '왼쪽'에 띄워 카드(오른쪽)를 가리지 않는다. 줌(scale)이 걸려 있어도 화면 좌표로 계산.
    function attPlacePop() {
        const pop = $att('bb-att-pop'), card = document.querySelector('.bb-att-card.sel, .bb-att-mg.sel'), box = $att('bb-mm-page-att');   // [UI 개편] 이석 그리드 자신의 왼쪽
        if (!card || !box) return;
        const cr = card.getBoundingClientRect(), br = box.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight;
        let left = br.right + 10;   // [admin] 그리드가 왼쪽 절반에 있으므로 팝업은 오른쪽 우선
        if (left + w > window.innerWidth - 8) left = br.left - w - 10;
        pop.style.left = Math.max(8, left) + 'px';
        pop.style.top = Math.max(8, Math.min(cr.top, window.innerHeight - h - 8)) + 'px';
    }

    /* ───────── 이전달/이번달 날짜 선택 (미니 달력) ───────── */
    function attCloseCal() { _attCalWhich = null; $att('bb-att-cal').classList.remove('open'); }
    let _attCalYm = null;
    async function attOpenCal() {
        if (_attCalWhich) { attCloseCal(); return; }
        attClosePop();
        _attCalWhich = 'cal';
        const months = attMonths(), cur = (_attDate || attLiveDate()).slice(0, 7);
        await attShowCal(months.includes(cur) ? cur : months[1]);
    }
    async function attShowCal(ym) {
        _attCalYm = ym;
        attRenderCal(ym, null);
        let dates; try { dates = await attGetDates(ym); } catch (e) { dates = 'fail'; }
        if (_attCalWhich && _attCalYm === ym) attRenderCal(ym, dates);
    }
    // dates = 기록 있는 날짜 배열 | null(불러오는 중) | 'fail'(목록 조회 실패 → 지난 날짜는 모두 눌러볼 수 있게 함)
    function attRenderCal(ym, dates) {
        const cal = $att('bb-att-cal'), y = +ym.slice(0, 4), m = +ym.slice(5);
        const liveDate = attLiveDate(), selDate = _attDate || liveDate;
        const has = new Set(Array.isArray(dates) ? dates : []);
        const dow = new Date(Date.UTC(y, m - 1, 1)).getUTCDay(), dim = new Date(Date.UTC(y, m, 0)).getUTCDate();

        const grid = attEl('div', 'bb-att-cal-grid');
        ['일', '월', '화', '수', '목', '금', '토'].forEach(d => grid.appendChild(attEl('div', 'bb-att-dow', d)));
        for (let i = 0; i < dow; i++) grid.appendChild(attEl('div'));
        for (let d = 1; d <= dim; d++) {
            const ds = ym + '-' + attPad(d);
            // 조회 가능: 일별 기록(json)이 있는 날 + 오늘(실시간)
            const ok = has.has(ds) || ds === liveDate || (dates === 'fail' && ds < liveDate);
            const el = attEl('div', 'bb-att-day' + (ok ? ' has' : '') + (ds === liveDate ? ' today' : '') + (ds === selDate ? ' sel' : ''), String(d));
            if (ok) {
                if (ds !== liveDate) el.appendChild(attEl('span', 'dot'));
                el.addEventListener('click', () => attSelectDate(ds));
            }
            grid.appendChild(el);
        }
        const months = attMonths();
        const hd = attEl('div', 'bb-att-cal-h');
        const pv = attEl('button', '', '‹'), nx = attEl('button', '', '›');
        pv.type = nx.type = 'button';
        if (ym <= months[0]) pv.disabled = true; else pv.addEventListener('click', () => attShowCal(months[0]));
        if (ym >= months[1]) nx.disabled = true; else nx.addEventListener('click', () => attShowCal(months[1]));
        hd.append(pv, attEl('span', 't', y + '년 ' + m + '월'), nx);
        cal.replaceChildren(hd, grid);
        cal.classList.add('open');
    }
    function attSelectDate(ds) {
        attCloseCal(); attClosePop();
        if (ds === attLiveDate()) { attGoToday(); return; }
        _attDate = ds;
        attLoadDay(ds);
    }
    function attGoToday() {
        _attDate = null; _attDay = null;
        attCloseCal(); attClosePop();
        attRender();
        attRefreshLive();
    }

    /* ───────── 근무 판정·휴게시간 공용 ───────── */
    const attIsPresent = d => !!d && (d.present || (d.raw || '').toUpperCase().includes('OT'));   // OT 는 실제 출근으로 간주
    function attWorkShiftMin(entry) {   // 스케줄의 workTime('09:00~18:00')을 [시작분,종료분]으로
        const m = entry && (entry.workTime || '').match(/(\d{2}):(\d{2})~(\d{2}):(\d{2})/);
        return m ? [(+m[1]) * 60 + (+m[2]), (+m[3]) * 60 + (+m[4])] : null;
    }
    // 근무시간대별 휴게시간 [시작분,종료분] — [근무시작분, 근무종료분(자정 넘기면 0~1439)] 로 매칭
    const ATT_BREAK_TABLE = [
        [420, 960, 660, 720],     // 0700-1600 → 11:00-12:00
        [480, 1020, 720, 780],    // 0800-1700 → 12:00-13:00
        [540, 1080, 780, 840],    // 0900-1800 → 13:00-14:00
        [600, 1140, 840, 900],    // 1000-1900 → 14:00-15:00
        [660, 1200, 900, 960],    // 1100-2000 → 15:00-16:00
        [840, 1380, 1020, 1080],  // 1400-2300 → 17:00-18:00
        [900, 0, 1080, 1140],     // 1500-2400 → 18:00-19:00
        [1080, 180, 1320, 1380],  // 1800-0300 → 22:00-23:00
        [1140, 240, 1380, 1440],  // 1900-0400 → 23:00-00:00
        [1200, 300, 1380, 1440],  // 2000-0500 → 23:00-00:00 (최정기 예외: 아래에서 22:00-23:00 로 대체)
        [1320, 420, 60, 120],     // 2200-0700 → 01:00-02:00
        [1410, 510, 120, 180],    // 2330-0830 → 02:00-03:00 (안대관 이석 로그상 02시대 이석 없음 → 01:00-02:00 에서 정정)
    ];
    function attBreakWindow(shiftMin, name) {
        if (!shiftMin) return null;
        if (name === '최정기' && shiftMin[0] === 1200 && shiftMin[1] === 300) return [1320, 1380];   // 2000-0500 근무자 중 최정기만 예외
        const row = ATT_BREAK_TABLE.find(r => r[0] === shiftMin[0] && r[1] === shiftMin[1]);
        return row ? [row[2], row[3]] : null;
    }
    const attElapsedSince = (min, base) => { const d = min - base; return d < 0 ? d + 1440 : d; }   // base(근무 시작) 기준으로 자정을 넘겨도 순서가 어긋나지 않게 환산
    // 미기입 보정 공용 헬퍼 (상세 로그 표 / 이름별 일자 로그 / 실시간 카드 팝업이 모두 같은 기준을 씀)
    //   daylogs 문서에서 사람별 '정상(이석+착석 모두 기록)' 평균 소요시간을 계산 — 10건을 넘어야 신뢰할 수 있다고 보고 그 전까지는 null(적용 안 함)
    function attAvgByName(doc) {
        const days = (doc && doc.days) || {}, agg = {};
        Object.keys(days).forEach(dt => Object.keys(days[dt]).forEach(name => {
            days[dt][name][2].forEach(e => {
                if (e[0] && e[1] && typeof e[2] === 'number') { const a = agg[name] || (agg[name] = { sum: 0, n: 0 }); a.sum += e[2]; a.n++; }
            });
        }));
        const out = {};
        Object.keys(agg).forEach(name => { out[name] = agg[name].n > 10 ? agg[name].sum / agg[name].n : null; });
        return out;
    }
    // 이 미기입 항목(entries[idx], 이석시각 entries[idx][0])이 '확정'됐는지 — 아래 셋 중 하나면 확정:
    //   (a) 퇴근함(근무시간 종료)  (b) 이 뒤에 다른 기록이 이어짐(= 이미 새 이석 메시지가 찍힘)  (c) 이석 이후 휴게시간이 시작됨
    // 지난 날짜(dt !== today)는 하루가 이미 마감된 것이므로 항상 확정으로 봄. shiftMin=[근무시작분,근무종료분] (모르면 null)
    function attEntryConfirmed(dt, idx, entries, name, shiftMin, today, nowMin) {
        if (dt !== today) return true;
        if (idx < entries.length - 1) return true;   // (b) 뒤에 다른 기록이 있음
        if (!attOnShift(shiftMin, nowMin)) return true;   // (a) 퇴근함
        const bw = attBreakWindow(shiftMin, name);   // (c) 휴게시간 자동 확정
        if (bw) {
            const p = (entries[idx][0] || '').split(':'), awayMin = (+p[0]) * 60 + (+p[1]) + (+p[2]) / 60;
            const base = shiftMin[0];
            if (attElapsedSince(awayMin, base) < attElapsedSince(bw[0], base) && attElapsedSince(nowMin, base) >= attElapsedSince(bw[0], base)) return true;
        }
        return false;   // 아직 미확정 — 보류
    }

    /* ───────── 누적 통계: 이석 시간대별 명단 (헤더의 '누적 통계' 버튼 → 큰 창) ─────────
       값 = 그 시간대(예: 09:00~10:00)에 이석해 있던 시간의 하루 평균(분) = 그 시간대 이석 분 합계 ÷ 그 시간대에 근무한 날 수.
       - 시간대에 걸친 이석은 시간대별로 나눠 담는다 (09:50~10:10 → 09시 10분 + 10시 10분).
       - 근무한 날 = 그날 기록이 있고(스케줄상 출근 또는 이석 기록 있음) 그 시간대 근무가 20분 이상인 날.
       - 휴게시간은 제외하지 않음(기록된 이석 그대로), 근무시간 밖은 잘라냄.
       - 착석 미기입(back 없음)은 옵션으로 그 사람의 평균 소요시간(정상 기록 10건 초과일 때만)으로 보정.
       데이터: 하루치 archive(action=archive) 를 그 달 날짜 수만큼 한꺼번에 받고 + 스케줄(/schedule?ym=). 한 번 받은 달은 이 화면을 닫았다 열어도 다시 받지 않음('새로고침' 으로만 다시). */
    const RS_DAY_START = 7 * 60;      // 근무일은 07:00 에 시작 (07:00 이전 시각은 다음날 새벽으로 본다)
    const RS_MIN_WORK_SLOT = 20;      // 한 시간대에서 근무한 분이 이보다 적으면 그 시간대는 계산하지 않음
    const RS_BAR_COLS = 3;            // 가로 막대 보기: 한 줄에 시간대 패널 3개
    const rsHh = h => attPad(h % 24);
    const rsToAbs = m => (m < RS_DAY_START ? m + 1440 : m);   // 하루 안의 분 → 근무일 기준 분(07:00 ~ 다음날 06:59 = 420 ~ 1859)
    const rsParseTod = s => { const m = /(\d{1,2}):(\d{2})(?::(\d{2}))?/.exec(s || ''); return m ? (+m[1]) * 60 + (+m[2]) + (+(m[3] || 0)) / 60 : null; };
    const rsOverlap = (a0, a1, b0, b1) => Math.max(0, Math.min(a1, b1) - Math.max(a0, b0));
    const rsIsMgr = n => ATT_MGRS.some(m => (n || '').includes(m.name));
    const rsIsExcl = n => ATT_EXCLUDE.some(m => (n || '').includes(m));
    const rsShiftOf = wt => { const m = /(\d{2}):(\d{2})~(\d{2}):(\d{2})/.exec(wt || ''); return m ? [(+m[1]) * 60 + +m[2], (+m[3]) * 60 + +m[4]] : null; };
    const rsDatesOf = ym => { const [y, m] = ym.split('-').map(Number), last = new Date(Date.UTC(y, m, 0)).getUTCDate(); return Array.from({ length: last }, (_, i) => ym + '-' + attPad(i + 1)); };
    let _rsRaw = null, _rsHl = null, _rsView = 'hbar', _rsSort = 'shift', _rsYm = null, _rsSeq = 0;
    const _rsCache = {};

    /* 카드 팝업(attEntryConfirmed)과 같은 규칙: 지난 날짜는 항상 확정. 오늘(실시간 날짜)은 ① 뒤에 다른 기록이 있거나 ② 퇴근했거나 ③ 이석 이후 휴게시간이 시작됐을 때만 확정 */
    function rsEntryConfirmed(dt, idx, log, name, shift) {
        if (dt !== attLiveDate()) return true;
        if (idx < log.length - 1) return true;
        const now = attKstMin(Date.now());
        if (!attOnShift(shift, now)) return true;
        const bw = attBreakWindow(shift, name);
        if (bw) {
            const am = rsParseTod(log[idx].away), base = shift[0];
            if (am != null && attElapsedSince(am, base) < attElapsedSince(bw[0], base) && attElapsedSince(now, base) >= attElapsedSince(bw[0], base)) return true;
        }
        return false;
    }
    /* raw = { ym, schedule: {staff:[...]}|null, archives: { 'YYYY-MM-DD': { stats:[...] } }, failed } */
    async function rsLoadMonth(ym, onProg) {
        const dates = rsDatesOf(ym).filter(d => d <= attLiveDate()), archives = {};
        let done = 0, fail = 0;
        const sched = attFetchJson(ATT_API + '/schedule?ym=' + ym, 20000).then(d => (d && Array.isArray(d.staff)) ? d : null).catch(() => null);
        const sum = await attSumDoc(ym);   // 지난 날짜는 월 요약 한 번으로 (요약에 없는 날짜·오늘은 아래에서 날짜별로)
        await Promise.all(dates.map(async d => {
            const se = sum && sum.days[d];
            if (se && (se.none || Array.isArray(se.st))) { if (!se.none) archives[d] = { stats: attStFromSum(se.st) }; onProg(++done, dates.length); return; }
            try {
                const r = await attFetchJson(ATT_API + '/attendance-data?action=archive&date=' + d, 20000);
                if (r && !r._404 && Array.isArray(r.stats)) archives[d] = { stats: r.stats };
            } catch (e) { fail++; }
            onProg(++done, dates.length);
        }));
        if (dates.length && fail === dates.length) throw new Error('모든 요청 실패 (CORS 차단 또는 네트워크 오류)');
        return { ym, schedule: await sched, archives, failed: fail };
    }
    function rsCompute(raw, opt) {
        const sched = raw.schedule, staff = (sched && sched.staff) || [];
        const staffBy = {}; staff.forEach(p => { staffBy[p.name] = p; });
        const agg = {};
        Object.values(raw.archives).forEach(a => a.stats.forEach(s => (s.log || []).forEach(l => {
            if (l.away && l.back && typeof l.durationSec === 'number') { const k = s.dn || s.name, g = agg[k] || (agg[k] = { sum: 0, n: 0 }); g.sum += l.durationSec; g.n++; }
        })));
        const avgSec = {}; Object.keys(agg).forEach(k => { avgSec[k] = agg[k].n > 10 ? agg[k].sum / agg[k].n : null; });
        const people = {}, ds = Object.keys(raw.archives).sort();
        let usedEst = 0, pending = 0;
        ds.forEach(dt => {
            const key = (+dt.slice(5, 7)) + '/' + (+dt.slice(8, 10));
            raw.archives[dt].stats.forEach(s => {
                const name = s.dn || s.name;
                if (!name || rsIsExcl(name) || rsIsExcl(s.name) || BBADM.hidden(name) || BBADM.hidden(s.name)) return;
                const ent = staffBy[name] || staffBy[s.name], log = s.log || [];
                if (ent && ent.schedule && ent.schedule[key] && !attIsPresent(ent.schedule[key]) && !log.length && !(s.awayCount > 0)) return;
                const shift = rsShiftOf(ent && ent.workTime) || (Array.isArray(s.shift) && s.shift.length === 2 ? s.shift : null);
                const p = people[name] || (people[name] = { name, mgr: rsIsMgr(name), shift, days: 0, dayN: {}, away: {}, ev: {}, noShift: 0 });
                if (!p.shift && shift) p.shift = shift;
                if (!shift) { p.noShift++; return; }
                let S = rsToAbs(shift[0]), E = rsToAbs(shift[1]); if (E <= S) E += 1440;
                const B0 = null, B1 = null;   // 이석 시간대 통계는 휴게시간을 제외하지 않음 (기록된 이석을 그대로 반영)
                p.days++;
                // 근무일은 07:00~다음날 06:59 (abs 420~1859). 근무가 다음날 07시를 넘기면(예: 23:30~08:30) 넘긴 부분은 07시 칸으로 이어 붙인다
                // → 축이 31시·32시로 늘어나 07·08시가 한 번 더 나오는 일이 없음 (그 시각의 기록은 같은 시계 시각인 07·08시 칸에 합쳐짐)
                const segs = [[S, Math.min(E, RS_DAY_START + 1440)]];
                if (E > RS_DAY_START + 1440) segs.push([RS_DAY_START, E - 1440]);
                if (!p.segs) p.segs = segs;
                const ok = {};
                segs.forEach(([s0, s1]) => {
                    for (let h = Math.floor(s0 / 60); h <= Math.floor((s1 - 1e-9) / 60); h++) {
                        let w = rsOverlap(s0, s1, h * 60, h * 60 + 60);
                        if (B0 != null) w -= rsOverlap(Math.max(s0, B0), Math.min(s1, B1), h * 60, h * 60 + 60);
                        if (w >= RS_MIN_WORK_SLOT) { ok[h] = 1; p.dayN[h] = (p.dayN[h] || 0) + 1; }
                    }
                });
                log.forEach((l, li) => {
                    const am = rsParseTod(l.away); if (am == null) return;
                    let a = rsToAbs(am), b;
                    if (l.back) { b = rsToAbs(rsParseTod(l.back)); if (b < a) b += 1440; }
                    else if (opt.est && avgSec[name] != null) {
                        if (!rsEntryConfirmed(dt, li, log, name, shift)) { pending++; return; }   // 오늘 아직 진행 중일 수 있는 이석은 보정하지 않음
                        b = a + avgSec[name] / 60; usedEst++;
                    }
                    else return;
                    const a0 = a;
                    segs.forEach(([s0, s1]) => {                       // 근무 구간 안쪽만 (구간 밖은 잘라냄)
                        const x = Math.max(a, s0), y = Math.min(b, s1); if (y <= x) return;
                        for (let h = Math.floor(x / 60); h <= Math.floor((y - 1e-9) / 60); h++) {
                            if (!ok[h]) continue;
                            let m = rsOverlap(x, y, h * 60, h * 60 + 60);
                            if (B0 != null) m -= rsOverlap(Math.max(x, B0), Math.min(y, B1), h * 60, h * 60 + 60);
                            if (m > 0) p.away[h] = (p.away[h] || 0) + m;
                        }
                    });
                    const h0 = Math.floor(a0 / 60); if (ok[h0] && !(B0 != null && a0 >= B0 && a0 < B1)) p.ev[h0] = (p.ev[h0] || 0) + 1;   // 이석 시작 횟수(툴팁용)
                });
            });
        });
        const list = Object.values(people).filter(p => p.days > 0 && (opt.mgr || !p.mgr));
        let hmin = 99, hmax = 0;
        list.forEach(p => Object.keys(p.dayN).forEach(h => { h = +h; hmin = Math.min(hmin, h); hmax = Math.max(hmax, h); }));
        if (hmin > hmax) { hmin = 7; hmax = 30; }
        list.forEach(p => {
            p.val = {};
            Object.keys(p.dayN).forEach(h => { p.val[h] = { v: (p.away[h] || 0) / p.dayN[h], min: p.away[h] || 0, cnt: p.ev[h] || 0, n: p.dayN[h] }; });
        });
        return { list, hmin, hmax, dates: ds, usedEst, pending, hasSched: !!sched, noShift: list.filter(p => !p.shift).map(p => p.name) };
    }

    /* 막대 색은 사람마다 고유한 파스텔 색(모든 패널에서 같은 사람 = 같은 색) */
    function rsColors(list) {
        const order = list.slice().sort((a, b) => ((a.shift && rsToAbs(a.shift[0])) || 9999) - ((b.shift && rsToAbs(b.shift[0])) || 9999) || a.name.localeCompare(b.name, 'ko')), m = {};
        order.forEach((p, i) => { m[p.name] = 'hsl(' + Math.round((i * 137.508) % 360) + ' 62% 80%)'; });   // 황금각으로 색상을 흩어 이웃한 사람끼리 색이 겹치지 않게
        return m;
    }
    /* ---------- 가로 막대 보기: 시간대마다 하나의 패널(07시부터 왼쪽→오른쪽), 패널 안에 근무자마다 한 줄(이름 | 막대 | 숫자), 값 큰 순.
       인원이 많으면 패널 안을 2단으로 나눈다. 막대 길이 눈금은 모든 패널 공통 ---------- */
    function rsBuildHBars(list, hmin, hmax, cap) {
        const colors = rsColors(list), wrap = attEl('div', 'bb-rs-bw' + (_rsHl ? ' dim' : ''));
        for (let h = hmin; h <= hmax; h++) {
            const pplAll = list.filter(p => p.val[h]).sort((a, b) => b.val[h].v - a.val[h].v || a.name.localeCompare(b.name, 'ko'));
            const ppl = pplAll.filter(p => !BBRESIGN.hidden(p.name));   // 퇴사자는 줄만 가림 — 시간대 평균은 전체 기록 기준 그대로
            const mean = pplAll.length ? pplAll.reduce((a, p) => a + p.val[h].v, 0) / pplAll.length : 0;
            const pn = attEl('div', 'bb-rs-bp');
            const hd = attEl('div', 'hd'); hd.append(attEl('b', '', rsHh(h) + '시'), attEl('span', '', ppl.length ? ppl.length + '명 · 평균 ' + mean.toFixed(1) + '분' : '근무자 없음'));
            pn.appendChild(hd);
            const body = attEl('div', 'hb'), ncol = ppl.length > 10 ? 2 : 1, per = Math.max(1, Math.ceil(ppl.length / ncol));
            body.dataset.d = ppl.length > 36 ? 'x' : ppl.length > 24 ? 'm' : 's';
            for (let c = 0; c < ncol; c++) {
                const col = attEl('div', 'bb-rs-hcol');
                ppl.slice(c * per, (c + 1) * per).forEach(p => {
                    const o = p.val[h], pct = Math.min(100, o.v / cap * 100);
                    const row = attEl('div', 'bb-rs-hr' + (o.n < 3 ? ' few' : '') + (_rsHl === p.name ? ' hl' : '')); row.dataset.hn = p.name;
                    row.title = rsHh(h) + '시 · ' + p.name + '\n하루 평균 ' + o.v.toFixed(1) + '분  (합계 ' + o.min.toFixed(1) + '분 / 근무 ' + o.n + '일)\n이 시간대에 시작한 이석 ' + o.cnt + '회';
                    const hn = BBRESIGN.fill(attEl('span', 'hn'), p.name), ht = attEl('span', 'ht'), bar = attEl('i');
                    bar.style.width = Math.max(0.6, pct) + '%'; bar.style.background = colors[p.name];
                    ht.append(bar, attEl('b', '', o.v.toFixed(1)));
                    row.append(hn, ht);
                    col.appendChild(row);
                });
                body.appendChild(col);
            }
            pn.appendChild(body); wrap.appendChild(pn);
        }
        return wrap;
    }
    /* ---------- 인원별 흐름 보기: 사람마다 카드 하나, 가로축 = 본인 근무 시간대(07시→06시), 세로 = 그 시간대 평균 이석 시간(분). 눈금은 모든 카드 공통.
       점선 = 같은 시간대 전체 근무자 평균 → 그 사람이 평균보다 많이/적게 비우는 시간대가 바로 보인다. 근무 시간 밖은 비워 두고, 휴게는 보라색 짧은 막대 ---------- */
    function rsBuildFlow(list, hmin, hmax, cap) {
        const colors = rsColors(list), W = 300, H = 128, L = 22, R = 6, T = 22, B = 18;
        const Y = v => T + (H - T - B) * (1 - v / cap), step = cap > 30 ? 10 : 5;
        const start = p => (p.shift ? rsToAbs(p.shift[0]) : 9999), esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
        const mean = {}; for (let h = hmin; h <= hmax; h++) { const a = list.filter(p => p.val[h]); mean[h] = a.length ? a.reduce((x, p) => x + p.val[h].v, 0) / a.length : null; }
        const wrap = attEl('div', 'bb-rs-fl' + (_rsHl ? ' dim' : ''));
        // 본인 근무 시간대만: 근무 구간(휴게 포함) 또는 기록이 있는 시간. 익일 07시 이후로 이어지는 구간은 맨 뒤에 붙임
        const myHours = p => {
            const sg = (p.segs || []).slice().sort((a, b) => a[0] - b[0]), set = new Map();
            const hasMain = sg.some(g => g[1] >= 1860 - 1e-9);
            sg.forEach(([s0, s1]) => { const tail = hasMain && s0 <= 420 + 1e-9 && s1 < 1860 - 1e-9 && sg.length > 1; for (let h = Math.floor(s0 / 60); h <= Math.floor((s1 - 1e-9) / 60); h++) set.set(h + (tail ? 24 : 0), h); });
            Object.keys(p.val).forEach(k => { k = +k; if (![...set.values()].includes(k)) set.set(k, k); });
            return [...set.entries()].sort((a, b) => a[0] - b[0]).map(([d, h]) => ({ d, h }));
        };
        const sumOf = p => Object.values(p.val).reduce((x, o) => x + o.v, 0);   // 하루 평균 이석 총량(시간대별 평균의 합)
        list.slice().sort((a, b) => (_rsSort === 'away' ? sumOf(b) - sumOf(a) : 0) || start(a) - start(b) || a.name.localeCompare(b.name, 'ko')).forEach(p => {
            if (BBRESIGN.hidden(p.name)) return;   // 퇴사자 카드만 가림 (점선 평균은 전체 기록 기준 그대로)
            let svg = '', pk = -1, pkh = null, tot = 0;
            const hrs = myHours(p), n = Math.max(1, hrs.length), bw = (W - L - R) / n, X = i => L + i * bw, lab = n <= 12 ? 1 : 2;
            for (let v = step; v <= cap; v += step) svg += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke="#d9cba6" stroke-width=".6"/><text x="' + (L - 3) + '" y="' + (Y(v) + 3) + '" text-anchor="end" class="bb-rs-fy">' + v + '</text>';
            svg += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(0) + '" y2="' + Y(0) + '" stroke="#a89b78" stroke-width=".8"/>';
            hrs.forEach(({ h }, i) => {
                const o = p.val[h];
                if (o) { tot += o.v; if (o.v > pk) { pk = o.v; pkh = h; } }
                if (i % lab === 0) svg += '<text x="' + (X(i) + bw / 2) + '" y="' + (H - 5) + '" text-anchor="middle" class="bb-rs-fx">' + rsHh(h) + '</text>';
            });
            hrs.forEach(({ h }, i) => {
                const o = p.val[h];
                if (o) {
                    const y = Y(o.v), hgt = Math.max(1, Y(0) - y);
                    svg += '<rect x="' + (X(i) + 1) + '" y="' + y + '" width="' + (bw - 2) + '" height="' + hgt + '" rx="1.5" fill="' + colors[p.name] + '" stroke="rgba(60,45,20,.28)" stroke-width=".6" ' + (o.n < 3 ? 'opacity=".55"' : '') + '><title>' + esc(p.name) + ' · ' + rsHh(h) + '시\n하루 평균 ' + o.v.toFixed(1) + '분 (전체 근무자 평균 ' + mean[h].toFixed(1) + '분)\n합계 ' + o.min.toFixed(1) + '분 / 근무 ' + o.n + '일 · 이 시간대에 시작한 이석 ' + o.cnt + '회</title></rect>';
                    if (h === pkh && pk > 0) svg += '<text x="' + (X(i) + bw / 2) + '" y="' + (y - 3) + '" text-anchor="middle" class="bb-rs-fp">' + o.v.toFixed(1) + '</text>';
                }
            });
            let d = '', pen = false;   // 같은 시간대 전체 근무자 평균 (점선)
            hrs.forEach(({ h }, i) => { if (mean[h] == null) { pen = false; return; } d += (pen ? 'L' : 'M') + (X(i) + bw / 2).toFixed(1) + ' ' + Y(mean[h]).toFixed(1) + ' '; pen = true; });
            svg += '<path d="' + d + '" fill="none" stroke="#6b5f4a" stroke-width="1.1" stroke-dasharray="3 2.5" opacity=".85"/>';
            const card = attEl('div', 'bb-rs-fc' + (_rsHl === p.name ? ' hl' : '')); card.dataset.hn = p.name;
            card.innerHTML = '<div class="fh"><b>' + BBRESIGN.html(p.name) + '</b><small>' + (p.shift ? attPad(Math.floor(p.shift[0] / 60)) + attPad(p.shift[0] % 60) + '-' + attPad(Math.floor(p.shift[1] / 60) % 24) + attPad(p.shift[1] % 60) : '') + '</small><span>' + (pkh != null ? '피크 ' + rsHh(pkh) + '시' : '') + '</span><i style="background:' + colors[p.name] + '"></i><em title="시간대별 하루 평균 이석을 모두 더한 값 = 근무일 하루당 평균 이석 시간">일평균 ' + tot.toFixed(1) + '분</em></div><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(p.name) + ' 시간대별 이석">' + svg + '</svg>';
            wrap.appendChild(card);
        });
        return wrap;
    }
    /* 시간대 패널: 4열 고정, 폭에 맞춘 정사각형 (6줄 → 세로로 스크롤). 07시부터 왼쪽→오른쪽, 한 줄이 차면 다음 줄 */
    function rsFitBars() {
        const w = document.querySelector('#bb-rs-scroll .bb-rs-bw'); if (!w) return;   // 가로 막대 보기만 정사각형 4열
        const G = 10, W = $att('bb-rs-scroll').clientWidth - 2 * G - 2;
        const size = Math.max(150, Math.floor((W - (RS_BAR_COLS - 1) * G) / RS_BAR_COLS));
        w.style.gridTemplateColumns = 'repeat(' + RS_BAR_COLS + ',' + size + 'px)'; w.style.gridAutoRows = size + 'px';
    }
    function rsSetStatus(t, warn) { const s = $att('bb-rs-status'); s.textContent = t; s.classList.toggle('warn', !!warn); }
    function rsRender() {
        if (!_rsRaw) return;
        const sc = $att('bb-rs-scroll'), res = rsCompute(_rsRaw, { mgr: $att('bb-rs-mgr').checked, est: $att('bb-rs-est').checked });
        const { list, hmin, hmax } = res;
        if (!list.length) { sc.replaceChildren(attEl('div', 'bb-rs-msg', '표시할 근무자가 없습니다 (기록이 없거나 스케줄 정보를 알 수 없음)')); $att('bb-rs-legend').replaceChildren(); $att('bb-rs-note').textContent = ''; return; }
        const maxV = Math.max(1, ...list.flatMap(p => Object.values(p.val).map(v => v.v)));
        const cap = Math.max(10, Math.ceil(maxV * 1.15 / 5) * 5);   // 막대 위 숫자가 들어갈 여유를 둠
        if (_rsHl && !list.some(p => p.name === _rsHl)) _rsHl = null;
        $att('bb-rs-legend').replaceChildren(attEl('span', '', (_rsView === 'flow'
            ? '막대 = 시간대별 하루 평균 이석(분), 같은 눈금(최대 ' + cap + '분) · 점선 = 전체 평균 · 카드 클릭 = 일자별 기록'
            : '막대 = 시간대별 하루 평균 이석(분), 같은 눈금(최대 ' + cap + '분) · 흐리게 = 근무 3일 미만 · 줄 클릭 = 강조')));
        $att('bb-rs-sort').style.display = _rsView === 'flow' ? '' : 'none';   // 정렬 토글은 인원별 흐름에서만
        const st = sc.scrollTop, sl = sc.scrollLeft;   // 눌러서 다시 그려도 보던 위치 유지
        sc.replaceChildren(_rsView === 'flow' ? rsBuildFlow(list, hmin, hmax, cap) : rsBuildHBars(list, hmin, hmax, cap)); rsFitBars(); sc.scrollTop = st; sc.scrollLeft = sl;
        const notes = [_rsRaw.ym + ' · 기록 ' + res.dates.length + '일 · 근무자 ' + list.length + '명'];
        if (!res.hasSched) notes.push('⚠ 스케줄 없음 — 근무시간을 기록에서 추정');
        if (res.noShift.length) notes.push('⚠ 근무시간 불명 제외: ' + res.noShift.join(', '));
        if (_rsRaw.failed) notes.push('⚠ ' + _rsRaw.failed + '일 조회 실패');
        if ($att('bb-rs-est').checked && res.usedEst) notes.push('미기입 ' + res.usedEst + '건 평균 보정' + (res.pending ? ' (진행 중 ' + res.pending + '건 보류)' : ''));
        $att('bb-rs-note').textContent = notes.join(' · ');
    }
    async function rsLoad(force) {
        const ym = _rsYm, seq = ++_rsSeq;
        $att('bb-att-dtitle').textContent = '이석 시간대별 명단';
        if (!force && _rsCache[ym]) { _rsRaw = _rsCache[ym]; rsSetStatus(ym + ' 불러옴 (저장분)'); rsRender(); return; }
        _rsRaw = null;
        $att('bb-rs-scroll').replaceChildren(attEl('div', 'bb-rs-msg', '불러오는 중…'));
        rsSetStatus('불러오는 중…');
        try {
            const raw = await rsLoadMonth(ym, (d, n) => { if (seq === _rsSeq) rsSetStatus('불러오는 중… ' + d + '/' + n + '일'); });
            if (seq !== _rsSeq) return;   // 그 사이 다른 달로 바꿈/닫음
            _rsCache[ym] = _rsRaw = raw; rsSetStatus(ym + ' 불러옴 · ' + Object.keys(raw.archives).length + '일 기록'); rsRender();
        } catch (e) {
            if (seq !== _rsSeq) return;
            console.warn('[BB] 이석 시간대별 명단 조회 실패:', e.message);
            $att('bb-rs-scroll').replaceChildren(attEl('div', 'bb-rs-msg warn', '⚠ 서버에서 불러오지 못했습니다 — ' + e.message + ' (잠시 뒤 새로고침을 눌러 주세요)'));
            rsSetStatus('불러오기 실패', true);
        }
    }
    // 조회 가능한 달: 이번 달 + 전달 (이번 달 10일 데이터가 쌓이기 전(1~10일)에는 전전달도 표시) — 기본 = 이번 달
    function rsMonths() {
        const t = attLiveDate().split('-').map(Number);
        return (t[2] <= 10 ? [2, 1, 0] : [1, 0]).map(i => { const d = new Date(Date.UTC(t[0], t[1] - 1 - i, 1)); return { v: d.getUTCFullYear() + '-' + attPad(d.getUTCMonth() + 1), label: d.getUTCFullYear() + '년 ' + (d.getUTCMonth() + 1) + '월' }; });
    }
    function attOpenDetail() {
        attClosePop(); attCloseCal(); attClosePlog();
        const ms = rsMonths(), sel = $att('bb-att-dsel');
        sel.replaceChildren(...ms.map(m => { const o = attEl('option', '', m.label); o.value = m.v; return o; }));
        if (!_rsYm || !ms.some(m => m.v === _rsYm)) _rsYm = ms[ms.length - 1].v;
        sel.value = _rsYm;
        const vw = $att('bb-rs-view');
        if (!vw.children.length) [['hbar', '가로 막대'], ['flow', '인원별 흐름']].forEach(([k, l]) => {
            const b = attEl('button', k === _rsView ? 'on' : '', l); b.type = 'button'; b.dataset.k = k; vw.appendChild(b);
        });
        const so = $att('bb-rs-sort');
        if (!so.children.length) [['shift', '근무 시간 순'], ['away', '이석 시간 순']].forEach(([k, l]) => {
            const b = attEl('button', k === _rsSort ? 'on' : '', l); b.type = 'button'; b.dataset.k = k; so.appendChild(b);
        });
        $att('bb-att-detail').classList.add('open');
        rsLoad(false);
    }
    function attCloseDetail() { _rsSeq++; $att('bb-att-detail').classList.remove('open'); attClosePlog(); }

    /* ───────── 그 달 일자별 로그 조립 (이석 카드 팝업의 미기입 보정이 사용) ─────────
       서버의 월별 집계 파일(_logs/YYYY-MM.json)이 아직 없거나 오래됐으면 매번 그 달 전체를 새로 만들어야 해서
       느려질 수 있어(최대 30초) — 대신 이미 빠르고 잘 캐시되는 하루치 archive(action=archive, 과거 날짜는 24시간 캐시)를
       그 달 날짜 수만큼 병렬로 모아 클라이언트에서 같은 형태로 조립한다. 서버의 월별 사전 집계에 기대지 않아 더 안정적으로 빠르고,
       하루치가 실패해도(404 포함) 그 날만 비고 나머지는 정상 표시됨.
       속도: 요청 하나하나가 Vercel 콜드 스타트로 ~2초씩 걸리는 게 실측 확인됨 → 8개씩 나눠 쏘면 그 2초가 파도 수만큼(예: 3번) 곱해져서
       느려지므로(읽기 전용이라 나눠 쏠 이유가 없음) 전부 한꺼번에 병렬로 쏴서 ~2초 한 번으로 끝나게 함.
       'dates' 사전 조회(약 2초)도 생략 — 그 달 1일~오늘(또는 말일)까지 날짜를 그냥 다 만들어서 같이 쏘고, 기록 없는 날은 404로 자연히 빠짐.
       동시 요청 병합: 여러 곳(상세 로그 백그라운드 프리페치 + 이름 클릭)에서 같은 달을 동시에 요청해도
       매번 새로 조립하지 않고 진행 중인 조립을 그대로 같이 기다림 */
    function attDatesGuess(ym) {   // dates 조회 없이 그 달 후보 날짜를 직접 생성 (기록 없는 날은 archive 404로 알아서 빠짐)
        const [y, m] = ym.split('-').map(Number), lastDay = new Date(Date.UTC(y, m, 0)).getUTCDate();
        const today = attLiveDate();
        const n = (ym === today.slice(0, 7)) ? Math.min(lastDay, +today.slice(8, 10)) : lastDay;   // 이번 달이면 오늘까지만
        return Array.from({ length: n }, (_, i) => ym + '-' + attPad(i + 1));
    }
    let _attDayLogsPending = {};   // ym -> 진행 중인 Promise
    async function attGetDayLogs(ym) {
        const c = _attMonthCache['l' + ym];
        if (c && Date.now() - c.at < 5 * 60000) return c.v;
        if (_attDayLogsPending[ym]) return _attDayLogsPending[ym];
        const p = (async () => {
            const dates = attDatesGuess(ym), days = {};
            const sum = await attSumDoc(ym);   // 지난 날짜는 월 요약에서, 없는 날짜·오늘은 아래에서 날짜별로
            await Promise.all(dates.map(async d => {
                let r;
                const se = sum && sum.days[d];
                if (se && (se.none || Array.isArray(se.st))) { if (!se.none) r = { stats: attStFromSum(se.st) }; else return; }
                else try { r = await attFetchJson(ATT_API + '/attendance-data?action=archive&date=' + d); }
                catch (e) { console.warn('[BB] 일자별 로그: ' + d + ' 조회 실패:', e.message); return; }   // 하루치 실패는 그 날만 비우고 나머지는 계속
                if (!r || r._404 || !Array.isArray(r.stats)) return;   // 기록 없는 날(404)은 조용히 건너뜀
                const dayObj = {};
                r.stats.forEach(s => {
                    if (BBADM.hidden(s.dn) || BBADM.hidden(s.name)) return;   // 관리자는 이석 화면에 표시하지 않음
                    const entries = (s.log || []).map(l => [l.away || null, l.back || null, typeof l.durationSec === 'number' ? l.durationSec : null, (l.awayEdited ? 1 : 0) | (l.backEdited ? 2 : 0)]);
                    dayObj[s.dn || s.name] = [s.awayCount || 0, Math.round(s.totalAwaySec || 0), entries];
                });
                days[d] = dayObj;
            }));
            const v = { ym, days, missing: !Object.keys(days).length };
            _attMonthCache['l' + ym] = { at: Date.now(), v };
            return v;
        })();
        _attDayLogsPending[ym] = p;
        try { return await p; } finally { delete _attDayLogsPending[ym]; }
    }

    function attClosePlog() { _attPlogKey = ''; $att('bb-att-plog').classList.remove('open'); }
    // 서버 로그 형식: days[날짜][이름] = [횟수, 총초, [[이석, 착석, 소요초, 편집플래그(1=이석 메시지, 2=착석 메시지)], ...]]
    function attPlogBody(name, doc, sched) {
        const days = (doc && doc.days) || {}, dates = Object.keys(days).sort(), DOW = ['일', '월', '화', '수', '목', '금', '토'];
        const entry = sched && sched.staff ? sched.staff.find(p => p.name === name) : null;
        // 미기입 보정: 이 달 '정상(이석+착석 모두 기록)' 건이 10개를 넘으면 그 평균을 미기입 건의 추정 소요시간으로 씀
        // (10건도 안 되는 평균은 신뢰하기 어렵다고 판단 — 10건을 넘어서야 비로소 적용 시작). 오늘자는 근무 종료 전까지 보류
        const avgSec = attAvgByName(doc)[name] ?? null;
        const today = attLiveDate(), nowMin = attKstMin(Date.now()), shiftMin = attWorkShiftMin(entry);
        let cnt = 0, sec = 0, over = 0, rec = 0;
        const list = attEl('div', 'bb-att-lb');
        dates.forEach(dt => {
            const p = dt.split('-').map(Number), key = p[1] + '/' + p[2];
            const label = key + '(' + DOW[new Date(Date.UTC(p[0], p[1] - 1, p[2])).getUTCDay()] + ')';
            const r = days[dt][name], day = attEl('div', 'bb-att-ld'), h = attEl('div', 'bb-att-ldh', label);
            if (!r) {
                if (entry && !attIsPresent(entry.schedule && entry.schedule[key])) return;   // 스케줄상 휴무일은 생략 (스케줄을 못 받았으면 생략 없이 표시)
                h.appendChild(attEl('span', 'c', '기록 없음'));
                day.append(h, attEl('div', 'bb-att-le', '이 날 이석 기록이 없어요'));
                list.appendChild(day);
                return;
            }
            rec++; cnt += r[0]; sec += r[1];
            h.appendChild(attEl('span', 'c', '이석 ' + r[0] + '회 · 총 ' + attDurHM(r[1])));
            day.appendChild(h);
            const entries = r[2];
            entries.forEach((e, idx) => {
                let cls = 'bb-att-ll', text;
                if (e[0] && e[1]) { text = e[0] + ' → ' + e[1] + '  (' + attDur(e[2]) + ')'; if (typeof e[2] === 'number' && e[2] >= 900) { cls += ' over'; over++; } }
                else if (e[0]) {
                    if (avgSec != null && attEntryConfirmed(dt, idx, entries, name, shiftMin, today, nowMin)) { text = e[0] + ' → 착석 미기입  (평균값 ' + attDur(avgSec) + ')'; cls += ' no est'; }
                    else { text = e[0] + ' → (미기입)'; cls += ' no'; }
                }
                else text = '(이석 기록 없음) → ' + e[1];
                const line = attEl('div', cls, text);
                if (e[3]) line.appendChild(attEl('span', 'ed', '[편집됨]'));
                day.appendChild(line);
            });
            list.appendChild(day);
        });
        if (!rec) {
            list.replaceChildren(attEl('div', 'bb-att-msg', doc && doc.missing ? '이 달의 이석 로그 데이터가 아직 없습니다' : '이 달 이 근무자의 이석 기록이 없어요'));
            return [list];
        }
        return [attEl('div', 'bb-att-lsum', `이 달 이석 ${cnt}회 · 총 ${attDurHM(sec)} · 15분 초과 ${over}회 · 기록 ${rec}일`), list];
    }
    async function attOpenPlog(name, ym) {
        const key = ym + '|' + name, box = $att('bb-att-plog');
        _attPlogKey = key;
        const hd = attEl('div', 'bb-att-lh'), x = attEl('div', 'x', '✕');
        x.addEventListener('click', attClosePlog);
        hd.append(attEl('div', 't', ym.slice(0, 4) + '년 ' + Number(ym.slice(5)) + '월 · ' + name + ' 이석 로그'), x);
        box.replaceChildren(hd, attEl('div', 'bb-att-msg', '불러오는 중…'));
        box.classList.add('open');
        const slowTimer = setTimeout(() => {   // 4초 넘게 걸리면 고장처럼 보이지 않도록 문구 교체 (그 달 로그를 서버가 처음 만드는 중일 수 있음 — 최대 30초)
            if (_attPlogKey === key) box.replaceChildren(hd, attEl('div', 'bb-att-msg', '이 달 로그를 서버가 처음 만드는 중이에요 — 최대 30초까지 걸릴 수 있어요…'));
        }, 4000);
        let doc, sched;
        try { [doc, sched] = await Promise.all([attGetDayLogs(ym), attGetSchedule(ym)]); }
        catch (e) {
            console.warn('[BB] 이석 로그 조회 실패:', e.message);
            if (_attPlogKey === key) {
                const msg = attEl('div', 'bb-att-msg warn', '⚠ 불러오기 실패 — ');
                const retry = attEl('span', 'bb-att-retry', '다시 시도');
                retry.addEventListener('click', () => attOpenPlog(name, ym));
                msg.appendChild(retry);
                box.replaceChildren(hd, msg);
            }
            return;
        } finally { clearTimeout(slowTimer); }
        if (_attPlogKey !== key) return;   // 그 사이 닫았거나 다른 사람으로 바꿈
        box.replaceChildren(hd, ...attPlogBody(name, doc, sched));
    }

    /* ───────── 이벤트 연결 ───────── */
    $att('bb-mm-goatt').addEventListener('click', () => attSetView('att'));
    $att('bb-att-back').addEventListener('click', () => attSetView('multi'));
    $att('bb-att-cal-btn').addEventListener('click', () => attOpenCal());
    $att('bb-att-detailbtn').addEventListener('click', () => { if ($att('bb-att-detail').classList.contains('open')) attCloseDetail(); else attOpenDetail(); });
    $att('bb-att-today').addEventListener('click', attGoToday);
    $att('bb-att-dclose').addEventListener('click', attCloseDetail);
    $att('bb-att-dsel').addEventListener('change', e => { _rsYm = e.target.value; _rsHl = null; rsLoad(false); });
    $att('bb-rs-view').addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b || b.dataset.k === _rsView) return;
        _rsView = b.dataset.k; document.querySelectorAll('#bb-rs-view button').forEach(x => x.classList.toggle('on', x === b)); rsRender();
    });
    $att('bb-rs-sort').addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b || b.dataset.k === _rsSort) return;
        _rsSort = b.dataset.k; document.querySelectorAll('#bb-rs-sort button').forEach(x => x.classList.toggle('on', x === b)); rsRender();
    });
    $att('bb-rs-mgr').addEventListener('change', rsRender);
    $att('bb-rs-est').addEventListener('change', rsRender);
    $att('bb-rs-reload').addEventListener('click', () => rsLoad(true));
    $att('bb-rs-scroll').addEventListener('click', e => {   // 줄/카드를 누르면 그 사람 강조 (다시 누르거나 빈 곳을 누르면 해제)
        const fc = e.target.closest('.bb-rs-fc');
        if (fc) { attOpenPlog(fc.dataset.hn, _rsYm); return; }   // 인원별 흐름: 카드 → 그 사람의 일자별 이석 기록
        const t = e.target.closest('[data-hn]');
        if (!t && !_rsHl) return;
        _rsHl = (t && t.dataset.hn !== _rsHl) ? t.dataset.hn : null; rsRender();
    });
    window.addEventListener('resize', () => { if ($att('bb-att-detail').classList.contains('open')) rsFitBars(); });
    $att('bb-att-body').addEventListener('click', e => { const c = e.target.closest('.bb-att-card'); if (c) attTogglePop(c.dataset.uid); });
    $att('bb-att-r2').addEventListener('click', e => { const b = e.target.closest('.bb-att-mg'); if (b && b.dataset.uid) attTogglePop(b.dataset.uid); });   // 관리자 동그라미 버튼
    document.addEventListener('click', e => {   // 바깥 클릭 → 이석 로그 / 달력 닫기 (캡처 단계: 재렌더로 대상이 사라지기 전에 판단)
        if (_attPopId && !e.target.closest('#bb-att-pop') && !e.target.closest('.bb-att-card') && !e.target.closest('.bb-att-mg')) attClosePop();
        if (_attCalWhich && !e.target.closest('#bb-att-cal') && !e.target.closest('.bb-att-mbtn')) attCloseCal();
        if (_attPlogKey && !e.target.closest('#bb-att-plog')) attClosePlog();   // 이석 로그 창 바깥을 누르면 그 창만 닫힘
        if ($att('bb-att-detail').classList.contains('open') && !e.target.closest('#bb-att-detail') && !e.target.closest('#bb-att-plog') && !e.target.closest('#bb-att-detailbtn')) attCloseDetail();   // 상세 로그 창 바깥을 누르면 닫힘
    }, true);
    document.addEventListener('keydown', e => {
        if (e.key !== 'Escape') return;
        if (_attPlogKey) { attClosePlog(); return; }
        if ($att('bb-att-detail').classList.contains('open')) attCloseDetail();
        else if (_attCalWhich) attCloseCal();
        else if (_attPopId) attClosePop();
    });
    // 이석 화면이 실제로 보이고, 실시간을 보는 중이고, 탭이 보일 때만 조회
    setInterval(() => { if (isOpen && _attView === 'att' && !_attDate && !document.hidden) attRefreshLive(); }, ATT_REFRESH_MS);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && isOpen && _attView === 'att' && !_attDate) attRefreshLive(); });
    attSetView('att');   // [UI 개편] 이석 현황도 항상 표시 → 실시간 조회 유지 (기존: 'multi')
    syncAttBackAlert();
    _attReady = true;

    // ============================================================
    // SECTION 17b. '규칙 변경' 모의 점검 — 이석 현황 제목 왼쪽 버튼 → 큰 창
    //  · 바꾸려는 이석 규칙을 '적용했다고 가정'하고 그날 기록이 얼마나 어긋나는지 보여 주기만 한다 (실적용 아님 · 저장/전송/알림 없음)
    //  · 반영 단위 = 매시 정각. 정각에 아직 이석 중인 건은 다음 정각에 반영. 지난 날짜는 하루 전체로 본다. 날짜는 이 창 위쪽의 [‹ 달력 ›] 로 따로 고른다 — 이석 현황 화면의 날짜 설정과는 별개(여기서 날짜를 바꿔도 이석 현황 화면은 그대로)
    //  · 판정에 쓰는 값은 아래 RV 한 곳. 끄려면 BB_RULESIM = false
    // ============================================================
    const BB_RULESIM = true;
    if (BB_RULESIM) (function () {
        try {
            const RV_MODE_ONLY = false;   // true = 안혜림 모드(bb_user_mode)에서만 버튼이 보임
            const RV = {
                startMin: 50,          // 출근 후 이 시간(분) 안에 이석하면 위반
                reMin: 50,             // 착석 후 이 시간(분) 안에 다시 이석하면 위반
                perHalf: 2,            // 휴게 전 / 휴게 후 각각 허용 횟수
                maxSec: 15 * 60,       // 1회 이석 허용 시간(초) — 넘기면 위반
                minOverSec: 60,        // 동시 인원 초과가 이보다 짧으면 교대 중 기록 시차로 보고 제외
                limit: n => n <= 5 ? 1 : n <= 7 ? 2 : n <= 10 ? 3 : 4,   // 가용 인원 → 동시 이석 허용 인원
            };
            const DAY0 = 7 * 60, DAY1 = 7 * 60 + 1440;   // 동시 인원 점검 구간: 당일 07:00 ~ 다음날 07:00 (0시 기준 분)

            const head = document.querySelector('#bb-mm-page-att .bb-att-head'), detail = $att('bb-att-detail');
            if (!head || !detail) return;

            const css = document.createElement('style'); css.id = 'bb-rv-style';
            css.textContent = `
        #bb-att-rulebtn { grid-column:1; grid-row:1 / 3; align-self:stretch; height:auto; padding:0 6px; background:#d6f5e3; border-color:#8fd3ac; color:#14532d; }
        #bb-att-rulebtn:hover { background:#c3efd5; border-color:#6fc496; }
        #bb #bb-att-rulebtn { grid-column:1; grid-row:1 / 3; align-self:stretch; height:auto; padding:0 6px; }
        #bb-att-rule {
            --bg:#f2e4c4; --sur:#f8f3e6; --sur2:#efe6d2; --bd:#cabf9d; --bd2:#b3a687; --tx:#2b2418; --mu:#7a6f5c;
            --rd:#ef4444; --or:#f97316; --pk:#ff1493; --bl:#3b82f6; --gn:#22c55e;
            display:none; position:fixed; color:var(--tx); font-family:'Paperlogy','Lato',-apple-system,sans-serif;
            border:3px solid transparent; border-radius:14px;
            background-image:linear-gradient(var(--sur),var(--sur)), linear-gradient(135deg, #d9b8ff, #9333ea);
            background-origin:border-box; background-clip:padding-box,border-box;
            box-shadow:0 18px 46px rgba(0,0,0,.55); z-index:99999998; box-sizing:border-box;
            top:50%; left:50%; transform:translate(-50%,-50%) scale(var(--bb-pop-zoom,1)); width:min(1040px, 96vw); height:88vh; max-height:88vh; overflow:hidden; flex-direction:column; font-weight:700;
        }
        #bb-att-rule * { box-sizing:border-box; }
        #bb-att-rule.open { display:flex; }
        .bb-rv-nav { display:flex; align-items:center; gap:6px; flex:0 0 auto; }
        .bb-rv-nav button { height:34px; min-width:36px; padding:0 10px; border-radius:8px; border:1.5px solid var(--bd2); background:var(--sur2); color:var(--tx); font-size:15px; font-weight:900; font-family:inherit; cursor:pointer; white-space:nowrap; }
        .bb-rv-nav button:hover:not([disabled]) { background:var(--bd); }
        .bb-rv-nav button[disabled] { opacity:.35; cursor:default; }
        .bb-rv-nav button.on { border-color:var(--bl); color:var(--bl); }
        #bb-att-rule .bb-att-cal { top:60px; left:18px; margin-top:0; z-index:5; }
        .bb-rv-tag { padding:3px 10px; border-radius:999px; border:1.5px solid #e6c04a; background:#fff4c2; color:#6b4f00; font-size:13px; white-space:nowrap; }
        .bb-rv-sc { flex:1 1 auto; min-height:0; overflow-y:auto; padding:12px 18px 18px; }
        .bb-rv-warn { margin-bottom:10px; padding:8px 12px; border-radius:8px; background:#fff4c2; border:1.5px solid #e6c04a; color:#6b4f00; font-size:13.5px; }
        .bb-rv-sum { font-size:17px; font-weight:900; margin-bottom:8px; }
        .bb-rv-sum span { color:#e11d74; }
        .bb-rv-kpis { display:grid; grid-template-columns:repeat(5, minmax(0,1fr)); gap:8px; }
        .bb-rv-kpi { border:1px solid var(--bd); border-radius:10px; background:var(--sur2); padding:8px 10px; min-width:0; }
        .bb-rv-kpi .l { font-size:12.5px; color:var(--mu); }
        .bb-rv-kpi .v { font-size:23px; font-weight:900; font-variant-numeric:tabular-nums; }
        .bb-rv-kpi .v.hit { color:#e11d74; }
        .bb-rv-kpi .s { font-size:12px; color:var(--mu); }
        .bb-rv-h { display:flex; align-items:baseline; gap:10px; flex-wrap:wrap; margin:20px 0 4px; padding-bottom:5px; border-bottom:2px solid var(--bd2); font-size:16px; font-weight:900; }
        .bb-rv-h small { font-size:12.5px; color:var(--mu); font-weight:700; }
        .bb-rv-t { width:100%; border-collapse:collapse; font-size:14px; }
        .bb-rv-t th { text-align:left; font-size:12.5px; color:var(--mu); padding:5px 6px; border-bottom:2px solid var(--bd); font-weight:700; white-space:nowrap; }
        .bb-rv-t td { text-align:left; padding:6px 6px; border-bottom:1px solid var(--bd); vertical-align:top; font-variant-numeric:tabular-nums; }
        .bb-rv-t td.nw { white-space:nowrap; }
        .bb-rv-t .hit { color:#e11d74; font-weight:900; }
        .bb-rv-t .mu { color:var(--mu); }
        .bb-rv-t td small { display:block; font-size:11.5px; color:var(--mu); font-weight:700; line-height:1.35; }
        .bb-rv-none { padding:10px 6px; font-size:13.5px; color:var(--mu); }
        .bb-rv-line { padding:8px 6px 0; font-size:13px; line-height:1.6; color:var(--mu); }
    `;
            document.head.appendChild(css);

            const btn = attEl('button', 'bb-mm-nav'); btn.id = 'bb-att-rulebtn'; btn.type = 'button'; btn.title = '규칙을 바꿨다고 가정한 모의 점검';
            const tx = attEl('span', 'tx'); tx.append(attEl('span', 'l1', '규칙'), attEl('span', 'l2', '변경')); btn.appendChild(tx);
            head.appendChild(btn);
            const box = attEl('div'); box.id = 'bb-att-rule';
            detail.parentNode.insertBefore(box, detail);

            const allowed = () => { if (!RV_MODE_ONLY) return true; try { return localStorage.getItem('bb_user_mode') === '안혜림'; } catch (e) { return false; } };
            const isOpenBox = () => box.classList.contains('open');
            const hhmm = m => { const x = ((Math.floor(m + 1e-6) % 1440) + 1440) % 1440; return attPad(Math.floor(x / 60)) + ':' + attPad(x % 60); };
            const mins = m => Math.round(m) + '분';
            const tm = m => (m >= 1440 ? '익일 ' : '') + hhmm(m);   // 시간순 표에서 자정 이후를 구분
            const durTxt = sec => Math.floor(sec / 60) + '분 ' + attPad(Math.round(sec) % 60) + '초';
            const nameOut = n => BBRESIGN.hidden(n) ? '퇴사자' : n;
            const isSkip = n => rsIsExcl(n) || rsIsMgr(n);

            /* ───────── 이 창만의 날짜 (이석 현황 화면의 날짜 _attDate 와 별개) ───────── */
            let _rvDate = null;       // null = 오늘(실시간) · 'YYYY-MM-DD' = 지난 날짜
            let _rvDay = null;        // { date, stats, msg, warn } 지난 날짜 기록
            let _rvCalOpen = false, _rvCalYm = null;
            const cal = attEl('div', 'bb-att-cal'); cal.id = 'bb-rv-cal';
            const rvMinDate = () => attMonths()[0] + '-01';   // 이석 현황 달력과 같은 범위(이전 달 1일부터)
            async function rvLoadDay(ds) {
                const hit = _attDayCache[ds];
                if (hit && Date.now() - hit.at < (ds >= attAddDays(attLiveDate(), -2) ? 5 * 60000 : 3600000)) { _rvDay = hit.v; return; }
                _rvDay = { date: ds, stats: null, msg: '불러오는 중…' };
                try {
                    const d = await attFetchJson(ATT_API + '/attendance-data?action=archive&date=' + ds);
                    if (_rvDate !== ds) return;   // 그 사이 다른 날짜로 바뀜
                    _rvDay = d._404 ? { date: ds, stats: [], msg: '이 날짜의 기록이 없습니다' } : { date: ds, stats: d.stats || [], msg: '' };
                    _attDayCache[ds] = { at: Date.now(), v: _rvDay };   // 이석 현황 화면과 같은 형식의 캐시를 함께 써서 다시 받지 않게 함 (그 화면의 선택 날짜는 건드리지 않음)
                } catch (e) {
                    console.warn('[BB] 규칙 변경 · 이석 기록 조회 실패:', e.message);
                    if (_rvDate !== ds) return;
                    _rvDay = { date: ds, stats: null, msg: '⚠ 불러오기 실패 — 날짜를 다시 선택해 주세요', warn: true };
                }
            }
            async function rvGo(ds) {   // 이 창의 날짜만 바꾼다
                const live = attLiveDate();
                if (!ds || ds >= live) { _rvDate = null; _rvDay = null; }
                else { _rvDate = ds < rvMinDate() ? rvMinDate() : ds; _rvDay = null; }
                rvCloseCal(); _sig = '';
                if (_rvDate) { const d = _rvDate; await rvLoadDay(d); if (_rvDate !== d) return; }
                else if (!_attLive || Date.now() - _attLive._at > ATT_REFRESH_MS) attRefreshLive().then(() => render(true));
                render(true);
            }
            function rvCloseCal() { _rvCalOpen = false; cal.classList.remove('open'); const b = box.querySelector('.bb-rv-calbtn'); if (b) b.classList.remove('on'); }
            async function rvShowCal(ym) {
                _rvCalYm = ym; rvRenderCal(ym, null);
                let dates; try { dates = await attGetDates(ym); } catch (e) { dates = 'fail'; }
                if (_rvCalOpen && _rvCalYm === ym) rvRenderCal(ym, dates);
            }
            function rvToggleCal() {
                if (_rvCalOpen) { rvCloseCal(); return; }
                _rvCalOpen = true;
                const b = box.querySelector('.bb-rv-calbtn'); if (b) b.classList.add('on');
                const months = attMonths(), cur = (_rvDate || attLiveDate()).slice(0, 7);
                rvShowCal(months.includes(cur) ? cur : months[1]);
            }
            function rvRenderCal(ym, dates) {   // 이석 현황 달력(attRenderCal)과 같은 모양 · 고른 날짜는 이 창에만 적용
                const y = +ym.slice(0, 4), m = +ym.slice(5), liveDate = attLiveDate(), selDate = _rvDate || liveDate, has = new Set(Array.isArray(dates) ? dates : []);
                const dow = new Date(Date.UTC(y, m - 1, 1)).getUTCDay(), dim = new Date(Date.UTC(y, m, 0)).getUTCDate();
                const grid = attEl('div', 'bb-att-cal-grid');
                ['일', '월', '화', '수', '목', '금', '토'].forEach(d => grid.appendChild(attEl('div', 'bb-att-dow', d)));
                for (let i = 0; i < dow; i++) grid.appendChild(attEl('div'));
                for (let d = 1; d <= dim; d++) {
                    const ds = ym + '-' + attPad(d);
                    const ok = has.has(ds) || ds === liveDate || (dates === 'fail' && ds < liveDate);
                    const el = attEl('div', 'bb-att-day' + (ok ? ' has' : '') + (ds === liveDate ? ' today' : '') + (ds === selDate ? ' sel' : ''), String(d));
                    if (ok) { if (ds !== liveDate) el.appendChild(attEl('span', 'dot')); el.addEventListener('click', () => rvGo(ds)); }
                    grid.appendChild(el);
                }
                const months = attMonths(), hd = attEl('div', 'bb-att-cal-h'), pv = attEl('button', '', '‹'), nx = attEl('button', '', '›');
                pv.type = nx.type = 'button';
                if (ym <= months[0]) pv.disabled = true; else pv.addEventListener('click', () => rvShowCal(months[0]));
                if (ym >= months[1]) nx.disabled = true; else nx.addEventListener('click', () => rvShowCal(months[1]));
                hd.append(pv, attEl('span', 't', y + '년 ' + m + '월'), nx);
                cal.replaceChildren(hd, grid); cal.classList.add('open');
            }
            box.addEventListener('click', e => { if (_rvCalOpen && !e.target.closest('#bb-rv-cal') && !e.target.closest('.bb-rv-calbtn')) rvCloseCal(); });

            /* 그 날짜의 근무자 = 근무표상 출근자 ∪ 이석 기록이 있는 사람 (한 번도 이석을 안 적은 사람은 기록에 없어서 근무표가 필요).
               시간은 모두 '그 날짜 0시부터의 분'. offset = -1440 이면 전날 근무자를 오늘 시간축으로 옮긴 것 */
            function peopleOf(date, stats, sched, offset) {
                const key = (+date.slice(5, 7)) + '/' + (+date.slice(8, 10)), staff = (sched && sched.staff) || [], used = new Set(), out = [];
                let noShift = 0;
                const make = (name, shift, log) => {
                    if (!shift) { if (log.length) noShift++; return; }
                    const s0 = shift[0], S = s0 + offset, E = (shift[1] <= s0 ? shift[1] + 1440 : shift[1]) + offset;
                    const bw = attBreakWindow([s0, shift[1] % 1440], name);   // 24:00 종료(1440)는 휴게 표의 0 과 같게 맞춤
                    const bs = bw ? S + ((bw[0] - s0 + 1440) % 1440) : null;
                    const ev = [];
                    log.forEach(l => {
                        const t = rsParseTod(l.away); if (t == null) return;
                        let rel = (t - s0 + 1440) % 1440; if (rel > 1440 - 180) rel -= 1440;   // 출근 3시간 전까지는 '출근 전'으로
                        let sec = null;
                        if (l.back) sec = typeof l.durationSec === 'number' ? l.durationSec : ((rsParseTod(l.back) - t + 1440) % 1440) * 60;
                        if (sec === 0) return;   // 이석·착석 동시기입 = 기록 오류
                        const a = S + rel;
                        ev.push({ a, b: sec == null ? null : a + sec / 60, sec });
                    });
                    ev.sort((x, y) => x.a - y.a);
                    out.push({ name, S, E, shift, brk: bw ? [bs, bs + 60] : null, nightMeal: s0 === 1320, ev, carry: offset < 0 });
                };
                (stats || []).forEach(s => {
                    const name = s.dn || s.name;
                    if (!name || isSkip(name) || isSkip(s.name)) return;
                    const ent = staff.find(p => p.name === s.dn || p.name === s.name || (s.name || '').includes(p.name));
                    if (ent) used.add(ent.name);
                    make(name, (Array.isArray(s.shift) && s.shift.length === 2) ? s.shift : rsShiftOf(ent && ent.workTime), s.log || []);
                });
                staff.forEach(p => {
                    if (used.has(p.name) || isSkip(p.name) || out.some(o => o.name === p.name)) return;
                    if (!attIsPresent(p.schedule && p.schedule[key])) return;
                    make(p.name, rsShiftOf(p.workTime), []);
                });
                return { list: out, noShift };
            }

            /* 22:00 근무조는 휴게 시간(01~02시)에도 이석 기록이 이어져 휴게로 빼지 않는다 */
            const inBreak = (p, t) => !!p.brk && t >= p.brk[0] && t < p.brk[1];
            const present = (p, t) => t >= p.S && t < p.E && (p.nightMeal || !inBreak(p, t));

            function analyze(people, cut) {
                const rows = [], iv = [], held = [];
                people.forEach(p => {
                    const r = { p, early: [], re: [], count: [], long: [], full: [], before: 0, after: 0, total: 0 };
                    let prevBack = null;
                    p.ev.forEach((e, i) => {
                        if (e.a >= cut) return;
                        if (e.b != null && e.b > cut) { held.push({ p, e }); return; }   // 정각에 걸친 이석 → 다음 정각
                        if (e.b == null) {   // 착석 미기입: 뒤에 기록이 있거나 · 퇴근했거나 · 휴게가 시작됐으면 확정
                            const next = p.ev[i + 1];
                            const sure = cut === Infinity || (next && next.a < cut) || cut >= p.E || (p.brk && e.a < p.brk[0] && cut >= p.brk[0]);
                            if (!sure) { held.push({ p, e }); return; }
                        }
                        if (inBreak(p, e.a) && !p.nightMeal) return;   // 본인 휴게시간 중 이석은 규칙 대상 아님
                        if (e.b != null) iv.push({ p, a: e.a, b: e.b });
                        if (p.carry) { prevBack = e.b; return; }
                        if (e.a >= p.S && e.a < p.S + RV.startMin) r.early.push({ a: e.a, after: e.a - p.S });
                        if (prevBack != null && e.a >= prevBack && e.a - prevBack < RV.reMin) r.re.push({ a: e.a, gap: e.a - prevBack });
                        if (!p.brk) { if (++r.total > RV.perHalf * 2) r.count.push({ a: e.a }); }
                        else if (e.a < p.brk[0]) { if (++r.before > RV.perHalf) r.count.push({ a: e.a }); }
                        else if (e.a >= p.brk[1]) { if (++r.after > RV.perHalf) r.count.push({ a: e.a }); }
                        if (e.sec != null && e.sec > RV.maxSec) r.long.push(e);
                        prevBack = e.b;
                    });
                    if (!p.carry && p.S < cut) rows.push(r);
                });

                // 동시 인원: 상태가 바뀌는 시각마다 잘라서 '가용 인원 대비 이석 인원'을 확인하고, 이어지는 초과 구간을 하나로 합친다
                const end = Math.min(DAY1, cut), pts = new Set([DAY0, end]);
                iv.forEach(x => { pts.add(x.a); pts.add(x.b); });
                people.forEach(p => { pts.add(p.S); pts.add(p.E); if (p.brk) { pts.add(p.brk[0]); pts.add(p.brk[1]); } });
                const T = [...pts].filter(t => t >= DAY0 && t <= end).sort((a, b) => a - b), segs = [];
                for (let i = 0; i + 1 < T.length; i++) {
                    const t0 = T[i], t1 = T[i + 1], mid = (t0 + t1) / 2;
                    const n = people.filter(p => present(p, mid)).length;
                    const out = [...new Set(iv.filter(x => x.a <= mid && mid < x.b && present(x.p, mid)).map(x => x.p))];
                    if (!n || out.length <= RV.limit(n)) continue;
                    const now = { n, k: out.length, lim: RV.limit(n), names: out.map(p => p.name) };
                    const last = segs[segs.length - 1];
                    if (last && Math.abs(last.t1 - t0) < 1e-6) {
                        last.t1 = t1;
                        if (now.k - now.lim > last.peak.k - last.peak.lim) last.peak = now;
                    } else segs.push({ t0, t1, peak: now });
                }
                const over = segs.filter(s => (s.t1 - s.t0) * 60 >= RV.minOverSec - 0.5);

                // 자리가 이미 다 찬 상태에서 나간 사람 (초과 구간 안에서 시작한 이석만)
                rows.forEach(r => {
                    iv.forEach((x, i) => {
                        if (x.p !== r.p || !over.some(s => x.a >= s.t0 - 1e-6 && x.a < s.t1)) return;
                        const n = people.filter(p => present(p, x.a)).length;
                        const others = new Set(iv.filter((y, j) => y.p !== x.p && present(y.p, x.a) && (y.a < x.a || (y.a === x.a && j < i)) && x.a < y.b).map(y => y.p));
                        if (n && others.size >= RV.limit(n)) r.full.push({ a: x.a, others: others.size, n });
                    });
                    r.sum = r.early.length + r.re.length + r.count.length + r.long.length + r.full.length;
                });
                rows.sort((a, b) => b.sum - a.sum || a.p.S - b.p.S || a.p.name.localeCompare(b.p.name, 'ko'));
                return { rows, over, shortN: segs.length - over.length, held: held.filter(h => !h.p.carry) };
            }

            /* ───────── 데이터 준비 ───────── */
            const _prev = {};
            async function prevDay(date) {   // 전날 야간 근무자(07시 이후까지 근무)를 가용 인원에 포함하기 위해
                const d = attAddDays(date, -1), c = _prev[d];
                if (c && Date.now() - c.at < (c.ok ? 10 * 60000 : 60000)) return c;
                let stats = [], ok = true;
                try { const r = await attFetchJson(ATT_API + '/attendance-data?action=archive&date=' + d); if (r && Array.isArray(r.stats)) stats = r.stats; }
                catch (e) { ok = false; }
                const sched = await attGetSchedule(d.slice(0, 7));
                return (_prev[d] = { at: Date.now(), ok, d, stats, sched });
            }

            let _seq = 0, _sig = '';
            async function render(force) {
                if (!isOpenBox()) return;
                const live = !_rvDate, date = live ? attLiveDate() : _rvDate;   // 이 창만의 날짜 (이석 현황 화면의 날짜와 별개)
                const stats = live ? (_attLive ? _attLive.stats : null) : (_rvDay && _rvDay.date === _rvDate ? _rvDay.stats : null);
                // 정각 기준 시각 (그 날짜 0시부터의 분). 지난 날짜는 하루 전체
                const cut = live ? (Math.floor(attKst().getTime() / 3600000) * 3600000 - Date.parse(date + 'T00:00:00Z')) / 60000 : Infinity;
                const sig = [date, cut, live ? (_attLive && _attLive._at) : (stats && stats.length)].join('|');
                if (!force && sig === _sig) return;
                const seq = ++_seq;
                if (!stats) { _sig = ''; draw(date, live, cut, null, live ? (_attFail ? '⚠ 이석 현황을 불러오지 못했습니다' : '불러오는 중…') : ((_rvDay && _rvDay.date === _rvDate && _rvDay.msg) || '불러오는 중…')); return; }
                const [sched, prev] = await Promise.all([attGetSchedule(date.slice(0, 7)), prevDay(date)]);
                if (seq !== _seq || !isOpenBox()) return;
                _sig = sig;
                const today = peopleOf(date, stats, sched, 0);
                const before = peopleOf(prev.d, prev.stats, prev.sched, -1440).list.filter(p => p.E > DAY0);
                const res = analyze(today.list.concat(before), cut);
                res.noSched = !sched; res.noPrev = !prev.ok; res.noShift = today.noShift;
                draw(date, live, cut, res, '');
            }

            /* ───────── 화면 ───────── */
            function table(heads, rows) {
                const t = attEl('table', 'bb-rv-t'), hr = t.createTHead().insertRow();
                heads.forEach(h => hr.appendChild(attEl('th', '', h)));
                const tb = t.createTBody();
                rows.forEach(cells => { const tr = tb.insertRow(); cells.forEach(c => tr.appendChild(c)); });
                return t;
            }
            const td = (text, cls) => attEl('td', cls || '', text);
            const tdCell = (list, fmt) => {   // 건수 + 시각 목록
                if (!list.length) return td('-', 'mu');
                const c = td('', ''); c.append(attEl('span', 'hit', list.length + '건'), attEl('small', '', list.map(fmt).join(', ')));
                return c;
            };
            const section = (title, note) => { const h = attEl('div', 'bb-rv-h', title); h.appendChild(attEl('small', '', note)); return h; };

            function draw(date, live, cut, res, msg) {
                const hd = attEl('div', 'bb-att-dh'), dp = date.split('-').map(Number);
                const x = attEl('div', 'x', '✕'); x.addEventListener('click', close);
                const nav = attEl('div', 'bb-rv-nav'), pv = attEl('button', '', '‹'), cb = attEl('button', 'bb-rv-calbtn' + (_rvCalOpen ? ' on' : ''), '달력'), nx = attEl('button', '', '›');
                pv.type = cb.type = nx.type = 'button'; pv.title = '하루 전'; nx.title = '하루 뒤'; cb.title = '날짜 선택 (이 창에서만 적용 · 이석 현황 화면의 날짜는 그대로)';
                pv.disabled = date <= rvMinDate(); nx.disabled = live;
                pv.addEventListener('click', () => rvGo(attAddDays(date, -1)));
                nx.addEventListener('click', () => rvGo(attAddDays(date, 1)));
                cb.addEventListener('click', rvToggleCal);
                nav.append(pv, cb, nx);
                if (!live) { const td0 = attEl('button', '', '오늘'); td0.type = 'button'; td0.title = '오늘(실시간)로 돌아가기'; td0.addEventListener('click', () => rvGo(null)); nav.appendChild(td0); }
                const when = !live ? '하루 전체 기준' : cut > DAY0 ? hhmm(cut) + ' 정각 기준 · 다음 반영 ' + hhmm(cut + 60) : '07시 이후부터 반영';
                hd.append(nav, attEl('div', 't', '규칙 변경 모의 점검 · ' + dp[1] + '/' + dp[2]), attEl('span', 'bb-rv-tag', '가정 · 실제 적용 아님'), attEl('span', 'bb-rs-st', when), x);
                const sc = attEl('div', 'bb-rv-sc'), oldSc = box.querySelector('.bb-rv-sc'), top = oldSc ? oldSc.scrollTop : 0;
                if (!res) { sc.appendChild(attEl('div', 'bb-rs-msg', msg)); box.replaceChildren(hd, sc, cal); return; }

                const warn = t => sc.appendChild(attEl('div', 'bb-rv-warn', '⚠ ' + t));
                if (res.noSched) warn('근무표를 받지 못해 이석을 적은 사람만 셌습니다 — 가용 인원이 적게 잡혀 동시 인원 초과가 많게 나올 수 있어요.');
                if (res.noPrev) warn('전날 기록을 받지 못해 07시 이후까지 남은 전날 야간 근무자는 가용 인원에서 빠졌습니다.');
                if (res.noShift) warn('근무시간을 알 수 없는 ' + res.noShift + '명은 점검에서 제외했습니다.');
                if (live) {
                    const upd = Date.parse((_attLive && _attLive.updated) || ''), cutMs = Date.parse(date + 'T00:00:00Z') + cut * 60000 - 9 * 3600000;
                    if (_attFail) warn('최신 기록을 받지 못했습니다 — 마지막으로 받은 기록 기준입니다.');
                    else if (Number.isFinite(upd) && upd < cutMs - ATT_STALE_MIN * 60000) warn('서버 수집이 ' + attHM(upd) + ' 이후 멈춰 있어 정각까지의 기록이 다 반영되지 않았을 수 있습니다.');
                }

                const rows = res.rows, bad = rows.filter(r => r.sum > 0);
                if (!rows.length) {
                    sc.appendChild(attEl('div', 'bb-rs-msg', '반영할 기록이 없습니다. 위의 [‹ 달력 ›]로 다른 날짜를 골라 보세요.'));
                    box.replaceChildren(hd, sc, cal); return;
                }
                const sumLine = attEl('div', 'bb-rv-sum', '대상 ' + rows.length + '명 중 ');
                sumLine.append(attEl('span', '', bad.length + '명'), '이 1건 이상 어긋남' + (rows.length ? ' (' + Math.round(bad.length / rows.length * 100) + '%)' : ''));
                sc.appendChild(sumLine);

                const kpis = attEl('div', 'bb-rv-kpis');
                const kpi = (label, value, sub, hit) => { const k = attEl('div', 'bb-rv-kpi'); k.append(attEl('div', 'l', label), attEl('div', 'v' + (hit ? ' hit' : ''), value), attEl('div', 's', sub)); kpis.appendChild(k); };
                const overMin = res.over.reduce((a, s) => a + s.t1 - s.t0, 0);
                const cnt = k => rows.reduce((a, r) => a + r[k].length, 0), who = k => rows.filter(r => r[k].length).length;
                kpi('동시 인원 초과', res.over.length + '번', '합계 ' + mins(overMin), res.over.length);
                kpi('15분 초과 이석', cnt('long') + '건', who('long') + '명', cnt('long'));
                kpi('출근 50분 내 이석', cnt('early') + '건', who('early') + '명', cnt('early'));
                kpi('착석 50분 내 재이석', cnt('re') + '건', who('re') + '명', cnt('re'));
                kpi('전·후 2회 초과', cnt('count') + '건', who('count') + '명', cnt('count'));
                sc.appendChild(kpis);

                sc.appendChild(section('① 동시 이석 인원 초과', '건별 · 시간순'));
                if (!res.over.length) sc.appendChild(attEl('div', 'bb-rv-none', '초과한 시간이 없습니다'));
                else sc.appendChild(table(['시각', '지속', '가용', '이석 / 허용', '그때 이석 중이던 사람'], res.over.map(s => {
                    const k = td('', 'nw'); k.append(attEl('span', 'hit', s.peak.k + '명'), ' / ' + s.peak.lim + '명');
                    return [td(tm(s.t0) + ' ~ ' + hhmm(s.t1), 'nw'), td((s.t1 - s.t0) < 1.5 ? '1분' : mins(s.t1 - s.t0), 'nw'), td(s.peak.n + '명', 'nw'), k, td(s.peak.names.map(nameOut).join(', '))];
                })));

                const longs = [];
                rows.forEach(r => r.long.forEach(e => longs.push({ r, e })));
                longs.sort((a, b) => a.e.a - b.e.a);
                sc.appendChild(section('② 15분을 넘긴 이석', '건별 · 시간순'));
                if (!longs.length) sc.appendChild(attEl('div', 'bb-rv-none', '15분을 넘긴 이석이 없습니다'));
                else sc.appendChild(table(['이석 ~ 착석', '이름', '소요시간', '초과'], longs.map(({ r, e }) =>
                    [td(tm(e.a) + ' ~ ' + hhmm(e.b), 'nw'), td(nameOut(r.p.name), 'nw'), td(durTxt(e.sec), 'nw'), td('+' + durTxt(e.sec - RV.maxSec), 'nw hit')])));

                sc.appendChild(section('③ 인원별', '어긋난 건수가 많은 순 · 한 번의 이석이 여러 규칙에 걸리면 각각 셉니다'));
                if (!bad.length) sc.appendChild(attEl('div', 'bb-rv-none', '어긋난 사람이 없습니다'));
                else sc.appendChild(table(['이름', '출근 50분 내', '50분 내 재이석', '횟수 (휴게 전 · 후)', '15분 초과', '자리 찬 상태에서 이석', '합계'], bad.map(r => {
                    const nm = td('', 'nw'); nm.append(nameOut(r.p.name), attEl('small', '', hhmm(r.p.shift[0]) + '~' + hhmm(r.p.shift[1])));
                    const c = td('', 'nw');
                    if (r.p.brk) {
                        const part = (label, n) => attEl('span', n > RV.perHalf ? 'hit' : 'mu', label + ' ' + n + '회');
                        c.append(part('전', r.before), ' · ', part('후', r.after));
                    } else c.append(attEl('span', r.total > RV.perHalf * 2 ? 'hit' : 'mu', '하루 ' + r.total + '회'), attEl('small', '', '휴게 시간 미등록'));
                    return [nm, tdCell(r.early, v => hhmm(v.a)), tdCell(r.re, v => hhmm(v.a) + '(' + Math.floor(v.gap) + '분 만)'), c,
                        tdCell(r.long, v => hhmm(v.a)), tdCell(r.full, v => hhmm(v.a)), td(r.sum + '건', 'nw hit')];
                })));
                const clean = rows.filter(r => !r.sum).map(r => nameOut(r.p.name));
                if (clean.length) sc.appendChild(attEl('div', 'bb-rv-line', '어긋남 없음 ' + clean.length + '명: ' + clean.join(', ')));

                if (res.held.length) {
                    sc.appendChild(section('다음 정각에 반영', '정각에 아직 이석 중(또는 착석 미기입 확인 전)이라 위 집계에 넣지 않은 건'));
                    sc.appendChild(attEl('div', 'bb-rv-line', res.held.map(h => nameOut(h.p.name) + ' ' + hhmm(h.e.a) + '~').join(' · ')));
                }

                sc.appendChild(section('적용한 규칙', '이 창에서만 쓰는 가정입니다'));
                sc.appendChild(table(['규칙', '판정 방법'], [
                    ['출근 후 50분 이내 이석', '근무 시작 시각부터 50분이 지나기 전에 시작한 이석'],
                    ['착석 후 50분 이내 재이석', '직전 착석 시각에서 50분이 지나기 전에 다시 이석. 직전 착석이 미기입이면 판정하지 않음'],
                    ['하루 이석 횟수', '휴게시간 전 2회 · 후 2회까지, 3번째부터 1건씩. 휴게 시간이 등록 안 된 근무는 하루 4회까지'],
                    ['1회 15분 초과', '착석까지 15분을 넘긴 이석 (15분 00초까지는 허용). 착석 미기입은 판정하지 않음'],
                    ['동시 이석 가능 인원', '가용 5명 이하 1명 · 6~7명 2명 · 8~10명 3명 · 11명 이상 4명. 1분 이상 넘은 구간만' + (res.shortN ? ' (1분 미만 ' + res.shortN + '번 제외)' : '')],
                    ['자리 찬 상태에서 이석', '위 초과 구간에서, 이미 허용 인원만큼 비어 있을 때 나간 사람 (거의 동시에 적었으면 나중에 적은 쪽)'],
                    ['가용 인원', '그 시각에 근무 중이고 본인 휴게가 아닌 사람 (이석 중 포함 · 근무표 출근자 + 기록이 있는 사람). 22:00 근무조는 휴게를 빼지 않음. 반차는 반영되지 않을 수 있음'],
                    ['대상에서 제외', '관리자, 이석 집계 제외 인원, 본인 휴게시간 중 이석, 이석·착석 동시기입(0분)'],
                    ['반영 시각', '매시 정각까지 끝난 이석만. 정각에 걸친 이석은 다음 정각에 반영. 동시 인원은 07:00 ~ 다음날 07:00 구간'],
                ].map(([a, b]) => [td(a, 'nw'), td(b)])));

                box.replaceChildren(hd, sc, cal);
                sc.scrollTop = top;
            }

            /* ───────── 열기 / 닫기 / 갱신 ───────── */
            function close() { _seq++; _sig = ''; rvCloseCal(); box.classList.remove('open'); btn.classList.remove('on'); }
            function open() {
                if (!allowed()) return;
                attClosePop(); attCloseCal(); attCloseDetail();
                box.replaceChildren(); box.classList.add('open'); btn.classList.add('on');
                if (_rvDate && !(_rvDay && _rvDay.date === _rvDate && _rvDay.stats)) { const d = _rvDate; rvLoadDay(d).then(() => { if (_rvDate === d) render(true); }); }   // 지난 날짜를 보던 중 닫았다 열면 그 날짜 그대로 (이 창의 선택은 닫아도 유지)
                else if (!_rvDate && (!_attLive || Date.now() - _attLive._at > ATT_REFRESH_MS)) attRefreshLive().then(() => render(true));
                render(true);
            }
            function sync() { const ok = allowed(); btn.style.display = ok ? '' : 'none'; if (!ok && isOpenBox()) close(); }
            btn.addEventListener('click', () => { if (isOpenBox()) close(); else open(); });
            document.addEventListener('click', e => { if (isOpenBox() && !e.target.closest('#bb-att-rule') && !e.target.closest('#bb-att-rulebtn')) close(); }, true);
            document.addEventListener('keydown', e => { if (e.key === 'Escape' && isOpenBox()) { if (_rvCalOpen) rvCloseCal(); else close(); } });
            window.addEventListener('storage', e => { if (e.key === 'bb_user_mode') sync(); });
            setInterval(() => {   // 창이 열려 있을 때만: 기록이 새로 왔거나 정각이 지났으면 다시 그림
                sync();
                if (!isOpenBox() || document.hidden) return;
                if (!_rvDate && (!_attLive || Date.now() - _attLive._at > ATT_REFRESH_MS)) attRefreshLive().then(() => render(false));
                else render(false);
            }, 15000);
            window.__bbRuleClose = close;   // 보드를 닫을 때 같이 닫음 (attCloseFloating)
            window.__bbRuleSync = sync;     // 안혜림 모드를 켜고 끌 때 버튼 표시를 맞춤
            sync();
        } catch (e) { console.warn('[BB] 규칙 변경 모의 점검 초기화 실패 — 기존 기능에는 영향 없음:', e && e.message); }
    })();


    // ============================================================
    // SECTION 17c. '삭제 이력'(사라진 이석/착석 메시지) 기록 창 — 이석 현황 제목줄(오늘·달력 오른쪽) 버튼 → 별도 창 (읽기 전용 · 저장/전송/알림 없음)
    //  · 서버(cron-poll)가 10분마다 '저장본에는 있었는데 다시 계산하니 없는' 이석/착석 글을 찾아 오늘은 /api/attendance 의 dels,
    //    지난 날짜는 /api/attendance-data?action=archive 의 dels 로 내려 준다. 이 창은 그 기록만 보여 준다.
    //    dels 한 건 = [이름, 종류('a'이석|'b'착석|'ab'동시), '글 시각 HH:MM:SS', 발견 epoch초, 사유('d'사라짐|'c'이석↔착석 수정)]
    //  · 날짜는 이 창에서만 따로 고른다 (이석 현황 화면의 날짜와 별개). 끄려면 BB_DELS = false
    // ============================================================
    const BB_DELS = true;
    const BB_DELS_POLL_MIN = 6;   // 서버 수집(cron) 주기(분) — 바꾸면 하단 안내 문구에만 반영됨
    if (BB_DELS) (function () {
        try {
            const calBtn = $att('bb-att-cal-btn'), detail = $att('bb-att-detail');
            if (!calBtn || !detail || $att('bb-att-delsbtn')) return;

            const css = document.createElement('style'); css.id = 'bb-dl-style';
            css.textContent = `
        #bb-att-delsbtn { white-space:nowrap; flex:0 0 auto; padding:0 8px; }
        #bb-att-delsbtn .n { display:none; margin-left:5px; padding:0 6px; border-radius:999px; background:#e11d48; color:#fff; font-size:11.5px; line-height:17px; }
        #bb-att-delsbtn.has .n { display:inline-block; }
        #bb-att-delsbtn.has { border-color:#e0668c; }
        #bb-att-dels {
            --bg:#f2e4c4; --sur:#f8f3e6; --sur2:#efe6d2; --bd:#cabf9d; --bd2:#b3a687; --tx:#2b2418; --mu:#7a6f5c; --rd:#e11d48;
            display:none; position:fixed; color:var(--tx); font-family:'Paperlogy','Lato',-apple-system,sans-serif;
            border:3px solid transparent; border-radius:14px;
            background-image:linear-gradient(var(--sur),var(--sur)), linear-gradient(135deg, #ffb3c7, #e11d48);
            background-origin:border-box; background-clip:padding-box,border-box;
            box-shadow:0 18px 46px rgba(0,0,0,.55); z-index:99999998; box-sizing:border-box;
            top:50%; left:50%; transform:translate(-50%,-50%) scale(var(--bb-pop-zoom,1)); width:min(780px, 96vw); height:min(640px, 88vh); overflow:hidden; flex-direction:column; font-weight:700;
        }
        #bb-att-dels * { box-sizing:border-box; }
        #bb-att-dels.open { display:flex; }
        .bb-dl-nav { display:flex; align-items:center; gap:6px; flex:0 0 auto; }
        .bb-dl-nav button, .bb-dl-nav input { height:34px; border-radius:8px; border:1.5px solid var(--bd2); background:var(--sur2); color:var(--tx); font-size:15px; font-weight:900; font-family:inherit; }
        .bb-dl-nav button { min-width:36px; padding:0 10px; cursor:pointer; white-space:nowrap; }
        .bb-dl-nav button:hover:not([disabled]) { background:var(--bd); }
        .bb-dl-nav button[disabled] { opacity:.35; cursor:default; }
        .bb-dl-nav input { padding:0 8px; width:150px; }
        .bb-dl-st { font-size:12.5px; color:var(--mu); white-space:nowrap; }
        .bb-dl-sc { flex:1 1 auto; min-height:0; overflow-y:auto; padding:12px 18px 18px; }
        .bb-dl-msg { padding:30px 10px; text-align:center; font-size:15px; color:var(--mu); line-height:1.7; white-space:pre-line; }
        .bb-dl-warn { margin-bottom:10px; padding:8px 12px; border-radius:8px; background:#fff4c2; border:1.5px solid #e6c04a; color:#6b4f00; font-size:13.5px; }
        .bb-dl-sum { font-size:17px; font-weight:900; margin-bottom:8px; }
        .bb-dl-sum span { color:var(--rd); }
        .bb-dl-chips { display:flex; flex-wrap:wrap; gap:6px; margin-bottom:12px; }
        .bb-dl-chip { padding:3px 10px; border-radius:999px; border:1.5px solid #f2a7bf; background:#ffe9f0; color:#5c2233; font-size:13px; }
        .bb-dl-t { width:100%; border-collapse:collapse; font-size:14px; }
        .bb-dl-t th { text-align:left; font-size:12.5px; color:var(--mu); padding:5px 6px; border-bottom:2px solid var(--bd); font-weight:700; white-space:nowrap; }
        .bb-dl-t td { text-align:left; padding:7px 6px; border-bottom:1px solid var(--bd); vertical-align:top; font-variant-numeric:tabular-nums; }
        .bb-dl-t td.nw { white-space:nowrap; }
        .bb-dl-t td.hit { color:var(--rd); font-weight:900; }
        .bb-dl-t td small { display:block; font-size:11.5px; color:var(--mu); font-weight:700; line-height:1.35; }
        .bb-dl-note { margin-top:14px; font-size:12.5px; line-height:1.65; color:var(--mu); }
    `;
            document.head.appendChild(css);

            const btn = attEl('button', 'bb-mm-nav bb-att-mbtn', '삭제 이력'); btn.id = 'bb-att-delsbtn'; btn.type = 'button'; btn.title = '이석·착석 메시지가 삭제된 기록';
            const badge = attEl('span', 'n', ''); btn.appendChild(badge);
            calBtn.insertAdjacentElement('afterend', btn);   // 이석 현황 제목줄: 오늘 · 달력 · [삭제 이력]
            const box = attEl('div'); box.id = 'bb-att-dels';
            detail.parentNode.insertBefore(box, detail);

            const KIND = { a: '이석', b: '착석', ab: '이석·착석 동시' };
            const WHY = { d: ['사라짐', '메시지를 지웠거나, 이석/착석 문구를 지운 경우'], c: ['이석↔착석 수정', '같은 시각의 글이 이석↔착석으로 고쳐진 경우'] };
            const isOpenBox = () => box.classList.contains('open');
            const nameOut = n => BBRESIGN.hidden(n) ? '퇴사자' : n;
            const isMgr = n => (typeof BBADM !== 'undefined') ? BBADM.hidden(n) : ['김용욱', '차현모', '안혜림', '신지섭', '박수연'].some(a => String(n == null ? '' : n).includes(a));   // 관리자는 이석 화면에서 제외
            const visible = list => (Array.isArray(list) ? list : []).filter(d => Array.isArray(d) && !isMgr(d[0]));
            const sod = t => { const p = String(t).split(':').map(Number); return (((p[0] || 0) * 3600 + (p[1] || 0) * 60 + (p[2] || 0)) - 5 * 3600 + 86400) % 86400; };   // 하루 = 05:00 ~ 다음날 05:00 순서

            let _date = null, _seq = 0, _res = null, _cache = {};   // _date: null = 오늘(실시간)

            async function load(ds) {
                if (!ds) {
                    if (!_attLive || Date.now() - _attLive._at > ATT_REFRESH_MS) await attRefreshLive();
                    if (!_attLive) return { date: attLiveDate(), err: '⚠ 오늘 기록을 불러오지 못했습니다 — 잠시 뒤 다시 열어 주세요' };
                    return { date: attLiveDate(), live: true, dels: Array.isArray(_attLive.dels) ? _attLive.dels : [], updated: _attLive.updated, stale: _attFail };
                }
                const hit = _cache[ds];
                if (hit && Date.now() - hit.at < (ds >= attAddDays(attLiveDate(), -2) ? 5 * 60000 : 3600000)) return hit.v;
                let v;
                try {
                    const d = await attFetchJson(ATT_API + '/attendance-data?action=archive&date=' + ds, 20000);
                    if (d._404) v = { date: ds, none: true };
                    else if (!Array.isArray(d.dels)) v = { date: ds, notReady: true };   // 서버가 아직 dels 를 안 내려줌 → '없음'으로 오해하지 않게 따로 표시
                    else v = { date: ds, dels: d.dels };
                } catch (e) { return { date: ds, err: '⚠ 불러오기 실패 — 날짜를 다시 선택해 주세요' }; }   // 실패는 캐시하지 않음
                _cache[ds] = { at: Date.now(), v };
                return v;
            }

            function countLive() { return _attLive && Array.isArray(_attLive.dels) ? visible(_attLive.dels).length : 0; }
            function syncBadge() { const n = countLive(); badge.textContent = n > 99 ? '99+' : String(n); btn.classList.toggle('has', n > 0); btn.title = n > 0 ? '오늘 삭제된 이석·착석 메시지 ' + n + '건' : '이석·착석 메시지가 삭제된 기록'; }

            function draw(res) {
                const date = res.date, live = !!res.live || (!_date), dp = date.split('-').map(Number);
                const hd = attEl('div', 'bb-att-dh'), x = attEl('div', 'x', '✕'); x.addEventListener('click', close);
                const nav = attEl('div', 'bb-dl-nav'), pv = attEl('button', '', '‹'), nx = attEl('button', '', '›'), inp = attEl('input'), td0 = attEl('button', '', '오늘');
                pv.type = nx.type = td0.type = 'button'; pv.title = '하루 전'; nx.title = '하루 뒤'; td0.title = '오늘(실시간)';
                inp.type = 'date'; inp.value = date; inp.min = attMonths()[0] + '-01'; inp.max = attLiveDate();
                pv.disabled = date <= inp.min; nx.disabled = !_date;
                pv.addEventListener('click', () => go(attAddDays(date, -1)));
                nx.addEventListener('click', () => go(attAddDays(date, 1)));
                inp.addEventListener('change', () => { if (inp.value && inp.value >= inp.min && inp.value <= inp.max) go(inp.value); });
                td0.addEventListener('click', () => go(null)); td0.disabled = !_date;
                nav.append(pv, inp, nx, td0);
                hd.append(nav, attEl('div', 't', '이석·착석 메시지 삭제 이력 · ' + dp[1] + '/' + dp[2]), attEl('span', 'bb-dl-st', live && res.updated ? '서버 갱신 ' + attHM(Date.parse(res.updated)) : ''), x);

                const sc = attEl('div', 'bb-dl-sc'), old = box.querySelector('.bb-dl-sc'), top = old ? old.scrollTop : 0;
                const finish = () => { box.replaceChildren(hd, sc); sc.scrollTop = top; };
                if (res.err) { sc.appendChild(attEl('div', 'bb-dl-msg', res.err)); finish(); return; }
                if (res.loading) { sc.appendChild(attEl('div', 'bb-dl-msg', '불러오는 중…')); finish(); return; }
                if (res.none) { sc.appendChild(attEl('div', 'bb-dl-msg', '이 날짜의 기록이 없습니다')); finish(); return; }
                if (res.notReady) { sc.appendChild(attEl('div', 'bb-dl-msg', '서버가 아직 이 날짜의 사라진 글 기록을 내려주지 않습니다.\n(서버 attendance-data 에 dels 응답이 반영되면 표시됩니다)')); finish(); return; }
                if (res.stale) sc.appendChild(attEl('div', 'bb-dl-warn', '⚠ 최신 기록을 받지 못했습니다 — 마지막으로 받은 기록 기준입니다.'));

                const rows = visible(res.dels).slice().sort((a, b) => sod(a[2]) - sod(b[2]) || (a[3] || 0) - (b[3] || 0));
                if (!rows.length) {
                    sc.appendChild(attEl('div', 'bb-dl-msg', date === attLiveDate() && live ? '오늘은 사라진 이석·착석 메시지가 없습니다' : '이 날짜에는 사라진 이석·착석 메시지가 없습니다'));
                } else {
                    const people = {}; rows.forEach(r => { const n = nameOut(r[0]); people[n] = (people[n] || 0) + 1; });
                    const names = Object.keys(people).sort((a, b) => people[b] - people[a] || (a < b ? -1 : 1));
                    const sum = attEl('div', 'bb-dl-sum', '사라진 메시지 '); sum.append(attEl('span', '', rows.length + '건'), ' · ' + names.length + '명');
                    sc.appendChild(sum);
                    const chips = attEl('div', 'bb-dl-chips'); names.forEach(n => chips.appendChild(attEl('span', 'bb-dl-chip', n + ' ' + people[n] + '건'))); sc.appendChild(chips);
                    const t = attEl('table', 'bb-dl-t'), hr = t.createTHead().insertRow();
                    ['이름', '종류', '글 시각', '확인 시각', '구분'].forEach(h => hr.appendChild(attEl('th', '', h)));
                    const tb = t.createTBody();
                    rows.forEach(r => {
                        const tr = tb.insertRow(), why = WHY[r[4]] || [String(r[4] || '-'), ''];
                        const evDate = String(r[2]) >= '05:00:00' ? date : attAddDays(date, 1);
                        const dk = attKst((r[3] || 0) * 1000), detDate = attYmd(dk), det = r[3] ? (detDate !== evDate ? (dk.getUTCMonth() + 1) + '/' + dk.getUTCDate() + ' ' : '') + attPad(dk.getUTCHours()) + ':' + attPad(dk.getUTCMinutes()) + ':' + attPad(dk.getUTCSeconds()) : '-';
                        const c = (txt, cls) => { const e = attEl('td', cls || '', txt); tr.appendChild(e); return e; };
                        c(nameOut(r[0]), 'nw'); c(KIND[r[1]] || String(r[1] || '-'), 'nw'); c(String(r[2] || '-'), 'nw'); c(det, 'nw');
                        const w = c(why[0], r[4] === 'c' ? 'nw' : 'nw hit'); if (why[1]) { w.title = why[1]; w.appendChild(attEl('small', '', why[1])); }
                    });
                    sc.appendChild(t);
                }
                sc.appendChild(attEl('div', 'bb-dl-note', '서버가 저장해 둔 기록과 약 10분마다 다시 계산한 결과를 비교해 찾은 것입니다. 서버는 ' + BB_DELS_POLL_MIN + '분마다 글을 확인하므로, 쓰고 다음 확인 전에 지운 글은 기록되지 않을 수 있고, ‘확인 시각’은 지운 시각이 아니라 서버가 사라진 것을 확인한 시각입니다. 기록은 이 기능이 서버에 반영된 이후부터 쌓입니다.'));
                finish();
            }

            async function render() {
                const seq = ++_seq, ds = _date, date = ds || attLiveDate();
                if (!_res || _res.date !== date) draw({ date, loading: true });
                const res = await load(ds);
                if (seq !== _seq || !isOpenBox()) return;
                _res = res; draw(res); syncBadge();
            }
            function go(ds) { _date = ds; _res = null; render(); }

            function close() { _seq++; box.classList.remove('open'); btn.classList.remove('on'); }
            function open() {
                attClosePop(); attCloseCal(); attCloseDetail(); window.__bbRuleClose?.();
                box.replaceChildren(); box.classList.add('open'); btn.classList.add('on');
                _res = null; render();
            }
            btn.addEventListener('click', () => { if (isOpenBox()) close(); else open(); });
            document.addEventListener('click', e => { if (isOpenBox() && !e.target.closest('#bb-att-dels') && !e.target.closest('#bb-att-delsbtn')) close(); }, true);
            document.addEventListener('keydown', e => { if (e.key === 'Escape' && isOpenBox()) close(); });
            setInterval(() => {   // 버튼의 건수는 항상 최신으로, 창이 열려 있고 오늘을 보는 중이면 다시 그림
                syncBadge();
                if (isOpenBox() && !document.hidden && !_date) render();
            }, 15000);
            window.__bbDelsClose = close;   // 보드를 닫을 때 같이 닫음 (attCloseFloating)
            syncBadge();
        } catch (e) { console.warn('[BB] 사라진 이석/착석 기록 창 초기화 실패 — 기존 기능에는 영향 없음:', e && e.message); }
    })();


    // ============================================================
    // SECTION 18. 개입카드 현황 — 다중 모니터링 화면의 '왼쪽'으로 슬라이드해서 들어가는 화면 (진입: 다중 모니터링 제목 왼쪽 '« 개입 현황')
    //  - 데이터: multimonitoring.vercel.app/api/intervene (서버가 GitHub 로그를 가공. 토큰은 서버에만 있음). 이석(SECTION 17)과 같은 방식.
    //  - 개입카드 화면이 실제로 보일 때만 30초마다 조회 (다른 화면이거나 보드가 닫혀 있거나 탭이 가려져 있으면 요청 없음)
    //  - 건수 = "이름이 확정된 해결 건"만. 추정/이탈/진행중/특정불가는 건수에 넣지 않고 팝업에서만 보여줌 (판정은 전부 서버 lib/intervene-core.js)
    //  - 안전장치: ① 전체가 try/catch — 여기서 오류가 나도 기존 기능은 그대로 ② 화면 요소는 이 섹션이 직접 만들어 붙임(기존 함수는 수정하지 않음)
    //    ③ 비상용 끄기: 콘솔에서 localStorage.bbIv='0' 후 새로고침
    // ============================================================
    try {
    let _ivOn = true;
    try { if (localStorage.getItem('bbIv') === '0') _ivOn = false; } catch (e) { /* 저장소 접근 불가 → 그대로 켜짐 */ }
    if (_ivOn && document.getElementById('bb-mm-page-multi') && document.querySelector('.bb-mm-box') && typeof attFetchJson === 'function') {
        // ▼▼▼ '설명' 버튼을 눌렀을 때 보이는 안내문. 문장 하나당 배열 한 줄로 적으면 됩니다(줄 끝에 <br>로 자동 연결). ▼▼▼
        const IV_HELP = [
            '개입카드 데이터 변동 시 수 분 이내로 받아옵니다.',
            '프로그램이 GPS 조치 및 기타 사유로 인한 페이지 이탈을 명확히 구분할 수 없기 때문에 개입 건수 카운팅에서 제외했습니다.',
            '근무자별로 할당된 다중/과학관/휴게시간이 빗금으로 표기됩니다.',
            'NCC에 API를 전혀 호출하지 않기 때문에, 이름 성씨 및 근무표로 개입자를 추정할 수 있습니다.',
            'NCC 개입카드 기능 자체가 이미 문제가 많은 상황입니다. 이탈 항목에서 알 수 있듯이 중복개입 또는 개입카드 점유 버그를 감안해서 카운팅 합니다.',
            '완벽한 정합성을 갖춘 데이터가 될 수는 없습니다만, 그래도 정확도는 꽤나 높은 편입니다.',
            '따라서 개개인의 개입카드 처리패턴 파악 용도로는 충분히 활용할 수 있지 않을까 기대해봅니다.',
            '근무자 퇴근 시 카드가 하단으로 재정렬됩니다.'
        ].join('<br>');
        // ▲▲▲ 여기까지 ▲▲▲
        const IV_API = ATT_API + '/intervene';
        const IV_REFRESH_MS = 30 * 1000;
        const IV_ROWS_STEP = 200;
        const IV_LONG_SEC = 180;
        // 근무시간이 07시 근무일 경계를 넘나드는 인원용 예외 처리. 이 이름의 사람은 '출근 전'으로 판정됐어도
        // 개입카드를 이미 처리한 기록(건수>0)이 있으면 '퇴근'으로 표기한다 (07시 리프레시 이후 카드 처리로 로그가 꼬이는 것 방지).
        const IV_LATE_CARD_EXCEPTIONS = new Set(['안대관']);
        function ivApplyExceptions(data) {
            if (!data || !Array.isArray(data.people)) return;
            for (const p of data.people) {
                if (IV_LATE_CARD_EXCEPTIONS.has(p.name) && p.off && p.offKind === 'before' && p.solved > 0) {
                    p.offKind = 'after';
                }
            }
        }
        let _ivOpen = false, _ivDate = null, _ivData = null, _ivBusy = false, _ivFail = false, _ivSeq = 0;
        let _ivSort = 'shift';
        try { if (localStorage.getItem('bbIvSort') === 'cnt') _ivSort = 'cnt'; } catch (e) { /* 기본값 */ }
        let _ivPopKey = null, _ivPopName = null, _ivPopFilter = 'all', _ivPopLimit = IV_ROWS_STEP, _ivDetail = null;
        let _ivPopQ = '', _ivQBox = null, _ivComposing = false, _ivRenderLater = false;   // 내역 검색어 · 검색창 요소(한 번 만들어 계속 재사용) · 한글 조합 중 여부
        let _ivDates = null, _ivDatesAt = 0, _ivCalOpen = false, _ivCalYm = null;
        const _ivDetailCache = {};

        const $iv = id => document.getElementById(id);
        const ivEl = (tag, cls, text) => { const el = document.createElement(tag); if (cls) el.className = cls; if (text !== undefined && text !== null) el.textContent = text; return el; };
        const ivSafe = fn => function () { try { return fn.apply(this, arguments); } catch (e) { console.warn('[BB] 개입카드 오류:', e && e.message); } };
        const ivOpDate = () => attYmd(attKst(Date.now() - 7 * 3600 * 1000));   // 근무일 = 07:00 기준
        const ivMD = ymd => { const p = ymd.split('-'); return (+p[1]) + '/' + (+p[2]); };
        const ivDur = sec => (sec == null ? '-' : Math.floor(sec / 60) + '분 ' + (Math.round(sec) % 60) + '초');
        const ivHMS = ms => { const d = attKst(ms); return attPad(d.getUTCHours()) + ':' + attPad(d.getUTCMinutes()) + ':' + attPad(d.getUTCSeconds()); };
        // 조사: 마지막 글자에 받침이 있으면 a, 없으면 b (이/가, 을/를, 은/는)
        const ivJosa = (word, a, b) => {
            const c = String(word || '').charCodeAt(String(word || '').length - 1);
            if (c < 0xAC00 || c > 0xD7A3) return b;
            return (c - 0xAC00) % 28 ? a : b;
        };
        const ivWho = x => { const nm = (x && x.n && !BBADM.hidden(x.n)) ? x.n : '다른 사람'; return nm + (x && x.k === 'i' ? '(추정)' : '') + ivJosa(nm, '이', '가'); };
        const ivGap = s => (s < 1 ? '바로 뒤' : s < 60 ? s + '초 뒤' : Math.floor(s / 60) + '분 ' + (s % 60) + '초 뒤');

        /* ───────── 스타일 (이 섹션 전용, 런타임 삽입) ───────── */
        const st = document.createElement('style');
        st.id = 'bb-iv-style';
        st.textContent = `
        .bb-mm-head.bb-iv-hd { padding-left:66px; }   /* 왼쪽 '« 개입 현황' 버튼 자리 (오른쪽 '이석 »' 버튼 자리와 대칭) */
        .bb-mm-goiv { position:absolute; left:8px; top:50%; transform:translateY(-50%); height:auto; padding:5px 9px; gap:5px; }
        #bb-iv-page { position:absolute; inset:0; z-index:6; display:flex; flex-direction:column; background:var(--sur); font-family:'Paperlogy','Lato',-apple-system,sans-serif;
            transform:translateX(-100%); visibility:hidden; transition:transform .32s cubic-bezier(.4,0,.2,1), visibility 0s linear .32s; }
        #bb-iv-page.open { transform:translateX(0); visibility:visible; transition:transform .32s cubic-bezier(.4,0,.2,1), visibility 0s; }
        .bb-iv-head { flex:0 0 auto; position:relative; padding:6px 8px; background:var(--sur); border-bottom:1px solid var(--bd); display:grid; grid-template-columns:auto minmax(0,1fr) auto; column-gap:8px; row-gap:6px; align-items:center; z-index:3; }
        .bb-iv-head .bb-att-title { grid-column:2; }
        .bb-iv-head .bb-att-r2 { grid-column:2; }
        #bb-iv-help-btn { grid-column:1; grid-row:1 / 3; align-self:stretch; height:auto; padding:0 8px; }
        #bb-iv-stats-btn { grid-column:3; grid-row:1 / 3; align-self:stretch; height:auto; padding:0 8px; }   /* '사용 설명'(왼쪽)과 좌우 대칭으로 오른쪽 */
        #bb-iv-help-btn.on { border-color:var(--bl); color:var(--bl); background:var(--bl2, #dbe8fd); }
        .bb-iv-help { display:none; position:absolute; left:8px; right:8px; top:100%; margin-top:4px; max-height:60vh; overflow-y:auto; padding:12px 14px; background:var(--sur); border:1.5px solid var(--bd2); border-radius:10px; box-shadow:0 10px 28px rgba(0,0,0,.35); font-size:calc(15px * var(--bb-ts, 1)); line-height:2.1; color:var(--tx); word-break:keep-all; overflow-wrap:anywhere; }
        .bb-iv-help.open { display:block; }
        #bb-iv-back { grid-column:3; grid-row:1 / 3; align-self:stretch; height:auto; padding:0 7px; gap:3px; }
        .bb-iv-kpis { flex:0 0 auto; display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); background:var(--sur2); border-bottom:1px solid var(--bd); }
        .bb-iv-kpi { padding:6px 8px; display:flex; flex-direction:column; gap:1px; border-left:1px solid var(--bd); }
        .bb-iv-kpi:first-child { border-left:0; }
        .bb-iv-kpi .l { font-size:calc(13px * var(--bb-ts, 1)); color:var(--mu); }
        .bb-iv-kpi .v { font-size:calc(20px * var(--bb-ts, 1)); font-weight:900; white-space:nowrap; }
        .bb-iv-kpi .v small { margin-left:3px; font-size:calc(13px * var(--bb-ts, 1)); color:var(--mu); font-weight:700; }
        .bb-iv-notes { flex:0 0 auto; display:flex; flex-wrap:wrap; gap:5px; padding:5px 8px; border-bottom:1px solid var(--bd); background:var(--sur); }
        .bb-iv-notes:empty { display:none; }
        .bb-iv-note { height:22px; padding:0 9px; border-radius:999px; border:1.5px solid var(--bd2); font-size:calc(13.5px * var(--bb-ts, 1)); color:var(--tx); background:var(--sur2); cursor:pointer; display:inline-flex; align-items:center; font-family:inherit; }
        .bb-iv-sort { margin-left:auto; }
        .bb-iv-note:hover { border-color:var(--mu); }
        .bb-iv-body { flex:1 1 auto; min-height:0; overflow-y:auto; padding:6px; display:flex; flex-direction:column; gap:5px; }
        .bb-iv-row { flex:0 0 auto; box-sizing:border-box; display:grid; grid-template-columns:minmax(0,1fr) 62px; column-gap:8px; align-items:center; padding:7px 9px; border-radius:9px; border:2px solid var(--bd2); background:var(--sur); cursor:pointer; }
        .bb-iv-row:hover { border-color:#f9a8d4; box-shadow:0 0 0 1px #f9a8d4; }   /* 다중 모니터링 기체 그리드(.bb-mm-card:hover)와 같은 분홍 외곽선 */
        .bb-iv-row.sel { border-color:#f9a8d4; box-shadow:0 0 0 1px #f9a8d4; }   /* 클릭해서 상세 팝업이 뜬 카드 — 검정 outline 대신 호버와 같은 분홍 외곽선을 고정 표시 (마우스가 비켜나도 겹쳐 보이지 않게) */
        .bb-iv-row.brk { background:rgba(233,184,36,.2); }
        .bb-iv-row.off { opacity:.55; }
        .bb-iv-mid { min-width:0; display:flex; flex-direction:column; gap:4px; }
        .bb-iv-l1 { display:flex; align-items:baseline; gap:6px; min-width:0; white-space:nowrap; }
        .bb-iv-nm { font-size:calc(16.5px * var(--bb-ts, 1)); font-weight:700; color:var(--tx); }
        .bb-iv-meta { font-size:calc(13px * var(--bb-ts, 1)); color:var(--mu); overflow:hidden; text-overflow:ellipsis; }
        .bb-iv-badge { padding:0 6px; border-radius:999px; border:1px solid #d99a06; background:#fbe9a8; color:#8a5a00; font-weight:900; font-size:calc(12px * var(--bb-ts, 1)); line-height:15px; flex:none; }
        .bb-iv-badge.off { border-color:var(--bd2); background:var(--sur2); color:var(--mu); font-weight:700; }
        .bb-iv-badge.mgr { border-color:#c98e0a; background:linear-gradient(180deg,#fde68a,#f5b82e); color:#5a3b00; }
        #bb .bb-iv-badge.mgr { font-weight:700 !important; }
        .bb-iv-segs { display:flex; gap:2px; height:8px; width:70%; align-self:flex-end; }   /* 가로 폭 70% 로 오른쪽 정렬 (너비를 바꾸려면 이 70%) */
        .bb-iv-seg { flex:1; height:8px; border-radius:2px; box-sizing:border-box; }
        .bb-iv-seg.n0 { background:rgba(0,0,0,.06); }
        .bb-iv-seg.n1 { background:#d3d1c7; }
        .bb-iv-seg.n2 { background:#a9dc8a; }
        .bb-iv-seg.n3 { background:#22c55e; }
        .bb-iv-seg.ov-b { background:repeating-linear-gradient(135deg,#e9b824 0 3px,#f7dc6a 3px 6px); }
        .bb-iv-seg.ov-m { background:repeating-linear-gradient(135deg,#c3a6f0 0 3px,#e7dcfa 3px 6px); }
        .bb-iv-seg.ov-s { background:repeating-linear-gradient(135deg,#86bff2 0 3px,#d5eafc 3px 6px); }
        .bb-iv-seg.fut { background:transparent; border:1.5px dotted var(--bd2); }
        .bb-iv-seg.cur { box-shadow:0 0 0 1.5px var(--bl); }
        .bb-iv-cnt { text-align:right; white-space:nowrap; }
        .bb-iv-cnt .c { font-size:calc(20px * var(--bb-ts, 1)); font-weight:900; line-height:1.1; }
        .bb-iv-cnt .c small { margin-left:2px; font-size:calc(13px * var(--bb-ts, 1)); color:var(--mu); font-weight:700; }
        .bb-iv-cnt .a { font-size:calc(12.5px * var(--bb-ts, 1)); color:var(--mu); margin-top:2px; }
        .bb-iv-msg { padding:34px 8px; text-align:center; font-size:calc(15px * var(--bb-ts, 1)); color:var(--mu); }
        .bb-iv-msg.warn { color:#c2410c; }
        .bb-iv-legend { flex:0 0 auto; display:flex; justify-content:center; align-items:center; gap:10px; padding:5px 6px 6px; border-top:1px solid var(--bd); font-size:calc(13.5px * var(--bb-ts, 1)); color:var(--mu); white-space:nowrap; }
        .bb-iv-legend i { display:inline-block; width:14px; height:6px; border-radius:1px; vertical-align:middle; margin-right:4px; }
        .bb-iv-cal-h { display:flex; align-items:center; justify-content:space-between; margin-bottom:6px; }
        .bb-iv-cal-h .t { font-size:calc(16px * var(--bb-ts, 1)); color:var(--tx); }
        .bb-iv-cal-h button { height:24px; min-width:28px; padding:0 8px; }
        .bb-iv-cal-h button[disabled] { opacity:.35; cursor:default; }

        #bb-iv-pop {
            --bg:#f2e4c4; --sur:#f8f3e6; --sur2:#efe6d2; --bd:#cabf9d; --bd2:#b3a687; --tx:#2b2418; --mu:#7a6f5c;
            --rd:#ef4444; --or:#f97316; --bl:#3b82f6; --gn:#22c55e;
            display:none; position:fixed; width:490px; max-width:96vw; flex-direction:column; color:var(--tx); font-family:'Paperlogy','Lato',-apple-system,sans-serif;
            border:3px solid transparent; border-radius:14px;
            transform:scale(var(--bb-pop-zoom,1)); transform-origin:center center;   /* #bb 밖 최상위 패널 — 본판 줌에 맞춰 커지도록(축소는 안 함) */
            background-image:linear-gradient(var(--sur),var(--sur)), linear-gradient(135deg, #d9b8ff, #9333ea);
            background-origin:border-box; background-clip:padding-box,border-box;
            box-shadow:0 18px 46px rgba(0,0,0,.45); z-index:99999998; box-sizing:border-box; overflow:hidden;
        }
        #bb-iv-pop * { box-sizing:border-box; }
        #bb-iv-pop.open { display:flex; }
        .bb-iv-ph { flex:0 0 auto; padding:12px 16px 10px; display:flex; flex-direction:column; gap:10px; }
        .bb-iv-pt { display:flex; align-items:baseline; gap:8px; }
        .bb-iv-pt b { font-size:calc(22px * var(--bb-ts, 1)); font-weight:900; }
        .bb-iv-pt span { font-size:calc(14.5px * var(--bb-ts, 1)); color:var(--mu); }
        .bb-iv-pt .x { margin-left:auto; color:#b91c1c; font-size:calc(18px * var(--bb-ts, 1)); font-weight:900; padding:0 4px; cursor:pointer; }
        .bb-iv-pt .bg { padding:1px 8px; border-radius:999px; border:1px solid #d99a06; background:#fbe9a8; color:#8a5a00; font-size:calc(13px * var(--bb-ts, 1)); font-weight:900; }
        .bb-iv-pt .off { padding:1px 8px; border-radius:999px; border:1px solid var(--bd2); background:var(--sur2); color:var(--mu); font-size:calc(13px * var(--bb-ts, 1)); font-weight:700; }
        .bb-iv-pt .mgr { padding:1px 8px; border-radius:999px; border:1px solid #c98e0a; background:linear-gradient(180deg,#fde68a,#f5b82e); color:#5a3b00; font-size:11px; }
        #bb .bb-iv-pt .mgr { font-weight:700 !important; }
        .bb-iv-pk { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:6px; }
        .bb-iv-pk div { padding:6px 8px; border-radius:8px; background:var(--sur2); border:1px solid var(--bd); }
        .bb-iv-pk .l { font-size:calc(13px * var(--bb-ts, 1)); color:var(--mu); border:0; padding:0; background:none; }
        .bb-iv-pk .v { font-size:calc(19px * var(--bb-ts, 1)); font-weight:900; border:0; padding:0; background:none; white-space:nowrap; }
        .bb-iv-pk .v small { margin-left:3px; font-size:calc(13px * var(--bb-ts, 1)); color:var(--mu); font-weight:700; }
        .bb-iv-hrs { display:flex; flex-direction:column; gap:4px; }
        .bb-iv-hb, .bb-iv-hl { display:flex; gap:6px; }
        .bb-iv-hb { align-items:flex-end; height:74px; }
        .bb-iv-hc { flex:1; min-width:0; height:100%; display:flex; flex-direction:column; justify-content:flex-end; align-items:center; gap:2px; }
        .bb-iv-hc span { font-size:calc(13px * var(--bb-ts, 1)); font-weight:700; color:var(--mu); text-align:center; white-space:pre-line; line-height:1.15; }
        .bb-iv-hc div { width:100%; border-radius:3px; }
        .bb-iv-hc div.n0 { background:rgba(0,0,0,.06); }
        .bb-iv-hc div.n1 { background:#d3d1c7; }
        .bb-iv-hc div.n2 { background:#a9dc8a; }
        .bb-iv-hc div.n3 { background:#22c55e; }
        .bb-iv-hc div.ov-b { background:repeating-linear-gradient(135deg,#e9b824 0 3px,#f7dc6a 3px 6px); }
        .bb-iv-hc div.ov-m { background:repeating-linear-gradient(135deg,#c3a6f0 0 3px,#e7dcfa 3px 6px); }
        .bb-iv-hc div.ov-s { background:repeating-linear-gradient(135deg,#86bff2 0 3px,#d5eafc 3px 6px); }
        .bb-iv-hc div.fut { background:transparent; border:1.5px dashed var(--bd); }
        .bb-iv-hc.cur span { color:var(--bl); }
        .bb-iv-hl span { flex:1; text-align:center; font-size:calc(12.5px * var(--bb-ts, 1)); color:var(--mu); }
        .bb-iv-fl { display:flex; gap:5px; align-items:center; flex-wrap:wrap; }
        .bb-iv-chip { height:24px; padding:0 10px; border-radius:999px; border:1.5px solid var(--bd2); background:transparent; color:var(--tx); font-size:calc(14px * var(--bb-ts, 1)); display:inline-flex; align-items:center; cursor:pointer; font-family:inherit; }
        .bb-iv-chip.on { border-color:var(--tx); background:var(--tx); color:var(--sur); font-weight:700; }
        .bb-iv-fl .hint { margin-left:auto; font-size:calc(13px * var(--bb-ts, 1)); color:var(--mu); }
        /* 내역 검색창 — 칩 줄 오른쪽(원래 안내 문구 자리). 높이·최대 너비 고정이라 입력해도 헤더가 들썩이지 않음 */
        .bb-iv-q { margin-left:auto; position:relative; flex:1 1 150px; min-width:150px; max-width:230px; height:24px; }
        .bb-iv-q input { width:100%; height:100%; padding:0 24px 0 9px; border-radius:8px; border:1.5px solid var(--bd2); background:var(--sur2); color:var(--tx); font-family:inherit; font-size:calc(13px * var(--bb-ts, 1)); font-weight:400; outline:none; user-select:text; -webkit-user-select:text; }
        .bb-iv-q input::placeholder { color:var(--mu); opacity:.85; }
        .bb-iv-q input:focus { border-color:var(--bl); }
        .bb-iv-q .qx { position:absolute; right:3px; top:50%; transform:translateY(-50%); width:18px; height:18px; display:none; align-items:center; justify-content:center; border-radius:50%; color:var(--mu); font-size:calc(11px * var(--bb-ts, 1)); cursor:pointer; }
        .bb-iv-q .qx:hover { background:rgba(0,0,0,.08); color:var(--tx); }
        .bb-iv-q.has .qx { display:flex; }
        .bb-iv-tb { scrollbar-gutter:stable; }   /* 검색 결과가 짧아져 스크롤바가 사라져도 목록 폭이 변하지 않게 */
        .bb-iv-th { flex:0 0 auto; display:grid; grid-template-columns:64px minmax(0,1fr) 84px; gap:8px; padding:5px 16px; border-top:1px solid var(--bd); border-bottom:2px solid var(--bd); background:var(--sur2); font-size:calc(14px * var(--bb-ts, 1)); font-weight:700; color:var(--mu); }
        .bb-iv-th span:last-child { text-align:right; }
        .bb-iv-tb { flex:1 1 auto; min-height:0; overflow-y:auto; overflow-x:hidden; padding:0 8px 6px 16px; }
        .bb-iv-tr { display:grid; grid-template-columns:64px minmax(0,1fr) 84px; gap:8px; padding:7px 4px; border-bottom:1px solid var(--bd); align-items:center; }
        .bb-iv-tr.ab { background:rgba(249,115,22,.08); }
        .bb-iv-tr .t { font-size:calc(15px * var(--bb-ts, 1)); color:var(--mu); font-variant-numeric:tabular-nums; }
        .bb-iv-tr .m { min-width:0; }
        .bb-iv-tr .m1 { font-size:calc(16px * var(--bb-ts, 1)); font-weight:700; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
        .bb-iv-tr .m2 { font-size:calc(13.5px * var(--bb-ts, 1)); color:var(--mu); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
        .bb-iv-tr .m3 { font-size:calc(13px * var(--bb-ts, 1)); color:#c2410c; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
        .bb-iv-tr .d { min-width:0; text-align:right; white-space:nowrap; overflow:hidden; }
        .bb-iv-tr .d1 { font-size:calc(15.5px * var(--bb-ts, 1)); font-variant-numeric:tabular-nums; }
        .bb-iv-tr .d1.long { color:#e11d74; font-weight:700; }
        .bb-iv-tr .d2 { font-size:calc(12.5px * var(--bb-ts, 1)); color:var(--mu); }
        .bb-iv-tr .d2.ab { color:#c2410c; font-weight:700; }
        .bb-iv-tr .d2.inf { color:#b45309; font-weight:700; }
        .bb-iv-tr .who { display:inline-block; margin-right:5px; padding:0 6px; border-radius:6px; background:var(--sur2); border:1px solid var(--bd); font-size:calc(13.5px * var(--bb-ts, 1)); font-weight:700; }
        .bb-iv-more { padding:9px; text-align:center; font-size:calc(14.5px * var(--bb-ts, 1)); color:var(--bl); font-weight:700; cursor:pointer; text-decoration:underline; }
        .bb-iv-pf { flex:0 0 auto; padding:5px 16px 7px; border-top:1px solid var(--bd); font-size:calc(13px * var(--bb-ts, 1)); color:var(--mu); display:flex; gap:10px; white-space:nowrap; }
        .bb-iv-pf span:last-child { margin-left:auto; }
        `;
        document.head.appendChild(st);

        /* ───────── 화면 요소 붙이기 ───────── */
        const box = document.querySelector('.bb-mm-box');
        const track = $iv('bb-mm-track');
        const page = ivEl('div'); page.id = 'bb-iv-page';
        page.innerHTML =
            '<div class="bb-iv-head">' +
              '<button class="bb-mm-nav" id="bb-iv-help-btn" title="이 화면 사용 설명"><span class="tx"><span class="l1">사용</span><span class="l2">설명</span></span></button>' +
              '<div class="bb-att-title" id="bb-iv-title">개입카드 현황</div>' +
              '<div class="bb-att-r2">' +
                '<button class="bb-mm-nav bb-att-mbtn" id="bb-iv-today">오늘</button>' +
                '<button class="bb-mm-nav bb-att-mbtn" id="bb-iv-cal-btn">달력</button>' +
                '<button class="bb-mm-nav" id="bb-iv-all" title="그날 전체 처리 내역">자세히</button>' +
                '<span class="bb-att-stat" id="bb-iv-stat"></span>' +
              '</div>' +
              '<button class="bb-mm-nav" id="bb-iv-tr-btn" title="시간대별 처리 추이 (근무일 선택, 사람별 막대)"><span class="tx"><span class="l1">시간</span><span class="l2">추이</span></span></button>' +
              '<button class="bb-mm-nav" id="bb-iv-stats-btn" title="개인별 누적 개입 건수 (근무일수 포함)"><span class="tx"><span class="l1">누적</span><span class="l2">통계</span></span></button>' +
              '<button class="bb-mm-nav bb-att-back" id="bb-iv-back" title="다중 모니터링으로 돌아가기"><span class="tx"><span class="l1">다중</span><span class="l2">미갱신</span></span><span class="ar">»</span></button>' +
              '<div class="bb-att-cal" id="bb-iv-cal"></div>' +
              '<div class="bb-iv-help" id="bb-iv-help"></div>' +
            '</div>' +
            '<div class="bb-iv-kpis" id="bb-iv-kpis"></div>' +
            '<div class="bb-iv-notes" id="bb-iv-notes"></div>' +
            '<div class="bb-iv-body" id="bb-iv-body"></div>' +
            '<div class="bb-iv-legend">' +
              '<span title="휴게시간으로 잡힌 시간대 (그 시간에 처리한 건이 있어도 카드에서는 빗금 유지, 자세히에서 건수만큼 막대가 높아짐)"><i style="background:repeating-linear-gradient(135deg,#e9b824 0 2px,#f7dc6a 2px 4px)"></i>휴게시간</span>' +
              '<span title="업무 배정표(daily_tasks)상 다중 모니터링을 하는 시간대"><i style="background:repeating-linear-gradient(135deg,#c3a6f0 0 2px,#e7dcfa 2px 4px)"></i>다중 모니터링</span>' +
              '<span title="업무 배정표(daily_tasks)상 부산국립과학관 임무를 하는 시간대"><i style="background:repeating-linear-gradient(135deg,#86bff2 0 2px,#d5eafc 2px 4px)"></i>부산국립과학관</span>' +
            '</div>';
        page.inert = true;
        box.appendChild(page);
        $iv('bb-iv-help').innerHTML = IV_HELP;   // 직접 쓴 안내문(줄바꿈 = <br>)

        const pop = ivEl('div'); pop.id = 'bb-iv-pop';
        document.body.appendChild(pop);

        // 다중 모니터링 제목 왼쪽의 진입 버튼 (오른쪽 '이석 »' 과 대칭)
        const mmHead = document.querySelector('#bb-mm-page-multi .bb-mm-head');
        if (mmHead) {
            mmHead.classList.add('bb-iv-hd');
            const go = ivEl('button', 'bb-mm-nav bb-mm-goiv'); go.id = 'bb-iv-go'; go.title = '개입카드 현황으로 전환';
            go.innerHTML = '<span class="ar">«</span><span class="tx"><span class="l1">개입</span><span class="l2">현황</span></span>';
            mmHead.appendChild(go);
        }

        /* ───────── 데이터 ───────── */
        const ivDateNow = () => _ivDate || ivOpDate();
        /* ───────── 확정된 지난 날짜는 이 브라우저에서 딱 1번만 받는다 ─────────
           · 근무일은 07:00 마감 — ivOpDate() 보다 이전 날짜 = 확정(더는 안 바뀜). 오늘(진행 중)은 예전처럼 계속 갱신.
           · 확정 날짜의 하루 요약은 localStorage(bbIvDayV1:날짜) + 메모리에 보관 → 새로고침/재접속 후에도 다시 받지 않음 (최근 31일, 그보다 옛날은 메모리에만)
           · '확정 여부'는 요청을 보내는 순간 기준으로 판단해 표시(_fin) — 어젯밤(진행 중)에 받아 둔 사본은 확정본으로 취급하지 않는다 */
        const IV_DAY_PFX = 'bbIvDayV1:', IV_DAY_KEEP = 31;
        const _ivDayMem = {};
        const ivFinal = d => /^\d{4}-\d{2}-\d{2}$/.test(String(d || '')) && d < ivOpDate();
        function ivDayGet(d) {
            if (_ivDayMem[d]) return _ivDayMem[d];
            try {
                const raw = localStorage.getItem(IV_DAY_PFX + d); if (!raw) return null;
                const o = JSON.parse(raw);
                if (o && o.ok === true && o.date === d && Array.isArray(o.people)) { _ivDayMem[d] = raw; return raw; }
                localStorage.removeItem(IV_DAY_PFX + d);   // 깨진 저장본은 버림
            } catch (e) { /* 저장소 접근 불가 → 메모리만 */ }
            return null;
        }
        function ivDaySet(d, raw) {
            _ivDayMem[d] = raw;
            const own = () => { const a = []; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i) || ''; if (k.startsWith(IV_DAY_PFX)) a.push(k.slice(IV_DAY_PFX.length)); } } catch (e) { /* 무시 */ } return a.sort(); };
            try {
                try { localStorage.setItem(IV_DAY_PFX + d, raw); }
                catch (e) { const olds = own().filter(x => x < d); for (const o of olds) { try { localStorage.removeItem(IV_DAY_PFX + o); localStorage.setItem(IV_DAY_PFX + d, raw); break; } catch (e2) { /* 계속 비움 */ } } }   // 용량 부족 → 가장 오래된 날부터 비우며 재시도
                const all = own(); while (all.length > IV_DAY_KEEP) { try { localStorage.removeItem(IV_DAY_PFX + all.shift()); } catch (e) { break; } }
            } catch (e) { /* 저장 못 해도 이번 화면에는 지장 없음 */ }
        }
        async function ivRefresh(force) {
            if (_ivBusy && !force) return;
            _ivBusy = true;
            const seq = ++_ivSeq, want = _ivDate;
            const fin = !!want && ivFinal(want);   // 요청 시작 시점에 이미 확정된 날짜인가
            try {
                let d = null, fromStore = false;
                if (fin) { const raw = ivDayGet(want); if (raw) { try { d = JSON.parse(raw); fromStore = true; } catch (e) { d = null; } } }   // 확정 날짜: 저장본이 있으면 서버에 요청하지 않음
                let rawNew = null;
                if (!d) {
                    d = await attFetchJson(IV_API + '?view=summary' + (want ? '&date=' + want : ''));
                    if (seq !== _ivSeq) return;   // 그 사이 날짜를 바꿨음
                    if (!d || d.ok !== true || !Array.isArray(d.people)) throw new Error('데이터 형식 오류');
                    if (fin && d.date === want) rawNew = JSON.stringify(d);   // 예외 보정 전 원본을 보관 (보정은 보여 줄 때마다 다시 적용)
                }
                if (seq !== _ivSeq) return;
                if (rawNew) ivDaySet(want, rawNew);
                ivApplyExceptions(d);
                _ivData = d; _ivData._at = Date.now(); _ivData._fin = fin && (fromStore || !!rawNew); _ivFail = false;
            } catch (e) {
                if (seq !== _ivSeq) return;
                console.warn('[BB] 개입카드 갱신 실패:', e.message);
                _ivFail = true;
            } finally { _ivBusy = false; }
            ivRender();
            if (_ivPopKey && !_ivFail) ivLoadDetail(true);   // 열려 있는 팝업도 함께 갱신
        }

        /* ───────── 목록 화면 ───────── */
        function ivHourLabels(p) {
            const m = /^(\d{2})/.exec(p.shift || '');
            if (!m || !p.hours) return [];
            return p.hours.map((_, i) => (+m[1] + i) % 24);
        }
        // 관리자 5명: 근무시간 옆에 골드 뱃지 (표시만 바꿈 — 정렬·막대·집계 데이터는 그대로). 김용욱은 시간 표기 없음, 차현모는 09-18 고정
        const IV_MGR = [['김용욱', '주간 관리자', ''], ['차현모', '주간 관리자', '09-18'], ['안혜림', '주간 관리자', '09-18'], ['박수연', '야간 관리자', '18-03'], ['신지섭', '야간 관리자', '18-03']];
        const ivMgrOf = p => { const t = String(p && p.name != null ? p.name : ''); return IV_MGR.find(m => t.includes(m[0])) || null; };
        const ivShiftTxt = p => { const m = ivMgrOf(p); if (!m) return p.shift || ''; if (m[0] === '김용욱') return ''; if (m[0] === '차현모') return '09-18'; return p.shift || m[2]; };
        const ivMgrBadge = (p, cls) => { const m = ivMgrOf(p); return m ? ivEl('span', cls, m[1]) : null; };
        const ivLvl = (c, scale) => (c >= scale[3] ? 'n3' : c >= scale[2] ? 'n2' : c >= scale[1] ? 'n1' : 'n0');
        // 시간 칸 구분(서버 ov): b 휴게 / m 다중 모니터링 / s 부산국립과학관. 옛 서버 응답(ov 없음)이면 brkIdx로 대신한다.
        const IV_OV_NAME = { b: '휴게시간', m: '다중 모니터링', s: '부산국립과학관' };
        const ivOv = (p, i) => (p.ov ? p.ov[i] || '' : i === p.brkIdx ? 'b' : '');
        function ivSegs(p, scale) {
            const wrap = ivEl('div', 'bb-iv-segs');
            const labels = ivHourLabels(p);
            (p.hours || []).forEach((c, i) => {
                const s = ivEl('span', 'bb-iv-seg');
                const o = ivOv(p, i);
                // 휴게·다중·과학관 칸은 그 시간에 처리한 건이 있어도 항상 빗금(칸이 좁아 색 구분이 어렵다). 건수는 툴팁/자세히에서 본다.
                if (o) s.classList.add('ov-' + o);
                else if (p.futFrom >= 0 && i >= p.futFrom) s.classList.add('fut');
                else s.classList.add(ivLvl(c, scale));
                if (i === p.curIdx) s.classList.add('cur');
                s.title = attPad(labels[i]) + '시' + (c > 0 ? ' · ' + c + '건' : '') + (o ? ' · ' + IV_OV_NAME[o] : '');
                wrap.appendChild(s);
            });
            return wrap;
        }
        // 정렬: 'shift' = 출근 시각 순(순위 없음, 기본) / 'cnt' = 처리 건수 순. 퇴근·출근 전은 어느 쪽이든 아래로.
        function ivShiftKey(p) {
            const m = /^(\d{2})(?::(\d{2}))?[–-](\d{2})/.exec(p.shift || '');
            if (!m) return [9999, 9999];
            let st = +m[1] * 60 + (+m[2] || 0);
            if (st < 420) st += 1440;                      // 07:00 시작 근무일 기준 (00~06시 시작은 뒤로)
            return [st, +m[3]];
        }
        function ivSortPeople(list) {
            if (_ivSort === 'cnt') return list.slice();    // 서버가 이미 건수순
            return list.slice().sort((a, b) => {
                const ka = ivShiftKey(a), kb = ivShiftKey(b);
                return Number(a.off) - Number(b.off) || ka[0] - kb[0] || ka[1] - kb[1] || String(a.name).localeCompare(String(b.name), 'ko');
            });
        }
        function ivRender() {
            const title = $iv('bb-iv-title'), stat = $iv('bb-iv-stat'), body = $iv('bb-iv-body'), kp = $iv('bb-iv-kpis'), nt = $iv('bb-iv-notes');
            const date = ivDateNow(), isToday = date === ivOpDate();
            $iv('bb-iv-today').classList.toggle('on', isToday);
            $iv('bb-iv-cal-btn').classList.toggle('on', !isToday);
            const d = _ivData && _ivData.date === date ? _ivData : null;
            title.replaceChildren();
            title.append('개입카드 현황 (' + ivMD(date) + ')');
            if (!d) {
                kp.replaceChildren(); nt.replaceChildren(); stat.textContent = '';
                const m = ivEl('div', 'bb-iv-msg' + (_ivFail ? ' warn' : ''), _ivFail ? '불러오지 못했습니다. ' : '불러오는 중…');
                if (_ivFail) { const r = ivEl('span', 'bb-att-retry', '다시 시도'); r.addEventListener('click', ivSafe(() => ivRefresh(true))); m.appendChild(r); }
                body.replaceChildren(m);
                return;
            }
            const T = d.totals || {};
            title.append(ivEl('span', 'sep', ' - '));
            if (isToday) title.append('오늘 ');
            else { const pst = ivEl('span', 'past', '과거 '); title.appendChild(pst); }
            const cntEl = ivEl('span', 'n', (T.solved || 0) + '건');
            cntEl.style.cssText = 'font-weight:900;color:#c2410c';
            title.appendChild(cntEl);
            // 기준 시각 = 서버에서 데이터를 실제로 받아온 시각 (갱신에 실패하면 마지막으로 받은 시각을 경고색으로)
            // 기준 시각 = 확장프로그램이 GitHub에 마지막으로 올린 시각 (화면에 보이는 데이터는 그 시각까지의 내용). 못 알면 받아온 시각에 '경'
            const up = Math.max(0, ...Object.values(d.pcs || {}).map(x => (x && x.ts) || 0));
            const stale = up > 0 && Date.now() - up > 10 * 60 * 1000;
            stat.textContent = !isToday ? '' : up > 0 ? (_ivFail || stale ? '⚠ ' : '') + attHM(up) + ' 기준' : (_ivFail ? '⚠ ' : '') + attHM(d._at || d.asOf) + ' 경';
            stat.title = up > 0 ? '확장프로그램이 데이터를 마지막으로 올린 시각 (약 3분 간격)' + (stale ? ' — 10분 넘게 올라오지 않았습니다' : '') : '이 화면이 데이터를 받아온 시각';
            stat.classList.toggle('warn', _ivFail || stale);

            const k = (l, v, u) => { const e = ivEl('div', 'bb-iv-kpi'); e.appendChild(ivEl('span', 'l', l)); const s = ivEl('span', 'v', v); if (u) s.appendChild(ivEl('small', '', u)); e.appendChild(s); return e; };
            kp.replaceChildren(k('처리 건수', String(T.solved || 0), '건'), k('처리 인원', String(T.people || 0), '명'), k('평균 처리시간', T.avgSec == null ? '-' : ivDur(T.avgSec)));

            const chips = [];
            const chip = (label, n, name, flt) => { if (n > 0) { const b = ivEl('button', 'bb-iv-note', label + ' ' + n); b.dataset.name = name; b.dataset.flt = flt; chips.push(b); } };
            chip('추정', T.inferred, '__all', 'inf');
            chip('이탈', T.abandoned, '__all', 'ab');
            chip('특정 불가', T.unresolved, '__all', 'unk');   // 세 칩 모두 같은 '자세히' 창을 열고 필터만 다르게
            const sb = ivEl('button', 'bb-iv-note bb-iv-sort', _ivSort === 'cnt' ? '건수 순' : '근무시간 순');
            sb.title = '목록 정렬 방식 바꾸기';
            sb.dataset.sort = '1';
            chips.push(sb);
            nt.replaceChildren(...chips);

            const scale = d.scale || [0, 1, 3, 6];
            const rows = [];
            ivSortPeople(d.people).forEach((p) => {
                if (!p.solved && !p.hours && !p.inferred && !p.abandoned) return;
                if (BBRESIGN.hidden(p.name) || BBADM.hidden(p.name)) return;   // 퇴사 다음달 1일부터 가림 · 관리자는 항상 가림 (집계 숫자는 그대로)
                const r = ivEl('div', 'bb-iv-row');
                r.dataset.name = p.name;
                if (p.onBreak) r.classList.add('brk');
                if (p.off) r.classList.add('off');
                if (_ivPopName === p.name) r.classList.add('sel');
                const mid = ivEl('div', 'bb-iv-mid');
                const l1 = ivEl('div', 'bb-iv-l1');
                l1.appendChild(BBRESIGN.fill(ivEl('span', 'bb-iv-nm'), p.name));
                l1.appendChild(ivEl('span', 'bb-iv-meta', ivShiftTxt(p)));
                { const mb = ivMgrBadge(p, 'bb-iv-badge mgr'); if (mb) l1.appendChild(mb); }
                if (p.onBreak) l1.appendChild(ivEl('span', 'bb-iv-badge', '휴게중'));
                else if (p.off) l1.appendChild(ivEl('span', 'bb-iv-badge off', p.offKind === 'before' ? '출근 전' : '퇴근'));
                mid.appendChild(l1);
                if (p.hours) mid.appendChild(ivSegs(p, scale));
                r.appendChild(mid);
                const c = ivEl('div', 'bb-iv-cnt');
                const cc = ivEl('div', 'c', String(p.solved)); cc.appendChild(ivEl('small', '', '건'));
                c.appendChild(cc);
                c.appendChild(ivEl('div', 'a', p.avgSec == null ? '' : '평균 ' + ivDur(p.avgSec)));
                r.appendChild(c);
                rows.push(r);
            });
            if (!rows.length) rows.push(ivEl('div', 'bb-iv-msg', isToday ? '아직 기록이 없습니다.' : '이 날짜의 기록이 없습니다.'));
            const keep = body.scrollTop;
            body.replaceChildren(...rows);
            body.scrollTop = keep;
        }

        /* ───────── 달력 (이석 화면과 같은 모양 · 로그(JSON)가 있는 날만 선택 가능) ───────── */
        function ivCloseHelp() { $iv('bb-iv-help').classList.remove('open'); $iv('bb-iv-help-btn').classList.remove('on'); }
        function ivToggleHelp() {
            const h = $iv('bb-iv-help'), open = !h.classList.contains('open');
            ivCloseCal(); ivClosePop();
            h.classList.toggle('open', open);
            $iv('bb-iv-help-btn').classList.toggle('on', open);
        }
        function ivCloseCal() { _ivCalOpen = false; $iv('bb-iv-cal').classList.remove('open'); }
        async function ivOpenCal() {
            if (_ivCalOpen) { ivCloseCal(); return; }
            ivClosePop(); ivCloseHelp();
            _ivCalOpen = true;
            const p = ivDateNow().split('-').map(Number);
            _ivCalYm = { y: p[0], m: p[1] };
            $iv('bb-iv-cal').classList.add('open');
            ivRenderCal('loading');
            if (!_ivDates || Date.now() - _ivDatesAt > 60000) {
                try {
                    const d = await attFetchJson(IV_API + '?view=dates');
                    if (!d || d.ok !== true || !Array.isArray(d.dates)) throw new Error('데이터 형식 오류');
                    _ivDates = new Set(d.dates); _ivDatesAt = Date.now();
                } catch (e) { console.warn('[BB] 개입카드 날짜 목록 실패:', e.message); if (_ivCalOpen) ivRenderCal('fail'); return; }
            }
            if (_ivCalOpen) ivRenderCal();
        }
        function ivRenderCal(state) {
            const cal = $iv('bb-iv-cal');
            if (state) { cal.replaceChildren(ivEl('div', 'bb-iv-msg' + (state === 'fail' ? ' warn' : ''), state === 'fail' ? '날짜 목록을 불러오지 못했습니다.' : '불러오는 중…')); return; }
            const y = _ivCalYm.y, m = _ivCalYm.m;
            const all = [..._ivDates].sort();
            const minYm = all.length ? all[0].slice(0, 7) : null, maxYm = all.length ? all[all.length - 1].slice(0, 7) : null;
            const ym = y + '-' + attPad(m);
            const head = ivEl('div', 'bb-iv-cal-h');
            const prev = ivEl('button', 'bb-mm-nav', '‹'), next = ivEl('button', 'bb-mm-nav', '›');
            prev.dataset.mv = '-1'; next.dataset.mv = '1';
            prev.disabled = !minYm || ym <= minYm; next.disabled = !maxYm || ym >= maxYm;
            head.append(prev, ivEl('span', 't', y + '년 ' + m + '월'), next);
            const grid = ivEl('div', 'bb-att-cal-grid');
            ['일', '월', '화', '수', '목', '금', '토'].forEach(d => grid.appendChild(ivEl('div', 'bb-att-dow', d)));
            const dow = new Date(Date.UTC(y, m - 1, 1)).getUTCDay(), dim = new Date(Date.UTC(y, m, 0)).getUTCDate();
            for (let i = 0; i < dow; i++) grid.appendChild(ivEl('div'));
            const today = ivOpDate(), sel = ivDateNow();
            for (let d = 1; d <= dim; d++) {
                const ds = ym + '-' + attPad(d);
                const cell = ivEl('div', 'bb-att-day', String(d));
                if (_ivDates.has(ds)) { cell.classList.add('has'); cell.dataset.date = ds; cell.appendChild(ivEl('span', 'dot')); }
                if (ds === today) cell.classList.add('today');
                if (ds === sel) cell.classList.add('sel');
                grid.appendChild(cell);
            }
            cal.replaceChildren(head, grid);
        }

        /* ───────── 팝업 ───────── */
        function ivPlacePop() {
            const br = page.getBoundingClientRect(), w = pop.offsetWidth;   // [UI 개편] 개입 그리드 자신의 왼쪽
            let left = br.right + 10;   // [admin] 그리드가 왼쪽 절반에 있으므로 팝업은 오른쪽 우선
            if (left + w > window.innerWidth - 8) left = br.left - w - 10;
            pop.style.left = Math.max(8, left) + 'px';
            pop.style.top = Math.max(8, br.top) + 'px';
            pop.style.height = Math.min(br.height, window.innerHeight - 16) + 'px';
        }
        function ivClosePop() {
            _ivPopKey = null; _ivPopName = null; _ivDetail = null; ivClearQuery();
            pop.classList.remove('open');
            document.querySelectorAll('.bb-iv-row.sel').forEach(e => e.classList.remove('sel'));
        }
        function ivOpenPop(name, flt) {
            if (_ivPopName === name && !flt && pop.classList.contains('open')) { ivClosePop(); return; }
            ivCloseCal(); ivCloseHelp();
            _ivPopName = name; _ivPopFilter = flt || 'all'; _ivPopLimit = IV_ROWS_STEP; _ivDetail = null; ivClearQuery();
            _ivPopKey = ivDateNow() + '|' + name;
            document.querySelectorAll('.bb-iv-row').forEach(e => e.classList.toggle('sel', e.dataset.name === name));
            pop.classList.add('open');
            ivPlacePop();
            ivRenderPop();
            ivLoadDetail(false);
        }
        async function ivLoadDetail(silent) {
            const key = _ivPopKey;
            if (!key) return;
            const cached = _ivDetailCache[key], dayNow = ivDateNow();
            if (cached && cached._fin && ivFinal(dayNow)) { _ivDetail = cached; ivRenderPop(); return; }   // 확정 날짜의 내역은 한 번 받으면 다시 받지 않음 (이 화면을 닫기 전까지)
            if (!silent && cached && !(ivFinal(dayNow) && !cached._fin) && Date.now() - cached._at < 20000) { _ivDetail = cached; ivRenderPop(); return; }   // (진행 중에 받은 사본은 확정 직후엔 쓰지 않음)
            try {
                const fin = ivFinal(dayNow);   // 요청 시작 시점 기준
                const d = await attFetchJson(IV_API + '?view=person&name=' + encodeURIComponent(_ivPopName) + '&date=' + dayNow);
                if (!d || d.ok !== true || !Array.isArray(d.rows)) throw new Error('데이터 형식 오류');
                d._at = Date.now(); d._fin = fin;
                _ivDetailCache[key] = d;
                if (_ivPopKey !== key) return;
                _ivDetail = d;
            } catch (e) {
                console.warn('[BB] 개입카드 내역 실패:', e.message);
                if (_ivPopKey !== key) return;
                if (!silent) _ivDetail = { _fail: true };
            }
            ivRenderPop();
        }
        const ivPersonOf = name => (_ivData && _ivData.people.find(p => p.name === name)) || null;
        function ivMatch(r, f) {
            if (f === 'all') return true;
            if (f === 'ok') return r.st === 'resolved' && !r.inf;
            if (f === 'inf') return r.inf;
            if (f === 'unk') return r.n === '';
            if (f === 'ab') return !r.inf && r.n !== '' && (r.st === 'abandoned' || r.st === 'stopped');
            return true;
        }

        /* ───────── 내역 검색 (자세히 · 개인별 공통) ─────────
           · 검색창은 한 번만 만들어 계속 재사용(다시 그려도 입력 중인 글자·커서가 유지됨). 입력하면 아래 목록만 바꾸고 창 크기·헤더는 그대로.
           · 띄어쓰기로 나눈 낱말이 모두 들어간 건만 표시(시각 · 이름 · 카드 · 사유 · 후보 · 추정/이탈 표기). 칩의 건수는 검색과 무관하게 그대로. */
        const ivQHidden = n => (typeof BBADM !== 'undefined' && BBADM && BBADM.hidden) ? BBADM.hidden(n) : false;
        function ivQTerms() { return String(_ivPopQ || '').toLowerCase().split(/\s+/).filter(Boolean); }
        function ivQHay(r) {
            if (r._q == null) {
                const tag = r.inf ? ivBasisShort(r.basis) : r.st === 'abandoned' ? '이탈' : r.st === 'stopped' ? '수집중단' : r.st === 'ongoing' ? '진행중' : '';
                r._q = [ivHMS(r.t), r.n ? r.n + (r.inf ? '?' : '') : '', r.card || '', r.why || '', (r.c || []).filter(n => !ivQHidden(n)).join(' '), tag].join(' ').toLowerCase();
            }
            return r._q;
        }
        const ivQMatch = (r, terms) => !terms.length || terms.every(t => ivQHay(r).indexOf(t) !== -1);
        function ivFillList(tb, foot, d, special) {
            const terms = ivQTerms();
            const list = d.rows.filter(r => ivMatch(r, _ivPopFilter) && !BBADM.hidden(r.n) && ivQMatch(r, terms));   // 관리자가 처리한 건은 목록에서 가림 (위 칩의 건수에는 그대로 포함)
            tb.replaceChildren(); foot.replaceChildren();
            list.slice(0, _ivPopLimit).forEach(r => tb.appendChild(ivRowEl(r, special)));
            if (!list.length) tb.appendChild(ivEl('div', 'bb-iv-msg', terms.length ? '‘' + String(_ivPopQ).trim() + '’ 검색 결과가 없습니다.' : '해당하는 내역이 없습니다.'));
            if (list.length > _ivPopLimit) { const m = ivEl('div', 'bb-iv-more', '더 보기 (' + (list.length - _ivPopLimit) + '건 남음)'); m.dataset.act = 'more'; tb.appendChild(m); }
            foot.append(ivEl('span', '', terms.length ? '검색 결과 ' + list.length + '건' + (list.length > _ivPopLimit ? ' 중 ' + _ivPopLimit + '건 표시' : '') : list.length + '건 중 ' + Math.min(list.length, _ivPopLimit) + '건 표시'), ivEl('span', '', '추정 · 이탈은 건수 제외'));
        }
        function ivApplyQuery(v) {   // 입력할 때: 목록·하단 건수만 다시 채움 (헤더/입력창은 건드리지 않음)
            _ivPopQ = v; _ivPopLimit = IV_ROWS_STEP;
            if (_ivQBox) _ivQBox.classList.toggle('has', !!v);
            const d = _ivDetail && !_ivDetail._fail ? _ivDetail : null;
            const tb = pop.querySelector('.bb-iv-tb'), foot = pop.querySelector('.bb-iv-pf');
            if (!d || !tb || !foot) return;
            ivFillList(tb, foot, d, _ivPopName === '__all' || _ivPopName === '__unresolved');
            tb.scrollTop = 0;
        }
        function ivClearQuery() { _ivPopQ = ''; if (_ivQBox) { _ivQBox.firstChild.value = ''; _ivQBox.classList.remove('has'); } }
        function ivQBox() {
            if (!_ivQBox) {
                const box = ivEl('span', 'bb-iv-q'), inp = document.createElement('input');
                inp.type = 'text'; inp.placeholder = '내역 검색 (카드 · 사유 · 시각)'; inp.autocomplete = 'off'; inp.spellcheck = false; inp.maxLength = 40;
                inp.setAttribute('aria-label', '내역 검색'); box.title = '3분 이상 처리한 건은 소요시간이 분홍색으로 표시됩니다';
                const qx = ivEl('span', 'qx', '✕'); qx.dataset.act = 'qclear'; qx.title = '검색어 지우기';
                inp.addEventListener('compositionstart', () => { _ivComposing = true; });
                inp.addEventListener('compositionend', ivSafe(() => { _ivComposing = false; ivApplyQuery(inp.value); if (_ivRenderLater) { _ivRenderLater = false; ivRenderPop(); } }));
                inp.addEventListener('input', ivSafe(() => ivApplyQuery(inp.value)));
                inp.addEventListener('keydown', ivSafe(e => { if (e.key === 'Escape' && inp.value) { e.stopPropagation(); e.preventDefault(); ivClearQuery(); ivApplyQuery(''); } }));   // Esc: 검색어가 있으면 그것만 지움 (한 번 더 누르면 창 닫힘)
                box.append(inp, qx); _ivQBox = box;
            }
            const inp = _ivQBox.firstChild;
            if (inp.value !== _ivPopQ) inp.value = _ivPopQ;
            _ivQBox.classList.toggle('has', !!_ivPopQ);
            return _ivQBox;
        }
        function ivRenderPop() {
            if (!_ivPopKey) return;
            if (_ivComposing) { _ivRenderLater = true; return; }   // 한글 조합 중에는 입력창을 건드리지 않고 조합이 끝난 뒤에 다시 그림
            const qIn = _ivQBox && _ivQBox.firstChild, qFocus = !!qIn && document.activeElement === qIn, qSs = qFocus ? qIn.selectionStart : 0, qSe = qFocus ? qIn.selectionEnd : 0;
            const name = _ivPopName, special = name === '__all' || name === '__unresolved';
            const p = special ? null : ivPersonOf(name), d = _ivDetail && !_ivDetail._fail ? _ivDetail : null;
            const head = ivEl('div', 'bb-iv-ph');
            const pt = ivEl('div', 'bb-iv-pt');
            pt.appendChild(ivEl('b', '', name === '__all' ? '자세히 (' + ivMD(ivDateNow()) + (ivDateNow() === ivOpDate() ? ' 오늘' : '') + ')' : name === '__unresolved' ? '이름 특정 불가' : name));
            if (p && ivShiftTxt(p)) pt.appendChild(ivEl('span', '', ivShiftTxt(p)));
            if (p) { const mb = ivMgrBadge(p, 'mgr'); if (mb) pt.appendChild(mb); }
            if (p && p.brk) pt.appendChild(ivEl('span', 'bg', '휴게 ' + p.brk + '시'));
            if (p && p.off && p.offKind !== 'before') pt.appendChild(ivEl('span', 'off', '퇴근'));
            const x = ivEl('span', 'x', '✕'); x.dataset.act = 'close'; pt.appendChild(x);
            head.appendChild(pt);

            if (d && name !== '__unresolved') {
                const C = d.counts || {};
                const pk = ivEl('div', 'bb-iv-pk');
                const cell = (l, v, u, stl) => { const e = ivEl('div'); e.appendChild(ivEl('div', 'l', l)); const vv = ivEl('div', 'v', v); if (stl) vv.style.cssText = stl; if (u) vv.appendChild(ivEl('small', '', u)); e.appendChild(vv); return e; };
                pk.append(cell('처리', String(C.solved || 0), '건'), cell('평균', d.avgSec == null ? '-' : ivDur(d.avgSec)), cell('최장', d.maxSec == null ? '-' : ivDur(d.maxSec), '', d.maxSec >= IV_LONG_SEC ? 'color:#e11d74' : ''), cell('이탈', String(C.abandoned || 0), '건', C.abandoned ? 'color:var(--or)' : ''));
                head.appendChild(pk);
            }
            if (p && p.hours && _ivData) {
                const scale = _ivData.scale || [0, 1, 3, 6], labels = ivHourLabels(p), max = Math.max(1, ...p.hours);
                const hrs = ivEl('div', 'bb-iv-hrs'), hb = ivEl('div', 'bb-iv-hb'), hl = ivEl('div', 'bb-iv-hl');
                p.hours.forEach((c, i) => {
                    const col = ivEl('div', 'bb-iv-hc' + (i === p.curIdx ? ' cur' : ''));
                    const o = ivOv(p, i), fut = !o && p.futFrom >= 0 && i >= p.futFrom;
                    const OV_SHORT = { b: '휴게', m: '다중', s: '과학관' };
                    // 빗금 칸: 0건이면 낮은 막대(기본), 건수가 늘면 그만큼 높아진다. 라벨은 "다중(11)"(칸이 좁아 두 줄)
                    const lab = o ? OV_SHORT[o] + (c > 0 ? '\n(' + c + ')' : '') : fut ? '' : String(c);
                    col.appendChild(ivEl('span', '', lab));
                    const bar = ivEl('div', o ? 'ov-' + o : fut ? 'fut' : ivLvl(c, scale));
                    bar.style.height = (fut ? 56 : o ? Math.max(12, Math.round((c / max) * 52 + 4)) : Math.round((c / max) * 52 + 4)) + 'px';
                    if (o && !(c > 0)) bar.style.height = '12px';
                    col.title = attPad(labels[i]) + '시' + (c > 0 ? ' · ' + c + '건' : '') + (o ? ' · ' + IV_OV_NAME[o] : '');
                    col.appendChild(bar);
                    hb.appendChild(col);
                    hl.appendChild(ivEl('span', '', attPad(labels[i]) + '시'));
                });
                hrs.append(hb, hl);
                head.appendChild(hrs);
            }
            if (d && name !== '__unresolved') {
                const fl = ivEl('div', 'bb-iv-fl');
                const C = d.counts || {}, tot = d.rows.length;
                const defs = [['all', '전체', tot], ['ok', '해결', C.solved || 0], ['inf', '추정', C.inferred || 0], ['ab', '이탈', C.abandoned || 0], ['unk', '특정 불가', name === '__all' ? d.rows.filter(r => r.n === '').length : 0]];
                defs.forEach(([k, l, n]) => { if (k !== 'all' && !n && _ivPopFilter !== k) return; const c = ivEl('button', 'bb-iv-chip' + (_ivPopFilter === k ? ' on' : ''), l + ' ' + n); c.dataset.flt = k; fl.appendChild(c); });
                fl.appendChild(ivQBox());
                head.appendChild(fl);
            }

            const th = ivEl('div', 'bb-iv-th');
            const fastN = d && !special ? d.rows.filter(r => ivMatch(r, 'ok') && r.e && Math.round((r.e - r.t) / 1000) < 20).length : null;   // 20초 미만으로 해결한 건수 (해결 건만 · 추정/이탈 제외)
            const dh = ivEl('span', '', fastN == null ? '소요시간' : '소요시간(' + fastN + ')');
            if (fastN != null) { dh.title = '괄호 안 숫자 = 20초 미만에 해결한 건수 (해결 건만 · 추정/이탈 제외)'; dh.style.cursor = 'help'; }
            th.append(ivEl('span', '', '시작'), ivEl('span', '', special ? '이름 · 카드 · 사유' : '카드 · 사유'), dh);
            const tb = ivEl('div', 'bb-iv-tb');
            const foot = ivEl('div', 'bb-iv-pf');
            if (!_ivDetail) tb.appendChild(ivEl('div', 'bb-iv-msg', '불러오는 중…'));
            else if (_ivDetail._fail) {
                const m = ivEl('div', 'bb-iv-msg warn', '불러오지 못했습니다. ');
                const r = ivEl('span', 'bb-att-retry', '다시 시도'); r.dataset.act = 'retry'; m.appendChild(r); tb.appendChild(m);
            } else {
                ivFillList(tb, foot, d, special);
            }
            const keep = pop.querySelector('.bb-iv-tb'), top = keep ? keep.scrollTop : 0;
            pop.replaceChildren(head, th, tb, foot);
            tb.scrollTop = top;
            ivPlacePop();
            if (qFocus && _ivQBox) { const i = _ivQBox.firstChild; try { i.focus({ preventScroll: true }); i.setSelectionRange(qSs, qSe); } catch (e) { /* 무시 */ } }
        }
        // 추정 근거를 한 줄로 (서버 문구 → 짧은 표현)
        const ivBasisShort = b => (/한 명/.test(b || '') ? '이니셜로 추정' : /근무표/.test(b || '') ? '근무표로 추정' : '근무시간으로 추정');
        function ivRowEl(r, special) {
            const row = ivEl('div', 'bb-iv-tr' + (r.st === 'abandoned' || r.st === 'stopped' ? ' ab' : ''));
            row.appendChild(ivEl('span', 't', ivHMS(r.t)));
            const m = ivEl('div', 'm');
            const m1 = ivEl('div', 'm1');
            if (special) m1.appendChild(ivEl('span', 'who', r.n ? r.n + (r.inf ? '?' : '') : '?'));
            m1.append(r.card || '(카드 정보 숨김)');
            m.appendChild(m1);
            m.appendChild(ivEl('div', 'm2', r.why || ''));
            { const cs = (r.c || []).filter(n => !BBADM.hidden(n)); if (cs.length) m.appendChild(ivEl('div', 'm2', '후보: ' + cs.join(', '))); }
            if (r.nx) m.appendChild(ivEl('div', 'm3', '같은 기체 · ' + ivGap(r.nx.s) + ' ' + ivWho(r.nx) + ' 점유'));
            if (r.pv) m.appendChild(ivEl('div', 'm3', '같은 기체 · 직전에 ' + ivWho(r.pv) + ' 이탈'));
            row.appendChild(m);
            const dd = ivEl('div', 'd');
            const sec = r.e ? Math.round((r.e - r.t) / 1000) : null;
            const d1 = ivEl('div', 'd1', r.st === 'ongoing' ? '진행중' : sec == null ? '-' : (r.approx ? '~' : '') + ivDur(sec));
            if (sec != null && sec >= IV_LONG_SEC && r.st === 'resolved') d1.classList.add('long');
            dd.appendChild(d1);
            const tag = r.inf ? ivBasisShort(r.basis) : r.st === 'abandoned' ? '이탈' : r.st === 'stopped' ? '수집중단' : '';
            if (tag) dd.appendChild(ivEl('div', 'd2 ' + (r.inf ? 'inf' : 'ab'), tag));
            row.appendChild(dd);
            return row;
        }

        /* ───────── 전환 / 이벤트 ───────── */
        // 열기: 개입 화면이 왼쪽에서 들어오고, 다중 화면은 오른쪽으로 밀려남 (이석 화면 전환과 같은 방향감)
        function ivSetOpen(v) {
            _ivOpen = v;
            page.classList.toggle('open', v);
            page.inert = !v;
            if (v) { ivRender(); if (!_ivData || _ivData.date !== ivDateNow() || (!_ivData._fin && Date.now() - (_ivData._at || 0) > 10000)) ivRefresh(true); }   // 왔다 갔다 해도 10초 안이면 다시 요청하지 않음
            else { ivClosePop(); ivCloseCal(); ivCloseHelp(); }
        }
        function ivSetDate(d) {
            ivCloseCal();
            if (d === ivOpDate()) d = null;
            if (_ivDate === d && _ivData && _ivData.date === ivDateNow()) return;
            _ivDate = d; _ivData = null; _ivFail = false; ivClosePop();
            ivRender(); ivRefresh(true);
        }
        $iv('bb-iv-go').addEventListener('click', ivSafe(() => ivSetOpen(true)));
        $iv('bb-iv-back').addEventListener('click', ivSafe(() => ivSetOpen(false)));
        $iv('bb-iv-today').addEventListener('click', ivSafe(() => ivSetDate(null)));
        $iv('bb-iv-help-btn').addEventListener('click', ivSafe(() => ivToggleHelp()));
        $iv('bb-iv-cal-btn').addEventListener('click', ivSafe(() => ivOpenCal()));
        $iv('bb-iv-cal').addEventListener('click', ivSafe(e => {
            const mv = e.target.closest('button[data-mv]');
            if (mv && !mv.disabled) { const t = _ivCalYm.y * 12 + (_ivCalYm.m - 1) + Number(mv.dataset.mv); _ivCalYm = { y: Math.floor(t / 12), m: (t % 12) + 1 }; ivRenderCal(); return; }
            const day = e.target.closest('.bb-att-day.has');
            if (day) ivSetDate(day.dataset.date);
        }));
        $iv('bb-iv-all').addEventListener('click', ivSafe(() => ivOpenPop('__all')));
        $iv('bb-iv-body').addEventListener('click', ivSafe(e => { const r = e.target.closest('.bb-iv-row'); if (r) ivOpenPop(r.dataset.name); }));
        $iv('bb-iv-notes').addEventListener('click', ivSafe(e => { const b = e.target.closest('.bb-iv-note'); if (!b) return; if (b.dataset.sort) { _ivSort = _ivSort === 'cnt' ? 'shift' : 'cnt'; try { localStorage.setItem('bbIvSort', _ivSort); } catch (x) { /* 저장 못 해도 이번엔 적용 */ } ivRender(); return; } ivOpenPop(b.dataset.name, b.dataset.flt); }));
        pop.addEventListener('click', ivSafe(e => {
            const c = e.target.closest('.bb-iv-chip'), a = e.target.closest('[data-act]');
            if (c) { _ivPopFilter = c.dataset.flt; _ivPopLimit = IV_ROWS_STEP; ivRenderPop(); }
            else if (a) {
                if (a.dataset.act === 'close') ivClosePop();
                else if (a.dataset.act === 'more') { _ivPopLimit += IV_ROWS_STEP; ivRenderPop(); }
                else if (a.dataset.act === 'qclear') { ivClearQuery(); ivApplyQuery(''); try { _ivQBox.firstChild.focus({ preventScroll: true }); } catch (e) { /* 무시 */ } }
                else if (a.dataset.act === 'retry') { _ivDetail = null; ivRenderPop(); ivLoadDetail(false); }
            }
        }));
        document.addEventListener('click', ivSafe(e => {   // 바깥 클릭 → 팝업/달력 닫기
            if (_ivPopKey && !e.target.closest('#bb-iv-pop') && !e.target.closest('.bb-iv-row') && !e.target.closest('.bb-iv-note') && !e.target.closest('#bb-iv-all')) ivClosePop();
            if (_ivCalOpen && !e.target.closest('#bb-iv-cal') && !e.target.closest('#bb-iv-cal-btn')) ivCloseCal();
            if ($iv('bb-iv-help').classList.contains('open') && !e.target.closest('#bb-iv-help') && !e.target.closest('#bb-iv-help-btn')) ivCloseHelp();
        }), true);
        document.addEventListener('keydown', ivSafe(e => { if (e.key === 'Escape') { if (_ivPopKey) ivClosePop(); else if (_ivCalOpen) ivCloseCal(); else ivCloseHelp(); } }));

        /* ───────── 통계: 개인별 누적 개입 건수 (헤더의 '통계' 버튼 → 팝업) ─────────
           · 건수: 날짜 목록(view=dates) + 날짜별 요약(view=summary&date=…) 을 서버에서 받아 합산. 건수 = 서버가 '이름 확정'으로 센 처리 건수(p.solved)
           · 근무일: 월별 근무표 JSON(monitoring_data_vault/monthly_schedule/schedule_for_mobile_YYYY-MM.json)에서 개입 기록 기간의 날짜만 대조.
                    present===true 인 날 = 근무일 (연차 제외, 반차는 1일). 근무표에 없는 날/이름은 기록 기반(처리 건수 또는 근무시간)으로 대체하고 '*' 표시.
                    근무표에는 없는 날에 처리 건수가 있으면 그 날도 근무일로 본다(근무 교대 등).
           · 저장(localStorage): 지난 날짜 요약(bbIvStatsV2)과 지난 달 근무표(bbIvSchedV1)는 변하지 않으므로 다시 받지 않는다.
             최근 3일 요약과 이번 달 근무표(6시간 지나면)만 다시 받는다. '새로 집계' = 저장분 버리고 전부 다시 받기. */
        const IV_SP_KEY = 'bbIvStatsV3';   // V3: 하루 요약에 '20초 이내 해결 건수'(fast) 추가 — 예전 저장분(V2)은 형식이 달라 버리고 새로 받음
        const IV_SCH_KEY = 'bbIvSchedV1';
        const IV_SCH_BASE = 'https://raw.githubusercontent.com/ubase00070/monitoring_data_vault/main/monthly_schedule/schedule_for_mobile_';
        const IV_SCH_TTL = 6 * 3600 * 1000;   // 이번 달 근무표를 다시 받는 간격
        const IV_SP_CONC = 3;     // 동시 요청 수
        const IV_SP_REFETCH_DAYS = 3;   // 오늘 포함 이 일수만큼은 매번 다시 받음
        const spSt = document.createElement('style');
        spSt.id = 'bb-sp-style';
        spSt.textContent = `
        #bb-iv-stats-btn { background:#d6f5e3; border-color:#8fd3ac; color:#14532d; }
        #bb-iv-stats-btn.on { background:#9fe3bd; border-color:#4fb57d; }
        #bb-iv-sp {
            --bg:#f2e4c4; --sur:#f8f3e6; --sur2:#efe6d2; --bd:#cabf9d; --bd2:#b3a687; --tx:#2b2418; --mu:#7a6f5c; --bl:#3b82f6;
            display:none; position:fixed; width:545px; max-width:96vw; flex-direction:column; color:var(--tx); font-family:'Paperlogy','Lato',-apple-system,sans-serif;
            border:3px solid transparent; border-radius:14px;
            transform:scale(var(--bb-pop-zoom,1)); transform-origin:center center;
            background-image:linear-gradient(var(--sur),var(--sur)), linear-gradient(135deg, #d9b8ff, #9333ea);
            background-origin:border-box; background-clip:padding-box,border-box;
            box-shadow:0 18px 46px rgba(0,0,0,.45); z-index:99999998; box-sizing:border-box; overflow:hidden;
        }
        #bb-iv-sp * { box-sizing:border-box; }
        #bb-iv-sp.open { display:flex; }
        .bb-sp-h { flex:0 0 auto; padding:12px 16px 8px; display:flex; flex-direction:column; gap:4px; }
        .bb-sp-t { display:flex; align-items:baseline; gap:10px; }
        .bb-sp-t b { font-size:calc(22px * var(--bb-ts, 1)); font-weight:900; }
        .bb-sp-t .rf { margin-left:2px; font-size:calc(13.5px * var(--bb-ts, 1)); color:var(--bl); cursor:pointer; text-decoration:underline; }
        .bb-sp-t .x { margin-left:auto; color:#b91c1c; font-size:calc(18px * var(--bb-ts, 1)); font-weight:900; padding:0 4px; cursor:pointer; }
        .bb-sp-sub { font-size:calc(13.5px * var(--bb-ts, 1)); color:var(--mu); }
        .bb-sp-sub.warn { color:#c2410c; font-weight:700; }
        .bb-sp-th, .bb-sp-row { display:grid; grid-template-columns:28px minmax(0,1fr) 92px 92px 108px; gap:6px; align-items:center; padding:0 16px; }
        .bb-sp-th { flex:0 0 auto; font-size:calc(13px * var(--bb-ts, 1)); color:var(--mu); padding-top:5px; padding-bottom:5px; border-bottom:1px solid var(--bd); background:var(--sur2); }
        .bb-sp-th span:nth-child(n+3), .bb-sp-row > div:nth-child(n+3) { text-align:center; }
        .bb-sp-body { flex:1 1 auto; min-height:0; overflow-y:auto; }
        .bb-sp-row { padding-top:7px; padding-bottom:7px; border-bottom:1px solid var(--bd); }
        .bb-sp-rk { font-size:calc(15px * var(--bb-ts, 1)); font-weight:900; color:var(--mu); text-align:center; }
        .bb-sp-row.top .bb-sp-rk { color:#c2410c; }
        .bb-sp-nm { min-width:0; }
        .bb-sp-nm .n { font-size:calc(17px * var(--bb-ts, 1)); font-weight:800; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
        .bb-sp-nm .bb-sp-bdg { display:inline-block; margin-left:6px; padding:0 6px; border-radius:999px; font-size:calc(12.5px * var(--bb-ts, 1)); font-weight:800; line-height:16px; vertical-align:2px; }
        .bb-sp-bdg.bd-d { background:#fde047; color:#713f12; }   /* 주간 = 노랑 */
        .bb-sp-bdg.bd-n { background:#60a5fa; color:#0b2a5b; }   /* 야간 = 파랑 */
        .bb-sp-bar { height:5px; margin-top:4px; border-radius:3px; background:rgba(0,0,0,.07); overflow:hidden; }
        .bb-sp-bar i { display:block; height:100%; background:#f97316; border-radius:3px; }
        .bb-sp-c { font-size:calc(19px * var(--bb-ts, 1)); font-weight:900; color:#c2410c; font-variant-numeric:tabular-nums; }
        .bb-sp-c small { margin-left:2px; font-size:calc(13px * var(--bb-ts, 1)); color:var(--mu); font-weight:700; }
        .bb-sp-c .dd { margin-top:1px; font-size:calc(12px * var(--bb-ts, 1)); font-weight:700; color:var(--mu); line-height:1.2; }
        .bb-sp-d, .bb-sp-a { font-size:calc(15.5px * var(--bb-ts, 1)); font-variant-numeric:tabular-nums; }
        .bb-sp-a { color:var(--mu); }
        .bb-sp-th span { white-space:nowrap; }
        .bb-sp-th span[data-sort] { cursor:pointer; user-select:none; }
        .bb-sp-th span[data-sort]:hover { color:var(--tx); }
        .bb-sp-th span.cur { color:#c2410c; font-weight:800 !important; border:1.5px solid #c2410c; border-radius:6px; padding:0 6px; }   /* 지금 정렬 기준인 열: 빨간 글씨 + 네모 테두리 */
        .bb-sp-th span:nth-child(n+3) { justify-self:center; }
        .bb-sp-th span:nth-child(2) { justify-self:start; }
        .bb-sp-msg { padding:34px 16px; text-align:center; color:var(--mu); font-size:calc(15px * var(--bb-ts, 1)); }
        .bb-sp-ft { flex:0 0 auto; padding:6px 16px 9px; border-top:1px solid var(--bd); font-size:calc(12.5px * var(--bb-ts, 1)); line-height:1.55; color:var(--mu); }
        `;
        document.head.appendChild(spSt);

        const spPop = ivEl('div'); spPop.id = 'bb-iv-sp';
        document.body.appendChild(spPop);

        let _spSort = { k: 'avg', dir: -1 };   // 정렬 기준(누적/일평균/20초 이내/이름)과 방향(-1 내림차순)
        let _spOpen = false, _spSeq = 0, _spView = { dates: [], days: {}, sched: {}, state: null };

        const spShift = (ymd, n) => {
            const p = ymd.split('-').map(Number), t = new Date(Date.UTC(p[0], p[1] - 1, p[2] + n));
            return t.getUTCFullYear() + '-' + attPad(t.getUTCMonth() + 1) + '-' + attPad(t.getUTCDate());
        };
        // 근무일 판정 (바꾸고 싶으면 여기만): 근무시간(시각 숫자가 든 shift 또는 hours 배열)이 잡혀 있거나, 처리 건수가 있으면 근무한 날
        const spWorked = p => (Array.isArray(p.hours) && p.hours.length > 0) || (+p.solved || 0) > 0 || /\d/.test(String(p.shift || ''));
        const spCompact = d => {   // 하루 요약 → { 이름: [처리건수, 기록상 근무(1/0), 20초 이내 해결 건수(-1 = 서버가 아직 주지 않음)] }
            const o = {};
            (d.people || []).forEach(p => { if (p && p.name) { const sv = +p.solved || 0, w = spWorked(p) ? 1 : 0, fs = (typeof p.fast === 'number' && p.fast >= 0) ? p.fast : -1; o[p.name] = [sv, w, fs]; } });
            return o;
        };
        const spNeedFast = day => !!day && Object.keys(day).some(n => day[n][0] > 0 && day[n][2] == null || day[n][0] > 0 && day[n][2] < 0);   // 처리 건수는 있는데 20초 건수를 못 받아 둔 날 → 서버가 갱신된 뒤 다시 받음
        const spNorm = n => String(n || '').replace(/\s+/g, '');
        const spLoadSch = () => { try { const s = JSON.parse(localStorage.getItem(IV_SCH_KEY) || 'null'); if (s && s.months && typeof s.months === 'object') return s; } catch (e) { /* 없으면 새로 */ } return { months: {} }; };
        const spSaveSch = s => { try { localStorage.setItem(IV_SCH_KEY, JSON.stringify(s)); } catch (e) { /* 저장 못 해도 이번 화면에는 지장 없음 */ } };
        // 근무표 JSON → { 이름: { 'M/D': 1(근무)|0(비근무) } }
        function spParseSch(j) {
            const out = {}, win = {};
            (j && Array.isArray(j.staff) ? j.staff : []).forEach(st => {
                if (!st || !st.name || !st.schedule) return;
                const m = {};
                const wm = String(st.workTime || '').match(/(\d{1,2}):(\d{2})\s*~\s*(\d{1,2}):(\d{2})/);   // '15:00~24:00A' 처럼 뒤에 글자가 붙어도 시각만 읽음
                if (wm) { const a = (+wm[1]) * 60 + (+wm[2]); let b = (+wm[3]) * 60 + (+wm[4]); if (b <= a) b += 1440; if (b - a > 0 && b - a <= 960) win[spNorm(st.name)] = [a, b]; }   // 자정 넘기면 +24h, 16시간 넘는 값은 오타로 보고 무시
                Object.keys(st.schedule).forEach(k => { const v = st.schedule[k]; if (v && typeof v === 'object' && v.status !== 'empty') m[k] = v.present === true ? 1 : 0; });
                out[spNorm(st.name)] = m;
            });
            return { p: out, w: win };
        }
        // 필요한 달의 근무표를 확보 (저장분 우선). 반환: { 'YYYY-MM': {p:{이름:{M/D:0|1}}} | null(받지 못함) }
        async function spLoadSched(months, force) {
            const store = force ? { months: {} } : spLoadSch(), cur = ivOpDate().slice(0, 7), res = {};
            await Promise.all(months.map(async mo => {
                const c = store.months[mo];
                if (c && c.p && c.w && (mo < cur || Date.now() - c.at < (Object.keys(c.p).length ? IV_SCH_TTL : 30 * 60 * 1000))) { res[mo] = c; return; }   // c.w 가 없는 예전 저장분(근무시간 미포함)은 다시 받음 · 파일이 아직 없던 달은 30분마다 재시도
                try {
                    const r = await fetch(IV_SCH_BASE + mo + '.json', { cache: 'no-cache' });
                    if (r.status === 404) { store.months[mo] = { at: Date.now(), p: {}, w: {} }; res[mo] = store.months[mo]; return; }   // 그 달 근무표 없음
                    if (!r.ok) throw new Error('HTTP ' + r.status);
                    const ps = spParseSch(await r.json()), rec = { at: Date.now(), p: ps.p, w: ps.w };
                    store.months[mo] = rec; res[mo] = rec;
                } catch (e) {
                    console.warn('[BB] 근무표 불러오기 실패', mo, e && e.message);
                    res[mo] = c && c.p ? c : null;   // 실패해도 예전에 받은 게 있으면 그걸 사용
                }
            }));
            spSaveSch(store);
            return res;
        }
        // 이름 매칭: 공백 제거 후 같은 이름 → 없으면 한쪽이 다른 쪽을 포함하고 후보가 딱 하나일 때만
        function spFindKey(p, name) {
            const k = spNorm(name);
            if (p[k]) return k;
            if (k.length < 2) return null;
            const c = Object.keys(p).filter(x => x.includes(k) || k.includes(x));
            return c.length === 1 ? c[0] : null;
        }
        function spFindSch(p, name) { const k = spFindKey(p, name); return k == null ? null : p[k]; }

        // 점유율: 그날 '내 근무시간대에 같이 근무한 사람들이 처리한 건' 중 내가 처리한 비율.
        //  - 하루 요약에는 시간대별 건수가 없으므로, 각자 처리 건수를 본인 근무시간에 고르게 분포한다고 보고 내 근무시간과 겹치는 만큼만 더함
        //  - 근무시간(workTime)을 모르는 사람은 비교 대상에서 빠짐 · 근무시간을 모르는 본인은 그날 계산 제외
        function spShareDay(day, sc, w, md) {
            const pp = [];   // { key, sv, win }
            const seen = new Set();
            Object.keys(day).forEach(nm => {
                const key = spFindKey(sc, nm), sv = day[nm][0] || 0, v = key != null ? sc[key][md] : undefined;
                if (key != null) seen.add(key);
                const worked = v === 1 || (v === 0 ? sv > 0 : !!day[nm][1]);
                if (!worked) return;
                pp.push({ nm, sv, win: key != null ? w[key] : null });
            });
            Object.keys(sc).forEach(key => { if (!seen.has(key) && sc[key][md] === 1) pp.push({ nm: null, key, sv: 0, win: w[key] || null }); });
            const out = {};
            pp.forEach(a => {
                if (!a.nm || !a.win) return;
                let pool = 0, rateSum = 0, ovSum = 0;
                pp.forEach(b => {
                    if (!b.win) return;
                    const ov = Math.min(a.win[1], b.win[1]) - Math.max(a.win[0], b.win[0]);
                    if (ov <= 0) return;
                    const rb = b.sv / (b.win[1] - b.win[0]);   // 시간당(분당) 처리량
                    pool += b.sv * ov / (b.win[1] - b.win[0]);
                    rateSum += rb * ov; ovSum += ov;           // 겹친 시간만큼 가중한 동료 평균 처리량 (본인·건수 0인 동료 포함)
                });
                if (pool > 0) out[a.nm] = [Math.min(1, a.sv / pool), (a.sv / (a.win[1] - a.win[0])) / (rateSum / ovSum)];
            });
            return out;
        }

        const spLoadStore = () => { try { const s = JSON.parse(localStorage.getItem(IV_SP_KEY) || 'null'); if (s && s.days && typeof s.days === 'object') return s; } catch (e) { /* 없으면 새로 */ } return { days: {}, at: 0 }; };
        const spSaveStore = s => { try { localStorage.setItem(IV_SP_KEY, JSON.stringify(s)); } catch (e) { /* 저장 못 해도 이번 화면에는 지장 없음 */ } };

        // 23:30~08:30 처럼 업무일 경계(07시)를 넘겨 근무하는 사람: 07시 이후 ~ 퇴근 전에 한 개입은 '전날 근무'의 일부 → 근무표상 비근무인 날에 건수가 있어도 근무일로 세지 않음
        //  (건수는 그대로 더하고 근무일만 안 늘리므로 = 전날 근무일에 한 개입으로 합산됨. 전날도 근무표상 비근무면 일반 규칙대로 근무로 봄)
        const SP_OVERNIGHT = ['안대관'];
        const spPrevDay = d => { const t = new Date(d + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() - 1); return t.toISOString().slice(0, 10); };
        function spCarry(nm, d, sched) {
            if (!SP_OVERNIGHT.includes(nm)) return false;
            const pd = spPrevDay(d), mo = pd.slice(0, 7), sc = sched && sched[mo] && sched[mo].p, mine = sc && spFindSch(sc, nm);
            return !!mine && mine[ivMD(pd)] === 1;   // 전날이 근무일이면 오늘 07시 이후 건수는 전날 근무의 연장
        }
        function spAgg(dates, days, sched) {
            const m = {};
            dates.forEach(d => {
                const day = days[d]; if (!day) return;
                const mo = d.slice(0, 7), md = ivMD(d), sc = sched && sched[mo] && sched[mo].p;
                let shr = {}; try { shr = sc ? spShareDay(day, sc, (sched[mo].w || {}), md) : {}; } catch (e) { shr = {}; }   // 계산이 실패해도 나머지 통계는 그대로
                Object.keys(day).forEach(nm => {
                    const a = m[nm] || (m[nm] = { name: nm, solved: 0, fast: 0, fastMiss: 0, days: 0, est: 0, sh: 0, shn: 0, rl: 0, win: null });
                    const [sv, w, fs] = day[nm];
                    a.solved += sv;
                    if (fs >= 0) a.fast += fs; else if (sv > 0) a.fastMiss++;   // 건수가 있는데 20초 건수를 모르는 날이 있으면 그 사람은 '-' 로 표시
                    if (shr[nm] != null) { a.sh += shr[nm][0]; a.shn++; if (isFinite(shr[nm][1])) { a.rl += shr[nm][1]; a.rln = (a.rln || 0) + 1; } }
                    { const wk = sc && sched[mo].w ? spFindKey(sc, nm) : null; if (wk != null && sched[mo].w[wk]) a.win = sched[mo].w[wk]; }   // 가장 최근 날짜의 근무시간 (주간/야간 뱃지용)
                    const mine = sc && spFindSch(sc, nm), v = mine ? mine[md] : undefined;
                    if (v === 1) a.days += 1;                       // 근무표상 근무
                    else if (v === 0) { if (sv > 0 && !spCarry(nm, d, sched)) a.days += 1; }  // 근무표상 비근무(휴무·연차)인데 처리 건수가 있으면 근무로 봄 (단 야간 경계 근무자의 전날 연장분은 제외)
                    else if (w) { a.days += 1; a.est += 1; }        // 근무표에 없음 → 기록 기반 (추정)
                });
            });
            // 근무표상 근무일이지만 그 날 요약에 이름이 없는(건수 0·기록 없음) 사람의 근무일도 채움
            Object.keys(m).forEach(nm => {
                const a = m[nm];
                dates.forEach(d => {
                    const day = days[d]; if (!day || day[nm]) return;
                    const mo = d.slice(0, 7), sc = sched && sched[mo] && sched[mo].p, mine = sc && spFindSch(sc, nm);
                    if (mine && mine[ivMD(d)] === 1) a.days += 1;
                });
            });
            return Object.values(m).sort((a, b) => b.solved - a.solved || b.days - a.days || String(a.name).localeCompare(String(b.name), 'ko'));
        }

        function spRender() {
            if (!_spOpen) return;
            const { dates, days, sched, state } = _spView;
            const have = dates.filter(d => days[d]);
            const rowsAll = spAgg(have, days, sched), rows = rowsAll.filter(r => !BBRESIGN.hidden(r.name) && !BBADM.hidden(r.name));   // 퇴사자는 가리되 총 건수에는 그대로 포함
            const avgOf = x => x.days > 0 ? x.solved / x.days : -1;
            const FAST_TAIL = ['김용욱', '차현모', '안혜림', '박수연', '신지섭'];   // 관리자 — 20초 이내 정렬에서는 항상 맨 아래 (오름·내림 무관)
            const fastOf = x => x.fastMiss > 0 ? -1 : x.fast;
            const fastPct = x => x.fastMiss > 0 ? -1 : (x.solved > 0 ? x.fast / x.solved : 0);   // 20초 이내 비중 = 20초 이내 건수 ÷ 해결 건수 (건수는 사람마다 달라서 비중으로 비교)
            const val = { solved: x => x.solved, avg: avgOf, fast: fastPct }[_spSort.k];
            rows.sort((a, b) => _spSort.k === 'name'
                ? _spSort.dir * String(a.name).localeCompare(String(b.name), 'ko')
                : _spSort.k === 'fast'
                    ? (FAST_TAIL.includes(a.name) - FAST_TAIL.includes(b.name)) || (fastPct(a) - fastPct(b)) * _spSort.dir || fastOf(b) - fastOf(a) || b.solved - a.solved || String(a.name).localeCompare(String(b.name), 'ko')   // 비중(%) 순 · 같으면 20초 이내 건수 많은 쪽 · 그래도 같으면 해결 건수 많은 쪽
                : (val(a) - val(b)) * _spSort.dir || b.solved - a.solved || String(a.name).localeCompare(String(b.name), 'ko'));
            const head = ivEl('div', 'bb-sp-h');
            const t = ivEl('div', 'bb-sp-t');
            t.appendChild(ivEl('b', '', '개입 통계 (누적)'));
            const rf = ivEl('span', 'rf', '새로 집계'); rf.dataset.act = 'refresh'; rf.title = '저장해 둔 날짜별 기록을 버리고 전부 다시 받아 집계합니다';
            const x = ivEl('span', 'x', '✕'); x.dataset.act = 'close';
            t.append(rf, x);   // '새로 집계'는 제목(누적) 바로 오른쪽, ✕ 는 맨 오른쪽
            head.appendChild(t);
            let sub = have.length ? ivMD(have[0]) + ' ~ ' + ivMD(have[have.length - 1]) + ' · ' + have.length + '일치 · 총 ' + rowsAll.reduce((s, r) => s + r.solved, 0) + '건' : '';
            let warn = false;
            if (state && state.phase === 'loading') { sub += (sub ? ' · ' : '') + '집계 중… ' + state.done + '/' + state.total; }
            else if (state && state.phase === 'fail') { sub = '날짜 목록을 불러오지 못했습니다.'; warn = true; }
            else if (state && state.failed) { sub += ' · ⚠ ' + state.failed + '일 불러오지 못함 (열 때 다시 시도)'; warn = true; }
            if (state && state.phase !== 'loading' && state.phase !== 'fail' && sched) {
                const bad = Object.keys(sched).filter(k => !sched[k] || !Object.keys(sched[k].p || {}).length);
                if (bad.length) { sub += ' · ⚠ 근무표 ' + bad.join(', ') + ' 없음/실패 → 기록 기반(*)'; warn = true; }
            }
            head.appendChild(ivEl('div', 'bb-sp-sub' + (warn ? ' warn' : ''), sub || ' '));

            const th = ivEl('div', 'bb-sp-th');
            [['#', ''], ['이름', 'name'], ['누적', 'solved'], ['일평균', 'avg'], ['20초 이내 해결', 'fast']].forEach(([lb, k]) => {
                const sp = ivEl('span', k && _spSort.k === k ? 'cur' : '', lb + (k && _spSort.k === k ? (_spSort.dir < 0 ? ' ▼' : ' ▲') : ''));
                if (k) { sp.dataset.sort = k; sp.title = '눌러서 정렬 (다시 누르면 오름/내림차순 전환)'; }
                th.appendChild(sp);
            });
            const body = ivEl('div', 'bb-sp-body');
            if (!rows.length) {
                body.appendChild(ivEl('div', 'bb-sp-msg', state && state.phase === 'loading' ? '불러오는 중…' : state && state.phase === 'fail' ? '다시 열어 주세요.' : '집계할 기록이 없습니다.'));
            } else {
                const max = Math.max(1, rows[0].solved);
                rows.forEach((r, i) => {
                    const row = ivEl('div', 'bb-sp-row' + ((_spSort.k === 'solved' || _spSort.k === 'avg' || _spSort.k === 'fast') && _spSort.dir < 0 && i < 3 && r.solved > 0 ? ' top' : ''));
                    row.appendChild(ivEl('div', 'bb-sp-rk', String(i + 1)));
                    const nm = ivEl('div', 'bb-sp-nm'), nmN = BBRESIGN.fill(ivEl('div', 'n'), r.name);
                    if (r.win) { const night = r.win[0] >= 14 * 60; const bd = ivEl('span', 'bb-sp-bdg ' + (night ? 'bd-n' : 'bd-d'), night ? '야간' : '주간'); bd.title = '근무 ' + attPad(Math.floor(r.win[0] / 60)) + ':' + attPad(r.win[0] % 60) + ' 시작 (14:00 이후 시작 = 야간)'; nmN.appendChild(bd); }   // 근무표 시간이 없는 사람은 뱃지 없음
                    nm.appendChild(nmN);
                    const bar = ivEl('div', 'bb-sp-bar'), fill = ivEl('i'); fill.style.width = Math.round(r.solved / max * 100) + '%'; bar.appendChild(fill); nm.appendChild(bar);
                    row.appendChild(nm);
                    const c = ivEl('div', 'bb-sp-c', String(r.solved)); c.appendChild(ivEl('small', '', '건'));
                    const dd = ivEl('div', 'dd', '(' + r.days + '일' + (r.est ? '*' : '') + ')'); dd.title = '근무일 = 월별 근무표에서 출근으로 표시된 날' + (r.est ? ' (* = 근무표에 없는 날은 처리·근무시간 기록으로 대체)' : ''); c.appendChild(dd);   // 누적 건수 아래에 근무일 수를 작게
                    row.appendChild(c);
                    row.appendChild(ivEl('div', 'bb-sp-a', r.days > 0 ? (r.solved / r.days).toFixed(1) : '-'));
                    { const fc = ivEl('div', 'bb-sp-c'); if (r.fastMiss > 0) { fc.textContent = '-'; fc.title = '서버가 20초 이내 건수를 아직 주지 않은 날이 있어 계산하지 못함'; } else { fc.textContent = (r.solved > 0 ? Math.round(r.fast / r.solved * 100) : 0) + '%'; fc.appendChild(ivEl('div', 'dd', '(' + r.fast + '건)')); fc.title = '전체 해결 건 중 시작~종료가 20초 이하인 건의 비율 (시작/종료가 추정인 건은 제외) · 괄호 = 20초 이내 건수 · 이 열은 비율 순으로 정렬'; } row.appendChild(fc); }
                    body.appendChild(row);
                });
            }
            const ft = ivEl('div', 'bb-sp-ft', '건수 = 이름이 확정된 처리 건만 (추정·이탈·특정 불가 제외, 개입카드 화면과 같은 기준) · (N일) = 근무일: 월별 근무표에서 출근으로 표시된 날(연차 제외·반차 1일) · * = 근무표에 없는 날이 있어 처리·근무시간 기록으로 대체 · 일평균 = 누적 ÷ 근무일 · 20초 이내 해결 = 해결 건 중 시작~종료가 20초 이하인 건의 비율(시작·종료가 추정인 건 제외, 괄호는 그 건수) · 이 열은 비율 높은 순으로 정렬 · 뱃지: 근무 시작 14:00 이후 = 야간, 그 전 = 주간');
            const keep = spPop.querySelector('.bb-sp-body'), keepTop = keep ? keep.scrollTop : 0;
            spPop.replaceChildren(head, th, body, ft);
            body.scrollTop = keepTop;
        }

        function spPlace() {
            const br = page.getBoundingClientRect(), w = spPop.offsetWidth;   // 개입 그리드 자신의 왼쪽 (공간이 없으면 오른쪽)
            let left = br.right + 10;   // [admin] 그리드가 왼쪽 절반에 있으므로 팝업은 오른쪽 우선
            if (left + w > window.innerWidth - 8) left = br.left - w - 10;
            spPop.style.left = Math.max(8, left) + 'px';
            spPop.style.top = Math.max(8, br.top) + 'px';
            spPop.style.height = Math.min(br.height, window.innerHeight - 16) + 'px';
        }
        function spClose() {
            _spOpen = false; _spSeq++;   // 진행 중이던 집계는 결과를 버림
            spPop.classList.remove('open');
            const b = $iv('bb-iv-stats-btn'); if (b) b.classList.remove('on');
        }
        const IV_SP_FRESH_MS = 5 * 60 * 1000;   // 마지막 전체 집계가 이 시간 이내면 네트워크 생략
        async function spLoad(force) {
            const seq = ++_spSeq;
            const store = force ? { days: {}, at: 0 } : spLoadStore();
            _spView = { dates: Object.keys(store.days).sort(), days: store.days, sched: spLoadSch().months, state: { phase: 'loading', done: 0, total: 0, failed: 0 } };   // 저장분을 먼저 보여주고 그 위에 갱신
            spRender();
            if (!force && store.at && Date.now() - store.at < IV_SP_FRESH_MS) {   // 방금 집계한 저장분 → 바로 완료 표시
                _spView.state = { phase: 'done', done: 0, total: 0, failed: 0 };
                spRender();
                return;
            }
            let dates, srvRevs = null;
            try {
                const dd = await attFetchJson(IV_API + '?view=dates');
                if (!dd || dd.ok !== true || !Array.isArray(dd.dates)) throw new Error('데이터 형식 오류');
                srvRevs = (dd.revs && typeof dd.revs === 'object') ? dd.revs : null;   // 서버가 날짜별 원본 지문(rev)을 주면 바뀐 날만 다시 받음
                dates = dd.dates.filter(x => /^\d{4}-\d{2}-\d{2}$/.test(x)).sort();
            } catch (e) {
                console.warn('[BB] 개입 통계 날짜 목록 실패:', e && e.message);
                if (seq === _spSeq) { _spView.state = { phase: 'fail' }; spRender(); }
                return;
            }
            if (seq !== _spSeq) return;
            Object.keys(store.days).forEach(d => { if (!dates.includes(d)) delete store.days[d]; });   // 서버에서 사라진 날짜는 버림
            if (store.revs) Object.keys(store.revs).forEach(d => { if (!dates.includes(d)) delete store.revs[d]; });
            const today = ivOpDate();
            const cut = spShift(today, -(IV_SP_REFETCH_DAYS - 1));
            try { await ivPrefillStore(store, dates, srvRevs, 'sp', false); } catch (e) { /* 요약 실패는 무시 — 아래에서 날짜별로 받음 */ }
            if (seq !== _spSeq) return;
            // rev 가 있으면: 없는 날 + 오늘 + rev 달라진 날만. rev 가 없으면(폴백): 최근 N일 재수신
            const todo = dates.filter(d => !store.days[d] || d === today || spNeedFast(store.days[d]) || (srvRevs ? (store.revs || {})[d] !== srvRevs[d] : d >= cut));
            console.log('[BB] 개입 통계: 받을 날짜', todo.length, '/', dates.length, '· revs', srvRevs ? '있음' : '없음(폴백)', todo.slice(0, 5));
            const st = { phase: 'loading', done: 0, total: todo.length, failed: 0 };
            _spView = { dates, days: store.days, sched: _spView.sched, state: st };
            spRender();
            const months = [...new Set(dates.map(d => d.slice(0, 7)))];
            const schP = spLoadSched(months, force);   // 근무표는 요약 받기와 동시에
            let idx = 0, sinceSave = 0;
            const worker = async () => {
                while (idx < todo.length) {
                    if (seq !== _spSeq) return;
                    const d = todo[idx++];
                    try {
                        const j = await attFetchJson(IV_API + '?view=summary&date=' + d);
                        if (j && j._404) { delete store.days[d]; if (store.revs) delete store.revs[d]; }
                        else if (!j || j.ok !== true || !Array.isArray(j.people)) throw new Error('데이터 형식 오류');
                        else { store.days[d] = spCompact(j); if (srvRevs && srvRevs[d]) (store.revs || (store.revs = {}))[d] = srvRevs[d]; window.__bbTotFeed?.(d, j); }
                    } catch (e) { st.failed++; }
                    st.done++;
                    if (++sinceSave >= 10) { sinceSave = 0; spSaveStore(store); }   // 중간 저장 — 닫아도 받은 만큼은 남음
                    if (seq === _spSeq && (st.done % 3 === 0 || st.done === st.total)) spRender();
                }
            };
            await Promise.all(Array.from({ length: Math.min(IV_SP_CONC, todo.length) }, worker));
            if (seq !== _spSeq) { spSaveStore(store); return; }   // 중단돼도 받은 분 저장 (at 은 갱신하지 않음)
            const sched = await schP;
            if (seq !== _spSeq) { spSaveStore(store); return; }
            _spView.sched = sched;
            store.at = Date.now();
            spSaveStore(store);
            st.phase = 'done';
            spRender();
        }
        function spOpen() {
            if (_spOpen) { spClose(); return; }
            ivClosePop(); ivCloseCal(); ivCloseHelp(); window.__bbIvTrClose?.(); window.__bbTotClose?.();
            _spOpen = true;
            $iv('bb-iv-stats-btn').classList.add('on');
            spPop.classList.add('open');
            spPlace();
            spLoad(false);
            spPlace();
        }
        window.__bbIvSpClose = spClose;   // 보드를 닫을 때 같이 닫음 (closeBoard 에서 호출)
        $iv('bb-iv-stats-btn').addEventListener('click', ivSafe(() => spOpen()));
        spPop.addEventListener('click', ivSafe(e => {
            const so = e.target.closest('[data-sort]');
            if (so) { const k = so.dataset.sort; _spSort = _spSort.k === k ? { k, dir: -_spSort.dir } : { k, dir: k === 'name' ? 1 : -1 }; spRender(); return; }
            const a = e.target.closest('[data-act]'); if (!a) return;
            if (a.dataset.act === 'close') spClose();
            else if (a.dataset.act === 'refresh') spLoad(true);
        }));
        document.addEventListener('click', ivSafe(e => {   // 바깥 클릭 → 닫기
            if (_spOpen && !e.target.closest('#bb-iv-sp') && !e.target.closest('#bb-iv-stats-btn')) spClose();
        }), true);
        document.addEventListener('keydown', ivSafe(e => { if (e.key === 'Escape' && _spOpen) spClose(); }));
        window.addEventListener('resize', ivSafe(() => { if (_spOpen) spPlace(); }));

        /* ───────── 시간추이: 시간대별 · 사람별 처리 건수 (헤더의 '시간추이' 버튼 → 큰 팝업) ─────────
           · [날짜별] 근무일 하나를 골라 07시 ~ 다음날 06시 시간대별 사람별 막대그래프.
           · [전체 추이] 지금까지 기록 전체에서 '사람마다, 그 시간대에 일한 날 기준 평균 처리 건수' 를 사람별 선그래프로.
             (근무시간 밖은 평균에서 제외 · 휴게 칸은 처리 건이 있는 날만 포함 · 오늘은 아직 끝나지 않았으므로 제외)
           · 데이터: 날짜 목록(view=dates) + 그날 요약(view=summary&date=…) 의 p.hours (근무 시작 시각부터 1칸=1시간, 서버가 '이름 확정'으로 센 건수).
           · 저장(localStorage bbIvTrV2): 지난 날짜마다 { 이름: [0~23시 건수, 근무 밖=-1] } 를 한 번만 받아 보관. 새 날짜가 생겼을 때(또는 서버 rev 가 바뀐 날)만 추가로 받고,
             평균은 저장분으로 즉시 계산하므로 창을 다시 열거나 새로고침해도 전부 다시 받지 않는다. */
        const IV_TR_KEY = 'bbIvTrV2';   // V2: 휴게 칸 처리 건 포함 (V1 저장분은 휴게 칸이 빠져 있어 버리고 새로 받음)
        try { localStorage.removeItem('bbIvTrV1'); } catch (e) { /* 무시 */ }
        const trSt = document.createElement('style');
        trSt.id = 'bb-tr-style';
        trSt.textContent = `
        #bb .bb-iv-head { grid-template-columns:auto auto minmax(0,1fr) auto; }   /* [사용 설명][시간 추이] 제목 [누적 통계] */
        #bb .bb-iv-head .bb-att-title, #bb .bb-iv-head .bb-att-r2 { grid-column:3; }
        #bb-iv-tr-btn { grid-column:2; grid-row:1 / 3; align-self:stretch; height:auto; padding:0 8px; margin-left:6px; margin-right:6px; background:#dbe8fd; border-color:#93b5ee; color:#1e3a8a; }
        #bb-iv-tr-btn.on { background:#b3cdf8; border-color:#5b8fe0; }
        #bb-iv-stats-btn { grid-column:4; }
        #bb-iv-back { grid-column:4; }
        #bb-iv-tr {
            --bg:#f2e4c4; --sur:#f8f3e6; --sur2:#efe6d2; --bd:#cabf9d; --bd2:#b3a687; --tx:#2b2418; --mu:#7a6f5c; --bl:#3b82f6;
            display:none; position:fixed; width:min(1400px, 94vw); flex-direction:column; color:var(--tx); font-family:'Paperlogy','Lato',-apple-system,sans-serif;
            border:3px solid transparent; border-radius:14px;
            transform:scale(var(--bb-pop-zoom,1)); transform-origin:center center;
            background-image:linear-gradient(var(--sur),var(--sur)), linear-gradient(135deg, #a5c8ff, #2563eb);
            background-origin:border-box; background-clip:padding-box,border-box;
            box-shadow:0 18px 46px rgba(0,0,0,.45); z-index:99999998; box-sizing:border-box; overflow:hidden;
        }
        #bb-iv-tr * { box-sizing:border-box; }
        #bb-iv-tr.open { display:flex; }
        .bb-tr-h { flex:0 0 auto; padding:12px 16px 6px; display:flex; flex-wrap:wrap; align-items:center; gap:6px 12px; }
        .bb-tr-h b { font-size:calc(22px * var(--bb-ts, 1)); font-weight:900; }
        .bb-tr-nav { display:inline-flex; align-items:center; gap:6px; }
        .bb-tr-nav button, .bb-tr-allb { width:30px; height:30px; border-radius:8px; border:1.5px solid var(--bd2); background:var(--sur2); color:var(--tx); font-size:calc(17px * var(--bb-ts, 1)); font-weight:900; line-height:1; cursor:pointer; }
        .bb-tr-nav button:hover:not(:disabled) { border-color:var(--bl); color:var(--bl); }
        .bb-tr-nav button:disabled { opacity:.35; cursor:not-allowed; }
        .bb-tr-nav select { height:30px; padding:0 8px; border-radius:8px; border:1.5px solid var(--bd2); background:var(--sur2); color:var(--tx); font-family:inherit; font-size:calc(15px * var(--bb-ts, 1)); font-weight:700; cursor:pointer; }
        .bb-tr-nav.dim { opacity:.55; }
        .bb-tr-allb { width:auto; padding:0 14px; font-size:calc(15px * var(--bb-ts, 1)); font-weight:800; font-family:inherit; }
        .bb-tr-allb:hover { border-color:var(--bl); color:var(--bl); }
        .bb-tr-allb.on { background:#b3cdf8; border-color:#5b8fe0; color:#1e3a8a; }
        .bb-tr-h .rf { font-size:calc(13.5px * var(--bb-ts, 1)); color:var(--bl); cursor:pointer; text-decoration:underline; }
        .bb-tr-h .x { margin-left:auto; color:#b91c1c; font-size:calc(18px * var(--bb-ts, 1)); font-weight:900; padding:0 4px; cursor:pointer; }
        .bb-tr-sum { flex:0 0 auto; display:flex; flex-wrap:wrap; gap:2px 20px; padding:2px 16px 8px; font-size:calc(14px * var(--bb-ts, 1)); color:var(--mu); border-bottom:1px solid var(--bd); }
        .bb-tr-sum b { margin-left:5px; font-size:calc(17px * var(--bb-ts, 1)); font-weight:900; color:var(--tx); font-variant-numeric:tabular-nums; }
        .bb-tr-sum b.hl { color:#c2410c; }
        .bb-tr-sum .pg { color:#c2410c; font-weight:800; }
        .bb-tr-body { flex:1 1 auto; min-height:0; overflow-y:auto; }
        .bb-tr-wrap { position:relative; overflow-x:auto; padding:8px 8px 0; }
        .bb-tr-wrap svg { display:block; overflow:visible; }
        .bb-tr-hm { overflow:auto; margin:8px 8px 0; border:1px solid var(--bd); border-radius:10px; background:var(--sur); }
        .bb-tr-g { position:relative; display:grid; grid-template-columns:176px repeat(24, minmax(46px, 1fr)); min-width:1290px; }
        .bb-tr-g > div { height:31px; display:flex; align-items:center; justify-content:center; font-size:calc(14px * var(--bb-ts, 1)); font-variant-numeric:tabular-nums; border-right:1px solid rgba(120,100,60,.14); border-bottom:1px solid rgba(120,100,60,.14); white-space:nowrap; }
        .bb-tr-g .hd, .bb-tr-g .hd2, .bb-tr-g .cn { position:sticky; z-index:3; background:var(--sur2); font-weight:800; color:var(--mu); }
        .bb-tr-g .hd { top:0; }
        .bb-tr-g .hd2 { top:31px; color:var(--tx); border-bottom:2px solid var(--bd2); font-size:calc(13px * var(--bb-ts, 1)); }
        .bb-tr-g .cn { left:0; z-index:4; justify-content:flex-start; padding:0 10px; }
        .bb-tr-g .cn.hd2 { top:31px; }
        .bb-tr-g .nm { position:sticky; left:0; z-index:2; justify-content:flex-start; gap:6px; padding:0 10px; background:var(--sur); cursor:pointer; font-weight:800; overflow:hidden; }
        .bb-tr-g .nm small { margin-left:auto; color:var(--mu); font-size:calc(12px * var(--bb-ts, 1)); font-weight:700; }
        .bb-tr-g .nm:hover { color:#166534; }
        .bb-tr-g .nm.sel { background:#d8f3dc; color:#166534; }
        .bb-tr-g .v { font-weight:700; }
        .bb-tr-g .v.off { background:repeating-linear-gradient(135deg, transparent 0 5px, rgba(120,100,60,.07) 5px 6px); }
        .bb-tr-g .clr { position:sticky; left:0; bottom:0; z-index:4; justify-content:center; background:var(--sur2); color:#166534; font-weight:800; cursor:pointer; border-top:2px solid var(--bd2); user-select:none; }
        .bb-tr-g .clr:hover { background:#d8f3dc; }
        .bb-tr-g .clr.off { opacity:.45; cursor:default; }
        .bb-tr-g .ft { position:sticky; bottom:0; z-index:3; background:var(--sur2); border-top:2px solid var(--bd2); }
        .bb-tr-g .nm, .bb-tr-chip { user-select:none; }
        .bb-tr-g .v.dim { opacity:.3; }
        .bb-tr-g .v.top { box-shadow:inset 0 0 0 2.5px #8f73d4; font-weight:800; }   /* 그 시간대 최다 처리자: 연한 보라 테두리 — 녹색 칸과 보색 계열이라 또렷하고 붉은 계열처럼 눈이 아프지 않음 */
        .bb-tr-g .v.top.dim { opacity:.6; }
        .bb-tr-g .v.top.rowsel { box-shadow:inset 0 0 0 2.5px #8f73d4, inset 0 4px 0 #15803d, inset 0 -4px 0 #15803d; }
        .bb-tr-g .v.rowsel { box-shadow:inset 0 1px 0 #15803d, inset 0 -1px 0 #15803d; }
        .bb-tr-srt { display:inline-flex; border:1.5px solid var(--bd2); border-radius:8px; overflow:hidden; }
        .bb-tr-srt button { height:27px; padding:0 11px; border:0; background:var(--sur2); color:var(--mu); font-family:inherit; font-size:calc(14px * var(--bb-ts, 1)); font-weight:700; cursor:pointer; }
        .bb-tr-srt button.on { background:#b3cdf8; color:#1e3a8a; font-weight:900; }
        .bb-tr-leg { display:flex; flex-wrap:wrap; gap:6px; padding:10px 16px 8px; }
        .bb-tr-chip { display:inline-flex; align-items:center; gap:6px; padding:3px 10px; border-radius:999px; border:1.5px solid var(--bd2); background:var(--sur2); color:var(--tx); font-size:calc(14px * var(--bb-ts, 1)); font-weight:700; cursor:pointer; user-select:none; }
        .bb-tr-chip:hover { border-color:var(--mu); }
        .bb-tr-chip i { width:10px; height:10px; border-radius:3px; }
        .bb-tr-chip small { color:var(--mu); font-size:calc(12.5px * var(--bb-ts, 1)); font-weight:700; }
        .bb-tr-chip.sel { border-color:#c2410c; background:#ffe8d6; }
        .bb-tr-msg { padding:44px 16px; text-align:center; color:var(--mu); font-size:calc(15px * var(--bb-ts, 1)); }
        .bb-tr-ft { flex:0 0 auto; padding:6px 16px 9px; border-top:1px solid var(--bd); font-size:calc(12.5px * var(--bb-ts, 1)); line-height:1.55; color:var(--mu); }
        `;
        document.head.appendChild(trSt);

        const trPop = ivEl('div'); trPop.id = 'bb-iv-tr';
        document.body.appendChild(trPop);
        let _trOpen = false, _trSeq = 0, _trDate = '', _trSel = new Set(), _trDates = null, _trRevs = null, _trDatesAt = 0, _trState = 'loading', _trData = null;
        let _trAnchor = '', _trMode = 'all', _trAll = null, _trSort = 'start';   // _trAll = { store, state:{ phase, done, total, failed } }
        const _trCache = new Map();   // 날짜 → { at, d }
        const trEsc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
        const TR_AXIS = Array.from({ length: 24 }, (_, i) => (i + 7) % 24);
        const trPruneSel = list => { const ok = new Set(list.map(p => p.name)); [..._trSel].forEach(n => { if (!ok.has(n)) _trSel.delete(n); }); };
        const trNum = v => String(Math.round(v * 100) / 100);

        async function trFetchDay(d, force) {
            const c = _trCache.get(d);
            if (c && !force && (c.fin || (d === ivOpDate() && Date.now() - c.at < 60000))) return c.d;
            const fin = ivFinal(d);   // 요청 시작 시점에 확정된 날짜인가 (진행 중에 받은 사본은 확정본이 아님)
            const j = await attFetchJson(IV_API + '?view=summary&date=' + d);
            if (!j || j.ok !== true || !Array.isArray(j.people)) throw new Error('데이터 형식 오류');
            _trCache.set(d, { at: Date.now(), d: j, fin });
            window.__bbTotFeed?.(d, j);
            return j;
        }
        async function trFetchDates(force) {
            if (_trDates && !force && Date.now() - _trDatesAt < 10 * 60000) return _trDates;
            const dd = await attFetchJson(IV_API + '?view=dates');
            if (!dd || dd.ok !== true || !Array.isArray(dd.dates)) throw new Error('데이터 형식 오류');
            _trDates = dd.dates.filter(x => /^\d{4}-\d{2}-\d{2}$/.test(x)); _trDatesAt = Date.now();
            _trRevs = (dd.revs && typeof dd.revs === 'object') ? dd.revs : null;
            return _trDates;
        }
        const trDateList = () => { const s = new Set(_trDates || []); s.add(ivOpDate()); return [...s].sort().reverse(); };   // 최신순

        // 색: 막대용(밝게) / 선용(진하게). 인원마다 색상환을 균등 분할 (순위가 가까운 사람끼리 서로 먼 색이 되도록 건너뛰며 배정)
        function trColors(list) {
            const n = list.length, gcd = (a, b) => (b ? gcd(b, a % b) : a);
            let step = Math.max(1, Math.round(n * 0.382)); while (n > 1 && gcd(step, n) !== 1) step++;
            list.forEach((p, k) => {
                const hue = Math.round((((k * step) % n) * 360) / n + 210) % 360;
                p.color = 'hsl(' + hue + ',62%,' + (k % 2 ? 66 : 56) + '%)';
                p.lcolor = 'hsl(' + hue + ',68%,' + (k % 2 ? 52 : 42) + '%)';
            });
        }
        // 그날 요약 → [{ name, arr[24 = 시각별 건수], total, shift }] (건수 많은 순)
        function trPeople(j) {
            const out = [];
            (j.people || []).forEach(p => {
                if (!p || !p.name || !Array.isArray(p.hours)) return;
                const m = /^(\d{2})/.exec(p.shift || ''); if (!m) return;
                const arr = new Array(24).fill(0); let tot = 0;
                p.hours.forEach((c, i) => { c = +c || 0; if (c > 0) { arr[(+m[1] + i) % 24] += c; tot += c; } });
                if (tot > 0) out.push({ name: p.name, arr, total: tot, shift: p.shift });
            });
            out.sort((a, b) => b.total - a.total || a.name.localeCompare(b.name, 'ko'));
            trColors(out);
            return out;
        }

        /* ── 전체 추이: 저장소 + 집계 ── */
        const trStoreLoad = () => { try { const s = JSON.parse(localStorage.getItem(IV_TR_KEY) || 'null'); if (s && s.days && typeof s.days === 'object') { s.got = s.got || {}; s.revs = s.revs || {}; return s; } } catch (e) { /* 없으면 새로 */ } return { days: {}, got: {}, revs: {} }; };
        const trStoreSave = s => { try { localStorage.setItem(IV_TR_KEY, JSON.stringify(s)); } catch (e) { /* 저장 못 해도 이번 화면에는 지장 없음 */ } };
        // 하루 요약 → { 이름: [0~23시 건수 (근무 밖·휴게 칸 = -1)] }
        function trCompact(j) {
            const o = {};
            (j.people || []).forEach(p => {
                if (!p || !p.name || !Array.isArray(p.hours)) return;
                const m = /^(\d{2})/.exec(p.shift || ''); if (!m) return;
                const arr = new Array(24).fill(-1);
                p.hours.forEach((c, i) => { if (ivOv(p, i) === 'b' && !(+c > 0)) return; const h = (+m[1] + i) % 24; if (arr[h] < 0) arr[h] = 0; arr[h] += (+c || 0); });
                if (arr.some(v => v >= 0)) o[p.name] = arr;
            });
            return o;
        }
        // 저장분 전체 → [{ name, avg[24 | null], n[24], total(시간대 평균의 합), days }] (합 큰 순)
        function trAggregate(store) {
            const acc = new Map(); let nd = 0, first = '', last = '';
            Object.keys(store.days).sort().forEach(d => {
                nd++; if (!first) first = d; last = d;
                const day = store.days[d];
                Object.keys(day).forEach(nm => {
                    let a = acc.get(nm); if (!a) acc.set(nm, a = { name: nm, sum: new Array(24).fill(0), n: new Array(24).fill(0), days: 0 });
                    a.days++;
                    day[nm].forEach((v, h) => { if (v >= 0) { a.sum[h] += v; a.n[h]++; } });
                });
            });
            const people = [...acc.values()].map(a => {
                const avg = a.sum.map((s, h) => (a.n[h] ? s / a.n[h] : null));
                return { name: a.name, avg, n: a.n, days: a.days, total: avg.reduce((x, v) => x + (v || 0), 0), shift: '' };
            }).filter(p => p.total > 0).sort((a, b) => b.total - a.total || a.name.localeCompare(b.name, 'ko'));
            trColors(people);
            return { people, nd, first, last };
        }
        async function trLoadAll(force) {
            const seq = ++_trSeq;
            const store = force ? { days: {}, got: {}, revs: {} } : trStoreLoad();
            const st = { phase: 'loading', done: 0, total: 0, failed: 0 };
            _trAll = { store, state: st };
            trRender();   // 저장분을 먼저 보여주고 그 위에 갱신
            let dates;
            try { dates = (await trFetchDates(force)).slice().sort(); }
            catch (e) {
                console.warn('[BB] 시간추이 날짜 목록 실패:', e && e.message);
                if (seq === _trSeq) { st.phase = 'fail'; trRender(); }
                return;
            }
            if (seq !== _trSeq) return;
            Object.keys(store.days).forEach(d => { if (!dates.includes(d)) { delete store.days[d]; delete store.got[d]; delete store.revs[d]; } });   // 서버에서 사라진 날짜는 버림
            const today = ivOpDate(), revs = _trRevs;
            try { await ivPrefillStore(store, dates, revs, 'tr', true); } catch (e) { /* 요약 실패는 무시 — 아래에서 날짜별로 받음 */ }
            if (seq !== _trSeq) return;
            // 지난 날짜만 (오늘은 아직 진행 중). 없는 날 + (rev 가 있으면 rev 달라진 날 / 없으면 끝난 지 이틀이 안 된 날) 만 받는다
            const todo = dates.filter(d => d < today && (!store.days[d] || (revs ? (revs[d] && store.revs[d] !== revs[d]) : (store.got[d] || '') < spShift(d, 2))));
            st.total = todo.length;
            trRender();
            let idx = 0, since = 0;
            const worker = async () => {
                while (idx < todo.length) {
                    if (seq !== _trSeq) return;
                    const d = todo[idx++];
                    try {
                        const j = await attFetchJson(IV_API + '?view=summary&date=' + d);
                        if (j && j._404) { delete store.days[d]; delete store.got[d]; delete store.revs[d]; }
                        else if (!j || j.ok !== true || !Array.isArray(j.people)) throw new Error('데이터 형식 오류');
                        else { store.days[d] = trCompact(j); store.got[d] = today; if (revs && revs[d]) store.revs[d] = revs[d]; window.__bbTotFeed?.(d, j); }
                    } catch (e) { st.failed++; }
                    st.done++;
                    if (++since >= 10) { since = 0; trStoreSave(store); }   // 중간 저장 — 닫아도 받은 만큼은 남음
                    if (seq === _trSeq && (st.done % 3 === 0 || st.done === st.total)) trRender();
                }
            };
            await Promise.all(Array.from({ length: Math.min(IV_SP_CONC, todo.length) }, worker));
            trStoreSave(store);
            if (seq !== _trSeq) return;
            st.phase = 'done';
            trRender();
        }

        /* ── 그리기 ── */
        function trAvail() { return Math.max(500, trPop.clientWidth - 28); }
        function trAxisSvg(W, H, M, band, yMax, stp, fmt) {
            const ih = H - M.t - M.b, y = v => M.t + ih - (v / yMax) * ih, base = M.t + ih;
            let g = '';
            for (let v = 0; v <= yMax + 1e-9; v += stp) g += '<line x1="' + M.l + '" x2="' + (W - M.r) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="' + (v === 0 ? '#b3a687' : '#d9cfb3') + '" stroke-dasharray="' + (v === 0 ? '' : '3 4') + '"/><text x="' + (M.l - 7) + '" y="' + (y(v) + 4) + '" text-anchor="end" font-size="12" fill="#7a6f5c">' + fmt(v) + '</text>';
            TR_AXIS.forEach((h, i) => {
                g += '<text x="' + (M.l + band * (i + 0.5)) + '" y="' + (H - M.b + 19) + '" text-anchor="middle" font-size="12" fill="#7a6f5c">' + h + '시</text>';
                if (h === 0) g += '<line x1="' + (M.l + band * i) + '" x2="' + (M.l + band * i) + '" y1="' + M.t + '" y2="' + base + '" stroke="#b3a687" stroke-dasharray="2 4"/>';
            });
            return { g, y, base, ih };
        }
        function trLegend(people, sub) {
            const leg = ivEl('div', 'bb-tr-leg');
            people.forEach(p => {
                const c = ivEl('span', 'bb-tr-chip' + (_trSel.has(p.name) ? ' sel' : ''));
                c.dataset.focus = p.name; c.title = p.shift || '';
                c.innerHTML = '<i style="background:' + p.color + '"></i>' + BBRESIGN.html(p.name) + ' <small>' + sub(p) + '</small>';
                leg.appendChild(c);
            });
            const cl = ivEl('span', 'bb-tr-chip', '전체 해제'); cl.dataset.act = 'clear'; cl.style.opacity = _trSel.size ? '1' : '.45'; leg.appendChild(cl);
            return leg;
        }
        function trDayChart(body, sum, people) {
            const peopleAll = people; people = people.filter(p => !BBRESIGN.hidden(p.name) && !BBADM.hidden(p.name));   // 퇴사자·관리자는 막대·범례에서만 가림 (총 처리/인원 숫자는 그대로)
            const items = TR_AXIS.map(h => people.filter(p => p.arr[h] > 0).map(p => ({ p, v: p.arr[h] })));
            const totals = TR_AXIS.map(h => peopleAll.reduce((a, p) => a + (p.arr[h] > 0 ? p.arr[h] : 0), 0));
            const total = totals.reduce((a, b) => a + b, 0);
            const pk = totals.indexOf(Math.max.apply(null, totals));
            const sel = people.filter(p => _trSel.has(p.name)), fp = sel.length === 1 ? sel[0] : null;
            let fh = -1, fv = 0; if (fp) TR_AXIS.forEach(h => { if (fp.arr[h] > fv) { fv = fp.arr[h]; fh = h; } });
            sum.innerHTML = '<span>총 처리<b class="hl">' + total + '건</b></span><span>처리 인원<b>' + peopleAll.length + '명</b></span><span>가장 바쁜 시간대<b>' + TR_AXIS[pk] + '시 · ' + totals[pk] + '건</b></span>' +
                (fp ? '<span>' + trEsc(fp.name) + '<b class="hl">' + fp.total + '건</b></span><span>피크<b>' + (fh >= 0 ? fh + '시 · ' + fv + '건' : '-') + '</b></span>' : sel.length > 1 ? '<span>선택 ' + sel.length + '명 합계<b class="hl">' + sel.reduce((a, p) => a + p.total, 0) + '건</b></span>' : '');
            const wrap = ivEl('div', 'bb-tr-wrap');
            const maxK = Math.max(1, ...items.map(l => l.length)), M = { l: 36, r: 12, t: 30, b: 30 };
            const avail = trAvail(), band0 = (avail - M.l - M.r) / 24;
            const BAR = 24, GAP = 2, FS = 15, LH = 17;   // 막대 폭·이름 글자는 고정으로 크게 (대신 그래프가 가로로 길어져 스크롤)
            const H = Math.max(330, Math.min(620, Math.round(trPop.clientHeight * 0.55)));
            const W = Math.max(avail, M.l + M.r + 24 * (maxK * (BAR + GAP) + 12)), band = (W - M.l - M.r) / 24;
            const rawMax = Math.max(1, ...people.flatMap(p => p.arr)), stp = rawMax <= 5 ? 1 : Math.ceil(rawMax / 5), yMax = Math.ceil(rawMax / stp) * stp;
            const ax = trAxisSvg(W, H, M, band, yMax, stp, v => v), y = ax.y, base = ax.base, cx0 = i => M.l + band * (i + 0.5);
            let bars = '', labs = '';
            items.forEach((list, i) => {
                const k = list.length, gw = k * BAR + (k - 1) * GAP;
                list.forEach(({ p, v }, j) => {
                    const bx = cx0(i) - gw / 2 + j * (BAR + GAP), top = y(v), bh = base - top, cx = bx + BAR / 2;
                    const isF = _trSel.has(p.name), dim = _trSel.size > 0 && !isF, chars = Array.from(p.name), nh = chars.length * LH;
                    if (isF) bars += '<rect x="' + (bx - 2.5) + '" y="' + (top - 2.5) + '" width="' + (BAR + 5) + '" height="' + (bh + 2.5) + '" rx="5" fill="none" stroke="#c2410c" stroke-width="1.8"/>';
                    bars += '<rect x="' + bx + '" y="' + top + '" width="' + BAR + '" height="' + bh + '" rx="3" fill="' + p.color + '" opacity="' + (isF ? 1 : dim ? 0.28 : 0.92) + '"/>';
                    labs += '<text x="' + cx + '" y="' + (top - 5) + '" text-anchor="middle" font-size="' + (isF ? FS + 1.5 : FS - 1) + '" font-weight="800" fill="' + (isF ? '#c2410c' : '#2b2418') + '" opacity="' + (dim ? 0.4 : 1) + '">' + v + '</text>';
                    const inside = bh >= nh + 12;
                    chars.forEach((ch, c) => {
                        const ty = inside ? top + 8 + FS + c * LH : top - 21 - (chars.length - 1 - c) * LH;
                        labs += '<text x="' + cx + '" y="' + ty + '" text-anchor="middle" font-size="' + FS + '" font-weight="800" fill="' + (inside ? '#1f1a10' : '#2b2418') + '" opacity="' + (dim ? 0.4 : 1) + '"' + (BBRESIGN.state(p.name) === 1 ? ' text-decoration="line-through"' : '') + '>' + trEsc(ch) + '</text>';
                    });
                });
            });
            wrap.innerHTML = '<svg width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" font-family="Paperlogy,Lato,sans-serif">' + ax.g +
                bars + labs + '</svg>';
            body.appendChild(wrap);
            body.appendChild(trLegend(people, p => p.total + '건'));
        }
        // 전체 추이: 사람(행) × 시간대(열) 평균 처리 건수 표 (색이 진할수록 많음). 선그래프는 46명이 겹쳐 구분이 안 돼 이 방식으로 바꿈.
        function trAllChart(body, sum, ag) {
            const people = ag.people.slice(), st = _trAll.state;
            const colTot = TR_AXIS.map(h => people.reduce((a, p) => a + (p.avg[h] || 0), 0));
            const sel = people.filter(p => _trSel.has(p.name)), fp = sel.length === 1 ? sel[0] : null;
            let fh = -1, fv = 0; if (fp) TR_AXIS.forEach(h => { if ((fp.avg[h] || 0) > fv) { fv = fp.avg[h]; fh = h; } });
            sum.innerHTML = '<span>기록<b class="hl">' + ag.nd + '일치</b></span><span>기간<b>' + (ag.first ? ivMD(ag.first) + ' ~ ' + ivMD(ag.last) : '-') + '</b></span><span>인원<b>' + people.length + '명</b></span>' +
                (fp ? '<span>' + trEsc(fp.name) + ' 피크<b class="hl">' + (fh >= 0 ? fh + '시 · 평균 ' + trNum(fv) + '건' : '-') + '</b></span><span>' + trEsc(fp.name) + ' 근무<b>' + fp.days + '일</b></span>' : sel.length > 1 ? '<span>선택<b class="hl">' + sel.length + '명</b></span>' : '') +
                (st.phase === 'loading' ? '<span class="pg">새 날짜 받는 중 ' + st.done + '/' + st.total + '</span>' : st.phase === 'fail' ? '<span class="pg">날짜 목록을 받지 못해 저장분만 표시</span>' : st.failed ? '<span class="pg">' + st.failed + '일 받기 실패</span>' : '');
            // 정렬: 출근시간순(그 사람이 주로 일하는 첫 시간대 → 처리량) / 처리량순
            // 근무조가 바뀐 사람(예: 오전 → 22-07)도 지금 근무조 쪽에 묶이도록, 출근 시각은 '그 사람이 기록에 나온 가장 최근 날'의 근무 칸(0 이상 = 근무 칸)으로 정한다. 기록이 없으면 전체 평균 기반 추정
            const lastArr = new Map();
            Object.keys(_trAll.store.days).sort().forEach(d => { const day = _trAll.store.days[d]; Object.keys(day).forEach(nm => lastArr.set(nm, day[nm])); });
            const startIdx = p => {   // 실제 출근 시각(연속 근무 구간의 시작)을 07시 기준 순서로. 예) 00-09 근무자는 07·08시를 지나지만 출근은 00시 → 아래쪽
                const la = lastArr.get(p.name);
                let w;
                if (la) w = la.map(v => v >= 0);
                else { const mx = Math.max.apply(null, p.n); w = p.n.map(n => n >= Math.max(1, mx * 0.3)); }
                for (let h = 0; h < 24; h++) if (!w[h] && w[(h + 23) % 24] && w[(h + 1) % 24]) w[h] = true;   // 휴게 1칸은 근무로 이어 봄
                if (w.every(Boolean)) return 0;
                let best = -1, bestLen = 0;
                for (let h = 0; h < 24; h++) if (w[h] && !w[(h + 23) % 24]) { let l = 0; while (w[(h + l) % 24] && l < 24) l++; if (l > bestLen) { bestLen = l; best = h; } }
                return best < 0 ? 99 : (best - 7 + 24) % 24;
            };
            if (_trSort === 'start') people.sort((a, b) => startIdx(a) - startIdx(b) || b.total - a.total || a.name.localeCompare(b.name, 'ko'));
            let gmax = 0; people.forEach(p => p.avg.forEach(v => { if (v > gmax) gmax = v; }));
            gmax = Math.max(gmax, 0.5);
            const colBest = TR_AXIS.map(hr => { let m = 0; people.forEach(p => { if ((p.avg[hr] || 0) > m) m = p.avg[hr]; }); return m; });   // 시간대(열)별 최고 평균 — 그 칸(동률이면 모두)을 진한 테두리로
            const fmt1 = v => String(Math.round(v * 10) / 10);
            let h = '<div class="cn hd">이름 · 일 평균 합계</div>';
            TR_AXIS.forEach((hr, i) => { h += '<div class="hd">' + hr + '시</div>'; });
            h += '<div class="cn hd2">전체 평균 합계</div>';
            TR_AXIS.forEach((hr, i) => { h += '<div class="hd2">' + (colTot[i] > 0 ? fmt1(colTot[i]) : '-') + '</div>'; });
            people.forEach(p => {
                if (BBRESIGN.hidden(p.name) || BBADM.hidden(p.name)) return;   // 퇴사자·관리자 줄만 가림 (위의 시간대별 합계는 그대로)
                const isF = _trSel.has(p.name), dim = _trSel.size > 0 && !isF;
                h += '<div class="nm' + (isF ? ' sel' : '') + '" data-focus="' + trEsc(p.name) + '">' + BBRESIGN.html(p.name) + '<small>' + fmt1(p.total) + '</small></div>';
                TR_AXIS.forEach((hr, i) => {
                    const v = p.avg[hr];
                    if (v == null) { h += '<div class="v off' + (dim ? ' dim' : '') + '"></div>'; return; }
                    const t = Math.pow(Math.min(1, v / gmax), 0.75);   // 파스텔 녹색 그라데이션: 연한 연두(적음) → 진한 민트그린(많음). 글씨는 항상 짙은 색
                    const bg = v > 0 ? 'hsl(' + Math.round(110 + 25 * t) + ',' + Math.round(38 + 22 * t) + '%,' + Math.round(95 - 38 * t) + '%)' : 'transparent';
                    h += '<div class="v' + (dim ? ' dim' : '') + (isF ? ' rowsel' : '') + (v > 0 && v >= colBest[i] - 1e-9 ? ' top' : '') + '" style="background:' + bg + ';color:' + (v > 0 ? '#16301f' : '#b3a687') + '">' + (v > 0 ? fmt1(v) : '·') + '</div>';
                });
            });
            h += '<div class="clr' + (_trSel.size ? '' : ' off') + '" data-act="clear">전체 해제</div>' + '<div class="ft"></div>'.repeat(24);   // 맨 아래(항상 보이게 고정): 선택 전체 해제
            const hm = ivEl('div', 'bb-tr-hm');
            hm.style.maxHeight = Math.max(260, trPop.clientHeight - 215) + 'px';
            hm.innerHTML = '<div class="bb-tr-g">' + h + '</div>';
            body.appendChild(hm);
        }

        function trRender() {
            if (!_trOpen) return;
            const dates = trDateList();
            if (!dates.includes(_trDate)) _trDate = dates[0];
            const di = dates.indexOf(_trDate), all = _trMode === 'all';
            const head = ivEl('div', 'bb-tr-h');
            head.appendChild(ivEl('b', '', all ? '시간대별 추이 · 전체 평균' : '시간대별 추이'));
            const nav = ivEl('div', 'bb-tr-nav' + (all ? ' dim' : ''));
            const pv = ivEl('button', '', '‹'); pv.dataset.act = 'prev'; pv.title = '이전 근무일'; pv.disabled = di >= dates.length - 1;
            const nx = ivEl('button', '', '›'); nx.dataset.act = 'next'; nx.title = '다음 근무일'; nx.disabled = di <= 0;
            const sel = ivEl('select'); sel.id = 'bb-tr-date';
            dates.forEach(d => { const o = ivEl('option', '', d + (d === ivOpDate() ? ' (오늘)' : '')); o.value = d; if (d === _trDate) o.selected = true; sel.appendChild(o); });
            nav.append(pv, sel, nx); head.appendChild(nav);
            const ab = ivEl('button', 'bb-tr-allb' + (all ? ' on' : ''), '전체 추이'); ab.dataset.act = 'all'; ab.title = '기록 전체에서 사람별·시간대별 평균 처리 건수'; head.appendChild(ab);
            if (all) {
                const sg = ivEl('div', 'bb-tr-srt');
                [['start', '출근시간순'], ['total', '처리량순']].forEach(([k, t]) => { const b = ivEl('button', _trSort === k ? 'on' : '', t); b.dataset.act = 'sort'; b.dataset.k = k; sg.appendChild(b); });
                head.appendChild(sg);
            }
            const rf = ivEl('span', 'rf', all ? '새로 집계' : '새로고침'); rf.dataset.act = 'refresh'; rf.title = all ? '저장분을 버리고 모든 날짜를 다시 받음' : ''; head.appendChild(rf);
            const x = ivEl('span', 'x', '✕'); x.dataset.act = 'close'; head.appendChild(x);

            const body = ivEl('div', 'bb-tr-body'), sum = ivEl('div', 'bb-tr-sum');
            let ft = '';
            if (all) {
                const ag = _trAll ? trAggregate(_trAll.store) : { people: [], nd: 0 };
                if (!ag.people.length) body.appendChild(ivEl('div', 'bb-tr-msg', _trAll && _trAll.state.phase === 'loading' ? '기록을 불러오는 중… ' + _trAll.state.done + '/' + _trAll.state.total : '집계할 기록이 아직 없습니다.'));
                else { trPruneSel(ag.people); trAllChart(body, sum, ag); }
                ft = '칸 = 그 사람이 그 시간대에 일한 날만 평균낸 처리 건수 (진할수록 많음 · 빗금 = 근무 밖/휴게, 평균 제외 · 휴게 중 처리한 날은 그 건수만 반영) · 오늘은 끝나지 않아 제외 · 새 날짜가 생길 때만 추가로 받아 계산(이 브라우저에 저장) · 이름을 여러 명 눌러 그 줄만 강조 (다시 누르면 해제 · Shift+클릭 = 구간 선택) · 연한 보라 테두리 = 그 시간대 최다 처리자';
            } else {
                const people = _trData ? trPeople(_trData) : [];
                trPruneSel(people);
                if (_trState === 'loading' && !_trData) body.appendChild(ivEl('div', 'bb-tr-msg', '불러오는 중…'));
                else if (_trState === 'fail' && !_trData) body.appendChild(ivEl('div', 'bb-tr-msg', '데이터를 받지 못했습니다. 잠시 뒤 새로고침을 눌러 주세요.'));
                else if (!people.length) body.appendChild(ivEl('div', 'bb-tr-msg', '이 근무일에는 확정된 처리 기록이 아직 없습니다.'));
                else trDayChart(body, sum, people);
                ft = '근무일 07시 ~ 다음날 06시 · 건수 = 이름이 확정된 처리 건만 (개입카드 화면과 같은 기준) · 아래 이름을 여러 명 눌러 그 막대만 강조 (다시 누르면 해제) · 인원이 많으면 좌우로 스크롤';
            }
            const keep = trPop.querySelector('.bb-tr-body'), kt = keep ? keep.scrollTop : 0, kl = (trPop.querySelector('.bb-tr-wrap') || {}).scrollLeft || 0;
            const oh = trPop.querySelector('.bb-tr-hm'), hmT = oh ? oh.scrollTop : 0, hmL = oh ? oh.scrollLeft : 0, sameMode = trPop.dataset.mode === _trMode;   // 표 자체의 스크롤 위치도 유지 (이름을 눌러도 제자리)
            trPop.replaceChildren(head, sum, body, ivEl('div', 'bb-tr-ft', ft));
            body.scrollTop = kt; const w2 = trPop.querySelector('.bb-tr-wrap'); if (w2) w2.scrollLeft = kl;
            const nh = trPop.querySelector('.bb-tr-hm'); if (nh && sameMode) { nh.scrollTop = hmT; nh.scrollLeft = hmL; }
            trPop.dataset.mode = _trMode;
        }
        async function trLoad(force) {
            if (_trMode === 'all') return trLoadAll(force);
            const seq = ++_trSeq, d = _trDate;
            const c = _trCache.get(d);
            _trData = c ? c.d : null; _trState = 'loading';
            trRender();
            try {
                await trFetchDates(force).catch(e => { console.warn('[BB] 시간추이 날짜 목록 실패:', e && e.message); });
                if (seq !== _trSeq) return;
                _trData = await trFetchDay(d, force);
                _trState = 'ok';
            } catch (e) {
                if (seq !== _trSeq) return;
                console.warn('[BB] 시간추이 실패:', e && e.message);
                _trState = 'fail';
            }
            trRender();
        }
        function trPlace() {   // 화면 가운데에 큰 창으로 (개입 그리드에 붙이지 않음)
            const h = Math.round(window.innerHeight * 0.92);
            trPop.style.height = h + 'px';
            trPop.style.left = Math.max(0, Math.round((window.innerWidth - trPop.offsetWidth) / 2)) + 'px';
            trPop.style.top = Math.max(0, Math.round((window.innerHeight - h) / 2)) + 'px';
        }
        function trClose() {
            _trOpen = false; _trSeq++;
            trPop.classList.remove('open');
            const b = $iv('bb-iv-tr-btn'); if (b) b.classList.remove('on');
        }
        function trOpen() {
            if (_trOpen) { trClose(); return; }
            ivClosePop(); ivCloseCal(); ivCloseHelp(); spClose(); window.__bbTotClose?.();
            _trOpen = true;
            $iv('bb-iv-tr-btn').classList.add('on');
            _trDate = _trDate || ivDateNow();
            _trMode = 'all';   // 열 때마다 '전체 추이' 표부터 (날짜별은 안에서 전환)
            trPop.classList.add('open');
            trPlace();
            trLoad(false);
        }
        window.__bbIvTrClose = trClose;   // 보드를 닫을 때 같이 닫음 (closeBoard 에서 호출)
        $iv('bb-iv-tr-btn').addEventListener('click', ivSafe(() => trOpen()));
        trPop.addEventListener('click', ivSafe(e => {
            const ch = e.target.closest('[data-focus]');
            if (ch) {   // 여러 명 토글 · Shift+클릭 = 마지막으로 누른 이름부터 여기까지 (화면에 보이는 순서대로) 한꺼번에 선택
                const nm = ch.dataset.focus;
                if (e.shiftKey && _trAnchor && _trAnchor !== nm) {
                    const names = [...ch.closest('.bb-tr-g, .bb-tr-leg').querySelectorAll('[data-focus]')].map(el => el.dataset.focus);
                    const i1 = names.indexOf(_trAnchor), i2 = names.indexOf(nm);
                    if (i1 >= 0 && i2 >= 0) names.slice(Math.min(i1, i2), Math.max(i1, i2) + 1).forEach(n => _trSel.add(n));
                    else _trSel.add(nm);
                } else if (_trSel.has(nm)) _trSel.delete(nm); else _trSel.add(nm);
                _trAnchor = nm; trRender(); return;
            }
            const a = e.target.closest('[data-act]'); if (!a || a.disabled) return;
            const dates = trDateList(), di = dates.indexOf(_trDate), act = a.dataset.act;
            if (act === 'clear') { _trSel.clear(); _trAnchor = ''; trRender(); }
            else if (act === 'close') trClose();
            else if (act === 'refresh') trLoad(true);
            else if (act === 'sort') { _trSort = a.dataset.k; trRender(); }
            else if (act === 'all') { _trMode = _trMode === 'all' ? 'day' : 'all'; trLoad(false); }
            else if (act === 'prev' && di < dates.length - 1) { _trMode = 'day'; _trDate = dates[di + 1]; trLoad(false); }
            else if (act === 'next' && di > 0) { _trMode = 'day'; _trDate = dates[di - 1]; trLoad(false); }
        }));
        trPop.addEventListener('change', ivSafe(e => { if (e.target.id === 'bb-tr-date') { _trMode = 'day'; _trDate = e.target.value; trLoad(false); } }));
        document.addEventListener('click', ivSafe(e => {   // 바깥 클릭 → 닫기
            if (_trOpen && !e.target.closest('#bb-iv-tr') && !e.target.closest('#bb-iv-tr-btn')) trClose();
        }), true);
        document.addEventListener('keydown', ivSafe(e => { if (e.key === 'Escape' && _trOpen) trClose(); }));
        window.addEventListener('resize', ivSafe(() => { if (_trOpen) { trPlace(); trRender(); } }));


        /* ───────── 합산 통계: 개입 건수 · 이석을 10분 단위로 겹쳐 보는 큰 팝업 (관제 센터 좌측 '합산 통계' 버튼) ─────────
           · 새로 만든 데이터 경로는 없음. 기존 개입/이석 JSON 을 그대로 쓰고, 이미 받아 둔 것(실시간 개입 요약 _ivData · 시간추이 캐시 _trCache ·
             이석 실시간 _attLive / 일자 캐시 _attDayCache / 월 로그 캐시)이 있으면 그것부터 쓴다. 없는 것만 서버에서 받고, 지난 날짜는 localStorage 에 압축해 둔다.
               - 개입 요약  view=summary&date=…      날짜당 1회   → bbIvTotS1 (근무시간·시간별 건수 등만 압축)
               - 10분 구간  view=person&name=&date=   '고른 사람 × 날짜' 만 → bbIvTotR1 (10분 구간별 건수 배열만 저장 — 원본 행은 버림)
               - 이석 기록  attendance-data?action=archive&date=…  날짜당 1회 → bbIvTotA1 (이석·착석 시각만 압축)
             한 번 받은 지난 날짜는 다시 받지 않고(서버 rev 가 바뀌면 그 날만 갱신) 그래프/통계는 전부 저장분으로 계산만 한다.
           · 화면: 위쪽 = 선그래프(가로로 넓게, 창 폭에 맞춰 칸 너비 자동) / 아래쪽 = 근무자 카드. 창을 반으로 스냅해도 그래프가 먼저 보이도록 세로 배치. */
        const TOT_FIRST = '김지훈';   // 합산 통계를 처음 열 때 먼저 불러올 근무자
        const TOT_BIN = 10, TOT_PL = 50, TOT_PR = 24, TOT_PT = 30, TOT_CH = 150, TOT_AX = 26, TOT_BWMIN = 12, TOT_BWMAX = 26;
        const TOT_MGRS = ['안혜림', '박수연', '신지섭'];
        const TOT_KS = 'bbIvTotS1', TOT_KA = 'bbIvTotA1', TOT_KR = 'bbIvTotR1';
        const totSt = document.createElement('style');
        totSt.id = 'bb-tot-style';
        totSt.textContent = `
        #bba-totb, #bba-totb * { box-sizing:border-box; }
        #bb .bba-bar.inhd .bba-totb { height:auto; min-height:40px; padding:3px 6px; font-size:calc(17px * var(--bb-ts, 1)); }
        #bb .bba-totb { flex:0 0 auto; display:inline-flex; flex-direction:column; align-items:center; justify-content:center; gap:0; line-height:1.25; height:32px; padding:0 10px; border-radius:9px; border:2px solid #c4a2ee; background:var(--sur2); color:var(--tx); font-family:inherit; font-size:calc(16px * var(--bb-ts, 1)); font-weight:800 !important; cursor:pointer; }
        #bb .bba-totb:hover { border-color:var(--mu); }
        #bb .bba-totb.on { background:var(--tx); color:var(--sur); }
        #bb .bba-totb .l2 { font-size:calc(15.5px * var(--bb-ts, 1)); font-weight:800 !important; opacity:.85; }
        #bb-iv-tot {
            --bg:#f2e4c4; --sur:#f8f3e6; --sur2:#efe6d2; --bd:#cabf9d; --bd2:#b3a687; --tx:#2b2418; --mu:#7a6f5c; --bl:#3b82f6;
            --grid:#e0d5b8; --hover:rgba(43,36,24,.07);
            --blue:#2f6fdc; --blue-s:#e0eaff; --coral:#e8477f; --coral-s:#fde3ec; --amber:#e8a020; --amber-s:#fbeec6;
            --indigo:#5b5fd6; --indigo-s:#e6e6fa; --teal:#13a08c; --teal-s:#d8f2ea; --plum:#8a4fb5; --plum-s:#f0e4f9;
            --cnt:var(--blue); --away:var(--coral); --avg:var(--plum); --brk:#a8996f; --est:#c76a0a; --pos:#16875d; --neg:#c62f3b;
            display:none; position:fixed; width:min(1240px, 94vw); flex-direction:column; color:var(--tx); font-family:'Paperlogy','Lato',-apple-system,sans-serif;
            border:3px solid transparent; border-radius:14px;
            transform:scale(var(--bb-pop-zoom,1)); transform-origin:center center;
            background-image:linear-gradient(var(--sur),var(--sur)), linear-gradient(135deg, #d6c2ff, #7c3aed);
            background-origin:border-box; background-clip:padding-box,border-box;
            box-shadow:0 18px 46px rgba(0,0,0,.45); z-index:99999998; box-sizing:border-box; overflow:hidden;
            font-variant-numeric:tabular-nums;
        }
        #bb-iv-tot * { box-sizing:border-box; }
        #bb-iv-tot.open { display:flex; }
        #bb-iv-tot button { font-family:inherit; color:inherit; cursor:pointer; }
        .bb-tot-h { flex:0 0 auto; padding:7px 16px 2px; display:flex; flex-wrap:nowrap; align-items:baseline; gap:2px 12px; }
        .bb-tot-h b { white-space:nowrap; }
        .bb-tot-h b { font-size:calc(22px * var(--bb-ts, 1)); font-weight:900; }
        .bb-tot-h .sub { flex:1 1 0; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-size:calc(13px * var(--bb-ts, 1)); color:var(--mu); }
        .bb-tot-h .st { flex:0 1 auto; min-width:0; max-width:46%; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-size:calc(13px * var(--bb-ts, 1)); color:var(--mu); display:inline-flex; align-items:center; gap:6px; }
        .bb-tot-h .rf, .bb-tot-h .x, .bb-tot-h .rfw { flex:0 0 auto; white-space:nowrap; }
        .bb-tot-h .rfw { display:flex; flex-direction:column; align-items:flex-end; gap:1px; }
        .bb-tot-h .rf.js.busy { color:var(--mu); cursor:default; text-decoration:none; }
        .bb-tot-h .st::before { content:""; width:8px; height:8px; border-radius:50%; background:var(--teal); }
        .bb-tot-h .st.busy::before { background:var(--amber); }
        .bb-tot-h .st.err { color:var(--neg); } .bb-tot-h .st.err::before { background:var(--neg); }
        .bb-tot-h .rf { font-size:calc(13.5px * var(--bb-ts, 1)); color:var(--bl); cursor:pointer; text-decoration:underline; }
        .bb-tot-h .x { color:#b91c1c; font-size:calc(18px * var(--bb-ts, 1)); font-weight:900; padding:0 4px; cursor:pointer; }
        .bb-tot-ctl { flex:0 0 auto; display:flex; flex-wrap:wrap; align-items:center; gap:4px 16px; padding:2px 16px 6px; border-bottom:1px solid var(--bd); }
        .bb-tot-seg { display:inline-flex; border:1.5px solid var(--bd2); border-radius:9px; overflow:hidden; }
        .bb-tot-seg button { height:26px; padding:0 14px; border:0; background:var(--sur2); color:var(--mu); font-size:calc(14.5px * var(--bb-ts, 1)); font-weight:800; }
        .bb-tot-seg button + button { border-left:1.5px solid var(--bd2); }
        .bb-tot-seg button.on { background:#d9c8f7; color:#4c1d95; font-weight:900; }
        .bb-tot-chk { display:inline-flex; align-items:center; gap:6px; font-size:calc(14px * var(--bb-ts, 1)); font-weight:700; cursor:pointer; user-select:none; }
        .bb-tot-chk input { width:15px; height:15px; margin:0; accent-color:var(--coral); }
        .bb-tot-body { position:relative; flex:1 1 auto; min-height:0; overflow:auto; overscroll-behavior:contain; }
        .bb-tot-ph { display:flex; align-items:center; flex-wrap:wrap; gap:2px 10px; padding:6px 16px 0; }
        .bb-tot-ph h2 { margin:0; font-size:calc(18px * var(--bb-ts, 1)); font-weight:900; }
        .bb-tot-ph .meta { color:var(--mu); font-size:calc(13.5px * var(--bb-ts, 1)); font-weight:700; }
        .g-d { --gc:var(--amber); --gs:var(--amber-s); --gt:#8a5a00; } .g-n { --gc:var(--indigo); --gs:var(--indigo-s); --gt:#3b3fa8; } .g-x { --gc:var(--teal); --gs:var(--teal-s); --gt:#0b6b5d; }
        .bb-tot-av { min-width:28px; min-height:28px; width:28px; height:28px; border-radius:50%; display:grid; place-items:center; font-weight:900; font-size:calc(14px * var(--bb-ts, 1)); background:var(--gs); color:var(--gt); border:1.5px solid var(--gc); flex:0 0 auto; }
        .bb-tot-av.lg { width:28px; height:28px; min-width:28px; min-height:28px; font-size:calc(14px * var(--bb-ts, 1)); }
        .bb-tot-gchip { padding:1px 10px; border-radius:999px; background:var(--gs); color:var(--gt); border:1.5px solid var(--gc); font-size:calc(13px * var(--bb-ts, 1)); font-weight:800; }
        .bb-tot-dates { display:flex; gap:5px; overflow-x:auto; padding:3px 16px 4px; align-items:center; scrollbar-width:thin; }
        .bb-tot-dates .lb { font-size:calc(13.5px * var(--bb-ts, 1)); color:var(--mu); font-weight:700; white-space:nowrap; }
        .bb-tot-dc { flex:0 0 auto; min-width:54px; border:1.5px solid var(--bd); background:var(--sur2); border-radius:8px; padding:0 6px; text-align:center; line-height:1.3; }
        .bb-tot-dc:hover { border-color:var(--bl); }
        .bb-tot-dc .dd { display:block; font-size:calc(12px * var(--bb-ts, 1)); color:var(--mu); font-weight:700; }
        .bb-tot-dc .dn { display:block; font-size:calc(14px * var(--bb-ts, 1)); font-weight:900; }
        .bb-tot-dc.on { background:#7c3aed; border-color:#7c3aed; color:#fff; } .bb-tot-dc.on .dd { color:#e9ddff; }
        .bb-tot-dc.off { opacity:.5; }
        .bb-tot-stats { display:grid; grid-template-columns:repeat(auto-fit, minmax(150px, 1fr)); gap:5px; padding:3px 16px 5px; }
        .bb-tot-s { display:flex; align-items:baseline; gap:2px 6px; flex-wrap:wrap; height:auto; max-height:44px; overflow:hidden; background:var(--cs); border-left:4px solid var(--c); border-radius:8px; padding:2px 8px 3px; min-width:0; }
        .bb-tot-s .l { flex:1 1 100%; font-size:calc(11.5px * var(--bb-ts, 1)); line-height:1.2; color:var(--mu); font-weight:700; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
        .bb-tot-s .v { font-size:calc(16px * var(--bb-ts, 1)); font-weight:900; line-height:1.2; white-space:nowrap; }
        .bb-tot-s .v small { margin-left:3px; font-size:calc(12px * var(--bb-ts, 1)); color:var(--mu); font-weight:700; }
        .bb-tot-s .d { font-size:calc(11.5px * var(--bb-ts, 1)); font-weight:800; line-height:1.2; white-space:nowrap; }
        .bb-tot-s.s-blue { --c:var(--blue); --cs:var(--blue-s); } .bb-tot-s.s-plum { --c:var(--plum); --cs:var(--plum-s); } .bb-tot-s.s-coral { --c:var(--coral); --cs:var(--coral-s); }
        .bb-tot-s.s-amber { --c:var(--amber); --cs:var(--amber-s); } .bb-tot-s.s-teal { --c:var(--teal); --cs:var(--teal-s); }
        .bb-tot-pos { color:var(--pos); } .bb-tot-neg { color:var(--neg); }
        .bb-tot-ro { margin:0 16px 2px; padding:2px 10px; min-height:24px; font-size:calc(13.5px * var(--bb-ts, 1)); color:var(--mu); border-radius:9px; background:var(--sur2); border:1.5px dashed var(--bd2); }
        .bb-tot-ro b { color:var(--tx); }
        .bb-tot-cs { overflow-x:scroll; overflow-y:hidden; padding:2px 8px 4px; scrollbar-width:thin; scrollbar-color:#b79be8 rgba(0,0,0,.08); }
        .bb-tot-cs::-webkit-scrollbar { height:7px; } .bb-tot-cs::-webkit-scrollbar-track { background:rgba(0,0,0,.08); border-radius:4px; } .bb-tot-cs::-webkit-scrollbar-thumb { background:#b79be8; border-radius:4px; }
        svg.bb-tot-ch { display:block; overflow:visible; }
        svg.bb-tot-ch text { font-family:'Paperlogy','Lato',-apple-system,sans-serif; }
        svg.bb-tot-ch .s-bg { fill:var(--sur); } svg.bb-tot-ch .s-grid { stroke:var(--grid); stroke-width:1; } svg.bb-tot-ch .s-hr { stroke:var(--bd2); stroke-width:1; stroke-dasharray:2 3; }
        svg.bb-tot-ch .s-tx { fill:var(--mu); font-size:11.5px; font-weight:600; }
        svg.bb-tot-ch .s-line { stroke:var(--cnt); fill:none; stroke-width:2.4; stroke-linejoin:round; stroke-linecap:round; }
        svg.bb-tot-ch .s-avg { stroke:var(--avg); fill:none; stroke-width:1.8; stroke-dasharray:5 4; }
        svg.bb-tot-ch .s-dot { fill:var(--sur); stroke:var(--cnt); stroke-width:2; } svg.bb-tot-ch .s-dot.aw { fill:var(--away); stroke:var(--away); }
        svg.bb-tot-ch .s-lbl { fill:var(--cnt); font-size:11px; font-weight:800; text-anchor:middle; } svg.bb-tot-ch .s-lbl.z { fill:var(--mu); font-weight:500; } svg.bb-tot-ch .s-lbl.aw { fill:var(--away); }
        svg.bb-tot-ch .s-away { fill:var(--away); fill-opacity:.2; } svg.bb-tot-ch .s-awedge { stroke:var(--away); stroke-opacity:.6; stroke-width:1.2; }
        svg.bb-tot-ch .s-awtx { fill:var(--away); font-size:11.5px; font-weight:800; text-anchor:middle; }
        svg.bb-tot-ch .s-brk { fill:url(#tBrk); } svg.bb-tot-ch .s-est { fill:url(#tEst); }
        svg.bb-tot-ch .p-brkbg { fill:var(--brk); fill-opacity:.12; } svg.bb-tot-ch .p-brkln { stroke:var(--brk); stroke-opacity:.7; }
        svg.bb-tot-ch .p-estbg { fill:var(--away); fill-opacity:.06; } svg.bb-tot-ch .p-estln { stroke:var(--away); stroke-opacity:.5; }
        svg.bb-tot-ch .s-off { fill:var(--sur2); fill-opacity:.85; }
        svg.bb-tot-ch .s-brktag { fill:var(--sur); fill-opacity:.95; stroke:var(--brk); stroke-width:1.2; } svg.bb-tot-ch .s-brktx { fill:var(--tx); font-size:13px; font-weight:800; }
        svg.bb-tot-ch .s-span { stroke:var(--bd2); stroke-width:1.5; }
        svg.bb-tot-ch .s-area { fill:var(--away); fill-opacity:.24; } svg.bb-tot-ch .s-aline { fill:none; stroke:var(--away); stroke-width:1.8; stroke-linejoin:round; }
        svg.bb-tot-ch .s-pk { fill:var(--away); stroke:var(--sur); stroke-width:1.5; } svg.bb-tot-ch .s-pktx { fill:var(--away); font-size:11px; font-weight:800; }
        svg.bb-tot-ch .hit { fill:transparent; } svg.bb-tot-ch .hit:hover { fill:var(--hover); }
        .bb-tot-lg { display:flex; flex-wrap:wrap; gap:2px 14px; padding:2px 16px 0; font-size:calc(12px * var(--bb-ts, 1)); color:var(--mu); font-weight:600; }
        .bb-tot-lg span { display:inline-flex; align-items:center; gap:6px; }
        .bb-tot-lg .sw { width:22px; height:0; border-top:2.5px solid var(--cnt); } .bb-tot-lg .sw.avg { border-top:2px dashed var(--avg); }
        .bb-tot-lg .sw.aw { height:12px; border:0; background:rgba(232,71,127,.18); outline:1px solid var(--away); }
        .bb-tot-lg .sw.est { height:12px; border:0; background:repeating-linear-gradient(45deg,rgba(232,71,127,.18) 0 3px,transparent 3px 6px); outline:1px dashed var(--away); }
        .bb-tot-lg .sw.brk { height:12px; border:0; background:repeating-linear-gradient(45deg,var(--brk) 0 2px,transparent 2px 6px); opacity:.7; }
        .bb-tot-lg .dot { width:10px; height:10px; border-radius:50%; border:2px solid var(--away); background:var(--away); }
        .bb-tot-chips { display:flex; flex-wrap:wrap; gap:4px; padding:2px 16px 2px; }
        .bb-tot-chip { padding:2px 10px; border-radius:999px; border:1.5px solid var(--away); background:var(--coral-s); font-size:calc(13px * var(--bb-ts, 1)); font-weight:700; }
        .bb-tot-chip.est { border-style:dashed; color:var(--est); border-color:var(--est); background:transparent; }
        .bb-tot-note { padding:0 16px 6px; font-size:calc(12px * var(--bb-ts, 1)); line-height:1.5; color:var(--mu); }
        .bb-tot-msg { padding:40px 16px; text-align:center; color:var(--mu); font-size:calc(15px * var(--bb-ts, 1)); line-height:1.8; }
        .bb-tot-msg button { margin-top:10px; height:30px; padding:0 14px; border-radius:8px; border:1.5px solid var(--bd2); background:var(--sur2); font-size:calc(14px * var(--bb-ts, 1)); font-weight:800; }
        .bb-tot-ppl { flex:0 0 auto; max-height:min(30%, 250px); min-height:96px; overflow-y:auto; overscroll-behavior:contain; border-top:2px solid var(--bd2); background:var(--sur2); padding:6px 12px 10px; scrollbar-width:thin;
            display:grid; grid-template-columns:repeat(auto-fill, minmax(150px, 1fr)); grid-auto-rows:min-content; gap:5px; align-content:start; }
        .bb-tot-gh { grid-column:1 / -1; margin-top:3px; padding:1px 10px; border-radius:999px; background:var(--gs); color:var(--gt); font-size:calc(12.5px * var(--bb-ts, 1)); font-weight:800; justify-self:start; }
        .bb-tot-gh:first-child { margin-top:0; }
        .bb-tot-pi { position:relative; height:auto; min-height:56px; margin:0; line-height:1.2; font-size:calc(14px * var(--bb-ts, 1)); display:grid; grid-template-columns:minmax(0,1fr) auto; align-items:center; column-gap:8px; text-align:left; padding:7px 9px 11px 7px; border:1.5px solid var(--bd); border-radius:10px; background:var(--sur); overflow:hidden; }
        .bb-tot-pi:hover { border-color:var(--gc); }
        .bb-tot-pi .pt, .bb-tot-pi .pn, .bb-tot-pi .ps { height:auto; }
        .bb-tot-pi .pn { line-height:1.3; } .bb-tot-pi .ps { line-height:1.3; margin-top:1px; }
        .bb-tot-pi .pv { align-self:start; line-height:1.3; white-space:nowrap; }
        .bb-tot-pi .pt { display:flex; flex-direction:column; min-width:0; line-height:1.2; }
        .bb-tot-pi .pn { font-size:calc(15px * var(--bb-ts, 1)); font-weight:800; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
        .bb-tot-pi .ps { font-size:calc(11.5px * var(--bb-ts, 1)); color:var(--mu); font-weight:600; white-space:nowrap; }
        .bb-tot-pi .pv { font-size:calc(15px * var(--bb-ts, 1)); font-weight:900; color:var(--gt); }
        .bb-tot-pi .pv small { margin-left:1px; font-size:calc(11px * var(--bb-ts, 1)); color:var(--mu); font-weight:700; }
        .bb-tot-pi i { position:absolute; left:0; bottom:0; height:4px; background:var(--gc); opacity:.75; border-radius:0 3px 3px 0; }
        .bb-tot-pi.on { background:var(--gs); border-color:var(--gc); box-shadow:0 0 0 2px var(--gc) inset; }
        .bb-tot-pi.off { opacity:.5; }
        `;
        document.head.appendChild(totSt);

        const totPop = ivEl('div'); totPop.id = 'bb-iv-tot';
        totPop.innerHTML =
            '<div class="bb-tot-h"><b>📈 합산 통계</b><span class="sub">개입 건수 · 이석을 10분 단위로 (이름이 확인된 해결 건만 셉니다)</span>' +
            '<span class="st busy" id="bb-tot-st">준비 중…</span><span class="rfw"><span class="rf" data-act="reload" title="저장해 둔 합산 통계 데이터를 비우고 다시 받습니다 (요약 파일 + 부족한 날짜). Shift+클릭: 요약 파일 없이 날짜별로 전부 서버에서">↻ 새로 받기</span><span class="rf js" id="bb-tot-js" data-act="jsonsum" title="지금까지의 개입·이석 기록 전체를 요약해 summary 파일로 저장합니다 (Shift+클릭: 이석 기록도 전부 서버에서 다시 확인) (이후 합산 통계가 summary + 아직 요약되지 않은 날짜 + 오늘만 받아 빨리 열립니다)">🗜 JSON 요약</span></span><span class="x" data-act="close" title="닫기">✕</span></div>' +
            '<div class="bb-tot-ctl">' +
              '<div class="bb-tot-seg" id="bb-tot-seg"><button data-act="mode" data-v="day">날짜별</button><button data-act="mode" data-v="all">전체 통계</button></div>' +
              '<label class="bb-tot-chk"><input type="checkbox" data-opt="away" checked>이석 표시</label>' +
              '<label class="bb-tot-chk"><input type="checkbox" data-opt="avg" checked>평균 점선</label>' +
              '<label class="bb-tot-chk" title="이석은 기록됐는데 착석 시각이 비어 있는 건을, 그 사람의 평균 이석시간(정상 기록 10건 초과일 때만)으로 추정해 그립니다"><input type="checkbox" data-opt="est" checked>착석 미기입 평균 보정</label>' +
            '</div>' +
            '<div class="bb-tot-body" id="bb-tot-body"><div class="bb-tot-msg">잠시만요, 데이터를 모으는 중이에요 ☕</div></div>' +
            '<div class="bb-tot-ppl" id="bb-tot-ppl"></div>';
        document.body.appendChild(totPop);

        const TS = { open: false, mode: 'all', date: null, name: null, away: true, avg: true, est: true };
        const TD = { dates: [], sum: {}, sumAt: {}, arc: {}, arcAt: {}, bins: {}, binAt: {}, pend: {}, net: 0, hit: 0, err: null, busy: 0, bg: '' };
        let _totSeq = 0, _totInit = 0, _totInfo = null, _totAvgc = null, _totDB = null, _totT = null;

        /* ── 유틸 ── */
        const tSum = a => a.reduce((x, y) => x + y, 0);
        const tHhmm = m => { m = Math.floor(m); return attPad(Math.floor(m / 60) % 24) + ':' + attPad(m % 60); };
        const tKstMin = ms => { const d = new Date(ms + 9 * 3600e3); return d.getUTCHours() * 60 + d.getUTCMinutes() + d.getUTCSeconds() / 60 + d.getUTCMilliseconds() / 60000; };
        const tDow = ymd => '일월화수목금토'[new Date(ymd + 'T12:00:00Z').getUTCDay()];
        const tMd = ymd => (+ymd.slice(5, 7)) + '/' + (+ymd.slice(8, 10));
        const tFmt = v => { const r = Math.round(v * 10) / 10; return Number.isInteger(r) ? String(r) : r.toFixed(1); };
        const tFmtN = v => v == null ? '–' : tFmt(v);
        const tParseTod = s => { const m = /(\d{1,2}):(\d{2})(?::(\d{2}))?/.exec(s || ''); return m ? (+m[1]) * 60 + (+m[2]) + (+(m[3] || 0)) / 60 : null; };
        const tExcl = n => ATT_EXCLUDE.some(x => (n || '').includes(x));
        const tMgr = n => TOT_MGRS.some(x => (n || '').includes(x));
        const tAge = d => Math.round((Date.parse(ivOpDate() + 'T12:00:00Z') - Date.parse(d + 'T12:00:00Z')) / 86400e3);   // 0 = 오늘 근무일
        const tRev = d => (_trRevs && _trRevs[d]) || '';
        const tPct = v => Math.round(v * 100);
        const tMedian = a => { const s = a.slice().sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
        function tSetStatus(t, err, busy) { const s = $iv('bb-tot-st'); if (!s) return; s.textContent = t; s.classList.toggle('err', !!err); s.classList.toggle('busy', !!busy); }
        async function tPool(items, n, fn) {
            let i = 0;
            await Promise.all(Array.from({ length: Math.min(n, items.length) }, async () => { while (i < items.length) { const it = items[i++]; try { await fn(it); } catch (e) { TD.err = e && e.message; } } }));
        }
        /* 근무시간 문자열 → [시작분, 종료분(시작보다 크게)] */
        function tParseShift(str) {
            const m = /(\d{1,2})(?::(\d{2}))?\s*[~–-]\s*(\d{1,2})(?::(\d{2}))?/.exec(str || '');
            if (!m) return null;
            const s = (+m[1]) * 60 + (+(m[2] || 0)); let e = (+m[3]) * 60 + (+(m[4] || 0));
            if (e <= s) e += 1440;
            return [s, e];
        }
        const tToAbs = (m, s) => s + ((((m - s) % 1440) + 1440) % 1440);   // 시계 분 → 근무 시작 기준 연속 분
        const tGroupOf = sh => { const s = sh[0] % 1440; return (s >= 420 && s <= 900) ? 'd' : (s >= 1080 && s <= 1410) ? 'n' : 'x'; };   // 주간 07~15시 출근 / 야간 18~23:30 출근 / 그 외
        const T_GNAME = { d: '주간', n: '야간', x: '기타' }, T_GDESC = { d: '07~15시 출근', n: '18~23:30 출근', x: '그 외 출근 시각' }, T_GICON = { d: '☀️', n: '🌙', x: '🕐' };
        const T_BREAKS = [[420, 960, 660, 720], [480, 1020, 720, 780], [540, 1080, 780, 840], [600, 1140, 840, 900], [660, 1200, 900, 960], [840, 1380, 1020, 1080], [900, 1440, 1080, 1140], [1080, 1620, 1320, 1380], [1140, 1680, 1380, 1440], [1200, 1740, 1380, 1440], [1320, 1860, 1500, 1560], [1410, 1950, 1560, 1620]];
        function tBreakWin(sh, name) {
            if (!sh) return null;
            if (name === '최정기' && sh[0] === 1200 && sh[1] === 1740) return [1320, 1380];
            const r = T_BREAKS.find(x => x[0] === sh[0] && x[1] === sh[1]);
            return r ? [r[2], r[3]] : null;
        }
        const tSk = m => m < 420 ? m + 1440 : m;   // 07:00 시작 근무일 기준 연속 분

        /* ── 저장소 (지난 날짜는 한 번만 받아 압축 보관) ── */
        const tLoadKey = k => { try { const o = JSON.parse(localStorage.getItem(k) || 'null'); return (o && typeof o === 'object' && !Array.isArray(o)) ? o : {}; } catch (e) { return {}; } };
        function tDB() { return _totDB || (_totDB = { S: tLoadKey(TOT_KS), A: tLoadKey(TOT_KA), R: tLoadKey(TOT_KR), dirty: {} }); }
        function tDirty(k) { tDB().dirty[k] = 1; if (!_totT) _totT = setTimeout(tFlush, 1500); }
        function tFlush() {
            _totT = null; const db = _totDB; if (!db) return;
            const keys = { S: TOT_KS, A: TOT_KA, R: TOT_KR };
            Object.keys(db.dirty).forEach(k => {
                try { localStorage.setItem(keys[k], JSON.stringify(db[k])); }
                catch (e) { if (k !== 'S') { db[k] = {}; try { localStorage.removeItem(keys[k]); } catch (e2) { /* 무시 */ } } }   // 용량 부족: 큰 보조 저장분부터 비움 (다음에 다시 받음)
            });
            db.dirty = {};
        }
        function tPurge() { _totDB = { S: {}, A: {}, R: {}, dirty: {} }; try { _sumDone = {}; } catch (e) { /* 아직 초기화 전 */ } [TOT_KS, TOT_KA, TOT_KR].forEach(k => { try { localStorage.removeItem(k); } catch (e) { /* 무시 */ } }); }

        /* ── 요약(summary) 파일: 지난 날짜의 개입 요약(S)·10분 구간(R)·이석(A)을 월별 파일로 한 번에 받아 저장본을 채운다 ──
              개입: intervenes/logs/_summary/YYYY-MM.json (api/intervene?view=summary_file) · 이석: no_limit/attendance/_summary/YYYY-MM.json (api/attendance-data?action=summary)
              · 어제·오늘은 담지 않고 늘 새로 받음 · 개입은 날짜별 지문(rv)이 지금 서버와 같을 때만 사용(명단·근무표가 바뀌면 그 날짜는 새로 받음)
              · 집계 제외 명단·구간 크기(cfg)가 다르면 그 파일은 통째로 무시 · 파일이 없거나 형식이 다르면 지금까지처럼 날짜별로 받음 */
        const SUM_V = 1, SUM_CFG = JSON.stringify([ATT_EXCLUDE, TOT_MGRS, TOT_BIN]), ATT_SUM = ATT_API + '/attendance-data';
        let _sumDone = {}, _sumPend = null, _sumSkip = false;
        const _ivSumC = {};
        function ivSumDoc(ym, fresh) {   // 개입 월 요약 (이 화면을 여는 동안 10분 재사용)
            const c = _ivSumC[ym]; if (c && !fresh && Date.now() - c.at < 10 * 60000) return c.p;
            const p = attFetchJson(IV_API + '?view=summary_file&ym=' + ym).then(x => (x && !x._404 && x.v === SUM_V && x.days && typeof x.days === 'object') ? x : null).catch(() => null);
            _ivSumC[ym] = { at: Date.now(), p }; return p;
        }
        // 개입 누적통계·시간추이의 저장분(store)에 없는 지난 날짜를 요약에서 채운다 (서버의 날짜별 지문 revs 가 요약과 같은 날짜만 — 다르면 서버에서 새로 받음)
        async function ivPrefillStore(store, dates, revs, field, withGot) {
            if (!revs || _sumSkip) return 0;
            const today = ivOpDate(), miss = dates.filter(d => d < today && revs[d] && (!store.days[d] || (store.revs || {})[d] !== revs[d]));   // 저장분에 없거나 지문이 낡은 날짜 — 요약에 지금 지문과 같은 항목이 있으면 그걸로 채움(교체)
            if (!miss.length) return 0;
            const months = [...new Set(miss.map(d => d.slice(0, 7)))], docs = {};
            await tPool(months, 3, async ym => { docs[ym] = await ivSumDoc(ym); });
            let n = 0;
            miss.forEach(d => {
                const doc = docs[d.slice(0, 7)], e = doc && doc.days[d];
                if (!e || e.rv !== revs[d] || !e[field] || typeof e[field] !== 'object') return;
                store.days[d] = e[field]; (store.revs || (store.revs = {}))[d] = e.rv; if (withGot) (store.got || (store.got = {}))[d] = today; n++;
            });
            return n;
        }
        const tArcOk = a => !!a && (a.sm || Date.now() - a.at < 30 * 86400e3);
        function tSumNeeded() {   // 저장본에 없거나 낡은 지난 날짜가 있을 때만 요약 파일을 받는다 (다 있으면 요청 0)
            const db = tDB();
            return (TD.dates || []).some(d => tAge(d) >= 2 && (!(db.S[d] && tSumFresh(d)) || !tArcOk(db.A[d])));
        }
        async function tSumFetchMonth(ym) {   // 이 달 요약 두 개를 받아 저장본에 채움 → 채운 날짜 수
            const [a, b] = await Promise.all([ivSumDoc(ym), attSumDoc(ym)]);
            const ok = x => !!x && x.cfg === SUM_CFG;
            const db = tDB(), days = new Set();
            if (ok(a)) {
                const got = String(a.built || '').slice(0, 10) || ivOpDate();
                Object.keys(a.days).forEach(d => {
                    const e = a.days[d];
                    if (!e || !/^\d{4}-\d{2}-\d{2}$/.test(d) || d.slice(0, 7) !== ym || tAge(d) < 2) return;
                    const rv = tRev(d);
                    if (rv && e.rv !== rv) return;   // 명단·근무표·로그가 바뀐 날짜 → 서버에서 새로 받음
                    if (!e.none && !Array.isArray(e.p)) return;
                    if (!(db.S[d] && tSumFresh(d))) { db.S[d] = e.none ? { none: 1, got, rv: e.rv || '' } : { got, rv: e.rv || '', p: e.p }; days.add(d); }
                    if (e.R) Object.keys(e.R).forEach(nm => { const k = d + '|' + nm, x = e.R[nm]; if (!db.R[k] && Array.isArray(x) && Array.isArray(x[2])) { db.R[k] = { a: x[0], b: x[1], at: Date.now(), rv: e.rv || '', c: x[2] }; days.add(d); } });
                });
                tDirty('S'); tDirty('R');
            }
            if (ok(b)) {
                Object.keys(b.days).forEach(d => {
                    const e = b.days[d];
                    if (!e || !/^\d{4}-\d{2}-\d{2}$/.test(d) || d.slice(0, 7) !== ym || tAge(d) < 2) return;
                    if (tArcOk(db.A[d])) return;
                    db.A[d] = (e.none || (!e.s && Array.isArray(e.st))) ? { at: Date.now(), sm: 1, none: 1 } : (e.s && typeof e.s === 'object' ? { at: Date.now(), sm: 1, s: e.s } : null);
                    if (db.A[d]) days.add(d); else delete db.A[d];
                });
                tDirty('A');
            }
            return days.size;
        }
        async function tSumEnsure(force) {   // 요약 파일을 (이 화면을 여는 동안) 달마다 한 번만 받음
            if (_sumSkip) return 0;
            while (_sumPend) { try { await _sumPend; } catch (e) { /* 무시 */ } }   // 이미 받는 중이면 끝난 뒤 다시 계산 (그 사이 저장본을 비웠다면 처음부터 다시 채움)
            if (force) _sumDone = {};
            const months = [...new Set((TD.dates || []).filter(d => tAge(d) >= 2).map(d => d.slice(0, 7)))].filter(ym => !_sumDone[ym]);
            if (!months.length) return 0;
            return _sumPend = (async () => {
                let n = 0;
                try { await tPool(months, 3, async ym => { n += await tSumFetchMonth(ym); _sumDone[ym] = true; }); }
                finally { _sumPend = null; }
                TD.sm = (TD.sm || 0) + n; _totAvgc = null;
                return n;
            })();
        }

        /* ── 개입 요약 (날짜별) ── */
        const tKeep = list => (list || []).filter(p => p && p.name && !tExcl(p.name) && !tMgr(p.name)).map(p => ({
            name: p.name, shift: p.shift || '', solved: +p.solved || 0, hours: Array.isArray(p.hours) ? p.hours.map(v => +v || 0) : null,
            ov: Array.isArray(p.ov) ? p.ov : null, curIdx: typeof p.curIdx === 'number' ? p.curIdx : -1, futFrom: typeof p.futFrom === 'number' ? p.futFrom : -1
        }));
        const tToSum = list => ({ people: list.map(p => Object.assign({ sh: tParseShift(p.shift) }, p)).filter(p => p.sh) });
        const tPack = list => list.map(p => [p.name, p.shift, p.solved, p.hours, p.ov ? p.ov.map(x => x ? String(x)[0] : '.').join('') : '', p.curIdx, p.futFrom]);
        const tUnpack = arr => arr.map(a => ({ name: a[0], shift: a[1], solved: a[2], hours: a[3], ov: a[4] ? [...a[4]].map(c => c === '.' ? '' : c) : null, curIdx: a[5], futFrom: a[6] }));
        function tSumFresh(d) {
            const r = tDB().S[d]; if (!r) return false;
            if (r.none) return tAge(d) >= 2;
            const rv = tRev(d);
            if (rv) return r.rv === rv;
            return (r.got || '') >= spShift(d, 2);
        }
        async function tGetSum(d, force) {
            const today = ivOpDate(), live = d === today, db = tDB();
            const m = TD.sum[d];
            if (!force && m !== undefined && (!live || Date.now() - (TD.sumAt[d] || 0) < 60000)) return m;
            if (TD.pend['s' + d]) return TD.pend['s' + d];
            return TD.pend['s' + d] = (async () => {
                try {
                    let list = null;
                    if (live && !_ivDate && _ivData && _ivData.ok === true && Array.isArray(_ivData.people) && Date.now() - (_ivData._at || 0) < 60000) list = _ivData.people;   // 개입 현황이 30초마다 받아 둔 실시간 요약
                    else if (!live && !force) {
                        const r = db.S[d];
                        if (r && tSumFresh(d)) { TD.hit++; TD.sum[d] = r.none ? null : tToSum(tUnpack(r.p)); TD.sumAt[d] = Date.now(); return TD.sum[d]; }
                        const c = _trCache.get(d);   // 시간추이에서 이미 받은 그날 요약
                        if (c && c.d && Array.isArray(c.d.people)) list = c.d.people;
                    }
                    if (!list) {
                        TD.net++;
                        const j = await attFetchJson(IV_API + '?view=summary&date=' + d);
                        if (!j || j._404 || j.ok !== true || !Array.isArray(j.people)) {
                            TD.sum[d] = null; TD.sumAt[d] = Date.now();
                            if (j && j._404 && !live && tAge(d) >= 2) { db.S[d] = { none: 1, got: today, rv: tRev(d) }; tDirty('S'); }
                            return null;
                        }
                        list = j.people;
                    }
                    const keep = tKeep(list);
                    TD.sum[d] = tToSum(keep); TD.sumAt[d] = Date.now();
                    if (!live) { db.S[d] = { got: today, rv: tRev(d), p: tPack(keep) }; tDirty('S'); }
                    return TD.sum[d];
                } catch (e) { TD.err = e && e.message; if (TD.sum[d] === undefined) TD.sum[d] = null; return TD.sum[d]; }
                finally { Promise.resolve().then(() => { delete TD.pend['s' + d]; }); }   /* 바로 끝나는 경우(저장본 사용)에도 아래 대입이 끝난 뒤 지워서 '진행 중' 표시가 남지 않게 */
            })();
        }
        window.__bbTotFeed = (d, j) => {   // 시간추이·누적통계가 지난 날짜 요약을 받았을 때 같이 보관 (같은 응답을 두 번 받지 않도록)
            try {
                if (!d || !j || j.ok !== true || !Array.isArray(j.people) || d >= ivOpDate()) return;
                const db = tDB(), keep = tKeep(j.people);
                db.S[d] = { got: ivOpDate(), rv: tRev(d), p: tPack(keep) }; tDirty('S');
            } catch (e) { /* 무시 */ }
        };

        /* ── 이석 기록 (날짜별) ── */
        // 저장 형식: { 키(이름): [ [이석 분, 착석 분|null, 소요초|null], … ] }
        function tArcFromStats(stats) {
            const o = {};
            (stats || []).forEach(s => {
                const logs = [];
                (s.log || []).forEach(l => {
                    if (!l || !l.away) return;
                    const a = tParseTod(l.away); if (a == null) return;
                    const b = l.back ? tParseTod(l.back) : null;
                    logs.push([Math.round(a * 100) / 100, b == null ? null : Math.round(b * 100) / 100, typeof l.durationSec === 'number' ? l.durationSec : null]);
                });
                const k = s.dn || s.name; if (!k) return;
                o[k] = logs; if (s.name && s.name !== k && !o[s.name]) o[s.name] = logs;
            });
            return o;
        }
        function tArcFromMonthDoc(day) {   // attGetDayLogs 의 days[날짜] = { 이름: [횟수, 총초, [[이석, 착석, 소요초, 플래그], …]] }
            const o = {};
            Object.keys(day).forEach(n => {
                const logs = [];
                ((day[n] && day[n][2]) || []).forEach(l => {
                    if (!l || !l[0]) return;
                    const a = tParseTod(l[0]); if (a == null) return;
                    const b = l[1] ? tParseTod(l[1]) : null;
                    logs.push([Math.round(a * 100) / 100, b == null ? null : Math.round(b * 100) / 100, typeof l[2] === 'number' ? l[2] : null]);
                });
                o[n] = logs;
            });
            return o;
        }
        async function tGetArc(d, force) {
            const today = ivOpDate(), live = d === today, db = tDB(), age = tAge(d);
            if (!force && TD.arc[d] !== undefined && (!live || Date.now() - (TD.arcAt[d] || 0) < 60000)) return TD.arc[d];
            if (TD.pend['a' + d]) return TD.pend['a' + d];
            return TD.pend['a' + d] = (async () => {
                try {
                    const set = (v, persist) => { TD.arc[d] = v; TD.arcAt[d] = Date.now(); _totAvgc = null; if (persist && !live) { db.A[d] = v ? { at: Date.now(), s: v } : { at: Date.now(), none: 1 }; tDirty('A'); } return v; };
                    if (live && _attLive && _attLive.date === d && Array.isArray(_attLive.stats) && Date.now() - (_attLive._at || 0) < 60000) return set(tArcFromStats(_attLive.stats), false);   // 이석 현황이 받아 둔 실시간 값
                    if (!live && !force) {
                        const r = db.A[d];
                        if (r && (age >= 2 ? tArcOk(r) : Date.now() - r.at < 3600e3)) { TD.hit++; return set(r.none ? null : r.s, false); }
                        const mem = _attDayCache[d];   // 이석 화면에서 이미 본 날
                        if (mem && mem.v && Array.isArray(mem.v.stats) && mem.v.stats.length && Date.now() - mem.at < 3600e3) return set(tArcFromStats(mem.v.stats), true);
                        const mo = _attMonthCache['l' + d.slice(0, 7)];   // 이석 로그(월) 에서 이미 받은 날
                        if (mo && mo.v && mo.v.days && mo.v.days[d] && Date.now() - mo.at < 3600e3) return set(tArcFromMonthDoc(mo.v.days[d]), true);
                    }
                    let st = null, ok = true, isLive = false;
                    try { TD.net++; const j = await attFetchJson(ATT_API + '/attendance-data?action=archive&date=' + d); if (j && !j._404 && Array.isArray(j.stats) && j.stats.length) st = j.stats; }
                    catch (e) { ok = false; }
                    if (!st && live) {   // 오늘 근무일은 보관본이 아직 없을 수 있어 실시간 값을 씀
                        try { TD.net++; const j = await attFetchJson(ATT_API + '/attendance'); if (j && Array.isArray(j.stats)) { st = j.stats; isLive = true; } } catch (e) { ok = false; }
                    }
                    if (st) return set(tArcFromStats(st), !isLive);
                    if (ok) return set(null, age >= 2);
                    TD.arc[d] = null; TD.arcAt[d] = Date.now(); return null;   // 네트워크 실패: 저장하지 않고 이번 화면에서만 비움
                } catch (e) { TD.err = e && e.message; return TD.arc[d] || null; }
                finally { Promise.resolve().then(() => { delete TD.pend['a' + d]; }); }   /* 바로 끝나는 경우(저장본 사용)에도 아래 대입이 끝난 뒤 지워서 '진행 중' 표시가 남지 않게 */
            })();
        }
        const tArcOf = (d, name) => { const a = TD.arc[d]; return a && a[name] ? a[name] : null; };
        function tAvgDur(name) {   // 사람별 평균 이석시간(분) — 정상 기록(이석+착석+소요초) 10건을 넘을 때만. 받아 둔 기록 전체 기준
            if (!_totAvgc) {
                _totAvgc = {};
                Object.keys(TD.arc).forEach(dt => { const a = TD.arc[dt]; if (!a) return; Object.keys(a).forEach(k => { a[k].forEach(l => { if (l[1] != null && typeof l[2] === 'number') { const x = _totAvgc[k] || (_totAvgc[k] = { s: 0, n: 0 }); x.s += l[2]; x.n++; } }); }); });
            }
            const a = _totAvgc[name]; return (a && a.n > 10) ? a.s / a.n / 60 : null;
        }

        /* ── 10분 구간 건수 (고른 사람 × 날짜) ── */
        const tPersonOn = (d, name) => { const s = TD.sum[d]; return s ? s.people.find(p => p.name === name) : null; };
        function tBinRows(rows, sh) {   // 이름이 확인된 해결 건만, 10분 경계에 걸친 건은 시작 시각 구간에 1건
            const nb = Math.ceil((sh[1] - sh[0]) / TOT_BIN), c = new Array(nb).fill(0);
            (rows || []).forEach(r => {
                if (!r || r.st !== 'resolved' || r.inf || !r.t) return;
                const t = tToAbs(tKstMin(r.t), sh[0]);
                c[Math.max(0, Math.min(nb - 1, Math.floor((t - sh[0]) / TOT_BIN)))]++;
            });
            return c;
        }
        async function tGetBins(d, name) {
            const p = tPersonOn(d, name); if (!p) return null;
            const k = d + '|' + name, sh = p.sh, age = tAge(d), live = age <= 0, db = tDB();
            if (TD.bins[k] !== undefined && (!live || Date.now() - (TD.binAt[k] || 0) < 120000)) return TD.bins[k];
            if (TD.pend['r' + k]) return TD.pend['r' + k];
            return TD.pend['r' + k] = (async () => {
                try {
                    if (!live && age >= 2 && !db.R[k]) { try { await tSumEnsure(false); } catch (e) { /* 요약 실패는 무시 — 아래에서 날짜별로 받음 */ } }
                    const r = db.R[k];
                    if (!live && r && r.a === sh[0] && r.b === sh[1]) {
                        const rv = tRev(d), ok = age >= 2 ? !(rv && r.rv && r.rv !== rv) : (Date.now() - r.at < 3600e3);
                        if (ok) { TD.hit++; TD.bins[k] = r.c; TD.binAt[k] = Date.now(); return r.c; }
                    }
                    TD.net++;
                    const j = await attFetchJson(IV_API + '?view=person&name=' + encodeURIComponent(name) + '&date=' + d);
                    if (j && j.ok === true && Array.isArray(j.rows)) {
                        const c = tBinRows(j.rows, sh);
                        TD.bins[k] = c; TD.binAt[k] = Date.now();
                        if (!live) { db.R[k] = { a: sh[0], b: sh[1], at: Date.now(), rv: tRev(d), c }; tDirty('R'); }
                        return c;
                    }
                    return null;
                } catch (e) { TD.err = e && e.message; return null; }   // 실패는 저장하지 않음 (다시 열면 재시도)
                finally { Promise.resolve().then(() => { delete TD.pend['r' + k]; }); }   /* 바로 끝나는 경우(저장본 사용)에도 아래 대입이 끝난 뒤 지워서 '진행 중' 표시가 남지 않게 */
            })();
        }

        /* ── 계산 ── */
        function tAwayView(name, date, sh) {
            const log = tArcOf(date, name); if (!log) return null;
            const avg = tAvgDur(name), now = Date.now(), today = ivOpDate(), out = [];
            log.forEach((l, idx) => {
                const a = tToAbs(l[0], sh[0]);
                if (l[1] != null) { let b = tToAbs(l[1], sh[0]); if (b < a) b += 1440; out.push({ a, b, miss: false, est: false }); return; }
                let conf = date !== today || idx < log.length - 1;   // 미기입은 확정(지난 날 / 뒤에 기록 / 퇴근)일 때만 평균 보정
                if (!conf) conf = tToAbs(tKstMin(now), sh[0]) >= sh[1];
                if (TS.est && avg != null && conf) out.push({ a, b: Math.min(sh[1], a + avg), miss: true, est: true });
                else out.push({ a, b: null, miss: true, est: false });
            });
            return out;
        }
        const tOccBin = (v, m) => tSum(v.map(x => x.b == null ? 0 : Math.max(0, Math.min(x.b, m + TOT_BIN) - Math.max(x.a, m))));
        function tGroupAvgSolved(date, g) {
            const s = TD.sum[date]; if (!s) return null;
            const v = s.people.filter(p => tGroupOf(p.sh) === g && p.solved > 0).map(p => p.solved);
            return v.length ? tSum(v) / v.length : null;
        }
        function tLocalBrk(sh, name, delta) {   // 휴게시간 [시작,끝] — 근무 시작 기준 연속 분 + delta
            const bw = tBreakWin(sh, name); if (!bw) return null;
            const a = tToAbs(bw[0], sh[0]), len = ((bw[1] - bw[0]) + 1440) % 1440 || 60;
            const b0 = Math.max(sh[0], a), b1 = Math.min(sh[1], a + len);
            return b1 > b0 ? [b0 + delta, b1 + delta] : null;
        }
        /* 같은 구분 인원의 '그 시간대' 개입 건수 중앙값 → 10분당 건수 (본인 제외, 휴게·다중·과학관 시간과 아직 오지 않은 시간 제외, 표본 3명 미만이면 비움) */
        function tBaseBins(name, date, sh) {
            const s = TD.sum[date], nb = Math.ceil((sh[1] - sh[0]) / TOT_BIN), g = tGroupOf(sh), today = date === ivOpDate();
            if (!s) return new Array(nb).fill(null);
            const peers = s.people.filter(p => p.name !== name && tGroupOf(p.sh) === g && Array.isArray(p.hours)), byHour = {};
            for (let hr = Math.floor(sh[0] / 60); hr <= Math.floor((sh[1] - 1) / 60); hr++) {
                const key = hr % 24, vals = [];
                peers.forEach(p => {
                    const i = (key - (Math.floor(p.sh[0] / 60) % 24) + 24) % 24;
                    if (i >= p.hours.length) return;
                    if (p.ov && p.ov[i]) return;
                    if (p.futFrom >= 0 && i >= p.futFrom) return;
                    if (today && p.curIdx >= 0 && i >= p.curIdx) return;
                    vals.push(+p.hours[i] || 0);
                });
                byHour[hr] = vals.length >= 3 ? tMedian(vals) / 6 : null;
            }
            return Array.from({ length: nb }, (_, i) => byHour[Math.floor((sh[0] + i * TOT_BIN) / 60)]);
        }
        function tDayStruct(name, date, sh, off) {   // 하루치: 10분 구간별 건수 · 이석 분 · 이석 목록
            const c = TD.bins[date + '|' + name]; if (!c) return null;
            const v = tAwayView(name, date, sh) || [], delta = tSk(sh[0]) - sh[0];
            const occ = c.map((_, i) => tOccBin(v, sh[0] + i * TOT_BIN));
            return { date, sh, off, c, v, occ, base: tBaseBins(name, date, sh), tot: tSum(c), awayMin: tSum(v.map(x => x.b == null ? 0 : x.b - x.a)), brkL: tLocalBrk(sh, name, 0), brkG: tLocalBrk(sh, name, delta), hasArc: !!TD.arc[date] };
        }
        function tBuildCtx(person) {
            const name = person.name;
            if (TS.mode === 'day') {
                const sh = person.sh, ds = tDayStruct(name, TS.date, sh, 0); if (!ds) return null;
                const g = tGroupOf(sh), nb = ds.c.length, gd = tGroupAvgSolved(TS.date, g), brk = new Array(nb).fill(false);
                if (ds.brkL) for (let i = 0; i < nb; i++) { const m = sh[0] + i * TOT_BIN; if (m < ds.brkL[1] && m + TOT_BIN > ds.brkL[0]) brk[i] = true; }
                return { mode: 'day', name, G0: sh[0], nb, cnt: ds.c.slice(), occ: ds.occ.slice(), dr: null, cover: new Array(nb).fill(1), spans: [{ g0: sh[0], g1: sh[1], days: 1, brk: ds.brkL, sh }], days: [ds], views: ds.v, brk, group: g, groupLabel: T_GNAME[g], gday: gd, flat: gd == null ? null : gd / nb, base: ds.base.slice(), sh };
            }
            const used = [];
            TD.dates.forEach(d => { const p = tPersonOn(d, name); if (p && TD.bins[d + '|' + name]) used.push({ date: d, sh: p.sh }); });
            if (!used.length) return null;
            const G0 = Math.min(...used.map(u => tSk(u.sh[0]))), G1 = Math.max(...used.map(u => tSk(u.sh[0]) + (u.sh[1] - u.sh[0])));
            const nb = Math.ceil((G1 - G0) / TOT_BIN), cs = new Array(nb).fill(0), os = new Array(nb).fill(0), dc = new Array(nb).fill(0), cov = new Array(nb).fill(0), bsum = new Array(nb).fill(0), bcnt = new Array(nb).fill(0);
            const days = [], spanMap = {};
            used.forEach(u => {
                const ds = tDayStruct(name, u.date, u.sh, Math.round((tSk(u.sh[0]) - G0) / TOT_BIN)); if (!ds) return;
                days.push(ds);
                const key = u.sh.join(), sp = spanMap[key] || (spanMap[key] = { g0: tSk(u.sh[0]), g1: tSk(u.sh[0]) + (u.sh[1] - u.sh[0]), days: 0, brk: ds.brkG, sh: u.sh });
                sp.days++;
                ds.c.forEach((v, i) => { const gi = ds.off + i; if (gi < 0 || gi >= nb) return; cs[gi] += v; os[gi] += ds.occ[i]; if (ds.occ[i] > 0.01) dc[gi]++; cov[gi]++; if (ds.base[i] != null) { bsum[gi] += ds.base[i]; bcnt[gi]++; } });
            });
            const spans = Object.values(spanMap).sort((a, b) => a.g0 - b.g0), brk = new Array(nb).fill(false);
            spans.forEach(sp => { if (sp.brk) for (let i = 0; i < nb; i++) { const m = G0 + i * TOT_BIN; if (m < sp.brk[1] && m + TOT_BIN > sp.brk[0]) brk[i] = true; } });
            const gset = new Set(days.map(d => tGroupOf(d.sh))), gAvgs = [], gFlat = [];
            days.forEach(d => { const a = tGroupAvgSolved(d.date, tGroupOf(d.sh)); if (a != null) { gAvgs.push(a); gFlat.push(a / d.c.length); } });
            const g = tGroupOf(person.sh);
            return { mode: 'all', name, G0, nb, cnt: cs.map((v, i) => cov[i] ? v / cov[i] : null), occ: os.map((v, i) => cov[i] ? v / cov[i] : null), dr: dc.map((v, i) => cov[i] ? v / cov[i] : null), cover: cov, spans, days, brk, group: g, groupLabel: gset.size === 1 ? T_GNAME[g] : '같은 구분',
                gday: gAvgs.length ? tSum(gAvgs) / gAvgs.length : null, flat: gFlat.length ? tSum(gFlat) / gFlat.length : null, base: bsum.map((v, i) => bcnt[i] ? v / bcnt[i] : null), sh: person.sh };
        }

        /* ── 그래프 (칸 너비 BW 는 창 폭에 맞춰 자동) ── */
        function tPath(arr, xf, yf) { let d = '', pen = false; arr.forEach((v, i) => { if (v == null) { pen = false; return; } d += (pen ? 'L' : 'M') + xf(i).toFixed(1) + ' ' + yf(v).toFixed(1); pen = true; }); return d; }
        function tChartSvg(o, BW, CHv) {
            const all = o.mode === 'all', G0 = o.G0, nb = o.nb, lane = all && TS.away, PL = TOT_PL, PT = TOT_PT, CH = CHv || TOT_CH, AX = TOT_AX;
            const LH = 56, LG = 36, laneY = PT + CH + (lane ? LG : 0), bottom = lane ? laneY + LH : PT + CH;
            const W = PL + TOT_PR + nb * BW, H = bottom + AX, x = i => PL + BW * (i + .5), xm = m => PL + (m - G0) / TOT_BIN * BW;
            const hasBase = o.base && o.base.some(v => v != null);
            const cv = o.cnt.filter(v => v != null).concat(TS.avg ? (hasBase ? o.base.filter(v => v != null) : (o.flat != null ? [o.flat] : [])) : []);
            const ymax = Math.max(3, Math.ceil(Math.max.apply(null, cv) + 0.6)), stp = ymax > 8 ? 2 : 1, y = v => PT + CH - (v / ymax) * CH;
            let s = '<svg class="bb-tot-ch" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + trEsc(o.name) + ' 10분 단위 개입 건수와 이석">';
            s += '<defs><pattern id="tBrk" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" class="p-brkbg"/><line x1="0" y1="0" x2="0" y2="7" class="p-brkln" stroke-width="2"/></pattern>' +
                '<pattern id="tEst" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" class="p-estbg"/><line x1="0" y1="0" x2="0" y2="7" class="p-estln" stroke-width="3"/></pattern></defs>';
            s += '<rect class="s-bg" x="' + PL + '" y="' + PT + '" width="' + nb * BW + '" height="' + CH + '"/>';
            if (lane) s += '<rect class="s-bg" x="' + PL + '" y="' + laneY + '" width="' + nb * BW + '" height="' + LH + '"/>';
            for (let i = 0; i < nb;) {   // 근무 외 구간(근무시간이 바뀐 사람)
                if (o.cnt[i] != null) { i++; continue; }
                let j = i; while (j < nb && o.cnt[j] == null) j++;
                const xa = PL + i * BW, w = (j - i) * BW;
                s += '<rect class="s-off" x="' + xa + '" y="' + PT + '" width="' + w + '" height="' + CH + '"/>';
                if (lane) s += '<rect class="s-off" x="' + xa + '" y="' + laneY + '" width="' + w + '" height="' + LH + '"/>';
                if (w >= 70) s += '<text class="s-tx" x="' + (xa + w / 2) + '" y="' + (PT + CH / 2) + '" text-anchor="middle">근무시간 외</text>';
                i = j;
            }
            let brkLbl = '';
            o.spans.forEach(sp => {   // 휴게 빗금 (라벨은 선 위에 그리려고 뒤에서 따로)
                if (!sp.brk) return;
                const xa = xm(sp.brk[0]), w = xm(sp.brk[1]) - xa;
                s += '<rect class="s-brk" x="' + xa + '" y="' + PT + '" width="' + w + '" height="' + CH + '"/>';
                if (lane) s += '<rect class="s-brk" x="' + xa + '" y="' + laneY + '" width="' + w + '" height="' + LH + '"/>';
                const cx = xa + w / 2, cy = PT + CH / 2;
                brkLbl += '<rect x="' + (cx - 24) + '" y="' + (cy - 12) + '" width="48" height="24" rx="7" class="s-brktag"/><text class="s-brktx" x="' + cx + '" y="' + (cy + 5) + '" text-anchor="middle">휴게</text>';
            });
            if (TS.away && !all) o.views.forEach(v => {   // 날짜별: 이석 구간 띠
                if (v.b == null) { s += '<line class="s-awedge" stroke-dasharray="3 3" x1="' + xm(v.a) + '" x2="' + xm(v.a) + '" y1="' + PT + '" y2="' + (PT + CH) + '"/><text class="s-awtx" style="text-anchor:start" x="' + xm(v.a) + '" dx="4" y="' + (PT + 12) + '">미기입</text>'; return; }
                const xa = xm(v.a), xb = xm(v.b), w = xb - xa, mins = Math.round(v.b - v.a);
                s += '<rect class="' + (v.est ? 's-est' : 's-away') + '" x="' + xa + '" y="' + PT + '" width="' + w + '" height="' + CH + '"/><line class="s-awedge" x1="' + xa + '" x2="' + xa + '" y1="' + PT + '" y2="' + (PT + CH) + '"/>';
                if (!v.est) s += '<line class="s-awedge" x1="' + xb + '" x2="' + xb + '" y1="' + PT + '" y2="' + (PT + CH) + '"/>';
                const t = v.est ? (w >= 70 ? '추정 ' + mins + '분' : w >= 34 ? '추정' : '') : (w >= 44 ? '이석 ' + mins + '분' : w >= 26 ? mins + '분' : '');
                if (t) s += '<text class="s-awtx" x="' + (xa + w / 2) + '" y="' + (PT + 13) + '">' + t + '</text>';
            });
            for (let v = 0; v <= ymax; v += stp) s += '<line class="s-grid" x1="' + PL + '" x2="' + (PL + nb * BW) + '" y1="' + y(v) + '" y2="' + y(v) + '"/><text class="s-tx" x="' + (PL - 8) + '" y="' + (y(v) + 4) + '" text-anchor="end">' + v + '</text>';
            s += '<text class="s-tx" x="4" y="' + (PT - 14) + '">' + (all ? '건/10분 (평균)' : '건/10분') + '</text>';
            for (let i = 0; i <= nb; i++) {
                const m = G0 + i * TOT_BIN; if (m % 60 !== 0) continue;
                s += '<line class="s-hr" x1="' + (PL + i * BW) + '" x2="' + (PL + i * BW) + '" y1="' + PT + '" y2="' + bottom + '"/><text class="s-tx" x="' + (PL + i * BW) + '" y="' + (bottom + 18) + '" text-anchor="middle">' + attPad(Math.floor(m / 60) % 24) + ':00</text>';
            }
            if (all && o.spans.length > 1) o.spans.forEach(sp => {   // 근무시간이 바뀐 경우: 구간 머리글
                const xa = xm(sp.g0), xb = xm(sp.g1);
                s += '<line class="s-span" x1="' + xa + '" x2="' + xb + '" y1="' + (PT - 4) + '" y2="' + (PT - 4) + '"/><text class="s-tx" x="' + ((xa + xb) / 2) + '" y="' + (PT - 9) + '" text-anchor="middle" style="font-weight:800;fill:var(--tx)">' + tHhmm(sp.g0) + '–' + tHhmm(sp.g1) + ' 근무 · ' + sp.days + '일</text>';
            });
            if (TS.avg) {
                if (hasBase) s += '<path class="s-avg" d="' + tPath(o.base, x, y) + '"/>';
                else if (o.flat != null) s += '<line class="s-avg" x1="' + PL + '" x2="' + (PL + nb * BW) + '" y1="' + y(o.flat) + '" y2="' + y(o.flat) + '"/>';
            }
            s += '<path class="s-line" d="' + tPath(o.cnt, x, y) + '"/>';
            const awayAt = i => TS.away && o.occ[i] != null && o.occ[i] >= (all ? 3 : 5), roomy = BW >= 20;
            let lastLbl = -9;
            o.cnt.forEach((v, i) => {
                if (v == null) return;
                const aw = awayAt(i);
                s += '<circle class="s-dot' + (aw ? ' aw' : '') + '" cx="' + x(i) + '" cy="' + y(v) + '" r="' + (roomy ? 4.5 : 3.6) + '"/>';
                const peak = v > 0 && (o.cnt[i - 1] == null || v >= o.cnt[i - 1]) && (o.cnt[i + 1] == null || v >= o.cnt[i + 1]) && i - lastLbl >= 2;   // 칸이 좁으면 점 위 숫자는 봉우리에만
                if (roomy || peak) { lastLbl = i; s += '<text class="s-lbl' + (v === 0 ? ' z' : '') + (aw && v > 0 ? ' aw' : '') + '" x="' + x(i) + '" y="' + (y(v) - 9) + '">' + tFmt(v) + '</text>'; }
            });
            s += brkLbl;
            if (lane) {   // 전체 통계: 이석 흐름 면적 (개입 그래프 바로 아래, 같은 시간축)
                const ov = o.occ.filter(v => v != null), lmax = Math.max(2, Math.ceil(Math.max.apply(null, ov))), ly = v => laneY + LH - (v / lmax) * LH;
                s += '<text class="s-tx" x="' + PL + '" y="' + (laneY - 12) + '" style="fill:var(--away);font-weight:800">이석 흐름 — 10분 중 평균 이석한 시간(분)</text>';
                (lmax >= 4 && lmax % 2 === 0 ? [0, lmax / 2, lmax] : [0, lmax]).forEach(v => { s += '<line class="s-grid" x1="' + PL + '" x2="' + (PL + nb * BW) + '" y1="' + ly(v) + '" y2="' + ly(v) + '"/><text class="s-tx" x="' + (PL - 8) + '" y="' + (ly(v) + 4) + '" text-anchor="end" style="fill:var(--away)">' + v + '분</text>'; });
                for (let i = 0; i < nb;) {
                    if (o.occ[i] == null) { i++; continue; }
                    let j = i; while (j < nb && o.occ[j] != null) j++;
                    const pts = []; for (let k = i; k < j; k++) pts.push(x(k).toFixed(1) + ' ' + ly(o.occ[k]).toFixed(1));
                    s += '<path class="s-area" d="M' + x(i).toFixed(1) + ' ' + ly(0) + ' L' + pts.join(' L') + ' L' + x(j - 1).toFixed(1) + ' ' + ly(0) + ' Z"/><path class="s-aline" d="M' + pts.join(' L') + '"/>';
                    i = j;
                }
                const pick = []; // 이석이 가장 많은 구간 표시(최대 3곳, 서로 5칸 이상 떨어지게)
                o.occ.map((v, i) => [v, i]).filter(a => a[0] != null && a[0] >= 0.8).sort((a, b) => b[0] - a[0]).forEach(a => { if (pick.length < 3 && pick.every(p => Math.abs(p[1] - a[1]) >= 5)) pick.push(a); });
                pick.forEach(([v, i]) => { const yy = Math.max(laneY + 11, ly(v) - 8); s += '<circle cx="' + x(i) + '" cy="' + ly(v) + '" r="4" class="s-pk"/><text class="s-pktx" x="' + x(i) + '" y="' + yy + '" text-anchor="middle">' + tHhmm(G0 + i * TOT_BIN) + ' · ' + v.toFixed(1) + '분</text>'; });
            }
            for (let i = 0; i < nb; i++) s += '<rect class="hit" data-i="' + i + '" x="' + (PL + i * BW) + '" y="' + PT + '" width="' + BW + '" height="' + (bottom - PT + AX) + '"/>';
            return s + '</svg>';
        }

        /* ── 화면 ── */
        function tAllPeople() {   // 모든 날짜의 요약에 나온 전체 근무자 — 근무시간은 가장 최근 값 기준
            const map = {};
            TD.dates.forEach(d => { const s = TD.sum[d]; if (!s) return; s.people.forEach(p => { const m = map[p.name] || (map[p.name] = { name: p.name, sh: p.sh, days: 0, solved: 0 }); m.days++; m.solved += p.solved; }); });
            return Object.values(map);
        }
        function tDatesChips() {
            return '<div class="bb-tot-dates">' + TD.dates.map(d => {
                const p = tPersonOn(d, TS.name), sm = TD.sum[d];
                return '<button class="bb-tot-dc' + (d === TS.date ? ' on' : '') + (p ? '' : ' off') + '" data-act="day" data-v="' + d + '"><span class="dd">' + tMd(d) + '(' + tDow(d) + ')</span><span class="dn">' + (p ? p.solved : (sm === undefined ? '·' : '–')) + '</span></button>';
            }).join('') + '</div>';
        }
        function totRenderPeople() {
            const box = $iv('bb-tot-ppl'); if (!box) return;
            const keep = box.scrollTop, ppl = tAllPeople(), all = TS.mode === 'all';
            const val = p => { if (all) return p.days ? p.solved / p.days : 0; const q = tPersonOn(TS.date, p.name); return q ? q.solved : null; };
            let h = '';
            ['d', 'n', 'x'].forEach(g => {
                const list = ppl.filter(p => tGroupOf(p.sh) === g && !BBRESIGN.hidden(p.name)).sort((a, b) => tSk(a.sh[0]) - tSk(b.sh[0]) || a.sh[1] - b.sh[1] || a.name.localeCompare(b.name, 'ko'));
                if (!list.length) return;
                h += '<div class="bb-tot-gh g-' + g + '">' + T_GICON[g] + ' ' + T_GNAME[g] + ' · ' + T_GDESC[g] + ' <b>' + list.length + '명</b></div>';
                const mx = Math.max(1, ...list.map(p => val(p) || 0));
                list.forEach(p => {
                    const v = val(p), off = v == null;
                    h += '<button class="bb-tot-pi g-' + g + (p.name === TS.name ? ' on' : '') + (off ? ' off' : '') + '" data-act="pid" data-v="' + trEsc(p.name) + '"><span class="pt"><span class="pn">' + BBRESIGN.html(p.name) + '</span><span class="ps">' + tHhmm(p.sh[0]) + '–' + tHhmm(p.sh[1]) + '</span></span><span class="pv">' + (off ? '–' : tFmt(v) + '<small>' + (all ? '/일' : '건') + '</small>') + '</span>' + (off ? '' : '<i style="width:' + Math.round(v / mx * 100) + '%"></i>') + '</button>';
                });
            });
            box.innerHTML = h || '<div class="bb-tot-msg" style="grid-column:1/-1;padding:14px">근무자 정보를 불러오는 중…</div>'; box.scrollTop = keep;
        }
        function totSyncCtl() {
            totPop.querySelectorAll('#bb-tot-seg button').forEach(b => b.classList.toggle('on', TS.mode === b.dataset.v));
            totPop.querySelectorAll('input[data-opt]').forEach(i => { i.checked = !!TS[i.dataset.opt]; });
        }
        async function totEnsure() {
            const ap = tAllPeople().find(p => p.name === TS.name);
            const person = TS.mode === 'all' ? (ap ? { name: TS.name, sh: ap.sh } : null) : tPersonOn(TS.date, TS.name);
            if (!person) return null;
            const jobs = [];
            if (TS.mode === 'day') jobs.push(tGetBins(TS.date, TS.name), tGetArc(TS.date));
            else TD.dates.forEach(d => { if (tPersonOn(d, TS.name)) jobs.push(tGetBins(d, TS.name)); jobs.push(tGetArc(d)); });
            tSetStatus('불러오는 중… ☕', false, true);
            TD.busy++; try { await tPool(jobs, 4, p => p); } finally { TD.busy--; }
            return person;
        }
        async function totRender() {
            totSyncCtl(); totRenderPeople();
            const seq = ++_totSeq, body = $iv('bb-tot-body'); if (!body) return;
            if (!TS.name) { body.innerHTML = '<div class="bb-tot-msg">' + (TD.bg ? '' : '아래에서 인원을 고르세요.') + '</div>'; return; }
            const pre = body.querySelector('.bb-tot-dates'), keepD = pre ? pre.scrollLeft : 0, keepC = (body.querySelector('.bb-tot-cs') || {}).scrollLeft || 0, keepT = body.scrollTop;
            const person = await totEnsure(); if (seq !== _totSeq) return;
            tSetStatus(TD.err ? '일부 요청 실패: ' + TD.err : (TD.bg || '준비 완료 · ' + TD.dates.length + '일치 · ' + (TD.sm ? '요약 파일 ' + TD.sm + '일 · ' : '') + '서버 요청 ' + TD.net + '회 / 저장본 ' + TD.hit + '건'), !!TD.err, !!TD.bg);
            const all = TS.mode === 'all';
            if (!person) {
                if (all) { body.innerHTML = '<div class="bb-tot-msg">' + (TD.bg ? trEsc(TS.name) + ' 님의 기록을 불러오는 중이에요 ☕' : trEsc(TS.name) + ' 님의 근무 정보를 찾지 못했어요 🔍') + '</div>'; return; }
                const ap = tAllPeople().find(p => p.name === TS.name), last = TD.dates.find(x => tPersonOn(x, TS.name)), ag = ap ? tGroupOf(ap.sh) : 'x';
                body.innerHTML = '<div class="bb-tot-ph g-' + ag + '"><span class="bb-tot-av lg">' + trEsc(TS.name.charAt(0)) + '</span><h2>' + BBRESIGN.html(TS.name) + '</h2>' + (ap ? '<span class="bb-tot-gchip">' + T_GICON[ag] + ' ' + T_GNAME[ag] + '</span><span class="meta">' + tHhmm(ap.sh[0]) + '–' + tHhmm(ap.sh[1]) + ' 근무</span>' : '') + '</div>' + tDatesChips() +
                    '<div class="bb-tot-msg">' + tMd(TS.date) + '(' + tDow(TS.date) + ')은 ' + trEsc(TS.name) + ' 님이 쉬어 가신 날이에요 ☕<br>위에서 다른 날짜를 고르거나 아래 버튼으로 돌아가세요.' + (last ? '<br><button data-act="lastwork">가장 최근 근무일(' + tMd(last) + ')로 돌아가기</button>' : '') + '</div>';
                const dsc = body.querySelector('.bb-tot-dates'); if (dsc) dsc.scrollLeft = keepD;
                return;
            }
            const A = tBuildCtx(person), g = tGroupOf(person.sh), gl = T_GNAME[g];
            let h = '<div class="bb-tot-ph g-' + g + '"><span class="bb-tot-av lg">' + trEsc(person.name.charAt(0)) + '</span><h2>' + BBRESIGN.html(person.name) + '</h2><span class="bb-tot-gchip">' + T_GICON[g] + ' ' + gl + '</span><span class="meta">' + tHhmm(person.sh[0]) + '–' + tHhmm(person.sh[1]) + ' 근무' + (A && A.spans.length > 1 ? ' · 근무시간 변경 이력 있음' : '') + '</span></div>';
            if (!all) h += tDatesChips();
            else if (A) h = h.replace('</div>', '<span class="meta">📅 기록 ' + TD.dates.length + '일(' + tMd(TD.dates[TD.dates.length - 1]) + '~' + tMd(TD.dates[0]) + ') 중 ' + A.days.length + '일 근무</span></div>');
            if (!A) { body.innerHTML = h + '<div class="bb-tot-msg">' + (all ? '이 기간에 불러올 수 있는 개입 내역이 없어요 🔍' : '개입 내역을 불러오지 못했어요 😵<br>위의 "새로 받기"를 눌러 보세요.') + '</div>'; return; }
            const n = A.days.length, nb = A.nb, tot = tSum(A.days.map(d => d.tot)), am = tSum(A.days.map(d => d.awayMin));
            let pk = -1, pv = -1; A.cnt.forEach((v, i) => { if (v != null && v > pv) { pv = v; pk = i; } });
            const mTot = tot / n, diff = A.gday == null ? null : mTot - A.gday;
            const T = (tone, icon, label, val, unit, extra) => '<div class="bb-tot-s s-' + tone + '"><div class="l">' + icon + ' ' + label + '</div><div class="v">' + val + (unit ? '<small>' + unit + '</small>' : '') + '</div>' + (extra || '') + '</div>';
            const dtxt = diff == null ? '' : '<div class="d ' + (diff >= 0 ? 'bb-tot-pos' : 'bb-tot-neg') + '">' + (diff >= 0 ? '▲ +' : '▼ ') + tFmt(diff) + ' vs 평균</div>';
            let stats;
            if (!all) {
                const ds = A.days[0], nEst = ds.v.filter(v => v.est).length;
                stats = T('blue', '🎯', '해결 건수', tFmt(tot), '건') + T('plum', '⚖️', A.groupLabel + ' 평균 (' + tMd(TS.date) + ')', tFmtN(A.gday), '건', dtxt) +
                    T('coral', '☕', '이석', ds.v.length, '회 · ' + Math.round(am) + '분' + (nEst ? ' (추정 포함)' : '')) + T('amber', '⚡', '가장 많이 처리한 10분', tHhmm(A.G0 + pk * TOT_BIN), tFmt(pv) + '건');
            } else {
                stats = T('teal', '📅', '집계한 날', n, '일') + T('blue', '🎯', '하루 평균 해결', tFmt(mTot), '건') + T('plum', '⚖️', A.groupLabel + ' 하루 평균', tFmtN(A.gday), '건', dtxt) +
                    T('coral', '☕', '하루 평균 이석', Math.round(am / n), '분') + T('amber', '⚡', '평균 피크 구간', tHhmm(A.G0 + pk * TOT_BIN), tFmt(pv) + '건');
            }
            const avail = Math.max(360, body.clientWidth - 16 - TOT_PL - TOT_PR), BW = Math.max(TOT_BWMIN, Math.min(TOT_BWMAX, Math.floor(avail / nb)));
            h += '<div class="bb-tot-stats">' + stats + '</div><div class="bb-tot-ro" id="bb-tot-ro" title="' + (all ? '각 칸 = 해당 10분의 날짜 평균(그 시간에 근무한 날만), 보라 점선 = 같은 구분 인원의 시간대별 중앙값. 분홍 면적 = 평균 이석 시간(분), 상위 3곳은 시각과 분 표기.' : '보라 점선: 같은 ' + A.groupLabel + ' 인원이 그 시간대에 처리한 건수의 중앙값(1인당, 1시간 단위 집계를 10분으로 환산, 휴게·다중·과학관 시간 제외). 개입 건수 = 이름이 확인된 해결 건, 10분 경계에 걸친 건은 시작 시각 구간에 계산.') + '">마우스를 그래프 위에 올려 보세요 — 10분 단위로 무슨 일이 있었는지 알려 드려요 👀</div>';
            h += '<div class="bb-tot-cs">' + tChartSvg(A, BW) + '</div>';
            h += '<div class="bb-tot-lg"><span><i class="sw"></i>해결 건수 (점 위 숫자)</span>' + (TS.avg ? (A.base && A.base.some(v => v != null) ? '<span><i class="sw avg"></i>같은 ' + A.groupLabel + ' 인원의 시간대별 중앙값 (1인당, 10분 환산)</span>' : (A.flat != null ? '<span><i class="sw avg"></i>' + A.groupLabel + ' 하루 평균을 10분으로 환산 (시간대별 자료 없음)</span>' : '')) : '') +
                (TS.away ? (all ? '<span><i class="sw aw"></i>아래 분홍 면적 = 10분 중 평균 이석 시간</span>' : '<span><i class="sw aw"></i>이석 구간</span><span><i class="sw est"></i>착석 미기입 평균 보정</span>') + '<span><i class="dot"></i>이석이 잦은 구간의 점</span>' : '') + '<span><i class="sw brk"></i>휴게시간</span></div>';
            if (!all) {
                const ds = A.days[0];
                h += '<div class="bb-tot-chips">' + (!ds.hasArc ? '<span class="lb" style="color:var(--mu);font-size:13px">이 날 이석 기록을 불러오지 못했거나 없습니다</span>' : ds.v.length ? ds.v.map(v => {
                    if (v.b == null) return '<span class="bb-tot-chip est">' + tHhmm(v.a) + ' · 착석 미기입 <b>(보정 안 함)</b></span>';
                    if (v.est) return '<span class="bb-tot-chip est">' + tHhmm(v.a) + ' · 착석 미기입 → 평균 <b>' + Math.round(v.b - v.a) + '분</b>으로 추정</span>';
                    return '<span class="bb-tot-chip">' + tHhmm(v.a) + '–' + tHhmm(v.b) + ' · <b>' + Math.round(v.b - v.a) + '분</b></span>';
                }).join('') : '<span style="color:var(--mu);font-size:13px">이 날은 자리를 꼿꼿이 지키셨네요 💺</span>') + '</div>';
            } else {
            }
            body.innerHTML = h;
            // 남는(또는 모자란) 세로 공간만큼 선그래프 높이를 늘리거나 줄여 빈칸 없이 채움
            { const cs = body.querySelector('.bb-tot-cs'), last = body.lastElementChild;
              if (cs && last) {
                  const free = body.clientHeight - (last.offsetTop + last.offsetHeight);
                  if (Math.abs(free) > 4) { const nh = Math.max(110, Math.min(520, TOT_CH + free - 2)); if (nh !== TOT_CH) cs.innerHTML = tChartSvg(A, BW, nh); }
              } }
            const dsc = body.querySelector('.bb-tot-dates'); if (dsc) dsc.scrollLeft = keepD;
            const csc = body.querySelector('.bb-tot-cs'); if (csc) csc.scrollLeft = keepC;
            body.scrollTop = keepT;
            _totInfo = i => {
                const m = A.G0 + i * TOT_BIN, head = tHhmm(m) + '–' + tHhmm(m + TOT_BIN) + ' · ';
                if (A.cnt[i] == null) return head + '이 시간대는 근무 기록이 없습니다.';
                const mid = tFmtN(A.base && A.base[i] != null ? A.base[i] : A.flat);
                if (!all) return head + '해결 <b>' + tFmt(A.cnt[i]) + '</b>건 · ' + A.groupLabel + ' 중앙값 <b>' + mid + '</b>건 · 이석 <b>' + (A.occ[i] >= 0.5 ? Math.round(A.occ[i]) + '분' : '없음') + '</b>' + (A.brk[i] ? ' · 휴게' : '');
                return head + '평균 해결 <b>' + tFmt(A.cnt[i]) + '</b>건 · ' + A.groupLabel + ' 중앙값 <b>' + mid + '</b>건 · 평균 이석 <b>' + tFmt(A.occ[i]) + '분</b> · 이석한 날 <b>' + tPct(A.dr[i]) + '%</b> · <b>' + A.cover[i] + '일</b> 기준' + (A.brk[i] ? ' · 휴게' : '');
            };
        }

        /* ── 불러오기 순서: 날짜 목록 → 가장 최근 근무일 요약 → (먼저 화면) → 나머지 요약·이석을 뒤에서 조금씩 ── */
        async function totInit(force, noSum) {
            const seq = ++_totInit; _sumSkip = !!noSum;
            if (force) { tPurge(); TD.pend = {}; TD.sum = {}; TD.sumAt = {}; TD.arc = {}; TD.arcAt = {}; TD.bins = {}; TD.binAt = {}; _totAvgc = null; trFetchDates(true).catch(() => { /* 무시 */ }); }
            TD.err = null; TD.hit = 0; TD.net = 0; TD.sm = 0; TD.bg = '';
            tSetStatus('날짜 목록 불러오는 중…', false, true);
            try { await trFetchDates(!!force); } catch (e) { TD.err = e && e.message; }
            if (seq !== _totInit) return;
            const db = tDB(); TD.dates = trDateList();
            Object.keys(db.S).forEach(d => { if (_trDates && !_trDates.includes(d)) delete db.S[d]; });   // 서버에서 사라진 날짜는 버림
            Object.keys(db.A).forEach(d => { if (_trDates && !_trDates.includes(d)) delete db.A[d]; });
            Object.keys(db.R).forEach(k => { if (_trDates && !_trDates.includes(k.slice(0, 10))) delete db.R[k]; });
            if (!_sumSkip && (force || tSumNeeded())) {   // 지난 날짜는 요약 파일로 한꺼번에 채우고, 부족한 날짜만 아래에서 예전처럼 받는다
                tSetStatus('요약 파일 불러오는 중…', false, true);
                try { await tSumEnsure(!!force); } catch (e) { TD.err = null; }
                if (seq !== _totInit) return;
            }
            let found = null;
            for (const d of TD.dates.slice(0, 10)) { const s = await tGetSum(d); if (seq !== _totInit) return; if (s && s.people.length) { found = d; break; } }
            if (!found) { tSetStatus('데이터를 불러오지 못했습니다' + (TD.err ? ' — ' + TD.err : ''), true); $iv('bb-tot-body').innerHTML = '<div class="bb-tot-msg">서버 응답을 받지 못했습니다.<br>' + trEsc(TD.err || '') + '</div>'; return; }
            if (!TS.date || !TD.dates.includes(TS.date) || force) TS.date = found;
            const ppl = (TD.sum[TS.date] || { people: [] }).people;
            if (!TS.name) TS.name = TOT_FIRST;   // 열 때마다 totOpen 이 김지훈으로 맞춰 둠 — 오늘 근무 여부는 보지 않음(전체 통계 기준)
            TD.bg = TD.bg || '집계 중…';
            totRender();
            // 나머지 날짜 요약(전체 통계 · 날짜 칩 · 카드 숫자용) → 이석 기록(평균 이석시간 · 날짜별 이석용) 을 3개씩 뒤에서 받는다
            const restS = TD.dates.filter(d => TD.sum[d] === undefined), restA = TD.dates.filter(d => TD.arc[d] === undefined);
            const total = restS.length + restA.length;
            if (!total) { totDone(); return; }
            let done = 0, since = 0;
            const tick = () => { done++; TD.bg = '집계 중… ' + done + '/' + total + ' · 요약 파일 ' + (TD.sm || 0) + '일 · 서버 요청 ' + TD.net + '회 / 저장본 ' + TD.hit + '건'; if (++since >= 4 || done === total) { since = 0; if (TS.open && seq === _totInit) { tSetStatus(TD.bg, !!TD.err, true); totRenderPeople(); } } };
            await tPool(restS, 3, async d => { if (seq !== _totInit) return; await tGetSum(d); tick(); });
            if (seq !== _totInit) return;
            if (TS.open) totRender();   // 요약이 다 모이면 한 번 다시 그림 (전체 통계·날짜 칩)
            await tPool(restA, 3, async d => { if (seq !== _totInit) return; await tGetArc(d); tick(); });
            if (seq !== _totInit) return;
            totDone();
        }

        /* ── 'JSON 요약' (admin 전용): 지난 날짜 전체를 최신 상태로 맞춘 뒤 월별 summary 파일로 저장 ──
              저장은 서버(api)가 하며, 환경변수 SUMMARY_KEY 와 같은 키가 있어야 한다 (처음 한 번 묻고 이 PC 에 기억).
              어제·오늘은 담지 않는다 · 한 달 중 받지 못한 날짜가 있으면 그 달 파일은 건드리지 않는다(이전 파일 유지) */
        const SUM_KEY_LS = 'bbSumKey';
        let _sumBuilding = false;
        async function tSumPost(url, body) {
            const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
            let j = {}; try { j = await r.json(); } catch (e) { /* 무시 */ }
            if (!r.ok || j.ok === false) { const er = new Error('HTTP ' + r.status + (j.error ? ' ' + j.error : '')); er.status = r.status; throw er; }
            return j;
        }
        async function totBuildSummary(full) {
            if (_sumBuilding) return;
            let key = ''; try { key = localStorage.getItem(SUM_KEY_LS) || ''; } catch (e) { /* 무시 */ }
            if (!key) { key = String(window.prompt('요약 저장 키를 입력하세요 (서버 환경변수 SUMMARY_KEY 와 같은 값 · 이 PC 에 기억됩니다)') || '').trim(); if (!key) return; }
            _sumBuilding = true; const jb = $iv('bb-tot-js'); if (jb) { jb.classList.add('busy'); jb.textContent = '요약 중…'; }
            try {
                tSetStatus('요약 준비: 날짜 목록…', false, true);
                await trFetchDates(true);
                if (!_trRevs) throw new Error('날짜별 지문(revs)을 받지 못해 요약을 만들 수 없습니다 — 잠시 뒤 다시 시도하세요');
                const db = tDB(), dates = trDateList().filter(d => tAge(d) >= 2).sort(), fail = new Set();
                let done = 0, total = dates.length * 2;
                const prog = t => tSetStatus(t + ' ' + done + '/' + total, false, true);
                // 기존 월 요약을 먼저 읽어 두고, 지문(rv)이 그대로인 날은 다시 받지 않는다 (Shift+클릭 = 전부 새로)
                const months0 = [...new Set(dates.map(d => d.slice(0, 7)))], oldIv = {}, oldAt = {};
                if (!full) await tPool(months0, 3, async ym => { oldIv[ym] = await ivSumDoc(ym, true); oldAt[ym] = await attSumDoc(ym, true); });
                const ivE = {}, atE = {}, today = ivOpDate();
                // 1) 날짜별: 개입 원본 요약 → (합산용 p · 누적통계용 sp · 시간추이용 tr), 이석 archive → (합산용 s · 이석 화면용 st)
                await tPool(dates, 3, async d => {
                    const ym = d.slice(0, 7), rv = tRev(d), oi = oldIv[ym] && oldIv[ym].cfg === SUM_CFG && oldIv[ym].days[d], oa = oldAt[ym] && oldAt[ym].cfg === SUM_CFG && oldAt[ym].days[d];
                    if (oi && oi.rv === rv && (oi.none || (Array.isArray(oi.p) && oi.sp && oi.tr))) ivE[d] = oi;
                    else {
                        TD.net++;
                        const j = await attFetchJson(IV_API + '?view=summary&date=' + d);
                        if (j && j._404) { ivE[d] = { rv, none: 1 }; db.S[d] = { none: 1, got: today, rv }; tDirty('S'); }
                        else if (j && j.ok === true && Array.isArray(j.people)) {
                            const keep = tKeep(j.people), p = tPack(keep);
                            ivE[d] = { rv, p, sp: spCompact(j), tr: trCompact(j) };
                            TD.sum[d] = tToSum(keep); TD.sumAt[d] = Date.now(); db.S[d] = { got: today, rv, p }; tDirty('S');
                        } else fail.add(d);
                    }
                    done++; prog('개입 요약 확인 중…');
                    if (oa && (oa.none || (Array.isArray(oa.st) && (oa.s || oa.s === undefined)))) atE[d] = oa;
                    else {
                        TD.net++;
                        const j = await attFetchJson(ATT_API + '/attendance-data?action=archive&date=' + d);
                        if (j && j._404) atE[d] = { none: 1 };
                        else if (j && Array.isArray(j.stats)) {
                            if (!j.stats.length) atE[d] = { none: 1 };
                            else { const s = tArcFromStats(j.stats); atE[d] = s ? { s, st: attStToSum(j.stats) } : { st: attStToSum(j.stats) }; }
                        } else fail.add(d);
                    }
                    done++; prog('이석 기록 확인 중…');
                });
                // 2) 사람별 10분 구간 (이번에 새로 받은 날짜만 — 저장본은 지문이 같을 때만 재사용)
                const jobs = [];
                dates.forEach(d => {   // 요약에 10분 구간이 빠진 사람(이전 요약 포함)도 채운다 — 이미 있는 건 저장본에서 바로 가져오므로 요청 없음
                    const e = ivE[d]; if (!e || e.none || fail.has(d)) return;
                    if (!TD.sum[d]) { try { TD.sum[d] = tToSum(tUnpack(e.p)); TD.sumAt[d] = Date.now(); } catch (er) { return; } }
                    TD.sum[d].people.forEach(p => { const x = e.R && e.R[p.name]; if (!(x && x[0] === p.sh[0] && x[1] === p.sh[1])) jobs.push([d, p.name]); });
                });
                done = 0; total = jobs.length;
                await tPool(jobs, 3, async ([d, nm]) => { const c = await tGetBins(d, nm); if (c == null) fail.add(d); done++; if (done % 5 === 0 || done === total) prog('10분 구간 계산 중…'); });
                tFlush();
                // 3) 월별 문서
                const byM = {}, cfg = SUM_CFG, built = new Date().toISOString();
                let nIv = 0, nAt = 0, nR = 0;
                dates.forEach(d => {
                    if (fail.has(d)) return;
                    const ie = ivE[d], ae = atE[d]; if (!ie || !ae) return;
                    const ym = d.slice(0, 7), M = byM[ym] || (byM[ym] = { iv: {}, at: {}, last: '' });
                    const e = Object.assign({}, ie);
                    if (!e.none && TD.sum[d]) {
                        const R = Object.assign({}, e.R || {});
                        TD.sum[d].people.forEach(p => { const r = db.R[d + '|' + p.name]; if (r && r.a === p.sh[0] && r.b === p.sh[1] && (!ie.rv || r.rv === ie.rv)) R[p.name] = [r.a, r.b, r.c]; });
                        if (Object.keys(R).length) e.R = R;
                    }
                    if (e.R) nR += Object.keys(e.R).length;
                    M.iv[d] = e; nIv++; M.at[d] = ae; nAt++;
                    if (d > M.last) M.last = d;
                });
                const badM = new Set([...fail].map(d => d.slice(0, 7))), months = Object.keys(byM).sort().filter(ym => !badM.has(ym));
                if (!months.length) throw new Error('요약할 수 있는 달이 없습니다' + (fail.size ? ' (받지 못한 날짜 ' + fail.size + '일)' : ''));
                // 4) 저장 (달마다 개입 → 이석, 마지막에 목차)
                const ivIdx = { v: SUM_V, cfg, built, months: {} }, atIdx = { v: SUM_V, cfg, built, months: {} };
                let i = 0;
                for (const ym of months) {
                    i++; tSetStatus('요약 저장 중… ' + ym + ' (' + i + '/' + months.length + ')', false, true);
                    const M = byM[ym], dIv = { v: SUM_V, ym, cfg, built, days: M.iv }, dAt = { v: SUM_V, ym, cfg, built, days: M.at };
                    if (JSON.stringify(dIv).length > 4e6 || JSON.stringify(dAt).length > 4e6) throw new Error(ym + ' 요약이 너무 커서 저장할 수 없습니다');
                    await tSumPost(IV_API + '?view=summary_save', { key, ym, doc: dIv });
                    await tSumPost(ATT_SUM + '?action=summary_save', { key, ym, doc: dAt });
                    ivIdx.months[ym] = { days: Object.keys(M.iv).length, last: M.last }; atIdx.months[ym] = { days: Object.keys(M.at).length, last: M.last };
                }
                await tSumPost(IV_API + '?view=summary_save', { key, ym: 'index', doc: ivIdx });
                await tSumPost(ATT_SUM + '?action=summary_save', { key, ym: 'index', doc: atIdx });
                try { localStorage.setItem(SUM_KEY_LS, key); } catch (e) { /* 무시 */ }
                _sumDone = {}; attSumReset(); Object.keys(_ivSumC).forEach(k => delete _ivSumC[k]);
                tSetStatus('✔ 요약 저장 완료 · ' + months.length + '개월 · 개입 ' + nIv + '일 · 이석 ' + nAt + '일 · 10분 구간 ' + nR + '건' + (fail.size ? ' · 받지 못한 ' + fail.size + '일(그 달은 이전 요약 유지)' : ''), fail.size > 0, false);
            } catch (e) {
                if (e && (e.status === 403)) { try { localStorage.removeItem(SUM_KEY_LS); } catch (e2) { /* 무시 */ } tSetStatus('요약 저장 실패: 키가 맞지 않습니다 (다시 눌러 키를 입력하세요)', true, false); }
                else tSetStatus('요약 실패: ' + ((e && e.message) || e), true, false);
                console.warn('[BB] JSON 요약 실패:', e && e.message);
            } finally {
                _sumBuilding = false; const jb2 = $iv('bb-tot-js'); if (jb2) { jb2.classList.remove('busy'); jb2.textContent = '🗜 JSON 요약'; }
            }
        }
        function totDone() { TD.bg = ''; tFlush(); if (TS.open) totRender(); }

        /* ── 열기 · 닫기 · 이벤트 ── */
        function totPlace() {   // 화면 가운데에 큰 창으로
            const h = Math.round(window.innerHeight * 0.95);
            totPop.style.height = h + 'px';
            totPop.style.left = Math.max(0, Math.round((window.innerWidth - totPop.offsetWidth) / 2)) + 'px';
            totPop.style.top = Math.max(0, Math.round((window.innerHeight - h) / 2)) + 'px';
        }
        function totClose() {
            if (!TS.open) return;
            TS.open = false; _totSeq++; _totInit++;   // 진행 중이던 백그라운드 받기는 멈춤 (받아 둔 건 이미 저장됨)
            totPop.classList.remove('open'); tFlush();
            const b = document.getElementById('bba-totb'); if (b) b.classList.remove('on');
        }
        function totOpen() {
            if (TS.open) { totClose(); return; }
            ivClosePop(); ivCloseCal(); ivCloseHelp(); spClose(); trClose();
            TS.open = true; TS.name = TOT_FIRST; TS.mode = 'all';   // 열면 항상 김지훈의 전체 통계부터
            const b = document.getElementById('bba-totb'); if (b) b.classList.add('on');
            totPop.classList.add('open'); totPlace(); totSyncCtl();
            totInit(false);
        }
        window.__bbTotClose = totClose;    // 보드를 닫을 때 / 다른 팝업을 열 때 같이 닫음
        window.__bbTotToggle = ivSafe(totOpen);
        totPop.addEventListener('click', ivSafe(async e => {
            const b = e.target.closest('[data-act]'); if (!b) return;
            const act = b.dataset.act;
            if (act === 'close') { totClose(); return; }
            if (act === 'reload') { totInit(true, e.shiftKey); return; }
            if (act === 'jsonsum') {
                if (_sumBuilding) return;
                if (!confirm(e.shiftKey ? '지난 날짜 전체를 처음부터 다시 받아 JSON 요약(월별 summary 파일)을 새로 저장합니다.\n시간이 오래 걸리고 서버의 기존 요약 파일을 덮어씁니다.\n\n계속할까요?' : '지난 날짜를 최신 상태로 맞춘 뒤 JSON 요약(월별 summary 파일)을 서버에 저장합니다.\n기존 요약 파일을 덮어씁니다.\n\n계속할까요?')) return;
                totBuildSummary(e.shiftKey); return;
            }
            if (act === 'mode') { TS.mode = b.dataset.v; totRender(); return; }
            if (act === 'pid') TS.name = b.dataset.v;
            else if (act === 'lastwork') { const d = TD.dates.find(x => tPersonOn(x, TS.name)); if (d) TS.date = d; }
            else if (act === 'day') { TS.date = b.dataset.v; await tGetSum(TS.date); }
            totRender();
        }));
        totPop.addEventListener('change', ivSafe(e => { const o = e.target.dataset && e.target.dataset.opt; if (o) { TS[o] = e.target.checked; totRender(); } }));
        totPop.addEventListener('mouseover', ivSafe(e => { const t = e.target.closest('.hit'); if (!t || !_totInfo) return; const r = $iv('bb-tot-ro'); if (r) r.innerHTML = _totInfo(+t.dataset.i); }));
        document.addEventListener('click', ivSafe(e => {   // 바깥 클릭 → 닫기
            if (TS.open && !e.target.closest('#bb-iv-tot') && !e.target.closest('#bba-totb')) totClose();
        }), true);
        document.addEventListener('keydown', ivSafe(e => { if (e.key === 'Escape' && TS.open) totClose(); }));
        window.addEventListener('resize', ivSafe(() => { if (TS.open) { totPlace(); totRender(); } }));

        const ivVisible = () => isOpen && _ivOpen && !document.hidden;
        setInterval(ivSafe(() => {
            if (!isOpen && (_ivPopKey || _ivCalOpen)) { ivClosePop(); ivCloseCal(); }   // 보드를 닫으면 팝업/달력도 닫음
            if (ivVisible() && !_ivDate) ivRefresh(false);
        }), IV_REFRESH_MS);
        document.addEventListener('visibilitychange', ivSafe(() => { if (ivVisible() && !_ivDate) ivRefresh(false); }));
        window.addEventListener('resize', ivSafe(() => { if (_ivPopKey) ivPlacePop(); }));
        // 다중 모니터링에 '미갱신' 이상이 있으면 « 다중 버튼과 똑같이 '다중 »' 버튼도 점멸 (syncAttBackAlert 에서 호출)
        _ivAlertHook = ivSafe(() => {
            const b = $iv('bb-iv-back');
            if (!b) return;
            const a = _patrolAnomaly;
            b.classList.toggle('alert', a.n > 0);
            b.title = a.n > 0 ? `다중 모니터링 ${a.n}대 POI 미갱신 (최대 ${a.max}분째) — 클릭하면 다중 화면으로` : '다중 모니터링으로 돌아가기';
        });
        _ivAlertHook();
        ivSetOpen(true);   // [UI 개편] 개입 현황 항상 표시
        console.log('[BB] 개입카드 현황 켜짐 (SECTION 18)');
    }
    } catch (e) { console.warn('[BB] 개입카드 초기화 실패 — 기존 기능에는 영향 없음:', e && e.message); }

    // ============================================================
    // SECTION 19. 배달 로그 — 옛 '임무 OFF' 자리(오른쪽 고정 버튼)에서 여는 패널
    //  - 데이터: multimonitoring.vercel.app/api/delivery-poll?view=... (크론 폴링과 같은 엔드포인트를 조회 전용으로 겸용 — api/ 폴더를 늘리지 않으려고 합침)
    //            GitHub 레포 delivery/YYYY-MM/YYYY-MM-DD.json 에 확정 저장된 값을 서버가 읽어서 돌려줌. 오늘 근무일은 아직 확정 전이면 Gist 의 진행 중 상태를 대신 보여줌)
    //  - 달력 모양·동작은 개입카드(SECTION 18) 의 ivOpenCal/ivRenderCal 로직을 그대로 옮겨왔다 (같은 CSS 클래스 bb-att-cal*, bb-iv-cal-h, bb-iv-msg 재사용)
    //  - 안전장치: 전체가 try/catch — 여기서 오류가 나도 기존 기능(배터리 카드 등)에는 영향 없음
    // ============================================================
    try {
    if (document.getElementById('bb-fb-dlog') && document.getElementById('bb-dlog-panel') && typeof attFetchJson === 'function') {
        const DL_API = ATT_API + '/delivery-poll';   // 크론 폴링과 같은 엔드포인트 — ?view=... 가 있으면 조회 전용으로 동작(인증 불필요), api/ 폴더 개수를 늘리지 않기 위함
        // 읽는 시점: 24시간 1분마다 — 서버 크론이 3분마다(24시간) 갱신하고, 응답은 60초(DELIVERY_VIEW_CACHE_SEC) 엣지 캐시됨. 하루 마감 = 다음날 07:00 (근무일 07:00~다음날 06:59)
        const $dl = id => document.getElementById(id);
        const dlEl = (tag, cls, text) => { const el = document.createElement(tag); if (cls) el.className = cls; if (text !== undefined && text !== null) el.textContent = text; return el; };
        const dlOpDate = () => attYmd(attKst(Date.now() - 7 * 3600 * 1000));   // 근무일 = 07:00 기준 (개입카드와 동일한 방식)
        const dlHMS = ms => { const d = new Date(ms), p = n => String(n).padStart(2, '0'); return p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds()); };   // 'HH:MM:SS'

        let _dlOpen = false, _dlDate = null, _dlData = null, _dlFail = false, _dlSeq = 0;
        let _dlDates = null, _dlDatesAt = 0, _dlCalOpen = false, _dlCalYm = null;
        const dlDateNow = () => _dlDate || dlOpDate();

        // ── 24시간 조회 · 하루 마감 = 다음날 07:00 ──
        //  · 서버 크론이 24시간(3분마다) 돌고, 근무일은 07:00 ~ 다음날 06:59 이다. 새벽에도 배달하는 기체가 있어 '오늘' 데이터는 시간 제한 없이 계속 조회한다.
        //  · 07:00 이 지나면 dlOpDate() 가 새 근무일로 바뀌어 화면이 자동으로 새 날짜(오늘)로 넘어가고, 직전 근무일은 서버가 첫 호출(07:00)에 확정 저장한 뒤 달력/과거 조회로 본다.
        //  · 과거 날짜(달력으로 고른 날)는 확정본이라 그대로 조회.
        let _dlRefMs = Date.now();      // 진행 중 카드 경과 시간 계산 기준 시각 (dlRender 가 설정)

        function dlClosePanel() {
            _dlOpen = false; _dlCalOpen = false;
            $dl('bb-dlog-panel').classList.remove('open');
            $dl('bb-dlog-cal').classList.remove('open');
        }
        function dlOpenPanel() {
            if (_dlOpen) { dlClosePanel(); return; }
            _dlOpen = true;
            $dl('bb-dlog-panel').classList.add('open');
            dlRender();
            if (!_dlData || _dlData.date !== dlDateNow() || Date.now() - (_dlData._at || 0) > 30000) dlRefresh();
        }
        async function dlRefresh() {
            const seq = ++_dlSeq, date = dlDateNow();
            if (!_dlData || _dlData.date !== date) { _dlData = null; dlRender(); }
            try {
                const d = await attFetchJson(DL_API + '?view=day&date=' + date);
                if (seq !== _dlSeq) return;
                if (!d || d.ok !== true) throw new Error('데이터 형식 오류');
                d.date = date; d._at = Date.now();
                _dlData = d; _dlFail = false;
                if (date === dlOpDate()) fbSetBadge('bb-fb-dlog', (d.summary && d.summary.completed) || 0, 'pk');   // 오늘 데이터면 버튼 배지도 같은 응답으로 갱신 (조회를 따로 한 번 더 하지 않음)
            } catch (e) {
                console.warn('[BB] 배달 로그 갱신 실패:', e.message);
                if (seq === _dlSeq) _dlFail = true;
            }
            if (_dlOpen && seq === _dlSeq) dlRender();
        }
        function dlSetDate(d) {
            dlCloseCal();
            if (d === dlOpDate()) d = null;
            if (_dlDate === d) return;
            _dlDate = d; _dlData = null;
            dlRender(); dlRefresh();
        }

        // 배달 건 하나의 표시용 제목 ("사이트 · 배정 기체명" — 가게명은 사이트명과 사실상 중복이라 기체 호기명으로 대체. 기체명이 없으면 가게명, 그것도 없으면 사이트명만)
        // 배달 건 제목 = '사이트 - 기체명'. 사이트 = 슬랙 알림의 첫 대괄호, 기체명 = '뉴비 경로' 바로 왼쪽 칸 (서버 delivery-core 가 뽑아 site / robot 으로 내려줌).
        //  기체명이 이미 사이트 이름으로 시작하면('역삼동 (요기요) 3호기') 앞부분을 떼어 '역삼동 (요기요) - 3호기' 로 — 사이트가 두 번 나오지 않게.
        //  한쪽이 없으면 있는 것만(옛 서버 응답 포함), 둘 다 없으면 가게명 → '(기체 정보 없음)'.
        const dlSiteLabel = r => {
            const site = String(r.site || '').trim(), robot = String(r.robot || '').trim();
            if (site && robot) {
                const rest = robot.startsWith(site) ? robot.slice(site.length).replace(/^[\s\-·]+/, '') : robot;
                return site + ' - ' + (rest || robot);
            }
            return robot || site || String(r.store || '').trim() || '(기체 정보 없음)';
        };
        // 수행자 표시 — 이름이 하나면 그 이름만, 인계·대리 등으로 여럿 걸치면 "길동 → 꺽정" 식으로 이어붙임
        //  (예전엔 대리 수행 시 이름 뒤에 "(대리)"라는 직함 같은 꼬리표를 붙였는데, 어색해서 제거하고
        //   proxyBy 에 이름이 실려 오면 그 이름도 그냥 화살표 체인에 끼워 넣는 방식으로 통일)
        const dlWhoLabel = r => {
            const chain = [];
            if (typeof r.proxyBy === 'string' && r.proxyBy.trim()) chain.push(r.proxyBy.trim());
            if (Array.isArray(r.handoverFrom)) chain.push(...r.handoverFrom);
            if (r.performer) chain.push(r.performer);
            const shown = chain.filter(n => !BBADM.hidden(n));   // 관리자 이름은 인계·대리 체인에서도 뺌
            return shown.length ? shown.join(' → ') : '미확인';
        };
        const dlAdminRow = r => BBADM.hidden(r && r.performer);   // 관리자가 수행한 건은 목록에서 가림 (서버 저장 JSON 과 위의 총 건수는 그대로)
        // 주문번호 표시 (끝에 📋 복사 버튼 → 클릭하면 ✔️ 로 바뀌며 복사) — 완료/진행 중 카드 공용
        function dlOrdEl(r) {
            if (!r.orderNo) return dlEl('span', '', '주문번호 없음');
            const ordWrap = dlEl('span', 'bb-dlog-ord');
            ordWrap.appendChild(dlEl('span', '', '주문번호 ' + r.orderNo));
            const copyBtn = dlEl('button', 'bb-dlog-copy');
            copyBtn.type = 'button'; copyBtn.title = '주문번호 복사';
            const copyIco = dlEl('span', 'bb-dlog-copy-ico', '📋');
            copyBtn.append(copyIco);
            copyBtn.addEventListener('click', async (e) => {
                e.stopPropagation();
                try { await navigator.clipboard.writeText(r.orderNo); copyIco.textContent = '✔️'; }
                catch (err) { copyIco.textContent = '⚠️'; }
                setTimeout(() => { copyIco.textContent = '📋'; }, 1200);
            });
            ordWrap.appendChild(copyBtn);
            return ordWrap;
        }
        // 카드 한 줄. run=false: 완료 건 / run=true: 진행 중 건 (status 'RUNNING' = 배달 중, 그 외 = 기체 배정 전 '배정 대기')
        //  진행 중 카드는 오른쪽 시간 칸이 '배달 소요시간' 대신 '경과 시간'(배정 시각부터) / '대기 시간'(주문 접수부터) — 조회 시점 기준이라 다음 조회 때 갱신됨
        function dlMakeRow(r, run) {
            const waiting = run && r.status !== 'RUNNING';
            const row = dlEl('div', 'bb-fbp-row' + (run ? ' bb-dlog-run' + (waiting ? ' wait' : '') : ''));
            const dot = dlEl('span', 'bb-fbp-dot'); dot.style.background = waiting ? 'var(--mu)' : 'var(--pk)';
            const main = dlEl('span', 'bb-fbp-main');
            const nameEl = dlEl('span', 'bb-fbp-name', dlSiteLabel(r)); nameEl.title = nameEl.textContent;
            main.appendChild(nameEl);
            const meta = dlEl('span', 'bb-fbp-sub bb-dlog-meta');
            if (run) meta.appendChild(dlEl('span', 'bb-dlog-tag', waiting ? '배정 대기' : '배달 중'));
            meta.appendChild(dlEl('span', '', waiting ? '주문 접수 ' + (r.receivedAt || '-') : '기체 배정 ' + (r.assignedAt || '-')));
            main.appendChild(meta);
            const ordLine = dlEl('span', 'bb-fbp-sub bb-dlog-meta');   // 셋째 줄: 주문번호 + 복사 버튼
            ordLine.appendChild(dlOrdEl(r));
            main.appendChild(ordLine);
            const right = dlEl('span', 'bb-fbp-right');
            right.appendChild(dlEl('span', 'bb-fbp-who', dlWhoLabel(r)));
            const time = dlEl('span', 'bb-fbp-time');
            if (run) {
                const since = parseFloat(waiting ? r.threadTs : (r.assignedTs || r.threadTs));   // 옛 서버 응답(필드 없음)이면 '-'
                time.appendChild(dlEl('span', 'l', waiting ? '대기 시간' : '경과 시간'));
                time.appendChild(dlEl('span', 'v', since > 0 ? attDurHM(Math.max(0, Math.round(_dlRefMs / 1000 - since))) : '-'));
            } else {
                time.appendChild(dlEl('span', 'l', '배달 소요시간'));
                time.appendChild(dlEl('span', 'v', r.durationSec != null ? attDurHM(r.durationSec) : '-'));
            }
            right.appendChild(time);
            if (run) row.append(dot, main, right); else row.append(main, right);   // 핑크 점은 '진행 중'인 배달에만
            return row;
        }
        function dlRender() {
            const lbl = $dl('bb-dlog-date-lbl'), kpi = $dl('bb-dlog-kpi'), body = $dl('bb-dlog-body');
            const isToday = !_dlDate;
            lbl.textContent = isToday ? '오늘 (' + dlDateNow() + ')' : dlDateNow();
            const dlTitle = $dl('bb-dlog-title'), dlDp = dlDateNow().split('-');
            dlTitle.textContent = '🚚 배달 현황 (' + Number(dlDp[1]) + '/' + Number(dlDp[2]) + ')';
            $dl('bb-dlog-today').classList.toggle('on', isToday);
            $dl('bb-dlog-cal-btn').classList.toggle('on', !isToday);
            if (!_dlData) {
                kpi.replaceChildren();
                body.innerHTML = '<div class="bb-att-msg' + (_dlFail ? ' warn' : '') + '">' + (_dlFail ? '불러오지 못했습니다.' : '불러오는 중…') + '</div>';
                return;
            }
            const s = _dlData.summary || { completed: 0, byPerformer: {} };
            const deliveries = (Array.isArray(_dlData.deliveries) ? _dlData.deliveries : []).filter(r => !dlAdminRow(r));
            const pending = (_dlData.inProgress ? _dlData.inProgress.length : 0) + (_dlData.incomplete ? _dlData.incomplete.length : 0);
            const kCell = (l, v) => { const e = dlEl('div'); e.appendChild(dlEl('div', 'l', l)); e.appendChild(dlEl('div', 'v', v)); return e; };
            const perf = s.byPerformer || {};
            const topName = Object.keys(perf).filter(n => !BBADM.hidden(n)).sort((a, b) => (perf[b].count || 0) - (perf[a].count || 0))[0];
            const topTxt = topName ? (topName + ' (' + perf[topName].count + '건)') : '-';
            const cells = [kCell('완료 건수', String(s.completed || 0) + '건')];
            if (isToday && pending > 0) cells.push(kCell('확인 중', pending + '건'));   // 폴링(서버 3분 + 보드 1분) 특성상, 다음 조회 전까지는 실제로 끝났어도 여기 잡혀 있을 수 있음
            cells.push(kCell('최다 배달자', topTxt));
            kpi.replaceChildren(...cells);
            _dlRefMs = Date.now();   // 진행 중 카드의 경과/대기 시간 기준 = 지금
            dlTitle.append(' - ' + (isToday ? '오늘 ' : '과거 '));
            { const c = dlEl('span', '', String(s.completed || 0) + '건'); c.style.color = '#c2410c'; c.style.fontWeight = '700'; dlTitle.appendChild(c); }
            const dlNoteTxt = !isToday
                ? '확정된 기록'
                : (_dlData._at ? dlHMS(_dlData._at) : '--:--:--') + ' 기준';
            $dl('bb-dlog-note').textContent = dlNoteTxt; $dl('bb-dlog-note').title = isToday ? '24시간 · 07:00 마감 · 서버에서 마지막으로 받아온 시각' : dlNoteTxt;   // 업데이트 시각 = 이 화면이 서버에서 마지막으로 '성공적으로' 받아온 시각 (조회가 실패하면 마지막 성공 시각 그대로 남음)
            // 진행 중(아직 완료 신호가 없는 건)은 오늘 화면에서만 맨 위에 카드로: 배달 중(최신 배정 순) → 배정 대기(최신 접수 순)
            const running = (isToday && Array.isArray(_dlData.inProgress)) ? _dlData.inProgress.filter(r => !dlAdminRow(r)) : [];
            const sinceOf = r => parseFloat(r.assignedTs || r.threadTs) || 0;
            running.sort((x, y) => ((x.status === 'RUNNING' ? 0 : 1) - (y.status === 'RUNNING' ? 0 : 1)) || (sinceOf(y) - sinceOf(x)));
            if (!deliveries.length && !running.length) { body.innerHTML = '<div class="bb-att-msg">이 날짜의 배달 완료 기록이 없습니다.' + (isToday && pending ? ' (확인 중 ' + pending + '건)' : '') + '</div>'; return; }
            // 완료 건은 07시부터 시간순으로 쌓인 걸 최신이 맨 위로 오게 뒤집어서 보여줌 (아래 줄에 배정 시각·주문번호, 오른쪽엔 수행자 · 소요시간)
            const nodes = [];
            if (running.length) nodes.push(dlEl('div', 'bb-dlog-grp', '진행 중 ' + running.length + '건'), ...running.map(r => dlMakeRow(r, true)));
            if (deliveries.length) {
                if (running.length) nodes.push(dlEl('div', 'bb-dlog-grp', '완료 ' + deliveries.length + '건'));   // 진행 중 카드가 있을 때만 구분 제목
                nodes.push(...deliveries.slice().reverse().map(r => dlMakeRow(r, false)));
            }
            body.replaceChildren(...nodes);
        }

        /* ───────── 달력 (개입카드와 같은 모양 · 로그(JSON)가 있는 날만 선택 가능) ───────── */
        function dlCloseCal() { _dlCalOpen = false; $dl('bb-dlog-cal').classList.remove('open'); }
        async function dlOpenCal() {
            if (_dlCalOpen) { dlCloseCal(); return; }
            _dlCalOpen = true;
            const p = dlDateNow().split('-').map(Number);
            _dlCalYm = { y: p[0], m: p[1] };
            $dl('bb-dlog-cal').classList.add('open');
            dlRenderCal('loading');
            if (!_dlDates || Date.now() - _dlDatesAt > 60000) {
                try {
                    const d = await attFetchJson(DL_API + '?view=dates');
                    if (!d || d.ok !== true || !Array.isArray(d.dates)) throw new Error('데이터 형식 오류');
                    _dlDates = new Set(d.dates); _dlDatesAt = Date.now();
                } catch (e) { console.warn('[BB] 배달 로그 날짜 목록 실패:', e.message); if (_dlCalOpen) dlRenderCal('fail'); return; }
            }
            if (_dlCalOpen) dlRenderCal();
        }
        function dlRenderCal(state) {
            const cal = $dl('bb-dlog-cal');
            if (state) { cal.replaceChildren(dlEl('div', 'bb-iv-msg' + (state === 'fail' ? ' warn' : ''), state === 'fail' ? '날짜 목록을 불러오지 못했습니다.' : '불러오는 중…')); return; }
            const y = _dlCalYm.y, m = _dlCalYm.m;
            const all = [..._dlDates].sort();
            const minYm = all.length ? all[0].slice(0, 7) : null, maxYm = all.length ? all[all.length - 1].slice(0, 7) : null;
            const ym = y + '-' + attPad(m);
            const head = dlEl('div', 'bb-iv-cal-h');
            const prev = dlEl('button', 'bb-mm-nav', '‹'), next = dlEl('button', 'bb-mm-nav', '›');
            prev.dataset.mv = '-1'; next.dataset.mv = '1';
            prev.disabled = !minYm || ym <= minYm; next.disabled = !maxYm || ym >= maxYm;
            head.append(prev, dlEl('span', 't', y + '년 ' + m + '월'), next);
            const grid = dlEl('div', 'bb-att-cal-grid');
            ['일', '월', '화', '수', '목', '금', '토'].forEach(d => grid.appendChild(dlEl('div', 'bb-att-dow', d)));
            const dow = new Date(Date.UTC(y, m - 1, 1)).getUTCDay(), dim = new Date(Date.UTC(y, m, 0)).getUTCDate();
            for (let i = 0; i < dow; i++) grid.appendChild(dlEl('div'));
            const today = dlOpDate(), sel = dlDateNow();
            for (let d = 1; d <= dim; d++) {
                const ds = ym + '-' + attPad(d);
                const cell = dlEl('div', 'bb-att-day', String(d));
                if (_dlDates.has(ds)) { cell.classList.add('has'); cell.dataset.date = ds; cell.appendChild(dlEl('span', 'dot')); }
                if (ds === today) cell.classList.add('today');
                if (ds === sel) cell.classList.add('sel');
                grid.appendChild(cell);
            }
            cal.replaceChildren(head, grid);
        }

        /* ───────── 이벤트 ───────── */
        document.getElementById('bb-fb-dlog').addEventListener('click', () => dlOpenPanel());
        $dl('bb-dlog-close').addEventListener('click', () => dlClosePanel());
        $dl('bb-dlog-today').addEventListener('click', () => dlSetDate(null));
        $dl('bb-dlog-cal-btn').addEventListener('click', () => dlOpenCal());
        $dl('bb-dlog-cal').addEventListener('click', e => {
            const mv = e.target.closest('button[data-mv]');
            if (mv && !mv.disabled) { const t = _dlCalYm.y * 12 + (_dlCalYm.m - 1) + Number(mv.dataset.mv); _dlCalYm = { y: Math.floor(t / 12), m: (t % 12) + 1 }; dlRenderCal(); return; }
            const day = e.target.closest('.bb-att-day.has');
            if (day) dlSetDate(day.dataset.date);
        });
        document.addEventListener('mousedown', e => {
            if (_dlCalOpen && !e.target.closest('#bb-dlog-cal') && !e.target.closest('#bb-dlog-cal-btn')) dlCloseCal();
            // [UI 개편: 배달 로그는 항상 펼쳐져 있으므로 바깥 클릭으로 닫지 않음] else if (_dlOpen && !e.target.closest('#bb-dlog-panel') && !e.target.closest('#bb-fb-dlog')) dlClosePanel();
        });
        document.addEventListener('keydown', e => {
            if (e.key !== 'Escape') return;
            if (_dlCalOpen) dlCloseCal();
            // [UI 개편] else if (_dlOpen) dlClosePanel();
        });
        // 버튼 배지 = 오늘(근무일) 완료 건수 (다른 고정 버튼과 같은 fbSetBadge 재사용). 오늘 데이터 응답은 dlRefresh 와 같은 주소라 엣지 캐시를 공유함
        async function dlRefreshBadge() {
            const date = dlOpDate();
            try {
                const d = await attFetchJson(DL_API + '?view=day&date=' + date);
                if (!d || d.ok !== true) return;
                fbSetBadge('bb-fb-dlog', (d.summary && d.summary.completed) || 0, 'pk');
            } catch (e) { /* 배지 갱신 실패는 조용히 무시 (다음 주기에 다시 시도됨) */ }
        }
        // ── 24시간 1분마다 조회 ──
        // 서버 크론이 3분마다 갱신하므로, 그보다 촘촘한 1분 주기로 읽어야 크론 주기와 엇갈려도 새 값이 최대 1분 안에 보인다.
        // 서버가 응답을 60초 엣지 캐시하므로 보드가 여러 대여도 GitHub 호출은 늘지 않는다. 주소에 &t=Date.now() 같은 값을 붙이지 말 것 (캐시가 매번 빗나감).
        const DL_POLL_MS = 60 * 1000;
        function dlPollToday() {   // 오늘 데이터는 한 번만 받아서 패널과 배지에 같이 반영 (패널이 닫혀 있거나 다른 날짜를 보는 중이면 배지만)
            return (_dlOpen && !_dlDate) ? dlRefresh() : dlRefreshBadge();
        }
        function dlScheduleNext() {
            setTimeout(() => {
                if (!document.hidden) dlPollToday();   // 24시간 매분 조회 (탭이 숨겨져 있으면 건너뜀)
                dlScheduleNext();
            }, DL_POLL_MS + Math.floor(Math.random() * 3000));   // 보드가 여러 대여도 같은 초에 몰리지 않도록 0~3초 지터
        }
        dlScheduleNext();
        // 탭이 다시 보이면 한 번 조회 (마지막 조회가 30초 안이면 생략)
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden && (!_dlData || Date.now() - (_dlData._at || 0) > 30000)) dlPollToday();
        });
        dlRefreshBadge();   // 처음 열었을 때 1회 (패널 자체의 첫 조회는 아래 dlOpenPanel 이 담당)

        /* ───────── 누적 통계: 사이트별 배달 건수 + 주중(월~목) vs 주말(금~일) + 시간대별 ─────────
           · 건수 = 완료된 배달(deliveries)만. 진행 중/확인 중은 제외. 요일은 근무일(07시 기준 날짜) 기준.
           · 데이터: 날짜 목록(view=dates) + 날짜별(view=day&date=…) 을 받아 {사이트: [0~23시 건수, 24=시각 미상]} 로 압축해 저장.
           · 저장(localStorage bbDlStatsV1): 지난 날짜는 변하지 않으므로 다시 받지 않음. 최근 DLS_REFETCH_DAYS 일만 다시 받음.
             '새로 집계' = 저장분 버리고 전부 다시 받기. 저장값은 읽을 때마다 형식 검증, 이상하면 버림.
           · 방어: 진행 중 중복 실행 방지(시퀀스 번호) · 동시 요청 3개 제한 · 실패한 날은 저장하지 않고 '불러오지 못함'으로 표시 · 전체 try/catch */
        try {
        const DLS_KEY = 'bbDlStatsV1';
        const DLS_CONC = 3;
        const DLS_REFETCH_DAYS = 2;
        const DLS_MAX_DAYS = 400;
        const DLS_UNK = 24;
        const DLS_HOURS = [7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,0,1,2,3,4,5,6];   // 근무일 순서 (07시 시작)
        const dlsSafe = fn => function () { try { return fn.apply(this, arguments); } catch (e) { console.warn('[BB] 배달 누적 통계 오류:', e && e.message); } };

        const dsSt = document.createElement('style');
        dsSt.id = 'bb-ds-style';
        dsSt.textContent = `
        #bb-dl-stats-btn { background:#d6f5e3; border-color:#8fd3ac; color:#14532d; }
        #bb-dl-stats-btn:hover { background:#c3efd5; border-color:#6fc496; }
        #bb-dl-stats-btn.on { background:#9fe3bd; border-color:#4fb57d; }
        #bb-ds {
            --bg:#f2e4c4; --sur:#f8f3e6; --sur2:#efe6d2; --bd:#cabf9d; --bd2:#b3a687; --tx:#2b2418; --mu:#7a6f5c; --bl:#3b82f6;
            display:none; position:fixed; width:660px; max-width:96vw; flex-direction:column; color:var(--tx); font-family:'Paperlogy','Lato',-apple-system,sans-serif;
            border:3px solid transparent; border-radius:14px;
            transform:scale(var(--bb-pop-zoom,1)); transform-origin:center center;
            background-image:linear-gradient(var(--sur),var(--sur)), linear-gradient(135deg, #d9b8ff, #9333ea);
            background-origin:border-box; background-clip:padding-box,border-box;
            box-shadow:0 18px 46px rgba(0,0,0,.45); z-index:99999998; box-sizing:border-box; overflow:hidden;
        }
        #bb-ds * { box-sizing:border-box; }
        #bb-ds.open { display:flex; }
        .bb-ds-h { flex:0 0 auto; padding:12px 16px 6px; display:flex; flex-direction:column; gap:4px; }
        .bb-ds-t { display:flex; align-items:baseline; gap:10px; }
        .bb-ds-t b { font-size:calc(22px * var(--bb-ts, 1)); font-weight:900; }
        .bb-ds-t .rf { font-size:calc(13.5px * var(--bb-ts, 1)); color:var(--bl); cursor:pointer; text-decoration:underline; }
        .bb-ds-t .x { margin-left:auto; color:#b91c1c; font-size:calc(18px * var(--bb-ts, 1)); font-weight:900; padding:0 4px; cursor:pointer; }
        .bb-ds-sub { font-size:calc(13.5px * var(--bb-ts, 1)); color:var(--mu); }
        .bb-ds-t .note { white-space:pre-line; font-size:calc(12px * var(--bb-ts, 1)); line-height:1.35; color:var(--mu); align-self:center; }
        .bb-ds-sub.warn { color:#c2410c; font-weight:700; }
        .bb-ds-cards { flex:0 0 auto; display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:6px; padding:4px 16px 8px; }
        .bb-ds-card { padding:6px 9px; border-radius:9px; background:var(--sur2); border:1px solid var(--bd); border-left-width:5px; }
        .bb-ds-card.wd { border-left-color:#5b8fd1; }
        .bb-ds-card.we { border-left-color:#f08a4b; }
        .bb-ds-card .l { font-size:calc(13px * var(--bb-ts, 1)); color:var(--mu); }
        .bb-ds-card .v { font-size:calc(19px * var(--bb-ts, 1)); font-weight:900; white-space:nowrap; }
        .bb-ds-card .v small { margin-left:3px; font-size:calc(13px * var(--bb-ts, 1)); color:var(--mu); font-weight:700; }
        .bb-ds-card .s { font-size:calc(13px * var(--bb-ts, 1)); color:var(--mu); margin-top:1px; }
        .bb-ds-ch { flex:0 0 auto; padding:2px 16px 8px; border-top:1px solid var(--bd); }
        .bb-ds-chh { display:flex; align-items:center; gap:8px; padding:6px 0 4px; font-size:calc(14.5px * var(--bb-ts, 1)); font-weight:800; }
        .bb-ds-chh .lg { display:inline-flex; align-items:center; gap:4px; font-size:calc(13px * var(--bb-ts, 1)); color:var(--mu); font-weight:700; }
        .bb-ds-chh .lg i { width:10px; height:10px; border-radius:2px; display:inline-block; }
        .bb-ds-chh .tg { margin-left:auto; display:inline-flex; gap:3px; }
        .bb-ds-chip { height:22px; padding:0 9px; border-radius:999px; border:1.5px solid var(--bd2); background:transparent; color:var(--tx); font-size:calc(13.5px * var(--bb-ts, 1)); cursor:pointer; font-family:inherit; }
        .bb-ds-chip.on { border-color:var(--tx); background:var(--tx); color:var(--sur); }
        .bb-ds-bars { display:flex; align-items:flex-end; gap:2px; height:104px; }
        .bb-ds-hc { flex:1; min-width:0; height:100%; display:flex; align-items:flex-end; justify-content:center; gap:1px; }
        .bb-ds-hc i { flex:1; min-width:2px; max-width:9px; border-radius:2px 2px 0 0; display:block; }
        .bb-ds-hc i.wd { background:#5b8fd1; }
        .bb-ds-hc i.we { background:#f08a4b; }
        .bb-ds-hl { display:flex; gap:2px; margin-top:2px; }
        .bb-ds-hl span { flex:1; text-align:center; font-size:calc(11.5px * var(--bb-ts, 1)); color:var(--mu); }
        .bb-ds-th, .bb-ds-row { display:grid; grid-template-columns:28px minmax(0,1fr) 60px 74px 74px 92px; gap:6px; align-items:center; padding:0 16px; }
        .bb-ds-th { flex:0 0 auto; font-size:calc(13px * var(--bb-ts, 1)); color:var(--mu); padding-top:5px; padding-bottom:5px; border-top:1px solid var(--bd); border-bottom:1px solid var(--bd); background:var(--sur2); }
        .bb-ds-th span:nth-child(n+3), .bb-ds-row > div:nth-child(n+3) { text-align:right; }
        .bb-ds-th span[data-sort] { cursor:pointer; user-select:none; }
        .bb-ds-th span[data-sort]:hover { color:var(--tx); }
        .bb-ds-th span.cur { color:#c2410c; font-weight:800; }
        .bb-ds-body { flex:1 1 auto; min-height:0; overflow-y:auto; }
        .bb-ds-row { padding-top:6px; padding-bottom:6px; border-bottom:1px solid var(--bd); cursor:pointer; }
        .bb-ds-row:hover { background:rgba(0,0,0,.035); }
        .bb-ds-row.sel { background:#d6f5e3; }
        .bb-ds-rk { font-size:calc(15px * var(--bb-ts, 1)); font-weight:900; color:var(--mu); text-align:center; }
        .bb-ds-row.top .bb-ds-rk { color:#c2410c; }
        .bb-ds-nm { min-width:0; }
        .bb-ds-nm .n { font-size:calc(15.5px * var(--bb-ts, 1)); font-weight:800; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
        .bb-ds-bar { height:5px; margin-top:4px; border-radius:3px; background:rgba(0,0,0,.07); overflow:hidden; }
        .bb-ds-bar i { display:block; height:100%; background:#22a05a; border-radius:3px; }
        .bb-ds-c { font-size:calc(18px * var(--bb-ts, 1)); font-weight:900; color:#14532d; font-variant-numeric:tabular-nums; }
        .bb-ds-c small { margin-left:2px; font-size:calc(13px * var(--bb-ts, 1)); color:var(--mu); font-weight:700; }
        .bb-ds-a { font-size:calc(15px * var(--bb-ts, 1)); font-variant-numeric:tabular-nums; }
        .bb-ds-msg { padding:30px 16px; text-align:center; color:var(--mu); font-size:calc(15px * var(--bb-ts, 1)); }
        .bb-ds-ft { flex:0 0 auto; padding:6px 16px 9px; border-top:1px solid var(--bd); font-size:calc(12.5px * var(--bb-ts, 1)); line-height:1.55; color:var(--mu); }
        `;
        document.head.appendChild(dsSt);

        // 제목 줄 우측에 버튼 삽입 (닫기 ✕ 는 숨김 상태라 이 버튼이 맨 오른쪽에 놓임)
        const dsBtn = dlEl('button', 'bb-mm-nav');
        dsBtn.innerHTML = '<span class="tx"><span class="l1">누적</span><span class="l2">통계</span></span>';
        dsBtn.id = 'bb-dl-stats-btn'; dsBtn.type = 'button'; dsBtn.title = '사이트별 배달 건수 · 주중(월~목) vs 주말(금~일) · 시간대별';
        const dsHd = document.querySelector('#bb-dlog-panel .bb-ap-hd');
        if (dsHd) dsHd.appendChild(dsBtn);

        const dsPop = dlEl('div'); dsPop.id = 'bb-ds';
        document.body.appendChild(dsPop);

        let _dsOpen = false, _dsSeq = 0, _dsSite = null, _dsMode = 'avg';
        let _dsSort = { k: 'total', dir: -1 };
        let _dsView = { dates: [], days: {}, state: null };

        const dsRound = n => (Math.round(n * 10) / 10).toFixed(1);
        const dsGroup = ymd => { const w = new Date(ymd + 'T12:00:00Z').getUTCDay(); return (w >= 1 && w <= 4) ? 'wd' : 'we'; };   // 월~목 = 주중, 금·토·일 = 주말
        const dsShift = (ymd, n) => { const p = ymd.split('-').map(Number), t = new Date(Date.UTC(p[0], p[1] - 1, p[2] + n)); return t.getUTCFullYear() + '-' + attPad(t.getUTCMonth() + 1) + '-' + attPad(t.getUTCDate()); };
        const dsIsYmd = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);

        function dsSite(r) {
            const v = String(r.site || '').replace(/\s+/g, ' ').trim() || String(r.robot || '').replace(/\s+/g, ' ').trim() || String(r.store || '').replace(/\s+/g, ' ').trim();
            return v || '(사이트 미상)';
        }
        function dsHour(r) {
            for (const s of [r.assignedAt, r.receivedAt]) {
                const m = /(\d{1,2}):(\d{2})/.exec(String(s || ''));
                if (m && +m[1] < 24) return +m[1];
            }
            for (const t of [r.assignedTs, r.threadTs]) {
                const f = parseFloat(t);
                if (f > 0) return new Date(f * 1000 + 9 * 3600 * 1000).getUTCHours();
            }
            return DLS_UNK;
        }
        function dsCompact(d) {   // 하루 응답 → { 사이트: [25칸] }
            const out = {}, seen = new Set();
            (Array.isArray(d.deliveries) ? d.deliveries : []).forEach(r => {
                if (!r || typeof r !== 'object') return;
                if (r.orderNo) { const k = String(r.orderNo); if (seen.has(k)) return; seen.add(k); }   // 같은 날 같은 주문번호 중복 방지
                const nm = dsSite(r), a = out[nm] || (out[nm] = new Array(27).fill(0));   // [0~23]=시간대별 건수, [24]=시각 미상, [25]=소요시간 합(초), [26]=소요시간이 있는 건수
                a[dsHour(r)]++;
                const du = Number(r.durationSec);
                if (r.durationSec != null && Number.isFinite(du) && du > 0 && du <= 86400) { a[25] += du; a[26]++; }   // 비정상 값(0 이하·하루 초과)은 평균에서 제외
            });
            return out;
        }
        function dsLoadStore() {   // 저장값 검증: 형식이 이상한 날짜는 버림
            const empty = { v: 2, days: {}, at: 0 };   // v2: 사이트별 배열이 25칸 → 27칸(소요시간 합·건수 추가). v1 저장분은 형식이 달라 버리고 새로 받음
            try {
                const s = JSON.parse(localStorage.getItem(DLS_KEY) || 'null');
                if (!s || s.v !== 2 || !s.days || typeof s.days !== 'object') return empty;
                const days = {};
                Object.keys(s.days).forEach(d => {
                    const day = s.days[d];
                    if (!dsIsYmd(d) || !day || typeof day !== 'object') return;
                    const ok = {};
                    Object.keys(day).forEach(nm => { const a = day[nm]; if (Array.isArray(a) && a.length === 27 && a.every(x => Number.isFinite(x) && x >= 0)) ok[nm] = a; });
                    days[d] = ok;
                });
                return { v: 2, days, at: +s.at || 0 };
            } catch (e) { return empty; }
        }
        const dsSaveStore = s => { try { localStorage.setItem(DLS_KEY, JSON.stringify(s)); } catch (e) { /* 저장 못 해도 이번 화면에는 지장 없음 */ } };

        function dsAgg(dates, days) {
            const g = { wd: { days: 0, total: 0 }, we: { days: 0, total: 0 } }, sites = new Map();
            const all = { wd: new Array(24).fill(0), we: new Array(24).fill(0) };
            let unk = 0;
            dates.forEach(d => {
                const day = days[d]; if (!day) return;
                const k = dsGroup(d); g[k].days++;
                Object.keys(day).forEach(nm => {
                    const a = day[nm];
                    let s = sites.get(nm);
                    if (!s) sites.set(nm, s = { name: nm, wd: 0, we: 0, dsum: 0, dcnt: 0, hrs: { wd: new Array(24).fill(0), we: new Array(24).fill(0) } });
                    for (let h = 0; h < 24; h++) { s[k] += a[h]; s.hrs[k][h] += a[h]; all[k][h] += a[h]; g[k].total += a[h]; }
                    s[k] += a[DLS_UNK]; g[k].total += a[DLS_UNK]; unk += a[DLS_UNK];
                    s.dsum += a[25]; s.dcnt += a[26];
                });
            });
            return { g, sites: [...sites.values()], all, unk };
        }

        function dsRender() {
            if (!_dsOpen) return;
            const { dates, days, state } = _dsView;
            const have = dates.filter(d => days[d]);
            const A = dsAgg(have, days), g = A.g;
            const avg = k => g[k].days ? g[k].total / g[k].days : 0;
            const grand = g.wd.total + g.we.total;

            const head = dlEl('div', 'bb-ds-h');
            const t = dlEl('div', 'bb-ds-t');
            t.appendChild(dlEl('b', '', '배달 통계 (누적)'));
            const rf = dlEl('span', 'rf', '새로 집계'); rf.dataset.act = 'refresh'; rf.title = '저장해 둔 날짜별 기록을 버리고 전부 다시 받아 집계합니다';
            const x = dlEl('span', 'x', '✕'); x.dataset.act = 'close';
            t.append(rf, x);
            head.appendChild(t);
            let sub = have.length ? have[0].slice(5).replace('-', '/') + ' ~ ' + have[have.length - 1].slice(5).replace('-', '/') + ' · ' + have.length + '일치 · 총 ' + grand + '건' : '';
            let warn = false;
            if (state && state.phase === 'loading') sub += (sub ? ' · ' : '') + '집계 중… ' + state.done + '/' + state.total;
            else if (state && state.phase === 'fail') { sub = '날짜 목록을 불러오지 못했습니다.'; warn = true; }
            else if (state && state.failed) { sub += ' · ⚠ ' + state.failed + '일 불러오지 못함 (열 때 다시 시도)'; warn = true; }
            head.appendChild(dlEl('div', 'bb-ds-sub' + (warn ? ' warn' : ''), sub || ' '));

            const card = (cls, l, v, u, s) => { const e = dlEl('div', 'bb-ds-card ' + cls); e.appendChild(dlEl('div', 'l', l)); const vv = dlEl('div', 'v', v); if (u) vv.appendChild(dlEl('small', '', u)); e.appendChild(vv); e.appendChild(dlEl('div', 's', s)); return e; };
            const ratio = avg('wd') > 0 ? avg('we') / avg('wd') : null;
            const cards = dlEl('div', 'bb-ds-cards');
            cards.append(
                card('wd', '주중 (월~목)', String(g.wd.total), '건', g.wd.days + '일 · 일평균 ' + dsRound(avg('wd')) + '건'),
                card('we', '주말 (금~일)', String(g.we.total), '건', g.we.days + '일 · 일평균 ' + dsRound(avg('we')) + '건'),
                card('', '일평균 비교', ratio == null ? '-' : '×' + ratio.toFixed(2), '', ratio == null ? '비교할 데이터 없음' : ratio >= 1 ? '주말이 주중보다 ' + Math.round((ratio - 1) * 100) + '% 많음' : '주말이 주중보다 ' + Math.round((1 - ratio) * 100) + '% 적음')
            );

            // 시간대별 (선택한 사이트가 있으면 그 사이트만)
            const sel = _dsSite ? A.sites.find(s => s.name === _dsSite) : null;
            if (_dsSite && !sel) _dsSite = null;
            const hrs = sel ? sel.hrs : A.all;
            const val = (k, h) => (_dsMode === 'avg' ? (g[k].days ? hrs[k][h] / g[k].days : 0) : hrs[k][h]);
            let max = 0; DLS_HOURS.forEach(h => { max = Math.max(max, val('wd', h), val('we', h)); });
            const ch = dlEl('div', 'bb-ds-ch');
            const chh = dlEl('div', 'bb-ds-chh');
            chh.appendChild(dlEl('span', '', '시간대별 ' + (_dsMode === 'avg' ? '일평균' : '누적') + ' · ' + (sel ? sel.name : '전체')));
            const lg1 = dlEl('span', 'lg'), lg2 = dlEl('span', 'lg');
            const i1 = dlEl('i'); i1.style.background = '#5b8fd1'; const i2 = dlEl('i'); i2.style.background = '#f08a4b';
            lg1.append(i1, '주중'); lg2.append(i2, '주말');
            const tg = dlEl('span', 'tg');
            [['avg', '일평균'], ['sum', '누적']].forEach(([k, l]) => { const c = dlEl('button', 'bb-ds-chip' + (_dsMode === k ? ' on' : ''), l); c.dataset.mode = k; c.type = 'button'; tg.appendChild(c); });
            chh.append(lg1, lg2, tg);
            const bars = dlEl('div', 'bb-ds-bars'), hl = dlEl('div', 'bb-ds-hl');
            DLS_HOURS.forEach(h => {
                const col = dlEl('div', 'bb-ds-hc');
                ['wd', 'we'].forEach(k => {
                    const b = dlEl('i', k), v = val(k, h);
                    b.style.height = max > 0 ? Math.max(v > 0 ? 2 : 0, Math.round(v / max * 100)) + '%' : '0';
                    b.title = String(h).padStart(2, '0') + '시 · ' + (k === 'wd' ? '주중 ' : '주말 ') + (_dsMode === 'avg' ? dsRound(v) + '건/일' : v + '건');
                    col.appendChild(b);
                });
                bars.appendChild(col);
                hl.appendChild(dlEl('span', '', String(h).padStart(2, '0')));
            });
            ch.append(chh, bars, hl);

            // 사이트별 표
            const wdAvg = s => g.wd.days ? s.wd / g.wd.days : 0, weAvg = s => g.we.days ? s.we / g.we.days : 0;
            const durOf = s => s.dcnt > 0 ? s.dsum / s.dcnt : -1;
            const key = { total: s => s.wd + s.we, wd: wdAvg, we: weAvg, dur: durOf }[_dsSort.k];
            const rows = A.sites.slice().sort((a, b) => _dsSort.k === 'name'
                ? _dsSort.dir * a.name.localeCompare(b.name, 'ko')
                : (key(a) - key(b)) * _dsSort.dir || (b.wd + b.we) - (a.wd + a.we) || a.name.localeCompare(b.name, 'ko'));
            const th = dlEl('div', 'bb-ds-th');
            [['#', ''], ['사이트', 'name'], ['누적', 'total'], ['주중 일평균', 'wd'], ['주말 일평균', 'we'], ['평균 소요시간', 'dur']].forEach(([lb, k]) => {
                const sp = dlEl('span', k && _dsSort.k === k ? 'cur' : '', lb + (k && _dsSort.k === k ? (_dsSort.dir < 0 ? ' ▼' : ' ▲') : ''));
                if (k) { sp.dataset.sort = k; sp.title = '눌러서 정렬 (다시 누르면 오름/내림차순 전환)'; }
                th.appendChild(sp);
            });
            const body = dlEl('div', 'bb-ds-body');
            if (!rows.length) {
                body.appendChild(dlEl('div', 'bb-ds-msg', state && state.phase === 'loading' ? '불러오는 중…' : state && state.phase === 'fail' ? '다시 열어 주세요.' : '집계할 배달 기록이 없습니다.'));
            } else {
                const mx = Math.max(1, ...rows.map(s => s.wd + s.we));
                rows.forEach((s, i) => {
                    const tot = s.wd + s.we;
                    const row = dlEl('div', 'bb-ds-row' + (_dsSort.k === 'total' && _dsSort.dir < 0 && i < 3 ? ' top' : '') + (_dsSite === s.name ? ' sel' : ''));
                    row.dataset.site = s.name;
                    row.title = s.name + ' — 클릭: 이 사이트만 시간대별 그래프로 보기 (다시 클릭하면 해제)';
                    row.appendChild(dlEl('div', 'bb-ds-rk', String(i + 1)));
                    const nm = dlEl('div', 'bb-ds-nm'); nm.appendChild(dlEl('div', 'n', s.name));
                    const bar = dlEl('div', 'bb-ds-bar'), f = dlEl('i'); f.style.width = Math.round(tot / mx * 100) + '%'; bar.appendChild(f); nm.appendChild(bar);
                    row.appendChild(nm);
                    const c = dlEl('div', 'bb-ds-c', String(tot)); c.appendChild(dlEl('small', '', '건')); row.appendChild(c);
                    row.appendChild(dlEl('div', 'bb-ds-a', g.wd.days ? dsRound(wdAvg(s)) : '-'));
                    row.appendChild(dlEl('div', 'bb-ds-a', g.we.days ? dsRound(weAvg(s)) : '-'));
                    const dur = dlEl('div', 'bb-ds-a', s.dcnt > 0 ? attDurHM(s.dsum / s.dcnt) : '-');
                    dur.title = s.dcnt > 0 ? '배달 1건당 평균 소요시간 (소요시간이 기록된 ' + s.dcnt + '건 기준)' : '소요시간 기록이 없음';
                    row.appendChild(dur);
                    body.appendChild(row);
                });
            }
            const ft = dlEl('div', 'bb-ds-ft', '건수 = 완료된 배달만 (진행 중·확인 중 제외) · 요일은 근무일(07시 기준) 기준 · 주중 = 월~목, 주말 = 금~일 · 일평균 = 건수 ÷ 해당 요일군 일수 · 평균 소요시간 = 배달 1건당 소요시간 평균(기록된 건만) · 시간대는 기체 배정 시각 기준' + (A.unk ? ' · 시각 미상 ' + A.unk + '건은 그래프에서 제외' : ''));
            const keepEl = dsPop.querySelector('.bb-ds-body'), keep = keepEl ? keepEl.scrollTop : 0;
            dsPop.replaceChildren(head, cards, ch, th, body, ft);
            body.scrollTop = keep;
        }

        function dsPlace() {
            const p = document.getElementById('bb-dlog-panel'); if (!p) return;
            const br = p.getBoundingClientRect(), w = dsPop.offsetWidth;
            let left = br.right + 10;   // [admin] 그리드가 왼쪽 절반에 있으므로 팝업은 오른쪽 우선
            if (left + w > window.innerWidth - 8) left = br.left - w - 10;
            dsPop.style.left = Math.max(8, left) + 'px';
            dsPop.style.top = Math.max(8, br.top) + 'px';
            dsPop.style.height = Math.min(Math.max(br.height, 600), window.innerHeight - 16) + 'px';
        }
        function dsClose() {
            _dsOpen = false; _dsSeq++;   // 진행 중이던 집계는 결과를 버림
            dsPop.classList.remove('open');
            dsBtn.classList.remove('on');
        }
        const DLS_FRESH_MS = 5 * 60 * 1000;   // 마지막 전체 집계가 이 시간 이내면 네트워크 생략
        async function dsLoad(force) {
            const seq = ++_dsSeq;
            const store = force ? { v: 2, days: {}, at: 0 } : dsLoadStore();
            _dsView = { dates: Object.keys(store.days).sort(), days: store.days, state: { phase: 'loading', done: 0, total: 0, failed: 0 } };   // 저장분 먼저 표시
            dsRender();
            if (!force && store.at && Date.now() - store.at < DLS_FRESH_MS) {   // 방금 집계한 저장분 → 바로 완료 표시
                _dsView.state = { phase: 'done', done: 0, total: 0, failed: 0 };
                dsRender();
                return;
            }
            let dates;
            try {
                const dd = await attFetchJson(DL_API + '?view=dates');
                if (!dd || dd.ok !== true || !Array.isArray(dd.dates)) throw new Error('데이터 형식 오류');
                dates = dd.dates.filter(dsIsYmd).sort().slice(-DLS_MAX_DAYS);
            } catch (e) {
                console.warn('[BB] 배달 통계 날짜 목록 실패:', e && e.message);
                if (seq === _dsSeq) { _dsView.state = { phase: seq === _dsSeq ? 'fail' : '' }; dsRender(); }
                return;
            }
            if (seq !== _dsSeq) return;
            Object.keys(store.days).forEach(d => { if (!dates.includes(d)) delete store.days[d]; });   // 서버에서 사라진 날짜는 버림
            const cut = dsShift(dlOpDate(), -(DLS_REFETCH_DAYS - 1));   // 오늘(+어제 여유)만 다시 받음
            const todo = dates.filter(d => !store.days[d] || d >= cut);
            console.log('[BB] 배달 통계: 받을 날짜', todo.length, '/', dates.length, todo.slice(0, 5));
            const st = { phase: 'loading', done: 0, total: todo.length, failed: 0 };
            _dsView = { dates, days: store.days, state: st };
            dsRender();
            let idx = 0, sinceSave = 0;
            const worker = async () => {
                while (idx < todo.length) {
                    if (seq !== _dsSeq) return;
                    const d = todo[idx++];
                    try {
                        const j = await attFetchJson(DL_API + '?view=day&date=' + d);
                        if (j && j._404) delete store.days[d];
                        else if (!j || j.ok !== true) throw new Error('데이터 형식 오류');
                        else { store.days[d] = dsCompact(j); try { dpIngest(d, j); } catch (e2) { /* 개인 통계 저장분 채우기 실패는 무시 */ } }   // 같은 하루치로 개인 통계 저장분도 채움 (같은 날짜를 두 번 받지 않도록)
                    } catch (e) { st.failed++; }   // 실패한 날은 저장하지 않음 (예전 저장분이 있으면 그대로 유지)
                    st.done++;
                    if (++sinceSave >= 10) { sinceSave = 0; dsSaveStore(store); }   // 중간 저장
                    if (seq === _dsSeq && (st.done % 3 === 0 || st.done === st.total)) dsRender();
                }
            };
            await Promise.all(Array.from({ length: Math.min(DLS_CONC, todo.length) }, worker));
            if (seq !== _dsSeq) { dsSaveStore(store); return; }   // 중단돼도 받은 분 저장 (at 은 갱신하지 않음)
            store.at = Date.now();
            dsSaveStore(store);
            _dsView.dates = Object.keys(store.days).sort();
            st.phase = 'done';
            dsRender();
        }
        function dsOpen() {
            if (_dsOpen) { dsClose(); return; }
            if (typeof dlCloseCal === 'function') dlCloseCal();
            try { dpClose(); } catch (e) { /* 개인 통계와 동시에 열지 않음 */ }
            _dsOpen = true; _dsSite = null;
            dsBtn.classList.add('on');
            dsPop.classList.add('open');
            dsPlace();
            dsLoad(false);
            dsPlace();
        }
        window.__bbDlSpClose = dsClose;   // 보드를 닫을 때 같이 닫음 (closeBoard 에서 호출)
        dsBtn.addEventListener('click', dlsSafe(() => dsOpen()));
        dsPop.addEventListener('click', dlsSafe(e => {
            const so = e.target.closest('[data-sort]');
            if (so) { const k = so.dataset.sort; _dsSort = _dsSort.k === k ? { k, dir: -_dsSort.dir } : { k, dir: k === 'name' ? 1 : -1 }; dsRender(); return; }
            const md = e.target.closest('[data-mode]');
            if (md) { _dsMode = md.dataset.mode === 'sum' ? 'sum' : 'avg'; dsRender(); return; }
            const a = e.target.closest('[data-act]');
            if (a) { if (a.dataset.act === 'close') dsClose(); else if (a.dataset.act === 'refresh') dsLoad(true); return; }
            const row = e.target.closest('.bb-ds-row');
            if (row) { _dsSite = _dsSite === row.dataset.site ? null : row.dataset.site; dsRender(); }
        }));
        document.addEventListener('click', dlsSafe(e => {   // 바깥 클릭 → 닫기
            if (_dsOpen && !e.target.closest('#bb-ds') && !e.target.closest('#bb-dl-stats-btn')) dsClose();
        }), true);
        document.addEventListener('keydown', dlsSafe(e => { if (e.key === 'Escape' && _dsOpen) dsClose(); }));
        window.addEventListener('resize', dlsSafe(() => { if (_dsOpen) dsPlace(); }));

        /* ───────── 개인 통계: 배달자(수행자)별 · 사이트별 · 전체 내역 ─────────
           · 로직은 delivery_stats.html 을 그대로 옮김: 완료된 배달만 · 배달자 = 슬랙 기록상 수행자(인계 경로는 내역에 표시) · 시각 = 기체 배정 시각(없으면 주문 접수 시각)
             · 00~06시 건은 달력 날짜로 다음 날짜 표시 · 시간대 칸은 07시→다음날 06시 순서 · 같은 날 같은 주문번호 중복은 한 번만 셈
           · 저장(localStorage bbDlPersonV1:날짜): 날짜별 하루치 JSON 을 사전(사이트·사람 이름 표) + 배열로 압축해 날짜마다 따로 저장.
             '확정(final)'된 날은 다시 받지 않음 · 오늘(확정 전)만 열 때마다 다시 받음 · 서버에서 사라진 날짜는 같이 버림 · 용량 부족이면 오래된 날짜부터 비움
           · 누적 통계(사이트별)와 같은 하루치 응답을 쓰므로, 한쪽이 받은 날짜는 다른 쪽 저장분에도 같이 채워 같은 날짜를 두 번 받지 않음 */
        try {
        const DLP_PFX = 'bbDlPersonV1:';
        const DLP_DOW = ['일', '월', '화', '수', '목', '금', '토'];

        const dpSt = document.createElement('style');
        dpSt.id = 'bb-dp-style';
        dpSt.textContent = `
        #bb-dl-person-btn { background:#dbe8fb; border-color:#9dbcea; color:#1e3a6e; }
        #bb-dl-person-btn:hover { background:#c9dcf7; border-color:#7fa7df; }
        #bb-dl-person-btn.on { background:#aac8f1; border-color:#6a98d6; }
        #bb #bb-dlog-panel #bb-dl-person-btn { grid-column:1; grid-row:1 / 3; align-self:stretch; height:auto; padding:0 6px; margin-left:0; }
        #bb-dp {
            --bg:#f2e4c4; --sur:#f8f3e6; --sur2:#efe6d2; --bd:#cabf9d; --bd2:#b3a687; --tx:#2b2418; --mu:#7a6f5c; --bl:#3b82f6;
            display:none; position:fixed; width:780px; max-width:96vw; flex-direction:column; color:var(--tx); font-family:'Paperlogy','Lato',-apple-system,sans-serif;
            border:3px solid transparent; border-radius:14px;
            transform:scale(var(--bb-pop-zoom,1)); transform-origin:center center;
            background-image:linear-gradient(var(--sur),var(--sur)), linear-gradient(135deg, #b9d3f7, #2563eb);
            background-origin:border-box; background-clip:padding-box,border-box;
            box-shadow:0 18px 46px rgba(0,0,0,.45); z-index:99999998; box-sizing:border-box; overflow:hidden;
        }
        #bb-dp * { box-sizing:border-box; }
        #bb-dp.open { display:flex; }
        .bb-dp-flt { flex:0 0 auto; display:flex; flex-wrap:wrap; align-items:center; gap:6px 12px; padding:2px 16px 8px; font-size:calc(13.5px * var(--bb-ts, 1)); color:var(--mu); }
        .bb-dp-flt label { display:inline-flex; align-items:center; gap:5px; }
        .bb-dp-in { height:26px; padding:0 7px; border:1.5px solid var(--bd2); border-radius:7px; background:var(--sur2); color:var(--tx); font-family:inherit; font-size:calc(13.5px * var(--bb-ts, 1)); }
        .bb-dp-kpi { flex:0 0 auto; display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:6px; padding:2px 16px 8px; }
        .bb-dp-kpi .bb-ds-card .v { font-size:calc(16.5px * var(--bb-ts, 1)); overflow:hidden; text-overflow:ellipsis; }
        .bb-dp-kpi .bb-ds-card .s { white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
        .bb-dp-tabs { flex:0 0 auto; display:flex; gap:4px; padding:6px 16px; border-top:1px solid var(--bd); }
        .bb-dp-th, .bb-dp-row { display:grid; grid-template-columns:var(--cols); gap:10px; align-items:center; padding:0 16px; }
        .bb-dp-th { flex:0 0 auto; font-size:calc(13px * var(--bb-ts, 1)); color:var(--mu); padding-top:5px; padding-bottom:5px; border-top:1px solid var(--bd); border-bottom:1px solid var(--bd); background:var(--sur2); }
        .bb-dp-th .n, .bb-dp-row .n { text-align:right; }
        .bb-dp-th span { white-space:nowrap; }
        .bb-dp-row.unk { background:#d3d1cb; color:#44423d; border-top:2px solid #8f8c84; }
        .bb-dp-row.unk:hover { background:#c9c7c0; }
        .bb-dp-row.unk .c, .bb-dp-row.unk .rk { color:#44423d; }
        .bb-dp-row.unk .bar i { background:#6b6963; }
        .bb-dp-body { flex:1 1 auto; min-height:0; overflow-y:auto; }
        .bb-dp-row { padding-top:6px; padding-bottom:6px; border-bottom:1px solid var(--bd); font-size:calc(14.5px * var(--bb-ts, 1)); font-variant-numeric:tabular-nums; }
        .bb-dp-row.click { cursor:pointer; }
        .bb-dp-row.click:hover { background:rgba(0,0,0,.035); }
        .bb-dp-row.sel { background:#d6f5e3; }
        .bb-dp-row .nw { white-space:nowrap; }
        .bb-dp-row .ell { min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
        .bb-dp-row .rk { font-size:calc(15px * var(--bb-ts, 1)); font-weight:900; color:var(--mu); text-align:center; }
        .bb-dp-row.top .rk { color:#c2410c; }
        .bb-dp-row .nm .nn { font-size:calc(15.5px * var(--bb-ts, 1)); font-weight:800; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
        .bb-dp-row .bar { height:5px; margin-top:4px; border-radius:3px; background:rgba(0,0,0,.07); overflow:hidden; }
        .bb-dp-row .bar i { display:block; height:100%; background:#22a05a; border-radius:3px; }
        .bb-dp-row .c { font-size:calc(18px * var(--bb-ts, 1)); font-weight:900; color:#14532d; }
        .bb-dp-row .c small { margin-left:2px; font-size:calc(13px * var(--bb-ts, 1)); color:var(--mu); font-weight:700; }
        .bb-dp-chips { display:flex; flex-wrap:wrap; gap:3px; min-width:0; }
        .bb-dp-chip { font-size:calc(12.5px * var(--bb-ts, 1)); background:var(--sur2); border:1px solid var(--bd); border-radius:999px; padding:0 8px; white-space:nowrap; }
        .bb-dp-strip { display:grid; grid-template-columns:repeat(24,minmax(0,1fr)); gap:2px; min-width:0; }
        .bb-dp-strip span { height:16px; border-radius:3px; background:rgba(0,0,0,.08); }
        .bb-dp-strip span.h { background:rgba(240,138,75,var(--a)); }
        .bb-dp-stl { display:grid; grid-template-columns:repeat(24,minmax(0,1fr)); gap:2px; font-size:calc(11px * var(--bb-ts, 1)); color:var(--mu); text-align:center; }
        .bb-dp-det { padding:8px 16px 10px; background:var(--sur2); border-bottom:1px solid var(--bd); display:flex; flex-direction:column; gap:10px; }
        .bb-dp-det h4 { margin:0 0 4px; font-size:calc(14px * var(--bb-ts, 1)); font-weight:800; }
        .bb-dp-dg { display:grid; grid-template-columns:104px minmax(0,1fr); gap:4px 10px; font-size:calc(14px * var(--bb-ts, 1)); }
        .bb-dp-dg .d { font-weight:800; color:#c2410c; }
        .bb-dp-dg .it { display:flex; flex-wrap:wrap; gap:3px 14px; }
        .bb-dp-dg .it b { font-variant-numeric:tabular-nums; margin-right:4px; }
        .bb-dp-dg .it i { font-style:normal; color:var(--mu); margin-left:4px; }
        .bb-dp-more { margin:8px 16px; height:26px; padding:0 12px; border-radius:999px; border:1.5px solid var(--bd2); background:transparent; color:var(--tx); font-family:inherit; font-size:calc(13.5px * var(--bb-ts, 1)); cursor:pointer; }
        `;
        document.head.appendChild(dpSt);

        // 제목 줄 좌측 버튼 (우측 '누적 통계' 와 같은 두 줄 라벨)
        const dpBtn = dlEl('button', 'bb-mm-nav');
        dpBtn.innerHTML = '<span class="tx"><span class="l1">개인</span><span class="l2">통계</span></span>';
        dpBtn.id = 'bb-dl-person-btn'; dpBtn.type = 'button'; dpBtn.title = '배달자별 배달 건수 · 사이트별 · 전체 내역 (최근 기록)';
        if (dsHd) dsHd.appendChild(dpBtn);

        const dpPop = dlEl('div'); dpPop.id = 'bb-dp';
        document.body.appendChild(dpPop);

        let _dpOpen = false, _dpSeq = 0, _dpAt = 0, _dpTab = 'p', _dpKey = null, _dpLimit = 200;
        const DP_BASE = '2026-11-20', DP_ALL = '2026-09-27';   // 기본 시작 기준일 = 충남대 야간 배달 집계 시작일 (배달 로그 자체는 09/27부터 수집)
        let _dpScope = 'base', _dpAtAll = false;   // 'base' = 11/20부터만 받음 · 'all' = 수집된 전체 (한 번 받으면 저장되어 다시 받지 않음)
        let _dpDays = {}, _dpRows = [], _dpState = null;

        // ── 하루치 응답 → 압축 ──
        function dpTimeMin(r) {   // 기체 배정 시각 → 접수 시각 → 슬랙 타임스탬프 순 (분 단위, 모르면 -1)
            for (const s of [r.assignedAt, r.receivedAt]) {
                const m = /(\d{1,2}):(\d{2})/.exec(String(s || ''));
                if (m && +m[1] < 24) return +m[1] * 60 + +m[2];
            }
            for (const t of [r.assignedTs, r.threadTs]) {
                const f = parseFloat(t);
                if (f > 0) { const d = new Date(f * 1000 + 9 * 3600 * 1000); return d.getUTCHours() * 60 + d.getUTCMinutes(); }
            }
            return -1;
        }
        function dpCompact(d, date) {   // { v:1, f:확정 여부, s:[사이트], p:[사람], r:[[분, 사이트idx, 기체, 사람idx, 인계경로('A>B'), 주문번호, 소요초]] }
            const S = [], P = [], sm = new Map(), pm = new Map(), R = [], seen = new Set();
            const idx = (arr, m, v) => { let i = m.get(v); if (i === undefined) { i = arr.length; arr.push(v); m.set(v, i); } return i; };
            (Array.isArray(d.deliveries) ? d.deliveries : []).forEach(r => {
                if (!r || typeof r !== 'object') return;
                if (r.orderNo) { const k = String(r.orderNo); if (seen.has(k)) return; seen.add(k); }
                const sr = String(r.site || '').trim(), b = String(r.robot || '').trim();
                const robot = !b ? '' : (sr && b.startsWith(sr)) ? (b.slice(sr.length).replace(/^[\s\-·]+/, '') || b) : b;
                const chain = [];
                if (typeof r.proxyBy === 'string' && r.proxyBy.trim()) chain.push(r.proxyBy.trim());
                if (Array.isArray(r.handoverFrom)) chain.push(...r.handoverFrom.map(x => String(x)));
                const who = (r.performer && String(r.performer).trim()) || '미확인';
                const du = Number(r.durationSec);
                R.push([dpTimeMin(r), idx(S, sm, dsSite(r)), robot, idx(P, pm, who), chain.join('>'), r.orderNo ? String(r.orderNo) : '', (Number.isFinite(du) && du > 0 && du <= 86400) ? Math.round(du) : 0]);
            });
            const fin = d.state === 'final' || (d.state == null && date < dsShift(dlOpDate(), -1));   // state 가 없는 응답이면 어제 이전 날짜는 확정으로 본다
            return { v: 1, f: fin ? 1 : 0, s: S, p: P, r: R };
        }

        // ── 저장 (날짜마다 따로) ──
        function dpStoredDates() {
            const out = [];
            try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i) || ''; if (k.startsWith(DLP_PFX)) { const d = k.slice(DLP_PFX.length); if (dsIsYmd(d)) out.push(d); } } } catch (e) { /* 무시 */ }
            return out.sort();
        }
        function dpLoadDay(date) {   // 저장값은 읽을 때마다 형식 검증 — 이상하면 버림
            try {
                const o = JSON.parse(localStorage.getItem(DLP_PFX + date) || 'null');
                if (!o || o.v !== 1 || !Array.isArray(o.s) || !Array.isArray(o.p) || !Array.isArray(o.r)) return null;
                if (!o.r.every(a => Array.isArray(a) && a.length === 7)) return null;
                return o;
            } catch (e) { return null; }
        }
        function dpSaveDay(date, o) {
            const k = DLP_PFX + date, v = JSON.stringify(o);
            try { localStorage.setItem(k, v); return true; } catch (e) { /* 용량 부족 → 가장 오래된 저장일부터 비우며 재시도 */ }
            const olds = dpStoredDates().filter(d => d !== date);
            for (let i = 0; i < olds.length && i < 12; i++) {
                try { localStorage.removeItem(DLP_PFX + olds[i]); } catch (e) { /* 무시 */ }
                try { localStorage.setItem(k, v); return true; } catch (e) { /* 계속 */ }
            }
            return false;   // 저장 못 해도 이번 화면에는 지장 없음 (메모리에는 있음)
        }
        function dpIngest(date, j) {   // 누적 통계가 받은 하루치를 개인 통계 저장분에도 채움
            try { const o = dpCompact(j, date); dpSaveDay(date, o); if (_dpDays[date]) _dpDays[date] = o; } catch (e) { /* 무시 */ }
        }
        function dsMergeSite(add) {   // 개인 통계가 받은 하루치를 누적 통계(사이트별) 저장분에도 채움 (그쪽 집계 시각 at 은 건드리지 않음)
            const ks = Object.keys(add); if (!ks.length) return;
            try { const s = dsLoadStore(); ks.forEach(d => { s.days[d] = add[d]; }); dsSaveStore(s); } catch (e) { /* 무시 */ }
        }

        // ── 불러오기 ──
        async function dpLoad(force) {
            const seq = ++_dpSeq;
            if (force) {   // 지금 보는 범위(11/20부터 또는 전체)의 저장분만 버리고 다시 받음 — 범위 밖 저장분은 유지
                dpStoredDates().forEach(d => { if (_dpScope === 'all' || d >= DP_BASE) { try { localStorage.removeItem(DLP_PFX + d); } catch (e) { /* 무시 */ } delete _dpDays[d]; } });
                _dpAt = 0; _dpAtAll = false;
            }
            else dpStoredDates().forEach(d => { if (!_dpDays[d]) { const o = dpLoadDay(d); if (o) _dpDays[d] = o; else { try { localStorage.removeItem(DLP_PFX + d); } catch (e) { /* 무시 */ } } } });
            _dpState = { phase: 'loading', done: 0, total: 0, failed: 0 };
            dpRebuild();   // 저장분 먼저 표시
            if (!force && _dpAt && Date.now() - _dpAt < 60000 && (_dpAtAll || _dpScope === 'base')) { _dpState = { phase: 'done', done: 0, total: 0, failed: 0 }; dpRender(); return; }   // 방금 확인했으면 네트워크 생략
            let dates;
            try {
                const dd = await attFetchJson(DL_API + '?view=dates');
                if (!dd || dd.ok !== true || !Array.isArray(dd.dates)) throw new Error('데이터 형식 오류');
                dates = dd.dates.filter(dsIsYmd).sort().slice(-DLS_MAX_DAYS);
            } catch (e) {
                console.warn('[BB] 개인 통계 날짜 목록 실패:', e && e.message);
                if (seq === _dpSeq) { _dpState = { phase: 'fail', done: 0, total: 0, failed: 0 }; dpRender(); }
                return;
            }
            if (seq !== _dpSeq) return;
            // ?view=dates 는 최근 두 달 정도만 알려 줌 → 그보다 이전 날짜는 목록과 상관없이 날짜를 직접 조회한다.
            //  · 목록의 첫 날짜 이후에 목록에 없는 날은 '기록 없는 날'로 보고 요청하지 않음 · 그 이전 날짜는 요청해서, 없으면 '없음'으로 저장해 두어 다시 묻지 않음 · 오늘·어제는 늘 확인
            const today = dlOpDate(), yest = dsShift(today, -1), first = dates[0] || null, lset = new Set(dates), from = _dpScope === 'all' ? DP_ALL : DP_BASE, want = [];
            for (let d = from; d <= today; d = dsShift(d, 1)) { if (d !== today && d !== yest && first && d >= first && !lset.has(d)) continue; want.push(d); }
            if (_dpScope === 'all') dates.forEach(d => { if (d < from) want.push(d); });
            want.sort();
            Object.keys(_dpDays).forEach(d => { if (first && d >= first && d < yest && !lset.has(d)) { delete _dpDays[d]; try { localStorage.removeItem(DLP_PFX + d); } catch (e) { /* 무시 */ } } });   // 서버에서 사라진 날짜는 버림 (목록이 덮는 구간만)
            const todo = want.filter(d => !(_dpDays[d] && _dpDays[d].f));   // 확정된 날은 다시 받지 않음
            const st = { phase: 'loading', done: 0, total: todo.length, failed: 0 };
            _dpState = st; dpRebuild();
            const siteAdd = {};
            let idx = 0;
            const worker = async () => {
                while (idx < todo.length) {
                    if (seq !== _dpSeq) return;
                    const d = todo[idx++];
                    try {
                        const j = await attFetchJson(DL_API + '?view=day&date=' + d);
                        if (j && j._404) {
                            if (d < yest) { const o = { v: 1, f: 1, s: [], p: [], r: [] }; _dpDays[d] = o; dpSaveDay(d, o); }   // 기록 없는 지난 날 = '없음'으로 저장해 다시 묻지 않음
                            else { delete _dpDays[d]; try { localStorage.removeItem(DLP_PFX + d); } catch (e) { /* 무시 */ } }
                        }
                        else if (!j || j.ok !== true) throw new Error('데이터 형식 오류');
                        else { const o = dpCompact(j, d); if (!o.r.length && d < yest && j.state !== 'draft') o.f = 1; _dpDays[d] = o; dpSaveDay(d, o); siteAdd[d] = dsCompact(j); }
                    } catch (e) { st.failed++; }   // 실패한 날은 저장하지 않음 (예전 저장분이 있으면 그대로 유지)
                    st.done++;
                    if (seq === _dpSeq && (st.done % 3 === 0 || st.done === st.total)) dpRebuild();
                }
            };
            await Promise.all(Array.from({ length: Math.min(DLS_CONC, todo.length) }, worker));
            dsMergeSite(siteAdd);
            if (seq !== _dpSeq) return;
            if (!st.failed) { _dpAt = Date.now(); _dpAtAll = _dpScope === 'all'; }
            st.phase = 'done';
            dpRebuild();
        }

        // ── 화면 뼈대 (필터·탭은 한 번만 만들고, 지표·표만 다시 그림 — 입력 중 포커스가 풀리지 않도록) ──
        const dpHead = dlEl('div', 'bb-ds-h'), dpT = dlEl('div', 'bb-ds-t');
        dpT.appendChild(dlEl('b', '', '개인 통계 (배달자별)'));
        const dpRf = dlEl('span', 'rf', '새로 집계'); dpRf.dataset.act = 'refresh'; dpRf.title = '저장해 둔 날짜별 기록을 버리고 전부 다시 받아 집계합니다';
        const dpX = dlEl('span', 'x', '✕'); dpX.dataset.act = 'close';
        const dpNote = dlEl('span', 'note', '* 배달 현황은 09/27부터 수집되었으나,\n충남대 야간 배달 집계 시작일 기준으로 기본 표기함');
        dpT.append(dpRf, dpNote, dpX);
        const dpSub = dlEl('div', 'bb-ds-sub', ' ');
        dpHead.append(dpT, dpSub);

        const dpFrom = dlEl('input', 'bb-dp-in'), dpTo = dlEl('input', 'bb-dp-in'), dpWho = dlEl('select', 'bb-dp-in');
        dpFrom.type = 'date'; dpTo.type = 'date';
        const dpLab = (t, ...els) => { const l = dlEl('label'); l.append(t, ...els); return l; };
        const dpFlt = dlEl('div', 'bb-dp-flt');
        dpFlt.append(dpLab('기간 ', dpFrom, ' ~ ', dpTo), dpLab('배달자 ', dpWho));
        const rg = dlEl('span', 'bb-dp-chips');
        [['b', DP_BASE.slice(5).replace('-', '/') + '부터'], ['a', '전체']].forEach(([k, l]) => { const c = dlEl('button', 'bb-ds-chip', l); c.type = 'button'; c.dataset.range = k; rg.appendChild(c); });
        dpFlt.appendChild(rg);

        const dpKpi = dlEl('div', 'bb-dp-kpi');
        const dpTabs = dlEl('div', 'bb-dp-tabs');
        [['p', '배달자별'], ['s', '사이트별'], ['a', '전체 내역']].forEach(([k, l]) => { const c = dlEl('button', 'bb-ds-chip' + (k === _dpTab ? ' on' : ''), l); c.type = 'button'; c.dataset.tab = k; dpTabs.appendChild(c); });
        const dpTh = dlEl('div'), dpBody = dlEl('div', 'bb-dp-body');
        const dpFt = dlEl('div', 'bb-ds-ft', '건수 = 완료된 배달만(진행 중·확인 중 제외) · 배달자 = 슬랙 기록상 수행자(인계가 있었으면 최종 수행자 기준, 내역에는 인계 경로도 표시) · 시각 = 기체 배정 시각(없으면 주문 접수 시각) · 근무일은 07시 기준이라 00~06시 건은 다음 날짜로 표시 · 시간대 칸은 07시부터 다음날 06시 순서 · 확정된 날짜는 이 브라우저에 저장해 다시 받지 않음 · 관리자·퇴사자는 제외');
        dpPop.append(dpHead, dpFlt, dpKpi, dpTabs, dpTh, dpBody, dpFt);

        // ── 데이터 정리 ──
        // 제외 대상 = 관리자(BBADM) + 퇴사자(상단 BB_RESIGNED 목록에 있고 퇴사일이 지난 사람 — 뱃지 단계든 가림 단계든 모두). 퇴사자를 목록에 추가하면 여기도 자동으로 빠짐
        const dpExcl = n => { const t = String(n == null ? '' : n); return BBADM.hidden(t) || Object.keys(BB_RESIGNED).some(k => t.includes(k) && BBRESIGN.state(k) > 0); };
        function dpBuildRows() {
            const rows = [];
            Object.keys(_dpDays).sort().forEach(date => {
                const D = _dpDays[date];
                D.r.forEach(a => {
                    if (dpExcl(D.p[a[3]])) return;   // 관리자·퇴사자가 수행한 건은 개인 통계에서 뺌 (저장된 JSON 은 그대로)
                    const t = a[0], hour = t >= 0 ? Math.floor(t / 60) : -1, cal = (hour >= 0 && hour < 7) ? dsShift(date, 1) : date;
                    const time = t >= 0 ? attPad(Math.floor(t / 60)) + ':' + attPad(t % 60) : '--:--';
                    rows.push({ wd: date, cal, hour, time, key: cal + ' ' + (t >= 0 ? time : '99:99'), site: D.s[a[1]] || '(사이트 미상)', robot: a[2] || '', who: D.p[a[3]] || '미확인', chain: a[4] ? a[4].split('>').filter(n => !dpExcl(n)) : [], order: a[5] || '', dur: a[6] > 0 ? a[6] : null });
                });
            });
            return rows;
        }
        function dpRebuild() {
            _dpRows = dpBuildRows();
            const names = [...new Set(_dpRows.map(r => r.who))].sort((a, b) => a.localeCompare(b, 'ko')), cur = dpWho.value;
            dpWho.replaceChildren(); const o0 = dlEl('option', '', '전체'); o0.value = ''; dpWho.appendChild(o0);
            names.forEach(n => { const o = dlEl('option', '', n); o.value = n; dpWho.appendChild(o); });
            dpWho.value = names.includes(cur) ? cur : '';
            const ds = Object.keys(_dpDays).sort();
            if (ds.length) { dpFrom.min = dpTo.min = ds[0] < '2026-09-27' ? ds[0] : '2026-09-27'; dpFrom.max = dpTo.max = ds[ds.length - 1]; }
            dpRender();
        }
        const dpFiltered = () => { const f = dpFrom.value, t = dpTo.value, p = dpWho.value; return _dpRows.filter(r => (!f || r.wd >= f) && (!t || r.wd <= t) && (!p || r.who === p)); };
        const dpHourArr = list => { const a = new Array(24).fill(0); list.forEach(r => { if (r.hour >= 0) a[r.hour]++; }); return a; };
        const dpGroup = (list, fn) => { const m = new Map(); list.forEach(r => { const k = fn(r); if (!m.has(k)) m.set(k, []); m.get(k).push(r); }); return m; };
        const dpAvg = list => { const d = list.filter(r => r.dur != null); return d.length ? d.reduce((s, r) => s + r.dur, 0) / d.length : null; };
        const dpTop = (m, n) => [...m.entries()].sort((a, b) => b[1].length - a[1].length || String(a[0]).localeCompare(String(b[0]), 'ko')).slice(0, n);
        const dpMdw = cal => { const p = cal.split('-').map(Number); return attPad(p[1]) + '/' + attPad(p[2]) + ' (' + DLP_DOW[new Date(Date.UTC(p[0], p[1] - 1, p[2])).getUTCDay()] + ')'; };
        const dpDur = s => (s == null || !(s > 0)) ? '-' : attDurHM(Math.round(s));
        const dpChips = (pairs, n) => { const box = dlEl('div', 'bb-dp-chips'); pairs.slice(0, n).forEach(([k, v]) => box.appendChild(dlEl('span', 'bb-dp-chip', k + ' ' + v))); return box; };
        function dpStrip(arr, max) {
            const w = dlEl('div', 'bb-dp-strip'), l = dlEl('div', 'bb-dp-stl');
            DLS_HOURS.forEach(hr => {
                const n = arr[hr], s = dlEl('span', n ? 'h' : '');
                if (n) s.style.setProperty('--a', String(Math.min(1, .2 + .8 * n / max)));
                s.title = attPad(hr) + '시 ' + n + '건'; w.appendChild(s);
                l.appendChild(dlEl('span', '', hr % 3 === 1 ? String(hr) : ''));
            });
            const box = dlEl('div'); box.append(w, l); return box;
        }
        function dpThead(cols, labels) {
            const th = dlEl('div', 'bb-dp-th'); th.style.setProperty('--cols', cols);
            labels.forEach(([t, c]) => th.appendChild(dlEl('span', c || '', t)));
            return th;
        }
        function dpRowEl(cols, cls, key) {
            const tr = dlEl('div', 'bb-dp-row' + (cls ? ' ' + cls : '')); tr.style.setProperty('--cols', cols);
            if (key != null) { tr.dataset.k = key; tr.classList.add('click'); }
            return tr;
        }
        function dpDateList(list, fmt) {   // 날짜(최신 먼저) → 시각순 항목
            const g = dlEl('div', 'bb-dp-dg');
            [...dpGroup(list, r => r.cal).entries()].sort((a, b) => a[0] < b[0] ? 1 : -1).forEach(([cal, l]) => {
                g.appendChild(dlEl('div', 'd', dpMdw(cal) + ' · ' + l.length + '건'));
                const it = dlEl('div', 'it');
                l.sort((a, b) => a.key < b.key ? -1 : 1).forEach(r => { const s = dlEl('span'); s.append(dlEl('b', '', r.time), document.createTextNode(fmt(r))); const ex = fmt.extra ? fmt.extra(r) : ''; if (ex) s.appendChild(dlEl('i', '', '(' + ex + ')')); it.appendChild(s); });
                g.appendChild(it);
            });
            return g;
        }

        // ── 화면 ──
        function dpViewPeople(list) {
            const COLS = '28px minmax(0,1fr) 72px 76px 112px minmax(0,1.15fr)';
            const m = dpGroup(list, r => r.who), arr0 = [...m.entries()].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0], 'ko'));
            const arr = arr0.filter(([n]) => n !== '미확인').concat(arr0.filter(([n]) => n === '미확인'));   // 미확인은 순위에 넣지 않고 맨 아래에 따로
            const max = Math.max(1, ...arr.filter(([n]) => n !== '미확인').map(([, l]) => l.length));
            dpTh.replaceChildren(dpThead(COLS, [['#'], ['배달자'], ['건수', 'n'], ['배달한 날', 'n'], ['평균 소요', 'n'], ['자주 배달한 사이트']]));
            const frag = document.createDocumentFragment();
            arr.forEach(([name, l], i) => {
                const unk = name === '미확인', k = 'p:' + name, tr = dpRowEl(COLS, (i < 3 && !unk ? 'top' : '') + (unk ? ' unk' : '') + (_dpKey === k ? ' sel' : ''), k);
                tr.appendChild(dlEl('div', 'rk', unk ? '-' : String(i + 1)));
                const nm = dlEl('div', 'nm'); nm.appendChild(dlEl('div', 'nn', name));
                const bar = dlEl('div', 'bar'), f = dlEl('i'); f.style.width = Math.min(100, Math.round(l.length / max * 100)) + '%'; bar.appendChild(f); nm.appendChild(bar); tr.appendChild(nm);
                const c = dlEl('div', 'n c', String(l.length)); c.appendChild(dlEl('small', '', '건')); tr.appendChild(c);
                tr.appendChild(dlEl('div', 'n', new Set(l.map(r => r.wd)).size + '일'));
                tr.appendChild(dlEl('div', 'n', dpDur(dpAvg(l))));
                const sc = dlEl('div'); sc.appendChild(dpChips(dpTop(dpGroup(l, r => r.site), 3).map(([s, x]) => [s, x.length]), 3)); tr.appendChild(sc);
                frag.appendChild(tr);
                if (_dpKey === k) {
                    const d = dlEl('div', 'bb-dp-det');
                    const a = dlEl('div'); a.appendChild(dlEl('h4', '', name + ' · 시간대별 배달 (07시 시작)')); const ha = dpHourArr(l); a.appendChild(dpStrip(ha, Math.max(1, ...ha))); d.appendChild(a);
                    const b = dlEl('div'); b.appendChild(dlEl('h4', '', '사이트별')); b.appendChild(dpChips(dpTop(dpGroup(l, r => r.site), 50).map(([s, x]) => [s, x.length + '건']), 50)); d.appendChild(b);
                    const e = dlEl('div'); e.appendChild(dlEl('h4', '', '언제 어디를 배달했나 (최신 날짜 먼저)'));
                    const fmt = r => r.site + (r.robot ? ' - ' + r.robot : ''); fmt.extra = r => [r.dur ? dpDur(r.dur) : '', r.chain.length ? '인계 ' + r.chain.join('→') + '→' + r.who : ''].filter(Boolean).join(' · ');
                    e.appendChild(dpDateList(l, fmt)); d.appendChild(e);
                    frag.appendChild(d);
                }
            });
            dpBody.replaceChildren(frag);
        }
        function dpViewSites(list) {
            const COLS = '28px minmax(0,1.2fr) 60px 76px minmax(0,1.2fr) 132px';
            const m = dpGroup(list, r => r.site), arr = [...m.entries()].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0], 'ko'));
            let gmax = 1; arr.forEach(([, l]) => { gmax = Math.max(gmax, ...dpHourArr(l)); });
            dpTh.replaceChildren(dpThead(COLS, [['#'], ['사이트'], ['건수', 'n'], ['평균 소요', 'n'], ['배달자(상위)'], ['시간대 (07→06시)']]));
            const frag = document.createDocumentFragment();
            arr.forEach(([name, l], i) => {
                const k = 's:' + name, tr = dpRowEl(COLS, (i < 3 ? 'top' : '') + (_dpKey === k ? ' sel' : ''), k);
                tr.appendChild(dlEl('div', 'rk', String(i + 1)));
                const nm = dlEl('div', 'nm'); nm.appendChild(dlEl('div', 'nn', name)); tr.appendChild(nm);
                const c = dlEl('div', 'n c', String(l.length)); c.appendChild(dlEl('small', '', '건')); tr.appendChild(c);
                tr.appendChild(dlEl('div', 'n', dpDur(dpAvg(l))));
                const pc = dlEl('div'); pc.appendChild(dpChips(dpTop(dpGroup(l, r => r.who), 3).map(([p, x]) => [p, x.length]), 3)); tr.appendChild(pc);
                const sc = dlEl('div'); sc.appendChild(dpStrip(dpHourArr(l), gmax)); tr.appendChild(sc);
                frag.appendChild(tr);
                if (_dpKey === k) {
                    const d = dlEl('div', 'bb-dp-det');
                    const a = dlEl('div'); a.appendChild(dlEl('h4', '', '배달자별')); a.appendChild(dpChips(dpTop(dpGroup(l, r => r.who), 50).map(([p, x]) => [p, x.length + '건']), 50)); d.appendChild(a);
                    const b = dlEl('div'); b.appendChild(dlEl('h4', '', '언제 누가 배달했나 (최신 날짜 먼저)'));
                    const fmt = r => r.who + (r.robot ? ' · ' + r.robot : ''); fmt.extra = r => r.dur ? dpDur(r.dur) : '';
                    b.appendChild(dpDateList(l, fmt)); d.appendChild(b);
                    frag.appendChild(d);
                }
            });
            dpBody.replaceChildren(frag);
        }
        function dpViewAll(list) {
            const COLS = '90px 46px minmax(0,1.1fr) minmax(0,.8fr) minmax(0,1fr) 96px 98px';
            const arr = list.slice().sort((a, b) => a.key < b.key ? 1 : -1);
            dpTh.replaceChildren(dpThead(COLS, [['날짜'], ['시각'], ['사이트'], ['기체'], ['배달자'], ['소요', 'n'], ['주문번호']]));
            const frag = document.createDocumentFragment();
            arr.slice(0, _dpLimit).forEach(r => {
                const tr = dpRowEl(COLS, '', null);
                tr.append(dlEl('div', 'nw', dpMdw(r.cal)), dlEl('div', 'nw', r.time), dlEl('div', 'ell', r.site), dlEl('div', 'ell', r.robot || '-'),
                    dlEl('div', 'ell', r.who + (r.chain.length ? ' (인계 ' + r.chain.join('→') + ')' : '')), dlEl('div', 'n nw', dpDur(r.dur)), dlEl('div', 'ell', r.order || '-'));
                tr.children[2].title = r.site; tr.children[4].title = tr.children[4].textContent; tr.children[6].title = r.order;
                frag.appendChild(tr);
            });
            if (arr.length > _dpLimit) { const b = dlEl('button', 'bb-dp-more', '더 보기 (' + (arr.length - _dpLimit) + '건 남음)'); b.type = 'button'; b.dataset.more = '1'; frag.appendChild(b); }
            dpBody.replaceChildren(frag);
        }
        function dpRender() {
            if (!_dpOpen) return;
            const list = dpFiltered(), have = Object.keys(_dpDays).sort(), st = _dpState;
            // 머리말
            const vds = [...new Set(list.map(r => r.wd))].sort();
            let sub = vds.length ? vds[0].slice(5).replace('-', '/') + ' ~ ' + vds[vds.length - 1].slice(5).replace('-', '/') + ' · ' + vds.length + '일치 · 총 ' + list.length + '건' : '';
            let warn = false;
            if (st && st.phase === 'loading') sub += (sub ? ' · ' : '') + (st.total ? '불러오는 중… ' + st.done + '/' + st.total : '확인 중…');
            else if (st && st.phase === 'fail') { sub = (sub ? sub + ' · ' : '') + '날짜 목록을 불러오지 못했습니다' + (have.length ? ' (저장된 기록만 표시)' : '.'); warn = true; }
            else if (st && st.failed) { sub += ' · ⚠ ' + st.failed + '일 불러오지 못함 (열 때 다시 시도)'; warn = true; }
            dpSub.textContent = sub || ' '; dpSub.className = 'bb-ds-sub' + (warn ? ' warn' : '');
            // 지표
            const byP = dpGroup(list, r => r.who), real = new Map([...byP].filter(([n]) => n !== '미확인')), top1 = dpTop(real, 1)[0];
            const ds = [...new Set(list.map(r => r.wd))].sort(), av = dpAvg(list);
            const card = (cls, l, v, s) => { const e = dlEl('div', 'bb-ds-card ' + cls); e.appendChild(dlEl('div', 'l', l)); const vv = dlEl('div', 'v', v); vv.title = v; e.appendChild(vv); if (s) e.appendChild(dlEl('div', 's', s)); return e; };
            dpKpi.replaceChildren(
                card('wd', '총 완료 건수', list.length + '건', ds.length ? ds.length + '일 · 일평균 ' + dsRound(list.length / ds.length) + '건' : ''),
                card('we', '최다 배달자', top1 ? top1[0] : '-', top1 ? top1[1].length + '건' : ''),
                card('', '배달자 수', real.size + '명', ''),
                card('', '평균 배달 소요', av ? dpDur(av) : '-', '')
            );
            [...dpTabs.children].forEach(c => c.classList.toggle('on', c.dataset.tab === _dpTab));
            [...rg.children].forEach(c => { const on = c.dataset.range === 'b' ? (dpFrom.value === DP_BASE && !dpTo.value) : (!dpFrom.value && !dpTo.value); c.classList.toggle('on', !!on); });
            if (!_dpRows.length) { dpTh.replaceChildren(); dpBody.replaceChildren(dlEl('div', 'bb-ds-msg', st && st.phase === 'loading' ? '불러오는 중…' : st && st.phase === 'fail' ? '다시 열어 주세요.' : '불러온 배달 기록이 없습니다.')); return; }
            if (!list.length) { dpTh.replaceChildren(); dpBody.replaceChildren(dlEl('div', 'bb-ds-msg', '조건에 맞는 배달 기록이 없습니다.')); return; }
            const keep = dpBody.scrollTop;
            (_dpTab === 'p' ? dpViewPeople : _dpTab === 's' ? dpViewSites : dpViewAll)(list);
            dpBody.scrollTop = keep;
        }

        // ── 열기·닫기·위치 ──
        function dpPlace() {
            const p = document.getElementById('bb-dlog-panel'); if (!p) return;
            const br = p.getBoundingClientRect(), w = dpPop.offsetWidth;
            let left = br.right + 10;   // [admin] 그리드가 왼쪽 절반에 있으므로 팝업은 오른쪽 우선
            if (left + w > window.innerWidth - 8) left = br.left - w - 10;
            dpPop.style.left = Math.max(8, left) + 'px';
            dpPop.style.top = Math.max(8, br.top) + 'px';
            dpPop.style.height = Math.min(Math.max(br.height, 600), window.innerHeight - 16) + 'px';
        }
        function dpClose() {
            _dpOpen = false; _dpSeq++;   // 진행 중이던 집계는 결과를 버림
            dpPop.classList.remove('open');
            dpBtn.classList.remove('on');
        }
        function dpOpen() {
            if (_dpOpen) { dpClose(); return; }
            if (typeof dlCloseCal === 'function') dlCloseCal();
            try { dsClose(); } catch (e) { /* 무시 */ }   // 누적 통계와 동시에 열지 않음
            _dpOpen = true; _dpKey = null; _dpLimit = 200;
            _dpScope = 'base'; dpFrom.value = DP_BASE; dpTo.value = '';   // 열 때마다 기본 보기 = 11/20부터
            dpBtn.classList.add('on');
            dpPop.classList.add('open');
            dpPlace();
            dpLoad(false);
            dpPlace();
        }
        const _dpPrevClose = window.__bbDlSpClose;
        window.__bbDlSpClose = () => { try { if (_dpPrevClose) _dpPrevClose(); } catch (e) { /* 무시 */ } dpClose(); };   // 보드를 닫을 때 같이 닫음
        window.__dlpStats = { rows: () => _dpRows, days: () => _dpDays };   // 점검용
        dpBtn.addEventListener('click', dlsSafe(() => dpOpen()));
        dpPop.addEventListener('click', dlsSafe(e => {
            const a = e.target.closest('[data-act]');
            if (a) { if (a.dataset.act === 'close') dpClose(); else if (a.dataset.act === 'refresh') dpLoad(true); return; }
            const rgb = e.target.closest('[data-range]');
            if (rgb) {
                dpTo.value = '';
                if (rgb.dataset.range === 'b') dpFrom.value = DP_BASE;
                else { dpFrom.value = ''; if (_dpScope !== 'all') { _dpScope = 'all'; dpLoad(false); } }   // 전체: 아직 안 받은 옛 날짜만 서버에서 받고, 받은 날짜는 저장해 두고 다시 받지 않음
                _dpKey = null; _dpLimit = 200; dpRender(); return;
            }
            const tb = e.target.closest('[data-tab]');
            if (tb) { _dpTab = tb.dataset.tab; _dpKey = null; _dpLimit = 200; dpRender(); return; }
            if (e.target.closest('[data-more]')) { _dpLimit += 300; dpRender(); return; }
            const row = e.target.closest('.bb-dp-row[data-k]');
            if (row) { _dpKey = _dpKey === row.dataset.k ? null : row.dataset.k; dpRender(); }
        }));
        [dpFrom, dpTo, dpWho].forEach(el => el.addEventListener('change', dlsSafe(() => {
            if (el === dpFrom && (!dpFrom.value || dpFrom.value < DP_BASE) && _dpScope !== 'all') { _dpScope = 'all'; dpLoad(false); }   // 11/20 이전 날짜를 직접 고르면 전체를 받음
            _dpKey = null; _dpLimit = 200; dpRender();
        })));
        document.addEventListener('click', dlsSafe(e => {   // 바깥 클릭 → 닫기
            if (_dpOpen && !e.target.closest('#bb-dp') && !e.target.closest('#bb-dl-person-btn')) dpClose();
        }), true);
        document.addEventListener('keydown', dlsSafe(e => { if (e.key === 'Escape' && _dpOpen) dpClose(); }));
        window.addEventListener('resize', dlsSafe(() => { if (_dpOpen) dpPlace(); }));
        } catch (e) { console.warn('[BB] 개인 통계 초기화 실패 — 기존 기능에는 영향 없음:', e && e.message); }
        } catch (e) { console.warn('[BB] 배달 누적 통계 초기화 실패 — 기존 기능에는 영향 없음:', e && e.message); }

        dlOpenPanel();   // [UI 개편] 배달 로그 항상 표시
        console.log('[BB] 배달 로그 켜짐 (SECTION 19)');
    }
    } catch (e) { console.warn('[BB] 배달 로그 초기화 실패 — 기존 기능에는 영향 없음:', e && e.message); }


    render();
    if (_trimNotice) {
        alert(`기체 카드는 최대 ${MAX}대까지라서, 저장돼 있던 목록에서 뒤쪽 ${_trimNotice}대를 뺐습니다.\n필요한 기체는 오른쪽 위 검색창에서 다시 추가해 주세요.`);
        _trimNotice = 0;
    }

})();

// ════════════════════════════════════════════════════════════════════════════
// ADMIN 확장 (battery_board_admin.js 전용) — 위 보드 코드는 건드리지 않고, 화면 배치만 다시 짠다.
//   · 960×1040(1080p 스냅 절반) 에 맞춰 #bb 를 1200×1300 으로 만들고 기본 줌 80% 로 표시
//   · 배달 로그 / 개입카드 현황 / 이석 현황 그리드: 헤더 아래 버튼으로 펼치고 접음 (그리드 DOM 은 그대로 옮겨 붙임)
//   · 위쪽: 일일 업무표(daily_tasks.json) + 체크/취소선 (이 브라우저에만 저장, 업무일 07:00 에 초기화)
//   · 아래쪽: 다중 모니터링 기체(좌) / 캠핑장 점검 · HW 이슈 · SW 이슈(우)
//   · 기존 기체 리스트(.bb-body)는 화면 밖으로 치워 두고 계속 동작시킴 (알림·로그 로직 유지)
//   · 비상용 끄기: 콘솔에서 localStorage.bbaOff='1' 후 새로고침 → 이 확장만 꺼짐
//   · 이 확장이 실패해도 위 보드 기능에는 영향 없음 (전체 try/catch)
// ════════════════════════════════════════════════════════════════════════════
(function () {
    'use strict';
    try {
        if (localStorage.getItem('bbaOff') === '1') return;
    } catch (e) { /* 저장소 접근 불가 → 그대로 진행 */ }
    try {
        const bb = document.getElementById('bb');
        if (!bb) return;
        const $ = id => document.getElementById(id);
        const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
        const pad = n => String(n).padStart(2, '0');
        const lsGet = (k, f) => { try { const v = localStorage.getItem(k); return v === null ? f : v; } catch (e) { return f; } };
        /* 저장 공간(localStorage 약 5MB)이 가득 차면 setItem 이 조용히 실패해 체크·점검 기록이 '저장된 것처럼 보이다가 다음 화면 갱신 때 사라지는' 일이 생긴다.
           → 실패하면 ① 지난 업무일 기록(bba_chk/camp/auto/campauto/pr/as_done 의 오늘 이전 날짜) ② 다시 받을 수 있는 통계 보조 저장분(bbIvTotR1·bbIvTotA1) 순으로 비우고 다시 저장해 본다. 결과(true/false)를 돌려준다 */
        let lsFull = false;
        const lsFree = lvl => {
            try {
                const d = new Date(), t = new Date(d.getFullYear(), d.getMonth(), d.getDate(), d.getHours() - 7), today = t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0');
                for (let i = localStorage.length - 1; i >= 0; i--) { const key = localStorage.key(i) || '', m = /^bba_(?:chk|camp|auto|campauto|pr|as_done)_(\d{4}-\d{2}-\d{2})$/.exec(key); if (m && m[1] < today) localStorage.removeItem(key); }
                if (lvl >= 2) ['bbIvTotR1', 'bbIvTotA1'].forEach(k => localStorage.removeItem(k));
            } catch (e) { /* 무시 */ }
        };
        const lsSet = (k, v) => {
            for (let lvl = 0; lvl < 3; lvl++) {
                try { localStorage.setItem(k, v); if (lsFull) { lsFull = false; try { renderTasksSafe(); } catch (e) { /* 무시 */ } } return true; } catch (e) { if (lvl < 2) lsFree(lvl + 1); }
            }
            if (!lsFull) { lsFull = true; console.warn('[BBA] 브라우저 저장 공간이 가득 차 저장하지 못했습니다:', k); }
            return false;
        };
        const renderTasksSafe = () => { if (typeof renderTasks === 'function') renderTasks(); };

        const TASKS_URL = 'https://raw.githubusercontent.com/ubase00070/monitoring_data_vault/main/daily_tasks.json';
        const TASKS_FULL_URL = 'https://raw.githubusercontent.com/ubase00070/monitoring_data_vault/main/daily_tasks_full.json';   // admin 전용: 휴무·관리자 행까지 포함한 일일 업무 전체 행 (GAS 가 기록)
        const TASKS_REFRESH_MS = 5 * 60 * 1000;
        const WD0 = 7 * 60;                       // 업무일 시작 07:00
        const LATE_GRACE = 10;                    // 종료 시각 + 10분이 지나도 미확인이면 '지연'
        const CAMPS = ['아산', '가평', '인력개발원', '대관령', '진천', '충남대병원'];   // 사이트 점검 목록
        // ── 사이트 점검 자동 확인 (정각에 숨김 iframe 으로 NCC 를 열어 확인) ──
        //  id = NCC 주소 번호 · mode 'any' = 기체 중 하나라도 '전원 켜짐 + 임무관리 ON' 이면 OK / mode 'chg' = 전원 ON + 충전중(⚡) + 배터리 수치가 보이면 OK
        //  stopOnOk = 한 번이라도 OK 면 그날은 더 점검하지 않음 · slots = 점검 시각(정각) — 시각이 지났는데 안 했으면 CAMP_MAX_LATE 안에서만 따라잡음
        const CAMP_SLOTS_AG = ['08:30', '10:00', '12:00', '14:00', '16:00', '17:30'];   // 아산·가평 자동 점검 시각 (아산·가평은 조건이 맞으면 그날 종료)
        const CAMP_NOTE = {};   // 자동 확인이 없는 사이트의 안내 문구 (지금은 모두 자동 확인)
        const CAMP_AUTO = {
            '아산': { id: 27, mode: 'duty', stopOnOk: true, slots: CAMP_SLOTS_AG, units: ['스테이 그린 1호기', '스테이 그린 2호기'] },
            '가평': { id: 47, mode: 'duty', stopOnOk: true, slots: CAMP_SLOTS_AG, units: ['가평 니모 캠핑장 1호기', '가평 니모 캠핑장 2호기'] },
            '인력개발원': { id: 24, mode: 'power', stopOnOk: false, weekdayOnly: true, slots: ['09:50', '12:50', '14:50'], units: ['삼성인력개발원 1호기'] },   // 평일만 · 전원 ON/OFF 여부만 확인 (주소 24)
            '대관령': { id: 53, mode: 'pwrall', stopOnOk: true, slots: CAMP_SLOTS_AG, units: ['대관령 솔내음 캠핑장 1호기', '대관령 솔내음 캠핑장 2호기'] },   // 주소 53 · 두 기체 모두 전원 ON 이 확인되면 그날 종료 (임무 ON/OFF 는 보지 않음) · 아직이면 다음 시각에 다시
            '진천': { id: 141, mode: 'power', stopOnOk: true, slots: CAMP_SLOTS_AG, units: ['진천 힐사이드 캠핑장 1호기'] },   // 주소 141 · 전원 ON/OFF + 임무 ON/OFF 확인
            '충남대병원': { id: 241, mode: 'dyn', stopOnOk: true, slots: CAMP_SLOTS_AG, units: [] },   // 주소 241 · 기체가 수시로 바뀌므로 '지금 화면에 있는 모든 기체 카드'를 기준으로 전원 ON 인 기체의 임무 ON/OFF 확인
        };
        const CAMP_MAX_LATE = 30 * 60 * 1000;     // 점검 시각에서 이만큼 지나 처음 보게 되면 그 회차는 건너뜀 (아산·가평은 오늘 한 번도 못 했으면 90분까지 따라잡음)
        const CAMP_RETRY_MS = 3 * 60 * 1000;      // 페이지를 못 읽은 경우(로딩 실패 등)만 한 번 더 확인하기까지
        const DAYS = ['일', '월', '화', '수', '목', '금', '토'];

        // ───────── 임무 ON/OFF 자동 점검 설정 (여기만 고치면 됩니다) ─────────
        const AUTO_RANGE_AT = 'end';              // [시작~끝] 업무의 점검 기준: 'end' = 끝 시각 +2분 / 'start' = 시작 시각 +2분 (시각이 하나뿐인 업무는 그 시각 +2분)
        const AUTO_DELAY_MIN = 2;                 // 기준 시각 + 몇 분에 점검할지 (기존 1분 → 2분)
        const AUTO_RETRY_MS = 120 * 1000;         // 맞지 않으면 이 시간 뒤 다시 점검 (기존 1분 → 2분)
        const CHG_RETRY_MS = 5 * 60 * 1000;       // 무선충전 점검에서 통과 못 한 기체를 다시 점검하기까지 (충전 시작 직후일 수 있어 길게)
        const CHG_AT = { 600: 570, 780: 750, 1075: 1050 };   // 무선충전 점검 시작 시각(분): 업무 시각 → 점검 시각
        const CHG_STALE_MS = 20 * 60 * 1000;      // 충전 점검은 예정 시각에서 20분 넘게 지나 처음 시작하게 되면 생략(직접 확인)
        const GRID_MAX_TRIES = 7;                 // 강남구청 업무 번호 확인형: 번호가 늦게 올라오는 경우가 있어 1분마다 이 횟수까지 다시 읽음 (읽기만 하므로 부담 없음)
        const AUTO_MAX_TRIES = 2;                 // 최대 점검 횟수 (이 횟수까지 안 맞으면 ✕ 로 표시)
        const AUTO_SKIP_RE = /(?!)/;   // 이 단어가 들어간 임무 ON/OFF 업무는 자동 점검하지 않음 (수동 확인)
        const PROBE_W = 1440, PROBE_H = 1800;     // 점검용 숨김 iframe 의 가상 화면 크기 (NCC 화면이 이 크기로 그려짐)
        const PROBE_TIMEOUT_MS = 30 * 1000;       // 사이트 한 곳 점검 제한 시간
        const PROBE_STABLE_MS = 1800;             // 스위치 값이 이 시간 동안 같아야 '확정' (로딩 중 깜빡임 방지)
        const normTxt = s => String(s == null ? '' : s).normalize('NFKC').replace(/[\s ]+/g, '');
        const U = (n, extra) => Object.assign({ n, m: [normTxt(n)] }, extra || {});   // 기체: n=표시 이름, m=카드 글자에서 찾을 이름들(공백 무시), g=주간/야간 묶음
        // k=사이트 이름 · id=NCC 모니터링 주소 번호(/ko/monitoring/<id>) · kw=업무 문구에서 이 사이트를 알아보는 글자 · units=점검할 기체
        // powerOnly=전원이 켜진 기체만 ON 확인 · dayUntil=주/야간 구분이 없는 업무를 주간으로 볼 마지막 시각 (그 이후 업무는 야간 기체)
        const AUTO_SITES = [
            { k: '파주 LGD', id: 118, kw: /파주\s*LGD/i, units: [U('파주 LGD 1호기'), U('파주 LGD 2호기')] },
            { k: '수원 푸르지오', id: 265, kw: /푸르지오/, powerOnly: true, units: [U('318호기'), U('319호기')] },
            { k: '수원 바로고', id: 256, kw: /바로고/, dayUntil: 15 * 60, units: [
                U('229호기', { g: '주간' }), U('230호기', { g: '주간' }),   // 카드는 '바로고 1호기 [229호기]' 형태 → 대괄호 안 번호로만 찾는다 (번호는 겹치지 않음)
                U('231호기', { g: '야간' }), U('232호기', { g: '야간' })] },
            { k: '성남 서현동', id: 86, kw: /서현동/, wdOnly: true, units: [1, 2, 3, 4].map(n => U('성남형 로봇배달 서현동 ' + n + '호기', { m: ['성남형로봇배달서현동' + n + '호기', '서현동' + n + '호기'] })) },
            // 성수동1가 요기요: 오전(10:30)은 1·2호기 ON / 그 이후(15:30~16:00)는 1호기 OFF, 2·3호기 ON / OFF 업무면 전부 OFF  (def: 기본 점검 대상 — 팝업에서 바꿀 수 있음)
            { k: '성수동1가 요기요', id: 56, kw: /성수\s*(?:동)?\s*(?:1가|요기요)/, plan: 'front',   // '성수동1가' · '성수1가' · '성수요기요' · '성수 요기요' 모두 인식
              
              def: t => (t.dirs[0].w === 'off' ? [{ i: 0, w: 'off' }, { i: 1, w: 'off' }, { i: 2, w: 'off' }]
                  : t.s < 13 * 60 ? [{ i: 0, w: 'on' }, { i: 1, w: 'on' }] : [{ i: 0, w: 'off' }, { i: 1, w: 'on' }, { i: 2, w: 'on' }]),
              units: [1, 2, 3].map(n => U('성수동 1가 (요기요) ' + n + '호기', { m: ['성수동1가(요기요)' + n + '호기', '성수동1가요기요' + n + '호기'] })) },
            // 성남 삼평동 '출근 임무' 업무: 6호기·5호기의 '임무 진행'이 비어 있지 않으면(무언가 진행 중) 출근 임무를 수행 중으로 보고 확인. ※ id(NCC 주소 번호)를 채워야 동작
            { k: '성남 삼평동', id: 44, kw: /삼평동/, wdOnly: true, prog: /출근\s*임무\s*$/, altRun: true, units: [6, 5].map(n => U('성남형 로봇배달 삼평동 ' + n + '호기', { m: ['성남형로봇배달삼평동' + n + '호기', '삼평동' + n + '호기'], alt: true })) },   // 5호기·6호기는 번갈아 나옴 → 둘 중 진행 중인 쪽이 하나라도 확인되면 통과 (altRun)
            // 송도요기요(65): 점검 기체 1·3·4·5·6·7·11·12·13·14·15호기. 주/야간 ON·OFF 묶음은 기존 그대로 — 오전(10:30~11:00) 1~6호기 ON / 오후(교대) 1~6호기 OFF + 7·10·11·13·14·15호기 ON (기본값은 기존 묶음에 있는 기체만 · 12호기는 팝업에서 직접 지정). 현장 준비 시간이 걸려 첫 점검은 +1분, 안 맞으면 재점검은 5분 뒤(retryMs)
            { k: '송도요기요', id: 65, kw: /송도/, retryMs: 5 * 60 * 1000,
              def: t => { const am = t.s < 13 * 60, ids = [1, 3, 4, 5, 6, 7, 11, 12, 13, 14, 15], known = [1, 2, 3, 4, 5, 6, 7, 10, 11, 13, 14, 15], on = am ? [1, 2, 3, 4, 5, 6] : [7, 10, 11, 13, 14, 15];
                  return ids.map((n, i) => ({ i, w: on.includes(n) ? 'on' : 'off' })).filter(x => known.includes(ids[x.i]) && (!am || on.includes(ids[x.i]))); },
              units: [1, 3, 4, 5, 6, 7, 11, 12, 13, 14, 15].map(n => U('송도 신도시(요기요) ' + n + '호기', { m: ['송도신도시(요기요)' + n + '호기', '송도신도시요기요' + n + '호기'] })) },
            // 역삼요기요(109): 점검 기체 4·6·12호기. 주/야간 ON·OFF 묶음은 기존 그대로 — 오전(09:30~10:00) 3·4·12호기 ON / 오후(15:30~16:00) 3·4·12호기 OFF + 6·7·9호기 ON (목록에 있는 기체만 적용). 기체가 앞쪽 시간에 맞춰 준비되므로 점검은 '시작' 시각 +1분(at:'start')
            { k: '역삼요기요', id: 109, kw: /역삼/, plan: 'front',
              def: t => { const am = t.s < 13 * 60, ids = [4, 12, 6], on = am ? [3, 4, 12] : [6, 7, 9];
                  return ids.map((n, i) => ({ i, w: on.includes(n) ? 'on' : 'off' })).filter(x => !am || on.includes(ids[x.i])); },
              units: [4, 12, 6].map(n => U('역삼동 (요기요) ' + n + '호기', { m: ['역삼동(요기요)' + n + '호기', '역삼동요기요' + n + '호기'] })) },
            // 성남 삼평동 '임무 ON/OFF' 업무(예: [삼평동,서현동] 출근 체크 후 임무 ON): 5·6·8호기가 문구의 ON/OFF 와 같아야 통과 (같은 주소 44)
            { k: '성남 삼평동 임무', id: 44, kw: /삼평동/, wdOnly: true, altRun: true, units: [6, 8, 5].map(n => U('성남형 로봇배달 삼평동 ' + n + '호기', { m: ['성남형로봇배달삼평동' + n + '호기', '삼평동' + n + '호기'], alt: n === 6 || n === 5 })) },   // 6호기·5호기는 번갈아 나옴 → 둘 중 문구의 ON/OFF 와 맞는 쪽이 하나라도 있으면 통과 (8호기는 꼭 맞아야 함)
            // 성남 삼평동 '퇴근 임무' 업무(17:30 임무받기 OFF 및 대기장소2 퇴근): 출근 때처럼 6·5호기는 '임무 진행'이 비어 있지 않아야(= 진행 중인 임무가 있어야) 통과, 나머지 8호기는 임무받기 OFF 여야 통과 (같은 주소 44)
            { k: '성남 삼평동 퇴근', id: 44, kw: /삼평동/, wdOnly: true, leave: /대기장소\s*2\s*퇴근/, rnoff: true, altRun: true, def: () => [{ i: 0, w: 'run' }, { i: 1, w: 'off' }, { i: 2, w: 'run' }],
              units: [6, 8, 5].map(n => U('성남형 로봇배달 삼평동 ' + n + '호기', { m: ['성남형로봇배달삼평동' + n + '호기', '삼평동' + n + '호기'], run: n === 6 || n === 5, alt: n === 6 || n === 5 })) },   // 6호기 · 5호기(번갈아 나옴): 둘 중 진행 중인 쪽이 하나라도 있으면 통과 / 8호기는 임무받기 OFF
        // ── 강남구청 업무 확인형 (grid:true · gj:true) — NCC 도, 다중 모니터링 카드도 보지 않고 vault 의 gangnam_task.json 에 '이 시각 업무 번호'가 올라와 있으면 통과 ──
        //   점검 시각 = 업무 '시작' 시각 +2분(at:'start' + extra:1) → 번호가 아직 없으면 1분마다 다시(GRID_MAX_TRIES 회까지) → 그래도 없으면 ✕.  (Worker 가 시작 후 1~2분 사이에 번호를 올림)
        //   키 = YYYYMMDD_HH — 임무가 2시간 단위라 둘째 시간(09·14·18시)은 한 시간 앞 키의 번호를 쓴다 (remote_logic.js 의 gnKeys 와 같은 규칙)
        { k: '강남구청 (업무 번호)', grid: true, gj: true, at: 'start', extra: 1, kw: /강남구\s*영동대로/, def: () => [{ i: 0, w: 'grid' }], units: [U('강남구청')] },
        ];

        // ───────── 무선충전 기체 주차 상태(충전중 ⚡) 확인 ─────────
        // 업무 문구에 '무선충전 기체 주차 상태'가 있으면 아래 모든 사이트의 기체를 점검한다. 통과 조건: 로봇 전원 '켜짐' + 배터리 수치 + 번개(⚡) 표시.
        //  · 전원 꺼짐 → 제외 · 해당 주소에 기체 카드가 하나도 없음 → '입고됨'으로 보고 제외 · 다중 모니터링에서 순찰 중인 기체 → 제외
        //  · any:true 인 주소는 기체 중 하나라도 켜짐+충전 확인이면 통과
        const CHG_RE = /무선\s*충전\s*기체\s*주차\s*상태/;
        const CHG_EMPTY_MS = 12 * 1000;   // 기체 목록 틀은 보이는데 카드가 하나도 없는 채로 이 시간이 지나면 '입고됨'
        const CHG_SRC = [
            [178, ['강남 래미안블레스티지 1호기']], [132, ['경희대학교 국제캠퍼스 1호기', '경희대학교 국제캠퍼스 2호기']], [117, ['고양 래미안 휴레스트 1호기']],
            [224, ['동대문구회기동 1호기(쉴드플러스)']], [216, ['동백SK아펠바움 1차1호기']], [235, ['두루아이 3호기']], [230, ['더샵남천프레스티지 1호기']],
            [151, ['부산 EDC 수자인 1호기', '부산 EDC 수자인 2호기']], [150, ['부산 EDC 호반써밋 1호기', '부산 EDC 호반써밋 2호기']], [138, ['서강대학교 1호기']],
            [145, ['성남시 서현역 1호기']], [143, ['성남시 야탑역 1호기']], [144, ['성남시 율동공원 1호기']], [142, ['성남시 판교역 1호기']],
            [134, ['롯데마트부산CFC(쉴더스) 1호기']], [146, ['신동백 롯데캐슬 에코1단지 1호기']], [111, ['인재개발원 1호기'], false, true], [181, ['잠실 레이크팰리스 1호기']],
            [187, ['잠실 르엘 1호기']], [182, ['전주시 전주천 1호기']], [239, ['전주시 전주천(완산구) 1호기']], [240, ['전주천(덕진구) 1호기']], [193, ['창원대학교 1호기', '창원대학교 2호기']],
            [177, ['청담르엘 1호기']], [57, ['파주 디에트르더클래스 1호기']], [137, ['한국장애인고용공단 1호기', '한국장애인고용공단 2호기']], [179, ['한성대학교 1호기']],
            [202, ['중앙대학교 1호기', '두루아이 5호기']], [246, ['서울 양원 LH 1단지 1호기']], [302, ['한미반도체'], false, false, true], [245, ['순천향대학교 1호기']],
            [247, ['수원센트럴 1호기', '수원센트럴 2호기']], [252, ['강동현대홈타운 1호기']], [267, ['두루아이 4호기']],
            [261, ['수원 힐스테이트푸르지오 1호기', '수원 힐스테이트푸르지오 2호기']], [258, ['더샵지제역센트럴파크 1호기', '더샵지제역센트럴파크 2호기']], [250, ['트리니원 1호기', '트리니원 2호기']],
        ];
        const CHG_SITES = CHG_SRC.map(([id, names, any, batOnly, inc]) => ({ k: '충전 ' + id, id, chg: true, any: !!any, batOnly: !!batOnly, label: names[0].replace(/\s*\d+호기.*$/, ''), kw: /(?!)/, units: names.map(n => U(n, inc ? { inc: true } : null)) }));
        CHG_SITES.forEach(S => AUTO_SITES.push(S));

        // ───────── 스타일 ─────────
        const st = document.createElement('style');
        st.id = 'bba-style';
        st.textContent = `
        #bb { width:1200px; height:1300px; max-height:none; overflow:hidden; }
        /* 기존 기체 리스트 본문: 화면 밖에 치워 두되 레이아웃은 유지(로직이 크기를 재는 경우 대비) */
        #bb .bb-body { position:absolute; left:-40000px; top:0; width:1100px; height:760px; visibility:hidden; pointer-events:none; }
        /* 헤더: 동숲/아토/고정 버튼 제외, 임무받기 · 제목 · 우측 버튼만 */
        #bb .bb-hd { min-height:0; padding:4px 14px 2px; flex:0 0 auto; }
        #bb #bb-walker-wrap-l, #bb #bb-walker-wrap-l2, #bb #bb-walker-wrap, #bb #bb-walker-wrap-r2 { display:none !important; }
        #bb #bb-mw { display:none !important; }   /* 아산 스테이그린 임무받기 카드는 admin 에서 숨김 */
        #bb .bba-root { position:relative; flex:1 1 0; min-height:0; display:flex; flex-direction:column; gap:6px; padding:0 14px 12px; }
        #bb .bba-bar { flex:0 0 auto; display:flex; align-items:center; gap:8px; }
        #bb .bb-hd { position:relative; }
        #bb .bba-bar.inhd { position:absolute; left:14px; top:50%; transform:translateY(-50%); z-index:3; gap:6px; }
        #bb .bba-bar.inhd .bba-note { display:none; }   /* '업무표 갱신' 문구는 제목 줄에서 숨김 (업무표 머리글에 이미 표시) */
        #bb .bba-bar.inhd .bba-dbtn { height:auto; min-height:40px; padding:3px 5px; font-size:calc(16.5px * var(--bb-ts, 1)); }
        #bb .bba-dbtn { flex-direction:column; justify-content:center; gap:0 !important; line-height:1.25; }
        #bb .bba-dbtn .l1 { display:inline-flex; align-items:center; gap:4px; }
        #bb .bba-dbtn .l2 { font-size:calc(15.5px * var(--bb-ts, 1)); font-weight:800 !important; opacity:.85; letter-spacing:.2px; }
        #bb .bba-dbtn .l2.warn { color:#d93a35; opacity:1; }
        #bb .bba-dbtn.on .l2.warn { color:#ffb4b0; }
        #bb .bba-hdr2 { position:absolute; left:calc(50% + 118px); top:50%; transform:translateY(-50%); display:flex; flex-direction:column; align-items:stretch; gap:3px; z-index:3; }   /* 글자가 커져도 오른쪽 줌 버튼과 겹치지 않게 세로로 쌓음 */
        #bb .bba-hdr2 .bba-hdr2r { display:flex; gap:6px; }   /* 위 줄: 합산 통계 · 메모 — 아래 일일 업무 배정표 버튼과 같은 폭 */
        #bb .bba-hdr2 .bba-hdr2r > * { flex:1 1 0; min-width:0; }
        #bb .bba-hdr2 .bba-totb { flex-direction:row; gap:5px; height:27px; padding:0 8px; white-space:nowrap; }
        #bb .bba-hdr2 .bba-totb .l2 { font-size:inherit; opacity:1; }
        #bb .bba-hdr2 #bba-memob { height:27px; padding:0 8px; }
        #bb .bba-hdr2 .bba-mmb { margin:0; height:27px; padding:0 8px; font-size:calc(16px * var(--bb-ts, 1)); }   /* 글자를 키워도 오른쪽 줌 버튼과 겹치지 않게 */
        #bb #bba-sim { position:relative; z-index:1; display:none; flex-direction:column; min-height:0; min-width:0; box-sizing:border-box; padding:8px 10px 10px; background:var(--bg); border:2px solid var(--bd2); border-radius:12px; overflow:hidden; }   /* 오른쪽 아래 자리에 상시 표시 (좁으면 안쪽 표가 스크롤) */
        #bb #bba-sim.open { display:flex; }
        #bb #bba-sim .mh { display:flex; align-items:center; gap:8px; margin-bottom:4px; flex-wrap:wrap; }
        #bb #bba-sim .mh b { font-size:calc(18px * var(--bb-ts, 1)); font-weight:700 !important; }
        #bb #bba-sim .mh .sp { margin-left:auto; display:flex; gap:6px; align-items:center; }
        #bb #bba-sim .meta { font-size:calc(14px * var(--bb-ts, 1)); color:var(--mu); margin-bottom:6px; line-height:1.45; }
        #bb #bba-sim .meta.sum { margin-top:-2px; padding:4px 9px; border-radius:8px; background:var(--sur2); border:1.5px solid var(--bd2); color:var(--tx); }
        #bb #bba-sim .meta b { color:var(--tx); font-weight:700 !important; }
        #bb #bba-sim .meta .warn { color:var(--rd); font-weight:700 !important; }
        #bb #bba-sim .sb { flex:1; min-height:0; display:grid; grid-template-columns:minmax(206px,.34fr) minmax(0,1fr); gap:8px; }
        #bb #bba-sim .col { min-height:0; overflow:auto; border:1.5px solid var(--bd2); border-radius:10px; background:var(--sur); }
        #bb #bba-sim .gh { position:sticky; top:0; z-index:2; display:grid; gap:8px; padding:5px 8px; background:var(--sur2); border-bottom:2px solid var(--bd2); font-size:calc(14px * var(--bb-ts, 1)); font-weight:700 !important; color:var(--mu); }
        #bb #bba-sim .gr { display:grid; gap:8px; align-items:center; padding:2px 8px; min-height:26px; border-bottom:1px solid var(--bd); }
        #bb #bba-sim .c1 .gh, #bb #bba-sim .c1 .gr { grid-template-columns:calc(54px * var(--bb-ts, 1)) minmax(0,1fr) minmax(0,1fr); gap:5px; padding-left:6px; padding-right:6px; }
        #bb #bba-sim .c2 .gh, #bb #bba-sim .c2 .gr { grid-template-columns:calc(104px * var(--bb-ts, 1)) minmax(110px,1fr) minmax(96px,.62fr); }
        #bb #bba-sim .tm { font-size:calc(14.5px * var(--bb-ts, 1)); font-weight:700 !important; color:var(--mu); font-variant-numeric:tabular-nums; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
        #bb #bba-sim .tk { font-size:calc(14.5px * var(--bb-ts, 1)); min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
        #bb #bba-sim .nm { height:22px; border-radius:6px; display:grid; place-items:center; font-weight:600 !important; font-size:calc(14.5px * var(--bb-ts, 1)); color:#1e1a12; background:hsl(var(--h) 58% var(--l,84%)); white-space:nowrap; overflow:hidden; padding:0 6px; }
        #bb #bba-sim .nm.none { background:var(--sur2); color:var(--mu); border:1px dashed var(--bd2); }
        #bb [data-nm] { cursor:pointer; }
        #bb .brf td[data-nm]:hover { text-decoration:underline; }
        .bbpp { position:absolute; z-index:60; min-width:220px; max-width:min(360px, calc(100% - 16px)); max-height:min(70vh, 480px); overflow:auto; box-sizing:border-box; padding:8px 10px 9px; background:var(--bg); color:var(--tx); border:1px solid var(--bd2); border-radius:10px; box-shadow:0 8px 24px rgba(0,0,0,.4); font-size:calc(13px * var(--bb-ts, 1)); line-height:1.35; }
        .bbpp .pph { display:flex; align-items:center; gap:8px; margin-bottom:5px; }
        .bbpp .pn { border-radius:6px; padding:1px 9px; font-weight:700; color:#1e1a12; background:hsl(var(--h) 58% 84%); white-space:nowrap; }
        .bbpp .pt { color:var(--mu); font-size:.92em; flex:1; white-space:nowrap; }
        .bbpp .px { border:0; background:transparent; color:var(--mu); cursor:pointer; font-size:1em; padding:0 2px; }
        .bbpp .pps { color:var(--mu); margin-bottom:4px; }
        .bbpp .pps b { color:var(--tx); } .bbpp .pps b.pw { color:#d9534f; }
        .bbpp .ppb { border-top:1px solid var(--bd); padding-top:4px; display:flex; flex-direction:column; gap:2px; }
        .bbpp .ppr { display:grid; grid-template-columns:38px 1fr; gap:8px; }
        .bbpp .ppr .k { color:var(--mu); font-weight:700; }
        .bbpp .ppt { display:grid; grid-template-columns:auto minmax(0,1fr) 26px; gap:8px; align-items:baseline; }
        .bbpp .ppt .tm { color:var(--mu); font-variant-numeric:tabular-nums; font-weight:700; white-space:nowrap; }
        .bbpp .ppt .tx { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
        .bbpp .ppt .wc { text-align:right; color:#2a5db0; font-weight:700; font-size:.92em; }
        #bb #bba-sim .em { color:var(--mu); font-size:calc(14px * var(--bb-ts, 1)); text-align:center; }
        #bb #bba-sim .gr.chg { background:#e3eeff; }
        #bb #bba-sim .gr.chg .nm { box-shadow:0 0 0 2px #3b82f6; }
        #bb #bba-sim .asg { display:flex; align-items:center; gap:6px; min-width:0; }
        #bb #bba-sim .asg .nm { flex:0 0 auto; min-width:60px; }
        #bb #bba-sim .asg .was { font-size:calc(13px * var(--bb-ts, 1)); color:#2a5db0; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; min-width:0; }
        #bb #bba-sim .gr.fx { opacity:.6; }
        #bb #bba-sim .cpm { margin-bottom:6px; padding:5px 9px; border-radius:8px; background:#e3f6e6; border:1.5px solid #5cb96b; color:#1d4a26; font-size:calc(14px * var(--bb-ts, 1)); line-height:1.45; }
        #bb #bba-sim .cpm b { font-weight:700 !important; }
        #bb #bba-sim .cpm .warn { color:var(--rd); font-weight:700 !important; }
        #bb #bba-sim .cpm textarea { display:block; width:100%; box-sizing:border-box; margin-top:4px; font-size:calc(14px * var(--bb-ts, 1)); line-height:1.4; font-family:inherit; }
        #bb #bba-sim .brf { flex:1; min-height:0; overflow:auto; border:1.5px solid var(--bd2); border-radius:10px; background:var(--sur); padding:10px 14px 14px; }
        #bb #bba-sim .brf h4 { margin:12px 0 5px; font-size:calc(15.5px * var(--bb-ts, 1)); font-weight:800 !important; }
        #bb #bba-sim .brf h4:first-child { margin-top:0; }
        #bb #bba-sim .ywh { display:flex; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:6px; }
        #bb #bba-sim .ywh b { font-size:calc(16px * var(--bb-ts, 1)); font-weight:800 !important; }
        #bb #bba-sim .ywh .sp { margin-left:auto; display:flex; gap:6px; }
        #bb #bba-sim .ywm { font-size:calc(14px * var(--bb-ts, 1)); color:var(--mu); line-height:1.5; margin-bottom:8px; }
        #bb #bba-sim .ywm b { color:var(--tx); font-weight:700 !important; }
        #bb #bba-sim .ywt { width:100%; border-collapse:collapse; font-size:calc(14.5px * var(--bb-ts, 1)); }
        #bb #bba-sim .ywt th { position:sticky; top:-10px; background:var(--sur2); border-bottom:2px solid var(--bd2); padding:5px 8px; text-align:left; font-weight:800 !important; white-space:nowrap; }
        #bb #bba-sim .ywt td { padding:4px 8px; border-bottom:1px solid var(--bd); white-space:nowrap; }
        #bb #bba-sim .ywt tr.pn td { background:#fff4dc; }
        #bb #bba-sim .ywt td.num { text-align:right; font-variant-numeric:tabular-nums; }
        #bb #bba-sim .ywt td.bar { position:relative; min-width:120px; }
        #bb #bba-sim .ywt td.bar i { position:absolute; left:8px; top:5px; bottom:5px; background:#b3cdf8; border-radius:4px; max-width:calc(100% - 16px); }
        #bb #bba-sim .ywt td.bar span { position:relative; font-weight:700 !important; font-variant-numeric:tabular-nums; }
        #bb #bba-sim .ywt .pb { display:inline-block; padding:0 8px; border-radius:999px; background:#fbd5d0; color:#9f1239; font-weight:800 !important; }
        #bb #bba-sim .ywt .em { color:var(--mu); }
        #bb #bba-sim .ywn { margin-top:10px; font-size:calc(13px * var(--bb-ts, 1)); color:var(--mu); line-height:1.5; }
        #bb #bba-sim .asw { display:flex; gap:12px; align-items:flex-start; }
        #bb #bba-sim .asl { flex:0 0 330px; max-height:calc(100vh - 250px); overflow:auto; border:1.5px solid var(--bd2); border-radius:8px; background:var(--sur); }
        #bb #bba-sim .asl button { display:flex; align-items:center; gap:8px; width:100%; text-align:left; padding:5px 10px; border:0; border-bottom:1px solid var(--bd); background:transparent; color:var(--tx); font:inherit; font-size:calc(14px * var(--bb-ts, 1)); cursor:pointer; }
        #bb #bba-sim .asl button:hover { background:var(--sur2); }
        #bb #bba-sim .asl button.on { background:#d6e6ff; font-weight:800 !important; }
        #bb #bba-sim .asl button.z { color:var(--mu); opacity:.6; }
        #bb #bba-sim .asl button span { flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
        #bb #bba-sim .asl button i { font-style:normal; font-variant-numeric:tabular-nums; font-weight:800 !important; color:var(--mu); }
        #bb #bba-sim .asl .gh { padding:4px 10px; background:var(--sur2); color:var(--mu); font-size:calc(12.5px * var(--bb-ts, 1)); font-weight:800 !important; border-bottom:1px solid var(--bd2); position:sticky; top:0; z-index:1; }
        #bb #bba-sim .asr { flex:1; min-width:0; }
        #bb #bba-sim .asr h5 { margin:0 0 4px; font-size:calc(16px * var(--bb-ts, 1)); font-weight:800 !important; }
        #bb #bba-sim .brf .vd { padding:6px 10px; border-radius:8px; font-size:calc(15px * var(--bb-ts, 1)); line-height:1.5; background:#e3f6e6; border:1.5px solid #5cb96b; color:#1d4a26; }
        #bb #bba-sim .brf .vd.bad { background:#fdeaea; border-color:#e07a7a; color:#7a1d1d; }
        #bb #bba-sim .brf .vd b { font-weight:800 !important; }
        #bb #bba-sim .brf table { width:100%; border-collapse:collapse; font-size:calc(14px * var(--bb-ts, 1)); }
        #bb #bba-sim .brf th { text-align:left; padding:4px 8px; background:var(--sur2); border-bottom:2px solid var(--bd2); color:var(--mu); font-weight:700 !important; white-space:nowrap; }
        #bb #bba-sim .brf td { padding:4px 8px; border-bottom:1px solid var(--bd); vertical-align:top; }
        #bb #bba-sim .brf td.n { font-variant-numeric:tabular-nums; white-space:nowrap; }
        #bb #bba-sim .brf td.nt { color:var(--mu); font-size:calc(13px * var(--bb-ts, 1)); }
        #bb #bba-sim .brf .ok { color:#1d7a35; font-weight:800 !important; }
        #bb #bba-sim .brf .ng { color:var(--rd); font-weight:800 !important; }
        #bb #bba-sim .brf .sm { margin-top:4px; font-size:calc(13px * var(--bb-ts, 1)); color:var(--mu); line-height:1.45; }
        #bb #bba-sim .foot { margin-top:6px; font-size:calc(13.5px * var(--bb-ts, 1)); color:var(--mu); }
        #bb #bba-sim .seg2 { display:inline-flex; border:1.5px solid var(--bd2); border-radius:8px; overflow:hidden; }
        #bb #bba-sim .seg2 button { height:26px; padding:0 10px; border:0; background:var(--sur2); color:var(--mu); font-family:inherit; font-size:calc(14px * var(--bb-ts, 1)); font-weight:700 !important; cursor:pointer; }
        #bb #bba-sim .seg2 button.on { background:var(--tx); color:var(--sur); }
        #bb .bba-root.hdbar #bba-dr { top:6px; }
        #bb .bba-dbtn { height:32px; padding:0 14px; border-radius:9px; border:2px solid var(--bd2); background:var(--sur2); color:var(--tx); font-family:inherit; font-size:calc(16px * var(--bb-ts, 1)); cursor:pointer; display:inline-flex; align-items:center; gap:7px; font-weight:700 !important; }
        #bb .bba-dbtn:hover { border-color:var(--mu); }
        #bb .bba-dbtn[data-k="dl"] { border-color:#ff7ab8; } #bb .bba-dbtn[data-k="iv"] { border-color:#8fb6ff; } #bb .bba-dbtn[data-k="at"] { border-color:#f0c36a; }
        #bb .bba-dbtn.on { background:var(--tx); color:var(--sur); }
        #bb .bba-dbtn .n { min-width:22px; height:18px; padding:0 6px; border-radius:9px; background:rgba(0,0,0,.12); font-size:calc(13.5px * var(--bb-ts, 1)); line-height:18px; text-align:center; }
        #bb .bba-dbtn.on .n { background:rgba(255,255,255,.25); }
        #bb .bba-dbtn .n.hot { background:#d93a35; color:#fff; }
        #bb .bba-dbtn .ar { font-size:calc(12px * var(--bb-ts, 1)); }
        #bb .bba-note { margin-left:auto; font-size:calc(14px * var(--bb-ts, 1)); color:var(--mu); }
        #bb .bba-mmb { margin-left:auto; height:28px; padding:0 12px; border-radius:9px; border:2px solid #8fd6c0; background:var(--sur2); color:var(--tx); font-family:inherit; font-size:calc(15px * var(--bb-ts, 1)); font-weight:700 !important; cursor:pointer; } #bb .bba-mmb.on { background:var(--tx); color:var(--sur); }
        #bb .bba-mmb + .bba-note { margin-left:4px; }
        /* 다중·서브·과학관 근무자 (보드 오른쪽 절반을 덮는 오버레이) */
        #bb #bba-mmp { position:relative; z-index:1; display:none; flex-direction:column; min-height:0; min-width:0; box-sizing:border-box; padding:10px 12px 12px; background:var(--bg); border:2px solid var(--bd2); border-radius:12px; }   /* 무선 기체 주차 자리(오른쪽 아래 그리드)에 상시 표시 */
        #bb #bba-mmp.open { display:flex; }
        #bb #bba-mmp .mh { display:flex; align-items:center; gap:8px; margin-bottom:8px; }
        #bb #bba-mmp .mh b { font-size:calc(18px * var(--bb-ts, 1)); font-weight:700 !important; }
        #bb #bba-mmp .mh .sp { margin-left:auto; font-size:calc(13.5px * var(--bb-ts, 1)); color:var(--mu); }
        #bb #bba-mmp .mx { width:26px; height:26px; border-radius:7px; border:1.5px solid var(--bd2); background:var(--sur2); color:var(--tx); cursor:pointer; font-family:inherit; line-height:1; }
        #bb #bba-mmp .mb { position:relative; flex:1; min-height:0; overflow:auto; border:1.5px solid var(--bd2); border-radius:10px; background:var(--sur); }
        #bb #bba-mmp .mg { display:grid; grid-template-columns:62px minmax(0,1fr) minmax(0,1fr) 12px minmax(0,1.35fr); grid-template-rows:auto repeat(24, minmax(24px, 1fr)); align-items:stretch; min-height:100%; }   /* 24개 시간대가 패널 높이에 맞춰 나눠 가짐 → 위아래 스크롤 없음 */
        #bb #bba-mmp .mg > div { padding:2px 7px; border-bottom:1px solid var(--bd); display:flex; flex-direction:column; justify-content:center; gap:2px; min-width:0; }
        #bb #bba-mmp .mg .hd { padding-top:4px; padding-bottom:4px; position:sticky; top:0; z-index:2; background:var(--sur2); font-size:calc(14px * var(--bb-ts, 1)); font-weight:700 !important; color:var(--mu); text-align:center; border-bottom:2px solid var(--bd2); align-items:center; }
        #bb #bba-mmp .mg .hd.mc { background:#dff3ee; color:#1c6a57; } #bb #bba-mmp .mg .hd.sc { background:#e7e9fb; color:#3b3f96; }
        #bb #bba-mmp .mg .tm { font-size:calc(15px * var(--bb-ts, 1)); font-weight:700 !important; color:var(--mu); text-align:center; font-variant-numeric:tabular-nums; }
        #bb #bba-mmp .mg .gap { padding:0; border-bottom:none; background:var(--bg); }
        #bb #bba-mmp .mg .cur { background:#fff3c4; } #bb #bba-mmp .mg .cur.tm { color:#8a5a00; }
        #bb #bba-mmp .mg .past { opacity:.55; }
        #bb #bba-mmp .mg .nm { height:20px; border-radius:6px; display:grid; place-items:center; font-weight:700 !important; font-size:calc(15px * var(--bb-ts, 1)); color:#1e1a12; background:hsl(var(--h) 58% var(--l,84%)); white-space:nowrap; overflow:hidden; }
        #bb #bba-mmp .mg .nm.none { background:var(--sur2); color:var(--mu); border:1px dashed var(--bd2); }
        #bb #bba-mmp .mg .sci { display:flex; align-items:center; gap:5px; min-width:0; }
        #bb #bba-mmp .mg .sci .nm { flex:1 1 0; min-width:0; padding:0 6px; }   /* 담당자가 여럿이면 한 줄에 나란히 (행 높이 = 다중/서브와 동일) */
        #bb #bba-mmp .mg .sci .tx { font-size:calc(13.5px * var(--bb-ts, 1)); color:var(--mu); overflow:hidden; text-overflow:ellipsis; white-space:nowrap; min-width:0; }
        #bb #bba-mmp .mg .em { color:var(--mu); text-align:center; font-size:calc(14px * var(--bb-ts, 1)); }
        /* 펼침 영역 */
        /* 펼침 그리드: 버튼 줄 아래 보드 전체(좌우 끝~하단)를 덮는 오버레이 */
        #bb #bba-dr { position:absolute; left:14px; width:calc(50% - 18px); top:40px; bottom:12px; z-index:30; display:flex; gap:10px; min-height:0; padding:8px; background:var(--bg); border:2px solid var(--bd2); border-radius:10px; box-shadow:0 10px 28px rgba(0,0,0,.35); box-sizing:border-box; }
        #bb #bba-dr.none { display:none; }
        #bb #bba-dr > .bba-p, #bb #bba-mmw > .bba-p {
            flex:1 1 0; width:auto; min-width:0; height:100%; position:relative; inset:auto; z-index:auto; display:flex !important; flex-direction:column;
            transform:none !important; visibility:visible !important; transition:none;
            border:2px solid var(--bd2); border-radius:8px; background:color-mix(in srgb, var(--bg) 60%, transparent); overflow:hidden;
        }
        #bb #bba-dr > .bba-off { display:none !important; }
        #bb #bba-mmw { min-height:0; min-width:0; display:flex; }
        #bb #bba-mmw > #bb-mm-page-multi { display:none !important; }   /* 다중 모니터링 기체 카드 화면 숨김 (자리는 다중/과학관 업무표) */
        #bb #bba-mmw > #bba-mmp { flex:1 1 0; min-width:0; }
        /* 공통 구역 */
        #bb .bba-zone { border:2px solid var(--bd2); border-radius:8px; background:var(--sur); display:flex; flex-direction:column; min-height:0; min-width:0; }
        #bb .bba-zh { display:flex; align-items:center; gap:8px; padding:6px 10px; border-bottom:1px solid var(--bd); flex:0 0 auto; flex-wrap:wrap; }
        #bb .bba-zh h2 { margin:0; font-size:calc(17px * var(--bb-ts, 1)); margin-right:auto; font-weight:700 !important; color:var(--tx); }
        #bb .bba-tasks .bba-zh { flex-wrap:nowrap; }   /* 일일 업무표 헤더는 항상 한 줄 — 긴 글자는 … 로 줄인다 */
        #bb .bba-tasks .bba-zh > * { flex:0 0 auto; }
        #bb .bba-tasks .bba-zh #bba-wd { flex:0 1 auto; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
        #bb .bba-tasks .bba-zh .bba-pill.au { display:block; flex:0 1 auto; min-width:60px; max-width:210px; line-height:24px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
        #bb .bba-zb { overflow:auto; min-height:0; flex:1; }
        #bb .bba-cnt { font-size:calc(14px * var(--bb-ts, 1)); color:var(--mu); font-weight:700 !important; }
        #bb .bba-pill { display:inline-flex; align-items:center; height:26px; padding:0 10px; border-radius:999px; border:1px solid var(--bd2); background:var(--sur2); font-size:calc(14px * var(--bb-ts, 1)); font-weight:700 !important; white-space:nowrap; color:var(--tx); }
        #bb .bba-pill.late { border-color:var(--rd); color:var(--rd); }
        #bb .bba-btn { height:26px; padding:0 10px; border-radius:8px; border:1.5px solid var(--bd2); background:var(--sur2); color:var(--tx); font-family:inherit; font-size:calc(14px * var(--bb-ts, 1)); font-weight:700 !important; cursor:pointer; white-space:nowrap; }
        #bb .bba-btn:hover { border-color:var(--mu); }
        #bb .bba-btn.on { background:var(--tx); color:var(--sur); border-color:var(--tx); }
        #bb .bba-top { flex:0.25 0 372px; display:flex; gap:8px; min-height:0; }   /* 제목줄 + 헤더 + 10줄 */
        #bb .bba-top > .bba-tasks { flex:1 1 0; min-width:0; }   /* 업무표를 좁혀서 '당일배정 현황' 열을 좌측으로 당김 */
        #bb .bba-top > .bba-campz { flex:0 0 20.7%; min-width:0; }   /* 남은 우측 빈 공간 = 사이트 점검 */
        #bb .bba-bottom { flex:1 1 0; min-height:150px; display:grid; grid-template-columns:minmax(0,5fr) minmax(0,5.5fr); grid-template-rows:minmax(0,1fr); gap:8px; }
        /* 업무표 */
        #bb .bba-th, #bb .bba-row { display:grid; grid-template-columns:28px minmax(0,1fr) 120px; gap:8px; align-items:center; padding:0 10px; }
        #bb .bba-th { position:sticky; top:0; z-index:2; background:var(--sur2); border-bottom:1px solid var(--bd); height:26px; font-size:calc(15px * var(--bb-ts, 1)); color:var(--mu); }
        #bb .bba-th span:last-child { text-align:center; }
        #bb .bba-row { min-height:30px; border-bottom:1px solid var(--bd); position:relative; }
        #bb .bba-row:hover { background:var(--sur2); }
        #bb .bba-row.cur { background:#fff3b5; }
        #bb .bba-row.late::before { content:""; position:absolute; left:0; top:0; bottom:0; width:4px; background:var(--rd); }
        #bb .bba-chk { padding:0; cursor:pointer; font-family:inherit; width:22px; height:22px; border-radius:6px; border:2px solid var(--bd2); background:var(--sur); display:grid; place-items:center; font-size:calc(16px * var(--bb-ts, 1)); line-height:1; color:transparent; }
        #bb .bba-row.done .bba-chk { background:#22a05a; border-color:#22a05a; color:#fff; }
        #bb .bba-txt { min-width:0; padding:4px 0; line-height:1.35; font-size:calc(16.5px * var(--bb-ts, 1)); color:var(--tx); }
        #bb .bba-txt .tm { color:var(--mu); font-variant-numeric:tabular-nums; }
        #bb .bba-txt .tag { color:var(--mu); font-size:calc(15px * var(--bb-ts, 1)); }
        #bb .bba-row.done .bba-txt { text-decoration:line-through; text-decoration-thickness:1.5px; color:var(--mu); }
        #bb .bba-txt .meta { font-size:calc(14px * var(--bb-ts, 1)); font-weight:700 !important; margin-left:6px; color:var(--rd); }
        #bb .bba-row.done .bba-txt .meta { color:#22a05a; }
        /* 임무 ON/OFF 자동 점검 표시 */
        #bb .bba-row.done.manfail .bba-chk { background:#f2b705; border-color:#d49b00; color:#fff; }
        #bb .bba-row.done.manfail .bba-txt .meta { color:#b07a00; }
        #bb .bba-row.done.byauto .bba-chk { box-shadow:0 0 0 2px #bfe8cf; }
        #bb .bba-row.bad .bba-chk { background:#d93a35; border-color:#d93a35; color:#fff; font-size:calc(17px * var(--bb-ts, 1)); }
        #bb .bba-row.bad { background:#fdecea; }
        #bb .bba-row.bad.cur { background:#fff3b5; }
        #bb .bba-row.bad .bba-txt .meta { color:#d93a35; }
        #bb .bba-row.retry .bba-chk { border-color:#d98a1c; color:#d98a1c; font-size:calc(17px * var(--bb-ts, 1)); }
        #bb .bba-row.retry .bba-txt .meta { color:#c97a10; }
        #bb .bba-row.run .bba-chk { border-color:#3b82f6; color:#3b82f6; font-size:calc(17px * var(--bb-ts, 1)); animation:bbaPulse 1s ease-in-out infinite; }
        #bb .bba-row.run .bba-txt .meta { color:#2563eb; }
        #bb .bba-row.sup .bba-chk { color:var(--mu); font-size:calc(17px * var(--bb-ts, 1)); }
        #bb .bba-row.sup .bba-txt .meta { color:var(--mu); }
        #bb .bba-row .meta.sch { color:var(--mu); font-weight:450 !important; }
        @keyframes bbaPulse { 50% { opacity:.35; } }
        #bb .bba-row.auto { user-select:none; -webkit-user-select:none; }
        #bb .bba-row .ach { display:inline-block; margin-left:5px; font-size:calc(14px * var(--bb-ts, 1)); line-height:1; padding:1px 4px; border-radius:6px; background:#e6efe1; color:#2c6b3f; cursor:help; }
        #bb .bba-row .ach.cfg { background:#fde9c8; color:#8a5a0a; }
        #bb .bba-row .ach.off { background:var(--sur2); color:var(--mu); }
        #bb .bba-row.dim { opacity:.6; }
        #bb .bba-row.dim .bba-txt { color:var(--mu); }
        #bb .bba-dash { width:22px; height:22px; display:grid; place-items:center; font-weight:900; color:var(--mu); user-select:none; }
        #bb .bba-row.dim:hover { background:transparent; }
        #bb .bba-row.dim .bba-who { filter:grayscale(.75); }
        #bb .bba-pill.bad { border-color:#d93a35; color:#d93a35; }
        #bb .bba-pill.au { cursor:pointer; max-width:230px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
        #bb .bba-pill.au.off { color:var(--mu); border-style:dashed; }
        #bb .bba-pill.au.run { border-color:#3b82f6; color:#2563eb; }
        #bb #bba-ap { position:absolute; z-index:40; width:372px; box-sizing:border-box; padding:10px 12px 12px; border-radius:12px; border:2px solid var(--bd2); background:var(--sur); box-shadow:0 8px 26px rgba(40,30,10,.32); font-size:calc(15px * var(--bb-ts, 1)); color:var(--tx); display:none; }
        #bb #bba-ap.open { display:block; }
        #bb #bba-ap.wide { width:560px; }
        #bb #bba-ap .ul { max-height:210px; overflow:auto; margin-top:4px; padding:2px 4px; border:1px solid var(--bd); border-radius:8px; }
        #bb #bba-ap.wide .rs { max-height:260px; }
        #bb #bba-ap .rs div > b { font-weight:700 !important; display:inline-block; margin-top:5px; }
        #bb #bba-ap .ph { display:flex; align-items:center; gap:8px; margin-bottom:4px; }
        #bb #bba-ap .ph b { flex:1; font-size:calc(16px * var(--bb-ts, 1)); font-weight:700 !important; }
        #bb #bba-ap .px { width:24px; height:24px; border-radius:6px; border:1.5px solid var(--bd2); background:var(--sur2); color:var(--tx); cursor:pointer; font-family:inherit; line-height:1; }
        #bb #bba-ap .pt { color:var(--mu); font-size:calc(14px * var(--bb-ts, 1)); line-height:1.4; margin-bottom:8px; max-height:34px; overflow:hidden; }
        #bb #bba-ap .sh { margin:8px 0 3px; font-size:calc(14px * var(--bb-ts, 1)); font-weight:700 !important; color:#2c6b3f; }
        #bb #bba-ap label { display:flex; align-items:center; gap:7px; min-height:28px; cursor:pointer; }
        #bb #bba-ap .u { padding:0 2px; border-radius:6px; }
        #bb #bba-ap .u:hover { background:var(--sur2); }
        #bb #bba-ap .u .nm { flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
        #bb #bba-ap .seg { display:inline-flex; border:1.5px solid var(--bd2); border-radius:7px; overflow:hidden; }
        #bb #bba-ap .seg button { border:0; background:var(--sur2); color:var(--mu); font-family:inherit; font-size:calc(14px * var(--bb-ts, 1)); font-weight:700 !important; padding:2px 10px; cursor:pointer; }
        #bb #bba-ap .seg button.on[data-w="on"] { background:#22a05a; color:#fff; }
        #bb #bba-ap .seg button.on[data-w="off"] { background:#d93a35; color:#fff; }
        #bb #bba-ap .u.dis .seg { opacity:.45; }
        #bb #bba-ap .seg button.on.run { background:#3b82f6; color:#fff; cursor:default; }
        #bb #bba-ap .lgt { display:flex; gap:4px; flex-wrap:wrap; margin-bottom:6px; }
        #bb #bba-ap .lgt button { height:24px; padding:0 8px; border-radius:7px; border:1.5px solid var(--bd2); background:var(--sur); color:var(--mu); font-family:inherit; font-size:calc(13.5px * var(--bb-ts, 1)); font-weight:700 !important; cursor:pointer; }
        #bb #bba-ap .lgt button.on { background:var(--tx); color:var(--sur); border-color:var(--tx); }
        #bb #bba-ap .pb .cf { font-size:calc(14.5px * var(--bb-ts, 1)); font-weight:700 !important; margin-right:auto; align-self:center; }
        #bb #bba-ap .tm { margin-top:8px; color:var(--mu); font-size:calc(14px * var(--bb-ts, 1)); line-height:1.45; }
        #bb #bba-ap .rs { margin-top:6px; padding:6px 8px; border-radius:8px; background:var(--sur2); font-size:calc(14px * var(--bb-ts, 1)); line-height:1.5; max-height:150px; overflow:auto; }
        #bb #bba-ap .rs .g { color:#22a05a; } #bb #bba-ap .rs .r { color:#d93a35; } #bb #bba-ap .rs .m { color:var(--mu); }
        #bb #bba-ap .pb { display:flex; gap:6px; margin-top:8px; justify-content:flex-end; }
        #bb .bba-who { height:26px; border-radius:6px; display:grid; place-items:center; font-weight:600 !important; font-size:calc(16px * var(--bb-ts, 1)); color:#1e1a12; background:hsl(var(--h) 58% var(--l,84%)); white-space:nowrap; overflow:hidden; }
        #bb .bba-empty { padding:24px 10px; text-align:center; color:var(--mu); }
        /* 우측 구역 */
        #bb .bba-right { display:grid; grid-template-rows:minmax(0,1fr); gap:8px; min-height:0; min-width:0; }
        #bb .bba-camp { display:flex; flex-wrap:wrap; gap:6px; padding:8px 10px; flex:1 1 auto; min-height:0; overflow-y:auto; align-content:flex-start; }
                #bb .bba-cb { display:inline-flex; align-items:center; gap:6px; height:28px; padding:0 11px 0 8px; border-radius:999px; border:1.5px solid var(--bd2); background:var(--sur2); color:var(--tx); font-family:inherit; font-size:calc(14.5px * var(--bb-ts, 1)); font-weight:700 !important; cursor:pointer; }
        #bb .bba-cb i { width:16px; height:16px; border-radius:5px; border:2px solid var(--bd2); background:var(--sur); display:grid; place-items:center; font-style:normal; font-size:calc(13px * var(--bb-ts, 1)); line-height:1; color:transparent; }
        #bb .bba-cb.on { background:#d6f5e3; border-color:#8fd3ac; color:#14532d; }
        #bb .bba-cb.on i { background:#22a05a; border-color:#22a05a; color:#fff; }
        #bb .bba-cb .cn { display:flex; flex-direction:column; align-items:flex-start; line-height:1.15; min-width:0; }
        #bb .bba-cb .n1 { white-space:nowrap; }
        #bb .bba-cb .t { font-size:calc(11.5px * var(--bb-ts, 1)); font-weight:400 !important; white-space:nowrap; opacity:.85; }
        #bb .bba-cb.two { height:auto; min-height:28px; padding:3px 12px 3px 8px; border-radius:15px; }
        #bb .bba-cb.bad { background:#fdecea; border-color:#e8a29f; color:#9b1c18; }
        #bb .bba-cb.bad i { background:#d93a35; border-color:#d93a35; color:#fff; font-size:calc(12px * var(--bb-ts, 1)); }
        #bb .bba-cb.manfail { background:#fff4c2; border-color:#e6c04a; color:#6b4f00; }
        #bb .bba-cb.manfail i { background:#f2b705; border-color:#d49b00; color:#fff; }
        #bb .bba-cb.run { border-style:dashed; color:var(--mu); }
        #bb .bba-cb.run i { color:var(--mu); }
        #bb .bba-memo { display:flex; flex-direction:column; flex:1; min-height:0; padding:8px 10px; gap:4px; }
        #bb .bba-memo textarea { flex:1; min-height:0; resize:none; border:1.5px solid var(--bd2); border-radius:8px; background:var(--sur2); color:var(--tx); padding:8px 10px; line-height:1.5; font-family:inherit; font-size:calc(15.5px * var(--bb-ts, 1)); box-sizing:border-box; }
        #bb .bba-memo textarea:focus { outline:2px solid #3b82f6; outline-offset:1px; }
        #bb .bba-memo .sv { font-size:calc(13px * var(--bb-ts, 1)); color:var(--mu); min-height:14px; }
        /* 순찰중단 팝업 */
        #bb .bba-hr .bd.sp { color:#c2375f; }
        #bb .bba-hr > .pls { display:flex; flex-wrap:wrap; gap:6px; }
        #bb .bba-pl.skip { opacity:.5; border-style:dashed; }
        #bb .bba-pl.fin { opacity:.82; }
        #bb .bba-pl.fin .nm { padding-top:13px; }
        #bb .bba-pl .fb { position:absolute; top:2px; right:3px; padding:1px 6px; border-radius:8px; background:#6b7280; color:#fff; font-size:calc(12px * var(--bb-ts, 1)); line-height:1.3; font-weight:700 !important; white-space:nowrap; }
        #bb .bba-pl.mon { border-color:#22a05a; outline:2px solid #22a05a; outline-offset:0; }
        #bb, #bb * , #bb button, #bb input, #bb textarea, #bb select { font-family:'Paperlogy','Lato',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif; }
        #bb #bba-sch { position:absolute; inset:0; z-index:1000; display:none; align-items:center; justify-content:center; background:rgba(0,0,0,.5); padding:14px; box-sizing:border-box; }
        #bb #bba-sch.open { display:flex; }
        #bb #bba-sch .sw { display:flex; flex-direction:column; width:min(820px, 100%); max-height:100%; min-height:0; border:2px solid var(--bd2); border-radius:14px; background:var(--bg); box-shadow:0 12px 40px rgba(0,0,0,.45); overflow:hidden; }
        #bb #bba-sch .sw .bba-zb { flex:1 1 auto; min-height:0; overflow:auto; }
        #bb .bba-mmb.stp { border-color:#d16a8a; }
        #bb .bba-mmb.stp.alert { background:#fde4e4; border-color:#e57373; color:#a32020; }   /* 마지막 점검 이후 새로 순찰중단된 기체가 있을 때 */
        #bb #bba-sb { padding:8px 10px; display:flex; flex-direction:column; gap:8px; }
        #bb .bba-hr { border:1.5px solid var(--bd2); border-radius:12px; background:var(--sur); padding:8px 12px 10px; }
        #bb .bba-hr .hh { display:flex; align-items:baseline; gap:8px; margin-bottom:6px; }
        #bb .bba-hr .hh b { font-size:calc(26px * var(--bb-ts, 1)); font-weight:700 !important; color:var(--tx); }
        #bb .bba-hr .bd { font-size:calc(14.5px * var(--bb-ts, 1)); font-weight:700 !important; color:#2e9a80; }
        #bb .bba-hr .bd.nx { color:#c98a2b; }
        #bb .bba-hr .sls { position:relative; display:flex; flex-direction:column; gap:8px; padding-left:20px; }
        #bb .bba-hr .sls::before { content:""; position:absolute; left:4px; top:8px; bottom:6px; width:2px; background:var(--bd2); }
        #bb .bba-sl { position:relative; display:flex; flex-direction:column; gap:4px; }
        #bb .bba-sl::before { content:""; position:absolute; left:-20px; top:4px; width:11px; height:11px; border-radius:50%; background:#c98a2b; border:2px solid var(--sur); box-sizing:border-box; }
        #bb .bba-sl .lb { font-size:calc(15.5px * var(--bb-ts, 1)); font-weight:700 !important; color:#c98a2b; font-variant-numeric:tabular-nums; }
        #bb .bba-sl .pls { display:flex; flex-wrap:wrap; gap:6px; }
        #bb .bba-pl { display:flex; flex-direction:column; min-width:80px; overflow:hidden; border:1.5px solid #8f8670; border-radius:8px; background:#e0dacb; text-align:center; position:relative; }
        #bb .bba-pl .nm { padding:3px 9px 2px; font-size:calc(16px * var(--bb-ts, 1)); line-height:1.2; font-weight:700 !important; white-space:nowrap; color:#2b2418; }
        #bb .bba-pl .tg { padding:1px 8px; font-size:calc(13px * var(--bb-ts, 1)); line-height:1.3; font-weight:700 !important; white-space:nowrap; border-top:1.5px solid #8f8670; }
        #bb #bba-memo { position:absolute; right:0; bottom:0; width:50%; z-index:8; display:none; flex-direction:column; border:2px solid var(--bd2); border-radius:8px; background:var(--bg); overflow:hidden; box-shadow:-6px 0 18px rgba(0,0,0,.18); }
        #bb #bba-memo.open { display:flex; }
        #bb #bba-memo .bba-zh .bba-cnt { white-space:normal; line-height:1.3; text-align:right; flex:1 1 140px; }
        #bb #bba-memo-cf { padding:8px 10px; border-bottom:1px solid var(--bd); background:#ffe2b8; color:#4a2a00; font-size:calc(16px * var(--bb-ts, 1)); display:flex; flex-wrap:wrap; gap:6px; align-items:center; }
        #bb #bba-memo-ta { flex:1 1 auto; width:100%; box-sizing:border-box; border:0; outline:0; resize:none; padding:12px 14px; font-family:inherit; font-size:calc(18px * var(--bb-ts, 1)); line-height:1.55; background:var(--sur); color:var(--tx); }
        #bb .bb-hd-rightwrap { overflow:visible; }
        #bb #bba-memob { height:26px; padding:0 10px; border-radius:8px; border:1.5px solid var(--bd2); background:var(--sur2); color:var(--tx); font-family:inherit; font-size:calc(16px * var(--bb-ts, 1)); font-weight:700 !important; cursor:pointer; white-space:nowrap; }
        #bb #bba-memob.on { background:#c9f0d6; color:#14532d; border-color:#7fcf9a; }
        #bb #bba-memob.warn { border-color:#e11d48; color:#b4123c; animation:bbaPatBtn 2.4s ease-in-out infinite; }
        #bb .bba-pr { display:flex; align-items:center; flex-wrap:wrap; gap:4px 6px; padding:5px 4px; border-top:1px solid var(--bd); }
        #bb .bba-pr:first-of-type { border-top:0; }
        #bb .bba-pr .n { min-width:104px; font-size:calc(15px * var(--bb-ts, 1)); font-weight:700 !important; color:var(--tx); }
        #bb .bba-pr .sub { font-size:calc(12.5px * var(--bb-ts, 1)); color:var(--mu); }
        #bb .bba-pr .c { padding:1px 8px; border-radius:8px; font-size:calc(13px * var(--bb-ts, 1)); line-height:1.4; font-weight:700 !important; white-space:nowrap; border:1.5px solid transparent; }
        #bb .bba-pr .c.ok { background:#c9f0d6; color:#14532d; border-color:#7fcf9a; }
        #bb .bba-pr .c.warn { background:#ffe2b8; color:#6b3a00; border-color:#e0a24d; }
        #bb .bba-pr .c.off { background:#e5e7eb; color:#374151; border-color:#aab0ba; }
        #bb .bba-pr .c.err { background:#ffd0d6; color:#7a1226; border-color:#e08a98; }
        #bb .bba-pr .c.mu { color:var(--mu); }
        #bb .bba-pr .rsn { margin-left:auto; font-size:calc(12.5px * var(--bb-ts, 1)); color:var(--mu); max-width:40%; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
        #bb .bba-pl.sus.new { outline:3px solid #e11d48; outline-offset:-1px; animation:bbaPatBlink 2.4s ease-in-out infinite; }
        @keyframes bbaPatBlink { 0%,100% { outline-color:rgba(225,29,72,0); } 50% { outline-color:#e11d48; } }
        #bb .bba-pr.new { background:rgba(225,29,72,.07); border-radius:6px; }
        #bb .bba-btn.alert { border-color:#e11d48; color:#b4123c; animation:bbaPatBtn 2.4s ease-in-out infinite; }
        @keyframes bbaPatBtn { 0%,100% { box-shadow:0 0 0 0 rgba(225,29,72,0); } 50% { box-shadow:0 0 0 3px rgba(225,29,72,.45); } }
        #bb .bba-pl.sus { background:#ffc4d4; max-width:150px; }
        #bb .bba-pl.sus .nm { color:#4a0f2b; overflow:hidden; text-overflow:ellipsis; }
        #bb .bba-pl.sus .rs { padding:1px 8px; font-size:calc(12.5px * var(--bb-ts, 1)); line-height:1.3; font-weight:700 !important; color:#4a0f2b; background:#ff9db7; border-top:1.5px solid #8f8670; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
        #bb .bba-pl.sus::before { content:""; position:absolute; inset:0; pointer-events:none; background:
            linear-gradient(to top right, transparent calc(50% - 1.5px), rgba(30,26,60,.32) calc(50% - 1.5px), rgba(30,26,60,.32) calc(50% + 1.5px), transparent calc(50% + 1.5px)),
            linear-gradient(to top left, transparent calc(50% - 1.5px), rgba(30,26,60,.32) calc(50% - 1.5px), rgba(30,26,60,.32) calc(50% + 1.5px), transparent calc(50% + 1.5px)); }
        `;
        document.head.appendChild(st);

        // ───────── 뼈대 ─────────
        const root = document.createElement('div');
        root.className = 'bba-root';
        root.innerHTML =
            '<div class="bba-bar">' +
              '<button class="bba-dbtn" data-k="dl" aria-expanded="false"><span class="l1">🚚 배달 현황 <span class="n" id="bba-n-dl">-</span><span class="ar">▾</span></span><span class="l2" id="bba-t-dl">--:-- 기준</span></button>' +
              '<button class="bba-dbtn" data-k="iv" aria-expanded="false"><span class="l1">🧑‍💻 개입 현황 <span class="ar">▾</span></span><span class="l2" id="bba-t-iv">--:-- 기준</span></button>' +
              '<button class="bba-dbtn" data-k="at" aria-expanded="false"><span class="l1">🪑 이석 현황 <span class="n" id="bba-n-at" title="현재 이석 인원">-</span><span class="ar">▾</span></span><span class="l2" id="bba-t-at">--:-- 기준</span></button>' +
              '<button class="bba-totb" id="bba-totb" title="합산 통계 — 개입 건수와 이석을 10분 단위 선그래프로 (근무자별 · 날짜별 / 전체)"><span class="l1">합산</span><span class="l2">통계</span></button>' +
              '<span class="bba-note" id="bba-src"></span>' +
            '</div>' +
            '<div id="bba-dr" class="none"></div>' +
            '<div class="bba-top">' +
            '<section class="bba-zone bba-tasks">' +
              '<div class="bba-zh">' +
                '<h2>일일 업무표</h2>' +
                '<span class="bba-cnt" id="bba-wd"></span>' +
                '<span class="bba-pill" id="bba-prog">완료 0/0</span>' +
                '<span class="bba-pill late" id="bba-late" style="display:none"></span>' +
                '<span class="bba-pill bad" id="bba-bad" style="display:none"></span>' +
                '<span class="bba-pill au" id="bba-auto"></span>' +
                '<button class="bba-btn" id="bba-reload" title="daily_tasks.json 다시 받기">새로고침</button>' +
              '</div>' +
              '<div class="bba-zb" id="bba-tb"><div class="bba-th"><span></span><span>기체 관리 : [HH:MM~HH:MM] 시간 사이트 / N호기 / 내용 / [요일]</span><span>당일배정 현황</span></div><div id="bba-rows"></div></div>' +
            '</section>' +
            '<section class="bba-zone bba-campz" id="bba-campz"><div class="bba-zh"><h2>사이트 점검</h2><span class="bba-cnt" id="bba-campn"></span></div>' +
              '<div class="bba-camp" id="bba-camp"></div></section>' +
            '</div>' +
            '<div class="bba-bottom">' +
              '<div id="bba-mmw"></div>' +
              '<div class="bba-right" id="bba-right">' +
              '</div>' +
            '</div>';
        bb.appendChild(root);
        // 버튼 줄을 '관제 센터' 제목 줄로 올림: 배달 로그·개입·이석 = 제목 박스 왼쪽, 다중/과학관 = 오른쪽 → 아래 그리드가 그만큼 길어짐
        try {
            const hd = bb.querySelector('.bb-hd');
            if (hd) { const bar = root.querySelector('.bba-bar'); const hb = document.createElement('div'); hb.className = 'bba-hdr2'; hd.appendChild(bar); hd.appendChild(hb); const tr = document.createElement('div'); tr.className = 'bba-hdr2r'; hb.appendChild(tr); const tb = $('bba-totb'); if (tb) tr.appendChild(tb); bar.classList.add('inhd'); root.classList.add('hdbar'); }
        } catch (e) { /* 무시 */ }

        // 아산 스테이그린 임무받기 카드 제거 (admin 전용)

        // 화면 높이에 맞춰 보드 높이를 줄여 위/아래가 잘리지 않게 함 (최대 1300, 줌 반영)
        function fitHeight() {
            try {
                const z = parseFloat(lsGet('bba_zoom', '0.8')) || 0.8;
                bb.style.height = Math.max(1000, Math.min(1300, Math.floor((window.innerHeight - 6) / z))) + 'px';
                bb.style.width = Math.max(1100, Math.min(2400, Math.floor(((document.documentElement.clientWidth || window.innerWidth) - 6) / z))) + 'px';   // 가로도 창 폭에 딱 맞춤 (반창 스냅 등)
            } catch (e) { /* 무시 */ }
        }
        fitHeight();
        window.addEventListener('resize', fitHeight);
        ['bb-zoom-in', 'bb-zoom-out'].forEach(id => { const b = $(id); if (b) b.addEventListener('click', () => setTimeout(fitHeight, 0)); });

        // ───────── 기존 그리드 옮겨 붙이기 ─────────
        const dr = $('bba-dr');
        const PANELS = [['dl', 'bb-dlog-panel'], ['iv', 'bb-iv-page'], ['at', 'bb-mm-page-att']];
        PANELS.forEach(([k, id]) => {
            const el = $(id);
            if (!el) { const b = bb.querySelector('.bba-dbtn[data-k="' + k + '"]'); if (b) { b.disabled = true; b.title = '이 그리드를 찾지 못했습니다'; } return; }
            el.classList.add('bba-p', 'bba-off');
            el.dataset.bba = k;
            try { el.inert = false; } catch (e) { /* 무시 */ }
            dr.appendChild(el);
        });
        const mm = $('bb-mm-page-multi');
        if (mm) { $('bba-mmw').appendChild(mm); }   // 다중 모니터링 기체 카드 화면은 숨김 (개입·이석 화면이 이 영역에 붙어 있어 빈 껍데기만 남김 — 피드 수신 없음)

        // 펼침 상태 (여러 개를 동시에 열 수 있음 — 나란히 표시)
        let open = [];
        try { open = JSON.parse(lsGet('bba_open', '[]')).filter(k => PANELS.some(p => p[0] === k)); } catch (e) { open = []; }
        open = open.slice(0, 1);
        function applyOpen() {
            PANELS.forEach(([k, id]) => { const el = $(id); if (el) el.classList.toggle('bba-off', !open.includes(k)); });
            bb.querySelectorAll('.bba-dbtn').forEach(b => {
                const on = open.includes(b.dataset.k);
                b.classList.toggle('on', on); b.setAttribute('aria-expanded', on);
                b.querySelector('.ar').textContent = on ? '▴' : '▾';
            });
            dr.classList.toggle('none', !open.length);
            lsSet('bba_open', JSON.stringify(open));
        }
        bb.querySelector('.bba-bar').addEventListener('click', e => {
            const b = e.target.closest('.bba-dbtn'); if (!b || b.disabled) return;
            const k = b.dataset.k;
            open = open.includes(k) ? [] : [k];   // 한 번에 하나만 열림
            applyOpen();
        });
        applyOpen();

        // 배달 로그 버튼의 건수 = 기존(숨겨진) 배달 로그 버튼의 숫자
        function syncDlCount() {
            try { const b = document.querySelector('#bb-fb-dlog b'); const n = $('bba-n-dl'); if (b && n) n.textContent = (b.textContent || '').trim() || '-'; } catch (e) { /* 무시 */ }
        }
        function syncAtCount() {   // 이석 현황 버튼의 '현재 이석 N명' = 이석 현황 제목에 이미 계산돼 있는 값
            try { const t = document.querySelector('#bb-att-title .n'); const n = $('bba-n-at'); if (n) { n.textContent = t ? (t.textContent || '').trim() : '-'; n.classList.toggle('hot', !!t && parseInt(t.textContent, 10) > 0); } } catch (e) { /* 무시 */ }
        }
        // 버튼 아래 줄: '##:## 기준' = 각 현황 화면이 이미 표시 중인 마지막 갱신 시각을 그대로 읽어 옴 (눌러 보지 않아도 실시간 갱신 여부 확인)
        function syncAsof() {
            [['dl', 'bb-dlog-note'], ['iv', 'bb-iv-stat'], ['at', 'bb-att-stat']].forEach(([k, id]) => {
                try {
                    const t = $('bba-t-' + k), src = document.getElementById(id); if (!t) return;
                    const tx = src ? (src.textContent || '').trim() : '', m = [...tx.matchAll(/(\d{1,2}):(\d{2})/g)].pop();   // 문구 앞쪽의 '08:00~23:00' 같은 운영시간이 아니라 마지막 시각을 사용
                    const warn = /⚠/.test(tx) || (src && src.classList.contains('warn'));
                    t.textContent = (warn ? '⚠ ' : '') + (m ? m[1].padStart(2, '0') + ':' + m[2] + ' 기준' : /야간|마감/.test(tx) ? tx.slice(0, 8) : '--:-- 기준');
                    t.classList.toggle('warn', !!warn);
                    t.title = tx || '아직 받은 데이터가 없습니다';
                } catch (e) { /* 무시 */ }
            });
        }
        syncDlCount(); syncAtCount(); syncAsof(); setInterval(() => { syncDlCount(); syncAtCount(); syncAsof(); }, 3000);

        // ───────── 순찰중단 (헤더의 ⛔ 순찰중단 버튼 → 팝업) ─────────
                //   데이터: patrol_status.json(순찰중단 기체 · 사유)
        const PS_URL = 'https://raw.githubusercontent.com/ubase00070/monitoring_data_vault/main/patrol_status.json';

        // ───────── 순찰중단 '지금 점검' ─────────
        //   순찰중단 목록의 기체마다 NCC 사이트 주소(/ko/monitoring/<번호>)를 숨김 iframe 으로 열어 '기체 카드가 있는지 · 전원 · 임무받기 ON/OFF' 를 읽는다.
        //   버튼을 눌렀을 때만 동작 · 사이트 단위로 한 곳씩(같은 주소의 기체는 한 번에) · 자동 점검과는 동시에 돌지 않음
        //   ※ 새 사이트/기체를 추가하려면: PAT_NAME_MAP 에 '기체 풀네임': '순찰 목록 이름' 을 넣고, 주소 번호는 CHG_SRC(무선충전 목록)나 PAT_EXTRA_ID 에 넣는다
        const PAT_NAME_MAP = {
            '용인 고진역 힐스테이트 1호기': '용인 고진', '경희대학교 국제캠퍼스 1호기': '경희대 1', '경희대학교 국제캠퍼스 2호기': '경희대 2',
            '성남시 판교역 1호기': '성남 판교', '성남시 서현역 1호기': '성남 서현', '성남시 율동공원 1호기': '성남 율동', '성남시 야탑역 1호기': '성남 야탑',
            '부산 EDC 호반써밋 1호기': '부산 호반 1', '부산 EDC 호반써밋 2호기': '부산 호반 2', '부산 EDC 수자인 1호기': '부산 수자인 1', '부산 EDC 수자인 2호기': '부산 수자인 2',
            '파주 디에트르더클래스 1호기': '파주', '잠실 리센츠 아파트 1호기': '리센츠 1', '잠실 리센츠 아파트 2호기': '리센츠 2',
            '평택고덕 디에트르 1호기': '평택 1', '평택고덕 디에트르 2호기': '평택 2', '부산 서면비스타동원 1호기': '부산 서면', '부천 위브 1호기': '부천 위브',
            '잠실 레이크팰리스 1호기': '잠실 레이크', '잠실 엘스 아파트 1호기': '엘스 1', '잠실 엘스 아파트 2호기': '엘스 2', '삼성인력개발원 1호기': '인력개발원',
            '고양 래미안 휴레스트 1호기': '고양 래미안', '강동현대홈타운 1호기': '강동현대홈타운', '창원대학교 1호기': '창원대 1', '창원대학교 2호기': '창원대 2',
            '한성대학교 1호기': '한성대', '김포풍무센트럴푸르지오 1호기': '김포 풍무', '강남 래미안블레스티지 1호기': '강남 래미안',
            '김포 캐슬앤파밀리에 1호기': '김포 1', '김포 캐슬앤파밀리에 2호기': '김포 2', '지제역 푸르지오엘리아츠 1호기': '지제',
            '부경대 1호기': '부경대', '부경대 2호기': '부경대', '롯데마트부산CFC(쉴더스) 1호기': '쉴더스',
            '두루아이 3호기': '두루아이 3', '두루아이 4호기': '두루아이 4', '두루아이 5호기': '두루아이 5', '중앙대학교 1호기': '중앙대',
            '잠실 르엘 1호기': '잠실 르엘', '신동백 롯데캐슬 에코1단지 1호기': '신동백', '청담르엘 1호기': '청담 르엘', '전주시 전주천 1호기': '전주천', '전주시 전주천(완산구) 1호기': '전주천(완산구)',
            '인재개발원 1호기': '인재개발원', '아주대학교 1호기': '아주대 1', '아주대학교 2호기': '아주대 2', '서강대학교 1호기': '서강대',
            '동백SK아펠바움 1차 1호기': '동백SK', '동대문구회기동 1호기(쉴드플러스)': '동대문구 회기동', '더샵남천프레스티지 1호기': '더샵남천',
            '한국장애인고용공단 1호기': '장애인고용공단 1', '한국장애인고용공단 2호기': '장애인고용공단 2', '서울 양원 LH 1단지 1호기': '양원LH',
            '한미반도체 1호기': '한미반도체', '순천향대학교 1호기': '순천향', '전주천(덕진구) 1호기': '전주천(덕진구)',
            '수원센트럴 1호기': '수원센트럴 1', '수원센트럴 2호기': '수원센트럴 2', '수원 힐스테이트푸르지오 1호기': '수원 힐스 1', '수원 힐스테이트푸르지오 2호기': '수원 힐스 2',
            '더샵지제역센트럴파크 1호기': '더샵지제 1', '더샵지제역센트럴파크 2호기': '더샵지제 2', '신대양제지반월2공장 1호기': '신대양',
            'DMZ 캠프 그리브스 1호기': 'DMZ', '광교 풍경채 1호기': '광교 풍경채', '광교풍경채(대체 기체) 1호기': '광교 풍경채'
        };
        const PAT_ALIAS = { '엘스': ['엘스 1', '엘스 2'] };   // 순찰 목록의 이름이 위 표와 번호 표기만 다른 것
        const PAT_SKIP = ['구리 롯데캐슬', '광교 풍경채'];      // 철수한 사이트 — 점검하지 않음
        const PAT_EXTRA_ID = {   // 무선충전 목록(CHG_SRC)에 없는 사이트의 NCC 주소 번호
            '용인 고진역 힐스테이트 1호기': 131, '잠실 리센츠 아파트 1호기': 46, '잠실 리센츠 아파트 2호기': 46, '평택고덕 디에트르 1호기': 105, '평택고덕 디에트르 2호기': 105,
            '부산 서면비스타동원 1호기': 66, '부천 위브 1호기': 72, '잠실 엘스 아파트 1호기': 75, '잠실 엘스 아파트 2호기': 75, '김포풍무센트럴푸르지오 1호기': 196,
            '김포 캐슬앤파밀리에 1호기': 108, '김포 캐슬앤파밀리에 2호기': 108, '부경대 1호기': 37, '부경대 2호기': 37, '지제역 푸르지오엘리아츠 1호기': 126,
            '아주대학교 1호기': 36, '아주대학교 2호기': 36, 'DMZ 캠프 그리브스 1호기': 82, '삼성인력개발원 1호기': 24, '신대양제지반월2공장 1호기': 229
        };
        const PAT_ID = {}, PAT_FULLS = {};   // PAT_ID[정규화한 풀네임] = 주소 번호 · PAT_FULLS[정규화한 짧은 이름] = [풀네임...]
        CHG_SRC.forEach(([id, names]) => names.forEach(n => { PAT_ID[normTxt(n)] = id; }));
        Object.keys(PAT_EXTRA_ID).forEach(n => { PAT_ID[normTxt(n)] = PAT_EXTRA_ID[n]; });
        Object.keys(PAT_NAME_MAP).forEach(f => { const k = normTxt(PAT_NAME_MAP[f]); (PAT_FULLS[k] = PAT_FULLS[k] || []).push(f); });
        const PAT_KEY = 'bba_pat_res';   // 마지막 점검 결과 (새로고침해도 유지)
        let patBusy = false, patMsg = '', patRes = (() => { try { const o = JSON.parse(lsGet(PAT_KEY, 'null')); if (o && o.at && Array.isArray(o.rows)) return { at: o.at, i: 0, n: 0, rows: o.rows, names: o.names || o.rows.map(r => r.short) }; } catch (e) { /* 무시 */ } return { at: 0, i: 0, n: 0, rows: [], names: [] }; })();
        function patNew() {   // 마지막 점검 이후 새로 순찰중단에 오른 기체 (점검 기록이 아직 없으면 비교할 기준이 없으니 비움)
            if (!patRes.at) return new Set();
            const done = new Set(patRes.names || []);
            return new Set(Object.keys(unitNotes).filter(n => !done.has(n)));
        }
        function patTargets(shorts) {   // 순찰중단 이름들 → { sites: [{id, units:[{short, full}]}], rows: [점검 결과 행] }
            const sites = {}, rows = [];
            shorts.forEach(short => {
                const row = { short, items: [], note: '' }; rows.push(row);
                if (PAT_SKIP.includes(short)) { row.note = '철수 — 점검 제외'; return; }
                const k = normTxt(short), fulls = [].concat(PAT_FULLS[k] || [], (PAT_ALIAS[short] || []).reduce((a, x) => a.concat(PAT_FULLS[normTxt(x)] || []), []));
                if (!fulls.length) { row.note = '이름 연결 없음'; return; }
                fulls.forEach(full => {
                    const id = PAT_ID[normTxt(full)];
                    if (!id) { row.note = '주소 미등록'; return; }
                    (sites[id] = sites[id] || { id, units: [] }).units.push({ short, full, row });
                });
            });
            return { sites: Object.keys(sites).map(id => sites[id]), rows };
        }
        async function patRun() {
            if (patBusy) return;
            const l = lockGet();
            if (autoBusy || campBusy || (l && l.tab !== TABID && Date.now() - l.t < 150000)) { patMsg = '다른 점검이 진행 중입니다. 끝난 뒤 다시 눌러 주세요'; renderSched(); return; }
            const shorts = Object.keys(unitNotes).sort((a, b) => a.localeCompare(b, 'ko'));
            if (!shorts.length) { patMsg = '점검할 순찰중단 기체가 없습니다'; renderSched(); return; }
            patMsg = ''; patBusy = true;
            const plan = patTargets(shorts);
            const prevRes = patRes, g3 = killGen; let killedP = false;
            patRes = { at: 0, i: 0, n: plan.sites.length, rows: plan.rows, names: shorts };
            renderSched();
            try {
                for (const site of plan.sites) {
                    if (g3 !== killGen) { killedP = true; break; }
                    const S = { k: '순찰 ' + site.id, id: site.id, pat: true, kw: /(?!)/, units: [] };
                    const units = site.units.map(x => U(x.full));
                    let R; try { R = await probeSite(S, units); } catch (e) { R = { err: 'noread', units: {}, cards: 0 }; }
                    if (R.err === 'killed' || g3 !== killGen) { killedP = true; break; }
                    site.units.forEach(x => { x.row.items.push({ full: x.full, id: site.id, err: R.err || null, cards: R.cards || 0, r: (R.units && R.units[x.full]) || { found: false } }); });
                    patRes.i++; renderSched(); await sleep(400);
                }
            } finally {
                patBusy = false; if (killedP) { patRes = prevRes; patMsg = '점검을 중단했습니다'; renderSched(); return; }   // Kill All — 지난 결과 그대로 둠
                patRes.at = Date.now();
                try { lsSet(PAT_KEY, JSON.stringify({ at: patRes.at, names: patRes.names, rows: patRes.rows.map(r => ({ short: r.short, note: r.note, items: r.items.map(x => ({ full: x.full, id: x.id, err: x.err, cards: x.cards, r: { found: !!(x.r && x.r.found), on: x.r ? x.r.on : null, pw: x.r ? x.r.pw : null } })) })) })); } catch (e) { /* 무시 */ }
                renderSched();
            }
        }
        function patHtml() {
            if (!patBusy && !patRes.at && !patMsg) return '<section class="bba-hr"><div class="hh"><b>점검 결과</b><span class="bd nx">아직 점검 기록이 없습니다 · 위의 \'지금 점검\'을 눌러 주세요</span></div></section>';
            const ERR = { timeout: '시간 초과', login: '로그인 필요', xorigin: '접근 불가', noread: '읽지 못함' };
            const chip = (c, t) => '<span class="c ' + c + '">' + esc(t) + '</span>';
            const sw = (v, lb) => v === true ? chip('ok', lb + ' ON') : v === false ? chip('warn', lb + ' OFF') : chip('mu', lb + ' ?');
            let h = '<section class="bba-hr"><div class="hh"><b>점검 결과</b><span class="bd nx">' +
                (patBusy ? '점검 중 ' + patRes.i + '/' + patRes.n + ' 사이트' : patRes.at ? '마지막 점검 ' + (new Date(patRes.at).toDateString() === new Date().toDateString() ? '' : (new Date(patRes.at).getMonth() + 1) + '/' + new Date(patRes.at).getDate() + ' ') + pad(new Date(patRes.at).getHours()) + ':' + pad(new Date(patRes.at).getMinutes()) : '') + '</span></div>';
            if (patMsg) h += '<div class="bba-empty" style="padding:8px">' + esc(patMsg) + '</div>';
            const isNew = patNew(), byName = {}; patRes.rows.forEach(r => { byName[r.short] = r; });
            const names = patBusy ? patRes.rows.map(r => r.short) : Object.keys(unitNotes).sort((a, b) => a.localeCompare(b, 'ko'));   // 지금 순찰중단인 기체만 (풀린 기체의 지난 결과는 숨김)
            h += names.map(nm => byName[nm] || { short: nm, items: [], note: '', fresh: true }).map(row => {
                let c = '';
                if (row.fresh) c = chip('err', '미점검 · 새로 추가됨');
                else if (row.note && !row.items.length) c = chip('mu', row.note);
                else if (!row.items.length) c = chip('mu', patBusy ? '대기 중…' : '—');
                else {
                    const found = row.items.filter(x => x.r && x.r.found), multi = row.items.length > 1;
                    if (found.length) c = found.map(x => (multi ? '<span class="sub">' + esc(x.full) + '</span>' : '') +
                        (x.r.pw === true ? chip('ok', '전원 ON') : x.r.pw === false ? chip('off', '전원 OFF') : chip('mu', '전원 ?')) + sw(x.r.on, '임무받기')).join('');
                    else if (row.items.some(x => x.err)) c = chip('err', '읽지 못함 · ' + (ERR[row.items.find(x => x.err).err] || row.items.find(x => x.err).err));
                    else c = chip('err', row.items.every(x => !x.cards) ? '카드 없음 (입고)' : '카드 없음');
                    if (row.note) c += chip('mu', row.note);
                }
                return '<div class="bba-pr' + (isNew.has(row.short) ? ' new' : '') + '"><span class="n">' + esc(row.short) + '</span>' + c + '<span class="rsn" title="' + esc(unitNotes[row.short] || '') + '">' + esc(unitNotes[row.short] || '') + '</span></div>';
            }).join('');
            return h + '</section>';
        }
        let unitNotes = {}, unitHourNotes = {}, schedAt = '', psAt = '';
        function suspReason(name, hh) {
            const clean = String(name || '').replace(/\s+/g, '');
            const gk = Object.keys(unitNotes).find(k => k.replace(/\s+/g, '') === clean);
            if (gk) return unitNotes[gk] || '순회 보류';
            const hk = Object.keys(unitHourNotes).find(k => k.replace(/\s+/g, '') === clean);
            if (hk && (unitHourNotes[hk].hours || []).includes(hh)) return unitHourNotes[hk].reason || '순찰 보류';
            return null;
        }
        function applyStatus(ps) {
            unitNotes = {}; unitHourNotes = {};
            const map = (ps && ps.unitStatusMap) || {};
            Object.keys(map).forEach(k => {
                const info = map[k]; if (!info) return;
                if (info.hourly && Array.isArray(info.hourly.hours) && info.hourly.hours.length) unitHourNotes[k] = info.hourly;
                if (info.status === 'suspended') unitNotes[k] = info.reason || '순회 보류';
            });
        }
        async function loadSched() {
            let ps = null;
            try { const r = await fetch(PS_URL + '?t=' + Date.now(), { cache: 'no-store' }); if (r.ok) { const tx = await r.text(); ps = JSON.parse(tx); lsSet('bba_ps_cache', tx); } } catch (e) { /* 캐시 사용 */ }
            if (!ps) { try { ps = JSON.parse(lsGet('bba_ps_cache', 'null')); } catch (e) { ps = null; } }
            applyStatus(ps);
            psAt = (ps && ps.updatedAt) || '';
            schedAt = pad(new Date().getHours()) + ':' + pad(new Date().getMinutes());
            renderSched();
        }
        function suspPill(n, reason, isNew) {
            return '<div class="bba-pl sus' + (isNew ? ' new' : '') + '"' + (isNew ? ' title="마지막 점검 이후 새로 순찰중단된 기체 — 지금 점검으로 다시 확인하세요"' : '') + '><span class="nm">' + esc(n) + '</span><span class="rs" title="' + esc(reason) + '">' + esc(reason) + '</span></div>';
        }
        function suspHtml() {
            const glob = Object.keys(unitNotes).sort((a, b) => a.localeCompare(b, 'ko')), patNewSet = patNew();
            const hourly = Object.keys(unitHourNotes).filter(k => !(k in unitNotes)).sort((a, b) => a.localeCompare(b, 'ko'));
            let h = '<section class="bba-hr"><div class="hh"><b>순찰중단</b><span class="bd sp">' + glob.length + '대</span></div>' +
                (glob.length ? '<div class="pls">' + glob.map(n => suspPill(n, unitNotes[n], patNewSet.has(n))).join('') + '</div>' : '<div class="bba-empty">현재 순찰중단 기체가 없습니다</div>') + '</section>' + patHtml();
            if (hourly.length) {
                h += '<section class="bba-hr"><div class="hh"><b>시간대 한정 보류</b><span class="bd nx">' + hourly.length + '대</span></div><div class="pls">' +
                    hourly.map(n => { const o = unitHourNotes[n]; return suspPill(n, (o.reason || '순찰 보류') + ' (' + (o.hours || []).join('·') + '시)'); }).join('') + '</div></section>';
            }
            return h;
        }
        function renderSched() {
            const box = $('bba-sb'); if (!box) return;
            const keep = box.scrollTop;
            const pb = $('bba-spc'); if (pb) { pb.disabled = patBusy; pb.textContent = patBusy ? '점검 중…' : '지금 점검'; pb.classList.toggle('alert', !patBusy && patNew().size > 0); }
            box.innerHTML = Object.keys(unitNotes).length || Object.keys(unitHourNotes).length || psAt ? suspHtml() : '<div class="bba-empty">순찰중단 데이터를 받지 못했습니다</div>';
            const u = $('bba-sat'); if (u) u.textContent = psAt ? '시트 갱신 ' + psAt : '';
            const xb = $('bba-xbtn'); if (xb) xb.classList.toggle('alert', !patBusy && patNew().size > 0);
            box.scrollTop = keep;
        }
        const schEl = document.createElement('div');
        schEl.id = 'bba-sch';
        schEl.innerHTML = '<div class="sw"><div class="bba-zh"><h2 id="bba-sth">⛔ 순찰중단</h2><span class="bba-cnt" id="bba-sat"></span><button class="bba-btn" id="bba-spc" title="순찰중단 기체의 사이트를 열어 기체 카드 유무 · 전원 · 임무받기 ON/OFF 를 확인합니다">지금 점검</button><button class="bba-btn" id="bba-sre">새로고침</button><button class="bba-btn" id="bba-scl">✕ 닫기</button></div><div class="bba-zb" id="bba-sb"></div></div>';
        bb.appendChild(schEl);   // #bb 안에 올려야 보드 테마·글자 크기를 그대로 따른다
        function openSch(on) {
            const open = on == null ? !schEl.classList.contains('open') : on;
            schEl.classList.toggle('open', open);
            if (open) { renderSched(); loadSched(); }
        }
        {   // 헤더: [일일 업무 배정표 자리] 오른쪽 아래 ⛔ 순찰중단 버튼 (기존 '일일 업무 배정표' 버튼 자리)
            const hb = bb.querySelector('.bba-hdr2');
            if (hb) {
                const xb = document.createElement('button');
                xb.id = 'bba-xbtn'; xb.className = 'bba-mmb stp'; xb.textContent = '⛔ 순찰중단'; xb.title = '현재 순찰중단된 기체와 사유 보기 · 지금 점검';
                hb.appendChild(xb);
                xb.addEventListener('click', () => openSch());
            }
        }
        $('bba-scl').addEventListener('click', () => openSch(false));
        $('bba-sre').addEventListener('click', () => loadSched());
        $('bba-spc').addEventListener('click', () => patRun());
        schEl.addEventListener('mousedown', e => { if (e.target === schEl) openSch(false); });   // 바깥 어두운 곳을 누르면 닫기
        document.addEventListener('keydown', e => { if (e.key === 'Escape' && schEl.classList.contains('open')) openSch(false); });
        loadSched();
        setInterval(() => { if (schEl.classList.contains('open')) renderSched(); }, 10 * 1000);   // 점검 진행 · 새 순찰중단 표시 반영 (조회 없음, 화면만 다시 그림)
        setInterval(loadSched, 5 * 60 * 1000);


        // ───────── 메모 (집 ↔ 회사 PC 넘겨받기) ─────────
        //   · 쓰는 동안은 이 PC 의 localStorage 에만 저장 (키 bba_memo).
        //   · 레포(monitoring_no_limit/bb_backup_memo.json — vercel api/battery 경유)에는 매일 07:30 · 17:30 에만 올린다 (그 사이 이 PC 에서 바꾼 내용이 있을 때만).
        //   · 메모 버튼을 열면 레포 파일을 읽어, 다른 PC 가 올린 더 새로운 메모가 있으면 가져온다. 양쪽이 모두 바뀌었으면 덮어쓰지 않고 어느 쪽을 쓸지 묻는다.
        //   · 시각이 지난 뒤에 보드를 켜도 바로 따라잡는다 (가장 최근 07:30/17:30 회차를 아직 못 했으면 실행).
        const MEMO_API = 'https://multimonitoring.vercel.app/api/battery', MEMO_NAME = 'memo', MEMO_KEY = 'bba_memo', MEMO_SLOTS = [[7, 30], [17, 30]], MEMO_MAX = 200000, MEMO_RETRY_MS = 5 * 60 * 1000;
        let memo = (() => { try { const o = JSON.parse(lsGet(MEMO_KEY, 'null')); if (o && typeof o.text === 'string') return { text: o.text, edited: +o.edited || 0, base: +o.base || 0, slot: +o.slot || 0 }; } catch (e) { /* 무시 */ } return { text: '', edited: 0, base: 0, slot: 0 }; })();
        let memoConf = null, memoBusy = false, memoMsg = '', memoTryAt = 0, memoIsOpen = false, memoTimer = null;   // memoConf = 충돌 시 레포의 메모 {text, at}
        const memoSave = () => { lsSet(MEMO_KEY, JSON.stringify(memo)); };
        const memoDirty = () => memo.edited > memo.base;
        const memoFmt = t => { if (!t) return '—'; const d = new Date(t); return (d.toDateString() === new Date().toDateString() ? '' : (d.getMonth() + 1) + '/' + d.getDate() + ' ') + pad(d.getHours()) + ':' + pad(d.getMinutes()); };
        function memoSlotTs(now, dir) {   // dir -1: 가장 최근에 지난 회차 · +1: 다음 회차
            const d = new Date(now); let best = dir < 0 ? 0 : Infinity;
            for (let k = -1; k <= 1; k++) MEMO_SLOTS.forEach(([h, m]) => {
                const t = new Date(d.getFullYear(), d.getMonth(), d.getDate() + k, h, m, 0, 0).getTime();
                if (dir < 0 ? (t <= now && t > best) : (t > now && t < best)) best = t;
            });
            return best;
        }
        async function memoRemote() {   // 레포의 메모 → { text, at(수정 시각) } | null(파일 없음)
            const r = await fetch(MEMO_API + '?name=' + MEMO_NAME, { cache: 'no-store' });
            if (!r.ok) throw new Error('읽기 ' + r.status);
            const j = await r.json(), d = j && j.data;
            return d && typeof d.text === 'string' ? { text: d.text, at: +d.updatedAt || 0 } : null;
        }
        async function memoPush() {
            const sent = { text: memo.text, at: memo.edited };
            const r = await fetch(MEMO_API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: MEMO_NAME, data: { v: 1, text: sent.text, updatedAt: sent.at } }) });
            let j = {}; try { j = await r.json(); } catch (e) { /* 무시 */ }
            if (!r.ok || j.ok === false) throw new Error('저장 ' + r.status);
            memo.base = Math.max(memo.base, sent.at); memoSave();   // 보내는 동안 더 쓴 내용은 아직 '변경 있음'으로 남는다
        }
        // push=true 면 이 PC 에서 바꾼 내용이 있을 때 레포에 올림. 항상 먼저 레포를 읽어 더 새로운 메모를 놓치지 않는다.
        async function memoSync(push) {
            if (memoBusy) return false; memoBusy = true; memoMsg = ''; memoDraw();
            let ok = false;
            try {
                const rem = await memoRemote();
                if (rem && rem.at > memo.base) {   // 이 PC 가 아직 못 본 더 새로운 메모가 레포에 있음
                    if (rem.text === memo.text) { memo.base = rem.at; memo.edited = Math.min(memo.edited, rem.at) || rem.at; memoSave(); memoConf = null; }
                    else if (!memoDirty()) { memo.text = rem.text; memo.base = memo.edited = rem.at; memoSave(); memoConf = null; memoFill(); }
                    else { memoConf = rem; throw new Error('충돌'); }
                }
                if (push && memoDirty()) await memoPush();
                memoConf = null; ok = true;
            } catch (e) { if (!memoConf) memoMsg = '네트워크 오류 (' + ((e && e.message) || '') + ')'; }
            finally { memoBusy = false; memoDraw(); }
            return ok;
        }
        function memoTick() {   // 30초마다: 가장 최근 07:30/17:30 회차를 아직 못 했으면 실행
            try { const o = JSON.parse(lsGet(MEMO_KEY, 'null')); if (o && +o.slot > memo.slot) memo.slot = +o.slot; } catch (e) { /* 무시 */ }
            const now = Date.now(), T = memoSlotTs(now, -1);
            if (memo.slot >= T || memoBusy || memoConf || now < memoTryAt) return;
            memoTryAt = now + MEMO_RETRY_MS;   // 실패하면 5분 뒤 다시
            memoSync(true).then(ok => { if (ok) { memo.slot = T; memoSave(); memoDraw(); } });
        }
        const memoEl = document.createElement('div');
        memoEl.id = 'bba-memo';
        memoEl.innerHTML = '<div class="bba-zh"><h2>📝 메모</h2><span class="bba-cnt" id="bba-memo-st"></span><button class="bba-btn" id="bba-memo-save" title="07:30 · 17:30 을 기다리지 않고 지금 레포에 올립니다">지금 저장</button><button class="bba-btn" id="bba-memo-cl">✕ 닫기</button></div>' +
            '<div id="bba-memo-cf" style="display:none"></div><textarea id="bba-memo-ta" spellcheck="false" maxlength="' + MEMO_MAX + '" placeholder="여기에 메모를 적으세요. 이 PC 에 바로 저장되고, 매일 07:30 · 17:30 에 레포로 올라가 다른 PC 에서 이어서 볼 수 있습니다."></textarea>';
        $('bb').appendChild(memoEl);
        function memoFill() { const ta = $('bba-memo-ta'); if (ta && document.activeElement !== ta && ta.value !== memo.text) ta.value = memo.text; }
        function memoDraw() {
            const st = $('bba-memo-st'), cf = $('bba-memo-cf'), btn = $('bba-memob'), sv = $('bba-memo-save');
            if (btn) { btn.classList.toggle('warn', !!memoConf); btn.classList.toggle('on', memoIsOpen); btn.textContent = memoConf ? '📝 메모 ⚠' : '📝 메모'; }
            if (!st) return;
            const nx = memoSlotTs(Date.now(), 1);
            st.textContent = (memoBusy ? '레포 확인 중… · ' : '') + '레포 저장본 ' + memoFmt(memo.base) + (memoDirty() ? ' · ● 변경 있음 (다음 자동 저장 ' + memoFmt(nx) + ')' : ' · 저장본과 같음') + (memoMsg ? ' · ' + memoMsg : '');
            if (sv) sv.disabled = memoBusy;
            if (memoConf) {
                cf.style.display = '';
                cf.innerHTML = '<b>다른 PC 에서 저장한 메모(' + memoFmt(memoConf.at) + ')와 이 PC 의 메모가 모두 바뀌었습니다.</b> 어느 쪽을 쓸까요?' +
                    '<button class="bba-btn" id="bba-memo-mine">이 PC 것으로 덮어쓰기</button><button class="bba-btn" id="bba-memo-theirs">레포 것 가져오기 (이 PC 것은 따로 보관)</button>';
                $('bba-memo-mine').onclick = async () => { memo.edited = Math.max(Date.now(), memoConf.at + 1); memo.base = memoConf.at; memoSave(); memoConf = null; await memoSync(true); };
                $('bba-memo-theirs').onclick = () => { try { lsSet('bba_memo_backup', JSON.stringify({ text: memo.text, at: Date.now() })); } catch (e) { /* 무시 */ } memo.text = memoConf.text; memo.base = memo.edited = memoConf.at; memoSave(); memoConf = null; memoFill(); memoDraw(); };
            } else { cf.style.display = 'none'; cf.innerHTML = ''; }
        }
        function openMemo() {
            memoIsOpen = !memoIsOpen;
            memoEl.classList.toggle('open', memoIsOpen);
            if (memoIsOpen) {
                const hd = document.querySelector('#bb .bb-hd'); memoEl.style.top = (hd ? hd.offsetTop + hd.offsetHeight : 64) + 'px';   // 헤더(줌·닫기 버튼)는 가리지 않고 그 아래 오른쪽 절반
                memoFill(); const ta = $('bba-memo-ta'); if (ta) ta.value = memo.text;
                memoSync(false).then(() => { memoFill(); try { $('bba-memo-ta').focus(); } catch (e) { /* 무시 */ } });   // 열 때 레포 파일을 읽어 더 새로운 메모가 있으면 가져옴
            }
            memoDraw();
        }
        (() => {
            const ta = $('bba-memo-ta'); let t = null;
            ['keydown', 'keyup', 'keypress'].forEach(ev => ta.addEventListener(ev, e => e.stopPropagation()));   // 보드/NCC 의 단축키와 겹치지 않게
            ta.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { memo.text = ta.value; memo.edited = Math.max(Date.now(), memo.base + 1); memoSave(); memoDraw(); }, 250); });
            $('bba-memo-cl').addEventListener('click', () => { if (memoIsOpen) openMemo(); });
            $('bba-memo-save').addEventListener('click', () => { memoMsg = ''; memoSync(true).then(ok => { if (ok) { memoMsg = '저장됨 ' + memoFmt(Date.now()); memoDraw(); } }); });
            const row = document.querySelector('#bb .bba-hdr2r');   // 헤더 오른쪽 열: [합산 통계][메모] 위 · 일일 업무 배정표 아래
            if (row) { const b = document.createElement('button'); b.id = 'bba-memob'; b.textContent = '📝 메모'; b.title = '메모 — 집/회사 PC 에서 이어 쓰기 (이 PC 에 바로 저장 · 매일 07:30 / 17:30 에 레포로 올림)'; row.appendChild(b); b.addEventListener('click', openMemo); }
            window.addEventListener('storage', e => { if (e.key !== MEMO_KEY) return; try { const o = JSON.parse(e.newValue || 'null'); if (o && typeof o.text === 'string') { memo = { text: o.text, edited: +o.edited || 0, base: +o.base || 0, slot: +o.slot || 0 }; memoFill(); memoDraw(); } } catch (x) { /* 무시 */ } });   // 같은 PC 의 다른 보드 탭에서 쓴 내용 반영
            memoDraw();
            memoTimer = setInterval(memoTick, 30 * 1000); setTimeout(memoTick, 6000);   // 켜자마자 지난 회차를 못 했으면 따라잡기
        })();

        try { ['bbaThemV2', 'bbaThemV1'].forEach(k => localStorage.removeItem(k)); } catch (e) { /* 무시 */ }   // 삭제된 THEM 기능이 저장해 둔 데이터 정리

        // ───────── 업무일 / 저장 ─────────
        const nowMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
        function workDay() { const d = new Date(); if (nowMin() < WD0) d.setDate(d.getDate() - 1); return d; }
        const wdKey = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
        const rel = m => (m - WD0 + 1440) % 1440;
        let curKey = '', chk = {}, camp = {}, auto = {}, campAuto = {}, chkUnsaved = false, autoUnsaved = false;   // *Unsaved: 저장소에 쓰지 못한 변경이 있음(저장 공간 부족) — 이 동안은 저장소 값으로 덮어쓰지 않고 메모리 값을 지킨다
        function loadDay() {
            const k = wdKey(workDay());
            if (k === curKey) return false;
            curKey = k;
            try { chk = JSON.parse(lsGet('bba_chk_' + k, '{}')) || {}; } catch (e) { chk = {}; }
            try { camp = JSON.parse(lsGet('bba_camp_' + k, '{}')) || {}; } catch (e) { camp = {}; }
            try { const LEG = { '아산 스테이그린': '아산', '가평 니모': '가평', '대관령 솔내음': '대관령', '파주 LGD': '파주LGD', '진천 힐사이드': '진천' }; Object.keys(LEG).forEach(o => { if (camp[o]) { if (!camp[LEG[o]]) camp[LEG[o]] = camp[o]; delete camp[o]; } }); } catch (e) { /* 무시 */ }   // 이름을 줄이기 전에 눌러 둔 오늘 기록 이어받기
            try { auto = JSON.parse(lsGet('bba_auto_' + k, '{}')) || {}; } catch (e) { auto = {}; }
            try { campAuto = JSON.parse(lsGet('bba_campauto_' + k, '{}')) || {}; } catch (e) { campAuto = {}; }
            try { migrateIds(); } catch (e) { /* 무시 */ }
            try {   // 지난 업무일 기록 정리 (최근 3일만 유지)
                const keep = new Date(k).getTime();
                for (let i = localStorage.length - 1; i >= 0; i--) {
                    const key = localStorage.key(i) || '';
                    const m = /^bba_(?:chk|camp|auto|campauto)_(\d{4}-\d{2}-\d{2})$/.exec(key);
                    if (m && keep - new Date(m[1]).getTime() > 3 * 864e5) localStorage.removeItem(key);
                }
            } catch (e) { /* 무시 */ }
            return true;
        }

        // ───────── daily_tasks.json ─────────
        const hm = s => { const m = /(\d{1,2}):(\d{2})/.exec(s || ''); return m ? (+m[1]) * 60 + (+m[2]) : null; };
        const HUEMAP = {};   // 근무자 이름 → '색상;--l:밝기%' (오늘 업무표에 나오는 이름끼리는 서로 다른 파스텔이 되도록 배정)
        const hue = n => { n = String(n); if (HUEMAP[n]) return HUEMAP[n]; let h = 0; for (const ch of n) h = (h * 31 + ch.charCodeAt(0)) % 360; return h + ';--l:84%'; };
        function buildHues(names) {   // 색상환을 N등분하고, 이름순으로 이웃한 사람끼리는 색이 멀어지도록 건너뛰며 배정 + 3단계 밝기로 한 번 더 구분
            Object.keys(HUEMAP).forEach(k => delete HUEMAP[k]);
            const ns = [...new Set(names.filter(x => x && !/없음/.test(x)))].sort((a, b) => a.localeCompare(b, 'ko')), N = ns.length; if (!N) return;
            const gcd = (a, b) => b ? gcd(b, a % b) : a; let step = Math.max(1, Math.round(N * 0.382)); while (gcd(step, N) !== 1) step++;
            const LV = [86, 78, 92];
            ns.forEach((n, i) => { const slot = (i * step) % N; HUEMAP[n] = (Math.round(slot * 360 / N + 8) % 360) + ';--l:' + LV[i % 3] + '%'; });
        }
        const hash = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
        let tasks = [];
        let monRows = [], sciTasks = [];   // 다중/서브 모니터링 시간대 행, 부산 국립과학관 업무 (업무표에는 안 나오고 '담당자 보기'에서만 사용)
        const INL_TAG = /\[(평일|주말|매일|[월화수목금토일](?:\s*,\s*[월화수목금토일])*)\]/g;   // 문구 중간에 붙은 요일 표시
        const tagDaysOf = g => g === '평일' ? [1, 2, 3, 4, 5] : g === '주말' ? [0, 6] : g === '매일' ? [0, 1, 2, 3, 4, 5, 6] : g.split(',').map(x => DAYS.indexOf(x.trim())).filter(x => x >= 0);
        function parseTasks(arr) {
            const out = [], monTmp = [], sciTmp = [], occ = {};
            (Array.isArray(arr) ? arr : []).forEach(t => {
                if (t && t.type === 'monitoring') { const mn = hm(t.rawTime); if (mn != null) monTmp.push({ s: mn, u: String(t.user == null ? '' : t.user).trim(), sub: String(t.subUser == null ? '' : t.subUser).trim() }); return; }   // 다중(user)·서브(subUser) 시간대 행은 업무표에서 제외
                if (!t) return;
                const c = String(t.content || ''), isSci = /부산\s*(국립\s*)?과학관/.test(c);   // 부산(국립)과학관 업무는 업무표에 표시하지 않음
                const r = /^\[(\d{1,2}:\d{2})(?:\s*~\s*(\d{1,2}:\d{2}))?\]/.exec(c);
                const s = r ? hm(r[1]) : hm(t.rawTime);
                if (s == null) return;
                const e = r && r[2] ? hm(r[2]) : s;
                const m = /\[([^\]]*)\]\s*(?:-\s*[^\[\]]*)?$/.exec(c);   // 끝의 [태그] (뒤에 ' - 주말 제외' 같은 설명이 붙어도 인식)
                const isTag = m && /평일|주말|매일|^\s*[월화수목금토일](\s*,\s*[월화수목금토일])*\s*$/.test(m[1]);
                const tag = isTag ? m[1].trim() : '';
                let days = null;
                if (tag === '평일') days = [1, 2, 3, 4, 5];
                else if (tag === '주말') days = [0, 6];
                else if (tag && tag !== '매일') days = tag.split(',').map(x => DAYS.indexOf(x.trim())).filter(x => x >= 0);
                if (days === null && /강남구\s*영동대로.*1:1/.test(c) && s !== 780 && s !== 840) days = [1, 2, 3, 4, 5];   // 토·일에는 강남구청 1:1 이 13~14시·14~15시만 있음 (태그가 없는 옛 형식 대비)
                if (days === null) { try { const tg = SIM.dayTags(c); if (tg.length && tg.every(Array.isArray)) days = [...new Set(tg.flat())]; } catch (e) { /* SIM 미준비 */ } }   // 끝이 아닌 곳에 적힌 [금,토,일] (세종 스마트시티 1:1 '… [금,토,일] / (월~목 다중관제진행)') · 태그 없는 세종 줄(월~목 휴무)도 엔진 규칙을 따른다
                let body = r ? c.slice(r[0].length) : c;
                if (isTag) body = body.replace(/\s*\[[^\]]*\]\s*(?:-\s*[^\[\]]*)?$/, '');
                const u0 = String(t.user == null ? '' : t.user).trim();
                if (isSci) { sciTmp.push({ s, e, u: u0, body: body.replace(/부산\s*(국립\s*)?과학관/g, '').replace(/\s+/g, ' ').trim(), days }); return; }
                const bd = body.trim(), prog = AUTO_SITES.filter(S => S.prog && S.kw.test(bd) && S.prog.test(bd)), lv = AUTO_SITES.filter(S => S.leave && S.kw.test(bd) && S.leave.test(bd));   // '임무 진행 중인지' 확인형 업무 / 삼평동 퇴근 업무(7호기 진행 중 + 나머지 OFF)
                const chg = CHG_RE.test(bd);   // 무선충전 기체 주차 상태(충전중) 확인 업무
                const after18 = s >= 1080 || s < 420;   // 18:00 ~ 다음날 07:00 시작 업무는 점검·체크 대상이 아님 — 회색(담당자만 표시)
                const dash = after18 || (/양원\s*LH.*주행/.test(c) && (s >= 1200 || s <= 360)) || (chg && s === 1380);   // 체크하지 않는 업무: 양원LH 관제 주행 20시~06시 · 23:00 무선충전 주차 상태 → 체크박스에 '-' 로 고정 (집계·자동 점검 제외)
                const gs = chg ? [] : AUTO_SITES.filter(S => S.grid && S.kw.test(bd));   // 강남구 영동대로 1:1 → 강남구청 업무 번호 확인형
                const dirs = chg ? [{ g: null, w: 'chg' }] : gs.length ? [{ g: null, w: 'grid' }] : prog.length ? [{ g: null, w: 'run' }] : parseDirs(bd), sites0 = chg ? CHG_SITES : gs.length ? gs : prog.length ? prog : lv.length ? [...lv, ...AUTO_SITES.filter(S => !S.grid && !S.prog && !S.leave && !/^성남 삼평동/.test(S.k) && S.kw.test(bd))] : AUTO_SITES.filter(S => !S.grid && !S.prog && !S.leave && S.kw.test(bd));   // 삼평동 퇴근 + 다른 사이트(예: '삼평동 대기장소2 퇴근 및 임무 OFF / 수원 힐스 푸르지오 임무 OFF')가 한 줄이면 둘 다 점검
                /* 한 줄에 사이트가 여럿이고 사이트마다 요일 표시가 따로 붙은 경우('역삼 요기요[매일] / 수원 푸르지오 [주말]'): 사이트 이름 뒤에 처음 나오는 [요일] 표시를 그 사이트의 요일로 본다 (다음 사이트 이름 앞까지).
                   표시가 없으면 줄 전체의 요일(끝의 [평일] 등)을 따르고, 그것도 없는데 평일에만 운영하는 사이트(wdOnly: 성남 삼평동·서현동)면 주말에는 건너뜀 */
                const dowT = workDay().getDay(), offSites = [], idxS = sites0.map(S => { const k = new RegExp(S.kw.source, S.kw.flags.replace('g', '')).exec(bd); return k ? k.index : -1; });
                const sites = chg ? sites0 : sites0.filter((S, i) => {
                    let g = null;
                    if (idxS[i] >= 0) { let end = bd.length; idxS.forEach((x, j) => { if (j !== i && x > idxS[i] && x < end) end = x; }); const q = INL_TAG.exec(bd.slice(idxS[i], end)); INL_TAG.lastIndex = 0; if (q) g = tagDaysOf(q[1]); }
                    const ok = g ? g.includes(dowT) : (days === null && S.wdOnly) ? (dowT >= 1 && dowT <= 5) : true;
                    if (!ok) offSites.push(S.k); return ok;
                });
                const oc = occ[c] = (occ[c] || 0) + 1;   // id 는 담당자와 무관하게 '업무 문구(+같은 문구 순번)' 로만 만든다 — 당일 배정자가 바뀌어도 체크/점검 기록이 사라지지 않도록
                out.push({ id: hash('c|' + c + '|' + oc), lid: hash(u0 + '|' + c), u: u0, head: r ? r[0] : '', body: bd, tag: tag ? '[' + tag + ']' : '', s, e, days, dirs, sites, offSites, chg, dash, after18,
                    auto: !dash && dirs.length > 0 && sites.length > 0 && (chg || prog.length > 0 || !AUTO_SKIP_RE.test(bd)) });   // 임무 ON/OFF 가 적힌 업무 중 점검 가능한 사이트(제외 단어 없음, 18시 이전)
            });
            out.sort((a, b) => rel(a.s) - rel(b.s));
            tasks = out; monRows = monTmp; sciTasks = sciTmp;
            try { buildHues(out.map(t => t.u)); } catch (e) { /* 색 배정 실패 시 기본 해시 색 */ }
            try { migrateIds(); } catch (e) { /* 무시 */ }
        }
        function migrateIds() {   // 예전 id(담당자 포함)로 저장된 오늘의 체크·점검 기록을 새 id 로 이어받기
            if (!curKey) return;
            let c1 = false, a1 = false, cs = {}, as = {};
            try { cs = JSON.parse(lsGet('bba_chk_' + curKey, '{}')) || {}; as = JSON.parse(lsGet('bba_auto_' + curKey, '{}')) || {}; } catch (e) { return; }
            tasks.forEach(t => { if (t.lid && t.lid !== t.id) { if (cs[t.lid] && !cs[t.id]) { cs[t.id] = cs[t.lid]; c1 = true; } if (as[t.lid] && !as[t.id]) { as[t.id] = as[t.lid]; a1 = true; } } });
            if (c1) lsSet('bba_chk_' + curKey, JSON.stringify(cs)); if (a1) lsSet('bba_auto_' + curKey, JSON.stringify(as));
            if (c1 || a1) { try { reloadChk(); reloadAuto(); } catch (e) { /* 무시 */ } }
        }
        let srcMsg = '';
        async function loadTasks() {
            try {
                const res = await fetch(TASKS_URL + '?t=' + Date.now(), { cache: 'no-store' });
                if (!res.ok) throw new Error('HTTP ' + res.status);
                const txt = await res.text();
                const json = JSON.parse(txt);
                lsSet('bba_tasks_cache', txt);
                try {   // admin 전용 전체 행 파일 (없거나 실패해도 기존 기능에는 영향 없음)
                    const rf = await fetch(TASKS_FULL_URL + '?t=' + Date.now(), { cache: 'no-store' });
                    if (rf.ok) { const ft = await rf.text(); JSON.parse(ft); lsSet('bba_tasks_full', ft); }
                } catch (ef) { /* 무시 */ }
                parseTasks(json);
                try { if (typeof simOnNewJson === 'function') simOnNewJson(txt); } catch (e2) { /* 무시 */ }
                srcMsg = '업무표 ' + pad(new Date().getHours()) + ':' + pad(new Date().getMinutes()) + ' 갱신';
            } catch (e) {
                try { parseTasks(JSON.parse(lsGet('bba_tasks_cache', '[]'))); } catch (e2) { tasks = []; }
                srcMsg = '업무표 불러오기 실패 — ' + (tasks.length ? '저장본 표시' : '데이터 없음');
                console.warn('[BBA] daily_tasks.json 불러오기 실패:', e && e.message);
            }
            const el = $('bba-src'); if (el) el.textContent = srcMsg;
            renderTasks(); try { drawMmp(); } catch (e) { /* 아직 준비 전 */ }
            setTimeout(autoTick, 1500);   // 업무표를 새로 받았으면 점검할 것이 있는지 바로 확인
        }

        // ───────── 임무 ON/OFF 자동 점검: 업무 문구 분석 · 저장 ─────────
        const siteByKey = k => AUTO_SITES.find(s => s.k === k) || null;
        const dimOf = t => !!t.dash;   // 체크하지 않는 업무('-' 고정)는 집계·지연 판단·자동 점검에서 제외 — 18:00 이후 업무(after18)도 포함 (회색 · 담당자만 표시)
        function parseDirs(body) {
            const re = /(?:(주간|야간)\s*)?임무(?:\s*받기)?\s*(ON|OFF)\b/gi, out = []; let m;
            while ((m = re.exec(body))) out.push({ g: m[1] || null, w: m[2].toLowerCase() });
            return out;
        }
        function dirAfterKw(body, kw) {   // 사이트 이름(kw)이 처음 나온 자리 뒤의 첫 ON/OFF — 없으면 null
            const k = new RegExp(kw.source, kw.flags.replace('g', '')).exec(body || ''); if (!k) return null;
            const re = /임무(?:\s*받기)?\s*(ON|OFF)\b/gi; re.lastIndex = k.index;
            const m = re.exec(body); return m ? m[1].toLowerCase() : null;
        }
        const cfgAll = () => { try { return JSON.parse(lsGet('bba_auto_cfg', '{}')) || {}; } catch (e) { return {}; } };   // 업무별 기체 선정 (날짜와 무관하게 유지)
        function defaultsFor(t) {   // 설정을 저장하기 전의 기본 점검 대상: 사이트 기체 전부 + 문구의 ON/OFF (주/야간 묶음이 있는 사이트는 문구/시각에 맞는 묶음만)
            const res = [], seen = new Set(), put = (S, u, w) => { const key = S.k + '|' + u.n; if (!seen.has(key)) { seen.add(key); res.push({ k: S.k, n: u.n, w }); } };
            t.sites.forEach(S => {
                if (S.def) { S.def(t).forEach(x => put(S, S.units[x.i], x.w)); }
                else if (S.units.some(u => u.g)) {
                    t.dirs.forEach(d => {
                        const g = d.g || (t.s < (S.dayUntil || 15 * 60) ? '주간' : '야간');
                        S.units.filter(u => u.g === g).forEach(u => put(S, u, d.w));
                    });
                } else {
                    let ws = [...new Set(t.dirs.map(d => d.w))];
                    if (ws.length > 1) { const w1 = dirAfterKw(t.body, S.kw); ws = w1 ? [w1] : ws; }   // ON/OFF 가 섞인 문구(예: '삼평동 임무받기 OFF / 서현동 … 임무 ON')는 사이트 이름 바로 뒤에 나오는 ON/OFF 를 그 사이트의 방향으로 본다
                    if (ws.length === 1) S.units.forEach(u => put(S, u, ws[0]));
                }
            });
            return res;
        }
        function effOf(t) {   // 이 업무에 실제로 적용되는 점검 설정 {on, u:[{k,n,w}], pw}
            const c = cfgAll()[t.id];
            let u = c && Array.isArray(c.u) ? c.u : defaultsFor(t);
            u = u.filter(x => { const S = siteByKey(x.k); return S && !(t.offSites || []).includes(x.k) && (S.id || S.grid) && S.units.some(y => y.n === x.n) && (x.w === 'on' || x.w === 'off' || x.w === 'run' || x.w === 'chg' || x.w === 'grid'); });
            return { on: !(c && c.on === false), u, pw: c && typeof c.pw === 'boolean' ? c.pw : null, custom: !!c };
        }
        const pwRule = (e, S) => (e.pw === null ? !!S.powerOnly : e.pw);
        const dayStartTs = () => { const d = workDay(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(); };
        function timingOf(t) { const S = t.sites.find(x => x.at || x.extra); return { at: (S && S.at) || AUTO_RANGE_AT, delay: AUTO_DELAY_MIN + ((S && S.extra) || 0) }; }   // 사이트별 점검 기준(시작/끝)과 추가 지연
        // 재점검까지의 시간: 충전 점검 5분 / 사이트에 retryMs 가 있으면 그 시간 / 그 밖에는 AUTO_RETRY_MS
        const retryMsOf = t => (t.chg ? CHG_RETRY_MS : ((t.sites.find(x => x.retryMs) || {}).retryMs || AUTO_RETRY_MS));
        // plan:'front' 사이트(역삼·성수 요기요): 앞시각 +2분, 앞시각 +6분, 그래도 안 되면 뒷시각 정각에 마지막 1회 (뒷시각이 없는 단일 시각 업무는 앞의 2회까지)
        function attemptsOf(t) {
            if (t.chg) return [CHG_AT[t.s] != null ? CHG_AT[t.s] : t.s - 30].map(m => dayStartTs() + m * 60000);   // 무선충전(⚡) 점검: 업무 시각보다 앞서 딱 1회 (10:00→09:30 · 13:00→12:30 · 17:55→17:30, 그 밖의 시각은 30분 전). 재점검 없음
            const fr = t.sites.filter(x => x.plan === 'front'); if (!fr.length) return null;
            if (fr.length < t.sites.length && t.e - t.s > 5) return null;   // 앞쪽 시각에 준비되는 사이트(역삼·성수)와 뒤쪽에 맞춰 끝나는 사이트(송도·서현동·삼평동 등)가 한 줄에 섞인 긴 업무(예: 10:00~11:00)는 '끝 시각 +1분' 한 번에 점검 — 앞시각에 점검하면 뒤쪽 사이트가 아직 준비 전이라 실패로 보임
            let e = t.e; if (e < t.s) e += 1440;
            const a = [t.s + 2, t.s + 6]; if (e > t.s + 5) a.push(e);
            return a.map(m => dayStartTs() + m * 60000);
        }
        const gridOnly = t => !!(t.sites && t.sites.length && t.sites.every(x => x.grid));
        const maxTriesOf = t => { const a = attemptsOf(t); return a ? a.length : (gridOnly(t) ? GRID_MAX_TRIES : AUTO_MAX_TRIES); };
        function dueTs(t) {
            const at = attemptsOf(t); if (at) return at[0]; const tm = timingOf(t); let m = tm.at === 'start' ? t.s : t.e; if (m < t.s) m += 1440; return dayStartTs() + (m + tm.delay) * 60000; }
        const todayOk = t => !t.days || t.days.includes(workDay().getDay());
        const hmOf = ts => { const d = new Date(ts); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
        const autoKey = () => 'bba_auto_' + curKey;
        function reloadAuto() { if (autoUnsaved) { if (lsSet(autoKey(), JSON.stringify(auto))) autoUnsaved = false; return; } try { auto = JSON.parse(lsGet(autoKey(), '{}')) || {}; } catch (e) { auto = {}; } }
        function reloadChk() { if (chkUnsaved) { if (lsSet('bba_chk_' + curKey, JSON.stringify(chk))) chkUnsaved = false; return; } try { chk = JSON.parse(lsGet('bba_chk_' + curKey, '{}')) || {}; } catch (e) { /* 그대로 */ } }
        function autoPut(id, rec) { reloadAuto(); if (rec === null) delete auto[id]; else auto[id] = rec; autoUnsaved = !lsSet(autoKey(), JSON.stringify(auto)); }
        // ── 자동점검 기본값: 최윤혁 근무일 퇴근 후(18~07시)에 연 화면은 꺼짐 ──
        //   · 월별 근무표(monitoring_data_vault/monthly_schedule)에서 최윤혁의 근무일·근무시간을 읽어 1시간 저장(bba_chi_YYYY-MM). 못 받으면 기본값은 그대로 '켜짐'
        //   · 사용자가 ⏸/🔍 알약을 직접 누르면 그 업무일에는 누른 값이 우선(bba_auto_ov = {d: 업무일, v: 0|1})
        const AUTO_OFF_NAME = '최윤혁', CHI_TTL = 3600 * 1000;
        const chiKey = wd => 'bba_chi_' + wd.getFullYear() + '-' + pad(wd.getMonth() + 1);
        function chiRead(wd) { try { const o = JSON.parse(lsGet(chiKey(wd), 'null')); return o && o.w ? o : null; } catch (e) { return null; } }
        let chiBusy = false;
        async function chiLoad(force) {
            const wd = workDay(), c = chiRead(wd);
            if (chiBusy || (c && !force && Date.now() - c.at < CHI_TTL)) return;
            chiBusy = true;
            try {
                const y = wd.getFullYear(), m = wd.getMonth() + 1, ac = new AbortController(), tm = setTimeout(() => ac.abort(), 8000);
                const res = await fetch('https://raw.githubusercontent.com/ubase00070/monitoring_data_vault/main/monthly_schedule/schedule_for_mobile_' + y + '-' + pad(m) + '.json?t=' + Date.now(), { cache: 'no-store', signal: ac.signal }); clearTimeout(tm);
                if (!res.ok) throw new Error('HTTP ' + res.status);
                const js = await res.json(), st = (js.staff || []).find(x => x && x.name === AUTO_OFF_NAME), w = {};
                if (st && st.schedule) Object.keys(st.schedule).forEach(k => { const v = st.schedule[k]; if (v && typeof v === 'object' && (v.present === true || v.status === 'work')) w[k] = 1; });
                const tm2 = String((st && st.workTime) || '').replace(/;/g, ':').match(/(\d{1,2}):(\d{2})/);
                lsSet(chiKey(wd), JSON.stringify({ at: Date.now(), w, s: tm2 ? (+tm2[1]) * 60 + (+tm2[2]) : WD0 }));
            } catch (e) { console.warn('[BBA] ' + AUTO_OFF_NAME + ' 근무표 받기 실패 — 자동점검 기본값은 켜짐 유지:', e && e.message); }
            finally { chiBusy = false; try { drawAutoPill(); } catch (e) { /* 무시 */ } }
        }
        //   · 목적: 회사 PC 는 낮 동안 계속 돌려야 하고, 퇴근 뒤 집에서 같은 admin 을 새로 켤 때는 이미 회사에서 점검했으니 또 돌릴 필요가 없음
        //   · 그래서 '페이지를 연(새로고침한) 시각'이 18:00~07:00 이고 그 업무일이 최윤혁 근무일일 때만 기본 꺼짐. 회사 PC 처럼 낮에 열어 둔 화면은 18시가 지나도 그대로 켜짐 유지
        const LOAD_NIGHT = nowMin() >= 18 * 60 || nowMin() < WD0;   // 이 화면을 연 시각 (한 번만 판정)
        function chiOnDuty() {   // 이 화면이 밤(18~07시)에 열렸고, 그 업무일이 최윤혁 근무일인가
            if (!LOAD_NIGHT) return false;
            const wd = workDay(), c = chiRead(wd); return !!(c && c.w[(wd.getMonth() + 1) + '/' + wd.getDate()]);
        }
        function autoOv() { try { const o = JSON.parse(lsGet('bba_auto_ov', 'null')); return o && o.d === wdKey(workDay()) ? o.v : null; } catch (e) { return null; } }
        const autoEnabled = () => {
            if (lsGet('bbaAutoOff', '') === '1') return false;
            const ov = autoOv(); if (ov === 0 || ov === 1) return ov === 1;
            if (lsGet('bba_auto_on', '1') === '0') return false;
            return !chiOnDuty();
        };
        const autoOffByChi = () => lsGet('bbaAutoOff', '') !== '1' && autoOv() === null && lsGet('bba_auto_on', '1') !== '0' && chiOnDuty();
        const sleep = ms => new Promise(r => setTimeout(r, ms));
        // 여러 보드 탭이 같은 PC 에서 열려 있어도 점검 iframe 은 한 번에 하나만 (잠금은 localStorage, 150초 안 갱신되면 무효)
        const TABID = Math.random().toString(36).slice(2);
        const lockGet = () => { try { return JSON.parse(lsGet('bba_auto_lock', 'null')); } catch (e) { return null; } };
        function lockTake(ids, site) {
            const l = lockGet(), now = Date.now();
            if (l && l.tab !== TABID && now - l.t < 150000) return false;
            lsSet('bba_auto_lock', JSON.stringify({ tab: TABID, t: now, ids, site: site || '' }));
            const v = lockGet(); return !!(v && v.tab === TABID);
        }
        function lockFree() { const l = lockGet(); if (l && l.tab === TABID) { try { localStorage.removeItem('bba_auto_lock'); } catch (e) { /* 무시 */ } } }
        const runningIds = () => {   // 점검 중인 업무 — 잠금이 최근(90초) 것이고, 이 탭의 잠금이면 실제로 이 탭이 점검 중일 때만
            const l = lockGet(); if (!l || !l.ids || Date.now() - l.t >= 90000) return [];
            if (l.tab === TABID && !autoBusy && !campBusy) { lockFree(); return []; }
            return l.ids;
        };

        // ───────── 점검용 숨김 iframe: 사이트 페이지를 열어 기체 카드의 임무받기 스위치 · 전원을 읽는다 ─────────
        const NCC_ORIGIN = /(^|\.)neubility\.ai$/.test(location.hostname) ? location.origin : 'https://ncc.neubility.ai';
        function cardMatches(txt, u) {   // 카드 글자(공백 제거) 안에 기체 이름이 있고, 앞뒤가 숫자가 아닐 것 (1호기 ↔ 11호기 혼동 방지) · u.inc = 이름이 '포함'만 되면 일치(한미반도체 → '한미반도체 1호기')
            return u.m.some(tok => {
                const t = normTxt(tok); if (!t) return false;
                if (u.inc) return txt.indexOf(t) >= 0;
                for (let i = txt.indexOf(t); i >= 0; i = txt.indexOf(t, i + 1)) {
                    if (!/\d/.test(txt.charAt(i - 1) || ' ') && !/\d/.test(txt.charAt(i + t.length) || ' ')) return true;
                }
                return false;
            });
        }
        function readSwitch(sw) {
            const input = sw.querySelector('input[type="checkbox"]');
            if (input) return input.checked;
            const aria = sw.querySelector('[role="switch"],[aria-checked]');
            if (aria) return aria.getAttribute('aria-checked') === 'true';
            const ds = sw.querySelector('[data-state]');
            if (ds) return ds.getAttribute('data-state') === 'checked';
            return null;
        }
        function readPower(card) {   // '로봇 전원' 행: 꺼짐 → false, 켜짐 → true, 못 읽음 → null
            let best = null, bestLen = Infinity;
            card.querySelectorAll('div,span,p,li').forEach(el => {
                const t = el.textContent.replace(/\s+/g, ' ').trim();
                if (!t.startsWith('로봇 전원') || t.length <= 5) return;
                if (t.length < bestLen) { best = t; bestLen = t.length; }
            });
            if (best === null) return null;
            const raw = best.replace(/^로봇 전원\s*/, '');
            return raw.includes('꺼짐') ? false : raw.includes('켜짐') ? true : null;
        }
        function readCharge(card) {   // '로봇 전원' 행에서 번개(⚡) 표시와 배터리 수치를 읽는다 → {ch, bat, row}
            let best = null, bl = Infinity;
            card.querySelectorAll('div,span,p,li').forEach(el => {
                const t = el.textContent.replace(/\s+/g, ' ').trim();
                if (!t.startsWith('로봇 전원') || t.length <= 5) return;
                if (t.length < bl) { best = el; bl = t.length; }
            });
            if (!best) return null;
            const txt = best.textContent.replace(/\s+/g, ' ').trim(), m = /배터리\s*(\d{1,3})\s*%/.exec(txt);
            const ch = /⚡|충전/.test(txt) || /icon-bolt|bolt-wireless/i.test(best.innerHTML);   // NCC 의 무선충전 아이콘: <svg> 안의 clip-path id 'icon-bolt-wireless_svg__a' (다른 종류의 svg 는 충전 표시로 보지 않음)
            return { ch, bat: m ? +m[1] : null, row: best.outerHTML.slice(0, 600) };
        }
        function readGps(card) {   // 'GPS 수신' 행의 값 ('-'·빈 값이면 '') — 행을 못 찾으면 null
            const rows = [...card.querySelectorAll('div,span,p,li,dd,dt')].filter(el => /^GPS\s*수신/.test(el.textContent.replace(/\s+/g, ' ').trim()));
            if (!rows.length) return null;
            rows.sort((a, b) => a.textContent.length - b.textContent.length);
            const L = rows[0], strip = x => x.replace(/\s+/g, ' ').trim().replace(/^GPS\s*수신\s*/, '').trim();
            let v = strip(L.textContent);
            if (!v) { if (L.nextElementSibling) v = strip(L.nextElementSibling.textContent); else if (L.parentElement && L.parentElement.children.length <= 3) v = strip(L.parentElement.textContent); }
            return /^[-–—~]*$/.test(v) ? '' : v;
        }
        function readProgress(card) {   // '임무 진행' 행의 값 글자 (비어 있거나 '-'·'없음'이면 '') — 행을 못 찾으면 null
            const rows = [...card.querySelectorAll('div,span,p,li,dd,dt,label')].filter(el => /^임무\s*진행/.test(el.textContent.replace(/\s+/g, ' ').trim()));
            if (!rows.length) return null;
            rows.sort((a, b) => a.textContent.length - b.textContent.length);
            const L = rows[0], strip = x => x.replace(/\s+/g, ' ').trim().replace(/^임무\s*진행\s*/, '').trim();
            let v = strip(L.textContent);
            if (!v) {   // 라벨만 있는 요소 → 값은 다음 형제 칸이나 같은 행(부모)에 있을 수 있음
                if (L.nextElementSibling) v = strip(L.nextElementSibling.textContent);
                else if (L.parentElement && L.parentElement.children.length <= 3) v = strip(L.parentElement.textContent);
            }
            return /^(?:[-–—~]+|없음|없다|n\/?a|none|null)?$/i.test(v) ? '' : v;
        }
        function scrollers(doc, win, card) {   // 카드 목록이 들어 있는 스크롤 영역(기체 카드 그리드)과 문서 자체
            const out = [];
            for (let el = card && card.parentElement; el && el !== doc.documentElement; el = el.parentElement) {
                let oy = ''; try { oy = win.getComputedStyle(el).overflowY; } catch (e) { /* 무시 */ }
                if ((oy === 'auto' || oy === 'scroll') && el.scrollHeight > el.clientHeight + 8) out.push(el);
            }
            if (doc.scrollingElement && doc.scrollingElement.scrollHeight > doc.scrollingElement.clientHeight + 8) out.push(doc.scrollingElement);
            return out;
        }
        // 점검 1건은 무슨 일이 있어도 PROBE_TIMEOUT_MS+15초 안에 끝낸다 (타이머 지연·iframe 멈춤 대비) + 진행 상황 표시용 기록
        let probeInfo = null, lastBeat = Date.now(), btInfo = null, btBeat = Date.now();
        let killGen = 0, killUntil = 0; const probeFins = new Set(); const KILL_COOL_MS = 2 * 60 * 1000;   // (Kill All 기능은 삭제됨 — 점검 루프의 중단 확인용 변수만 남김)
        function probeSite(S, units) {
            const info = { k: S.k || S.label || String(S.id), t0: Date.now() };
            if (S.pat) { /* 순찰중단 수동 점검 — 자동 점검 표시/감시와 분리 */ } else if (S.bt) btInfo = info; else { probeInfo = info; lastBeat = info.t0; }
            return new Promise(resolve => {
                let end = false;
                const out = r => { if (end) return; end = true; clearTimeout(hard); if (S.pat) { /* 없음 */ } else if (S.bt) { btBeat = Date.now(); if (btInfo === info) btInfo = null; } else { lastBeat = Date.now(); if (probeInfo === info) probeInfo = null; } resolve(r); };
                const hard = setTimeout(() => {
                    console.warn('[BBA] 점검 강제 종료(응답 없음):', info.k);
                    try { document.querySelectorAll('iframe[title="bba-probe"]').forEach(x => x.remove()); } catch (e) { /* 무시 */ }
                    out({ err: 'timeout', units: {}, names: [], cards: 0 });
                }, PROBE_TIMEOUT_MS + 15000);
                probeSite0(S, units).then(out, () => out({ err: 'noread', units: {}, names: [], cards: 0 }));
            });
        }
        const GN_URLS = ['https://raw.githubusercontent.com/ubase00070/monitoring_data_vault/main/gangnam_task.json', 'https://patrol-watch-worker.ubase00070.workers.dev/gangnam'];
        function gnKeysOf(dueMs, startMin) {   // [내 시각 키, 한 시간 앞 키] — 예: 18시 업무 → ['20261230_18', '20261230_17'] (remote_logic.js 의 gnKeys 와 같은 규칙)
            const b = new Date(dueMs), d = new Date(b.getFullYear(), b.getMonth(), b.getDate(), Math.floor(startMin / 60) % 24), p = new Date(d.getTime() - 3600 * 1000);
            const mk = x => '' + x.getFullYear() + pad(x.getMonth() + 1) + pad(x.getDate()) + '_' + pad(x.getHours());
            return [mk(d), mk(p)];
        }
        async function gangnamRead(S, units, items) {   // 강남구청 업무 번호가 gangnam_task.json 에 올라왔는지 읽는다 — 가장 최근에 시작한 업무 기준 (NCC 를 열지 않아 즉시 끝남)
            const it = items.slice().sort((x, y) => y.due - x.due)[0];
            const keys = it ? gnKeysOf(it.due, it.t.s) : [];
            let j = null;
            for (const url of GN_URLS) {
                const ctrl = new AbortController(), to = setTimeout(() => ctrl.abort(), 4000);
                try { const r = await fetch(url + '?t=' + Date.now(), { cache: 'no-store', signal: ctrl.signal }); if (r.ok) { j = await r.json(); break; } } catch (e) { /* 다음 주소로 */ } finally { clearTimeout(to); }
            }
            if (!j || !j.tasks) return { err: 'noread', units: {}, names: [], gj: true };
            const no = keys.map(k => j.tasks[k] && j.tasks[k].task_no).find(Boolean);
            const r = { units: {}, names: [], gj: true, no: no ? String(no) : '', keys };
            units.forEach(u => { if (u) r.units[u.n] = { found: !!no }; });
            return r;
        }
        function cardName(card) {   // 기체 카드의 이름 글자: 카드 안 첫 번째 '이름처럼 보이는' 글자
            const lab = /^(로봇\s*전원|임무|GPS|배터리|현재|위치|상태|순찰|충전)/;
            for (const e of card.querySelectorAll('*')) {
                if (e.children.length) continue;
                const t = (e.textContent || '').replace(/\s+/g, ' ').trim();
                if (t.length >= 2 && !lab.test(t) && !/^[-–—\d%.:\s]+$/.test(t)) return t.slice(0, 40);
            }
            return (card.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 24);
        }
        function probeSite0(S, units) {   // → Promise<{err?, units:{[n]:{found,on,pw}}, names:[...]}>
            return new Promise(resolve => {
                const f = document.createElement('iframe');
                f.setAttribute('aria-hidden', 'true'); f.tabIndex = -1; f.title = 'bba-probe';
                // 화면 안쪽(투명·클릭 불가)에 둔다: 화면 밖이면 NCC 화면의 '보일 때만 그리기'가 멈출 수 있어서. 크게 그린 뒤 축소해서 작게 놓는다.
                f.style.cssText = 'position:fixed;left:0;top:0;width:' + PROBE_W + 'px;height:' + PROBE_H + 'px;border:0;transform:scale(.3);transform-origin:0 0;opacity:0;pointer-events:none;z-index:-1;';
                const seen = {}, allSeen = {}, names = new Set(); let done = false, t0 = Date.now(), cardsAt = 0, listAt = 0, cardN = 0, scrollDone = false, lastScroll = 0, iv = null, mo = null, to = null, lastScan = 0, docRef = null;
                const fin = err => {
                    if (done) return; done = true; probeFins.delete(fin);
                    clearInterval(iv); clearTimeout(to); try { mo && mo.disconnect(); } catch (e) { /* 무시 */ }
                    try { f.src = 'about:blank'; } catch (e) { /* 무시 */ }
                    setTimeout(() => { try { f.remove(); } catch (e) { /* 무시 */ } }, 30);
                    const res = {}; units.forEach(u => { res[u.n] = seen[u.n] ? { found: true, on: seen[u.n].on, pw: seen[u.n].pw, pg: seen[u.n].pg, ch: seen[u.n].ch, bat: seen[u.n].bat, gp: seen[u.n].gp, row: seen[u.n].row } : { found: false }; });
                    resolve({ err: err || null, units: res, cards: cardN, names: [...names].slice(0, 30), all: S.park || S.dyn ? Object.keys(allSeen).map(k => allSeen[k]) : undefined, ms: Date.now() - t0 });
                };
                probeFins.add(fin);
                const scan = () => {
                    if (done) return;
                    lastScan = Date.now();
                    let doc, win;
                    try { win = f.contentWindow; doc = f.contentDocument; void (doc && doc.body); } catch (e) { return fin('xorigin'); }
                    if (!doc || !doc.body || !win) return;
                    const path = (win.location && win.location.pathname) || '';
                    if (path === 'blank' || /^about:/.test(win.location && win.location.href || '')) return;
                    if (/\/(login|signin|sign-in|auth)\b/i.test(path) || doc.querySelector('input[type="password"]')) return fin('login');
                    const now = Date.now();
                    const cards = doc.querySelectorAll('[data-qk="robot-card"]');
                    if (cards.length && !cardsAt) cardsAt = now;
                    if (cards.length) cardN = cards.length;
                    if ((S.chg || S.bt || S.pat) && !cards.length) {   // 기체 목록 틀(검색창)은 그려졌는데 카드가 하나도 없는 채로 일정 시간 → 입고됨
                        if (doc.querySelector('[data-qk="search-robot-card-list-wrapper"]') && !listAt) listAt = now;
                        if (listAt && now - listAt > CHG_EMPTY_MS) return fin(null);
                    }
                    if (S.dyn) {   // 기체가 수시로 바뀌는 사이트: 지정한 기체 이름 없이, 이 주소의 모든 카드(스크롤 포함)의 전원·임무 스위치를 읽는다
                        if (!cards.length) {
                            if (doc.querySelector('[data-qk="search-robot-card-list-wrapper"]') && !listAt) listAt = now;
                            if (listAt && now - listAt > CHG_EMPTY_MS) return fin(null);   // 카드가 하나도 없음
                            return;
                        }
                        cards.forEach(card => {
                            const key = normTxt(card.textContent).slice(0, 40), sw = card.querySelector('[data-qk="mission-available-switch"]'), on = sw ? readSwitch(sw) : null, pw = readPower(card), c = allSeen[key];
                            if (!c) allSeen[key] = { nm: cardName(card), on, pw, since: now };
                            else if (c.on !== on || c.pw !== pw) { c.on = on; c.pw = pw; c.since = now; }
                        });
                        if (!scrollDone && now - cardsAt > 2500 && now - lastScroll > 600) {   // 화면 밖 카드도 읽도록 스크롤 (더 내려갈 곳이 없으면 끝)
                            lastScroll = now; let moved = false;
                            scrollers(doc, win, cards[0]).forEach(sc => { if (sc.scrollTop + sc.clientHeight < sc.scrollHeight - 4) { sc.scrollTop = Math.min(sc.scrollHeight, sc.scrollTop + Math.max(120, sc.clientHeight * 0.8)); moved = true; } });
                            if (!moved) scrollDone = true;
                        }
                        const all = Object.keys(allSeen).map(k => allSeen[k]);
                        const stOk = c => (c.pw !== null && (c.pw === false || c.on !== null));
                        if (all.every(c => stOk(c) && now - c.since >= PROBE_STABLE_MS) && (scrollDone || now - cardsAt > 12000)) return fin(null);   // 모든 카드 값이 안정되고 스크롤도 끝났을 때
                        return;
                    }
                    cards.forEach(card => {
                        const txt = normTxt(card.textContent);
                        if (names.size < 40) names.add(txt.slice(0, 26));
                        if (S.park) { const cg2 = readCharge(card); allSeen[txt.slice(0, 40)] = { nm: cardName(card), hit: units.filter(u => cardMatches(txt, u)).map(u => u.n), pw: readPower(card), ch: cg2 ? !!cg2.ch : undefined, bat: cg2 ? cg2.bat : undefined }; }   // 주차 점검: 이 주소의 모든 카드 상태(이름이 맞는 카드가 없을 때 다른 카드로 대신 확인)
                        units.forEach(u => {
                            if (!cardMatches(txt, u)) return;
                            const sw = card.querySelector('[data-qk="mission-available-switch"]');
                            const on = sw ? readSwitch(sw) : null, pw = readPower(card), pg = S.prog || S.chg || S.rnoff ? readProgress(card) : undefined, cg = S.chg || S.rch || S.bt ? readCharge(card) : null, ch = cg ? cg.ch : undefined, bat = cg ? cg.bat : undefined, gp = S.bt ? ((g0) => g0 === null || g0 === '' ? g0 : 'y')(readGps(card)) : undefined;   // GPS 값은 실시간으로 계속 바뀌므로 '있음(y)/없음('')'만 비교 — 숫자를 그대로 비교하면 값이 안정되지 않아 매번 시간 초과까지 기다리게 됨
                            const c = seen[u.n];
                            if (u.inc && c && c.k !== txt.slice(0, 40)) return;   // '포함' 일치 기체는 가장 먼저 찾은 카드 하나만 계속 추적 (여러 카드가 번갈아 덮어쓰며 값이 안 굳는 것 방지)
                            if (!c) seen[u.n] = { k: txt.slice(0, 40), on, pw, pg, ch, bat, gp, row: cg ? cg.row : '', since: now, at: now };
                            else if (c.on !== on || c.pw !== pw || c.pg !== pg || c.ch !== ch || c.bat !== bat || c.gp !== gp) { c.on = on; c.pw = pw; c.pg = pg; c.ch = ch; c.bat = bat; c.gp = gp; c.row = cg ? cg.row : ''; c.since = now; }
                        });
                    });
                    const okVal = (c, u) => (S.prog || S.chg || S.rch || S.bt || S.pwo || (S.rnoff && u && u.run) ? true : (c.on !== null || (S.pat && c.pw === false)));   // 임무 진행 확인형 사이트는 스위치 값이 필요 없음
                    const need = units.filter(u => !(seen[u.n] && okVal(seen[u.n], u)));
                    const rdyF = u => {
                        const c = seen[u.n]; if (!c || !okVal(c, u)) return false;
                        const stab = S.bt ? (c.pw === true && (c.bat === null || c.bat === undefined || (S.park && !c.ch)) ? 4500 : 1500) : (S.prog || (S.rnoff && u.run)) && c.pg === '' ? 4000 : (S.chg || S.rch) && c.pw === true && !c.ch ? 3500 : PROBE_STABLE_MS;   // 아직 값이 안 채워졌을 수 있는 경우(진행 비어 있음 / 켜짐인데 ⚡ 없음)는 더 오래 같아야 확정   // '비어 있음'은 아직 안 채워진 것일 수 있어 더 오래 같은 값이어야 확정
                        const loaded = S.prog || (S.rnoff && u.run) ? c.pg !== null : c.pw !== null;
                        return now - c.since >= stab && (loaded || now - c.at > 4500);
                    };
                    const ready = S.pick1 ? units.some(rdyF) : units.every(rdyF);
                    if (ready) return fin(null);
                    if (need.length && cards.length && now - cardsAt > 2500 && !scrollDone && now - lastScroll > 600) {   // 못 찾은 기체가 있으면 카드 그리드를 스크롤하며 찾는다 (스크롤이 있거나 화면 밖 카드는 아직 안 그려져 있을 수 있음)
                        lastScroll = now;
                        let moved = false;
                        scrollers(doc, win, cards[0]).forEach(sc => {
                            if (sc.scrollTop + sc.clientHeight < sc.scrollHeight - 4) { sc.scrollTop = Math.min(sc.scrollHeight, sc.scrollTop + Math.max(120, sc.clientHeight * 0.8)); moved = true; }
                        });
                        if (!moved) scrollDone = true;
                    }
                    if (need.length && cardsAt && (scrollDone || now - cardsAt > 20000) && now - cardsAt > (S.bt ? 5000 : 9000)) return fin(null);   // 끝까지 찾아도 없으면 '못 찾음'
                };
                f.addEventListener('load', () => {
                    if (done) return; scan();
                    try {
                        const d = f.contentDocument; if (d && d !== docRef) {
                            docRef = d; if (mo) mo.disconnect();
                            mo = new MutationObserver(() => { if (Date.now() - lastScan > 250) scan(); });   // 타이머는 백그라운드 탭에서 느려질 수 있어 DOM 변화로도 확인
                            mo.observe(d.documentElement, { childList: true, subtree: true, attributes: true });
                        }
                    } catch (e) { fin('xorigin'); }
                });
                iv = setInterval(scan, 500);
                to = setTimeout(() => fin(cardsAt ? null : (lastScan && Date.now() - t0 > 3000 ? 'timeout' : 'timeout')), PROBE_TIMEOUT_MS);
                f.src = NCC_ORIGIN + '/ko/monitoring/' + S.id;
                document.body.appendChild(f);
            });
        }

        // ───────── 점검 실행 ─────────
        const forced = new Set();
        let autoBusy = false, curSiteTxt = '', curProg = '';   // curProg = '현재/전체' 번째 사이트
        function buildAll() {   // 오늘 점검 대상 업무와 설정
            return tasks.filter(t => t.auto && todayOk(t)).map(t => ({ t, e: effOf(t), due: dueTs(t) }));
        }
        function pickDue(now) {
            reloadAuto(); reloadChk();
            const all = buildAll().sort((a, b) => a.due - b.due || a.t.s - b.t.s);
            const active = all.filter(x => x.e.on && x.e.u.length);
            const out = [];
            all.forEach(it => {
                if (forced.has(it.t.id) && it.e.u.length) { out.push(Object.assign({ force: true }, it)); return; }
                if (it.t.chg) return;   // 무선충전 주차 점검은 자동으로 하지 않음 — 🔍 팝업의 [지금 점검](forced)으로만
                if (!it.e.on || !it.e.u.length || it.due > now || chk[it.t.id]) return;
                const a = auto[it.t.id];
                if (it.t.chg && !a && now - it.due > CHG_STALE_MS) { autoPut(it.t.id, { st: 'sup', stale: 1, at: now, due: it.due, by: '' }); return; }   // 점검 시각이 한참 지난 충전 점검은 지금 보면 의미가 없으니 하지 않음
                if (a && (a.st === 'ok' || a.st === 'fail' || a.st === 'sup')) return;
                if (a && a.st === 'retry' && now < a.next) return;
                out.push(it);
            });
            return { out, active };
        }
        function evalUnits(it, ev, readings, pre, keep) {   // → {ok, det:[...]}  (keep = 재점검 때 이미 통과해서 그대로 두는 기체 결과)
            const det = [];
            ev.forEach(u => {
                const S = siteByKey(u.k), R = readings[u.k], x = R && !R.err ? R.units[u.n] : null;
                const d = { k: u.k, n: u.n, w: u.w, got: null, pw: null, r: '' };
                if (u.w === 'chg') {   // 무선충전: 전원 켜짐 + 배터리 수치 + ⚡ 이면 통과 / 순찰 중·전원 꺼짐·입고됨은 제외
                    const why = pre && pre[u.k + '|' + u.n];
                    if (why) { d.r = 'skip'; d.why = why; }
                    else if (!R || R.err) { d.r = 'err'; d.e = R ? R.err : 'noread'; }
                    else if (R.cards === 0) { d.r = 'skip'; d.why = 'in'; }
                    else if (!x || !x.found) { d.r = 'skip'; d.why = 'in'; }   // 같은 주소의 다른 기체 카드는 보이는데 이 기체 카드만 없음 = 입고됨 (전원 꺼짐이 아니라 카드 자체가 없음) → 제외, 재점검 대상 아님
                    else if (x.pw === null || x.pw === undefined) d.r = 'unk';
                    else if (x.pw === false) { d.r = 'skip'; d.why = 'off'; d.pw = false; }
                    else if (x.pg && /순찰|순회/.test(x.pg)) { d.r = 'skip'; d.why = 'patrol'; d.pw = true; d.bat = x.bat; }   // NCC 카드의 '임무 진행'이 순찰 중 → 충전소에 없음
                    else {
                        const hasBat = x.bat !== null && x.bat !== undefined; d.pw = true; d.bat = x.bat;
                        if (S.batOnly) { d.got = 'bat'; d.r = hasBat ? 'ok' : 'bad'; }   // 현장에서 나중에 충전하는 곳: 배터리 수치만 확인
                        else { d.got = x.ch ? 'chg' : 'nochg'; d.r = x.ch && hasBat ? 'ok' : 'bad'; }
                        if (d.r === 'bad' && x.row) d.row = String(x.row).slice(0, 350);   // 원인 확인용: 그 줄의 HTML (bbaAuto.state() 에서 볼 수 있음)
                    }
                }
                else if (!R || R.err) { d.r = 'err'; d.e = R ? R.err : 'noread'; }
                else if (!x || !x.found) { d.r = 'miss'; if (R.gj) d.note = '키 ' + (R.keys || []).join(' · '); else if (R.cards !== undefined) d.note = '그리드 ' + R.cards + '대' + (R.hid ? ' · 화면 숨김 상태' : '') + (R.fr ? '' : ' · 새로 받기 안 됨'); }
                else if (u.w === 'grid') { d.got = 'grid'; d.r = 'ok'; if (R.no) d.note = '업무 ' + R.no; }   // gangnam_task.json 에 업무 번호가 있음
                else if (u.w === 'run') {   // '임무 진행'이 비어 있지 않으면(무언가 진행 중) 일치
                    if (x.pg === null || x.pg === undefined) d.r = 'unk';
                    else { d.got = x.pg ? 'run' : 'idle'; d.pgTxt = x.pg; d.pw = x.pw; d.r = x.pg ? 'ok' : 'bad'; }
                }
                else if (x.on === null) d.r = 'unk';
                else {
                    d.got = x.on ? 'on' : 'off'; d.pw = x.pw;
                    if (u.w === 'on' && pwRule(it.e, S) && x.pw === false) d.r = 'exempt';
                    else d.r = d.got === u.w ? 'ok' : 'bad';
                }
                det.push(d);
            });
            const all = (keep || []).concat(det);
            AUTO_SITES.filter(S => S.any).forEach(S => {   // 같은 주소의 기체 중 하나라도 충전 확인되면 나머지는 통과 못 해도 괜찮음
                const g = all.filter(d => d.k === S.k && d.w === 'chg');
                if (g.some(d => d.r === 'ok')) g.forEach(d => { if (d.r === 'bad' || d.r === 'miss' || d.r === 'unk' || d.r === 'err') { d.r = 'skip'; d.why = 'any'; } });
            });
            AUTO_SITES.filter(S => S.altRun).forEach(S => {   // 삼평동 5호기 · 6호기처럼 번갈아 나오는 기체: '진행 중' 확인이 하나라도 되면 나머지(카드 없음 · 진행 없음)는 통과 못 해도 괜찮음
                const g = all.filter(d => d.k === S.k && ((S.units.find(y => y.n === d.n) || {}).alt));   // alt 표시된 기체(5·6호기)끼리만 묶음
                if (g.some(d => d.r === 'ok')) g.forEach(d => { if (d.r === 'bad' || d.r === 'miss' || d.r === 'unk' || d.r === 'err') { d.r = 'skip'; d.why = 'alt'; } });
            });
            const fails = all.filter(d => d.r === 'bad' || d.r === 'miss' || d.r === 'unk' || d.r === 'err').length;
            return { ok: !fails, det: all };
        }
        const wTxt = w => (w === 'grid' ? '업무 번호 있음' : w === 'run' ? '진행 중' : w === 'chg' ? '충전중' : String(w).toUpperCase());
        const gTxt = g => (g === 'idle' ? '비어 있음' : g === 'run' ? '진행 중' : g === 'chg' ? '충전중(⚡)' : g === 'nochg' ? '⚡ 없음' : String(g || '').toUpperCase());
        const ERR_TXT = { xorigin: '다른 도메인이라 읽을 수 없음', login: 'NCC 로그인이 필요함', timeout: '페이지 로드 시간 초과', noread: '읽지 못함' };
        const SKIP_TXT = { patrol: '순찰 중(다중 모니터링 또는 NCC 임무 진행)이라 제외', off: '로봇 전원 꺼짐 — 제외', in: '입고됨(카드 없음) — 제외', any: '같은 주소의 다른 기체가 충전 확인됨', alt: '5·6호기 중 다른 기체가 확인되어 제외' };
        const dLab = d => { const S = siteByKey(d.k); return (S && S.chg ? '[' + S.id + '] ' : '') + d.n; };
        function failWhy(d) {
            if (d.r === 'err') return ERR_TXT[d.e] || d.e || '오류';
            if (d.r === 'miss') return d.w === 'grid' ? 'gangnam_task.json 에 업무 번호가 없음' + (d.note ? ' (' + d.note + ')' : '') : '기체 카드를 찾지 못함';
            if (d.r === 'unk') return d.w === 'chg' ? '전원 상태를 읽지 못함' : '스위치를 읽지 못함';
            if (d.w === 'chg') return d.got === 'bat' ? '배터리 수치를 읽지 못함' : d.got === 'chg' ? '⚡는 있는데 배터리 수치 없음' : '충전 표시(⚡) 없음 · 켜짐' + (d.bat !== null && d.bat !== undefined ? ' · 배터리 ' + d.bat + '%' : '');
            return gTxt(d.got) + ' (기대 ' + wTxt(d.w) + ')';
        }
        function detMsg(det) {
            return det.filter(d => d.r === 'bad' || d.r === 'miss' || d.r === 'unk' || d.r === 'err').map(d => dLab(d) + ' — ' + failWhy(d)).join(' / ');
        }
        async function runBatch(items, active) {
            const g0 = killGen; let killedRun = false;
            const now = Date.now();
            const latest = {};   // 기체별로 '지금까지 시각이 된 가장 최근 업무' — 오래된 업무는 이미 이후 업무가 상태를 바꿨을 수 있어 그 기체는 점검하지 않는다
            active.forEach(x => { if (x.due > now) return; x.e.u.forEach(u => { const key = u.k + '|' + u.n, c = latest[key]; if (!c || x.due > c.due || (x.due === c.due && x.t.s >= c.s)) latest[key] = { due: x.due, id: x.t.id, s: x.t.s, tm: x.t.head }; }); });
            const run = [];
            items.forEach(it => {
                const prev = auto[it.t.id];
                let ev = it.force ? it.e.u.slice() : it.e.u.filter(u => { const c = latest[u.k + '|' + u.n]; return !c || c.id === it.t.id; }), keep = [];
                if (it.t.chg && prev && (prev.st === 'retry' || (it.force && prev.st === 'fail')) && Array.isArray(prev.det) && prev.det.length) {   // 재점검 · '지금 점검': 지난번에 통과 못 한 기체만 다시 확인 (통과·제외한 기체 결과는 그대로 둠)
                    const bad = new Set(prev.det.filter(d => d.r === 'bad' || d.r === 'miss' || d.r === 'unk' || d.r === 'err').map(d => d.k + '|' + d.n)), again = ev.filter(u => bad.has(u.k + '|' + u.n));
                    if (again.length) { keep = prev.det.filter(d => !bad.has(d.k + '|' + d.n)); ev = again; }
                }
                if (!ev.length) {
                    const by = latest[it.e.u[0].k + '|' + it.e.u[0].n];
                    autoPut(it.t.id, { st: 'sup', at: now, due: it.due, by: by ? by.tm : '' });
                } else run.push({ it, ev, keep, pre: {} });
            });
            renderTasks();
            if (!run.length) return;
            const bySite = {};
            run.forEach(r => r.ev.forEach(u => { if (r.pre[u.k + '|' + u.n]) return; (bySite[u.k] = bySite[u.k] || new Set()).add(u.n); }));
            const readings = {}, keys = Object.keys(bySite).sort((a, b) => (siteByKey(a).chg ? 1 : 0) - (siteByKey(b).chg ? 1 : 0));   // 일반 임무 점검을 먼저, 오래 걸리는 충전 점검은 뒤에
            const finish = list => {   // 점검한 업무의 결과를 확정·기록
                const fin = Date.now();
                list.forEach(({ it, ev, keep, pre }) => {
                    reloadAuto();
                    const prev = auto[it.t.id], n = it.force ? maxTriesOf(it.t) : ((prev && prev.n) || 0) + 1;
                    const r = evalUnits(it, ev, readings, pre, keep), late = now - it.due > 3 * 60000;   // 점검 '시작'이 예정보다 3분 넘게 늦었는가 (충전 점검처럼 오래 걸려도 지연으로 치지 않도록)
                    const rec = { st: r.ok ? 'ok' : (n >= maxTriesOf(it.t) ? 'fail' : 'retry'), n, at: fin, due: it.due, det: r.det, msg: r.ok ? '' : detMsg(r.det), late, forced: !!it.force };
                    if (rec.st === 'retry' && attemptsOf(it.t)) { const at = attemptsOf(it.t); rec.next = Math.max(at[Math.min(n, at.length - 1)], fin + 60000); }   // 다음 점검 시각(앞시각 +5분 → 뒷시각 정각), 이미 지났으면 1분 뒤
                    else if (rec.st === 'retry' && it.t.sites.length && it.t.sites.every(x => x.grid)) rec.next = Math.max(it.due + n * 60000, fin + 5000);   // 강남구청 업무 번호 확인형: 못 찾으면 1분마다 다시 (점검 시각 +1분, +2분 … 최대 GRID_MAX_TRIES 번 · 이미 늦었으면 5초 뒤) — 새 순찰 카드는 시작 뒤 몇 분 늦게 뜰 수 있음
                    else if (rec.st === 'retry') { const rm = retryMsOf(it.t); rec.next = it.t.chg || rm === AUTO_RETRY_MS ? fin + rm : Math.max(it.due + rm, fin + 60000); }   // 사이트별 재점검(송도): 첫 점검 예정 시각 + 5분 (11:01 → 11:06), 이미 늦었으면 1분 뒤
                    if (it.t.chg) {   // 무선충전 점검 기록: +1분 · +5분 · 지금 점검 (지금 점검은 가장 최근 1개만) — 최대 3개
                        const kind = it.force ? 'now' : (n <= 1 ? 'p1' : 'p2'), lg = ((prev && prev.logs) || []).filter(x => x.k !== kind);
                        lg.push({ k: kind, at: fin, st: rec.st, n, next: rec.next || 0, det: rec.det, msg: rec.msg });
                        lg.sort((x, y) => x.at - y.at); rec.logs = lg;
                    }
                    autoPut(it.t.id, rec);
                    forced.delete(it.t.id);
                    console.log('[BBA] 자동 점검', it.t.head, rec.st, rec.msg || '');
                });
            };
            const batchIds = new Set(run.map(r => r.it.t.id));
            let regDone = false;
            let ci = 0; const cn = keys.filter(k => siteByKey(k).chg).length;
            for (const k of keys) {
                if (g0 !== killGen) { killedRun = true; break; }
                const S = siteByKey(k);
                if (S.gj) { curSiteTxt = S.k; drawAutoPill(); readings[k] = await gangnamRead(S, [...bySite[k]].map(n => S.units.find(y => y.n === n)), run.filter(r => r.ev.some(u => u.k === k)).map(r => r.it)); continue; }   // 다중 그리드 확인형: iframe·대기 없이 바로 읽음
                if (S.chg && !regDone) {   // 일반 임무 점검 결과는 오래 걸리는 충전 점검을 기다리지 않고 먼저 확정
                    regDone = true; const reg = run.filter(r => !r.it.t.chg); if (reg.length) { finish(reg); renderTasks(); }
                }
                if (S.chg && ci >= 1) {   // 충전 점검 사이사이: 그동안 시각이 된 일반 업무가 있으면 그것부터 먼저 점검
                    try { const pk = pickDue(Date.now()), ex = pk.out.filter(x => !x.t.chg && !batchIds.has(x.t.id)); if (ex.length) { ex.forEach(x => batchIds.add(x.t.id)); await runBatch(ex, pk.active); } }
                    catch (e) { console.warn('[BBA] 충전 점검 중 일반 점검 실패:', e && e.message); }
                    try { await campCheck(); } catch (e) { console.warn('[BBA] 충전 점검 중 사이트 점검 실패:', e && e.message); }
                }
                if (S.chg) ++ci; curProg = (keys.indexOf(k) + 1) + '/' + keys.length;
                curSiteTxt = S.chg ? '충전 ' + ci + '/' + cn + ' · ' + S.label : S.k;
                lockTake(run.map(r => r.it.t.id), S.k); drawAutoPill(); if (!S.chg || ci === 1) renderTasks();
                try { readings[k] = await probeSite(S, [...bySite[k]].map(n => S.units.find(y => y.n === n))); }
                catch (e) { readings[k] = { err: 'noread', units: {}, names: [] }; console.warn('[BBA] 점검 오류:', e && e.message); }
                if (readings[k].err === 'killed' || g0 !== killGen) { killedRun = true; break; }
                if (readings[k].err || Object.values(readings[k].units).some(x => !x.found)) console.warn('[BBA] 자동 점검 —', S.k, '(' + S.id + ')', readings[k].err || '', '화면 카드:', readings[k].names);
                await sleep(800);
            }
            curSiteTxt = ''; curProg = '';
            if (killedRun) return;   // Kill All — 아직 확정하지 않은 점검은 기록하지 않음
            finish(regDone ? run.filter(r => r.it.t.chg) : run);
        }
        async function autoTick() {
            if (prPending()) return;   // 순찰 리마인더 점검이 우선 (시각이 되었거나 진행 중이면 새 점검을 시작하지 않음)
            if (patBusy) return;   // 순찰중단 수동 점검 중에는 자동 점검을 쉰다 (끝나면 다음 틱에서 이어서)
            if (autoBusy && Date.now() - lastBeat > 150000) {   // 2분 반 동안 아무 진전이 없으면 멈춘 것으로 보고 풀어준다
                console.warn('[BBA] 자동 점검이 멈춘 것으로 보여 초기화합니다');
                try { document.querySelectorAll('iframe[title="bba-probe"]').forEach(x => x.remove()); } catch (e) { /* 무시 */ }
                autoBusy = false; campBusy = false; probeInfo = null; curSiteTxt = ''; curProg = ''; lockFree(); lsSet('bba_auto_lock', 'null'); forced.clear();
                drawAutoPill(); renderTasks();
            }
            if (autoBusy) { drawAutoPill(); try { const l = lockGet(); if (l && l.tab === TABID) lsSet('bba_auto_lock', JSON.stringify(Object.assign(l, { t: Date.now() }))); } catch (e) { /* 무시 */ } return; }
            const cool = Date.now() < killUntil;   // Kill All 직후에는 예약 점검을 쉬고, '지금 점검'(강제)만 허용
            if ((!autoEnabled() || cool) && !forced.size && !campForce.size) { drawAutoPill(); return; }
            autoBusy = true; lastBeat = Date.now(); const g1 = killGen;
            try {
                for (let guard = 0; guard < 8 && tasks.length; guard++) {
                    if (g1 !== killGen) break;
                    const { out, active } = pickDue(Date.now());
                    const list = (autoEnabled() && !cool) ? out : out.filter(x => x.force);
                    if (!list.length) break;
                    if (!lockTake(list.map(x => x.t.id), '')) break;
                    try { await runBatch(list, active); }
                    catch (e) {
                        console.warn('[BBA] 자동 점검 실패:', e && e.message);
                        list.forEach(x => { forced.delete(x.t.id); autoPut(x.t.id, { st: 'fail', n: AUTO_MAX_TRIES, at: Date.now(), due: x.due, det: [], msg: '점검 중 오류: ' + (e && e.message) }); });
                    }
                }
                if (g1 === killGen) { try { await campCheck(); } catch (e) { console.warn('[BBA] 사이트 점검 실패:', e && e.message); } }
            } finally { autoBusy = false; curSiteTxt = ''; curProg = ''; lockFree(); renderTasks(); }
        }
        function drawAutoPill() {
            const el = $('bba-auto'); if (!el) return;
            let txt, cls = 'bba-pill au', ttl = '임무 ON/OFF 자동 점검 (클릭: 켜기/끄기). 업무 시각 +2분에 숨김 iframe 으로 NCC 사이트를 열어 기체의 임무받기 상태를 확인합니다.';
            if (!autoEnabled()) { txt = '⏸ 자동점검 꺼짐'; cls += ' off'; ttl = (autoOffByChi() ? AUTO_OFF_NAME + '  근무일 퇴근 후(18~07시)에 연 화면이라 기본값이 꺼짐입니다 (클릭하면 오늘만 켜짐)\n' : '') + '꺼짐 상태에서도 무선 기체 주차 점검(06·08시)은 그대로 수행됩니다.\n\n' + ttl; }
            else if (autoBusy || runningIds().length) {
                txt = '🔍 점검 중' + (curProg ? ' ' + curProg : '') + (curSiteTxt || probeInfo ? ' · ' + (probeInfo ? probeInfo.k + ' ' + Math.round((Date.now() - probeInfo.t0) / 1000) + '초' : curSiteTxt) : ''); cls += ' run';
                ttl = (curProg ? '현재 ' + curProg.replace('/', ' / ') + '번째 사이트 점검 중\n' : '') + (probeInfo ? probeInfo.k + ' · ' + Math.round((Date.now() - probeInfo.t0) / 1000) + '초째' : curSiteTxt) + '\n\n' + ttl;
            }
            else {
                reloadAuto(); const now = Date.now(); let nx = null, nm = '';
                buildAll().forEach(x => {
                    if (!x.e.on || !x.e.u.length || chk[x.t.id]) return;
                    const a = auto[x.t.id]; if (a && (a.st === 'ok' || a.st === 'fail' || a.st === 'sup')) return;
                    const at = a && a.st === 'retry' ? a.next : x.due;
                    if (at > now - 1 && (nx === null || at < nx)) { nx = at; nm = x.t.body.slice(0, 12); }
                });
                try {   // 사이트 점검(캠핑장)의 다음 정각 시각도 후보에 넣음
                    reloadCampAuto(); const wd = workDay();
                    Object.keys(CAMP_AUTO).forEach(c => { const cf = CAMP_AUTO[c], r = campAuto[c] || {}; if (cf.stopOnOk && r.done) return; if (cf.weekdayOnly && (wd.getDay() === 0 || wd.getDay() === 6)) return; cf.slots.forEach(sl => { const p = sl.split(':'), t = new Date(wd.getFullYear(), wd.getMonth(), wd.getDate(), +p[0], +p[1]).getTime(); if (t > now - 1 && (nx === null || t < nx)) { nx = t; nm = '사이트 ' + c; } }); });
                } catch (e) { /* 무시 */ }
                txt = nx ? '🔍 다음 점검 ' + hmOf(nx) : '🔍 자동점검 대기';
                if (nx) ttl += '\n다음: ' + hmOf(nx) + ' ' + nm;
            }
            el.className = cls; el.textContent = txt; el.title = ttl;
        }

        // ───────── 업무표 렌더 ─────────
        let onlyDay = true, onlyOpen = false, lastCurId = null;
        const chgFails = a => (a.det || []).filter(d => d.r === 'bad' || d.r === 'miss' || d.r === 'unk' || d.r === 'err').length;
        function chgCnt(a, withSkip) { const det = a.det || [], ok = det.filter(d => d.r === 'ok').length, sk = det.filter(d => d.r === 'skip').length; return ' · 충전 ' + ok + '대' + (withSkip && sk ? ' · 제외 ' + sk + '대' : ''); }
        function rowInfo(t, nr, now) {
            const a = auto[t.id], man = chk[t.id], run = runningIds().includes(t.id);
            const o = { cls: '', box: '✓', ttl: '완료 확인', meta: '', tip: '', done: false };
            if (man && a && a.st === 'fail') { o.cls = 'done manfail'; o.ttl = '직접 확인됨(자동 점검은 실패했음) — 누르면 해제'; o.meta = '✓ ' + man + ' 직접 확인 (자동 점검 실패)'; o.done = true; }   // 자동 점검이 실패해서 사람이 직접 확인한 업무는 노란 체크
            else if (man) { o.cls = 'done'; o.ttl = '완료 취소'; o.meta = '✓ ' + man + ' 확인'; o.done = true; }
            else if (a && a.st === 'ok' && !a.clr) { o.cls = 'done byauto'; o.ttl = '자동 확인됨 — 누르면 해제 (다시 누르면 자동 확인 시각으로 복원)'; o.meta = '✓ ' + hmOf(a.at) + ' 자동 확인' + (t.chg ? chgCnt(a, true) : '') + (a.late ? ' (지연 점검)' : ''); o.done = true; }
            else if (a && a.st === 'fail') { o.cls = 'bad'; o.box = '✕'; o.ttl = '자동 점검에서 확인되지 않음 — 직접 확인한 뒤 누르면 체크됩니다'; o.meta = '✕ ' + hmOf(a.at) + (t.chg ? ' 충전 미확인 ' + chgFails(a) + '대' : a.det && a.det.some(d => d.r === 'bad') ? ' 자동 점검 불일치' : ' 자동 점검 실패(확인 못 함)') + ' · 직접 확인'; o.tip = a.msg || ''; }
            else if (a && a.st === 'retry') { o.cls = 'retry'; o.box = '↻'; o.meta = '↻ ' + hmOf(a.next) + ' 재점검 예정 (' + (t.chg ? '충전 미확인 ' + chgFails(a) + '대' : (a.msg || '불일치')) + ')'; o.tip = a.msg || ''; }
            else if (a && a.st === 'sup') { o.cls = 'sup'; o.box = '–'; o.ttl = '이후 업무가 같은 기체를 바꿔서 지금 상태로는 확인할 수 없음 — 직접 확인 후 체크'; o.meta = a.stale ? '– 점검 시각이 지나 자동 점검 생략 — 직접 확인' : '– ' + (a.by || '이후 업무') + ' 업무로 대체되어 점검 생략'; }
            if (run && !man) { o.cls += ' run'; o.box = '…'; o.meta = '… 점검 중'; }
            return o;
        }
        function renderTasks(scrollToCur) {
            const dayChanged = loadDay();
            if (dayChanged) { drawCamp(); scrollToCur = true; }
            reloadChk(); reloadAuto();
            const nowTs = Date.now(), n = nowMin(), nr = rel(n), wd = workDay(), dow = wd.getDay();
            $('bba-wd').textContent = '업무일 ' + (wd.getMonth() + 1) + '/' + wd.getDate() + '(' + DAYS[dow] + ') · 매일 07:00 초기화';
            let list = tasks.filter(t => !onlyDay || !t.days || t.days.includes(dow));
            const live = list.filter(t => !dimOf(t));               // 18:00 이후 업무는 집계·지연 판단에서 제외
            const infos = {}; live.forEach(t => { infos[t.id] = rowInfo(t, nr, nowTs); });
            const isDone = t => !!(infos[t.id] && infos[t.id].done);
            const done = live.filter(isDone).length;
            const late = live.filter(t => !isDone(t) && rel(t.e) + LATE_GRACE < nr);
            const badN = live.filter(t => infos[t.id].cls.startsWith('bad')).length;
            $('bba-prog').textContent = '완료 ' + done + '/' + live.length + (lsFull || chkUnsaved || autoUnsaved ? ' · ⚠ 저장 공간 부족' : ''); $('bba-prog').title = lsFull || chkUnsaved || autoUnsaved ? '브라우저 저장 공간이 가득 차 체크 기록을 저장하지 못했습니다. 이 화면을 새로고침하면 체크가 사라질 수 있습니다 (사이트 데이터를 정리해 주세요).' : '';
            const L = $('bba-late'); L.style.display = late.length ? '' : 'none'; L.textContent = '⚠ 지연 미확인 ' + late.length;
            const B = $('bba-bad'); B.style.display = badN ? '' : 'none'; B.textContent = '✕ 자동점검 불일치 ' + badN;
            if (onlyOpen) list = list.filter(t => !dimOf(t) && !isDone(t));
            const cur = list.find(t => !dimOf(t) && !isDone(t) && rel(t.e) + LATE_GRACE >= nr) || null;
            const box = $('bba-tb'), keep = box ? box.scrollTop : 0;
            $('bba-rows').innerHTML = list.length ? list.map(t => {
                if (dimOf(t)) {   // 18:00 이후: 체크박스 없이 흐리게 표시만
                    return '<div class="bba-row dim" data-id="' + esc(t.id) + '"><span class="bba-dash" title="' + (t.after18 ? '18:00 이후 업무는 점검·체크 대상이 아닙니다 (담당자만 표시)' : '체크하지 않는 업무') + '">-</span>' +
                        '<span class="bba-txt"><span class="tm">' + esc(t.head) + '</span> ' + esc(t.body) + (t.tag ? ' <span class="tag">' + esc(t.tag) + '</span>' : '') + '</span>' +
                        '<span class="bba-who" style="--h:' + hue(t.u) + '">' + esc(t.u) + '</span></div>';
                }
                const o = infos[t.id], isLate = !o.done && !o.cls.startsWith('bad') && rel(t.e) + LATE_GRACE < nr, isCur = cur && cur.id === t.id;
                let chip = '', sch = '';
                if (t.auto && todayOk(t)) {
                    const e = effOf(t);
                    if (!e.on) chip = '<span class="ach off" title="이 업무는 자동 점검을 끔 (더블클릭: 설정)">⏸</span>';
                    else if (!e.u.length) chip = '<span class="ach cfg" title="' + (t.sites.some(S => !S.id) ? '사이트 번호(id)가 설정되지 않아 점검할 수 없음 — 파일 상단 AUTO_SITES 의 id 를 채워 주세요' : '점검할 기체가 정해지지 않음 — 더블클릭해서 선택') + '">⚙</span>';
                    else {
                        chip = '<span class="ach" title="' + (t.chg ? '수동 점검 — 더블클릭해서 기체 선정 · [지금 점검]' : '자동 점검 대상 (' + esc(hmOf(dueTs(t))) + ' 점검) · 더블클릭: 기체 선정') + '">🔍</span>';
                        if (!o.meta && t.chg) sch = '<span class="meta sch">수동 점검</span>';
                        else if (!o.meta && dueTs(t) > nowTs) sch = '<span class="meta sch">' + hmOf(dueTs(t)) + ' 점검 예정</span>';
                    }
                }
                return '<div class="bba-row' + (t.auto && todayOk(t) ? ' auto' : '') + (o.cls ? ' ' + o.cls : '') + (isLate ? ' late' : '') + (isCur ? ' cur' : '') + '" data-id="' + esc(t.id) + '"' + (t.auto && todayOk(t) ? ' title="더블클릭: 임무 ON/OFF 자동 점검 설정"' : '') + '>' +
                    '<button type="button" class="bba-chk" role="checkbox" aria-checked="' + o.done + '" title="' + esc(o.ttl) + '">' + o.box + '</button>' +
                    '<span class="bba-txt"' + (o.tip ? ' title="' + esc(o.tip) + '"' : '') + '><span class="tm">' + esc(t.head) + '</span> ' + esc(t.body) + (t.tag ? ' <span class="tag">' + esc(t.tag) + '</span>' : '') + chip +
                    (o.meta ? '<span class="meta">' + esc(o.meta) + '</span>' : isLate ? '<span class="meta">미확인</span>' : sch) + '</span>' +
                    '<span class="bba-who" style="--h:' + hue(t.u) + '">' + esc(t.u) + '</span></div>';
            }).join('') : '<div class="bba-empty">' + (tasks.length ? '표시할 업무가 없습니다' : '업무표 데이터를 받지 못했습니다') + '</div>';
            if (box) box.scrollTop = keep;
            if (scrollToCur || (cur && lastCurId === null)) { const c = $('bba-rows').querySelector('.bba-row.cur'); if (c && box) box.scrollTop = Math.max(0, c.offsetTop - box.clientHeight / 3); }
            lastCurId = cur ? cur.id : '';
            drawAutoPill();
            if (popTask) refreshPop();
        }
        function toggleTask(id) {
            reloadChk();
            if (chk[id]) delete chk[id]; else { const d = new Date(); chk[id] = pad(d.getHours()) + ':' + pad(d.getMinutes()); }
            chkUnsaved = !lsSet('bba_chk_' + curKey, JSON.stringify(chk)); renderTasks();
        }
        function onBoxClick(id) {   // 자동으로 확인된 업무를 누르면 해제, ✕ 나 빈 칸을 누르면 직접 확인으로 체크
            reloadChk(); reloadAuto();
            const a = auto[id];
            if (!chk[id] && a && a.st === 'ok') { if (a.clr) delete a.clr; else a.clr = 1; autoPut(id, a); renderTasks(); return; }   // 자동 확인된 업무: 해제 ↔ 다시 누르면 원래 자동 확인 시각으로 복원 (직접 확인 업무는 그대로 현재 시각 기록)
            toggleTask(id);
        }
        $('bba-rows').addEventListener('click', e => {   // 체크박스를 눌러야만 체크/해제 (행의 다른 곳은 무시)
            if (!e.target.closest('.bba-chk')) return;
            const r = e.target.closest('.bba-row'); if (r && !r.classList.contains('dim')) onBoxClick(r.dataset.id);
        });
        $('bba-rows').addEventListener('dblclick', e => {   // 체크박스 이외를 더블클릭 → 자동 점검 기체 선정 창
            if (e.target.closest('.bba-chk')) return;
            const r = e.target.closest('.bba-row'); if (!r || r.classList.contains('dim')) return;
            const t = tasks.find(x => x.id === r.dataset.id); if (t && t.auto && todayOk(t)) openPop(t, r);
        });
        $('bba-reload').addEventListener('click', () => loadTasks());
        $('bba-auto').addEventListener('click', () => {
            const nv = autoEnabled() ? 0 : 1;   // 누른 값이 그 업무일에는 기본값(최윤혁 근무일 꺼짐)보다 우선
            lsSet('bba_auto_on', nv ? '1' : '0'); lsSet('bba_auto_ov', JSON.stringify({ d: wdKey(workDay()), v: nv })); drawAutoPill(); if (autoEnabled()) autoTick();
        });
        window.addEventListener('storage', e => { if (e.key && /^bba_(chk|auto|auto_lock|auto_cfg|auto_on|auto_ov)/.test(e.key)) { clearTimeout(storT); storT = setTimeout(() => renderTasks(), 200); } });
        let storT = null;

        // ───────── 기체 선정 창 (업무 행 더블클릭) ─────────
        const pop = document.createElement('div'); pop.id = 'bba-ap'; root.appendChild(pop);
        let popTask = null, popWk = null;
        const closePop = () => { pop.classList.remove('open'); popTask = null; };
        function popSave() {
            if (!popTask) return;
            const c = cfgAll(), u = [];
            popWk.units.forEach(x => { if (x.on) u.push({ k: x.k, n: x.n, w: x.w }); });
            c[popTask.id] = { on: popWk.on, u }; if (popWk.pw !== null) c[popTask.id].pw = popWk.pw;
            lsSet('bba_auto_cfg', JSON.stringify(c));
        }
        function resultHtml(a) {
            if (!a) return '<span class="m">아직 점검 기록 없음</span>';
            const head = a.st === 'ok' ? '<span class="g">✓ ' + hmOf(a.at) + ' 자동 확인됨</span>' : a.st === 'fail' ? '<span class="r">✕ ' + hmOf(a.at) + ' 불일치 (' + a.n + '회 점검)</span>' : a.st === 'retry' ? '<span class="r">↻ ' + hmOf(a.at) + ' 불일치 — ' + hmOf(a.next) + ' 재점검 예정</span>' : '<span class="m">– 이후 업무로 대체됨(' + esc(a.by || '') + ')</span>';
            if ((a.det || []).some(d => d.w === 'chg')) {   // 무선충전 점검: 통과 못 한 기체 → 제외된 기체(사유별) → 충전 확인 기체
                const det = a.det, part = [head], bad = det.filter(d => d.r === 'bad' || d.r === 'miss' || d.r === 'unk' || d.r === 'err');
                if (bad.length) part.push('<div class="r"><b>통과 못 한 기체 ' + bad.length + '대</b></div>' + bad.map(d => '<div class="r">✕ ' + esc(dLab(d)) + ' — ' + esc(failWhy(d)) + '</div>').join(''));
                ['patrol', 'off', 'in', 'any'].forEach(w => {
                    const l = det.filter(d => d.r === 'skip' && d.why === w); if (!l.length) return;
                    part.push('<div class="m"><b>' + esc(SKIP_TXT[w]) + ' ' + l.length + '대</b></div><div class="m">' + l.map(d => esc(dLab(d))).join(' · ') + '</div>');
                });
                const okl = det.filter(d => d.r === 'ok');
                if (okl.length) part.push('<div class="g"><b>충전 확인 ' + okl.length + '대</b></div><div class="m">' + okl.map(d => esc(dLab(d)) + (d.bat !== null && d.bat !== undefined ? ' ' + d.bat + '%' : '')).join(' · ') + '</div>');
                return part.join('');
            }
            const rows = (a.det || []).map(d => {
                const lb = { ok: '<span class="g">일치</span>', exempt: '<span class="m">전원 꺼짐 — 제외</span>', bad: '<span class="r">불일치</span>', miss: '<span class="r">카드 없음</span>', skip: '<span class="m">' + esc(SKIP_TXT[d.why] || '제외') + '</span>', unk: '<span class="r">읽지 못함</span>', err: '<span class="r">' + esc(ERR_TXT[d.e] || d.e || '오류') + '</span>' }[d.r] || '';
                return '<div>' + esc(d.n) + ' · 기대 ' + wTxt(d.w) + (d.got ? ' / 실제 ' + gTxt(d.got) + (d.pgTxt ? ' (' + esc(d.pgTxt) + ')' : '') + (d.pw === false && d.w !== 'run' ? ' (전원 꺼짐)' : '') : '') + ' · ' + lb + '</div>';
            }).join('');
            return head + rows;
        }
        function buildPop() {
            const t = popTask, wk = popWk;
            pop.classList.toggle('wide', !!t.chg);
            if (t.chg) {   // 무선충전 점검: 기체 목록(체크로 점검 대상 선택) + 마지막 결과
                let h = '<div class="ph"><b>🔍 무선충전 자동 점검 (⚡)</b><button class="px" data-a="x" title="닫기">✕</button></div><div class="pt">' + esc(t.head + ' ' + t.body) + '</div>' +
                    '<label><input type="checkbox" data-a="on"' + (wk.on ? ' checked' : '') + '> 이 업무 자동 점검 사용</label><div class="ul">';
                t.sites.forEach(S => wk.units.filter(x => x.k === S.k).forEach(x => {
                    h += '<label class="u' + (x.on ? '' : ' dis') + '"><input type="checkbox" data-a="u" data-k="' + esc(x.k) + '" data-n="' + esc(x.n) + '"' + (x.on ? ' checked' : '') + '><span class="nm">[' + S.id + '] ' + esc(x.n) + (S.any ? ' (택1)' : '') + (S.batOnly ? ' (배터리만)' : '') + '</span></label>';
                }));
                h += '</div><div class="tm">점검 시각 ' + hmOf(dueTs(t)) + ' · 통과: 전원 켜짐 + 배터리 수치 + ⚡ · 제외: 순찰 중 / 전원 꺼짐 / 입고됨(카드 없음) · 못 찾으면 ' + Math.round(CHG_RETRY_MS / 60000) + '분 뒤 그 기체만 한 번 더 → ✕ · 인재개발원은 배터리 수치만 확인</div>' +
                    '<div class="rs" id="bba-ap-rs">' + popRs(t) + '</div>' +
                    '<div class="pb"><button class="bba-btn" data-a="def" title="기본 설정으로 되돌리기">기본값</button><button class="bba-btn on" data-a="now" title="지금 바로 이 업무를 점검">지금 점검</button></div>';
                pop.innerHTML = h; return;
            }
            let h = '<div class="ph"><b>' + (t.sites.some(S => S.grid) ? '🔍 강남구청 업무 확인' : '🔍 임무 ON/OFF 자동 점검') + '</b><button class="px" data-a="x" title="닫기">✕</button></div>' +
                '<div class="pt">' + esc(t.head + ' ' + t.body) + '</div>' +
                '<label><input type="checkbox" data-a="on"' + (wk.on ? ' checked' : '') + '> 이 업무 자동 점검 사용</label>';
            t.sites.forEach(S => {
                h += '<div class="sh">' + esc(S.k) + ' · ' + (S.grid ? 'vault gangnam_task.json 의 업무 번호로 확인 (NCC 를 열지 않음)' : S.id ? '/monitoring/' + S.id : '사이트 번호 미설정 (AUTO_SITES 의 id)') + '</div>';
                wk.units.filter(x => x.k === S.k).forEach(x => {
                    h += '<label class="u' + (x.on ? '' : ' dis') + '"><input type="checkbox" data-a="u" data-k="' + esc(x.k) + '" data-n="' + esc(x.n) + '"' + (x.on ? ' checked' : '') + '><span class="nm">' + esc(x.n) + '</span>' +
                        (x.w === 'grid' ? '<span class="seg"><button type="button" class="on run" disabled>업무 번호 있음</button></span>' : S.prog || x.w === 'run' ? '<span class="seg"><button type="button" class="on run" disabled>진행 중</button></span>' : '<span class="seg"><button type="button" data-a="w" data-w="on" data-k="' + esc(x.k) + '" data-n="' + esc(x.n) + '" class="' + (x.w === 'on' ? 'on' : '') + '">ON</button><button type="button" data-a="w" data-w="off" data-k="' + esc(x.k) + '" data-n="' + esc(x.n) + '" class="' + (x.w === 'off' ? 'on' : '') + '">OFF</button></span>') + '</label>';
                });
            });
            const anyPo = t.sites.some(S => S.powerOnly), pwv = wk.pw === null ? anyPo : wk.pw;
            h += (t.sites.some(S => !S.prog && !S.grid) ? '<label><input type="checkbox" data-a="pw"' + (pwv ? ' checked' : '') + '> ON 확인은 전원이 켜진 기체만</label>' : '') +
                '<div class="tm">' + (t.chg ? '자동 점검 없음 — 아래 [지금 점검]을 누를 때만 점검합니다 · 통과 못 하면 ✕' : '점검 시각 ' + (attemptsOf(t) ? attemptsOf(t).map(hmOf).join(' → ') + (t.chg ? ' (1회 · 재점검 없음) · 통과 못 하면 ✕' : ' (앞시각 +2분 · +6분 · 뒷시각 정각, 안 맞으면 다음 점검) · 모두 안 맞으면 ✕') : hmOf(dueTs(t)) + ' (' + (t.e === t.s ? '업무' : timingOf(t).at === 'start' ? '시작' : '끝') + ' 시각 +' + timingOf(t).delay + '분) · ' + (gridOnly(t) ? '번호가 없으면 1분마다 다시 확인 (최대 ' + GRID_MAX_TRIES + '번) → 그래도 없으면 ✕' : '안 맞으면 ' + Math.round(retryMsOf(t) / 60000) + '분 뒤 한 번 더 → 그래도 안 맞으면 ✕'))) + '</div>' +
                '<div class="rs" id="bba-ap-rs">' + resultHtml(auto[t.id]) + '</div>' +
                '<div class="pb"><button class="bba-btn" data-a="def" title="기본 설정으로 되돌리기">기본값</button><button class="bba-btn on" data-a="now" title="지금 바로 이 업무를 점검">지금 점검</button></div>';
            pop.innerHTML = h;
        }
        let popLogI = null, popLogFor = '';
        const LG_NAME = { p1: '+1분', p2: '+5분', now: '지금 점검' };
        function popRs(t) {   // 팝업의 점검 결과 영역: 충전 점검은 점검 때마다 남긴 기록(+1분 / +5분 / 지금 점검)을 탭으로 볼 수 있음
            const a = auto[t.id];
            if (!t.chg || !a || !a.logs || !a.logs.length) return resultHtml(a);
            if (popLogFor !== t.id) { popLogFor = t.id; popLogI = null; }
            const lg = a.logs, i = popLogI != null && lg[popLogI] ? popLogI : lg.length - 1, e = lg[i];
            const tabs = '<div class="lgt">' + lg.map((x, j) => '<button type="button" data-a="lg" data-i="' + j + '" class="' + (j === i ? 'on' : '') + '">' + LG_NAME[x.k] + ' ' + hmOf(x.at) + ' ' + (x.st === 'ok' ? '✓' : x.st === 'fail' ? '✕' : '↻') + '</button>').join('') + '</div>';
            return tabs + resultHtml({ st: e.st, n: e.n, at: e.at, next: e.next, det: e.det, msg: e.msg });
        }
        function refreshPop() { const el = $('bba-ap-rs'); if (el && popTask) el.innerHTML = popRs(popTask); }
        function openPop(t, rowEl) {
            const e = effOf(t), first = (t.dirs[0] && t.dirs[0].w) || 'on';
            popTask = t;
            popWk = { on: e.on, pw: e.pw, units: [] };
            t.sites.forEach(S => S.units.forEach(u => {
                const f = e.u.find(x => x.k === S.k && x.n === u.n);
                popWk.units.push({ k: S.k, n: u.n, on: !!f, w: f ? f.w : first });
            }));
            pop.classList.toggle('wide', !!t.chg); buildPop(); pop.classList.add('open');
            const rr = rowEl.getBoundingClientRect(), br = root.getBoundingClientRect(), sc = br.width / root.offsetWidth || 1;
            let top = (rr.bottom - br.top) / sc + 4; const h = pop.offsetHeight;
            if (top + h > root.offsetHeight - 6) top = Math.max(4, (rr.top - br.top) / sc - h - 4);
            pop.style.top = top + 'px'; pop.style.left = Math.min(Math.max(8, (rr.left - br.left) / sc + 34), Math.max(8, root.offsetWidth - (t.chg ? 570 : 380))) + 'px';
        }
        pop.addEventListener('click', e => {
            const b = e.target.closest('[data-a]'); if (!b || !popTask) return;
            const a = b.dataset.a;
            if (a === 'x') return closePop();
            if (a === 'w') { const x = popWk.units.find(v => v.k === b.dataset.k && v.n === b.dataset.n); if (x) { x.w = b.dataset.w; popSave(); buildPop(); } return; }
            if (a === 'def') { const c = cfgAll(); delete c[popTask.id]; lsSet('bba_auto_cfg', JSON.stringify(c)); const t = popTask, r = $('bba-rows').querySelector('.bba-row[data-id="' + t.id + '"]'); closePop(); if (r) openPop(t, r); renderTasks(); return; }
            if (a === 'lg') { popLogI = +b.dataset.i; refreshPop(); return; }
            if (a === 'now') { const pb = b.closest('.pb'); if (pb) { pb.dataset.h = pb.innerHTML; pb.innerHTML = '<span class="cf">지금 점검을 진행할까요?</span><button class="bba-btn on" data-a="nowy">예</button><button class="bba-btn" data-a="non">아니오</button>'; } return; }
            if (a === 'non') { const pb = b.closest('.pb'); if (pb && pb.dataset.h) pb.innerHTML = pb.dataset.h; return; }
            if (a === 'nowy') { const pb = b.closest('.pb'); if (pb && pb.dataset.h) pb.innerHTML = pb.dataset.h; const t = popTask; popSave(); forced.add(t.id); $('bba-ap-rs').innerHTML = '<span class="m">점검 요청됨 — 잠시 후 결과가 표시됩니다…</span>'; autoTick(); return; }
        });
        pop.addEventListener('change', e => {
            const b = e.target.closest('[data-a]'); if (!b || !popTask) return;
            const a = b.dataset.a;
            if (a === 'on') popWk.on = b.checked;
            else if (a === 'u') { const x = popWk.units.find(v => v.k === b.dataset.k && v.n === b.dataset.n); if (x) x.on = b.checked; }
            else if (a === 'pw') popWk.pw = b.checked;
            popSave(); buildPop(); renderTasks();
        });
        document.addEventListener('mousedown', e => { if (popTask && !pop.contains(e.target) && !(e.target.closest && e.target.closest('.bba-row.auto'))) closePop(); }, true);
        document.addEventListener('keydown', e => { if (e.key === 'Escape' && popTask) closePop(); });

        // ───────── 사이트 점검 (캠핑장) — 직접 체크 + 정각 자동 확인 ─────────
        //  표시: 자동 확인 성공 = 초록 ✓ · 자동 확인 실패 = 빨강 ✕ · 실패한 것을 직접 확인해 누르면 노란 ✓ (다음 점검 시각에 자동 확인이 다시 덮어씀)
        const campForce = new Set(); let campBusy = false;
        function reloadCampAuto() { try { campAuto = JSON.parse(lsGet('bba_campauto_' + curKey, '{}')) || {}; } catch (e) { /* 그대로 */ } }
        function campPut(c, rec) { reloadCampAuto(); campAuto[c] = rec; lsSet('bba_campauto_' + curKey, JSON.stringify(campAuto)); }
        const campSites = {};
        function campSite(c) {
            const cf = CAMP_AUTO[c];
            return campSites[c] || (campSites[c] = { k: '사이트 ' + c, id: cf.id, rch: cf.mode === 'chg' || cf.mode === 'info', dyn: cf.mode === 'dyn', pwo: cf.mode === 'pwrall', units: (cf.units || []).map(n => U(n)) });
        }
        function campView(c) {   // → { cls, box, t, ttl, done }
            const r = campAuto[c] || null, cur = r && r.cur, o = { cls: '', box: '✓', t: '', ttl: '', done: false };
            const hist = r && r.slots ? Object.keys(r.slots).sort().map(sl => { const x = r.slots[sl]; return sl + ' ' + (x.st === 'ok' ? '✓ 정상' + (x.pwr ? ' · 전원ON' : '') + (x.mis ? ' · 임무ON' : '') + (x.bat != null ? ' · ' + (x.ch ? '충전중 ' : '') + '배터리 ' + x.bat + '%' : '') : x.st === 'skip' ? '− ' + (x.msg || '판단 보류') : x.st === 'retry' ? '↻ 읽지 못해 ' + hmOf(x.next) + ' 재확인' : '✕ ' + (x.msg || '확인 실패')); }).join('\n') : '';
            if (cur && cur.st === 'fail') {
                if (r.man) { o.cls = ' on manfail'; o.t = r.man; o.done = true; o.ttl = '직접 확인함 (자동 확인은 ' + hmOf(cur.at) + ' 실패: ' + (cur.msg || '') + ') — 누르면 해제'; }
                else { o.cls = ' bad'; o.box = '✕'; o.t = hmOf(cur.at) + (cur.lbl ? ' · ' + cur.lbl : ''); o.ttl = '자동 확인 실패 (' + hmOf(cur.at) + '): ' + (cur.msg || '') + ' — 직접 확인한 뒤 누르면 노란 체크'; }
            } else if (cur && cur.st === 'ok' && !r.clr && !camp[c]) {
                o.cls = ' on byauto'; o.t = hmOf(cur.at) + (cur.pwr ? ' · 전원ON' : '') + (cur.mis ? ' · 임무ON' : '') + (cur.bat != null ? ' · ' + (cur.ch ? '⚡' : '🔋') + cur.bat + '%' : ''); o.done = true; o.ttl = '자동 확인 정상 (' + hmOf(cur.at) + ') — 누르면 해제';
            } else if (camp[c]) { o.cls = ' on'; o.t = camp[c]; o.done = true; o.ttl = '직접 확인함 — 누르면 해제'; }
            else if (cur && cur.st === 'ok') o.ttl = '자동 확인 정상이었지만 해제됨 — 누르면 복원';
            if (!CAMP_AUTO[c] && CAMP_NOTE[c]) o.ttl = (o.ttl ? o.ttl + '\n' : '') + CAMP_NOTE[c];
            if (CAMP_AUTO[c]) o.ttl = (o.ttl ? o.ttl + '\n' : '') + (CAMP_AUTO[c].stopOnOk ? '자동 확인: ' : '자동 확인(매 회차): ') + CAMP_AUTO[c].slots.join(' · ') + (hist ? '\n' + hist : '');
            return o;
        }
        // '사이트 점검' 그리드의 리센츠 · 엘스 · 가평자이 버튼: 오늘 점검 시각별 결과 (글자 · 색은 기존 사이트 점검 버튼과 같은 형식)
        function prView(S) {   // → { cls, box, t, ttl }
            prLoad();
            const sh = n => PAT_NAME_MAP[n] || n, o = { cls: '', box: '✓', t: '', ttl: '' }, lines = []; let last = null;
            const part = r => r.bad.length ? '✕ ' + r.on.length + '대 ON · 임무 미진행 ' + r.bad.length + '대 (' + r.bad.map(sh).join(', ') + ')' + (r.susp.length ? ' · 순찰중단 제외 ' + r.susp.map(sh).join(', ') : '')
                : r.on.length ? '✓ ' + r.on.length + '대 ON · 임무 진행 정상' + (r.susp.length ? ' · 순찰중단 제외 ' + r.susp.map(sh).join(', ') : '') : '− 전원 OFF (해당 없음)';
            S.times.forEach(t => {
                const st = prSt[prKey(S.id, t)];
                if (!st) { lines.push(t + ' · 점검 전'); return; }
                let ln = t + ' ';
                if (st.r1) ln += '1차 ' + part(st.r1); else if (st.e1) ln += '1차 ↻ 읽지 못함 (' + st.e1.err + ')'; else ln += st.w === 'run1' ? '1차 점검 중…' : '대기';
                if (st.r2) ln += ' → 2차 ' + (st.r2.bad.length ? part(st.r2) : '✓ 해소됨'); else if (st.e2) ln += ' → 2차 ↻ 읽지 못함'; else if (st.w === 'wait2' || st.w === 'run2') ln += ' → 2차 ' + (st.w === 'run2' ? '점검 중…' : hmOf(st.t1 + PR_RECHECK_MS) + ' 예정');
                lines.push(ln);
                const fin = st.r2 || st.r1; if (fin) last = { t, fin, two: !!st.r2 };
            });
            if (last) {
                const f = last.fin;
                if (f.bad.length) { o.cls = ' bad'; o.box = '✕'; o.t = last.t + ' · 미진행 ' + f.bad.length + '대'; }
                else if (f.on.length) { o.cls = ' on byauto'; o.t = last.t + ' · ' + f.on.length + '대 ON 정상'; }
                else if (f.susp.length) { o.cls = ' on byauto'; o.t = last.t + ' · 순찰중단'; }
                else { o.cls = ' on byauto'; o.t = last.t + ' · 전원 OFF'; }
            }
            o.ttl = '순찰 진행 확인 (' + S.label + ') — 전원 ON 인데 임무가 진행 중이 아니면 이상 (이상이면 2분 뒤 재점검)\n' + lines.join('\n');
            return o;
        }
        function drawCamp() {
            reloadCampAuto();
            const runIds = runningIds(); let nDone = 0;
            $('bba-camp').innerHTML = CAMPS.map((c, i) => {
                const o = campView(c), run = runIds.includes('camp:' + c) && !o.done;
                if (o.done) nDone++;
                const two = !!(o.t && !run);   // 시각·전원·임무 같은 결과 글자가 있으면 이름 아래 둘째 줄에 작게
                return '<button class="bba-cb' + o.cls + (run ? ' run' : '') + (two ? ' two' : '') + '" data-c="' + i + '" aria-pressed="' + o.done + '" title="' + esc(run ? '자동 확인 중…' : o.ttl) + '"><i>' + (run ? '…' : o.box) + '</i><span class="cn"><span class="n1">' + esc(c) + '</span>' + (two ? '<span class="t">' + esc(o.t) + '</span>' : '') + '</span></button>';
            }).join('');
            try {   // 순찰 리마인더 결과 버튼 (리센츠 · 엘스 · 가평자이) — 점검 n/N 집계에는 넣지 않음
                $('bba-camp').insertAdjacentHTML('beforeend', PR_SLOTS.map((S, i) => { const o = prView(S), run = prBusy && prCur === S.id, two = !!(o.t && !run); return '<button class="bba-cb' + o.cls + (run ? ' run' : '') + (two ? ' two' : '') + '" data-pr="' + i + '" title="' + esc(run ? '점검 중…' : o.ttl) + '"><i>' + (run ? '…' : o.box) + '</i><span class="cn"><span class="n1">' + esc(S.label) + '</span>' + (two ? '<span class="t">' + esc(o.t) + '</span>' : '') + '</span></button>'; }).join(''));
            } catch (e) { /* 무시 */ }
            CB.campTxt = '점검 ' + nDone + '/' + CAMPS.length + ' · 매일 07:00 초기화';
            try { cbDraw(); } catch (e) { /* 무시 */ }
        }
        $('bba-camp').addEventListener('click', e => {
            const b = e.target.closest('.bba-cb'); if (!b || b.dataset.pr !== undefined) return;   // 순찰 결과 버튼은 보기 전용
            const c = CAMPS[+b.dataset.c], d = new Date(), now = pad(d.getHours()) + ':' + pad(d.getMinutes());
            reloadCampAuto(); const r = campAuto[c], cur = r && r.cur;
            if (cur && cur.st === 'fail') { if (r.man) delete r.man; else r.man = now; campPut(c, r); }   // 자동 확인이 실패한 곳을 직접 확인 → 노란 체크
            else if (cur && cur.st === 'ok' && !camp[c]) { if (r.clr) delete r.clr; else r.clr = 1; campPut(c, r); }   // 자동 확인된 것: 해제 ↔ 복원
            else { if (camp[c]) delete camp[c]; else camp[c] = now; lsSet('bba_camp_' + curKey, JSON.stringify(camp)); }
            drawCamp();
        });
        function campDue(now) {   // 지금 점검해야 할 사이트 (정각 회차)
            reloadCampAuto();
            const wd = workDay(), y = wd.getFullYear(), mo = wd.getMonth(), dd = wd.getDate(), out = [], on = autoEnabled();
            Object.keys(CAMP_AUTO).forEach(c => {
                const cf = CAMP_AUTO[c], r = campAuto[c] || {};
                if (campForce.has(c)) { out.push({ c, slot: hmOf(now), forced: true }); return; }
                if (!on || (cf.stopOnOk && r.done)) return;
                if (cf.weekdayOnly && (wd.getDay() === 0 || wd.getDay() === 6)) return;   // 평일만
                const past = cf.slots.map(sl => { const p = sl.split(':'); return { sl, t: new Date(y, mo, dd, +p[0], +p[1]).getTime() }; }).filter(x => x.t <= now);
                if (!past.length) return;
                const L = past[past.length - 1], rs = r.slots && r.slots[L.sl];
                if (rs) { if (rs.st === 'retry' && now >= rs.next) out.push({ c, slot: L.sl, retry: true }); return; }
                const noTry = !r.slots || !Object.keys(r.slots).length;
                const endT = new Date(y, mo, dd, ...cf.slots[cf.slots.length - 1].split(':').map(Number)).getTime();
                if (now - L.t <= CAMP_MAX_LATE || (noTry && now <= endT + CAMP_MAX_LATE)) out.push({ c, slot: L.sl });   // 오늘 한 번도 못 했으면(스크립트를 늦게 켠 경우) 마지막 점검 시각 +30분까지는 켜자마자 바로 점검
            });
            return out;
        }
        const shortU = n => n.replace(/^.*?(\d+호기)$/, '$1');
        function campEval(c, R) {   // → { st:'ok'|'fail'|'err', msg, bat }
            const cf = CAMP_AUTO[c];
            if (!R || R.err) return { st: 'err', msg: ERR_TXT[R && R.err] || (R && R.err) || ERR_TXT.noread };
            const U0 = campSite(c).units, rd = U0.map(u => ({ n: u.n, x: R.units[u.n] }));
            if (cf.mode === 'pwrall') {   // 대관령: 지정한 기체 모두 전원 ON 이면 정상 (임무 ON/OFF 는 확인하지 않음) — 하나라도 꺼졌거나 카드가 없으면 ✕ 로 알리고 다음 점검 시각에 다시 확인
                if (rd.every(d => !d.x || !d.x.found)) return { st: 'err', msg: '기체 카드를 찾지 못함' };
                if (rd.some(d => d.x && d.x.found && (d.x.pw === null || d.x.pw === undefined))) return { st: 'err', msg: '전원 상태를 읽지 못함' };
                const off = rd.filter(d => !d.x || !d.x.found || d.x.pw === false);
                if (off.length) return { st: 'fail', msg: off.map(d => shortU(d.n) + ' ' + (!d.x || !d.x.found ? '카드 없음' : '전원 꺼짐')).join(' / ') + ' — 다음 점검 시각에 다시 확인', lbl: '전원ON 아님 ' + off.length + '대' };
                return { st: 'ok', msg: '', pwr: true };
            }
            if (cf.mode === 'dyn') {   // 충남대병원: 지금 있는 기체 카드 전부 — 전원 ON 인 기체는 임무가 ON 이어야 정상 (전원 OFF 는 제외, 카드가 없으면 판단 보류)
                const L = (R.all || []).filter(d => d && d.nm);
                if (!L.length) return { st: 'skip', msg: '기체 카드 없음 — 다음 점검으로 넘김', lbl: '카드없음' };
                if (L.some(d => d.pw === null || d.pw === undefined)) return { st: 'err', msg: '전원 상태를 읽지 못함' };
                const pw = L.filter(d => d.pw === true);
                if (!pw.length) return { st: 'skip', msg: '전원 켜진 기체 없음(' + L.length + '대 OFF) — 다음 점검으로 넘김', lbl: '전원OFF' };
                if (pw.some(d => d.on === null || d.on === undefined)) return { st: 'err', msg: '임무 상태를 읽지 못함' };
                const off = pw.filter(d => d.on === false);
                if (off.length) return { st: 'fail', msg: off.map(d => String(d.nm).replace(/\s+/g, ' ').slice(0, 24) + ' 임무 OFF').join(' / ') + ' · ' + pw.length + '대 중 ' + off.length + '대' + (L.length > pw.length ? ' · 전원 꺼진 ' + (L.length - pw.length) + '대 제외' : ''), lbl: '임무OFF ' + off.length + '대', pwr: true };
                return { st: 'ok', msg: '', pwr: true, mis: true, lbl: pw.length + '대' };
            }
            if (cf.mode === 'chg') {
                const x = rd[0] && rd[0].x;
                if (!x || !x.found) return { st: 'err', msg: '기체 카드를 찾지 못함' };
                if (x.pw === null || x.pw === undefined) return { st: 'err', msg: '전원 상태를 읽지 못함' };
                const bat = x.bat !== null && x.bat !== undefined ? x.bat : null;
                if (x.pw === false) return { st: 'fail', msg: '전원 꺼짐' + (bat !== null ? ' · 배터리 ' + bat + '%' : ''), bat };
                if (bat === null) return { st: 'fail', msg: '켜짐 · 배터리 수치를 읽지 못함' + (x.ch ? ' (⚡ 있음)' : ''), bat };
                if (!x.ch) return { st: 'fail', msg: '켜짐 · 충전 표시(⚡) 없음 · 배터리 ' + bat + '%', bat };
                return { st: 'ok', msg: '', bat };
            }
            if (cf.mode === 'power') {   // 전원 ON/OFF 여부만 확인
                const x = rd[0] && rd[0].x;
                if (!x || !x.found) return { st: 'err', msg: '기체 카드를 찾지 못함' };
                if (x.pw === null || x.pw === undefined) return { st: 'err', msg: '전원 상태를 읽지 못함' };
                if (!x.pw) return { st: 'fail', msg: '전원 꺼짐', lbl: '전원OFF' };
                if (x.on === null || x.on === undefined) return { st: 'err', msg: '임무 상태를 읽지 못함' };
                return x.on ? { st: 'ok', msg: '', pwr: true, mis: true } : { st: 'fail', msg: '전원 켜짐 · 임무 OFF (알림만 — 재점검 없음)', lbl: '임무OFF', pwr: true };   // 결과만 알려줌
            }
            if (cf.mode === 'info') {   // LIT청주: 합격/불합격 없이 충전 여부와 배터리 %만 기록
                const x = rd[0] && rd[0].x;
                if (!x || !x.found) return { st: 'err', msg: '기체 카드를 찾지 못함' };
                if (x.pw === null || x.pw === undefined) return { st: 'err', msg: '전원 상태를 읽지 못함' };
                const bat = x.bat !== null && x.bat !== undefined ? x.bat : null;
                if (x.pw === false) return { st: 'fail', msg: '전원 꺼짐' + (bat !== null ? ' · 배터리 ' + bat + '%' : ''), bat };
                if (bat === null) return { st: 'fail', msg: '켜짐 · 배터리 수치를 읽지 못함', bat };
                return { st: 'ok', msg: '', bat, ch: !!x.ch };
            }
            const found = rd.filter(d => d.x && d.x.found);
            if (!found.length) return { st: 'err', msg: '기체 카드를 찾지 못함' };
            if (cf.mode === 'duty') {   // 아산·가평: 전원 ON 인 기체만 임무 확인 (전원 OFF 는 제외 → 다음 점검으로 넘김)
                if (found.some(d => d.x.pw === null || d.x.pw === undefined)) return { st: 'err', msg: '전원 상태를 읽지 못함' };
                const pwr = found.filter(d => d.x.pw === true);
                if (!pwr.length) return { st: 'skip', msg: '전원 꺼짐 — 다음 점검으로 넘김', lbl: '전원OFF' };
                if (pwr.some(d => d.x.on === null || d.x.on === undefined)) return { st: 'err', msg: '임무 상태를 읽지 못함' };
                const bad = pwr.filter(d => d.x.on === false);
                if (bad.length) return { st: 'fail', msg: bad.map(d => shortU(d.n) + ' 임무 OFF').join(' / ') + (found.length > pwr.length ? ' · 전원 꺼진 기체 제외' : '') };
                return { st: 'ok', msg: '', mis: true };
            }
            const good = found.find(d => d.x.pw === true && d.x.on === true);
            if (good) return { st: 'ok', msg: '', unit: good.n };
            if (found.some(d => d.x.pw === null || d.x.pw === undefined || d.x.on === null || d.x.on === undefined)) return { st: 'err', msg: '전원/임무관리 상태를 읽지 못함' };
            return { st: 'fail', msg: rd.map(d => shortU(d.n) + ' ' + (!d.x || !d.x.found ? '카드 없음' : d.x.pw === false ? '전원 꺼짐' : '전원 켜짐 · 임무관리 OFF')).join(' / ') };
        }
        async function campRun(list) {
            const ids = list.map(x => 'camp:' + x.c), g2 = killGen;
            for (const it of list) {
                if (g2 !== killGen) break;
                const cf = CAMP_AUTO[it.c], S = campSite(it.c);
                curProg = (list.indexOf(it) + 1) + '/' + list.length; lockTake(ids, S.k); curSiteTxt = S.k; drawAutoPill(); drawCamp();
                let R; try { R = await probeSite(S, S.units); } catch (e) { R = { err: 'noread', units: {}, cards: 0 }; console.warn('[BBA] 사이트 점검 오류:', e && e.message); }
                if (R.err === 'killed' || g2 !== killGen) break;
                const res = campEval(it.c, R);
                reloadCampAuto();
                const r = campAuto[it.c] || {}; r.slots = r.slots || {};
                const prev = r.slots[it.slot] || { tries: 0 }, fin = Date.now();
                const s = { tries: (prev.tries || 0) + 1, at: fin, st: '', msg: res.msg || '', bat: res.bat !== undefined ? res.bat : null, ch: !!res.ch, mis: !!res.mis, pwr: !!res.pwr, lbl: res.lbl || '' };
                if (res.st === 'err' && s.tries < 2 && !it.forced) { s.st = 'retry'; s.next = fin + CAMP_RETRY_MS; }   // 읽지 못한 경우만 한 번 더
                else {
                    s.st = res.st === 'ok' ? 'ok' : res.st === 'skip' ? 'skip' : 'fail';   // skip = 전원이 꺼져 판단 보류(다음 점검 시각으로 넘김) — 점검은 수행했으므로 화면에는 ✕ 로 표시
                    r.cur = { slot: it.slot, st: s.st === 'ok' ? 'ok' : 'fail', at: fin, msg: s.msg, bat: s.bat, ch: s.ch, mis: s.mis, pwr: s.pwr, lbl: s.lbl };
                    delete r.man; delete r.clr;   // 새 점검 결과가 나오면 지난 직접 체크 표시는 지우고 자동 결과로 덮어씀
                    if (camp[it.c]) { delete camp[it.c]; lsSet('bba_camp_' + curKey, JSON.stringify(camp)); }
                    if (s.st === 'ok' && cf.stopOnOk) r.done = true;
                }
                r.slots[it.slot] = s; campPut(it.c, r); campForce.delete(it.c);
                console.log('[BBA] 사이트 점검', it.c, it.slot, s.st, s.msg || '');
                drawCamp(); await sleep(800);
            }
            curSiteTxt = ''; curProg = '';
        }
        async function campCheck() {
            if (campBusy) return; if (Date.now() < killUntil && !campForce.size) return; const list = campDue(Date.now()); if (!list.length) return;
            campBusy = true;
            try { if (!lockTake(list.map(x => 'camp:' + x.c), '')) return; await campRun(list); } finally { campBusy = false; lockFree(); drawAutoPill(); drawCamp(); }
        }

        // (커스텀 점검 · 배터리 체크 탭은 삭제됨 — 사이트 점검 구역은 사이트 점검 그리드만 표시)
        const CB = { campTxt: '' };
        function cbDraw() { const n = $('bba-campn'); if (n) n.textContent = CB.campTxt; }

        // ───────── 다중 · 서브 모니터링 / 부산 국립과학관 시간대별 근무자 ─────────
        const mmp = document.createElement('div'); mmp.id = 'bba-mmp'; mmp.classList.add('open'); $('bba-mmw').appendChild(mmp);   // 왼쪽 아래(다중 모니터링 기체 카드 자리)에 상시 표시
        function sciCovers(t, relH) {   // 과학관 업무가 이 시(hour, 업무일 기준 분)에 걸치는가
            const a = rel(t.s), len = t.e > t.s ? t.e - t.s : t.e < t.s ? t.e + 1440 - t.s : 0;
            return len ? (a < relH + 60 && a + len > relH) : (a >= relH && a < relH + 60);
        }
        function drawMmp() {
            if (!mmp.classList.contains('open')) return;
            const dow = workDay().getDay(), curH = new Date().getHours(), now = nowMin();
            const nmChip = n => n ? '<span class="nm' + (/없음/.test(n) ? ' none' : '') + '" style="--h:' + hue(n) + '">' + esc(n) + '</span>' : '<span class="em">-</span>';
            let g = '<div class="mg"><div class="hd">시간</div><div class="hd mc">다중 모니터링</div><div class="hd sc">서브 모니터링</div><div class="gap hd" style="background:var(--bg);border:none"></div><div class="hd">🏛 부산 국립과학관</div>';
            for (let i = 0; i < 24; i++) {
                const hh = (WD0 / 60 + i) % 24, relH = i * 60, cur = hh === curH, cls = (cur ? ' cur' : '') + (i * 60 + 59 < rel(now) ? ' past' : '');
                const r = monRows.find(x => Math.floor(x.s / 60) === hh);
                const sc = sciTasks.filter(t => (!t.days || t.days.includes(dow)) && sciCovers(t, relH));
                g += '<div class="tm' + cls + '"' + (cur ? ' id="bba-mm-cur"' : '') + '>' + pad(hh) + ':00</div>' +
                    '<div class="' + cls.trim() + '">' + nmChip(r && r.u) + '</div><div class="' + cls.trim() + '">' + nmChip(r && r.sub) + '</div><div class="gap"></div>' +
                    '<div class="' + cls.trim() + '">' + (sc.length ? '<div class="sci" title="' + esc(sc.map(t => pad(Math.floor(t.s / 60)) + ':' + pad(t.s % 60) + (t.e !== t.s ? '~' + pad(Math.floor(t.e / 60)) + ':' + pad(t.e % 60) : '') + ' ' + t.body).join(' / ')) + '">' + [...new Set(sc.map(t => t.u))].map(nmChip).join('') + '</div>' : '<span class="em">-</span>') + '</div>';
            }
            const keep = (mmp.querySelector('.mb') || {}).scrollTop;
            mmp.innerHTML = '<div class="mh"><b>👥 다중/과학관 시간대별 근무자</b><span class="sp">' + esc(srcMsg || '') + (monRows.length || sciTasks.length ? '' : ' · 데이터 없음') + '</span></div><div class="mb">' + g + '</div></div>';
            const mb = mmp.querySelector('.mb');
            if (keep == null) { const c = $('bba-mm-cur'); if (c) mb.scrollTop = Math.max(0, c.offsetTop - 70); } else mb.scrollTop = keep;
        }
        // ───────── 일일 업무 배정표: '새 수식(시뮬레이터)'을 적용했을 때의 배정 결과 (dailytaskssim.html 의 로직 이식) ─────────
        //  · 입력 = 지금 받아온 daily_tasks.json (다중/서브 · 업무 목록) → 규칙(가중치 2.0 이하, 다중 포함 3개 이하, 부산 하루 1회, 시간·휴게·다중 겹침 금지 등)에 맞게 다시 배정한 결과만 보여준다.
        //  · 시뮬레이션일 뿐 — 일일 업무표(실제 배정자)는 JSON 이 바뀌기 전까지 절대 바뀌지 않는다.
        //  · JSON 내용이 바뀐 것을 받는 즉시(07시 갱신 등) 한 번 계산해 결과(시드)를 고정 → 열 때마다 같은 결과. '다시 뽑기'로만 바뀜.
        const SIM = (function () {
        const STAFF_DATA=[["김지훈", "07:00~16:00", "WWWOOWWOOAWWWWOOWWWWWOOWWWWWOOO"], ["오정훈", "07:00~16:00", "OWWHOOWWHAAOOWWWWOOWWWWWOOOWWWO"], ["호덕진", "07:00~16:00", "WOOWWOOWWWWWOOWWAOWWWWWOOOOWWWW"], ["이기완", "07:00~16:00", "WOOWWOOOWWWWWOOAWWWWWOOWWWWWOOW"], ["김경환", "08:00~17:00", "OWWOOWWWWWOOWWWWOOWWWWWOOWOOWWW"], ["박효선", "08:00~17:00", "WOOWWWWWOOWWWWOOWWWWWOOOOWWWWWO"], ["최윤혁", "09:00~18:00", "WWOAAOWWWOAAOWWWWWOOOWWWWOOWWOO"], ["신현철", "09:00~18:00", "WOOWWHWWOOWWOOWWWWWOWWOOHWWOOAW"], ["이민수", "09:00~18:00", "WWWOOWWOOWWWWOOWWWOWWWAOOWWWWOO"], ["김한석", "09:00~18:00", "WWOOAWWWWWOOWWWWOOOWWWWWOOWWWOO"], ["이지윤", "22:00~07:00", "OOWhhhhOOOWWWWOOWWWWOOWWWWWOOWW"], ["김미소", "09:00~18:00", "WWOOWWWWWOOWOWWWWWOOOWWWWOOWWWO"], ["이규은", "07:00~16:00", "OOWWWWWOOOWWWWWOOWWWWWOOWWWWWOO"], ["조천호", "07:00~16:00", "WWOOWWWWOOOWWWWWOOWWWWOOWWWOOWW"], ["이수성", "09:00~18:00", "OOWWWWOOWWWWWOOWWWWWOWWWOOWWOOW"], ["백진홍", "22:00~07:00", "WWOOOWWWWWOWOWWWWWOOWWWOWOOOWWW"], ["임미선", "09:00~18:00", "OWWOOOOOWWWWWOWWWWWOOWWWOWWWWWO"], ["이현경", "09:00~18:00", "WWOOOWWWWOOWWOOWWWWWOOWWWWWOOWW"], ["석승찬", "10:00~19:00", "WHOWWWOWWOOHWWWWOOOWWWWOOOOWWWW"], ["이준", "22:00~07:00", "WWWWOOWOWWWWOWOOWWOWWOOWWWWWOOW"], ["한승완", "10:00~19:00", "OWWWWOOWWWOWWOWWWWWOOWWWOWWWOOO"], ["김동진", "11:00~20:00", "WWWWOOOWWWOOWWWWOOAAWWWOOOOWWWW"], ["송주현", "11:00~20:00", "WAOOWWOOWWWOOWWWWWOOOWWWWOOWWWW"], ["송태영", "11:00~20:00", "WWWOOWWHWWOOOWWWOOWWOOWWAOWWWWO"], ["신은정", "11:00~20:00", "WOOWWWWOOWWWWWOOWWWOOWWOOWWOWWW"], ["장재원", "11:00~20:00", "OWWWOOWWWOOWWWWWOOWWWOOWWWWWOOW"], ["박효빈", "14:00~23:00", "OOWWWOOWWWOOOWWWWOOWWWWOOWWWWWW"], ["권재윤", "14:00~23:00", "WWOOWWWWOOWWWWOOWWWWOOWWWOOWWWO"], ["김가은", "15:00~24:00", "WWWOOOWWWWOOWWWWOOWWWWOOWWWOOWW"], ["서형민", "15:00~24:00", "WWWWOOWWWOOWWWWWOOWWOOWWWWWOOOW"], ["김도형", "15:00~24:00", "OWWWWWOOWWWWWOOWWWWOOWWOOOWWWWO"], ["최성환", "15:00~24:00", "OOWWOOOOOWWOOOOOWWOOOOOWWOOOOOW"], ["이규순", "18:00~03:00", "WWOOWWWWWOWWOOWWOOOWWWWWOOAWWOA"], ["강철환", "18:00~03:00", "OOWWHWWOOWWWWWOOWWWWWOOOWWWOOWW"], ["박은선", "19:00~04:00", "WWOOWWWOOWWWOOOWWWOOOWWWWOAWWWW"], ["박계원", "19:00~04:00", "OOWWWOAWWWWOAOWWWWOOWWWOOWWWOOW"], ["최정기", "20:00~05:00", "OOWWOWWWWOOOWWWWOOWWWWWOOOWWWWW"], ["최선호", "20:00~05:00", "WWOWWWOOWWWWWWOOWWWWOOOWWWOOWWO"], ["김소연", "22:00~07:00", "WWWOOWWWWWOOOWWOOWWWWOOWWWOOWWW"], ["임다연", "22:00~07:00", "WWWWWOOWWWOOWWWWWOOWWWWWOOWWOOO"], ["임아연", "22:00~07:00", "WWOOOWWWOOWWWWWOOWWWWWOOWWWWWOO"], ["안대관", "23:30~08:30", "OOWWWWWOOWWWWOOWWWWOOOWWWWWOOWW"]];
        const dowOf = d => (4 + d - 1) % 7;            // 2026-10-01 = 목
        const ov = (a, b, c, d) => a < d && c < b;
        const tmin = s => { const m = String(s).match(/(\d{1,2}):(\d{2})/); return +m[1] * 60 + +m[2]; };
        const fmt = m => { m = ((m % 1440) + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
        const GAP = 15;
        const BREAK = { 420: [650, 710], 480: [710, 770], 540: [770, 830], 600: [830, 890], 660: [890, 950], 840: [1010, 1070], 900: [1010, 1070], 1080: [1310, 1370], 1140: [1310, 1370], 1200: [1310, 1370], 1320: [1490, 1550], 1410: [1550, 1610] };   // 휴게는 :50 ~ :50 (예: 09~18시 근무 → 12:50~13:50)
        /* 개인별 휴게시간 — 시트 표기 그대로('HH:MM~HH:MM'), 출근시각별 기본값(BREAK)보다 우선. 엔진 값 = 시트 시각 −10분(정각 교대 업무가 휴게 직전 10분을 침범하지 않게: 예 11:00~12:00 → 10:50~11:50). 근무표에 없는 사람·표에 없는 사람은 BREAK 기본값 */
        const BREAK_NAME = { '김지훈': '11:00~12:00', '오정훈': '11:00~12:00', '호덕진': '11:00~12:00', '최윤혁': '13:00~14:00', '신현철': '13:00~14:00', '이수성': '12:00~13:00', '이민수': '13:00~14:00', '김미소': '12:00~13:00', '임미선': '12:00~13:00', '이현경': '12:00~13:00', '한승완': '14:00~15:00', '김동진': '15:00~16:00', '송태영': '15:00~16:00', '장재원': '15:00~16:00', '박효빈': '17:00~18:00', '김가은': '18:00~19:00', '서형민': '18:00~19:00', '김도형': '18:00~19:00', '최성환': '18:00~19:00', '강철환': '22:00~23:00', '박계원': '23:00~23:59', '박은선': '23:00~23:59', '최선호': '23:00~23:59', '이지윤': '00:00~01:00', '이준': '00:00~01:00', '백진홍': '01:00~02:00', '김소연': '01:00~02:00', '임다연': '02:00~03:00', '임아연': '02:00~03:00' };
        const brkOfSheet = t => { const q = String(t).match(/(\d{1,2}):(\d{2})\s*~\s*(\d{1,2}):(\d{2})/); if (!q) return null; let a = +q[1] * 60 + +q[2]; const len = (+q[3] * 60 + +q[4]) - a; if (a < 420) a += 1440; return [a - 10, a + len - 10]; };
        let STAFF = [], BYNAME = {}, RSRC = 'none';   // 근무자 목록 — 월별 근무표 파일(schedule_for_mobile_YYYY-MM.json)에서 받아 채움. 못 받으면 아래 내장 10월 표로 대체
        function mkStaff(list) {
          STAFF = list.map(([name, time, sc]) => {
            const a = tmin(time.split('~')[0]); let b = tmin(time.split('~')[1]); if (b <= a) b += 1440;
            return { name, time, start: a, end: b, brk: (BREAK_NAME[name] && brkOfSheet(BREAK_NAME[name])) || BREAK[a] || null, g: a <= 540 ? 0 : a <= 660 ? 1 : a < 1080 ? 2 : 3, sc };
          });
          BYNAME = Object.fromEntries(STAFF.map(p => [p.name, p]));
        }
        /* 월별 근무표 JSON → [이름, 'HH:MM~HH:MM', 날짜별 문자열(W 출근 · H 반차 · A 연차 · O 휴무/빈칸)]. 근무시간이 비었거나 읽을 수 없으면 내장 표의 시간으로 보충, 그것도 없으면(관리자·신입 등) 제외 */
        const ADMINS = ['김용욱', '차현모', '안혜림', '박수연', '신지섭'];   // 관리자 — 근무표 파일에는 있지만 일일 업무 배정에서는 제외 (관리자가 바뀌면 여기만 고치면 됨)
        function parseSchedule(js, y, m) {
          if (!js || !Array.isArray(js.staff)) throw new Error('근무표 형식이 아님');
          const emb = Object.fromEntries(STAFF_DATA.map(r => [r[0], r[1]])), nd = new Date(y, m, 0).getDate(), out = [];
          js.staff.forEach(x => {
            if (!x || !x.name || /^신입/.test(x.name) || ADMINS.includes(x.name)) return;   // 관리자·신입은 업무 배정 대상이 아님
            const mm = String(x.workTime || '').replace(/;/g, ':').match(/(\d{1,2}):(\d{2})\s*~\s*(\d{1,2}):(\d{2})/);
            const time = mm ? mm[1].padStart(2, '0') + ':' + mm[2] + '~' + mm[3].padStart(2, '0') + ':' + mm[4] : (emb[x.name] || '');
            if (!time) return;
            let sc = ''; for (let d = 1; d <= nd; d++) { const st = x.schedule && x.schedule[m + '/' + d] ? x.schedule[m + '/' + d].status : ''; sc += st === 'work' ? 'W' : (st === 'half' || st === 'half-half') ? 'H' : st === 'annual' ? 'A' : 'O'; }
            out.push([x.name, time, sc]);
          });
          if (out.length < 10) throw new Error('근무표에서 읽은 사람이 너무 적음');
          return out;
        }
        mkStaff(STAFF_DATA); RSRC = 'embedded';
        let MONTH_OK = false;   // 10월(근무표가 있는 달)일 때만 근무표(sc)로 출근자를 추림 — 그 외 달은 JSON 에 나온 이름으로 대체
        const present = d => MONTH_OK ? STAFF.filter(p => p.sc[d - 1] === 'W') : [];
        function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
        const YW_RE = /양원\s*LH.*주행/;   // [양원LH 관제 주행] 시트 관리자가 수식으로 넣는 임무 — 일반 업무처럼 배정하되 한 사람이 하루 1회만 (자정 이후 00·03·06시 임무는 수식 범위 밖이라 시트 값 그대로 둠)
        const SUB_STRICT = 1080;   // 18:00 이후 슬롯의 서브는 일일 업무와 겹치면 안 됨 (그 전은 겹쳐도 무방)
        /* [서브 규칙] 10시·15시·16시 '서브 모니터링' 담당자: ① 다중과 똑같이 그 시간(H-10 ~ H+50) 앞뒤로 일일 업무가 겹치거나 붙지 않게(15분 룰·과학관 정각 교대 포함) ② 가중치 SUBRULE.w(0.5) 를 가진 것으로 취급 (다중 포함 3건 한도에는 안 셈) */
        const SUB_H = [600, 900, 960];
        const YW_EXCLUDE = ['김한석', '김미소', '이규은', '조천호', '이수성', '임미선', '이현경'];   // 양원LH 관제 주행(09·12·15·20·22시)은 이 인원에게 배정하지 않음 (심야 00·03·06시 고정 칸은 수식 범위 밖이라 무관)
        const SUBRULE = { gap: true, w: 0.5, cnt: true };   // cnt: 10·15·16시 서브 1건을 '다중 포함 3건' 건수에도 1건으로 센다
        const YW_MGRS = ['안혜림', '박수연', '신지섭'];   // 관리자: 양원LH 를 맡아도 감점·횟수 집계에서 제외 (기록용)
        const YW_LONG = [540, 720, 900];   // 양원LH 09·12·15시 임무는 시트 표기는 1시간이지만 실제로는 1시간~1시간20분 걸림 — 계산상 90분 점유로 보아, 시작 후 1시간 30분 안에는 같은 사람에게 다른 임무(다중 모니터링 포함)가 겹치지 않게 한다 (화면 표기·휴게 판단은 그대로)
        const YW_REAL_MIN = 30;   // 양원LH 실제 소요 약 30분 — 휴게시간 겹침 판단에만 30분을 적용 (12시 임무는 09-18 근무자도 식사 전에 끝낼 수 있음)
        const YWC_W = 0.4, YWC_SC = 4, YWC_DAYS = 60;   // 최근 60일(= 양원 시작일 11/04 부터 종료일 12/07 까지 전부) 양원LH 배정 횟수 1회당 +0.4 (균형 점수 단위 · 처음 고를 때) · 최종 배정안 점수에도 1회당 +4 (YWC_SC) — 많이 맡은 사람을 후순위로 (후보가 여럿일 때만 작용 · 강제 규칙 아님)
        const YWP_W = 6, YWP_SC = 25, YWP_MAX = 3;   // 연속 배정 감점: 배정할 때 단계당 +6(균형 점수 단위) · 배정안 점수 단계당 +25 · 단계 상한 3 (후보가 없으면 어쩔 수 없이 배정 — 강제 규칙 아님)
        const YW_SEED = { '2026-11-04': ['신현철', '오정훈', '호덕진', '이규순', '김소연', '박계원', '백진홍', '이지윤'], '2026-11-05': ['최윤혁', '이기완', '권재윤', '서형민', '김소연', '임다연', '이준'], '2026-11-06': ['호덕진', '오정훈', '최윤혁', '이규순', '백진홍', '안대관', '이준', '김소연'], '2026-11-07': ['이민수', '오정훈', '호덕진', '강철환', '박계원', '최선호', '임아연', '안대관'], '2026-11-08': ['이기완', '김지훈', '김도형', '박계원', '이지윤', '임아연', '임다연', '안대관'] };   // 기록 파일이 없을 때의 시작값 (수기 입력분 · 22시 이후 출근자는 계산 때 걸러짐)
        let RMON = '', YWCNT = {}, YWPEN = {}, YWINFO = { T: '', last: '', n: 0, src: '' };
        /* 업무 문구 속 요일 표시를 전부 모은다: [평일] [주말] [매일] [화,수,목,금,토,일] [금,토,일] … 한 줄에 여럿(예: '역삼 요기요[매일] / 수원 힐스 푸르지오 [주말]')이면 하나라도 그날에 해당하면 그 줄은 하는 업무.
           평일/주말은 공휴일을 주말로 보고(we), 요일 목록은 실제 요일(w, 0=일)로만 판단 */
        const DOWK = '일월화수목금토';
        function dayTags(t) {
          const z = String(t || '').replace(/\s/g, ''), out = [], re = /\[([^\[\]]*)\]/g; let m;
          while ((m = re.exec(z))) { const g = m[1]; if (g === '평일' || g === '주말' || g === '매일') out.push(g); else if (g && g.split(',').every(x => x.length === 1 && DOWK.includes(x))) out.push(g.split(',').map(x => DOWK.indexOf(x))); }
          if (!out.length && z.includes('화,수,목,금,토,일')) out.push([2, 3, 4, 5, 6, 0]);   // 대괄호 없이 적은 옛 표기
          if (!out.length && /세종스마트시티/.test(z)) out.push([5, 6, 0]);   // 세종 스마트시티 1:1 관제는 금·토·일에만 함 — 요일 표시가 빠져 있어도 월~목은 휴무로 본다
          return out;
        }
        const tagOn = (g, w, we) => g === '평일' ? !we : g === '주말' ? we : g === '매일' ? true : g.includes(w);
        const mkTask = (t, bold, fixed, i) => {
          const m = t.match(/^\[(\d{1,2}:\d{2})(?:~(\d{1,2}:\d{2}))?\]/); const yw = YW_RE.test(t), sh = (!yw && tmin(m[1]) < 420) ? 1440 : 0, s = tmin(m[1]) + sh, e = m[2] ? tmin(m[2]) + sh : s + (yw ? (YW_LONG.includes(s) ? 90 : 60) : 10);   // 07시 전(새벽 04:30 무선충전 확인 등)의 일반 업무는 심야조 근무시간(예 22:00~07:00 = 1320~1860)과 같은 축(+24h)에 올린다 — 양원LH 00·03·06시는 고정 칸이라 그대로   // 양원LH 관제 주행은 30~45분 걸려서 1시간 업무로 취급 (화면 표기는 시트 원본 시각 그대로 — de)
          const z = t.replace(/\s/g, ''), tg = dayTags(t), days = tg.length ? 'tag' : 'all';
          const sci = t.includes('부산국립과학관'), nh = t.includes('대기장소2 주간기체 출근');
          let w = 0;
          if (sci) w = 1; else if (t.includes('무선충전') && t.includes('재시작') && s === 600) w = 0.5; else if (z.includes('송도요기요')) w = 0.5; else if (nh || /대기장소2(?:주간기체)?출근/.test(z)) w = 0.5; else if (/대기장소2퇴근/.test(z)) w = 0.5; else if (/1:1\s*관제\s*주행/.test(t)) w = 0.5; else if (/세종\s*스마트시티\s*1:1/.test(t)) w = 0.5; else if (yw) w = 1;   // 양원LH 관제 주행: 가중치 1.0 (2026-12-07 까지 운영 · 강남구청 1:1 · 세종 스마트시티 1:1 은 0.5) (일반 업무와 같은 규칙 — 2.0 이하 · 다중 포함 3건 이하 · 15분 간격)
          return { i, t, bold: !!bold, fixed: fixed || '', s, e, days, tg, slot: Math.floor(s / 60) * 60, sci, hub: t.includes('HUB B 출근'), yw, de: m[2] ? tmin(m[2]) + sh : s + 10, nh, nt: /\[삼평동,\s*서현동\]\s*기체 출근 체크/.test(t), w };
        };
        const TASKS = [];
        function rowState(t, d, holiday) {
          if (t.fixed) return 'fixed';
          const w = dowOf(d), we = holiday || w === 0 || w === 6;
          const on = !t.tg || !t.tg.length || t.tg.some(g => tagOn(g, w, we));
          return on ? 'on' : 'off';
        }
        function buildUnits(d, bundled, holiday, TL) {
          TL = TL || TASKS;
          const st = TL.map(t => TL === TASKS ? rowState(t, d, holiday) : (t.fixed ? 'fixed' : 'on')), U = [], skip = new Set();
          TL.forEach((t, i) => {
            if (st[i] !== 'on' || skip.has(i)) return;
            if (t.hub) {
              if (!bundled) return;
              const j = TL.findIndex(x => x.sci && x.s === 540);
              if (j >= 0 && st[j] === 'on') { skip.add(j); U.push({ rows: [i, j], s: 530, e: 600, slot: 540, w: 1, cnt: 1, sci: true, label: '부산 08:50 + 09:00 묶음' }); return; }
            }
            if (bundled && t.nh) {
              const j = TL.findIndex(x => x.nt);
              if (j >= 0 && st[j] === 'on') { skip.add(j); U.push({ rows: [i, j], s: 600, e: 660, slot: 600, w: 0.5, cnt: 1, sci: false, label: '성남 삼평동 10:00 + 10:30 묶음' }); return; }
            }
            U.push({ rows: [i], s: t.s, e: t.e, slot: t.slot, w: t.w, cnt: 1, sci: t.sci, yw: !!t.yw, label: t.t });
          });
          return U;
        }
        /* 시간대 경향(강제 아님): 값이 클수록 후순위 */
        function tendency(p, u, mid, late) {
          const s = u.s, g = p.g;
          if (s < 660) return 0;
          if (s < 960) return mid * [1, 0, 0.5, 0.5][g];
          if (s < 1080) return late * (g === 3 ? 1 : 0);
          if (s < 1320) return late * [0.3, 0, 0, 1][g];
          return late * (g === 2 ? 0 : 0.5);
        }
        const orderFor = s => s < 720 ? [0, 1, 2, 3] : s < 1020 ? [1, 0, 2, 3] : [2, 1, 0, 3];
        const DEFAULTS = { gp: 0.1, cw: 0.4, cap: 3, holiday: false, sciPen: 1, grace: 1, tMid: 0.15, tLate: 0.3 };
        /* [규칙] 07~16시 근무자 중 07·08·09시 다중이 없는 사람은 '부산 08:50 HUB B 출근 + 09~10시 과학관' 을 우선 맡는다 (안 그러면 09~18시 근무자가 받기 쉬움) */
        /* [강남구 영동대로 1:1 관제 주행] 1시간짜리 · 가중치 1.0 · 출퇴근 시간 배려 없음(근무시간 안이면 배정 즉시 수행). 08~09시 칸은 09시 이전 업무라 07시 시트가 배정한 사람이 그대로 맡음(고정). 07-16·08-17 근무자는 그 08시 칸을 맡을 수 있는 거의 유일한 인원이라, 09~10 · 13~14 · 14~15시 칸은 가급적 피함 — 약한 선호(여유 있는 날은 배정돼도 무방) */
        const is11 = u => /1:1\s*관제\s*주행/.test(u.label || '');
        const EARLY11_SLOTS = [540, 780, 840], EARLY11_W = 5, N4W_W = 20;   // 선호 어기면 건당 5점(배정 시 0.8) / 4건이 되는 사람의 가중치가 1.0 을 넘는 만큼 1.0 당 20점(4건은 가중치가 낮은 사람이 맡도록)
        const early11 = (p, u) => !!p && is11(u) && (p.start === 420 || p.start === 480) && EARLY11_SLOTS.includes(u.slot);
        const isHubU = u => /HUB B 출근|부산 08:50/.test(u.label || '');
        const earlyFree = s => !!(s && s.p && s.p.start === 420 && s.p.end === 960 && ![420, 480, 540].some(H => s.mons.includes(H)));
        /* [선호] 07~16시·08~17시 근무자는 퇴근 1시간 전(15~16시 · 16~17시)의 과학관 1시간 업무를 가급적 피함 */
        const lastHrSci = (p, u) => !!(u.sci && p && (p.start === 420 || p.start === 480) && p.end === u.slot + 60);
        /* [선호] 14-23·15-24 근무자('오후조'): 오후→야간으로 갈수록 업무를 더 맡고, 20:30 이후 업무는 가능하면 먼저 맡는다 (18시 이후 출근하는 야간조는 다중 월간 개수가 많아 일일 업무라도 덜 배정). 강제는 아님 */
        const isPm = p => !!p && (p.start === 840 || p.start === 900);
        const DAWN_W = 30, is2005 = p => !!p && p.start === 1200 && p.end === 1740;   // 새벽(04:30 무선충전 확인 등, s>=1440) 일반 업무를 20-05 근무자(05:00 퇴근 직전)가 맡으면 칸당 30점 — 가급적 피함 (다중/서브 때문에 다른 후보가 없으면 어쩔 수 없이 배정 · 강제 규칙 아님)
        const EVE_FROM0 = 20 * 60 + 30;   // (기본값) 20:30 요기요 영업종료 — 실제로는 아래 eveFromOf 로 그날의 '마지막 4건'이 시작되는 시각을 씀
        const eveFromOf = (UU, fixedOf) => { const L = UU.filter(u => u.s >= 1080 && u.s < 1440 && !fixedOf(u)).map(u => u.s).sort((a, b) => a - b); return L.length ? L[Math.max(0, L.length - 4)] : EVE_FROM0; };   // 하루의 마지막 4건 업무가 시작되는 시각 (평일 20:30 · 주말 18:40 수원 힐스테이트 푸르지오 OFF)
        const pmRamp = (s, ef) => s <= 900 ? 0 : Math.min(1, (s - 900) / Math.max(60, ef - 900));   // 15:00 = 0 → 마지막 4건 시작 시각 = 1 (직선으로 상승)
        const firstHrSci = (p, u) => !!(u.sci && isPm(p) && p.start === u.slot);   // 출근하자마자(14시·15시) 맡는 과학관 — 가급적 자제
        const firstTask10 = (p, u) => !!p && p.start === 600 && u.s === p.start;   // [선호] 10시 출근자(10-19)가 출근 시각 정각에 시작하는 업무를 맡는 것 — 가급적 피함 (예: 10:00 무선충전 확인)
        const brkOv = (p, u) => !!(p.brk && ov(u.s, u.yw ? Math.min(u.e, u.s + YW_REAL_MIN) : u.e, p.brk[0], p.brk[1]));   // 휴게시간 겹침 (양원LH 는 30분으로 계산)
        const canPm = (p, u) => isPm(p) && p.start <= u.s && p.end >= u.e && !(p.brk && ov(u.s, u.e, p.brk[0], p.brk[1]));
        function assign(variant, d, M, rng, optIn) {
          const opt = Object.assign({}, DEFAULTS, optIn || {});
          const LV = opt.live || null, ex = new Set(LV ? LV.exclude || [] : []);
          const people = LV ? LV.people.filter(p => !ex.has(p.name)) : present(d), mons = LV ? LV.main : (M.main[d] || {}), subs = LV ? LV.sub : (M.sub[d] || {}), S = {};
          people.forEach(p => { const Hs = Object.entries(mons).filter(([h, n]) => n === p.name).map(([h]) => +h); const sb = Object.entries(subs).filter(([h, n]) => n === p.name).map(([h]) => +h); S[p.name] = { p, mons: Hs, subAll: sb, subs: sb.filter(H => H >= SUB_STRICT), subG: SUBRULE.gap ? sb.filter(H => SUB_H.includes(H)) : [], sw: SUBRULE.w * sb.filter(H => SUB_H.includes(H)).length, sn: SUBRULE.cnt ? sb.filter(H => SUB_H.includes(H)).length : 0, W: Hs.length + SUBRULE.w * sb.filter(H => SUB_H.includes(H)).length, Ct: 0, tasks: [], sciT: [], sci: false, slots: new Set(), rows: 0, yw: !!(LV && LV.ywHeld && LV.ywHeld[p.name]), ywi: !!(LV && LV.ywHeld && LV.ywHeld[p.name]) }; });
          const base = variant === 'base', lite = variant === 'lite', cm = variant === 'cnt', nv = variant === 'new' || variant === 'newF' || variant === 'newL' || variant === 'newH', U0 = buildUnits(d, nv || cm, opt.holiday, LV ? LV.tasks : null).map(u => nv && opt.grace && u.rows.length === 1 && /무선충전/.test(u.label) && /재시작/.test(u.label) && u.s === 600 ? { ...u, e: 630 } : u), scarce11 = u => people.filter(p => p.start <= u.slot && u.slot + 60 <= p.end && !brkOv(p, u) && !S[p.name].mons.some(H => ov(H - 10, H + 50, u.s, u.e)) && !S[p.name].subG.some(H => ov(H - 10, H + 50, u.s, u.e))).length, U1 = U0.filter(u => is11(u) && !isHubU(u) && !u.sci).sort((a, b) => scarce11(a) - scarce11(b) || a.s - b.s), U = variant === 'newH' ? [...U0.filter(u => u.sci).map(u => ({ ...u, restrict: true })), ...U0.filter(u => !u.sci)] : variant === 'newF' ? [...U0.filter(u => u.sci), ...U0.filter(u => !u.sci)] : variant === 'newL' ? [...U0.filter(u => !u.sci), ...U0.filter(u => u.sci)] : (variant === 'new' ? (opt.evalOnly ? [...U0.filter(isHubU), ...U0.filter(u => u.sci && !isHubU(u)), ...U0.filter(u => !u.sci && !isHubU(u))] : [...U0.filter(u => !u.sci && !isHubU(u) && u.yw && !is11(u)), ...U0.filter(isHubU), ...U0.filter(u => u.sci && !isHubU(u)).map(u => ({ ...u, restrict: true, rq: true })), ...U1, ...U0.filter(u => u.sci && !isHubU(u)).map(u => ({ ...u, retry: true })), ...U0.filter(u => !u.sci && !isHubU(u) && !u.yw && !is11(u))]) : U0), out = [];
          const eveF = eveFromOf(U, u => !!(LV && LV.tasks && LV.tasks[u.rows[0]] && LV.tasks[u.rows[0]].fixed) || !!u.yw);   // 양원LH 는 '마지막 4건' 계산에서 제외 — 기존 20:30 기준이 안 바뀌게
          const UU = opt.names ? (opt.evalOnly ? U : [...U.filter(u => opt.keep.has(u.rows[0])), ...U.filter(u => !opt.keep.has(u.rows[0]))]) : U;
          for (const u of UU) {
            if (u.retry && out.some(o => o.u.rows[0] === u.rows[0])) continue;   // 배정 순서: 과학관(다중 없는 사람) → 양원LH → 남은 과학관(다중 있는 사람) → 나머지. 남은 과학관은 앞에서 못 정한 칸만
            let chosen = null, tierUsed = null;
            const pre = opt.names && (opt.evalOnly || opt.keep.has(u.rows[0])) ? (opt.names[u.rows[0]] || null) : undefined;
            if (pre !== undefined) {
              if (pre && S[pre]) { chosen = S[pre].p; tierUsed = 0; }
              else { out.push({ u, name: pre, tier: 0, absent: !!pre }); continue; }
            } else if (base) {
              let c = people.filter(p => {
                const s = S[p.name];
                if (!(p.start <= u.slot && u.slot + 60 <= p.end)) return false;
                if (brkOv(p, u)) return false;
                if (s.slots.has(u.slot)) return false;
                if (s.mons.some(H => H === u.slot)) return false;
                if (u.sci && s.mons.some(H => H === u.slot + 60)) return false;
                if (s.rows >= 3) return false;
                if (u.sci && s.sci) return false;
                if (u.yw && (s.yw || YW_EXCLUDE.includes(p.name))) return false;
                return true;
              });
              if (u.sci) { const c2 = c.filter(p => !S[p.name].mons.some(H => H === u.slot - 60)); if (c2.length) c = c2; }
              if (c.length) { chosen = c[Math.floor(rng() * c.length)]; tierUsed = 0; }
            } else if (lite) {
              const edge = /^\s*\[\d{1,2}:5\d|~\d{1,2}:00\]/.test(u.label);
              for (let tier = 0; tier < 4; tier++) {
                let c = people.filter(p => {
                  const s = S[p.name];
                  if (!(p.start <= u.slot && u.slot + 60 <= p.end)) return false;
                  if (brkOv(p, u)) return false;
                  if (u.sci && s.sci) return false;
                  if (u.yw && (s.yw || YW_EXCLUDE.includes(p.name))) return false;
                  if (tier < 3) {
                    if (s.slots.has(u.slot)) return false;
                    if (s.mons.some(H => H === u.slot)) return false;
                    if (u.sci && s.mons.some(H => H === u.slot + 60)) return false;
                    if (edge && s.mons.some(H => H === u.slot + 60)) return false;
                  }
                  if (tier < 2 && s.W + u.w > 2 + 1e-9) return false;   // 일반(0) 업무는 2.0인 사람도 받을 수 있음 — 2.0 을 넘기는 것만 막음
                  if (tier < 3 && s.mons.length + s.sn + s.Ct + 1 > opt.cap + (tier >= 1 ? 1 : 0)) return false;
                  return true;
                });
                if (!c.length) continue;
                if (tier === 2) { const c25 = c.filter(p => S[p.name].W + u.w <= 2.5 + 1e-9); if (c25.length) c = c25; }   // 2.0 이하로 안 되면 2.5 이하인 사람부터 — 그래도 없을 때만 그 이상
                if (u.sci) { const c2 = c.filter(p => !S[p.name].mons.some(H => H === u.slot - 60)); if (c2.length) c = c2; }
                const sc = p => S[p.name].W + 0.4 * S[p.name].Ct;
                const m = Math.min(...c.map(sc)), pool = c.filter(p => sc(p) < m + 1e-9);
                chosen = pool[Math.floor(rng() * pool.length)]; tierUsed = Math.min(tier, 3); break;
              }
            } else {
              for (let tier = 0; tier < (u.restrict ? 1 : (u.sci && u.slot === 720 ? 5 : 4)); tier++) {   // tier 4 = 12시 과학관 마지막 수단: 09-18 근무자의 휴게(12:50~) 10분 겹침 허용 — 앞 단계(07·11시 출근자 등)에서 맡을 사람이 아무도 없을 때만
                let c = people.filter(p => {
                  const s = S[p.name];
                  if (u.restrict && s.mons.length > 0) return false;
                  if (!(p.start <= u.slot && u.slot + 60 <= p.end)) return false;
                  if (tier >= 4 ? (p.start === 540 ? !!(p.brk && Math.min(u.e, p.brk[1]) - Math.max(u.s, p.brk[0]) > 10) : brkOv(p, u)) : brkOv(p, u)) return false;   // 마지막 수단에서도 09시 출근자의 휴게 겹침은 10분까지만 (휴게가 12:00~13:00 인 사람은 12시 과학관 불가)
                  if (s.mons.some(H => ov(H - 10, H + 50, u.s, u.e))) return false;
                  if (s.subs.some(H => ov(H - 10, H + 50, u.s, u.e))) return false;
                  if (s.subG.some(H => ov(H - 10, H + 50, u.s, u.e))) return false;   // 10·15·16시 서브 시간과 겹침
                  if (s.tasks.some(([a, b]) => ov(a, b, u.s, u.e))) return false;
                  if (tier < 3 && (u.sci ? s.tasks : s.sciT).some(([a, b]) => ov(a, b, u.s - 10, u.e + 10))) return false;   // 과학관은 정각 교대 — 앞뒤로 다른 업무가 바로 붙으면 안 됨
                  if (u.sci && s.sci) return false;
                  if (u.yw && (s.yw || YW_EXCLUDE.includes(p.name))) return false;   // 양원LH 는 한 사람이 하루 1회만
                  if (tier < 3 && u.sci && (s.mons.some(H => ov(H - 10, H + 50 + GAP, u.s - GAP, u.e + GAP)) || s.subG.some(H => ov(H - 10, H + 50 + GAP, u.s - GAP, u.e + GAP)))) return false;
                  if (tier < 2 && !cm && s.W + u.w > 2 + 1e-9) return false;
                  if (tier < 3 && s.mons.length + s.sn + s.Ct + u.cnt > opt.cap + (tier >= 1 ? 1 : 0)) return false;   // 3건까지가 기본 · 가중치 2.0 을 지키면서도 맡을 사람이 없을 때만 4건(tier 1) · 가중치 완화(tier 2)까지 가도 없으면 건수 해제(tier 3)
                  return true;
                });
                if (!c.length) continue;
                if (tier === 2) { const c25 = c.filter(p => S[p.name].W + u.w <= 2.5 + 1e-9); if (c25.length) c = c25; }   // 2.0 이하로 안 되면 2.5 이하인 사람부터 — 그래도 없을 때만 그 이상
                if (nv && u.s >= eveF && u.s < 1440 && !u.yw) { const pc = c.filter(isPm); if (pc.length) c = pc; }   // 20:30 이후 업무는 배정 가능하면 14-23·15-24 근무자가 먼저 — 못 맡는 업무만 기존 방식
                if (nv && isHubU(u)) { const pc = c.filter(p => earlyFree(S[p.name])); if (pc.length) c = pc; }   // 07~16시 근무자 중 07·08·09시 다중이 없는 사람 우선
                if (nv && u.sci) { const pc = c.filter(p => !S[p.name].mons.length); if (pc.length) c = pc; }
                if (tier === 1) { const pc = c.filter(p => !S[p.name].sn); if (pc.length) c = pc; }   // 4건이 불가피한 단계: 10·15·16시 서브를 맡은 사람은 가급적 피함   // 과학관은 다중이 없는 사람에게 먼저 — 그 사람들로 안 되는 시간대(휴게·근무시간·1일 1회)만 다중 있는 사람에게
                if (u.yw && nv) { const ykey = p => 10 * (YWPEN[p.name] || 0) + (YWCNT[p.name] || 0); const mk = Math.min(...c.map(ykey)); c = c.filter(p => ykey(p) <= mk + 1e-9); }   // 양원LH: 시간·휴게·가중치·건수 조건을 통과한 후보 중 '연속 배정 단계(1단계 = 10회) → 최근 배정 횟수'가 가장 적은 사람만 (연속 감점이 횟수보다 항상 우선)
                const od = u.yw && u.s >= 1080 ? [3, 2, 1, 0] : orderFor(u.s);   // 양원LH 저녁 임무는 시트 관리자가 주로 18시 이후 출근자에게 주던 경향을 따름(아주 약한 선호)
                const pen = p => {
                  const s = S[p.name]; if (u.sci) return 0;
                  return (s.mons.some(H => ov(H - 10, H + 50, u.s - GAP, u.e + GAP)) || s.subG.some(H => ov(H - 10, H + 50, u.s - GAP, u.e + GAP)) || s.tasks.some(([a, b]) => ov(a, b, u.s - GAP, u.e + GAP))) ? 1 : 0;
                };
                const sc = p => (cm ? S[p.name].mons.length + 0.5 * S[p.name].Ct : S[p.name].W + opt.cw * S[p.name].Ct) + opt.gp * od.indexOf(p.g) + (u.yw ? YWP_W * (YWPEN[p.name] || 0) + YWC_W * (YWCNT[p.name] || 0) : 0) + 0.25 * pen(p) + (u.s >= 1440 && !u.yw && is2005(p) ? 3 : 0) + (lastHrSci(p, u) ? 0.8 : 0) + (firstHrSci(p, u) ? 0.8 : 0) + (firstTask10(p, u) ? 0.8 : 0) + (early11(p, u) ? 0.8 : 0) - (nv && !cm && !u.yw && isPm(p) ? PM_RAMP_A * pmRamp(u.s, eveF) : 0) + (!cm && opt.sciPen && u.sci && S[p.name].mons.length > 0 ? opt.sciPen : 0) + (!cm && !u.yw && (opt.tMid || opt.tLate) ? tendency(p, u, opt.tMid || 0, opt.tLate || 0) : 0);
                const m = Math.min(...c.map(sc)), pool = c.filter(p => sc(p) < m + 1e-9);
                chosen = pool[Math.floor(rng() * pool.length)]; tierUsed = tier; break;
              }
            }
            if (!chosen && u.restrict) { if (!u.rq) U.push({ ...u, restrict: false }); continue; }
            if (!chosen) { out.push({ u, name: null, tier: 9 }); continue; }
            const s = S[chosen.name];
            s.W += u.w; s.Ct += u.cnt; s.rows += 1; s.tasks.push([u.s, u.e]); if (u.sci) s.sciT.push([u.s, u.e]); s.slots.add(u.slot); s.sci = s.sci || u.sci; s.yw = s.yw || !!u.yw;
            out.push({ u, name: chosen.name, tier: tierUsed });
          }
          if (opt.names) out.sort((a, b) => a.u.rows[0] - b.u.rows[0]);
          return { S, out, U };
        }

        function evaluate(S, out, rowNames) {
          const flags = {}, run = {}, core = {};
          const m = { flagged: 0, n4: 0, n5: 0, overW: 0, wRule: 0, timeConflict: 0, none: 0, other: 0, zero: 0, std: 0, nUnits: out.length, rule: 0, ovl: 0, brk: 0 };
          for (const n in S) run[n] = { W: S[n].mons.length + S[n].sw, C: S[n].mons.length + S[n].sn, tasks: [], sciT: [], sci: false, yw: !!S[n].ywi };
          out.forEach((o, i) => {
            if (!o.name) { flags[i] = ['후보 없음 (근무·휴게·다중 시간이 모두 겹침)']; core[i] = 1; m.none++; return; }
            if (o.absent) { flags[i] = ['오늘 근무표에 없는 사람(휴무·연차·제외 지정 포함)']; core[i] = 1; m.other++; return; }
            const r = run[o.name], s = S[o.name], u = o.u, why = [];
            const ucnt = rowNames && u.rows.length > 1 ? Math.min(u.cnt, u.rows.filter(rr => rowNames[rr] === rowNames[u.rows[0]]).length) : u.cnt;   // 묶음의 둘째 줄을 다른 사람이 맡고 있으면 그 줄은 첫 줄 담당자의 건수에 넣지 않음 (둘째 줄 불일치는 따로 표시)
            if (r.W + u.w > 2.5 + 1e-9) { why.push('가중치 2.5를 넘겨 배정'); m.wRule++; }
            if (r.C + ucnt > 4) why.push('다중 포함 ' + (r.C + ucnt) + '건째 배정 (다중 ' + s.mons.length + ' + ' + (s.sn ? '서브 ' + s.sn + ' + ' : '') + '앞선 업무 ' + (r.C - s.mons.length - s.sn) + ' + 이번 ' + (ucnt > 1 ? ucnt + '줄 묶음' : '1건') + ' · 10·15·16시 서브는 1건으로 침)');
            if (s.mons.some(H => ov(H - 10, H + 50, u.s, u.e))) { why.push('다중 교대 시간과 겹침'); m.timeConflict++; m.ovl++; }
            else if (u.sci && s.mons.some(H => ov(H - 10, H + 50 + GAP, u.s - GAP, u.e + GAP))) { why.push('다중과 연달아 배정 (과학관)'); m.timeConflict++; }
            if (s.subG.some(H => ov(H - 10, H + 50, u.s, u.e))) { why.push('서브 시간(' + s.subG.filter(H => ov(H - 10, H + 50, u.s, u.e)).map(fmt).join('·') + ')과 겹침'); m.timeConflict++; m.ovl++; }
            else if (u.sci && s.subG.some(H => ov(H - 10, H + 50 + GAP, u.s - GAP, u.e + GAP))) { why.push('서브와 연달아 배정 (과학관)'); m.timeConflict++; }
            if (s.subs.some(H => ov(H - 10, H + 50, u.s, u.e))) { why.push('18시 이후 서브 시간과 겹침'); m.timeConflict++; m.ovl++; }
            if (!(s.p.start <= u.slot && u.slot + 60 <= s.p.end)) { why.push('근무시간 밖 (' + fmt(s.p.start) + '~' + fmt(s.p.end) + ' 근무)'); m.other++; }
            if (brkOv(s.p, u)) { why.push('휴게시간과 겹침'); m.other++; if (!(u.sci && u.slot === 720 && s.p.start === 540)) m.brk++; }   // 12시 과학관을 09-18 근무자가 맡는 10분 겹침(마지막 수단)만 예외 — 그 밖의 휴게 겹침은 규칙 위반급 감점
            if (r.tasks.some(t => ov(t[0], t[1], u.s, u.e))) { why.push('본인 다른 업무와 겹침'); m.other++; m.ovl++; }
            if (u.sci && r.sci) { why.push('과학관 하루 2회'); m.other++; m.rule++; }
            if (u.yw && r.yw) { why.push('양원LH 하루 2회'); m.other++; m.rule++; }
            if (u.yw && YW_EXCLUDE.includes(o.name)) { why.push('양원LH 배정 제외 인원'); m.other++; m.rule++; }
            if ((u.sci ? r.tasks : r.sciT).some(t => ov(t[0], t[1], u.s - 10, u.e + 10))) { why.push('과학관(정각 교대)과 다른 업무가 바로 붙음'); m.timeConflict++; }
            if (isHubU(u) && !earlyFree(s) && Object.values(S).some(x => earlyFree(x) && x.mons.length + Math.max(u.w, 1e-6) <= 2 + 1e-9 && x.mons.length + x.sn + u.cnt <= 3 && !x.mons.some(H => ov(H - 10, H + 50 + GAP, u.s - GAP, u.e + GAP)))) { why.push('07~16시 근무자 중 07·08·09시 다중이 없는 사람이 있는데 부산 08:50을 다른 사람이 받음'); m.other++; }
            r.W += u.w; r.C += ucnt; r.tasks.push([u.s, u.e]); if (u.sci) r.sciT.push([u.s, u.e]); r.sci = r.sci || u.sci; r.yw = r.yw || !!u.yw;
            if (why.length) { flags[i] = why; if (why.some(x => !x.startsWith('가중치'))) core[i] = 1; }
          });
          // 이미 가중치 2.0(다중+과학관 등)인 사람이 가중치 0짜리 일반 업무까지 받으면 위반 — 순서와 상관없이 최종 합계로 판단
          const zr = {}; out.forEach((o, i) => { if (o.name && !o.absent && !(o.u.w > 0)) (zr[o.name] = zr[o.name] || []).push(i); });
          for (const n in zr) { const r = run[n]; if (r && r.W >= 2 - 1e-9 && r.W <= 2.5 + 1e-9 && zr[n].length >= 2) zr[n].forEach(i => { (flags[i] = flags[i] || []).push('가중치 2.0 이상인 사람(다중+과학관 등)에게 일반 업무를 2건 이상 배정'); m.wRule++; }); }
          m.flagged = Object.keys(flags).length;
          const loads = [];
          for (const n in S) {
            const r = run[n]; if (r.C > 3) m.n4++; if (r.C > 4) m.n5++; if (r.W > 2.5 + 1e-9) m.overW++; if (r.C === 0) m.zero++;
            loads.push(r.W + 0.4 * (r.C - S[n].mons.length - S[n].sn));   // r.W 에는 서브 가중치(sw)가 이미 들어 있음
          }
          const mean = loads.reduce((a, b) => a + b, 0) / (loads.length || 1);
          m.std = Math.sqrt(loads.reduce((a, b) => a + (b - mean) ** 2, 0) / (loads.length || 1));
          m.clean = m.flagged === 0 ? 1 : 0; m.cleanCore = Object.keys(core).length === 0 ? 1 : 0;
          return { m, flags, run };
        }

        const hmin = s => { const m = String(s).match(/(\d{1,2}):(\d{2})/); if (!m) return null; let v = +m[1] * 60 + +m[2]; if (v < 420) v += 1440; return v; };
        const fmtM = m => { m = m % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
        const isFixedName = n => !n || n === '관리자' || n === '-' || /휴무/.test(n);
        const KR_HOLIDAYS = ['2026-12-25', '2027-01-01'];   // 공휴일 — 주말처럼 취급([평일] 업무는 휴무, [주말] 업무는 함). 설날·추석 등은 필요할 때 'YYYY-MM-DD' 로 추가
        /* 업무 문구의 요일 표시([평일]·[주말]·[화,수,목,금,토,일])가 실제 업무일(wd = 07시 기준 업무일 Date)과 안 맞으면 true. 시트의 🛌휴무 표시는 관리자가 아침에 손으로 바꾸므로 늦거나 어긋날 수 있어서, 도구는 시트 표시와 상관없이 날짜로 판단한다 */
        function dayOffText(t, wd) {
          if (Object.prototype.toString.call(wd) !== '[object Date]' || isNaN(wd)) return false;
          const z = String(t || '').replace(/\s/g, ''), w = wd.getDay(), key = wd.getFullYear() + '-' + String(wd.getMonth() + 1).padStart(2, '0') + '-' + String(wd.getDate()).padStart(2, '0'), we = w === 0 || w === 6 || KR_HOLIDAYS.includes(key);
          if ((w === 0 || w === 6) && /1:1관제주행/.test(z) && !/^\[(13:00~14:00|14:00~15:00)\]/.test(z)) return true;   // 토·일에는 강남구청 1:1 관제 주행을 13~14시·14~15시만 함 (나머지 시간대는 휴무) · 공휴일은 해당 없음
          const tg = dayTags(t); return tg.length ? !tg.some(g => tagOn(g, w, we)) : false;   // 요일 표시가 여러 개면(예: [매일] / [주말]) 하나라도 오늘에 해당하면 하는 업무
        }
        const ADMIN_ONLY_RE = /\[송도\]\s*뉴비\s*대기장소\s*설정/;   // 관리자 전용 업무 — 시트가 07시에 일반 직원 이름을 넣어 두어도 배정 대상에서 빼고 '고정 (관리자)'로 둔다
        const noUser = u => /^\s*(후보\s*없음|없음|미정|미배정|공석)\s*$/.test(String(u == null ? '' : u));   // 시트가 담당자를 못 정한 칸에 적는 표시 — 사람 이름이 아니라 '비어 있음'(재배정 대상)으로 본다. (빈 문자열은 예전처럼 관리자 고정 칸)
        function liveParse(arr, wd) {
          if (!Array.isArray(arr)) throw new Error('JSON이 목록(배열) 형태가 아닙니다');
          const warn = [], main = {}, sub = {}, TL = [], rowUser = [];
          arr.forEach(x => {
            if (!x || typeof x !== 'object') return;
            if (x.type === 'monitoring') {
              const t = hmin(x.rawTime); if (t == null) { warn.push('다중 시각을 읽지 못함: ' + x.rawTime); return; }
              main[t] = x.user; if (x.subUser && !noUser(x.subUser)) sub[t] = x.subUser; else if (x.subUser) warn.push(fmtM(t) + ' 서브: 시트에서 \'후보 없음\' 으로 나옴');
            } else if (x.type === 'task' && x.content) {
              const t = String(x.content).replace(/ /g, ' ');
              if (!/^\s*\[\d{1,2}:\d{2}/.test(t)) { warn.push('시각 없는 업무 제외: ' + t.slice(0, 30)); return; }
              const i = TL.length; const adm = ADMIN_ONLY_RE.test(t), ywN = YW_RE.test(t) && (() => { const q = t.match(/^\s*\[(\d{1,2}):(\d{2})/); return !!q && +q[1] * 60 + +q[2] < 420; })(); TL.push(mkTask(t, 0, ywN ? '양원LH' : (adm || (isFixedName(x.user) && !noUser(x.user)) || (x.user && !noUser(x.user) && !BYNAME[x.user] && !ADMINS.includes(x.user))) ? '관리자' : '', i)); if (adm) TL[i].adm = true; rowUser.push(ywN ? (noUser(x.user) ? '' : (x.user || '')) : adm ? '관리자' : noUser(x.user) ? '' : (x.user || ''));   // 00·03·06시 양원LH = 고정(시트 담당자 그대로)
            }
          });
          if (!Object.keys(main).length) warn.push('다중 모니터링 항목이 없음');
          if (!TL.length) warn.push('업무 항목이 없음');
          if (wd) TL.forEach((t, i) => { if (!t.fixed && dayOffText(t.t, wd)) { t.fixed = '휴무'; t.off = true; rowUser[i] = '🛌휴무'; } });   // 오늘 요일에 안 하는 업무는 시트·JSON 에 이름이 있어도 🛌휴무 로 고정(배정 대상 아님)
          return { main, sub, TL, rowUser, warn };
        }

        const SCI_PRIO_W = 30;   // 다중 없는 사람에게 과학관 우선배정 — 어기면 칸당 30점: 균형 항목(수~수십)보다 크고, 가중치 2.0 초과(100)·다중 포함 4건 이상(40)·규칙 위반(1000)보다는 작음 = 상한을 지키는 범위 안에서 최대한 우선
        /* 다중 없는 사람이 맡을 수 있는 과학관 칸의 최대 개수(근무시간·휴게시간 안, 한 사람 하루 1칸) = 이분 매칭 → 나머지 칸은 다중 보유자가 받을 수밖에 없는 하한 */
        function sciFloor(ctx, d) {
          if (ctx._sciFloor !== undefined) return ctx._sciFloor;
          const monSet = new Set(Object.values(ctx.main)), U = buildUnits(d, true, false, ctx.tasks).filter(u => u.sci && !ctx.tasks[u.rows[0]].fixed), P = ctx.people.filter(p => !monSet.has(p.name));
          const can = (p, u) => p.start <= u.s && p.end >= u.e && !(p.brk && ov(u.s, u.e, p.brk[0], p.brk[1])), owner = {};
          const aug = (ui, seen) => { for (let pi = 0; pi < P.length; pi++) { if (seen[pi] || !can(P[pi], U[ui])) continue; seen[pi] = true; if (owner[pi] === undefined || aug(owner[pi], seen)) { owner[pi] = ui; return true; } } return false; };
          let match = 0; for (let ui = 0; ui < U.length; ui++) if (aug(ui, {})) match++;
          return (ctx._sciFloor = U.length - match);
        }
        const ADJ_W = 8;   // 한 사람의 업무 두 개가 10분 안에 붙어 있으면 쌍당 8점 (가벼운 선호 — 균형 항목과 비슷한 크기, 규칙 위반·상한(40·100·1000)보다는 훨씬 작음)
        const PM_RAMP_A = 0.5, PM_RAMP_W = 2, EVE_PM_W = 20;   // 오후조 시간 경사(배정 시 W 단위 0.5 · 점수 2점) / 20:30 이후 업무를 야간조가 맡으면 건당 20점 (균형 항목보다 크고 상한 위반 40·100·1000 보다는 작음)
        const EARLY_SCI09_BONUS = 6;   // 09:00 과학관을 07·08시 출근자가 맡으면 점수에서 이만큼 뺌(작은 선호) — 위반(1000)·균형(수~수십)보다 훨씬 작아 강제력은 없음
        const LIVE_LOCK_BEFORE = 9 * 60 + 1;   // 이 시각(분) 전에 시작하는 업무는 live 재배정에서 고정 — 09:00 정각에 시작하는 업무(과학관 09~10 · 양원LH 09시 · 강남구 09~10)까지 07시 시트 값 그대로 (08:00 강남 · 08:30 파주 · 08:50 수원 포함 6칸). 09:30 업무부터 수식이 배정
        function dropExtra() { Object.keys(BYNAME).forEach(k => { if (BYNAME[k] && BYNAME[k].extra) delete BYNAME[k]; }); }   // 근무표에 없는 이름용 임시 근무자 정리
        function liveCtx(P, d, excl) {
          dropExtra();
          const names = new Set();   // 후보 = 07시 JSON(다중 · 서브 · 일일 업무 행)에 이름이 있는 사람 — 07시 배정이 출근자를 제대로 반영한다고 신뢰(긴급 변경 대비). 근무표 파일은 근무시간·휴게시간을 알려주는 용도
          const hardNames = [...Object.values(P.main), ...P.rowUser.filter((n, i) => !P.TL[i].fixed || P.TL[i].yw)].filter(n => !isFixedName(n));   // 다중 · 07시 기본 배정 일일 업무
          const all = [...hardNames, ...Object.values(P.sub).filter(n => !isFixedName(n))];   // + 서브 모니터링
          all.forEach(n => { if (BYNAME[n]) names.add(n); });
          // 서브 칸에만 이름이 있는 사람이 근무표(월별 파일을 받은 경우만)상 그날 휴무·연차면 후보에서 뺀다 — 서브 칸은 출근을 보증하지 않음. 다중·업무를 직접 맡은 사람은 근무표가 늦게 갱신됐을 수 있으므로 그대로 믿는다
          const offSub = [];
          if (RSRC === 'file' && MONTH_OK) {
            const hard = new Set(hardNames);
            [...names].forEach(n => { const q = BYNAME[n], c = q && q.sc ? q.sc[d - 1] : ''; if (q && !hard.has(n) && (c === 'O' || c === 'A')) { names.delete(n); offSub.push(n); } });
          }
          /* 다중·07시 기본 배정 업무에 이름이 있는데 근무표(월별 파일을 받은 경우만)상 그날 휴무·연차인 사람 — 07시 시트가 휴무를 놓친 경우. 후보에서 빼고 그 사람의 업무 칸은 재배정 대상으로 만든다(09:01 전 잠금 칸은 그대로 두고 위반으로만 표시).
             다중(교대 시간)을 맡은 휴무자는 다중표를 엔진이 바꿀 수 없으니 후보에서 빼지 않고 브리핑에서 알리기만 한다 */
          const offTask = [], offMain = [];
          if (RSRC === 'file' && MONTH_OK) {
            const monS = new Set(Object.values(P.main));
            [...names].forEach(n => { const q = BYNAME[n], c = q && q.sc ? q.sc[d - 1] : ''; if (q && (c === 'O' || c === 'A')) { if (monS.has(n)) offMain.push(n); else { names.delete(n); offTask.push(n); } } });
          }
          const NOT_NAME = /없음|미정|미배정|공석|확인\s*필요/;   // 시트가 빈 칸에 적는 '없음' 같은 표시는 사람 이름이 아님 — 긴급 투입 인원으로 오인해 하루 종일 근무자로 만들면 그 칸들을 가짜 근무자가 가져가 '없음' 으로 배정됨
          const unknown = [...new Set(all.filter(n => !BYNAME[n] && !ADMINS.includes(n) && !/^재배정 필요/.test(String(n)) && !NOT_NAME.test(String(n))))];   // 관리자 이름 · 시트가 서브 칸에 적는 '재배정 필요: 이름' 표시는 '근무표에 없는 이름'으로 경고하지 않음
          /* 근무표에 이름이 없는데 07시 JSON 에는 배정된 사람(긴급 투입 등) — 그래도 재배정 후보에 넣는다. 근무시간·휴게시간을 알 수 없으니 하루 종일 근무·휴게 없음으로 보고, 브리핑에서 누구인지 알린다 (이름 모양이 아닌 값은 제외) */
          const extra = unknown.filter(n => /^[가-힣]{2,4}$/.test(n)).map(n => { const p = { name: n, time: '', start: 0, end: 2880, brk: null, g: 1, sc: '', extra: true }; BYNAME[n] = p; return p; });
          const subNeed = Object.keys(P.sub).filter(k => /^재배정 필요/.test(String(P.sub[k]))).map(k => +k).sort((a, b) => a - b).map(k => fmt(k % 1440));   // 시트가 서브를 못 정해 둔 시각(서브 = 다중과 같은 사람 등) — 업무 후보와는 무관
          /* 근무표(월별 파일을 받은 경우만)에 그날 근무(반차 포함)로 되어 있는데 다중 · 서브 · 07시 기본 배정 일일 업무 어디에도 이름이 없는 사람 — 재배정 후보가 아니므로 브리핑에서 '확인이 필요한 인원'으로 알린다. 관리자는 제외 */
          const unlisted = [];
          /* 야간 출근자(g 3 = 18시 이후 출근)는 07시 낮 업무 행에 이름이 없는 게 정상이라 '확인 필요' 안내에서 뺀다 */ if (RSRC === 'file' && MONTH_OK) STAFF.forEach(p => { const c = p.sc ? p.sc[d - 1] : ''; if ((c === 'W' || c === 'H') && p.g !== 3 && !names.has(p.name) && !offSub.includes(p.name) && !ADMINS.includes(p.name) && !isFixedName(p.name)) unlisted.push(p.name); });
          const lock = new Set();   // 09:00 정각까지 시작하는 업무(출근 처리 · 09시 과학관/양원LH/강남구 포함)는 07시 배정 그대로 고정 — 09:00 이후(09:30~) 업무만 수식으로 다시 배분
          P.TL.forEach((t, i) => { if (!t.fixed && t.s < LIVE_LOCK_BEFORE && P.rowUser[i]) lock.add(i); });   // 관리자가 이 구간(09:00 정각까지)을 직접 써 두므로 근무시간 밖 배정이 있어도 그대로 둔다(규칙 위반으로만 표시) — 배정자 복사에도 이 구간은 들어가지 않음
          const ywHeld = {};   // 자정 이후(고정) 양원LH 를 이미 맡은 사람 — 하루 1회 규칙에 포함
          P.TL.forEach((t, i) => { if (t.yw && t.fixed && P.rowUser[i] && !isFixedName(P.rowUser[i])) ywHeld[P.rowUser[i]] = 1; });
          const offRows = [];   // 휴무·연차인 사람이 맡고 있는 업무 칸(고정 행 제외) — 브리핑 안내용
          P.TL.forEach((t, i) => { const n = P.rowUser[i]; if (!t.fixed && n && (offTask.includes(n) || offMain.includes(n))) offRows.push({ i, n, s: t.s, txt: String(t.t || '').replace(/\s+/g, ' ').slice(0, 40), locked: lock.has(i), main: offMain.includes(n) }); });
          return { people: STAFF.filter(p => names.has(p.name)).concat(extra), main: P.main, sub: P.sub, tasks: P.TL, exclude: excl || [], unknown, extra: extra.map(p => p.name), offSub, offTask, offMain, offRows, unlisted, subNeed, lock, ywHeld };
        }

        /* [시트 에러용] 07시 시트 갱신이 안 돼 JSON 의 담당자가 어제 값일 때: JSON 의 배정자를 믿지 않고 근무표(월별 파일)의 그날 출근자(W)를 후보로 삼는다 — 다중이 없는 출근자도 후보.
           다중 = JSON 끝의 명일 다중표(= 오늘 다중), 서브 = 없음(무시), 07시 고정(lock) = 없음 */
        function liveCtxErr(P, d) {
          dropExtra();
          const names = new Set(present(d).map(p => p.name));
          const mons = Object.values(P.main).filter(n => !isFixedName(n));
          mons.forEach(n => { if (BYNAME[n]) names.add(n); });
          const unknown = [...new Set(mons.filter(n => !BYNAME[n]))];
          const ywHeld = {}; P.TL.forEach((t, i) => { if (t.yw && t.fixed && P.rowUser[i] && !isFixedName(P.rowUser[i])) ywHeld[P.rowUser[i]] = 1; });
          return { people: STAFF.filter(p => names.has(p.name)), main: P.main, sub: {}, tasks: P.TL, exclude: [], unknown, lock: new Set(), ywHeld, err: true };
        }

        /* 행별 이름(배열) → 평가. 묶음 업무는 첫 줄 담당자 기준으로 채점하고, 둘째 줄이 다르면 '불일치'로 표시 */
        function liveEval(ctx, d, rowNames) {
          const U = buildUnits(d, true, false, ctx.tasks);
          const R = assign('new', d, null, mulberry(1), { live: ctx, names: rowNames, evalOnly: true });
          const ev = evaluate(R.S, R.out, rowNames);
          const bad = new Set(), why = {};
          R.out.forEach((o, i) => {
            const f = ev.flags[i]; if (!f) return;
            bad.add(o.u.rows[0]); why[o.u.rows[0]] = f;   // 가중치가 0인 업무라도, 이미 2.0(다중+과학관 등)인 사람에게 더 얹으면 위반
          });
          U.forEach(u => { if (u.rows.length > 1) { const lead = rowNames[u.rows[0]]; u.rows.slice(1).forEach(r => { if (rowNames[r] !== lead) { bad.add(r); why[r] = ['묶음 업무인데 첫 줄(' + (lead || '없음') + ')과 담당자가 다름']; } }); } });
          return { R, ev, bad, why, U };
        }

        function liveMetrics(ctx, d, rowNames) {
          const e = liveEval(ctx, d, rowNames);
          return { prob: e.bad.size, rule: e.ev.m.rule || 0, ovl: e.ev.m.ovl || 0, none: e.ev.m.none || 0, brk: e.ev.m.brk || 0, work: [...e.bad].filter(i => (e.why[i] || []).some(w => /^근무시간 밖|근무표에 없는/.test(w))).length, n4: e.ev.m.n4, n5: e.ev.m.n5, overW: e.ev.m.overW, std: e.ev.m.std, bad: e.bad, why: e.why };
        }

        /* 묶음의 둘째 줄까지 첫 줄 담당자로 맞춘 행별 이름 만들기 */
        function namesFromOut(ctx, d, out, base) {
          const names = base.slice();
          out.forEach(o => { o.u.rows.forEach(r => { names[r] = o.name || null; }); });
          return names;
        }

        function liveRepair(ctx, d, A, seed) {
          const e = liveEval(ctx, d, A);
          const keep = new Set(e.U.filter(u => (!e.bad.has(u.rows[0]) || (ctx.lock && ctx.lock.has(u.rows[0]))) && A[u.rows[0]]).map(u => u.rows[0]));
          const R = assign('new', d, null, mulberry(seed | 0), { live: ctx, names: A, keep });
          return namesFromOut(ctx, d, R.out, A);
        }
        function liveFull(ctx, d, A, seed) {
          const lk = ctx.lock && ctx.lock.size ? ctx.lock : null;
          const R = lk ? assign('new', d, null, mulberry(seed | 0), { live: ctx, names: A, keep: lk }) : assign('new', d, null, mulberry(seed | 0), { live: ctx });
          return namesFromOut(ctx, d, R.out, A);
        }
        /* 사람별 업무 현황: 업무 건수(t) · 업무 가중치(own) · 다중 횟수(m) · 가중치 합(w, 다중 포함) · 가장 긴 연속(앞 업무 끝~다음 시작 30분 이내) */
        function liveStats(ctx, d, X) {
          const U = buildUnits(d, true, false, ctx.tasks), by = {}, mons = {};
          Object.values(ctx.main).forEach(n => { mons[n] = (mons[n] || 0) + 1; });
          const subN = {}; Object.entries(ctx.sub || {}).forEach(([H, n]) => { if (SUB_H.includes(+H)) subN[n] = (subN[n] || 0) + 1; });
          U.forEach(u => { const n = X[u.rows[0]]; if (!n) return; const l = ctx.tasks[u.rows[u.rows.length - 1]]; const ec = u.rows.length > 1 ? Math.min(u.cnt, u.rows.filter(rr => X[rr] === n).length) : u.cnt; (by[n] = by[n] || []).push({ s: ctx.tasks[u.rows[0]].s, e: Math.max(l.e, l.s + 10), w: u.w, c: ec, y: u.yw ? ec : 0 });
            u.rows.slice(1).forEach(rr => { const n2 = X[rr]; if (n2 && n2 !== n) { const t2 = ctx.tasks[rr]; (by[n2] = by[n2] || []).push({ s: t2.s, e: Math.max(t2.e, t2.s + 10), w: 0, c: 1 }); } }); });
          return ctx.people.map(p => {
            const l = (by[p.name] || []).sort((a, b) => a.s - b.s); let run = l.length ? 1 : 0, best = run, adj = 0;
            for (let i = 1; i < l.length; i++) { if (l[i].s - l[i - 1].e <= 30) { run++; best = Math.max(best, run); } else run = 1; if (l[i].s - l[i - 1].e <= 10) adj++; }   // adj: 앞 업무가 끝난 지 10분도 안 돼 바로 이어지는 업무 쌍 (붙어 있는 업무)
            const own = l.reduce((a, b) => a + b.w, 0), t = l.reduce((a, b) => a + b.c, 0), m = mons[p.name] || 0, sw = (subN[p.name] || 0) * SUBRULE.w;
            return { n: p.name, g: p.g, m, sn: SUBRULE.cnt ? (subN[p.name] || 0) : 0, t, y: l.reduce((a, b) => a + (b.y || 0), 0), own, w: own + m + sw, chain: best, adj };
          });
        }
        /* 배정안 점수(작을수록 좋음): ① 규칙 위반·2.0 초과·다중 포함 4개 이상(가장 크게) ② 낮·저녁조 건수 편차 · 1건 이하 · 3건 이상 · 3건 연속 · 가중치 편차 · 야간조 업무 ③ 바뀐 칸 수(아주 약하게) */
        /* '후보 없음'(칸이 빈 채로 남음)은 규칙 위반 1건과 같은 1000점이라, 모든 후보가 다른 칸에 위반을 만들 때(= 어느 쪽이든 위반 1건) 빈 칸이 그대로 선택되곤 했다.
           빈 칸에 추가 감점(NONE_W)을 줘서, 어쩔 수 없을 땐 위반이 가장 적은 사람을 넣고 사유(가중치 2.0 초과 등)를 표시하도록 한다 — 칸을 비워 두는 건 정말 아무도 못 맡을 때만 */
        const NONE_W = 800;
        const OVX_W = 150, OVQ_W = 250, WSD_W = 30;   // 가중치 2.0 초과분(초과량 × 150) + 초과량² × 250 + 그날 근무자 가중치 표준편차 × 30 — 2.0 초과 '인원 수'만 세면 한 사람에게 3.5처럼 몰아도 같은 점수라, 초과해야 한다면 여럿이 조금씩(2.5) 나눠 갖도록 한다
        const SUB4_W = 60;   // 10·15·16시 서브를 맡은 사람이 다중 포함 4건 이상이 되면 추가 60점 — 4건이 불가피할 때(그날 업무가 몰릴 때) 서브 보유자 말고 다른 사람이 맡도록
        /* 위반에도 급이 있다: 과학관·양원 '하루 1회'/제외 규칙을 깨거나 다중·서브·본인 업무와 시간이 겹치는 배정은, 가중치 2.0·다중 포함 3건 초과를 풀어 주는 것보다 훨씬 나쁘다.
           예전에는 위반 칸 1개 = 1000점으로 같아서, 한 칸씩 바꿔 보는 단계가 '가중치 초과 2칸'을 없애려고 '과학관 2회 1칸'을 만들곤 했다 (같은 사람이 12시·14시 과학관, 다중과 동시에 과학관 등).
           RULE_W/OVL_W 를 가중치·건수 초과(100·40 + 칸당 1000)와 '후보 없음'(1000+NONE_W)보다 크게 둬서, 어쩔 수 없으면 차라리 후보 없음으로 남긴다 (실제로는 앞 단계에서 위반 없이 채울 수 있어 거의 안 쓰임) */
        const RULE_W = 4000, OVL_W = 4000;
        function liveScore(ctx, d, X, A) {
          const m = liveMetrics(ctx, d, X), per = liveStats(ctx, d, X), day = per.filter(p => p.g <= 2), cs = day.map(p => p.t + p.m + (p.sn || 0));
          const mean = cs.reduce((a, b) => a + b, 0) / (cs.length || 1), sd = Math.sqrt(cs.reduce((a, b) => a + (b - mean) * (b - mean), 0) / (cs.length || 1));
          const sub4 = per.filter(p => p.sn && p.t + p.m + p.sn > 3).length, low = cs.filter(c => c <= 1).length, high = cs.filter(c => c >= 3).length, chains = per.filter(p => p.chain >= 3).length, night = per.filter(p => p.g === 3).reduce((a, p) => a + p.t - (p.y || 0), 0), adjN = per.reduce((a, p) => a + (p.adj || 0), 0);
          const changes = X.filter((n, i) => (n || null) !== (A[i] || null)).length;
          const UU = buildUnits(d, true, false, ctx.tasks), monSet = new Set(Object.values(ctx.main)), lastHr = UU.filter(u => u.sci && lastHrSci(BYNAME[X[u.rows[0]]], u)).length, sciMon = UU.filter(u => u.sci && X[u.rows[0]] && monSet.has(X[u.rows[0]])).length;   // sciMon: 다중이 있는 사람이 받은 과학관 칸 수   // 퇴근 1시간 전 과학관(07~16·08~17시 근무자) 건수
          const sciMin = sciFloor(ctx, d), sciEx = Math.max(0, sciMon - sciMin);   // sciMin: 다중 없는 사람이 맡을 수 있는 만큼 다 맡았을 때 다중 보유자가 어쩔 수 없이 받아야 하는 과학관 칸 수 / sciEx: 그보다 더 받은 칸(= 우선배정을 어긴 칸)
          const early09 = UU.filter(u => u.sci && u.slot === 540 && X[u.rows[0]] && ((q) => !!q && (q.start === 420 || q.start === 480))(BYNAME[X[u.rows[0]]])).length;   // 09:00 과학관을 07·08시 출근자가 받은 칸 수 — 09시 출근자가 오기 전에 이미 준비되는 업무라 '가능하면' 먼저 출근한 사람이 맡도록 (강제 아님, 보너스 EARLY_SCI09_BONUS 점)
          const ef = eveFromOf(UU, u => !!ctx.tasks[u.rows[0]].fixed || !!u.yw), eveU = UU.filter(u => u.s >= ef && u.s < 1440 && !ctx.tasks[u.rows[0]].fixed && !u.yw), asg = u => BYNAME[X[u.rows[0]]];
          const eveFeas = eveU.filter(u => ctx.people.some(q => canPm(q, u))), eveNon = eveFeas.filter(u => asg(u) && !isPm(asg(u))).length, pmN = eveU.filter(u => isPm(asg(u))).length;   // 오후조가 맡을 수 있는데 야간조가 맡은 20:30 이후 업무 수
          const pmRampSum = UU.filter(u => u.s > 900 && u.s < ef && !ctx.tasks[u.rows[0]].fixed && !u.yw && isPm(asg(u))).reduce((a, u) => a + pmRamp(u.s, ef), 0), firstHr = UU.filter(u => firstHrSci(asg(u), u)).length, first10 = UU.filter(u => firstTask10(asg(u), u)).length;
          const ywPL = UU.filter(u => u.yw && !ctx.tasks[u.rows[0]].fixed && X[u.rows[0]] && YWPEN[X[u.rows[0]]]).map(u => ({ n: X[u.rows[0]], pen: YWPEN[X[u.rows[0]]], s: u.s })), ywPenN = ywPL.reduce((a, o) => a + o.pen, 0); const ywCN = UU.filter(u => u.yw && !ctx.tasks[u.rows[0]].fixed && X[u.rows[0]]).reduce((q, u) => q + (YWCNT[X[u.rows[0]]] || 0), 0);   // 양원LH 를 받은 사람들의 최근 배정 횟수 합 — 적게 맡은 사람에게 가야 점수가 좋아짐   // 어제도 양원LH 를 맡은 사람이 또 받은 칸 (감점 대상)
          const dawn20 = UU.filter(u => u.s >= 1440 && !u.yw && !ctx.tasks[u.rows[0]].fixed && is2005(asg(u))).length;   // 새벽 업무를 20-05 근무자가 맡은 칸 수
          const wEx = per.reduce((q, p) => q + Math.max(0, p.w - 2 - 1e-9), 0), wQ = per.reduce((q, p) => q + Math.max(0, p.w - 2 - 1e-9) ** 2, 0), dwv = day.map(p => p.w), dwm = dwv.reduce((q, v) => q + v, 0) / (dwv.length || 1), wsd = Math.sqrt(dwv.reduce((q, v) => q + (v - dwm) ** 2, 0) / (dwv.length || 1));
          const score = wEx * OVX_W + wQ * OVQ_W + wsd * WSD_W + m.prob * 1000 + m.none * NONE_W + m.rule * RULE_W + m.ovl * OVL_W + m.brk * RULE_W + m.work * 5000 + dawn20 * DAWN_W + m.overW * 100 + m.n4 * 40 + sub4 * SUB4_W + per.filter(p => p.t + p.m + (p.sn || 0) > 3).reduce((a, p) => a + N4W_W * Math.max(0, p.w - 1), 0) + UU.filter(u => early11(asg(u), u)).length * EARLY11_W + sd * 10 + low * 4 + high * 1.2 + chains * 3 + m.std * 5 + night * 2 + changes * 1 + lastHr * 5 + sciMon * 5 + sciEx * SCI_PRIO_W - early09 * EARLY_SCI09_BONUS + firstHr * 5 + first10 * 5 + adjN * ADJ_W + eveNon * EVE_PM_W - pmRampSum * PM_RAMP_W + ywPenN * YWP_SC + ywCN * YWC_SC;
          return { score, ywPenN, ywPL, adjN, lastHr, firstHr, first10, eveNon, eveN: eveU.length, pmN, pmRampSum, sciMon, sciMin, sciEx, early09, m, per, sd, mn: cs.length ? Math.min(...cs) : 0, mx: cs.length ? Math.max(...cs) : 0, nDay: cs.length, low, high, chains, night, maxW: Math.max(0, ...per.map(p => p.w)), changes };
        }
        /* 한 칸씩 담당자를 바꿔 보며 점수가 좋아지면 채택(언덕 오르기) — 바뀐 칸 수에도 점수를 매기므로 '꼭 필요한 수정'만 남는다 */
        function liveClimber(ctx, d, X0, A) {
          const U = buildUnits(d, true, false, ctx.tasks).filter(u => !ctx.tasks[u.rows[0]].fixed && !(ctx.lock && ctx.lock.has(u.rows[0])));
          let X = X0.slice(), cur = liveScore(ctx, d, X, A).score, ui = 0, idle = 0, evals = 0, done = !U.length, swap = false, si = 0, sj = 1;
          const ef = eveFromOf(buildUnits(d, true, false, ctx.tasks), u => !!ctx.tasks[u.rows[0]].fixed || !!u.yw), EV = U.filter(u => u.s >= ef && u.s < 1440 && !u.yw);
          /* 3) 연쇄 이동: 마지막 4건 중 야간조가 맡은 업무를 오후조에게 주고, 그 오후조가 이미 맡은 다른 업무 하나를 제3자에게 넘김
                (오후조는 이미 3건이라 한 칸만 바꾸면 '다중 포함 4건' 에 걸려서 한 칸씩 바꾸는 탐색으로는 못 찾음) */
          const chain = () => {
            let bestZ = null, bs = cur - 1e-9;
            for (const u of EV) {
              if (isPm(BYNAME[X[u.rows[0]]])) continue;
              for (const p of ctx.people) {
                if (!isPm(p)) continue;
                const Y = X.slice(); u.rows.forEach(r => { Y[r] = p.name; });
                for (const v of U) {
                  if (v === u || X[v.rows[0]] !== p.name) continue;
                  for (const q of ctx.people) { if (q.name === p.name) continue; const Z = Y.slice(); v.rows.forEach(r => { Z[r] = q.name; }); const sc = liveScore(ctx, d, Z, A).score; evals++; if (sc < bs) { bs = sc; bestZ = Z; } }
                }
              }
            }
            if (bestZ) { X = bestZ; cur = bs; return true; }
            return false;
          };
          return {
            get X() { return X; }, get cur() { return cur; }, get done() { return done; }, get evals() { return evals; },
            step() {
              if (done) return;
              if (!swap) {   // 1) 한 칸의 담당자를 다른 사람으로
                const u = U[ui], old = X[u.rows[0]]; let bestY = null, bs = cur - 1e-9;
                for (const p of ctx.people) { if (p.name === old) continue; const Y = X.slice(); u.rows.forEach(r => { Y[r] = p.name; }); const s = liveScore(ctx, d, Y, A).score; evals++; if (s < bs) { bs = s; bestY = Y; } }
                if (bestY) { X = bestY; cur = bs; idle = 0; } else idle++;
                ui = (ui + 1) % U.length; if (idle >= U.length) { if (chain()) { idle = 0; ui = 0; } else { swap = true; si = 0; sj = 1; } }
              } else {       // 2) 더 안 풀리면 두 칸의 담당자를 서로 맞바꿈 — 개선되면 다시 1)로
                if (sj >= U.length) { si++; sj = si + 1; } if (si >= U.length - 1) { if (chain()) { swap = false; idle = 0; ui = 0; } else done = true; return; }
                const a = U[si], b = U[sj++], na = X[a.rows[0]], nb = X[b.rows[0]]; if (na === nb) return;
                const Y = X.slice(); a.rows.forEach(r => { Y[r] = nb; }); b.rows.forEach(r => { Y[r] = na; }); const s = liveScore(ctx, d, Y, A).score; evals++;
                if (s < cur - 1e-9) { X = Y; cur = s; swap = false; idle = 0; ui = 0; }
              }
            }
          };
        }
            /* ───────── 양원LH 연속 배정 감점 ─────────
               기록 파일(yangwon_distribution.json)의 days = { 'YYYY-MM-DD'(근무일 07시~다음날 07시): [그날 양원LH 를 맡은 사람(시각 무관 · 00·03·06시 고정 칸 포함)] }.
               감점 단계 = 배정하는 날 바로 전날부터 거꾸로 '연속으로 맡은 날 수'(최대 3). 근무였는데 안 맡은 날이 있으면 연속이 끊겨 사라지고(근무가 아니라 못 맡은 날은 건너뛰어 감점 유지),
               후보가 없어 또 맡게 되면 연속 일수가 늘어 감점이 유지(단계 상승)된다. 관리자·신입 제외 인원은 집계하지 않는다. */
            const ywAddDays = (k, n) => { const q = String(k).split('-').map(Number), t = new Date(q[0], q[1] - 1, q[2] + n); return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0'); };
            const ywOk = n => !!n && !isFixedName(n) && !YW_EXCLUDE.includes(n) && !YW_MGRS.includes(n) && !ywNight(n);
            function ywNames(rows) {   // daily_tasks.json 행 → 그날 양원LH 담당자 이름(중복 제거 · 집계 대상만)
                const s = new Set(); (Array.isArray(rows) ? rows : []).forEach(r => { if (r && r.type === 'task' && YW_RE.test(String(r.content || ''))) { const n = String(r.user == null ? '' : r.user).trim(); if (ywOk(n)) s.add(n); } });
                return [...s];
            }
            const ywNight = n => { const p = BYNAME[n]; return !!p && p.start >= 1320; };   // 22시 이후 출근(22-07 · 23:30-08:30) — 심야 칸만 맡는 근무자라 수식 범위 밖: 감점·기록에서 제외
            function ywWork(n, k) {   // 그날(근무일 k) 그 사람이 근무였는지: true 근무/반차 · false 휴무/연차 · null 알 수 없음(근무표에 없거나 다른 달)
                const p = BYNAME[n]; if (!p || !p.sc || String(k).slice(0, 7) !== RMON) return null;
                const c = p.sc[+String(k).slice(8, 10) - 1]; return c ? (c === 'W' || c === 'H') : null;
            }
            function ywLevel(days, n, T) {   // 근무일 T 의 감점 단계: 전날부터 거꾸로 '연속으로 맡은 날 수'. 근무였는데 안 맡은 날을 만나면 끊김 · 근무가 아니라 못 맡은 날(휴무·연차)은 건너뛰어 감점 유지 · 기록 없는 날도 건너뜀
                let c = 0, k = ywAddDays(T, -1);
                for (let i = 0; i < 40; i++, k = ywAddDays(k, -1)) {
                    const rec = days[k]; if (!rec) continue;
                    if (rec.includes(n)) { c++; continue; }
                    if (ywWork(n, k) === false) continue;
                    break;
                }
                return Math.min(YWP_MAX, c);
            }
            function ywClean(days) { const o = {}; Object.keys(days).sort().forEach(k => { o[k] = [...new Set((days[k] || []).filter(ywOk))].sort((a, b) => a.localeCompare(b, 'ko')); }); return o; }
            function ywBuild(dist, T, slot, stamp) {   // 기록(days) → 저장용 객체: 인원별 누적 횟수 · 감점 단계 재계산 (시작값 YW_SEED 가 밑에 깔림)
                const sorted = ywClean(Object.assign({}, YW_SEED, dist && dist.days || {})), keys = Object.keys(sorted);
                const last = keys[keys.length - 1] || '', next = last ? ywAddDays(last, 1) : '', people = {};
                RMON = (T || next).slice(0, 7);
                keys.forEach(k => sorted[k].forEach(n => { const p = people[n] || (people[n] = { count: 0, pen: 0, last: '' }); p.count++; p.last = k; }));
                Object.keys(people).forEach(n => { people[n].pen = next ? ywLevel(sorted, n, next) : 0; people[n].count30 = next ? keys.filter(k => k >= ywAddDays(next, -YWC_DAYS) && k < next && sorted[k].includes(n)).length : 0; });
                const saved = Object.assign({}, dist && dist.saved || {}); if (T && slot) { saved[T] = [...new Set([...(saved[T] || []), slot])]; }
                return { version: 2, note: '양원LH 관제 주행 배정 기록 — days: 근무일(07시~다음날 07시)별 담당자(22시 이후 출근자 제외) / people.count: 누적 배정 횟수 · pen: 다음 배정일에 적용되는 감점 단계(연속 배정 일수, 최대 ' + YWP_MAX + ' · 근무가 아니라 못 맡은 날은 끊지 않음) · count30: 최근 30일 배정 횟수(많을수록 양원 후순위) / saved: 저장 시각(09:30 · 22:00)', updated: stamp || (dist && dist.updated) || '', last, days: sorted, people, saved };
            }
            function ywPenFrom(dist, T) {   // 근무일 T 에 배정할 때 적용할 감점 { 이름: 단계 } — T 이전 기록만 쓴다 (오늘 기록은 무시) · 전날 기록이 없으면 감점 없음
                RMON = String(T).slice(0, 7);
                const days = ywClean(Object.assign({}, YW_SEED, dist && dist.days || {})), prev = ywAddDays(T, -1), map = {}; let n = 0;
                const last = Object.keys(days).filter(k => k < T).sort().pop() || '';
                if (days[prev]) { const lo = ywAddDays(T, -14), names = new Set(); Object.keys(days).forEach(k => { if (k >= lo && k < T) days[k].forEach(x => names.add(x)); }); names.forEach(nm => { const l = ywLevel(days, nm, T); if (l > 0) { map[nm] = l; n++; } }); }
                return { map, n, last, prevOk: !!days[prev] };
            }
            function setYwDist(dist, T, src) { RMON = String(T).slice(0, 7); { const dd = ywClean(Object.assign({}, YW_SEED, dist && dist.days || {})), lo = ywAddDays(T, -YWC_DAYS); YWCNT = {}; Object.keys(dd).forEach(k => { if (k >= lo && k < T) dd[k].forEach(n => { YWCNT[n] = (YWCNT[n] || 0) + 1; }); }); } const r = ywPenFrom(dist, T); YWPEN = r.map; YWINFO = { T, last: r.last, n: r.n, src: src || '', prevOk: r.prevOk }; }
            return {
                liveParse, dayOffText, dayTags, tagOn, liveCtx, liveCtxErr, liveMetrics, liveRepair, liveFull, liveScore, liveClimber, buildUnits, fmt, LIVE_LOCK_BEFORE,
                setSubRule: o => { Object.assign(SUBRULE, o || {}); },
                ywExclude: () => YW_EXCLUDE.slice(), ywPeople: () => STAFF.filter(p => ywOk(p.name)).map(p => ({ n: p.name, time: p.time, g: p.g })), ywNames, ywBuild, ywPenFrom, setYwDist, ywInfo: () => Object.assign({}, YWINFO), ywPen: () => Object.assign({}, YWPEN), subRule: () => ({ H: SUB_H.slice(), gap: SUBRULE.gap, w: SUBRULE.w, cnt: SUBRULE.cnt }),
                setMonth: v => { MONTH_OK = !!v; if (!v) { RSRC = 'none'; } },
                setRoster: list => { mkStaff(list); MONTH_OK = true; RSRC = 'file'; },
                useEmbedded: () => { mkStaff(STAFF_DATA); MONTH_OK = true; RSRC = 'embedded'; },
                parseSchedule, rosterSrc: () => RSRC,
            };
        })();
        // 계산 결과는 '스냅샷'(계산에 쓴 JSON 원문 + 시드 + 방식 + 업무일)으로 저장해 두고 그대로 보여준다 → 이후 JSON 이 바뀌어도 배정표가 저절로 달라지지 않음
        const SIMCFG_KEY = 'bba_sim_snap';
        let simRes = null, simErr = '', simBusy = false;
        const simCfg = () => { try { return JSON.parse(lsGet(SIMCFG_KEY, 'null')) || null; } catch (e) { return null; } };
        const simSave = c => lsSet(SIMCFG_KEY, JSON.stringify(c));
        // ── 근무표(월별 JSON) ── 재배정하기를 누를 때 해당 월 파일을 받아 저장해 두고, 이후 계산은 저장본을 씀. 11월부터는 같은 위치에 schedule_for_mobile_2026-11.json 만 올리면 됨
        const SIM_SCH_BASE = 'https://raw.githubusercontent.com/ubase00070/monitoring_data_vault/main/monthly_schedule/schedule_for_mobile_', SIM_RK = 'bba_sim_roster_';
        const simRKey = wd => SIM_RK + wd.getFullYear() + '-' + String(wd.getMonth() + 1).padStart(2, '0');
        function simRoster(wd) {
          let list = null; try { list = JSON.parse(lsGet(simRKey(wd), 'null')); } catch (e) { list = null; }
          if (Array.isArray(list) && list.length >= 10) SIM.setRoster(list);
          else SIM.useEmbedded();   // 파일을 못 받았으면 내장 표(10월분)의 근무시간으로 — 근무표에 없는 사람은 배정 후보에서 빠지고 그 칸은 그대로 둠
        }
        function simYw(wd) { SIM.setYwDist(null, wdKey(wd), 'seed'); }   // 양원LH 배정 기록은 더 이상 읽지 않음 (양원 업무 종료) — 엔진 내장 시작값만
        async function simFetchRoster() {
          const wd = workDay(), y = wd.getFullYear(), m = wd.getMonth() + 1;
          try {
            const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 8000);
            const res = await fetch(SIM_SCH_BASE + y + '-' + String(m).padStart(2, '0') + '.json?t=' + Date.now(), { cache: 'no-store', signal: ac.signal }); clearTimeout(tm);
            if (!res.ok) throw new Error('HTTP ' + res.status);
            lsSet(simRKey(wd), JSON.stringify(SIM.parseSchedule(JSON.parse(await res.text()), y, m)));
          } catch (e) { console.warn('[BBA] 근무표 받기 실패 — 저장본/내장 표로 계산:', e && e.message); }
        }
        function simCompute(snap) {
            const wd = workDay(), arr = simInjectMixed(JSON.parse(snap.txt), wd);   // 시트가 휴무로 적은 '요일 섞인 업무'도 오늘 하는 업무면 끼워 넣어 배정
            simYw(wd); simRoster(wd);   // 근무표: 받아 둔 월별 파일 → 없으면 내장 10월 표 → 그것도 없으면 JSON 에 나온 이름으로 대체
            const d = wd.getDate(), P = SIM.liveParse(arr, wd), ctx = SIM.liveCtx(P, d, []), A = P.rowUser.map(n => n || null);   // 다중/서브는 07시에 이미 정해진 값 그대로(건드리지 않음), 일일 업무 칸만 다시 배정
            let B = Array.isArray(snap.X) && snap.X.length === A.length ? snap.X.slice() : SIM.liveFull(ctx, d, A, snap.seed);
            if (ctx.offTask && ctx.offTask.length && B.some(n => n && ctx.offTask.includes(n))) B = SIM.liveRepair(ctx, d, B, snap.seed || 1);   // 저장된 배정안이 휴무자 수정 전 엔진으로 만들어져 근무표상 휴무자가 들어 있으면, 그 칸만 다시 배정(나머지는 저장안 유지) — 재배정하기를 다시 누르지 않아도 반영   // 저장된 최적안(담당자 목록) 그대로 — 옛 저장본은 시드로 다시 만든다
            const follow = new Set(); SIM.buildUnits(d, true, false, ctx.tasks).forEach(u => { if (u.rows.length > 1) follow.add(u.rows[1]); });
            return { P, d, ctx, A, B, mA: SIM.liveMetrics(ctx, d, A), mB: SIM.liveMetrics(ctx, d, B), sA: SIM.liveScore(ctx, d, A, A), sB: SIM.liveScore(ctx, d, B, A), follow, cfg: snap, wd };
        }
        function simRun(snap) { try { simRes = simCompute(snap); simErr = ''; } catch (e) { simRes = null; simErr = (e && e.message) || String(e); console.warn('[BBA] 일일 업무 배정표 계산 실패:', simErr); } }

        // ───────── 🆘 시트 에러용 ─────────
        //  07시 시트 갱신이 안 돼 어제 정보가 그대로일 때 쓰는 비상 재배정. JSON 끝의 '명일 다중 모니터링표'(next_day_monitoring)가 오늘 다중이다.
        //  ① 다중 = 명일표의 main (서브는 알 수 없어 무시) ② 출근자 = 월별 근무표의 그날 출근자(다중 없는 출근자 포함) ③ 업무 행 = daily_tasks_full.json 의 행을 요일 태그([평일]·[주말]·[화,수,…])로 걸러 사용
        //  배정 규칙·점수는 '재배정하기' 와 똑같다 (같은 엔진). 서브가 없어 서브(01·02·03·10·15·16시) 0.5 (배정 엔진은 10·15·16시만 — 이 통계에서만 새벽 1~3시 추가) 가중치만 빠진다.
        const SIM_ERRCFG_KEY = 'bba_sim_err';
        let simErrRes = null, simErrErr = '', simView = 'normal';
        const simErrCfg = () => { try { return JSON.parse(lsGet(SIM_ERRCFG_KEY, 'null')) || null; } catch (e) { return null; } };
        const simErrSave = c => lsSet(SIM_ERRCFG_KEY, JSON.stringify(c));
        const SE_NEED_ROSTER = '월별 근무표 파일을 받지 못했습니다 — 출근자를 알 수 없어 시트 에러용 배정을 만들 수 없습니다 (인터넷 연결을 확인한 뒤 다시 누르세요)';
        function seDayOk(c, dow) {   // 업무 문구의 요일 태그 → 그날(dow: 0=일) 하는 업무인가. 공휴일은 알 수 없어 요일로만 판단
            const tg = SIM.dayTags(c); if (!tg.length) return true;
            const we = dow === 0 || dow === 6; return tg.some(g => SIM.tagOn(g, dow, we));
        }
        function seFullRows() { try { const f = JSON.parse(lsGet('bba_tasks_full', 'null')); return f && Array.isArray(f.rows) && f.rows.length ? f.rows.map(r => ({ content: String(r.content || ''), user: String(r.user == null ? '' : r.user), fixed: r.fixed === true })) : null; } catch (e) { return null; } }
        function simErrBuild(txt, rows, wkey) {   // JSON 원문 + 전체 행 → 엔진에 넣을 배열(오늘 다중 · 오늘 하는 업무 행, 담당자 비움) + 행별 상태
            let arrIn; try { arrIn = JSON.parse(txt); } catch (e) { throw new Error('daily_tasks.json 을 읽지 못했습니다'); }
            arrIn = Array.isArray(arrIn) ? arrIn : [];
            const nd = arrIn.find(x => x && x.type === 'next_day_monitoring');
            if (!nd || !Array.isArray(nd.schedule) || nd.schedule.length < 20) throw new Error('daily_tasks.json 끝에 명일 다중 모니터링표(next_day_monitoring)가 없습니다 — 시트 쪽에 명일표 기능이 반영됐는지 확인하세요');
            const fd = String(nd.forDate || '');
            if (fd !== wkey) throw new Error('JSON 의 명일 다중표는 ' + (fd || '날짜 없음') + ' 용이고 오늘 근무일은 ' + wkey + ' 입니다 — 시트가 정상적으로 갱신된 것 같아요 (그렇다면 시트 에러용은 필요 없습니다)');
            const dd = fd.split('-').map(Number), dow = new Date(dd[0], dd[1] - 1, dd[2]).getDay(), warns = [], mins = s => { const q = String(s).split(':'); return +q[0] * 60 + +q[1]; };
            const jsonUser = {}; arrIn.forEach(x => { if (x && x.type === 'task' && x.content && jsonUser[x.content] === undefined) jsonUser[x.content] = String(x.user == null ? '' : x.user); });
            let src = rows, usedFull = true;
            if (!src) { usedFull = false; src = arrIn.filter(x => x && x.type === 'task' && x.content).map(x => ({ content: String(x.content), user: String(x.user == null ? '' : x.user), fixed: false })); warns.push('daily_tasks_full.json 이 없어 JSON 의 업무 행만 사용 — 평일↔주말이 바뀐 날은 빠진 행이 있을 수 있어요'); }
            const arr = [], list = [], stale = {};
            nd.schedule.forEach(s => arr.push({ type: 'monitoring', user: String((s && s.main) || ''), rawTime: String((s && s.time) || ''), subUser: '' }));
            src.forEach(r => {
                const c = r.content, m = String(c).match(/^\s*\[(\d{1,2}:\d{2})/);
                if (!m) { list.push({ content: c, user: r.user, st: 'skip' }); return; }
                const hasTag = SIM.dayTags(c).length > 0, holi = /휴무/.test(r.user);
                let st;
                if (/\[송도\]\s*뉴비\s*대기장소\s*설정/.test(c)) st = 'admin';          // 관리자 전용 업무
                else if (r.fixed && !holi) st = 'admin';                                  // 이름이 비었거나 관리자로 고정된 행
                else if (!seDayOk(c, dow)) st = 'off';                                    // 오늘 요일에는 하지 않는 업무
                else if (r.fixed && holi && !hasTag) st = 'off';                          // 요일 태그 없는 휴무 행 = 다른 사유로 쉬는 칸
                else st = 'on';
                if (st !== 'on') { list.push({ content: c, user: r.user, st }); return; }
                const night = /양원\s*LH.*주행/.test(c) && mins(m[1]) < 420;      // 00·03·06시 양원LH: 시트가 정하는 고정 칸 — 값을 알 수 없어 어제 값이 남아 있다고 보고 그대로 둔다
                const tj = arr.filter(x => x.type === 'task').length;
                if (night && jsonUser[c]) stale[tj] = jsonUser[c];
                list.push({ content: c, user: r.user, st: 'on', tj });
                arr.push({ user: night ? '' : '후보 없음', type: 'task', content: c, rawTime: m[1] });
            });
            return { arr, list, fd, dow, warns, usedFull, fullUsed: usedFull ? src : null, stale };
        }
        function simErrCompute(snap) {
            const wd = workDay(), E = simErrBuild(snap.txt, snap.full || null, wdKey(wd));
            simYw(wd); simRoster(wd);
            if (SIM.rosterSrc() !== 'file') throw new Error(SE_NEED_ROSTER);
            const d = wd.getDate(), P = SIM.liveParse(E.arr, wd), ctx = SIM.liveCtxErr(P, d), A = P.rowUser.map(n => n || null);
            if (!ctx.people.length) throw new Error('근무표에서 오늘 출근자를 찾지 못했습니다');
            const B = Array.isArray(snap.X) && snap.X.length === A.length ? snap.X.slice() : SIM.liveFull(ctx, d, A, snap.seed || 1);
            const follow = new Set(); SIM.buildUnits(d, true, false, ctx.tasks).forEach(u => { if (u.rows.length > 1) follow.add(u.rows[1]); });
            return { P, d, ctx, A, B, mA: SIM.liveMetrics(ctx, d, A), mB: SIM.liveMetrics(ctx, d, B), sA: SIM.liveScore(ctx, d, A, A), sB: SIM.liveScore(ctx, d, B, A), follow, cfg: snap, wd, err: true, E };
        }
        function simErrRun(snap) { try { simErrRes = simErrCompute(snap); simErrErr = ''; } catch (e) { simErrRes = null; simErrErr = (e && e.message) || String(e); console.warn('[BBA] 시트 에러용 계산 실패:', simErrErr); } }
        const simFlash = m => { simMsg = m; clearTimeout(simMsgT); simMsgT = setTimeout(() => { simMsg = ''; simDraw(); }, 15000); };
        async function simErrDo(txt) {   // 시트 에러용 재배정 (최적안 찾기 후 확정)
            if (simSearching) return; simSearching = true; simBusy = true; simProg = '시트 에러용 — 근무표 받는 중…'; simDraw();
            try {
                await simFetchRoster();
                const wd = workDay(), E = simErrBuild(txt, seFullRows(), wdKey(wd));
                simRoster(wd); if (SIM.rosterSrc() !== 'file') throw new Error(SE_NEED_ROSTER);
                simProg = '시트 에러용 — 최적안 찾는 중 1/' + SIM_ROUNDS; simDraw();
                const r = await simSearch(txt, 'full', E);
                const snap = { txt, full: E.fullUsed, fd: E.fd, X: r.X, seed: 0, mode: 'err', at: Date.now(), day: curKey, tries: r.tries, score: r.score };
                simErrSave(snap); simErrErr = ''; simErrRun(snap);
                if (!simErrRes) throw new Error(simErrErr || '계산하지 못했습니다');
                simView = 'err'; simBriefTab = 'E'; simMsg = '';
            } catch (e) { const m = (e && e.message) || String(e); simErrErr = m; console.warn('[BBA] 시트 에러용 실패:', m); simFlash('<span class="warn">🆘 시트 에러용을 만들지 못했습니다: ' + esc(m) + '</span>'); }
            finally { simSearching = false; simBusy = false; simProg = ''; simDraw(); }
        }
        function simPick() {   // 지금 화면에 보여줄 결과: 일반 재배정 결과(RN) / 시트 에러용 결과(RE)
            const c = simCfg(), ce = simErrCfg();
            if (c && !simRes && c.day === curKey) simRun(c);
            if (ce && !simErrRes && !simErrErr && ce.day === curKey) simErrRun(ce);
            const RN = (c && c.day === curKey) ? simRes : null, RE = null, err = false;   // 시트 에러용 화면은 삭제됨 (일반 재배정 결과만 표시)
            return { cfg: err ? ce : c, cfgN: c, cfgE: ce, RN, RE, R: err ? RE : RN, err };
        }
        /* 시트 에러용 1열: 시트의 일일 업무 행 전체(daily_tasks_full.json 의 46행, 시트 순서) — 오늘 안 하는 행은 🛌휴무, 관리자 행·00·03·06시 양원LH 고정 칸은 시트에 남아 있는 값 그대로 */
        function simColumnErr(R) {
            const E = R.E; if (!E.usedFull) throw new Error('NOFULL');
            const cl = s => String(s == null ? '' : s).replace(/[\r\n\t]+/g, ' ').trim();
            const names = E.list.map(it => cl(it.st === 'on' ? (R.P.TL[it.tj].fixed ? (E.stale[it.tj] || '') : (R.B[it.tj] || '후보 없음')) : it.st === 'off' ? (/휴무/.test(it.user) ? it.user : '🛌휴무') : it.user));
            return { names, heads: E.list.map(it => simNorm(it.content)), text: names.join('\n') };
        }
        function simBriefHtml(RN, RE) {   // 브리핑 탭: 🖥 이 PC 시뮬 배정 · 📄 현재 JSON 반영값 · (시트 에러용으로 재배정한 경우) 🆘 시트 에러용
            const tab = RE && simBriefTab === 'E' ? 'E' : (simBriefTab === 'A' ? 'A' : 'B');
            const t = (v, label) => '<button data-a="brt" data-v="' + v + '" class="' + (tab === v ? 'on' : '') + '">' + label + '</button>';
            const seg = '<div class="seg2" style="margin-bottom:8px">' + t('B', '재배정안') + t('A', '현재 시트') + (RE ? t('E', '🆘 시트 에러용') : '') + '</div>';
            if (tab === 'E') return seg + simBriefBody(RE, 'E');
            if (!RN) return seg + '<div class="sm">재배정 결과가 아직 없습니다 — 재배정을 누르세요.</div>';
            return seg + simBriefBody(RN, tab);
        }
        /* 최적안 찾기: 1초씩 5번(총 5초) 동안 시드를 바꿔 가며 수천 가지 배정을 만들어 보고, 점수(규칙 위반 → 2.0 초과 → 고른 정도)가 가장 좋은 안을 확정 */
        let simSearching = false, simProg = '';
        const SIM_ROUNDS = 5, SIM_ROUND_MS = 1000;
        async function simSearch(txt, mode, E) {
            const wd = workDay(), arr = E ? E.arr : simInjectMixed(JSON.parse(txt), wd);
            simYw(wd); simRoster(wd);   // 근무표: 받아 둔 월별 파일 → 없으면 내장 10월 표 → 그것도 없으면 JSON 에 나온 이름으로 대체
            const d = wd.getDate(), P = SIM.liveParse(arr, wd), ctx = E ? SIM.liveCtxErr(P, d) : SIM.liveCtx(P, d, []), A = P.rowUser.map(n => n || null), t0 = performance.now(), total = SIM_ROUNDS * SIM_ROUND_MS;
            const pool = []; let tries = 0;
            const prog = () => { simProg = '최적안 찾는 중 ' + Math.min(SIM_ROUNDS, Math.floor((performance.now() - t0) / SIM_ROUND_MS) + 1) + '/' + SIM_ROUNDS + ' · ' + tries + '가지 확인'; simDraw(); };
            // 1단계(앞 40%): 규칙에 맞는 안을 무작위로 많이 만들어 점수 좋은 후보 몇 개를 추림 — 현재 배정을 최대한 살리는 '부분 수정' 안과 '전체 다시 배정' 안을 섞어서
            while (performance.now() - t0 < total * 0.4 || !pool.length) {
                const sl = performance.now(), slice = document.hidden ? 700 : 40;
                do {
                    const seed = 1 + Math.floor(Math.random() * 1e9), kind = E ? 1 : tries % 2, B = kind ? SIM.liveFull(ctx, d, A, seed) : SIM.liveRepair(ctx, d, A, seed), sc = SIM.liveScore(ctx, d, B, A).score, key = B.join('|');
                    tries++; if (!pool.some(x => x.key === key)) { pool.push({ B, key, kind, score: sc }); pool.sort((a, b) => a.score - b.score); [0, 1].forEach(k => { let n = 0; for (let i = 0; i < pool.length; i++) if (pool[i].kind === k && ++n > (k ? (E ? 3 : 1) : 2)) pool.splice(i--, 1); }); }   // 부분 수정 안 2개 + 전체 재배정 안 1개를 따로 보관 (점수만 보면 전체 재배정 안이 먼저 차지함)
                } while (performance.now() - sl < slice && performance.now() - t0 < total * 0.4);
                prog(); await new Promise(r => setTimeout(r, 0));
            }
            // 2단계: 후보마다 한 칸씩 바꿔 보며 더 좋아지면 채택 (남은 시간 동안)
            const cl = pool.map(x => SIM.liveClimber(ctx, d, x.B, A));
            while (performance.now() - t0 < total && cl.some(c => !c.done)) {
                const sl = performance.now(), slice = document.hidden ? 700 : 40;
                do { cl.forEach(c => { if (!c.done) { const e0 = c.evals; c.step(); tries += c.evals - e0; } }); } while (performance.now() - sl < slice && performance.now() - t0 < total && cl.some(c => !c.done));
                prog(); await new Promise(r => setTimeout(r, 0));
            }
            let best = { X: pool[0].B, score: pool[0].score };
            cl.forEach(c => { if (c.cur < best.score) best = { X: c.X, score: c.cur }; });
            {   // 마무리: 가장 좋은 안에서 끝까지 다듬기 — 시간이 모자라 끝내지 못한 연쇄 이동(마지막 4건을 오후조에게)까지 마저 시도 (최대 4초)
                const fin = SIM.liveClimber(ctx, d, best.X, A), tf = performance.now();
                while (!fin.done && performance.now() - tf < 4000) {
                    const sl = performance.now(); do { fin.step(); } while (!fin.done && performance.now() - sl < 40 && performance.now() - tf < 4000);
                    await new Promise(r => setTimeout(r, 0));
                }
                if (fin.cur < best.score) best = { X: fin.X, score: fin.cur };
            }
            return { X: best.X, seed: 0, tries, score: best.score };
        }
        async function simDo(txt, mode) {   // 현재 JSON 으로 새로 재배정 (최적안 찾기 후 확정)
            if (simSearching) return; simSearching = true; simBusy = true; simProg = '최적안 찾는 중 1/' + SIM_ROUNDS; simDraw();
            try {
                await simFetchRoster();
                const r = await simSearch(txt, 'full');
                const snap = { txt, X: r.X, seed: r.seed, mode: 'best', at: Date.now(), day: curKey, tries: r.tries, score: r.score };
                simSave(snap); simRun(snap); simView = 'normal'; if (simBriefTab === 'E') simBriefTab = 'B';
            } catch (e) { simRes = null; simErr = (e && e.message) || String(e); console.warn('[BBA] 일일 업무 배정표 계산 실패:', simErr); }
            finally { simSearching = false; simBusy = false; simProg = ''; simDraw(); }
        }
        function simOnNewJson(txt) {   // 수동 방식: daily_tasks.json 을 받아도 자동 계산은 하지 않는다 — 저장된 결과를 다시 그리기만 함 (계산은 '재배정하기' 버튼에서만)
            try { const c = simCfg(); if (!simRes && c && c.day === curKey) simRun(c); simDraw(); } catch (e) { console.warn('[BBA] 일일 업무 배정표:', e && e.message); }
        }
        const simp = document.createElement('div'); simp.id = 'bba-sim'; simp.classList.add('open'); $('bba-right').appendChild(simp);   // 오른쪽 아래 자리에 상시 표시 (예전 '📋 일일 업무 배정표' 버튼 팝업을 이 자리로 이식)
        const simNm = n => n ? '<span class="nm' + (/없음/.test(n) ? ' none' : '') + '"' + (/없음/.test(n) ? '' : ' data-nm="' + esc(n) + '" title="클릭하면 이 사람의 임무를 봅니다"') + ' style="--h:' + hue(n) + '">' + esc(n) + '</span>' : '<span class="nm none">후보 없음</span>';
        const simRange = t => { const de = t.de != null ? t.de : t.e; return SIM.fmt(t.s) + (de - t.s > 10 ? '~' + SIM.fmt(de) : ''); };   // 화면 표기는 시트에 적힌 원래 시각 그대로 (양원LH 30분은 계산용 가정)
        function simDraw() {
            simPopClose();
            if (!simp.classList.contains('open')) return;
            const txt = lsGet('bba_tasks_cache', ''), cfg = simCfg();
            const pk = simPick(), errView = pk.err, R = pk.R, keep = (simp.querySelector('.col.c2') || {}).scrollTop;
            const head = '<div class="mh"><b title="새 수식으로 계산한 시뮬레이션입니다 — 실제 업무표는 바뀌지 않습니다">일일 업무 배정</b><span class="sp">' +
                '<button class="bba-btn' + (asV ? ' on' : '') + '" data-a="as" title="업무별로 직원들에게 몇 번씩 배정됐는지 (매일 06:30 기록)">기록</button>' + '<button class="bba-btn' + (simBrief ? ' on' : '') + '" data-a="br" title="이 배정표가 규칙(가중치 2.5 · 다중 포함 3건 · 과학관 다중 無 우선 등)을 얼마나 지켰는지 요약">브리핑</button><button class="bba-btn cp" data-a="cp" title="재배정 결과를 시트 행 순서 그대로 한 열로 복사 — 시트의 배정자 칸에 값만 붙여넣기">복사</button>' +
                '<button class="bba-btn on" data-a="re" title="지금의 daily_tasks.json 으로 일일 업무 배정을 다시 찾습니다 (다중/서브는 그대로)">' + (simBusy ? (simProg || '받아오는 중…') : '재배정') + '</button></span></div>';
            if (asV) {   // 다시 그려도 스크롤 위치(바깥 · 업무 목록)는 그대로 둔다
                const l0 = simp.querySelector('.asl'), b0 = simp.querySelector('.brf'), ls = l0 ? l0.scrollTop : 0, bs = b0 ? b0.scrollTop : 0;
                simp.innerHTML = head + '<div class="brf">' + asHtml() + '</div><div class="foot">기록을 다시 누르면 배정표로 돌아갑니다</div>';
                const l1 = simp.querySelector('.asl'), b1 = simp.querySelector('.brf'); if (l1) l1.scrollTop = ls; if (b1) b1.scrollTop = bs; return;
            }
            if (!R) { simp.innerHTML = head + (simMsg ? '<div class="cpm">' + simMsg + '</div>' : '') + '<div class="meta">' + (simBusy ? (simProg || '최적안을 찾는 중입니다…') : (!cfg || cfg.day !== curKey) ? '아직 계산하지 않았습니다. <b>재배정</b>을 누르세요.' : '계산하지 못했습니다: ' + esc(simErr || '알 수 없는 오류')) + '</div>'; return; }
            const { P, A, B, mA, mB, ctx, follow, d, wd } = R, at = new Date(pk.cfg.at), dow = '일월화수목금토'[wd.getDay()], stale = hash(pk.cfg.txt) !== hash(txt);
            const chg = P.TL.filter((t, i) => !t.fixed && (B[i] || null) !== (A[i] || null)).length;
            const sB = R.sB, warns = [];
            if (stale) warns.push('⚠ 업무표가 바뀌었습니다 — 재배정을 누르세요');
            P.warn.filter(w => !/서브: 시트에서/.test(w)).forEach(w => warns.push(esc(w)));
            if (SIM.rosterSrc() !== 'file') warns.push('월별 근무표 파일을 받지 못해 내장 10월 표의 근무시간으로 계산'); if (ctx.unknown.length) warns.push('근무표에 없는 이름: ' + esc(ctx.unknown.join(', '))); if (ctx.offSub && ctx.offSub.length) warns.push('근무표상 휴무·연차인 서브 이름은 후보에서 제외: ' + esc(ctx.offSub.join(', '))); if (ctx.offTask && ctx.offTask.length) warns.push('근무표상 휴무·연차인데 업무에 배정된 인원은 후보에서 제외하고 그 칸을 재배정: ' + esc(ctx.offTask.join(', '))); if (ctx.offMain && ctx.offMain.length) warns.push('근무표상 휴무·연차인데 다중에 배정된 인원(그대로 둠 · 확인 필요): ' + esc(ctx.offMain.join(', '))); if (ctx.subNeed && ctx.subNeed.length) warns.push('시트 서브 칸이 \'재배정 필요\': ' + esc(ctx.subNeed.join(' · ')) + ' (서브 칸만 해당 · 업무 배정에는 영향 없음)');
            const meta = '<div class="meta sum">' + (pk.cfg.tries ? '✅ 최적안' : '시뮬') + ' · ' + pad(at.getHours()) + ':' + pad(at.getMinutes()) + ' · 바뀐 <b>' + chg + '</b>칸 · 문제 ' + mA.prob + ' → <b>' + mB.prob + '</b>칸<br>' +
                '가중치 ' + (sB.m.overW === 0 ? '✔ 최대 ' + sB.maxW.toFixed(1) : '<span class="warn">2.5 초과 ' + sB.m.overW + '명</span>') + ' · 건수 ' + sB.mn + '~' + sB.mx + ' · 연속 3건 ' + (sB.chains ? '<span class="warn">' + sB.chains + '명</span>' : '없음') +
                (sB.eveN ? '<br>🌆 20:30 이후 ' + sB.eveN + '건 · 오후조 <b>' + sB.pmN + '</b>' + (sB.eveNon ? ' <span class="warn">⚠ 야간조 ' + sB.eveNon + '</span>' : ' ✔') : '') + (sB.firstHr ? '<br>⚠ 출근 직후 과학관 ' + sB.firstHr + '건' : '') + (sB.first10 ? '<br>⚠ 10시 출근자 10:00 업무 ' + sB.first10 + '건' : '') + (sB.adjN ? '<br>⚠ 10분 안에 붙은 업무 ' + sB.adjN + '쌍' : '') +
                '<br>🔬 과학관 다중 보유 ' + R.sA.sciMon + ' → <b>' + sB.sciMon + '</b>칸' + (sB.sciEx ? ' <span class="warn">⚠ ' + sB.sciEx + '칸 더 줄일 수 있음</span>' : ' ✔') + (ctx.lock && ctx.lock.size ? '<br>🔒 09시 이전 ' + ctx.lock.size + '건 고정' : '') + (warns.length ? '<br><span class="warn">' + warns.join(' · ') + '</span>' : '') + '</div>';
            const metaE = errView ? (() => {
                const E = R.E, ew = [], yn = P.TL.some(t => t.fixed === '양원LH');
                if (ctx.unknown.length) ew.push('근무표에 없는 이름: ' + esc(ctx.unknown.join(', ')));
                P.warn.filter(w => !/서브: 시트에서/.test(w)).forEach(w => ew.push(esc(w)));
                E.warns.forEach(w => ew.push(esc(w)));
                const sb = R.sB;
                return '<div class="meta sum" style="border-color:#e57373;background:rgba(239,68,68,.08)">🆘 <b>시트 에러용 재배정</b> · 명일 다중표(' + esc(E.fd) + ') 기준 · 서브 무시 · 근무표 출근자 <b>' + ctx.people.length + '</b>명 · ' + pad(at.getHours()) + ':' + pad(at.getMinutes()) + ' 계산' + (pk.cfg.tries ? ' · ' + pk.cfg.tries.toLocaleString() + '가지 중 최적안' : '') + ' · 규칙 문제 칸 <b>' + mB.prob + '</b><br>' +
                    '가중치 2.5 ' + (sb.m.overW === 0 ? '모두 지킴(최대 ' + sb.maxW.toFixed(1) + ')' : '<span class="warn">' + sb.m.overW + '명 초과(최대 ' + sb.maxW.toFixed(1) + ')</span>') + ' · 업무+다중 ' + sb.mn + '~' + sb.mx + '건 (1건 이하 ' + sb.low + '명, 3건 이상 ' + sb.high + '명) · 연속 3건 ' + (sb.chains ? '<span class="warn">' + sb.chains + '명</span>' : '없음') +
                    '<br>🔬 과학관 다중 無 우선: 다중 보유자 <b>' + sb.sciMon + '</b>칸 (최소 ' + sb.sciMin + '칸)' + (sb.sciEx ? ' <span class="warn">⚠ ' + sb.sciEx + '칸 더 줄일 수 있음</span>' : ' ✔') +
                    '<br>ℹ 출근자는 근무표의 그날 출근(W) 기준 · 반차/연차는 제외 · 공휴일은 요일로만 판단 · 서브(10·15·16시)는 정보가 없어 배정에 반영하지 않음' +
                    (stale ? '<br><span class="warn">⚠ 지금의 daily_tasks.json 이 계산 때와 다릅니다 — 시트가 정상화됐을 수 있어요. 시트 에러용을 다시 누르세요</span>' : '') +
                    (ew.length ? '<br><span class="warn">' + ew.join(' · ') + '</span>' : '') + '</div>';
            })() : '';
            const mons = Object.keys(P.main).map(Number).sort((a, b) => a - b);
            const c1 = '<div class="col c1"><div class="gh"><span>시각</span><span>다중</span><span>서브</span></div>' + mons.map(t => '<div class="gr"><span class="tm">' + SIM.fmt(t) + '</span><span>' + simNm(P.main[t]) + '</span><span>' + (P.sub[t] ? simNm(P.sub[t]) : '<span class="em">–</span>') + '</span></div>').join('') + '</div>';
            const c2 = '<div class="col c2"><div class="gh"><span>시각</span><span>업무</span><span>배정</span></div>' + (() => { const M = errView ? null : simMerge(R); return M && !M.bad ? M.items : nightOrder(P.TL.map((t, i) => ({ i, user: A[i] || '', content: t.t }))); })().map(it => {   // 전체 행 파일이 있으면 휴무·관리자 행도 시트 순서 그대로 함께 표시
                const i = it.i, t = P.TL[i];
                if (i < 0) { const m = simNorm(it.content).match(/^\[([^\]]*)\]\s*(.*)$/); return '<div class="gr fx"><span class="tm">' + esc(m ? m[1] : '') + '</span><span class="tk" title="' + esc(it.content) + '">' + esc(m ? m[2] : it.content) + '</span><span class="em">고정 (' + esc(it.user || '비어 있음') + ')</span></div>'; }
                if (t.fixed) return '<div class="gr fx"><span class="tm">' + simRange(t) + '</span><span class="tk" title="' + esc(t.t) + '">' + esc(t.t.replace(/^\s*\[[^\]]*\]\s*/, '')) + '</span><span class="em">고정 (' + esc(A[i] || (errView && t.fixed === '양원LH' ? (R.E.stale[i] ? '시트 값 ' + R.E.stale[i] + ' · 확인' : '시트 지정') : '관리자')) + ')</span></div>';
                const ch = !errView && (B[i] || null) !== (A[i] || null), why = (mA.why[i] || []).join(' · ') || (follow.has(i) ? '첫 줄 담당자 변경에 맞춤' : '다른 칸 수정에 따른 재조정');
                return '<div class="gr' + (ch ? ' chg' : '') + '"><span class="tm">' + simRange(t) + '</span><span class="tk" title="' + esc(t.t) + '">' + (follow.has(i) ? '🔗 ' : '') + esc(t.t.replace(/^\s*\[[^\]]*\]\s*/, '')) + '</span><span class="asg">' + simNm(B[i]) + (ch ? '<span class="was" title="' + esc(why) + '">← ' + esc(A[i] || '후보 없음') + '</span>' : '') + '</span></div>';
            }).join('') + '</div>';
            const cpm = (simMsg ? '<div class="cpm">' + simMsg + '</div>' : '') + (simBox ? '<div class="cpm">자동 복사가 막혀 있어요. 아래 글자를 직접 복사(Ctrl+A → Ctrl+C)하세요.<textarea readonly rows="4">' + esc(simBox) + '</textarea></div>' : '');
            simp.innerHTML = head + (simBrief ? '' : (errView ? metaE : meta)) + cpm + (simBrief ? '<div class="brf">' + simBriefHtml(pk.RN, pk.RE) + '</div><div class="foot">브리핑을 다시 누르면 배정표로 돌아갑니다</div>' : '<div class="sb">' + c1 + c2 + '</div><div class="foot">파란 칸 = 바뀐 칸 · 🔗 = 묶음 · 복사 후 시트 첫 행에 값만 붙여넣기</div>');
            const c2e = simp.querySelector('.col.c2'); if (c2e && keep) c2e.scrollTop = keep;
        }
        /* 시트에 값만 붙여넣기용 '배정자 1열' — 받아온 daily_tasks.json 의 일일 업무 행 순서 그대로(휴무·관리자 고정 행·시각 없는 행도 원래 값으로 자리 유지) 한 줄에 한 칸 */
        /* 시트의 일일 업무 행 전체(휴무·관리자·빈 담당자 행 포함, 시트 순서 그대로) — GAS 가 daily_tasks_full.json 에 따로 기록. daily_tasks.json 에는 이런 행이 빠져 있음 */
        const simNorm = s => String(s || '').replace(/\s+/g, ' ').trim(), SIM_EXCL = /배정\s*현황|휴무|다중관제|관리자|이름|담당자|보류/;
        function simFullData() { try { const f = JSON.parse(lsGet('bba_tasks_full', 'null')); return f && Array.isArray(f.rows) && f.rows.length && f.workday === curKey ? f : null; } catch (e) { return null; } }
        /* [요일 표시가 섞인 업무] 예: '[09:30~10:00] 역삼 요기요[매일] / 수원 힐스 푸르지오(뉴비오더) [주말] …' — 시트의 요일 수식은 [주말] 만 보고 평일에 🛌휴무 로 적고, 그러면 daily_tasks.json 에서도 그 행이 빠진다.
           하지만 실제로는 평일엔 역삼만, 주말엔 역삼+수원을 하는 '매일 있는' 업무라 배정자가 필요하다. 이 도구는 문구의 요일 표시를 전부 읽어 그날 하는 업무인지 스스로 판단하므로,
           전체 행 파일(daily_tasks_full.json)에서 '휴무로 적혔는데 서로 다른 요일 표시가 2종 이상이고 오늘 해당하는' 행을 찾아 시트 순서에 맞춰 끼워 넣고(담당자 '후보 없음') 일반 업무처럼 배정한다 → 배정자 복사 열에도 그대로 들어간다.
           · 09:00 정각까지 시작하는 업무는 관리자가 직접 쓰는 구간이라 제외 · 요일 표시가 하나뿐인 행([평일] 등)의 휴무는 시트 판단 그대로(관리자가 일부러 쉬게 한 날일 수 있음) · JSON 에 이미 있는 행(시트가 휴무로 안 적은 날, 이미 이름을 붙여넣은 뒤)은 건드리지 않음 */
        function simMixedRow(r, wd) {
          if (!r || r.fixed !== true || !/휴무/.test(String(r.user || ''))) return false;
          const m = String(r.content || '').match(/^\s*\[(\d{1,2}):(\d{2})/); if (!m || +m[1] * 60 + +m[2] < SIM.LIVE_LOCK_BEFORE) return false;
          return new Set(SIM.dayTags(r.content).map(g => JSON.stringify(g))).size >= 2 && !SIM.dayOffText(r.content, wd);
        }
        function simInjectMixed(arr, wd) {
          const f = simFullData(); if (!f || !Array.isArray(arr)) return arr;
          const add = f.rows.filter(r => simMixedRow(r, wd)); if (!add.length) return arr;
          const have = new Set(); arr.forEach(x => { if (x && x.type === 'task' && x.content) have.add(simNorm(x.content)); });
          const rel = c => { const m = String(c).match(/^\s*\[(\d{1,2}):(\d{2})/); if (!m) return null; const v = +m[1] * 60 + +m[2]; return v < 420 ? v + 1440 : v; };
          const out = arr.slice();
          add.forEach(r => {
            if (have.has(simNorm(r.content))) return;
            const t = rel(r.content); let at = -1, last = -1;
            out.forEach((x, i) => { if (x && x.type === 'task' && x.content) { last = i; if (at < 0) { const v = rel(x.content); if (v != null && v > t) at = i; } } });
            out.splice(at >= 0 ? at : last + 1, 0, { user: '후보 없음', type: 'task', content: r.content, rawTime: (String(r.content).match(/\[(\d{1,2}:\d{2})/) || [])[1] || '' });
            have.add(simNorm(r.content));
          });
          return out;
        }
        const nightKey = c => { const m = String(c || '').match(/^\s*\[(\d{1,2}):(\d{2})/); if (!m) return null; const v = +m[1] * 60 + +m[2]; return v < 420 ? v : null; };
        function nightOrder(items) {   // 07시 전(00·03·04:30·06시) 행끼리만 시각순으로 — 그 행들이 차지한 자리 안에서 바꿈 (시트는 시각순인데 04:30 이 맨 뒤로 오면 배정자 복사가 한 칸씩 어긋남). 나머지 행은 그대로
            const pos = []; items.forEach((it, k) => { if (nightKey(it.content) != null) pos.push(k); });
            const srt = pos.map(k => items[k]).map((it, n) => ({ it, n })).sort((a, b) => nightKey(a.it.content) - nightKey(b.it.content) || a.n - b.n).map(o => o.it);
            pos.forEach((k, n) => { items[k] = srt[n]; }); return items;
        }
        function simMerge(R) {   // → null(전체 행 파일 없음) | { items:[{i(JSON 업무 번호, 없으면 -1), user, content}], bad:'' | 불일치 사유 }
            const f = simFullData(); if (!f) return null;
            const q = {}; R.P.TL.forEach((t, i) => { (q[simNorm(t.t)] = q[simNorm(t.t)] || []).push(i); });
            const used = new Set(), items = [], bads = []; let bad = '';
            f.rows.forEach(r => {
                const off = SIM.dayOffText(r.content, workDay());   // 요일 표시로 오늘 안 하는 행([평일]/[주말]/월요일 과학관) — 시트의 휴무 표시가 아직 안 바뀌었어도 🛌휴무 로 복사
                const k = simNorm(r.content), u0 = String(r.user == null ? '' : r.user).trim(), a = (r.fixed === true && !simMixedRow(r, workDay())) || off ? null : q[k], i = a && a.length ? a.shift() : -1;   // fixed=true(휴무·관리자 등)는 JSON 에 없는 행
                // 00·03·06시 양원LH 는 시트 담당자가 고정이라 배정 대상이 아니지만, 복사 열에서 이름이 비면 '후보 없음'처럼 보이므로 daily_tasks.json 의 고정 담당자 이름을 그대로 채운다
                const ywFix = (() => { const z = q[k]; return z && z.length ? z.filter(j => R.P.TL[j].fixed === '양원LH')[0] : undefined; })(), u = u0 || (ywFix !== undefined && R.P.rowUser[ywFix] ? String(R.P.rowUser[ywFix]).trim() : (i >= 0 && R.P.TL[i].fixed === '양원LH' ? String(R.P.rowUser[i] || '').trim() : (i >= 0 && R.P.TL[i].fixed && !R.P.TL[i].adm ? String(R.P.rowUser[i] || '').trim() : '')));
                if (i >= 0) used.add(i); else if (r.fixed === true && ywFix !== undefined) used.add(ywFix); else if (!off && r.fixed !== true && !(r.fixed === undefined && (!u || u.length < 2 || SIM_EXCL.test(u))) && !bads.length) bads.push({ k: items.length, m: '전체 행 파일에는 담당자가 있는 행인데 daily_tasks.json 에는 없는 업무가 있습니다 (' + k.slice(0, 20) + '…)' });
                items.push({ i, user: off ? '🛌휴무' : u, content: r.content });
            });
            // 맨 앞 고정 구간(09:00 정각까지 — 관리자가 직접 써 두는 행)은 복사에서 빠지므로, 거기서 daily_tasks.json 과 안 맞는 행(예: 아직 비어 있는 휴무 행)은 오류로 치지 않는다
            { const lkOn = !!(R.ctx && R.ctx.lock && R.ctx.lock.size); let sk = lkOn ? items.findIndex(it => it.i >= 0 && !R.P.TL[it.i].fixed && R.P.TL[it.i].s >= SIM.LIVE_LOCK_BEFORE) : -1; if (sk < 0) sk = 0; const bb = bads.find(x => x.k >= sk); if (bb) bad = bb.m; }
            if (!bad) { const miss = R.P.TL.findIndex((t, i) => !used.has(i) && !t.off); if (miss >= 0) bad = 'daily_tasks.json 에는 있는데 전체 행 파일에는 없는 업무가 있습니다 (' + simNorm(R.P.TL[miss].t).slice(0, 20) + '…)'; }
            nightOrder(items);
            return { items, bad: bad ? bad + ' — 두 파일이 갱신된 시점이 달라서일 수 있어요. 1~2분 뒤 재배정하기를 다시 누르세요.' : '' };
        }
        /* 복사 오류 진단용 — 지금 브라우저에 저장된 전체 행 파일과 daily_tasks.json 이 어디서 어긋나는지 한 줄로 */
        function simMismatchInfo(R) {
            try {
                const f = JSON.parse(lsGet('bba_tasks_full', 'null')) || {}, rows = f.rows || [], cnt = {}, tl = {}, miss = [];
                rows.forEach(r => { const k = simNorm(r.content); cnt[k] = (cnt[k] || 0) + (r.fixed === true || SIM.dayOffText(r.content, workDay()) ? 0 : 1); });
                R.P.TL.forEach(t => { if (t.off) return; const k = simNorm(t.t); tl[k] = (tl[k] || 0) + 1; if ((cnt[k] || 0) < tl[k]) miss.push(k.slice(0, 26)); });
                const fx = rows.filter(r => r.fixed === true && R.P.TL.some(t => !t.off && simNorm(t.t) === simNorm(r.content))).map(r => r.row);
                return '전체 행 파일 ' + (f.workday || '날짜 없음') + ' · ' + rows.length + '행 / daily_tasks.json 업무 ' + R.P.TL.length + '건 · 전체 행에 없는 업무: ' + (miss.join(', ') || '없음') + (fx.length ? ' · 휴무·관리자 고정으로 적힌 같은 업무 행: ' + fx.join(',') : '');
            } catch (e) { return ''; }
        }
        function simColumn(R) {
            const M = simMerge(R); if (!M) throw new Error('NOFULL'); if (M.bad) throw new Error(M.bad);
            const names = M.items.map(it => (it.i >= 0 && R.P.TL[it.i].adm ? '' : it.i >= 0 && !R.P.TL[it.i].fixed ? (R.B[it.i] || '후보 없음') : it.user).replace(/[\r\n\t]+/g, ' ').trim()), heads = M.items.map(it => simNorm(it.content));
            // 고정 구간(09:00 정각까지 시작하는 업무 — 관리자가 시트에 직접 써 둠)은 복사에서 뺀다: 시트 순서에서 그 다음 일반 업무(09:30~) 행부터 복사 → 시트의 그 행에서 붙여넣기
            const lkOn = !!(R.ctx && R.ctx.lock && R.ctx.lock.size);
            let skip = lkOn ? M.items.findIndex(it => it.i >= 0 && !R.P.TL[it.i].fixed && R.P.TL[it.i].s >= SIM.LIVE_LOCK_BEFORE) : -1; if (skip < 0) skip = 0;
            return { names: names.slice(skip), heads: heads.slice(skip), text: names.slice(skip).join('\n'), skip };   // 끝에 줄바꿈을 붙이지 않음(붙이면 시트에 빈 칸 한 줄이 더 덮어써짐)
        }
        async function simCopyText(text) {
            try { await navigator.clipboard.writeText(text); return true; } catch (e) { /* 아래 대체 방법 */ }
            try { const ta = document.createElement('textarea'); ta.value = text; ta.style.cssText = 'position:fixed;left:-9999px;top:0'; document.body.appendChild(ta); ta.select(); const ok = document.execCommand('copy'); ta.remove(); return !!ok; } catch (e) { return false; }
        }
        /* 배정 기록 요약 — daily_tasks.json 한 날치를 {업무: [배정자…]} 로 줄인다 (같은 업무는 시간이 달라져도 하나로 합침)
           · 시작 시각 '[HH:MM(~HH:MM)]' 와 끝의 요일 표시 '[평일|주말|매일|화,수…]' 를 지우고 공백을 정리 · 양원LH 호기 번호 '(#333호기)' 도 지움
           · 부산국립과학관 · 양원LH 는 시간대마다 담당이 다르므로 시간대별로 따로 센다 · 다중 모니터링 / 서브 모니터링(01·02·03·10·15·16시 = 가중치 0.5) / 서브 모니터링(그 외) 세 항목으로 저장 (화면의 배정 기록에서는 서브를 합쳐서 보여줌)
           · '없음' · '후보 없음' · 빈 값 · 관리자(AS_MGRS)는 제외 */
        const AS_MGRS = ['안혜림', '박수연', '신지섭'];
        const AS_SKIP = ['', '없음', '후보 없음', '후보없음'];
        function asParse(rows, tm, sl) {   // tm(선택): {업무: 업무일 기준 시작 분(07:00=420) + 파일 안 순서/1000} — 화면에서 07시 업무부터 JSON 순서대로 늘어놓는 데 씀
            /* sl(선택): {업무: [[시각, 이름 원문], …]} — 표에 적힌 칸을 순서·시각 그대로 옮김. 이름은 걸러내지 않은 원문('없음'·'후보 없음'·관리자·'재배정 필요…' 포함).
               시각은 업무 '[HH:MM]' 또는 '[HH:MM~HH:MM]' 그대로, 모니터링 칸은 rawTime(HH:MM). 반환값(days 용)은 예전과 완전히 같음 */
            let seq = 0;
            const p2 = n => String(n).padStart(2, '0'), hmTok = s => { const m = String(s == null ? '' : s).match(/(\d{1,2}):(\d{2})/); return m ? p2(m[1]) + ':' + m[2] : ''; };
            const out = {}, add = (k, n, tk) => { n = String(n == null ? '' : n).trim(); if (sl && k) (sl[k] = sl[k] || []).push([tk || '', n]); if (!k || AS_SKIP.includes(n) || AS_MGRS.includes(n)) return; (out[k] = out[k] || []).push(n); };
            (Array.isArray(rows) ? rows : []).forEach(r => {
                if (!r || typeof r !== 'object') return;
                if (r.type === 'monitoring') { const mt = hmTok(r.rawTime); add('다중 모니터링', r.user, mt); add([1, 2, 3, 10, 15, 16].includes(Number(String(r.rawTime || '').slice(0, 2))) ? '서브 모니터링 (01·02·03·10·15·16시)' : '서브 모니터링 (그 외)', r.subUser, mt); return; }
                if (r.type !== 'task') return;
                if (/HUB\s*B\s*출근/.test(String(r.content || ''))) return;   // 삭제된 업무 (부산과학관 170호기 HUB B 출근) 는 통계에서 뺌
                const raw = String(r.content || '').trim(), hm = raw.match(/^\[\s*(\d{1,2}):(\d{2})(?:\s*~\s*(\d{1,2}):(\d{2}))?\s*\]/);
                let t = raw.replace(/^\[[^\]]*\]\s*/, '').replace(/\s*\[[^\]]*\]\s*$/, '').replace(/\s*\(#\d+호기\)/g, '').replace(/[\[\]]/g, '').replace(/\s+/g, ' ').trim();
                const hh = hm ? Number(hm[1]) : Number(String(r.rawTime || '').slice(0, 2)), tkn = hm ? p2(hm[1]) + ':' + hm[2] + (hm[3] != null ? '~' + p2(hm[3]) + ':' + hm[4] : '') : hmTok(r.rawTime);
                if (/^부산국립과학관/.test(t) && isFinite(hh)) t = '부산국립과학관 170,171호기 ' + p2(hh) + '~' + p2((hh + 1) % 24) + '시';
                else if (/^양원LH/.test(t) && isFinite(hh)) t = '양원LH 1호기 관제 주행 ' + p2(hh) + '시';
                else if (/^성남 .*임무받기 OFF$/.test(t) && hm) t += ' (' + p2(hh) + ':' + hm[2] + ')';   // 성남 임무받기 OFF 는 일정이 바뀌어 시각이 완전히 다르면 별도 업무
                else if (/^무선충전/.test(t) && hm) t += ' (' + p2(hh) + ':' + hm[2] + ')';   // 무선충전 확인은 주간·야간이 다른 업무 — 시각별로 따로 셈 (10:00 재시작만 가중치 0.5)
                if (tm && isFinite(hh)) { const mi = hh * 60 + (hm ? Number(hm[2]) : Number(String(r.rawTime || '').slice(3, 5)) || 0); const v = (mi < 420 ? mi + 1440 : mi) + (++seq) / 1000; if (!(t in tm) || v < tm[t]) tm[t] = v; }   // 같은 업무가 여러 시각이면 가장 이른 시각
                add(t, r.user, tkn);
            });
            return out;
        }
        /* 📋 배정 기록 — 업무별로 직원이 몇 번씩 배정됐는지.
           · 저장: vercel api/battery 의 일반 이름 저장(이름 assignment_stats → monitoring_no_limit/bb_backup_assignment_stats.json). 형식 {v:2, updated, days:{'YYYY-MM-DD':{업무:[배정자…]}}, tm, slots:{'YYYY-MM-DD':{업무:[[시각, 이름 원문], …]}}} — slots 는 표의 칸을 시각과 함께 그대로 보관(없음·후보 없음 포함), days 는 예전과 같은 집계용 — 날짜(업무일 = 그날 07:00 ~ 다음날 07:00)별로 쌓아 두므로 15일 · 7일 탭도 여기서 계산
           · 기록: 매일 06:30 (06:30~06:59 안에 이 PC 가 켜져 있으면) 하루 한 번, 그때 daily_tasks.json 은 아직 전날 업무일 표이므로 전날 날짜로 저장 — 이미 서버에 그 날짜가 있으면 건너뜀 */
        const AS_API = 'https://multimonitoring.vercel.app/api/battery', AS_NAME = 'assignment_stats', AS_LS = 'bba_as_stats';
        let asV = false, asTab = 'all', asSel = '', asLoading = false, asSrc = '', asMsg = '';
        function asRead() { try { const o = JSON.parse(lsGet(AS_LS, 'null')); return o && o.days && typeof o.days === 'object' ? o : null; } catch (e) { return null; } }
        async function asLoad() {
            asLoading = true; asMsg = ''; simDraw();
            try {
                const cand = [], l = asRead(); if (l) cand.push([l, '이 PC 저장본']);
                try { const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 8000); const r = await fetch(AS_API + '?name=' + AS_NAME + '&t=' + Date.now(), { cache: 'no-store', signal: ac.signal }); clearTimeout(tm); if (r.ok) { const j = await r.json(); if (j && j.data && j.data.days) cand.unshift([j.data, '서버']); } } catch (e) { /* 저장본 사용 */ }
                const last = o => Object.keys(o.days).sort().pop() || '';
                cand.sort((a, b) => last(b[0]).localeCompare(last(a[0])));
                if (cand.length) { asSrc = cand[0][1]; lsSet(AS_LS, JSON.stringify(cand[0][0])); } else asSrc = '';
            } finally { asLoading = false; simDraw(); }
        }
        async function asImport(txt) {   // 과거 요약 파일을 올려 서버에 저장 (같은 날짜는 올린 파일이 우선 — 파일에 없는 날짜는 서버 기록 유지)
            try {
                const inc = JSON.parse(txt); if (!inc || !inc.days || typeof inc.days !== 'object') throw new Error('형식이 다릅니다');
                let cur = null; try { const g = await fetch(AS_API + '?name=' + AS_NAME + '&t=' + Date.now(), { cache: 'no-store' }); if (g.ok) { const j = await g.json(); if (j && j.data && j.data.days) cur = j.data; } } catch (e) { /* 새로 씀 */ }
                const days = Object.assign({}, cur && cur.days || {}, inc.days), keys = Object.keys(days).sort(), o = {}; keys.forEach(k => { o[k] = days[k]; });
                const sl = Object.assign({}, cur && cur.slots || {}, inc.slots || {}), slO = {}; Object.keys(sl).sort().forEach(k => { slO[k] = sl[k]; });   // 시각 기록(slots)도 날짜별로 합침 — 같은 날짜는 올린 파일이 우선
                const data = { v: 2, updated: new Date().toISOString(), days: o, tm: Object.assign({}, cur && cur.tm || {}, inc.tm || {}), slots: slO };
                lsSet(AS_LS, JSON.stringify(data));
                let ok = false; try { const p = await fetch(AS_API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: AS_NAME, data }) }); const j = await p.json().catch(() => ({})); ok = !!(j && j.ok); } catch (e) { ok = false; }
                asMsg = ok ? '✔ 올렸습니다 — ' + keys.length + '일치 (서버 저장 완료)' : '⚠ 이 PC 에만 저장됨 — 서버 저장 실패 (api/battery 가 이름 ' + AS_NAME + ' 를 받는지 확인)';
            } catch (e) { asMsg = '올리지 못했습니다: ' + (e && e.message || e); }
            simDraw();
        }
        /* 업무별 가중치 — 일일 업무 배정 엔진(mkTask · buildUnits)과 같은 값: 부산 과학관 1 · 다중 메인 1 · 서브(01·02·03·10·15·16시) 0.5 (배정 엔진은 10·15·16시만 — 이 통계에서만 새벽 1~3시 추가) · 양원LH 1(00·03·06시 고정 칸은 0)
           · 송도요기요 0.5 · 10:00 무선충전 재시작 0.5 · 성남 삼평동 대기장소2 주간기체 출근 0.5 · 17:30 삼평동 퇴근(임무받기 OFF 및 대기장소2 퇴근) 0.5 · 강남구청 1:1 0.5 (같은 날 '삼평동,서현동 기체 출근 체크'는 묶음이라 0 — 따로 나뉜 날도 대기장소2 담당자에게만 0.5) · 나머지 0 */
        const asW = t => /^부산국립과학관/.test(t) ? 1 : /^양원LH/.test(t) ? (/ (00|03|06)시$/.test(t) ? 0 : 1) : t === '다중 모니터링' ? 1 : t === '서브 모니터링 (01·02·03·10·15·16시)' ? 0.5 : /송도요기요/.test(t) ? 0.5 : /재시작 \(10:00\)$/.test(t) ? 0.5 : /^성남 삼평동 대기장소2 주간기체 출근/.test(t) ? 0.5 : /^성남 삼평동 임무받기 OFF 및 대기장소2 퇴근/.test(t) ? 0.5 : /^강남구 영동대로.*1:1 관제 주행/.test(t) ? 0.5 : /^세종 스마트시티 1:1/.test(t) ? 0.5 : /대기장소\s*2\s*(?:주간기체\s*)?(?:출근|퇴근)/.test(t) ? 0.5 : 0;
        const asHide = t => /HUB\s*B\s*출근/.test(t);   // 삭제된 업무
        let asWWin = 'all';
        function asHtml() {
            const o = asRead(), days = o ? Object.keys(o.days).sort() : [], md = k => k ? Number(k.slice(5, 7)) + '/' + Number(k.slice(8, 10)) : '–';
            const tab = (v, lab) => '<button class="bba-btn' + (asTab === v ? ' on' : '') + '" data-a="astab" data-v="' + v + '">' + lab + '</button>';
            let h = '<div class="ywh"><b>📋 배정 기록</b><span class="sp">' + tab('all', '전체 기간') + tab('15', '최근 15일') + tab('wt', '가중치별') + '<button class="bba-btn" data-a="asre" title="서버의 요약 파일을 다시 읽어옵니다">↻ 새로 읽기</button><button class="bba-btn" data-a="asimp" title="요약 파일(assignment_stats_seed.json)을 올려 서버 기록에 반영합니다 — 같은 날짜는 올린 파일이 우선">📥 요약 파일 올리기</button><input type="file" id="bba-asf" accept=".json,application/json" style="display:none"></span></div>';
            if (asMsg) h += '<div class="ywm"><b>' + esc(asMsg) + '</b></div>';
            if (!days.length) return h + '<div class="ywm">' + (asLoading ? '요약 파일을 읽는 중…' : '아직 기록이 없습니다. 매일 06:30 에 admin 이 쌓기 시작합니다. 과거 요약 파일이 있으면 아래 버튼으로 한 번 올려 주세요.') + '</div><div class="ywm"><button class="bba-btn on" data-a="asimp">📥 과거 요약 파일 올리기</button></div>';
            const lastK = days[days.length - 1], span = asTab === 'wt' ? asWWin : asTab, cutD = new Date(lastK + 'T00:00:00'); if (span !== 'all') cutD.setDate(cutD.getDate() - (Number(span) - 1));
            const win = span === 'all' ? days : days.filter(k => k >= wdKey(cutD)), all = {}, agg = {}, ppl = {}, dn = t => /^서브 모니터링/.test(t) ? '서브 모니터링' : t;   // 화면 목록에서는 서브 두 항목을 합쳐 '서브 모니터링' 하나로 (가중치별 통계는 원래 항목으로 계산)
            days.forEach(k => Object.keys(o.days[k] || {}).forEach(t => { if (!asHide(t)) all[dn(t)] = 1; }));
            win.forEach(k => { const d = o.days[k] || {}; Object.keys(d).forEach(t => { if (asHide(t)) return; const a = agg[dn(t)] = agg[dn(t)] || { tot: 0, p: {} }, w = asW(t); (d[t] || []).forEach(nm => { a.tot++; const q = a.p[nm] = a.p[nm] || { c: 0, last: '' }; q.c++; if (k > q.last) q.last = k; const z = ppl[nm] = ppl[nm] || { w: 0, mn: 0, sb: 0, sc: 0, yw: 0, ot: 0 }; z.w += w; if (w) { if (t === '다중 모니터링') z.mn += w; else if (/^서브 모니터링/.test(t)) z.sb += w; else if (/^부산/.test(t)) z.sc += w; else if (/^양원LH/.test(t)) z.yw += w; else z.ot += w; } }); }); });
            if (asTab === 'wt') {
                const wb = (v, lab) => '<button class="bba-btn' + (asWWin === v ? ' on' : '') + '" data-a="aswin" data-v="' + v + '">' + lab + '</button>';
                const rows = Object.keys(ppl).map(n => Object.assign({ n }, ppl[n])).sort((x, y) => y.w - x.w || x.n.localeCompare(y.n, 'ko')), N = rows.length, ws = rows.map(r => r.w), sum = ws.reduce((a, b) => a + b, 0), avg = N ? sum / N : 0, sd = N ? Math.sqrt(ws.reduce((a, b) => a + (b - avg) * (b - avg), 0) / N) : 0, mx = Math.max(1, ...ws), f = v => (Math.round(v * 10) / 10).toString();
                h += '<div class="ywh" style="margin-top:2px"><span class="ywm" style="margin:0">기간</span>' + wb('all', '전체') + wb('15', '최근 15일') + '</div>';
                h += '<div class="ywm">' + (asLoading ? '읽는 중… ' : '') + '기간 <b>' + md(win[0]) + ' ~ ' + md(lastK) + '</b> (' + win.length + '일) · 인원 <b>' + N + '명</b> · 평균 <b>' + avg.toFixed(1) + '</b> · 최고 <b>' + f(Math.max(0, ...ws)) + '</b> · 최저 <b>' + f(N ? Math.min(...ws) : 0) + '</b> · 표준편차 <b>' + sd.toFixed(1) + '</b> (작을수록 고르게 분포) · 쏠림 <b>' + f(Math.max(0, ...ws) - (N ? Math.min(...ws) : 0)) + '</b></div>';
                h += '<table class="ywt"><thead><tr><th>순위</th><th>이름</th><th>가중치 합</th><th>일평균</th><th>다중 메인</th><th>다중 서브</th><th>부산 과학관</th><th>양원LH</th><th>그 밖</th></tr></thead><tbody>' + rows.map((q, i) => '<tr><td class="num">' + (i + 1) + '</td><td>' + simNm(q.n) + '</td><td class="bar"><i style="width:' + Math.round(q.w / mx * 100) + '%"></i><span>' + f(q.w) + '</span></td><td class="num">' + (win.length ? (q.w / win.length).toFixed(2) : '–') + '</td><td class="num">' + f(q.mn) + '</td><td class="num">' + f(q.sb) + '</td><td class="num">' + f(q.sc) + '</td><td class="num">' + f(q.yw) + '</td><td class="num">' + f(q.ot) + '</td></tr>').join('') + '</tbody></table>';
                h += '<div class="ywn">가중치 = 일일 업무 배정 규칙과 같은 값: 부산 과학관 1 · 다중 메인 1 · 서브(01·02·03·10·15·16시) 0.5 (배정 엔진은 10·15·16시만 — 이 통계에서만 새벽 1~3시 추가) · 송도요기요 0.5 · 10:00 무선충전 재시작 0.5 · 성남 삼평동 대기장소2 출근 0.5 · 17:30 삼평동 퇴근 0.5 · 강남구청 1:1 0.5 (같은 날 \'삼평동,서현동 기체 출근 체크\'와는 묶음 — 따로 나뉜 날도 대기장소2 담당자에게만 0.5). 그 밖의 업무는 0. 기록은 매일 06:30 에 admin 이 저장합니다.</div>';
                return h;
            }
            const tmv = o.tm || {}, grp = t => t === '다중 모니터링' || t === '서브 모니터링' ? 0 : 1, GN = ['다중 모니터링', '일일 업무 (07시부터 · 업무표 순서)'], tk = t => t in tmv ? tmv[t] : 1e9;   // 업무표(JSON) 순서: 다중·서브 다음에 07시부터 시작 시각 순
            const tasks = Object.keys(all).sort((a, b) => grp(a) - grp(b) || (grp(a) === 0 ? (a === '다중 모니터링' ? -1 : 1) : tk(a) - tk(b) || a.localeCompare(b, 'ko', { numeric: true })));
            if (!asSel || !all[asSel]) asSel = tasks[0] || '';
            let list = '', pg = -1; tasks.forEach(t => { const g = grp(t); if (g !== pg) { list += '<div class="gh">' + GN[g] + '</div>'; pg = g; } const c = agg[t] ? agg[t].tot : 0; list += '<button class="' + (t === asSel ? 'on' : '') + (c ? '' : ' z') + '" data-a="astask" data-v="' + esc(t) + '"><span title="' + esc(t) + '">' + esc(t) + '</span><i>' + c + '</i></button>'; });
            const a = agg[asSel] || { tot: 0, p: {} }, rows = Object.keys(a.p).map(n => ({ n, c: a.p[n].c, last: a.p[n].last })).sort((x, y) => y.c - x.c || x.n.localeCompare(y.n, 'ko')), mx = Math.max(1, ...rows.map(r => r.c));
            let r = '<h5>' + esc(asSel) + ' <span style="font-weight:400;color:var(--mu)">· 가중치 ' + asW(asSel) + '</span></h5><div class="ywm">' + (asLoading ? '읽는 중… ' : '') + '기간 <b>' + md(win[0]) + ' ~ ' + md(lastK) + '</b> (' + win.length + '일) · 총 <b>' + a.tot + '건</b> · 배정된 인원 <b>' + rows.length + '명</b>' + (rows.length ? ' · 평균 <b>' + (a.tot / rows.length).toFixed(1) + '회</b>' : '') + '</div>';
            r += rows.length ? '<table class="ywt"><thead><tr><th>순위</th><th>이름</th><th>배정 횟수</th><th>비율</th><th>마지막 배정</th></tr></thead><tbody>' + rows.map((q, i) => '<tr><td class="num">' + (i + 1) + '</td><td>' + simNm(q.n) + '</td><td class="bar"><i style="width:' + Math.round(q.c / mx * 100) + '%"></i><span>' + q.c + '</span></td><td class="num">' + Math.round(q.c / a.tot * 100) + '%</td><td>' + md(q.last) + '</td></tr>').join('') + '</tbody></table>' : '<div class="ywm">이 기간에는 배정 기록이 없습니다.</div>';
            h += '<div class="ywm">출처 <b>' + esc(asSrc || '이 PC 저장본') + '</b> · 기록 <b>' + days.length + '일</b> (' + md(days[0]) + ' ~ ' + md(lastK) + ') · 업무 <b>' + tasks.length + '개</b></div>';
            h += '<div class="asw"><div class="asl">' + list + '</div><div class="asr">' + r + '</div></div>';
            h += '<div class="ywn">같은 업무는 시간이 달라져도 하나로 셉니다. 부산 과학관 · 성남 임무받기 OFF · 무선충전 재시작은 시간대마다 따로 셉니다. 없음 · 후보 없음 · 관리자는 제외. 기록은 매일 06:30 에 admin 이 전날 업무일 표를 읽어 저장합니다 (06:30~06:59 사이 admin 이 켜져 있어야 합니다).</div>';
            return h;
        }
        let asSaving = false, asFailAt = 0;
        async function asDaily() {
            const t = new Date(), m = t.getHours() * 60 + t.getMinutes();
            if (m < 390 || m >= 420 || asSaving || asFailAt > Date.now()) return;   // 06:30 ~ 06:59 만
            const y = new Date(); y.setDate(y.getDate() - 1); const T = wdKey(y), doneK = 'bba_as_done_' + T;   // 06:30 의 daily_tasks.json = 전날 업무일 표
            if (lsGet(doneK, '') === '1') return;
            asSaving = true;
            try {
                const res = await fetch(TASKS_URL + '?t=' + Date.now(), { cache: 'no-store' }); if (!res.ok) throw new Error('daily_tasks.json HTTP ' + res.status);
                const tmN = {}, slN = {}, today = asParse(JSON.parse(await res.text()), tmN, slN); if (!Object.keys(today).length) { console.warn('[BBA] 배정 기록 건너뜀 — 업무표에 집계할 항목이 없음'); lsSet(doneK, '1'); return; }
                let ok = false;
                for (let i = 0; i < 2 && !ok; i++) {
                    let cur = null, fromSrv = false; try { const g = await fetch(AS_API + '?name=' + AS_NAME + '&t=' + Date.now(), { cache: 'no-store' }); if (g.ok) { const j = await g.json(); if (j && j.data && j.data.days) { cur = j.data; fromSrv = true; } } } catch (e) { /* 새로 씀 */ }
                    if (fromSrv && cur.days[T] && cur.slots && cur.slots[T]) { lsSet(doneK, '1'); lsSet(AS_LS, JSON.stringify(cur)); console.log('[BBA] 배정 기록 — 다른 PC 에서 이미 저장됨', T); return; }
                    if (!cur) cur = asRead();
                    const days = Object.assign({}, cur && cur.days || {}); days[T] = today; const keys = Object.keys(days).sort(), o = {}; keys.forEach(k => { o[k] = days[k]; });
                    const slAll = Object.assign({}, cur && cur.slots || {}); slAll[T] = slN; const slO = {}; Object.keys(slAll).sort().forEach(k => { slO[k] = slAll[k]; });   // 시각 기록(slots) — 그날 표의 칸을 시각과 함께 그대로 저장
                    const data = { v: 2, updated: new Date().toISOString(), days: o, tm: Object.assign({}, cur && cur.tm || {}, tmN), slots: slO }; lsSet(AS_LS, JSON.stringify(data));
                    try { const p = await fetch(AS_API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: AS_NAME, data }) }); const j = await p.json().catch(() => ({})); ok = !!(j && j.ok); } catch (e) { ok = false; }
                    if (!ok) await sleep(3000);
                }
                if (ok) { lsSet(doneK, '1'); console.log('[BBA] 배정 기록 저장', T, Object.keys(today).length + '개 업무'); } else { asFailAt = Date.now() + 5 * 60 * 1000; console.warn('[BBA] 배정 기록 서버 저장 실패 — 이 PC 에는 저장, 5분 뒤 다시 시도 (api/battery 가 이름 ' + AS_NAME + ' 를 받는지 확인)'); }
            } catch (e) { asFailAt = Date.now() + 5 * 60 * 1000; console.warn('[BBA] 배정 기록 오류:', e && e.message); }
            finally { asSaving = false; }
        }
        window.__bbAsSave = () => { try { localStorage.removeItem('bba_as_done_' + wdKey((() => { const y = new Date(); y.setDate(y.getDate() - 1); return y; })())); } catch (e) { /* 무시 */ } asFailAt = 0; return asDaily(); };   // 점검용(06:30~06:59 에만 동작)
        setInterval(() => { asDaily().catch(() => { /* 무시 */ }); }, 30 * 1000); setTimeout(() => { asDaily().catch(() => { /* 무시 */ }); }, 10000);
        let simBrief = false, simBriefTab = 'B';
        /* 📊 브리핑 — 한 배정안을 규칙 기준으로 채점해 보여준다. 탭 2개: 'B' = 이 PC 에서 돌린 새 수식 배정 / 'A' = 지금 daily_tasks.json 에 실제 반영된 값(관리자가 시트에서 정한 값).
           두 안은 달라도 둘 다 합리적일 수 있으므로 서로 비교해 틀렸다고 하지 않고, 각각 규칙을 얼마나 지켰는지만 본다. */
        function simBriefBody(R, tabKey) {
            const { P, A, B, mA, mB, sA, sB, ctx, d } = R, T = P.TL, isA = tabKey === 'A';
            const X = isA ? A : B, m = isA ? mA : mB, S = isA ? sA : sB;
            const U = SIM.buildUnits(d, true, false, ctx.tasks).filter(u => !ctx.tasks[u.rows[0]].fixed), sciU = U.filter(u => u.sci).length;
            const cnt = re => Object.keys(m.why).filter(i => (m.why[i] || []).some(w => re.test(w))).length;
            const N = S.per.length, pc = f => S.per.filter(f).length;
            const diff = T.filter((t, i) => !t.fixed && (B[i] || null) !== (A[i] || null)).length;
            const rv = (name, v, bad, note) => '<tr><td>' + name + '</td><td class="n ' + (bad ? 'ng' : 'ok') + '">' + v + '</td><td class="nt">' + (note || '') + '</td></tr>';
            const viol = (name, re, note) => { const c = cnt(re); return rv(name, c ? c + '칸 위반' : '지킴', c > 0, note || ''); };
            const zw = cnt(/가중치 2\.0 이상인 사람/);
            /* 서브 10·15·16시 규칙을 이 배정안이 실제로 반영했는지 — 담당자와 그 사람의 업무·서브 시간과의 거리를 그대로 보여준다 */
            const SR = SIM.subRule(), de = t => (t.de != null ? t.de : t.e);
            const subInfo = SR.H.map(H => {
                const nm = P.sub && P.sub[H]; if (!nm) return null;
                const mine = T.map((t, i) => ({ t, i })).filter(o => X[o.i] === nm && !o.t.fixed).sort((p, q) => p.t.s - q.t.s);
                let gap = null; mine.forEach(o => { const g = o.t.s >= H ? o.t.s - (H + 50) : (H - 10) - de(o.t); if (gap === null || g < gap) gap = g; });
                return { H, nm, ts: mine.map(o => rngB(o.t)), gap };
            }).filter(Boolean);
            function rngB(t) { return SIM.fmt(t.s) + (de(t) - t.s > 10 ? '~' + SIM.fmt(de(t)) : ''); }
            const subBad = cnt(/^서브 시간\(|서브와 연달아/);
            const subRv = rv('서브 10·15·16시 간격', !SR.gap ? '꺼짐' : (subBad ? subBad + '칸 위반' : '지킴'), SR.gap && subBad > 0, '');
            const rules = [
                rv('가중치 2.5 이하 (2.0 우선)', pc(p => p.w <= 2.5 + 1e-9) + '/' + N + '명', S.m.overW > 0, '최대 ' + S.maxW.toFixed(1) + (pc(p => p.w > 2 + 1e-9 && p.w <= 2.5 + 1e-9) ? ' · 2.0 초과 2.5 이하 ' + pc(p => p.w > 2 + 1e-9 && p.w <= 2.5 + 1e-9) + '명(허용)' : '') + (zw ? ' · 2.0 이상인 사람에게 일반 업무 2건 이상 ' + zw + '칸' : '')),
                rv('다중 포함 3건 이하 (불가피할 때만 4건)', pc(p => p.t + p.m + (p.sn || 0) <= 3) + '/' + N + '명', S.m.n5 > 0, S.m.n4 ? '4건 ' + (S.m.n4 - (S.m.n5 || 0)) + '명 · 5건 이상 ' + (S.m.n5 || 0) + '명 (4건까지는 허용 · 10·15·16시 서브 1건으로 침)' : '10·15·16시 서브는 1건으로 침'),
                rv('과학관: 다중 없는 인원 우선 배정', sciU ? (sciU - S.sciMon) + '/' + sciU + '칸' : '–', S.sciEx > 0, sciU ? '다중 無 인원이 맡을 수 있는 최대 ' + (sciU - S.sciMin) + '칸 · 다중 보유자가 받은 칸 ' + S.sciMon + (S.sciEx ? ' (' + S.sciEx + '칸 더 줄일 수 있음)' : '') : '오늘 과학관 업무 없음'),
                subRv,
                viol('과학관 하루 1회', /과학관 하루 2회/),
                viol('다중·서브 시간 겹침 / 과학관 정각 교대', /다중 교대|다중과 연달아|서브 시간|서브와 연달아|정각 교대/),
                viol('근무·휴게시간 / 본인 업무 겹침', /근무시간 밖|휴게시간|본인 다른 업무/),
                viol('08:50 출근 + 09시 과학관 우선 (다중 없는 07~16시 인원 우선)', /07·08·09시 다중이 없는/),
                viol('후보 없음 · 묶음 담당자 불일치', /후보 없음|근무표에 없는|묶음 업무인데/),
            ].join('');
            const pf = (name, v, note) => '<tr><td>' + name + '</td><td class="n">' + v + '</td><td class="nt">' + (note || '') + '</td></tr>';
            const pref = [
                pf('업무+다중 건수 편차', S.mn + '~' + S.mx + '건', '1건 이하 ' + S.low + '명 · 3건 이상 ' + S.high + '명'),
                pf('연속 3건 이상', S.chains + '명'),
                pf('10분 안에 붙은 업무', S.adjN + '쌍'),
                pf('퇴근 1시간 전 과학관 (07~16 · 08~17시)', S.lastHr + '칸', '가급적 피함'),
                pf('출근 직후 과학관 (오후조)', S.firstHr + '칸', '가급적 피함'),
                pf('10시 출근자의 10:00 업무', S.first10 + '칸', '가급적 피함'),
                pf('20:30 이후 업무를 오후조가 맡음', S.eveN ? S.pmN + '/' + S.eveN + '건' : '–', S.eveNon ? '오후조가 맡을 수 있는 ' + S.eveNon + '건을 야간조가 맡음' : ''),
            ].join('');
            const bad = Object.keys(m.why).map(Number).sort((a, b) => a - b);
            const ok = m.prob === 0 && S.m.overW === 0 && !S.m.n5;
            const verdict = '<div class="vd' + (ok ? '' : ' bad') + '">' + (ok ? '✅ <b>규칙 위반 0칸</b> — 가중치 2.5 · 다중 포함 4건 · 시간 겹침 모두 지킴.' : '⚠ <b>규칙 문제 ' + m.prob + '칸</b>' + (S.m.overW ? ' · 2.5 초과 ' + S.m.overW + '명' : '') + (S.m.n4 ? ' · 4건 이상 ' + S.m.n4 + '명' : '') + ' — 아래 위반 목록을 확인하세요.') +
                (S.sciEx > 0 ? ' 과학관 다중 無 우선은 ' + S.sciEx + '칸 아쉬움.' : '') + '</div>';
            const rng = t => { const de = t.de != null ? t.de : t.e; return SIM.fmt(t.s) + (de - t.s > 10 ? '~' + SIM.fmt(de) : ''); }, short = t => esc(String(t.t || '').replace(/^\s*\[[^\]]*\]\s*/, '').slice(0, 30));
            const badTbl = bad.length ? '<table><tr><th>시각</th><th>업무</th><th>배정자</th><th>위반 내용</th></tr>' + bad.slice(0, 20).map(i => '<tr><td class="n">' + rng(T[i]) + '</td><td>' + short(T[i]) + '</td><td class="n"' + (X[i] ? ' data-nm="' + esc(X[i]) + '"' : '') + '>' + esc(X[i] || '후보 없음') + '</td><td class="ng">' + esc((m.why[i] || []).join(' · ')) + '</td></tr>').join('') + '</table>' + (bad.length > 20 ? '<div class="sm">… 외 ' + (bad.length - 20) + '칸</div>' : '') : '<div class="sm">위반 칸 없음.</div>';
            const tab = (v, label) => '<button data-a="brt" data-v="' + v + '" class="' + (simBriefTab === v ? 'on' : '') + '">' + label + '</button>';
            const note = isA ? '현재 시트 값을 규칙으로 채점한 결과입니다 · 재배정안과 <b>' + diff + '</b>칸 다름 (다르다고 틀린 것은 아님)'
                : '재배정안을 규칙으로 채점한 결과입니다 · 현재 시트와 <b>' + diff + '</b>칸 다름 (배정표의 파란 칸)';
            const unl = (!R.err && ctx.unlisted && ctx.unlisted.length) ? '<div class="vd bad" style="margin-top:6px">⚠ <b>근무표에는 있는데 기본 배정되지 않아서 확인이 필요한 인원</b> (' + ctx.unlisted.length + '명): ' + ctx.unlisted.map(esc).join(', ') + '<div class="sm" style="margin:3px 0 0">다중 모니터링 · 서브 모니터링 · 07시 기본 배정 일일 업무 어디에도 이름이 없어 재배정 후보에서 빠졌습니다.</div></div>' : '';
            const unk = (!R.err && ctx.extra && ctx.extra.length) ? '<div class="vd bad" style="margin-top:6px">⚠ <b>근무표에 이름이 없는데 배정된 인원</b> (' + ctx.extra.length + '명): ' + ctx.extra.map(esc).join(', ') + '<div class="sm" style="margin:3px 0 0">긴급 투입일 수 있어 재배정 후보에는 포함했습니다. 근무시간·휴게시간을 알 수 없어 하루 종일 근무(휴게 없음)로 계산했으니 실제 근무시간을 확인하세요.</div></div>' : '';
            const offR = (!R.err && ctx.offRows && ctx.offRows.length) ? '<div class="vd bad" style="margin-top:6px">⚠ <b>근무표상 휴무·연차인데 배정된 인원</b> (' + [...new Set(ctx.offRows.map(o => o.n))].length + '명): ' + [...new Set(ctx.offRows.map(o => o.n))].map(esc).join(', ') + '<div class="sm" style="margin:3px 0 0">' + ctx.offRows.map(o => esc(o.n) + ' — ' + SIM.fmt(o.s) + ' ' + esc(o.txt) + (o.main ? ' (다중에도 이름이 있어 그대로 둠 — 직접 확인)' : (o.locked ? ' (09:01 전 잠금 칸이라 그대로 둠 — 직접 확인)' : ' → 후보에서 제외하고 재배정'))).join('<br>') + '</div></div>' : '';
            return verdict + offR + unl + unk +
                '<div class="sm" style="margin:4px 0 0">' + note + '</div>' +
                '<h4>① 필수 규칙 (위반 0이어야 정상)</h4><table><tr><th>규칙</th><th>결과</th><th>비고</th></tr>' + rules + '</table>' +
                '<h4>② 선호 항목 (강제 아님)</h4><table><tr><th>항목</th><th>결과</th><th>비고</th></tr>' + pref + '</table>' +
                '<h4>③ 위반 칸 (' + bad.length + ')</h4>' + badTbl +
                (ctx.lock && ctx.lock.size ? '<div class="sm">🔒 09:00 정각까지 시작하는 업무 ' + ctx.lock.size + '건은 07시 배정 그대로 고정이며, 배정자 복사에는 들어가지 않습니다 (그 다음 업무부터 복사).' + (bad.filter(i => ctx.lock.has(i)).length ? ' <span class="warn">⚠ 고정 업무 중 ' + bad.filter(i => ctx.lock.has(i)).length + '건은 규칙 위반 — 시트에서 직접 고쳐야 합니다.</span>' : '') + '</div>' : '');
        }
        let simMsg = '', simMsgT = 0, simBox = '';
        function simClose() { /* 상시 표시 — 닫지 않음 */ }
        simp.addEventListener('change', e => {   // 📋 배정 기록 — 처음 한 번 과거 요약 파일(assignment_stats_seed.json)을 올려 서버에 저장
            const f = e.target && e.target.id === 'bba-asf' ? e.target.files && e.target.files[0] : null; if (!f) return;
            f.text().then(t => asImport(t)).catch(() => { asMsg = '파일을 읽지 못했습니다'; simDraw(); }).finally(() => { try { e.target.value = ''; } catch (x) { /* 무시 */ } });
        });

        /* 이름을 누르면 커서 옆에 작은 팝업 — 그 사람이 이 배정표에서 맡은 다중 · 서브 · 일일 업무(가중치 · 건수 포함) */
        var simPop = null;   // var: 첫 화면 그리기(simDraw)가 이 줄보다 먼저 불려도 오류가 나지 않게
        function simPopClose() { if (simPop) { simPop.remove(); simPop = null; } }
        function simPersonPop(name, ev) {
            simPopClose();
            const pk = simPick(), R = pk.R; if (!R || !name) return;
            const P = R.P, per = ((R.sB && R.sB.per) || []).find(p => p.n === name), ppl = ((R.ctx && R.ctx.people) || []).find(p => p.name === name);
            const hs = o => Object.keys(o || {}).map(Number).filter(h => o[h] === name).sort((a, b) => a - b).map(h => SIM.fmt(h)).join(' · ');
            const mon = hs(P.main), sub = hs(P.sub), rows = [];
            P.TL.forEach((t, i) => { if (t.off) return; const n = t.fixed ? R.A[i] : R.B[i]; if (n === name) rows.push({ k: t.s < 420 ? t.s + 1440 : t.s, t, fx: !!t.fixed }); });
            rows.sort((a, b) => a.k - b.k);
            const cnt = per ? (per.t || 0) + (per.m || 0) + (per.sn || 0) : null;
            const sum = per ? '<div class="pps">가중치 <b' + (per.w > 2.5 + 1e-9 ? ' class="pw"' : '') + '>' + per.w.toFixed(1) + '</b> · 업무+다중 <b>' + cnt + '</b>건' + (per.chain >= 3 ? ' · 연속 ' + per.chain + '건' : '') + '</div>' : '';
            const li = (k, v) => '<div class="ppr"><span class="k">' + k + '</span><span class="v">' + v + '</span></div>';
            let body = '';
            if (mon) body += li('다중', esc(mon));
            if (sub) body += li('서브', esc(sub));
            body += rows.map(o => '<div class="ppt"><span class="tm">' + simRange(o.t) + '</span><span class="tx" title="' + esc(o.t.t) + '">' + (o.fx ? '🔒 ' : '') + esc(String(o.t.t || '').replace(/^\s*\[[^\]]*\]\s*/, '')) + '</span>' + (o.t.w > 0 ? '<span class="wc">' + o.t.w + '</span>' : '<span class="wc z"></span>') + '</div>').join('');
            if (!body) body = '<div class="pps">이 배정표에서 맡은 업무가 없습니다.</div>';
            const el = document.createElement('div'); el.className = 'bbpp';
            el.innerHTML = '<div class="pph"><span class="pn" style="--h:' + hue(name) + '">' + esc(name) + '</span><span class="pt">' + esc(ppl && ppl.time ? ppl.time : '') + '</span><button type="button" class="px" title="닫기">✕</button></div>' + sum + '<div class="ppb">' + body + '</div>';
            el.addEventListener('click', e => { if (e.target.closest('.px')) simPopClose(); });
            simp.appendChild(el); simPop = el;   // 패널 안에 둔다 — 패널이 보이면 팝업도 반드시 보임 (body 에 두면 사이트 쪽 레이어·배율에 가려지거나 어긋날 수 있음)
            const r = simp.getBoundingClientRect(), sc = (simp.offsetWidth ? r.width / simp.offsetWidth : 1) || 1, cx = ev && ev.clientX != null ? ev.clientX : r.left + 40, cy = ev && ev.clientY != null ? ev.clientY : r.top + 40;
            const w = el.offsetWidth, h = el.offsetHeight, CW = simp.clientWidth, CH = simp.clientHeight;
            let x = (cx - r.left) / sc - simp.clientLeft + 12, y = (cy - r.top) / sc - simp.clientTop + 14;
            if (x + w > CW - 8) x = Math.max(8, CW - w - 8);
            if (y + h > CH - 8) y = Math.max(8, (cy - r.top) / sc - simp.clientTop - h - 10);
            el.style.left = x + 'px'; el.style.top = y + 'px';
        }
        simp.addEventListener('click', e => { const n = e.target.closest('[data-nm]'); if (!n) return; e.stopPropagation(); simPersonPop(n.dataset.nm, e); });
        document.addEventListener('mousedown', e => { if (simPop && !simPop.contains(e.target)) simPopClose(); });
        document.addEventListener('keydown', e => { if (e.key === 'Escape' && simPop) simPopClose(); });
        simp.addEventListener('click', e => {
            const b = e.target.closest('[data-a]'); if (!b) return;
            const a = b.dataset.a;
            if (a === 'as') { asV = !asV; if (asV) { simBrief = false; asLoad(); return; } return simDraw(); }
            if (a === 'astab') { asTab = b.dataset.v || 'all'; return simDraw(); }
            if (a === 'aswin') { asWWin = b.dataset.v || 'all'; return simDraw(); }
            if (a === 'astask') { asSel = b.dataset.v || ''; return simDraw(); }
            if (a === 'asre') { asLoad(); return; }
            if (a === 'asimp') { const f = simp.querySelector('#bba-asf'); if (f) f.click(); return; }
            if (a === 'br') { asV = false; simBrief = !simBrief; return simDraw(); }
            if (a === 'brt') { simBriefTab = b.dataset.v === 'A' ? 'A' : b.dataset.v === 'E' ? 'E' : 'B'; if (simBriefTab === 'E') simView = 'err'; else if (simRes) simView = 'normal'; return simDraw(); }
            if (a === 'cp') {   // 배정자 1열 복사
                const withSub = false;
                const show = m => { simMsg = m; clearTimeout(simMsgT); simMsgT = setTimeout(() => { simMsg = ''; simDraw(); }, 12000); simDraw(); };
                simBox = '';
                if (simBusy) return show('<span class="warn">최적안을 찾는 중입니다 — 끝난 뒤 복사하세요.</span>');
                const pk = simPick(), cfg = pk.cfg, R = pk.R;
                if (!R) return show('<span class="warn">복사할 배정표가 없습니다 — 재배정하기를 먼저 누르세요.</span>');
                if (hash(cfg.txt) !== hash(lsGet('bba_tasks_cache', ''))) return show('<span class="warn">⚠ 지금의 daily_tasks.json 이 이 배정표와 달라 줄이 어긋날 수 있습니다. 재배정하기를 누른 뒤 복사하세요.</span>');
                let col; try { col = pk.err ? simColumnErr(R) : simColumn(R); } catch (e) {
                    if (!pk.err && /전체 행 파일에는 없는/.test(e.message || '')) {   // 두 파일이 서로 다른 때에 갱신된 경우: 전체 행 파일을 다시 받아 맞는지 확인하고, 그래도 어긋나면 어디가 다른지 알려 줌
                        (async () => {
                            try { const rf = await fetch(TASKS_FULL_URL + '?t=' + Date.now(), { cache: 'no-store' }); if (rf.ok) { const ft = await rf.text(); JSON.parse(ft); lsSet('bba_tasks_full', ft); } } catch (ef) { /* 아래에서 다시 확인 */ }
                            let again = null; try { simColumn(R); } catch (e2) { again = e2; }
                            show(again ? '<span class="warn">전체 행 파일을 다시 받아도 어긋납니다 — ' + esc(simMismatchInfo(R)) + ' (이 줄을 알려 주세요)</span>' : '<span class="warn">전체 행 파일이 오래돼 있어 방금 새로 받았습니다 — 복사를 한 번 더 누르세요.</span>');
                        })();
                        return show('<span class="warn">전체 행 파일을 다시 받는 중…</span>');
                    }
                    return show('<span class="warn">' + (e.message === 'NOFULL' ? '⚠ 휴무·관리자 행까지 담긴 daily_tasks_full.json 을 받지 못했습니다. daily_tasks.json 에는 그 행들이 빠져 있어서, 이 상태로 복사하면 시트와 줄이 밀립니다. (GAS 수정 후 다음 동기화가 끝나면 사용 가능)' : '복사 데이터를 만들지 못했습니다: ' + esc(e.message)) + '</span>'); }
                let text = col.text, nSub = 0;
                if (withSub) {   // 서브 모니터링 담당자: 다중 표와 같은 시각 순서(07시 → 다음날 06시) · 서브가 없는 시각은 빈 줄로 둬서 행 위치를 맞춤
                    if (pk.err) return show('<span class="warn">🆘 시트 에러용에서는 서브를 무시하므로(시트에 남은 어제 값) 서브를 함께 복사하지 않습니다. 배정자 1열 복사를 쓰세요.</span>');
                    const mt = Object.keys(R.P.main).map(Number).sort((x, y) => x - y), raw = {};
                    try { JSON.parse(cfg.txt).forEach(x => { const m = x && x.type === 'monitoring' && String(x.rawTime).match(/(\d{1,2}):(\d{2})/); if (m) { let v = +m[1] * 60 + +m[2]; if (v < 420) v += 1440; raw[v] = String(x.subUser == null ? '' : x.subUser); } }); } catch (e) { /* 아래에서 P.sub 사용 */ }
                    const subs = mt.map(t => String((R.P.sub && R.P.sub[t]) || raw[t] || '').replace(/[\r\n\t]+/g, ' ').trim());   // 시트 값 그대로(서브가 '후보 없음' 이면 그 글자도 그대로)
                    nSub = subs.length; text = col.text + '\n' + subs.join('\n');
                }
                simCopyText(text).then(ok => {
                    if (!ok) simBox = text;
                    const cut = s => esc(s.length > 26 ? s.slice(0, 26) + '…' : s), L = col.names.length;
                    show((ok ? '✔ <b>' + L + '줄</b>' + (withSub ? ' + 서브 <b>' + nSub + '줄</b>' : '') + ' 복사됨' + (col.skip ? ' (맨 앞 고정 업무 ' + col.skip + '줄은 제외 — 시트의 첫 줄 업무 행부터 붙여넣기)' : '') : '복사 실패') + ' · 첫 줄 <b>' + esc(col.names[0] || '') + '</b> (' + cut(col.heads[0] || '') + ') · 끝 줄 <b>' + esc(col.names[L - 1] || '') + '</b> (' + cut(col.heads[L - 1] || '') + ') — 시트 첫 행·끝 행과 맞는지 확인하세요');
                });
                return;
            }
            if (a === 're') {   // 재배정하기: 최신 daily_tasks.json 을 받아(실패하면 저장본) 그 값으로 일일 업무 배정을 다시 돌림
                asV = false;
                if (simBusy) return; simBusy = true; simProg = '최신 업무표 받는 중…'; simDraw();
                (async () => {
                    try { await loadTasks(); } catch (e) { /* 저장본 사용 */ }
                    try { const txt = lsGet('bba_tasks_cache', ''); if (txt) await simDo(txt); } finally { simBusy = false; simProg = ''; simDraw(); }
                })();
            }
        });
        $('bba-totb').addEventListener('click', () => { try { window.__bbTotToggle?.(); } catch (e) { console.warn('[BB] 합산 통계 오류:', e && e.message); } });   // 합산 통계 팝업 (SECTION 18)
        try { simDraw(); } catch (e) { console.warn('[BBA] 일일 업무 배정 첫 표시 실패:', e && e.message); }   // 상시 표시 — 처음 한 번 그림 (저장된 결과가 있으면 그대로)
        setInterval(() => { if (simp.classList.contains('open')) simDraw(); }, 60 * 1000);

        // 다른 레이아웃 영역을 누르면 열려 있는 패널(배달 로그 · 개입 현황 · 이석 현황 · 근무자)을 닫는다
        document.getElementById('bb').addEventListener('click', e => {
            const t = e.target; if (!(t instanceof Element)) return;
            if (!open.length || t.closest('#bba-dr, .bba-bar, #bba-ap, [id*="-pop"], [class*="-pop"], #bb-fbp')) return;
            // 업무표·다중 모니터링·오른쪽 영역은 어디를 눌러도 닫고, 그 밖(관제 센터 머리글 등)은 빈 영역을 눌렀을 때만 닫는다 (버튼·입력칸은 제외)
            if (t.closest('.bba-tasks, #bb-mm-page-multi, #bba-right, #bba-mmp') || !t.closest('button, a, input, select, textarea, label')) { open = []; applyOpen(); }
        }, true);
        try { drawMmp(); } catch (e) { /* 무시 */ }   // 처음 한 번 그림 (이후 업무표를 받을 때마다 · 30초마다 다시 그림)
        setInterval(drawMmp, 30 * 1000);

        // ───────── 순찰 진행 리마인더 (API 없이): 정해진 시각에 숨김 iframe 으로 NCC 를 열어 '전원 ON 인데 임무 진행 아님' 인 기체를 찾고,
        //   결과(이상 신호)를 vercel api/battery → monitoring_no_limit 저장소(bb_backup_patrol_remind.json)에 적어 둔다. 사용자 화면의 토스트는 remote_logic.js 가 이 파일을 읽어 띄운다.
        //   · 이상이면 2분 뒤 한 번 더 점검해 다시 기록 (최대 2회) · 순찰중단 목록에 있는 기체는 제외 · 점검 중 다른 자동 점검과 겹치지 않음 · 켜고 끄기: localStorage bba_pr_on = '0' 이면 끔
        const PR_API = 'https://multimonitoring.vercel.app/api/battery', PR_NAME = 'patrol_remind';
        const PR_RECHECK_MS = 2 * 60 * 1000, PR_GRACE_MS = 8 * 60 * 1000;   // 재점검 간격 · 시각이 지나도 이 시간 안이면 늦게라도 점검
        const PR_SLOTS = [
            { id: 46, label: '리센츠', times: ['09:00', '14:00'], units: ['잠실 리센츠 아파트 1호기', '잠실 리센츠 아파트 2호기'] },
            { id: 75, label: '엘스', times: ['10:30', '16:00'], units: ['잠실 엘스 아파트 1호기', '잠실 엘스 아파트 2호기'] },
            { id: 268, label: '가평자이', times: ['10:00', '15:00'], units: ['가평자이 1호기'] },
        ];
        const prOn = () => lsGet('bba_pr_on', '1') !== '0';
        const prDay = () => new Date().getFullYear() + '-' + pad(new Date().getMonth() + 1) + '-' + pad(new Date().getDate());
        const prKey = (id, t) => id + '|' + t;
        let prBusy = false, prSt = {}, prStDay = '';
        function prLoad() {   // 오늘 점검 기록 (새로고침해도 같은 시각을 다시 점검하지 않음)
            const d = prDay(); if (prStDay === d) return;
            prStDay = d; try { prSt = JSON.parse(lsGet('bba_pr_' + d, '{}')) || {}; } catch (e) { prSt = {}; }
            try { for (let i = localStorage.length - 1; i >= 0; i--) { const k = localStorage.key(i); if (k && /^bba_pr_\d{4}-/.test(k) && k !== 'bba_pr_' + d) localStorage.removeItem(k); } } catch (e) { /* 무시 */ }
        }
        const prSave = () => lsSet('bba_pr_' + prStDay, JSON.stringify(prSt));
        function prSusp(n, h) {   // 순찰중단 목록에 있는 기체인지 (전체 이름 · 짧은 이름('엘스 1') · 묶음 이름('엘스') 모두 확인)
            const short = PAT_NAME_MAP[n] || '', c = [n, short, n.replace(/\s*\d+호기.*$/, '')];
            if (short && /\s\d+$/.test(short)) c.push(short.replace(/\s*\d+$/, ''));
            for (const x of c) { if (!x) continue; for (const hh of [pad(h), String(h), h]) { const r = suspReason(x, hh); if (r) return r; } }
            return null;
        }
        async function prProbe(S, tag) {   // → { bad:[기체 이름], on:[전원 켜진 기체], susp:[순찰중단이라 제외한 기체], err }  (이상 = 전원 켜짐 ∧ 임무 진행 값이 빈 기체)
            const units = S.units.map(n => U(n));
            const r = await probeSite({ k: '순찰알림 ' + S.id, id: S.id, prog: true, pat: true, label: '순찰알림' }, units);   // pat: 다른 자동 점검의 진행 표시·감시와 분리 (동시에 돌아도 서로 영향 없음)
            if (!r || r.err) return { err: (r && r.err) || 'noread', bad: [], on: [], susp: [] };
            const h = new Date().getHours(), bad = [], on = [], susp = [];
            S.units.forEach(n => {
                const u = r.units[n];
                if (!u || !u.found || u.pw !== true) return;
                on.push(n);
                if (u.pg !== '') return;   // 임무 진행 값이 있으면 정상, 못 읽은 값(null)은 이상으로 보지 않음
                if (prSusp(n, h)) susp.push(n); else bad.push(n);
            });
            console.log('[BBA] 순찰알림 점검', S.id, tag, bad.length ? '이상: ' + bad.join(', ') : '이상 없음', r.units);
            return { err: null, bad, on, susp };
        }
        async function prWrite(key, rec) {   // 저장소의 파일을 읽어 오늘 항목만 갱신해 다시 쓴다 (한 번 실패하면 한 번 더)
            for (let i = 0; i < 2; i++) {
                try {
                    let cur = null; try { const g = await fetch(PR_API + '?name=' + PR_NAME + '&t=' + Date.now(), { cache: 'no-store' }); if (g.ok) cur = await g.json(); } catch (e) { /* 새로 씀 */ }
                    let data = cur && cur.data && typeof cur.data === 'object' ? cur.data : {};
                    if (data.day !== prDay() || !data.items) data = { day: prDay(), items: {} };
                    data.items[key] = rec;
                    const p = await fetch(PR_API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: PR_NAME, data }) });
                    const j = await p.json().catch(() => ({})); if (j && j.ok) return true;
                } catch (e) { /* 재시도 */ }
                await sleep(3000);
            }
            console.warn('[BBA] 순찰알림 기록 실패', key); return false;
        }
        let prCur = null;
        async function prRun(S, t, round) {
            const key = prKey(S.id, t), st = prSt[key] || (prSt[key] = { tries: 0 }), g1 = killGen;
            prBusy = true; prCur = S.id; try { drawCamp(); } catch (e) { /* 무시 */ }
            try {
                const t0 = Date.now();
                if (round === 1) { st.t1 = t0; st.tries++; st.w = 'run1'; } else { st.w = 'run2'; }
                prSave();
                const res = await prProbe(S, round === 1 ? '1차' : '2차');
                if (g1 !== killGen) { if (round === 1) { st.w = ''; st.nextTry = Date.now() + KILL_COOL_MS; } else st.w = 'done'; prSave(); return; }   // Kill All: 기록하지 않고 빠져나옴
                if (res.err) {   // 못 읽음: 1차는 최대 2번까지 1분 뒤 다시 시도, 2차는 포기
                    st['e' + round] = { at: Date.now(), err: res.err };
                    if (round === 1 && st.tries < 2) { st.w = ''; st.nextTry = Date.now() + 60000; } else st.w = 'done';
                    prSave(); return;
                }
                if (round === 1) {
                    const bad = res.bad; st.bad = bad; st.r1 = { at: Date.now(), on: res.on, bad, susp: res.susp }; delete st.e1;
                    prSave();
                    await prWrite(key, { r: 1, at: Date.now(), time: t, units: bad, next: bad.length ? st.t1 + PR_RECHECK_MS : 0 });
                    st.w = bad.length ? 'wait2' : 'done';
                } else {
                    const bad = res.bad.filter(n => (st.bad || []).includes(n));   // 1차에서도 이상이었던 기체 중 여전히 이상인 것만
                    st.r2 = { at: Date.now(), on: res.on, bad, susp: res.susp }; delete st.e2;
                    prSave();
                    await prWrite(key, { r: 2, at: Date.now(), time: t, units: bad, next: 0 });
                    st.w = 'done';
                }
                prSave();
            } catch (e) { console.warn('[BBA] 순찰알림 점검 오류:', e && e.message); st.w = round === 1 && st.tries < 2 ? '' : 'done'; st.nextTry = Date.now() + 60000; prSave(); }
            finally { prBusy = false; prCur = null; try { drawCamp(); } catch (e) { /* 무시 */ } }
        }
        function prNext() {   // 지금 시작해야 하는 순찰알림 점검 { S, t, round } (없으면 null)
            if (!prOn() || Date.now() < killUntil) return null;
            prLoad(); const now = Date.now(), d = new Date();
            for (const S of PR_SLOTS) for (const t of S.times) {
                const [hh, mm] = t.split(':').map(Number), due = new Date(d.getFullYear(), d.getMonth(), d.getDate(), hh, mm, 0).getTime();
                const st = prSt[prKey(S.id, t)];
                if (!st || st.w === '') {   // 1차
                    if (now >= due && now < due + PR_GRACE_MS && (!st || (st.tries < 2 && now >= (st.nextTry || 0)))) return { S, t, round: 1 };
                } else if (st.w === 'wait2' && now >= st.t1 + PR_RECHECK_MS) {   // 2차 (이상이었던 경우만)
                    if (now < st.t1 + PR_RECHECK_MS + PR_GRACE_MS) return { S, t, round: 2 };
                    st.w = 'done'; prSave();
                }
            }
            return null;
        }
        // 다른 점검과 시간이 겹치면 이 점검이 우선: 진행 중인 점검은 그대로 끝나게 두고(동시에 iframe 하나 더), 새 점검은 이 점검이 끝날 때까지 시작하지 않는다 (autoTick 이 prPending 을 확인)
        const prPending = () => { try { return prBusy || !!prNext(); } catch (e) { return false; } };
        function prTick() {
            try {
                if (prBusy) return;
                const nx = prNext(); if (nx) prRun(nx.S, nx.t, nx.round);
            } catch (e) { console.warn('[BBA] 순찰알림 확인 오류:', e && e.message); }
        }
        setTimeout(prTick, 8000);
        setInterval(prTick, 15 * 1000);   // 평소엔 시각만 로컬에서 비교 (요청·iframe 없음)

        // ───────── 시작 ─────────
        loadDay(); drawCamp();
        try { parseTasks(JSON.parse(lsGet('bba_tasks_cache', '[]'))); } catch (e) { tasks = []; }
        renderTasks(true);            // 저장본으로 먼저 그려 두고
        loadTasks();                  // 최신본을 받아 다시 그림
        setInterval(() => renderTasks(), 30 * 1000);       // 지연/현재 표시 + 07:00 초기화 감지
        setInterval(loadTasks, TASKS_REFRESH_MS);
        // 자동 점검: 15초마다 '시각이 된 업무가 있는가'만 로컬에서 확인 (평소엔 요청·iframe 없음). 켜자마자 밀린 업무가 있으면 시각 순서대로 한 사이트씩 점검
        setTimeout(autoTick, 4000);
        setInterval(autoTick, 15 * 1000);
        setTimeout(() => chiLoad(), 800); setInterval(() => chiLoad(), 10 * 60 * 1000);   // 최윤혁 근무표 (1시간 저장 · 업무일이 바뀌면 새 달/날짜 반영)
        document.addEventListener('visibilitychange', () => { if (!document.hidden) autoTick(); });
        window.bbaAuto = {   // 콘솔 도구: bbaAuto.state() 점검 기록 · bbaAuto.run(업무 일부 글자) 지금 점검 · bbaAuto.reset() 오늘 점검 기록 지우기
            state: () => { reloadAuto(); return JSON.parse(JSON.stringify(auto)); },
            list: () => buildAll().map(x => ({ 시각: x.t.head, 업무: x.t.body, 점검: hmOf(x.due), 기체: x.e.u.map(u => u.n + ' ' + wTxt(u.w)).join(', '), 사용: x.e.on })),
            run: q => { const t = tasks.find(x => x.auto && (x.head + x.body).includes(q)); if (!t) return '일치하는 점검 업무 없음'; forced.add(t.id); autoTick(); return t.head + ' ' + t.body; },
            camp: c => { if (!CAMP_AUTO[c]) return '등록된 사이트 점검이 아님: ' + Object.keys(CAMP_AUTO).join(', '); campForce.add(c); autoTick(); return c + ' 지금 점검'; },
            campState: () => JSON.parse(JSON.stringify(campAuto)),
            reset: () => { try { localStorage.removeItem(autoKey()); } catch (e) { /* 무시 */ } reloadAuto(); renderTasks(); },
            pr: () => JSON.parse(JSON.stringify(prSt)),   // 순찰알림 오늘 점검 기록
            probe: id => { const S = AUTO_SITES.find(x => x.id === +id); return S ? probeSite(S, S.units) : '등록된 사이트 번호가 아님'; },
        };
        console.log('[BBA] 관리자 확장 켜짐 (일일 업무표 · 펼침 그리드 · 캠핑장/HW/SW)');
    } catch (e) {
        console.warn('[BBA] 관리자 확장 초기화 실패 — 기존 보드 기능에는 영향 없음:', e && e.message);
    }
})();
