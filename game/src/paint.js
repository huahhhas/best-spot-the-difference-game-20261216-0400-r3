// All scene painting: layered backdrops, detailed houses, neighbours and
// props. `mutated` is the set of difference ids active in the right-hand
// picture; each painter draws its variant when its id is in the set.
import { mulberry32, PANEL_W, PANEL_H } from "./scenes.js";

const G = 392; // ground line inside a panel

function circle(ctx, x, y, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}
function rect(ctx, x, y, w, h, fill) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); }
function poly(ctx, pts, fill) {
  ctx.fillStyle = fill; ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath(); ctx.fill();
}
function line(ctx, x1, y1, x2, y2, stroke, w = 2) {
  ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}

function paintSky(ctx, scene, layout, mutated) {
  const grad = ctx.createLinearGradient(0, 0, 0, G);
  grad.addColorStop(0, scene.sky[0]); grad.addColorStop(1, scene.sky[1]);
  rect(ctx, 0, 0, PANEL_W, PANEL_H, grad);
  const rng = mulberry32(scene.seed * 7 + 1);
  if (scene.night || scene.weather === "stars") {
    for (let i = 0; i < 90; i++) {
      const x = rng() * PANEL_W, y = rng() * 230, r = rng() * 1.6 + 0.5;
      circle(ctx, x, y, r, `rgba(255,244,214,${0.35 + rng() * 0.6})`);
    }
  }
  // Sun or moon — the "sun" difference repaints it coral / silver-blue.
  const s = layout.sun;
  const glow = ctx.createRadialGradient(s.x, s.y, 4, s.x, s.y, 86);
  glow.addColorStop(0, scene.night ? "rgba(220,232,255,0.5)" : "rgba(255,214,120,0.55)");
  glow.addColorStop(1, "rgba(255,214,120,0)");
  circle(ctx, s.x, s.y, 86, glow);
  const sunFill = mutated.has("sun")
    ? (scene.night ? "#9fc7e8" : "#ff7a59")
    : (scene.night ? "#f4ecd8" : "#ffd166");
  circle(ctx, s.x, s.y, s.r, sunFill);
  if (scene.night) {
    circle(ctx, s.x - 11, s.y - 6, 6, "rgba(180,175,160,0.55)");
    circle(ctx, s.x + 9, s.y + 12, 4.5, "rgba(180,175,160,0.5)");
    circle(ctx, s.x + 14, s.y - 13, 3.5, "rgba(180,175,160,0.45)");
  } else {
    circle(ctx, s.x - 9, s.y - 9, 11, "rgba(255,255,255,0.35)");
  }
  paintCloud(ctx, layout.cloudA.x, layout.cloudA.y, 1, scene.night, mutated.has("cloud"));
  paintCloud(ctx, layout.cloudB.x, layout.cloudB.y, 0.78, scene.night, false);
  paintCloud(ctx, 428, 128, 0.55, scene.night, false);
  // Birds — the "birds" difference adds a third.
  const b = layout.birds;
  paintBird(ctx, b.x, b.y, scene.night ? "#dfe8f2" : "#33455c");
  paintBird(ctx, b.x + 34, b.y + 12, scene.night ? "#dfe8f2" : "#33455c");
  if (mutated.has("birds")) paintBird(ctx, b.x + 52, b.y - 16, scene.night ? "#ffe08a" : "#c93b3b", 1.25);
}

function paintCloud(ctx, x, y, scale, night, missingPuff) {
  const fill = night ? "rgba(132,146,196,0.95)" : "rgba(255,252,246,0.92)";
  const puffs = missingPuff
    ? [[-34, 6, 20], [0, -6, 27], [30, 8, 18]]
    : [[-38, 8, 20], [-8, -8, 28], [24, -2, 24], [48, 10, 17]];
  for (const [dx, dy, r] of puffs) circle(ctx, x + dx * scale, y + dy * scale, r * scale, fill);
  rect(ctx, x - 48 * scale, y + 2 * scale, 104 * scale, 16 * scale, fill);
}

