// 마피아 게임 규칙 (Firebase와 상관없는 순수 함수만 모아 둔다)
// 관리자 페이지가 사회자 역할을 하며 이 함수들로 게임을 진행하고, 참가자 페이지는 화면을 그리는 데 쓴다.
//
// 진행: 밤(night) → 낮 토론(day) → 투표(vote) → 최후 변론(defense) → 찬반 투표(judge) → 결과(dusk) → 다음 밤 …
// 마피아를 모두 찾아내면 시민 팀 승리, 살아 있는 마피아 수가 나머지와 같거나 많아지면 마피아 승리.

export const MIN_PLAYERS = 4;
export const MAX_PLAYERS = 16;

export const ROLES = {
  mafia: { k: "mafia", name: "마피아", e: "🔪", team: "mafia",
    desc: "밤마다 마피아끼리 한 명을 골라 제거해요. 살아 있는 마피아 수가 나머지 사람 수와 같아지면 이겨요." },
  police: { k: "police", name: "경찰", e: "🚓", team: "citizen",
    desc: "밤마다 한 명을 조사해서 마피아인지 아닌지 알아내요. 결과는 나만 볼 수 있어요." },
  doctor: { k: "doctor", name: "의사", e: "💉", team: "citizen",
    desc: "밤마다 한 명을 골라 마피아의 공격에서 지켜요. 나 자신도 고를 수 있어요." },
  soldier: { k: "soldier", name: "군인", e: "🪖", team: "citizen",
    desc: "마피아의 공격을 한 번 버틸 수 있어요. 두 번째 공격에는 죽어요." },
  citizen: { k: "citizen", name: "시민", e: "🙂", team: "citizen",
    desc: "특별한 능력은 없어요. 낮 토론과 투표로 마피아를 찾아내세요." },
};
// 사람 수를 직접 정하는 직업 (시민은 남는 자리를 채운다)
export const SPECIALS = ["mafia", "police", "doctor", "soldier"];
export const SKIP = "-"; // 투표 기권

export const maxMafia = (n) => Math.max(1, Math.ceil(n / 2) - 1); // 마피아는 시민 팀보다 적어야 한다
export const maxOf = (role, n) => (role === "mafia" ? maxMafia(n) : 1);

// 인원수에 맞춘 추천 직업 구성
export function recommend(n) {
  const mafia = n <= 5 ? 1 : n <= 8 ? 2 : n <= 11 ? 3 : n <= 15 ? 4 : 5;
  return { mafia, police: 1, doctor: 1, soldier: n >= 8 ? 1 : 0 };
}
export const citizensOf = (comp, n) => n - SPECIALS.reduce((a, r) => a + (comp?.[r] || 0), 0);
export const sameComp = (a, b) => SPECIALS.every((r) => (a?.[r] || 0) === (b?.[r] || 0));

// 직업 구성이 n명에게 맞는지: 문제가 있으면 설명, 괜찮으면 ""
export function compError(comp, n) {
  if (n < MIN_PLAYERS) return `최소 ${MIN_PLAYERS}명이 있어야 해요.`;
  if (n > MAX_PLAYERS) return `최대 ${MAX_PLAYERS}명까지 할 수 있어요.`;
  if ((comp.mafia || 0) < 1) return "마피아가 1명 이상 있어야 해요.";
  if (comp.mafia > maxMafia(n)) return `${n}명이면 마피아는 ${maxMafia(n)}명까지 넣을 수 있어요.`;
  if (citizensOf(comp, n) < 0) return "직업 수가 사람 수보다 많아요.";
  return "";
}

// 직업 구성을 한 줄로: "🔪 마피아 2 · 🚓 경찰 1 · 🙂 시민 3"
export function compText(comp, n) {
  const list = [...SPECIALS.map((r) => [r, comp?.[r] || 0]), ["citizen", Math.max(0, citizensOf(comp, n))]];
  return list.filter(([, c]) => c > 0).map(([r, c]) => `${ROLES[r].e} ${ROLES[r].name} ${c}`).join(" · ");
}

export function shuffle(arr, rnd = Math.random) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function assignRoles(ids, comp, rnd = Math.random) {
  const bag = [];
  for (const r of SPECIALS) for (let i = 0; i < (comp[r] || 0); i++) bag.push(r);
  while (bag.length < ids.length) bag.push("citizen");
  const mixed = shuffle(bag, rnd);
  return Object.fromEntries(ids.map((p, i) => [p, mixed[i]]));
}

/* ── 상태 도우미 ── */
export const aliveIds = (s) => (s.seats || []).filter((p) => s.alive?.[p]);
export const isMafia = (s, p) => s.roles?.[p] === "mafia";
export const phaseKey = (s) => `${s.gameId}:${s.day}:${s.status}`;
const addLog = (s, e) => { s.log = [...(s.log || []), e].slice(-60); };

