import * as THREE from 'three';
import * as CANNON from 'cannon-es';

// Raycast vehicle with real suspension + an original low-poly car model.
export default class Vehicle {
  constructor(experience) {
    this.experience = experience;
    this.scene = experience.scene;
    this.physics = experience.world.physics;
    this.forward = new THREE.Vector3(0, 0, 1);
    this.spawn = new CANNON.Vec3(0, 1.4, 70);

    this.keys = {};
    this.steer = 0;
    this.input = { throttle: 0, steer: 0, brake: 0 };

    this._buildBody();
    this._buildMesh();
    this._bindKeys();
  }

  _buildBody() {
    const P = this.physics;
    const chassisShape = new CANNON.Box(new CANNON.Vec3(1.0, 0.45, 2.0));
    this.chassis = new CANNON.Body({ mass: 185, material: P.materials.obj });
    this.chassis.addShape(chassisShape, new CANNON.Vec3(0, 0.1, 0));
    this.chassis.position.copy(this.spawn);
    this.chassis.angularDamping = 0.4;

    this.vehicle = new CANNON.RaycastVehicle({
      chassisBody: this.chassis,
      indexRightAxis: 0,
      indexUpAxis: 1,
      indexForwardAxis: 2,
    });

    const wheelOpts = {
      radius: 0.42,
      directionLocal: new CANNON.Vec3(0, -1, 0),
      suspensionStiffness: 34,
      suspensionRestLength: 0.5,
      frictionSlip: 5,
      dampingRelaxation: 2.3,
      dampingCompression: 4.4,
      maxSuspensionForce: 100000,
      rollInfluence: 0.02,
      axleLocal: new CANNON.Vec3(-1, 0, 0),
      chassisConnectionPointLocal: new CANNON.Vec3(1, 0, 1),
      maxSuspensionTravel: 0.4,
      customSlidingRotationalSpeed: -30,
      useCustomSlidingRotationalSpeed: true,
    };
    const conn = [
      [0.95, 0, 1.45],   // front-left
      [-0.95, 0, 1.45],  // front-right
      [0.95, 0, -1.45],  // back-left
      [-0.95, 0, -1.45], // back-right
    ];
    conn.forEach((c) => {
      wheelOpts.chassisConnectionPointLocal.set(c[0], c[1], c[2]);
      this.vehicle.addWheel(wheelOpts);
    });
    this.vehicle.addToWorld(P.world);

    // wheel material index
    this.vehicle.wheelInfos.forEach(() => {});
  }

