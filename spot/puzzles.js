// 틀린그림찾기: 코드로 그린 준비된 그림 50장.
// 그림을 그릴 때 "바꿀 수 있는 곳(후보)"을 함께 정해 두고, 고른 후보만 다르게 그려서 바뀐 그림을 만든다.
// 덧칠이 아니라 처음부터 다르게 그리므로 자연스럽다.
//
// 규칙: 후보를 켜든 끄든 난수를 똑같이 뽑아야 두 그림이 나머지는 똑같다.
//       그래서 물체마다 쓸 값(다른 색 등)을 먼저 모두 뽑고, 그다음에 d()로 후보를 묻는다.

export const W = 1200, H = 800;     // 그리는 좌표. 보낼 때는 960x640으로 줄인다

// ── 그리기 도구
function kit(x, seed, active, out) {
  let s = (seed >>> 0) || 1;
  const R = () => {
    s = (s + 0x6D2B79F5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  let n = 0;
  const TAU = Math.PI * 2;
  const g = {
    x, R, TAU,
    rr: (a, b) => a + R() * (b - a),
    ri: (a, b) => Math.floor(a + R() * (b - a + 1)),
    pick: (a) => a[Math.floor(R() * a.length)],
    chance: (p) => R() < p,
    hsl: (h, sa = 70, l = 55, a = 1) => `hsla(${((h % 360) + 360) % 360},${sa}%,${l}%,${a})`,
    // 후보 등록. parts: [x, y, r] 여러 개 (옮긴 물체는 원래 자리와 새 자리). 켜져 있으면 true
    d(label, ...parts) {
      const id = n++;
      if (out) out.push({ id, label, parts: parts.map(([px, py, pr]) => ({ x: px, y: py, r: pr })) });
      return active.has(id);
    },
    circ(cx, cy, r, f, st, lw) { x.beginPath(); x.arc(cx, cy, Math.max(0.1, r), 0, TAU); if (f) { x.fillStyle = f; x.fill(); } if (st) { x.lineWidth = lw || 2; x.strokeStyle = st; x.stroke(); } },
    ell(cx, cy, rx, ry, f, rot = 0) { x.beginPath(); x.ellipse(cx, cy, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU); x.fillStyle = f; x.fill(); },
    rect(a, b, w, h, f) { x.fillStyle = f; x.fillRect(a, b, w, h); },
    rrect(a, b, w, h, r, f) { x.beginPath(); x.roundRect(a, b, w, h, r); x.fillStyle = f; x.fill(); },
    poly(pts, f) { x.beginPath(); x.moveTo(...pts[0]); for (const p of pts.slice(1)) x.lineTo(...p); x.closePath(); x.fillStyle = f; x.fill(); },
    line(pts, st, lw, dash) { x.beginPath(); x.moveTo(...pts[0]); for (const p of pts.slice(1)) x.lineTo(...p); x.strokeStyle = st; x.lineWidth = lw; x.lineCap = "round"; x.lineJoin = "round"; x.setLineDash(dash || []); x.stroke(); x.setLineDash([]); },
    arc(cx, cy, r, a0, a1, st, lw) { x.beginPath(); x.arc(cx, cy, r, a0, a1); x.strokeStyle = st; x.lineWidth = lw; x.lineCap = "round"; x.stroke(); },
    pie(cx, cy, r, a0, a1, f) { x.beginPath(); x.moveTo(cx, cy); x.arc(cx, cy, r, a0, a1); x.closePath(); x.fillStyle = f; x.fill(); },
    text(t, tx, ty, size, f, align = "center") { x.font = `900 ${size}px "Arial Black", Arial, sans-serif`; x.textAlign = align; x.textBaseline = "middle"; x.fillStyle = f; x.fillText(t, tx, ty); },
    grad(y0, y1, stops) { const gr = x.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, c]) => gr.addColorStop(o, c)); return gr; },
    sky(y1, top, bottom) { g.rect(0, 0, W, y1, g.grad(0, y1, [[0, top], [1, bottom]])); },
    with(tx, ty, sx, sy, fn) { x.save(); x.translate(tx, ty); x.scale(sx, sy); fn(); x.restore(); },
  };
  return g;
}

// 여러 번 쓰는 무늬
const star5 = (g, cx, cy, r, f) => { const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? r * 0.45 : r; p.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d]); } g.poly(p, f); };

