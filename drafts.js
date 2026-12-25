// Claude's first sample drawings, kept as drafts for the team to look at (#/drafts). Nothing in the shop uses these.
const TAU = Math.PI * 2, { sin, cos, floor, abs, min, max, PI, hypot } = Math;
const rnd = (n) => { const s = sin(n * 127.1 + 311.7) * 43758.5453; return s - floor(s); };
const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
const inOut = (x) => x < .5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
const lerp = (a, b, t) => a + (b - a) * t;
const poly = (c, p, f) => { c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fillStyle = f; c.fill(); };
const disc = (c, x, y, r, f) => { c.beginPath(); c.arc(x, y, max(0, r), 0, TAU); c.fillStyle = f; c.fill(); };
const type = (c, s, x, y, size, f, align = "center", w = 125) => {
  c.font = `850 ${size}px Archivo, Arial, sans-serif`; if ("fontStretch" in c) c.fontStretch = w > 110 ? "expanded" : "normal";
  c.textAlign = align; c.textBaseline = "alphabetic"; c.fillStyle = f; c.fillText(s, x, y);
};
const fitType = (c, s, x, y, width, f) => { type(c, "", x, y, 100, f); type(c, s, x, y, 100 * width / c.measureText(s).width, f); };

// 1. A staircase that only goes down, and never gets anywhere.
function downstairs(c, w, h, t) {
  const s = w / 7.35, X = [.866 * s, .5 * s], Y = [-.866 * s, .5 * s], seq = [[1, 0, 4], [0, 1, 4], [-1, 0, 2], [0, -1, 2]], st = [];
  let x = 0, y = 0; for (const [dx, dy, n] of seq) for (let i = 0; i < n; i++) { st.push([x, y]); x += dx; y += dy; }
  const N = st.length, dz = 2 * s / N, H = 2.55 * s, ox = w * .5 - .866 * s, oy = h * .17;
  const at = (gx, gy, z) => [ox + gx * X[0] + gy * Y[0], oy + gx * X[1] + gy * Y[1] - z];
  const order = st.map((p, i) => i).sort((a, b) => st[a][0] + st[a][1] - st[b][0] - st[b][1] || a - b);
  for (const i of order) {
    const [a, b] = st[i], z = i * dz, q = (gx, gy, d = 0) => { const p = at(a + gx, b + gy, z); return [p[0], p[1] + d]; };
    const g = c.createLinearGradient(0, q(0, 0)[1], 0, q(1, 1)[1] + H);
    g.addColorStop(0, "#ff5a36"); g.addColorStop(.55, "#e0218a"); g.addColorStop(1, "#5a1fd1");
    poly(c, [q(0, 1), q(1, 1), q(1, 1, H), q(0, 1, H)], g);
    c.save(); poly(c, [q(1, 0), q(1, 1), q(1, 1, H), q(1, 0, H)], g); c.globalAlpha = .42; poly(c, [q(1, 0), q(1, 1), q(1, 1, H), q(1, 0, H)], "#1d0a55"); c.restore();
    poly(c, [q(0, 0), q(1, 0), q(1, 1), q(0, 1)], i % 2 ? "#ffe9c9" : "#ffd79a");
  }
  for (let k = 0; k < 4; k++) {
    const u = ((-t * 1.15 + k * 3) % N + N) % N, i = floor(u), f = u - i, a = st[i], b = st[(i + 1) % N];
    const wrap = i === N - 1, bz = wrap ? N * dz : (i + 1) * dz, B = wrap ? at(2.5, 2.5, bz) : at(b[0] + .5, b[1] + .5, bz), A = at(a[0] + .5, a[1] + .5, i * dz);
    const px = lerp(A[0], B[0], f), gy = lerp(A[1], B[1], f), hop = 4 * f * (1 - f) * s * .62, r = s * .27;
    c.save(); c.globalAlpha = .3 * (1 - hop / s); c.beginPath(); c.ellipse(px, gy, r * .95, r * .5, 0, 0, TAU); c.fillStyle = "#3a0a4a"; c.fill(); c.restore();
    const cy = gy - r * .85 - hop, g = c.createRadialGradient(px - r * .4, cy - r * .45, r * .1, px, cy, r * 1.05);
    g.addColorStop(0, "#fff"); g.addColorStop(.3, ["#7df9e4", "#ffe14a", "#8ec5ff", "#ff9ad5"][k]); g.addColorStop(1, ["#0a9c8d", "#e08600", "#1f4fe0", "#c81f7c"][k]);
    disc(c, px, cy, r, g);
  }
  fitType(c, "NO WAY DOWN", w / 2, h * .945, w * .94, "#ffe9c9");
}

