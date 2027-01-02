import { scan, gl, SCENES } from './core.js';
import './scenes.js';
import './water.js';
import './more.js';
import './hero.js';
import './label.js';
const go = () => scan(document);
new MutationObserver(go).observe(document.documentElement, { childList: true, subtree: true });
window.VWSim = { scan: go, ready: () => !!gl(), names: Object.keys(SCENES) }; go();
