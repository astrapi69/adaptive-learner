# Mes leçons : créer, enregistrer, partager

**Mes leçons** sont les leçons que *vous* créez - dans le même format
hors ligne et jouable que les ensembles de contenu téléchargés. Vous
pouvez faire une leçon à partir d'un chat analysé, enregistrer une bonne
leçon adaptative pour la rejouer, exporter une leçon pour la partager
avec quelqu'un d'autre et importer des leçons que d'autres ont
partagées. Ces étapes fonctionnent hors ligne, et vos leçons restent sur
votre appareil jusqu'à ce que vous utilisiez une fonction qui les
transmet, par exemple une contribution à la communauté (pull request) ou
« Partager comme dépôt », qui envoient la leçon à GitHub, ou une
vérification IA, qui envoie son contenu à votre fournisseur d'IA.

Vous trouvez **Mes leçons** sur la page **Importer** (`/import`), sous
les boutons d'import et de création de leçons. Certaines de vos leçons
apparaissent aussi sous **Contenu > Mon contenu** (`/content`) dans la
Vue en grille, dans le contenu téléchargé correspondant.

---

## Créer une leçon à partir d'une analyse de conversation

1. Importez un chat, puis cliquez sur **Analyser** (voir *Importer*).
2. Dans le résultat de l'analyse, cliquez sur **Enregistrer comme leçon
   hors ligne**.
3. Un aperçu montre la structure de la leçon - combien d'exercices et
   d'étapes de théorie, et le temps estimé. Modifiez le titre si vous le
   souhaitez.
4. Cliquez sur **Enregistrer**. La leçon apparaît sous **Mes leçons**.

La leçon est construite à partir de ce que l'analyse a trouvé :

- **Théorie** - à partir du sujet, du résumé, des sous-sujets, de vos
  points forts et de vos points faibles, des schémas d'erreurs fréquents
  et du programme suggéré, s'il y en a un.
- **Exercices** - à partir du vocabulaire extrait : association et
  traduction à taper pour chaque mot, plus des textes à trous et des
  exercices d'ordre des mots à partir des phrases d'exemple.

Plus l'analyse est riche (surtout le vocabulaire avec des phrases
d'exemple), plus la leçon est riche. S'il n'y a pas assez de vocabulaire,
vous obtenez un **guide d'étude avec seulement de la théorie** et le
conseil d'importer un chat plus long pour avoir plus d'exercices.

Les leçons générées se jouent dans le lecteur de leçons normal, avec
l'évaluation complète, exactement comme une leçon téléchargée.

---

## Jouer, modifier, supprimer

Chacune de vos leçons propose :