// 2. Koi. The shirt is the pond.
function koi(c, w, h, t) {
  c.lineWidth = w * .0022;
  for (let i = 0; i < 9; i++) { const p = (t * .22 + rnd(i)) % 1, x = rnd(i + 20 + floor(t * .22 + rnd(i)) * 9) * w, y = rnd(i + 60 + floor(t * .22 + rnd(i)) * 5) * h;
    for (let j = 0; j < 3; j++) { const r = w * .075 * (p - j * .12); if (r > 0) { c.globalAlpha = (1 - p) * .75; c.strokeStyle = "#e9fbff"; c.beginPath(); c.ellipse(x, y, r, r * .8, 0, 0, TAU); c.stroke(); } } }
  c.globalAlpha = 1;
  const M = 22;
  for (let k = 0; k < 13; k++) {
    const sp = .07 + rnd(k + 3) * .04, ph = rnd(k + 9) * TAU, ax = .16 + rnd(k + 31) * .2, ay = .18 + rnd(k + 41) * .2, cx = .5 + (rnd(k + 51) - .5) * .75, cy = .5 + (rnd(k + 61) - .5) * .7, dir = k % 2 ? 1 : -1;
    const path = (u) => [w * (cx + ax * cos(dir * u + ph)), h * (cy + ay * sin(dir * u * (1 + (k % 3 === 0)) + ph * 1.7))];
    const L = w * (.2 + rnd(k + 71) * .07), pts = []; let u = t * sp * 3.2, [x, y] = path(u); pts.push([x, y]);
    while (pts.length < M) { u -= .009; const q = path(u), p = pts[pts.length - 1], d = hypot(q[0] - p[0], q[1] - p[1]); if (d >= L / M) pts.push(q); if (u < t * sp * 3.2 - 9) break; }
    const n = pts.length; if (n < M) continue;
    const S = pts.map((p, i) => { const a = pts[max(0, i - 1)], b = pts[min(n - 1, i + 1)], l = hypot(a[0] - b[0], a[1] - b[1]) || 1, nx = -(a[1] - b[1]) / l, ny = (a[0] - b[0]) / l, wag = sin(t * 5 + k - i * .34) * L * .055 * (i / n) ** 1.5; return { x: p[0] + nx * wag, y: p[1] + ny * wag, nx, ny }; });
    const wd = (i) => { const f = i / (n - 1); return L * .115 * (f < .28 ? Math.sqrt(1 - ((.28 - f) / .29) ** 2) : 1 - ((f - .28) / .72) ** 1.35 * .84); };
    const body = () => { c.beginPath(); S.forEach((q, i) => c[i ? "lineTo" : "moveTo"](q.x + q.nx * wd(i), q.y + q.ny * wd(i))); [...S].reverse().forEach((q, j) => { const i = n - 1 - j; c.lineTo(q.x - q.nx * wd(i), q.y - q.ny * wd(i)); }); c.closePath(); };
    c.save(); c.translate(L * .07, L * .1); c.globalAlpha = .28; c.fillStyle = "#04303f"; body(); c.fill(); c.restore();
    const kind = k % 4, base = ["#fffaf0", "#ff5a1f", "#fffaf0", "#ffc531"][kind], spot = ["#ff4713", "#fff3e0", "#15151c", "#fffaf0"][kind];
    const e = S[n - 1], e0 = S[n - 5], tx = e.x - e0.x, ty = e.y - e0.y, tl = hypot(tx, ty) || 1, dx = tx / tl, dy = ty / tl;
    c.globalAlpha = .92; c.fillStyle = base;
    for (const m of [-1, 1]) { const sw = sin(t * 5 + k - 8) * .25, fx = e.x + (dx * .3 - dy * .15 * m + -dy * sw * .3) * L, fy = e.y + (dy * .3 + dx * .15 * m + dx * sw * .3) * L; c.beginPath(); c.moveTo(e.x - dx * L * .04, e.y - dy * L * .04); c.quadraticCurveTo(e.x + (dx * .1 - dy * .13 * m) * L, e.y + (dy * .1 + dx * .13 * m) * L, fx, fy); c.quadraticCurveTo(e.x + dx * L * .16, e.y + dy * L * .16, e.x, e.y); c.fill(); }
    for (const [i, z] of [[6, 1], [13, .55]]) for (const m of [-1, 1]) { const q = S[i], b = S[i + 2], hx = q.x - b.x, hy = q.y - b.y, l = hypot(hx, hy) || 1, fl = .13 + .03 * sin(t * 3 + k), X = q.x + q.nx * wd(i) * m * .8, Y = q.y + q.ny * wd(i) * m * .8; c.beginPath(); c.moveTo(X, Y); c.quadraticCurveTo(X + q.nx * m * L * fl * z, Y + q.ny * m * L * fl * z, X + (q.nx * m * fl - hx / l * .14) * L * z, Y + (q.ny * m * fl - hy / l * .14) * L * z); c.quadraticCurveTo(X - hx / l * L * .07 * z, Y - hy / l * L * .07 * z, X - hx / l * L * .06 * z, Y - hy / l * L * .06 * z); c.fill(); }
    c.globalAlpha = 1; body(); c.fillStyle = base; c.fill(); c.save(); body(); c.clip();
    [[3, .1, .1], [8, -.35, .13], [13, .3, .1], [18, 0, .06]].forEach(([i, o, r], j) => { if (rnd(k * 7 + j) > .16) { const q = S[i]; c.beginPath(); c.ellipse(q.x + q.nx * wd(i) * o * 2, q.y + q.ny * wd(i) * o * 2, L * r * (1 + rnd(k + j) * .4), L * r * .72, rnd(k + j) * 3, 0, TAU); c.fillStyle = spot; c.fill(); } });
    c.globalAlpha = .16; c.strokeStyle = "#7a2100"; c.lineWidth = L * .05; c.beginPath(); S.forEach((q, i) => c[i ? "lineTo" : "moveTo"](q.x - q.nx * wd(i), q.y - q.ny * wd(i))); c.stroke(); c.restore();
    for (const m of [-1, 1]) disc(c, S[2].x + S[2].nx * wd(2) * .62 * m, S[2].y + S[2].ny * wd(2) * .62 * m, L * .014, "#15151c");
  }
}

