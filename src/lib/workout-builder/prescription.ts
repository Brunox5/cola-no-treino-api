import type { ExperienceLevel } from "../../generated/prisma/enums.js";
import { STEADY_CARDIO_IDS } from "./slots.js";
import type { CatalogItem, Prescription, TrainingProfile } from "./types.js";

const LEVEL_INDEX: Record<ExperienceLevel, number> = {
  BEGINNER: 0,
  INTERMEDIATE: 1,
  ADVANCED: 2,
};

const NON_COMPOUND_PATTERNS = [
  "ISOLATION",
  "CORE",
  "MOBILITY",
  "ELBOW_FLEXION",
  "ELBOW_EXTENSION",
];

export const isCompoundPattern = (movementPattern: string) =>
  !NON_COMPOUND_PATTERNS.includes(movementPattern);

const roundToMinute = (seconds: number) => Math.round(seconds / 60) * 60;

const timed = (
  sets: number,
  durationInSeconds: number,
  restTimeInSeconds: number
): Prescription => ({ sets, reps: 1, durationInSeconds, restTimeInSeconds });

const repetitions = (
  sets: number,
  reps: number,
  restTimeInSeconds: number
): Prescription => ({ sets, reps, durationInSeconds: null, restTimeInSeconds });

const getCardioPrescription = (
  exercise: CatalogItem,
  profile: TrainingProfile,
  level: number
) => {
  if (STEADY_CARDIO_IDS.includes(exercise.id)) {
    const baseDuration =
      profile.trainingGoal === "WEIGHT_LOSS"
        ? 1200
        : profile.trainingGoal === "PERFORMANCE"
          ? 900
          : 600;
    const levelDuration = level === 0 ? baseDuration * 0.75 : baseDuration;
    const sessionShare = profile.sessionDurationInMinutes * 60 * 0.3;
    const duration = Math.max(300, Math.min(levelDuration, sessionShare));
    return timed(1, roundToMinute(duration), 60);
  }
  const rest = profile.goalFocus === "CIRCUIT" ? 20 : 30;
  return timed(3, [30, 40, 45][level], rest);
};

const getRepetitionPrescription = (
  exercise: CatalogItem,
  profile: TrainingProfile,
  level: number
) => {
  const isCompound = isCompoundPattern(exercise.movementPattern);
  const isCore = exercise.category === "CORE";

  switch (profile.trainingGoal) {
    case "HYPERTROPHY":
      if (isCore) return repetitions(3, 15, 45);
      return isCompound
        ? repetitions(
            [3, 3, 4][level],
            [12, 10, 8][level],
            [90, 90, 120][level]
          )
        : repetitions(3, 12, 60);
    case "WEIGHT_LOSS":
      return repetitions(
        3,
        isCore ? 15 : 12,
        profile.goalFocus === "CIRCUIT" ? 30 : 45
      );
    case "PERFORMANCE":
      if (isCore) return repetitions(3, 12, 45);
      return isCompound
        ? repetitions([3, 4, 4][level], [8, 6, 5][level], [90, 120, 150][level])
        : repetitions(3, 10, 60);
    case "MOBILITY":
      return repetitions(2, 12, 45);
    case "REHABILITATION":
      return repetitions([2, 3, 3][level], 12, 60);
  }
};

export const getBasePrescription = (
  exercise: CatalogItem,
  profile: TrainingProfile
): Prescription => {
  const level = LEVEL_INDEX[profile.experienceLevel];
  const isGentleGoal =
    profile.trainingGoal === "MOBILITY" ||
    profile.trainingGoal === "REHABILITATION";

  switch (exercise.category) {
    case "CARDIO":
      return getCardioPrescription(exercise, profile, level);
    case "STRETCHING":
      return timed(2, isGentleGoal && level > 0 ? 45 : 30, 15);
    case "MOBILITY":
      return exercise.isTimeBased ? timed(2, 30, 15) : repetitions(2, 10, 20);
    case "PLYOMETRIC":
      return exercise.isTimeBased
        ? timed(3, 30, 60)
        : repetitions(3, [5, 6, 6][level], 90);
    default:
      if (exercise.isTimeBased) {
        const durations = isGentleGoal ? [20, 30, 30] : [20, 30, 45];
        return timed(isGentleGoal ? 2 : 3, durations[level], 45);
      }
      return getRepetitionPrescription(exercise, profile, level);
  }
};

export const estimateDurationInSeconds = (prescriptions: Prescription[]) => {
  const warmUpInSeconds = 300;
  const secondsPerRep = 4;
  const total = prescriptions.reduce((sum, prescription) => {
    const workPerSet =
      prescription.durationInSeconds ?? prescription.reps * secondsPerRep;
    const restBetweenSets =
      prescription.restTimeInSeconds * Math.max(0, prescription.sets - 1);
    return sum + workPerSet * prescription.sets + restBetweenSets + 60;
  }, warmUpInSeconds);
  return roundToMinute(total);
};
