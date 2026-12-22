import * as THREE from 'three';

// Chase / hood camera that smoothly follows the vehicle.
export default class Camera {
  constructor(experience) {
    this.experience = experience;
    this.sizes = experience.sizes;
    this.scene = experience.scene;
    this.mode = 'chase';

    this.instance = new THREE.PerspectiveCamera(55, this.sizes.width / this.sizes.height, 0.1, 1200);
    this.instance.position.set(0, 14, 24);
    this.scene.add(this.instance);

    this._pos = new THREE.Vector3(0, 14, 24);
    this._look = new THREE.Vector3();
    this._tmp = new THREE.Vector3();
  }
  resize() {
    this.instance.aspect = this.sizes.width / this.sizes.height;
    this.instance.updateProjectionMatrix();
  }
  toggle() { this.mode = this.mode === 'chase' ? 'hood' : 'chase'; return this.mode; }
  update() {
    const v = this.experience.world && this.experience.world.vehicle;
    if (!v || !v.chassis) return;
    const p = v.chassis.position;
    const fwd = v.forward; // THREE.Vector3 unit heading
    if (this.mode === 'hood') {
      this._tmp.set(p.x + fwd.x * 1.2, p.y + 2.0, p.z + fwd.z * 1.2);
      this._pos.lerp(this._tmp, 0.5);
      this._look.set(p.x + fwd.x * 30, p.y + 1.5, p.z + fwd.z * 30);
    } else {
      this._tmp.set(p.x - fwd.x * 13, p.y + 7.5, p.z - fwd.z * 13);
      this._pos.lerp(this._tmp, 0.12);
      this._look.set(p.x + fwd.x * 6, p.y + 1.5, p.z + fwd.z * 6);
    }
    this.instance.position.copy(this._pos);
    this.instance.lookAt(this._look);
  }
}
