import {
  request
} from "./client";

export function getMe(options) {
  return request("/users/me", options);
}

export function login(data) {
  return request("/auth/login", {
    method: "POST",
    body: data,
  });
}

export function logout() {
  return request("/auth/logout", {
    method: "POST",
  });
}

export function getDepartments(options) {
  return request("/departments", options);
}

export function updateMe(data) {
  return request("/users/me", {
    method: "PATCH",
    body: data,
  });
}

export function register(data) {
  return request("/auth/register", {
    method: "POST",
    body: data,
  });
}