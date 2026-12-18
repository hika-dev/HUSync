# API設計

ベース URL は `http://127.0.0.1:8000/api`。JSON のキーは snake_case、フロント関数は camelCase。担当区分は [画面設計](screen.md) と依頼時のバックエンド分担に対応します。実装済みの行は「実装」と表記します。残りはチームで確認する契約案です。

## エンドポイント

| 状態 | メソッド・パス | 担当 | 権限 | 入力 → 成功レスポンス | フロント関数 |
|---|---|---|---|---|---|
| 実装 | POST /auth/register | 曽我 | 未ログイン可 | email, password, department_id, grade → 201 SessionUser | users.register |
| 実装 | POST /auth/login | 曽我 | 未ログイン可 | email, password → 200 SessionUser | users.login |
| 実装 | POST /auth/logout | 曽我 | 本人 | なし → 204 | users.logout |
| 実装 | GET /users/me | 曽我 | 本人 | なし → 200 SessionUser | users.getMe |
| 実装 | PATCH /users/me | 曽我 | 本人 | department_id, grade の変更項目 → 200 SessionUser | users.updateMe |
| 実装 | GET /departments | 曽我 | 未ログイン可 | なし → 200 Master[] | users.getDepartments |
| 実装 | GET /categories | 高野 | ログイン | なし → 200 Master[] | questions.getCategories |
| 実装 | GET /questions | 高野 | ログイン | 絞り込みクエリ → 200 Page<QuestionSummary> | questions.getQuestions |
| 実装 | GET /questions/{id} | 高野 | ログイン | id → 200 QuestionDetail。存在しなければ 404 | questions.getQuestion |
| 実装 | POST /questions | 高野 | ログイン | QuestionWrite → 201 QuestionDetail。存在しないカテゴリ・学科は 422 | questions.createQuestion |
| 実装 | PATCH /questions/{id} | 高野 | 投稿者 | QuestionWrite の変更項目 → 200 QuestionDetail。updated_at を記録。変更項目なしは 422 | questions.updateQuestion |
| 実装 | DELETE /questions/{id} | 高野 | 投稿者 | id → 204。回答・通知も CASCADE で削除 | questions.deleteQuestion |
| 実装 | GET /users/me/questions | 高野 | 本人 | ページ指定 → 200 Page<QuestionSummary>。新着順 | questions.getMyQuestions |
| 案 | GET /questions/{id}/answers | 穴田 | ログイン | id, ページ指定 → 200 Page<Answer> | interactions.getAnswers |
| 実装 | POST /questions/{id}/answers | 穴田 | ログイン | body → 201 Answer。質問者以外の回答時に通知を作成 | interactions.createAnswer |
| 案 | PATCH /answers/{id} | 穴田 | 投稿者 | body → 200 Answer | interactions.updateAnswer |
| 案 | DELETE /answers/{id} | 穴田 | 投稿者 | id → 204 | interactions.deleteAnswer |
| 案 | GET /users/me/answers | 穴田 | 本人 | ページ指定 → 200 Page<Answer> | interactions.getMyAnswers |
| 実装 | GET /notifications | 穴田 | 受信者 | unread_only, ページ指定 → 200 NotificationPage | interactions.getNotifications |
| 実装 | GET /notifications/unread-count | 穴田 | 受信者 | なし → 200 `{"unread_count":2}` | interactions.getUnreadCount |
| 実装 | PATCH /notifications/read-all | 穴田 | 受信者 | なし → 200 `{"unread_count":0}` | interactions.readAllNotifications |
| 実装 | PATCH /notifications/{id} | 穴田 | 受信者 | is_read (boolean) → 200 Notification | interactions.updateNotification |

## JSON の型と例

