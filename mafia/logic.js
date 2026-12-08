// 마피아 게임 규칙 (Firebase와 상관없는 순수 함수만 모아 둔다)
// 관리자 페이지가 사회자 역할을 하며 이 함수들로 게임을 진행하고, 참가자 페이지는 화면을 그리는 데 쓴다.
//
// 진행: 밤(night) → 낮 토론(day) → 투표(vote) → 최후 변론(defense) → 찬반 투표(judge) → 결과(dusk) → 다음 밤 …
// 🔪 마피아가 모두 죽으면 시민 팀 승리, 살아 있는 마피아 팀(마피아 + 스파이)이 나머지와 같거나 많아지면 마피아 팀 승리.

export const MIN_PLAYERS = 4;
export const MAX_PLAYERS = 16;

// min: 이 직업을 넣을 수 있는 최소 인원 · step: 한 번에 늘고 주는 수 (연인은 둘이 한 쌍)
export const ROLES = {
  mafia: { k: "mafia", name: "마피아", e: "🔪", team: "mafia", min: 4,
    desc: "밤마다 마피아끼리 한 명을 골라 제거해요. 마피아 팀이 나머지 사람 수와 같아지면 이겨요." },
  spy: { k: "spy", name: "스파이", e: "🕵️", team: "mafia", min: 9,
    desc: "마피아 팀이에요. 밤마다 한 명을 골라 직업을 알아내요. 사람을 죽일 수는 없고, 경찰이 조사하면 마피아가 아니라고 나와요." },
  police: { k: "police", name: "경찰", e: "🚓", team: "citizen", min: 4,
    desc: "밤마다 한 명을 조사해서 마피아인지 아닌지 알아내요. 결과는 나만 볼 수 있어요." },
  doctor: { k: "doctor", name: "의사", e: "💉", team: "citizen", min: 4,
    desc: "밤마다 한 명을 골라 마피아의 공격에서 지켜요. 나 자신도 고를 수 있어요." },
  soldier: { k: "soldier", name: "군인", e: "🪖", team: "citizen", min: 6,
    desc: "마피아의 공격을 한 번 버틸 수 있어요. 두 번째 공격에는 죽어요." },
  medium: { k: "medium", name: "영매", e: "👻", team: "citizen", min: 8,
    desc: "밤마다 죽은 사람 한 명을 골라 그 사람의 직업을 알아내요." },
  politician: { k: "politician", name: "정치인", e: "🎩", team: "citizen", min: 7,
    desc: "투표로는 처형되지 않아요. 낮 투표와 찬반 투표에서 내 표는 2표로 세요." },
  reporter: { k: "reporter", name: "기자", e: "📰", team: "citizen", min: 8,
    desc: "게임 중 한 번, 밤에 한 명을 취재해요. 다음 날 아침 그 사람의 직업이 모두에게 공개돼요." },
  lover: { k: "lover", name: "연인", e: "💞", team: "citizen", min: 10, step: 2,
    desc: "두 사람이 한 쌍이에요. 서로 누가 연인인지 알고, 한 명이 마피아에게 공격당하면 다른 연인이 대신 죽어요." },
  citizen: { k: "citizen", name: "시민", e: "🙂", team: "citizen", min: 4,
    desc: "특별한 능력은 없어요. 낮 토론과 투표로 마피아를 찾아내세요." },
};
// 사람 수를 직접 정하는 직업 (시민은 남는 자리를 채운다)
export const SPECIALS = ["mafia", "spy", "police", "doctor", "soldier", "medium", "politician", "reporter", "lover"];
export const SKIP = "-"; // 투표 기권 · 기자가 이번 밤 쉬기
export const PRIVATE_KEYS = ["roles", "shield", "checks", "picks", "used"]; // 공개 상태에 올리지 않는 것

export const teamOf = (r) => ROLES[r]?.team || "citizen";
const teamSize = (comp) => (comp?.mafia || 0) + (comp?.spy || 0);
export const maxTeam = (n) => Math.max(1, Math.ceil(n / 2) - 1); // 마피아 팀은 시민 팀보다 적어야 한다
export const maxOf = (role, n) => (n < ROLES[role].min ? 0 : role === "mafia" ? maxTeam(n) : role === "lover" ? 2 : 1);
export const stepOf = (role) => ROLES[role].step || 1;

