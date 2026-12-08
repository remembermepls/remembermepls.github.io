// 국기 기억하기: 국기 목록과 참가자·관리자 페이지가 함께 쓰는 판 만들기·진행 계산
// 국기 그림은 flag-icons(MIT, img/LICENSE)에서 가져왔다.

export const REGIONS = ["아시아", "유럽", "아메리카", "아프리카", "오세아니아", "기타"];

const LIST = {
  아시아: "kr 대한민국,kp 북한,jp 일본,cn 중국,tw 대만,hk 홍콩,mo 마카오,mn 몽골,vn 베트남,th 태국,la 라오스,kh 캄보디아,mm 미얀마,my 말레이시아,sg 싱가포르,id 인도네시아,ph 필리핀,bn 브루나이,tl 동티모르,in 인도,pk 파키스탄,bd 방글라데시,lk 스리랑카,np 네팔,bt 부탄,mv 몰디브,kz 카자흐스탄,uz 우즈베키스탄,tm 투르크메니스탄,kg 키르기스스탄,tj 타지키스탄,af 아프가니스탄,ir 이란,iq 이라크,sa 사우디아라비아,ae 아랍에미리트,qa 카타르,kw 쿠웨이트,bh 바레인,om 오만,ye 예멘,jo 요르단,sy 시리아,lb 레바논,il 이스라엘,ps 팔레스타인,tr 튀르키예,am 아르메니아,az 아제르바이잔,ge 조지아",
  유럽: "gb 영국,gb-eng 잉글랜드,gb-sct 스코틀랜드,gb-wls 웨일스,gb-nir 북아일랜드,ie 아일랜드,fr 프랑스,de 독일,it 이탈리아,es 스페인,es-ct 카탈루냐,es-ga 갈리시아,es-pv 바스크,ic 카나리아 제도,pt 포르투갈,nl 네덜란드,be 벨기에,lu 룩셈부르크,ch 스위스,at 오스트리아,li 리히텐슈타인,mc 모나코,ad 안도라,sm 산마리노,va 바티칸,mt 몰타,dk 덴마크,fo 페로 제도,no 노르웨이,se 스웨덴,fi 핀란드,ax 올란드 제도,is 아이슬란드,pl 폴란드,cz 체코,sk 슬로바키아,hu 헝가리,si 슬로베니아,hr 크로아티아,ba 보스니아 헤르체고비나,rs 세르비아,me 몬테네그로,mk 북마케도니아,al 알바니아,xk 코소보,gr 그리스,cy 키프로스,bg 불가리아,ro 루마니아,md 몰도바,ua 우크라이나,by 벨라루스,ru 러시아,ee 에스토니아,lv 라트비아,lt 리투아니아,gi 지브롤터,gg 건지,je 저지,im 맨섬",
  아메리카: "us 미국,ca 캐나다,mx 멕시코,gt 과테말라,bz 벨리즈,sv 엘살바도르,hn 온두라스,ni 니카라과,cr 코스타리카,pa 파나마,cu 쿠바,jm 자메이카,ht 아이티,do 도미니카 공화국,pr 푸에르토리코,bs 바하마,bb 바베이도스,tt 트리니다드 토바고,gd 그레나다,lc 세인트루시아,vc 세인트빈센트 그레나딘,ag 앤티가 바부다,kn 세인트키츠 네비스,dm 도미니카 연방,ai 앵귈라,ms 몬트세랫,vg 영국령 버진아일랜드,vi 미국령 버진아일랜드,ky 케이맨 제도,tc 터크스 케이커스 제도,bm 버뮤다,aw 아루바,cw 퀴라소,sx 신트마르턴,mq 마르티니크,gl 그린란드,br 브라질,ar 아르헨티나,cl 칠레,pe 페루,co 콜롬비아,ve 베네수엘라,ec 에콰도르,uy 우루과이,py 파라과이,bo 볼리비아,gy 가이아나,sr 수리남,fk 포클랜드 제도",
  아프리카: "eg 이집트,ly 리비아,tn 튀니지,dz 알제리,ma 모로코,eh 서사하라,mr 모리타니,ml 말리,ne 니제르,td 차드,sd 수단,ss 남수단,er 에리트레아,et 에티오피아,dj 지부티,so 소말리아,ke 케냐,ug 우간다,rw 르완다,bi 부룬디,tz 탄자니아,sn 세네갈,gm 감비아,gw 기니비사우,gn 기니,sl 시에라리온,lr 라이베리아,ci 코트디부아르,bf 부르키나파소,gh 가나,tg 토고,bj 베냉,ng 나이지리아,cm 카메룬,cf 중앙아프리카공화국,gq 적도 기니,ga 가봉,cg 콩고,cd 콩고민주공화국,ao 앙골라,zm 잠비아,mw 말라위,mz 모잠비크,zw 짐바브웨,bw 보츠와나,na 나미비아,za 남아프리카공화국,ls 레소토,sz 에스와티니,mg 마다가스카르,mu 모리셔스,sc 세이셸,km 코모로,cv 카보베르데,st 상투메 프린시페,sh-hl 세인트헬레나,sh-ac 어센션섬,sh-ta 트리스탄다쿠냐",
  오세아니아: "au 호주,nz 뉴질랜드,fj 피지,pg 파푸아뉴기니,sb 솔로몬 제도,vu 바누아투,nc 뉴칼레도니아,ws 사모아,as 아메리칸사모아,to 통가,tv 투발루,ki 키리바시,nr 나우루,mh 마셜 제도,fm 미크로네시아,pw 팔라우,gu 괌,mp 북마리아나 제도,ck 쿡 제도,nu 니우에,tk 토켈라우,pf 프랑스령 폴리네시아,pn 핏케언 제도,nf 노퍽섬,cc 코코스 제도,cx 크리스마스섬",
  기타: "aq 남극,tf 프랑스령 남방 및 남극 지역,io 영국령 인도양 지역,gs 사우스조지아 사우스샌드위치 제도",
};

// [{ c: "kr", n: "대한민국", r: "아시아" }, ...]
// 그림이 똑같은 국기(프랑스령 섬들 = 프랑스, 미국령 군소 제도 = 미국 등)와 국제기구 깃발은 뺐다.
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

// 작은 그림으로는 거의 구별이 안 되는 국기 쌍. 하나를 보여 줬으면 다른 하나는 오답으로 섞지 않는다.
// (모든 국기를 48×36으로 그려 색 차이를 비교해서 골랐다)
const TWINS = ["eg iq", "eg ye", "iq ye", "id sg", "id mc", "mc sg", "td ro", "sh-hl sh-ta"].map((p) => p.split(" "));
export const twins = (a, b) => TWINS.some(([x, y]) => (x === a && y === b) || (x === b && y === a));

// 고른 10개로 한 판을 만든다.
// seq: 보여 줄 순서. 매번 섞어서 reps번 (회차가 바뀔 때 같은 국기가 연달아 나오지 않게)
// ans: 10개 중 무작위 5개, grid: ans + 보여 주지 않은 국기 20개(위의 닮은 국기 제외)를 섞은 25개
export function makeRound(shown, reps) {
  const seq = [];
  for (let r = 0; r < reps; r++) {
    let s = shuffle(shown);
    while (seq.length && s.length > 1 && s[0] === seq[seq.length - 1]) s = shuffle(shown);
    seq.push(...s);
  }
  const ans = sample(shown, ANS);
  const rest = FLAGS.map((f) => f.c).filter((c) => !shown.includes(c) && !shown.some((s) => twins(s, c)));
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
