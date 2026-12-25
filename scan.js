// Finds the printed mark in the camera picture and lays the artwork over it.
import * as THREE from "three";
import { paint, artSize, loadArt } from "./tee.js";
import { byId } from "./products.js";

const ART_SIZE = 2.6;   // how wide the art is, measured in mark-widths
const body = document.body, msg = document.getElementById("msg"), go = document.getElementById("go");
const say = (state, text) => { body.dataset.state = state; if (text) msg.textContent = text; };
const piece = byId(new URLSearchParams(location.search).get("p")) || byId("rooster");
const [ART_W, ART_H] = artSize(piece, 900), T0 = performance.now() / 1000 - piece.still;
const canvas = Object.assign(document.createElement("canvas"), { width: ART_W, height: ART_H });
const ctx = canvas.getContext("2d");
export const status = window.__scan = { found: 0, lost: 0 };

go.onclick = async () => {
  if (!navigator.mediaDevices?.getUserMedia) return say("error", "The camera only works on a secure (https) page. Open this page from the https link.");
  say("loading", "Waking the camera…");
  try {
    // ask first, so a refusal gets a clear message
    (await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } })).getTracks().forEach((t) => t.stop());
  } catch (e) {
    return say("error", e.name === "NotAllowedError" ? "The camera is blocked. Allow it for this page in your browser settings, then try again." : "No camera was found on this device. Try it on a phone.");
  }
  try {
    await loadArt(piece);
    const { MindARThree } = await import("./vendor/mindar-image-three.prod.js");
    const ar = new MindARThree({ container: document.getElementById("view"), imageTargetSrc: "assets/mark.mind", maxTrack: 1,
      uiLoading: "no", uiScanning: "no", uiError: "no", filterMinCF: .0005, filterBeta: .01, warmupTolerance: 3, missTolerance: 10 });
    const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const art = new THREE.Mesh(new THREE.PlaneGeometry(ART_SIZE, ART_SIZE * ART_H / ART_W), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
    const anchor = ar.addAnchor(0); anchor.group.add(art);
    let since = 0;
    anchor.onTargetFound = () => { since = performance.now(); status.found++; say("found"); };
    anchor.onTargetLost = () => { status.lost++; say("looking", "Lost it. Keep the whole mark in view."); };
    await ar.start();
    say("looking", "Point at the mark. Keep all of it in view.");
    // the art behaves like ink: cloth, folds and shadows show through it
    ar.renderer.domElement.style.mixBlendMode = "multiply";
    ar.renderer.setAnimationLoop((now) => {
      if (anchor.visible) {
        ctx.clearRect(0, 0, ART_W, ART_H); paint(ctx, piece, ART_W, ART_H, now / 1000 - T0);
        const p = Math.min(1, (now - since) / 1100), r = (1 - (1 - p) ** 4) * ART_H * .62;   // opens outward from the mark
        ctx.globalCompositeOperation = "destination-in"; ctx.beginPath(); ctx.arc(ART_W / 2, ART_H / 2, r, 0, 7); ctx.fill();
        ctx.globalCompositeOperation = "source-over"; tex.needsUpdate = true;
      }
      ar.renderer.render(ar.scene, ar.camera);
    });
    status.ar = ar;
  } catch (e) { console.error(e); say("error", "Something went wrong starting the scan. Reload the page and try again."); }
};
