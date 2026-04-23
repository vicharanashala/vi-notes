import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { twoFactor, emailOTP, admin as adminPlugin } from "better-auth/plugins";
import { getMongoClient } from "./lib/mongodb";
import { ENV } from "./env";
import { sendNoReplyMail } from "./lib/sendMail";
import { ac, roles } from "@repo/auth";

// MongoDB
const db = getMongoClient(ENV.MONGODB_URI).db(ENV.DATABASE_NAME);

// Auth config
export const auth = betterAuth({
  appName: "Vi Notes",
  baseURL: ENV.BACKEND_URL,
  trustedOrigins: [ENV.FRONTEND_URL],

  database: mongodbAdapter(db),

  account: {
    accountLinking: { enabled: true },
  },

  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    onExistingUserSignUp: async ({ user }) => {
      await sendNoReplyMail({
        sendTo: user.email,
        subject: "Sign-up attempt with your email",
        html: "Someone tried to create an account using your email address. If this was you, try signing in instead. If not, you can safely ignore this email.",
      });
    },
  },

  socialProviders: {
    google: {
      clientId: ENV.AUTH_GOOGLE_ID,
      clientSecret: ENV.AUTH_GOOGLE_SECRET,
    },
  },

  emailVerification: {
    sendVerificationEmail: async ({ user, url }) => {
      try {
        await sendNoReplyMail({
          sendTo: user.email,
          subject: "Verify your email address",
          html: `
            <p>Hello ${user.name ?? ""},</p>
            <p>Please verify your email by clicking the link below:</p>
            <a href="${url}">${url}</a>
          `,
        });
      } catch (error) {
        console.error("Verify email send failed", error);
      }
    },

    sendOnSignUp: true,
    sendOnSignIn: true,

    autoSignInAfterVerification: true,
  },

  plugins: [
    twoFactor(),
    emailOTP({
      disableSignUp: false,

      async sendVerificationOTP({ email, otp, type }) {
        let subject = "Your verification code";
        const html = `<strong>${otp}</strong>`;

        if (type === "sign-in") subject = "Sign-in verification code";
        else if (type === "email-verification") subject = "Verify your email";
        else if (type === "forget-password") subject = "Reset your password";

        try {
          await sendNoReplyMail({ sendTo: email, subject, html });
        } catch (error) {
          console.error("OTP email send failed", error);
        }
      },
    }),

    adminPlugin({ ac, roles }),
  ],
});

export type Session = typeof auth.$Infer.Session;
