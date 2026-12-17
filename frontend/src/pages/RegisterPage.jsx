import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

export default function RegisterPage() {

  const navigate = useNavigate();

  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [departmentError, setDepartmentError] = useState("");

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // 学科一覧を取得
  useEffect(() => {
    fetch("http://127.0.0.1:8000/api/departments")
      .then((response) => {
        if (!response.ok) {
          throw new Error();
        }
        return response.json();
      })
      .then((data) => setDepartments(data))
      .catch(() => {
        setDepartmentError("学科情報の取得に失敗しました");
      })
      .finally(() => setLoading(false));
  }, []);

  // アカウント登録処理
  async function handleSubmit(e) {
    e.preventDefault();

    if (
      submitting ||
      loading ||
      departmentError ||
      departments.length === 0
    ) {
      return;
    }

    setError("");
    setSubmitting(true);

    const formData = new FormData(e.currentTarget);

    const data = {
      email: formData.get("email"),
      password: formData.get("password"),
      department_id: Number(formData.get("department")),
      grade: Number(formData.get("grade"))
    };

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/api/auth/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(data)
        }
      );

      if (response.status === 201) {
        navigate("/login", { replace: true });
        return;
      }

      if (response.status === 409) {
        setError("このメールアドレスは既に登録されています");
      } else if (response.status === 422) {
        setError("入力内容を確認してください");
      } else if (response.status === 400) {
        setError("選択した学科を確認してください");
      } else {
        setError("アカウント登録に失敗しました");
      }

    } catch {
      setError("サーバーとの通信に失敗しました");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="login-page">

      <h1 className="login-logo">HUSync</h1>

      <div className="login-box">

        <h2>アカウント登録</h2>

        <p className="login-description">
          必要な情報を入力してください。
        </p>

        <form onSubmit={handleSubmit}>

          <div className="login-field">
            <label htmlFor="email">メールアドレス</label>
            <input
              type="email"
              id="email"
              name="email"
              placeholder="メールアドレスを入力"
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
              autoComplete="new-password"
              minLength={8}
              maxLength={128}
              required
            />
          </div>

          <div className="login-field">
            <label htmlFor="department">学科</label>

            <select
              id="department"
              name="department"
              defaultValue=""
              disabled={
                loading ||
                !!departmentError ||
                departments.length === 0
              }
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

            {departmentError && (
              <p role="alert" style={{ color: "red" }}>
                {departmentError}
              </p>
            )}

            {!loading && !departmentError &&
              departments.length === 0 && (
                <p>登録されている学科がありません。</p>
            )}
          </div>

          <div className="login-field">
            <label htmlFor="grade">学年</label>
            <select
              id="grade"
              name="grade"
              defaultValue=""
              required
            >
              <option value="" disabled>学年を選択</option>
              <option value="1">1年生</option>
              <option value="2">2年生</option>
              <option value="3">3年生</option>
              <option value="4">4年生</option>
            </select>
          </div>

          {error && (
            <p role="alert" style={{ color: "red" }}>
              {error}
            </p>
          )}

          <button
            type="submit"
            className="login-button"
            disabled={
              submitting ||
              loading ||
              !!departmentError ||
              departments.length === 0
            }
          >
            {submitting ? "登録中..." : "登録する"}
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