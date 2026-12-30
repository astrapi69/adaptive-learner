<!-- Translation: AI-generated, pending native review -->

# アーキテクチャ

Adaptive Learnerは4層のプラグイン駆動型アプリケーションです。

```
┌─────────────────────────────────────────────────────────────┐
│ フロントエンド     React 19 + TypeScript 6 + Vite 8 +       │
│                    Vitest 4 + Dexie 4 (IndexedDB) + TipTap  │
└─────────────────────────────────────────────────────────────┘
                            ↑↓ /api/*
┌─────────────────────────────────────────────────────────────┐
│ バックエンド       FastAPI ^0.136 + SQLAlchemy ^2.0 +       │
│                    Pydantic v2 + Alembic + Fernet           │
└─────────────────────────────────────────────────────────────┘
                            ↑↓ hookspecs
┌─────────────────────────────────────────────────────────────┐
│ PluginForge        ^0.10.0 (外部PyPI; target_applicationに  │
│                    よるアイデンティティゲート)              │
└─────────────────────────────────────────────────────────────┘
                            ↑↓ entry_points
┌─────────────────────────────────────────────────────────────┐
│ プラグイン         plugins/配下にプラグインごとの           │
│                    Poetryパッケージ。                       │
│                    一覧とティアはCLAUDE.mdにあります        │
└─────────────────────────────────────────────────────────────┘
```

新機能は**常にプラグインに属します**。ただし、コアに触れるもの（ユーザー / プロジェクト / 設定 / カリキュラム / トピック / レッスン / バックアップ / 同期 / システム / インポート）は除きます。

## デュアルストレージ（v0.7.0）

フロントエンドには、バッキングストアを選択する単一の接合点があります: `getStorage(): IStorageService`。2つの実装が1つのコントラクトを満たします。

- **`apiStorage`**（デフォルト）: FastAPIバックエンドと通信する`api/client.ts`の薄いラッパー。
- **`dexieStorage`**（ローカルファースト）: SQLAlchemyモデルをミラーリングする完全なIndexedDBスタック。AI呼び出しは`storage/ai/`名前空間を通じてブラウザから直接実行されます。

`IStorageService`（`storage/types/core/service.ts`）は名前空間を公開します（users、projects、settings、assessment、ストリーミング付きsession、tracking、tools、curricula、topics、lessons、plugins、imports、system、backup、export、subjects、tags、projectTaxonomy、gamification、anki、pronunciation、notebooklm、contentLoader、lessonProgress、elementErrors、pluginSettings、learningRepo、missions、github）。両方のバッキングがすべてのメソッドを実装しています。`DexieStorage`は1つの巨大ファイルではなく、`storage/dexie/`、`storage/gamification/`、`storage/lessons/`、`storage/content/`などの下にある、領域ごとの名前空間モジュールに分かれています。

ファクトリーは`localStorage["adaptive-learner.storage_mode"]`、次に`VITE_STORAGE_MODE`（GH Pagesビルドが設定します）、最後にデフォルトの`api`の順で読み取ります。モードの切り替えはライブスワップではありません: Settingsページが選択を保存し、再読み込みが必要である旨のトーストを表示します。

## 3層シークレット（v1.20.0 / Phase 34）

```
env変数           > secrets.yaml         > Fernet DBカラム
ADAPTIVE_LEARNER_*    ~/.config/...yaml      api_key_<provider>
```

すべてのAI呼び出しは`services/settings.resolve_api_key`経由でチェーンを確認します。

1. `ADAPTIVE_LEARNER_<PROVIDER>_API_KEY`環境変数。
2. `~/.config/adaptive_learner/secrets.yaml`の`ai.<provider>.api_key`。
3. Fernet復号化済みDBカラム。
4. `None` - AI呼び出しがUIにエラーを表示します。

ソースの帰属は`UserSettingsOut.key_source_*`（列挙型: `env` / `secrets_yaml` / `settings` / `none`）に記録されます。ソースがenvまたはsecrets_yamlの場合、Settings UIはSave / Removeを無効にします。

同じチェーンがプロバイダーごとの`default_model`オーバーライドにも適用されます。Phase 34の設計では`secrets.yaml`がUIオーバーライドより優先されます（パワーユーザー向けにファイル設定がUIより優先されます）。

## プラグイン構造

