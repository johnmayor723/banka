import jwt from "jsonwebtoken";
import type { Secret, SignOptions } from "jsonwebtoken";

export interface JwtPayload {
  userId: string;
  email: string;
  role: string;
}

export function generateAccessToken(payload: JwtPayload) {
  const options: SignOptions = {
    expiresIn: "15m",
  };

  return jwt.sign(
    payload,
    process.env.JWT_ACCESS_SECRET as Secret,
    options
  );
}

export function generateRefreshToken(payload: JwtPayload) {
  const options: SignOptions = {
    expiresIn: "7d",
  };

  return jwt.sign(
    payload,
    process.env.JWT_REFRESH_SECRET as Secret,
    options
  );
}

export function verifyAccessToken(token: string) {
  return jwt.verify(
    token,
    process.env.JWT_ACCESS_SECRET as Secret
  );
}

export function verifyRefreshToken(token: string) {
  return jwt.verify(
    token,
    process.env.JWT_REFRESH_SECRET as Secret
  );
}

export function generateRegistrationToken(
  enrollmentId: string
) {
  return jwt.sign(
    {
      enrollmentId,
      purpose: "REGISTER",
    },
    process.env.JWT_ACCESS_SECRET!,
    {
      expiresIn: "15m",
    }
  );
}

export function verifyRegistrationToken(
  token: string
) {
  return jwt.verify(
    token,
    process.env.JWT_REGISTRATION_SECRET!
  ) as {
    enrollmentId: string;
  };
}