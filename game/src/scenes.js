// Twelve lantern-lit districts. Every scene shares a readable village skeleton
// (houses, trees, lamps, neighbours, a cat) dressed in its own palette, weather
// and backdrop, so differences can hide in plain sight in a familiar layout.

export const PANEL_W = 600;
export const PANEL_H = 500;

export const SCENES = [
  { name: "Harbor Dawn", sub: "Fishing boats and first light", seed: 1103, sky: ["#2b4a7a", "#f2a65a"], hill: "#3d5a73", ground: "#7a5c3e", water: "#2e6f8e", roofs: ["#c0503c", "#8e3b46", "#d97b4f"], walls: ["#f4e3c1", "#eec9a3", "#f7ecd4"], tree: "#3f7d4e", accent: "#ffd166", weather: "none", backdrop: "harbor", night: false },
  { name: "Night Market", sub: "Lanterns, stalls and spice smoke", seed: 2207, sky: ["#1b1035", "#5b2a6e"], hill: "#2c1e4a", ground: "#4a3358", water: "#33244d", roofs: ["#e4572e", "#c93b6e", "#f2a03d"], walls: ["#f6d8a8", "#efc3c8", "#f9e7bd"], tree: "#2f6b4f", accent: "#ffcf56", weather: "stars", backdrop: "market", night: true },
  { name: "Alpine Village", sub: "Pine smoke under white peaks", seed: 3311, sky: ["#7fb2d9", "#dceef7"], hill: "#5d7f95", ground: "#e8f0f2", water: "#a8c8d8", roofs: ["#7a4a2b", "#93572f", "#6b3f2a"], walls: ["#f7ead2", "#eeddbe", "#fbf3df"], tree: "#2e5d43", accent: "#e4572e", weather: "snow", backdrop: "alpine", night: false },
  { name: "Desert Oasis", sub: "Palms, dunes and a cool well", seed: 4417, sky: ["#f7b267", "#f4845f"], hill: "#d98e5f", ground: "#eac07c", water: "#3fa7a0", roofs: ["#b5542d", "#9c6642", "#c96f3b"], walls: ["#f9e8c9", "#f3d9ae", "#fbefd6"], tree: "#4e8d5a", accent: "#2a9d8f", weather: "none", backdrop: "oasis", night: false },
  { name: "Bookshop Lane", sub: "Rain on awnings, cats in windows", seed: 5521, sky: ["#46586e", "#93a7b8"], hill: "#3c4c5c", ground: "#5c6670", water: "#71879a", roofs: ["#5d4a68", "#71586e", "#4a5d68"], walls: ["#e8dcc4", "#dcc7b0", "#efe4cc"], tree: "#4a6b52", accent: "#f2c14e", weather: "rain", backdrop: "lane", night: false },
  { name: "Autumn Park", sub: "Cider steam and falling leaves", seed: 6629, sky: ["#8fb6c9", "#f6d8a8"], hill: "#7d8f5a", ground: "#8a9a52", water: "#b8c98a", roofs: ["#a44a2e", "#c96f3b", "#8e3b2e"], walls: ["#f7e8c8", "#f0d9b0", "#fbf0d8"], tree: "#d97b2f", accent: "#c93b3b", weather: "leaves", backdrop: "park", night: false },
  { name: "Bakery Lane", sub: "Warm windows before the bell", seed: 7733, sky: ["#3a4a7a", "#e8a87c"], hill: "#4a5570", ground: "#6e5a4a", water: "#54627e", roofs: ["#b5542d", "#93572f", "#c96f3b"], walls: ["#f9e3ba", "#f3d3a0", "#fbeccb"], tree: "#3f7d4e", accent: "#ffd166", weather: "none", backdrop: "lane", night: false },
  { name: "Lighthouse Cove", sub: "Gulls over a turning beam", seed: 8837, sky: ["#16283f", "#3d6e8e"], hill: "#27455c", ground: "#5c6b5a", water: "#1f5f7a", roofs: ["#c93b3b", "#e8e3d8", "#a44a2e"], walls: ["#f4ecd8", "#e8e3d8", "#f7e8c8"], tree: "#2f5d43", accent: "#ffe08a", weather: "stars", backdrop: "lighthouse", night: true },
  { name: "Blossom Temple", sub: "Petals on the stone steps", seed: 9941, sky: ["#a8c8e0", "#f6dbe0"], hill: "#6e8f7a", ground: "#9ab88a", water: "#c9d8c0", roofs: ["#5d4a68", "#71586e", "#8e3b46"], walls: ["#fbf0e0", "#f6e3d0", "#fdf6e8"], tree: "#e8a0b4", accent: "#c93b6e", weather: "petals", backdrop: "temple", night: false },
  { name: "Winter Fair", sub: "Skates, cocoa and string lights", seed: 10453, sky: ["#2b3a5e", "#7a9ab8"], hill: "#4a6280", ground: "#eef4f8", water: "#b8d4e4", roofs: ["#c93b3b", "#2a7a6e", "#e4572e"], walls: ["#f7ecd4", "#eef0e0", "#f9e3ba"], tree: "#2e5d43", accent: "#ffcf56", weather: "snow", backdrop: "fair", night: true },
  { name: "Caravan Rest", sub: "Bells and blankets at dusk", seed: 11557, sky: ["#5b2a4e", "#f2a65a"], hill: "#8e5a4a", ground: "#d9a05b", water: "#a86a4a", roofs: ["#c96f3b", "#a44a2e", "#93572f"], walls: ["#f9e8c9", "#f3d9ae", "#fbefd6"], tree: "#6e8f4a", accent: "#2a9d8f", weather: "stars", backdrop: "oasis", night: false },
  { name: "Rainy Canal", sub: "Reflections under the bridge", seed: 12661, sky: ["#33455c", "#7a94a8"], hill: "#3c4c5c", ground: "#54626e", water: "#2e5f7a", roofs: ["#8e3b46", "#c0503c", "#5d4a68"], walls: ["#e8dcc4", "#f0d9b0", "#e3d3c0"], tree: "#3f6b52", accent: "#f2c14e", weather: "rain", backdrop: "canal", night: false },
];

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// One jittered skeleton per scene: the painter and the difference list read
// the same coordinates, so a click centre always sits on the changed pixels.
export function layoutFor(scene) {
  const rng = mulberry32(scene.seed);
  const j = (base, spread) => base + (rng() - 0.5) * 2 * spread;
  return {
    rngSeed: scene.seed,
    sun: { x: j(498, 14), y: j(72, 8), r: 34 },
    cloudA: { x: j(112, 16), y: j(66, 8) },
    cloudB: { x: j(302, 18), y: j(48, 7) },
    birds: { x: j(178, 12), y: j(104, 8) },
    houses: [
      { x: j(52, 6), w: 128, h: j(168, 12) },
      { x: j(212, 6), w: 138, h: j(196, 12) },
      { x: j(382, 6), w: 128, h: j(158, 12) },
    ],
    groundY: 392,
    trees: [{ x: j(32, 5) }, { x: j(196, 5) }, { x: j(360, 5) }, { x: j(554, 5) }],
    lamps: [{ x: j(146, 6) }, { x: j(452, 6) }],
    people: [{ x: j(176, 10) }, { x: j(330, 10) }],
    cat: { x: j(262, 10) },
    sign: { x: j(520, 5) },
    flowers: { x: j(96, 10) },
    crates: { x: j(414, 8) },
  };
}

