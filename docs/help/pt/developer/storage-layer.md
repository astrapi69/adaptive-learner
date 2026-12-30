<!-- Translation: AI-generated, pending native review -->

# Camada de armazenamento

A camada de armazenamento (`frontend/src/storage/`) dá ao
frontend dois backends intercambiáveis por trás de um único
contrato. O contrato está em
`frontend/src/storage/types/core/service.ts`; a lista de espaços de nomes
aí é a referência.

## Estrutura de diretórios

`storage/` contém na raiz as duas implementações de `IStorageService`
e a fábrica; a lógica portada está agrupada em dez subdiretórios por
assunto:

- Raiz: `api-storage.ts` (ApiStorage), `dexie-storage.ts`
  (DexieStorage), `index.ts` (a fábrica `getStorage()`).
- Subdiretórios: `ai/`, `anki/`, `backup/`, `content/`, `dexie/`,
  `gamification/`, `lessons/`, `services/`, `sync/`, `types/`
  (e o próprio `types/` divide-se em `content/`, `core/`,
  `integrations/`, `learning/`).

## IStorageService

`frontend/src/storage/types/core/service.ts` define a interface que cada
implementação de armazenamento satisfaz. Espelha os espaços de
nomes `api.*` de `api/client.ts` 1:1:

```typescript
export interface IStorageService {
  readonly mode: StorageMode;
  health(): Promise<{ status: string; version: string; debug: boolean }>;
  // Núcleo
  i18n: II18nNamespace;
  users: IUsersNamespace;
  projects: IProjectsNamespace;
  settings: ISettingsNamespace;   // get/set incluindo key_source_*
  assessment: IAssessmentNamespace;
  session: ISessionNamespace;     // inclui streamMessage()
  tracking: ITrackingNamespace;
  tools: IToolsNamespace;
  curricula: ICurriculaNamespace;
  topics: ITopicsNamespace;
  lessons: ILessonsNamespace;
  plugins: IPluginsNamespace;
  imports: IImportsNamespace;
  system: ISystemNamespace;
  // Backup + exportação
  backup: IBackupNamespace;
  export: IExportNamespace;
  // Taxonomia
  subjects: ISubjectsNamespace;
  tags: ITagsNamespace;
  projectTaxonomy: IProjectTaxonomyNamespace;
  // Gamificação + exportações
  gamification: IGamificationNamespace;
  anki: IAnkiNamespace;
  pronunciation: IPronunciationNamespace;
  notebooklm: INotebookLmNamespace;
  // Conteúdo + aprendizagem
  contentLoader: IContentLoaderNamespace;
  lessonProgress: ILessonProgressNamespace;
  elementErrors: IElementErrorsNamespace;
  pluginSettings: IPluginSettingsNamespace;
  learningRepo: ILearningRepoNamespace;
  missions: IMissionsNamespace;
  github: IGitHubNamespace;
  reset(confirmation: string): Promise<{ reset: true; tables_cleared: number }>;
}
```

Cada página consome `IStorageService` via a fábrica `getStorage()`.
As páginas nunca importam `api/client.ts` ou a base de dados Dexie
diretamente.

## ApiStorage

`storage/api-storage.ts` é um passador fino para `api.*`. Cada
método delega 1:1.

## DexieStorage

`storage/dexie-storage.ts` persiste tudo no IndexedDB via
Dexie 4. O esquema em `storage/dexie/db.ts` espelha os modelos
SQLAlchemy e acrescenta stores que só existem no navegador; qual
store corresponde a qual tabela, por área, está na página
[Modelo de dados](data-model.md).

O `DexieStorage` NÃO é um ficheiro gigante. Está dividido em módulos
por domínio, agrupados por assunto. O motor Dexie, os espaços de nomes
CRUD genéricos e as migrações do esquema vivem em `storage/dexie/`:

