import { validarProducto } from "../utils/validarProducto";

describe("Validaciones del mantenedor de productos", () => {
  const base = { nombre: "Collar para gatos", precio: 5990, stock: 12, descripcion: "Ajustable" };

  it("acepta un producto válido", () => {
    expect(validarProducto(base)).toBeNull();
  });
  it("rechaza un producto sin nombre", () => {
    expect(validarProducto({ ...base, nombre: " " })).toContain("nombre");
  });
  it("rechaza precios negativos", () => {
    expect(validarProducto({ ...base, precio: -100 })).toContain("precio");
  });
  it("rechaza stock negativo", () => {
    expect(validarProducto({ ...base, stock: -1 })).toContain("stock");
  });
  it("rechaza stock decimal", () => {
    expect(validarProducto({ ...base, stock: 1.5 })).toContain("stock");
  });
  it("rechaza precio vacío", () => {
    expect(validarProducto({ ...base, precio: "" })).toContain("precio");
  });
});
