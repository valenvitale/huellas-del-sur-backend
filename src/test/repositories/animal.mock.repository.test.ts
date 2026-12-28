import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AnimalMockRepository } from "../../repositories/animal.mock.repository";
import type { Animal } from "../../types/Animal";
import { animal1, animal2, nuevoAnimal } from "../fixtures/animales";

describe("AnimalMockRepository", () => {
    let animales: Animal[];
    let repository: AnimalMockRepository;

    beforeEach(() => {
        animales = structuredClone([animal1, animal2]);
        repository = new AnimalMockRepository(animales);
    });

    afterEach(() => vi.useRealTimers());

    it("Lista una copia del arreglo sin copiar el almacenamiento", async () => {
        const resultado = await repository.listar();
        expect(resultado).toEqual([animal1, animal2]);
        expect(resultado).not.toBe(animales);
        resultado.pop();
        expect(animales).toHaveLength(2);
    });

    it("Lista un arreglo vacío", async () => {
        expect(await new AnimalMockRepository([]).listar()).toEqual([]);
    });

    it("Busca por ID string y devuelve undefined si no existe", async () => {
        expect(await repository.obtenerPorId("1")).toBe(animales[0]);
        expect(await repository.obtenerPorId("01")).toBeUndefined();
        expect(await repository.obtenerPorId("999")).toBeUndefined();
    });

    it("Crea con el máximo ID más uno y ambas fechas iguales", async () => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date("2026-12-28T10:00:00.000Z"));
        const resultado = await repository.crear(nuevoAnimal);
        expect(resultado).toEqual({
            ...nuevoAnimal,
            id: "9",
            fechaCreacion: "2026-12-28T10:00:00.000Z",
            fechaActualizacion: "2026-12-28T10:00:00.000Z"
        });
        expect(animales[2]).toBe(resultado);
    });

    it("Genera el ID 1 para un arreglo vacío", async () => {
        expect((await new AnimalMockRepository([]).crear(nuevoAnimal)).id).toBe("1");
    });

    it("Conserva la reutilización del mayor ID eliminado", async () => {
        await repository.eliminar("8");
        expect((await repository.crear(nuevoAnimal)).id).toBe("2");
    });

    it("Actualiza el objeto original, preserva ID y creación y borra opcionales omitidos", async () => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date("2026-12-28T11:00:00.000Z"));
        const original = animales[0];
        const resultado = await repository.actualizar("1", { ...nuevoAnimal, edad: 3 });
        expect(resultado).toBe(original);
        expect(resultado).toEqual({
            ...nuevoAnimal,
            edad: 3,
            id: "1",
            fechaCreacion: animal1.fechaCreacion,
            fechaActualizacion: "2026-12-28T11:00:00.000Z"
        });
        for (const campo of [
            "raza", "imagenUrl", "vacunado", "castrado", "desparasitado",
            "estadoSalud", "comportamiento", "compatibleConNinos",
            "compatibleConPerros", "compatibleConGatos"
        ] as const) {
            expect(resultado?.[campo]).toBeUndefined();
        }
        expect(animales).toHaveLength(2);
    });

    it("No modifica datos al actualizar un ID inexistente", async () => {
        expect(await repository.actualizar("999", nuevoAnimal)).toBeUndefined();
        expect(animales).toEqual([animal1, animal2]);
    });

    it("Elimina en el arreglo compartido y devuelve false si no existe", async () => {
        expect(await repository.eliminar("1")).toBe(true);
        expect(animales).toEqual([animal2]);
        expect(await repository.eliminar("999")).toBe(false);
        expect(animales).toEqual([animal2]);
    });
});
