// 주간보스 시급계산기 - 다중 캐릭터 지원 버전 (오류 수정 및 최적화)

// ★ 결정석 가격이 바뀌면 아래 날짜(마지막 결정석 패치일)도 함께 수정하세요. (보스 목록 위에 표시됨)
//   note를 채우면 날짜 옆에 괄호로 표시됩니다.
const BOSS_PRICE_INFO = {
    date: "2026.09.17",
    note: ""
};

// ★ 연도별 최저시급(원). 매년 7~8월 다음 해 금액이 확정되면 한 줄 추가하세요.
//   현재 날짜의 연도에 맞는 값을 자동으로 사용합니다. (해당 연도가 없으면 가장 최근 연도 값)
const MINIMUM_WAGE_BY_YEAR = {
    2026: 10320,
    2027: 10700
};

function getMinimumWage(date = new Date()) {
    const year = date.getFullYear();
    const years = Object.keys(MINIMUM_WAGE_BY_YEAR).map(Number).sort((a, b) => a - b);
    const applied = years.filter(y => y <= year).pop() || years[0];
    return { year: applied, wage: MINIMUM_WAGE_BY_YEAR[applied] };
}

let bossData = [
    { name: "스우", difficulties: { "노멀": 8350000, "하드": 48900000, "익스트림": 545000000 }, maxPartySize: 2, image: "/images/boss_v2/스우.jpg" },
    { name: "데미안", difficulties: { "노멀": 8750000, "하드": 46400000 }, image: "/images/boss_v2/데미안.jpg" },
    { name: "가디언 엔젤 슬라임", difficulties: { "노멀": 12700000, "카오스": 71300000 }, image: "/images/boss_v2/가디언엔젤슬라임.jpg" },
    { name: "루시드", difficulties: { "이지": 14900000, "노멀": 17800000, "하드": 59700000 }, image: "/images/boss_v2/루시드.jpg" },
    { name: "윌", difficulties: { "이지": 16100000, "노멀": 20500000, "하드": 73200000 }, image: "/images/boss_v2/윌.jpg" },
    { name: "더스크", difficulties: { "노멀": 22000000, "카오스": 66300000 }, image: "/images/boss_v2/더스크.jpg" },
    { name: "듄켈", difficulties: { "노멀": 23700000, "하드": 89600000 }, image: "/images/boss_v2/듄켈.jpg" },
    { name: "진 힐라", difficulties: { "노멀": 67600000, "하드": 100000000 }, image: "/images/boss_v2/진힐라.jpg" },
    { name: "선택받은 세렌", difficulties: { "노멀": 167000000, "하드": 302000000, "익스트림": 1840000000 }, image: "/images/boss_v2/세렌.jpg" },
    { name: "감시자 칼로스", difficulties: { "이지": 238000000, "노멀": 479000000, "카오스": 1230000000, "익스트림": 4104000000 }, image: "/images/boss_v2/칼로스.jpg" },
    { name: "최초의 대적자", difficulties: { "이지": 261000000, "노멀": 532000000, "하드": 1390000000, "익스트림": 4712000000 }, maxPartySize: 3, image: "/images/boss_v2/최초의대적자.jpg" },
    { name: "카링", difficulties: { "이지": 320000000, "노멀": 593000000, "하드": 1560000000, "익스트림": 5387000000 }, image: "/images/boss_v2/카링.jpg" },
    { name: "찬란한 흉성", difficulties: { "노멀": 576000000, "하드": 2678000000 }, maxPartySize: 3, image: "/images/boss_v2/찬란한흉성.jpg" },
    { name: "벨로나", difficulties: { "이지": 396000000, "노멀": 824000000, "하드": 2950000000 }, maxPartySize: 3, image: "/images/boss_v2/벨로나.jpg" },
    { name: "림보", difficulties: { "노멀": 995000000, "하드": 2385000000, "익스트림": 7500000000 }, maxPartySize: 3, image: "/images/boss_v2/림보.jpg" },
    { name: "발드릭스", difficulties: { "노멀": 1320000000, "하드": 3078000000, "익스트림": 9600000000 }, maxPartySize: 3, image: "/images/boss_v2/발드릭스.jpg" },
    { name: "유피테르", difficulties: { "노멀": 1560000000, "하드": 4845000000 }, maxPartySize: 3, image: "/images/boss_v2/유피테르.jpg" }
];

