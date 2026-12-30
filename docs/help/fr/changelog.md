# Quoi de neuf (v1.61 – v2.20)

Un aperçu orienté utilisateur des versions depuis la v1.61.0. Les
notes techniques complètes par version se trouvent sous
[GitHub Releases](https://github.com/astrapi69/adaptive-learner/releases).

---

## v2.20.2 - Tes propres leçons s'enregistrent de nouveau

- **Application de bureau et serveur personnel (mise à jour recommandée)** :
  depuis la v2.19.0, les leçons que tu créais toi-même ne pouvaient pas y être
  enregistrées. « Créer une leçon » et « Importer un tableau » se
  terminaient par un message d'erreur. La version en ligne dans le navigateur
  n'était pas concernée.
- **Liens directs** : une leçon ouverte par son lien dans un nouveau navigateur
  compte désormais comme d'habitude. Jusqu'ici, la progression et les révisions
  manquaient ensuite.

## v2.20.1 - Le nettoyage du launcher n'efface plus les données d'apprentissage

- **Launcher sous Linux (mise à jour recommandée)** : « Nettoyer maintenant »
  effaçait la base de données et les clés d'IA si l'application tourne aussi
  depuis le code source sur le même ordinateur. N'appuie pas sur ce bouton dans
  les anciens launchers. Les données d'une installation faite avec le launcher
  n'étaient pas concernées.

## v2.20.0 - Des tableaux deviennent des leçons, un savoir qui reste

- **Importer un tableau** : sous Contenu > Importer, colle des cellules
  d'Excel, de LibreOffice ou de Google Sheets, ou choisis un fichier CSV.
  Indique ce que contient chaque colonne, et l'application crée les leçons.
- **Envoyer un set** : « Envoyer » sur un de tes sets ouvre le menu de
  partage de ton appareil avec le set en fichier.
- **Aperçu pendant l'écriture** : le créateur de leçons montre l'exercice
  tel que l'apprenant le verra, à côté de l'éditeur ou, sur un téléphone,
  derrière un bouton de bascule.
- **Banque de mots** : on peut répondre à un texte à trous avec les mots
  d'une banque, sans taper. Dans le créateur de leçons, tu choisis comment
  on répond.
- **Ce qui reste** : la page des statistiques montre combien de révisions
  dues tu as réussies sans indice, et combien cela fait par heure
  d'apprentissage.
- **Sauvegardes plus petites** : les sets téléchargés entrent dans la
  sauvegarde comme référence et sont téléchargés à nouveau lors de la
  restauration. Avec « Inclure le contenu téléchargé », ils y entrent en
  entier. Le format de sauvegarde est maintenant 1.12.0 ; les sauvegardes
  plus anciennes peuvent toujours être restaurées.
- **Corrigé** : une leçon terminée ne réapparaît plus comme en pause. Choisir
  une option ne fait plus défiler la page. La lecture à voix haute n'utilise
  plus une voix d'une autre langue. Une leçon défectueuse ne cache plus les
  autres leçons de son set.

## v2.19.0 - Un plan du jour, une révision avec contexte

- **Plan du jour** : le tableau de bord peut planifier ta journée. Active-le
  sous Paramètres > Apprentissage > Motivation et routine. Il répartit les
  révisions dues et la leçon suivante de chaque set commencé sur ton temps
  du jour, montre ce qui n'y tient plus, et « Commencer l'unité du jour »
  ouvre l'élément suivant. Un second réglage décide quelle part du plan va
  à la nouvelle matière. Quand le plan est activé, les missions du jour le
  suivent.
- **Objectif du jour en minutes** : l'objectif du jour compte des minutes
  et s'affiche comme un anneau de progression.
- **Révision avec contexte** : chaque étape de révision propose la théorie
  de la leçon dont elle vient. Dans la session de révision, la session
  aléatoire, l'entraînement sans fin, la leçon adaptative et « Revoir les
  erreurs », un exercice d'association garde les intitulés de colonnes et
  la sortie vocale de son set au lieu de « Terme / Traduction », et les
  exemples apparaissent comme dans la leçon. Les points d'attention et le
  rapport de révision nomment chaque élément par son texte au lieu d'un
  identifiant interne.
- **En-tête compact** : sur un téléphone, ou clavier ouvert, les leçons
  affichent un en-tête compact ; son bouton Options ouvre le titre et les
  détails de la session. Sur un téléphone étroit, les options de la leçon
  restent dans l'écran. Dans Safari sur iPhone, la page ne reste plus à
  moitié décalée après une réponse tapée et le passage à la suite.
- **Sauvegardes** : une sauvegarde ne contient plus que l'apprenant actuel.
  Une restauration laisse intacts le journal de diagnostic et l'interrupteur
  de diagnostic de l'appareil qui restaure, et la sauvegarde complète sous
  Paramètres > Données > Export de données contient la même chose que
  « Créer une sauvegarde ». Le format de sauvegarde reste en 1.10.0.
- **Leçons et sets** : les leçons dont le titre est dans une écriture non
  latine ne finissent plus dans le même set, et créer une leçon ne remplace
  plus un de tes sets portant le même nom. Tes propres leçons affichent
  « Ta leçon ». Retirer un dépôt de contenu supprime ses leçons
  téléchargées, comme le dit la confirmation. Un lien court vers un set
  tout juste publié l'ouvre dès la première visite.
- **Écrire des leçons avec une IA** : une nouvelle page d'aide donne les
  liens publics à confier à une IA de chat, propose un prompt à copier et
  montre comment vérifier le résultat.

## v2.18.0 - Rétablir une sauvegarde, une révision plus calme

- **Rétablir la sauvegarde** : à la restauration d'une sauvegarde, il y a
  maintenant deux choix. « Fusionner » reste le choix par défaut et ne
  supprime toujours rien. « Rétablir la sauvegarde » ramène ta progression,
  tes propres leçons et tes sets téléchargés à l'état de la sauvegarde et y
  supprime ce qui est plus récent, après une confirmation. Les réglages
  viennent de la sauvegarde quand elle les contient ; le reste, comme le
  statut d'un set donné après la sauvegarde, reste tel quel. La confirmation
  propose d'abord une sauvegarde de l'état actuel. Cela se fait en entier ou
  pas du tout, garde tes clés d'IA et les autres profils, et n'est pas
  proposé pour une sauvegarde qui appartient à un autre profil. Le nombre
  sur le bouton de restauration indique ce que la restauration ajoutera et
  mettra à jour, selon la règle même qu'elle applique, et une restauration
  ramène une leçon que tu as retirée d'un de tes propres sets après la
  sauvegarde.
- **La révision ne compte que ce qu'elle peut proposer** : les éléments dont
  l'exercice ou la leçon a été retiré par une mise à jour de set ne restent
  plus dus indéfiniment, et le tableau de bord, le badge de l'en-tête et le
  rappel ne les comptent plus. Les cartes de révision créées avant que leur
  contenu reçoive un identifiant permanent gardent leur progression. Le
  résumé de la révision ne propose plus un autre tour quand aucune question
  ne peut être formée.
- **Sets partagés** : un set partagé reçoit un lien court par lequel le
  destinataire peut l'ouvrir. En partageant une seule leçon sans jeton
  GitHub, la leçon ne se retrouve plus dans l'adresse que GitHub ouvre ; tu
  télécharges le fichier et tu le colles.
  Si un lien court ne trouve aucun set et qu'une version plus récente de
  l'app est disponible, la page propose d'abord la mise à jour ; ensuite le
  même lien s'ouvre à nouveau.
- **Leçons et sets** : à l'ouverture d'une leçon, la première étape ne se
  décale plus, si bien qu'un toucher tombe sur l'option que tu vois. Un
  appareil qui contient deux versions d'un set lit maintenant la plus
  récente.
- **Réglages honnêtes** : l'interrupteur « Lecture automatique des réponses de
  l'IA » a disparu de Réglages > Voix parce qu'il ne faisait jamais rien. La
  zone Synchronisation indique que l'appairage et la synchronisation sont
  encore en préparation.
- **Sauvegardes** : les sauvegardes faites avec cette version utilisent le
  format 1.10.0. Elle lit toute sauvegarde plus ancienne. Restaure une
  sauvegarde faite avec cette version dans cette version ou une plus récente ;
  une version plus ancienne perd la raison pour laquelle un élément a été
  retiré.

## v2.17.1 - Adresse de contact dans les mentions légales

- **Mentions légales et politique de confidentialité** : elles indiquent
  la bonne adresse de contact, asteri.raptis@gmail.com, dans les huit
  langues de l'aide. La v2.17.0 affichait l'adresse utilisée pour les
  e-mails de GitHub, qui n'est pas prévue pour les demandes.

## v2.17.0 - Ce qui quitte ton appareil, corrections et examens

- **Confidentialité** : la politique de confidentialité a été réécrite et
  est disponible dans les huit langues de l'aide. Elle décrit quand et vers
  où des données quittent ton appareil et, en tant que texte juridique,
  utilise le vouvoiement. Les pages de documentation ne chargent plus rien
  depuis d'autres serveurs que GitHub Pages, où elles sont hébergées, et
  leur recherche n'ajoute plus tes termes de recherche aux adresses des
  résultats. Les images et les vidéos qu'un contenu d'apprentissage ou une
  réponse de l'IA intègre via une adresse web s'affichent sous forme de lien
  et ne se chargent qu'après ton clic, même si elles se trouvent sur
  GitHub ; les images d'exercices qu'un set apporte sous forme de ses
  propres fichiers arrivent, comme jusqu'ici, avec le set. Les liens de
  l'application n'envoient pas de referrer.
- **Lecture à voix haute** : l'application privilégie une voix de ton
  appareil. Une voix en ligne ne lit que s'il n'existe aucune voix sur
  l'appareil pour la langue, si tu en as toi-même choisi une ou si,
  peu après le chargement d'une page, le navigateur n'a pas encore
  signalé ses voix ; il prend alors sa propre voix par défaut, qui peut
  être une voix en ligne. Le X du lecteur vocal arrête la lecture à voix
  haute pour cette leçon.
- **Rapport d'erreur et IA** : les infos d'environnement et l'historique des
  actions ne sont plus cochés d'avance et n'entrent dans le rapport que si
  tu les coches. Les notes des vérifications par IA disent maintenant ce qui
  est envoyé. Une session lancée depuis un chat importé n'envoie son
  ouverture à l'IA qu'une seule fois, et non à chaque rechargement.
- **Corriger les erreurs** : si un passage comportait des erreurs, le résumé
  compact propose « Corriger les erreurs ». « Tes corrections » montre
  ensuite ce qui est corrigé et ce qui reste à corriger, et l'évaluation
  détaillée marque chaque erreur de la même façon. Quand tu atteins le
  résumé, la leçon est terminée, et le résumé affiche le temps de ce
  passage.
- **Examens** : si un set apporte ses propres règles d'évaluation, l'examen
  est noté selon elles. Un examen commencé ne compte que s'il est fait d'une
  seule traite et recommence au lieu d'être repris, et un passage commencé
  dans un autre mode ne continue pas en tant qu'examen. Tu peux changer de
  mode jusqu'à la première réponse.
- **Continuer à apprendre et toucher** : une leçon en pause s'ouvre à
  l'étape que tu as visitée en dernier. Un appui touche ce que tu vois, y
  compris sur iPhone, et un appui sur une case d'association déjà appariée
  la sélectionne au lieu de défaire la paire. Les indications pour installer
  l'application sont des cartes sur le tableau de bord et ne masquent plus
  aucun bouton.
- **Sauvegardes** : si tu importes la sauvegarde d'un autre profil, la
  progression de ce profil arrive dans le profil actif, et la boîte de
  dialogue le signale à l'avance. Les badges et la série sont conservés, et
  les dépôts connectés, les invitations utilisées et les rapports des
  vérifications par IA voyagent avec elle.
- **Sauvegardes de la v2.17** : ne restaure une sauvegarde de cette version
  que dans la v2.17 ou plus récente ; les versions plus anciennes omettent
  les nouvelles parties sans avertissement. Mets à jour l'application de
  bureau avant d'y restaurer une sauvegarde de la version navigateur.
- **Créer et partager des leçons** : enregistrer localement ne demande
  qu'une leçon valide, même avec un seul exercice ; les exigences minimales
  ne s'appliquent qu'au partage. « Enregistrer et partager » ouvre le
  partage pour la leçon enregistrée, et un set qui n'enseigne aucune langue,
  tu le partages sans niveau.
- **Dans ta langue** : les erreurs de la validation des dépôts, les rapports
  Markdown et PDF et le titre dans l'onglet du navigateur s'affichent dans
  la langue de ton interface, et les lecteurs d'écran y lisent la
  comparaison des réponses et les étoiles. Chaque page d'aide existe
  désormais dans les huit langues de l'aide, et l'application et l'aide
  disent uniformément « session » et « série ».

## v2.16.0 - Des erreurs qui disent ce qui s'est passé, un seul jeu de règles pour les leçons

- **Erreurs visibles** : une réponse du tuteur qui échoue affiche un
  message avec « Réessayer » au lieu d'une bulle vide, et une session dont
  l'historique n'a pas pu être chargé le signale au lieu de sembler
  supprimée. Une page qui plante propose un retour et un bouton de
  signalement ; sans connexion, l'application indique « Pas de connexion
  au serveur ».
- **Un seul jeu de règles** : l'éditeur d'exercices, la vérification de
  partage et la validation des dépôts suivent le moteur de contenu. Une
  association a besoin d'une paire complète, et les réponses libres ne
  tiennent compte de la casse que si l'exercice le demande.
- **Application de bureau** : les associations construites à partir de
  cartes affichent leurs paires, les leçons héritent de la paire de
  langues de leur set, et les identifiants de set avec des lettres non
  ASCII sont acceptés.
- **Sauvegardes** : elles contiennent tous les champs enregistrés et se
  restaurent entre l'application de bureau et la version navigateur ; les
  sauvegardes du navigateur ne contiennent jamais ta clé d'API ;
  « Supprimer toutes les données » vide tout.
- **Leçons** : l'écran reste allumé pendant une leçon, changer
  d'application enregistre ta position, et « Recommencer » demande d'abord.
- **Téléphones** : en dessous de 1280 px, le menu compact est utilisé, et
  le tableau de bord, les graphiques de progression et les listes tiennent
  à l'écran.

## v2.15.0 - Exercices plus riches, résumé de leçon compact

- **Exercices paramétriques :** une leçon peut déclarer des variables
  dont les valeurs sont tirées à nouveau à chaque tentative ; les
  réponses numériques sont évaluées avec une tolérance.
- **Trois nouveaux types d'exercices :** Repérage, Parsons et Mise en
  ordre, tous créables dans l'éditeur de leçons.
- **Explications après une réponse** ; quand tu crées une leçon à
  partir d'un texte, l'IA peut les rédiger pour toi.
- **Résumé de leçon compact** (résultat et XP), sauf si tu as
  personnalisé les sections du résumé ; **Évaluation détaillée** ouvre
  le bilan complet.
- **Paramètres réorganisés :** sections étiquetées avec une barre de
  sections dans les onglets Apprentissage et Données ; l'application de
  bureau liste ses extensions installées.
- **Rafraîchir** dans Mon contenu applique d'un coup toutes les mises à
  jour de set disponibles, sauf celles qui toucheraient ta progression ;
  le hub de contenu a son propre onglet Créer.
- Mentions légales et politique de confidentialité en allemand et en
  anglais ; correctifs sur téléphone pour le clavier iOS, les en-têtes
  surchargés et les barres d'onglets des hubs.

## v2.14.0 - Mode jeu et arcade

- **Mode jeu facultatif :** séries de combos, points qui s'envolent,
  points de contrôle, physique des réponses, cœurs et compte à rebours,
  avec son propre jeu de sons.
- **Mini-jeux d'arcade** débloqués avec des XP (Memory d'apprentissage,
  Snake, Morpion, Simon), plus des manches éclair à la fin d'un set.
