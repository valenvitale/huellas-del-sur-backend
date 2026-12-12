import type { ErrorRequestHandler } from "express";
import { RefugioError } from "../errors/refugio.error";

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
    if (err instanceof RefugioError) {
        const status = err.tipo === "VALIDACION" ? 400 : 404;

        res.status(status).json({
            msg: err.message,
            code: status,
            data: null
        });

        return;
    }

    const status = typeof err.status === "number" &&
        err.status >= 400 &&
        err.status < 600
        ? err.status
        : 500;

    if (status >= 500) {
        console.error(err);
    }

    res.status(status).json({
        msg: status === 500 ? "Error interno del servidor" : err.message,
        code: status,
        data: null
    });
};