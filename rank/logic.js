// 신분 상승 카드 게임의 규칙 (Firebase와 상관없는 순수 함수만 모아 둔다)
// 관리자 페이지가 진행자 역할을 하며 이 함수들로 판을 진행하고, 참가자 페이지는 내기 전에 미리 검사하는 데 쓴다.
//
// 카드: 1이 가장 강하고 12가 가장 약하다. 숫자 n은 n장씩 있다 (1은 1장, 12는 12장) + 조커 2장 = 80장.
// 조커(13)는 다른 숫자와 함께 내면 그 숫자가 되고, 혼자 내면 13으로 가장 약하다.

export const JOKER = 13;
export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 8;

// 카드 목록 ↔ 짧은 문자열 (1~9, a=10, b=11, c=12, d=조커)
export const enc = (cards) => (cards || []).map((n) => n.toString(36)).join("");
export const dec = (s) => [...String(s || "")].map((c) => parseInt(c, 36)).filter((n) => n >= 1 && n <= JOKER);
export const cardLabel = (n) => (n === JOKER ? "조커" : String(n));

export function newDeck() {
  const deck = [];
  for (let n = 1; n <= 12; n++) for (let i = 0; i < n; i++) deck.push(n);
  deck.push(JOKER, JOKER);
  return deck;
}

export function shuffle(arr, rnd = Math.random) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// order[0]부터 한 장씩 돌려 가며 모든 카드를 나눠 준다
export function deal(order, rnd = Math.random) {
  const hands = Object.fromEntries(order.map((p) => [p, []]));
  shuffle(newDeck(), rnd).forEach((c, i) => hands[order[i % order.length]].push(c));
  return hands;
}

// 자리 순서(=계급 순서) i번째 사람의 신분
export const RANKS = {
  king: { k: "king", name: "왕", e: "👑" },
  noble: { k: "noble", name: "귀족", e: "🎩" },
  citizen: { k: "citizen", name: "평민", e: "🙂" },
  servant: { k: "servant", name: "하인", e: "🧹" },
  slave: { k: "slave", name: "노예", e: "⛓️" },
};
export function rankOf(i, n) {
  if (i < 0 || i >= n) return null;
  if (i === 0) return RANKS.king;
  if (i === n - 1) return RANKS.slave;
  if (n >= 4 && i === 1) return RANKS.noble;
  if (n >= 4 && i === n - 2) return RANKS.servant;
  return RANKS.citizen;
}

// 세금: [바치는 자리, 받는 자리, 장수]
export const taxPairs = (n) => (n >= 4 ? [[n - 1, 0, 2], [n - 2, 1, 1]] : [[n - 1, 0, 2]]);

// 고른 카드가 한 묶음으로 낼 수 있는지: { num, n } 또는 { err }
export function analyze(cards) {
  if (!cards || !cards.length) return { err: "낼 카드를 골라 주세요." };
  const nums = new Set(cards.filter((c) => c !== JOKER));
  if (nums.size > 1) return { err: "같은 숫자끼리만 한 번에 낼 수 있어요." };
  return { num: nums.size ? [...nums][0] : JOKER, n: cards.length };
}

// 바닥(table) 위에 낼 수 있는지
export function checkPlay(cards, table) {
  const a = analyze(cards);
  if (a.err || !table) return a;
  if (a.n !== table.n) return { err: `바닥과 같은 ${table.n}장을 내야 해요.` };
  if (a.num >= table.num) return { err: `${cardLabel(table.num)}보다 작은 숫자를 내야 해요.` };
  return a;
}

// 손에서 cards를 뺀 새 손 (없는 카드가 있으면 null). 남은 카드 순서는 그대로 둔다.
export function take(hand, cards) {
  const h = [...hand];
  for (const c of cards) {
    const i = h.indexOf(c);
    if (i < 0) return null;
    h.splice(i, 1);
  }
  return h;
}

// 가장 좋은(작은) 카드 k장. 조커는 바치지 않는다.
export const bestCards = (hand, k) => hand.filter((c) => c !== JOKER).sort((a, b) => a - b).slice(0, k);
// 가장 나쁜(큰) 카드 k장. 조커는 되도록 남긴다.
export const worstCards = (hand, k) => {
  const normal = hand.filter((c) => c !== JOKER).sort((a, b) => b - a);
  return [...normal, ...hand.filter((c) => c === JOKER)].slice(0, k);
};