const GROUND = 392;

// Every candidate mutation, with the point a player clicks and a plain label
// shown in the found-toast. The painter keys its variant drawing off `id`.
export function candidateDifferences(layout) {
  const [h1, h2, h3] = layout.houses;
  return [
    { id: "sun", x: layout.sun.x, y: layout.sun.y, r: 40, label: "The sun changed colour" },
    { id: "cloud", x: layout.cloudA.x + 34, y: layout.cloudA.y, r: 36, label: "A cloud puff vanished" },
    { id: "birds", x: layout.birds.x + 52, y: layout.birds.y - 16, r: 34, label: "An extra bird joined" },
    { id: "flag", x: h2.x + h2.w / 2 + 20, y: GROUND - h2.h - 74, r: 34, label: "The roof flag changed" },
    { id: "window", x: h1.x + 32, y: GROUND - h1.h + 52, r: 34, label: "A window went dark" },
    { id: "roof", x: h2.x + h2.w / 2, y: GROUND - h2.h - 6, r: 38, label: "The middle roof was repainted" },
    { id: "door", x: h3.x + h3.w / 2, y: GROUND - 42, r: 36, label: "The door changed colour" },
    { id: "awning", x: h1.x + h1.w / 2, y: GROUND - 96, r: 38, label: "The awning stripes swapped" },
    { id: "fruit", x: layout.trees[1].x, y: GROUND - 128, r: 38, label: "The tree lost its fruit" },
    { id: "lamp", x: layout.lamps[1].x - 20, y: GROUND - 118, r: 38, label: "A lamp went out" },
    { id: "hat", x: layout.people[0].x, y: GROUND - 84, r: 34, label: "Her hat changed colour" },
    { id: "cat", x: layout.cat.x, y: GROUND - 18, r: 36, label: "The cat grew a patch" },
    { id: "sign", x: layout.sign.x, y: GROUND - 100, r: 36, label: "The signpost symbol changed" },
    { id: "flowers", x: layout.flowers.x, y: GROUND + 34, r: 38, label: "The flower bed changed colour" },
  ];
}

// Difficulty ramp: 7 differences in scene 1 up to 12 in the finale, and the
// candidate list rotates per scene so no two scenes hide the same set.
export function differencesFor(sceneIndex) {
  const scene = SCENES[sceneIndex];
  const layout = layoutFor(scene);
  const all = candidateDifferences(layout);
  const count = Math.min(12, 7 + Math.floor(sceneIndex / 2));
  const rotated = all.map((_, i) => all[(i + sceneIndex * 3) % all.length]);
  return { scene, layout, differences: rotated.slice(0, count), count };
}

export function timeForScene(sceneIndex) {
  return 210 - sceneIndex * 8; // 3:30 easing down to about 2:02
}

export const TOTAL_DIFFERENCES = SCENES.reduce((sum, _, i) => sum + differencesFor(i).count, 0);