// 인원수에 맞춘 추천 직업 구성
export function recommend(n) {
  const team = n <= 5 ? 1 : n <= 8 ? 2 : n <= 11 ? 3 : n <= 15 ? 4 : 5;
  const spy = n >= 12 ? 1 : 0;
  return {
    mafia: team - spy, spy, police: 1, doctor: 1,
    soldier: n >= 8 ? 1 : 0, medium: n >= 9 ? 1 : 0, politician: n >= 10 ? 1 : 0,
    reporter: n >= 11 ? 1 : 0, lover: n >= 14 ? 2 : 0,
  };
}
export const citizensOf = (comp, n) => n - SPECIALS.reduce((a, r) => a + (comp?.[r] || 0), 0);
export const sameComp = (a, b) => SPECIALS.every((r) => (a?.[r] || 0) === (b?.[r] || 0));

// 받침에 따라 은/는: "마피아는", "영매는", "군인은"
const eun = (w) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && c % 28 ? "은" : "는"); };

// 직업 구성이 n명에게 맞는지: 문제가 있으면 설명, 괜찮으면 ""
export function compError(comp, n) {
  if (n < MIN_PLAYERS) return `최소 ${MIN_PLAYERS}명이 있어야 해요.`;
  if (n > MAX_PLAYERS) return `최대 ${MAX_PLAYERS}명까지 할 수 있어요.`;
  if ((comp.mafia || 0) < 1) return "마피아가 1명 이상 있어야 해요.";
  for (const r of SPECIALS) {
    const c = comp[r] || 0;
    if (c && n < ROLES[r].min) return `${eun(ROLES[r].name)} ${ROLES[r].min}명부터 넣을 수 있어요.`;
    if (c > maxOf(r, n)) return `${n}명이면 ${eun(ROLES[r].name)} ${maxOf(r, n)}명까지 넣을 수 있어요.`;
  }
  if (comp.lover && comp.lover !== 2) return "연인은 두 명이 한 쌍이에요.";
  if (teamSize(comp) > maxTeam(n)) return `${n}명이면 마피아 팀(마피아 + 스파이)은 ${maxTeam(n)}명까지예요.`;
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
export const deadIds = (s) => (s.seats || []).filter((p) => !s.alive?.[p]);
export const isMafia = (s, p) => s.roles?.[p] === "mafia";
export const isTeamMafia = (s, p) => teamOf(s.roles?.[p]) === "mafia";
export const partnerOf = (s, p) => (s.roles?.[p] === "lover" ? (s.seats || []).find((q) => q !== p && s.roles[q] === "lover") || null : null);
export const phaseKey = (s) => `${s.gameId}:${s.day}:${s.status}`;
const weight = (s, p) => (s.roles?.[p] === "politician" ? 2 : 1);
const addLog = (s, e) => { s.log = [...(s.log || []), e].slice(-60); };

// 지금 단계에서 골라야 하는 사람
export function voters(s) {
  if (s.status === "night" || s.status === "vote") return aliveIds(s);
  if (s.status === "judge") return aliveIds(s).filter((p) => p !== s.accused);
  return [];
}

// 밤에 p가 고르는 것이 실제로 쓰이는지 (아니면 티가 나지 않게 고르는 척만 한다)
export function nightUse(s, p) {
  const r = s.roles?.[p];
  if (r === "mafia") return "kill";
  if (r === "spy") return "spy";
  if (r === "police") return "check";
  if (r === "doctor") return "save";
  if (r === "reporter" && !s.used?.[p]) return "report";
  if (r === "medium" && deadIds(s).length) return "medium";
  return "none";
}

// p가 지금 고를 수 있는 대상
export function targetsFor(s, p) {
  const alive = aliveIds(s);
  if (s.status === "night") {
    const use = nightUse(s, p);
    if (use === "kill" || use === "spy") return alive.filter((q) => !isTeamMafia(s, q));
    if (use === "save") return alive;
    if (use === "medium") return deadIds(s);
    if (use === "report") return [...alive.filter((q) => q !== p), SKIP];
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
const mafiaPicks = (s) => aliveIds(s).filter((p) => isMafia(s, p)).map((p) => s.picks?.[p]).filter((t) => t && s.alive?.[t] && !isTeamMafia(s, t));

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
  if (!alive.some((p) => isMafia(s, p))) return "citizen";
  const team = alive.filter((p) => isTeamMafia(s, p)).length;
  if (team >= alive.length - team) return "mafia";
  return null;
}

function kill(s, p) {
  s.alive = { ...s.alive, [p]: false };
  if (s.opts?.reveal) s.revealed = { ...(s.revealed || {}), [p]: s.roles[p] };
}
const reveal = (s, p) => { s.revealed = { ...(s.revealed || {}), [p]: s.roles[p] }; };
const addCheck = (s, p, c) => { s.checks = { ...s.checks, [p]: [...(s.checks?.[p] || []), c] }; };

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
  s.used = {};
  s.picks = {};
  s.revealed = {};
  s.news = [];
  s.tally = null; s.accused = null; s.judge = null; s.executed = null; s.immune = null; s.winner = null;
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
      s.tally = null; s.accused = null; s.judge = null; s.executed = null; s.immune = null;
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
  const pickOf = (p) => s.picks?.[p];
  const saved = new Set(alive.filter((p) => nightUse(s, p) === "save").map(pickOf).filter(Boolean));
  let report = null;
  // 조사 결과 (본인에게만 보인다): 경찰은 마피아인지, 스파이와 영매는 직업을 알아낸다
  for (const p of alive) {
    const t = pickOf(p), use = nightUse(s, p);
    if (!t || t === SKIP) continue;
    if (use === "check") addCheck(s, p, { d: s.day, t, m: isMafia(s, t) });
    if (use === "spy" || use === "medium") addCheck(s, p, { d: s.day, t, r: s.roles[t] });
    if (use === "report") { s.used = { ...s.used, [p]: true }; report = t; }
  }

  const news = [];
  if (target) {
    if (saved.has(target)) news.push({ k: "saved", p: target });
    else if (s.shield?.[target]) { s.shield = { ...s.shield, [target]: false }; news.push({ k: "shield", p: target }); }
    else {
      const mate = partnerOf(s, target);
      const victim = mate && s.alive?.[mate] ? mate : target;
      kill(s, victim);
      news.push(victim === target
        ? { k: "kill", p: target, r: s.opts?.reveal ? s.roles[target] : undefined }
        : { k: "lover", p: victim, q: target, r: s.opts?.reveal ? s.roles[victim] : undefined });
    }
  } else news.push({ k: "quiet" });
  if (report) { reveal(s, report); news.push({ k: "report", p: report, r: s.roles[report] }); }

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
    if (t !== undefined) cnt[t] = (cnt[t] || 0) + weight(s, p);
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
    if (s.picks?.[p] === "y") y += weight(s, p);
    else if (s.picks?.[p] === "n") n += weight(s, p);
  }
  s.judge = { y, n };
  s.picks = {};
  if (y > n) return execute(s, s.accused);
  s.executed = null;
  s.status = "dusk";
  addLog(s, { k: "spared", p: s.accused, y, n });
}