```
plugins/adaptive-learner-plugin-<name>/
  adaptive_learner_<name>/
    plugin.py     # <Name>Plugin(BasePlugin)、フックの実装
    routes.py     # FastAPIルーター（サービス関数に委譲）
    <module>.py   # ビジネスロジック
  tests/
    test_*.py     # pytestテスト
  pyproject.toml  # エントリーポイント: [project.entry-points."adaptive_learner.plugins"]
```

- プラグインクラスは`BasePlugin`（pluginforge）を継承します。
- ビジネスロジックは独自のモジュールに置き、routes.pyには置きません。
- routes.pyには委譲するFastAPIエンドポイントのみを含みます。
- フックスペックは`backend/app/hookspecs.py`に記述します。
- プラグインの依存関係はクラス属性として: `depends_on = ["session"]`。
- すべてのプラグインは無料（MIT）。ライセンス層は存在しません。

## フック（`backend/app/hookspecs.py`の10スペック）

| フック | タイミング | ファーストリザルト? |
|---|---|---|
| `get_assessment_questions(lang)` | 評価ページ読み込み | リスト |
| `calculate_profile(answers)` | 評価送信 | リスト |
| `create_session_prompt(...)` | 各チャットターン | yes |
| `ai_complete(messages, model, api_key, max_tokens)` | 標準AI呼び出し | yes（プロバイダーはモデルプレフィックスでルーティング） |
| `ai_complete_async(...)` | 並列サイクル境界評価（v1.5.0） | yes |
| `ai_complete_stream(...)` | ストリーミングセッション返答（v1.6.0） | yes |
| `recommend_method_switch(...)` | ダッシュボード + セッション | リスト |
| `on_session_complete(session, rating)` | セッション終了 | broadcast |
| `get_progress_summary(project_id)` | ダッシュボードウィジェット | broadcast |
| `get_tool_recommendations(profile, lang)` | ダッシュボードツール | broadcast |

## データフロー

```
UI (React) → IStorageService
            → （APIモード）FastAPIルーター → サービス → SQLAlchemy → SQLite
            → （Dexieモード）Dexieテーブル → IndexedDB
            ↓
            AIオーケストレーター → resolve_api_key (env > yaml > DB)
                            → pluginforge → プロバイダープラグインのai_complete*
                            → Anthropic / OpenAI / Gemini / Perplexity SDK
```

一方向です。ルーターからDBに直接アクセスしません。コアのリクエストサービスがDBに触れるのは、**リポジトリ**インターフェース（`backend/app/repositories/`、`deps.py`で組み立て）を通じてだけです。リポジトリパッケージはHTTPを含まず、ドメインエンティティを返します。プラグインはまだSQLAlchemyの`Session`を直接使います（リポジトリ移行のPhase 2は未着手です）。バックエンドにフロントエンドのコードはありません。

## エラー処理

```
フロントエンド       ApiError (status + detail) → ユーザーへのトースト
APIクライアント      HTTPエラー → ApiErrorに変換
ルーター             薄い層で何もキャッチしない。グローバル例外ハンドラーがマッピング。
サービス             AdaptiveLearnerErrorのサブクラスをスロー
プラグイン           PluginError(plugin_name, message)をスロー
外部                ExternalServiceError(service, message)でプロバイダーSDKを扱う
```

サービスは`HTTPException`を**絶対にスローしません**; ルーターは何も**キャッチしません**。`main.py`のグローバル例外ハンドラーがドメインエラーをHTTPステータスコードにマッピングします。完全なパターンは`.claude/rules/code-hygiene.md`を参照してください。

## 永続化

- バックエンド: SQLAlchemy + SQLite。Alembicマイグレーションは`backend/migrations/versions/`。
- 同期サーフェス: `sync_service.ALL_SYNC_TABLES`のすべてのテーブル。テーブルが追記専用かミュータブルかは、`backend/app/services/sync_tables.py`の`TableSpec.append_only`が決めます。テーブルそのものは領域ごとに[データモデル](data-model.md)にあります。
- 同期にAPIキーは流れません（#3854）: `SYNC_SECRET_TABLES`のテーブル（ロールバックキャッシュ`api_key_backups`）と`user_settings`の`api_key_*`フィールド（`EXCLUDED_USER_SETTINGS_FIELDS`、バックアップと同じリスト）は、どちらの方向にも同期されません。ブラウザ側のフィルタは`frontend/src/storage/sync/sync-secrets.ts`にあります。
- バックアップ形式: JSON; APIキーはエクスポート時に除去; リストアはマージ。
- テスト分離: 本番データディレクトリには`.adaptive-learner-production`マーカーがあり、テストがそれを検出した場合、`pytest.exit(returncode=2)`で実行が中断されます。

