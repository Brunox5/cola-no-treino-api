import "dayjs/locale/pt-br.js";

import dayjs from "dayjs";

import { OnboardingNotCompletedError } from "../errors/index.js";
import { prisma } from "../lib/db.js";
import { GOAL_LABELS } from "../lib/training-options.js";
import { buildWorkoutPlan } from "../lib/workout-builder/build-workout-plan.js";
import { PLAN_DURATION_IN_WEEKS } from "../lib/workout-builder/progression.js";
import type { TrainingProfile } from "../lib/workout-builder/types.js";

interface InputDto {
  userId: string;
}

interface OutputDto {
  id: string;
  name: string;
}

export class GenerateWorkoutPlan {
  async execute(dto: InputDto): Promise<OutputDto> {
    const user = await prisma.user.findUnique({ where: { id: dto.userId } });

    if (
      !user ||
      !user.onboardingCompletedAt ||
      !user.experienceLevel ||
      !user.trainingGoal ||
      !user.goalFocus ||
      !user.trainingDaysPerWeek ||
      !user.sessionDurationInMinutes ||
      !user.trainingLocation
    ) {
      throw new OnboardingNotCompletedError("User onboarding not completed");
    }

    const profile: TrainingProfile = {
      experienceLevel: user.experienceLevel,
      trainingGoal: user.trainingGoal,
      goalFocus: user.goalFocus,
      trainingDaysPerWeek: user.trainingDaysPerWeek,
      sessionDurationInMinutes: user.sessionDurationInMinutes,
      trainingLocation: user.trainingLocation,
      injuries: user.injuries,
    };

    const catalog = await prisma.catalogExercise.findMany();
    const startsAt = dayjs();
    const workoutDays = buildWorkoutPlan({
      profile,
      catalog,
      seed: `${user.id}:${startsAt.valueOf()}`,
    });
    const name = `${GOAL_LABELS[profile.trainingGoal]} · ${startsAt
      .locale("pt-br")
      .format("MMMM [de] YYYY")}`;

    return prisma.$transaction(async (tx) => {
      await tx.workoutPlan.updateMany({
        where: { userId: user.id, isActive: true },
        data: { isActive: false },
      });

      const workoutPlan = await tx.workoutPlan.create({
        data: {
          name,
          userId: user.id,
          isActive: true,
          startsAt: startsAt.toDate(),
          durationInWeeks: PLAN_DURATION_IN_WEEKS,
          trainingGoal: profile.trainingGoal,
          experienceLevel: profile.experienceLevel,
          workoutDays: {
            create: workoutDays.map((workoutDay) => ({
              name: workoutDay.name,
              weekDay: workoutDay.weekDay,
              isRest: workoutDay.isRest,
              estimatedDurationInSeconds: workoutDay.estimatedDurationInSeconds,
              coverImageUrl: workoutDay.coverImageUrl,
              exercises: {
                create: workoutDay.exercises.map((exercise) => ({
                  name: exercise.name,
                  order: exercise.order,
                  sets: exercise.sets,
                  reps: exercise.reps,
                  durationInSeconds: exercise.durationInSeconds,
                  restTimeInSeconds: exercise.restTimeInSeconds,
                  catalogExerciseId: exercise.catalogExerciseId,
                })),
              },
            })),
          },
        },
      });

      return { id: workoutPlan.id, name: workoutPlan.name };
    });
  }
}
