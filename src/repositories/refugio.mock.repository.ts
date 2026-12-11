import type { Refugio, RefugioInput } from "../types/Refugio";
import type { IRefugioRepository } from "../interfaces/refugio.repository.interface";

export class RefugioMockRepository implements IRefugioRepository {
    constructor(private readonly refugios: Refugio[]) {}

    async listar(): Promise<Refugio[]> {
        return [...this.refugios];
    }

    async obtenerPorId(id: string): Promise<Refugio | undefined> {
        return this.refugios.find((refugio) => refugio.id === id);
    }

    async crear(datos: RefugioInput): Promise<Refugio> {
        const nuevoId = String(
            Math.max(
                0,
                ...this.refugios.map((refugio) => Number(refugio.id))
            ) + 1
        );

        const nuevoRefugio: Refugio = {
            id: nuevoId,
            ...datos
        };

        this.refugios.push(nuevoRefugio);

        return nuevoRefugio;
    }

    async actualizar(
        id: string,
        datos: RefugioInput
    ): Promise<Refugio | undefined> {
        const refugio = this.refugios.find(
            (refugio) => refugio.id === id
        );

        if (!refugio) {
            return undefined;
        }

        Object.assign(refugio, {
            ...datos,
            email: datos.email
        });

        return refugio;
    }

    async eliminar(id: string): Promise<boolean> {
        const indice = this.refugios.findIndex(
            (refugio) => refugio.id === id
        );

        if (indice === -1) {
            return false;
        }

        this.refugios.splice(indice, 1);

        return true;
    }
}