import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware";
import { ResourceController } from "../controllers/resource.controller";

const router = Router();

router.post("/", authenticate, ResourceController.create);
router.get("/my", authenticate, ResourceController.getMine);
router.patch("/:id", authenticate, ResourceController.update);
router.delete("/:id", authenticate, ResourceController.deactivate);

export default router;
