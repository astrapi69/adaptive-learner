# Créer des leçons - aperçu

Adaptive Learner vit de ses contenus. Tu peux construire tes
propres leçons - directement dans l'application ou sous forme de
fichier au format dépôt de contenu - et les partager avec la
communauté. Cette page donne l'aperçu ; les détails complets du
format se trouvent dans les sources liées.

---

## Deux manières de créer des leçons

### 1. Dans l'application : le créateur de leçons

Le **créateur de leçons** sous `/create-lesson` est un assistant
en 4 étapes (Métadonnées → Éditeur de cartes → Éditeur
d'exercices → Enregistrer/Partager) et ne nécessite **aucune clé
IA** :

- Ordonner les cartes par glisser-déposer ou les **importer depuis
  un CSV** ; les cartes peuvent porter une **image téléversée**.
- L'étape des métadonnées propose un sélecteur de **domaine de
  connaissances** (p. ex. langue, programmation, psychologie,
  éducation canine, code de la route).
- **Générer automatiquement** des exercices à partir des cartes ou
  les **éditer entièrement toi-même** à l'étape 3 : chaque type
  d'exercice de base peut être créé, modifié et ajouté
  manuellement - y compris le **choix multiple** natif avec un
  commutateur bien visible **sélection simple/multiple**.
- Pendant que tu modifies un exercice, un **Aperçu** s'affiche à
  côté : l'exercice tel que les apprenants le voient, et tu peux
  l'essayer. Sur les écrans étroits, comme un téléphone, **Éditeur** et
  **Aperçu** permettent de passer de l'un à l'autre. L'aperçu
  n'enregistre rien et ne rapporte pas d'XP.
- La **dictée** (dictée audio) est disponible directement dans le
  sélecteur de type d'exercice ; téléverse le clip audio comme
  fichier (intégré dans la leçon) ou saisis un chemin d'asset. La
  leçon est automatiquement marquée comme dépendante d'extensions.
- L'**assistant de rédaction d'extensions** construit dix des douze types
  d'exercices d'extension (catégorisation, correction d'erreurs,
  compréhension écrite, quiz noté, dictée, description d'image, parler et
  enregistrer, mise en ordre, Parsons, repérage). Pour la compréhension
  écrite, l'IA peut proposer un texte : **Proposer un texte avec l'IA**.
- **Modèles** (Vierge / Vocabulaire / Grammaire / Conversation) et
  **enregistrement automatique du brouillon**.
- **Aperçu** dans le véritable lecteur de leçons avant
  l'enregistrement.
- **Enregistrer localement** ou **Enregistrer et partager**.
  L'enregistrement local demande seulement une leçon valide (titre,
  paire de langues valide, au moins 4 cartes pour une nouvelle leçon
  de cartes, structure valide) ; un seul exercice suffit, et la leçon
  se joue tout de suite. Enregistrer et partager enregistre puis ouvre
  l'assistant de partage. Pour cela, la leçon doit en plus respecter
  les minimums du moteur de contenu, par exemple assez d'exercices et
  de types d'exercices, et assez de réponses ou de paires dans chaque
  exercice. L'étape **« Vérifier et enregistrer »** les liste avec les
  valeurs actuelles sous **« Nécessaire pour partager »**.

Des points d'entrée existent dans le navigateur de contenu et dans
le tableau de bord.

#### Créer un texte à trous avec banque de mots {#word-bank-exercise}

