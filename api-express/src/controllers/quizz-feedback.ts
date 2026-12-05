import express from "express";
import passport from "passport";
import { Prisma, type User } from "@prisma/client";
import prisma from "~/prisma";
import { catchErrors } from "~/utils/error";
import { quizzFeedbackLimiter } from "~/utils/rate-limit";
import candidatesAnswers from "~/shared/candidates-answers.json";

// "Ce quiz vous a plu ?" on /result. The click on a rating creates the row, so a rating counts even when
// "Envoyer mon avis" is never pressed; changing the rating or adding a comment updates that same row.
const router = express.Router();

const MAX_RATING = 4;
const MAX_COMMENT_LENGTH = 2000;
// "Qu'est-ce qui vous a manqué ?" (below 4/5). Same keys as MISSING in app-tanstack and expo QuizzFeedback.tsx.
const MISSING_KEYS = ["questions", "impartialite", "trop-de-candidats", "convictions", "correspondance", "autre"];

const CANDIDATE_IDS = new Set(candidatesAnswers.map((candidate) => candidate.id));

const optionalUser = (req: express.Request, res: express.Response, next: express.NextFunction) =>
  passport.authenticate("user", { session: false }, (_err: unknown, user: User | false) => {
    if (user) req.user = user;
    next();
  })(req, res, next);

const parseRating = (value: unknown) =>
  Number.isInteger(value) && (value as number) >= 0 && (value as number) <= MAX_RATING ? (value as number) : null;

const parseMissing = (value: unknown) => (Array.isArray(value) ? MISSING_KEYS.filter((key) => value.includes(key)) : null);

const parseComment = (value: unknown) => (typeof value === "string" && value.trim() ? value.trim().slice(0, MAX_COMMENT_LENGTH) : null);

router.post(
  "/",
  quizzFeedbackLimiter,
  optionalUser,
  catchErrors(async (req: express.Request, res: express.Response) => {
    const rating = parseRating(req.body.rating);
    if (rating === null) {
      res.status(400).send({ ok: false, error: "rating must be an integer between 0 and 4" });
      return;
    }
    const answersCount = Number.isInteger(req.body.answersCount) ? Math.max(0, req.body.answersCount) : 0;
    const user = req.user as User | undefined;
    const feedback = await prisma.quizzFeedback.create({
      data: { rating, answersCount, comment: parseComment(req.body.comment), userId: user?.id ?? null },
    });
    res.status(200).send({ ok: true, data: { id: feedback.id } });
  }),
);

// The id is an unguessable uuid only the page that created the row knows: it is the only credential.
router.put(
  "/:id",
  quizzFeedbackLimiter,
  catchErrors(async (req: express.Request, res: express.Response) => {
    const data: { rating?: number; comment?: string | null; missing?: string[]; expectedCandidate?: string | null } = {};
    if (req.body.rating !== undefined) {
      const rating = parseRating(req.body.rating);
      if (rating === null) {
        res.status(400).send({ ok: false, error: "rating must be an integer between 0 and 4" });
        return;
      }
      data.rating = rating;
    }
    if (req.body.comment !== undefined) data.comment = parseComment(req.body.comment);
    if (req.body.missing !== undefined) {
      const missing = parseMissing(req.body.missing);
      if (missing === null) {
        res.status(400).send({ ok: false, error: "missing must be an array" });
        return;
      }
      data.missing = missing;
      if (!missing.includes("correspondance")) data.expectedCandidate = null;
    }
    if (req.body.expectedCandidate !== undefined) {
      const expectedCandidate = req.body.expectedCandidate;
      if (expectedCandidate !== null && !CANDIDATE_IDS.has(expectedCandidate)) {
        res.status(400).send({ ok: false, error: "unknown candidate" });
        return;
      }
      data.expectedCandidate = expectedCandidate;
    }
    const { count } = await prisma.quizzFeedback.updateMany({ where: { id: String(req.params.id) }, data });
    if (!count) {
      res.status(404).send({ ok: false, error: "feedback not found" });
      return;
    }
    res.status(200).send({ ok: true });
  }),
);

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const parisDay = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Paris" });
const local = Prisma.sql`(f."createdAt" AT TIME ZONE 'UTC' AT TIME ZONE 'Europe/Paris')`;