function paintBird(ctx, x, y, stroke, scale = 1) {
  ctx.strokeStyle = stroke; ctx.lineWidth = 2.6 * scale; ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - 11 * scale, y); ctx.quadraticCurveTo(x - 4 * scale, y - 7 * scale, x, y);
  ctx.quadraticCurveTo(x + 4 * scale, y - 7 * scale, x + 11 * scale, y);
  ctx.stroke();
}

function paintBackdrop(ctx, scene) {
  const rng = mulberry32(scene.seed * 13 + 5);
  // Distant ridge / dunes / rooftops silhouette.
  ctx.fillStyle = scene.hill;
  ctx.beginPath(); ctx.moveTo(0, G - 92);
  for (let x = 0; x <= PANEL_W; x += 60) {
    const peak = scene.backdrop === "alpine" ? 150 + rng() * 70 : 66 + rng() * 46;
    ctx.lineTo(x + 30, G - peak); ctx.lineTo(x + 60, G - 92 - rng() * 18);
  }
  ctx.lineTo(PANEL_W, G); ctx.lineTo(0, G); ctx.closePath(); ctx.fill();
  if (scene.backdrop === "alpine") {
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    for (let i = 0; i < 6; i++) {
      const x = 40 + i * 98 + rng() * 30, y = G - 196 - rng() * 40;
      poly(ctx, [[x - 18, y + 26], [x, y], [x + 18, y + 26], [x + 6, y + 18], [x, y + 26], [x - 7, y + 17]], "rgba(255,255,255,0.9)");
    }
  }
  if (scene.backdrop === "lighthouse") {
    // Tower on the right headland with a soft beam.
    rect(ctx, 548, G - 238, 30, 150, "#f4ecd8");
    rect(ctx, 548, G - 208, 30, 24, "#c93b3b"); rect(ctx, 548, G - 158, 30, 24, "#c93b3b");
    rect(ctx, 543, G - 256, 40, 20, "#33455c");
    circle(ctx, 563, G - 246, 8, "#ffe08a");
    poly(ctx, [[563, G - 246], [392, G - 300], [392, G - 196]], "rgba(255,224,138,0.16)");
  }
  if (scene.backdrop === "temple") {
    poly(ctx, [[452, G - 150], [520, G - 196], [588, G - 150]], "#5d4a68");
    rect(ctx, 472, G - 150, 96, 62, "#fbf0e0");
    poly(ctx, [[466, G - 104], [520, G - 134], [574, G - 104]], "#71586e");
  }
  if (scene.backdrop === "harbor" || scene.backdrop === "canal") {
    // Masts behind the houses.
    for (const mx of [96, 286, 470]) {
      line(ctx, mx, G - 96, mx, G - 218, "rgba(40,36,48,0.75)", 3);
      poly(ctx, [[mx, G - 214], [mx, G - 130], [mx + 34, G - 130]], "rgba(250,244,230,0.85)");
      poly(ctx, [[mx, G - 200], [mx, G - 136], [mx - 26, G - 136]], "rgba(240,220,200,0.8)");
    }
  }
  if (scene.backdrop === "market" || scene.backdrop === "fair") {
    // Bunting swags across the sky.
    for (let row = 0; row < 2; row++) {
      const y0 = 132 + row * 44;
      ctx.strokeStyle = "rgba(30,24,44,0.7)"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-6, y0);
      ctx.quadraticCurveTo(PANEL_W / 2, y0 + 52, PANEL_W + 6, y0); ctx.stroke();
      const cols = ["#ffcf56", "#e4572e", "#2a9d8f", "#c93b6e", "#f4e3c1"];
      for (let i = 0; i < 15; i++) {
        const t = (i + 0.5) / 15;
        const x = -6 + t * (PANEL_W + 12);
        const y = y0 + 2 * 52 * t * (1 - t) + 2;
        poly(ctx, [[x - 8, y], [x + 8, y], [x, y + 16]], cols[i % cols.length]);
      }
    }
  }
}

