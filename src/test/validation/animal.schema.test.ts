import { describe, expect, it } from "vitest";
import {
    actualizarAnimalSchema,
    crearAnimalSchema,
    filtrosAnimalSchema
} from "../../validation/animal.schema";
import { nuevoAnimal } from "../fixtures/animales";

describe("Esquemas Zod de Animales", () => {
    it("Conserva textos y opcionales válidos para que el servicio los normalice", () => {
        const datos = {
            ...nuevoAnimal,
            especie: " Conejo ",
            refugioId: " 1 ",
            edad: 0.5,
            raza: " ",
            imagenUrl: "",
            vacunado: false
        };
        expect(crearAnimalSchema.parse({ ...datos, id: "99", extra: true })).toStrictEqual(datos);
        expect(actualizarAnimalSchema.parse(datos)).toStrictEqual(datos);
    });

    it("Acepta cero y permite omitir opcionales en alta y edición", () => {
        const datos = { ...nuevoAnimal, edad: 0 };
        expect(crearAnimalSchema.parse(datos)).toStrictEqual(datos);
        expect(actualizarAnimalSchema.parse(datos)).toStrictEqual(datos);
    });

    it.each([
        { nombre: " \t " },
        { edad: Infinity },
        { edad: "2" },
        { vacunado: "false" },
        { comportamiento: null }
    ])("Rechaza el cuerpo con campos inválidos %o", cambios => {
        const datos = { ...nuevoAnimal, ...cambios };
        expect(crearAnimalSchema.safeParse(datos).success).toBe(false);
        expect(actualizarAnimalSchema.safeParse(datos).success).toBe(false);
    });

    it("Exige todos los campos requeridos en la edición", () => {
        expect(actualizarAnimalSchema.safeParse({ nombre: "Luna" }).success).toBe(false);
    });

    it("Aplica los valores por defecto del listado", () => {
        expect(filtrosAnimalSchema.parse({})).toStrictEqual({
            page: 1, limit: 10, sortBy: "nombre", order: "asc"
        });
    });

    it("Convierte solo la paginación y conserva los filtros tal como se recibieron", () => {
        const filtros = {
            nombre: "", especie: " PERRO ", tamanio: "mediano", estado: "disponible",
            sexo: "hembra", refugioId: " 1 ", localidad: " Bahía Blanca ",
            sortBy: "fechaCreacion", order: "desc"
        };
        expect(filtrosAnimalSchema.parse({ ...filtros, page: "9007199254740991", limit: "100" }))
            .toStrictEqual({ ...filtros, page: Number.MAX_SAFE_INTEGER, limit: 100 });
    });

    it.each([
        { page: "9007199254740992" },
        { page: "01" },
        { limit: " 1" },
        { limit: "101" },
        { limit: 10 },
        { sexo: ["macho", "hembra"] },
        { estado: "" },
        { sortBy: "localidad" }
    ])("Rechaza parámetros inválidos del listado %j", parametros => {
        expect(filtrosAnimalSchema.safeParse(parametros).success).toBe(false);
    });
});
