import { useEffect, useState } from "react";
import { Link, useNavigate, useOutletContext } from "react-router-dom";
import { ApiError } from "../api/client";
import { getNotifications, readAllNotifications, updateNotification } from "../api/interactions";
import { useAuth } from "../contexts/AuthContext";
import "../styles/notifications.css";

const relativeTime = new Intl.RelativeTimeFormat("ja", { numeric: "auto" });

function formatTime(date) {
  const minutes = Math.max(0, Math.floor((Date.now() - Date.parse(date)) / 60_000));
  if (minutes === 0) return "たった今";
  if (minutes < 60) return relativeTime.format(-minutes, "minute");
  if (minutes < 1440) return relativeTime.format(-Math.floor(minutes / 60), "hour");
  return relativeTime.format(-Math.floor(minutes / 1440), "day");
}

export default function NotificationsPage() {
  const navigate = useNavigate();
  const { status, user } = useAuth();
  const refreshHeaderCount = useOutletContext();
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState("");
  const [actionError, setActionError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (status !== "authenticated") {
      setResult(null);
      return;
    }
    const controller = new AbortController();

    async function loadNotifications() {
      setLoading(true);
      setListError("");
      try {
        const data = await getNotifications({ unreadOnly, page }, { signal: controller.signal });
        if (controller.signal.aborted) return;
        const lastPage = Math.max(1, Math.ceil(data.total / data.page_size));
        if (page > lastPage) {
          setPage(lastPage);
          return;
        }
        setResult(data);
      } catch (error) {
        if (!controller.signal.aborted) {
          setListError(error instanceof ApiError && error.status === 401
            ? "通知を見るにはログインが必要です。"
            : "通知を取得できませんでした。");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    void loadNotifications();
    return () => controller.abort();
  }, [unreadOnly, page, revision, status, user?.email]);

  function changeFilter(onlyUnread) {
    setUnreadOnly(onlyUnread);
    setPage(1);
    setActionError("");
  }

  async function openNotification(event, notification, path) {
    // 既読の通知と、別タブで開く操作には通常のリンク動作を使う。
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (notification.read_at !== null) return;
    event.preventDefault();
    if (saving) return;

    setSaving(true);
    setActionError("");
    try {
      await updateNotification(notification.id, true);
      navigate(path);
    } catch {
      setActionError("既読にできませんでした。もう一度お試しください。");
    } finally {
      setSaving(false);
    }
  }

  async function markAllAsRead() {
    setSaving(true);
    setActionError("");
    try {
      await readAllNotifications();
      setRevision((value) => value + 1);
      refreshHeaderCount();
    } catch {
      setActionError("通知を一括で既読にできませんでした。");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="notifications" aria-labelledby="notifications-heading">
      <h1 id="notifications-heading">通知</h1>
      {status === "anonymous" && <p>通知を見るには <Link to="/login">ログイン</Link> してください。</p>}
      {status === "error" && <p role="alert">ログイン状態を確認できませんでした。</p>}
      {status === "loading" && <p role="status">読み込み中…</p>}
      {status === "authenticated" && (
        <>
          <div className="notifications-toolbar">
            <div className="notifications-filters" role="group" aria-label="通知の表示範囲">
              <button type="button" aria-pressed={!unreadOnly} onClick={() => changeFilter(false)}>すべて</button>
              <button type="button" aria-pressed={unreadOnly} onClick={() => changeFilter(true)}>
                未読{result ? `（${result.unread_count}）` : ""}
              </button>
            </div>
            <button type="button" disabled={saving || loading || !!listError || !result?.unread_count} onClick={markAllAsRead}>
              すべて既読にする
            </button>
          </div>

          {loading && <p role="status">読み込み中…</p>}
          {listError && (
            <div role="alert">
              <p>{listError}</p>
              <button type="button" onClick={() => setRevision((value) => value + 1)}>再試行</button>
            </div>
          )}
          {actionError && <p role="alert">{actionError}</p>}
          {!loading && !listError && result?.items.length === 0 && (
            <p className="panel">{unreadOnly ? "未読の通知はありません。" : "通知はありません。"}</p>
          )}
          {!loading && !listError && result?.items.length > 0 && (
            <ul className="notifications-list">
              {result.items.map((notification) => {
                const path = `/questions/${notification.question_id}`;
                const unread = notification.read_at === null;
                return (
                  <li key={notification.id}>
                    <Link
                      className={`panel notification-row${unread ? " notification-unread" : ""}`}
                      to={path}
                      onClick={(event) => void openNotification(event, notification, path)}
                    >
                      <span className="notification-type">回答</span>
                      <span className="notification-content">
                        <span>あなたの質問に新しい回答が投稿されました。</span>
                        <strong>{notification.question_title}</strong>
                        <time dateTime={notification.created_at}>{formatTime(notification.created_at)}</time>
                      </span>
                      <span className="notification-indicator">
                        {unread && <span className="notification-dot" role="img" aria-label="未読" />}
                        <span aria-hidden="true">›</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
          {!loading && !listError && result?.total > result?.page_size && (
            <nav className="notifications-pagination" aria-label="通知のページ">
              <button type="button" disabled={page === 1} onClick={() => setPage(page - 1)}>前へ</button>
              <span>{page}ページ</span>
              <button type="button" disabled={page * result.page_size >= result.total} onClick={() => setPage(page + 1)}>次へ</button>
            </nav>
          )}
        </>
      )}
    </section>
  );
}
