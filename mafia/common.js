// OX 서바이벌과 같은 Firebase 프로젝트를 쓰고, 데이터만 mafia/ 아래에 따로 저장한다.
// 직업과 밤 선택은 신분 상승과 같은 방식(ECDH + AES-GCM)으로 잠가서 주고받는다.
import { db } from "../ox/common.js";
import { ref } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";
import { ROLES, SKIP } from "./logic.js";
export { db, configured, serverNow, cleanName, nameKey, randomId, esc, store, SETUP_HTML } from "../ox/common.js";
export { makeKeys, sharedKey, seal, unseal } from "../rank/common.js";

export const R = (path = "") => ref(db, path ? "mafia/" + path : "mafia");

export const STATUS = {
  lobby: "대기실", night: "밤", day: "낮 토론", vote: "투표", defense: "최후 변론",
  judge: "찬반 투표", dusk: "투표 결과", end: "게임 끝",
};
export const STATUS_E = { night: "🌙", day: "☀️", vote: "🗳️", defense: "🎤", judge: "⚖️", dusk: "🌆", end: "🏁", lobby: "🙌" };

export const roleBadge = (r) => (ROLES[r] ? `<span class="role role-${r}">${ROLES[r].e} ${ROLES[r].name}</span>` : "");

// 밤 사이 일어난 일 한 줄
export function newsText(e, N) {
  switch (e.k) {
    case "kill": return `🩸 ${N(e.p)}님이 마피아에게 당했어요.${e.r ? ` ${roleBadge(e.r)}` : ""}`;
    case "saved": return `💉 의사가 ${N(e.p)}님을 살렸어요!`;
    case "shield": return `🪖 군인 ${N(e.p)}님이 마피아의 공격을 버텼어요!`;
    case "quiet": return "🌤️ 아무 일도 일어나지 않았어요.";
    default: return "";
  }
}

// 진행 기록 한 줄 (N은 이름을 굵게 감싸는 함수)
export function logText(e, N) {
  switch (e.k) {
    case "start": return `🎲 ${e.n}명이 직업을 받았어요.`;
    case "night": return `🌙 ${e.d}번째 밤이 되었어요.`;
    case "kill": case "saved": case "shield": case "quiet": return newsText(e, N);
    case "accuse": return `🗳️ ${N(e.p)}님이 ${e.n}표로 지목됐어요.`;
    case "novote": return e.tie ? "🗳️ 표가 같아서 아무도 지목되지 않았어요." : "🗳️ 아무도 지목되지 않았어요.";
    case "exec": return `⚖️ ${N(e.p)}님이 처형됐어요.${e.y !== undefined ? ` (찬성 ${e.y} · 반대 ${e.n})` : ""}${e.r ? ` ${roleBadge(e.r)}` : ""}`;
    case "spared": return `🙏 ${N(e.p)}님이 살아남았어요. (찬성 ${e.y} · 반대 ${e.n})`;
    case "out": return `🚪 ${N(e.p)}님이 탈락 처리됐어요.${e.r ? ` ${roleBadge(e.r)}` : ""}`;
    case "win": return e.w === "mafia" ? "🔪 마피아 팀이 이겼어요!" : "🎉 시민 팀이 이겼어요!";
    default: return "";
  }
}

// 투표 집계를 "철수 3 · 영희 1 · 기권 2"처럼
export function tallyText(t, N) {
  if (!t) return "";
  const list = Object.entries(t).sort((a, b) => b[1] - a[1]);
  return list.map(([p, c]) => `${p === SKIP ? "기권" : N(p)} ${c}`).join(" · ") || "투표한 사람이 없어요";
}

export const RULES_HTML = `
  <ul class="rules">
    <li>시작하면 각자 폰으로 <b>직업</b>을 몰래 받아요. 마피아끼리는 서로 누가 마피아인지 알아요.</li>
    <li><b>🌙 밤</b>: 살아 있는 모두가 폰에서 한 명을 골라요. 🔪 마피아는 제거할 사람, 🚓 경찰은 조사할 사람, 💉 의사는 살릴 사람이에요. 🪖 군인과 🙂 시민은 아무나 골라요(결과에 영향 없음). 모두 폰을 만지니 누가 능력자인지 티가 나지 않아요.</li>
    <li>마피아가 여럿이면 서로 무엇을 골랐는지 보여요. <b>같은 사람을 골라야</b> 밤이 빨리 끝나고, 끝까지 갈리면 많이 고른 사람(같으면 무작위)이 공격당해요.</li>
    <li><b>☀️ 낮</b>: 밤사이 일어난 일을 확인하고 토론해요. 그다음 <b>🗳️ 투표</b>로 한 명을 지목해요(기권 가능). 가장 많이 받은 사람이 한 명일 때만 지목돼요.</li>
    <li>지목된 사람은 <b>🎤 최후 변론</b>을 하고, 나머지가 <b>⚖️ 찬반 투표</b>를 해요. 찬성이 반대보다 많으면 처형돼요.</li>
    <li>🪖 군인은 마피아의 공격을 한 번 버텨요. 죽은 사람은 말하지 않고 구경만 해요.</li>
    <li><b>마피아를 모두 찾아내면 시민 팀</b>, 살아 있는 마피아 수가 나머지와 <b>같거나 많아지면 마피아 팀</b>이 이겨요.</li>
  </ul>`;
