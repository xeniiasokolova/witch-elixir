import { Mesh, MeshGeometry, Texture } from 'pixi.js';
import { createCanvas } from './volume';

/**
 * Turns a canvas into a texture. Pictures are painted larger than they are shown,
 * and the smaller copies (mipmaps) keep their edges smooth on any screen.
 */
export function createTexture(canvas) {
  return Texture.from({ resource: canvas, autoGenerateMipmaps: true, mipmapFilter: 'linear' });
}

/**
 * Shows a picture painted on a canvas, area is its place in game units.
 * It is one large triangle with the picture in its corner, the rest is transparent.
 * A sprite is made of two triangles, and a thin line was visible between them.
 */
export function createPicture(texture, { left, top, width, height }) {
  const geometry = new MeshGeometry({
    positions: new Float32Array([left, top, left + width * 2, top, left, top + height * 2]),
    uvs: new Float32Array([0, 0, 2, 0, 0, 2]),
    indices: new Uint32Array([0, 1, 2]),
  });
  return new Mesh({ geometry, texture });
}

const textures = new Map();

/** The texture is painted once, even if several scenes show the same picture. */
export function paintTexture(area, paint, colors) {
  if (!textures.has(paint)) {
    const { canvas, context } = createCanvas(area);
    paint(context, colors);
    textures.set(paint, createTexture(canvas));
  }
  return textures.get(paint);
}

/** Paints a picture with the given colors. */
export function paintPicture(area, paint, colors) {
  return createPicture(paintTexture(area, paint, colors), area);
}
