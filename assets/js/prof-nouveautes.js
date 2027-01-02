/* ============================================================
 *  prof-nouveautes.js — les nouveautés annoncées aux enseignants
 *  (fenêtre « ✨ Nouveautés » du tableau de bord, prof-gestion.js)
 *
 *  À la connexion, un enseignant voit une fois les éditions qu'il
 *  n'a pas encore vues ; le numéro de la dernière vue est gardé en
 *  base (reglages_enseignant.nouveautes_vues.cours, bdd/schema/038),
 *  donc sur tous ses appareils. Il les revoit quand il veut :
 *  bouton « ✨ Nouveautés » de la barre du haut.
 *
 *  🔴 CONSIGNE DE LOÏC (11/11/2026) : toute évolution qui change
 *  quelque chose pour les collègues s'accompagne d'une édition ici,
 *  que Claude propose d'office.
 *
 *  AJOUTER UNE ÉDITION
 *   · en tête de liste, n = le plus grand numéro + 1 (jamais réutilisé) ;
 *   · espaces : les espaces concernés ('snt', 'es1', 'est', 'pc2',
 *     'cfa', 'emc') ; absent = tous. Un collègue ne voit que les
 *     éditions d'un espace où il a une classe ;
 *   · peu de mots : ce qui change, où le trouver, pas la technique ;
 *   · un visuel par point, en HTML avec les classes nv-… de
 *     prof-gestion.js (nv-ecran, nv-ligne, nv-case, nv-puce, nv-bouton…).
 * ============================================================ */
