import crypto from "crypto";

export function generateOTP(length = 6) {
  const digits = "0123456789";

  let otp = "";

  for (let i = 0; i < length; i++) {
    otp += digits[
      Math.floor(Math.random() * digits.length)
    ];
  }

  return otp;
}

export function hashOTP(otp: string) {
  return crypto
    .createHash("sha256")
    .update(otp)
    .digest("hex");
}

export function verifyOTP(
  plainOtp: string,
  hashedOtp: string
) {
  const incomingHash = hashOTP(plainOtp);

  return crypto.timingSafeEqual(
    Buffer.from(incomingHash),
    Buffer.from(hashedOtp)
  );
}