| Módulo | Responsabilidade |
|---|---|
| `dexie/db.ts` | Motor da base de dados Dexie + versões do esquema |
| `dexie/db-migrations.ts` | migrações aditivas para a frente |
| `dexie/db-rows.ts` / `dexie/dexie-rows.ts` | formas das linhas + CRUD genérico |
| `dexie/dexie-users.ts` | espaços de nomes users + projects |
| `dexie/dexie-settings.ts` | espaço de nomes settings |
| `dexie/dexie-session.ts` | orquestração da sessão |
| `dexie/dexie-curricula.ts` | curricula + topics |
| `dexie/dexie-taxonomy.ts` | subjects + tags + projectTaxonomy |
| `dexie/dexie-imports.ts` | espaço de nomes imports |
| `dexie/dexie-user-data.ts` | contribuições, percursos de aprendizagem próprios, estado da redundância de idiomas |
| `dexie/badges-data.ts` | catálogo inicial de emblemas incluído |

Os espaços de nomes Dexie específicos de um domínio vivem com a lógica
do seu domínio, e não em `dexie/`:

| Módulo | Responsabilidade |
|---|---|
| `gamification/dexie-gamification.ts` | XP / emblemas / sequência |
| `gamification/lesson-xp-dexie.ts` | regra de XP das lições |
| `gamification/missions-dexie.ts` | missões diárias |
| `lessons/lesson-progress-dexie.ts` | progresso das lições |
| `lessons/element-errors-dexie.ts` | registo de erros por elemento (SRS) |
| `content/content-loader-dexie.ts` | conjuntos de conteúdo |

A lógica portada de IA + sessão vive em `storage/ai/`:

| Módulo | Responsabilidade |
|---|---|
| `ai/prompts.ts` | matriz de prompts do sistema de 42 células |
| `ai/step-evaluator.ts` | porta da avaliação de passo com duplo prompt |
| `ai/session-flow.ts` | orquestração de início + mensagem |
| `ai/ai-providers.ts` | clientes HTTP Anthropic/OpenAI/Gemini |

A lógica de avaliação / rastreamento / ferramentas vive em
`storage/services/`:

| Módulo | Responsabilidade |
|---|---|
| `services/assessment.ts` | pacote de 12 perguntas + calculadora de perfil |
| `services/tracking.ts` | agregador + buildCommitFromSession |
| `services/tools.ts` | rankTools + buildSpacedRecommendations |

Os dados empacotados vivem em `frontend/src/data/`:

- `assessment-questions.json` - exportado verbatim da lista
  `QUESTIONS` do backend (12 perguntas, multilingue).
- `session-prompts.json` - exportado verbatim do dict `_PROMPTS`
  do backend (6 métodos × 7 passos).

## Integridade dos dados no Dexie

O IndexedDB é assíncrono e usado por vários separadores, por isso um
get-spread-put ingénuo perde atualizações concorrentes. O DexieStorage
usa:

- **Mutação atómica, nunca read-modify-write sem proteção.**
  `table.modify(...)` para atualizar campos no próprio sítio e
  `db.transaction("rw", ...)` para envolver um `update` que substitui a
  linha inteira.
- **Índices únicos como última barreira ao nível da BD** (p. ex.
  `&user_id` nos singletons, `&key` nos emblemas, o composto
  `&[user_id+badge_id]` em `userBadges`).
- **Migrações aditivas para a frente.** Um novo índice ou uma nova
  tabela sobe a versão do esquema Dexie; a atualização preenche /
  desduplica as linhas existentes. Os stores de uma versão existente
  nunca são alterados no próprio sítio - acrescenta-se antes um novo
  `version(n)`.

## Formato da cópia de segurança

A cópia de segurança é um ficheiro `.alb` - um ZIP, não um único dump
JSON. Ao lado dos dados das tabelas, leva blocos que o próprio frontend
recolhe e aplica em ambos os modos de armazenamento (a lista está em
`frontend/src/lib/backup/portableBackup.ts`), por exemplo o instantâneo
do localStorage, `plugin_settings` (como repositórios de conteúdo
ligados, convites resgatados, o interruptor do Repositório de
aprendizagem; o token de um repositório e a pasta do repositório não
viajam) e `ai_validation_results` (relatórios em cache da verificação
de conteúdo com IA, vazio no modo API). Todos os caminhos de cópia
completa passam por `exportPortableBackup` / `restoreClientSnapshots`;
a lógica das tabelas vive em `storage/backup/`. Um conjunto
descarregado que a sua fonte ainda oferece viaja em `content_set_refs`
(fonte, id do conjunto, versão) em vez de `content_sets`, e a
restauração volta a descarregá-lo; os conjuntos próprios e aqueles que
nada mais poderia trazer de volta ficam em `content_sets`
(`frontend/src/lib/backup/references/contentReferences.ts`).

