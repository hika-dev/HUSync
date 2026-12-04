# HUSync

北海道科学大学の学生向け匿名Q&Aサービスの開発用リポジトリです。現在は9画面のルーティング、共通ヘッダー、認証状態の取得と、DBからカテゴリ一覧を表示するサンプルを用意しています。

React・JavaScript・CSS・Vite・React Router・Fetch API と、Python・FastAPI・SQLAlchemy・Pydantic・PostgreSQL を使います。

## Windows に準備するもの

- Git をインストールして `git --version` を確認。[Git for Windows](https://git-scm.com/install/windows)
- Node.js 22.12 以降の 22 系、または 24 LTS をインストールして `node --version` と `npm.cmd --version` を確認。[Node.js](https://nodejs.org/en/download)・[Vite の要件](https://vite.dev/guide/)
- Python 3.12 または 3.13 をインストールし、PATH に追加して `python --version` を確認。[Python for Windows](https://www.python.org/downloads/windows/)
- PostgreSQL と pgAdmin をインストールし、ローカルの PostgreSQL サービスを起動。[PostgreSQL for Windows](https://www.postgresql.org/download/windows/)

## 初回セットアップ

1. GitHub のリポジトリ画面の **Code → HTTPS** からチームの URL をコピーし、下の `URL` を差し替えます。チーム用 URL はリポジトリ確定後に追記してください。

   ```powershell
   git clone URL HUSync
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
3. [http://127.0.0.1:5173/](http://127.0.0.1:5173/) を開き、同じカテゴリが表示されることを確認します。`/login` と `/register` ではヘッダーなし、残りの画面ではヘッダーありです。
4. `init-db.bat` を再実行して、Swagger UI のカテゴリに重複がないことを確認します。仮認証無効時の 401 を確認する場合は、フラグを false にして API を再起動します。

## bat を使わない手順

ルートで初回のみ実行します。設定ファイルはまだなければコピーし、上記のDB接続とフラグを設定します。

```powershell
python -m venv backend\.venv
.\backend\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt
npm.cmd --prefix frontend install
if (!(Test-Path backend/.env)) { Copy-Item backend/.env.example backend/.env }
if (!(Test-Path frontend/.env)) { Copy-Item frontend/.env.example frontend/.env }
```

初回の npm install で生成される `frontend/package-lock.json` はチームで Git に登録します。以降、既存のロックに合わせて手動でインストールする場合は `npm.cmd ci` を `frontend` で実行できます。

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

## よくある問題

| 症状 | 確認すること |
|---|---|
| コマンドが見つからない | インストール後に端末を開き直し、PATH と上記のバージョンを確認 |
| PowerShell で npm.ps1 を実行できない | `npm.cmd` を使用 |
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
- [チーム開発ガイド](docs/development.md)・[React学習ガイド](docs/react-guide.md)
