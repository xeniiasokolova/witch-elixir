import { Container, Graphics } from 'pixi.js';
import { settings } from '../settings';
import { sound } from '../core/sound';
import { clamp } from '../utils/math';
import { flaskProfile, profileToPolygon } from '../utils/flaskShape';
import { surfaceLevel } from '../utils/liquid';
import { Cork } from './Cork';
import { Liquid } from './Liquid';

const SHAKE_TIME = 0.45;

export class Flask {
  view = new Container();
  liquid = new Liquid();
  glass = new Graphics();
  cork = null;
  /** Its own place, the middle of the bottom. */
  home = { x: 0, y: 0 };
  /** Takes part in a pour, taps on it have to wait. */
  busy = false;
  selected = false;
  /** Position and tilt while a pour moves the flask, null in its own place. */
  pose = null;
  lift = 0;
  shakeTime = 0;
  /** Tilt of the surface that swings and calms down like a spring. */
  slosh = 0;
  sloshSpeed = 0;
  /** While the liquid flows over the lip, the surface must not swing. */
  steady = false;
  lastX = null;
  lastSpeed = 0;
  vaporTimer = Math.random();
  /** The flask is being filled, so there is more vapor. */
  filling = false;

  constructor(content, effects) {
    this.effects = effects;
    /** Neighbor layers of the same color are one layer with a larger volume. */
    this.layers = [];
    for (const color of content) this.addVolume(color, 1);
    this.view.addChild(createBack(), this.liquid.view, this.glass);
    drawGlass(this.glass, settings.colors.glass);
  }

  get volume() {
    return this.layers.reduce((sum, layer) => sum + layer.volume, 0);
  }

  get topColor() {
    return this.layers[this.layers.length - 1]?.color;
  }

  get angle() {
    return this.pose?.angle ?? 0;
  }

  /** Height of the surface above the bottom while the flask stands straight. */
  get surfaceHeight() {
    return this.volume > 0 ? surfaceLevel(this.volume, 0) : settings.flask.wall;
  }

  addVolume(color, volume) {
    if (this.topColor === color) this.layers[this.layers.length - 1].volume += volume;
    else this.layers.push({ color, volume });
  }

  removeVolume(color, volume) {
    // The layer may be gone already, its tiny rest must not be taken from the next one.
    if (this.topColor !== color) return;
    const top = this.layers[this.layers.length - 1];
    top.volume -= volume;
    if (top.volume < 0.001) this.layers.pop();
  }

  /** The stream falls behind the glass of the flask. */
  addStream(stream) {
    this.view.addChildAt(stream, this.view.getChildIndex(this.liquid.view));
  }

  shake() {
    this.shakeTime = SHAKE_TIME;
    this.liquid.excite(0.5);
  }

  push(speed) {
    this.sloshSpeed += speed;
  }

  /** Four layers of one color: the flask gets a cork and is not used any more. */
  close() {
    this.cork = new Cork();
    this.view.addChildAt(this.cork.view, this.view.getChildIndex(this.glass));
    drawGlass(this.glass, settings.colors.complete);
  }

  update(dt) {
    const { liftHeight, liftSpeed } = settings.flask;
    const target = this.selected ? liftHeight : 0;
    this.lift += (target - this.lift) * (1 - Math.exp(-liftSpeed * dt));

    this.shakeTime = Math.max(0, this.shakeTime - dt);
    const strength = this.shakeTime / SHAKE_TIME;
    const shake = Math.sin(this.shakeTime * 38) * strength * 9;

    const { x, y } = this.pose ?? { x: this.home.x, y: this.home.y - this.lift };
    this.view.position.set(x + shake, y);
    this.view.rotation = this.angle;
    this.updateSlosh(dt, this.view.x);
    this.liquid.update(dt, this.layers, this.angle + this.slosh);
    this.updateCork(dt);
    this.updateVapor(dt);
  }

  updateCork(dt) {
    if (!this.cork) return;
    const wasLanded = this.cork.landed;
    this.cork.update(dt);
    if (this.cork.landed === wasLanded) return;
    const { complete, text } = settings.colors;
    const color = settings.elixirs[this.topColor];
    const y = this.view.y - settings.flask.height;
    sound.play('cork');
    this.effects.sparks(this.view.x, y, [complete, text, color]);
    this.push(1);
  }

  /** A sudden move of the flask pushes the liquid to the opposite side. */
  updateSlosh(dt, x) {
    const { stiffness, damping, inertia, limit } = settings.slosh;
    if (dt > 0) {
      const speed = this.lastX === null ? 0 : (x - this.lastX) / dt;
      this.sloshSpeed += (speed - this.lastSpeed) * inertia;
      this.lastSpeed = speed;
    }
    this.lastX = x;
    if (this.steady) {
      // Calms down smoothly before the liquid starts to flow.
      this.slosh *= Math.exp(-20 * dt);
      this.sloshSpeed = 0;
      return;
    }
    this.sloshSpeed -= (this.slosh * stiffness + this.sloshSpeed * damping) * dt;
    this.slosh = clamp(this.slosh + this.sloshSpeed * dt, -limit, limit);
    // A swing that nobody can see any more ends, then the liquid needs no calculations.
    if (Math.abs(this.slosh) < 0.0005 && Math.abs(this.sloshSpeed) < 0.005) {
      this.slosh = 0;
      this.sloshSpeed = 0;
    }
    this.liquid.excite(Math.abs(this.sloshSpeed) * 0.35);
  }

  updateVapor(dt) {
    // The cork keeps the vapor inside, and a tilted flask gives none.
    if (this.layers.length === 0 || this.cork || Math.abs(this.angle) > 0.1) return;
    const { calm, active, alpha } = settings.vapor;
    this.vaporTimer += dt * (this.filling ? active : calm);
    while (this.vaporTimer > 1) {
      this.vaporTimer -= 1;
      this.effects.flaskVapor(this, settings.elixirs[this.topColor], alpha);
    }
  }
}

/** Hides the flasks behind this one while it moves. */
function createBack() {
  return new Graphics()
    .poly(profileToPolygon(flaskProfile()))
    .fill({ color: settings.colors.flaskInside, alpha: 0.88 });
}

function drawGlass(graphics, color) {
  const { height, neckWidth, bodyWidth, neckHeight, shoulder } = settings.flask;
  const outline = profileToPolygon(flaskProfile());
  // The neck is open, so the line starts and ends at its corners.
  graphics.clear().poly(outline, false).stroke({ color, width: 6, alpha: 0.85, join: 'round' });
  graphics
    .roundRect(-neckWidth / 2 - 8, -height - 6, 14, 14, 6)
    .roundRect(neckWidth / 2 - 6, -height - 6, 14, 14, 6)
    .fill(color);
  // Light on the left wall and a short reflection on the right one.
  const top = -height + neckHeight + shoulder;
  graphics
    .roundRect(-bodyWidth / 2 + 14, top + 6, 11, 92, 6)
    .fill({ color: '#ffffff', alpha: 0.38 })
    .roundRect(-bodyWidth / 2 + 14, top + 106, 11, 14, 6)
    .fill({ color: '#ffffff', alpha: 0.3 })
    .roundRect(bodyWidth / 2 - 21, top + 60, 6, 56, 3)
    .fill({ color: '#ffffff', alpha: 0.18 });
}