## Adicionar um terceiro backend de armazenamento

Implemente `IStorageService` com qualquer camada de persistência
que quiser (Supabase, Firestore, uma API REST personalizada).
Registe-a na fábrica de `storage/index.ts`:

```typescript
if (mode === "supabase") {
  cachedStorage = supabaseStorage;
}
```

Adicione o modo ao tipo `StorageMode` em
`storage/types/core/service.ts`:

```typescript
export type StorageMode = "api" | "dexie" | "supabase";
```

Integre-o na secção de modo de armazenamento da interface de
Configurações. Sem outras alterações de ficheiros - as páginas ainda
passam por `getStorage()`.

## Chamadas de IA diretas do navegador

`storage/ai/ai-providers.ts` implementa três clientes de fornecedores:

- **Anthropic** - POST para `https://api.anthropic.com/v1/messages`
  com o cabeçalho `anthropic-dangerous-direct-browser-access: true`.
  Este é o opt-in explícito do Anthropic para chamadores do
  navegador; sem ele o CORS rejeita.
- **OpenAI** - POST para `https://api.openai.com/v1/chat/completions`
  com `Authorization: Bearer ${apiKey}`. CORS aberto por padrão.
- **Gemini** - POST para
  `https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={apiKey}`.
  Autenticação por parâmetro de query, sem campo de sistema; as
  mensagens de sistema são dobradas no primeiro turno do utilizador.

Os três normalizam erros em `ApiError(status, "Provider: detail")`
para que o toast frontend / GitHub-Issue UX existente os renderize
sem ramificação.

## Porque as chaves de API estão em texto simples no modo Dexie?

No modo Dexie a chave de API do utilizador fica em IndexedDB em
texto simples (`UserSettings.api_key_{provider}`). Modelo de
ameaça aceitável:

- Os dados nunca saem do próprio dispositivo do utilizador.
- O fornecedor de IA É o único endpoint de rede que alguma vez vê
  a chave.
- Encriptar no IndexedDB exigiria um prompt de palavra-passe por
  sessão (hostil do ponto de vista da UX) ou uma chave fixa
  empacotada na aplicação (teatro de segurança - o atacante tem o
  pacote).

O comportamento no modo Servidor é diferente: as chaves de API
passam pela encriptação Fernet em repouso (`ADAPTIVE_LEARNER_SECRET_KEY`).
O ApiStorage nunca vê o texto simples.

Ambos os modos também apresentam uma
atribuição de fonte por fornecedor
(`UserSettings.key_source_anthropic | openai | gemini`) para que a
interface possa renderizar "Chave de: secrets.yaml" /
"variável de ambiente" / "Configurações". No modo Dexie a fonte colapsa para
`settings` ou `none` porque a sandbox do navegador não tem acesso
ao sistema de ficheiros - `secrets.yaml` é um conceito de desktop /
modo servidor.

## Resolução de modo

`storage/index.ts` resolve o modo nesta ordem:

1. `VITE_STORAGE_MODE === "dexie"` definido na compilação - uma
   instalação só com Dexie (GH Pages / PWA instalada) não tem backend,
   por isso este valor é autoritativo e ganha a qualquer preferência
   guardada. Uma escolha `"api"` antiga guardada nunca poderia ser
   satisfeita aí e daria 404 em cada pedido.
2. `localStorage["adaptive-learner.storage_mode"]` - a escolha do
   utilizador nas Configurações, consultada apenas quando a compilação
   NÃO é só Dexie.
3. `VITE_STORAGE_MODE` (qualquer outro valor) - padrão da compilação.
4. Fallback: `"api"` (padrão do desenvolvimento local).

O resultado é armazenado em cache pelo tempo de vida da página. O
código de teste pode reiniciar via `_resetStorageCacheForTests()`.
