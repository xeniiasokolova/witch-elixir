import { settings } from '../settings';

const files = import.meta.glob('../../assets/sounds/*.mp3', {
  eager: true,
  query: '?url',
  import: 'default',
});

// The name of the file is the name of the effect. Several files with a number at the end,
// like pour1 and pour2, are picked at random, so repeated effects sound alive.
const effects = {};
let music = null;
for (const [path, url] of Object.entries(files)) {
  const name = path.match(/(\w+?)\d*\.mp3$/)[1];
  if (name === 'music') music = url;
  else (effects[name] ??= []).push(url);
}

// The file repeats its beginning at the end. Looping inside of it avoids
// the short silence that MP3 encoders add to the edges.
const LOOP_START = 0.1;
const LOOP_LENGTH = 41.7959;
const MIN_REPEAT_INTERVAL = 0.06;

class Sound {
  muted = false;
  context = null;
  /** All sounds go through this node, so one value mutes everything. */
  output = null;
  buffers = new Map();
  lastPlayed = new Map();
  musicWanted = false;
  musicSource = null;
  musicGain = null;

  /** Decodes everything in advance. The game does not have to wait for it. */
  async load() {
    const decoder = new OfflineAudioContext(1, 1, 44100);
    await Promise.all(
      Object.values(files).map(async (url) => {
        this.buffers.set(url, await decoder.decodeAudioData(toArrayBuffer(await fetchData(url))));
      }),
    );
    if (this.musicWanted) this.startMusic();
  }

  /** Browsers allow sound only after a touch, so this is called on each one. */
  unlock() {
    if (!this.context) {
      this.context = new AudioContext();
      this.output = new GainNode(this.context, { gain: this.muted ? 0 : 1 });
      this.output.connect(this.context.destination);
      if (this.musicWanted) this.startMusic();
    }
    if (this.context.state !== 'running') void this.context.resume();
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.output) this.output.gain.value = muted ? 0 : 1;
  }

  setPaused(paused) {
    if (paused) void this.context?.suspend();
    else void this.context?.resume();
  }

  play(name) {
    const { context } = this;
    if (context?.state !== 'running') return;
    const now = context.currentTime;
    if (now - (this.lastPlayed.get(name) ?? -1) < MIN_REPEAT_INTERVAL) return;

    const variants = effects[name];
    const buffer = this.buffers.get(variants[Math.floor(Math.random() * variants.length)]);
    if (!buffer) return;
    this.lastPlayed.set(name, now);

    const source = new AudioBufferSourceNode(context, { buffer });
    const gain = new GainNode(context, { gain: settings.sound.effects[name] });
    source.connect(gain).connect(this.output);
    source.start();
  }

  startMusic() {
    this.musicWanted = true;
    const buffer = this.buffers.get(music);
    if (!this.context || !buffer || this.musicSource) return;
    this.musicGain = new GainNode(this.context, { gain: settings.sound.music });
    this.musicSource = new AudioBufferSourceNode(this.context, {
      buffer,
      loop: true,
      loopStart: LOOP_START,
      loopEnd: LOOP_START + LOOP_LENGTH,
    });
    this.musicSource.connect(this.musicGain).connect(this.output);
    this.musicSource.start(0, LOOP_START);
  }

  stopMusic(fadeTime = 0.4) {
    this.musicWanted = false;
    if (!this.context || !this.musicSource || !this.musicGain) return;
    const end = this.context.currentTime + fadeTime;
    this.musicGain.gain.setValueAtTime(settings.sound.music, this.context.currentTime);
    this.musicGain.gain.linearRampToValueAtTime(0, end);
    this.musicSource.stop(end);
    this.musicSource = null;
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
