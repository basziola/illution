// Everything for sale. The artwork is by the ILLUTION team, used here as samples.
// Names marked (working) were untitled. Prices, sizes and details are samples until the team decides.
import { BOX } from "./assets/art/boxes.js";
import { DRAFTS } from "./drafts-list.js";
const C = { sand: ["Sand", "#eed7c8"], lilac: ["Lilac", "#a5a5fb"], peri: ["Sky", "#7c97e6"], cream: ["Cream", "#f7f1d8"], clay: ["Clay", "#e6c7ab"], peach: ["Peach", "#f9b98a"], white: ["White", "white"], black: ["Black", "black"], butter: ["Butter", "#f5df9a"], mint: ["Mint", "#a9dcc0"] };
// size: the widest and tallest the print may be, in cm. top: how far its top edge sits above the hem.
const place = (id, w = 40, h = 50, top = 61, x = 0) => { const [, , bw, bh] = BOX[id], k = Math.min(w / bw, h / bh); return [x - bw * k / 2, top, bw * k, bh * k]; };
const piece = (id, o) => ({ id, art: id, area: place(id, ...(o.size || [40, 50]), o.top || 61), still: 0, ...o, colors: o.colors.map((k) => C[k]), tee: C[o.colors[0]][1] });
export const PRODUCTS = [
  piece("rooster", { name: "Soul Takes Flight", type: "printed", price: 35000, colors: ["sand", "black", "butter"], ground: "#cf2621", ink: "#fff0e2", trending: 1, size: [44, 46], line: "A rooster, a guitar and a very good hat. Scan it and he starts to play." }), // (working)
  piece("possible", { name: "Impossible Practice", type: "printed", price: 38000, colors: ["black", "white"], ground: "#552d86", ink: "#fff3e8", trending: 2, view: "back", area: [4.6, 56, 6.6, 10], back: place("possible", 36, 50, 60), line: "Small on the chest, all the way up on the back. The TV wakes up when you scan it." }),
  piece("muse", { name: "Linemuse", type: "printed", price: 42000, colors: ["peach", "white", "butter"], ground: "#0f7f86", ink: "#fff1dd", trending: 3, size: [45, 50], line: "Printed as pure line. Your phone fills in the colour." }),
  piece("cr8", { name: "CR8", type: "printed", price: 35000, colors: ["lilac", "white", "mint"], ground: "#ffb400", ink: "#1d1a4b", trending: 4, size: [42, 50], line: "Work while you work, play while you play. Hovers when scanned." }),
  piece("octopus", { name: "Eight Arms Busy", type: "printed", price: 35000, colors: ["peri", "white", "cream"], ground: "#f7a8ae", ink: "#12312a", size: [40, 52], line: "One octopus doing everything at once. Every arm moves." }), // (working)
  piece("freedom", { name: "Freedom", type: "blanks", price: 38000, colors: ["white", "mint"], ground: "#a3cf52", ink: "#0f3a26", size: [40, 42], top: 60, line: "A plain tee with a whole skyline waiting inside it." }),
  piece("workplay", { name: "Work & Play", type: "printed", price: 35000, colors: ["cream", "white"], ground: "#8fc31f", ink: "#14240a", size: [44, 52], line: "All work and no play? Not on this one. The kite is up and the lights change." }),
  piece("magick", { name: "Magick", type: "printed", price: 38000, colors: ["white"], ground: "#f0c24e", ink: "#1b1813", size: [40, 50], line: "It’s watching. Scan it and the camera looks back." }),
  piece("timeless", { name: "Timeless", type: "printed", price: 38000, colors: ["clay", "white"], ground: "#1d6b3f", ink: "#fdeedd", size: [42, 50], line: "A clock that broke open and a balloon that got out." }),
  piece("garden", { name: "Small Gardener", type: "blanks", price: 38000, colors: ["black", "white"], ground: "#f0562e", ink: "#fff6df", size: [40, 46], line: "Nothing on it until you look. Then something is growing." }), // (working)
  piece("melody", { name: "Design Melody", type: "printed", price: 35000, colors: ["white", "butter", "mint"], ground: "#f0505c", ink: "#fff", size: [42, 46], line: "Head full of music. The speakers really do pump." }),
];
// Twelve Visions is a brand, not an artwork: it shows what a company's own kit could look like.
export const KIT = { id: "kit", art: "kit", name: "Twelve Visions tee", type: "printed", price: 0, area: [-17, 63.85, 34, 40], still: 0 };
const ALL = [...PRODUCTS, ...DRAFTS];
export const byId = (id) => ALL.find((p) => p.id === id);
export const inTee = (p, tee) => p && tee && p.tee !== tee ? { ...p, tee } : p;
// All prices are in Nigerian naira.
export const money = (n) => "₦" + n.toLocaleString("en-NG", { maximumFractionDigits: 0 });
export { DRAFTS };
