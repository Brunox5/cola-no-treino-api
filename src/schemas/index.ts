import z from "zod";

import {
  BodyRegion,
  ExerciseResultStatus,
  ExperienceLevel,
  TrainingGoal,
  TrainingLocation,
  WeekDay,
  WorkoutFeeling,
} from "../generated/prisma/enums.js";
import { isValidGoalFocus } from "../lib/training-options.js";

export const ErrorSchema = z.object({
  error: z.string(),
  code: z.string(),
});

export const StartWorkoutSessionSchema = z.object({
  userWorkoutSessionId: z.uuid(),
});

export const UpdateWorkoutSessionBodySchema = z.object({
  completedAt: z.iso.datetime(),
  feeling: z.enum(WorkoutFeeling).optional(),
  exerciseResults: z
    .array(
      z.object({
        workoutExerciseId: z.uuid(),
        status: z.enum(ExerciseResultStatus),
      })
    )
    .optional(),
});

export const UpdateWorkoutSessionSchema = z.object({
  id: z.uuid(),
  startedAt: z.iso.datetime(),
  completedAt: z.iso.datetime(),
  durationInSeconds: z.number(),
  feeling: z.enum(WorkoutFeeling).optional(),
  exerciseResults: z.array(
    z.object({
      workoutExerciseId: z.uuid(),
      status: z.enum(ExerciseResultStatus),
    })
  ),
});

export const StatsQuerySchema = z.object({
  from: z.iso.date(),
  to: z.iso.date(),
});

export const StatsCompletedSessionSchema = z.object({
  id: z.string(),
  workoutDayName: z.string(),
  startedAt: z.iso.datetime(),
  completedAt: z.iso.datetime(),
  durationInSeconds: z.number(),
  feeling: z.enum(WorkoutFeeling).nullable(),
});

export const StatsSchema = z.object({
  workoutStreak: z.number(),
  consistencyByDay: z.record(
    z.iso.date(),
    z.object({
      workoutDayCompleted: z.boolean(),
      workoutDayStarted: z.boolean(),
      completedSessions: z.array(StatsCompletedSessionSchema),
    })
  ),
  completedWorkoutsCount: z.number(),
  conclusionRate: z.number(),
  totalTimeInSeconds: z.number(),
});

export const HomeDataSchema = z.object({
  activeWorkoutPlanId: z.uuid(),
  todayWorkoutDay: z.object({
    workoutPlanId: z.uuid(),
    id: z.uuid(),
    name: z.string(),
    isRest: z.boolean(),
    weekDay: z.enum(WeekDay),
    estimatedDurationInSeconds: z.number(),
    coverImageUrl: z.url().optional(),
    exercisesCount: z.number(),
  }),
  workoutStreak: z.number(),
  consistencyByDay: z.record(
    z.iso.date(),
    z.object({
      workoutDayCompleted: z.boolean(),
      workoutDayStarted: z.boolean(),
    })
  ),
});

export const WorkoutDayDateQuerySchema = z.object({
  date: z.iso.date(),
});

export const GetWorkoutDaySchema = z.object({
  id: z.uuid(),
  name: z.string(),
  isRest: z.boolean(),
  isToday: z.boolean(),
  coverImageUrl: z.url().optional(),
  estimatedDurationInSeconds: z.number(),
  weekDay: z.enum(WeekDay),
  exercises: z.array(
    z.object({
      id: z.uuid(),
      name: z.string(),
      order: z.number(),
      workoutDayId: z.uuid(),
      sets: z.number(),
      reps: z.number(),
      restTimeInSeconds: z.number(),
      durationInSeconds: z.number().optional(),
      catalogExercise: z
        .object({
          id: z.string(),
          description: z.string(),
          instructions: z.array(z.string()),
          tips: z.array(z.string()),
          imageUrl: z.url().optional(),
          videoUrl: z.url().optional(),
          isTimeBased: z.boolean(),
        })
        .optional(),
    })
  ),
  sessions: z.array(
    z.object({
      id: z.uuid(),
      workoutDayId: z.uuid(),
      startedAt: z.iso.date().optional(),
      completedAt: z.iso.date().optional(),
      startedAtDateTime: z.iso.datetime().optional(),
      durationInSeconds: z.number().optional(),
      feeling: z.enum(WorkoutFeeling).optional(),
    })
  ),
});

