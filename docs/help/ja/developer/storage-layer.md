<!-- Translation: AI-generated, pending native review -->

# ストレージレイヤー

ストレージレイヤー（`frontend/src/storage/`）は、フロントエンドに、単一の契約の背後にある2つの交換可能なバックエンドを提供します。この契約は`frontend/src/storage/types/core/service.ts`で、そこにある名前空間の一覧が基準です。

## ディレクトリ構成

`storage/`のルートには、2つの`IStorageService`実装とファクトリがあります。ポートされたロジックは、関心事ごとの10個のサブディレクトリにまとめられています。

- ルート: `api-storage.ts`（ApiStorage）、`dexie-storage.ts`（DexieStorage）、`index.ts`（`getStorage()`ファクトリ）。
- サブディレクトリ: `ai/`、`anki/`、`backup/`、`content/`、`dexie/`、`gamification/`、`lessons/`、`services/`、`sync/`、`types/`（`types/`自体は`content/`、`core/`、`integrations/`、`learning/`に分かれます）。

## IStorageService

`frontend/src/storage/types/core/service.ts`は、すべてのストレージ実装が満たすインターフェースを定義します。`api/client.ts`の`api.*`名前空間を1:1でミラーリングしています。

```typescript
export interface IStorageService {
  readonly mode: StorageMode;
  health(): Promise<{ status: string; version: string; debug: boolean }>;
  // Core
  i18n: II18nNamespace;
  users: IUsersNamespace;
  projects: IProjectsNamespace;
  settings: ISettingsNamespace;   // get/set including key_source_*
  assessment: IAssessmentNamespace;
  session: ISessionNamespace;     // includes streamMessage()
  tracking: ITrackingNamespace;
  tools: IToolsNamespace;
  curricula: ICurriculaNamespace;
  topics: ITopicsNamespace;
  lessons: ILessonsNamespace;
  plugins: IPluginsNamespace;
  imports: IImportsNamespace;
  system: ISystemNamespace;
  // Backup + export
  backup: IBackupNamespace;
  export: IExportNamespace;
  // Taxonomy
  subjects: ISubjectsNamespace;
  tags: ITagsNamespace;
  projectTaxonomy: IProjectTaxonomyNamespace;
  // Gamification + exports
  gamification: IGamificationNamespace;
  anki: IAnkiNamespace;
  pronunciation: IPronunciationNamespace;
  notebooklm: INotebookLmNamespace;
  // Content + learning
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

すべてのページは`getStorage()`ファクトリを通じて`IStorageService`を利用します。ページは`api/client.ts`やDexieデータベースを直接インポートしません。

## ApiStorage

`storage/api-storage.ts`は`api.*`への薄いパススルーです。すべてのメソッドが1:1で委譲します。

## DexieStorage

`storage/dexie-storage.ts`は、Dexie 4を通じてすべてをIndexedDBに永続化します。`storage/dexie/db.ts`のスキーマはSQLAlchemyのモデルをミラーリングし、ブラウザにしかないストアを加えています。どのストアがどのテーブルに対応するかは、領域ごとに[データモデル](data-model.md)のページにあります。

`DexieStorage`は1つの巨大ファイルではありません。関心事ごとにまとめられた、領域別の名前空間モジュールに分かれています。Dexieエンジン、汎用のCRUD名前空間、スキーマのマイグレーションは`storage/dexie/`にあります。

| モジュール | 役割 |
|---|---|
| `dexie/db.ts` | Dexieデータベースエンジン + スキーマバージョン |
| `dexie/db-migrations.ts` | 追加のみの前方マイグレーション |
| `dexie/db-rows.ts` / `dexie/dexie-rows.ts` | 行の形 + 汎用CRUD |
| `dexie/dexie-users.ts` | usersとprojectsの名前空間 |
| `dexie/dexie-settings.ts` | settings名前空間 |
| `dexie/dexie-session.ts` | セッションのオーケストレーション |
| `dexie/dexie-curricula.ts` | curricula + topics |
| `dexie/dexie-taxonomy.ts` | subjects + tags + projectTaxonomy |
| `dexie/dexie-imports.ts` | imports名前空間 |
| `dexie/dexie-user-data.ts` | 貢献、独自の学習パス、言語の重複の状態 |
| `dexie/badges-data.ts` | バンドルされたバッジのシードカタログ |

領域に固有のDexie名前空間は、`dexie/`ではなく、その領域のロジックと同じ場所にあります。

| モジュール | 役割 |
|---|---|
| `gamification/dexie-gamification.ts` | XP / バッジ / 連続記録 |
| `gamification/lesson-xp-dexie.ts` | レッスンXPのルール |
| `gamification/missions-dexie.ts` | デイリーミッション |
| `lessons/lesson-progress-dexie.ts` | レッスンの進捗 |
| `lessons/element-errors-dexie.ts` | 要素レベルのエラートラッキング（SRS） |
| `content/content-loader-dexie.ts` | コンテンツセット |

ポートされたAIとセッションのロジックは`storage/ai/`にあります。

| モジュール | 役割 |
|---|---|
| `ai/prompts.ts` | 42セルのシステムプロンプトマトリックス |
| `ai/step-evaluator.ts` | デュアルプロンプトのステップ評価のポート |
| `ai/session-flow.ts` | 開始 + メッセージのオーケストレーション |
| `ai/ai-providers.ts` | Anthropic/OpenAI/Gemini HTTPクライアント |

診断 / トラッキング / ツールのロジックは`storage/services/`にあります。

| モジュール | 役割 |
|---|---|
| `services/assessment.ts` | 12問パック + プロフィール計算機 |
| `services/tracking.ts` | アグリゲーター + buildCommitFromSession |
| `services/tools.ts` | rankTools + buildSpacedRecommendations |

バンドルデータは`frontend/src/data/`にあります。

- `assessment-questions.json` - バックエンドの`QUESTIONS`リストからそのままエクスポート（12問、多言語）。
- `session-prompts.json` - バックエンドの`_PROMPTS`辞書からそのままエクスポート（6メソッド × 7ステップ）。

## Dexieのデータ整合性

IndexedDBは複数タブで使われ、非同期です。そのため、単純な取得-展開-書き込みでは、同時の更新が失われます。DexieStorageは次の方法を使います。

- **アトミックな変更。保護のない読み取り-変更-書き込みは決して行いません。** その場でのフィールド更新には`table.modify(...)`を、全置換の`update`を包むには`db.transaction("rw", ...)`を使います。
- **DBレベルの安全網としての一意インデックス**（例: シングルトンの`&user_id`、バッジの`&key`、`userBadges`の複合インデックス`&[user_id+badge_id]`）。
- **追加のみの前方マイグレーション。** 新しいインデックスやテーブルはDexieのスキーマバージョンを上げます。アップグレードは既存の行を補完し、重複を取り除きます。既存バージョンのストアをその場で変更することはなく、代わりに新しい`version(n)`を追加します。

## バックアップ形式

バックアップは`.alb`ファイルです - 単一のJSONダンプではなく、ZIPです。テーブルのデータのほかに、フロントエンドがどちらのストレージモードでも自分で取り込み、適用するブロックを含みます（一覧は`frontend/src/lib/backup/portableBackup.ts`にあります）。たとえば、localStorageのスナップショット、`plugin_settings`（接続したコンテンツリポジトリ、引き換えた招待、Learning Repositoryのスイッチなど。リポジトリのトークンとリポジトリのフォルダーは含まれません）、`ai_validation_results`（AIコンテンツ確認のキャッシュされたレポート。APIモードでは空）です。完全バックアップの経路はすべて`exportPortableBackup` / `restoreClientSnapshots`を通ります。テーブルのロジックは`storage/backup/`にあります。取得元がまだ提供しているダウンロード済みのセットは、`content_sets`ではなく`content_set_refs`（取得元、セットID、バージョン）に入り、復元時にもう一度ダウンロードされます。自作のセットと、ほかの方法では取り戻せないセットは、`content_sets`に残ります（`frontend/src/lib/backup/references/contentReferences.ts`）。

## 3番目のストレージバックエンドの追加

任意の永続化レイヤー（Supabase、Firestore、カスタムREST APIなど）で`IStorageService`を実装します。`storage/index.ts`のファクトリに登録します。

```typescript
if (mode === "supabase") {
  cachedStorage = supabaseStorage;
}
```

`storage/types/core/service.ts`の`StorageMode`型にモードを追加します。

```typescript
export type StorageMode = "api" | "dexie" | "supabase";
```

Settings UIのストレージモードセクションに配線します。他のファイルは変更不要です。ページは引き続き`getStorage()`を通じてアクセスします。

## ブラウザ直接AIコール

`storage/ai/ai-providers.ts`は3つのプロバイダークライアントを実装しています。

- **Anthropic** - `anthropic-dangerous-direct-browser-access: true`ヘッダーを付けて`https://api.anthropic.com/v1/messages`にPOST。これはAnthropicのブラウザ呼び出し元向けの明示的なオプトインです。このヘッダーがないとCORSが拒否します。
- **OpenAI** - `Authorization: Bearer ${apiKey}`を付けて`https://api.openai.com/v1/chat/completions`にPOST。CORSはデフォルトで開放されています。
- **Gemini** - `https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={apiKey}`にPOST。クエリパラメーター認証で、systemフィールドなし。systemメッセージは最初のユーザーターンに折り込まれます。