function paintGround(ctx, scene, layout, mutated) {
  rect(ctx, 0, G, PANEL_W, PANEL_H - G, scene.ground);
  // Water strip for wet scenes, cobbled path for the rest.
  if (["harbor", "canal", "lighthouse", "oasis"].includes(scene.backdrop)) {
    rect(ctx, 0, G + 58, PANEL_W, PANEL_H - G - 58, scene.water);
    const rng = mulberry32(scene.seed * 3);
    ctx.strokeStyle = "rgba(255,255,255,0.4)"; ctx.lineWidth = 2;
    for (let i = 0; i < 26; i++) {
      const x = rng() * PANEL_W, y = G + 68 + rng() * 34, w = 14 + rng() * 30;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.stroke();
    }
    // Little boat bobbing at the quay.
    const bx = 452, by = G + 74;
    poly(ctx, [[bx - 38, by], [bx + 38, by], [bx + 26, by + 16], [bx - 26, by + 16]], "#8e3b2e");
    line(ctx, bx, by, bx, by - 42, "#5c4030", 3);
    poly(ctx, [[bx, by - 42], [bx, by - 4], [bx + 26, by - 4]], "#f7ecd4");
    poly(ctx, [[bx, by - 36], [bx, by - 4], [bx - 20, by - 4]], "#e8a87c");
  } else {
    poly(ctx, [[236, PANEL_H], [300, G], [352, G], [452, PANEL_H]], "rgba(255,255,255,0.20)");
    const rng = mulberry32(scene.seed * 3);
    for (let i = 0; i < 40; i++) {
      circle(ctx, rng() * PANEL_W, G + 10 + rng() * 92, 2 + rng() * 3, "rgba(0,0,0,0.14)");
    }
  }
  // Flower bed — the "flowers" difference repaints every bloom.
  const fx = layout.flowers.x, fy = G + 34;
  const bloom = mutated.has("flowers") ? "#7a5fd0" : "#e4577a";
  const rng = mulberry32(scene.seed * 17);
  for (let i = 0; i < 16; i++) {
    const x = fx - 44 + rng() * 88, y = fy - 10 + rng() * 22;
    line(ctx, x, y + 8, x, y, "#3f7d4e", 2);
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      circle(ctx, x + Math.cos(a) * 4, y + Math.sin(a) * 4, 3.4, bloom);
    }
    circle(ctx, x, y, 2.6, "#ffd166");
  }
  // Crates and a barrel by the third house.
  const cx = layout.crates.x;
  rect(ctx, cx - 20, G - 30, 34, 30, "#a4713e");
  rect(ctx, cx - 14, G - 56, 28, 26, "#b9854c");
  line(ctx, cx - 20, G - 30, cx + 14, G, "rgba(70,44,20,0.6)", 2);
  line(ctx, cx + 14, G - 30, cx - 20, G, "rgba(70,44,20,0.6)", 2);
  rect(ctx, cx + 22, G - 36, 24, 36, "#7a4a2b");
  rect(ctx, cx + 22, G - 28, 24, 4, "#5c3820"); rect(ctx, cx + 22, G - 12, 24, 4, "#5c3820");
}

