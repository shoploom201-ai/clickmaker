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
    { key: 'type', label: '유형' },
    { key: 'face', label: '얼굴', list: FACES, colors: ['faceColor', 'lineColor'], view: HEAD_VIEW },
    { key: 'body', label: '몸통', list: BODIES, colors: [] },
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
  ];
  const PARTS = CATS.filter(c => c.list);
  const COLOR_LABEL = { faceColor: '피부/털', lineColor: '선', earColor: '귀', eyeColor: '눈', cheekColor: '볼', patternColor: '무늬', hairColor: '머리', clothColor: '옷' };
  const AUTO = { earColor: c => c.faceColor, patternColor: c => CM.autoPattern(c) };

  // ---- 상태 ----
  function defaultCfg(type = '동물') {
    const human = type === '사람';
    return {
      type, face: 0, body: 0, ears: human ? 16 : 1, eyes: 3, brows: 0, nose: human ? 10 : 1, mouth: 1, cheeks: 1, pattern: 0, hair: human ? 1 : 0, tail: 0,
      faceColor: { 동물: '#D39A64', 사람: '#FBD9BE', 쪼꼬미: '#FFFFFF' }[type], lineColor: CM.PAL[type].line, eyeColor: '#3A2A20', cheekColor: '#FF8FA3',
      patternColor: '', hairColor: '#5A3A28', clothColor: '#F4A0B7', earColor: '', props: [],
    };
  }
  const CFG_KEY = 'clickmaker_cfg', isColor = v => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v), isMine = v => typeof v === 'string' && v.startsWith('c:') && CMRules.isId(v.slice(2));
  // 태블릿은 쉬는 탭을 자주 닫으므로 만들던 캐릭터를 기억해 둔다
  function restoreCfg() {
    let saved; try { saved = JSON.parse(localStorage.getItem(CFG_KEY)); } catch { saved = null; }
    if (!saved || !CM.PAL[saved.type]) return defaultCfg();
    const base = defaultCfg(saved.type);
    const parts = PARTS.map(({ key, list }) => [key, isMine(saved[key]) || (Number.isInteger(saved[key]) && list[saved[key]]) ? saved[key] : base[key]]);
    const colors = Object.keys(COLOR_LABEL).map(k => [k, isColor(saved[k]) || (AUTO[k] && saved[k] === '') ? saved[k] : base[k]]);
    return { ...base, ...Object.fromEntries([...parts, ...colors]), props: Array.isArray(saved.props) ? saved.props.filter(CMRules.isId) : [] };
  }
  let cfg = restoreCfg(), bg = 'transparent', mode = 'char', activeCat = 'face', past = [], future = [], beforeDrag = null, keepMine = true;

  // 고른 손그림을 실제 그림 주소로 바꾼다. 지워진 부품이면 기본 모양으로 돌아간다.
  function resolve(c) {
    const picks = PARTS.filter(p => typeof c[p.key] === 'string').map(p => [p.key, store.find(p.key, c[p.key].slice(2))]);
    const props = (c.props || []).map(id => store.find('props', id)).filter(Boolean).map(p => p.url);
    return { ...c, ...Object.fromEntries(picks.map(([k]) => [k, 0])), _img: { ...Object.fromEntries(picks.filter(p => p[1]).map(([k, p]) => [k, p.url])), props } };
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
  const job = fn => async () => { try { await fn(); } catch (e) { toast(remote && e.name === 'TypeError' ? 'PC 와 연결이 끊겼어요' : e.message || '문제가 생겼어요'); } };

  // ---- 캐릭터 화면 ----
  function drawPreview() {
    if (mode === 'cut') { $('#preview').innerHTML = '<div class="empty">시트를 올리면<br>24장으로 잘라 드려요</div>'; return; }
    $('#preview').innerHTML = CM.render(resolve(mode === 'emo' ? emoCfg(2) : cfg)); $('#preview').style.background = bg === 'transparent' ? '' : bg;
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

  function changeType(t) {
    const d = defaultCfg(t), human = t === '사람', was = cfg.type === '사람'; if (t === cfg.type) return cfg;
    return { ...cfg, type: t, lineColor: d.lineColor, ...(human || was ? { ears: d.ears, nose: d.nose, hair: d.hair, pattern: 0, tail: 0, faceColor: d.faceColor } : {}) };
  }
  const cell = (attr, on, art, name) => `<div class="opt ${on ? 'on' : ''}" ${attr}><div class="art">${art}</div><span class="n">${name}</span></div>`;
  const mineCell = (p, on, art) => `<div class="opt custom ${on ? 'on' : ''}" data-cid="${p.id}"><div class="art">${art}</div><span class="n">내 그림</span><button class="del" data-del="${p.id}" aria-label="지우기">×</button></div>`;
  function buildGrid() {
    const grid = $('#optgrid'), cat = CATS.find(c => c.key === activeCat), draw = c => CM.render(resolve(c), cat.view ? { view: cat.view } : {});
    $('#drawAdd').textContent = activeCat === 'type' ? '✏️ 부품 직접 그리기' : `✏️ ${cat.label} 직접 그리기`;
    if (activeCat === 'type') { grid.innerHTML = Object.keys(CM.PAL).map(t => cell(`data-type="${t}"`, cfg.type === t, draw(changeType(t)), t)).join(''); return; }
    if (activeCat === 'props') {
      const mine = store.list('props').map(p => mineCell(p, cfg.props.includes(p.id), `<img src="${p.url}" alt="">`)).join('');
      grid.innerHTML = mine || '<p class="empty">아직 소품이 없어요. 모자·안경·하트 같은 것을 직접 그려 보세요.</p>'; return;
    }
    const mine = store.list(activeCat).map(p => mineCell(p, cfg[activeCat] === 'c:' + p.id, draw({ ...cfg, [activeCat]: 'c:' + p.id }))).join('');
    grid.innerHTML = mine + cat.list.map((item, i) => cell(`data-i="${i}"`, cfg[activeCat] === i, item[1] ? draw({ ...cfg, [activeCat]: i }) : '<span class="none">없음</span>', item[0])).join('');
  }
  async function deletePart(cat, id) {
    if (!confirm('이 부품을 지울까요?')) return;
    if (await store.remove(cat, id)) toast('지웠어요'); else toast('지우지 못했어요. PC 연결을 확인해 주세요');
  }
  function gridClick(e) {
    const o = e.target.closest('.opt'); if (!o) return;
    if (e.target.dataset.del) { deletePart(activeCat, e.target.dataset.del); return; }
    if (o.dataset.type) commit(changeType(o.dataset.type));
    else if (activeCat === 'props') set('props', cfg.props.includes(o.dataset.cid) ? cfg.props.filter(p => p !== o.dataset.cid) : [...cfg.props, o.dataset.cid]);
    else set(activeCat, o.dataset.cid ? 'c:' + o.dataset.cid : +o.dataset.i);
  }

  // ---- 받기 ----
  const SIZES = [
    { id: 'kakao', nm: '카카오', w: 360, h: 360 }, { id: 'kakaotab', nm: '카카오 탭', w: 78, h: 78, head: true }, { id: 'ogq', nm: '네이버 OGQ', w: 740, h: 640 },
    { id: 'ogqtab', nm: '네이버 탭', w: 96, h: 74, head: true }, { id: 'ogqmain', nm: '네이버 메인', w: 240, h: 240 }, { id: 'orig', nm: '원본', w: 1080, h: 1080 },
  ];
  let selSize = 'ogq', outline = false, thick = 12;
  const buildSizes = () => { $('#sizes').innerHTML = SIZES.map(s => `<button class="size ${s.id === selSize ? 'on' : ''}" data-s="${s.id}"><b>${s.nm}</b><span>${s.w}×${s.h}${s.head ? ' · 얼굴만' : ''}</span></button>`).join(''); };
  async function renderSize(s) {
    const c = resolve(cfg), pic = await X.paint(c, { w: s.w, h: s.h, headOnly: s.head, ...(s.head ? { view: await X.fitView(c, { headOnly: true }) } : {}) });
    return X.toBlob(outline ? X.addOutline(pic, Math.max(1, Math.round(thick * s.w / 740))) : pic);
  }
  const fileOf = s => `${s.nm}_${s.w}x${s.h}.png`;
  const saveOne = job(async () => { const s = SIZES.find(x => x.id === selSize); if (await X.save(await renderSize(s), `${cfg.type}_${fileOf(s)}`)) toast('받았어요'); });
  const saveAll = job(async () => { const files = []; for (const s of SIZES) files.push({ name: fileOf(s), blob: await renderSize(s) }); if (await X.saveZip(files, `${cfg.type}_캐릭터_전체크기.zip`)) toast('모두 받았어요'); });

  // ---- 이모티콘 24종: [글자, 눈, 입] ----
  const EMO = [
    ['안녕!', 10, 4], ['고마워', 11, 1], ['사랑해', 15, 14], ['수고했어', 8, 1], ['미안해', 18, 7], ['축하해', 3, 4], ['좋아좋아', 5, 5], ['화이팅!', 5, 12], ['헐…', 6, 3], ['응응', 10, 1], ['넵!', 3, 1], ['ㅋㅋㅋ', 14, 4],
    ['배고파', 8, 16], ['졸려…', 11, 3], ['보고싶어', 18, 17], ['잘자', 11, 1], ['굿모닝', 4, 4], ['오키!', 7, 1], ['대박!', 16, 4], ['힘내', 5, 12], ['괜찮아?', 5, 9], ['어디야?', 7, 8], ['밥먹자', 3, 16], ['뿅~', 17, 6],
  ];
  const CUT = { M: 50, GAP: 50, W: 740, H: 640, cols: 6, rows: 4, SW: 4790, SH: 2810 }, TEXT_TOP = 494;
  const spot = i => [CUT.M + (i % CUT.cols) * (CUT.W + CUT.GAP), CUT.M + Math.floor(i / CUT.cols) * (CUT.H + CUT.GAP)];
  let texts = EMO.map(e => e[0]);
  function emoCfg(i) {
    const mine = k => keepMine && isMine(cfg[k]) && store.find(k, cfg[k].slice(2));
    return { ...cfg, eyes: mine('eyes') ? cfg.eyes : EMO[i][1], mouth: mine('mouth') ? cfg.mouth : EMO[i][2], cheeks: cfg.cheeks || 1 };
  }
  function buildEmo() {
    $('#emoMine').classList.toggle('hide', !['eyes', 'mouth'].some(k => isMine(cfg[k])));
    $('#emogrid').innerHTML = EMO.map((_, i) => `<button class="emocell" data-e="${i}">${CM.render(resolve(emoCfg(i)))}<span class="cap"></span></button>`).join('');
    $$('#emogrid .cap').forEach((el, i) => { el.textContent = texts[i]; });
  }
  async function emoCanvas(i, view) {
    const { W, H } = CUT, cv = X.canvas(W, H), g = cv.getContext('2d'), text = texts[i], w = W - 60, h = (text ? TEXT_TOP : H) - 16;
    g.drawImage(await X.paint(resolve(emoCfg(i)), { view, w, h }), 30, 8); if (!text) return cv;
    g.font = '109px BHS, sans-serif'; g.font = `${Math.floor(109 * Math.min(1, (W - 60) / g.measureText(text).width))}px BHS, sans-serif`;
    Object.assign(g, { textAlign: 'center', textBaseline: 'alphabetic', lineJoin: 'round', lineWidth: 32, strokeStyle: '#fff', fillStyle: cfg.lineColor });
    g.strokeText(text, W / 2, H - 45); g.fillText(text, W / 2, H - 45); return cv;
  }
  async function emoAll(use) {
    toast('만드는 중이에요…'); await document.fonts.load('109px BHS', '가'); const view = await X.fitView(resolve(cfg));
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
    $('#optgrid').onclick = gridClick; $('#drawAdd').onclick = () => draw.open(activeCat);
    document.addEventListener('keydown', e => { if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== 'z') return; e.preventDefault(); const to = draw.isOpen ? draw : { undo, redo }; if (e.shiftKey) to.redo(); else to.undo(); });
  }
  function wirePanels() {
    $('#download').onclick = () => { if (mode === 'emo') emoZip(); else if (mode === 'cut') { if (cells.length) cutZip(); else toast('먼저 시트를 올려 주세요'); } else { buildSizes(); modal('#modalbg', true); } };
    $('#mClose').onclick = () => modal('#modalbg', false); $('#modalbg').addEventListener('click', e => { if (e.target === $('#modalbg')) modal('#modalbg', false); });
    $('#sizes').onclick = e => { const b = e.target.closest('[data-s]'); if (b) { selSize = b.dataset.s; buildSizes(); } }; $('#mSave').onclick = saveOne; $('#mZip').onclick = saveAll;
    $('#outlineSeg').onclick = e => { if (!e.target.dataset.o) return; outline = e.target.dataset.o === '1'; $$('#outlineSeg button').forEach(b => b.classList.toggle('on', b === e.target)); $('#thickRow').classList.toggle('hide', !outline); };
    $('#thick').oninput = e => { thick = +e.target.value; $('#thVal').textContent = thick; };
    $('#emoZip').onclick = emoZip; $('#emoSheet').onclick = emoSheet; $('#emogrid').onclick = e => { const b = e.target.closest('[data-e]'); if (b) editText(+b.dataset.e); };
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
