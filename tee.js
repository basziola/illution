// Puts moving art on the photographed tee. One WebGL canvas does the work for every picture on the site.
import { ART } from "./drafts.js";
import { teePrint, teeReady } from "./kit.js";
import { drawPiece, loadPiece, pieceReady } from "./live.js";
const VS = `#version 300 es
in vec2 a;out vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0,1);}`;
const FS = `#version 300 es
precision highp float;in vec2 v;out vec4 o;
uniform sampler2D light,dark,map,live,still;
uniform vec3 tint;uniform float glow,flip,isBlack,sweep,hidden,aspect;uniform vec4 area,view,lens;
vec3 tx(ivec2 i){vec3 c=floor(texelFetch(map,clamp(i,ivec2(0),ivec2(799)),0).rgb*255.+.5);
 float hi=floor(c.g/16.);return vec3((c.r*16.+hi)/4095.,((c.g-hi*16.)*256.+c.b)/4095.,c.r+c.g+c.b>0.?1.:0.);}
vec3 cloth(vec2 u){vec2 p=u*800.-.5;ivec2 i=ivec2(floor(p));vec2 f=fract(p);
 vec3 a=tx(i),b=tx(i+ivec2(1,0)),c=tx(i+ivec2(0,1)),d=tx(i+ivec2(1,1));
 vec4 w=vec4((1.-f.x)*(1.-f.y),f.x*(1.-f.y),(1.-f.x)*f.y,f.x*f.y)*vec4(a.z,b.z,c.z,d.z);
 float s=w.x+w.y+w.z+w.w;return s<.001?vec3(0):vec3((a.xy*w.x+b.xy*w.y+c.xy*w.z+d.xy*w.w)/s,s);}
float rbox(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
void main(){
 vec2 s=vec2(v.x,1.-v.y);vec2 u=view.xy+(s-.5)*vec2(aspect,1.)/view.z;
 vec4 L=vec4(0),D=vec4(0);
 vec2 dx=dFdx(u),dy=dFdy(u);
 if(all(greaterThan(u,vec2(0)))&&all(lessThan(u,vec2(1)))){L=textureGrad(light,u,dx,dy);D=textureGrad(dark,u,dx,dy);}
 vec3 m=cloth(u);
 vec3 shade=L.a>.01?L.rgb/L.a:vec3(1.);shade=min(pow(shade,vec3(.7))*1.03,vec3(1.));float lum=shade.r;
 vec3 base=mix(shade*tint,(D.a>.01?D.rgb/D.a:vec3(0))*.86,isBlack);
 vec2 cm=vec2(m.x*110.-55.,m.y*110.-10.);
 if(flip>.5)cm.x=-cm.x;
 vec2 q=vec2((cm.x-area.x)/area.z,(area.y-cm.y)/area.w);
 vec2 e=smoothstep(vec2(0),vec2(.004),q)*smoothstep(vec2(0),vec2(.004),1.-q);
 float in_=e.x*e.y*m.z;
 vec4 A=texture(live,q),B=texture(still,q);B*=1.-hidden;
 vec2 lp=(s-lens.xy)*vec2(aspect,1.);float ld=rbox(lp,vec2(lens.z,lens.w),lens.z*.2);
 float on=max(smoothstep(-.004,.004,sweep-s.y),lens.z>0.?smoothstep(.0015,-.0015,ld):0.);
 vec4 art=mix(B,A,on)*in_;
 float lit=mix(pow(lum,.62),lum,isBlack*.5);
 vec3 col=base*(1.-art.a)+art.rgb*lit*mix(1.,.97,isBlack)+art.a*isBlack*D.rgb*.12;
 float line=exp(-abs(sweep-s.y)*220.)*step(.001,sweep)*step(sweep,.999);
 col+=line*.75*glow;
 float al=L.a;o=vec4(min(col,1.)*al,al);
 if(lens.z>0.){float w=lens.z*.07,rim=smoothstep(.0015,-.0015,ld-w)*smoothstep(-.0015,.0015,ld);
  float sh=.3*exp(-max(rbox(lp-vec2(.006,.014),lens.zw+w,lens.z*.26),0.)*46.)*step(0.,ld-w);
  o=o*(1.-sh)+vec4(0,0,0,sh);o=mix(o,vec4(vec3(.05)+.1*smoothstep(w,.0,ld),1.),rim);
  float isl=rbox(lp+vec2(0,lens.w-lens.z*.17),vec2(.2,.05)*lens.z,.05*lens.z);o=mix(o,vec4(.03,.03,.03,1),smoothstep(.0015,-.0015,isl));}
}`;
const img = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
const cv = document.createElement("canvas"), gl = cv.getContext("webgl2", { premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false });
const views = {}, stills = {}; let U, liveTex, liveKey;
const mk = (src, mode) => {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  const raw = mode === "map"; gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !raw); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, raw ? gl.NONE : gl.BROWSER_DEFAULT_WEBGL);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, raw ? gl.NEAREST : gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, raw ? gl.NEAREST : gl.LINEAR);
  for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE);
  if (src) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); if (!raw) gl.generateMipmap(gl.TEXTURE_2D); }
  return t;
};
export const artSize = (p, W = 760) => [W, Math.round(W * p.area[3] / p.area[2])];
const videos = {};
export function paint(ctx, p, w, h, t, ptr) {
  if (p.video) { const v = videos[p.id] ??= Object.assign(document.createElement("video"), { src: p.video, muted: true, loop: true, playsInline: true, autoplay: true }); if (v.paused) v.play().catch(() => {}); if (v.readyState > 1) ctx.drawImage(v, 0, 0, w, h); return; }
  if (p.id === "kit") return teePrint(ctx, w, h, p.mark || "#fff", t);
  if (!p.draft) return drawPiece(ctx, p.id, w, h, t);
  ctx.save(); ART[p.id](ctx, w, h, t, ptr); ctx.restore();
}
let kitMark;
/** Resolves once a piece's artwork is downloaded and can be drawn. */
export const loadArt = (p) => p.draft ? Promise.resolve() : p.id === "kit" ? teeReady().then(() => { kitMark = true; }) : loadPiece(p.id);
const artReady = (p) => p.draft || (p.id === "kit" ? !!kitMark : pieceReady(p.id));
const buf = document.createElement("canvas"), bx = buf.getContext("2d");
const fresh = (p, t, ptr, W) => { const [w, h] = artSize(p, W); buf.width = w; buf.height = h; paint(bx, p, w, h, t, ptr); return buf; };

