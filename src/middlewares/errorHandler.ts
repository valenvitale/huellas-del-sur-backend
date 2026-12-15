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

    const status = typeof err?.status === "number" &&
        Number.isInteger(err.status) &&
        err.status >= 400 &&
        err.status < 600
        ? err.status
        : 500;

    // Registrar únicamente información no sensible
    if (status >= 500) {
        console.error("Error interno del servidor", {
            status
        });
    }

    // Mensajes seguros para errores HTTP
    const mensajesSeguros: Record<number, string> = {
        400: "Solicitud inválida",
        401: "No autorizado",
        403: "Acceso denegado",
        404: "Recurso no encontrado",
        413: "Solicitud demasiado grande",
        429: "Demasiadas solicitudes"
    };

    res.status(status).json({
        msg: status >= 500
            ? "Error interno del servidor"
            : mensajesSeguros[status] ?? "Error en la solicitud",
        code: status,
        data: null
    });
};