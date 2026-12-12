import { Router } from "express";
import { refugiosMock } from "../mocks/refugios.mock";
import { RefugioMockRepository } from "../repositories/refugio.mock.repository";
import { RefugioService } from "../services/refugio.service";
import { RefugioController } from "../controllers/refugio.controller";

const repository = new RefugioMockRepository(refugiosMock);
const service = new RefugioService(repository);
const controller = new RefugioController(service);

const router = Router();

router.get("/", controller.listar);
router.get("/:id", controller.obtenerPorId);
router.post("/", controller.crear);
router.put("/:id", controller.actualizar);
router.delete("/:id", controller.eliminar);

export default router;