// ── 물체들. 각 물체는 자기 후보를 스스로 등록한다
const O = {
  cloud(g, cx, cy, k, o = {}) {
    const puffs = Array.from({ length: 5 }, (_, i) => [(i - 2) * 26 * k, (i % 2 ? -12 : 4) * k, (24 + g.R() * 10) * k]);
    const col = o.col || "#fff";
    const gone = g.d("구름 없어짐", [cx, cy - 4 * k, 78 * k]);
    const extra = g.d("구름 모양", [cx + 72 * k, cy + 2 * k, 30 * k]);
    if (gone) return;
    for (const [dx, dy, r] of puffs) g.circ(cx + dx, cy + dy, r, col);
    if (extra) g.circ(cx + 70 * k, cy + 4 * k, 22 * k, col);
  },
  sun(g, cx, cy, r, o = {}) {
    const col = o.col || "#ffd84a", alt = o.alt || "#ff8a3d", rays = g.ri(10, 14);
    const dCol = g.d("해 색", [cx, cy, r * 1.05]);
    const dRay = g.d("햇살 개수", [cx, cy, r * 1.7]);
    const n = dRay ? rays - 3 : rays;
    for (let i = 0; i < n; i++) { const a = (i * g.TAU) / n; g.line([[cx + Math.cos(a) * r * 1.2, cy + Math.sin(a) * r * 1.2], [cx + Math.cos(a) * r * 1.6, cy + Math.sin(a) * r * 1.6]], dCol ? alt : col, r * 0.09); }
    g.circ(cx, cy, r, dCol ? alt : col);
  },
  moon(g, cx, cy, r, o = {}) {
    const sky = o.sky || "#101845";
    const dShape = g.d("달 모양", [cx, cy, r * 1.05]);
    g.circ(cx, cy, r, "#fff4c4");
    if (dShape) g.circ(cx + r * 0.45, cy - r * 0.2, r * 0.85, sky);
    else { g.circ(cx - r * 0.3, cy - r * 0.25, r * 0.17, "#e8dca6"); g.circ(cx + r * 0.3, cy + r * 0.3, r * 0.22, "#e8dca6"); }
  },
  bird(g, bx, by, k = 1, col = "#333") {
    const gone = g.d("새 없어짐", [bx, by, 22 * k]);
    if (gone) return;
    g.line([[bx - 16 * k, by], [bx - 6 * k, by - 8 * k], [bx, by]], col, 3 * k);
    g.line([[bx, by], [bx + 6 * k, by - 8 * k], [bx + 16 * k, by]], col, 3 * k);
  },
  house(g, hx, hy, w, h, o = {}) {
    const wall = o.wall || g.hsl(g.rr(0, 360), g.rr(40, 70), g.rr(55, 70));
    const rh = g.rr(0, 360), roof = o.snow ? "#f4f8ff" : g.hsl(rh, 50, 35), roofAlt = g.hsl(rh + g.rr(120, 240), 55, 40);
    const doorH = g.rr(0, 40), door = g.hsl(doorH, 55, 28), doorAlt = g.hsl(doorH + g.rr(150, 220), 55, 42);
    const hasChim = g.chance(0.7), wi = g.ri(0, 1), lit = [g.chance(0.7), g.chance(0.7)];
    const curtain = g.hsl(g.rr(0, 360), 60, 60), curtainAlt = g.hsl(g.rr(0, 360), 60, 60);
    const cx = hx + w * 0.72, cy = hy - h - w * 0.2;
    const win = [hx + 12 + 13, hx + w - 38 + 13];
    const dRoof = g.d("지붕 색", [hx + w / 2, hy - h - w * 0.22, w * 0.42]);
    const dWin = g.d("창문 하나 없어짐", [win[wi], hy - h + 31, 22]);
    const dDoor = g.d("문 색", [hx + w / 2, hy - 23, 25]);
    const dChim = g.d(hasChim ? "굴뚝 없어짐" : "굴뚝 생김", [cx + 8, cy - 4, 26]);
    const dCur = g.d("커튼 색", [win[1 - wi], hy - h + 31, 20]);
    if (hasChim !== dChim) { g.rect(cx, cy - 26, 16, 40, "#8a4b3a"); if (o.snow) g.rect(cx - 2, cy - 30, 20, 7, "#fff"); }
    g.rect(hx, hy - h, w, h, wall);
    g.poly([[hx - 14, hy - h], [hx + w / 2, hy - h - w * 0.55], [hx + w + 14, hy - h]], o.snow ? (dRoof ? "#ffd2e0" : roof) : dRoof ? roofAlt : roof);
    [0, 1].forEach((i) => {
      if (i === wi && dWin) return;
      const glass = o.night ? (lit[i] ? "#ffe08a" : "#2a3157") : "#e8f6ff";
      g.rect(win[i] - 13, hy - h + 18, 26, 26, glass);
      g.line([[win[i], hy - h + 18], [win[i], hy - h + 44]], "#6b4a2a", 3);
      g.line([[win[i] - 13, hy - h + 31], [win[i] + 13, hy - h + 31]], "#6b4a2a", 3);
      if (i !== wi) { const cc = dCur ? curtainAlt : curtain; g.rect(win[i] - 13, hy - h + 18, 7, 26, cc); g.rect(win[i] + 6, hy - h + 18, 7, 26, cc); }
    });
    g.rect(hx + w / 2 - 14, hy - 46, 28, 46, dDoor ? doorAlt : door);
    g.circ(hx + w / 2 + 8, hy - 22, 3, "#fd3");
  },
  tree(g, tx, ty, k = 1, o = {}) {
    const hue = o.autumn ? g.rr(15, 45) : g.rr(90, 140), alt = o.autumn ? g.rr(90, 130) : g.rr(15, 45);
    const ls = [g.rr(30, 42), g.rr(34, 46), g.rr(34, 46)];
    const fr = Array.from({ length: 3 }, () => [g.rr(-25, 25), g.rr(45, 90), g.chance(o.fruit ?? 0.5)]);
    const add = [g.rr(-22, 22), g.rr(50, 85)];
    const gone = g.d("나무 없어짐", [tx, ty - 55 * k, 62 * k]);
    const dCol = g.d("나뭇잎 색", [tx, ty - 62 * k, 50 * k]);
    const dFruit = g.d("열매 하나 더", [tx + add[0] * k, ty - add[1] * k, 13 * k]);
    if (gone) return;
    const h = dCol ? alt : hue, sat = o.winter ? 10 : 55;
    g.rect(tx - 7 * k, ty - 44 * k, 14 * k, 44 * k, "#6b4423");
    g.circ(tx, ty - 66 * k, 34 * k, g.hsl(h, sat, ls[0]));
    g.circ(tx - 20 * k, ty - 52 * k, 22 * k, g.hsl(h, sat, ls[1]));
    g.circ(tx + 20 * k, ty - 54 * k, 24 * k, g.hsl(h, sat, ls[2]));
    const fc = o.autumn ? "#8b2c1a" : "#e33";
    for (const [dx, dy, on] of fr) if (on) g.circ(tx + dx * k, ty - dy * k, 5 * k, fc);
    if (dFruit) g.circ(tx + add[0] * k, ty - add[1] * k, 6 * k, fc);
  },
  pine(g, tx, ty, k = 1, o = {}) {
    const hue = o.hue ?? g.rr(110, 150), l0 = g.rr(20, 28);
    const orn = o.xmas ? Array.from({ length: 6 }, (_, i) => [g.rr(-30, 30) * (1 - i / 7), 30 + i * 14, g.pick(["#e33", "#fd3", "#39f", "#f6c"])]) : [];
    const oi = g.ri(0, Math.max(0, orn.length - 1)), ornAlt = g.pick(["#7d3cff", "#2ecc71", "#fff"]);
    const gone = o.xmas ? false : g.d("나무 없어짐", [tx, ty - 60 * k, 52 * k]);
    const dOrn = o.xmas ? g.d("장식 색", [tx + orn[oi][0] * k, ty - orn[oi][1] * k, 11 * k]) : false;
    const dStar = o.xmas ? g.d("꼭대기 별 없어짐", [tx, ty - 132 * k, 18 * k]) : false;
    if (gone) return;
    g.rect(tx - 6 * k, ty - 24 * k, 12 * k, 24 * k, "#5a3a1e");
    for (let i = 0; i < 3; i++) g.poly([[tx - (46 - i * 10) * k, ty - (20 + i * 34) * k], [tx, ty - (80 + i * 34) * k], [tx + (46 - i * 10) * k, ty - (20 + i * 34) * k]], g.hsl(hue, o.snow ? 25 : 45, l0 + i * 6));
    if (o.snow) for (let i = 0; i < 3; i++) g.poly([[tx - 14 * k, ty - (66 + i * 34) * k], [tx, ty - (80 + i * 34) * k], [tx + 14 * k, ty - (66 + i * 34) * k]], "#fff");
    orn.forEach(([dx, dy, c], i) => g.circ(tx + dx * k, ty - dy * k, 6 * k, i === oi && dOrn ? ornAlt : c));
    if (o.xmas && !dStar) star5(g, tx, ty - 132 * k, 13 * k, "#ffd84a");
  },
  flower(g, fx, fy, r, cand) {
    const h = g.rr(0, 360), alt = h + g.rr(100, 260);
    const dCol = cand ? g.d("꽃 색", [fx, fy, r * 2.2]) : false;
    g.line([[fx, fy], [fx, fy + r * 4]], "#3a7a2a", r * 0.5);
    const col = g.hsl(dCol ? alt : h, 80, 62);
    for (let i = 0; i < 5; i++) { const a = (i * g.TAU) / 5; g.circ(fx + Math.cos(a) * r, fy + Math.sin(a) * r, r * 0.8, col); }
    g.circ(fx, fy, r * 0.6, "#ffd84a");
  },
  person(g, px, py, k = 1, o = {}) {
    const skin = g.pick(["#f1c27d", "#e0ac69", "#c68642", "#ffdbac"]);
    const legs = g.pick(["#334", "#2a4f8a", "#555"]);
    const sh = g.rr(0, 360), shirt = g.hsl(sh, 65, 52), shirtAlt = g.hsl(sh + g.rr(120, 240), 65, 52);
    const hair = g.pick(["#222", "#5b3a1c", "#b5651d", "#e8c26a"]);
    const hasHat = g.chance(0.4), hat = g.hsl(g.rr(0, 360), 60, 45);
    const dShirt = g.d("옷 색", [px, py - 40 * k, 20 * k]);
    const dHat = g.d(hasHat ? "모자 없어짐" : "모자 생김", [px, py - 80 * k, 16 * k]);
    g.rect(px - 8 * k, py - 24 * k, 7 * k, 24 * k, legs);
    g.rect(px + 1 * k, py - 24 * k, 7 * k, 24 * k, legs);
    g.rect(px - 11 * k, py - 56 * k, 22 * k, 34 * k, dShirt ? shirtAlt : shirt);
    g.line([[px - 11 * k, py - 52 * k], [px - 19 * k, py - 30 * k]], skin, 5 * k);
    g.line([[px + 11 * k, py - 52 * k], [px + 19 * k, py - 30 * k]], skin, 5 * k);
    g.circ(px, py - 68 * k, 12 * k, skin);
    g.x.beginPath(); g.x.arc(px, py - 70 * k, 12.5 * k, Math.PI, g.TAU); g.x.fillStyle = hair; g.x.fill();
    if (hasHat !== dHat) { g.rect(px - 15 * k, py - 78 * k, 30 * k, 4 * k, hat); g.rect(px - 9 * k, py - 90 * k, 18 * k, 13 * k, hat); }
  },
  car(g, cx, cy, k = 1, o = {}) {
    const h = o.hue ?? g.rr(0, 360), col = g.hsl(h, 70, 50), alt = g.hsl(h + g.rr(120, 240), 70, 50);
    const dCol = g.d("자동차 색", [cx, cy - 26 * k, 46 * k]);
    const dLight = g.d(o.night ? "자동차 불 꺼짐" : "자동차 바퀴 색", o.night ? [cx + 46 * (o.dir || 1) * k, cy - 19 * k, 14 * k] : [cx - 28 * (o.dir || 1) * k, cy - 4 * k, 13 * k]);
    const c = dCol ? alt : col, dir = o.dir || 1;
    g.with(cx, cy, dir, 1, () => {
      g.rect(-50 * k, -26 * k, 100 * k, 22 * k, c);
      g.poly([[-30 * k, -26 * k], [-18 * k, -46 * k], [22 * k, -46 * k], [34 * k, -26 * k]], c);
      g.rect(-14 * k, -42 * k, 16 * k, 14 * k, "#bde"); g.rect(6 * k, -42 * k, 16 * k, 14 * k, "#bde");
      [-28, 28].forEach((wx) => { g.circ(wx * k, -4 * k, 11 * k, "#222"); g.circ(wx * k, -4 * k, 6 * k, !o.night && dLight && wx < 0 ? "#f5c400" : "#aaa"); });
      const on = !(o.night && dLight);
      g.rect(40 * k, -24 * k, 10 * k, 10 * k, on ? "#ffe680" : "#665");
    });
  },
  balloon(g, bx, by, k = 1) {
    const h = g.rr(0, 360), alt = h + g.rr(120, 240), sx = g.rr(-20, 20);
    const gone = g.d("풍선 없어짐", [bx, by + 10 * k, 34 * k]);
    const dCol = g.d("풍선 색", [bx, by, 26 * k]);
    if (gone) return;
    const col = g.hsl(dCol ? alt : h, 80, 58);
    g.line([[bx, by + 34 * k], [bx + sx * k, by + 130 * k]], "rgba(80,80,80,.7)", 1.5);
    g.ell(bx, by, 22 * k, 30 * k, col);
    g.poly([[bx - 5 * k, by + 34 * k], [bx + 5 * k, by + 34 * k], [bx, by + 28 * k]], col);
    g.ell(bx - 7 * k, by - 10 * k, 5 * k, 9 * k, "rgba(255,255,255,.5)");
  },
  fish(g, fx, fy, k, o = {}) {
    const h = g.rr(0, 360), alt = h + g.rr(110, 250), dir = g.pick([1, -1]);
    const gone = g.d("물고기 없어짐", [fx - 8 * dir * k, fy, 42 * k]);
    const dCol = g.d("물고기 색", [fx, fy, 30 * k]);
    const dDir = g.d("물고기 방향", [fx - 8 * dir * k, fy, 40 * k]);
    const dStripe = g.d("물고기 줄무늬", [fx - 4 * dir * k, fy, 18 * k]);
    if (gone) return;
    const col = g.hsl(dCol ? alt : h, 80, 58), d = dDir ? -dir : dir;
    g.with(fx, fy, d * k, k, () => {
      g.poly([[-24, 0], [-46, -16], [-42, 0], [-46, 16]], col);
      g.ell(0, 0, 30, 16, col);
      g.x.fillStyle = "rgba(255,255,255,.5)";
      for (let i = 0; i < (dStripe ? 1 : 3); i++) g.x.fillRect(-12 + i * 9, -13, 4, 26);
      g.poly([[-4, -14], [8, -26], [12, -12]], col);
      g.circ(17, -4, 5, "#fff"); g.circ(18, -4, 2.5, "#000");
    });
  },
  boat(g, bx, by, k = 1) {
    const hull = g.pick(["#c0392b", "#8e5a2b", "#2c3e50", "#16a085"]), sh = g.rr(0, 360), sail2 = g.hsl(sh, 70, 60), sailAlt = g.hsl(sh + g.rr(120, 240), 70, 60);
    const gone = g.d("배 없어짐", [bx, by - 30 * k, 52 * k]);
    const dSail = g.d("돛 색", [bx - 14 * k, by - 32 * k, 20 * k]);
    const dFlag = g.d("깃발 생김", [bx + 12 * k, by - 76 * k, 14 * k]);
    if (gone) return;
    g.poly([[bx - 40 * k, by], [bx + 40 * k, by], [bx + 28 * k, by + 16 * k], [bx - 28 * k, by + 16 * k]], hull);
    g.poly([[bx, by - 70 * k], [bx, by - 4 * k], [bx + 36 * k, by - 4 * k]], "#fff");
    g.poly([[bx - 2 * k, by - 60 * k], [bx - 2 * k, by - 4 * k], [bx - 30 * k, by - 4 * k]], dSail ? sailAlt : sail2);
    g.line([[bx, by - 72 * k], [bx, by]], "#333", 3 * k);
    if (dFlag) g.poly([[bx + 1 * k, by - 84 * k], [bx + 24 * k, by - 77 * k], [bx + 1 * k, by - 70 * k]], "#e33");
  },
  umbrella(g, ux, uy, k = 1) {
    const h = g.rr(0, 360), alt = h + g.rr(120, 240), n = g.ri(6, 8);
    const gone = g.d("파라솔 없어짐", [ux, uy - 80 * k, 105 * k]);
    const dCol = g.d("파라솔 색", [ux, uy - 120 * k, 80 * k]);
    if (gone) return;
    g.line([[ux, uy - 90 * k], [ux, uy + 40 * k]], "#555", 5 * k);
    for (let i = 0; i < n; i++) g.pie(ux, uy - 90 * k, 85 * k, Math.PI + (i * Math.PI) / n, Math.PI + ((i + 1) * Math.PI) / n, i % 2 ? "#fff" : g.hsl(dCol ? alt : h, 75, 55));
  },
  snowman(g, sx, sy, k = 1) {
    const hh = g.rr(0, 360), hat = g.hsl(hh, 50, 25), hatAlt = g.hsl(hh + g.rr(120, 240), 70, 45);
    const sc = g.rr(0, 360), scarf = g.hsl(sc, 75, 50), scarfAlt = g.hsl(sc + g.rr(120, 240), 75, 50);
    const dHat = g.d("모자 색", [sx, sy - 150 * k, 26 * k]);
    const dNose = g.d("당근 코 없어짐", [sx + 10 * k, sy - 110 * k, 14 * k]);
    const dScarf = g.d("목도리 색", [sx, sy - 90 * k, 24 * k]);
    const dBtn = g.d("단추 개수", [sx, sy - 52 * k, 20 * k]);
    const dArm = g.d("팔 없어짐", [sx + 52 * k, sy - 72 * k, 24 * k]);
    g.circ(sx, sy - 34 * k, 40 * k, "#fff"); g.circ(sx, sy - 98 * k, 28 * k, "#fff"); g.circ(sx, sy - 112 * k, 0.1, "#fff");
    g.circ(sx, sy - 34 * k, 40 * k, null, "#cfdbe6", 2); g.circ(sx, sy - 98 * k, 28 * k, null, "#cfdbe6", 2);
    for (let i = 0; i < (dBtn ? 2 : 3); i++) g.circ(sx, sy - (64 - i * 12) * k, 4 * k, "#333");
    g.rect(sx - 26 * k, sy - 84 * k, 52 * k, 9 * k, dScarf ? scarfAlt : scarf);
    g.circ(sx - 9 * k, sy - 106 * k, 3.5 * k, "#222"); g.circ(sx + 9 * k, sy - 106 * k, 3.5 * k, "#222");
    if (!dNose) g.poly([[sx, sy - 100 * k], [sx + 22 * k, sy - 97 * k], [sx, sy - 94 * k]], "#f39c12");
    g.line([[sx - 36 * k, sy - 62 * k], [sx - 64 * k, sy - 84 * k]], "#6b4423", 4 * k);
    if (!dArm) g.line([[sx + 36 * k, sy - 62 * k], [sx + 64 * k, sy - 84 * k]], "#6b4423", 4 * k);
    const hc = dHat ? hatAlt : hat;
    g.rect(sx - 26 * k, sy - 128 * k, 52 * k, 7 * k, hc); g.rect(sx - 16 * k, sy - 162 * k, 32 * k, 36 * k, hc);
  },
  mushroom(g, mx, my, k = 1) {
    const h = g.pick([0, 0, 25, 280]), alt = g.pick([210, 120, 50]), dots = g.ri(3, 4);
    const dCap = g.d("버섯 색", [mx, my - 22 * k, 20 * k]);
    const dDot = g.d("버섯 점 개수", [mx, my - 26 * k, 16 * k]);
    g.rect(mx - 5 * k, my - 18 * k, 10 * k, 18 * k, "#f5f0e1");
    g.x.beginPath(); g.x.arc(mx, my - 18 * k, 18 * k, Math.PI, g.TAU); g.x.fillStyle = g.hsl(dCap ? alt : h, 70, 50); g.x.fill();
    const pos = [[-8, -26], [6, -24], [-1, -32], [10, -29]];
    for (let i = 0; i < (dDot ? dots - 1 : dots); i++) g.circ(mx + pos[i][0] * k, my + pos[i][1] * k, 2.7 * k, "#fff");
  },
  rabbit(g, bx, by, k = 1, col = "#f0f0f0") {
    const dir = g.pick([1, -1]);
    const gone = g.d("토끼 없어짐", [bx + 8 * dir * k, by - 16 * k, 34 * k]);
    const dEar = g.d("토끼 귀 하나", [bx + 20 * dir * k, by - 34 * k, 13 * k]);
    if (gone) return;
    g.with(bx, by, dir, 1, () => {
      g.ell(0, 0, 22 * k, 16 * k, col); g.circ(18 * k, -12 * k, 11 * k, col);
      g.ell(16 * k, -32 * k, 4 * k, 12 * k, col);
      if (!dEar) g.ell(24 * k, -30 * k, 4 * k, 12 * k, col, 0.3);
      g.circ(22 * k, -13 * k, 2 * k, "#000"); g.circ(-21 * k, -2 * k, 5 * k, "#fff");
    });
  },
  duck(g, dx, dy, k = 1) {
    const dir = g.pick([1, -1]);
    const dDir = g.d("오리 방향", [dx + 4 * dir * k, dy - 6 * k, 26 * k]);
    const d = dDir ? -dir : dir;
    g.with(dx, dy, d, 1, () => {
      g.ell(0, 0, 18 * k, 11 * k, "#fff"); g.circ(14 * k, -10 * k, 8 * k, "#fff");
      g.poly([[21 * k, -11 * k], [30 * k, -8 * k], [21 * k, -6 * k]], "#f39c12"); g.circ(16 * k, -12 * k, 1.6 * k, "#000");
    });
  },
  bench(g, bx, by, k = 1) {
    const h = g.rr(15, 35), alt = g.rr(180, 230);
    const dCol = g.d("벤치 색", [bx + 55 * k, by - 6 * k, 40 * k]);
    const c = g.hsl(dCol ? alt : h, 55, 35);
    g.rect(bx, by, 110 * k, 10 * k, c); g.rect(bx, by - 26 * k, 110 * k, 8 * k, c);
    g.rect(bx + 8 * k, by + 10 * k, 6 * k, 22 * k, "#444"); g.rect(bx + 96 * k, by + 10 * k, 6 * k, 22 * k, "#444");
  },
  lamp(g, lx, ly, k = 1, o = {}) {
    const dOn = g.d(o.night ? "가로등 꺼짐" : "가로등 머리", [lx, ly - 124 * k, (o.night ? 30 : 18) * k]);
    g.rect(lx - 3 * k, ly - 120 * k, 6 * k, 120 * k, "#333");
    if (o.night) { const on = !dOn; g.circ(lx, ly - 124 * k, 12 * k, on ? "#ffeaa0" : "#555"); if (on) g.circ(lx, ly - 124 * k, 30 * k, "rgba(255,234,160,.18)"); }
    else { g.rect(lx - 12 * k, ly - 132 * k, 24 * k, 16 * k, "#333"); g.rect(lx - 9 * k, ly - 129 * k, 18 * k, 10 * k, dOn ? "#9fd3ff" : "#fff3a0"); }
  },
  building(g, bx, top, w, base, o = {}) {
    const col = g.hsl(g.rr(o.hue0 ?? 210, o.hue1 ?? 260), o.sat ?? 25, g.rr(o.l0 ?? 14, o.l1 ?? 24));
    const ant = g.chance(0.35);
    const wins = [];
    for (let wy = top + 16; wy < base - 20; wy += 26) for (let wx = bx + 10; wx < bx + w - 18; wx += 22) wins.push([wx, wy, g.chance(o.litP ?? 0.55), g.pick(o.litCols || ["#ffd76a", "#ffe9a8", "#fff3c4", "#8fd3ff"])]);
    const ti = g.ri(0, wins.length - 1);
    const dWin = wins.length ? g.d(wins[ti][2] ? "창문 불 꺼짐" : "창문 불 켜짐", [wins[ti][0] + 6, wins[ti][1] + 7, 13]) : false;
    const dAnt = ant ? g.d("안테나 불 색", [bx + w / 2, top - 42, 12]) : false;
    g.rect(bx, top, w, base - top, col);
    if (ant) { g.rect(bx + w / 2 - 2, top - 40, 4, 40, "#889"); g.circ(bx + w / 2, top - 42, 5, dAnt ? "#3f6" : "#f44"); }
    wins.forEach(([wx, wy, on, c], i) => { const lit = i === ti && dWin ? !on : on; g.rect(wx, wy, 12, 14, lit ? c : o.dark || "#1b1e3a"); });
  },
  planet(g, px, py, r, o = {}) {
    const h = g.rr(0, 360), alt = h + g.rr(100, 260), ring = g.chance(0.5), rh = g.rr(0, 360);
    const dCol = g.d("행성 색", [px, py, r]);
    const dRing = g.d(ring ? "행성 고리 없어짐" : "행성 고리 생김", [px, py, r * 1.85]);
    const hh = dCol ? alt : h;
    g.circ(px, py, r, g.hsl(hh, 60, 55));
    g.x.save(); g.x.beginPath(); g.x.arc(px, py, r, 0, g.TAU); g.x.clip();
    for (let k = -3; k <= 3; k++) g.rect(px - r, py + (k * r) / 3.5, r * 2, r / 9, g.hsl(hh + 20, 50, 40, 0.6));
    g.circ(px + r * 0.4, py + r * 0.4, r, "rgba(0,0,0,.25)"); g.x.restore();
    if (ring !== dRing) { g.x.beginPath(); g.x.ellipse(px, py, r * 1.8, r * 0.45, -0.3, 0, g.TAU); g.x.strokeStyle = g.hsl(rh, 60, 75, 0.85); g.x.lineWidth = r * 0.12; g.x.stroke(); }
  },
  rocket(g, rx, ry, rot, k = 1) {
    const fin = g.pick(["#e74c3c", "#3498db", "#9b59b6"]), finAlt = g.pick(["#2ecc71", "#f1c40f"]);
    const c = Math.cos(rot), s = Math.sin(rot), at = (dx, dy) => [rx + (dx * c - dy * s) * k, ry + (dx * s + dy * c) * k];
    const dWin = g.d("로켓 창문 색", [...at(0, -10), 20 * k]);
    const dFire = g.d("로켓 불꽃 없어짐", [...at(0, 115), 32 * k]);
    const dFin = g.d("로켓 날개 색", [...at(0, 85), 50 * k]);
    g.x.save(); g.x.translate(rx, ry); g.x.rotate(rot); g.x.scale(k, k);
    const f = dFin ? finAlt : fin;
    g.poly([[-30, 60], [-60, 110], [-30, 90]], f); g.poly([[30, 60], [60, 110], [30, 90]], f);
    g.rect(-30, -60, 60, 150, "#ecf0f1"); g.poly([[-30, -60], [0, -130], [30, -60]], fin);
    g.circ(0, -10, 16, dWin ? "#f1c40f" : "#3498db", "#7f8c8d", 5);
    if (!dFire) { g.poly([[-18, 90], [18, 90], [0, 150]], "#f39c12"); g.poly([[-9, 90], [9, 90], [0, 125]], "#fff3a0"); }
    g.x.restore();
  },
  asteroid(g, ax, ay, ar) {
    const pts = Array.from({ length: 9 }, (_, k) => { const a = (k * g.TAU) / 9, d = ar * g.rr(0.75, 1.1); return [ax + Math.cos(a) * d, ay + Math.sin(a) * d]; });
    const gone = g.d("운석 없어짐", [ax, ay, ar * 1.15]);
    if (gone) return;
    g.poly(pts, "#8a7f73"); g.circ(ax - ar * 0.3, ay - ar * 0.2, ar * 0.22, "#6d645a"); g.circ(ax + ar * 0.3, ay + ar * 0.25, ar * 0.16, "#6d645a");
  },
  block(g, tx, ty, o = {}) {
    const L = g.pick("ABCDEKMSZ".split("")), L2 = g.pick("FGHPRTW".split("")), h = g.rr(0, 360), alt = h + g.rr(120, 240);
    const dL = g.d("블록 글자", [tx, ty - 26, 22]);
    const dC = g.d("블록 색", [tx, ty - 26, 30]);
    g.rect(tx - 26, ty - 52, 52, 52, g.hsl(dC ? alt : h, 70, 58)); g.rect(tx - 20, ty - 46, 40, 40, "rgba(255,255,255,.35)");
    g.text(dL ? L2 : L, tx, ty - 25, 30, "#fff");
  },
  ball(g, tx, ty, r = 28) {
    const h = g.rr(0, 360), alt = h + g.rr(120, 240), st = g.pick(["#fff", "#ffe066"]);
    const dC = g.d("공 색", [tx, ty - r, r]);
    g.circ(tx, ty - r, r, g.hsl(dC ? alt : h, 75, 55));
    g.x.save(); g.x.beginPath(); g.x.arc(tx, ty - r, r, 0, g.TAU); g.x.clip(); g.rect(tx - r, ty - r - 6, r * 2, 12, st); g.x.restore();
  },
  teddy(g, tx, ty) {
    const col = g.pick(["#a0522d", "#d2a679", "#c68642"]), bow = g.hsl(g.rr(0, 360), 75, 55);
    const dEar = g.d("곰 귀 하나", [tx + 14, ty - 70, 11]);
    const dBow = g.d("나비넥타이 생김", [tx, ty - 40, 14]);
    g.circ(tx, ty - 22, 22, col); g.circ(tx, ty - 56, 18, col);
    g.circ(tx - 14, ty - 70, 7, col); if (!dEar) g.circ(tx + 14, ty - 70, 7, col);
    g.circ(tx - 6, ty - 58, 2.5, "#000"); g.circ(tx + 6, ty - 58, 2.5, "#000"); g.circ(tx, ty - 50, 4, "#3a2412");
    g.ell(tx, ty - 20, 12, 14, "rgba(255,255,255,.35)");
    if (dBow) { g.poly([[tx, ty - 40], [tx - 12, ty - 47], [tx - 12, ty - 33]], bow); g.poly([[tx, ty - 40], [tx + 12, ty - 47], [tx + 12, ty - 33]], bow); }
  },
  robot(g, tx, ty) {
    const eye = g.pick(["#e74c3c", "#2ecc71", "#3498db"]), eyeAlt = g.pick(["#f1c40f", "#ff66cc"]);
    const dEye = g.d("로봇 눈 색", [tx - 7, ty - 60, 9]);
    const dAnt = g.d("로봇 안테나 없어짐", [tx, ty - 84, 11]);
    g.rect(tx - 20, ty - 40, 40, 40, "#95a5a6"); g.rect(tx - 16, ty - 72, 32, 28, "#bdc3c7");
    g.circ(tx - 7, ty - 60, 5, dEye ? eyeAlt : eye); g.circ(tx + 7, ty - 60, 5, eye);
    if (!dAnt) { g.line([[tx, ty - 72], [tx, ty - 86]], "#555", 3); g.circ(tx, ty - 88, 4, "#f1c40f"); }
    g.rect(tx - 12, ty - 30, 24, 8, "#34495e");
  },
  book(g, bx, by, w, h) {
    const hh = g.rr(0, 360), alt = hh + g.rr(120, 240), l = g.rr(35, 60);
    return { draw: (dCol, gone) => { if (gone) return; g.rect(bx, by - h, w, h, g.hsl(dCol ? alt : hh, 55, l)); g.rect(bx, by - h + 14, w, 4, "rgba(255,255,255,.5)"); g.rect(bx, by - 22, w, 4, "rgba(255,255,255,.5)"); } };
  },
  clock(g, cx, cy, r) {
    const h1 = g.rr(0, g.TAU), m1 = g.rr(0, g.TAU), m2 = m1 + g.rr(1.4, 2.6);
    const dHand = g.d("시계 바늘", [cx, cy, r * 0.95]);
    g.circ(cx, cy, r, "#fff", "#333", r * 0.09);
    for (let i = 0; i < 12; i++) { const a = (i * g.TAU) / 12; g.line([[cx + Math.cos(a) * r * 0.8, cy + Math.sin(a) * r * 0.8], [cx + Math.cos(a) * r * 0.9, cy + Math.sin(a) * r * 0.9]], "#333", 3); }
    const m = dHand ? m2 : m1;
    g.line([[cx, cy], [cx + Math.cos(h1) * r * 0.5, cy + Math.sin(h1) * r * 0.5]], "#333", r * 0.08);
    g.line([[cx, cy], [cx + Math.cos(m) * r * 0.75, cy + Math.sin(m) * r * 0.75]], "#333", r * 0.05);
  },
  present(g, px, py, w, h) {
    const bh = g.rr(0, 360), box = g.hsl(bh, 70, 55), rib = g.hsl(bh + g.rr(90, 270), 75, 60), ribAlt = g.hsl(bh + g.rr(20, 60), 30, 92);
    const gone = g.d("선물 없어짐", [px, py - h / 2, Math.max(w, h) * 0.65]);
    const dRib = g.d("리본 색", [px, py - h * 0.55, Math.max(w, h) * 0.6]);
    if (gone) return;
    const rc = dRib ? ribAlt : rib;
    g.rect(px - w / 2, py - h, w, h, box); g.rect(px - 5, py - h, 10, h, rc); g.rect(px - w / 2, py - h * 0.55, w, 9, rc);
    g.ell(px - 9, py - h - 6, 10, 6, rc, -0.4); g.ell(px + 9, py - h - 6, 10, 6, rc, 0.4);
  },
};


