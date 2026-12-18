<<<<<<< HEAD
import { useState } from "react";
import { Link } from "react-router-dom";

export default function MyPage() {

  // 表示するタブの管理
  const [tab, setTab] = useState("questions");

=======
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { getDepartments } from "../api/users";

export default function MyPage() {

  const { user, status } = useAuth();

  // 表示するタブの管理
  const [tab, setTab] = useState("questions");

  // 学科情報
  const [departments, setDepartments] = useState(null);
  const [departmentError, setDepartmentError] = useState(false);

  useEffect(() => {
    if (status !== "authenticated") return;

    const controller = new AbortController();

    setDepartmentError(false);

    getDepartments({ signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) {
          setDepartments(data);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setDepartmentError(true);
        }
      });

    return () => controller.abort();

  }, [status]);

  // 学科IDから学科名を取得
  const department = departments?.find(
    (item) => item.id === user?.department_id
  );

  const departmentName = departmentError
    ? "学科情報の取得に失敗しました"
    : departments === null
      ? "読み込み中..."
      : department?.name ?? "学科不明";

>>>>>>> origin/feature/account-integration
  // 質問の仮データ
  const questions = [
    {
      id: 1,
      title: "情報セキュリティのレポートについて",
      date: "2026/12/10",
      answers: 3
    },
    {
      id: 2,
      title: "ゼミ選びについて",
      date: "2026/12/08",
      answers: 2
    },
    {
      id: 3,
      title: "ソフトテニス部の練習時間について",
      date: "2026/12/05",
      answers: 0
    }
  ];

  // 回答の仮データ
  const answers = [
    {
      id: 1,
      title: "図書館の利用方法について",
      date: "2026/12/09",
      content: "学生証があれば利用できます。"
    },
    {
      id: 2,
      title: "プログラミングの課題について",
      date: "2026/12/07",
      content: "講義資料を参考にすると良いです。"
    }
  ];

<<<<<<< HEAD
=======
  // ログイン状態の確認中
  if (status === "loading") {
    return <p>読み込み中...</p>;
  }

  // 通信エラー
  if (status === "error") {
    return <p>ユーザー情報の取得に失敗しました。</p>;
  }

  // 未ログインの場合
  if (!user) {
    return (
      <div className="mypage">
        <h1>マイページ</h1>
        <p>マイページを見るにはログインが必要です。</p>
        <Link to="/login">ログインする</Link>
      </div>
    );
  }

>>>>>>> origin/feature/account-integration
  return (
    <div className="mypage">

      <h1 className="mypage-title">マイページ</h1>

      <p className="mypage-description">
        自分が投稿した質問と回答を確認できます。
      </p>

      {/* ユーザー情報 */}
      <div className="mypage-profile">

        <div className="mypage-user">
          <div className="mypage-avatar">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <circle cx="12" cy="7" r="4" />
              <path d="M4 22v-3a8 8 0 0 1 16 0v3z" />
            </svg>
          </div>

          <div>
            <h2>ユーザー情報</h2>
<<<<<<< HEAD
            <p>情報工学科　3年生</p>
=======
            <p>{user.email}</p>
            <p>{departmentName}　{user.grade}年生</p>
>>>>>>> origin/feature/account-integration
          </div>
        </div>

        <div className="mypage-count">
<<<<<<< HEAD
          <span>質問数</span>
=======
          <span>質問数（仮）</span>
>>>>>>> origin/feature/account-integration
          <strong>{questions.length}件</strong>
        </div>

        <div className="mypage-count">
<<<<<<< HEAD
          <span>回答数</span>
=======
          <span>回答数（仮）</span>
>>>>>>> origin/feature/account-integration
          <strong>{answers.length}件</strong>
        </div>

        <Link to="/settings" className="mypage-settings">
          アカウント設定
        </Link>

      </div>

      {/* タブ切り替え */}
      <div className="mypage-tabs">

        <button
<<<<<<< HEAD
=======
          type="button"
>>>>>>> origin/feature/account-integration
          className={tab === "questions" ? "active" : ""}
          onClick={() => setTab("questions")}
        >
          自分の質問
        </button>

        <button
<<<<<<< HEAD
=======
          type="button"
>>>>>>> origin/feature/account-integration
          className={tab === "answers" ? "active" : ""}
          onClick={() => setTab("answers")}
        >
          自分の回答
        </button>

      </div>

<<<<<<< HEAD
=======
      <p className="mypage-description">
        ※質問・回答は動作確認用の仮データです。
      </p>

>>>>>>> origin/feature/account-integration
      {/* 投稿一覧 */}
      <div className="mypage-list">

        {tab === "questions" ? (

          questions.map((question) => (
            <div className="mypage-item" key={question.id}>

              <div className="mypage-item-content">
                <h3>{question.title}</h3>

                <div className="mypage-meta">
                  <span>{question.date}</span>
                  <span>回答数：{question.answers}件</span>
                </div>
              </div>

              <button
                type="button"
                className="mypage-detail"
                disabled
              >
                詳細を見る ＞
              </button>

            </div>
          ))

        ) : (

          answers.map((answer) => (
            <div className="mypage-item" key={answer.id}>

              <div className="mypage-item-content">
                <h3>{answer.title}</h3>
                <p>{answer.content}</p>

                <div className="mypage-meta">
                  <span>{answer.date}</span>
                </div>
              </div>

              <button
                type="button"
                className="mypage-detail"
                disabled
              >
                詳細を見る ＞
              </button>

            </div>
          ))

        )}

      </div>

    </div>
  );
}