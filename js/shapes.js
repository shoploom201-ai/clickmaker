// 부품 그림: 모두 이 프로젝트에서 새로 그린 도형이다. 좌표계는 1000x1000.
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

const FACES = [
  ['동글', {}], ['넓적', { w: 1.08, h: .92 }], ['볼빵빵', { c: .1, s: .45 }], ['왕볼', { c: .19, s: .5, t: .06 }],
  ['찹쌀떡', { w: 1.12, h: .82, n: 2.4 }], ['달걀', { w: .9, h: 1.08, t: .1 }], ['네모', { n: 3.4 }], ['식빵', { n: 3.2, c: -.05, s: .1 }],
  ['물방울', { t: .3, c: .06 }], ['주먹밥', { t: .42, n: 2.5, h: 1.02 }], ['감자', { w: 1.02, n: 2.6, c: .07, s: .7 }], ['고구마', { w: 1.18, h: .8 }],
  ['호빵', { w: 1.06, h: .88, n: 2.5, c: .06, s: .6 }], ['땅콩', { c: .12, s: .6, t: -.02, h: 1.06, w: .92 }], ['만두', { w: 1.1, h: .86, t: .2, c: .05 }], ['젤리', { n: 2.9, w: .94, h: 1.02 }],
  ['복슬', { b: .045, k: 14 }], ['구름', { b: .09, k: 9, w: .96, h: .96 }], ['양털', { b: .07, k: 16, w: .97, h: .97 }], ['밤송이', { b: .05, k: 26 }],
  ['갸름', { w: .88, c: -.04, s: .7 }], ['턱살', { c: .15, s: .75, w: .96 }], ['납작', { w: 1.16, h: .74, n: 2.6 }], ['길쭉', { w: .82, h: 1.12, n: 2.5 }],
  ['호박', { w: 1.1, h: .86, b: .03, k: 8 }], ['모찌', { w: 1.04, h: .9, c: .13, s: .62, n: 2.3 }], ['콩', { w: .86, h: .94 }], ['TV', { w: 1.08, h: .92, n: 4.6 }],
];
// h 는 몸 길이(1 이 기본). 몸 윗부분은 머리 뒤로 들어가 어떤 얼굴과도 붙는다.
const BODIES = [
  ['기본', {}], ['통통', { w: 1.2, c: .08, s: .5 }], ['날씬', { w: .82 }], ['짧은', { w: 1.05, h: .84 }], ['배불뚝이', { w: 1.12, c: .22, s: .45, t: .12 }],
  ['세모', { t: .3, w: 1.1 }], ['네모', { n: 3.3 }], ['복슬', { b: .06, k: 12 }],
];

