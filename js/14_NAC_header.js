const header = document.getElementById("header");

header.innerHTML = `
  <header class="header">
    <div class="header-inner">
      <a href="./14_NAC_home.html" class="logo"><img src="./images/14_logo.svg" width="378" height="160" alt="NAC 홈" /></a>
      <nav class="nav">
        <a href="./14_NAC_challenge.html">챌린지</a>
        <a href="./14_NAC_gallery-magazine.html">갤러리</a>
        <a href="./14_NAC_community.html">커뮤니티</a>
      </nav>
      <div class="jigi-menu">
        <button type="button" class="jigi-button" aria-expanded="false" aria-controls="jigi-panel">나의 지기들 <span class="jigi-chevron" aria-hidden="true">⌄</span></button>
        <section id="jigi-panel" class="jigi-panel" aria-labelledby="jigi-title" hidden>
          <div class="jigi-heading"><h2 id="jigi-title">나의 산행 활동</h2></div>
          <div class="jigi-list" aria-live="polite"></div>
          <div class="jigi-links">
            <a href="./14_NAC_community.html#my-activities">내 활동 전체 보기 <span aria-hidden="true">→</span></a>
            <a href="./14_NAC_community.html#hiking">새로운 지기 찾기 <span aria-hidden="true">→</span></a>
          </div>
        </section>
      </div>
    </div>
  </header>
`;

// 다른 페이지의 전역 변수와 분리하고, 커뮤니티의 기존 저장 데이터를 사용합니다.
(function initJigiMenu() {
  const menu = header.querySelector(".jigi-menu");
  const button = header.querySelector(".jigi-button");
  const panel = header.querySelector(".jigi-panel");
  const list = header.querySelector(".jigi-list");

  const hover = window.matchMedia("(hover: hover) and (pointer: fine)");
  let catalog = null;
  let failed = false;
  let closeTimer;

  function readArray(key) {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      return Array.isArray(value) ? value : [];
    } catch (error) {
      return [];
    }
  }

  function renderGroup(title, hikes, emptyMessage, message) {
    const section = document.createElement("section");
    section.className = "jigi-group";
    const heading = document.createElement("h3");
    heading.textContent = title;
    if (!message) {
      const count = document.createElement("span");
      count.className = "jigi-count";
      count.textContent = hikes.length + "건";
      heading.append(count);
    }
    section.append(heading);
    if (message || !hikes.length) {
      const text = document.createElement("p");
      text.className = "jigi-empty";
      text.textContent = message || emptyMessage;
      section.append(text);
    } else {
      hikes.slice(0, 3).forEach((hike) => {
        const item = document.createElement("a");
        item.className = "jigi-item";
        item.href = "./14_NAC_community.html#my-activities";
        const name = document.createElement("strong");
        name.textContent = hike.mountain + " 산행";
        const date = document.createElement("span");
        date.textContent = hike.date;
        const meeting = document.createElement("span");
        meeting.textContent = hike.meeting;
        item.append(name, date, meeting);
        section.append(item);
      });
    }
    list.append(section);
  }

  function render() {
    const ids = readArray("nacApplications").map(String);
    const created = readArray("nacCreatedHikes").filter((hike) => hike && typeof hike === "object");
    const applied = created.concat(catalog || [])
      .filter((hike) => hike && ids.includes(String(hike.id)));
    list.replaceChildren();
    let message = "";
    if (ids.length && !catalog) {
      message = failed ? "신청한 산행 정보를 불러오지 못했어요. 잠시 후 다시 확인해 주세요." : "신청한 산행을 불러오는 중이에요.";
    }
    renderGroup("내가 신청한 산행", applied,
      ids.length ? "신청한 산행 정보를 찾을 수 없어요. 내 활동을 확인해 주세요." : "아직 신청한 산행이 없어요. 새로운 지기를 만나보세요!", message);
    // 모집글은 저장된 데이터를 읽기만 하므로 JSON 로딩 실패 시에도 표시합니다.
    renderGroup("내가 모집한 산행", created, "아직 올린 모집글이 없어요.");
  }
  function setOpen(open) {
    clearTimeout(closeTimer);
    panel.hidden = !open;
    button.setAttribute("aria-expanded", String(open));
    if (open) render();
  }

  menu.addEventListener("mouseenter", () => {
    if (hover.matches) setOpen(true);
  });
  menu.addEventListener("mouseleave", () => {
    if (hover.matches) closeTimer = setTimeout(() => {
      if (!menu.contains(document.activeElement)) setOpen(false);
    }, 160);
  });
  button.addEventListener("click", (event) => {
    // 마우스로 호버한 직후 클릭해도 메뉴가 갑자기 닫히지 않습니다.
    if (event.detail > 0 && hover.matches) setOpen(true);
    else setOpen(panel.hidden);
  });
  button.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      panel.querySelector("a").focus();
    }
  });
  menu.addEventListener("focusout", (event) => {
    if (!menu.contains(event.relatedTarget)) setOpen(false);
  });
  document.addEventListener("click", (event) => {
    if (!menu.contains(event.target)) setOpen(false);
  });
  menu.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !panel.hidden) {
      event.stopPropagation();
      setOpen(false);
      button.focus();
    }
  });
  panel.addEventListener("click", (event) => {
    if (event.target.closest("a")) setOpen(false);
  });
  // Read current applications whenever the menu opens; community owns all writes.
  function openLinkedActivities() {
    if (window.location.hash !== "#my-activities") return;
    const activityButton = document.getElementById("myApplicationBtn");
    if (!activityButton) return;
    activityButton.click();
    const closeButton = document.getElementById("closeDrawer");
    if (closeButton) closeButton.focus();
    history.replaceState(null, "", window.location.pathname + window.location.search);
  }
  window.addEventListener("hashchange", openLinkedActivities);
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", openLinkedActivities, { once: true });
  } else {
    openLinkedActivities();
  }
  window.addEventListener("storage", (event) => {
    if (!event.key || ["nacApplications", "nacCreatedHikes"].includes(event.key)) render();
  });
  window.addEventListener("pageshow", render);
  render();
  fetch("./json/14_NAC_community.json")
    .then((response) => {
      if (!response.ok) throw new Error("Failed to load hikes");
      return response.json();
    })
    .then((data) => {
      if (!Array.isArray(data.hikes)) throw new Error("Invalid hikes");
      catalog = data.hikes;
      render();
    })
    .catch(() => { failed = true; render(); });
})();
