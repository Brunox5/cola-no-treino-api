import dayjs from "dayjs";
import utc from "dayjs/plugin/utc.js";

import { NotFoundError } from "../errors/index.js";
import { WeekDay, WorkoutFeeling } from "../generated/prisma/enums.js";
import { prisma } from "../lib/db.js";
import { getWorkoutOccurrence } from "../lib/workout-occurrence.js";

dayjs.extend(utc);

interface InputDto {
  userId: string;
  workoutPlanId: string;
  workoutDayId: string;
  date: string;
}

interface OutputDto {
  id: string;
  name: string;
  isRest: boolean;
  isToday: boolean;
  coverImageUrl?: string;
  estimatedDurationInSeconds: number;
  weekDay: WeekDay;
  exercises: Array<{
    id: string;
    name: string;
    order: number;
    workoutDayId: string;
    sets: number;
    reps: number;
    restTimeInSeconds: number;
    durationInSeconds?: number;
    catalogExercise?: {
      id: string;
      description: string;
      instructions: string[];
      tips: string[];
      imageUrl?: string;
      videoUrl?: string;
      isTimeBased: boolean;
    };
  }>;
  sessions: Array<{
    id: string;
    workoutDayId: string;
    startedAt?: string;
    completedAt?: string;
    startedAtDateTime?: string;
    durationInSeconds?: number;
    feeling?: WorkoutFeeling;
  }>;
}

export class GetWorkoutDay {
  async execute(dto: InputDto): Promise<OutputDto> {
    const workoutPlan = await prisma.workoutPlan.findUnique({
      where: { id: dto.workoutPlanId },
    });

    if (!workoutPlan || workoutPlan.userId !== dto.userId) {
      throw new NotFoundError("Workout plan not found");
    }

    const workoutDay = await prisma.workoutDay.findUnique({
      where: { id: dto.workoutDayId, workoutPlanId: dto.workoutPlanId },
      include: {
        exercises: {
          orderBy: { order: "asc" },
          include: { catalogExercise: true },
        },
        sessions: true,
      },
    });

    if (!workoutDay) {
      throw new NotFoundError("Workout day not found");
    }

    const { isToday, sessionsWindow } = getWorkoutOccurrence(
      dto.date,
      workoutDay.weekDay,
    );
    const currentSessions = workoutDay.sessions.filter(
      (session) =>
        session.startedAt >= sessionsWindow.start &&
        session.startedAt < sessionsWindow.end,
    );

    return {
      id: workoutDay.id,
      name: workoutDay.name,
      isRest: workoutDay.isRest,
      isToday,
      coverImageUrl: workoutDay.coverImageUrl ?? undefined,
      estimatedDurationInSeconds: workoutDay.estimatedDurationInSeconds,
      weekDay: workoutDay.weekDay,
      exercises: workoutDay.exercises.map((exercise) => ({
        id: exercise.id,
        name: exercise.name,
        order: exercise.order,
        workoutDayId: exercise.workoutDayId,
        sets: exercise.sets,
        reps: exercise.reps,
        restTimeInSeconds: exercise.restTimeInSeconds,
        durationInSeconds: exercise.durationInSeconds ?? undefined,
        catalogExercise: exercise.catalogExercise
          ? {
              id: exercise.catalogExercise.id,
              description: exercise.catalogExercise.description,
              instructions: exercise.catalogExercise.instructions,
              tips: exercise.catalogExercise.tips,
              imageUrl: exercise.catalogExercise.imageUrl ?? undefined,
              videoUrl: exercise.catalogExercise.videoUrl ?? undefined,
              isTimeBased: exercise.catalogExercise.isTimeBased,
            }
          : undefined,
      })),
      sessions: currentSessions.map((session) => ({
        id: session.id,
        workoutDayId: session.workoutDayId,
        startedAt: dayjs.utc(session.startedAt).format("YYYY-MM-DD"),
        completedAt: session.completedAt
          ? dayjs.utc(session.completedAt).format("YYYY-MM-DD")
          : undefined,
        startedAtDateTime: session.startedAt.toISOString(),
        durationInSeconds: session.completedAt
          ? dayjs(session.completedAt).diff(session.startedAt, "second")
          : undefined,
        feeling: session.feeling ?? undefined,
      })),
    };
  }
}
