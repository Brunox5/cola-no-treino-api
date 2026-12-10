import type { WeekDay } from "../../generated/prisma/enums.js";

export const WEEK_DAYS: WeekDay[] = [
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
  "SUNDAY",
];

const TRAINING_WEEK_DAYS: Record<number, WeekDay[]> = {
  2: ["MONDAY", "THURSDAY"],
  3: ["MONDAY", "WEDNESDAY", "FRIDAY"],
  4: ["MONDAY", "TUESDAY", "THURSDAY", "FRIDAY"],
  5: ["MONDAY", "TUESDAY", "WEDNESDAY", "FRIDAY", "SATURDAY"],
  6: ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"],
};

export const getTrainingWeekDays = (daysPerWeek: number) =>
  TRAINING_WEEK_DAYS[Math.min(6, Math.max(2, daysPerWeek))];