## フロントエンドの構造（巨大フォルダー分割後）

フォルダーは関心事/領域ごとにまとめられ、それぞれにバレル（`index.ts`）と親での再エクスポートがあります。

```
frontend/src/
  api/          FastAPIクライアント（fetch()が存在する唯一の場所）
  components/   UI。関心事ごと: dashboard/ lesson/ exercises/
                content/ settings/ nav/ progress/ session/ import/ ...
  features/     機能戦略のゲーティング（useFeatureAvailable, featureConfig）
  hooks/        Reactフック
  lib/          ビジネスロジック。領域ごと: lesson/ srs/ ai/
                adaptive/ review/ gamification/ content/ learning-path/ ...
  pages/        ルートコンポーネント + content/ dashboard/ lesson/
                learning-path/ onboarding/ system/ のサブディレクトリ
  shared/       アプリに依存しない再利用可能なコンポーネント
  storage/      デュアルストレージ。ストレージ層のページを参照。サブディレクトリ:
                dexie/ backup/ content/ gamification/ lessons/ ai/
                anki/ sync/ services/ types/
  styles/       デザイントークン + テーマごとのCSS
```

## ナビゲーション

メインナビゲーションは、型付きの1つのリスト（`components/nav/nav-targets.ts`）で、再利用可能な`NavGroup`によってグループ化された項目として描画されます: **学習**（ダッシュボード、学習パス、セッション）、**コンテンツ**（`/content`）、**進捗**（`/progress`）、それから設定とヘルプ。デスクトップでは上部のバー、狭い幅ではハンバーガードロワーとして表示されます。レンダラーは1つ、見せ方は2つです。モバイルの`BottomTabBar`（学習、コンテンツ、学習パス、進捗、その他。設定とヘルプは「その他」のボトムシートにあります）は、メニューの位置の設定（`useNavPosition`、デフォルトは`"top"`）で有効にする任意の機能で、レッスン中とファネルでは隠れます。いくつかのページはタブ付きのハブです。

- **ダッシュボード** - 概要 / アクティビティ / ミッションのタブ（`DashboardOverviewTab` / `DashboardActivityTab` / `DashboardMissionsTab`。マウントされるのはアクティブなタブだけです）。
- **ProgressHub**（`/progress`） - 概要 / 統計 / マイパス。
- **ContentHub**（`/content`） - 発見 / マイコンテンツ / インポート / 作成。順序はユーザーが変更できます（`contentTabOrderPref.ts`）。

古いリンクはリダイレクトで引き続き使えます（`/statistics` → `/progress?tab=stats`、`/curriculum` → `/progress?tab=paths`、`/discover` → `/content?tab=discover`、`/import` → `/content?tab=import`）。

## テーマ

CSS変数のデザイントークンが、すべての視覚的な性質を決めます。12個のテーマファイル（`light`、`dark`、`ocean`、`forest`、`high-contrast`、`sepia` + 推奨のWCAG AAプリセット`catppuccin-latte/-mocha`、`supabase`、`graphite`、`soft-pop`、`amethyst-haze`）と、OSに従う`auto`モードがあります。正規のトークンセットは、テーマごとに1回だけ`frontend/src/styles/themes/theme-*.css`に定義されます。テーマに依存しないトークンは`global.css`にあります。**Tailwind CSS v4 + shadcn/ui**を採用しています（v1.54.0以降、段階的な移行）。ユーティリティは`@theme`のブリッジを通じてCSS変数を使うので、どのテーマでも自動的に色が変わります。新しいUIはTailwindのユーティリティ（トークンに基づくもの）を使います。色のハードコードは禁止で、`no-hardcoded-colors.test.ts`が強制します。

## モバイル / PWA

`@media (max-width: 768px)`が正規のモバイル切り替え点（ハンバーガードロワー、44×44タッチターゲット、スタックレイアウト）です。`@media (max-width: 360px)`は極狭画面のセーフネットです。デスクトップスタイル（≥769px）は変更なし。

サービスワーカー（Workbox via vite-plugin-pwa）: GET `/api/`にNetworkFirstで4秒タイムアウト、24時間LRU、60エントリ上限。`/api/`へのミューテーションはNetworkOnlyです。
