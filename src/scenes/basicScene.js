import * as THREE from "../vendor/three.module.js";
import { FirstPersonController } from "../controls/firstPersonController.js";
import { createPistolViewModel } from "../models/pistolViewModel.js";
import {
  clampCircleCount,
  clampCircleRadius,
  createNearbyCirclePlacement,
  createUniformCirclePlacements
} from "../utils/circleField.js";
import { clampDevicePixelRatio } from "../utils/display.js";
import { getRecoilDurationSeconds, getRecoilFrame } from "../utils/recoil.js";
import { clampDeltaSeconds } from "../utils/time.js";
import { getWeaponHoldTransform } from "../utils/viewModel.js";

export function createBasicScene(container, options = {}) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xe2e8f0);

  const camera = new THREE.PerspectiveCamera(65, 1, 0.1, 150);
  camera.position.set(0, 2.2, 12);
  scene.add(camera);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(clampDevicePixelRatio(window.devicePixelRatio));
  renderer.shadowMap.enabled = true;
  container.append(renderer.domElement);

  const controller = new FirstPersonController(camera, renderer.domElement);

  const ambient = new THREE.AmbientLight(0xffffff, 0.75);
  scene.add(ambient);

  const directional = new THREE.DirectionalLight(0xffffff, 1.2);
  directional.position.set(8, 14, 10);
  directional.castShadow = true;
  directional.shadow.mapSize.set(2048, 2048);
  scene.add(directional);

  const grid = new THREE.GridHelper(60, 60, 0x94a3b8, 0xcbd5e1);
  scene.add(grid);

  const axes = new THREE.AxesHelper(2);
  scene.add(axes);

  // Random circles on a plane in front of initial camera position (parallel to X/Y axes).
  const circleGroup = new THREE.Group();
  scene.add(circleGroup);
  const circleRegion = {
    centerX: 0,
    centerY: 2.35,
    planeZ: 2.2,
    regionWidth: 5.8,
    regionHeight: 2.3
  };
  let circleRadius = 0.24;
  let circleCount = 10;
  const circleMeshes = [];
  const circlePlacements = [];
  const raycaster = new THREE.Raycaster();
  const centerNdc = new THREE.Vector2(0, 0);

  function createCircleMesh(placement, index) {
    const color = new THREE.Color().setHSL(0.12 + (index % 9) * 0.065, 0.68, 0.56);
    const mesh = new THREE.Mesh(
      new THREE.CircleGeometry(placement.radius, 36),
      new THREE.MeshStandardMaterial({
        color,
        roughness: 0.5,
        metalness: 0.15,
        side: THREE.DoubleSide
      })
    );
    mesh.position.set(placement.x, placement.y, placement.z);
    return mesh;
  }

  function clearCircles() {
    for (const circle of circleMeshes) {
      circleGroup.remove(circle);
      circle.geometry.dispose();
      circle.material.dispose();
    }
    circleMeshes.length = 0;
    circlePlacements.length = 0;
  }

  function rebuildCircles() {
    clearCircles();

    const placements = createUniformCirclePlacements({
      count: circleCount,
      centerX: circleRegion.centerX,
      centerY: circleRegion.centerY,
      planeZ: circleRegion.planeZ,
      regionWidth: circleRegion.regionWidth,
      regionHeight: circleRegion.regionHeight,
      radius: circleRadius
    });

    for (let index = 0; index < placements.length; index += 1) {
      const placement = placements[index];
      const mesh = createCircleMesh(placement, index);
      circleGroup.add(mesh);
      circleMeshes.push(mesh);
      circlePlacements.push(placement);
    }
  }

  rebuildCircles();

  function replaceCircleAt(index) {
    if (index < 0 || index >= circleMeshes.length) {
      return;
    }

    const oldMesh = circleMeshes[index];
    const oldPlacement = circlePlacements[index];

    circleGroup.remove(oldMesh);
    oldMesh.geometry.dispose();
    oldMesh.material.dispose();

    const nextPlacement = createNearbyCirclePlacement({
      originX: oldPlacement.x,
      originY: oldPlacement.y,
      planeZ: circleRegion.planeZ,
      radius: circleRadius,
      centerX: circleRegion.centerX,
      centerY: circleRegion.centerY,
      regionWidth: circleRegion.regionWidth,
      regionHeight: circleRegion.regionHeight,
      minY: 1.05,
      maxOffset: 0.55
    });
    const nextMesh = createCircleMesh(nextPlacement, index);

    circleGroup.add(nextMesh);
    circleMeshes[index] = nextMesh;
    circlePlacements[index] = nextPlacement;
  }

  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(100, 0.2, 100),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.95 })
  );
  floor.position.set(0, -0.1, 0);
  floor.receiveShadow = true;
  scene.add(floor);

  controller.setColliders([
    {
      min: { x: -50, y: -0.2, z: -50 },
      max: { x: 50, y: 0, z: 50 }
    }
  ]);
  controller.setCameraSpeedSetting(1, window.devicePixelRatio || 1);
  controller.connect();

  const hold = getWeaponHoldTransform();
  const weaponRig = new THREE.Group();
  weaponRig.position.set(hold.position.x, hold.position.y, hold.position.z);
  weaponRig.rotation.set(hold.rotation.x, hold.rotation.y, hold.rotation.z);
  camera.add(weaponRig);

  const weaponModel = createPistolViewModel();
  weaponModel.scale.setScalar(hold.scale);
  weaponRig.add(weaponModel);

  const clock = new THREE.Clock();
  let frameId = 0;
  let recoilStartSeconds = -1;
  const recoilDurationSeconds = getRecoilDurationSeconds();

  function onPointerDown(event) {
    if (event.button === 0) {
      recoilStartSeconds = clock.elapsedTime;

      raycaster.setFromCamera(centerNdc, camera);
      const hits = raycaster.intersectObjects(circleMeshes, false);
      let didHit = false;
      if (hits.length > 0) {
        const hitIndex = circleMeshes.indexOf(hits[0].object);
        replaceCircleAt(hitIndex);
        didHit = hitIndex >= 0;
      }

      if (typeof options.onShot === "function") {
        options.onShot(didHit);
      }
    }
  }

  function resize() {
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  function render() {
    const delta = clampDeltaSeconds(clock.getDelta());
    const elapsed = clock.elapsedTime;

    controller.update(delta);

    const recoilFrame =
      recoilStartSeconds >= 0 ? getRecoilFrame(elapsed - recoilStartSeconds, recoilDurationSeconds) : null;
    if (recoilFrame?.done) {
      recoilStartSeconds = -1;
    }

    const recoilPosition = recoilFrame?.position ?? { x: 0, y: 0, z: 0 };
    const recoilRotation = recoilFrame?.rotation ?? { x: 0, y: 0, z: 0 };

    weaponRig.position.x = hold.position.x + Math.sin(elapsed * 2.4) * 0.003 + recoilPosition.x;
    weaponRig.position.y = hold.position.y + Math.sin(elapsed * 4.5) * 0.002 + recoilPosition.y;
    weaponRig.position.z = hold.position.z + recoilPosition.z;

    weaponRig.rotation.set(
      hold.rotation.x + recoilRotation.x,
      hold.rotation.y + recoilRotation.y,
      hold.rotation.z + recoilRotation.z
    );

    renderer.render(scene, camera);
    frameId = window.requestAnimationFrame(render);
  }

  function start() {
    resize();
    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("resize", resize);
    frameId = window.requestAnimationFrame(render);
  }

  function destroy() {
    window.cancelAnimationFrame(frameId);
    renderer.domElement.removeEventListener("pointerdown", onPointerDown);
    window.removeEventListener("resize", resize);

    controller.disconnect();
    clearCircles();

    floor.geometry.dispose();
    floor.material.dispose();

    renderer.dispose();

    if (renderer.domElement.parentNode === container) {
      container.removeChild(renderer.domElement);
    }
  }

  return {
    start,
    destroy,
    setCircleRadius(value) {
      circleRadius = clampCircleRadius(value);
      rebuildCircles();
    },
    setCircleCount(value) {
      circleCount = clampCircleCount(value);
      rebuildCircles();
    },
    setCameraSpeedSetting(value) {
      controller.setCameraSpeedSetting(value, window.devicePixelRatio || 1);
    }
  };
}
