import dayjs from "dayjs";

import { NotFoundError } from "../errors/index.js";
import {
  ExerciseResultStatus,
  WorkoutFeeling,
} from "../generated/prisma/enums.js";
import { prisma } from "../lib/db.js";

interface ExerciseResultDto {
  workoutExerciseId: string;
  status: ExerciseResultStatus;
}

interface InputDto {
  userId: string;
  workoutPlanId: string;
  workoutDayId: string;
  sessionId: string;
  completedAt: string;
  feeling?: WorkoutFeeling;
  exerciseResults: ExerciseResultDto[];
}

interface OutputDto {
  id: string;
  startedAt: string;
  completedAt: string;
  durationInSeconds: number;
  feeling?: WorkoutFeeling;
  exerciseResults: ExerciseResultDto[];
}

export class UpdateWorkoutSession {
  async execute(dto: InputDto): Promise<OutputDto> {
    const workoutPlan = await prisma.workoutPlan.findUnique({
      where: { id: dto.workoutPlanId },
    });

    if (!workoutPlan || workoutPlan.userId !== dto.userId) {
      throw new NotFoundError("Workout plan not found");
    }

    const workoutDay = await prisma.workoutDay.findUnique({
      where: { id: dto.workoutDayId, workoutPlanId: dto.workoutPlanId },
      include: { exercises: { select: { id: true } } },
    });

    if (!workoutDay) {
      throw new NotFoundError("Workout day not found");
    }

    const session = await prisma.workoutSession.findUnique({
      where: { id: dto.sessionId, workoutDayId: dto.workoutDayId },
    });

    if (!session) {
      throw new NotFoundError("Workout session not found");
    }

    const workoutExerciseIds = new Set(
      workoutDay.exercises.map((exercise) => exercise.id),
    );
    const hasUnknownExercise = dto.exerciseResults.some(
      (result) => !workoutExerciseIds.has(result.workoutExerciseId),
    );

    if (hasUnknownExercise) {
      throw new NotFoundError("Workout exercise not found");
    }

    const exerciseResults = [
      ...new Map(
        dto.exerciseResults.map((result) => [result.workoutExerciseId, result]),
      ).values(),
    ];

    const [updatedSession] = await prisma.$transaction([
      prisma.workoutSession.update({
        where: { id: dto.sessionId },
        data: {
          completedAt: new Date(dto.completedAt),
          feeling: dto.feeling ?? null,
        },
      }),
      prisma.workoutExerciseResult.deleteMany({
        where: { workoutSessionId: dto.sessionId },
      }),
      prisma.workoutExerciseResult.createMany({
        data: exerciseResults.map((result) => ({
          workoutSessionId: dto.sessionId,
          workoutExerciseId: result.workoutExerciseId,
          status: result.status,
        })),
      }),
    ]);

    const completedAt = updatedSession.completedAt!;

    return {
      id: updatedSession.id,
      startedAt: updatedSession.startedAt.toISOString(),
      completedAt: completedAt.toISOString(),
      durationInSeconds: Math.max(
        dayjs(completedAt).diff(updatedSession.startedAt, "second"),
        0,
      ),
      feeling: updatedSession.feeling ?? undefined,
      exerciseResults,
    };
  }
}
