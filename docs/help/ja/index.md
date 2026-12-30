<!-- Translation: AI-generated, pending native review -->

# Adaptive Learner

**あなたが実際に学ぶやり方で、学びましょう。**

Adaptive Learner は、研究に裏付けられた 6 メソッド・モデルに
基づく、オープンソースの学習の相棒です。12 問の診断に答えると、
アプリがあなたに合うメソッドを見つけ、その後、AI が支援する
セッションが 7 ステップの学習サイクルを案内します。アプリは、
あなたが実際にどう学ぶかに合わせて教え方を変えます。開発は
継続中です。現在のバージョンは
[リリースページ](https://github.com/astrapi69/adaptive-learner/releases)で確認できます。

[今すぐ試す](https://astrapi69.github.io/adaptive-learner/){ .md-button .md-button--primary }
[GitHub](https://github.com/astrapi69/adaptive-learner){ .md-button }
[機能概要](features/overview.md){ .md-button }

---

## ほかと違うところ

### 1 つではなく、6 つのメソッド

多くの学習アプリは、単語カード、動画、ゲーム風の連続記録など、
1 つのやり方だけを選び、誰もが同じように学ぶと考えています。
Adaptive Learner には 6 つのメソッド（演繹的、帰納的、誤りベース、
対話的、文脈的、AI 適応型）があり、成長に合わせて切り替えるのを
助けます。

[6 つのメソッド →](concept/six-methods.md)

### 7 ステップの学習サイクル

各セッションは、インプット → 試行 → エラー → フィードバック →
適応 → 繰り返し → 統合の順に進みます。デュアルプロンプトの AI が
ターンごとに、先へ進む、とどまる、戻るのどれがよいかを評価します。
ベルトコンベヤーではなく、本当に理解に合わせたペースです。

[7 ステップサイクル →](concept/seven-steps.md)

### ローカルファースト、AI 搭載

公開版の PWA は**ローカルモード**で動きます。ブラウザには、あなたの学習の進捗、
統計、設定、API キーなどが保存されます。
デスクトップアプリには、[ストレージモード](user-guide/settings.md#storage-mode)の
切り替えもあります。AI キーは自分のものを使います。PWA として
インストールすると、過去のセッションとダッシュボードはオフラインでも
使えます。

[はじめに →](user-guide/getting-started.md)

### 学習のための Git

セッションはコミットです。数週間たつと傾向が見えてきます。連続記録も
大切ですが、それが目的ではありません。目的はパターンです。どの
メソッドがどのテーマに合うか、どこに頭を使う時間をかけているか、
どのメソッドの切り替えが前進につながったか、ということです。

[記録 →](concept/tracking.md)

---

## クイックスタート

1. [astrapi69.github.io/adaptive-learner](https://astrapi69.github.io/adaptive-learner/)
   で**公開版のアプリを開きます**。
2. **言語を選び**、**名前とテーマ**を入力します。
3. コンテンツページから**最初のレッスンを始めます**。AI キーは
   必要ありません。
4. **任意: 12 問の診断に答えます**（約 2 分）。
5. **任意: AI の API キーを追加し**（Anthropic、OpenAI、または
   Gemini。デスクトップアプリでは Perplexity も使えます）、
   ダッシュボードから AI セッションを始めます。

[はじめにの全文 →](user-guide/getting-started.md)

---

## ドキュメント

- [**ユーザーガイド**](user-guide/getting-started.md) - アプリを使う
  学習者向け。
- [**コンセプト**](concept/philosophy.md) - 教育的な考え方。
- [**開発者向けドキュメント**](developer/architecture.md) - 貢献者と
  プラグインの作者向け。
- [**API リファレンス**](api/overview.md) - 連携する開発者向け。

---

## 状況

活発に開発中です。現在のバージョンとその主な内容は
[GitHub のリリースページ](https://github.com/astrapi69/adaptive-learner/releases)に、
全履歴は
[changelog/releases](https://github.com/astrapi69/adaptive-learner/tree/main/changelog/releases)
にあります。

- バックエンド、プラグイン、フロントエンド（Vitest）にわたる
  **数千の自動テスト**。さらに、Playwright のスモークテストと
  Dexie モードのリリースゲート
- **11 の UI 言語、すべて完全に翻訳済み**（DE / EL / EN / ES /
  FR / HI / ID / JA / KO / PT / TR）
- 診断、セッション、記録、ツール、ゲーミフィケーション、anki、
  notebooklm、learning-repo、content-loader、missions の**プラグイン**と、
  AI プロバイダーごとのプラグイン（Anthropic、OpenAI、Gemini、
  Perplexity）
- 複数のコンテンツ言語と分野にわたる**同梱のコンテンツセット**。
  現在の一覧は、アプリのセットブラウザに表示されます
- **1 つの SQLAlchemy ドメインモデル**（`backend/app/models/__init__.py`）。
  テーブルごとに同期されます（`sync_service.ALL_SYNC_TABLES`）
- **2 つのストレージモード**（ローカルの IndexedDB / FastAPI
  バックエンド）と、デスクトップランチャーの `secrets.yaml` による上書き
- **MIT ライセンス**

ソースコード、イシュー、貢献：
[github.com/astrapi69/adaptive-learner](https://github.com/astrapi69/adaptive-learner)
