import { Texture } from 'pixi.js';
import { settings } from '../settings';
import { addEllipse, createCanvas, drawSpot, drawVolume } from '../utils/volume';

// The frog is 250 wide. The origin is the middle of the bottom, y goes down.
export const AREA = { left: -140, top: -250, width: 280, height: 270, resolution: 2 };
const EYE = { x: 54, y: -170, radius: 25, bump: 36 };
const HEAD = { y: -120, width: 100, height: 60 };
const SIDES = [-1, 1];

let textures = null;

/** The parts of the frog. They are drawn once and used again after a replay. */
export function getFrogTextures() {
  textures ??= {
    body: draw(drawBody),
    head: draw(drawHead),
    eyes: draw(drawEyes),
    pupils: draw(drawPupils),
    lids: draw(drawLids),
    closed: draw(drawClosedEyes),
    laughing: draw(drawLaughingEyes),
    // Mouths from sad to happy.
    sad: draw((context, colors) => drawLine(context, colors, 'M-27-90 Q0-111 27-90')),
    calm: draw((context, colors) => drawLine(context, colors, 'M-19-98 Q0-95 19-98')),
    smile: draw((context, colors) => drawLine(context, colors, 'M-32-107 Q0-78 32-107')),
    open: draw(drawOpenMouth),
  };
  return textures;
}

function draw(paint) {
  const { canvas, context } = createCanvas(AREA);
  paint(context, settings.frog.colors);
  return Texture.from(canvas);
}

function skinOf(colors, depth) {
  const { skin, skinLight, skinShade } = colors;
  return { color: skin, light: skinLight, shade: skinShade, depth };
}

function drawBody(context, colors) {
  const legs = new Path2D();
  for (const side of SIDES) {
    addEllipse(legs, side * 70, -40, 36, 37);
    addEllipse(legs, side * 84, -11, 35, 12);
  }
  drawVolume(context, AREA, legs, { ...skinOf(colors, 26), color: colors.skinDark });

  const trunk = new Path2D();
  addEllipse(trunk, 0, -62, 64, 60);
  drawVolume(context, AREA, trunk, skinOf(colors, 30));

  const belly = new Path2D();
  addEllipse(belly, 0, -50, 42, 44);
  const { belly: color, bellyShade, white } = colors;
  drawVolume(context, AREA, belly, { color, light: white, shade: bellyShade, depth: 18 });

  // Shadow of the head.
  context.globalCompositeOperation = 'source-atop';
  drawSpot(context, { x: 0, y: -84, radiusX: 92, radiusY: 40, color: colors.shadow, alpha: 0.85 });
  context.globalCompositeOperation = 'source-over';

  for (const side of SIDES) {
    const arm = new Path2D();
    arm.roundRect(side * 40 - 12, -74, 24, 68, 12);
    for (const toe of [-13, 0, 13]) addEllipse(arm, side * 41 + toe, -7, 9, 8);
    drawVolume(context, AREA, arm, skinOf(colors, 14));
  }
}

function drawHead(context, colors) {
  const head = new Path2D();
  addEllipse(head, 0, HEAD.y, HEAD.width, HEAD.height);
  for (const side of SIDES) addEllipse(head, side * EYE.x, EYE.y, EYE.bump, EYE.bump);
  drawVolume(context, AREA, head, skinOf(colors, 40));

  context.globalCompositeOperation = 'source-atop';
  // The lighter muzzle.
  const { muzzle, cheek, white, shadow, skinLight } = colors;
  drawSpot(context, { x: 0, y: -100, radiusX: 88, radiusY: 36, color: muzzle, alpha: 0.75 });
  for (const side of SIDES) {
    // The eyelids are round too.
    const x = side * EYE.x;
    drawSpot(context, {
      x: x - 6,
      y: -188,
      radiusX: 26,
      radiusY: 16,
      color: skinLight,
      alpha: 0.7,
    });
    drawSpot(context, {
      x: side * 72,
      y: -108,
      radiusX: 21,
      radiusY: 14,
      color: cheek,
      alpha: 0.85,
    });
    drawSpot(context, { x: side * 9, y: -132, radiusX: 4.5, radiusY: 5.5, color: shadow });
  }
  // Glossy reflections, the same light as on the glass of the flasks.
  for (const spot of [
    { x: -66, y: -197, radiusX: 11, radiusY: 5, angle: -0.6 },
    { x: 41, y: -198, radiusX: 10, radiusY: 4.5, angle: -0.5 },
    { x: -86, y: -137, radiusX: 6, radiusY: 15, angle: 0.5 },
  ]) {
    drawSpot(context, { ...spot, color: white, alpha: 0.85 });
  }
  context.globalCompositeOperation = 'source-over';
  drawCrown(context, colors);
}

