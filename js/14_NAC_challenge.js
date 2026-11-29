// 인증지 파일, 인증 기준, 지도에서 쓰는 상태를 모아둠.
const DATA_URL = "./json/14_NAC_challenge.json";
const STORAGE_KEY = "nacCertRecords";
const PROGRAM_ID = "m100";
const CHALLENGE_TOTAL = 100;
const CERT_RADIUS = 200; // 시연용 반경(m)

let places = [];
let items = [];
let itemById = {};
let map, zoneCircle, myOverlay;
let openItem = null;
let myPos = null;
let demoMode = false;
let mobileView = "map";
let selectedPlace = null;
let locationRequest = 0;

function showToast(message) {
  const toast = document.getElementById("cpToast");
  toast.innerText = message;
  toast.style.display = "block";
  setTimeout(() => { toast.style.display = "none"; }, 2500);
}

function getSpotText(place) {
  if (place.alt > 0) return `${place.spot} | ${place.alt}m`;
  return place.spot;
}

function isMobile() {
  return window.innerWidth <= 768;
}

function getRecords() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
}

// 실제 인증과 데모 기록은 따로 집계함.
function isCurrentRecord(record) {
  return record.programId === PROGRAM_ID && Boolean(record.demo) === demoMode;
}

function isCertified(placeId) {
  return getRecords().some(record => record.placeId === placeId && isCurrentRecord(record));
}

// 위도와 경도로 지구 표면을 따라 잰 두 지점 사이의 거리를 m로 구함.
function getDistance(lat1, lng1, lat2, lng2) {
  const R = 6371000;
  const toRad = (deg) => deg * Math.PI / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a = Math.pow(Math.sin(dLat / 2), 2)
          + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.pow(Math.sin(dLng / 2), 2);
  return 2 * R * Math.asin(Math.sqrt(a));
}

function formatDistance(meter) {
  if (meter < 1000) return Math.round(meter) + "m";
  return Math.round(meter / 100) / 10 + "km";
}

// 지도를 만들고 인증지마다 마커와 목록 항목을 붙임.
function initMap() {
  map = new kakao.maps.Map(document.getElementById("cpMap"), {
    center: new kakao.maps.LatLng(35.9367, 126.8088),
    level: 13
  });
  map.addControl(new kakao.maps.MapTypeControl(), kakao.maps.ControlPosition.TOPRIGHT);
  map.addControl(new kakao.maps.ZoomControl(), kakao.maps.ControlPosition.RIGHT);
  const clusterer = new kakao.maps.MarkerClusterer({ map: map, averageCenter: true, minLevel: 10 });
  zoneCircle = new kakao.maps.Circle({
    center: map.getCenter(), radius: CERT_RADIUS, strokeWeight: 2, strokeColor: "#2D635C",
    strokeOpacity: 0.9, strokeStyle: "dash", fillColor: "#2D635C", fillOpacity: 0.12
  });

  for (const place of places) createItem(place);
  clusterer.addMarkers(items.map(item => item.marker));

  kakao.maps.event.addListener(map, "click", (mouseEvent) => {
    if (demoMode) setMyPosition({ lat: mouseEvent.latLng.getLat(), lng: mouseEvent.latLng.getLng(), accuracy: 5, demo: true });
  });

  const bounds = new kakao.maps.LatLngBounds();
  for (const item of items) bounds.extend(item.position);
  if (items.length) map.setBounds(bounds);
  updateProgress();
}

function getMarkerImage(place) {
  const src = isCertified(place.id) ? "./images/14_marker_done.svg" : "./images/14_marker_mountain.svg";
  return new kakao.maps.MarkerImage(src, new kakao.maps.Size(25, 30), { offset: new kakao.maps.Point(12, 30) });
}

function createItem(place) {
  const position = new kakao.maps.LatLng(place.lat, place.lng);
  const marker = new kakao.maps.Marker({ position: position, image: getMarkerImage(place), title: place.name });
  const overlay = new kakao.maps.CustomOverlay({ position: position, yAnchor: 1.3, zIndex: 3, clickable: true });

  const li = document.createElement("li");
  li.innerHTML = `
    <button type="button" class="cp-card-btn">
      <span class="cp-card-text">
        <strong class="cp-card-name">${place.name}</strong>
        <span class="cp-card-meta">${getSpotText(place)}</span>
        <span class="cp-card-addr">${place.addr}</span>
        <span class="cp-badge">인증 완료</span>
      </span>
    </button>`;

  const item = { place: place, position: position, marker: marker, overlay: overlay, li: li };
  kakao.maps.event.addListener(marker, "click", () => openOverlay(item));
  li.querySelector(".cp-card-btn").addEventListener("click", () => focusPlace(item));

  items.push(item);
  itemById[place.id] = item;
  document.getElementById("cpCards").appendChild(li);
  paintItem(item);
}

