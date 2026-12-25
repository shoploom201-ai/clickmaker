/* 설치한 앱: 화면 파일을 기기에 담아 인터넷 없이도 열리게 하고, 아직 설치 전이면 방법을 알려 준다. */
(function () {
  const installed = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(e => console.warn('오프라인 준비 실패', e));
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  if (installed) return;
  const bar = document.createElement('div'); bar.className = 'installbar'; bar.id = 'installbar';
  bar.innerHTML = '<span><b>먼저 설치하세요.</b> 사파리의 공유 버튼(네모에서 위로 화살표) → <b>홈 화면에 추가</b>. 그다음 홈 화면의 아이콘으로 여세요. 여기서 그린 부품은 설치한 앱으로 넘어가지 않아요.</span><button type="button">닫기</button>';
  bar.querySelector('button').onclick = () => bar.remove(); document.body.prepend(bar);
})();
