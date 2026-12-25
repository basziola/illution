import { PRODUCTS, DRAFTS, KIT, byId, inTee, money } from "./products.js";
import { BITS } from "./assets/art/boxes.js";
import { barcodeHTML, wakeBarcode } from "./barcode.js";
import { wakeKit } from "./kit.js";
import { wakeText } from "./text.js";
import { sliderHTML, wakeSlider } from "./slider.js";
import { worldsHTML, wakeWorlds, stripHTML } from "./worlds.js";
import { ready, loadView, drawTee, paint, artSize, loadArt } from "./tee.js";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], main = $("#main");
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, touch = matchMedia("(hover: none)").matches;
const store = { get: (k) => { try { return JSON.parse(localStorage.getItem("illution." + k)) || []; } catch { return []; } }, set: (k, v) => { try { localStorage.setItem("illution." + k, JSON.stringify(v)); } catch {} } };
let bag = store.get("bag").filter((l) => byId(l.id)), owned = store.get("owned").filter((l) => byId(l.id));
const trending = PRODUCTS.filter((p) => p.trending).sort((a, b) => a.trending - b.trending);
const hue = (t) => t === "black" ? "#141416" : t === "white" ? "#fff" : t;
const vars = (p) => `--g:${p.ground};--i:${p.ink};--t:${hue(p.tee)}`;
const label = (p) => p.type === "blanks" ? "Art hidden until scanned" : "Printed, moves when scanned";

/* ---- everything that moves ---- */
let scenes = [];
const seen = new IntersectionObserver((es) => es.forEach((e) => { const s = scenes.find((s) => s.el === e.target); if (s) { s.on = e.isIntersecting; s.dirty = true; } }), { rootMargin: "80px" });
function scene(el, draw, fps = 60) { const s = { el, draw, fps, on: false, dirty: true, last: 0 }; scenes.push(s); seen.observe(el); return s; }
const fit = (c, cap = 1500) => { const r = Math.min(devicePixelRatio || 1, 2), w = c.clientWidth * r, h = c.clientHeight * r, k = Math.min(1, cap / Math.max(w, h)), W = Math.round(w * k), H = Math.round(h * k); if (W && (c.width !== W || c.height !== H)) { c.width = W; c.height = H; return true; } };
addEventListener("resize", () => scenes.forEach((s) => s.dirty = true));
const loop = (now) => { requestAnimationFrame(loop); if (document.hidden) return; for (const s of scenes) if (s.on && now - s.last >= 1000 / s.fps - 3) { const dt = Math.min(.05, (now - s.last) / 1000); s.last = now; s.draw(now / 1000, dt, s); } };
requestAnimationFrame(loop);

const SLOW = 4000; // milliseconds an artwork may take to arrive before we call the connection slow
/** A tee that wakes up when `want()` says so. */
function teeScene(c, p, want, opt = {}) {
  let sweep = 0, t = p.still;
  return scene(c, (now, dt, s) => {
    const goal = want() ? 1 : 0, was = sweep; sweep += Math.sign(goal - sweep) * Math.min(Math.abs(goal - sweep), dt * (calm ? 99 : goal ? .95 : 2.2));
    if (sweep > 0 && !calm && !opt.still?.()) t += dt; if (sweep === 0) t = p.still;
    if (fit(c)) s.dirty = true;
    if (sweep === 0 && was === 0 && !s.dirty) return;
    const q = opt.tee ? opt.tee() : p; if (opt.still?.() && was === sweep && !s.dirty) return; s.dirty = !drawTee(c, q, { t, view: p.view, sweep: sweep * 1.02, line: opt.line, ptr: opt.ptr?.(), ...opt.view?.() });
  });
}
function artScene(c, p, ptr) { return scene(c, (now, dt, s) => { if (calm && !s.dirty) return; const x = c.getContext("2d"); x.clearRect(0, 0, c.width, c.height); s.dirty = paint(x, p, c.width, c.height, calm ? p.still : p.still + now * .9, ptr?.()) === false; }, 40); }

