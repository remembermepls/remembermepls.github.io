// 음식 확대 퀴즈: 음식 목록과 참가자·관리자 페이지가 함께 쓰는 계산
// 사진과 출처는 tools/food_photos.py 가 위키미디어 공용에서 받아 foods.data.js 에 적어 둔다.
import { FOOD_DATA } from "./foods.data.js";

export const FOODS = FOOD_DATA;
export const BY_ID = Object.fromEntries(FOODS.map((f) => [f.id, f]));
export const CATS = [...new Set(FOODS.map((f) => f.c))];
export const isId = (id) => typeof id === "string" && Object.hasOwn(BY_ID, id);
export const src = (id) => new URL(`img/${id}.jpg`, import.meta.url).href;
export const thumb = (id) => new URL(`img/t/${id}.jpg`, import.meta.url).href;

// 확대 단계. 앞쪽일수록 많이 확대. 지금 단계에서 맞히면 받는 점수 = 남은 단계 수 (16배 7점 … 원본 1점)
export const ZOOMS = [16, 10, 6, 4, 2.5, 1.6, 1];
export const LAST = ZOOMS.length - 1;
export const points = (zi) => ZOOMS.length - Math.max(0, Math.min(LAST, zi | 0));
export const zoomLabel = (zi) => (zi >= LAST ? "원본" : ZOOMS[zi] + "배");

const rand = (n) => crypto.getRandomValues(new Uint32Array(1))[0] % n;
export function shuffle(a) {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export const sample = (a, n) => shuffle(a).slice(0, n);
// 확대할 곳을 무작위로: 가장자리는 접시·배경일 때가 많아서 가운데 쪽으로
export const randomFocus = () => ({ fx: 0.3 + Math.random() * 0.4, fy: 0.3 + Math.random() * 0.4 });

// 답 비교: 띄어쓰기·문장 부호·대소문자를 무시하고, 이름이나 함께 인정하는 답과 똑같으면 정답
export const norm = (s) => String(s || "").normalize("NFC").toLowerCase().replace(/[\s.,·・\-_'"`~!?()[\]{}/\\:;]+/g, "");
export function isRight(id, guess) {
  const f = BY_ID[id], g = norm(guess);
  return !!(f && g && [f.n, ...f.a].some((x) => norm(x) === g));
}

// 확대 화면에 쓰는 transform. 고른 점이 가운데 오게 옮기되, 사진 밖이 보이지 않게 막는다.
export function view(fx, fy, zi) {
  const z = ZOOMS[Math.max(0, Math.min(LAST, zi))];
  const t = (f) => Math.max(1 - z, Math.min(0, 0.5 - f * z)) * 100;
  return `translate(${t(fx).toFixed(3)}%, ${t(fy).toFixed(3)}%) scale(${z})`;
}
// 관리자 미리보기용: 지금 확대에서 보이는 네모 (사진 크기 대비 0~1)
export function box(fx, fy, zi) {
  const z = ZOOMS[Math.max(0, Math.min(LAST, zi))], w = 1 / z;
  const c = (f) => Math.max(0, Math.min(1 - w, f - w / 2));
  return { x: c(fx), y: c(fy), w };
}

export const TRIES = [1, 3, 5, 0];          // 한 문제에 낼 수 있는 답 수 (0 = 제한 없음)

// 받은 판을 검사해서 다듬는다. 이상하면 null
export function validGame(g) {
  if (!g || typeof g.rk !== "string" || !isId(g.id)) return null;
  const n01 = (v) => Math.max(0, Math.min(1, Number.isFinite(+v) ? +v : 0.5));
  const z0 = Math.max(0, Math.min(LAST, g.z0 | 0));
  return {
    rk: g.rk, sid: typeof g.sid === "string" ? g.sid : "", id: g.id, no: Math.max(0, g.no | 0),
    fx: n01(g.fx), fy: n01(g.fy), z0, zi: Math.max(z0, Math.min(LAST, g.zi | 0)),
    tries: TRIES.includes(+g.tries) ? +g.tries : 3,
    hint: !!g.hint, status: g.status === "reveal" ? "reveal" : "play", at: +g.at || 0,
    auto: Math.max(0, Math.min(60, g.auto | 0)), zt: +g.zt || +g.at || 0,   // 자동 축소 간격(초), 마지막으로 축소한 때
    grant: g.grant && typeof g.grant === "object" ? g.grant : {},
  };
}

// 미리 불러 두기
const cache = new Map();
export function preload(url) {
  if (!cache.has(url)) cache.set(url, new Promise((ok) => { const i = new Image(); i.onload = i.onerror = () => ok(); i.src = url; }));
  return cache.get(url);
}

// 사진 출처 한 줄
export const credit = (f) => f ? `사진: ${f.by} · ${f.lic} · 위키미디어 공용` : "";
