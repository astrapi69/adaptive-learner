<!-- Translation: AI-generated, pending native review -->

# テスト

AdaptiveLearnerのテスト規律は、すべての変更に対して`make test`によって強制されます。戦略はピラミッド形式です。ベースにユニットテスト、中間に統合テスト、頂点にE2Eスモークテストが位置します。

## テスト数

| レイヤー | ツール |
|---|---|
| バックエンドユニット + 統合 | pytest ^9 |
| プラグインテスト（全プラグイン） | pytest ^9 |
| フロントエンドユニット + 統合 | Vitest 4 |
| E2Eスモーク | Playwright |
| Dexieモードのリリースゲート | Playwright |

テスト数はリリースごとに増えていきます。同期がずれてしまう数値の重複を避けるため、このページには合計をハードコードしません。テスト数とカバレッジの唯一の正準かつ常に最新のソースは`docs/audits/current-coverage.md`です。プラグインは、assessment、AIプロバイダー（anthropic / openai / gemini / perplexity）、session、tracking、tools、gamification、anki、notebooklm、learning-repo、content-loader、missionsです。

## テスト駆動開発: ワークフロー

このセクションより下は、すべてインフラの説明です。どのランナーを呼び出すか、どうモックするか、CIがどこで何を実行するか。このセクションは、作業の順番を説明します。拘束力のある規範はリポジトリのルールカタログ（`.claude/rules/tdd.md`と`.claude/rules/coding-standards.md`のTestsセクション）にあります。このページはワークフローを説明し、実際のサイクルを1つたどります。両者が食い違う場合は、ルールカタログが優先されます。

サイクルはRed-Green-Refactorです。

1. **RED** - 望む動作を記述するテストを書き、実行します。テストは失敗しなければならず、しかも期待どおりの理由で失敗しなければなりません。
2. **GREEN** - それを通す最小限のコードを書きます。「あとで使う」ものは書きません。
3. **REFACTOR** - 名前、重複、フォーマットを整えます。テストはグリーンのままで、触りません。

### この義務が適用されるとき

動作を伴うすべての変更です: 新しいコードパス、条件、計算、検証、マッピング。最も厳しいのはバグ修正です。先に失敗したテストのない修正は、証明された修正ではありません。再現テストは修正の前に書かれ、その後は回帰のピンとしてリポジトリに残ります。

適用されないのは、純粋な改名、既存のテストですでにカバーされている機械的なリファクタリング（スイートがグリーンのままであることが証明です）、フォーマット、ロジックのない設定、ドキュメントです。

### このリポジトリの実際のサイクル

例は、リリース用ヘルパー`scripts/bump_roadmap_header.py` <!-- doc-ref-exempt: retired 2026-12-15, kept as a worked TDD example -->
とそのスイート`backend/tests/test_bump_roadmap_header.py`です。 <!-- doc-ref-exempt: retired 2026-12-15, kept as a worked TDD example -->
これを選んだのは、赤の状態が明確で、領域の知識を必要としないからです。テスト対象のモジュールはまだ存在せず、決め手となるエラーケースはファイルの欠落です。

ヘルパーとそのスイートは2026-12-15に削除されました。`STATUS.md`がプロジェクトの状態を示す唯一の場所になり、ロードマップの日付付きヘッダーがなくなったためです。下のサイクルは当時のまま残しています。示しているのは手順であり、手順はツールがまだ存在するかどうかに左右されません。

**何を作るのか**、2文で: `docs/ROADMAP.md`と`docs/backlog.md`は、日付付きの「Current state」という文章の項目で始まりますが、5回のリリースにわたって古いままでした。ヘルパーは、リリースされたバージョンを新しい項目として先頭に追加し（要約はリリースノートから取ります）、前の項目を過去の連なりに下げ、リリースノートのファイルまたはヘッダーのアンカーがない場合は、はっきりと拒否しなければなりません。

**まずテスト。** フィクスチャは`tmp_path`に実際のリポジトリの形（正規のバージョンを持つ`backend/pyproject.toml`、2つのヘッダーファイル、1つのリリースノートのファイル）を組み立てます。テストは内部の関数ではなく、CLIのエントリーポイントを動かします。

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

このヘルパーが存在する理由であるエラーケースです。リリースノートのファイルがないので、中途半端な事実をヘッダーに書き込むのではなく、実行は失敗しなければなりません。

```python
def test_bump_fails_when_changelog_missing(fake_repo: Path) -> None:
    (fake_repo / "changelog" / "releases" / "v2.7.0.md").unlink()
    exit_code = bump_roadmap_header.main(["--repo-root", str(fake_repo), "--date", "2026-07-30"])
    assert exit_code == 1
```

