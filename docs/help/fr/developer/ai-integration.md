# Intégration de l'IA

Adaptive Learner fait passer chaque conversation d'apprentissage par
jusqu'à **trois** appels IA par échange - la réponse en streaming,
l'évaluateur d'étape et (à l'étape 7) l'évaluateur de transition de sujet.
Quatre fournisseurs sont livrés d'emblée (l'un d'eux, Perplexity,
uniquement avec le backend) ; de nouveaux fournisseurs se branchent via la
famille de hooks `ai_complete*`.

## Le hook ai_complete

```python
# backend/app/hookspecs.py
@hookspec(firstresult=True)
def ai_complete(
    messages: list[dict[str, Any]],
    model: str,
    api_key: str,
    max_tokens: int = 1024,
) -> str | None:
    """Return the assistant text, or None if this plugin doesn't handle ``model``."""
```

`firstresult=True` signifie que pluggy s'arrête au premier résultat autre
que None. Chaque plugin de fournisseur vérifie le préfixe de `model` et
renvoie le texte de l'assistant si le modèle est le sien :

```python
@hookimpl
def ai_complete(
    self, messages, model, api_key, max_tokens
) -> str | None:
    if not model.startswith("claude-"):
        return None
    # ... call Anthropic API, return the text ...
```

Quatre plugins sont livrés : `ai-anthropic` (claude-*), `ai-openai`
(gpt-*), `ai-gemini` (gemini-*) et `ai-perplexity` (sonar-*). Le plugin
Perplexity n'existe que côté backend (il n'a pas de client direct pour le
navigateur) ; il sert donc le mode API, mais pas le build en mode Dexie.

## Variantes asynchrone + streaming

```python
@hookspec(firstresult=True)
async def ai_complete_async(messages, model, api_key, max_tokens) -> str:
    """Awaitable; same shape as ai_complete. v1.5.0+."""

@hookspec(firstresult=True)
def ai_complete_stream(messages, model, api_key, max_tokens):
    """Returns an async iterator of text deltas. v1.6.0+."""
```

`ai_complete_async` est utilisé par la route de session à la frontière du
cycle, étape 6→7, pour que l'évaluation de l'étape et la transition de
sujet partent en même temps via `asyncio.gather`
(`async_evaluation: true` dans `session.yaml`).

`ai_complete_stream` alimente le point d'accès SSE en streaming
`POST /api/plugins/session/{id}/message/stream`, qui émet les événements
`start` / `chunk` / `done`.

## Logique de choix du fournisseur (v1.20.0)

`_resolve_active_key()` de la route de session appelle
`services/settings.resolve_api_key(db, user_id, provider)`, qui parcourt la
chaîne à trois niveaux :

1. La variable d'environnement `ADAPTIVE_LEARNER_<PROVIDER>_API_KEY`.
2. `ai.<provider>.api_key_encrypted` / `ai.<provider>.api_key` dans
   `~/.config/adaptive_learner/secrets.yaml`.
3. `UserSettings.api_key_<provider>` déchiffré avec Fernet.
4. `None` - l'appel remonte `ai_error` à l'interface.

`resolve_default_model(db, user_id, provider)` parcourt la même chaîne pour
le modèle choisi (env > yaml > choix dans l'interface >
`DEFAULT_MODELS[provider]`).

Ensuite, `ai_complete*` part avec les valeurs résolues. Le plugin du
fournisseur concerné renvoie le texte ; les autres renvoient None
(firstresult s'arrête au premier résultat).

## Architecture à double prompt (v0.5.0) + boucle automatique (v1.4.0)

Chaque `POST /api/plugins/session/{id}/message` avec le rôle `user` fait
jusqu'à trois appels IA :

1. **Réponse d'apprentissage** - diffusée via `ai_complete_stream`. Le
   prompt système est composé par `build_prompt(project, profile,
   method, cycle_step, lang)` à partir de la matrice à 42 cellules, avec
   en plus une directive explicite « réponds dans la langue de
   l'apprenant » (`build_language_directive(lang)`, #827 - voir
   ci-dessous). `max_tokens=1024`. Le SSE émet les événements
   `start` / `chunk` / `done`.