// 지금 단계에서 골라야 하는 사람
export function voters(s) {
  if (s.status === "night" || s.status === "vote") return aliveIds(s);
  if (s.status === "judge") return aliveIds(s).filter((p) => p !== s.accused);
  return [];
}

// p가 지금 고를 수 있는 대상
export function targetsFor(s, p) {
  const alive = aliveIds(s);
  if (s.status === "night") {
    const r = s.roles?.[p];
    if (r === "mafia") return alive.filter((q) => !isMafia(s, q));
    if (r === "doctor") return alive;
    return alive.filter((q) => q !== p);
  }
  if (s.status === "vote") return [...alive.filter((q) => q !== p), SKIP];
  if (s.status === "judge") return ["y", "n"];
  return [];
}

// 참가자의 선택을 기록한다 (같은 단계 안에서는 몇 번이든 바꿀 수 있다)
export function record(s, p, t) {
  if (!voters(s).includes(p)) throw new Error(s.alive?.[p] === false ? "죽은 사람은 고를 수 없어요." : "지금은 고를 수 없어요.");
  if (!targetsFor(s, p).includes(t)) throw new Error("고를 수 없는 사람이에요.");
  s.picks = { ...(s.picks || {}), [p]: t };
}

// 살아 있는 마피아가 고른 대상 목록
const mafiaPicks = (s) => aliveIds(s).filter((p) => isMafia(s, p)).map((p) => s.picks?.[p]).filter((t) => t && s.alive?.[t] && !isMafia(s, t));

// 모두 골랐는지. 밤에는 마피아끼리 같은 사람을 골라야 일찍 끝난다
export function ready(s) {
  const vs = voters(s);
  if (!vs.length || !vs.every((p) => s.picks?.[p] !== undefined)) return false;
  if (s.status === "night") {
    const mp = aliveIds(s).filter((p) => isMafia(s, p)).map((p) => s.picks?.[p]);
    return mp.every((t) => t === mp[0]);
  }
  return true;
}

export function winnerOf(s) {
  const alive = aliveIds(s);
  const m = alive.filter((p) => isMafia(s, p)).length;
  if (m === 0) return "citizen";
  if (m >= alive.length - m) return "mafia";
  return null;
}

function kill(s, p) {
  s.alive = { ...s.alive, [p]: false };
  if (s.opts?.reveal) s.revealed = { ...(s.revealed || {}), [p]: s.roles[p] };
}

// 승부가 났으면 끝내고 true
function checkEnd(s) {
  const w = winnerOf(s);
  if (!w) return false;
  s.winner = w;
  s.status = "end";
  s.revealed = { ...s.roles };
  s.picks = {};
  addLog(s, { k: "win", w });
  return true;
}

/* ── 게임 시작 ── */
export function startGame(s, ids, comp, rnd = Math.random) {
  s.seats = [...ids];
  s.roles = assignRoles(ids, comp, rnd);
  s.comp = { ...comp };
  s.alive = Object.fromEntries(ids.map((p) => [p, true]));
  s.shield = Object.fromEntries(ids.filter((p) => s.roles[p] === "soldier").map((p) => [p, true]));
  s.checks = {};
  s.picks = {};
  s.revealed = {};
  s.news = [];
  s.tally = null; s.accused = null; s.judge = null; s.executed = null; s.winner = null;
  s.day = 1;
  s.status = "night";
  s.log = [{ k: "start", n: ids.length }, { k: "night", d: 1 }];
}

/* ── 단계 넘기기 (모두 골랐을 때 · 시간이 다 됐을 때 · 사회자가 넘길 때) ── */
export function advance(s, rnd = Math.random) {
  switch (s.status) {
    case "night": return resolveNight(s, rnd);
    case "day": s.status = "vote"; s.picks = {}; s.tally = null; return;
    case "vote": return resolveVote(s, rnd);
    case "defense": s.status = "judge"; s.picks = {}; return;
    case "judge": return resolveJudge(s);
    case "dusk":
      s.day += 1; s.status = "night"; s.picks = {};
      s.tally = null; s.accused = null; s.judge = null; s.executed = null;
      addLog(s, { k: "night", d: s.day });
      return;
    default: throw new Error("지금은 넘길 단계가 없어요.");
  }
}

