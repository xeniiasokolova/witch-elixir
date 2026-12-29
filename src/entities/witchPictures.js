import { settings } from '../settings';
import { drawLock, mirror } from '../utils/locks';
import { paintPicture } from '../utils/picture';
import { addEllipse, drawSpot, drawVolume } from '../utils/volume';

// The witch is about 220 wide. The origin is the middle of her waist, y goes down.
const AREA = { left: -152, top: -296, width: 304, height: 356, resolution: 2 };
const SIDES = [-1, 1];
const EYE = { x: 26, y: -104, width: 14, height: 17.5 };
const FACE =
  'M0-168 C42-168 61-142 61-111 C61-84 42-59 16-51 Q0-46-16-51 C-42-59-61-84-61-111 C-61-142-42-168 0-168Z';

// The hands hold the stick here, it turns around this point.
export const GRIP = { x: 6, y: -20 };
// The stick is painted from the grip straight down.
export const STICK_LENGTH = 72;
// The sleeves come from under the cape at this height.
export const SHOULDERS = -44;

/** Every part lies in the same area, so all of them are shown in the same place. */
const parts = {
  hair: drawBackHair,
  dress: drawDress,
  cape: drawCape,
  head: drawHead,
  sleeves: drawSleeves,
  stick: drawStick,
  hands: drawHands,
  armsUp: drawArmsUp,
  palm: (context, colors) => drawPalm(context, colors, 1),
  wand: drawWand,
  eyes: drawEyes,
  pupils: drawPupils,
  // Waiting is boring.
  bored: drawBoredEyes,
  brows: drawBrows,
  closed: drawClosedEyes,
  laughing: drawLaughingEyes,
  // Mouths from sad to happy.
  sad: (context, { lip }) => drawLine(context, 'M-8-69 Q0-75 8-69', lip, 3.2),
  calm: (context, { lip }) => drawLine(context, 'M-8-72 Q0-69 8-72', lip, 3.2),
  smile: (context, { lip }) => drawLine(context, 'M-13-76 Q0-64 13-76', lip, 3.2),
  open: drawOpenMouth,
};

export function createPart(name) {
  return paintPicture(AREA, parts[name], settings.witch.colors);
}

/**
 * One body with a soft shade at the side turned from the light.
 * tones: the color itself, its light side and its shade.
 * cast is the size of the shadow on what is painted before, details are painted inside.
 */
function drawShape(context, shape, [color, light, shade], { depth, cast, details }) {
  const path = shape instanceof Path2D ? shape : new Path2D(shape);
  const shadow = cast ? { color: settings.witch.colors.cast, size: cast } : null;
  drawVolume(context, AREA, path, { color, light: `${light}70`, shade, depth, cast: shadow });
  if (!details) return;
  context.save();
  context.clip(path);
  details();
  context.restore();
}

function drawLine(context, path, color, width, alpha = 1) {
  context.save();
  context.globalAlpha = alpha;
  context.strokeStyle = color;
  context.lineWidth = width;
  context.lineCap = 'round';
  context.lineJoin = 'round';
  context.stroke(new Path2D(path));
  context.restore();
}

/** A fold of cloth: several lines of different width make a soft edge. */
function drawFold(context, path, color, width, alpha = 0.16) {
  for (const share of [1, 0.75, 0.5, 0.25]) drawLine(context, path, color, width * share, alpha);
}

/** Fingers and arms: a thick line with round ends as a shape. */
function addLimb(path, [startX, startY], [endX, endY], width) {
  const angle = Math.atan2(endY - startY, endX - startX);
  const radius = width / 2;
  path.moveTo(startX + Math.sin(angle) * radius, startY - Math.cos(angle) * radius);
  path.arc(endX, endY, radius, angle - Math.PI / 2, angle + Math.PI / 2);
  path.arc(startX, startY, radius, angle + Math.PI / 2, angle + Math.PI * 1.5);
  path.closePath();
}

// --- Hair ---

