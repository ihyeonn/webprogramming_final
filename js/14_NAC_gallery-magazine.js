/*-----------필터
buttonSelector -> 필터 버튼
itemSelector -> 거를 li 
moreSelector -> 더보기
firstCount -> 처음 보이는 카드 수
step -> 더보기 누르면 더 보이게
---------------*/

/*----선택자에 맞는 요소 모두 가져오기------*/
function setupList(
  buttonSelector,
  itemSelector,
  moreSelector,
  firstCount,
  step,
) {
  const buttons = document.querySelectorAll(buttonSelector);
  const items = document.querySelectorAll(itemSelector);
  const moreButton = document.querySelector(moreSelector);

  let selected = 'all'; /*지금 선택된 필터*/
  let limit = firstCount; /*지금 보여 줄 카드 수*/

  function update() {
    let matched = 0; /*필터와 일치하는 카드 수*/
    let shown = 0; /*실제로 보이는 카드 수*/

    for (let k = 0; k < items.length; k++) {
      const category = items[k].getAttribute('data-category');

      if (selected === 'all' || selected === category) {
        matched++;
        if (shown < limit) {
          items[k].style.display = 'block'; /*limit보다 적으면 보이게*/
          shown++;
        } else {
          items[k].style.display = 'none'; /*limit 넘으면 안보임*/
        }
      } else {
        items[k].style.display = 'none'; /*필터랑 다르면 안보임*/
      }
    }

    /*matched>limit일때만 더보기 버튼 보임*/
    if (matched > limit) {
      moreButton.parentElement.style.display = 'block';
    } else {
      moreButton.parentElement.style.display = 'none';
    }
  }

  /*---------버튼마다 클릭 이벤트 붙이기-----------*/
  for (let i = 0; i < buttons.length; i++) {
    buttons[i].addEventListener('click', () => {
      /*모든 버튼 class 비워서 on 지움*/
      for (let j = 0; j < buttons.length; j++) {
        buttons[j].setAttribute('class', '');
      }

      /*방금 클릭한 거만 on 붙이기*/
      buttons[i].setAttribute('class', 'on');

      /*클릭한 버튼 읽기*/
      selected = buttons[i].getAttribute('data-filter');
      limit = firstCount;
      update();
    });
  }

  moreButton.addEventListener('click', () => {
    limit = limit + step;
    update();
  });
  update();
}
setupList(
  '#gallery-filters button',
  '#gallery-list li',
  '#gallery .more-btn',
  6,
  6,
);
setupList(
  '#magazine-filters button',
  '#magazine-list li',
  '#magazine .more-btn',
  3,
  3,
);

/*--------좋아요 버튼-------*/
const likeButtons = document.querySelectorAll('.like-btn');
const likeCounts = document.querySelectorAll('.like-count');
const likeHearts = document.querySelectorAll('.like-heart');

for (let i = 0; i < likeButtons.length; i++) {
  likeButtons[i].addEventListener('click', () => {
    /*글자 250 댓글을 숫자로 바꿈*/
    let count = parseInt(likeCounts[i].innerText);
    /*이미 눌러져있으면 취소 및 -1*/
    if (likeButtons[i].getAttribute('class') === 'like-btn on') {
      likeButtons[i].setAttribute('class', 'like-btn');
      likeHearts[i].innerText = '♡';
      count = count - 1;
    } else {
      /*안눌려져있으면 추가 및 +1*/
      likeButtons[i].setAttribute('class', 'like-btn on');
      likeHearts[i].innerText = '❤';
      count = count + 1;
    }

    likeCounts[i].innerText = count;
  });
}

/*-----인증샷 상세 팝업-------*/
const modal = document.querySelector('#photo-modal');
const modalImg = document.querySelector('#modal-img');
const modalTitle = document.querySelector('#modal-title');
const modalUser = document.querySelector('#modal-user');
const modalLikes = document.querySelector('#modal-likes');
const modalClose = document.querySelector('#modal-close');

const photoLinks = document.querySelectorAll('#gallery-list li a');
const photoImgs = document.querySelectorAll('#gallery-list li a img');
const photoTitles = document.querySelectorAll('#gallery-list h3');
const photoUsers = document.querySelectorAll('#gallery-list .cert-user');
const commentCounts = document.querySelectorAll('.comment-count');

/*------사진 누르면 팝업에 정보 등장-----*/
for (let i = 0; i < photoLinks.length; i++) {
  photoLinks[i].addEventListener('click', (event) => {
    event.preventDefault(); /*이거 해야 페이지가 맨 위로 튀지 않음(cause, href=#)*/

    modalImg.setAttribute('src', photoImgs[i].getAttribute('src'));
    modalImg.setAttribute('alt', photoImgs[i].getAttribute('alt'));
    modalTitle.innerText = photoTitles[i].innerText;
    modalTitle.innerText = photoUsers[i].innerText;

    modalLikes.innerText =
      '❤' + likeCounts[i].innerText + ' ' + commentCounts[i].innerText;
    modal.style.display = 'flex';
  });
}

/*-------팝업 단기-------*/
function closeModal() {
  modal.style.display = 'none';
}
modalClose.addEventListener('click', closeModal);

modal.addEventListener('click', (event) => {
  if (event.target === modal) {
    closeModal();
  }
});
