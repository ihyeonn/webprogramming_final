console.log("JS 정상 실행됨");

(function () {
  const activePointImage = "./images/14_banner_point_filled.svg";
  const inactivePointImage = "./images/14_banner_point_unfilled.svg";

  const hero = document.querySelector(".hero");
  const backgrounds = document.querySelectorAll(".hero-background");
  const points = document.querySelectorAll(".point");

  let currentScene = 1;
  let isAnimating = false;

  function updateNavigation(index) {
    for (let i = 0; i < points.length; i++) {
      const img = points[i].querySelector("img");

      if (i === index) {
        img.src = activePointImage;
        points[i].classList.add("active");
      } else {
        img.src = inactivePointImage;
        points[i].classList.remove("active");
      }

      points[i].setAttribute("aria-pressed", i === index);
    }
  }

  function changeScene(index) {
    // 전환 중 입력과 현재 장면의 재선택은 무시합니다.
    if (isAnimating || currentScene === index) {
      return;
    }

    isAnimating = true;

    let oldBackground = backgrounds[currentScene];
    let newBackground = backgrounds[index];

    oldBackground.style.zIndex = 0;
    newBackground.style.zIndex = 1;
    newBackground.style.opacity = 0;

    let opacity = 0;

    // 스톱워치 실습처럼 setTimeout으로 자기 자신을 다시 호출합니다.
    function fade() {
      opacity = opacity + 0.05;

      if (opacity >= 1) {
        newBackground.style.opacity = 1;
        oldBackground.style.opacity = 0;

        currentScene = index;
        isAnimating = false;
      } else {
        // 기존 배경은 그대로 두어 전환 도중 빈 화면이 보이지 않게 합니다.
        newBackground.style.opacity = opacity;
        setTimeout(fade, 30);
      }
    }

    hero.setAttribute("data-scene", points[index].dataset.scene);
    updateNavigation(index);
    setTimeout(fade, 30);
  }

  for (let i = 0; i < points.length; i++) {
    points[i].addEventListener("mouseover", function () {
      changeScene(i);
    });

    // 모바일 터치와 키보드 버튼 실행도 지원합니다.
    points[i].addEventListener("click", function () {
      changeScene(i);
    });
  }

  // HTML과 동일하게 두 번째 장면에서 시작합니다.
  updateNavigation(currentScene);

  // Animate the whole logo once when the page finishes loading.
  const logo = document.querySelector(".hero-logo");

  let logoOpacity = 0;
  let logoTop = 56;

  function animateLogo() {
    logoOpacity = logoOpacity + 0.025;
    logoTop = logoTop - 0.15;

    if (logoOpacity >= 1) {
      logo.style.opacity = 1;
      logo.style.top = "50%";
    } else {
      logo.style.opacity = logoOpacity;
      logo.style.top = logoTop + "%";

      setTimeout(animateLogo, 25);
    }
  }

  function startLogoAnimation() {
    logo.style.opacity = 0;
    logo.style.top = "56%";

    logoOpacity = 0;
    logoTop = 56;

    setTimeout(animateLogo, 25);
  }

  window.addEventListener("load", startLogoAnimation);

  // 배경 전환 및 로고 등장과 독립적으로 아이콘만 움직입니다.
  const scrollIcon = document.querySelector(".scroll-icon");

  let scrollOffset = 0;
  let scrollDirection = 1;

  function animateScroll() {
    if (!scrollIcon) {
      return;
    }

    scrollOffset = scrollOffset + scrollDirection * 0.25;

    if (scrollOffset >= 8) {
      scrollOffset = 8;
      scrollDirection = -1;
    }

    if (scrollOffset <= 0) {
      scrollOffset = 0;
      scrollDirection = 1;
    }

    scrollIcon.style.top = scrollOffset + "px";

    setTimeout(animateScroll, 25);
  }

  window.addEventListener("load", animateScroll);
})();
