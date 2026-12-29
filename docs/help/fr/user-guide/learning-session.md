# Une session d'apprentissage

Une session est une conversation ciblée avec l'IA à travers le cycle
d'apprentissage en sept étapes. Les sessions sont courtes - 15 à 45 minutes
en général. Le bouton « Démarrer une nouvelle session » du tableau de bord
en crée une ; l'application choisit la méthode d'apprentissage (ta méthode
dominante selon l'évaluation) et l'étape de départ du cycle (en général
1 = Entrée).

Une *session* n'est pas une *leçon* : une session est cette conversation
avec l'IA à travers le cycle en sept étapes, alors qu'une leçon est une
suite de 8 à 12 exercices d'un ensemble de contenu téléchargé, jouée dans
son propre lecteur sans chat IA. Voir
[Leçons de contenu et révisions](lessons.md).

## Les sept étapes

| # | Étape | Ce qui se passe |
|---|---|---|
| 1 | Entrée | L'IA présente la nouvelle matière dans le style de la méthode active |
| 2 | Tentative | Tu appliques ce que tu viens d'apprendre - l'IA pose une tâche |
| 3 | Erreur | Une erreur apparaît ; l'IA la marque avec précision |
| 4 | Retour | L'IA explique la correction en profondeur |
| 5 | Adapter | Tu ajustes ta démarche ; l'IA peut reformuler |
| 6 | Répéter | Une nouvelle tâche qui exerce le même concept |
| 7 | Intégrer | L'IA relie la matière du jour à un contexte plus large |

Le cycle est un *cadre*, pas une chaîne de montage. Les étapes peuvent se
répéter, être sautées ou même revenir en arrière quand ton dernier message
montre une confusion. L'IA juge à chaque échange et la barre de
progression de l'application se met à jour en conséquence.

[Le cycle en détail](../concept/seven-steps.md)

## Comment l'IA te guide

Chaque message que tu envoies déclenche jusqu'à trois appels IA :

1. **La réponse d'apprentissage** - diffusée token par token via SSE. Tu
   vois le curseur (▍) pendant que l'assistant réfléchit ; les tokens
   arrivent dans la bulle au fur et à mesure (pas de texte d'attente
   « Réflexion... »). Le prompt système est composé à partir d'une matrice
   de 42 cases (6 méthodes × 7 étapes) ; une étape Entrée déductive est
   donc très différente d'une étape Répéter contextuelle.
2. **L'évaluateur d'étape** - un deuxième appel IA lit l'échange et décide
   si tu es prêt à avancer. Il renvoie `advance`, `confidence`, `reason`,
   `suggested_step`. L'application applique la suggestion quand la
   confiance est ≥ 0,7.
3. **L'évaluateur de changement de sujet** (seulement à l'étape 7) - un
   troisième appel IA décide si le sujet est intégré. Si oui ET si
   `continue_recommended` est vrai, un nouveau cycle démarre
   automatiquement avec un nouveau sous-sujet (auto-boucle, 5 cycles au
   maximum par session).
   Application de bureau seulement. Dans la version navigateur, la session
   reste à l'étape 7.

Quand tu passes à la suite, un court message indique « Passage à : ... »,
et la raison donnée par l'IA figure sous le nom de l'étape, en haut. Dans
l'application de bureau, un nouveau cycle commence par un message de l'IA
qui débute par « Cycle N ».

**Voix activée / désactivée** - un bouton de lecture (▶) à côté de chaque
réponse de l'IA la lit à voix haute ; un bouton microphone (🎤) au champ de
saisie te permet de dicter ; les transcriptions provisoires remplissent le
champ de texte, pour que tu puisses les relire avant d'envoyer. Les deux
utilisent la Web Speech API ; tu les actives sous Paramètres >
Apprentissage > Lecture à voix haute et dictée.

## Indicateur de progression du cycle

En haut de la page Session se trouve une bande à sept étapes. L'étape
actuelle est mise en évidence dans la couleur d'accent de ton thème ; les
étapes passées sont teintées plus légèrement ; les étapes à venir n'ont pas
de remplissage. Quand l'évaluateur te fait avancer (ou reculer !), la bande
s'anime pour rendre le passage visible.

Sur mobile (≤ 768 px), la bande devient une seule ligne horizontale de
petites étapes pour gagner de la place en hauteur.

## Recommandations de changement de méthode

Parfois, la méthode active ne prend tout simplement pas. Après trois
sessions où ta note de « compréhension » ne progresse pas et où ta note de
« stress » reste élevée, l'application affiche la bannière **« Changement
de méthode recommandé »** avec une autre méthode. **Changer de méthode**
enregistre la nouvelle méthode pour la session en cours ; **Garder la
méthode actuelle** ferme la bannière.

Une nouvelle session recommence avec la méthode la plus forte de ton profil
d'apprentissage. Pour changer cela durablement, refais le profil
d'apprentissage sous **Paramètres > Apprentissage**. La bannière peut
revenir si la tendance continue.

Les deux modes de stockage (serveur + local) prennent en charge les
recommandations de changement de méthode.

## Évaluer et terminer une session

La page Session a un bouton « Terminer la session ». Avant la fin de la
session, tu remplis une courte évaluation : compréhension, stress et
adéquation de la méthode sur une échelle de 1 à 5, plus une **note en
texte enrichi** facultative (TipTap : gras, italique, listes, blocs de
code avec coloration syntaxique, liens). La note est à toi - l'IA ne la lit
pas.

Les notes + le résumé du parcours sur plusieurs cycles deviennent une ligne
`ProgressCommit` - l'instantané d'une session, à la manière de Git.
Terminer une session rapporte des XP (50 de base × multiplicateur de
série, plus des bonus par cycle), vérifie si tu as gagné de nouveaux badges
et met à jour ta série. Voir [Progrès](progress.md),
[Tableau de bord](dashboard.md) et le
[concept de suivi](../concept/tracking.md).
