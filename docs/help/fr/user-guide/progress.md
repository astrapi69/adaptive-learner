# Progrès

La page Progrès est la vue détaillée de tes données d'apprentissage,
répartie sur trois onglets :

- **Aperçu** - tes sessions avec l'IA : des graphiques et l'historique
  des sessions.
- **Statistiques** - tes leçons et tes révisions : temps, précision,
  points faibles.
- **Mes parcours** - tes programmes, voir [Programme](curriculum.md).

## Aperçu : tes sessions

Cet onglet montre les sessions d'apprentissage avec l'IA, pas les leçons.
Tant que tu n'as pas terminé de session, ses sections sont vides.

1. **Compréhension et stress au fil du temps** - une courbe des deux
   notes que tu donnes à la fin de chaque session.
2. **Distribution des méthodes** - un graphique à barres avec le nombre
   de sessions par méthode.
3. **Analyses d'évaluation IA par étape** - voir la section suivante.
4. **Historique des sessions** - une ligne par session terminée, la plus
   récente en premier : date, méthode, compréhension, stress et durée. Ta
   note de session figure sous la ligne, avec la mise en forme que tu lui
   as donnée.

En dessous, **Matériel d'étude (prêt pour NotebookLM)** tire de tes
sessions des questions d'étude et un guide d'étude, et les met en paquet
pour NotebookLM.

### Analyses d'évaluation IA par étape

Pendant une session, l'IA juge après tes réponses si tu es prêt pour
l'étape suivante. Cette section en fait le résumé :

- **Confiance IA moyenne** - à quel point l'IA était sûre de son
  jugement.
- **Fois où l'IA a dit 'pas encore'** - combien de fois tu es resté à la
  même étape. C'est normal quand la matière est dense.
- **Progressions d'étape** - combien de fois tu as avancé.
- **Retours en arrière** - combien de fois l'IA t'a ramené d'une étape en
  arrière. N'apparaît que si c'est arrivé.
- **Plus de temps sur** - l'étape à laquelle tu as passé le plus de
  temps. Beaucoup de temps à l'étape 3 (Erreur) peut signifier que la
  matière a beaucoup de pièges ; beaucoup de temps à l'étape 1 (Entrée),
  que tu lis lentement une matière dense.

## Statistiques : tes leçons et tes révisions

En haut se trouvent **Temps d'apprentissage**, **Leçons terminées**,
**Précision moyenne** et **Série actuelle**. En dessous :

- **Retenu aux révisions à faire** - voir la section suivante.
- **Points à améliorer** - ce que tu rates le plus souvent, avec ta
  dernière réponse. **S'entraîner** ouvre une révision de cet ensemble.
- **Activité (90 derniers jours)** - combien de leçons tu as terminées
  chaque jour.
- **Progression par paire de langues** - quelle part de tes ensembles
  téléchargés tu as terminée, par paire de langues et par niveau.

### Retenu aux révisions à faire

Cette carte montre si tu sais encore quelque chose au moment où sa
révision est à faire :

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

- **Rapport de progression (parcours complet)** - ton profil de méthodes,
  tes projets avec leurs moyennes, la répartition et les changements de
  méthode, ainsi que les sessions récentes, en Markdown ou en PDF.
- **Détail de la session** - la transcription d'une session +
  l'évaluation + les évaluations des étapes.
- **Aperçu du programme** - l'arborescence des sujets + les résumés des
  leçons d'un programme.

Les rapports sont rédigés dans la langue de ton interface, dans chaque
langue que propose l'application.

Le PDF ouvre la boîte de dialogue d'impression de ton navigateur ;
choisis-y « Enregistrer au format PDF ».

## Rappel sur la protection des données

En mode local, la page Progrès lit IndexedDB et te montre ce que tu as
enregistré dans ce navigateur. En mode serveur, elle lit la base de
données SQLite du backend FastAPI. Dans les deux cas, rien de ce qui se
trouve ici n'est jamais envoyé à un service d'analyse tiers.
