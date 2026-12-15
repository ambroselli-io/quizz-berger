import dayjs from "dayjs";

const PORT = process.env.PORT || 5179;
const SECRET = process.env.SECRET || "not_so_secret";
const ENVIRONMENT = process.env.NODE_ENV;
const SENTRY_DSN = process.env.SENTRY_DSN;
const WHITE_LIST_DOMAINS = process.env.WHITE_LIST_DOMAINS;
// Proton Mail address that sends the admin notifications (see utils/admin-email.ts); the password is an SMTP token.
const SMTP_HOST = "smtp.protonmail.ch";
const SMTP_USER = process.env.SMTP_USER || "quizz-du-berger@ambroselli.io";
const SMTP_PASSWORD = process.env.SMTP_PASSWORD;
const EMAIL_1 = process.env.EMAIL_1;
const buildId = JSON.stringify(`${dayjs().format("DD-MM-YYYY")} vers ${dayjs().format("HH")}:00`);
const VERSION = buildId;
// Absolute links in e-mails (the request host is not trusted for that).
const API_URL = process.env.API_URL || (ENVIRONMENT === "production" ? "https://api.quizz-du-berger.com" : "http://localhost:5179");

export { PORT, SECRET, ENVIRONMENT, SENTRY_DSN, WHITE_LIST_DOMAINS, SMTP_HOST, SMTP_USER, SMTP_PASSWORD, EMAIL_1, VERSION, API_URL };