// ── 테마들. v: 같은 테마 안의 변형(시간대·계절 등)
const T = {
  village(g, v) {
    const mode = ["day", "sunset", "autumn", "night", "spring"][v % 5], night = mode === "night";
    const skies = { day: ["#6fbff0", "#d9f0ff"], sunset: ["#ff8f5a", "#ffd9a8"], autumn: ["#8cc4e8", "#eef6fb"], night: ["#0b1440", "#36437e"], spring: ["#9ad8ff", "#f3fcff"] };
    g.sky(480, ...skies[mode]);
    if (night) { for (let i = 0; i < 120; i++) g.circ(g.rr(0, W), g.rr(0, 380), g.rr(0.6, 2), "rgba(255,255,255,.8)"); for (let i = 0; i < 3; i++) { const sx = g.rr(80, 1100), sy = g.rr(40, 260); const add = g.d("별 하나 더", [sx, sy, 16]); if (add) star5(g, sx, sy, 10, "#fff7c2"); } O.moon(g, g.rr(850, 1100), g.rr(90, 150), 50, { sky: "#141d4c" }); }
    else O.sun(g, g.rr(900, 1100), g.rr(90, 140), 56, mode === "sunset" ? { col: "#ff6a3d", alt: "#ffe14a" } : {});
    const nc = g.ri(3, 5);
    for (let i = 0; i < nc; i++) O.cloud(g, 120 + i * (820 / nc) + g.rr(-40, 40), g.rr(60, 200), g.rr(0.8, 1.2), { col: night ? "#4b5591" : mode === "sunset" ? "#ffe9dc" : "#fff" });
    const mc = night ? ["#27306a", "#222a5c", "#2d3672"] : mode === "sunset" ? ["#b07a8c", "#9c6b82", "#c38e98"] : ["#7f9fb5", "#6b8ca3", "#87a7bb"];
    const peaks = [[0, 420, 180, 250, 380], [260, 420, 520, 220, 780], [640, 420, 880, 270, 1200]];
    const si = g.ri(0, 2);
    const dSnow = g.d("산꼭대기 눈", [peaks[si][2], peaks[si][3] + 30, 44]);
    peaks.forEach(([a, b, px, py, c], i) => { g.poly([[a, b], [px, py], [c, b]], mc[i]); if (i === si && dSnow) g.poly([[px - 34, py + 40], [px, py], [px + 34, py + 40], [px + 12, py + 30], [px - 10, py + 42]], "#fff"); });
    const ground = { day: ["#6cba52", "#2f6b2a"], sunset: ["#7aa54a", "#3b5a22"], autumn: ["#b8a14a", "#6d5a24"], night: ["#24502a", "#102814"], spring: ["#86d06a", "#3f8a33"] }[mode];
    g.rect(0, 410, W, 390, g.grad(410, 800, [[0, ground[0]], [1, ground[1]]]));
    g.poly([[560, 800], [650, 800], [615, 470], [595, 470]], night ? "#5a5038" : "#d8c08a");
    const hn = g.ri(5, 6);
    for (let i = 0; i < hn; i++) { const w = g.rr(115, 145); O.house(g, 30 + i * (1150 / hn) + g.rr(-8, 8), g.rr(530, 565), w, g.rr(125, 170), { night }); }
    const tn = g.ri(4, 6);
    for (let i = 0; i < tn; i++) O.tree(g, 60 + i * (1100 / tn) + g.rr(-30, 30), g.rr(615, 660), g.rr(0.75, 1.05), { autumn: mode === "autumn" });
    const fence = night ? "#9aa0b8" : "#f4f0e0", fi = g.ri(8, 32);
    const dPick = g.d("울타리 하나 빠짐", [fi * 30 + 4, 712, 22]);
    for (let i = 0; i < 40; i++) if (!(i === fi && dPick)) g.rect(i * 30, 690, 8, 44, fence);
    g.rect(0, 700, W, 6, fence); g.rect(0, 722, W, 6, fence);
    for (let i = 0; i < 36; i++) O.flower(g, g.rr(10, 1190), g.rr(745, 785), g.rr(6, 9), i % 4 === 0);
    if (!night) for (let i = 0; i < g.ri(2, 4); i++) O.bird(g, g.rr(120, 1080), g.rr(250, 380));
    for (let i = 0; i < g.ri(1, 2); i++) O.person(g, g.rr(560, 660), g.rr(600, 680), 0.9);
  },

  beach(g, v) {
    const mode = ["noon", "sunset", "morning", "tropical"][v % 4];
    const sky = { noon: ["#4fa8e8", "#cfeeff"], sunset: ["#ff7e5f", "#feb47b"], morning: ["#9fc7e6", "#f2e9dc"], tropical: ["#2fb4f0", "#d6f6ff"] }[mode];
    g.sky(330, ...sky);
    O.sun(g, g.rr(140, 300), mode === "sunset" ? 260 : g.rr(90, 130), mode === "sunset" ? 70 : 52, mode === "sunset" ? { col: "#ff5e3a", alt: "#ffe066" } : {});
    for (let i = 0; i < g.ri(2, 4); i++) O.cloud(g, g.rr(420, 1120), g.rr(50, 170), g.rr(0.7, 1.1), { col: mode === "sunset" ? "#ffe0d0" : "#fff" });
    const sea = mode === "sunset" ? ["#6a5a9c", "#e98c79"] : mode === "tropical" ? ["#0db5c9", "#7ff0e6"] : ["#1f7fbf", "#5cc6d8"];
    g.rect(0, 300, W, 190, g.grad(300, 490, [[0, sea[0]], [1, sea[1]]]));
    for (let r = 0; r < 6; r++) for (let i = 0; i < 16; i++) g.arc(i * 80 + (r % 2) * 40, 320 + r * 28, 18, Math.PI * 1.1, Math.PI * 1.9, "rgba(255,255,255,.55)", 3);
    for (let i = 0; i < g.ri(3, 4); i++) O.boat(g, 120 + i * 300 + g.rr(-60, 60), g.rr(360, 420), g.rr(0.85, 1.1));
    g.rect(0, 480, W, 320, g.grad(480, 800, [[0, "#f6dfa3"], [1, "#e6c27a"]]));
    for (let i = 0; i < 260; i++) g.circ(g.rr(0, W), g.rr(490, 800), 1.6, "rgba(160,120,60,.35)");
    if (mode === "tropical") for (const px of [70, 1130]) {
      const n = g.ri(3, 4);
      const dCoco = g.d("코코넛 개수", [px + (n - 1) * 11, 470, 14]);
      g.line([[px, 800], [px + 20, 600], [px + 10, 460]], "#8b5a2b", 18);
      for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + (k - 2.5) * 0.55; g.line([[px + 10, 460], [px + 10 + Math.cos(a) * 110, 460 + Math.sin(a) * 60 + 40]], "#2e8b3a", 14); }
      for (let k = 0; k < (dCoco ? n - 1 : n); k++) g.circ(px + k * 11, 470, 10, "#5b3a1c");
    }
    const un = g.ri(3, 4);
    for (let i = 0; i < un; i++) {
      const ux = 170 + i * (900 / un) + g.rr(-30, 30), uy = g.rr(560, 640);
      O.umbrella(g, ux, uy, g.rr(0.85, 1));
      const tw = g.rr(0, 360), twAlt = tw + g.rr(120, 240), rot = g.rr(-0.3, 0.3);
      const dTow = g.d("수건 색", [ux + 60, uy + 70, 50]);
      g.x.save(); g.x.translate(ux + 60, uy + 70); g.x.rotate(rot); g.rect(-60, -24, 120, 48, g.hsl(dTow ? twAlt : tw, 70, 60)); for (let k = 0; k < 4; k++) g.rect(-60 + k * 30, -24, 12, 48, "rgba(255,255,255,.7)"); g.x.restore();
    }
    for (let i = 0; i < g.ri(3, 4); i++) { const bx = g.rr(60, 1140), by = g.rr(705, 775); O.ball(g, bx, by + 20, 20); }
    for (let i = 0; i < 10; i++) {
      const sx = g.rr(30, 1170), sy = g.rr(560, 790), col = g.pick(["#f7c6a3", "#fbe3d0", "#e8a0a0"]);
      const gone = i % 3 === 0 ? g.d("조개 없어짐", [sx, sy - 5, 16]) : false;
      if (!gone) for (let k = 0; k < 5; k++) g.pie(sx, sy, 12, Math.PI + k * 0.6, Math.PI + k * 0.6 + 0.55, col);
    }
    const cx = g.rr(860, 1000), cy = 770, fl = g.rr(0, 360), flAlt = fl + g.rr(120, 240);
    const dTower = g.d("모래성 탑 없어짐", [cx + 50, cy - 75, 22]);
    const dFl = g.d("깃발 색", [cx + 14, cy - 172, 18]);
    g.rect(cx - 70, cy - 60, 140, 60, "#d9b26a");
    for (let i = 0; i < 4; i++) if (!(i === 3 && dTower)) g.rect(cx - 70 + i * 40, cy - 90, 22, 30, "#d9b26a");
    g.rect(cx - 15, cy - 120, 30, 60, "#cfa55e"); g.poly([[cx - 20, cy - 120], [cx, cy - 150], [cx + 20, cy - 120]], "#c99c50");
    g.rect(cx - 2, cy - 180, 3, 30, "#555"); g.poly([[cx + 1, cy - 180], [cx + 30, cy - 172], [cx + 1, cy - 164]], g.hsl(dFl ? flAlt : fl, 80, 55));
    const kx = g.rr(220, 420), ky = g.rr(720, 770);
    const crab = g.d("게 없어짐", [kx, ky - 8, 44]);
    if (!crab) { g.ell(kx, ky, 24, 16, "#e74c3c"); for (const s of [-1, 1]) { g.line([[kx + s * 22, ky], [kx + s * 40, ky - 16]], "#e74c3c", 5); g.circ(kx + s * 42, ky - 20, 7, "#e74c3c"); } g.circ(kx - 8, ky - 12, 4, "#fff"); g.circ(kx + 8, ky - 12, 4, "#fff"); }
    for (let i = 0; i < g.ri(3, 5); i++) O.bird(g, g.rr(400, 1150), g.rr(70, 260));
  },

  city(g, v) {
    const mode = ["night", "dusk", "day", "snow"][v % 4], night = mode === "night" || mode === "snow";
    const sky = { night: ["#070b24", "#2a2f6b"], dusk: ["#3b2a6b", "#f08a5d"], day: ["#5fb2ef", "#d6efff"], snow: ["#1a2240", "#4a5583"] }[mode];
    g.rect(0, 0, W, 640, g.grad(0, 640, [[0, sky[0]], [1, sky[1]]]));
    if (mode !== "day") for (let i = 0; i < 160; i++) g.circ(g.rr(0, W), g.rr(0, 380), g.rr(0.6, 2), `rgba(255,255,255,${g.rr(0.3, 1)})`);
    if (mode === "day") { O.sun(g, g.rr(900, 1100), 110, 50); for (let i = 0; i < 3; i++) O.cloud(g, g.rr(100, 900), g.rr(60, 200), 1); }
    else O.moon(g, g.rr(850, 1100), g.rr(90, 140), 55, { sky: sky[0] });
    let bx = 0;
    const pal = mode === "day" ? { hue0: 180, hue1: 240, sat: 20, l0: 55, l1: 75, litP: 0.15, litCols: ["#cfe8ff"], dark: "#7b92a8" } : mode === "dusk" ? { hue0: 250, hue1: 290, sat: 25, l0: 18, l1: 30 } : {};
    while (bx < W) { const w = g.rr(75, 130), h = g.rr(210, 470); O.building(g, bx, 640 - h, w, 640, pal); bx += w + g.rr(3, 12); }
    g.rect(0, 640, W, 160, mode === "snow" ? "#c9d3e2" : "#2b2b33");
    for (let i = 0; i < 12; i++) g.rect(i * 110 + 20, 715, 60, 8, mode === "snow" ? "#9aa6b8" : "#e8e8e8");
    for (let i = 0; i < 6; i++) O.lamp(g, 60 + i * 220, 642, 1, { night: mode !== "day" });
    const tlx = g.rr(300, 900), on = g.ri(0, 2), on2 = (on + g.ri(1, 2)) % 3;
    const dTl = g.d("신호등 불", [tlx, 548, 26]);
    g.rect(tlx - 3, 560, 6, 82, "#444"); g.rrect(tlx - 14, 506, 28, 78, 6, "#222");
    ["#e33", "#fc3", "#3d5"].forEach((c, i) => g.circ(tlx, 520 + i * 25, 9, i === (dTl ? on2 : on) ? c : "#444"));
    for (let i = 0; i < g.ri(4, 5); i++) O.car(g, 100 + i * 250 + g.rr(-40, 40), g.rr(690, 780), g.rr(0.8, 1), { night: mode !== "day", dir: g.pick([1, -1]) });
    if (mode === "snow") for (let i = 0; i < 160; i++) g.circ(g.rr(0, W), g.rr(0, 800), g.rr(1.5, 3.5), "rgba(255,255,255,.85)");
  },

  sea(g, v) {
    const mode = ["shallow", "deep", "reef", "wreck"][v % 4];
    const c = { shallow: ["#4cc3e6", "#0b5d8f"], deep: ["#1b4f8a", "#061a3a"], reef: ["#3fd0d8", "#0d6c86"], wreck: ["#2f8fb0", "#0a2f4f"] }[mode];
    g.rect(0, 0, W, H, g.grad(0, H, [[0, c[0]], [1, c[1]]]));
    for (let i = 0; i < 6; i++) { const lx = g.rr(0, W); g.poly([[lx, 0], [lx + 60, 0], [lx + 220, H], [lx + 100, H]], "rgba(255,255,255,.06)"); }
    g.x.beginPath(); g.x.moveTo(0, 690); for (let i = 0; i <= 12; i++) g.x.lineTo(i * 100, 680 + Math.sin(i) * 20); g.x.lineTo(W, H); g.x.lineTo(0, H); g.x.fillStyle = mode === "deep" ? "#6b6150" : "#e6cf96"; g.x.fill();
    for (let i = 0; i < 160; i++) g.circ(g.rr(0, W), g.rr(690, 800), 1.8, "rgba(140,110,60,.4)");
    if (mode === "wreck") { g.poly([[300, 700], [760, 700], [700, 610], [380, 600]], "#5b3a1c"); g.rect(520, 420, 14, 190, "#4a2d14"); g.poly([[534, 430], [640, 500], [534, 560]], "rgba(230,220,200,.6)"); for (let i = 0; i < 4; i++) g.circ(420 + i * 80, 650, 14, "#2d1b0c"); }
    for (let i = 0; i < 12; i++) {
      const sx = g.rr(0, W), h = g.rr(120, 300), hue = g.rr(100, 150), l = g.rr(28, 42), wd = g.rr(6, 12);
      const gone = i % 3 === 0 ? g.d("해초 없어짐", [sx, 700 - h / 2, h / 2 + 10]) : false;
      if (gone) continue;
      const pts = [[sx, 700]]; for (let k = 1; k <= 10; k++) pts.push([sx + Math.sin(k * 0.9 + sx) * 18, 700 - (h * k) / 10]);
      g.line(pts, g.hsl(hue, 60, l), wd);
    }
    for (let i = 0; i < (mode === "reef" ? 9 : 5); i++) {
      const cx = g.rr(40, 1160), cy = g.rr(690, 740), h = g.pick([340, 15, 40, 320]), alt = h + g.rr(100, 200);
      const blobs = Array.from({ length: 7 }, () => [g.rr(-40, 40), g.rr(0, 70), g.rr(10, 20)]);
      const dC = g.d("산호 색", [cx, cy - 35, 50]);
      for (const [dx, dy, r] of blobs) g.circ(cx + dx, cy - dy, r, g.hsl(dC ? alt : h, 75, 62));
    }
    for (let i = 0; i < 5; i++) { const sx = g.rr(40, 1160), sy = g.rr(730, 790), r = g.rr(14, 22), h = g.pick([12, 30, 345]), alt = h + 180; const dC = g.d("불가사리 색", [sx, sy, r * 1.1]); star5(g, sx, sy, r, g.hsl(dC ? alt : h, 80, 60)); }
    const tx = g.rr(800, 1050);
    const dCoin = g.d("보물상자 금화 생김", [tx + 55, 672, 20]);
    g.rect(tx, 700, 110, 64, "#7a4a1f"); g.rect(tx, 680, 110, 24, "#8f5a28"); g.rect(tx + 46, 700, 18, 20, "#f5c542"); g.rect(tx, 710, 110, 6, "#f5c542");
    if (dCoin) { g.circ(tx + 48, 674, 9, "#ffd84a", "#c9a227", 2); g.circ(tx + 64, 670, 9, "#ffd84a", "#c9a227", 2); }
    for (let i = 0; i < 14; i++) O.fish(g, g.rr(70, 1130), g.rr(70, 600), g.rr(0.75, 1.3));
    for (let i = 0; i < 2; i++) {
      const jx = g.rr(150, 1050), jy = g.rr(100, 320), h = g.rr(270, 320), alt = h + g.rr(100, 160);
      const dC = g.d("해파리 색", [jx, jy + 20, 45]);
      const col = g.hsl(dC ? alt : h, 80, 78, 0.8);
      g.x.beginPath(); g.x.arc(jx, jy, 40, Math.PI, g.TAU); g.x.closePath(); g.x.fillStyle = col; g.x.fill();
      for (let k = 0; k < 6; k++) g.line([[jx - 30 + k * 12, jy], [jx - 30 + k * 12 + Math.sin(k) * 10, jy + 70]], col, 4);
    }
    for (let i = 0; i < 50; i++) g.circ(g.rr(0, W), g.rr(0, 650), g.rr(3, 10), null, "rgba(255,255,255,.6)", 2);
  },

  space(g, v) {
    const hue = [270, 210, 330, 180][v % 4];
    g.rect(0, 0, W, H, g.grad(0, H, [[0, "#05030f"], [1, g.hsl(hue, 60, 12)]]));
    for (let i = 0; i < 6; i++) g.circ(g.rr(0, W), g.rr(0, H), g.rr(120, 260), g.hsl(hue + g.rr(-40, 40), 70, 40, 0.12));
    for (let i = 0; i < 300; i++) g.circ(g.rr(0, W), g.rr(0, H), g.rr(0.5, 2), `rgba(255,255,255,${g.rr(0.3, 1)})`);
    for (let i = 0; i < 8; i++) { const sx = g.rr(30, 1170), sy = g.rr(30, 770), r = g.rr(6, 10), col = g.pick(["#fff", "#ffe9a0", "#a0d8ff"]); const add = i < 3 ? g.d("별 하나 더", [sx, sy, r + 8]) : true; if (add) star5(g, sx, sy, r, col); }
    const ps = [[g.rr(150, 300), g.rr(150, 260), g.rr(70, 95)], [g.rr(850, 1050), g.rr(520, 640), g.rr(100, 135)], [g.rr(650, 800), g.rr(110, 190), g.rr(38, 50)], [g.rr(330, 480), g.rr(580, 680), g.rr(45, 60)], [g.rr(1050, 1140), g.rr(100, 180), g.rr(26, 34)]];
    for (const [px, py, r] of ps) O.planet(g, px, py, r);
    O.rocket(g, g.rr(520, 680), g.rr(360, 440), g.rr(-0.8, 0.4), g.rr(0.8, 1));
    for (let i = 0; i < 7; i++) O.asteroid(g, g.rr(40, 1160), g.rr(40, 760), g.rr(14, 32));
    const sx = g.rr(250, 420), sy = g.rr(380, 470), pc = g.pick(["#3b6fd1", "#2a8f6a"]), pcAlt = "#d1563b";
    const dPanel = g.d("인공위성 날개 색", [sx - 33, sy, 22]);
    g.x.save(); g.x.translate(sx, sy); g.x.rotate(0.3);
    g.rect(-50, -14, 34, 28, dPanel ? pcAlt : pc); g.rect(16, -14, 34, 28, pc);
    for (let k = 0; k < 3; k++) { g.line([[-50 + k * 11, -14], [-50 + k * 11, 14]], "#9cc0ff", 1.5); g.line([[16 + k * 11, -14], [16 + k * 11, 14]], "#9cc0ff", 1.5); }
    g.rect(-16, -18, 32, 36, "#d4af37"); g.line([[0, -18], [0, -40]], "#ccc", 3); g.circ(0, -42, 5, "#f44"); g.x.restore();
    const ux = g.rr(780, 1100), uy = g.rr(300, 420), lights = g.pick(["#ffeb3b", "#7cfc00"]), lAlt = "#ff4dd2";
    const dU = g.d("UFO 불빛 색", [ux, uy + 4, 30]);
    g.ell(ux, uy - 12, 26, 20, "rgba(160,230,255,.85)"); g.ell(ux, uy, 60, 16, "#9aa4b1");
    for (let k = -2; k <= 2; k++) g.circ(ux + k * 22, uy + 3, 5, k === 0 && dU ? lAlt : lights);
  },

  market(g, v) {
    const aw = [["#d63031", "#fff"], ["#0984e3", "#fff"], ["#00a86b", "#fffbe6"], ["#e17055", "#ffeaa7"]][v % 4];
    g.rect(0, 0, W, H, ["#f3e3c3", "#e8eef3", "#f5ecd7", "#f0e0d0"][v % 4]);
    const ai = g.ri(3, 20);
    const dAw = g.d("차양 줄 색", [ai * 50 + 25, 30, 28], [ai * 50 + 25, 95, 30]);
    for (let i = 0; i < 24; i++) { const c = i % 2 ? aw[1] : i === ai && dAw ? "#f1c40f" : aw[0]; g.rect(i * 50, 0, 25 + 25, 110, c); g.pie(i * 50 + 25, 110, 25, 0, Math.PI, c); }
    const fruits = {
      apple: (fx, fy, alt) => { g.circ(fx, fy, 22, alt ? "#7bc043" : "#d63031"); g.circ(fx - 7, fy - 8, 5, "rgba(255,255,255,.5)"); g.line([[fx, fy - 20], [fx + 2, fy - 30]], "#5a3a1e", 3); g.ell(fx + 9, fy - 27, 8, 4, "#4cd137", -0.5); },
      orange: (fx, fy, alt) => { g.circ(fx, fy, 21, alt ? "#f9e43b" : "#f39c12"); g.circ(fx, fy - 18, 3, "#2d7a2d"); g.circ(fx - 7, fy - 6, 4, "rgba(255,255,255,.4)"); },
      lemon: (fx, fy, alt) => { g.ell(fx, fy, 24, 17, alt ? "#8bc34a" : "#f9e43b"); g.ell(fx - 6, fy - 5, 6, 3, "rgba(255,255,255,.5)"); },
      grape: (fx, fy, alt) => { for (let k = 0; k < 4; k++) for (let j = 0; j <= 3 - k; j++) g.circ(fx - (3 - k) * 7 + j * 14, fy - 12 + k * 12, 8, alt ? "#8fbf3a" : "#6c3483"); g.line([[fx, fy - 22], [fx, fy - 32]], "#5a3a1e", 3); },
      pear: (fx, fy, alt) => { const c = alt ? "#e8b13a" : "#a3cb38"; g.circ(fx, fy + 6, 20, c); g.circ(fx, fy - 12, 13, c); g.line([[fx, fy - 24], [fx - 2, fy - 34]], "#5a3a1e", 3); },
      melon: (fx, fy, alt) => { g.pie(fx, fy + 4, 26, Math.PI, g.TAU, "#27ae60"); g.pie(fx, fy + 4, 21, Math.PI, g.TAU, alt ? "#ffb142" : "#ff4757"); for (let k = 0; k < 5; k++) g.ell(fx - 12 + k * 6, fy - 6 + (k % 2) * 6, 2, 3.5, "#222"); },
    };
    const kinds = Object.keys(fruits);
    [300, 520, 740].forEach((sy, si) => {
      g.rect(20, sy, W - 40, 22, "#8b5a2b"); g.rect(20, sy + 22, W - 40, 8, "#6b4423");
      for (let b = 0; b < 5; b++) {
        const bx = 40 + b * 228, kind = kinds[(si * 5 + b + g.ri(0, 5)) % kinds.length];
        const gi = g.ri(0, 9), ci = (gi + g.ri(2, 7)) % 10, pr = g.pick(["1,000", "1,500", "2,000", "2,500", "3,000", "5,000"]), pr2 = g.pick(["4,000", "3,500", "800", "6,000"]);
        const pos = (i) => [bx + 22 + (i % 5) * 39 + (i >= 5 ? 18 : 0), sy - 78 - (i >= 5 ? 30 : 0)];
        const dGone = g.d("과일 하나 없어짐", [...pos(gi), 24]);
        const dCol = g.d("과일 색", [...pos(ci), 24]);
        const dPr = g.d("가격", [bx + 100, sy + 51, 36]);
        g.rect(bx, sy - 70, 200, 70, "#c8955a"); for (let k = 0; k < 3; k++) g.rect(bx, sy - 70 + k * 24, 200, 3, "#a5743f");
        for (let i = 0; i < 10; i++) if (!(i === gi && dGone)) fruits[kind](...pos(i), i === ci && dCol);
        g.rect(bx + 60, sy + 34, 80, 34, "#fff"); g.text(dPr ? pr2 : pr, bx + 100, sy + 51, 20, "#c0392b");
      }
    });
    for (let i = 0; i < 3; i++) g.ell(160 + i * 400, 790, 70, 18, "#c8955a");
  },

  desk(g, v) {
    const wall = ["#dfe6ee", "#f3e6d8", "#e3f0e3", "#ece4f4"][v % 4], wood = ["#b07a45", "#8d5a34", "#c49a6c", "#9b6b43"][v % 4];
    g.rect(0, 0, W, 470, wall);
    for (let i = 0; i < 30; i++) g.rect(i * 42, 0, 2, 470, "rgba(0,0,0,.04)");
    [200, 400].forEach((sy) => {
      g.rect(40, sy, 520, 14, "#8b5a2b");
      let bx = 60; const books = [];
      while (bx < 540) { const w = g.rr(18, 34), h = g.rr(90, 140); books.push([O.book(g, bx, sy, w, h), bx + w / 2, sy - h / 2, w, h]); bx += w + 2; }
      const ci = g.ri(0, books.length - 1), gi = (ci + g.ri(2, books.length - 2)) % books.length;
      const dC = g.d("책 색", [books[ci][1], books[ci][2], Math.max(books[ci][3], books[ci][4]) / 2]);
      const dG = g.d("책 한 권 없어짐", [books[gi][1], books[gi][2], Math.max(books[gi][3], books[gi][4]) / 2]);
      books.forEach(([bk], i) => bk.draw(i === ci && dC, i === gi && dG));
    });
    const fx = 700;
    const dSun = g.d("액자 속 해 없어짐", [fx + 220, 110, 26]);
    const mh = g.rr(100, 140), mhAlt = g.rr(0, 40);
    const dMt = g.d("액자 속 산 색", [fx + 100, 210, 50]);
    g.rect(fx, 60, 280, 200, "#fff"); g.rect(fx + 12, 72, 256, 176, "#87ceeb");
    g.poly([[fx + 12, 248], [fx + 100, 150], [fx + 180, 248]], g.hsl(dMt ? mhAlt : mh, 40, 40)); g.poly([[fx + 120, 248], [fx + 200, 170], [fx + 268, 248]], g.hsl(mh, 40, 32));
    if (!dSun) g.circ(fx + 220, 110, 22, "#ffd84a");
    O.clock(g, 1090, 150, 64);
    for (let i = 0; i < 5; i++) {
      const nx = g.rr(600, 1160), ny = g.rr(300, 420), rot = g.rr(-0.2, 0.2), c = g.pick(["#fff176", "#ffab91", "#a5d6a7", "#90caf9"]), alt = g.pick(["#ce93d8", "#ffcc80"]);
      const dN = g.d(i % 2 ? "메모지 없어짐" : "메모지 색", [nx, ny, 40]);
      if (i % 2 && dN) continue;
      g.x.save(); g.x.translate(nx, ny); g.x.rotate(rot); g.rect(-30, -30, 60, 60, !(i % 2) && dN ? alt : c); for (let k = 0; k < 3; k++) g.rect(-20, -14 + k * 12, 40, 3, "rgba(0,0,0,.25)"); g.x.restore();
    }
    g.rect(0, 470, W, 330, wood); for (let i = 0; i < 14; i++) g.line([[0, 480 + i * 24], [W, 486 + i * 24 + Math.sin(i) * 8]], "rgba(90,50,20,.35)", 2);
    const stack = Array.from({ length: 5 }, () => [g.rr(150, 190), g.rr(-8, 8), g.rr(0, 360)]);
    const dTop = g.d("책 더미 맨 위 색", [200 - 60 + stack[4][1], 628, 26], [200 + stack[4][1], 628, 26], [200 + 60 + stack[4][1], 628, 26]);
    stack.forEach(([w, dx, hh], i) => g.rect(200 - w / 2 + dx, 720 - i * 26, w, 24, g.hsl(i === 4 && dTop ? hh + 150 : hh, 50, 48)));
    const lc = g.pick(["#f39c12", "#e84393", "#0984e3"]), lAlt = "#2ecc71";
    const dL = g.d("스탠드 색", [320, 430, 50]);
    g.line([[200, 590], [200, 470], [300, 420]], "#555", 10); g.poly([[270, 400], [360, 380], [350, 460]], dL ? lAlt : lc); g.ell(200, 594, 50, 12, "#555");
    g.rect(380, 640, 440, 120, "#dcdde1"); const ki = [g.ri(0, 3), g.ri(0, 13)];
    const dK = g.d("자판 하나 색", [392 + ki[1] * 30 + 12, 652 + ki[0] * 26 + 10, 16]);
    for (let r = 0; r < 4; r++) for (let k = 0; k < 14; k++) g.rect(392 + k * 30, 652 + r * 26, 24, 20, dK && r === ki[0] && k === ki[1] ? "#ff7675" : "#f5f6fa");
    const mc = g.pick(["#e74c3c", "#3498db", "#16a085"]), mAlt = "#f1c40f";
    const dMug = g.d("컵 색", [940, 610, 50]);
    const dSteam = g.d("김 없어짐", [945, 520, 30]);
    g.rect(900, 560, 80, 100, dMug ? mAlt : mc); g.arc(984, 600, 22, -Math.PI / 2, Math.PI / 2, dMug ? mAlt : mc, 10); g.ell(940, 562, 40, 10, "#5b3a1c");
    if (!dSteam) for (let i = 0; i < 3; i++) g.line([[925 + i * 15, 545], [920 + i * 15, 520], [930 + i * 15, 495]], "rgba(255,255,255,.75)", 4);
    const pens = Array.from({ length: 6 }, () => [g.rr(-10, 10), g.pick(["#f1c40f", "#e74c3c", "#3498db", "#2ecc71"])]);
    const pi = g.ri(0, 5);
    const dPen = g.d("연필 하나 없어짐", [1048 + pi * 10 + pens[pi][0] / 2, 540, 40]);
    pens.forEach(([dx, c], i) => { if (!(i === pi && dPen)) g.line([[1048 + i * 10, 580], [1048 + i * 10 + dx, 500]], c, 8); });
    g.rect(1040, 580, 70, 90, "#95a5a6");
  },

  forest(g, v) {
    const mode = ["summer", "autumn", "misty", "evening"][v % 4];
    const sky = { summer: ["#9ad0f5", "#e6f5ff"], autumn: ["#f5c28a", "#fff1dc"], misty: ["#cfd8dc", "#eef2f3"], evening: ["#5b4b8a", "#f7a072"] }[mode];
    g.sky(260, ...sky);
    for (let i = 0; i < 3; i++) O.cloud(g, g.rr(100, 1100), g.rr(40, 140), g.rr(0.8, 1.2), { col: mode === "evening" ? "#f6d2c0" : "#fff" });
    const gr = { summer: ["#5d9e4b", "#2e5a24"], autumn: ["#a8873a", "#5a4520"], misty: ["#7d9a7a", "#46604a"], evening: ["#4f6b3a", "#22301a"] }[mode];
    g.rect(0, 240, W, 560, g.grad(240, 800, [[0, gr[0]], [1, gr[1]]]));
    for (let row = 0; row < 3; row++) for (let i = 0; i < 14; i++) O.pine(g, i * 90 + g.rr(-20, 20) + row * 30, 300 + row * 70, 0.9 + row * 0.25, { hue: mode === "autumn" ? g.rr(20, 50) : g.rr(110, 150) });
    if (mode === "misty") g.rect(0, 240, W, 300, "rgba(255,255,255,.25)");
    g.x.beginPath(); g.x.moveTo(520, 800); g.x.quadraticCurveTo(600, 600, 560, 500); g.x.lineTo(620, 500); g.x.quadraticCurveTo(700, 620, 720, 800); g.x.closePath(); g.x.fillStyle = "#c9a36b"; g.x.fill();
    const cx = g.rr(780, 900), lit = mode === "evening";
    const dWin = g.d(lit ? "창문 불 꺼짐" : "창문 불 켜짐", [cx + 30, 488, 20]);
    const dDoor = g.d("오두막 문 색", [cx + 77, 530, 24]);
    const dSmoke = g.d("굴뚝 연기", [cx + 130, 330, 34]);
    g.rect(cx, 450, 160, 110, "#8b5a2b"); for (let k = 0; k < 6; k++) g.rect(cx, 450 + k * 18, 160, 3, "#6b4423");
    g.rect(cx + 120, 360, 22, 50, "#6d4c41"); g.poly([[cx - 20, 450], [cx + 80, 380], [cx + 180, 450]], "#5a3a1e");
    g.rect(cx + 60, 500, 34, 60, dDoor ? "#2e86de" : "#4a2d14");
    const wl = lit !== dWin; g.rect(cx + 15, 475, 30, 26, wl ? "#fff2b0" : "#3b3b3b"); g.rect(cx + 120, 475, 30, 26, lit ? "#fff2b0" : "#3b3b3b");
    if (dSmoke) for (let k = 0; k < 3; k++) g.circ(cx + 131 + k * 6, 340 - k * 18, 10 + k * 3, "rgba(220,220,220,.8)");
    for (let i = 0; i < 9; i++) O.mushroom(g, g.rr(30, 1170), g.rr(600, 780), g.rr(0.8, 1.3));
    for (let i = 0; i < 7; i++) { const rx = g.rr(30, 1170), ry = g.rr(560, 790), w = g.rr(22, 40), h = g.rr(14, 22); const gone = i % 2 ? g.d("바위 없어짐", [rx, ry, w + 4]) : false; if (!gone) { g.ell(rx, ry, w, h, "#8e8e8e"); g.ell(rx - 6, ry - 6, 10, 5, "#b0b0b0"); } }
    for (let i = 0; i < 3; i++) O.rabbit(g, g.rr(100, 1100), g.rr(640, 760), 1, mode === "autumn" ? "#c8a27a" : "#f0f0f0");
    for (let i = 0; i < 24; i++) O.flower(g, g.rr(10, 1190), g.rr(560, 790), g.rr(4, 7), i % 4 === 0);
    for (let i = 0; i < 4; i++) O.bird(g, g.rr(100, 1100), g.rr(80, 220));
  },

  toys(g, v) {
    const wall = ["#fde7ee", "#e7f3fd", "#fdf6e3", "#eef9e9"][v % 4], dot = ["rgba(200,120,160,.25)", "rgba(100,150,210,.25)", "rgba(210,160,80,.25)", "rgba(110,180,110,.25)"][v % 4];
    g.rect(0, 0, W, H, wall);
    for (let r = 0; r < 20; r++) for (let k = 0; k < 30; k++) g.circ(k * 42 + (r % 2) * 21, r * 42, 4, dot);
    const toys = ["block", "ball", "teddy", "robot", "car", "cone", "stack"];
    [230, 450, 670].forEach((sy) => {
      g.rect(30, sy, W - 60, 18, "#fff"); g.rect(30, sy + 18, W - 60, 6, "#e0c8d0");
      let tx = 75;
      while (tx < W - 70) {
        const t = g.pick(toys);
        if (t === "block") O.block(g, tx, sy);
        else if (t === "ball") O.ball(g, tx, sy);
        else if (t === "teddy") O.teddy(g, tx, sy);
        else if (t === "robot") O.robot(g, tx, sy);
        else if (t === "car") O.car(g, tx, sy, 0.55);
        else if (t === "cone") { const h = g.rr(0, 360), alt = h + g.rr(120, 240); const d = g.d("고깔 색", [tx, sy - 40, 30]); g.poly([[tx - 26, sy], [tx, sy - 70], [tx + 26, sy]], g.hsl(d ? alt : h, 65, 55)); g.circ(tx, sy - 74, 8, "#fff"); g.rect(tx - 26, sy - 10, 52, 10, "#fff"); }
        else { const hs = [0, 1, 2, 3].map(() => g.rr(0, 360)); const d = g.d("고리 하나 없어짐", [tx, sy - 50, 20]); g.line([[tx, sy], [tx, sy - 66]], "#8b5a2b", 4); hs.forEach((h, k) => { if (!(k === 3 && d)) g.rect(tx - 28 + k * 4, sy - 14 - k * 14, 56 - k * 8, 12, g.hsl(h, 70, 58)); }); }
        tx += g.rr(80, 110);
      }
    });
    g.rect(0, 700, W, 100, "#c49a6c"); for (let i = 0; i < 12; i++) g.rect(i * 100, 700, 3, 100, "#a87c50");
    const rug = g.pick(["#6c5ce7", "#00b894", "#e17055"]);
    g.ell(600, 770, 360, 34, rug); g.ell(600, 770, 300, 26, "rgba(255,255,255,.35)"); g.ell(600, 770, 220, 18, rug);
    for (let i = 0; i < 5; i++) O.ball(g, g.rr(100, 1100), g.rr(770, 795), 14);
  },

  park(g, v) {
    const mode = ["spring", "summer", "autumn", "festival"][v % 4];
    g.sky(420, ...({ spring: ["#74b9ff", "#dff2ff"], summer: ["#4aa8f0", "#d0ecff"], autumn: ["#9cc7e8", "#f2efe6"], festival: ["#7fb3ff", "#ffe3f1"] }[mode]));
    for (let i = 0; i < 3; i++) O.cloud(g, g.rr(80, 1120), g.rr(40, 160), g.rr(0.7, 1.2));
    g.rect(0, 400, W, 400, g.grad(400, 800, [[0, mode === "autumn" ? "#a7b74a" : "#78c850"], [1, mode === "autumn" ? "#6b7a2a" : "#3f8a2e"]]));
    for (let i = 0; i < 6; i++) O.tree(g, 40 + i * 220 + g.rr(-30, 30), g.rr(430, 470), g.rr(0.9, 1.3), { autumn: mode === "autumn" });
    g.ell(880, 640, 220, 70, "#4aa3df"); g.ell(880, 630, 190, 52, "#6ec1f0");
    for (let i = 0; i < 4; i++) O.duck(g, 750 + i * 70 + g.rr(-15, 15), g.rr(615, 655));
    g.x.beginPath(); g.x.moveTo(0, 560); g.x.quadraticCurveTo(400, 480, 640, 800); g.x.lineTo(500, 800); g.x.quadraticCurveTo(300, 560, 0, 620); g.x.closePath(); g.x.fillStyle = "#dcc79a"; g.x.fill();
    for (let i = 0; i < 3; i++) O.bench(g, 120 + i * 230, 520 + i * 40);
    for (let i = 0; i < 4; i++) O.lamp(g, 60 + i * 300, 500);
    for (let i = 0; i < 7; i++) O.person(g, g.rr(40, 1160), g.rr(540, 790), g.rr(0.9, 1.3));
    const nb = mode === "festival" ? 14 : 8;
    for (let i = 0; i < nb; i++) O.balloon(g, 60 + i * (1080 / nb) + g.rr(-25, 25), g.rr(70, 340));
    for (let i = 0; i < (mode === "festival" ? 2 : 1); i++) {
      const kx = g.rr(250, 950), ky = g.rr(90, 200), h = g.rr(0, 360), alt = h + g.rr(120, 240), bows = Array.from({ length: 4 }, () => g.pick(["#e74c3c", "#f1c40f", "#3498db"]));
      const dC = g.d("연 색", [kx, ky, 40]);
      const dB = g.d("연 꼬리 리본 개수", [kx + 18, ky + 122, 16]);
      g.poly([[kx, ky - 40], [kx + 28, ky], [kx, ky + 50], [kx - 28, ky]], g.hsl(dC ? alt : h, 75, 55));
      g.line([[kx, ky - 40], [kx, ky + 50]], "#fff", 2); g.line([[kx - 28, ky], [kx + 28, ky]], "#fff", 2);
      bows.forEach((c, k) => { if (!(k === 3 && dB)) g.poly([[kx + k * 6, ky + 56 + k * 22], [kx + 10 + k * 6, ky + 62 + k * 22], [kx + k * 6, ky + 68 + k * 22]], c); });
    }
  },

  winter(g, v) {
    const mode = ["day", "xmas", "snowfall", "dusk", "field"][v % 5], night = mode === "xmas" || mode === "dusk";
    g.sky(470, ...({ day: ["#8ec5f0", "#eef7ff"], xmas: ["#0b1236", "#2b3570"], snowfall: ["#a9b8c8", "#e6edf3"], dusk: ["#4b3b78", "#e9a6a6"], field: ["#9fd0f5", "#f4fbff"] }[mode]));
    if (night) O.moon(g, g.rr(850, 1100), 110, 48, { sky: mode === "xmas" ? "#0f1740" : "#5a4783" });
    else if (mode !== "snowfall") O.sun(g, g.rr(900, 1100), 110, 46, { col: "#fff1a8", alt: "#ffb36b" });
    for (let i = 0; i < 3; i++) O.cloud(g, g.rr(100, 800), g.rr(50, 180), g.rr(0.8, 1.1), { col: night ? "#6c74a8" : "#fff" });
    g.poly([[0, 470], [300, 330], [600, 470]], night ? "#5a6596" : "#dfe9f5"); g.poly([[500, 470], [850, 300], [1200, 470]], night ? "#4c5788" : "#d2deee");
    g.rect(0, 450, W, 350, night ? "#c9d2ea" : "#f7fbff");
    if (mode !== "field") { const hn = g.ri(3, 4); for (let i = 0; i < hn; i++) O.house(g, 40 + i * (1100 / hn) + g.rr(-10, 10), g.rr(560, 590), g.rr(120, 145), g.rr(120, 150), { snow: true, night }); }
    for (let i = 0; i < 5; i++) O.pine(g, g.rr(40, 1160), g.rr(600, 650), g.rr(0.8, 1.1), { snow: true, xmas: mode === "xmas" && i < 2 });
    const sn = mode === "field" ? 3 : 2;
    for (let i = 0; i < sn; i++) O.snowman(g, 200 + i * (800 / sn) + g.rr(-40, 40), g.rr(740, 780), g.rr(0.9, 1.1));
    const sx = g.rr(700, 1000), sc = g.pick(["#c0392b", "#2980b9"]), scAlt = "#27ae60";
    const dSled = g.d("썰매 색", [sx, 758, 50]);
    g.rect(sx - 45, 740, 90, 14, dSled ? scAlt : sc); g.line([[sx - 50, 766], [sx + 50, 766], [sx + 60, 754]], "#555", 4); g.line([[sx - 30, 754], [sx - 30, 766]], "#555", 3); g.line([[sx + 30, 754], [sx + 30, 766]], "#555", 3);
    for (let i = 0; i < 2; i++) O.person(g, g.rr(80, 1120), g.rr(690, 760), 0.95);
    for (let i = 0; i < 3; i++) O.bird(g, g.rr(100, 1100), g.rr(200, 360), 1, night ? "#ccd" : "#333");
    const flakes = mode === "snowfall" ? 220 : 70;
    for (let i = 0; i < flakes; i++) g.circ(g.rr(0, W), g.rr(0, 800), g.rr(1.5, 3.5), "rgba(255,255,255,.9)");
  },

  party(g, v) {
    const wall = ["#fff3e0", "#e8f4fd", "#fde8f1", "#eefaf0"][v % 4], stripe = ["#ffe0b2", "#d0e8fb", "#fbd0e2", "#d7f2dc"][v % 4];
    g.rect(0, 0, W, 560, wall); for (let i = 0; i < 20; i++) g.rect(i * 64, 0, 32, 560, stripe);
    const fl = Array.from({ length: 14 }, () => g.rr(0, 360)), fi = g.ri(1, 12), flAlt = fl[fi] + g.rr(120, 240);
    const dFlag = g.d("깃발 하나 색", [80 + fi * 80, 92, 26]);
    g.line([[40, 60], [600, 110], [1160, 60]], "#888", 2);
    fl.forEach((h, i) => { const x0 = 80 + i * 80, y0 = i < 7 ? 64 + i * 6.5 : 110 - (i - 7) * 6.5; g.poly([[x0 - 22, y0], [x0 + 22, y0], [x0, y0 + 44]], g.hsl(i === fi && dFlag ? flAlt : h, 75, 58)); });
    const word = "HAPPY BIRTHDAY", mi = g.pick([1, 4, 6, 9, 12]);
    const dWord = g.d("글자 하나 없어짐", [270 + mi * 48, 180, 26]);
    [...word].forEach((ch, i) => { if (!(i === mi && dWord) && ch !== " ") g.text(ch, 270 + i * 48, 180, 40, g.hsl(i * 26, 70, 50)); });
    const wx = g.rr(820, 960);
    g.rect(wx, 230, 200, 170, "#fff"); g.rect(wx + 10, 240, 180, 150, "#9fd8ff"); g.line([[wx + 100, 240], [wx + 100, 390]], "#fff", 6); g.line([[wx + 10, 315], [wx + 190, 315]], "#fff", 6);
    const dMoon = g.d("창밖 해", [wx + 50, 280, 20]);
    if (dMoon) g.circ(wx + 50, 280, 16, "#ffd84a");
    g.rect(0, 560, W, 240, "#c49a6c"); for (let i = 0; i < 10; i++) g.rect(i * 120, 560, 3, 240, "#a87c50");
    g.rect(260, 520, 680, 24, "#fff"); g.rect(280, 544, 16, 140, "#8b5a2b"); g.rect(904, 544, 16, 140, "#8b5a2b");
    const ch = g.rr(0, 360), chAlt = ch + g.rr(120, 240), nc = g.ri(4, 6);
    const dCake = g.d("케이크 색", [600, 470, 70]);
    const dCan = g.d("초 개수", [600, 380, 50]);
    g.rect(520, 440, 160, 80, g.hsl(dCake ? chAlt : ch, 60, 75)); g.rect(540, 395, 120, 48, g.hsl(dCake ? chAlt : ch, 60, 82)); g.rect(520, 470, 160, 10, "#fff");
    const n = dCan ? nc - 1 : nc;
    for (let i = 0; i < n; i++) { const cx = 560 + (i * 80) / Math.max(1, nc - 1); g.rect(cx - 3, 365, 6, 30, g.hsl(i * 60, 70, 60)); g.ell(cx, 358, 4, 8, "#ffb300"); }
    for (const px of [360, 820]) {
      const h = g.rr(0, 360), alt = h + g.rr(120, 240);
      const dCup = g.d("컵 색", [px, 498, 22]);
      g.poly([[px - 18, 478], [px + 18, 478], [px + 13, 518], [px - 13, 518]], g.hsl(dCup ? alt : h, 70, 60));
    }
    for (let i = 0; i < 2; i++) {
      const hx = 420 + i * 340, h = g.rr(0, 360), alt = h + g.rr(120, 240);
      const dHat = g.d("고깔모자 색", [hx, 490, 24]);
      g.poly([[hx - 18, 518], [hx, 462], [hx + 18, 518]], g.hsl(dHat ? alt : h, 70, 58)); g.circ(hx, 460, 6, "#fff");
    }
    for (let i = 0; i < 4; i++) O.present(g, 120 + i * 300 + g.rr(-30, 30), g.rr(740, 780), g.rr(70, 100), g.rr(60, 90));
    for (let i = 0; i < 7; i++) O.balloon(g, 60 + i * 170 + g.rr(-30, 30), g.rr(250, 420), 1.1);
  },
};

