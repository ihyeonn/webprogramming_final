const scenes = [
  "./images/14_banner_midnight.jpg",
  "./images/14_banner_morning.jpg",
  "./images/14_banner_afternoon.jpg",
  "./images/14_banner_night.jpg"
];

// 배너 위 활성 / 비활성 점
const activePointImage = "./images/14_banner_point_filled.svg";
const inactivePointImage = "./images/14_banner_point_unfilled.svg";
let currentScene = 0;

const hero = document.querySelector(".hero");
const background = document.querySelector(".hero-background");
const points = document.querySelectorAll(".point");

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
  currentScene = index;
  background.style.backgroundImage = `url("${scenes[currentScene]}")`;
  hero.setAttribute("data-scene", points[currentScene].dataset.scene);
  updateNavigation(currentScene);
}

// click으로 작동 eventlisnter 사용함.
for (let i = 0; i < points.length; i++) {
  points[i].addEventListener("click", function () {
    changeScene(i);
  });
}

// 최초 화면: 점 순서대로.
changeScene(1);
