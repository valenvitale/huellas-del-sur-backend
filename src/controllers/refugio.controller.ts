import type { Request, Response, NextFunction } from "express";
import { RefugioService } from "../services/refugio.service";

export class RefugioController {
    constructor(
        private readonly service: RefugioService
    ) {}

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
            next(error);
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
            next(error);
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
            next(error);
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
            next(error);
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
            next(error);
        }
    };
}