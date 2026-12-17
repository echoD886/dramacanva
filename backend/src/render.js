import {
  PerspectiveCamera,
  BoxGeometry,
  SphereGeometry,
  CylinderGeometry,
  Vector3,
  Matrix4,
  Matrix3,
  Color,
} from 'three';
import { PNG } from 'pngjs';
import { scene } from './director.js';

const box = new BoxGeometry();
const ball = new SphereGeometry(0.5, 20, 14);
const taper = new CylinderGeometry(0.4, 0.5, 1, 20);
const sun = new Vector3(-0.6, 1, 0.55).normalize();

// A small CPU rasterizer keeps the preview independent of a display or GPU.
function raster(camera, width, height) {
  const image = new PNG({ width, height });
  const depth = new Float32Array(width * height).fill(Infinity);
  const view = camera.matrixWorldInverse;
  for (let i = 0; i < depth.length; i++) image.data.writeUInt32BE(0xe5edf0ff, i * 4);

  function draw(geometry, model, hex) {
    const color = new Color(hex).convertLinearToSRGB().multiplyScalar(255);
    const normal = new Matrix3().getNormalMatrix(model);
    const modelView = new Matrix4().multiplyMatrices(view, model);
    const { position, normal: normals } = geometry.attributes;
    const vertices = [];
    for (let i = 0; i < position.count; i++) {
      const p = new Vector3().fromBufferAttribute(position, i).applyMatrix4(modelView);
      const n = new Vector3().fromBufferAttribute(normals, i).applyNormalMatrix(normal);
      vertices.push({ p, light: 0.64 + 0.42 * Math.max(0, n.dot(sun)) + 0.09 * n.y });
    }
    // Clip before perspective division so floors extending behind the camera remain visible.
    function project({ p, light }) {
      const v = p.clone().applyMatrix4(camera.projectionMatrix);
      return { x: ((v.x + 1) * width) / 2, y: ((1 - v.y) * height) / 2, z: v.z, light };
    }
    const idx = geometry.index.array;
    for (let i = 0; i < idx.length; i += 3) {
      const polygon = [];
      let prev = vertices[idx[i + 2]];
      for (let j = 0; j < 3; j++) {
        const next = vertices[idx[i + j]];
        const inside = next.p.z <= -camera.near;
        if (inside !== prev.p.z <= -camera.near) {
          const t = (-camera.near - prev.p.z) / (next.p.z - prev.p.z);
          polygon.push(
            project({
              p: prev.p.clone().lerp(next.p, t),
              light: prev.light + t * (next.light - prev.light),
            }),
          );
        }
        if (inside) polygon.push(project(next));
        prev = next;
      }
      for (let j = 2; j < polygon.length; j++) triangle(polygon[0], polygon[j - 1], polygon[j]);
    }

    function triangle(a, b, c) {
      const dx = b.x - a.x,
        dy = b.y - a.y,
        ex = c.x - a.x,
        ey = c.y - a.y;
      const area = dx * ey - dy * ex;
      if (Math.abs(area) < 1e-8) return;
      const x0 = Math.max(0, Math.ceil(Math.min(a.x, b.x, c.x))),
        x1 = Math.min(width - 1, Math.max(a.x, b.x, c.x));
      const y0 = Math.max(0, Math.ceil(Math.min(a.y, b.y, c.y))),
        y1 = Math.min(height - 1, Math.max(a.y, b.y, c.y));
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) {
          const u = ((x - a.x) * ey - (y - a.y) * ex) / area,
            v = ((y - a.y) * dx - (x - a.x) * dy) / area;
          if (u < 0 || v < 0 || u + v > 1) continue;
          const at = y * width + x,
            z = a.z + (b.z - a.z) * u + (c.z - a.z) * v;
          if (z < -1 || z > 1 || z >= depth[at]) continue;
          depth[at] = z;
          const light = a.light + u * (b.light - a.light) + v * (c.light - a.light);
          image.data[4 * at] = Math.min(255, color.r * light);
          image.data[4 * at + 1] = Math.min(255, color.g * light);
          image.data[4 * at + 2] = Math.min(255, color.b * light);
        }
    }
  }
  return { draw, image };
}

