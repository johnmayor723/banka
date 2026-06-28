import { prisma } from "../../database/prisma.js";

import {
  generateOTP,
  hashOTP,
} from "../../utils/otp.js";

import { sendOTPEmail } from "../../jobs/email.job.js";

import { findSavingsAccount } from "../../integrations/fineract/fineract.account.service.js";

import {
  OTP_EXPIRY_MINUTES,
} from "./constants.js";

interface PreRegisterInput {
  accountNumber: string;
  phoneNumber: string;
  email: string;
}

export async function preRegister(
  data: PreRegisterInput
) {
  const {
    accountNumber,
    phoneNumber,
    email,
  } = data;

  //--------------------------------------------------
  // Normalize Input
  //--------------------------------------------------

  const normalizedAccount =
    accountNumber.trim();

  const normalizedPhone =
    phoneNumber.trim();

  const normalizedEmail =
    email.toLowerCase().trim();

  //--------------------------------------------------
  // Lookup Account In Fineract
  //--------------------------------------------------

  const result =
    await findSavingsAccount(
      normalizedAccount
    );

  if (!result) {
    throw new Error(
      "Account not found"
    );
  }

  const {
    account,
    client,
  } = result;

  //--------------------------------------------------
  // Verify Phone Number
  //--------------------------------------------------

  if (
    client.mobileNo &&
    client.mobileNo.trim() !==
      normalizedPhone
  ) {
    throw new Error(
      "Phone number does not match account records"
    );
  }

  //--------------------------------------------------
  // Verify Email
  //--------------------------------------------------

  if (
    client.emailAddress &&
    client.emailAddress
      .toLowerCase()
      .trim() !== normalizedEmail
  ) {
    throw new Error(
      "Email address does not match account records"
    );
  }

  //--------------------------------------------------
  // Already Registered?
  //--------------------------------------------------

  const existingUser =
    await prisma.user.findFirst({
      where: {
        OR: [
          {
            accountNumber:
              normalizedAccount,
          },
          {
            email:
              normalizedEmail,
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
      "Internet Banking already activated."
    );
  }

  //--------------------------------------------------
  // Existing Pending Enrollment?
  //--------------------------------------------------

  const existingEnrollment =
    await prisma.pendingEnrollment.findFirst({
      where: {
        accountNumber:
          normalizedAccount,

        verifiedAt: null,
      },
    });

  if (existingEnrollment) {
    throw new Error(
      "Enrollment already in progress."
    );
  }

  //--------------------------------------------------
  // Generate OTP
  //--------------------------------------------------

  const otp =
    generateOTP();

  const otpHash =
    hashOTP(otp);

  const otpExpiresAt =
    new Date(
      Date.now() +
        OTP_EXPIRY_MINUTES *
          60 *
          1000
    );

  //--------------------------------------------------
  // Save Pending Enrollment
  //--------------------------------------------------

  const enrollment =
    await prisma.pendingEnrollment.create({
      data: {

        clientId:
          client.id,

        savingsAccountId:
          account.id,

        accountNumber:
          normalizedAccount,

        firstName:
          client.firstname,

        lastName:
          client.lastname,

        email:
          normalizedEmail,

        phoneNumber:
          normalizedPhone,

        otpHash,

        otpExpiresAt,
      },
    });

  //--------------------------------------------------
  // Audit Log
  //--------------------------------------------------

  await prisma.auditLog.create({
    data: {
      action:
        "REGISTRATION_STARTED",

      severity:
        "INFO",

      metadata: {
        enrollmentId:
          enrollment.id,

        accountNumber:
          normalizedAccount,

        clientId:
          client.id,

        savingsAccountId:
          account.id,
      },
    },
  });

  //--------------------------------------------------
  // Send OTP
  //--------------------------------------------------

  await sendOTPEmail(
    normalizedEmail,
    otp
  );

  //--------------------------------------------------
  // Response
  //--------------------------------------------------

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