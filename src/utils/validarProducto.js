/** Validaciones de formulario para el mantenedor de productos. */
export function validarProducto(datos) {
  const nombre = String(datos.nombre ?? "").trim();
  const precio = Number(datos.precio);
  const stock = Number(datos.stock);

  if (!nombre || nombre.length > 100) {
    return "El nombre es obligatorio y debe tener como máximo 100 caracteres.";
  }
  if (datos.precio === "" || datos.precio === null || !Number.isInteger(precio) || precio < 0) {
    return "El precio debe ser un número entero mayor o igual a cero.";
  }
  if (datos.stock === "" || datos.stock === null || !Number.isInteger(stock) || stock < 0) {
    return "El stock debe ser un número entero mayor o igual a cero.";
  }
  if (String(datos.descripcion ?? "").length > 500) {
    return "La descripción no puede superar 500 caracteres.";
  }
  return null;
}
