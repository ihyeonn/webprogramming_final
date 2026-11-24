/* =========================================================
   챌린지 프로그램 페이지 스크립트
   - 인증지 데이터: JSON 파일을 fetch로 불러옴
   - 인증 기록: localStorage에 저장
   ========================================================= */

// JSON 파일명을 바꾸면 여기도 같이 수정
const CP_DATA_URL = '14_NAC_challenge.json';

// JSON을 불러온 뒤 채워지는 데이터
let CP_PROGRAMS = {};
let CP_PLACES = [];

/* ---------- 공용 함수 ---------- */
function cpEsc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function cpToast(msg) {
  const t = document.getElementById('cpToast');
  t.textContent = msg;
  t.classList.add('is-show');
  clearTimeout(cpToast.timer);
  cpToast.timer = setTimeout(() => t.classList.remove('is-show'), 2600);
}

/* ---------- 1. 인증 기록 저장 (localStorage) ---------- */
const CPStore = (() => {
  const KEY = 'cp.certRecords.v1';
  const read = () => {
    try { const v = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(v) ? v : []; }
    catch (e) { return []; }
  };
  const write = (list) => {
    try { localStorage.setItem(KEY, JSON.stringify(list)); return true; }
    catch (e) { cpToast('브라우저 저장소에 기록하지 못했습니다.'); return false; }
  };
  return {
    getAll: read,
    has: (placeId) => read().some((r) => r.placeId === placeId),
    count: (programId) => read().filter((r) => r.programId === programId).length,
    add(rec) {
      const list = read();
      if (list.some((r) => r.placeId === rec.placeId)) return false; // 인증지당 1회
      list.push(rec);
      return write(list);
    },
    clear: () => localStorage.removeItem(KEY)
  };
})();

/* ---------- 2. 위치 확인 · 거리 계산 ---------- */
const CPGeo = (() => {
  const R = 6371000; // 지구 반지름(m)
  const rad = (d) => (d * Math.PI) / 180;
  function distance(lat1, lng1, lat2, lng2) { // Haversine 공식
    const dLat = rad(lat2 - lat1), dLng = rad(lng2 - lng1);
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }
  const formatDist = (m) => (m < 1000 ? `${Math.round(m)}m` : `${(m / 1000).toFixed(m < 10000 ? 1 : 0)}km`);
  const ERR = {
    1: '위치 권한이 거부되었습니다. 주소창 왼쪽 사이트 설정에서 위치를 "허용"으로 바꿔 주세요.',
    2: '현재 위치를 확인할 수 없습니다. GPS·네트워크 상태를 확인해 주세요.',
    3: '위치 확인 시간이 초과되었습니다. 다시 시도해 주세요.'
  };
  function locate() {
    return new Promise((resolve, reject) => {
      if (!('geolocation' in navigator)) return reject({ code: 0, message: '이 브라우저는 위치 정보를 지원하지 않습니다.' });
      if (!window.isSecureContext) return reject({ code: 0, message: 'HTTPS 또는 localhost에서만 위치 정보를 사용할 수 있습니다.' });
      navigator.geolocation.getCurrentPosition(
        (p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude, accuracy: p.coords.accuracy, demo: false }),
        (e) => reject({ code: e.code, message: ERR[e.code] || e.message }),
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    });
  }
  async function permissionState() {
    try {
      if (!navigator.permissions) return 'unknown';
      return (await navigator.permissions.query({ name: 'geolocation' })).state; // granted | denied | prompt
    } catch (e) { return 'unknown'; }
  }
  return { distance, formatDist, locate, permissionState };
})();

