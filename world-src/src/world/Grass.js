import * as THREE from 'three';
import { SECTIONS } from '../sections.js';

// Instanced grass blades that bend in the wind (vertex shader via onBeforeCompile).
export default class Grass {
  constructor(experience) {
    this.experience = experience;
    this.scene = experience.scene;
    this.uniforms = { uTime: { value: 0 } };
    this._build();
  }
  _build() {
    const N = 12000;
    const blade = new THREE.ConeGeometry(0.11, 1, 3, 1); blade.translate(0, 0.5, 0);
    const mat = new THREE.MeshStandardMaterial({ color: 0x5fb04a, roughness: 1 });
    mat.onBeforeCompile = (sh) => {
      sh.uniforms.uTime = this.uniforms.uTime;
      sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n float gx=instanceMatrix[3][0]; float gz=instanceMatrix[3][2];\n float b=max(position.y,0.0);\n transformed.x += sin(uTime*1.8+gx*0.25+gz*0.2)*0.35*b;\n transformed.z += cos(uTime*1.5+gz*0.3)*0.25*b;'
      );
    };
    const mesh = new THREE.InstancedMesh(blade, mat, N);
    mesh.receiveShadow = true;
    const m = new THREE.Matrix4(), rot = new THREE.Matrix4(), col = new THREE.Color(); let n = 0;
    const near = (x, z) => Object.values(SECTIONS).some((s) => Math.hypot(x - s.pos[0], z - s.pos[1]) < 8);
    const inLake = (x, z) => [[-120, 30, 26], [120, 10, 22], [20, 120, 20]].some((L) => Math.hypot(x - L[0], z - L[1]) < L[2] + 2);
    for (let i = 0; i < N; i++) {
      const a = Math.random() * Math.PI * 2, r = Math.random() * 160;
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (inLake(x, z)) continue;
      const s = 0.5 + Math.random() * 0.9, wdt = 0.7 + Math.random() * 0.6;
      m.makeScale(wdt, s, wdt); m.setPosition(x, 0, z); rot.makeRotationY(Math.random() * Math.PI); m.multiply(rot);
      mesh.setMatrixAt(n, m);
      col.setHex(near(x, z) ? 0x6cc257 : 0x5fb04a).offsetHSL(0, 0, (Math.random() - 0.5) * 0.14);
      mesh.setColorAt(n, col); n++;
    }
    mesh.count = n;
    mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    this.scene.add(mesh);
  }
  update(elapsed) { this.uniforms.uTime.value = elapsed; }
}
