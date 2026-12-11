import type { IRefugioRepository } from "../interfaces/refugio.repository.interface";
import type {
    Refugio,
    RefugioInput,
    RefugioFiltros,
    RefugiosPaginados
} from "../types/Refugio";
import { RefugioError } from "../errors/refugio.error";

export class RefugioService {
    constructor(
        private readonly repository: IRefugioRepository
    ) {}

    private validarFiltros(
        parametros: Record<string, unknown>
    ): RefugioFiltros {
        const {
            nombre,
            localidad,
            page = "1",
            limit = "10",
            sortBy = "nombre",
            order = "asc"
        } = parametros;

        if (
            (nombre !== undefined && typeof nombre !== "string") ||
            (localidad !== undefined && typeof localidad !== "string")
        ) {
            throw new RefugioError(
                "Parámetros de búsqueda inválidos",
                "VALIDACION"
            );
        }

        const esEnteroPositivo = (valor: unknown): valor is string =>
            typeof valor === "string" &&
            /^[1-9]\d*$/.test(valor) &&
            Number.isSafeInteger(Number(valor));

        if (!esEnteroPositivo(page) || !esEnteroPositivo(limit)) {
            throw new RefugioError(
                "page y limit deben ser números enteros positivos",
                "VALIDACION"
            );
        }

        if (
            (sortBy !== "nombre" && sortBy !== "localidad") ||
            (order !== "asc" && order !== "desc")
        ) {
            throw new RefugioError(
                "Parámetros de ordenamiento inválidos",
                "VALIDACION"
            );
        }

        return {
            nombre,
            localidad,
            page: Number(page),
            limit: Number(limit),
            sortBy,
            order
        };
    }

    private validarDatos(datos: unknown): RefugioInput {
        if (typeof datos !== "object" || datos === null) {
            throw new RefugioError(
                "Datos del refugio inválidos o incompletos",
                "VALIDACION"
            );
        }

        const {
            nombre,
            direccion,
            localidad,
            telefono,
            email,
            descripcion,
            estado
        } = datos as Record<string, unknown>;

        const esTextoValido = (valor: unknown): valor is string =>
            typeof valor === "string" && valor.trim() !== "";

        if (
            !esTextoValido(nombre) ||
            !esTextoValido(direccion) ||
            !esTextoValido(localidad) ||
            !esTextoValido(telefono) ||
            !esTextoValido(descripcion) ||
            (email !== undefined && typeof email !== "string") ||
            (estado !== "activo" && estado !== "inactivo")
        ) {
            throw new RefugioError(
                "Datos del refugio inválidos o incompletos",
                "VALIDACION"
            );
        }

        return {
            nombre,
            direccion,
            localidad,
            telefono,
            descripcion,
            estado,
            ...(email !== undefined && { email })
        };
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
        const datosValidados = this.validarDatos(datos);

        return await this.repository.crear(datosValidados);
    }

    async actualizar(
        id: string,
        datos: unknown
    ): Promise<Refugio> {
        await this.obtenerPorId(id);

        const datosValidados = this.validarDatos(datos);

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