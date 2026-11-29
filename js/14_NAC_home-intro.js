(function () {
  // 숫자가 화면에 처음 들어오면 빠르게 증가하다가 4,440에서 멈춥니다.
  const mountainCount = document.getElementById("mountain-count");
  const mountainCountValue = document.getElementById("mountain-count-value");
  let mountainNumber = 0;
  const mountainTarget = 4440;
  let mountainStarted = false;

  function countUpMountains() {
    const step = Math.ceil((mountainTarget - mountainNumber) / 12);
    mountainNumber += step;
    mountainCountValue.textContent = mountainNumber.toLocaleString("en-US") + "+";

    if (mountainNumber < mountainTarget) {
      setTimeout(countUpMountains, 22);
    }
  }

  function checkMountainScroll() {
    if (!mountainCount || mountainStarted) {
      return;
    }

    const position = mountainCount.getBoundingClientRect();
    if (position.top < window.innerHeight && position.bottom > 0) {
      mountainStarted = true;
      window.removeEventListener("scroll", checkMountainScroll);
      window.removeEventListener("resize", checkMountainScroll);

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        mountainCountValue.textContent = "4,440+";
        return;
      }

      countUpMountains();
    }
  }

  if (mountainCount && mountainCountValue) {
    // JavaScript를 사용하지 못할 때는 HTML의 최종 수치가 그대로 보입니다.
    mountainCountValue.textContent = "0+";
    window.addEventListener("scroll", checkMountainScroll, { passive: true });
    window.addEventListener("resize", checkMountainScroll);
    window.addEventListener("load", checkMountainScroll);
    checkMountainScroll();
  }
})();
