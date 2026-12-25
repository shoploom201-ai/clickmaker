/* 포즈·옷·소품·효과: 모두 이 프로젝트에서 새로 그린 도형이다.
   c(그리는 자리): K 선 / C 팔 색 / H 손 색 / FC 얼굴색 / CC 옷 색 / W 얼굴 반폭 / top 정수리 / ch 턱 / ey 눈 높이 / dy 얼굴 밀림
                  r 어깨 폭 / sy 어깨 높이 / bw 몸 반폭 / bot 몸 아래 / aw 팔 굵기 / bodyPath 몸 윤곽 */
(function (G) {
  const M = (typeof window === 'undefined') ? require('./parts-face.js') : window.CMMore;
  const { edge, line, heart, star4 } = M.tools;
  const at = (x, y, art, s = 1, a = 0) => `<g transform="translate(${(+x).toFixed(1)},${(+y).toFixed(1)}) rotate(${a}) scale(${s})">${art}</g>`;
  const fill = (d, color, K, w = 10) => `<path d="${d}" fill="${color}" ${K ? edge(K, w) : ''}/>`;
  const dot = (x, y, r, color, K, w = 10) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" ${K ? edge(K, w) : ''}/>`;
  const flip = art => art + `<g transform="translate(1000,0) scale(-1,1)">${art}</g>`;
  const box = (x, y, w, h, r, color, K, lw = 10) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}" ${K ? edge(K, lw) : ''}/>`;
  const RED = '#EF5B5B', WHITE = '#FFFFFF', GOLD = '#FFCB45', PINK = '#FF8FB1', BLUE = '#7CC4F2', GREEN = '#7CC47A', TEAR = '#9ADCFF';

  // ---- 팔 ----
  // 어깨 안쪽에서 시작해 끝이 손이 된다. 어깨 자리에는 같은 색을 덧칠해 몸과 이어 보이게 한다.
  function limb(c, d, end, side) {
    const paths = `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${d}" stroke="${c.K}" stroke-width="${c.aw + 22}"/><path d="${d}" stroke="${c.C}" stroke-width="${c.aw}"/></g>`;
    const hand = c.H !== c.C ? dot(end[0], end[1], c.aw / 2 + 5, c.H, c.K, 11) : '';
    return paths + `<circle cx="${500 + side * c.r}" cy="${c.sy}" r="${c.aw / 2 + 12}" fill="${c.C}"/>` + hand;
  }
  // s 왼쪽 -1 / 오른쪽 1, (qx,qy) 팔꿈치 쪽, (x,y) 손. x 는 가운데에서 바깥으로 잰 거리
  const arm = (c, s, qx, qy, x, y) => limb(c, `M${500 + s * c.r},${c.sy}Q${500 + s * qx},${qy} ${500 + s * x},${y}`, [500 + s * x, y], s);
  const arms = (c, ...a) => arm(c, -1, ...a) + arm(c, 1, ...a);
  const rest = (c, s) => `<ellipse cx="${500 + s * c.bw * .9}" cy="${c.sy + c.aw * 1.5}" rx="${c.aw * .74}" ry="${c.aw}" transform="rotate(${-s * 22} ${500 + s * c.bw * .9} ${c.sy + c.aw * 1.5})" fill="${c.C}" ${edge(c.K)}/>`;
  const mid = c => c.sy + c.aw * 1.25; // 두 손이 가슴 앞에서 만나는 높이
  const holding = c => arms(c, c.bw + 40, c.sy + c.aw * 1.7, 66, mid(c) + 6);

  const POSES = [
    ['기본', null],
    ['안녕', c => ({ mid: rest(c, -1) + arm(c, 1, c.W + 26, c.sy + 24, c.W + 44, c.ch - 96), front: line(`M${500 + c.W + 98},${c.ch - 150}Q${500 + c.W + 122},${c.ch - 112} ${500 + c.W + 108},${c.ch - 72}`, c.K, 8) })],
    ['만세', c => ({ mid: arms(c, c.W + 34, c.sy + 16, c.W + 52, c.ch - 176) })],
    ['허리에 손', c => ({ mid: arms(c, c.bw + 130, c.sy + 34, c.bw * .8, c.sy + (c.bot - c.sy) * .56) })],
    ['팔짱', c => ({ front: arm(c, -1, 60, c.sy + c.aw * 2.1, -c.bw * .52, c.sy + c.aw * .9) + arm(c, 1, 40, c.sy + c.aw * 1.7, -c.bw * .5, c.sy + c.aw * 1.35) })],
    ['볼 감싸기', c => ({ front: arms(c, c.bw + 96, c.sy + 6, c.W * .6, c.ch - 82) })],
    ['두 손 모아', c => ({ front: arms(c, c.bw + 54, c.sy + c.aw * 2, 20, mid(c) - 10) })],
    ['짝짝짝', c => ({ front: arms(c, c.bw + 60, c.sy + c.aw * 1.9, 24, mid(c)) + line(`M${500 - 84},${mid(c) - 58}L${500 - 104},${mid(c) - 88}M500,${mid(c) - 66}V${mid(c) - 100}M584,${mid(c) - 58}L604,${mid(c) - 88}`, c.K, 8) })],
    ['최고', c => ({ mid: rest(c, -1), front: arm(c, 1, c.bw + 84, c.sy + c.aw * 1.5, c.W * .8, c.sy + 4) + at(500 + c.W * .8, c.sy - 18, fill('M-40,-16Q-30,-34 -20,-46Q-14,-84 6,-84Q30,-82 24,-40H36Q52,-38 50,-18V26Q48,44 28,44H-24Q-44,42 -44,22Z', c.H, c.K, 11) + line('M14,-14H48M14,6H49M14,26H46', c.K, 7), .95) })],
    ['브이', c => {
      const x = 500 + c.W * .86, y = c.ch - 40, fingers = `M${x - 8},${y - 8}L${x - 30},${y - 82}M${x + 8},${y - 8}L${x + 32},${y - 80}`;
      const v = `<g fill="none" stroke-linecap="round"><path d="${fingers}" stroke="${c.K}" stroke-width="48"/><path d="${fingers}" stroke="${c.H}" stroke-width="26"/></g>`;
      return { mid: rest(c, -1), front: v + arm(c, 1, c.bw + 110, c.sy + 20, c.W * .86, y) + `<path d="${fingers}" fill="none" stroke="${c.H}" stroke-width="26" stroke-linecap="round" stroke-dasharray="26 200"/>` };
    }],
    ['저기!', c => {
      const x = 500 + c.W + 20, y = c.sy - 28, f = `M${x},${y - 6}L${x + 66},${y - 22}`;
      return { mid: rest(c, -1) + `<g fill="none" stroke-linecap="round"><path d="${f}" stroke="${c.K}" stroke-width="46"/><path d="${f}" stroke="${c.H}" stroke-width="24"/></g>` + arm(c, 1, c.bw + 60, c.sy + 34, c.W + 14, y) + `<path d="M${x - 4},${y - 5}L${x + 34},${y - 15}" stroke="${c.H}" stroke-width="24" stroke-linecap="round"/>` };
    }],
    ['입 가리기', c => ({ front: arms(c, c.bw + 80, c.sy + 10, 42, 528 + c.dy) })],
    ['눈 가리기', c => ({ front: arms(c, c.W + 70, c.sy - 30, 96, c.ey + 4) })],
    ['머리 위 하트', c => ({ mid: [-1, 1].map(s => limb(c, `M${500 + s * c.r},${c.sy}C${500 + s * (c.W + 230)},${c.sy - 90} ${500 + s * (c.W * .62)},${c.top - 340} ${500 + s * 12},${c.top - 6}`, [500 + s * 12, c.top - 6], s)).join('') })],
    ['하트 들기', c => ({ front: at(500, mid(c) - 4, fill(heart, '#FF5C7A', c.K, 6) + '<ellipse cx="-24" cy="-20" rx="9" ry="6" fill="#fff" opacity=".8"/>', 1.9 * c.hold) + arms(c, c.bw + 46, c.sy + c.aw * 1.9, 92 * c.hold, mid(c) + 14) })],
    ['뽀뽀 날리기', c => ({ mid: rest(c, -1), front: arm(c, 1, c.bw + 90, c.sy + 20, 86, 540 + c.dy) + at(500 + c.W * .72, 500 + c.dy, fill(heart, '#FF5C7A', c.K, 9), .8, 14) + at(500 + c.W + 40, 430 + c.dy, fill(heart, '#FF8FA3', c.K, 9), 1.05, 20) })],
    ['응원', c => {
      const pom = (x, y, color) => at(x, y, `<g fill="${color}" ${edge(c.K, 9)}>${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<ellipse transform="rotate(${a})" cy="-34" rx="17" ry="32"/>`).join('')}</g><circle r="24" fill="${color}"/>`);
      return { mid: arms(c, c.W + 34, c.sy + 16, c.W + 40, c.ch - 150) + pom(500 - c.W - 44, c.ch - 196, PINK) + pom(500 + c.W + 44, c.ch - 196, GOLD) };
    }],
    ['커피', c => ({ front: at(500, mid(c) - 6, line('M-20,-66Q-32,-84 -20,-102M16,-66Q4,-84 16,-102', '#CBB9A8', 8) + `<path d="M52,-22Q98,-26 92,14Q86,44 46,36" fill="none" ${edge(c.K, 14)}/>` + fill('M-60,-46H60L52,46Q0,62 -52,46Z', WHITE, c.K) + `<ellipse cy="-46" rx="60" ry="13" fill="#8A5A3C" ${edge(c.K, 9)}/>` + fill(heart, '#FF8FA3', '', 0).replace('<path', '<path transform="translate(0,4) scale(.42)"'), c.hold) + arm(c, -1, c.bw + 40, c.sy + c.aw * 1.7, 70 * c.hold, mid(c) + 8) + arm(c, 1, c.bw + 60, c.sy + c.aw * 1.7, 78 * c.hold, mid(c) + 18) })],
    ['밥그릇', c => ({ front: at(500, mid(c) + 2, `<g fill="#fff" ${edge(c.K, 9)}><path d="M-84,-14Q-88,-62 -44,-66Q-26,-96 8,-84Q46,-92 56,-60Q90,-50 84,-14Z"/></g>` + fill('M-98,-16H98Q92,58 0,62Q-92,58 -98,-16Z', '#6FB7E9', c.K) + line('M-66,16Q0,34 66,16', WHITE, 8), c.hold) + arms(c, c.bw + 50, c.sy + c.aw * 1.9, 98 * c.hold, mid(c) + 28) })],
    ['폰 보기', c => ({ front: at(500, mid(c) - 4, box(-46, -72, 92, 142, 18, '#4A4A55', c.K) + box(-33, -54, 66, 100, 6, '#BFE6FF', '') + fill(heart, '#FF5C7A', '', 0).replace('<path', '<path transform="translate(0,-4) scale(.5)"') + '<circle cy="57" r="6" fill="#fff"/>', c.hold) + arms(c, c.bw + 40, c.sy + c.aw * 1.8, 60 * c.hold, mid(c) + 26) })],
    ['꽃다발', c => {
      const flower = (x, y, color) => at(x, y, `<g fill="${color}" ${edge(c.K, 7)}>${[0, 72, 144, 216, 288].map(a => `<circle transform="rotate(${a})" cy="-20" r="16"/>`).join('')}</g><g fill="${color}">${[0, 72, 144, 216, 288].map(a => `<circle transform="rotate(${a})" cy="-14" r="13"/>`).join('')}</g><circle r="11" fill="#FFE07A"/>`);
      return { front: at(500, mid(c) + 6, fill('M-76,-40L0,104L76,-40Q0,-10 -76,-40Z', '#FFF2DC', c.K) + flower(-50, -48, PINK) + flower(50, -48, '#B79CF0') + flower(0, -72, GOLD) + fill('M-34,34L34,34L26,54H-26Z', RED, c.K, 7), c.hold) + arms(c, c.bw + 44, c.sy + c.aw * 1.9, 46 * c.hold, mid(c) + 38) };
    }],
    ['선물 주기', c => ({ front: at(500, mid(c) + 4, box(-76, -34, 152, 98, 10, '#FFD9E2', c.K) + box(-88, -56, 176, 38, 10, '#FFB3C6', c.K) + `<path d="M-13,-56H13V64H-13Z" fill="${RED}"/>` + fill('M0,-56C-20,-104 -74,-100 -60,-66Q-46,-52 0,-56C46,-52 74,-100 60,-66C74,-100 20,-104 0,-56Z', RED, c.K, 8), c.hold) + arms(c, c.bw + 46, c.sy + c.aw * 1.9, 84 * c.hold, mid(c) + 30) })],
    ['팻말', c => ({ front: at(500, mid(c) + 20, box(-168, -62, 336, 128, 16, '#FFF7E6', c.K) + '<path d="M-150,-44H150" stroke="#EAD9B8" stroke-width="6" stroke-linecap="round"/>', c.hold) + [-1, 1].map(s => dot(500 + s * 150 * c.hold, mid(c) - 30 * c.hold, c.aw * .56, c.H, c.K)).join('') })],
    ['이불 쏙', c => ({ front: fill(`M${500 - c.W - 50},${c.bot + 44}Q${500 - c.W - 66},${c.ch + 4} ${500 - c.W * .6},${c.ch - 22}Q500,${c.ch + 34} ${500 + c.W * .6},${c.ch - 22}Q${500 + c.W + 66},${c.ch + 4} ${500 + c.W + 50},${c.bot + 44}Q500,${c.bot + 74} ${500 - c.W - 50},${c.bot + 44}Z`, '#A9C9F5', c.K, 12) + `<g fill="#fff" opacity=".85">${[[-150, 96], [-40, 128], [80, 90], [170, 130], [-210, 160], [20, 200]].filter(([, y]) => c.ch + y < c.bot + 30).map(([x, y]) => `<path transform="translate(${500 + x},${c.ch + y}) scale(.42)" d="${star4}"/>`).join('')}</g>` + [-1, 1].map(s => dot(500 + s * 96, c.ch + 12, c.aw * .56, c.H, c.K)).join('') })],
  ];

  // ---- 옷: 몸 안쪽에만 보인다. sleeve 가 있으면 팔도 옷 색이 된다 ----
  const y0 = c => c.ch - 60, h = c => c.bot - c.ch;
  const all = (c, color) => `<rect x="200" y="${y0(c)}" width="600" height="500" fill="${color}"/>`;
  const bands = (c, color, step, w) => `<path d="${Array.from({ length: 9 }, (_, i) => `M200,${c.ch + 8 + i * step}H800`).join('')}" stroke="${color}" stroke-width="${w}"/>`;
  const CLOTHES = [
    ['없음', null],
    ['티셔츠', { sleeve: 1, art: c => `<rect x="200" y="${y0(c)}" width="600" height="${60 + h(c) * .68}" fill="${c.CC}"/>${line(`M200,${c.ch + h(c) * .68}H800`, c.K, 10)}` }],
    ['줄무늬 티', { sleeve: 1, art: c => `<g><rect x="200" y="${y0(c)}" width="600" height="${60 + h(c) * .68}" fill="#fff"/><path d="${Array.from({ length: 5 }, (_, i) => `M200,${c.ch + h(c) * (.1 + i * .13)}H800`).join('')}" stroke="${c.CC}" stroke-width="${h(c) * .065}"/></g>${line(`M200,${c.ch + h(c) * .68}H800`, c.K, 10)}` }],
    ['후드티', { sleeve: 1, art: c => all(c, c.CC) + line(`M${500 - 70 * c.k},${c.bot - h(c) * .2}Q${500 - 60 * c.k},${c.bot - h(c) * .42} ${500 - 34 * c.k},${c.bot - h(c) * .42}H${500 + 34 * c.k}Q${500 + 60 * c.k},${c.bot - h(c) * .42} ${500 + 70 * c.k},${c.bot - h(c) * .2}`, c.K, 8) + line(`M470,${c.ch - 10}V${c.ch + h(c) * .3}M530,${c.ch - 10}V${c.ch + h(c) * .24}`, WHITE, 9) }],
    ['멜빵바지', { art: c => `<path d="M200,${c.ch + h(c) * .52}H${500 - 74 * c.k}V${c.ch + h(c) * .2}H${500 + 74 * c.k}V${c.ch + h(c) * .52}H800V1000H200Z" fill="${c.CC}" ${edge(c.K, 9)}/>${line(`M${500 - 66 * c.k},${c.ch + h(c) * .22}L${500 - 92 * c.k},${c.ch - 40}M${500 + 66 * c.k},${c.ch + h(c) * .22}L${500 + 92 * c.k},${c.ch - 40}`, c.K, 30)}${line(`M${500 - 66 * c.k},${c.ch + h(c) * .22}L${500 - 92 * c.k},${c.ch - 40}M${500 + 66 * c.k},${c.ch + h(c) * .22}L${500 + 92 * c.k},${c.ch - 40}`, c.CC, 14)}${dot(500 - 58 * c.k, c.ch + h(c) * .28, 9, GOLD, c.K, 5)}${dot(500 + 58 * c.k, c.ch + h(c) * .28, 9, GOLD, c.K, 5)}` }],
    ['반바지', { art: c => `<rect x="200" y="${c.bot - h(c) * .42}" width="600" height="400" fill="${c.CC}" ${edge(c.K, 10)}/>${line(`M500,${c.bot - h(c) * .24}V${c.bot}`, c.K, 8)}` }],
    ['턱받이', { art: c => `<ellipse cx="500" cy="${c.ch + 4}" rx="${116 * c.k}" ry="${h(c) * .46}" fill="#fff" ${edge(c.K, 9)}/>` + at(500, c.ch + h(c) * .24, fill(heart, '#FF8FA3', ''), .7 * c.k) }],
    ['앞치마', { art: c => `<path d="M${500 - 78 * c.k},${c.ch - 40}H${500 + 78 * c.k}V${c.ch + h(c) * .36}Q${500 + 150 * c.k},${c.ch + h(c) * .5} ${500 + 130 * c.k},1000H${500 - 130 * c.k}Q${500 - 150 * c.k},${c.ch + h(c) * .5} ${500 - 78 * c.k},${c.ch + h(c) * .36}Z" fill="${c.CC}" ${edge(c.K, 9)}/>` + at(500, c.ch + h(c) * .52, box(-48, -20, 96, 48, 12, WHITE, c.K, 7), c.k) }],
    ['산타옷', { sleeve: 1, color: '#E5484D', art: c => all(c, '#E5484D') + `<rect x="${500 - 20 * c.k}" y="${c.ch - 30}" width="${40 * c.k}" height="500" fill="#fff"/><rect x="200" y="${c.ch + h(c) * .46}" width="600" height="${h(c) * .15}" fill="#3F3835"/>` + box(500 - 30 * c.k, c.ch + h(c) * .44, 60 * c.k, h(c) * .19, 8, GOLD, c.K, 7) + `<rect x="200" y="${c.bot - h(c) * .13}" width="600" height="200" fill="#fff"/>` }],
    ['잠옷', { sleeve: 1, color: '#A9C9F5', art: c => all(c, '#A9C9F5') + `<g fill="#fff">${[[-90, .2], [70, .14], [-30, .42], [110, .46], [-120, .62], [40, .72]].map(([x, p]) => `<path transform="translate(${500 + x * c.k},${c.ch + h(c) * p}) scale(${.4 * c.k})" d="${star4}"/>`).join('')}</g>` }],
    ['셔츠와 넥타이', { sleeve: 1, color: '#FFFFFF', art: c => all(c, WHITE) + fill(`M${500 - 16 * c.k},${c.ch + 6}H${500 + 16 * c.k}L${500 + 28 * c.k},${c.ch + h(c) * .56}L500,${c.ch + h(c) * .7}L${500 - 28 * c.k},${c.ch + h(c) * .56}Z`, c.CC, c.K, 8) + fill(`M${500 - 24 * c.k},${c.ch - 12}H${500 + 24 * c.k}L${500 + 15 * c.k},${c.ch + 20}H${500 - 15 * c.k}Z`, c.CC, c.K, 8) }],
    ['한복 저고리', { sleeve: 1, art: c => `<rect x="200" y="${y0(c)}" width="600" height="${60 + h(c) * .46}" fill="${c.CC}"/><rect x="200" y="${c.ch + h(c) * .46}" width="600" height="500" fill="#FF7D97"/>${line(`M200,${c.ch + h(c) * .46}H800`, c.K, 9)}${line(`M${500 - 74 * c.k},${c.ch - 40}L${500 + 26 * c.k},${c.ch + h(c) * .2}M${500 + 74 * c.k},${c.ch - 40}L${500 - 8 * c.k},${c.ch + h(c) * .12}`, WHITE, 20)}` + fill(`M${500 + 20 * c.k},${c.ch + h(c) * .2}q${50 * c.k},-14 ${46 * c.k},14q-20,14 ${-40 * c.k},2l${16 * c.k},${h(c) * .5}h${-26 * c.k}l${-6 * c.k},${-h(c) * .5}Z`, RED, c.K, 7) }],
    ['공룡 옷', { sleeve: 1, color: '#8FCB7E', art: c => all(c, '#8FCB7E') + `<ellipse cx="500" cy="${c.ch + h(c) * .62}" rx="${98 * c.k}" ry="${h(c) * .56}" fill="#F3EFC2"/>` + line(`M${500 - 78 * c.k},${c.ch + h(c) * .4}H${500 + 78 * c.k}M${500 - 88 * c.k},${c.ch + h(c) * .62}H${500 + 88 * c.k}`, '#DDD79A', 8) }],
    ['땡땡이 옷', { sleeve: 1, art: c => all(c, c.CC) + `<g fill="#fff">${Array.from({ length: 24 }, (_, i) => `<circle cx="${300 + (i % 6) * 80 + (Math.floor(i / 6) % 2) * 40}" cy="${c.ch + 6 + Math.floor(i / 6) * h(c) * .28}" r="${13 * c.k}"/>`).join('')}</g>` }],
  ];

  // ---- 소품: 자리(slot)마다 원점이 다르다. head 정수리 / face 두 눈 사이 / neck 턱 밑 / back 몸 뒤 / side 오른쪽 바닥 ----
  const bow = (color, K) => fill('M0,0C-26,-58 -100,-66 -94,0C-100,66 -26,58 0,0ZM0,0C26,-58 100,-66 94,0C100,66 26,58 0,0Z', color, K) + line('M-24,-8L-56,-20M-24,8L-56,20M24,-8L56,-20M24,8L56,20', K, 5) + box(-20, -24, 40, 48, 14, color, K);
  const lens = (d, tint, K, w = 11) => `<g fill="${tint}" ${edge(K, w)}>${d(-104)}${d(104)}</g>`;
  const petals = (r, size, color, K) => `<g fill="${color}" ${edge(K, 9)}>${[0, 60, 120, 180, 240, 300].map(a => `<circle transform="rotate(${a})" cy="${-r}" r="${size}"/>`).join('')}</g><g fill="${color}">${[0, 60, 120, 180, 240, 300].map(a => `<circle transform="rotate(${a})" cy="${-r + 7}" r="${size - 3}"/>`).join('')}</g>`;
  const wing = d => c => flip(at(500 - c.r * .8, c.sy + 20, d(c.K)));
  const ITEMS = [
    { id: 'santa', name: '산타 모자', slot: 'head', art: K => fill('M-146,12Q-108,-150 40,-172Q168,-180 196,-58Q150,-98 96,-84Q134,-40 146,12Z', '#E5484D', K) + dot(196, -44, 32, WHITE, K) + box(-170, -14, 340, 58, 29, WHITE, K) },
    { id: 'party', name: '고깔모자', slot: 'head', art: K => fill('M-86,22L0,-184L86,22Q0,48 -86,22Z', '#7CC4F2', K) + line('M-50,-52Q0,-36 32,-96M-72,-2Q10,20 62,-32', WHITE, 14) + fill('M-86,22L0,-184L86,22Q0,48 -86,22Z', 'none', K) + dot(0, -188, 24, GOLD, K) },
    { id: 'crown', name: '왕관', slot: 'head', art: K => fill('M-112,24L-126,-94L-60,-44L0,-122L60,-44L126,-94L112,24Q0,50 -112,24Z', GOLD, K) + dot(0, -2, 15, RED, K, 6) + dot(-64, -2, 11, BLUE, K, 6) + dot(64, -2, 11, BLUE, K, 6) + dot(-126, -98, 13, GOLD, K, 8) + dot(126, -98, 13, GOLD, K, 8) + dot(0, -126, 13, GOLD, K, 8) },
    { id: 'ribbon', name: '큰 리본', slot: 'head', art: K => at(0, 2, bow(PINK, K), 1.25) },
    { id: 'sideribbon', name: '옆 리본', slot: 'head', art: K => at(148, 44, bow(RED, K), .82, 26) },
    { id: 'flower', name: '꽃핀', slot: 'head', art: K => at(-150, 56, petals(24, 20, '#FFF', K) + '<circle r="15" fill="#FFCB45"/>') },
    { id: 'wreath', name: '화관', slot: 'head', art: K => line('M-196,86Q0,-40 196,86', GREEN, 16) + [[-190, 82, PINK], [-104, 34, '#FFF'], [0, 16, GOLD], [104, 34, '#FFF'], [190, 82, PINK]].map(([x, y, f]) => at(x, y, petals(20, 17, f, K) + `<circle r="11" fill="${f === GOLD ? '#fff' : GOLD}"/>`)).join('') },
    { id: 'beanie', name: '비니', slot: 'head', art: K => fill('M-186,74Q-186,-104 0,-108Q186,-104 186,74Z', '#F2A65A', K) + line('M-90,-70L-104,30M0,-98V24M90,-70L104,30', '#D98739', 7) + `<path d="M-204,58Q0,-8 204,58L198,108Q0,42 -198,108Z" fill="#FFF2DC" ${edge(K, 10)}/>` + dot(0, -116, 34, '#FFF2DC', K) },
    { id: 'cap', name: '야구모자', slot: 'head', art: K => fill('M20,38Q150,-4 266,54Q282,84 246,88Q130,58 0,70Z', '#3F6FB5', K) + fill('M-180,72Q-188,-100 0,-106Q188,-100 180,66Q0,24 -180,72Z', '#5B8FD8', K) + line('M0,-104Q-20,-30 0,38', K, 6) + dot(0, -106, 12, '#3F6FB5', K, 7) },
    { id: 'beret', name: '베레모', slot: 'head', art: K => fill('M-176,52Q-250,-24 -140,-76Q0,-128 160,-66Q230,-22 168,44Q0,-4 -176,52Z', '#C2504F', K) + line('M10,-98Q8,-120 26,-130', K, 13) },
    { id: 'straw', name: '밀짚모자', slot: 'head', art: K => fill('M-280,54Q0,-24 280,54Q300,86 262,92Q0,28 -262,92Q-300,86 -280,54Z', '#F5D58A', K) + fill('M-150,36Q-150,-118 0,-122Q150,-118 150,36Q0,4 -150,36Z', '#F5D58A', K) + `<path d="M-150,36V2Q0,-34 150,2V36Q0,4 -150,36Z" fill="${RED}" ${edge(K, 8)}/>` },
    { id: 'chef', name: '요리사 모자', slot: 'head', art: K => fill('M-104,20L-118,-54Q-186,-74 -160,-136Q-128,-180 -78,-156Q-40,-216 26,-190Q70,-206 98,-160Q170,-168 168,-104Q160,-60 118,-54L104,20Z', WHITE, K) + box(-114, -22, 228, 62, 14, WHITE, K) + line('M-44,-50V-94M44,-50V-94', '#D9D2C8', 7) },
    { id: 'grad', name: '학사모', slot: 'head', art: K => fill('M-120,-26V46Q0,84 120,46V-26Z', '#3E4152', K) + fill('M0,-112L206,-44L0,24L-206,-44Z', '#50546A', K) + line('M0,-44L150,-24V44', GOLD, 9) + fill('M136,40H164L170,90H130Z', GOLD, K, 7) },
    { id: 'nightcap', name: '수면 모자', slot: 'head', art: K => fill('M-160,26Q-126,-128 30,-140Q190,-140 246,4Q256,40 232,44Q190,-30 132,-44Q156,-10 160,26Z', '#8C9BE0', K) + `<g fill="#FFE07A"><path transform="translate(-50,-46) scale(.5)" d="${star4}"/><path transform="translate(56,-84) scale(.4)" d="${star4}"/></g>` + dot(238, 60, 28, '#FFF2DC', K) + box(-176, 0, 352, 52, 26, '#FFF2DC', K) },
    { id: 'headphone', name: '헤드폰', slot: 'head', art: (K, c) => { const w = c.W / c.sx; return `<path d="M${-w - 6},216Q${-w - 20},-40 0,-40Q${w + 20},-40 ${w + 6},216" fill="none" stroke="${K}" stroke-width="42"/><path d="M${-w - 6},216Q${-w - 20},-40 0,-40Q${w + 20},-40 ${w + 6},216" fill="none" stroke="#FF8FA3" stroke-width="20"/>` + [-1, 1].map(s => `<ellipse cx="${s * (w + 8)}" cy="222" rx="42" ry="66" fill="#FF8FA3" ${edge(K)}/><ellipse cx="${s * (w + 20)}" cy="222" rx="14" ry="34" fill="#fff" opacity=".6"/>`).join(''); } },
    { id: 'halo', name: '천사 링', slot: 'head', art: K => `<ellipse cy="-66" rx="112" ry="30" fill="none" stroke="${K}" stroke-width="38"/><ellipse cy="-66" rx="112" ry="30" fill="none" stroke="#FFE07A" stroke-width="17"/>` },
    { id: 'eggshell', name: '달걀 껍질', slot: 'head', art: K => fill('M-196,96Q-196,-116 0,-122Q196,-116 196,96L140,44L88,96L30,40L-30,96L-88,40L-140,96L-172,58Z', '#FFFDF6', K) },
    { id: 'orange', name: '귤', slot: 'head', art: K => `<ellipse cy="-34" rx="76" ry="58" fill="#FF9F3F" ${edge(K)}/><ellipse cx="-26" cy="-54" rx="16" ry="9" fill="#fff" opacity=".6"/>` + line('M0,-90V-106', K, 11) + fill('M4,-98Q34,-134 70,-112Q44,-80 4,-98Z', GREEN, K, 8) },
    { id: 'poop', name: '구름 몽실', slot: 'head', art: K => fill('M-112,28Q-160,-14 -108,-46Q-114,-102 -48,-94Q-10,-140 44,-100Q104,-112 110,-52Q160,-20 112,28Q0,50 -112,28Z', WHITE, K) },
    { id: 'glasses', name: '동글 안경', slot: 'face', art: K => lens(x => `<circle cx="${x}" r="66"/>`, 'rgba(255,255,255,.35)', K) + line('M-38,-8Q0,-28 38,-8', K, 11) },
    { id: 'square', name: '뿔테 안경', slot: 'face', art: K => lens(x => `<rect x="${x - 72}" y="-52" width="144" height="104" rx="26"/>`, 'rgba(255,255,255,.3)', '#2F2B2B', 18) + line('M-32,-14Q0,-28 32,-14', '#2F2B2B', 16) },
    { id: 'sun', name: '선글라스', slot: 'face', art: K => lens(x => `<path d="M${x - 78},-46H${x + 78}Q${x + 80},50 ${x},54Q${x - 80},50 ${x - 78},-46Z"/>`, '#2F2F3A', K) + line('M-30,-36H30', K, 18) + line('M-150,-24L-124,14M-128,-26L-112,-2M58,-24L84,14M80,-26L96,-2', '#8A8FA6', 9) },
    { id: 'heartglass', name: '하트 안경', slot: 'face', art: K => [-104, 104].map(x => at(x, 4, fill(heart, '#FF7D97', K, 6), 1.75)).join('') + line('M-34,-22Q0,-36 34,-22', K, 11) },
    { id: 'patch', name: '안대', slot: 'face', art: K => line('M-262,-90L262,34', K, 11) + fill('M40,-46Q104,-74 168,-34Q176,52 104,58Q36,48 40,-46Z', '#3E3A3A', K) },
    { id: 'mask', name: '마스크', slot: 'face', art: K => line('M-118,84Q-190,60 -236,30M118,84Q190,60 236,30', K, 8) + fill('M-122,62Q0,26 122,62Q128,164 0,190Q-128,164 -122,62Z', WHITE, K) + line('M-70,96Q0,78 70,96M-70,126Q0,110 70,126', '#D9D2C8', 6) },
    { id: 'bandaid', name: '반창고', slot: 'face', art: K => at(172, 74, box(-50, -19, 100, 38, 19, '#F3C89B', K, 8) + box(-17, -17, 34, 34, 4, '#FFE6C7', '') + '<g fill="#C99B6A"><circle cx="-34" r="3.5"/><circle cx="34" r="3.5"/></g>', 1, -24) },
    { id: 'mustache', name: '콧수염', slot: 'face', art: K => at(0, 102, `<path d="M0,-8Q-38,-34 -70,-4Q-88,14 -110,-4Q-104,36 -56,32Q-18,30 0,8Q18,30 56,32Q104,36 110,-4Q88,14 70,-4Q38,-34 0,-8Z" fill="#4A3428"/>`) },
    { id: 'scarf', name: '목도리', slot: 'neck', art: (K, c) => fill('M44,30L96,24L112,150Q82,164 56,152Z', RED, K) + line('M60,120L108,114', WHITE, 12) + fill(`M${-c.bw * .92},-44Q0,34 ${c.bw * .92},-44Q${c.bw * 1.12},10 ${c.bw * .86},36Q0,96 ${-c.bw * .86},36Q${-c.bw * 1.12},10 ${-c.bw * .92},-44Z`, RED, K) + line(`M${-c.bw * .5},8L${-c.bw * .56},50M0,28V66M${c.bw * .5},8L${c.bw * .56},50`, WHITE, 12) },
    { id: 'bowtie', name: '나비넥타이', slot: 'neck', art: (K, c) => at(0, 24, bow('#5B6BC0', K), .72 * c.k) },
    { id: 'bell', name: '방울 목걸이', slot: 'neck', art: (K, c) => fill(`M${-c.bw * .84},-26Q0,38 ${c.bw * .84},-26L${c.bw * .86},4Q0,72 ${-c.bw * .86},4Z`, RED, K, 9) + at(0, 52, dot(0, 0, 30, GOLD, K, 9) + line('M-28,-2H28', K, 6) + `<circle cy="10" r="6" fill="${K}"/>` + line('M0,12V26', K, 5), c.k) },
    { id: 'pearl', name: '진주 목걸이', slot: 'neck', art: (K, c) => Array.from({ length: 9 }, (_, i) => { const t = (i - 4) / 4; return dot(t * c.bw * .78, 34 - 44 * t * t, 15, '#FFFDF6', K, 6); }).join('') },
    { id: 'kerchief', name: '스카프', slot: 'neck', art: (K, c) => fill(`M${-c.bw * .8},-34Q0,34 ${c.bw * .8},-34Q${c.bw * .5},50 0,${112 * c.k}Q${-c.bw * .5},50 ${-c.bw * .8},-34Z`, '#5BA9A0', K) + '<g fill="#fff"><circle cx="-36" cy="26" r="8"/><circle cx="36" cy="26" r="8"/><circle cy="52" r="8"/></g>' },
    { id: 'angel', name: '천사 날개', slot: 'back', art: wing(K => fill('M20,20C-40,-104 -170,-150 -214,-84C-240,-40 -206,-10 -184,-8C-212,18 -186,50 -150,44C-154,78 -100,96 -60,74C-30,84 10,60 20,20Z', WHITE, K) + line('M-184,-8Q-130,-4 -104,-30M-150,44Q-104,42 -80,14', K, 7)) },
    { id: 'bat', name: '박쥐 날개', slot: 'back', art: wing(K => fill('M20,30Q-50,-60 -90,-130Q-190,-120 -232,-20Q-190,-40 -164,0Q-130,-20 -108,34Q-60,14 -36,72Q-10,70 20,30Z', '#6B5B8E', K)) },
    { id: 'fairy', name: '요정 날개', slot: 'back', art: wing(K => `<g opacity=".92">${fill('M20,20C-20,-120 -170,-190 -220,-120C-250,-40 -130,20 20,20Z', '#CDEBFF', K)}${fill('M20,20C-60,20 -180,50 -172,116C-140,180 -30,120 20,20Z', '#E4D6FF', K)}</g>`) },
    { id: 'cape', name: '망토', slot: 'back', art: c => fill(`M${500 - c.bw * .7},${c.ch - 40}H${500 + c.bw * .7}Q${500 + c.bw * 1.2},${c.sy + 60} ${500 + c.bw + 96},${c.bot + 6}Q${500 + c.bw * .6},${c.bot + 34} 500,${c.bot + 6}Q${500 - c.bw * .6},${c.bot + 34} ${500 - c.bw - 96},${c.bot + 6}Q${500 - c.bw * 1.2},${c.sy + 60} ${500 - c.bw * .7},${c.ch - 40}Z`, '#D9434E', c.K, 12) },
    { id: 'balloon', name: '풍선', slot: 'side', art: K => line('M70,-300Q20,-200 40,-90', K, 6) + `<ellipse cx="74" cy="-392" rx="76" ry="90" fill="#FF7D97" ${edge(K)}/>` + fill('M62,-304L86,-304L74,-286Z', '#FF7D97', K, 8) + '<ellipse cx="46" cy="-428" rx="14" ry="24" transform="rotate(24 46 -428)" fill="#fff" opacity=".7"/>' },
    { id: 'gift', name: '선물 상자', slot: 'side', art: K => box(-54, -116, 148, 116, 10, '#8FD0B4', K) + box(-66, -142, 172, 42, 10, '#A9E0C8', K) + `<path d="M8,-142H32V0H8Z" fill="#FFF2DC"/>` + at(20, -146, bow('#FFF2DC', K), .56) },
    { id: 'tree', name: '트리', slot: 'side', art: K => box(24, -42, 44, 46, 6, '#8A5A3C', K) + ['M46,-160L-66,-34H158Z', 'M46,-238L-46,-112H138Z', 'M46,-306L-24,-196H116Z'].map(d => fill(d, '#5FA868', K)).join('') + at(46, -312, `<path d="M0,-42L12,-14L42,-12L19,8L27,38L0,21L-27,38L-19,8L-42,-12L-12,-14Z" fill="${GOLD}" ${edge(K, 8)}/>`, .9) + [[10, -70, RED], [80, -84, GOLD], [32, -146, BLUE], [70, -170, RED], [44, -226, GOLD]].map(([x, y, f]) => `<circle cx="${x}" cy="${y}" r="11" fill="${f}"/>`).join('') },
    { id: 'cake', name: '케이크', slot: 'side', art: K => box(-74, -84, 188, 84, 14, '#FFE6C7', K) + fill('M-74,-60V-88Q-74,-106 -54,-106H94Q114,-106 114,-88V-60Q92,-34 70,-60Q46,-34 20,-60Q-6,-34 -30,-60Q-52,-34 -74,-60Z', '#FFB3C6', K) + box(10, -160, 20, 52, 6, '#7CC4F2', K, 7) + fill('M20,-200Q42,-174 20,-160Q-2,-174 20,-200Z', '#FFB02E', K, 6) + dot(-34, -118, 15, RED, K, 7) + dot(74, -118, 15, RED, K, 7) },
    { id: 'plant', name: '화분', slot: 'side', art: K => line('M20,-90V-150', GREEN, 13) + fill('M20,-140Q-60,-150 -58,-214Q10,-214 20,-140ZM20,-140Q96,-150 98,-222Q26,-218 20,-140Z', GREEN, K) + fill('M-34,-96H74L62,0H-22Z', '#D9825B', K) + box(-44, -112, 128, 32, 8, '#E8976F', K) },
  ];

  // ---- 효과: back 은 캐릭터 뒤, front 는 앞 ----
  const hrt = (x, y, s, a, color, K) => at(x, y, fill(heart, color, K, 8 / s), s, a);
  const puff = (K, color = WHITE) => fill('M-92,34Q-134,22 -112,-16Q-116,-62 -62,-58Q-30,-100 20,-72Q74,-88 86,-40Q132,-24 106,20Q96,38 72,36Z', color, K);
  const FX = [
    ['없음', null],
    ['하트 뿅뿅', c => ({ front: hrt(500 + c.W * .9, c.top + 4, 1.2, 16, '#FF5C7A', c.K) + hrt(500 + c.W + 72, c.top + 110, .8, 24, '#FF8FA3', c.K) + hrt(500 - c.W - 18, c.top + 40, .95, -18, '#FF8FA3', c.K) })],
    ['반짝반짝', c => ({ front: [[-c.W - 30, 40, 1.1], [-c.W - 76, 150, .6], [c.W * .92, -6, 1.3], [c.W + 70, 120, .7]].map(([x, y, s]) => at(500 + x, c.top + y, fill(star4, '#FFD84F', c.K, 8 / s), s)).join('') })],
    ['랄랄라', c => ({ front: at(500 + c.W + 14, c.top + 60, line('M-10,30V-50L50,-66V14', c.K, 11) + `<ellipse cx="-26" cy="32" rx="20" ry="15" fill="${c.K}"/><ellipse cx="34" cy="16" rx="20" ry="15" fill="${c.K}"/>`, 1, 8) + at(500 - c.W - 30, c.top + 90, line('M10,30V-46Q18,-22 40,-20', c.K, 11) + `<ellipse cx="-6" cy="32" rx="20" ry="15" fill="${c.K}"/>`, 1, -12) })],
    ['땀 한 방울', c => ({ front: at(500 + c.W * .8, c.top + 92, fill('M0,-46Q34,2 28,22Q18,46 0,46Q-18,46 -28,22Q-34,2 0,-46Z', TEAR, c.K, 9) + '<ellipse cx="-10" cy="18" rx="6" ry="10" fill="#fff"/>') })],
    ['뻘뻘', c => ({ front: [[-1, 1.04, 60, .8], [-1, 1.24, 160, .6], [1, 1.04, 60, .8], [1, 1.24, 160, .6], [1, .7, -26, .6], [-1, .7, -26, .6]].map(([s, k, y, z]) => at(500 + s * c.W * k, c.top + y, fill('M0,-46Q34,2 28,22Q18,46 0,46Q-18,46 -28,22Q-34,2 0,-46Z', TEAR, c.K, 9 / z), z, s * 40)).join('') })],
    ['눈물 펑펑', c => ({ front: [-1, 1].map(s => fill(`M${500 + s * 84},${c.ey + 26}H${500 + s * 128}Q${500 + s * 170},${c.ey + 120} ${500 + s * (c.W + 30)},${c.ch - 60}Q${500 + s * (c.W + 64)},${c.ch - 20} ${500 + s * (c.W + 26)},${c.ch - 6}Q${500 + s * 110},${c.ch - 20} ${500 + s * 84},${c.ey + 26}Z`, TEAR, c.K, 9) + line(`M${500 + s * 112},${c.ey + 50}Q${500 + s * 136},${c.ch - 80} ${500 + s * (c.W - 20)},${c.ch - 34}`, WHITE, 8)).join('') })],
    ['빠직', c => ({ front: at(500 + c.W * .7, c.top + 48, line('M-12,-44Q-10,-12 -44,-12M12,-44Q10,-12 44,-12M-12,44Q-10,12 -44,12M12,44Q10,12 44,12', '#EF4B4B', 13)) })],
    ['부글부글', c => ({ front: [-1, 1].map(s => at(500 + s * (c.W + 58), c.ch - 150, puff(c.K), .72)).join('') + at(500, c.top - 58, puff(c.K), .8) })],
    ['물음표', c => ({ front: at(500 + c.W * .96, c.top + 34, line('M-28,-34Q-24,-72 10,-70Q44,-64 38,-30Q32,-6 4,6V24M4,56V57', c.K, 38) + line('M-28,-34Q-24,-72 10,-70Q44,-64 38,-30Q32,-6 4,6V24M4,56V57', '#FFCB45', 18), 1, 12) })],
    ['느낌표', c => ({ front: at(500 + c.W * .96, c.top + 30, line('M-18,-66L-14,14M-10,52V53M30,-60L22,16M18,54V55', c.K, 38) + line('M-18,-66L-14,14M-10,52V53M30,-60L22,16M18,54V55', '#FF5C5C', 18), 1, 12) })],
    ['쿨쿨', c => ({ front: [[c.W + 26, 70, .7], [c.W + 74, -10, .95], [c.W + 116, -108, 1.25]].map(([x, y, s]) => at(500 + x, c.top + y, line('M-26,-30H26L-26,30H26', c.K, 34) + line('M-26,-30H26L-26,30H26', '#8CB8F0', 15), s, 10)).join('') })],
    ['말줄임', c => ({ front: at(500 + c.W * .94, c.top + 14, fill('M-88,-46Q0,-78 88,-46Q116,0 84,40Q20,62 -30,50L-62,84L-60,42Q-116,10 -88,-46Z', WHITE, c.K) + `<g fill="${c.K}"><circle cx="-40" r="11"/><circle r="11"/><circle cx="40" r="11"/></g>`, .95) })],
    ['우울', c => ({ front: line(Array.from({ length: 6 }, (_, i) => `M${500 + c.W * (.18 + i * .12)},${c.top + 34 + i * i * 3.4}V${c.top + 116 + (i % 2) * 34}`).join(''), '#5B6BA8', 8) + at(500 - c.W * .96, c.top + 10, puff(c.K, '#B9C2DC'), .9) })],
    ['비구름', c => ({ front: at(500, c.top - 64, puff(c.K, '#A9B4D0'), 1.35) + line(`M${500 - c.W - 40},${c.top + 60}l-14,50M${500 - c.W - 14},${c.top + 170}l-14,50M${500 + c.W + 40},${c.top + 60}l-14,50M${500 + c.W + 24},${c.top + 170}l-14,50`, '#6FAEE8', 11) })],
    ['활활', c => ({ back: at(500, c.bot, fill('M-330,20Q-420,-180 -318,-330Q-306,-240 -262,-230Q-340,-430 -196,-590Q-190,-490 -140,-460Q-150,-660 0,-790Q-6,-650 70,-590Q100,-640 96,-690Q220,-560 206,-420Q250,-440 262,-500Q350,-380 306,-270Q338,-280 350,-320Q410,-140 330,20Z', '#FF7A45', c.K, 12) + fill('M-230,20Q-300,-130 -222,-250Q-206,-190 -170,-180Q-190,-370 -60,-480Q-54,-380 10,-350Q40,-390 40,-440Q160,-330 150,-200Q190,-220 200,-260Q280,-110 230,20Z', '#FFD24A', '')) })],
    ['꽃가루', c => ({ front: [[-1.3, 30], [-1.12, 130], [-1.36, 230], [-1.04, -30], [-.62, -52], [-.24, -84], [.14, -60], [.5, -92], [.86, -44], [1.14, 20], [1.36, 90], [1.1, 170], [1.32, 260], [-1.2, 320]].map(([x, y], n) => at(500 + c.W * x, c.top + y, box(-12, -20, 24, 40, 6, [PINK, GOLD, BLUE, GREEN, '#B79CF0'][n % 5], c.K, 6), 1, (n * 47) % 180)).join('') })],
    ['번쩍', c => ({ front: [-1, 1].map(s => at(500 + s * (c.W + 42), c.top + 70, fill('M14,-76L-34,8H0L-16,76L38,-18H4Z', '#FFD84F', c.K, 9), 1, s * 14)).join('') })],
    ['두근두근', c => ({ back: at(500, c.ch - 120, fill(heart, '#FFC9D6', '', 0), 10.6), front: line(`M${500 - c.W - 34},${c.ch - 120}q-26,-40 0,-84M${500 + c.W + 34},${c.ch - 120}q26,-40 0,-84`, '#FF5C7A', 11) })],
    ['집중선', c => ({ back: `<g fill="${c.K}" opacity=".85">${Array.from({ length: 28 }, (_, i) => { const a = i / 28 * Math.PI * 2, p = (r, t) => `${(500 + Math.cos(a + t) * r).toFixed(0)},${(480 + Math.sin(a + t) * r).toFixed(0)}`; return `<path d="M${p(396 + (i * 37) % 50, 0)}L${p(500, .03)}L${p(500, -.03)}Z"/>`; }).join('')}</g>` })],
    ['영혼 가출', c => ({ front: at(500 + c.W * .7, c.top - 6, fill('M-70,96Q-30,70 -44,16Q-52,-58 14,-62Q78,-56 74,14Q70,70 4,84Q-30,92 -70,96Z', WHITE, c.K) + `<g fill="${c.K}"><circle cx="0" cy="-10" r="8"/><circle cx="36" cy="-10" r="8"/><ellipse cx="18" cy="18" rx="8" ry="11"/></g>`) })],
    ['방귀 뿡', c => ({ front: at(500 + c.bw + 122, c.bot - 50, puff(c.K, '#E9E3B0'), .82) + line(`M${500 + c.bw + 26},${c.bot - 66}h-22M${500 + c.bw + 26},${c.bot - 34}h-22`, c.K, 8) })],
  ];

  // ---- 완성 캐릭터: 이름으로 고른다 ----
  const PRESETS = [
    ['꿀곰', { face: '볼빵빵', body: '꼬마 통통', ears: '꼬마곰', eyes: '점', nose: '강아지', mouth: '없음', cheeks: '말랑', pattern: '주둥이', tail: '없음', pose: '안녕', faceColor: '#E3A857', items: ['bell'] }],
    ['찹쌀 토끼', { face: '모찌', body: '콩알', ears: '짧은 토끼', eyes: '세로 콩', nose: '분홍', mouth: '시옷', cheeks: '번진 볼', tail: '솜뭉치', pose: '볼 감싸기', faceColor: '#FFFFFF', items: ['sideribbon'] }],
    ['치즈냥', { face: '왕볼', body: '꼬마', ears: '고양이', eyes: '초롱', nose: '세모', mouth: '고양이 활짝', cheeks: '수염', pattern: '줄무늬', tail: '고양이', pose: '만세', faceColor: '#F8B65C', items: [] }],
    ['시바견', { face: '볼빵빵', body: '꼬마', ears: '뾰족', eyes: '콩', nose: '강아지', mouth: '고양이', cheeks: '발그레', pattern: '시바', tail: '돌돌', pose: '최고', faceColor: '#E59A4F', items: ['kerchief'] }],
    ['삐약이', { face: '달걀', body: '콩알', ears: '병아리 깃', eyes: '깨알', nose: '병아리 부리', mouth: '없음', cheeks: '동그라미', tail: '없음', pose: '기본', faceColor: '#FFE169', items: ['eggshell'] }],
    ['판다', { face: '호빵', body: '꼬마 통통', ears: '판다', eyes: '반짝', nose: '타원', mouth: '미소', cheeks: '번진 볼', pattern: '판다', patternColor: '#3F3835', tail: '없음', pose: '두 손 모아', faceColor: '#FFFFFF', items: [] }],
    ['개굴이', { face: '납작', body: '콩알', ears: '개구리', eyes: '점', nose: '없음', mouth: '함박웃음', cheeks: '말랑', tail: '없음', pose: '만세', faceColor: '#9BD17B', items: [] }],
    ['아기공룡', { face: '모찌', body: '꼬마', ears: '공룡', eyes: '왕반짝', nose: '없음', mouth: '송곳니', cheeks: '말랑', pattern: '아래쪽', tail: '공룡', pose: '응원', faceColor: '#8FD3C2', items: [] }],
    ['너굴', { face: '왕볼', body: '꼬마 통통', ears: '꼬마곰', eyes: '반짝', nose: '강아지', mouth: '씨익', cheeks: '없음', pattern: '너구리', tail: '너구리', pose: '커피', faceColor: '#B79A80', items: [] }],
    ['햄찌', { face: '턱살', body: '콩알', ears: '햄스터', eyes: '반짝', nose: '분홍', mouth: '오물오물', cheeks: '부은 볼', pattern: '햄스터', tail: '없음', pose: '밥그릇', faceColor: '#F0B878', items: [] }],
    ['꿈나라 양', { face: '양털', body: '콩알', ears: '양', eyes: '감은', nose: '분홍', mouth: '미소', cheeks: '번진 볼', tail: '솜뭉치', pose: '이불 쏙', fx: '쿨쿨', faceColor: '#FFF6E8', items: ['nightcap'] }],
    ['산타 루돌프', { face: '동글', body: '꼬마', ears: '사슴뿔', eyes: '반짝', nose: '루돌프', mouth: '활짝', cheeks: '번진 볼', cloth: '산타옷', tail: '없음', pose: '선물 주기', faceColor: '#C8945F', items: ['scarf'] }],
  ];
  const api = { POSES, CLOTHES, ITEMS, FX, PRESETS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else G.CMScene = api;
})(typeof window !== 'undefined' ? window : globalThis);
