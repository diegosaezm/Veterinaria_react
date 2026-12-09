import { apiFetch } from "./apiFetch.js";

export async function obtenerProductos() {
  return apiFetch("/api/v1/productos");
}
