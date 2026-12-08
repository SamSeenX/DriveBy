import * as THREE from 'three';

/**
 * Manages the Three.js renderer, scene lighting, fog, and dynamic map loading.
 */
export function createWorld(canvas) {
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

  let currentMap = null;

  function loadMap(mapSpec, physics) {
    currentMap?.destroy();
    scene.background.set(mapSpec.skyColor);
    scene.fog.color.set(mapSpec.skyColor);
    currentMap = mapSpec.build(scene, physics);
  }

  function update(targetPos) {
    sunLight.position.set(targetPos.x + 35, 55, targetPos.z + 30);
    sunLight.target.position.copy(targetPos);
    currentMap?.update();
  }

  function resize() {
    renderer.setSize(window.innerWidth, window.innerHeight);
  }

  return { scene, renderer, loadMap, update, resize };
}
