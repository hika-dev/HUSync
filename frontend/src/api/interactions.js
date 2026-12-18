import { request } from "./client";

export function getNotifications({ unreadOnly, page }, options) {
  const params = new URLSearchParams({ unread_only: unreadOnly, page });
  return request(`/notifications?${params}`, options);
}

export function getUnreadCount(options) {
  return request("/notifications/unread-count", options);
}

export function updateNotification(id, isRead) {
  return request(`/notifications/${id}`, { method: "PATCH", body: { is_read: isRead } });
}

export function readAllNotifications() {
  return request("/notifications/read-all", { method: "PATCH" });
}

export function createAnswer(questionId, body) {
  return request(`/questions/${questionId}/answers`, { method: "POST", body: { body } });
}
