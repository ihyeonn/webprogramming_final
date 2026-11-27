/*-----------필터---------------*/
/*----선택자에 맞는 요소 모두 가져오기------*/
function setupFilter(buttonSelector, itemSelector) {
  const buttons = document.querySelectorAll(buttonSelector);
  const items = document.querySelectorAll(itemSelector);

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
      const selected = buttons[i].getAttribute('data-filter');

      for (let k = 0; k < items.length; k++) {
        const category = items[k].getAttribute('data-category');

        if (selected === 'all' || selected === category) {
          items[k].style.display = 'block';
        } else {
          items[k].style.display = 'none';
        }
      }
    });
  }
}
setupFilter('#gallery-filters button', '#gallery-list li');
setupFilter('#magazine-filters button', '#magasize-list li');
