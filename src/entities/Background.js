import { Container, Graphics, Rectangle, Sprite, Texture } from 'pixi.js';
import { settings } from '../settings';
import { paintPicture } from '../utils/picture';
import { Effects } from './Effects';
import * as lab from './labPictures';

const BRICK = { width: 128, height: 62, gap: 8 };

/**
 * The laboratory. It is darker than the flasks, so they stay the brightest part.
 * Everything that never moves is drawn into one picture, because drawing the whole
 * screen from many parts in every frame was too slow for weak video cards.
 */
export class Background {
  view = new Container();
  /** The things that never move. The player sees only a picture of them. */
  still = new Container();
  picture = new Sprite();
  bricks = new Graphics();
  sign = new Graphics();
  effects = new Effects();
  time = 0;

  constructor(renderer) {
    this.renderer = renderer;
    const { colors } = settings.lab;
    const picture = (area, paint) => paintPicture(area, paint, colors);
    const light = (color, size) =>
      new Sprite({
        texture: this.effects.textures.glow,
        anchor: 0.5,
        tint: color,
        blendMode: 'screen',
        scale: size / 64,
      });

    this.wall = new Sprite(createWallTexture(colors));
    lab.drawSign(this.sign, colors.chalk);

    this.lantern = new Container();
    this.lanternLight = light(colors.lamp, 230);
    this.lanternLight.y = 180;
    this.lantern.addChild(picture(lab.LANTERN, lab.drawLantern), this.lanternLight);

    this.books = picture(lab.BOOKS, lab.drawBooks);
    this.still.addChild(this.wall, this.bricks, this.sign, this.books);

    // What glows and moves lies above the picture.
    this.candleLight = light(colors.lamp, 260);
    this.candleLight.position.copyFrom(lab.FLAME);
    this.flame = createFlame(colors);
    this.flame.position.copyFrom(lab.FLAME);
    this.overBooks = new Container();
    this.overBooks.addChild(this.candleLight, this.flame);

    this.view.addChild(this.picture, this.lantern, this.overBooks);
  }

  arrange({ scale, width, height, books, sign }) {
    this.wall.setSize(width, height);
    this.drawBricks(width, height);

    // On some screens there is no place for a thing.
    for (const [part, place] of [
      [this.books, books],
      [this.overBooks, books],
      [this.sign, sign],
    ]) {
      part.visible = place !== null;
      if (!place) continue;
      part.position.copyFrom(place);
      part.scale.set(place.scale);
    }
    this.lantern.position.set(width - 72, 0);
    this.lantern.scale.set(0.72);
    this.drawStill(width, height, scale);
  }

  /** Repeated after every change of the screen, so the picture always stays sharp. */
  drawStill(width, height, scale) {
    const old = this.picture.texture;
    this.picture.texture = this.renderer.generateTexture({
      target: this.still,
      frame: new Rectangle(0, 0, width, height),
      resolution: scale * this.renderer.resolution,
      antialias: true,
    });
    if (old !== Texture.EMPTY) old.destroy(true);
  }

  /** Only some of the bricks stand out, the rest of the wall is smooth. */
  drawBricks(width, height) {
    const { brick, brickLight } = settings.lab.colors;
    this.bricks.clear();
    const columns = Math.ceil(width / BRICK.width) + 1;
    const lines = Math.ceil(height / BRICK.height);
    for (let line = 0; line < lines; line++) {
      for (let column = 0; column < columns; column++) {
        // Looks random, but stays the same after a resize.
        const chance = Math.abs(Math.sin(line * 12.9898 + column * 78.233) * 43758.5453) % 1;
        if (chance > 0.42) continue;
        const x = (column - (line % 2) / 2) * BRICK.width;
        const y = line * BRICK.height;
        const [w, h] = [BRICK.width - BRICK.gap, BRICK.height - BRICK.gap];
        const alpha = 0.25 + chance;
        this.bricks
          .roundRect(x, y, w, h, 12)
          .fill({ color: brick, alpha })
          .roundRect(x + 10, y + 5, w - 20, 4, 2)
          .fill({ color: brickLight, alpha: alpha * 0.5 });
      }
    }
  }

  update(dt) {
    this.time += dt;
    // Several waves together look like an uneven flame.
    const flicker = Math.sin(this.time * 11) * 0.05 + Math.sin(this.time * 17.3) * 0.04;
    this.candleLight.alpha = 0.55 + flicker;
    this.lanternLight.alpha = 0.5 + flicker * 0.6;
    this.flame.scale.set(1 - flicker, 1 + flicker * 2.2);
    this.flame.rotation = Math.sin(this.time * 3.1) * 0.06;
    this.lantern.rotation = Math.sin(this.time * 0.9) * 0.035;
  }
}

/** Light in the middle, dark corners. A small picture is stretched over the screen. */
function createWallTexture({ wallLight, wall, wallDark }) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext('2d');
  const gradient = context.createRadialGradient(128, 118, 0, 128, 118, 185);
  gradient.addColorStop(0, wallLight);
  gradient.addColorStop(0.5, wall);
  gradient.addColorStop(1, wallDark);
  context.fillStyle = gradient;
  context.fillRect(0, 0, size, size);
  return Texture.from(canvas);
}

function createFlame({ lamp, lampLight }) {
  const shape = (graphics, size) =>
    graphics
      .moveTo(0, -46 * size)
      .bezierCurveTo(8 * size, -26 * size, 17 * size, -16 * size, 13 * size, -3 * size)
      .bezierCurveTo(9 * size, 8 * size, -9 * size, 8 * size, -13 * size, -3 * size)
      .bezierCurveTo(-17 * size, -16 * size, -5 * size, -24 * size, 0, -46 * size);
  const flame = new Graphics();
  shape(flame, 1).fill(lamp);
  shape(flame, 0.6).fill(lampLight);
  return flame;
}
