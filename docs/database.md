# DB設計

[既存のテーブル一覧](database.md.md) の5テーブルと担当者を引き継ぎます。以下のカラム表は現行の [SQLAlchemyモデル](../backend/app/models/) に対応しています。対象学科・学年の持ち方はチームで確認する事項です。

## 1. テーブル一覧

| テーブル名 | 概要 | 担当者 |
|---|---|---|
| `users` | ユーザー情報 | 曽我 |
| `questions` | 質問情報 | 高野 |
| `categories` | カテゴリ情報 | 高野 |
| `answers` | 回答情報 | 穴田 |
| `notifications` | 通知情報 | 穴田 |

現行のたたき台では、5テーブルを支える補助テーブルがあります。

| テーブル名 | 概要 | 担当者 |
|---|---|---|
| `departments` | ユーザーの所属と質問の対象指定で共用する学科マスタ | 曽我 |
| `question_target_departments` | 質問と対象学科の関連 | 高野 |
| `question_target_grades` | 質問と対象学年の関連 | 高野 |

## 2. 各テーブルのカラム設計

PK は主キー、FK は外部キー、UNIQUE は一意制約、CHECK は値の範囲などを検証する制約です。NOT NULL の「○」は必須、「—」は NULL 可です。複合PKは、指定されたカラムの組で1行を一意に識別します。日時はDBでは `TIMESTAMPTZ`、APIではタイムゾーン付き ISO 8601 を使います。

### `users` — ユーザー情報

| カラム | データ型 | NOT NULL | キー・制約 | 既定値・採番 | 説明 |
|---|---|---|---|---|---|
| `id` | INTEGER | ○ | PK | 自動採番（2から） | ID 1 は開発用ユーザーに予約 |
| `email` | VARCHAR(320) | ○ | UNIQUE | — | 登録メールアドレス |
| `password_hash` | VARCHAR(255) | ○ | — | — | パスワードハッシュ |
| `department_id` | INTEGER | ○ | FK → `departments.id` | — | 所属学科 |
| `grade` | INTEGER | ○ | CHECK 1〜4 | — | 所属学年 |

### `questions` — 質問情報

| カラム | データ型 | NOT NULL | キー・制約 | 既定値・採番 | 説明 |
|---|---|---|---|---|---|
| `id` | INTEGER | ○ | PK | 自動採番 | 質問ID |
| `user_id` | INTEGER | ○ | FK → `users.id` | — | 質問の投稿者 |
| `category_id` | INTEGER | ○ | FK → `categories.id` | — | 質問のカテゴリ |
| `title` | TEXT | ○ | — | — | 質問のタイトル |
| `body` | TEXT | ○ | — | — | 質問の本文 |
| `created_at` | TIMESTAMPTZ | ○ | — | `now()` | 投稿日時 |
| `updated_at` | TIMESTAMPTZ | — | — | `NULL` | 最終編集日時。編集時にAPIが設定 |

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

テーブル制約として、`(user_id, answer_id)` の組を UNIQUE にします。通知先の質問は `answer_id` から回答を経由して取得します。

## 3. 補助テーブルのカラム設計（現行のたたき台）

### `departments` — 学科マスタ

| カラム | データ型 | NOT NULL | キー・制約 | 既定値・採番 | 説明 |
|---|---|---|---|---|---|
| `id` | INTEGER | ○ | PK | 自動採番 | 学科ID |
| `name` | VARCHAR(100) | ○ | UNIQUE | — | 学科名 |

### `question_target_departments` — 質問の対象学科

| カラム | データ型 | NOT NULL | キー・制約 | 既定値・採番 | 説明 |
|---|---|---|---|---|---|
| `question_id` | INTEGER | ○ | 複合PK、FK → `questions.id` | — | 質問削除時に連動削除 |
| `department_id` | INTEGER | ○ | 複合PK、FK → `departments.id` | — | 対象の学科 |

### `question_target_grades` — 質問の対象学年

| カラム | データ型 | NOT NULL | キー・制約 | 既定値・採番 | 説明 |
|---|---|---|---|---|---|
| `question_id` | INTEGER | ○ | 複合PK、FK → `questions.id` | — | 質問削除時に連動削除 |
| `grade` | INTEGER | ○ | 複合PK、CHECK 1〜4 | — | 対象の学年 |

