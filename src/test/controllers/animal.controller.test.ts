import { beforeEach, describe, expect, it, vi } from "vitest";
import type { NextFunction, Request, Response } from "express";
import { AnimalController } from "../../controllers/animal.controller";
import { AnimalService } from "../../services/animal.service";
import { AnimalError } from "../../errors/animal.error";
import { animal1, nuevoAnimal } from "../fixtures/animales";

describe("AnimalController", () => {
    let service: AnimalService;
    let controller: AnimalController;
    let req: Request<{ id: string }>;
    let res: Response;
    let next: NextFunction;
    const catalogo = { ...animal1, refugio: null };
    const listado = {
        animales: [catalogo],
        pagination: { page: 1, limit: 10, total: 1, totalPages: 1 }
    };
    const operaciones = ["listar", "obtenerPorId", "crear", "actualizar", "eliminar"] as const;

    beforeEach(() => {
        service = new AnimalService({
            listar: vi.fn(), obtenerPorId: vi.fn(), crear: vi.fn(), actualizar: vi.fn(), eliminar: vi.fn()
        }, { listar: vi.fn(), obtenerPorId: vi.fn() });
        vi.spyOn(service, "listar").mockResolvedValue(listado);
        vi.spyOn(service, "obtenerPorId").mockResolvedValue(catalogo);
        vi.spyOn(service, "crear").mockResolvedValue(catalogo);
        vi.spyOn(service, "actualizar").mockResolvedValue(catalogo);
        vi.spyOn(service, "eliminar").mockResolvedValue(undefined);
        controller = new AnimalController(service);
        req = {
            params: { id: "1" }, query: { localidad: "Bahía Blanca", page: "2" }, body: nuevoAnimal
        } as Request<{ id: string }>;
        res = { status: vi.fn().mockReturnThis(), json: vi.fn().mockReturnThis() } as unknown as Response;
        next = vi.fn();
    });

    it.each([
        ["listar", 200, "Animales obtenidos correctamente", listado],
        ["obtenerPorId", 200, "Animal obtenido correctamente", { animal: catalogo }],
        ["crear", 201, "Animal creado correctamente", { animal: catalogo }],
        ["actualizar", 200, "Animal actualizado correctamente", { animal: catalogo }],
        ["eliminar", 200, "Animal eliminado correctamente", null]
    ] as const)("%s conserva la respuesta HTTP", async (operacion, code, msg, data) => {
        await controller[operacion](req, res, next);
        expect(res.status).toHaveBeenCalledExactlyOnceWith(code);
        expect(res.json).toHaveBeenCalledExactlyOnceWith({ msg, code, data });
        expect(next).not.toHaveBeenCalled();
        const argumentos = operacion === "listar" ? [req.query]
            : operacion === "crear" ? [req.body]
                : operacion === "actualizar" ? ["1", req.body] : ["1"];
        expect(service[operacion]).toHaveBeenCalledExactlyOnceWith(...argumentos);
    });

    it.each(operaciones)("%s convierte únicamente los errores conocidos a 400/404", async operacion => {
        for (const [tipo, code, msg] of [
            ["VALIDACION", 400, "El refugio asociado no existe"],
            ["NO_ENCONTRADO", 404, "Animal no encontrado"]
        ] as const) {
            vi.clearAllMocks();
            vi.mocked(service[operacion]).mockRejectedValue(new AnimalError(msg, tipo));
            await controller[operacion](req, res, next);
            expect(res.status).toHaveBeenCalledExactlyOnceWith(code);
            expect(res.json).toHaveBeenCalledExactlyOnceWith({ msg, code, data: null });
            expect(next).not.toHaveBeenCalled();
        }
    });

    it.each(operaciones)("%s delega errores inesperados sin responder dos veces", async operacion => {
        const error = new Error("Error inesperado");
        vi.mocked(service[operacion]).mockRejectedValue(error);
        await controller[operacion](req, res, next);
        expect(next).toHaveBeenCalledExactlyOnceWith(error);
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });
});