- **SessionUser** は `{"email":"local-dev-1@example.invalid","department_id":1,"grade":3}`。本人にのみ返します。
- **Master** は `{"id":1,"name":"授業・履修"}`。学科の一覧も同じ形です。
- **QuestionWrite** は `{"title":"履修の相談","body":"おすすめはありますか？","category_id":1,"target_department_id":null,"target_grades":[3,4]}`。学科は有効なIDまたは `null`（全学科）。学年は1〜4の重複しない整数を1つ以上含む配列とし、空配列、範囲外の値、`null` は `422`。APIで各学年を `questions.target_grade_1`〜`target_grade_4` に変換します。
- **POST** で対象学科・学年を省略すると、その軸は全対象になります。**PATCH** で省略した項目は維持します。対象学科を全学科に戻すときは `target_department_id: null`、対象学年を全学年に戻すときは `target_grades: [1,2,3,4]` を送ります。
- **QuestionSummary** は `id, title, body_preview, category (Master), target_department (Master または null), target_grades (int[]), created_at, answer_count, is_mine`。`target_grades` は昇順で返します。**QuestionDetail** は `body_preview` を `body` に置き換え、`updated_at` を追加。
- **Answer** は `id, question_id, body, created_at, updated_at, is_mine`。回答の書き込みは `{"body":"シラバスが参考になります。"}`。
- **Notification** は `id, question_id, question_title, created_at, read_at`。日時は ISO 8601。編集前の `updated_at` と未読の `read_at` は `null`。
- **Page** は `{"items":[],"page":1,"page_size":20,"total":0}`。**NotificationPage** は同じ構造に、絞り込み前の本人の `unread_count` を追加します。
- **UserRegister** は `email, password, department_id, grade`。パスワードは8〜128文字、学年は1〜4とする。
- **UserLogin** は `email, password`。
- **UserProfileUpdate** は `department_id, grade` の変更項目を指定する。省略した項目は維持する。空のリクエストや null は422とする。

## 絞り込み・ページング案

| パラメータ | 型と扱い |
|---|---|
| q | 文字列（200文字以内）。空白区切りの各語がタイトルまたは本文に部分一致（大文字小文字を区別しない）。`body_preview` は本文の先頭100文字 |
| category_id, department_id | 整数。軸ごとに1つ。学科指定時は `target_department_id` が指定IDまたは `NULL` の質問に一致 |
| grade | 整数 1〜4。指定学年に対応する `target_grade_N` が `TRUE` の質問に一致 |
| created_from, created_before | タイムゾーン付き ISO 8601。開始を含み終了を除く。画面の期間選択から日付範囲に変換 |
| sort | `newest`（既定）または `oldest`。それ以外は 422 |
| page, page_size | 既定 1, 20。page_size は1〜100。同時刻には id で順序を安定化 |
| unread_only | boolean、既定 false。通知一覧で使用 |

複数の絞り込み条件は AND で結合する案です。通知は新着順で返し、同じ日時の場合はIDの降順で並べます。P08 で未読通知を開くときは PATCH の成功後に P04 へ移動します。一括既読は操作時点で自分宛ての未読通知を対象にします。P09 は保存後に同じ画面へ留まり、保存結果を表示します。

## エラーとアクセス権

| 状態 | 主なケース |
|---|---|
| 400 | 指定された学科が存在しない |
| 401 | 仮認証が無効、ユーザー1が未投入、本認証のセッションがない、ログイン失敗 |
| 403 | ログイン済みの他者による投稿の編集・削除 |
| 404 | 質問や回答が存在しない、通知が存在しないか本人宛てではない |
| 409 | 登録済みメールとの競合 |
| 422 | 必須項目、型、参照ID、日付範囲など入力の検証エラー |

FastAPI の標準形式は `{"detail":"..."}`、入力形式エラーは `detail` に検証エラーの配列が入ります。今後パスワード等を受け取る API を追加するときは、検証エラーの入力値やログへの出力を避けます。投稿、回答、通知の取得にはメールや投稿者・受信者のユーザーIDを含めません。所有権はサーバーで確認し、`is_mine` はUIの表示判断に使います。

本認証のセッション方式と CSRF 対策、アカウント変更項目、回答条件、表示順・文字数上限はチームで確認してください。F22 通報は追加機能候補です。

## セッション認証

- ログイン成功時にランダムなセッショントークンを発行する。
- トークンのハッシュ値と有効期限を sessions テーブルに保存する。
- Cookie名は husync_session とする。
- セッションの有効期限は暫定で24時間とする。
- CookieにはHttpOnlyとSameSite=Laxを設定し、本番環境ではSecureも設定する。
- 状態を変更する認証済みリクエストやログイン・ログアウト時には、Originを検証する。
- ログアウト時にはセッションを削除し、Cookieを無効化する。
- 本番公開前に本人確認、ログイン試行制限、検証エラーからの機密情報除去などを確認する。