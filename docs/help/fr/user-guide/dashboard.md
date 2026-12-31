# Le tableau de bord

Le tableau de bord est ton point de départ. Il se compose de trois
onglets :

- **Aperçu** - où tu t'es arrêté et ce que tu peux faire ensuite.
- **Activité** - ton historique d'apprentissage et tes analyses.
- **Missions** - les missions du jour et tes badges.

Aperçu est l'onglet par défaut. L'onglet actif fait partie de
l'adresse (`?tab=activity`, `?tab=missions`) : un marque-page ou un
rechargement rouvre donc le même onglet. Sous les onglets se trouve la
zone **Actions rapides**, qui reste visible sur chaque onglet.

## Aperçu

L'onglet Aperçu répond à la question « où en étais-je, et que faire
maintenant ? ». Les cartes qui n'ont rien à montrer restent masquées :
au début, la page est donc courte.

- **Continuer l'apprentissage** - jusqu'à trois ensembles sur lesquels
  tu as travaillé récemment, le plus récent en premier. Chaque ligne
  propose une seule action : reprendre une leçon à l'étape où tu t'es
  arrêté, ouvrir la leçon suivante après une leçon terminée, ou ouvrir
  des cartes de révision à faire. Un ensemble entièrement terminé est
  marqué comme tel et se place sous les lignes où il reste quelque
  chose à faire. Sans activité récente, la carte affiche un court
  message.
- **Activer l'aide IA (optionnel)** - une invitation à connecter ton
  propre fournisseur d'IA. Elle n'apparaît que tant qu'aucune clé API
  n'est configurée, et **Plus tard** la masque définitivement.
- **À réviser** - le nombre d'éléments à réviser et combien d'entre
  eux sont en retard, avec **Ouvrir la session de révision** et
  **Révision rapide**. Masqué quand il n'y a rien à réviser.
- **XP et Niveau** - ton niveau, ton total d'XP et une barre de
  progression jusqu'au niveau suivant. Avant tes premiers XP, la carte
  t'invite à terminer une session.
- **Série** - ta série actuelle, ta plus longue série et les gels dont
  tu disposes.
- **Arcade** - l'entrée de l'arcade, avec ton solde de tickets. La
  carte dépend du mode jeu : si le mode jeu est désactivé, elle
  n'apparaît pas ; si le mode jeu est activé mais que l'interrupteur
  de l'arcade est désactivé, elle explique quel interrupteur est
  désactivé et renvoie aux paramètres.
- **Continuer à apprendre** (leçons en pause) - les leçons que tu as
  mises en pause, la plus récente en premier. Quand tu en ouvres une,
  l'application demande si tu veux reprendre ou recommencer ; un examen
  commencé repart du début, et l'application te dit pourquoi. Masqué
  quand aucune leçon n'est en pause.
- **Points d'attention** - une analyse des erreurs que tu as faites
  dans les leçons : tes points difficiles, le nombre d'erreurs, la
  progression de la maîtrise et **Démarrer une leçon adaptative**.
  Masqué quand il n'y a aucune erreur à analyser.
- **Tes favoris** - les dernières leçons que tu as ajoutées à tes
  favoris. Clique sur l'une d'elles pour l'ouvrir, ou retire-la des
  favoris avec le X. Sans favori, la carte t'indique de toucher
  l'étoile d'une leçon.

## Activité

L'onglet Activité réunit ton historique et les graphiques d'analyse.

- **À réviser** - la même carte de révision que dans l'onglet Aperçu.
- **Série** - une bande d'activité sur sept jours avec la tendance par
  rapport à la semaine précédente, suivie de la carte d'activité : une
  année de jours en colonnes hebdomadaires du lundi au dimanche,
  colorés selon le nombre de sessions du jour. La carte s'ouvre sur la
  semaine en cours.
