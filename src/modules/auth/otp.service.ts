import { prisma } from "../../database/prisma.js";
import {
  OTP_EXPIRY_MINUTES,
  MAX_OTP_ATTEMPTS,
} from "./constants.js";

import {
  generateOTP,
  hashOTP,
  verifyOTP,
} from "../../utils/otp.js";

import {
  generateRegistrationToken,
} from "../../utils/jwt.js";

import { sendOTPEmail } from "../../jobs/email.job.js";

import type {
  VerifyOTPInput,
  ResendOTPInput,
  SendPasswordResetOTPInput,
  VerifyPasswordResetOTPInput,
} from "./auth.types.js";
// ======================================================
// Verify Enrollment OTP
// ======================================================



export async function verifyEnrollmentOTP(
  data: VerifyOTPInput
) {
  const { enrollmentId, otp } = data;

  const enrollment =
    await prisma.pendingEnrollment.findUnique({
      where: {
        id: enrollmentId,
      },
    });

  if (!enrollment) {
    throw new Error("Enrollment not found");
  }

  if (enrollment.verifiedAt) {
    throw new Error("OTP already verified");
  }

  if (enrollment.otpExpiresAt < new Date()) {
    throw new Error("OTP expired");
  }

  if (enrollment.otpAttempts >= MAX_OTP_ATTEMPTS) {
    await prisma.pendingEnrollment.delete({
      where: {
        id: enrollment.id,
      },
    });

    throw new Error(
      "Maximum OTP attempts exceeded"
    );
  }

  const valid = verifyOTP(
    otp,
    enrollment.otpHash
  );

  if (!valid) {
    await prisma.pendingEnrollment.update({
      where: {
        id: enrollment.id,
      },
      data: {
        otpAttempts: {
          increment: 1,
        },
      },
    });

    throw new Error("Invalid OTP");
  }

  await prisma.pendingEnrollment.update({
    where: {
      id: enrollment.id,
    },
    data: {
      verifiedAt: new Date(),
    },
  });

  await prisma.auditLog.create({
    data: {
      action: "OTP_VERIFIED",

      metadata: {
        enrollmentId,
      },
    },
  });

  const registrationToken =
    generateRegistrationToken(
      enrollment.id
    );

  return {
    success: true,
    registrationToken,
  };
}

// ======================================================
// Resend Enrollment OTP
// ======================================================

export async function resendEnrollmentOTP(
  data: ResendOTPInput
) {
  const { enrollmentId } = data;

  const enrollment =
    await prisma.pendingEnrollment.findUnique({
      where: {
        id: enrollmentId,
      },
    });

  if (!enrollment) {
    throw new Error(
      "Enrollment not found"
    );
  }

  if (enrollment.verifiedAt) {
    throw new Error(
      "Enrollment already verified"
    );
  }

  const otp = generateOTP();

  const otpHash = hashOTP(otp);

  const otpExpiresAt = new Date(
    Date.now() +
      OTP_EXPIRY_MINUTES *
        60 *
        1000
  );

  await prisma.pendingEnrollment.update({
    where: {
      id: enrollment.id,
    },
    data: {
      otpHash,
      otpAttempts: 0,
      otpExpiresAt,
    },
  });

  await sendOTPEmail(
    enrollment.email,
    otp
  );

  await prisma.auditLog.create({
    data: {
      action: "OTP_RESENT",

      metadata: {
        enrollmentId,
      },
    },
  });

  return {
    success: true,

    expiresAt: otpExpiresAt,
  };
}

export async function createEnrollmentOTP(
  enrollmentId: string,
  email: string
) {
  const otp = generateOTP();

  const otpHash = hashOTP(otp);

  const otpExpiresAt = new Date(
    Date.now() +
      OTP_EXPIRY_MINUTES *
        60 *
        1000
  );

  await prisma.pendingEnrollment.update({
    where: {
      id: enrollmentId,
    },
    data: {
      otpHash,
      otpExpiresAt,
      otpAttempts: 0,
    },
  });

  await sendOTPEmail(
    email,
    otp
  );

  return {
    otpExpiresAt,
  };
}

// ======================================================
// Password Reset OTP
// ======================================================



export async function sendPasswordResetOTP(
  data: SendPasswordResetOTPInput
) {
  throw new Error(
    "Not implemented yet."
  );
}



export async function verifyPasswordResetOTP(
  data: VerifyPasswordResetOTPInput
) {
  throw new Error(
    "Not implemented yet."
  );
}