function paintHouse(ctx, scene, house, index, mutated) {
  const { x, w, h } = house;
  const top = G - h;
  rect(ctx, x, top, w, h, scene.walls[index]);
  rect(ctx, x, top, 7, h, "rgba(0,0,0,0.10)");
  // Timber beams.
  ctx.fillStyle = "rgba(92,64,40,0.35)";
  ctx.fillRect(x, top + h * 0.48, w, 5);
  ctx.fillRect(x + w / 2 - 2, top, 5, h);
  // Roof — the "roof" difference repaints the middle house.
  const roofSwap = scene.roofs[1].startsWith("#2a") ? "#c93b6e" : "#2a7a8e";
  const roofFill = index === 1 && mutated.has("roof") ? roofSwap : scene.roofs[index];
  poly(ctx, [[x - 12, top + 4], [x + w / 2, top - 52], [x + w + 12, top + 4]], roofFill);
  ctx.strokeStyle = "rgba(0,0,0,0.18)"; ctx.lineWidth = 2;
  for (let i = 1; i <= 3; i++) {
    const y = top + 4 - i * 13, inset = i * (w / 2 + 12) / 4;
    ctx.beginPath(); ctx.moveTo(x - 12 + inset, y); ctx.lineTo(x + w + 12 - inset, y); ctx.stroke();
  }
  // Chimney with smoke curls.
  rect(ctx, x + w - 34, top - 44, 16, 34, "#9a6a52");
  rect(ctx, x + w - 37, top - 48, 22, 7, "#7a4a2b");
  circle(ctx, x + w - 24, top - 58, 7, "rgba(255,255,255,0.55)");
  circle(ctx, x + w - 16, top - 72, 9, "rgba(255,255,255,0.4)");
  circle(ctx, x + w - 4, top - 88, 11, "rgba(255,255,255,0.28)");
  // Windows. House 1's upper-left is the "window" difference (lit vs dark).
  const win = (wx, wy, lit) => {
    rect(ctx, wx - 3, wy - 3, 30, 38, "#6e4a2f");
    rect(ctx, wx, wy, 24, 32, lit ? "#ffd98a" : "#3a4a63");
    if (lit) { circle(ctx, wx + 12, wy + 16, 13, "rgba(255,200,90,0.45)"); }
    line(ctx, wx + 12, wy, wx + 12, wy + 32, "#6e4a2f", 2.5);
    line(ctx, wx, wy + 16, wx + 24, wy + 16, "#6e4a2f", 2.5);
    rect(ctx, wx - 5, wy + 35, 34, 5, "#6e4a2f");
    circle(ctx, wx + 3, wy + 33, 3.5, "#e4577a"); circle(ctx, wx + 12, wy + 32, 3.5, "#f2a03d");
    circle(ctx, wx + 21, wy + 33, 3.5, "#e4577a");
  };
  const darkWindow = index === 0 && mutated.has("window");
  win(x + 20, top + 36, !darkWindow);
  win(x + w - 44, top + 36, index !== 2);
  if (h > 165) win(x + w / 2 - 12, top + 86, true);
  // Awning over house 1's shopfront — stripes swap for "awning".
  if (index === 0) {
    const ay = G - 104, aw = w - 16;
    const cols = mutated.has("awning") ? ["#2a9d8f", "#f7ecd4"] : ["#c93b3b", "#f7ecd4"];
    for (let i = 0; i < 8; i++) {
      const sx = x + 8 + (aw / 8) * i;
      poly(ctx, [[sx, ay], [sx + aw / 8, ay], [sx + aw / 8 - 3, ay + 20], [sx + 3, ay + 20]], cols[i % 2]);
    }
    rect(ctx, x + 14, G - 80, w - 28, 52, "#5c4632");
    rect(ctx, x + 18, G - 76, w - 36, 44, scene.night ? "#ffd98a" : "#bcd4de");
    // Goods silhouettes in the shop window.
    circle(ctx, x + 38, G - 48, 9, "#e4572e"); circle(ctx, x + 60, G - 44, 8, "#f2a03d");
    circle(ctx, x + 82, G - 48, 9, "#2a9d8f"); rect(ctx, x + 26, G - 38, w - 52, 4, "#6e4a2f");
  }
  // Door. House 3's is the "door" difference.
  const doorX = x + w / 2 - 17, doorY = G - 74;
  if (index !== 0) {
    const doorFill = index === 2 && mutated.has("door") ? "#2a7a8e" : ["#7a4a2b", "#8e3b46", "#5d7a3a"][index];
    ctx.fillStyle = doorFill;
    ctx.beginPath();
    ctx.moveTo(doorX, G); ctx.lineTo(doorX, doorY + 16);
    ctx.quadraticCurveTo(doorX + 17, doorY - 8, doorX + 34, doorY + 16);
    ctx.lineTo(doorX + 34, G); ctx.closePath(); ctx.fill();
    circle(ctx, doorX + 17, doorY + 22, 8, "#ffd98a");
    circle(ctx, doorX + 27, G - 36, 3.2, "#ffd166");
    rect(ctx, doorX - 6, G - 4, 46, 4, "rgba(0,0,0,0.22)");
  }
  // Roof flag on the middle house — colour and shape change for "flag".
  if (index === 1) {
    const fx = x + w / 2, fy = top - 52;
    line(ctx, fx, fy + 6, fx, fy - 34, "#4a3826", 3);
    if (mutated.has("flag")) {
      poly(ctx, [[fx, fy - 34], [fx + 34, fy - 26], [fx, fy - 16]], "#c93b6e");
      circle(ctx, fx + 12, fy - 25, 4, "#f7ecd4");
    } else {
      poly(ctx, [[fx, fy - 34], [fx + 34, fy - 26], [fx, fy - 16]], "#2a9d8f");
      poly(ctx, [[fx + 4, fy - 31], [fx + 16, fy - 26], [fx + 4, fy - 20]], "#f7ecd4");
    }
  }
}