// bossOrder가 없는 기존 저장 데이터의 보스 순서 (벨로나 추가 이전)
const LEGACY_BOSS_ORDER = [
    "스우", "데미안", "가디언 엔젤 슬라임", "루시드", "윌", "더스크", "듄켈", "진 힐라",
    "선택받은 세렌", "감시자 칼로스", "최초의 대적자", "카링", "찬란한 흉성", "림보", "발드릭스", "유피테르"
];

let mCalData = {
    characters: [],
    activeIndex: 0
};

// 결정석 가격 기준일 · 적용 중인 최저시급 표시
function renderPriceInfo() {
    $('#boss-price-date').text(BOSS_PRICE_INFO.date);
    $('#boss-price-note').text(BOSS_PRICE_INFO.note ? `(${BOSS_PRICE_INFO.note})` : '');
    const minWage = getMinimumWage();
    $('#minimum-wage').text(`${minWage.wage.toLocaleString()}원`);
    $('#minimum-wage-year').text(`(${minWage.year}년)`);
}

function run_page_calculations() {
    renderPriceInfo();
    loadData();
    renderTabs();
    renderBossList();
    updateUI();
}

function loadData() {
    const saved = localStorage.getItem('mCal_weeklyBoss_v2');
    let parsed = null;
    try {
        parsed = saved ? JSON.parse(saved) : null;
    } catch (e) {
        parsed = null;
    }

    if (parsed && Array.isArray(parsed.characters) && parsed.characters.length > 0) {
        mCalData = parsed;
        if (normalizeData()) {
            localStorage.setItem('mCal_weeklyBoss_v2', JSON.stringify(mCalData));
        }
    } else {
        mCalData = { characters: [], activeIndex: 0, bossOrder: bossData.map(b => b.name) };
        addNewCharacter(false);
    }
}

// 보스 기본 설정값
function defaultBossConfig(boss) {
    return {
        difficulty: Object.keys(boss.difficulties).reverse()[0],
        partySize: 1,
        actualTime: 30
    };
}

// 저장된 설정이 현재 보스 데이터와 맞지 않으면 보정 (없어진 난이도, 인원 초과 등)
function sanitizeBossConfig(boss, config) {
    const fixed = Object.assign(defaultBossConfig(boss), config || {});
    if (!(fixed.difficulty in boss.difficulties)) {
        fixed.difficulty = defaultBossConfig(boss).difficulty;
    }
    const maxParty = boss.maxPartySize || 6;
    fixed.partySize = Math.min(Math.max(parseInt(fixed.partySize) || 1, 1), maxParty);
    fixed.actualTime = parseInt(fixed.actualTime);
    if (isNaN(fixed.actualTime) || fixed.actualTime < 0) fixed.actualTime = 30;
    return fixed;
}

// 저장 데이터는 보스를 인덱스로 기억하므로, 보스 목록이 바뀌면 이름 기준으로 인덱스를 다시 매핑
// 반환값: 데이터가 변경되었는지 여부
function normalizeData() {
    const currentOrder = bossData.map(b => b.name);
    const savedOrder = Array.isArray(mCalData.bossOrder) ? mCalData.bossOrder : LEGACY_BOSS_ORDER;
    const before = JSON.stringify(mCalData);

    mCalData.characters.forEach(char => {
        const oldConfigs = char.bossConfigs || {};
        const oldSelected = Array.isArray(char.selectedBosses) ? char.selectedBosses : [];
        const newConfigs = {};
        const newSelected = [];

        // 선택 순서는 유지하면서 새 인덱스로 변환
        oldSelected.forEach(oldIdx => {
            const newIdx = currentOrder.indexOf(savedOrder[oldIdx]);
            if (newIdx > -1 && !newSelected.includes(newIdx)) newSelected.push(newIdx);
        });

        bossData.forEach((boss, newIdx) => {
            const oldIdx = savedOrder.indexOf(boss.name);
            newConfigs[newIdx] = sanitizeBossConfig(boss, oldIdx > -1 ? oldConfigs[oldIdx] : null);
        });

        char.bossConfigs = newConfigs;
        char.selectedBosses = newSelected.slice(0, 12);
        if (typeof char.nickname !== 'string') char.nickname = "캐릭터";
    });

    mCalData.bossOrder = currentOrder;
    const active = parseInt(mCalData.activeIndex) || 0;
    mCalData.activeIndex = Math.min(Math.max(active, 0), mCalData.characters.length - 1);

    return JSON.stringify(mCalData) !== before;
}

