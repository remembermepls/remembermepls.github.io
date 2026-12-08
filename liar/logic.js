// 라이어 찾기 규칙 (Firebase와 상관없는 순수 함수만 모아 둔다)
// 진행자 페이지가 진행을 맡아 이 함수들로 상태를 바꾸고, 참가자 페이지는 화면을 그리는 데 쓴다.
//
// 진행: 제시어 확인(word) → 차례대로 설명(talk) → 자유 토론(discuss) → 투표(vote) → (라이어가 지목되면) 정답 맞히기(guess) → 결과(end)
// 라이어 한 명만 제시어를 모르고 카테고리만 알아요. 바보 모드에서는 라이어도 같은 카테고리의 다른 단어를 받아서 자기가 라이어인 줄 몰라요.

export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 16;
export const HINT_MAX = 40;
export const CHOICES = 12; // 라이어가 고르는 보기 수
export const PRIVATE_KEYS = ["liar", "word", "fake", "picks", "pool", "recent"]; // 공개 상태에 올리지 않는 것
export const PLAYING = ["word", "talk", "discuss", "vote", "guess"];
export const playing = (st) => PLAYING.includes(st);
export const phaseKey = (s) => `${s.gameId}:${s.step || 0}`;

// 점수: 시민 승리면 라이어가 아닌 사람 모두 +1, 라이어가 안 잡히면 라이어 +3, 잡혔지만 제시어를 맞히면 라이어 +2
export const POINTS = { citizen: 1, escape: 3, wrong: 3, guessed: 2 };

const addLog = (s, e) => { s.log = [...(s.log || []), e].slice(-60); };
const norm = (w) => String(w || "").replace(/\s+/g, "").toLowerCase();
export const cleanHint = (t) => String(t ?? "").replace(/\s+/g, " ").trim();

export function shuffle(arr, rnd = Math.random) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// 이 사람이 받은 단어 (기본 모드의 라이어는 없음)
export function wordOf(s, p) {
  if (p !== s.liar) return s.word;
  return s.opts?.mode === "fool" ? s.fake : null;
}

/* ── 판 시작 ──
   bank: { k, name, e, words } 제시어를 뽑을 카테고리 */
export function startRound(s, ids, bank, rnd = Math.random) {
  if (ids.length < MIN_PLAYERS) throw new Error(`최소 ${MIN_PLAYERS}명이 있어야 해요.`);
  const words = [...new Set((bank.words || []).map(cleanHint).filter(Boolean))];
  if (words.length < 4) throw new Error("카테고리에 단어가 4개 이상 있어야 해요.");
  const recent = new Set(s.recent || []);
  const fresh = words.filter((w) => !recent.has(w));
  const word = (fresh.length ? fresh : words)[Math.floor(rnd() * (fresh.length || words.length))];
  const others = words.filter((w) => w !== word);
  const fake = others[Math.floor(rnd() * others.length)];

  s.seats = [...ids];
  s.round = (s.round || 0) + 1;
  s.step = (s.step || 0) + 1;
  s.cat = { k: bank.k, name: bank.name, e: bank.e || "🗂️" };
  s.word = word;
  s.fake = s.opts?.mode === "fool" ? fake : null;
  s.liar = ids[Math.floor(rnd() * ids.length)];
  s.pool = shuffle([word, ...shuffle(others, rnd).slice(0, CHOICES - 1)], rnd);
  s.recent = [...(s.recent || []), word].slice(-60);

  // 설명 순서: 무작위로 한 명부터 시작해 자리 순서대로, 정한 바퀴 수만큼
  const start = Math.floor(rnd() * ids.length);
  const order = [...ids.slice(start), ...ids.slice(0, start)];
  const laps = Math.max(1, Math.min(3, Number(s.opts?.laps) || 1));
  s.queue = Array.from({ length: laps }, () => order).flat();
  s.order = order;

  s.hints = [];
  s.picks = {};
  s.tally = null; s.cands = null; s.revoted = false; s.accused = null;
  s.choices = null; s.result = null; s.winner = null; s.outcome = null; s.gain = null;
  s.status = "word";
  addLog(s, { k: "start", r: s.round, n: ids.length, c: s.cat.name });
}

