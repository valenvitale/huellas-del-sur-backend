export type EstadoAnimal =
  | "disponible"
  | "en_proceso"
  | "adoptado";

export type SexoAnimal = "macho" | "hembra";

export interface Animal {
  id: string;
  refugioId: string;
  nombre: string;
  especie: string;
  raza?: string;
  edad: number;
  sexo: SexoAnimal;
  tamanio: "pequeno" | "mediano" | "grande";
  descripcion: string;
  vacunado?: boolean;
  castrado?: boolean;
  desparasitado?: boolean;
  estadoSalud?: string;
  comportamiento?: string;
  compatibleConNinos?: boolean;
  compatibleConPerros?: boolean;
  compatibleConGatos?: boolean;
  imagenUrl?: string;
  estado: EstadoAnimal;
  fechaCreacion: string;
  fechaActualizacion: string;
}

export interface AnimalCatalogo extends Animal {
    refugio: {
        id: string;
        nombre: string;
        localidad: string;
    } | null;
}

export type AnimalInput = Omit<Animal, "id" | "fechaCreacion" | "fechaActualizacion">;

export interface AnimalesPaginados {
    animales: AnimalCatalogo[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}
