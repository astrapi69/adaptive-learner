# Premiers pas

Adaptive Learner est un compagnon d'apprentissage qui repose sur
un modèle à six méthodes étayé par la recherche. Tu passes un court
test qui détermine quelles méthodes te conviennent, puis tu mènes
des sessions d'apprentissage assistées par IA à travers un cycle en
sept étapes. L'application apprend avec toi et adapte sa façon
d'enseigner.

## Essayer maintenant

Le moyen le plus rapide de découvrir Adaptive Learner est la
version en ligne publique :

[**Ouvrir l'application**](https://astrapi69.github.io/adaptive-learner/){ .md-button .md-button--primary }

Celle-ci fonctionne en **mode local** : dans ton navigateur sont
stockés, entre autres, ta progression, tes statistiques, tes
paramètres et tes clés d'API. D'autres n'en reçoivent des parties
que lorsqu'une fonction en a besoin, par exemple GitHub, lorsque
l'application demande d'elle-même au démarrage s'il y a de nouveaux
contenus. Les appels IA en sont aussi un exemple : ils partent
directement de ton navigateur vers ton fournisseur d'IA, comme
Anthropic, OpenAI ou Google Gemini, avec ta propre clé d'API et
sans passer par un serveur de l'exploitant. La
[politique de confidentialité](../legal/privacy.md) décrit quelles
données vont à qui dans ces cas, y compris ton adresse IP.

## Installer comme application web progressive

Adaptive Learner est installable, et la façon de l'installer dépend de ta
plateforme :

- **Android et ordinateur (Chrome / Edge) :** le navigateur propose
  l'installation, et l'application en fait un bandeau discret **« Ajouter
  à l'écran d'accueil »** que tu peux fermer (il est proposé de nouveau
  après 7 jours si tu le fermes). Tu peux aussi installer l'application
  à tout moment depuis **Paramètres > Général > Installer
  l'application**.
- **iPhone / iPad (Safari) :** iOS ne propose pas l'installation de
  lui-même. Adaptive Learner affiche donc une petite indication :
  touche le bouton **Partager**, puis **« Sur l'écran d'accueil »**.
  L'indication n'apparaît que dans Safari sur iOS et seulement tant que
  l'application n'est pas installée - ensuite, elle ne revient plus.

Dans les deux cas, Adaptive Learner devient une **application autonome**
sur ton téléphone ou ton ordinateur, que tu lances sans onglet de
navigateur. (Quand elle tourne déjà comme application installée, aucune
de ces indications n'apparaît.)

L'application fonctionne hors ligne pour le tableau de bord et les
sessions passées. Les nouvelles sessions IA nécessitent Internet,
car le fournisseur d'IA se trouve en dehors du navigateur.

## Ce dont tu as besoin

- **Un navigateur moderne** (Chrome 100+, Firefox 100+, Safari
  17+, Edge 100+). L'application utilise IndexedDB, les service
  workers et du JavaScript moderne.
- **Facultatif : une clé d'API IA.** Les leçons fonctionnent sans. Tu
  n'as besoin d'une clé que pour les fonctions IA comme la session avec
  le tuteur : Anthropic, OpenAI ou Google Gemini dans la version
  navigateur ; l'application de bureau propose aussi Perplexity. Voir
  [Paramètres](settings.md) pour la configuration de la clé.

## Les cinq premières minutes

1. **Ouvrir l'application** et choisir la langue. Les 11 langues
   d'interface sont entièrement traduites (DE, EL, EN, ES, FR, HI, ID,
   JA, KO, PT, TR).
2. **Intégration : seulement le nom + le sujet.** Le démarrage
   rapide ne demande que ces deux champs, tout le reste prend des
   valeurs par défaut. Ensuite, tu peux choisir « Commencer
   tout de suite » ou configurer de façon plus détaillée ton profil
   dans l'assistant. Voir [Intégration](onboarding.md).
3. **Démarrer la première leçon** - le moyen le plus rapide sans
   clé IA : ouvre le
   [Navigateur de contenu](../features/content-browser.md) sous
   `/content`, choisis un ensemble de leçons et démarre une leçon.
   Tu lis une courte théorie et fais des exercices ; à la fin, tu
   vois ton résultat avec des étoiles. Voir
   [Leçons et révisions](lessons.md). **Conseil :** le meilleur point
   de départ est l'ensemble inclus
   **« Adaptive Learner - App-Tutorial »**, qui t'apprend à utiliser
   l'application directement sous forme de leçons. Voir
   [Tutoriel de l'application](app-tutorial.md).
4. **Optionnel : sessions IA.** Si tu préfères la conversation
   d'apprentissage guidée à six méthodes, dépose une **clé d'API**
   (Paramètres ou `~/.config/adaptive_learner/secrets.yaml`),
   passe le [test de style d'apprentissage](assessment.md)
   optionnel et démarre une [session d'apprentissage](learning-session.md).
5. **Sauvegarder ton résultat.** Depuis le récapitulatif de la
   leçon, ouvre **Évaluation détaillée** pour copier le résultat en
   Markdown ou l'enregistrer comme fichier, et crée une
   [sauvegarde](../features/backup.md) sous **Paramètres > Données**.

## Utilise ta propre clé IA

Adaptive Learner fonctionne selon le principe **bring-your-own-key
(BYOK)** : tu apportes ta propre clé. Quand aucune clé n'est définie, le
tableau de bord affiche la carte **« Activer l'aide IA (optionnel) »** ;
son bouton **« Connecter maintenant »** mène aux paramètres IA. Ajoute une clé pour Claude,
OpenAI ou Gemini pour débloquer les fonctions qui utilisent l'IA (session
avec le tuteur, analyse de chat, génération d'exercices). Tes clés sont
stockées **localement** sur ton appareil.

## Et ensuite

- [Tutoriel de l'application](app-tutorial.md) - t'exercer à utiliser l'application dans l'application (sans clé IA)
- [Leçons et révisions](lessons.md) - le déroulement d'une leçon en détail
- [Navigateur de contenu](../features/content-browser.md) - trouver et filtrer des leçons
- [Plusieurs dépôts de contenu](../features/content-repos.md) - connecter ses propres sources de contenu
- [Sauvegarde et restauration](../features/backup.md)
- [Comprendre ton tableau de bord](dashboard.md) - progression, série, XP, badges
- [FAQ - questions fréquentes](faq.md)
- [L'idée pédagogique derrière l'application](../concept/philosophy.md)
