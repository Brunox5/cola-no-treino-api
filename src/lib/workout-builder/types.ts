import type { CatalogExercise } from "../../generated/prisma/client.js";
import type {
  BodyRegion,
  ExerciseCategory,
  ExperienceLevel,
  MovementPattern,
  MuscleGroup,
  TrainingGoal,
  TrainingLocation,
  WeekDay,
} from "../../generated/prisma/enums.js";

export type CatalogItem = CatalogExercise;

export interface TrainingProfile {
  experienceLevel: ExperienceLevel;
  trainingGoal: TrainingGoal;
  goalFocus: string;
  trainingDaysPerWeek: number;
  sessionDurationInMinutes: number;
  trainingLocation: TrainingLocation;
  injuries: BodyRegion[];
}

export interface ExerciseSlot {
  ids?: string[];
  categories?: ExerciseCategory[];
  patterns?: MovementPattern[];
  muscles?: MuscleGroup[];
}

export type SessionArea = "UPPER" | "LOWER";

export interface SessionTemplate {
  key: string;
  name: string;
  area: SessionArea;
  slots: ExerciseSlot[];
  finisher?: ExerciseSlot[];
}

export interface Prescription {
  sets: number;
  reps: number;
  durationInSeconds: number | null;
  restTimeInSeconds: number;
}

export interface BuiltExercise extends Prescription {
  order: number;
  name: string;
  catalogExerciseId: string;
}

export interface BuiltWorkoutDay {
  name: string;
  weekDay: WeekDay;
  isRest: boolean;
  estimatedDurationInSeconds: number;
  coverImageUrl: string;
  exercises: BuiltExercise[];
}