2. **Évaluateur d'étape** - un prompt système séparé
   (`EVALUATION_SYSTEM_PROMPT`) demande à l'IA de lire l'échange et
   d'émettre un verdict JSON
   (`advance`, `confidence`, `reason`, `suggested_step`).
   `max_tokens=256`. Le verdict de l'évaluateur commande l'avance de
   `cycle_step` (à condition que `confidence ≥ 0.7`).
3. **Transition de sujet** - seulement à l'étape 7. Un troisième appel IA
   juge si le sujet a été intégré et s'il faut commencer un nouveau cycle
   sur un nouveau sous-sujet. Plafond de `max_cycles=5` par session.

Si l'évaluateur renvoie un JSON illisible, le repli déterministe de +1
s'applique (plafonné à 7) et `fallback_used=True` est enregistré.

À la frontière du cycle (étape 6 → 7), l'évaluation de l'étape et la
transition de sujet partent en même temps via `asyncio.gather` (économise
~T₂ de latence). Les mesures figurent dans le bloc `timings` de la réponse
au message (`learning_ms`, `evaluation_ms`,
`topic_transition_ms`, `total_ms`, `parallel_saved_ms`).

## La matrice de prompts à 42 cellules

`plugins/adaptive-learner-plugin-session/adaptive_learner_session/prompts.py`
contient un `dict[method, dict[step, dict[lang, str]]]` - six méthodes,
sept étapes, deux langues, 84 cellules. Chaque cellule compte 1 à 2 phrases
qui fixent le rôle de l'IA + la tâche de l'étape. Un bloc de contexte
(« Learning project: 'X' | Goal: 'Y'. Profile hint: … ») est ajouté au
moment de la composition.

Pour le mode Dexie, les prompts sont exportés tels quels vers
`frontend/src/data/session-prompts.json` et chargés par
`frontend/src/storage/ai/prompts.ts`. Même texte, même format du bloc de
contexte - aucun écart possible.

## Directive de langue de sortie (#827)

La matrice à 42 cellules n'est écrite qu'en deux langues (de / en) ; un
apprenant qui utilise une autre langue d'interface recevrait donc un prompt
anglais et une réponse en anglais. Pour corriger cela, une consigne
explicite « réponds dans la langue de l'apprenant » est ajoutée au prompt
système composé. Elle nomme la langue de l'apprenant (nom anglais +
endonyme), pour que l'IA réponde dans cette langue quelle que soit celle du
prompt lui-même, et couvre les **11** langues d'interface.

Le backend la construit dans
`plugins/adaptive-learner-plugin-session/.../prompts.py`
(`LANGUAGE_NAMES` + `build_language_directive(lang)`) ; le portage Dexie
est identique octet pour octet dans
`frontend/src/storage/ai/prompts.ts`
(`buildLanguageDirective(lang)`), si bien que les deux modes ne divergent
jamais.

## Ajouter un nouveau fournisseur

1. Crée `plugins/adaptive-learner-plugin-ai-newprovider/`. <!-- doc-ref-exempt: the directory the reader creates -->
2. Implémente le hookimpl `ai_complete` : vérifie le préfixe du modèle,
   appelle l'API HTTP du fournisseur, renvoie le texte.
3. Ajoute le fournisseur avec un modèle par défaut bon marché à
   `DEFAULT_MODELS` dans `backend/app/services/ai_caller.py` ; c'est la
   seule table (le plugin de session, les imports et la validation des
   leçons la lisent, et un test refuse une seconde copie).
4. Ajoute le nom du fournisseur à l'enum `AIProvider` dans
   `app/schemas/__init__.py`.
5. Ajoute-le à `AI_PROVIDERS` dans
   `frontend/src/lib/constants.ts`.
6. Pour la parité avec le mode Dexie : ajoute un client à
   `frontend/src/storage/ai/ai-providers.ts` et dirige les appels vers lui
   depuis `aiComplete()`.

