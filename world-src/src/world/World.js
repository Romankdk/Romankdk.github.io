import Physics from './Physics.js';
import Environment from './Environment.js';
import Vehicle from './Vehicle.js';
import Grass from './Grass.js';
import Zones from './Zones.js';

// Owns every world module and updates them in dependency order each frame.
export default class World {
  constructor(experience) {
    experience.world = this; // so modules can read experience.world.physics during construction
    this.experience = experience;
    this.physics = new Physics(experience);
    this.environment = new Environment(experience);
    this.vehicle = new Vehicle(experience);
    this.grass = new Grass(experience);
    this.zones = new Zones(experience);
  }
  update(delta, elapsed) {
    this.physics.update(delta);       // step simulation
    this.vehicle.update(delta);       // apply input, sync meshes
    this.environment.update(elapsed); // water ripples
    this.grass.update(elapsed);       // wind
    this.zones.update(elapsed, delta);// proximity -> panels, world tag
    this.experience.ui.hud(this.vehicle);
  }
}
