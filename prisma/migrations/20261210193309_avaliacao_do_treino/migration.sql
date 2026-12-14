-- CreateEnum
CREATE TYPE "WorkoutFeeling" AS ENUM ('HEAVY', 'JUST_RIGHT', 'LIGHT');

-- CreateEnum
CREATE TYPE "ExerciseResultStatus" AS ENUM ('DONE', 'FAILED');

-- AlterTable
ALTER TABLE "WorkoutSession" ADD COLUMN     "feeling" "WorkoutFeeling";

-- CreateTable
CREATE TABLE "WorkoutExerciseResult" (
    "id" TEXT NOT NULL,
    "workoutSessionId" TEXT NOT NULL,
    "workoutExerciseId" TEXT NOT NULL,
    "status" "ExerciseResultStatus" NOT NULL,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WorkoutExerciseResult_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "WorkoutExerciseResult_workoutSessionId_workoutExerciseId_key" ON "WorkoutExerciseResult"("workoutSessionId", "workoutExerciseId");

-- AddForeignKey
ALTER TABLE "WorkoutExerciseResult" ADD CONSTRAINT "WorkoutExerciseResult_workoutSessionId_fkey" FOREIGN KEY ("workoutSessionId") REFERENCES "WorkoutSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorkoutExerciseResult" ADD CONSTRAINT "WorkoutExerciseResult_workoutExerciseId_fkey" FOREIGN KEY ("workoutExerciseId") REFERENCES "WorkoutExercise"("id") ON DELETE CASCADE ON UPDATE CASCADE;
