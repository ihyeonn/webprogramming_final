const activePointImage = "./images/14_banner_point_filled.svg";
const inactivePointImage = "./images/14_banner_point_unfilled.svg";

const hero = document.querySelector(".hero");
const backgrounds = document.querySelectorAll(".hero-background");
const points = document.querySelectorAll(".point");

let currentScene = 0;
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

// changeScene(0)은 같은 장면이므로 초기 포인트는 직접 설정합니다.
updateNavigation(0);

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

