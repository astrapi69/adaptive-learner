<!-- Translation: AI-generated, pending native review -->

# Testes

A disciplina de testes do AdaptiveLearner é imposta por `make test`
em cada alteração. A estratégia é uma pirâmide: testes unitários
na base, integração no meio, smoke E2E no topo.

## Contagens de testes

| Camada | Ferramenta |
|---|---|
| Backend unidade + integração | pytest ^9 |
| Testes de plugins (todos os plugins) | pytest ^9 |
| Frontend unidade + integração | Vitest 4 |
| Smoke E2E | Playwright |
| Porta de publicação em modo Dexie | Playwright |

As contagens crescem a cada versão. Para evitar números duplicados
que se dessincronizam, esta página NÃO fixa nenhum total.
`docs/audits/current-coverage.md` é a única fonte canónica e sempre
atual de contagens de testes e cobertura. Os plugins são
assessment, os fornecedores de IA (anthropic / openai / gemini /
perplexity), session, tracking, tools, gamification, anki,
notebooklm, learning-repo, content-loader e missions.

## Desenvolvimento guiado por testes: o fluxo de trabalho

Tudo o que vem depois desta secção descreve a infraestrutura: que
runner chamar, como simular, onde o CI corre o quê. Esta secção
descreve a ordem do trabalho. A norma vinculativa está no catálogo de
regras do repositório (`.claude/rules/tdd.md` e a secção Tests de
`.claude/rules/coding-standards.md`); esta página explica o fluxo e
percorre um ciclo real. Onde os dois divergem, vale o catálogo de
regras.

O ciclo é Red-Green-Refactor:

1. **RED** - escreva um teste que descreve o comportamento pretendido e
   execute-o. Tem de falhar, e tem de falhar pela razão esperada.
2. **GREEN** - escreva o código mínimo que o faz passar. Nada "para
   mais tarde".
3. **REFACTOR** - arrume nomes, duplicação, formatação. Os testes
   continuam verdes e não são tocados.

### Quando se aplica a obrigação

Em toda a alteração com comportamento: um novo caminho de código, uma
condição, um cálculo, uma validação, um mapeamento. As correções de
bugs são o caso mais rigoroso: uma correção sem um teste que primeiro
falhou não é uma correção provada. O teste de reprodução é escrito
antes da correção e fica depois no repositório como pino de regressão.

Não se aplica a simples mudanças de nome, a refatorações mecânicas já
cobertas por testes existentes (a prova é a suíte continuar verde), a
formatação, a configuração sem lógica nem a documentação.

### Um ciclo real deste repositório

O exemplo é o auxiliar de release `scripts/bump_roadmap_header.py` <!-- doc-ref-exempt: retired 2026-12-15, kept as a worked TDD example -->
com a sua suíte `backend/tests/test_bump_roadmap_header.py`. Foi <!-- doc-ref-exempt: retired 2026-12-15, kept as a worked TDD example -->
escolhido porque o seu estado vermelho é inequívoco e não exige
conhecimento do domínio: o módulo a testar ainda não existia, e o caso
de erro decisivo é um ficheiro em falta.

O auxiliar e a sua suíte foram removidos em 2026-12-15, quando o
`STATUS.md` passou a ser o único sítio para o estado do projeto e os
cabeçalhos datados do roadmap desapareceram. O ciclo abaixo fica como
estava: mostra os passos, que não dependem de a ferramenta ainda
existir.

**O que se ia construir**, em duas frases: `docs/ROADMAP.md` e
`docs/backlog.md` abrem com uma entrada datada em prosa "Current state"
que tinha ficado desatualizada em cinco releases seguidas. O auxiliar
põe à frente a versão publicada como nova entrada (com o resumo tirado
das notas de release), passa a entrada anterior para a cadeia das
anteriores, e tem de recusar com um erro claro quando falta o ficheiro
das notas de release ou a âncora do cabeçalho.

**Primeiro o teste.** A fixture constrói a forma real do repositório em
`tmp_path` (um `backend/pyproject.toml` com a versão canónica, os dois
ficheiros com cabeçalho, um ficheiro de notas de release), e os testes
usam o ponto de entrada da CLI, não funções internas:

```python
@pytest.fixture()
def fake_repo(tmp_path: Path) -> Path:
    """Build a minimal repo layout the script operates on."""
    (tmp_path / "backend").mkdir()
    (tmp_path / "backend" / "pyproject.toml").write_text(
        '[tool.poetry]\nname = "adaptive_learner"\nversion = "2.7.0"\n',
        encoding="utf-8",
    )
    docs = tmp_path / "docs"
    docs.mkdir()
    (docs / "ROADMAP.md").write_text(ROADMAP_TEMPLATE, encoding="utf-8")
    (docs / "backlog.md").write_text(BACKLOG_TEMPLATE, encoding="utf-8")
    releases = tmp_path / "changelog" / "releases"
    releases.mkdir(parents=True)
    (releases / "v2.7.0.md").write_text(CHANGELOG_BODY, encoding="utf-8")
    return tmp_path


def test_bump_prepends_current_state_and_demotes_prior_when_stale(
    fake_repo: Path,
) -> None:
    exit_code = bump_roadmap_header.main(["--repo-root", str(fake_repo), "--date", "2026-07-30"])
    assert exit_code == 0

    roadmap = (fake_repo / "docs" / "ROADMAP.md").read_text(encoding="utf-8")
    assert roadmap.count("Current state:") == 1
    assert "Current state: **v2.7.0 (released 2026-07-30 - " in roadmap
    assert (
        "see changelog/releases/v2.7.0.md).** Recent prior: **v2.6.1 (released 2026-07-24"
        in roadmap
    )
    assert "Recent prior: **v2.6.0" in roadmap
```

O caso de erro para o qual o auxiliar existe: falta o ficheiro das
notas de release, por isso a execução tem de falhar em vez de escrever
uma meia verdade nos cabeçalhos.

```python
def test_bump_fails_when_changelog_missing(fake_repo: Path) -> None:
    (fake_repo / "changelog" / "releases" / "v2.7.0.md").unlink()
    exit_code = bump_roadmap_header.main(["--repo-root", str(fake_repo), "--date", "2026-07-30"])
    assert exit_code == 1
```

O ficheiro contém seis testes no total; os outros quatro cobrem a
idempotência na versão canónica, uma âncora de cabeçalho em falta, a
extração do resumo inicial e o facto de `--dry-run` não escrever nada.
Leia o próprio ficheiro para ter o quadro completo.

**A execução vermelha.** Antes de existir uma única linha de
implementação:

```text
$ poetry run pytest tests/test_bump_roadmap_header.py -q
ERROR tests/test_bump_roadmap_header.py - FileNotFoundError: [Errno 2] No suc...
!!!!!!!!!!!!!!!!!!!! Interrupted: 1 error during collection !!!!!!!!!!!!!!!!!!!!
1 error in 0.09s
```

(A linha cortada é a saída do próprio pytest com `-q`, sem edição.)

**Porque este é o passo mais importante.** Um teste que nunca esteve
vermelho não prova nada sobre aquilo que verifica. Pode estar verde
porque faz a pergunta errada, porque nunca chega ao código, ou porque a
sua fixture não contém nada. Este repositório pagou por essa lição mais
do que uma vez:

