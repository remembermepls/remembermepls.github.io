// OX 서바이벌과 같은 Firebase 프로젝트와 도우미 함수를 쓰고, 데이터만 rank/ 아래에 따로 저장한다
import { db } from "../ox/common.js";
import { ref } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";
import { JOKER, cardLabel, rankOf } from "./logic.js";
export { db, configured, serverNow, cleanName, nameKey, randomId, esc, store, SETUP_HTML } from "../ox/common.js";

export const R = (path = "") => ref(db, path ? "rank/" + path : "rank");

/* ── 손패 암호화 ──
   참가자는 입장할 때 열쇠 한 쌍을 만들어 공개 열쇠만 올린다. 진행자(관리자 페이지)도 열쇠 한 쌍을 만든다.
   두 열쇠로 둘만 아는 비밀 열쇠(ECDH → AES-GCM)를 만들어 각자의 손패를 잠가 두므로,
   데이터베이스를 들여다봐도 다른 사람의 카드는 볼 수 없다. */
const ECDH = { name: "ECDH", namedCurve: "P-256" };
const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

export async function makeKeys() {
  const kp = await crypto.subtle.generateKey(ECDH, true, ["deriveKey"]);
  return {
    pub: JSON.stringify(await crypto.subtle.exportKey("jwk", kp.publicKey)),
    priv: JSON.stringify(await crypto.subtle.exportKey("jwk", kp.privateKey)),
  };
}

const keyCache = new Map();
export function sharedKey(privJson, pubJson) {
  const id = privJson + "|" + pubJson;
  if (!keyCache.has(id)) {
    keyCache.set(id, (async () => {
      const priv = await crypto.subtle.importKey("jwk", JSON.parse(privJson), ECDH, false, ["deriveKey"]);
      const pub = await crypto.subtle.importKey("jwk", JSON.parse(pubJson), ECDH, false, []);
      return crypto.subtle.deriveKey({ name: "ECDH", public: pub }, priv, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
    })());
  }
  return keyCache.get(id);
}

export async function seal(key, obj) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(JSON.stringify(obj)));
  return { iv: b64(iv), ct: b64(ct) };
}

export async function unseal(key, box) {
  const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(box.iv) }, key, unb64(box.ct));
  return JSON.parse(new TextDecoder().decode(pt));
}

/* ── 화면 조각 ── */
// 카드 그림: 숫자마다 중세 마을 사람 하나 (작을수록 높은 신분)
export const FACES = {
  1: ["🏛️", "황제"], 2: ["🏰", "성주"], 3: ["⚔️", "장군"], 4: ["📜", "재상"], 5: ["🔮", "마법사"],
  6: ["🛡️", "기사"], 7: ["🏹", "궁수"], 8: ["⚒️", "대장장이"], 9: ["🍞", "제빵사"], 10: ["🐑", "목동"],
  11: ["🎣", "어부"], 12: ["🌾", "농부"], 13: ["🎭", "광대"],
};
export function cardHTML(n, attrs = "", cls = "") {
  const joker = n === JOKER, [pic, title] = FACES[n] || ["", ""];
  return `<span class="pc${joker ? " jk" : ""} ${cls}" style="--h:${joker ? 275 : (n - 1) * 29}" ${attrs}>`
    + `<i>${joker ? "★" : n}</i><s>${pic}</s><em>${title}</em><u>${joker ? "★" : n}</u></span>`;
}

export const rankBadge = (i, n) => {
  const r = rankOf(i, n);
  return r ? `<span class="rk rk-${r.k}" title="${r.name}">${r.e} ${r.name}</span>` : "";
};

// 바닥에 놓인 묶음을 "7 ×3" 처럼
export const setLabel = (cards) => {
  const nums = cards.filter((c) => c !== JOKER);
  const num = nums.length ? nums[0] : JOKER;
  const jk = cards.length - nums.length;
  return `${cardLabel(num)} ×${cards.length}${nums.length && jk ? ` (조커 ${jk})` : ""}`;
};

