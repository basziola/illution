// Claude's first set of sample designs, kept as drafts to show the team. Not part of the shop. See them at #/drafts
const CHEST = [-19.5, 60.5, 39, 49];
export const DRAFTS = [
  { id: "downstairs", name: "No Way Down", type: "printed", price: 35000, tee: "black", ground: "#ff6a3d", ink: "#16060a", area: CHEST, still: 1.3, line: "A staircase that keeps going down and never arrives." },
  { id: "koi", name: "Koi Season", type: "printed", price: 42000, tee: "#58b8c9", ground: "#ffd23f", ink: "#0d2a33", area: [-46, 73, 92, 74], still: 2, line: "Thirteen koi, one shirt, no edges. The cotton is the pond." },
  { id: "awake", name: "Wide Awake", type: "printed", price: 35000, tee: "white", ground: "#2f4bff", ink: "#ffffff", area: CHEST, still: 2.2, line: "Twenty eyes. Scan it and they find you." },
  { id: "heat", name: "Blank 01: Heatwave", type: "blanks", price: 38000, tee: "white", ground: "#e9e9ec", ink: "#0a0a0c", area: CHEST, still: 3, line: "Plain white until a phone looks at it. Then it runs hot." },
  { id: "bloom", name: "Big Bloom", type: "printed", price: 35000, tee: "#f3e3c8", ground: "#ff9fd0", ink: "#3d0420", area: CHEST, still: 1, line: "One flower that never stops opening." },
  { id: "swell", name: "Swell", type: "printed", price: 32000, tee: "black", ground: "#c9c4ff", ink: "#120b3a", area: CHEST, still: 5.2, line: "Straight lines, with something big moving underneath." },
  { id: "cubes", name: "Inside Out", type: "printed", price: 32000, tee: "white", ground: "#12a06a", ink: "#ffffff", area: CHEST, still: 1.2, line: "Boxes that turn inside out while you’re looking." },
  { id: "moon", name: "Blank 02: Low Tide", type: "blanks", price: 38000, tee: "black", ground: "#d8d4cb", ink: "#0a0a0c", area: CHEST, still: 2, line: "A black tee with a whole night folded inside it." },
].map((p) => ({ ...p, draft: true, colors: [["As drawn", p.tee]] }));
