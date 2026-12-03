import './styles.css';
import { ecrans } from './texte.js';

const element = (id) => document.getElementById(id);
const elements = {
  plan: element('sequences'),
  lecture: element('lecture'),
  texte: element('texte'),
  titre: element('titre-ecran'),
  etape: element('etape'),
  fenetre: element('fenetre'),
  rythme: element('rythme'),
  transition: element('transition'),
  annonce: element('annonce'),
  statutPrise: element('statut-prise'),
  tempsPrise: element('temps-prise'),
  progression: element('progression'),
  chronoEcran: element('chrono-ecran'),
  statutEcran: element('statut-ecran'),
  tempsEcran: element('temps-ecran'),
  precedent: element('precedent'),
  marchePause: element('lecture-pause'),
  suivant: element('suivant'),
  pleinEcran: element('plein-ecran'),
  diminuer: element('diminuer'),
  agrandir: element('agrandir'),
};

const modes = [...document.querySelectorAll('[data-mode]')];
const dernier = ecrans.length - 1;
const reperes = [0];
for (const ecran of ecrans) {
  reperes.push(reperes.at(-1) + ecran.secondes);
}
const objectif = reperes.at(-1);
const delaiDepart = 3000;

const etat = {
  index: 0,
  mode: 'manuel',
  depart: null,
  cumul: 0,
  debutEcran: 0,
  termine: false,
  taille: 0,
};

let intervalle;

function formatterTemps(secondes) {
  const minutes = Math.floor(secondes / 60);
  return [minutes, secondes % 60].map((nombre) => String(nombre).padStart(2, '0')).join(':');
}

function actualiserTexte(noeud, valeur) {
  if (noeud.textContent !== valeur) noeud.textContent = valeur;
}

function creerParagraphe(texte, accents) {
  const paragraphe = document.createElement('p');
  let reste = texte;
  for (const accent of accents) {
    const index = reste.indexOf(accent);
    if (index === -1) continue;
    paragraphe.append(reste.slice(0, index));
    const fort = document.createElement('strong');
    fort.textContent = accent;
    paragraphe.append(fort);
    reste = reste.slice(index + accent.length);
  }
  paragraphe.append(reste);
  return paragraphe;
}

const boutonsParcours = ecrans.map((ecran, index) => {
  const bouton = document.createElement('button');
  bouton.type = 'button';
  const temps = document.createElement('span');
  temps.className = 'chiffres';
  temps.textContent = `${ecran.secondes} s`;
  bouton.title = `${ecran.menu} : durée ${ecran.secondes} s, passage ${formatterTemps(reperes[index])} – ${formatterTemps(reperes[index + 1])}`;
  const titre = document.createElement('span');
  titre.textContent = ecran.menu;
  bouton.append(temps, titre);
  bouton.addEventListener('click', () => choisirEcran(index));
  return bouton;
});

function afficherEcran() {
  const { index } = etat;
  const ecran = ecrans[index];
  actualiserTexte(elements.etape, ecran.etape);
  actualiserTexte(elements.titre, ecran.titre);
  actualiserTexte(elements.fenetre, `${formatterTemps(reperes[index])} – ${formatterTemps(reperes[index + 1])}`);
  actualiserTexte(element('duree-ecran'), `Durée : ${ecran.secondes} s`);
  elements.texte.replaceChildren(...ecran.texte.map((paragraphe) => creerParagraphe(paragraphe, ecran.accent)));
  elements.lecture.scrollTop = 0;
  actualiserTexte(elements.rythme, ecran.rythme);
  actualiserTexte(elements.transition, ecran.transition);
  boutonsParcours.forEach((bouton, position) => {
    if (position === index) bouton.setAttribute('aria-current', 'step');
    else bouton.removeAttribute('aria-current');
  });
  if (elements.plan.scrollWidth > elements.plan.clientWidth) {
    const bouton = boutonsParcours[index];
    elements.plan.scrollLeft = bouton.offsetLeft - (elements.plan.clientWidth - bouton.offsetWidth) / 2;
  }
  elements.precedent.disabled = index === 0;
  elements.suivant.disabled = etat.termine && index === dernier;
  actualiserTexte(elements.suivant, index === dernier ? 'Terminer' : 'Suivant');
  actualiserTexte(elements.annonce, `${ecran.etape}. ${ecran.titre}.`);
}

function ecouleA(maintenant) {
  if (etat.depart === null) return etat.cumul;
  return etat.cumul + Math.max(0, maintenant - etat.depart);
}

function arreterChrono(temps) {
  etat.cumul = temps;
  etat.depart = null;
  window.clearInterval(intervalle);
}

function clorePrise(temps) {
  arreterChrono(temps);
  etat.termine = true;
  if (etat.index === dernier) elements.suivant.disabled = true;
  actualiserTexte(elements.annonce, 'Prise terminée.');
}

function avancerAutomatiquement(temps) {
  let limite = etat.debutEcran + ecrans[etat.index].secondes * 1000;
  while (temps >= limite) {
    if (etat.index === dernier) {
      clorePrise(limite);
      return;
    }
    etat.index += 1;
    etat.debutEcran = limite;
    afficherEcran();
    limite += ecrans[etat.index].secondes * 1000;
  }
}

