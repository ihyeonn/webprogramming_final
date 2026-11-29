// Keep Frame 3 variables separate from the home/header scripts.
(async function () {
  // JSON?? ??? ?? ? DOM ??? ?????? ?????.
  if (!(await window.nacHomeReady)) return;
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

  // Use layout coordinates, unaffected by the card's reveal transform.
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

  // setTimeout repeats DOM updates; elapsed time keeps the duration consistent.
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

  function revealCard(index, complete) {
    animate(800, function (progress) {
      cards[index].style.opacity = progress;
      cards[index].style.transform = "translateY(" + 50 * (1 - progress) + "px)";
    }, complete);
  }

  function drawLine(index, complete) {
    animate(1000, function (progress) {
      lines[index].style.width = progress * 100 + "%";
    }, complete);
  }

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
})();
