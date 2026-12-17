/**
 * The topics of the help in French (DOC-01, LAN-01).
 *
 * Every topic of the German base has a title and the same steps in this
 * language, so the help speaks the language of the content of the person.
 * The texts are a draft: no fluent speaker has read them yet (F-03, #29).
 */

import type { HelpTexts } from "./types.js";

/** The topics of the help in French. */
export const FR_HELP: HelpTexts = {
  "help.self.board": {
    title: "Mon tableau",
    steps: [
      "Touche ou clique une case. La case est dite à voix haute.",
      "La phrase se trouve en bas. Elle reste jusqu’à ce que tu l’effaces.",
      "Avec « Annuler » tu reprends la dernière case.",
      "Avec « Vider » tu effaces toute la phrase.",
    ],
  },
  "help.keyboard": {
    title: "Au clavier",
    steps: [
      "Tab passe d’une case à l’autre.",
      "Entrée ou la barre d’espace active la case qui a le focus.",
      "Le chemin vers le tableau principal reste toujours possible.",
    ],
  },
  "help.support.prepare": {
    title: "Préparer une routine",
    steps: [
      "Ouvre « Préparer » et choisis un modèle.",
      "Avec « Créer une copie » une copie est créée. Le modèle reste inchangé.",
      "Les étapes peuvent être ajoutées, déplacées, renommées et retirées.",
      "Le tableau à l’écran ne change pas pour autant.",
    ],
  },
  "help.support.protection": {
    title: "Protéger l’éditeur",
    steps: [
      "Avec « Protéger l’éditeur » personne ne change quelque chose par accident.",
      "Communiquer et le chemin vers le tableau principal restent possibles.",
      "Tu vois toujours une raison quand une modification est refusée.",
    ],
  },
  "help.family.local": {
    title: "Ce qui reste sur cet appareil",
    steps: [
      "Les tableaux, les routines et les réglages restent sur cet appareil.",
      "Il n’y a pas de compte, pas de publicité et pas de connexion vers l’extérieur.",
      "Si tu utilises un appareil avec d’autres, tu peux protéger l’éditeur.",
    ],
  },
  "help.restore": {
    title: "Restaurer une sauvegarde",
    steps: [
      "Avec « Exporter une sauvegarde » tu écris un fichier sur l’appareil.",
      "Avec « Importer une sauvegarde » tu le relis.",
      "Avant cela tu vois ce qui serait remplacé. Avec Annuler, tout reste inchangé.",
    ],
  },
  "help.offline": {
    title: "Travailler sans réseau",
    steps: [
      "Après la préparation hors ligne, l’application démarre sans connexion.",
      "La réserve ne contient que l’application elle-même, pas tes tableaux.",
      "Tes tableaux restent dans la mémoire de la page et ne vont nulle part.",
    ],
  },
};
