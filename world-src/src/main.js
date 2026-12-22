import './style.css';
import Experience from './Experience.js';

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl')));
  } catch (e) { return false; }
}

const loader = document.getElementById('loader');

if (!hasWebGL()) {
  loader.classList.add('hidden');
  document.getElementById('fallback').classList.remove('hidden');
} else {
  const canvas = document.querySelector('canvas.webgl');
  const experience = new Experience(canvas);
  window.__world = experience; // for debugging / automated checks
  // scene is built synchronously; render one frame then reveal
  requestAnimationFrame(() => loader.classList.add('hidden'));
}
