import { request } from "./client";

export function getCategories(options) {
  return request("/categories", options);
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
