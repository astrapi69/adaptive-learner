<!-- Translation: AI-generated, pending native review -->

# Arquitetura

O Adaptive Learner é uma aplicação orientada a plugins com 4 camadas.

```
┌─────────────────────────────────────────────────────────────┐
│ Frontend           React 19 + TypeScript 6 + Vite 8 +       │
│                    Vitest 4 + Dexie 4 (IndexedDB) + TipTap  │
└─────────────────────────────────────────────────────────────┘
                            ↑↓ /api/*
┌─────────────────────────────────────────────────────────────┐
│ Backend            FastAPI ^0.136 + SQLAlchemy ^2.0 +       │
│                    Pydantic v2 + Alembic + Fernet           │
└─────────────────────────────────────────────────────────────┘
                            ↑↓ hookspecs
┌─────────────────────────────────────────────────────────────┐
│ PluginForge        ^0.10.0 (PyPI externo; com restrição de  │
│                    identidade via target_application)       │
└─────────────────────────────────────────────────────────────┘
                            ↑↓ entry_points
┌─────────────────────────────────────────────────────────────┐
│ Plugins            um pacote Poetry por plugin em plugins/; │
│                    o catálogo e os níveis estão no CLAUDE.md│
└─────────────────────────────────────────────────────────────┘
```

Novas funcionalidades pertencem SEMPRE a um plugin, exceto se
tocarem no núcleo (utilizadores / projetos / definições /
currículo / tópicos / lições / backup / sincronização / sistema /
importação).

## Armazenamento duplo (v0.7.0)

O frontend tem uma única costura onde o armazenamento é escolhido:
`getStorage(): IStorageService`. Duas implementações satisfazem um
contrato:

- **`apiStorage`** (padrão): invólucro fino em torno de
  `api/client.ts` que comunica com o backend FastAPI.
- **`dexieStorage`** (local primeiro): pilha IndexedDB completa
  espelhando os modelos SQLAlchemy. As chamadas de IA
  disparam diretamente do navegador via o espaço de nomes
  `storage/ai/`.

`IStorageService` (`storage/types/core/service.ts`) expõe os seus
espaços de nomes (users, projects, settings, assessment, session com
streaming, tracking, tools, curricula, topics, lessons, plugins,
imports, system, backup, export, subjects, tags, projectTaxonomy,
gamification, anki, pronunciation, notebooklm, contentLoader,
lessonProgress, elementErrors, pluginSettings, learningRepo, missions,
github). Ambos os backends implementam cada método. O `DexieStorage`
está dividido em módulos por domínio em `storage/dexie/`,
`storage/gamification/`, `storage/lessons/`, `storage/content/`, etc. -
não é um único ficheiro gigante.

A fábrica lê `localStorage["adaptive-learner.storage_mode"]`, depois
`VITE_STORAGE_MODE` (definido pela compilação para GH Pages), e
depois usa `api` como padrão. Mudar de modo não é uma troca em
tempo real: a página de Configurações persiste a escolha e notifica
com um toast de recarregamento necessário.

## Segredos em três camadas (v1.20.0 / Fase 34)

```
variáveis de ambiente  > secrets.yaml         > coluna DB Fernet
ADAPTIVE_LEARNER_*       ~/.config/...yaml      api_key_<provider>
```

Cada chamada de IA percorre a cadeia via
`services/settings.resolve_api_key`:

1. Variável de ambiente `ADAPTIVE_LEARNER_<PROVIDER>_API_KEY`.
2. `ai.<provider>.api_key_encrypted` / `ai.<provider>.api_key` em
   `~/.config/adaptive_learner/secrets.yaml`.
3. Coluna DB desencriptada com Fernet.
4. `None` - a chamada de IA apresenta um erro na interface.

A atribuição de fonte vive em `UserSettingsOut.key_source_*`
(enum: `env` / `secrets_yaml` / `settings` / `none`).
A interface de Configurações desativa Guardar / Remover quando a
fonte é env ou secrets_yaml.

A mesma cadeia aplica-se às substituições `default_model` por
fornecedor; `secrets.yaml` ganha sobre a substituição da interface
por design da Fase 34 (configuração em ficheiro ganha sobre a
interface para utilizadores avançados).

## Estrutura de plugins

