import type { IRefugioRepository } from "../interfaces/refugio.repository.interface";
import type {
    Refugio,
    RefugiosPaginados
} from "../types/Refugio";
import type {
    CrearRefugioDTO,
    ActualizarRefugioDTO,
    FiltrosRefugioDTO
} from "../dtos/refugio.dto";
import {
    crearRefugioSchema,
    actualizarRefugioSchema,
    filtrosRefugioSchema
} from "../validation/refugio.schema";
import { RefugioError } from "../errors/refugio.error";

export class RefugioService {
    constructor(
        private readonly repository: IRefugioRepository
    ) {}

    private validarFiltros(
        parametros: Record<string, unknown>
    ): FiltrosRefugioDTO {
        const resultado = filtrosRefugioSchema.safeParse(parametros);

        if (!resultado.success) {
            const errores = resultado.error.issues;

            if (errores.some(error =>
                error.path[0] === "nombre" ||
                error.path[0] === "localidad"
            )) {
                throw new RefugioError(
                    "Parámetros de búsqueda inválidos",
                    "VALIDACION"
                );
            }

            if (errores.some(error =>
                error.path[0] === "page" ||
                error.path[0] === "limit"
            )) {
                throw new RefugioError(
                    "page y limit deben ser números enteros positivos",
                    "VALIDACION"
                );
            }

            throw new RefugioError(
                "Parámetros de ordenamiento inválidos",
                "VALIDACION"
            );
        }

        return resultado.data;
    }

    private validarAlta(datos: unknown): CrearRefugioDTO {
        const resultado = crearRefugioSchema.safeParse(datos);

        if (!resultado.success) {
            throw new RefugioError(
                "Datos del refugio inválidos o incompletos",
                "VALIDACION"
            );
        }

        return resultado.data;
    }

    private validarEdicion(datos: unknown): ActualizarRefugioDTO {
        const resultado = actualizarRefugioSchema.safeParse(datos);

        if (!resultado.success) {
            throw new RefugioError(
                "Datos del refugio inválidos o incompletos",
                "VALIDACION"
            );
        }

        return resultado.data;
    }

    async listar(
        parametros: Record<string, unknown> = {}
    ): Promise<RefugiosPaginados> {
        const {
            nombre,
            localidad,
            page,
            limit,
            sortBy,
            order
        } = this.validarFiltros(parametros);

        let refugios = [...await this.repository.listar()];

        if (nombre) {
            refugios = refugios.filter((refugio) =>
                refugio.nombre.toLowerCase().includes(nombre.toLowerCase())
            );
        }

        if (localidad) {
            refugios = refugios.filter((refugio) =>
                refugio.localidad.toLowerCase().includes(localidad.toLowerCase())
            );
        }

        refugios.sort((a, b) => {
            const comparacion = a[sortBy].localeCompare(b[sortBy], "es", {
                sensitivity: "base"
            });

            return order === "asc" ? comparacion : -comparacion;
        });

        const total = refugios.length;
        const totalPages = Math.ceil(total / limit);
        const inicio = (page - 1) * limit;
        const resultados = refugios.slice(inicio, inicio + limit);

        return {
            refugios: resultados,
            pagination: {
                page,
                limit,
                total,
                totalPages
            }
        };
    }

    async obtenerPorId(id: string): Promise<Refugio> {
        const refugio = await this.repository.obtenerPorId(id);

        if (!refugio) {
            throw new RefugioError(
                "Refugio no encontrado",
                "NO_ENCONTRADO"
            );
        }

        return refugio;
    }

    async crear(datos: unknown): Promise<Refugio> {
        const datosValidados = this.validarAlta(datos);

        return await this.repository.crear(datosValidados);
    }

    async actualizar(
        id: string,
        datos: unknown
    ): Promise<Refugio> {
        await this.obtenerPorId(id);

        const datosValidados = this.validarEdicion(datos);

        const refugio = await this.repository.actualizar(
            id,
            datosValidados
        );

        if (!refugio) {
            throw new RefugioError(
                "Refugio no encontrado",
                "NO_ENCONTRADO"
            );
        }

        return refugio;
    }

    async eliminar(id: string): Promise<void> {
        const eliminado = await this.repository.eliminar(id);

        if (!eliminado) {
            throw new RefugioError(
                "Refugio no encontrado",
                "NO_ENCONTRADO"
            );
        }
    }
}