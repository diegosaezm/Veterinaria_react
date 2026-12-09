import { apiFetch } from "./apiFetch";

const RUTA = "/api/v1/productos";

export function listarProductosAdmin() {
  return apiFetch(RUTA);
}
export function crearProductoAdmin(datos) {
  return apiFetch(RUTA, { method: "POST", body: JSON.stringify(datos) });
}
export function editarProductoAdmin(id, datos) {
  return apiFetch(`${RUTA}/${id}`, { method: "PUT", body: JSON.stringify(datos) });
}
export function eliminarProductoAdmin(id) {
  return apiFetch(`${RUTA}/${id}`, { method: "DELETE" });
}
