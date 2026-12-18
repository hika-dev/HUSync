import { useState } from "react";
import { Link, Outlet, Route, Routes } from "react-router-dom";
import Header from "./components/Header";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import MyPage from "./pages/MyPage";
import NotificationsPage from "./pages/NotificationsPage";
import QuestionDetailPage from "./pages/QuestionDetailPage";
import QuestionEditPage from "./pages/QuestionEditPage";
import QuestionNewPage from "./pages/QuestionNewPage";
import RegisterPage from "./pages/RegisterPage";
import SettingsPage from "./pages/SettingsPage";

function Layout({ withHeader = false }) {
  const [notificationRevision, setNotificationRevision] = useState(0);

  function refreshHeaderCount() {
    setNotificationRevision((revision) => revision + 1);
  }

  return (
    <>
      {withHeader && <Header notificationRevision={notificationRevision} />}
      <main className="container"><Outlet context={refreshHeaderCount} /></main>
    </>
  );
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>
      <Route element={<Layout withHeader />}>
        <Route index element={<HomePage />} />
        <Route path="/questions/new" element={<QuestionNewPage />} />
        <Route path="/questions/:id" element={<QuestionDetailPage />} />
        <Route path="/questions/:id/edit" element={<QuestionEditPage />} />
        <Route path="/mypage" element={<MyPage />} />
        <Route path="/notifications" element={<NotificationsPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="*" element={<><h1>ページが見つかりません</h1><Link to="/">ホームへ</Link></>} />
      </Route>
    </Routes>
  );
}