const OUTER_LOCK = [
  [
    [36, -182],
    [92, -174],
    [108, -128],
    [98, -92],
    [90, -64],
    [116, -46],
    [114, -20],
    [114, -8],
    [122, 0],
    [135, -1],
  ],
  [
    [4, -180],
    [44, -152],
    [64, -122],
    [62, -88],
    [58, -58],
    [82, -46],
    [84, -22],
    [87, 6],
    [112, 12],
    [135, -1],
  ],
];
const INNER_LOCK = [
  [
    [28, -180],
    [82, -166],
    [90, -122],
    [82, -82],
    [74, -50],
    [98, -32],
    [94, -2],
    [93, 10],
    [100, 18],
    [112, 18],
  ],
  [
    [-4, -178],
    [26, -150],
    [44, -122],
    [40, -84],
    [36, -50],
    [56, -32],
    [58, -4],
    [62, 24],
    [90, 30],
    [112, 18],
  ],
];
// From the parting under the hat along the face and down over the cape.
const FRONT_LOCK = [
  [
    [12, -188],
    [70, -184],
    [88, -142],
    [80, -104],
    [74, -78],
    [92, -60],
    [84, -36],
    [78, -14],
    [58, -3],
    [36, -7],
  ],
  [
    [-3, -178],
    [16, -158],
    [47, -152],
    [54, -120],
    [59, -96],
    [48, -78],
    [53, -58],
    [58, -38],
    [54, -16],
    [36, -7],
  ],
];
const FRINGE = [
  [
    [20, -176],
    [4, -148],
    [-22, -138],
    [-53, -121],
  ],
  [
    [-26, -176],
    [-40, -164],
    [-52, -148],
    [-53, -121],
  ],
];
const SMALL_FRINGE = [
  [
    [-4, -176],
    [10, -154],
    [30, -146],
    [52, -130],
  ],
  [
    [28, -176],
    [42, -164],
    [50, -150],
    [52, -130],
  ],
];

/** The left side is not an exact copy, a symmetrical person looks like a toy. */
function leftSide(lock, stretch) {
  return lock.map((curve) =>
    mirror(curve).map(([x, y]) => [
      x - Math.max(0, y + 90) * 0.05,
      y + Math.max(0, y + 100) * stretch,
    ]),
  );
}

function drawBackHair(context, { hair, cast }) {
  const [color, , shade] = hair;
  const back =
    'M0-184 C60-184 84-150 82-104 C80-70 90-40 80 0 C50 14-50 14-80 0 C-90-40-80-70-82-104 C-84-150-60-184 0-184Z';
  drawShape(context, back, [shade, color, shade], { depth: 24 });
  const options = { depth: 12, cast: { color: cast, size: 6 }, gloss: -104 };
  drawLock(context, AREA, leftSide(OUTER_LOCK, -0.06), hair, options);
  drawLock(context, AREA, OUTER_LOCK, hair, options);
  drawLock(context, AREA, leftSide(INNER_LOCK, 0.04), hair, options);
  drawLock(context, AREA, INNER_LOCK, hair, options);
}

// --- Body ---

function drawDress(context, { skin, dress, cast }) {
  const body = 'M-38-48 C-48-26-43 2-52 58 L52 58 C43 2 48-26 38-48Z';
  drawShape(context, body, dress, {
    depth: 20,
    details() {
      drawFold(context, 'M-16-20 C-14 6-20 30-24 58', dress[2], 9);
      drawFold(context, 'M14-20 C14 6 20 30 22 58', dress[2], 9);
      drawFold(context, 'M-2-20 C0 6-2 30-2 58', dress[1], 8, 0.1);
      // Shadow of the cape.
      drawSpot(context, { x: 0, y: -14, radiusX: 62, radiusY: 22, color: cast, alpha: 0.6 });
    },
  });
  drawShape(context, 'M-15-70 L15-70 L18-36 L-18-36Z', skin, {
    depth: 8,
    details() {
      drawSpot(context, { x: 2, y: -52, radiusX: 26, radiusY: 14, color: cast, alpha: 0.6 });
    },
  });
}

