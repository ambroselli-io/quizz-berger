-- AlterTable
ALTER TABLE "Answer" ADD COLUMN     "importance" INTEGER NOT NULL DEFAULT 1;

-- The questions already starred become "important"
UPDATE "Answer" SET "importance" = 2 WHERE "isImportant";
