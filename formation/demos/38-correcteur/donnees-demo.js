/* ============================================================
   Démo 38 — la « base » fictive, partagée par les deux vues.
   Tout est inventé : un TP fictif de 2nde, trois copies fictives,
   des codes tirés à la main. Les structures, elles, sont celles du
   Correcteur (Correcteur/correcteur/serveur.py : grille_vide, COMP_DEFAUT ;
   corrections.json tel que l'écrivent claude_lots.py et serveur.py).
   ============================================================ */
(function (global) {
  'use strict';

  /* repris de Correcteur/correcteur/serveur.py (COMP_DEFAUT, sans le texte « prog ») */
  var COMP = {
    APP: { sym: '◆', court: 'APP', nom: "S'approprier", couleur: '#2563a8' },
    ANA: { sym: '▲', court: 'ANA-RAI', nom: 'Analyser / Raisonner', couleur: '#7b3fa0' },
    REA: { sym: '●', court: 'REA', nom: 'Réaliser', couleur: '#1f8a4c' },
    VAL: { sym: '■', court: 'VAL', nom: 'Valider', couleur: '#c2620e' },
    COM: { sym: '★', court: 'COM', nom: 'Communiquer', couleur: '#b3243b' }
  };

  /* La grille (étape 1 en vrai) : un TP fictif sur la masse volumique. */
  var GRILLE = {
    COMP: COMP,
    QUESTIONS: { '1': 'Relever la masse et le volume', '2': 'Calculer la masse volumique', '3': 'Identifier le liquide' },
    PAGE_DE_Q: { '1': 1, '2': 1, '3': 1 },
    GRILLE: [
      { id: '1a', q: '1', comp: 'APP', crit: 'm et V relevés, avec leur unité', bar: 1, redige: false },
      { id: '2a', q: '2', comp: 'REA', crit: 'Calcul de ρ juste', bar: 1.5, redige: false, depend: ['1a'] },
      { id: '2b', q: '2', comp: 'COM', crit: 'Résultat donné dans une phrase', bar: 0.5, redige: true },
      { id: '3a', q: '3', comp: 'VAL', crit: 'Comparaison avec les données et conclusion', bar: 1, redige: false, depend: ['2a'] }
    ],
    CORRIGE: {
      '1': 'm = 15,8 g et V = 20,0 mL.',
      '2': 'ρ = m ÷ V = 15,8 g ÷ 20,0 mL = 0,79 g/mL. « La masse volumique du liquide est 0,79 g/mL. »',
      '3': 'D’après les données, 0,79 g/mL est la masse volumique de l’éthanol : le liquide est de l’éthanol.'
    },
    REFLEXES: [],
    total: 4,
    sous_titre: '2nde démo · sujet fictif'
  };

  var EVAL = { id: 'demo', titre: 'TP démo · Un liquide inconnu', classe: '2nde démo', nb_pages: 1 };

  /* Les copies (étape 2 en vrai) : une page chacune, un code de 4 signes
     (alphabet de stockage.py, sans I, O, 0, 1). Codes inventés. */
  var COPIES = {
    ordre: ['K7QX', 'M4TR', 'W9HD'],
    copies: { K7QX: { pages: { '1': ['K7QX-p1'] } }, M4TR: { pages: { '1': ['M4TR-p1'] } }, W9HD: { pages: { '1': ['W9HD-p1'] } } }
  };

  /* Les noms (étape 3 en vrai : chiffrés sur le PC, jamais envoyés à Claude). */
  var NOMS = { noms: { K7QX: 'Élève fictif A', M4TR: 'Élève fictif B', W9HD: 'Élève fictif C' }, pap: [] };

  /* Ce que la copie porte vraiment : sert seulement à dessiner la « photo »
     fictive (et à guider le visiteur, qui n'a pas la copie papier). */
  var ECRIT = {
    K7QX: { '1': 'm = 15,8 g et V = 20,0 mL', '2': 'ρ = m ÷ V = 15,8 ÷ 20,0 = 0,79 g/mL', '3': 'C’est de l’éthanol car sa masse volumique est la plus proche.' },
    M4TR: { '1': 'm = 15,8 g   V = 20 mL', '2': 'ρ = 15,8 ÷ 20 = 0,79 g/mL. La masse volumique est 0,79 g/mL.', '3': 'C’est de l’eau.' },
    W9HD: { '1': 'm = 15,8   V = 20,0', '2': 'ρ = 0,79', '3': 'éthanol' }
  };

  /* Les corrections au retour de Claude (étape 4 en vrai : réponse JSON
     collée, importée par claude_lots.py). {{…}} = lecture douteuse. */
  function semis() {
    return {
      K7QX: {
        lu: { '1': 'm = 15,8 g et V = 20,0 mL', '2': 'ρ = m ÷ V = 15,8 ÷ 20,0 = 0,{{19}} g/mL', '3': 'C’est de l’éthanol car sa masse volumique est la plus proche.' },
        lu_auteur: { '1': 'ia', '2': 'ia', '3': 'ia' },
        res: {
          '1a': { pts: 1, st: 'v', conseil: '', prof: '', auteur: 'ia' },
          '2a': { pts: 0.75, st: 'o', conseil: 'Vérifie ta division : 15,8 ÷ 20,0 ne donne pas 0,19.', prof: '', auteur: 'ia' },
          '2b': { pts: 0.25, st: 'v', conseil: 'Termine par une phrase : « La masse volumique du liquide est… ».', prof: '', auteur: 'ia' },
          '3a': { pts: 1, st: 'o', conseil: '', prof: '⚠ incohérence possible avec la Q2 (0,19 lu). Si l’élève a écrit 0,79, la conclusion est juste.', auteur: 'ia' }
        },
        signal: 'Q2 : le dernier chiffre est peu lisible (0,19 ou 0,79 ?). La Q3 en dépend.',
        lu_par_ia: true,
        historique: [{ t: '2026-12-05 21:40:00', qui: 'ia', quoi: 'import lot 1' }]
      },
      M4TR: {
        lu: { '1': 'm = 15,8 g   V = 20 mL', '2': 'ρ = 15,8 ÷ 20 = 0,79 g/mL. La masse volumique est 0,79 g/mL.', '3': 'C’est de l’eau.' },
        lu_auteur: { '1': 'ia', '2': 'ia', '3': 'ia' },
        res: {
          '1a': { pts: 1, st: 'v', conseil: '', prof: '', auteur: 'ia' },
          '2a': { pts: 1.5, st: 'v', conseil: '', prof: '', auteur: 'ia' },
          '2b': { pts: 0.5, st: 'v', conseil: '', prof: '', auteur: 'ia' },
          '3a': { pts: 0, st: 'v', conseil: 'L’eau a une masse volumique de 1,00 g/mL : compare ton résultat aux données.', prof: '', auteur: 'prof' }
        },
        lu_par_ia: true, note_finale: 3, valide: true, valide_le: '2026-12-05 22:05:00',
        historique: [{ t: '2026-12-05 21:40:00', qui: 'ia', quoi: 'import lot 1' },
                     { t: '2026-12-05 22:04:00', qui: 'prof', quoi: '3a pts', avant: 0.5, apres: 0 },
                     { t: '2026-12-05 22:05:00', qui: 'prof', quoi: 'validation, note 3' }]
      }
    };
  }

  function corrections() {
    var K = global.Demo ? Demo.lire('corrections', null) : null;
    return K || semis();
  }

  global.DONNEES38 = { COMP: COMP, GRILLE: GRILLE, EVAL: EVAL, COPIES: COPIES, NOMS: NOMS, ECRIT: ECRIT, semis: semis, corrections: corrections };
})(window);
