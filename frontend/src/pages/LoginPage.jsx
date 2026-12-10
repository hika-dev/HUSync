import { Link } from "react-router-dom";

export default function LoginPage() {
  return (
    <div className="login-page">

      <h1 className="login-logo">HUSync</h1>

      <div className="login-box">
        <h2>ログイン</h2>

        <p className="login-description">
          大学のメールアドレスとパスワードを入力してください。
        </p>

        <form onSubmit={(e) => e.preventDefault()}>

          <div className="login-field">
            <label htmlFor="email">メールアドレス</label>
            <input
              type="email"
              id="email"
              placeholder="メールアドレスを入力"
              autoComplete="username"
              required
            />
          </div>

          <div className="login-field">
            <label htmlFor="password">パスワード</label>
            <input
              type="password"
              id="password"
              placeholder="パスワードを入力"
              autoComplete="current-password"
              required
            />
          </div>

          <button type="submit" className="login-button">
            ログイン
          </button>

        </form>

        <div className="login-register">
          <Link to="/register">
            アカウントを登録する
          </Link>
        </div>

      </div>
    </div>
  );
}