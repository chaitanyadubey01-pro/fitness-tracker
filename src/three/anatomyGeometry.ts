import * as THREE from 'three';

/**
 * Generates an organic lofted anatomical mesh by sweeping elliptical
 * cross-sections along the Y axis, with optional X/Z center offsets
 * and subtle shaping curves so muscles hug the skeletal form realistically
 * instead of appearing as floating spheres.
 */
export interface LoftProfilePoint {
  y: number;
  rx: number;
  rz: number;
  cx?: number;
  cz?: number;
  /** Optional anterior/posterior flattening (-1..1) */
  flattenFront?: number;
}

export function createLoftedGeometry(
  profile: LoftProfilePoint[],
  radialSegments = 20
): THREE.BufferGeometry {
  const rings = profile.length;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i < rings; i++) {
    const p = profile[i];
    const v = i / (rings - 1);
    const cx = p.cx ?? 0;
    const cz = p.cz ?? 0;
    const flat = p.flattenFront ?? 0;

    for (let j = 0; j <= radialSegments; j++) {
      const u = j / radialSegments;
      const theta = u * Math.PI * 2;
      const cos = Math.cos(theta);
      const sin = Math.sin(theta);

      let z = sin * p.rz;
      if (flat !== 0 && sin > 0) {
        z *= 1 - flat * 0.45 * sin;
      }
      positions.push(cx + cos * p.rx, p.y, cz + z);
      uvs.push(u, v);
    }
  }

  const stride = radialSegments + 1;
  for (let i = 0; i < rings - 1; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const a = i * stride + j;
      const b = a + stride;
      const c = b + 1;
      const d = a + 1;
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * Generates a curved anatomical muscle pad that tapers smoothly at ends
 * and curves along the body shell (ideal for pecs, lats, abs, delts, quads).
 */
export function createSculptedMuscleGeometry(
  lengthY: number,
  widthX: number,
  depthZ: number,
  curveX = 0,
  curveZ = 0,
  taperTop = 0.75,
  taperBottom = 0.65,
  radialSegments = 16,
  heightSegments = 10
): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1, radialSegments, heightSegments);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i); // -1..1
    let z = pos.getZ(i);

    // Taper smoothly top/bottom
    const t = (y + 1) * 0.5; // 0 bottom .. 1 top
    const taper = taperBottom + (taperTop - taperBottom) * t;
    const midBulge = Math.sin(t * Math.PI);

    x = x * widthX * (0.45 + 0.55 * taper) + curveX * (x * x) * midBulge;
    y = y * (lengthY * 0.5);
    // Flatten inner facing slightly so muscle sits flush on torso/limb
    if (z < 0) {
      z = z * depthZ * 0.55;
    } else {
      z = z * depthZ * (0.75 + 0.3 * midBulge);
    }
    z += curveZ * (1 - x * x);

    pos.setXYZ(i, x, y, z);
  }

  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds the neutral athletic mannequin base torso/head/pelvis loft profiles.
 */
export const TORSO_PROFILE: LoftProfilePoint[] = [
  { y: -0.06, rx: 0.215, rz: 0.145, cz: -0.01 },
  { y: 0.08, rx: 0.235, rz: 0.15, cz: 0.0 },
  { y: 0.22, rx: 0.21, rz: 0.135, cz: 0.008 },
  { y: 0.38, rx: 0.20, rz: 0.132, cz: 0.012 },
  { y: 0.54, rx: 0.245, rz: 0.152, cz: 0.014 },
  { y: 0.72, rx: 0.30, rz: 0.165, cz: 0.01, flattenFront: 0.2 },
  { y: 0.88, rx: 0.315, rz: 0.155, cz: 0.0, flattenFront: 0.25 },
  { y: 1.00, rx: 0.235, rz: 0.125, cz: -0.005 },
  { y: 1.08, rx: 0.105, rz: 0.098, cz: -0.005 },
];

export const HEAD_PROFILE: LoftProfilePoint[] = [
  { y: 1.07, rx: 0.092, rz: 0.092, cz: -0.004 },
  { y: 1.22, rx: 0.084, rz: 0.088, cz: 0.005 },
  { y: 1.27, rx: 0.06, rz: 0.072, cz: 0.032 }, // jawline start
  { y: 1.35, rx: 0.108, rz: 0.132, cz: 0.025 },
  { y: 1.46, rx: 0.128, rz: 0.145, cz: 0.012 },
  { y: 1.57, rx: 0.122, rz: 0.138, cz: 0.0 },
  { y: 1.65, rx: 0.088, rz: 0.102, cz: -0.008 },
  { y: 1.69, rx: 0.015, rz: 0.018, cz: -0.01 },
];

export const THIGH_PROFILE: LoftProfilePoint[] = [
  { y: 0.0, rx: 0.118, rz: 0.122, cz: 0.0 },
  { y: -0.14, rx: 0.124, rz: 0.128, cz: 0.008 },
  { y: -0.34, rx: 0.116, rz: 0.120, cz: 0.012 },
  { y: -0.58, rx: 0.092, rz: 0.096, cz: 0.008 },
  { y: -0.74, rx: 0.076, rz: 0.080, cz: 0.005 },
  { y: -0.82, rx: 0.068, rz: 0.072, cz: 0.0 },
];

export const SHIN_PROFILE: LoftProfilePoint[] = [
  { y: -0.82, rx: 0.068, rz: 0.072, cz: 0.0 },
  { y: -0.96, rx: 0.076, rz: 0.082, cz: -0.016 },
  { y: -1.14, rx: 0.072, rz: 0.078, cz: -0.018 },
  { y: -1.36, rx: 0.050, rz: 0.055, cz: -0.008 },
  { y: -1.49, rx: 0.044, rz: 0.050, cz: 0.0 },
];

export const UPPER_ARM_PROFILE: LoftProfilePoint[] = [
  { y: 0.0, rx: 0.072, rz: 0.072 },
  { y: -0.12, rx: 0.076, rz: 0.076 },
  { y: -0.30, rx: 0.068, rz: 0.068 },
  { y: -0.46, rx: 0.056, rz: 0.056 },
  { y: -0.54, rx: 0.052, rz: 0.052 },
];

export const FOREARM_PROFILE: LoftProfilePoint[] = [
  { y: -0.54, rx: 0.054, rz: 0.054 },
  { y: -0.66, rx: 0.060, rz: 0.058 },
  { y: -0.82, rx: 0.048, rz: 0.045 },
  { y: -0.98, rx: 0.036, rz: 0.032 },
  { y: -1.04, rx: 0.033, rz: 0.028 },
];
