import * as THREE from 'three';

/**
 * Creates a smooth PBR MeshStandardMaterial (no cel-shading or outline shells)
 * while keeping the rounded, toyish beveled geometry helpers.
 */
export function createToonMat(color, emissive = null, emissiveIntensity = 0) {
  const opts = {
    color,
    roughness: 0.42,
    metalness: 0.14
  };
  if (emissive) {
    opts.emissive = emissive;
    opts.emissiveIntensity = emissiveIntensity;
  }
  return new THREE.MeshStandardMaterial(opts);
}

export function addOutline(mesh) {
  return mesh;
}

/**
 * Creates a rounded, beveled box mesh for chunky toyish proportions.
 */
export function makeRoundedBox(w, h, d, radius, mat, x, y, z) {
  const r = Math.min(radius, w * 0.25, h * 0.25, d * 0.25);
  const hw = Math.max(0.005, w / 2 - r);
  const hh = Math.max(0.005, h / 2 - r);

  const shape = new THREE.Shape();
  shape.moveTo(-hw, -hh);
  shape.lineTo(hw, -hh);
  shape.lineTo(hw, hh);
  shape.lineTo(-hw, hh);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.02, d - r * 2),
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: r,
    bevelThickness: r
  });
  geo.center();

  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

export function makeToonCyl(r, h, mat, x, y, z, rx = 0, rz = 0, _outline = false, seg = 18) {
  const geo = new THREE.CylinderGeometry(r, r, h, seg);
  if (rx) geo.rotateX(rx);
  if (rz) geo.rotateZ(rz);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  return mesh;
}
