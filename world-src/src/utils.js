// Tiny event emitter + per-frame clock + viewport sizes.

export class EventEmitter {
  constructor() { this.cbs = {}; }
  on(name, cb) { (this.cbs[name] = this.cbs[name] || []).push(cb); return this; }
  emit(name, ...args) { (this.cbs[name] || []).forEach((cb) => cb(...args)); }
}

export class Sizes extends EventEmitter {
  constructor() {
    super();
    this.update();
    window.addEventListener('resize', () => { this.update(); this.emit('resize'); });
  }
  update() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.pixelRatio = Math.min(window.devicePixelRatio || 1, 1.75);
  }
}

export class Time extends EventEmitter {
  constructor() {
    super();
    this.start = performance.now();
    this.current = this.start;
    this.elapsed = 0;
    this.delta = 16;
    this.running = true;
    this.tick = this.tick.bind(this);
    requestAnimationFrame(this.tick);
  }
  tick(now) {
    requestAnimationFrame(this.tick);
    this.delta = Math.min(now - this.current, 50); // clamp big gaps
    this.current = now;
    this.elapsed = (now - this.start) / 1000;
    if (this.running) this.emit('tick');
  }
}
