# Outils : les trois piliers

AdaptiveLearner n'essaie pas d'être ton seul outil d'apprentissage. Il
essaie d'être le chef d'orchestre qui t'oriente vers le bon outil externe
pour ce que tu fais en ce moment. Cinq outils figurent au catalogue,
répartis sur trois piliers.

## Les trois piliers

### 1. Répétition espacée

Les sciences cognitives ont tranché : la révision espacée bat la révision
massée pour la mémorisation à long terme. L'intervalle entre les
révisions compte ; des outils comme Anki en font une discipline.

**Outil recommandé** : [Anki](https://apps.ankiweb.net/). Gratuit sur
ordinateur, payant sur iOS, son algorithme de planification est bien
réglé et c'est le standard de fait. La plupart des autres applications du
domaine copient les intervalles d'Anki.

**À utiliser pour** : tout ce qu'il faut retenir à long terme.
Vocabulaire, formules, noms propres, recettes de correction d'erreurs.
Les sessions d'AdaptiveLearner sont excellentes pour comprendre ; Anki
est excellent pour ne pas oublier.

Dans le profil Adaptive Learner, « deductive » et « error_based » pèsent
le plus en faveur d'Anki, car ces deux méthodes produisent de la matière
qui mérite des cartes.

### 2. Rappel actif à partir de tes propres sources

Le deuxième pilier consiste à construire des connaissances à partir de
documents que tu fournis. Les outils modernes te permettent de charger
des PDF, des notes et des transcriptions, puis de t'interroger ou de
poser des questions ancrées dans ce corpus précis.

**Outil recommandé** : [NotebookLM](https://notebooklm.google.com/).
L'outil de Google qui transforme tes sources en un graphe de
connaissances interactif. Meilleur que ChatGPT pour cet usage, parce que
les réponses de l'IA sont ancrées dans les documents que tu as fournis.

**Également utiles** :
[Excalidraw](https://excalidraw.com/) pour esquisser la structure de tes
connaissances,
[Obsidian](https://obsidian.md/) pour des graphes de connaissances en
notes liées qui grandissent au fil des mois.

**À utiliser pour** : l'apprentissage propre à un domaine, quand tu as
déjà de la matière (articles de recherche, documents internes, supports
de cours) et que tu veux en extraire la structure des connaissances.

### 3. Prompts IA adaptatifs

Le troisième pilier est l'accès direct à l'IA pour des questions
ponctuelles qui n'entrent pas dans les deux autres piliers. Parfois, il
te faut juste une explication. Parfois, tu veux faire un remue-méninges.

**Outil recommandé** :
[Claude](https://claude.ai/),
[ChatGPT](https://chat.openai.com/) ou
[Gemini](https://gemini.google.com/). AdaptiveLearner utilise les mêmes
API en interne ; tu peux aussi leur parler directement dans leurs
interfaces web, pour une exploration moins structurée.

**À utiliser pour** : les questions ouvertes, le remue-méninges,
« explique ce paragraphe », « donne-moi trois façons différentes de poser
ce problème ». Le chat non structuré brille pour la pensée divergente ;
les sessions d'AdaptiveLearner brillent pour la pratique convergente et
ciblée.

## Comment AdaptiveLearner classe les outils

La carte Recommandations d'outils du tableau de bord fait un calcul
simple :

```
score(tool) = sum(profile_weight[k] for k in tool.weight_keys)
```

Chaque outil déclare le ou les deux axes de méthode qu'il sert le mieux :

| Outil | Clés de poids | Pourquoi |
|---|---|---|
| Anki | deductive, error_based | Les cartes encodent règles + corrections |
| NotebookLM | inductive, contextual | Exemples + matière en situation |
| Prompt IA adaptatif | ai_adaptive, dialogic | Conversation adaptative |
| Excalidraw | contextual, inductive | Structure visuelle à partir d'exemples |
| Obsidian | deductive, inductive | Théorie + exemples dans un seul graphe |

Les poids de profil issus de ton évaluation sont additionnés sur les
weight_keys de chaque outil, et le tableau de bord affiche la liste
classée. Le classement est mis à jour chaque fois que ton profil change
(quand tu refais l'évaluation).

## Recommandations espacées

Une deuxième surface de suivi sur le tableau de bord : la carte
**Pratique espacée**. Il ne s'agit PAS de recommandations d'outils, mais
de recommandations d'action. Le système suit depuis combien de temps tu
n'as pas eu de session avec chaque méthode, puis suggère :

| Temps depuis le dernier commit | Type de carte | Intervalle |
|---|---|---|
| Jamais | first | 1 jour |
| > 14 jours | refresh | 1 jour |
| 7-14 jours | review | 3 jours |
| 3-7 jours | practice | 7 jours |
| < 3 jours | maintain | 14 jours |

Une méthode que tu n'as pas touchée depuis deux semaines reçoit donc une
carte « Rafraîchir dans 1 jour ». Une méthode que tu as utilisée hier
reçoit « Entretenir dans 14 jours » (ou n'apparaît pas du tout, car la
liste est limitée à 5).

Les cartes sont triées par urgence (intervalle plus court × poids plus
fort = priorité plus haute). Tu n'es pas obligé de les suivre - ce sont
des coups de pouce, pas des ordres.

## Intégrations livrées avec l'application

Trois outils sont livrés comme exports intégrés plutôt que comme
recommandations externes :

- **Export Anki .apkg** - relis les cartes mémoire extraites par l'IA sur
  la page `/anki`, accepte celles que tu veux, clique sur Exporter. Le
  `.apkg` est construit côté client via sql.js + JSZip et fonctionne
  directement dans Anki pour ordinateur. Aucune étape à la main.
- **Paquet ZIP NotebookLM** -
  page Progrès → Télécharger le paquet NotebookLM. Le ZIP contient
  `summary.md`, `vocabulary.md`, `rules.md`, `errors.md`,
  `flashcards.md` et `sessions/*.md`, mis en forme pour l'ajout de
  sources dans NotebookLM. NotebookLM n'a pas d'API publique, c'est donc
  la meilleure voie restante.
- **Voix (lecture à voix haute + dictée + pratique de la
  prononciation)** - des intégrations de la Web Speech API directement
  dans la session et l'évaluation, plus une page dédiée `/pronunciation`
  pour les projets de langue. Aucun outil externe nécessaire.

## Ce qui n'est PAS au catalogue

Exclu volontairement :

- **Duolingo / Babbel / applications ludifiées similaires** - elles
  contredisent la philosophie. Adaptive Learner propose bien des XP, des
  badges et des séries, mais comme une couche de motivation au-dessus de
  contenus non ludifiés, pas comme la boucle principale.
- **Khan Academy / Coursera** - orientés vers l'achèvement de cours, pas
  vers l'acquisition de compétences. Un autre problème.
- **Memrise** - trop proche d'Anki ; le catalogue garde un outil par
  créneau.
- **Notion** - démesuré pour le créneau des « notes liées » ; Obsidian y
  convient parfaitement, sans dépendance à un cloud.

Le catalogue est volontairement petit. En ajouter davantage diluerait le
signal.
