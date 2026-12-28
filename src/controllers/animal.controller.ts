import type { Request, Response, NextFunction } from "express";
import { AnimalService } from "../services/animal.service";
import { AnimalError } from "../errors/animal.error";

export class AnimalController {
    constructor(
        private readonly service: AnimalService
    ) {}

    private manejarError(error: unknown, res: Response, next: NextFunction): void {
        if (error instanceof AnimalError) {
            const code = error.tipo === "VALIDACION" ? 400 : 404;
            res.status(code).json({ msg: error.message, code, data: null });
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
                msg: "Animales obtenidos correctamente",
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

            const animal = await this.service.obtenerPorId(id);

            res.status(200).json({
                msg: "Animal obtenido correctamente",
                code: 200,
                data: {
                    animal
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
            const animal = await this.service.crear(req.body);

            res.status(201).json({
                msg: "Animal creado correctamente",
                code: 201,
                data: {
                    animal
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

            const animal = await this.service.actualizar(
                id,
                req.body
            );

            res.status(200).json({
                msg: "Animal actualizado correctamente",
                code: 200,
                data: {
                    animal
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
                msg: "Animal eliminado correctamente",
                code: 200,
                data: null
            });
        } catch (error) {
            this.manejarError(error, res, next);
        }
    };
}
