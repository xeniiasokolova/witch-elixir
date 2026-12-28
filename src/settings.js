// Where the "play now" buttons lead. AppLovin and Unity take the link for the phone,
// the other ad networks know the app from the ad account.
export const storeUrls = {
  web: 'https://github.com/xeniiasokolova/frog-elixir',
  // Replace with the App Store and Google Play pages of the promoted game.
  ios: 'https://github.com/xeniiasokolova/frog-elixir',
  android: 'https://github.com/xeniiasokolova/frog-elixir',
};

// The game has its own arrangement for each orientation. The area is fitted into the screen,
// all coordinates and sizes in the game use its units.
const layouts = {
  portrait: {
    width: 720,
    height: 1280,
    frog: { x: 360, y: 400 },
    // Flasks stand on the shelves: y is the shelf, flasks are centered around x.
    shelves: { x: 360, y: [820, 1190], gap: 190, perShelf: 3 },
    packshot: { logo: 310, logoWidth: 500, message: 570, button: 900, replay: 1070 },
  },
  landscape: {
    width: 1280,
    height: 720,
    frog: { x: 1130, y: 420 },
    shelves: { x: 600, y: [640], gap: 140, perShelf: 6 },
    packshot: { logo: 160, logoWidth: 380, message: 330, button: 470, replay: 610 },
  },
};

// Everything that can change between skins or during balancing lives here.
export const settings = {
  // The version for "npm run dev": 1 - packshot, 2 - misclick, see versions.js.
  version: 1,

  layouts,

  // Caps the canvas resolution on high-density screens to keep the frame rate up.
  maxPixelRatio: 2,

  colors: {
    background: '#2c2350',
    shelf: '#8a5a3c',
    shelfEdge: '#5e3a28',
    glass: '#cfe4ff',
    frog: '#63c94f',
    ctaButton: '#35c759',
    ctaButtonEdge: '#1f8f3b',
    overlay: '#120c26',
    text: '#ffffff',
    textOutline: '#1c1438',
  },

  texts: {
    font: 'Arial, Helvetica, sans-serif',
    title: 'FROG ELIXIR',
    win: 'SPELL BROKEN!',
    lose: 'SO CLOSE!',
    cta: 'PLAY NOW',
    replay: '↻ Replay',
  },

  flask: { width: 104, height: 300 },

  sound: {
    music: 0.35,
    // Volume of each effect, the names match the files in assets/sounds.
    effects: { click: 0.6 },
  },
};
