(function () {
  // 버튼 클릭 → 서비스 구분 → 기존 HTML의 텍스트와 선택 상태 변경.
  function showService(type) {
    const title = document.getElementById("detail-title");
    const text = document.getElementById("detail-text");

    if (type === 1) {
      title.innerText = "도전과 성장";
      text.innerText = "한 걸음씩 산을 오르며 나만의 목표에 도전해 보세요. 함께 걷는 사람들과 산행의 경험을 나누고, 작은 성취를 쌓으며 몸과 마음의 성장을 기록합니다.";
    } else if (type === 2) {
      title.innerText = "기록과 공유";
      text.innerText = "산에서 만난 빛과 바람, 오래 기억하고 싶은 풍경을 사진과 글로 남겨 보세요. 서로의 기록을 감상하고 생각을 나누며 다음 산행의 영감을 발견합니다.";
    } else {
      title.innerText = "Our Service";
      text.innerText = "오른쪽 서비스의 자세히 보기 버튼을 선택해 보세요.";
    }

    document.getElementById("challenge-btn").setAttribute("aria-pressed", type === 1);
    document.getElementById("gallery-btn").setAttribute("aria-pressed", type === 2);
    document.getElementById("challenge-service").classList.toggle("is-selected", type === 1);
    document.getElementById("gallery-service").classList.toggle("is-selected", type === 2);
    document.getElementById("service-detail").hidden = type !== 1 && type !== 2;
    const resetButton = document.getElementById("service-reset");
    if (resetButton) resetButton.hidden = type !== 1 && type !== 2;
  }

  document.getElementById("challenge-btn").addEventListener("click", function () {
    showService(1);
  });
  document.getElementById("gallery-btn").addEventListener("click", function () {
    showService(2);
  });
  document.getElementById("service-reset")?.addEventListener("click", function () {
    showService(0);
    // 초기화 버튼이 숨겨지므로 첫 서비스 버튼으로 키보드 초점을 돌려줍니다.
    document.getElementById("challenge-btn").focus();
  });
})();
