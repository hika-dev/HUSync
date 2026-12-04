import { NavLink } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

export default function Header() {
  const { status } = useAuth();

  return (
    <header className="site-header">
      <div className="container header-content">
        <NavLink className="brand" to="/">HUSync</NavLink>
        <nav aria-label="メインメニュー">
          <NavLink to="/" end>ホーム</NavLink>
          <NavLink to="/notifications">通知</NavLink>
          <NavLink to="/mypage">マイページ</NavLink>
          <NavLink to="/settings">設定</NavLink>
          {status === "anonymous" && <NavLink to="/login">ログイン</NavLink>}
        </nav>
      </div>
    </header>
  );
}
