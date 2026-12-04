# Git・GitHub 開発ガイド

## 1. 基本方針

HUSyncでは、Git・GitHubを使用して複数人で開発を行う。

- mainブランチには動作確認済みのコードを保存する。
- mainブランチで直接開発を行わない。
- 新しい機能を開発する際は、mainから新しいブランチを作成する。
- 機能が完成したらGitHubにpushし、Pull Requestを作成する。
- 他のメンバーが変更内容を確認してからmainにマージする。

## 2. 開発全体の流れ

```mermaid
flowchart TD
    A[mainブランチに移動] --> B[最新のコードを取得]
    B --> C[開発用ブランチを作成]
    C --> D[機能を実装]
    D --> E[動作確認]
    E --> F[add・commit]
    F --> G[push]
    G --> H[Pull Requestを作成]
    H --> I[他のメンバーによる確認]
    I --> J[mainにマージ]
    J --> A
```

## 3. 初回のみ行う作業

### 3.1 Gitのユーザー情報を設定する

```bash
git config --global user.name "自分の名前"
git config --global user.email "GitHubに登録したメールアドレス"
```

### 3.2 リポジトリを取得する

```bash
git clone リポジトリのURL
cd HUSync
```

cloneは初回のみ行う。

既にリポジトリを取得している場合は必要ない。

以降のコマンドは、基本的にHUSyncのルートディレクトリで実行する。

## 4. 新しい機能を開発する

ここでは回答投稿機能を開発する場合を例とする。

### STEP 1. 現在の状態を確認する

```bash
git status
```

現在のブランチと、変更したファイルを確認する。

未コミットの変更がある場合は、先に保存・コミットするなどして整理する。

### STEP 2. mainブランチに移動する

```bash
git switch main
```

### STEP 3. 最新のコードを取得する

```bash
git pull --ff-only origin main
```

他のメンバーがmainに反映した変更を取得する。

古いコードを基に開発を始めないよう、新しいブランチを作成する前に必ず実行する。

### STEP 4. 開発用ブランチを作成する

```bash
git switch -c feature/answer-create
```

`-c` は、新しいブランチを作成してそのブランチに移動するオプションである。

現在のブランチを確認する場合は以下を実行する。

```bash
git branch
```

実行結果の例：

```text
* feature/answer-create
  main
```

`*` が付いているブランチが現在のブランチである。

### STEP 5. 機能を実装する

自分の担当するファイルを編集し、機能を実装する。

実装後は以下を確認する。

- APIが正常に動作するか
- 画面が正常に表示されるか
- データが正しく取得・登録・更新されるか
- 他の機能に影響していないか
- 不要なファイルを変更していないか

### STEP 6. 変更内容を確認する

```bash
git status
git diff
```

- `git status`：変更・追加されたファイルを確認する。
- `git diff`：ステージング前の具体的な変更内容を確認する。

### STEP 7. コミットするファイルを選択する

すべての変更をコミット対象にする場合：

```bash
git add .
```

特定のファイルのみを対象にする場合：

```bash
git add backend/app/routers/interactions.py
```

`git add .` を使用する場合は、事前にgit statusで不要なファイルが含まれていないことを確認する。

ステージングした変更内容は以下で確認できる。

```bash
git diff --staged
```

### STEP 8. コミットする

```bash
git commit -m "回答投稿APIを実装"
```

commitは変更内容をローカルのGitリポジトリに記録する操作である。

コミットメッセージには、何を変更したかを簡潔に記述する。

### STEP 9. GitHubにpushする

新しいブランチを初めてpushする場合：

```bash
git push -u origin feature/answer-create
```

同じブランチで2回目以降のpushを行う場合：

```bash
git push
```

pushによってローカルのコミットがGitHubに反映される。

この時点では、mainブランチには反映されていない。

## 5. Pull Requestを作成する

機能が完成したら、GitHub上でPull Requestを作成する。

1. GitHubのHUSyncリポジトリを開く。
2. Pull requestsを開く。
3. New pull requestを選択する。
4. baseにmainを指定する。
5. compareに自分の開発ブランチを指定する。
6. 変更内容を確認する。
7. Create pull requestを押す。
8. タイトルと変更内容を入力する。
9. 他のメンバーに確認を依頼する。

### Pull Requestの記述例

タイトル：

回答投稿機能の実装

説明：

- 回答投稿APIを実装
- 回答登録時の入力検証を追加
- Swagger UIで回答の登録を確認済み

### マージする

他のメンバーが変更内容を確認し、問題がなければGitHub上でMerge pull requestを押す。

これによって開発ブランチの変更がmainに反映される。

マージ後、不要になったリモートブランチは削除してよい。

## 6. マージ後に行う作業

mainにマージされたら、ローカルのmainも最新の状態にする。

```bash
git switch main
git pull --ff-only origin main
```

使用済みのローカルブランチを削除する場合：

```bash
git branch -d feature/answer-create
```

削除できない場合は、変更がmainに反映されているか確認する。

新しい機能を開発する場合は、再びmainから新しいブランチを作成する。

## 7. 開発途中で作業を中断する場合

機能が完成していなくても、commit・pushを行ってよい。

```bash
git status
git add .
git commit -m "回答投稿機能を実装中"
git push
```

初回のpushでは `git push -u origin ブランチ名` を使用する。

開発途中の変更をpushしても、mainにマージしなければ他のメンバーのmainには影響しない。

次回、同じ機能の開発を再開する場合は、既存のブランチに移動する。

```bash
git switch feature/answer-create
git pull --ff-only
```

