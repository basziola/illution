// The moving brand kit. Each piece is a blank render plus a map of where the print sits, so the brand can move on the real shape.
// SAMPLE MOTION with the Twelve Visions mark. To show another brand, change MARKS, NAME and INK.
const MARKS = { mono: "assets/kit/mono.webp", stack: "assets/kit/stack.webp" }, NAME = "TWELVE VISIONS", PASS = { red: "ALL|ACCESS", dark: "SPEAKER|DAY ONE", white: "BACK|STAGE" };
//        blank   print      accent     the block on the pass
const INK = { red: ["#c83545", "#ffffff", "#ffc9b8"], dark: ["#2b2b2b", "#ffffff", "#ff5a6c"], white: ["#f3f1ec", "#c83545", "#2b2b2b"] };
const OTHER = { red: "dark", dark: "red", white: "red" };
const SIZE = { cap: [1100, 1100], pouch: [1100, 1100], band: [2048, 400], pass: [1600, 1200] };
const img = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
const mk = (w, h) => Object.assign(document.createElement("canvas"), { width: w, height: h });
const clamp = (v) => Math.min(1, Math.max(0, v)), ease = (x) => x * x * (3 - 2 * x), back = (x) => 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2;
let marks; const loadMarks = () => marks ??= Promise.all(Object.entries(MARKS).map(async ([k, s]) => [k, await img(s)])).then((a) => marks = Object.fromEntries(a));

/* ---- the motion itself, drawn flat; t is seconds since the scan, 0 = printed and still ---- */
const pad = mk(900, 900), px = pad.getContext("2d");
/** The mark, with bands of the accent colour running through its lines. */
function mark(c, name, x, y, w, ink, accent, t) {
  const m = marks[name], h = w * m.height / m.width, s = 900 / Math.max(m.width, m.height), W = m.width * s, H = m.height * s; px.globalCompositeOperation = "source-over"; px.clearRect(0, 0, 900, 900); px.drawImage(m, 0, 0, W, H); px.globalCompositeOperation = "source-in"; px.fillStyle = ink; px.fillRect(0, 0, 900, 900);
  if (t > 0) { px.globalCompositeOperation = "source-atop"; px.save(); px.translate(W / 2, H / 2); px.rotate(-.7); px.fillStyle = accent; const g = 520, o = (t * 210) % g; for (let i = -3; i < 4; i++) px.fillRect(-900, i * g + o, 1800, 130 * clamp(t)); px.restore(); }
  const k = 1; c.drawImage(pad, 0, 0, W, H, x - w * k / 2, y - h * k / 2, w * k, h * k);
}
const font = (c, px_, w = 800) => { c.font = `${w} ${px_}px Archivo`; try { c.fontStretch = "expanded"; } catch {} };
function strip(c, x, y, len, h, ink, accent, move, t) { // mark, name, mark, name...
  const m = h * 1.02, unit = len / 2; c.save(); c.beginPath(); c.rect(x, y, len, h); c.clip(); c.textBaseline = "middle"; font(c, h * .36);
  for (let i = -1; i < 3; i++) { const X = x + i * unit + ((move % unit) + unit) % unit; mark(c, "mono", X + m * .55, y + h / 2, m * .82, ink, accent, t); c.fillStyle = ink; const tw = c.measureText(NAME).width, room = unit - m * 1.35; c.save(); c.translate(X + m * 1.18, y + h * .52); c.scale(Math.min(1.25, room / tw), 1); c.fillText(NAME, 0, 0); c.restore(); } c.restore();
}
const DRAW = {
  cap(c, W, H, k, t) { const [, ink, ac] = INK[k]; mark(c, "mono", W / 2, H / 2, W * 6.6 / 17, ink, ac, t); },
  pouch(c, W, H, k, t) { const [, ink, ac] = INK[k]; mark(c, "stack", W / 2, H / 2, W * 6.6 / 19, ink, ac, t); },
  band(c, W, H, k, t) { const o = OTHER[k]; strip(c, 0, H / 2, W, H / 2, INK[k][1], INK[k][2], 0, t); strip(c, 0, 0, W, H / 2, INK[o][1], INK[o][2], 0, t); },
  pass(c, W, H, k, t) {
    const [bg, ink, ac] = INK[k], w = W / 2, block = H * 1270 / 1800; c.save(); c.beginPath(); c.rect(0, 0, w, block); c.clip(); const X = w / 2, Y = H * .325; mark(c, "stack", X, Y, w * .467, ink, ac, t); c.restore();
    // the access words never move; each colour is its own kind of pass
    c.fillStyle = "#fff"; c.textBaseline = "alphabetic"; const [p, r] = PASS[k].split("|"); for (const [str, yy, size] of [[p, .845, .092], [r, .915, .064]]) { font(c, H * size); const tw = c.measureText(str).width; c.save(); c.translate(w * .075, H * yy); c.scale(Math.min(1, w * .5 / tw), 1); c.fillText(str, 0, 0); c.restore(); }
    const q = w * 400 / 1200, qx = w * 740 / 1200, qy = H * 1345 / 1800; c.fillStyle = "#fff"; c.fillRect(qx, qy, q, q); c.drawImage(marks.code, qx + q * .05, qy + q * .05, q * .9, q * .9);
    // two sides of the strap
    for (const s of [0, 1]) { c.save(); c.translate(w + s * w / 2, 0); c.beginPath(); c.rect(0, 0, w / 2, H); c.clip(); c.translate(w / 2, 0); c.rotate(Math.PI / 2); const len = w / 2 * 5.4; c.scale(H * 1.45 / len * 1, 1); strip(c, 0, 0, len * 2, w / 2, ink, ac, 0, 0); c.restore(); }
  },
};
/** For the tee, which has its own cloth shader. */
export function teePrint(c, w, h, ink, t) { if (!marks?.mono) { loadMarks(); return false; } const key = Object.values(INK).find((i) => i[1] === ink) || INK.red, ac = ink === "#c83545" ? "#2b2b2b" : key[2]; mark(c, "mono", w / 2, h * .385, w * 18 / 34, ink, ac, t); }
export const teeReady = () => Promise.resolve(loadMarks());