- Variantes de couleur pour la mascotte ; préréglages d'avatar et
  cadres liés au niveau et aux badges débloqués.
- **Les pages de set** listent leurs leçons avec leur progression,
  quitter une leçon ramène à son set, et un bilan de fin de set
  rassemble toutes les erreurs du set.
- Les paramètres gagnent un onglet **Diagnostic et assistance**.
- Trois nouveaux types d'extension dans l'assistant de création :
  parler et enregistrer, choix audio, tuiles audio.

## v2.13.0 - Convertir les types d'exercices

- **Change le type d'un exercice sur place** dans l'éditeur de leçons ;
  l'historique de révision est conservé tant que le contenu subsiste,
  et l'IA remplit les champs qu'une conversion laisse vides.
- **Modifier en tant que copie** directement sur un set téléchargé ; ta
  copie est marquée comme ta propre modification, et réimporter un set
  conserve l'historique de révision des exercices inchangés.
- Le tour de correction en fin de leçon enregistre de nouveau tes
  réponses, et la lecture à voix haute garde l'écran allumé.

## v2.12.0 - Recommencer un set

- Recommence un set terminé sous forme de **nouveau passage**, pendant
  que ton historique de répétition espacée continue.
- Importe des clés de fournisseur depuis un export Topos `.alk` ;
  **Perplexity** rejoint les fournisseurs d'IA.

