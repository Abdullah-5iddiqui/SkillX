import { Router } from "express";
import { z } from "zod";
import { CreateReviewSchema } from "@skillx/shared-contracts";
import { createReviewHandler, getUserReviewsHandler } from "../controllers/reviewController";
import { authenticate } from "../middleware/auth";
import { validate } from "../middleware/validate";

const router = Router();
const UserIdParamSchema = z.object({
  userId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid user ID format")
});

// Submit Review (Authenticated)
router.post("/", authenticate, validate(CreateReviewSchema, "body"), createReviewHandler);

// Public / Authenticated view of student reviews
router.get("/user/:userId", validate(UserIdParamSchema, "params"), getUserReviewsHandler);

export default router;
