import * as THREE from 'three';
import { WORLDS, SECTIONS } from '../sections.js';

export default class Environment {
  constructor(experience) {
    this.experience = experience;
    this.scene = experience.scene;
    this.physics = experience.world.physics;
    this.waters = [];
    this._build();
  }

  _std(c, rough = 0.85, metal = 0) { return new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness: metal }); }

  _build() {
    const scene = this.scene;

    // --- sky dome (gradient) ---
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      uniforms: { top: { value: new THREE.Color(0x4aa6e8) }, bot: { value: new THREE.Color(0xdfeefc) } },
      vertexShader: 'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying vec3 vP;uniform vec3 top;uniform vec3 bot;void main(){float h=normalize(vP).y*.5+.5;gl_FragColor=vec4(mix(bot,top,clamp(h,0.,1.)),1.);}',
    });
    scene.add(new THREE.Mesh(new THREE.SphereGeometry(600, 24, 16), skyMat));
    scene.fog = new THREE.Fog(0xdfeefc, 120, 460);

    // --- lights ---
    const hemi = new THREE.HemisphereLight(0xbfe0ff, 0x6a8a5a, 0.9);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xfff2d8, 1.35);
    sun.position.set(60, 90, 40);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    const d = 130;
    sun.shadow.camera.left = -d; sun.shadow.camera.right = d;
    sun.shadow.camera.top = d; sun.shadow.camera.bottom = -d;
    sun.shadow.camera.near = 1; sun.shadow.camera.far = 320;
    sun.shadow.bias = -0.0004;
    scene.add(sun); scene.add(sun.target);

    // --- ground ---
    const ground = new THREE.Mesh(new THREE.CircleGeometry(170, 48), this._std(0x7cb85f, 0.95));
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

    // --- roads (hub -> each world + intro + contact) + ring ---
    const roadMat = this._std(0x5f6b74, 1);
    const targets = [WORLDS.cyber.center, WORLDS.cine.center, WORLDS.drone.center, SECTIONS.intro.pos, SECTIONS.contact.pos];
    targets.forEach((p) => {
      const len = Math.hypot(p[0], p[1]); const ang = Math.atan2(p[1], p[0]);
      const r = new THREE.Mesh(new THREE.PlaneGeometry(len + 14, 7), roadMat);
      r.rotation.x = -Math.PI / 2; r.rotation.z = -ang; r.position.set(p[0] / 2, 0.02, p[1] / 2); r.receiveShadow = true;
      scene.add(r);
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(74, 81, 64), roadMat);
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.02; ring.receiveShadow = true; scene.add(ring);

    // --- lakes ---
    const lakeMat = new THREE.MeshStandardMaterial({ color: 0x3fa9d8, roughness: 0.2, metalness: 0.1, transparent: true, opacity: 0.9 });
    [[-120, 30, 26], [120, 10, 22], [20, 120, 20]].forEach((L) => {
      const shore = new THREE.Mesh(new THREE.RingGeometry(L[2], L[2] + 3.4, 36), this._std(0xe9d8a6, 1));
      shore.rotation.x = -Math.PI / 2; shore.position.set(L[0], 0.03, L[1]); scene.add(shore);
      const lk = new THREE.Mesh(new THREE.CircleGeometry(L[2], 40), lakeMat.clone());
      lk.rotation.x = -Math.PI / 2; lk.position.set(L[0], 0.05, L[1]);
      lk.userData.base = lk.geometry.attributes.position.array.slice();
      scene.add(lk); this.waters.push(lk);
    });

    // --- houses lining the roads (with collision) ---
    this._houses(targets);
    // --- trees ---
    this._trees();
    // --- central plaza monument ---
    this._monument();
  }

  _houses(targets) {
    const roofCols = [0xb85c4a, 0x5a6e8c, 0x6a8f5a, 0xcf8a3a];
    const wallCols = [0xef8f5a, 0x6ab0a0, 0x9ccf6a, 0xf2c14e, 0xf0efe6, 0xe0a7c0, 0x7f9ad0];
    const box = new THREE.BoxGeometry(1, 1, 1);
    const near = (x, z) => Object.values(SECTIONS).some((s) => Math.hypot(x - s.pos[0], z - s.pos[1]) < 16);
    targets.forEach((p) => {
      const len = Math.hypot(p[0], p[1]); if (len < 30) return;
      const ux = p[0] / len, uz = p[1] / len, nx = -uz, nz = ux;
      for (let dd = 20; dd < len - 14; dd += 16) {
        for (let side = -1; side <= 1; side += 2) {
          const x = ux * dd + nx * side * 10, z = uz * dd + nz * side * 10;
          if (near(x, z) || Math.hypot(x, z) < 12) continue;
          const w = 4 + Math.random() * 2.5, h = 3.5 + Math.random() * 3, dp = 4 + Math.random() * 2;
          const g = new THREE.Group();
          const wall = new THREE.Mesh(box, this._std(wallCols[(Math.random() * wallCols.length) | 0], 0.9));
          wall.scale.set(w, h, dp); wall.position.y = h / 2; wall.castShadow = true; wall.receiveShadow = true; g.add(wall);
          const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.0001, w * 0.78, h * 0.5, 4), this._std(roofCols[(Math.random() * 4) | 0], 0.9));
          roof.rotation.y = Math.PI / 4; roof.position.y = h + h * 0.24; roof.castShadow = true; g.add(roof);
          g.position.set(x, 0, z); g.rotation.y = Math.atan2(nx * side, nz * side);
          this.scene.add(g);
          this.physics.addStaticBox(x, z, Math.max(w, dp), h, Math.max(w, dp));
        }
      }
    });
  }

  _trees() {
    const N = 150;
    const trunkGeo = new THREE.CylinderGeometry(0.22, 0.3, 2.2, 6); trunkGeo.translate(0, 1.1, 0);
    const canGeo = new THREE.ConeGeometry(1.7, 3.8, 7); canGeo.translate(0, 4.0, 0);
    const trunk = new THREE.InstancedMesh(trunkGeo, this._std(0x8a5a3c, 1), N);
    const canopy = new THREE.InstancedMesh(canGeo, this._std(0x4f9f44, 1), N);
    canopy.castShadow = true; trunk.castShadow = true;
    const m = new THREE.Matrix4(), col = new THREE.Color(); let n = 0;
    const near = (x, z) => Object.values(SECTIONS).some((s) => Math.hypot(x - s.pos[0], z - s.pos[1]) < 13);
    const inLake = (x, z) => [[-120, 30, 26], [120, 10, 22], [20, 120, 20]].some((L) => Math.hypot(x - L[0], z - L[1]) < L[2] + 4);
    for (let i = 0; i < N; i++) {
      const a = Math.random() * Math.PI * 2, r = 14 + Math.random() * 150;
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (near(x, z) || inLake(x, z) || Math.hypot(x, z) < 10) continue;
      const s = 0.8 + Math.random() * 1.1;
      m.makeScale(s, s, s); m.setPosition(x, 0, z);
      trunk.setMatrixAt(n, m); canopy.setMatrixAt(n, m);
      col.setHex(0x4f9f44).offsetHSL(0, 0, (Math.random() - 0.5) * 0.12); canopy.setColorAt(n, col);
      n++;
    }
    trunk.count = n; canopy.count = n;
    trunk.instanceMatrix.needsUpdate = true; canopy.instanceMatrix.needsUpdate = true;
    if (canopy.instanceColor) canopy.instanceColor.needsUpdate = true;
    this.scene.add(trunk); this.scene.add(canopy);
  }

  _monument() {
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(5, 5.6, 1.2, 24), this._std(0xf0efe6, 0.9));
    base.position.y = 0.6; base.receiveShadow = true; g.add(base);
    // "RK" plaque
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
    x.fillStyle = '#0e1526'; x.fillRect(0, 0, 128, 128);
    x.fillStyle = '#7fe0ef'; x.font = '700 70px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('RK', 64, 70);
    const plaque = new THREE.Mesh(new THREE.BoxGeometry(4.2, 4.2, 0.5), new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(c), roughness: 0.6 }));
    plaque.position.y = 4; plaque.castShadow = true; g.add(plaque);
    this.scene.add(g);
  }

  update(elapsed) {
    for (const lk of this.waters) {
      const pos = lk.geometry.attributes.position; const base = lk.userData.base;
      for (let i = 0; i < pos.count; i++) pos.setZ(i, base[i * 3 + 2] + Math.sin(elapsed * 1.6 + i) * 0.14);
      pos.needsUpdate = true;
    }
  }
}