Chaque plugin de fournisseur teste isolément son hookimpl + son appel au
fournisseur - voir `plugins/adaptive-learner-plugin-ai-anthropic/tests/`
comme modèle (l'appel HTTP au fournisseur est simulé).

## Appels directs depuis le navigateur (mode Dexie)

En mode Dexie, l'appel IA ne passe pas par le système de plugins.
`storage/ai/ai-providers.ts` envoie directement la requête HTTP. Anthropic
exige l'en-tête `anthropic-dangerous-direct-browser-access: true` pour
passer le contrôle CORS préalable ; OpenAI et Gemini acceptent d'emblée les
appels directs du navigateur.

La logique à double prompt est la même dans les deux modes -
`storage/ai/session-flow.ts` appelle `aiComplete()` deux fois et analyse le
JSON de l'évaluateur comme le fait le backend. Chaque fonction IA directe
depuis le navigateur se trouve sous `frontend/src/lib/ai/` (les moteurs
purs) et `frontend/src/storage/ai/` (les clients des fournisseurs) ; le
déploiement GitHub Pages dispose donc de toutes les fonctions IA sans
backend.

## Seuil de confiance

`step_evaluation.confidence_threshold` dans
`backend/config/plugins/session.yaml` (0.7 par défaut) décide si un vrai
verdict de l'évaluateur (sans repli) fait réellement avancer l'étape du
cycle. Plus haut, il est plus prudent ; plus bas, plus empressé. Les
verdicts de repli (échecs d'analyse) appliquent toujours l'avance de +1.

Le portage Dexie reprend cette valeur avec un 0.7 codé en dur dans
`storage/ai/session-flow.ts` ; `session-flow.test.ts` lit la valeur de
`session.yaml` et échoue quand les deux divergent. Il n'y a volontairement
aucun réglage dans l'interface : les clés sont marquées `# INTERNAL` et ne
se modifient que dans le YAML (#3436).

## Chaîne de génération d'exercices par IA (EXP-036 / AIX-01..06)

Une leçon qui ne contient que de la théorie peut recevoir des exercices
rédigés par l'IA. La chaîne est `generate -> quality-gate -> balance ->
feedback`, entièrement sous `frontend/src/lib/ai/`. Les moteurs ont la
qualité d'une bibliothèque (aucun import de l'état de l'application) et
prennent un SEAM de fournisseur, si bien que les voies Dexie (directe
depuis le navigateur) et API injectent chacune leur fonction de
complétion :

1. **Générer (AIX-01)** -
   `exercise-generation-prompt.ts` construit le prompt à partir des étapes
   de théorie de la leçon ; `generate-exercises.ts` appelle l'IA et
   `exercise-generation-parser.ts` analyse la réponse de façon défensive
   pour en faire des cartes structurellement valides (tolère une sortie
   entourée de clôtures et une prose d'introduction).
2. **Contrôle de qualité (AIX-03)** -
   `exercise-quality-gate.ts` est un filtre déterministe (sans IA) : il
   rejette les doublons, les réponses d'un seul caractère, un distracteur
   égal à la bonne réponse, une carte d'association de moins de trois
   paires, etc., et signale les problèmes mineurs comme avertissements.
3. **Équilibrer (AIX-04)** -
   `exercise-distribution.ts` réordonne les cartes (sans jamais en
   supprimer), pour qu'aucun type d'exercice ne soit surreprésenté au
   début et que le même type ne revienne pas trois fois de suite tant
   qu'un autre type est disponible. `distributionGaps()` signale les types
   absents, pour qu'un prompt de régénération puisse les mentionner.
4. **Régénérer avec un retour (AIX-05)** - le retour de l'utilisateur est
   réintégré dans le prompt pour un nouveau passage.

Un **bouton « générer des exercices »** apparaît sur les leçons qui ne
contiennent que de la théorie (AIX-02), et la **génération par lot
(AIX-06)** exécute la chaîne d'une leçon, l'une après l'autre, sur toutes
les leçons purement théoriques d'un ensemble
(`generate-exercises-for-set.ts` + `set-batch-deps.ts`) : en séquence à
cause du budget de tokens et des limites de requêtes, en indiquant la
progression, en sautant une leçon en erreur et en respectant un
`AbortSignal` (les leçons déjà générées sont conservées).

## Validation du contenu par IA (EXP-033)

Des contrôles de qualité par IA, à l'échelle d'un ensemble, pour les
contenus rédigés. L'utilisateur choisit un fournisseur + un modèle et lance
un rapport **« Vérifier avec l'IA »** :

- `content-validator.ts` construit un prompt **par lot**
  (`VALIDATION_BATCH_SIZE` cartes par appel) et analyse la réponse JSON ;
  `validation-runner.ts` orchestre les lots et agrège les résultats par
  carte derrière le même seam de fournisseur. Des garde-fous de coût
  plafonnent le nombre de cartes par exécution, et l'appelant impose une
  limite de fréquence.
- Le rapport est mis en cache dans IndexedDB et exportable en Markdown
  (`validation-markdown.ts`), avec une ligne de provenance
  « Vérifié avec: <provider> <model> » (`validation-provenance.ts`).
- Un **hachage du contenu + une signature** (`content-hash.ts`,
  `validation-signature.ts`) soutiennent un **badge « Vérifié par IA »**, si
  bien qu'un ensemble dont le contenu a changé après la vérification n'est
  plus affiché comme validé.

## Aperçu des fournisseurs configurés + Tester par fournisseur (#810)

L'onglet IA des paramètres affiche un `ConfiguredProvidersTable` - une
ligne par fournisseur avec son modèle, un **aperçu masqué de la clé** (4
premiers + points de suspension + 4 derniers caractères via
`lib/providers/maskSecret.ts`), le bouton radio du fournisseur actif et un
**bouton Tester par fournisseur**. Le test interroge le point d'accès
**models-list** du fournisseur (OpenAI `/v1/models`, Gemini
`/v1beta/models`, Anthropic `/v1/models`), **pas** un appel de
génération ; un test réussi ne coûte donc rien (#800).

L'aperçu masqué est fourni avec la charge utile des paramètres
(`key_preview_<provider>`) : calculé côté serveur en mode API, côté client
en mode Dexie, si bien que l'aperçu fonctionne dans les deux modes.

Le choix du modèle regroupe la liste en direct sous **Recommandé** +
**Tous les modèles** (`lib/ai/model-recommendations.ts`) : une petite liste
statique de FAMILLES de modèles recommandées (comparées comme préfixes
d'id, la variante la plus récente l'emporte) place en tête les mêmes 2 à 3
bons modèles pour chaque fournisseur. La liste en direct est obtenue par le
même point d'accès models-list (`storage/ai/model-discovery.ts` en mode
Dexie ; `backend/app/services/model_discovery.py` en mode API), avec un
cache sessionStorage par onglet.

## Activation des fonctionnalités (active / disabled / hidden)

Les fonctions IA sont commandées par un registre central
(`frontend/src/features/featureConfig.ts`) et le hook
`useFeatureAvailable` (`features/useFeatureAvailable.ts`), résolus à partir
d'un contexte mémoïsé `{mode, hasAiKey}`. Chaque fonction qui s'appuie sur
l'IA (démarrage/reprise de session, analyse de conversation, extraction
Anki, questions/guide NotebookLM, génération de leçons par IA,
prononciation) figure dans `NEEDS_AI_KEY` : elle apparaît comme
**active** avec une clé utilisable, **disabled** (raison
`api_key_required`) sans clé, jamais **hidden** en silence - conformément
à la politique d'état des fonctionnalités, visible mais désactivé (#335).

## Autres surfaces IA (résumé en lecture seule)

Plusieurs fonctions hors session utilisent les mêmes plugins de
fournisseurs IA via `ai_complete*` :

- **Analyseur de conversation** (phase 12 / v0.9.0+) -
  `frontend/src/chat_import/analysis.ts` découpe les transcriptions
  importées en morceaux de 16K caractères avec un recouvrement de 2
  messages, lance `ai_complete` par morceau et fusionne les résultats.
  Extrait topic / weaknesses / error_patterns / recommended_method /
  vocabulary (depuis v1.20.0). Un analyseur JSON tolérant gère les écarts
  des modèles de la classe Haiku (sortie entre clôtures, prose
  d'introduction).
- **Extraction Anki** (phase 30 / v1.17.0) - `plugins/.../
  anki/card_extraction.py` extrait des candidates de cartes mémoire d'une
  session ou d'une conversation ; la voie du vocabulaire s'exécute côté
  client sans IA quand `analysis_result.vocabulary` est rempli.
- **Questions + guide d'étude NotebookLM** (phase 32 /
  v1.19.0) - `plugins/.../notebooklm/question_generator.py`
  + `study_guide.py` ; analyseur JSON tolérant ; les questions modifiées
  par l'utilisateur ne sont pas régénérées.
- **Juge de prononciation** (phase 31 / v1.18.0) -
  `plugins/.../pronunciation.py` génère des phrases cibles + juge la
  similarité de l'audio de l'apprenant (éligibilité limitée par la
  taxonomie du sujet Langues).
