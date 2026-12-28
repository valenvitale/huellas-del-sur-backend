import type { Animal, AnimalInput } from "../types/Animal";
import type { IAnimalRepository } from "../interfaces/animal.repository.interface";

export class AnimalMockRepository implements IAnimalRepository {
    constructor(private readonly animales: Animal[]) {}

    async listar(): Promise<Animal[]> {
        return [...this.animales];
    }

    async obtenerPorId(id: string): Promise<Animal | undefined> {
        return this.animales.find(animal => animal.id === id);
    }

    async crear(datos: AnimalInput): Promise<Animal> {
        const id = String(Math.max(0, ...this.animales.map(animal => Number(animal.id))) + 1);
        const fechaActual = new Date().toISOString();
        const animal: Animal = {
            ...datos,
            id,
            fechaCreacion: fechaActual,
            fechaActualizacion: fechaActual
        };
        this.animales.push(animal);
        return animal;
    }

    async actualizar(id: string, datos: AnimalInput): Promise<Animal | undefined> {
        const animal = await this.obtenerPorId(id);
        if (!animal) return undefined;

        Object.assign(animal, {
            ...datos,
            raza: datos.raza,
            imagenUrl: datos.imagenUrl,
            vacunado: datos.vacunado,
            castrado: datos.castrado,
            desparasitado: datos.desparasitado,
            estadoSalud: datos.estadoSalud,
            comportamiento: datos.comportamiento,
            compatibleConNinos: datos.compatibleConNinos,
            compatibleConPerros: datos.compatibleConPerros,
            compatibleConGatos: datos.compatibleConGatos,
            fechaActualizacion: new Date().toISOString()
        });
        return animal;
    }

    async eliminar(id: string): Promise<boolean> {
        const indice = this.animales.findIndex(animal => animal.id === id);
        if (indice === -1) return false;
        this.animales.splice(indice, 1);
        return true;
    }
}
