# Les six méthodes d'apprentissage

Chaque méthode a une posture, une force, une faiblesse et un style
caractéristique que l'IA adopte pendant les sessions. La matrice de
prompts à 42 cellules (6 méthodes × 7 étapes) met ces postures en œuvre
pour chaque étape du cycle.

## Déductive

**Posture** : la théorie d'abord. Énoncer la règle en entier, la montrer
sur des exemples, puis demander à l'apprenant de l'appliquer.

**Forte quand** : le sujet a des règles nettes et formulables (grammaire
formelle, démonstrations mathématiques, systèmes de types). L'apprenant
accepte déjà que des règles régissent le domaine et veut les assimiler
efficacement.

**Faible quand** : les règles sont floues, contestées ou dépendantes du
contexte. Un enseignement purement déductif du « bon goût » ou de la
« clarté » tombe à plat - l'apprenant doit voir beaucoup d'exemples avant
que le schéma implicite se cristallise.

**Style de l'IA** : précis, structuré, complet. Elle énonce la règle en
langage simple, la montre sur des exemples types entièrement résolus,
puis demande à l'apprenant de résoudre un nouveau cas.

## Inductive

**Posture** : les exemples d'abord. Montrer trois à quatre exemples bien
choisis du même phénomène et laisser l'apprenant en tirer lui-même la
règle. Ne révéler la règle qu'une fois que l'apprenant a formé une
hypothèse.

**Forte quand** : la reconnaissance de schémas est justement la
compétence cognitive que l'apprenant doit développer. L'apprentissage des
langues, la théorie musicale, la tactique aux échecs, l'intuition en
apprentissage automatique - tous profitent d'une pratique inductive.

**Faible quand** : la vitesse compte. Le chemin inductif est plus lent
que le déductif quand la règle est simple et sans ambiguïté. « Libère
toujours ta mémoire » n'a pas besoin de trois exemples ; il suffit de le
dire.

**Style de l'IA** : elle présente les exemples côte à côte, se retient
d'expliquer et demande « quel schéma vois-tu ? » ou « quel est l'élément
suivant de cette série ? ».

## Basée sur l'erreur

**Posture** : provoquer des erreurs, puis en tirer des leçons. Poser des
tâches conçues exprès pour faire tomber l'apprenant dans les pièges
classiques du sujet. Expliquer ensuite *pourquoi* le piège est si
tentant.

**Forte quand** : le sujet a des pièges bien connus (accord du verbe avec
le sujet dans les longues phrases, erreurs de décalage d'une unité dans
les boucles, sophismes courants dans l'argumentation). L'apprenant gagne
à sentir l'attrait du piège avant de comprendre le mécanisme correctif.

**Faible quand** : l'apprenant est fragile, anxieux ou débutant. Sans un
cadre soigné, la « frustration productive » peut basculer en « je suis
nul à ça ». Dans cette méthode, le prompt `step 3 (Error)` de l'IA dit
explicitement « diagnostique avec précision, sans enrober » - c'est un
choix pédagogique, pas un défaut de caractère.

**Style de l'IA** : elle affronte l'erreur de face, puis explique son
mécanisme en profondeur. « C'est le piège classique X - tu y es tombé à
cause de Y. Voici pourquoi il est si tentant. »

## Dialogique

**Posture** : un échange en forme de conversation, avec peu de pression.
Présenter les tâches comme des invitations, pas comme des tests.
Confirmer explicitement ce qui est juste avant de corriger. Laisser
l'apprenant coconduire.

**Forte quand** : l'apprenant est anxieux, a une confiance fragile ou se
heurte à un mur. Le ton détendu lui rend la main. Forte aussi quand le
sujet lui-même relève de la conversation (rhétorique, débat, prise de
parole).

**Faible quand** : l'apprenant veut des consignes directes et que la
formule « tu veux essayer ? » le frustre. Certains apprenants perçoivent
les prompts dialogiques comme évasifs.

**Style de l'IA** : chaleureux, curieux, peu dense. Elle demande
« qu'est-ce qui t'a mené là ? » avant de corriger. Elle confirme
explicitement ce qui est partiellement juste. Elle propose de changer de
rythme ou de point d'attention.

## Contextuelle

**Posture** : les situations réelles d'abord. Installer une situation
concrète où le sujet est immédiatement nécessaire ; la théorie ne vient
qu'après que l'apprenant a essayé d'agir dans le scénario.

**Forte quand** : le sujet est appliqué ou propre à un domaine
(communication professionnelle, raisonnement clinique, compromis
d'ingénierie). L'apprenant doit sentir la pression de la situation pour
comprendre quel levier théorique compte vraiment.

**Faible quand** : le sujet est réellement abstrait (théorie des
ensembles, logique formelle, théorie musicale hors contexte). Forcer un
scénario rend la leçon artificielle.

**Style de l'IA** : elle plante le décor. « Tu es à la porte d'une
réunion avec un client et on te demande… ». Elle demande à l'apprenant sa
prochaine action concrète. Elle montre les conséquences à l'intérieur du
scénario.

## Adaptative par IA

**Posture** : l'IA choisit à chaque tour. Elle lit le profil et
l'historique de la session, et sélectionne celle des cinq autres méthodes
qui convient à *cet échange*. Elle justifie son choix en une phrase.

**Forte quand** : l'apprenant a un profil équilibré (sans méthode
dominante) ou se trouve dans une session où plusieurs méthodes pourraient
fonctionner. Forte aussi pour les apprenants avancés, capables de dire
quand une méthode ne prend pas.

**Faible quand** : l'apprenant veut un style d'enseignement stable et
prévisible. Le changement constant de méthode peut sembler nerveux s'il
n'est pas bien justifié à chaque tour.

**Style de l'IA** : conscient de sa propre démarche. Elle nomme la
méthode qu'elle choisit (« Essayons de façon inductive... »), l'applique
fidèlement et en change quand le signal indique que cela ne marche pas.

## Comment l'application met chacune en œuvre

Les six méthodes ne sont pas de simples étiquettes. Chacune commande une
personnalité d'IA distincte via la **matrice de prompts à 42 cellules**
dans `plugins/.../session/prompts.py` : un prompt par paire (méthode,
étape), six méthodes × sept étapes. Un prompt d'Entrée déductif commence
par la règle et demande des exemples ; un prompt d'Entrée contextuel
commence par une situation réelle et demande comment l'apprenant s'y
prendrait. La même étape, une texture complètement différente.

La matrice est exportée telle quelle vers
`frontend/src/data/session-prompts.json` pour la parité avec le mode
Dexie - aucun écart possible entre les deux modes de stockage.

## Choisir parmi elles

Ton évaluation te donne un profil sur les six méthodes. C'est avec la
méthode dominante que commencent les nouvelles sessions. Mais :

- L'**évaluateur d'étape** (double prompt) peut suggérer de rester,
  d'avancer ou - rarement - de reculer, pour chaque étape du cycle.
- L'**heuristique de changement de méthode** détecte la stagnation (trois
  sessions de compréhension stable + stress élevé) et affiche une
  bannière « Changement de méthode recommandé » dans les deux modes
  de stockage.
- Pour commencer avec une méthode précise, clique sur **Démarrer** sur une
  carte sous **Pratique espacée** dans le tableau de bord : la session suit
  alors la méthode indiquée sur la carte.

Le but est de changer de méthode, pas de lui être fidèle. Un apprenant
qui a utilisé cinq des six méthodes au fil de son histoire avec Adaptive
Learner dispose d'une boîte à outils mentale plus riche que celui qui
s'est enfermé à jamais dans la déductive.
