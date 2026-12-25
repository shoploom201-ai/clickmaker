// 캐릭터 조립기: shapes.js 의 부품과 사용자가 그린 부품(_img)을 아래에서 위로 쌓는다. 좌표계는 1000x1000.
(function (G) {
  const S = (typeof window === 'undefined') ? require('./shapes.js') : window;
  const { HEAD, blob, blobPoint, FACES, BODIES, EARS, EYES, BROWS, NOSES, MOUTHS, CHEEKS, PATTERNS, HAIRS, TAILS } = S;

  const PAL = { 동물: { line: '#4A2E1E' }, 사람: { line: '#5A3A28' }, 쪼꼬미: { line: '#5B4A45' } };
  const FACE_COLORS = ['#D39A64', '#C8824B', '#8C5A3C', '#FBD9BE', '#FFFFFF', '#F3E8DA', '#B8B2AC', '#3C3A38', '#F6C945', '#E89AB0', '#9FD0E8', '#A6D98B', '#C8A6E0', '#FF9E7A'];
  const HAIR_COLORS = ['#3A2B22', '#5A3A28', '#86543A', '#C98A3C', '#E8C06A', '#8A8A8A', '#2E2E36', '#B65B4A', '#6A4E8C', '#D98AA6'];
  const ACC = ['#FF8FA3', '#FFB0C0', '#FF6F8B', '#FFD36B', '#9AD1F0', '#B6E39A', '#C9A6E6'];
  const FULL = [0, 0, 1000, 1000];
  const BODY = { top: 530, len: 410, hand: 242, foot: 378, belly: 288 };
  const EYE_GAP = 104, CHIN = 602; // 기본 얼굴의 턱 높이

  // ---- 색 ----
  const clamp = n => Math.max(0, Math.min(255, Math.round(n)));
  function shade(hex, amt) {
    const m = /^#?([0-9a-f]{6})$/i.exec(hex); if (!m) return hex;
    const n = parseInt(m[1], 16), t = amt < 0 ? 0 : 255, p = Math.abs(amt);
    const mix = c => clamp(c + (t - c) * p);
    return '#' + ((mix(n >> 16) << 16) | (mix((n >> 8) & 255) << 8) | mix(n & 255)).toString(16).padStart(6, '0');
  }
  // 무늬 색을 '자동'으로 두면 얼굴색에서 만든다. 흰 얼굴은 더 밝아질 수 없으니 어둡게 한다.
  function autoPattern(cfg) {
    const amt = (PATTERNS[cfg.pattern] || [])[2] || .34;
    return shade(cfg.faceColor, cfg.faceColor.toUpperCase() === '#FFFFFF' ? Math.min(amt, -.14) : amt);
  }

  // ---- 얼굴 윤곽 ----
  const boxes = new Map();
  function headBox(i) {
    if (!boxes.has(i)) {
      const pts = Array.from({ length: 144 }, (_, k) => blobPoint((k / 144) * Math.PI * 2, HEAD.x, HEAD.y, HEAD.rx, HEAD.ry, FACES[i][1]));
      const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
      boxes.set(i, { l: Math.min(...xs), r: Math.max(...xs), t: Math.min(...ys), b: Math.max(...ys) });
    }
    return boxes.get(i);
  }
  const headPath = i => blob(HEAD.x, HEAD.y, HEAD.rx, HEAD.ry, FACES[i][1]);

  // ---- 부위별 그림 ----
  const edge = K => `stroke="${K}" stroke-width="12" stroke-linejoin="round"`;
  function ear(d, right, cfg, K) {
    const color = d.own || cfg.earColor || cfg.faceColor;
    const rad = (-90 - (d.at || 0)) * Math.PI / 180;
    const [x, y] = blobPoint(rad, HEAD.x, HEAD.y, HEAD.rx, HEAD.ry, FACES[cfg.face][1]);
    const folded = right && d.alt, turn = d.lean || 0;
    const place = right ? `translate(${(1000 - x).toFixed(1)},${y.toFixed(1)}) rotate(${turn}) scale(-1,1)` : `translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${-turn})`;
    const inner = d.i && !folded ? `<path d="${d.i}" fill="${shade(color, d.is || (d.own ? -.18 : .42))}"/>` : '';
    return `<g transform="${place}"><path d="${folded ? d.alt : d.o}" fill="${color}"/>${inner}<path d="${folded ? d.alt : d.o}" fill="none" ${edge(K)}/></g>`;
  }
  const ears = (d, cfg, K) => d.top ? ear(d, false, cfg, K) : ear(d, false, cfg, K) + ear(d, true, cfg, K);

  function body(o, color, belly, K) {
    const h = o.h || 1, ry = BODY.len * h / 2, y = k => BODY.top + BODY[k] * h, shape = { t: .08, ...o, h: 1 };
    const hand = (x, a) => `<ellipse cx="${x}" cy="${y('hand')}" rx="46" ry="62" transform="rotate(${a} ${x} ${y('hand')})"/>`;
    const foot = x => `<ellipse cx="${x}" cy="${y('foot')}" rx="60" ry="44"/>`;
    return `<path d="${blob(500, BODY.top + ry, 196, ry, shape)}" fill="${color}" ${edge(K)}/><ellipse cx="500" cy="${y('belly')}" rx="110" ry="${88 * h}" fill="${belly}"/>`
      + `<g fill="${color}" ${edge(K)}>${hand(322, 24)}${hand(678, -24)}${foot(418)}${foot(582)}</g>`;
  }

  const HAIR_BACK = {
    bob: 'M218,372Q204,108 500,104Q796,108 782,372L790,540Q790,598 734,594H266Q210,598 210,540Z',
    long: 'M218,372Q204,104 500,102Q796,104 782,372L806,700Q808,764 752,756H248Q192,764 194,700Z',
    twin: 'M300,250Q172,286 172,470Q168,610 236,628Q306,620 318,520Q330,400 330,320ZM700,250Q828,286 828,470Q832,610 764,628Q694,620 682,520Q670,400 670,320Z',
    buns: 'M190,190a84,84 0 1,0 168,0a84,84 0 1,0 -168,0ZM642,190a84,84 0 1,0 168,0a84,84 0 1,0 -168,0Z',
    bun: 'M412,128a88,88 0 1,0 176,0a88,88 0 1,0 -176,0Z',
    pony: 'M690,236Q868,268 852,500Q838,668 764,676Q702,640 716,500Q712,380 660,320Z',
    spike: 'M214,372L176,318L232,268L206,196L280,184L288,112L360,134L402,66L456,112L510,50L556,110L620,74L648,138L722,122L730,192L800,206L770,276L826,326L786,372Z',
  };
  const HAIR_FRONT = {
    bang: 'M236,384Q226,144 500,134Q774,144 764,384Q704,268 648,330Q612,256 560,322Q520,248 480,322Q440,256 396,330Q328,268 236,384Z',
    flat: 'M236,384Q226,144 500,134Q774,144 764,384Q752,330 740,312Q500,268 260,312Q248,330 236,384Z',
    part: 'M236,384Q226,144 500,134Q774,144 764,384Q736,268 540,262Q500,220 468,286Q330,262 236,384Z',
    spike: 'M236,392Q226,144 500,132Q774,144 764,392Q726,290 684,336Q660,258 612,320Q590,240 540,314Q516,238 470,320Q440,252 394,334Q352,262 314,336Q276,292 236,392Z',
    curl: 'M236,384Q214,170 500,140Q786,170 764,384Q748,316 704,336Q716,286 656,306Q664,256 602,290Q612,240 546,282Q534,234 484,286Q440,246 412,304Q360,268 342,324Q290,290 236,384Z',
    bowl: 'M228,396Q220,140 500,130Q780,140 772,396Q762,346 736,336Q500,304 264,336Q238,346 228,396Z',
    side: 'M236,384Q226,144 500,134Q774,144 764,384Q740,300 600,284Q440,276 372,220Q360,300 236,384Z',
    short: 'M238,372Q232,152 500,138Q768,152 762,372Q716,300 652,322Q612,292 560,318Q520,290 480,318Q440,290 396,322Q300,296 238,372Z',
  };
  function curls(color, K) {
    const at = i => { const a = Math.PI * (1 + i / 13); return `<circle cx="${(500 + Math.cos(a) * 268).toFixed(1)}" cy="${(366 + Math.sin(a) * 236).toFixed(1)}" r="62"/>`; };
    return `<g fill="${color}" ${edge(K)}>${Array.from({ length: 14 }, (_, i) => at(i)).join('')}</g>`;
  }
  // 머리카락은 얼굴 폭과 정수리 높이에 맞춰 늘이고 줄인다
  function hair(d, back, cfg, K) {
    const kind = back ? d.b : d.f; if (!kind) return '';
    const b = headBox(cfg.face), sx = (b.r - b.l) / (HEAD.rx * 2), sy = (HEAD.y - b.t) / HEAD.ry;
    const art = back && kind === 'curl' ? curls(cfg.hairColor, K) : `<path d="${(back ? HAIR_BACK : HAIR_FRONT)[kind]}" fill="${cfg.hairColor}" ${edge(K)}/>`;
    return `<g transform="translate(500,390) scale(${sx.toFixed(3)},${sy.toFixed(3)}) translate(-500,-390)">${art}</g>`;
  }

  // ---- 쌓기 ----
  let uid = 0;
  const clipped = (d, art) => { const id = `hc${uid++}`; return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${art}</g>`; };
  const pick = (list, i) => (list[i] || list[0])[1];

  // 아래에서 위 순서로 {svg} 또는 {img, clip} 조각을 돌려준다. 손그림은 img 로 따로 둔다.
  function layers(raw, { headOnly = false } = {}) {
    const cfg = { ...raw, face: FACES[raw.face] ? raw.face : 0 };
    const K = cfg.lineColor, FC = cfg.faceColor, mine = cfg._img || {}, human = cfg.type === '사람';
    const out = [];
    const svg = art => { if (!art) return; const z = out.length - 1; if (z >= 0 && out[z].svg !== undefined) out[z] = { svg: out[z].svg + art }; else out.push({ svg: art }); };
    const part = (key, art, clip = '') => { if (mine[key]) out.push({ img: mine[key], clip }); else svg(art()); };

    const hd = pick(HAIRS, cfg.hair), ed = pick(EARS, cfg.ears), bd = pick(BODIES, cfg.body), tail = pick(TAILS, cfg.tail);
    const cloth = human ? cfg.clothColor : FC;
    if (hd && !mine.hair) svg(hair(hd, true, cfg, K));
    if (!headOnly) part('tail', () => tail ? `<g transform="translate(0,${(BODY.len * ((bd.h || 1) - 1)).toFixed(1)})">${tail(FC, K)}</g>` : '');
    if (mine.ears) part('ears'); else if (ed && !ed.front) svg(ears(ed, cfg, K));
    if (!headOnly) part('body', () => body(bd, cloth, human ? shade(cloth, .16) : shade(FC, FC.toUpperCase() === '#FFFFFF' ? -.06 : .3), K));

    // 납작한 얼굴은 눈코입을 살짝 올려 턱 밖으로 나가지 않게 한다
    const head = mine.face ? '' : headPath(cfg.face), dy = mine.face ? 0 : (headBox(cfg.face).b - CHIN) * .5;
    const at = (x, y, art) => `<g transform="translate(${x},${(y + dy).toFixed(1)})">${art}</g>`;
    const both = (gap, y, art) => at(500 - gap, y, art(-1)) + at(500 + gap, y, art(1));
    part('face', () => `<path d="${head}" fill="${FC}"/>`);
    const pattern = pick(PATTERNS, cfg.pattern), pc = cfg.patternColor || autoPattern(cfg);
    part('pattern', () => { if (!pattern) return ''; const art = at(0, 0, pattern(pc)); return head ? clipped(head, art) : art; }, head);
    if (head) svg(`<path d="${head}" fill="none" ${edge(K)}/>`);
    if (!mine.ears && ed && ed.front) svg(ears(ed, cfg, K));

    const eye = pick(EYES, cfg.eyes), brow = pick(BROWS, cfg.brows), nose = pick(NOSES, cfg.nose), mouth = pick(MOUTHS, cfg.mouth), cheek = pick(CHEEKS, cfg.cheeks);
    const wide = mine.face ? 176 : Math.min(176, (headBox(cfg.face).r - headBox(cfg.face).l) / 2 - 58);
    part('cheeks', () => cheek ? both(wide, 468, m => cheek(m, cfg.cheekColor, K)) : '');
    part('eyes', () => both(EYE_GAP, 392, m => eye(m, K, cfg.eyeColor)));
    part('brows', () => brow ? both(EYE_GAP, 322, m => brow(m, K)) : '');
    part('nose', () => nose ? at(500, 468, nose(K)) : '');
    part('mouth', () => mouth ? at(500, 520, mouth(K)) : '');
    part('hair', () => hd ? hair(hd, false, cfg, K) : '');
    (mine.props || []).forEach(img => out.push({ img, clip: '' }));
    return out;
  }

  // 조각 하나를 온전한 SVG 문서로 감싼다. size 는 숫자(px) 또는 '100%'
  function wrap(art, view = FULL, w = '100%', h = w) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view.join(' ')}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet">${art}</svg>`;
  }
  function render(cfg, { view = FULL, headOnly = false } = {}) {
    const image = l => { const art = `<image href="${l.img}" x="0" y="0" width="1000" height="1000"/>`; return l.clip ? clipped(l.clip, art) : art; };
    return wrap(layers(cfg, { headOnly }).map(l => l.svg !== undefined ? l.svg : image(l)).join(''), view);
  }

  // ---- 랜덤 ----
  const ri = n => Math.floor(Math.random() * n), any = a => a[ri(a.length)];
  function randomConfig(type = any(Object.keys(PAL))) {
    const human = type === '사람';
    return {
      type, face: ri(FACES.length), body: ri(BODIES.length), ears: human ? 16 : 1 + ri(EARS.length - 1),
      eyes: ri(EYES.length), brows: ri(BROWS.length), nose: human ? any([0, 1, 10]) : ri(NOSES.length), mouth: ri(MOUTHS.length), cheeks: ri(CHEEKS.length),
      pattern: human ? 0 : ri(PATTERNS.length), hair: human ? 1 + ri(HAIRS.length - 1) : 0, tail: human ? 0 : ri(TAILS.length),
      faceColor: human ? any(['#FBD9BE', '#F3C6A6', '#E8B48C']) : any(FACE_COLORS), lineColor: PAL[type].line, eyeColor: '#3A2A20',
      cheekColor: any(ACC), patternColor: '', hairColor: any(HAIR_COLORS), clothColor: any(ACC), earColor: '', props: [],
    };
  }

  const api = { render, layers, wrap, randomConfig, shade, autoPattern, headBox, PAL };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else G.CM = api;
})(typeof window !== 'undefined' ? window : globalThis);