```
plugins/adaptive-learner-plugin-<name>/
  adaptive_learner_<name>/
    plugin.py     # <Name>Plugin(BasePlugin), implementações de hooks
    routes.py     # roteador FastAPI (delega para funções de serviço)
    <module>.py   # lógica de negócio
  tests/
    test_*.py     # testes pytest
  pyproject.toml  # ponto de entrada: [project.entry-points."adaptive_learner.plugins"]
```

- A classe Plugin herda de `BasePlugin` (pluginforge).
- A lógica de negócio vive nos seus próprios módulos, NÃO em routes.py.
- routes.py contém apenas endpoints FastAPI que delegam.
- As especificações de hooks vivem em `backend/app/hookspecs.py`.
- Dependências do plugin como atributo de classe: `depends_on =
  ["session"]`.
- Todos os plugins são gratuitos (MIT). Não existe uma camada de licenciamento.

## Hooks (10 especificações em `backend/app/hookspecs.py`)

| Hook | Quando | Primeiro resultado? |
|---|---|---|
| `get_assessment_questions(lang)` | Carregamento da página de Avaliação | lista |
| `calculate_profile(answers)` | Submissão da Avaliação | lista |
| `create_session_prompt(...)` | Cada turno de chat | sim |
| `ai_complete(messages, model, api_key, max_tokens)` | Chamada de IA padrão | sim (rotas por prefixo de modelo) |
| `ai_complete_async(...)` | Avaliação paralela em limite de ciclo (v1.5.0) | sim |
| `ai_complete_stream(...)` | Resposta de sessão em streaming (v1.6.0) | sim |
| `recommend_method_switch(...)` | Painel + Sessão | lista |
| `on_session_complete(session, rating)` | Fim de sessão | broadcast |
| `get_progress_summary(project_id)` | Widgets do Painel | broadcast |
| `get_tool_recommendations(profile, lang)` | Ferramentas do Painel | broadcast |

## Fluxo de dados

```
Interface (React) → IStorageService
            → (modo API) roteador FastAPI → serviço → SQLAlchemy → SQLite
            → (modo Dexie) tabela Dexie → IndexedDB
            ↓
            Orquestrador de IA → resolve_api_key (env > yaml > BD)
                              → pluginforge → plugin do fornecedor ai_complete*
                              → SDK Anthropic / OpenAI / Gemini / Perplexity
```

Unidirecional. Sem acesso direto à BD a partir dos roteadores. Os
serviços centrais dos pedidos só chegam à BD através de uma interface
de **repositório** (`backend/app/repositories/`, composta em
`deps.py`); o pacote de repositórios não contém HTTP e devolve
entidades de domínio. Os plugins ainda usam a `Session` do SQLAlchemy
diretamente (a Fase 2 da migração para repositórios está pendente).
Sem código frontend no backend.

## Tratamento de erros

```
Frontend       ApiError (status + detail) → toast para o utilizador
Cliente API    Erro HTTP → convertido em ApiError
Roteador       Fino, não captura nada. O gestor global de exceções mapeia.
Serviço        Lança subclasses de AdaptiveLearnerError
Plugin         Lança PluginError(plugin_name, message)
Externo        ExternalServiceError(service, message) para SDKs de fornecedores
```

Os serviços NUNCA lançam `HTTPException`; os roteadores não capturam
NADA. O gestor global de exceções em `main.py` mapeia erros de
domínio para códigos de estado HTTP. Consulte
`.claude/rules/code-hygiene.md` para o padrão completo.

## Persistência

- Backend: SQLAlchemy + SQLite. Migrações Alembic em
  `backend/migrations/versions/`.
- Superfície de sincronização: cada tabela de `sync_service.ALL_SYNC_TABLES`;
  se uma tabela sincroniza como somente-adição ou como mutável é
  definido pelo `TableSpec.append_only` dela em
  `backend/app/services/sync_tables.py`. As tabelas em si, por
  área: [Modelo de dados](data-model.md).
