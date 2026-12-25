/* 펜 엔진: 선·지우개·채우기를 순서대로 기록(ops)하고 1000x1000 캔버스에 그린다. 되돌리기는 기록을 빼고 다시 그린다. */
(function (G) {
  const PF = (typeof window === 'undefined') ? require('./vendor/perfect-freehand.js') : window.PerfectFreehand;
  const SIZE = 1000, WALL = 110, GAP = 5; // GAP: 이 정도 벌어진 선 틈은 이어진 것으로 본다

  function outline(points, size, thinning) {
    const pts = PF.getStroke(points, { size, thinning, smoothing: .5, streamline: .45, simulatePressure: false, last: true });
    if (pts.length < 3) return '';
    const f = n => n.toFixed(1), mid = (a, b) => `${f((a[0] + b[0]) / 2)},${f((a[1] + b[1]) / 2)}`;
    return `M${mid(pts[pts.length - 1], pts[0])}` + pts.map((p, i) => `Q${f(p[0])},${f(p[1])} ${mid(p, pts[(i + 1) % pts.length])}`).join('') + 'Z';
  }

  // ---- 채우기 (캔버스 없이 계산만) ----
  function dilate(src, W, H, r) {
    if (!r) return src;
    const pass = (from, n, m, at) => {
      const to = new Uint8Array(from.length);
      for (let j = 0; j < m; j++) {
        for (let i = 0, last = -1e9; i < n; i++) { const k = at(i, j); if (from[k]) last = i; if (i - last <= r) to[k] = 1; }
        for (let i = n - 1, last = 1e9; i >= 0; i--) { const k = at(i, j); if (from[k]) last = i; if (last - i <= r) to[k] = 1; }
      }
      return to;
    };
    return pass(pass(src, W, H, (i, j) => j * W + i), H, W, (i, j) => i * W + j);
  }
  function spread(open, W, H, start) {
    const mask = new Uint8Array(W * H), stack = new Int32Array(W * H); let n = 1, edge = false;
    stack[0] = start; mask[start] = 1;
    while (n) {
      const i = stack[--n], x = i % W, y = (i - x) / W;
      if (x === 0 || y === 0 || x === W - 1 || y === H - 1) edge = true;
      const visit = k => { if (!mask[k] && open(k)) { mask[k] = 1; stack[n++] = k; } };
      if (x > 0) visit(i - 1); if (x < W - 1) visit(i + 1); if (y > 0) visit(i - W); if (y < H - 1) visit(i + W);
    }
    return { mask, edge };
  }
  // 빈 곳을 누르면 선 안쪽을 선 밑에 깔 자리(under), 색이 있는 곳을 누르면 같은 색 자리를 찾는다. 선이 열려 있으면 leak.
  function region(data, W, H, sx, sy) {
    const start = sy * W + sx, near = (k, tol) => { let d = 0; for (let c = 0; c < 4; c++) d += Math.abs(data[k * 4 + c] - data[start * 4 + c]); return d <= tol; };
    if (data[start * 4 + 3] >= WALL) return { mask: dilate(spread(k => near(k, 60), W, H, start).mask, W, H, 1), under: false };
    const wall = new Uint8Array(W * H); for (let i = 0; i < wall.length; i++) wall[i] = data[i * 4 + 3] >= WALL ? 1 : 0;
    for (const gap of [GAP, 3, 1, 0]) {
      const wide = dilate(wall, W, H, gap); if (wide[start]) continue;
      const { mask, edge } = spread(k => !wide[k], W, H, start);
      return edge ? { leak: true } : { mask: dilate(mask, W, H, gap + 1), under: true };
    }
    return { leak: true };
  }
  // 칠한 자리만 담아 태블릿 메모리를 아낀다
  function bounds(mask, W = SIZE) {
    let l = W, t = W, r = 0, b = 0;
    for (let i = 0; i < mask.length; i++) if (mask[i]) { const x = i % W, y = (i - x) / W; if (x < l) l = x; if (x > r) r = x; if (y < t) t = y; if (y > b) b = y; }
    return { x: l, y: t, w: r - l + 1, h: b - t + 1 };
  }
  const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));

  function createInk(view, onChange = () => {}) {
    const sheet = view.ownerDocument.createElement('canvas'); sheet.width = sheet.height = SIZE;
    const base = sheet.getContext('2d'), screen = view.getContext('2d');
    let ops = [], undone = [], live = null;

    function stroke(g, op) {
      const erase = op.t === 'erase', draw = pts => { g.fill(new Path2D(outline(pts, erase ? op.w * 1.6 : op.w, erase || !op.pen ? 0 : .55))); };
      g.save(); g.globalCompositeOperation = erase ? 'destination-out' : 'source-over'; g.fillStyle = op.c || '#000';
      draw(op.p); if (op.m) draw(op.p.map(([x, y, p]) => [SIZE - x, y, p])); g.restore();
    }
    function pour(g, op, x) {
      const px = Math.max(0, Math.min(SIZE - 1, Math.round(x))), py = Math.max(0, Math.min(SIZE - 1, Math.round(op.y)));
      const found = region(g.getImageData(0, 0, SIZE, SIZE).data, SIZE, SIZE, px, py); if (found.leak) return null;
      const [r, gr, b] = rgb(op.c), box = bounds(found.mask), c = view.ownerDocument.createElement('canvas'); c.width = box.w; c.height = box.h;
      const cg = c.getContext('2d'), im = cg.createImageData(box.w, box.h);
      for (let i = 0; i < box.w * box.h; i++) if (found.mask[(box.y + Math.floor(i / box.w)) * SIZE + box.x + i % box.w]) im.data.set([r, gr, b, 255], i * 4);
      cg.putImageData(im, 0, 0); return { c, x: box.x, y: box.y, mode: found.under ? 'destination-over' : 'source-over' };
    }
    const stamp = (g, b) => { g.save(); g.globalCompositeOperation = b.mode; g.drawImage(b.c, b.x, b.y); g.restore(); };
    // 채운 결과는 기억해 두어 되돌리기 때 다시 계산하지 않는다
    const baked = new WeakMap();
    function apply(op) {
      if (op.t !== 'fill') { stroke(base, op); return true; }
      if (!baked.has(op)) {
        const first = pour(base, op, op.x); if (!first) return false;
        stamp(base, first); const second = op.m && Math.abs(op.x - SIZE / 2) > 1 ? pour(base, op, SIZE - op.x) : null;
        if (second) stamp(base, second); baked.set(op, [first, second].filter(Boolean)); return true;
      }
      baked.get(op).forEach(b => stamp(base, b)); return true;
    }
    function paint() { screen.clearRect(0, 0, SIZE, SIZE); screen.drawImage(sheet, 0, 0); if (live) { screen.save(); stroke(screen, live); screen.restore(); } }
    function rebuild() { base.clearRect(0, 0, SIZE, SIZE); ops = ops.filter(apply); paint(); }
    function push(op) { if (!apply(op)) return false; ops = [...ops, op]; undone = []; paint(); onChange(); return true; }

    return {
      begin(op, p) { live = { ...op, p: [p] }; paint(); },
      extend(pts) { if (live) { live = { ...live, p: live.p.concat(pts) }; paint(); } },
      end() { const op = live; live = null; if (op) push(op); },
      cancel() { live = null; paint(); },
      fill: op => push({ ...op, t: 'fill' }),
      clear() { if (ops.length) push({ t: 'erase', c: '#000', w: SIZE * 3, p: [[500, 500, .5]] }); },
      undo() { if (!ops.length) return; undone = [...undone, ops[ops.length - 1]]; ops = ops.slice(0, -1); rebuild(); onChange(); },
      redo() { if (!undone.length) return; const op = undone[undone.length - 1]; const rest = undone.slice(0, -1); push(op); undone = rest; onChange(); },
      load(list) { ops = list; undone = []; live = null; rebuild(); onChange(); },
      isEmpty() { const d = base.getImageData(0, 0, SIZE, SIZE).data; for (let i = 3; i < d.length; i += 4) if (d[i] > 8) return false; return true; },
      toUrl(size = SIZE) { if (size === SIZE) return sheet.toDataURL('image/png'); const c = view.ownerDocument.createElement('canvas'); c.width = c.height = size; c.getContext('2d').drawImage(sheet, 0, 0, size, size); return c.toDataURL('image/png'); },
      get blank() { const z = ops[ops.length - 1]; return !z || (z.t === 'erase' && z.w > SIZE); },
      get live() { return !!live; }, get ops() { return ops; }, get canUndo() { return ops.length > 0; }, get canRedo() { return undone.length > 0; },
    };
  }
  const api = { createInk, region, outline, dilate, bounds, SIZE };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else G.CMInk = api;
})(typeof window !== 'undefined' ? window : globalThis);