Dans un texte à trous avec **banque de mots**, les apprenants placent des
mots tout prêts dans les trous d'une phrase au lieu de les taper
([voici l'exercice dans la leçon](../user-guide/lessons.md#word-bank)).
Cela convient aux structures de phrase, par exemple une forme verbale et
une préposition. Les étapes créent cet exemple :

| Partie | Exemple |
|---|---|
| Phrase | `Nous ___ samedi ___ cinéma.` |
| Bonnes réponses | Blanc 1 `allons`, blanc 2 `au` |
| Mauvaises réponses | `va`, `à la` |

1. **Commencer une leçon :** ouvre **Contenu > Créer**. Saisis un titre à
   l'étape 1, ajoute au moins 4 cartes de vocabulaire à l'étape 2 et
   avance chaque fois avec **Suivant**.
2. **Ajouter l'exercice :** à l'étape 3, touche **Ajouter un exercice**,
   puis **Texte à trous**.
3. **Consigne et phrase :** sous **Question / consigne**, écris ce qu'il
   faut faire, par exemple `Place les mots qui conviennent.` Le champ
   **Phrase** reçoit la phrase entière. Là où un mot doit manquer, tape
   trois tirets bas : `Nous ___ samedi ___ cinéma.`
4. **Bonnes réponses :** un champ apparaît pour chaque trou, appelé
   « Blanc » dans l'application. Saisis `allons` pour **Blanc 1** et
   touche **Ajouter**, puis `au` pour **Blanc 2** et de nouveau
   **Ajouter**.
5. **Choisir la banque de mots :** sous **Comment répond-on ?**, touche
   **Banque de mots**.
6. **Mauvaises réponses :** ajoute en dessous les mots qui ne conviennent
   pas : `va` et `à la`.
7. **Essayer et enregistrer :** dans l'**Aperçu**, tu peux déjà résoudre
   l'exercice. Touche ensuite **Enregistrer** et **Suivant**. À la
   dernière étape, tu enregistres toute la leçon ; **Lancer la leçon** la
   démarre aussitôt.

Bon à savoir :

- **Ce que contient la banque de mots :** la première bonne réponse de
  chaque trou et toutes les mauvaises réponses, mélangées. Si deux trous
  ont la même première réponse, le mot y figure deux fois.
- **Les mauvaises réponses sont facultatives.** Sans elles, il ne reste
  que l'ordre des mots à trouver, et l'exercice devient facile.
- **Aucun mot ne peut être les deux.** Si une mauvaise réponse est aussi
  saisie comme bonne pour un trou, l'éditeur le signale et **Enregistrer**
  reste désactivé.
- **Deux mots interchangeables :** pour `J'aime les ___ et les ___.`,
  saisis les deux mots pour les deux trous, mais chaque fois un autre en
  premier : `pommes`, puis `poires` pour le blanc 1 ; `poires`, puis
  `pommes` pour le blanc 2. Les deux sont alors dans la banque de mots, et
  les deux ordres sont justes.
- **Modifier un texte à trous existant :** ouvre-le à l'étape 3 avec le
  crayon (**Modifier l'exercice**) et choisis **Banque de mots**. Ceux qui
  sont générés automatiquement commencent par **Saisir**.

Si tu écris tes leçons sous forme de fichier, la banque de mots y est
`cloze_mode: "tiles"`, voir
[Créer des contenus de leçon (développeur)](../developer/authoring-content.md).

#### Importer un tableau {#import-table}

Si ton vocabulaire est déjà dans Excel, LibreOffice ou Google Sheets, tu
n'as pas besoin de l'assistant : **Contenu > Importer > Importer un
tableau** transforme un tableau collé ou un fichier CSV/TSV directement
en leçons prêtes dans **Mes leçons**, sans clé IA.

- Une carte par ligne. Les colonnes peuvent être dans n'importe quel
  ordre : **Recto, Verso, Phrase d'exemple, Image, Notes**. Si la
  première ligne porte ces noms, l'application les attribue elle-même ;
  tu peux modifier chaque attribution.
- Les **phrases d'exemple** donnent des textes à trous et des exercices
  d'ordre des mots lorsque le mot appris figure dans la phrase ; les
  **images** donnent des exercices de choix d'image.
- La colonne des images contient des **noms de fichier** (`maison.png`).
  Tu choisis les fichiers image dans la même fenêtre ; les adresses web
  ne sont pas chargées.
- Les lignes ayant le même recto deviennent **une seule carte** qui
  accepte toutes ses traductions.
- Un tableau a besoin d'au moins 4 cartes. Les longs tableaux sont
  répartis en plusieurs leçons de 10 cartes au maximum.

#### Importer un paquet Anki {#import-anki}

Si tu apprends déjà avec Anki, tu peux apporter un paquet : **Contenu >
Importer > Importer un paquet Anki** transforme un fichier de paquet
(`.apkg`) directement en leçons prêtes dans **Mes leçons**, sans clé IA.

- Dans Anki, exporte le paquet en fichier `.apkg` avec l'option
  **« Gérer la compatibilité avec les versions antérieures d'Anki »**
  activée, et avec ses médias si les cartes ont des images. Le format
  de paquet actuel d'Anki ne peut pas encore être lu ; la fenêtre le
  signale et nomme cette option.
- **Recto et verso** sont les champs qu'affiche la première carte de
  chaque type de note. Les autres champs deviennent la phrase d'exemple
  ou les notes.
- Les **notes à trous** (`{{c1::Madrid}}`) donnent une carte par trou,
  dans des leçons à part avec des exercices de texte à trous.
- Les **images** (JPEG, PNG, WebP) deviennent des images de carte.
  L'**audio** n'est pas importé.
- Les notes ayant le même recto deviennent **une seule carte** qui
  accepte toutes ses traductions. Les notes dont un côté est vide ou
  dont un texte est trop long, et les notes à trous dont le trou ne
  peut pas être demandé (l'occlusion d'image, par exemple), sont
  laissées de côté ; la fenêtre indique combien.
- Un paquet a besoin d'au moins 4 cartes, et le fichier peut peser
  jusqu'à 50 Mo. Les longs paquets sont répartis en plusieurs leçons de
  10 cartes au maximum.
- L'ensemble porte la mention **depuis Anki** dans Mes leçons et ne peut
  pas être partagé avec la communauté : un paquet est souvent l'œuvre
  de quelqu'un d'autre.

#### Leçon de connaissances à partir d'un texte (mode livre) {#book-mode}

La cinquième carte de modèle, **« Leçon de connaissances à
partir d'un texte »**, lance un flux dédié en 3 étapes (Métadonnées → Texte du
livre → Vérification) : colle une section (p. ex. un chapitre) de
ton manuel - l'IA la reformule **dans ses propres mots** en étapes
de théorie (jamais une copie) et génère des exercices assortis qui
renvoient à leur étape de théorie. En option, des métadonnées de
livre (titre, auteur, URL, ISBN/ASIN) peuvent être jointes ; elles
sont conservées lorsque tu modifies la leçon plus tard.

Au lieu de coller du texte, tu peux aussi **téléverser un fichier
de livre** (EPUB, DOCX, TXT ou Markdown, jusqu'à 20 MiB). Le
fichier est analysé entièrement **dans le navigateur** - rien
n'est envoyé - et les chapitres détectés apparaissent sous forme
de **liste à cases à cocher**. Les sections qui ressemblent à des
pages liminaires ou annexes (préface, glossaire, index, …) sont
**décochées par défaut** par une heuristique, mais restent
visibles et sélectionnables :

- **Une section sélectionnée** - elle est reprise dans le champ de
  texte (avec un aperçu ; un champ déjà rempli demande d'abord).
- **Plusieurs sections sélectionnées** - la **génération par
  lots** crée **une leçon par section** et les enregistre ensemble
  comme ensemble multi-leçons.

Lors de la **modification** d'un ensemble multi-leçons, un
**sélecteur de leçon** demande quelle leçon ouvrir ; les leçons de
texte de livre ouvrent directement l'éditeur d'exercices.

Contrairement à la voie basée sur les cartes, ce mode nécessite
une **clé IA configurée**. Ne colle que des textes sur lesquels tu
as les droits, ou qui sont destinés à un usage personnel.

### 2. Sous forme de fichier : le format dépôt de contenu

Une leçon est un fichier JSON dans un **ensemble de contenu**. Les
ensembles se trouvent dans des dépôts GitHub publics et suivent
une arborescence fixe (`sets/{langue-source}/{langue-cible-niveau}/`).
Les guides de référence se trouvent dans le dépôt de contenu :

- **Premiers pas :**
  [`docs/GETTING-STARTED.md`](https://github.com/astrapi69/adaptive-learner-content/blob/main/docs/GETTING-STARTED.md)
- **Format de leçon :**
  [`docs/LESSON-FORMAT.md`](https://github.com/astrapi69/adaptive-learner-content/blob/main/docs/LESSON-FORMAT.md)

Un **kit de démarrage** prêt à observer et copier est
[`astrapi69/adaptive-learner-content-test`](https://github.com/astrapi69/adaptive-learner-content-test).

---

## Rôles des mots : de meilleurs textes à trous

Quand tu modifies une carte, tu peux indiquer la fonction grammaticale de
certains mots du recto : article, nom, verbe, adjectif, préposition,
marque de genre ou marque de temps.

L'avantage se voit dans les exercices. Sans ces indications, un texte à
trous choisit son trou d'après la position ; avec elles, il choisit un
mot dont le rôle correspond à l'erreur, et prend les distracteurs dans ce
même rôle. Un trou quelconque devient un trou qui entraîne ce qui n'a
vraiment pas marché.

Deux règles s'appliquent :

- Le mot doit figurer dans le recto **exactement** sous cette forme, avec
  les mêmes majuscules et minuscules. Sinon, l'exercice ne peut pas le
  retrouver plus tard et l'indication n'aurait aucun effet ; l'éditeur
  refuse donc une telle saisie.
- Une carte porte au maximum dix rôles.

**Proposer des rôles** remplit la liste pour toi, mais seulement avec les
articles et les prépositions. Ces classes de mots sont dénombrables : une
correspondance se cherche dans une liste, elle ne se devine pas. Les
noms, les verbes et les adjectifs ne sont volontairement pas proposés :
un rôle mal attribué serait pire qu'aucun rôle, car l'exercice prendrait
alors ses distracteurs dans la mauvaise classe de mots. Tu les ajoutes
toi-même, et chaque proposition peut être modifiée ou supprimée.

---

## Partager via une pull request

Partager une leçon crée une véritable **pull request** (fork →
commit → PR). L'application propose automatiquement le bon chemin
et un nom de fichier numéroté et détecte les doublons/variantes.
La **pipeline de validation** du dépôt de contenu vérifie chaque
leçon soumise à chaque PR (schéma, paire de langues, seuils de
qualité minimaux), de sorte que seuls des contenus propres entrent
dans le catalogue. En option, il existe une vérification de
contenu assistée par IA ; elle ne bloque jamais le partage.

---

## Pages connexes

- [Importer des leçons](importing.md) - toutes les voies d'import avec des exemples : leçon d'une IA,
  tableau de vocabulaire, leçon reçue
- [Créer des leçons avec une IA](ai-authoring.md) - liens publics et un prompt pour briefer une IA de chat
- [Créer des contenus de leçon (développeur)](../developer/authoring-content.md) - détails du schéma, ressources, cartes code/formule
- [Recommandations de livres](books.md) - gérer `books.yaml`
- [Plusieurs dépôts de contenu](../features/content-repos.md) - connecter son propre dépôt
