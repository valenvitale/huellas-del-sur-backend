import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import app from "../../app";
import type { Refugio } from "../../types/Refugio";
import { refugiosMock } from "../../mocks/refugios.mock";

const refugiosOriginales = structuredClone(refugiosMock);

describe("Refugios API", () => {
    beforeEach(() => {
        refugiosMock.splice(
            0,
            refugiosMock.length,
            ...structuredClone(refugiosOriginales)
        );
    });

    it("Debe devolver el listado de refugios correctamente", async () =>{
        const respuesta = await request(app).get("/api/v1/refugios");

        expect(respuesta.status).toBe(200);
        expect(respuesta.body.msg).toBe("Refugios obtenidos correctamente");
        expect(respuesta.body.code).toBe(200);
        expect(respuesta.body.data.refugios).toHaveLength(5);
    });

    it("Debe devolver un refugio por ID correctamente", async () =>{
        const respuesta = await request(app).get("/api/v1/refugios/1")

        expect(respuesta.status).toBe(200);
        expect(respuesta.body.msg).toBe("Refugio obtenido correctamente");
        expect(respuesta.body.code).toBe(200);

        expect(respuesta.body.data.refugio.id).toBe("1");
        expect(respuesta.body.data.refugio.nombre).toBe("Refugio Patitas Felices");
        expect(respuesta.body.data.refugio.localidad).toBe("Bahía Blanca");
        expect(respuesta.body.data.refugio.estado).toBe("activo");
    });

    it("Debe devolver un error 404 si el refugio no existe", async () =>{
        const respuesta = await request(app).get("/api/v1/refugios/999")

        expect(respuesta.status).toBe(404);

        expect(respuesta.body.msg).toBe("Refugio no encontrado");
        expect(respuesta.body.code).toBe(404);
        expect(respuesta.body.data).toBeNull();
    });
    
    it("Debe filtrar los refugios por nombre correctamente", async () => {
        const respuesta = await request(app)
            .get("/api/v1/refugios")
            .query({ nombre: "Patitas" });

        expect(respuesta.status).toBe(200);
        expect(respuesta.body.data.refugios).toHaveLength(1);
        expect(respuesta.body.data.refugios[0].nombre).toBe("Refugio Patitas Felices");
    });

    it("Debe filtrar los refugios por localidad correctamente", async () => {
        const respuesta = await request(app)
            .get("/api/v1/refugios")
            .query({ localidad: "Bahía Blanca" });

        expect(respuesta.status).toBe(200);
        expect(respuesta.body.data.refugios).toHaveLength(3);
        expect(
            respuesta.body.data.refugios.every(
                (refugio: Refugio) => refugio.localidad === "Bahía Blanca"
            )
        ).toBe(true);
    });

    it("Debe devolver un listado vacío si no hay coincidencias", async () => {
        const respuesta = await request(app)
            .get("/api/v1/refugios")
            .query({ nombre: "Inexistente" });

        expect(respuesta.status).toBe(200);
        expect(respuesta.body.data.refugios).toHaveLength(0);
        expect(respuesta.body.data.pagination.total).toBe(0);
        expect(respuesta.body.data.pagination.totalPages).toBe(0);
    });

    it("Debe paginar los refugios correctamente", async () => {
        const respuesta = await request(app)
            .get("/api/v1/refugios")
            .query({ page: 1, limit: 2 });

        expect(respuesta.status).toBe(200);
        expect(respuesta.body.data.refugios).toHaveLength(2);
        expect(respuesta.body.data.pagination.page).toBe(1);
        expect(respuesta.body.data.pagination.limit).toBe(2);
        expect(respuesta.body.data.pagination.total).toBe(5);
        expect(respuesta.body.data.pagination.totalPages).toBe(3);
    });

    it("Debe ordenar los refugios por nombre de forma ascendente", async () => {
        const respuesta = await request(app)
            .get("/api/v1/refugios")
            .query({ sortBy: "nombre", order: "asc" });

        expect(respuesta.status).toBe(200);
        expect(respuesta.body.data.refugios).toHaveLength(5);
        const nombres = respuesta.body.data.refugios.map(
            (refugio: Refugio) => refugio.nombre
        );
        expect(nombres).toEqual([
            "Amigos de Cuatro Patas",
            "Huellitas del Sur",
            "Refugio Esperanza Animal",
            "Refugio Nueva Oportunidad",
            "Refugio Patitas Felices"
        ]);
    });

    it("Debe ordenar los refugios por nombre de forma descendente", async () => {
        const respuesta = await request(app)
            .get("/api/v1/refugios")
            .query({ sortBy: "nombre", order: "desc" });

        expect(respuesta.status).toBe(200);
        expect(respuesta.body.data.refugios).toHaveLength(5);
        const nombres = respuesta.body.data.refugios.map(
            (refugio: Refugio) => refugio.nombre
        );
        expect(nombres).toEqual([
            "Refugio Patitas Felices",
            "Refugio Nueva Oportunidad",
            "Refugio Esperanza Animal",
            "Huellitas del Sur",
            "Amigos de Cuatro Patas"           
        ]);
    });

    it("Debe devolver un error 400 si la paginación es inválida", async () => {
        const respuesta = await request(app)
            .get("/api/v1/refugios")
            .query({ page: 0, limit: 2 });    

        expect(respuesta.status).toBe(400);
        expect(respuesta.body.msg).toBe("page y limit deben ser números enteros positivos");
        expect(respuesta.body.code).toBe(400);
        expect(respuesta.body.data).toBeNull();
    });

    it("Debe devolver un error 400 si el ordenamiento es inválido", async () => {
        const respuesta = await request(app)
            .get("/api/v1/refugios")
            .query({ sortBy: "telefono", order: "asc" });

        expect(respuesta.status).toBe(400);
        expect(respuesta.body.msg).toBe("Parámetros de ordenamiento inválidos");
        expect(respuesta.body.code).toBe(400);
        expect(respuesta.body.data).toBeNull();
    });

    it("Debe crear un refugio correctamente", async () => {
        const nuevoRefugio = {
            nombre: "Refugio de Prueba",
            direccion: "Sarmiento 500",
            localidad: "Bahía Blanca",
            telefono: "2914556677",
            descripcion: "Refugio creado durante las pruebas",
            estado: "activo"
        };

        const respuesta = await request(app)
            .post("/api/v1/refugios")
            .send(nuevoRefugio);

        expect(respuesta.status).toBe(201);
        expect(respuesta.body.msg).toBe("Refugio creado correctamente");
        expect(respuesta.body.code).toBe(201);
        expect(respuesta.body.data.refugio.id).toBe("6");
        expect(respuesta.body.data.refugio.nombre).toBe("Refugio de Prueba");
        expect(respuesta.body.data.refugio.estado).toBe("activo");
        expect(refugiosMock).toHaveLength(6);
    });

    it("Debe devolver un error 400 si los datos del refugio son inválidos", async () => {
        const nuevoRefugio = {
            nombre: "Refugio de Prueba"
        };
        const respuesta = await request(app)
            .post("/api/v1/refugios")
            .send(nuevoRefugio);

        expect(respuesta.status).toBe(400);
        expect(respuesta.body.msg).toBe("Datos del refugio inválidos o incompletos");
        expect(respuesta.body.code).toBe(400);
        expect(respuesta.body.data).toBeNull();
        expect(refugiosMock).toHaveLength(5);
    });

    it("Debe actualizar un refugio correctamente", async () => {
        const refugioActualizado = {
            nombre: "Refugio Patitas Renovado",
            direccion: "Sarmiento 500",
            localidad: "Bahía Blanca",
            telefono: "2914556677",
            descripcion: "Descripción actualizada",
            estado: "inactivo"
        };

        const respuesta = await request(app)
            .put("/api/v1/refugios/1")
            .send(refugioActualizado);

        expect(respuesta.status).toBe(200);
        expect(respuesta.body.msg).toBe("Refugio actualizado correctamente");
        expect(respuesta.body.code).toBe(200);
        expect(respuesta.body.data.refugio.id).toBe("1");
        expect(respuesta.body.data.refugio.nombre).toBe("Refugio Patitas Renovado");
        expect(respuesta.body.data.refugio.estado).toBe("inactivo");
        expect(refugiosMock).toHaveLength(5);
        expect(refugiosMock[0].nombre).toBe("Refugio Patitas Renovado");
    });

    it("Debe devolver un error 400 si los datos de actualización son inválidos", async () => {
        const refugioActualizado = {
            nombre: "Refugio Patitas Renovado"
        };

        const respuesta = await request(app)
            .put("/api/v1/refugios/1")
            .send(refugioActualizado);

        expect(respuesta.status).toBe(400);
        expect(respuesta.body.msg).toBe("Datos del refugio inválidos o incompletos");
        expect(respuesta.body.code).toBe(400);
        expect(respuesta.body.data).toBeNull();
        expect(refugiosMock).toHaveLength(5);
        expect(refugiosMock[0].nombre).toBe("Refugio Patitas Felices");
    });

    it("Debe devolver un error 404 si el refugio a actualizar no existe", async () => {
        const nuevoRefugio = {
            nombre: "Refugio de Prueba",
            direccion: "Sarmiento 500",
            localidad: "Bahía Blanca",
            telefono: "2914556677",
            descripcion: "Refugio creado durante las pruebas",
            estado: "activo"
        };

        const respuesta = await request(app)
            .put("/api/v1/refugios/999")
            .send(nuevoRefugio);

        expect(respuesta.status).toBe(404);
        expect(respuesta.body.msg).toBe("Refugio no encontrado");
        expect(respuesta.body.code).toBe(404);
        expect(respuesta.body.data).toBeNull();
        expect(refugiosMock).toHaveLength(5);
    });

    it("Debe eliminar un refugio correctamente", async () => {
        const respuesta = await request(app)
            .delete("/api/v1/refugios/1");

        expect(respuesta.status).toBe(200);
        expect(respuesta.body.msg).toBe("Refugio eliminado correctamente");
        expect(respuesta.body.code).toBe(200);
        expect(respuesta.body.data).toBeNull();
        expect(refugiosMock).toHaveLength(4);
        expect(refugiosMock.some(refugio => refugio.id === "1")).toBe(false);
    });

    it("Debe devolver un error 404 si el refugio a eliminar no existe", async () => {
        const respuesta = await request(app)
            .delete("/api/v1/refugios/999");
    
        expect(respuesta.status).toBe(404);
        expect(respuesta.body.msg).toBe("Refugio no encontrado");
        expect(respuesta.body.code).toBe(404);
        expect(respuesta.body.data).toBeNull();
        expect(refugiosMock).toHaveLength(5);
    });
});