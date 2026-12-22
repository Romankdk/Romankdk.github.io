import * as CANNON from 'cannon-es';

export default class Physics {
  constructor(experience) {
    this.experience = experience;
    this.world = new CANNON.World({ gravity: new CANNON.Vec3(0, -20, 0) });
    this.world.broadphase = new CANNON.SAPBroadphase(this.world);
    this.world.allowSleep = true;
    this.world.defaultContactMaterial.friction = 0.3;

    this.materials = {
      ground: new CANNON.Material('ground'),
      wheel: new CANNON.Material('wheel'),
      obj: new CANNON.Material('obj'),
    };
    this.world.addContactMaterial(new CANNON.ContactMaterial(this.materials.wheel, this.materials.ground, { friction: 0.65, restitution: 0 }));
    this.world.addContactMaterial(new CANNON.ContactMaterial(this.materials.obj, this.materials.ground, { friction: 0.4, restitution: 0.1 }));
    this.world.addContactMaterial(new CANNON.ContactMaterial(this.materials.obj, this.materials.obj, { friction: 0.4, restitution: 0.1 }));

    const ground = new CANNON.Body({ mass: 0, material: this.materials.ground });
    ground.addShape(new CANNON.Plane());
    ground.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
    this.world.addBody(ground);
  }

  addStaticBox(x, z, w, h, d) {
    const b = new CANNON.Body({ mass: 0, material: this.materials.obj });
    b.addShape(new CANNON.Box(new CANNON.Vec3(w / 2, h / 2, d / 2)));
    b.position.set(x, h / 2, z);
    this.world.addBody(b);
    return b;
  }

  update(delta) {
    // delta in ms -> seconds, fixed step with up to 3 substeps
    this.world.step(1 / 60, delta / 1000, 3);
  }
}
