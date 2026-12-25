/* 설치한 앱의 부품 창고. PC 서버와 같은 요청(POST·GET·DELETE)을 받아 이 기기의 IndexedDB 에 저장한다. */
(function () {
  const R = window.CMRules, BOX = 'parts'; let opened;
  const open = () => opened || (opened = new Promise((ok, no) => {
    const r = indexedDB.open('clickmaker', 1); r.onupgradeneeded = () => r.result.createObjectStore(BOX, { keyPath: 'id' });
    r.onsuccess = () => { r.result.onclose = () => { opened = null; }; ok(r.result); }; r.onerror = () => no(r.error); r.onblocked = () => no(new Error('blocked'));
  }).catch(e => { opened = null; throw e; }));
  async function run(mode, act) {
    const db = await open();
    return new Promise((ok, no) => { const t = db.transaction(BOX, mode), q = act(t.objectStore(BOX)); t.oncomplete = () => ok(q.result); t.onabort = t.onerror = () => no(t.error); });
  }
  const answer = (status, body) => ({ ok: status < 400, status, json: async () => body });
  async function handle(method, url, body) {
    if (method === 'POST') { await run('readwrite', s => s.put({ ...body, at: Date.now() })); return answer(201, {}); }
    if (method === 'DELETE') { await run('readwrite', s => s.delete(url.split('/').pop())); return answer(200, {}); }
    const all = R.blank(), rows = (await run('readonly', s => s.getAll())).sort((a, b) => a.at - b.at);
    return answer(200, rows.reduce((o, { cat, id, img }) => (o[cat] ? { ...o, [cat]: [...o[cat], { id, img }] } : o), all));
  }
  // 보관함은 TypeError 를 '지금은 못 넣음'으로 보고 임시 보관에 남겨 두었다가 다시 넣는다
  const request = (...a) => handle(...a).catch(e => { console.warn('부품 창고 오류', e); throw new TypeError('부품 창고를 열지 못했어요'); });
  window.CMDevice = { request };
})();