const short = (p) => p.name.replace(/^Blank \d+: /, "");
const arrow = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d < 0 ? "M19 12H5m6-6-6 6 6 6" : "M5 12h14m-6-6 6 6-6 6"}" fill="none" stroke="currentColor" stroke-width="2"/></svg>`;
const head = (a, b, more = "") => `<div class="head"><h2>${a} <span>${b}</span></h2>${more}</div>`;
const nudge = `<div class="nudge"><button data-go="-1" aria-label="Back">${arrow(-1)}</button><button data-go="1" aria-label="More">${arrow(1)}</button></div>`;
// Pieces carry only their name. For a guest artist, put guest: "Their Name" on the piece in products.js.
const credit = (p, tag) => p.guest ? `<${tag}>With ${p.guest}</${tag}>` : "";
const SIZES = ["S", "M", "L", "XL", "XXL"];
const swatches = (p) => p.colors.length > 1 ? `<div class="sw" role="group" aria-label="Tee colour">${p.colors.map(([n, v], i) => `<button data-tee="${v}" data-n="${n}" style="--c:${hue(v)}" aria-label="${n}" aria-pressed="${!i}"></button>`).join("")}</div>` : `<div class="sw"></div>`;
const card = (p) => `<article class="card" data-p="${p.id}" style="${vars(p)}"><div class="pic"><a href="#/p/${p.id}" aria-label="${p.name}"><canvas></canvas></a>${p.draft ? `<span class="tag">Draft</span>` : p.type === "blanks" ? `<span class="tag">Blank until scanned</span>` : ""}${p.draft ? "" : `<div class="quick"><span>Quick add</span>${SIZES.map((s) => `<button data-size="${s}" aria-label="Add ${p.name}, size ${s}, to cart">${s}</button>`).join("")}</div>`}</div>${swatches(p)}<a class="meta" href="#/p/${p.id}"><b>${p.name}</b><b class="cost">${money(p.price)}</b>${credit(p, "small")}</a></article>`;
function wakeCards(root = main) {
  $$(".card", root).forEach((el) => {
    const p = byId(el.dataset.p), pic = $(".pic", el); let hot = false, tee = p.tee, s;
    el.onpointerenter = (e) => { if (e.pointerType === "mouse") hot = true; }; el.onpointerleave = () => hot = false; el.onfocusin = (e) => hot = e.target.matches(":focus-visible"); el.onfocusout = () => hot = false;
    const near = () => { const r = pic.getBoundingClientRect(), m = r.top + r.height * .5; return m > innerHeight * .25 && m < innerHeight * .7 && r.left > -40 && r.right < innerWidth + 60; };
    s = teeScene($("canvas", el), p, () => hot || (touch && p.type === "blanks" && near()), { tee: () => inTee(p, tee), view: () => ({ zoom: 1.0, cy: .52 }) });
    $$(".sw button", el).forEach((b) => b.onclick = () => { tee = b.dataset.tee; s.dirty = true; $$(".sw button", el).forEach((k) => k.setAttribute("aria-pressed", k === b)); $$("a", el).forEach((k) => k.href = `#/p/${p.id}/${b.dataset.n}`); });
    $$(".quick button", el).forEach((b) => b.onclick = () => add(p.id, b.dataset.size, tee, 1));
  });
  $$(".nudge", root).forEach((n) => { const rail = $(".rail", n.closest(".sec")), [b, f] = $$("button", n), look = () => { b.disabled = rail.scrollLeft < 8; f.disabled = rail.scrollLeft > rail.scrollWidth - rail.clientWidth - 8; }; [b, f].forEach((k) => k.onclick = () => rail.scrollBy({ left: +k.dataset.go * rail.clientWidth * .8, behavior: calm ? "auto" : "smooth" })); rail.onscroll = look; look(); });
}
/** Artwork on its own, moving. */
const artTile = (a) => { const p = byId(a.dataset.a), c = $("canvas", a); [c.width, c.height] = artSize(p, 620); artScene(c, p); };
const full = (p) => ["freedom", "garden", "awake", "cubes", "swell", "heat", "moon", "koi"].includes(p.id);
const kitPic = (n, k, alt) => `<canvas data-kit="${n}" width="1000" height="1000" role="img" aria-label="${alt}" style="background-image:url(assets/kit/${n}-${k}.webp)"></canvas>`;

/* ---- pages ---- */
let timer;
const SPOTS = [[52, 17], [91, 15], [55, 80], [92, 76], [48, 47]];
const duo = () => `<section class="sec duo">
      <a class="promo still" href="#/shop/printed" style="${vars(byId("octopus"))}"><canvas data-c="octopus"></canvas><div><h3>Printed</h3><p>Art you wear out loud. Scan it and it moves.</p><span class="btn small">Shop printed</span></div></a>
      <a class="promo" href="#/shop/blanks" style="${vars(byId("freedom"))}"><canvas data-c="freedom"></canvas><div><h3>Blanks</h3><p>Nothing on them, until a phone looks.</p><span class="btn small">Shop blanks</span></div></a>
    </section>`;
