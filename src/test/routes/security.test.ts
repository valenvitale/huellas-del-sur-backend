import { describe, it, expect } from "vitest";
import request from "supertest";
import app, { crearApp } from "../../app";

describe("Seguridad HTTP", () => {
    describe("Helmet", () => {
        it("Debe incluir cabeceras HTTP de seguridad", async () => {
            const respuesta = await request(app)
                .get("/api/v1/health");

            expect(respuesta.status).toBe(200);

            expect(respuesta.headers["x-content-type-options"])
                .toBe("nosniff");

            expect(respuesta.headers["x-frame-options"])
                .toBeDefined();

            expect(respuesta.headers["content-security-policy"])
                .toBeDefined();

            expect(respuesta.headers["referrer-policy"])
                .toBeDefined();

            expect(respuesta.headers["strict-transport-security"])
                .toBeDefined();
        });

        it("No debe exponer la cabecera X-Powered-By", async () => {
            const respuesta = await request(app)
                .get("/api/v1/health");

            expect(respuesta.headers["x-powered-by"])
                .toBeUndefined();
        });

        it("Debe incluir cabeceras de seguridad en rutas inexistentes", async () => {
            const respuesta = await request(app)
                .get("/api/v1/ruta-inexistente");

            expect(respuesta.status).toBe(404);

            expect(respuesta.headers["x-content-type-options"])
                .toBe("nosniff");

            expect(respuesta.headers["x-powered-by"])
                .toBeUndefined();
        });
    });

    describe("CORS", () => {
        it("Debe permitir solicitudes desde un origen autorizado", async () => {
            const respuesta = await request(app)
                .get("/api/v1/health")
                .set("Origin", "http://localhost:5173");

            expect(respuesta.status).toBe(200);

            expect(respuesta.headers["access-control-allow-origin"])
                .toBe("http://localhost:5173");
        });

        it("No debe autorizar solicitudes CORS desde un origen no permitido", async () => {
            const respuesta = await request(app)
                .get("/api/v1/health")
                .set("Origin", "https://origen-no-autorizado.example");

            expect(respuesta.headers["access-control-allow-origin"])
                .toBeUndefined();
        });

        it("Debe permitir solicitudes sin cabecera Origin", async () => {
            const respuesta = await request(app)
                .get("/api/v1/health");

            expect(respuesta.status).toBe(200);
        });

        it("Debe responder correctamente a una solicitud preflight", async () => {
            const respuesta = await request(app)
                .options("/api/v1/refugios")
                .set("Origin", "http://localhost:5173")
                .set("Access-Control-Request-Method", "POST")
                .set(
                    "Access-Control-Request-Headers",
                    "Content-Type, Authorization"
                );

            expect(respuesta.status).toBe(204);

            expect(respuesta.headers["access-control-allow-origin"])
                .toBe("http://localhost:5173");

            expect(respuesta.headers["access-control-allow-methods"])
                .toBe("GET,HEAD,POST,PUT,DELETE,OPTIONS");

            expect(respuesta.headers["access-control-allow-headers"])
                .toBe("Content-Type,Authorization");

            expect(respuesta.headers["access-control-max-age"])
                .toBe("600");
        });

        it("No debe habilitar credenciales mediante CORS", async () => {
            const respuesta = await request(app)
                .get("/api/v1/health")
                .set("Origin", "http://localhost:5173");

            expect(respuesta.headers["access-control-allow-credentials"])
                .toBeUndefined();
        });
    });

    describe("Rate limiting", () => {
        it("Debe limitar las solicitudes al endpoint de salud", async () => {
            const appTest = crearApp();

            for (let i = 0; i < 120; i++) {
                const respuesta = await request(appTest)
                    .get("/api/v1/health");

                expect(respuesta.status).toBe(200);
            }

            const respuesta = await request(appTest)
                .get("/api/v1/health");

            expect(respuesta.status).toBe(429);

            expect(respuesta.body).toEqual({
                msg: "Demasiadas solicitudes. Intente nuevamente más tarde",
                code: 429,
                data: null
            });

            expect(respuesta.headers["retry-after"])
                .toBeDefined();
        });

        it("Debe limitar las solicitudes de lectura de refugios", async () => {
            const appTest = crearApp();

            for (let i = 0; i < 100; i++) {
                const respuesta = await request(appTest)
                    .get("/api/v1/refugios");

                expect(respuesta.status).toBe(200);
            }

            const respuesta = await request(appTest)
                .get("/api/v1/refugios");

            expect(respuesta.status).toBe(429);
        });

        it("Debe limitar las solicitudes de escritura de animales", async () => {
            const appTest = crearApp();

            for (let i = 0; i < 20; i++) {
                const respuesta = await request(appTest)
                    .post("/api/v1/animales")
                    .send({});

                expect(respuesta.status).toBe(400);
            }

            const respuesta = await request(appTest)
                .post("/api/v1/animales")
                .send({});

            expect(respuesta.status).toBe(429);
        });

        it("Debe mantener límites independientes entre animales y refugios", async () => {
            const appTest = crearApp();

            for (let i = 0; i < 100; i++) {
                const respuesta = await request(appTest)
                    .get("/api/v1/refugios");

                expect(respuesta.status).toBe(200);
            }

            const respuestaRefugios = await request(appTest)
                .get("/api/v1/refugios");

            expect(respuestaRefugios.status).toBe(429);

            const respuestaAnimales = await request(appTest)
                .get("/api/v1/animales");

            expect(respuestaAnimales.status).toBe(200);
        });

        it("Debe mantener límites independientes entre lectura y escritura", async () => {
            const appTest = crearApp();

            for (let i = 0; i < 20; i++) {
                const respuesta = await request(appTest)
                    .post("/api/v1/animales")
                    .send({});

                expect(respuesta.status).toBe(400);
            }

            const respuestaEscritura = await request(appTest)
                .post("/api/v1/animales")
                .send({});

            expect(respuestaEscritura.status).toBe(429);

            const respuestaLectura = await request(appTest)
                .get("/api/v1/animales");

            expect(respuestaLectura.status).toBe(200);
        });

        it("Debe compartir el límite entre los endpoints de salud", async () => {
            const appTest = crearApp();

            for (let i = 0; i < 120; i++) {
                const respuesta = await request(appTest)
                    .get("/api/health");

                expect(respuesta.status).toBe(200);
            }

            const respuesta = await request(appTest)
                .get("/api/v1/health");

            expect(respuesta.status).toBe(429);
        });
    });
});