import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { syncMeshToBody } from './physics.js';
import { spawnObstacles } from './obstacles.js';

function createPastelGroundTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#e7efe8';
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = 'rgba(100, 130, 120, 0.22)';
  ctx.lineWidth = 3;
  ctx.strokeRect(0, 0, 512, 512);

  ctx.strokeStyle = 'rgba(100, 130, 120, 0.1)';
  ctx.lineWidth = 1.5;
  for (let i = 128; i < 512; i += 128) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(90, 90);
  tex.anisotropy = 8;
  return tex;
}

/**
 * Sets up the anime-pastel Three.js scene, renderer, directional sun shadows,
 * thick-box proving ground, and drive-over obstacles.
 */
export function createWorld(canvas, physics) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#cde7ff');
  scene.fog = new THREE.Fog('#cde7ff', 95, 260);

  const hemiLight = new THREE.HemisphereLight('#fff7fb', '#d9c6b8', 1.05);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight('#fff4e0', 1.85);
  sunLight.position.set(35, 55, 30);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 5;
  sunLight.shadow.camera.far = 160;
  const d = 48;
  sunLight.shadow.camera.left = -d;
  sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d;
  sunLight.shadow.camera.bottom = -d;
  scene.add(sunLight);
  scene.add(sunLight.target);

  const groundGeo = new THREE.PlaneGeometry(520, 520);
  const groundMat = new THREE.MeshStandardMaterial({
    map: createPastelGroundTexture(),
    roughness: 0.85,
    metalness: 0.02
  });
  const groundMesh = new THREE.Mesh(groundGeo, groundMat);
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.receiveShadow = true;
  scene.add(groundMesh);

  // Thick static box ground prevents raycast misses near y=0
  const groundBody = new CANNON.Body({
    mass: 0,
    material: physics.materials.groundMat,
    shape: new CANNON.Box(new CANNON.Vec3(260, 2, 260)),
    position: new CANNON.Vec3(0, -2, 0)
  });
  physics.world.addBody(groundBody);

  const dynamicBoxes = spawnObstacles(scene, physics);

  function update(targetPos) {
    sunLight.position.set(targetPos.x + 35, 55, targetPos.z + 30);
    sunLight.target.position.copy(targetPos);
    for (const item of dynamicBoxes) {
      syncMeshToBody(item.mesh, item.body);
    }
  }

  function resize() {
    renderer.setSize(window.innerWidth, window.innerHeight);
  }

  return { scene, renderer, update, resize };
}
