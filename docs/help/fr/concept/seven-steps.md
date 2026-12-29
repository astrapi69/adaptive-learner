# Le cycle en sept étapes

Chaque session parcourt un cycle d'apprentissage en 7 étapes. Les étapes
viennent de la série d'articles *Von Theorie zur Praxis* et reflètent
l'arc cognitif réel de l'acquisition d'une nouvelle compétence.

## L'arc

| # | Étape | Ce qui se passe sur le plan cognitif |
|---|---|---|
| 1 | Entrée | Rencontrer une nouvelle matière pour la première fois |
| 2 | Tentative | Essayer de l'appliquer |
| 3 | Erreur | Se rendre compte que l'application a échoué |
| 4 | Retour | Comprendre pourquoi l'erreur s'est produite |
| 5 | Adapter | Ajuster ton modèle mental |
| 6 | Répéter | T'exercer avec le modèle ajusté |
| 7 | Intégrer | Relier à un contexte plus large |

## Pourquoi cet ordre

Ce n'est pas seulement pratique - chaque étape dépend de la précédente :

- **Entrée → Tentative** ne va pas de soi. Beaucoup d'apprenants sautent
  la Tentative et passent directement de l'entrée à « j'essaierai plus
  tard ». Ce délai érode le rappel. L'étape 2 impose une application
  immédiate.
- **Tentative → Erreur** est la friction productive. L'erreur est une
  *information*. Une session d'apprentissage qui évite les erreurs en ne
  posant que des questions faciles ne te dit rien de ta compréhension.
- **Erreur → Retour** est l'endroit où l'on apprend le plus en
  profondeur. La même erreur expliquée tout de suite, en référence à ta
  tentative précise, fait mouche ; expliquée une heure plus tard à partir
  d'un manuel, non.
- **Retour → Adapter** se passe à l'intérieur. L'IA ne peut pas voir
  cette étape se produire ; tu la fais dans ta tête. L'étape 5 du prompt
  de l'IA t'invite délibérément à formuler ce que tu as changé dans ta
  démarche.
- **Adapter → Répéter** vérifie l'adaptation. Le nouvel exercice utilise
  le même principe sous une forme légèrement différente, si bien que
  l'adaptation doit se généraliser.
- **Répéter → Intégrer** sort la compétence de la pratique isolée et la
  relie à d'autres choses que tu sais. C'est ce qui rend l'apprentissage
  durable.

## Et si tu sautes une étape

Chaque étape sautée te coûte quelque chose :

- **Sauter Entrée** : tu essaies d'appliquer quelque chose que tu n'as
  jamais vu expliqué. En général, tu as l'impression de te débattre.
- **Sauter Tentative** : tu lis la règle et supposes que tu l'as
  comprise. Des mois plus tard, tu découvres que non.
- **Sauter Erreur** : tu ne produis jamais d'erreur que l'IA puisse
  diagnostiquer. L'apprentissage se réduit à un filet.
- **Sauter Retour** : tu as fait une erreur, mais tu n'as pas assimilé
  l'explication. À la session suivante, tu feras la même erreur.
- **Sauter Adapter** : tu as acquiescé au retour, mais tu n'as pas
  vraiment changé ton modèle mental. La prochaine Tentative le révélera.
- **Sauter Répéter** : tu t'es adapté une fois, mais tu n'as pas vérifié
  que l'adaptation se généralise. La compétence ne se transférera pas à
  une autre forme.
- **Sauter Intégrer** : la compétence reste cloisonnée. Tu sais
  l'utiliser dans les exercices, mais pas dans une situation réelle.

L'évaluateur IA à double prompt observe tes échanges et peut suggérer de
rester à l'étape actuelle quand tu as sauté un temps cognitif. C'est la
raison d'être des suggestions « rester » - ce n'est pas l'IA qui est
agaçante.

## Comment l'IA décide

Après chaque message `user` et la réponse de l'IA, un second appel IA
part avec ce prompt système (paraphrasé) :

> Lis l'échange. L'apprenant a-t-il terminé l'étape actuelle du cycle ?
> Émets du JSON : `{advance, confidence, reason,
> suggested_step}`.