function resolveNight(s, rnd) {
  // 마피아: 가장 많이 고른 사람, 같으면 그중 무작위
  const cnt = {};
  for (const t of mafiaPicks(s)) cnt[t] = (cnt[t] || 0) + 1;
  const top = Math.max(0, ...Object.values(cnt));
  const tied = Object.keys(cnt).filter((t) => cnt[t] === top);
  const target = tied.length ? tied[Math.floor(rnd() * tied.length)] : null;

  const alive = aliveIds(s);
  const saved = new Set(alive.filter((p) => s.roles[p] === "doctor").map((p) => s.picks?.[p]).filter(Boolean));
  // 경찰 조사 결과 (경찰 본인에게만 보인다)
  for (const p of alive.filter((q) => s.roles[q] === "police")) {
    const t = s.picks?.[p];
    if (t && t !== p) s.checks = { ...s.checks, [p]: [...(s.checks?.[p] || []), { d: s.day, t, m: isMafia(s, t) }] };
  }

  const news = [];
  if (target) {
    if (saved.has(target)) news.push({ k: "saved", p: target });
    else if (s.shield?.[target]) { s.shield = { ...s.shield, [target]: false }; news.push({ k: "shield", p: target }); }
    else { kill(s, target); news.push({ k: "kill", p: target, r: s.opts?.reveal ? s.roles[target] : undefined }); }
  } else news.push({ k: "quiet" });

  s.news = news;
  news.forEach((e) => addLog(s, { ...e, d: s.day }));
  s.picks = {};
  s.status = "day";
  checkEnd(s);
}

function resolveVote(s) {
  const cnt = {};
  for (const p of voters(s)) {
    const t = s.picks?.[p];
    if (t !== undefined) cnt[t] = (cnt[t] || 0) + 1;
  }
  s.tally = cnt;
  s.picks = {};
  const skip = cnt[SKIP] || 0;
  const people = Object.entries(cnt).filter(([t]) => t !== SKIP && s.alive?.[t]);
  const top = Math.max(0, ...people.map(([, c]) => c));
  const tied = people.filter(([, c]) => c === top);
  if (!top || tied.length > 1 || skip >= top) {
    s.accused = null; s.executed = null; s.status = "dusk";
    addLog(s, { k: "novote", tie: tied.length > 1 && top > skip });
    return;
  }
  s.accused = tied[0][0];
  addLog(s, { k: "accuse", p: s.accused, n: top });
  if (s.opts?.trial === false) return execute(s, s.accused);
  s.status = "defense";
}

function resolveJudge(s) {
  let y = 0, n = 0;
  for (const p of voters(s)) {
    if (s.picks?.[p] === "y") y++;
    else if (s.picks?.[p] === "n") n++;
  }
  s.judge = { y, n };
  s.picks = {};
  if (y > n) return execute(s, s.accused);
  s.executed = null;
  s.status = "dusk";
  addLog(s, { k: "spared", p: s.accused, y, n });
}

function execute(s, p) {
  kill(s, p);
  s.executed = p;
  s.status = "dusk";
  addLog(s, { k: "exec", p, r: s.opts?.reveal ? s.roles[p] : undefined, y: s.judge?.y, n: s.judge?.n });
  checkEnd(s);
}

// 사회자가 한 명을 탈락시킨다 (나간 사람 등)
export function removePlayer(s, p) {
  if (!s.alive?.[p]) return;
  kill(s, p);
  if (s.picks) { const { [p]: _, ...rest } = s.picks; s.picks = rest; }
  addLog(s, { k: "out", p, r: s.opts?.reveal ? s.roles[p] : undefined });
  if (checkEnd(s)) return;
  if ((s.status === "defense" || s.status === "judge") && s.accused === p) {
    s.executed = null; s.status = "dusk";
  }
}

/* ── 데이터베이스에 올릴 것 ── */
// 공개 상태: 직업 · 선택 · 경찰 조사 결과 · 군인 방패는 빼고 올린다
export function publicOf(s) {
  const { roles, shield, checks, picks, ...pub } = s;
  const vs = voters(s);
  pub.need = vs.length;
  pub.cnt = vs.filter((p) => picks?.[p] !== undefined).length;
  // 낮 투표는 누가 투표를 마쳤는지만 보여 준다 (누구에게 했는지는 숨김). 밤에는 숫자만.
  pub.done = s.status === "vote" || s.status === "judge" ? vs.filter((p) => picks?.[p] !== undefined) : [];
  pub.ph = phaseKey(s);
  return pub;
}

// 참가자 한 명에게만 보내는 비밀 정보
export function privateOf(s, p) {
  const role = s.roles?.[p];
  if (!role) return null;
  const out = { g: s.gameId, role, my: s.picks?.[p] ?? null, ph: phaseKey(s) };
  if (role === "mafia") {
    out.mates = (s.seats || []).filter((q) => q !== p && isMafia(s, q));
    if (s.status === "night") out.mp = Object.fromEntries(out.mates.filter((q) => s.alive?.[q] && s.picks?.[q]).map((q) => [q, s.picks[q]]));
  }
  if (role === "police") out.checks = s.checks?.[p] || [];
  if (role === "soldier") out.shield = !!s.shield?.[p];
  return out;
}