// Dashboard of /avis (admin). Without `from`, it covers everything since the first rating.
router.get(
  "/stats",
  passport.authenticate("admin", { session: false }),
  catchErrors(async (req: express.Request, res: express.Response) => {
    const from = DAY.test(String(req.query.from)) ? String(req.query.from) : null;
    const to = DAY.test(String(req.query.to)) ? String(req.query.to) : parisDay.format(new Date());
    const filters = [Prisma.sql`f."createdAt" < ((${to}::date + 1)::timestamp AT TIME ZONE 'Europe/Paris' AT TIME ZONE 'UTC')`];
    if (from) filters.push(Prisma.sql`f."createdAt" >= (${from}::date::timestamp AT TIME ZONE 'Europe/Paris' AT TIME ZONE 'UTC')`);
    const where = Prisma.join(filters, " AND ");
    const bucket =
      from && from === to ? Prisma.sql`to_char(date_trunc('hour', ${local}), 'YYYY-MM-DD HH24:00')` : Prisma.sql`to_char(${local}, 'YYYY-MM-DD')`;
    const answersBracket = Prisma.sql`CASE
      WHEN f."answersCount" < 20 THEN 0 WHEN f."answersCount" < 50 THEN 1 WHEN f."answersCount" < 100 THEN 2
      WHEN f."answersCount" < 200 THEN 3 ELSE 4 END`;

    type Row = Record<string, string | number | null>;
    const [[totals], ratings, timeline, byAnswers, byPlatform, missing, expectedCandidates, comments, [first]] = await Promise.all([
      prisma.$queryRaw<Row[]>`
        SELECT COUNT(*)::int AS "count", ROUND(AVG(f."rating") + 1, 2)::float AS "average",
          (COUNT(*) FILTER (WHERE f."comment" IS NOT NULL))::int AS "comments",
          (COUNT(*) FILTER (WHERE f."rating" >= 3))::int AS "positive"
        FROM "QuizzFeedback" f WHERE ${where}`,
      prisma.$queryRaw<Row[]>`
        SELECT f."rating" AS "rating", COUNT(*)::int AS "count" FROM "QuizzFeedback" f WHERE ${where} GROUP BY 1 ORDER BY 1`,
      prisma.$queryRaw<Row[]>`
        SELECT ${bucket} AS "bucket", COUNT(*)::int AS "count", ROUND(AVG(f."rating") + 1, 2)::float AS "average"
        FROM "QuizzFeedback" f WHERE ${where} GROUP BY 1 ORDER BY 1`,
      prisma.$queryRaw<Row[]>`
        SELECT ${answersBracket} AS "bracket", COUNT(*)::int AS "count", ROUND(AVG(f."rating") + 1, 2)::float AS "average"
        FROM "QuizzFeedback" f WHERE ${where} GROUP BY 1 ORDER BY 1`,
      prisma.$queryRaw<Row[]>`
        SELECT COALESCE(u."platform", 'inconnu') AS "name", COUNT(*)::int AS "count", ROUND(AVG(f."rating") + 1, 2)::float AS "average"
        FROM "QuizzFeedback" f LEFT JOIN "User" u ON u."id" = f."userId" WHERE ${where} GROUP BY 1 ORDER BY 2 DESC`,
      prisma.$queryRaw<Row[]>`
        SELECT m AS "key", COUNT(*)::int AS "count",
          (SELECT COUNT(*)::int FROM "QuizzFeedback" f WHERE ${where} AND cardinality(f."missing") > 0) AS "answered"
        FROM "QuizzFeedback" f, unnest(f."missing") m WHERE ${where} GROUP BY 1 ORDER BY 2 DESC`,
      prisma.$queryRaw<Row[]>`
        SELECT f."expectedCandidate" AS "id", COUNT(*)::int AS "count" FROM "QuizzFeedback" f
        WHERE ${where} AND f."expectedCandidate" IS NOT NULL GROUP BY 1 ORDER BY 2 DESC`,
      prisma.$queryRaw<Row[]>`
        SELECT f."id", to_char(${local}, 'YYYY-MM-DD HH24:MI') AS "date", f."rating" + 1 AS "rating", f."comment",
          f."missing", f."expectedCandidate", f."answersCount", u."pseudo"
        FROM "QuizzFeedback" f LEFT JOIN "User" u ON u."id" = f."userId"
        WHERE ${where} AND f."comment" IS NOT NULL ORDER BY f."createdAt" DESC LIMIT 300`,
      prisma.$queryRaw<Row[]>`SELECT to_char(MIN(${local}), 'YYYY-MM-DD') AS "day" FROM "QuizzFeedback" f`,
    ]);

    res.status(200).send({
      ok: true,
      data: {
        from,
        to,
        firstDay: first?.day ?? null,
        totals,
        ratings,
        timeline,
        byAnswers,
        byPlatform,
        missing,
        expectedCandidates,
        comments,
      },
    });
  }),
);

export default router;
