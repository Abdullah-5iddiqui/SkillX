import { Router } from "express";
import { z } from "zod";
import { SessionIdParamSchema, GetMessagesQuerySchema } from "@skillx/shared-contracts";
import { getSessionMessagesHandler, sendMessageHandler } from "../controllers/chatController";
import { authenticate } from "../middleware/auth";
import { validate } from "../middleware/validate";

const router = Router();

const SendMessageBodySchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, "Message content cannot be empty")
    .max(1000, "Message cannot exceed 1000 characters")
});

router.use(authenticate);

router.get(
  "/:sessionId/messages",
  validate(SessionIdParamSchema, "params"),
  validate(GetMessagesQuerySchema, "query"),
  getSessionMessagesHandler
);
router.post(
  "/:sessionId/messages",
  validate(SessionIdParamSchema, "params"),
  validate(SendMessageBodySchema, "body"),
  sendMessageHandler
);

export default router;
