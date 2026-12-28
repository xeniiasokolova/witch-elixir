precision highp float;

in vec2 vPosition; // place inside of the flask
in float vSide;    // -1 at the left wall, 1 at the right one

uniform float uTime;
uniform vec2 uUp;
uniform vec4 uLevels;
uniform float uTop;
uniform float uWave;
uniform float uRipple;
uniform vec3 uColor0;
uniform vec3 uColor1;
uniform vec3 uColor2;
uniform vec3 uColor3;

float random(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

// Smooth random values, like soft clouds.
float noise(vec2 p) {
  vec2 cell = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float bottom = mix(random(cell), random(cell + vec2(1.0, 0.0)), f.x);
  float top = mix(random(cell + vec2(0.0, 1.0)), random(cell + vec2(1.0, 1.0)), f.x);
  return mix(bottom, top, f.y);
}

// Three waves of different length never repeat the same picture.
float wave(float x, float phase) {
  return sin(x * 0.055 + uTime * 2.6 + phase) * 0.55
    + sin(x * 0.10 - uTime * 3.7 + phase * 2.0) * 0.3
    + sin(x * 0.19 + uTime * 5.3) * 0.15;
}

// Small rings that rise to the surface, each one in its own cell.
float bubbles(vec2 p, float size, float speed) {
  p.y -= uTime * speed;
  p /= size;
  vec2 cell = floor(p);
  float chance = random(cell);
  if (chance < 0.72) return 0.0;
  vec2 center = 0.3 + 0.4 * vec2(random(cell + 7.1), random(cell + 3.7));
  center.x += sin(uTime * 2.0 + chance * 40.0) * 0.08;
  float radius = 0.08 + 0.12 * random(cell + 1.3);
  float distance = length(fract(p) - center);
  float ring = smoothstep(radius, radius * 0.75, distance);
  return ring * (0.35 + 0.65 * smoothstep(radius * 0.4, radius, distance));
}

void main() {
  // The height is measured towards the sky, so everything stays level in a tilted flask.
  float height = dot(vPosition, uUp);
  float along = dot(vPosition, vec2(-uUp.y, uUp.x));

  float rings = sin(abs(along) * 0.24 - uTime * 15.0) * exp(-abs(along) * 0.045);
  float surface = uTop + wave(along, 0.0) * uWave + rings * uRipple * 4.5;
  float depth = surface - height;
  float inside = smoothstep(-0.8, 0.8, depth);
  if (inside <= 0.0) discard;

  // Swirls bend the borders of the layers, so the elixirs look like they start to mix.
  vec2 flow = vec2(along * 0.022, height * 0.03);
  float swirl = noise(flow + vec2(uTime * 0.16, -uTime * 0.22)
    + 1.6 * noise(flow * 1.7 - vec2(uTime * 0.12, uTime * 0.09)));
  float border = wave(along, 2.0) * (uWave * 0.45 + 0.8) + (swirl - 0.5) * 9.0;
  float soft = 3.5;
  vec3 color = uColor0;
  color = mix(color, uColor1, smoothstep(-soft, soft, height - uLevels.x - border));
  color = mix(color, uColor2, smoothstep(-soft, soft, height - uLevels.y - border));
  color = mix(color, uColor3, smoothstep(-soft, soft, height - uLevels.z - border));

  // Light and dark streams inside of the liquid.
  color *= 0.84 + 0.36 * swirl;
  color += pow(swirl, 5.0) * 0.55 * color;

  // The round flask is darker near the walls and glows in the middle.
  float wall = abs(vSide);
  color *= 1.0 - 0.38 * smoothstep(0.45, 1.0, wall);
  color += color * 0.16 * (1.0 - wall);

  vec2 place = vec2(along, height);
  float under = smoothstep(4.0, 14.0, depth);
  color += (bubbles(place, 26.0, 26.0) * 0.4 + bubbles(place + 50.0, 15.0, 38.0) * 0.3) * under;

  // A bright line on the surface and a soft glow below it.
  color = mix(color, vec3(1.0), 0.55 * smoothstep(5.0, 1.5, depth));
  color += 0.16 * smoothstep(20.0, 3.0, depth);

  finalColor = vec4(min(color, 1.0), 1.0) * inside;
}