function saveBossData() {
    localStorage.setItem('mCal_weeklyBoss_v2', JSON.stringify(mCalData));
    updateUI();
}

function addNewCharacter(shouldSave = true) {
    const newChar = {
        nickname: "신규 캐릭터 " + (mCalData.characters.length + 1),
        selectedBosses: [],
        bossConfigs: {}
    };
    
    bossData.forEach((boss, idx) => {
        newChar.bossConfigs[idx] = defaultBossConfig(boss);
    });

    mCalData.characters.push(newChar);
    mCalData.activeIndex = mCalData.characters.length - 1;
    
    if (shouldSave) {
        saveBossData();
        renderTabs();
        renderBossList();
    }
}

function deleteCharacter(index, event) {
    if (event) event.stopPropagation();
    if (mCalData.characters.length <= 1) {
        alert("최소 한 개의 캐릭터는 있어야 합니다.");
        return;
    }
    if (confirm(`'${mCalData.characters[index].nickname}' 캐릭터를 삭제하시겠습니까?`)) {
        mCalData.characters.splice(index, 1);
        if (mCalData.activeIndex >= mCalData.characters.length) {
            mCalData.activeIndex = mCalData.characters.length - 1;
        }
        saveBossData();
        renderTabs();
        renderBossList();
    }
}

function switchCharacter(index) {
    mCalData.activeIndex = index;
    saveBossData();
    renderTabs();
    renderBossList();
    updateUI(); // 행 내부 수치를 즉시 다시 계산하여 채움
}

function updateNickname(val) {
    mCalData.characters[mCalData.activeIndex].nickname = val;
    saveBossData();
    renderTabs();
}

function renderTabs() {
    const tabContainer = $('#character-tabs');
    tabContainer.find('.char-tab').remove();
    
    mCalData.characters.forEach((char, idx) => {
        const isActive = idx === mCalData.activeIndex;
        const tab = $(`
            <div class="char-tab ${isActive ? 'active' : ''}" onclick="switchCharacter(${idx})">
                <span class="tab-text">${char.nickname}</span>
                <button class="delete-char-btn" onclick="deleteCharacter(${idx}, event)">×</button>
            </div>
        `);
        tabContainer.find('.add-char-btn').before(tab);
    });

    $('#char-nickname').val(mCalData.characters[mCalData.activeIndex].nickname);
}