/* ---------- 3. GPS 인증 패널 ---------- */
const CPGps = (() => {
  const $ = (s) => document.querySelector(s);
  let pos = null, demo = false, lastFocus = null;

  function open() {
    lastFocus = document.activeElement;
    $('#cpGps').hidden = false;
    document.body.classList.add('cp-no-scroll');
    $('#cpLocate').focus();
    renderNearby(); renderHistory(); checkPermission();
  }
  function close() {
    $('#cpGps').hidden = true;
    document.body.classList.remove('cp-no-scroll');
    if (lastFocus) lastFocus.focus();
  }
  function setStatus(msg, isError = false) {
    const s = $('#cpLocStatus');
    s.textContent = msg;
    s.classList.toggle('is-error', isError);
  }
  async function checkPermission() {
    const st = await CPGeo.permissionState();
    $('#cpNotice').textContent = st === 'denied'
      ? 'ⓘ 위치 권한이 차단되어 있습니다. 사이트 설정에서 위치를 허용하거나, 지도 좌상단 데모 모드로 시연하세요.'
      : st === 'granted' ? 'ⓘ 위치 권한이 허용되어 있습니다.' : 'ⓘ GPS 정보 활용을 위해 위치 정보 접근을 허용해 주세요.';
  }
  async function locate() {
    if (demo) {
      cpToast('데모 모드: 지도를 클릭하거나 오버레이의 "여기로 가상 이동"으로 위치를 정하세요.');
      if (pos) renderNearby();
      return;
    }
    setStatus('위치 확인 중…');
    try { setPosition(await CPGeo.locate()); }
    catch (e) { setStatus(e.message, true); checkPermission(); }
  }
  function setPosition(p) {
    pos = p;
    const acc = Math.round(p.accuracy);
    setStatus(`${p.demo ? '[데모] ' : ''}위치 확인됨 · 정확도 ±${acc}m${acc > 100 ? ' (정확도가 낮아 판정이 부정확할 수 있음)' : ''}`);
    CPMap.setMyLocation(p, !p.demo);
    renderNearby();
    if (p.demo) cpToast('가상 위치가 설정되었습니다.');
  }
  function nearby(limit = 10) {
    const f = CPMap.getFilter();
    return CP_PLACES
      .filter((pl) => f === 'all' || CP_PROGRAMS[pl.programId].type === f)
      .map((pl) => ({ pl, d: CPGeo.distance(pos.lat, pos.lng, pl.lat, pl.lng) }))
      .sort((a, b) => a.d - b.d)
      .slice(0, limit);
  }
  function renderNearby() {
    const ul = $('#cpNear');
    if (!pos) { ul.innerHTML = '<li class="cp-near-empty">"내 위치 찾기"를 눌러 주변 인증지를 불러오세요.</li>'; return; }
    ul.innerHTML = '';
    nearby().forEach(({ pl, d }) => {
      const prog = CP_PROGRAMS[pl.programId];
      const done = CPStore.has(pl.id), inRange = d <= prog.radius;
      const li = document.createElement('li');
      li.className = 'cp-near-card';
      li.innerHTML = `
        <div class="cp-near-top"><span class="cp-chip" style="--chip:${prog.color}">${prog.name}</span>
          <span class="cp-near-dist">내 위치에서 ${CPGeo.formatDist(d)}</span></div>
        <strong class="cp-near-name">[${cpEsc(pl.name)}] ${cpEsc(pl.spot)}</strong>
        <button type="button" class="cp-stamp" ${done || !inRange ? 'disabled' : ''}>${done ? '✔ 인증 완료' : 'GPS 발도장'}</button>
        <small class="cp-near-hint">${done ? '이미 인증한 인증지입니다.' : inRange ? '인증 반경 안에 있습니다.' : `인증 반경 ${prog.radius}m 밖입니다.`}</small>`;
      li.querySelector('.cp-stamp').addEventListener('click', () => certify(pl));
      ul.appendChild(li);
    });
  }
  function certify(pl) {
    if (!pos) return;
    const prog = CP_PROGRAMS[pl.programId];
    const d = CPGeo.distance(pos.lat, pos.lng, pl.lat, pl.lng); // 버튼을 누른 시점에 다시 검증
    if (d > prog.radius) { cpToast(`인증 반경(${prog.radius}m) 밖입니다. 현재 ${CPGeo.formatDist(d)}`); renderNearby(); return; }
    const ok = CPStore.add({
      placeId: pl.id, name: pl.name, programId: pl.programId, programName: prog.name,
      certifiedAt: new Date().toISOString(), lat: +pos.lat.toFixed(6), lng: +pos.lng.toFixed(6),
      distance: Math.round(d), accuracy: Math.round(pos.accuracy), demo: !!pos.demo
    });
    cpToast(ok ? `🎉 ${pl.name} GPS 발도장 완료!` : '이미 인증한 인증지입니다.');
    CPMap.refreshCert(pl.id);
    renderNearby(); renderHistory();
  }
  function renderHistory() {
    const list = CPStore.getAll().slice().reverse();
    $('#cpHistCount').textContent = `(${list.length})`;
    $('#cpHistory').innerHTML = list.length
      ? list.slice(0, 10).map((r) => `<li>[${cpEsc(r.programName)}] ${cpEsc(r.name)} · ${new Date(r.certifiedAt).toLocaleString('ko-KR')} · ${r.distance}m${r.demo ? ' (데모)' : ''}</li>`).join('')
      : '<li>아직 인증 기록이 없습니다.</li>';
  }
  function reset() {
    if (!confirm('모든 인증 기록을 삭제할까요?')) return;
    CPStore.clear();
    CPMap.refreshAll();
    renderNearby(); renderHistory();
    cpToast('인증 기록을 초기화했습니다.');
  }
  function showOnMap() {
    if (!pos) { cpToast('먼저 "내 위치 찾기"를 눌러 주세요.'); return; }
    close();
    CPMap.showNearby(pos, nearby(5).map((x) => x.pl.id));
  }
  function bind() {
    $('#cpOpenGps').addEventListener('click', open);
    $('#cpGpsClose').addEventListener('click', close);
    $('#cpLocate').addEventListener('click', locate);
    $('#cpReset').addEventListener('click', reset);
    $('#cpBanner').addEventListener('click', showOnMap);
    $('#cpGpsHelpBtn').addEventListener('click', (e) => {
      const h = $('#cpGpsHelp'); h.hidden = !h.hidden;
      e.currentTarget.setAttribute('aria-expanded', String(!h.hidden));
    });
    $('#cpGps').addEventListener('click', (e) => { if (e.target.id === 'cpGps') close(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('#cpGps').hidden) close(); });
    $('#cpDemo').addEventListener('change', (e) => {
      demo = e.target.checked;
      document.body.classList.toggle('cp-demo-on', demo);
      CPMap.refreshOpen();
      cpToast(demo ? '데모 모드 ON: 지도를 클릭하면 그 지점이 내 위치가 됩니다.' : '데모 모드 OFF: 실제 GPS를 사용합니다.');
    });
  }
  bind();
  return { setPosition, renderNearby, getPosition: () => pos, isDemo: () => demo };
})();

