function initHomeChallenge() {
  const challenge = document.querySelector(".challenge");
  if (!challenge) return;
  const content = challenge.querySelector(".challenge-content");
  const cards = challenge.querySelectorAll(".mountain-card");
  const images = challenge.querySelectorAll(".mountain-image img");
  const connections = challenge.querySelectorAll(".connection");
  const lines = challenge.querySelectorAll(".line-solid");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let stage = 0;
  let timer;

  // 카드의 실제 배치 좌표를 기준으로 연결선 위치와 각도 계산해주기 (등장 효과로 움직인 위치는 제외)
  function positionConnections() {
    for (let i = 0; i < connections.length; i++) {
      const path = connections[i];
      if (window.innerWidth <= 700) {
        path.style.left = "";
        path.style.top = "";
        path.style.width = "";
        path.style.transform = "";
        continue;
      }
      const from = cards[i];
      const to = cards[i + 1];
      const fromImage = from.querySelector(".mountain-image");
      const toImage = to.querySelector(".mountain-image");
      const x1 = from.offsetLeft + (i % 2 === 0 ? 0 : from.offsetWidth);
      const y1 = from.offsetTop + fromImage.offsetHeight / 2;
      const x2 = to.offsetLeft + (i % 2 === 0 ? to.offsetWidth : 0);
      const y2 = to.offsetTop + toImage.offsetHeight / 2;
      const dx = x2 - x1;
      const dy = y2 - y1;
      path.style.left = x1 + "px";
      path.style.top = y1 + "px";
      path.style.width = Math.sqrt(dx * dx + dy * dy) + "px";
      path.style.transform = "rotate(" + Math.atan2(dy, dx) + "rad)";
    }
  }

  // 경과 시간으로 진행률을 계산해서 애니메이션 공통 실행해주기 (끝나면 다음 동작 실행)
  function animate(duration, update, complete) {
    const start = Date.now();
    function tick() {
      const progress = Math.min((Date.now() - start) / duration, 1);
      update(progress);
      if (progress < 1) timer = setTimeout(tick, 16);
      else complete();
    }
    tick();
  }

  // 투명도와 세로 위치를 바꿔서 산행 카드가 아래에서 서서히 나타나게 해주기
  function revealCard(index, complete) {
    animate(800, function (progress) {
      cards[index].style.opacity = progress;
      cards[index].style.transform = "translateY(" + 50 * (1 - progress) + "px)";
    }, complete);
  }

  // 선 너비를 0%에서 100%까지 늘려서 연결선 그려주기
  function drawLine(index, complete) {
    animate(1000, function (progress) {
      lines[index].style.width = progress * 100 + "%";
    }, complete);
  }

  // 스크롤 위치에 따라 이미지를 위아래로 움직여서 패럴랙스 효과 주기
  function updateParallax() {
    for (let i = 0; i < images.length; i++) {
      const rect = images[i].parentElement.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) continue;
      // On small screens, limit movement to the available image overscan.
      const limit = Math.min(25, rect.height * 0.075);
      const distance = window.innerHeight / 2 - (rect.top + rect.height / 2);
      const offset = Math.max(-limit, Math.min(limit, distance * 0.08));
      images[i].style.transform = "translateY(" + offset + "px)";
    }
  }

  // 화면에 들어온 위치와 진행 단계를 확인해서 카드 등장 → 연결선 → 다음 카드 순서로 실행해주기
  function handleScroll() {
    if (motion.matches) return;
    updateParallax();
    const threshold = window.innerHeight * 0.9;
    if (stage === 0 && content.getBoundingClientRect().top < threshold) {
      stage = 1;
      revealCard(0, function () {
        stage = 2;
        handleScroll();
      });

      //첫 카드를 보여준 후, 연결선과 다음 카드의 애니메이션을 3단계씩 반복
    } else if (stage >= 2 && (stage - 2) % 3 === 0 && (stage - 2) / 3 < connections.length) {
      const index = (stage - 2) / 3;
      if (connections[index].getBoundingClientRect().top >= threshold) return;
      stage = 3 + index * 3;
      drawLine(index, function () {
        stage = 4 + index * 3;
        revealCard(index + 1, function () {
          stage = 5 + index * 3;
          // Recheck even after a fast scroll has stopped.
          handleScroll();
        });
      });
    }
  }

  // 실행 중인 타이머를 멈추고 카드와 연결선을 완성 상태로 표시해서 애니메이션 생략
  function finishMotion() {
    clearTimeout(timer);
    stage = 2 + connections.length * 3;
    for (let i = 0; i < cards.length; i++) {
      cards[i].style.opacity = 1;
      cards[i].style.transform = "none";
      images[i].style.transform = "none";
    }
    for (let i = 0; i < lines.length; i++) lines[i].style.width = "100%";
  }

  // 연결선 위치와 카드 초기 상태를 설정하고 스크롤·화면 크기 변경 등의 이벤트 등록해주기
  function initChallenge() {
    positionConnections();
    if (motion.matches) finishMotion();
    else {
      for (let i = 0; i < cards.length; i++) {
        cards[i].style.opacity = 0;
        cards[i].style.transform = "translateY(50px)";
      }
    }
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", function () {
      positionConnections();
      handleScroll();
    });
    window.addEventListener("load", function () {
      positionConnections();
      handleScroll();
    });
    window.addEventListener("pageshow", handleScroll);
    motion.addEventListener("change", function () {
      if (motion.matches) finishMotion();
      else handleScroll();
    });
    handleScroll();
  }
  initChallenge();
}
