// 도형 도구와 부품 목록. 모든 부품은 이 프로젝트에서 새로 그린 순수 벡터 도형이다.
// 좌표계는 1000x1000, 얼굴 중심은 (500,390).
const MORE = (typeof window === 'undefined') ? require('./parts-face.js') : window.CMMore;
const HEAD = { x: 500, y: 390, rx: 262, ry: 212 };

// 점들을 부드러운 닫힌 곡선으로 잇는다.
function smooth(pts, closed = true) {
  const f = n => n.toFixed(1);
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  if (!closed) {
    let d = `M${f(pts[0][0])},${f(pts[0][1])}`;
    for (let i = 1; i < pts.length - 1; i++) { const m = mid(pts[i], pts[i + 1]); d += `Q${f(pts[i][0])},${f(pts[i][1])} ${f(m[0])},${f(m[1])}`; }
    const z = pts[pts.length - 1]; return d + `L${f(z[0])},${f(z[1])}`;
  }
  const s = mid(pts[pts.length - 1], pts[0]);
  let d = `M${f(s[0])},${f(s[1])}`;
  pts.forEach((p, i) => { const m = mid(p, pts[(i + 1) % pts.length]); d += `Q${f(p[0])},${f(p[1])} ${f(m[0])},${f(m[1])}`; });
  return d + 'Z';
}

// o: w,h 크기 / n 네모난 정도 / c 볼 부풂 / s 볼 높이 / t 위쪽 좁힘 / b 털 굴곡 / k 굴곡 수
function blobPoint(a, cx, cy, rx, ry, o = {}) {
  const { w = 1, h = 1, n = 2.2, c = 0, s = 0.4, t = 0, b = 0, k = 12 } = o;
  const co = Math.cos(a), si = Math.sin(a), e = 2 / n;
  let x = Math.sign(co) * Math.abs(co) ** e, y = Math.sign(si) * Math.abs(si) ** e;
  x *= 1 + c * Math.exp(-(((si - s) / 0.34) ** 2)) - t * Math.max(0, -y);
  const fur = 1 + b * Math.abs(Math.sin((k * a) / 2));
  return [cx + x * rx * w * fur, cy + y * ry * h * fur];
}
function blob(cx, cy, rx, ry, o) {
  const N = o && o.b ? 144 : 72, pts = [];
  for (let i = 0; i < N; i++) pts.push(blobPoint((i / N) * Math.PI * 2, cx, cy, rx, ry, o));
  return smooth(pts);
}

const { FACES, BODIES, EARS, EYES, BROWS, NOSES, MOUTHS, CHEEKS, PATTERNS, HAIRS, TAILS } = MORE;

if (typeof module !== 'undefined' && module.exports) module.exports = { HEAD, smooth, blobPoint, blob, FACES, BODIES, EARS, EYES, BROWS, NOSES, MOUTHS, CHEEKS, PATTERNS, HAIRS, TAILS };
else if (typeof window !== 'undefined') Object.assign(window, { HEAD, smooth, blobPoint, blob, FACES, BODIES, EARS, EYES, BROWS, NOSES, MOUTHS, CHEEKS, PATTERNS, HAIRS, TAILS });