既存のブランチに移動する場合は `-c` を付けない。

## 8. 開発途中で他のメンバーの変更を取り込む

他のメンバーがmainに機能を追加し、その機能を自分の開発ブランチで使用したい場合は、mainの変更を取り込む。

まず、自分の変更をコミットしておく。

```bash
git add .
git commit -m "現在の作業内容を保存"
```

変更がない場合はコミットする必要はない。

続いて、以下を実行する。

```bash
git switch main
git pull --ff-only origin main
git switch feature/answer-create
git merge main
```

これによって、最新のmainの変更が自分の開発ブランチに取り込まれる。

取り込み後は動作確認を行い、GitHubにpushする。

```bash
git push
```

### コンフリクトが発生した場合

複数のメンバーが同じファイルの同じ箇所を変更すると、コンフリクトが発生することがある。

コンフリクトが発生した場合は以下の手順で対応する。

1. git statusで競合しているファイルを確認する。
2. VS Codeで該当ファイルを開く。
3. どちらの変更を残すか、または両方を残すか判断する。
4. 修正後に動作確認する。
5. add・commit・pushを行う。

```bash
git add .
git commit -m "コンフリクトを解消"
git push
```

判断できない場合は、他のメンバーに相談する。

マージを中断してマージ前の状態に戻す場合は以下を実行する。

```bash
git merge --abort
```

## 9. ブランチの命名規則

ブランチ名は、何の機能を開発しているか分かる名前にする。

### 新機能

feature/機能名

| 機能 | ブランチ名 |
|---|---|
| アカウント登録 | `feature/register` |
| ログイン | `feature/login` |
| 質問一覧取得 | `feature/question-list` |
| 質問投稿 | `feature/question-create` |
| 質問編集 | `feature/question-edit` |
| 回答一覧取得 | `feature/answer-list` |
| 回答投稿 | `feature/answer-create` |
| ホーム画面 | `feature/home-page` |
| 通知機能 | `feature/notifications` |

### バグ修正

fix/修正内容

例：

- `fix/login-error`
- `fix/question-search`
- `fix/notification-count`

### ドキュメントの修正

docs/修正内容

例：

- `docs/database-design`
- `docs/api-design`

## 10. コミットメッセージの例

コミットメッセージは日本語でもよい。

| 変更内容 | コミットメッセージ |
|---|---|
| 新機能の追加 | 質問投稿APIを実装 |
| 画面の作成 | ホーム画面を作成 |
| 機能の修正 | 質問検索の条件を修正 |
| バグ修正 | ログイン時のエラーを修正 |
| DB設計の変更 | 対象学年のカラムを変更 |
| 資料の修正 | API設計書を更新 |

「修正」「更新」だけではなく、何を変更したかが分かるように記述する。

## 11. よく使用するGitコマンド

| コマンド | 説明 |
|---|---|
| `git status` | 現在の変更状況を確認 |
| `git branch` | ローカルブランチの一覧を表示 |
| `git branch -a` | リモートを含むブランチ一覧を表示 |
| `git switch main` | mainブランチに移動 |
| `git switch ブランチ名` | 既存のブランチに移動 |
| `git switch -c ブランチ名` | ブランチを作成して移動 |
| `git pull --ff-only` | リモートの変更を取得して反映 |
| `git fetch` | リモートの最新情報を取得 |
| `git diff` | ステージング前の変更内容を確認 |
| `git diff --staged` | ステージング済みの変更内容を確認 |
| `git add .` | 変更をコミット対象に追加 |
| `git commit -m "メッセージ"` | 変更を記録 |
| `git push` | コミットをGitHubに反映 |
| `git merge main` | mainの変更を現在のブランチに取り込む |
| `git log --oneline` | コミット履歴を確認 |
| `git branch -d ブランチ名` | マージ済みのローカルブランチを削除 |

## 12. 開発時の注意事項

- mainブランチで直接開発しない。
- 新しいブランチを作成する前にmainを最新の状態にする。
- 作業開始前に現在のブランチを確認する。
- 機能ごとにブランチを作成する。
- 変更内容を確認してからcommitする。
- 開発途中でも定期的にcommit・pushする。
- `.env`、パスワード、APIキーなどをGitHubに公開しない。
- `.venv`、`node_modules` などをGitHubにアップロードしない。
- DB設計やAPI仕様を変更する場合は他のメンバーに共有する。
- 共通ファイルを変更する場合は他のメンバーに共有する。
- `git push --force` や `git reset --hard` は原則使用しない。
- コンフリクトの解消方法が分からない場合は他のメンバーに相談する。

## 13. 開発手順の早見表

### 新しい機能を開発する場合

```bash
git status
git switch main
git pull --ff-only origin main
git switch -c feature/機能名
```

機能を実装し、動作確認を行う。

```bash
git status
git diff
git add .
git commit -m "変更内容"
git push -u origin feature/機能名
```

GitHub上でPull Requestを作成する。

### 同じ機能の開発を続ける場合

```bash
git switch feature/機能名
git pull --ff-only
```

機能を実装し、動作確認を行う。

```bash
git status
git add .
git commit -m "変更内容"
git push
```

### 他のメンバーの変更を取り込む場合

未コミットの変更がないことを確認してから実行する。

```bash
git switch main
git pull --ff-only origin main
git switch feature/機能名
git merge main
```

### Pull Requestがマージされた場合

```bash
git switch main
git pull --ff-only origin main
git branch -d feature/機能名
```

次の機能を開発する場合は、新しいブランチを作成する。
