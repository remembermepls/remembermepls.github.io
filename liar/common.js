// OX 서바이벌과 같은 Firebase 프로젝트를 쓰고, 데이터만 liar/ 아래에 따로 저장한다.
// 제시어와 선택은 마피아 게임과 같은 방식(ECDH + AES-GCM)으로 잠가서 주고받는다.
import { db } from "../ox/common.js";
import { ref } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";
import { POINTS } from "./logic.js";
export { db, configured, serverNow, cleanName, nameKey, randomId, esc, store, SETUP_HTML } from "../ox/common.js";
export { makeKeys, sharedKey, seal, unseal } from "../rank/common.js";

export const R = (path = "") => ref(db, path ? "liar/" + path : "liar");

export const STATUS = {
  lobby: "대기실", word: "제시어 확인", talk: "설명", discuss: "토론", vote: "투표", guess: "정답 맞히기", end: "결과",
};
export const STATUS_E = { lobby: "🙌", word: "🤫", talk: "💬", discuss: "🗣️", vote: "🗳️", guess: "🤔", end: "🏁" };

// 판 결과 한 줄 (N은 이름을 굵게 감싸는 함수)
export function outcomeText(o, liar, N) {
  switch (o) {
    case "caught": return `🎉 라이어 ${N(liar)}님을 잡았어요! 시민 승리`;
    case "guessed": return `🤥 라이어 ${N(liar)}님이 잡혔지만 제시어를 맞혔어요! 라이어 승리`;
    case "wrong": return `🤥 엉뚱한 사람을 지목했어요. 라이어는 ${N(liar)}님! 라이어 승리`;
    case "escape": return `🤥 라이어를 지목하지 못했어요. 라이어는 ${N(liar)}님! 라이어 승리`;
    case "void": return "🚪 라이어가 나갔거나 사람이 모자라서 이번 판은 무효예요.";
    default: return "";
  }
}

// 진행 기록 한 줄
export function logText(e, N) {
  const W = (w) => `<b>${esc2(w)}</b>`;
  switch (e.k) {
    case "start": return `🎲 ${e.r}번째 판 · ${e.n}명 · 카테고리 ${W(e.c)}`;
    case "novote": return "🗳️ 아무도 투표하지 않았어요.";
    case "tie": return `🗳️ ${e.ps.map(N).join(", ")}님이 동점이라 한 번 더 투표해요.`;
    case "tie2": return `🗳️ 또 동점이에요. 아무도 지목되지 않았어요.`;
    case "accuse": return `🗳️ ${N(e.p)}님이 ${e.n}표로 지목됐어요.`;
    case "out": return `🚪 ${N(e.p)}님이 이번 판에서 빠졌어요.`;
    case "end": return `${outcomeText(e.o, e.p, N)}${e.o !== "void" ? ` · 제시어 ${W(e.w)}` : ""}${e.g ? ` · 라이어의 답 ${W(e.g)}` : ""}`;
    default: return "";
  }
}
const esc2 = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// 투표 집계를 "철수 3 · 영희 1"처럼
export function tallyText(t, N) {
  const list = Object.entries(t || {}).sort((a, b) => b[1] - a[1]);
  return list.map(([p, c]) => `${N(p)} ${c}`).join(" · ") || "투표한 사람이 없어요";
}

export const RULES_HTML = `
  <ul class="rules">
    <li>시작하면 모두 폰으로 같은 <b>제시어</b>를 받아요. 단, <b>라이어 한 명</b>은 제시어 대신 카테고리만 받아요.</li>
    <li><b>💬 설명</b>: 정해진 순서대로 한 사람씩 제시어를 <b>한 마디</b>로 설명해요. 너무 자세히 말하면 라이어가 눈치채고, 너무 애매하면 내가 라이어로 의심받아요.</li>
    <li>라이어는 들키지 않게 다른 사람 설명을 듣고 아는 척해야 해요.</li>
    <li><b>🗣️ 토론</b> 뒤에 <b>🗳️ 투표</b>로 라이어라고 생각하는 사람을 골라요. 동점이면 동점자끼리 한 번 더 투표해요.</li>
    <li>라이어가 지목되면 마지막 기회! 보기 중에서 <b>제시어를 맞히면</b> 라이어가 이겨요.</li>
    <li><b>바보 모드</b>에서는 라이어도 같은 카테고리의 <b>다른 단어</b>를 받아요. 라이어 본인도 자기가 라이어인 줄 몰라요!</li>
    <li>점수: 라이어를 잡으면 라이어가 아닌 모두 <b>+${POINTS.citizen}</b>, 라이어가 안 잡히면 라이어 <b>+${POINTS.escape}</b>, 잡혔지만 제시어를 맞히면 라이어 <b>+${POINTS.guessed}</b>.</li>
  </ul>`;