function renderBossList() {
    const container = $('#boss-list-container');
    container.empty();
    
    const currentChar = mCalData.characters[mCalData.activeIndex];

    bossData.forEach((boss, index) => {
        const config = currentChar.bossConfigs[index];
        const isSelected = currentChar.selectedBosses.includes(index);
        
        let difficultyOptions = Object.keys(boss.difficulties).map(d => 
            `<option value="${d}" ${config.difficulty === d ? 'selected' : ''}>${d}</option>`
        ).join('');
        
        let maxParty = boss.maxPartySize || 6;
        let partyOptions = '';
        for (let i = 1; i <= maxParty; i++) {
            partyOptions += `<option value="${i}" ${config.partySize == i ? 'selected' : ''}>${i}인</option>`;
        }

        // 이미지: 160px 썸네일(_s.jpg, 데스크탑) / 720px 배너(.jpg, 모바일 카드) 중 화면에 맞는 것만 로드
        const thumbImage = boss.image.replace(/\.jpg$/, '_s.jpg');

        let bossRow = `
            <div class="boss-row ${isSelected ? 'selected' : ''}" data-boss-index="${index}">
                <span class="boss-name">
                    <img src="${thumbImage}" srcset="${thumbImage} 160w, ${boss.image} 720w" sizes="(max-width: 960px) 100vw, 72px"
                        class="boss-icon" alt="${boss.name}" loading="lazy" decoding="async" onerror="this.style.display='none'">
                    <span class="boss-name-text">${boss.name}</span>
                </span>
                <span class="boss-difficulty">
                    <select onchange="updateBossConfig(${index}, 'difficulty', this.value)">${difficultyOptions}</select>
                </span>
                <span class="party-size-per-boss">
                    <select onchange="updateBossConfig(${index}, 'partySize', this.value)">${partyOptions}</select>
                </span>
                <span class="crystal-price" id="per-person-meso-${index}">0</span>
                <span class="clear-time-per-boss" id="clear-time-${index}">0</span>
                <span class="actual-clear-time">
                    <input type="number" value="${config.actualTime}" onchange="updateBossConfig(${index}, 'actualTime', this.value)" placeholder="분">
                </span>
                <span class="hourly-rate-won" id="hourly-rate-${index}">0</span>
            </div>
        `;
        container.append(bossRow);
    });

    // 이벤트 위임 방식으로 변경 (더 안정적)
    container.off('click', '.boss-row').on('click', '.boss-row', function(e) {
        if ($(e.target).is('select, input, option')) return;
        
        const idx = $(this).data('boss-index');
        const selectedIdx = currentChar.selectedBosses.indexOf(idx);
        
        if (selectedIdx > -1) {
            currentChar.selectedBosses.splice(selectedIdx, 1);
            $(this).removeClass('selected');
        } else {
            if (currentChar.selectedBosses.length >= 12) {
                alert('캐릭터당 최대 12개까지 선택 가능합니다.');
                return;
            }
            currentChar.selectedBosses.push(idx);
            $(this).addClass('selected');
        }
        saveBossData(); // saveBossData 내부에서 updateUI 호출함
    });
}

function updateBossConfig(bossIdx, key, val) {
    const currentChar = mCalData.characters[mCalData.activeIndex];
    if (key === 'partySize' || key === 'actualTime') {
        val = parseInt(val) || 0;
    }
    currentChar.bossConfigs[bossIdx][key] = val;
    saveBossData();
}

