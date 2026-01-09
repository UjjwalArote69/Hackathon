import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware";
import { MatchController } from "../controllers/match.controller";

const router = Router();

router.post("/run", authenticate, MatchController.run);
router.get("/my", authenticate, MatchController.getMyMatches);

export default router;