function paintTree(ctx, scene, x, index, mutated) {
  const trunkH = 74;
  rect(ctx, x - 5, G - trunkH, 10, trunkH, "#6e4a2f");
  line(ctx, x, G - trunkH + 8, x - 22, G - trunkH - 18, "#6e4a2f", 5);
  line(ctx, x, G - trunkH + 4, x + 24, G - trunkH - 22, "#6e4a2f", 5);
  const rng = mulberry32(scene.seed + index * 101);
  const blobs = [[0, -120, 34], [-25, -97, 25], [25, -99, 26], [-12, -140, 24], [15, -138, 23]];
  for (const [dx, dy, r] of blobs) circle(ctx, x + dx, G + dy, r, scene.tree);
  for (const [dx, dy, r] of blobs) circle(ctx, x + dx - 8, G + dy - 9, r * 0.55, "rgba(255,255,255,0.13)");
  // Fruit on the second tree vanishes for the "fruit" difference.
  if (index === 1 && !mutated.has("fruit")) {
    for (let i = 0; i < 14; i++) {
      const a = rng() * Math.PI * 2, d = 14 + rng() * 30;
      circle(ctx, x + Math.cos(a) * d, G - 112 + Math.sin(a) * d * 0.8, 5, "#e4572e");
      circle(ctx, x + Math.cos(a) * d - 1.5, G - 114 + Math.sin(a) * d * 0.8, 1.8, "#ffd9a8");
    }
  }
  if (scene.weather === "snow") {
    circle(ctx, x - 10, G - 146, 20, "rgba(255,255,255,0.85)");
    circle(ctx, x + 16, G - 140, 15, "rgba(255,255,255,0.8)");
  }
}

function paintLamp(ctx, scene, x, index, mutated) {
  line(ctx, x, G, x, G - 104, "#2e3440", 5);
  line(ctx, x, G - 104, x + (index ? -16 : 16), G - 112, "#2e3440", 4);
  const lx = x + (index ? -20 : 20), ly = G - 118;
  const lit = !(index === 1 && mutated.has("lamp"));
  if (lit) {
    const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 52);
    glow.addColorStop(0, "rgba(255,209,102,0.75)"); glow.addColorStop(1, "rgba(255,209,102,0)");
    circle(ctx, lx, ly, 52, glow);
  }
  poly(ctx, [[lx - 11, ly - 8], [lx + 11, ly - 8], [lx + 7, ly + 14], [lx - 7, ly + 14]], lit ? "#ffd98a" : "#46586e");
  poly(ctx, [[lx - 13, ly - 8], [lx + 13, ly - 8], [lx, ly - 20]], "#2e3440");
  rect(ctx, lx - 8, ly + 14, 16, 4, "#2e3440");
  circle(ctx, x, G - 2, 9, "rgba(0,0,0,0.2)");
}

