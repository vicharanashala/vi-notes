import nodemailer from "nodemailer";
import { ENV } from "../env";

export async function sendNoReplyMail({
  sendTo,
  subject,
  html,
  fromName = "Vi Notes Team",
}: {
  sendTo: string;
  subject: string;
  html: string;
  fromName?: string;
}) {
  if (!sendTo || !subject || !html) {
    console.error("Missing Parameters in sendMail");
    return { success: false, error: "Missing required parameters" };
  }

  const transporter = nodemailer.createTransport({
    host: ENV.SMTP_HOST,
    port: ENV.SMTP_PORT,
    auth: {
      user: ENV.SMTP_EMAIL,
      pass: ENV.SMTP_EMAIL_PASSWORD,
    },
  });

  try {
    // Verify SMTP connection
    await transporter.verify();

    // Send email
    const info = await transporter.sendMail({
      from: `"${fromName}" <${ENV.SMTP_EMAIL}>`,
      to: sendTo,
      subject: subject,
      html: html,
    });
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error("Email sending failed:", error);

    let errorMessage = "Something went wrong while sending the email.";

    // Narrow unknown → object
    if (typeof error === "object" && error !== null) {
      const maybeErr = error as { responseCode?: number; message?: string };

      if (maybeErr.responseCode === 550) {
        errorMessage = "Invalid recipient email address.";
      } else if (maybeErr.responseCode === 535) {
        errorMessage = "Authentication failed. Check SMTP credentials.";
      } else if (maybeErr.message?.includes("getaddrinfo ENOTFOUND")) {
        errorMessage = "SMTP server not found. Check SMTP_HOST.";
      }
    }

    return { success: false, error: errorMessage };
  }
}