function afficherChrono() {
  const maintenant = performance.now();
  const enCours = etat.depart !== null;
  const attente = enCours ? Math.max(0, Math.ceil((etat.depart - maintenant) / 1000)) : 0;

  if (enCours && attente === 0 && etat.mode === 'auto') {
    avancerAutomatiquement(ecouleA(maintenant));
  }

  const temps = ecouleA(maintenant);
  const consomme = temps - etat.debutEcran;
  const restant = ecrans[etat.index].secondes * 1000 - consomme;
  const depassement = restant < 0;
  const secondesEcran = Math.ceil(Math.abs(restant) / 1000);

  actualiserTexte(elements.tempsPrise, formatterTemps(Math.floor(temps / 1000)));
  elements.progression.value = Math.min(temps / 1000, objectif);
  actualiserTexte(elements.statutEcran, depassement ? 'Dépassement' : 'Reste sur cet écran');
  elements.chronoEcran.classList.toggle('depassement', depassement);
  actualiserTexte(elements.tempsEcran, `${depassement ? '+' : ''}${formatterTemps(secondesEcran)}`);

  if (etat.termine) {
    actualiserTexte(elements.statutPrise, 'Prise terminée');
    actualiserTexte(elements.marchePause, 'Nouvelle prise');
  } else if (attente > 0) {
    actualiserTexte(elements.statutPrise, `Départ dans ${attente} s`);
    actualiserTexte(elements.marchePause, 'Annuler');
  } else if (etat.depart !== null) {
    actualiserTexte(elements.statutPrise, 'Temps de prise');
    actualiserTexte(elements.marchePause, 'Pause');
  } else if (temps > 0) {
    actualiserTexte(elements.statutPrise, 'Prise en pause');
    actualiserTexte(elements.marchePause, 'Reprendre');
  } else {
    actualiserTexte(elements.statutPrise, 'Temps de prise');
    actualiserTexte(elements.marchePause, 'Démarrer');
  }
}

function choisirEcran(index) {
  if (index < 0 || index > dernier || (index === etat.index && !etat.termine)) return;
  etat.index = index;
  etat.debutEcran = ecouleA(performance.now());
  etat.termine = false;
  afficherEcran();
  afficherChrono();
}

function suivant() {
  if (etat.index < dernier) {
    choisirEcran(etat.index + 1);
  } else if (!etat.termine) {
    clorePrise(ecouleA(performance.now()));
    afficherChrono();
  }
}

function recommencer() {
  arreterChrono(0);
  etat.index = 0;
  etat.debutEcran = 0;
  etat.termine = false;
  afficherEcran();
  afficherChrono();
}

function marchePause() {
  if (etat.termine) recommencer();
  const maintenant = performance.now();
  if (etat.depart === null) {
    etat.depart = maintenant + (etat.cumul === 0 ? delaiDepart : 0);
    intervalle = window.setInterval(afficherChrono, 125);
  } else {
    arreterChrono(ecouleA(maintenant));
  }
  afficherChrono();
}

function changerMode(mode) {
  if (mode === etat.mode) return;
  etat.mode = mode;
  etat.debutEcran = ecouleA(performance.now());
  for (const bouton of modes) {
    bouton.setAttribute('aria-pressed', String(bouton.dataset.mode === mode));
  }
  afficherChrono();
}

function changerTaille(pas) {
  etat.taille = Math.min(3, Math.max(-2, etat.taille + pas));
  elements.texte.style.setProperty('--ajustement', `${etat.taille * 0.25}rem`);
  elements.diminuer.disabled = etat.taille === -2;
  elements.agrandir.disabled = etat.taille === 3;
}

async function basculerPleinEcran() {
  if (document.fullscreenElement || document.body.classList.contains('plein-ecran-local')) {
    await quitterPleinEcran();
    return;
  }
  try {
    await document.documentElement.requestFullscreen();
  } catch {
    document.body.classList.add('plein-ecran-local');
    actualiserPleinEcran();
    actualiserTexte(elements.annonce, 'Mode lecture agrandie. Appuyez sur Échap pour quitter.');
  }
}

function actualiserPleinEcran() {
  const actif = Boolean(document.fullscreenElement) || document.body.classList.contains('plein-ecran-local');
  elements.pleinEcran.setAttribute('aria-pressed', String(actif));
  actualiserTexte(elements.pleinEcran, actif ? 'Quitter le plein écran (Échap)' : 'Plein écran');
}

async function quitterPleinEcran() {
  document.body.classList.remove('plein-ecran-local');
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
  } catch {
    actualiserTexte(elements.annonce, 'La sortie du plein écran a échoué. Réessayez avec le bouton Quitter le plein écran.');
  }
  actualiserPleinEcran();
}

elements.plan.append(...boutonsParcours);
element('duree-parcours').textContent = formatterTemps(objectif);
element('objectif').textContent = formatterTemps(objectif);
elements.progression.max = objectif;

elements.precedent.addEventListener('click', () => choisirEcran(etat.index - 1));
elements.marchePause.addEventListener('click', marchePause);
elements.suivant.addEventListener('click', suivant);
element('recommencer').addEventListener('click', recommencer);
elements.diminuer.addEventListener('click', () => changerTaille(-1));
elements.agrandir.addEventListener('click', () => changerTaille(1));
elements.pleinEcran.addEventListener('click', basculerPleinEcran);
modes.forEach((bouton) => bouton.addEventListener('click', () => changerMode(bouton.dataset.mode)));

document.addEventListener('fullscreenchange', actualiserPleinEcran);

document.addEventListener('keydown', (evenement) => {
  if (evenement.key === 'Escape') {
    void quitterPleinEcran();
    return;
  }
  if (evenement.ctrlKey || evenement.altKey || evenement.metaKey || evenement.repeat) return;
  if (evenement.key === 'ArrowLeft') {
    evenement.preventDefault();
    choisirEcran(etat.index - 1);
  }
  if (evenement.key === 'ArrowRight') {
    evenement.preventDefault();
    suivant();
  }
  if (evenement.code === 'Space' && !evenement.target.closest?.('button')) {
    evenement.preventDefault();
    marchePause();
  }
  if (evenement.key.toLowerCase() === 'f') {
    evenement.preventDefault();
    basculerPleinEcran();
  }
});

afficherEcran();
afficherChrono();
