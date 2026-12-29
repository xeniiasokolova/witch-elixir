import { network } from '#network';
import { Application, Container } from 'pixi.js';
import { settings } from './settings';
import { Background } from './entities/Background';
import { GameScene } from './scenes/GameScene';
import { Packshot } from './scenes/Packshot';
import { loadImages } from './core/images';
import { applyLayout, createLayout } from './core/layout';
import { Quality, startResolution } from './core/quality';
import { sound } from './core/sound';
import { version } from './core/version';
import { Hud } from './ui/Hud';
import { MisclickLayer } from './ui/MisclickLayer';

async function start() {
  const host = document.querySelector('#app');
  if (!host) throw new Error('#app element is missing');

  const app = new Application();
  try {
    await app.init({
      // Follow the container, not the window, so the game also fits an iframe.
      resizeTo: host,
      background: settings.colors.background,
      preference: 'webgl',
      antialias: true,
      autoDensity: true,
      resolution: startResolution(host),
    });
  } catch {
    // Without WebGL there is no game, but the ad still shows the logo and the button.
    new Hud(() => network.openStore()).showGame();
    return;
  }
  host.appendChild(app.canvas);

  const root = new Container();
  app.stage.addChild(root);
  let layout = createLayout(app.screen);
  applyLayout(layout, root);

  void sound.load();
  const images = await loadImages();
  const background = new Background(app.renderer);
  background.arrange(layout);
  root.addChild(background.view);
  const quality = new Quality(app.renderer);
  let packshot = null;

  const misclick = new MisclickLayer();
  const hud = new Hud(() => {
    // After the game this button works the same way as a tap on the layer.
    if (misclick.active) misclick.tap();
    else if (network.needsGameFirst && game.state === 'ready') game.start();
    else network.openStore();
  });

  const showPackshot = (result) => {
    packshot = new Packshot(result, images.logo, layout);
    root.addChild(packshot.view);
    hud.showPackshot();
    sound.finish();
  };

  const endGame = (result) => {
    network.gameEnd();
    if (!version.misclickLayer) {
      showPackshot(result);
      return;
    }
    misclick.show(() => {
      network.openStore();
      // The player is in the store now and sees the packshot after coming back.
      showPackshot(result);
    });
  };

  const game = new GameScene(layout, endGame);
  root.addChild(game.view);
  hud.showGame();
  // Lets the browser console inspect the game, removed from the final build.
  if (import.meta.env.DEV) Object.assign(window, { app, game, background });

  app.renderer.on('resize', () => {
    layout = createLayout(app.screen);
    applyLayout(layout, root);
    background.arrange(layout);
    game.arrange(layout);
    packshot?.arrange(layout);
  });

  app.canvas.addEventListener('pointerdown', (event) => {
    game.start();
    // From the pixels of the screen to the units of the game area.
    const { left, top } = app.canvas.getBoundingClientRect();
    game.tap(root.toLocal({ x: event.clientX - left, y: event.clientY - top }));
  });

  // Phones allow sound only when the finger is lifted, computers on press.
  for (const event of ['pointerdown', 'pointerup']) {
    window.addEventListener(event, () => sound.unlock());
  }

  app.ticker.add((ticker) => {
    const dt = ticker.deltaMS / 1000;
    background.update(dt);
    game.update(dt);
    packshot?.update(dt);
    // The packshot has its own cauldron with the witch and hides the game.
    game.view.alpha = 1 - (packshot?.view.alpha ?? 0);
    quality.update(ticker.elapsedMS / 1000);
  });

  const updatePause = () => {
    const paused = document.hidden || !network.isVisible();
    sound.setPaused(paused);
    if (paused) app.ticker.stop();
    else app.ticker.start();
  };
  document.addEventListener('visibilitychange', updatePause);
  network.onVisibilityChange(updatePause);
  updatePause();

  network.gameReady();
}

document.body.style.background = settings.colors.background;
network.whenReady(() => void start());
