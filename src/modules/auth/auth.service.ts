import argon2 from "argon2";
import crypto from "crypto";

import { prisma } from "../../database/prisma.js";


import {
  generateOTP,
  hashOTP,
} from "../../utils/otp.js";
import {
  verifyRegistrationToken,
  generateAccessToken,
  generateRefreshToken,
} from "../../utils/jwt.js";

import { hashRefreshToken } from "../../utils/hash.js";

interface RegisterInput {
  registrationToken: string;
  password: string;
  confirmPassword: string;
}


import { sendOTPEmail } from "../../jobs/email.job.js";

import { findSavingsAccount } from "../../integrations/fineract/fineract.account.service.js";

interface PreRegisterInput {
  accountNumber: string;
  phoneNumber: string;
  email: string;
}

import {
  generateRegistrationToken,
} from "../../utils/jwt.js";

interface VerifyOTPInput {
  enrollmentId: string;
  otp: string;
}

export async function preRegister(
  data: PreRegisterInput
) {
  const {
    accountNumber,
    phoneNumber,
    email,
  } = data;

  // Lookup account in Fineract
  const result =
    await findSavingsAccount(accountNumber);

  if (!result) {
    throw new Error("Account not found");
  }

  const { client } = result;

  const normalizedPhone =
    phoneNumber.trim();

  const normalizedEmail =
    email.toLowerCase().trim();

  //
  // Verify Phone Number
  //

  if (
    client.mobileNo &&
    client.mobileNo.trim() !== normalizedPhone
  ) {
    throw new Error(
      "Phone number does not match account records"
    );
  }

  //
  // Verify Email
  //

  if (
    client.emailAddress &&
    client.emailAddress.toLowerCase().trim() !==
      normalizedEmail
  ) {
    throw new Error(
      "Email address does not match account records"
    );
  }

  //
  // Already Registered?
  //

  const existingUser =
    await prisma.user.findFirst({
      where: {
        OR: [
          {
            accountNumber,
          },
          {
            email: normalizedEmail,
          },
          {
            phoneNumber:
              normalizedPhone,
          },
        ],
      },
    });

  if (existingUser) {
    throw new Error(
      "Internet banking already activated"
    );
  }

  //
  // Existing Pending Enrollment?
  //

  const existingEnrollment =
    await prisma.pendingEnrollment.findFirst({
      where: {
        accountNumber,
        verifiedAt: null,
      },
    });

  if (existingEnrollment) {
    throw new Error(
      "Enrollment already in progress"
    );
  }

  //
  // Generate OTP
  //

  const otp =
    generateOTP();

  const otpHash =
    hashOTP(otp);

  const otpExpiresAt =
    new Date(
      Date.now() +
        10 * 60 * 1000
    );

  //
  // Save Pending Enrollment
  //

  const enrollment =
    await prisma.pendingEnrollment.create({
      data: {
        accountNumber,

        firstName:
          client.firstname,

        lastName:
          client.lastname,

        email: normalizedEmail,

        phoneNumber:
          normalizedPhone,

        otpHash,

        otpExpiresAt,
      },
    });

  //
  // Audit Log
  //

  await prisma.auditLog.create({
    data: {
      action:
        "REGISTRATION_STARTED",

      metadata: {
        accountNumber,
        phoneNumber:
          normalizedPhone,
        email:
          normalizedEmail,
      },
    },
  });

  //
  // Send OTP
  //

  await sendOTPEmail(
    normalizedEmail,
    otp
  );

  return {
    success: true,

    enrollmentId:
      enrollment.id,

    firstName:
      enrollment.firstName,

    lastName:
      enrollment.lastName,

    expiresAt:
      otpExpiresAt,
  };
}

export async function verifyEnrollmentOTP(
  data: VerifyOTPInput
) {
  const {
    enrollmentId,
    otp,
  } = data;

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
      "OTP already verified"
    );
  }

  if (
    enrollment.otpExpiresAt <
    new Date()
  ) {
    throw new Error(
      "OTP expired"
    );
  }

  if (
    enrollment.otpAttempts >= 5
  ) {
    await prisma.pendingEnrollment.delete({
      where: {
        id: enrollment.id,
      },
    });

    throw new Error(
      "Maximum OTP attempts exceeded"
    );
  }

  const valid =
    verifyOTP(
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

    throw new Error(
      "Invalid OTP"
    );
  }

  await prisma.pendingEnrollment.update({
    where: {
      id: enrollment.id,
    },
    data: {
      verifiedAt:
        new Date(),
    },
  });

  await prisma.auditLog.create({
    data: {
      action:
        "OTP_VERIFIED",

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

export async function completeRegistration(
  data: RegisterInput
) {
  const {
    registrationToken,
    password,
    confirmPassword,
  } = data;

  if (password !== confirmPassword) {
    throw new Error("Passwords do not match");
  }

  const payload =
    verifyRegistrationToken(registrationToken);

  const enrollment =
    await prisma.pendingEnrollment.findUnique({
      where: {
        id: payload.enrollmentId,
      },
    });

  if (!enrollment) {
    throw new Error("Enrollment not found");
  }

  if (!enrollment.verifiedAt) {
    throw new Error("OTP not verified");
  }

  if (enrollment.expiresAt < new Date()) {
    throw new Error("Enrollment expired");
  }

  const passwordHash =
    await argon2.hash(password);

  const user =
    await prisma.user.create({
      data: {
        firstName: enrollment.firstName,
        lastName: enrollment.lastName,

        accountNumber:
          enrollment.accountNumber,

        email: enrollment.email,

        phoneNumber:
          enrollment.phoneNumber,

        clientId:
          enrollment.clientId,

        savingsAccountId:
          enrollment.savingsAccountId,

        passwordHash,

        isEmailVerified: true,
        isPhoneVerified: true,
      },
    });

  await prisma.passwordHistory.create({
    data: {
      userId: user.id,
      passwordHash,
    },
  });

  const accessToken =
    generateAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

  const refreshToken =
    generateRefreshToken({
      userId: user.id,
    });

  const familyId =
    crypto.randomUUID();

  await prisma.refreshToken.create({
    data: {
      userId: user.id,

      tokenHash:
        hashRefreshToken(refreshToken),

      familyId,

      expiresAt: new Date(
        Date.now() +
          1000 *
            60 *
            60 *
            24 *
            30
      ),
    },
  });

  await prisma.auditLog.create({
    data: {
      userId: user.id,

      action:
        "USER_REGISTERED",

      severity: "INFO",

      metadata: {
        accountNumber:
          user.accountNumber,
      },
    },
  });

  await prisma.pendingEnrollment.delete({
    where: {
      id: enrollment.id,
    },
  });

  return {
    success: true,

    accessToken,

    refreshToken,

    user: {
      id: user.id,

      firstName:
        user.firstName,

      lastName:
        user.lastName,

      accountNumber:
        user.accountNumber,

      email:
        user.email,
    },
  };
}