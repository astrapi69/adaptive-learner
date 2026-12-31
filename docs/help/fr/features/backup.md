# Sauvegarde et restauration

Adaptive Learner peut sauvegarder l'intégralité de ton état
d'apprentissage dans un seul fichier et le restaurer sur un autre
appareil, dans une installation neuve ou après un changement de
navigateur. Tu trouves tout cela sous **Paramètres → Données**.

<!-- TODO: Screenshot - Paramètres → Données avec les boutons « Créer une sauvegarde » et « Restaurer » -->

---

## Ce que contient la sauvegarde

Une sauvegarde est un **instantané complet** : toutes les tables de
données (projets d'apprentissage, sessions, progression des
leçons, erreurs au niveau des éléments, gamification avec
XP/série/badges, missions, cartes Anki, notes et plus encore)
**plus tes propres ensembles de contenu et ceux que tu as téléchargés**.
S'y ajoute un **instantané du localStorage** (tes contributions, tes
parcours d'apprentissage personnalisés et tes préférences locales).

### Ensembles téléchargés : en entier ou comme référence

Tes propres ensembles entrent toujours en entier dans la sauvegarde. Un
ensemble que tu as téléchargé y entre comme **référence** (sa source, son
nom et sa version) quand sa source répond au moment de la sauvegarde et
le propose encore ; la restauration le télécharge alors à nouveau. Tout
autre ensemble téléchargé entre en entier : celui que sa source ne
propose plus, et celui dont la source ne répond pas, par exemple parce
que tu es hors ligne. Le fichier reste petit, et rien ne manque qui ne
pourrait pas être retéléchargé.

Pour mettre tous les ensembles téléchargés en entier dans la sauvegarde,
par exemple avant de passer à un appareil sans connexion internet,
active **Inclure le contenu téléchargé** avant de créer la sauvegarde.

**Également inclus :** les dépôts de contenu connectés, les
invitations utilisées et l'activation du Learning Repository.
En mode navigateur, les résultats de tes vérifications de contenu par
IA sont aussi inclus, le badge « Vérifié par IA » est donc conservé.

**Ne sont pas inclus**, par exemple :

- le jeton d'accès d'un dépôt privé (saisis-le à nouveau après la
  restauration) ;
- le dossier du Learning Repository, qui appartient à l'appareil ;
- en mode serveur, la progression des leçons et les enregistrements
  vocaux faits hors ligne qui ne sont pas encore arrivés au serveur ;
- les index de recherche et les listes de médias en cache, le compteur
  de la sauvegarde automatique et la position de la synchronisation LAN.

Le réglage qui indique si la sauvegarde automatique est activée est, en
revanche, inclus. En mode serveur, l'application garde en mémoire dans
ce navigateur ce qui est créé hors ligne : jusqu'à 50 modifications de
la progression des leçons et des enregistrements vocaux ; s'il y en a
davantage, les plus anciennes sont supprimées. Elle les transmet
d'elle-même quand la connexion revient pendant que l'application est
ouverte, ou au prochain démarrage avec connexion. De ce qui est créé
hors ligne, seul ce qui est déjà arrivé au serveur entre dans la
sauvegarde ; en mode serveur, ne crée donc une sauvegarde qu'une fois
que l'application, après l'apprentissage hors ligne, a de nouveau
fonctionné avec une connexion et a pu transmettre les modifications.

Avant l'export, l'application affiche un aperçu **« Ta sauvegarde
contient … »** avec le nombre d'enregistrements par domaine, afin
que tu voies avant d'enregistrer ce qui sera sauvegardé.

---

## Créer une sauvegarde

1. Ouvre **Paramètres → Données**.
2. Active **Inclure le contenu téléchargé** si la sauvegarde doit
   contenir tous les ensembles téléchargés en entier (désactivé par
   défaut, voir ci-dessus).
