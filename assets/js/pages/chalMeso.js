// 챌섭메소수입 페이지의 계산을 담당하는 함수 (사이드바 미사용, 자체 4입력)

// 메소마켓 수수료 (메소와 메포 구매 계산식의 realMepo = 1% 기준)
var CHAL_MARKET_FEE = 0.01;

function run_page_calculations() {
    fn_chalMeso();

    // 이 페이지 전용 입력 이벤트 리스너
    $("#genMeso, #genMepo, #rudiMeso, #rudiMepo").off("keyup change").on("keyup change", function() {
        saveData();
        fn_chalMeso();
    });
}

function chalNum(v) {
    return v ? Number(String(v).replace(/,/g, '')) : 0;
}

// 손익분기 챌섭(수출처) 라운지 메소 시세
//  = 출발서버 메소가격 × (목적지 메포가격 ÷ 출발 메포가격) ÷ (1 - 메소마켓 수수료)
//  · 경매장 수수료는 직접구매·수입 양쪽에서 상쇄되어 손익분기에는 영향 없음.
function chalBreakEven(srcMeso, srcMepo, destMepo) {
    if (srcMepo <= 0) return 0;
    var marketRate = 1 - CHAL_MARKET_FEE;
    var fx = destMepo / srcMepo; // 서버 간 왕복 환율 배율
    return Math.round(srcMeso * fx / marketRate);
}

// 각 행 출력: 정보가 완비되면 손익분기 안내, 아니면 안내 메시지
function chalSetRow(id, ok, breakEven, missingMsg) {
    if (ok && breakEven > 0) {
        $("#" + id).html("챌섭 메소가격이 <strong style='color:#e67e22;'>" + breakEven.toLocaleString('ko-KR') + "원</strong> 이상이면 수입하세요");
    } else {
        $("#" + id).html("<span style='color:#999;'>" + missingMsg + "</span>");
    }
}

function fn_chalMeso() {
    var genMeso  = chalNum($("#genMeso").val());   // 일반섭 라운지 메소가격
    var genMepo  = chalNum($("#genMepo").val());   // 일반섭 메포가격(메소마켓)
    var rudiMeso = chalNum($("#rudiMeso").val());  // 루디섭 라운지 메소가격
    var rudiMepo = chalNum($("#rudiMepo").val());  // 루디섭 메포가격(메소마켓)

    var genOk  = genMeso > 0 && genMepo > 0;
    var rudiOk = rudiMeso > 0 && rudiMepo > 0;

    // 1) 일반섭 → 일반챌섭 (동일권, 환율 1:1) : 일반섭 정보 필요
    chalSetRow("chalRow1", genOk,
        chalBreakEven(genMeso, genMepo, genMepo),
        "일반섭 정보를 입력해주세요");

    // 2) 일반섭 → 루디챌섭 (교차) : 출발=일반, 목적지 메포=루디 → 일반섭 + 루디 메포 필요
    chalSetRow("chalRow2", genOk && rudiMepo > 0,
        chalBreakEven(genMeso, genMepo, rudiMepo),
        "일반섭과 루디섭 정보를 입력해주세요");

    // 3) 루디섭 → 일반챌섭 (교차) : 출발=루디, 목적지 메포=일반 → 루디섭 + 일반 메포 필요
    chalSetRow("chalRow3", rudiOk && genMepo > 0,
        chalBreakEven(rudiMeso, rudiMepo, genMepo),
        "일반섭과 루디섭 정보를 입력해주세요");

    // 4) 루디섭 → 루디챌섭 (동일권, 환율 1:1) : 루디섭 정보 필요
    chalSetRow("chalRow4", rudiOk,
        chalBreakEven(rudiMeso, rudiMepo, rudiMepo),
        "루디섭 정보를 입력해주세요");
}
