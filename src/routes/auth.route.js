import { Router } from "express";
import { registerUser , loginUser, getUser } from "../controllers/auth.controller.js";
import { authUser } from "../middlewares/auth.middleware.js";

const router = Router();

router.post("/register", registerUser)
router.post("/login", loginUser)
router.get("/get-user", authUser, getUser)

export default router;