Le schéma impose un seul objet JSON ; si l'IA renvoie un texte illisible,
un repli déterministe de +1 s'applique (plafonné à l'étape 7).

`suggested_step` peut valoir :

- `current + 1` - avance normale (le cas le plus fréquent).
- `current` - rester ; l'apprenant a besoin de plus de temps ici.
- Un saut en avant (p. ex. 1 → 3) - l'apprenant a déjà saisi l'entrée.
- Un pas en arrière (p. ex. 4 → 2) - l'apprenant est perdu et doit
  réessayer.

La route n'applique la suggestion que si `confidence >= 0.7` (la valeur
par défaut de `step_evaluation.confidence_threshold` dans session.yaml).
Les verdicts de repli appliquent toujours l'avance de +1.

## Pourquoi deux prompts au lieu d'un

Le même appel IA pourrait produire à la fois la réponse d'apprentissage
ET le verdict sur l'étape. Nous ne le faisons pas, parce que :

1. **Séparation des responsabilités** - le prompt d'apprentissage est
   composé par paire (méthode, étape). Le prompt de l'évaluateur connaît
   la méthode, mais pas l'étape.
2. **Budgets de tokens** - 1024 tokens sont utiles à la réponse
   d'apprentissage ; le verdict n'en demande que 256.
3. **Robustesse de l'analyse JSON** - demander à l'IA de produire de la
   prose ET une queue JSON dans une seule réponse est fragile. Nous
   demandons deux fois et analysons proprement.
4. **Rejouabilité** - quand quelque chose tourne mal, les deux réponses
   sont journalisées séparément et nous pouvons les auditer.

Le coût est de deux appels API par échange. Aux tarifs des modèles bon
marché (claude-haiku, gpt-4o-mini, gemini-flash), cela fait une fraction
de centime par échange.

## Indicateur de progression du cycle

La page Session affiche une bande de 7 cercles en haut. Plein = terminé ;
le cercle de l'étape actuelle prend la couleur d'accent du projet et
pulse légèrement pendant que l'IA réfléchit. Lors des changements d'étape
(en avant ou en arrière), la bande s'anime pour que le cycle paraisse
vivant.

Sur mobile (≤768px), la bande devient une seule rangée horizontale de
petits cercles pour gagner de la hauteur. Balayer la bande ouvre une
superposition informative qui décrit l'étape précédente ou suivante du
cycle.

## Boucle automatique et transitions de sujet

> Dans la version navigateur, la session reste à l'étape 7 : l'auto-boucle ne fonctionne que dans l'application de bureau. La page de la session l'indique lorsque tu atteins l'étape 7.

L'étape 7 n'est plus une impasse. Une fois que l'évaluateur d'étape t'a
fait passer à l'étape 7 avec `advance=true`, un troisième appel IA -
l'évaluateur de transition de sujet - juge si le sujet est intégré et
s'il faut commencer un nouveau cycle.

```
       step 1..7 (normal cycle)
                ↓
         step 7 reached
                ↓
   topic-transition AI call:
       integrated?  continue_recommended?
                ↓                    ↓
              yes ∧ yes            else
                ↓                    ↓
   cycle_step ← 1                cycle_step stays at 7
   cycle_count += 1              (session ready to end)
   cycle_topics ← [..., summary]
   new subtopic picked
```

Le plafond strict `max_cycles=5` par session empêche les boucles sans
fin. Un repli déterministe conserve le plafonnement à l'étape 7 en cas
d'échec de l'IA ou de l'analyse.

Le chat affiche les transitions de cycle dans l'historique de la session
comme des cartes « Cycle N » à bordure pointillée. La fenêtre
d'évaluation résume le parcours sur plusieurs cycles quand
`cycle_count > 1`.

## Évaluation parallèle à la frontière du cycle

À la transition de l'étape 6 → 7, l'évaluateur d'étape et l'évaluateur de
transition de sujet partent en même temps via `asyncio.gather`
(`async_evaluation: true` dans `session.yaml`). Cela économise ~T₂ de
latence à la frontière du cycle.

La réponse au message porte un bloc `timings` avec
`learning_ms` / `evaluation_ms` / `topic_transition_ms` /
`total_ms` / `parallel_saved_ms`.
