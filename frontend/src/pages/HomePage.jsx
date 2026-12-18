import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import HomeFilters from "../components/HomeFilters";
import QuestionCard from "../components/QuestionCard";
import { categories, departments, getHomeQuestions } from "../mocks/homeQuestions";
import "../styles/home.css";

const emptyFilters = { categoryId: "", departmentId: "", grade: "", days: "" };
const pageSize = 3; // ワイヤーフレームに合わせて1ページに3件表示する。

export default function HomePage() {
  // 入力中の文字列と、検索ボタンで確定した文字列を別々に持つ。
  const [keywordInput, setKeywordInput] = useState("");
  const [keyword, setKeyword] = useState("");
  const [filterInput, setFilterInput] = useState(emptyFilters);
  const [filters, setFilters] = useState(emptyFilters);
  const [showFilters, setShowFilters] = useState(false);
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const filterButton = useRef(null);

  // 今は仮データから一覧を作る。質問一覧APIの完成後はここをAPI呼び出しに差し替える。
  const { items, total } = getHomeQuestions({ keyword, filters, sort, page, pageSize });
  const pageCount = Math.ceil(total / pageSize);

  function handleSearch(event) {
    event.preventDefault();
    setKeyword(keywordInput.trim());
    setPage(1);
  }

  function closeFilters() {
    setShowFilters(false);
    setFilterInput(filters);
    filterButton.current?.focus();
  }

  function applyFilters(event) {
    event.preventDefault();
    setFilters(filterInput);
    setPage(1);
    setShowFilters(false);
    filterButton.current?.focus();
  }

  // リセットする範囲はパネル内の4条件。上のキーワード検索は維持する。
  function resetFilters() {
    setFilterInput(emptyFilters);
    setFilters(emptyFilters);
    setPage(1);
  }

  function changeSort(event) {
    setSort(event.target.value);
    setPage(1);
  }

  return (
    <div className="home">
      <div className="home-search">
        <form role="search" onSubmit={handleSearch}>
          <label className="home-sr-only" htmlFor="home-keyword">質問を検索する（キーワード）</label>
          <input
            id="home-keyword"
            type="search"
            placeholder="質問を検索する（キーワード）"
            value={keywordInput}
            onChange={(event) => setKeywordInput(event.target.value)}
          />
          <button type="submit">検索</button>
        </form>
        <Link className="action" to="/questions/new">＋ 質問する</Link>
      </div>

      <section aria-labelledby="home-list-title">
        <div className="home-toolbar">
          <h1 id="home-list-title">質問一覧</h1>
          {pageCount > 1 && (
            <nav className="home-pagination" aria-label="質問一覧のページ">
              <button type="button" aria-label="前のページ" disabled={page === 1} onClick={() => setPage(page - 1)}>‹</button>
              {Array.from({ length: pageCount }, (_, index) => index + 1).map((number) => (
                <button
                  key={number}
                  type="button"
                  aria-label={`${number}ページ`}
                  aria-current={number === page ? "page" : undefined}
                  onClick={() => setPage(number)}
                >
                  {number}
                </button>
              ))}
              <button type="button" aria-label="次のページ" disabled={page === pageCount} onClick={() => setPage(page + 1)}>›</button>
            </nav>
          )}
          <div className="home-list-controls">
            <button
              ref={filterButton}
              type="button"
              aria-expanded={showFilters}
              aria-controls={showFilters ? "home-filters" : undefined}
              onClick={() => showFilters ? closeFilters() : setShowFilters(true)}
            >
              絞り込み
            </button>
            <label className="home-sr-only" htmlFor="home-sort">質問の並び順</label>
            <select id="home-sort" value={sort} onChange={changeSort}>
              <option value="newest">新着順</option>
              <option value="oldest">古い順</option>
            </select>
          </div>
        </div>

        {showFilters && (
          <HomeFilters
            filters={filterInput}
            categories={categories}
            departments={departments}
            onChange={setFilterInput}
            onApply={applyFilters}
            onReset={resetFilters}
            onClose={closeFilters}
          />
        )}

        <p className="home-sr-only" role="status">
          {total > 0 ? `${total}件中 ${page}ページ目` : "一致する質問はありません"}
        </p>
        {items.length > 0 ? (
          <ul className="home-questions">
            {items.map((question) => (
              <li key={question.id}><QuestionCard question={question} /></li>
            ))}
          </ul>
        ) : (
          <p className="home-empty">条件に一致する質問はありません。</p>
        )}
      </section>
    </div>
  );
}
