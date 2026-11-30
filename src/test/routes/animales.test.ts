
import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import app from "../../app";
import type { Animal, AnimalCatalogo } from "../../types/Animal";
import { animalesMock } from "../../mocks/animales.mock";

const animalesOriginales = structuredClone(animalesMock);

describe("Animales API", () => {
    beforeEach(() => {
        animalesMock.splice(
            0,
            animalesMock.length,
            ...structuredClone(animalesOriginales)
        );
    });

    it("Debe devolver el listado de animales correctamente", async () => {
        const respuesta = await request(app).get("/api/v1/animales");

        expect(respuesta.status).toBe(200);
        expect(respuesta.body.msg).toBe("Animales obtenidos correctamente");
        expect(respuesta.body.code).toBe(200);
        expect(respuesta.body.data.animales).toHaveLength(10);
        expect(respuesta.body.data.pagination.total).toBe(12);
        expect(respuesta.body.data.pagination.totalPages).toBe(2);
    });

    it("Debe devolver un animal por ID correctamente", async () => {
        const respuesta = await request(app).get("/api/v1/animales/1");

        expect(respuesta.status).toBe(200);
        expect(respuesta.body.msg).toBe("Animal obtenido correctamente");
        expect(respuesta.body.code).toBe(200);
        expect(respuesta.body.data.animal.id).toBe("1");
        expect(respuesta.body.data.animal.nombre).toBe("Luna");
        expect(respuesta.body.data.animal.especie).toBe("perro");
        expect(respuesta.body.data.animal.edad).toBe(2);
        expect(respuesta.body.data.animal.estado).toBe("disponible");
        expect(respuesta.body.data.animal.refugio.id).toBe("1");
        expect(respuesta.body.data.animal.refugio.nombre).toBe("Refugio Patitas Felices");
    });

    it("Debe devolver un error 404 si el animal no existe", async () => {
        const respuesta = await request(app).get("/api/v1/animales/999");

        expect(respuesta.status).toBe(404);
        expect(respuesta.body.msg).toBe("Animal no encontrado");
        expect(respuesta.body.code).toBe(404);
        expect(respuesta.body.data).toBeNull();
    });

    it("Debe filtrar los animales por nombre correctamente", async () => {
        const respuesta = await request(app)
            .get("/api/v1/animales")
            .query({ nombre: "Luna" });

        expect(respuesta.status).toBe(200);
        expect(respuesta.body.data.animales).toHaveLength(1);
        expect(respuesta.body.data.animales[0].nombre).toBe("Luna");
    });

    it("Debe filtrar los animales por especie correctamente", async () => {
        const respuesta = await request(app)
            .get("/api/v1/animales")
            .query({ especie: "perro" });

        expect(respuesta.status).toBe(200);
        expect(respuesta.body.data.animales).toHaveLength(7);
        expect(
            respuesta.body.data.animales.every(
                (animal: Animal) => animal.especie === "perro"
            )
        ).toBe(true);
    });

    it("Debe filtrar los animales por tamaño correctamente", async () => {
        const respuesta = await request(app)
            .get("/api/v1/animales")
            .query({ tamanio: "pequeno" });

        expect(respuesta.status).toBe(200);
        expect(respuesta.body.data.animales).toHaveLength(4);
        expect(
            respuesta.body.data.animales.every(
                (animal: Animal) => animal.tamanio === "pequeno"
            )
        ).toBe(true);
    });

    it("Debe filtrar los animales por estado correctamente", async () => {
        const respuesta = await request(app)
            .get("/api/v1/animales")
            .query({ estado: "disponible" });

        expect(respuesta.status).toBe(200);
        expect(respuesta.body.data.animales).toHaveLength(8);
        expect(
            respuesta.body.data.animales.every(
                (animal: Animal) => animal.estado === "disponible"
            )
        ).toBe(true);
    });

    it("Debe filtrar los animales por sexo correctamente", async () => {
        const respuesta = await request(app)
            .get("/api/v1/animales")
            .query({ sexo: "hembra" });

        expect(respuesta.status).toBe(200);
        expect(respuesta.body.data.animales).toHaveLength(5);
        expect(
            respuesta.body.data.animales.every(
                (animal: Animal) => animal.sexo === "hembra"
            )
        ).toBe(true);
    });

    it("Debe filtrar los animales por refugio correctamente", async () => {
        const respuesta = await request(app)
            .get("/api/v1/animales")
            .query({ refugioId: "1" });

        expect(respuesta.status).toBe(200);
        expect(respuesta.body.data.animales).toHaveLength(3);
        expect(
            respuesta.body.data.animales.every(
                (animal: Animal) => animal.refugioId === "1"
            )
        ).toBe(true);
    });

    it("Debe filtrar los animales por localidad correctamente", async () => {
        const respuesta = await request(app)
            .get("/api/v1/animales")
            .query({ localidad: "Bahía Blanca" });

        expect(respuesta.status).toBe(200);
        expect(respuesta.body.data.animales).toHaveLength(6);
        expect(
            respuesta.body.data.animales.every(
                (animal: AnimalCatalogo) =>
                    animal.refugio?.localidad === "Bahía Blanca"
            )
        ).toBe(true);
    });

    it("Debe devolver un listado vacío si no hay coincidencias", async () => {
        const respuesta = await request(app)
            .get("/api/v1/animales")
            .query({ nombre: "Inexistente" });

        expect(respuesta.status).toBe(200);
        expect(respuesta.body.data.animales).toHaveLength(0);
        expect(respuesta.body.data.pagination.total).toBe(0);
        expect(respuesta.body.data.pagination.totalPages).toBe(0);
    });

    it("Debe paginar los animales correctamente", async () => {
        const respuesta = await request(app)
            .get("/api/v1/animales")
            .query({ page: 2, limit: 5 });

        expect(respuesta.status).toBe(200);
        expect(respuesta.body.data.animales).toHaveLength(5);
        expect(respuesta.body.data.pagination.page).toBe(2);
        expect(respuesta.body.data.pagination.limit).toBe(5);
        expect(respuesta.body.data.pagination.total).toBe(12);
        expect(respuesta.body.data.pagination.totalPages).toBe(3);

        const nombres = respuesta.body.data.animales.map(
            (animal: Animal) => animal.nombre
        );

        expect(nombres).toEqual([
            "Mía",
            "Mora",
            "Nina",
            "Oliver",
            "Rocky"
        ]);
    });

    it("Debe ordenar los animales por nombre de forma ascendente", async () => {
        const respuesta = await request(app)
            .get("/api/v1/animales")
            .query({ sortBy: "nombre", order: "asc", limit: 12 });

        expect(respuesta.status).toBe(200);
        expect(respuesta.body.data.animales).toHaveLength(12);

        const nombres = respuesta.body.data.animales.map(
            (animal: Animal) => animal.nombre
        );

        expect(nombres).toEqual([
            "Alma",
            "Bruno",
            "Coco",
            "Luna",
            "Max",
            "Mía",
            "Mora",
            "Nina",
            "Oliver",
            "Rocky",
            "Simón",
            "Toby"
        ]);
    });

    it("Debe ordenar los animales por edad de forma descendente", async () => {
        const respuesta = await request(app)
            .get("/api/v1/animales")
            .query({ sortBy: "edad", order: "desc", limit: 12 });

        expect(respuesta.status).toBe(200);
        expect(respuesta.body.data.animales).toHaveLength(12);

        const edades = respuesta.body.data.animales.map(
            (animal: Animal) => animal.edad
        );

        expect(edades).toEqual([
            6, 5, 4, 4, 3, 3, 2, 2, 2, 1, 1, 1
        ]);
    });

    it("Debe ordenar los animales por fecha de creación correctamente", async () => {
        const respuesta = await request(app)
            .get("/api/v1/animales")
            .query({
                sortBy: "fechaCreacion",
                order: "asc",
                limit: 12
            });

        expect(respuesta.status).toBe(200);
        expect(respuesta.body.data.animales).toHaveLength(12);

        const ids = respuesta.body.data.animales.map(
            (animal: Animal) => animal.id
        );

        expect(ids).toEqual([
            "1", "2", "3", "4", "5", "6",
            "7", "8", "9", "10", "11", "12"
        ]);
    });

    it("Debe devolver un error 400 si el tamaño es inválido", async () => {
        const respuesta = await request(app)
            .get("/api/v1/animales")
            .query({ tamanio: "gigante" });

        expect(respuesta.status).toBe(400);
        expect(respuesta.body.msg).toBe("Tamaño inválido");
        expect(respuesta.body.code).toBe(400);
        expect(respuesta.body.data).toBeNull();
    });

    it("Debe devolver un error 400 si el estado es inválido", async () => {
        const respuesta = await request(app)
            .get("/api/v1/animales")
            .query({ estado: "inexistente" });

        expect(respuesta.status).toBe(400);
        expect(respuesta.body.msg).toBe("Estado inválido");
        expect(respuesta.body.code).toBe(400);
        expect(respuesta.body.data).toBeNull();
    });

    it("Debe devolver un error 400 si el sexo es inválido", async () => {
        const respuesta = await request(app)
            .get("/api/v1/animales")
            .query({ sexo: "invalido" });

        expect(respuesta.status).toBe(400);
        expect(respuesta.body.msg).toBe("Sexo inválido");
        expect(respuesta.body.code).toBe(400);
        expect(respuesta.body.data).toBeNull();
    });

    it("Debe devolver un error 400 si la paginación es inválida", async () => {
        const respuesta = await request(app)
            .get("/api/v1/animales")
            .query({ page: 0, limit: 5 });

        expect(respuesta.status).toBe(400);
        expect(respuesta.body.msg).toBe(
            "page debe ser un entero positivo y limit debe estar entre 1 y 100"
        );
        expect(respuesta.body.code).toBe(400);
        expect(respuesta.body.data).toBeNull();
    });

    it("Debe devolver un error 400 si el ordenamiento es inválido", async () => {
        const respuesta = await request(app)
            .get("/api/v1/animales")
            .query({ sortBy: "telefono", order: "asc" });

        expect(respuesta.status).toBe(400);
        expect(respuesta.body.msg).toBe("Parámetros de ordenamiento inválidos");
        expect(respuesta.body.code).toBe(400);
        expect(respuesta.body.data).toBeNull();
    });

    it("Debe crear un animal correctamente", async () => {
        const nuevoAnimal = {
            refugioId: "1",
            nombre: "Firulais",
            especie: "perro",
            edad: 2,
            sexo: "macho",
            tamanio: "mediano",
            descripcion: "Animal creado durante las pruebas",
            estado: "disponible"
        };

        const respuesta = await request(app)
            .post("/api/v1/animales")
            .send(nuevoAnimal);

        expect(respuesta.status).toBe(201);
        expect(respuesta.body.msg).toBe("Animal creado correctamente");
        expect(respuesta.body.code).toBe(201);
        expect(respuesta.body.data.animal.id).toBe("13");
        expect(respuesta.body.data.animal.nombre).toBe("Firulais");
        expect(respuesta.body.data.animal.especie).toBe("perro");
        expect(respuesta.body.data.animal.estado).toBe("disponible");
        expect(respuesta.body.data.animal.refugio.id).toBe("1");
        expect(refugiosAsociadosCorrectamente()).toBe(true);
        expect(animalesMock).toHaveLength(13);

        function refugiosAsociadosCorrectamente() {
            return animalesMock.some(
                animal =>
                    animal.id === "13" &&
                    animal.refugioId === "1"
            );
        }
    });

    it("Debe devolver un error 400 si faltan campos obligatorios", async () => {
        const nuevoAnimal = {
            nombre: "Firulais"
        };

        const respuesta = await request(app)
            .post("/api/v1/animales")
            .send(nuevoAnimal);

        expect(respuesta.status).toBe(400);
        expect(respuesta.body.msg).toBe(
            "Los campos obligatorios deben estar completos"
        );
        expect(respuesta.body.code).toBe(400);
        expect(respuesta.body.data).toBeNull();
        expect(animalesMock).toHaveLength(12);
    });

    it("Debe devolver un error 400 si la edad es inválida", async () => {
        const nuevoAnimal = {
            refugioId: "1",
            nombre: "Firulais",
            especie: "perro",
            edad: -1,
            sexo: "macho",
            tamanio: "mediano",
            descripcion: "Animal con edad inválida",
            estado: "disponible"
        };

        const respuesta = await request(app)
            .post("/api/v1/animales")
            .send(nuevoAnimal);

        expect(respuesta.status).toBe(400);
        expect(respuesta.body.msg).toBe(
            "La edad debe ser un número mayor o igual a cero"
        );
        expect(respuesta.body.code).toBe(400);
        expect(respuesta.body.data).toBeNull();
        expect(animalesMock).toHaveLength(12);
    });

    it("Debe devolver un error 400 si el refugio asociado no existe", async () => {
        const nuevoAnimal = {
            refugioId: "999",
            nombre: "Firulais",
            especie: "perro",
            edad: 2,
            sexo: "macho",
            tamanio: "mediano",
            descripcion: "Animal con refugio inexistente",
            estado: "disponible"
        };

        const respuesta = await request(app)
            .post("/api/v1/animales")
            .send(nuevoAnimal);

        expect(respuesta.status).toBe(400);
        expect(respuesta.body.msg).toBe("El refugio asociado no existe");
        expect(respuesta.body.code).toBe(400);
        expect(respuesta.body.data).toBeNull();
        expect(animalesMock).toHaveLength(12);
    });

    it("Debe actualizar un animal correctamente", async () => {
        const animalActualizado = {
            refugioId: "1",
            nombre: "Luna Actualizada",
            especie: "perro",
            edad: 3,
            sexo: "hembra",
            tamanio: "mediano",
            descripcion: "Descripción actualizada",
            estado: "en_proceso"
        };

        const respuesta = await request(app)
            .put("/api/v1/animales/1")
            .send(animalActualizado);

        expect(respuesta.status).toBe(200);
        expect(respuesta.body.msg).toBe("Animal actualizado correctamente");
        expect(respuesta.body.code).toBe(200);
        expect(respuesta.body.data.animal.id).toBe("1");
        expect(respuesta.body.data.animal.nombre).toBe("Luna Actualizada");
        expect(respuesta.body.data.animal.edad).toBe(3);
        expect(respuesta.body.data.animal.estado).toBe("en_proceso");
        expect(animalesMock).toHaveLength(12);
        expect(animalesMock[0].nombre).toBe("Luna Actualizada");
        expect(animalesMock[0].estado).toBe("en_proceso");
    });

    it("Debe devolver un error 400 si los datos de actualización son inválidos", async () => {
        const animalActualizado = {
            nombre: "Luna Actualizada"
        };

        const respuesta = await request(app)
            .put("/api/v1/animales/1")
            .send(animalActualizado);

        expect(respuesta.status).toBe(400);
        expect(respuesta.body.msg).toBe(
            "Los campos obligatorios deben estar completos"
        );
        expect(respuesta.body.code).toBe(400);
        expect(respuesta.body.data).toBeNull();
        expect(animalesMock).toHaveLength(12);
        expect(animalesMock[0].nombre).toBe("Luna");
    });

    it("Debe devolver un error 404 si el animal a actualizar no existe", async () => {
        const animalActualizado = {
            refugioId: "1",
            nombre: "Firulais",
            especie: "perro",
            edad: 2,
            sexo: "macho",
            tamanio: "mediano",
            descripcion: "Descripción de prueba",
            estado: "disponible"
        };

        const respuesta = await request(app)
            .put("/api/v1/animales/999")
            .send(animalActualizado);

        expect(respuesta.status).toBe(404);
        expect(respuesta.body.msg).toBe("Animal no encontrado");
        expect(respuesta.body.code).toBe(404);
        expect(respuesta.body.data).toBeNull();
        expect(animalesMock).toHaveLength(12);
    });

    it("Debe eliminar un animal correctamente", async () => {
        const respuesta = await request(app)
            .delete("/api/v1/animales/1");

        expect(respuesta.status).toBe(200);
        expect(respuesta.body.msg).toBe("Animal eliminado correctamente");
        expect(respuesta.body.code).toBe(200);
        expect(respuesta.body.data).toBeNull();
        expect(animalesMock).toHaveLength(11);
        expect(
            animalesMock.some(animal => animal.id === "1")
        ).toBe(false);
    });

    it("Debe devolver un error 404 si el animal a eliminar no existe", async () => {
        const respuesta = await request(app)
            .delete("/api/v1/animales/999");

        expect(respuesta.status).toBe(404);
        expect(respuesta.body.msg).toBe("Animal no encontrado");
        expect(respuesta.body.code).toBe(404);
        expect(respuesta.body.data).toBeNull();
        expect(animalesMock).toHaveLength(12);
    });
});