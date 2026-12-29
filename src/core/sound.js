import { settings } from '../settings';

const files = import.meta.glob('../../assets/sounds/*.mp3', {
  eager: true,
  query: '?url',
  import: 'default',
});

// Files that repeat without an end, and their length in seconds. Such a file has its beginning
// once more at the end. Looping inside of it avoids the short silence that MP3 encoders add.
const LOOPS = { music: 48, brew: 6.6 };
const LOOP_START = 0.1;

// The name of the file is the name of the sound. Several files with a number at the end,
// like pour1 and pour2, are picked at random, so repeated effects sound alive.
const sounds = {};
for (const [path, url] of Object.entries(files)) {
  const name = path.match(/(\w+?)\d*\.mp3$/)[1];
  (sounds[name] ??= []).push(url);
}

const MIN_REPEAT_INTERVAL = 0.06;

class Sound {
  muted = false;
  /** After the game nothing sounds any more. */
  finished = false;
  context = null;
  /** All sounds go through this node, so one value mutes everything. */
  output = null;
  buffers = new Map();
  lastPlayed = new Map();
  /** Volume of the loops that have to play, some of them may still wait for the first touch. */
  wantedLoops = new Map();
  /** Loops that are playing: the source and its volume. */
  loops = new Map();

  /** Decodes everything in advance. The game does not have to wait for it. */
  async load() {
    const decoder = new OfflineAudioContext(1, 1, 44100);
    await Promise.all(
      Object.values(files).map(async (url) => {
        this.buffers.set(url, await decoder.decodeAudioData(toArrayBuffer(await fetchData(url))));
      }),
    );
    this.playLoops();
  }

  /** Browsers allow sound only after a touch, so this is called on each one. */
  unlock() {
    if (this.finished) return;
    if (!this.context) {
      this.context = new AudioContext();
      this.output = new GainNode(this.context, { gain: this.muted ? 0 : 1 });
      this.output.connect(this.context.destination);
      this.playLoops();
    }
    if (this.context.state !== 'running') void this.context.resume();
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.output) this.output.gain.value = muted ? 0 : 1;
  }

  setPaused(paused) {
    if (this.finished) return;
    if (paused) void this.context?.suspend();
    else void this.context?.resume();
  }

  /** Fades everything out for good: the packshot is silent. */
  finish(fadeTime = 0.4) {
    this.finished = true;
    if (!this.context) return;
    const now = this.context.currentTime;
    const { gain } = this.output;
    gain.setValueAtTime(gain.value, now);
    gain.linearRampToValueAtTime(0, now + fadeTime);
    setTimeout(() => void this.context.close(), fadeTime * 1000 + 100);
  }

  /**
   * rate changes the speed and the pitch together, delay is in seconds.
   * Returns a function that stops the sound before its end.
   */
  play(name, { rate = 1, delay = 0 } = {}) {
    const { context } = this;
    const silence = () => {};
    if (this.finished || context?.state !== 'running') return silence;
    const now = context.currentTime;
    if (now - (this.lastPlayed.get(name) ?? -1) < MIN_REPEAT_INTERVAL) return silence;

    const variants = sounds[name];
    const buffer = this.buffers.get(variants[Math.floor(Math.random() * variants.length)]);
    if (!buffer) return silence;
    this.lastPlayed.set(name, now);

    const source = new AudioBufferSourceNode(context, { buffer, playbackRate: rate });
    const gain = new GainNode(context, { gain: settings.sound.effects[name] });
    source.connect(gain).connect(this.output);
    source.start(now + delay);
    return (fadeTime) => this.fadeOut(source, gain, fadeTime);
  }

  /** Starts a loop or changes its volume. */
  loop(name, volume) {
    this.wantedLoops.set(name, volume);
    this.playLoops();
    this.loops.get(name)?.gain.gain.setTargetAtTime(volume, this.context.currentTime, 0.3);
  }

  stopLoop(name, fadeTime = 0.4) {
    this.wantedLoops.delete(name);
    const loop = this.loops.get(name);
    if (!loop) return;
    this.loops.delete(name);
    this.fadeOut(loop.source, loop.gain, fadeTime);
  }

  playLoops() {
    if (!this.context) return;
    for (const [name, volume] of this.wantedLoops) {
      const buffer = this.buffers.get(sounds[name][0]);
      if (!buffer || this.loops.has(name)) continue;
      const gain = new GainNode(this.context, { gain: volume });
      const source = new AudioBufferSourceNode(this.context, {
        buffer,
        loop: true,
        loopStart: LOOP_START,
        loopEnd: LOOP_START + LOOPS[name],
      });
      source.connect(gain).connect(this.output);
      source.start(0, LOOP_START);
      this.loops.set(name, { source, gain });
    }
  }

  fadeOut(source, { gain }, fadeTime) {
    const now = this.context.currentTime;
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(gain.value, now);
    gain.linearRampToValueAtTime(0, now + fadeTime);
    source.stop(now + fadeTime);
  }
}

/** In the build the files are embedded as data URLs and need no requests. */
async function fetchData(url) {
  if (url.startsWith('data:')) return url.slice(url.indexOf(',') + 1);
  return (await fetch(url)).arrayBuffer();
}

function toArrayBuffer(data) {
  if (typeof data !== 'string') return data;
  return Uint8Array.from(atob(data), (char) => char.charCodeAt(0)).buffer;
}

export const sound = new Sound();
