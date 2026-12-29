import { addEllipse, drawSpot, drawVolume } from '../utils/volume';

// Areas of the pictures in game units. The origin of the window and of the things
// on the floor is the middle of the bottom, the lantern hangs from its origin.
export const WINDOW = { left: -170, top: -302, width: 340, height: 347, resolution: 2 };
export const CAULDRON = { left: -200, top: -330, width: 400, height: 350, resolution: 1.5 };
// The surface of the brew.
export const BREW = { y: -209 };
export const BOOKS = { left: -180, top: -330, width: 360, height: 350, resolution: 1.5 };
export const LANTERN = { left: -70, top: -20, width: 140, height: 270, resolution: 2 };

const SIDES = [-1, 1];

/** An open window with the night sky. It is behind the witch on the final screen. */
export function drawWindow(context, colors) {
  const { stone, stoneLight, stoneShade, skyTop, skyBottom, moon, star } = colors;
  const rock = { color: stone, light: stoneLight, shade: stoneShade };

  // Stones of the arch: two columns and a half of a circle.
  const stones = [];
  for (const side of SIDES) {
    for (let i = 0; i < 3; i++) stones.push(['column', side * 131, -45 - i * 45]);
  }
  for (const [, x, y] of stones) {
    const block = new Path2D();
    block.roundRect(x - 18, y, 36, 42, 8);
    drawVolume(context, WINDOW, block, { ...rock, depth: 9 });
  }
  const count = 9;
  for (let i = 0; i < count; i++) {
    const from = Math.PI + (i / count) * Math.PI + 0.015;
    const to = Math.PI + ((i + 1) / count) * Math.PI - 0.015;
    const block = new Path2D();
    block.arc(0, -138, i === 4 ? 157 : 149, from, to);
    block.arc(0, -138, 113, to, from, true);
    block.closePath();
    drawVolume(context, WINDOW, block, { ...rock, depth: 9 });
  }

  const sky = new Path2D();
  sky.arc(0, -138, 115, Math.PI, 0);
  sky.lineTo(115, 0);
  sky.lineTo(-115, 0);
  sky.closePath();
  context.save();
  context.clip(sky);
  const gradient = context.createLinearGradient(0, -250, 0, 0);
  gradient.addColorStop(0, skyTop);
  gradient.addColorStop(1, skyBottom);
  context.fillStyle = gradient;
  context.fillRect(-120, -260, 240, 270);
  // Moonlight falls from the corner.
  drawSpot(context, { x: 90, y: -215, radiusX: 120, radiusY: 110, color: moon, alpha: 0.3 });
  for (const [x, y, size] of [
    [-78, -170, 3],
    [-52, -214, 2.4],
    [-94, -118, 2],
    [-22, -236, 2.2],
    [18, -226, 1.8],
    [98, -134, 2.4],
    [-60, -140, 1.6],
    [66, -212, 3],
    [46, -238, 2],
    [92, -176, 2.2],
    [-104, -84, 1.8],
    [102, -92, 1.8],
  ]) {
    drawSpot(context, { x, y, radiusX: size * 2.6, radiusY: size * 2.6, color: star, alpha: 0.5 });
    drawSpot(context, { x, y, radiusX: size, radiusY: size, color: star });
  }
  // The thickness of the wall throws a shadow on the sky.
  context.shadowColor = stoneShade;
  context.shadowBlur = 22 * WINDOW.resolution;
  context.lineWidth = 6;
  context.strokeStyle = stoneShade;
  context.stroke(sky);
  context.restore();

  const sill = new Path2D();
  sill.roundRect(-160, -12, 320, 34, 10);
  drawVolume(context, WINDOW, sill, { ...rock, depth: 11 });
}

/** An iron pot, its brew is a separate picture. */
export function drawCauldron(context, colors) {
  const { iron, ironLight, ironShade } = colors;
  const metal = { color: iron, light: ironLight, shade: ironShade };
  drawSpot(context, { x: 0, y: 0, radiusX: 170, radiusY: 18, color: ironShade, alpha: 0.8 });
  for (const side of SIDES) {
    const leg = new Path2D();
    leg.roundRect(side * 88 - 17, -50, 34, 50, 14);
    drawVolume(context, CAULDRON, leg, { ...metal, depth: 11 });
    // Rings on both sides.
    const ring = new Path2D();
    ring.arc(side * 160, -128, 26, 0, Math.PI * 2);
    ring.arc(side * 160, -128, 15, 0, Math.PI * 2, true);
    drawVolume(context, CAULDRON, ring, { ...metal, depth: 6 });
  }
  const pot = new Path2D();
  addEllipse(pot, 0, -120, 160, 108);
  drawVolume(context, CAULDRON, pot, { ...metal, depth: 42 });
  const rim = new Path2D();
  addEllipse(rim, 0, -206, 142, 34);
  drawVolume(context, CAULDRON, rim, { ...metal, depth: 11 });
  // A reflection on the glaze.
  const shine = { x: -112, y: -138, radiusX: 9, radiusY: 34, angle: 0.35 };
  drawSpot(context, { ...shine, color: ironLight, alpha: 0.7 });
}

