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

Saisis un titre et clique sur **Créer le programme**. Tu peux ajouter une
description ensuite avec **Ajouter une description**. Si tu as plusieurs
programmes, choisis-en un sous **Programme actif**.

## L'arbre des sujets

La première carte montre l'arbre des sujets. Clique sur le triangle à côté
d'un sujet pour ouvrir ou fermer ses sous-sujets.

- **Ajouter un sujet racine** ajoute un sujet au premier niveau.
- **+** sur un sujet lui ajoute un sous-sujet.
- Le crayon renomme un sujet.
- **Supprimer** (le ✕ sur un sujet) ne retire que ce sujet. Ses sous-sujets
  restent et deviennent des sujets de premier niveau.

L'arbre ne contient que des métadonnées ; les sujets n'ont pas de contenu
propre. Le contenu se trouve dans les leçons.

## Leçons

Sous l'arbre se trouve la liste des leçons. Chaque leçon montre son titre
et son contenu ; le crayon ouvre l'éditeur.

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

Après l'analyse d'un chat importé, **Créer un programme** crée un programme
avec un sujet par suggestion. Tu ajoutes toi-même les leçons.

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
