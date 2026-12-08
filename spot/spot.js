// 틀린그림찾기: 그림 바꾸기와 동그라미 판정. 관리자·참가자 페이지가 함께 쓴다.
// 좌표와 반지름은 모두 줄인 그림의 픽셀 단위다.

export const MAX_SIDE = 960;     // 그림의 긴 변을 이 크기로 줄여서 보낸다
export const NEED = 0.7;         // 바뀐 곳의 이만큼이 동그라미 안에 들어와야 정답
export const TAP_K = 1.5;        // 톡 눌렀을 때 동그라미 반지름 (바뀐 곳 평균 반지름의 배수)
export const MAX_K = 2.2;        // 끌어서 그릴 수 있는 가장 큰 반지름
export const MIN_K = 0.7;
export const SWAP_MS = 3000;     // 원본 공개 뒤 검정 화면을 보여 주는 시간 (바로 바꾸면 깜빡임으로 티가 난다)

// 난이도: 바뀌는 곳의 크기(짧은 변 대비)와 바뀌는 정도
export const LEVELS = {
// col: 물체 색을 바꿀 때 원래 색과 최소한 이만큼 달라야 한다 / obj·paint: 자동으로 고를 물체의 최대 넓이(그림 대비)
  easy:   { r: [0.06, 0.09],   hue: [110, 250], dark: 0.45, light: 0.55, zoom: 1.5,  see: 24, col: 170, obj: 0.02,  paint: 0.05 },
  normal: { r: [0.04, 0.058],  hue: [55, 100],  dark: 0.62, light: 0.38, zoom: 1.35, see: 18, col: 125, obj: 0.012, paint: 0.03 },
  hard:   { r: [0.028, 0.042], hue: [35, 60],   dark: 0.74, light: 0.26, zoom: 1.25, see: 13, col: 90,  obj: 0.007, paint: 0.018 },
};
let L = LEVELS.normal;

