import { Container } from 'pixi.js';
import { createPart, GRIP, SHOULDERS, STICK_LENGTH } from './witchPictures';

// She sways from side to side and hops at every turn.
const DANCE = { speed: 5, height: 11, sway: 0.045, fade: 0.25 };
// Cloth and hair repeat the movement of the body a little later.
const CLOTH_DELAY = 0.1;
// The whole figure leans around this height behind the cauldron, the head around the neck.
const FEET = 40;
const NECK = -50;
const BLINK_TIME = 0.13;
const MOUTHS = ['sad', 'calm', 'smile', 'open'];
// How far the pupils move from the middle of the eye.
const LOOK = { x: 3.5, y: 3.5 };

/** She stirs the brew and waits for the elixirs. Every finished one cheers her up. */
export class Witch {
  /** What is behind the cauldron. */
  view = new Container();
  /** The hands with the stick are in front of it. */
  hands = new Container();
  look = { x: 0, y: 0 };
  time = 0;
  happyTime = 0;
  /** Seconds since she has started to dance. */
  danceTime = 0;
  nextBlink = 2;
  /** From 0 to 1, she gets happier with it. */
  progress = 0;
  /** The player has left without the elixirs. */
  isSad = false;
  /** Seconds since the last elixir has worked, null before that. */
  joyTime = null;

  constructor() {
    this.pupils = createPart('pupils');
    this.eyes = new Container();
    this.eyes.addChild(createPart('eyes'), this.pupils);
    this.bored = createPart('bored');
    this.brows = createPart('brows');
    this.closed = createPart('closed');
    this.laughing = createPart('laughing');
    this.mouths = MOUTHS.map((name) => createPart(name));

    this.sleeves = createPart('sleeves');
    this.sleeves.pivot.y = SHOULDERS;
    this.palm = createPart('palm');
    this.wand = createPart('wand');
    this.raised = new Container();
    this.raised.addChild(this.palm, createPart('armsUp'), this.wand);

    // The hair is behind the body and the head is in front of it, but they move together.
    this.hair = createPart('hair');
    this.head = new Container();
    this.head.addChild(createPart('head'), this.eyes, this.bored, this.brows);
    this.head.addChild(this.closed, this.laughing, ...this.mouths);
    this.cape = createPart('cape');
    // Everything moves together with the body.
    this.figure = new Container();
    this.figure.pivot.y = FEET;
    this.cape.pivot.y = this.cape.position.y = SHOULDERS;
    for (const part of [this.hair, this.head]) part.pivot.y = NECK;
    // The cape hides where the raised arms begin, the front hair does it for the lowered ones.
    this.figure.addChild(this.hair, createPart('dress'), this.raised, this.cape);
    this.figure.addChild(this.sleeves, this.head);
    this.view.addChild(this.figure);

    this.stick = createPart('stick');
    this.fists = createPart('hands');
    for (const part of [this.stick, this.fists]) {
      part.pivot.copyFrom(GRIP);
      part.position.copyFrom(GRIP);
    }
    this.hands.addChild(this.stick, this.fists);
  }

  get isStirring() {
    return this.joyTime === null && this.happyTime === 0;
  }

  cheer(seconds) {
    this.happyTime = seconds;
  }

  /** All elixirs are ready. */
  rejoice() {
    this.progress = 1;
    this.joyTime = 0;
  }

  /** stickEnd is the place where the stick touches the brew, target is what she looks at. */
  update(dt, stickEnd, target) {
    this.time += dt;
    this.happyTime = Math.max(0, this.happyTime - dt);
    this.danceTime = this.isStirring ? 0 : this.danceTime + dt;
    if (this.joyTime !== null) this.joyTime += dt;
    if (this.time > this.nextBlink + BLINK_TIME) {
      this.nextBlink = this.time + 1.5 + Math.random() * 3;
    }
    this.updateFace();
    this.updateLook(dt, target);
    this.updatePose(stickEnd);
    this.updateStick(stickEnd);
  }

