/* ============================================================
 *  Le glossaire commun de la SNT (30/12/2026)
 *  Une ligne = un mot. C'est CE fichier qu'on modifie, il n'est généré par rien.
 *    mot  le nom affiché            def  sa définition, telle que le cours la donne
 *    v    les façons de l'écrire    ou   [[thème, séance], …] : où il est vu
 *    p    (facultatif) les écritures à rendre cliquables dans une page marquée <body data-mots>
 *    q    (facultatif) pareil, mais seulement dans Systèmes, Internet et Codage : Le Web a sa propre liste
 *    s    (facultatif) avec q : le seul thème où le mot a ce sens (« paquet » : Internet, pas un paquet de 8 bits)
 *    b    (facultatif) mot de base : cliquable une fois par séance, et non une fois par étape
 *  À charger en fin de <body>, après sequence-snt.js, qui construit le panneau.
 * ============================================================ */
window.GLOSSAIRE_SNT={
themes:{
t0:{n:"Les systèmes informatisés",s:["Des machines partout","Dans le ventre de la machine","Brancher juste, et choisir sa machine","Le défi de la machine démontée"]},
t1:{n:"Internet",s:["Définir Internet","D'ARPANET à Internet","Internet et moi","Le réseau physique","Protocoles, modèle TCP/IP et routage","Adresses IP, DNS et diagnostic"]},
m1:{n:"Représenter l'information",s:["Compter comme une machine","Mesurer l'information"]},
t2:{n:"Le Web",s:["Le Web et ses outils","L'adresse et la requête","Fabriquer une page","Truquer une page, vérifier une page","Dans les coulisses d'un moteur","L'IA dans les moteurs","La mémoire de ton navigateur","Traces, pièges et mots de passe","Réviser avant l'évaluation"]}
},
mots:[
{mot:"17Cyber",def:"Le service en ligne de la police et de la gendarmerie, pour les victimes d'une arnaque sur Internet.",v:["17Cyber"],ou:[["t2",8]],p:["17Cyber"]},
{mot:"33700",def:"Le numéro officiel et gratuit où transférer un SMS suspect.",v:["33700"],ou:[["t2",8]],p:["33700"]},
{mot:"4G et 5G",def:"Des réseaux mobiles : Internet arrive par des ondes radio, grâce à des antennes. La 5G est plus rapide.",v:["4G / 5G","4G","5G"],ou:[["t1",4]],q:["4G", "5G"]},
{mot:"Accusé de réception",def:"Un message qui confirme « j'ai bien reçu ».",v:["accusé de réception","accusés de réception"],ou:[["t1",5]],q:["accusé de réception", "accusés de réception"]},
{mot:"Adresse IP",def:"Le numéro d'une machine sur un réseau, écrit avec quatre nombres de 0 à 255, comme 192.168.1.1. Il permet de lui répondre. Sur le Web, il révèle ta région, pas ton nom.",v:["adresse IP","adresses IP"],ou:[["t1",1],["m1",1],["t2",8]],p:["adresse IP","adresses IP"]},
{mot:"Adresse IP privée",def:"Une adresse valable seulement à l'intérieur du réseau local, comme 192.168.1.12. La box la distribue.",v:["adresse privée","adresses privées","IP privée"],ou:[["t1",6]],q:["adresse IP privée", "adresse privée", "adresses privées"]},
{mot:"Adresse IP publique",def:"L'adresse sous laquelle Internet voit ta box. Tous les appareils de la maison la partagent.",v:["adresse publique","adresses publiques","IP publique"],ou:[["t1",6]],q:["adresse IP publique", "adresse publique", "adresses publiques"]},
{mot:"ADSL",def:"Une technologie de connexion qui utilise la ligne téléphonique classique.",v:["ADSL"],ou:[["t1",4]],q:["ADSL"]},
{mot:"AFNIC",def:"L'association française qui gère les noms de sites en .fr.",v:["AFNIC"],ou:[["t1",6]],q:["AFNIC"]},
{mot:"Analogique et numérique",def:"Un signal analogique peut prendre toutes les valeurs. Une information numérique est une suite de 0 et de 1.",v:["analogique","numérique"],ou:[["t0",3]]},
{mot:"Ancre",def:"La fin d'une adresse, après un croisillon. Elle désigne un endroit dans la page.",v:["ancre"],ou:[["t2",2]],p:["ancre"]},
{mot:"Annonceur",def:"Une marque, ou une personne, qui paie pour afficher une publicité.",v:["annonceur","annonceurs"],ou:[["t2",5]],p:["annonceur","annonceurs"]},
{mot:"Aperçu IA",def:"Le résumé écrit par un programme, en haut des résultats de Google. En France, il existe depuis juillet 2026.",v:["Aperçu IA","Aperçus IA"],ou:[["t2",6]],p:["Aperçu IA","Aperçus IA"]},
{mot:"Arcep",def:"L'autorité publique française qui surveille les débits et encadre le passage du cuivre à la fibre.",v:["Arcep","ARCEP"],ou:[["t1",4]],q:["Arcep"]},
{mot:"ARPA",def:"L'agence de recherche du ministère de la Défense américain, créée en 1958. Elle finance le réseau qui deviendra Internet.",v:["ARPA"],ou:[["t1",2]],q:["ARPA"]},
{mot:"ARPANET",def:"Le premier réseau à commutation de paquets, financé par l'ARPA. Premier message en 1969, bascule sur TCP/IP en 1983, débranché en 1990.",v:["ARPANET"],ou:[["t1",1],["t2",9]],p:["ARPANET"]},
{mot:"Asynchrone",def:"Qui ne se fait pas en même temps. J'écris maintenant et tu lis plus tard, comme avec un mail.",v:["asynchrone","Asynchrone"],ou:[["t1",1]]},
{mot:"Attribut",def:"Une information écrite dans la balise ouvrante, comme l'adresse d'un lien ou le nom d'une image.",v:["attribut","attributs"],ou:[["t2",3]],p:["attribut","attributs"]},
{mot:"Auteur",def:"La personne qui a créé un texte, une image ou une musique. Elle est protégée aussitôt, sans démarche.",v:["auteur","auteurs"],ou:[["t2",4]]},
{mot:"Autorité de la concurrence",def:"L'arbitre français qui surveille les entreprises, et peut leur donner des amendes.",v:["Autorité de la concurrence"],ou:[["t2",6]],p:["Autorité de la concurrence"]},
{mot:"Baidu, Yandex, Naver",def:"Les moteurs de recherche les plus connus en Chine, en Russie et en Corée du Sud.",v:["Baidu","Yandex","Naver"],ou:[["t2",5]]},
{mot:"Balise",def:"Une étiquette entre deux chevrons, comme &lt;p&gt;, qui dit au navigateur ce qu'est le texte. La balise fermante porte une barre oblique.",v:["balise","balises"],ou:[["t2",3]],p:["balise","balises"]},
{mot:"Bandeau de cookies",def:"La fenêtre qui demande ton accord avant de déposer des cookies. Refuser doit être aussi facile qu'accepter.",v:["bandeau de cookies","bandeau"],ou:[["t2",7]],p:["bandeau de cookies"]},
{mot:"Barre d'adresse",def:"La ligne en haut du navigateur. On y écrit une adresse, ou des mots à chercher.",v:["barre d'adresse","barre du haut"],ou:[["t2",1]],p:["barre d'adresse","barre du haut"]},
{mot:"Barrette M.2",def:"Un SSD sans boîtier, long comme un doigt, vissé à plat sur la carte mère.",v:["barrette M.2","M.2"],ou:[["t0",2]],q:["barrette M.2"]},
{mot:"Base",def:"Le nombre de chiffres dont on dispose avant de passer à la colonne suivante. La base 10 en a dix, la base 2 en a deux.",v:["base","bases"],ou:[["m1",1]]},
{mot:"Base 60",def:"La façon de compter le temps : 60 secondes font une minute, 60 minutes font une heure.",v:["base 60"],ou:[["m1",1]]},
{mot:"Binaire (base 2)",def:"La façon de compter avec seulement deux chiffres, 0 et 1. Après 1 vient 10, qui vaut deux.",v:["binaire","binaires","base 2"],ou:[["m1",1]],q:["binaire"]},
{mot:"Bing",def:"Le moteur de recherche de Microsoft. Son index sert aussi à Yahoo et à DuckDuckGo.",v:["Bing"],ou:[["t2",5]]},
{mot:"BIOS / UEFI",def:"Le programme de démarrage, gravé dans la ROM de la carte mère. Il réveille la machine et va chercher le système d'exploitation.",v:["BIOS","UEFI"],ou:[["t0",2]],q:["BIOS", "UEFI"]},
{mot:"Bit",def:"Un chiffre binaire, qui vaut 0 ou 1. C'est la plus petite information qu'une machine manipule.",v:["bit","bits","binary digit"],ou:[["t1",6],["m1",1]],q:["bit", "bits"],b:1},
{mot:"Bloc d'alimentation (PSU)",def:"Il transforme le 230 V alternatif du secteur en basses tensions continues, surtout +12 V et +5 V.",v:["bloc d'alimentation","PSU","Power Supply Unit"],ou:[["t0",2]],q:["bloc d'alimentation"]},
{mot:"Bluetooth",def:"Une liaison sans fil à courte distance, par exemple entre une souris et l'ordinateur.",v:["Bluetooth"],ou:[["t0",3]],q:["Bluetooth"]},
{mot:"Bob Kahn",def:"Ingénieur américain, coauteur avec Vint Cerf de l'article fondateur de TCP/IP en 1974.",v:["Bob Kahn","Kahn"],ou:[["t1",2]],q:["Bob Kahn"]},
{mot:"Box internet",def:"L'appareil qui relie le logement à Internet. Elle fait modem, routeur et borne Wi-Fi à la fois.",v:["box internet","box"],ou:[["t0",3],["t1",4],["m1",1]],p:["box"]},
{mot:"Bus",def:"Le faisceau de pistes de la carte mère par lequel les données circulent entre les composants.",v:["bus de données","par le bus","le bus, ce sont"],ou:[["t0",2]]},
{mot:"BY, NC, ND, SA",def:"Les conditions d'une licence Creative Commons. BY : citer l'auteur. NC : ne pas gagner d'argent avec. ND : ne rien modifier. SA : partager avec la même licence.",v:["CC BY-NC","CC BY-ND","BY","NC","ND","SA"],ou:[["t2",4]],p:["CC BY-NC","CC BY-ND"]},
{mot:"Câble sous-marin",def:"Un câble posé au fond des océans, par lequel passe l'essentiel des communications entre continents.",v:["câble sous-marin","câbles sous-marins"],ou:[["t1",4]],q:["câble sous-marin", "câbles sous-marins"]},
{mot:"Cache",def:"Des copies d'images et de fichiers, gardées par le navigateur pour afficher plus vite une page déjà vue.",v:["cache"],ou:[["t2",7]]},
{mot:"Capture d'écran",def:"Une photo de ce que montre l'écran. Elle ne prouve rien : la page a pu être modifiée avant.",v:["capture d'écran","captures d'écran"],ou:[["t2",4]],p:["capture d'écran","captures d'écran"]},
{mot:"Carte d'extension",def:"Une carte enfichée dans un connecteur PCIe pour ajouter une fonction : graphique, son, réseau, Wi-Fi, ports USB.",v:["carte d'extension","cartes d'extension"],ou:[["t0",2]],q:["carte d'extension", "cartes d'extension"]},
{mot:"Carte graphique (GPU)",def:"La carte qui calcule les images. Elle a son propre processeur et sa propre mémoire vidéo.",v:["carte graphique","cartes graphiques","GPU"],ou:[["t0",2]],q:["carte graphique", "cartes graphiques"]},
{mot:"Carte mère",def:"Le grand circuit imprimé qui relie tous les composants entre eux. Elle ne calcule pas : elle relie.",v:["carte mère","cartes mères"],ou:[["t0",2]],q:["carte mère", "cartes mères"]},
{mot:"Centre de données",def:"Un bâtiment rempli de serveurs qui gardent et distribuent des données.",v:["centre de données","centres de données","data centers"],ou:[["t1",4]],q:["centre de données", "centres de données"]},
{mot:"CERN",def:"Le grand laboratoire européen de physique, près de Genève. Le Web y est né en 1989.",v:["CERN"],ou:[["t1",2],["t2",1]],p:["CERN"]},
{mot:"ChatGPT, Gemini, Claude, Mistral",def:"Des assistants fondés sur un modèle de langage. Le dernier est fabriqué en France.",v:["ChatGPT","Gemini","Claude","Mistral"],ou:[["t2",6]]},
{mot:"Chemin (dans une adresse)",def:"La suite de dossiers où la page est rangée, comme /cours/snt/.",v:["chemin"],ou:[["t2",2]]},
{mot:"Chevrons",def:"Les signes &lt; et &gt;, qui entourent le nom d'une balise.",v:["chevron","chevrons"],ou:[["t2",3]],p:["chevron","chevrons"]},
{mot:"Chiffrer",def:"Rendre un message illisible pour tous, sauf pour son destinataire.",v:["chiffrer","chiffré","chiffrée","chiffrés","chiffrement"],ou:[["t2",2]],p:["chiffré","chiffrée","chiffrés","chiffrement"]},
{mot:"Chrome",def:"Le navigateur de Google, le plus utilisé au monde. À ne pas confondre avec Google, le moteur de recherche.",v:["Chrome","Google Chrome"],ou:[["t2",1]]},
{mot:"Circuit imprimé",def:"Une plaque isolante dont les pistes de cuivre remplacent les fils entre les composants soudés dessus.",v:["circuit imprimé","circuits imprimés"],ou:[["t0",2]],q:["circuit imprimé", "circuits imprimés"]},
{mot:"Citation",def:"Quelques lignes recopiées entre guillemets, avec le nom de l'auteur et la source. C'est permis.",v:["citation","citations"],ou:[["t2",4]]},
{mot:"Client",def:"Dans un échange, la machine ou le logiciel qui demande. Sur le Web, c'est ton navigateur.",v:["client","client web"],ou:[["t2",2]]},
{mot:"CNIL",def:"L'organisme public français qui protège nos données personnelles, créé en 1978, bien avant le Web.",v:["CNIL"],ou:[["t1",2],["t2",7]],p:["CNIL"]},
{mot:"Code ASCII",def:"Un code qui associe un nombre à chaque caractère. Par exemple, la lettre A correspond à 65.",v:["ASCII","code ASCII"],ou:[["m1",1]],q:["ASCII"]},
{mot:"Code de réponse",def:"Le nombre à trois chiffres qui ouvre la réponse du serveur. Il commence par 2 si tout va bien, 3 si la page a déménagé, 4 si la demande pose problème, 5 si le serveur a un problème.",v:["code de réponse","codes de réponse","code HTTP"],ou:[["t2",2]],p:["code de réponse","codes de réponse","code HTTP"]},
{mot:"Combinaison",def:"Une des suites possibles de 0 et de 1. Avec 2 bits, il y en a quatre : 00, 01, 10 et 11.",v:["combinaison","combinaisons"],ou:[["m1",1]]},
{mot:"Commutation de paquets",def:"Le message est découpé en paquets qui voyagent chacun par un chemin libre, puis sont rassemblés à l'arrivée.",v:["commutation de paquets"],ou:[["t1",2]],q:["commutation de paquets"]},
{mot:"Composant",def:"Une pièce qui fait partie de la machine. Exemples : le processeur, la mémoire vive, la carte mère.",v:["composant","composants"],ou:[["t0",2]],q:["composant", "composants"],b:1},
{mot:"Compression",def:"Une technique qui réduit le poids d'un fichier. Grâce à elle, une photo pèse bien moins que ses pixels le laissent prévoir.",v:["compression","compressées","compressée"],ou:[["m1",2]]},
{mot:"Connecteur",def:"La pièce où l'on branche un câble ou une carte. Exemple : le connecteur HDMI d'un écran.",v:["connecteur","connecteurs"],ou:[["t0",2]],q:["connecteur", "connecteurs"],b:1},
{mot:"Contrefaçon",def:"Copier ou publier une œuvre sans en avoir le droit. C'est puni par la loi.",v:["contrefaçon","contrefaçons"],ou:[["t2",4]],p:["contrefaçon","contrefaçons"]},
{mot:"Cookie",def:"Un petit texte déposé par un site sur ton appareil, pour te reconnaître à la visite suivante.",v:["cookie","cookies"],ou:[["t2",7]],p:["cookie","cookies"]},
{mot:"Cookie interne",def:"Un cookie déposé par le site que tu visites. Il garde ton panier, ta langue, ta connexion.",v:["cookie interne","cookies internes"],ou:[["t2",7]],p:["cookie interne","cookies internes"]},
{mot:"Cookie tiers",def:"Un cookie déposé par un autre que le site visité, souvent une régie publicitaire. Il te suit de site en site.",v:["cookie tiers","cookies tiers"],ou:[["t2",7]],p:["cookie tiers","cookies tiers"]},
{mot:"Couche",def:"Un étage du travail réseau. Chaque étage a un seul métier, rend service à celui du dessus et ignore le reste.",v:["couches du modèle","couche Application","couche Transport","couche Internet","couche Accès réseau"],ou:[["t1",5]]},
{mot:"Courant alternatif et continu",def:"Le courant alternatif change de sens sans arrêt, comme à la prise murale. Le courant continu va toujours dans le même sens, comme celui d'une batterie.",v:["courant alternatif","courant continu","alternatif"],ou:[["t0",2]],q:["courant alternatif", "courant continu"]},
{mot:"Courriel",def:"Un message envoyé d'une machine à une autre, aussi appelé mail. Le premier date de 1971.",v:["courriel","courriels","courrier électronique"],ou:[["t1",2]],p:["courriel","courriels"],b:1},
{mot:"Courtier en données",def:"Une entreprise qui achète et revend des informations sur des personnes.",v:["courtier en données","courtiers en données"],ou:[["t2",7]],p:["courtier en données","courtiers en données"]},
{mot:"Creative Commons (CC)",def:"Une licence par laquelle l'auteur donne son accord d'avance, à certaines conditions.",v:["Creative Commons","licence Creative Commons","CC BY","CC BY-SA"],ou:[["t2",4]],p:["Creative Commons","CC BY-SA"]},
{mot:"CSS",def:"La langue qui décrit l'apparence d'une page : couleurs, tailles, positions.",v:["CSS"],ou:[["t2",3]],p:["CSS"],b:1},
{mot:"Cœur de processeur",def:"Un calculateur indépendant à l'intérieur du processeur. Avec 8 cœurs, il mène huit choses vraiment en même temps.",v:["cœur","cœurs"],ou:[["t0",2]]},
{mot:"curl",def:"Un petit programme qui envoie des requêtes HTTP sans navigateur, depuis l'invite de commandes.",v:["curl"],ou:[["t2",2]]},
{mot:"Cybermalveillance",def:"Le service public qui aide les victimes de pièges en ligne, et explique comment les éviter.",v:["Cybermalveillance","Cybermalveillance.gouv.fr"],ou:[["t2",8]],p:["Cybermalveillance","Cybermalveillance.gouv.fr"]},
{mot:"CYCLADES",def:"Le réseau expérimental français dirigé par Louis Pouzin, qui démontre le datagramme dès 1973. Abandonné à la fin des années 1970.",v:["CYCLADES","Cyclades"],ou:[["t1",2]],q:["CYCLADES"]},
{mot:"Datagramme",def:"Un morceau de message qui voyage seul, avec son adresse d'arrivée. Inventé par Louis Pouzin.",v:["datagramme","datagrammes"],ou:[["t1",2]],q:["datagramme", "datagrammes"]},
{mot:"Débit",def:"La quantité de données qui passe en un temps donné. Exemple : 100 Mbit/s, soit 100 millions de bits par seconde.",v:["débit","débits"],ou:[["t0",2],["t1",4],["m1",2]],q:["débit", "débits"],b:1},
{mot:"Décimal (base 10)",def:"Notre façon habituelle de compter, avec dix chiffres de 0 à 9. Après 9 vient 10.",v:["décimal","décimale","base 10"],ou:[["m1",1]]},
{mot:"DEEE",def:"Déchet d'équipement électrique et électronique. Le symbole de la poubelle barrée : l'appareil ne se jette pas avec les ordures ménagères.",v:["DEEE","poubelle barrée"],ou:[["t0",3]],q:["DEEE"]},
{mot:"Définition",def:"Le nombre de pixels d'un écran, par exemple 1920 × 1080. À ne pas confondre avec la résolution.",v:["définition de l'écran","définition en pixels"],ou:[["t0",3]]},
{mot:"Démenti",def:"Un message officiel pour dire qu'une information est fausse.",v:["démenti","démentis"],ou:[["t2",4]],p:["démenti","démentis"]},
{mot:"Déréférencement",def:"Le droit de demander à un moteur de ne plus montrer une page quand on cherche ton nom.",v:["déréférencement","droit à l'oubli"],ou:[["t2",8]],p:["déréférencement","droit à l'oubli"]},
{mot:"Désinformation",def:"Une information fausse, fabriquée exprès pour tromper.",v:["désinformation"],ou:[["t2",4]],p:["désinformation"]},
{mot:"DHCP",def:"Le protocole qui distribue automatiquement les adresses IP aux appareils d'un réseau local. Chez toi, la box s'en charge.",v:["DHCP"],ou:[["t1",6]],q:["DHCP"]},
{mot:"DisplayPort",def:"Un connecteur qui transporte l'image et le son, avec plus de débit que le HDMI. Il a un coin coupé en biais.",v:["DisplayPort"],ou:[["t0",3]],q:["DisplayPort"]},
{mot:"Disque dur (HDD)",def:"Stockage magnétique : des plateaux tournants et un bras de lecture. Lent et fragile, mais peu cher au gigaoctet.",v:["disque dur","disques durs","HDD","Hard Disk Drive"],ou:[["t0",2],["m1",2]],q:["disque dur", "disques durs"],b:1},
{mot:"Divisions successives",def:"Méthode pour écrire un nombre en binaire : on divise par 2 jusqu'à 0, puis on lit les restes de bas en haut.",v:["divisions successives"],ou:[["m1",1]]},
{mot:"DNS",def:"Le service qui traduit un nom de domaine en adresse IP. L'annuaire d'Internet.",v:["DNS","Domain Name System"],ou:[["t1",6],["t2",2]],p:["DNS"]},
{mot:"Domaine public",def:"Ce que chacun peut utiliser librement. Une œuvre y entre 70 ans après la mort de son auteur. Le Web y est entré en 1993, par décision du CERN.",v:["domaine public"],ou:[["t2",1],["t2",4]],p:["domaine public"]},
{mot:"Données personnelles",def:"Toute information qui permet de te reconnaître : ton nom, ta photo, ton adresse IP, ta position.",v:["données personnelles","donnée personnelle"],ou:[["t2",7],["t2",8]],p:["données personnelles","donnée personnelle"]},
{mot:"Double authentification",def:"Deux preuves différentes pour ouvrir un compte : ton mot de passe, puis un code reçu sur ton téléphone.",v:["double authentification","validation en deux étapes"],ou:[["t2",8]],p:["double authentification","validation en deux étapes"]},
{mot:"Droit à l'image",def:"Le droit de chacun d'accepter, ou de refuser, que l'on publie sa photo.",v:["droit à l'image"],ou:[["t2",4]],p:["droit à l'image"]},
{mot:"Droit d'auteur",def:"La loi qui protège celui qui crée. Il faut son accord pour réutiliser son œuvre.",v:["droit d'auteur"],ou:[["t2",4]],p:["droit d'auteur"]},
{mot:"Droits voisins",def:"La loi qui oblige ceux qui réutilisent des articles de presse à négocier un paiement avec les journaux.",v:["droits voisins"],ou:[["t2",6]],p:["droits voisins"]},
{mot:"DuckDuckGo",def:"Un moteur américain qui promet de ne pas garder tes recherches. Il s'appuie surtout sur l'index de Microsoft.",v:["DuckDuckGo"],ou:[["t2",5]]},
{mot:"DVI",def:"Un connecteur vidéo large et blanc qui transporte l'image seule, en numérique. Il a presque disparu.",v:["DVI"],ou:[["t0",3]],q:["DVI"]},
{mot:"Écart en pourcentage",def:"La différence entre deux valeurs, sans le signe, divisée par la valeur de référence, puis multipliée par 100.",v:["écart en pourcentage"],ou:[["m1",2]]},
{mot:"Échelle logarithmique",def:"Une échelle de graphique où chaque graduation vaut dix fois la précédente.",v:["échelle logarithmique","logarithmique"],ou:[["m1",1]],q:["échelle logarithmique"]},
{mot:"Ecosia",def:"Un moteur de recherche allemand, qui finance des plantations d'arbres.",v:["Ecosia"],ou:[["t2",5]]},
{mot:"Edge",def:"Le navigateur de Microsoft, déjà installé avec Windows.",v:["Edge","Microsoft Edge"],ou:[["t2",1]]},
{mot:"Éditeur de texte",def:"Un logiciel tout simple pour écrire du texte sans mise en forme. Il suffit pour fabriquer une page web.",v:["éditeur de texte"],ou:[["t2",3]],p:["éditeur de texte"]},
{mot:"Effet tunnel",def:"Quand une barrière est extrêmement mince, des électrons la traversent quand même. Le transistor ferme alors mal.",v:["effet tunnel"],ou:[["m1",1]],q:["effet tunnel"]},
{mot:"Encapsulation",def:"Emballer un message couche après couche pour le transporter, puis le déballer à l'arrivée.",v:["encapsulation","encapsuler"],ou:[["t1",5]],q:["encapsulation"]},
{mot:"Enchère publicitaire",def:"Une vente éclair : plusieurs annonceurs proposent un prix pour s'afficher devant toi, et le plus offrant gagne.",v:["enchère","enchères"],ou:[["t2",7]],p:["enchère","enchères"]},
{mot:"En-tête",def:"Des lignes d'information placées avant le contenu d'une requête ou d'une réponse.",v:["en-tête","en-têtes"],ou:[["t2",2]],p:["en-tête","en-têtes"]},
{mot:"Erreur 404",def:"Page introuvable : le serveur marche, mais il n'a pas cette page.",v:["404","erreur 404"],ou:[["t2",2]],p:["erreur 404"]},
{mot:"Erreur 500",def:"Le serveur est en panne. Le visiteur n'y peut rien : il attend.",v:["500","erreur 500"],ou:[["t2",2]],p:["erreur 500"]},
{mot:"Ethernet (câble réseau)",def:"Le câble réseau, terminé par des prises RJ45. Il relie par exemple un ordinateur à la box.",v:["Ethernet","câble réseau"],ou:[["t0",3],["t1",5]],q:["Ethernet"]},
{mot:"Exposant",def:"Le petit nombre en haut d'une puissance. Il dit combien de fois on multiplie : dans 2⁸, c'est 8.",v:["exposant"],ou:[["m1",1]],q:["exposant"]},
{mot:"Extension",def:"La fin d'un nom de domaine : .fr pour la France, .com pour le commerce, .org pour les organisations.",v:["extension","extensions"],ou:[["t2",2]]},
{mot:"Fibre optique",def:"Un câble qui transporte l'information sous forme de lumière. Il assure l'immense majorité du trafic d'Internet.",v:["fibre optique","fibres optiques"],ou:[["t1",4]],q:["fibre optique", "fibres optiques"]},
{mot:"Filtre Web",def:"Le réglage de Google qui n'affiche que des liens, sans réponse d'IA.",v:["filtre Web"],ou:[["t2",5],["t2",6]],p:["filtre Web"]},
{mot:"Firefox",def:"Le navigateur de la fondation Mozilla, une organisation à but non lucratif.",v:["Firefox"],ou:[["t2",1]]},
{mot:"Force brute",def:"Une attaque qui essaie tous les mots de passe possibles, un par un.",v:["force brute","attaque par force brute"],ou:[["t2",8]],p:["force brute","attaque par force brute"]},
{mot:"Fournisseur d'accès",def:"L'entreprise qui vend la connexion à Internet : Orange, Free, SFR, Bouygues Telecom.",v:["fournisseur d'accès","fournisseurs d'accès","FAI"],ou:[["t1",4],["t2",8]],p:["fournisseur d'accès","fournisseurs d'accès","FAI"]},
{mot:"Fréquence (GHz)",def:"Le rythme du processeur, en gigahertz. 3 GHz signifie trois milliards de battements par seconde.",v:["fréquence","GHz"],ou:[["t0",2]]},
{mot:"FTP",def:"Un protocole pour transférer des fichiers d'une machine à une autre. Il apparaît dès 1971.",v:["FTP"],ou:[["t1",2]],q:["FTP"]},
{mot:"Gestionnaire de mots de passe",def:"Un coffre qui retient tes mots de passe pour toi, comme l'application Mots de passe de l'iPad.",v:["gestionnaire de mots de passe","gestionnaires de mots de passe"],ou:[["t2",8]],p:["gestionnaire de mots de passe","gestionnaires de mots de passe"]},
{mot:"GET",def:"Le mot qui ouvre la plupart des requêtes HTTP : « donne-moi ».",v:["GET"],ou:[["t2",2]]},
{mot:"Gibioctet (Gio)",def:"2³⁰ octets, soit environ 1,07 milliard d'octets. L'ordinateur compte souvent en Gio tout en affichant « Go ».",v:["gibioctet","Gio"],ou:[["m1",2]],q:["gibioctet"]},
{mot:"Gigaoctet (Go)",def:"Un milliard d'octets, soit 1 000 Mo. Un film en haute définition pèse quelques Go.",v:["gigaoctet","gigaoctets","Go"],ou:[["t0",2],["t1",4],["m1",2]],q:["gigaoctet", "gigaoctets"]},
{mot:"Google",def:"Le moteur de recherche le plus utilisé au monde, né en 1998. C'est aussi le nom de l'entreprise qui le fabrique.",v:["Google"],ou:[["t2",1],["t2",5]]},
{mot:"gouv.fr",def:"L'extension réservée à l'État français.",v:["gouv.fr",".gouv.fr"],ou:[["t2",2]]},
{mot:"Guerre froide",def:"La période d'affrontement sans guerre déclarée entre les États-Unis et l'URSS, de 1947 à 1991. C'est dans ce contexte que naît l'ARPA.",v:["guerre froide"],ou:[["t1",1]]},
{mot:"Guillemets (dans une recherche)",def:"Autour de plusieurs mots, ils cherchent l'expression exacte, dans cet ordre.",v:["guillemets"],ou:[["t2",5]]},
{mot:"Hallucination",def:"Une chose fausse, dite avec assurance par une IA.",v:["hallucination","hallucinations"],ou:[["t2",6]],p:["hallucination","hallucinations"]},
{mot:"Hameçonnage",def:"Un faux message qui imite une banque ou un service connu, pour te voler tes données.",v:["hameçonnage","phishing"],ou:[["t2",8]],p:["hameçonnage","phishing"]},
{mot:"HDMI",def:"Le connecteur vidéo qui transporte l'image ET le son dans le même câble. Petit, en trapèze, sans vis.",v:["HDMI"],ou:[["t0",3]],q:["HDMI"]},
{mot:"Hégémonie",def:"La domination d'un seul acteur sur tous les autres. Celle de Google, par exemple, parmi les moteurs de recherche.",v:["hégémonie"],ou:[["t2",1]],p:["hégémonie"]},
{mot:"Hexadécimal",def:"La base 16. Elle utilise les chiffres 0 à 9, puis les lettres A à F.",v:["hexadécimal"],ou:[["t1",6],["m1",1]],q:["hexadécimal"]},
{mot:"Historique",def:"La liste des pages ouvertes par ton navigateur, avec la date et l'heure.",v:["historique"],ou:[["t2",7]],p:["historique"]},
{mot:"HTML",def:"La langue dans laquelle on écrit les pages web. Elle dit ce qu'est chaque morceau : un titre, un paragraphe, une image, un lien.",v:["HTML"],ou:[["t2",1]],p:["HTML"],b:1},
{mot:"HTTP",def:"Le protocole du Web : les règles pour demander une page et pour la recevoir.",v:["HTTP"],ou:[["t1",5],["t2",1]],p:["HTTP"],b:1},
{mot:"HTTPS",def:"HTTP, en version sécurisée : tout ce qui voyage est chiffré. Cela ne prouve pas que le site est honnête.",v:["HTTPS"],ou:[["t2",2]],p:["HTTPS"]},
{mot:"Hypertexte",def:"Un texte qui contient des liens. Le lecteur choisit son chemin d'une page à l'autre, au lieu de tout lire dans l'ordre.",v:["hypertexte"],ou:[["t2",1]],p:["hypertexte"]},
{mot:"ICANN",def:"L'organisme mondial qui coordonne les extensions des noms de sites, comme .fr ou .com.",v:["ICANN"],ou:[["t1",6]],q:["ICANN"]},
{mot:"Image numérique",def:"Une grille de pixels, enregistrée sous forme de nombres.",v:["image numérique","images numériques"],ou:[["m1",2]]},
{mot:"Index",def:"L'immense liste d'un moteur : pour chaque mot, les pages qui le contiennent.",v:["index"],ou:[["t2",5]],p:["index"]},
{mot:"Indice de base",def:"Le petit nombre écrit en bas à droite qui dit la base. Ainsi 1011₂ vaut onze, en binaire.",v:["indice","en indice"],ou:[["m1",1]]},
{mot:"Inria",def:"Institut français de recherche en informatique et en automatique. Son ancêtre, l'IRIA, accueillait le projet CYCLADES.",v:["Inria","IRIA"],ou:[["t1",2]],q:["Inria"]},
{mot:"Insee",def:"L'institut national de la statistique. Il compte les habitants, les emplois, les prix.",v:["Insee"],ou:[["t2",6]],p:["Insee"]},
{mot:"Inspecteur",def:"L'outil des navigateurs d'ordinateur qui montre le code d'une page, et permet de le modifier pour soi seul.",v:["inspecteur"],ou:[["t2",4]],p:["inspecteur"]},
{mot:"Intelligence artificielle (IA)",def:"Des programmes qui réussissent des tâches que l'on croyait réservées aux humains, comme rédiger ou reconnaître une photo.",v:["intelligence artificielle","IA"],ou:[["t2",6]],p:["intelligence artificielle"]},
{mot:"Internet",def:"Le réseau mondial qui relie tous les réseaux entre eux, avec des câbles, des antennes et des routeurs. Il transporte les données.",v:["Internet"],ou:[["t0",1],["t1",1]],p:["Internet"],b:1},
{mot:"Invite de commandes",def:"Une fenêtre où l'on tape des commandes au clavier. Sous Windows, on l'ouvre en cherchant cmd.",v:["invite de commandes","cmd"],ou:[["t1",6],["t2",2]],p:["invite de commandes"]},
{mot:"IP",def:"Le protocole qui donne une adresse à chaque machine et fait avancer chaque paquet de routeur en routeur.",v:["IP","Internet Protocol"],ou:[["t1",5]]},
{mot:"ipconfig",def:"La commande qui affiche la configuration réseau de ta machine : adresse IP, passerelle et serveur DNS.",v:["ipconfig"],ou:[["t1",6]],q:["ipconfig"]},
{mot:"IPv4",def:"La version la plus répandue des adresses IP : quatre nombres de 0 à 255 séparés par des points, comme 192.168.1.226.",v:["IPv4"],ou:[["t1",6]],q:["IPv4"]},
{mot:"IPv6",def:"La nouvelle version des adresses IP, qui en permet énormément plus que l'IPv4.",v:["IPv6"],ou:[["t1",6]],q:["IPv6"]},
{mot:"Joseph Licklider",def:"Il lance ARPANET. Il rêve d'une bibliothèque universelle et veut faire communiquer les chercheurs entre eux.",v:["Joseph Licklider","Licklider"],ou:[["t1",1]],q:["Joseph Licklider", "Licklider"]},
{mot:"Kibioctet (kio)",def:"1 024 octets, c'est-à-dire 2¹⁰. C'est le « kilo » compté par puissances de 2.",v:["kibioctet","kio"],ou:[["m1",2]],q:["kibioctet"]},
{mot:"Kilooctet (ko)",def:"1 000 octets.",v:["kilooctet","kilooctets","ko"],ou:[["m1",2]],q:["kilooctet", "kilooctets"]},
{mot:"Larry Page et Sergueï Brin",def:"Les deux étudiants qui imaginent le PageRank, et fondent Google en 1998.",v:["Larry Page","Sergueï Brin"],ou:[["t2",5]],p:["Larry Page","Sergueï Brin"]},
{mot:"Latence",def:"Le temps de réponse d'une connexion. Plus elle est faible, mieux c'est, par exemple pour un jeu en ligne.",v:["latence"],ou:[["t1",4]],q:["latence"]},
{mot:"Lecteur optique",def:"Un appareil qui lit avec un laser un disque en plastique : CD, DVD ou Blu-ray.",v:["lecteur optique","lecteurs optiques","stockage optique"],ou:[["t0",2]],q:["lecteur optique", "lecteurs optiques"]},
{mot:"Licence",def:"Le texte qui dit ce qu'on a le droit de faire d'une œuvre ou d'un logiciel.",v:["licence","licences"],ou:[["t2",4]],p:["licence","licences"]},
{mot:"Lien hypertexte",def:"Un mot, une image ou un bouton que l'on touche pour ouvrir une autre page.",v:["lien hypertexte","liens hypertextes","lien"],ou:[["t2",1]],p:["lien hypertexte","liens hypertextes"]},
{mot:"Logiciel (software)",def:"Un programme, c'est-à-dire une suite d'instructions que la machine exécute. Exemple : un navigateur.",v:["logiciel","logiciels","software"],ou:[["t0",2]],p:["logiciel","logiciels"],b:1},
{mot:"Logiciel espion",def:"Un programme installé à ton insu, qui envoie à quelqu'un d'autre ce que tu fais.",v:["logiciel espion","logiciels espions"],ou:[["t2",8]],p:["logiciel espion","logiciels espions"]},
{mot:"Loi de Moore",def:"Une observation faite en 1965 : le nombre de transistors par puce double à intervalle régulier. Ce n'est pas une loi de la nature.",v:["loi de Moore"],ou:[["m1",1]],q:["loi de Moore"]},
{mot:"Louis Pouzin",def:"Ingénieur français né en 1931, inventeur du datagramme avec le réseau CYCLADES. Vint Cerf a repris son idée dans TCP/IP.",v:["Louis Pouzin","Pouzin"],ou:[["t1",2]],q:["Louis Pouzin"]},
{mot:"Matériel (hardware)",def:"Tout ce qu'on peut toucher dans un système informatique : les composants, les câbles, les cartes.",v:["matériel informatique","hardware"],ou:[["t0",2]]},
{mot:"Mébioctet (Mio)",def:"2²⁰ octets, soit 1 048 576 octets. Il est un peu plus grand que le Mo.",v:["mébioctet","Mio"],ou:[["m1",2]],q:["mébioctet"]},
{mot:"Mégabit (Mb)",def:"Un million de bits. À 100 Mb/s, on reçoit 12,5 Mo chaque seconde, car un octet vaut 8 bits.",v:["mégabit","mégabits","Mb","Mb/s"],ou:[["m1",2]],q:["mégabit", "mégabits"]},
{mot:"Mégaoctet (Mo)",def:"Un million d'octets, soit 1 000 ko. Une photo de téléphone pèse quelques Mo.",v:["mégaoctet","mégaoctets","Mo"],ou:[["m1",2]],q:["mégaoctet", "mégaoctets"]},
{mot:"Mémoire cache",def:"Une petite mémoire rapide qui garde sous la main des données. Le disque dur de la photo en a 128 ko.",v:["mémoire cache"],ou:[["m1",2]],q:["mémoire cache"]},
{mot:"Mémoire flash",def:"Des puces qui gardent les données sans courant et sans pièce mobile. On en trouve dans le SSD, la clé USB et le téléphone.",v:["mémoire flash"],ou:[["t0",2]],q:["mémoire flash"]},
{mot:"Mémoire morte (ROM)",def:"Une petite mémoire de la carte mère qui garde son contenu même débranchée. Elle contient le programme de démarrage.",v:["mémoire morte","ROM","Read Only Memory"],ou:[["t0",2]],q:["mémoire morte"]},
{mot:"Mémoire vive (RAM)",def:"Random Access Memory : le plan de travail du processeur. Très rapide, elle s'efface à l'extinction. Quand elle sature, « ça rame ».",v:["mémoire vive","RAM"],ou:[["t0",2]],q:["mémoire vive"]},
{mot:"MILNET",def:"La partie militaire d'ARPANET, devenue un réseau séparé en 1983.",v:["MILNET"],ou:[["t1",2]],q:["MILNET"]},
{mot:"Minitel",def:"Un petit écran relié au téléphone, distribué dans les foyers français dès 1980, bien avant le Web. Il s'est arrêté en 2012.",v:["Minitel"],ou:[["t1",2],["t2",3]],q:["Minitel"]},
{mot:"Modèle de langage",def:"Le programme qui rédige les réponses d'une IA. À chaque mot, il choisit parmi les plus probables. Il ne vérifie pas si c'est vrai.",v:["modèle de langage","modèles de langage"],ou:[["t2",6]],p:["modèle de langage","modèles de langage"]},
{mot:"Modèle OSI",def:"Un modèle en 7 couches qui sert de référence théorique. Internet utilise en pratique le modèle TCP/IP, en 4 couches.",v:["modèle OSI","OSI"],ou:[["t1",5]],q:["modèle OSI", "OSI"]},
{mot:"Modèle TCP/IP",def:"Le modèle en 4 couches qui organise les échanges sur Internet. Il contient les protocoles TCP et IP.",v:["modèle TCP/IP","TCP/IP"],ou:[["t1",5]],q:["modèle TCP/IP", "TCP/IP"]},
{mot:"Modem",def:"La partie de la box qui relie le logement à Internet.",v:["modem","modems"],ou:[["t0",3],["t1",5]],q:["modem", "modems"]},
{mot:"MOSFET",def:"Un type de transistor très utilisé dans les puces.",v:["MOSFET"],ou:[["m1",1]],q:["MOSFET"]},
{mot:"Moteur de recherche",def:"Un site web qui propose des pages à partir de quelques mots : Google, Bing, Qwant, Ecosia.",v:["moteur de recherche","moteurs de recherche","moteur"],ou:[["t2",1]],p:["moteur de recherche","moteurs de recherche"],b:1},
{mot:"MP3",def:"Un format de fichier pour le son. Une chanson en MP3 pèse quelques Mo.",v:["MP3"],ou:[["m1",2]],q:["MP3"]},
{mot:"Nanomètre (nm)",def:"Un millionième de millimètre. Les transistors des processeurs récents sont gravés à cette échelle.",v:["nanomètre","nanomètres","nm"],ou:[["m1",1]],q:["nanomètre", "nanomètres"]},
{mot:"NAS",def:"Un boîtier de disques branché sur le réseau, que toutes les machines de la maison peuvent utiliser.",v:["NAS","Network Attached Storage"],ou:[["t0",3]],q:["NAS"]},
{mot:"Navigateur",def:"Le logiciel qui va chercher les pages web et les affiche : Safari, Chrome, Edge, Firefox.",v:["navigateur","navigateurs"],ou:[["t0",1],["t2",1]],p:["navigateur","navigateurs"],b:1},
{mot:"Navigation privée",def:"Une fenêtre qui oublie l'historique, le cache et les cookies quand on la ferme. Elle ne rend pas invisible.",v:["navigation privée","fenêtre privée"],ou:[["t2",7]],p:["navigation privée","fenêtre privée"]},
{mot:"NCP",def:"Le premier protocole d'ARPANET, remplacé par TCP/IP le 1er janvier 1983.",v:["NCP"],ou:[["t1",5]],q:["NCP"]},
{mot:"Nom de domaine",def:"La partie de l'adresse qui désigne le site, comme wikipedia.org. Elle se loue : personne d'autre ne peut l'utiliser.",v:["nom de domaine","noms de domaine"],ou:[["t1",6],["t2",2]],p:["nom de domaine","noms de domaine"]},
{mot:"NSFNET",def:"Le réseau de la National Science Foundation qui prend la relève d'ARPANET en 1986 comme colonne vertébrale civile.",v:["NSFNET"],ou:[["t1",2]],q:["NSFNET"]},
{mot:"Nœud",def:"Un point du réseau, machine ou routeur, où les liaisons se rejoignent. ARPANET en comptait quatre fin 1969.",v:["nœud","nœuds"],ou:[["t1",1]],q:["nœud", "nœuds"]},
{mot:"Octet (byte)",def:"Un paquet de 8 bits. Il a 256 combinaisons possibles, qui vont de 0 à 255.",v:["octet","octets","byte"],ou:[["t1",6],["m1",1]],q:["octet", "octets"],b:1},
{mot:"Ordre de grandeur",def:"Une idée approchée d'une valeur. Une photo pèse quelques Mo, un film quelques Go.",v:["ordre de grandeur","ordres de grandeur"],ou:[["m1",2]],q:["ordre de grandeur", "ordres de grandeur"]},
{mot:"Page web",def:"Un document qui s'ouvre dans un navigateur : du texte, des images, des vidéos, des liens. C'est un fichier texte, écrit en HTML.",v:["page web","pages web"],ou:[["t2",1]],p:["page web","pages web"],b:1},
{mot:"PageRank",def:"Une mesure de l'importance d'une page, d'après les liens qu'elle reçoit. Elle a fait le succès de Google.",v:["PageRank"],ou:[["t2",5]],p:["PageRank"]},
{mot:"Paquet",def:"Un morceau de message découpé pour le transport. Chaque paquet voyage séparément et le tout est réassemblé à l'arrivée.",v:["paquet","paquets"],ou:[["t1",2]],q:["paquet", "paquets"],s:"t1",b:1},
{mot:"Paramètre (dans une adresse)",def:"Une précision envoyée au serveur, après un point d'interrogation : ?page=2. Les suivants s'ajoutent avec le signe &amp;.",v:["paramètre","paramètres"],ou:[["t2",2]]},
{mot:"Part de marché",def:"La portion d'utilisateurs, ou de visites, qui revient à un produit. 70 % veut dire : 70 visites sur 100.",v:["part de marché","parts de marché"],ou:[["t2",1]],p:["part de marché","parts de marché"]},
{mot:"Passerelle",def:"La sortie du réseau local vers Internet. Chez toi, c'est la box.",v:["passerelle","Passerelle par défaut"],ou:[["t1",6]]},
{mot:"Pavé tactile (touchpad)",def:"La surface plane sous le clavier d'un ordinateur portable. Elle suit ton doigt et remplace la souris.",v:["touchpad","pavé tactile"],ou:[["t0",3]]},
{mot:"PCIe",def:"Le connecteur d'extension de la carte mère. Il existe en x1, x4 et x16 : plus la carte a besoin de débit, plus il est long.",v:["PCIe"],ou:[["t0",2]],q:["PCIe"]},
{mot:"Périphérique",def:"Tout ce qui se branche autour de l'unité centrale. D'entrée (clavier, souris), de sortie (écran, imprimante) ou des deux.",v:["périphérique","périphériques"],ou:[["t0",2]],q:["périphérique", "périphériques"],b:1},
{mot:"Piège à clic",def:"Un titre exagéré, qui veut seulement te faire cliquer.",v:["piège à clic","clickbait"],ou:[["t2",8]],p:["piège à clic","clickbait"]},
{mot:"ping",def:"La commande qui teste si une machine répond, et en combien de millisecondes.",v:["ping"],ou:[["t1",6]]},
{mot:"Piratage",def:"Entrer dans un compte ou un ordinateur sans l'accord de son propriétaire. C'est un délit, même sans rien casser.",v:["piratage","pirater"],ou:[["t2",8]],p:["piratage","pirater"]},
{mot:"Pixel",def:"Un des petits points qui forment une image, ou l'écran qui l'affiche. Sa couleur est codée par trois nombres : rouge, vert et bleu.",v:["pixel","pixels"],ou:[["t0",3],["m1",2]],q:["pixel", "pixels"],b:1},
{mot:"Poids",def:"Ce que vaut un rang. En binaire : 1, 2, 4, 8, 16, 32, 64, 128.",v:["poids d'un rang","tableau des poids","poids de chaque rang","les poids"],ou:[["m1",1]]},
{mot:"Pouce",def:"L'unité de la diagonale des écrans. Un pouce vaut 2,54 cm : un écran 15″ mesure 38,1 cm de diagonale.",v:["pouce","pouces"],ou:[["t0",3]]},
{mot:"Préfixe",def:"Une lettre placée devant une unité pour la multiplier. k veut dire mille, M un million, G un milliard.",v:["préfixe","préfixes"],ou:[["m1",2]]},
{mot:"Prise jack",def:"La petite prise ronde de 3,5 mm, par exemple celle du casque. Sur un ordinateur de bureau, la couleur indique sa fonction.",v:["jack","jacks","prise jack"],ou:[["t0",3]]},
{mot:"Processeur (CPU)",def:"La puce de la machine qui fait les calculs. Elle contient des milliards de transistors.",v:["processeur","processeurs","CPU","microprocesseur","microprocesseurs"],ou:[["t0",2],["m1",1]],q:["processeur", "processeurs", "microprocesseur", "microprocesseurs"],b:1},
{mot:"Processeur graphique",def:"Un processeur fait pour calculer les images. Le Nvidia Blackwell contient 208 milliards de transistors.",v:["processeur graphique"],ou:[["m1",1]]},
{mot:"Profil publicitaire",def:"Ce qu'une régie croit savoir de toi, d'après tes visites : tes goûts, ta taille, tes projets.",v:["profil","profils"],ou:[["t2",7]]},
{mot:"Propriété (en CSS)",def:"Ce qu'une règle CSS change : color pour la couleur, font-size pour la taille.",v:["propriété"],ou:[["t2",3]]},
{mot:"Protocole",def:"Des règles que toutes les machines respectent pour se comprendre.",v:["protocole","protocoles"],ou:[["t1",1],["t2",1]],p:["protocole","protocoles"]},
{mot:"PS/2",def:"Une ancienne prise ronde pour le clavier (violette) et la souris (verte). L'USB l'a remplacée.",v:["PS/2"],ou:[["t0",3]],q:["PS/2"]},
{mot:"PTT",def:"Postes, Télégraphes et Téléphones : jusqu'en 1988, l'administration d'État qui gérait en France le courrier, le téléphone et les réseaux de communication.",v:["PTT"],ou:[["t1",2]],q:["PTT"]},
{mot:"Puce",def:"Une petite plaquette qui réunit énormément de transistors. Exemple : le processeur d'un téléphone.",v:["puce","puces"],ou:[["m1",1]]},
{mot:"Puissance",def:"Une multiplication répétée. 2⁵ se lit « deux puissance cinq » et vaut 2 × 2 × 2 × 2 × 2 = 32.",v:["puissance","puissances","puissances de 2","puissance de 2"],ou:[["m1",1]]},
{mot:"Qubit",def:"L'unité d'information des ordinateurs quantiques, des machines encore expérimentales. Contrairement au bit, il peut combiner 0 et 1.",v:["qubit","qubits"],ou:[["m1",1]],q:["qubit", "qubits"]},
{mot:"Quotient",def:"Le résultat d'une division. Dans 77 divisé par 2, le quotient est 38 et il reste 1.",v:["quotient"],ou:[["m1",1]]},
{mot:"Qwant",def:"Un moteur de recherche français. Il construit un index européen avec Ecosia.",v:["Qwant"],ou:[["t2",5]]},
{mot:"Rang",def:"La place d'un chiffre dans un nombre, comptée depuis la droite. En binaire, chaque rang vers la gauche vaut deux fois plus.",v:["rang","rangs"],ou:[["m1",1]]},
{mot:"Référencement",def:"L'art de bien placer une page dans les résultats naturels d'un moteur.",v:["référencement"],ou:[["t2",5]],p:["référencement"]},
{mot:"Régie publicitaire",def:"Une entreprise qui place des publicités sur des milliers de sites, et reconnaît les visiteurs de l'un à l'autre.",v:["régie publicitaire","régies publicitaires","régie"],ou:[["t2",7]],p:["régie publicitaire","régies publicitaires","régie"]},
{mot:"Règle CSS",def:"Une phrase qui répond à trois questions : à qui, quoi, comment. Exemple : h1 { color: red; }.",v:["règle CSS","règles CSS"],ou:[["t2",3]],p:["règle CSS","règles CSS"]},
{mot:"Réponse",def:"Le message que le serveur renvoie : un code, comme 200 ou 404, puis le contenu demandé.",v:["réponse du serveur"],ou:[["t2",2]],p:["réponse du serveur"]},
{mot:"Requête",def:"Le message que le navigateur envoie au serveur pour lui demander un fichier.",v:["requête","requêtes"],ou:[["t2",2]],p:["requête","requêtes"]},
{mot:"Réseau",def:"Des machines reliées entre elles, par câble ou sans fil, pour échanger des informations. Internet est le plus grand des réseaux.",v:["réseau","réseaux"],ou:[["t0",1]]},
{mot:"Réseau des réseaux",def:"Autre nom d'Internet : des réseaux séparés reliés entre eux par des règles communes.",v:["réseau des réseaux"],ou:[["t1",1]]},
{mot:"Réseau local",def:"Le petit réseau d'un lieu, comme ta maison : la box et les appareils qui y sont connectés.",v:["réseau local","réseaux locaux","LAN"],ou:[["t1",6]],q:["réseau local", "réseaux locaux"]},
{mot:"Réseau maillé",def:"Un réseau où chaque machine a plusieurs voisines. Si un chemin casse, les données en prennent un autre.",v:["réseau maillé","maillé"],ou:[["t1",4]],q:["réseau maillé"]},
{mot:"Résolution",def:"La densité des pixels, en dpi (points par pouce). C'est elle qui décide si on distingue les pixels à l'œil nu.",v:["résolution","résolutions"],ou:[["t0",3]]},
{mot:"Reste",def:"Ce qui n'est pas partagé après une division. Quand on divise par 2, il vaut 0 ou 1.",v:["restes"],ou:[["m1",1]]},
{mot:"Résultat naturel",def:"Un résultat pour lequel personne n'a payé : le moteur l'a choisi et classé.",v:["résultat naturel","résultats naturels"],ou:[["t2",5]],p:["résultat naturel","résultats naturels"]},
{mot:"RGPD",def:"La loi européenne sur les données personnelles. Tu peux demander à un site ce qu'il sait de toi, puis lui demander de l'effacer.",v:["RGPD"],ou:[["t2",8]],p:["RGPD"]},
{mot:"RJ45",def:"La prise du câble réseau, reconnaissable à sa languette qui clique. Au bout du câble, il y a en général la box internet.",v:["RJ45"],ou:[["t0",3]],q:["RJ45"]},
{mot:"Robot d'exploration",def:"Un programme qui parcourt le Web en suivant les liens, pour remplir l'index d'un moteur.",v:["robot d'exploration","robots d'exploration","robot","robots"],ou:[["t2",5]],p:["robot d'exploration","robots d'exploration"]},
{mot:"Routage",def:"L'aiguillage des paquets : de proche en proche, les routeurs choisissent le voisin à qui passer chaque paquet.",v:["routage"],ou:[["t1",5]],q:["routage"]},
{mot:"Routeur",def:"Une machine qui choisit par quel chemin envoyer un message vers sa destination.",v:["routeur","routeurs"],ou:[["t0",1],["t1",2]],p:["routeur","routeurs"]},
{mot:"Safari",def:"Le navigateur d'Apple, déjà installé sur les iPad et les iPhone.",v:["Safari"],ou:[["t2",1]]},
{mot:"SATA",def:"Le câble à sept fils qui relie un disque à la carte mère. Il a remplacé la grosse nappe IDE de quarante fils.",v:["SATA","Serial ATA"],ou:[["t0",2]],q:["SATA"]},
{mot:"Satellite",def:"Un engin placé dans l'espace qui relaie le signal. Il apporte Internet là où aucun câble ne va.",v:["satellite","satellites"],ou:[["t1",4]]},
{mot:"Segment",def:"Le nom de la donnée à la couche Transport, quand TCP y a ajouté son étiquette.",v:["segment","segments"],ou:[["t1",5]]},
{mot:"Sélecteur",def:"Le début d'une règle CSS : il dit à quelles balises elle s'applique.",v:["sélecteur","sélecteurs"],ou:[["t2",3]],p:["sélecteur","sélecteurs"]},
{mot:"Serveur",def:"Une machine allumée en permanence qui rend un service aux autres : stocker des pages, distribuer des fichiers, relayer des messages.",v:["serveur","serveurs","baie de serveurs"],ou:[["t0",1],["t1",1]],q:["serveur", "serveurs"],b:1},
{mot:"Serveur DNS",def:"La machine à qui ton ordinateur demande l'adresse IP qui correspond à un nom de site.",v:["serveur DNS","serveurs DNS"],ou:[["t1",6]],q:["serveur DNS", "serveurs DNS"]},
{mot:"Serveur web",def:"Un ordinateur allumé jour et nuit, qui garde des pages et les envoie à ceux qui les demandent.",v:["serveur web","serveurs web","serveur"],ou:[["t2",1]],p:["serveur","serveurs"],b:1},
{mot:"site: (dans une recherche)",def:"Suivi d'un nom de domaine, sans espace, il limite la recherche à un seul site.",v:["site:"],ou:[["t2",5]]},
{mot:"Site web",def:"Un ensemble de pages reliées, tenu par une même personne ou un même organisme.",v:["site web","sites web"],ou:[["t2",1]],p:["site web","sites web"],b:1},
{mot:"Source",def:"L'endroit d'où vient une information : une étude, un document officiel, un témoin.",v:["source","sources"],ou:[["t2",4]]},
{mot:"Sous-domaine",def:"Ce qui est écrit devant le nom de domaine, comme « fr » dans fr.wikipedia.org. Le propriétaire du site le choisit librement.",v:["sous-domaine","sous-domaines"],ou:[["t2",2]],p:["sous-domaine","sous-domaines"]},
{mot:"Soustraction descendante",def:"Méthode pour écrire un nombre en binaire : on essaie les poids du plus grand au plus petit, et on soustrait ceux qui rentrent.",v:["soustraction descendante"],ou:[["m1",1]]},
{mot:"Spam",def:"Un courriel que tu n'as pas demandé, envoyé à des milliers de personnes. En français : un message indésirable.",v:["spam","spams","indésirables","courriel indésirable"],ou:[["t2",8]],p:["spam","spams"]},
{mot:"Sponsorisé",def:"Le mot qui signale une publicité dans une page de résultats. La loi oblige à l'écrire.",v:["sponsorisé","sponsorisés"],ou:[["t2",5]]},
{mot:"SSD",def:"Solid State Drive : stockage en mémoire flash, sans aucune pièce mobile. Bien plus rapide qu'un disque dur, plus cher au gigaoctet.",v:["SSD","Solid State Drive"],ou:[["t0",2]],q:["SSD"],b:1},
{mot:"Standard",def:"Une règle publique, suivie par tous les fabricants. Grâce au HTML et au CSS, la même page s'affiche partout.",v:["standard","standards"],ou:[["t2",3]],p:["standard","standards"]},
{mot:"Stockage",def:"La mémoire qui garde les données machine éteinte. Trois techniques : optique, magnétique, mémoire flash.",v:["stockage"],ou:[["t0",2]]},
{mot:"Switch",def:"Un boîtier qui relie plusieurs appareils d'un même réseau local.",v:["switch","commutateur"],ou:[["t1",4]],q:["switch"]},
{mot:"Système d'exploitation (OS)",def:"Le logiciel principal de la machine : il gère le matériel et fait tourner les applications. Windows, macOS, Linux, Android, iOS et iPadOS, ChromeOS.",v:["système d'exploitation","systèmes d'exploitation","OS","Operating System"],ou:[["t0",3],["m1",2]],p:["système d'exploitation"]},
{mot:"Système informatisé",def:"Une machine qui traite de l'information : elle reçoit des données, les calcule, et agit. Ordinateur, téléphone, mais aussi borne de bus ou lave-linge.",v:["système informatisé","systèmes informatisés"],ou:[["t0",1]]},
{mot:"Table de routage",def:"Le tableau qu'un routeur consulte pour savoir vers quel voisin envoyer un paquet selon sa destination.",v:["table de routage","tables de routage"],ou:[["t1",5]],q:["table de routage", "tables de routage"]},
{mot:"TCP",def:"Le protocole qui découpe le message en paquets numérotés, vérifie leur arrivée, redemande les manquants et remet tout dans l'ordre.",v:["TCP"],ou:[["t1",5]],q:["TCP"]},
{mot:"Tébioctet (Tio)",def:"2⁴⁰ octets, soit environ 10 % de plus qu'un téraoctet.",v:["tébioctet","Tio"],ou:[["m1",2]],q:["tébioctet"]},
{mot:"Télégraphe",def:"L'ancêtre du réseau : des messages codés envoyés par fil électrique dès le XIXe siècle.",v:["télégraphe","télégramme","télégrammes"],ou:[["t1",1]]},
{mot:"Téraoctet (To)",def:"Mille milliards d'octets, soit 1 000 Go. Le disque d'un ordinateur récent fait 1 ou 2 To.",v:["téraoctet","téraoctets","To"],ou:[["m1",2]],q:["téraoctet", "téraoctets"]},
{mot:"Terminal",def:"Un système informatisé situé à l'extrémité du réseau : la machine par laquelle un humain y entre.",v:["terminal","terminaux","terminal informatique"],ou:[["t0",1]]},
{mot:"Tête de lecture",def:"La pièce d'un disque dur qui lit et écrit les données sur les plateaux.",v:["têtes de lecture","tête de lecture"],ou:[["m1",2]],q:["tête de lecture", "têtes de lecture"]},
{mot:"Thunderbolt",def:"Un port de même forme que l'USB-C, marqué d'un éclair, avec un débit bien plus élevé.",v:["Thunderbolt"],ou:[["t0",3]],q:["Thunderbolt"]},
{mot:"Tim Berners-Lee",def:"L'informaticien britannique qui invente le Web au CERN, en 1989. Il crée ensuite le HTML, l'URL et le HTTP.",v:["Tim Berners-Lee","Berners-Lee"],ou:[["t1",2],["t2",1]],p:["Tim Berners-Lee"]},
{mot:"Token",def:"Un morceau de mot. Un modèle de langage découpe et écrit le texte token par token.",v:["token","tokens"],ou:[["t2",6]],p:["token","tokens"]},
{mot:"Topologie",def:"La façon dont les machines d'un réseau sont reliées entre elles : en étoile, en anneau, en maille…",v:["topologie","topologies"],ou:[["t1",4]],q:["topologie", "topologies"]},
{mot:"Topologie en bus",def:"Toutes les machines sont reliées à un seul fil partagé. S'il est coupé, le réseau se sépare en deux.",v:["topologie en bus","le bus"],ou:[["t1",4]]},
{mot:"Topologie en étoile",def:"Tout passe par un appareil central, comme ta box. S'il tombe en panne, plus personne ne communique.",v:["topologie en étoile","en étoile"],ou:[["t1",4]]},
{mot:"tracert",def:"La commande qui liste les routeurs traversés par tes paquets jusqu'à leur destination.",v:["tracert","traceroute"],ou:[["t1",6]],q:["tracert"]},
{mot:"Trame",def:"Le nom de la donnée à la couche Accès réseau, juste avant de partir en bits sur le câble.",v:["trame","trames"],ou:[["t1",5]],q:["trame", "trames"]},
{mot:"Transistor",def:"Un minuscule interrupteur électronique : le courant passe ou ne passe pas. Un processeur en contient des milliards.",v:["transistor","transistors"],ou:[["m1",1]],q:["transistor", "transistors"]},
{mot:"Transpac",def:"La technologie de réseau que les PTT préfèrent à CYCLADES à la fin des années 1970, plus proche du modèle téléphonique.",v:["Transpac"],ou:[["t1",2]],q:["Transpac"]},
{mot:"UDP",def:"Un protocole qui envoie sans accusé de réception. Plus rapide que TCP, mais des morceaux peuvent manquer, comme en appel vidéo.",v:["UDP"],ou:[["t1",5]],q:["UDP"]},
{mot:"Unité centrale",def:"Le boîtier qui contient les organes de calcul. Ni l'écran, ni le clavier, ni la souris n'en font partie.",v:["unité centrale","unités centrales"],ou:[["t0",2]],q:["unité centrale", "unités centrales"]},
{mot:"URL",def:"L'adresse d'une page sur le Web. Chaque page a la sienne.",v:["URL"],ou:[["t2",1]],p:["URL"],b:1},
{mot:"USB",def:"Universal Serial Bus, 1996. Branchement machine allumée, reconnaissance automatique, et transport du courant. Formats A, micro-B et C.",v:["USB","Universal Serial Bus"],ou:[["t0",3]],q:["USB"],b:1},
{mot:"Usenet",def:"Les premiers groupes de discussion, apparus en 1979 : les ancêtres des forums.",v:["Usenet"],ou:[["t1",2]],q:["Usenet"]},
{mot:"Usurpation d'identité",def:"Se faire passer pour quelqu'un d'autre. C'est puni par la loi.",v:["usurpation d'identité"],ou:[["t2",8]],p:["usurpation d'identité"]},
{mot:"Valeur de référence",def:"La valeur à laquelle on compare. Elle vaut 100 %.",v:["valeur de référence"],ou:[["m1",2]]},
{mot:"VGA",def:"Un ancien connecteur vidéo qui transporte l'image seule, en analogique. Capot bleu, 15 broches (petites tiges de métal) et deux vis.",v:["VGA"],ou:[["t0",3]],q:["VGA"]},
{mot:"VIGINUM",def:"Le service de l'État qui surveille les manipulations de l'information venues de l'étranger.",v:["VIGINUM"],ou:[["t2",2],["t2",4]],p:["VIGINUM"]},
{mot:"Vint Cerf",def:"Ingénieur américain, coauteur avec Bob Kahn de l'article fondateur de TCP/IP en 1974.",v:["Vint Cerf","Cerf"],ou:[["t1",2]],q:["Vint Cerf"]},
{mot:"W3C",def:"Le groupe fondé par Tim Berners-Lee en 1994. Il veille aux standards du Web, comme le CSS.",v:["W3C","World Wide Web Consortium"],ou:[["t2",3],["t2",9]],p:["W3C","World Wide Web Consortium"]},
{mot:"Web (World Wide Web)",def:"Un service qui utilise Internet : des milliards de pages reliées par des liens. Son nom complet est World Wide Web, la « toile mondiale ».",v:["Web","World Wide Web","www","la toile"],ou:[["t0",1],["t2",1]],p:["World Wide Web"],b:1},
{mot:"WHATWG",def:"Le groupe, formé par les fabricants de navigateurs, qui tient aujourd'hui le standard HTML.",v:["WHATWG"],ou:[["t2",3]],p:["WHATWG"]},
{mot:"Wi-Fi",def:"Une liaison au réseau sans fil, par ondes radio. Chez toi, la box la fournit à ta tablette.",v:["Wi-Fi","borne Wi-Fi"],ou:[["t0",1],["t1",4]],p:["Wi-Fi"]},
{mot:"Wikipédia",def:"L'encyclopédie en ligne écrite par ses lecteurs, née en 2001. Ses textes sont en licence CC BY-SA.",v:["Wikipédia"],ou:[["t2",9]]}
]};

