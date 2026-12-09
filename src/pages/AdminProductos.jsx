import { useEffect, useState } from "react";
import {
  listarProductosAdmin,
  crearProductoAdmin,
  editarProductoAdmin,
  eliminarProductoAdmin,
} from "../services/adminProductoService";
import { validarProducto } from "../utils/validarProducto";

const FORMULARIO_VACIO = {
  nombre: "", precio: "", stock: "", descripcion: "", imagen: "",
};

export default function AdminProductos() {
  const [productos, setProductos] = useState([]);
  const [formulario, setFormulario] = useState(FORMULARIO_VACIO);
  const [editandoId, setEditandoId] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  async function recargar() {
    const lista = await listarProductosAdmin();
    setProductos(Array.isArray(lista) ? lista : []);
  }

  useEffect(() => {
    let activo = true;
    listarProductosAdmin()
      .then((lista) => { if (activo) setProductos(Array.isArray(lista) ? lista : []); })
      .catch((err) => { if (activo) setError(err.message); })
      .finally(() => { if (activo) setCargando(false); });
    return () => { activo = false; };
  }, []);

  function cambio(e) {
    setFormulario((actual) => ({ ...actual, [e.target.name]: e.target.value }));
  }

  function comenzarEdicion(producto) {
    setEditandoId(producto.id);
    setFormulario({
      nombre: producto.nombre ?? "",
      precio: String(producto.precio ?? ""),
      stock: String(producto.stock ?? ""),
      descripcion: producto.descripcion ?? "",
      imagen: producto.imagen ?? "",
    });
    setError(""); setMensaje("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function limpiar() {
    setEditandoId(null);
    setFormulario(FORMULARIO_VACIO);
  }

  async function guardar(e) {
    e.preventDefault();
    setError(""); setMensaje("");
    const validacion = validarProducto(formulario);
    if (validacion) { setError(validacion); return; }

    const datos = {
      nombre: formulario.nombre.trim(),
      precio: Number(formulario.precio),
      stock: Number(formulario.stock),
      descripcion: formulario.descripcion.trim(),
      imagen: formulario.imagen.trim(),
    };
    setOcupado(true);
    try {
      if (editandoId === null) {
        await crearProductoAdmin(datos);
        setMensaje("Producto creado correctamente.");
      } else {
        await editarProductoAdmin(editandoId, datos);
        setMensaje("Producto actualizado correctamente.");
      }
      limpiar();
      await recargar();
    } catch (err) { setError(err.message); }
    finally { setOcupado(false); }
  }

  async function borrar(producto) {
    if (!window.confirm(`¿Eliminar ${producto.nombre}? Esta acción no se puede deshacer.`)) return;
    setError(""); setMensaje(""); setOcupado(true);
    try {
      await eliminarProductoAdmin(producto.id);
      setMensaje("Producto eliminado correctamente.");
      if (editandoId === producto.id) limpiar();
      await recargar();
    } catch (err) {
      setError("No se pudo eliminar el producto. Puede estar asociado a compras previas: " + err.message);
    } finally { setOcupado(false); }
  }

  return (
    <div className="container py-5">
      <h1 className="mb-2">Administración de productos</h1>
      <p className="text-muted">Solo ADMINISTRADOR. Los cambios se guardan en MySQL mediante la API REST.</p>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      {mensaje && <div className="alert alert-success" role="status">{mensaje}</div>}

      <section className="card shadow-sm mb-4">
        <div className="card-body">
          <h2 className="h5">{editandoId === null ? "Crear producto" : `Editar producto #${editandoId}`}</h2>
          <form onSubmit={guardar}>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label" htmlFor="nombre">Nombre *</label>
                <input id="nombre" className="form-control" name="nombre" value={formulario.nombre} onChange={cambio} maxLength={100} required />
              </div>
              <div className="col-md-3">
                <label className="form-label" htmlFor="precio">Precio (CLP) *</label>
                <input id="precio" className="form-control" name="precio" type="number" step="1" min="0" value={formulario.precio} onChange={cambio} required />
              </div>
              <div className="col-md-3">
                <label className="form-label" htmlFor="stock">Stock *</label>
                <input id="stock" className="form-control" name="stock" type="number" step="1" min="0" value={formulario.stock} onChange={cambio} required />
              </div>
              <div className="col-md-6">
                <label className="form-label" htmlFor="descripcion">Descripción</label>
                <textarea id="descripcion" className="form-control" name="descripcion" value={formulario.descripcion} onChange={cambio} maxLength={500} rows={2} />
              </div>
              <div className="col-md-6">
                <label className="form-label" htmlFor="imagen">URL de imagen (opcional)</label>
                <input id="imagen" className="form-control" name="imagen" type="text" value={formulario.imagen} onChange={cambio} />
              </div>
            </div>
            <div className="d-flex gap-2 mt-3">
              <button className="btn btn-primary" type="submit" disabled={ocupado}>{ocupado ? "Guardando..." : editandoId === null ? "Crear producto" : "Guardar cambios"}</button>
              {editandoId !== null && <button className="btn btn-outline-secondary" type="button" disabled={ocupado} onClick={limpiar}>Cancelar</button>}
            </div>
          </form>
        </div>
      </section>

      <section className="card shadow-sm">
        <div className="card-body">
          <h2 className="h5">Productos registrados ({productos.length})</h2>
          {cargando ? <p>Cargando productos...</p> : (
            <div className="table-responsive">
              <table className="table align-middle table-striped">
                <thead><tr><th>ID</th><th>Producto</th><th>Precio</th><th>Stock</th><th>Acciones</th></tr></thead>
                <tbody>
                  {productos.map((p) => (
                    <tr key={p.id}>
                      <td>{p.id}</td><td>{p.nombre}</td>
                      <td>${Number(p.precio ?? 0).toLocaleString("es-CL")}</td><td>{p.stock}</td>
                      <td>
                        <div className="d-flex gap-2">
                          <button type="button" className="btn btn-sm btn-outline-primary" disabled={ocupado} onClick={() => comenzarEdicion(p)}>Editar</button>
                          <button type="button" className="btn btn-sm btn-outline-danger" disabled={ocupado} onClick={() => borrar(p)}>Eliminar</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {productos.length === 0 && <p className="text-muted">No hay productos registrados.</p>}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
