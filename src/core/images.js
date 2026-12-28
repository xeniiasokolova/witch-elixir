import { Texture } from 'pixi.js';
import logo from '../../assets/images/logo.webp';

/** Images are embedded into the build, so loading takes no requests. */
export async function loadImages() {
  return { logo: await loadTexture(logo) };
}

async function loadTexture(url) {
  const image = new Image();
  image.src = url;
  await image.decode();
  return Texture.from(image);
}
