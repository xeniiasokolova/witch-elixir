import { Color, Container, Graphics, Sprite } from 'pixi.js';
import { settings } from '../settings';
import { sound } from '../core/sound';
import { lerp } from '../utils/math';
import { paintPicture } from '../utils/picture';
import { BREW, CAULDRON, drawBrew, drawCauldron } from './labPictures';
import { Witch } from './Witch';

// Seconds of trembling before the final magic.
const CHARGE_TIME = 0.8;
// The witch behind the cauldron: her waist and size in the units of the cauldron.
const WITCH = { y: -262, scale: 1.1 };
// The circle that the stick draws in the brew.
const STIR = { x: 56, y: 9 };

/**
 * The cauldron and the witch who stirs it. She waits for the elixirs: the magic of every
 * finished flask flies into the brew, changes its color and makes it boil stronger.
 */
export class Cauldron {
  view = new Container();
  witch = new Witch();
  /** The middle of the bottom and the scale. */
  home = { x: 0, y: 0, scale: 1 };
  /** The flask she looks at or null. */
  target = null;
  /** Share of the finished elixirs that are already in the brew, from 0 to 1. */
  progress = 0;
  flash = 0;
  angle = 0;
  sparkTimer = 0;
  steamTimer = 0;
  /** Seconds since the final magic has started, null before that. */
  chargeTime = null;

  constructor(effects) {
    this.effects = effects;
    const { colors } = settings.lab;
    const glow = () =>
      new Sprite({ texture: effects.textures.glow, anchor: 0.5, blendMode: 'screen' });
    this.halo = glow();
    this.halo.position.set(0, -330);
    this.light = glow();
    this.light.position.set(0, BREW.y);
    this.light.scale.set(5.2, 2.6);
    this.brew = paintPicture(CAULDRON, drawBrew, colors);
    this.ripple = new Graphics()
      .ellipse(0, 0, 24, 6)
      .stroke({ color: '#ffffff', width: 3, alpha: 0.75 });
    this.color = new Color(colors.brew).toRgbArray();
    this.nextColor = this.color;

    for (const part of [this.witch.view, this.witch.hands]) {
      part.y = WITCH.y;
      part.scale.set(WITCH.scale);
    }
    const pot = paintPicture(CAULDRON, drawCauldron, colors);
    this.view.addChild(this.halo, this.witch.view, pot, this.brew, this.ripple);
    this.view.addChild(this.witch.hands, this.light);
  }

  /** The middle of the brew, wisps fly to it. */
  get center() {
    return this.toScreen(0, BREW.y);
  }

  toScreen(x, y) {
    const { home } = this;
    return { x: home.x + x * home.scale, y: home.y + y * home.scale };
  }

  receive(color, progress) {
    this.progress = progress;
    this.flash = 1;
    this.nextColor = new Color(color).toRgbArray();
    this.witch.progress = progress;
    this.witch.cheer(1.1);
    this.playReceive();
    const { x, y } = this.center;
    this.effects.sparks(x, y, [color, '#ffffff'], 18);
    for (let i = 0; i < 6; i++) this.effects.splash(x, y, color);
  }

  /** The brew boils louder and the magic sounds higher every time. */
  playReceive() {
    const { brew, magicNotes } = settings.sound;
    const index = Math.round(this.progress * magicNotes.length) - 1;
    const note = magicNotes[Math.max(0, index)];
    sound.play('splash');
    sound.play('magic', { rate: 2 ** (note / 12) });
    sound.loop('brew', lerp(brew.calm, brew.active, this.progress));
  }

  /** All elixirs are in the brew: the cauldron trembles and then the magic works. */
  startMagic() {
    this.chargeTime = 0;
  }

  /** The success at once, for the final screen. */
  showSuccess() {
    this.progress = 1;
    this.nextColor = new Color(settings.colors.complete).toRgbArray();
    this.witch.rejoice();
  }

  update(dt) {
    this.flash = Math.max(0, this.flash - dt * 1.6);
    const { home } = this;
    this.view.position.set(home.x, home.y);
    this.view.scale.set(home.scale);
    this.updateWitch(dt);
    if (this.chargeTime !== null) this.updateMagic(dt);
    this.updateBrew(dt);
  }

  updateWitch(dt) {
    if (this.witch.isStirring) this.angle += dt * (1.9 + this.progress * 1.2);
    const x = Math.cos(this.angle) * STIR.x;
    const y = BREW.y + Math.sin(this.angle) * STIR.y;
    this.ripple.position.set(x, y);
    // From the units of the cauldron to the units of the witch.
    const toWitch = (point) => ({
      x: point.x / WITCH.scale,
      y: (point.y - WITCH.y) / WITCH.scale,
    });
    // Without a flask to watch she looks at the brew.
    let look = { x: x * 0.6, y: BREW.y };
    if (this.target) {
      const { home, target } = this;
      look = { x: (target.x - home.x) / home.scale, y: (target.y - home.y) / home.scale };
    }
    this.witch.update(dt, toWitch({ x, y }), toWitch(look));
  }

  updateMagic(dt) {
    const before = this.chargeTime;
    this.chargeTime += dt;
    if (this.chargeTime < CHARGE_TIME) {
      const share = this.chargeTime / CHARGE_TIME;
      this.view.x += Math.sin(this.chargeTime * 60) * 5 * share;
      this.flash = share;
      return;
    }
    if (before >= CHARGE_TIME) return;
    this.flash = 1.8;
    this.showSuccess();
    sound.play('win');
    sound.play('laugh', { delay: 0.9 });
    this.effects.burst(this.center.x, this.center.y, Object.values(settings.elixirs));
  }

  updateBrew(dt) {
    const share = 1 - Math.exp(-4 * dt);
    this.color = this.color.map((value, i) => value + (this.nextColor[i] - value) * share);
    const { glow, sparks, steam } = settings.cauldron;
    this.brew.tint = this.color;
    this.light.tint = this.color;
    this.halo.tint = this.color;
    this.light.alpha = Math.min(1, 0.4 + this.progress * 0.2 + this.flash * 0.5);
    this.halo.alpha = Math.min(1, this.progress * glow + this.flash * 0.6);
    this.halo.scale.set(6.5 + this.flash);

    this.steamTimer += dt * (steam.calm + (steam.active - steam.calm) * this.progress);
    while (this.steamTimer > 1) {
      this.steamTimer -= 1;
      // More steam at the sides, so it does not hide the witch.
      const side = Math.random() < 0.5 ? -1 : 1;
      const { x, y } = this.toScreen(side * (55 + Math.random() * 60), BREW.y);
      this.effects.vapor(x, y, this.color, steam.alpha);
    }
    this.sparkTimer += dt * this.progress * sparks;
    while (this.sparkTimer > 1) {
      this.sparkTimer -= 1;
      const { x, y } = this.center;
      this.effects.twinkle(x, y, 120 * this.home.scale, settings.colors.complete);
    }
  }
}
