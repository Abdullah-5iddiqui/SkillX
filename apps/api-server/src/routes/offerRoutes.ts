import { Router } from "express";
import { CreateSkillOfferSchema, ObjectIdParamSchema } from "@skillx/shared-contracts";
import { createOfferHandler, listOffersHandler, deleteOfferHandler } from "../controllers/offerController";
import { authenticate } from "../middleware/auth";
import { validate } from "../middleware/validate";

const router = Router();

router.get("/", listOffersHandler);
router.post("/", authenticate, validate(CreateSkillOfferSchema, "body"), createOfferHandler);
router.delete("/:id", authenticate, validate(ObjectIdParamSchema, "params"), deleteOfferHandler);

export default router;