function updateUI() {
    // 전역 변수가 정의되지 않았을 경우를 대비한 방어 로직
    const currentMeso = typeof vPresentMeso !== 'undefined' ? Number(String(vPresentMeso).replace(/,/g, '')) : 0;
    const currentMepo = typeof vPresentMepo !== 'undefined' ? Number(String(vPresentMepo).replace(/,/g, '')) : 0;
    const oneHunMilValue = typeof oneHunMil !== 'undefined' ? oneHunMil : 100000000;

    const MINIMUM_WAGE_PER_HOUR = getMinimumWage().wage;
    const MINIMUM_WAGE_PER_MINUTE = MINIMUM_WAGE_PER_HOUR / 60;
    
    let accountTotalMeso = 0;
    let accountTotalMinutes = 0;

    mCalData.characters.forEach((char, charIdx) => {
        let charMeso = 0;
        let charMinutes = 0;

        bossData.forEach((boss, bIdx) => {
            const config = char.bossConfigs[bIdx];
            const price = boss.difficulties[config.difficulty];
            const perPersonMeso = price / config.partySize;
            const perPersonWon = (perPersonMeso / oneHunMilValue) * currentMeso;

            // 현재 활성화된 캐릭터의 행 UI만 업데이트
            if (charIdx === mCalData.activeIndex) {
                $(`#per-person-meso-${bIdx}`).text(Math.floor(perPersonMeso).toLocaleString());
                let maxTime = (perPersonWon > 0) ? perPersonWon / MINIMUM_WAGE_PER_MINUTE : 0;
                $(`#clear-time-${bIdx}`).text(Math.floor(maxTime));
                
                if (config.actualTime > 0) {
                    let hourly = (perPersonWon / config.actualTime) * 60;
                    $(`#hourly-rate-${bIdx}`).text(Math.floor(hourly).toLocaleString());
                } else {
                    $(`#hourly-rate-${bIdx}`).text('0');
                }
            }

            if (char.selectedBosses.includes(bIdx)) {
                charMeso += perPersonMeso;
                charMinutes += config.actualTime;
            }
        });

        if (charIdx === mCalData.activeIndex) {
            $('#selected-boss-count').text(`${char.selectedBosses.length} / 12`);
            $('#weekly-profit').text(`${Math.floor(charMeso).toLocaleString()} 메소`);
            
            // 현금 및 메포 계산 추가
            let charWon = (charMeso / oneHunMilValue) * currentMeso;
            let charMepo = (charMeso / oneHunMilValue) * currentMepo;
            $('#weekly-profit-won-val').text(`${Math.floor(charWon).toLocaleString()} 원`);
            $('#weekly-profit-mepo-val').text(`${Math.floor(charMepo).toLocaleString()} p`);

            $('#total-clear-time-hours').text(`${charMinutes}분 (${(charMinutes / 60).toFixed(1)}시간)`);
            
            let charHourly = (charMinutes > 0) ? charWon / (charMinutes / 60) : 0;
            $('#total-weekly-hourly-wage').text(`${Math.floor(charHourly).toLocaleString()} 원`);
        }

        accountTotalMeso += charMeso;
        accountTotalMinutes += charMinutes;
    });

    $('#total-char-count').text(`${mCalData.characters.length}`);
    $('#account-total-profit').text(`${Math.floor(accountTotalMeso).toLocaleString()} 메소`);
    
    // 계정 합계 현금 및 메포 계산 추가
    let accountWon = (accountTotalMeso / oneHunMilValue) * currentMeso;
    let accountMepo = (accountTotalMeso / oneHunMilValue) * currentMepo;
    $('#account-total-profit-won-val').text(`${Math.floor(accountWon).toLocaleString()} 원`);
    $('#account-total-profit-mepo-val').text(`${Math.floor(accountMepo).toLocaleString()} p`);

    $('#account-total-time').text(`${accountTotalMinutes}분 (${(accountTotalMinutes / 60).toFixed(1)}시간)`);
    
    let accountHourly = (accountTotalMinutes > 0) ? accountWon / (accountTotalMinutes / 60) : 0;
    $('#account-hourly-wage').text(`${Math.floor(accountHourly).toLocaleString()} 원`);
}

function copyWeeklyBossResult() {
    const currentChar = mCalData.characters[mCalData.activeIndex];
    let text = `[메산기 주간보스 시급 결과]\n`;
    text += `캐릭터: ${currentChar.nickname}\n`;
    text += `선택보스: ${$('#selected-boss-count').text()}\n`;
    text += `메소수익: ${$('#weekly-profit').text()}\n`;
    text += `현금수익: ${$('#weekly-profit-won-val').text()}\n`;
    text += `메포수익: ${$('#weekly-profit-mepo-val').text()}\n`;
    text += `소요시간: ${$('#total-clear-time-hours').text()}\n`;
    text += `시급환산: ${$('#total-weekly-hourly-wage').text()}\n`;
    
    text += `\n--------------계정 합계--------------\n`;
    text += `총 캐릭터: ${$('#total-char-count').text()}명\n`;
    text += `총 메소수익: ${$('#account-total-profit').text()}\n`;
    text += `총 현금수익: ${$('#account-total-profit-won-val').text()}\n`;
    text += `총 메포수익: ${$('#account-total-profit-mepo-val').text()}\n`;
    text += `총 소요시간: ${$('#account-total-time').text()}\n`;
    text += `계정 시급: ${$('#account-hourly-wage').text()}\n`;
    
    text += `\n--------------시세 기준--------------\n`;
    text += `1억당 ${vPresentMeso}원 / ${vPresentMepo}메포`;

    navigator.clipboard.writeText(text).then(() => {
        alert("주간보스 계산 결과가 복사되었습니다.");
    });
}
