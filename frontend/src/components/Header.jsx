import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { logout } from "../api/users";
import { ApiError } from "../api/client";

export default function Header() {

  const { status, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState("");

  async function handleLogout() {

    if (loggingOut) return;

    setError("");
    setLoggingOut(true);

    try {
      await logout();
      await refreshUser();

      navigate("/login", { replace: true });

    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        await refreshUser();
        navigate("/login", { replace: true });
      } else {
        setError("ログアウトに失敗しました");
      }
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <header className="site-header">
      <div className="container header-content">

        <NavLink className="brand" to="/">
          HUSync
        </NavLink>

        <nav aria-label="メインメニュー">

          <NavLink to="/" end>ホーム</NavLink>
          <NavLink to="/notifications">通知</NavLink>
          <NavLink to="/mypage">マイページ</NavLink>
          <NavLink to="/settings">設定</NavLink>

          {status === "anonymous" && (
            <NavLink to="/login">ログイン</NavLink>
          )}

          {status === "authenticated" && (
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              style={{
                background: "none",
                border: "none",
                color: "inherit",
                font: "inherit",
                cursor: loggingOut ? "default" : "pointer"
              }}
            >
              {loggingOut ? "ログアウト中..." : "ログアウト"}
            </button>
          )}

        </nav>

        {error && (
          <p role="alert" style={{ color: "red" }}>
            {error}
          </p>
        )}

      </div>
    </header>
  );
}