/* 병맛 사람얼굴 + 동물 귀 부품: 모두 이 프로젝트에서 새로 그린 순수 벡터 도형이다.
   좌표계는 1000x1000. 얼굴 중심은 (500,390), 눈 높이 392, 코 468, 입 520. */
(function (G) {
  const st = (w = 12) => `fill="none" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
  const edge = (K, w = 14) => `stroke="${K}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const tube = (d, C, K, w) => `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${d}" stroke="${K}" stroke-width="${w + 26}"/><path d="${d}" stroke="${C}" stroke-width="${w}"/></g>`;
  const line = (d, K, w = 12) => `<path d="${d}" stroke="${K}" ${st(w)}/>`;
  const shine = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/>`;
  const heart = 'M0,34C-62,-6 -42,-46 -16,-40Q-4,-36 0,-22Q4,-36 16,-40C42,-46 62,-6 0,34Z';
  const star4 = 'M0,-40Q5,-6 40,0Q5,6 0,40Q-5,6 -40,0Q-5,-6 0,-40Z';
  const el = (rx, ry, y = 0, x = 0) => `M${x - rx},${y}a${rx},${ry} 0 1,0 ${rx * 2},0a${rx},${ry} 0 1,0 ${-rx * 2},0Z`;
  const MOUTH_IN = '#642A34', TONGUE = '#FF7F90', TEAR = '#8FD8FF', TOOTH = '#FFFDF7';

  // ---- 얼굴형: 사람 같으면서도 만화처럼 찌그러진 윤곽 ----
  const FACES = [
    ['찐빵', { w: 1.06, h: .9, n: 2.4, c: .16, s: .55 }],
    ['동글', { w: .98, h: .92 }],
    ['볼따구', { w: 1.12, h: .86, n: 2.35, c: .21, s: .6, t: .04 }],
    ['모찌', { w: 1.08, h: .82, n: 2.2, c: .13, s: .45 }],
    ['계란형', { w: .9, h: 1.07, t: .12, c: .05, s: .72 }],
    ['감자', { w: 1.03, h: .96, n: 2.75, c: .09, s: .7 }],
    ['각진 턱', { n: 2.95, w: 1, h: .95, c: .05, s: .8, t: .05 }],
    ['뾰족 턱', { w: .94, h: 1.04, t: .24, c: .06, s: .78 }],
    ['호박', { w: 1.1, h: .9, n: 2.5, c: .1, s: .55, t: .03, b: .025, k: 8 }],
    ['납작', { w: 1.15, h: .8, n: 2.35 }],
    ['울퉁불퉁', { w: 1.04, h: .96, n: 2.65, c: .1, s: .25 }],
    ['긴 턱', { w: .87, h: 1.1, t: .08, c: .04, s: .75 }],
    ['이중턱', { w: 1.02, h: .86, n: 2.5, c: .13, s: .78, t: .04 }],
  ];

  // ---- 몸통: 머리가 커서 몸은 짤막하고 웃긴 비율 ----
  const BODIES = [
    ['꼬마', { h: .68, w: .86 }],
    ['꼬마 통통', { h: .72, w: 1.04, c: .09, s: .5 }],
    ['콩알', { h: .57, w: .7, belly: 0 }],
    ['배불뚝', { h: .76, w: 1.12, c: .23, s: .45, t: .12 }],
    ['날씬', { h: .82, w: .7 }],
    ['네모', { h: .7, w: .98, n: 3.25 }],
    ['굽은 어깨', { h: .72, w: .95, t: .15, c: .1 }],
    ['삐죽', { h: .68, w: .82, t: .25 }],
  ];

  // ---- 동물 귀: 사람 머리 위에 자연스럽게 얹힌다 ----
  const RABBIT = { at: 21, lean: 9, o: 'M-42,42Q-62,-50 -48,-128Q-34,-184 2,-184Q38,-182 48,-126Q60,-50 42,42Z', i: 'M-19,30Q-34,-50 -25,-112Q-14,-148 2,-148Q20,-146 25,-110Q34,-50 19,30Z', iFill: '#FFA7B6' };
  const CAT = { at: 35, lean: 15, o: 'M-84,42Q-74,-46 -34,-112Q-18,-136 4,-120Q56,-54 86,40Z', i: 'M-48,28Q-42,-30 -14,-78Q28,-30 48,28Z', iFill: '#FFA7B6' };
  const EARS = [
    ['고양이', { ...CAT }],
    ['찢어진 고양이', { ...CAT, alt: 'M-84,42Q-74,-46 -34,-112Q-8,-134 20,-110Q12,-90 0,-84Q36,-56 86,40Z', altI: 'M-48,28Q-42,-30 -18,-74Q24,-32 46,28Z' }],
    ['접힌 토끼', { ...RABBIT, alt: 'M-42,42Q-54,-36 -42,-100Q-68,-72 -104,-60Q-140,-54 -142,-90Q-136,-144 -88,-164Q-32,-176 12,-142Q48,-104 44,42Z', altI: 'M-62,20Q-86,-18 -92,-66Q-116,-50 -118,-78Q-112,-120 -82,-136Q-38,-146 -4,-118Q24,-88 22,20Z' }],
    ['한쪽만 축 처진 귀', { ...RABBIT, at: 25, alt: 'M-40,42Q-46,-20 -38,-66Q-66,-40 -102,-28Q-136,-22 -138,-56Q-132,-104 -84,-124Q-34,-140 12,-116Q50,-88 44,42Z', altI: 'M-54,18Q-78,-12 -85,-54Q-108,-38 -112,-60Q-106,-94 -78,-104Q-36,-114 -6,-92Q20,-64 18,18Z' }],
    ['토끼', { ...RABBIT }],
    ['플로피 강아지', { at: 48, front: 1, o: 'M42,-20Q0,-62 -56,-38Q-112,-8 -112,70Q-110,124 -74,126Q-28,120 -14,68Q4,28 54,22Z', i: 'M-70,8Q-98,46 -86,92Q-70,104 -57,64Q-51,34 -44,12Z', iFill: '#E6A780' }],
    ['똥강아지', { at: 50, front: 1, o: 'M36,-16Q0,-50 -46,-30Q-86,-4 -86,50Q-82,88 -56,88Q-24,82 -12,48Q4,22 42,20Z', i: 'M-52,10Q-70,34 -62,64Q-50,72 -42,44Q-38,24 -32,12Z', iFill: '#E6A780' }],
    ['곰', { at: 38, lean: 12, o: el(74, 74, -28), i: el(43, 43, -26), iFill: '#FFB2BD' }],
    ['햄스터', { at: 43, lean: 20, o: el(54, 50, -18), i: el(31, 28, -16), iFill: '#FFA7B6' }],
    ['쥐', { at: 42, lean: 24, o: el(104, 104, -58), i: el(73, 73, -58), iFill: '#FFA7B6' }],
    ['여우', { at: 39, lean: 23, o: 'M-98,50Q-80,-70 -20,-142Q-4,-158 14,-140Q72,-52 98,50Z', i: 'M-56,44Q-44,-48 -8,-98Q40,-42 56,44Z', iFill: '#FFB0BC' }],
    ['양', { at: 64, front: 1, o: 'M34,-24Q0,-62 -58,-40Q-112,-18 -114,32Q-112,74 -78,70Q-42,60 -24,34Q2,16 42,20Z', i: 'M-62,-6Q-88,14 -88,44Q-76,56 -56,42Q-42,28 -34,8Z', iFill: '#EAB09B' }],
    ['사람 귀', { at: 82, o: el(36, 47, 14), i: el(19, 28, 14), iFill: '#F2A98C' }],
    ['없음', null],
    ['개구리', { at: 36, lean: 2, own: '', o: el(72, 72, -26), i: '', eye: 1 }],
  ];

  // ---- 눈: 사람 같은 흰자·동공에 병맛 표정을 얹는다 ----
  const sclera = (rx, ry, cx = 0, cy = 0, w = 12) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#fff" ${edge(K, w)}/>`;
  // 위 함수는 K 가 없으므로 아래에서 K 를 인자로 받는 지역 함수로 다시 쓴다.
  const whiteEye = (K, rx, ry, cx = 0, cy = 0, w = 12) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#fff" ${edge(K, w)}/>`;

  const EYES = [
    // 0 멍때림: 무표정 반쯤 내려온 눈꺼풀, 작은 점 동공
    ['멍때림', (m, K, C) => `<path d="M-45,-5Q0,-20 45,-5Q43,28 0,36Q-43,28 -45,-5Z" fill="#fff"/><circle cx="7" cy="14" r="10" fill="${C}"/>${shine(11, 10, 3)}${line('M-46,-5Q0,-20 46,-5', K, 16)}${line('M-44,0Q-42,30 0,37Q42,30 44,0', K, 10)}`],
    // 1 반쯤 뜬 짜증
    ['반쯤 짜증', (m, K, C) => `<path d="M-45,1Q0,-7 45,1Q38,28 0,32Q-38,28 -45,1Z" fill="#fff"/><ellipse cy="14" rx="10" ry="12" fill="${C}"/>${line('M-49,-3Q0,-14 49,-3', K, 17)}${line('M-44,4Q-34,28 0,32Q34,28 44,4', K, 10)}<path d="M-28,42Q0,52 28,42M-20,55Q0,62 20,55" fill="none" stroke="#7A5C58" stroke-width="7" stroke-linecap="round" opacity=".42"/>`],
    // 2 작은 점 패닉
    ['점 패닉', (m, K, C) => `${whiteEye(K, 29, 31, 0, 0, 11)}<circle cx="${4 * m}" cy="2" r="5" fill="${C}"/><path d="M-42,-18L-48,-26M42,-18L48,-26" stroke="${K}" ${st(8)}/>`],
    // 3 동공지진
    ['동공지진', (m, K, C) => `${whiteEye(K, 42, 43, 0, 0, 12)}<path d="M-15,-10Q-6,-18 0,-9Q6,0 15,-9M-15,3Q-6,-5 0,4Q6,13 15,4M-15,16Q-6,8 0,17Q6,26 15,17" fill="none" stroke="${C}" stroke-width="5" stroke-linecap="round"/>`],
    // 4 혈안: 핏줄 선명
    ['혈안', (m, K, C) => `${whiteEye(K, 42, 42, 0, 0, 12)}<path d="M-38,-12L-22,-5L-11,-12M35,12L20,8L11,15M-8,38V24M30,-28L18,-16" fill="none" stroke="#EB5A58" stroke-width="4.5" stroke-linecap="round"/><circle cy="2" r="12" fill="${C}"/>${shine(-4, -2, 3)}<path d="M-24,20Q0,34 24,20" fill="none" stroke="#E98A8A" stroke-width="5" stroke-linecap="round"/>`],
    // 5 곁눈질: 둘 다 한쪽을 흘긋
    ['곁눈질', (m, K, C) => `<path d="M-45,-2Q0,-16 45,-2Q42,28 0,35Q-42,28 -45,-2Z" fill="#fff"/><circle cx="23" cy="12" r="11" fill="${C}"/>${shine(27, 8, 3)}${line('M-47,-3Q0,-18 47,-3', K, 14)}${line('M-44,2Q-40,29 0,36Q40,29 44,2', K, 10)}`],
    // 6 초롱초롱 (속임수 청순)
    ['초롱', (m, K, C) => `<ellipse rx="27" ry="35" fill="${C}" ${edge(K, 9)}/><circle cx="-9" cy="-13" r="11" fill="#fff"/><circle cx="10" cy="8" r="6" fill="#fff"/><circle cx="-9" cy="15" r="4" fill="#fff"/><path d="M-27,24Q0,38 27,24" fill="none" stroke="#fff" stroke-width="5" opacity=".55"/>`],
    // 7 스윗 반짝 (눈에 별)
    ['스윗 반짝', (m, K, C) => `${whiteEye(K, 41, 42, 0, 0, 12)}<circle cy="2" r="20" fill="${C}"/><path transform="translate(-8,-7) scale(.38)" d="${star4}" fill="#fff"/><circle cx="11" cy="12" r="5" fill="#fff"/>${line('M-34,-28L-42,-35M34,-28L42,-35', K, 7)}`],
    // 8 울먹
    ['울먹', (m, K, C) => `${whiteEye(K, 40, 41, 0, 0, 12)}<ellipse cy="3" rx="23" ry="27" fill="${C}"/><circle cx="-9" cy="-9" r="10" fill="#fff"/><circle cx="10" cy="9" r="5" fill="#fff"/><path d="M-32,25Q0,45 32,25Q24,40 0,43Q-24,40 -32,25Z" fill="${TEAR}"/><path d="M-20,28Q0,36 20,28" fill="none" stroke="#fff" stroke-width="5" opacity=".8"/>`],
    // 9 폭풍눈물: 눈물이 콸콸
    ['폭풍눈물', (m, K) => `<path d="M-36,-8Q0,15 36,-8" fill="none" stroke="${K}" stroke-width="14" stroke-linecap="round"/><path d="M-25,6Q-38,58 -23,112Q0,128 23,112Q38,58 25,6Z" fill="${TEAR}"/><path d="M-10,16Q-18,58 -8,104" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".75"/><path d="M-31,-16L-42,-22M31,-16L42,-22" stroke="${K}" ${st(8)}/>`],
    // 10 하트
    ['하트', (m, K) => `<path d="${heart}" transform="scale(1.05)" fill="#FF5578" ${edge(K, 8)}/><ellipse cx="-19" cy="-22" rx="8" ry="5" fill="#fff" opacity=".85"/>`],
    // 11 빙글빙글
    ['빙글', (m, K) => `<path d="M0,0Q12,-12 16,2Q12,22 -8,17Q-30,4 -17,-19Q7,-39 32,-15Q45,22 12,40" fill="none" stroke="${K}" stroke-width="11" stroke-linecap="round"/>`],
    // 12 엑스
    ['엑스', (m, K) => line('M-25,-24L25,24M25,-24L-25,24', K, 14)],
    // 13 윙크
    ['윙크', (m, K, C) => m > 0 ? `<path d="M-34,8Q0,-27 34,8" fill="none" stroke="${K}" stroke-width="14" stroke-linecap="round"/>${line('M26,-2L42,-15', K, 9)}` : `<ellipse rx="29" ry="36" fill="${C}" ${edge(K, 9)}/><circle cx="-9" cy="-12" r="11" fill="#fff"/><circle cx="10" cy="11" r="5" fill="#fff"/>`],
    // 14 웃는 눈 ^^
    ['웃는 눈', (m, K) => `<path d="M-35,12Q0,-28 35,12" fill="none" stroke="${K}" stroke-width="14" stroke-linecap="round"/>`],
    // 15 짜증 ><
    ['> <', (m, K) => line(`M${28 * m},-24L${-20 * m},0L${28 * m},24`, K, 14)],
    // 16 빤히 (흰자가 크고 멍한 눈)
    ['빤히', (m, K, C) => `${whiteEye(K, 41, 40, 0, 2, 13)}<circle cy="3" r="17" fill="${C}"/>${shine(-5, -3, 4)}<path d="M-25,31Q0,41 25,31" fill="none" stroke="${K}" stroke-width="6" stroke-linecap="round"/>`],
    // 17 눈 풀림: 한쪽은 감기고 한쪽은 크게
    ['눈 풀림', (m, K, C) => m < 0 ? `<path d="M-44,0Q0,-12 44,0Q40,27 0,32Q-40,27 -44,0Z" fill="#fff"/><circle cx="8" cy="14" r="9" fill="${C}"/>${line('M-47,-2Q0,-14 47,-2', K, 16)}${line('M-42,3Q-32,28 0,32Q32,28 42,3', K, 10)}` : `${whiteEye(K, 42, 43, 0, 0, 12)}<circle cx="-4" cy="4" r="13" fill="${C}"/><path d="M-20,26Q0,40 22,24" fill="none" stroke="${TEAR}" stroke-width="8" stroke-linecap="round"/>`],
    // 18 돌아버림 (사시)
    ['돌아버림', (m, K, C) => `${whiteEye(K, 31, 32, 0, 0, 11)}<circle cx="${-16 * m}" cy="2" r="9" fill="${C}"/>${shine(-16 * m - 3, -1, 3)}<path d="M-46,-20L-52,-29M44,24L51,32" stroke="${K}" ${st(7)}/>`],
    // 19 촉촉 뽀시래기
    ['촉촉', (m, K, C) => `${whiteEye(K, 37, 38, 0, 0, 12)}<ellipse cy="6" rx="20" ry="24" fill="${C}"/><circle cx="-8" cy="-5" r="9" fill="#fff"/><circle cx="9" cy="15" r="5" fill="#fff"/><path d="M-34,22Q0,42 34,22" fill="none" stroke="${TEAR}" stroke-width="7" stroke-linecap="round"/>`],
    // 20 가늘게 뜬 의심
    ['가늘게', (m, K, C) => `<path d="M-44,-2Q0,-8 44,-2Q40,22 0,26Q-40,22 -44,-2Z" fill="#fff"/><circle cx="${12 * m}" cy="10" r="8" fill="${C}"/>${line('M-47,-3Q0,-10 47,-3', K, 17)}${line('M-42,2Q-34,23 0,26Q34,23 42,2', K, 10)}`],
    // 21 계략 반짝 (돈 냄새)
    ['계략 반짝', (m, K, C) => `<path d="M-44,4Q0,-12 44,4Q32,24 0,26Q-32,24 -44,4Z" fill="#fff"/><circle cx="6" cy="10" r="9" fill="${C}"/><path transform="translate(27,-22) scale(.36)" d="${star4}" fill="#FFD84F" stroke="${K}" stroke-width="5"/><path d="M-36,-22L-28,-12" stroke="${K}" ${st(9)}/>`],
    // 22 빈 눈 (영혼 나감)
    ['빈 눈', (m, K) => `<ellipse rx="34" ry="38" fill="${K}"/><circle cx="-7" cy="-8" r="6" fill="#fff" opacity=".35"/>`],
    // 23 처진 호수 눈
    ['처진 호수', (m, K, C) => `<path d="M-40,16Q-38,-12 0,-14Q38,-12 40,16Q30,38 0,40Q-30,38 -40,16Z" fill="#fff" ${edge(K, 12)}/><ellipse cy="16" rx="17" ry="18" fill="${C}"/><circle cx="-6" cy="10" r="7" fill="#fff"/><path d="M-26,34Q0,46 26,34" fill="none" stroke="${TEAR}" stroke-width="7" stroke-linecap="round"/>`],
  ];

  // ---- 눈썹 ----
  const BROWS = [
    ['없음', null],
    ['일자', (m, K) => line('M-30,2L30,2', K, 13)],
    ['굵은 일자', (m, K) => line('M-32,3L32,3', K, 20)],
    ['찌푸림', (m, K) => line(`M${-31 * m},15L${29 * m},-11`, K, 15)],
    ['처진 눈썹', (m, K) => line(`M${-31 * m},-11Q0,-5 ${31 * m},13`, K, 13)],
    ['한쪽 올림', (m, K) => m > 0 ? line('M-28,-24Q0,-42 28,-22', K, 12) : line('M-29,2L29,2', K, 13)],
    ['놀람', (m, K) => line('M-24,-10Q0,-34 24,-10', K, 12)],
    ['송충이', (m, K) => line('M-34,4L-22,-10L-10,3L3,-11L16,2L30,-10L37,1', K, 16)],
    ['유니브라우', (m, K) => line(`M${-104 * m},8Q${-56 * m},-12 ${-24 * m},-7Q${-2 * m},-15 ${30 * m},-5`, K, 18)],
    ['찡그림', (m, K) => line(`M${-27 * m},6L${12 * m},-4M${-25 * m},22L${22 * m},16`, K, 10)],
    ['반달', (m, K) => line('M-30,8Q0,-22 30,8', K, 18)],
    ['삐침', (m, K) => line(`M${-17 * m},0L${20 * m},-8`, K, 14)],
  ];

  // ---- 사람 코 ----
  const NOSES = [
    ['없음', null],
    ['복코', K => `<path d="M-6,-24Q8,-8 2,8" fill="none" stroke="${K}" stroke-width="8" stroke-linecap="round" opacity=".85"/><path d="M-27,6Q-26,24 0,28Q26,24 27,6" fill="rgba(180,90,60,.12)" ${edge(K, 10)}/><path d="M-13,17Q-8,21 -4,17M13,17Q8,21 4,17" stroke="${K}" ${st(7)}/><ellipse cx="-9" cy="1" rx="6" ry="3.5" fill="#fff" opacity=".75"/>`],
    ['콩코', K => `<ellipse cy="1" rx="15" ry="11" fill="${K}"/><ellipse cx="-5" cy="-3" rx="4" ry="2.5" fill="#fff" opacity=".65"/><path d="M-4,-22Q4,-12 0,-2" fill="none" stroke="${K}" stroke-width="7" stroke-linecap="round" opacity=".8"/>`],
    ['납작코', K => `<path d="M-24,7Q-14,0 -5,8M24,7Q14,0 5,8" stroke="${K}" ${st(9)}/><path d="M-5,-10Q1,0 -2,6" stroke="${K}" ${st(6)} opacity=".7"/>`],
    ['주먹코', K => `<circle cy="3" r="24" fill="rgba(255,255,255,.38)" ${edge(K, 11)}/><path d="M-11,11Q-6,16 -1,11M11,11Q6,16 1,11" stroke="${K}" ${st(7)}/><ellipse cx="-8" cy="-6" rx="7" ry="4" fill="#fff" opacity=".8"/>`],
    ['삐뚤코', K => `<path d="M-4,-24Q14,-8 -6,6Q2,14 10,10" fill="none" stroke="${K}" stroke-width="9" stroke-linecap="round"/><path d="M-26,10Q-16,2 -8,10" stroke="${K}" ${st(8)}/>`],
    ['콧물 줄줄', K => `<ellipse cy="-2" rx="20" ry="16" fill="rgba(255,120,120,.16)" ${edge(K, 9)}/><path d="M9,8Q28,32 18,62Q4,72 -2,52Q-5,30 9,8Z" fill="${TEAR}" ${edge(K, 6)}/><ellipse cx="-6" cy="-8" rx="5" ry="3" fill="#fff" opacity=".8"/>`],
    ['훌쩍 콧방울', K => `<circle cy="0" r="21" fill="rgba(255,105,105,.2)" ${edge(K, 10)}/><circle cx="31" cy="15" r="23" fill="${TEAR}" opacity=".82" ${edge(K, 7)}/><ellipse cx="23" cy="7" rx="8" ry="4" fill="#fff" opacity=".8"/><ellipse cx="-5" cy="-5" rx="6" ry="3" fill="#fff" opacity=".7"/>`],
    ['세모코', K => `<path d="M-17,-10Q0,-20 17,-10Q12,10 0,15Q-12,10 -17,-10Z" fill="rgba(255,255,255,.35)" ${edge(K, 9)}/><path d="M-7,5Q-3,8 0,4M7,5Q3,8 0,4" stroke="${K}" ${st(5)}/>`],
    ['콧등 그림자', K => `<path d="M-12,-24Q10,-8 4,12L-4,16" fill="none" stroke="${K}" stroke-width="10" stroke-linecap="round" opacity=".35"/><path d="M-25,10Q-14,2 -5,11M25,10Q14,2 5,11" stroke="${K}" ${st(9)}/>`],
    ['왕코', K => `<ellipse cy="2" rx="28" ry="20" fill="rgba(255,255,255,.32)" ${edge(K, 10)}/><ellipse cx="-9" cy="1" rx="6" ry="8" fill="${K}"/><ellipse cx="9" cy="1" rx="6" ry="8" fill="${K}"/><ellipse cx="-8" cy="-8" rx="6" ry="3" fill="#fff" opacity=".75"/>`],
  ];

  // ---- 입 ----
  const inside = (d, K, more = '', w = 11) => `<path d="${d}" fill="${MOUTH_IN}"/>${more}<path d="${d}" fill="none" ${edge(K, w)}/>`;
  const MOUTHS = [
    ['일자', K => line('M-34,2L34,2', K, 14)],
    ['삐뚤 일자', K => line('M-36,9Q-12,-2 4,4Q20,10 37,-4', K, 14)],
    ['찡그림', K => line('M-46,3L-31,-8L-16,6L-2,-8L13,6L28,-8L45,2', K, 10)],
    ['비명 O', K => inside('M-30,-12Q-30,-31 0,-31Q30,-31 30,-12Q38,20 28,43Q0,59 -28,43Q-38,20 -30,-12Z', K, `<ellipse cy="36" rx="20" ry="13" fill="${TONGUE}"/>`)],
    ['헐', K => inside('M-57,-17Q0,-31 57,-17Q63,20 52,43Q0,57 -52,43Q-63,20 -57,-17Z', K, `<path d="M-50,-12Q0,-22 50,-12L48,2Q0,-6 -48,2Z" fill="${TOOTH}"/><ellipse cy="40" rx="28" ry="11" fill="${TONGUE}"/>`)],
    ['침 흘림', K => `<path d="M-31,-2Q0,10 31,-2Q27,27 0,30Q-27,27 -31,-2Z" fill="${MOUTH_IN}" ${edge(K, 10)}/><path d="M16,17Q34,40 23,70Q8,79 3,59Q0,38 16,17Z" fill="${TEAR}" ${edge(K, 6)}/><ellipse cy="18" rx="15" ry="7" fill="${TONGUE}"/>`],
    ['메롱', K => `<path d="M-37,-8Q0,15 37,-8" fill="none" stroke="${K}" stroke-width="13" stroke-linecap="round"/><path d="M-5,5Q-12,48 10,53Q34,50 30,5Z" fill="${TONGUE}" ${edge(K, 9)}/><path d="M8,18V40" stroke="${K}" stroke-width="5" stroke-linecap="round"/>`],
    ['씨익', K => line('M-42,3Q0,23 44,-16M33,-25L49,-11', K, 14)],
    ['비열 웃음', K => inside('M-57,-8Q0,-25 57,-8Q52,27 0,33Q-52,27 -57,-8Z', K, `<path d="M-51,-7Q0,-20 51,-7L49,8Q0,-2 -49,8Z" fill="${TOOTH}"/><path d="M-22,-1V7M0,-4V8M22,-1V7" stroke="${K}" stroke-width="5"/>`)],
    ['이 악물', K => `<rect x="-47" y="-11" width="94" height="39" rx="14" fill="${TOOTH}" ${edge(K, 10)}/><path d="M-24,-9V26M0,-9V26M24,-9V26M-45,8H45" stroke="${K}" stroke-width="5"/>`],
    ['씁쓸', K => line('M-37,11L35,-4', K, 12) + line('M-26,24Q0,32 27,21', K, 7)],
    ['삐죽', K => line('M-28,13Q0,-13 28,13', K, 12) + line('M-16,21Q0,27 16,21', K, 7)],
    ['뽀뽀', K => `<path d="M-8,-16Q16,-11 3,0Q23,8 -5,17" fill="none" stroke="${K}" stroke-width="12" stroke-linecap="round"/><path d="M-4,25Q8,28 17,21" stroke="${K}" ${st(8)}/>`],
    ['울먹', K => line('M-34,13Q-17,-14 0,4Q17,-14 34,13', K, 12)],
    ['통곡', K => inside('M-60,40Q-64,-22 0,-26Q64,-22 60,40Q42,26 22,40Q0,54 -22,40Q-42,26 -60,40Z', K, `<ellipse cy="37" rx="28" ry="13" fill="${TONGUE}"/>`)],
    ['하품', K => inside('M-28,-10Q-28,-31 0,-31Q28,-31 28,-10Q33,40 0,53Q-33,40 -28,-10Z', K, `<ellipse cy="40" rx="20" ry="13" fill="${TONGUE}"/>`)],
    ['냠냠', K => line('M-25,0Q-17,18 0,12Q17,18 25,0', K, 12) + `<circle cx="35" cy="10" r="6" fill="#D69A57"/><circle cx="-39" cy="16" r="5" fill="#D69A57"/>`],
    ['쩝쩝', K => `<path d="M-27,0Q0,17 27,0" fill="none" stroke="${K}" stroke-width="12" stroke-linecap="round"/><path d="M-2,6Q20,10 20,28Q2,33 -8,16Z" fill="${TONGUE}" ${edge(K, 7)}/>`],
    ['불만', K => inside('M-39,0Q0,14 39,0L32,21Q0,37 -32,21Z', K, `<path d="M-33,7Q0,18 33,7L30,15Q0,25 -30,15Z" fill="${TOOTH}"/>`)],
    ['한숨', K => `<ellipse cx="12" cy="8" rx="12" ry="16" fill="${MOUTH_IN}" ${edge(K, 10)}/><ellipse cx="9" cy="26" rx="9" ry="5" fill="${TEAR}" opacity=".85"/>`],
    ['으웩', K => line('M-40,2L-25,-7L-10,8L4,-7L18,8L32,-7L45,3', K, 11) + `<path d="M4,18Q25,15 30,27Q20,35 5,29Z" fill="#A6D98B" ${edge(K, 6)}/>`],
    ['작은 미소', K => line('M-23,-2Q0,19 23,-2', K, 12)],
    ['고양이 :3', K => line('M-35,-2Q-29,18 -10,14Q0,10 0,-2Q0,10 10,14Q29,18 35,-2', K, 12)],
    ['활짝', K => inside('M-49,-12Q0,-2 49,-12Q45,39 0,45Q-45,39 -49,-12Z', K, `<path d="M-43,-10Q0,-1 43,-10L41,3Q0,12 -41,3Z" fill="${TOOTH}"/><ellipse cy="40" rx="23" ry="10" fill="${TONGUE}"/>`)],
    ['빵 터짐', K => inside('M-59,-14Q0,2 59,-14Q57,58 0,63Q-57,58 -59,-14Z', K, `<path d="M-52,-11Q0,2 52,-11L50,10Q0,20 -50,10Z" fill="${TOOTH}"/><ellipse cy="52" rx="30" ry="15" fill="${TONGUE}"/>`)],
    ['깨물기', K => `<path d="M-34,2Q0,13 34,2" fill="none" stroke="${K}" stroke-width="12" stroke-linecap="round"/><path d="M-23,17Q0,6 23,17" fill="none" stroke="${K}" stroke-width="9" stroke-linecap="round"/><rect x="-11" y="-4" width="22" height="11" rx="4" fill="${TOOTH}" ${edge(K, 5)}/>`],
    ['지퍼', K => line('M-32,5H32', K, 9) + `<path d="M-24,-3V13M-14,-3V13M-4,-3V13M6,-3V13M16,-3V13" stroke="${K}" stroke-width="4"/><rect x="23" y="-2" width="13" height="15" rx="4" fill="#FFD36B" ${edge(K, 5)}/>`],
    ['부들부들', K => line('M-44,7L-31,-7L-18,8L-5,-7L8,8L21,-7L34,8L46,-5', K, 10)],
    ['빨대', K => inside('M-20,-8Q-20,-24 0,-24Q20,-24 20,-8Q22,16 0,19Q-22,16 -20,-8Z', K, '') + `<path d="M9,0L66,-36" stroke="${K}" stroke-width="19" stroke-linecap="round"/><path d="M9,0L66,-36" stroke="#FF6B6B" stroke-width="10" stroke-linecap="round"/><path d="M20,-8L66,-36" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".75"/>`],
  ];

  // ---- 볼 ----
  const CHEEKS = [
    ['발그레', (m, c) => `<ellipse rx="44" ry="27" fill="${c}" opacity=".55"/><ellipse cx="-15" cy="-9" rx="12" ry="6" fill="#fff" opacity=".55"/>`],
    ['홍조', (m, c) => `<ellipse rx="56" ry="35" fill="${c}" opacity=".42"/><ellipse rx="38" ry="23" fill="${c}" opacity=".35"/>`],
    ['빗금', (m, c, K) => `<path d="M-21,13L-9,-13M-1,13L11,-13M19,13L31,-13" stroke="${c}" ${st(8)}/>`],
    ['하트', (m, c) => `<path transform="scale(.82)" d="${heart}" fill="${c}"/>`],
    ['별', (m, c) => `<path transform="scale(.78)" d="M0,-42L12,-14L42,-12L19,8L27,38L0,21L-27,38L-19,8L-42,-12L-12,-14Z" fill="${c}"/>`],
    ['주근깨', (m, c, K) => `<g fill="${K}" opacity=".55"><circle cx="-18" cy="-4" r="4.5"/><circle cx="2" cy="-12" r="4"/><circle cx="18" cy="2" r="4.5"/><circle cx="-4" cy="12" r="3.5"/><circle cx="-28" cy="14" r="3"/></g>`],
    ['여드름', (m, c, K) => `<circle cx="-12" cy="-2" r="10" fill="#F48686" opacity=".8"/><circle cx="16" cy="8" r="8" fill="#F48686" opacity=".75"/><circle cx="-16" cy="-6" r="3" fill="#fff" opacity=".75"/><path d="M-11,-2H-13M5,8H3" stroke="${K}" stroke-width="4" stroke-linecap="round"/>`],
    ['화난 볼', (m, c, K) => `<circle r="40" fill="${c}" opacity=".42"/><path d="M-23,-8Q0,-24 23,-8M-8,-23Q-24,0 -8,23M8,-23Q24,0 8,23" fill="none" stroke="#E34D49" stroke-width="8" stroke-linecap="round" transform="rotate(12)"/>`],
    ['점', (m, c, K) => `<circle r="6" cx="-12" cy="-4" fill="${K}" opacity=".8"/><circle r="3" cx="-14" cy="-6" fill="#fff" opacity=".5"/>`],
    ['창백', (m, c, K) => `<ellipse rx="46" ry="29" fill="#9FB2C8" opacity=".22"/><path d="M-26,18Q0,28 26,18" fill="none" stroke="#8A9BB0" stroke-width="6" opacity=".55" stroke-linecap="round"/>`],
    ['없음', null],
  ];

  // ---- 피부 무늬 (얼굴 안쪽에만 잘려 보인다) ----
  const LIGHT = .34, DARK = -.36;
  const PATTERNS = [
    ['없음', null],
    ['수염 자국', c => `<path d="M140,505Q500,638 860,505V800H140Z" fill="${c}" opacity=".19"/><g fill="${c}" opacity=".52">${Array.from({ length: 46 }, (_, i) => { const x = 262 + (i % 10) * 42 + (Math.floor(i / 10) % 2) * 21, y = 548 + Math.floor(i / 10) * 19 + (i % 3) * 3; return `<circle cx="${x}" cy="${y}" r="${3 + (i % 3)}"/>`; }).join('')}</g>`, DARK],
    ['푸른 수염', c => `<path d="M150,500Q500,636 850,500V800H150Z" fill="#526070" opacity=".22"/><g fill="#43505E" opacity=".68">${Array.from({ length: 56 }, (_, i) => { const x = 252 + (i % 11) * 38 + (Math.floor(i / 11) % 2) * 19, y = 546 + Math.floor(i / 11) * 16 + (i % 2) * 4; return `<circle cx="${x}" cy="${y}" r="${3 + (i % 2)}"/>`; }).join('')}</g>`, DARK],
    ['주근깨', c => `<g fill="${c}" opacity=".62">${[[330, 436, 7], [368, 420, 6], [410, 458, 5], [444, 478, 6], [470, 462, 4], [530, 462, 4], [556, 478, 6], [590, 458, 5], [632, 420, 6], [670, 436, 7], [306, 466, 5], [694, 466, 5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`, -.22],
    ['여드름', c => `<g fill="#EF8080" opacity=".82">${[[420, 252, 14], [610, 282, 12], [558, 206, 10], [304, 478, 12], [690, 502, 11], [522, 572, 9]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g><g fill="#fff" opacity=".5"><circle cx="416" cy="247" r="4"/><circle cx="606" cy="278" r="3"/><circle cx="300" cy="473" r="3"/></g>`, DARK],
    ['흉터', c => `<path d="M622,270L676,370" stroke="#C86761" stroke-width="12" stroke-linecap="round" opacity=".8"/><path d="M640,300L656,292M652,326L668,318M664,350L680,342" stroke="${c}" stroke-width="9" stroke-linecap="round"/>`, DARK],
    ['이마 주름', c => `<path d="M320,246Q500,206 680,246M350,280Q500,248 650,280" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round" opacity=".55"/>`, DARK],
    ['기름기', c => `<ellipse cx="410" cy="248" rx="130" ry="48" transform="rotate(-10 410 248)" fill="#fff" opacity=".23"/><ellipse cx="380" cy="230" rx="55" ry="15" transform="rotate(-10 380 230)" fill="#fff" opacity=".35"/>`, LIGHT],
    ['검버섯', c => `<g fill="${c}" opacity=".5">${[[352, 256, 14], [650, 232, 11], [688, 424, 9], [300, 422, 8], [540, 202, 7]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`, DARK],
    ['점 3개', c => `<g fill="${c}" opacity=".78"><circle cx="682" cy="446" r="9"/><circle cx="658" cy="470" r="5"/><circle cx="322" cy="256" r="6"/></g>`, DARK],
    ['이중턱', c => `<path d="M346,558Q500,614 654,558" fill="none" stroke="${c}" stroke-width="10" stroke-linecap="round" opacity=".58"/><path d="M374,582Q500,628 626,582" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round" opacity=".34"/>`, DARK],
  ];

  // ---- 머리카락 ----
  const HAIRS = [
    ['없음', null],
    ['삼가닥', { f: 'strands' }],
    ['삐죽 모', { f: 'spike', b: 'spike' }],
    ['가르마', { f: 'side' }],
    ['바가지', { f: 'bowl' }],
    ['곱슬', { f: 'curl', b: 'curl' }],
    ['땀에 젖음', { f: 'wet', b: 'short' }],
    ['장발', { f: 'part', b: 'long' }],
    ['똥머리', { f: 'wispy', b: 'bun' }],
    ['양갈래', { f: 'flat', b: 'pigtail' }],
    ['시스루뱅', { f: 'wispy', b: 'bob' }],
    ['짧은 머리', { f: 'short' }],
    ['삐뚤뱅', { f: 'bang' }],
    ['더벅머리', { f: 'mop' }],
  ];

  // ---- 꼬리: 사람 얼굴 컨셉이라 기본은 없음. 웃긴 옵션만 몇 개 ----
  const TAILS = [
    ['없음', null],
    ['고양이', (C, K) => tube('M620,872Q788,908 806,784Q814,694 764,668', C, K, 36)],
    ['강아지', (C, K) => tube('M630,870Q752,886 762,794Q772,734 724,724', C, K, 42)],
    ['토끼 솜', (C, K) => `<circle cx="724" cy="852" r="62" fill="#fff" ${edge(K, 12)}/><path d="M690,826Q712,804 732,822" fill="none" stroke="${K}" stroke-width="7" stroke-linecap="round"/>`],
  ];

  const api = {
    tools: { st, edge, tube, line, shine, heart, star4, el },
    FACES, BODIES, EARS, EYES, BROWS, NOSES, MOUTHS, CHEEKS, PATTERNS, HAIRS, TAILS,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else G.CMMore = api;
})(typeof window !== 'undefined' ? window : globalThis);