/** The cape covers the shoulders, the arms come from under it. */
function drawCape(context, { hat, gold, gem, cast }) {
  const hem =
    'M-71-20 C-64-10-54-10-46-15 Q-35-1-22-9 Q-10 4 1-4 Q12 3 23-9 Q36-2 47-15 C55-10 64-11 71-21';
  const cape = `${hem} C62-46 38-52 19-52 Q0-34-19-52 C-38-52-62-46-71-20Z`;
  drawShape(context, cape, hat, {
    depth: 12,
    cast: 7,
    details() {
      drawFold(context, 'M-24-46 C-36-36-42-26-46-13', hat[2], 7);
      drawFold(context, 'M-13-42 C-18-30-21-20-22-7', hat[2], 6);
      drawFold(context, 'M13-42 C18-30 22-20 23-7', hat[2], 6);
      drawFold(context, 'M24-46 C37-36 43-26 47-13', hat[2], 7);
      drawFold(context, 'M-36-46 C-50-38-57-30-60-18', hat[1], 7, 0.12);
      drawFold(context, 'M28-42 C31-34 34-24 35-12', hat[1], 6, 0.08);
      // Shadow of the head.
      drawSpot(context, { x: 3, y: -48, radiusX: 48, radiusY: 15, color: cast, alpha: 0.65 });
      drawLine(context, hem, gold[2], 7);
      drawLine(context, hem, gold[0], 4.5);
    },
  });
  drawLine(context, 'M-19-51 Q0-33 19-51', gold[2], 5.5);
  drawLine(context, 'M-19-52 Q0-34 19-52', gold[0], 3.5);
  const brooch = new Path2D();
  addEllipse(brooch, 0, -36, 9, 9);
  drawShape(context, brooch, gold, { depth: 4, cast: 3 });
  const stone = new Path2D();
  addEllipse(stone, 0, -36, 5.5, 5.5);
  drawShape(context, stone, gem, { depth: 4 });
  drawSpot(context, { x: -2, y: -38, radiusX: 2.4, radiusY: 1.8, color: '#ffffff', alpha: 0.9 });
}

/** A wide sleeve ends with a golden edge, the inside is dark. */
function drawSleeve(context, { dress, gold }, path, end, folds) {
  drawShape(context, path, dress, {
    depth: 14,
    details() {
      for (const fold of folds) drawFold(context, fold, dress[2], 7);
    },
  });
  const opening = new Path2D();
  opening.ellipse(end.x, end.y, end.length, end.width, end.angle, 0, Math.PI * 2);
  context.fillStyle = dress[2];
  context.fill(opening);
  context.lineWidth = 5.5;
  context.strokeStyle = gold[2];
  context.stroke(opening);
  context.lineWidth = 3.5;
  context.strokeStyle = gold[0];
  context.stroke(opening);
}

function drawSleeves(context, colors) {
  drawSleeve(
    context,
    colors,
    'M-58-44 C-74-40-86-20-90 0 C-93 17-78 22-62 17 C-46 12-30 9-16 8 L-15-26 C-30-22-44-20-54-24 C-57-30-58-38-58-44Z',
    { x: -15, y: -9, length: 17, width: 5.5, angle: Math.PI / 2 + 0.05 },
    ['M-56-22 C-64-14-69-6-71 6', 'M-46-19 C-51-12-52-4-51 4'],
  );
  drawSleeve(
    context,
    colors,
    'M58-46 C74-42 87-22 91-3 C94 14 79 17 64 9 C50 1 38-6 27-9 L28-44 C38-37 48-32 56-32 C58-36 58-41 58-46Z',
    { x: 26, y: -27, length: 17, width: 5.5, angle: Math.PI / 2 + 0.05 },
    ['M57-30 C65-22 70-12 72 0', 'M46-31 C51-23 52-15 51-7'],
  );
}

function drawStick(context, { wood }) {
  const stick = new Path2D();
  stick.roundRect(GRIP.x - 6, GRIP.y - 36, 12, STICK_LENGTH + 36, 6);
  drawShape(context, stick, wood, {
    depth: 6,
    details() {
      const { x, y } = GRIP;
      drawLine(
        context,
        `M${x - 2} ${y - 28} C${x} ${y} ${x - 3} ${y + 30} ${x - 1} ${y + 66}`,
        wood[2],
        1.4,
        0.45,
      );
      drawLine(
        context,
        `M${x + 2} ${y - 20} C${x + 1} ${y} ${x + 3} ${y + 20} ${x + 2} ${y + 40}`,
        wood[2],
        1.2,
        0.35,
      );
    },
  });
}