// 이름이나 주소로 목록을 검색하고, 인증 기록으로 진행률을 표시함.
function searchPlaces(event) {
  event.preventDefault();
  if (!map) return;
  const keyword = document.getElementById("cpSearch").value.trim();
  let count = 0;
  for (const item of items) {
    const matches = item.place.name.includes(keyword) || item.place.addr.includes(keyword);
    item.li.hidden = !matches;
    if (matches) count++;
  }
  document.getElementById("cpSearchStatus").textContent = count ? "" : "검색 결과가 없습니다.";
}

function updateProgress() {
  const label = demoMode ? "시연 진행률" : "인증 진행률";
  const records = getRecords().filter(isCurrentRecord);
  const count = places.filter(place => records.some(record => record.placeId === place.id)).length;
  const percent = Math.round(count / CHALLENGE_TOTAL * 100);
  document.getElementById("cpProgress").innerHTML = `
    ${label} ${count}/${CHALLENGE_TOTAL}
    <span class="cp-bar"><span style="width: ${percent}%;"></span></span>`;
}

// 지도나 목록에서 인증지를 고르면 상세 팝업을 띄움.
function makeOverlay(item) {
  const place = item.place;
  const done = isCertified(place.id);
  let stateHtml = `<p>미인증 (인증 반경 ${CERT_RADIUS}m)</p>`;
  if (done) stateHtml = '<p class="cp-ov-done">인증 완료</p>';

  let demoHtml = "";
  if (demoMode) demoHtml = '<button type="button" class="cp-ov-demo">여기로 가상 이동 (데모)</button>';

  const box = document.createElement("div");
  box.setAttribute("class", "cp-ov");
  box.innerHTML = `
    <div class="cp-ov-head">
      <strong>${place.name}</strong>
      <button type="button" class="cp-ov-close">닫기</button>
    </div>
    <p>${getSpotText(place)}</p>
    <p class="cp-ov-sub">${place.addr}</p>
    ${stateHtml}
    <button type="button" class="cp-btn cp-btn-primary cp-ov-cert">${done ? "인증 보기" : "이 장소 인증하기"}</button>
    ${demoHtml}`;

  box.querySelector(".cp-ov-close").addEventListener("click", closeOverlay);
  box.querySelector(".cp-ov-cert").addEventListener("click", () => openGpsPanel(place));
  if (demoMode) {
    box.querySelector(".cp-ov-demo").addEventListener("click", () => {
      setMyPosition({ lat: place.lat, lng: place.lng, accuracy: 5, demo: true });
    });
  }
  return box;
}

function openOverlay(item) {
  closeOverlay();
  openItem = item;
  paintItem(item);
  item.overlay.setMap(map);
  zoneCircle.setPosition(item.position);
  zoneCircle.setMap(map);
}

function closeOverlay() {
  if (openItem) {
    const oldItem = openItem;
    openItem.overlay.setMap(null);
    openItem = null;
    paintItem(oldItem);
    zoneCircle.setMap(null);
  }
}

function focusPlace(item) {
  if (isMobile() && mobileView === "list") setMobileView("map");
  if (map.getLevel() > 6) map.setLevel(6);
  map.panTo(item.position);
  openOverlay(item);
}

function paintItem(item) {
  item.li.className = "cp-card";
  item.li.classList.toggle("is-done", isCertified(item.place.id));
  item.li.classList.toggle("is-selected", openItem === item);
  item.marker.setImage(getMarkerImage(item.place));
  if (openItem === item) item.overlay.setContent(makeOverlay(item));
}

// GPS로 받은 위치나 데모에서 고른 위치를 지도에 표시함.
function setStatus(message, isError) {
  const status = document.getElementById("cpLocStatus");
  status.innerText = message;
  if (isError) status.style.color = "#C64932";
  else status.style.color = "#6B716E";
}