// 3. Eyes that look back.
function awake(c, w, h, t, p) {
  const C = 4, R = 5, cw = w / C, ch = h / R, G = ["#ff3d2e", "#ffc91f", "#2447ff", "#ff9fd0", "#0c8f63", "#111116"], I = ["#2447ff", "#0c8f63", "#ff6a13", "#7a3cff", "#111116"];
  const look = p || { x: .5 + .5 * cos(t * .9), y: .5 + .45 * sin(t * 1.3) };
  for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) {
    const i = y * C + x, g = G[(x * 2 + y * 3 + (y > 2)) % 6], cx = (x + .5) * cw, cy = (y + .5) * ch, rx = cw * .43, ry = ch * .33;
    c.fillStyle = g; c.fillRect(x * cw, y * ch, cw + 1, ch + 1);
    const cyc = (t * .32 + rnd(i) * 3) % (2 + rnd(i + 5)), o = clamp(1 - (cyc < .11 ? 1 - abs(cyc / .055 - 1) : 0), .03);
    const lid = (k) => { c.beginPath(); c.moveTo(cx - rx, cy); c.bezierCurveTo(cx - rx * .45, cy - ry * 1.33 * k, cx + rx * .45, cy - ry * 1.33 * k, cx + rx, cy); c.bezierCurveTo(cx + rx * .45, cy + ry * 1.33 * k, cx - rx * .45, cy + ry * 1.33 * k, cx - rx, cy); c.closePath(); };
    c.save(); lid(o); c.fillStyle = "#fff"; c.fill(); c.clip();
    const dx = look.x * w - cx, dy = look.y * h - cy, d = hypot(dx, dy) || 1, q = min(1, d / (w * .3)), ex = cx + dx / d * rx * .42 * q, ey = cy + dy / d * ry * .42 * q, r = ch * .235, col = I[(i * 3 + y) % 5 === 4 && g === "#111116" ? 0 : (i * 3 + y) % 5];
    disc(c, ex, ey, r, col); c.strokeStyle = "#ffffff55"; c.lineWidth = r * .05;
    for (let k = 0; k < 18; k++) { const a = k / 18 * TAU; c.beginPath(); c.moveTo(ex + cos(a) * r * .55, ey + sin(a) * r * .55); c.lineTo(ex + cos(a) * r * .9, ey + sin(a) * r * .9); c.stroke(); }
    disc(c, ex, ey, r * (.48 + .06 * sin(t * 2 + i)), "#0b0b0e"); disc(c, ex - r * .3, ey - r * .34, r * .17, "#fff"); c.restore();
    lid(o); c.lineWidth = cw * .035; c.strokeStyle = "#0b0b0e"; c.lineJoin = "round"; c.stroke();
    for (let k = -2; k <= 2; k++) { const a = -PI / 2 + k * .36, bx = cx + k * rx * .36, by = cy - ry * (1 - (k * .36) ** 2 * .95) * o; c.beginPath(); c.moveTo(bx, by); c.lineTo(bx + cos(a) * ch * .1, by + sin(a) * ch * .1 * (o * 1.6 - .6)); c.stroke(); }
  }
}