/* ---------- 4. 카카오맵 · 마커 · 목록 ---------- */
const CPMap = (() => {
  const CHO = ['ㄱ','ㄲ','ㄴ','ㄷ','ㄸ','ㄹ','ㅁ','ㅂ','ㅃ','ㅅ','ㅆ','ㅇ','ㅈ','ㅉ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];
  const BASIC = { 'ㄲ': 'ㄱ', 'ㄸ': 'ㄷ', 'ㅃ': 'ㅂ', 'ㅆ': 'ㅅ', 'ㅉ': 'ㅈ' };
  const INDEX = ['ㄱ','ㄴ','ㄷ','ㄹ','ㅁ','ㅂ','ㅅ','ㅇ','ㅈ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ','#'];
  const TITLES = { all: '전체 프로그램 (등산 + 러닝)', hike: '명산100', run: '오늘도런' };
  const DONE_COLOR = '#1F9D55';
  const $ = (s) => document.querySelector(s);
  const items = [], lines = [];
  let map = null, clusterer, myOverlay, accCircle, zoneCircle, openItem = null, filter = 'all', ignoreZoomUntil = 0;

  const getCho = (str) => {
    const c = str.charCodeAt(0) - 0xac00;
    if (c < 0 || c > 11171) return '#'; // 숫자로 시작하는 러닝 인증지
    const ch = CHO[Math.floor(c / 588)];
    return BASIC[ch] || ch;
  };
  const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
  const visibleItems = () => items.filter((i) => filter === 'all' || i.prog.type === filter);
  const isMobile = () => window.matchMedia('(max-width: 768px)').matches;

  function markerImage(p) {
    const done = CPStore.has(p.id);
    const color = done ? DONE_COLOR : CP_PROGRAMS[p.programId].color;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="25" height="30" viewBox="0 0 25 30">
      <path d="M12.5 0C5.6 0 0 5.5 0 12.3 0 21.5 12.5 30 12.5 30S25 21.5 25 12.3C25 5.5 19.4 0 12.5 0z" fill="${color}"/>
      <circle cx="12.5" cy="12" r="${done ? 6 : 4.5}" fill="#fff"/>
      ${done ? `<path d="M9.5 12l2 2 4-4" stroke="${color}" stroke-width="2" fill="none"/>` : ''}</svg>`;
    return new kakao.maps.MarkerImage('data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg),
      new kakao.maps.Size(25, 30), { offset: new kakao.maps.Point(12, 30) });
  }

  function init() {
    map = new kakao.maps.Map($('#cpMap'), { center: new kakao.maps.LatLng(35.9367, 126.8088), level: 13 });
    map.addControl(new kakao.maps.MapTypeControl(), kakao.maps.ControlPosition.TOPRIGHT);
    map.addControl(new kakao.maps.ZoomControl(), kakao.maps.ControlPosition.RIGHT);
    clusterer = new kakao.maps.MarkerClusterer({ map, averageCenter: true, minLevel: 10 });
    CP_PLACES.forEach(createItem);
    createLines();
    kakao.maps.event.addListener(map, 'zoom_changed', () => { if (Date.now() > ignoreZoomUntil) closeOverlay(); });
    kakao.maps.event.addListener(map, 'click', (e) => {
      if (CPGps.isDemo()) CPGps.setPosition({ lat: e.latLng.getLat(), lng: e.latLng.getLng(), accuracy: 5, demo: true });
    });
    bindUI();
    applyFilter('all');
    window.addEventListener('resize', debounce(() => relayoutKeepCenter(), 200));
  }

  function createItem(p) {
    const prog = CP_PROGRAMS[p.programId];
    const pos = new kakao.maps.LatLng(p.lat, p.lng);
    const marker = new kakao.maps.Marker({ position: pos, image: markerImage(p), title: p.name });
    const overlay = new kakao.maps.CustomOverlay({ position: pos, yAnchor: 1.35, zIndex: 3, clickable: true });
    const li = document.createElement('li');
    li.className = 'cp-card' + (CPStore.has(p.id) ? ' is-done' : '');
    li.dataset.cho = getCho(p.name);
    li.innerHTML = `<button type="button" class="cp-card-btn">
      <span class="cp-card-text">
        <span class="cp-chip" style="--chip:${prog.color}">${prog.name}</span>
        <strong class="cp-card-name">${cpEsc(p.name)}</strong>
        <span class="cp-card-meta">${cpEsc(p.spot)}${p.alt ? ' | ' + p.alt + 'm' : ''}</span>
        <span class="cp-card-addr">${cpEsc(p.addr)}</span>
        <span class="cp-badge">인증 완료</span>
      </span>
      <span class="cp-thumb" aria-hidden="true"${p.image ? ` style="background-image:url('${encodeURI(p.image)}')"` : ''}>${p.image ? '' : (prog.type === 'hike' ? '⛰️' : '🏃')}</span>
    </button>`;
    const item = { p, prog, pos, marker, overlay, li };
    kakao.maps.event.addListener(marker, 'click', () => { openOverlay(item); showZone(item); scrollToItem(item); });
    li.querySelector('.cp-card-btn').addEventListener('click', () => focusPlace(p.id));
    items.push(item);
    $('#cpCards').appendChild(li);
  }

  function createLines() { // 러닝 코스: 같은 코스 번호(앞 2자리)끼리 순서대로 연결
    const groups = {};
    items.filter((i) => i.prog.line).forEach((i) => {
      const key = i.p.programId + ':' + i.p.name.slice(0, 2);
      (groups[key] = groups[key] || []).push(i);
    });
    Object.values(groups).forEach((g) => {
      g.sort((a, b) => a.p.name.localeCompare(b.p.name));
      lines.push({ type: g[0].prog.type, line: new kakao.maps.Polyline({
        path: g.map((i) => i.pos), strokeWeight: 5, strokeColor: g[0].prog.color, strokeOpacity: 0.7, strokeStyle: 'solid' }) });
    });
  }

  function applyFilter(f) {
    filter = f;
    closeOverlay();
    const vis = visibleItems();
    clusterer.clear();
    clusterer.addMarkers(vis.map((i) => i.marker));
    lines.forEach((l) => l.line.setMap(f === 'all' || f === l.type ? map : null));
    items.forEach((i) => { i.li.hidden = !vis.includes(i); });
    $('#cpTitle').textContent = TITLES[f];
    $('#cpIntro').innerHTML = Object.values(CP_PROGRAMS)
      .filter((pr) => f === 'all' || pr.type === f).map((pr) => cpEsc(pr.intro)).join('<br><br>');
    document.querySelectorAll('.cp-tab').forEach((t) => {
      const on = t.dataset.filter === f;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', String(on));
    });
    buildIndex(vis);
    fitBounds(vis.map((i) => i.pos));
    updateProgress();
    if (CPGps.getPosition()) CPGps.renderNearby();
  }

  function fitBounds(list) {
    if (!list.length) return;
    const b = new kakao.maps.LatLngBounds();
    list.forEach((ll) => b.extend(ll));
    ignoreZoomUntil = Date.now() + 600;
    map.setBounds(b);
  }

  function buildIndex(vis) {
    const has = new Set(vis.map((i) => i.li.dataset.cho));
    const wrap = $('#cpIndex');
    wrap.innerHTML = '';
    ['소개', ...INDEX].forEach((ch) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'cp-index-btn';
      b.textContent = ch === '#' ? '러닝' : ch;
      b.disabled = ch !== '소개' && !has.has(ch);
      b.addEventListener('click', () => {
        const hit = vis.find((i) => i.li.dataset.cho === ch);
        const target = ch === '소개' ? $('#cpIntro') : hit && hit.li;
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      wrap.appendChild(b);
    });
  }

  function findByName(q) {
    const vis = visibleItems();
    return vis.find((i) => i.p.name.startsWith(q)) || vis.find((i) => i.p.name.includes(q));
  }

  function overlayEl(item) {
    const { p, prog } = item;
    const done = CPStore.has(p.id);
    const el = document.createElement('div');
    el.className = 'cp-ov';
    el.innerHTML = `
      <div class="cp-ov-head"><span class="cp-chip" style="--chip:${prog.color}">${prog.name}</span>
        <strong>${cpEsc(p.name)}</strong><button type="button" class="cp-ov-close" aria-label="닫기">×</button></div>
      <p>${cpEsc(p.spot)}${p.alt ? ' | ' + p.alt + 'm' : ''}</p>
      <p class="cp-ov-sub">${cpEsc(p.addr)} | ${p.lat.toFixed(5)}, ${p.lng.toFixed(5)}</p>
      <p class="cp-ov-state${done ? ' is-done' : ''}">${done ? '✔ 인증 완료' : `미인증 · 반경 ${prog.radius}m 안에서 GPS 발도장`}</p>
      ${CPGps.isDemo() ? '<button type="button" class="cp-ov-demo">📍 여기로 가상 이동 (데모)</button>' : ''}`;
    el.querySelector('.cp-ov-close').addEventListener('click', closeOverlay);
    const demoBtn = el.querySelector('.cp-ov-demo');
    if (demoBtn) demoBtn.addEventListener('click', () => CPGps.setPosition({ lat: p.lat, lng: p.lng, accuracy: 5, demo: true }));
    return el;
  }

  function openOverlay(item) {
    closeOverlay();
    item.overlay.setContent(overlayEl(item));
    item.overlay.setMap(map);
    openItem = item;
    items.forEach((i) => i.li.classList.toggle('is-selected', i === item));
  }
  function closeOverlay() {
    if (openItem) { openItem.overlay.setMap(null); openItem = null; }
  }
  function scrollToItem(item) {
    if (!item.li.hidden) item.li.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function showZone(item) { // 선택한 인증지의 인증 반경 원
    if (!zoneCircle) {
      zoneCircle = new kakao.maps.Circle({ center: item.pos, radius: item.prog.radius, strokeWeight: 2,
        strokeColor: '#6C3CE1', strokeOpacity: 0.9, strokeStyle: 'dash', fillColor: '#6C3CE1', fillOpacity: 0.12 });
    }
    zoneCircle.setPosition(item.pos);
    zoneCircle.setRadius(item.prog.radius);
    zoneCircle.setMap(map);
  }

  function focusPlace(id) {
    const item = items.find((i) => i.p.id === id);
    if (!item || !map) return;
    if (!visibleItems().includes(item)) applyFilter('all');
    if (isMobile() && document.body.dataset.cpView === 'list') setMobileView('map');
    ignoreZoomUntil = Date.now() + 600;
    if (map.getLevel() > 6) map.setLevel(6);
    map.panTo(item.pos);
    openOverlay(item);
    showZone(item);
    scrollToItem(item);
  }

  function setMyLocation(pos, pan = true) {
    if (!map) return;
    const ll = new kakao.maps.LatLng(pos.lat, pos.lng);
    if (!myOverlay) {
      myOverlay = new kakao.maps.CustomOverlay({ position: ll, content: '<div class="cp-me" title="내 위치"></div>', zIndex: 5 });
      accCircle = new kakao.maps.Circle({ center: ll, radius: 10, strokeWeight: 1, strokeColor: '#2F6BFF',
        strokeOpacity: 0.6, fillColor: '#2F6BFF', fillOpacity: 0.12 });
      myOverlay.setMap(map);
      accCircle.setMap(map);
    }
    myOverlay.setPosition(ll);
    accCircle.setPosition(ll);
    accCircle.setRadius(Math.max(pos.accuracy || 10, 5)); // 정확도 원
    if (pan) map.panTo(ll);
  }

  function showNearby(pos, ids) {
    if (!map) return;
    if (isMobile()) setMobileView('map');
    const list = ids.map((id) => items.find((i) => i.p.id === id)).filter(Boolean);
    const b = new kakao.maps.LatLngBounds();
    b.extend(new kakao.maps.LatLng(pos.lat, pos.lng));
    list.forEach((i) => b.extend(i.pos));
    ignoreZoomUntil = Date.now() + 600;
    map.setBounds(b, 60, 60, 60, 60);
    if (list[0]) { openOverlay(list[0]); showZone(list[0]); }
  }

  function paint(item) {
    const done = CPStore.has(item.p.id);
    item.marker.setImage(markerImage(item.p));
    item.li.classList.toggle('is-done', done);
    if (openItem === item) item.overlay.setContent(overlayEl(item));
  }
  function refreshCert(id) {
    const it = items.find((i) => i.p.id === id);
    if (it) paint(it);
    updateProgress();
  }
  function refreshAll() { items.forEach(paint); updateProgress(); }
  function refreshOpen() { if (openItem) openItem.overlay.setContent(overlayEl(openItem)); }

  function updateProgress() {
    $('#cpProgress').innerHTML = Object.values(CP_PROGRAMS).map((pr) => {
      const total = CP_PLACES.filter((p) => p.programId === pr.id).length;
      const n = CPStore.count(pr.id);
      return `<span class="cp-prog"><span class="cp-chip" style="--chip:${pr.color}">${pr.name}</span>${n}/${total}
        <span class="cp-bar" role="progressbar" aria-label="${pr.name} 진행률" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${n}">
        <i style="width:${Math.round((n / total) * 100)}%"></i></span></span>`;
    }).join('');
  }

  function relayoutKeepCenter() {
    if (!map) return;
    const c = map.getCenter();
    map.relayout(); // 컨테이너 크기 변경 후 필수
    map.setCenter(c);
  }
  function setMobileView(view) {
    document.body.dataset.cpView = view;
    $('#cpMobileToggle').textContent = view === 'list' ? '지도 보기' : '목록 보기';
    if (view === 'map') relayoutKeepCenter();
  }

  function bindUI() {
    document.querySelectorAll('.cp-tab').forEach((t) => t.addEventListener('click', () => applyFilter(t.dataset.filter)));
    $('#cpSearchForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const q = $('#cpSearch').value.trim();
      if (!q) return;
      const hit = findByName(q);
      if (hit) focusPlace(hit.p.id); else cpToast(`'${q}' 인증지를 찾을 수 없습니다.`);
    });
    $('#cpSearch').addEventListener('input', debounce((e) => { // 입력 중 접두어로 목록 스크롤
      const q = e.target.value.trim();
      const hit = q && findByName(q);
      if (hit) { items.forEach((i) => i.li.classList.toggle('is-selected', i === hit)); scrollToItem(hit); }
    }, 250));
    $('#cpMobileToggle').addEventListener('click', () => setMobileView(document.body.dataset.cpView === 'list' ? 'map' : 'list'));
  }

  return { init, focusPlace, setMyLocation, showNearby, refreshCert, refreshAll, refreshOpen, getFilter: () => filter };
})();

/* ---------- 5. 시작: JSON을 불러온 뒤 지도 만들기 ---------- */
async function cpBoot() {
  const mapEl = document.getElementById('cpMap');
  try {
    const res = await fetch(CP_DATA_URL);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    CP_PROGRAMS = data.programs;
    CP_PLACES = data.places;
  } catch (err) {
    console.error(err);
    mapEl.innerHTML = '<p class="cp-map-error">인증지 데이터(JSON)를 불러오지 못했습니다.<br>파일을 더블클릭(file://)하지 말고 Live Server(http://localhost)로 열어 주세요.</p>';
    return;
  }
  if (window.kakao && kakao.maps) {
    kakao.maps.load(CPMap.init); // autoload=false 패턴
  } else {
    mapEl.innerHTML = '<p class="cp-map-error">카카오맵 SDK를 불러오지 못했습니다.<br>① appkey(JavaScript 키) ② 플랫폼 Web 도메인 등록 ③ http://localhost로 실행 ④ 카카오맵 사용 설정 여부를 확인하세요.</p>';
  }
}
cpBoot();