import { UserRole } from "@prisma/client";

/**
 * JWT Access Token Payload
 * Stored inside the short-lived access token.
 */
export interface AccessTokenPayload {
  userId: string;
  email: string;
  role: UserRole;
}

/**
 * JWT Refresh Token Payload
 * Stored inside the refresh token.
 */
export interface RefreshTokenPayload {
  userId: string;
  familyId?: string;
  sessionId?: string;
}

/**
 * Registration Token Payload
 * Generated only after successful OTP verification.
 * Used to complete Internet Banking registration.
 */
export interface RegistrationTokenPayload {
  enrollmentId: string;
}

/**
 * Authenticated User
 * Returned after login/registration.
 */
export interface AuthUser {
  id: string;

  firstName: string;
  lastName: string;

  email: string;
  phoneNumber: string;

  accountNumber: string;

  role: UserRole;

  clientId: number;
  savingsAccountId: number;

  isEmailVerified: boolean;
  isPhoneVerified: boolean;

  twoFactorEnabled: boolean;
}

/**
 * Device information captured during login.
 */
export interface DeviceInfo {
  deviceId?: string;

  fingerprint?: string;

  deviceName?: string;

  userAgent?: string;

  ipAddress?: string;
}

/**
 * Successful Authentication Response
 */
export interface AuthResponse {
  success: boolean;

  accessToken: string;

  refreshToken: string;

  user: AuthUser;
}

/**
 * OTP Verification Response
 */
export interface OTPVerificationResponse {
  success: boolean;

  registrationToken: string;
}

/**
 * Pre-registration Response
 */
export interface PreRegistrationResponse {
  success: boolean;

  enrollmentId: string;

  firstName: string;

  lastName: string;

  expiresAt: Date;
}


/**
 * ==========================================
 * PRE-REGISTRATION
 * ==========================================
 */

export interface PreRegisterInput {
  accountNumber: string;
  phoneNumber: string;
  email: string;
}

/**
 * ==========================================
 * OTP
 * ==========================================
 */

export interface VerifyOTPInput {
  enrollmentId: string;
  otp: string;
}

export interface ResendOTPInput {
  enrollmentId: string;
}

/**
 * ==========================================
 * COMPLETE REGISTRATION
 * ==========================================
 */

export interface RegisterInput {
  registrationToken: string;
  password: string;
  confirmPassword: string;
}

/**
 * ==========================================
 * LOGIN
 * ==========================================
 */

export interface LoginInput {
  username: string;
  password: string;

  ipAddress?: string;
  userAgent?: string;
  deviceId?: string;
  deviceName?: string;
}

/**
 * ==========================================
 * REFRESH TOKEN
 * ==========================================
 */

export interface RefreshTokenInput {
  refreshToken: string;

  ipAddress?: string;
  userAgent?: string;
  deviceId?: string;
}

/**
 * ==========================================
 * PASSWORD RESET
 * ==========================================
 */

export  interface SendPasswordResetOTPInput {
  email: string;
}

 export interface VerifyPasswordResetOTPInput {
  userId: string;
  otp: string;
}

/**
 * ==========================================
 * LOGOUT
 * ==========================================
 */

export interface LogoutInput {
  refreshToken: string;
}

/**
 * ==========================================
 * DEVICE INFORMATION
 * ==========================================
 */

export interface DeviceInfo {
  deviceId?: string;
  deviceName?: string;
  fingerprint?: string;
  ipAddress?: string;
  userAgent?: string;
}

/**
 * ==========================================
 * JWT PAYLOADS
 * ==========================================
 */

export interface AccessTokenPayload {
  userId: string;
  email: string;
  role: UserRole;
}

export interface RefreshTokenPayload {
  userId: string;
}

export interface RegistrationTokenPayload {
  enrollmentId: string;
}

/**
 * ==========================================
 * AUTH USER
 * ==========================================
 */

export interface AuthUser {
  id: string;

  firstName: string;
  lastName: string;

  email: string;
  phoneNumber: string;

  accountNumber: string;

  role: UserRole;

  clientId: number;
  savingsAccountId: number;

  twoFactorEnabled: boolean;
}