# API設計

ベース URL は `http://127.0.0.1:8000/api`。JSON のキーは snake_case、フロント関数は camelCase。担当区分は [画面設計](screen.md) と依頼時のバックエンド分担に対応します。実装済みの行は「実装」と表記します。残りはチームで確認する契約案です。

## エンドポイント

| 状態 | メソッド・パス | 担当 | 権限 | 入力 → 成功レスポンス | フロント関数 |
|---|---|---|---|---|---|
| 案 | POST /auth/register | 曽我 | 未ログイン可 | email, password, department_id, grade → 201 SessionUser | users.register |
| 案 | POST /auth/login | 曽我 | 未ログイン可 | email, password → 200 SessionUser | users.login |
| 案 | POST /auth/logout | 曽我 | 本人 | なし → 204 | users.logout |
| 実装 | GET /users/me | 曽我 | 本人 | なし → 200 SessionUser | users.getMe |
| 案 | PATCH /users/me | 曽我 | 本人 | 変更項目はレビュー後に確定 → 200 SessionUser | users.updateMe |
| 案 | GET /departments | 曽我 | 未ログイン可 | なし → 200 Master[] | users.getDepartments |
| 実装 | GET /categories | 高野 | ログイン | なし → 200 Master[] | questions.getCategories |
| 案 | GET /questions | 高野 | ログイン | 絞り込みクエリ → 200 Page<QuestionSummary> | questions.getQuestions |
| 案 | GET /questions/{id} | 高野 | ログイン | id → 200 QuestionDetail | questions.getQuestion |
| 案 | POST /questions | 高野 | ログイン | QuestionWrite → 201 QuestionDetail | questions.createQuestion |
| 案 | PATCH /questions/{id} | 高野 | 投稿者 | QuestionWrite の変更項目 → 200 QuestionDetail | questions.updateQuestion |
| 案 | DELETE /questions/{id} | 高野 | 投稿者 | id → 204 | questions.deleteQuestion |
| 案 | GET /users/me/questions | 高野 | 本人 | ページ指定 → 200 Page<QuestionSummary> | questions.getMyQuestions |
| 案 | GET /questions/{id}/answers | 穴田 | ログイン | id, ページ指定 → 200 Page<Answer> | interactions.getAnswers |
| 案 | POST /questions/{id}/answers | 穴田 | ログイン | body → 201 Answer | interactions.createAnswer |
| 案 | PATCH /answers/{id} | 穴田 | 投稿者 | body → 200 Answer | interactions.updateAnswer |
| 案 | DELETE /answers/{id} | 穴田 | 投稿者 | id → 204 | interactions.deleteAnswer |
| 案 | GET /users/me/answers | 穴田 | 本人 | ページ指定 → 200 Page<Answer> | interactions.getMyAnswers |
| 案 | GET /notifications | 穴田 | 受信者 | unread_only, ページ指定 → 200 NotificationPage | interactions.getNotifications |
| 案 | PATCH /notifications/{id} | 穴田 | 受信者 | is_read (boolean) → 200 Notification | interactions.updateNotification |

## JSON の型と例

- **SessionUser** は `{"email":"local-dev-1@example.invalid","department_id":1,"grade":3}`。本人にのみ返します。
- **Master** は `{"id":1,"name":"授業・履修"}`。学科の一覧も同じ形です。
- **QuestionWrite** は `{"title":"履修の相談","body":"おすすめはありますか？","category_id":1,"target_department_ids":[],"target_grades":[3,4]}`。空配列は全対象。PATCH で省略した項目は維持し、空配列を送った場合は指定を解除する案です。
- **QuestionSummary** は `id, title, body_preview, category (Master), target_departments (Master[]), target_grades (int[]), created_at, answer_count, is_mine`。**QuestionDetail** は `body_preview` を `body` に置き換え、`updated_at` を追加。
- **Answer** は `id, question_id, body, created_at, updated_at, is_mine`。回答の書き込みは `{"body":"シラバスが参考になります。"}`。
- **Notification** は `id, question_id, question_title, created_at, read_at`。日時は ISO 8601。編集前の `updated_at` と未読の `read_at` は `null`。
- **Page** は `{"items":[],"page":1,"page_size":20,"total":0}`。**NotificationPage** は同じ構造に、絞り込み前の本人の `unread_count` を追加します。

## 絞り込み・ページング案

| パラメータ | 型と扱い |
|---|---|
| q | 文字列。タイトル・本文の部分一致案 |
| category_id, department_id | 整数。軸ごとに1つ。質問の対象学科が空なら全学科に一致 |
| grade | 整数 1〜4。質問の対象学年が空なら全学年に一致 |
| created_from, created_before | タイムゾーン付き ISO 8601。開始を含み終了を除く。画面の期間選択から日付範囲に変換 |
| sort | 質問一覧で `newest` を既定。その他の選択肢は確認後 |
| page, page_size | 既定 1, 20。件数上限100の案。同時刻には id で順序を安定化 |
| unread_only | boolean、既定 false。通知一覧で使用 |

複数の絞り込み条件は AND で結合する案です。通知を開くときに既読にする案では、P08 が PATCH を呼んでから P04 へ移動します。P09 は保存後に同じ画面へ留まり、保存結果を表示します。

## エラーとアクセス権

| 状態 | 主なケース |
|---|---|
| 401 | 仮認証が無効、ユーザー1が未投入、本認証のセッションがない、ログイン失敗 |
| 403 | ログイン済みの他者による投稿の編集・削除 |
| 404 | 質問や回答が存在しない、通知が存在しないか本人宛てではない |
| 409 | 登録済みメールとの競合 |
| 422 | 必須項目、型、参照ID、日付範囲など入力の検証エラー |

FastAPI の標準形式は `{"detail":"..."}`、入力形式エラーは `detail` に検証エラーの配列が入ります。今後パスワード等を受け取る API を追加するときは、検証エラーの入力値やログへの出力を避けます。投稿、回答、通知の取得にはメールや投稿者・受信者のユーザーIDを含めません。所有権はサーバーで確認し、`is_mine` はUIの表示判断に使います。

本認証のセッション方式と CSRF 対策、アカウント変更項目、回答条件、表示順・文字数上限はチームで確認してください。F22 通報は追加機能候補です。
