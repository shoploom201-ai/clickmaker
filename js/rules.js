// 그린 부품의 규칙. 화면과 서버가 같은 규칙으로 검사한다(백업 파일·다른 기기에서 온 자료는 믿지 않는다).
(function (G) {
  const CATS = ['face', 'body', 'ears', 'eyes', 'brows', 'nose', 'mouth', 'cheeks', 'pattern', 'hair', 'tail', 'props'];
  const MAX_IMG = 3 * 1024 * 1024;
  const isId = v => typeof v === 'string' && /^[a-z0-9-]{1,40}$/i.test(v);
  const isImg = v => typeof v === 'string' && v.length <= MAX_IMG && /^data:image\/png;base64,[A-Za-z0-9+/]+={0,2}$/.test(v);
  const isPart = p => !!p && isId(p.id) && isImg(p.img);
  const blank = () => Object.fromEntries(CATS.map(c => [c, []]));
  // 어떤 값이 와도 {부위: [{id, img}]} 꼴로 만들고, 규칙에 어긋난 것은 버린다
  function clean(raw) {
    const src = raw && typeof raw === 'object' ? raw : {};
    return Object.fromEntries(CATS.map(c => [c, (Array.isArray(src[c]) ? src[c] : []).filter(isPart).map(({ id, img }) => ({ id, img }))]));
  }
  const newId = () => 'u' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const api = { CATS, MAX_IMG, isId, isImg, isPart, blank, clean, newId };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else G.CMRules = api;
})(typeof window !== 'undefined' ? window : globalThis);
