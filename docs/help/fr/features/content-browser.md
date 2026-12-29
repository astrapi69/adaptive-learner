# Navigateur de contenu

Le **navigateur de contenu** (« Mes contenus ») est l'**onglet Mon
contenu de l'espace Contenu** sous `/content`. Il n'affiche que les
ensembles de leçons que tu as déjà téléchargés, avec le champ de
recherche en haut et ton catalogue local en dessous. Pour trouver et
télécharger de *nouveaux* ensembles, utilise l'onglet **Découvrir** -
voir [Découvrir du contenu](discover.md). Découvrir est l'**onglet par
défaut** : quand tu ouvres `/content`, tu arrives donc sur le
catalogue ; passe à *Mon contenu* une fois que tu as téléchargé quelque
chose.

L'en-tête de la page porte le titre **Mes contenus** et un petit
**bouton d'information** (l'icône ⓘ). Le texte d'introduction n'est pas
affiché en permanence - clique sur le bouton d'information pour lire à
quoi sert cet onglet (ton contenu téléchargé, avec ses sources), sans
qu'il prenne de la place le reste du temps.

<!-- TODO: Screenshot - Navigateur de contenu avec titre, bouton d'information, sélecteur de vue et arborescence des ensembles -->

---

## Recherche

Tout en haut se trouve un **champ de recherche sur toute la
largeur**. Il filtre instantanément (avec anti-rebond, sur le
catalogue mis en cache localement) les titres d'ensembles, les
descriptions, le domaine, les titres de leçons, les recto et
verso des cartes ainsi que les tags. La recherche est
**tolérante** à la casse et aux accents et connaît les digrammes
allemands (ae/oe/ue/ss). Les résultats remplacent l'arborescence
du catalogue, avec mise en évidence, nombre de résultats et état
vide. `Cmd/Ctrl + K` place le curseur directement dans le champ
de recherche.

---

## Vue en liste et vue en grille

Un **sélecteur de vue** change la façon dont tes ensembles téléchargés
sont affichés :

- **Vue en liste** - une liste compacte et plate, rapide à faire
  défiler, surtout sur mobile. C'est la vue **par défaut**.
- **Vue en grille** (tuiles) - l'arborescence plus détaillée *langue
  source → langue cible → niveau*.

Ton choix est une **préférence d'affichage globale** : il s'applique aux
onglets *Mon contenu* et *Découvrir* et reste mémorisé d'une visite à
l'autre. Tu peux aussi le régler sous **Paramètres > Général >
Apparence**. (Si tu avais déjà choisi la grille, ce choix est
conservé ; seuls les nouveaux utilisateurs commencent avec la liste.)

La vue en liste met en premier les ensembles pour la langue de ton
application. La vue en grille trie par **date de téléchargement** au sein
de chaque niveau, le plus récent en premier : ce que tu viens de
télécharger est ainsi facile à retrouver.

> **Continuer l'apprentissage a déménagé.** Le panneau « Continuer
> l'apprentissage » n'est plus dans cet onglet - il se trouve sur le
> **tableau de bord**, le seul endroit qui le gère. Voir
> [Tableau de bord](../user-guide/dashboard.md).

---

## Sélectionner et gérer les ensembles téléchargés

Dans *Mon contenu*, tu peux **sélectionner plusieurs** ensembles
téléchargés et les **supprimer ensemble** en une seule action. Tu peux
aussi **filtrer** la liste, y compris **par source**, pour la réduire à
ce que tu cherches.

---

## Langues et savoir

Dans la Vue en grille, le catalogue se divise en deux arborescences :

- **Langues** - sous forme d'arbre *langue source → langue cible →
  niveau*, qui commence par la langue de ton application. Les ensembles
  pour d'autres langues source se trouvent dans le groupe replié
  **Autres langues source**.
- **Savoir** - domaines non linguistiques (p. ex. programmation,
  psychologie) avec leurs propres icônes.

---

## Lien direct vers un ensemble

