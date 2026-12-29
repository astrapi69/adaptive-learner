# Programme

La page Programme contient ta matière d'apprentissage structurée - le
« livre » sur lequel s'appuient tes sessions. C'est une couche
facultative mais puissante au-dessus des sessions IA libres.

## Ce qu'est un programme

Un programme est un arbre de **sujets** plus une liste plate de
**leçons**, le tout appartenant à un seul apprenant. Tu peux avoir
plusieurs programmes côte à côte (« Grammaire espagnole », « Spring Boot
pour développeurs Java », « Bases de la guitare solo »).

- **Sujets** - ils forment un arbre : chapitres et sous-chapitres. Chaque
  sujet a un titre, une description facultative et une référence à son
  parent. Le bouton « Ajouter un sous-sujet » crée un enfant.
- **Leçons** - elles sont à plat sous le programme. Chacune a un titre et
  un contenu en texte enrichi. Utilise-les pour les textes : notes,
  résumés, feuilles d'exercices.

## Créer un programme

La page Programme liste tous les programmes qui t'appartiennent. Le
formulaire « Créer le programme » demande un titre + une description
facultative + une langue facultative ; dès que tu crées, la vue du nouveau
programme s'ouvre.

## L'arbre des sujets

Le côté gauche de la vue du programme montre l'arbre des sujets, que tu
peux réordonner par glisser-déposer (adapté au tactile sur mobile aussi).
Clique sur un sujet pour l'ouvrir ; le fil d'Ariane sous le titre montre
le chemin de retour vers la racine.

- **Ajouter un sujet** au niveau racine - au même niveau que tous les
  sujets principaux existants.
- **Ajouter un sous-sujet** sous le sujet actuellement ouvert.
- **Renommer** en cliquant sur le titre en mode édition.
- **Supprimer** retire le sujet ET ses descendants (le mode Dexie traite
  la cascade dans une seule transaction ; le mode API la délègue au
  backend).

L'arbre ne contient que des métadonnées ; les sujets n'ont pas de contenu
propre. Le contenu se trouve dans les leçons.

## Leçons

Le côté droit de la vue du programme est la liste des leçons, triée par
`order_index`. Chaque ligne montre le titre de la leçon et un extrait de
son contenu ; un clic ouvre l'éditeur de leçon.

L'éditeur de leçon est un éditeur de **texte enrichi TipTap** : gras /
italique / souligné / barré, titres (H1-H3), listes à puces + numérotées +
de tâches, citation, code en ligne, blocs de code avec coloration
syntaxique `lowlight` pour 11 langages (bash / css / html / java /
javascript / json / markdown / python / sql / typescript / yaml), liens,
alignement du texte, surlignage, annuler / rétablir, nombre de caractères.
La barre d'outils est adaptée au mobile, avec défilement horizontal et
cibles tactiles de 40 px.

Les descriptions de programmes, les notes de session et le contenu des
leçons utilisent tous le même éditeur. Les exports Markdown / PDF passent
par `renderStoredContent`, qui parcourt l'arbre du document TipTap et
produit du Markdown GFM ; les anciens contenus en texte brut sont repris
tels quels.

## Le lien entre les programmes et les sessions

Les sessions peuvent partir de l'import d'un historique de chat ou de
zéro. L'analyseur de conversations (`/api/imports`) extrait un champ
`suggested_curriculum` ; un clic sur l'import analysé crée un programme
avec des sujets + des leçons qui correspondent aux lacunes trouvées par
l'IA.

L'IA de session n'intègre pas (encore) d'elle-même le contenu des leçons
dans le prompt système - c'est une retenue volontaire, jusqu'à ce que la
forme de l'intégration entre programme et IA soit fixée.

## Comportement selon le mode de stockage

ApiStorage et DexieStorage prennent tous deux en charge la création, la
modification et la suppression de programmes. En mode local, les données
se trouvent dans IndexedDB et survivent aux rechargements du navigateur
tant que tu n'effaces pas les données du site. En mode serveur, les
données se trouvent dans la base de données SQLite du backend FastAPI.

[Comment fonctionnent les modes de stockage](settings.md#mode-de-stockage)