/* ---------- les mots cliquables ----------
   Dans une page marquée <body data-mots>, un mot du glossaire se touche : sa définition s'ouvre à côté.
   Jamais dans un exercice, un bouton, un lien, du code, un titre, un mot en gras, ni là où le mot est justement défini. */
(function(){
  'use strict';
  var G=window.GLOSSAIRE_SNT, fiche=null, source=null;
  var NON='script,style,template,a,b,strong,button,code,pre,kbd,dfn,svg,h1,h2,h3,h4,summary,label,select,textarea,input,'+
    '[data-activite],[data-qcm],.field,.perso,.retain,.bulle,.mg,.fausse,.serp,.insp,.block-label,.card-top,.seance-head,.seance-goal,.lock-banner,'+
    '.mr,.mf,.mn,.bv,.biblio,.me,.rq,.ge,.logos,.mo,.org,.term,[data-sans-mots]';
  /* les pages d'avant Le Web ont d'autres exercices et d'autres en-têtes */
  var NON_AVANT=',.qcmbox,.cloze,.label-selects,[data-etiquettes],[data-tri],[data-echeck],.glosmot,.reveal,.tri-suite,.fiche,[class^="fx-"],.poste-dico,.step-kicker,.objective,.niv,.src,.consigne,.bonus-head,th';
  /* là, le mot fait partie d'un autre nom : unité centrale de traitement, Internet Protocol, Cookie connecté */
  var AUTRE_NOM=/^[ \u00a0](de traitement|Protocol|connecté)/;
  function ferme(){ if(!fiche) return; fiche.remove(); fiche=null; if(source){ source.classList.remove('ouvert'); source.setAttribute('aria-expanded','false'); } source=null; }
  function ouvre(b, e){
    if(source===b){ ferme(); return; }
    ferme(); source=b; b.classList.add('ouvert'); b.setAttribute('aria-expanded','true');
    fiche=document.createElement('div'); fiche.className='mg-fiche'; fiche.setAttribute('role','dialog'); fiche.setAttribute('aria-label','Définition : '+e.mot);
    fiche.innerHTML='<b>'+e.mot+'</b><span>'+(window.glossaireAEcrire && glossaireAEcrire(e.mot) ? 'À toi d’écrire cette définition dans le cours. Elle s’affichera ici ensuite.' : e.def)+'</span><small>'+e.ou.map(function(o){ return G.themes[o[0]].n+', séance '+o[1]; }).join(' · ')+'</small>';
    var g=document.createElement('button'), f=document.createElement('button'); g.type=f.type='button'; g.textContent='Ouvrir le glossaire'; f.textContent='Fermer';
    g.addEventListener('click',function(){ ferme(); document.dispatchEvent(new CustomEvent('glossaire-ouvre',{detail:{mot:e.mot}})); });
    f.addEventListener('click',function(){ var s=source; ferme(); if(s) s.focus(); });
    fiche.appendChild(g); fiche.appendChild(f); document.body.appendChild(fiche);
    var r=b.getClientRects()[0]||b.getBoundingClientRect(), l=fiche.offsetWidth, h=fiche.offsetHeight, large=document.documentElement.clientWidth;
    fiche.style.left=(window.pageXOffset+Math.max(12,Math.min(r.left,large-l-12)))+'px';
    fiche.style.top=(window.pageYOffset+(r.bottom+h+14>window.innerHeight && r.top>h+14 ? r.top-h-8 : r.bottom+8))+'px';
  }
  function marque(){
    var tous=[], par={}, page=(document.body.dataset.sequence||'').replace('snt-',''), web=page==='t2', non=web ? NON : NON+NON_AVANT;
    G.mots.forEach(function(e){ e.m=(e.p||[]).concat(web || (e.s && e.s!==page) ? [] : e.q||[]); e.m.forEach(function(v){ tous.push(v); par[v.toLowerCase()]=e; }); });
    if(!tous.length) return;
    tous.sort(function(a,b){ return b.length-a.length; });
    var re=new RegExp('('+tous.map(function(v){ return v.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/['’]/g,"['’]").replace(/ /g,'[ \\u00a0]'); }).join('|')+')','gi');
    var lettre=/[0-9A-Za-zÀ-ÖØ-öø-ÿœŒ_-]/;
    [].forEach.call(document.querySelectorAll('section.seance'),function(se){
      var base={};
      [].forEach.call(se.querySelectorAll('.step,.bonus-body'),function(st){
        var vus={}, textes=[], w, x;
        [].forEach.call(st.querySelectorAll('dfn'),function(d){ var e=par[d.textContent.toLowerCase()]; if(e) vus[e.mot]=1; });
        w=document.createTreeWalker(st,NodeFilter.SHOW_TEXT,null);
        while((x=w.nextNode())) if(x.data.trim().length>2 && !x.parentNode.closest(non)) textes.push(x);
        textes.forEach(function(nd){
          var m, reste=nd; re.lastIndex=0;
          while((m=re.exec(reste.data))){
            var i=m.index, t=m[0], e=par[t.toLowerCase().replace(/’/g,"'").replace(/\u00a0/g,' ')], av=reste.data.charAt(i-1), ap=reste.data.charAt(i+t.length);
            if(!e || vus[e.mot] || (e.b && base[e.mot]) || (av && lettre.test(av)) || (ap && lettre.test(ap)) || AUTRE_NOM.test(reste.data.slice(i+t.length))) continue;
            /* un sigle s'écrit en majuscules, un nom propre aussi */
            if(t!==t.toLowerCase() || e.m.indexOf(t)>=0 || i===0){ if(e.m.indexOf(t)<0 && e.m.indexOf(t.charAt(0).toLowerCase()+t.slice(1))<0) continue; }
            else continue;
            if(/flex|grid/.test(getComputedStyle(reste.parentNode).display)) break;
            vus[e.mot]=1; if(e.b) base[e.mot]=1;
            var b=document.createElement('mot-cle'); b.className='mg'; b.tabIndex=0; b.setAttribute('role','button'); b.setAttribute('aria-expanded','false'); b.title='Voir la définition';
            var suite=reste.splitText(i); reste=suite.splitText(t.length); b.appendChild(suite); reste.parentNode.insertBefore(b,reste); b._e=e; re.lastIndex=0;
          }
        });
      });
    });
    document.addEventListener('click',function(ev){
      var b=ev.target.closest && ev.target.closest('.mg');
      if(b && b._e){ ev.preventDefault(); ouvre(b,b._e); return; }
      if(fiche && !fiche.contains(ev.target)) ferme();
    });
    document.addEventListener('keydown',function(ev){
      if(ev.key==='Escape' && fiche){ var s=source; ferme(); if(s) s.focus(); }
      if((ev.key==='Enter' || ev.key===' ') && ev.target._e){ ev.preventDefault(); ouvre(ev.target,ev.target._e); }
    });
  }
  function part(){ if(document.body.hasAttribute('data-mots')) setTimeout(marque,0); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',part); else part();
})();