このファイルには合計6つのテストがあります。残りの4つは、正規のバージョンでの冪等性、ヘッダーのアンカーの欠落、要約の抽出、`--dry-run`が何も書き込まないことをカバーします。全体像は、ファイルそのものを読んでください。

**赤の実行。** 実装が1行も存在しない段階です。

```text
$ poetry run pytest tests/test_bump_roadmap_header.py -q
ERROR tests/test_bump_roadmap_header.py - FileNotFoundError: [Errno 2] No suc...
!!!!!!!!!!!!!!!!!!!! Interrupted: 1 error during collection !!!!!!!!!!!!!!!!!!!!
1 error in 0.09s
```

（途中で切れている行は、pytestの`-q`の出力そのままで、編集していません。）

**なぜこれが最も重要なステップなのか。** 一度も赤にならなかったテストは、何を検査しているのかについて何も証明しません。グリーンなのは、間違った質問をしているからかもしれず、コードに到達していないからかもしれず、フィクスチャに何も入っていないからかもしれません。このリポジトリは、この教訓の代償を一度ならず払っています。

- 連続した5回の「修正済み」バックアップリリース（#49、#57、#64、#115、#117）は、どれも単体テストが通った状態で出荷されましたが、実際のアプリでエクスポート/インポートのラウンドトリップが動いたものは1つもありませんでした。グリーンで、しかも間違っていました。テストは、実データが決してしない質問をしていたのです。手動のバックアップラウンドトリップのゲートがあるのは、この経緯のためです（`.claude/rules/quality-checks.md`のBACKUP-AKZEPTANZTEST）。
- コンテンツの利用可否のオラクル（#1816 / #1818）は、手作りの`{source, id}`フィクスチャに対してグリーンでした。そのフィクスチャは、`listSets`が何を返すかについての作者自身の思い込みを写したものでした。実際の`ContentSetEntry`の形に対して、その思い込みはAPIモードでは誤りでした。モジュールとテストは、そろってグリーンで、そろって間違っていました。これが最もよくある罠です。実データの形をフィクスチャに写すのではなく、テストに合うようにフィクスチャを作ることです。

赤の質について一言。上の収集エラーが許容されるのは、テスト対象のモジュールがまったく存在しなかったからにすぎません。まったく新しいファイルなら、「インポートできない」は期待どおりの理由です。モジュールが存在した瞬間から、どのテストもそれぞれ自分の理由で失敗しなければなりません。上のリリースノート欠落のテストは、インポートエラーではなく`exit_code == 1`によって赤になります。インポートの打ち間違いで赤になったテストは、何も証明していません。

**グリーンにするコード**の最初のバージョンです。中心は、アンカーに基づく置換と、エントリーポイントでのはっきり失敗するガードです。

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

**グリーンの実行:**

```text
$ poetry run pytest tests/test_bump_roadmap_header.py -q
......                                                                   [100%]
6 passed in 0.16s
```

**その後の片付け。** このサイクルでは、純粋に機械的でした。`ruff format`がコミット前に新しいテストファイルを整形しただけ（「1 file reformatted」）で、ロジックの変更はなく、スイートはグリーンのままでした。本当のリファクタリング（命名、抽出、重複の除去）が必要なときも、同じ契約が成り立ちます。テストには触れず、前後ともグリーンです。

### このプロジェクトでサイクルを回す

```bash
cd backend && poetry run pytest tests/test_<yourfile>.py -q   # the tight loop
make test                                                     # the full gate before commit
```

フロントエンドでの短いループは`cd frontend && bunx vitest run src/path/to/file.test.tsx`です。pre-commitフックはテストを実行しないので、`make test`は自分で実行してください。すべての変更の後にグリーンでなければなりません。

## バックエンドpytest

```bash
make test-backend      # バックエンドの全テスト
cd backend && poetry run pytest -k "test_session" -v
cd backend && poetry run pytest --pdb
```

テストは`backend/tests/`に格納されています。`conftest.py`のフィクスチャが、テストごとにフレッシュなインメモリSQLite DB、`TestClient`、モック化されたプラグインマネージャーを提供します。テスト分離は厳格で、`app.*`のインポート前に`ADAPTIVE_LEARNER_TEST=1`が設定されます。

## プラグインテスト

各プラグインは独自の`tests/`ディレクトリを持ちます。

```bash
make test-plugins              # すべて
make test-plugin-session       # 1つだけ
cd plugins/adaptive-learner-plugin-session && poetry run pytest
```