- Cinco releases seguidas com a cópia de segurança "corrigida"
  (#49, #57, #64, #115, #117) saíram com testes unitários a passar, e nenhuma
  delas produziu uma ida e volta de exportação/importação que
  funcionasse na aplicação real. Verde, e errado: os testes faziam uma
  pergunta que os dados reais nunca fizeram. É por causa dessa história
  que existe o gate manual de ida e volta da cópia de segurança
  (BACKUP-AKZEPTANZTEST em `.claude/rules/quality-checks.md`).
- O oráculo da disponibilidade de conteúdo (#1816 / #1818) estava verde
  contra fixtures `{source, id}` feitas à mão, que codificavam a
  suposição do próprio autor sobre o que `listSets` devolve. Contra a
  forma real de `ContentSetEntry`, a suposição era falsa no modo API;
  módulo e testes estavam verdes e errados em conjunto. É a armadilha
  mais comum: construir a fixture à medida do teste em vez de copiar
  para ela a forma real dos dados.

Uma nota sobre a qualidade de um vermelho: o erro de recolha acima só é
aceitável porque o módulo a testar ainda não existia de todo. Para um
ficheiro completamente novo, "não é possível importar" é a razão
esperada. A partir do momento em que o módulo existe, cada teste tem de
falhar pela sua própria razão: o teste das notas de release em falta
fica vermelho por causa de `exit_code == 1`, não por um erro de
importação. Um teste que está vermelho por causa de uma gralha num
import não provou nada.

**O código que o torna verde**, na sua primeira versão. O núcleo é uma
substituição ancorada mais uma proteção que falha com clareza no ponto
de entrada:

```python
ROADMAP_ANCHOR = re.compile(r"Current state: \*\*v(\d+\.\d+\.\d+) \(released ")


def bump_roadmap(text: str, version: str, date: str, summary: str) -> str | None:
    """Prepend the new Current-state entry; None when already current."""
    match = ROADMAP_ANCHOR.search(text)
    if match is None:
        raise ValueError("ROADMAP.md: 'Current state: **vX.Y.Z (released' anchor not found")
    if match.group(1) == version:
        return None
    new_entry = (
        f"Current state: **v{version} (released {date} - {summary} "
        f"see changelog/releases/v{version}.md).** "
        f"Recent prior: **v{match.group(1)} (released "
    )
    return text.replace(match.group(0), new_entry, 1)
```

```python
    changelog_path = repo_root / "changelog" / "releases" / f"v{version}.md"
    if not changelog_path.exists():
        print(f"ERROR: {changelog_path} not found - draft the release notes first")
        return 1
```

**A execução verde:**

```text
$ poetry run pytest tests/test_bump_roadmap_header.py -q
......                                                                   [100%]
6 passed in 0.16s
```

**A arrumação depois.** Neste ciclo foi puramente mecânica: `ruff
format` reformatou o novo ficheiro de teste antes do commit ("1 file
reformatted"), sem mudança de lógica, e a suíte continuou verde. Quando
é precisa uma refatoração a sério (nomes, extração, eliminação de
duplicados), vale o mesmo contrato: os testes não são tocados e estão
verdes antes e depois.

### Executar o ciclo neste projeto

```bash
cd backend && poetry run pytest tests/test_<yourfile>.py -q   # o ciclo curto
make test                                                     # o gate completo antes do commit
```

O equivalente do ciclo curto no frontend é
`cd frontend && bunx vitest run src/path/to/file.test.tsx`. Os hooks de
pré-commit não correm testes, por isso execute você mesmo `make test`:
tem de estar verde depois de cada alteração.

## Backend pytest

```bash
make test-backend
cd backend && poetry run pytest -k "test_session" -v
cd backend && poetry run pytest --pdb
```

Os testes vivem em `backend/tests/`. As fixtures em `conftest.py`
fornecem uma BD SQLite fresca em memória por teste, o
`TestClient` e um gestor de plugins simulado. O isolamento de
testes é rigoroso - `ADAPTIVE_LEARNER_TEST=1` é definido antes de
qualquer importação de `app.*`.

## Testes de plugins

Cada plugin tem o seu próprio diretório `tests/`:

```bash
make test-plugins              # todos os plugins
make test-plugin-session       # apenas um
cd plugins/adaptive-learner-plugin-session && poetry run pytest
```

Os testes de plugins não carregam a aplicação FastAPI - exercitam
os módulos do plugin em isolamento. Simule o `pluggy.PluginManager`
ao testar o disparo de hooks.

## Frontend Vitest

```bash
make test-frontend                # corre o Vitest a partir de frontend/
cd frontend && bunx vitest         # modo de observação
cd frontend && bunx vitest run src/storage/  # um diretório
```

Execute o Vitest a partir de `frontend/` (a sua configuração está em
`frontend/vite.config.ts`) ou com `make test-frontend`. A partir da raiz
do repositório a configuração não é encontrada, é usado o ambiente
`node`, e os testes que tocam no DOM falham com
`ReferenceError: document is not defined`.

Os testes vivem ao lado da fonte: `Component.test.tsx` ao lado de
`Component.tsx`. happy-dom é o ambiente; React 19 + RTL.
A verificação de paridade i18n (11 idiomas), a verificação de paridade
dos tokens de tema e a verificação "sem cores fixas no código" dos
design tokens correm como testes Vitest nesta mesma suíte.

## Padrões de simulação

**Fornecedores de IA**: simular `global.fetch` e assertar no URL,
cabeçalhos, corpo:

```typescript
beforeEach(() => {
  global.fetch = vi.fn(async (input, init) => {
    calls.push({url, method, body});
    return new Response(JSON.stringify({content: [{type: "text", text: "hi"}]}), {status: 200});
  });
});
```

**fake-indexeddb**: no topo de cada ficheiro de teste Dexie:

```typescript
import "fake-indexeddb/auto";

beforeEach(async () => {
  await _resetDbForTests();
  const {IDBFactory} = await import("fake-indexeddb");
  (globalThis as unknown as {indexedDB: IDBFactory}).indexedDB = new IDBFactory();
});
```

Cada teste obtém um IndexedDB fresco em memória - sem fugas.

**Simulações de api/client.ts** (páginas legadas):

```typescript
vi.mock("../api/client", async () => {
  const actual = await vi.importActual<typeof import("../api/client")>("../api/client");
  return {...actual, api: {...actual.api, users: {...actual.api.users, get: apiGetMock}}};
});
```

A página importa `getStorage()`, que delega para ApiStorage, que
delega para `api.*`. A simulação entra na camada `api.*` e ainda
dispara através da pilha de armazenamento.

## Playwright E2E

```bash
cd e2e && npx playwright test
cd e2e && npx playwright test --ui   # interativo
cd e2e && npx playwright test smoke/mobile-viewports.spec.ts
```

As especificações smoke cobrem os caminhos críticos do utilizador:

- Seletor de idioma na landing + formulário de integração
- Avaliação de 12 perguntas + renderização do radar
- Início + fim + classificação de sessão
- Configurações: idioma + chave de API
- Criação de currículo
- Viewports mobile (iPhone SE, iPhone 14, Pixel 7, iPad)

As especificações usam apenas seletores `data-testid` - sem
seletores CSS frágeis. As especificações smoke NÃO estão no
caminho `make test`; iniciam os seus próprios servidores em
portas próprias e não precisam de uma aplicação em execução. Um
`make dev` em execução não é afetado.

Além de `e2e/smoke/`, a árvore `e2e/` contém mais três famílias de
especificações:

- `e2e/dexie/` - o gate de release do modo Dexie. Compila o frontend com
  `VITE_STORAGE_MODE=dexie` (a forma do GitHub Pages, sem backend) e
  percorre todas as rotas acessíveis pela navegação; qualquer toast de
  erro ou falha de página fá-lo falhar, e também mais testes saltados do
  que `e2e/.runtime-skip-budget.json` permite à suíte (uma especificação
  que não consegue chegar à sua superfície salta em tempo de execução).
  Execute com `make test-dexie-smoke`.
- `e2e/visual/` - especificações de regressão com baselines visuais.
- `e2e/manual-automation/` - automatização com Playwright do plano de
  testes manual.

## Cobertura

```bash
make test-coverage   # opcional; lento + intensivo para o hardware
```

A cobertura é um relatório, não um gate de merge, por isso não corre
nos PRs. O workflow `coverage.yml` corre todas as noites (e por
dispatch); descarregue os artefactos:

```bash
gh run download --name backend-coverage
gh run download --name frontend-coverage
```

Cada plugin tem o seu próprio artefacto `<diretório-do-plugin>-coverage`,
por exemplo
`gh run download --name adaptive-learner-plugin-session-coverage`; um
plugin novo fica coberto sem alterar o workflow.

Metas por `.claude/rules/quality-checks.md`:

- Serviços + lógica de negócio: mínimo 95%
- Endpoints de API: mínimo 90%
- Componentes frontend com lógica: mínimo 85%
- Hooks + utilitários: mínimo 95%

Global: 85-95% em todo o projeto.

## Pré-commit

```bash
cd backend && poetry run pre-commit install
```

Os hooks estão em `.pre-commit-config.yaml`, por exemplo ruff check
(correção automática) e ruff format, verificações de espaços, YAML,
JSON e conflitos de merge, o ESLint do frontend, as verificações da
documentação (ratchet de substitutos de tremas, referências da
documentação) e `plugin-lock-paired-with-pyproject` (bloqueante):
executa `poetry check --lock` para cada plugin cujo `pyproject.toml`
ou `poetry.lock` esteja envolvido e falha quando as dependências
mudaram desde que o lock foi escrito; também corre no job de
pré-commit do CI sobre todos os ficheiros. Nesse job o hook `eslint`
é ignorado (o job de testes do frontend corre o ESLint com as
dependências instaladas). O Prettier não é um hook:
`bun run format:check` corre no job de testes do frontend e
bloqueia desde a reformatação única de #3270.

## CI

O CI divide-se em dois níveis: os gates de correção correm em cada
PR (têm de passar para o merge) e as suítes caras ou apenas de
aviso correm no turno noturno e na altura do release.

`.github/workflows/ci.yml` corre em push para `develop` / `main` e
em cada PR (Python 3.12):

1. Testes de backend (pytest)
2. Testes de plugins (`make test-plugins`, todos através do
   venv do backend)
3. Frontend: `tsc --noEmit`, ESLint (`--max-warnings 0`),
   verificação de dependências circulares, Stylelint, Vitest,
   `vite build`, `bun audit --audit-level=high` (bloqueia em
   resultados altos e críticos). Um aviso sem versão corrigida que só
   atinge uma dependência de desenvolvimento é isentado por ID em
   `frontend/audit-ignore.txt`: um ID por linha, com um comentário por
   cima que dá o motivo e quando a entrada sai.
   `make check-security` lê a mesma lista; `security-scan.yml` continua
   sem filtro.
4. Hooks de pré-commit em todos os ficheiros
5. Backend ruff + mypy + pip-audit
6. Verificador de deriva da documentação (`verify_docs.py` +
   sincronização do nav do mkdocs)

**Test Impact Analysis (#615):** num PR correm apenas os testes
impactados - `vitest run --changed origin/<base>` e
`pytest --testmon`. Push para `develop` / `main`, as execuções
noturnas e as execuções de release correm sempre a suíte COMPLETA.
O fallback para a suíte completa é automático (ref de base não
resolúvel, ou um cache miss do testmon).
Também a primeira execução de um PR é seletiva: restaura os dados do testmon que o job `testmon-seed` grava em cada push para `develop` (#3901).

Mais alguns gates de PR vivem em workflows próprios:

- `complexity-check.yml` - o gate de ratchet de complexidade
  (`make check-complexity-gate`, radon para Python + complexidade
  do ESLint para TS). É um ratchet de baseline: falha apenas em
  infratores NOVOS ou regredidos face a `.complexity-baseline`,
  pelo que bloqueia complexidade nova sem forçar uma limpeza da
  dívida pré-existente. O relatório de complexidade completo,
  apenas de aviso, corre à noite. No mesmo job corre a verificação
  do tamanho das pastas (`scripts/check-folder-size.sh` contra
  `.dirsize-baseline`); localmente `make check-folder-size` ou como
  parte de `make ci`.
- `cohesion-check.yml` - a verificação do tamanho dos ficheiros
  (gate contra `.filesize-whitelist`) mais dois gates de nomes de
  classe: nomes de classe CSS mortos (`check-dead-classnames.py`
  contra `.dead-classnames-baseline`) e o **gate de className sem
  estilo** (`--unstyled`, um ratchet contra
  `.unstyled-classnames-baseline`) - um `className` cujos tokens
  estão todos mortos bloqueia o PR.
- `visual-baseline-gate.yml` - um PR que altera caminhos
  visualmente críticos (componentes de lição, renderers de
  exercícios, ficheiros de tema/CSS) tem de trazer os screenshots
  de baseline afetados no mesmo PR; label de escape
  `visual-baselines-unaffected` para alterações comprovadamente
  inertes.
- `testid-reference-gate.yml` - se um PR remove ou renomeia um
  `data-testid` que um spec E2E referencia estaticamente (numa
  superfície muito visível para o utilizador) sem tocar no spec,
  o gate falha (`make check-testid-refs`); label de escape
  `testid-refs-unaffected`.

**Turno noturno / release (não nos PRs):**

- `docker-build-smoke.yml` - smoke só de build das imagens
  Compose de produção (o caminho do launcher / install.sh), em
  `release/**`, semanalmente e por dispatch, não nos PRs (#4048);
  localmente `make docker-build-smoke`.
- `dexie-smoke.yml` - o gate E2E do modo Dexie: diariamente, em
  `release/**`, por dispatch e dentro de `make release-test`, não nos
  PRs (#4048). Uma alteração que toca no que ele mede recebe, antes do
  merge, uma execução lançada por dispatch no seu branch (`gh workflow
  run dexie-smoke.yml --ref <branch>`);
  `scripts/dexie_smoke_affected.py --base origin/develop` diz se lhe
  diz respeito. Localmente `make test-dexie-smoke`.
- `backup-e2e.yml` - só por dispatch (#4048); executa cada
  `e2e/dexie/backup-*.spec.ts`, incluindo a ida e volta por todas as
  tabelas da cópia de segurança. As mesmas specs também correm no
  smoke Dexie noturno e no de release. Numa alteração que toca num
  caminho de cópias de segurança, lança-o no branch do PR (`gh
  workflow run backup-e2e.yml --ref <branch>`).
- `coverage.yml` - relatório de cobertura (diário + dispatch)
- `security-scan.yml` - pip-audit / bun audit / bandit (semanal +
  em `release/**` + dispatch; apenas aviso)
- `content-stats.yml` - deriva das estatísticas de conteúdo face a
  um checkout fresco do conteúdo (diário + dispatch)
- `mutation-frontend.yml` - mutation testing com Stryker (noturno
  atrás da variável de repo `ENABLE_NIGHTLY_MUTATION` + dispatch;
  cada execução muta uma fatia dos ficheiros para caber no limite
  de tempo do job); o mutation testing do backend usa mutmut
- `webkit-gate.yml` - o gate de layout no motor WebKit real
  (classes de bugs de iOS/Safari que os gates Chromium
  estruturalmente não conseguem ver), diário atrás da variável de
  repo `ENABLE_NIGHTLY_WEBKIT`, sempre em `release/**` e por
  dispatch
- `visual-regression.yml` - a matriz de baselines visuais (diária
  + dispatch; `update_baselines=true` volta a renderizar as
  baselines no CI e carrega-as como artefacto)
- `visual-baseline-sync.yml` - workflow de serviço: renderiza as
  baselines no CI e faz push delas como commit para o branch do
  PR (label `refresh-visual-baselines`, ou dispatch com um número
  de PR) - a revisão das imagens antes do merge continua
  obrigatória
- `smoke-nightly.yml` - execução noturna do smoke de viewports
  móveis; as descobertas vão para um único issue de acompanhamento
- `unused-catalog-keys.yml` - relatório noturno das chaves de
  catálogo sem consumidor mais antigas do que a janela de preparação
  (`AGE_DAYS` em `frontend/src/i18n/unused-catalog-keys.ts`), num
  único issue de acompanhamento; cada chave é uma candidata e é
  verificada uma a uma antes de ser removida
- `unknown-reads.yml` - relatório noturno dos ficheiros do repositório
  que um teste do backend abre, embora um pull request que os altera não
  executasse esse teste (`scripts/report_unknown_reads.py`), num único
  issue de acompanhamento

`.github/workflows/release-gate.yml` corre em pushes de etiqueta:
verifica se os pins de versão estão sincronizados em todos os
ficheiros com versão (sem deriva), se os lockfiles dos plugins
correspondem e se os artefactos regenerados estão atualizados.

## Plano de testes manual

O que a automatização não consegue cobrir (layout, legibilidade,
interação tátil, contraste dos temas) é verificado com uma lista manual
antes de cada release maior:
[MANUAL-TESTPLAN.md](https://github.com/astrapi69/adaptive-learner/blob/main/docs/reference/MANUAL-TESTPLAN.md).