## v2.11.0 - Progression stable

- La progression d'apprentissage est ancrée à des **identités
  d'exercice stables**. Une migration locale unique au premier
  démarrage réattribue la progression existante, si bien que les
  corrections de contenu ne rendent plus tes cartes de révision
  orphelines.
- Exercices d'association repensés : l'aide se trouve dans la rangée
  de boutons, le compteur de progression en haut.

## v2.10.0 - Sécurité : uniquement en local par défaut

- **Mise à jour recommandée.** Le lanceur de bureau et le fichier
  compose lient désormais l'application à `127.0.0.1`. Auparavant,
  n'importe qui sur le même réseau pouvait l'ouvrir sans
  authentification, y compris les clés d'IA enregistrées.
- Pour accéder volontairement à l'application depuis un autre appareil,
  définis `ADAPTIVE_LEARNER_BIND_ADDRESS=0.0.0.0` dans `.env`, et
  uniquement dans un réseau de confiance.

## v2.9.0 - Le lanceur se ferme de nouveau

- Le lanceur téléchargé se ferme quand tu fermes sa fenêtre, y compris
  sur les bureaux sans zone de notification (par exemple Ubuntu GNOME).
  L'application continue de tourner dans Docker.
- L'ordre des leçons que tu définis pilote désormais la séquence
  d'apprentissage, et la modification se fait au niveau de chaque
  leçon.

