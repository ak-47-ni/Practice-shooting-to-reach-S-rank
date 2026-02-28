import * as THREE from "../vendor/three.module.js";
import { moveAndCollideAABB } from "../utils/collision.js";
import { clampPitch, getMoveIntent } from "../utils/movement.js";
import { clampCameraSpeedSetting, computeDpiAdjustedLookSpeed } from "../utils/sensitivity.js";

const MOVE_KEYS = new Set([
  "KeyW",
  "KeyA",
  "KeyS",
  "KeyD",
  "KeyQ",
  "KeyE",
  "Space",
  "ControlLeft",
  "ControlRight",
  "ShiftLeft",
  "ShiftRight"
]);

export class FirstPersonController {
  constructor(camera, domElement) {
    this.camera = camera;
    this.domElement = domElement;
    this.keys = new Set();

    this.baseLookSpeed = 0.0022;
    this.lookSpeed = this.baseLookSpeed;
    this.speedSetting = 1;
    this.walkSpeed = 5;
    this.sprintMultiplier = 1.8;
    this.flySpeed = 5;
    this.gravity = 18;
    this.maxFallSpeed = 35;
    this.isLocked = false;

    this._colliders = [];
    this._playerHalfSize = { x: 0.3, y: 0.85, z: 0.3 };

    this._forward = new THREE.Vector3();
    this._right = new THREE.Vector3();
    this._moveHorizontal = new THREE.Vector3();
    this._velocity = new THREE.Vector3();
    this._euler = new THREE.Euler(0, 0, 0, "YXZ");

    this.camera.rotation.order = "YXZ";
    this._euler.setFromQuaternion(this.camera.quaternion);
    this.pitch = clampPitch(this._euler.x);
    this.yaw = this._euler.y;
    this.camera.rotation.set(this.pitch, this.yaw, 0);

    this._onClick = this._onClick.bind(this);
    this._onKeyDown = this._onKeyDown.bind(this);
    this._onKeyUp = this._onKeyUp.bind(this);
    this._onMouseMove = this._onMouseMove.bind(this);
    this._onPointerLockChange = this._onPointerLockChange.bind(this);
    this._onWindowBlur = this._onWindowBlur.bind(this);
  }

  setCameraSpeedSetting(setting, devicePixelRatio = 1) {
    this.speedSetting = clampCameraSpeedSetting(setting);
    this.lookSpeed = computeDpiAdjustedLookSpeed(this.baseLookSpeed, this.speedSetting, devicePixelRatio);
  }

  setColliders(colliders) {
    this._colliders = colliders;
  }

  connect() {
    this.domElement.addEventListener("click", this._onClick);
    window.addEventListener("keydown", this._onKeyDown);
    window.addEventListener("keyup", this._onKeyUp);
    window.addEventListener("blur", this._onWindowBlur);
    document.addEventListener("mousemove", this._onMouseMove);
    document.addEventListener("pointerlockchange", this._onPointerLockChange);
  }

  disconnect() {
    this.domElement.removeEventListener("click", this._onClick);
    window.removeEventListener("keydown", this._onKeyDown);
    window.removeEventListener("keyup", this._onKeyUp);
    window.removeEventListener("blur", this._onWindowBlur);
    document.removeEventListener("mousemove", this._onMouseMove);
    document.removeEventListener("pointerlockchange", this._onPointerLockChange);

    if (document.pointerLockElement === this.domElement) {
      document.exitPointerLock();
    }

    this.keys.clear();
    this.isLocked = false;
  }

  update(deltaTime) {
    const intent = getMoveIntent(this.keys);

    this.camera.getWorldDirection(this._forward);
    this._forward.y = 0;

    if (this._forward.lengthSq() < 1e-6) {
      this._forward.set(0, 0, -1);
    } else {
      this._forward.normalize();
    }

    this._right.crossVectors(this._forward, this.camera.up).normalize();

    this._moveHorizontal
      .set(0, 0, 0)
      .addScaledVector(this._forward, intent.forward)
      .addScaledVector(this._right, intent.right);

    const isSprinting = this.keys.has("ShiftLeft") || this.keys.has("ShiftRight");
    const horizontalSpeed = this.walkSpeed * (isSprinting ? this.sprintMultiplier : 1);

    if (this._moveHorizontal.lengthSq() > 1e-6) {
      this._moveHorizontal.normalize();
      this._velocity.x = this._moveHorizontal.x * horizontalSpeed;
      this._velocity.z = this._moveHorizontal.z * horizontalSpeed;
    } else {
      this._velocity.x = 0;
      this._velocity.z = 0;
    }

    if (intent.vertical !== 0) {
      this._velocity.y = intent.vertical * this.flySpeed;
    } else {
      this._velocity.y = Math.max(this._velocity.y - this.gravity * deltaTime, -this.maxFallSpeed);
    }

    const delta = {
      x: this._velocity.x * deltaTime,
      y: this._velocity.y * deltaTime,
      z: this._velocity.z * deltaTime
    };

    const result = moveAndCollideAABB(
      {
        x: this.camera.position.x,
        y: this.camera.position.y,
        z: this.camera.position.z
      },
      this._playerHalfSize,
      delta,
      this._colliders
    );

    this.camera.position.set(result.position.x, result.position.y, result.position.z);

    if (result.collisions.y) {
      this._velocity.y = 0;
    }
  }

  _onClick() {
    if (document.pointerLockElement !== this.domElement) {
      this.domElement.requestPointerLock();
    }
  }

  _onKeyDown(event) {
    if (MOVE_KEYS.has(event.code)) {
      event.preventDefault();
      this.keys.add(event.code);
    }
  }

  _onKeyUp(event) {
    if (MOVE_KEYS.has(event.code)) {
      event.preventDefault();
      this.keys.delete(event.code);
    }
  }

  _onWindowBlur() {
    this.keys.clear();
  }

  _onMouseMove(event) {
    if (!this.isLocked) {
      return;
    }

    this.yaw -= event.movementX * this.lookSpeed;
    this.pitch = clampPitch(this.pitch - event.movementY * this.lookSpeed);
    this.camera.rotation.set(this.pitch, this.yaw, 0);
  }

  _onPointerLockChange() {
    this.isLocked = document.pointerLockElement === this.domElement;
  }
}
