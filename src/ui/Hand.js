import { Container, Graphics } from 'pixi.js';
import { settings } from '../settings';
import { clamp, ease, lerp } from '../utils/math';
import { paintPicture } from '../utils/picture';
import { drawVolume } from '../utils/volume';

// The origin is the tip of the finger.
const AREA = { left: -50, top: -20, width: 130, height: 150, resolution: 2 };
const MOVE_TIME = 0.5;
const TAP_TIME = 0.45;
// The hand stays for a moment after each tap, so it is clear which flask it was.
const REST_TIME = 0.25;

/** Shows once which flasks to tap, one after another. */
export class Hand {
  view = new Container();
  ring = new Graphics().circle(0, 0, 30).stroke({ color: settings.colors.text, width: 6 });
  /** Functions that return the points to tap, so a turned screen does not matter. */
  points = [];
  time = 0;

  constructor() {
    this.finger = paintPicture(AREA, drawHand, settings.colors);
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
    const step = MOVE_TIME + TAP_TIME + REST_TIME;
    const total = step * this.points.length;
    if (this.time >= total) {
      this.hide();
      return;
    }
    const index = Math.floor(this.time / step);
    const inStep = this.time - index * step;

    const to = this.points[index]();
    // The first point is reached from a place a little below it.
    const from = index > 0 ? this.points[index - 1]() : { x: to.x + 50, y: to.y + 80 };
    const near = ease(clamp(inStep / MOVE_TIME, 0, 1));
    // On the way to the next flask the hand goes up, so it does not point at others.
    const arc = index > 0 ? Math.sin(near * Math.PI) * 70 : 0;
    this.view.position.set(lerp(from.x, to.x, near), lerp(from.y, to.y, near) - arc);

    // The finger is pressed and released, a ring runs from the touched point.
    const tap = clamp((inStep - MOVE_TIME) / TAP_TIME, 0, 1);
    this.finger.scale.set(1 - Math.sin(tap * Math.PI) * 0.18);
    this.ring.visible = tap > 0 && tap < 1;
    this.ring.scale.set(0.4 + tap * 1.5);
    this.ring.alpha = 1 - tap;
    this.view.alpha = Math.min(1, this.time / 0.2, (total - this.time) / 0.2);
    this.view.visible = true;
  }
}

function drawHand(context, { glove, gloveShade, cuff, cuffShade, text, textOutline }) {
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
}
