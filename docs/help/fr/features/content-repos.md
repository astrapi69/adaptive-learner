# Plusieurs dépôts de contenu

Les leçons proviennent de **dépôts de contenu** - des dépôts
GitHub publics qui regroupent des ensembles de leçons
structurés. Tu n'es pas limité au catalogue officiel : Adaptive
Learner peut charger plusieurs dépôts en même temps, en connecter
de personnels et en recommander de curatés (EXP-023).

<!-- TODO: Screenshot - Paramètres → Données → section Dépôts de contenu avec le dépôt officiel + un dépôt personnel -->

---

## Le dépôt officiel

Le dépôt officiel
[`astrapi69/adaptive-learner-content`](https://github.com/astrapi69/adaptive-learner-content)
est toujours chargé et ne peut pas être retiré. Il fournit le
catalogue standard maintenu (cours de langues, bases de Python,
psychologie et plus encore). Dans la Vue en grille de **Mon contenu**,
les ensembles qui en proviennent portent le badge de source **GitHub**.

De plus, une sélection de leçons est directement **intégrée** à
l'application (Intégré), afin que le site public GitHub Pages
affiche immédiatement des contenus même sans connexion réseau. Si
un ensemble existe à la fois en version intégrée et dans le dépôt
officiel, la version la plus élevée l'emporte ; en cas d'égalité,
la variante GitHub est privilégiée.

---

## Connecter un dépôt personnel

Sous **Paramètres → Données → Dépôts de contenu**, tu ajoutes une
URL de dépôt GitHub. L'application vérifie automatiquement le
dépôt (voir *Niveaux de confiance* ci-dessous), synchronise le
catalogue de leçons et le stocke localement dans le même cache
que les contenus officiels (système de fichiers en mode serveur,
IndexedDB en mode purement navigateur).

- **Synchronisation manuelle et automatique.** Tu peux à tout
  moment appuyer sur « Synchroniser maintenant » ; de plus, chaque
  dépôt se met à jour de lui-même quand tu ouvres l'application en ligne
  et que sa dernière synchronisation date de plus de 24 heures.
- **Badge de confiance.** Dans la Vue en grille de **Mon contenu**, les
  ensembles issus de ton dépôt portent un badge qui indique son degré de
  confiance (voir *Niveaux de confiance* ci-dessous).

---

## Gérer plusieurs dépôts

Tu peux connecter autant de dépôts que tu veux. Dans la liste sous
**Paramètres → Données**, tu peux :

- **Ajouter** via l'URL du dépôt,
- **Retirer** (le dépôt officiel reste protégé),
- **Réorganiser** avec **Monter** et **Descendre** - l'ordre détermine
  la **priorité**. Si deux de tes dépôts contiennent le même ensemble,
  celui placé plus bas l'emporte dans la version navigateur, et ton
  propre dépôt l'emporte toujours sur le dépôt officiel. Dans
  l'application de bureau avec son propre backend, la version la plus
  élevée de l'ensemble l'emporte, et l'ordre ne compte qu'en cas
  d'égalité.

Les installations plus anciennes avec un seul dépôt connecté sont
automatiquement reprises dans le nouvel affichage en liste.

---

## Partager des dépôts

Tu peux transmettre un dépôt par **lien profond** et **code QR**.
Un lien de la forme `/add-repo?...` ouvre directement chez le
destinataire la boîte de dialogue « Ajouter un dépôt » avec l'URL
pré-remplie ; le code QR fait de même sur le smartphone. Tu
partages ainsi un cours avec ton groupe d'apprentissage sans
ressaisie manuelle.

Pour partager un seul ensemble, utilise le bouton **Partager** à
côté de lui. Un ensemble du dépôt officiel, ou d'un dépôt
recommandé, reçoit un lien court de la forme `/content/set/<id>`.
Il ouvre directement l'ensemble ; si l'ensemble provient d'un dépôt
que le destinataire n'a pas encore ajouté, l'app propose de
l'ajouter. Le lien reste valable tant que l'ensemble garde son
identifiant. Tout autre ensemble reçoit un lien `/add-repo` qui
ajoute d'abord son dépôt.

<!-- TODO: Screenshot - Boîte de dialogue de partage avec code QR -->

---

## Niveaux de confiance

Chaque dépôt connecté passe par une **validation technique
automatique** qui s'exécute à nouveau à chaque synchronisation. Il
en résulte un niveau de confiance :

| Niveau | Signification |
|---|---|
| **0** | Pas encore validé ou vérification échouée. |
| **1** | Techniquement valide : au moins une leçon, aucun contenu exécutable. |
| **3** | **Officiellement recommandé** - issu de la liste de recommandations curatée. |

La validation est purement technique (structure + sécurité). Une
évaluation de contenu/communautaire (confiance 2) nécessite un
service backend partagé et est actuellement reportée.

---

## Dépôts recommandés

Le dépôt officiel gère une liste curatée
(`recommended-repos.json`). Sous **Paramètres → Données**, il en
résulte une section Découvrir où tu ajoutes des dépôts recommandés
en **un clic**. Ils apparaissent avec le badge **Officiel**
(confiance 3).

---

## Enregistrer ton propre dépôt

Sous **Paramètres → Données → Sources**, **Enregistrez votre dépôt**
propose ton propre dépôt de contenu pour le répertoire officiel
(`recommended-repos.json`) que lit la recherche entre dépôts.

1. Choisis l'un de tes dépôts connectés, ou saisis son URL GitHub et
   sa branche, puis donne-lui un titre et, si tu veux, une description
   d'une ligne.
2. **Préparer la soumission** : l'application récupère le commit
   actuel du dépôt, lance la même vérification technique que pour
   connecter un dépôt, lit les paires de langues dans le
   `search-index.json` du dépôt et affiche l'entrée de répertoire
   terminée. Un statut t'indique si l'entrée est *Validé localement* ou
   *En attente ; la CI validera*.
3. Envoie-la par l'un de deux chemins :
    - **Copier l'entrée** et **Ouvrir le répertoire pour proposer** :
      GitHub ouvre le fichier du répertoire en édition ; colle l'entrée
      dans le tableau et choisis « Propose changes ». GitHub crée le
      fork pour toi. Aucun token n'est nécessaire.
    - **Créer une demande de fusion** : avec un token GitHub
      (Paramètres → Intégrations), l'application ouvre elle-même le
      pull request et te montre son lien. Cela n'existe que dans la
      version navigateur de l'application ; dans l'application de
      bureau, le bouton reste visible mais désactivé.

Le pull request est visible publiquement sur GitHub dès qu'il existe.
Un mainteneur l'examine et le fusionne si la CI du répertoire a validé
avec succès le commit épinglé et si l'entrée convient.

---

## Évaluations locales

Tu peux attribuer localement des **étoiles** à chaque dépôt. Cette
évaluation est purement privée et n'est enregistrée que sur ton
appareil - elle t'aide à organiser tes propres sources. Les
évaluations à l'échelle de la communauté nécessitent elles aussi
un service backend partagé et sont reportées.

---

## Dépôts privés et de coach

Un dépôt peut être privé (par exemple celui d'un enseignant). Pour
cela, tu déposes pour chaque dépôt un **jeton d'accès personnel**.
Le jeton est conservé localement (localStorage) et ne fait
délibérément **pas** partie de la configuration exportable, afin
qu'il ne soit pas transmis par inadvertance lors du partage des
paramètres.

---

## Pages connexes

- [Navigateur de contenu](content-browser.md) - trouver, filtrer, télécharger des ensembles
- [Créer des leçons](../content-creation/overview.md) - contribuer ses propres contenus
- [Sauvegarde et restauration](backup.md) - les dépôts connectés et les invitations utilisées voyagent avec la sauvegarde
