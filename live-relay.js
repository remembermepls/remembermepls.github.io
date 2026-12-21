// 실시간 문제 전달 (이모지 영화·노래, 초성 퀴즈 공용). ntfy.sh 대신 Firebase Realtime Database를 쓴다.
// 데이터: live/<게임>/msgs/<푸시 키> = { m: "메시지(JSON 문자열)", at: 서버 시각 }
// 처음 접속하면 최근 12시간 기록으로 현재 상태를 맞추고, 그 뒤로는 새 메시지만 실시간으로 받는다.
// Firebase 설정은 OX 서바이벌과 같은 것(ox/firebase-config.js)을 쓴다.
import { db } from "./ox/common.js";
import {
  ref, push, set, get, query, orderByKey, startAfter, limitToLast, onChildAdded, onValue, serverTimestamp,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

const KEEP_MS = 12 * 3600 * 1000;
const msgsRef = (game) => ref(db, `live/${game}/msgs`);

// onRaw(메시지 문자열, 실시간 여부), onStatus("live" | "connecting" | "offline")
export function subscribe(game, onRaw, onStatus) {
  if (!db) { onStatus("offline"); return; }
  onValue(ref(db, ".info/connected"), (s) => onStatus(s.val() === true ? "live" : "connecting"));
  const base = msgsRef(game);
  get(query(base, orderByKey(), limitToLast(200)))
    .then((snap) => {
      let last = null;
      snap.forEach((c) => {
        last = c.key;
        const v = c.val();
        if (v && typeof v.m === "string" && (!v.at || Date.now() - v.at < KEEP_MS)) onRaw(v.m, false);
      });
      const live = last ? query(base, orderByKey(), startAfter(last)) : base;
      onChildAdded(live, (c) => { const v = c.val(); if (v && typeof v.m === "string") onRaw(v.m, true); });
    })
    .catch(() => onStatus("offline"));
}

// 메시지 보내기. reset이면 쌓인 기록을 지우고 이 메시지 하나만 남긴다(화면 비우기 때).
export async function publish(game, text, reset) {
  if (!db) throw new Error("Firebase 설정이 없어요");
  const base = msgsRef(game), key = push(base).key, item = { m: text, at: serverTimestamp() };
  try {
    if (reset) await set(base, { [key]: item });
    else await set(ref(db, `live/${game}/msgs/${key}`), item);
  } catch (e) {
    if (String(e && (e.code || e.message)).includes("PERMISSION_DENIED"))
      throw new Error("Firebase 규칙이 아직 게시되지 않았어요");
    throw e;
  }
}
