import rateLimit from "express-rate-limit";

export const loginRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,

  max: 5,

  message: {
    success: false,
    message: "Too many login attempts",
  },
});
//registeration rate limit
export const registrationRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000,

  max: 3,
});
//OTP Rate Limiting
export const otpRateLimit = rateLimit({
  windowMs: 5 * 60 * 1000,

  max: 5,
});
