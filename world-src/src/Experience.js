import * as THREE from 'three';
import { Sizes, Time } from './utils.js';
import Camera from './core/Camera.js';
import Renderer from './core/Renderer.js';
import World from './world/World.js';
import UI from './UI.js';

let instance = null;

// The singleton that owns the scene and drives the ordered per-frame update.
export default class Experience {
  constructor(canvas) {
    if (instance) return instance;
    instance = this;

    this.canvas = canvas;
    this.sizes = new Sizes();
    this.time = new Time();
    this.scene = new THREE.Scene();
    this.camera = new Camera(this);
    this.renderer = new Renderer(this);
    this.ui = new UI(this);
    this.world = new World(this);
    this.running = false;

    this.sizes.on('resize', () => this.resize());
    this.time.on('tick', () => this.update());
  }

  start() { this.running = true; }

  resize() { this.camera.resize(); this.renderer.resize(); }

  update() {
    const delta = this.time.delta;
    const elapsed = this.time.elapsed;
    if (this.running) {
      this.world.update(delta, elapsed);
      this.camera.update();
    }
    this.renderer.update();
  }
}
