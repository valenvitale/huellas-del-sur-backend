import { beforeEach, describe, expect, it, vi } from "vitest";
import { AnimalService } from "../../services/animal.service";
import { AnimalError } from "../../errors/animal.error";
import type { IAnimalRepository } from "../../interfaces/animal.repository.interface";
import type { IRefugioRepository } from "../../interfaces/refugio.repository.interface";
import { RefugioMockRepository } from "../../repositories/refugio.mock.repository";
import { animal1, animal2, nuevoAnimal } from "../fixtures/animales";
import { refugio1, refugio2, nuevoRefugio } from "../fixtures/refugios";

describe("AnimalService", () => {
    let repository: IAnimalRepository;
    let refugios: Pick<IRefugioRepository, "listar" | "obtenerPorId">;
    let service: AnimalService;

    beforeEach(() => {
        repository = {
            listar: vi.fn().mockResolvedValue(structuredClone([animal1, animal2])),
            obtenerPorId: vi.fn().mockResolvedValue({ ...animal1 }),
            crear: vi.fn().mockResolvedValue({ ...animal1 }),
            actualizar: vi.fn().mockResolvedValue({ ...animal1 }),
            eliminar: vi.fn().mockResolvedValue(true)
        };
        refugios = {
            listar: vi.fn().mockResolvedValue(structuredClone([refugio1, refugio2])),
            obtenerPorId: vi.fn(async (id: string) =>
                structuredClone([refugio1, refugio2].find(refugio => refugio.id === id)))
        };
        service = new AnimalService(repository, refugios);
    });

    it("Lista con los valores predeterminados y el catálogo del refugio", async () => {
        const resultado = await service.listar();
        expect(resultado.pagination).toEqual({ page: 1, limit: 10, total: 2, totalPages: 1 });
        expect(resultado.animales.map(animal => animal.id)).toEqual(["8", "1"]);
        expect(resultado.animales[1]).toEqual({
            ...animal1,
            refugio: { id: "1", nombre: refugio1.nombre, localidad: refugio1.localidad }
        });
    });

    it.each([
        [{ nombre: " UN " }, ["1"]],
        [{ especie: " PERRO " }, ["1"]],
        [{ tamanio: "pequeno" }, ["8"]],
        [{ estado: "adoptado" }, ["8"]],
        [{ sexo: "hembra" }, ["1"]],
        [{ refugioId: "2" }, ["8"]],
        [{ localidad: "  BAHIA BLANCA  " }, ["1"]],
        [{ localidad: "Bahía" }, []],
        [{ refugioId: " 1 " }, []],
        [{ nombre: "", especie: "", localidad: "", refugioId: "" }, ["8", "1"]],
        [{ nombre: "LUN", especie: "perro", tamanio: "mediano", estado: "disponible",
            sexo: "hembra", refugioId: "1", localidad: "bahia blanca" }, ["1"]]
    ])("Conserva el filtro %j", async (filtros, ids) => {
        const resultado = await service.listar(filtros);
        expect(resultado.animales.map(animal => animal.id)).toEqual(ids);
        expect(resultado.pagination.total).toBe(ids.length);
    });

    it.each([
        ["nombre", "asc", ["8", "1"]],
        ["nombre", "desc", ["1", "8"]],
        ["edad", "asc", ["1", "8"]],
        ["edad", "desc", ["8", "1"]],
        ["fechaCreacion", "asc", ["1", "8"]],
        ["fechaCreacion", "desc", ["8", "1"]]
    ])("Ordena por %s %s sin cambiar el arreglo del repositorio", async (sortBy, order, ids) => {
        const originales = structuredClone([animal1, animal2]);
        vi.mocked(repository.listar).mockResolvedValue(originales);
        const resultado = await service.listar({ sortBy, order });
        expect(resultado.animales.map(animal => animal.id)).toEqual(ids);
        expect(originales).toEqual([animal1, animal2]);
    });

    it("Pagina después de filtrar y conserva los totales fuera de rango", async () => {
        const pagina = await service.listar({ page: "2", limit: "1" });
        expect(pagina.animales.map(animal => animal.id)).toEqual(["1"]);
        expect(pagina.pagination).toEqual({ page: 2, limit: 1, total: 2, totalPages: 2 });
        const fueraDeRango = await service.listar({ page: "3", limit: "1" });
        expect(fueraDeRango.animales).toEqual([]);
        expect(fueraDeRango.pagination).toEqual({ page: 3, limit: 1, total: 2, totalPages: 2 });
        const filtrado = await service.listar({ especie: "perro", page: "2", limit: "1" });
        expect(filtrado.animales).toEqual([]);
        expect(filtrado.pagination).toEqual({ page: 2, limit: 1, total: 1, totalPages: 1 });
    });

    it("Acepta límite 100 y devuelve totalPages cero sin resultados", async () => {
        expect((await service.listar({ limit: "100" })).pagination.limit).toBe(100);
        const vacio = await service.listar({ nombre: "Inexistente" });
        expect(vacio.animales).toEqual([]);
        expect(vacio.pagination).toEqual({ page: 1, limit: 10, total: 0, totalPages: 0 });
    });

    it.each(["nombre", "especie", "tamanio", "estado", "sexo", "refugioId", "localidad"])(
        "Rechaza el filtro repetido %s antes de consultar datos", async campo => {
            await expect(service.listar({ [campo]: ["a", "b"] })).rejects.toMatchObject({
                message: "Parámetros de búsqueda inválidos", tipo: "VALIDACION"
            });
            expect(repository.listar).not.toHaveBeenCalled();
        }
    );

    it.each([
        [{ tamanio: "gigante" }, "Tamaño inválido"],
        [{ estado: "otro" }, "Estado inválido"],
        [{ sexo: "otro" }, "Sexo inválido"],
        [{ sortBy: "id" }, "Parámetros de ordenamiento inválidos"],
        [{ sortBy: ["nombre"] }, "Parámetros de ordenamiento inválidos"],
        [{ order: "ASC" }, "Parámetros de ordenamiento inválidos"]
    ])("Rechaza los parámetros %j", async (parametros, message) => {
        await expect(service.listar(parametros)).rejects.toMatchObject({ message, tipo: "VALIDACION" });
        expect(repository.listar).not.toHaveBeenCalled();
    });

    it.each(["0", "-1", "1.5", "01", " 1", "1 ", "", "abc", "9007199254740992", 1, null, ["1", "2"]])(
        "Rechaza page y limit inválidos: %j", async valor => {
            for (const campo of ["page", "limit"]) {
                await expect(service.listar({ [campo]: valor })).rejects.toMatchObject({
                    message: "page debe ser un entero positivo y limit debe estar entre 1 y 100",
                    tipo: "VALIDACION"
                });
            }
            expect(repository.listar).not.toHaveBeenCalled();
        }
    );

    it("Rechaza límite 101 y conserva la prioridad de errores del listado", async () => {
        await expect(service.listar({ limit: "101" })).rejects.toBeInstanceOf(AnimalError);
        await expect(service.listar({ nombre: [], tamanio: "otro", page: "0" }))
            .rejects.toThrow("Parámetros de búsqueda inválidos");
        await expect(service.listar({ tamanio: "otro", estado: ["adoptado"], page: "0" }))
            .rejects.toThrow("Parámetros de búsqueda inválidos");
        await expect(service.listar({ tamanio: "otro", estado: "otro", page: "0" }))
            .rejects.toThrow("Tamaño inválido");
        await expect(service.listar({ estado: "otro", sexo: "otro", page: "0" }))
            .rejects.toThrow("Estado inválido");
        await expect(service.listar({ sexo: "otro", page: "0" })).rejects.toThrow("Sexo inválido");
        await expect(service.listar({ page: "0", sortBy: "id" }))
            .rejects.toThrow("page debe ser un entero positivo y limit debe estar entre 1 y 100");
    });

    it("Obtiene por ID y conserva refugio null en detalle y listado", async () => {
        vi.mocked(refugios.obtenerPorId).mockResolvedValue(undefined);
        expect(await service.obtenerPorId("1")).toEqual({ ...animal1, refugio: null });
        expect(repository.obtenerPorId).toHaveBeenCalledWith("1");
        expect((await service.listar()).animales.every(animal => animal.refugio === null)).toBe(true);
        vi.mocked(repository.obtenerPorId).mockResolvedValue(undefined);
        await expect(service.obtenerPorId("999")).rejects.toMatchObject({
            message: "Animal no encontrado", tipo: "NO_ENCONTRADO"
        });
    });

    it.each(["crear", "actualizar"] as const)("%s normaliza solo los campos actuales y conserva false", async operacion => {
        const entrada = {
            ...nuevoAnimal, nombre: " Luna ", especie: " PERRO ", descripcion: " Descripción ",
            raza: " Mestizo ", imagenUrl: " /imagen.png ", estadoSalud: " Bien ", comportamiento: " Dócil ",
            vacunado: false, castrado: false, desparasitado: false,
            compatibleConNinos: false, compatibleConPerros: false, compatibleConGatos: false,
            id: "999", fechaCreacion: "ignorar", fechaActualizacion: "ignorar", extra: "ignorar"
        };
        const resultado = operacion === "crear"
            ? await service.crear(entrada)
            : await service.actualizar("1", entrada);
        const normalizados = {
            ...nuevoAnimal, descripcion: "Descripción", raza: "Mestizo", imagenUrl: "/imagen.png",
            estadoSalud: "Bien", comportamiento: "Dócil", vacunado: false, castrado: false,
            desparasitado: false, compatibleConNinos: false, compatibleConPerros: false, compatibleConGatos: false
        };
        if (operacion === "crear") expect(repository.crear).toHaveBeenCalledWith(normalizados);
        else expect(repository.actualizar).toHaveBeenCalledWith("1", normalizados);
        expect(resultado.refugio).toEqual({ id: "1", nombre: refugio1.nombre, localidad: refugio1.localidad });
        expect(entrada.nombre).toBe(" Luna ");
    });

    it("Acepta edad decimal, especie libre y textos opcionales vacíos", async () => {
        await service.crear({ ...nuevoAnimal, edad: 0.5, especie: " Conejo ", raza: " ", imagenUrl: "" });
        expect(repository.crear).toHaveBeenCalledWith(expect.objectContaining({
            edad: 0.5, especie: "conejo", raza: "", imagenUrl: ""
        }));
    });

    it("Pasa los opcionales omitidos como undefined al actualizar", async () => {
        await service.actualizar("1", nuevoAnimal);
        const enviados = vi.mocked(repository.actualizar).mock.calls[0][1];
        for (const campo of ["raza", "imagenUrl", "vacunado", "castrado", "desparasitado",
            "estadoSalud", "comportamiento", "compatibleConNinos", "compatibleConPerros", "compatibleConGatos"] as const) {
            expect(enviados[campo]).toBeUndefined();
        }
    });

    it.each([
        [{ nombre: " " }, "Los campos obligatorios deben estar completos"],
        [{ descripcion: null }, "Los campos obligatorios deben estar completos"],
        [{ especie: 1 }, "Los campos obligatorios deben estar completos"],
        [{ refugioId: "" }, "Los campos obligatorios deben estar completos"],
        [{ edad: -1 }, "La edad debe ser un número mayor o igual a cero"],
        [{ edad: NaN }, "La edad debe ser un número mayor o igual a cero"],
        [{ edad: Infinity }, "La edad debe ser un número mayor o igual a cero"],
        [{ edad: "2" }, "La edad debe ser un número mayor o igual a cero"],
        [{ sexo: "otro" }, "Sexo inválido"],
        [{ tamanio: "otro" }, "Tamaño inválido"],
        [{ estado: "otro" }, "Estado de adopción inválido"],
        [{ raza: null }, "La raza debe ser una cadena de texto"],
        [{ imagenUrl: 1 }, "La imagen debe ser una cadena de texto"],
        ...["vacunado", "castrado", "desparasitado", "compatibleConNinos", "compatibleConPerros", "compatibleConGatos"]
            .map(campo => [{ [campo]: "false" }, `El campo ${campo} debe ser un valor booleano`] as const),
        ...["estadoSalud", "comportamiento"]
            .map(campo => [{ [campo]: false }, `El campo ${campo} debe ser una cadena de texto`] as const)
    ])("Rechaza los datos %j tanto en alta como en edición", async (cambios, message) => {
        const datos = { ...nuevoAnimal, ...cambios };
        await expect(service.crear(datos)).rejects.toMatchObject({ message, tipo: "VALIDACION" });
        await expect(service.actualizar("1", datos)).rejects.toMatchObject({ message, tipo: "VALIDACION" });
        expect(repository.crear).not.toHaveBeenCalled();
        expect(repository.actualizar).not.toHaveBeenCalled();
        expect(refugios.obtenerPorId).not.toHaveBeenCalled();
    });

    it.each([undefined, null, {}, [], "texto", 5, true])("Rechaza un cuerpo incompleto %j", async datos => {
        await expect(service.crear(datos)).rejects.toThrow("Los campos obligatorios deben estar completos");
        await expect(service.actualizar("1", datos)).rejects.toThrow("Los campos obligatorios deben estar completos");
    });

    it("Valida existencia del refugio sin recortar su ID ni exigir estado activo", async () => {
        await expect(service.crear({ ...nuevoAnimal, refugioId: " 1 " }))
            .rejects.toThrow("El refugio asociado no existe");
        await expect(service.actualizar("1", { ...nuevoAnimal, refugioId: "999" }))
            .rejects.toMatchObject({ message: "El refugio asociado no existe", tipo: "VALIDACION" });
        expect(repository.crear).not.toHaveBeenCalled();
        expect(repository.actualizar).not.toHaveBeenCalled();
        await service.crear({ ...nuevoAnimal, refugioId: "2" });
        expect(repository.crear).toHaveBeenCalled();
    });

    it("Respeta la prioridad del cuerpo inválido antes de buscar el refugio", async () => {
        const casos = [
            [{ nombre: " ", edad: -1 }, "Los campos obligatorios deben estar completos"],
            [{ edad: -1, sexo: "otro" }, "La edad debe ser un número mayor o igual a cero"],
            [{ raza: null, imagenUrl: 1 }, "La raza debe ser una cadena de texto"],
            [{ compatibleConGatos: "false", vacunado: "false", estadoSalud: null },
                "El campo vacunado debe ser un valor booleano"],
            [{ comportamiento: null, estadoSalud: null }, "El campo estadoSalud debe ser una cadena de texto"]
        ] as const;

        for (const [cambios, message] of casos) {
            const datos = { ...nuevoAnimal, refugioId: "999", ...cambios };
            await expect(service.crear(datos)).rejects.toMatchObject({ message, tipo: "VALIDACION" });
            await expect(service.actualizar("1", datos)).rejects.toMatchObject({ message, tipo: "VALIDACION" });
        }

        expect(refugios.obtenerPorId).not.toHaveBeenCalled();
        expect(repository.crear).not.toHaveBeenCalled();
        expect(repository.actualizar).not.toHaveBeenCalled();
    });

    it("Comprueba existencia antes de validar el PUT y contempla una actualización sin resultado", async () => {
        vi.mocked(repository.obtenerPorId).mockResolvedValue(undefined);
        await expect(service.actualizar("999", {})).rejects.toMatchObject({ tipo: "NO_ENCONTRADO" });
        expect(repository.actualizar).not.toHaveBeenCalled();
        expect(refugios.obtenerPorId).not.toHaveBeenCalled();
        vi.mocked(repository.obtenerPorId).mockResolvedValue(animal1);
        vi.mocked(repository.actualizar).mockResolvedValue(undefined);
        await expect(service.actualizar("1", nuevoAnimal)).rejects.toThrow("Animal no encontrado");
    });

    it("Elimina por ID y traduce un false del repositorio a NO_ENCONTRADO", async () => {
        await expect(service.eliminar("1")).resolves.toBeUndefined();
        expect(repository.eliminar).toHaveBeenCalledWith("1");
        vi.mocked(repository.eliminar).mockResolvedValue(false);
        await expect(service.eliminar("999")).rejects.toMatchObject({
            message: "Animal no encontrado", tipo: "NO_ENCONTRADO"
        });
    });

    it("Propaga errores inesperados de sus dependencias", async () => {
        const error = new Error("Fallo de almacenamiento");
        vi.mocked(repository.listar).mockRejectedValue(error);
        await expect(service.listar()).rejects.toBe(error);
        vi.mocked(refugios.obtenerPorId).mockRejectedValue(error);
        await expect(service.crear(nuevoAnimal)).rejects.toBe(error);
    });

    it("Observa altas, cambios y bajas de refugios mediante dos repositorios con el mismo arreglo", async () => {
        const compartidos = structuredClone([refugio1]);
        const escritura = new RefugioMockRepository(compartidos);
        const lectura = new RefugioMockRepository(compartidos);
        service = new AnimalService(repository, lectura);
        await escritura.actualizar("1", { ...nuevoRefugio, nombre: "Renovado", localidad: "Monte Hermoso" });
        expect((await service.obtenerPorId("1")).refugio).toEqual({
            id: "1", nombre: "Renovado", localidad: "Monte Hermoso"
        });
        expect((await service.listar({ localidad: "monte hermoso" })).animales.map(animal => animal.id)).toEqual(["1"]);
        expect((await service.listar({ localidad: "Bahía Blanca" })).animales).toEqual([]);
        const creado = await escritura.crear(nuevoRefugio);
        await service.crear({ ...nuevoAnimal, refugioId: creado.id });
        expect(repository.crear).toHaveBeenCalledWith(expect.objectContaining({ refugioId: creado.id }));
        await escritura.eliminar("1");
        expect((await service.obtenerPorId("1")).refugio).toBeNull();
        await expect(service.crear(nuevoAnimal)).rejects.toThrow("El refugio asociado no existe");
    });
});