// 4. A flower that never stops opening.
function bloom(c, w, h, t) {
  const cx = w / 2, cy = h * .46, R = w * .53, N = 9;
  const rings = []; for (let k = 0; k <= N; k++) rings.push({ u: (k + (t * .3) % 1) / N, id: floor(t * .3) - k });
  rings.sort((a, b) => b.u - a.u);
  for (const { u, id } of rings) {
    const r = R * u ** 1.15 * (1), n = 9, fade = clamp((1 - u) * 6), hue = ((id % 5) + 5) % 5;
    const pal = [["#ffd23f", "#ff7a00"], ["#ff8a3c", "#f0262f"], ["#ff6f91", "#d3125f"], ["#ffa5d8", "#e0218a"], ["#c9a0ff", "#6a28d9"]][hue];
    if (r < 2) continue; c.save(); c.globalAlpha = fade; c.translate(cx, cy); c.rotate(id * .349 + t * .05);
    for (let i = 0; i < n; i++) {
      c.save(); c.rotate(i / n * TAU); const pw = r * .46, g = c.createLinearGradient(0, 0, 0, -r); g.addColorStop(.25, pal[1]); g.addColorStop(1, pal[0]);
      c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-pw * .5, -r * .3, -pw * 1.15, -r * .72, -pw * .52, -r * .95); c.quadraticCurveTo(-pw * .2, -r * 1.05, 0, -r * .95); c.quadraticCurveTo(pw * .2, -r * 1.05, pw * .52, -r * .95); c.bezierCurveTo(pw * 1.15, -r * .72, pw * .5, -r * .3, 0, 0);
      c.fillStyle = g; c.fill(); c.lineWidth = r * .012; c.strokeStyle = "#5c062e55"; c.stroke();
      c.beginPath(); c.moveTo(0, -r * .35); c.quadraticCurveTo(r * .015, -r * .6, 0, -r * .84); c.strokeStyle = "#ffffff66"; c.stroke(); c.restore();
    } c.restore();
  }
  for (let i = 90; i > 0; i--) { const a = i * 2.39996 + t * .25, r = Math.sqrt(i / 90) * R * .15; disc(c, cx + cos(a) * r, cy + sin(a) * r, R * .0135, i % 3 ? "#2a0a1f" : "#ffd23f"); }
  fitType(c, "BIG BLOOM", w / 2, h * .985, w * .9, "#d3125f");
}

