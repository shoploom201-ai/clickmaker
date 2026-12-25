/* 부품 그리기 화면: 펜·손가락 입력, 도구, 저장 전 미리보기 */
(function () {
  const $ = s => document.querySelector(s), { createInk } = window.CMInk;
  const DRAFT = 'clickmaker_draft', PEN = 'clickmaker_pen';
  const CATS = [['ears', '귀'], ['eyes', '눈'], ['brows', '눈썹'], ['nose', '코'], ['mouth', '입'], ['cheeks', '볼'], ['pattern', '무늬'], ['hair', '머리'], ['face', '얼굴'], ['body', '몸통'], ['tail', '꼬리'], ['props', '소품']];
  const PAIRED = ['ears', 'eyes', 'brows', 'cheeks'];
  const HINT = {
    ears: '귀는 얼굴 뒤에 놓여요. 얼굴 앞에 그리려면 소품을 고르세요.', tail: '꼬리는 몸 뒤에 놓여요.', body: '몸통은 얼굴 뒤에 놓여요.', pattern: '무늬는 얼굴 안쪽만 보여요.',
    face: '얼굴 윤곽을 그리고 안쪽을 채워 주세요. 눈·코·입은 그대로 위에 놓여요.', hair: '머리는 얼굴 앞에 놓여요.', props: '소품은 맨 앞에 놓이고, 여러 개를 함께 쓸 수 있어요.',
  };
  const COLORS = ['#000000', '#FFFFFF', '#FF6F8B', '#FFB0C0', '#F6B93B', '#8CCB6B', '#5AA9E6', '#9B6BD6', '#8A5A3C'];

  function init({ store, getCfg, previewOf, onSaved, toast }) {
    const cv = $('#drawcv'), ink = createInk(cv, changed);
    let cat = 'ears', tool = 'pen', color = '#4A2E1E', size = 14, mirror = true, active = null, busy = false, timer = 0, warned = false, draftWarned = false, penAt = 0;
    let penUser = read(PEN) === '1', finger = !penUser;

    function read(k) { try { return localStorage.getItem(k); } catch { return null; } }
    function write(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); return true; } catch { return false; } }

    const isOpen = () => $('#drawbg').classList.contains('on');

    // ---- 화면 ----
    function changed() {
      $('#drawUndo').disabled = !ink.canUndo; $('#drawRedo').disabled = !ink.canRedo;
      if (!isOpen()) return; // 켜질 때 지난번에 그리던 그림을 지우지 않는다
      const kept = write(DRAFT, ink.ops.length ? JSON.stringify({ cat, ops: ink.ops }) : null);
      if (!kept) { write(DRAFT, null); if (!draftWarned) toast('저장 공간이 차서 임시 보관이 안 돼요. 다 그리면 바로 저장해 주세요'); draftWarned = true; }
      clearTimeout(timer); timer = setTimeout(preview, 120);
    }
    function preview() { $('#drawlive').innerHTML = ink.blank ? previewOf(null) : previewOf(cat, ink.toUrl(300)); }
    function press(el, on) { el.classList.toggle('on', on); el.setAttribute('aria-pressed', on); }
    function show() {
      $('#drawcats').innerHTML = CATS.map(([k, n]) => `<button data-dc="${k}" class="${k === cat ? 'on' : ''}">${n}</button>`).join('');
      $('#drawhint').textContent = HINT[cat] || '밑그림에 맞춰 그리면 그 자리에 놓여요.';
      $('#penSeg').querySelectorAll('button').forEach(b => press(b, b.dataset.t === tool));
      press($('#mirrorOn'), mirror); press($('#fingerOn'), finger); $('#penColor').value = color.toLowerCase();
      $('#penPalette').querySelectorAll('button').forEach(b => press(b, b.dataset.c.toLowerCase() === color.toLowerCase()));
      $('#penDot').style.cssText = `width:${Math.min(40, size / 2)}px;height:${Math.min(40, size / 2)}px;background:${color}`;
    }
    function palette() {
      const c = getCfg(), list = [...new Set([c.lineColor, c.faceColor, c.earColor || c.faceColor, c.hairColor, ...COLORS].map(v => v.toUpperCase()))];
      $('#penPalette').innerHTML = list.map(v => `<button data-c="${v}" style="background:${v}" aria-label="색 ${v}"></button>`).join('');
    }
    function mineList() {
      $('#customlist').innerHTML = store.list(cat).map(p => `<div class="ci"><img src="${p.url}" alt=""><button data-del="${p.id}" aria-label="지우기">×</button></div>`).join('');
    }
    const ghost = () => { $('#drawghost').innerHTML = $('#ghostOn').checked ? previewOf(null) : ''; };
    function retarget(next) { cat = next; mirror = PAIRED.includes(next); show(); mineList(); changed(); }

    // ---- 펜·손가락 ----
    function point(e) { const r = cv.getBoundingClientRect(), f = v => Math.round(v * 10) / 10; return [f((e.clientX - r.left) * 1000 / r.width), f((e.clientY - r.top) * 1000 / r.height), e.pointerType === 'pen' ? Math.round((e.pressure || .3) * 100) / 100 : .5]; }
    // 펜을 쓰기 시작하면 손바닥에 그림이 망가지지 않게 손 입력을 끈다
    function sawPen() { penAt = Date.now(); if (penUser) return; penUser = true; finger = false; write(PEN, '1'); show(); toast('펜으로 그려요. 화면에 닿는 손은 무시할게요'); }
    function ignoreHand() { if (warned || Date.now() - penAt < 3000) return; warned = true; toast('펜만 받고 있어요. ✋ 손가락을 켜면 손으로도 그려져요'); }
    function down(e) {
      e.preventDefault(); if (busy) return;
      if (e.pointerType === 'pen') { sawPen(); if (active && active.type === 'touch') { ink.cancel(); active = null; } }
      if (active || (e.pointerType === 'mouse' && e.button !== 0)) return;
      if (e.pointerType === 'touch' && !finger) { ignoreHand(); return; }
      const p = point(e);
      if (tool === 'fill') { pour(p); return; }
      active = { id: e.pointerId, type: e.pointerType }; try { cv.setPointerCapture(e.pointerId); } catch { /* 이미 떨어진 펜 */ }
      const erase = tool === 'erase' || (e.buttons & 32) !== 0;
      ink.begin({ t: erase ? 'erase' : 'pen', c: color, w: size, m: mirror, pen: e.pointerType === 'pen' }, p);
    }
    function move(e) {
      if (e.pointerType === 'pen') penAt = Date.now();
      if (!active || e.pointerId !== active.id) return; e.preventDefault();
      const all = e.getCoalescedEvents ? e.getCoalescedEvents() : []; ink.extend((all.length ? all : [e]).map(point));
    }
    function up(e) { if (!active || e.pointerId !== active.id) return; const drop = e.type === 'pointercancel' && active.type === 'touch'; active = null; if (drop) ink.cancel(); else ink.end(); }
    function pour([x, y]) { if (!ink.fill({ c: color, x, y, m: mirror })) toast('선이 열려 있어요. 선 끝을 이어 준 다음 채워 주세요'); }

    // ---- 열기·닫기·저장 ----
    function open(want) {
      let draft = null; try { draft = JSON.parse(read(DRAFT)); } catch { draft = null; }
      const found = draft && Array.isArray(draft.ops) && draft.ops.length && CATS.some(c => c[0] === draft.cat);
      cat = found ? draft.cat : (CATS.some(c => c[0] === want) ? want : 'ears'); mirror = PAIRED.includes(cat); color = getCfg().lineColor; tool = 'pen';
      $('#drawbg').classList.add('on'); palette(); ghost(); show(); mineList();
      try { ink.load(found ? draft.ops : []); } catch { ink.load([]); }
      if (found) toast('그리던 그림을 이어서 열었어요');
    }
    function close() { active = null; ink.load([]); $('#drawbg').classList.remove('on'); }
    function lock(on) { busy = on; $('#drawbg').inert = on; $('#drawbg').classList.toggle('busy', on); $('#drawSave').textContent = on ? '저장 중…' : '저장'; }
    async function save() {
      if (busy || ink.live) return; if (ink.isEmpty()) { toast('먼저 그려 주세요'); return; }
      const to = cat; lock(true); // 저장이 끝날 때까지 그림과 부위를 바꾸지 못하게 한다
      try {
        const { id, where } = await store.add(to, ink.toUrl()); close(); onSaved(to, id);
        toast(where === 'pc' ? '부품으로 저장했어요 (PC 에도 보관)' : store.remote ? 'PC 와 연결이 끊겨 이 기기에 저장했어요. 이어지면 보낼게요' : '부품으로 저장했어요');
      } catch (e) { toast(e.message); } finally { lock(false); }
    }
    function wire() {
      cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, up));
      ['touchstart', 'touchmove', 'contextmenu'].forEach(t => cv.addEventListener(t, e => e.preventDefault(), { passive: false }));
      const pick = (box, attr, fn) => $(box).addEventListener('click', e => { const b = e.target.closest(`[data-${attr}]`); if (b) fn(b.dataset[attr]); });
      const setColor = c => { color = c; if (tool === 'erase') tool = 'pen'; show(); };
      pick('#drawcats', 'dc', retarget); pick('#penSeg', 't', t => { tool = t; show(); }); pick('#penPalette', 'c', setColor);
      pick('#customlist', 'del', async id => { if (!confirm('이 부품을 지울까요?')) return; if (!await store.remove(cat, id)) toast(store.remote ? '지우지 못했어요. PC 연결을 확인해 주세요' : '지우지 못했어요'); });
      $('#penColor').oninput = e => setColor(e.target.value); $('#penSize').oninput = e => { size = +e.target.value; show(); };
      $('#mirrorOn').onclick = () => { mirror = !mirror; show(); }; $('#fingerOn').onclick = () => { finger = !finger; show(); }; $('#ghostOn').onchange = ghost;
      $('#drawUndo').onclick = ink.undo; $('#drawRedo').onclick = ink.redo; $('#drawClear').onclick = ink.clear; $('#drawSave').onclick = save;
      $('#drawCancel').onclick = () => { if (ink.isEmpty() || confirm('그리던 그림을 버리고 닫을까요?')) close(); };
      store.onChange(mineList); changed();
    }
    wire();
    return { open, undo: () => { if (!busy) ink.undo(); }, redo: () => { if (!busy) ink.redo(); }, get isOpen() { return isOpen(); } };
  }
  window.CMDraw = { init };
})();