## v2.7.0–v2.8.2 - Le lanceur utilise une image publiée

- Le lanceur de bureau **télécharge une image publiée et vérifiée** au
  lieu de la construire sur ta machine (la v2.7.0 a été taguée, mais
  ses changements n'ont atteint les utilisateurs qu'avec la v2.8.0).
- Un avis de récupération aide les utilisateurs dont la progression de
  révision pour les leçons A1 corrigées de japonais, de coréen et de
  chinois était devenue orpheline ; il propose d'abord une sauvegarde et
  ne s'exécute jamais automatiquement.
- **Correctif de sécurité v2.8.1/v2.8.2 (mise à jour recommandée) :**
  l'image v2.8.0 affichait une page blanche en mode image, et le
  conteneur seul ne démarre plus en mode débogage.

## v2.6.0–v2.6.1 - Nouveau chat de session, leçons tirées de livres

- Le **chat de session** est reconstruit sur assistant-ui.
- **Créer des leçons à partir d'un livre :** téléverse un fichier EPUB,
  TXT, MD ou DOCX, choisis les chapitres et génère une leçon par section
  sélectionnée.
- L'éditeur de dictée accepte le téléversement de fichiers audio ; les
  sets de contenu peuvent être masqués via leur manifeste.
- Lanceur : détection de Docker selon le contexte et interface du
  lanceur traduite.

