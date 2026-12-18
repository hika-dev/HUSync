import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { getDepartments, updateMe } from "../api/users";
import { ApiError } from "../api/client";

export default function SettingsPage() {

  const { user, status, refreshUser } = useAuth();

  // 選択中の設定メニュー
  const [menu, setMenu] = useState("profile");

  // 登録情報
  const [department, setDepartment] = useState("");
  const [grade, setGrade] = useState("");
  const [departments, setDepartments] = useState([]);

  const [loading, setLoading] = useState(true);
  const [departmentError, setDepartmentError] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // 登録済みの情報を表示
  useEffect(() => {
    if (user) {
      setDepartment(String(user.department_id));
      setGrade(String(user.grade));
    }
  }, [user]);

  // 学科一覧を取得
  useEffect(() => {
    if (status !== "authenticated") return;

    const controller = new AbortController();

    setLoading(true);
    setDepartmentError("");

    getDepartments({ signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) {
          setDepartments(data);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setDepartmentError("学科情報の取得に失敗しました");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();

  }, [status]);

  // 基本情報を変更
  async function handleSave(e) {
    e.preventDefault();

    if (saving || loading || departmentError) return;

    setSaving(true);
    setError("");
    setMessage("");

    try {
      await updateMe({
        department_id: Number(department),
        grade: Number(grade)
      });

      await refreshUser();

      setMessage("変更を保存しました");

    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setError("再度ログインしてください");
      } else if (err instanceof ApiError && err.status === 400) {
        setError("選択した学科を確認してください");
      } else {
        setError("変更の保存に失敗しました");
      }
    } finally {
      setSaving(false);
    }
  }

  if (status === "loading") {
    return <p>読み込み中...</p>;
  }

  if (status === "error") {
    return <p>ユーザー情報の取得に失敗しました。</p>;
  }

  if (!user) {
    return (
      <div className="settings-page">
        <h1>アカウント設定</h1>
        <p>ログインが必要です。</p>
        <Link to="/login">ログインする</Link>
      </div>
    );
  }

  return (
    <div className="settings-page">

      <h1 className="settings-title">アカウント設定</h1>

      <p className="settings-description">
        アカウント情報の確認・変更や、各種設定を行えます。
      </p>

      <div className="settings-layout">

        {/* 左側のメニュー */}
        <div className="settings-menu">

          <button
            className={menu === "profile" ? "active" : ""}
            onClick={() => setMenu("profile")}
          >
            基本情報
          </button>

          <button
            className={menu === "password" ? "active" : ""}
            onClick={() => setMenu("password")}
          >
            パスワードの変更
          </button>

          <button
            className={menu === "email" ? "active" : ""}
            onClick={() => setMenu("email")}
          >
            メールアドレスの変更
          </button>

          <button
            className={menu === "notification" ? "active" : ""}
            onClick={() => setMenu("notification")}
          >
            通知設定
          </button>

          <button
            className={menu === "delete" ? "active" : ""}
            onClick={() => setMenu("delete")}
          >
            アカウントの削除
          </button>

        </div>

        {/* 右側の設定内容 */}
        <div className="settings-panel">

          {/* 基本情報 */}
          {menu === "profile" && (
            <>
              <h2>基本情報の編集</h2>

              <p className="settings-panel-description">
                アカウントの登録情報を変更できます。
              </p>

              <form onSubmit={handleSave}>

                <div className="settings-field">
                  <label htmlFor="department">学科</label>

                  <select
                    id="department"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    disabled={loading || saving || !!departmentError}
                    required
                  >
                    <option value="" disabled>
                      {loading ? "読み込み中..." : "学科を選択"}
                    </option>

                    {departments.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                  </select>

                  {departmentError && (
                    <p role="alert" style={{ color: "red" }}>
                      {departmentError}
                    </p>
                  )}
                </div>

                <div className="settings-field">
                  <label htmlFor="grade">学年</label>

                  <select
                    id="grade"
                    value={grade}
                    onChange={(e) => setGrade(e.target.value)}
                    disabled={saving}
                    required
                  >
                    <option value="" disabled>学年を選択</option>
                    <option value="1">1年生</option>
                    <option value="2">2年生</option>
                    <option value="3">3年生</option>
                    <option value="4">4年生</option>
                  </select>
                </div>

                <div className="settings-field">
                  <label htmlFor="registered-email">
                    メールアドレス
                  </label>

                  <input
                    id="registered-email"
                    type="email"
                    value={user.email}
                    readOnly
                  />
                </div>

                {message && (
                  <p role="status" style={{ color: "green" }}>
                    {message}
                  </p>
                )}

                {error && (
                  <p role="alert" style={{ color: "red" }}>
                    {error}
                  </p>
                )}

                <div className="settings-actions">
                  <Link to="/mypage" className="settings-cancel">
                    キャンセル
                  </Link>

                  <button
                    type="submit"
                    className="settings-save"
                    disabled={
                      saving ||
                      loading ||
                      !!departmentError ||
                      !departments.some(
                        (item) => String(item.id) === department
                      ) ||
                      !grade
                    }
                  >
                    {saving ? "保存中..." : "変更を保存"}
                  </button>
                </div>

              </form>
            </>
          )}

          {/* パスワードの変更 */}
          {menu === "password" && (
            <>
              <h2>パスワードの変更</h2>

              <p className="settings-panel-description">
                この機能は現在準備中です。
              </p>

              <div className="settings-field">
                <label htmlFor="current-password">
                  現在のパスワード
                </label>
                <input
                  id="current-password"
                  type="password"
                  disabled
                />
              </div>

              <div className="settings-field">
                <label htmlFor="new-password">
                  新しいパスワード
                </label>
                <input
                  id="new-password"
                  type="password"
                  disabled
                />
              </div>

              <div className="settings-field">
                <label htmlFor="confirm-password">
                  新しいパスワード（確認）
                </label>
                <input
                  id="confirm-password"
                  type="password"
                  disabled
                />
              </div>

              <div className="settings-actions">
                <button
                  className="settings-save"
                  type="button"
                  disabled
                >
                  パスワードを変更
                </button>
              </div>
            </>
          )}

          {/* メールアドレスの変更 */}
          {menu === "email" && (
            <>
              <h2>メールアドレスの変更</h2>

              <p className="settings-panel-description">
                この機能は現在準備中です。
              </p>

              <div className="settings-field">
                <label htmlFor="current-email">
                  現在のメールアドレス
                </label>

                <input
                  id="current-email"
                  type="email"
                  value={user.email}
                  readOnly
                />
              </div>

              <div className="settings-field">
                <label htmlFor="new-email">
                  新しいメールアドレス
                </label>

                <input
                  id="new-email"
                  type="email"
                  disabled
                />
              </div>

              <div className="settings-actions">
                <button
                  type="button"
                  className="settings-save"
                  disabled
                >
                  メールアドレスを変更
                </button>
              </div>
            </>
          )}

          {/* 通知設定 */}
          {menu === "notification" && (
            <>
              <h2>通知設定</h2>

              <p className="settings-panel-description">
                この機能は現在準備中です。
              </p>

              <div className="settings-notification">
                <div>
                  <h3>回答通知</h3>
                  <p>自分の質問に回答があった場合に通知する</p>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-label="回答通知"
                  aria-checked={false}
                  className="settings-switch"
                  disabled
                >
                  <span></span>
                </button>
              </div>

              <div className="settings-actions">
                <button
                  type="button"
                  className="settings-save"
                  disabled
                >
                  変更を保存
                </button>
              </div>
            </>
          )}

          {/* アカウントの削除 */}
          {menu === "delete" && (
            <>
              <h2>アカウントの削除</h2>

              <p className="settings-panel-description">
                この機能は現在準備中です。
              </p>

              <div className="settings-warning">
                <h3>アカウント削除について</h3>
                <p>
                  アカウントを削除すると、
                  現在のアカウントが利用できなくなります。
                  削除する前に十分ご確認ください。
                </p>
              </div>

              <div className="settings-actions">
                <button
                  type="button"
                  className="settings-delete"
                  disabled
                >
                  アカウントを削除する
                </button>
              </div>
            </>
          )}

        </div>

      </div>

      <Link to="/mypage" className="settings-back">
        ← マイページへ戻る
      </Link>

    </div>
  );
}