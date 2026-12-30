<!-- Translation: AI-generated, pending native review -->

# デプロイメント

4つのデプロイメントモードが利用できます。

| モード | 場所 | バックエンド | AI呼び出し | キーソース |
|---|---|---|---|---|
| ローカル開発 | `make dev` | FastAPIが:18001で稼働 | サーバーサイド | env / secrets.yaml / DB |
| GitHub Pages | `astrapi69.github.io/adaptive-learner/` | なし（Dexie） | ブラウザ直接 | DB（IndexedDB） |
| デスクトップランチャー | PyInstallerバイナリ（Dockerベース） | Dockerコンテナ内のFastAPI | サーバーサイド | `.env`（自動生成）/ Settings UI |
| Docker | Docker Composeセルフホスト | コンテナ内FastAPI | サーバーサイド | env / Settings UI |

## ローカル開発

```bash
make dev
```

ポート18001でバックエンド（FastAPI + uvicorn `--reload`）を、ポート15174でフロントエンド（Vite devサーバー）を並行して起動します。Ctrl-Cを一度押すと両方が停止します。

どちらのポートも変更できます。環境変数`ADAPTIVE_LEARNER_PORT`（バックエンド）と`ADAPTIVE_LEARNER_FRONTEND_PORT`（フロントエンド）を上書きするか、`make BACKEND_PORT=… FRONTEND_PORT=… dev`を渡します。デフォルト（18001 / 15174）は意図的に標準から外してあり、すでに8000 / 5173を使っているほかのプロジェクトとAdaptive Learnerが共存できます。

フロントエンドのViteプロキシが`/api/*`をバックエンドに転送するため、フロントエンドは常に`/api`をベースURLとして使用します - ローカル開発ではCORS設定は不要です。

バックグラウンドモードの場合:

```bash
make dev-bg     # デタッチ
make dev-down   # 停止
```

## GitHub Pages（Dexieのみ）

`.github/workflows/deploy-gh-pages.yml`は以下の設定でフロントエンドをビルドします。

- `VITE_BASE="/adaptive-learner/"` - すべてのアセットURLにリポジトリごとのPagesパスのプレフィックスを付けます。
- `VITE_STORAGE_MODE="dexie"` - DexieStorageをデフォルトモードとして固定します。
- `VITE_API_BASE=""` - 指向するバックエンドはありません。

ワークフローは`main`（gitflowでのリリースブランチ）へのすべてのプッシュおよび手動ディスパッチで実行されます。ビルド後に`dist/index.html`を`dist/404.html`にコピーしてSPAルーターのフォールバックとし、`actions/upload-pages-artifact@v5` + `actions/deploy-pages@v5`を使用して公開します。

結果は、完全に静的でバックエンドのないビルドです。DexieStorageが正規のデータをIndexedDBに保持し、AI呼び出しはブラウザからプロバイダーへ直接送られ、レッスンのコンテンツはビルドにバンドルされるので、サイトはオフラインでも動作します。

GitHub Pagesではサイトが独自のHTTPヘッダーを設定できないため、Pagesビルドは独自のポリシーを持ちます。`frontend/index.html`は`<meta>`でContent-Security-Policyを設定し、画像とメディアを少数の取得元（たとえば自身のオリジンと`https://raw.githubusercontent.com`。正確な値はファイルにあります）に制限し、さらにリファラーポリシー`no-referrer`を設定します。APIモードは同じ`img-src`/`media-src`をヘッダーとして送ります（`backend/app/frontend_static.py`）。ポリシーに記載されていないホストから機能が画像とメディアを読み込もうとすると、PagesビルドでもAPIモードでもブラウザーがそれをブロックします。アップロード前に、`scripts/check_external_hosts.py`がビルドされたドキュメントサイトにサードパーティのリソースがないか確認します。

サイトのURLは`https://astrapi69.github.io/adaptive-learner/`です。カスタムドメインのユーザーは`CNAME`ファイルをドメイン名と共に`frontend/public/`に追加します; GitHubのドメイン対応Pagesルーティングが残りを処理します。

## Docker Compose（フルスタック）