3. Appuie sur **Créer une sauvegarde**.
4. En mode purement navigateur, tu peux choisir directement un
   emplacement via l'API File System Access (« Enregistrer sur le
   disque ») ; si le navigateur ne le prend pas en charge,
   l'application télécharge le fichier à la place.

**Sauvegarde automatique :** en mode Local, l'application crée
d'elle-même des instantanés : toutes les 10 sessions ou tous les 7
jours, selon ce qui arrive en premier. Elle garde les trois plus
récents. Elle est activée par défaut et tu peux la désactiver. Elle ne
remplace pas une sauvegarde téléchargée.

---

## Restaurer

1. **Paramètres → Données → Restaurer**.
2. Choisis le fichier de sauvegarde.
3. L'application importe chaque table et fait défiler vers le haut
   jusqu'à un **récapitulatif par table** (ajouté / mis à jour /
   ignoré), afin que tu voies exactement ce qui a été importé.

Si quelque chose se passe mal pendant l'import, un **avis d'erreur
permanent** (toast) apparaît, qui ne disparaît pas de lui-même -
ainsi tu ne manques aucune erreur. En mode développeur
(Paramètres > Diagnostic et assistance), le message contient les détails
techniques pour un ticket GitHub.

Si la sauvegarde contient des ensembles téléchargés comme références,
la restauration se termine d'abord, puis l'application les télécharge
tant que tu es en ligne. Un ensemble que cet appareil possède
déjà n'est pas téléchargé à nouveau. Un avis nomme les ensembles qui
n'ont pas pu être téléchargés ; télécharge-les plus tard, une fois en
ligne. Une référence apporte la version actuelle de l'ensemble, pas
celle qui a été sauvegardée, et ta progression est conservée comme
après une mise à jour de l'ensemble.

Si la version actuelle d'un ensemble modifie des exercices dans lesquels
tu as de la progression, il n'est pas téléchargé : télécharge-le dans
Mon contenu, où l'application montre ce qui changerait et propose de
reprendre ce qui correspond encore. Un ensemble dont la source n'est pas
connectée sur cet appareil est nommé avec sa source ; connecte la source
dans **Paramètres > Données > Dépôts de contenu**.

Si la même leçon se trouve sur cet appareil et dans la sauvegarde,
les deux sont fusionnées : une leçon terminée reste terminée, sauf
si elle a été recommencée après cette fin. De deux leçons en
cours, c'est celle qui est allée le plus loin qui est conservée.
Les tentatives, le meilleur résultat et l'historique des
tentatives des deux côtés sont conservés.

### Fusionner ou réinitialiser

Après le choix du fichier, l'application demande comment appliquer la
sauvegarde :

- **Fusionner** est présélectionné. Cela ajoute ce qui manque à cet appareil
  et ne supprime rien. Ce que tu as supprimé après la sauvegarde revient.
- **Réinitialiser à la sauvegarde** remet cet appareil exactement dans
  l'état de la sauvegarde : ta progression, tes propres leçons et tes sets
  téléchargés. Tout ce qui a été ajouté ou modifié depuis la sauvegarde est
  supprimé et ne peut pas être récupéré. Une boîte de dialogue demande une
  confirmation avant que quoi que ce soit ne se passe.

La boîte de confirmation propose d'abord de créer une sauvegarde de
l'état actuel. Fais-la si tu pourrais vouloir récupérer quelque chose
que la réinitialisation supprime.

Une réinitialisation ne touche pas : tes clés d'IA, les autres profils
d'apprentissage de cet appareil et les listes que tous les profils
partagent (matières, catalogue de badges).

Tous les profils d'un appareil partagent les sets ; une réinitialisation
les modifie donc pour chaque profil. Un ensemble téléchargé auquel la
sauvegarde renvoie n'est pas supprimé si l'appareil l'a déjà, il n'a donc
pas besoin d'être téléchargé à nouveau.