/* ── 상태 도우미 ── */
export const speakerOf = (s) => (s.status === "talk" ? (s.queue || [])[0] || null : null);

// 지금 단계에서 골라야 하는 사람
export function voters(s) {
  switch (s.status) {
    case "word": case "vote": return [...(s.seats || [])];
    case "talk": return speakerOf(s) ? [speakerOf(s)] : [];
    case "guess": return s.accused ? [s.accused] : [];
    default: return [];
  }
}

// 투표에서 p가 고를 수 있는 사람
export const voteTargets = (s, p) => (s.cands || s.seats || []).filter((q) => q !== p);

// 참가자가 보낸 것을 기록한다 (같은 단계 안에서는 바꿀 수 있다)
export function record(s, p, t) {
  if (!voters(s).includes(p)) {
    if (s.status === "talk") throw new Error("지금은 내 차례가 아니에요.");
    throw new Error("지금은 고를 수 없어요.");
  }
  if (s.status === "word") {
    if (t !== "ok") throw new Error("잘못된 선택이에요.");
  } else if (s.status === "talk") {
    if (s.opts?.typed === false) {
      if (t !== "done") throw new Error("잘못된 선택이에요.");
    } else {
      t = cleanHint(t);
      if (!t) throw new Error("설명을 입력해 주세요.");
      if (t.length > HINT_MAX) throw new Error(`설명은 ${HINT_MAX}자까지 쓸 수 있어요.`);
      const w = wordOf(s, p);
      if (w && norm(t).includes(norm(w))) throw new Error("제시어를 그대로 쓰면 안 돼요!");
    }
  } else if (s.status === "vote") {
    if (!voteTargets(s, p).includes(t)) throw new Error("고를 수 없는 사람이에요.");
  } else if (s.status === "guess") {
    if (!(s.choices || []).includes(t)) throw new Error("보기에 없는 단어예요.");
  }
  s.picks = { ...(s.picks || {}), [p]: t };
}

// 다음 단계로 넘어갈 준비가 됐는지 (모두 골랐는지)
export function ready(s) {
  const vs = voters(s);
  return vs.length > 0 && vs.every((p) => s.picks?.[p] !== undefined);
}

/* ── 단계 넘기기 (모두 골랐을 때 · 시간이 다 됐을 때 · 진행자가 넘길 때) ── */
export function advance(s, rnd = Math.random) {
  s.step = (s.step || 0) + 1;
  switch (s.status) {
    case "word":
      s.status = "talk"; s.picks = {};
      if (!(s.queue || []).length) s.status = "discuss";
      return;
    case "talk": {
      const p = speakerOf(s);
      if (p) {
        const t = s.picks?.[p];
        s.hints = [...(s.hints || []), t === undefined ? { p, x: 1 } : { p, t: s.opts?.typed === false ? "" : t }];
        s.queue = (s.queue || []).slice(1);
      }
      s.picks = {};
      if (!(s.queue || []).length) s.status = "discuss";
      return;
    }
    case "discuss": s.status = "vote"; s.picks = {}; s.tally = null; s.cands = null; s.revoted = false; return;
    case "vote": return resolveVote(s);
    case "guess": return resolveGuess(s);
    default: throw new Error("지금은 넘길 단계가 없어요.");
  }
}

