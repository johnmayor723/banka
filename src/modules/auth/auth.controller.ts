import { Request, Response, NextFunction } from "express";

import * as authService from "./auth.service.js";

export async function preRegister(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const result = await authService.preRegister(req.body);

    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

export async function verifyOTP(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const result =
      await authService.verifyOTP(req.body);

    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

export async function register(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const result =
      await authService.register(req.body);

    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}