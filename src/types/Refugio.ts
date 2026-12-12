export type EstadoRefugio = "activo" | "inactivo";

export interface Refugio {
    id: string;
    nombre: string;
    direccion: string;
    localidad: string;
    telefono: string;
    email?: string;
    descripcion: string;
    estado: EstadoRefugio;
}

export type RefugioInput = Omit<Refugio, "id">;

export interface RefugiosPaginados {
    refugios: Refugio[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}