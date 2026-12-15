import express from "express";
const router = express.Router();
import { catchErrors } from "../utils/error";
import { feedbackLimiter } from "../utils/rate-limit";
import { sendAdminEmail } from "../utils/admin-email";

router.post(
  "/",
  feedbackLimiter,
  catchErrors(async (req: express.Request, res: express.Response) => {
    const { text, subject, email } = req.body;
    const replyTo = email && typeof email === "string" && email.includes("@") ? email.trim() : undefined;
    const ok = await sendAdminEmail(String(subject ?? ""), String(text ?? ""), replyTo);
    res.status(200).send({ ok });
  }),
);

export default router;