  _buildMesh() {
    const mkStd = (c, rough = 0.7, metal = 0.0) => new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness: metal });
    const paint = mkStd(0x19b6c9, 0.45, 0.2);
    const dark = mkStd(0x222b36, 0.8);
    const glass = mkStd(0x12212f, 0.2, 0.3);
    const box = new THREE.BoxGeometry(1, 1, 1);

    this.group = new THREE.Group();
    const add = (geo, mat, s, p, parent = this.group) => {
      const m = new THREE.Mesh(geo, mat); m.scale.set(s[0], s[1], s[2]); m.position.set(p[0], p[1], p[2]);
      m.castShadow = true; parent.add(m); return m;
    };
    add(box, dark, [2.15, 0.5, 4.1], [0, 0.0, 0]);          // skirt
    add(box, paint, [2.0, 0.7, 3.8], [0, 0.45, 0]);          // body
    add(box, paint, [1.9, 0.5, 2.3], [0, 0.95, -0.2]);       // deck
    add(box, paint, [1.9, 0.55, 1.1], [0, 0.78, 1.4]);       // hood
    add(box, glass, [1.7, 0.85, 1.7], [0, 1.25, -0.25]);     // cabin
    add(box, paint, [1.65, 0.28, 1.6], [0, 1.72, -0.25]);    // roof
    add(box, mkStd(0x7fe0ef, 0.3, 0.1), [0.42, 0.26, 0.42], [0, 1.95, -0.25]); // beacon
    add(box, dark, [2.0, 0.14, 0.5], [0, 1.7, -1.95]);       // spoiler
    add(box, dark, [0.18, 0.5, 0.4], [0.78, 1.5, -1.9]);
    add(box, dark, [0.18, 0.5, 0.4], [-0.78, 1.5, -1.9]);
    // lights
    const hl = new THREE.MeshStandardMaterial({ color: 0xfff6cf, emissive: 0xfff2c0, emissiveIntensity: 0.6 });
    const tl = new THREE.MeshStandardMaterial({ color: 0xff5a4d, emissive: 0xff3b2e, emissiveIntensity: 0.5 });
    add(box, hl, [0.5, 0.35, 0.2], [0.65, 0.6, 2.0]);
    add(box, hl, [0.5, 0.35, 0.2], [-0.65, 0.6, 2.0]);
    add(box, tl, [0.45, 0.35, 0.15], [0.7, 0.75, -2.0]);
    add(box, tl, [0.45, 0.35, 0.15], [-0.7, 0.75, -2.0]);
    this.scene.add(this.group);

    // wheels
    const wheelGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.34, 18);
    wheelGeo.rotateZ(Math.PI / 2);
    const tyre = mkStd(0x1b1f29, 0.9);
    const hub = mkStd(0xf0efe6, 0.5);
    this.wheelMeshes = [];
    for (let i = 0; i < 4; i++) {
      const wg = new THREE.Group();
      const t = new THREE.Mesh(wheelGeo, tyre); t.castShadow = true; wg.add(t);
      const h = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.36, 10).rotateZ(Math.PI / 2), hub); wg.add(h);
      this.scene.add(wg); this.wheelMeshes.push(wg);
    }
  }

  _bindKeys() {
    window.addEventListener('keydown', (e) => {
      if (e.code === 'KeyR') this.reset();
      this.keys[e.code] = true;
    });
    window.addEventListener('keyup', (e) => { this.keys[e.code] = false; });
    // touch sticks (optional)
    this.touch = { steer: 0, throttle: 0 };
  }
  setTouch(steer, throttle) { this.touch.steer = steer; this.touch.throttle = throttle; }

  reset() {
    this.chassis.position.copy(this.spawn);
    this.chassis.velocity.set(0, 0, 0);
    this.chassis.angularVelocity.set(0, 0, 0);
    this.chassis.quaternion.set(0, 0, 0, 1);
  }

  update(delta) {
    const k = this.keys;
    let throttle = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0);
    let steerTarget = (k.KeyA || k.ArrowLeft ? 1 : 0) - (k.KeyD || k.ArrowRight ? 1 : 0);
    const brake = (k.Space ? 1 : 0);
    if (this.touch) { throttle += this.touch.throttle; steerTarget += this.touch.steer; }
    throttle = Math.max(-1, Math.min(1, throttle));
    steerTarget = Math.max(-1, Math.min(1, steerTarget));

    const v = this.vehicle;
    const spd = this.chassis.velocity.length() * 3.6; // km/h
    const vfwd = this.chassis.velocity.x * this.forward.x + this.chassis.velocity.z * this.forward.z;
    const movingFwd = vfwd >= 0;

    // speed-sensitive steering: full lock when slow, tighter when fast (stable)
    const steerLimit = 0.55 - Math.min(0.30, spd / 170);
    this.steer += (steerTarget * steerLimit - this.steer) * 0.16;
    v.setSteeringValue(this.steer, 0);
    v.setSteeringValue(this.steer, 1);

    // engine + braking
    const TOP = 60, REV = 24, engine = 760;
    let force = -throttle * engine; // W drives the nose (+z) forward
    let brakeForce = brake ? 26 : (throttle === 0 ? 4 : 0); // Space = handbrake, coast drag
    if (throttle > 0 && !movingFwd && spd > 1) { force = 0; brakeForce = 22; } // W while rolling back = brake
    if (throttle < 0 && movingFwd && spd > 1) { force = 0; brakeForce = 22; }  // S while moving fwd = brake
    if (throttle > 0 && movingFwd && spd > TOP) force = 0;                      // cap forward top speed
    if (throttle < 0 && !movingFwd && spd > REV) force = 0;                     // cap reverse speed
    v.applyEngineForce(force, 2);
    v.applyEngineForce(force, 3);
    for (let i = 0; i < 4; i++) v.setBrake(brakeForce, i);

    // sync wheels
    for (let i = 0; i < 4; i++) {
      v.updateWheelTransform(i);
      const t = v.wheelInfos[i].worldTransform;
      const wm = this.wheelMeshes[i];
      wm.position.set(t.position.x, t.position.y, t.position.z);
      wm.quaternion.set(t.quaternion.x, t.quaternion.y, t.quaternion.z, t.quaternion.w);
    }
    // sync chassis mesh
    const p = this.chassis.position, q = this.chassis.quaternion;
    this.group.position.set(p.x, p.y, p.z);
    this.group.quaternion.set(q.x, q.y, q.z, q.w);
    // forward vector (nose is local +z)
    this.forward.set(0, 0, 1).applyQuaternion(this.group.quaternion).setY(0).normalize();

    // HUD
    const speed = this.chassis.velocity.length() * 3.6;
    const fwdDot = this.chassis.velocity.x * this.forward.x + this.chassis.velocity.z * this.forward.z;
    this.speedKmh = speed;
    this.gear = Math.abs(speed) < 1 ? 'N' : (fwdDot >= 0 ? 'D' : 'R');
  }
}
