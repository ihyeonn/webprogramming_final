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
