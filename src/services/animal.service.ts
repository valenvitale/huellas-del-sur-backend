import type { Animal, AnimalCatalogo, AnimalInput, AnimalesPaginados } from "../types/Animal";
import type { IAnimalRepository } from "../interfaces/animal.repository.interface";
import type { IRefugioRepository } from "../interfaces/refugio.repository.interface";
import { AnimalError } from "../errors/animal.error";

import type { ActualizarAnimalDTO, CrearAnimalDTO, FiltrosAnimalDTO } from "../dtos/animal.dto";
import {
    actualizarAnimalSchema,
    crearAnimalSchema,
    filtrosAnimalSchema
} from "../validation/animal.schema";

// Las entradas se evalúan en el mismo orden que las validaciones originales.
const erroresCuerpo = [
    [["nombre", "especie", "refugioId", "descripcion"], "Los campos obligatorios deben estar completos"],
    [["edad"], "La edad debe ser un número mayor o igual a cero"],
    [["sexo"], "Sexo inválido"],
    [["tamanio"], "Tamaño inválido"],
    [["estado"], "Estado de adopción inválido"],
    [["raza"], "La raza debe ser una cadena de texto"],
    [["imagenUrl"], "La imagen debe ser una cadena de texto"],
    ...["vacunado", "castrado", "desparasitado", "compatibleConNinos", "compatibleConPerros", "compatibleConGatos"]
        .map(campo => [[campo], `El campo ${campo} debe ser un valor booleano`] as const),
    ...["estadoSalud", "comportamiento"]
        .map(campo => [[campo], `El campo ${campo} debe ser una cadena de texto`] as const)
] as const;

const filtrosBusqueda = ["nombre", "especie", "tamanio", "estado", "sexo", "refugioId", "localidad"];

export class AnimalService {
    constructor(
        private readonly repository: IAnimalRepository,
        private readonly refugios: Pick<IRefugioRepository, "listar" | "obtenerPorId">
    ) {}

    private async obtenerAnimalCatalogo(animal: Animal): Promise<AnimalCatalogo> {
        const refugio = await this.refugios.obtenerPorId(animal.refugioId);
        return {
            ...animal,
            refugio: refugio
                ? { id: refugio.id, nombre: refugio.nombre, localidad: refugio.localidad }
                : null
        };
    }

    private async validarYNormalizar(
        entrada: unknown,
        esquema: typeof crearAnimalSchema
    ): Promise<AnimalInput> {
        const resultado = esquema.safeParse(entrada);
        if (!resultado.success) {
            const mensaje = erroresCuerpo.find(([campos]) =>
                resultado.error.issues.some(issue => campos.some(campo => campo === issue.path[0]))
            )?.[1] ?? "Los campos obligatorios deben estar completos";
            throw new AnimalError(mensaje, "VALIDACION");
        }

        const datos: CrearAnimalDTO | ActualizarAnimalDTO = resultado.data;
        if (!await this.refugios.obtenerPorId(datos.refugioId)) {
            throw new AnimalError("El refugio asociado no existe", "VALIDACION");
        }

        return {
            refugioId: datos.refugioId,
            nombre: datos.nombre.trim(),
            especie: datos.especie.trim().toLowerCase(),
            edad: datos.edad,
            sexo: datos.sexo,
            tamanio: datos.tamanio,
            descripcion: datos.descripcion.trim(),
            // Salud
            vacunado: datos.vacunado,
            castrado: datos.castrado,
            desparasitado: datos.desparasitado,
            estadoSalud: datos.estadoSalud?.trim(),

            // Comportamiento y compatibilidad
            comportamiento: datos.comportamiento?.trim(),
            compatibleConNinos: datos.compatibleConNinos,
            compatibleConPerros: datos.compatibleConPerros,
            compatibleConGatos: datos.compatibleConGatos,
            estado: datos.estado,
            ...(datos.raza !== undefined && {
                raza: datos.raza.trim()
            }),
            ...(datos.imagenUrl !== undefined && {
                imagenUrl: datos.imagenUrl.trim()
            })
        };
    }