## v2.5.0 - Création complète d'exercices

- Chaque type d'exercice de base est **modifiable dans l'éditeur de
  leçons**, les exercices peuvent être ajoutés à la main, et le choix
  multiple se crée en mode réponse unique ou réponses multiples.
- Un **assistant de création d'extensions** couvre la catégorisation, la
  correction d'erreurs, la compréhension écrite et le quiz noté ; la
  **dictée audio** rejoint les types d'extension.

## v2.4.0 - Création de leçons améliorée

- Construis une leçon de connaissances à partir d'un **texte de manuel
  collé**, modifie une de tes leçons existantes, regroupe tes leçons en
  un set et téléverse des images de cartes.
- Les exercices à texte libre acceptent **plusieurs réponses** et
  proposent un **second avis de l'IA** sur une réponse fausse.
- L'onglet IA des paramètres mène directement à l'import de clés.

## v2.3.0 - Lecteur de leçons remanié

- Panneau d'options repliable, commande de pause dans le pied de page
  et zone de titre plus fine.
- **Exercices audio où l'on écoute d'abord**.
- Import et export plus robustes des fichiers de leçons et de sets.

## v2.2.0 - Exercices d'extension

- Quatre **types d'exercices d'extension créés par l'IA**, plus le choix
  multiple natif.
