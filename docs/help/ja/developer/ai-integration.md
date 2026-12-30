<!-- Translation: AI-generated, pending native review -->

# AI統合

Adaptive Learnerは、すべての学習会話において1往復あたり最大**3回**のAI呼び出しを行います。ストリーミングレスポンス、ステップ評価器、（ステップ7のみ）トピック遷移評価器です。4つのプロバイダーが標準搭載されており（そのうちPerplexityはバックエンド専用）、新しいプロバイダーは`ai_complete*`フックファミリーを通じて追加できます。

## ai_completeフック

```python
# backend/app/hookspecs.py
@hookspec(firstresult=True)
def ai_complete(
    messages: list[dict[str, Any]],
    model: str,
    api_key: str,
    max_tokens: int = 1024,
) -> str | None:
    """アシスタントのテキストを返します。このプラグインが``model``を処理しない場合はNoneを返します。"""
```

`firstresult=True`は、pluggyが最初のNone以外の戻り値で処理を停止することを意味します。各プロバイダープラグインは`model`のプレフィックスを確認し、そのモデルを所有している場合にアシスタントのテキストを返します。

```python
@hookimpl
def ai_complete(
    self, messages, model, api_key, max_tokens
) -> str | None:
    if not model.startswith("claude-"):
        return None
    # ... Anthropic APIを呼び出し、テキストを返す ...
```

4つのプラグインが同梱されています: `ai-anthropic`（claude-*）、`ai-openai`（gpt-*）、`ai-gemini`（gemini-*）、`ai-perplexity`（sonar-*）。Perplexityプラグインはバックエンド専用です（ブラウザ直接のクライアントがありません）。そのため、APIモードでは使えますが、Dexieモードのビルドでは使えません。

## 非同期とストリーミングのバリアント

```python
@hookspec(firstresult=True)
async def ai_complete_async(messages, model, api_key, max_tokens) -> str:
    """待機可能な非同期版。ai_completeと同じ形式。v1.5.0以降。"""

@hookspec(firstresult=True)
def ai_complete_stream(messages, model, api_key, max_tokens):
    """テキストデルタの非同期イテレータを返します。v1.6.0以降。"""
```

`ai_complete_async`は、ステップ6→7のサイクル境界でセッションルートが使用し、ステップ評価とトピック遷移を`asyncio.gather`で同時並行に実行します（`session.yaml`の`async_evaluation: true`）。

`ai_complete_stream`は、`start` / `chunk` / `done`イベントを送出するストリーミングSSEエンドポイント`POST /api/plugins/session/{id}/message/stream`を動作させます。

## プロバイダー選択ロジック（v1.20.0）

セッションルートの`_resolve_active_key()`は`services/settings.resolve_api_key(db, user_id, provider)`を呼び出し、3層チェーンを順に確認します。

1. `ADAPTIVE_LEARNER_<PROVIDER>_API_KEY`環境変数。
2. `~/.config/adaptive_learner/secrets.yaml`の`ai.<provider>.api_key`。
3. Fernet復号化済みの`UserSettings.api_key_<provider>`。
4. `None` - UIに`ai_error`を表示します。

`resolve_default_model(db, user_id, provider)`も同じチェーンでモデルオーバーライドを確認します（env > yaml > UIオーバーライド > `DEFAULT_MODELS[provider]`）。

その後、解決済みの値で`ai_complete*`が実行されます。一致するプロバイダーのプラグインがテキストを返し、それ以外はNoneを返します（firstresultは最初のヒットで停止します）。

## デュアルプロンプトアーキテクチャ（v0.5.0）と自動ループ（v1.4.0）

`user`ロールの`POST /api/plugins/session/{id}/message`は、最大3回のAI呼び出しを行います。

