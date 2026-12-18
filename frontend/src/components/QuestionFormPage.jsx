import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ApiError } from "../api/client";
import { createQuestion, getCategories, getQuestion, updateQuestion } from "../api/questions";
import { getDepartments } from "../api/users";
import "../styles/questions.css";

const allGrades = [1, 2, 3, 4];
const emptyForm = { title: "", body: "", categoryId: "", departmentId: "", grades: allGrades };

export default function QuestionFormPage({ questionId }) {
  const editing = questionId !== undefined;
  const backPath = editing ? `/questions/${questionId}` : "/";
  const navigate = useNavigate();
  const [form, setForm] = useState(emptyForm);
  const [options, setOptions] = useState({ categories: [], departments: [] });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const requestOptions = { signal: controller.signal };

    async function loadForm() {
      try {
        const [categories, departments, question] = await Promise.all([
          getCategories(requestOptions),
          getDepartments(requestOptions),
          editing ? getQuestion(questionId, requestOptions) : null,
        ]);
        if (controller.signal.aborted) return;
        if (question && !question.is_mine) {
          setLoadError("自分の質問だけを編集できます。");
          return;
        }
        setOptions({ categories, departments });
        if (question) {
          setForm({
            title: question.title,
            body: question.body,
            categoryId: String(question.category.id),
            departmentId: question.target_department ? String(question.target_department.id) : "",
            grades: question.target_grades,
          });
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setLoadError(error instanceof ApiError ? error.message : "フォームの情報を取得できませんでした。");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    void loadForm();
    return () => controller.abort();
  }, [editing, questionId]);

  function changeField(event) {
    const { name, value } = event.target;
    setForm({ ...form, [name]: value });
  }

  function toggleGrade(grade) {
    // チェック済みなら外し、未チェックなら選択に加える。
    const grades = form.grades.includes(grade)
      ? form.grades.filter((value) => value !== grade)
      : [...form.grades, grade];
    setForm({ ...form, grades });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaveError("");
    if (!form.title.trim() || !form.body.trim() || !form.categoryId) {
      setSaveError("タイトル・本文・カテゴリを入力してください。");
      return;
    }
    if (form.grades.length === 0) {
      setSaveError("対象学年を1つ以上選んでください。");
      return;
    }

    // select の値は文字列なので、APIに送るときに数値へ変換する。
    const body = {
      title: form.title.trim(),
      body: form.body.trim(),
      category_id: Number(form.categoryId),
      target_department_id: form.departmentId ? Number(form.departmentId) : null,
      target_grades: form.grades,
    };
    setSaving(true);
    try {
      const question = editing ? await updateQuestion(questionId, body) : await createQuestion(body);
      navigate(`/questions/${question.id}`, { replace: true });
    } catch (error) {
      setSaveError(error instanceof ApiError ? error.message : "質問を保存できませんでした。");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="panel question-panel">
      <h1>{editing ? "質問編集" : "質問投稿"}</h1>
      {loading && <p role="status">読み込み中…</p>}
      {loadError && <p role="alert">{loadError}</p>}
      {!loading && !loadError && (
        <form className="question-form" onSubmit={handleSubmit}>
          <label>
            タイトル
            <input name="title" value={form.title} onChange={changeField} required />
          </label>
          <label>
            カテゴリ
            <select name="categoryId" value={form.categoryId} onChange={changeField} required>
              <option value="">選択してください</option>
              {options.categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
            </select>
          </label>
          <label>
            投稿文
            <textarea name="body" value={form.body} onChange={changeField} rows={8} required />
          </label>
          <label>
            対象学科
            <select name="departmentId" value={form.departmentId} onChange={changeField}>
              <option value="">全学科</option>
              {options.departments.map((department) => <option key={department.id} value={department.id}>{department.name}</option>)}
            </select>
          </label>
          <fieldset>
            <legend>対象学年（1つ以上）</legend>
            <div className="question-grade-options">
              {allGrades.map((grade) => (
                <label key={grade}>
                  <input type="checkbox" checked={form.grades.includes(grade)} onChange={() => toggleGrade(grade)} />
                  {grade}年
                </label>
              ))}
            </div>
          </fieldset>
          {saveError && <p role="alert">{saveError}</p>}
          <div className="question-actions">
            <button type="submit" className="action" disabled={saving}>
              {saving ? "保存中…" : editing ? "更新する" : "投稿する"}
            </button>
            <Link to={backPath}>キャンセル</Link>
          </div>
        </form>
      )}
      {loadError && <Link to={backPath}>戻る</Link>}
    </section>
  );
}