プラグインテストはFastAPIアプリをロードしません。プラグインのモジュールを単独でテストします。フック発火をテストする際は`pluggy.PluginManager`をモックしてください。

## フロントエンドVitest

```bash
make test-frontend                # frontend/ から Vitest を実行
cd frontend && bunx vitest         # watchモード
cd frontend && bunx vitest run src/storage/  # 1つのディレクトリ
```

Vitestは`frontend/`から実行するか（設定は`frontend/vite.config.ts`にあります）、`make test-frontend`を使います。リポジトリのルートからでは設定が見つからず、`node`環境が使われ、DOMに触れるテストは`ReferenceError: document is not defined`で失敗します。

テストはソースの隣に配置されます: `Component.tsx`の隣に`Component.test.tsx`。環境はhappy-dom; React 19 + RTL。i18nのパリティガード（11言語）、テーマトークンのパリティガード、デザイントークンの「色をハードコードしない」ガードは、この同じスイートの中でVitestのテストとして実行されます。

## モックパターン

**AIプロバイダー**: `global.fetch`をモックし、URL、ヘッダー、ボディをアサートします。

```typescript
beforeEach(() => {
  global.fetch = vi.fn(async (input, init) => {
    calls.push({url, method, body});
    return new Response(JSON.stringify({content: [{type: "text", text: "hi"}]}), {status: 200});
  });
});
```

**fake-indexeddb**: すべてのDexieテストファイルの先頭に記述します。

```typescript
import "fake-indexeddb/auto";

beforeEach(async () => {
  await _resetDbForTests();
  const {IDBFactory} = await import("fake-indexeddb");
  (globalThis as unknown as {indexedDB: IDBFactory}).indexedDB = new IDBFactory();
});
```

各テストはフレッシュなインメモリIndexedDBを取得します。リークはありません。

**api/client.tsのモック**（レガシーページ）:

```typescript
vi.mock("../api/client", async () => {
  const actual = await vi.importActual<typeof import("../api/client")>("../api/client");
  return {...actual, api: {...actual.api, users: {...actual.api.users, get: apiGetMock}}};
});
```

ページは`getStorage()`をインポートし、それがApiStorageに委譲し、さらに`api.*`に委譲します。モックは`api.*`レイヤーで割り込み、ストレージスタックを通じて発火します。

## Playwright E2E

```bash
cd e2e && npx playwright test
cd e2e && npx playwright test --ui   # インタラクティブ
cd e2e && npx playwright test smoke/mobile-viewports.spec.ts
```

スモークスペックは重要なユーザーパスをカバーしています。

- ランディングの言語ピッカー + オンボーディングフォーム
- アセスメント12問 + レーダーレンダリング
- セッション開始 + 終了 + レーティング
- Settings言語 + APIキー
- カリキュラム作成
- モバイルビューポート（iPhone SE、iPhone 14、Pixel 7、iPad）

スペックは`data-testid`セレクターのみを使用します。壊れやすいCSSセレクターは使用しません。スモークスペックは`make test`のパスには含まれていません。独自のポートで独自のサーバーを起動するため、実行中のアプリは不要です。実行中の`make dev`には影響しません。

`e2e/smoke/`のほかに、`e2e/`ツリーには3つのスペック群があります。

- `e2e/dexie/` - Dexieモードのリリースゲート。フロントエンドを`VITE_STORAGE_MODE=dexie`（GitHub Pagesの形、バックエンドなし）でビルドし、ナビゲーションから到達できるすべてのルートをたどります。エラートーストやページのクラッシュがあれば失敗します。`e2e/.runtime-skip-budget.json`がスイートに許す数を超えてテストがスキップされた場合も失敗します（対象の画面に到達できないスペックは、実行時にスキップされます）。`make test-dexie-smoke`で実行します。
- `e2e/visual/` - ビジュアルベースラインの回帰スペック。
- `e2e/manual-automation/` - 手動テスト計画のPlaywrightによる自動化。

## カバレッジ

```bash
make test-coverage   # オプション; 低速 + 熱負荷が高い
```

カバレッジはレポートであり、マージゲートではないため、PRでは実行されません。`coverage.yml`ワークフローは毎晩（および手動ディスパッチで）実行されます。アーティファクトをダウンロードするには:

```bash
gh run download --name backend-coverage
gh run download --name frontend-coverage
```

各プラグインには独自のアーティファクト`<プラグインディレクトリ>-coverage`があります。たとえば`gh run download --name adaptive-learner-plugin-session-coverage`です。新しいプラグインもワークフローを変更せずに対象になります。

