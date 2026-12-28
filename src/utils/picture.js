import { Mesh, MeshGeometry } from 'pixi.js';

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
