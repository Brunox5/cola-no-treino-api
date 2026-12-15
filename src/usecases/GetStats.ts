import dayjs from "dayjs";
import utc from "dayjs/plugin/utc.js";

import { NotFoundError } from "../errors/index.js";
import { WorkoutFeeling } from "../generated/prisma/enums.js";
import { prisma } from "../lib/db.js";
import { calculateWorkoutStreak } from "../lib/workout-streak.js";

dayjs.extend(utc);

interface InputDto {
  userId: string;
  from: string;
  to: string;
}

interface CompletedSessionDto {
  id: string;
  workoutDayName: string;
  startedAt: string;
  completedAt: string;
  durationInSeconds: number;
  feeling: WorkoutFeeling | null;
}

interface DayConsistencyDto {
  workoutDayCompleted: boolean;
  workoutDayStarted: boolean;
  completedSessions: CompletedSessionDto[];
}

interface OutputDto {
  workoutStreak: number;
  consistencyByDay: Record<string, DayConsistencyDto>;
  completedWorkoutsCount: number;
  conclusionRate: number;
  totalTimeInSeconds: number;
}

interface SessionRecord {
  id: string;
  workoutDay: { name: string };
  startedAt: Date;
  completedAt: Date | null;
  feeling: WorkoutFeeling | null;
}

const isBetterSession = (candidate: SessionRecord, current: SessionRecord) => {
  const candidateHasFeeling = candidate.feeling !== null;
  const currentHasFeeling = current.feeling !== null;

  if (candidateHasFeeling !== currentHasFeeling) return candidateHasFeeling;

  return candidate.completedAt!.getTime() > current.completedAt!.getTime();
};

const toCompletedSessionDto = (session: SessionRecord): CompletedSessionDto => ({
  id: session.id,
  workoutDayName: session.workoutDay.name,
  startedAt: session.startedAt.toISOString(),
  completedAt: session.completedAt!.toISOString(),
  durationInSeconds: Math.max(
    dayjs.utc(session.completedAt).diff(session.startedAt, "second"),
    0
  ),
  feeling: session.feeling,
});

export class GetStats {
  async execute(dto: InputDto): Promise<OutputDto> {
    const fromDate = dayjs.utc(dto.from).startOf("day");
    const toDate = dayjs.utc(dto.to).endOf("day");

    const workoutPlan = await prisma.workoutPlan.findFirst({
      where: { userId: dto.userId, isActive: true },
      include: {
        workoutDays: {
          include: { sessions: true },
        },
      },
    });

    if (!workoutPlan) {
      throw new NotFoundError("Active workout plan not found");
    }

    const sessions = await prisma.workoutSession.findMany({
      where: {
        workoutDay: {
          workoutPlanId: workoutPlan.id,
        },
        startedAt: {
          gte: fromDate.toDate(),
          lte: toDate.toDate(),
        },
      },
      include: {
        workoutDay: { select: { name: true } },
      },
      orderBy: { startedAt: "asc" },
    });

    const consistencyByDay: Record<string, DayConsistencyDto> = {};
    const bestCompletedSessionByDay = new Map<string, SessionRecord>();

    sessions.forEach((session) => {
      const dateKey = dayjs.utc(session.startedAt).format("YYYY-MM-DD");

      if (!consistencyByDay[dateKey]) {
        consistencyByDay[dateKey] = {
          workoutDayCompleted: false,
          workoutDayStarted: false,
          completedSessions: [],
        };
      }

      consistencyByDay[dateKey].workoutDayStarted = true;

      if (session.completedAt === null) return;

      const current = bestCompletedSessionByDay.get(dateKey);
      if (!current || isBetterSession(session, current)) {
        bestCompletedSessionByDay.set(dateKey, session);
      }
    });

    const completedSessions: CompletedSessionDto[] = [];

    bestCompletedSessionByDay.forEach((session, dateKey) => {
      const completedSession = toCompletedSessionDto(session);
      consistencyByDay[dateKey].workoutDayCompleted = true;
      consistencyByDay[dateKey].completedSessions.push(completedSession);
      completedSessions.push(completedSession);
    });

    const completedWorkoutsCount = completedSessions.length;
    const startedDaysCount = Object.keys(consistencyByDay).length;
    const conclusionRate =
      startedDaysCount > 0 ? completedWorkoutsCount / startedDaysCount : 0;

    const totalTimeInSeconds = completedSessions.reduce(
      (total, session) => total + session.durationInSeconds,
      0
    );

    const now = dayjs.utc();
    const workoutStreak = await calculateWorkoutStreak({
      workoutPlanId: workoutPlan.id,
      workoutDays: workoutPlan.workoutDays,
      planStartsAt: workoutPlan.startsAt,
      referenceDate: now.isBefore(toDate) ? now : toDate,
    });

    return {
      workoutStreak,
      consistencyByDay,
      completedWorkoutsCount,
      conclusionRate,
      totalTimeInSeconds,
    };
  }
}