/** Shades of gray: the game gives the brew the color of the last elixir. */
export function drawBrew(context, { brewBase: brew, brewLight, brewShade }) {
  const liquid = new Path2D();
  addEllipse(liquid, 0, BREW.y, 122, 23);
  drawVolume(context, CAULDRON, liquid, {
    color: brew,
    light: brewShade,
    shade: brewLight,
    depth: 11,
  });
  for (const [x, y, size] of [
    [-62, -214, 17],
    [-30, -205, 11],
    [38, -216, 14],
    [70, -206, 20],
    [8, -203, 8],
  ]) {
    const bubble = new Path2D();
    addEllipse(bubble, x, y, size, size * 0.85);
    drawVolume(context, CAULDRON, bubble, {
      color: brew,
      light: brewLight,
      shade: brewShade,
      depth: size * 0.6,
    });
    const shine = { x: x - size * 0.35, y: y - size * 0.4, radiusX: size * 0.3 };
    drawSpot(context, { ...shine, radiusY: size * 0.2, color: brewLight });
  }
}

/** A pile of old books with a candle. The flame is a separate moving part. */
export function drawBooks(context, colors) {
  const { covers, page, pageShade, wax, waxLight, waxShade, gold } = colors;
  let y = 0;
  covers.forEach(({ color, light, shade, width, move }) => {
    const height = 54;
    const left = move - width / 2;
    // Pages are between two covers, the spine is on the left.
    const pages = new Path2D();
    pages.roundRect(left + 10, y - height + 8, width - 20, height - 16, 6);
    drawVolume(context, BOOKS, pages, { color: page, light: page, shade: pageShade, depth: 9 });
    context.strokeStyle = pageShade;
    context.lineWidth = 1.5;
    context.globalAlpha = 0.6;
    for (let line = 1; line < 4; line++) {
      context.beginPath();
      context.moveTo(left + 30, y - 12 - line * 9);
      context.lineTo(left + width - 13, y - 12 - line * 9);
      context.stroke();
    }
    context.globalAlpha = 1;
    const cover = new Path2D();
    cover.roundRect(left, y - 12, width, 12, 5);
    cover.roundRect(left, y - height, width, 12, 5);
    cover.roundRect(left, y - height, 34, height, [14, 4, 4, 14]);
    drawVolume(context, BOOKS, cover, { color, light, shade, depth: 7 });
    context.fillStyle = gold;
    context.globalAlpha = 0.75;
    context.fillRect(left + 7, y - height + 14, 22, 3.5);
    context.fillRect(left + 7, y - 18, 22, 3.5);
    context.globalAlpha = 1;
    y -= height;
  });

  const candle = new Path2D();
  candle.roundRect(-24, y - 92, 48, 94, [10, 10, 4, 4]);
  // Drops of wax run down the side.
  candle.roundRect(-31, y - 84, 14, 42, 7);
  candle.roundRect(18, y - 86, 14, 58, 7);
  candle.roundRect(-34, y - 8, 68, 10, 5);
  drawVolume(context, BOOKS, candle, { color: wax, light: waxLight, shade: waxShade, depth: 13 });
  context.strokeStyle = waxShade;
  context.lineWidth = 4;
  context.lineCap = 'round';
  context.stroke(new Path2D(`M0 ${y - 91} Q3 ${y - 98} 0 ${y - 104}`));
}

export const FLAME = { x: 0, y: -258 };

/** A lantern on a chain, its light is a separate part too. */
export function drawLantern(context, colors) {
  const { brass, brassLight, brassShade, lamp, lampLight } = colors;
  const metal = { color: brass, light: brassLight, shade: brassShade };
  context.strokeStyle = brassShade;
  context.lineWidth = 5;
  for (let y = -10; y < 100; y += 17) {
    context.beginPath();
    context.ellipse(0, y, y % 34 === 7 ? 5 : 3, 9, 0, 0, Math.PI * 2);
    context.stroke();
  }
  const glass = new Path2D('M-30 138 L30 138 L38 212 L-38 212Z');
  drawVolume(context, LANTERN, glass, {
    color: lamp,
    light: lampLight,
    shade: brass,
    depth: 16,
  });
  drawSpot(context, { x: 0, y: 182, radiusX: 24, radiusY: 32, color: lampLight });
  for (const path of [
    'M-32 136 L-26 136 L-33 214 L-40 214Z',
    'M32 136 L26 136 L33 214 L40 214Z',
    'M-3 136 L3 136 L3 214 L-3 214Z',
    'M0 100 Q12 104 14 114 L42 138 Q44 144 38 144 L-38 144 Q-44 144-42 138 L-14 114 Q-12 104 0 100Z',
    'M-44 208 L44 208 Q50 212 46 220 L34 230 Q0 236-34 230 L-46 220 Q-50 212-44 208Z',
  ]) {
    drawVolume(context, LANTERN, new Path2D(path), { ...metal, depth: 8 });
  }
}

/** The sign of the philosopher's stone, drawn with chalk on the wall. */
export function drawSign(graphics, color) {
  const line = { color, width: 5, cap: 'round', join: 'round', alpha: 0.5 };
  graphics
    .circle(0, 0, 96)
    .stroke(line)
    .poly([0, -96, 83, 48, -83, 48])
    .stroke(line)
    .rect(-31, -14, 62, 62)
    .stroke(line)
    .circle(0, 17, 31)
    .stroke(line);
}