1. **学習返答** - `ai_complete_stream`経由でストリーミング。システムプロンプトは42セルマトリックスから`build_prompt(project, profile, method, cycle_step, lang)`で構成され、「学習者の言語で返答する」という明示的な指示が末尾に追加されます（`build_language_directive(lang)`、#827 - 下記参照）。`max_tokens=1024`。SSEが`start` / `chunk` / `done`イベントを送出します。
2. **ステップ評価器** - 別のシステムプロンプト（`EVALUATION_SYSTEM_PROMPT`）で、AIに交換内容を読み、JSON判定（`advance`、`confidence`、`reason`、`suggested_step`）を出力するよう指示します。`max_tokens=256`。評価器の判定が`cycle_step`の進行を制御します（`confidence ≥ 0.7`が条件）。
3. **トピック遷移** - ステップ7のみ。3回目のAI呼び出しがトピックが統合されたかどうかを判断し、新しいサブトピックで新しいサイクルを開始するかを決定します。セッションごとに最大`max_cycles=5`。

評価器がパースできないJSONを返した場合、決定論的な+1フォールバックが実行され（7を上限）、`fallback_used=True`が記録されます。

サイクル境界（ステップ6→7）では、`asyncio.gather`でステップ評価とトピック遷移が同時実行されます（〜T₂の待ち時間節約）。メッセージレスポンスの`timings`ブロックに返されます（`learning_ms`、`evaluation_ms`、`topic_transition_ms`、`total_ms`、`parallel_saved_ms`）。

## 42セルプロンプトマトリックス

`plugins/adaptive-learner-plugin-session/adaptive_learner_session/prompts.py`は、`dict[method, dict[step, dict[lang, str]]]` - 6つのメソッド、7つのステップ、2つの言語、84セルを保持します。各セルは1〜2文でAIの役割とステップのタスクを設定します。コンテキストブロック（「学習プロジェクト: 'X' | 目標: 'Y'. プロファイルヒント: …」）が構成時に追加されます。

Dexieモードでは、プロンプトは`frontend/src/data/session-prompts.json`にそのままエクスポートされ、`frontend/src/storage/ai/prompts.ts`で読み込まれます。同じテキスト、同じコンテキストブロック形式 - ドリフトは発生しません。

## 出力言語の指示（#827）

42セルマトリックスは2つの言語（de / en）だけで書かれています。そのため、ほかのUI言語を使う学習者には英語のプロンプトが渡り、英語の返答が返ってしまいます。これを直すために、「学習者の言語で応答する」という明示的な指示が、構成済みのシステムプロンプトに追加されます。学習者の言語を名前で示すので（英語名 + その言語での自称）、プロンプト自体がどの言語で書かれていても、AIはその言語で答えます。UIの**11**言語すべてに対応しています。

バックエンドは`plugins/adaptive-learner-plugin-session/.../prompts.py`（`LANGUAGE_NAMES` + `build_language_directive(lang)`）でこれを組み立てます。Dexieポートは`frontend/src/storage/ai/prompts.ts`（`buildLanguageDirective(lang)`）にあり、バイト単位で同一なので、2つのモードがずれることはありません。

## 新しいプロバイダーの追加

1. `plugins/adaptive-learner-plugin-ai-newprovider/`を作成します。 <!-- doc-ref-exempt: the directory the reader creates -->
2. `ai_complete`フックimplを実装します: モデルプレフィックスを確認し、プロバイダーのHTTP APIを呼び出し、テキストを返します。
3. `backend/app/services/ai_caller.py`の`DEFAULT_MODELS`に、プロバイダーと安価なデフォルトモデルを追加します。これが唯一のテーブルです（セッションプラグイン、インポート、レッスン検証が読み込み、2つ目のコピーはテストが拒否します）。
4. `app/schemas/__init__.py`の`AIProvider`列挙型にプロバイダー名を追加します。
5. `frontend/src/lib/constants.ts`の`AI_PROVIDERS`に追加します。
6. Dexieモードとの対応のため: `frontend/src/storage/ai/ai-providers.ts`にクライアントを追加し、`aiComplete()`からルーティングします。

各プロバイダープラグインは、そのフックimplとプロバイダー呼び出しを独立してテストします - テンプレートは`plugins/adaptive-learner-plugin-ai-anthropic/tests/`を参照してください（プロバイダーのHTTP呼び出しはモックされています）。

## ブラウザ直接呼び出し（Dexieモード）

