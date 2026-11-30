// Firebase 연결을 한곳에서 내보낸다. OX 서바이벌과 같은 프로젝트(ox/firebase-config.js)를 쓴다.
export { db, configured, serverNow, esc, store, randomId, cleanName } from "../ox/common.js";
export { ref, onValue, set, update, remove, get } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";
