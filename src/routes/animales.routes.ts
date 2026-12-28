import { Router } from "express";
import { animalesMock } from "../mocks/animales.mock";
import { refugiosMock } from "../mocks/refugios.mock";
import { AnimalMockRepository } from "../repositories/animal.mock.repository";
import { RefugioMockRepository } from "../repositories/refugio.mock.repository";
import { AnimalService } from "../services/animal.service";
import { AnimalController } from "../controllers/animal.controller";

const repository = new AnimalMockRepository(animalesMock);
const refugiosRepository = new RefugioMockRepository(refugiosMock);
const service = new AnimalService(repository, refugiosRepository);
const controller = new AnimalController(service);

const router = Router();
router.get("/", controller.listar);
router.get("/:id", controller.obtenerPorId);
router.post("/", controller.crear);
router.put("/:id", controller.actualizar);
router.delete("/:id", controller.eliminar);

export default router;
