import { describe, it, expect } from "vitest";
import prisma from "~/prisma";
import { api, bearer, signup } from "./helpers";

describe("/quizz-feedback", () => {
  it("saves the rating on the click, before any comment", async () => {
    const res = await api().post("/quizz-feedback").send({ rating: 3, answersCount: 20 });

    expect(res.status).toBe(200);
    const saved = await prisma.quizzFeedback.findUniqueOrThrow({ where: { id: res.body.data.id } });
    expect(saved).toMatchObject({ rating: 3, answersCount: 20, comment: null, userId: null });
  });

  it("links the rating to the user when there is one", async () => {
    const user = await signup("berger");

    const res = await api().post("/quizz-feedback").set(bearer(user.token)).send({ rating: 4 });

    const saved = await prisma.quizzFeedback.findUniqueOrThrow({ where: { id: res.body.data.id } });
    expect(saved.userId).toBe(user.id);
  });

  it("updates the same row when the rating changes and the comment comes", async () => {
    const { body } = await api().post("/quizz-feedback").send({ rating: 1 });

    await api().put(`/quizz-feedback/${body.data.id}`).send({ rating: 2 });
    await api().put(`/quizz-feedback/${body.data.id}`).send({ comment: "  Trop de questions  " });

    expect(await prisma.quizzFeedback.count()).toBe(1);
    const saved = await prisma.quizzFeedback.findUniqueOrThrow({ where: { id: body.data.id } });
    expect(saved).toMatchObject({ rating: 2, comment: "Trop de questions" });
  });

  it('keeps only the known answers to "Qu\'est-ce qui vous a manqué ?"', async () => {
    const { body } = await api().post("/quizz-feedback").send({ rating: 1 });

    await api()
      .put(`/quizz-feedback/${body.data.id}`)
      .send({ missing: ["trop-de-candidats", "inconnu", "questions"] });
    expect((await api().put(`/quizz-feedback/${body.data.id}`).send({ missing: "questions" })).status).toBe(400);

    const saved = await prisma.quizzFeedback.findUniqueOrThrow({ where: { id: body.data.id } });
    expect(saved.missing).toEqual(["questions", "trop-de-candidats"]);
  });

  it("keeps the expected candidate only while the mismatch box stays checked", async () => {
    const { body } = await api().post("/quizz-feedback").send({ rating: 1 });
    const put = (data: object) => api().put(`/quizz-feedback/${body.data.id}`).send(data);

    await put({ missing: ["correspondance"] });
    expect((await put({ expectedCandidate: "candidate-inconnu" })).status).toBe(400);
    await put({ expectedCandidate: "candidate-nathalie-arthaud" });
    expect((await prisma.quizzFeedback.findUniqueOrThrow({ where: { id: body.data.id } })).expectedCandidate).toBe("candidate-nathalie-arthaud");

    await put({ missing: ["questions"] });
    expect((await prisma.quizzFeedback.findUniqueOrThrow({ where: { id: body.data.id } })).expectedCandidate).toBeNull();
  });

  it("refuses a rating outside 0-4 and an unknown id", async () => {
    expect((await api().post("/quizz-feedback").send({ rating: 5 })).status).toBe(400);
    expect((await api().post("/quizz-feedback").send({ rating: "3" })).status).toBe(400);
    expect((await api().put("/quizz-feedback/inconnu").send({ rating: 2 })).status).toBe(404);
    expect(await prisma.quizzFeedback.count()).toBe(0);
  });

  describe("GET /quizz-feedback/stats", () => {
    it("is reserved to admins", async () => {
      const user = await signup("curieux");
      expect((await api().get("/quizz-feedback/stats").set(bearer(user.token))).status).toBe(401);
    });

    it("counts the ratings on a 1-5 scale and lists the comments", async () => {
      const admin = await signup("admin");
      await prisma.user.update({ where: { id: admin.id }, data: { isAdmin: true } });
      await api().post("/quizz-feedback").send({ rating: 4, answersCount: 200 });
      const { body } = await api().post("/quizz-feedback").send({ rating: 1, answersCount: 10, comment: "Trop long" });
      await api()
        .put(`/quizz-feedback/${body.data.id}`)
        .send({ missing: ["impartialite", "autre"] });

      const res = await api().get("/quizz-feedback/stats").set(bearer(admin.token));

      expect(res.status).toBe(200);
      expect(res.body.data.totals).toEqual({ count: 2, average: 3.5, comments: 1, positive: 1 });
      expect(res.body.data.ratings).toEqual([
        { rating: 1, count: 1 },
        { rating: 4, count: 1 },
      ]);
      expect(res.body.data.byAnswers).toEqual([
        { bracket: 0, count: 1, average: 2 },
        { bracket: 4, count: 1, average: 5 },
      ]);
      expect(res.body.data.missing).toEqual(
        expect.arrayContaining([
          { key: "impartialite", count: 1, answered: 1 },
          { key: "autre", count: 1, answered: 1 },
        ]),
      );
      expect(res.body.data.comments).toMatchObject([
        { rating: 2, comment: "Trop long", missing: ["impartialite", "autre"], answersCount: 10, pseudo: null },
      ]);

      const future = await api().get("/quizz-feedback/stats").query({ from: "2999-01-01", to: "2999-01-02" }).set(bearer(admin.token));
      expect(future.body.data.totals.count).toBe(0);
    });
  });
});
