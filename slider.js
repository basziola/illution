// The home page slider. One piece per slide: name, price and button on the left; on the right the artwork stands behind the tee.
// Change the order, or add a piece, in SLIDES.
import { byId, money } from "./products.js";
import { hide, rise, follow } from "./text.js";
import { drawTee, paint, artSize } from "./tee.js";
// at: where the art stands behind the shirt, in % of the picture side: [height, left, top]. face: the point of a scene that stays centred on small screens.
// scene: a full picture, so its edges melt into the slide colour. fill: carry the scene on to the screen edge.
const SLIDES = [
  { id: "garden", ground: "#feffeb", ink: "#0f2a17", at: [100, 0, 0], scene: true, fill: true, face: [.36, .43] },
  { id: "rooster", ground: "#f6bb42", ink: "#4d0d13", at: [86, -3, 11] },
  { id: "freedom", ground: "#41ad6f", ink: "#06281a", at: [104, 0, -4], scene: true, pin: true, face: [.47, .4] },
  { id: "muse", ground: "#ffd3b0", ink: "#3b1c4a", at: [87, -2, 11] },
  { id: "magick", ground: "#f3cb62", ink: "#1b1813", at: [90, -1, 10], soft: true },
];
const BUTTON = "Own it";
const n = SLIDES.length, STAY = 7;
const arrow = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d < 0 ? "M19 12H5m6-6-6 6 6 6" : "M5 12h14m-6-6 6 6-6 6"}" fill="none" stroke="currentColor" stroke-width="2.2"/></svg>`;
const mod = (a) => ((a % n) + n) % n;

export const sliderHTML = () => `<section class="slider" aria-roledescription="carousel" aria-label="Trending pieces"><h1 class="unseen">ILLUTION</h1>
  ${SLIDES.map((s) => { const p = byId(s.id); return `<article class="slide" aria-roledescription="slide" aria-label="${p.name}" style="--g:${s.ground};--i:${s.ink}">
    <div class="left"><h2>${p.name}</h2><p>${money(p.price)}</p><a class="btn big" href="#/p/${p.id}">${BUTTON}</a></div>
    <a class="right" href="#/p/${p.id}" tabindex="-1" aria-label="${p.name}"><span class="artbox ${s.scene ? "scene" : ""} ${s.pin ? "pin" : ""} ${s.soft ? "soft" : ""}" style="--h:${s.at[0]}%;--x:${s.at[1]}%;--y:${s.at[2]}%"><canvas role="img" aria-label="${p.name} artwork"></canvas></span><canvas class="shirt3"></canvas></a></article>`; }).join("")}
  <div class="ctrl"><button data-go="-1" aria-label="Previous piece">${arrow(-1)}</button><div class="ticks">${SLIDES.map((s, i) => `<button data-i="${i}" aria-label="${byId(s.id).name}"><i></i></button>`).join("")}</div><button data-go="1" aria-label="Next piece">${arrow(1)}</button><button data-pause aria-label="Stop the slider moving by itself"></button></div></section>`;