// 바닥을 이길 수 있는 묶음 하나를 고른다 (꾹 누르기용). value로 낼 수 없으면 { err }
export function quickPick(hand, value, table) {
  const same = hand.filter((c) => c === value);
  const jokers = value === JOKER ? [] : hand.filter((c) => c === JOKER);
  if (!same.length) return { err: "그 카드가 없어요." };
  if (!table) return { cards: same };
  if (value >= table.num) return { err: `${cardLabel(table.num)}보다 작은 숫자를 내야 해요.` };
  if (same.length >= table.n) return { cards: same.slice(0, table.n) };
  if (same.length + jokers.length >= table.n) return { cards: [...same, ...jokers.slice(0, table.n - same.length)] };
  return { err: `${cardLabel(value)}${value === JOKER ? "" : "이(가)"} ${table.n}장이 안 돼요.` };
}

/* ── 판 진행 ──────────────────────────────────────────────
   s(상태)는 진행자만 들고 있는 전체 상태다. 아래 함수들은 s를 직접 고치고,
   규칙에 어긋나면 Error를 던진다 (부르는 쪽에서 복사본을 넘긴다). */

const log = (s, e) => {
  s.log = [...(s.log || []), e].slice(-40);
};
export const active = (s) => s.seats.filter((p) => (s.hands[p] || []).length > 0);
export function nextActive(s, p) {
  const n = s.seats.length, i = s.seats.indexOf(p);
  for (let k = 1; k <= n; k++) {
    const q = s.seats[(i + k) % n];
    if ((s.hands[q] || []).length > 0) return q;
  }
  return null;
}

// 새 판: order = 자리(계급) 순서, leader = 선, ranked = 지난 판 계급이 있는지
export function newRound(s, { order, leader, ranked, rnd }) {
  if (order.length < MIN_PLAYERS) throw new Error(`최소 ${MIN_PLAYERS}명이 있어야 해요.`);
  s.round = (s.round || 0) + 1;
  s.seats = [...order];
  s.ranked = !!ranked;
  s.leader = order.includes(leader) ? leader : order[0];
  s.dealt = { order: [...order], leader: s.leader, ranked: s.ranked }; // 다시 나누기용
  const li = order.indexOf(s.leader);
  s.hands = deal([...order.slice(li), ...order.slice(0, li)], rnd); // 선부터 한 장씩
  Object.assign(s, { table: null, lastBy: null, passes: 0, passed: {}, finished: [], tax: {}, recv: {}, revolt: null, revolted: null, results: null, turn: null, log: [] });
  log(s, { k: "start", r: s.round });
  if (s.ranked) {
    const two = order.find((p) => s.hands[p].filter((c) => c === JOKER).length === 2);
    if (two) {
      s.status = "revolt";
      s.revolt = two;
      return s;
    }
    return startTax(s);
  }
  return startPlay(s);
}

function startPlay(s) {
  s.status = "play";
  s.table = null; s.lastBy = null; s.passes = 0; s.passed = {};
  s.turn = s.leader;
  return s;
}

// 아랫사람이 가장 좋은 카드를 자동으로 바치고, 윗사람이 돌려줄 카드를 고르기를 기다린다
function startTax(s) {
  s.tax = {};
  for (const [f, t, k] of taxPairs(s.seats.length)) {
    const from = s.seats[f], to = s.seats[t];
    const cards = bestCards(s.hands[from], k);
    if (!cards.length) continue;
    s.hands[from] = take(s.hands[from], cards);
    s.hands[to].push(...cards);
    s.recv[to] = enc(cards);
    s.tax[to] = { n: cards.length, to: from };
    log(s, { k: "tax", p: from, q: to, n: cards.length });
  }
  if (!Object.keys(s.tax).length) return startPlay(s);
  s.status = "tax";
  return s;
}

export function revolt(s, pid, yes) {
  if (s.status !== "revolt" || s.revolt !== pid) throw new Error("지금은 혁명을 선언할 수 없어요.");
  s.revolt = null;
  if (!yes) {
    log(s, { k: "norevolt", p: pid });
    return startTax(s);
  }
  const big = pid === s.seats[s.seats.length - 1];
  if (big) {
    const kingLeads = s.leader === s.seats[0];
    s.seats.reverse();
    if (kingLeads) s.leader = s.seats[0];
  }
  s.revolted = big ? "big" : "small";
  log(s, { k: "revolt", p: pid, big });
  return startPlay(s);
}

