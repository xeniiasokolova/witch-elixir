import { Container } from 'pixi.js';
import { settings } from '../settings';
import { Effects } from '../entities/Effects';
import { Flask } from '../entities/Flask';
import { Heroine } from '../entities/Heroine';
import { Pour } from '../entities/Pour';
import { Shadow } from '../entities/Shadow';
import { Wisp } from '../entities/Wisp';
import { flaskPlaces } from '../core/layout';
import { version } from '../core/version';
import { hintTaps } from '../game/hint';
import {
  CAPACITY,
  isComplete,
  isSolved,
  parseLevel,
  pour,
  pourSize,
  usefulMoves,
} from '../game/rules';
import { Hand } from '../ui/Hand';

// Seconds between the last move and the end of the game.
const END_DELAY = 0.5;

export class GameScene {
  view = new Container();
  state = 'ready';
  endTimer = 0;
  /** Seconds since the last tap and since the first one. */
  idleTime = 0;
  playTime = 0;
  finishTimer = 0;

  shadowLayer = new Container();
  /** The shadows of the flasks, in the same order. */
  shadows = [];
  flaskLayer = new Container();
  effects = new Effects();
  heroine = new Heroine(this.effects);
  hand = new Hand();

  /** The rules know the result of a move at once, the pours show it later. */
  content = [];
  flasks = [];
  pours = [];
  wisps = [];
  selected = null;
  /** Taps wait here while the flask they need is busy. */
  taps = [];

  /** onEnd is called once, after the final animation. */
  constructor(layout, onEnd) {
    this.layout = layout;
    this.onEnd = onEnd;
    this.view.addChild(this.shadowLayer, this.heroine.view, this.flaskLayer);
    this.view.addChild(this.effects.view, this.hand.view);
    this.loadLevel();
  }

  loadLevel() {
    this.content = parseLevel(settings.level);
    for (const flask of this.flasks) flask.destroy();
    this.flasks = this.content.map((colors) => new Flask(colors, this.effects));
    this.flaskLayer.addChild(...this.flasks.map((flask) => flask.view));
    for (const shadow of this.shadows) shadow.view.destroy();
    this.shadows = this.content.map(() => new Shadow());
    this.shadowLayer.addChild(...this.shadows.map((shadow) => shadow.view));
    this.selected = null;
    this.taps = [];
    this.arrange(this.layout);
    this.update(0);
  }

  /** Moves everything to its place, also after the screen is turned. */
  arrange(layout) {
    this.layout = layout;
    flaskPlaces(this.flasks.length, layout.rows).forEach((place, i) => {
      this.flasks[i].home = place;
    });
    this.heroine.home = layout.frog;
  }

  start() {
    if (this.state === 'ready') this.state = 'playing';
  }

  /** The whole place of the flask reacts to a tap, not only the glass. */
  tap({ x, y }) {
    if (this.state !== 'playing') return;
    this.idleTime = 0;
    this.hand.hide();
    const halfWidth = settings.layout.gap / 2;
    const index = this.flasks.findIndex(({ home }) => {
      const above = home.y - y;
      return Math.abs(x - home.x) < halfWidth && above > -20 && above < settings.flask.height + 22;
    });
    if (index >= 0) this.taps.push(index);
  }

  update(dt) {
    while (this.taps.length > 0 && !this.flasks[this.taps[0]].busy) {
      this.handleTap(this.taps.shift());
    }
    for (const item of this.pours) item.update(dt);
    for (const item of this.pours.filter(({ done }) => done)) item.stream.destroy();
    this.pours = this.pours.filter(({ done }) => !done);
    this.flasks.forEach((flask, i) => {
      if (!flask.cork && !flask.busy && isComplete(this.content[i])) this.closeFlask(flask);
      flask.update(dt);
      this.shadows[i].update(flask.home, settings.flask.bodyWidth, flask.view);
    });
    // The frog watches the flask that moves or is going to move.
    this.heroine.target = (this.pours[0]?.source ?? this.flasks[this.selected])?.view ?? null;
    this.updateWisps(dt);
    this.heroine.update(dt);
    this.effects.update(dt);
    this.updateHint(dt);
    this.checkEnd(dt);

    if (this.endTimer <= 0) return;
    this.endTimer -= dt;
    if (this.endTimer <= 0) this.onEnd(this.state);
  }

