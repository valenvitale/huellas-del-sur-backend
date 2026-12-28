import type { Animal, AnimalCatalogo, AnimalInput, AnimalesPaginados } from "../types/Animal";
import type { IAnimalRepository } from "../interfaces/animal.repository.interface";
import type { IRefugioRepository } from "../interfaces/refugio.repository.interface";
import { AnimalError } from "../errors/animal.error";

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

    private async validarDatosAnimal(
        datos: Record<string, unknown>
    ): Promise<string | null> {
        const {
            nombre,
            especie,
            refugioId,
            raza,
            edad,
            sexo,
            tamanio,
            descripcion,
            imagenUrl,
            estado
        } = datos;

        // Validar campos de texto obligatorios
        const camposObligatorios = {
            nombre,
            especie,
            refugioId,
            descripcion
        };

        const datosInvalidos = Object.values(
            camposObligatorios
        ).some(
            (valor) =>
                typeof valor !== "string" ||
                valor.trim() === ""
        );

        if (datosInvalidos) {
            return "Los campos obligatorios deben estar completos";
        }

        // Validar edad
        if (
            typeof edad !== "number" ||
            !Number.isFinite(edad) ||
            edad < 0
        ) {
            return "La edad debe ser un número mayor o igual a cero";
        }

        // Validar sexo
        if (sexo !== "macho" && sexo !== "hembra") {
            return "Sexo inválido";
        }

        // Validar tamaño
        if (
            tamanio !== "pequeno" &&
            tamanio !== "mediano" &&
            tamanio !== "grande"
        ) {
            return "Tamaño inválido";
        }

        // Validar estado
        if (
            estado !== "disponible" &&
            estado !== "en_proceso" &&
            estado !== "adoptado"
        ) {
            return "Estado de adopción inválido";
        }

        // Validar campos opcionales
        if (raza !== undefined && typeof raza !== "string") {
            return "La raza debe ser una cadena de texto";
        }

        if (
            imagenUrl !== undefined &&
            typeof imagenUrl !== "string"
        ) {
            return "La imagen debe ser una cadena de texto";
        }

        // Validar campos opcionales de salud y compatibilidad
        const camposBooleanos = {
            vacunado: datos.vacunado,
            castrado: datos.castrado,
            desparasitado: datos.desparasitado,
            compatibleConNinos: datos.compatibleConNinos,
            compatibleConPerros: datos.compatibleConPerros,
            compatibleConGatos: datos.compatibleConGatos
        };

        for (const [campo, valor] of Object.entries(camposBooleanos)) {
            if (valor !== undefined && typeof valor !== "boolean") {
                return `El campo ${campo} debe ser un valor booleano`;
            }
        }

        // Validar información de salud y comportamiento
        const camposTexto = {
            estadoSalud: datos.estadoSalud,
            comportamiento: datos.comportamiento
        };

        for (const [campo, valor] of Object.entries(camposTexto)) {
            if (valor !== undefined && typeof valor !== "string") {
                return `El campo ${campo} debe ser una cadena de texto`;
            }
        }

        // Validar existencia del refugio
        const refugioExiste = await this.refugios.obtenerPorId(refugioId as string);

        if (!refugioExiste) {
            return "El refugio asociado no existe";
        }

        return null;
    }
    private async validarYNormalizar(entrada: unknown): Promise<AnimalInput> {
        const valores = (entrada ?? {}) as Record<string, unknown>;
        const error = await this.validarDatosAnimal(valores);
        if (error) throw new AnimalError(error, "VALIDACION");

        // Los campos utilizados fueron comprobados por la validación anterior.
        const datos = valores as AnimalInput;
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

    async listar(parametros: Record<string, unknown> = {}): Promise<AnimalesPaginados> {
        const {
            nombre,
            especie,
            tamanio,
            estado,
            sexo,
            refugioId,
            localidad,
            page = "1",
            limit = "10",
            sortBy = "nombre",
            order = "asc"
        } = parametros;

        // Validar parámetros de búsqueda
        if (
            (nombre !== undefined && typeof nombre !== "string") ||
            (especie !== undefined && typeof especie !== "string") ||
            (tamanio !== undefined && typeof tamanio !== "string") ||
            (estado !== undefined && typeof estado !== "string") ||
            (sexo !== undefined && typeof sexo !== "string") ||
            (refugioId !== undefined && typeof refugioId !== "string") ||
            (localidad !== undefined && typeof localidad !== "string")
        ) {
            throw new AnimalError("Parámetros de búsqueda inválidos", "VALIDACION");
        }

        // Validar tamaño
        const tamaniosPermitidos = ["pequeno", "mediano", "grande"];

        if (
            tamanio !== undefined &&
            !tamaniosPermitidos.includes(tamanio)
        ) {
            throw new AnimalError("Tamaño inválido", "VALIDACION");
        }

        // Validar estado
        const estadosPermitidos = [
            "disponible",
            "en_proceso",
            "adoptado"
        ];

        if (
            estado !== undefined &&
            !estadosPermitidos.includes(estado)
        ) {
            throw new AnimalError("Estado inválido", "VALIDACION");
        }

        // Validar sexo
        if (
            sexo !== undefined &&
            sexo !== "macho" &&
            sexo !== "hembra"
        ) {
            throw new AnimalError("Sexo inválido", "VALIDACION");
        }

        // Validar paginación
        const esEnteroPositivo = (valor: unknown): valor is string =>
            typeof valor === "string" &&
            /^[1-9]\d*$/.test(valor) &&
            Number.isSafeInteger(Number(valor));

        if (
            !esEnteroPositivo(page) ||
            !esEnteroPositivo(limit) ||
            Number(limit) > 100
        ) {
            throw new AnimalError("page debe ser un entero positivo y limit debe estar entre 1 y 100", "VALIDACION");
        }

        // Validar ordenamiento
        const camposPermitidos = [
            "nombre",
            "edad",
            "fechaCreacion"
        ];

        if (
            typeof sortBy !== "string" ||
            !camposPermitidos.includes(sortBy) ||
            (order !== "asc" && order !== "desc")
        ) {
            throw new AnimalError("Parámetros de ordenamiento inválidos", "VALIDACION");
        }

        const pagina = Number(page);
        const limite = Number(limit);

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
        const normalizados = await this.validarYNormalizar(datos);
        return this.obtenerAnimalCatalogo(await this.repository.crear(normalizados));
    }

    async actualizar(id: string, datos: unknown): Promise<AnimalCatalogo> {
        if (!await this.repository.obtenerPorId(id)) {
            throw new AnimalError("Animal no encontrado", "NO_ENCONTRADO");
        }
        const normalizados = await this.validarYNormalizar(datos);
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