function resolveVote(s) {
  const cnt = {};
  for (const p of s.seats || []) {
    const t = s.picks?.[p];
    if (t !== undefined && (s.seats || []).includes(t)) cnt[t] = (cnt[t] || 0) + 1;
  }
  s.tally = cnt;
  s.picks = {};
  const top = Math.max(0, ...Object.values(cnt));
  const tied = Object.keys(cnt).filter((t) => cnt[t] === top);
  if (!top) { addLog(s, { k: "novote" }); return finish(s, "escape"); }
  if (tied.length > 1) {
    if (!s.revoted) { // 동점이면 동점자끼리 한 번 더 투표
      s.revoted = true; s.cands = tied; s.status = "vote";
      addLog(s, { k: "tie", ps: tied });
      return;
    }
    addLog(s, { k: "tie2", ps: tied });
    return finish(s, "escape");
  }
  s.accused = tied[0];
  addLog(s, { k: "accuse", p: s.accused, n: top });
  if (s.accused !== s.liar) return finish(s, "wrong");
  s.status = "guess";
  s.choices = [...(s.pool || [])];
}

function resolveGuess(s) {
  const g = s.picks?.[s.liar];
  s.picks = {};
  finish(s, g !== undefined && g === s.word ? "guessed" : "caught", g);
}

// 판을 끝낸다. outcome: caught(시민 승) · guessed(라이어가 맞힘) · wrong(엉뚱한 사람 지목) · escape(지목 실패) · void(무효)
function finish(s, outcome, guess = null) {
  s.status = "end";
  s.outcome = outcome;
  s.winner = outcome === "void" ? null : outcome === "caught" ? "citizen" : "liar";
  s.result = { liar: s.liar, word: s.word, fake: s.fake || null, guess: guess ?? null, choices: s.choices || null };
  s.cands = null;
  const gain = {};
  if (outcome === "caught") for (const p of s.seats || []) { if (p !== s.liar) gain[p] = POINTS.citizen; }
  else if (outcome !== "void") gain[s.liar] = POINTS[outcome];
  s.gain = gain;
  s.scores = { ...(s.scores || {}) };
  for (const [p, n] of Object.entries(gain)) s.scores[p] = (s.scores[p] || 0) + n;
  addLog(s, { k: "end", o: outcome, p: s.liar, w: s.word, g: guess ?? undefined });
}

// 진행자가 한 명을 뺀다 (나간 사람 등)
export function removePlayer(s, p) {
  if (!playing(s.status) || !(s.seats || []).includes(p)) return;
  addLog(s, { k: "out", p });
  if (p === s.liar) return finish(s, "void");
  s.seats = s.seats.filter((q) => q !== p);
  if (s.picks) { const { [p]: _, ...rest } = s.picks; s.picks = rest; }
  const wasSpeaker = speakerOf(s) === p;
  s.queue = (s.queue || []).filter((q) => q !== p);
  if (s.cands) s.cands = s.cands.filter((q) => q !== p);
  if (s.seats.length < MIN_PLAYERS) return finish(s, "void");
  if (s.status === "vote" && s.cands && s.cands.length < 2) s.cands = null;
  if (s.status === "talk" && wasSpeaker) s.step = (s.step || 0) + 1;
  if (s.status === "talk" && !s.queue.length) { s.status = "discuss"; s.picks = {}; }
}

/* ── 데이터베이스에 올릴 것 ── */
// 공개 상태: 라이어 · 제시어 · 고른 것은 빼고 올린다 (끝나면 result로 공개)
export function publicOf(s) {
  const pub = { ...s };
  for (const k of PRIVATE_KEYS) delete pub[k];
  const vs = voters(s);
  pub.need = vs.length;
  pub.cnt = vs.filter((p) => s.picks?.[p] !== undefined).length;
  pub.done = s.status === "word" || s.status === "vote" ? vs.filter((p) => s.picks?.[p] !== undefined) : [];
  pub.speaker = speakerOf(s);
  pub.ph = phaseKey(s);
  return pub;
}

// 참가자 한 명에게만 보내는 비밀 정보. 바보 모드의 라이어는 시민과 똑같은 모양으로 받는다.
export function privateOf(s, p) {
  if (!s.word || !(s.seats || []).includes(p)) return null;
  const out = { g: s.gameId, ph: phaseKey(s), my: s.picks?.[p] ?? null, word: wordOf(s, p) };
  if (p === s.liar && s.opts?.mode !== "fool") out.liar = true;
  return out;
}
