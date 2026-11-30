// 파티 퀴즈: 진행자 화면과 참가자 화면이 함께 쓰는 도우미.
// 데이터는 모두 party/rooms/<방 코드>/ 아래에 저장한다.
//   meta    { created, host }                     방 정보
//   state   { status, n, total, kind, emoji, ... }  지금 화면 (정답은 공개 단계에서만 들어간다)
//   players/<pid>      { name, score, joined }
//   answers/<qk>/<pid> { a, t }                   문제별 답안 (한 번만 제출)
import { db, ref } from "./fb.js";

export const roomRef = (code, path = "") => ref(db, `party/rooms/${code}${path ? "/" + path : ""}`);

// 답 비교용 정리: 띄어쓰기·기호·대소문자를 무시한다.
export const norm = (s) => String(s ?? "").normalize("NFKC").toLowerCase().replace(/[^0-9a-z가-힣ㄱ-ㅎㅏ-ㅣ]/g, "");

// 정답으로 인정할 표기들. "신과함께-죄와 벌" → 전체 / "신과함께", "주문 (MIROTIC)" → "주문" / "mirotic"
export function answerKeys(title) {
  const keys = new Set([norm(title)]);
  const head = norm(title.split(/[-:(]/)[0]);
  if (head.length >= 2) keys.add(head);
  for (const m of title.matchAll(/\(([^)]+)\)/g)) if (norm(m[1]).length >= 2) keys.add(norm(m[1]));
  keys.delete("");
  return [...keys];
}
export const isCorrect = (input, title) => { const v = norm(input); return v !== "" && answerKeys(title).includes(v); };

// 점수: 정답 100점 + 빨리 맞힐수록 최대 50점 (제한 시간이 없으면 100점)
export function pointsFor(t, startAt, deadline) {
  if (!deadline || deadline <= startAt) return 100;
  const left = Math.max(0, Math.min(1, (deadline - t) / (deadline - startAt)));
  return 100 + Math.round(50 * left);
}

// 점수 순 정렬 (동점이면 먼저 들어온 사람이 위)
export function ranking(players) {
  return Object.entries(players || {})
    .map(([pid, p]) => ({ pid, name: p.name, score: p.score || 0, joined: p.joined || 0 }))
    .sort((a, b) => b.score - a.score || a.joined - b.joined)
    .map((p, i, arr) => ({ ...p, rank: i && arr[i - 1].score === p.score ? null : i + 1 }))
    .map((p, i, arr) => { if (p.rank == null) p.rank = arr[i - 1].rank; return p; });
}

export const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const emojiCount = (str) => { try { return [...new Intl.Segmenter("ko", { granularity: "grapheme" }).segment(str)].length; } catch (e) { return Math.ceil([...str].length / 1.5); } };
export const emojiSize = (str) => { const n = Math.max(3, emojiCount(str)); return `clamp(26px, ${(62 / n).toFixed(1)}vw, ${Math.round(420 / n)}px)`; };
export const MEDALS = ["🥇", "🥈", "🥉"];
