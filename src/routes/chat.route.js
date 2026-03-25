import { Router } from "express";
import { sendMessage, getMessages } from "../controllers/chat.controller.js";
import { authUser } from "../middlewares/auth.middleware.js";

const router = Router();

//post a message
router.post('/message', authUser, sendMessage)

//get messages of a chat
router.get('/:chatId/messages', authUser, getMessages)


export default router;