// 진행 기록 한 줄
export function logText(e, nameOf, decode) {
  const N = (p) => `<b>${nameOf(p)}</b>`;
  switch (e.k) {
    case "start": return `🃏 ${e.r}번째 판을 시작했어요.`;
    case "play": return `${N(e.p)}님이 <b>${setLabel(decode(e.c))}</b>을(를) 냈어요.`;
    case "pass": return `${N(e.p)}님 패스`;
    case "clear": return `모두 패스! ${N(e.p)}님이 새로 시작해요.`;
    case "out": return `🎉 ${N(e.p)}님이 ${e.i}등으로 카드를 다 냈어요!`;
    case "last": return `${N(e.p)}님이 마지막까지 남았어요.`;
    case "tax": return `${N(e.p)}님이 ${N(e.q)}님에게 가장 좋은 카드 ${e.n}장을 바쳤어요.`;
    case "give": return `${N(e.p)}님이 ${N(e.q)}님에게 카드 ${e.n}장을 돌려줬어요.`;
    case "revolt": return e.big ? `🔥 ${N(e.p)}님의 대혁명! 이번 판은 계급이 뒤집히고 세금이 없어요.` : `✊ ${N(e.p)}님의 혁명! 이번 판은 세금이 없어요.`;
    case "norevolt": return `${N(e.p)}님은 혁명을 일으키지 않았어요.`;
    case "timeout": return e.st === "tax" ? `⏰ ${N(e.p)}님 시간 초과! 가장 나쁜 카드를 자동으로 돌려줬어요.`
      : e.st === "revolt" ? `⏰ ${N(e.p)}님 시간 초과! 혁명은 일어나지 않았어요.`
      : e.lead ? `⏰ ${N(e.p)}님 시간 초과! 가장 큰 숫자 1장을 자동으로 냈어요.` : `⏰ ${N(e.p)}님 시간 초과! 자동으로 패스했어요.`;
    case "force": return `⏩ 관리자가 ${N(e.p)}님 대신 진행했어요.`;
    default: return "";
  }
}

export const RULES_HTML = `
  <ul class="rules">
    <li>카드는 <b>1이 가장 강하고 12가 가장 약해요.</b> 숫자 n은 n장씩 있고(1은 1장, 12는 12장), 조커 2장까지 모두 80장이에요.</li>
    <li>선은 아무 숫자나 원하는 장수만큼 같은 숫자로 내요. 다음 사람부터는 <b>같은 장수</b>로 <b>더 작은 숫자</b>를 내거나 패스해요.</li>
    <li>패스해도 한 바퀴 뒤에 다시 낼 수 있어요. 모두 패스하면 마지막에 낸 사람이 바닥을 치우고 새로 시작해요.</li>
    <li>조커는 다른 숫자와 섞어 내면 그 숫자가 돼요. 조커만 내면 13으로 가장 약해요.</li>
    <li>차례마다 <b>제한시간(기본 15초)</b>이 있어요. 시간이 지나면 자동으로 패스하고, 새로 시작할 차례였다면 가장 큰 숫자 1장을 대신 내요.</li>
    <li>카드를 먼저 다 낸 순서대로 다음 판의 계급이 정해져요: 👑 왕 · 🎩 귀족 · 🙂 평민 · 🧹 하인 · ⛓️ 노예.</li>
    <li>다음 판에는 <b>노예가 가장 좋은 카드 2장을 왕에게, 하인이 1장을 귀족에게</b> 바쳐요. 왕과 귀족은 받은 만큼 아무 카드나 골라 돌려줘요. 그리고 왕이 선이 돼요.</li>
    <li>카드를 나눠 받았을 때 조커 2장을 모두 가졌다면 <b>혁명</b>을 일으킬 수 있어요. 세금이 없어지고, 노예가 일으키면 <b>대혁명</b>으로 계급이 통째로 뒤집혀요.</li>
  </ul>`;
