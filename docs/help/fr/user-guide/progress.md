# Progrès

La page Progrès est la vue détaillée de tes données d'apprentissage -
tout ce que le tableau de bord résume, avec des graphiques et des
tableaux pour aller plus loin.

## Ce que tu vois

Quatre sections, de haut en bas :

1. **Aperçu des tendances** - compréhension moyenne, stress moyen,
   minutes totales, jours de série. Les chiffres que le tableau de bord
   montre dans une tuile compacte deviennent ici des lignes avec leur
   libellé.
2. **Distribution des méthodes** - le même graphique à barres
   horizontales que sur le tableau de bord, avec des info-bulles qui
   montrent le nombre exact de sessions par méthode.
3. **Analyses d'évaluation IA par étape** - elles s'appuient sur les
   lignes StepEvaluation que la route de session produit.
4. **Historique des sessions** - chaque ligne ProgressCommit dans
   l'ordre chronologique, la plus récente en premier.

## Analyses d'évaluation IA par étape

L'architecture à double prompt écrit une ligne `StepEvaluation` par
échange avec l'IA, avec le verdict de l'évaluateur (advance, confidence,
suggested_step, fallback_used, reason). L'agrégateur de suivi les lit et
en tire quatre chiffres qui valent le coup d'œil :

- **Nombre total d'évaluations** - chaque échange avec l'IA en produit
  une. Un projet de longue durée en compte des centaines.
- **Confiance moyenne** - sur toutes les évaluations. Une moyenne basse
  (< 0,5) signifie que l'IA est rarement sûre que tu es prêt à avancer,
  ce qui indique en général que la matière est vraiment difficile pour
  toi. Ce n'est pas grave - c'est une information.
- **Nombre de répétitions** - combien de fois l'évaluateur a choisi de
  te garder à la même étape. Les phases riches en répétitions sont
  normales quand la matière est dense.
- **Nombre de replis** - combien de fois la sortie JSON de l'IA n'a pas
  pu être analysée et a été remplacée par l'avance déterministe de +1.
  Des valeurs élevées (> 10 % des évaluations) laissent penser que l'IA
  a du mal avec le format de sortie JSON ; c'est en général un problème
  de modèle, pas ta faute.

## Temps par étape

Un graphique à barres montre le nombre total de secondes passées à
chaque étape du cycle dans tout le projet. L'agrégateur plafonne les
pauses de plus de 2 heures (tu t'es éloigné de l'écran - ce n'est pas
du vrai temps d'apprentissage), afin qu'une seule session laissée
ouverte la nuit ne domine pas.

L'étape à laquelle tu passes le plus de temps en dit long. Beaucoup de
temps à l'étape 3 (Erreur) signifie que la matière a beaucoup de pièges -
c'est peut-être justement ce que tu cherchais. Beaucoup de temps à
l'étape 1 (Entrée) signifie que la matière est dense et que tu lis
lentement.

## Historique des sessions

Chaque ligne est un ProgressCommit : méthode, note de compréhension,
note de stress, durée en minutes, horodatage committed_at, plus la note
de session en texte enrichi, affichée dans la ligne (TipTap en lecture
seule). La liste peut être triée par date ou par compréhension.

Les notes affichées montrent le gras / l'italique / les listes / les
blocs de code avec coloration syntaxique / les liens - exactement ce qui
a été saisi dans la fenêtre d'évaluation de fin de session. Les anciennes
notes en texte brut sont reprises telles quelles.

## Retenu aux révisions à faire

L'onglet **Statistiques** montre si tu sais encore quelque chose au
moment où sa révision est à faire :

- **Retenu aux révisions à faire** - la part des réponses dues qui
  étaient justes sans indice, par exemple « 18 réponses justes sur 24
  révisions à faire, sans indice ».
- **Réponses retenues par heure d'apprentissage** - les mêmes réponses
  divisées par le temps passé dans les leçons et les révisions. Ce
  chiffre montre ce que ton temps d'apprentissage t'apporte, pas
  seulement combien de temps il a pris.

Chaque réponse à une révision à faire compte, aussi celle qui suit une
erreur. Tant que tu n'as pas répondu à une première révision à faire, la
carte affiche une approximation à partir de tes réponses précédentes, ou
indique qu'il n'y en a pas encore. La note sous le chiffre te dit lequel
des deux tu vois.

## Exports

Trois types d'export sous Paramètres > Données > Sauvegarde et export >
Exporter, tous de forme identique dans les deux modes de stockage :

- **Rapport de progression** - toute la page Progrès dans un document
  Markdown ou PDF.
- **Détail de la session** - la transcription d'une session +
  l'évaluation + les évaluations des étapes.
- **Aperçu du programme** - l'arborescence des sujets + les résumés des
  leçons d'un programme.

Les rapports sont rédigés dans la langue de ton interface, dans chaque
langue que propose l'application.

Le Markdown est généré côté client ; le PDF utilise l'impression en PDF
du navigateur (ouvrir une iframe masquée avec une feuille de style
optimisée pour l'impression, puis `contentWindow.print()`). Aucune
bibliothèque PDF externe, aucun aller-retour vers le backend.

## Filtrer

Une simple barre de filtres te permet de restreindre par :

- **Méthode** - seulement les commits de la méthode déductive (ou d'une
  autre).
- **Période** - les 7 / 30 / 90 derniers jours, ou tout l'historique.

Les filtres s'appliquent aux quatre sections (tendances, distribution,
agrégats des évaluations par étape, historique).

## Rappel sur la protection des données

En mode local, la page Progrès lit IndexedDB et te montre ce que tu as
enregistré dans ce navigateur. En mode serveur, elle lit la base de
données SQLite du backend FastAPI. Dans les deux cas, rien de ce qui se
trouve ici n'est jamais envoyé à un service d'analyse tiers.
