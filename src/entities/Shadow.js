import { Graphics } from 'pixi.js';
import { settings } from '../settings';

/** A soft shadow below a flask or the frog. It fades when the owner goes away. */
export class Shadow {
  constructor() {
    this.view = new Graphics();
    for (let i = 1; i <= 6; i++) {
      const size = 1.2 - i * 0.12;
      this.view
        .ellipse(0, 0, 100 * size, 13 * size)
        .fill({ color: settings.colors.shadow, alpha: 0.13 });
    }
  }

  /** home is the place of the shadow, width and view belong to what throws it. */
  update(home, width, view) {
    this.view.position.copyFrom(home);
    this.view.scale.x = width / 200;
    const distance = Math.hypot(view.x - home.x, view.y - home.y);
    this.view.alpha = Math.max(0, 1 - distance / 110);
  }
}
