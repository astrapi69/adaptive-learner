<!-- Translation: AI-generated, pending native review -->

# Integração de IA

O Adaptive Learner executa cada conversa de aprendizagem através de
até **três** chamadas de IA por ciclo de pedido-resposta - a
resposta em streaming, o avaliador de passo e (no passo 7) o
avaliador de transição de tópico. Quatro fornecedores são incluídos
de série (um deles, o Perplexity, só no backend); novos fornecedores
conectam-se via a família de hooks `ai_complete*`.

## O hook ai_complete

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

`firstresult=True` significa que o pluggy para no primeiro retorno
não-None. Cada plugin de fornecedor verifica o prefixo `model` e
retorna o texto do assistente se possuir o modelo:

```python
@hookimpl
def ai_complete(
    self, messages, model, api_key, max_tokens
) -> str | None:
    if not model.startswith("claude-"):
        return None
    # ... chamar a API Anthropic, retornar o texto ...
```

Quatro plugins são incluídos: `ai-anthropic` (claude-*), `ai-openai`
(gpt-*), `ai-gemini` (gemini-*) e `ai-perplexity` (sonar-*). O plugin
Perplexity existe só no backend (não tem cliente direto no
navegador), por isso serve o modo API, mas não a compilação em modo
Dexie.

## Variantes async + streaming

```python
@hookspec(firstresult=True)
async def ai_complete_async(messages, model, api_key, max_tokens) -> str:
    """Aguardável; mesma forma que ai_complete. v1.5.0+."""

@hookspec(firstresult=True)
def ai_complete_stream(messages, model, api_key, max_tokens):
    """Retorna um iterador assíncrono de deltas de texto. v1.6.0+."""
```

`ai_complete_async` é usado pela rota de sessão no limite de ciclo
passo 6→7 para que a avaliação de passo + transição de tópico
disparem concorrentemente via `asyncio.gather`
(`async_evaluation: true` em `session.yaml`).

`ai_complete_stream` alimenta o endpoint SSE de streaming
`POST /api/plugins/session/{id}/message/stream` que emite eventos
`start` / `chunk` / `done`.

## Lógica de seleção de fornecedor (v1.20.0)

O `_resolve_active_key()` da rota de sessão chama
`services/settings.resolve_api_key(db, user_id, provider)` que
percorre a cadeia de três camadas:

1. Variável de ambiente `ADAPTIVE_LEARNER_<PROVIDER>_API_KEY`.
2. `ai.<provider>.api_key_encrypted` / `ai.<provider>.api_key` em
   `~/.config/adaptive_learner/secrets.yaml`.
3. `UserSettings.api_key_<provider>` desencriptado com Fernet.
4. `None` - a chamada apresenta `ai_error` na interface.

`resolve_default_model(db, user_id, provider)` percorre a mesma
cadeia para a substituição do modelo (env > yaml > substituição UI >
`DEFAULT_MODELS[provider]`).

Depois `ai_complete*` dispara com os valores resolvidos. O plugin
do fornecedor correspondente retorna o texto; os outros retornam
None (firstresult para no primeiro acerto).

## Arquitetura de duplo prompt (v0.5.0) + auto-loop (v1.4.0)

Cada `POST /api/plugins/session/{id}/message` para um papel
`user` faz até três chamadas de IA:

