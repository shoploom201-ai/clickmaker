/* 태블릿 연결 창: PC 화면에 QR 과 주소를 띄우고, 연결된 기기를 보여 준다. */
(function () {
  const $ = s => document.querySelector(s), onPc = ['localhost', '127.0.0.1'].includes(location.hostname);
  let timer = 0;
  function qr(text) { const q = qrcode(0, 'M'); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 6, margin: 12, scalable: true }); }
  async function refresh() {
    try {
      const info = await (await fetch('/api/info')).json(), url = info.urls[0];
      if (!url) { $('#linkqr').textContent = ''; $('#linkstate').textContent = '이 PC 가 공유기에 연결되어 있지 않아요.'; return; }
      if ($('#linkurl').textContent !== url) { $('#linkurl').textContent = url; $('#linkqr').innerHTML = qr(url); }
      $('#linkstate').textContent = info.devices.length ? '✅ 연결됨: ' + info.devices.map(d => d.name).join(', ') : '태블릿에서 열면 여기에 표시돼요.';
    } catch { $('#linkstate').textContent = '서버가 꺼졌어요. "태블릿으로 쓰기" 파일을 다시 열어 주세요.'; }
  }
  function open() {
    $('#linkbg').classList.add('on'); const live = location.protocol !== 'file:';
    $('#linkon').classList.toggle('hide', !live); $('#linkoff').classList.toggle('hide', live);
    if (live) { refresh(); clearInterval(timer); timer = setInterval(refresh, 2000); }
  }
  function close() { clearInterval(timer); $('#linkbg').classList.remove('on'); }
  function init() {
    $('#linkBtn').classList.toggle('hide', 'app' in document.documentElement.dataset || !(onPc || location.protocol === 'file:')); $('#linkBtn').onclick = open; $('#linkClose').onclick = close;
    $('#linkbg').onclick = e => { if (e.target === $('#linkbg')) close(); }; if (onPc && location.hash === '#tablet') open();
  }
  window.CMConnect = { init };
})();
