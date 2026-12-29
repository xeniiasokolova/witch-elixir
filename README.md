# Witch Elixir

A playable ad in the liquid sort genre. The witch stirs her brew and waits for the elixirs, but they are all mixed up. Sort them so that every flask holds a single color, and the magic works.

**[▶ Play in the browser](https://xeniiasokolova.github.io/witch-elixir/)**, on a phone or a computer. There is also a [version with the misclick layer](https://xeniiasokolova.github.io/witch-elixir/misclick/).

<img src="docs/preview.webp" width="270" alt="Gameplay from the first pour to the packshot">

## Highlights

- **One HTML file, 1.3 MB.** Code, graphics and sound are embedded, and the game makes no network requests while it runs.
- **Liquid that behaves like liquid.** It stays level in a tilted flask, keeps its volume, sloshes and pours in a stream.
- **Almost no image files.** The witch, the laboratory and the flasks are painted by code when the game starts, only the logo is a picture.
- **Builds for nine ad networks** with one command, from AppLovin and Unity to Google and TikTok.
- **About 30 seconds** from the first touch to the packshot with a call to action.
- **Any screen.** Portrait and landscape, touch and mouse, full page or inside an iframe.
- **Easy to reskin.** The level, colors, texts, sizes and volume live in [src/settings.js](src/settings.js).

Built with PixiJS 8, JavaScript, GLSL, Vite and the Web Audio API.

![The first hint, a pour, the happy witch and the packshot](docs/screenshots.webp)

## How it works

**Liquid.** The inside of a flask is a polygon. When the flask tilts, a horizontal line cuts it, and [the height of the line](src/utils/liquid.js) is chosen so that the area of every layer stays the same. The same geometry tells how far to tilt the flask until the liquid reaches its lip. A [shader](src/shaders/liquid.frag) adds waves, bubbles and ripples from the stream.

**Hints that never mislead.** An [A* solver](src/game/solver.js) looks for the shortest way to the victory from any position, and the hand shows its next move. The search is [spread over several frames](src/game/hint.js), so it does not make the animation stutter. It also notices when the player is stuck.

**Painted by code.** Hair is made of [strands between two curves](src/utils/locks.js), and [soft inner shadows](src/utils/volume.js) make flat shapes look round. Every picture is painted once and then drawn as a texture.

**Smooth on weak devices.** The still background is stored as a single picture, and the game [lowers its resolution](src/core/quality.js) if there are too few frames per second.

## Run it locally

Requires Node.js 22.12 or newer.

```bash
npm install
npm run dev             # local server
npm run dev -- --host   # also opens on a phone in the same Wi-Fi network
npm run build           # every version for every ad network
npm run build -- unity  # only the listed networks
npm run level           # checks that the level can be solved
```

## Versions

The same game is built with two endings:

| Id | Version | After the game |
|---|---|---|
| 1 | `packshot` | The packshot appears by itself |
| 2 | `misclick` | A tap anywhere opens the store, the packshot is shown on return |

Versions and their settings are listed in [src/versions.js](src/versions.js), and `npm run build` builds all of them. The version for `npm run dev` is chosen by id in [src/settings.js](src/settings.js).

## Ad networks

The result is saved to `dist/<version>/<network>/`.

| Network | Package | Store call |
|---|---|---|
| `web` | `index.html` | A new tab, for the portfolio page |
| `applovin` | `index.html` | `mraid.open(url)` |
| `unity` | `index.html` | `mraid.open(url)` |
| `facebook` | `index.html`, up to 2 MB | `FbPlayableAd.onCTAClick()` |
| `moloco` | `index.html` | `FbPlayableAd.onCTAClick()` |
| `google` | ZIP | `ExitApi.exit()` |
| `liftoff` | `index.html` | `Liftoff.open()` or `mraid.open()` |
| `vungle` | `ad.html` | `download` message to the parent page |
| `mintegral` | ZIP, the folder and the file share its name | `install()` |
| `tiktok` | ZIP with `config.json` | `openAppStore()` |

- The calls of each network live in [src/networks](src/networks), and a build contains only the ones it needs.
- Package formats, size limits and page tags are listed in [tools/networks.mjs](tools/networks.mjs). The build stops if a file is too large or contains something the network rejects.
- The game waits until the ad is visible, pauses with the sound when it is covered, and in AppLovin and Unity the very first tap starts the game instead of opening the store.
- Unity gets only the `packshot` version, because it allows the store to open only from a visible button.
- Store links for AppLovin and Unity are set in `storeUrls` in [src/settings.js](src/settings.js). The other networks take the link from the ad account.

## Project structure

```
assets/
  images/      logo
  sounds/      music and sound effects
  CREDITS.md   authors and licenses
src/
  main.js      entry point
  settings.js  current version, level, colors, texts, volume
  versions.js  versions of the playable and their settings
  core/        screen layout, resolution, sound, image loading, version
  networks/    calls of each ad network
  game/        rules, solver and hints, they know nothing about the graphics
  scenes/      game and packshot
  entities/    flasks, liquid, pours, witch, cauldron, background, effects
  shaders/     look of the liquid
  ui/          logo, buttons, hint hand, misclick layer
  utils/       geometry of the liquid, painting tools
docs/          cover, preview and screenshots
tools/         developer scripts: builds for ad networks, level check
```

## Publishing

Every push to `main` builds the game and publishes it to GitHub Pages, see [.github/workflows/pages.yml](.github/workflows/pages.yml). The site also serves [portfolio.json](portfolio.json) with the description, cover and video preview for the portfolio page.

## Credits

All sounds and music are CC0, the logo font is under the Open Font License. Authors and sources are listed in [assets/CREDITS.md](assets/CREDITS.md).
