# Témoignage pour Monsieur Hicham Chalabi

Abderrahman El Hisse · LN-IA

## Tourner la vidéo

1. Faites un clic droit sur le ZIP dans Windows et choisissez **Extraire tout**. Dans le dossier extrait, double-cliquez sur `OUVRIR-Teleprompteur.html`. La page s’ouvre dans votre navigateur et fonctionne hors connexion.
2. Réglez la taille du texte avec **A−** et **A+**. Placez la fenêtre près de la webcam. Cliquez sur **Plein écran** ou appuyez sur **F**, puis sur **Échap** pour quitter. Si le navigateur refuse le plein écran, un mode lecture agrandie est proposé et se ferme également avec **Échap**. Le plein écran lancé séparément avec **F11** se quitte avec **F11**.
3. Choisissez **Manuel** pour avancer avec **Suivant** ou les flèches du clavier. Depuis l’introduction, **Automatique** fait défiler les huit écrans sur trois minutes.
4. Lancez l’enregistrement de la webcam et du microphone dans OBS Studio ou sur votre appareil. Revenez au téléprompteur et cliquez sur **Démarrer**. Le décompte vous laisse trois secondes pour regarder l’objectif.
5. Prononcez le texte en grands caractères. Les lignes **Voix et pauses** et **Enchaînement** guident la respiration et le passage à l’idée suivante.
6. En mode manuel, cliquez sur **Terminer** après les remerciements. Gardez le regard vers l’objectif un instant avant d’arrêter l’enregistrement.

**Pause** et **Reprendre** agissent sur le chrono. Avec le focus dans la zone de lecture, la touche **Espace** fonctionne aussi. **Recommencer** revient à l’introduction et remet le chrono à zéro. Vous pouvez répéter un passage en le sélectionnant dans **Parcours**.

## Minutage cible du témoignage

Les trois minutes commencent après le décompte. En manuel, le chrono suit votre durée de lecture et affiche le dépassement éventuel de chaque écran.

| Écran | Passage | Plage prévue |
| --- | --- | --- |
| Introduction | Présentation et centres d’intérêt | 00:00–00:22 |
| Axe 1 | Rencontre en 2018 et parcours à l’EMC | 00:22–00:50 |
| Axe 2 | Conscience de soi | 00:50–01:16 |
| Axe 3 · 1/2 | Coaching de vie et coaching scolaire | 01:16–01:39 |
| Axe 3 · 2/2 | Exemple dans l’enseignement | 01:39–02:02 |
| Axe 4 · 1/2 | Formation à l’intelligence artificielle | 02:02–02:22 |
| Axe 4 · 2/2 | Recommandation | 02:22–02:40 |
| Conclusion | Remerciements | 02:40–03:00 |

## Affiches pour le montage

- `Affiches/01-Ouverture.jpg` présente le titre et l’auteur.
- `Affiches/02-Cloture.jpg` affiche les remerciements.

Les deux visuels sont au format 16:9, 1920 × 1080 pixels. Dans le montage, vous pouvez ajouter deux à trois secondes pour chaque visuel.

## Modifier le projet dans VS Code

Ouvrez le dossier `Projet-Vite`. Avec Node.js 24, ouvrez le terminal intégré et lancez ces commandes.

```bash
npm ci
npm run dev
```

Suivez l’adresse indiquée dans le terminal. Modifiez `src/texte.js` pour changer le texte, les repères ou la durée de chaque écran. Les plages du parcours et la durée cible se recalculent automatiquement.

```bash
npm run build
```

La compilation génère une nouvelle page autonome dans `dist/OUVRIR-Teleprompteur.html`.
