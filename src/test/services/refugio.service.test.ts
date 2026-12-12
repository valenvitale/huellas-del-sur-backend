import { beforeEach, describe, expect, it, vi } from "vitest";
import { RefugioService } from "../../services/refugio.service";
import { RefugioError } from "../../errors/refugio.error";
import type { IRefugioRepository } from "../../interfaces/refugio.repository.interface";
import {
    refugio1,
    refugio2,
    nuevoRefugio
} from "../fixtures/refugios";

describe("RefugioService", () => {
    let repository: IRefugioRepository;
    let service: RefugioService;

    beforeEach(() => {
        repository = {
            listar: vi.fn(),
            obtenerPorId: vi.fn(),
            crear: vi.fn(),
            actualizar: vi.fn(),
            eliminar: vi.fn()
        };

        vi.mocked(repository.listar).mockResolvedValue([
            { ...refugio1 },
            { ...refugio2 }
        ]);

        service = new RefugioService(repository);
    });

    describe("listar", () => {
        it("Debe listar los refugios con los parámetros predeterminados", async () => {
            const resultado = await service.listar();

            expect(resultado).toEqual({
                refugios: [refugio2, refugio1],
                pagination: {
                    page: 1,
                    limit: 10,
                    total: 2,
                    totalPages: 1
                }
            });

            expect(repository.listar).toHaveBeenCalledTimes(1);
        });

        it("Debe filtrar los refugios por nombre", async () => {
            const resultado = await service.listar({
                nombre: "Patitas"
            });

            expect(resultado.refugios).toEqual([refugio1]);
            expect(resultado.pagination.total).toBe(1);
        });

        it("Debe filtrar por nombre sin distinguir mayúsculas y minúsculas", async () => {
            const resultado = await service.listar({
                nombre: "PATITAS"
            });

            expect(resultado.refugios).toEqual([refugio1]);
        });

        it("Debe filtrar los refugios por localidad", async () => {
            const resultado = await service.listar({
                localidad: "Punta Alta"
            });

            expect(resultado.refugios).toEqual([refugio2]);
            expect(resultado.pagination.total).toBe(1);
        });

        it("Debe combinar los filtros de nombre y localidad", async () => {
            const resultado = await service.listar({
                nombre: "Patitas",
                localidad: "Bahía Blanca"
            });

            expect(resultado.refugios).toEqual([refugio1]);
        });

        it("Debe devolver un listado vacío cuando no existen coincidencias", async () => {
            const resultado = await service.listar({
                nombre: "Inexistente"
            });

            expect(resultado.refugios).toEqual([]);
            expect(resultado.pagination.total).toBe(0);
            expect(resultado.pagination.totalPages).toBe(0);
        });

        it("Debe ordenar los refugios por nombre de forma ascendente", async () => {
            const resultado = await service.listar({
                sortBy: "nombre",
                order: "asc"
            });

            expect(resultado.refugios).toEqual([
                refugio2,
                refugio1
            ]);
        });

        it("Debe ordenar los refugios por nombre de forma descendente", async () => {
            const resultado = await service.listar({
                sortBy: "nombre",
                order: "desc"
            });

            expect(resultado.refugios).toEqual([
                refugio1,
                refugio2
            ]);
        });

        it("Debe ordenar los refugios por localidad", async () => {
            const resultado = await service.listar({
                sortBy: "localidad",
                order: "asc"
            });

            expect(resultado.refugios).toEqual([
                refugio1,
                refugio2
            ]);
        });

        it("Debe paginar correctamente los resultados", async () => {
            const resultado = await service.listar({
                page: "2",
                limit: "1"
            });

            expect(resultado).toEqual({
                refugios: [refugio1],
                pagination: {
                    page: 2,
                    limit: 1,
                    total: 2,
                    totalPages: 2
                }
            });
        });

        it("Debe devolver un listado vacío cuando la página supera el total disponible", async () => {
            const resultado = await service.listar({
                page: "3",
                limit: "1"
            });

            expect(resultado.refugios).toEqual([]);
            expect(resultado.pagination.total).toBe(2);
            expect(resultado.pagination.totalPages).toBe(2);
        });

        it("No debe modificar el orden del arreglo original", async () => {
            const refugios = [
                { ...refugio1 },
                { ...refugio2 }
            ];

            vi.mocked(repository.listar).mockResolvedValue(refugios);

            await service.listar({
                sortBy: "nombre",
                order: "asc"
            });

            expect(refugios).toEqual([
                refugio1,
                refugio2
            ]);
        });

        it("Debe rechazar parámetros de búsqueda inválidos", async () => {
            await expect(
                service.listar({
                    nombre: ["Patitas", "Esperanza"]
                })
            ).rejects.toMatchObject({
                message: "Parámetros de búsqueda inválidos",
                tipo: "VALIDACION"
            });

            expect(repository.listar).not.toHaveBeenCalled();
        });

        it("Debe rechazar una localidad inválida", async () => {
            await expect(
                service.listar({
                    localidad: 123
                })
            ).rejects.toBeInstanceOf(RefugioError);

            expect(repository.listar).not.toHaveBeenCalled();
        });

        it("Debe rechazar una página inválida", async () => {
            await expect(
                service.listar({
                    page: "0"
                })
            ).rejects.toMatchObject({
                message: "page y limit deben ser números enteros positivos",
                tipo: "VALIDACION"
            });

            expect(repository.listar).not.toHaveBeenCalled();
        });

        it("Debe rechazar un límite inválido", async () => {
            await expect(
                service.listar({
                    limit: "-1"
                })
            ).rejects.toMatchObject({
                tipo: "VALIDACION"
            });

            expect(repository.listar).not.toHaveBeenCalled();
        });

        it("Debe rechazar un campo de ordenamiento inválido", async () => {
            await expect(
                service.listar({
                    sortBy: "telefono"
                })
            ).rejects.toMatchObject({
                message: "Parámetros de ordenamiento inválidos",
                tipo: "VALIDACION"
            });

            expect(repository.listar).not.toHaveBeenCalled();
        });

        it("Debe rechazar una dirección de ordenamiento inválida", async () => {
            await expect(
                service.listar({
                    order: "incorrecto"
                })
            ).rejects.toMatchObject({
                tipo: "VALIDACION"
            });

            expect(repository.listar).not.toHaveBeenCalled();
        });
    });

    describe("obtenerPorId", () => {
        it("Debe obtener un refugio existente", async () => {
            vi.mocked(repository.obtenerPorId).mockResolvedValue(
                refugio1
            );

            const resultado = await service.obtenerPorId("1");

            expect(resultado).toEqual(refugio1);
            expect(repository.obtenerPorId).toHaveBeenCalledWith("1");
        });

        it("Debe lanzar un error cuando el refugio no existe", async () => {
            vi.mocked(repository.obtenerPorId).mockResolvedValue(
                undefined
            );

            await expect(
                service.obtenerPorId("999")
            ).rejects.toMatchObject({
                message: "Refugio no encontrado",
                tipo: "NO_ENCONTRADO"
            });
        });
    });

    describe("crear", () => {
        it("Debe crear un refugio con datos válidos", async () => {
            const refugioCreado = {
                id: "3",
                ...nuevoRefugio
            };

            vi.mocked(repository.crear).mockResolvedValue(
                refugioCreado
            );

            const resultado = await service.crear(nuevoRefugio);

            expect(resultado).toEqual(refugioCreado);
            expect(repository.crear).toHaveBeenCalledWith(
                nuevoRefugio
            );
        });

        it("Debe permitir crear un refugio sin email", async () => {
            const datosSinEmail = {
                nombre: nuevoRefugio.nombre,
                direccion: nuevoRefugio.direccion,
                localidad: nuevoRefugio.localidad,
                telefono: nuevoRefugio.telefono,
                descripcion: nuevoRefugio.descripcion,
                estado: nuevoRefugio.estado
            };

            const refugioCreado = {
                id: "3",
                ...datosSinEmail
            };

            vi.mocked(repository.crear).mockResolvedValue(
                refugioCreado
            );

            const resultado = await service.crear(datosSinEmail);

            expect(resultado).toEqual(refugioCreado);
            expect(repository.crear).toHaveBeenCalledWith(
                datosSinEmail
            );
        });

        it("Debe rechazar datos incompletos", async () => {
            await expect(
                service.crear({
                    nombre: "Nuevo refugio"
                })
            ).rejects.toMatchObject({
                message: "Datos del refugio inválidos o incompletos",
                tipo: "VALIDACION"
            });

            expect(repository.crear).not.toHaveBeenCalled();
        });

        it("Debe rechazar campos obligatorios vacíos", async () => {
            await expect(
                service.crear({
                    ...nuevoRefugio,
                    nombre: "   "
                })
            ).rejects.toBeInstanceOf(RefugioError);

            expect(repository.crear).not.toHaveBeenCalled();
        });

        it("Debe rechazar un estado inválido", async () => {
            await expect(
                service.crear({
                    ...nuevoRefugio,
                    estado: "pendiente"
                })
            ).rejects.toMatchObject({
                tipo: "VALIDACION"
            });

            expect(repository.crear).not.toHaveBeenCalled();
        });

        it("Debe rechazar un email que no sea una cadena", async () => {
            await expect(
                service.crear({
                    ...nuevoRefugio,
                    email: 123
                })
            ).rejects.toMatchObject({
                tipo: "VALIDACION"
            });

            expect(repository.crear).not.toHaveBeenCalled();
        });

        it("Debe rechazar datos nulos", async () => {
            await expect(
                service.crear(null)
            ).rejects.toMatchObject({
                tipo: "VALIDACION"
            });

            expect(repository.crear).not.toHaveBeenCalled();
        });
    });

    describe("actualizar", () => {
        it("Debe actualizar un refugio correctamente", async () => {
            const refugioActualizado = {
                id: "1",
                ...nuevoRefugio
            };

            vi.mocked(repository.obtenerPorId).mockResolvedValue(
                refugio1
            );

            vi.mocked(repository.actualizar).mockResolvedValue(
                refugioActualizado
            );

            const resultado = await service.actualizar(
                "1",
                nuevoRefugio
            );

            expect(resultado).toEqual(refugioActualizado);

            expect(repository.obtenerPorId).toHaveBeenCalledWith("1");

            expect(repository.actualizar).toHaveBeenCalledWith(
                "1",
                nuevoRefugio
            );
        });

        it("Debe rechazar la actualización de un refugio inexistente", async () => {
            vi.mocked(repository.obtenerPorId).mockResolvedValue(
                undefined
            );

            await expect(
                service.actualizar("999", nuevoRefugio)
            ).rejects.toMatchObject({
                message: "Refugio no encontrado",
                tipo: "NO_ENCONTRADO"
            });

            expect(repository.actualizar).not.toHaveBeenCalled();
        });

        it("Debe rechazar datos inválidos al actualizar", async () => {
            vi.mocked(repository.obtenerPorId).mockResolvedValue(
                refugio1
            );

            await expect(
                service.actualizar("1", {
                    ...nuevoRefugio,
                    direccion: ""
                })
            ).rejects.toMatchObject({
                tipo: "VALIDACION"
            });

            expect(repository.actualizar).not.toHaveBeenCalled();
        });

        it("Debe comprobar la existencia antes de validar los datos", async () => {
            vi.mocked(repository.obtenerPorId).mockResolvedValue(
                undefined
            );

            await expect(
                service.actualizar("999", {})
            ).rejects.toMatchObject({
                tipo: "NO_ENCONTRADO"
            });

            expect(repository.actualizar).not.toHaveBeenCalled();
        });

        it("Debe lanzar un error si el repositorio no encuentra el refugio al actualizar", async () => {
            vi.mocked(repository.obtenerPorId).mockResolvedValue(
                refugio1
            );

            vi.mocked(repository.actualizar).mockResolvedValue(
                undefined
            );

            await expect(
                service.actualizar("1", nuevoRefugio)
            ).rejects.toMatchObject({
                message: "Refugio no encontrado",
                tipo: "NO_ENCONTRADO"
            });
        });
    });

    describe("eliminar", () => {
        it("Debe eliminar un refugio correctamente", async () => {
            vi.mocked(repository.eliminar).mockResolvedValue(true);

            await expect(
                service.eliminar("1")
            ).resolves.toBeUndefined();

            expect(repository.eliminar).toHaveBeenCalledWith("1");
        });

        it("Debe lanzar un error al eliminar un refugio inexistente", async () => {
            vi.mocked(repository.eliminar).mockResolvedValue(false);

            await expect(
                service.eliminar("999")
            ).rejects.toMatchObject({
                message: "Refugio no encontrado",
                tipo: "NO_ENCONTRADO"
            });
        });
    });
});