export const GetWorkoutPlanSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  workoutDays: z.array(
    z.object({
      id: z.uuid(),
      weekDay: z.enum(WeekDay),
      name: z.string(),
      isRest: z.boolean(),
      coverImageUrl: z.url().optional(),
      estimatedDurationInSeconds: z.number(),
      exercisesCount: z.number(),
    })
  ),
});

export const ListWorkoutPlansQuerySchema = z.object({
  active: z
    .enum(["true", "false"])
    .transform((v) => v === "true")
    .optional(),
});

export const ListWorkoutPlansSchema = z.array(
  z.object({
    id: z.uuid(),
    name: z.string(),
    isActive: z.boolean(),
    workoutDays: z.array(
      z.object({
        id: z.uuid(),
        name: z.string(),
        weekDay: z.enum(WeekDay),
        isRest: z.boolean(),
        estimatedDurationInSeconds: z.number(),
        coverImageUrl: z.url().optional(),
        exercises: z.array(
          z.object({
            id: z.uuid(),
            order: z.number(),
            name: z.string(),
            sets: z.number(),
            reps: z.number(),
            restTimeInSeconds: z.number(),
          })
        ),
      })
    ),
  })
);

export const UpsertUserTrainDataBodySchema = z.object({
  weightInGrams: z.number().int().min(0),
  heightInCentimeters: z.number().int().min(0),
  age: z.number().int().min(0),
  bodyFatPercentage: z.number().int().min(0).max(100).nullish(),
});

export const UserTrainDataSchema = z.object({
  userId: z.string(),
  userName: z.string(),
  weightInGrams: z.number().nullable(),
  heightInCentimeters: z.number().nullable(),
  age: z.number().nullable(),
  bodyFatPercentage: z.number().min(0).max(100).nullable(),
  experienceLevel: z.enum(ExperienceLevel).nullable(),
  trainingGoal: z.enum(TrainingGoal).nullable(),
  goalFocus: z.string().nullable(),
  trainingDaysPerWeek: z.number().nullable(),
  sessionDurationInMinutes: z.number().nullable(),
  trainingLocation: z.enum(TrainingLocation).nullable(),
  injuries: z.array(z.enum(BodyRegion)),
  isOnboardingCompleted: z.boolean(),
});

export const UpsertUserTrainDataSchema = z.object({
  userId: z.string(),
  weightInGrams: z.number(),
  heightInCentimeters: z.number(),
  age: z.number(),
  bodyFatPercentage: z.number().nullable(),
});

export const GeneratedWorkoutPlanSchema = z.object({
  id: z.uuid(),
  name: z.string(),
});

export const CompleteOnboardingSchema = z.object({
  userTrainData: UserTrainDataSchema,
  workoutPlan: GeneratedWorkoutPlanSchema,
});

export const CompleteOnboardingBodySchema = z
  .object({
    experienceLevel: z.enum(ExperienceLevel),
    trainingGoal: z.enum(TrainingGoal),
    goalFocus: z.string(),
    trainingDaysPerWeek: z.number().int().min(2).max(6),
    sessionDurationInMinutes: z.number().int().min(20).max(120),
    trainingLocation: z.enum(TrainingLocation),
    injuries: z.array(z.enum(BodyRegion)).default([]),
    weightInGrams: z.number().int().min(25000).max(350000),
    heightInCentimeters: z.number().int().min(100).max(250),
    age: z.number().int().min(14).max(100),
    bodyFatPercentage: z.number().int().min(3).max(70).optional(),
  })
  .refine((data) => isValidGoalFocus(data.trainingGoal, data.goalFocus), {
    message: "Opção inválida para o objetivo escolhido",
    path: ["goalFocus"],
  });

export const WorkoutPlanSchema = z.object({
  id: z.uuid(),
  name: z.string().trim().min(1),
  workoutDays: z.array(
    z.object({
      name: z.string().trim().min(1),
      weekDay: z.enum(WeekDay),
      isRest: z.boolean().default(false),
      estimatedDurationInSeconds: z.number().min(1),
      coverImageUrl: z.url().optional(),
      exercises: z.array(
        z.object({
          order: z.number().min(0),
          name: z.string().trim().min(1),
          sets: z.number().min(1),
          reps: z.number().min(1),
          restTimeInSeconds: z.number().min(1),
        })
      ),
    })
  ),
});
