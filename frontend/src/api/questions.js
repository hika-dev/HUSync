import { request } from "./client";

export function getCategories(options) {
  return request("/categories", options);
}