Une réinitialisation se fait entièrement ou pas du tout. Si la sauvegarde
ne peut pas être appliquée en entier, rien n'est modifié et l'application
te le dit.

Une sauvegarde qui appartient à un autre profil ne peut être que
fusionnée : une réinitialisation remplacerait tout ton profil actif par les
données de l'autre.

Les valeurs conservées uniquement dans ce navigateur, comme les réglages
d'affichage, sont appliquées comme lors d'une fusion : ce que contient la
sauvegarde remplace les tiennes, ce qu'elle ne contient pas reste.

Un réglage modifié après la sauvegarde revient à la valeur de la sauvegarde :
la restauration ramène l'état enregistré. Deux choses ne sont jamais
écrasées : le profil avec lequel cet appareil est connecté, et le journal de
diagnostic propre à l'appareil avec son interrupteur. Une sauvegarde contient
le journal de diagnostic pour qu'on puisse le lire dans le fichier, mais la
restauration laisse intact le journal de l'appareil qui restaure. La
sauvegarde complète en un clic sous **Paramètres → Données → Export de
données** contient la même chose que la sauvegarde de **Créer une
sauvegarde** avec **Inclure le contenu téléchargé** désactivé.

---

## Import inter-identités

Tu n'as **pas** besoin d'être le même utilisateur sur le même appareil.

- **Sur un appareil vide**, le mieux est d'importer la sauvegarde dès le
  départ (voir "Sauvegarde lors de la première connexion"). L'app reprend
  alors le profil de la sauvegarde.
- **Sur un appareil où tu as déjà créé un profil**, tu peux importer la
  sauvegarde via Paramètres > Données. Si elle appartient à un autre
  profil, la fenêtre de confirmation te le signale avant l'import. La
  progression de la sauvegarde est alors rattachée à ton **profil actif**
  et fusionnée avec la tienne : la progression des leçons, les erreurs, les
  passages, les enregistrements, les projets et l'historique s'ajoutent, et
  ta propre progression est conservée. Les XP, la série et les paramètres
  sont repris de la sauvegarde. Ton profil actif reste actif ; aucun
  deuxième profil n'est créé.

---

## Sauvegarde lors de la première connexion

Au premier démarrage sur un appareil, par exemple, l'application est vide.
Tant qu'elle l'est, la page d'accueil propose **Restaurer depuis une
sauvegarde existante**. Ainsi, après un changement d'appareil ou de navigateur, tu
retrouves immédiatement ton flux d'apprentissage.

---

## Les deux modes de stockage

La sauvegarde et la restauration fonctionnent dans les **deux**
modes de stockage - serveur (API) et purement navigateur
(Dexie/IndexedDB). La sauvegarde est un **fichier `.alb`** : une
archive ZIP qui regroupe les tables de données, l'instantané du
localStorage, les ensembles de contenu qu'elle contient en entier et les
références aux autres. Les fichiers `.alb` sont
acceptés sous Paramètres > Données et sur la page d'accueil d'une
application vide. Les anciennes sauvegardes en un seul fichier
JSON s'importent toujours sans problème, tout comme les anciennes
sauvegardes qui contiennent tous les ensembles téléchargés en entier.

Une sauvegarde d'une version plus récente de l'appli est restaurée
avec tout ce que cette version connaît, puis un message indique ce
qui a été ignoré. Une sauvegarde que cette version ne peut pas
lire, parce que son format est trop récent ou que sa version est
illisible, n'est pas importée, et un message en donne la raison.

!!! note "Protection des données"
    La sauvegarde reste entièrement entre tes mains. Elle n'est
    enregistrée que là où tu la places - rien n'est envoyé à un
    serveur.

---

## Pages connexes

- [Paramètres](../user-guide/settings.md) - un aperçu de toutes les actions sur les données
- [Plusieurs dépôts de contenu](content-repos.md) - les dépôts connectés et les invitations utilisées voyagent avec la sauvegarde
