
import { Twilio } from "twilio";

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const verifyServiceSid = process.env.TWILIO_VERIFY_SERVICE_SID;

if (!accountSid || !authToken || !verifyServiceSid) {
  throw new Error("Twilio environment variables are not set.");
}

const twilioClient = new Twilio(accountSid, authToken);
const verifyService = twilioClient.verify.v2.services(verifyServiceSid);

export async function sendVerificationCode(to: string) {
  try {
    const verification = await verifyService.verifications.create({
      to,
      channel: "sms",
    });
    return verification.status;
  } catch (error) {
    console.error("Error sending Twilio verification code:", error);
    throw new Error("Failed to send verification code.");
  }
}

export async function checkVerificationCode(to: string, code: string) {
  try {
    const verificationCheck = await verifyService.verificationChecks.create({
      to,
      code,
    });
    return verificationCheck.status === "approved";
  } catch (error) {
    console.error("Error checking Twilio verification code:", error);
    return false;
  }
}