3つすべてがエラーを`ApiError(status, "Provider: detail")`に正規化するため、既存のフロントエンドトースト / GitHub Issue UXが分岐なしにレンダリングできます。

## Dexieモードでなぜ平文のAPIキーなのか？

DexieモードではユーザーのAPIキーはIndexedDBに平文で格納されます（`UserSettings.api_key_{provider}`）。許容できる脅威モデル:

- データはユーザー自身のデバイスから外に出ません。
- AIプロバイダーのみがキーを見るネットワークエンドポイントです。
- IndexedDBでの暗号化には、セッションごとのパスワードプロンプト（UX的に不親切）か、アプリにバンドルされた固定キー（攻撃者がバンドルを持っているのでセキュリティ上の見せかけ）が必要になります。

サーバーモードの動作は異なります。APIキーはFernet暗号化で保存されます（`ADAPTIVE_LEARNER_SECRET_KEY`）。ApiStorageは平文を見ません。

両モードともプロバイダーごとのソース属性（`UserSettings.key_source_anthropic | openai | gemini`）を公開し、UIが「Key from: secrets.yaml」/「environment」/「Settings」とレンダリングできるようにしています。Dexieモードではブラウザのサンドボックスにはファイルシステムアクセスがないため、ソースは`settings`または`none`に縮退します（`secrets.yaml`はデスクトップ / サーバーモードの概念です）。

## モード解決

`storage/index.ts`は次の順序でモードを解決します。

1. ビルド時の`VITE_STORAGE_MODE === "dexie"` - Dexie専用のデプロイ（GH Pages / インストールしたPWA）にはバックエンドがないため、これが決定的で、保存されたどの設定よりも優先されます。保存されたままの古い`"api"`の選択は、そこでは決して満たせず、すべてのリクエストが404になってしまいます。
2. `localStorage["adaptive-learner.storage_mode"]` - Settingsでのユーザーの選択。ビルドがDexie専用ビルドでない場合にのみ参照されます。
3. `VITE_STORAGE_MODE`（そのほかの値） - ビルド時のデフォルト。
4. フォールバック: `"api"`（ローカル開発のデフォルト）。

結果はページのライフタイム中キャッシュされます。テストコードは`_resetStorageCacheForTests()`でリセットできます。
