import { beforeEach, describe, expect, it } from "vitest";
import { RefugioMockRepository } from "../../repositories/refugio.mock.repository";
import type { Refugio } from "../../types/Refugio";
import {
    refugio1,
    refugio2,
    nuevoRefugio
} from "../fixtures/refugios";

describe("RefugioMockRepository", () => {
    let repository: RefugioMockRepository;
    let refugios: Refugio[];

    beforeEach(() => {
        refugios = [
            { ...refugio1 },
            { ...refugio2 }
        ];

        repository = new RefugioMockRepository(refugios);
    });

    it("Debe devolver todos los refugios", async () => {
        const resultado = await repository.listar();

        expect(resultado).toEqual([refugio1, refugio2]);
        expect(resultado).toHaveLength(2);
    });

    it("Debe devolver un arreglo vacío cuando no existen refugios", async () => {
        const repositoryVacio = new RefugioMockRepository([]);

        const resultado = await repositoryVacio.listar();

        expect(resultado).toEqual([]);
    });

    it("Debe devolver una copia del arreglo de refugios", async () => {
        const resultado = await repository.listar();

        expect(resultado).not.toBe(refugios);

        resultado.pop();

        expect(refugios).toHaveLength(2);
    });

    it("Debe obtener un refugio por ID", async () => {
        const resultado = await repository.obtenerPorId("1");

        expect(resultado).toEqual(refugio1);
    });

    it("Debe devolver undefined cuando el refugio no existe", async () => {
        const resultado = await repository.obtenerPorId("999");

        expect(resultado).toBeUndefined();
    });

    it("Debe crear un refugio correctamente", async () => {
        const resultado = await repository.crear(nuevoRefugio);

        expect(resultado).toEqual({
            id: "3",
            ...nuevoRefugio
        });

        expect(refugios).toHaveLength(3);
        expect(refugios).toContainEqual(resultado);
    });

    it("Debe generar el ID 1 cuando no existen refugios", async () => {
        const repositoryVacio = new RefugioMockRepository([]);

        const resultado = await repositoryVacio.crear(nuevoRefugio);

        expect(resultado.id).toBe("1");
    });

    it("Debe generar un ID superior al mayor ID existente", async () => {
        const repositoryPersonalizado = new RefugioMockRepository([
            { ...refugio1, id: "3" },
            { ...refugio2, id: "8" }
        ]);

        const resultado = await repositoryPersonalizado.crear(
            nuevoRefugio
        );

        expect(resultado.id).toBe("9");
    });

    it("Debe actualizar un refugio existente correctamente", async () => {
        const datosActualizados = {
            ...nuevoRefugio,
            nombre: "Refugio actualizado"
        };

        const resultado = await repository.actualizar(
            "1",
            datosActualizados
        );

        expect(resultado).toEqual({
            id: "1",
            ...datosActualizados
        });

        expect(refugios[0]).toEqual(resultado);
        expect(refugios).toHaveLength(2);
    });

    it("Debe eliminar el email anterior si no se proporciona al actualizar", async () => {
        const datosSinEmail = {
            nombre: nuevoRefugio.nombre,
            direccion: nuevoRefugio.direccion,
            localidad: nuevoRefugio.localidad,
            telefono: nuevoRefugio.telefono,
            descripcion: nuevoRefugio.descripcion,
            estado: nuevoRefugio.estado
        };

        const resultado = await repository.actualizar(
            "1",
            datosSinEmail
        );

        expect(resultado).toBeDefined();
        expect(resultado?.email).toBeUndefined();
    });

    it("Debe devolver undefined al actualizar un refugio inexistente", async () => {
        const resultado = await repository.actualizar(
            "999",
            nuevoRefugio
        );

        expect(resultado).toBeUndefined();
        expect(refugios).toEqual([refugio1, refugio2]);
    });

    it("Debe eliminar un refugio existente correctamente", async () => {
        const resultado = await repository.eliminar("1");

        expect(resultado).toBe(true);
        expect(refugios).toHaveLength(1);
        expect(refugios).not.toContainEqual(refugio1);
        expect(refugios).toContainEqual(refugio2);
    });

    it("Debe devolver false al eliminar un refugio inexistente", async () => {
        const resultado = await repository.eliminar("999");

        expect(resultado).toBe(false);
        expect(refugios).toEqual([refugio1, refugio2]);
    });
});