/** A hand around the stick: side is where the arm comes from, wrist is its visible length. */
function drawFist(context, { skin }, x, y, side, wrist) {
  const fist = new Path2D();
  addLimb(fist, [x + side * 5, y], [x + side * wrist, y + 1], 13);
  fist.roundRect(x - 11, y - 11, 23, 22, 9);
  drawShape(context, fist, skin, {
    depth: 7,
    cast: 4,
    details() {
      // Lines between the fingers.
      for (const move of [-5.5, 0, 5.5]) {
        const start = `M${x - side * 11} ${y + move}`;
        drawLine(
          context,
          `${start} Q${x - side * 4} ${y + move + 1.5} ${x + side * 3} ${y + move}`,
          skin[2],
          1.7,
          0.75,
        );
      }
    },
  });
  // The thumb lies over the fingers.
  const thumb = new Path2D();
  addLimb(thumb, [x + side * 7, y - 6], [x - side * 2, y - 8], 7);
  drawShape(context, thumb, skin, { depth: 3, cast: 2 });
}

function drawHands(context, colors) {
  const { x, y } = GRIP;
  drawFist(context, colors, x - 1, y + 11, -1, 16);
  drawFist(context, colors, x + 1, y - 9, 1, 18);
}

/** An open hand of a raised arm. */
function drawPalm(context, { skin }, side) {
  const hand = new Path2D();
  const at = (x, y) => [side * x, y];
  addLimb(hand, at(103, -76), at(108, -98), 15);
  addEllipse(hand, side * 109, -104, 12, 11.5);
  addLimb(hand, at(103, -107), at(99, -124), 8);
  addLimb(hand, at(108, -109), at(108, -129), 8.4);
  addLimb(hand, at(113, -108), at(117, -127), 8);
  addLimb(hand, at(117, -105), at(125, -119), 7.2);
  addLimb(hand, at(102, -100), at(91, -109), 8);
  drawShape(context, hand, skin, {
    depth: 6,
    details() {
      drawSpot(context, {
        x: side * 104,
        y: -80,
        radiusX: 16,
        radiusY: 9,
        color: skin[2],
        alpha: 0.7,
      });
      drawLine(
        context,
        `M${side * 102}-103 Q${side * 108}-98 ${side * 113}-101`,
        skin[2],
        1.6,
        0.6,
      );
    },
  });
}

function drawArmsUp(context, colors) {
  for (const side of SIDES) {
    const x = (value) => side * value;
    drawSleeve(
      context,
      colors,
      `M${x(38)}-40 C${x(58)}-40 ${x(76)}-58 ${x(86)}-86 L${x(121)}-70 C${x(116)}-32 ${x(94)}-6 ${x(66)}-8 C${x(46)}-10 ${x(32)}-26 ${x(38)}-40Z`,
      { x: x(103.5), y: -78, length: 18.5, width: 6, angle: side * 0.43 },
      [
        `M${x(62)}-50 C${x(72)}-44 ${x(78)}-34 ${x(80)}-22`,
        `M${x(74)}-60 C${x(84)}-54 ${x(92)}-44 ${x(95)}-34`,
      ],
    );
  }
  drawPalm(context, colors, -1);
}

function drawWand(context, colors) {
  const { wood, gold, skin } = colors;
  const wrist = new Path2D();
  addLimb(wrist, [103, -76], [107, -96], 15);
  drawShape(context, wrist, skin, { depth: 6 });
  drawShape(context, 'M102-86 L109-84 L127-138 L121-140Z', wood, { depth: 4 });
  const star = new Path2D();
  for (let i = 0; i < 10; i++) {
    const angle = -Math.PI / 2 + 0.2 + (i * Math.PI) / 5;
    const radius = i % 2 === 0 ? 21 : 11;
    star.lineTo(126 + Math.cos(angle) * radius, -148 + Math.sin(angle) * radius);
  }
  star.closePath();
  drawShape(context, star, gold, { depth: 8, cast: 4 });
  drawFist(context, colors, 109, -103, -1, 5);
}

// --- Head ---

