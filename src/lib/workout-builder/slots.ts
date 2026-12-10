import type { ExerciseSlot } from "./types.js";

const slot = (definition: ExerciseSlot) => definition;

export const byIds = (...ids: string[]) => slot({ ids });

export const STEADY_CARDIO_IDS = [
  "caminhada-inclinada",
  "bicicleta-ergometrica",
  "eliptico",
  "corrida-esteira",
  "remo-ergometro",
  "caminhada",
];

export const SLOTS = {
  chestPress: slot({
    categories: ["STRENGTH"],
    patterns: ["HORIZONTAL_PUSH"],
    muscles: ["CHEST"],
  }),
  chestIsolation: slot({
    categories: ["STRENGTH"],
    patterns: ["ISOLATION"],
    muscles: ["CHEST"],
  }),
  verticalPush: slot({
    categories: ["STRENGTH"],
    patterns: ["VERTICAL_PUSH"],
    muscles: ["SHOULDERS"],
  }),
  lateralRaise: byIds("elevacao-lateral", "elevacao-frontal"),
  rearDelt: byIds("crucifixo-inverso", "face-pull", "abertura-elastico"),
  row: slot({
    categories: ["STRENGTH"],
    patterns: ["HORIZONTAL_PULL"],
    muscles: ["BACK"],
  }),
  verticalPull: slot({
    categories: ["STRENGTH"],
    patterns: ["VERTICAL_PULL"],
    muscles: ["BACK"],
  }),
  biceps: slot({ categories: ["STRENGTH"], patterns: ["ELBOW_FLEXION"] }),
  triceps: slot({ categories: ["STRENGTH"], patterns: ["ELBOW_EXTENSION"] }),
  squat: slot({
    categories: ["STRENGTH"],
    patterns: ["SQUAT"],
    muscles: ["QUADRICEPS", "ADDUCTORS"],
  }),
  hinge: slot({
    categories: ["STRENGTH"],
    patterns: ["HINGE"],
    muscles: ["HAMSTRINGS"],
  }),
  hipThrust: slot({
    categories: ["STRENGTH"],
    patterns: ["HINGE"],
    muscles: ["GLUTES"],
  }),
  lunge: slot({ categories: ["STRENGTH"], patterns: ["LUNGE"] }),
  quadIsolation: slot({
    categories: ["STRENGTH"],
    patterns: ["ISOLATION"],
    muscles: ["QUADRICEPS"],
  }),
  hamstringIsolation: slot({
    categories: ["STRENGTH"],
    patterns: ["ISOLATION"],
    muscles: ["HAMSTRINGS"],
  }),
  gluteIsolation: slot({
    categories: ["STRENGTH"],
    patterns: ["ISOLATION"],
    muscles: ["GLUTES", "ADDUCTORS"],
  }),
  calves: slot({
    categories: ["STRENGTH"],
    patterns: ["ISOLATION"],
    muscles: ["CALVES"],
  }),
  core: slot({ categories: ["CORE"] }),
  carry: slot({ patterns: ["CARRY"] }),
  plyo: slot({ categories: ["PLYOMETRIC"] }),
  steadyCardio: byIds(...STEADY_CARDIO_IDS),
  intervalCardio: byIds(
    "polichinelo",
    "escalador",
    "skipping",
    "pular-corda",
    "burpee"
  ),
  mobility: slot({ categories: ["MOBILITY", "STRETCHING"] }),
};

export const FALLBACK_SLOTS: ExerciseSlot[] = [
  SLOTS.core,
  SLOTS.mobility,
  SLOTS.core,
  SLOTS.mobility,
  SLOTS.mobility,
];
