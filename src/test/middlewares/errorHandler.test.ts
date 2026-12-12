import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Request, Response, NextFunction } from "express";
import { errorHandler } from "../../middlewares/errorHandler";
import { RefugioError } from "../../errors/refugio.error";

describe("errorHandler", () => {
    let req: Request;
    let res: Response;
    let next: NextFunction;

    beforeEach(() => {
        req = {} as Request;

        res = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn().mockReturnThis()
        } as unknown as Response;

        next = vi.fn();
    });

    it("Debe devolver estado 400 ante un error de validación", () => {
        const error = new RefugioError(
            "Datos del refugio inválidos o incompletos",
            "VALIDACION"
        );

        errorHandler(error, req, res, next);

        expect(res.status).toHaveBeenCalledWith(400);

        expect(res.json).toHaveBeenCalledWith({
            msg: "Datos del refugio inválidos o incompletos",
            code: 400,
            data: null
        });
    });

    it("Debe devolver estado 404 cuando el refugio no existe", () => {
        const error = new RefugioError(
            "Refugio no encontrado",
            "NO_ENCONTRADO"
        );

        errorHandler(error, req, res, next);

        expect(res.status).toHaveBeenCalledWith(404);

        expect(res.json).toHaveBeenCalledWith({
            msg: "Refugio no encontrado",
            code: 404,
            data: null
        });
    });

    it("Debe respetar el código HTTP de un error conocido", () => {
        const error = {
            status: 403,
            message: "Acceso denegado"
        };

        errorHandler(error, req, res, next);

        expect(res.status).toHaveBeenCalledWith(403);

        expect(res.json).toHaveBeenCalledWith({
            msg: "Acceso denegado",
            code: 403,
            data: null
        });
    });

    it("Debe devolver estado 500 ante un error inesperado", () => {
        const consoleSpy = vi.spyOn(console, "error")
            .mockImplementation(() => {});

        try {
            const error = new Error("Error inesperado");

            errorHandler(error, req, res, next);

            expect(res.status).toHaveBeenCalledWith(500);

            expect(res.json).toHaveBeenCalledWith({
                msg: "Error interno del servidor",
                code: 500,
                data: null
            });

            expect(consoleSpy).toHaveBeenCalledWith(error);
        } finally {
            consoleSpy.mockRestore();
        }
    });

    it("Debe devolver estado 500 si el código HTTP es inválido", () => {
        const consoleSpy = vi.spyOn(console, "error")
            .mockImplementation(() => {});

        try {
            const error = {
                status: 200,
                message: "Código inválido"
            };

            errorHandler(error, req, res, next);

            expect(res.status).toHaveBeenCalledWith(500);

            expect(res.json).toHaveBeenCalledWith({
                msg: "Error interno del servidor",
                code: 500,
                data: null
            });
        } finally {
            consoleSpy.mockRestore();
        }
    });

    it("No debe delegar nuevamente un error ya procesado", () => {
        const error = new RefugioError(
            "Refugio no encontrado",
            "NO_ENCONTRADO"
        );

        errorHandler(error, req, res, next);

        expect(next).not.toHaveBeenCalled();
        expect(res.status).toHaveBeenCalledTimes(1);
        expect(res.json).toHaveBeenCalledTimes(1);
    });
});