Composeファイルは2つあります。

- `docker-compose.yml`（開発）: ソースツリーをマウントし、uvicorn `--reload`とVite devサーバーを実行し、開発用ポートを公開します（バックエンド`${ADAPTIVE_LEARNER_PORT:-18001}`、フロントエンド`${ADAPTIVE_LEARNER_FRONTEND_PORT:-15174}`）。
- `docker-compose.prod.yml`（本番）: `make prod`が使用します。

```bash
make prod        # docker compose up -d
make prod-down   # docker compose down
```

`docker-compose.prod.yml`は**単一のサービス** `app` を含みます（#2058以降は1コンテナ構成 - nginxも独立したフロントエンドコンテナもありません）。

- **FastAPI**（Python 3.12-slimイメージ）が、ビルド済みフロントエンドの静的ファイルと`/api/*`の両方を提供します（SPAフォールバック、50Mのボディ上限、gzipはミドルウェアとして動作します - 廃止したnginxサービスの機能一式です）。`--workers 2`で、内部ポート`${ADAPTIVE_LEARNER_BACKEND_PORT:-8000}`を使います。内部ポートは実装の詳細で、ホストに公開されるポートとは切り離されています。
- ホストに公開されるポートは`${ADAPTIVE_LEARNER_BIND_ADDRESS:-127.0.0.1}:${ADAPTIVE_LEARNER_PUBLIC_PORT:-8501}`で、バックエンドのポートに直接マップされます - ユーザーがブラウザで開くアドレスです。既定はloopbackです。公開する前に、下の`ADAPTIVE_LEARNER_BIND_ADDRESS`を参照してください。
- **名前付きボリューム** `adaptive-learner-data` は`/app/data`にマウントされ（`ADAPTIVE_LEARNER_DATA_DIR`で設定）、コンテナの再ビルドを越えて残ります。DBは`$DATA_DIR/adaptive_learner.db`、アップロードは`$DATA_DIR/uploads/`にあります。

イメージは**非rootユーザー**（`backend/Dockerfile`で作成される`adaptive_learner`）として動作します。

`install.sh`と`install.ps1`は、エンドユーザー向けのcurl-pipeインストーラーです - タグ付きリリースをクローンし（gitがない場合はtarballのダウンロードにフォールバック）、`ADAPTIVE_LEARNER_SECRET_KEY`を設定し、`docker compose up`を実行します。`start.sh`は、ローカルでの同等の入り口です。Dockerを確認し、`.env`がなければ`.env.example`からランダムなシークレットを入れた`.env`を生成し、本番スタックを起動します。

インストーラーはリリース時に`install.sh.template` / `install.ps1.template`と`backend/pyproject.toml`のバージョン（`scripts/sync_versions.py`を参照）から再生成されます。生成されたファイルを直接編集しないでください。

## 本番環境の設定

本番環境で重要な4つのこと:

1. **`ADAPTIVE_LEARNER_SECRET_KEY`**: 安定したFernetキーでなければなりません。一度生成して安全な場所に保管します（HashiCorp Vault、AWS Secrets Manager、シールされた`.env`）。これを失うと、暗号化されたすべてのAPIキーが読めなくなります。未設定の場合、アプリは起動時にハードフェイルします（サイレントデフォルトなし）。Dockerスタックでは、`.env`がない場合、初回実行時に`start.sh` / ランチャーがランダムなキーを`.env`に自動生成します。
2. **`ADAPTIVE_LEARNER_CORS_ORIGINS`**: 許可されたオリジンのカンマ区切りリスト。デフォルトは寛容です; 本番環境では絞り込んでください。
3. **`ADAPTIVE_LEARNER_DEBUG`**: 本番環境では未設定 / falseのままにしてください。デバッグモードはエラーレスポンスにスタックトレースを公開します。
4. **`ADAPTIVE_LEARNER_BIND_ADDRESS`**: 既定は `127.0.0.1` で、公開ポートにはホスト自身からしか到達できません。アプリには認証がないため、`0.0.0.0` へのバインドは意図的な場合のみ、かつ信頼できるネットワーク内か独自の認証レイヤー（basic auth 付きリバースプロキシ、VPN）の背後でのみ行ってください。