// ── 준비된 그림 50장
const LIST = [
  ["village", 5, "마을"], ["beach", 4, "바닷가"], ["city", 4, "도시"], ["sea", 4, "바닷속"], ["space", 4, "우주"], ["market", 4, "과일 가게"],
  ["desk", 4, "책상"], ["forest", 4, "숲"], ["toys", 4, "장난감 선반"], ["park", 4, "공원"], ["winter", 5, "겨울 마을"], ["party", 4, "생일 파티"],
];
const VARIANT = {
  village: ["낮", "노을", "가을", "밤", "봄"], beach: ["한낮", "노을", "아침", "열대"], city: ["밤", "해질녘", "낮", "눈 오는 밤"], sea: ["얕은 바다", "깊은 바다", "산호초", "난파선"],
  space: ["보라 성운", "푸른 성운", "분홍 성운", "청록 성운"], market: ["빨강", "파랑", "초록", "주황"], desk: ["하늘색 벽", "베이지 벽", "연두 벽", "보라 벽"], forest: ["여름", "가을", "안개", "저녁"],
  toys: ["분홍 방", "파랑 방", "노랑 방", "초록 방"], park: ["봄", "여름", "가을", "축제"], winter: ["낮", "크리스마스", "눈 오는 날", "해질녘", "눈사람 들판"], party: ["주황", "파랑", "분홍", "초록"],
};
export const PUZZLES = LIST.flatMap(([theme, n, name]) => Array.from({ length: n }, (_, v) => ({ theme, v, name: `${name} · ${VARIANT[theme][v]}` })));

