import { network } from '#network';
import { Container, Graphics, Rectangle, Sprite } from 'pixi.js';
import { settings } from '../settings';
import { createLabel } from '../ui/label';
import { sound } from '../core/sound';

const FADE_TIME = 0.35;
const BUTTON = { width: 440, height: 130 };

/** Final screen with the call to action, shown over the stopped game. */
export class Packshot {
  view = new Container({ alpha: 0 });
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

    this.view.addChild(shade, this.logo, this.message, this.button, this.replay);
    this.arrange(layout);
    // Protects the buttons from a tap that was meant for the game.
    this.view.interactiveChildren = false;
  }

  arrange({ width, packshot }) {
    const x = width / 2;
    this.logo.scale.set(packshot.logoWidth / this.logo.texture.width);
    this.logo.position.set(x, packshot.logo);
    this.message.position.set(x, packshot.message);
    this.button.position.set(x, packshot.button);
    this.replay.position.set(x, packshot.replay);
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
