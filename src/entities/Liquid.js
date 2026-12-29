import { Color, GlProgram, Mesh, MeshGeometry, Shader, UniformGroup } from 'pixi.js';
import { settings } from '../settings';
import { CAPACITY } from '../game/rules';
import { flaskProfile } from '../utils/flaskShape';
import { skyDirection, surfaceLevel } from '../utils/liquid';
import fragment from '../shaders/liquid.frag?raw';
import vertex from '../shaders/liquid.vert?raw';

const TIME_LOOP = 600;
let program;
let geometry;

/**
 * Draws the liquid inside of one flask. The levels of the layers are calculated here,
 * the shader adds waves, swirls, bubbles and the bright line of the surface.
 */
export class Liquid {
  /** From 0 to 1, how much the surface moves. */
  activity = 0;
  /** From 0 to 1, rings around the place where the stream falls. */
  ripple = 0;
  time = Math.random() * 100;
  /** The tilt and the layers of the last calculation. */
  layersState = '';

  constructor() {
    this.uniforms = new UniformGroup({
      uTime: { value: 0, type: 'f32' },
      uUp: { value: new Float32Array(2), type: 'vec2<f32>' },
      // Heights of the borders between the layers and of the surface.
      uLevels: { value: new Float32Array(CAPACITY), type: 'vec4<f32>' },
      uTop: { value: 0, type: 'f32' },
      uWave: { value: 0, type: 'f32' },
      uRipple: { value: 0, type: 'f32' },
      uColor0: { value: new Float32Array(3), type: 'vec3<f32>' },
      uColor1: { value: new Float32Array(3), type: 'vec3<f32>' },
      uColor2: { value: new Float32Array(3), type: 'vec3<f32>' },
      uColor3: { value: new Float32Array(3), type: 'vec3<f32>' },
    });
    program ??= GlProgram.from({ vertex, fragment, name: 'liquid' });
    geometry ??= createGeometry();
    this.view = new Mesh({
      geometry,
      shader: new Shader({ glProgram: program, resources: { liquid: this.uniforms } }),
    });
  }

  /** Makes waves, they calm down by themselves. */
  excite(amount) {
    this.activity = Math.min(1, Math.max(this.activity, amount));
  }

  update(dt, layers, angle) {
    const { calm, active, calmDown } = settings.waves;
    this.activity *= Math.exp(-calmDown * dt);
    this.ripple *= Math.exp(-5 * dt);
    // Livelier liquid also flows faster. The loop keeps the number small for the shader.
    this.time = (this.time + dt * (1 + this.activity * 1.2)) % TIME_LOOP;

    this.view.visible = layers.length > 0;
    if (!this.view.visible) return;

    const values = this.uniforms.uniforms;
    values.uTime = this.time;
    values.uWave = calm + active * this.activity;
    values.uRipple = this.ripple;
    this.updateLayers(layers, angle);
  }

  /** The levels take many calculations, so they are found only when something has changed. */
  updateLayers(layers, angle) {
    const state = `${angle} ${layers.map(({ color, volume }) => color + volume)}`;
    if (state === this.layersState) return;
    this.layersState = state;

    const values = this.uniforms.uniforms;
    const up = skyDirection(angle);
    values.uUp[0] = up.x;
    values.uUp[1] = up.y;
    let volume = 0;
    for (let i = 0; i < CAPACITY; i++) {
      // Missing layers repeat the last one and stay invisible.
      const layer = layers[Math.min(i, layers.length - 1)];
      if (i < layers.length) {
        volume += layer.volume;
        values.uLevels[i] = surfaceLevel(volume, angle);
      } else values.uLevels[i] = values.uLevels[i - 1];
      values[`uColor${i}`].set(shaderColor(layer.color));
    }
    values.uTop = values.uLevels[CAPACITY - 1];
  }
}

const colors = {};
function shaderColor(name) {
  colors[name] ??= new Color(settings.elixirs[name]).toRgbArray();
  return colors[name];
}

/** A strip of triangles between the left and the right side of the flask. */
function createGeometry() {
  const profile = flaskProfile(settings.flask.wall);
  const positions = [];
  const uvs = [];
  const indices = [];
  profile.forEach(({ y, half }, i) => {
    positions.push(-half, y, half, y);
    // The first number tells the shader how close the wall is.
    uvs.push(-1, y, 1, y);
    if (i === 0) return;
    const left = i * 2;
    indices.push(left - 2, left - 1, left, left - 1, left + 1, left);
  });
  return new MeshGeometry({
    positions: new Float32Array(positions),
    uvs: new Float32Array(uvs),
    indices: new Uint32Array(indices),
  });
}
