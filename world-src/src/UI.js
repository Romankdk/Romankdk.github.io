import { SECTIONS } from './sections.js';

const WORLD_GROUPS = [
  { lab: 'Start', keys: ['intro'] },
  { lab: '🛡 Cybersecurity', keys: ['cyber_dss', 'cyber_lab', 'cyber_projects', 'cyber_certs'] },
  { lab: '🎬 Cinematic', keys: ['cine_work', 'cine_gallery'] },
  { lab: '🚁 Drones & Beyond', keys: ['drone_build', 'drone_tech'] },
  { lab: 'Contact', keys: ['contact'] },
];

export default class UI {
  constructor(experience) {
    this.experience = experience;
    this.$ = (s) => document.querySelector(s);
    this.panel = this.$('#panel');
    this.activeTag = '';
    this.menuOpen = false;
    this._wire();
    this._buildMenu();
  }

  _wire() {
    this.$('#btnStart').addEventListener('click', () => this.start());
    this.$('#paX').addEventListener('click', () => this.close());
    this.$('#btnMenu').addEventListener('click', () => this.toggleMenu());
    this.$('#btnReset').addEventListener('click', () => this.experience.world.vehicle.reset());
    this.$('#btnCam').addEventListener('click', () => { const m = this.experience.camera.toggle(); this.toast(m === 'hood' ? 'Hood cam' : 'Chase cam'); });
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Escape') { if (this.current) this.close(); else if (this.menuOpen) this.toggleMenu(false); }
      if (e.code === 'KeyV') { const m = this.experience.camera.toggle(); this.toast(m === 'hood' ? 'Hood cam' : 'Chase cam'); }
      if (e.code === 'KeyM') this.toggleMenu();
    });
  }

  start() {
    this.experience.start();
    this.$('#intro').classList.add('hidden');
    this.$('#hud').classList.remove('hidden');
    const touch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
    this.$('#hint').textContent = touch ? 'Drag to steer · pull up to a display' : 'W/S gas · A/D steer · Space brake · R reset · V camera';
  }

  hud(v) {
    if (!v) return;
    this.$('#gSpd').textContent = Math.round(v.speedKmh || 0);
    this.$('#gGear').textContent = v.gear || 'N';
  }

  setWorldTag(text) { if (text !== this.activeTag) { this.activeTag = text; this.$('#worldTag').textContent = text; } }

  open(key) {
    const s = SECTIONS[key]; if (!s) return;
    this.current = key;
    this.$('#paT').textContent = s.t;
    this.$('#paTag').textContent = s.tag;
    this.$('#paB').innerHTML = s.html;
    this.panel.classList.add('on');
    this.panel.setAttribute('aria-hidden', 'false');
  }
  close() { this.current = null; this.panel.classList.remove('on'); this.panel.setAttribute('aria-hidden', 'true'); if (this.experience.world) this.experience.world.zones.active = null; }

  toggleMenu(v) { this.menuOpen = v === undefined ? !this.menuOpen : v; this.$('#menu').classList.toggle('hidden', !this.menuOpen); }

  _buildMenu() {
    let h = '';
    WORLD_GROUPS.forEach((g) => {
      h += '<div class="grp">' + g.lab + '</div>';
      g.keys.forEach((k) => { h += '<button data-k="' + k + '"><span class="dot" style="background:' + SECTIONS[k].color + '"></span>' + SECTIONS[k].t + '</button>'; });
    });
    h += '<div class="sep"></div><a href="/index.html">Academic home</a><a href="/classic.html">Classic CV</a><a href="/lab.html">Interactive labs</a><a href="/Yogendra_Khadka_Resume.pdf" target="_blank" rel="noopener">Résumé (PDF)</a><a href="https://bruno-simon.com/" target="_blank" rel="noopener" style="opacity:.7;font-size:.8rem">Inspired by Bruno Simon ↗</a>';
    const m = this.$('#menu'); m.innerHTML = h;
    m.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => { this.flyTo(b.getAttribute('data-k')); this.toggleMenu(false); }));
  }

  flyTo(key) {
    const z = this.experience.world.zones.list.find((x) => x.key === key); if (!z) return;
    const v = this.experience.world.vehicle;
    const ux = -z.x, uz = -z.z, l = Math.hypot(ux, uz) || 1;
    v.chassis.position.set(z.x + (ux / l) * 10, 1.4, z.z + (uz / l) * 10);
    v.chassis.velocity.set(0, 0, 0); v.chassis.angularVelocity.set(0, 0, 0);
    const ang = Math.atan2(z.x - v.chassis.position.x, z.z - v.chassis.position.z);
    v.chassis.quaternion.set(0, Math.sin(ang / 2), 0, Math.cos(ang / 2));
    this.open(key);
  }
}