// 그림 한 장 그리기. active: 다르게 그릴 후보 id들, collect: 후보를 모을 배열(없으면 null)
export function drawPuzzle(ctx, i, active = new Set(), collect = null) {
  const p = PUZZLES[i];
  const g = kit(ctx, 1000 + i * 7919, active, collect);
  T[p.theme](g, p.v);
}

// 후보 목록. 다른 물체에 가려 실제로 달라 보이지 않는 후보는 뺀다 (작게 그려 비교)
const CACHE = new Map();
export function candidates(i) {
  if (CACHE.has(i)) return CACHE.get(i);
  const S = 0.25, cw = W * S, ch = H * S;
  const c = document.createElement("canvas");
  c.width = cw; c.height = ch;
  const x = c.getContext("2d", { willReadFrequently: true });
  const shot = (active, list = null) => { x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cw, ch); x.setTransform(S, 0, 0, S, 0, 0); drawPuzzle(x, i, active, list); return x.getImageData(0, 0, cw, ch).data; };
  const list = [], base = shot(new Set(), list);
  const out = list.filter((q) => {
    const d = shot(new Set([q.id]));
    let n = 0;
    for (let k = 0; k < d.length; k += 4) if (Math.abs(d[k] - base[k]) + Math.abs(d[k + 1] - base[k + 1]) + Math.abs(d[k + 2] - base[k + 2]) > 40 && ++n >= 3) return true;
    return false;
  });
  CACHE.set(i, out);
  return out;
}