// 5. Cubes that turn inside out while you look.
function cubes(c, w, h, t) {
  const s = w / 7.1, dx = s * 1.732 * .82, r = dx / 1.732, dy = r * 1.5, P = [["#ffde59", "#ff8a00", "#e0321c"], ["#9df0ff", "#1f8bff", "#1a2bd8"], ["#ffc2e6", "#ff4fa8", "#a1127f"], ["#d8ffb0", "#27c26b", "#075e47"]];
  c.save(); c.beginPath(); c.rect(0, 0, w, h); c.clip();
  for (let y = -1; y * dy < h + r * 2; y++) for (let x = -1; x * dx < w + dx * 2; x++) {
    const cx = x * dx + (y & 1 ? dx / 2 : 0), cy = y * dy, d = hypot(cx - w / 2, cy - h / 2) / w, q = max(0, t * .38 - d * .55 + 1), f = inOut(clamp((q % 1) * 1.9)), turn = floor(q) + f, p = P[((floor((x + y * 2) / 2) + y) % 4 + 4) % 4];
    c.save(); c.translate(cx, cy); c.rotate(turn * PI / 3); const k = 1 - .13 * sin(f * PI); c.scale(k, k);
    const v = (i) => [cos(i * PI / 3 - PI / 2) * r * 1.012, sin(i * PI / 3 - PI / 2) * r * 1.012];
    poly(c, [[0, 0], v(5), v(0), v(1)], p[0]); poly(c, [[0, 0], v(1), v(2), v(3)], p[2]); poly(c, [[0, 0], v(3), v(4), v(5)], p[1]); c.restore();
  } c.restore();
}

// 6. Straight lines, and something big moving underneath.
function swell(c, w, h, t) {
  const L = 44, B = [0, 1, 2].map((k) => ({ x: w * (.5 + .27 * cos(t * .5 + k * 2.1)), y: h * (.5 + .3 * sin(t * .37 * (k + 1.4) + k * 2)), r: w * (.3 - k * .055), c: ["#ff4b1f", "#ffcf24", "#ff7ac6"][k] }));
  const at = (x, y0) => { let y = y0, m = 0, col = -1; B.forEach((b, i) => { const X = (x - b.x) / b.r, q = 1 - X * X; if (q <= 0) return; const hh = b.r * Math.sqrt(q), v = (y0 - b.y) / hh; if (abs(v) < 1) { const n = b.y + hh * sin(v * PI / 2) - (1 - v * v) * b.r * .16 * q; const z = (1 - v * v) * q; if (z > m) { y = n; m = z; col = i; } } }); return [y, m, col]; };
  for (let i = 0; i < L; i++) {
    const y0 = (i + .5) / L * h; let run = [], last = -2;
    const flush = () => { if (run.length < 2) return; c.beginPath(); run.forEach(([x, y, m], j) => c[j ? "lineTo" : "moveTo"](x, y - h / L * (.23 + m * .16))); for (let j = run.length - 1; j >= 0; j--) c.lineTo(run[j][0], run[j][1] + h / L * (.23 + run[j][2] * .16)); c.closePath(); c.fillStyle = last < 0 ? "#f6f4ee" : B[last].c; c.fill(); };
    for (let x = 0; x <= w; x += w / 220) { const [y, m, k] = at(x, y0); if (k !== last && last !== -2) { run.push([x, y, m]); flush(); run = []; } last = k; run.push([x, y, m]); }
    flush();
  }
}

