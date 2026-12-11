import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

export default function RegisterPage() {

  const [departments, setDepartments] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("http://127.0.0.1:8000/api/departments")
      .then((response) => {
        if (!response.ok) {
          throw new Error("学科情報の取得に失敗しました");
        }
        return response.json();
      })
      .then((data) => {
        setDepartments(data);
      })
      .catch(() => {
        setError("学科情報の取得に失敗しました");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  return (
    <div className="login-page">

      <h1 className="login-logo">HUSync</h1>

      <div className="login-box">

        <h2>アカウント登録</h2>

        <p className="login-description">
          必要な情報を入力してください。
        </p>

        <form onSubmit={(e) => e.preventDefault()}>

          <div className="login-field">
            <label htmlFor="email">メールアドレス</label>
            <input
              type="email"
              id="email"
              placeholder="メールアドレスを入力"
              required
            />
          </div>

          <div className="login-field">
            <label htmlFor="password">パスワード</label>
            <input
              type="password"
              id="password"
              placeholder="パスワードを入力"
              autoComplete="new-password"
              required
            />
          </div>

          <div className="login-field">
            <label htmlFor="department">学科</label>

            <select
              id="department"
              defaultValue=""
              disabled={loading || !!error || departments.length === 0}
              required
            >
              <option value="" disabled>
                {loading ? "読み込み中..." : "学科を選択"}
              </option>

              {departments.map((department) => (
                <option
                  key={department.id}
                  value={department.id}
                >
                  {department.name}
                </option>
              ))}

            </select>

            {error && <p role="alert" style={{ color: "red" }}>{error}</p>}
            {!loading && !error && departments.length === 0 && (
              <p>登録されている学科がありません。</p>
            )}
          </div>

          <div className="login-field">
            <label htmlFor="grade">学年</label>
            <select id="grade" defaultValue="" required>
              <option value="" disabled>学年を選択</option>
              <option value="1">1年生</option>
              <option value="2">2年生</option>
              <option value="3">3年生</option>
              <option value="4">4年生</option>
            </select>
          </div>

          <button type="submit" className="login-button">
            登録する
          </button>

        </form>

        <div className="login-register">
          <Link to="/login">
            ログイン画面へ戻る
          </Link>
        </div>

      </div>
    </div>
  );
}