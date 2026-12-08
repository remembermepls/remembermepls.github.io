// 국기 기억하기: 국기 목록과 참가자·관리자 페이지가 함께 쓰는 판 만들기·진행 계산
// 국기 그림은 flag-icons(MIT, img/LICENSE)에서 가져왔다.

export const REGIONS = ["아시아", "유럽", "아메리카", "아프리카", "오세아니아"];

const LIST = {
  아시아: "kr 대한민국,kp 북한,jp 일본,cn 중국,mn 몽골,vn 베트남,th 태국,la 라오스,kh 캄보디아,mm 미얀마,my 말레이시아,sg 싱가포르,id 인도네시아,ph 필리핀,in 인도,pk 파키스탄,bd 방글라데시,lk 스리랑카,np 네팔,bt 부탄,kz 카자흐스탄,uz 우즈베키스탄,af 아프가니스탄,ir 이란,iq 이라크,sa 사우디아라비아,ae 아랍에미리트,qa 카타르,jo 요르단,lb 레바논,il 이스라엘,tr 튀르키예",
  유럽: "gb 영국,ie 아일랜드,fr 프랑스,de 독일,it 이탈리아,es 스페인,pt 포르투갈,nl 네덜란드,be 벨기에,lu 룩셈부르크,ch 스위스,at 오스트리아,dk 덴마크,no 노르웨이,se 스웨덴,fi 핀란드,is 아이슬란드,pl 폴란드,cz 체코,sk 슬로바키아,hu 헝가리,ro 루마니아,bg 불가리아,gr 그리스,hr 크로아티아,rs 세르비아,ua 우크라이나,ru 러시아,ee 에스토니아,lv 라트비아,lt 리투아니아,mc 모나코",
  아메리카: "us 미국,ca 캐나다,mx 멕시코,cu 쿠바,jm 자메이카,br 브라질,ar 아르헨티나,cl 칠레,pe 페루,co 콜롬비아,ve 베네수엘라,ec 에콰도르,uy 우루과이,py 파라과이,bo 볼리비아,pa 파나마,cr 코스타리카",
  아프리카: "eg 이집트,ma 모로코,dz 알제리,tn 튀니지,ng 나이지리아,gh 가나,ci 코트디부아르,sn 세네갈,cm 카메룬,ke 케냐,et 에티오피아,za 남아프리카공화국,td 차드,ml 말리,gn 기니,tz 탄자니아",
  오세아니아: "au 호주,nz 뉴질랜드,fj 피지",
};

// [{ c: "kr", n: "대한민국", r: "아시아" }, ...] 100개
export const FLAGS = REGIONS.flatMap((r) => LIST[r].split(",").map((s) => {
  const [c, ...n] = s.split(" ");
  return { c, n: n.join(" "), r };
}));
export const NAME = Object.fromEntries(FLAGS.map((f) => [f.c, f.n]));
export const isCode = (c) => typeof c === "string" && Object.hasOwn(NAME, c);
export const src = (c) => new URL(`img/${c}.svg`, import.meta.url).href;

export const PICK = 10;      // 관리자가 고르는 국기 수
export const ANS = 5;        // 그중 문제로 나오는 수
export const GRID = 25;      // 찾는 화면의 국기 수
export const GAP_MS = 180;   // 국기가 바뀔 때 잠깐 비우는 시간 (같은 자리에서 바뀌는 것을 알아보게)

const rand = (n) => crypto.getRandomValues(new Uint32Array(1))[0] % n;
export function shuffle(a) {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export const sample = (a, n) => shuffle(a).slice(0, n);

// 고른 10개로 한 판을 만든다.
// seq: 보여 줄 순서. 매번 섞어서 reps번 (회차가 바뀔 때 같은 국기가 연달아 나오지 않게)
// ans: 10개 중 무작위 5개, grid: ans + 보여 주지 않은 국기 20개를 섞은 25개
export function makeRound(shown, reps) {
  const seq = [];
  for (let r = 0; r < reps; r++) {
    let s = shuffle(shown);
    while (seq.length && s.length > 1 && s[0] === seq[seq.length - 1]) s = shuffle(shown);
    seq.push(...s);
  }
  const ans = sample(shown, ANS);
  const rest = FLAGS.map((f) => f.c).filter((c) => !shown.includes(c));
  const grid = shuffle([...ans, ...sample(rest, GRID - ANS)]);
  return { seq, ans, grid };
}

// 받은 판을 검사해서 다듬는다. 이상하면 null
export function validGame(g) {
  if (!g || typeof g.rk !== "string") return null;
  const codes = (a, max) => (Array.isArray(a) && a.length && a.length <= max && a.every(isCode) ? a : null);
  const seq = codes(g.seq, 200), grid = codes(g.grid, GRID), ans = codes(g.ans, ANS);
  const shown = codes(g.shown, PICK);
  if (!seq || !grid || !ans || !shown || !ans.every((c) => grid.includes(c))) return null;
  const slot = Math.max(500, Math.min(10000, +g.slot || 2000));
  const startAt = +g.startAt || 0;
  const showEnd = startAt + seq.length * slot;
  const limit = Math.max(0, +g.limit || 0);
  return { rk: g.rk, status: g.status, startAt, slot, seq, grid, ans, shown, reps: Math.round(seq.length / shown.length), showEnd, limit, endAt: limit ? showEnd + limit * 1000 : 0 };
}

// 보여 주는 중일 때: 지금 몇 번째 국기인지
export function slotAt(G, now) {
  const t = now - G.startAt;
  const i = Math.floor(t / G.slot);
  return { i, code: G.seq[i], blank: t - i * G.slot >= G.slot - GAP_MS, round: Math.floor(i / G.shown.length) + 1, k: (i % G.shown.length) + 1 };
}

// 채점: 고른 것 중 맞힌 수
export const score = (G, picks) => (picks || []).filter((c) => G.ans.includes(c)).length;

// 미리 불러 두기 (보여 주는 도중에 그림이 늦게 뜨지 않게)
const cache = new Map();
export function preload(codes) {
  return Promise.all(codes.map((c) => {
    if (!cache.has(c)) cache.set(c, new Promise((ok) => { const i = new Image(); i.onload = i.onerror = () => ok(); i.src = src(c); }));
    return cache.get(c);
  }));
}