function buildObject(draw, obj) {
  const { kind, color, position, yaw, size } = obj;
  const model = new Matrix4()
    .makeRotationY((yaw * Math.PI) / 180)
    .scale(new Vector3(...size))
    .setPosition(...position);
  function part(geometry, rgb, x, y, z, w, h, d, tilt = 0) {
    const local = new Matrix4()
      .makeRotationZ(tilt)
      .scale(new Vector3(w, h, d))
      .setPosition(x, y, z);
    draw(geometry, new Matrix4().multiplyMatrices(model, local), rgb);
  }
  if (kind === 'box' || kind === 'sphere')
    return part(kind === 'box' ? box : ball, color, 0, 0.5, 0, 1, 1, 1);
  const dark = '#283849';
  if (kind === 'actor') {
    part(ball, '#9f9e98', 0, 0.002, 0, 0.76, 0.006, 0.46);
    for (const side of [-1, 1]) {
      part(taper, dark, side * 0.11, 0.43, 0, 0.17, 0.78, 0.2);
      part(ball, '#1b2937', side * 0.11, 0.075, 0.035, 0.195, 0.15, 0.31);
      part(taper, color, side * 0.266, 1.14, 0, 0.145, 0.46, 0.16, side * 0.13);
      part(ball, '#e8c3a3', side * 0.3, 0.86, 0, 0.123, 0.22, 0.133);
    }
    part(taper, color, 0, 1.07, 0, 0.47, 0.61, 0.32);
    part(ball, color, 0, 1.34, 0, 0.56, 0.2, 0.32);
    part(taper, '#cf9e80', 0, 1.45, 0, 0.15, 0.18, 0.15);
    part(ball, '#efc7a7', 0, 1.625, 0, 0.335, 0.397, 0.35);
    part(ball, dark, 0, 1.735, -0.035, 0.36, 0.23, 0.365);
    part(ball, '#efb08a', 0, 1.61, 0.17, 0.056, 0.065, 0.065);
    return;
  }
  part(ball, '#a9a6a0', 0, 0.002, 0, 1.96, 0.006, 0.89);
  const bench = kind === 'bench',
    h = bench ? 0.45 : 0.76;
  part(box, color, 0, h, 0, 1.7, 0.09, bench ? 0.55 : 0.85);
  for (const x of [-0.68, 0.68])
    for (const z of [-0.18, 0.18]) part(box, dark, x, h / 2, z, 0.07, h, 0.07);
  if (bench) {
    for (const x of [-0.68, 0.68]) part(box, dark, x, 0.68, -0.25, 0.06, 0.5, 0.06);
    part(box, color, 0, 0.83, -0.23, 1.7, 0.25, 0.07);
  }
}

export function render(input) {
  const spec = scene.parse(input);
  const camera = new PerspectiveCamera(spec.camera.fov, 16 / 9, 0.03, 400);
  camera.position.set(...spec.camera.position);
  camera.lookAt(...spec.camera.target);
  camera.updateMatrixWorld();
  const { image, draw } = raster(camera, 1920, 1080);
  for (const obj of spec.objects) buildObject(draw, obj);
  // Resolve four samples per output pixel.
  const out = new PNG({ width: 960, height: 540 });
  for (let y = 0; y < out.height; y++)
    for (let x = 0; x < out.width; x++) {
      const base = 8 * (y * image.width + x),
        stride = 4 * image.width;
      for (let channel = 0; channel < 4; channel++) {
        const i = base + channel,
          d = image.data;
        out.data[4 * (y * out.width + x) + channel] =
          (d[i] + d[i + 4] + d[i + stride] + d[i + stride + 4]) / 4;
      }
    }
  return PNG.sync.write(out);
}
