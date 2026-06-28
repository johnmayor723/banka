import { Router } from "express";

import {
  preRegister,
  verifyOTP,
  register,
  login,
  refresh,
  logout,
} from "./auth.controller.js";

const router = Router();

/**
 * =====================================
 * Registration
 * =====================================
 */

router.post(
  "/preregister",
  preRegister
);

router.post(
  "/verify-otp",
  verifyOTP
);

router.post(
  "/register",
  register
);

/**
 * =====================================
 * Authentication
 * =====================================
 */

router.post(
  "/login",
  login
);

router.post(
  "/refresh",
  refresh
);

router.post(
  "/logout",
  logout
);

export default router;