# HUSync

北海道科学大学の学生向け匿名Q&Aサービスの開発用リポジトリです。現在は9画面のルーティング、共通ヘッダー、認証状態の取得、カテゴリ一覧API、仮データで操作できるホーム画面を用意しています。

React・JavaScript・CSS・Vite・React Router・Fetch API と、Python・FastAPI・SQLAlchemy・Pydantic・PostgreSQL を使います。

## Windows に準備するもの

- Git をインストールして `git --version` を確認。[Git for Windows](https://git-scm.com/install/windows)
- Node.js 22.12 以降の 22 系、または 24 LTS をインストールして `node --version` と `npm.cmd --version` を確認。[Node.js](https://nodejs.org/en/download)・[Vite の要件](https://vite.dev/guide/)
- Python 3.12 または 3.13 をインストールし、PATH に追加して `python --version` を確認。[Python for Windows](https://www.python.org/downloads/windows/)
- PostgreSQL と pgAdmin をインストールし、ローカルの PostgreSQL サービスを起動。[PostgreSQL for Windows](https://www.postgresql.org/download/windows/)

## 初回セットアップ

1. チームの GitHub リポジトリを取得し、依存ライブラリをセットアップします。

   ```powershell
   git clone https://github.com/hika-dev/HUSync.git
   cd HUSync
   .\setup.bat
   ```

2. pgAdmin でローカルの PostgreSQL に管理者として接続します。**Login/Group Roles → Create** で `husync` を作り、ログイン権限と自分のローカル専用パスワードを設定します。管理者権限は不要です。**Databases → Create** で空の `husync` データベースを作り、所有者を `husync` にします。
3. `backend/.env` の `CHANGE_ME` を作成したパスワードに置き換えます。接続 URL 内のパスワードに `@` や `#` などがあれば URL エンコードしてください。サンプルを試す場合は以下を設定します。テンプレートの仮認証とテストデータの既定は両方とも無効です。

   ```dotenv
   HUSYNC_ENV=local
   HUSYNC_DEV_AUTH=true
   HUSYNC_SEED_TEST=true
   HUSYNC_FRONTEND_ORIGIN=http://127.0.0.1:5173
   ```

   `frontend/.env` の `VITE_API_BASE_URL` は既定の `http://127.0.0.1:8000/api` を使います。Vite の環境変数はブラウザに配布されるため、秘密情報はサーバー側の `backend/.env` だけに記入します。
4. ルートで初期化と起動を実行します。

   ```powershell
   .\init-db.bat
   .\start.bat
   ```

   `init-db.bat` は接続確認、テーブル作成、マスタ・任意のサンプルデータ投入を行います。`start.bat` は API と React を別々の端末で起動します。停止はそれぞれの端末で Ctrl+C。両方の起動メッセージを確認してからアクセスします。

## 動作の確認

1. Swagger UI の [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs) で `GET /api/users/me` を展開し、**Try it out → Execute**。HTTP 200 と開発用メールを確認します。
2. 同様に `GET /api/categories` を実行し、`id` と `name` を持つ配列を確認します。
3. [http://127.0.0.1:5173/](http://127.0.0.1:5173/) を開き、仮の質問一覧を確認します。「履修」で検索し、絞り込みとページ切り替えも試せます。質問一覧とフィルターの選択肢は `frontend/src/mocks/homeQuestions.js` の仮データです。`/login` と `/register` ではヘッダーなし、残りの画面ではヘッダーありです。
4. `init-db.bat` を再実行して、Swagger UI のカテゴリに重複がないことを確認します。仮認証無効時の 401 を確認する場合は、フラグを false にして API を再起動します。

## bat を使わない手順

ルートで初回のみ実行します。設定ファイルはまだなければコピーし、上記のDB接続とフラグを設定します。

```powershell
python -m venv backend\.venv
.\backend\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt
npm.cmd --prefix frontend ci
if (!(Test-Path backend/.env)) { Copy-Item backend/.env.example backend/.env }
if (!(Test-Path frontend/.env)) { Copy-Item frontend/.env.example frontend/.env }
```

`setup.bat` と手動手順は Git に登録済みの `frontend/package-lock.json` に従って `npm ci` でインストールします。依存関係を追加・更新する担当者は `npm install` を使い、変更した `package.json` と `package-lock.json` を一緒にレビューに出します。

API 側の端末で実行します。

```powershell
cd backend
.\.venv\Scripts\python.exe -m scripts.init_db
.\.venv\Scripts\python.exe -m app.local_server
```

別端末をプロジェクトルートで開いて実行します。

```powershell
cd frontend
npm.cmd run dev
```

## ダブルクリックで起動できない場合

コマンドプロンプト（cmd.exe）を開き、実際のフォルダに置き換えて実行します。コマンド終了後も端末が残るので、エラーの先頭から確認できます。

```bat
cd /d "C:\path\to\HUSync"
start.bat
```

別端末が開かない場合は、新しく開いたコマンドプロンプト2つで、同じプロジェクトルートに移動してから片方ずつ実行します。

```bat
start.bat backend
start.bat frontend
```

API 用の端末で `start.bat backend`、React 用の端末で `start.bat frontend` を実行します。両方が個別に起動する場合は、新しい端末を開く処理を切り分けられます。個別起動も失敗する場合は上の手動手順で該当サーバーのコマンドを直接実行します。チームに共有する場合は、失敗したコマンドとエラーを伝え、接続URLやパスワードは伏せます。

## 旧DBを使っている場合

`init-db.bat` は既存テーブルのカラムを変更しません。旧構造の `questions` を検出すると、不足カラムを表示して初期化を中断します。

- 開発用シードだけで再現できる場合は、別名の空DBを作り、`backend/.env` の接続先を切り替えてから `init-db.bat` を実行します。旧DBは手元に残ります。
- 残したいデータがある場合は、バックアップから復元したコピーでチームがレビューした変更SQLを試します。旧関連テーブルに複数学科を指定した質問があれば、移す学科をチームで確認します。学科の関連行が0件なら `NULL`、学年の関連行が0件なら4列とも `TRUE`、指定があれば対応する列だけ `TRUE` に変換します。新しい制約と既存データを照合してから旧関連テーブルの扱いを決めます。

## よくある問題

| 症状 | 確認すること |
|---|---|
| コマンドが見つからない | インストール後に端末を開き直し、PATH と上記のバージョンを確認 |
| PowerShell で npm.ps1 を実行できない | `npm.cmd` を使用 |
| `start.bat` が一瞬で閉じる | 上記の cmd.exe で実行し、`Missing:` の表示や各サーバー端末のエラーを確認 |
| DB 初期化に失敗 | PostgreSQL サービス、5432、DB 名、ログイン権限、URL エンコード、DB 所有者を確認 |
| SQLSTATE 42501 | 開発ロールが DB または使用するスキーマでテーブル作成できるか確認 |
| API が 401 | ローカル設定で仮認証を明示的に有効化し、テストデータを投入して API を再起動 |
| ブラウザで通信エラー | API 側端末と Swagger UI を確認し、`localhost` ではなく設定に合わせて `127.0.0.1` を使用 |
| 5173 / 8000 が使用中 | 該当ポートを使用する既存の開発サーバーを確認 |
| モデル変更後に列が見つからない | 初期化の `create_all` は既存テーブルを変更しない。[DB変更ルール](docs/development.md#db構造の変更) を参照 |

## 資料

- [既存の要件定義・優先度](docs/requirements.md)
- [既存の画面一覧・遷移](docs/screen.md) と [ワイヤーフレーム](docs/screen/)
- [DB設計案](docs/database.md)・[API設計案](docs/api.md)
- [チーム開発ガイド](docs/development.md)・[Git開発ガイド](docs/git-guide.md)・[React学習ガイド](docs/react-guide.md)
