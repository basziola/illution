// Makes the still artworks move. SAMPLE MOTION: the team's own animations replace this (set `video` on the piece in products.js).
// Each piece is a list of soft "pins". A pin holds one part of the drawing and sways, lifts, stretches or blinks it.
// All positions are pixels in the original screenshots, so new ones can be read straight off them.
import { BOX } from "./assets/art/boxes.js";
const D = Math.PI / 180;
// pin(x, y, radiusX, radiusY, { p: pivot, r: degrees, d: [moveX, moveY], s: [stretchX, stretchY], f: beats per second, o: offset, k: 1 = blink, e: soft edge })
const pin = (x, y, rx, ry, m = {}) => [x, y, rx, ry, ...(m.p || [x, y]), (m.r || 0) * D, m.f ?? .5, ...(m.d || [0, 0]), ...(m.s || [0, 0]), m.o || 0, m.k || 0, m.e || 1.45, 0];
const lift = (x, y, r, o, d = 8, f = .35, more = {}) => pin(x, y, r, r, { d: [0, d], o, f, r: 3, ...more });
export const PINS = {
  rooster: [pin(690, 480, 165, 160, { p: [690, 660], r: 3.4, f: .9 }), pin(930, 790, 95, 130, { p: [800, 800], r: 3.5, f: .45, o: 1 }), pin(555, 760, 85, 70, { p: [480, 700], r: 6, f: 1.8 }), pin(862, 670, 62, 72, { p: [840, 745], r: 5, f: .9, o: 1 }),
    pin(834, 490, 58, 58, { d: [0, 9], s: [.07, .07], f: .9 }), pin(540, 615, 26, 32, { r: 14, d: [0, 7], f: .9, o: 2 }), pin(566, 395, 58, 56, { r: 9, d: [0, 5], f: .45 }), pin(580, 881, 20, 20, { s: [.2, .2], f: 1.8 }), pin(847, 873, 28, 28, { s: [.16, .16], f: 1.8 }), pin(850, 1040, 100, 50, { p: [770, 1000], r: 2.6, f: 1.8 })],
  cr8: [pin(728, 710, 330, 285, { d: [0, 9], f: .36, e: 1.12 }), pin(725, 996, 240, 32, { s: [-.05, -.1], f: .36 }), pin(610, 505, 78, 58, { p: [612, 560], r: 5, f: .72 }), pin(492, 492, 60, 56, { s: [.07, .07], r: 3, f: .72 }), pin(990, 547, 46, 40, { p: [958, 535], r: 11, s: [.08, 0], f: 1.3 }),
    pin(725, 532, 17, 19, { d: [0, 8], r: 10, f: .6 }), pin(736, 494, 17, 17, { r: 26, d: [0, 6], f: .5, o: 1 }), pin(792, 537, 17, 14, { r: 20, d: [0, 6], f: .55, o: 2 }), pin(892, 684, 30, 34, { r: 13, f: .5, o: 2 }), pin(515, 697, 40, 32, { r: 9, d: [0, 7], f: .5, o: 3 }), pin(595, 957, 38, 44, { d: [0, 10], r: 7, f: .7, o: 1 }), pin(758, 570, 30, 38, { r: 7, f: .9 })],
  octopus: [pin(790, 550, 120, 115, { p: [755, 690], r: 3, f: .4, e: 1.6 }), pin(795, 432, 50, 44, { p: [788, 468], r: 7, f: .4, o: .6 }), pin(748, 592, 29, 21, { s: [0, -.9], f: .28, k: 1, e: 1.35 }), pin(495, 715, 58, 85, { p: [545, 720], r: 8, f: .6 }), pin(608, 640, 72, 48, { p: [660, 660], r: 5, f: .45, o: 1 }),
    pin(835, 1010, 60, 80, { p: [810, 900], r: 11, f: .45, o: 1 }), pin(590, 850, 58, 58, { p: [660, 850], r: 8, f: .5, o: 2 }), pin(655, 770, 55, 80, { p: [690, 850], r: 4, f: .5, o: 3 }), pin(885, 780, 80, 105, { p: [800, 820], r: 4.5, f: .45, o: 2 }),
    pin(570, 520, 78, 80, { p: [660, 570], r: 4, f: .4, o: 2 }), pin(940, 505, 80, 85, { p: [850, 560], r: -4, f: .4, o: 1 }), pin(965, 665, 40, 55, { p: [920, 690], r: 5, f: .5 }), pin(868, 392, 62, 58, { d: [7, 8], r: 3, f: .5 })],
  workplay: [pin(945, 340, 120, 88, { p: [875, 400], r: 6, f: .4 }), pin(988, 375, 62, 60, { p: [930, 330], r: 8, f: .8, o: 1 }), pin(790, 535, 92, 105, { p: [790, 610], r: 5, d: [0, 6], f: .5 }), pin(500, 485, 58, 54, { d: [0, 9], f: .5 }), pin(515, 540, 24, 30, { d: [6, 6], f: 1 }), pin(547, 740, 56, 52, { d: [0, 9], f: .5, o: 2 }), pin(955, 655, 54, 50, { d: [0, 8], f: .5, o: 1 }),
    pin(605, 836, 78, 62, { r: 5, d: [0, 5], f: .6 }), pin(660, 550, 72, 68, { p: [648, 492], r: 4, f: .55 }), pin(948, 475, 84, 48, { d: [0, 6], f: .45, o: 3 }), pin(622, 390, 100, 40, { d: [8, 7], f: .5 }), pin(510, 800, 30, 42, { r: 6, f: .5 }), pin(915, 825, 34, 48, { p: [935, 780], r: 8, f: .6 }), pin(728, 815, 48, 52, { r: 3, f: .5, o: 2 })],
  timeless: [pin(728, 600, 122, 175, { d: [0, 11], r: 1.4, p: [728, 780], f: .3, e: 1.25 }), pin(890, 390, 34, 38, { r: 9, d: [3, 6], f: .35 }), pin(595, 471, 27, 25, { r: 12, d: [0, 4], f: .4 }), pin(585, 555, 23, 19, { r: 12, d: [0, 4], f: .4, o: 1 }), pin(602, 630, 27, 30, { r: 12, d: [0, 4], f: .4, o: 2 }), pin(895, 785, 45, 82, { p: [880, 900], r: 5, f: .5 }), pin(675, 793, 30, 38, { p: [675, 832], r: 7, f: .6 }), pin(530, 1008, 36, 22, { p: [572, 1000], r: 12, f: .7 }), pin(930, 962, 42, 22, { p: [880, 955], r: 12, f: .7, o: 1 }), pin(577, 722, 20, 24, { r: 8, f: .5 })],
  muse: [pin(515, 525, 85, 125, { p: [630, 610], r: 3.6, s: [-.05, 0], f: .5 }), pin(940, 525, 85, 125, { p: [826, 610], r: -3.6, s: [-.05, 0], f: .5 }), pin(728, 455, 104, 66, { s: [-.24, 0], f: .8, e: 1.25 }), pin(565, 375, 40, 46, { p: [590, 395], r: 10, s: [-.22, 0], f: 1.2 }), pin(892, 375, 40, 46, { p: [866, 395], r: -10, s: [-.22, 0], f: 1.2 }),
    pin(458, 690, 46, 64, { p: [455, 740], r: 9, d: [0, 6], f: .6 }), pin(998, 690, 46, 64, { p: [1001, 740], r: -9, d: [0, 6], f: .6 }), pin(555, 780, 62, 92, { p: [630, 800], r: 3, f: .4, o: 1 }), pin(900, 780, 62, 92, { p: [826, 800], r: -3, f: .4, o: 1 }), pin(728, 940, 160, 60, { p: [728, 870], s: [.03, .09], f: .6 }),
    pin(446, 605, 26, 26, { s: [-.3, -.3], r: 20, f: .6 }), pin(1010, 605, 26, 26, { s: [-.3, -.3], r: 20, f: .6, o: 2 }), pin(543, 882, 22, 22, { s: [-.3, -.3], r: 20, f: .6, o: 3 }), pin(912, 882, 22, 22, { s: [-.3, -.3], r: 20, f: .6, o: 1 })],
  magick: [pin(705, 443, 58, 40, { p: [705, 478], r: 10, f: .3, e: 1.25 }), pin(460, 440, 21, 32, { d: [0, 10], r: 5, f: .4 }), pin(517, 437, 22, 52, { d: [0, 9], r: 4, f: .4, o: 1 }), pin(541, 486, 12, 24, { d: [0, 7], f: .5, o: 2 }), pin(465, 550, 19, 40, { d: [0, 9], r: 6, f: .45, o: 3 }), pin(485, 590, 14, 24, { d: [0, 8], f: .5, o: 1 }), pin(943, 608, 17, 32, { p: [943, 570], r: 12, f: .6 }), pin(965, 650, 14, 26, { d: [0, 8], f: .5, o: 2 }),
    pin(905, 513, 90, 56, { p: [900, 520], r: 5, d: [0, 7], f: .4 }), pin(530, 560, 55, 80, { p: [590, 625], r: 4, f: .4 }), pin(915, 700, 95, 130, { p: [800, 570], r: 3.4, f: .5 }), pin(985, 848, 50, 36, { r: 9, d: [0, 9], f: .7 }), pin(905, 915, 26, 28, { r: 9, d: [0, 7], f: .8, o: 1 }), pin(832, 953, 20, 16, { r: 9, d: [0, 6], f: .8, o: 2 }), pin(518, 772, 32, 28, { d: [6, 5], f: .5 }), pin(702, 303, 27, 27, { s: [-.25, -.25], f: .6 }), pin(625, 325, 24, 24, { s: [-.25, -.25], f: .6, o: 1 }), pin(780, 325, 24, 24, { s: [-.25, -.25], f: .6, o: 2 }), pin(565, 384, 24, 24, { s: [-.25, -.25], f: .6, o: 3 }), pin(840, 384, 24, 24, { s: [-.25, -.25], f: .6, o: 4 })],
  melody: [pin(728, 432, 142, 108, { p: [690, 530], r: 5, f: 1, e: 1.25 }), pin(681, 411, 22, 22, { s: [.2, .2], f: 2 }), pin(781, 396, 22, 22, { s: [.2, .2], f: 2 }), pin(683, 461, 40, 32, { s: [.05, .08], f: 2 }), pin(808, 441, 38, 32, { s: [.05, .08], f: 2 }), pin(502, 395, 86, 80, { p: [560, 465], r: -5, f: 1 }), pin(868, 895, 120, 90, { p: [780, 960], r: -3.4, f: 2 }), pin(655, 880, 105, 85, { p: [730, 940], r: 2.4, f: 1 }), pin(568, 503, 18, 22, { r: 18, d: [0, 9], f: 1 }), pin(864, 373, 17, 19, { s: [.3, .3], r: 14, f: 2 }), pin(868, 442, 20, 26, { s: [.25, .25], f: 2 }), pin(581, 441, 19, 19, { s: [-.35, -.35], r: 25, f: 1 }), pin(566, 677, 14, 16, { s: [.3, .3], f: 2 }), pin(927, 684, 18, 18, { s: [.3, .3], f: 2 })],
  // the poster's straight edges stay straight, so only parts well inside it (or fully outside) move
  possible: [pin(785, 850, 58, 58, { p: [790, 870], r: -6, d: [0, 5], s: [0, .06], f: .8, o: 1, e: 1.3 }), pin(592, 612, 38, 34, { p: [585, 655], r: 7, f: .5, e: 1.3 }), pin(883, 642, 26, 26, { s: [-.12, -.12], f: .5, e: 1.3 }), pin(672, 770, 34, 74, { p: [695, 690], r: 3, f: .5, e: 1.3 }), pin(840, 745, 42, 52, { p: [872, 770], r: 5, f: .8, e: 1.2 })],
  freedom: [pin(575, 366, 44, 28, { r: 9, d: [5, 9], f: .6 }), pin(627, 393, 36, 24, { r: 9, d: [5, 8], f: .6, o: 1 }), pin(903, 393, 22, 24, { r: 10, d: [-4, 7], f: .7 }), pin(947, 379, 30, 28, { r: 10, d: [-4, 8], f: .7, o: 2 }), pin(1090, 570, 46, 30, { d: [22, -4], f: .22, e: 1.9 }), pin(912, 812, 72, 66, { d: [12, 12], r: 4, f: .3, e: 1.6 })],
  garden: [pin(653, 303, 46, 58, { p: [665, 320], s: [-.35, 0], r: 7, f: 1.5 }), pin(768, 385, 88, 120, { d: [0, 10], f: .3, e: 1.25 }), pin(822, 570, 72, 78, { d: [0, 9], f: .3, o: 2 }), pin(608, 580, 130, 88, { p: [630, 690], r: 3, f: .5 }), pin(762, 620, 46, 62, { p: [735, 670], r: 9, f: .7 }), pin(446, 645, 44, 48, { p: [446, 725], r: 11, f: .5 }), pin(650, 608, 30, 22, { s: [0, -.9], f: .3, k: 1 }), pin(408, 614, 24, 22, { s: [-.35, 0], r: 8, f: 1.5, o: 1 }), pin(800, 577, 14, 14, { s: [-.35, 0], f: 1.5, o: 2 }), pin(525, 400, 66, 82, { p: [525, 490], r: 3, f: .4 }), pin(684, 682, 22, 18, { r: 14, d: [0, 7], f: .5 }), pin(910, 645, 26, 28, { r: 12, d: [0, 7], f: .5, o: 1 })],
};
const N = 24, VS = `#version 300 es
in vec2 a;out vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0,1);}`;
const FS = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D art,line;uniform vec4 box;uniform vec4 P[${N * 4}];uniform int n;uniform float t,open;
void main(){vec2 p=box.xy+vec2(v.x,1.-v.y)*box.zw;vec2 raw=p;float amp=smoothstep(0.,1.2,t);
 for(int i=0;i<n;i++){vec4 A=P[i*4],B=P[i*4+1],C=P[i*4+2],E=P[i*4+3];float d=length((p-A.xy)/A.zw);if(d>E.z)continue;
  float w=amp*(1.-smoothstep(1.,E.z,d)),ph=6.28318*B.w*t+E.x,s=sin(ph)-sin(E.x)*0.;
  if(E.y>.5){float c=fract(B.w*t+E.x);s=smoothstep(0.,.05,c)*(1.-smoothstep(.07,.13,c));}
  vec2 q=p-B.xy-C.xy*s*w;float r=-B.z*s*w;q=mat2(cos(r),sin(r),-sin(r),cos(r))*q;p=B.xy+q/(1.+C.zw*s*w);}
 vec2 u=(p-box.xy)/box.zw;vec4 c=texture(art,u);
 if(open>=0.){vec4 l=texture(line,u);vec2 m=(raw-box.xy-box.zw*vec2(.5,.45))/box.w;float R=open*1.05,e=length(m)+.035*sin(atan(m.y,m.x)*9.+t*3.);float k=smoothstep(R,R-.05,e);
  c=mix(l,c,k)+vec4(1.,.86,.45,1.)*.8*smoothstep(.03,0.,abs(e-R))*step(.01,open)*step(open,.98)*max(c.a,l.a);}
 o=c;}`;
const cv = document.createElement("canvas"), gl = cv.getContext("webgl2", { premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false });
let U; const tex = {}, waits = {};
if (gl) {
  const sh = (k, s) => { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(x)); return x; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const l = gl.getAttribLocation(pr, "a"); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
  U = Object.fromEntries(["art", "line", "box", "P", "n", "t", "open"].map((k) => [k, gl.getUniformLocation(pr, k)])); gl.uniform1i(U.art, 0); gl.uniform1i(U.line, 1);
}
const one = (n) => waits[n] ??= new Promise((ok, no) => { const i = new Image(); i.onerror = no; i.src = `assets/art/${n}.webp`; i.onload = () => {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i); gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE); tex[n] = t; ok(); }; });
export const loadPiece = (id) => Promise.all([one(id), ...(id === "muse" ? [one("muse-line")] : [])]);
export const pieceReady = (id) => !!tex[id] && (id !== "muse" || !!tex["muse-line"]);
const flat = Object.fromEntries(Object.entries(PINS).map(([k, v]) => [k, new Float32Array(v.flat())]));

const papers = [0, 1, 2, 3, 1, 0].map((i) => Object.assign(new Image(), { src: `assets/art/bits/possible-${i}.webp` }));
/** Little extras that light up on top of a drawing, in screenshot pixels. */
const OVER = {
  possible(c, t) { // the TV wakes up
    const k = Math.min(1, Math.max(0, (t - .3) / .5)); if (!k) return; c.save(); c.beginPath(); c.moveTo(662, 545); c.quadraticCurveTo(690, 531, 730, 531); c.lineTo(723, 588); c.lineTo(651, 595); c.quadraticCurveTo(650, 560, 662, 545); c.clip(); c.globalAlpha = k;
    c.transform(1, -.1, -.12, 1, 0, 0); const X = 718, Y = 604, W = 92, H = 74, phase = t % 7;
    if (phase < 4.6) { c.fillStyle = "#ff8a52"; c.fillRect(X, Y, W, H); c.fillStyle = "#1c1030"; const open = (t % 2.3) < .12 ? .12 : 1, look = Math.sin(t * .9) * 7; for (const x of [747, 781]) { c.beginPath(); c.ellipse(x + look, 636, 8, 13 * open, 0, 0, 7); c.fill(); } c.strokeStyle = "#1c1030"; c.lineWidth = 3.4; c.lineCap = "round"; c.beginPath(); c.arc(764 + look, 650, 9, .4, Math.PI - .4); c.stroke(); }
    else ["#f8f8f0", "#ffc531", "#12a59a", "#b58cf0", "#f0432e", "#552d86"].forEach((f, i) => { c.fillStyle = f; c.fillRect(X + i * W / 6, Y, W / 6 + 1, H); });
    c.globalAlpha = .13 * k; c.fillStyle = "#000"; for (let y = Y - 4 + (t * 9) % 4; y < Y + H; y += 4) c.fillRect(X, y, W, 1.6); c.restore();
    papers.forEach((im, i) => { if (!im.naturalWidth) return; const T = t * (.13 + i % 3 * .03) - .1 - i * .19; if (T < 0) return; const u = T % 1, x = 530 + (i * 137 + Math.floor(T) * 91) % 380 + 22 * Math.sin(t * 1.3 + i), y = 330 + u * 660; c.save(); c.globalAlpha = Math.min(1, u * 9, (1 - u) * 9); c.translate(x, y); c.rotate(Math.sin(t * 1.1 + i * 2) * .9); c.scale(.42, .42 * Math.cos(t * 1.7 + i)); c.drawImage(im, -im.naturalWidth / 2, -im.naturalHeight / 2); c.restore(); });
  },
  cr8(c, t) { const k = Math.min(1, Math.max(0, (t - .4) / .4)) * (.75 + .25 * Math.sin(t * 9) * Math.sin(t * 3.1)), dy = 9 * Math.sin(6.28318 * .36 * t) * Math.min(1, t / 1.2); if (!k) return; c.save(); c.translate(0, dy); const g = c.createRadialGradient(912, 746, 10, 912, 746, 92); g.addColorStop(0, `rgba(255,246,190,${.95 * k})`); g.addColorStop(.42, `rgba(255,224,110,${.42 * k})`); g.addColorStop(1, "rgba(255,220,90,0)"); c.fillStyle = g; c.beginPath(); c.arc(912, 746, 92, 0, 7); c.fill(); c.restore(); },
  workplay(c, t) { if (t < .4) return; const i = [2, 2, 1, 0, 0][Math.floor(t * 1.1) % 5], [x, y, f] = [[904, 565, "255,60,60"], [935, 570, "255,190,40"], [967, 576, "60,235,90"]][i]; const g = c.createRadialGradient(x, y, 2, x, y, 30); g.addColorStop(0, `rgba(${f},.95)`); g.addColorStop(.4, `rgba(${f},.5)`); g.addColorStop(1, `rgba(${f},0)`); c.fillStyle = g; c.beginPath(); c.arc(x, y, 30, 0, 7); c.fill(); },
};
export function drawPiece(ctx, id, w, h, t) {
  if (!gl || !pieceReady(id)) { if (gl) loadPiece(id); return false; }
  const W = Math.round(w), H = Math.round(h), b = BOX[id], p = flat[id];
  if (cv.width < W || cv.height < H) { cv.width = Math.max(cv.width, W); cv.height = Math.max(cv.height, H); }
  gl.viewport(0, cv.height - H, W, H); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, cv.height - H, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex["muse-line"] || tex[id]); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex[id]);
  gl.uniform4f(U.box, ...b); gl.uniform4fv(U.P, p); gl.uniform1i(U.n, p.length / 16); gl.uniform1f(U.t, t); gl.uniform1f(U.open, id === "muse" ? Math.min(1, Math.max(0, (t - .5) / 2.2)) : -1);
  gl.drawArrays(gl.TRIANGLES, 0, 3); ctx.drawImage(cv, 0, 0, W, H, 0, 0, w, h);
  if (OVER[id]) { ctx.save(); ctx.scale(w / b[2], h / b[3]); ctx.translate(-b[0], -b[1]); OVER[id](ctx, t); ctx.restore(); }
  return true;
}
