// Version 2 of the home page. Each world is one artwork filling the screen, with a tee hidden in it.
// Scrolling runs a scan line down the shirt, then the next world slides over with an edge cut from its own art.
import { byId, money, PRODUCTS } from "./products.js";
import { BITS } from "./assets/art/boxes.js";
import { drawTee, paint, artSize } from "./tee.js";

// before / after: the big words. ground, ink: colours. pos: which part of the art shows (desktop, phone).
const WORLDS = [
  { id: "garden", before: "Look again.", after: "There it is.", ground: "#fbfde0", ink: "#ffffff", side: "#0f2a17", pos: ["50% 54%", "33% 50%"] },
  { id: "freedom", before: "Look up.", after: "Freedom.", ground: "#3fae6f", ink: "#0b2e1d", side: "#0b2e1d", pos: ["50% 62%", "52% 50%"], edge: "skyline" },
  { id: "rooster", before: "Turn it up.", after: "Soul Takes Flight.", ground: "#f3b53a", ink: "#5a0f16", side: "#5a0f16", back: "rings", edge: "comb" },
  { id: "muse", before: "Colour it in.", after: "Linemuse.", ground: "#f9b684", ink: "#3b1c4a", side: "#3b1c4a", back: "halo", edge: "wings" },
  { id: "magick", before: "It’s watching.", after: "Magick.", ground: "#f0c24e", ink: "#1b1813", side: "#1b1813", back: "rays", edge: "rays" },
];
const W = 1440, H = 150;
const EDGE = {
  skyline() { let s = 7, x = 0, d = `M0 ${H}`; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; while (x < W) { const w = 26 + r() * 54, y = H - 34 - r() * r() * 112; d += `V${y | 0}H${Math.min(W, x + w) | 0}`; x += w; } return d + `V${H}Z`; },
  comb() { let d = `M0 ${H}`, x = 0; const w = [150, 210, 260, 200, 240, 180, 200]; for (const k of w) { d += `C${x - 6} ${H - k * .62} ${x + k + 6} ${H - k * .62} ${x + k} ${H - 22}`; x += k; } return d + `V${H}Z`; },
  wings() { let d = `M0 ${H}V96`; const n = 18, w = W / n; for (let i = 0; i < n; i++) { const m = Math.abs(i + .5 - n / 2) / (n / 2), y = 20 + m * 62; d += `Q${(i + .12) * w} ${y} ${(i + .5) * w} ${y - 14}Q${(i + .88) * w} ${y} ${(i + 1) * w} 112`; } return d + `V${H}Z`; },
  rays() { let d = `M0 ${H}`; const n = 24, w = W / n; for (let i = 0; i < n; i++) d += `L${(i + .5) * w} ${i % 2 ? 14 : 62}L${(i + 1) * w} 128`; return d + `V${H}Z`; },
};
const mask = (k) => k ? `--edge-art:url('data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><path d="${EDGE[k]()}"/></svg>`)}')` : "";
const SPOTS = [[8, 26], [92, 26], [74, 20], [5, 60]];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (x) => x * x * (3 - 2 * x);

export const worldsHTML = () => `<div class="worlds">${WORLDS.map((w, i) => { const p = byId(w.id), T = i ? "h2" : "h1"; return `
  <section class="world ${w.edge ? "cut" : ""} ${w.back ? "solo" : "scene"}" data-i="${i}" aria-label="${p.name}" style="--g:${w.ground};--i:${w.ink};--s:${w.side};--pd:${w.pos?.[0] || "50% 50%"};--pm:${w.pos?.[1] || "50% 50%"};${mask(w.edge)}">
    <div class="stick"><div class="view ${w.back || ""}">
      <canvas class="art" role="img" aria-label="${p.name} artwork"></canvas>
      <div class="bits" aria-hidden="true">${w.back ? (BITS[p.id] || []).slice(0, 4).map(([n, bw], k) => `<span style="left:${SPOTS[k][0]}%;top:${SPOTS[k][1]}%;--w:${Math.max(44, bw * .7)}px;--d:${k * -1.7}s;--n:${k}"><img src="assets/art/bits/${n}.webp" alt=""></span>`).join("") : ""}</div>
      <div class="shirt ghost" aria-hidden="true"><canvas class="hid"></canvas></div><div class="shirt" aria-hidden="true"><canvas class="real"></canvas><i class="beam"></i></div>
      <div class="words a"><${T} class="huge">${w.before}</${T}><button class="btn big" data-show>Show me the tee</button></div>
      <div class="words b"><p class="huge">${w.after}</p><div class="get"><p>${i ? "" : `${p.name}. `}${p.line}</p><a class="btn big" href="#/p/${p.id}">Get the tee, ${money(p.price)}</a></div></div>
    </div></div>
  </section>`; }).join("")}
  <nav class="hop" aria-label="Worlds">${WORLDS.map((w, i) => `<button data-hop="${i}" aria-label="${byId(w.id).name}" style="--g:${w.ground}"></button>`).join("")}</nav></div>`;

