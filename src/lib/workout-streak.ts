import dayjs from "dayjs";
import utc from "dayjs/plugin/utc.js";

import { prisma } from "./db.js";

dayjs.extend(utc);

const WEEKDAY_MAP: Record<number, string> = {
  0: "SUNDAY",
  1: "MONDAY",
  2: "TUESDAY",
  3: "WEDNESDAY",
  4: "THURSDAY",
  5: "FRIDAY",
  6: "SATURDAY",
};

const MAX_STREAK_LOOKBACK_IN_DAYS = 365;

interface CalculateWorkoutStreakInput {
  workoutPlanId: string;
  workoutDays: Array<{ weekDay: string; isRest: boolean }>;
  planStartsAt: Date;
  referenceDate: dayjs.Dayjs;
}

export const calculateWorkoutStreak = async ({
  workoutPlanId,
  workoutDays,
  planStartsAt,
  referenceDate,
}: CalculateWorkoutStreakInput): Promise<number> => {
  const planWeekDays = new Set(workoutDays.map((day) => day.weekDay));
  const restWeekDays = new Set(
    workoutDays.filter((day) => day.isRest).map((day) => day.weekDay),
  );

  const completedSessions = await prisma.workoutSession.findMany({
    where: {
      workoutDay: { workoutPlanId },
      completedAt: { not: null },
    },
    select: { startedAt: true },
  });

  const completedDates = new Set(
    completedSessions.map((session) =>
      dayjs.utc(session.startedAt).format("YYYY-MM-DD"),
    ),
  );

  const today = referenceDate.startOf("day");
  const firstDay = dayjs.utc(planStartsAt).startOf("day");

  let streak = 0;
  let day = today;

  for (let i = 0; i < MAX_STREAK_LOOKBACK_IN_DAYS; i++) {
    if (day.isBefore(firstDay)) break;

    const weekDay = WEEKDAY_MAP[day.day()];

    if (!planWeekDays.has(weekDay)) {
      day = day.subtract(1, "day");
      continue;
    }

    if (restWeekDays.has(weekDay)) {
      streak++;
      day = day.subtract(1, "day");
      continue;
    }

    if (completedDates.has(day.format("YYYY-MM-DD"))) {
      streak++;
      day = day.subtract(1, "day");
      continue;
    }

    if (day.isSame(today, "day")) {
      day = day.subtract(1, "day");
      continue;
    }

    break;
  }

  return streak;
};
