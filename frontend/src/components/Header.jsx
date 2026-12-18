import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { getUnreadCount } from "../api/interactions";
import { useAuth } from "../contexts/AuthContext";

export default function Header({ notificationRevision }) {
  const { status, user } = useAuth();
  const { key: locationKey } = useLocation();
  const [unread, setUnread] = useState(null);
  const email = user?.email;

  useEffect(() => {
    if (status !== "authenticated") {
      setUnread(null);
      return;
    }
    const controller = new AbortController();

    async function loadUnreadCount() {
      try {
        const result = await getUnreadCount({ signal: controller.signal });
        if (!controller.signal.aborted) setUnread({ email, count: result.unread_count });
      } catch {
        if (!controller.signal.aborted) setUnread(null);
      }
    }

    void loadUnreadCount();
    return () => controller.abort();
  }, [status, email, locationKey, notificationRevision]);

  const unreadCount = status === "authenticated" && unread?.email === email ? unread?.count : 0;

  return (
    <header className="site-header">
      <div className="container header-content">
        <NavLink className="brand" to="/">HUSync</NavLink>
        <nav aria-label="メインメニュー">
          <NavLink to="/" end>ホーム</NavLink>
          <NavLink to="/notifications">通知{unreadCount > 0 ? ` (${unreadCount})` : ""}</NavLink>
          <NavLink to="/mypage">マイページ</NavLink>
          <NavLink to="/settings">設定</NavLink>
          {status === "anonymous" && <NavLink to="/login">ログイン</NavLink>}
        </nav>
      </div>
    </header>
  );
}
