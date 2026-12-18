# DB設計

データベースには PostgreSQL を使用し、SQLAlchemy を用いて操作します。

質問の対象学科・学年は questions テーブル内で管理します。対象学科は単一指定、対象学年は BOOLEAN 型による複数指定とします。

## 1. テーブル一覧

| テーブル名 | 概要 | 担当者 |
|---|---|---|
| `users` | ユーザー情報 | 曽我 |
| `sessions` | ログインセッション情報 | 曽我 |
| `departments` | 学科マスタ | 曽我 |
| `questions` | 質問情報 | 高野 |
| `categories` | カテゴリ情報 | 高野 |
| `answers` | 回答情報 | 穴田 |
| `notifications` | 通知情報 | 穴田 |

## 2. 各テーブルのカラム設計

PK は主キー、FK は外部キー、UNIQUE は一意制約、CHECK は値の範囲などを検証する制約です。

NOT NULL の「○」は必須、「—」は NULL 可です。

日時はDBでは `TIMESTAMPTZ`、APIではタイムゾーン付き ISO 8601 を使います。

### `users` — ユーザー情報

| カラム | データ型 | NOT NULL | キー・制約 | 既定値・採番 | 説明 |
|---|---|---|---|---|---|
| `id` | INTEGER | ○ | PK | 自動採番（2から） | ID 1 は開発用ユーザーに予約 |
| `email` | VARCHAR(320) | ○ | UNIQUE | — | 登録メールアドレス |
| `password_hash` | VARCHAR(255) | ○ | — | — | パスワードハッシュ |
| `department_id` | INTEGER | ○ | FK → `departments.id` | — | 所属学科 |
| `grade` | INTEGER | ○ | CHECK 1〜4 | — | 所属学年 |

### `sessions` — ログインセッション情報

| カラム | データ型 | NOT NULL | キー・制約 | 既定値・採番 | 説明 |
|---|---|---|---|---|---|
| `id` | INTEGER | ○ | PK | 自動採番 | セッションID |
| `user_id` | INTEGER | ○ | FK → `users.id` | — | ログインしたユーザー |
| `token_hash` | VARCHAR(64) | ○ | UNIQUE | — | セッショントークンのSHA-256ハッシュ |
| `expires_at` | TIMESTAMPTZ | ○ | — | — | セッションの有効期限 |

- `user_id` にインデックスを設定する。
- セッションの有効期限は暫定でログインから24時間とする。
- セッショントークンそのものはDBに保存しない。
- ログアウト時に対象のセッションを削除する。
- ユーザー削除時には該当するセッションをCASCADEで削除する。

### `departments` — 学科マスタ

| カラム | データ型 | NOT NULL | キー・制約 | 既定値・採番 | 説明 |
|---|---|---|---|---|---|
| `id` | INTEGER | ○ | PK | 自動採番 | 学科ID |
| `name` | VARCHAR(100) | ○ | UNIQUE | — | 学科名 |

ユーザーの所属学科、質問の対象学科、検索時の学科指定で共用します。

### `questions` — 質問情報

| カラム | データ型 | NOT NULL | キー・制約 | 既定値・採番 | 説明 |
|---|---|---|---|---|---|
| `id` | INTEGER | ○ | PK | 自動採番 | 質問ID |
| `user_id` | INTEGER | ○ | FK → `users.id` | — | 質問の投稿者 |
| `category_id` | INTEGER | ○ | FK → `categories.id` | — | 質問のカテゴリ |
| `title` | TEXT | ○ | — | — | 質問のタイトル |
| `body` | TEXT | ○ | — | — | 質問の本文 |
| `target_department_id` | INTEGER | — | FK → `departments.id` | `NULL` | 対象学科。NULL の場合は全学科 |
| `target_grade_1` | BOOLEAN | ○ | — | `TRUE` | 1年生を対象とするか |
| `target_grade_2` | BOOLEAN | ○ | — | `TRUE` | 2年生を対象とするか |
| `target_grade_3` | BOOLEAN | ○ | — | `TRUE` | 3年生を対象とするか |
| `target_grade_4` | BOOLEAN | ○ | — | `TRUE` | 4年生を対象とするか |
| `created_at` | TIMESTAMPTZ | ○ | — | `now()` | 投稿日時 |
| `updated_at` | TIMESTAMPTZ | — | — | `NULL` | 最終編集日時。編集時にAPIが設定 |

対象学年は最低1つ以上指定する必要があるため、以下のテーブル制約を設定します。

```sql
CHECK (
    target_grade_1 OR
    target_grade_2 OR
    target_grade_3 OR
    target_grade_4
)
```

### `categories` — カテゴリ情報

| カラム | データ型 | NOT NULL | キー・制約 | 既定値・採番 | 説明 |
|---|---|---|---|---|---|
| `id` | INTEGER | ○ | PK | 自動採番 | カテゴリID |
| `name` | VARCHAR(100) | ○ | UNIQUE | — | カテゴリ名 |

### `answers` — 回答情報

| カラム | データ型 | NOT NULL | キー・制約 | 既定値・採番 | 説明 |
|---|---|---|---|---|---|
| `id` | INTEGER | ○ | PK | 自動採番 | 回答ID |
| `question_id` | INTEGER | ○ | FK → `questions.id` | — | 回答先の質問。質問削除時に連動削除 |
| `user_id` | INTEGER | ○ | FK → `users.id` | — | 回答の投稿者 |
| `body` | TEXT | ○ | — | — | 回答の本文 |
| `created_at` | TIMESTAMPTZ | ○ | — | `now()` | 投稿日時 |
| `updated_at` | TIMESTAMPTZ | — | — | `NULL` | 最終編集日時。編集時にAPIが設定 |

