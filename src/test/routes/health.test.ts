import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../../app";

describe("Health API", () =>{
    it("Debe devolver un estado 200 y los datos del servicio", async ()=>{
        const respuesta = await request(app).get("/api/v1/health");

        expect(respuesta.status).toBe(200);
        expect(respuesta.body.msg).toBe("OK");
        expect(respuesta.body.code).toBe(200);
        expect(respuesta.body.data.service).toBe("Huellas del Sur API");
        expect(respuesta.body.data.status).toBe("running");
    });
});