import { Container, Graphics, Texture } from 'pixi.js';
import { settings } from '../settings';
import { clamp, ease, lerp } from '../utils/math';
import { createPicture } from '../utils/picture';
import { createCanvas, drawVolume } from '../utils/volume';

// The origin is the tip of the finger.
const AREA = { left: -50, top: -20, width: 130, height: 150, resolution: 2 };
const MOVE_TIME = 0.45;
const TAP_TIME = 0.4;
const PAUSE = 0.7;

let texture = null;

/** Shows which flasks to tap, one after another, again and again. */
export class Hand {
  view = new Container();
  ring = new Graphics().circle(0, 0, 30).stroke({ color: settings.colors.text, width: 6 });
  /** Functions that return the points to tap, so a turned screen does not matter. */
  points = [];
  time = 0;

  constructor() {
    texture ??= drawHand();
    this.finger = createPicture(texture, AREA);
    this.finger.rotation = -0.35;
    this.view.addChild(this.ring, this.finger);
    this.hide();
  }

  get visible() {
    return this.points.length > 0;
  }

  show(points) {
    this.points = points;
    this.time = 0;
    this.update(0);
  }

  hide() {
    this.points = [];
    this.view.visible = false;
  }

  update(dt) {
    if (!this.visible) return;
    this.time += dt;
    const step = MOVE_TIME + TAP_TIME;
    const total = step * this.points.length + PAUSE;
    const time = this.time % total;
    const index = Math.min(this.points.length - 1, Math.floor(time / step));
    const inStep = time - index * step;

    const to = this.points[index]();
    // The first point is reached from a place a little below it.
    const from = index > 0 ? this.points[index - 1]() : { x: to.x + 50, y: to.y + 80 };
    const near = ease(clamp(inStep / MOVE_TIME, 0, 1));
    this.view.position.set(lerp(from.x, to.x, near), lerp(from.y, to.y, near));

    // The finger is pressed and released, a ring runs from the touched point.
    const tap = clamp((inStep - MOVE_TIME) / TAP_TIME, 0, 1);
    this.finger.scale.set(1 - Math.sin(tap * Math.PI) * 0.16);
    this.ring.visible = tap > 0 && tap < 1;
    this.ring.scale.set(0.3 + tap);
    this.ring.alpha = 1 - tap;
    this.view.alpha = Math.min(1, time / 0.2, (total - time) / 0.25);
    this.view.visible = true;
  }
}

function drawHand() {
  const { canvas, context } = createCanvas(AREA);
  const { glove, gloveShade, cuff, cuffShade, text, textOutline } = settings.colors;
  const hand = new Path2D();
  // The finger that points, three bent ones, the palm and the thumb.
  hand.roundRect(-10, 0, 21, 70, 10.5);
  hand.roundRect(9, 32, 20, 40, 10);
  hand.roundRect(26, 36, 19, 38, 9.5);
  hand.roundRect(42, 42, 17, 36, 8.5);
  hand.roundRect(-10, 48, 69, 48, 20);
  hand.moveTo(-6, 84);
  hand.quadraticCurveTo(-34, 62, -31, 52);
  hand.quadraticCurveTo(-26, 42, -14, 54);
  hand.lineTo(4, 70);
  hand.closePath();
  const sleeve = new Path2D();
  sleeve.roundRect(-4, 92, 58, 22, 8);

  context.strokeStyle = textOutline;
  context.lineWidth = 7;
  context.lineJoin = 'round';
  context.stroke(hand);
  context.stroke(sleeve);
  drawVolume(context, AREA, hand, { color: glove, light: text, shade: gloveShade, depth: 13 });
  drawVolume(context, AREA, sleeve, { color: cuff, light: text, shade: cuffShade, depth: 8 });
  // Lines between the bent fingers.
  context.strokeStyle = gloveShade;
  context.lineWidth = 3;
  context.lineCap = 'round';
  for (const [x, y] of [
    [10, 46],
    [27, 48],
    [43, 52],
  ]) {
    context.beginPath();
    context.moveTo(x, y);
    context.lineTo(x, y + 22);
    context.stroke();
  }
  return Texture.from(canvas);
}
