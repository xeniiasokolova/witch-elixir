import { network } from '#network';
import { Container, Graphics, Rectangle, Sprite } from 'pixi.js';
import { settings } from '../settings';
import { createLabel } from '../ui/label';
import { sound } from '../core/sound';

const FADE_TIME = 0.35;
const BUTTON = { width: 440, height: 130 };
// Vertical places in the block, 0 is its middle.
const PLACES = { logo: -270, message: -35, button: 135, replay: 300 };
const BLOCK = { width: 560, height: 860, logoWidth: 480, maxScale: 1.15 };

/** Final screen with the call to action, shown over the stopped game. */
export class Packshot {
  view = new Container({ alpha: 0 });
  block = new Container();
  button = new Container();
  time = 0;

  constructor(result, logoTexture, layout, onReplay) {
    const { colors, texts } = settings;

    // Much larger than the game area, so it covers the screen in any orientation.
    const shade = new Graphics()
      .rect(-6000, -6000, 13000, 13000)
      .fill({ color: colors.overlay, alpha: 0.78 });

    this.logo = new Sprite({ texture: logoTexture, anchor: 0.5 });
    this.message = createLabel(texts[result], 60);

    const { width, height } = BUTTON;
    const shape = new Graphics()
      .roundRect(-width / 2, -height / 2 + 10, width, height, 36)
      .fill(colors.ctaButtonEdge)
      .roundRect(-width / 2, -height / 2, width, height, 36)
      .fill(colors.ctaButton);
    this.button.addChild(shape, createLabel(texts.cta, 64));
    this.makeTappable(this.button, () => network.openStore());

    this.replay = createLabel(texts.replay, 46);
    // A larger touch area than the text itself.
    this.replay.hitArea = new Rectangle(-160, -55, 320, 110);
    this.makeTappable(this.replay, onReplay);

    this.logo.scale.set(BLOCK.logoWidth / logoTexture.width);
    for (const name of Object.keys(PLACES)) this[name].y = PLACES[name];
    this.block.addChild(this.logo, this.message, this.button, this.replay);
    this.view.addChild(shade, this.block);
    this.arrange(layout);
    // Protects the buttons from a tap that was meant for the game.
    this.view.interactiveChildren = false;
  }

  /** All parts keep their places, the whole block is fitted into the screen. */
  arrange({ width, height }) {
    this.block.position.set(width / 2, height / 2);
    const fit = Math.min(width / BLOCK.width, height / BLOCK.height);
    this.block.scale.set(Math.min(fit, BLOCK.maxScale));
  }

  update(dt) {
    this.time += dt;
    this.view.alpha = Math.min(1, this.time / FADE_TIME);
    this.view.interactiveChildren = this.time > FADE_TIME;
    this.button.scale.set(1 + Math.sin(this.time * 5) * 0.04);
  }

  makeTappable(target, onTap) {
    target.eventMode = 'static';
    target.cursor = 'pointer';
    target.on('pointertap', () => {
      sound.play('click');
      onTap();
    });
  }
}
