/* 내보내기: 조립한 캐릭터를 PNG·ZIP 으로 만들어 받는다. */
(function () {
  const CM = window.CM, FULL = [0, 0, 1000, 1000];
  const KEEP_URL = 5 * 60 * 1000; // 아이패드는 '다운로드' 확인을 누를 때까지 파일 주소가 살아 있어야 한다

  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const loadImage = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('그림을 읽지 못했어요')); i.src = src; });
  const toBlob = c => new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('그림을 만들지 못했어요')), 'image/png'));

  // 손그림은 SVG 안에 넣지 않고 캔버스에 직접 얹는다(사파리는 SVG 속 그림을 빼먹을 수 있다)
  async function paint(cfg, { view = FULL, w, h, headOnly = false }) {
    const c = canvas(w, h), g = c.getContext('2d'), [x, y, vw, vh] = view, s = Math.min(w / vw, h / vh);
    for (const l of CM.layers(cfg, { headOnly })) {
      if (l.svg !== undefined) { g.drawImage(await loadImage('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(CM.wrap(l.svg, view, w, h))), 0, 0, w, h); continue; }
      const img = await loadImage(l.img);
      g.save(); g.setTransform(s, 0, 0, s, (w - vw * s) / 2 - x * s, (h - vh * s) / 2 - y * s);
      if (l.clip) g.clip(new Path2D(l.clip)); g.drawImage(img, 0, 0, 1000, 1000); g.restore();
    }
    return c;
  }
  // 그림이 실제로 차지하는 범위
  async function fitView(cfg, { headOnly = false, pad = 14 } = {}) {
    const N = 250, k = 1000 / N, d = (await paint(cfg, { w: N, h: N, headOnly })).getContext('2d').getImageData(0, 0, N, N).data;
    let l = N, t = N, r = -1, b = -1;
    for (let i = 0; i < N * N; i++) if (d[i * 4 + 3] > 8) { const x = i % N, y = (i - x) / N; l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); b = Math.max(b, y); }
    return r < 0 ? FULL : [l * k - pad, t * k - pad, (r - l + 1) * k + pad * 2, (b - t + 1) * k + pad * 2];
  }

  // 흰 테두리: 그림까지의 거리를 재어 바깥에 흰 띠를 깔고 원본을 덮는다
  function distances(alpha, W, H) {
    const d = new Float32Array(W * H); for (let i = 0; i < d.length; i++) d[i] = alpha[i * 4 + 3] > 20 ? 0 : 1e9;
    const sweep = (from, to, step, up) => {
      for (let i = from; i !== to; i += step) {
        const x = i % W, back = step > 0 ? x > 0 : x < W - 1, fore = step > 0 ? x < W - 1 : x > 0, row = i + up;
        let v = d[i]; if (back) v = Math.min(v, d[i - step] + 3);
        if (row >= 0 && row < d.length) { v = Math.min(v, d[row] + 3); if (back) v = Math.min(v, d[row - step] + 4); if (fore) v = Math.min(v, d[row + step] + 4); }
        d[i] = v;
      }
    };
    sweep(0, W * H, 1, -W); sweep(W * H - 1, -1, -1, W); return d;
  }
  function addOutline(src, thick) {
    const W = src.width, H = src.height, d = distances(src.getContext('2d').getImageData(0, 0, W, H).data, W, H);
    const out = canvas(W, H), g = out.getContext('2d'), im = g.createImageData(W, H);
    for (let i = 0; i < d.length; i++) { const a = Math.max(0, Math.min(1, (thick * 3 + 3 - d[i]) / 6)); if (a) im.data.set([255, 255, 255, Math.round(a * 255)], i * 4); }
    g.putImageData(im, 0, 0); g.drawImage(src, 0, 0); return out;
  }

  function download(blob, name) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), KEEP_URL);
  }
  const canShare = files => 'app' in document.documentElement.dataset && navigator.maxTouchPoints > 0 && !!navigator.canShare && navigator.canShare({ files });
  const asFile = f => new File([f.blob], f.name, { type: f.blob.type || 'application/zip' });
  // 설치한 앱에서는 공유 창으로 사진 앱이나 파일 앱에 넣는다. 공유 창은 누른 직후에만 열 수 있어서
  // 그림을 다 만든 다음 버튼을 한 번 더 누르게 한다. 저장했으면 true, 그만두면 false.
  function askAndShare(choices) {
    return new Promise(done => {
      const box = document.createElement('div'); box.className = 'modalbg on'; box.id = 'sharebg';
      box.innerHTML = '<div class="modal" role="dialog" aria-label="저장하기"><h3>다 만들었어요</h3><p>누른 다음 <b>이미지 저장</b>(사진 앱)이나 <b>파일에 저장</b>을 고르세요.</p><div class="foot"></div></div>';
      const finish = ok => { box.remove(); done(ok); }, foot = box.querySelector('.foot');
      const button = (label, act, cls = '') => { const b = document.createElement('button'); b.textContent = label; b.className = cls; b.onclick = act; foot.append(b); };
      button('닫기', () => finish(false));
      choices.forEach(({ label, files }) => button(label, async () => {
        try { await navigator.share({ files }); finish(true); } catch (e) {
          if (e.name === 'AbortError') return; // 공유 창만 닫았으니 다시 고를 수 있게 둔다
          files.forEach(f => download(f, f.name)); finish(true);
        }
      }, 'go'));
      document.body.append(box);
    });
  }
  async function save(blob, name) {
    const files = [asFile({ blob, name })]; if (canShare(files)) return askAndShare([{ label: '저장하기', files }]);
    download(blob, name); return true;
  }
  async function saveZip(files, name) {
    const zip = new JSZip(); for (const f of files) zip.file(f.name, f.blob);
    const blob = await zip.generateAsync({ type: 'blob' }), images = files.map(asFile), packed = [asFile({ blob, name })];
    const choices = [canShare(packed) && { label: 'ZIP 하나로', files: packed }, canShare(images) && { label: `그림 ${images.length}장`, files: images }].filter(Boolean);
    if (choices.length) return askAndShare(choices);
    download(blob, name); return true;
  }
  window.CMExport = { canvas, paint, fitView, addOutline, toBlob, save, saveZip, loadImage };
})();
