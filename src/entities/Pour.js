import { Graphics } from 'pixi.js';
import { settings } from '../settings';
import { sound } from '../core/sound';
import { clamp, lerp, ease } from '../utils/math';
import { lip, pouringAngle } from '../utils/liquid';

/** One pour from the first move of the flask to its return. */
export class Pour {
  /** The falling liquid, drawn inside of the target under its glass. */
  stream = new Graphics();
  time = 0;
  poured = 0;
  received = 0;
  flowing = true;
  splashTimer = 0;
  /** Stops the sound of the stream. */
  stopSound = null;

  /** side is 1 when the source tilts to the right. */
  constructor(source, target, size, side, effects) {
    const { moveTime, layerTime, fallTime } = settings.pour;
    Object.assign(this, { source, target, size, side, effects });
    this.color = source.topColor;
    this.startVolume = source.volume;
    this.startLift = source.lift;
    this.flowTime = layerTime * (size + 0.6);
    this.flowEnd = moveTime + this.flowTime + fallTime;
    this.end = this.flowEnd + moveTime;

    source.busy = true;
    source.selected = false;
    target.busy = true;
    target.addStream(this.stream);
  }

  get done() {
    return this.time >= this.end;
  }

  update(dt) {
    const { moveTime, fallTime } = settings.pour;
    this.time = Math.min(this.end, this.time + dt);
    const flow = this.time - moveTime;

    // The flow starts and ends softly. The target gets the same amount a moment later.
    const poured = this.size * ease(clamp(flow / this.flowTime, 0, 1));
    const received = this.size * ease(clamp((flow - fallTime) / this.flowTime, 0, 1));
    if (poured > this.poured) this.source.removeVolume(this.color, poured - this.poured);
    if (received > this.received) this.target.addVolume(this.color, received - this.received);
    this.poured = poured;
    this.received = received;

    this.moveSource();
    this.drawStream(flow);
    this.stirTarget(flow, dt);

    // Only once: while the source returns, the target may already take part in another pour.
    if (this.flowing && this.time >= this.flowEnd) {
      this.flowing = false;
      this.stopSound?.(0.15);
      this.target.busy = false;
      this.target.filling = false;
      this.target.push(this.side * 0.9);
    }
    if (this.done) {
      this.source.pose = null;
      this.source.lift = 0;
      this.source.busy = false;
    }
  }

  moveSource() {
    const { source, side, time } = this;
    const { moveTime } = settings.pour;
    const back = this.end - moveTime;
    // 0 is its own place, 1 is the place above the target.
    const share = time < back ? Math.min(1, time / moveTime) : (this.end - time) / moveTime;
    const near = ease(share);
    // The flask moves first and tilts when it is close to the target.
    const tilt = ease(clamp((share - 0.25) / 0.75, 0, 1));
    source.steady = share === 1;

    // The tilt keeps the surface exactly at the lip, so it grows as the flask gets empty.
    const angle = side * pouringAngle(this.startVolume - this.poured) * tilt;
    const { x, y } = this.target.home;
    const corner = lip(side);
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    // The lip stays at one point above the neck of the target during the whole pour.
    const above = {
      x: x - (corner.x * cos - corner.y * sin),
      y: y - settings.flask.height - settings.pour.gap - (corner.x * sin + corner.y * cos),
    };
    const lift = time < back ? this.startLift : 0;
    // A small arc keeps the moving flask away from its neighbors.
    const arc = Math.sin(near * Math.PI) * 26;
    source.pose = {
      x: lerp(source.home.x, above.x, near),
      y: lerp(source.home.y - lift, above.y, near) - arc,
      angle,
    };
  }

  drawStream(flow) {
    this.stream.clear();
    const { fallTime, streamWidth, gap } = settings.pour;
    if (flow <= 0 || flow >= this.flowTime + fallTime) return;
    const start = -settings.flask.height - gap;
    const surface = 5 - this.target.surfaceHeight;
    // The head of the stream falls first, its tail leaves the lip at the end.
    const head = clamp(flow / fallTime, 0, 1);
    const tail = clamp((flow - this.flowTime) / fallTime, 0, 1);
    const bottom = lerp(start, surface, head * head);
    const top = lerp(start, surface, tail * tail);
    // The stream is thinner while the flow starts and ends.
    const strength = Math.sin(clamp(flow / (this.flowTime + fallTime), 0, 1) * Math.PI) ** 0.4;
    const width = (streamWidth / 2) * strength;

    const color = settings.elixirs[this.color];
    this.stream.poly(this.streamShape(start, top, bottom, width)).fill(color);
    this.stream
      .poly(this.streamShape(start, top, bottom, width * 0.35))
      .fill({ color: '#ffffff', alpha: 0.4 });
  }

  /** Wide at the lip, thinner below, with small waves that run down. */
  streamShape(start, top, bottom, width) {
    const steps = 12;
    const right = [];
    const left = [];
    for (let i = 0; i <= steps; i++) {
      const y = lerp(top, bottom, i / steps);
      const fallen = y - start;
      const half = width * (0.62 + 0.5 * Math.exp(-fallen / 26));
      const pulse = 1 + 0.16 * Math.sin(fallen * 0.09 - this.time * 26);
      const x = Math.sin(fallen * 0.035 - this.time * 9) * Math.min(2, fallen * 0.02);
      right.push({ x: x + half * pulse, y });
      left.unshift({ x: x - half * pulse, y });
    }
    return [...right, ...left];
  }

  /** Waves, rings, drops and more vapor where the stream falls. */
  stirTarget(flow, dt) {
    const { fallTime } = settings.pour;
    if (flow < fallTime || flow > this.flowTime + fallTime) return;
    const { target, effects } = this;
    this.stopSound ??= sound.play('pour', { rate: 0.92 + Math.random() * 0.2 });
    target.filling = true;
    target.liquid.excite(0.55);
    target.liquid.ripple = Math.min(1, target.liquid.ripple + dt * 9);
    this.splashTimer += dt * 26;
    while (this.splashTimer > 1) {
      this.splashTimer -= 1;
      effects.splash(
        target.home.x,
        target.home.y - target.surfaceHeight,
        settings.elixirs[this.color],
      );
    }
  }
}
