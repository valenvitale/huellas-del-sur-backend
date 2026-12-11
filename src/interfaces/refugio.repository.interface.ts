import type { Refugio, RefugioInput } from "../types/Refugio";

export interface IRefugioRepository {
  listar(): Promise<Refugio[]>;

  obtenerPorId(id: string): Promise<Refugio | undefined>;

  crear(datos: RefugioInput): Promise<Refugio>;

  actualizar(
    id: string,
    datos: RefugioInput
  ): Promise<Refugio | undefined>;

  eliminar(id: string): Promise<boolean>;
}