`.claude/rules/quality-checks.md`のターゲット:

- サービス + ビジネスロジック: 最低95%
- APIエンドポイント: 最低90%
- ロジックを持つフロントエンドコンポーネント: 最低85%
- フック + ユーティリティ: 最低95%

全体: プロジェクト全体で85〜95%。

## pre-commit

```bash
cd backend && poetry run pre-commit install
```

フックは`.pre-commit-config.yaml`に一覧があります。たとえば ruff check（自動修正）と ruff format、空白・YAML・JSON・マージコンフリクトのチェック、フロントエンドの ESLint、ドキュメントのチェック（ウムラウト代替表記のラチェット、ドキュメント参照）、そして`plugin-lock-paired-with-pyproject`（ブロッキング）です。後者は`pyproject.toml`または`poetry.lock`が関係するプラグインごとに`poetry check --lock`を実行し、ロックの作成後に依存関係が変わっていれば失敗します。CIのpre-commitジョブでも全ファイルに対して実行されます。このジョブでは`eslint`フックはスキップされます（フロントエンドテストのジョブが依存関係をインストールした状態でESLintを実行します）。Prettierはフックではありません。`bun run format:check`はフロントエンドテストのジョブで実行され、#3270の一度きりの再フォーマット以降はブロックします。

## CI

CIは2つの層に分かれます。正しさのゲートはすべてのPRで実行され（マージには合格が必須です）、コストの高いスイートや警告のみのスイートはナイトシフトとリリース時に実行されます。

`.github/workflows/ci.yml`は`develop` / `main`へのプッシュとすべてのPRで実行されます（Python 3.12）。

1. バックエンドテスト（pytest）
2. プラグインテスト（`make test-plugins`、バックエンドのvenv経由ですべて）
3. フロントエンド: `tsc --noEmit`、ESLint（`--max-warnings 0`）、循環依存チェック、Stylelint、Vitest、`vite build`、`bun audit --audit-level=high`（高・重大の検出でブロック）。修正版がなく開発用の依存関係にしか届かない勧告は、`frontend/audit-ignore.txt`にIDで除外します。1行に1つのIDを書き、その上のコメントに理由と削除の条件を書きます。`make check-security`も同じリストを読み、`security-scan.yml`はフィルターなしのままです。
4. すべてのファイルに対するpre-commitフック
5. バックエンドのruff + mypy + pip-audit
6. ドキュメントのドリフト検証（`verify_docs.py` + mkdocs-navの同期）

