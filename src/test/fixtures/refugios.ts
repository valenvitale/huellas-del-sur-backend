import type { Refugio, RefugioInput } from "../../types/Refugio";

export const refugio1: Refugio = {
    id: "1",
    nombre: "Refugio Patitas Felices",
    direccion: "Av. Alem 1250",
    localidad: "Bahía Blanca",
    telefono: "2914000001",
    email: "patitas@example.com",
    descripcion: "Refugio dedicado al rescate y adopción de animales.",
    estado: "activo"
};

export const refugio2: Refugio = {
    id: "2",
    nombre: "Refugio Esperanza Animal",
    direccion: "San Martín 450",
    localidad: "Punta Alta",
    telefono: "2932400003",
    descripcion: "Refugio dedicado a la recuperación de animales.",
    estado: "inactivo"
};

export const nuevoRefugio: RefugioInput = {
    nombre: "Refugio Nueva Vida",
    direccion: "Belgrano 500",
    localidad: "Bahía Blanca",
    telefono: "2914000006",
    email: "nuevavida@example.com",
    descripcion: "Refugio dedicado a la protección animal.",
    estado: "activo"
};