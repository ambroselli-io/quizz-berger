-- AlterTable
ALTER TABLE "QuizzFeedback" ADD COLUMN     "missing" TEXT[] DEFAULT ARRAY[]::TEXT[];
