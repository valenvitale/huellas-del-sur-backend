import express from "express";
import cors from "cors";
import helmet from "helmet";
import { errorHandler } from "./middlewares/errorHandler";
import refugiosRoutes from "./routes/refugios.routes";
import animalesRoutes from "./routes/animales.routes";
import {
  crearHealthLimiter,
  crearReadLimiter,
  crearWriteLimiter
} from "./middlewares/rateLimiter";

export function crearApp() {
  const app = express();

  // Configuración del proxy inverso
  const trustProxyHops = Number(process.env.TRUST_PROXY_HOPS ?? "0");

  if (!Number.isSafeInteger(trustProxyHops) || trustProxyHops < 0) {
    throw new Error("Configuración de TRUST_PROXY_HOPS inválida");
  }

  app.set("trust proxy", trustProxyHops);

  // Configuración de CORS
  const corsOrigins = (
    process.env.CORS_ORIGIN || "http://localhost:5173"
  )
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  // Middlewares
  app.use(helmet());

  app.use(cors({
    origin: corsOrigins,
    methods: ["GET", "HEAD", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: false,
    maxAge: 600
  }));

  // Endpoint de salud de la API
  const healthHandler = (_req: express.Request, res: express.Response) => {
    res.status(200).json({
      msg: "OK",
      code: 200,
      data: {
        service: "Huellas del Sur API",
        status: "running"
      }
    });
  };

  const healthLimiter = crearHealthLimiter();

  app.get("/api/health", healthLimiter, healthHandler);
  app.get("/api/v1/health", healthLimiter, healthHandler);

  app.use(
    "/api/v1/refugios",
    crearReadLimiter(),
    crearWriteLimiter(),
    express.json(),
    refugiosRoutes
  );

  app.use(
    "/api/v1/animales",
    crearReadLimiter(),
    crearWriteLimiter(),
    express.json(),
    animalesRoutes
  );

  // Middleware para rutas inexistentes
  app.use((_req, res) => {
    res.status(404).json({
      msg: "Ruta no encontrada",
      code: 404,
      data: null
    });
  });

  // Middleware centralizado de errores
  app.use(errorHandler);

  return app;
}

export default crearApp();