**Test Impact Analysis (#615):** PRでは影響を受けるテストのみが実行されます - `vitest run --changed origin/<base>`と`pytest --testmon`。`develop` / `main`へのプッシュ、ナイトリー実行、リリース実行では常にフルスイートが実行されます。フルスイートへのフォールバックは自動です（ベース参照を解決できない場合、またはtestmonのキャッシュミス）。PRの初回実行も選択的です。`develop`へのプッシュのたびに`testmon-seed`ジョブが書き込むtestmonデータを復元します（#3901）。

さらに、いくつかのPRゲートは独自のワークフローにあります。

- `complexity-check.yml` - 複雑度ラチェットゲート（`make check-complexity-gate`、Pythonにはradon、TSにはESLintの複雑度ルール）。これはベースラインラチェットです。`.complexity-baseline`に対して新規または悪化した違反がある場合にのみ失敗するため、既存の負債の一掃を強制することなく、新しい複雑度をブロックします。警告のみの完全な複雑度レポートはナイトリーで実行されます。同じジョブでフォルダーサイズガード（`.dirsize-baseline`に対する`scripts/check-folder-size.sh`）も実行されます。ローカルでは`make check-folder-size`、または`make ci`の一部として実行します。
- `cohesion-check.yml` - ファイルサイズガード（`.filesize-whitelist`に対するゲート）に加えて、2つのクラス名ゲート: 死んだCSSクラス名（`.dead-classnames-baseline`に対する`check-dead-classnames.py`）と**未スタイルclassNameゲート**（`--unstyled`、`.unstyled-classnames-baseline`に対するラチェット） - トークンがすべて死んでいる`className`はPRをブロックします。
- `visual-baseline-gate.yml` - 視覚的にクリティカルなパス（レッスンコンポーネント、演習レンダラー、テーマ/CSSファイル）を変更するPRは、影響を受けるベースラインスクリーンショットを同じPRで持ち込まなければなりません。証明可能に無害な変更にはエスケープラベル`visual-baselines-unaffected`を使います。
- `testid-reference-gate.yml` - E2Eスペックが静的に参照する`data-testid`を（ユーザーの目に付きやすいサーフェスで）、スペックに触れずに削除または改名するPRは、このゲートで失敗します（`make check-testid-refs`）。エスケープラベルは`testid-refs-unaffected`。

**ナイトシフト / リリース（PRでは実行されない）:**

- `docker-build-smoke.yml` - 本番Composeイメージ（ランチャー/install.shのパス）のビルドのみのスモーク。`release/**`、週次、手動ディスパッチで実行され、PRでは実行されません（#4048）。ローカルでは`make docker-build-smoke`。
- `dexie-smoke.yml` - DexieモードのE2Eゲート。毎日、`release/**`、手動ディスパッチ、`make release-test`の中で実行され、PRでは実行されません（#4048）。測定対象に触れる変更は、マージ前にそのブランチでディスパッチした実行を受けます（`gh workflow run dexie-smoke.yml --ref <branch>`）。変更が関係するかどうかは`scripts/dexie_smoke_affected.py --base origin/develop`が判定します。ローカルでは`make test-dexie-smoke`。
- `backup-e2e.yml` - 手動ディスパッチのみ（#4048）。すべてのバックアップテーブルのラウンドトリップを含め、各`e2e/dexie/backup-*.spec.ts`を実行します。同じスペックはナイトリーとリリースのDexieスモークでも実行されます。バックアップのパスに触れる変更では、PRのブランチでディスパッチします（`gh workflow run backup-e2e.yml --ref <branch>`）。
- `coverage.yml` - カバレッジレポート（毎日 + 手動ディスパッチ）
- `security-scan.yml` - pip-audit / bun audit / bandit（週次 + `release/**` + 手動ディスパッチ。警告のみ）
- `content-stats.yml` - フレッシュなコンテンツリポジトリのチェックアウトに対するコンテンツ統計ドリフトの検査（毎日 + 手動ディスパッチ）
- `mutation-frontend.yml` - Strykerミューテーションテスト（リポジトリ変数`ENABLE_NIGHTLY_MUTATION`の背後でのナイトリー + 手動ディスパッチ。実行がジョブのタイムアウトに収まるよう、1回の実行でファイルの1スライスをミューテートします）。バックエンドのミューテーションテストはmutmutを使用します
- `webkit-gate.yml` - 実WebKitエンジンのレイアウトゲート（Chromiumのゲートには構造的に見えないiOS/Safariのバグクラス）。リポジトリ変数`ENABLE_NIGHTLY_WEBKIT`の背後で毎日、`release/**`では常に、手動ディスパッチでも実行されます
- `visual-regression.yml` - ビジュアルベースラインのマトリクス（毎日 + 手動ディスパッチ。`update_baselines=true`はベースラインをCIで再レンダリングし、アーティファクトとしてアップロードします）
- `visual-baseline-sync.yml` - サービスワークフロー: ベースラインをCIでレンダリングし、コミットとしてPRブランチにプッシュします（ラベル`refresh-visual-baselines`、またはPR番号を指定した手動ディスパッチ） - マージ前の画像レビューは引き続き必須です
- `smoke-nightly.yml` - モバイルビューポートのスモークのナイトリー実行。検出結果は1つの追跡issueにまとめられます
- `unused-catalog-keys.yml` - 準備期間（`frontend/src/i18n/unused-catalog-keys.ts`の`AGE_DAYS`）より古い、利用箇所のないカタログキーのナイトリーレポート。1つの追跡issueにまとめられ、各キーは候補として削除前に1つずつ確認します
- `unknown-reads.yml` - バックエンドテストが開くにもかかわらず、それを変更するプルリクエストではそのテストが実行されないリポジトリ内のファイルのナイトリーレポート（`scripts/report_unknown_reads.py`）。1つの追跡issueにまとめられます

`.github/workflows/release-gate.yml`はタグプッシュ時に実行されます。バージョンピンがバージョンを持つすべてのファイルにわたって同期されていること（ドリフトなし）、プラグインのロックファイルが一致していること、再生成されるアーティファクトが最新であることを検証します。

## 手動テスト計画

自動化ではカバーできないもの（レイアウト、読みやすさ、タッチ操作、テーマのコントラスト）は、大きなリリースのたびに、事前に手動のチェックリストで確認します: [MANUAL-TESTPLAN.md](https://github.com/astrapi69/adaptive-learner/blob/main/docs/reference/MANUAL-TESTPLAN.md)。