  updateFace() {
    const isLaughing = !this.isStirring;
    // In the final joy the eyes open from time to time.
    const isOpen = this.joyTime !== null && this.joyTime % 2.4 > 1;
    const isBlinking = !isLaughing && this.time > this.nextBlink;
    // Waiting is boring, but the first elixirs already make her smile.
    const isBored = !isLaughing && this.progress < 0.2;
    let mouth = isBored ? 'calm' : 'smile';
    if (this.isSad) mouth = 'sad';
    if (isLaughing) mouth = 'open';

    this.laughing.visible = isLaughing && !isOpen;
    this.closed.visible = isBlinking;
    this.eyes.visible = !isBlinking && !this.laughing.visible;
    this.bored.visible = this.eyes.visible && isBored;
    this.brows.visible = this.eyes.visible && !isBored;
    this.mouths.forEach((view, i) => (view.visible = MOUTHS[i] === mouth));
    this.raised.visible = isLaughing;
    this.wand.visible = this.joyTime !== null;
    this.palm.visible = !this.wand.visible;
    this.sleeves.visible = !isLaughing;
    this.fists.visible = !isLaughing;
  }

  /** The eyes follow the target smoothly. */
  updateLook(dt, target) {
    const dx = target.x;
    const dy = target.y + 104;
    const distance = Math.hypot(dx, dy) || 1;
    const share = 1 - Math.exp(-9 * dt);
    this.look.x += ((dx / distance) * LOOK.x - this.look.x) * share;
    this.look.y += ((dy / distance) * LOOK.y - this.look.y) * share;
    this.pupils.position.copyFrom(this.look);
  }

  /** sway is from -1 (left) to 1 (right), hop is from 0 to 1. */
  danceAt(time) {
    if (time <= 0) return { sway: 0, hop: 0 };
    // Starts smoothly, and a short joy also ends smoothly.
    const end = this.joyTime === null ? Math.min(1, this.happyTime / DANCE.fade) : 1;
    const strength = Math.min(1, time / DANCE.fade) * end;
    const wave = Math.sin(time * DANCE.speed);
    return { sway: wave * strength, hop: Math.abs(wave) * strength };
  }

  updatePose(stickEnd) {
    const breath = Math.sin(this.time * 2.4);
    const { sway, hop } = this.danceAt(this.danceTime);
    const late = this.danceAt(this.danceTime - CLOTH_DELAY);
    // Positive when she goes up: the cloth stays behind.
    const pull = hop - late.hop;

    const { figure, head, hair, cape, raised } = this;
    figure.y = FEET - hop * DANCE.height;
    // While stirring she leans a little after the stick.
    const lean = this.isStirring ? stickEnd.x * 0.0003 : 0;
    figure.rotation = sway * DANCE.sway + lean;
    // Stretches in the air, and the chest rises with every breath.
    figure.scale.set(1 - hop * 0.02, 1 + hop * 0.035 + breath * 0.006);

    head.y = NECK - breath * 0.8 - hop * 3;
    head.rotation = this.look.x * 0.008 + late.sway * 0.05;
    hair.y = head.y;
    hair.rotation = head.rotation - (sway - late.sway) * 0.08;
    hair.scale.y = 1 + pull * 0.1;
    cape.scale.set(1 - pull * 0.06, 1 + pull * 0.25);
    cape.skew.x = (sway - late.sway) * 0.12;
    raised.y = hop * -4;
    raised.rotation = sway * -0.03;
  }

  /** The stick turns around the hands, and its end goes along the brew. */
  updateStick(end) {
    // The hands make the same circle, but a smaller one.
    const x = GRIP.x + end.x * 0.12;
    const y = GRIP.y + (end.y - 48) * 0.3;
    this.stick.position.set(x, y);
    this.fists.position.set(x, y);
    // The shoulders stay in place, and the sleeves lean after the hands.
    const length = GRIP.y - SHOULDERS;
    this.sleeves.position.y = SHOULDERS;
    this.sleeves.skew.x = Math.asin((x - GRIP.x) / length);
    this.sleeves.scale.y = 1 + (y - GRIP.y) / length;
    const angle = Math.atan2(x - end.x, end.y - y);
    this.stick.rotation = angle;
    this.fists.rotation = angle * 0.4;
    this.stick.scale.y = Math.hypot(end.x - x, end.y - y) / STICK_LENGTH;
  }
}
