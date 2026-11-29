// Frame 6 전용: 다른 홈 스크립트와 변수를 분리합니다.
(async function () {
  // JSON?? ??? ?? ? DOM ??? ?????? ?????.
  if (!(await window.nacHomeReady)) return;
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function startSlide(trackId, direction, startPosition) {
    const track = document.getElementById(trackId);
    if (!track) return;
    const container = track.parentElement;
    const group = track.querySelector(".card-group");
    const groupWidth = group.offsetWidth;
    if (groupWidth === 0) return;

    // 이동 범위는 -groupWidth ~ 0: 화면 너비에 묶음 하나를 더 확보합니다.
    function fillTrack() {
      const required = Math.ceil(container.clientWidth / groupWidth) + 1;
      while (track.children.length < required) {
        const copy = group.cloneNode(true);
        copy.setAttribute("aria-hidden", "true");
        track.appendChild(copy);
      }
      while (track.children.length > required) {
        track.lastElementChild.remove();
      }
    }
    fillTrack();
    window.addEventListener("resize", fillTrack);

    let position = startPosition;
    let isPaused = container.matches(":hover");
    const speed = 0.6; // 20ms마다 0.6px → 초당 약 30px
    track.style.transform = `translateX(${position}px)`;

    setInterval(function () {
      if (isPaused || motion.matches || document.hidden) return;
      position += speed * direction;
      // 동일한 묶음 길이만큼 옮겨 반복 경계에서도 화면을 이어 줍니다.
      if (position <= -groupWidth) position += groupWidth;
      if (position > 0) position -= groupWidth;
      track.style.transform = `translateX(${position}px)`;
    }, 20);

    container.addEventListener("mouseenter", function () { isPaused = true; });
    container.addEventListener("mouseleave", function () { isPaused = false; });
  }
  startSlide("top-track", -1, -10);
  startSlide("bottom-track", 1, -134);
})();
