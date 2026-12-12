import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Request, Response, NextFunction } from "express";
import { RefugioController } from "../../controllers/refugio.controller";
import { RefugioService } from "../../services/refugio.service";
import { RefugioError } from "../../errors/refugio.error";
import type { IRefugioRepository } from "../../interfaces/refugio.repository.interface";
import {
    refugio1,
    refugio2,
    nuevoRefugio
} from "../fixtures/refugios";

describe("RefugioController", () => {
    let service: RefugioService;
    let controller: RefugioController;
    let req: Request<{ id: string }>;
    let res: Response;
    let next: NextFunction;

    beforeEach(() => {
        const repository: IRefugioRepository = {
            listar: vi.fn(),
            obtenerPorId: vi.fn(),
            crear: vi.fn(),
            actualizar: vi.fn(),
            eliminar: vi.fn()
        };

        service = new RefugioService(repository);

        vi.spyOn(service, "listar");
        vi.spyOn(service, "obtenerPorId");
        vi.spyOn(service, "crear");
        vi.spyOn(service, "actualizar");
        vi.spyOn(service, "eliminar");

        controller = new RefugioController(service);

        req = {
            params: { id: "1" },
            query: {},
            body: {}
        } as Request<{ id: string }>;

        res = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn().mockReturnThis()
        } as unknown as Response;

        next = vi.fn();
    });

    describe("listar", () => {
        it("Debe devolver el listado de refugios con estado 200", async () => {
            const resultado = {
                refugios: [refugio1, refugio2],
                pagination: {
                    page: 1,
                    limit: 10,
                    total: 2,
                    totalPages: 1
                }
            };

            vi.mocked(service.listar).mockResolvedValue(resultado);

            await controller.listar(req, res, next);

            expect(service.listar).toHaveBeenCalledWith(req.query);
            expect(res.status).toHaveBeenCalledWith(200);

            expect(res.json).toHaveBeenCalledWith({
                msg: "Refugios obtenidos correctamente",
                code: 200,
                data: resultado
            });

            expect(next).not.toHaveBeenCalled();
        });

        it("Debe enviar los parámetros de búsqueda al servicio", async () => {
            req.query = {
                nombre: "Patitas",
                localidad: "Bahía Blanca",
                page: "1",
                limit: "2",
                sortBy: "nombre",
                order: "asc"
            };

            vi.mocked(service.listar).mockResolvedValue({
                refugios: [refugio1],
                pagination: {
                    page: 1,
                    limit: 2,
                    total: 1,
                    totalPages: 1
                }
            });

            await controller.listar(req, res, next);

            expect(service.listar).toHaveBeenCalledWith(req.query);
            expect(res.status).toHaveBeenCalledWith(200);
        });

        it("Debe devolver estado 400 cuando los parámetros son inválidos", async () => {
            vi.mocked(service.listar).mockRejectedValue(
                new RefugioError(
                    "Parámetros de búsqueda inválidos",
                    "VALIDACION"
                )
            );

            await controller.listar(req, res, next);

            expect(res.status).toHaveBeenCalledWith(400);

            expect(res.json).toHaveBeenCalledWith({
                msg: "Parámetros de búsqueda inválidos",
                code: 400,
                data: null
            });

            expect(next).not.toHaveBeenCalled();
        });

        it("Debe delegar los errores inesperados al middleware", async () => {
            const error = new Error("Error inesperado");

            vi.mocked(service.listar).mockRejectedValue(error);

            await controller.listar(req, res, next);

            expect(next).toHaveBeenCalledWith(error);
            expect(res.status).not.toHaveBeenCalled();
            expect(res.json).not.toHaveBeenCalled();
        });
    });

    describe("obtenerPorId", () => {
        it("Debe devolver un refugio existente con estado 200", async () => {
            vi.mocked(service.obtenerPorId).mockResolvedValue(
                refugio1
            );

            await controller.obtenerPorId(req, res, next);

            expect(service.obtenerPorId).toHaveBeenCalledWith("1");
            expect(res.status).toHaveBeenCalledWith(200);

            expect(res.json).toHaveBeenCalledWith({
                msg: "Refugio obtenido correctamente",
                code: 200,
                data: {
                    refugio: refugio1
                }
            });
        });

        it("Debe devolver estado 404 cuando el refugio no existe", async () => {
            req.params.id = "999";

            vi.mocked(service.obtenerPorId).mockRejectedValue(
                new RefugioError(
                    "Refugio no encontrado",
                    "NO_ENCONTRADO"
                )
            );

            await controller.obtenerPorId(req, res, next);

            expect(service.obtenerPorId).toHaveBeenCalledWith("999");
            expect(res.status).toHaveBeenCalledWith(404);

            expect(res.json).toHaveBeenCalledWith({
                msg: "Refugio no encontrado",
                code: 404,
                data: null
            });

            expect(next).not.toHaveBeenCalled();
        });

        it("Debe delegar los errores inesperados al middleware", async () => {
            const error = new Error("Error al obtener el refugio");

            vi.mocked(service.obtenerPorId).mockRejectedValue(error);

            await controller.obtenerPorId(req, res, next);

            expect(next).toHaveBeenCalledWith(error);
            expect(res.status).not.toHaveBeenCalled();
            expect(res.json).not.toHaveBeenCalled();
        });
    });

    describe("crear", () => {
        it("Debe crear un refugio y devolver estado 201", async () => {
            req.body = nuevoRefugio;

            const refugioCreado = {
                id: "3",
                ...nuevoRefugio
            };

            vi.mocked(service.crear).mockResolvedValue(
                refugioCreado
            );

            await controller.crear(req, res, next);

            expect(service.crear).toHaveBeenCalledWith(nuevoRefugio);
            expect(res.status).toHaveBeenCalledWith(201);

            expect(res.json).toHaveBeenCalledWith({
                msg: "Refugio creado correctamente",
                code: 201,
                data: {
                    refugio: refugioCreado
                }
            });
        });

        it("Debe devolver estado 400 cuando los datos son inválidos", async () => {
            req.body = {};

            vi.mocked(service.crear).mockRejectedValue(
                new RefugioError(
                    "Datos del refugio inválidos o incompletos",
                    "VALIDACION"
                )
            );

            await controller.crear(req, res, next);

            expect(res.status).toHaveBeenCalledWith(400);

            expect(res.json).toHaveBeenCalledWith({
                msg: "Datos del refugio inválidos o incompletos",
                code: 400,
                data: null
            });

            expect(next).not.toHaveBeenCalled();
        });

        it("Debe delegar los errores inesperados al middleware", async () => {
            const error = new Error("Error al crear el refugio");

            vi.mocked(service.crear).mockRejectedValue(error);

            await controller.crear(req, res, next);

            expect(next).toHaveBeenCalledWith(error);
            expect(res.status).not.toHaveBeenCalled();
            expect(res.json).not.toHaveBeenCalled();
        });
    });

    describe("actualizar", () => {
        it("Debe actualizar un refugio y devolver estado 200", async () => {
            req.body = nuevoRefugio;

            const refugioActualizado = {
                id: "1",
                ...nuevoRefugio
            };

            vi.mocked(service.actualizar).mockResolvedValue(
                refugioActualizado
            );

            await controller.actualizar(req, res, next);

            expect(service.actualizar).toHaveBeenCalledWith(
                "1",
                nuevoRefugio
            );

            expect(res.status).toHaveBeenCalledWith(200);

            expect(res.json).toHaveBeenCalledWith({
                msg: "Refugio actualizado correctamente",
                code: 200,
                data: {
                    refugio: refugioActualizado
                }
            });
        });

        it("Debe devolver estado 404 cuando el refugio no existe", async () => {
            req.params.id = "999";
            req.body = nuevoRefugio;

            vi.mocked(service.actualizar).mockRejectedValue(
                new RefugioError(
                    "Refugio no encontrado",
                    "NO_ENCONTRADO"
                )
            );

            await controller.actualizar(req, res, next);

            expect(res.status).toHaveBeenCalledWith(404);

            expect(res.json).toHaveBeenCalledWith({
                msg: "Refugio no encontrado",
                code: 404,
                data: null
            });

            expect(next).not.toHaveBeenCalled();
        });

        it("Debe devolver estado 400 cuando los datos son inválidos", async () => {
            req.body = {};

            vi.mocked(service.actualizar).mockRejectedValue(
                new RefugioError(
                    "Datos del refugio inválidos o incompletos",
                    "VALIDACION"
                )
            );

            await controller.actualizar(req, res, next);

            expect(res.status).toHaveBeenCalledWith(400);

            expect(res.json).toHaveBeenCalledWith({
                msg: "Datos del refugio inválidos o incompletos",
                code: 400,
                data: null
            });

            expect(next).not.toHaveBeenCalled();
        });

        it("Debe delegar los errores inesperados al middleware", async () => {
            const error = new Error("Error al actualizar el refugio");

            vi.mocked(service.actualizar).mockRejectedValue(error);

            await controller.actualizar(req, res, next);

            expect(next).toHaveBeenCalledWith(error);
            expect(res.status).not.toHaveBeenCalled();
            expect(res.json).not.toHaveBeenCalled();
        });
    });

    describe("eliminar", () => {
        it("Debe eliminar un refugio y devolver estado 200", async () => {
            vi.mocked(service.eliminar).mockResolvedValue(undefined);

            await controller.eliminar(req, res, next);

            expect(service.eliminar).toHaveBeenCalledWith("1");
            expect(res.status).toHaveBeenCalledWith(200);

            expect(res.json).toHaveBeenCalledWith({
                msg: "Refugio eliminado correctamente",
                code: 200,
                data: null
            });
        });

        it("Debe devolver estado 404 cuando el refugio no existe", async () => {
            req.params.id = "999";

            vi.mocked(service.eliminar).mockRejectedValue(
                new RefugioError(
                    "Refugio no encontrado",
                    "NO_ENCONTRADO"
                )
            );

            await controller.eliminar(req, res, next);

            expect(service.eliminar).toHaveBeenCalledWith("999");
            expect(res.status).toHaveBeenCalledWith(404);

            expect(res.json).toHaveBeenCalledWith({
                msg: "Refugio no encontrado",
                code: 404,
                data: null
            });

            expect(next).not.toHaveBeenCalled();
        });

        it("Debe delegar los errores inesperados al middleware", async () => {
            const error = new Error("Error al eliminar el refugio");

            vi.mocked(service.eliminar).mockRejectedValue(error);

            await controller.eliminar(req, res, next);

            expect(next).toHaveBeenCalledWith(error);
            expect(res.status).not.toHaveBeenCalled();
            expect(res.json).not.toHaveBeenCalled();
        });
    });
});