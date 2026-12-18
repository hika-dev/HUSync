import { request } from "./client";

export function getCategories(options) {
  return request("/categories", options);
}

// params の例: { q: "履修", category_id: 1, grade: 3, sort: "newest", page: 1 }。空の値は送らない。
export function getQuestions(params = {}, options) {
  const query = new URLSearchParams(
    Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== ""),
  );
  return request(`/questions?${query}`, options);
}

export function getMyQuestions({ page = 1, pageSize = 20 } = {}, options) {
  return request(`/users/me/questions?${new URLSearchParams({ page, page_size: pageSize })}`, options);
}

export function getQuestion(id, options) {
  return request(`/questions/${id}`, options);
}

export function createQuestion(data) {
  return request("/questions", { method: "POST", body: data });
}

export function updateQuestion(id, data) {
  return request(`/questions/${id}`, { method: "PATCH", body: data });
}

export function deleteQuestion(id) {
  return request(`/questions/${id}`, { method: "DELETE" });
}
