/* Réponses des collègues au questionnaire Forms : des TOTAUX seulement.
 * Fichier RÉGÉNÉRÉ par _outils/formation/forms-agreger.py : ne pas le retoucher à la main,
 * retoucher le PLAN dans le script puis le relancer.
 * Seuil de 5 : en dessous, une réponse rejoint « Autres » ou n’est pas montrée.
 * Aucun texte libre, aucun nom, aucun croisement. Phrases et notes : propositions.
 *
 * Schéma : { fictif, date, periode, effectif, seuil, questions: [q] } ; q.type vaut
 *   'unique' | 'multiple'  { intitule, effectif, modalites: [{libelle, n}], ordonne?, direct?, phrase? }
 *   'duo'                  { intitule, phrase, gauche: {titre, effectif, note?, ordonne?, modalites},
 *                            droite: {…} }
 *   'chiffres'             { intitule, phrase, tuiles: [{valeur, libelle}] }
 * q.note : ce que Loïc peut dire (conducteur seulement).
 */
window.SEANCE_DONNEES_COLLEGUES = {
  "fictif": false,
  "date": "14/12/2026",
  "periode": "du 25/11 au 07/12/2026",
  "effectif": 34,
  "seuil": 5,
  "questions": [
    {
      "id": "qui",
      "type": "chiffres",
      "intitule": "Le questionnaire",
      "phrase": "Vous êtes 34 à avoir répondu",
      "tuiles": [
        {
          "valeur": 34,
          "libelle": "réponses"
        },
        {
          "valeur": 28,
          "libelle": "enseignants"
        },
        {
          "valeur": 6,
          "libelle": "autres personnels"
        },
        {
          "valeur": "11 min",
          "libelle": "pour répondre, en moyenne"
        }
      ],
      "note": "J’ai construit la séance sur vos réponses : je le dis d’entrée. Réponses reçues du 25/11 au 07/12/2026. Ceux qui ont répondu ne sont pas toute la salle : on va le vérifier tout de suite."
    },
    {
      "id": "usage",
      "type": "unique",
      "ordonne": true,
      "direct": true,
      "intitule": "Où en êtes-vous avec l’IA dans votre travail ?",
      "effectif": 34,
      "phrase": "Plus de 8 sur 10 s’en servent déjà, au moins de temps en temps",
      "modalites": [
        {
          "libelle": "Régulièrement",
          "n": 11
        },
        {
          "libelle": "De temps en temps",
          "n": 17
        },
        {
          "libelle": "Peu, pas, ou à contrecœur",
          "n": 6
        }
      ],
      "note": "La salle répond d’abord, sans voir de chiffre. Puis côte à côte. « Peu, pas, ou à contrecœur » regroupe cinq réponses du questionnaire (essayé, évite, ne l’utilise pas, l’utilise sans le souhaiter)."
    },
    {
      "id": "emotions",
      "type": "multiple",
      "direct": true,
      "intitule": "Quelles émotions vous inspire l’IA ?",
      "effectif": 34,
      "phrase": "La prudence d’abord, la curiosité juste derrière",
      "modalites": [
        {
          "libelle": "Prudence",
          "n": 19
        },
        {
          "libelle": "Curiosité",
          "n": 16
        },
        {
          "libelle": "Enthousiasme",
          "n": 12
        },
        {
          "libelle": "Inquiétude",
          "n": 9
        },
        {
          "libelle": "Scepticisme ou opposition",
          "n": 6
        },
        {
          "libelle": "Sentiment d’être dépassé·e",
          "n": 5
        }
      ],
      "note": "Plusieurs choix possibles. Scepticisme et opposition sont réunis (seuil de 5)."
    },
    {
      "id": "echelles",
      "type": "duo",
      "intitule": "De 1 à 10 : utile pour votre métier ? à l’aise avec ces outils ?",
      "phrase": "Utile ? À l’aise ? Une moitié met 7 ou plus",
      "gauche": {
        "titre": "Utile pour mon métier",
        "effectif": 34,
        "ordonne": true,
        "note": "médiane : 6,5 sur 10",
        "modalites": [
          {
            "libelle": "7 à 10",
            "n": 17
          },
          {
            "libelle": "5 ou 6",
            "n": 10
          },
          {
            "libelle": "1 à 4",
            "n": 7
          }
        ]
      },
      "droite": {
        "titre": "À l’aise avec les outils",
        "effectif": 34,
        "ordonne": true,
        "note": "médiane : 7 sur 10",
        "modalites": [
          {
            "libelle": "7 à 10",
            "n": 18
          },
          {
            "libelle": "5 ou 6",
            "n": 10
          },
          {
            "libelle": "1 à 4",
            "n": 6
          }
        ]
      },
      "note": "Les deux réponses ne vont pas ensemble : on peut être à l’aise et la trouver peu utile, ou l’inverse. Ceux qui l’utilisent régulièrement la jugent bien plus utile."
    },
    {
      "id": "outils",
      "type": "multiple",
      "intitule": "Quels outils d’IA utilisez-vous dans votre travail ?",
      "effectif": 34,
      "phrase": "ChatGPT en tête, mais 7 outils cités au moins 5 fois",
      "modalites": [
        {
          "libelle": "ChatGPT",
          "n": 23
        },
        {
          "libelle": "Gemini",
          "n": 17
        },
        {
          "libelle": "Claude",
          "n": 13
        },
        {
          "libelle": "Copilot",
          "n": 12
        },
        {
          "libelle": "Canva",
          "n": 8
        },
        {
          "libelle": "NotebookLM",
          "n": 6
        },
        {
          "libelle": "Le Chat (Mistral)",
          "n": 6
        },
        {
          "libelle": "Autres",
          "n": 5
        }
      ],
      "note": "Plusieurs choix possibles. « Autres » : des outils cités moins de 5 fois chacun."
    },
    {
      "id": "taches",
      "type": "duo",
      "intitule": "23 tâches du quotidien, une par une",
      "phrase": "Déjà : se former, préparer. Envie : dépanner, s’organiser, corriger",
      "gauche": {
        "titre": "Vous le faites déjà avec l’IA",
        "effectif": 34,
        "modalites": [
          {
            "libelle": "Me former, chercher des ressources",
            "n": 22
          },
          {
            "libelle": "Préparer un cours",
            "n": 19
          },
          {
            "libelle": "Mails, courriers, notes",
            "n": 18
          },
          {
            "libelle": "Exercices, évaluations, corrigés",
            "n": 18
          },
          {
            "libelle": "Résumer un long document",
            "n": 15
          },
          {
            "libelle": "Présentations",
            "n": 15
          },
          {
            "libelle": "Mettre en forme",
            "n": 15
          }
        ]
      },
      "droite": {
        "titre": "Vous aimeriez savoir si elle peut aider",
        "effectif": 34,
        "modalites": [
          {
            "libelle": "Dépanner, automatiser",
            "n": 16
          },
          {
            "libelle": "Organiser mon temps",
            "n": 14
          },
          {
            "libelle": "Corriger des copies",
            "n": 13
          },
          {
            "libelle": "Adapter (PAP, PAI, dys…)",
            "n": 12
          },
          {
            "libelle": "Activités où l’élève utilise l’IA",
            "n": 12
          },
          {
            "libelle": "Tableurs, analyse de données",
            "n": 11
          },
          {
            "libelle": "Différencier",
            "n": 11
          }
        ]
      },
      "note": "Les sept premières de chaque côté. À droite : ce que la balade peut vous montrer. Corriger des copies : beaucoup d’envie, presque personne ne le fait déjà."
    },
    {
      "id": "vigilance",
      "type": "multiple",
      "intitule": "Quels points de vigilance vous semblent importants ?",
      "effectif": 34,
      "phrase": "La triche d’abord : près de 8 sur 10",
      "modalites": [
        {
          "libelle": "Triche des élèves",
          "n": 27
        },
        {
          "libelle": "Protection des données",
          "n": 22
        },
        {
          "libelle": "Perte de compétences",
          "n": 22
        },
        {
          "libelle": "Fiabilité, erreurs",
          "n": 22
        },
        {
          "libelle": "Impact environnemental",
          "n": 19
        },
        {
          "libelle": "Place de l’humain",
          "n": 17
        },
        {
          "libelle": "Droit d’auteur",
          "n": 11
        },
        {
          "libelle": "Dépendance aux entreprises",
          "n": 11
        },
        {
          "libelle": "Équité entre élèves",
          "n": 10
        }
      ],
      "note": "Plusieurs choix possibles. 3 points ex aequo juste derrière."
    },
    {
      "id": "ateliers",
      "type": "duo",
      "intitule": "Les sous-ateliers qui vous intéressent",
      "phrase": "Choisir ses outils. Cadrer l’IA des élèves",
      "gauche": {
        "titre": "Pour tous les personnels",
        "effectif": 33,
        "modalites": [
          {
            "libelle": "Quels outils choisir",
            "n": 17
          },
          {
            "libelle": "Données personnelles",
            "n": 13
          },
          {
            "libelle": "Vérifier les réponses",
            "n": 12
          },
          {
            "libelle": "IA et environnement",
            "n": 12
          },
          {
            "libelle": "Bien formuler sa demande",
            "n": 11
          }
        ]
      },
      "droite": {
        "titre": "Autour des élèves",
        "effectif": 31,
        "modalites": [
          {
            "libelle": "Faire utiliser l’IA aux élèves",
            "n": 17
          },
          {
            "libelle": "Repérer, encadrer l’IA des élèves",
            "n": 17
          },
          {
            "libelle": "Corriger des copies avec l’IA",
            "n": 15
          },
          {
            "libelle": "Différencier, adapter",
            "n": 13
          },
          {
            "libelle": "Préparer cours et évaluations",
            "n": 12
          }
        ]
      },
      "note": "Les cinq premiers de chaque liste. « Découvrir l’IA » arrive loin derrière. [à compléter par Loïc] : ce qui sera proposé après le 18/12."
    },
    {
      "id": "niveau",
      "type": "chiffres",
      "intitule": "Quel niveau vous conviendrait ?",
      "phrase": "Plus de 6 sur 10 veulent approfondir",
      "tuiles": [
        {
          "valeur": 20,
          "libelle": "approfondir : des usages avancés"
        },
        {
          "valeur": 13,
          "libelle": "premiers pas : aller un peu plus loin"
        }
      ],
      "note": "Sur 33 réponses. Ceux qui l’utilisent régulièrement veulent tous approfondir."
    },
    {
      "id": "suite",
      "type": "chiffres",
      "intitule": "Et après le 18 décembre ?",
      "phrase": "Vous êtes nombreux à vouloir continuer",
      "tuiles": [
        {
          "valeur": 24,
          "libelle": "pour une charte de l’IA, ensemble"
        },
        {
          "valeur": 11,
          "libelle": "volontaires pour tester la correction assistée (et 9 peut-être)"
        },
        {
          "valeur": 11,
          "libelle": "prêts à partager une pratique (oui ou peut-être)"
        },
        {
          "valeur": 18,
          "libelle": "pour des échanges courts le midi (oui ou peut-être)"
        }
      ],
      "note": "Charte, équipe de test, partages, midis : je reviens vers vous. [à compléter par Loïc]"
    }
  ]
};
