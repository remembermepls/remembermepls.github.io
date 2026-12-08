// 틀린그림찾기: 그림 바꾸기와 동그라미 판정. 관리자·참가자 페이지가 함께 쓴다.
// 좌표와 반지름은 모두 줄인 그림의 픽셀 단위다.

export const MAX_SIDE = 960;     // 그림의 긴 변을 이 크기로 줄여서 보낸다
export const NEED = 0.7;         // 바뀐 곳의 이만큼이 동그라미 안에 들어와야 정답
export const TAP_K = 1.5;        // 톡 눌렀을 때 동그라미 반지름 (바뀐 곳 평균 반지름의 배수)
export const MAX_K = 2.2;        // 끌어서 그릴 수 있는 가장 큰 반지름
export const MIN_K = 0.7;
export const SWAP_MS = 1200;     // 원본과 바뀐 그림 사이에 화면을 가리는 시간 (바로 바꾸면 깜빡임으로 티가 난다)

// 난이도: 바뀌는 곳의 크기(짧은 변 대비)와 바뀌는 정도
export const LEVELS = {
  easy:   { r: [0.06, 0.09],   hue: [110, 250], dark: 0.45, light: 0.55, zoom: 1.5,  see: 24 },
  normal: { r: [0.04, 0.058],  hue: [55, 100],  dark: 0.62, light: 0.38, zoom: 1.35, see: 18 },
  hard:   { r: [0.028, 0.042], hue: [35, 60],   dark: 0.74, light: 0.26, zoom: 1.25, see: 13 },
};
let L = LEVELS.normal;

const rand = (a, b) => a + Math.random() * (b - a);
const shuffle = (a) => {
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

// 사진 파일 → 줄인 캔버스
export async function loadImage(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const k = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.round(img.naturalWidth * k), h = Math.round(img.naturalHeight * k);
    if (Math.min(w, h) < 200) throw new Error("small");
    const cv = document.createElement("canvas");
    cv.width = w; cv.height = h;
    const ctx = cv.getContext("2d", { willReadFrequently: true });
    ctx.fillStyle = "#fff";          // 투명한 그림은 흰 바탕으로
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    return cv;
  } finally { URL.revokeObjectURL(url); }
}

// 원 두 개가 겹치는 넓이
function lens(d, R, r) {
  if (d >= R + r) return 0;
  if (d <= Math.abs(R - r)) return Math.PI * Math.min(R, r) ** 2;
  const a = Math.acos((d * d + r * r - R * R) / (2 * d * r));
  const b = Math.acos((d * d + R * R - r * r) / (2 * d * R));
  return r * r * a + R * R * b - 0.5 * Math.sqrt((-d + r + R) * (d + r - R) * (d - r + R) * (d + r + R));
}

// 바뀐 곳(spot) 넓이 중 동그라미(c) 안에 들어온 비율 0~1
export function coverage(spot, c) {
  return lens(Math.hypot(spot.x - c.x, spot.y - c.y), c.r, spot.r) / (Math.PI * spot.r * spot.r);
}

// ── 바꿀 자리 고르기: 밋밋한 곳(하늘, 벽)보다 무늬가 있는 곳을 우선한다
function pickSpots(o, w, h, n) {
  const m = Math.min(w, h), S = 4, gw = Math.ceil(w / S), gh = Math.ceil(h / S);
  const gray = new Float32Array(gw * gh);
  for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) {
    const i = (Math.min(h - 1, y * S) * w + Math.min(w - 1, x * S)) * 4;
    gray[y * gw + x] = o[i] * 0.3 + o[i + 1] * 0.59 + o[i + 2] * 0.11;
  }
  const pad = m * 0.02, cands = [];
  for (let k = 0; k < 500; k++) {
    const r = m * rand(L.r[0], L.r[1]);
    const x = rand(r + pad, w - r - pad), y = rand(r + pad, h - r - pad);
    let s = 0, s2 = 0, c = 0;
    const q = r * 0.8;
    for (let gy = Math.floor((y - q) / S); gy <= (y + q) / S; gy++)
      for (let gx = Math.floor((x - q) / S); gx <= (x + q) / S; gx++) {
        const v = gray[gy * gw + gx]; s += v; s2 += v * v; c++;
      }
    cands.push({ x: Math.round(x), y: Math.round(y), r: Math.round(r), score: s2 / c - (s / c) ** 2 });
  }
  cands.sort((a, b) => b.score - a.score);
  const order = [...shuffle(cands.slice(0, 250)), ...cands.slice(250)];
  const picked = [];
  for (const c of order) {
    if (picked.length >= n) break;
    if (picked.every((p) => Math.hypot(p.x - c.x, p.y - c.y) >= p.r + c.r + m * 0.05)) picked.push(c);
  }
  return picked;
}

