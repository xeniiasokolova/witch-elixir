import { network } from '#network';
import { Container, Graphics, Rectangle, Sprite } from 'pixi.js';
import { settings } from '../settings';
import { Cauldron } from '../entities/Cauldron';
import { Effects } from '../entities/Effects';
import { WINDOW, drawWindow } from '../entities/labPictures';
import { BUTTON, drawPlayButton } from '../ui/playButton';
import { paintPicture } from '../utils/picture';

const RAYS = { left: -620, top: -620, width: 1240, height: 1240, resolution: 0.5 };
const FADE_TIME = 0.35;
const MAX_SCALE = 1.5;

// Two ways to place the parts, 0 is the middle of the block. The larger one wins.
const TALL = {
  width: 540,
  height: 1213,
  logo: { x: 0, y: -432, width: 480 },
  cauldron: { x: 0, y: 291, scale: 0.95 },
  button: { x: 0, y: 386 },
};
const WIDE = {
  width: 1130,
  height: 715,
  logo: { x: 300, y: -125, width: 490 },
  cauldron: { x: -290, y: 325, scale: 1.02 },
  button: { x: 300, y: 185 },
};

/** Final scene in the same laboratory: the witch at the cauldron and a button. */
export class Packshot {
  view = new Container({ alpha: 0 });
  block = new Container();
  effects = new Effects();
  cauldron = new Cauldron(this.effects);
  time = 0;

  constructor(result, logoTexture, layout) {
    const { colors, lab } = settings;
    this.isWin = result === 'win';

    // Much larger than the game area, so it covers the screen in any orientation.
    const shade = new Graphics()
      .rect(-6000, -6000, 13000, 13000)
      .fill({ color: colors.overlay, alpha: 0.5 });

    this.rays = paintPicture(RAYS, drawRays, colors);
    this.rays.visible = this.isWin;
    this.window = paintPicture(WINDOW, drawWindow, lab.colors);
    if (this.isWin) this.cauldron.showSuccess();
    else this.cauldron.witch.isSad = true;

    this.logo = new Sprite({ texture: logoTexture, anchor: 0.5 });
    this.button = paintPicture(BUTTON, drawPlayButton, settings);
    this.button.hitArea = new Rectangle(BUTTON.left, BUTTON.top, BUTTON.width, BUTTON.height);
    this.button.eventMode = 'static';
    this.button.cursor = 'pointer';
    this.button.on('pointertap', () => network.openStore());

    this.block.addChild(this.rays, this.window, this.cauldron.view, this.effects.view);
    this.block.addChild(this.logo, this.button);
    this.view.addChild(shade, this.block);
    this.arrange(layout);
    // Protects the button from a tap that was meant for the game.
    this.view.interactiveChildren = false;
  }

  /** All parts keep their places, the whole block is fitted into the screen. */
  arrange({ width, height }) {
    this.block.position.set(width / 2, height / 2);
    const fit = (places) => Math.min(width / places.width, height / places.height);
    const places = fit(WIDE) > fit(TALL) ? WIDE : TALL;
    this.block.scale.set(Math.min(fit(places), MAX_SCALE));

    this.logo.position.copyFrom(places.logo);
    this.logo.scale.set(places.logo.width / this.logo.texture.width);
    this.button.position.copyFrom(places.button);
    const { cauldron } = places;
    this.cauldron.home = cauldron;
    // The witch asks for help: she looks at the button.
    this.cauldron.target = places.button;
    // The window and the light are behind her head.
    const middle = cauldron.y - cauldron.scale * 390;
    this.window.position.set(cauldron.x, middle + 130 * cauldron.scale * 1.5);
    this.window.scale.set(cauldron.scale * 1.5);
    this.rays.position.set(cauldron.x, middle);
  }

  update(dt) {
    this.time += dt;
    this.view.alpha = Math.min(1, this.time / FADE_TIME);
    this.view.interactiveChildren = this.time > FADE_TIME;
    this.rays.rotation += dt * 0.12;
    this.cauldron.update(dt);
    this.effects.update(dt);
    this.button.scale.set(1.04 + Math.sin(this.time * 5) * 0.035);
  }
}

/** Light behind the window that turns slowly. */
function drawRays(context, { complete }) {
  const count = 14;
  const radius = RAYS.width / 2;
  const light = context.createRadialGradient(0, 0, radius * 0.3, 0, 0, radius);
  light.addColorStop(0, `${complete}58`);
  light.addColorStop(1, `${complete}00`);
  context.fillStyle = light;
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    const half = Math.PI / count / 2;
    context.beginPath();
    context.moveTo(0, 0);
    context.arc(0, 0, radius, angle - half, angle + half);
    context.fill();
  }
}
