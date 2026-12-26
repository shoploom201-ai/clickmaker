/* 클릭메이커 본체: 캐릭터 고르기, 이모티콘 24종, 시트 자르기 */
(function () {
  'use strict';
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const { CM, CMRules, CMExport: X } = window;
  const isApp = 'app' in document.documentElement.dataset; // 태블릿에 설치하는 앱: PC 없이 기기에만 저장한다
  const remote = !isApp && location.protocol !== 'file:';
  // 와이파이가 느려 답이 없으면 끊긴 것으로 본다(보관함이 기기에 남겨 두었다가 다시 보낸다)
  async function callPc(method, url, body) {
    const stop = new AbortController(), timer = setTimeout(() => stop.abort(), method === 'GET' ? 20000 : 8000);
    try { return await fetch(url, { method, signal: stop.signal, ...(body ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}) }); }
    catch { throw new TypeError('PC 와 연결이 끊겼어요'); } finally { clearTimeout(timer); }
  }
  const store = window.CMStore.createStore({
    remote: remote || isApp, onDevice: isApp, storage: localStorage,
    request: isApp ? window.CMDevice.request : callPc,
    urlOf: p => { const raw = atob(p.img.slice(p.img.indexOf(',') + 1)); return URL.createObjectURL(new Blob([Uint8Array.from(raw, c => c.charCodeAt(0))], { type: 'image/png' })); },
  });

  // ---- 부위 ----
  const FACE_VIEW = [270, 230, 460, 460], HEAD_VIEW = [110, 0, 780, 780];
  const CATS = [
    { key: 'type', label: '컨셉' },
    { key: 'face', label: '얼굴', list: FACES, colors: ['faceColor', 'lineColor'], view: HEAD_VIEW },
    { key: 'body', label: '몸통', list: BODIES, colors: [] },
    { key: 'cloth', label: '옷', list: CM.LISTS.cloth, colors: ['clothColor'], view: [230, 470, 540, 540] },
    { key: 'pose', label: '포즈', list: CM.LISTS.pose, colors: [] },
    { key: 'ears', label: '귀', list: EARS, colors: ['earColor'], view: HEAD_VIEW },
    { key: 'eyes', label: '눈', list: EYES, colors: ['eyeColor'], view: FACE_VIEW },
    { key: 'brows', label: '눈썹', list: BROWS, colors: [], view: FACE_VIEW },
    { key: 'nose', label: '코', list: NOSES, colors: [], view: FACE_VIEW },
    { key: 'mouth', label: '입', list: MOUTHS, colors: [], view: FACE_VIEW },
    { key: 'cheeks', label: '볼터치', list: CHEEKS, colors: ['cheekColor'], view: HEAD_VIEW },
    { key: 'pattern', label: '무늬', list: PATTERNS, colors: ['patternColor'], view: HEAD_VIEW },
    { key: 'hair', label: '머리', list: HAIRS, colors: ['hairColor'], view: HEAD_VIEW },
    { key: 'tail', label: '꼬리', list: TAILS, colors: [] },
    { key: 'props', label: '소품', colors: [] },
    { key: 'fx', label: '효과', list: CM.LISTS.fx, colors: [] },
  ];
  const PARTS = CATS.filter(c => c.list), NO_DRAW = ['cloth', 'pose', 'fx'];
  const COLOR_LABEL = { faceColor: '피부', lineColor: '선', earColor: '귀', eyeColor: '눈', cheekColor: '볼', patternColor: '무늬', hairColor: '머리', clothColor: '옷' };
  const AUTO = { earColor: c => c.faceColor, patternColor: c => CM.autoPattern(c) };

  // ---- 상태 ----
  // 시작 화면: 사람 얼굴에 고양이 귀를 단 대표 병맛 캐릭터
  function defaultCfg() { return CM.preset(0); }
  const CFG_KEY = 'clickmaker_cfg', isColor = v => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v), isMine = v => typeof v === 'string' && v.startsWith('c:') && CMRules.isId(v.slice(2));
  const builtIn = id => typeof id === 'string' && id.startsWith('b:') && CM.ITEMS.find(d => 'b:' + d.id === id); // 기본 소품은 'b:이름' 으로 적는다
  // 태블릿은 쉬는 탭을 자주 닫으므로 만들던 캐릭터를 기억해 둔다
  function restoreCfg() {
    let saved; try { saved = JSON.parse(localStorage.getItem(CFG_KEY)); } catch { saved = null; }
    if (!saved || !CM.PAL[saved.type]) return defaultCfg();
    const base = defaultCfg(saved.type);
    const parts = PARTS.map(({ key, list }) => [key, isMine(saved[key]) || (Number.isInteger(saved[key]) && list[saved[key]]) ? saved[key] : base[key]]);
    const colors = Object.keys(COLOR_LABEL).map(k => [k, isColor(saved[k]) || (AUTO[k] && saved[k] === '') ? saved[k] : base[k]]);
    return { ...base, ...Object.fromEntries([...parts, ...colors]), props: Array.isArray(saved.props) ? saved.props.filter(id => CMRules.isId(id) || builtIn(id)) : [] };
  }
  let cfg = restoreCfg(), bg = 'transparent', mode = 'char', activeCat = 'face', past = [], future = [], beforeDrag = null, keepMine = true, acting = true;

  // 고른 손그림을 실제 그림 주소로 바꾼다. 지워진 부품이면 기본 모양으로 돌아간다.
  function resolve(c) {
    const picks = PARTS.filter(p => typeof c[p.key] === 'string').map(p => [p.key, store.find(p.key, c[p.key].slice(2))]);
    const props = (c.props || []).map(id => store.find('props', id)).filter(Boolean).map(p => p.url);
    return { ...c, _items: (c.props || []).filter(builtIn).map(id => id.slice(2)), ...Object.fromEntries(picks.map(([k]) => [k, 0])), _img: { ...Object.fromEntries(picks.filter(p => p[1]).map(([k, p]) => [k, p.url])), props } };
  }
  function commit(next, prev = cfg) { past = [...past.slice(-59), prev]; future = []; cfg = next; refresh(); }
  function undo() { if (!past.length) return; future = [...future, cfg]; cfg = past[past.length - 1]; past = past.slice(0, -1); refresh(); }
  function redo() { if (!future.length) return; past = [...past, cfg]; cfg = future[future.length - 1]; future = future.slice(0, -1); refresh(); }
  const set = (key, val) => commit({ ...cfg, [key]: val });
  function refresh() {
    try { localStorage.setItem(CFG_KEY, JSON.stringify(cfg)); } catch { /* 기억하지 못해도 쓰는 데는 문제없다 */ }
    $('#undo').disabled = !past.length; $('#redo').disabled = !future.length;
    drawPreview(); buildCats(); buildColors(); buildGrid(); if (mode === 'emo') buildEmo();
  }
  function toast(text) { const el = $('#toast'); el.textContent = text; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), 2600); }
  // 오래 걸리는 일: 실패하면 반드시 알린다
  const job = fn => async (...args) => { try { await fn(...args); } catch (e) { toast(remote && e.name === 'TypeError' ? 'PC 와 연결이 끊겼어요' : e.message || '문제가 생겼어요'); } };

  // ---- 캐릭터 화면 ----
  function drawPreview() {
    if (mode === 'cut') { $('#preview').innerHTML = '<div class="empty">시트를 올리면<br>24장으로 잘라 드려요</div>'; return; }
    $('#preview').innerHTML = CM.render(resolve(mode === 'emo' ? emoCfg(2) : cfg), { view: CM.STAGE }); $('#preview').style.background = bg === 'transparent' ? '' : bg;
  }
  const buildCats = () => { $('#cats').innerHTML = CATS.map(c => `<button data-cat="${c.key}" class="${c.key === activeCat ? 'on' : ''}">${c.label}</button>`).join(''); };
  function buildColors() {
    const cols = activeCat === 'body' ? [cfg.type === '사람' ? 'clothColor' : 'faceColor'] : CATS.find(c => c.key === activeCat).colors || [];
    $('#colors').classList.toggle('hide', !cols.length);
    $('#colors').innerHTML = cols.map(k => `<label class="grp"><span>${COLOR_LABEL[k]}</span><input type="color" data-k="${k}" value="${(cfg[k] || AUTO[k](cfg)).toLowerCase()}"></label>${AUTO[k] ? `<button data-auto="${k}">자동</button>` : ''}`).join('');
  }
  // 색을 고르는 동안에는 미리보기만 바꾸고, 다 고르면 한 번만 기록한다
  function dragColor(k, v) { beforeDrag = beforeDrag || cfg; cfg = { ...cfg, [k]: v }; drawPreview(); }
  function dropColor() { if (!beforeDrag) return; const prev = beforeDrag; beforeDrag = null; commit(cfg, prev); }

  function changeType(t) { return CM.preset(0); }
  const cell = (attr, on, art, name) => `<div class="opt ${on ? 'on' : ''}" ${attr}><div class="art">${art}</div><span class="n">${name}</span></div>`;
  const mineCell = (p, on, art) => `<div class="opt custom ${on ? 'on' : ''}" data-cid="${p.id}"><div class="art">${art}</div><span class="n">내 그림</span><button class="del" data-del="${p.id}" aria-label="지우기">×</button></div>`;
  function buildGrid() {
    const grid = $('#optgrid'), cat = CATS.find(c => c.key === activeCat), draw = c => CM.render(resolve(c), { view: cat.view || CM.STAGE });
    $('#drawAdd').textContent = NO_DRAW.includes(activeCat) ? '✏️ 소품으로 직접 그리기' : activeCat === 'type' ? '✏️ 부품 직접 그리기' : `✏️ ${cat.label} 직접 그리기`;
    if (activeCat === 'type') { grid.innerHTML = '<h4 class="sect">완성 캐릭터에서 시작하기</h4>' + CM.PRESETS.map(([name], i) => cell(`data-preset="${i}"`, false, draw(CM.preset(i, cfg)), name)).join(''); return; }
    if (activeCat === 'props') {
      const mine = store.list('props').map(p => mineCell(p, cfg.props.includes(p.id), `<img src="${p.url}" alt="">`)).join('');
      grid.innerHTML = mine + CM.ITEMS.map(d => cell(`data-cid="b:${d.id}"`, cfg.props.includes('b:' + d.id), draw({ ...cfg, props: ['b:' + d.id] }), d.name)).join(''); return;
    }
    const mine = store.list(activeCat).map(p => mineCell(p, cfg[activeCat] === 'c:' + p.id, draw({ ...cfg, [activeCat]: 'c:' + p.id }))).join('');
    grid.innerHTML = mine + cat.list.map((item, i) => cell(`data-i="${i}"`, cfg[activeCat] === i, item[1] ? draw({ ...cfg, [activeCat]: i }) : '<span class="none">없음</span>', item[0])).join('');
  }
  async function deletePart(cat, id) {
    if (!confirm('이 부품을 지울까요?')) return;
    if (await store.remove(cat, id)) toast('지웠어요'); else toast('지우지 못했어요. PC 연결을 확인해 주세요');
  }
  // 다시 누르면 벗는다. 모자끼리, 안경끼리처럼 같은 자리의 기본 소품은 바꿔 쓴다.
  function toggleProp(id) {
    if (cfg.props.includes(id)) return cfg.props.filter(p => p !== id);
    const d = builtIn(id); return [...cfg.props.filter(p => !d || !builtIn(p) || builtIn(p).slot !== d.slot), id];
  }
  function gridClick(e) {
    const o = e.target.closest('.opt'); if (!o) return;
    if (e.target.dataset.del) { deletePart(activeCat, e.target.dataset.del); return; }
    if (o.dataset.type) commit(changeType(o.dataset.type));
    else if (o.dataset.preset) commit(CM.preset(+o.dataset.preset, cfg));
    else if (activeCat === 'props') set('props', toggleProp(o.dataset.cid));
    else set(activeCat, o.dataset.cid ? 'c:' + o.dataset.cid : +o.dataset.i);
  }

  // ---- 받기 ----
  const SIZES = [
    { id: 'kakao', nm: '카카오 이모티콘', w: 360, h: 360 }, { id: 'kakaoicon', nm: '카카오 아이콘', w: 78, h: 78, head: true }, { id: 'ogq', nm: '네이버 OGQ', w: 740, h: 640 },
    { id: 'ogqmain', nm: 'OGQ 메인', w: 240, h: 240 }, { id: 'ogqtab', nm: 'OGQ 탭', w: 96, h: 74, head: true },
    { id: 'line', nm: 'LINE 스티커', w: 370, h: 320 }, { id: 'linemain', nm: 'LINE 메인', w: 240, h: 240 }, { id: 'linetab', nm: 'LINE 탭', w: 96, h: 74, head: true },
    { id: 'orig', nm: '원본', w: 1080, h: 1080 },
  ];
  let selSize = 'ogq', outline = false, thick = 12;
  const buildSizes = () => { $('#sizes').innerHTML = SIZES.map(s => `<button class="size ${s.id === selSize ? 'on' : ''}" data-s="${s.id}"><b>${s.nm}</b><span>${s.w}×${s.h}${s.head ? ' · 얼굴만' : ''}</span></button>`).join(''); };
  async function renderSize(s, forceOutline = outline) {
    const c = resolve(cfg), view = s.view || (s.head ? await X.fitView(c, { headOnly: true }) : CM.STAGE);
    const pic = await X.paint(c, { w: s.w, h: s.h, headOnly: s.head, view });
    return X.toBlob(forceOutline ? X.addOutline(pic, Math.max(1, Math.round(thick * s.w / 740))) : pic);
  }
  // 플랫폼별 규격 묶음으로 바로 받기
  async function platformZip(kind) {
    const sets = { ogq: ['ogq', 'ogqmain', 'ogqtab'], line: ['line', 'linemain', 'linetab'], kakao: ['kakao', 'kakaoicon'] };
    const names = { ogq: 'OGQ', line: 'LINE', kakao: '카카오' }, files = [];
    for (const id of sets[kind]) { const s = SIZES.find(x => x.id === id); files.push({ name: `${id}_${s.w}x${s.h}.png`, blob: await renderSize(s, true) }); }
    if (await X.saveZip(files, `clickmaker_${names[kind]}_규격세트.zip`)) toast(`${names[kind]} 규격 세트를 받았어요`);
  }
  const fileOf = s => `${s.nm}_${s.w}x${s.h}.png`;
  const saveOne = job(async () => { const s = SIZES.find(x => x.id === selSize); if (await X.save(await renderSize(s), `${cfg.type}_${fileOf(s)}`)) toast('받았어요'); });
  const saveAll = job(async () => { const files = []; for (const s of SIZES) files.push({ name: fileOf(s), blob: await renderSize(s) }); if (await X.saveZip(files, `${cfg.type}_캐릭터_전체크기.zip`)) toast('모두 받았어요'); });

  // ---- 이모티콘 24종: 글자, 눈, 입, 포즈, 효과 ----
  const EMO = [
    ['월요일이다', '빈 눈', '한숨', '기본', '영혼 가출'], ['출근 완료', '멍때림', '일자', '커피', '땀 한 방울'],
    ['네 알겠습니다', '반쯤 짜증', '지퍼', '두 손 모아', '말줄임'], ['뭐라고?', '가늘게', '삐뚤 일자', '허리에 손', '물음표'],
    ['헐', '점 패닉', '헐', '볼 감싸기', '충격 번개'], ['킹받네', '혈안', '이 악물', '화이팅', '화남 표시'],
    ['ㅋㅋㅋㅋ', '웃는 눈', '빵 터짐', '짝짝짝', '반짝반짝'], ['ㅠㅠ', '폭풍눈물', '울먹', '두 손 모아', '우울 비구름'],
    ['배고파', '처진 호수', '침 흘림', '라면', '말줄임'], ['밥 먹자', '초롱', '활짝', '라면', '반짝반짝'],
    ['커피 수혈', '혈안', '하품', '커피', '뻘뻘'], ['뇌정지', '빙글', '으웩', '기본', '뇌정지'],
    ['집에 갈래', '울먹', '삐죽', '두 손 모아', '우울 비구름'], ['야근 각', '빈 눈', '씁쓸', '노트북', '영혼 가출'],
    ['살려줘', '동공지진', '비명 O', '볼 감싸기', '뻘뻘'], ['파이팅', '웃는 눈', '활짝', '화이팅', '반짝반짝'],
    ['고마워', '웃는 눈', '작은 미소', '두 손 모아', '하트 뿅뿅'], ['미안해', '울먹', '삐죽', '두 손 모아', '땀 한 방울'],
    ['축하해', '스윗 반짝', '활짝', '만세', '반짝반짝'], ['사랑해', '하트', '뽀뽀', '하트 들기', '하트 뿅뿅'],
    ['잘 자', '웃는 눈', '작은 미소', '기본', '쿨쿨'], ['멘붕', '돌아버림', '찡그림', '볼 감싸기', '물음표 3개'],
    ['일단 진정', '빈 눈', '지퍼', '엄지척', '땀 한 방울'], ['수고했어', '윙크', '활짝', '엄지척', '반짝반짝'],
  ].map(([text, eyes, mouth, pose, fx = '없음']) => ({ text, eyes: CM.idx('eyes', eyes), mouth: CM.idx('mouth', mouth), pose: CM.idx('pose', pose), fx: CM.idx('fx', fx) }));
  const CUT = { M: 50, GAP: 50, W: 740, H: 640, cols: 6, rows: 4, SW: 4790, SH: 2810 }, TEXT_TOP = 494;
  const spot = i => [CUT.M + (i % CUT.cols) * (CUT.W + CUT.GAP), CUT.M + Math.floor(i / CUT.cols) * (CUT.H + CUT.GAP)];
  let texts = EMO.map(e => e.text);
  function emoCfg(i) {
    const mine = k => keepMine && isMine(cfg[k]) && store.find(k, cfg[k].slice(2));
    return { ...cfg, eyes: mine('eyes') ? cfg.eyes : EMO[i].eyes, mouth: mine('mouth') ? cfg.mouth : EMO[i].mouth, cheeks: cfg.cheeks || 1, ...(acting ? { pose: EMO[i].pose, fx: EMO[i].fx } : {}) };
  }
  function buildEmo() {
    $('#emoMine').classList.toggle('hide', !['eyes', 'mouth'].some(k => isMine(cfg[k])));
    $('#emogrid').innerHTML = EMO.map((_, i) => `<button class="emocell" data-e="${i}">${CM.render(resolve(emoCfg(i)), { view: CM.STAGE })}<span class="cap"></span></button>`).join('');
    $$('#emogrid .cap').forEach((el, i) => { el.textContent = texts[i]; });
  }
  async function emoCanvas(i, view) {
    const { W, H } = CUT, cv = X.canvas(W, H), g = cv.getContext('2d'), text = texts[i], w = W - 60, h = (text ? TEXT_TOP : H) - 16;
    g.drawImage(await X.paint(resolve(emoCfg(i)), { view, w, h }), 30, 8); if (!text) return cv;
    g.font = '109px BHS, sans-serif'; g.font = `${Math.floor(109 * Math.min(1, (W - 60) / g.measureText(text).width))}px BHS, sans-serif`;
    Object.assign(g, { textAlign: 'center', textBaseline: 'alphabetic', lineJoin: 'round', lineWidth: 32, strokeStyle: '#fff', fillStyle: cfg.lineColor });
    g.strokeText(text, W / 2, H - 45); g.fillText(text, W / 2, H - 45); return cv;
  }
  // 포즈마다 차지하는 자리가 달라서, 24장이 모두 들어오는 범위를 구해 같은 크기로 그린다
  async function sceneView() {
    let l = Infinity, t = Infinity, r = -Infinity, b = -Infinity;
    for (let i = 0; i < EMO.length; i++) { const [x, y, w, h] = await X.fitView(resolve(emoCfg(i))); l = Math.min(l, x); t = Math.min(t, y); r = Math.max(r, x + w); b = Math.max(b, y + h); }
    return [l, t, r - l, b - t];
  }
  async function emoAll(use) {
    toast('만드는 중이에요…'); await document.fonts.load('109px BHS', '가'); const view = await sceneView();
    for (let i = 0; i < EMO.length; i++) await use(await emoCanvas(i, view), i);
  }
  const emoZip = job(async () => { const files = []; await emoAll(async (c, i) => files.push({ name: `emoticon_${String(i + 1).padStart(2, '0')}.png`, blob: await X.toBlob(c) })); if (await X.saveZip(files, `${cfg.type}_이모티콘_24종.zip`)) toast('24종을 받았어요'); });
  const emoSheet = job(async () => { const c = X.canvas(CUT.SW, CUT.SH), g = c.getContext('2d'); await emoAll(async (one, i) => g.drawImage(one, ...spot(i))); if (await X.save(await X.toBlob(c), `${cfg.type}_이모티콘_6x4시트_${CUT.SW}x${CUT.SH}.png`)) toast('시트를 받았어요'); });
  function editText(i) { const t = prompt(`${i + 1}번 글자 (비우면 글자 없음)`, texts[i]); if (t === null) return; texts = texts.map((v, k) => k === i ? t.trim() : v); buildEmo(); }

  // ---- 자르기 ----
  let cells = [];
  const loadSheet = file => job(async () => {
    const url = URL.createObjectURL(file); let img; try { img = await X.loadImage(url); } finally { URL.revokeObjectURL(url); }
    const kx = img.width / CUT.SW, ky = img.height / CUT.SH;
    cells = EMO.map((_, i) => { const c = X.canvas(CUT.W, CUT.H), [x, y] = spot(i); c.getContext('2d').drawImage(img, x * kx, y * ky, CUT.W * kx, CUT.H * ky, 0, 0, CUT.W, CUT.H); return c; });
    $('#cutInfo').textContent = `올린 이미지 ${img.width}×${img.height}${kx === 1 && ky === 1 ? '' : ' (4790×2810 비율에 맞춰 잘랐어요)'} · 24장 완료`;
    $('#cutGrid').replaceChildren(...cells.map(c => { const d = document.createElement('div'); d.className = 'emocell'; d.append(c); return d; })); $('#cutZip').disabled = false;
  })();
  const cutZip = job(async () => { const files = []; for (const [i, c] of cells.entries()) files.push({ name: `cut_${String(i + 1).padStart(2, '0')}.png`, blob: await X.toBlob(c) }); if (await X.saveZip(files, 'cut_24.zip')) toast('24장을 받았어요'); });
  const cutGuide = job(async () => {
    const c = X.canvas(CUT.SW, CUT.SH), g = c.getContext('2d'); Object.assign(g, { strokeStyle: '#D8CBB6', lineWidth: 3, font: '40px sans-serif', fillStyle: '#C9B89A' });
    EMO.forEach((_, i) => { const [x, y] = spot(i); g.strokeRect(x, y, CUT.W, CUT.H); g.fillText(`#${i + 1}`, x + 16, y + 48); }); await X.save(await X.toBlob(c), '6x4_빈가이드_4790x2810.png');
  });

  // ---- 백업 ----
  const backupOut = job(async () => { if (await X.save(new Blob([JSON.stringify(store.exportAll())], { type: 'application/json' }), 'clickmaker_내부품_백업.json')) toast('백업 파일을 받았어요'); });
  const backupIn = file => job(async () => { let raw; try { raw = JSON.parse(await file.text()); } catch { throw new Error('백업 파일이 아니에요'); } const n = await store.importAll(raw); toast(n ? `부품 ${n}개를 불러왔어요` : '새로운 부품이 없어요'); })();

  // ---- 연결 ----
  const draw = window.CMDraw.init({
    store, toast, getCfg: () => cfg,
    // 저장하면 어떻게 보일지: 그리는 중인 그림을 그 부위에 끼워 넣는다
    previewOf: (cat, url) => { const c = resolve(cfg); return CM.render(cat ? { ...c, _img: { ...c._img, ...(cat === 'props' ? { props: [...c._img.props, url] } : { [cat]: url }) } } : c); },
    onSaved: (cat, id) => { activeCat = cat; commit({ ...cfg, ...(cat === 'props' ? { props: [...cfg.props, id] } : { [cat]: 'c:' + id }) }); },
  });
  function setMode(m) {
    mode = m; $$('nav button').forEach(b => b.classList.toggle('on', b.dataset.mode === m));
    [['char', '#panelChar'], ['emo', '#panelEmo'], ['cut', '#panelCut']].forEach(([k, el]) => $(el).classList.toggle('hide', k !== m));
    $('#bgrow').classList.toggle('hide', m === 'cut'); refresh();
  }
  const modal = (id, on) => $(id).classList.toggle('on', on);
  function wireMain() {
    $('#undo').onclick = undo; $('#redo').onclick = redo; $('#reset').onclick = () => commit(defaultCfg(cfg.type)); $('#rand').onclick = () => commit(CM.randomConfig());
    $$('nav button').forEach(b => { b.onclick = () => setMode(b.dataset.mode); });
    $('#bgrow').onclick = e => { const s = e.target.closest('.sw'); if (!s) return; bg = s.dataset.bg; $$('.sw').forEach(x => x.classList.toggle('on', x === s)); drawPreview(); };
    $('#cats').onclick = e => { if (e.target.dataset.cat) { activeCat = e.target.dataset.cat; buildCats(); buildColors(); buildGrid(); $('#optgrid').scrollTop = 0; } };
    $('#colors').addEventListener('input', e => { if (e.target.dataset.k) dragColor(e.target.dataset.k, e.target.value); }); $('#colors').addEventListener('change', dropColor);
    $('#colors').onclick = e => { if (e.target.dataset.auto) set(e.target.dataset.auto, ''); };
    $('#optgrid').onclick = gridClick; $('#drawAdd').onclick = () => draw.open(NO_DRAW.includes(activeCat) ? 'props' : activeCat);
    document.addEventListener('keydown', e => { if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== 'z') return; e.preventDefault(); const to = draw.isOpen ? draw : { undo, redo }; if (e.shiftKey) to.redo(); else to.undo(); });
  }
  function wirePanels() {
    $('#download').onclick = () => { if (mode === 'emo') emoZip(); else if (mode === 'cut') { if (cells.length) cutZip(); else toast('먼저 시트를 올려 주세요'); } else { buildSizes(); modal('#modalbg', true); } };
    $('#mClose').onclick = () => modal('#modalbg', false); $('#modalbg').addEventListener('click', e => { if (e.target === $('#modalbg')) modal('#modalbg', false); });
    $('#sizes').onclick = e => { const b = e.target.closest('[data-s]'); if (b) { selSize = b.dataset.s; buildSizes(); } }; $('#mSave').onclick = saveOne; $('#mZip').onclick = saveAll;
    $('#platforms').onclick = job(async e => { const b = e.target.closest('[data-pack]'); if (b) await platformZip(b.dataset.pack); });
    $('#outlineSeg').onclick = e => { if (!e.target.dataset.o) return; outline = e.target.dataset.o === '1'; $$('#outlineSeg button').forEach(b => b.classList.toggle('on', b === e.target)); $('#thickRow').classList.toggle('hide', !outline); };
    $('#thick').oninput = e => { thick = +e.target.value; $('#thVal').textContent = thick; };
    $('#emoZip').onclick = emoZip; $('#emoSheet').onclick = emoSheet; $('#emogrid').onclick = e => { const b = e.target.closest('[data-e]'); if (b) editText(+b.dataset.e); };
    $('#emoActOn').onchange = e => { acting = e.target.checked; buildEmo(); drawPreview(); };
    $('#emoMineOn').onchange = e => { keepMine = e.target.checked; buildEmo(); drawPreview(); };
    const drop = $('#drop'); drop.onclick = () => $('#cutFile').click(); $('#cutFile').onchange = e => { if (e.target.files[0]) loadSheet(e.target.files[0]); e.target.value = ''; };
    ['dragover', 'dragleave', 'drop'].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.toggle('over', t === 'dragover'); if (t === 'drop' && e.dataTransfer.files[0]) loadSheet(e.dataTransfer.files[0]); }));
    $('#cutZip').onclick = cutZip; $('#cutGuide').onclick = cutGuide;
    $('#backupBtn').onclick = () => modal('#backupbg', true); $('#backupbg').onclick = e => { if (e.target.closest('button') || e.target === $('#backupbg')) modal('#backupbg', false); };
    $('#backupOut').addEventListener('click', backupOut); $('#backupIn').addEventListener('click', () => $('#importFile').click());
    $('#importFile').onchange = e => { if (e.target.files[0]) backupIn(e.target.files[0]); e.target.value = ''; };
  }
  // 다른 기기에서 부품을 추가하거나 지우면 바로 따라 바뀐다. 끊겼다 이어지면 못 보낸 부품을 보낸다.
  function follow() {
    const badge = on => { $('#state').classList.remove('hide'); $('#state').classList.toggle('off', !on); $('#state').textContent = on ? 'PC 연결됨' : 'PC 연결 끊김'; };
    const es = new EventSource('/api/events'); es.onopen = async () => badge(await store.load()); es.onmessage = () => store.load(); es.onerror = () => badge(false);
  }
  wireMain(); wirePanels(); window.CMConnect.init(); store.onChange(refresh); refresh();
  store.load().then(() => { if (remote) follow(); });
})();
