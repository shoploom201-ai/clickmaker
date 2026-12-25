/* 내가 그린 부품 보관함.
   PC 서버로 열었을 때: PC 폴더(my-parts)에 저장하고 모든 기기가 같이 본다. 못 보낸 것만 이 기기에 남겨 두었다가 다시 보낸다.
   파일로 바로 열었을 때: 이 브라우저에만 저장한다.
   설치한 앱(onDevice): PC 대신 기기 안의 창고(device.js)가 같은 요청을 받는다. */
(function (G) {
  const R = (typeof window === 'undefined') ? require('./rules.js') : window.CMRules;
  const KEY = 'clickmaker_custom_v1';

  function createStore({ remote, onDevice = false, storage, request, urlOf = p => p.img }) {
    let parts = R.blank(), online = !remote, listeners = [];
    const tell = () => listeners.forEach(f => f());
    const readLocal = () => { try { return R.clean(JSON.parse(storage.getItem(KEY))); } catch { return R.blank(); } };
    const writeLocal = v => { try { storage.setItem(KEY, JSON.stringify(v)); return true; } catch { return false; } };
    const without = (all, cat, id) => ({ ...all, [cat]: all[cat].filter(p => p.id !== id) });
    const having = (all, cat, part) => ({ ...all, [cat]: [...all[cat].filter(p => p.id !== part.id), part] });
    const known = new Map(); // 같은 그림의 주소를 매번 새로 만들지 않는다
    const withUrl = p => { if (!known.has(p.id)) known.set(p.id, urlOf(p)); return { ...p, url: known.get(p.id) }; };
    const merge = (a, b) => Object.fromEntries(R.CATS.map(c => [c, [...a[c], ...b[c].filter(p => !a[c].some(q => q.id === p.id))].map(withUrl)]));

    async function send(cat, part) {
      const res = await request('POST', '/api/parts', { cat, id: part.id, img: part.img });
      if (res.ok) return true;
      if (res.status >= 400 && res.status < 500) throw new Error((await res.json()).error || '저장할 수 없는 그림이에요');
      return false;
    }
    let sending = Promise.resolve();
    async function sendWaiting() {
      const waiting = readLocal();
      for (const cat of R.CATS) for (const part of waiting[cat]) {
        try { if (await send(cat, part)) writeLocal(without(readLocal(), cat, part.id)); } catch (e) {
          if (e.name === 'TypeError') throw e; // 연결 끊김. 그 밖에 PC 가 거절한 것은 이 기기에 남겨 두고 다음으로 간다
        }
      }
    }
    const flush = () => { sending = sending.catch(() => {}).then(sendWaiting); return sending; };
    async function load() {
      if (!remote) { parts = merge(readLocal(), R.blank()); tell(); return true; }
      try {
        await flush();
        const res = await request('GET', '/api/parts');
        if (!res.ok) throw new Error('서버 응답 ' + res.status);
        parts = merge(R.clean(await res.json()), readLocal()); online = true;
      } catch { online = false; parts = merge(parts, readLocal()); }
      tell(); return online;
    }
    // 돌려주는 값: 'pc' PC 에 저장 / 'device' 이 기기에 저장. 어디에도 못 남기면 오류를 던진다.
    async function add(cat, img) {
      const part = { id: R.newId(), img };
      if (!R.CATS.includes(cat) || !R.isPart(part)) throw new Error('저장할 수 없는 그림이에요');
      const kept = writeLocal(having(readLocal(), cat, part));
      let where = 'device';
      if (remote) {
        try { online = await send(cat, part); } catch (e) { if (e.name === 'TypeError') online = false; else { writeLocal(without(readLocal(), cat, part.id)); throw e; } }
        if (online) { where = 'pc'; writeLocal(without(readLocal(), cat, part.id)); }
      }
      if (where === 'device' && !kept) throw new Error('저장 공간이 부족해요. 안 쓰는 부품을 지우거나 백업해 주세요');
      parts = { ...parts, [cat]: [...parts[cat].filter(p => p.id !== part.id), withUrl(part)] };
      tell(); return { id: part.id, where: onDevice ? 'device' : where };
    }
    async function remove(cat, id) {
      await sending.catch(() => {}); // 보내는 중인 부품이 지운 뒤에 되살아나지 않게 기다린다
      const onlyHere = readLocal()[cat].some(p => p.id === id);
      if (remote) {
        let res; try { res = await request('DELETE', `/api/parts/${cat}/${id}`); } catch { online = false; }
        if (!onlyHere && !(res && (res.ok || res.status === 404))) { tell(); return false; }
      }
      if (onlyHere && !writeLocal(without(readLocal(), cat, id))) return false;
      parts = without(parts, cat, id); tell(); return true;
    }
    async function importAll(raw) {
      const src = R.clean(raw); let n = 0;
      for (const cat of R.CATS) for (const p of src[cat]) {
        if (find(cat, p.id)) continue;
        if (remote ? await send(cat, p) : writeLocal(having(readLocal(), cat, p))) n++; else throw new Error(`${n}개까지 불러왔고, 나머지는 저장하지 못했어요`);
      }
      await load(); return n;
    }
    const find = (cat, id) => parts[cat] && parts[cat].find(p => p.id === id);
    return {
      load, add, remove, importAll, find, list: cat => parts[cat] || [], exportAll: () => R.clean(parts),
      onChange: f => { listeners = [...listeners, f]; }, get online() { return online; }, remote: remote && !onDevice,
    };
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = { createStore, KEY }; else G.CMStore = { createStore, KEY };
})(typeof window !== 'undefined' ? window : globalThis);
