import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { login } from "../api/users";
import { ApiError } from "../api/client";

export default function LoginPage() {

  const navigate = useNavigate();
  const { refreshUser } = useAuth();

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();

    if (submitting) return;

    setError("");
    setSubmitting(true);

    const formData = new FormData(e.currentTarget);

    const data = {
      email: formData.get("email"),
      password: formData.get("password")
    };

    try {
      await login(data);

      // ログイン状態を更新
      await refreshUser();

      navigate("/", { replace: true });

    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 401) {
          setError(
            "メールアドレスまたはパスワードが違います"
          );
        } else if (err.status === 422) {
          setError("入力内容を確認してください");
        } else {
          setError("ログインに失敗しました");
        }
      } else {
        setError("サーバーとの通信に失敗しました");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="login-page">

      <h1 className="login-logo">HUSync</h1>

      <div className="login-box">
        <h2>ログイン</h2>

        <p className="login-description">
          大学のメールアドレスとパスワードを入力してください。
        </p>

        <form onSubmit={handleSubmit}>

          <div className="login-field">
            <label htmlFor="email">メールアドレス</label>
            <input
              type="email"
              id="email"
              name="email"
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
              name="password"
              placeholder="パスワードを入力"
              autoComplete="current-password"
              required
            />
          </div>

          {error && (
            <p role="alert" style={{ color: "red" }}>
              {error}
            </p>
          )}

          <button
            type="submit"
            className="login-button"
            disabled={submitting}
          >
            {submitting ? "ログイン中..." : "ログイン"}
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