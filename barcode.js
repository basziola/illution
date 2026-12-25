// The scan section: a sheet of moving art that rolls up to show the code underneath, then rolls back down with the next artwork on it.
import { byId } from "./products.js";
import { paint, artSize, loadArt } from "./tee.js";
import { CODE } from "./code.js";
const SHOW = ["garden", "rooster", "freedom", "muse"];
const HOLD = { art: 3.2, code: 2.4, roll: 2.2 }; // seconds
// the badge exactly as in assets/illution-badge.svg
const LOGO = new Path2D("M419.549 222.606H515.04806V137.90702H419.549ZM484.802 153.214C490.613 153.299 497.473 154.858 497.473 161.463 497.473 168.068 490.613 169.627 484.802 169.74H449.794C444.012 169.684 437.124 168.039 437.124 161.463 437.124 154.887 444.012 153.243 449.794 153.214ZM426.352 161.463C426.352 147.743 438.002 144.569 449.426 144.569H485.171C496.594 144.569 508.216 147.743 508.216 161.463 508.216 175.183 496.594 178.358 485.171 178.358H449.426C438.002 178.358 426.352 175.183 426.352 161.463M497.105 215.945V200.411C497.105 193.268 491.605 190.773 485.171 190.773H449.426C442.963 190.773 437.464 193.268 437.464 200.411V215.945H426.21V199.759C426.21 187.315 437.01 182.128 448.547 182.128H486.021C497.558 182.128 508.387 187.315 508.387 199.759V215.945Z");
const INK = "#0a0a0c";
export const barcodeHTML = () => `<section class="sec"><div class="scanband"><div class="scanwords"><h2>Scan it.<br>It moves.</h2><a class="btn big" href="#/scan">Try the scan</a></div><canvas role="img" aria-label="Moving artwork that rolls up to show an ILLUTION scan code"></canvas></div></section>`;

/** The ILLUTION code: round dots, soft corners, the logo in the middle. */
function code(W, H) {
  const c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d"), n = CODE.length, Q = Math.min(W * .8, H * .8), q = Q / n, X = (W - Q) / 2, Y = (H - Q) / 2;
  x.fillStyle = "#fff"; x.fillRect(0, 0, W, H); x.fillStyle = INK;
  const bw = Math.ceil(n * .27) | 1, bh = Math.ceil(n * .24) | 1, in_ = (i, j) => Math.abs(i - (n - 1) / 2) <= bw / 2 && Math.abs(j - (n - 1) / 2) <= bh / 2, eye = (i, j) => (i < 7 || i >= n - 7) && j < 7 || i < 7 && j >= n - 7, on = (i, j) => CODE[j]?.[i] === "1" && !in_(i, j) && !eye(i, j);
  // dots join up into soft upright strokes, like the lines of a drawing
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { if (!on(i, j) || on(i, j - 1)) continue; let k = j; while (on(i, k + 1)) k++; x.beginPath(); x.roundRect(X + (i + .07) * q, Y + (j + .07) * q, q * .86, (k - j + .86) * q, q * .43); x.fill(); }
  for (const [i, j] of [[0, 0], [n - 7, 0], [0, n - 7]]) { const a = X + i * q, b = Y + j * q; x.beginPath(); x.roundRect(a, b, 7 * q, 7 * q, 2.3 * q); x.roundRect(a + q, b + q, 5 * q, 5 * q, 1.5 * q); x.fill("evenodd"); x.beginPath(); x.roundRect(a + 2 * q, b + 2 * q, 3 * q, 3 * q, 1 * q); x.fill(); }
  const z = Math.min((bw - .6) * q / 95.5, (bh - .6) * q / 84.7); x.save(); x.translate(W / 2, H / 2); x.scale(z, -z); x.translate(-467.3, -180.26); x.fill(LOGO, "evenodd"); x.restore();
  return c;
}
const ease = (v) => .5 - .5 * Math.cos(Math.PI * v);

export function wakeBarcode(root, { scene, calm }) {
  const c = root.querySelector(".scanband canvas"), x = c.getContext("2d"), sheet = document.createElement("canvas"), o = sheet.getContext("2d"), pic = document.createElement("canvas"), g = pic.getContext("2d"); let qr, t = 0, n = 0;
  SHOW.forEach((id) => loadArt(byId(id))); const all = HOLD.art + HOLD.code + HOLD.roll * 2;
  scene(c, (now, dt, s) => {
    if (calm && !s.dirty) return;
    const r = Math.min(devicePixelRatio || 1, 2), W = Math.round(c.clientWidth * r), H = Math.round(c.clientHeight * r); if (!W) return; if (c.width !== W || c.height !== H || !qr) { c.width = sheet.width = W; c.height = sheet.height = H; qr = code(W, H); }
    if (!calm) t += dt; if (t >= all) { t -= all; }
    // how far down the sheet reaches: 1 = all art, 0 = all code
    const a = HOLD.art, b = a + HOLD.roll, d = b + HOLD.code; let down = calm ? .5 : t < a ? 1 : t < b ? 1 - ease((t - a) / HOLD.roll) : t < d ? 0 : ease((t - d) / HOLD.roll);
    if (t >= b && t < d) s.turn ||= (n = (n + 1) % SHOW.length, true); else s.turn = false;
    x.drawImage(qr, 0, 0); if (down <= 0) return;
    const p = byId(SHOW[n]), [aw, ah] = artSize(p, 1000), scenic = p.id === "garden" || p.id === "freedom", z = scenic ? Math.max(W / aw, H / ah) : Math.min(W * .9 / aw, H * .9 / ah), w = Math.round(aw * z), h = Math.round(ah * z);
    if (pic.width !== w || pic.height !== h) { pic.width = w; pic.height = h; } g.clearRect(0, 0, w, h); s.dirty = paint(g, p, w, h, calm ? 4 : now % 1000) === false;
    o.fillStyle = p.ground; o.fillRect(0, 0, W, H); o.drawImage(pic, (W - w) / 2, (H - h) / 2);
    if (down >= 1) { x.drawImage(sheet, 0, 0); return; }
    // the roll gets fatter as more of the sheet is on it
    const R = H * (.05 + .05 * (1 - down)), y = down * (H + R * 2.4) - R * 1.2, top = y - R / 2, S = x.createLinearGradient(0, y, 0, y + R * 1.7); S.addColorStop(0, "#00000066"); S.addColorStop(.4, "#00000026"); S.addColorStop(1, "#00000000"); x.fillStyle = S; x.fillRect(0, y, W, R * 1.7);
    if (top > 0) x.drawImage(sheet, 0, 0, W, top, 0, 0, W, top);
    // the rolled part shows the back of the sheet, with a hint of the art coming through
    x.save(); x.beginPath(); x.rect(0, top, W, R); x.clip(); x.fillStyle = "#fff"; x.fillRect(0, top, W, R); x.globalAlpha = .55; x.translate(0, 2 * top + R); x.scale(1, -1); x.drawImage(sheet, 0, 0, W, H, 0, top - Math.max(0, top - R), W, H); x.restore();
    const G = x.createLinearGradient(0, top, 0, top + R); for (const [k, v] of [[0, "#0000003d"], [.1, "#00000014"], [.34, "#ffffff8c"], [.6, "#ffffff1a"], [.85, "#0000001f"], [1, "#00000047"]]) G.addColorStop(k, v); x.fillStyle = G; x.fillRect(0, top, W, R);
  }, 50);
}