Chaque ensemble a son propre **lien direct** sous
`/content/set/:setId`, qui l'ouvre directement sans passer par
l'arborescence du catalogue. Ouvre le lien et tu arrives sur
l'ensemble - dans les deux modes de stockage. C'est ce qui permet de
**partager un ensemble précis** : un code QR ou un lien de partage peut
pointer vers un ensemble donné, et pas seulement vers la page d'accueil
de l'application.

Si l'ensemble vient d'un dépôt recommandé que tu n'as pas encore ajouté,
la page affiche l'ensemble et nomme le dépôt d'où il vient. **Ajouter et
commencer** ajoute ce dépôt à tes sources de contenu, télécharge
l'ensemble et ouvre sa première leçon.

Si aucun dépôt ne contient l'ensemble, la page affiche un **message
clair indiquant qu'il est introuvable**, avec un chemin de retour vers
le catalogue, plutôt qu'une erreur. Quand tu es hors ligne, elle le dit
aussi : les dépôts recommandés n'ont pas pu être vérifiés.

---

## Badges de source et filtre de source

Dans la Vue en grille, chaque ensemble téléchargé porte un **badge de
source** qui indique sa provenance ; la vue en liste n'en affiche pas :

- **Inclus** - intégré à l'application.
- **GitHub** - issu d'un dépôt GitHub.

Un ensemble issu d'un dépôt que tu as connecté toi-même indique aussi le
degré de confiance de ce dépôt : **Officiel** (issu de la liste de
recommandations sélectionnées), **Privé**, **Validé** ou **Non
vérifié**. Pour leur signification, voir [Vérification du contenu par
l'IA](../user-guide/ai-validation.md).

Un **filtre de source** n'affiche au besoin que les ensembles
d'une source donnée. Pour en savoir plus :
[Plusieurs dépôts de contenu](content-repos.md).

---

## Partager avec un code d'invitation

Si tu possèdes un **dépôt de contenu privé** et que tu as défini un
jeton pour ce dépôt, tu peux générer un **code d'invitation** (avec un
code QR et un lien) qui partage l'accès à ce dépôt. Un apprenant
**utilise le code d'invitation** pour ajouter le dépôt à ses propres
sources. Voir [Plusieurs dépôts de contenu](content-repos.md).

---

## Recommandations de livres

Si le catalogue gère des livres recommandés pour un domaine
(`books.yaml`), le navigateur de contenu les affiche comme
**lectures complémentaires** pour le domaine concerné. Cela
fonctionne dans les deux modes de stockage et ne nécessite aucun
backend. Format et maintenance :
[Recommandations de livres](../content-creation/books.md).

---

## Filtre par sujet

Si tu as associé des sujets (domaines) à tes projets
d'apprentissage, le **tableau de bord** affiche un filtre par
sujet qui ne liste **que tes propres** sujets (masqué s'il n'y en
a aucun), trié par **usage le plus fréquent** et regroupé par
catégorie au-delà de cinq entrées.

---

## Mes leçons (désormais dans l'onglet Importer)

Les leçons que tu as créées ou importées toi-même se trouvent, avec les
**boutons d'action** pour importer et créer, dans l'**onglet Importer**
de l'espace Contenu. Elles y côtoient l'import de chats et forment avec
lui un seul endroit pour « apporter ton propre contenu », avec les mêmes
actions pour jouer, modifier, supprimer, exporter et partager. L'onglet
*Mon contenu* garde l'arborescence des ensembles téléchargés (tes
propres leçons y sont rangées sous le nœud publié correspondant, avec un
compteur « +N à toi »). Comment importer des leçons, y compris celles
qu'une IA de chat a écrites pour toi, est montré avec des exemples sous
[Importer des leçons](../content-creation/importing.md). Pour savoir
comment construire tes propres leçons, voir
[Créer des leçons](../content-creation/overview.md).

---

## Pages connexes

- [Leçons et révisions](../user-guide/lessons.md) - le déroulement d'une leçon
- [Plusieurs dépôts de contenu](content-repos.md) - connecter et gérer des sources
- [Mes leçons](../user-guide/my-lessons.md)
