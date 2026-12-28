import { Container } from 'pixi.js';
import { createPicture } from '../utils/picture';
import { AREA, getFrogTextures } from './frogPictures';

const HOP_TIME = 0.5;
const BLINK_TIME = 0.13;
// How far the pupils move from the middle of the eye.
const LOOK = { x: 6, y: 5 };

/** The enchanted princess. She is sad, but every finished elixir cheers her up. */
export class Frog {
  view = new Container();
  head = new Container();
  /** Place of the bottom and the width. */
  home = { x: 0, y: 0, size: 250 };
  /** The point she looks at, null is straight ahead. */
  target = null;
  look = { x: 0, y: 0 };
  time = 0;
  happyTime = 0;
  hopTime = 0;
  nextBlink = 2;
  /** From 0 to 1, the frog gets happier with it. */
  progress = 0;

  constructor() {
    const textures = getFrogTextures();
    const part = (name) => createPicture(textures[name], AREA);
    this.eyes = new Container();
    this.pupils = new Container();
    this.pupils.addChild(part('pupils'));
    this.eyes.addChild(part('eyes'), this.pupils);
    this.lids = part('lids');
    this.closed = part('closed');
    this.laughing = part('laughing');
    this.mouths = {
      sad: part('sad'),
      calm: part('calm'),
      smile: part('smile'),
      open: part('open'),
    };
    this.head.addChild(part('head'), this.eyes, this.lids, this.closed, this.laughing);
    this.head.addChild(...Object.values(this.mouths));
    this.view.addChild(part('body'), this.head);
  }

  cheer(seconds) {
    this.happyTime = seconds;
    this.hopTime = HOP_TIME;
  }

  update(dt) {
    this.time += dt;
    this.happyTime = Math.max(0, this.happyTime - dt);
    this.hopTime = Math.max(0, this.hopTime - dt);
    if (this.time > this.nextBlink + BLINK_TIME) {
      this.nextBlink = this.time + 1.5 + Math.random() * 3;
    }

    this.updateFace();
    this.updateLook(dt);

    // Breathing, and a stretch with a squeeze during the hop.
    const hop = this.hopTime > 0 ? Math.sin((1 - this.hopTime / HOP_TIME) * Math.PI) : 0;
    const breath = Math.sin(this.time * 2.4);
    const size = this.home.size / 250;
    this.view.scale.set(
      size * (1 - breath * 0.008 - hop * 0.05),
      size * (1 + breath * 0.01 + hop * 0.09),
    );
    this.view.position.set(this.home.x, this.home.y - hop * 28);
    this.head.y = breath * -1.5;
    this.head.rotation = this.look.x * 0.004;
  }

  updateFace() {
    const isLaughing = this.happyTime > 0;
    const isBlinking = !isLaughing && this.time > this.nextBlink;
    let mouth = 'sad';
    if (this.progress > 0.3) mouth = 'calm';
    if (this.progress > 0.6) mouth = 'smile';
    if (isLaughing) mouth = 'open';

    this.laughing.visible = isLaughing;
    this.closed.visible = isBlinking;
    this.eyes.visible = !isLaughing && !isBlinking;
    // Heavy eyelids only while she is sad.
    this.lids.visible = this.eyes.visible && mouth === 'sad';
    for (const name of Object.keys(this.mouths)) this.mouths[name].visible = name === mouth;
  }

  /** The eyes follow the target smoothly. */
  updateLook(dt) {
    let x = 0;
    let y = 0;
    if (this.target) {
      const dx = this.target.x - this.home.x;
      const dy = this.target.y - (this.home.y - 180);
      const distance = Math.hypot(dx, dy) || 1;
      x = (dx / distance) * LOOK.x;
      y = (dy / distance) * LOOK.y;
    }
    const share = 1 - Math.exp(-9 * dt);
    this.look.x += (x - this.look.x) * share;
    this.look.y += (y - this.look.y) * share;
    this.pupils.position.copyFrom(this.look);
  }
}