/* ---- one shared WebGL canvas puts the drawing on the shape ---- */
const FS = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D base,shade,map,live,still;uniform float sweep;uniform vec3 paper;
ivec3 g(ivec2 i){return ivec3(texelFetch(map,clamp(i,ivec2(0),ivec2(799)),0).rgb*255.+.5);}
vec3 tx(ivec2 i){ivec3 c=g(i);int u=c.r*16+c.g/16,w=(c.g%16)*256+c.b;return vec3(float(u-1)/4094.,float(w-1)/4094.,u>0?1.:0.);}
void main(){vec2 s=vec2(v.x,1.-v.y);vec4 B=texture(base,s);vec4 S=texture(shade,s);vec2 p=s*800.-.5;ivec2 i=ivec2(floor(p));vec2 f=fract(p);
 vec3 n=tx(ivec2(s*800.));vec4 w=vec4((1.-f.x)*(1.-f.y),f.x*(1.-f.y),(1.-f.x)*f.y,f.x*f.y);vec2 q=vec2(0);float k=0.;
 for(int j=0;j<4;j++){vec3 a=tx(i+ivec2(j&1,j>>1));float z=w[j]*a.z*(all(lessThan(abs(a.xy-n.xy),vec2(.05)))?1.:0.);q+=a.xy*z;k+=z;}
 vec4 c=vec4(0);if(n.z>.5&&k>0.){q/=k;vec2 dx=dFdx(q),dy=dFdy(q);if(max(length(dx),length(dy))>.03){dx=vec2(.001);dy=vec2(.001);}vec2 uv=vec2(q.x,1.-q.y);dx.y*=-1.;dy.y*=-1.;c=mix(textureGrad(still,uv,dx,dy),textureGrad(live,uv,dx,dy),smoothstep(-.12,.12,sweep*1.24-.12-s.y))*k;}
 vec3 sh=min((S.a>.01?S.rgb/S.a:vec3(1))/paper,vec3(1.08));vec3 col=B.rgb*(1.-c.a)+c.rgb*sh*B.a;
 o=vec4(min(col,vec3(B.a)),B.a);}`;
let gl, U, cv, boot; const items = {};
const start = () => boot ??= (async () => {
  await Promise.all([loadMarks(), document.fonts.load("800 40px Archivo").catch(() => {})]); marks.code ??= await img("assets/mark.svg");
  cv = mk(1000, 1000); gl = cv.getContext("webgl2", { premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false }); if (!gl) throw Error("no webgl");
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); return x; }, pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, "#version 300 es\nin vec2 a;out vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0,1);}")); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const l = gl.getAttribLocation(pr, "a"); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
  U = Object.fromEntries(["base", "shade", "map", "live", "still", "sweep", "paper"].map((k) => [k, gl.getUniformLocation(pr, k)])); ["base", "shade", "map", "live", "still"].forEach((k, i) => gl.uniform1i(U[k], i)); gl.uniform3f(U.paper, .945, .935, .91);
})();
const tex = (src, raw, t = gl.createTexture()) => { gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !raw); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, raw ? gl.NONE : gl.BROWSER_DEFAULT_WEBGL); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); if (!raw) gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, raw ? gl.NEAREST : gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, raw ? gl.NEAREST : gl.LINEAR); for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE); return t; };
const piece = (n) => items[n] ??= (async () => { await start(); const D = "assets/kit/live/", [map, ...b] = await Promise.all([img(`${D}${n}-map.png`), ...["red", "dark", "white", ...(n === "band" || n === "pass" ? ["shade"] : [])].map((k) => img(`${D}${n}-${k}.webp`))]); const [W, H] = SIZE[n], c = mk(W, H); return items[n] = { map: tex(map, true), red: tex(b[0]), dark: tex(b[1]), white: tex(b[2]), shade: b[3] && tex(b[3]), c, x: c.getContext("2d"), live: gl.createTexture(), still: {} }; })();
const flat = (P, n, k, t, into) => { P.x.setTransform(1, 0, 0, 1, 0, 0); P.x.globalAlpha = 1; P.x.clearRect(0, 0, P.c.width, P.c.height); DRAW[n](P.x, P.c.width, P.c.height, k, t); return tex(P.c, false, into); };

/** Turns every <canvas data-kit> into a moving piece. look() gives the colour: red, dark or white. */
export function wakeKit(root, { scene, calm, look = () => "red" }) {
  [...root.querySelectorAll("canvas[data-kit]")].forEach((c, i) => {
    const n = c.dataset.kit, host = c.closest(".kitem") || c; let P, hot = false, sweep = 0, t = 0, clock = -.5 - i * .55, key = ""; Promise.resolve(piece(n)).then((v) => { P = v; s.dirty = true; }).catch((e) => console.error(e));
    host.addEventListener("pointerenter", () => hot = true); host.addEventListener("pointerleave", () => hot = false);
    const s = scene(c, (now, dt) => {
      if (!P?.map) return; const r = Math.min(devicePixelRatio || 1, 2), W = Math.min(1000, Math.round(c.clientWidth * r)); if (!W) return; if (c.width !== W) { c.width = c.height = W; s.dirty = true; }
      clock += dt; const on = calm ? false : hot || (clock > 0 && clock % 9 < 6.6), k = look(), was = sweep; sweep = on ? Math.min(1.02, sweep + dt * .8) : Math.max(0, sweep - dt * 1.7); if (sweep > 0) t += dt; else t = 0;
      if (n === "pass" && !calm) c.style.transform = `scale(1.02) rotate(${(.7 * Math.sin(now * .9)).toFixed(3)}deg)`;
      if (!sweep && !was && !s.dirty && key === k) return; key = k; s.dirty = false;
      P.still[k] ??= flat(P, n, k, 0); if (sweep > 0) flat(P, n, k, t, P.live);
      gl.viewport(0, 1000 - W, W, W); gl.scissor(0, 1000 - W, W, W); gl.enable(gl.SCISSOR_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); [P[k], P.shade || P.white, P.map, sweep > 0 ? P.live : P.still[k], P.still[k]].forEach((q, j) => { gl.activeTexture(gl.TEXTURE0 + j); gl.bindTexture(gl.TEXTURE_2D, q); }); gl.uniform1f(U.sweep, sweep); gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!c.dataset.on) { c.dataset.on = 1; c.style.backgroundImage = "none"; }
      const x = c.getContext("2d"); x.clearRect(0, 0, W, W); x.drawImage(cv, 0, 0, W, W, 0, 0, W, W);
    }, 40);
  });
}
