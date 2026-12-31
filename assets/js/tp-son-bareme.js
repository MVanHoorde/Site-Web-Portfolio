/* ============================================================
   tp-son-bareme.js — le barème du TP tournant « Trois façons de
   produire un son » (ES 1re, thème 2, chapitre 1). 31/12/2026.

   UNE SEULE SOURCE pour la page de l'élève (points affichés, rendu)
   et pour celle du professeur (prof/tp-son.html).
   🔴 Dépôt public : ni réponse attendue ni indice de correction ici.

   20 points : 5 pendant la séance, 8 pour le poste 2 (obligatoire),
   7 pour le poste 1 ou le poste 3, au choix de l'élève.
   Dans chaque poste, la partie A se prépare à la maison.

   question : { code, n: 'B2', titre, pts, texte: 1 | photo: 1, dessin: code }
     texte  : réponse rédigée ([data-focus-code])
     photo  : image déposée ([data-depot-code])
     dessin : code d'un dessin facultatif, qui accompagne la réponse
   ============================================================ */
window.TP_SON = {
  tp: 'es1-tp-son',            /* clé de progression, et code du TP en base (072) */
  sequence: 'es1-t2-c1',       /* dossier des images dans « depots » */
  nom: 'TP tournant — trois façons de produire un son',
  sur: 20,
  obligatoire: '2',
  choix: ['1', '3'],
  seance: {
    titre: 'Pendant la séance', sur: 5, pas: 0.5,
    criteres: [
      { code: 'preparation', titre: 'Préparation', pts: 1, dit: 'Les documents sont lus et la partie A est faite avant d’arriver.',
        paliers: { '0': 'rien n’est prêt', '0.5': 'préparé en partie', '1': 'tout est prêt' } },
      { code: 'autonomie', titre: 'Autonomie', pts: 1, dit: 'Tu avances seul, tu relis la consigne, tu appelles quand il le faut.',
        paliers: { '0': 'attend qu’on fasse à sa place', '0.5': 'avance avec des relances', '1': 'avance seul, appelle au bon moment' } },
      { code: 'gestes-2', titre: 'Gestes, poste 2', pts: 1, dit: 'Le montage est conforme, le fuseau est net, les longueurs sont bien mesurées.',
        paliers: { '0': 'n’a pas manipulé', '0.5': 'mesures approximatives ou aidées', '1': 'réglages et mesures soignés' } },
      { code: 'gestes-choix', titre: 'Gestes, poste 1 ou 3', pts: 1, dit: 'Les enregistrements ou les relevés sont faits avec soin.',
        paliers: { '0': 'n’a pas manipulé', '0.5': 'mesures approximatives ou aidées', '1': 'réglages et mesures soignés' } },
      { code: 'soin', titre: 'Travail de groupe et rangement', pts: 1, dit: 'Chacun manipule, et le poste est rendu propre au changement.',
        paliers: { '0': 'laisse faire, ou poste en désordre', '0.5': 'participe un peu, rangement à moitié', '1': 'participe, poste rendu propre' } }
    ]
  },
  postes: {
    '1': { titre: 'Deux sons à l’ordinateur', court: 'Ordinateur', sur: 7, questions: [
      { code: 'SON-TP1A1', n: 'A1', titre: 'La chaîne de mesure', pts: 1, texte: 1 },
      { code: 'SON-TP1A2', n: 'A2', titre: 'Un son inconnu', pts: 1.5, texte: 1 },
      { code: 'SON-TP1B1', n: 'B1', titre: 'Diapason : signal et spectre', pts: 0.5, photo: 1 },
      { code: 'SON-TP1B2', n: 'B2', titre: 'Diapason : la hauteur, par le calcul', pts: 0.5, texte: 1 },
      { code: 'SON-TP1B3', n: 'B3', titre: 'Diapason : la hauteur, par la mesure', pts: 0.5, texte: 1 },
      { code: 'SON-TP1B4', n: 'B4', titre: 'Diapason : la note jouée', pts: 0.5, texte: 1 },
      { code: 'SON-TP1C1', n: 'C1', titre: 'Voix : signal et spectre', pts: 0.5, photo: 1 },
      { code: 'SON-TP1C2', n: 'C2', titre: 'Voix : la hauteur, de deux manières', pts: 0.5, texte: 1 },
      { code: 'SON-TP1C3', n: 'C3', titre: 'Voix et diapason : la même note ?', pts: 0.5, texte: 1 },
      { code: 'SON-TP1D1', n: 'D1', titre: 'Bilan : son pur, son composé', pts: 1, texte: 1 }
    ] },
    '2': { titre: 'La corde vibrante', court: 'Corde vibrante', sur: 8, questions: [
      { code: 'SON-TP2A1', n: 'A1', titre: 'Le principe de l’expérience', pts: 1.5, texte: 1, dessin: 'SON-TP2A1d' },
      { code: 'SON-TP2A2', n: 'A2', titre: 'La légende du schéma', pts: 1, texte: 1 },
      { code: 'SON-TP2B1', n: 'B1', titre: 'Les premières observations', pts: 1, texte: 1, dessin: 'SON-TP2B1d' },
      { code: 'SON-TP2B2', n: 'B2', titre: 'Le tableau et le graphique', pts: 1.5, photo: 1 },
      { code: 'SON-TP2B3', n: 'B3', titre: 'Les mesures et la formule', pts: 1.5, texte: 1 },
      { code: 'SON-TP2C1', n: 'C1', titre: 'La longueur doublée', pts: 0.5, texte: 1 },
      { code: 'SON-TP2C2', n: 'C2', titre: 'La prédiction de L₃', pts: 1, texte: 1 }
    ] },
    '3': { titre: 'La colonne d’air', court: 'Colonne d’air', sur: 7, questions: [
      { code: 'SON-TP3A1', n: 'A1', titre: 'Le principe de l’expérience', pts: 1.5, texte: 1, dessin: 'SON-TP3A1d' },
      { code: 'SON-TP3A2', n: 'A2', titre: 'La légende du schéma', pts: 1, texte: 1 },
      { code: 'SON-TP3B1', n: 'B1', titre: 'Les fuseaux et les nœuds', pts: 1.5, texte: 1 },
      { code: 'SON-TP3B2', n: 'B2', titre: 'Le dessin des fuseaux', pts: 2, photo: 1 },
      { code: 'SON-TP3C1', n: 'C1', titre: 'La conclusion', pts: 1, texte: 1 }
    ] }
  }
};
