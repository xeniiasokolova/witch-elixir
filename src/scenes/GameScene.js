import { Container, Graphics } from 'pixi.js';
import { settings } from '../settings';
import { flaskPlaces } from '../core/layout';
import { version } from '../core/version';

const FLASK_COUNT = 6;
// Drawn far beyond the area, so shelves reach the edges of any screen.
const FAR = 6000;

export class GameScene {
  view = new Container();
  state = 'ready';
  endTimer = 0;

  shelves = new Graphics();
  // Simple shapes stand in for the flasks and the frog.
  frog = new Graphics().circle(0, 0, 90).fill(settings.colors.frog);
  flasks = Array.from({ length: FLASK_COUNT }, () => createFlask());

  /** onEnd is called once, after the final animation. */
  constructor(layout, onEnd) {
    this.onEnd = onEnd;
    this.view.addChild(this.shelves, this.frog, ...this.flasks);
    this.arrange(layout);
  }

  /** Moves everything to its place, also after the screen is turned. */
  arrange(layout) {
    this.frog.position.copyFrom(layout.frog);
    flaskPlaces(this.flasks.length, layout.shelves).forEach((place, i) => {
      this.flasks[i].position.copyFrom(place);
    });

    const { shelf, shelfEdge } = settings.colors;
    this.shelves.clear();
    for (const y of layout.shelves.y) {
      this.shelves.rect(-FAR, y, FAR * 2, 18).fill(shelf);
      this.shelves.rect(-FAR, y + 18, FAR * 2, 8).fill(shelfEdge);
    }
  }

  start() {
    if (this.state === 'ready') this.state = 'playing';
  }

  finish(result) {
    this.state = result;
    this.endTimer = result === 'win' ? version.delayWin : version.delayLose;
  }

  update(dt) {
    if (this.endTimer <= 0) return;
    this.endTimer -= dt;
    if (this.endTimer <= 0) this.onEnd(this.state);
  }
}

function createFlask() {
  const { width, height } = settings.flask;
  return new Graphics()
    .roundRect(-width / 2, -height, width, height, width / 2)
    .fill({ color: settings.colors.glass, alpha: 0.18 })
    .stroke({ color: settings.colors.glass, width: 6, alpha: 0.8 });
}
