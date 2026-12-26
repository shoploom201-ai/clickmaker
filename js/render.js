// 캐릭터 조립기: shapes.js 의 부품과 사용자가 그린 부품(_img)을 아래에서 위로 쌓는다. 좌표계는 1000x1000.
(function (G) {
  const S = (typeof window === 'undefined') ? require('./shapes.js') : window;
  const { POSES, CLOTHES, ITEMS, FX, PRESETS } = (typeof window === 'undefined') ? require('./parts-scene.js') : window.CMScene;
  const { edge } = ((typeof window === 'undefined') ? require('./parts-face.js') : window.CMMore).tools;
  const { HEAD, blob, blobPoint, FACES, BODIES, EARS, EYES, BROWS, NOSES, MOUTHS, CHEEKS, PATTERNS, HAIRS, TAILS } = S;

  const PAL = { 사람: { line: '#1E1A18' } };
  const FACE_COLORS = ['#FBD6BB', '#F7C9A4', '#F0BA92', '#E8AA80', '#D99A70', '#C9875E', '#F9DCC8', '#FDE5D4', '#B97A55', '#8C5A3C', '#D6E3B8', '#FFD9C2'];
  const HAIR_COLORS = ['#2B211D', '#3A2B22', '#4A3428', '#6B4632', '#8A5A3A', '#B8733C', '#D9A64A', '#E8C06A', '#7C7C86', '#B65B4A', '#5E4B8B', '#D98AA6'];
  const ACC = ['#FF8FA3', '#FFB0C0', '#FF6F8B', '#FFD36B', '#9AD1F0', '#B6E39A', '#C9A6E6', '#FF9F68', '#7FD1C1'];
  const FULL = [0, 0, 1000, 1000];
  const STAGE = [-40, -70, 1080, 1080]; // 모자와 효과까지 들어오는 화면 범위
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
  function ear(d, right, cfg, K) {
    const color = d.own || cfg.earColor || cfg.faceColor;
    const rad = (-90 - (d.at || 0)) * Math.PI / 180;
    const [x, y] = blobPoint(rad, HEAD.x, HEAD.y, HEAD.rx, HEAD.ry, FACES[cfg.face][1]);
    const folded = right && d.alt, turn = d.lean || 0;
    const place = right ? `translate(${(1000 - x).toFixed(1)},${y.toFixed(1)}) rotate(${turn}) scale(-1,1)` : `translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${-turn})`;
    const innerShape = folded ? d.altI : d.i, inner = innerShape ? `<path d="${innerShape}" fill="${d.iFill || shade(color, d.is || (d.own ? -.18 : .42))}"/>` : d.eye ? `<circle cy="-32" r="40" fill="#fff" ${edge(K, 9)}/><circle cy="-30" r="18" fill="${cfg.eyeColor}"/><circle cx="-6" cy="-37" r="6" fill="#fff"/>` : '';
    const rim = `<path d="${folded ? d.alt : d.o}" fill="none" ${edge(K)}/>`;
    return `<g transform="${place}"><path d="${folded ? d.alt : d.o}" fill="${color}"/>${d.eye ? rim + inner : inner + rim}</g>`;
  }
  const ears = (d, cfg, K) => d.top ? ear(d, false, cfg, K) : ear(d, false, cfg, K) + ear(d, true, cfg, K);

  // 몸은 셋으로 나눠 그린다: under 다리 / fill 몸 색 / over 배·발. 팔은 포즈가 그린다.
  const bodyPath = o => { const ry = BODY.len * (o.h || 1) / 2; return blob(500, BODY.top + ry, 196, ry, { t: .08, ...o, h: 1 }); };
  const footY = (o, c) => o.stand ? c.bot + 34 : BODY.top + BODY.foot * (o.h || 1);
  function legs(o, c) {
    if (!o.stand) return '';
    const x = c.bw * .44, d = `M${500 - x},${c.bot - 50}V${c.bot + 24}M${500 + x},${c.bot - 50}V${c.bot + 24}`;
    return `<g fill="none" stroke-linecap="round"><path d="${d}" stroke="${c.K}" stroke-width="${c.aw * 1.05 + 24}"/><path d="${d}" stroke="${c.FC2}" stroke-width="${c.aw * 1.05}"/></g>`;
  }
  function limbs(o, c) {
    const h = o.h || 1, y = BODY.top + BODY.hand * h, k = c.k, x = 178 * Math.min(1, o.w || 1);
    const hand = (cx, a) => `<ellipse cx="${cx}" cy="${y}" rx="${46 * k}" ry="${62 * k}" transform="rotate(${a} ${cx} ${y})"/>`;
    return `<g fill="${c.H}" ${edge(c.K)}>${hand(500 - x, 24)}${hand(500 + x, -24)}</g>`;
  }
  const feet = (o, c) => o.stand ? '' : `<g fill="${c.FC2}" ${edge(c.K)}>${[-1, 1].map(s => `<ellipse cx="${500 + s * 82 * Math.min(1, o.w || 1)}" cy="${footY(o, c)}" rx="${60 * c.k}" ry="${44 * c.k}"/>`).join('')}</g>`;

  // 부품들이 자리를 잡는 기준점. 얼굴·몸 모양이 바뀌어도 모자·팔·효과가 따라간다.
  function frame(cfg, bd, cloth) {
    const mine = cfg._img || {}, hb = headBox(mine.face ? 0 : cfg.face), h = bd.h || 1, w = bd.w || 1, human = cfg.type === '사람';
    const ch = Math.max(CHIN, hb.b), bot = BODY.top + BODY.len * h, skin = cfg.faceColor, k = Math.min(1, (h + w) / 2 + .06);
    const sleeve = cloth && cloth.sleeve ? cloth.color || cfg.clothColor : (human ? cfg.faceColor : cfg.faceColor);
    return {
      K: cfg.lineColor, FC: cfg.faceColor, FC2: skin, CC: cfg.clothColor, C: sleeve, H: cfg.faceColor,
      W: (hb.r - hb.l) / 2, top: hb.t, ch, dy: (hb.b - CHIN) * .5, ey: 392 + (hb.b - CHIN) * .5, sx: (hb.r - hb.l) / (HEAD.rx * 2),
      bw: 196 * w * (.9 + (bd.c || 0)), bot, sy: ch + (bot - ch) * .2, r: 196 * w * (cloth && !cloth.sleeve ? .66 : .52), aw: 34 + 26 * k, k, hold: k * 1.22,
    };
  }
  function item(d, c) {
    const move = (x, y, s, art) => `<g transform="translate(${x},${y.toFixed(1)}) scale(${s.toFixed(3)})">${art}</g>`;
    if (d.slot === 'head') return move(500, c.top, c.sx, d.art(c.K, c));
    if (d.slot === 'face') return move(500, c.ey, 1, d.art(c.K, c));
    if (d.slot === 'neck') return move(500, c.ch, 1, d.art(c.K, c));
    if (d.slot === 'side') return move(Math.min(850, 500 + c.bw + 146), c.bot + 10, .95, d.art(c.K, c));
    return d.art(c);
  }

  const HAIR_BACK = {
    braid: 'M262,330Q196,400 214,476Q176,516 208,560Q176,606 214,648Q196,700 240,728Q286,700 270,648Q304,606 272,560Q306,516 276,476Q320,420 330,330ZM738,330Q804,400 786,476Q824,516 792,560Q824,606 786,648Q804,700 760,728Q714,700 730,648Q696,606 728,560Q694,516 724,476Q680,420 670,330Z',
    half: 'M218,372Q204,104 500,102Q796,104 782,372L806,700Q808,764 752,756H248Q192,764 194,700ZM424,112a76,76 0 1,1 152,0a76,76 0 1,1 -152,0Z',
    pigtail: 'M286,196Q150,120 96,250Q60,380 118,470Q196,440 204,340Q230,262 316,250ZM714,196Q850,120 904,250Q940,380 882,470Q804,440 796,340Q770,262 684,250Z',
    bob: 'M218,372Q204,108 500,104Q796,108 782,372L790,540Q790,598 734,594H266Q210,598 210,540Z',
    long: 'M218,372Q204,104 500,102Q796,104 782,372L806,700Q808,764 752,756H248Q192,764 194,700Z',
    twin: 'M300,250Q172,286 172,470Q168,610 236,628Q306,620 318,520Q330,400 330,320ZM700,250Q828,286 828,470Q832,610 764,628Q694,620 682,520Q670,400 670,320Z',
    buns: 'M190,190a84,84 0 1,0 168,0a84,84 0 1,0 -168,0ZM642,190a84,84 0 1,0 168,0a84,84 0 1,0 -168,0Z',
    bun: 'M412,128a88,88 0 1,0 176,0a88,88 0 1,0 -176,0Z',
    pony: 'M690,236Q868,268 852,500Q838,668 764,676Q702,640 716,500Q712,380 660,320Z',
    spike: 'M214,372L176,318L232,268L206,196L280,184L288,112L360,134L402,66L456,112L510,50L556,110L620,74L648,138L722,122L730,192L800,206L770,276L826,326L786,372Z',
  };
  const HAIR_FRONT = {
    wispy: 'M236,384Q226,144 500,134Q774,144 764,384Q738,300 676,262Q660,300 640,330Q632,290 612,262Q590,300 566,336Q560,290 540,258Q520,300 498,338Q488,290 470,258Q446,300 426,334Q414,290 398,262Q370,300 346,330Q340,290 324,262Q262,300 236,384Z',
    hime: 'M228,520Q212,144 500,134Q788,144 772,520L700,520Q716,400 700,318Q500,286 300,318Q284,400 300,520Z',
    mop: 'M224,420Q196,136 500,128Q804,136 776,420Q742,392 730,344Q706,392 668,374Q664,346 650,322Q610,384 566,352Q560,330 548,312Q506,380 462,350Q452,330 446,314Q406,388 356,364Q344,350 336,330Q306,398 268,372Q246,392 224,420Z',
    comma: 'M236,384Q226,144 500,134Q774,144 764,384Q748,300 690,268Q610,262 560,232Q600,330 520,352Q470,340 482,300Q470,250 420,238Q330,268 290,300Q250,330 236,384Z',
    bang: 'M236,384Q226,144 500,134Q774,144 764,384Q704,268 648,330Q612,256 560,322Q520,248 480,322Q440,256 396,330Q328,268 236,384Z',
    flat: 'M236,384Q226,144 500,134Q774,144 764,384Q752,330 740,312Q500,268 260,312Q248,330 236,384Z',
    part: 'M236,384Q226,144 500,134Q774,144 764,384Q736,268 540,262Q500,220 468,286Q330,262 236,384Z',
    spike: 'M236,392Q226,144 500,132Q774,144 764,392Q726,290 684,336Q660,258 612,320Q590,240 540,314Q516,238 470,320Q440,252 394,334Q352,262 314,336Q276,292 236,392Z',
    curl: 'M236,384Q214,170 500,140Q786,170 764,384Q748,316 704,336Q716,286 656,306Q664,256 602,290Q612,240 546,282Q534,234 484,286Q440,246 412,304Q360,268 342,324Q290,290 236,384Z',
    bowl: 'M228,396Q220,140 500,130Q780,140 772,396Q762,346 736,336Q500,304 264,336Q238,346 228,396Z',
    side: 'M236,384Q226,144 500,134Q774,144 764,384Q740,300 600,284Q440,276 372,220Q360,300 236,384Z',
    short: 'M238,372Q232,152 500,138Q768,152 762,372Q716,300 652,322Q612,292 560,318Q520,290 480,318Q440,290 396,322Q300,296 238,372Z',
    wet: 'M238,360Q232,144 500,134Q768,144 762,360Q738,300 686,280Q662,250 638,300Q620,242 582,286Q560,232 522,292Q496,230 458,296Q430,246 398,302Q360,256 322,300Q272,286 238,360Z',
  };
  function curls(color, K) {
    const at = i => { const a = Math.PI * (1 + i / 13); return `<circle cx="${(500 + Math.cos(a) * 268).toFixed(1)}" cy="${(366 + Math.sin(a) * 236).toFixed(1)}" r="62"/>`; };
    return `<g fill="${color}" ${edge(K)}>${Array.from({ length: 14 }, (_, i) => at(i)).join('')}</g>`;
  }
  // 머리카락은 얼굴 폭과 정수리 높이에 맞춰 늘이고 줄인다
  function hair(d, back, cfg, K) {
    const kind = back ? d.b : d.f; if (!kind) return '';
    const b = headBox(cfg.face), sx = (b.r - b.l) / (HEAD.rx * 2), sy = (HEAD.y - b.t) / HEAD.ry;
    let art;
    if (kind === 'strands') {
      if (back) return '';
      const ds = ['M438,190Q420,118 374,78', 'M498,178Q502,96 542,44', 'M552,190Q584,126 634,92'];
      art = ds.map(p => `<path d="${p}" fill="none" stroke="${K}" stroke-width="34" stroke-linecap="round"/><path d="${p}" fill="none" stroke="${cfg.hairColor}" stroke-width="17" stroke-linecap="round"/>`).join('');
    } else if (back && kind === 'curl') art = curls(cfg.hairColor, K);
    else art = `<path d="${(back ? HAIR_BACK : HAIR_FRONT)[kind]}" fill="${cfg.hairColor}" ${edge(K)}/>`;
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
    const cloth = pick(CLOTHES, cfg.cloth), c = frame(cfg, bd, cloth), pose = pick(POSES, cfg.pose), act = pose && !headOnly ? pose(c) : {}, fx = pick(FX, cfg.fx), scene = fx && !headOnly ? fx(c) : {};
    const items = slot => { for (const d of ITEMS) if (d.slot === slot && (cfg._items || []).includes(d.id)) svg(item(d, c)); };
    svg(scene.back); if (!headOnly) items('back');
    if (hd && !mine.hair) svg(hair(hd, true, cfg, K));
    if (!headOnly) part('tail', () => tail ? `<g transform="translate(0,${(BODY.len * ((bd.h || 1) - 1)).toFixed(1)})">${tail(FC, K)}</g>` : '');
    if (mine.ears) part('ears'); else if (ed && !ed.front) svg(ears(ed, cfg, K));
    if (!headOnly) {
      part('body', () => {
        const d = bodyPath(bd), belly = human ? shade(c.FC2, .16) : shade(FC, FC.toUpperCase() === '#FFFFFF' ? -.06 : .3), h = bd.h || 1;
        const tummy = bd.belly === 0 ? '' : `<ellipse cx="500" cy="${BODY.top + BODY.belly * h}" rx="${110 * Math.min(1, bd.w || 1)}" ry="${88 * h}" fill="${belly}"/>`;
        return `${legs(bd, c)}<path d="${d}" fill="${c.FC2}"/>${cloth ? clipped(d, tummy + cloth.art(c)) : tummy}<path d="${d}" fill="none" ${edge(K)}/>${feet(bd, c)}`;
      });
      if (!mine.body || pose) svg(pose ? act.mid : limbs(bd, c));
      items('neck'); if (!pose) items('side');
    }

    // 납작한 얼굴은 눈코입을 살짝 올려 턱 밖으로 나가지 않게 한다
    const head = mine.face ? '' : headPath(cfg.face), dy = mine.face ? 0 : (headBox(cfg.face).b - CHIN) * .5;
    const at = (x, y, art) => `<g transform="translate(${x},${(y + dy).toFixed(1)})">${art}</g>`;
    const both = (gap, y, art) => at(500 - gap, y, art(-1)) + at(500 + gap, y, art(1));
    part('face', () => `<path d="${head}" fill="${FC}"/>` + (head ? clipped(head, `<ellipse cx="500" cy="618" rx="320" ry="120" fill="#6B2918" opacity=".10"/><ellipse cx="400" cy="252" rx="150" ry="78" fill="#fff" opacity=".14"/>`) : ''));
    const pattern = pick(PATTERNS, cfg.pattern), pc = cfg.patternColor || autoPattern(cfg);
    part('pattern', () => { if (!pattern) return ''; const art = at(0, 0, pattern(pc)); return head ? clipped(head, art) : art; }, head);
    if (head) svg(`<path d="${head}" fill="none" ${edge(K, 15)}/>`);
    if (!mine.ears && ed && ed.front) svg(ears(ed, cfg, K));

    const eye = pick(EYES, cfg.eyes), brow = pick(BROWS, cfg.brows), nose = pick(NOSES, cfg.nose), mouth = pick(MOUTHS, cfg.mouth), cheek = pick(CHEEKS, cfg.cheeks);
    const wide = mine.face ? 176 : Math.min(176, (headBox(cfg.face).r - headBox(cfg.face).l) / 2 - 58);
    part('cheeks', () => cheek ? both(wide, 468, m => cheek(m, cfg.cheekColor, K)) : '');
    part('eyes', () => both(EYE_GAP, 392, m => eye(m, K, cfg.eyeColor)));
    part('brows', () => brow ? both(EYE_GAP, 322, m => brow(m, K)) : '');
    part('nose', () => nose ? at(500, 468, nose(K)) : '');
    part('mouth', () => mouth ? at(500, 520, mouth(K)) : '');
    part('hair', () => hd ? hair(hd, false, cfg, K) : '');
    if (!mine.ears && ed && ed.front) svg(ears(ed, cfg, K));
    items('face'); items('head'); if (pose && !headOnly) items('side'); svg(act.front); svg(scene.front);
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

  // ---- 랜덤 · 완성 캐릭터 ----
  const ri = n => Math.floor(Math.random() * n), any = a => a[ri(a.length)], maybe = (p, v, or = 0) => Math.random() < p ? v() : or;
  const LISTS = { face: FACES, body: BODIES, ears: EARS, eyes: EYES, brows: BROWS, nose: NOSES, mouth: MOUTHS, cheeks: CHEEKS, pattern: PATTERNS, hair: HAIRS, tail: TAILS, cloth: CLOTHES, pose: POSES, fx: FX };
  const idx = (key, name) => LISTS[key].findIndex(x => x[0] === name);
  const some = key => 1 + ri(LISTS[key].length - 1);
  function randomConfig() {
    const animalEars = EARS.map((e, i) => [e, i]).filter(([e]) => e[1] && e[0] !== '사람 귀');
    const pickedEar = any(animalEars)[1];
    return {
      type: '사람', face: ri(FACES.length), body: ri(BODIES.length), ears: pickedEar,
      eyes: ri(EYES.length), brows: maybe(.8, () => some('brows')), nose: some('nose'), mouth: some('mouth'),
      cheeks: maybe(.85, () => some('cheeks')), pattern: maybe(.58, () => some('pattern')), hair: maybe(.82, () => some('hair')), tail: 0,
      cloth: maybe(.86, () => some('cloth')), pose: maybe(.68, () => some('pose')), fx: maybe(.28, () => some('fx')),
      faceColor: any(FACE_COLORS), lineColor: PAL.사람.line, eyeColor: '#2E211B',
      cheekColor: any(ACC), patternColor: '', hairColor: any(HAIR_COLORS), clothColor: any(ACC), earColor: '', props: [],
    };
  }
  function preset(i, base) {
    const { items, ...look } = PRESETS[i][1], named = Object.entries(look).map(([k, v]) => [k, LISTS[k] ? idx(k, v) : v]);
    return { ...(base || {}), type: '사람', lineColor: PAL.사람.line, brows: 0, pattern: 0, hair: 0, cloth: 0, fx: 0, tail: 0, patternColor: '', earColor: '', cheekColor: '#FF9FB0', eyeColor: '#2E211B', props: items.map(id => 'b:' + id), ...Object.fromEntries(named) };
  }

  const api = { render, layers, wrap, randomConfig, preset, idx, LISTS, ITEMS, PRESETS, STAGE, shade, autoPattern, headBox, PAL };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else G.CM = api;
})(typeof window !== 'undefined' ? window : globalThis);