    private validarFiltros(parametros: Record<string, unknown>): FiltrosAnimalDTO {
        const resultado = filtrosAnimalSchema.safeParse(parametros);
        if (resultado.success) {
            return resultado.data;
        }

        const issues = resultado.error.issues;
        if (issues.some(issue => issue.code === "invalid_type" &&
            filtrosBusqueda.some(campo => campo === issue.path[0]))) {
            throw new AnimalError("Parámetros de búsqueda inválidos", "VALIDACION");
        }

        const campoInvalido = (campo: string): boolean => issues.some(issue => issue.path[0] === campo);
        if (campoInvalido("tamanio")) {
            throw new AnimalError("Tamaño inválido", "VALIDACION");
        }
        if (campoInvalido("estado")) {
            throw new AnimalError("Estado inválido", "VALIDACION");
        }
        if (campoInvalido("sexo")) {
            throw new AnimalError("Sexo inválido", "VALIDACION");
        }
        if (campoInvalido("page") || campoInvalido("limit")) {
            throw new AnimalError(
                "page debe ser un entero positivo y limit debe estar entre 1 y 100",
                "VALIDACION"
            );
        }
        throw new AnimalError("Parámetros de ordenamiento inválidos", "VALIDACION");
    }

    async listar(parametros: Record<string, unknown> = {}): Promise<AnimalesPaginados> {
        const {
            nombre,
            especie,
            tamanio,
            estado,
            sexo,
            refugioId,
            localidad,
            page: pagina,
            limit: limite,
            sortBy,
            order
        } = this.validarFiltros(parametros);

        // Ordenar una copia para conservar el orden del almacenamiento.
        let animales = [...await this.repository.listar()];

        // Aplicar filtros
        if (nombre) {
            animales = animales.filter((animal) =>
                animal.nombre.toLowerCase().includes(
                    nombre.trim().toLowerCase()
                )
            );
        }

        if (especie) {
            animales = animales.filter((animal) =>
                animal.especie.toLowerCase() ===
                especie.trim().toLowerCase()
            );
        }

        if (tamanio) {
            animales = animales.filter(
                (animal) => animal.tamanio === tamanio
            );
        }

        if (estado) {
            animales = animales.filter(
                (animal) => animal.estado === estado
            );
        }

        if (sexo) {
            animales = animales.filter(
                (animal) => animal.sexo === sexo
            );
        }

        // Filtrar por refugio asociado
        if (refugioId) {
            animales = animales.filter(
                (animal) => animal.refugioId === refugioId
            );
        }

        // Filtrar por localidad del refugio
        if (localidad) {
            const refugiosLocalidad = (await this.refugios.listar())
                .filter(
                    (refugio) =>
                        refugio.localidad.localeCompare(
                            localidad.trim(),
                            "es",
                            { sensitivity: "base" }
                        ) === 0
                )
                .map((refugio) => refugio.id);

            animales = animales.filter(
                (animal) => refugiosLocalidad.includes(animal.refugioId)
            );
        }

        // Aplicar ordenamiento
        animales.sort((a, b) => {
            let comparacion = 0;

            switch (sortBy) {
                case "nombre":
                    comparacion = a.nombre.localeCompare(
                        b.nombre,
                        "es",
                        { sensitivity: "base" }
                    );
                    break;

                case "edad":
                    comparacion = a.edad - b.edad;
                    break;

                case "fechaCreacion":
                    comparacion =
                        new Date(a.fechaCreacion).getTime() -
                        new Date(b.fechaCreacion).getTime();
                    break;
            }

            return order === "asc" ? comparacion : -comparacion;
        });

        // Aplicar paginación
        const total = animales.length;
        const totalPages = Math.ceil(total / limite);
        const inicio = (pagina - 1) * limite;
        const resultados = await Promise.all(animales
            .slice(inicio, inicio + limite)
            .map(animal => this.obtenerAnimalCatalogo(animal)));

        return {
            animales: resultados,
            pagination: { page: pagina, limit: limite, total, totalPages }
        };
    }

    async obtenerPorId(id: string): Promise<AnimalCatalogo> {
        const animal = await this.repository.obtenerPorId(id);
        if (!animal) throw new AnimalError("Animal no encontrado", "NO_ENCONTRADO");
        return this.obtenerAnimalCatalogo(animal);
    }

    async crear(datos: unknown): Promise<AnimalCatalogo> {
        const normalizados = await this.validarYNormalizar(datos, crearAnimalSchema);
        return this.obtenerAnimalCatalogo(await this.repository.crear(normalizados));
    }

    async actualizar(id: string, datos: unknown): Promise<AnimalCatalogo> {
        if (!await this.repository.obtenerPorId(id)) {
            throw new AnimalError("Animal no encontrado", "NO_ENCONTRADO");
        }
        const normalizados = await this.validarYNormalizar(datos, actualizarAnimalSchema);
        const animal = await this.repository.actualizar(id, normalizados);
        if (!animal) throw new AnimalError("Animal no encontrado", "NO_ENCONTRADO");
        return this.obtenerAnimalCatalogo(animal);
    }

    async eliminar(id: string): Promise<void> {
        if (!await this.repository.eliminar(id)) {
            throw new AnimalError("Animal no encontrado", "NO_ENCONTRADO");
        }
    }
}