// 7. Hidden: heat.
function heat(c, w, h, t) {
  const P = ["#1a0b5e", "#3a12a8", "#7a16c9", "#c313b0", "#f01f6e", "#ff4a2b", "#ff7d12", "#ffae14", "#ffd84a", "#fff3b8", "#ffffff"];
  c.save(); c.beginPath(); c.rect(0, 0, w, h); c.clip(); c.fillStyle = P[0]; c.fillRect(0, 0, w, h);
  const C = [[.34, .3, 1.02, 0], [.68, .69, 1.08, 2.4]];
  for (let l = 1; l < P.length; l++) { c.fillStyle = P[l]; c.beginPath();
    for (const [x, y, z, o] of C) { const k = 1 - (l - 1) / (P.length - .6), cx = w * (x + .07 * sin(t * .4 + o) * (1 - k * .5)), cy = h * (y + .06 * cos(t * .33 + o) * (1 - k * .5));
      for (let i = 0; i <= 120; i++) { const a = i / 120 * TAU, n = .13 * sin(a * 3 + t * .6 + o + l * .16) + .1 * sin(a * 2 - t * .43 + o * 2 - l * .22) + .06 * sin(a * 5 + t * .8 + l * .3), r = w * .56 * z * k * (1 + n); c[i ? "lineTo" : "moveTo"](cx + cos(a) * r, cy + sin(a) * r * 1.08); } }
    c.fill(); }
  c.restore();
}

// 8. Hidden: night, with the tide coming in.
function moon(c, w, h, t) {
  c.save(); c.beginPath(); c.rect(0, 0, w, h); c.clip();
  let g = c.createLinearGradient(0, 0, 0, h * .66); g.addColorStop(0, "#0b1a6b"); g.addColorStop(.6, "#5a35c9"); g.addColorStop(1, "#ff8fb0"); c.fillStyle = g; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 70; i++) { c.globalAlpha = .35 + .65 * abs(sin(t * (.6 + rnd(i)) + i)); disc(c, rnd(i + 1) * w, rnd(i + 200) * h * .5, w * (.0018 + rnd(i + 90) * .003), "#fff"); }
  c.globalAlpha = 1; const mx = w * .5, my = h * .36 + sin(t * .5) * h * .012, r = w * .3;
  for (let i = 3; i > 0; i--) { c.globalAlpha = .12; disc(c, mx, my, r * (1 + i * .13), "#fff2c4"); } c.globalAlpha = 1;
  c.save(); c.beginPath(); c.arc(mx, my, r, 0, TAU); c.clip(); c.fillStyle = "#fff2c4"; c.fillRect(0, 0, w, h);
  [[-.3, -.3, .22], [.32, -.08, .15], [-.1, .28, .27], [.42, .42, .13], [.1, -.6, .1], [-.62, .16, .11]].forEach(([x, y, z]) => { const X = ((x + t * .05 + 1.3) % 2.6) - 1.3; disc(c, mx + X * r, my + y * r, z * r, "#f3c98a"); disc(c, mx + X * r + z * r * .13, my + y * r + z * r * .13, z * r * .84, "#ffdfa6"); });
  c.restore();
  const hz = h * .62; g = c.createLinearGradient(0, hz, 0, h); g.addColorStop(0, "#4a2bb8"); g.addColorStop(1, "#060a3a"); c.fillStyle = g; c.fillRect(0, hz, w, h);
  for (let i = 0; i < 26; i++) { const f = i / 26, y = hz + f ** 1.5 * (h - hz), ww = r * (1.15 - .75 * sin(f * PI) + .25 * sin(t * 1.6 + i * 1.9)) * (1 + f * .35), x = mx + sin(t * 1.1 + i * .8) * w * .025 * (1 + f * 2); c.fillStyle = i % 4 === 1 ? "#ff8fb0" : "#fff2c4"; c.beginPath(); c.roundRect(x - ww, y, ww * 2, h * (.004 + .009 * f), 9); c.fill(); }
  c.restore();
}

export const ART = { downstairs, koi, awake, bloom, cubes, swell, heat, moon };