- Un **registre fédéré de dépôts de contenu** avec un parcours pour
  enregistrer un dépôt.
- Navigation mobile simplifiée, sans barre d'onglets en bas.

## v2.1.0 - Finitions après le lancement

- Retirer un dépôt de contenu **ne laisse plus de progression fantôme**
  sur le tableau de bord, dans la file de révision ou dans les leçons en
  pause.
- Paramètres réorganisés, correctifs du parcours d'apprentissage, un
  bouton **Demander à l'IA** facile à trouver et une synchronisation du
  contenu plus robuste.

## v2.0.0 - Lancement public

- La première version pour le grand public : gratuite et open source
  (MIT), conçue d'abord pour le hors-ligne, sans compte, avec répétition
  espacée, ta propre clé d'IA, la création et le partage de tes propres
  leçons, et une installation comme PWA.
- Un jalon de lancement, pas une rupture technique : aucun changement
  incompatible par rapport à la v1.99.0.

## v1.99.0 - Renforcement mobile

- **Choix multiple sous forme de boutons de réponse à toucher**, ce qui
  corrige les touches mal interprétées sur iPhone.
- Correctifs propres aux appareils : zoom au focus sur iOS, menu de
  suppression sur iPhone et langue de l'interface mémorisée.
- Filtre de langue du contenu dans Découvrir, sélection multiple dans
  Mon contenu, passage automatique facultatif et exemples résolus
  intégrés.

## v1.97.0–v1.98.0 - Hub de contenu repensé

- **Mon contenu** n'affiche que le contenu téléchargé ; l'import et la
  création ont rejoint l'onglet Importer ; vue en liste ou en grille et
  une barre de recherche et de filtres compacte.
- Barre latérale repliable sur ordinateur et statut par set (actif,
  reporté, terminé) avec suppression.
- Navigation verticale sur ordinateur et liens directs vers un set ;
  texte à trous « Sélectionne toutes les réponses correctes » ; les
  réponses d'examen allongent les intervalles de révision ; export
  `.alk` des clés d'IA chiffré par phrase secrète.
- Traductions espagnole et française relues.

## v1.95.0–v1.96.0 - Modes de leçon

