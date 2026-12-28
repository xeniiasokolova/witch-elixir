import { Container, Sprite } from 'pixi.js';
import { settings } from '../settings';
import { Frog } from './Frog';
import { Princess } from './Princess';
import { Shadow } from './Shadow';

// Seconds of trembling before the spell is broken.
const CHARGE_TIME = 0.8;

/**
 * The frog that turns into the princess. She also shows the progress: every finished
 * elixir makes the light around her brighter and her mood better.
 */
export class Heroine {
  view = new Container();
  frog = new Frog();
  princess = new Princess();
  shadow = new Shadow();
  /** Place of the bottom and the width. */
  home = { x: 0, y: 0, size: 250 };
  /** The point the frog looks at or null. */
  target = null;
  /** Share of the finished elixirs that have reached her, from 0 to 1. */
  progress = 0;
  flash = 0;
  flashColor = '#ffffff';
  sparkTimer = 0;
  /** Seconds since the spell started to break, null before that. */
  spellTime = null;

  constructor(effects) {
    this.effects = effects;
    this.glow = new Sprite({ texture: effects.textures.glow, anchor: 0.5, blendMode: 'screen' });
    this.princess.view.visible = false;
    this.view.addChild(this.shadow.view, this.glow, this.frog.view, this.princess.view);
  }

  /** The middle of her face, wisps fly to it. */
  get center() {
    return { x: this.home.x, y: this.home.y - this.home.size * 0.45 };
  }

  receive(color, progress) {
    this.progress = progress;
    this.flash = 1;
    this.flashColor = color;
    this.frog.progress = progress;
    this.frog.cheer(1.1);
    this.effects.sparks(this.center.x, this.center.y, [color, '#ffffff'], 14);
  }

  breakSpell() {
    this.spellTime = 0;
  }

  update(dt) {
    this.flash = Math.max(0, this.flash - dt * 1.6);
    this.frog.home = this.home;
    this.frog.target = this.target;
    this.princess.home = this.home;
    this.frog.update(dt);
    this.princess.update(dt);
    if (this.spellTime !== null) this.updateSpell(dt);
    this.updateLight(dt);
    const visible = this.princess.view.visible ? this.princess : this.frog;
    this.shadow.update(this.home, this.home.size, visible.view);
  }

  updateSpell(dt) {
    const before = this.spellTime;
    this.spellTime += dt;
    if (this.spellTime < CHARGE_TIME) {
      const share = this.spellTime / CHARGE_TIME;
      this.frog.view.x += Math.sin(this.spellTime * 60) * 5 * share;
      this.flash = share;
      this.flashColor = settings.colors.complete;
      return;
    }
    if (before >= CHARGE_TIME) return;
    this.flash = 1.8;
    this.frog.view.visible = false;
    this.princess.appear();
    this.effects.burst(this.center.x, this.center.y, Object.values(settings.elixirs));
  }

  /** The light behind her and the sparks around grow with the progress. */
  updateLight(dt) {
    const { complete } = settings.colors;
    const { glow, sparks } = settings.heroine;
    const { x, y } = this.center;
    this.glow.position.set(x, y);
    this.glow.tint = this.flash > 0.05 ? this.flashColor : complete;
    this.glow.alpha = Math.min(1, this.progress * glow + this.flash * 0.7);
    this.glow.scale.set((this.home.size / 128) * (1.7 + this.flash * 0.5));

    this.sparkTimer += dt * this.progress * sparks;
    while (this.sparkTimer > 1) {
      this.sparkTimer -= 1;
      this.effects.twinkle(x, this.home.y, this.home.size / 2, complete);
    }
  }
}
