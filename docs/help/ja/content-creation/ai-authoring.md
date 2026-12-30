# AI でレッスンを作る

チャット AI はあなたの代わりにレッスンを書けますが、レッスンの形式を知っている場合に限ります。多くのチャット AI は公開されたウェブアドレスしか読めないため、このリポジトリ内のファイルパスは役に立ちません。このページでは、渡すべき公開アドレス、コピーして使えるプロンプト、使う前に結果を確認する方法をまとめます。

---

## AI に渡す公開リンク

次のアドレスをチャットに貼り付けます。

- **形式ガイド**（レッスンファイルのフィールドごとの要約）：<https://raw.githubusercontent.com/astrapi69/adaptive-learner-content-template/main/docs/LESSON-FORMAT.md>
- **JSON Schema**（機械可読の定義。フィールド名と型については最終的な拠り所）：<https://raw.githubusercontent.com/astrapi69/adaptive-learner-content-template/main/schema/lesson.schema.json>
- **サンプルレッスン**（形をまねるための、小さく有効なレッスン）：<https://raw.githubusercontent.com/astrapi69/adaptive-learner-content-template/main/sets/en/es-a1/lessons/01-example.json>

AI がリンクを開けない場合は、代わりに 3 つのファイルの内容をチャットに貼り付けます。

## 生成用プロンプト

プロンプトをコピーし、角括弧の語を置き換えて送信します。

```text
あなたは学習アプリ Adaptive Learner のレッスンを 1 つ書きます。
まず次の 3 つの公開ファイルを読み、そのとおりに従ってください。
1. 形式ガイド: https://raw.githubusercontent.com/astrapi69/adaptive-learner-content-template/main/docs/LESSON-FORMAT.md
2. JSON Schema: https://raw.githubusercontent.com/astrapi69/adaptive-learner-content-template/main/schema/lesson.schema.json
3. サンプルレッスン: https://raw.githubusercontent.com/astrapi69/adaptive-learner-content-template/main/sets/en/es-a1/lessons/01-example.json

課題: [テーマ] についてのレッスンを、[解説の言語] を話す学習者向けに 1 つ書いてください。レベル: [レベル]。分野: [language、または学習分野]。語学レッスンでは、学習する言語は [学習対象言語] です。

ルール:
- 答えは JSON ファイル 1 つだけを、1 つのコードブロックで、前後に文章を付けずに出力してください。
- ファイルは JSON Schema に対して有効でなければなりません。スキーマが定義していないキーは使わないでください。
- 最上位の必須フィールドは `id`、`title`、`steps` です。形式ガイドの説明に従って `description`、`domain`、`source_language`、`target_language`、`estimated_minutes`、`cards` を追加してください。
- すべての id は短い kebab-case のスラッグで、同じ種類の中で一意にします。レッスンの `id` は `.json` を除いたファイル名と一致させます。
- Markdown の `body` を持つ理論ステップを少なくとも 1 つ、少なくとも 2 種類以上の演習を合計 5 つ以上含めてください。
- `card_ids` の各項目は `cards` に存在するカードを指してください。
- `free_text` は受け付ける答えを 2 つ以上、`matching` はペアを 3 組以上、`multiple_choice` は選択肢を 2 つ以上で正解をちょうど 1 つにしてください。
- `stable_id` フィールドと `$schema` キーは追加しないでください。
- 実際の文字（ä、é、ñ、ß）で書き、ASCII の代用表記は使わないでください。
- 語学レッスンでは、学習する言語と解説の言語を異なるものにしてください。
- 確かな事実だけを書いてください。自信がない項目は省いてください。
```

## 使う前に結果を確認する

- レッスンを自分で読みます。AI は事実を作り上げたり、複数ある正解のうち 1 つしか受け付けなかったりすることがあります。内容の責任はあなたにあります。
- 形式はレッスンをインポートするときにアプリが確認します（下記参照）。レッスンをセットとして公開する前には、さらに[コンテンツテンプレート](https://github.com/astrapi69/adaptive-learner-content-template)をコピーし、ファイルをセットに入れて、`make validate`（構造とスキーマ）と `make lint`（エンジンのルールと品質の最低基準）を実行します。どちらもテンプレートの[はじめにガイド](https://github.com/astrapi69/adaptive-learner-content-template/blob/main/docs/GETTING-STARTED.md)で説明されています。 <!-- doc-ref-exempt: make targets of the content template repository, not of this repo -->
- 任意で、2 つ目の AI にテンプレートの[レビュー用プロンプト](https://github.com/astrapi69/adaptive-learner-content-template/blob/main/docs/ai-review-prompt-template.md)でレッスンを確認させます。構造だけでなく内容と言い回しも確認します。

## アプリでレッスンを使う

1. AI の回答全体をコピーします。コードブロックの前後に文章があっても問題ありません。
2. アプリで**インポート**（`/import`）を開き、**レッスンをインポート**、続いて**クリップボードから貼り付け**をクリックします。ブラウザーが許可しない場合は、入力欄をタップしてテキストを貼り付け、**確認**をクリックします。保存した `.json` または `.txt` ファイルを選ぶこともできます。
3. アプリは何かを保存する前に、テキストをレッスン形式に照らして確認します。合っていれば、プレビューにタイトル、言語、演習の数が表示されます。**インポート**をクリックします。続けて**レッスンを開く**で始められます。レッスンは同じページの**マイレッスン**にも表示され、再生したりレッスンクリエイターで編集したりできます。

テキストが形式に合わない場合、アプリは**インポートできません**と表示し、最初に見つかった問題を技術的な説明で示します。たとえば、欠けているフィールドや、レッスンにないカードを指している演習です。回答の終わりが欠けている場合は、回答が不完全だと表示します。**AI向けのメッセージをコピー**をクリックし、メッセージをチャットに貼り付け、修正された回答を同じ入力欄に入れてください。同じタイトルのレッスンをすでにインポートしている場合、アプリは**上書き**するか**コピーとしてインポート**するかを尋ねます。

回答に複数のレッスンが含まれている場合、アプリはそれらを 1 つのセットとしてまとめてインポートします。**マイレッスン**では、自分の複数のレッスンを 1 つのセットにまとめられます。[マイレッスン](../user-guide/my-lessons.md)を参照してください。ダウンロード用のセットとして他の人にレッスンを提供するには、自分のコンテンツリポジトリに置きます。[複数のコンテンツリポジトリ](../features/content-repos.md)を参照してください。

## 関連ページ

- [レッスンをインポートする](importing.md) - AI からアプリまでの手順を、完全な例とともに順番に説明
- [マイレッスン](../user-guide/my-lessons.md) - 自分のレッスンのインポート、再生、編集、まとめ
- [レッスンを作成する - 概要](overview.md)
- [レッスンコンテンツを作成する（開発者向け）](../developer/authoring-content.md) - スキーマの詳細、アセット、コード／数式カード
- [複数のコンテンツリポジトリ](../features/content-repos.md) - 自分のリポジトリを接続する