function drawHead(context, colors) {
  const { skin, cheek, hair, cast } = colors;
  drawShape(context, FACE, skin, {
    depth: 16,
    details() {
      drawSpot(context, { x: -8, y: -118, radiusX: 44, radiusY: 36, color: skin[1], alpha: 0.35 });
      for (const side of SIDES) {
        const blush = { x: side * 39, y: -82, radiusX: 18, radiusY: 12 };
        drawSpot(context, { ...blush, color: cheek, alpha: 0.6 });
        // Shadow of the hair.
        const shadow = { x: side * 62, y: -96, radiusX: 17, radiusY: 60 };
        drawSpot(context, { ...shadow, color: skin[2], alpha: 0.6 });
      }
      drawSpot(context, { x: 0, y: -59, radiusX: 13, radiusY: 5, color: skin[1], alpha: 0.5 });
      // Shadow of the hat.
      drawSpot(context, { x: 0, y: -156, radiusX: 74, radiusY: 26, color: cast, alpha: 0.5 });
    },
  });
  // The nose is only a shadow under it and a small reflection.
  drawLine(context, 'M-4.5-84 Q0.5-79.5 5-84.5', skin[2], 2.4, 0.85);
  drawSpot(context, { x: -1, y: -88, radiusX: 3.6, radiusY: 3, color: '#ffffff', alpha: 0.7 });

  const options = { depth: 10, cast: { color: cast, size: 7 }, gloss: -122 };
  const fringe = { depth: 6, cast: { color: cast, size: 5 }, gloss: -142 };
  drawLock(context, AREA, SMALL_FRINGE, hair, fringe);
  drawLock(context, AREA, FRINGE, hair, fringe);
  drawLock(context, AREA, leftSide(FRONT_LOCK, 0.08), hair, options);
  drawLock(context, AREA, FRONT_LOCK, hair, options);

  // Shadow of the hat on the hair.
  context.save();
  context.globalCompositeOperation = 'source-atop';
  drawSpot(context, { x: 3, y: -156, radiusX: 98, radiusY: 18, color: cast, alpha: 0.7 });
  context.restore();
  drawHat(context, colors);
}

/** The cone of soft felt is one shape, it bends and hangs to the side. */
function drawHat(context, { hat, ribbon, gold }) {
  const [color, light, shade] = hat;
  const under =
    'M-105-165 C-94-186-46-192 0-192 C50-192 98-186 107-168 C100-150 58-145 3-146 C-50-145-98-148-105-165Z';
  drawShape(context, under, [shade, color, shade], { depth: 5 });
  const brim =
    'M-105-168 C-100-188-50-196 0-196 C52-196 102-190 107-171 C102-157 58-152 3-153 C-50-152-99-154-105-168Z';
  drawShape(context, brim, hat, {
    depth: 9,
    details() {
      drawSpot(context, { x: 6, y: -172, radiusX: 78, radiusY: 13, color: shade, alpha: 0.7 });
      drawFold(context, 'M-94-172 C-84-184-66-188-54-189', light, 6, 0.12);
    },
  });

  const cone =
    'M-57-177 C-53-203-46-224-32-246 C-16-271 12-288 40-284 C67-280 83-258 75-237 C72-230 63-231 61-239 C58-250 48-255 43-248 C39-241 46-222 50-207 C54-196 56-187 58-177 Q0-158-57-177Z';
  drawShape(context, cone, hat, {
    depth: 20,
    details() {
      // The cloth is folded where the cone bends.
      drawFold(context, 'M45-250 C34-240 18-238 4-243', shade, 11);
      drawFold(context, 'M47-223 C32-213 12-212-4-218', shade, 9);
      drawFold(context, 'M-40-228 C-28-219-14-217-4-219', shade, 7, 0.12);
      drawFold(context, 'M54-272 C46-268 42-262 41-254', shade, 8, 0.14);
      drawFold(context, 'M-6-251 C8-246 24-248 36-257', light, 8, 0.12);
      drawFold(context, 'M-36-206 C-34-218-28-230-20-240', light, 13, 0.12);
      drawFold(context, 'M8-272 C20-279 34-279 46-276', light, 7, 0.14);
    },
  });

  const band =
    'M-54-196 Q0-177 53.5-196 C55-189 57-183 58-176 Q0-156-57.5-176 C-57-183-55-190-54-196Z';
  drawShape(context, band, ribbon, { depth: 8, cast: 3 });
  const buckle = new Path2D();
  buckle.roundRect(-16, -194, 32, 28, 6);
  drawShape(context, buckle, gold, { depth: 5, cast: 3 });
  const hole = new Path2D();
  hole.roundRect(-9, -187.5, 18, 15, 3);
  drawShape(context, hole, [ribbon[2], shade, ribbon[0]], { depth: 3 });
}

// --- Face ---

