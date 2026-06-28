import { z } from "zod";

export const preRegisterSchema =
  z.object({
    accountNumber: z.string(),

    phoneNumber: z.string(),

    email: z.string().email(),
  });

export const verifyOtpSchema =
  z.object({
    email: z.string().email(),
    otp: z.string(),
  });

export const registerSchema =
  z.object({
    email: z.string().email(),

    password: z.string().min(8),
  });

export const loginSchema =
  z.object({
    email: z.string().email(),

    password: z.string(),
  });