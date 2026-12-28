import { Container } from 'pixi.js';
import { createPicture } from '../utils/picture';
import { AREA, getPrincessTexture } from './princessPicture';

/** Appears instead of the frog when all elixirs are ready. */
export class Princess {
  view = new Container();
  home = { x: 0, y: 0, size: 250 };
  time = 0;

  constructor() {
    this.view.addChild(createPicture(getPrincessTexture(), AREA));
  }

  appear() {
    this.time = 0;
    this.view.visible = true;
    this.update(0);
  }

  update(dt) {
    if (!this.view.visible) return;
    this.time += dt;
    // Pops up like on a spring, then jumps for joy.
    const spring = Math.exp(-6 * this.time) * Math.cos(this.time * 15);
    const hop = Math.abs(Math.sin(this.time * 5)) * (1 - Math.exp(-3 * this.time));
    const size = this.home.size / 250;
    this.view.scale.set(size * (1 + spring * 0.45), size * (1 - spring * 0.65 + hop * 0.03));
    this.view.position.set(this.home.x, this.home.y - hop * 13);
    this.view.rotation = Math.sin(this.time * 5) * 0.03;
  }
}