### `notifications` — 通知情報

| カラム | データ型 | NOT NULL | キー・制約 | 既定値・採番 | 説明 |
|---|---|---|---|---|---|
| `id` | INTEGER | ○ | PK | 自動採番 | 通知ID |
| `user_id` | INTEGER | ○ | FK → `users.id` | — | 通知の受信者 |
| `answer_id` | INTEGER | ○ | FK → `answers.id` | — | 通知の発生元。回答削除時に連動削除 |
| `created_at` | TIMESTAMPTZ | ○ | — | `now()` | 通知の作成日時 |
| `read_at` | TIMESTAMPTZ | — | — | `NULL` | 既読日時。NULL の場合は未読 |

テーブル制約として、`(user_id, answer_id)` の組を UNIQUE にします。

通知先の質問は `answer_id` から回答を経由して取得します。

## 3. 質問の対象学科・学年

質問の対象学科・学年は questions テーブルのカラムで管理します。

### 対象学科

- 特定の学科を対象とする場合は `target_department_id` に学科IDを保存する。
- 全学科を対象とする場合は NULL を保存する。
- 複数の学科を個別に指定することはできない。

### 対象学年

- 1〜4年生に対応する4つの BOOLEAN 型カラムで管理する。
- 対象とする学年には TRUE、対象としない学年には FALSE を保存する。
- 複数の学年を自由に指定できる。
- 全学年を対象とする場合は、すべてのカラムに TRUE を保存する。
- すべてのカラムを FALSE にすることはできない。
- 既定値は全学年を対象とする。

### 保存例

以下では情報工学科のIDを1とします。

| 対象 | target_department_id | target_grade_1 | target_grade_2 | target_grade_3 | target_grade_4 |
|---|---|---|---|---|---|
| 全学科・全学年 | NULL | TRUE | TRUE | TRUE | TRUE |
| 情報工学科・全学年 | 1 | TRUE | TRUE | TRUE | TRUE |
| 情報工学科・3年 | 1 | FALSE | FALSE | TRUE | FALSE |
| 情報工学科・3〜4年 | 1 | FALSE | FALSE | TRUE | TRUE |
| 全学科・1年と3年 | NULL | TRUE | FALSE | TRUE | FALSE |

### 対象ユーザーの判定

以下の両方の条件を満たすユーザーを質問の対象とします。

- `target_department_id` が NULL、またはユーザーの `department_id` と一致する。
- ユーザーの `grade` に対応する対象学年のカラムが TRUE である。

例えば、情報工学科の3年生の場合は、対象学科が情報工学科または全学科であり、`target_grade_3` が TRUE である質問が対象となります。

## 4. ER図

```mermaid
erDiagram
    departments ||--o{ users : belongs_to
    departments o|--o{ questions : targets
    users ||--o{ sessions : authenticates
    users ||--o{ questions : authors
    categories ||--o{ questions : classifies
    questions ||--o{ answers : receives
    users ||--o{ answers : authors
    users ||--o{ notifications : receives
    answers ||--o{ notifications : triggers
```

## 5. 削除と書き込み

- 質問削除は回答に CASCADE。回答削除は通知に CASCADE。回答付き質問の削除を許可する案です。
- その他の外部キーは既定の NO ACTION。参照中のユーザー、学科、カテゴリを削除するには、参照を解消する手順の合意が必要です。
- 質問の対象学科・学年は質問情報とともに保存・更新します。
- 回答と通知は同一トランザクションで書き込みます。通知の受信者は質問の所有者から決定します。
- 所有者の判定はログインユーザーとDB上の投稿者IDで行います。公開用スキーマでは投稿者IDやメールを返しません。
- ユーザー削除時は、そのユーザーのセッションをCASCADEで削除する。
- パスワードはArgon2によるハッシュ化を行い、password_hashに保存する。
- 学科・学年の変更はログイン中の本人のみ許可する。

## 6. 初期データと開発用データ

- 共通初期カテゴリは「授業・履修」「大学生活」「就職活動」とする。
- scripts/seed_initial.py はカテゴリおよび学科の一意制約に基づき初期データを登録し、重複登録を防止する。
- 学科マスタには2026年度の在学生を考慮した北海道科学大学の14学科を登録する。正式な一覧はチームでレビューする。
- 学科IDはデータベースで自動採番し、APIを通じて取得する。
- `scripts/seed_test.py` は例示用の学科3件、学年が異なるユーザー3人、質問・回答・通知各3件を投入します。
- ID 1 と負のユーザー・投稿・通知IDはフィクスチャ用とします。
- ユーザー1には自分と他人の質問・回答、既読と未読の通知があり、質問にはカテゴリ・対象学科・対象学年・日付の違いを持たせます。
- パスワード欄の `!` はログイン無効を示す値です。本認証の照合処理ではこの値を拒否します。
- 初期化は一つのトランザクションで行います。再実行時に既存行を上書きせず、削除済みのフィクスチャは再投入します。

## 7. チームで確認する項目

- 正式なカテゴリ・学科一覧
- 学年1〜4の範囲
- タイトル・本文などの入力文字数
- 登録メールの正規化と大学メールの扱い
- アカウント削除時の投稿保持
- 回答付き質問の削除
- 自分の質問への回答の可否
- 対象外のユーザーによる回答の可否
- 通知の発生条件
