import { useParams } from "react-router-dom";
import QuestionFormPage from "../components/QuestionFormPage";

export default function QuestionEditPage() {
  const { id } = useParams();
  return <QuestionFormPage questionId={id} />;
}