export function give(s, pid, cards) {
  if (s.status !== "tax") throw new Error("지금은 카드를 돌려줄 때가 아니에요.");
  const t = s.tax?.[pid];
  if (!t) throw new Error("돌려줄 카드가 없어요.");
  if (cards.length !== t.n) throw new Error(`${t.n}장을 골라 주세요.`);
  const h = take(s.hands[pid], cards);
  if (!h) throw new Error("가지고 있지 않은 카드예요.");
  s.hands[pid] = h;
  s.hands[t.to].push(...cards);
  s.recv[t.to] = enc(cards);
  delete s.tax[pid];
  log(s, { k: "give", p: pid, q: t.to, n: cards.length });
  if (!Object.keys(s.tax).length) startPlay(s);
  return s;
}

export function play(s, pid, cards) {
  if (s.status !== "play") throw new Error("지금은 카드를 낼 수 없어요.");
  if (s.turn !== pid) throw new Error("내 차례가 아니에요.");
  const a = checkPlay(cards, s.table);
  if (a.err) throw new Error(a.err);
  const h = take(s.hands[pid], cards);
  if (!h) throw new Error("가지고 있지 않은 카드예요.");
  s.hands[pid] = h;
  if (s.recv?.[pid]) delete s.recv[pid]; // 처음 낼 때까지만 받은 카드에 NEW 표시
  s.table = { c: enc(cards), num: a.num, n: a.n, by: pid };
  s.lastBy = pid; s.passes = 0; s.passed = {};
  log(s, { k: "play", p: pid, c: enc(cards) });
  if (!h.length) {
    s.finished = [...(s.finished || []), pid];
    log(s, { k: "out", p: pid, i: s.finished.length });
  }
  if (active(s).length <= 1) return endRound(s);
  s.turn = nextActive(s, pid);
  return s;
}

export function pass(s, pid) {
  if (s.status !== "play") throw new Error("지금은 패스할 수 없어요.");
  if (s.turn !== pid) throw new Error("내 차례가 아니에요.");
  if (!s.table) throw new Error("새로 시작하는 차례에는 패스할 수 없어요. 아무 카드나 내 주세요.");
  s.passes = (s.passes || 0) + 1;
  s.passed = { ...(s.passed || {}), [pid]: true };
  log(s, { k: "pass", p: pid });
  const act = active(s);
  const others = act.filter((p) => p !== s.lastBy);
  if (s.passes >= others.length) {
    const lead = act.includes(s.lastBy) ? s.lastBy : nextActive(s, s.lastBy);
    s.table = null; s.passes = 0; s.passed = {};
    s.turn = lead;
    log(s, { k: "clear", p: lead });
  } else {
    s.turn = nextActive(s, pid);
  }
  return s;
}

function endRound(s) {
  const left = active(s);
  if (left.length) {
    s.finished = [...(s.finished || []), left[0]];
    log(s, { k: "last", p: left[0] });
  }
  s.results = [...s.finished];
  s.history = [...(s.history || []), { r: s.round, order: s.results, rv: s.revolted || null }];
  s.status = "roundEnd";
  s.turn = null;
  return s;
}

// 응답이 없는 사람 대신 진행 (관리자용): 혁명 안 함 / 가장 나쁜 카드 돌려주기 / 패스 또는 가장 큰 카드 1장
export function forceStep(s) {
  if (s.status === "revolt") return revolt(s, s.revolt, false);
  if (s.status === "tax") {
    const pid = Object.keys(s.tax)[0];
    return give(s, pid, worstCards(s.hands[pid], s.tax[pid].n));
  }
  if (s.status === "play") {
    if (s.table) return pass(s, s.turn);
    return play(s, s.turn, worstCards(s.hands[s.turn], 1));
  }
  throw new Error("대신 진행할 차례가 없어요.");
}

// 참가자 모두에게 보여도 되는 부분 (손에 든 카드와 받은 카드는 뺀다)
export function publicOf(s) {
  const { hands, recv, ...pub } = s;
  pub.counts = Object.fromEntries((s.seats || []).map((p) => [p, (hands?.[p] || []).length]));
  return pub;
}