Dexieモードでは、AI呼び出しはプラグインシステムを通じません。`storage/ai/ai-providers.ts`が直接HTTPリクエストを行います。AnthropicはCORSプリフライトをクリアするために`anthropic-dangerous-direct-browser-access: true`ヘッダーが必要です。OpenAIとGeminiはブラウザからの直接呼び出しをデフォルトで受け入れます。

デュアルプロンプトのロジックはどちらのモードでも同じです - `storage/ai/session-flow.ts`が`aiComplete()`を2回呼び出し、バックエンドと同じ方法で評価器のJSONを解析します。ブラウザ直接のAI機能はすべて、`frontend/src/lib/ai/`（純粋なエンジン）と`frontend/src/storage/ai/`（プロバイダーのクライアント）の下にあります。そのため、GitHub Pagesのデプロイでは、バックエンドなしでAIの全機能が動作します。

## 信頼度のしきい値

`backend/config/plugins/session.yaml`の`step_evaluation.confidence_threshold`（デフォルト0.7）は、実際の（フォールバックでない）評価器の判定がサイクルステップを実際に進めるかどうかを制御します。より保守的にするには高く設定し、より積極的にするには低く設定します。フォールバック判定（解析失敗）は、しきい値に関わらず常に+1の進行を適用します。

Dexieポートは`storage/ai/session-flow.ts`にハードコードされた0.7でこれを反映しています。`session-flow.test.ts`は`session.yaml`から値を読み込み、両者がずれると失敗します。UIの設定は意図的にありません。これらのキーは`# INTERNAL`で、YAMLでのみ変更します（#3436）。

## AI演習生成パイプライン（EXP-036 / AIX-01..06）

理論だけのレッスンには、AIに演習を作らせることができます。パイプラインは`generate -> quality-gate -> balance -> feedback`で、すべて`frontend/src/lib/ai/`の下にあります。エンジンはライブラリ品質で（アプリの状態をインポートしません）、プロバイダーのSEAM（接合点）を受け取ります。そのため、Dexie（ブラウザ直接）とAPIの経路が、それぞれ自分の補完関数を注入できます。

1. **生成（AIX-01）** - `exercise-generation-prompt.ts`がレッスンの理論ステップからプロンプトを組み立てます。`generate-exercises.ts`がAIを呼び出し、`exercise-generation-parser.ts`が返答を防御的に解析して、構造的に有効なカードにします（フェンス付き出力や前置きの文章を許容します）。
2. **品質ゲート（AIX-03）** - `exercise-quality-gate.ts`は決定論的な（AIを使わない）フィルターです。重複、1文字だけの答え、正解と同じ誤答選択肢、ペアが3つ未満のマッチングカードなどを拒否し、軽い問題は警告として示します。
3. **バランス（AIX-04）** - `exercise-distribution.ts`はカードを並べ替えます（削除はしません）。1つの演習タイプが先頭に偏らないように、また、ほかのタイプがある間は同じタイプが3回続かないようにします。`distributionGaps()`は欠けているタイプを報告するので、再生成のプロンプトで触れることができます。
4. **フィードバック付きの再生成（AIX-05）** - ユーザーのフィードバックがプロンプトに組み込まれ、もう一度実行されます。

理論だけのレッスンには「**演習を生成**」ボタンが表示され（AIX-02）、**一括生成**（AIX-06）は、レッスンごとのパイプラインを、セット内の理論だけのレッスンすべてに順番に実行します（`generate-exercises-for-set.ts` + `set-batch-deps.ts`）。順番に実行するのは、トークンの予算とレート制限のためです。進捗を報告し、エラーになったレッスンは飛ばし、`AbortSignal`に従います（生成済みのレッスンは残ります）。

## AIコンテンツ検証（EXP-033）

作成したコンテンツに対する、セット全体のAI品質チェックです。ユーザーはプロバイダーとモデルを選び、「**AIで確認**」のレポートを実行します。