// 난수: 바꾼 곳마다 씨앗을 정해 두면, 그림을 처음부터 다시 그려도 똑같이 나온다
let rnd = Math.random;
const seeded = (a) => () => {
  a = (a + 0x6D2B79F5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const newSeed = () => (Math.random() * 2 ** 31) | 0;
const rand = (a, b) => a + rnd() * (b - a);
const shuffle = (a) => {
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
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

// 바뀐 곳은 여러 조각일 수 있다 (옮긴 물체의 원래 자리와 새 자리, 같은 색 꽃 여러 송이 등)
export const partsOf = (s) => (Array.isArray(s.parts) && s.parts.length ? s.parts : [s]);
// 동그라미 크기의 기준: 조각 반지름의 가운데 값
export function baseR(spots) {
  const rs = spots.flatMap(partsOf).map((p) => p.r).sort((a, b) => a - b);
  return rs.length ? rs[rs.length >> 1] : 30;
}
// 한 조각이라도 70% 이상 덮으면 찾은 것. 톡 누른 동그라미보다 큰 조각(지붕 전체 등)은 그 안을 톡 누르면 된다.
export function hits(spot, c, tapR) {
  return partsOf(spot).some((p) =>
    lens(Math.hypot(p.x - c.x, p.y - c.y), c.r, p.r) >= NEED * Math.PI * Math.min(p.r, tapR) ** 2);
}

// ── 바꿀 자리 고르기: 밋밋한 곳(하늘, 벽)보다 무늬가 있는 곳을 우선한다
function pickSpots(o, w, h, n, have = []) {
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
    if ([...have, ...picked].every((p) => Math.hypot(p.x - c.x, p.y - c.y) >= p.r + c.r + m * 0.05)) picked.push(c);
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
    const t = rand(L.hue[0], L.hue[1]) * (rnd() < 0.5 ? -1 : 1) * Math.PI / 180, c = Math.cos(t), n = Math.sin(t);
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

// ── 물체 단위로 바꾸기: 누른 곳과 색이 비슷하게 이어진 덩어리(지붕 하나, 꽃 한 송이 등)를 찾는다
// E: { o: 원본 RGBA, sm: 살짝 흐린 RGB, w, h, st: 표시용 Int32Array, q: 대기열 }
function blur3(o, w, h) {
  const t = new Float32Array(w * h * 3), sm = new Uint8ClampedArray(w * h * 3);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let k = 0; k < 3; k++) {
    let v = 0, n = 0;
    for (let d = -1; d <= 1; d++) { const xx = x + d; if (xx >= 0 && xx < w) { v += o[(y * w + xx) * 4 + k]; n++; } }
    t[(y * w + x) * 3 + k] = v / n;
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let k = 0; k < 3; k++) {
    let v = 0, n = 0;
    for (let d = -1; d <= 1; d++) { const yy = y + d; if (yy >= 0 && yy < h) { v += t[(yy * w + x) * 3 + k]; n++; } }
    sm[(y * w + x) * 3 + k] = v / n;
  }
  return sm;
}
const cdist = (a, i, c) => Math.hypot(a[i] - c[0], a[i + 1] - c[1], a[i + 2] - c[2]);
let stamp = 0;

// 색이 비슷한 픽셀들 → 정리된 덩어리 { idx, area, x0, y0, x1, y1, c }
function tidy(E, list, c) {
  const { w, h } = E;
  let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (const p of list) { const x = p % w, y = (p / w) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  // 작은 구멍과 들쭉날쭉한 가장자리를 메운다 (늘렸다가 줄이기)
  x0 = Math.max(0, x0 - 2); y0 = Math.max(0, y0 - 2); x1 = Math.min(w - 1, x1 + 2); y1 = Math.min(h - 1, y1 + 2);
  const bw = x1 - x0 + 1, bh = y1 - y0 + 1;
  let m = new Uint8Array(bw * bh);
  for (const p of list) m[(((p / w) | 0) - y0) * bw + (p % w) - x0] = 1;
  const pass = (src, grow) => {
    const d = new Uint8Array(bw * bh);
    for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
      let any = 0, all = 1;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const xx = x + dx, yy = y + dy;
        const v = xx >= 0 && yy >= 0 && xx < bw && yy < bh ? src[yy * bw + xx] : 0;
        any |= v; all &= v;
      }
      d[y * bw + x] = grow ? any : all;
    }
    return d;
  };
  m = pass(pass(m, true), false);
  // 안쪽 구멍 채우기 (귤의 반짝이는 점, 꽃 가운데 등): 테두리에서 닿지 않는 빈칸은 물체의 일부
  const seen = new Uint8Array(bw * bh), qq = [];
  for (let x = 0; x < bw; x++) qq.push(x, (bh - 1) * bw + x);
  for (let y = 0; y < bh; y++) qq.push(y * bw, y * bw + bw - 1);
  while (qq.length) {
    const p = qq.pop();
    if (seen[p] || m[p]) continue;
    seen[p] = 1;
    const x = p % bw;
    if (x > 0) qq.push(p - 1); if (x < bw - 1) qq.push(p + 1);
    if (p >= bw) qq.push(p - bw); if (p < bw * (bh - 1)) qq.push(p + bw);
  }
  for (let p = 0; p < bw * bh; p++) if (!seen[p]) m[p] = 1;
  const idx = [];
  let sx = 0, sy = 0;
  for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) if (m[y * bw + x]) { idx.push((y + y0) * w + x + x0); sx += x + x0; sy += y + y0; }
  if (!idx.length) return null;
  let a0 = w, b0 = h, a1 = 0, b1 = 0;
  for (const p of idx) { const x = p % w, y = (p / w) | 0; if (x < a0) a0 = x; if (x > a1) a1 = x; if (y < b0) b0 = y; if (y > b1) b1 = y; }
  return { idx: Int32Array.from(idx), area: idx.length, cx: sx / idx.length, cy: sy / idx.length, x0: a0, y0: b0, x1: a1, y1: b1, c };
}

// 누른 곳에서 이어진 덩어리. maxA보다 커지면 null (하늘·땅처럼 너무 큰 곳)
function flood(E, sx, sy, tol, maxA) {
  const { sm, w, h, st, q } = E;
  sx = Math.round(sx); sy = Math.round(sy);
  const p0 = sy * w + sx, c = [sm[p0 * 3], sm[p0 * 3 + 1], sm[p0 * 3 + 2]], id = ++stamp;
  let qh = 0, qt = 0;
  st[p0] = id; q[qt++] = p0;
  while (qh < qt) {
    const p = q[qh++], x = p % w;
    const nb = [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, p - w, p + w];
    for (const n of nb) {
      if (n < 0 || n >= w * h || st[n] === id || cdist(sm, n * 3, c) >= tol) continue;
      st[n] = id; q[qt++] = n;
      if (qt > maxA) return null;
    }
  }
  return tidy(E, q.subarray(0, qt), c);
}

// 그림 전체에서 누른 곳과 비슷한 색 덩어리들 (같은 색 꽃 전부 등). 작은 부스러기는 뺀다
function floodAll(E, sx, sy, tol, minA, maxTotal, maxPieces) {
  const { sm, w, h, st, q } = E;
  const p0 = Math.round(sy) * w + Math.round(sx), c = [sm[p0 * 3], sm[p0 * 3 + 1], sm[p0 * 3 + 2]];
  const like = new Uint8Array(w * h);
  let total = 0;
  for (let p = 0; p < w * h; p++) if (cdist(sm, p * 3, c) < tol) { like[p] = 1; total++; }
  if (total > maxTotal) return null;
  const pieces = [], id = ++stamp;
  for (let p = 0; p < w * h; p++) {
    if (!like[p] || st[p] === id) continue;
    let qh = 0, qt = 0;
    st[p] = id; q[qt++] = p;
    while (qh < qt) {
      const u = q[qh++], x = u % w;
      for (const n of [x > 0 ? u - 1 : -1, x < w - 1 ? u + 1 : -1, u - w, u + w]) {
        if (n < 0 || n >= w * h || !like[n] || st[n] === id) continue;
        st[n] = id; q[qt++] = n;
      }
    }
    if (qt >= minA) { const r = tidy(E, q.slice(0, qt), c); if (r) pieces.push(r); }
  }
  pieces.sort((a, b) => b.area - a.area);
  return pieces.slice(0, maxPieces);
}

// 덩어리 → 판정용 동그라미들. 길쭉하면 긴 쪽을 따라 나눈다
function partsFor(R, rMin) {
  const bw = R.x1 - R.x0 + 1, bh = R.y1 - R.y0 + 1, horiz = bw >= bh;
  const k = Math.min(6, Math.max(1, Math.round(Math.max(bw, bh) / Math.max(1, Math.min(bw, bh)) / 1.6)));
  const acc = Array.from({ length: k }, () => [0, 0, 0]);
  for (const p of R.idx) {
    const x = p % R.W, y = (p / R.W) | 0;
    const t = horiz ? (x - R.x0) / bw : (y - R.y0) / bh;
    const a = acc[Math.min(k - 1, (t * k) | 0)];
    a[0] += x; a[1] += y; a[2]++;
  }
  return acc.filter((a) => a[2]).map((a) => ({ x: Math.round(a[0] / a[2]), y: Math.round(a[1] / a[2]), r: Math.round(Math.max(rMin, Math.sqrt(a[2] / Math.PI) * 1.25)) }));
}

function hsl2rgb(hh, s, l) {
  const f = (n) => { const k = (n + hh / 30) % 12; return 255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1))); };
  return [f(0), f(8), f(4)];
}
// 원래 색 c와 충분히 다른 새 색
function pickColor(c, minD) {
  let best = null, bd = -1;
  for (let k = 0; k < 60; k++) {
    const t = hsl2rgb(rand(0, 360), rand(0.5, 0.9), rand(0.3, 0.72));
    const d = Math.hypot(t[0] - c[0], t[1] - c[1], t[2] - c[2]);
    if (d >= minD && d <= minD + 90) return t;
    if (d > bd) { bd = d; best = t; }
  }
  return best;
}

