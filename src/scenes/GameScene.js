import { Container } from 'pixi.js';
import { settings } from '../settings';
import { Cauldron } from '../entities/Cauldron';
import { Effects } from '../entities/Effects';
import { Flask } from '../entities/Flask';
import { Pour } from '../entities/Pour';
import { Shadow } from '../entities/Shadow';
import { Wisp } from '../entities/Wisp';
import { flaskPlaces } from '../core/layout';
import { sound } from '../core/sound';
import { version } from '../core/version';
import { Adviser } from '../game/hint';
import { CAPACITY, isComplete, isSolved, parseLevel, pour, pourSize } from '../game/rules';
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
  /** Seconds before the hand appears, the first time at once. */
  hintTimer = 0;
  finishTimer = 0;

  shadowLayer = new Container();
  flaskLayer = new Container();
  effects = new Effects();
  cauldron = new Cauldron(this.effects);
  hand = new Hand();

  /** The rules know the result of a move at once, the pours show it later. */
  content = parseLevel(settings.level);
  adviser = new Adviser(this.content);
  flasks = this.content.map((colors) => new Flask(colors, this.effects));
  /** The shadows of the flasks, in the same order. */
  shadows = this.content.map(() => new Shadow());
  pours = [];
  wisps = [];
  selected = null;
  /** Taps wait here while the flask they need is busy. */
  taps = [];

  /** onEnd is called once, after the final animation. */
  constructor(layout, onEnd) {
    this.onEnd = onEnd;
    this.view.addChild(this.shadowLayer, this.cauldron.view, this.flaskLayer);
    this.view.addChild(this.effects.view, this.hand.view);
    this.flaskLayer.addChild(...this.flasks.map((flask) => flask.view));
    this.shadowLayer.addChild(...this.shadows.map((shadow) => shadow.view));
    this.arrange(layout);
    this.update(0);
  }

  /** Moves everything to its place, also after the screen is turned. */
  arrange(layout) {
    this.layout = layout;
    flaskPlaces(this.flasks.length, layout.rows).forEach((place, i) => {
      this.flasks[i].home = place;
    });
    this.cauldron.home = layout.cauldron;
  }

  start() {
    if (this.state !== 'ready') return;
    this.state = 'playing';
    sound.loop('music', settings.sound.music);
    sound.loop('brew', settings.sound.brew.calm);
  }

  /** The whole place of the flask reacts to a tap, not only the glass. */
  tap({ x, y }) {
    if (this.state !== 'playing') return;
    this.idleTime = 0;
    this.hintTimer = settings.timing.hint;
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
    // The witch watches the flask that moves or is going to move.
    this.cauldron.target = (this.pours[0]?.source ?? this.flasks[this.selected])?.view ?? null;
    this.updateWisps(dt);
    this.cauldron.update(dt);
    this.effects.update(dt);
    this.adviser.update();
    this.updateHint(dt);
    this.checkEnd(dt);

    if (this.endTimer <= 0) return;
    this.endTimer -= dt;
    if (this.endTimer <= 0) this.onEnd(this.state);
  }

  /** The finished elixir is closed and its magic flies to the cauldron. */
  closeFlask(flask) {
    flask.close();
    const from = () => ({ x: flask.home.x, y: flask.home.y - settings.flask.height });
    const color = settings.elixirs[flask.topColor];
    this.wisps.push(new Wisp(from, () => this.cauldron.center, color, this.effects));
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
    this.cauldron.receive(last.color, ready / total);
  }

  /**
   * The hand shows the next move once: right after the start and then
   * every few seconds, until the player taps.
   */
  updateHint(dt) {
    this.hand.update(dt);
    const isWaiting = this.state === 'ready' || this.state === 'playing';
    if (!isWaiting || this.hand.visible || this.pours.length > 0) return;
    this.hintTimer -= dt;
    // While the adviser is still thinking, the hand waits.
    if (this.hintTimer > 0 || !this.adviser.moves) return;
    this.hintTimer = settings.timing.hint;
    const middle = settings.flask.height * 0.45;
    const points = this.adviser.taps(this.selected).map((index) => () => {
      const { x, y } = this.flasks[index].home;
      return { x, y: y - middle };
    });
    if (points.length > 0) this.hand.show(points);
  }

  handleTap(index) {
    if (this.selected === null) {
      this.trySelect(index);
      return;
    }
    if (this.selected === index) {
      // The same touch of glass, but lower.
      sound.play('take', { rate: 0.8 });
      this.select(null);
      return;
    }
    // If the elixirs do not match, the player probably wants to take this flask instead.
    if (pourSize(this.content[this.selected], this.content[index]) === 0) this.trySelect(index);
    else this.startPour(this.selected, index);
  }

  /** Empty and finished flasks cannot be taken. */
  trySelect(index) {
    if (this.content[index] === '' || isComplete(this.content[index])) {
      sound.play('wrong');
      this.flasks[index].shake();
    } else {
      sound.play('take');
      this.select(index);
    }
  }

  select(index) {
    if (this.selected !== null) this.flasks[this.selected].selected = false;
    this.selected = index;
    if (index !== null) this.flasks[index].selected = true;
  }

  startPour(from, to) {
    const size = pourSize(this.content[from], this.content[to]);
    this.content = pour(this.content, from, to);
    this.adviser = new Adviser(this.content);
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
    if (isSolved(this.content) || this.adviser.isStuck) this.finishTimer += dt;
    else if (this.idleTime > idle || this.playTime > gameTime) this.finish('lose');
    if (this.finishTimer > END_DELAY) this.finish(isSolved(this.content) ? 'win' : 'lose');
  }

  finish(result) {
    this.state = result;
    this.endTimer = result === 'win' ? version.delayWin : version.delayLose;
    this.hand.hide();
    this.select(null);
    sound.stopLoop('music');
    if (result === 'win') this.cauldron.startMagic();
    else sound.play('lose');
  }
}
