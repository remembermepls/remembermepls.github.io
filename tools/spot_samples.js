// 틀린그림찾기 예시 그림 만들기: node tools/spot_samples.js
// spot/samples/01.jpg ~ 10.jpg (960x640)와 미리보기용 01-s.jpg (240x160)를 만든다.
// 같은 이름이면 항상 같은 그림이 나오도록 난수 씨앗을 고정했다.
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

const NAMES = ["village", "beach", "night", "sea", "space", "fruit", "desk", "forest", "toys", "park"];
const OUT = path.join(__dirname, "..", "spot", "samples");

function draw(name) {
  const W = 1200, H = 800;
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const x = c.getContext("2d");
  let s = [...name].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 2147483647, 7) || 7;
  const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const rr = (a, b) => a + R() * (b - a);
  const pick = (a) => a[Math.floor(R() * a.length)];
  const hsl = (h, sa = 70, l = 55, a = 1) => `hsla(${h},${sa}%,${l}%,${a})`;
  const TAU = Math.PI * 2;
  const circ = (cx, cy, r, f, st, lw) => { x.beginPath(); x.arc(cx, cy, r, 0, TAU); if (f) { x.fillStyle = f; x.fill(); } if (st) { x.lineWidth = lw || 2; x.strokeStyle = st; x.stroke(); } };
  const ell = (cx, cy, rx, ry, f, rot = 0) => { x.beginPath(); x.ellipse(cx, cy, rx, ry, rot, 0, TAU); x.fillStyle = f; x.fill(); };
  const rect = (a, b, w, h, f) => { x.fillStyle = f; x.fillRect(a, b, w, h); };
  const poly = (pts, f) => { x.beginPath(); x.moveTo(...pts[0]); pts.slice(1).forEach((p) => x.lineTo(...p)); x.closePath(); x.fillStyle = f; x.fill(); };
  const line = (pts, st, lw) => { x.beginPath(); x.moveTo(...pts[0]); pts.slice(1).forEach((p) => x.lineTo(...p)); x.strokeStyle = st; x.lineWidth = lw; x.lineCap = "round"; x.stroke(); };
  const grad = (y0, y1, stops) => { const g = x.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, col]) => g.addColorStop(o, col)); return g; };
  const text = (t, tx, ty, size, f, align = "center") => { x.font = `900 ${size}px sans-serif`; x.textAlign = align; x.textBaseline = "middle"; x.fillStyle = f; x.fillText(t, tx, ty); };

  const cloud = (cx, cy, k) => { for (let i = 0; i < 5; i++) circ(cx + (i - 2) * 26 * k, cy + (i % 2 ? -12 : 4) * k, (24 + R() * 10) * k, "#fff"); };
  const tree = (tx, ty, k) => {
    rect(tx - 7 * k, ty - 44 * k, 14 * k, 44 * k, "#6b4423");
    circ(tx, ty - 66 * k, 34 * k, hsl(rr(90, 140), 55, rr(30, 42)));
    circ(tx - 20 * k, ty - 52 * k, 22 * k, hsl(rr(90, 140), 55, rr(34, 46)));
    circ(tx + 20 * k, ty - 54 * k, 24 * k, hsl(rr(90, 140), 55, rr(34, 46)));
    for (let i = 0; i < 3; i++) if (R() < 0.6) circ(tx + rr(-25, 25) * k, ty - rr(45, 90) * k, 5 * k, pick(["#e33", "#f93", "#fd3"]));
  };
  const pine = (tx, ty, k, h) => {
    rect(tx - 6 * k, ty - 24 * k, 12 * k, 24 * k, "#5a3a1e");
    for (let i = 0; i < 3; i++) poly([[tx - (46 - i * 10) * k, ty - (20 + i * 34) * k], [tx, ty - (80 + i * 34) * k], [tx + (46 - i * 10) * k, ty - (20 + i * 34) * k]], hsl(h, 45, 24 + i * 6));
  };
  const flower = (fx, fy, r) => {
    line([[fx, fy], [fx, fy + r * 4]], "#3a7a2a", r * 0.5);
    const col = hsl(rr(0, 360), 80, 62);
    for (let i = 0; i < 5; i++) { const a = i * TAU / 5; circ(fx + Math.cos(a) * r, fy + Math.sin(a) * r, r * 0.8, col); }
    circ(fx, fy, r * 0.6, "#ffd84a");
  };
  const person = (px, py, k) => {
    const skin = pick(["#f1c27d", "#e0ac69", "#c68642", "#ffdbac"]);
    rect(px - 8 * k, py - 24 * k, 7 * k, 24 * k, pick(["#334", "#2a4f8a", "#555"]));
    rect(px + 1 * k, py - 24 * k, 7 * k, 24 * k, pick(["#334", "#2a4f8a", "#555"]));
    rect(px - 11 * k, py - 56 * k, 22 * k, 34 * k, hsl(rr(0, 360), 65, 52));
    line([[px - 11 * k, py - 52 * k], [px - 20 * k, py - 30 * k]], skin, 5 * k);
    line([[px + 11 * k, py - 52 * k], [px + 20 * k, py - 30 * k]], skin, 5 * k);
    circ(px, py - 68 * k, 12 * k, skin);
    x.beginPath(); x.arc(px, py - 70 * k, 12.5 * k, Math.PI, TAU); x.fillStyle = pick(["#222", "#5b3a1c", "#b5651d", "#e8c26a"]); x.fill();
  };
  const star = (cx, cy, r, f) => { x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? r * 0.45 : r; x.lineTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d); } x.closePath(); x.fillStyle = f; x.fill(); };
  const fish = (fx, fy, k, col, dir) => {
    x.save(); x.translate(fx, fy); x.scale(dir * k, k);
    poly([[-24, 0], [-46, -16], [-42, 0], [-46, 16]], col);
    ell(0, 0, 30, 16, col);
    x.fillStyle = "rgba(255,255,255,.45)"; for (let i = 0; i < 3; i++) x.fillRect(-12 + i * 9, -13, 4, 26);
    poly([[-4, -14], [8, -26], [12, -12]], col);
    circ(17, -4, 5, "#fff"); circ(18, -4, 2.5, "#000");
    x.restore();
  };
  const house = (hx, hy, w, h) => {
    const roof = hsl(rr(0, 360), 50, 35);
    rect(hx + w * 0.65, hy - h * 0.2 - 40, 16, 40, "#8a4b3a");
    rect(hx, hy - h, w, h, hsl(rr(0, 360), 60, 62));
    poly([[hx - 14, hy - h], [hx + w / 2, hy - h - w * 0.55], [hx + w + 14, hy - h]], roof);
    for (let i = 0; i < 2; i++) { rect(hx + 12 + i * (w - 50), hy - h + 18, 26, 26, "#fffbe0"); line([[hx + 25 + i * (w - 50), hy - h + 18], [hx + 25 + i * (w - 50), hy - h + 44]], "#7a5", 3); }
    rect(hx + w / 2 - 14, hy - 46, 28, 46, "#6b3d1e"); circ(hx + w / 2 + 8, hy - 22, 3, "#fd3");
  };
  const car = (cx, cy, k, col) => {
    rect(cx - 50 * k, cy - 26 * k, 100 * k, 22 * k, col);
    poly([[cx - 30 * k, cy - 26 * k], [cx - 18 * k, cy - 46 * k], [cx + 22 * k, cy - 46 * k], [cx + 34 * k, cy - 26 * k]], col);
    rect(cx - 14 * k, cy - 42 * k, 16 * k, 14 * k, "#bde"); rect(cx + 6 * k, cy - 42 * k, 16 * k, 14 * k, "#bde");
    circ(cx - 28 * k, cy - 4 * k, 11 * k, "#222"); circ(cx + 28 * k, cy - 4 * k, 11 * k, "#222");
    circ(cx - 28 * k, cy - 4 * k, 4 * k, "#aaa"); circ(cx + 28 * k, cy - 4 * k, 4 * k, "#aaa");
    rect(cx + 44 * k, cy - 22 * k, 6 * k, 6 * k, "#ffe680");
  };

  const S = {
    village() {
      rect(0, 0, W, H, grad(0, 480, [[0, "#6fbff0"], [1, "#d9f0ff"]]));
      circ(1060, 110, 62, "#ffd84a");
      for (let i = 0; i < 12; i++) line([[1060, 110], [1060 + Math.cos(i * TAU / 12) * 95, 110 + Math.sin(i * TAU / 12) * 95]], "#ffd84a", 5);
      for (let i = 0; i < 5; i++) cloud(rr(60, 900), rr(50, 190), rr(0.8, 1.3));
      poly([[0, 420], [180, 260], [360, 420]], "#7f9fb5"); poly([[260, 420], [520, 230], [760, 420]], "#6b8ca3"); poly([[640, 420], [880, 280], [1200, 420]], "#87a7bb");
      rect(0, 410, W, 390, grad(410, 800, [[0, "#6cba52"], [1, "#2f6b2a"]]));
      poly([[560, 800], [640, 800], [610, 470], [590, 470]], "#d8c08a");
      for (let i = 0; i < 6; i++) house(40 + i * 195, rr(520, 560), rr(120, 150), rr(130, 180));
      for (let i = 0; i < 7; i++) tree(rr(20, 1180), rr(600, 660), rr(0.7, 1.1));
      for (let i = 0; i < 40; i++) { rect(i * 30, 690, 8, 44, "#f4f0e0"); } rect(0, 700, W, 6, "#f4f0e0"); rect(0, 722, W, 6, "#f4f0e0");
      for (let i = 0; i < 45; i++) flower(rr(10, 1190), rr(740, 790), rr(5, 9));
      for (let i = 0; i < 4; i++) { const bx = rr(100, 1100), by = rr(240, 380); line([[bx - 12, by], [bx, by + 6], [bx + 12, by]], "#333", 3); }
    },
    beach() {
      rect(0, 0, W, 330, grad(0, 330, [[0, "#4fa8e8"], [1, "#cfeeff"]]));
      circ(180, 110, 56, "#ffe066");
      for (let i = 0; i < 4; i++) cloud(rr(350, 1150), rr(50, 180), rr(0.7, 1.1));
      rect(0, 300, W, 190, grad(300, 490, [[0, "#1f7fbf"], [1, "#5cc6d8"]]));
      for (let r = 0; r < 6; r++) for (let i = 0; i < 16; i++) { x.beginPath(); x.arc(i * 80 + (r % 2) * 40, 320 + r * 28, 18, Math.PI * 1.1, Math.PI * 1.9); x.strokeStyle = "rgba(255,255,255,.6)"; x.lineWidth = 3; x.stroke(); }
      for (let i = 0; i < 4; i++) { const bx = rr(80, 1120), by = rr(330, 420); poly([[bx - 40, by], [bx + 40, by], [bx + 28, by + 16], [bx - 28, by + 16]], pick(["#c0392b", "#8e5a2b", "#2c3e50"])); poly([[bx, by - 70], [bx, by - 4], [bx + 36, by - 4]], "#fff"); poly([[bx - 2, by - 60], [bx - 2, by - 4], [bx - 30, by - 4]], pick(["#f6c", "#fd3", "#6cf"])); line([[bx, by - 72], [bx, by]], "#333", 3); }
      rect(0, 480, W, 320, grad(480, 800, [[0, "#f6dfa3"], [1, "#e6c27a"]]));
      for (let i = 0; i < 300; i++) circ(rr(0, W), rr(490, 800), 1.6, "rgba(160,120,60,.35)");
      for (let i = 0; i < 5; i++) {
        const ux = 100 + i * 230 + rr(-30, 30), uy = rr(560, 640);
        line([[ux, uy - 90], [ux, uy + 40]], "#555", 5);
        const c1 = hsl(rr(0, 360), 75, 55);
        for (let k = 0; k < 6; k++) { x.beginPath(); x.moveTo(ux, uy - 90); x.arc(ux, uy - 90, 85, Math.PI + k * Math.PI / 6, Math.PI + (k + 1) * Math.PI / 6); x.closePath(); x.fillStyle = k % 2 ? "#fff" : c1; x.fill(); }
        const tw = hsl(rr(0, 360), 70, 60); x.save(); x.translate(ux + 60, uy + 70); x.rotate(rr(-0.3, 0.3)); rect(-60, -24, 120, 48, tw); for (let k = 0; k < 4; k++) rect(-60 + k * 30, -24, 12, 48, "rgba(255,255,255,.7)"); x.restore();
      }
      for (let i = 0; i < 4; i++) { const bx = rr(60, 1140), by = rr(700, 780); circ(bx, by, 20, "#fff"); x.save(); x.beginPath(); x.arc(bx, by, 20, 0, TAU); x.clip(); rect(bx - 20, by - 7, 40, 7, "#e33"); rect(bx - 20, by + 4, 40, 7, "#36c"); x.restore(); }
      for (let i = 0; i < 12; i++) { const sx = rr(30, 1170), sy = rr(560, 790); const col = pick(["#f7c6a3", "#fbe3d0", "#e8a0a0"]); for (let k = 0; k < 5; k++) { x.beginPath(); x.moveTo(sx, sy); x.arc(sx, sy, 12, Math.PI + k * 0.6, Math.PI + k * 0.6 + 0.55); x.closePath(); x.fillStyle = col; x.fill(); } }
      const cx = 960, cy = 760; rect(cx - 70, cy - 60, 140, 60, "#d9b26a"); for (let i = 0; i < 4; i++) { rect(cx - 70 + i * 40, cy - 90, 22, 30, "#d9b26a"); } rect(cx - 15, cy - 120, 30, 60, "#cfa55e"); poly([[cx - 20, cy - 120], [cx, cy - 150], [cx + 20, cy - 120]], "#c99c50"); rect(cx - 2, cy - 180, 3, 30, "#555"); poly([[cx + 1, cy - 180], [cx + 30, cy - 172], [cx + 1, cy - 164]], "#e33");
      for (let i = 0; i < 6; i++) { const gx = rr(300, 1150), gy = rr(60, 250); line([[gx - 16, gy], [gx - 6, gy - 8], [gx, gy]], "#333", 3); line([[gx, gy], [gx + 6, gy - 8], [gx + 16, gy]], "#333", 3); }
      ell(260, 740, 24, 16, "#e74c3c"); for (let k = -1; k <= 1; k += 2) { line([[260 + k * 22, 740], [260 + k * 40, 724]], "#e74c3c", 5); circ(260 + k * 42, 720, 7, "#e74c3c"); } circ(252, 728, 4, "#fff"); circ(268, 728, 4, "#fff");
    },
    night() {
      rect(0, 0, W, H, grad(0, 640, [[0, "#070b24"], [1, "#2a2f6b"]]));
      for (let i = 0; i < 220; i++) circ(rr(0, W), rr(0, 420), rr(0.6, 2.2), `rgba(255,255,255,${rr(0.3, 1)})`);
      for (let i = 0; i < 6; i++) star(rr(40, 1160), rr(30, 300), rr(6, 11), "#fff7c2");
      circ(980, 120, 60, "#fff4c4"); circ(960, 104, 10, "#e8dca6"); circ(1000, 140, 14, "#e8dca6"); circ(992, 96, 6, "#e8dca6");
      let bx = 0;
      while (bx < W) {
        const w = rr(70, 130), h = rr(200, 470), top = 640 - h, col = hsl(rr(220, 260), 25, rr(14, 24));
        rect(bx, top, w, h, col);
        if (R() < 0.3) { rect(bx + w / 2 - 2, top - 40, 4, 40, "#889"); circ(bx + w / 2, top - 42, 4, "#f44"); }
        for (let wy = top + 16; wy < 620; wy += 26) for (let wx = bx + 10; wx < bx + w - 18; wx += 22) rect(wx, wy, 12, 14, R() < 0.55 ? pick(["#ffd76a", "#ffe9a8", "#fff3c4", "#8fd3ff"]) : "#1b1e3a");
        bx += w + rr(2, 12);
      }
      rect(0, 640, W, 160, "#2b2b33");
      for (let i = 0; i < 12; i++) rect(i * 110 + 20, 715, 60, 8, "#e8e8e8");
      for (let i = 0; i < 6; i++) { const lx = 60 + i * 220; rect(lx - 3, 560, 6, 82, "#556"); circ(lx, 556, 12, "#ffeaa0"); circ(lx, 556, 30, "rgba(255,234,160,.18)"); }
      for (let i = 0; i < 5; i++) car(rr(60, 1140), rr(690, 780), rr(0.8, 1), hsl(rr(0, 360), 70, 50));
    },
    sea() {
      rect(0, 0, W, H, grad(0, H, [[0, "#4cc3e6"], [1, "#0b3d6b"]]));
      for (let i = 0; i < 6; i++) { const lx = rr(0, W); poly([[lx, 0], [lx + 60, 0], [lx + 220, H], [lx + 100, H]], "rgba(255,255,255,.06)"); }
      x.beginPath(); x.moveTo(0, 690); for (let i = 0; i <= 12; i++) x.lineTo(i * 100, 680 + Math.sin(i) * 20); x.lineTo(W, H); x.lineTo(0, H); x.fillStyle = "#e6cf96"; x.fill();
      for (let i = 0; i < 200; i++) circ(rr(0, W), rr(690, 800), 1.8, "rgba(140,110,60,.4)");
      for (let i = 0; i < 16; i++) { const sx = rr(0, W), h = rr(120, 330); x.beginPath(); x.moveTo(sx, 700); for (let k = 1; k <= 10; k++) x.lineTo(sx + Math.sin(k * 0.9 + sx) * 18, 700 - h * k / 10); x.strokeStyle = hsl(rr(100, 150), 60, rr(28, 42)); x.lineWidth = rr(6, 12); x.lineCap = "round"; x.stroke(); }
      for (let i = 0; i < 7; i++) { const cx = rr(40, 1160), cy = rr(680, 740), col = pick(["#ff6f91", "#ff9671", "#ffc75f", "#c34a8a"]); for (let k = 0; k < 7; k++) circ(cx + rr(-40, 40), cy - rr(0, 70), rr(10, 20), col); }
      for (let i = 0; i < 6; i++) star(rr(40, 1160), rr(730, 790), rr(14, 22), pick(["#ff7f50", "#ffb347", "#e65c75"]));
      rect(820, 700, 110, 64, "#7a4a1f"); rect(820, 680, 110, 24, "#8f5a28"); rect(866, 700, 18, 20, "#f5c542"); rect(820, 710, 110, 6, "#f5c542");
      for (let i = 0; i < 18; i++) fish(rr(60, 1140), rr(60, 600), rr(0.7, 1.4), hsl(rr(0, 360), 80, 58), pick([1, -1]));
      for (let i = 0; i < 2; i++) { const jx = rr(150, 1050), jy = rr(100, 300); x.beginPath(); x.arc(jx, jy, 40, Math.PI, TAU); x.closePath(); x.fillStyle = "rgba(230,150,255,.75)"; x.fill(); for (let k = 0; k < 6; k++) line([[jx - 30 + k * 12, jy], [jx - 30 + k * 12 + Math.sin(k) * 10, jy + 70]], "rgba(230,150,255,.7)", 4); }
      for (let i = 0; i < 70; i++) circ(rr(0, W), rr(0, 650), rr(3, 12), null, "rgba(255,255,255,.7)", 2);
    },
    space() {
      rect(0, 0, W, H, grad(0, H, [[0, "#05030f"], [1, "#1b0d3a"]]));
      for (let i = 0; i < 6; i++) circ(rr(0, W), rr(0, H), rr(120, 260), hsl(rr(250, 330), 70, 40, 0.12));
      for (let i = 0; i < 350; i++) circ(rr(0, W), rr(0, H), rr(0.5, 2), `rgba(255,255,255,${rr(0.3, 1)})`);
      for (let i = 0; i < 10; i++) star(rr(0, W), rr(0, H), rr(5, 10), pick(["#fff", "#ffe9a0", "#a0d8ff"]));
      const planet = (px, py, r, h, ring) => {
        circ(px, py, r, hsl(h, 60, 55));
        x.save(); x.beginPath(); x.arc(px, py, r, 0, TAU); x.clip(); for (let k = -3; k <= 3; k++) rect(px - r, py + k * r / 3.5, r * 2, r / 9, hsl(h + 20, 50, 40, 0.6)); circ(px + r * 0.4, py + r * 0.4, r, "rgba(0,0,0,.25)"); x.restore();
        if (ring) { x.beginPath(); x.ellipse(px, py, r * 1.8, r * 0.45, -0.3, 0, TAU); x.strokeStyle = hsl(h + 40, 60, 75, 0.85); x.lineWidth = r * 0.12; x.stroke(); }
      };
      planet(220, 200, 90, 25, true); planet(980, 560, 130, 200, false); planet(760, 150, 45, 120, true); planet(420, 620, 55, 330, false); planet(1100, 140, 30, 60, false);
      x.save(); x.translate(600, 420); x.rotate(-0.6);
      poly([[-30, 60], [-60, 110], [-30, 90]], "#e74c3c"); poly([[30, 60], [60, 110], [30, 90]], "#e74c3c");
      rect(-30, -60, 60, 150, "#ecf0f1"); poly([[-30, -60], [0, -130], [30, -60]], "#e74c3c");
      circ(0, -10, 16, "#3498db", "#7f8c8d", 5); poly([[-18, 90], [18, 90], [0, 150]], "#f39c12"); poly([[-9, 90], [9, 90], [0, 125]], "#fff3a0");
      x.restore();
      for (let i = 0; i < 9; i++) { const ax = rr(40, 1160), ay = rr(40, 760), ar = rr(12, 34); const pts = []; for (let k = 0; k < 9; k++) { const a = k * TAU / 9, d = ar * rr(0.75, 1.1); pts.push([ax + Math.cos(a) * d, ay + Math.sin(a) * d]); } poly(pts, "#8a7f73"); circ(ax - ar * 0.3, ay - ar * 0.2, ar * 0.22, "#6d645a"); circ(ax + ar * 0.3, ay + ar * 0.25, ar * 0.16, "#6d645a"); }
      x.save(); x.translate(330, 420); x.rotate(0.3); rect(-50, -14, 34, 28, "#3b6fd1"); rect(16, -14, 34, 28, "#3b6fd1"); for (let k = 0; k < 3; k++) { line([[-50 + k * 11, -14], [-50 + k * 11, 14]], "#9cc0ff", 1.5); line([[16 + k * 11, -14], [16 + k * 11, 14]], "#9cc0ff", 1.5); } rect(-16, -18, 32, 36, "#d4af37"); line([[0, -18], [0, -40]], "#ccc", 3); circ(0, -42, 5, "#f44"); x.restore();
    },
    fruit() {
      rect(0, 0, W, H, "#f3e3c3");
      for (let i = 0; i < 24; i++) rect(i * 50, 0, 25, 110, i % 2 ? "#fff" : "#d63031");
      for (let i = 0; i < 24; i++) { x.beginPath(); x.arc(i * 50 + 25, 110, 25, 0, Math.PI); x.fillStyle = i % 2 ? "#fff" : "#d63031"; x.fill(); }
      const shelves = [300, 520, 740];
      const fruits = {
        apple: (fx, fy) => { circ(fx, fy, 22, pick(["#d63031", "#e84118", "#c23616"])); circ(fx - 7, fy - 8, 5, "rgba(255,255,255,.5)"); line([[fx, fy - 20], [fx + 2, fy - 30]], "#5a3a1e", 3); ell(fx + 9, fy - 27, 8, 4, "#4cd137", -0.5); },
        orange: (fx, fy) => { circ(fx, fy, 21, "#f39c12"); circ(fx, fy - 18, 3, "#2d7a2d"); circ(fx - 7, fy - 6, 4, "rgba(255,255,255,.4)"); },
        lemon: (fx, fy) => { ell(fx, fy, 24, 17, "#f9e43b"); ell(fx - 6, fy - 5, 6, 3, "rgba(255,255,255,.5)"); },
        grape: (fx, fy) => { for (let k = 0; k < 4; k++) for (let j = 0; j <= 3 - k; j++) circ(fx - (3 - k) * 7 + j * 14, fy - 12 + k * 12, 8, "#6c3483"); line([[fx, fy - 22], [fx, fy - 32]], "#5a3a1e", 3); },
        pear: (fx, fy) => { circ(fx, fy + 6, 20, "#a3cb38"); circ(fx, fy - 12, 13, "#a3cb38"); line([[fx, fy - 24], [fx - 2, fy - 34]], "#5a3a1e", 3); },
        melon: (fx, fy) => { x.beginPath(); x.arc(fx, fy + 4, 26, Math.PI, TAU); x.closePath(); x.fillStyle = "#27ae60"; x.fill(); x.beginPath(); x.arc(fx, fy + 4, 21, Math.PI, TAU); x.closePath(); x.fillStyle = "#ff4757"; x.fill(); for (let k = 0; k < 5; k++) ell(fx - 12 + k * 6, fy - 6 + (k % 2) * 6, 2, 3.5, "#222"); },
        banana: (fx, fy) => { for (let k = 0; k < 3; k++) { x.beginPath(); x.arc(fx, fy - 30 + k * 6, 30, 0.35 * Math.PI, 0.85 * Math.PI); x.strokeStyle = "#f6d32d"; x.lineWidth = 9; x.lineCap = "round"; x.stroke(); } },
      };
      const kinds = Object.keys(fruits);
      shelves.forEach((sy, si) => {
        rect(20, sy, W - 40, 22, "#8b5a2b"); rect(20, sy + 22, W - 40, 8, "#6b4423");
        for (let b = 0; b < 5; b++) {
          const bx = 40 + b * 228, kind = kinds[(si * 5 + b + Math.floor(R() * 3)) % kinds.length];
          rect(bx, sy - 70, 200, 70, "#c8955a"); for (let k = 0; k < 3; k++) rect(bx, sy - 70 + k * 24, 200, 3, "#a5743f");
          for (let r = 0; r < 2; r++) for (let k = 0; k < 5; k++) fruits[kind](bx + 22 + k * 39 + (r ? 18 : 0), sy - 78 - r * 30);
          rect(bx + 60, sy + 34, 80, 34, "#fff"); text(`${pick([1, 2, 3, 5])},${pick(["000", "500"])}`, bx + 100, sy + 51, 20, "#c0392b");
        }
      });
      for (let i = 0; i < 3; i++) { const bx = 160 + i * 400; ell(bx, 790, 70, 18, "#c8955a"); }
    },
    desk() {
      rect(0, 0, W, 470, "#dfe6ee");
      for (let i = 0; i < 30; i++) rect(i * 42, 0, 2, 470, "rgba(0,0,0,.04)");
      rect(40, 200, 520, 14, "#8b5a2b"); rect(40, 400, 520, 14, "#8b5a2b");
      [[60, 200], [60, 400]].forEach(([sx, sy]) => { let bx = sx; while (bx < 540) { const w = rr(18, 34), h = rr(90, 140); rect(bx, sy - h, w, h, hsl(rr(0, 360), 55, rr(35, 60))); rect(bx, sy - h + 14, w, 4, "rgba(255,255,255,.5)"); rect(bx, sy - 22, w, 4, "rgba(255,255,255,.5)"); bx += w + 2; } });
      rect(700, 60, 280, 200, "#fff"); rect(712, 72, 256, 176, "#87ceeb"); poly([[712, 248], [800, 150], [880, 248]], "#4a8f4a"); poly([[820, 248], [900, 170], [968, 248]], "#3b7a3b"); circ(920, 110, 22, "#ffd84a");
      circ(1090, 150, 64, "#fff", "#333", 6); for (let i = 0; i < 12; i++) { const a = i * TAU / 12; line([[1090 + Math.cos(a) * 52, 150 + Math.sin(a) * 52], [1090 + Math.cos(a) * 58, 150 + Math.sin(a) * 58]], "#333", 3); } line([[1090, 150], [1090, 108]], "#333", 5); line([[1090, 150], [1122, 166]], "#333", 4);
      for (let i = 0; i < 5; i++) { const nx = rr(600, 1160), ny = rr(300, 420); x.save(); x.translate(nx, ny); x.rotate(rr(-0.2, 0.2)); rect(-30, -30, 60, 60, pick(["#fff176", "#ffab91", "#a5d6a7", "#90caf9"])); for (let k = 0; k < 3; k++) rect(-20, -14 + k * 12, 40, 3, "rgba(0,0,0,.25)"); x.restore(); }
      rect(0, 470, W, 330, "#b07a45"); for (let i = 0; i < 14; i++) line([[0, 480 + i * 24], [W, 486 + i * 24 + Math.sin(i) * 8]], "rgba(90,50,20,.35)", 2);
      for (let i = 0; i < 5; i++) { const w = rr(150, 190); rect(130 - w / 2 + 70 + rr(-8, 8), 720 - i * 26, w, 24, hsl(rr(0, 360), 50, rr(35, 60))); } rect(380, 640, 440, 120, "#dcdde1"); for (let r = 0; r < 4; r++) for (let k = 0; k < 14; k++) rect(392 + k * 30, 652 + r * 26, 24, 20, "#f5f6fa");
      line([[200, 590], [200, 470], [300, 420]], "#555", 10); poly([[270, 400], [360, 380], [350, 460]], "#f39c12"); ell(200, 594, 50, 12, "#555");
      for (let i = 0; i < 3; i++) { x.save(); x.translate(560 + i * 60, 560); x.rotate(rr(-0.4, 0.4)); rect(-50, -66, 100, 132, "#fff"); for (let k = 0; k < 8; k++) rect(-40, -50 + k * 14, rr(50, 80), 3, "#bbb"); x.restore(); }
      rect(900, 560, 80, 100, "#e74c3c"); x.beginPath(); x.arc(984, 600, 22, -Math.PI / 2, Math.PI / 2); x.strokeStyle = "#e74c3c"; x.lineWidth = 10; x.stroke(); ell(940, 562, 40, 10, "#5b3a1c");
      for (let i = 0; i < 3; i++) line([[925 + i * 15, 545], [920 + i * 15, 520], [930 + i * 15, 495]], "rgba(255,255,255,.7)", 4);
      rect(1040, 580, 70, 90, "#95a5a6"); for (let i = 0; i < 6; i++) { const px = 1048 + i * 10; line([[px, 580], [px + rr(-10, 10), 500]], pick(["#f1c40f", "#e74c3c", "#3498db", "#2ecc71"]), 8); }
      rect(60, 740, 80, 50, "#a0522d"); for (let i = 0; i < 7; i++) ell(100 + rr(-30, 30), 720 - rr(0, 60), 12, 26, hsl(rr(100, 140), 50, 40), rr(-1, 1));
    },
    forest() {
      rect(0, 0, W, 260, grad(0, 260, [[0, "#9ad0f5"], [1, "#e6f5ff"]]));
      for (let i = 0; i < 3; i++) cloud(rr(100, 1100), rr(40, 140), rr(0.8, 1.2));
      rect(0, 240, W, 560, grad(240, 800, [[0, "#5d9e4b"], [1, "#2e5a24"]]));
      for (let row = 0; row < 3; row++) for (let i = 0; i < 14; i++) pine(i * 90 + rr(-20, 20) + row * 30, 300 + row * 70, 0.9 + row * 0.25, rr(110, 150));
      x.beginPath(); x.moveTo(520, 800); x.quadraticCurveTo(600, 600, 560, 500); x.lineTo(620, 500); x.quadraticCurveTo(700, 620, 720, 800); x.closePath(); x.fillStyle = "#c9a36b"; x.fill();
      rect(820, 450, 160, 110, "#8b5a2b"); for (let k = 0; k < 6; k++) rect(820, 450 + k * 18, 160, 3, "#6b4423"); poly([[800, 450], [900, 380], [1000, 450]], "#5a3a1e"); rect(880, 500, 34, 60, "#4a2d14"); rect(835, 475, 30, 26, "#fff2b0"); rect(940, 475, 30, 26, "#fff2b0");
      for (let i = 0; i < 10; i++) { const mx = rr(30, 1170), my = rr(600, 780), k = rr(0.7, 1.3); rect(mx - 5 * k, my - 18 * k, 10 * k, 18 * k, "#f5f0e1"); x.beginPath(); x.arc(mx, my - 18 * k, 18 * k, Math.PI, TAU); x.fillStyle = "#e74c3c"; x.fill(); circ(mx - 7 * k, my - 26 * k, 3 * k, "#fff"); circ(mx + 6 * k, my - 24 * k, 2.5 * k, "#fff"); }
      for (let i = 0; i < 8; i++) { const rx = rr(30, 1170), ry = rr(560, 790); ell(rx, ry, rr(22, 40), rr(14, 22), "#8e8e8e"); ell(rx - 6, ry - 6, 10, 5, "#b0b0b0"); }
      for (let i = 0; i < 3; i++) { const bx = rr(100, 1100), by = rr(640, 760); ell(bx, by, 22, 16, "#f0f0f0"); circ(bx + 18, by - 12, 11, "#f0f0f0"); ell(bx + 16, by - 32, 4, 12, "#f0f0f0"); ell(bx + 24, by - 30, 4, 12, "#f0f0f0", 0.3); circ(bx + 22, by - 13, 2, "#000"); }
      for (let i = 0; i < 30; i++) flower(rr(10, 1190), rr(560, 790), rr(4, 7));
      for (let i = 0; i < 5; i++) { const bx = rr(100, 1100), by = rr(80, 220); line([[bx - 12, by], [bx, by + 6], [bx + 12, by]], "#333", 3); }
    },
    toys() {
      rect(0, 0, W, H, "#fde7ee");
      for (let r = 0; r < 20; r++) for (let k = 0; k < 30; k++) circ(k * 42 + (r % 2) * 21, r * 42, 4, "rgba(200,120,160,.25)");
      const shelves = [230, 450, 670];
      const toys = [
        (tx, ty) => { const L = pick(["A", "B", "C", "D", "E", "K", "M", "Z"]); rect(tx - 26, ty - 52, 52, 52, hsl(rr(0, 360), 70, 58)); rect(tx - 20, ty - 46, 40, 40, "rgba(255,255,255,.35)"); text(L, tx, ty - 26, 30, "#fff"); },
        (tx, ty) => { circ(tx, ty - 28, 28, hsl(rr(0, 360), 75, 55)); x.save(); x.beginPath(); x.arc(tx, ty - 28, 28, 0, TAU); x.clip(); rect(tx - 28, ty - 34, 56, 12, "#fff"); x.restore(); },
        (tx, ty) => { const col = pick(["#a0522d", "#d2a679", "#c68642"]); circ(tx, ty - 22, 22, col); circ(tx, ty - 56, 18, col); circ(tx - 14, ty - 70, 7, col); circ(tx + 14, ty - 70, 7, col); circ(tx - 6, ty - 58, 2.5, "#000"); circ(tx + 6, ty - 58, 2.5, "#000"); circ(tx, ty - 50, 4, "#3a2412"); ell(tx, ty - 20, 12, 14, "rgba(255,255,255,.35)"); },
        (tx, ty) => { rect(tx - 20, ty - 40, 40, 40, "#95a5a6"); rect(tx - 16, ty - 72, 32, 28, "#bdc3c7"); circ(tx - 7, ty - 60, 5, "#e74c3c"); circ(tx + 7, ty - 60, 5, "#2ecc71"); line([[tx, ty - 72], [tx, ty - 86]], "#555", 3); circ(tx, ty - 88, 4, "#f1c40f"); rect(tx - 12, ty - 30, 24, 8, "#34495e"); },
        (tx, ty) => car(tx, ty, 0.55, hsl(rr(0, 360), 75, 50)),
        (tx, ty) => { poly([[tx - 26, ty], [tx, ty - 70], [tx + 26, ty]], hsl(rr(0, 360), 65, 55)); circ(tx, ty - 74, 8, "#fff"); rect(tx - 26, ty - 10, 52, 10, "#fff"); },
        (tx, ty) => { for (let k = 0; k < 4; k++) rect(tx - 28 + k * 4, ty - 14 - k * 14, 56 - k * 8, 12, hsl(k * 70 + rr(0, 40), 70, 58)); line([[tx, ty], [tx, ty - 66]], "#8b5a2b", 4); },
      ];
      shelves.forEach((sy) => {
        rect(30, sy, W - 60, 18, "#fff"); rect(30, sy + 18, W - 60, 6, "#e0c8d0");
        let tx = 70; while (tx < W - 60) { pick(toys)(tx, sy); tx += rr(78, 110); }
      });
      rect(0, 700, W, 100, "#c49a6c"); for (let i = 0; i < 12; i++) rect(i * 100, 700, 3, 100, "#a87c50");
      ell(600, 770, 360, 34, "#6c5ce7"); ell(600, 770, 300, 26, "#a29bfe"); ell(600, 770, 220, 18, "#6c5ce7");
      for (let i = 0; i < 6; i++) { const bx = rr(100, 1100), by = rr(740, 790); circ(bx, by - 14, 14, pick(["#e84393", "#00b894", "#fdcb6e", "#0984e3"])); }
    },
    park() {
      rect(0, 0, W, 420, grad(0, 420, [[0, "#74b9ff"], [1, "#dff2ff"]]));
      for (let i = 0; i < 4; i++) cloud(rr(80, 1120), rr(40, 160), rr(0.7, 1.2));
      rect(0, 400, W, 400, grad(400, 800, [[0, "#78c850"], [1, "#3f8a2e"]]));
      for (let i = 0; i < 6; i++) tree(rr(20, 1180), rr(430, 470), rr(0.9, 1.3));
      ell(880, 640, 220, 70, "#4aa3df"); ell(880, 630, 190, 52, "#6ec1f0"); for (let i = 0; i < 4; i++) { const dx = rr(740, 1020), dy = rr(610, 660); ell(dx, dy, 18, 11, "#fff"); circ(dx + 14, dy - 10, 8, "#fff"); poly([[dx + 21, dy - 11], [dx + 30, dy - 8], [dx + 21, dy - 6]], "#f39c12"); }
      x.beginPath(); x.moveTo(0, 560); x.quadraticCurveTo(400, 480, 640, 800); x.lineTo(500, 800); x.quadraticCurveTo(300, 560, 0, 620); x.closePath(); x.fillStyle = "#dcc79a"; x.fill();
      for (let i = 0; i < 3; i++) { const bx = 120 + i * 230, by = 520 + i * 40; rect(bx, by, 110, 10, "#8b5a2b"); rect(bx, by - 26, 110, 8, "#8b5a2b"); rect(bx + 8, by + 10, 6, 22, "#444"); rect(bx + 96, by + 10, 6, 22, "#444"); }
      for (let i = 0; i < 4; i++) { const lx = 60 + i * 300; rect(lx - 3, 380, 6, 120, "#333"); rect(lx - 12, 368, 24, 16, "#333"); rect(lx - 9, 371, 18, 10, "#fff3a0"); }
      for (let i = 0; i < 10; i++) person(rr(40, 1160), rr(520, 790), rr(0.9, 1.3));
      for (let i = 0; i < 14; i++) { const bx = rr(40, 1160), by = rr(60, 360), col = hsl(rr(0, 360), 80, 58); line([[bx, by + 34], [bx + rr(-20, 20), by + 130]], "rgba(80,80,80,.7)", 1.5); ell(bx, by, 22, 30, col); poly([[bx - 5, by + 34], [bx + 5, by + 34], [bx, by + 28]], col); ell(bx - 7, by - 10, 5, 9, "rgba(255,255,255,.5)"); }
      for (let i = 0; i < 3; i++) { const kx = rr(200, 1000), ky = rr(80, 220), col = hsl(rr(0, 360), 75, 55); poly([[kx, ky - 40], [kx + 28, ky], [kx, ky + 50], [kx - 28, ky]], col); line([[kx, ky - 40], [kx, ky + 50]], "#fff", 2); line([[kx - 28, ky], [kx + 28, ky]], "#fff", 2); for (let k = 0; k < 4; k++) poly([[kx + k * 6, ky + 56 + k * 22], [kx + 10 + k * 6, ky + 62 + k * 22], [kx + k * 6, ky + 68 + k * 22]], pick(["#e74c3c", "#f1c40f", "#3498db"])); }
    },
  };
  S[name]();
  const out = (w, h, q) => { const o = document.createElement("canvas"); o.width = w; o.height = h; const ox = o.getContext("2d"); ox.imageSmoothingQuality = "high"; ox.drawImage(c, 0, 0, w, h); return o.toDataURL("image/jpeg", q); };
  return [out(960, 640, 0.86), out(240, 160, 0.8)];
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch();
  const p = await b.newPage();
  for (const [i, name] of NAMES.entries()) {
    const [big, small] = await p.evaluate(draw, name);
    const f = String(i + 1).padStart(2, "0");
    fs.writeFileSync(path.join(OUT, `${f}.jpg`), Buffer.from(big.split(",")[1], "base64"));
    fs.writeFileSync(path.join(OUT, `${f}-s.jpg`), Buffer.from(small.split(",")[1], "base64"));
  }
  await b.close();
})();