- Joue une leçon ou un set en mode **Entraînement, Examen, Chronométré
  ou Aléatoire**, plus « Entraîner les erreurs » ; le mode examen avec
  retour différé, une vue des résultats, réussite ou échec et un bonus
  d'XP.
- Modes **Inversé et Infini**, codes d'invitation pour partager du
  contenu et transfert des données de la version en ligne vers une
  installation locale.
- Exporter un set vers un dépôt GitHub.

## v1.92.0–v1.94.1 - Renforcement hors ligne et du lanceur

- La PWA installée fonctionne en **mode stockage navigateur** comme
  prévu, avec des correctifs pour le guide d'étude, la prononciation et
  l'identité.
- **Lanceur de bureau :** parcours centré sur Docker avec progression
  visible, ports configurables et une seule fenêtre persistante ; le
  lanceur Windows se construit de nouveau.
- Les boîtes de dialogue de vérification du contenu par IA défilent sur
  ordinateur et indiquent quel fournisseur et quel modèle ont effectué
  la vérification.

## v1.91.0 - Restructuration de la navigation

- **Navigation principale réduite de plus de 12 entrées à 7 entrées
  groupées** (Tableau de bord, Parcours d'apprentissage, Mon contenu,
  Découvrir, Progrès, Paramètres, Aide) sans perte de fonction - chaque
  page reste accessible ([Navigation](user-guide/navigation.md)).
- **Barre d'onglets en bas sur mobile** (Apprendre / Contenu /
  Découvrir / Progrès / Plus) avec un panneau inférieur « Plus ».
- **ProgressHub** (`/progress`) regroupe Aperçu / Statistiques / Mes
  parcours en onglets ; **DiscoverHub** (`/discover`) gagne un onglet
  Importer. Les anciens liens continuent de fonctionner grâce à des
  redirections.
- La bannière de mise à jour de la PWA ne réapparaît plus une fois que
  tu as accepté une mise à jour.

## v1.90.0 - Génération d'exercices par IA + mise à jour automatique