function execute(s, p) {
  s.status = "dusk";
  if (s.roles[p] === "politician") { // 정치인은 투표로 처형되지 않는다 (대신 정체가 드러난다)
    reveal(s, p);
    s.executed = null; s.immune = p;
    addLog(s, { k: "immune", p, y: s.judge?.y, n: s.judge?.n });
    return;
  }
  kill(s, p);
  s.executed = p;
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
// 공개 상태: 직업 · 선택 · 조사 결과 · 군인 방패 · 기자 취재 여부는 빼고 올린다
export function publicOf(s) {
  const pub = { ...s };
  for (const k of PRIVATE_KEYS) delete pub[k];
  const vs = voters(s);
  pub.need = vs.length;
  pub.cnt = vs.filter((p) => s.picks?.[p] !== undefined).length;
  // 낮 투표는 누가 투표를 마쳤는지만 보여 준다 (누구에게 했는지는 숨김). 밤에는 숫자만.
  pub.done = s.status === "vote" || s.status === "judge" ? vs.filter((p) => s.picks?.[p] !== undefined) : [];
  pub.ph = phaseKey(s);
  return pub;
}

// 참가자 한 명에게만 보내는 비밀 정보
export function privateOf(s, p) {
  const role = s.roles?.[p];
  if (!role) return null;
  const out = { g: s.gameId, role, my: s.picks?.[p] ?? null, ph: phaseKey(s), use: s.status === "night" ? nightUse(s, p) : null };
  if (teamOf(role) === "mafia") {
    // 마피아 팀은 서로 누구인지 안다 (스파이 포함)
    out.mates = Object.fromEntries((s.seats || []).filter((q) => q !== p && isTeamMafia(s, q)).map((q) => [q, s.roles[q]]));
    if (role === "mafia" && s.status === "night")
      out.mp = Object.fromEntries(Object.keys(out.mates).filter((q) => isMafia(s, q) && s.alive?.[q] && s.picks?.[q]).map((q) => [q, s.picks[q]]));
  }
  if (["police", "spy", "medium"].includes(role)) out.checks = s.checks?.[p] || [];
  if (role === "soldier") out.shield = !!s.shield?.[p];
  if (role === "reporter") out.used = !!s.used?.[p];
  if (role === "lover") out.partner = partnerOf(s, p);
  return out;
}