// 귀: 왼쪽 귀를 그리면 오른쪽은 뒤집어 쓴다. 원점은 얼굴 윤곽선 위의 점, 위쪽이 -y, 바깥쪽이 -x.
// at 정수리에서 벌어진 각도 / lean 바깥으로 기운 각도 / front 얼굴 앞에 놓임 / top 정수리에 하나만 / own 고유색 / alt 오른쪽만 다른 모양
const el = (rx, ry, y = 0, x = 0) => `M${x - rx},${y}a${rx},${ry} 0 1,0 ${rx * 2},0a${rx},${ry} 0 1,0 ${-rx * 2},0Z`;
const RABBIT = { o: 'M-40,40Q-60,-50 -46,-124Q-32,-178 2,-178Q36,-176 46,-122Q58,-50 40,40Z', i: 'M-18,30Q-32,-50 -24,-110Q-14,-144 2,-144Q20,-142 24,-108Q32,-50 18,30Z' };
const EARS = [
  ['없음', null],
  ['곰', { at: 38, lean: 10, o: el(70, 70, -20), i: el(40, 40, -20) }],
  ['꼬마곰', { at: 38, lean: 10, o: el(50, 50, -16), i: el(27, 27, -16) }],
  ['생쥐', { at: 40, lean: 24, o: el(108, 108, -58), i: el(74, 74, -58) }],
  ['고양이', { at: 36, lean: 16, o: 'M-78,46Q-66,-62 -22,-116Q-8,-132 8,-116Q56,-52 82,46Z', i: 'M-44,40Q-36,-36 -10,-80Q26,-34 44,40Z' }],
  ['뾰족', { at: 30, lean: 10, o: 'M-62,46Q-50,-92 -12,-154Q0,-172 12,-154Q50,-92 66,46Z', i: 'M-32,40Q-26,-60 0,-112Q26,-60 34,40Z' }],
  ['여우', { at: 40, lean: 24, o: 'M-96,52Q-78,-70 -20,-140Q-4,-156 14,-138Q70,-50 96,52Z', i: 'M-56,44Q-44,-46 -8,-96Q40,-40 56,44Z' }],
  ['토끼', { at: 22, lean: 8, ...RABBIT }],
  ['짧은 토끼', { at: 26, lean: 12, o: 'M-40,40Q-56,-30 -42,-80Q-28,-116 2,-116Q32,-114 42,-78Q54,-30 40,40Z', i: 'M-19,30Q-30,-26 -21,-66Q-12,-86 2,-86Q17,-84 22,-64Q30,-26 19,30Z' }],
  ['한쪽 접힌 토끼', { at: 22, lean: 8, ...RABBIT, alt: 'M-38,40Q-50,-20 -42,-66Q-62,-38 -96,-26Q-126,-22 -130,-52Q-126,-96 -84,-122Q-40,-144 2,-130Q42,-112 48,-62Q54,-10 40,40Z' }],
  ['처진 귀', { at: 52, front: 1, o: 'M34,-26Q4,-62 -46,-30Q-110,22 -116,112Q-116,176 -78,182Q-36,182 -16,112Q2,46 48,22Z', i: '' }],
  ['강아지', { at: 48, front: 1, o: 'M42,-22Q-4,-66 -58,-36Q-108,-4 -104,64Q-98,110 -62,104Q-30,96 -14,58Q4,26 54,20Z', i: '' }],
  ['비글', { at: 56, front: 1, o: 'M30,-30Q-12,-60 -58,-18Q-108,44 -110,150Q-108,226 -66,232Q-22,230 -8,150Q0,66 40,22Z', i: '' }],
  ['돼지', { at: 38, lean: 20, o: 'M-62,42Q-66,-40 -34,-88Q-20,-104 0,-88Q48,-44 62,42Z', i: 'M-34,-88Q-20,-104 0,-88Q26,-64 40,-28Q0,-2 -48,-20Q-48,-60 -34,-88Z' }],
  ['코알라', { at: 60, o: blob(-34, -30, 104, 96, { b: .09, k: 10 }), i: el(58, 52, -28, -38) }],
  ['양', { at: 72, o: 'M30,-30Q-30,-62 -96,-34Q-140,-10 -128,24Q-96,56 -36,46Q10,40 34,28Z', i: 'M-10,-20Q-60,-34 -100,-8Q-80,26 -12,22Z' }],
  ['사람', { at: 90, o: el(38, 48, 14, -8), i: el(18, 26, 14, -18), is: -.12 }],
  ['뿔', { at: 30, lean: 14, own: '#F6E3B4', o: 'M-34,36Q-44,-30 -26,-78Q-16,-108 4,-122Q12,-124 12,-114Q14,-44 36,36Z', i: '' }],
  ['사슴뿔', { at: 22, lean: 14, own: '#B98A5E', o: 'M-14,36L-14,-40Q-58,-56 -66,-104Q-60,-122 -46,-110Q-38,-80 -13,-74L-12,-140Q0,-158 12,-140L13,-94Q44,-100 52,-128Q66,-140 74,-124Q68,-72 14,-58L16,36Z', i: '' }],
  ['새싹', { top: 1, own: '#8CCB6B', o: 'M-8,30L-7,-40Q-78,-40 -92,-104Q-26,-118 0,-60Q20,-124 92,-108Q86,-42 8,-40L8,30Z', i: '' }],
  ['잔머리', { top: 1, o: 'M-42,30Q-56,-30 -24,-84Q-14,-40 -2,-26Q6,-78 44,-104Q32,-48 42,30Z', i: '' }],
  ['유니콘', { top: 1, front: 1, own: '#FFD66B', o: 'M-36,62L-4,-122Q0,-130 4,-122L36,62Q0,78 -36,62Z', i: 'M-26,22L17,-34L22,-8L-31,48Z' }],
];