export function wakeSlider(root, { scene, fit, calm }) {
  const el = root.querySelector(".slider"), all = [...el.querySelectorAll(".slide")], ticks = [...el.querySelectorAll("[data-i]")], ctrl = el.querySelector(".ctrl"), pauseB = el.querySelector("[data-pause]");
  const parts = all.map((s) => ({ s, art: s.querySelector(".artbox canvas"), box: s.querySelector(".artbox"), tee: s.querySelector(".shirt3"), t: 0, sweep: 0 }));
  const small = matchMedia("(max-width:1000px)");
  let to = 0, pos = 0, from = 0, k = 1, age = 0, drag = null, hold = false, stop = calm, moved = false;
  const go = (d) => { from = pos; to = Math.round(to) + d; k = 0; age = 0; };
  const pick = (i) => { let d = i - mod(to); if (d > n / 2) d -= n; if (d < -n / 2) d += n; if (d) go(d); };
  const paused = () => { pauseB.innerHTML = stop ? `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>` : `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z" fill="currentColor"/></svg>`; pauseB.setAttribute("aria-label", stop ? "Let the slider move by itself" : "Stop the slider moving by itself"); }; paused();
  pauseB.onclick = () => { stop = !stop; age = 0; paused(); };
  el.querySelectorAll("[data-go]").forEach((b) => b.onclick = () => go(+b.dataset.go)); ticks.forEach((b, i) => b.onclick = () => pick(i));
  el.onkeydown = (e) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); };
  el.onfocusin = (e) => hold = e.target.matches(":focus-visible"); el.onfocusout = () => hold = false;
  // drag with a mouse or finger
  el.ondragstart = (e) => e.preventDefault();
  el.onpointerdown = (e) => { moved = false; if (e.button || e.target.closest(".ctrl")) return; drag = { x: e.clientX, p: pos, id: e.pointerId, at: performance.now() }; };
  el.onpointermove = (e) => { if (!drag) return; const d = e.clientX - drag.x; if (!moved && Math.abs(d) > 8) { moved = true; el.setPointerCapture(drag.id); el.classList.add("grab"); } if (moved) { k = 1; pos = drag.p - d / el.clientWidth; } };
  const drop = (e) => { if (!drag) return; const d = e.clientX - drag.x, fast = Math.abs(d) / (performance.now() - drag.at) > .45; if (moved) { const base = Math.round(drag.p); from = pos; to = base + (Math.abs(d) > el.clientWidth * .16 || (fast && Math.abs(d) > 30) ? -Math.sign(d) : 0); k = 0; age = 0; } drag = null; el.classList.remove("grab"); };
  el.onpointerup = drop; el.onpointercancel = drop;
  el.addEventListener("click", (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  // two fingers sideways on a trackpad
  let push = 0, rest = 0; el.addEventListener("wheel", (e) => { if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; e.preventDefault(); const now = performance.now(); if (now < rest) return; push += e.deltaX; if (Math.abs(push) > 40) { go(Math.sign(push)); push = 0; rest = now + 900; } }, { passive: false });
  let shown = -1;
  // the name rises letter by letter each time its slide arrives, then the price and button follow
  all.forEach((s) => hide(s.querySelector("h2")));
  const speak = (i, wait) => { const s = all[i]; rise(s.querySelector("h2"), wait); follow(s.querySelectorAll(".left p, .left .btn"), wait + 260); };
  scene(el, (now, dt) => {
    if (!drag) { if (k < 1) { k = calm ? 1 : Math.min(1, k + dt / .95); const e = 1 - Math.pow(1 - k, 4); pos = from + (to - from) * e; } else { pos = to; if (!stop && !hold) age += dt; if (age > STAY) go(1); } }
    const cur = mod(Math.round(k < 1 ? to : pos));
    if (cur !== shown) { speak(cur, shown < 0 ? 150 : 330); shown = cur; ticks.forEach((b, i) => b.setAttribute("aria-current", i === cur)); ctrl.style.setProperty("--i", SLIDES[cur].ink); all.forEach((s, i) => s.inert = i !== cur); }
    ticks.forEach((b, i) => b.firstChild.style.transform = `scaleX(${i === cur ? (stop ? 1 : Math.min(1, age / STAY)) : 0})`);
    parts.forEach((q, i) => {
      let d = mod(i - pos + n / 2) - n / 2; const see = Math.abs(d) < .999; q.s.style.visibility = see ? "" : "hidden"; if (!see) { q.sweep = 0; q.t = 0; return; }
      q.s.style.transform = `translateX(${(d * 100).toFixed(3)}%)`; q.box.style.transform = `translateX(${SLIDES[i].scene ? 0 : (d * 14).toFixed(2)}%)`; q.tee.style.transform = `translateX(${(d * 60).toFixed(2)}%) rotate(${(d * 7).toFixed(2)}deg)`;
      const p = byId(SLIDES[i].id), landed = Math.abs(d) < .06;
      if (calm) { q.t = 4; q.sweep = 1.02; } else { if (landed && now) { q.wait = (q.wait || 0) + dt; if (q.wait > .55) q.sweep = Math.min(1.02, q.sweep + dt * .75); } else if (Math.abs(d) > .5) q.wait = 0; q.t += dt; }
      const S = SLIDES[i], [aw, ah] = artSize(p, 1000), side = q.box.parentNode, sw = side.clientWidth, sh = side.clientHeight; let bh, cw, full, x = null, y = 0;
      if (small.matches) { // one centred column: the art behind, the tee in front of its lower half
        if (S.face) { const [fx, fy] = S.face, at = sw > 600 ? .22 : .27; bh = Math.max(sh * 1.02, sw / 2 / fx * ah / aw, sw / 2 / (1 - fx) * ah / aw); cw = bh * aw / ah; x = sw / 2 - fx * cw; y = Math.min(0, at * sh - fy * bh); full = S.fill ? Math.max(cw, sw - x) : cw; }
        else { bh = Math.min(sh * .8, sw * 1.06 * ah / aw); cw = full = bh * aw / ah; x = (sw - cw) / 2; y = 66; }
      } else { const room = sw - q.box.offsetLeft; bh = Math.max(q.box.clientHeight, S.fill ? room * .78 * ah / aw : 0); cw = bh * aw / ah; full = S.fill ? Math.max(cw, room) : cw; }
      [bh, cw, full] = [bh, cw, full].map(Math.round); const r = Math.min(devicePixelRatio || 1, 2, 1700 / full), key = [bh, full, x, y].join();
      if (bh && q.key !== key) { q.key = key; Object.assign(q.art.style, { width: full + "px", height: bh + "px", left: x === null ? "" : x + "px", top: x === null ? "" : y + "px", bottom: x === null ? "" : "auto", right: x === null ? "" : "auto" }); q.art.width = Math.round(full * r); q.art.height = Math.round(bh * r); }
      const c = q.art.getContext("2d"), W = Math.round(cw * r), H = q.art.height; c.clearRect(0, 0, q.art.width, H); paint(c, p, W, H, q.t);
      if (full > cw) { c.save(); c.translate(W * 2 - 1, 0); c.scale(-1, 1); c.drawImage(q.art, 0, 0, W, H, 0, 0, W, H); c.restore(); } // the scene carries on, mirrored, to the screen edge
      fit(q.tee, 1400); drawTee(q.tee, p, { t: q.t, sweep: q.sweep, line: false, zoom: 1.04, cy: .505 });
    });
  });
}
