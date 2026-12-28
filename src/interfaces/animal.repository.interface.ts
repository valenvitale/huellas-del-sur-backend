import type { Animal, AnimalInput } from "../types/Animal";

export interface IAnimalRepository {
    listar(): Promise<Animal[]>;
    obtenerPorId(id: string): Promise<Animal | undefined>;
    crear(datos: AnimalInput): Promise<Animal>;
    actualizar(id: string, datos: AnimalInput): Promise<Animal | undefined>;
    eliminar(id: string): Promise<boolean>;
}
