import { settings } from '../settings';

// Seconds of every measurement.
const PERIOD = 1;

/** The resolution to start with: sharp, but not too many pixels on a large screen. */
export function startResolution({ clientWidth, clientHeight }) {
  const { maxPixelRatio, maxPixels } = settings.quality;
  const limit = Math.sqrt(maxPixels / Math.max(1, clientWidth * clientHeight));
  return Math.min(window.devicePixelRatio, maxPixelRatio, Math.max(1, limit));
}

/** Watches the frame rate and lowers the resolution if the device is too slow. */
export class Quality {
  time = 0;
  frames = 0;
  /** The first second belongs to the loading and is not measured. */
  isWarm = false;
  /** Resolution and frame rate before the last change. */
  previous = null;
  isDone = false;

  constructor(renderer) {
    this.renderer = renderer;
  }

  update(dt) {
    if (this.isDone) return;
    this.time += dt;
    this.frames++;
    if (this.time < PERIOD) return;
    const rate = this.frames / this.time;
    this.time = 0;
    this.frames = 0;
    if (this.isWarm) this.check(rate);
    this.isWarm = true;
  }

  check(rate) {
    const { resolution } = this.renderer;
    // Some phones limit the frame rate to save the battery. A smaller picture does not help
    // there, so it gets sharp again.
    if (this.previous && rate < this.previous.rate * 1.1) {
      this.setResolution(this.previous.resolution);
      this.isDone = true;
      return;
    }
    this.previous = null;
    if (rate > settings.quality.minFrameRate || resolution <= 1) return;
    this.previous = { resolution, rate };
    this.setResolution(Math.max(1, resolution * 0.75));
  }

  setResolution(value) {
    const { width, height } = this.renderer.screen;
    this.renderer.resize(width, height, value);
    // The change itself takes time, so the next second is not measured.
    this.isWarm = false;
  }
}
