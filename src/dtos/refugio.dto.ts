import type { z } from "zod";
import type {
    crearRefugioSchema,
    actualizarRefugioSchema,
    filtrosRefugioSchema
} from "../validation/refugio.schema";

export type CrearRefugioDTO = z.infer<typeof crearRefugioSchema>;

export type ActualizarRefugioDTO = z.infer<typeof actualizarRefugioSchema>;

export type FiltrosRefugioDTO = z.infer<typeof filtrosRefugioSchema>;