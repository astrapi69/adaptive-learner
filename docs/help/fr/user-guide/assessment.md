# L'évaluation du type d'apprentissage

L'évaluation se compose de 12 questions sur la façon dont tu abordes
d'habitude une nouvelle matière. Chaque question demande 5 à 10 secondes ;
le test entier dure moins de deux minutes.

## Comment ça marche

Chaque question propose 3 à 4 réponses. La plupart des questions sont à
**choix unique** (boutons radio - tu en choisis une). Quelques-unes sont à
**choix multiple** (cases à cocher - tu choisis tout ce qui convient).
L'application t'indique le type de chaque question.

Sur mobile et sur les appareils tactiles, **balaie vers la gauche ou la
droite** pour passer d'une question à l'autre. Les flèches du clavier font
la même chose sur ordinateur. Une indication affichée une seule fois, à la
première question, te le signale.

Derrière chaque réponse se trouve un poids : à quel point ce choix te
rapproche de l'une des six méthodes d'apprentissage (déductive, inductive,
basée sur l'erreur, dialogique, contextuelle, adaptative par IA). Le
calculateur additionne ces poids, les normalise selon le nombre de
questions et en tire un profil à 6 méthodes.

## Les six méthodes en un coup d'œil

| Méthode | Force |
|---|---|
| Déductive | Les règles d'abord, les exemples ensuite - guidée par la théorie |
| Inductive | Les exemples d'abord, puis tu en déduis la règle - guidée par les schémas |
| Basée sur l'erreur | Provoquer des erreurs et en tirer des leçons - guidée par la friction |
| Dialogique | Une conversation sans stress - guidée par l'échange |
| Contextuelle | Des scénarios du monde réel - guidée par la situation |
| Adaptative par IA | L'IA choisit à chaque tour - guidée au niveau méta |

[Les six méthodes en détail](../concept/six-methods.md)

## Ton profil

Après la dernière question, tu vois un **diagramme radar** : six axes, et
le poids de chaque méthode comme point sur son axe. La forme t'apprend
beaucoup :

- **Une pointe nette** qui dépasse largement = une méthode dominante.
  L'application s'appuiera par défaut sur cette méthode.
- **Une forme ronde** = apprenant équilibré. L'application commence avec
  la méthode « déductive » par défaut, mais change plus volontiers de
  méthode entre les sessions.
- **Une forme plate** avec des valeurs basses = tu n'as pas exprimé de
  préférence marquée. Ce n'est pas un problème ; la méthode adaptative par
  IA fonctionne particulièrement bien dans ce cas.

La **méthode dominante** (le poids le plus élevé ; en cas d'égalité,
l'ordre alphabétique décide) est indiquée au-dessus du diagramme. Le
bouton **Lire le résumé**, à côté du résultat, lit le résumé à voix haute
(Web Speech API ; fonctionne dans les navigateurs modernes).

## Questions à choix multiple

Quand une question accepte plusieurs réponses, le poids de chaque choix est
divisé par le nombre de réponses choisies. Deux réponses apportent le même
poids total qu'une seule - tu ne peux donc pas fausser le test en cochant
toujours tout.

## Refaire l'évaluation

Ta façon de voir ton apprentissage évolue avec le temps. La page
d'évaluation reste accessible à tout moment par le lien pour refaire
l'évaluation sur le tableau de bord. Une nouvelle évaluation augmente le
champ `version` de ton profil et remplace les poids précédents ; le
comportement de l'IA change à partir de la session suivante.

## Sauter l'évaluation

Si tu sautes le test, l'application utilise la méthode **déductive** par
défaut et tu auras quand même des sessions utiles. Fais l'évaluation quand
tu es prêt - attendre n'a aucun inconvénient.