// ── 한 자리 바꾸기
const px = [0, 0, 0];
function samp(o, w, h, fx, fy) {     // 원본에서 (fx, fy) 색을 부드럽게 읽어 px에 담는다
  fx = Math.max(0, Math.min(w - 1.001, fx)); fy = Math.max(0, Math.min(h - 1.001, fy));
  const x0 = fx | 0, y0 = fy | 0, tx = fx - x0, ty = fy - y0, i = (y0 * w + x0) * 4, j = i + w * 4;
  for (let c = 0; c < 3; c++)
    px[c] = (o[i + c] * (1 - tx) + o[i + 4 + c] * tx) * (1 - ty) + (o[j + c] * (1 - tx) + o[j + 4 + c] * tx) * ty;
}

function paint(o, out, w, h, s, fn) {
  for (let y = s.y - s.r; y <= s.y + s.r; y++) for (let x = s.x - s.r; x <= s.x + s.r; x++) {
    const dx = x - s.x, dy = y - s.y, d = Math.hypot(dx, dy);
    if (d >= s.r) continue;
    let a = Math.min(1, (s.r - d) / (s.r * 0.25));     // 가장자리는 자연스럽게 섞는다
    a = a * a * (3 - 2 * a);
    const i = (y * w + x) * 4;
    fn(x, y, dx, dy, i);
    for (let c = 0; c < 3; c++) out[i + c] = o[i + c] + (px[c] - o[i + c]) * a;
  }
}

function restore(o, out, w, s) {     // 원 안쪽만 되돌린다 (네모로 되돌리면 옆자리 모서리를 건드릴 수 있다)
  for (let dy = -s.r; dy <= s.r; dy++) {
    const half = Math.ceil(Math.sqrt(s.r * s.r - dy * dy)), i = ((s.y + dy) * w + s.x - half) * 4;
    out.set(o.subarray(i, i + (half * 2 + 1) * 4), i);
  }
}

// 눈에 띄게 바뀌었는지: 잘게 나눈 칸의 평균색을 비교한다 (자잘한 무늬 차이는 세지 않는다)
function visible(o, out, w, s) {
  const q = s.r * 0.7, N = 6, cell = (q * 2) / N;
  let strong = 0, total = 0;
  for (let cy = 0; cy < N; cy++) for (let cx = 0; cx < N; cx++) {
    const x0 = s.x - q + cx * cell, y0 = s.y - q + cy * cell;
    if (Math.hypot(x0 + cell / 2 - s.x, y0 + cell / 2 - s.y) > q) continue;
    const a = [0, 0, 0], b = [0, 0, 0];
    let c = 0;
    for (let y = Math.round(y0); y < y0 + cell; y += 2) for (let x = Math.round(x0); x < x0 + cell; x += 2) {
      const i = (y * w + x) * 4;
      for (let k = 0; k < 3; k++) { a[k] += o[i + k]; b[k] += out[i + k]; }
      c++;
    }
    total++;
    if (Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]), Math.abs(a[2] - b[2])) / c > L.see) strong++;
  }
  return strong / total >= 0.35;
}

