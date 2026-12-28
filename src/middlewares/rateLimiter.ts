import { rateLimit } from "express-rate-limit";

// Configuración común de los límites de solicitudes
const configuracionBase = {
    windowMs: 60 * 1000,
    standardHeaders: "draft-8" as const,
    legacyHeaders: false,
    message: {
        msg: "Demasiadas solicitudes. Intente nuevamente más tarde",
        code: 429,
        data: null
    }
};

// Límite para endpoints de salud
export const crearHealthLimiter = () => rateLimit({
    ...configuracionBase,
    limit: 120
});

// Límite para operaciones de lectura
export const crearReadLimiter = () => rateLimit({
    ...configuracionBase,
    limit: 100,
    skip: (req) => !["GET", "HEAD"].includes(req.method)
});

// Límite para operaciones de escritura
export const crearWriteLimiter = () => rateLimit({
    ...configuracionBase,
    limit: 20,
    skip: (req) => !["POST", "PUT", "DELETE"].includes(req.method)
});