/** The princess wears it too, a little higher. */
export function drawCrown(context, colors, move = 0) {
  const { crown, crownLight, crownShade, gem, gemShade, white } = colors;
  const gold = { color: crown, light: crownLight, shade: crownShade };
  const points = new Path2D(
    'M-28-172 L-35-212 L-16-196 L0-224 L16-196 L35-212 L28-172 Q0-164-28-172Z',
  );
  // Moving the area up moves everything painted in it down and the other way round.
  const area = { ...AREA, top: AREA.top - move };
  drawVolume(context, area, points, { ...gold, depth: 12 });
  const band = new Path2D('M-30-182 Q0-174 30-182 L28-171 Q0-163-28-171Z');
  drawVolume(context, area, band, { ...gold, depth: 5 });

  for (const [x, y, radius] of [
    [-35, -213, 6],
    [0, -225, 7],
    [35, -213, 6],
    [0, -188, 6],
  ]) {
    const ball = new Path2D();
    addEllipse(ball, x, y, radius, radius);
    drawVolume(context, area, ball, { color: gem, light: white, shade: gemShade, depth: 5 });
    const spot = { x: x - 2, y: y - 2 + move, radiusX: 2.5, radiusY: 2 };
    drawSpot(context, { ...spot, color: white, alpha: 0.9 });
  }
}

function drawEyes(context, { white, eyeShade }) {
  const eyes = new Path2D();
  for (const side of SIDES) addEllipse(eyes, side * EYE.x, EYE.y, EYE.radius, EYE.radius);
  drawVolume(context, AREA, eyes, { color: white, light: white, shade: eyeShade, depth: 11 });
}

function drawPupils(context, { dark, iris, white }) {
  for (const side of SIDES) {
    const x = side * EYE.x;
    const y = EYE.y + 3;
    const ball = new Path2D();
    addEllipse(ball, x, y, 15, 15);
    drawVolume(context, AREA, ball, { color: dark, light: dark, shade: iris, depth: 10 });
    drawSpot(context, { x: x - 5, y: y - 6, radiusX: 6.5, radiusY: 6.5, color: white });
    drawSpot(context, { x: x + 5, y: y + 6, radiusX: 3.5, radiusY: 3.5, color: white, alpha: 0.8 });
  }
}

/** Heavy eyelids go down to the outer sides. */
function drawLids(context, colors) {
  for (const side of SIDES) {
    const x = side * EYE.x;
    const lid = new Path2D();
    const radius = EYE.radius + 2;
    // The part of the circle above the line from the inner side to the outer one.
    const [from, to] = side > 0 ? [-2.15, -0.1] : [Math.PI + 0.1, Math.PI + 2.15];
    lid.arc(x, EYE.y, radius, from, to);
    lid.closePath();
    // The lid throws a shadow on the eye.
    context.save();
    context.shadowColor = colors.shadow;
    context.shadowBlur = 8;
    context.shadowOffsetY = 5;
    context.fillStyle = colors.skin;
    context.fill(lid);
    context.restore();
    drawVolume(context, AREA, lid, skinOf(colors, 7));
  }
}

function drawClosedEyes(context, colors) {
  for (const side of SIDES) drawClosedEye(context, colors, side * EYE.x, EYE.y + 4, 14);
}

function drawLaughingEyes(context, colors) {
  for (const side of SIDES) drawClosedEye(context, colors, side * EYE.x, EYE.y + 8, -27);
}

function drawOpenMouth(context, { mouth, mouthShade, tongue, tongueLight }) {
  const open = new Path2D('M-36-114 Q0-105 36-114 Q31-76 0-76 Q-31-76-36-114Z');
  // The light and the shade are swapped, so the mouth looks deep.
  drawVolume(context, AREA, open, { color: mouth, light: mouthShade, shade: mouth, depth: 12 });
  context.save();
  context.clip(open);
  const tip = new Path2D();
  addEllipse(tip, 0, -78, 19, 12);
  drawVolume(context, AREA, tip, { color: tongue, light: tongueLight, shade: mouth, depth: 8 });
  context.restore();
}

function drawClosedEye(context, colors, x, y, bend) {
  drawLine(context, colors, `M${x - 18} ${y} Q${x} ${y + bend} ${x + 18} ${y}`);
}

/** A dark line with a light edge below, as if it was pressed into the skin. */
function drawLine(context, { dark, skinLight }, path) {
  const line = new Path2D(path);
  context.lineCap = 'round';
  context.save();
  context.translate(0, 3);
  context.globalAlpha = 0.6;
  context.strokeStyle = skinLight;
  context.lineWidth = 5;
  context.stroke(line);
  context.restore();
  context.strokeStyle = dark;
  context.lineWidth = 6;
  context.stroke(line);
}
