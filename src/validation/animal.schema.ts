import { z } from "zod";

const textoObligatorio = z.string().refine(valor => valor.trim() !== "");
const enteroPositivo = z.string()
    .regex(/^[1-9]\d*$/)
    .transform(Number)
    .refine(Number.isSafeInteger);

const tamanioAnimal = z.enum(["pequeno", "mediano", "grande"]);
const estadoAnimal = z.enum(["disponible", "en_proceso", "adoptado"]);
const sexoAnimal = z.enum(["macho", "hembra"]);

export const crearAnimalSchema = z.object({
    nombre: textoObligatorio,
    especie: textoObligatorio,
    refugioId: textoObligatorio,
    descripcion: textoObligatorio,
    edad: z.number().min(0),
    sexo: sexoAnimal,
    tamanio: tamanioAnimal,
    estado: estadoAnimal,
    raza: z.string().optional(),
    imagenUrl: z.string().optional(),
    vacunado: z.boolean().optional(),
    castrado: z.boolean().optional(),
    desparasitado: z.boolean().optional(),
    compatibleConNinos: z.boolean().optional(),
    compatibleConPerros: z.boolean().optional(),
    compatibleConGatos: z.boolean().optional(),
    estadoSalud: z.string().optional(),
    comportamiento: z.string().optional()
});

export const actualizarAnimalSchema = crearAnimalSchema;

export const filtrosAnimalSchema = z.object({
    nombre: z.string().optional(),
    especie: z.string().optional(),
    // Distinguir filtros que no son texto de valores de texto fuera del catálogo.
    tamanio: z.string().pipe(tamanioAnimal).optional(),
    estado: z.string().pipe(estadoAnimal).optional(),
    sexo: z.string().pipe(sexoAnimal).optional(),
    refugioId: z.string().optional(),
    localidad: z.string().optional(),
    page: enteroPositivo.prefault("1"),
    limit: enteroPositivo.refine(valor => valor <= 100).prefault("10"),
    sortBy: z.enum(["nombre", "edad", "fechaCreacion"]).default("nombre"),
    order: z.enum(["asc", "desc"]).default("asc")
});