window.PROF_NOUVEAUTES = [
  {
    n: 28,
    date: '2027-01-02',
    espaces: ['pc2'],
    titre: 'Physique-chimie 2nde : solutions aqueuses et principe d’inertie',
    points: [
      {
        titre: '📘 Deux chapitres repris',
        texte: 'Schémas redessinés, méthodes animées étape par étape, et une fiche élève à imprimer pour chaque chapitre.',
        visuel:
          '<div class="nv-ecran">' +
            '<div class="nv-ligne"><span>Les solutions aqueuses</span><a class="nv-bouton" href="../pages/2nde-pc-t1-c5-solutions-aqueuses.html" target="_blank" rel="noopener">Ouvrir →</a></div>' +
            '<div class="nv-ligne"><span>Le principe d’inertie</span><a class="nv-bouton" href="../pages/2nde-pc-t2-c3-principe-d-inertie.html" target="_blank" rel="noopener">Ouvrir →</a></div>' +
          '</div>'
      },
      {
        titre: '🎵 Huit quiz Diapason, trois nouvelles questions',
        texte: 'Ils remplacent les Kahoot de ces deux chapitres. L’élève y légende un schéma, monte un protocole ou trace une flèche.',
        visuel:
          '<div class="nv-ecran">' +
            '<div class="nv-ligne"><span>Légende le schéma</span><span class="nv-puce">nouveau</span></div>' +
            '<div class="nv-ligne"><span>Monte le protocole</span><span class="nv-puce">nouveau</span></div>' +
            '<div class="nv-ligne"><span>Trace la flèche</span><span class="nv-puce">nouveau</span></div>' +
          '</div>'
      }
    ]
  },
  {
    n: 27,
    date: '2027-01-02',
    espaces: ['pc2'],
    titre: 'Physique-chimie 2nde : deux TP de mouvement en ligne',
    points: [
      {
        titre: '🚀 Une fusée, puis un canon',
        texte: 'L’élève pointe un décollage, tire au canon, mesure des vitesses, puis trace tout avec Python, pas à pas. Les liens sont dans le chapitre « Décrire le mouvement ». Pour l’instant, l’envoi et la correction sont réservés aux classes de Loïc.',
        visuel:
          '<div class="nv-ecran">' +
            '<div class="nv-ligne"><span>TP6 : trajectoire d’une fusée</span><span class="nv-puce">en ligne</span></div>' +
            '<div class="nv-ligne"><span>TP7 : un tir au canon</span><span class="nv-puce">en ligne</span></div>' +
          '</div>'
      },
      {
        titre: '👀 À essayer sans compte',
        texte: 'Une version de démonstration : tout s’essaie, rien ne s’enregistre.',
        visuel:
          '<div class="nv-ecran">' +
            '<div class="nv-ligne"><span>Point par point</span><a class="nv-bouton" href="../outils/point-par-point/?demo" target="_blank" rel="noopener">Essayer →</a></div>' +
          '</div>'
      }
    ]
  },
  {
    n: 26,
    date: '2027-01-02',
    espaces: ['es1'],
    titre: 'ES 1re, « Son et musique » : quatre quiz Diapason dans le cours',
    points: [
      {
        titre: '🎵 Un bouton au bon endroit',
        texte: 'Un quiz pour commencer la séance 1, un bilan à la fin de chaque séance, un grand quiz avant l’évaluation. L’élève clique dans son cours et s’entraîne seul, sans compte.',
        visuel:
          '<div class="nv-ecran">' +
            '<div class="nv-ligne"><span>Diapason : le bilan de la séance</span><span class="nv-bouton">Jouer →</span></div>' +
          '</div>'
      },
      {
        titre: '👂 De nouvelles questions',
        texte: 'Écouter un son, régler une courbe, placer sur un axe, trier des cartes, trouver l’erreur dans une copie.',
        visuel:
          '<div class="nv-ecran">' +
            '<div class="nv-ligne"><span>Trouve l’erreur : T = 20 ms, f = 50 s</span><span class="nv-puce">ligne 3</span></div>' +
          '</div>'
      }
    ]
  },
  {
    n: 25,
    date: '2026-12-31',
    espaces: ['es1'],
    titre: 'ES 1re, « Son et musique » : la séance 2 est ouverte',
    points: [
      {
        titre: '🎸 Une guitare à manipuler',
        texte: 'L’élève déplace le doigt, tourne la clé, change de corde. Un carnet compare les valeurs, et il trouve lui-même la relation. Le cours passe avant le TP, qui devient la séance 3.',
        visuel:
          '<div class="nv-ecran">' +
            '<div class="nv-ligne"><span>Longueur ÷ 2</span><span class="nv-puce">fréquence × 2</span></div>' +
          '</div>'
      },
      {
        titre: '🔊 Les décibels, avec des objets connus',
        texte: 'De la bibliothèque à la sirène : à chaque niveau, l’intensité, un exemple et la durée sans danger dans une journée.',
        visuel:
          '<div class="nv-ecran">' +
            '<div class="nv-ligne"><span>60 dB · une conversation</span><span class="nv-puce">toute la journée</span></div>' +
            '<div class="nv-ligne"><span>92 dB</span><span class="nv-puce">30 minutes</span></div>' +
          '</div>'
      }
    ]
  },
  {
    n: 24,
    date: '2026-12-31',
    espaces: ['es1'],
    titre: 'Enseignement scientifique 1re : « Son et musique » est ouvert',
    points: [
      {
        titre: '🎸 La séance 1 est en ligne',
        texte: 'Son pur, son composé, spectre, fondamentale et harmoniques : une heure de cours, avec des sons à écouter.',
        visuel:
          '<div class="nv-ecran">' +
            '<div class="nv-ligne"><span>S1 · Son pur, son composé</span><span class="nv-puce">ouverte</span></div>' +
            '<div class="nv-ligne"><span>S2 · Notes et décibels</span><span class="nv-puce">ouverte</span></div>' +
            '<div class="nv-ligne"><span>S3 · TP tournant noté</span><span class="nv-puce">le 22 janvier</span></div>' +
            '<div class="nv-ligne"><span>S4 · Réviser</span><span class="nv-puce">à venir</span></div>' +
          '</div>'
      },
      {
        titre: '🎚️ Un TP noté, rendu en ligne',
        texte: 'Trois postes : deux sons à l’ordinateur, la corde vibrante, le tube et son haut-parleur. L’élève lit les documents chez lui, puis fait deux postes en classe. Les jours de TP sont réglés pour les classes de Loïc. Vos élèves pourront le lire, pas le rendre : écrivez-lui avec ✉️ si vous voulez le faire avec les vôtres.',
        visuel:
          '<div class="nv-ecran">' +
            '<div class="nv-choix"><span class="nv-bouton">🏠 À la maison</span></div>' +
            '<div class="nv-choix"><span class="nv-bouton">🏫 En classe</span></div>' +
          '</div>'
      }
    ]
  },
  {
    n: 23,
    date: '2026-12-30',
    espaces: ['snt'],
    titre: 'SNT : le thème « Le Web » est prêt',
    points: [
      {
        titre: '🌐 Huit séances, et une révision',
        texte: 'Le thème est entièrement refait : une séance du site par séance de cours, et une neuvième, facultative, pour réviser. L’élève lit, puis s’exerce : 100 petites activités, et une seule réponse rédigée par séance. Prévoyez des ordinateurs pour la séance 4, un pour deux.',
        visuel:
          '<div class="nv-ecran">' +
            '<div class="nv-ligne"><span>S4 · Truquer une page, vérifier une page</span><span class="nv-puce">ordinateurs</span></div>' +
            '<div class="nv-ligne"><span>S7 · La mémoire de ton navigateur</span></div>' +
            '<div class="nv-ligne"><span>S9 · Réviser avant l’évaluation</span><span class="nv-puce">facultative</span></div>' +
          '</div>'
      },
      {
        titre: '🏷️ Chaque question dit où l’élève en est',
        texte: 'Des élèves passaient à côté de certaines questions. Chacune a maintenant son étiquette, dans Systèmes informatisés, Internet, Codage de l’information et Le Web. S’il manque une réponse, le bouton 🔒 emmène l’élève à la question oubliée.',
        visuel:
          '<div class="nv-ecran">' +
            '<div class="nv-choix"><span class="nv-bouton">○ À faire</span></div>' +
            '<div class="nv-choix"><span class="nv-bouton" style="background:#2445c7;border-color:#2445c7;color:#fff">◐ En cours</span></div>' +
            '<div class="nv-choix"><span class="nv-bouton" style="border:1.5px dashed #12805c;color:#12805c">✓ Rendu, pas encore relu</span></div>' +
            '<div class="nv-choix"><span class="nv-bouton" style="background:#12805c;border-color:#12805c;color:#fff">✓ Fait</span></div>' +
          '</div>'
      },
      {
        titre: '📖 Un glossaire, et des mots à toucher',
        texte: 'Dans ces quatre thèmes, l’élève touche un mot souligné pour lire sa définition. Le bouton 📖 ouvre les 288 mots du cours, rangés par séance.',
        visuel:
          '<div class="nv-ecran">' +
            '<div class="nv-ligne"><span>Ton navigateur envoie une <u>requête</u> au <u>serveur</u>.</span></div>' +
            '<div class="nv-choix"><span class="nv-bouton">📖 Glossaire</span></div>' +
          '</div>'
      },
      {
        titre: '🧩 « Remets dans l’ordre », comme au Mastermind',
        texte: 'Après « Vérifier », le vert est à sa place et ne bouge plus. Le jaune se suit bien, mais au mauvais endroit : il se déplace d’un bloc.',
        visuel:
          '<div class="nv-ecran">' +
            '<div class="nv-ligne" style="background:#e1f1e9"><span>✓ Premier message sur ARPANET</span></div>' +
            '<div class="nv-ligne" style="background:#fff6d6"><span>🔗 Lancement du Minitel</span></div>' +
            '<div class="nv-ligne" style="background:#fff6d6"><span>🔗 ARPANET passe à TCP/IP</span></div>' +
          '</div>'
      }
    ]
  },
  {
    n: 22,
    date: '2026-12-13',
    espaces: ['est'],
    titre: 'La frise de l’IA, avec vos dates',
    points: [
      {
        titre: '📅 Fixez vos dates',
        texte: 'Bouton « 🧭 Frise de l’IA », carte « Les dates de ta classe » : envoi de la fiche, équipes, oral. Tant qu’une date manque, vos élèves voient « ? » à sa place, et un bandeau rouge vous le rappelle. Le débat est encore en travaux : ses dates peuvent attendre.',
        visuel:
          '<div class="nv-ecran">' +
            '<div class="nv-ligne"><span>Fiche envoyée, au plus tard</span><span class="nv-bouton">07/01/2027</span></div>' +
            '<div class="nv-ligne"><span>Présentations orales</span><span class="nv-puce">?</span></div>' +
          '</div>'
      },
      {
        titre: '🤖 Une correction automatique, sur demande',
        texte: 'Choisissez une date dans la même carte : M. Van Hoorde programme la correction de vos fiches ce jour-là. Les fiches qui demandent votre regard vous sont signalées. Le guide « Enseignement scientifique terminale » (bouton Aide) dit tout, avec ce qu’ont appris deux classes avant les vôtres.',
        visuel:
          '<div class="nv-ecran">' +
            '<div class="nv-ligne"><span>Correction automatique souhaitée</span><span class="nv-bouton">28/12/2026</span></div>' +
          '</div>'
      }
    ]
  },
  {
    n: 21,
    date: '2026-12-10',
    titre: 'Vos élèves retrouvent toutes leurs versions',
    points: [
      {
        titre: '🕘 Rien ne se perd après une correction',
        texte: 'Sous chaque réponse déjà corrigée, l’élève retrouve toutes ses versions et tous vos retours, datés. Quand une réponse est à reprendre, le dépliant s’ouvre de lui-même : il a le conseil sous les yeux. Pratique pour en parler avec lui : « ta version 2 du 5 décembre ».',
        visuel:
          '<div class="nv-ecran">' +
            '<div class="nv-ligne"><span class="nv-bouton">🕘 Tes versions et les retours reçus (3 versions, 3 retours)</span></div>' +
            '<div class="nv-ligne"><span>Version 1 · envoyée le 01/12</span></div>' +
            '<div class="nv-ligne"><span class="nv-puce">✎ Retour du 02/12 : …</span></div>' +
          '</div>'
      }
    ]
  },
  {
    n: 20,
    date: '2026-12-07',
    espaces: ['es1'],
    titre: 'Projet expérimental : former les groupes en ligne',
    points: [
      {
        titre: '👥 Les élèves forment leurs groupes',
        texte: 'Sur la page du projet, chaque élève choisit sa matière (PC ou SVT) et rejoint un groupe. Le premier arrivé est référent : il écrit le titre et la problématique, les autres déposent des propositions. Tout est daté, rien ne se perd.',
        visuel: '<img src="../assets/img/prof/nouveautes/pen-eleve-groupes.webp" alt="Les groupes vus par un élève (démonstration)" style="width:100%;border-radius:6px;border:1px solid #ddd;display:block">'
      },
      {
        titre: '🧪 Vous gardez la main',
        texte: 'Bouton « 🧪 Projet » en haut du tableau de bord : déplacer un élève, changer le référent, corriger une problématique, ouvrir ou fermer les groupes, projeter l’avancement avec un QR code, et une présentation prête à projeter.',
        visuel: '<img src="../assets/img/prof/nouveautes/pen-prof-groupe.webp" alt="Un groupe vu par l’enseignant (démonstration)" style="width:100%;border-radius:6px;border:1px solid #ddd;display:block">'
      },
      {
        titre: '✉️ Si ça vous tente, lancez-vous',
        texte: 'Je m’en sers avec ma 1re dès le 7 décembre. Pour votre classe : onglet Groupes, « Créer les 9 groupes », puis « Régler le groupe » pour y mettre votre nom et la répartition PC / SVT qui vous convient. Si ça vous plaît, envoyez-moi un mail — Loïc.',
        visuel: '<img src="../assets/img/prof/nouveautes/pen-diapo.webp" alt="La diapo « Former vos groupes »" style="width:100%;border-radius:6px;border:1px solid #ddd;display:block">'
      }
    ]
  },
  {
    n: 19,
    date: '2026-11-27',
    espaces: ['snt'],
    titre: 'Trier les copies à corriger',
    points: [
      {
        titre: '↕️ Par élève, par date ou par question',
        texte: 'Onglet « À corriger », menu « Trier par ». Par question, les copies d’une même question se suivent dans l’ordre du cours : une réponse gardée sert d’une copie à l’autre.',
        visuel:
          '<div class="nv-ecran">' +
            '<div class="nv-ligne"><span>Trier par</span><span class="nv-bouton">Question (ordre du cours) ▾</span></div>' +
            '<div class="nv-ligne"><span class="nv-puce">T1 · S4 · Q2 — 3 copies</span></div>' +
          '</div>'
      }
    ]
  },
  {
    n: 18,
    date: '2026-11-28',
    espaces: ['snt'],
    titre: 'Des copies corrigées pour toi',
    points: [
      {
        titre: '🤝 Corrigées pour toi',
        texte: 'Quand Loïc corrige un lot de copies dans tes classes, à ta demande et avec une grille commune, elles sont rendues aux élèves avec un message. Onglet « À corriger », bouton « Corrigées pour toi » : tu vois chaque copie, la décision et le message envoyé.',
        visuel:
          '<div class="nv-ecran">' +
            '<div class="nv-ligne"><span class="nv-bouton">🤝 Corrigées pour toi (363)</span></div>' +
            '<div class="nv-ligne"><span class="nv-puce">✓ validée</span><span class="nv-puce">↺ renvoyée</span></div>' +
          '</div>'
      },
      {
        titre: '↩️ Pas d’accord ? Rouvrir',
        texte: '« Rouvrir » retire le message et remet la copie dans ta file : tu la corriges toi-même.',
        visuel:
          '<div class="nv-ecran">' +
            '<div class="nv-ligne"><span class="nv-bouton">Rouvrir</span></div>' +
          '</div>'
      }
    ]
  },
  {
    n: 16,
    date: '2026-11-28',
    espaces: ['snt', 'es1', 'est', 'pc2'],
    titre: 'Refaire un exercice, sans effacer la séance',
    points: [
      {
        titre: '↺ Refaire',
        texte: 'Chaque texte à trous et chaque jeu de menus a son bouton « ↺ Refaire », à côté de « Vérifier » : l’élève s’entraîne de nouveau sur cet exercice seul. Le « Recommencer » de fin de séance, qui effaçait tout, disparaît. Une étape validée le reste.',
        visuel:
          '<div class="nv-ecran">' +
            '<div class="nv-ligne"><span class="nv-bouton">Vérifier</span><span class="nv-bouton">↺ Refaire</span></div>' +
          '</div>'
      }
    ]
  },
  {
    n: 15,
    date: '2026-11-25',
    titre: 'Diapason : indice, calculatrice, étiquettes à glisser',
    points: [
      {
        titre: '💡 Un indice qui se paie',
        texte: 'Une question peut porter un indice. L’élève le demande d’une case à cocher : la question ne lui rapporte plus que la moitié des points. L’écran projeté compte qui l’a pris.',
        visuel:
          '<div class="nv-ecran">' +
            '<div class="nv-ligne"><span class="nv-case nv-oui">✓</span><span>💡 <b>Indice</b> — moitié des points</span></div>' +
          '</div>'
      },
      {
        titre: '🧮 Une calculatrice à côté des calculs',
        texte: 'Sur le téléphone : fractions à vraie barre, x², × 10ⁿ. « Utiliser ce résultat » le recopie dans la réponse. Rien ne part sur Internet.',
        visuel:
          '<div class="nv-ecran">' +
            '<div class="nv-ligne"><span class="nv-puce"><span style="display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;line-height:1.1"><span style="border-bottom:1.5px solid currentColor;padding:0 .15em">981</span><span>100</span></span> × 2</span><span class="nv-bouton">= 19,62</span></div>' +
          '</div>'
      },
      {
        titre: '× 10ⁿ et ordre à glisser',
        texte: 'Les puissances de 10 s’écrivent en exposant, sans « ^ ». Les remises en ordre se rangent au doigt, avec une échelle sur le côté (« la plus petite » → « la plus grande »).',
        visuel:
          '<div class="nv-ecran">' +
            '<div class="nv-ligne"><span class="nv-puce">2,4 × 10<sup>3</sup></span><span class="nv-puce">⠿ 1 cm</span><span class="nv-puce">⠿ 1 m</span></div>' +
          '</div>'
      }
    ]
  },
  {
    n: 14,
    date: '2026-11-18',
    espaces: ['est'],
    titre: 'La frise de l’IA s’ouvre aux terminales',
    points: [
      {
        titre: '🎲 Chaque élève tire son sujet',
        texte: 'Un court questionnaire de goûts, deux sujets tirés parmi 36, l’élève en garde un. La répartition reste équitable dans la classe. Puis sa fiche de recherche : 6 questions, 1 à 3 images, 2 sources.',
        visuel:
          '<div class="nv-ecran">' +
            '<div class="nv-ligne"><span class="nv-puce">l’Antiquité</span><span class="nv-puce">jeux et compétitions</span><span class="nv-bouton">🎲 Tirer mes deux sujets</span></div>' +
          '</div>'
      },
      {
        titre: '🧭 Suivre depuis le tableau de bord',
        texte: 'Espace Terminale → « 🧭 Frise de l’IA » : le sujet de chaque élève, l’avancement de sa fiche, la répartition des sujets et le calendrier de la séquence.',
        visuel:
          '<div class="nv-ecran">' +
            '<div class="nv-ligne"><span class="nv-bouton">🧭 Frise de l’IA</span><span class="nv-puce">19/11 · Temps 1 ouvert</span></div>' +
          '</div>'
      }
    ]
  },
  {
    n: 13,
    date: '2026-11-15',
    espaces: ['emc'],
    titre: 'Le bilan des deux jours d’EMC',
    points: [
      {
        titre: '📊 Tout ce que les élèves ont produit, en une page',
        texte: 'Nuage de mots, émotions, carte mentale commune des quatre groupes, harcèlomètre, enquête, restitution. Onglet EMC → « Bilan des deux jours ».',
        visuel:
          '<div class="nv-ecran">' +
            '<div class="nv-ligne"><span class="nv-puce">Répétition</span><span class="nv-puce">Violence</span><span class="nv-puce">Moqueries</span></div>' +
          '</div>'
      },
      {
        titre: '✉️ Chaque partie s’exporte',
        texte: 'Au-dessus de chaque partie : « Copier » pour la coller dans un mail, une image, ou un PDF. Et le PDF complet en haut.',
        visuel:
          '<div class="nv-ecran">' +
            '<div class="nv-ligne"><span class="nv-bouton">📋 Copier</span><span class="nv-bouton">⬇ Image PNG</span><span class="nv-bouton">⬇ PDF</span></div>' +
          '</div>'
      }
    ]
  },
  {
    n: 12,
    date: '2026-11-15',
    espaces: ['es1', 'snt', 'est'],
    titre: 'Corrections après vos signalements',
    points: [
      {
        titre: '🔬 Radioactivité 3.5 : la simulation dans la page',
        texte: 'L’animation externe ne tournait plus sur iPad. Elle est refaite dans le cours : N₀ et λ se règlent au doigt, et on lit t et N en touchant la courbe.',
        visuel:
          '<div class="nv-ecran">' +
            '<div class="nv-ligne"><span class="nv-puce">N₀ = 1000</span><span class="nv-puce">λ = 0,50 s⁻¹</span><span class="nv-bouton">▶ Lancer</span></div>' +
          '</div>'
      },
      {
        titre: '🎬 Les vidéos repassent par YouTube',
        texte: 'Les liens OneDrive du lycée demandent une connexion Microsoft : les élèves ne pouvaient pas les lire. En attendant une solution avec le service informatique, les vidéos se lisent chez YouTube (au clic).',
        visuel:
          '<div class="nv-ecran">' +
            '<div class="nv-ligne"><span class="nv-bouton">▶ Lire la vidéo</span><span>Hébergée par YouTube</span></div>' +
          '</div>'
      },
      {
        titre: '🔓 Internet : la séance 3 ne bloque plus la suite',
        texte: 'SNT : la séance 4 s’ouvre dès la séance 2 finie ; la séance 3 peut se faire plus tard.',
        visuel:
          '<div class="nv-ecran">' +
            '<div class="nv-ligne"><span class="nv-puce">S2 ✓</span><span class="nv-puce">S3 …</span><span class="nv-puce">S4 ouverte</span></div>' +
          '</div>'
      },
      {
        titre: 'Petits correctifs iPad',
        texte: 'Les QCM plein écran et la carte « se remettre en route » ne font plus défiler la page derrière. Les dés de la radioactivité (3.1) ne zooment plus au double tap.',
        visuel:
          '<div class="nv-ecran">' +
            '<div class="nv-ligne"><span class="nv-puce">QCM</span><span>la page derrière reste fixe</span></div>' +
          '</div>'
      }
    ]
  },
  {
    n: 11,
    date: '2026-11-15',
    espaces: ['snt'],
    titre: 'SNT : quatre questions pour se remettre en route',
    points: [
      {
        titre: '⟲ À l’ouverture de la séquence',
        texte: 'Après plus de deux heures d’absence, l’élève reçoit quatre questions sur ce qu’il a fait : trois sur ses dernières étapes, une plus ancienne. Rien n’est noté ; une question manquée revient. Introduction, Représenter l’information, Internet.',
        visuel:
          '<div class="nv-ecran">' +
            '<p class="nv-titre">⟲ Pour se remettre en route <span style="float:right">2 / 4</span></p>' +
            '<div class="nv-ligne"><span class="nv-puce">Louis Pouzin</span><span class="nv-puce">Vint Cerf</span><span class="nv-puce">Bob Kahn</span></div>' +
          '</div>'
      },
      {
        titre: 'Les questions et les résultats',
        texte: 'Le lien ⟲ Rappels, en haut du tableau de bord : chaque question telle que l’élève la voit, et la réussite de vos groupes.',
        visuel:
          '<div class="nv-ecran">' +
            '<div class="nv-ligne"><span class="nv-bouton">⟲ Rappels</span><span>Audit · Statistiques</span></div>' +
          '</div>'
      }
    ]
  },
  {
    n: 10,
    date: '2026-11-14',
    espaces: ['es1', 'est'],
    titre: 'La correction des exercices, à distance',
    points: [
      {
        titre: '📗 Corrigés, en haut du tableau de bord',
        texte: 'Chaque exercice a sa correction, que vous voyez d’abord telle que l’élève la verra. Ouvrez-la à une classe : par séance, par question ou tout le chapitre. Refermable à tout moment.',
        visuel:
          '<div class="nv-ecran">' +
            '<p class="nv-titre">Séance 3</p>' +
            '<div class="nv-choix"><span>1G3 · fermé</span><span class="nv-bouton">Ouvrir</span></div>' +
            '<div class="nv-choix"><span>1G4 · ouvert</span><span class="nv-bouton">Fermer</span></div>' +
          '</div>'
      },
      {
        titre: 'À côté de leur réponse, jamais à sa place',
        texte: 'L’élève garde ce qu’il a écrit et compare. S’il n’a pas répondu, la correction reste repliée : il peut encore chercher.',
        visuel:
          '<div class="nv-ecran" style="display:grid;grid-template-columns:1fr 1fr;gap:6px">' +
            '<div class="nv-bulle" style="max-width:none">✍️ Ta réponse</div>' +
            '<div class="nv-bulle" style="max-width:none;background:#e0f2ea;border-color:#12805c;color:#0c5c42">📗 La correction</div>' +
          '</div>'
      }
    ]
  },
  {
    n: 9,
    date: '2026-11-13',
    espaces: ['es1'],
    titre: 'Les cristaux : des figures en 3D',
    points: [
      {
        titre: 'Des mailles à faire tourner',
        texte: 'Les trois mailles (éclatées et compactes), le diamant et le graphite se tournent au doigt ; les six mailles tournent ensemble. ⤢ les agrandit, pratique au tableau.',
        visuel:
          '<div class="nv-ecran">' +
            '<div class="nv-ligne"><span class="nv-puce">CS</span><span class="nv-puce">CC</span><span class="nv-puce">CFC</span><span>↻ fais-moi tourner</span><span class="nv-bouton">⤢</span></div>' +
          '</div>'
      },
      {
        titre: 'Deux animations revues',
        texte: 'Figure 1 : un vrai zoom arrière, des nanomètres au centimètre. Figure 12 : les couches A, B, A s’empilent, puis la maille hexagonale apparaît.',
        visuel:
          '<div class="nv-ecran">' +
            '<div class="nv-ligne"><span class="nv-puce">5 nm</span><span>→</span><span class="nv-puce">10 µm</span><span>→</span><span class="nv-puce">2 cm</span></div>' +
          '</div>'
      }
    ]
  },
  {
    n: 8,
    date: '2026-11-13',
    espaces: ['es1'],
    titre: 'ES 1re : « Les cristaux » est ouvert',
    points: [
      {
        titre: 'Un troisième chapitre pour vos élèves',
        texte: 'Quatre séances, dont une de révision : du cristal à la maille, la compacité, la masse volumique. Lien sur la page de première, fiche de séance en PDF, rappels d’entrée de séance.',
        visuel:
          '<div class="nv-ecran">' +
            '<div class="nv-ligne"><span class="nv-puce">C1 Nucléosynthèse</span><span class="nv-puce">C2 Radioactivité</span><span class="nv-puce">C3 Cristaux ✨</span></div>' +
          '</div>'
      }
    ]
  },
  {
    n: 7,
    date: '2026-11-11',
    espaces: ['snt', 'es1', 'est', 'pc2', 'cfa'],
    titre: 'Suivi : le thème en cours, et un export pour Excel',
    points: [
      {
        titre: 'Le Suivi s’ouvre là où en est la classe',
        texte: 'Plus besoin de chercher le thème ou le chapitre : c’est celui de la dernière séance clôturée, ou le suivant s’il est terminé. Le menu reste là pour en changer.',
        visuel:
          '<div class="nv-ecran">' +
            '<div class="nv-ligne"><span class="nv-bouton">2nde 3 ▾</span><span class="nv-bouton">Thème 2 ▾</span><span class="nv-puce">en cours</span></div>' +
          '</div>'
      },
      {
        titre: 'Les résumés de la classe dans un fichier',
        texte: '« ⬇ Exporter les résumés », sous la classe : un élève par ligne, les étapes validées de chaque séance, un % par thème. Sans les noms, sauf si vous cochez « avec les noms ».',
        visuel:
          '<div class="nv-ecran">' +
            '<div class="nv-ligne"><span class="nv-bouton">⬇ Exporter les résumés</span><span>☐ avec les noms</span></div>' +
          '</div>'
      }
    ]
  },
  {
    n: 6,
    date: '2026-11-12',
    espaces: ['emc'],
    titre: 'EMC : le harcèlomètre dit ce que dit la loi',
    points: [
      {
        titre: 'Après « Révéler », la loi',
        texte: 'Pour chaque situation : ce que dit la loi, ce qu’on risque, que faire, et les articles. Sur les tablettes et, au tableau, dans une tuile à côté du harcèlomètre.',
        visuel:
          '<div class="nv-ecran">' +
            '<div class="nv-ligne"><span class="nv-puce">⚖️ Ce qu’on risque</span><span class="nv-puce">Que faire ?</span></div>' +
          '</div>'
      },
      {
        titre: 'La loi en bref, et des chiffres',
        texte: 'Une tuile en rappel pour discuter : délit de 2022, mineurs, réseaux, démarches, et trois chiffres pour la France. Tout se retouche dans Contenus → Étape 6.',
        visuel:
          '<div class="nv-ecran">' +
            '<div class="nv-ligne"><span class="nv-puce">2 %</span><span class="nv-puce">37 %</span><span class="nv-puce">124 500</span></div>' +
          '</div>'
      }
    ]
  },
  {
    n: 5,
    date: '2026-11-12',
    espaces: ['emc'],
    titre: 'EMC : la restitution de vendredi, revue après jeudi',
    points: [
      {
        titre: 'Une table par atelier, selon les préférences',
        texte: 'Les élèves classent leurs 3 ou 4 ateliers. « Proposer les groupes » place chacun à la table de son atelier (atelier 3 → table 3), le 1er choix d’abord, tirage au sort s’il y a trop de monde.',
        visuel:
          '<div class="nv-ecran">' +
            '<div class="nv-ligne"><span class="nv-puce">Table 1 · 🦊</span><span class="nv-puce">Table 2 · 🚀</span><span class="nv-puce">Table 3 · 🌵</span></div>' +
          '</div>'
      },
      {
        titre: 'Le mur : chaque groupe en plein écran',
        texte: 'Au tableau, une tuile par table, qu’on touche pour la déplier. Puis « 🎲 Tirer au sort » met un groupe en plein écran, et « Couleur suivante » dévoile ses post-it couleur par couleur.',
        visuel:
          '<div class="nv-ecran">' +
            '<div class="nv-ligne"><span class="nv-bouton">🎲 Tirer au sort</span><span class="nv-bouton">Couleur suivante ▶</span></div>' +
          '</div>'
      },
      {
        titre: 'Un retour anonyme, et le classement des ateliers',
        texte: 'À la fin, les élèves donnent leur avis sur les deux jours, sur chaque atelier fait, le jeu de rôle et la restitution. Onglet « 📊 Retours » : le classement des ateliers. La définition, elle, s’écrit sur le livret.',
        visuel:
          '<div class="nv-ecran">' +
            '<div class="nv-ligne"><span class="nv-bouton">📊 Retours</span><span class="nv-puce">1. Atelier A · 4,2 / 5</span></div>' +
          '</div>'
      }
    ]
  },
  {
    n: 3,
    date: '2026-11-11',
    titre: 'La table des noms se charge directement depuis Excel',
    points: [
      {
        titre: 'Plus besoin d’enregistrer en CSV',
        texte: 'Dans Réglages → La table des noms, choisissez le classeur .xlsx tel qu’il est sur le OneDrive de l’établissement. Il est lu sur votre appareil et n’est jamais envoyé.',
        visuel:
          '<div class="nv-ecran">' +
            '<div class="nv-ligne"><span class="nv-bouton">📄 Table des noms.xlsx</span><span class="nv-puce">✓ 28 noms chargés</span></div>' +
          '</div>'
      }
    ]
  },
  {
    n: 2,
    date: '2026-11-11',
    espaces: ['emc'],
    titre: 'EMC : une projection à votre main, et un échange en deux tours',
    points: [
      {
        titre: 'Trois dispositions pour la projection',
        texte: 'En haut de la projection du Labyrinthe : « Rappel » (l’étape en grand, les précédentes à droite), « Étape seule » ou « Mosaïque ». Tout tient dans l’écran.',
        visuel:
          '<div class="nv-ecran">' +
            '<div class="nv-ligne"><span class="nv-bouton">▥ Rappel</span><span class="nv-bouton" style="opacity:.55">▢ Étape seule</span><span class="nv-bouton" style="opacity:.55">▦ Mosaïque</span></div>' +
          '</div>'
      },
      {
        titre: 'Agrandir ou masquer un bloc',
        texte: 'Sur chaque bloc (nuage de mots, émotions, carte mentale…) : ⤢ l’affiche seul en grand, 🙈 le masque. « 🙈 » en haut les rend. Les missions n’affichent que le verbe et la phrase : touchez-en une pour ses questions.',
        visuel:
          '<div class="nv-ecran">' +
            '<div class="nv-titre">Carte mentale <span style="float:right">⤢ 🙈</span></div>' +
            '<div class="nv-choix"><span class="nv-puce">Table 3</span> <b>Identifier</b> les actes…</div>' +
          '</div>'
      },
      {
        titre: 'Jeu de rôle : 2 tours de 10 minutes',
        texte: 'L’échange dure toujours 20 minutes, mais l’écran et les tablettes affichent le tour en cours. À la bascule, un grand « 🔄 On change ! » apparaît, avec un son. Et « Je suis prêt·e » ne se décoche plus.',
        visuel:
          '<div class="nv-ecran nv-coin">' +
            '<div class="nv-titre">Tour 1 sur 2 · 9:42</div>' +
            '<div class="nv-bulle">🔄 On change !</div>' +
          '</div>'
      }
    ]
  },
  {
    n: 1,
    date: '2026-11-11',
    titre: 'Vos élèves, votre affichage, un mot à M. Van Hoorde',
    points: [
      {
        titre: 'Masquer un élève, ou demander sa suppression',
        texte: 'Onglet Suivi → « 👥 Gérer les élèves de la classe ». « Masquer » retire un élève de votre suivi (élève parti, compte de test). « À supprimer » signale un compte en double : M. Van Hoorde l’efface, même s’il est aussi chez un collègue.',
        visuel:
          '<div class="nv-ecran">' +
            '<div class="nv-ligne nv-tete"><span>Élève</span><span>Masquer</span><span>À supprimer</span></div>' +
            '<div class="nv-ligne"><span class="nv-id">plume24</span><span class="nv-case"></span><span class="nv-case"></span></div>' +
            '<div class="nv-ligne nv-barre"><span class="nv-id">plume25 <i class="nv-puce">doublon</i></span><span class="nv-case"></span><span class="nv-case nv-oui nv-rouge">✓</span></div>' +
            '<div class="nv-ligne nv-pale"><span class="nv-id">essai-prof</span><span class="nv-case nv-oui">✓</span><span class="nv-case"></span></div>' +
          '</div>'
      },
      {
        titre: 'Des onglets à votre main',
        texte: 'Onglet Réglages → « Les onglets affichés » : décochez ceux qui ne vous servent pas. Rien n’est effacé, et le réglage vous suit sur vos autres appareils.',
        visuel:
          '<div class="nv-ecran">' +
            '<div class="nv-titre">Les onglets affichés</div>' +
            '<div class="nv-choix"><span class="nv-case nv-oui">✓</span> À corriger</div>' +
            '<div class="nv-choix"><span class="nv-case nv-oui">✓</span> Suivi</div>' +
            '<div class="nv-choix nv-pale"><span class="nv-case"></span> Défi S4</div>' +
          '</div>'
      },
      {
        titre: 'Écrire à M. Van Hoorde, sans quitter le tableau de bord',
        texte: 'Le bouton ✉️ de la barre du haut : une demande, une correction, un compte… Plus besoin de mot dans le casier. Sa réponse s’affiche au même endroit. Pas de nom d’élève : son pseudonyme suffit.',
        visuel:
          '<div class="nv-ecran nv-coin">' +
            '<span class="nv-bouton">✉️ Écrire à M. Van Hoorde</span>' +
            '<div class="nv-bulle">Bonjour, plume25 est un doublon de plume24.</div>' +
          '</div>'
      }
    ]
  }
];