const wakeDuo = () => { $$("[data-c]").forEach((c) => { const el = c.closest("a"); let hot = false; el.onpointerenter = () => hot = true; el.onpointerleave = () => hot = false; teeScene(c, byId(c.dataset.c), () => c.dataset.c === "freedom" && (hot || touch), { view: () => ({ zoom: Math.min(1.02, c.width / c.height / .93), cy: .5 }) }); }); };
const eventBand = () => `<a class="eventband" href="#/events"><div><h2>Your brand, made wearable.</h2><p>Tees, caps, passes, wristbands and pouches for events and companies, with something hidden in every one.</p><span class="btn">See an event kit</span></div>${kitPic("cap", "red", "Red cap with a white Twelve Visions logo")}${kitPic("pass", "red", "Red event pass on a branded strap")}</a>`;
const pages = {
  // version 3: the slider
  home() {
    main.innerHTML = `${sliderHTML()}<div class="after"><section class="sec">${head("Trending.", "What everyone’s pointing a phone at", `<a class="link" href="#/shop">Shop all pieces</a>`)}<div class="grid">${trending.map(card).join("")}</div></section>
    ${duo()}
    ${barcodeHTML()}
    <section class="sec last">${eventBand()}</section></div>`;
    wakeSlider(main, { scene, fit, calm }); wakeCards(); wakeDuo(); wakeBarcode(main, { scene, calm });
  },

  // version 2: worlds you scroll through, kept to compare
  v2() {
    main.innerHTML = `${worldsHTML()}<div class="after"><section class="sec">${head("Trending.", "What everyone’s pointing a phone at", `<a class="link" href="#/shop">Shop all pieces</a>`)}<div class="grid">${trending.map(card).join("")}</div></section>
    <section class="sec">${head("Pick a world.", "Every tee comes from one", `<a class="link" href="#/worlds">Open all</a>`)}${stripHTML()}</section>
    <section class="sec last">${eventBand()}</section></div>`;
    wakeWorlds(main, { scene, fit, calm }); wakeCards(); $$(".strip [data-a]").forEach(artTile);
  },

  worlds() {
    main.innerHTML = `<section class="sec first last"><h1>Pick a world</h1><p class="under" style="margin-bottom:34px">Every tee comes from one. Step into the one you like.</p>${stripHTML()}</section>`; $$(".strip [data-a]").forEach(artTile);
  },

  // version 1, kept to compare
  v1() {
    const drop = PRODUCTS.filter((p) => !p.trending), star = ["octopus", "workplay", "timeless"].map(byId);
    main.innerHTML = `
    <section class="hero" aria-label="Trending"><div class="bits" aria-hidden="true"></div><canvas></canvas><div class="wrap"><div class="copy"></div></div>
      <button class="go prev" aria-label="Previous piece">${arrow(-1)}</button><button class="go next" aria-label="Next piece">${arrow(1)}</button>
      <div class="bars" role="group" aria-label="Choose a trending piece">${trending.map((p, i) => `<button data-i="${i}" aria-label="${p.name}"><i></i></button>`).join("")}</div></section>
    <section class="sec">${head("Trending.", "What everyone’s pointing a phone at", `<a class="link" href="#/shop">Shop all pieces</a>`)}<div class="grid">${trending.map(card).join("")}</div></section>
    ${duo()}
    <section class="sec">${head("New in.", "The first drop", nudge)}<div class="rail">${drop.map(card).join("")}</div></section>
    <section class="sec"><div class="lensband"><canvas></canvas><div><h2>This tee isn’t blank.</h2><p>${touch ? "Slide your finger across it." : "Move the phone across it."} On the real shirt, your own camera does this. No app needed.</p><a class="btn" href="#/p/freedom">See Freedom</a></div></div></section>
    <section class="sec">${head("How it works.", "Three steps, no app")}<div class="steps">
      <div><div class="pic" style="${vars(byId("cr8"))}"><canvas data-s="0"></canvas></div><h3>Pick a piece</h3><p>Printed art, or a plain tee with something hidden in it.</p></div>
      <div><div class="pic" style="${vars(byId("garden"))}"><canvas data-s="1"></canvas></div><h3>Point your phone</h3><p>Scan the mark on the shirt. The art starts moving on the cloth.</p></div>
      <div><div class="pic" style="${vars(byId("muse"))};background:#f9b684" data-a="muse"><canvas></canvas></div><h3>Keep it on your Wall</h3><p>Everything you buy joins your own collection, still moving.</p></div></div></section>
    <section class="sec">${head("Look closer.", "Three pieces, every angle", `<a class="link" href="#/shop">See them all</a>`)}<div class="stars">${star.map((p) => `<a class="star" href="#/p/${p.id}" style="${vars(p)}"><div class="big"><canvas data-v="front"></canvas></div><div class="three"><span><canvas data-v="side"></canvas></span><span><canvas data-v="close"></canvas></span><span style="background:${hue(p.tee)}" data-a="${p.id}"><canvas></canvas></span></div><p class="meta"><b>${p.name}</b><b class="cost">${money(p.price)}</b>${credit(p, "small")}</p></a>`).join("")}</div></section>
    <section class="sec">${eventBand()}</section>
    <section class="sec last">${head("The Wall.", "Every artwork, all moving at once", `<a class="link" href="#/wall">Open the Wall</a>`)}<div class="rail reel">${PRODUCTS.map((p) => `<a href="#/wall" aria-label="${p.name} on the Wall" data-a="${p.id}" class="${full(p) ? "full" : ""}" style="background:${hue(p.tee)}"><canvas></canvas></a>`).join("")}</div></section>`;
    // hero
    const hero = $(".hero"), hc = $("canvas", hero), copy = $(".copy", hero), bits = $(".bits", hero), LIFE = 9000; let i = -1, age = 0, sweep = 0, t = 0, hold = false, mx = 0, my = 0;
    const show = (n) => { i = (n + trending.length) % trending.length; const p = trending[i]; age = 0; sweep = 0; t = p.still; hero.style.cssText = vars(p);
      copy.innerHTML = `<div class="swap"><p class="kick">Trending</p><h1>${short(p)}</h1><p class="lead">${p.line}</p><a class="btn" href="#/p/${p.id}">Shop this tee, ${money(p.price)}</a></div>`;
      bits.innerHTML = (BITS[p.id] || []).slice(0, 4).map(([n, w], k) => `<span style="left:${SPOTS[k][0]}%;top:${SPOTS[k][1]}%;--w:${Math.max(38, w * .62)}px;--d:${k * -1.7}s;--n:${k}"><img src="assets/art/bits/${n}.webp" alt=""></span>`).join("");
      $$(".bars button").forEach((b, k) => { b.setAttribute("aria-pressed", k === i); b.firstChild.style.transform = `scaleX(${k < i ? 1 : 0})`; }); };
    show(0); $$(".bars button").forEach((b) => b.onclick = () => show(+b.dataset.i)); $(".prev", hero).onclick = () => show(i - 1); $(".next", hero).onclick = () => show(i + 1);
    copy.onpointerenter = () => hold = true; copy.onpointerleave = () => hold = false; hero.onfocusin = (e) => hold = e.target.matches(":focus-visible"); hero.onfocusout = () => hold = false;
    hero.onpointermove = (e) => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; };
    let x0 = null; hero.addEventListener("touchstart", (e) => x0 = e.touches[0].clientX, { passive: true }); hero.addEventListener("touchend", (e) => { const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 50) show(i - Math.sign(d)); }, { passive: true });
    let px = 0, py = 0;
    scene(hc, (now, dt) => { fit(hc, 1700); const p = trending[i], ok = drawTee(hc, p, { t, sweep, view: p.view, zoom: 1.0, cy: .515 }); if (!ok) return;
      if (!hold && !calm) age += dt * 1000; if (age > 900 || calm) sweep = calm ? 1.02 : Math.min(1.02, sweep + dt * .62); if (sweep > 0) t += calm ? 0 : dt; if (calm) t = 4;
      px += (mx - px) * .06; py += (my - py) * .06; bits.style.setProperty("--x", px.toFixed(4)); bits.style.setProperty("--y", py.toFixed(4));
      $$(".bars i")[i].style.transform = `scaleX(${calm ? 1 : Math.min(1, age / LIFE)})`; if (!calm && age > LIFE) show(i + 1); });
    wakeCards();
    wakeDuo();
    // phone over a blank
    const lc = $(".lensband canvas"), L = { x: .5, y: .45 }, T = { x: .5, y: .45, at: -9 }; let lt = 0;
    lc.onpointermove = (e) => { const r = lc.getBoundingClientRect(); T.x = (e.clientX - r.left) / r.width; T.y = (e.clientY - r.top) / r.height; T.at = performance.now() / 1000; };
    scene(lc, (now, dt) => { fit(lc); lt += calm ? 0 : dt; if (now - T.at > 2.2) { T.x = .5 + (calm ? 0 : .13 * Math.sin(now * .7)); T.y = .5 + (calm ? 0 : .1 * Math.sin(now * 1.1)); } const k = 1 - Math.exp(-dt * 8); L.x += (T.x - L.x) * k; L.y += (T.y - L.y) * k; drawTee(lc, byId("freedom"), { t: 3 + lt, lens: [L.x, L.y, .135], zoom: 1.0 }); });
    teeScene($("[data-s='0']"), byId("cr8"), () => false, { view: () => ({ zoom: .98 }) });
    let st = 3; const sc = $("[data-s='1']"); scene(sc, (now, dt) => { fit(sc); st += calm ? 0 : dt; drawTee(sc, byId("garden"), { t: st, lens: [.5 + (calm ? 0 : .07 * Math.sin(now * .8)), .46 + (calm ? 0 : .05 * Math.sin(now * 1.2)), .2], zoom: 1.0 }); }, 40);
    $$(".star [data-v]").forEach((c) => { const el = c.closest("a"), v = c.dataset.v; let hot = false; el.addEventListener("pointerenter", () => hot = true); el.addEventListener("pointerleave", () => hot = false); teeScene(c, byId($("[data-a]", el).dataset.a), () => v === "front" && (hot || touch), { view: () => v === "side" ? { view: "side" } : v === "close" ? { zoom: 2.5, cy: .43 } : { zoom: 1.05 } }); });
    $$("[data-a]").forEach(artTile);
  },

  shop(cat) {
    const list = PRODUCTS.filter((p) => !cat || p.type === cat), [title, sub] = { printed: ["Printed", "The art is on the shirt. Your phone sets it moving."], blanks: ["Blanks", "Plain to everyone else. Point a phone at one to see what’s on it."] }[cat] || ["All pieces", "The first drop."];
    main.innerHTML = `<section class="sec first"><h1>${title}</h1><p class="under">${sub}</p><div class="tools"><nav class="tabs" aria-label="Categories">${[["", "All"], ["printed", "Printed"], ["blanks", "Blanks"]].map(([k, n]) => `<a href="#/shop${k && "/" + k}" ${k === (cat || "") ? 'aria-current="page"' : ""}>${n}</a>`).join("")}</nav><label>Sort by <select id="sort"><option value="t">Trending</option><option value="l">Price, low to high</option><option value="h">Price, high to low</option></select></label></div><div class="grid"></div></section>`;
    const fill = () => { const k = $("#sort").value, l = [...list].sort((a, b) => k === "l" ? a.price - b.price : k === "h" ? b.price - a.price : (a.trending || 99) - (b.trending || 99)); scenes = []; $(".grid").innerHTML = l.map(card).join(""); wakeCards(); };
    $("#sort").onchange = fill; fill();
  },

  drafts() {
    main.innerHTML = `<section class="sec first"><h1>Drafts</h1><p class="under">The first sample designs, kept here to show the team. They’re not in the shop.</p><div class="grid" style="margin-top:36px">${DRAFTS.map(card).join("")}</div></section>`; wakeCards();
  },

  p(id, colour) {
    const p = byId(id); if (!p) return pages.shop();
    const F = ["Front", { view: "front" }], S = ["Side", { view: "side" }], B = ["Back", { view: "back", plain: !p.back }];
    const V = p.back ? [B, F, S, ["Close", { view: "back", zoom: 2.3, cy: .4 }]] : [F, S, B, ["Close", { view: "front", zoom: 2.4, cy: .42 }]];
    let tee = (p.colors.find(([n]) => n === decodeURIComponent(colour || "")) || p.colors[0])[1], qty = 1; const live = () => inTee(p, tee);
    main.innerHTML = `<section class="pdp" style="${vars(p)}"><div class="shots"><div class="stage"><canvas class="main" role="img" aria-label="${p.name} T-shirt"></canvas></div><div class="thumbs">${V.map(([n], i) => `<button data-i="${i}" aria-pressed="${!i}" aria-label="${n} view"><canvas></canvas></button>`).join("")}</div></div>
    <div class="info"><p class="crumb"><a href="#/">Home</a> / <a href="#/${p.draft ? "drafts" : "shop/" + p.type}">${p.draft ? "Drafts" : p.type === "blanks" ? "Blanks" : "Printed"}</a></p><h1>${p.name}</h1><p class="price"><b class="cost">${money(p.price)}</b>${credit(p, "span")}</p><p class="lead">${p.line}</p>
      ${p.draft ? `<p class="note" style="margin:26px 0">A draft, so it can’t be bought.</p>` : `<form>${p.colors.length > 1 ? `<fieldset><legend>Colour: <span id="cn"></span></legend>${swatches(p)}</fieldset>` : ""}<fieldset><legend>Size</legend><div class="sizes">${SIZES.map((s) => `<label><input type="radio" name="size" value="${s}" ${s === "L" ? "checked" : ""}><span>${s}</span></label>`).join("")}</div></fieldset><div class="buy"><span class="qty"><button type="button" data-q="-1" aria-label="One less">–</button><span id="q" aria-live="polite">1</span><button type="button" data-q="1" aria-label="One more">+</button></span><button class="btn wide">Add to cart</button></div></form><p class="note">Comes with a place on <a class="link" href="#/wall">your Wall</a>, where the artwork keeps moving.</p>`}
      <details open><summary>How the scan works</summary><p>${p.type === "blanks" ? "The shirt looks plain, with one small mark on it. Point a phone camera at the mark and the art appears across the cloth." : "The art is printed on the shirt. Point a phone camera at it and the same art starts to move on the cloth."} It opens in the phone’s browser, so there’s nothing to install.</p></details>
      <details><summary>Fabric and fit</summary><p>Heavy cotton with a boxy fit and dropped shoulders. Take your usual size for a loose fit, or one down for a closer one. <span class="note">Sample details.</span></p></details>
      <details><summary>Size guide</summary><div><table><thead><tr><th>Size</th><th>Width</th><th>Length</th></tr></thead><tbody>${[["S", 52, 68], ["M", 54, 70], ["L", 56, 72], ["XL", 59, 74], ["XXL", 62, 76]].map((r) => `<tr><td>${r[0]}</td><td>${r[1]} cm</td><td>${r[2]} cm</td></tr>`).join("")}</tbody></table><p class="note" style="margin-top:10px">Sample sizes, laid flat.</p></div></details>
      <details><summary>Delivery and returns</summary><p>To be decided by ILLUTION.</p></details></div></section>
    <section class="sec">${head("Goes with it.", "More from the drop", nudge)}<div class="rail">${PRODUCTS.filter((q) => q !== p).sort((a, b) => (b.type === p.type) - (a.type === p.type)).slice(0, 7).map(card).join("")}</div></section>`;
    // the art starts moving by itself; if this piece took too long to download, or the phone is saving data, it shows as a still picture
    let cur = 0, on = false, still = !!navigator.connection?.saveData; const from = performance.now(), here = location.hash;
    Promise.all([ready(), loadArt(p)]).then(() => { if (performance.now() - from > SLOW) still = true; timer = setTimeout(() => { if (location.hash === here) on = true; }, still ? 0 : 900); }).catch(() => {});
    const c = $("canvas.main"); let ptr = null; c.onpointermove = (e) => { const r = c.getBoundingClientRect(); ptr = { x: ((e.clientX - r.left) / r.width - .5) * 2 + .5, y: ((e.clientY - r.top) / r.height - .5) * 1.8 + .5 }; }; c.onpointerleave = () => ptr = null;
    const s = teeScene(c, p, () => on && !V[cur][1].plain, { tee: live, still: () => still, line: p.type === "blanks", ptr: () => ptr, view: () => ({ zoom: 1.02, ...V[cur][1] }) });
    const th = $$(".thumbs button"), pick = async (i) => { await loadView(V[i][1].view); cur = i; s.dirty = true; th.forEach((b, k) => b.setAttribute("aria-pressed", k === i)); };
    const small = th.map((b, i) => { b.onclick = () => pick(i); return teeScene($("canvas", b), p, () => false, { tee: live, view: () => V[i][1] }); });
    const f = $("form", main); wakeCards();
    if (!f) return;
    const paintSw = () => { $$(".sw button", f).forEach((k) => k.setAttribute("aria-pressed", k.dataset.tee === tee)); if ($("#cn")) $("#cn").textContent = p.colors.find((k) => k[1] === tee)[0]; [s, ...small].forEach((k) => k.dirty = true); }; paintSw();
    $$(".sw button", f).forEach((b) => { b.type = "button"; b.onclick = () => { tee = b.dataset.tee; paintSw(); }; });
    $$("[data-q]", f).forEach((b) => b.onclick = () => { qty = Math.min(9, Math.max(1, qty + +b.dataset.q)); $("#q").textContent = qty; });
    f.onsubmit = (e) => { e.preventDefault(); add(p.id, new FormData(f).get("size"), tee, qty); };
  },

  events() {
    const LOOK = { red: ["Red", "#c83545", "#fff", "#f3c9bd"], dark: ["Charcoal", "#2b2b2b", "#fff", "#c83545"], white: ["White", "white", "#c83545", "#2f6f73"] };
    const items = [["tee", "Tees", "For the team, the speakers and the front row."], ["cap", "Caps", "The one people keep wearing after the event."], ["pass", "Event passes", "Name, access and a mark to scan, on a branded strap."], ["band", "Wristbands", "Entry on the wrist. Scan it for the line-up or a message."], ["pouch", "Pouches", "Everything handed over in one bag."]];
    main.innerHTML = `<section class="evhero"><div class="wrap"><div><h1>Your brand, made wearable.</h1><p class="lead">Kits for events and companies. Every piece can carry a mark, and every mark can open something moving.</p><fieldset class="looks"><legend>Try it in</legend><div class="tabs">${Object.entries(LOOK).map(([k, v], i) => `<button data-k="${k}" aria-pressed="${!i}">${v[0]}</button>`).join("")}</div></fieldset></div><div class="pile">${kitPic("pouch", "red", "Drawstring pouch with the stacked logo")}${kitPic("pass", "red", "Event pass on a branded strap")}${kitPic("cap", "red", "Cap with the logo on the front")}</div></div></section>
    <section class="sec">${head("What’s in a kit.", "Take one piece or all of it")}<div class="kit">${items.map(([k, n, d]) => `<div class="kitem ${k}"><div class="pic">${k === "tee" ? `<canvas role="img" aria-label="Tee with the logo on the chest"></canvas>` : kitPic(k, "red", n)}</div><h3>${n}</h3><p>${d}</p></div>`).join("")}<div class="kitem say"><h3>Then hide something in it.</h3><p>A speaker’s talk, a launch film, a thank-you. People scan the piece they’re wearing and your brand starts moving.</p><a class="btn" href="#/scan">Try the scan</a></div></div><p class="note" style="margin-top:28px">Sample brand: Twelve Visions. Kit prices and orders are still to be decided.</p></section>`;
    let k = "red"; const tee = () => ({ ...KIT, tee: LOOK[k][1], mark: LOOK[k][2] }); let hot = false; const box = $(".kitem.tee"); box.onpointerenter = () => hot = true; box.onpointerleave = () => hot = false;
    const s = teeScene($("canvas", box), KIT, () => !calm && (hot || performance.now() / 1000 % 9 < 6.2), { tee, view: () => ({ zoom: 1.02, line: false }) });
    const set = (n) => { k = n; main.style.setProperty("--kit", LOOK[k][3]); main.style.setProperty("--kink", k === "red" ? "#2a0d10" : "#fff"); s.dirty = true; $$("[data-kit]", main).forEach((i) => { if (!i.dataset.on) i.style.backgroundImage = `url(assets/kit/${i.dataset.kit}-${k}.webp)`; }); $$("[data-k]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.k === k)); }; set("red"); wakeKit(main, { scene, calm, look: () => k });
    $$("[data-k]").forEach((b) => b.onclick = () => set(b.dataset.k));
  },

  scan() {
    main.innerHTML = `<section class="sec first try"><img src="assets/mark.svg" alt="The scan mark, with a code inside it"><div><h1>Try the scan</h1><ol><li>Scan the code with your phone.</li><li>Tap Start the camera and allow it.</li><li>Keep the whole mark in view.</li></ol><label class="field" style="max-width:360px;margin-bottom:22px">Or open the camera here with<select id="which">${PRODUCTS.map((p) => `<option value="${p.id}">${p.name}</option>`).join("")}</select></label><a class="btn" id="cam" href="scan.html">Open the camera</a></div></section>`;
    $("#which").onchange = (e) => $("#cam").href = "scan.html?p=" + e.target.value;
  },

  checkout() {
    if (!bag.length) { main.innerHTML = `<section class="sec first"><h1>Your cart is empty</h1><p class="under" style="margin-bottom:28px">Pick a piece first.</p><a class="btn" href="#/shop">Shop all pieces</a></section>`; return; }
    const f = (id, n, full = "") => `<label class="field ${full}">${n}<input id="${id}" autocomplete="off"></label>`;
    main.innerHTML = `<section class="sec first check"><h1>Checkout</h1><form><p style="margin-bottom:22px">This is a demo, so you can leave these blank. Nothing you type is sent or saved, and nobody is charged.</p><div class="form">${f("em", "Email", "full")}${f("nm", "Full name", "full")}${f("ad", "Address", "full")}${f("ct", "City")}${f("co", "Country")}<button class="btn wide full" style="margin-top:12px">Place demo order</button></div></form><aside class="order"><div class="lines" style="padding:0">${lines(false)}</div><p class="sum" style="margin:18px 0 0"><span>Total</span><span>${money(total())}</span></p></aside></section>`;
    drawLines(main);
    $("form").onsubmit = (e) => { e.preventDefault(); const got = bag.flatMap((l) => Array.from({ length: l.qty }, () => ({ id: l.id, size: l.size, tee: l.tee, no: 1 + Math.floor(Math.random() * 300) }))); owned = [...got, ...owned]; store.set("owned", owned); bag = []; saveBag(); location.hash = "#/wall/mine"; say(got.length > 1 ? "They’re yours. Welcome to your Wall." : "It’s yours. Welcome to your Wall."); };
  },

  wall(tab) {
    const mine = tab === "mine", list = mine ? owned.map((o) => ({ p: byId(o.id), o })) : PRODUCTS.map((p) => ({ p, o: owned.find((o) => o.id === p.id) }));
    main.innerHTML = `<section class="wallpage"><div class="top"><h1>${mine ? "My collection" : "The Wall"}</h1><p>${mine ? "Every piece you own, still moving. Open one to keep it on your phone." : "Every artwork we’ve made. Yours are lit up. Buy a piece and it lights up too."}</p><nav class="tabs" aria-label="Wall"><a href="#/wall" ${mine ? "" : 'aria-current="page"'}>Everything</a><a href="#/wall/mine" ${mine ? 'aria-current="page"' : ""}>My collection (${owned.length})</a></nav></div>
    ${list.length ? `<div class="wall">${list.map(({ p, o }, i) => `<button class="tile ${full(p) ? "full" : ""} ${o ? "mine" : "locked"}" data-n="${i}" style="${vars(p)}" aria-label="Open ${p.name}${o ? ", yours" : ""}"><canvas></canvas><span>${p.name}${mine ? `, no. ${o.no}` : ""}</span>${o && !mine ? "<i>Yours</i>" : ""}</button>`).join("")}</div>` : `<div class="empty"><h2>Nothing here yet</h2><p>When you buy a tee, its artwork moves in here and stays yours.</p><a class="btn" href="#/shop">Find your first piece</a></div>`}</section>`;
    $$(".tile").forEach((el) => { const { p, o } = list[+el.dataset.n], c = $("canvas", el); [c.width, c.height] = artSize(p, 640); let ptr = null; el.onpointermove = (e) => { const r = el.getBoundingClientRect(); ptr = { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height }; }; el.onpointerleave = () => ptr = null; artScene(c, p, () => ptr); el.onclick = () => openPiece(p, o); });
  },
};

/* ---- bag ---- */
const total = () => bag.reduce((s, l) => s + byId(l.id).price * l.qty, 0);
function add(id, size, tee, qty) { const l = bag.find((l) => l.id === id && l.size === size && l.tee === tee); l ? l.qty += qty : bag.push({ id, size, tee, qty }); saveBag(); openBag(); }
const lines = (edit) => bag.map((l, i) => { const p = byId(l.id), cn = p.colors.find((c) => c[1] === l.tee)?.[0]; return `<div class="item" style="${vars(p)}"><div class="pic"><canvas data-p="${p.id}" data-tee="${l.tee || ""}"></canvas></div><div><b>${p.name}</b>${cn ? cn + ", " : ""}size ${l.size}${edit ? `<br><span class="qty"><button data-d="-1" data-i="${i}" aria-label="One less ${p.name}">–</button><span>${l.qty}</span><button data-d="1" data-i="${i}" aria-label="One more ${p.name}">+</button></span>` : `, ${l.qty} in cart`}</div><b>${money(p.price * l.qty)}</b></div>`; }).join("");
const drawLines = (r) => ready().then(() => $$(".item canvas", r).forEach(async (c) => { const p = inTee(byId(c.dataset.p), c.dataset.tee); await Promise.all([loadArt(p), loadView(p.view || "front")]); fit(c); drawTee(c, p, { zoom: 1, view: p.view }); }));
function saveBag() { store.set("bag", bag); const n = bag.reduce((s, l) => s + l.qty, 0); $$("#count, .count").forEach((e) => e.textContent = n); $("#menubtn").classList.toggle("has", n > 0); }
const dlg = $("#bag");
function fillBag() {
  dlg.innerHTML = `<div class="bagtop"><h2>Your cart</h2><button class="x" data-x>Close</button></div>${bag.length ? `<div class="lines">${lines(true)}</div><div class="bagend"><p class="sum"><span>Total</span><span>${money(total())}</span></p><a class="btn wide" href="#/checkout">Check out</a></div>` : `<div class="bagend"><p style="margin-bottom:22px">Nothing in here yet.</p><a class="btn wide" href="#/shop">Shop all pieces</a></div>`}`;
  $$("[data-d]", dlg).forEach((b) => b.onclick = () => { const l = bag[+b.dataset.i]; l.qty += +b.dataset.d; if (l.qty < 1) bag.splice(+b.dataset.i, 1); saveBag(); fillBag(); });
  drawLines(dlg);
}
function openBag() { fillBag(); if (!dlg.open) dlg.showModal(); }
$("#bagbtn").onclick = openBag;

/* ---- small screens: the menu ---- */
const top_ = $("header"), menuB = $("#menubtn");
const menu = (open) => { top_.classList.toggle("open", open); menuB.setAttribute("aria-expanded", open); menuB.setAttribute("aria-label", open ? "Close the menu" : "Open the menu"); };
menuB.onclick = () => menu(!top_.classList.contains("open"));
$("#menubag").onclick = () => { menu(false); openBag(); };
document.addEventListener("click", (e) => { if (!top_.contains(e.target) || e.target.closest("a")) menu(false); });
addEventListener("keydown", (e) => { if (e.key === "Escape" && top_.classList.contains("open")) { menu(false); menuB.focus(); } });

/* ---- one artwork, full size ---- */
const vw = $("#viewer"); let vs;
const shut = () => { scenes = scenes.filter((s) => s !== vs); vw.innerHTML = ""; };
function openPiece(p, o) {
  vw.style.cssText = vars(p);
  vw.innerHTML = `<div class="art"><canvas></canvas></div><div class="side"><button class="x" data-x>Close</button><h2>${p.name}</h2><p>${p.line}</p>${credit(p, "p")}${o ? `<p><b>No. ${o.no}, size ${o.size}.</b> This one is yours.</p><button class="btn" id="save">Save as wallpaper</button>` : `<a class="btn" href="#/p/${p.id}">Get the tee, ${money(p.price)}</a>`}<a class="btn line" href="scan.html?p=${p.id}">See it through a camera</a></div><a class="vlogo" href="#/" aria-label="ILLUTION home"><img src="assets/illution-wordmark.svg" alt="ILLUTION"></a>`;
  const c = $("canvas", vw); [c.width, c.height] = artSize(p, 1100); let ptr = null; c.onpointermove = (e) => { const r = c.getBoundingClientRect(); ptr = { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height }; };
  vw.showModal(); vs = artScene(c, p, () => ptr); vs.on = true;
  if (o) $("#save").onclick = () => { const k = document.createElement("canvas"), x = k.getContext("2d"), [w, h] = [1290, 2796]; k.width = w; k.height = h; x.fillStyle = hue(p.tee); x.fillRect(0, 0, w, h); const [aw, ah] = artSize(p, 1000), z = full(p) ? Math.max(w / aw, h / ah) : w * .9 / aw; x.save(); x.beginPath(); x.rect(0, 0, w, h); x.clip(); x.translate((w - aw * z) / 2, (h - ah * z) / 2); paint(x, p, aw * z, ah * z, p.still || 4); x.restore(); k.toBlob((b) => { const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = `ILLUTION ${p.name.replace(":", "")}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }); };
}
vw.addEventListener("close", shut);
for (const d of [dlg, vw]) d.addEventListener("click", (e) => { if (e.target === d || e.target.closest("[data-x],a")) d.close(); });
let sayT; function say(t) { const s = $("#say"); s.textContent = t; s.classList.add("on"); clearTimeout(sayT); sayT = setTimeout(() => s.classList.remove("on"), 3200); }

/* ---- router ---- */
let homeY = 0, clicked = false;
addEventListener("click", (e) => { if (e.target.closest?.("a[href]")) { clicked = true; if (document.body.classList.contains("home")) homeY = scrollY; } }, true);
function route(first) {
  clearTimeout(timer); menu(false); for (const d of [dlg, vw]) if (d.open) d.close(); scenes = []; seen.disconnect();
  const [, page = "", arg, arg2] = location.hash.split("/"); const key = pages[page] ? page : "home"; document.body.classList.toggle("home", key === "home" || key === "v2"); pages[key](arg, arg2); if (key !== "events") wakeKit(main, { scene, calm }); wakeText(main);
  $$("header nav a").forEach((a) => a.getAttribute("href") === location.hash ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  const h = $("h1", main)?.textContent; document.title = page && h ? `${h} · ILLUTION` : "ILLUTION";
  if (first !== true) { scrollTo({ top: (key === "home" || key === "v2") && !clicked ? homeY : 0, behavior: "instant" }); main.focus({ preventScroll: true }); }
  clicked = false;
}
addEventListener("hashchange", route); saveBag(); route(true);
ready().then(() => { scenes.forEach((s) => s.dirty = true); loadView("side"); }).catch((e) => { console.error(e); say("This browser can’t show the moving tees."); });
