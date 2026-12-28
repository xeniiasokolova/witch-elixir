// Where the "play now" buttons lead. AppLovin and Unity take the link for the phone,
// the other ad networks know the app from the ad account.
export const storeUrls = {
  web: 'https://github.com/xeniiasokolova/frog-elixir',
  // Replace with the App Store and Google Play pages of the promoted game.
  ios: 'https://github.com/xeniiasokolova/frog-elixir',
  android: 'https://github.com/xeniiasokolova/frog-elixir',
};

// Space that each arrangement of the screen needs, see src/core/layout.js.
const layout = {
  // Distance between the centers of the flasks in a row.
  gap: 190,
  // Flasks in a row.
  perRow: 3,
  // Phones held upright.
  tall: {
    width: 640,
    height: 1185,
    frogSize: 205,
    // The bottom of the frog and of the first row of flasks.
    frogPlace: 240,
    firstRow: 505,
    rowStep: 285,
    // Shares of the free height: above the frog, above the first row, between the rows.
    spareFrog: 0.45,
    spareAbove: 0.5,
    spareStep: 0.1,
  },
  // Phones on the side, squares and computers.
  wide: {
    width: 970,
    height: 1000,
    frogSize: 165,
    frogPlace: 180,
    firstRow: 440,
    rowStep: 268,
    spareFrog: 0.35,
    spareAbove: 0.45,
    spareStep: 0.1,
  },
};

// Everything that can change between skins or during balancing lives here.
export const settings = {
  // The version for "npm run dev": 1 - packshot, 2 - misclick, see versions.js.
  version: 1,

  layout,

  // Colors from the bottom to the top of each flask, four at most. Every flask has some elixir,
  // the free places are needed for pouring. "-" is an empty flask. Check: npm run level
  level: 'AAF AAB BBF EEB CCE CCD FD DE DF',

  // The elixirs differ in brightness too, so they are easier to tell apart for color blind people.
  elixirs: {
    A: '#ffd23f',
    B: '#f2476a',
    C: '#37c9f5',
    D: '#7b3ff2',
    E: '#2fd07a',
    F: '#ff8424',
  },

  // Seconds without taps before the hand shows the next move, and before the game ends.
  // An untouched game waits for the first tap without a limit. gameTime is for the whole game.
  timing: { hint: 4, idle: 15, gameTime: 75 },

  // Caps the canvas resolution on high-density screens to keep the frame rate up.
  maxPixelRatio: 2,

  colors: {
    background: '#2c2350',
    shadow: '#0d0820',
    glass: '#cfe4ff',
    flaskInside: '#1d1638',
    complete: '#ffe08a',
    cork: '#d9935a',
    corkLight: '#ffdca6',
    corkShade: '#7d431f',
    corkTop: '#efb67c',
    ctaButton: '#35c759',
    ctaButtonEdge: '#1f8f3b',
    overlay: '#120c26',
    text: '#ffffff',
    textOutline: '#1c1438',
    glove: '#f3f0ff',
    gloveShade: '#9b8fd0',
    cuff: '#f2476a',
    cuffShade: '#8d1240',
  },

  texts: {
    font: 'Arial, Helvetica, sans-serif',
    title: 'FROG ELIXIR',
    win: 'SPELL BROKEN!',
    lose: 'SO CLOSE!',
    cta: 'PLAY NOW',
    replay: '↻ Replay',
  },

  flask: {
    height: 226,
    bodyWidth: 146,
    neckWidth: 74,
    neckHeight: 38,
    // Height of the slope between the neck and the body.
    shoulder: 42,
    // Radius of the corners at the bottom.
    corner: 34,
    // Thickness of the glass.
    wall: 6,
    // Share of the flask taken by four layers, the rest stays empty.
    fill: 0.8,
    // The largest tilt in radians.
    maxTilt: 1.95,
    // How high a selected flask rises and how quickly.
    liftHeight: 34,
    liftSpeed: 11,
  },

  // Light behind the frog and sparks per second when all elixirs are ready.
  heroine: { glow: 0.5, sparks: 11 },

  // Magic that flies from a finished flask to the frog: seconds and puffs per second.
  wisp: { time: 0.8, puffs: 55 },

  frog: {
    // Each part has its own light and shade, they make the frog look round.
    colors: {
      skin: '#45cf63',
      skinDark: '#34b85a',
      skinLight: '#c4ff9a',
      skinShade: '#0c7a5c',
      shadow: '#07503f',
      muzzle: '#a5f29b',
      belly: '#d9f9b4',
      bellyShade: '#6fc46a',
      cheek: '#ff7fa0',
      white: '#ffffff',
      eyeShade: '#8fa6dc',
      dark: '#1d1638',
      iris: '#5b46a8',
      mouth: '#8d2350',
      mouthShade: '#3d0c2c',
      tongue: '#ff7d9c',
      tongueLight: '#ffc2cf',
      crown: '#ffc928',
      crownLight: '#fff6b0',
      crownShade: '#d97a10',
      gem: '#f2476a',
      gemShade: '#8d1240',
    },
  },

  princess: {
    colors: {
      hair: '#ffcf3d',
      hairLight: '#fff3a6',
      hairShade: '#c9760f',
      skin: '#ffd0a8',
      skinLight: '#fff0dc',
      skinShade: '#d98764',
      cheek: '#ff8f9c',
      dress: '#ff74b4',
      dressLight: '#ffd0e8',
      dressShade: '#a82a7c',
      belt: '#ffd9ec',
      dark: '#2a1a3c',
      iris: '#5b46a8',
      mouth: '#c43358',
      white: '#ffffff',
    },
  },

  pour: {
    // Seconds to reach the other flask, the same time to come back.
    moveTime: 0.5,
    // Seconds to pour one layer.
    layerTime: 0.34,
    // Seconds until the stream reaches the liquid below.
    fallTime: 0.16,
    // Distance between the lip and the flask below it.
    gap: 20,
    streamWidth: 17,
  },

  // The surface swings like a spring after a sudden move.
  slosh: { stiffness: 95, damping: 3.2, inertia: 0.0016, limit: 0.32 },

  // Height of the waves: of a calm liquid and the extra part while it is poured or moved.
  waves: { calm: 1.1, active: 5.5, calmDown: 1.6 },

  // Puffs of vapor per second above a quiet flask and above one that is being filled.
  vapor: { calm: 5, active: 13, alpha: 0.42 },

  sound: {
    music: 0.35,
    // Volume of each effect, the names match the files in assets/sounds.
    effects: { click: 0.6 },
  },
};
