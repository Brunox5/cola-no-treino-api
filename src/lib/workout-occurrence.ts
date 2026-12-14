import dayjs from "dayjs";
import utc from "dayjs/plugin/utc.js";

import type { WeekDay } from "../generated/prisma/enums.js";

dayjs.extend(utc);

const WEEKDAY_INDEX: Record<WeekDay, number> = {
  SUNDAY: 0,
  MONDAY: 1,
  TUESDAY: 2,
  WEDNESDAY: 3,
  THURSDAY: 4,
  FRIDAY: 5,
  SATURDAY: 6,
};

const TIMEZONE_TOLERANCE_IN_HOURS = 12;

export interface WorkoutOccurrence {
  isToday: boolean;
  sessionsWindow: { start: Date; end: Date };
}

export const getWorkoutOccurrence = (
  currentDate: string,
  weekDay: WeekDay,
): WorkoutOccurrence => {
  const today = dayjs.utc(currentDate).startOf("day");
  const occurrence = today.day(WEEKDAY_INDEX[weekDay]);

  return {
    isToday: occurrence.isSame(today, "day"),
    sessionsWindow: {
      start: occurrence.subtract(TIMEZONE_TOLERANCE_IN_HOURS, "hour").toDate(),
      end: occurrence
        .add(1, "day")
        .add(TIMEZONE_TOLERANCE_IN_HOURS, "hour")
        .toDate(),
    },
  };
};