コンテナの場合、env変数が慣用的な注入チャネルです。`~/.config/adaptive_learner/secrets.yaml`オーバーレイはデスクトップ / ランチャー用です; 複数のenv変数よりも1つの設定ファイルを好む場合は、コンテナにバインドマウントすることもできます。

## デスクトップランチャー（クロスOS、Dockerベース）

`launcher/`はPyInstallerベースの1バイナリのデスクトップランチャーです。組み込みサーバー**ではなく**、公開されている`docker-app-launcher`エンジンの薄いラッパーで、`launcher/launcher.json`で設定されます。配布される設定は**イメージモード**（`deployment_mode: "image"`）で動作します。ランチャーは、ビルド済みで検証済みのリリースイメージ（`ghcr.io/astrapi69/adaptive-learner:<version>`、埋め込まれたアプリバージョンに固定）をプルし、Dockerコンテナとして起動します - ローカルでは何もビルドされず、ソースのダウンロードも展開も行われません。流れは意図的に一直線です。

1. Dockerがインストールされ、実行中であることを確認します（そうでない場合は、わかりやすいエラーダイアログがDockerのインストール/起動を案内します）。
2. 固定されたリリースイメージがまだなければ、GHCRからプルします。
3. 名前付きボリューム`adaptive-learner-data`を`/app/data`にマウントしてコンテナを起動します。データは更新後も残ります。
4. バックエンドのヘルスチェックを待ち、公開ポートでユーザーのデフォルトブラウザを開きます。
5. ユーザーが停止すると、コンテナを停止します。

ランチャーは対象バージョンを埋め込みます（`__version__`リテラル + ビルド時にスペックファイルが書き込む`_build_info.py`。信頼できる唯一の情報源は`backend/pyproject.toml`です）。エンジンはさらに、GitHub Releases APIに対する**バックグラウンドの更新チェック**を実行します（`launcher.json`の`update_check_enabled`で有効化）。`/repos/.../releases/latest`に問い合わせ、確実に新しいリリースがあるときだけユーザーに知らせます。どんなエラー（ネットワークなし、GitHubの停止、レート制限、不正な応答）でも静かに失敗するので、ランチャーを止めたり中断させたりすることはありません。

GitHub Actionsはリリースごとに3つのバイナリをビルドします。

- `launcher-linux.yml` → `adaptive-learner-launcher`（Linux）
- `launcher-macos.yml` → `adaptive-learner-launcher`（macOS）
- `launcher-windows.yml` → `adaptive-learner-launcher.exe`

ランチャーは意図的に主要な配布チャネルではありません（Dockerがそれです）。composeコマンドを入力せずに「ダブルクリックでインストール」したいユーザーのために存在しています。

完全な3層設定チェーン（プロジェクトYAML < ユーザーオーバーレイ < env変数）は`docs/configuration.md`に記載されています。

## CI/CDアーキテクチャ

各ワークフローは独立して実行されます; 共有状態はありません。

| ワークフロー | トリガー | 実行内容 |
|---|---|---|
| `ci.yml` | `develop`、`main`へのpush / PR | テスト + lint + tsc |
| `coverage.yml` | 毎日のスケジュール、ディスパッチ | カバレッジHTML + xml（バックエンド、フロントエンド、プラグインごと） |
| `release-gate.yml` | `v*.*.*`タグのpush、ディスパッチ | バージョンピンのドリフトチェック |
| `deploy-gh-pages.yml` | `main`へのpush、ディスパッチ | GH Pagesビルド + デプロイ |
| `launcher-{linux,macos,windows}.yml` | `main`へのpush（パス`launcher/**`）、ディスパッチ | ランチャーバイナリ + `.sha256` のビルド（ワークフローのアーティファクト。リリースへの添付はリリース担当者が手動で行う） |
| `dexie-smoke.yml` | 毎日のスケジュール、`release/**`、ディスパッチ（PRでは実行しない） | Dexieモードのルートのスモークゲート |
