import { UserRole } from "@prisma/client";

export interface DeviceInfo {
  ipAddress?: string;
  userAgent?: string;
  deviceId?: string;
  deviceName?: string;
  fingerprint?: string;
}

export interface AuthUser {
  id: string;
  firstName: string;
  lastName: string;

  accountNumber: string;

  email: string;
  phoneNumber: string;

  clientId: number;
  savingsAccountId: number;

  role: UserRole;
}

export interface RegistrationTokenPayload {
  enrollmentId: string;
}

export interface AccessTokenPayload {
  userId: string;
  email: string;
  role: UserRole;
}

export interface RefreshTokenPayload {
  userId: string;
}

export interface PreRegisterInput {
  accountNumber: string;
  phoneNumber: string;
  email: string;
}

export interface VerifyOTPInput {
  enrollmentId: string;
  otp: string;
}

export interface RegisterInput {
  registrationToken: string;
  password: string;
  confirmPassword: string;
}

export interface LoginInput {
  username: string;
  password: string;
}

export interface RefreshInput {
  refreshToken: string;
}

export interface LogoutInput {
  refreshToken: string;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}