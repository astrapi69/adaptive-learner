# Philosophie

> La meilleure méthode d'apprentissage est de ne pas en avoir de fixe.

C'est la thèse au cœur d'AdaptiveLearner. La plupart des « applications
d'apprentissage » choisissent une seule approche - cartes mémoire, cours
en vidéo, séries ludifiées - et supposent que tout le monde apprend de la
même façon. Ce n'est pas le cas.

## Pourquoi une seule méthode ne suffit pas

Des sujets différents appellent des méthodes différentes. Même le *même*
sujet, à *différents stades de maîtrise*, appelle des méthodes
différentes :

- Tu n'abordes pas une nouvelle règle de grammaire comme tu peaufines ton
  accent.
- Tu ne révises pas pour un examen décisif comme tu explores un sujet par
  curiosité.
- Tu ne te relèves pas d'un revers comme tu entretiens une série.

Un apprenant qui passe avec aisance d'une méthode à l'autre apprend plus
vite, retient plus longtemps et s'épuise moins. Le but d'AdaptiveLearner
n'est pas de trouver ta Seule Vraie Méthode - c'est de rendre le
changement de méthode facile, naturel et pédagogiquement justifié.

## Les six méthodes

Nous avons choisi six méthodes qui couvrent les grands axes de la façon
dont les humains apprennent réellement :

| Méthode | Posture de base |
|---|---|
| Déductive | La théorie d'abord - les règles, puis les exemples |
| Inductive | Les exemples d'abord - tirer les règles des schémas |
| Basée sur l'erreur | Provoquer des erreurs, en tirer des leçons |
| Dialogique | Échange en forme de conversation, peu de pression |
| Contextuelle | Situations réelles, pratique en contexte |
| Adaptative par IA | Laisser l'IA choisir à chaque tour |

Les cinq premières sont des classiques de la pédagogie. La sixième
reconnaît honnêtement que l'IA peut faire quelque chose dont les humains
n'étaient pas capables : choisir une méthode *pour chaque échange*, en
fonction de ce que l'apprenant vient de faire.

[Les méthodes en détail](six-methods.md)

## Le cycle en sept étapes

Chaque session parcourt un cycle d'apprentissage en 7 étapes : Entrée,
Tentative, Erreur, Retour, Adapter, Répéter, Intégrer. L'essentiel de
l'apprentissage se passe entre Erreur et Retour (étapes 3-4) - c'est là
que se fait le véritable travail cognitif. Les autres étapes existent
pour donner aux erreurs une surface où s'appuyer et un endroit où
atterrir.

Le cycle n'est pas un tapis roulant. Les étapes se répètent, se sautent
ou reculent selon que tu as vraiment saisi la matière ou non.
L'architecture IA à double prompt (voir
[Le cycle en sept étapes](seven-steps.md)) en décide à chaque échange.

## Git pour l'apprentissage

Nous empruntons le modèle mental de Git pour suivre les progrès :

- **Commit** = l'instantané d'une session (méthode, notes, durée).
- **Diff** = l'écart avec la dernière session sur le même sujet.
- **Branche** = un changement de méthode (tu es passé de la déductive à
  la dialogique à la session 7).
- **Historique** = ta trace d'apprentissage complète, interrogeable et
  visualisable.

Nous n'utilisons pas Git au sens littéral ; nous utilisons sa
discipline : un état versionné, récupérable et comparable. ChatGPT oublie
ta conversation dès que tu fermes l'onglet. AdaptiveLearner garde un
instantané structuré de chaque session, pour que des tendances se
dessinent sur des semaines et des mois.

[Suivi](tracking.md)

## Les trois piliers

Trois catégories d'outils externes accompagnent les sessions
d'AdaptiveLearner - nous n'essayons pas de les réinventer :

1. **Répétition espacée** (Anki) - pour retenir à long terme les règles
   et les corrections d'erreurs.
2. **Rappel actif** (NotebookLM) - pour construire des connaissances à
   partir de tes propres sources.
3. **Prompts IA adaptatifs** (Claude / ChatGPT / Gemini) - pour des
   explications ponctuelles et des questions libres.

La carte Recommandations d'outils du tableau de bord classe ces cinq
outils (avec Excalidraw + Obsidian) selon ton profil : tu vois ainsi sur
lequel t'appuyer pour ta façon d'apprendre actuelle.

[Outils](tools.md)

## Pourquoi c'est important

La série d'articles Medium *Von Theorie zur Praxis* en est le fondement
intellectuel. AdaptiveLearner en est la traduction technique : un outil
qui transforme les arguments des articles en pratique quotidienne. Les
articles expliquent POURQUOI six méthodes, POURQUOI sept étapes, POURQUOI
un changement adaptatif. Cette application te donne un endroit où
vraiment le faire.

La lecture des articles n'est pas nécessaire pour utiliser l'application.
Mais si tu veux comprendre pourquoi nous l'avons construite ainsi, c'est
la source. Les liens se trouvent dans le README.
