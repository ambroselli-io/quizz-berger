import nodemailer, { type Transporter } from "nodemailer";
import type Mail from "nodemailer/lib/mailer";
import { EMAIL_1, ENVIRONMENT, SMTP_HOST, SMTP_PASSWORD, SMTP_USER } from "~/config";
import { capture } from "~/utils/sentry";

// Sent through Proton SMTP submission: the From must be the address the token was generated for.
let transporter: Transporter | null = null;
const getTransporter = () => {
  transporter ??= nodemailer.createTransport({
    host: SMTP_HOST,
    port: 587,
    secure: false,
    requireTLS: true,
    auth: { user: SMTP_USER, pass: SMTP_PASSWORD },
  });
  return transporter;
};

// An object, so the tests can spy on it.
export const mailer = {
  send: (message: Mail.Options) => getTransporter().sendMail(message),
};

// Plain-text notification to the site owner. Returns false when the SMTP server did not accept it.
export const sendAdminEmail = async (subject: string, text: string, replyTo?: string) => {
  const message: Mail.Options = {
    from: { name: "Le Quizz du Berger", address: SMTP_USER! },
    to: EMAIL_1,
    subject,
    text,
    ...(replyTo ? { replyTo } : {}),
  };
  if (ENVIRONMENT === "development" && !SMTP_PASSWORD) {
    console.log("[dev] sendAdminEmail", message);
    return true;
  }
  try {
    await mailer.send(message);
    return true;
  } catch (err) {
    capture(err, { extra: { subject } });
    return false;
  }
};
