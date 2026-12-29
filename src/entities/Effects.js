import { Container, Sprite, Texture } from 'pixi.js';
import { settings } from '../settings';

const MAX_PARTICLES = 260;

/** Vapor above the flasks, drops of the liquid and sparks of a finished flask. */
export class Effects {
  view = new Container();
  particles = [];
  pool = [];

  constructor() {
    this.textures = getTextures();
  }

  /** A puff of vapor that grows, sways and melts away. */
  vapor(x, y, color, alpha) {
    this.emit(x + spread(16), y + spread(6), {
      shape: 'puff',
      color,
      speedX: spread(10),
      speedY: -44 - Math.random() * 30,
      sway: 14 + Math.random() * 16,
      life: 1.7 + Math.random() * 1.1,
      from: 0.32,
      to: 1.15 + Math.random() * 0.5,
      alpha,
    });
  }

  /** The same vapor, but it starts at the liquid and leaves the flask through its neck. */
  flaskVapor(flask, color, alpha) {
    const { height, bodyWidth, neckWidth } = settings.flask;
    const start = flask.surfaceHeight - 6;
    const speed = 52 + Math.random() * 30;
    const inside = (height - start) / speed;
    this.emit(0, 0, {
      shape: 'puff',
      color,
      flask,
      start,
      height: start,
      offset: spread(bodyWidth * 0.32),
      neckShare: (neckWidth * 0.18) / (bodyWidth * 0.32),
      speedX: spread(7),
      speedY: -speed,
      sway: 16,
      // Visible right above the surface.
      appear: 18,
      life: inside + 1.2 + Math.random() * 0.8,
      from: 0.36,
      to: 1.25,
      alpha,
    });
  }

  splash(x, y, color) {
    this.emit(x + spread(10), y, {
      shape: 'drop',
      color,
      speedX: spread(110),
      speedY: -70 - Math.random() * 120,
      gravity: 620,
      life: 0.35,
      from: 0.4 + Math.random() * 0.35,
      to: 0.2,
      alpha: 1,
    });
  }

