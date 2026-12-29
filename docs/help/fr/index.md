# Adaptive Learner

**Apprends comme tu apprends vraiment.**

Adaptive Learner est un compagnon d'apprentissage open source qui repose
sur un modèle à six méthodes étayé par la recherche. Tu réponds à une
évaluation de 12 questions, l'application découvre quelles méthodes te
conviennent, puis des sessions assistées par IA te guident à travers un
cycle d'apprentissage en sept étapes. L'application adapte sa façon
d'enseigner à ta façon réelle d'apprendre. Le développement est continu -
tu trouves la version actuelle sur la
[page des versions](https://github.com/astrapi69/adaptive-learner/releases).

[Essayer maintenant](https://astrapi69.github.io/adaptive-learner/){ .md-button .md-button--primary }
[GitHub](https://github.com/astrapi69/adaptive-learner){ .md-button }
[Aperçu des fonctionnalités](features/overview.md){ .md-button }

---

## Ce qui le distingue

### Six méthodes, pas une seule

La plupart des applications d'apprentissage choisissent une seule
approche - cartes mémoire, vidéo, séries ludiques - et supposent que tout
le monde apprend de la même façon. Adaptive Learner propose six méthodes
(déductive, inductive, basée sur l'erreur, dialogique, contextuelle,
adaptative par IA) et t'aide à passer de l'une à l'autre au fil de tes
progrès.

[Les six méthodes →](concept/six-methods.md)

### Un cycle d'apprentissage en sept étapes

Chaque session parcourt Entrée → Tentative → Erreur → Retour → Adapter →
Répéter → Intégrer. Une IA à double prompt évalue à chaque tour si tu es
prêt à avancer, à rester ou à revenir en arrière. Pas de chaîne de
montage - un vrai rythme cognitif.

[Le cycle en sept étapes →](concept/seven-steps.md)

### Local d'abord, avec l'IA

Une PWA publique est à ta disposition. Celle-ci fonctionne en
**mode local** : dans ton navigateur sont stockés, entre autres, ta
progression, tes statistiques, tes paramètres et tes clés d'API.
L'application de bureau a aussi un interrupteur pour le
[mode de stockage](user-guide/settings.md#mode-de-stockage). Utilise ta
propre clé IA. Installe l'application comme PWA - elle fonctionne hors
ligne pour les sessions passées et le tableau de bord.

[Premiers pas →](user-guide/getting-started.md)

### Git pour apprendre

Les sessions sont des commits. Les tendances apparaissent au fil des
semaines. Les séries comptent, mais ce n'est pas le but. Le but, ce sont
les schémas : quelle méthode fonctionne pour quel sujet, où tu investis
ton temps de réflexion, quel changement de méthode a débloqué des
progrès.

[Suivi →](concept/tracking.md)

---

## Démarrage rapide

1. **Ouvre l'application en ligne** sur
   [astrapi69.github.io/adaptive-learner](https://astrapi69.github.io/adaptive-learner/).
2. **Choisis ta langue** et saisis ton **nom et ton sujet**.
3. **Démarre ta première leçon** depuis la page Contenu - aucune clé IA
   nécessaire.
4. **Facultatif : réponds à l'évaluation de 12 questions** (~2 minutes).
5. **Facultatif : ajoute ta clé API IA** (Anthropic, OpenAI ou Gemini ;
   l'application de bureau propose aussi Perplexity) et démarre une
   session IA depuis le tableau de bord.

[Guide complet des premiers pas →](user-guide/getting-started.md)

---

## Documentation

- [**Guide utilisateur**](user-guide/getting-started.md) - pour les
  apprenants qui utilisent l'application.
- [**Concept**](concept/philosophy.md) - la réflexion pédagogique.
- [**Documentation développeur**](developer/architecture.md) - pour les
  contributeurs et les auteurs de plugins.
- [**Référence API**](api/overview.md) - pour les intégrateurs.

---

## État

Développement actif. La version actuelle et ses points forts se trouvent
sur la
[page des versions GitHub](https://github.com/astrapi69/adaptive-learner/releases) ;
l'historique complet est dans
[changelog/releases](https://github.com/astrapi69/adaptive-learner/tree/main/changelog/releases).

- **Des milliers de tests automatisés** pour le backend, les plugins et
  le frontend (Vitest), plus une suite Playwright de tests de fumée et du
  mode Dexie avant chaque version
- **11 langues d'interface, toutes entièrement traduites** (DE / EL / EN /
  ES / FR / HI / ID / JA / KO / PT / TR)
- **Plugins** pour l'évaluation, la session, le suivi, les outils, la
  ludification, anki, notebooklm, learning-repo, content-loader et les
  missions, plus un par fournisseur d'IA (Anthropic, OpenAI, Gemini,
  Perplexity)
- **Ensembles de contenu inclus** dans plusieurs langues et domaines - la
  page Contenu de l'application montre l'offre actuelle
- **Un seul modèle de domaine SQLAlchemy** (`backend/app/models/__init__.py`),
  synchronisé table par table (`sync_service.ALL_SYNC_TABLES`)
- **2 modes de stockage** (IndexedDB local / backend FastAPI), plus la
  surcouche `secrets.yaml` du lanceur de bureau
- **Licence MIT**

Code source, issues et contributions :
[github.com/astrapi69/adaptive-learner](https://github.com/astrapi69/adaptive-learner).