- Nenhuma chave de API na sincronização (#3854): as tabelas de
  `SYNC_SECRET_TABLES` (o cache de reversão `api_key_backups`) e os
  campos `api_key_*` de `user_settings` (`EXCLUDED_USER_SETTINGS_FIELDS`,
  a mesma lista do backup) não passam pela sincronização em nenhum
  sentido; no navegador, o filtro fica em
  `frontend/src/storage/sync/sync-secrets.ts`.
- Formato de backup: JSON; chaves de API removidas na exportação;
  a restauração é uma fusão.
- Isolamento de testes: os diretórios de dados de produção têm um
  marcador `.adaptive-learner-production`; se um teste o vir, a
  execução aborta com `pytest.exit(returncode=2)`.

## Estrutura do frontend (após a divisão das pastas gigantes)

As pastas estão agrupadas por assunto/domínio, cada uma com um barrel
(`index.ts`) + reexportação na pasta superior:

```
frontend/src/
  api/          cliente FastAPI (o único sítio onde fetch() existe)
  components/   interface, agrupada por assunto: dashboard/ lesson/ exercises/
                content/ settings/ nav/ progress/ session/ import/ ...
  features/     controlo das funcionalidades (useFeatureAvailable, featureConfig)
  hooks/        hooks React
  lib/          lógica de negócio, agrupada por domínio: lesson/ srs/ ai/
                adaptive/ review/ gamification/ content/ learning-path/ ...
  pages/        componentes de rota + subpastas content/ dashboard/ lesson/
                learning-path/ onboarding/ system/
  shared/       componentes reutilizáveis independentes da aplicação
  storage/      armazenamento duplo; ver a página Camada de armazenamento.
                Subpastas: dexie/ backup/ content/ gamification/ lessons/ ai/
                anki/ sync/ services/ types/
  styles/       design tokens + CSS por tema
```

## Navegação

A navegação principal é uma única lista tipada
(`components/nav/nav-targets.ts`), apresentada como entradas agrupadas
através de um `NavGroup` reutilizável: **Aprender** (Painel, Percurso
de aprendizagem, Sessão), **Conteúdo** (`/content`), **Progresso**
(`/progress`), depois Configurações e Ajuda. No desktop aparece como
barra superior, em larguras estreitas como gaveta de hambúrguer - um
renderizador, duas apresentações. Uma `BottomTabBar` móvel (Aprender,
Conteúdo, Percurso de aprendizagem, Progresso, Mais, com uma folha
inferior Mais para Configurações e Ajuda) é opcional através da
definição da posição do menu (`useNavPosition`, padrão `"top"`) e
esconde-se durante as lições e no funil. Várias páginas são centros com
separadores:

- **Painel** - separadores Visão geral / Atividade / Missões
  (`DashboardOverviewTab` / `DashboardActivityTab` /
  `DashboardMissionsTab`; só o separador ativo é montado).
- **ProgressHub** (`/progress`) - Visão geral / Estatísticas / Meus
  caminhos.
- **ContentHub** (`/content`) - Descobrir / Meu conteúdo / Importar /
  Criar, numa ordem configurável pelo utilizador
  (`contentTabOrderPref.ts`).

As ligações antigas continuam vivas através de redirecionamentos
(`/statistics` → `/progress?tab=stats`, `/curriculum` →
`/progress?tab=paths`, `/discover` → `/content?tab=discover`,
`/import` → `/content?tab=import`).

## Temas

Design tokens em variáveis CSS determinam todas as propriedades
visuais - 12 ficheiros de tema (`light`, `dark`, `ocean`, `forest`,
`high-contrast`, `sepia` + os presets WCAG AA recomendados
`catppuccin-latte/-mocha`, `supabase`, `graphite`, `soft-pop`,
`amethyst-haze`) mais um modo `auto` que segue o sistema operativo. O
conjunto canónico de tokens existe uma vez por tema em
`frontend/src/styles/themes/theme-*.css`; os tokens independentes do
tema ficam em `global.css`. **Tailwind CSS v4 + shadcn/ui** estão
adotados (v1.54.0+, migração gradual): as classes utilitárias consomem
as variáveis CSS através de uma ponte `@theme`, por isso cada tema muda
as cores automaticamente. A interface nova usa classes utilitárias do
Tailwind (apoiadas em tokens); sem cores fixas no código, o que é
imposto por `no-hardcoded-colors.test.ts`.

## Mobile / PWA

`@media (max-width: 768px)` é o ponto de corte canónico para
mobile (gaveta de hamburger, alvos de toque de 44×44, layouts
empilhados). `@media (max-width: 360px)` é a rede de segurança
para ecrãs muito estreitos. Estilos de desktop ≥769px sem
alterações.

Service worker (Workbox via vite-plugin-pwa): NetworkFirst em
GET `/api/` com timeout de 4s, LRU de 24h, limite de 60 entradas.
`/api/` mutante é NetworkOnly.
