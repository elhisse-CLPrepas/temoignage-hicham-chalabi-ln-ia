import { readFile, writeFile } from 'node:fs/promises';

const dossier = new URL('../dist/', import.meta.url);
const page = await readFile(new URL('teleprompteur.html', dossier), 'utf8');

const baliseScript = /<script\b[^>]*\bsrc="(\.\/assets\/[^"]+\.js)"[^>]*><\/script>/;
const baliseStyles = /<link\b[^>]*\brel="stylesheet"[^>]*\bhref="(\.\/assets\/[^"]+\.css)"[^>]*>/;
const script = page.match(baliseScript);
const styles = page.match(baliseStyles);

if (!script || !styles) {
  throw new Error('Impossible de retrouver le script et les styles générés par Vite.');
}

const [javascript, css] = await Promise.all([
  readFile(new URL(script[1], dossier), 'utf8'),
  readFile(new URL(styles[1], dossier), 'utf8'),
]);

const autonome = page
  .replace(baliseStyles, () => `<style>\n${css}\n</style>`)
  .replace(baliseScript, () => `<script type="module">\n${javascript.replaceAll('</script', '<\\/script')}\n</script>`);

await writeFile(new URL('OUVRIR-Teleprompteur.html', dossier), autonome, 'utf8');
await writeFile(new URL('../../OUVRIR-Teleprompteur.html', import.meta.url), autonome, 'utf8');
console.log('Page autonome générée dans dist/OUVRIR-Teleprompteur.html');