function paintPerson(ctx, x, variant, mutated) {
  const skin = ["#f2c49b", "#c98a5e"][variant];
  const coat = ["#c93b6e", "#2a7a8e"][variant];
  circle(ctx, x, G - 4, 15, "rgba(0,0,0,0.18)");
  // Legs and coat.
  rect(ctx, x - 9, G - 26, 7, 24, "#3a4050"); rect(ctx, x + 2, G - 26, 7, 24, "#3a4050");
  poly(ctx, [[x - 15, G - 22], [x - 11, G - 62], [x + 11, G - 62], [x + 15, G - 22]], coat);
  rect(ctx, x - 11, G - 62, 22, 7, "rgba(255,255,255,0.25)");
  // Arms: one waves, one carries a basket.
  if (variant === 0) {
    line(ctx, x + 11, G - 56, x + 26, G - 78, coat, 7);
    circle(ctx, x + 27, G - 79, 4.5, skin);
    line(ctx, x - 11, G - 56, x - 20, G - 34, coat, 7);
    poly(ctx, [[x - 32, G - 34], [x - 8, G - 34], [x - 12, G - 16], [x - 28, G - 16]], "#b9854c");
    circle(ctx, x - 24, G - 36, 5, "#e4572e"); circle(ctx, x - 15, G - 37, 5, "#f2a03d");
  } else {
    line(ctx, x - 11, G - 56, x - 22, G - 36, coat, 7);
    line(ctx, x + 11, G - 56, x + 22, G - 40, coat, 7);
    rect(ctx, x + 14, G - 42, 17, 13, "#7a4a2b");
    rect(ctx, x + 14, G - 42, 17, 4, "#ffd98a");
  }
  circle(ctx, x, G - 74, 13, skin);
  circle(ctx, x - 4.5, G - 75, 1.7, "#2e3440"); circle(ctx, x + 4.5, G - 75, 1.7, "#2e3440");
  ctx.strokeStyle = "#8e5a3a"; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.arc(x, G - 70, 5, 0.25, Math.PI - 0.25); ctx.stroke();
  circle(ctx, x - 9, G - 69, 3, "rgba(232,120,110,0.55)");
  circle(ctx, x + 9, G - 69, 3, "rgba(232,120,110,0.55)");
  // Hat — the first neighbour's is the "hat" difference.
  const hatFill = variant === 0 && mutated.has("hat") ? "#2a9d8f" : ["#f2a03d", "#5d4a68"][variant];
  if (variant === 0) {
    ctx.fillStyle = hatFill;
    ctx.beginPath(); ctx.arc(x, G - 82, 14, Math.PI, 0); ctx.fill();
    rect(ctx, x - 18, G - 84, 36, 5, hatFill);
    circle(ctx, x, G - 97, 5, "#f7ecd4");
  } else {
    rect(ctx, x - 12, G - 98, 24, 16, hatFill);
    rect(ctx, x - 16, G - 84, 32, 4.5, hatFill);
    rect(ctx, x - 12, G - 88, 24, 4, "#ffd166");
  }
  // Scarf.
  rect(ctx, x - 10, G - 64, 20, 6, variant ? "#ffd166" : "#f7ecd4");
  rect(ctx, x + 5, G - 60, 6, 16, variant ? "#ffd166" : "#f7ecd4");
}

function paintCat(ctx, x, mutated) {
  const y = G - 16;
  circle(ctx, x, G - 3, 20, "rgba(0,0,0,0.18)");
  // Tail curls up; body, head, ears.
  ctx.strokeStyle = "#e8913a"; ctx.lineWidth = 6; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x + 20, y + 4);
  ctx.quadraticCurveTo(x + 36, y - 6, x + 30, y - 24); ctx.stroke();
  ctx.fillStyle = "#f2a03d";
  ctx.beginPath(); ctx.ellipse(x, y, 24, 15, 0, 0, Math.PI * 2); ctx.fill();
  circle(ctx, x - 22, y - 10, 12, "#f2a03d");
  poly(ctx, [[x - 32, y - 16], [x - 30, y - 28], [x - 22, y - 19]], "#f2a03d");
  poly(ctx, [[x - 20, y - 20], [x - 13, y - 29], [x - 10, y - 17]], "#f2a03d");
  poly(ctx, [[x - 29, y - 19], [x - 28, y - 25], [x - 23, y - 19]], "#f6c8c8");
  // The "cat" difference: a big dark patch appears on its flank.
  if (mutated.has("cat")) {
    ctx.fillStyle = "#5d4a3a";
    ctx.beginPath(); ctx.ellipse(x + 4, y - 2, 13, 10, 0.3, 0, Math.PI * 2); ctx.fill();
    circle(ctx, x - 22, y - 14, 6, "#5d4a3a");
  } else {
    ctx.strokeStyle = "rgba(160,90,30,0.7)"; ctx.lineWidth = 3;
    for (const dx of [-6, 3, 12]) {
      ctx.beginPath(); ctx.moveTo(x + dx, y - 13); ctx.lineTo(x + dx + 3, y - 4); ctx.stroke();
    }
  }
  circle(ctx, x - 26, y - 11, 1.8, "#2e3440"); circle(ctx, x - 17, y - 11, 1.8, "#2e3440");
  poly(ctx, [[x - 23, y - 7], [x - 20, y - 7], [x - 21.5, y - 4.5]], "#c93b6e");
  rect(ctx, x - 16, y + 10, 8, 6, "#e8913a"); rect(ctx, x + 8, y + 10, 8, 6, "#e8913a");
  // Collar with bell.
  ctx.strokeStyle = "#c93b3b"; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.arc(x - 18, y - 2, 9, 0.4, 2.4); ctx.stroke();
  circle(ctx, x - 18, y + 7, 3.4, "#ffd166");
}

