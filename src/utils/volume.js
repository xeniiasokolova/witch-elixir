// Draws shapes that look round: light comes from the top left, shade gathers at the bottom right.

// Phones with iOS 15 and older cannot draw rounded rectangles themselves.
Path2D.prototype.roundRect ??= function (x, y, width, height, radius) {
  const size = Math.min(radius, width / 2, height / 2);
  this.moveTo(x + size, y);
  this.arcTo(x + width, y, x + width, y + height, size);
  this.arcTo(x + width, y + height, x, y + height, size);
  this.arcTo(x, y + height, x, y, size);
  this.arcTo(x, y, x + width, y, size);
  this.closePath();
};

/** A canvas where the units of the picture stay the same at any resolution. */
export function createCanvas({ left, top, width, height, resolution }) {
  const canvas = document.createElement('canvas');
  canvas.width = width * resolution;
  canvas.height = height * resolution;
  const context = canvas.getContext('2d');
  context.scale(resolution, resolution);
  context.translate(-left, -top);
  return { canvas, context };
}

/** Puts a picture of the same size over the canvas without scaling it. */
function overlay(context, picture, x = 0) {
  context.save();
  context.resetTransform();
  context.drawImage(picture, x, 0);
  context.restore();
}

/**
 * Fills the path as one soft body, even when it consists of several shapes.
 * The picture of everything around the body throws a blurred shadow inside of it:
 * a dark one from the bottom right and a light one from the top left.
 *
 * cast is the shadow of the body on everything that has been painted before.
 */
export function drawVolume(context, area, path, options) {
  const { color, light, shade, depth, cast } = options;
  const body = createCanvas(area);
  body.context.fillStyle = color;
  body.context.fill(path);

  const around = createCanvas(area);
  around.context.fillRect(area.left, area.top, area.width, area.height);
  around.context.globalCompositeOperation = 'destination-out';
  around.context.fill(path);

  // The picture itself stays outside of the canvas, only its shadow is needed.
  const away = body.canvas.width * 2;
  body.context.globalCompositeOperation = 'source-atop';
  const size = depth * area.resolution;
  const tones = [
    { tone: shade, offset: -0.6, blur: 1.5 },
    { tone: light, offset: 0.35, blur: 0.8 },
  ];
  for (const { tone, offset, blur } of tones) {
    // Shadows ignore the scale of the canvas, so their sizes are in pixels.
    body.context.shadowColor = tone;
    body.context.shadowBlur = size * blur;
    body.context.shadowOffsetX = away + size * offset * 0.6;
    body.context.shadowOffsetY = size * offset;
    overlay(body.context, around.canvas, -away);
  }

  if (cast) {
    context.save();
    context.globalCompositeOperation = 'source-atop';
    context.shadowColor = cast.color;
    context.shadowBlur = cast.size * area.resolution;
    context.shadowOffsetX = away + cast.size * 0.25 * area.resolution;
    context.shadowOffsetY = cast.size * 0.6 * area.resolution;
    overlay(context, body.canvas, -away);
    context.restore();
  }
  overlay(context, body.canvas);
}

/** A soft spot: a blush, a reflection or a shadow. */
export function drawSpot(context, { x, y, radiusX, radiusY, color, alpha = 1, angle = 0 }) {
  context.save();
  context.translate(x, y);
  context.rotate(angle);
  context.scale(radiusX, radiusY);
  const gradient = context.createRadialGradient(0, 0, 0, 0, 0, 1);
  gradient.addColorStop(0, color);
  gradient.addColorStop(0.45, color);
  gradient.addColorStop(1, `${color}00`);
  context.globalAlpha = alpha;
  context.fillStyle = gradient;
  context.fillRect(-1, -1, 2, 2);
  context.restore();
}

export function addEllipse(path, x, y, radiusX, radiusY) {
  // Without the move the shapes of one path would be joined by lines.
  path.moveTo(x + radiusX, y);
  path.ellipse(x, y, radiusX, radiusY, 0, 0, Math.PI * 2);
}
