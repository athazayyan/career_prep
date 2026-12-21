-- AlterTable
ALTER TABLE "PracticeAttempt" ADD COLUMN     "questionIds" TEXT[],
ADD COLUMN     "startedAt" TIMESTAMP(3),
ADD COLUMN     "status" TEXT NOT NULL DEFAULT 'submitted';