- `content-validator.ts`は**一括の**プロンプト（1回の呼び出しにつき`VALIDATION_BATCH_SIZE`枚のカード）を組み立て、JSONの返答を解析します。`validation-runner.ts`は、同じプロバイダーの接合点の背後で、バッチを取りまとめ、カードごとの結果を集計します。コストの保護として、1回の実行あたりのカード数に上限があり、呼び出し側がレート制限を適用します。
- レポートはIndexedDBにキャッシュされ、Markdownに書き出せます（`validation-markdown.ts`）。「Checked with: <provider> <model>」という出所の行が付きます（`validation-provenance.ts`）。
- **コンテンツのハッシュと署名**（`content-hash.ts`、`validation-signature.ts`）が「**AI確認済み**」バッジを支えます。確認後にコンテンツが変わったセットは、検証済みとして表示されなくなります。

## 設定済みプロバイダーの一覧とプロバイダーごとのテスト（#810）

設定のAIタブには`ConfiguredProvidersTable`が表示されます。プロバイダーごとに1行で、モデル、**伏せ字のキーのプレビュー**（`lib/providers/maskSecret.ts`による先頭4文字 + 省略記号 + 末尾4文字）、使用中のプロバイダーを選ぶラジオボタン、**プロバイダーごとのテストボタン**があります。テストが呼び出すのは、プロバイダーの**モデル一覧**のエンドポイント（OpenAI `/v1/models`、Gemini `/v1beta/models`、Anthropic `/v1/models`）で、生成の呼び出し**ではありません**。そのため、テストの成功に費用はかかりません（#800）。

伏せ字のプレビューは、設定のペイロードで渡されます（`key_preview_<provider>`）。APIモードではサーバー側で、Dexieモードではクライアント側で計算されるので、一覧はどちらのモードでも機能します。

モデルの選択では、ライブのモデル一覧が**推奨**と**すべてのモデル**に分けられます（`lib/ai/model-recommendations.ts`）。推奨モデルの「ファミリー」の小さな静的リスト（IDのプレフィックスで照合し、日付が最も新しいものを採用）が、どのプロバイダーでも同じ2〜3個の良いモデルを先頭に出します。ライブの一覧は、同じモデル一覧のエンドポイントから取得します（Dexieモードでは`storage/ai/model-discovery.ts`、APIモードでは`backend/app/services/model_discovery.py`）。タブごとのsessionStorageキャッシュがあります。

## 機能のゲーティング（active / disabled / hidden）

AI機能は、中央のレジストリ（`frontend/src/features/featureConfig.ts`）と`useFeatureAvailable`フック（`features/useFeatureAvailable.ts`）でゲーティングされ、メモ化された`{mode, hasAiKey}`コンテキストから解決されます。AIに支えられた機能（セッションの開始/再開、会話分析、Anki抽出、NotebookLMの質問/ガイド、AIレッスン生成、発音）はすべて`NEEDS_AI_KEY`に入っています。使えるキーがあれば**active**、なければ**disabled**（理由は`api_key_required`）として表示され、黙って**hidden**になることはありません。見えるが無効、という機能状態のポリシー（#335）に沿っています。

## その他のAI機能（読み取り専用の概要）

いくつかのセッション以外の機能も、同じAIプロバイダープラグインを`ai_complete*`経由で使用します。

- **会話アナライザー**（Phase 12 / v0.9.0以降） - `frontend/src/chat_import/analysis.ts`がインポートされたトランスクリプトを16K文字単位で2メッセージのオーバーラップとともにチャンク処理し、チャンクごとに`ai_complete`を実行して結果をマージします。トピック / 弱点 / error_patterns / recommended_method / vocabulary（v1.20.0以降）を抽出します。寛容なJSONパーサーがHaikuクラスの不正な動作（フェンス付き出力、前文の散文）を処理します。
- **Anki抽出**（Phase 30 / v1.17.0） - `plugins/.../anki/card_extraction.py`がセッションや会話からフラッシュカード候補を抽出します。`analysis_result.vocabulary`が入力されている場合、語彙パスはAIなしでクライアントサイドで実行されます。
- **NotebookLM学習質問とガイド**（Phase 32 / v1.19.0） - `plugins/.../notebooklm/question_generator.py` + `study_guide.py`; 寛容なJSONパーサー; ユーザーが編集した質問は再生成をスキップします。
- **発音判定**（Phase 31 / v1.18.0） - `plugins/.../pronunciation.py`がターゲットフレーズを生成し、学習者の音声の類似性を判定します（適格性はLanguagesサブジェクト分類によって制限されます）。
