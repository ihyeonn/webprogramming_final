// home의 콘텐츠를 한 번만 불러오고, 두 애니메이션에 완료 시점을 공유합니다.
window.nacHomeReady = (async function () {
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
    for (const src of images) {
      const card = createElement("div", "story-card");
      card.appendChild(createImage(src, "", 225, 225));
      group.appendChild(card);
    }
    return group;
  }

  try {
    const response = await fetch("./json/14_NAC_home.json");
    if (!response.ok) throw new Error("Home JSON HTTP " + response.status);
    const data = await response.json();
    const isText = value => typeof value === "string" && value.trim().length > 0;
    // 현재 데스크톱 CSS는 다섯 개의 산 카드를 기준으로 배치합니다.
    if (!Array.isArray(data.mountains) || data.mountains.length !== 5 ||
        !data.mountains.every(mountain => mountain &&
          [mountain.name, mountain.description, mountain.image, mountain.alt].every(isText)) ||
        !data.community ||
        ![data.community.topImages, data.community.bottomImages].every(images =>
          Array.isArray(images) && images.length > 0 && images.every(isText))) {
      throw new Error("Home JSON 데이터 형식을 확인해 주세요.");
    }

    const cards = document.createDocumentFragment();
    data.mountains.forEach((mountain, index) => {
      if (index > 0) {
        const connection = createElement("div", "connection path-" + index);
        connection.setAttribute("aria-hidden", "true");
        connection.appendChild(createElement("div", "line-dashed"));
        connection.appendChild(createElement("div", "line-solid"));
        cards.appendChild(connection);
      }
      const card = createElement("article", "mountain-card card-" + (index + 1));
      const imageBox = createElement("div", "mountain-image");
      imageBox.appendChild(createImage(mountain.image, mountain.alt, 560, 651));
      const info = createElement("div", "mountain-info");
      const title = document.createElement("h3");
      title.textContent = mountain.name;
      const description = document.createElement("p");
      description.textContent = mountain.description;
      info.append(title, description);
      card.append(imageBox, info);
      cards.appendChild(card);
    });

    content.replaceChildren(cards);
    document.getElementById("top-track").replaceChildren(createSlideGroup(data.community.topImages));
    document.getElementById("bottom-track").replaceChildren(createSlideGroup(data.community.bottomImages));
    return true;
  } catch (error) {
    console.error("홈 콘텐츠를 불러오지 못했습니다.", error);
    const message = "콘텐츠를 불러오지 못했습니다. 잠시 후 새로고침해 주세요.";
    const status = document.createElement("p");
    status.setAttribute("role", "status");
    status.textContent = message;
    content.replaceChildren(status);
    gallery.removeAttribute("aria-hidden");
    const galleryStatus = status.cloneNode(true);
    gallery.replaceChildren(galleryStatus);
    return false;
  } finally {
    content.setAttribute("aria-busy", "false");
  }
})();
