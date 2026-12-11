export default function HomeFilters({ filters, categories, departments, onChange, onApply, onReset, onClose }) {
  // 入力欄の値を編集中の条件に反映する。検索結果は「適用」後に更新される。
  function handleChange(event) {
    const { name, value } = event.target;
    onChange({ ...filters, [name]: value });
  }

  return (
    <form id="home-filters" className="home-filters" aria-label="絞り込み" onSubmit={onApply}>
      <div className="home-filters-heading">
        <h3>絞り込み</h3>
        <button type="button" onClick={onClose} aria-label="絞り込みを閉じる">×</button>
      </div>
      <div className="home-filter-fields">
        <label>
          カテゴリ
          <select name="categoryId" value={filters.categoryId} onChange={handleChange}>
            <option value="">すべて</option>
            {categories.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
          </select>
        </label>
        <label>
          投稿期間
          <select name="days" value={filters.days} onChange={handleChange}>
            <option value="">指定なし</option>
            <option value="7">過去7日間</option>
            <option value="30">過去30日間</option>
          </select>
        </label>
        <label>
          対象学科
          <select name="departmentId" value={filters.departmentId} onChange={handleChange}>
            <option value="">すべて</option>
            {departments.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
          </select>
        </label>
        <label>
          対象学年
          <select name="grade" value={filters.grade} onChange={handleChange}>
            <option value="">すべて</option>
            {[1, 2, 3, 4].map((grade) => <option key={grade} value={grade}>{grade}年</option>)}
          </select>
        </label>
      </div>
      <div className="home-filter-actions">
        <button type="submit" className="action">適用</button>
        <button type="button" onClick={onReset}>条件をリセット</button>
      </div>
    </form>
  );
}
