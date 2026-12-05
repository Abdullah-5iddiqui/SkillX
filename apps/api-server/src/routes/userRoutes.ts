import { Router } from "express";
import { z } from "zod";
import { UpdateProfileSchema, SearchSkillsSchema } from "@skillx/shared-contracts";
import { updateProfile, searchSkills } from "../controllers/userController";
import { getUserReviewsHandler } from "../controllers/reviewController";
import { validate } from "../middleware/validate";
import { authenticate } from "../middleware/auth";

const router = Router();
const UserIdParamSchema = z.object({
  userId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid user ID format")
});

router.put("/profile", authenticate, validate(UpdateProfileSchema, "body"), updateProfile);
router.get("/search", validate(SearchSkillsSchema, "query"), searchSkills);
router.get("/:userId/reviews", validate(UserIdParamSchema, "params"), getUserReviewsHandler);

export default router;
