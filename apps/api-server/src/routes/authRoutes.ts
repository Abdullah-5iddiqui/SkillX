import { Router } from "express";
import { RequestOtpSchema, VerifyOtpSchema } from "@skillx/shared-contracts";
import { requestOtp, verifyOtpHandler, getMe } from "../controllers/authController";
import { validate } from "../middleware/validate";
import { authenticate } from "../middleware/auth";
import { createRateLimiter } from "../middleware/rateLimit";

const router = Router();
const authRateLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 10,
  message: "Too many authentication attempts. Please wait a minute and try again."
});

router.post("/request-otp", authRateLimiter, validate(RequestOtpSchema, "body"), requestOtp);
router.post("/verify-otp", authRateLimiter, validate(VerifyOtpSchema, "body"), verifyOtpHandler);
router.get("/me", authenticate, getMe);

export default router;
