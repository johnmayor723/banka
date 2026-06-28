import type {
  Request,
  Response,
  NextFunction,
} from "express";

import { redis } from "../config/redis.js";

const IDEMPOTENCY_TTL = 60 * 60; // 1 hour

export const idempotencyMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const key = req.header("Idempotency-Key");

  if (!key) {
    return res.status(400).json({
      success: false,
      message: "Idempotency-Key header is required",
    });
  }

  const redisKey = `idempotency:${key}`;

  const existing = await redis.get(redisKey);

  if (existing) {
    return res.status(200).json(JSON.parse(existing));
  }

  const originalJson = res.json.bind(res);

  res.json = (body: any) => {
    redis.set(
      redisKey,
      JSON.stringify(body),
      "EX",
      IDEMPOTENCY_TTL
    );

    return originalJson(body);
  };

  next();
};