
import React, { act } from "react";
import ReactDOM from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import AppointmentsList from "./AppointmentsList";

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

describe("AppointmentsList - API REST", () => {
  let container;
  let root;
  let citasSimuladas;
  let solicitudes;

  const citaPrueba = {
    id: 1,
    nombre: "Diego",
    mascota: "Boby",
    servicio: "Vacunación",
    fecha: "2026-12-20",
  };

  function respuestaExitosa(datos, status = 200) {
    return {
      ok: true,
      status,
      json: async () => datos,
    };
  }

  function buscarBoton(texto) {
    return Array.from(
      container.querySelectorAll("button")
    ).find((boton) =>
      boton.textContent.trim().includes(texto)
    );
  }

  async function renderizar() {
    await act(async () => {
      root.render(
        <MemoryRouter>
          <AppointmentsList />
        </MemoryRouter>
      );
    });
  }

  async function hacerClic(boton) {
    expect(boton).toBeDefined();

    if (!boton) return;

    await act(async () => {
      boton.click();
    });
  }

  beforeEach(() => {
    citasSimuladas = [];
    solicitudes = [];

    container = document.createElement("div");
    document.body.appendChild(container);

    root = ReactDOM.createRoot(container);

    // Evitar cuadros de confirmación durante las pruebas
    spyOn(window, "confirm").and.returnValue(true);

    // Simular la API REST sin acceder a MySQL
    spyOn(globalThis, "fetch").and.callFake(
      async (url, opciones = {}) => {
        const ruta = new URL(
          String(url),
          window.location.origin
        ).pathname;

        const metodo = (
          opciones.method || "GET"
        ).toUpperCase();

        solicitudes.push({
          ruta,
          metodo,
          body: opciones.body,
        });

        // GET /api/v1/citas
        if (
          metodo === "GET" &&
          ruta === "/api/v1/citas"
        ) {
          return respuestaExitosa(
            citasSimuladas.map((cita) => ({ ...cita }))
          );
        }

        // PUT /api/v1/citas/{id}
        if (
          metodo === "PUT" &&
          ruta.startsWith("/api/v1/citas/")
        ) {
          const id = Number(ruta.split("/").pop());
          const cambios = JSON.parse(opciones.body);

          citasSimuladas = citasSimuladas.map(
            (cita) =>
              cita.id === id
                ? { ...cita, ...cambios }
                : cita
          );

          const actualizada = citasSimuladas.find(
            (cita) => cita.id === id
          );

          return respuestaExitosa(actualizada);
        }

        // DELETE /api/v1/citas/{id}
        if (
          metodo === "DELETE" &&
          ruta.startsWith("/api/v1/citas/")
        ) {
          const id = Number(ruta.split("/").pop());

          citasSimuladas = citasSimuladas.filter(
            (cita) => cita.id !== id
          );

          return respuestaExitosa(null, 204);
        }

        throw new Error(
          `Petición inesperada: ${metodo} ${ruta}`
        );
      }
    );
  });

  afterEach(async () => {
    await act(async () => {
      root.unmount();
    });

    document.body.removeChild(container);
  });

  // PRUEBA 1: LISTA VACÍA
  it("debería mostrar un mensaje cuando no hay citas", async () => {
    await renderizar();

    expect(container.textContent).toContain(
      "Todavía no tienes citas agendadas"
    );

    expect(
      solicitudes.some(
        (s) =>
          s.metodo === "GET" &&
          s.ruta === "/api/v1/citas"
      )
    ).toBeTrue();
  });

  // PRUEBA 2: CONSULTAR CITAS DESDE LA API
  it("debería mostrar una cita obtenida desde la API", async () => {
    citasSimuladas = [{ ...citaPrueba }];

    await renderizar();

    expect(container.textContent).toContain("Boby");
    expect(container.textContent).toContain("Diego");
    expect(container.textContent).toContain(
      "Vacunación"
    );
  });

  // PRUEBA 3: ELIMINAR CITA
  it("debería eliminar una cita mediante DELETE", async () => {
    citasSimuladas = [{ ...citaPrueba }];

    await renderizar();

    expect(container.textContent).toContain("Boby");

    await hacerClic(buscarBoton("Eliminar"));

    expect(
      solicitudes.some(
        (s) =>
          s.metodo === "DELETE" &&
          s.ruta === "/api/v1/citas/1"
      )
    ).toBeTrue();

    expect(container.textContent).not.toContain(
      "Boby"
    );
  });

  // PRUEBA 4: MOSTRAR BOTÓN EDITAR
  it("debería mostrar el botón Editar", async () => {
    citasSimuladas = [{ ...citaPrueba }];

    await renderizar();

    expect(buscarBoton("Editar")).toBeDefined();
  });

  // PRUEBA 5: GUARDAR EDICIÓN MEDIANTE PUT
  it("debería actualizar una cita mediante PUT", async () => {
    citasSimuladas = [{ ...citaPrueba }];

    await renderizar();

    await hacerClic(buscarBoton("Editar"));

    const inputMascota = Array.from(
      container.querySelectorAll("input")
    ).find(
      (input) =>
        input.value === "Boby"
    );

    expect(inputMascota).toBeDefined();

    if (!inputMascota) return;

    await act(async () => {
      const setter =
        Object.getOwnPropertyDescriptor(
          HTMLInputElement.prototype,
          "value"
        ).set;

      setter.call(inputMascota, "Luna");

      inputMascota.dispatchEvent(
        new Event("input", { bubbles: true })
      );
    });

    await hacerClic(buscarBoton("Guardar cambios"));

    expect(
      solicitudes.some(
        (s) =>
          s.metodo === "PUT" &&
          s.ruta === "/api/v1/citas/1" &&
          JSON.parse(s.body).mascota === "Luna"
      )
    ).toBeTrue();

    expect(container.textContent).toContain("Luna");
  });

  // PRUEBA 6: FORMULARIO DE EDICIÓN
  it("debería mostrar el formulario al editar una cita", async () => {
    citasSimuladas = [{ ...citaPrueba }];

    await renderizar();

    await hacerClic(buscarBoton("Editar"));

    expect(container.textContent).toContain(
      "Editar reserva"
    );

    expect(
      container.querySelectorAll("input").length
    ).toBe(4);

    expect(
      buscarBoton("Guardar cambios")
    ).toBeDefined();
  });
});
