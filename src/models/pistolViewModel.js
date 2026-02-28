import * as THREE from "../vendor/three.module.js";

export function createPistolViewModel() {
  const group = new THREE.Group();

  const metalDark = new THREE.MeshStandardMaterial({ color: 0x2f3640, metalness: 0.7, roughness: 0.35 });
  const metal = new THREE.MeshStandardMaterial({ color: 0x4b5563, metalness: 0.62, roughness: 0.4 });
  const gripMaterial = new THREE.MeshStandardMaterial({ color: 0x1f2937, metalness: 0.2, roughness: 0.78 });

  const slide = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.12, 0.86), metalDark);
  slide.position.set(0, 0.08, 0);
  group.add(slide);

  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.12, 0.74), metal);
  frame.position.set(0, -0.02, 0.02);
  group.add(frame);

  const muzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.22, 18), metalDark);
  muzzle.rotation.x = Math.PI * 0.5;
  muzzle.position.set(0, 0.08, -0.46);
  group.add(muzzle);

  const rearSight = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.03, 0.05), metalDark);
  rearSight.position.set(0, 0.155, 0.28);
  group.add(rearSight);

  const frontSight = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.025, 0.03), metalDark);
  frontSight.position.set(0, 0.145, -0.38);
  group.add(frontSight);

  const grip = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.36, 0.24), gripMaterial);
  grip.position.set(0, -0.27, 0.2);
  grip.rotation.x = -0.32;
  group.add(grip);

  const triggerGuard = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.015, 10, 22), metal);
  triggerGuard.position.set(0, -0.09, 0.03);
  triggerGuard.rotation.x = Math.PI * 0.5;
  group.add(triggerGuard);

  const trigger = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.09, 0.02), metalDark);
  trigger.position.set(0, -0.1, 0.03);
  trigger.rotation.z = 0.25;
  group.add(trigger);

  group.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = false;
      child.receiveShadow = false;
    }
  });

  return group;
}