- **Jouer** - l'ouvre dans le lecteur de leçons.
- **Modifier** - ouvre le **créateur de leçons pré-rempli** avec les
  métadonnées, les cartes et les exercices de la leçon. Si un de vos
  ensembles contient **plusieurs leçons**, chaque leçon de sa liste a son
  propre **Modifier** ; dans l'éditeur, **Leçon de cet ensemble** permet
  de passer à une autre. Les leçons de texte de livre
  ouvrent directement l'éditeur d'exercices ; les métadonnées de livre
  jointes sont conservées. À l'enregistrement, vous choisissez :
  **Enregistrer les modifications** (écrase la même leçon - votre
  progression est conservée pour les cartes inchangées, les cartes
  modifiées repartent de zéro) ou **Enregistrer comme copie** (crée une
  nouvelle leçon, l'original reste intact). Les leçons issues d'une
  analyse ouvrent toujours l'analyse de chat sous-jacente. Les leçons
  d'autres auteurs (téléchargées) restent en lecture seule.
- **Supprimer** - la retire (avec confirmation).

---

## Regrouper plusieurs leçons dans un ensemble

Avec **« Regrouper dans un ensemble »** dans Mes leçons, vous cochez
plusieurs de vos propres leçons et vous les réunissez - soit dans un
**nouvel ensemble** (titre, description facultative, niveau), soit dans
un de vos **ensembles existants**. Si la sélection mélange des langues ou
des niveaux, une indication non bloquante le signale (l'ensemble prend la
combinaison la plus fréquente). Les fichiers de leçon de même nom
reçoivent automatiquement un numéro au lieu de s'écraser. L'ensemble
regroupé est un de vos ensembles comme les autres - vous pouvez le jouer,
l'exporter et le partager comme d'habitude.

---

## Enregistrer une leçon adaptative

Quand vous terminez une **leçon adaptative**, un bouton **Enregistrer
cette leçon ?** apparaît dans le résumé. L'enregistrement garde un
instantané que vous pouvez rejouer plus tard depuis Mes leçons - pratique
quand une session adaptative a été particulièrement utile. L'instantané
reste jouable même si le générateur adaptatif change dans une version
ultérieure.

---

## Exporter et partager

Chacune de vos leçons peut être partagée. L'export ne demande aucun
compte ; pour le pull request vers la communauté, il vous faut un compte
GitHub. Un token GitHub accélère le pull request et est nécessaire pour
partager un ensemble entier comme dépôt personnel :

- **Exporter** - télécharge la leçon sous forme d'un seul fichier
  `.json`.
- **Exporter comme ensemble** - télécharge un ensemble de contenu `.zip`
  (manifeste + leçons).
- **Envoyer** - ouvre le menu de partage du système. Vous y choisissez à
  qui va l'ensemble, par exemple par messagerie ou par e-mail. La
  personne qui le reçoit l'importe avec **Importer une leçon**. Si le
  navigateur ne peut pas partager de `.zip`, le fichier est un `.txt` ;
  l'import lit les deux. Dans un navigateur sans menu de partage pour les
  fichiers, le bouton est désactivé et l'indique ; utilisez alors
  **Exporter**.
- **Partager avec la communauté** - mène à un **pull request** dans le
  dépôt officiel des contenus. La leçon JSON arrive au bon chemin de
  l'arborescence des contenus, et la validation du dépôt s'exécute automatiquement. Le pull request est
  visible publiquement sur GitHub dès qu'il existe. Un mainteneur
  l'examine ; s'il l'accepte, tout le monde peut télécharger la leçon.
  Le pull request se crée par l'un de deux chemins :
    - **Sans token** - pour une leçon seule, l'application ouvre
      l'éditeur de fichiers de GitHub au bon chemin, avec le titre et la
      description du PR pré-remplis. Le chemin, le titre et la
      description figurent dans l'adresse avec laquelle l'application
      ouvre l'éditeur ; GitHub les reçoit dès l'ouverture, avant que
      vous ne confirmiez quoi que ce soit. Le contenu de la leçon ne
      figure pas dans cette adresse : l'application télécharge le
      fichier et vous collez son contenu dans l'éditeur, si bien que
      le contenu n'arrive chez GitHub que lorsque vous y confirmez.
      Pour un ensemble de plusieurs leçons,
      l'application télécharge les fichiers et ouvre la page d'envoi de
      GitHub, où vous les faites glisser. Dans tous ces cas, GitHub ne
      crée le fork et le pull request que lorsque vous confirmez sur
      GitHub.
    - **Avec un token GitHub** (Paramètres > Intégrations, voir
      [Paramètres](settings.md#integrations)) - une leçon seule se
      partage sans quitter l'application : l'application forke le dépôt, commite la leçon,
      ouvre le pull request puis vous montre son lien. Un ensemble de
      plusieurs leçons passe toujours par le chemin sans token. Si GitHub
      refuse le token, le message renvoie à Paramètres > Intégrations.
- **Partager comme dépôt** envoie l'ensemble entier, au format dépôt de
  contenu, vers un dépôt GitHub à vous (créé s'il n'existe pas encore) en
  un seul commit. Vous choisissez le dépôt (`owner/name`) et la branche
  et, si le dépôt est nouvellement créé, s'il est privé ou public ; un
  dépôt existant conserve sa visibilité. Une vérification de qualité
  passe d'abord : si elle trouve des problèmes que les contrôles d'un
  dépôt de contenu refuseraient, elle les liste et le bouton devient
  **Exporter quand même**. Partager comme dépôt demande un token GitHub
  et ne fonctionne que dans la version navigateur de l'application ;
  sinon le bouton reste visible mais désactivé, avec la raison en
  info-bulle. Vous pouvez ensuite connecter le dépôt envoyé comme source
  de contenu (voir
  [Plusieurs dépôts de contenu](../features/content-repos.md)).

Ce que vous partagez ou exportez contient le contenu de la leçon, mais
aucune progression d'apprentissage et aucun historique d'erreurs de
l'application. Ce qui figure dans la leçon part avec elle, y compris ce
qui est personnel : par exemple votre nom, si vous l'indiquez lors du
partage et le faites afficher (il figure alors dans la leçon et dans le
pull request), et, pour une leçon issue d'une analyse de chat, tout ce
que l'analyse a trouvé, notamment le vocabulaire et les phrases
d'exemple de votre chat, vos points forts et vos points faibles et vos
schémas d'erreurs fréquents.

---

## Importer une leçon

Toutes les voies d'import, avec des exemples à copier, aussi pour les
leçons et les listes de vocabulaire d'une IA de chat, se trouvent sous
[Importer des leçons](../content-creation/importing.md). En bref :

Sur la page **Importer**, cliquez sur **Importer une leçon**. Collez la
leçon, ou choisissez une leçon `.json` ou un ensemble en `.zip` ou `.txt`.
L'application la vérifie et affiche un aperçu. Confirmez pour l'ajouter à
Mes leçons. Si elle n'est pas valide, vous voyez une raison précise plutôt
qu'un import défectueux.

La boucle est ainsi bouclée : une personne exporte une leçon, une autre
l'importe et la joue - entièrement hors ligne.

Une leçon écrite par une IA de chat s'importe de la même façon : copiez la
réponse entière et collez-la. [Créer des leçons avec une IA](../content-creation/ai-authoring.md)
contient le prompt à copier et les étapes de la réponse de l'IA jusqu'à
la leçon importée. Si vous collez un tableau, l'application propose de
continuer dans **Importer un tableau**.
