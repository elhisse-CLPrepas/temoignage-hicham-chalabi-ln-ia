# Témoignage pour Hicham Chalabi · LN-IA

Présentation du témoignage vidéo d’Abderrahman El Hisse, avec le logo LN-IA, une image Open Graph et un téléprompteur sur une page séparée.

Site : https://elhisse-clprepas.github.io/temoignage-hicham-chalabi-ln-ia/

## Développement

Avec Node.js 22.12 ou supérieur, dans `Projet-Vite` :

```sh
npm ci
npm run dev
```

`npm run build` prépare les médias puis produit `Projet-Vite/dist`. `npm run preview` permet de consulter cette version. `node scripts/verifier-interface.mjs` vérifie le téléprompteur.

## Médias et partage

La vidéo et le logo originaux restent à la racine. Le script `preparer-medias.mjs` les copie avec des noms compatibles avec les URL dans le dossier public généré. L’image de partage et l’affiche du lecteur sont `Affiches/partage-temoignage.jpg` (1200 × 630). Le script `creer-image-partage.py` permet de la régénérer avec Pillow et les polices Windows Segoe UI.

Les métadonnées Open Graph et Twitter sont dans `Projet-Vite/index.html`. Si l’adresse du site change, modifier aussi les URL absolues de ces métadonnées et la balise canonique.

## Versionnement et déploiement

Le dépôt conserve les sources, les médias et les documents de préparation. Les dépendances, les sorties de compilation et les fichiers temporaires sont ignorés. Chaque envoi sur `main` déclenche le déploiement GitHub Pages par le workflow `.github/workflows/pages.yml`.