function variants(o, w, h, s, name) {
  const S = (fx, fy) => samp(o, w, h, fx, fy);
  if (name === "flip") return [
    (x, y, dx) => S(s.x - dx, y),
    (x, y, dx, dy) => S(x, s.y - dy),
  ];
  if (name === "rot") return [
    (x, y, dx, dy) => S(s.x - dx, s.y - dy),
    (x, y, dx, dy) => S(s.x - dy, s.y + dx),
  ];
  if (name === "zoom") return [(x, y, dx, dy) => S(s.x + dx / L.zoom, s.y + dy / L.zoom)];
  if (name === "clone") {          // 근처의 다른 부분으로 덮는다 (물건이 사라지거나 생긴다)
    const list = [];
    for (let k = 0; k < 8; k++) {
      const ang = rand(0, Math.PI * 2), dist = s.r * rand(2, 3.5);
      const ox = Math.cos(ang) * dist, oy = Math.sin(ang) * dist;
      if (s.x + ox < s.r || s.x + ox > w - s.r || s.y + oy < s.r || s.y + oy > h - s.r) continue;
      list.push((x, y) => S(x + ox, y + oy));
    }
    return list;
  }
  if (name === "hue") {            // 색 바꾸기
    const t = rand(L.hue[0], L.hue[1]) * (Math.random() < 0.5 ? -1 : 1) * Math.PI / 180, c = Math.cos(t), n = Math.sin(t);
    const M = [
      .213 + c * .787 - n * .213, .715 - c * .715 - n * .715, .072 - c * .072 + n * .928,
      .213 - c * .213 + n * .143, .715 + c * .285 + n * .140, .072 - c * .072 - n * .283,
      .213 - c * .213 - n * .787, .715 - c * .715 + n * .715, .072 + c * .928 + n * .072,
    ];
    return [(x, y, dx, dy, i) => {
      const r = o[i], g = o[i + 1], b = o[i + 2];
      for (let k = 0; k < 3; k++) px[k] = Math.max(0, Math.min(255, M[k * 3] * r + M[k * 3 + 1] * g + M[k * 3 + 2] * b));
    }];
  }
  // tone: 밝기 바꾸기. 어떤 그림에서도 티가 나므로 마지막 수단으로도 쓴다.
  let lum = 0, cnt = 0;
  for (let y = s.y - s.r; y <= s.y + s.r; y += 3) for (let x = s.x - s.r; x <= s.x + s.r; x += 3) {
    const i = (y * w + x) * 4; lum += o[i] * 0.3 + o[i + 1] * 0.59 + o[i + 2] * 0.11; cnt++;
  }
  const dark = lum / cnt > 120;
  return [(x, y, dx, dy, i) => {
    for (let k = 0; k < 3; k++) px[k] = dark ? o[i + k] * L.dark : o[i + k] + (255 - o[i + k]) * L.light;
  }];
}

function change(o, out, w, h, s, order) {
  for (const name of order) {
    for (const fn of variants(o, w, h, s, name)) {
      paint(o, out, w, h, s, fn);
      if (visible(o, out, w, s)) return name;
      restore(o, out, w, s);
    }
  }
  paint(o, out, w, h, s, variants(o, w, h, s, "tone")[0]);
  return "tone";
}

export const FX_NAME = { flip: "뒤집기", rot: "돌리기", zoom: "확대", clone: "덮어쓰기", hue: "색 바꾸기", tone: "밝기 바꾸기" };

// 캔버스 → 한 판 { w, h, spots:[{x,y,r,fx}], orig, mod } (orig·mod는 JPEG data URL)
export function makeRound(cv, n = 5, level = "normal") {
  L = LEVELS[level] || LEVELS.normal;
  const w = cv.width, h = cv.height;
  const o = cv.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, w, h).data;
  const out = new Uint8ClampedArray(o);
  const spots = pickSpots(o, w, h, n);
  const fx = shuffle(["flip", "rot", "zoom", "clone", "hue", "tone"]);
  spots.forEach((s, i) => { s.fx = change(o, out, w, h, s, [...fx.slice(i % 6), ...fx.slice(0, i % 6)]); });
  const c2 = document.createElement("canvas");
  c2.width = w; c2.height = h;
  c2.getContext("2d").putImageData(new ImageData(out, w, h), 0, 0);
  return {
    w, h,
    spots: spots.map(({ x, y, r, fx }) => ({ x, y, r, fx })),
    orig: cv.toDataURL("image/jpeg", 0.85),
    mod: c2.toDataURL("image/jpeg", 0.85),
  };
}

export const isJpeg = (s) => typeof s === "string" && s.startsWith("data:image/jpeg;base64,");