function paintSign(ctx, scene, x, mutated) {
  line(ctx, x, G, x, G - 112, "#5c4030", 6);
  rect(ctx, x - 30, G - 122, 60, 44, "#7a4a2b");
  rect(ctx, x - 26, G - 118, 52, 36, "#f7ecd4");
  // Symbol: a star becomes a crescent for the "sign" difference.
  const cx = x, cy = G - 100;
  if (mutated.has("sign")) {
    circle(ctx, cx, cy, 13, "#2a7a8e");
    circle(ctx, cx + 6, cy - 4, 11, "#f7ecd4");
  } else {
    ctx.fillStyle = "#e4572e";
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const r = i % 2 ? 6.5 : 15;
      const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  }
  rect(ctx, x - 18, G - 70, 36, 5, "#7a4a2b");
}

function paintWeather(ctx, scene, tick) {
  if (scene.weather === "none" || scene.weather === "stars") return;
  const rng = mulberry32(scene.seed * 23);
  for (let i = 0; i < 70; i++) {
    const baseX = rng() * PANEL_W, baseY = rng() * PANEL_H, sp = 0.5 + rng();
    const y = (baseY + tick * 0.06 * sp) % PANEL_H;
    const x = baseX + Math.sin(tick * 0.002 + i) * 8;
    if (scene.weather === "rain") line(ctx, x, y, x - 4, y + 13, "rgba(200,220,240,0.55)", 1.6);
    else if (scene.weather === "snow") circle(ctx, x, y, 1.8 + rng() * 2, "rgba(255,255,255,0.9)");
    else if (scene.weather === "leaves") {
      ctx.save(); ctx.translate(x, y); ctx.rotate(tick * 0.003 + i);
      ctx.fillStyle = ["#d97b2f", "#c93b3b", "#f2a03d"][i % 3];
      ctx.beginPath(); ctx.ellipse(0, 0, 6, 3.4, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    } else if (scene.weather === "petals") {
      ctx.save(); ctx.translate(x, y); ctx.rotate(tick * 0.002 + i * 1.7);
      ctx.fillStyle = "rgba(246,200,216,0.95)";
      ctx.beginPath(); ctx.ellipse(0, 0, 5.5, 3.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
  }
}

// Paint one whole panel at the current transform origin.
export function paintScene(ctx, scene, layout, mutated, tick = 0) {
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, PANEL_W, PANEL_H); ctx.clip();
  paintSky(ctx, scene, layout, mutated);
  paintBackdrop(ctx, scene);
  layout.houses.forEach((house, i) => paintHouse(ctx, scene, house, i, mutated));
  layout.trees.forEach((tree, i) => paintTree(ctx, scene, tree.x, i, mutated));
  paintGround(ctx, scene, layout, mutated);
  layout.lamps.forEach((lamp, i) => paintLamp(ctx, scene, lamp.x, i, mutated));
  paintSign(ctx, scene, layout.sign.x, mutated);
  paintPerson(ctx, layout.people[0].x, 0, mutated);
  paintPerson(ctx, layout.people[1].x, 1, mutated);
  paintCat(ctx, layout.cat.x, mutated);
  paintWeather(ctx, scene, tick);
  ctx.restore();
}
