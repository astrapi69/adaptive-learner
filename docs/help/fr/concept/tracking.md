# Suivi : Git pour l'apprentissage

La plupart des applications d'apprentissage suivent un « pourcentage
terminé » ou des « jours de série ». Ces chiffres sont faciles à
calculer, mais ne disent presque rien de ta façon réelle d'apprendre.
AdaptiveLearner emprunte plutôt le modèle mental de Git.

## L'analogie avec Git

| Git | Apprentissage |
|---|---|
| Commit | L'instantané d'une session (méthode, notes, durée) |
| Diff | L'écart avec la session précédente sur le même sujet |
| Branche | Un changement de méthode (déductive → dialogique) |
| Log | L'historique chronologique complet des commits |
| Blame | Quelle session a introduit un schéma précis |
| Bisect | Trouver la session où la compréhension a cessé de progresser |

Nous n'utilisons pas Git au sens littéral. Nous utilisons sa discipline :
un état versionné, récupérable et comparable. Les sessions sont durables ;
elles ne disparaissent pas quand tu fermes l'onglet. Tu peux revenir en
arrière, comparer et repérer des schémas.

## Ce qui est commité

Chaque session qui se termine par une évaluation produit une ligne
`ProgressCommit` :

| Colonne | Ce qu'elle retient |
|---|---|
| method | Laquelle des six méthodes cette session a utilisée |
| understanding | Ta note de 1 à 5, ramenée à 0.0-1.0 |
| stress | Même conversion |
| error_rate | 0.0-1.0 (actuellement toujours 0.0 ; réservé à une future part d'erreurs par étape) |
| duration_minutes | Temps écoulé entre started_at et ended_at |
| committed_at | Quand le commit a été écrit |
| project_id | Quel projet d'apprentissage |
| session_id | Quelle session |

C'est tout. Une poignée d'octets par session.

## Ce que tu peux en faire

### Courbes de tendance

La chronologie de progression du tableau de bord trace tes 5 dernières
notes de compréhension et de stress. Cinq points suffisent pour voir une
direction :

- Les deux montent : les progrès et la confiance augmentent. Continue.
- La compréhension monte, le stress monte : tu te dépasses. C'est bien,
  mais tenable seulement un certain temps.
- La compréhension stagne, le stress monte : stagnation. C'est ici que
  se déclenche l'heuristique de changement de méthode.
- La compréhension baisse : quelque chose a changé. Le sujet est devenu
  plus difficile ? La méthode ne convient plus ? Il est temps de regarder
  l'historique.

### Distribution des méthodes

Quelles méthodes as-tu réellement utilisées ? Beaucoup d'apprenants
découvrent qu'ils reviennent toujours à la même méthode (souvent la
déductive) et n'essaient jamais les autres. Le graphique à barres du
tableau de bord est un miroir - pas une compétition.

### Série

Les jours calendaires consécutifs avec au moins une session. Elle repart
à zéro dès qu'un jour passe sans session. Elle est volontairement
discrète. L'autre côté du graphique est plus important.

### Agrégats des évaluations d'étape

L'évaluateur à double prompt écrit une ligne `StepEvaluation` par échange
avec l'IA. L'agrégateur de suivi en tire :

- **Confiance moyenne** - à quel point l'IA est sûre, en moyenne, que tu
  es prêt à avancer. Une valeur basse (< 0.5) signifie que la matière est
  vraiment difficile pour toi. C'est une information, pas un verdict.
- **Nombre de répétitions** - combien de fois l'évaluateur a dit « reste
  ici ». Les phases riches en répétitions sont normales quand le sujet
  est dense.
- **Temps par étape** - le nombre total de secondes réelles que tu as
  passées à chaque étape dans tout le projet (plafonné pour exclure les
  pauses de plus de 2 h). L'étape qui prend le plus de temps est celle où
  se fait le travail cognitif pour toi.

La page Progrès affiche tout cela sous forme de graphiques à barres.

## Ce que nous ne suivons pas

Volontairement :

- **Aucune mesure d'engagement** - pas de culpabilité à coups de
  « minutes par jour », pas de notifications, pas de rappels quotidiens
  tant que tu ne les actives pas. Adaptive Learner ne se bat pas pour ton
  attention.
- **Aucune comparaison avec d'autres utilisateurs** - tu es seul avec tes
  données (mode local) ou seul avec le backend (mode serveur). Pas de
  classements, pas de comparaison entre pairs.
- **Pas de « leçons terminées »** - il n'y a pas de programme fixe à
  terminer. Tu choisis ton propre sujet.
- **Pas de « pourcentage de maîtrise »** - que voudrait seulement dire
  100 % pour un sujet d'apprentissage ? La maîtrise est une attitude, pas
  une ligne d'arrivée.

## La couche de ludification

Par-dessus ce socle où un ProgressCommit joue le rôle d'un commit Git,
trois couches de motivation sont livrées :

- **XP + niveaux** - 50 XP de base par session terminée, plus +10 par
  cycle terminé, +25 par étape 7 du cycle atteinte, +50 de bonus pour la
  première utilisation d'une méthode, le tout multiplié par le
  multiplicateur de série (jusqu'à 2.75× pour une série de 7 jours). Les
  niveaux suivent `threshold(n) = 50 * n * (n - 1)` ; les niveaux 1 à 5
  se situent à 0 / 100 / 300 / 600 / 1000 XP.
- **Des badges** dans 5 catégories (getting_started, consistency,
  method_explorer, depth, polyglot), chargés depuis `badges.yaml` au
  premier démarrage. Les conditions sont évaluées après chaque session.
- **Carte de chaleur de la série** - 365 jours, dans le style de GitHub,
  en colonnes hebdomadaires. Gels : 1 pour 7 jours de série, 3 en réserve
  au maximum ; un gel met la série en pause au lieu de la remettre à
  zéro. L'option de mode week-end ignore les trous du samedi et du
  dimanche.

La ludification est **facultative** : le **mode jeu** (Paramètres >
Apprentissage) est désactivé par défaut, et l'évaluation comme la
progression sont les mêmes sans lui. Les analyses des évaluations d'étape
et l'historique de commits à la manière de Git restent l'analyse qui
compte.

## Confidentialité

En mode local, les données se trouvent dans IndexedDB sur ton appareil.
Lis-les avec les outils de développement du navigateur ou exporte-les
pour les sauvegarder. Personne d'autre ne peut les voir, sauf à avoir
accès à ce profil de navigateur.

En mode serveur, les données se trouvent dans SQLite sur la machine du
backend. À part les clés API chiffrées, aucune de ces lignes n'est
sensible au sens habituel - ce ne sont que des noms de méthodes, des
notes entières et des horodatages. Mais elles sont *à toi*. Adaptive
Learner n'en envoie rien à un service tiers d'analyse ou de télémétrie.

## Pourquoi c'est important pour apprendre

Dans la plupart des applications, les compteurs de série sont addictifs
mais superficiels. Une série de 90 jours sur Duolingo ne t'apprend rien
sur *ce que* tu as appris. Le modèle de Git te donne des schémas :

- « Je suis passé de la méthode déductive à la dialogique le 10 mai, et
  ma courbe de compréhension a bondi cette semaine-là. »
- « J'ai passé 40 % de mon temps à l'étape 3 (Erreur). Le sujet a plus de
  pièges que je ne le pensais. »
- « Je n'ai pas fait de session contextuelle depuis trois semaines ; la
  carte de pratique espacée a raison de me relancer. »

Ce sont les questions que se pose un apprenant sérieux. Adaptive Learner
te donne le socle pour les poser ; la couche de ludification est le sucre
par-dessus.
