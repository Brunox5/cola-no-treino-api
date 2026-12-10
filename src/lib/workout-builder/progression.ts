import dayjs from "dayjs";

import type {
  ExerciseCategory,
  ExperienceLevel,
  MovementPattern,
  TrainingGoal,
} from "../../generated/prisma/enums.js";
import { isCompoundPattern } from "./prescription.js";
import type { Prescription } from "./types.js";

export const PLAN_DURATION_IN_WEEKS = 4;

export type PlanPhase = "ADAPTATION" | "VOLUME" | "INTENSITY" | "RECOVERY";

export const PLAN_PHASE_LABELS: Record<PlanPhase, string> = {
  ADAPTATION: "Adaptação",
  VOLUME: "Volume",
  INTENSITY: "Intensidade",
  RECOVERY: "Recuperação",
};

const BEGINNER_PHASES: PlanPhase[] = [
  "ADAPTATION",
  "ADAPTATION",
  "VOLUME",
  "RECOVERY",
];
const DEFAULT_PHASES: PlanPhase[] = [
  "ADAPTATION",
  "VOLUME",
  "INTENSITY",
  "RECOVERY",
];

export const getPlanWeek = (
  startsAt: Date,
  durationInWeeks: number,
  now = dayjs()
) => {
  const week = Math.floor(now.diff(dayjs(startsAt), "day") / 7) + 1;
  return Math.min(durationInWeeks, Math.max(1, week));
};

export const isPlanFinished = (
  startsAt: Date,
  durationInWeeks: number,
  now = dayjs()
) => !now.isBefore(dayjs(startsAt).add(durationInWeeks, "week"));

export const getPlanPhase = (
  week: number,
  experienceLevel: ExperienceLevel | null
): PlanPhase => {
  const phases =
    experienceLevel === "BEGINNER" ? BEGINNER_PHASES : DEFAULT_PHASES;
  return phases[Math.min(phases.length, Math.max(1, week)) - 1];
};

interface ProgressionContext {
  phase: PlanPhase;
  trainingGoal: TrainingGoal | null;
}

interface ProgressionExercise extends Prescription {
  category: ExerciseCategory | null;
  movementPattern: MovementPattern | null;
}

const STEADY_CARDIO_MIN_SECONDS = 300;

const roundToMinute = (seconds: number) => Math.round(seconds / 60) * 60;

const scaleDuration = (exercise: ProgressionExercise, factor: number) => {
  if (exercise.durationInSeconds === null) return null;
  if (exercise.durationInSeconds >= STEADY_CARDIO_MIN_SECONDS) {
    return roundToMinute(exercise.durationInSeconds * factor);
  }
  return exercise.durationInSeconds;
};

const addDuration = (exercise: ProgressionExercise, seconds: number) => {
  if (exercise.durationInSeconds === null) return null;
  if (exercise.durationInSeconds >= STEADY_CARDIO_MIN_SECONDS) {
    return exercise.durationInSeconds;
  }
  return exercise.durationInSeconds + seconds;
};

const toPrescription = (exercise: ProgressionExercise): Prescription => ({
  sets: exercise.sets,
  reps: exercise.reps,
  durationInSeconds: exercise.durationInSeconds,
  restTimeInSeconds: exercise.restTimeInSeconds,
});

const isStrengthCompound = (exercise: ProgressionExercise) =>
  (exercise.category === null || exercise.category === "STRENGTH") &&
  (exercise.movementPattern === null ||
    isCompoundPattern(exercise.movementPattern));

const isRepetitionBased = (exercise: ProgressionExercise) =>
  exercise.durationInSeconds === null;

const applyVolume = (
  exercise: ProgressionExercise,
  trainingGoal: TrainingGoal | null
): Prescription => {
  const base = toPrescription(exercise);
  switch (trainingGoal) {
    case "HYPERTROPHY":
    case "PERFORMANCE":
      if (isStrengthCompound(exercise) && isRepetitionBased(exercise)) {
        return { ...base, sets: base.sets + 1 };
      }
      return isRepetitionBased(exercise)
        ? { ...base, reps: base.reps + 2 }
        : { ...base, durationInSeconds: addDuration(exercise, 10) };
    case "WEIGHT_LOSS":
      return {
        ...base,
        restTimeInSeconds: Math.max(20, base.restTimeInSeconds - 15),
        durationInSeconds: addDuration(
          { ...exercise, durationInSeconds: scaleDuration(exercise, 1.15) },
          10
        ),
      };
    case "MOBILITY":
    case "REHABILITATION":
      return isRepetitionBased(exercise)
        ? { ...base, reps: base.reps + 2 }
        : { ...base, durationInSeconds: addDuration(exercise, 10) };
    default:
      return base;
  }
};

const applyIntensity = (
  exercise: ProgressionExercise,
  trainingGoal: TrainingGoal | null
): Prescription => {
  const base = toPrescription(exercise);
  switch (trainingGoal) {
    case "HYPERTROPHY":
    case "PERFORMANCE":
      if (isStrengthCompound(exercise) && isRepetitionBased(exercise)) {
        return {
          ...base,
          sets: base.sets + 1,
          reps: Math.max(4, base.reps - 2),
        };
      }
      return isRepetitionBased(exercise)
        ? { ...base, sets: base.sets + 1 }
        : { ...base, durationInSeconds: addDuration(exercise, 15) };
    case "WEIGHT_LOSS":
      return {
        ...base,
        sets: isRepetitionBased(exercise) ? base.sets + 1 : base.sets,
        restTimeInSeconds: Math.max(20, base.restTimeInSeconds - 30),
        durationInSeconds: addDuration(
          { ...exercise, durationInSeconds: scaleDuration(exercise, 1.3) },
          20
        ),
      };
    case "MOBILITY":
      return isRepetitionBased(exercise)
        ? { ...base, sets: base.sets + 1, reps: base.reps + 2 }
        : {
            ...base,
            sets: base.sets + 1,
            durationInSeconds: addDuration(exercise, 20),
          };
    case "REHABILITATION":
      return isRepetitionBased(exercise)
        ? { ...base, sets: base.sets + 1 }
        : { ...base, durationInSeconds: addDuration(exercise, 15) };
    default:
      return base;
  }
};

const applyRecovery = (exercise: ProgressionExercise): Prescription => ({
  ...toPrescription(exercise),
  sets: Math.max(1, Math.ceil(exercise.sets * 0.6)),
  durationInSeconds: scaleDuration(exercise, 0.7),
});

export const applyProgression = (
  exercise: ProgressionExercise,
  context: ProgressionContext
): Prescription => {
  switch (context.phase) {
    case "ADAPTATION":
      return toPrescription(exercise);
    case "VOLUME":
      return applyVolume(exercise, context.trainingGoal);
    case "INTENSITY":
      return applyIntensity(exercise, context.trainingGoal);
    case "RECOVERY":
      return applyRecovery(exercise);
  }
};
