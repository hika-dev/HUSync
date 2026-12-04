import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ApiError } from "../api/client";
import { getCategories } from "../api/questions";

export default function HomePage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    // 画面が表示されたときに一度取得し、画面を離れたら通信を中断します。
    async function loadCategories() {
      try {
        const result = await getCategories({ signal: controller.signal });
        if (!controller.signal.aborted) setCategories(result);
      } catch (cause) {
        if (controller.signal.aborted) return;
        setError(cause instanceof ApiError && cause.status === 401
          ? "カテゴリを見るにはログインが必要です。開発中は仮認証の設定を確認してください。"
          : "カテゴリを取得できませんでした。API とデータベースの起動状態を確認してください。");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    void loadCategories();
    return () => controller.abort();
  }, []);

  return (
    <>
      <div className="page-heading">
        <h1>ホーム</h1>
        <Link className="action" to="/questions/new">質問する</Link>
      </div>
      <section className="panel" aria-labelledby="categories">
        <h2 id="categories">カテゴリ</h2>
        {loading && <p role="status">読み込み中…</p>}
        {error && <p role="alert">{error}</p>}
        {!loading && !error && (
          categories.length === 0
            ? <p>カテゴリはまだ登録されていません。</p>
            : <ul>{categories.map((category) => <li key={category.id}>{category.name}</li>)}</ul>
        )}
      </section>
    </>
  );
}