## 4. 質問の対象学科・学年

| 運用 | テーブル構成 | 向いている場合 |
|---|---|---|
| 片方の軸につき1件まで | `questions.target_department_id` と `questions.target_grade`。各軸の `NULL` は「すべて」 | 学科も学年も単一選択にできる |
| 学科と学年を独立に複数選択（現行案） | 質問に学科・学年の関連行をそれぞれ保存。関連行が0件ならその軸は「すべて」 | 「情報工学科の3〜4年」「全学科の3〜4年」のように指定する |
| `questions.target_id` で対象設定を参照 | `targets.id` を参照。複数選択なら対象の内訳も保存する | 同じ対象セットに名前を付け、複数の質問で繰り返し使う |

`target_id` は1つの対象設定を参照できます。例えば対象設定が「情報工学科・3〜4年」なら、設定側に3年と4年の両方を入れる仕組みが必要です。複数の質問で設定を共有した場合は、同じ設定を編集したときに参照している質問すべてに反映されます。投稿ごとに対象を自由に選ぶ運用なら、現行案のほうが質問単位で編集・検索しやすいです。

現行案では、例えば質問ID 12 を「情報工学科・3〜4年」向けにするには、対象学科に1行、対象学年に `(12, 3)` と `(12, 4)` の2行を保存します。学科と学年は独立に適用するため、「A学科の3年、またはB学科の4年」のように組み合わせを個別指定する要件が出た場合は、学科・学年を一緒に持つ関連行を検討します。

`departments` は登録フォーム・所属情報・質問の絞り込みで学科名とIDを共用できるため、残す案を推奨します。学年は整数と CHECK 制約で表し、学年名などのマスタ情報が必要になった時点で学年マスタを検討できます。まずチームで「複数学科」「複数学年」「対象セットの再利用」が必要かを確認します。

## 5. ER図（現行のたたき台）

```mermaid
erDiagram
    departments ||--o{ users : belongs_to
    users ||--o{ questions : authors
    categories ||--o{ questions : classifies
    questions ||--o{ question_target_departments : targets
    departments ||--o{ question_target_departments : selected
    questions ||--o{ question_target_grades : targets
    questions ||--o{ answers : receives
    users ||--o{ answers : authors
    users ||--o{ notifications : receives
    answers ||--o{ notifications : triggers
```

## 削除と書き込み

- 質問削除は対象学科・学年と回答に CASCADE。回答削除は通知に CASCADE。回答付き質問の削除を許可する案です。
- その他の外部キーは既定の NO ACTION。参照中のユーザー、学科、カテゴリを削除するには、参照を解消する手順の合意が必要です。
- 質問と対象指定、回答と通知はそれぞれ同一トランザクションで書き込みます。通知の受信者は質問の所有者から決定します。
- 所有者の判定はログインユーザーとDB上の投稿者IDで行います。公開用スキーマでは投稿者IDやメールを返しません。

## 初期データと開発用データ

- 共通初期マスタ候補は「授業・履修」「大学生活」「就職活動」。`scripts/seed_initial.py` はカテゴリ名の一意制約に基づき追加します。
- 実在の学科マスタはチームで一覧を確認してから追加します。`scripts/seed_test.py` は例示用の学科3件、学年が異なるユーザー3人、質問・回答・通知各3件を投入します。
- ID 1 と負のユーザー・投稿・通知IDはフィクスチャ用。ユーザー1には自分と他人の質問・回答、既読と未読の通知があり、質問にはカテゴリ・対象・日付の違いがあります。パスワード欄の `!` はログイン無効を示す値です。本認証の照合処理ではこの値を拒否します。
- 初期化は一つのトランザクションで行います。再実行時に既存行を上書きせず、削除済みのフィクスチャは再投入します。変更済みの所属条件は初期化時にサンプルの条件が追加される場合があります。

## チームで確認する項目

正式カテゴリ・学科、学年1〜4の範囲、入力文字数、登録メールの正規化と大学メールの扱い、アカウント削除時の投稿保持、回答付き質問の削除、自己回答・通知発生条件を確認します。基盤の仮置き案は機能担当の着手前にレビューしてください。
