import type { TrainingGoal } from "../generated/prisma/enums.js";

export const GOAL_LABELS: Record<TrainingGoal, string> = {
  HYPERTROPHY: "Hipertrofia",
  MOBILITY: "Mobilidade e postura",
  WEIGHT_LOSS: "Emagrecimento",
  REHABILITATION: "Reabilitação",
  PERFORMANCE: "Performance",
};

export const REHABILITATION_REGION_LABELS: Record<string, string> = {
  KNEE: "do joelho",
  SHOULDER: "do ombro",
  LOWER_BACK: "da lombar",
  HIP: "do quadril",
  ANKLE: "do tornozelo",
};

export const GOAL_FOCUS_OPTIONS = {
  HYPERTROPHY: ["BALANCED", "UPPER_BODY", "LOWER_BODY", "GLUTES"],
  MOBILITY: ["POSTURE", "HIPS_AND_LEGS", "SHOULDERS_AND_NECK", "FULL_BODY"],
  WEIGHT_LOSS: ["STRENGTH_AND_CARDIO", "CIRCUIT", "LOW_IMPACT"],
  REHABILITATION: ["KNEE", "SHOULDER", "LOWER_BACK", "HIP", "ANKLE"],
  PERFORMANCE: [
    "RUNNING",
    "FIELD_SPORTS",
    "COURT_SPORTS",
    "COMBAT",
    "CYCLING",
    "OTHER",
  ],
} as const satisfies Record<TrainingGoal, readonly string[]>;

export const isValidGoalFocus = (goal: TrainingGoal, focus: string) =>
  (GOAL_FOCUS_OPTIONS[goal] as readonly string[]).includes(focus);
