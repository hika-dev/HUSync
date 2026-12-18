import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ApiError } from "../api/client";
import { createAnswer } from "../api/interactions";
import { deleteQuestion, getQuestion } from "../api/questions";
import "../styles/questions.css";

const dateFormat = new Intl.DateTimeFormat("ja", { dateStyle: "medium", timeStyle: "short" });

function formatGrades(grades) {
  if (grades.length === 4) return "全学年";
  return `${grades.join("・")}年`;
}

export default function QuestionDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [question, setQuestion] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  // 回答一覧API（GET /questions/{id}/answers）ができるまでは、この画面で投稿した回答だけを表示する。
  const [answers, setAnswers] = useState([]);
  const [answerBody, setAnswerBody] = useState("");
  const [answering, setAnswering] = useState(false);
  const [answerError, setAnswerError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadQuestion() {
      setLoading(true);
      setLoadError("");
      try {
        const result = await getQuestion(id, { signal: controller.signal });
        if (!controller.signal.aborted) setQuestion(result);
      } catch (error) {
        if (controller.signal.aborted) return;
        if (error instanceof ApiError && error.status === 404) setLoadError("質問が見つかりません。削除された可能性があります。");
        else if (error instanceof ApiError && error.status === 401) setLoadError("質問を見るにはログインが必要です。");
        else setLoadError("質問を取得できませんでした。");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    void loadQuestion();
    return () => controller.abort();
  }, [id]);

  async function handleDelete() {
    const message = question.answer_count > 0
      ? `この質問を削除しますか？付いている回答${question.answer_count}件も削除され、元に戻せません。`
      : "この質問を削除しますか？元に戻せません。";
    if (!window.confirm(message)) return;
    setDeleting(true);
    setDeleteError("");
    try {
      await deleteQuestion(question.id);
      navigate("/", { replace: true });
    } catch (error) {
      setDeleteError(error instanceof ApiError ? error.message : "質問を削除できませんでした。");
      setDeleting(false);
    }
  }

  async function handleAnswer(event) {
    event.preventDefault();
    setAnswerError("");
    if (!answerBody.trim()) {
      setAnswerError("回答を入力してください。");
      return;
    }
    setAnswering(true);
    try {
      const answer = await createAnswer(question.id, answerBody.trim());
      setAnswers([...answers, answer]);
      setQuestion({ ...question, answer_count: question.answer_count + 1 });
      setAnswerBody("");
    } catch (error) {
      setAnswerError(error instanceof ApiError ? error.message : "回答を投稿できませんでした。");
    } finally {
      setAnswering(false);
    }
  }

  if (loading) return <section className="panel question-panel"><p role="status">読み込み中…</p></section>;
  if (loadError) {
    return (
      <section className="panel question-panel">
        <p role="alert">{loadError}</p>
        <Link to="/">ホームへ戻る</Link>
      </section>
    );
  }

  return (
    <>
      <article className="panel question-panel">
        <p className="question-meta">
          {question.category.name}・対象：{question.target_department?.name ?? "全学科"}・{formatGrades(question.target_grades)}
        </p>
        <h1>{question.title}</h1>
        <p className="question-meta">
          <time dateTime={question.created_at}>{dateFormat.format(new Date(question.created_at))}</time>
          {question.updated_at && <>（編集済み <time dateTime={question.updated_at}>{dateFormat.format(new Date(question.updated_at))}</time>）</>}
        </p>
        <p className="question-body">{question.body}</p>
        {question.is_mine && (
          <div className="question-actions">
            <Link to={`/questions/${question.id}/edit`}>編集する</Link>
            <button type="button" className="question-delete" onClick={handleDelete} disabled={deleting}>
              {deleting ? "削除中…" : "削除する"}
            </button>
          </div>
        )}
        {deleteError && <p role="alert">{deleteError}</p>}
      </article>

      <section className="panel question-panel question-detail" aria-labelledby="answers-heading">
        <h2 id="answers-heading">回答（{question.answer_count}件）</h2>
        {answers.length > 0 && (
          <ul>
            {answers.map((answer) => (
              <li key={answer.id}>
                <p className="question-body">{answer.body}</p>
                <time dateTime={answer.created_at}>{dateFormat.format(new Date(answer.created_at))}</time>
              </li>
            ))}
          </ul>
        )}
        <form className="question-form" onSubmit={handleAnswer}>
          <label>
            回答を書く
            <textarea value={answerBody} onChange={(event) => setAnswerBody(event.target.value)} rows={4} required />
          </label>
          {answerError && <p role="alert">{answerError}</p>}
          <div className="question-actions">
            <button type="submit" className="action" disabled={answering}>{answering ? "投稿中…" : "回答する"}</button>
          </div>
        </form>
      </section>
    </>
  );
}