  sparks(x, y, colors, count = 22, power = 1) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = (120 + Math.random() * 260) * power;
      this.emit(x, y, {
        shape: 'spark',
        color: colors[i % colors.length],
        speedX: Math.cos(angle) * speed,
        speedY: Math.sin(angle) * speed - 120,
        gravity: 420,
        life: 0.5 + Math.random() * 0.4,
        from: 0.5 + Math.random() * 0.5,
        to: 0,
        alpha: 1,
      });
    }
  }

  /** The trail of the magic that flies to the cauldron. */
  trail(x, y, color) {
    this.emit(x + spread(9), y + spread(9), {
      shape: 'puff',
      color,
      speedX: spread(16),
      speedY: spread(16),
      life: 0.55,
      from: 0.55,
      to: 0.2,
      alpha: 0.75,
    });
    this.emit(x + spread(14), y + spread(14), {
      shape: 'spark',
      color,
      speedX: spread(50),
      speedY: spread(50),
      life: 0.5,
      from: 0.55,
      to: 0,
      alpha: 1,
    });
  }

  /** A spark that rises above the cauldron. */
  twinkle(x, y, radius, color) {
    this.emit(x + spread(radius * 1.2), y - Math.random() * radius, {
      shape: 'spark',
      color,
      speedX: 0,
      speedY: -30 - Math.random() * 40,
      sway: 14,
      life: 0.9 + Math.random() * 0.6,
      from: 0.55 + Math.random() * 0.4,
      to: 0,
      alpha: 1,
    });
  }

  /** The final magic: a cloud in all colors and a lot of sparks. */
  burst(x, y, colors) {
    for (let i = 0; i < 18; i++) {
      const angle = (i / 18) * Math.PI * 2;
      this.emit(x + Math.cos(angle) * 30, y + Math.sin(angle) * 30, {
        shape: 'puff',
        color: colors[i % colors.length],
        speedX: Math.cos(angle) * 110,
        speedY: Math.sin(angle) * 90,
        life: 0.9 + Math.random() * 0.4,
        from: 0.8,
        to: 1.9,
        alpha: 0.8,
      });
    }
    this.sparks(x, y, [...colors, '#ffffff'], 60, 1.5);
  }

  emit(x, y, options) {
    if (this.particles.length >= MAX_PARTICLES) return;
    let sprite = this.pool.pop();
    if (!sprite) {
      sprite = new Sprite({ anchor: 0.5 });
      this.view.addChild(sprite);
    }
    sprite.texture = this.textures[options.shape];
    sprite.tint = options.color;
    // Vapor shines through, so it looks like a glowing mist on the dark wall.
    sprite.blendMode = options.shape === 'drop' ? 'normal' : 'screen';
    sprite.rotation = Math.random() * Math.PI * 2;
    const particle = { sprite, x, y, age: 0, phase: Math.random() * 6, ...options };
    this.particles.push(particle);
    if (particle.flask) this.moveInside(particle, 0);
    // Placed at once, otherwise it would flash in the corner for one frame.
    this.place(particle);
    sprite.visible = true;
  }

  update(dt) {
    this.particles = this.particles.filter((particle) => {
      particle.age += dt;
      if (particle.age >= particle.life) {
        particle.sprite.visible = false;
        this.pool.push(particle.sprite);
        return false;
      }
      if (particle.flask) this.moveInside(particle, dt);
      else {
        particle.speedY += (particle.gravity ?? 0) * dt;
        particle.x += particle.speedX * dt;
        particle.y += particle.speedY * dt;
      }
      if (particle.shape === 'puff') particle.sprite.rotation += 0.25 * dt;
      this.place(particle);
      return true;
    });
  }

  /** Inside of a flask the vapor moves together with it and gets narrower to the neck. */
  moveInside(particle, dt) {
    const { flask, start, offset, neckShare } = particle;
    const top = settings.flask.height;
    particle.height -= particle.speedY * dt;
    const share = Math.min(1, (particle.height - start) / (top - start));
    particle.x = flask.view.x + offset * (1 + (neckShare - 1) * share);
    particle.y = flask.view.y - particle.height;
    // Outside it floats freely. In a tilted flask it melts at once.
    if (Math.abs(flask.angle) > 0.12) particle.life = Math.min(particle.life, particle.age + 0.15);
    else if (share < 1) return;
    particle.flask = null;
  }

  place({ sprite, x, y, age, life, from, to, alpha, phase, sway = 0, appear = 6 }) {
    const share = age / life;
    sprite.position.set(x + Math.sin(age * 2.2 + phase) * sway * share, y);
    sprite.scale.set(from + (to - from) * share);
    // Appears quickly and melts slowly.
    sprite.alpha = alpha * Math.min(1, share * appear) * (1 - share);
  }
}

const spread = (size) => (Math.random() * 2 - 1) * size;

let textures;
/** The pictures are drawn once and shared by all scenes. */
function getTextures() {
  textures ??= {
    // Several soft spots together make an uneven cloud.
    puff: drawTexture(128, (context) => {
      const spots = [
        [64, 64, 46, 0.5],
        [46, 54, 30, 0.35],
        [82, 58, 30, 0.35],
        [58, 82, 28, 0.35],
        [78, 80, 24, 0.3],
      ];
      for (const spot of spots) drawSpot(context, ...spot);
    }),
    drop: drawTexture(32, (context) => {
      context.fillStyle = '#ffffff';
      context.arc(16, 16, 12, 0, Math.PI * 2);
      context.fill();
    }),
    glow: drawTexture(128, (context) => drawSpot(context, 64, 64, 64, 1)),
    spark: drawTexture(32, (context) => {
      drawSpot(context, 16, 16, 16, 1);
      drawSpot(context, 16, 16, 8, 1);
    }),
  };
  return textures;
}

function drawTexture(size, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  draw(canvas.getContext('2d'));
  return Texture.from(canvas);
}

function drawSpot(context, x, y, radius, alpha) {
  const gradient = context.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
  gradient.addColorStop(0.5, `rgba(255, 255, 255, ${alpha * 0.4})`);
  gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
  context.fillStyle = gradient;
  context.fillRect(0, 0, x * 4, y * 4);
}