// 후보 고르기: 서로 겹치지 않게 n개. 난이도에 따라 큰 것(쉬움) / 작은 것(어려움)을 고른다
export function pickDiffs(cands, n, level = "normal", keep = []) {
  const size = (c) => Math.max(...c.parts.map((p) => p.r));
  const sorted = [...cands].sort((a, b) => size(a) - size(b));
  const k = Math.ceil(sorted.length * 0.6);
  const pool = level === "easy" ? sorted.slice(sorted.length - k) : level === "hard" ? sorted.slice(0, k) : sorted;
  const chosen = cands.filter((c) => keep.includes(c.id));
  const free = (c) => chosen.every((o) => !overlaps(o, c));
  for (const c of pool.map((c) => [Math.random(), c]).sort((a, b) => a[0] - b[0]).map((x) => x[1])) {
    if (chosen.length >= n) break;
    if (!chosen.includes(c) && free(c) && !sameLabelTooMany(chosen, c)) chosen.push(c);
  }
  return chosen.map((c) => c.id);
}
export const overlaps = (a, b) => a.parts.some((p) => b.parts.some((q) => Math.hypot(p.x - q.x, p.y - q.y) < p.r + q.r + 8));
const sameLabelTooMany = (chosen, c) => chosen.filter((o) => o.label === c.label).length >= 1;   // 같은 종류는 한 번만

