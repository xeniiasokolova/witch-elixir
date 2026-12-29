// Where the "play now" buttons lead. AppLovin and Unity take the link for the phone,
// the other ad networks know the app from the ad account.
export const storeUrls = {
  web: 'https://github.com/xeniiasokolova/witch-elixir',
  // Replace with the App Store and Google Play pages of the promoted game.
  ios: 'https://github.com/xeniiasokolova/witch-elixir',
  android: 'https://github.com/xeniiasokolova/witch-elixir',
};

// Space that each arrangement of the screen needs, see src/core/layout.js.
const layout = {
  // Distance between the centers of the flasks in a row.
  gap: 190,
  // Flasks in a row.
  perRow: 3,
  // Phones held upright: the logo, three rows of flasks, the cauldron.
  tall: {
    width: 640,
    height: 1324,
    // The bottom of the first row and the distance between the rows,
    // a closed flask with its cork needs 255.
    firstRow: 480,
    rowStep: 282,
    // Shares of the free height: above the first row, between the rows.
    spareAbove: 0.12,
    spareStep: 0.12,
  },
  // Phones on the side, squares and computers: the logo, the flasks, the cauldron.
  wide: {
    width: 1150,
    height: 858,
    firstRow: 276,
    rowStep: 282,
    spareAbove: 0.4,
    spareStep: 0.15,
    // The smallest place to the left and to the right of the flasks.
    left: 190,
    right: 385,
  },
  cauldron: {
    // The cauldron together with the witch.
    size: { width: 400, height: 580 },
    // How much of its lower part may be hidden below the screen.
    sink: { tall: 115, wide: 15 },
    // The largest distance from the flasks on very wide screens.
    maxAway: 330,
  },
};

// Everything that can change between skins or during balancing lives here.
export const settings = {
  // The version for "npm run dev": 1 - packshot, 2 - misclick, see versions.js.
  version: 1,

  layout,

  // Colors from the bottom to the top of each flask, four at most. Every flask has some elixir,
  // the free places are needed for pouring. "-" is an empty flask. Check: npm run level
  level: 'AFFC FHC EEDB CCAE AAFE HHB GGHD DDG BBG',

  // The elixirs differ in brightness too, so they are easier to tell apart for color blind people.
  elixirs: {
    A: '#ffd23f',
    B: '#ee3350',
    C: '#45d6fa',
    D: '#9b40f0',
    E: '#2fcb70',
    F: '#ff8420',
    G: '#2b5df2',
    H: '#ffa6e0',
  },

  // Seconds between the hints of the hand, and without taps before the game ends.
  // An untouched game waits for the first tap without a limit. gameTime is for the whole game.
  timing: { hint: 3.5, idle: 15, gameTime: 90 },

  // Resolution of the canvas: limits for the start. If there are fewer frames per second
  // than minFrameRate, it goes down, see src/core/quality.js.
  quality: { maxPixelRatio: 2, maxPixels: 4e6, minFrameRate: 50 },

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
    // The color itself, its light side and its shade.
    button: ['#f5359a', '#ffb3de', '#8f0f58'],
    buttonFrame: ['#ffc933', '#fff6b8', '#c46a10'],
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
    title: 'WITCH ELIXIR',
    cta: 'PLAY NOW',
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

  cauldron: {
    // Light behind the witch and sparks per second when all elixirs are ready.
    glow: 0.45,
    sparks: 11,
    // Puffs of steam per second at the start and at the end.
    steam: { calm: 5, active: 14, alpha: 0.34 },
  },

  // Magic that flies from a finished flask to the cauldron: seconds and puffs per second.
  wisp: { time: 0.8, puffs: 55 },

  witch: {
    // Lists hold the color itself, its light side and its shade, they make her look round.
    colors: {
      hat: ['#7b45d6', '#d6b0ff', '#34176e'],
      ribbon: ['#ff9a2e', '#ffe0a0', '#a8440f'],
      gold: ['#ffd23f', '#fff6b0', '#c4700f'],
      skin: ['#ffd3b0', '#fff3e2', '#e08f72'],
      hair: ['#ff8a3c', '#ffd896', '#b13a1e'],
      dress: ['#e0489c', '#ffbfe2', '#7d1a68'],
      collar: ['#ffd23f', '#fff6b0', '#c4700f'],
      wood: ['#b9793f', '#f0c890', '#5a3020'],
      mouth: ['#9c2148', '#4a0c2c', '#9c2148'],
      brow: '#c24a20',
      gem: ['#3fd98a', '#c9ffe0', '#0f6a4a'],
      // Shadows between the parts.
      cast: '#4a1440',
      tongue: '#ff7d9c',
      lip: '#7a3040',
      cheek: '#ff7f92',
      white: '#ffffff',
      eyeShade: '#b9b2dc',
      dark: '#1a1030',
      iris: '#1f8f6a',
      irisLight: '#8df5b8',
      lash: '#3a1a2c',
    },
  },

  // The laboratory behind the game.
  lab: {
    colors: {
      wallLight: '#46387f',
      wall: '#2f2558',
      wallDark: '#171030',
      brick: '#4a3d80',
      brickLight: '#7d6fc0',
      chalk: '#8f82cf',
      stone: '#6a5d9c',
      stoneLight: '#a99be0',
      stoneShade: '#2a2050',
      skyTop: '#101a4a',
      skyBottom: '#3f5fae',
      moon: '#fff1c4',
      star: '#ffffff',
      iron: '#3b3560',
      ironLight: '#8d84c4',
      ironShade: '#14102a',
      // The first color of the brew.
      brew: '#3fd98a',
      // The brew itself is gray, its color comes from the elixirs.
      brewBase: '#dadada',
      brewLight: '#ffffff',
      brewShade: '#6e6e6e',
      covers: [
        { color: '#7a3560', light: '#c777a4', shade: '#34122e', width: 260, move: 0 },
        { color: '#2f6277', light: '#74b3c6', shade: '#10293a', width: 220, move: 14 },
        { color: '#6a4a9c', light: '#b094e0', shade: '#2a1850', width: 190, move: -10 },
      ],
      page: '#d9c9a8',
      pageShade: '#7a6470',
      gold: '#e0b050',
      wax: '#e6d9c8',
      waxLight: '#fff6e0',
      waxShade: '#94748c',
      brass: '#a8733a',
      brassLight: '#f0c880',
      brassShade: '#4a2a2c',
      lamp: '#ffb347',
      lampLight: '#fff0b8',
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
  vapor: { calm: 5, active: 13, alpha: 0.52 },

  sound: {
    // The names match the files in assets/sounds. The brew gets louder with every elixir.
    music: 0.28,
    brew: { calm: 0.35, active: 0.6 },
    effects: {
      click: 0.6,
      cork: 0.8,
      laugh: 0.8,
      lose: 0.6,
      magic: 0.35,
      pour: 1,
      splash: 0.55,
      take: 0.6,
      win: 0.6,
      wrong: 0.6,
    },
    // Every finished elixir sounds higher: semitones from the original sound.
    // These are the notes E G A C D E G A, they fit the music in A minor.
    magicNotes: [-4, -1, 1, 4, 6, 8, 11, 13],
  },
};
