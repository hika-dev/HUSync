import { useState } from "react";
import { Link } from "react-router-dom";

export default function SettingsPage() {

  // 選択中の設定メニュー
  const [menu, setMenu] = useState("profile");

  // 通知設定
  const [notification, setNotification] = useState(true);

  // 仮の登録情報
  const [department, setDepartment] = useState("information");
  const [grade, setGrade] = useState("2");
  const [email, setEmail] = useState("student@example.com");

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

              <form onSubmit={(e) => e.preventDefault()}>

                <div className="settings-field">
                  <label htmlFor="department">学科</label>

                  <select
                    id="department"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                  >
                    <option value="information">情報工学科</option>
                  </select>
                </div>

                <div className="settings-field">
                  <label htmlFor="grade">学年</label>

                  <select
                    id="grade"
                    value={grade}
                    onChange={(e) => setGrade(e.target.value)}
                  >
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
                    value={email}
                    readOnly
                  />
                </div>

                <div className="settings-actions">
                  <Link to="/mypage" className="settings-cancel">
                    キャンセル
                  </Link>

                  <button type="submit" className="settings-save">
                    変更を保存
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
                アカウントのパスワードを変更できます。
              </p>

              <form onSubmit={(e) => e.preventDefault()}>

                <div className="settings-field">
                  <label htmlFor="current-password">
                    現在のパスワード
                  </label>

                  <input
                    id="current-password"
                    type="password"
                    placeholder="現在のパスワードを入力"
                    autoComplete="current-password"
                    required
                  />
                </div>

                <div className="settings-field">
                  <label htmlFor="new-password">
                    新しいパスワード
                  </label>

                  <input
                    id="new-password"
                    type="password"
                    placeholder="新しいパスワードを入力"
                    autoComplete="new-password"
                    required
                  />
                </div>

                <div className="settings-field">
                  <label htmlFor="confirm-password">
                    新しいパスワード（確認）
                  </label>

                  <input
                    id="confirm-password"
                    type="password"
                    placeholder="もう一度入力"
                    autoComplete="new-password"
                    required
                  />
                </div>

                <div className="settings-actions">
                  <button type="submit" className="settings-save">
                    パスワードを変更
                  </button>
                </div>

              </form>
            </>
          )}

          {/* メールアドレスの変更 */}
          {menu === "email" && (
            <>
              <h2>メールアドレスの変更</h2>

              <p className="settings-panel-description">
                登録しているメールアドレスを変更できます。
              </p>

              <form onSubmit={(e) => e.preventDefault()}>

                <div className="settings-field">
                  <label htmlFor="current-email">
                    現在のメールアドレス
                  </label>

                  <input
                    id="current-email"
                    type="email"
                    value={email}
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
                    placeholder="新しいメールアドレスを入力"
                    required
                  />
                </div>

                <div className="settings-actions">
                  <button type="submit" className="settings-save">
                    メールアドレスを変更
                  </button>
                </div>

              </form>
            </>
          )}

          {/* 通知設定 */}
          {menu === "notification" && (
            <>
              <h2>通知設定</h2>

              <p className="settings-panel-description">
                通知の受け取り方を設定できます。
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
                  aria-checked={notification}
                  className={
                    notification
                      ? "settings-switch on"
                      : "settings-switch"
                  }
                  onClick={() => setNotification(!notification)}
                >
                  <span></span>
                </button>

              </div>

              <div className="settings-actions">
                <button type="button" className="settings-save">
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
                登録しているアカウントを削除します。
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