// 고른 후보로 한 판 만들기 → { w, h, orig, mod, spots } (960x640, 좌표도 줄인 값)
export function buildRound(i, ids, cands) {
  const S = 0.8, w = W * S, h = H * S;
  const draw = (active) => {
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    const x = c.getContext("2d");
    x.scale(S, S);
    drawPuzzle(x, i, active, null);
    return c.toDataURL("image/jpeg", 0.88);
  };
  const byId = new Map(cands.map((c) => [c.id, c]));
  const spots = ids.map((id) => byId.get(id)).filter(Boolean).map((c) => {
    const parts = c.parts.map((p) => ({ x: Math.round(p.x * S), y: Math.round(p.y * S), r: Math.max(8, Math.round(p.r * S)) }));
    return parts.length > 1 ? { ...parts[0], fx: c.label, parts } : { ...parts[0], fx: c.label };
  });
  return { w, h, orig: draw(new Set()), mod: draw(new Set(ids)), spots };
}

// 고르기 화면용 작은 그림
export function thumb(i, cw = 240) {
  const c = document.createElement("canvas");
  c.width = cw; c.height = Math.round((cw * H) / W);
  const x = c.getContext("2d");
  x.scale(cw / W, cw / W);
  drawPuzzle(x, i);
  return c;
}
