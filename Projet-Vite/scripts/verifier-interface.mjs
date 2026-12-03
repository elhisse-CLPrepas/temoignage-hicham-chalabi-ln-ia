import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { ecrans } from '../src/texte.js';

const noeuds = new Map();
const evenements = {};
function noeud() {
  const classes = new Set();
  return {
    textContent: '', children: [], attrs: {}, listeners: {}, style: { setProperty() {} },
    classList: { contains: (c) => classes.has(c), add: (c) => classes.add(c), remove: (c) => classes.delete(c), toggle() {} },
    append(...items) { this.children.push(...items); }, replaceChildren(...items) { this.children = items; },
    setAttribute(k, v) { this.attrs[k] = v; }, removeAttribute(k) { delete this.attrs[k]; },
    addEventListener(k, f) { this.listeners[k] = f; },
  };
}
const get = (id) => { if (!noeuds.has(id)) noeuds.set(id, noeud()); return noeuds.get(id); };
let maintenant = 0;
const document = {
  getElementById: get, querySelectorAll: () => [], createElement: noeud, body: noeud(),
  fullscreenElement: null,
  addEventListener(k, f) { evenements[k] = f; },
  documentElement: { async requestFullscreen() { document.fullscreenElement = this; evenements.fullscreenchange(); } },
  async exitFullscreen() { document.fullscreenElement = null; evenements.fullscreenchange(); },
};
const source = (await readFile(new URL('../src/main.js', import.meta.url), 'utf8')).replace(/^import .*;\r?\n/gm, '');
const contexte = vm.createContext({ document, ecrans, performance: { now: () => maintenant }, window: { setInterval() {}, clearInterval() {} } });
vm.runInContext(source, contexte);
assert.equal(get('duree-ecran').textContent, 'Durée : 22 s');
assert.equal(get('temps-ecran').textContent, '00:22');
assert.deepEqual(get('sequences').children.map(b => b.children[0].textContent), ecrans.map(e => `${e.secondes} s`));
for (let i = 0; i < ecrans.length; i++) {
  vm.runInContext(`choisirEcran(${i})`, contexte);
  assert.equal(get('temps-ecran').textContent, `00:${ecrans[i].secondes}`);
}
vm.runInContext("recommencer(); changerMode('auto'); marchePause()", contexte);
maintenant = 25000; // 3 s de départ + 22 s d’introduction.
vm.runInContext('afficherChrono()', contexte);
assert.equal(get('temps-ecran').textContent, '00:28');
assert.equal(get('fenetre').textContent, '00:22 – 00:50');
await vm.runInContext('basculerPleinEcran()', contexte);
assert.ok(document.fullscreenElement);
evenements.keydown({ key: 'Escape' });
await new Promise(resolve => setImmediate(resolve));
assert.equal(document.fullscreenElement, null);
assert.equal(get('plein-ecran').attrs['aria-pressed'], 'false');
document.documentElement.requestFullscreen = async () => { throw new Error('Refus'); };
await vm.runInContext('basculerPleinEcran()', contexte);
assert.ok(document.body.classList.contains('plein-ecran-local'));
evenements.keydown({ key: 'Escape' });
assert.equal(document.body.classList.contains('plein-ecran-local'), false);
console.log('OK : 8 durées, transition automatique, plein écran et secours fermés par Échap.');