function drawEyes(context, { white, eyeShade }) {
  const eyes = new Path2D();
  for (const side of SIDES) addEllipse(eyes, side * EYE.x, EYE.y, EYE.width, EYE.height);
  drawShape(context, eyes, [white, white, eyeShade], { depth: 5 });
}

function drawPupils(context, { dark, iris, irisLight, white }) {
  for (const side of SIDES) {
    const x = side * (EYE.x - 1);
    const y = EYE.y + 2;
    const [width, height] = [10.5, 13.5];
    const oval = (moveX, moveY, size, color) => {
      const path = new Path2D();
      addEllipse(path, x + width * moveX, y + height * moveY, width * size, height * size);
      context.fillStyle = color;
      context.fill(path);
    };
    const gradient = context.createLinearGradient(0, y - height, 0, y + height);
    gradient.addColorStop(0, dark);
    gradient.addColorStop(0.45, iris);
    gradient.addColorStop(1, irisLight);
    oval(0, 0, 1, gradient);
    oval(0, -0.06, 0.52, dark);
    oval(-0.34, -0.4, 0.34, white);
    oval(0.38, 0.38, 0.17, white);
  }
}

/** The upper lashes are thin at the nose and become a corner at the outer side. */
function drawLash(context, { lash }, side, y) {
  const x = (value) => side * (EYE.x + value);
  context.fillStyle = lash;
  context.fill(
    new Path2D(
      `M${x(-14)} ${y + 6} Q${x(-3)} ${y - 13} ${x(13)} ${y + 1} L${x(21)} ${y - 3} Q${x(18)} ${y + 6} ${x(13)} ${y + 8} Q${x(0)} ${y - 6} ${x(-14)} ${y + 6}Z`,
    ),
  );
}

/** lift is how much the brow is raised. */
function drawBrow(context, { brow }, side, lift) {
  const x = (value) => side * value;
  const y = -134 - lift;
  context.fillStyle = brow;
  context.fill(
    new Path2D(
      `M${x(14)} ${y - 1} Q${x(28)} ${y - 9} ${x(43)} ${y + 2} Q${x(28)} ${y - 3} ${x(15)} ${y + 3} Q${x(12)} ${y + 2} ${x(14)} ${y - 1}Z`,
    ),
  );
}

function drawBrows(context, colors) {
  for (const side of SIDES) {
    drawLash(context, colors, side, EYE.y - 14);
    drawBrow(context, colors, side, 3);
  }
}

function drawBoredEyes(context, colors) {
  const { skin, lash } = colors;
  for (const side of SIDES) {
    const x = side * EYE.x;
    const y = EYE.y - 9;
    context.save();
    const eye = new Path2D();
    addEllipse(eye, x, EYE.y, EYE.width + 1, EYE.height + 1);
    context.clip(eye);
    context.fillStyle = skin[0];
    context.fillRect(x - 20, y - 30, 40, 30);
    context.restore();
    drawLine(context, `M${x - side * 14} ${y - 1} L${x + side * 17} ${y + 1}`, lash, 3.6);
    drawBrow(context, colors, side, -2);
  }
}

function drawClosedEyes(context, colors) {
  for (const side of SIDES) drawClosedEye(context, colors, side * EYE.x, EYE.y + 2, 12);
}

function drawLaughingEyes(context, colors) {
  for (const side of SIDES) {
    drawClosedEye(context, colors, side * EYE.x, EYE.y + 6, -23);
    drawBrow(context, colors, side, 3);
  }
}

function drawClosedEye(context, { lash }, x, y, bend) {
  drawLine(context, `M${x - 13} ${y} Q${x} ${y + bend} ${x + 13} ${y}`, lash, 4);
}

function drawOpenMouth(context, { mouth, tongue, white }) {
  const open = 'M-16-79 Q0-74 16-79 Q15-61 0-61 Q-15-61-16-79Z';
  drawShape(context, open, mouth, { depth: 5 });
  context.save();
  context.clip(new Path2D(open));
  context.fillStyle = white;
  context.fill(new Path2D('M-14-81 L14-81 L12-73 Q0-69-12-73Z'));
  context.fillStyle = tongue;
  const tip = new Path2D();
  addEllipse(tip, 0, -60, 9, 5.5);
  context.fill(tip);
  context.restore();
}
