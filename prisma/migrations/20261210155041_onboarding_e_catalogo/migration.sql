-- CreateEnum
CREATE TYPE "ExperienceLevel" AS ENUM ('BEGINNER', 'INTERMEDIATE', 'ADVANCED');

-- CreateEnum
CREATE TYPE "TrainingGoal" AS ENUM ('HYPERTROPHY', 'MOBILITY', 'WEIGHT_LOSS', 'REHABILITATION', 'PERFORMANCE');

-- CreateEnum
CREATE TYPE "TrainingLocation" AS ENUM ('GYM', 'HOME_EQUIPMENT', 'BODYWEIGHT');

-- CreateEnum
CREATE TYPE "BodyRegion" AS ENUM ('NECK', 'SHOULDER', 'ELBOW', 'WRIST', 'LOWER_BACK', 'HIP', 'KNEE', 'ANKLE');

-- CreateEnum
CREATE TYPE "MuscleGroup" AS ENUM ('CHEST', 'BACK', 'SHOULDERS', 'BICEPS', 'TRICEPS', 'FOREARMS', 'QUADRICEPS', 'HAMSTRINGS', 'GLUTES', 'ADDUCTORS', 'CALVES', 'CORE', 'FULL_BODY');

-- CreateEnum
CREATE TYPE "Equipment" AS ENUM ('BODYWEIGHT', 'DUMBBELL', 'BARBELL', 'KETTLEBELL', 'MACHINE', 'CABLE', 'RESISTANCE_BAND', 'BENCH', 'PULL_UP_BAR', 'MAT', 'JUMP_ROPE');

-- CreateEnum
CREATE TYPE "ExerciseCategory" AS ENUM ('STRENGTH', 'CORE', 'MOBILITY', 'STRETCHING', 'CARDIO', 'PLYOMETRIC');

-- CreateEnum
CREATE TYPE "MovementPattern" AS ENUM ('SQUAT', 'HINGE', 'LUNGE', 'HORIZONTAL_PUSH', 'VERTICAL_PUSH', 'HORIZONTAL_PULL', 'VERTICAL_PULL', 'ELBOW_FLEXION', 'ELBOW_EXTENSION', 'ISOLATION', 'CORE', 'CARRY', 'LOCOMOTION', 'MOBILITY');

-- AlterTable
ALTER TABLE "WorkoutExercise" ADD COLUMN     "catalogExerciseId" TEXT,
ADD COLUMN     "durationInSeconds" INTEGER;

-- AlterTable
ALTER TABLE "WorkoutPlan" ADD COLUMN     "durationInWeeks" INTEGER NOT NULL DEFAULT 4,
ADD COLUMN     "experienceLevel" "ExperienceLevel",
ADD COLUMN     "startsAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "trainingGoal" "TrainingGoal";

-- AlterTable
ALTER TABLE "user" ADD COLUMN     "experienceLevel" "ExperienceLevel",
ADD COLUMN     "goalFocus" TEXT,
ADD COLUMN     "injuries" "BodyRegion"[] DEFAULT ARRAY[]::"BodyRegion"[],
ADD COLUMN     "onboardingCompletedAt" TIMESTAMPTZ,
ADD COLUMN     "sessionDurationInMinutes" INTEGER,
ADD COLUMN     "trainingDaysPerWeek" INTEGER,
ADD COLUMN     "trainingGoal" "TrainingGoal",
ADD COLUMN     "trainingLocation" "TrainingLocation";

-- CreateTable
CREATE TABLE "catalog_exercise" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "instructions" TEXT[],
    "tips" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "videoUrl" TEXT,
    "imageUrl" TEXT,
    "category" "ExerciseCategory" NOT NULL,
    "movementPattern" "MovementPattern" NOT NULL,
    "primaryMuscle" "MuscleGroup" NOT NULL,
    "secondaryMuscles" "MuscleGroup"[] DEFAULT ARRAY[]::"MuscleGroup"[],
    "equipment" "Equipment"[] DEFAULT ARRAY[]::"Equipment"[],
    "difficulty" "ExperienceLevel" NOT NULL,
    "contraindications" "BodyRegion"[] DEFAULT ARRAY[]::"BodyRegion"[],
    "isTimeBased" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "catalog_exercise_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "WorkoutExercise" ADD CONSTRAINT "WorkoutExercise_catalogExerciseId_fkey" FOREIGN KEY ("catalogExerciseId") REFERENCES "catalog_exercise"("id") ON DELETE SET NULL ON UPDATE CASCADE;