- **Profil d'apprentissage** - le diagramme radar de ton profil à six
  méthodes issu de l'évaluation, avec une ligne qui nomme ta méthode la
  plus forte. Sans évaluation terminée, la carte propose **Continuer le
  profil d'apprentissage** (si tu l'as interrompue) ou **Créer le
  profil d'apprentissage**.
- **Sessions** - des tuiles pour les sessions, les minutes, la série
  actuelle, la compréhension moyenne et le stress moyen.
- **Progrès** - un graphique à deux courbes avec tes notes de
  **compréhension** et de **stress** pour tes sessions les plus
  récentes, la plus ancienne à gauche.
- **Distribution des méthodes** - une barre par méthode avec le nombre
  et la part des sessions qui l'ont utilisée, la méthode la plus
  utilisée en premier.
- **Recommandations d'outils** - des outils externes adaptés à ton
  profil, chacun avec un court « pourquoi » dans la langue de ton
  interface.
- **Pratique espacée** - des cartes « à faire ensuite » par méthode,
  selon le temps écoulé depuis ta dernière pratique (première pratique,
  rafraîchissement, révision, pratique, entretien). Ignorer une carte
  la masque pour le reste de la journée.
- **Sessions récentes** - tes dernières sessions avec méthode,
  compréhension, stress et durée. Un clic sur une ligne ouvre la page
  Progrès.
- **Dépôt d'apprentissage** - un lien vers l'instantané versionné de la
  progression, des notes et de la feuille de route de ce projet.

Ce qu'il faut regarder dans le graphique de progrès : une courbe de
compréhension qui monte est ce que tu veux voir. Une compréhension qui
stagne alors que le stress augmente est le signal que surveille
l'heuristique de changement de méthode ; elle te suggère alors de
changer de méthode.

## Missions

- **Missions du jour** - les missions quotidiennes avec leur
  progression et leur récompense en XP. De nouvelles missions arrivent
  chaque jour. Tu peux désactiver les missions et régler leur nombre et
  leur répartition par difficulté sous Paramètres > Apprentissage ;
  quand les missions sont désactivées, la carte n'apparaît pas.
- **Badges** - combien de badges tu as gagnés, les plus récents et une
  indication sur le prochain badge. **Voir tous les badges** ouvre la
  galerie complète. Les badges sont regroupés dans les catégories
  Premiers Pas, Régularité, Explorateur de Méthodes, Profondeur et
  Polyglotte ; les badges gagnés sont en couleur, les autres restent
  gris.

## XP, niveau et série

- **Niveaux** - ils suivent une courbe croissante :
  `threshold(n) = 50 * n * (n - 1)`. Les niveaux 1 à 5 commencent donc
  à 0 / 100 / 300 / 600 / 1000 XP.
- **XP de session** - 50 XP de base par session terminée, plus un bonus
  pour chaque cycle terminé et un bonus la première fois que tu
  termines une session avec une méthode. Un multiplicateur de série
  quotidien ajoute 25 % par jour de série, plafonné à 7 jours (2,75x).
- **Gels de série** - tu gagnes un gel par tranche de 7 jours de série
  et tu peux en garder jusqu'à 3. Un gel met ta série en pause un jour
  manqué au lieu de la remettre à zéro.
- **Mode week-end** - quand le mode week-end est activé (Paramètres >
  Apprentissage), les samedis et les dimanches n'interrompent pas ta
  série.

## Actions rapides

Sous les onglets, sur chaque onglet :

- **Démarrer une nouvelle session** - ouvre la page Session. Le bouton
  montre la méthode de ton profil d'apprentissage avec laquelle la
  session commence. Sans clé IA en mode navigateur, le bouton est
  désactivé.
- **Exercice de prononciation** - seulement pour les projets avec une
  matière du domaine des langues.
- **Créer une leçon** - ouvre la création de leçons dans la zone de
  contenu.
- **Parcours d'apprentissage** - ouvre ton parcours d'apprentissage.
