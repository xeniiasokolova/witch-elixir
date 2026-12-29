import { settings } from '../settings';
import { ease } from '../utils/math';

/** Magic of a finished elixir: it leaves the flask and flies to the cauldron. */
export class Wisp {
  time = 0;
  trailTimer = 0;

  /** from and to are functions, because the screen may be turned during the flight. */
  constructor(from, to, color, effects) {
    Object.assign(this, { from, to, color, effects });
  }

  get done() {
    return this.time >= settings.wisp.time;
  }

  update(dt) {
    this.time += dt;
    this.trailTimer += dt * settings.wisp.puffs;
    const share = ease(Math.min(1, this.time / settings.wisp.time));
    const from = this.from();
    const to = this.to();
    // A curve that starts upwards and swings to the side.
    const side = Math.sin(share * Math.PI) * (from.x > to.x ? 70 : -70);
    const x = from.x + (to.x - from.x) * share + side;
    const y = from.y + (to.y - from.y) * share;
    while (this.trailTimer > 1) {
      this.trailTimer -= 1;
      this.effects.trail(x, y, this.color);
    }
  }
}