// 덩어리 색 바꾸기: 원래 무늬는 살리고 색만 옮긴다. 가장자리 1픽셀은 반만 바꿔 자연스럽게
function recolor(E, out, R, t, tol) {
  const { o, sm, w, h, st } = E, d = [t[0] - R.c[0], t[1] - R.c[1], t[2] - R.c[2]], id = ++stamp;
  for (const p of R.idx) st[p] = id;
  for (const p of R.idx) { const i = p * 4; for (let k = 0; k < 3; k++) out[i + k] = o[i + k] + d[k]; }
  const edge = ++stamp;
  for (const p of R.idx) {
    const x = p % w;
    for (const n of [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, p - w, p + w]) {
      if (n < 0 || n >= w * h || st[n] === id || st[n] === edge || cdist(sm, n * 3, R.c) >= tol * 1.6) continue;
      st[n] = edge;
      const i = n * 4; for (let k = 0; k < 3; k++) out[i + k] = o[i + k] + d[k] * 0.5;
    }
  }
}

// 덩어리를 한 픽셀 넓힌 목록 (지울 때 가장자리 번짐까지 지우려고)
function grow(E, idx) {
  const { w, h, st } = E, id = ++stamp, outl = Array.from(idx);
  for (const p of idx) st[p] = id;
  for (const p of idx) {
    const x = p % w;
    for (const n of [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, p - w, p + w, x > 0 ? p - w - 1 : -1, x < w - 1 ? p - w + 1 : -1, x > 0 ? p + w - 1 : -1, x < w - 1 ? p + w + 1 : -1]) {
      if (n < 0 || n >= w * h || st[n] === id) continue;
      st[n] = id; outl.push(n);
    }
  }
  return outl;
}

