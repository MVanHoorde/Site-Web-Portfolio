/* ============================================================
 *  champs-lexicaux.js — les champs lexicaux du nuage (window.SeanceChamps)
 *
 *  Le nuage range chaque mot dans un champ, sur place, sans réseau.
 *  Pour enrichir : ajouter un mot à la bonne ligne, c'est tout.
 *
 *  Un champ : id, nom (court, affiché), icone, lien (id de l'étape où l'on
 *  en reparle, facultatif : le conducteur le dit), poids (facultatif : un
 *  champ très général pèse moins, un champ pointu pèse plus), mots.
 *
 *  Les mots, séparés par des virgules, s'écrivent naturellement : accents,
 *  majuscules, pluriels et petits mots (le, de, mon…) sont ignorés.
 *    peur              le mot
 *    inquiet*          la racine (inquiet, inquiétude, inquiétant…)
 *    gain temps        l'expression : ces mots, dans cet ordre
 *    ~super            un mot faible : il ne décide que s'il est seul
 *                      (« super outil » va à l'outil)
 *
 *  Un mot qui hésite va au champ le plus précis : une expression bat un
 *  mot, un mot entier bat une racine. Les fautes légères (une lettre, deux
 *  si le mot est long) sont rattrapées en dernier. Le reste : « Autres ».
 *
 *  API : champs · AUTRES · champ(id) · classer(texte) → id de champ ou null
 * ============================================================ */
