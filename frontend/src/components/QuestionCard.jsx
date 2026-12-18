import { Link } from "react-router-dom";

function formatGrades(grades) {
  if (grades.length === 4) return "全学年";
  if (grades.length > 1 && grades.every((grade, index) => grade === grades[0] + index)) {
    return `${grades[0]}〜${grades.at(-1)}年`;
  }
  return `${grades.join("・")}年`;
}

function formatPostedAt(date) {
  const minutes = Math.max(0, Math.floor((Date.now() - Date.parse(date)) / 60000));
  if (minutes < 1) return "たった今";
  if (minutes < 60) return `${minutes}分前`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)}時間前`;
  return `${Math.floor(minutes / 1440)}日前`;
}

export default function QuestionCard({ question }) {
  const department = question.target_department?.name ?? "全学科";

  return (
    <article className="home-card">
      <div className="home-card-meta">
        <span className="home-category">{question.category.name}</span>
        <time dateTime={question.created_at}>{formatPostedAt(question.created_at)}</time>
      </div>
      <h3>
        <Link to={`/questions/${question.id}`}>{question.title}</Link>
      </h3>
      <p>{question.body_preview}</p>
      <div className="home-card-footer">
        <span>対象：{department}・{formatGrades(question.target_grades)}</span>
        <span>回答 {question.answer_count}件 <span aria-hidden="true">›</span></span>
      </div>
    </article>
  );
}
