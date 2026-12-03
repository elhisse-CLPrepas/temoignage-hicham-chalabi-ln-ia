import { mkdir, copyFile } from 'node:fs/promises';

const destination = new URL('../public/', import.meta.url);
await mkdir(destination, { recursive: true });
for (const [source, cible] of [
  ['témoignage-hicham-chalabi.mp4', 'temoignage-hicham-chalabi.mp4'],
  ['logo-LN-IA.png', 'logo-LN-IA.png'],
  ['Affiches/partage-temoignage.jpg', 'partage-temoignage.jpg'],
]) {
  await copyFile(new URL(`../../${source}`, import.meta.url), new URL(cible, destination));
}