  /** The finished elixir is closed and its magic flies to the frog. */
  closeFlask(flask) {
    flask.close();
    const from = () => ({ x: flask.home.x, y: flask.home.y - settings.flask.height });
    const color = settings.elixirs[flask.topColor];
    this.wisps.push(new Wisp(from, () => this.heroine.center, color, this.effects));
  }

  updateWisps(dt) {
    for (const wisp of this.wisps) wisp.update(dt);
    const flying = this.wisps.filter(({ done }) => !done);
    if (flying.length === this.wisps.length) return;
    const last = this.wisps.find(({ done }) => done);
    this.wisps = flying;
    // Flasks that already have a cork, without those whose magic is still on its way.
    const ready = this.flasks.filter(({ cork }) => cork).length - flying.length;
    const total = this.content.join('').length / CAPACITY;
    this.heroine.receive(last.color, ready / total);
  }

  /** The hand helps at the start and when the player does not know what to do. */
  updateHint(dt) {
    this.hand.update(dt);
    if (this.hand.visible || this.pours.length > 0) return;
    const isWaiting = this.state === 'playing' && this.idleTime > settings.timing.hint;
    if (this.state !== 'ready' && !isWaiting) return;
    const middle = settings.flask.height * 0.45;
    const points = hintTaps(this.content, this.selected).map((index) => () => {
      const { x, y } = this.flasks[index].home;
      return { x, y: y - middle };
    });
    if (points.length > 0) this.hand.show(points);
  }

  handleTap(index) {
    const flask = this.flasks[index];
    if (this.selected === null) {
      if (this.content[index] === '' || isComplete(this.content[index])) flask.shake();
      else this.select(index);
      return;
    }
    if (this.selected === index) {
      this.select(null);
      return;
    }
    if (pourSize(this.content[this.selected], this.content[index]) === 0) flask.shake();
    else this.startPour(this.selected, index);
  }

  select(index) {
    if (this.selected !== null) this.flasks[this.selected].selected = false;
    this.selected = index;
    if (index !== null) this.flasks[index].selected = true;
  }

  startPour(from, to) {
    const size = pourSize(this.content[from], this.content[to]);
    this.content = pour(this.content, from, to);
    const source = this.flasks[from];
    const target = this.flasks[to];
    // The flask comes from its own side. From above or below it leans away from the edge.
    const distance = target.home.x - source.home.x || target.home.x - this.layout.rows.x;
    this.pours.push(new Pour(source, target, size, distance < 0 ? -1 : 1, this.effects));
    // The moving flask is drawn above the others.
    this.flaskLayer.addChild(source.view);
    this.selected = null;
  }

  /** The player wins, gets stuck or leaves the game alone. */
  checkEnd(dt) {
    if (this.state !== 'playing') return;
    this.playTime += dt;
    // Nothing ends while something is still moving.
    if (this.pours.length > 0 || this.wisps.length > 0) return;
    this.idleTime += dt;

    const { idle, gameTime } = settings.timing;
    if (isSolved(this.content)) this.finishTimer += dt;
    else if (usefulMoves(this.content).length === 0) this.finishTimer += dt;
    else if (this.idleTime > idle || this.playTime > gameTime) this.finish('lose');
    if (this.finishTimer > END_DELAY) this.finish(isSolved(this.content) ? 'win' : 'lose');
  }

  finish(result) {
    this.state = result;
    this.endTimer = result === 'win' ? version.delayWin : version.delayLose;
    this.hand.hide();
    this.select(null);
    if (result === 'win') this.heroine.breakSpell();
  }
}