1. **Resposta de aprendizagem** - em streaming via `ai_complete_stream`.
   Prompt do sistema composto por `build_prompt(project, profile,
   method, cycle_step, lang)` a partir da matriz de 42 células, com
   uma diretiva explícita "responde no idioma do aprendente"
   acrescentada (`build_language_directive(lang)`, #827 - ver abaixo).
   `max_tokens=1024`. SSE emite eventos `start` / `chunk` /
   `done`.
2. **Avaliador de passo** - prompt de sistema separado
   (`EVALUATION_SYSTEM_PROMPT`) pedindo à IA para ler a troca e
   emitir um veredicto JSON (`advance`, `confidence`, `reason`,
   `suggested_step`). `max_tokens=256`. O veredicto do avaliador
   dirige o avanço de `cycle_step` (com condição de
   `confidence ≥ 0.7`).
3. **Transição de tópico** - apenas no passo 7. Uma terceira
   chamada de IA julga se o tópico foi integrado e se deve iniciar
   um novo ciclo num novo subtópico. Limite de `max_cycles=5` por
   sessão.

Se o avaliador retornar JSON inanalisável, o avanço determinístico
+1 entra em ação (limitado a 7) e `fallback_used=True` fica
registado.

O limite de ciclo (passo 6 → 7) dispara avaliação de passo +
transição de tópico concorrentemente via `asyncio.gather` (poupa
~T₂ de latência). Retornado no bloco `timings` da resposta de
mensagem (`learning_ms`, `evaluation_ms`, `topic_transition_ms`,
`total_ms`, `parallel_saved_ms`).

## A matriz de 42 prompts

`plugins/adaptive-learner-plugin-session/adaptive_learner_session/prompts.py`
contém um `dict[method, dict[step, dict[lang, str]]]` - seis
métodos, sete passos, dois idiomas, 84 células. Cada célula tem
1 a 2 frases definindo o papel da IA + a tarefa do passo. Um
bloco de contexto ("Learning project: 'X' | Goal: 'Y'. Profile
hint: …") é acrescentado no momento da composição.

Para o modo Dexie, os prompts são exportados verbatim para
`frontend/src/data/session-prompts.json` e carregados por
`frontend/src/storage/ai/prompts.ts`. Mesmo texto, mesmo formato de
bloco de contexto - sem possibilidade de divergência.

## Diretiva do idioma da resposta (#827)

A matriz de 42 células está escrita em apenas dois idiomas (de / en),
por isso um aprendente que usa um dos outros idiomas da interface
receberia um prompt em inglês e uma resposta em inglês. Para corrigir
isso, é acrescentada ao prompt de sistema composto uma instrução
explícita "responde no idioma do aprendente". Ela nomeia o idioma do
aprendente (nome em inglês + endónimo), para que a IA responda nele
seja qual for o idioma em que o próprio prompt está escrito, e cobre
todos os **11** idiomas da interface.

O backend constrói-a em
`plugins/adaptive-learner-plugin-session/.../prompts.py`
(`LANGUAGE_NAMES` + `build_language_directive(lang)`); a porta Dexie é
idêntica byte a byte em `frontend/src/storage/ai/prompts.ts`
(`buildLanguageDirective(lang)`), por isso os dois modos nunca
divergem.

## Adicionar um novo fornecedor

1. Criar `plugins/adaptive-learner-plugin-ai-newprovider/`. <!-- doc-ref-exempt: the directory the reader creates -->
2. Implementar o hookimpl `ai_complete`: verificar o prefixo do
   modelo, chamar a API HTTP do fornecedor, retornar o texto.
3. Adicionar o fornecedor com um modelo padrão económico a
   `DEFAULT_MODELS` em `backend/app/services/ai_caller.py`; é a única
   tabela (leem-na o plugin de sessão, as importações e a validação
   de lições, e um teste rejeita uma segunda cópia).
4. Adicionar o nome do fornecedor ao enum `AIProvider` em
   `app/schemas/__init__.py`.
5. Adicioná-lo a `AI_PROVIDERS` em
   `frontend/src/lib/constants.ts`.
6. Para paridade no modo Dexie: adicionar um cliente a
   `frontend/src/storage/ai/ai-providers.ts` e roteá-lo a partir de
   `aiComplete()`.

Cada plugin de fornecedor testa o seu hookimpl + chamada de
fornecedor em isolamento - consulte
`plugins/adaptive-learner-plugin-ai-anthropic/tests/` para um
modelo (a chamada HTTP do fornecedor é simulada).

## Chamadas diretas do navegador (modo Dexie)

No modo Dexie a chamada de IA não passa pelo sistema de plugins.
`storage/ai/ai-providers.ts` faz o pedido HTTP diretamente. O
Anthropic requer o cabeçalho
`anthropic-dangerous-direct-browser-access: true` para limpar a
preflight CORS; o OpenAI e o Gemini aceitam chamadas diretas do
navegador de série.

A lógica de duplo prompt é a mesma em ambos os modos -
`storage/ai/session-flow.ts` chama `aiComplete()` duas vezes e analisa
o JSON do avaliador da mesma forma que o backend. Todas as
funcionalidades de IA diretas do navegador vivem em
`frontend/src/lib/ai/` (os motores puros) e
`frontend/src/storage/ai/` (os clientes dos fornecedores), por isso a
instalação no GitHub Pages oferece toda a superfície de IA sem
backend.

## Limiar de confiança

`step_evaluation.confidence_threshold` do
`backend/config/plugins/session.yaml` (padrão 0.7) condiciona se um veredicto
real do avaliador (não fallback) realmente move o passo do ciclo.
Defina mais alto para ser mais conservador, mais baixo para ser
mais ágil. Os veredictos de fallback (falhas de análise) aplicam
sempre o avanço +1 independentemente.

A porta Dexie espelha isso com um 0.7 fixo em
`storage/ai/session-flow.ts`; `session-flow.test.ts` lê o valor de
`session.yaml` e falha quando os dois divergem. De propósito, não há
nenhuma definição na interface: as chaves são `# INTERNAL` e só se
editam no YAML (#3436).

## Pipeline de geração de exercícios com IA (EXP-036 / AIX-01..06)

Uma lição só com teoria pode receber exercícios escritos pela IA. O
pipeline é `generate -> quality-gate -> balance -> feedback`, todo em
`frontend/src/lib/ai/`. Os motores têm qualidade de biblioteca (sem
importações de estado da aplicação) e recebem o fornecedor por uma
costura (SEAM), para que os caminhos Dexie (direto do navegador) e API
injetem cada um a sua própria função de completação:

1. **Gerar (AIX-01)** - `exercise-generation-prompt.ts` constrói o
   prompt a partir dos passos de teoria da lição;
   `generate-exercises.ts` chama a IA e
   `exercise-generation-parser.ts` analisa a resposta de forma
   defensiva e produz cartões estruturalmente válidos (tolera saída
   delimitada e prosa de preâmbulo).
2. **Gate de qualidade (AIX-03)** - `exercise-quality-gate.ts` é um
   filtro determinístico (sem IA): rejeita duplicados, respostas de um
   único caractere, um distrator igual à resposta certa, um cartão de
   correspondência com menos de três pares, etc., e assinala problemas
   ligeiros como avisos.
3. **Equilibrar (AIX-04)** - `exercise-distribution.ts` reordena
   (nunca apaga) os cartões, para que nenhum tipo de exercício fique
   sobrerrepresentado no início e o mesmo tipo não se repita três vezes
   seguidas enquanto houver outro tipo disponível.
   `distributionGaps()` indica os tipos ausentes, para que um prompt de
   regeneração os possa mencionar.
4. **Regenerar com feedback (AIX-05)** - o feedback do utilizador é
   incorporado no prompt para mais uma passagem.

Nas lições só com teoria aparece um **botão "Gerar exercícios"**
(AIX-02), e a **geração em lote (AIX-06)** executa o pipeline por
lição, em sequência, sobre todas as lições só com teoria de um conjunto
(`generate-exercises-for-set.ts` + `set-batch-deps.ts`): em sequência
por causa do orçamento de tokens e dos limites de pedidos, com
indicação do progresso, saltando uma lição que dê erro e respeitando um
`AbortSignal` (as lições já geradas são mantidas).

## Validação de conteúdo com IA (EXP-033)

Verificações de qualidade com IA sobre um conjunto inteiro, para
conteúdo de autoria própria. O utilizador escolhe um fornecedor + um
modelo e executa um relatório **"Verificar com IA"**:

- `content-validator.ts` constrói um prompt **em lotes**
  (`VALIDATION_BATCH_SIZE` cartões por chamada) e analisa a resposta
  JSON; `validation-runner.ts` orquestra os lotes e agrega os
  resultados por cartão atrás da mesma costura de fornecedor. Proteções
  de custo limitam os cartões por execução, e o local da chamada impõe
  um limite de frequência.
- O relatório fica em cache no IndexedDB e pode ser exportado para
  Markdown (`validation-markdown.ts`), com uma linha de proveniência
  "Checked with: <provider> <model>" (`validation-provenance.ts`).
- Um **hash do conteúdo + assinatura** (`content-hash.ts`,
  `validation-signature.ts`) sustenta um **emblema "Verificado por
  IA"**, para que um conjunto cujo conteúdo mudou depois da verificação
  deixe de aparecer como validado.

## Vista geral dos fornecedores configurados + teste por fornecedor (#810)

O separador IA das Configurações mostra uma
`ConfiguredProvidersTable` - uma linha por fornecedor com o seu modelo,
uma **pré-visualização mascarada da chave** (primeiros 4 +
reticências + últimos 4 via `lib/providers/maskSecret.ts`), o botão de opção do
fornecedor ativo e um **botão Testar por fornecedor**. O teste chama o
endpoint da **lista de modelos** do fornecedor (OpenAI `/v1/models`,
Gemini `/v1beta/models`, Anthropic `/v1/models`), **não** uma chamada
de geração, por isso um teste bem-sucedido não custa nada (#800).

A pré-visualização mascarada vem no payload das configurações
(`key_preview_<provider>`): calculada do lado do servidor no modo API
e do lado do cliente no modo Dexie, por isso a vista geral funciona em
ambos os modos.

O seletor de modelos agrupa a lista em tempo real em **Recomendados** +
**Todos os modelos** (`lib/ai/model-recommendations.ts`): uma pequena
lista estática de FAMÍLIAS de modelos recomendadas (comparadas como
prefixos de id, ganha a variante com a data mais recente) põe os mesmos
2-3 bons modelos no topo para cada fornecedor. A lista em tempo real é
descoberta através do mesmo endpoint da lista de modelos
(`storage/ai/model-discovery.ts` no modo Dexie;
`backend/app/services/model_discovery.py` no modo API), com uma cache
em sessionStorage por separador.

## Controlo das funcionalidades (active / disabled / hidden)

As funcionalidades de IA são controladas por um registo central
(`frontend/src/features/featureConfig.ts`) e pelo hook
`useFeatureAvailable` (`features/useFeatureAvailable.ts`), resolvidos a
partir de um contexto memoizado `{mode, hasAiKey}`. Todas as
funcionalidades apoiadas em IA (iniciar/retomar sessão, análise de
conversas, extração de Anki, perguntas/guia NotebookLM, geração de
lições com IA, pronúncia) estão em `NEEDS_AI_KEY`: aparecem como
**active** com uma chave utilizável, **disabled** (motivo
`api_key_required`) sem ela, e nunca **hidden** em silêncio - de acordo
com a política de estados "visível mas desativado" (#335).

## Outras superfícies de IA (resumo apenas de leitura)

Várias funcionalidades não relacionadas com sessões usam os mesmos
plugins de fornecedor de IA via `ai_complete*`:

- **Analisador de conversa** (Fase 12 / v0.9.0+) -
  `frontend/src/chat_import/analysis.ts` divide transcrições
  importadas em fragmentos de 16K chars com sobreposição de 2
  mensagens, dispara `ai_complete` por fragmento, funde
  resultados. Extrai tópico / pontos fracos / error_patterns /
  método recomendado / vocabulário (desde v1.20.0). Analisador
  JSON tolerante lida com comportamento irregular de modelos Haiku
  (saída delimitada, prosa de preâmbulo).
- **Extração de Anki** (Fase 30 / v1.17.0) - `plugins/.../
  anki/card_extraction.py` extrai candidatos a flashcard de uma
  sessão ou conversa; o caminho de vocabulário corre no lado do
  cliente sem IA quando `analysis_result.vocabulary` está
  preenchido.
- **Questões de estudo + guia NotebookLM** (Fase 32 /
  v1.19.0) - `plugins/.../notebooklm/question_generator.py` +
  `study_guide.py`; analisador JSON tolerante; questões editadas
  pelo utilizador saltam a re-geração.
- **Juiz de pronúncia** (Fase 31 / v1.18.0) -
  `plugins/.../pronunciation.py` gera frases alvo + julga a
  semelhança de áudio do aprendente (elegibilidade condicionada
  pela taxonomia de assuntos de Línguas).
