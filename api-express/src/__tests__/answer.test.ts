import { describe, it, expect } from "vitest";
import prisma from "~/prisma";
import candidatesAnswers from "~/shared/candidates-answers.json";
import { answer, answersOf, api, bearer, signup } from "./helpers";

describe("POST /answer", () => {
  it("saves the answer for the logged-in user, whatever userId the body claims", async () => {
    const attacker = await signup("attacker");
    const victim = await signup("victim");

    const res = await api()
      .post("/answer")
      .set(bearer(attacker.token))
      .send({ userId: victim.id, themeId: "theme-2027-immigration", questionId: "question-2027-immi-01", answerIndex: 0 });

    expect(res.status).toBe(200);
    expect(await answersOf(victim.id)).toEqual([]);
    expect(await answersOf(attacker.id)).toMatchObject([{ questionId: "question-2027-immi-01", answerIndex: 0 }]);
  });

  it("returns the new answerIndex when an answer is changed", async () => {
    const user = await signup("changer");
    await answer(user.token, "question-2027-immi-01", 1);

    const res = await answer(user.token, "question-2027-immi-01", 3);

    expect(res.body.data.answerIndex).toBe(3);
    expect(await answersOf(user.id)).toMatchObject([{ answerIndex: 3 }]);
  });

  it("returns the created answer, and keeps one row per question", async () => {
    const user = await signup("returner");

    const created = await answer(user.token, "question-2027-immi-01", 1);
    const changed = await answer(user.token, "question-2027-immi-01", 2);

    expect(created.body.data).toMatchObject({
      userId: user.id,
      themeId: "theme-2027-immigration",
      questionId: "question-2027-immi-01",
      answerIndex: 1,
    });
    expect(typeof created.body.data.id).toBe("string");
    // Written in UTC like Prisma does, whatever the server time zone.
    expect(Math.abs(new Date(created.body.data.createdAt).getTime() - Date.now())).toBeLessThan(60_000);
    expect(changed.body.data.id).toBe(created.body.data.id);
    expect(await answersOf(user.id)).toHaveLength(1);
  });

  it("adds the theme to the user once", async () => {
    const user = await signup("themer");

    await answer(user.token, "question-2027-immi-01", 0);
    await answer(user.token, "question-2027-immi-02", 0);

    expect((await prisma.user.findUniqueOrThrow({ where: { id: user.id } })).themes).toEqual(["theme-2027-immigration"]);
  });

  it("rejects a malformed answer", async () => {
    const user = await signup("sloppy");
    const res = await api()
      .post("/answer")
      .set(bearer(user.token))
      .send({ themeId: "theme-2027-immigration", questionId: "question-2027-immi-01", answerIndex: "1" });
    expect(res.status).toBe(409);
  });

  it("rejects the token of a deleted user", async () => {
    const user = await signup("ghost");
    await prisma.user.delete({ where: { id: user.id } });

    const res = await answer(user.token, "question-2027-immi-01", 0);

    expect(res.status).toBe(401);
  });

  it("keeps the important flag when the answer changes without it", async () => {
    const user = await signup("keeper");
    await api()
      .post("/answer")
      .set(bearer(user.token))
      .send({ themeId: "theme-2027-immigration", questionId: "question-2027-immi-01", answerIndex: 1, isImportant: true });

    const res = await answer(user.token, "question-2027-immi-01", 2);

    expect(res.body.data).toMatchObject({ answerIndex: 2, isImportant: true });
  });

  it("rejects anonymous calls", async () => {
    const res = await api().post("/answer").send({ themeId: "theme-2027-immigration", questionId: "question-2027-immi-01", answerIndex: 0 });
    expect(res.status).toBe(401);
  });
});

describe("importance of a question", () => {
  const questionId = "question-2027-immi-01";
  const post = (token: string, body: object) =>
    api().post("/answer").set(bearer(token)).send({ themeId: "theme-2027-immigration", questionId, answerIndex: 1, ...body });
  const put = (token: string, body: object) => api().put("/answer/important").set(bearer(token)).send({ questionId, ...body });

  it("is normal by default, saved with the answer, and kept when the answer changes", async () => {
    const user = await signup("weigher");
    expect((await post(user.token, {})).body.data).toMatchObject({ importance: 1, isImportant: false });
    expect((await post(user.token, { importance: 3 })).body.data).toMatchObject({ importance: 3, isImportant: true });
    expect((await post(user.token, { answerIndex: 2 })).body.data).toMatchObject({ answerIndex: 2, importance: 3, isImportant: true });
    expect((await put(user.token, { importance: 0 })).body.data).toMatchObject({ answerIndex: 2, importance: 0, isImportant: false });
  });

  it("understands the star of the mobile apps without losing a finer level", async () => {
    const user = await signup("mobile");
    expect((await post(user.token, { isImportant: true })).body.data).toMatchObject({ importance: 2, isImportant: true });
    expect((await put(user.token, { isImportant: false })).body.data).toMatchObject({ importance: 1, isImportant: false });
    await put(user.token, { importance: 3 });
    expect((await put(user.token, { isImportant: true })).body.data).toMatchObject({ importance: 3, isImportant: true });
  });

  it("rejects a level out of range", async () => {
    const user = await signup("sloppyweight");
    await post(user.token, {});
    for (const importance of [-1, 4, 1.5, "2", null]) {
      expect((await post(user.token, { importance })).status).toBe(409);
      expect((await put(user.token, { importance })).status).toBe(409);
    }
  });
});

describe("GET /answer/candidates", () => {
  it("serves every candidate's answers, gzipped or not", async () => {
    const gzipped = await api().get("/answer/candidates").set("Accept-Encoding", "gzip");
    const plain = await api().get("/answer/candidates").set("Accept-Encoding", "identity");

    expect(gzipped.headers["content-encoding"]).toBe("gzip");
    expect(plain.headers["content-encoding"]).toBeUndefined();
    for (const res of [gzipped, plain]) {
      expect(res.status).toBe(200);
      expect(res.headers["content-type"]).toMatch(/application\/json/);
      expect(res.body).toEqual({ ok: true, data: candidatesAnswers });
    }
  });
});

describe("PUT /answer/important", () => {
  it("flags and unflags an answered question, without touching the answer", async () => {
    const user = await signup("flagger");
    await answer(user.token, "question-2027-immi-01", 3);

    const flagged = await api().put("/answer/important").set(bearer(user.token)).send({ questionId: "question-2027-immi-01", isImportant: true });
    expect(flagged.status).toBe(200);
    expect(flagged.body.data).toMatchObject({ answerIndex: 3, isImportant: true });

    await api().put("/answer/important").set(bearer(user.token)).send({ questionId: "question-2027-immi-01", isImportant: false });
    expect(await answersOf(user.id)).toMatchObject([{ answerIndex: 3, isImportant: false }]);
  });

  it("refuses a question not answered yet", async () => {
    const user = await signup("hasty");
    const res = await api().put("/answer/important").set(bearer(user.token)).send({ questionId: "question-2027-immi-01", isImportant: true });
    expect(res.status).toBe(404);
  });

  it("rejects a malformed flag", async () => {
    const user = await signup("sloppyflag");
    await answer(user.token, "question-2027-immi-01", 0);
    const res = await api().put("/answer/important").set(bearer(user.token)).send({ questionId: "question-2027-immi-01", isImportant: "yes" });
    expect(res.status).toBe(409);
  });
});