- **Pipeline de génération d'exercices par IA :** générer des exercices
  pour une leçon uniquement théorique, avec contrôle qualité,
  équilibrage des types, régénération avec retour et génération par lot
  pour tout un set
  ([Génération d'exercices par IA](features/ai-exercise-generation.md)).
- **Résolution animée des paires** dans l'exercice d'association.
- **Bouton Tester par fournisseur** dans l'aperçu des fournisseurs
  configurés ([Paramètres](user-guide/settings.md)).
- **Vérification automatique des mises à jour sur ordinateur** via
  l'API GitHub Releases.
- Les réponses de l'IA en session arrivent désormais dans la langue de
  ton interface.

## v1.87.0–v1.88.0 - Découverte de contenu + partage par QR

- **Découverte de contenu (`/discover`) :** un index de recherche sur la
  bibliothèque ; le téléchargement par set a été déplacé ici, séparé de
  ton « Mon contenu » local ([Découvrir](features/discover.md)).
- **Partage de l'application par code QR :** partage l'application via
  un code QR à scanner (copier / télécharger en PNG / partage natif).
- **Constructeur de programme** + rappels d'apprentissage quotidiens.
- **Interfaces en coréen et en indonésien** rejoignent les langues
  disponibles (11 désormais).

## v1.86.0–v1.87.0 - Validation du contenu par IA + sauvegarde `.alb`

- **Validation du contenu par IA :** contrôles qualité sur tout un set
  avec une interface de rapport, rapport mis en cache + export Markdown,
  et un badge « Vérifié par IA »
  ([Vérification du contenu par IA](user-guide/ai-validation.md)).
- **Intégration de médias :** une section de leçon « Approfondir le
  sujet ».
- **Format de sauvegarde ZIP `.alb`**, qui remplace le simple export
  JSON et inclut désormais aussi un instantané du localStorage
  ([Sauvegarde et restauration](features/backup.md)).

## v1.70.0–v1.84.0 - UX, thèmes et TipTap 3

- **Restauration au premier lancement :** une installation vide propose
  « Restaurer depuis une sauvegarde existante » pendant l'intégration.
- **Refonte de la documentation** + aide contextuelle dans
  l'application.
- **Éditeur TipTap migré v2 → v3** (toute la pile `@tiptap/*`).
- **Activation par stratégie de fonctionnalités :** les fonctionnalités
  IA basculent entre actif / désactivé / masqué sans rechargement.
- Nombreux renforcements du contraste en thème sombre et de la mise en
  page mobile.

## v1.69.0 - Liens d'exemple + recommandations de livres

- **Liens d'exemple dans la théorie :** une étape de théorie peut
  porter un lien optionnel « Voir l'exemple ».
- **Recommandations de livres par domaine** dans le navigateur de
  contenu
  ([Recommandations de livres](content-creation/books.md)).
- **Raccourci Entrée aussi dans la reprise des erreurs**
  (« Répéter les erreurs »).
- **Correctif de sauvegarde :** le titre de l'ensemble est
  correctement lu depuis le manifeste lors de la restauration.

## v1.68.0 - Export des résultats + liens retour vers la théorie

- **Exporter le résultat de la leçon :** « Copier le résultat » /
  « Enregistrer comme fichier » (rapport Markdown pour les
  assistants IA).
- **Liens retour vers la théorie :** sauter d'un exercice à la
  théorie correspondante et revenir.
- **Exercice d'association remanié :** paires colorées + badges
  numérotés (sûr pour le daltonisme).
- **Contraste en mode sombre** corrigé à plusieurs endroits.

## v1.67.1 - Restauration de sauvegarde + stabilité du déploiement

- Correctif systématique de la **restauration de sauvegarde**.
- Rechargement automatique en cas de fragment de déploiement
  obsolète.
- Peaufinage du filtre par sujet (masqué à ≤ 1 sujet, le plus
  utilisé en premier).

## v1.65.0 - Évaluation reprenable + raccourci Entrée

- **Évaluation reprenable :** interrompre le test et le reprendre
  plus tard là où tu t'es arrêté.
- **Raccourci Entrée :** Entrée vérifie un exercice répondu et
  passe à la suite (commutable dans Paramètres → Apprentissage).
- Exercices d'association plus clairs + passage sur les jetons de
  design.

## v1.64.0 - Refonte de l'intégration

- **Démarrage rapide avec seulement le nom + le sujet** ; le reste
  prend des valeurs par défaut.
- **Assistant d'intégration** optionnel (une question par écran).
- L'**évaluation est désormais optionnelle**
  ([Intégration](user-guide/onboarding.md)).

## v1.63.0 - Préréglages de thèmes WCAG AA

- **6 thèmes recommandés** (Catppuccin Latte/Mocha, Supabase,
  Graphite, Soft Pop, Amethyst Haze), conformes AA par le calcul
  ([Système de thèmes](developer/themes.md)).
- Audit i18n systématique ; filtre du tableau de bord lié à
  l'utilisateur.

## v1.62.0 - Intégrité des sauvegardes + provenance du build

- Renforcement de la **restauration de sauvegarde** (coercition
  des types de données, ordre des FK).
- À propos affiche de vraies infos de build au lieu de « unknown ».

## v1.61.0 - Conformité des boutons + reprise de leçon

- Conformité des boutons shadcn à l'échelle de l'application.
- **Leçon en pause** reprise à l'étape exacte.
- Validation de contenu inter-dépôts.

---

## Grands axes de la période

- **Plusieurs dépôts de contenu (EXP-023) :** connecter ses
  propres dépôts, en gérer plusieurs, partager par lien/QR,
  niveaux de confiance, dépôts recommandés, évaluations locales
  ([Plusieurs dépôts de contenu](features/content-repos.md)).
- **Sauvegarde comme instantané complet** avec import
  inter-identités
  ([Sauvegarde et restauration](features/backup.md)).

---

## Pages connexes

- [Premiers pas](user-guide/getting-started.md)
- [GitHub Releases](https://github.com/astrapi69/adaptive-learner/releases) - notes complètes
