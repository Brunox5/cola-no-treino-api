import { getCoverImage } from "./cover-images.js";
import { ExerciseSelector } from "./exercise-selector.js";
import {
  estimateDurationInSeconds,
  getBasePrescription,
} from "./prescription.js";
import { createSeededRandom } from "./random.js";
import { getTrainingWeekDays, WEEK_DAYS } from "./schedule.js";
import { getSessionSequence } from "./templates.js";
import type {
  BuiltExercise,
  BuiltWorkoutDay,
  CatalogItem,
  TrainingProfile,
} from "./types.js";

interface BuildWorkoutPlanInput {
  profile: TrainingProfile;
  catalog: CatalogItem[];
  seed: string;
}

const REST_DAY_NAME = "Descanso";

const SESSION_FILL_RATIO = 0.9;

const getMaxExerciseCount = (profile: TrainingProfile) =>
  profile.trainingGoal === "MOBILITY" ||
  profile.trainingGoal === "REHABILITATION"
    ? 12
    : 10;

export const buildWorkoutPlan = ({
  profile,
  catalog,
  seed,
}: BuildWorkoutPlanInput): BuiltWorkoutDay[] => {
  const selector = new ExerciseSelector(
    catalog,
    profile,
    createSeededRandom(seed)
  );
  const sequence = getSessionSequence(profile);
  const trainingWeekDays = getTrainingWeekDays(profile.trainingDaysPerWeek);
  const maxExerciseCount = getMaxExerciseCount(profile);
  const targetInSeconds =
    profile.sessionDurationInMinutes * 60 * SESSION_FILL_RATIO;
  const isSessionFull = (main: CatalogItem[], finisher: CatalogItem[]) =>
    estimateDurationInSeconds(
      [...main, ...finisher].map((exercise) =>
        getBasePrescription(exercise, profile)
      )
    ) >= targetInSeconds;
  const exercisesByTemplate = new Map<string, BuiltExercise[]>();

  return WEEK_DAYS.map((weekDay, dayIndex) => {
    const sessionIndex = trainingWeekDays.indexOf(weekDay);

    if (sessionIndex === -1) {
      return {
        name: REST_DAY_NAME,
        weekDay,
        isRest: true,
        estimatedDurationInSeconds: 0,
        coverImageUrl: getCoverImage("UPPER", dayIndex),
        exercises: [],
      };
    }

    const template = sequence[sessionIndex];
    let exercises = exercisesByTemplate.get(template.key);
    if (!exercises) {
      exercises = selector
        .pickForTemplate(template, isSessionFull, maxExerciseCount)
        .map((exercise, order) => ({
          order,
          name: exercise.name,
          catalogExerciseId: exercise.id,
          ...getBasePrescription(exercise, profile),
        }));
      exercisesByTemplate.set(template.key, exercises);
    }

    return {
      name: template.name,
      weekDay,
      isRest: false,
      estimatedDurationInSeconds: estimateDurationInSeconds(exercises),
      coverImageUrl: getCoverImage(template.area, sessionIndex),
      exercises,
    };
  });
};
