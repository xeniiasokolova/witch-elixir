import { settings } from '../settings';
import { addEllipse, createCanvas, drawVolume } from '../utils/volume';

// The origin is the middle of the button, units are the same as in the game.
export const BUTTON = { left: -240, top: -78, width: 480, height: 164, resolution: 2 };

function pill(x, y, width, height, radius) {
  const path = new Path2D();
  path.roundRect(x - width / 2, y - height / 2, width, height, radius);
  return path;
}

/** A glossy button in a golden frame. The game and the packshot show the same picture. */
export function drawPlayButton(context, { colors, texts }) {
  const { button, buttonFrame, text, textOutline } = colors;
  const [color, light, shade] = button;

  context.save();
  context.shadowColor = colors.shadow;
  context.shadowBlur = 16;
  context.shadowOffsetY = 12;
  context.fillStyle = buttonFrame[2];
  context.fill(pill(0, 4, 456, 132, 50));
  context.restore();
  const frame = { color: buttonFrame[0], light: buttonFrame[1], shade: buttonFrame[2] };
  drawVolume(context, BUTTON, pill(0, -3, 456, 128, 50), { ...frame, depth: 9 });

  // The dark side is under the front, so the button looks raised.
  context.fillStyle = shade;
  context.fill(pill(0, -2, 430, 104, 39));
  const front = pill(0, -8, 430, 92, 37);
  drawVolume(context, BUTTON, front, { color, light, shade, depth: 13 });
  context.save();
  context.clip(front);
  const gloss = context.createLinearGradient(0, -54, 0, -6);
  gloss.addColorStop(0, 'rgba(255, 255, 255, 0.62)');
  gloss.addColorStop(1, 'rgba(255, 255, 255, 0.1)');
  context.fillStyle = gloss;
  const shine = new Path2D();
  addEllipse(shine, 0, -50, 260, 42);
  context.fill(shine);
  context.restore();

  context.font = `900 66px ${texts.font}`;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.lineJoin = 'round';
  context.strokeStyle = textOutline;
  context.lineWidth = 11;
  context.strokeText(texts.cta, 0, 0, 390);
  context.strokeText(texts.cta, 0, -5, 390);
  context.fillStyle = text;
  context.fillText(texts.cta, 0, -5, 390);
}

/** The same picture for the HTML button above the canvas. */
export function playButtonImage() {
  const { canvas, context } = createCanvas(BUTTON);
  drawPlayButton(context, settings);
  const image = new Image();
  image.src = canvas.toDataURL();
  image.alt = settings.texts.cta;
  return image;
}
