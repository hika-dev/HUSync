# HUSync チーム開発ガイド

```mermaid
flowchart LR
    browser[React 画面] --> client[API 関数と共通 Fetch]
    client --> router[FastAPI ルーター]
    router --> auth[共通の認証依存関数]
    router --> schema[Pydantic 入出力]
    router --> orm[SQLAlchemy モデルとセッション]
    orm --> db[(ローカル PostgreSQL)]
```

## 開発の順番

1. 対象機能の [要件と優先度](requirements.md)、[画面](screen.md)、[DB設計](database.md)、[API設計](api.md) を読む。実装前に入出力例と権限を共有する。
2. 各自が README の手順でローカル環境を作成し、Swagger UI のカテゴリ取得とホームの仮質問一覧を確認する。
3. 優先度が高い認証・質問・回答と編集削除を分担して着手する。API側と画面側は合意したJSON例で並行作業する。
4. 検索・投稿管理・回答通知を統合し、設定と既読管理を進める。通報は優先度を確認して着手する。
5. 本認証を接続し、仮認証を無効にして本人と他人の操作、未ログイン時の応答、匿名レスポンスを検証する。授業の節目は既存の日程表を参照する。

## フォルダと担当

| 場所 | 役割 |
|---|---|
| frontend/src/pages | 画面単位の JSX。画面固有の状態、入力、イベント、通信の実行タイミング |
| frontend/src/components、styles | 共通ヘッダーと再利用するUI、共通CSS |
| frontend/src/api、contexts | 領域別の通信関数、Fetch の共通処理、認証状態 |
| frontend/src/App.jsx、main.jsx | URLと画面の対応、React の起動 |
| backend/app/routers、schemas、models | URL・権限と処理、APIの入出力、DBのテーブル |
| backend/app/main.py、database.py、dependencies.py、config.py | ルーター登録とCORS、DBセッション、認証、環境変数 |
| backend/scripts | DB初期化と、カテゴリマスタ・開発用データの投入 |

| 担当 | pages | バックエンドとAPI通信 |
|---|---|---|
| 曽我 | LoginPage、RegisterPage、MyPage、SettingsPage | users の router/schema/model/API。認証依存関数と AuthContext の本認証への接続 |
| 高野 | QuestionDetailPage、QuestionNewPage、QuestionEditPage | questions の router/schema/model/API。質問検索とカテゴリ |
| 穴田 | HomePage、NotificationsPage | interactions の router/schema/model/API。回答と通知 |

例えば P03 の担当は穴田、質問一覧の router と `getQuestions` は高野です。P04 の回答フォームは高野、回答の router と `createAnswer` は穴田です。共通ファイルの変更は事前に共有してください。

## APIから画面まで作る

1. **契約を読む**。例えば回答投稿なら `POST /api/questions/{id}/answers` の本文、レスポンス、401・404・422 を API 設計書で照合します。
2. **DB を確認する**。`models/interactions.py` の `Answer` は保存先、外部キー、制約を定義します。`schemas/interactions.py` の `AnswerWrite` は受け取る JSON の形です。レスポンスの Pydantic モデルを別途追加すると、返す列を限定できます。
3. **ルーターを書く**。`routers/interactions.py` でパス・メソッド・`response_model` を宣言し、`DbSession` と `CurrentUser` を引数に追加します。対象の存在と権限を確認し、回答と通知を同じトランザクションで保存します。既存の3ルーターは `main.py` で登録済みです。
4. **Swagger UI で試す**。成功ケース、存在しないID、入力不足、本人以外の変更を確認します。開発DBではユーザー1の投稿と他のユーザーの投稿を使い分けます。
5. **通信関数を追加する**。`frontend/src/api/interactions.js` から `request` を呼び、JSON ボディをオブジェクトのまま渡します。GET の絞り込みは `URLSearchParams` で組み立てます。HTTP エラーには `ApiError.status` を使えます。
6. **画面を実装する**。`QuestionDetailPage.jsx` で `useParams` から ID を受け取り、表示時の読み込みは `useEffect`、投稿はフォームの送信ハンドラで行います。読み込み、空、失敗、成功を個別に扱います。共通化できる入力部品は `components/` へ移します。

API未完成時は API 設計のJSON例をページ内の一時変数で返し、画面の状態や表示を先に作ります。API完成後に実通信へ差し替え、空配列・エラー・遅延の扱いを確認します。画面固有の処理はページ内、HTTP通信は `api/`、複数画面で共有する認証状態は `contexts/` に置きます。コンポーネントは繰り返し使うUIや、表示の責務が独立した部分から分けます。

## 仮認証とテストデータ

README のフラグとローカルランチャーを使用します。ルーターは `CurrentUser` からログインユーザーを取得し、画面は `useAuth()` で認証状態を参照します。本認証の実装後は `get_current_user` でセッションを検証し、ログイン・ログアウト後に `refreshUser()` を呼びます。

開発データはユーザー1と他ユーザーの投稿を含みます。通知2件がユーザー1宛てで、既読・未読が1件ずつあります。カテゴリ・学年・日付が異なる質問を絞り込みに使えます。開発データ投入と仮認証は別フラグです。ローカルランチャーはループバック固定で、仮認証を使う開発端末をトンネルやリバースプロキシで公開しないでください。

## DB構造の変更

1. チームでDB/APIへの影響を確認し、設計とモデルを同じPRで更新します。
2. 新規DBは `init-db.bat` でテーブルを作成できます。既存テーブルの列変更は `create_all` の対象外です。旧質問テーブルの扱いは [README の旧DB手順](../README.md#旧dbを使っている場合) を参照してください。既存データを保持する変更は適用順を決め、レビューした変更SQLと適用手順を共有します。
3. テストデータ投入を再確認し、既存データを消す操作が必要な場合は関係者と先に合意します。

## Git・GitHub

作業前に `git status` を確認し、作業ツリーがクリーンな状態で開始します。チームの既定ブランチが `main` の例です。

```powershell
git switch main
git pull --ff-only
git switch -c feature/question-detail
git status
git add frontend/src/pages/QuestionDetailPage.jsx
git diff --cached
git commit -m "Add question detail page"
git push -u origin feature/question-detail
```

GitHub で **Compare & pull request** を開き、変更内容、確認手順、API契約の変更有無を記載し、担当者にレビューを依頼します。他の変更を作業ブランチに取り込む場合は、作業をコミットしてから `git fetch origin`、`git merge origin/main`。競合した箇所は相手と意図を確認し、編集後に `git add` と `git commit` で解消します。PR確認後にデフォルトブランチへ統合します。

## 命名とセキュリティ

- DB、Python、JSON は snake_case。テーブル名は英語複数形。React コンポーネントは PascalCase、JS関数は camelCase。
- `.env`、DB接続情報、ハッシュをコミットしない。公開環境ではHTTPSを使用し、仮認証・開発データ設定を無効にする。
- 新規登録時はパスワード用ハッシュ方式を採用し、入力値やハッシュをレスポンス・ログに載せない。
- DBで投稿者・受信者を照合する。公開用の JSON は許可した項目だけを定義し、Reactでは投稿本文をテキストとして描画する。SQLAlchemyの条件式で入力をバインドする。
