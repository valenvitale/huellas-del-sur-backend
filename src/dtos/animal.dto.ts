import type { z } from "zod";
import type {
    actualizarAnimalSchema,
    crearAnimalSchema,
    filtrosAnimalSchema
} from "../validation/animal.schema";

export type CrearAnimalDTO = z.infer<typeof crearAnimalSchema>;
export type ActualizarAnimalDTO = z.infer<typeof actualizarAnimalSchema>;
export type FiltrosAnimalDTO = z.infer<typeof filtrosAnimalSchema>;