export function wakeWorlds(root, { scene, fit, calm }) {
  const secs = [...root.querySelectorAll(".world")], hops = [...root.querySelectorAll("[data-hop]")], hop = root.querySelector(".hop"), wrap = root.querySelector(".worlds");
  const glide = (y) => scrollTo({ top: y, behavior: calm ? "auto" : "smooth" });
  const topOf = (el) => el.getBoundingClientRect().top + scrollY;
  // where in a world the scan line has finished
  const RUN = [.12, .56], vh = () => secs[0].querySelector(".view").clientHeight;
  let mx = 0, my = 0; wrap.onpointermove = (e) => { if (e.pointerType !== "mouse") return; mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; };
  secs.forEach((el, i) => {
    const w = WORLDS[i], p = byId(w.id), q = (s) => el.querySelector(s), art = q(".art"), hid = q(".hid"), real = q(".real"), shirts = el.querySelectorAll(".shirt"), beam = q(".beam"), view = q(".view"), a = q(".words.a"), b = q(".words.b"), bits = q(".bits");
    let t = 0, x = 0, y = 0, hidOk = false, was = -1;
    q("[data-show]").onclick = () => glide(topOf(el) + vh() * (RUN[1] + .06));
    const s = scene(el, (now, dt) => {
      const h = vh(), gone = -el.getBoundingClientRect().top / h, k = calm ? +(gone > RUN[0]) : ease(clamp((gone - RUN[0]) / (RUN[1] - RUN[0])));
      const over = secs[i + 1] ? secs[i + 1].getBoundingClientRect().top <= 0 : false; if (over && !s.dirty) return; // fully covered by the next world
      if (gone > -.75 && !calm) t += dt; if (w.id === "muse" && k < 1) t = .45 + 2.3 * k; // your scroll colours it in
      const T = calm ? 4 : t;
      const [aw, ah] = artSize(p, 1000), box = view.getBoundingClientRect(), r = Math.min(devicePixelRatio || 1, 1.5), css = w.back ? art.clientWidth : Math.max(box.width, box.height * aw / ah), W = Math.min(1700, Math.round(css * r));
      if (art.width !== W) { art.width = W; art.height = Math.round(W * ah / aw); }
      const c = art.getContext("2d"); c.clearRect(0, 0, art.width, art.height); const okArt = paint(c, p, art.width, art.height, T) !== false;
      if (fit(hid, 1300) || !hidOk) hidOk = drawTee(hid, { ...p, id: p.id, tee: "white" }, { plain: true, zoom: 1, cy: .5 });
      if (k > 0) { fit(real, 1300); drawTee(real, p, { t: T, sweep: 1.02, zoom: 1, cy: .5 }); }
      // the shirt drifts a little against the drawing: that is what gives it away
      const sway = calm ? 0 : 1 - k, tx = (mx * 46 + Math.sin(now * .9) * 9) * sway, ty = (my * 26 + Math.cos(now * .7) * 6) * sway; x += (tx - x) * .08; y += (ty - y) * .08;
      shirts.forEach((n) => n.style.transform = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px)`); bits.style.setProperty("--x", mx.toFixed(3)); bits.style.setProperty("--y", my.toFixed(3));
      const cut = (k * 100).toFixed(2); real.style.clipPath = `inset(0 0 ${100 - cut}% 0)`; hid.style.clipPath = `inset(${cut}% 0 0 0)`; beam.style.top = cut + "%"; beam.style.opacity = k > .01 && k < .99 ? 1 : 0;
      const now2 = k > .5 ? 1 : 0; if (now2 !== was) { was = now2; el.classList.toggle("found", !!now2); a.inert = !!now2; b.inert = !now2; }
      s.dirty = !(okArt && hidOk);
    }, 60);
  });
  const mark = () => { const mid = innerHeight * .5; let on = 0; secs.forEach((e, i) => { if (e.getBoundingClientRect().top < mid) on = i; }); hops.forEach((b, i) => b.setAttribute("aria-current", i === on)); hop.classList.toggle("off", wrap.getBoundingClientRect().bottom < innerHeight * 1.02); };
  addEventListener("scroll", () => { if (wrap.isConnected) mark(); }, { passive: true }); mark();
  hops.forEach((b, i) => b.onclick = () => glide(topOf(secs[i]) + (i ? 150 : 0)));
}

/** Every piece side by side as a slice of its own world. The one you point at opens up. */
export const stripHTML = () => `<div class="strip">${PRODUCTS.map((p) => `<a href="#/p/${p.id}" style="--g:${p.ground};--i:${p.ink}" class="${["freedom", "garden"].includes(p.id) ? "full" : ""}" data-a="${p.id}"><canvas></canvas><span><b>${p.name}</b><i>${money(p.price)}</i></span></a>`).join("")}</div>`;