// 구멍 메우기: 바깥에서부터 한 겹씩, 이미 아는 이웃 색의 평균으로 채우고 두 번 부드럽게 다듬는다
function inpaint(E, out, hole) {
  const { w, h, st, q } = E, N = w * h;
  const nb8 = (p) => { const x = p % w; return [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, p - w, p + w, x > 0 ? p - w - 1 : -1, x < w - 1 ? p - w + 1 : -1, x > 0 ? p + w - 1 : -1, x < w - 1 ? p + w + 1 : -1]; };
  const H = ++stamp;
  for (const p of hole) st[p] = H;
  const border = hole.filter((p) => nb8(p).some((n) => n >= 0 && n < N && st[n] !== H));
  const Q = ++stamp;
  let qh = 0, qt = 0;
  for (const p of border) { st[p] = Q; q[qt++] = p; }
  while (qh < qt) { const p = q[qh++]; for (const n of nb8(p)) if (n >= 0 && n < N && st[n] === H) { st[n] = Q; q[qt++] = n; } }
  const F = ++stamp;
  for (let k = 0; k < qt; k++) {
    const p = q[k];
    let r = 0, g = 0, b = 0, c = 0;
    for (const n of nb8(p)) { if (n < 0 || n >= N || st[n] === Q) continue; const i = n * 4; r += out[i]; g += out[i + 1]; b += out[i + 2]; c++; }
    if (c) { const i = p * 4; out[i] = r / c; out[i + 1] = g / c; out[i + 2] = b / c; }
    st[p] = F;
  }
  for (let pass = 0; pass < 2; pass++) for (let k = qt - 1; k >= 0; k--) {
    const p = q[k];
    let r = 0, g = 0, b = 0, c = 0;
    for (const n of nb8(p)) { if (n < 0 || n >= N) continue; const i = n * 4; r += out[i]; g += out[i + 1]; b += out[i + 2]; c++; }
    const i = p * 4; out[i] = r / c; out[i + 1] = g / c; out[i + 2] = b / c;
  }
}

