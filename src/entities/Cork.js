import { Texture } from 'pixi.js';
import { settings } from '../settings';
import { createPicture } from '../utils/picture';
import { createCanvas, drawSpot, drawVolume } from '../utils/volume';

const DROP_TIME = 0.28;
const DROP_HEIGHT = 150;
const AREA = { left: -60, top: -60, width: 120, height: 110, resolution: 2 };
// Small holes of the cork: x, y and size.
const HOLES = [
  [-22, -14, 3],
  [-6, -6, 2.2],
  [9, -17, 2.6],
  [24, -8, 3],
  [16, -2, 1.8],
  [-15, 14, 2.4],
  [4, 20, 2.8],
  [17, 12, 2],
];

let texture = null;

/** Falls into the neck of a finished flask and bounces a little. */
export class Cork {
  time = 0;

  constructor() {
    texture ??= drawCork();
    this.view = createPicture(texture, AREA);
    this.update(0);
  }

  get landed() {
    return this.time >= DROP_TIME;
  }

  update(dt) {
    this.time += dt;
    const fall = Math.min(1, this.time / DROP_TIME);
    const bounceTime = Math.max(0, this.time - DROP_TIME);
    const bounce = Math.abs(Math.sin(bounceTime * 16)) * Math.exp(-bounceTime * 9) * 16;
    this.view.y = -settings.flask.height - DROP_HEIGHT * (1 - fall * fall) - bounce;
    this.view.alpha = Math.min(1, fall * 3);
  }
}

/** The origin is the middle of the neck edge: the plug is below it, the cap is above. */
function drawCork() {
  const { canvas, context } = createCanvas(AREA);
  const { cork: color, corkLight: light, corkShade: shade, corkTop, text } = settings.colors;
  const half = settings.flask.neckWidth / 2 - settings.flask.wall;
  const wide = half + 7;

  const plug = new Path2D();
  plug.moveTo(-half, -4);
  plug.lineTo(half, -4);
  plug.lineTo(half - 4, 28);
  plug.quadraticCurveTo(0, 38, 4 - half, 28);
  plug.closePath();
  drawVolume(context, AREA, plug, { color, light, shade, depth: 13 });
  // Shadow of the cap.
  context.globalCompositeOperation = 'source-atop';
  drawSpot(context, { x: 0, y: 2, radiusX: wide + 8, radiusY: 13, color: shade });
  context.globalCompositeOperation = 'source-over';

  // The cap is a short cylinder: a round side and a light oval on top.
  const cap = new Path2D();
  cap.moveTo(-wide, -30);
  cap.lineTo(-wide, -4);
  cap.quadraticCurveTo(-wide, 2, 6 - wide, 3);
  cap.quadraticCurveTo(0, 11, wide - 6, 3);
  cap.quadraticCurveTo(wide, 2, wide, -4);
  cap.lineTo(wide, -30);
  cap.ellipse(0, -30, wide, 9, 0, 0, Math.PI, true);
  drawVolume(context, AREA, cap, { color, light, shade, depth: 15 });
  for (const [x, y, size] of HOLES) {
    const hole = { x, y, radiusX: size * 1.5, radiusY: size };
    drawSpot(context, { ...hole, y: y + 1.5, color: light, alpha: 0.6 });
    drawSpot(context, { ...hole, color: shade, alpha: 0.9 });
  }
  const top = new Path2D();
  top.ellipse(0, -30, wide - 1, 8, 0, 0, Math.PI * 2);
  drawVolume(context, AREA, top, { color: corkTop, light, shade: color, depth: 5 });

  // The same reflection as on the glass.
  const shine = { x: -wide + 11, y: -12, radiusX: 4, radiusY: 12 };
  drawSpot(context, { ...shine, color: text, alpha: 0.75 });
  return Texture.from(canvas);
}
