import type { Animal, AnimalInput } from "../../types/Animal";

export const nuevoAnimal: AnimalInput = {
    refugioId: "1",
    nombre: "Luna",
    especie: "perro",
    edad: 2,
    sexo: "hembra",
    tamanio: "mediano",
    descripcion: "Animal de prueba",
    estado: "disponible"
};

export const animal1: Animal = {
    ...nuevoAnimal,
    id: "1",
    raza: "Mestizo",
    imagenUrl: "/luna.png",
    vacunado: true,
    castrado: true,
    desparasitado: true,
    estadoSalud: "Saludable",
    comportamiento: "Tranquila",
    compatibleConNinos: true,
    compatibleConPerros: true,
    compatibleConGatos: false,
    fechaCreacion: "2026-11-21T10:00:00.000Z",
    fechaActualizacion: "2026-11-21T10:00:00.000Z"
};

export const animal2: Animal = {
    ...nuevoAnimal,
    id: "8",
    refugioId: "2",
    nombre: "Ámbar",
    especie: "gato",
    edad: 5,
    sexo: "macho",
    tamanio: "pequeno",
    estado: "adoptado",
    fechaCreacion: "2026-11-22T10:00:00.000Z",
    fechaActualizacion: "2026-11-22T10:00:00.000Z"
};