// 눈: 왼쪽 눈 기준. m 은 좌우 방향(-1/1), K 는 선 색, C 는 눈동자 색
const st = (w = 11) => `fill="none" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
const EYES = [
  ['점', (m, K, C) => `<circle r="19" fill="${C}"/>`],
  ['작은 점', (m, K, C) => `<circle r="12" fill="${C}"/>`],
  ['콩', (m, K, C) => `<ellipse rx="17" ry="27" fill="${C}"/>`],
  ['반짝', (m, K, C) => `<circle r="30" fill="${C}"/><circle cx="-9" cy="-10" r="10" fill="#fff"/><circle cx="10" cy="10" r="5" fill="#fff"/>`],
  ['왕반짝', (m, K, C) => `<ellipse rx="36" ry="43" fill="${C}"/><circle cx="-11" cy="-15" r="14" fill="#fff"/><circle cx="13" cy="16" r="7" fill="#fff"/>`],
  ['또렷', (m, K, C) => `<circle r="35" fill="#fff" stroke="${K}" stroke-width="9"/><circle r="17" fill="${C}"/>`],
  ['놀란', (m, K, C) => `<circle r="40" fill="#fff" stroke="${K}" stroke-width="9"/><circle r="8" fill="${C}"/>`],
  ['곁눈질', (m, K, C) => `<circle r="35" fill="#fff" stroke="${K}" stroke-width="9"/><circle cx="16" cy="2" r="15" fill="${C}"/>`],
  ['졸린', (m, K, C) => `<path d="M-32,-4A32,32 0 0,0 32,-4Z" fill="#fff" stroke="${K}" stroke-width="9" stroke-linejoin="round"/><path d="M-13,-2A13,15 0 0,0 13,-2Z" fill="${C}"/>`],
  ['속눈썹', (m, K, C) => `<ellipse rx="22" ry="29" fill="${C}"/><circle cx="-6" cy="-10" r="8" fill="#fff"/><path d="M${18 * m},-20L${38 * m},-34M${23 * m},-7L${44 * m},-12" stroke="${K}" ${st(8)}/>`],
  ['웃는', (m, K) => `<path d="M-30,10Q0,-30 30,10" stroke="${K}" ${st()}/>`],
  ['감은', (m, K) => `<path d="M-30,-6Q0,24 30,-6" stroke="${K}" ${st()}/>`],
  ['일자', (m, K) => `<path d="M-28,0L28,0" stroke="${K}" ${st()}/>`],
  ['꾹', (m, K) => `<path d="M${22 * m},-22L${-20 * m},0L${22 * m},22" stroke="${K}" ${st()}/>`],
  ['엑스', (m, K) => `<path d="M-20,-20L20,20M20,-20L-20,20" stroke="${K}" ${st()}/>`],
  ['하트', () => `<path d="M0,36C-64,-8 -40,-48 -14,-40Q-4,-36 0,-24Q4,-36 14,-40C40,-48 64,-8 0,36Z" fill="#FF5C7A"/>`],
  ['별', () => `<path d="M0,-42L12,-14L42,-12L19,8L27,38L0,21L-27,38L-19,8L-42,-12L-12,-14Z" fill="#FFC933" stroke="#E59A00" stroke-width="5" stroke-linejoin="round"/>`],
  ['빙글', (m, K) => `<path d="M0,0Q12,-10 14,4Q10,22 -8,16Q-28,4 -16,-18Q8,-38 32,-12Q42,24 10,38" stroke="${K}" ${st(8)}/>`],
  ['울먹', (m, K, C) => `<ellipse rx="33" ry="37" fill="${C}"/><circle cx="-9" cy="-13" r="12" fill="#fff"/><path d="M-26,16Q0,4 26,16Q16,38 0,38Q-16,38 -26,16Z" fill="#9ADCFF"/>`],
  ['화난', (m, K, C) => `<path d="M${-30 * m},4L${28 * m},-22Q${34 * m},26 0,28Q${-28 * m},26 ${-30 * m},4Z" fill="#fff" stroke="${K}" stroke-width="9" stroke-linejoin="round"/><circle cy="7" r="11" fill="${C}"/>`],
];
const BROWS = [
  ['없음', null], ['기본', (m, K) => `<path d="M-24,4Q0,-10 24,4" stroke="${K}" ${st(9)}/>`],
  ['일자', (m, K) => `<path d="M-22,0L22,0" stroke="${K}" ${st(9)}/>`],
  ['굵은', (m, K) => `<path d="M-26,3Q0,-9 26,3" stroke="${K}" ${st(20)}/>`],
  ['콩', (m, K) => `<ellipse rx="15" ry="9" fill="${K}"/>`],
  ['화남', (m, K) => `<path d="M${-26 * m},14L${24 * m},-12" stroke="${K}" ${st(12)}/>`],
  ['슬픔', (m, K) => `<path d="M${-24 * m},-10Q${4 * m},-6 ${26 * m},12" stroke="${K}" ${st(9)}/>`],
  ['짱구', (m, K) => `<path d="M-34,12Q-18,-16 6,-12Q30,-8 36,10" stroke="${K}" ${st(22)}/>`],
  ['한쪽 올림', (m, K) => `<path d="M-24,${m > 0 ? -14 : 6}Q0,${m > 0 ? -34 : 0} 24,${m > 0 ? -16 : 6}" stroke="${K}" ${st(9)}/>`],
];
const NOSES = [
  ['없음', null], ['점', K => `<ellipse rx="9" ry="7" fill="${K}"/>`], ['타원', K => `<ellipse rx="19" ry="13" fill="${K}"/>`],
  ['세모', K => `<path d="M-17,-10Q0,-16 17,-10Q12,8 0,13Q-12,8 -17,-10Z" fill="${K}"/>`],
  ['왕코', K => `<ellipse rx="34" ry="25" fill="${K}"/><ellipse cx="-10" cy="-9" rx="9" ry="5" fill="#fff"/>`],
  ['분홍', K => `<path d="M-16,-10Q0,-15 16,-10Q11,8 0,12Q-11,8 -16,-10Z" fill="#FF9DB0" stroke="${K}" stroke-width="6"/>`],
  ['하트', () => `<path d="M0,17C-32,-4 -18,-24 0,-10C18,-24 32,-4 0,17Z" fill="#FF7C93"/>`],
  ['돼지코', K => `<ellipse rx="46" ry="32" fill="#FFB3C0" stroke="${K}" stroke-width="9"/><ellipse cx="-15" rx="7" ry="11" fill="${K}"/><ellipse cx="15" rx="7" ry="11" fill="${K}"/>`],
  ['부리', K => `<path d="M-46,0Q0,-34 46,0Q0,34 -46,0Z" fill="#FFB02E" stroke="${K}" stroke-width="9" stroke-linejoin="round"/><path d="M-36,2Q0,14 36,2" stroke="${K}" ${st(7)}/>`],
  ['코알라', K => `<ellipse cy="-6" rx="27" ry="42" fill="${K}"/>`],
  ['사람', K => `<path d="M-4,-10Q14,4 -4,9" stroke="${K}" ${st(7)}/>`],
];
const TONGUE = '#FF7D8E';
const MOUTHS = [
  ['없음', null], ['미소', K => `<path d="M-24,-5Q0,20 24,-5" stroke="${K}" ${st(9)}/>`],
  ['고양이', K => `<path d="M-32,-3Q-26,17 -9,15Q0,12 0,-3Q0,12 9,15Q26,17 32,-3" stroke="${K}" ${st(9)}/>`],
  ['작은 오', K => `<ellipse cy="5" rx="11" ry="14" fill="#7A2E35" stroke="${K}" stroke-width="7"/>`],
  ['활짝', K => `<path d="M-42,-9Q0,2 42,-9Q38,46 0,48Q-38,46 -42,-9Z" fill="#7A2E35" stroke="${K}" stroke-width="9" stroke-linejoin="round"/><path d="M-22,34Q0,14 22,34Q12,44 0,44Q-12,44 -22,34Z" fill="${TONGUE}"/>`],
  ['헤헤', K => `<path d="M-28,-6Q0,4 28,-6Q24,28 0,30Q-24,28 -28,-6Z" fill="${TONGUE}" stroke="${K}" stroke-width="9" stroke-linejoin="round"/>`],
  ['메롱', K => `<path d="M-6,8Q-6,42 12,42Q30,40 26,4Z" fill="${TONGUE}" stroke="${K}" stroke-width="7"/><path d="M-32,-5Q0,20 32,-5" stroke="${K}" ${st(9)}/>`],
  ['시무룩', K => `<path d="M-24,14Q0,-14 24,14" stroke="${K}" ${st(9)}/>`],
  ['일자', K => `<path d="M-22,4L22,4" stroke="${K}" ${st(9)}/>`],
  ['물결', K => `<path d="M-36,4Q-24,-12 -12,4T12,4T36,4" stroke="${K}" ${st(9)}/>`],
  ['비명', K => `<path d="M-34,0Q-34,-22 0,-22Q34,-22 34,0L30,46Q0,62 -30,46Z" fill="#7A2E35" stroke="${K}" stroke-width="9"/><path d="M-20,42Q0,20 20,42Q0,52 -20,42Z" fill="${TONGUE}"/>`],
  ['엉엉', K => `<path d="M-44,34Q-40,-14 0,-14Q40,-14 44,34Q0,22 -44,34Z" fill="#7A2E35" stroke="${K}" stroke-width="9" stroke-linejoin="round"/>`],
  ['이빨', K => `<path d="M-38,-6Q0,4 38,-6Q34,28 0,28Q-34,28 -38,-6Z" fill="#fff" stroke="${K}" stroke-width="9" stroke-linejoin="round"/><path d="M-34,11L34,11M-12,0V27M12,0V27" stroke="${K}" stroke-width="5"/>`],
  ['송곳니', K => `<path d="M-28,-4Q0,18 28,-4" stroke="${K}" ${st(9)}/><path d="M9,8L16,24L24,2Z" fill="#fff" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>`],
  ['뽀뽀', K => `<path d="M-7,-14Q15,-10 3,1Q17,8 -7,15" stroke="${K}" ${st(9)}/>`],
  ['토끼 이', K => `<path d="M-13,6H13V25Q7,29 0,25Q-7,29 -13,25Z" fill="#fff" stroke="${K}" stroke-width="6"/><path d="M0,7V25" stroke="${K}" stroke-width="4"/><path d="M-30,-4Q0,18 30,-4" stroke="${K}" ${st(9)}/>`],
  ['냠냠', K => `<path d="M-26,-2Q-22,16 0,12Q22,16 26,-2" stroke="${K}" ${st(9)}/><circle cx="34" cy="8" r="6" fill="#C98B4E"/><circle cx="-36" cy="12" r="5" fill="#C98B4E"/>`],
  ['삐죽', K => `<path d="M-22,10L0,-6L22,10" stroke="${K}" ${st(9)}/>`],
];
const CHEEKS = [
  ['없음', null], ['동그라미', (m, c) => `<circle r="32" fill="${c}"/>`], ['타원', (m, c) => `<ellipse rx="42" ry="25" fill="${c}"/>`],
  ['왕볼', (m, c) => `<circle r="50" fill="${c}"/>`], ['빗금', (m, c, K) => `<path d="M-20,12L-10,-12M-2,12L8,-12M16,12L26,-12" stroke="${c}" ${st(8)}/>`],
  ['하트', (m, c) => `<path d="M0,28C-48,-6 -28,-38 0,-16C28,-38 48,-6 0,28Z" fill="${c}"/>`],
  ['수염', (m, c, K) => `<path d="M${10 * m},-14L${58 * m},-24M${10 * m},0L${62 * m},0M${10 * m},14L${58 * m},24" stroke="${K}" ${st(7)}/>`],
  ['주근깨', (m, c, K) => `<g fill="${K}" opacity=".45"><circle cx="-16" r="5"/><circle cx="2" cy="-9" r="5"/><circle cx="16" cy="3" r="5"/></g>`],
];
// 무늬: 얼굴 안쪽에만 보인다. c 는 무늬 색, 셋째 값은 '자동' 색을 얼굴색보다 얼마나 밝게(+)/어둡게(-) 할지
const LIGHT = .34, DARK = -.36;
const PATTERNS = [
  ['없음', null],
  ['주둥이', c => `<ellipse cx="500" cy="500" rx="104" ry="70" fill="${c}"/>`, LIGHT],
  ['햄스터', c => `<path d="M160,660V440Q400,400 500,300Q600,400 840,440V660Z" fill="${c}"/>`, LIGHT],
  ['가면', c => `<path d="M150,680V430Q240,300 400,330Q480,350 500,420Q520,350 600,330Q760,300 850,430V680Z" fill="${c}"/>`, LIGHT],
  ['판다', c => `<ellipse cx="384" cy="402" rx="62" ry="74" transform="rotate(24 384 402)" fill="${c}"/><ellipse cx="616" cy="402" rx="62" ry="74" transform="rotate(-24 616 402)" fill="${c}"/>`, DARK],
  ['줄무늬', c => `<path d="M500,140V262M440,140V238M560,140V238M130,366H296M130,420H280M870,366H704M870,420H720" stroke="${c}" stroke-width="26" stroke-linecap="round"/>`, DARK],
  ['한쪽 얼룩', c => `<ellipse cx="640" cy="330" rx="128" ry="120" fill="${c}"/>`, DARK],
  ['삼색', c => `<ellipse cx="300" cy="230" rx="150" ry="130" fill="${c}"/><ellipse cx="710" cy="230" rx="150" ry="130" fill="#5B4A45"/>`, LIGHT],
  ['콧등', c => `<path d="M470,130Q500,250 440,480Q500,556 560,480Q500,250 530,130Z" fill="${c}"/>`, LIGHT],
  ['반반', c => `<rect x="500" y="0" width="500" height="1000" fill="${c}"/>`, DARK],
  ['점박이', c => `<g fill="${c}"><circle cx="336" cy="288" r="36"/><circle cx="430" cy="222" r="22"/><circle cx="672" cy="272" r="46"/><circle cx="716" cy="400" r="22"/><circle cx="288" cy="396" r="18"/></g>`, DARK],
  ['아래쪽', c => `<rect x="100" y="452" width="800" height="400" fill="${c}"/>`, LIGHT],
];
// 머리카락: f 앞머리 모양, b 뒷머리
const HAIRS = [
  ['없음', null], ['뱅', { f: 'bang' }], ['일자뱅 단발', { f: 'flat', b: 'bob' }], ['가르마 단발', { f: 'part', b: 'bob' }], ['긴 생머리', { f: 'part', b: 'long' }],
  ['일자뱅 긴머리', { f: 'flat', b: 'long' }], ['양갈래', { f: 'bang', b: 'twin' }], ['양 똥머리', { f: 'flat', b: 'buns' }], ['똥머리', { f: 'part', b: 'bun' }],
  ['삐죽머리', { f: 'spike', b: 'spike' }], ['뽀글머리', { f: 'curl', b: 'curl' }], ['바가지', { f: 'bowl' }], ['포니테일', { f: 'side', b: 'pony' }], ['옆가르마', { f: 'side' }], ['짧은 머리', { f: 'short' }],
];
// 꼬리: 몸 뒤에 놓이고 팔 바깥으로 보인다. C 몸 색, K 선 색
const tube = (d, C, K, w) => `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${d}" stroke="${K}" stroke-width="${w + 24}"/><path d="${d}" stroke="${C}" stroke-width="${w}"/></g>`;
const edge = K => `stroke="${K}" stroke-width="12" stroke-linejoin="round"`;
const FOX = 'M620,884Q700,936 792,862Q862,780 814,664Q802,640 784,662Q746,722 700,756Q640,800 620,884Z';
const TAILS = [
  ['없음', null],
  ['동글', (C, K) => `<circle cx="712" cy="864" r="50" fill="${C}" ${edge(K)}/>`],
  ['고양이', (C, K) => tube('M620,872Q788,908 806,784Q814,694 764,668', C, K, 36)],
  ['여우', (C, K) => `<path d="${FOX}" fill="${C}"/><path d="M832,734Q828,696 814,664Q802,640 784,662Q764,692 740,720Q770,716 784,742Q806,720 832,734Z" fill="#FFF6E8"/><path d="${FOX}" fill="none" ${edge(K)}/>`],
  ['돼지', (C, K) => tube('M640,850Q740,856 748,808Q746,774 716,784Q694,802 720,826Q762,850 806,812', C, K, 16)],
  ['악마', (C, K) => tube('M620,884Q778,904 790,756', C, K, 14) + `<path d="M790,664Q800,712 846,748Q812,744 790,762Q768,744 734,748Q780,712 790,664Z" fill="${C}" ${edge(K)}/>`],
];

if (typeof module !== 'undefined' && module.exports) module.exports = { HEAD, smooth, blobPoint, blob, FACES, BODIES, EARS, EYES, BROWS, NOSES, MOUTHS, CHEEKS, PATTERNS, HAIRS, TAILS };
else if (typeof window !== 'undefined') Object.assign(window, { HEAD, smooth, blobPoint, blob, FACES, BODIES, EARS, EYES, BROWS, NOSES, MOUTHS, CHEEKS, PATTERNS, HAIRS, TAILS });
