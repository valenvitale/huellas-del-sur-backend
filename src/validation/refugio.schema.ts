import { z } from "zod";

// Validación de textos obligatorios
const textoObligatorio = z.string().refine(
    (valor) => valor.trim() !== ""
);

// Validación de parámetros de paginación
const enteroPositivo = z.string()
    .regex(/^[1-9]\d*$/)
    .transform(Number)
    .refine(Number.isSafeInteger);

// Esquema para crear un refugio
export const crearRefugioSchema = z.object({
    nombre: textoObligatorio,
    direccion: textoObligatorio,
    localidad: textoObligatorio,
    telefono: textoObligatorio,
    email: z.string().optional(),
    descripcion: textoObligatorio,
    estado: z.enum(["activo", "inactivo"])
});

// Esquema para actualizar un refugio
export const actualizarRefugioSchema = crearRefugioSchema;

// Esquema para filtros, paginación y ordenamiento
export const filtrosRefugioSchema = z.object({
    nombre: z.string().optional(),
    localidad: z.string().optional(),
    page: enteroPositivo.prefault("1"),
    limit: enteroPositivo.prefault("10"),
    sortBy: z.enum(["nombre", "localidad"]).default("nombre"),
    order: z.enum(["asc", "desc"]).default("asc")
});