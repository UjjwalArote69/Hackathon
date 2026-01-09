import { Router } from "express";
import { NGOController } from "../controllers/ngo.controller";
import { authenticate } from "../middleware/auth.middleware";

const router = Router();

router.get("/me", authenticate, NGOController.getMe);

export default router;
