import * as THREE from 'three';
import { SECTIONS, ZONE_ORDER, WORLDS } from '../sections.js';

// Interactive displays: a themed marker per section; driving close opens its panel.
export default class Zones {
  constructor(experience) {
    this.experience = experience;
    this.scene = experience.scene;
    this.physics = experience.world.physics;
    this.list = [];
    this.active = null;
    this._build();
  }

  _label(text, color) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d');
    g.fillStyle = 'rgba(10,18,34,.86)'; this._rr(g, 2, 2, 252, 60, 14); g.fill();
    g.strokeStyle = color; g.lineWidth = 3; this._rr(g, 2, 2, 252, 60, 14); g.stroke();
    g.fillStyle = '#fff'; g.font = '600 30px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 128, 34);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: false }));
    sp.scale.set(9, 2.25, 1); return sp;
  }
  _rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

  _themeMesh(key, s, color) {
    const g = new THREE.Group();
    const std = (c, rough = 0.8, metal = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness: metal });
    const box = new THREE.BoxGeometry(1, 1, 1);
    const addBox = (c, sc, p, mat) => { const m = new THREE.Mesh(box, mat || std(c)); m.scale.set(sc[0], sc[1], sc[2]); m.position.set(p[0], p[1], p[2]); m.castShadow = true; g.add(m); return m; };
    let top = 6;
    if (key === 'intro') { top = 0; }
    else if (s.world === 'cyber') {
      if (key === 'cyber_dss') { // SOC monitor wall
        addBox(0x16233f, [9, 5, 0.6], [0, 2.6, 0]);
        const screen = addBox(0x0a1222, [8, 4.2, 0.2], [0, 2.6, 0.45], std(0x0a1222, 0.4));
        screen.material = new THREE.MeshStandardMaterial({ map: this._dash(), roughness: 0.5, emissive: 0x16233f, emissiveIntensity: 0.4 });
        this.physics.addStaticBox(s.pos[0], s.pos[1], 9, 5, 2); top = 6;
      } else if (key === 'cyber_lab') { // server racks
        for (let i = 0; i < 3; i++) addBox(0x23303f, [1.4, 4, 2], [(i - 1) * 2, 2, 0]);
        this.physics.addStaticBox(s.pos[0], s.pos[1], 6, 4, 2.5); top = 5;
      } else if (key === 'cyber_projects') { // vault
        addBox(0x1e2b52, [5, 4, 5], [0, 2, 0]);
        this.physics.addStaticBox(s.pos[0], s.pos[1], 5, 4, 5); top = 5;
      } else { // certs shield
        addBox(0xf0efe6, [2.4, 2.6, 2.4], [0, 1.3, 0]);
        const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.0001, 1.8, 2.6, 3), std(color)); sh.rotation.y = Math.PI / 2; sh.position.y = 3.6; sh.castShadow = true; g.add(sh);
        top = 5;
      }
    } else if (s.world === 'cine') {
      if (key === 'cine_work') { // camera on tripod
        for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; const l = new THREE.Mesh(box, std(0x23303f)); l.scale.set(0.3, 5, 0.3); l.position.set(Math.cos(a) * 1.2, 2.5, Math.sin(a) * 1.2); l.castShadow = true; g.add(l); }
        addBox(0x2a2f3b, [2.6, 2.2, 3.4], [0, 6, 0]);
        const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 1.2, 16), std(0x111318)); lens.rotation.x = Math.PI / 2; lens.position.set(0, 6, 2.2); g.add(lens);
        this.physics.addStaticBox(s.pos[0], s.pos[1], 2.6, 7, 2.6); top = 8;
      } else { // showreel screen
        addBox(0x111318, [8, 4.6, 0.5], [0, 2.8, 0]);
        const scr = addBox(0x0a0d14, [7, 3.6, 0.2], [0, 2.8, 0.4], new THREE.MeshStandardMaterial({ map: this._film(), roughness: 0.5, emissive: 0x332000, emissiveIntensity: 0.3 }));
        this.physics.addStaticBox(s.pos[0], s.pos[1], 8, 5, 2); top = 6.5;
      }
    } else if (s.world === 'drone') {
      if (key === 'drone_build') { // hero drone on stand
        addBox(0xf0efe6, [0.6, 3, 0.6], [0, 1.5, 0]);
        this.hero = this._drone(); this.hero.position.y = 4; this.hero.scale.setScalar(1.6); g.add(this.hero);
        top = 6;
      } else { // bench
        addBox(0x6a4a3a, [5, 1.6, 2.4], [0, 0.8, 0]);
        addBox(0x23303f, [1.4, 1.8, 0.5], [-1.4, 2.4, 0]);
        addBox(0x37c88a, [1.8, 1.2, 0.2], [0.9, 2.4, 0.3], new THREE.MeshStandardMaterial({ color: 0x37c88a, emissive: 0x135c3a, emissiveIntensity: 0.4 }));
        this.physics.addStaticBox(s.pos[0], s.pos[1], 5, 1.6, 2.4); top = 4;
      }
    } else { // contact comms tower
      const tw = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1.1, 10, 10), std(0x5390d9)); tw.position.y = 5; tw.castShadow = true; g.add(tw);
      top = 11;
    }
    g.userData.top = top;
    return g;
  }

  _drone() {
    const g = new THREE.Group();
    const std = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 });
    const box = new THREE.BoxGeometry(1, 1, 1);
    const b = new THREE.Mesh(box, std(0x2a2f3b)); b.scale.set(1.3, 0.4, 1.3); g.add(b);
    const t = new THREE.Mesh(box, std(0x37c88a)); t.scale.set(0.8, 0.3, 0.8); t.position.y = 0.3; g.add(t);
    [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach((P) => {
      const arm = new THREE.Mesh(box, std(0x2a2f3b)); arm.scale.set(0.2, 0.12, 1.9); arm.position.set(P[0] * 0.6, 0, P[1] * 0.6); arm.rotation.y = (P[0] * P[1] > 0 ? 1 : -1) * Math.PI / 4; g.add(arm);
      const rot = new THREE.Mesh(box, new THREE.MeshStandardMaterial({ color: 0xdfe8f5, transparent: true, opacity: 0.5 })); rot.scale.set(2, 0.05, 0.2); rot.position.set(P[0] * 1.05, 0.2, P[1] * 1.05); g.add(rot);
    });
    return g;
  }
  _dash() {
    const c = document.createElement('canvas'); c.width = 512; c.height = 288; const g = c.getContext('2d');
    g.fillStyle = '#0a1222'; g.fillRect(0, 0, 512, 288);
    g.fillStyle = '#2f6bff'; g.fillRect(0, 0, 512, 30); g.fillStyle = '#dbe9ff'; g.font = '700 15px monospace'; g.fillText('SOC MONITOR · LIVE (simulated)', 12, 20);
    for (let i = 0; i < 10; i++) { const h = 18 + Math.abs(Math.sin(i * 1.7)) * 120; g.fillStyle = i % 3 ? '#19b6c9' : '#f2c14e'; g.fillRect(18 + i * 24, 250 - h, 16, h); }
    g.font = '12px monospace'; const logs = ['alert  failed logins x7  10.0.0.5', 'ok     NIST 800-53 AC-7 pass', 'warn   phishing URL blocked', 'ok     cowrie honeypot hit', 'alert  port scan 445/tcp'];
    const cols = ['#ff7a6d', '#9fe0b0', '#f2d079', '#9fe0b0', '#ff7a6d'];
    logs.forEach((l, i) => { g.fillStyle = cols[i]; g.fillText(l, 276, 62 + i * 20); });
    const t = new THREE.CanvasTexture(c); return t;
  }
  _film() {
    const c = document.createElement('canvas'); c.width = 512; c.height = 288; const g = c.getContext('2d');
    g.fillStyle = '#0a0d14'; g.fillRect(0, 0, 512, 288); g.fillStyle = '#000'; g.fillRect(0, 0, 512, 30); g.fillRect(0, 258, 512, 30);
    g.fillStyle = '#e8903a'; for (let i = 0; i < 12; i++) { g.fillRect(10 + i * 42, 8, 20, 14); g.fillRect(10 + i * 42, 266, 20, 14); }
    g.fillStyle = '#f0efe6'; g.font = '700 42px sans-serif'; g.textAlign = 'center'; g.fillText('SHOWREEL', 256, 138);
    g.fillStyle = '#9fb0c8'; g.font = '500 21px sans-serif'; g.fillText('film & photography — coming soon', 256, 176);
    return new THREE.CanvasTexture(c);
  }

  _build() {
    ZONE_ORDER.forEach((key) => {
      const s = SECTIONS[key]; const color = s.color;
      const g = this._themeMesh(key, s, color);
      g.position.set(s.pos[0], 0, s.pos[1]);
      // orient toward hub
      g.rotation.y = Math.atan2(-s.pos[0], -s.pos[1]);
      const top = g.userData.top || 6;
      // beacon ring + core + label
      const ring = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.16, 8, 24), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.8 }));
      ring.position.set(0, top + 2.5, 0); ring.rotation.x = Math.PI / 2; g.add(ring);
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.6, 12, 10), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 1 }));
      core.position.set(0, top + 2.5, 0); g.add(core);
      const label = this._label(s.t, '#' + new THREE.Color(color).getHexString());
      label.position.set(0, top + 5.2, 0); g.add(label);
      this.scene.add(g);
      this.list.push({ key, x: s.pos[0], z: s.pos[1], color, ring, core, group: g, world: s.world });
    });
  }

  update(elapsed, delta) {
    const v = this.experience.world.vehicle;
    let near = null, nd = 1e9;
    for (const z of this.list) {
      z.ring.rotation.z += delta * 0.001;
      z.core.rotation.y += delta * 0.002;
      if (this.hero && z.key === 'drone_build') this.hero.rotation.y = elapsed * 0.6;
      if (!v || !v.chassis) continue;
      const d = Math.hypot(v.chassis.position.x - z.x, v.chassis.position.z - z.z);
      if (d < 12 && d < nd) { nd = d; near = z; }
    }
    if (near && this.active !== near.key) { this.active = near.key; this.experience.ui.open(near.key); }
    // world tag
    if (v && v.chassis) {
      let tag = 'Entry Plaza', bd = 1e9;
      for (const k in WORLDS) { const c = WORLDS[k].center; const d = Math.hypot(v.chassis.position.x - c[0], v.chassis.position.z - c[1]); if (d < 55 && d < bd) { bd = d; tag = WORLDS[k].name; } }
      this.experience.ui.setWorldTag(tag);
    }
  }
}
