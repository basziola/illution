// Headline animation, with anime.js. Each letter rises out of its own line, one after the other.
import { animate, stagger, utils } from "./vendor/anime.esm.min.js";
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const EASE = "outExpo";

/** Wraps every letter so it can move, keeping words whole and the text readable to screen readers. */
export function split(el) {
  if (el.dataset.split) return; el.dataset.split = 1;
  const label = el.innerText.replace(/\s+/g, " ").trim();
  const walk = (node) => { for (const n of [...node.childNodes]) { if (n.nodeType === 1) { if (n.tagName !== "BR") walk(n); continue; } if (n.nodeType !== 3) continue;
    const f = document.createDocumentFragment(); for (const part of n.data.split(/(\s+)/)) { if (!part) continue; if (/^\s+$/.test(part)) { f.append(" "); continue; }
      const w = document.createElement("span"); w.className = "tw"; for (const ch of part) { const c = document.createElement("span"); c.className = "tc"; c.textContent = ch; w.append(c); } f.append(w); } n.replaceWith(f); } };
  walk(el); el.setAttribute("aria-label", label); if (!/^H[1-6]$/.test(el.tagName)) el.setAttribute("role", "text");
}
const letters = (el) => el.querySelectorAll(".tc");
export function hide(el) { if (calm) return; split(el); utils.remove(letters(el)); utils.set(letters(el), { translateY: "115%", rotate: 9 }); }
export function rise(el, delay = 0) {
  if (calm) return; split(el); const c = letters(el), step = Math.min(34, 620 / c.length); utils.remove(c);
  animate(c, { translateY: ["115%", "0%"], rotate: [9, 0], duration: 950, delay: stagger(step, { start: delay }), ease: EASE });
}
/** Small things that follow a headline: price, button, a line of text. */
export function follow(els, delay = 0) { els = [...els].filter(Boolean); if (calm || !els.length) return; utils.remove(els); animate(els, { opacity: [0, 1], translateY: [26, 0], duration: 800, delay: stagger(90, { start: delay }), ease: EASE, onComplete: () => els.forEach((e) => { e.style.transform = e.style.opacity = ""; }) }); }

const HEADS = "h1:not(.unseen), .head h2, .scanwords h2, .eventband h2, .promo h3, .lensband h2, .kitem.say h3", WITH = ".under, .lead, .scanwords .btn, .eventband p, .eventband .btn, .promo p, .promo .btn, .lensband p, .lensband .btn, .kitem.say p, .kitem.say .btn";
let io;
/** Call after a page is drawn: every headline animates the first time it is seen. */
export function wakeText(root) {
  io?.disconnect(); if (calm) return;
  const skip = ".slider, .world, .hero, .card", heads = [...root.querySelectorAll(HEADS)].filter((e) => !e.closest(skip)); heads.forEach(hide);
  const mates = (h) => { const box = h.closest(".scanwords, .eventband, .promo, .lensband, .kitem.say, .evhero, .sec, .top"); return box ? [...box.querySelectorAll(WITH)].filter((e) => !e.closest(".card") && (h.tagName === "H1" ? !e.closest(".info") : !!h.closest(".scanwords, .eventband, .promo, .lensband, .kitem.say"))) : []; };
  heads.forEach((h) => mates(h).forEach((e) => e.style.opacity = 0));
  io = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; io.unobserve(e.target); rise(e.target); follow(mates(e.target), 260); }), { threshold: .25, rootMargin: "0px 0px -6% 0px" });
  heads.forEach((h) => io.observe(h));
}
