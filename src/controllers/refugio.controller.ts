import type { Request, Response, NextFunction } from "express";
import { RefugioService } from "../services/refugio.service";
import { RefugioError } from "../errors/refugio.error";

export class RefugioController {
    constructor(
        private readonly service: RefugioService
    ) {}

    private manejarError(
        error: unknown,
        res: Response,
        next: NextFunction
    ): void {
        if (error instanceof RefugioError) {
            const code = error.tipo === "VALIDACION" ? 400 : 404;

            res.status(code).json({
                msg: error.message,
                code,
                data: null
            });

            return;
        }

        next(error);
    }

    listar = async (
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<void> => {
        try {
            const resultado = await this.service.listar(req.query);

            res.status(200).json({
                msg: "Refugios obtenidos correctamente",
                code: 200,
                data: resultado
            });
        } catch (error) {
            this.manejarError(error, res, next);
        }
    };

    obtenerPorId = async (
        req: Request<{ id: string }>,
        res: Response,
        next: NextFunction
    ): Promise<void> => {
        try {
            const { id } = req.params;

            const refugio = await this.service.obtenerPorId(id);

            res.status(200).json({
                msg: "Refugio obtenido correctamente",
                code: 200,
                data: {
                    refugio
                }
            });
        } catch (error) {
            this.manejarError(error, res, next);
        }
    };

    crear = async (
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<void> => {
        try {
            const refugio = await this.service.crear(req.body);

            res.status(201).json({
                msg: "Refugio creado correctamente",
                code: 201,
                data: {
                    refugio
                }
            });
        } catch (error) {
            this.manejarError(error, res, next);
        }
    };

    actualizar = async (
        req: Request<{ id: string }>,
        res: Response,
        next: NextFunction
    ): Promise<void> => {
        try {
            const { id } = req.params;

            const refugio = await this.service.actualizar(
                id,
                req.body
            );

            res.status(200).json({
                msg: "Refugio actualizado correctamente",
                code: 200,
                data: {
                    refugio
                }
            });
        } catch (error) {
            this.manejarError(error, res, next);
        }
    };

    eliminar = async (
        req: Request<{ id: string }>,
        res: Response,
        next: NextFunction
    ): Promise<void> => {
        try {
            const { id } = req.params;

            await this.service.eliminar(id);

            res.status(200).json({
                msg: "Refugio eliminado correctamente",
                code: 200,
                data: null
            });
        } catch (error) {
            this.manejarError(error, res, next);
        }
    };
}