(function (global) {
  'use strict';

  var CHAMPS = [
    /* ---------- ce qu'on ressent ---------- */
    { id: 'peur', nom: 'Peur, inquiétude', icone: '😨', mots:
      'peur*, apeur*, angoiss*, stress*, craint*, craindre, inquiet*, inquietude, anxie*, anxio*, flipp*, paniqu*, effray*, effroi, terreur, terrifi*, terroris*, apprehension, apprehend*, trouille, frousse, affol*, alarm*, alerte, redout*, cauchemar*, horreur, horrible, epouvant*, frayeur, frisson*, malaise, preoccup*, tracas*, souci*, fait peur, peur avenir, phobi*, insecur*, tourment*' },
    { id: 'curiosite', nom: 'Curiosité', icone: '🧐', lien: 'balade', mots:
      'curio*, curieu*, decouv*, interess*, interet*, a tester, tester, test, essayer, essai*, experimenter, experimentation, envie, envie essayer, envie apprendre, veux apprendre, envie savoir, intrig*, intriguant*, explor*, ~nouveau, ~nouvelle, nouveaute*, pourquoi pas, a voir, a suivre, a creuser, creuser, etonn*, surpren*, surpris*, interrog*, ~question, questionnement*, aventure, chercher comprendre, envie comprendre, voir plus loin, ludique, jeu, jeux, jouer, amus*' },
    { id: 'enthousiasme', nom: 'Enthousiasme', icone: '🤩', lien: 'ouverture', mots:
      'genial*, genial, genail, ~super, ~top, fascin*, incroyab*, magi*, magique, bluffant*, bluffe*, opportunit*, formidab*, passion*, wow, waouh, ouah, whaou, impression*, potentiel*, possibilit*, ~possible, merveill*, extraordinaire, extra, enthousias*, chance, stupefi*, excitant*, excitation, espoir*, espere*, esperance, optimiste*, optimisme, joie, plaisir, bonheur, cool, ~parfait, excellent*, exceptionnel*, prometteu*, richesse*, atout*, benefi*, avantag*, positif*, epoustoufl*, sensationnel*, stimul*, motiv*, enrichiss*, reve*, infini*, illimite*, champ possibles, ~ouverture, liberte, tremplin, adore, ~aime, hate, fantastique, admirat*, prodig*, miracle, miraculeu*, sorcel*, sorcier*, dingue, fun, sympa*, paradis' },
    { id: 'confiance', nom: 'Confiance, méfiance', icone: '🤔', lien: 'stats', mots:
      'mefi*, confian*, doute*, douteu*, dubitati*, sceptic*, sceptique*, incredul*, reserve*, fiable*, fiabilit*, credib*, mitige*, partage*, ambivalen*, ambigu*, reticen*, hesit*, perplex*, suspicion, suspect*, soupcon*, pas confiance, faire confiance, pas peur, prudent*, incertitude*, contradict*, pour contre, amour haine, deux faces, ca depend, depend, depend usage, debat*, polemiqu*, controvers*, clivant*' },
    { id: 'mystere', nom: 'Mystère, flou', icone: '🌫️', lien: 'mots', mots:
      'myster*, flou*, inconnu*, sais pas, ne sais pas, sais pas trop, incompre*, perdu*, perplexite, complique*, complex*, opaque*, opacite, boite noire, nebul*, brouillard, abstrait*, abstraction, depass*, connais pas, connais rien, y connais rien, comprends pas, comprends rien, pas compris, aucune idee, pas idee, idee vague, vague, obscur*, enigm*, ignoran*, desorient*, confus*, deroutant*, deroute*, chinois, charabia, galere*, usine gaz, labyrinthe, difficil*, incompetent*, nul, nulle, largue*, noye*, point interrogation' },
    { id: 'saturation', nom: 'Ras-le-bol', icone: '😮‍💨', mots:
      'marre, ras bol, ~encore, overdose, ~trop, trop vite, trop rapide, trop partout, satur*, lass*, effet mode, mode, buzz, hype, fatig*, bof, epuis*, omnipresen*, partout, envahi*, invasion, agac*, gonfl*, enerv*, penible, saoul*, soul*, matraqu*, blabla, bla bla, surmedia*, media, tendance, bulle, encore truc, pas interesse*, interesse pas, ~rien, ~non, ennui*, inutile*, surcot*, gave*, harcelant*, charge mentale, burn out, surcharge, mouais' },

    /* ---------- ce que l'on craint ---------- */
    { id: 'danger', nom: 'Danger, risques', icone: '⚠️', lien: 'ouverture', mots:
      'danger*, risque*, risqu*, menac*, derive*, derap*, arme*, armement, guerre*, militaire*, piege*, mefait*, nocif*, nocivite, perte controle, perdre controle, controle, incontrolable*, engrenage, peril*, toxique*, toxicite, double tranchant, nuisi*, destruct*, detrui*, catastroph*, chaos, apocalyps*, abus, exces, boite pandore, pandore, ~attention, hors controle, violen*, pervers, effets pervers, nefaste*, poison, enfer, ennemi*, mort, tueu*, mal utilise*, mauvais usage, mauvaises mains' },
    { id: 'triche', nom: 'Triche, plagiat', icone: '🎭', poids: 1, lien: 'balade', mots:
      'trich*, plagi*, copier coller, copie colle, copi* coll*, copier, copiage, recopi*, fraud*, fraude, devoirs faits maison, devoir maison, devoirs maison, dm, devoirs, devoir, pomp*, antitriche, anti triche, detecteur, detecteur ia, detecter, detection, anti seche, antiseche, contourn*, fait par ia, fait par chatgpt, travail pas fait, vol, vols, voleu*, piller, pillage*, imposture*, usurp*, malhonnet*' },
    { id: 'erreurs', nom: 'Erreurs, hallucinations', icone: '🌀', lien: 'mots', mots:
      'erreur*, hallucin*, n importe quoi, importe quoi, raconte importe quoi, bug*, pas fiable, peu fiable, non fiable, approximat*, betises, imprecis*, invent* reponses, inventions, invente, invente tout, faute*, fautes, se trompe, trompe, inexact*, incorrect*, incoheren*, absurd*, defaill*, faille*, rate*, limite technique, pas exact, pas toujours juste, faux resultats, dit betises, perroquet, pas parfait, imparfait*' },
    { id: 'desinfo', nom: 'Vrai ou faux ?', icone: '📰', poids: 1, lien: 'diapason', mots:
      'fake*, fake news, fakenew*, infox, intox*, desinform*, deepfake*, deep fake, hypertruc*, manipul*, mensong*, menti*, menteu*, faux, fausse, fausses informations, fausse info, propagand*, truqu*, trucage*, complot*, tromp*, tromperie, bluff, poudre yeux, leurre*, arnaque*, escroc*, escroquer*, illusion*, verite, ~vrai, vrai faux, vrai ou faux, rumeur*, post verite, realite, falsif*, factice*, influenc*' },
    { id: 'biais', nom: 'Biais, pensée unique', icone: '🧊', poids: 1, lien: 'mots', mots:
      'biais*, stereotyp*, discrimin*, sexis*, prejuge*, racis*, cliche*, uniform*, formatag*, formate*, standardis*, pensee unique, caricatur*, lissag*, lisse*, conformis*, normalis*, homogene*, meme moule, tous pareils, pareil, banal*, machis*, partial*, neutralit*, neutre, moyenne, mediocr*, superfici*, aseptis*, fade, nivellement*, platitude' },
    { id: 'inegalites', nom: 'Inégalités', icone: '🪜', poids: 1, mots:
      'inegal*, fracture, fracture numerique, fracture sociale, acces, illectron*, egalit*, egalite chances, injust*, justice, exclu*, equit*, elitis*, creuse ecarts, ecarts, ecart, pas pour tous, pour tous, democratisation, precarit*, privileg*, zone blanche' },
    { id: 'dependance', nom: 'Dépendance', icone: '🔗', poids: 1, mots:
      'dependa*, addict*, accro, accros, ecran*, abruti*, abrutiss*, perte autonomie, autonomie, esclav*, perte competences, perte savoir, perte savoirs, perte memoire, atroph*, abetiss*, ne reflechit plus, reflechit plus, reflechissent plus, plus reflechir, pense plus, ne pense plus, pensent plus, fin reflexion, betise humaine, perte reflexion, perte esprit critique, manque reflexion, sans reflechir, zombie*, deresponsabil*, passivit*, passif*, aliena*, asserviss*, soumission, regress*, appauvr*, perte sens, perte sens critique, cerveau vide, cerveau mou, lavage cerveau, debilis*, idiocrac*, telephone*, smartphone*, reseaux sociaux, tiktok' },
    { id: 'facilite', nom: 'Facilité, paresse', icone: '🛋️', mots:
      'paress*, facilit*, faineant*, flemm*, solution facilite, assistanat, simplicit*, simplifi*, ~simple, facile*, trop facile, confort*, raccourci*, moins effort*, moindre effort, sans effort, ~effort, perte effort, gout effort, feignant*, oisivete, mache travail, travail mache, tout cuit, deleg*, laisser aller, ~tentation, ~tentant*' },
    { id: 'emploi', nom: 'Travail, emplois', icone: '💼', mots:
      'chom*, remplac*, emploi*, emploi, travail, travailler, disparition metiers, disparition metier, metiers menaces, metier menace, avenir metier, fin metier, fin prof*, fin enseignants, nouveaux metiers, suppression poste*, supprim*, suppression*, licenci*, monde travail, marche travail, concurren*, obsolet*, obsolescence, inutilite prof, ubéris*, uberis*, salarie*, entreprise*, remplacer prof*, remplacement prof*, remplaces, futur remplacant*, grand remplacement' },
    { id: 'argent', nom: 'Argent, pouvoir', icone: '💰', mots:
      'argent, business, gafam, cout*, couteu*, bourse, milliard*, capital*, pouvoir*, souverain*, musk, elon musk, monopol*, cher, chere, politique*, geopolit*, lobby*, etats unis, usa, americain*, chine, chinoise, payant*, prix, gratuit*, abonnement*, marche, marketing, commerc*, profit, profits, rentab* economique, econom*, economie, investiss*, financ*, trump, silicon valley, oligarch*, dominat*, imperialis*, colonis*, democratie*, dictat*, rapport force, multinational*, concurrence mondiale, altman' },
    { id: 'ecologie', nom: 'Énergie, planète', icone: '🌱', poids: 1, lien: 'atelier', mots:
      'ecolo*, ecologie, energ*, energiv*, eau, eaux, pollu*, consomm*, consommation eau, consommation energie, co2, bilan carbone, empreinte carbone, carbone, planet*, climat*, gourmand*, environnement*, impact ecologique, impact, electri*, rechauff*, gaspill*, data center*, datacenter*, centre* donnees, refroidiss*, ressources naturelles, sobriete, durable, terres rares, metaux rares, nucleaire, deforest*, gouffre, vert, greenwash*' },

    /* ---------- les repères ---------- */
    { id: 'ethique', nom: 'Éthique, valeurs', icone: '⚖️', lien: 'diapason', mots:
      'ethi*, moral*, responsab*, valeur*, deontolog*, honnet*, transparen*, philosoph*, conscience morale, respect*, integrit*, ~sens, quel sens, sagesse, justesse, bien mal, loyaut*, dignit*, sincer*, dilemme*, principe*, conscience professionnelle, usage raisonne, raisonne*, raisonnable, equilibre, humanism*' },
    { id: 'cadre', nom: 'Règles, cadre', icone: '📜', poids: 1, lien: 'ouverture', mots:
      'loi, lois, droit, droits, droit auteur, droits auteur, cadr*, encadr*, chart*, reglement*, interdi*, regle*, regul*, legal*, legislat*, illegal*, limite*, limites, propriete intellectuelle, propriete, juridi*, copyright, autoris*, permis, norme*, ia act, garde fou*, garde fous, sanction*, police, institution*, ministere, consigne*' },
    { id: 'donnees', nom: 'Données, vie privée', icone: '🔒', poids: 1, lien: 'stats', mots:
      'donnee*, data, datas, donnees personnelles, vie privee, priv*, confidential*, confidentiel*, rgpd, cnil, surveil*, big brother, bigbrother, espion*, pirat*, hack*, tracag*, traque*, pistag*, flicag*, flique*, securit*, cybersecur*, cyber*, fuite, anonym*, intrus*, intim*, reconnaissance faciale, orwell, 1984, cookies, vol donnees, fuite donnees, mot passe, cloud, serveur*' },
    { id: 'critique', nom: 'Esprit critique', icone: '🔍', poids: 1, lien: 'diapason', mots:
      'esprit critique, critiqu*, critique, verifi*, recul, prendre recul, prise recul, vigilan*, prudence, precaution*, discern*, reflexion*, reflechi*, regard critique, lucid*, attentif*, analyse*, analyser, questionner, argument*, jugement, raisonnement, penser par soi, libre arbitre, distance, eduquer, education medias, emi, sens critique, garder main, controler, relire, relecture, nuanc*, croiser sources' },

    /* ---------- ce que ça change pour la classe ---------- */
    { id: 'temps', nom: 'Temps', icone: '⏱️', poids: 1, lien: 'ouverture', mots:
      'temps, tps, gain temps, gain tps, gagner temps, gagner tps, gagne temps, perte temps, perdre temps, rapid*, vite, plus vite, vitesse, immedia*, instantan*, chronophag*, acceler*, urgence, fulguran*, minute*, heure*, gain, gagner, trop temps, temps libre, express, eclair, duree, lent, lenteur' },
    { id: 'efficacite', nom: 'Efficacité', icone: '⚡', mots:
      'efficac*, efficien*, performan*, puissan*, surpuissan*, productiv*, productif*, optimis*, optimal*, rentab*, rendement, pratiqu*, pratique, automat*, automatis*, precis, precision, infatigable*, rigueur, qualite, quantite, organis*, gestion, fluide, operationnel*, polyvalen*, infaillible*, exploit, competiti*' },
    { id: 'creativite', nom: 'Créativité', icone: '🎨', lien: 'ouverture', mots:
      'creati*, creativite, creation*, creer, creatrice, imagina*, imaginer, inspir*, idee*, trouver idees, boite idees, trouver idee, art, arts, artist*, original*, brainstorm*, remue meninges, invent*, inventer, inventi*, inventif*, concevoir, conception, fabriqu*, construire, poesie, poeme*, design, produire, nouvelles idees, vibe coding' },
    { id: 'metier', nom: 'Enseigner', icone: '🧑‍🏫', lien: 'ouverture', mots:
      'enseign*, prof, profs, professeu*, professor*, pedago*, metier*, cours, preparer cours, preparation cours, prepa cours, prep cours, prepa, preparat*, preparer, sequence*, seance*, didacti*, pedagogie, enseignement, posture, posture enseignante, lecon*, transmi*, transmettre, ecole*, educat*, education nationale, programme*, progression*, scolaire, scolaires, supports cours, fiches, fiche, activites, lycee*, college*, gestion classe, maitre, instit*, innovation pedagogique, metier prof' },
    { id: 'adapter', nom: 'Adapter à chacun', icone: '🧩', poids: 1, lien: 'balade', mots:
      'differenci*, inclusi*, inclure, personnalis*, individualis*, dys, dyslex*, dysprax*, eleves dys, pap, ppre, gevasco, adapt* eleves, adaptation, adaptations, adapter, adaptee*, adaptable, adaptatif*, besoins particuliers, ~besoins, eleves besoin*, handicap*, sur mesure, ~mesure, accessib*, allophone*, fle, upe2a, ulis, aesh, remediation, rythme, rythme chacun, chacun rythme, aide personnalisee, eleves difficulte*, decroch*, hpi, tdah, autis*, parcours' },
    { id: 'evaluer', nom: 'Évaluer, corriger', icone: '✅', poids: 1, lien: 'balade', mots:
      'evalu*, correction copies, correction*, corrig*, copies, copie, notes, note, notation, noter, bac, baccalaureat, brevet, examen*, appreciation*, bulletin*, qcm, oral, oraux, grand oral, bareme*, controle continu, controles, interro*, competences, feedback*, retours, ds, epreuve*, cap, bts, parcoursup, orientation, conseil classe' },
    { id: 'apprendre', nom: 'Apprendre', icone: '🎓', lien: 'balade', mots:
      'appren*, apprentissage, savoir*, connaissance*, memori*, memoire*, comprehens*, comprendre, comprend, revis*, reviser, tuteur*, tutorat, exercice*, culture, culture generale, cultiv*, progresser, progressent, progression eleve*, entrain*, quiz, flashcard*, cours particuliers, etud*, etudier, etude, reussite, reussir, methodolog*, methode*, assimil*, instruction, instrui*, autodidacte*, explication*, expliquer, lecture, lire' },
    { id: 'eleves', nom: 'Les élèves', icone: '🎒', mots:
      'eleve*, jeune*, ados, ado, adolescen*, enfant*, jeunesse, generation*, nouvelle generation, lyceen*, collegien*, gamin*, etudiant*, classe*, gosse*, apprenant*, terminale*, seconde*, premiere*, apprenti, apprentis, loulous' },
    { id: 'viescolaire', nom: 'Vie de l’établissement', icone: '🏫', poids: 1, mots:
      'vie scolaire, absence*, absent*, retards, retard, parent*, famille*, administrat*, paperass*, emplois temps, emploi temps, edt, planning*, secretariat, cdi, surveillant*, cpe, reunion*, harcel*, courriers, courrier, courriers familles, internat, cantine, sortie*, voyage*, direction, bureaucrat*, taches administratives, taches repetitives, ecoledirecte, pronote, equipe*, salle profs, climat scolaire, disciplin*, lien familles' },
    { id: 'formation', nom: 'Se former', icone: '🧭', lien: 'suite', mots:
      'formation*, former, se former, formons nous, forme*, besoin formation, accompagner, se faire accompagner, apprivois*, maitris*, mode emploi, tuto*, tutoriel*, apprendre utiliser, apprendre s en servir, apprendre servir, savoir utiliser, bien utilis*, bon usage, bons usages, usage*, utiliser, utilisation, prendre main, prise main, competence numerique, atelier*, echange*, partager' },

    /* ---------- ce que ça fait ---------- */
    { id: 'outil', nom: 'Un outil', icone: '🛠️', poids: -1, mots:
      'outil*, instrument*, util*, logiciel*, appli*, application*, machine*, ordinateur*, ordi, couteau suisse, support*, boite outils, gadget*, appareil, moyen, ressource, levier*, baguette magique, calculatrice*, calculette*, equipement, materiel, jouet*' },
    { id: 'aide', nom: 'Aide, assistant', icone: '🤝', poids: -1, lien: 'atelier', mots:
      'aide*, aider, aidant*, assistan*, assister, assistant virtuel, copilot*, copilote, appui*, secretair*, soutien*, soutenir, partenaire*, partenariat, collegue*, accompagn*, coup pouce, coup main, bequille*, bras droit, compagnon*, coach*, stagiaire*, aide devoirs, aide quotidien, allie*, conseil*, conseiller, serviteur, majordome, complement*, complice, ami, amie, pote, confident*, service*, secours, relais, echafaudage*, collabor*' },
    { id: 'ecrire', nom: 'Écrire, traduire', icone: '✍️', lien: 'atelier', mots:
      'texte*, redact*, redig*, resum*, synthes*, synthetis*, traduct*, traduire, traduit, traducteur, orthograph*, langue*, langage*, langues, reformul*, mail*, courriel*, email*, e mail, ecrit*, ecrire*, ecriture, comptes rendus, compte rendu, dissertation*, commentaire*, expose*, style, mise page, mise en forme, grammaire, vocabulaire, discours, lettre*, lettre motivation, anglais, plume' },
    { id: 'images', nom: 'Images, sons, vidéos', icone: '🖼️', poids: 1, lien: 'mots', mots:
      'image*, images, photo*, video*, musiq*, musical*, dessin*, illustrat*, generateur images, generation images, montage*, cinema, film*, voix, voix synthese, son, sons, audio, podcast*, affiche*, infographie*, diapo*, diaporama*, visuel*, animation*, jeux video, jeu video, bande dessinee, bd, graphi*, avatar*' },
    { id: 'recherche', nom: 'Chercher, s’informer', icone: '📚', mots:
      'recherch*, chercher, info, infos, informations, information, trouver info, wikiped*, encyclop*, moteur recherche, google, document*, documentation, ressources, biblioth*, source*, sources, dictionnaire*, internet, web, navigateur, reponse*, reponses, base connaissances, puits science, savoir universel, omniscien*, veille, presse, journal*, wiki, livre*' },
    { id: 'technique', nom: 'Sous le capot', icone: '⚙️', lien: 'mots', mots:
      'algorit*, algo, algos, code, coder, codes, codage, codeur*, prompt*, machine learning, deep learning, reseau* neurone*, neurone*, programm*, programmation, programmer, llm*, gpt modele, statisti*, probabilit*, proba, intelligence statistique, informati*, informatique, technolog*, techno*, technique*, big data, token*, calcul*, numeriq*, digital*, math*, maths, base donnees, generati*, generative, ia generative, generatif*, entrainement modele, puce*, gpu, processeur*, supercalcul*, chatbot*, agent*, modele*, parametre*, binaire, jargon, geek*, python, excel, robotique, automate*, turing' },
    { id: 'marques', nom: 'Des IA connues', icone: '💬', poids: 1, lien: 'mots', mots:
      'chatgpt, chat gpt, chatgpt*, gpt, gpt4, gpt5, chatgtp, chat gtp, tchat gpt, tchatgpt, chatpgt, chat pgt, chat jpt, chatjpt, chat g p t, chat j ai pete, chat pete, chatgp, chat gepeto, gemini*, bard, claude, claude code, claude ai, mistral, mistral ai, lechat, le chat, chat mistral, copilot, microsoft copilot, siri, alexa, ok google, cortana, perplexit*, midjourney, mid journey, deepseek, deep seek, openai, open ai, grok, llama, meta ai, dall e, dalle, stable diffusion, sora, suno, notebooklm, notebook lm, nvidia, anthropic, canva, mia seconde, deepl, gamma, hugging face, character ai, snapchat my ai, my ai, vittascience, lumo, quillbot, photomath' },
    { id: 'fiction', nom: 'Science-fiction', icone: '🤖', poids: 1, mots:
      'robot*, robots, terminator, matrix, matrice, skynet, cyborg*, science fiction, sf, scifi, sci fi, android*, black mirror, hal 9000, hal, dystop*, utopi*, asimov, her, wall e, walle, r2d2, c3po, star wars, starwars, i robot, irobot, blade runner, bladerunner, ex machina, goldorak, frankenstein, jarvis, iron man, meilleur mondes, meilleur monde, extraterrestre*, alien*, robocop, futurama, humanoid*, transhuman*, odyssee espace, espace, tron, westworld, golem, film science fiction, replicant*, clone*' },
    { id: 'intelligence', nom: 'Intelligence', icone: '🧠', poids: -1, lien: 'mots', mots:
      'intelligen*, artific*, artificiel*, ia, cerveau*, pas intelligent*, pas si intelligent*, pas vraiment intelligent*, qi, cogniti*, superintellig*, super intelligence, conscien*, conscience, neuroscience*, neurolog*, pensee, pense, penser, betise, bete, stupid*, idiot*, genie*, surdoue*, savant, intellect*, logique, agi, singularite' },
    { id: 'sante', nom: 'Sciences, santé', icone: '🩺', poids: 1, mots:
      'medecin*, medical*, sante, science*, sciences, scientif*, diagnost*, recherche medicale, recherche scientifique, hopit*, radiolog*, chirurg*, medicament*, cancer*, vaccin*, biolog*, chimie, physique, astronom*, psycholog*, soin*, soigner, malad*' },
    { id: 'humain', nom: 'L’humain', icone: '❤️', poids: 1, lien: 'ouverture', mots:
      'humain*, humanit*, remplace humain, remplacer humain, remplacement humain, manque humain, manque humanite, relation*, relation humaine, relationnel*, emotion*, emotionnel*, empath*, deshuman*, inhumain*, sans ame, ame, froid, froideur, solitude, seul, isolement, isol*, lien, liens, lien social, social, contact*, vivant, ~vie, sensib*, coeur, sentiment*, bienveill*, vivre ensemble, amitie, dialogue, discussion, communi*, ~personne*, virtuel*, sans coeur, sans emotion, mecanique, deconnect*, proxim*' },

    /* ---------- le mouvement ---------- */
    { id: 'futur', nom: 'Avenir, progrès', icone: '🚀', mots:
      'avenir*, futur*, demain, progres, progress, innov*, evolu*, modern*, nouveau monde, nouvelle ere, monde demain, futuriste*, avance*, avancee*, perspective*, horizon*, lendemain*, 2030, 2050, 21e siecle, xxie siecle, prochain*, investir avenir, developp*, pionnier*' },
    { id: 'revolution', nom: 'Révolution', icone: '🌪️', mots:
      'revolution*, revolution industrielle, boulevers*, changement*, ~change*, ~changer, tout change, ruptur*, tsunami, raz maree, transform*, mutation*, muter, vertig*, metamorph*, chamboul*, disrupt*, basculement, bascul*, tournant, tempete, ouragan, secousse, choc, seisme, tremblement, vague, deferlante, fin monde, adieu, remise question, remise cause, perturb*, renouveau, paradigme, enorm*, immens*, fin haricots' },
    { id: 'inevitable', nom: 'Incontournable', icone: '🧲', mots:
      'incontourn*, inevitab*, inelucta*, necess*, necessaire, necessite, obligat*, oblige*, indispens*, essentiel*, pas choix, n a pas choix, a pas choix, il faut s y mettre, faut mettre, s y mettre, s adapter, faut adapter, faut faire avec, faire avec, vivre avec, y vient tous, vient tous, subi, subir, subie, impose*, contrainte*, fatalite, train marche, prendre train, suivre, rattraper, on y est, irreversible*, retour arriere, ~quotidien, actuel*, actu, actualite, present' }
  ];

  /* ---------- la normalisation ---------- */
  var VIDES = {};
  ('le la les l un une des de du d et en au aux mon ma mes ton ta tes son ses sa notre nos votre vos leur leurs ce cet cette ces c est sont ' +
   'ca cela qu que qui j je tu il elle on nous vous ils elles y ai as ont m t n ne se si tres tellement assez peut etre etait sera ' +
   'par avec dans sur pour ou mais donc car comme a').split(' ').forEach(function (m) { VIDES[m] = 1; });
  function nettoyer(s) {
    return String(s == null ? '' : s).toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae')
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }
  // le pluriel : -s, et -x seulement après un u (« infox » n'est pas « info »)
  function singulier(m) { return m.length >= 4 ? m.replace(/s$|(u)x$/, '$1') : m; }
  function decouper(s, racines) {
    var l = nettoyer(s).split(racines ? /[^a-z0-9*]+/ : /[^a-z0-9]+/).filter(Boolean);
    var gardes = l.filter(function (m) { return !VIDES[m]; });
    if (!gardes.length) gardes = l;
    return gardes;
  }

  /* ---------- l'index : un mot, une racine, ou une suite de mots ---------- */
  var PAR_ID = {}, entrees = [];
  CHAMPS.forEach(function (c) {
    PAR_ID[c.id] = c;
    c.mots.split(',').forEach(function (brut) {
      var t = decouper(brut, true);
      if (!t.length) return;
      var e = { id: c.id, poids: c.poids || 0, faible: brut.indexOf('~') >= 0, t: t.map(function (m) {
        var r = /\*$/.test(m);
        return { m: r ? m.slice(0, -1) : singulier(m), r: r };
      }) };
      e.lettres = e.t.reduce(function (s, x) { return s + x.m.length; }, 0);
      entrees.push(e);
    });
  });

  // un mot du nuage : { b: tel quel, m: au singulier }
  function colle(x, mot) { return x.r ? mot.b.indexOf(x.m) === 0 : mot.m === x.m; }
  function note(e, mots) {
    for (var i = 0; i + e.t.length <= mots.length; i++) {
      var ok = true, entier = true;
      for (var k = 0; k < e.t.length && ok; k++) {
        ok = colle(e.t[k], mots[i + k]);
        if (ok && e.t[k].m !== mots[i + k].m) entier = false;
      }
      if (!ok) continue;
      var n = e.t.length;
      if (e.faible) return n;
      // l'expression d'abord, puis le mot entier, puis la racine la plus longue ;
      // en français le premier mot porte le sens : un léger avantage
      return (n > 1 ? 1000 * n : (entier ? 40 : 0)) + e.lettres * 6 + e.poids * 30 + (i === 0 ? 24 : 0);
    }
    return -1;
  }

  /* distance d'édition (insertion, oubli, remplacement, inversion), bornée */
  function distance(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    var av2 = null, av = [], i, j;
    for (j = 0; j <= b.length; j++) av[j] = j;
    for (i = 1; i <= a.length; i++) {
      var li = [i], min = i;
      for (j = 1; j <= b.length; j++) {
        var cout = a[i - 1] === b[j - 1] ? 0 : 1;
        li[j] = Math.min(av[j] + 1, li[j - 1] + 1, av[j - 1] + cout);
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) li[j] = Math.min(li[j], av2[j - 2] + 1);
        if (li[j] < min) min = li[j];
      }
      if (min > max) return max + 1;
      av2 = av; av = li;
    }
    return av[b.length];
  }
  function parFaute(mots) {
    var mieux = null, score = -1;
    mots.forEach(function (x, i) {
      var mot = x.m;
      if (mot.length < 6) return;
      var max = mot.length >= 9 ? 2 : 1;
      entrees.forEach(function (e) {
        if (e.t.length !== 1 || e.faible) return;
        var m = e.t[0].m;
        if (m.length < 6 || m[0] !== mot[0]) return;
        var d;
        if (e.t[0].r) {
          // une racine se compare au début du mot, à une lettre près
          d = Math.min(distance(mot.slice(0, m.length), m, 1), distance(mot.slice(0, m.length + 1), m, 1), distance(mot.slice(0, m.length - 1), m, 1));
          if (m.length < 7 || d > 1) return;
        } else {
          d = distance(mot, m, max);
          if (d > max) return;
        }
        var s = 1000 - d * 200 + m.length * 6 + (i === 0 ? 10 : 0);
        if (s > score) { score = s; mieux = e; }
      });
    });
    return mieux ? mieux.id : null;
  }

  var memoire = Object.create(null), nMemoire = 0;
  function classer(texte) {
    var cle = nettoyer(texte);
    if (cle in memoire) return memoire[cle];
    var mots = decouper(texte).map(function (m) { return { b: m, m: singulier(m) }; }), mieux = null, score = -1;
    if (mots.length) {
      entrees.forEach(function (e) {
        var s = note(e, mots);
        if (s > score) { score = s; mieux = e; }
      });
    }
    var id = mieux ? mieux.id : parFaute(mots);
    if (++nMemoire > 4000) { memoire = Object.create(null); nMemoire = 0; }
    memoire[cle] = id;
    return id;
  }

  global.SeanceChamps = {
    champs: CHAMPS,
    AUTRES: { id: 'autres', nom: 'Autres', icone: '➕' },
    champ: function (id) { return Object.prototype.hasOwnProperty.call(PAR_ID, id) ? PAR_ID[id] : null; },
    classer: classer
  };
})(typeof window !== 'undefined' ? window : globalThis);