// 덩어리를 (dx, dy)만큼 떨어진 곳에 붙이기
function paste(E, out, R, dx, dy) {
  const { o, w, h } = E;
  for (const p of R.idx) {
    const x = (p % w) + dx, y = ((p / w) | 0) + dy;
    if (x < 0 || y < 0 || x >= w || y >= h) continue;
    const i = p * 4, j = (y * w + x) * 4;
    out[j] = o[i]; out[j + 1] = o[i + 1]; out[j + 2] = o[i + 2];
  }
}

export const LOCAL_FX = ["flip", "rot", "zoom", "clone", "hue", "tone"];
export const FX = LOCAL_FX;
export const KINDS = ["paint", "paintAll", "move", "dup", "erase"];
export const FX_NAME = {
  flip: "뒤집기", rot: "돌리기", zoom: "확대", clone: "덮어쓰기", hue: "색 바꾸기", tone: "밝기 바꾸기",
  paint: "물체 색 바꾸기", paintAll: "같은 색 모두 바꾸기", move: "물체 옮기기", dup: "물체 복사하기", erase: "물체 지우기",
};
export const TOL = [12, 36, 90];      // 덩어리 찾는 범위 (최소, 기본, 최대)

// ── 관리자가 바꿀 곳을 고치는 편집기
// 바꾼 곳 하나 = { kind: "local"|"paint"|"paintAll"|"move"|"dup"|"erase", seed, parts:[{x,y,r}], ... }
//   local: x, y, r, want("auto"|방식), fx(실제로 적용된 방식), weak(티가 덜 남)
//   그 밖: px, py(누른 곳), tol(범위), dx, dy(옮기기·복사), R(찾은 덩어리)
// 고칠 때마다 원본에서 처음부터 다시 그린다. 씨앗이 같으면 결과도 같다.
export function makeEditor(cv, level = "normal") {
  let lv = LEVELS[level] || LEVELS.normal;
  const w = cv.width, h = cv.height, m = Math.min(w, h), WH = w * h;
  const o = cv.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, w, h).data;
  const E = { o, sm: blur3(o, w, h), w, h, st: new Float64Array(WH), q: new Int32Array(WH) };
  const out = new Uint8ClampedArray(o);
  const list = [];
  const rMin = Math.round(m * 0.02), rMax = Math.round(m * 0.14), gap = m * 0.012;

  const fit = (s) => {
    s.r = Math.round(Math.max(rMin, Math.min(rMax, s.r)));
    s.x = Math.round(Math.max(s.r + 1, Math.min(w - s.r - 2, s.x)));
    s.y = Math.round(Math.max(s.r + 1, Math.min(h - s.r - 2, s.y)));
    return s;
  };
  const clash = (parts, skip) => list.some((ch) => ch !== skip && ch.parts.some((q) => parts.some((p) => Math.hypot(p.x - q.x, p.y - q.y) < p.r + q.r + gap)));
  const ofR = (R) => { R.W = w; return partsFor(R, rMin); };

  // 덩어리 찾기 + 판정용 조각 계산. 실패하면 이유를 담은 문자열
  function prepare(ch, strict) {
    const minA = Math.round(WH * (strict ? 0.0012 : 0.0003));
    ch.mask = null;
    if (ch.kind === "local") { fit(ch); ch.parts = [{ x: ch.x, y: ch.y, r: ch.r }]; return clash(ch.parts, ch) ? "overlap" : null; }
    if (ch.kind === "paintAll") {
      const ps = floodAll(E, ch.px, ch.py, ch.tol, minA, WH * (strict ? 0.15 : 0.35), strict ? 13 : 24);
      if (!ps || !ps.length) return ps ? "small" : "big";
      if (strict && (ps.length < 2 || ps.length > 12 || ps.some((r) => r.area > WH * lv.obj * 1.5 || r.x1 - r.x0 > w * 0.25 || r.y1 - r.y0 > h * 0.25))) return "big";
      ch.R = { idx: Int32Array.from(ps.flatMap((r) => Array.from(r.idx))), c: ps[0].c };
      ch.parts = ps.map((r) => { const p = ofR(r); return p.length === 1 ? p[0] : { x: Math.round(r.cx), y: Math.round(r.cy), r: Math.max(rMin, Math.round(Math.sqrt(r.area / Math.PI) * 1.25)) }; });
      return clash(ch.parts, ch) ? "overlap" : null;
    }
    const big = ch.kind === "paint" ? (strict ? lv.paint : 0.2) : (strict ? lv.obj : 0.08);
    const R = flood(E, ch.px, ch.py, ch.tol, WH * big);
    if (!R || R.area > WH * big) return "big";
    if (R.area < minA) return "small";
    if (strict) {
      // 자동으로 고를 때는 그림답게 바뀌는 것만: 가장자리에 걸친 것, 길게 늘어진 띠, 둘레가 복잡한 것은 뺀다
      if (ch.kind !== "paint" && (R.x0 < 2 || R.y0 < 2 || R.x1 > w - 3 || R.y1 > h - 3)) return "edge";
      if (R.x1 - R.x0 > w * 0.35 || R.y1 - R.y0 > h * 0.35) return "big";
      if (ch.kind === "move" || ch.kind === "erase") {
        const ring = grow(E, R.idx).slice(R.idx.length), mean = [0, 0, 0];
        for (const p of ring) for (let k = 0; k < 3; k++) mean[k] += o[p * 4 + k] / ring.length;
        let spread = 0;
        for (const p of ring) spread += Math.hypot(o[p * 4] - mean[0], o[p * 4 + 1] - mean[1], o[p * 4 + 2] - mean[2]) / ring.length;
        if (spread > 40) return "busy";     // 빈자리를 메우면 얼룩이 질 곳
      }
    }
    ch.R = R;
    const here = ofR(R);
    if (ch.kind === "paint" || ch.kind === "erase") { ch.parts = here; return clash(here, ch) ? "overlap" : null; }
    // 옮기기·복사: 놓을 곳. 정하지 않았으면 물체 크기만큼 떨어진 아무 곳
    const bw = R.x1 - R.x0 + 1, bh = R.y1 - R.y0 + 1;
    const tries = ch.fixed ? [[ch.dx, ch.dy]] : Array.from({ length: 40 }, () => { const a = rand(0, Math.PI * 2), d = Math.max(bw, bh) * rand(0.9, 1.8) + m * 0.03; return [Math.round(Math.cos(a) * d), Math.round(Math.sin(a) * d)]; });
    for (const [dx, dy] of tries) {
      if (R.x0 + dx < 0 || R.y0 + dy < 0 || R.x1 + dx >= w || R.y1 + dy >= h) continue;
      const there = here.map((p) => ({ x: p.x + dx, y: p.y + dy, r: p.r }));
      const parts = ch.kind === "move" ? [...here, ...there] : there;
      if (Math.hypot(dx, dy) < Math.max(bw, bh) * 0.6 && ch.kind === "dup") continue;   // 복사본이 원래 물체와 겹치면 안 된다
      if (clash(parts, ch)) continue;
      ch.dx = dx; ch.dy = dy; ch.parts = parts;
      return null;
    }
    return ch.fixed ? (R.x0 + ch.dx < 0 || R.y0 + ch.dy < 0 || R.x1 + ch.dx >= w || R.y1 + ch.dy >= h ? "out" : "overlap") : "room";
  }

  function draw(ch) {
    rnd = seeded(ch.seed); L = lv;
    if (ch.kind === "local") {
      ch.weak = false;
      if (ch.want === "auto") { ch.fx = change(o, out, w, h, ch, ch.order || shuffle([...LOCAL_FX])); return; }
      const vs = shuffle(variants(o, w, h, ch, ch.want));
      for (const fn of vs) {
        paint(o, out, w, h, ch, fn);
        if (visible(o, out, w, ch)) { ch.fx = ch.want; return; }
        restore(o, out, w, ch);
      }
      ch.weak = true;
      if (vs.length) { paint(o, out, w, h, ch, vs[0]); ch.fx = ch.want; }
      else { paint(o, out, w, h, ch, variants(o, w, h, ch, "tone")[0]); ch.fx = "tone"; }
      return;
    }
    ch.fx = ch.kind;
    if (ch.kind === "paint" || ch.kind === "paintAll") return recolor(E, out, ch.R, pickColor(ch.R.c, lv.col), ch.tol);
    if (ch.kind === "erase" || ch.kind === "move") inpaint(E, out, grow(E, ch.R.idx));
    if (ch.kind === "move" || ch.kind === "dup") paste(E, out, ch.R, ch.dx, ch.dy);
  }

  function render() {
    out.set(o);
    for (const ch of list) draw(ch);
    rnd = Math.random;
  }

  // 새로 넣기. 실패하면 이유 문자열 ("overlap" | "big" | "small" | "edge" | "room" | "out")
  function put(ch, strict) {
    rnd = seeded(ch.seed ^ 0x5bd1e995);
    const err = prepare(ch, strict);
    rnd = Math.random;
    if (err) return err;
    list.push(ch);
    return null;
  }

  const ed = {
    w, h, list, rMin, rMax,
    orig: cv.toDataURL("image/jpeg", 0.85),
    defaultR: () => Math.round(m * (lv.r[0] + lv.r[1]) / 2),
    // (x, y)를 덮는 바뀐 곳 번호 (가장 작은 조각 기준), 없으면 -1
    at(x, y) {
      const px = Math.round(x), py = Math.round(y);
      if (px < 0 || py < 0 || px >= w || py >= h) return -1;
      // 물체 단위로 바꾼 곳은 실제 모양으로 (옮기기·복사는 놓은 자리도)
      for (let i = list.length - 1; i >= 0; i--) {
        const ch = list[i];
        if (!ch.R) continue;
        if (!ch.mask) {
          ch.mask = new Uint8Array(WH);
          const put1 = (dx, dy) => { for (const p of ch.R.idx) { const xx = (p % w) + dx, yy = ((p / w) | 0) + dy; if (xx >= 0 && yy >= 0 && xx < w && yy < h) ch.mask[yy * w + xx] = 1; } };
          if (ch.kind !== "dup") put1(0, 0);
          if (ch.kind === "move" || ch.kind === "dup") put1(ch.dx, ch.dy);
        }
        if (ch.mask[py * w + px]) return i;
      }
      let best = -1, br = Infinity;
      list.forEach((ch, i) => ch.parts.forEach((p) => { if (Math.hypot(p.x - x, p.y - y) <= p.r && p.r < br) { br = p.r; best = i; } }));
      return best;
    },
    fits: (s, skip) => !clash([fit({ ...s })], skip),
    // spec: { kind, x, y, r?, want?, dx?, dy? }  kind가 local이면 동그라미 안만 바꾼다
    add(spec) {
      const ch = spec.kind === "local"
        ? { kind: "local", x: spec.x, y: spec.y, r: spec.r || ed.defaultR(), want: spec.want || "auto", seed: newSeed() }
        : { kind: spec.kind, px: Math.max(0, Math.min(w - 1, spec.x)), py: Math.max(0, Math.min(h - 1, spec.y)), tol: spec.tol || TOL[1], seed: newSeed(),
            fixed: spec.dx != null, dx: spec.dx, dy: spec.dy };
      const err = put(ch, false);
      if (!err) render();
      return err;
    },
    // 무늬가 있는 곳과 물체를 골라 n군데 더한다. 더한 개수를 돌려준다
    auto(n) {
      L = lv;
      const plan = shuffle(["paint", "move", "local", "erase", "paint", "dup", "local", "move", "local", "erase", "paint", "local"]).slice(0, n);
      if (n >= 4 && Math.random() < 0.6) plan[0] = "paintAll";
      const order = shuffle([...LOCAL_FX]);
      let added = 0, li = 0;
      for (const kind of plan) {
        let ok = false;
        if (kind !== "local") {
          for (let k = 0; k < 140 && !ok; k++) {
            const x = Math.random() * w, y = Math.random() * h;
            if (ed.at(x, y) >= 0) continue;
            ok = !put({ kind, px: x, py: y, tol: TOL[1], seed: newSeed() }, true);
          }
        }
        if (!ok) {            // 알맞은 물체가 없으면 동그라미 안만 바꾼다
          rnd = Math.random;
          const [s] = pickSpots(o, w, h, 1, list.flatMap((ch) => ch.parts));
          if (s) { s.kind = "local"; s.want = "auto"; s.seed = newSeed(); s.order = [...order.slice(li % 6), ...order.slice(0, li % 6)]; li++; ok = !put(s, true); }
        }
        if (ok) added++;
      }
      render();
      return added;
    },
    // 동그라미 자리·크기·방식, 또는 덩어리 범위 고치기. 실패하면 이유 문자열
    update(i, chg) {
      const ch = list[i], keep = { ...ch };
      Object.assign(ch, chg);
      rnd = seeded(ch.seed ^ 0x5bd1e995);
      const err = prepare(ch, false);
      rnd = Math.random;
      if (err) { Object.keys(ch).forEach((k) => delete ch[k]); Object.assign(ch, keep); return err; }
      render();
      return null;
    },
    // 같은 방식으로 다르게 (다른 색, 다른 놓을 곳, 다른 뒤집는 방향 등)
    redo(i) {
      const ch = list[i];
      ch.seed = newSeed();
      if ((ch.kind === "move" || ch.kind === "dup") && !ch.fixed) { const keep = { dx: ch.dx, dy: ch.dy, parts: ch.parts }; if (ed.update(i, {})) Object.assign(ch, keep); }
      render();
    },
    remove(i) { list.splice(i, 1); render(); },
    clear() { list.length = 0; render(); },
    setLevel(level) { lv = LEVELS[level] || LEVELS.normal; render(); },
    // 지금 상태 → 한 판 { w, h, spots:[{x,y,r,fx,parts?}], orig, mod }
    round() {
      const c2 = document.createElement("canvas");
      c2.width = w; c2.height = h;
      c2.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(out), w, h), 0, 0);
      return {
        w, h, orig: ed.orig, mod: c2.toDataURL("image/jpeg", 0.85),
        spots: list.map((ch) => {
          const p = ch.parts[0];
          return ch.parts.length > 1 ? { x: p.x, y: p.y, r: p.r, fx: ch.fx, parts: ch.parts.map(({ x, y, r }) => ({ x, y, r })) } : { x: p.x, y: p.y, r: p.r, fx: ch.fx };
        }),
      };
    },
  };
  render();
  return ed;
}

export const ADD_ERR = {
  overlap: "다른 바뀐 곳과 겹쳐요. 조금 떨어진 곳을 골라 주세요.",
  big: "그 자리는 덩어리가 너무 커요(하늘·땅 등). 범위를 줄이거나 다른 물체를 눌러 주세요.",
  small: "그 자리는 덩어리가 너무 작아요. 범위를 늘리거나 다른 물체를 눌러 주세요.",
  edge: "그림 가장자리에 걸친 물체예요.",
  room: "옮길 빈자리를 찾지 못했어요. 놓을 곳까지 끌어서 정해 주세요.",
  out: "놓을 곳이 그림 밖으로 나가요.",
};

// 캔버스 → 무작위로 n군데 바꾼 한 판
export function makeRound(cv, n = 5, level = "normal") {
  const ed = makeEditor(cv, level);
  ed.auto(n);
  return ed.round();
}

export const isJpeg = (s) => typeof s === "string" && s.startsWith("data:image/jpeg;base64,");
