import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware";
import { NeedController } from "../controllers/need.controller";

const router = Router();

router.post("/", authenticate, NeedController.create);
router.get("/my", authenticate, NeedController.getMine);
router.patch("/:id", authenticate, NeedController.update);
router.delete("/:id", authenticate, NeedController.deactivate);

export default router;
