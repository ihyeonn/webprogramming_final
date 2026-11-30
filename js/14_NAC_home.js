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
  }

  // 두 번째 장면에서 시작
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

(function () {
  // 버튼 클릭 -> 서비스 상세보기
  function showService(type) {
    const title = document.getElementById("detail-title");
    const text = document.getElementById("detail-text");

    if (type === 1) {
      title.innerText = "도전과 성장";
      text.innerText = "한 걸음씩 산을 오르며 나만의 목표에 도전해 보세요. 함께 걷는 사람들과 산행의 경험을 나누고, 작은 성취를 쌓으며 몸과 마음의 성장을 명산 100과 함께 기록합니다.";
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
  }

  document.getElementById("challenge-btn").addEventListener("click", function () {
    showService(1);
  });
  document.getElementById("gallery-btn").addEventListener("click", function () {
    showService(2);
  });
})();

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

function initHomeCommunity() {
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function startSlide(trackId, direction, startPosition) {
    const track = document.getElementById(trackId);
    if (!track) return;
    const container = track.parentElement;
    const group = track.querySelector(".card-group");
    const groupWidth = group.offsetWidth;
    if (groupWidth === 0) return;

    // 화면 너비에 묶음 하나를 더 확보합니다.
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
    const speed = 0.6;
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
}

// 홈 콘텐츠를 생성한 뒤 챌린지와 커뮤니티 애니메이션을 초기화합니다.
(function () {
  const content = document.querySelector(".challenge-content");
  const gallery = document.querySelector(".community-gallery");

  function createImage(src, alt, width, height) {
    const image = document.createElement("img");
    image.src = src;
    image.alt = alt;
    image.width = width;
    image.height = height;
    image.loading = "lazy";
    return image;
  }

  function createElement(tag, className) {
    const element = document.createElement(tag);
    element.className = className;
    return element;
  }

  function createSlideGroup(images) {
    const group = createElement("div", "card-group");
    for (let i = 0; i < images.length; i++) {
      const card = createElement("div", "story-card");
      card.appendChild(createImage(images[i], "", 225, 225));
      group.appendChild(card);
    }
    return group;
  }

  function validateData(data) {
    const message = "Home JSON 데이터 형식을 확인해 주세요.";
    if (!data) throw new Error(message);
    // 현재 데스크톱 CSS는 다섯 개의 산 카드를 기준으로 배치합니다.
    if (!Array.isArray(data.mountains)) throw new Error(message);
    if (data.mountains.length !== 5) throw new Error(message);

    for (let i = 0; i < data.mountains.length; i++) {
      const mountain = data.mountains[i];
      if (!mountain) throw new Error(message);
      const fields = [mountain.name, mountain.description, mountain.image, mountain.alt];
      for (let j = 0; j < fields.length; j++) {
        if (typeof fields[j] !== "string") throw new Error(message);
        if (fields[j].trim().length === 0) throw new Error(message);
      }
    }

    if (!data.community) throw new Error(message);
    const imageGroups = [data.community.topImages, data.community.bottomImages];
    for (let i = 0; i < imageGroups.length; i++) {
      const images = imageGroups[i];
      if (!Array.isArray(images)) throw new Error(message);
      if (images.length === 0) throw new Error(message);
      for (let j = 0; j < images.length; j++) {
        if (typeof images[j] !== "string") throw new Error(message);
        if (images[j].trim().length === 0) throw new Error(message);
      }
    }
  }

  fetch("./json/14_NAC_home.json")
    .then(function (response) {
      if (!response.ok) throw new Error("Home JSON HTTP " + response.status);
      return response.json();
    })
    .then(function (data) {
      validateData(data);
      content.innerHTML = "";
      for (let index = 0; index < data.mountains.length; index++) {
        const mountain = data.mountains[index];
        if (index > 0) {
          const connection = createElement("div", "connection path-" + index);
          connection.setAttribute("aria-hidden", "true");
          connection.appendChild(createElement("div", "line-dashed"));
          connection.appendChild(createElement("div", "line-solid"));
          content.appendChild(connection);
        }
        const card = createElement("article", "mountain-card card-" + (index + 1));
        const imageBox = createElement("div", "mountain-image");
        imageBox.appendChild(createImage(mountain.image, mountain.alt, 560, 651));
        const info = createElement("div", "mountain-info");
        const title = document.createElement("h3");
        title.textContent = mountain.name;
        const description = document.createElement("p");
        description.textContent = mountain.description;
        info.appendChild(title);
        info.appendChild(description);
        card.appendChild(imageBox);
        card.appendChild(info);
        content.appendChild(card);
      }

      const topTrack = document.getElementById("top-track");
      const bottomTrack = document.getElementById("bottom-track");
      topTrack.innerHTML = "";
      topTrack.appendChild(createSlideGroup(data.community.topImages));
      bottomTrack.innerHTML = "";
      bottomTrack.appendChild(createSlideGroup(data.community.bottomImages));
      content.setAttribute("aria-busy", "false");
      initHomeChallenge();
      initHomeCommunity();
    })
    .catch(function (error) {
      console.error("홈 콘텐츠를 불러오지 못했습니다.", error);
      const message = "콘텐츠를 불러오지 못했습니다. 잠시 후 새로고침해 주세요.";
      const status = document.createElement("p");
      status.setAttribute("role", "status");
      status.textContent = message;
      content.innerHTML = "";
      content.appendChild(status);
      gallery.removeAttribute("aria-hidden");
      const galleryStatus = status.cloneNode(true);
      gallery.innerHTML = "";
      gallery.appendChild(galleryStatus);
      content.setAttribute("aria-busy", "false");
    });
})();

// Reveal the banner once; hover scales only the inner text.
(() => {
  const gallery = document.querySelector('#gallery.gallery');
  if (!gallery) return;

  // Keep photo pairs aligned after font loading and responsive resizing.
  const canvas = gallery.querySelector('.gallery-canvas');
  const share = gallery.querySelector('.gallery-word.share');
  const korea = gallery.querySelector('.gallery-word.korea');
  function alignPhotos() {
    canvas.style.setProperty('--share-width', share.getBoundingClientRect().width + 'px');
    canvas.style.setProperty('--korea-width', korea.getBoundingClientRect().width + 'px');
  }
  const wordObserver = new ResizeObserver(alignPhotos);
  wordObserver.observe(share);
  wordObserver.observe(korea);
  alignPhotos();

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const words = gallery.querySelectorAll('.gallery-word span');
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    word.addEventListener('mouseover', () => {
      if (!reducedMotion.matches) word.style.transform = 'scale(1.07)';
    });
    word.addEventListener('mouseout', () => {
      word.style.transform = 'scale(1)';
    });
  }

  if (reducedMotion.matches) return;
  gallery.classList.add('gallery-motion-ready');

  function revealGallery() {
    const bounds = gallery.getBoundingClientRect();
    if (bounds.top < window.innerHeight * 0.85 && bounds.bottom > 0) {
      gallery.classList.add('gallery-visible');
      window.removeEventListener('scroll', revealGallery);
      window.removeEventListener('resize', revealGallery);
    }
  }

  window.addEventListener('scroll', revealGallery, { passive: true });
  window.addEventListener('resize', revealGallery);
  // Flush the initial hidden state so direct navigation also transitions.
  gallery.getBoundingClientRect();
  revealGallery();
})();
