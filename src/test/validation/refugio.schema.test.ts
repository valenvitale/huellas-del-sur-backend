import { describe, expect, it } from "vitest";
import {
    crearRefugioSchema,
    actualizarRefugioSchema,
    filtrosRefugioSchema
} from "../../validation/refugio.schema";
import { nuevoRefugio } from "../fixtures/refugios";

describe("Esquemas de validación de refugios", () => {
    describe("crearRefugioSchema", () => {
        it("Debe aceptar los datos válidos de un refugio", () => {
            const resultado = crearRefugioSchema.safeParse(nuevoRefugio);

            expect(resultado.success).toBe(true);
        });

        it("Debe rechazar los datos incompletos", () => {
            const resultado = crearRefugioSchema.safeParse({
                nombre: "Refugio de prueba"
            });

            expect(resultado.success).toBe(false);
        });

        it("Debe rechazar un nombre vacío", () => {
            const resultado = crearRefugioSchema.safeParse({
                ...nuevoRefugio,
                nombre: ""
            });

            expect(resultado.success).toBe(false);
        });

        it("Debe rechazar un nombre compuesto solamente por espacios", () => {
            const resultado = crearRefugioSchema.safeParse({
                ...nuevoRefugio,
                nombre: "   "
            });

            expect(resultado.success).toBe(false);
        });

        it("Debe rechazar un estado inválido", () => {
            const resultado = crearRefugioSchema.safeParse({
                ...nuevoRefugio,
                estado: "pendiente"
            });

            expect(resultado.success).toBe(false);
        });

        it("Debe aceptar un refugio sin email", () => {
            const resultado = crearRefugioSchema.safeParse({
                ...nuevoRefugio,
                email: undefined
            });

            expect(resultado.success).toBe(true);
        });

        it("Debe rechazar un email que no sea texto", () => {
            const resultado = crearRefugioSchema.safeParse({
                ...nuevoRefugio,
                email: 123
            });

            expect(resultado.success).toBe(false);
        });

        it("Debe rechazar un teléfono que no sea texto", () => {
            const resultado = crearRefugioSchema.safeParse({
                ...nuevoRefugio,
                telefono: 2914556677
            });

            expect(resultado.success).toBe(false);
        });

        it("Debe rechazar un cuerpo nulo", () => {
            const resultado = crearRefugioSchema.safeParse(null);

            expect(resultado.success).toBe(false);
        });

        it("Debe descartar campos ajenos al esquema", () => {
            const resultado = crearRefugioSchema.parse({
                ...nuevoRefugio,
                id: "999",
                campoDesconocido: true
            });

            expect(resultado).not.toHaveProperty("id");
            expect(resultado).not.toHaveProperty("campoDesconocido");
        });
    });

    describe("actualizarRefugioSchema", () => {
        it("Debe aceptar los datos completos de actualización", () => {
            const resultado = actualizarRefugioSchema.safeParse({
                ...nuevoRefugio,
                estado: "inactivo"
            });

            expect(resultado.success).toBe(true);
        });

        it("Debe rechazar una actualización incompleta", () => {
            const resultado = actualizarRefugioSchema.safeParse({
                nombre: "Refugio actualizado"
            });

            expect(resultado.success).toBe(false);
        });

        it("Debe rechazar un estado inválido", () => {
            const resultado = actualizarRefugioSchema.safeParse({
                ...nuevoRefugio,
                estado: "eliminado"
            });

            expect(resultado.success).toBe(false);
        });
    });

    describe("filtrosRefugioSchema", () => {
        it("Debe aplicar los valores predeterminados", () => {
            const resultado = filtrosRefugioSchema.parse({});

            expect(resultado).toEqual({
                page: 1,
                limit: 10,
                sortBy: "nombre",
                order: "asc"
            });
        });

        it("Debe aceptar filtros de búsqueda válidos", () => {
            const resultado = filtrosRefugioSchema.parse({
                nombre: "Patitas",
                localidad: "Bahía Blanca"
            });

            expect(resultado.nombre).toBe("Patitas");
            expect(resultado.localidad).toBe("Bahía Blanca");
        });

        it("Debe convertir page y limit a números", () => {
            const resultado = filtrosRefugioSchema.parse({
                page: "2",
                limit: "5"
            });

            expect(resultado.page).toBe(2);
            expect(resultado.limit).toBe(5);
        });

        it.each([
            "0",
            "-1",
            "1.5",
            "abc",
            "",
            "01",
            "9007199254740992"
        ])("Debe rechazar una página inválida: %s", (page) => {
            const resultado = filtrosRefugioSchema.safeParse({
                page
            });

            expect(resultado.success).toBe(false);
        });

        it("Debe rechazar un límite inválido", () => {
            const resultado = filtrosRefugioSchema.safeParse({
                limit: "0"
            });

            expect(resultado.success).toBe(false);
        });

        it("Debe rechazar un campo de ordenamiento inválido", () => {
            const resultado = filtrosRefugioSchema.safeParse({
                sortBy: "telefono"
            });

            expect(resultado.success).toBe(false);
        });

        it("Debe rechazar una dirección de ordenamiento inválida", () => {
            const resultado = filtrosRefugioSchema.safeParse({
                order: "incorrecto"
            });

            expect(resultado.success).toBe(false);
        });

        it("Debe aceptar el ordenamiento por localidad descendente", () => {
            const resultado = filtrosRefugioSchema.parse({
                sortBy: "localidad",
                order: "desc"
            });

            expect(resultado.sortBy).toBe("localidad");
            expect(resultado.order).toBe("desc");
        });

        it("Debe rechazar un filtro de nombre que no sea texto", () => {
            const resultado = filtrosRefugioSchema.safeParse({
                nombre: 123
            });

            expect(resultado.success).toBe(false);
        });

        it("Debe rechazar parámetros de paginación repetidos", () => {
            const resultado = filtrosRefugioSchema.safeParse({
                page: ["1", "2"]
            });

            expect(resultado.success).toBe(false);
        });
    });
});