function locate() {
  if (demoMode) {
    closeGpsPanel();
    if (isMobile()) setMobileView("map");
    showToast("지도에서 가상 위치를 선택하세요.");
    return;
  }
  if (!navigator.geolocation) {
    setStatus("이 브라우저에서는 위치를 확인할 수 없습니다.", true);
    return;
  }
  // 다시 요청하거나 데모로 전환한 뒤에 도착한 이전 GPS 응답은 무시함.
  const request = ++locationRequest;
  myPos = null;
  if (myOverlay) myOverlay.setMap(null);
  renderNearby();
  setStatus("위치 확인 중…", false);
  navigator.geolocation.getCurrentPosition(
    function (position) {
      if (request !== locationRequest) return;
      setMyPosition({
        lat: position.coords.latitude,
        lng: position.coords.longitude,
        accuracy: position.coords.accuracy,
        demo: false
      });
    },
    function () {
      if (request === locationRequest) setStatus("위치 권한을 확인한 뒤 다시 시도하세요.", true);
    },
    { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
  );
}

function setMyPosition(pos) {
  myPos = pos;
  let text = `위치 확인됨 (정확도 ±${Math.round(pos.accuracy)}m)`;
  if (pos.demo) text = "[데모] " + text;
  setStatus(text, false);
  const latlng = new kakao.maps.LatLng(pos.lat, pos.lng);
  if (!myOverlay) {
    myOverlay = new kakao.maps.CustomOverlay({ map: map, position: latlng, content: '<div class="cp-me"></div>', zIndex: 5 });
  }
  myOverlay.setPosition(latlng);
  myOverlay.setMap(map);
  if (!pos.demo) map.panTo(latlng);
  renderNearby();
}

// 인증 창에는 고른 장소를 보여주고, 고른 곳이 없으면 가까운 곳부터 보여줌.
function openGpsPanel(place) {
  if (!map) return;
  selectedPlace = place;
  document.getElementById("cpGps").style.display = "flex";
  renderNearby();
  renderHistory();
}

function closeGpsPanel() {
  document.getElementById("cpGps").style.display = "none";
}

function getNearby(limit) {
  const list = [];
  for (const place of places) {
    list.push({ place: place, distance: getDistance(myPos.lat, myPos.lng, place.lat, place.lng) });
  }
  list.sort(function (a, b) { return a.distance - b.distance; });
  return list.slice(0, limit);
}

function renderNearby() {
  const nearList = document.getElementById("cpNear");
  document.getElementById("cpNearTitle").textContent = selectedPlace ? "선택한 인증지" : "주변 인증지";
  if (!myPos && !selectedPlace) {
    nearList.innerHTML = '<li class="cp-near-empty">위치를 선택하면 가까운 인증지를 볼 수 있습니다.</li>';
    return;
  }
  nearList.innerHTML = "";

  let nearby = [];
  if (selectedPlace) {
    const distance = myPos ? getDistance(myPos.lat, myPos.lng, selectedPlace.lat, selectedPlace.lng) : null;
    nearby.push({ place: selectedPlace, distance: distance });
  } else {
    nearby = getNearby(10);
  }
  for (const near of nearby) {
    const place = near.place;
    const done = isCertified(place.id);
    const inRange = near.distance !== null && near.distance <= CERT_RADIUS;

    let buttonText = "GPS 발도장";
    let hint = `인증 반경 ${CERT_RADIUS}m 밖입니다.`;
    if (near.distance === null) hint = demoMode ? "가상 위치를 먼저 선택하세요." : "내 위치를 먼저 확인하세요.";
    if (inRange) hint = "인증 반경 안에 있습니다.";
    if (done) {
      buttonText = "인증 완료";
      hint = "이미 인증한 인증지입니다.";
    }

    const li = document.createElement("li");
    li.setAttribute("class", "cp-near-card");
    li.innerHTML = `
      <span class="cp-near-dist">${near.distance === null ? "거리 확인 전" : "내 위치에서 " + formatDistance(near.distance)}</span>
      <strong class="cp-near-name">[${place.name}] ${place.spot}</strong>
      <button type="button" class="cp-stamp">${buttonText}</button>
      <small class="cp-near-hint">${hint}</small>`;

    const stampButton = li.querySelector(".cp-stamp");
    stampButton.disabled = done || !inRange;
    stampButton.addEventListener("click", () => certify(place));
    nearList.appendChild(li);
  }
}

// 발도장을 저장하고 지도, 진행률, 인증 내역에 반영함.
function certify(place) {
  // 버튼을 띄운 뒤 위치가 바뀔 수 있어서 저장 직전에 한 번 더 확인함.
  if (!myPos || myPos.demo !== demoMode || isCertified(place.id)) return;
  const distance = getDistance(myPos.lat, myPos.lng, place.lat, place.lng);
  if (distance > CERT_RADIUS) return;
  try {
    const records = getRecords();
    records.push({
      placeId: place.id,
      name: place.name,
      programId: PROGRAM_ID,
      date: new Date().toLocaleString("ko-KR"),
      distance: Math.round(distance),
      demo: demoMode
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch {
    setStatus("인증 기록을 저장하지 못했습니다. 다시 시도하세요.", true);
    return;
  }
  showToast(`${place.name} GPS 발도장 완료`);
  paintItem(itemById[place.id]);
  updateProgress();
  renderNearby();
  renderHistory();
}

function renderHistory() {
  const records = getRecords().filter(isCurrentRecord).reverse();
  document.getElementById("cpHistCount").innerText = `(${records.length})`;
  document.getElementById("cpHistory").innerHTML = records.slice(0, 10).map(record => {
    let demoText = "";
    if (record.demo) demoText = " (데모)";
    return `<li>${record.name}, ${record.date}, ${record.distance}m${demoText}</li>`;
  }).join("");
}

function resetRecords() {
  const label = demoMode ? "시연" : "GPS";
  if (!confirm(label + " 인증 기록을 삭제할까요?")) return;
  const remaining = getRecords().filter(record => !isCurrentRecord(record));
  localStorage.setItem(STORAGE_KEY, JSON.stringify(remaining));
  for (const item of items) paintItem(item);
  updateProgress();
  renderNearby();
  renderHistory();
  showToast("인증 기록을 초기화했습니다.");
}

// 주변 인증지를 지도에 모아 보여주고, 모바일에서 지도와 목록을 전환함.
function showNearbyOnMap() {
  if (!myPos) {
    showToast('먼저 "내 위치 찾기"를 눌러 주세요.');
    return;
  }
  closeGpsPanel();
  if (isMobile()) setMobileView("map");

  const nearList = getNearby(5);
  if (!nearList.length) return;
  const bounds = new kakao.maps.LatLngBounds();
  bounds.extend(new kakao.maps.LatLng(myPos.lat, myPos.lng));
  for (const near of nearList) bounds.extend(itemById[near.place.id].position);
  map.setBounds(bounds, 60, 60, 60, 60);

  const nearest = itemById[nearList[0].place.id];
  openOverlay(nearest);
}

function relayoutMap() {
  if (!map) return;
  const center = map.getCenter();
  map.relayout();
  map.setCenter(center);
}

function setMobileView(view) {
  mobileView = view;
  document.body.setAttribute("class", "cp-body cp-view-" + view);
  const toggleButton = document.getElementById("cpMobileToggle");
  if (view === "list") toggleButton.innerText = "지도 보기";
  else toggleButton.innerText = "인증지 검색";
  if (view === "map") relayoutMap();
}

// 검색이나 버튼 클릭에 맞춰 위에서 만든 함수를 연결함.
document.getElementById("cpSearchForm").addEventListener("submit", searchPlaces);

document.getElementById("cpMobileToggle").addEventListener("click", () => {
  if (mobileView === "list") setMobileView("map");
  else setMobileView("list");
});

document.getElementById("cpOpenGps").addEventListener("click", () => openGpsPanel(null));
document.getElementById("cpGpsClose").addEventListener("click", closeGpsPanel);
document.getElementById("cpLocate").addEventListener("click", locate);
document.getElementById("cpReset").addEventListener("click", resetRecords);
document.getElementById("cpBanner").addEventListener("click", showNearbyOnMap);

document.getElementById("cpGpsHelpBtn").addEventListener("click", () => {
  const help = document.getElementById("cpGpsHelp");
  if (help.style.display === "none") help.style.display = "block";
  else help.style.display = "none";
});

document.getElementById("cpDemo").addEventListener("change", () => {
  demoMode = document.getElementById("cpDemo").checked;
  document.getElementById("cpLocate").textContent = demoMode ? "가상 위치 선택" : "내 위치 찾기";
  locationRequest++;
  myPos = null;
  if (myOverlay) myOverlay.setMap(null);
  for (const item of items) paintItem(item);
  if (map) updateProgress();
  setStatus(demoMode ? "지도에서 가상 위치를 선택하세요." : "", false);
  renderNearby();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeGpsPanel();
});

window.addEventListener("resize", relayoutMap);

// JSON에서 인증지 데이터를 불러온 뒤 지도를 초기화함.
fetch(DATA_URL)
  .then(function (response) {
    if (!response.ok) throw new Error("인증지 데이터를 불러오지 못했습니다.");
    return response.json();
  })
  .then(data => {
    places = data;
    kakao.maps.load(initMap);
  })
  .catch(function () {
    const message = "지도 또는 인증지를 불러오지 못했습니다. 페이지를 새로고침해 주세요.";
    document.getElementById("cpMap").innerHTML = '<p class="cp-map-error">' + message + '</p>';
    document.getElementById("cpSearchStatus").textContent = message;
  });
