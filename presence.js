// 접속 인원 세기 (이모지 영화·노래, 초성 퀴즈처럼 이름 없이 들어오는 게임용).
// 참가자 페이지가 열려 있는 동안 presence/<게임>/<무작위 키> 에 표시를 남기고,
// 창을 닫거나 인터넷이 끊기면 Firebase가 자동으로 지운다. 관리자 화면은 그 개수를 센다.
// Firebase 설정은 OX 서바이벌과 같은 것(ox/firebase-config.js)을 쓴다.
import { db } from "./ox/common.js";
import { ref, push, set, onValue, onDisconnect, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

// 참가자 페이지: 여기 있다고 알린다.
export function joinPresence(game) {
  if (!db) return;
  const me = push(ref(db, `presence/${game}`));
  onValue(ref(db, ".info/connected"), (s) => {
    if (s.val() !== true) return;
    // 다시 연결될 때마다 '끊기면 지우기'를 먼저 걸고 표시를 남긴다
    onDisconnect(me).remove().then(() => set(me, serverTimestamp())).catch(() => {});
  });
}

// 관리자 페이지: 인원이 바뀔 때마다 cb(숫자). 읽을 수 없으면 cb(null).
export function watchPresence(game, cb) {
  if (!db) return cb(null);
  onValue(ref(db, `presence/${game}`), (s) => cb(s.size), () => cb(null));
}