let boot;
export const ready = () => boot ??= (async () => {
  if (!gl) throw Error("no webgl");
  await document.fonts.load("850 40px Archivo").catch(() => {});
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); return x; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const l = gl.getAttribLocation(pr, "a"); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
  U = Object.fromEntries(["light", "dark", "map", "live", "still", "tint", "glow", "flip", "isBlack", "sweep", "hidden", "aspect", "area", "view", "lens"].map((k) => [k, gl.getUniformLocation(pr, k)]));
  ["light", "dark", "map", "live", "still"].forEach((k, i) => gl.uniform1i(U[k], i));
  liveTex = mk();
  await load("front");
})();
const load = (v) => views[v] ??= (async () => { const [a, b, c] = await Promise.all([img(`assets/tee/${v}-white.webp`), img(`assets/tee/${v}-black.webp`), img(`assets/tee/${v}-map.png`)]); return views[v] = { a: mk(a), b: mk(b), c: mk(c, "map") }; })();
export const loadView = async (v) => { await ready(); await load(v); };
const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16) / 255);

/** Draw a tee into a 2D canvas. o: {t, sweep 0..1, view, zoom, cx, cy, lens:[x,y,halfW], ptr, plain} */
export function drawTee(out, p, o = {}) {
  const vn = o.view || "front", V = views[vn]; if (!V?.a) { if (boot) load(vn); return false; }
  if (!artReady(p)) { loadArt(p); return false; }
  const w = out.width, h = out.height;
  if (cv.width < w || cv.height < h) { cv.width = Math.max(cv.width, w); cv.height = Math.max(cv.height, h); }
  gl.viewport(0, cv.height - h, w, h); gl.scissor(0, cv.height - h, w, h); gl.enable(gl.SCISSOR_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  const still = stills[p.id + (p.mark || "")] ??= mk(fresh({ ...p, video: null }, p.still, null, 1100)), moving = (o.sweep || 0) > 0 || o.lens;
  if (moving && !o.plain) {
    gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, liveTex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.BROWSER_DEFAULT_WEBGL);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, fresh(p, o.t ?? p.still, o.ptr, w > 700 ? 1000 : 600)); gl.generateMipmap(gl.TEXTURE_2D);
  }
  [V.a, V.b, V.c, moving ? liveTex : still, still].forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); });
  const black = p.tee === "black";
  gl.uniform3fv(U.tint, p.tee[0] === "#" ? hex(p.tee) : [1, 1, 1]); gl.uniform1f(U.isBlack, black ? 1 : 0);
  gl.uniform1f(U.flip, vn === "back" ? 1 : 0); gl.uniform1f(U.sweep, o.sweep || 0); gl.uniform1f(U.glow, o.line === false ? 0 : 1); gl.uniform1f(U.hidden, p.type === "blanks" || o.plain ? 1 : 0); gl.uniform1f(U.aspect, w / h);
  gl.uniform4f(U.area, ...(vn === "back" && p.back || p.area)); gl.uniform4f(U.view, o.cx ?? .5, o.cy ?? .52, o.zoom ?? 1.06, 0);
  const L = o.lens; gl.uniform4f(U.lens, L ? L[0] : 0, L ? L[1] : 0, L ? L[2] : 0, L ? L[2] * 2.05 : 0);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  const x = out.getContext("2d"); x.clearRect(0, 0, w, h); x.drawImage(cv, 0, 0, w, h, 0, 0, w, h);
  return true;
}
