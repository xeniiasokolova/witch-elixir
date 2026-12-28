import { Texture } from 'pixi.js';
import { settings } from '../settings';
import { addEllipse, createCanvas, drawSpot, drawVolume } from '../utils/volume';
import { AREA, drawCrown } from './frogPictures';

export { AREA };

const SIDES = [-1, 1];
const FACE = { y: -132, width: 47, height: 43 };

let texture = null;

/** The princess has the size and the light of the frog and wears the same crown. */
export function getPrincessTexture() {
  texture ??= draw();
  return texture;
}

function draw() {
  const { canvas, context } = createCanvas(AREA);
  const colors = settings.princess.colors;
  drawBackHair(context, colors);
  drawDress(context, colors);
  drawFace(context, colors);
  drawFrontHair(context, colors);
  drawCrown(context, settings.frog.colors, -10);
  return Texture.from(canvas);
}

function hairOf({ hair, hairLight, hairShade }, depth) {
  return { color: hair, light: hairLight, shade: hairShade, depth };
}

function drawBackHair(context, colors) {
  const hair = new Path2D(
    'M0-192 C52-194 68-150 66-118 C66-92 80-78 72-52 C62-34 36-42 26-52 L-26-52 C-36-42-62-34-72-52 C-80-78-66-92-66-118 C-68-150-52-194 0-192Z',
  );
  drawVolume(context, AREA, hair, hairOf(colors, 26));
}

function drawDress(context, colors) {
  const { skin, skinLight, skinShade, dress, dressLight, dressShade, belt, white } = colors;
  const body = { color: skin, light: skinLight, shade: skinShade };
  const cloth = { color: dress, light: dressLight, shade: dressShade };

  const neck = new Path2D();
  neck.roundRect(-11, -100, 22, 26, 8);
  drawVolume(context, AREA, neck, { ...body, depth: 8 });

  const skirt = new Path2D(
    'M-25-62 C-40-40-74-26-84-8 Q-84 0-72 2 Q0 12 72 2 Q84 0 84-8 C74-26 40-40 25-62Z',
  );
  drawVolume(context, AREA, skirt, { ...cloth, depth: 24 });
  // Folds of the skirt.
  for (const [x, lean] of [
    [-34, -0.45],
    [0, 0],
    [34, 0.45],
  ]) {
    const fold = { x: x * 1.1, y: -20, radiusX: 5, radiusY: 24, angle: -lean };
    drawSpot(context, { ...fold, color: dressShade, alpha: 0.4 });
  }
  const top = new Path2D('M-27-84 Q0-74 27-84 L25-56 Q0-48-25-56Z');
  drawVolume(context, AREA, top, { ...cloth, depth: 12 });
  const ribbon = new Path2D('M-26-63 Q0-54 26-63 L27-55 Q0-45-27-55Z');
  drawVolume(context, AREA, ribbon, { color: belt, light: white, shade: dressShade, depth: 5 });

  // Arms are raised for joy: the hand, then the round sleeve over it.
  for (const side of SIDES) {
    const arm = new Path2D();
    arm.moveTo(side * 36, -84);
    arm.lineTo(side * 74, -112);
    arm.lineTo(side * 82, -101);
    arm.lineTo(side * 44, -70);
    arm.closePath();
    const hand = new Path2D();
    addEllipse(hand, side * 81, -110, 10, 10);
    drawVolume(context, AREA, arm, { ...body, depth: 7 });
    drawVolume(context, AREA, hand, { ...body, depth: 7 });
    const sleeve = new Path2D();
    addEllipse(sleeve, side * 40, -80, 18, 16);
    drawVolume(context, AREA, sleeve, { ...cloth, depth: 11 });
  }
}

function drawFace(context, { skin, skinLight, skinShade, cheek, dark, iris, white, mouth }) {
  const face = new Path2D();
  addEllipse(face, 0, FACE.y, FACE.width, FACE.height);
  drawVolume(context, AREA, face, { color: skin, light: skinLight, shade: skinShade, depth: 18 });

  for (const side of SIDES) {
    drawSpot(context, { x: side * 31, y: -114, radiusX: 12, radiusY: 8, color: cheek, alpha: 0.8 });
    const eye = new Path2D();
    addEllipse(eye, side * 19, -130, 9.5, 12.5);
    drawVolume(context, AREA, eye, { color: dark, light: dark, shade: iris, depth: 9 });
    const x = side * 19;
    drawSpot(context, { x: x - 3, y: -135, radiusX: 4.5, radiusY: 4.5, color: white });
    drawSpot(context, { x: x + 3, y: -125, radiusX: 2.5, radiusY: 2.5, color: white, alpha: 0.8 });
    // Eyelash at the outer side.
    context.strokeStyle = dark;
    context.lineWidth = 3.5;
    context.lineCap = 'round';
    context.stroke(new Path2D(`M${side * 14}-143 Q${side * 26}-145 ${side * 31}-137`));
  }
  drawSpot(context, { x: 0, y: -119, radiusX: 4, radiusY: 3, color: skinShade, alpha: 0.8 });
  const smile = new Path2D('M-13-110 Q0-106 13-110 Q10-97 0-97 Q-10-97-13-110Z');
  drawVolume(context, AREA, smile, { color: mouth, light: dark, shade: mouth, depth: 4 });
}

/** The fringe is parted in the middle and falls to both sides of the face. */
function drawFrontHair(context, colors) {
  // Shadow of the hair on the forehead.
  drawSpot(context, {
    x: 0,
    y: -160,
    radiusX: 46,
    radiusY: 13,
    color: colors.skinShade,
    alpha: 0.55,
  });
  const sides = [
    'M4-190 C-46-196-62-160-58-122 C-57-108-50-102-48-116 C-46-138-32-150-10-158 Q2-164 4-190Z',
    'M-4-190 C46-196 62-160 58-122 C57-108 50-102 48-116 C46-138 32-150 10-158 Q-2-164-4-190Z',
  ];
  for (const path of sides) drawVolume(context, AREA, new Path2D(path), hairOf(colors, 13));
  const shine = { x: -30, y: -172, radiusX: 14, radiusY: 5, angle: -0.6 };
  drawSpot(context, { ...shine, color: colors.white, alpha: 0.7 });
}
