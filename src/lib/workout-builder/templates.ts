import { REHABILITATION_REGION_LABELS } from "../training-options.js";
import { byIds, SLOTS as S } from "./slots.js";
import type {
  ExerciseSlot,
  SessionArea,
  SessionTemplate,
  TrainingProfile,
} from "./types.js";

const template = (
  key: string,
  name: string,
  area: SessionArea,
  slots: ExerciseSlot[],
  finisher?: ExerciseSlot[]
): SessionTemplate => ({ key, name, area, slots, finisher });

const alternate = (templates: SessionTemplate[], days: number) =>
  Array.from(
    { length: days },
    (_, index) => templates[index % templates.length]
  );

const FULL_A = template("full-a", "Corpo inteiro A", "LOWER", [
  S.squat,
  S.chestPress,
  S.row,
  S.hinge,
  S.verticalPush,
  S.core,
  S.biceps,
  S.triceps,
  S.calves,
]);
const FULL_B = template("full-b", "Corpo inteiro B", "UPPER", [
  S.hipThrust,
  S.verticalPull,
  S.chestPress,
  S.lunge,
  S.lateralRaise,
  S.row,
  S.core,
  S.triceps,
  S.biceps,
]);
const UPPER_A = template("upper-a", "Superiores A", "UPPER", [
  S.chestPress,
  S.row,
  S.verticalPush,
  S.verticalPull,
  S.chestIsolation,
  S.lateralRaise,
  S.biceps,
  S.triceps,
  S.core,
]);
const UPPER_B = template("upper-b", "Superiores B", "UPPER", [
  S.verticalPull,
  S.chestPress,
  S.row,
  S.lateralRaise,
  S.rearDelt,
  S.chestIsolation,
  S.triceps,
  S.biceps,
  S.core,
]);
const LOWER_A = template("lower-a", "Inferiores A", "LOWER", [
  S.squat,
  S.hinge,
  S.lunge,
  S.quadIsolation,
  S.hamstringIsolation,
  S.calves,
  S.gluteIsolation,
  S.core,
]);
const LOWER_B = template("lower-b", "Inferiores B", "LOWER", [
  S.hipThrust,
  S.squat,
  S.hamstringIsolation,
  S.lunge,
  S.gluteIsolation,
  S.calves,
  S.quadIsolation,
  S.core,
]);
const GLUTES = template("glutes", "Glúteos", "LOWER", [
  S.hipThrust,
  S.lunge,
  S.hinge,
  S.gluteIsolation,
  S.hipThrust,
  S.gluteIsolation,
  S.squat,
  S.core,
]);
const PUSH = template("push", "Peito, ombros e tríceps", "UPPER", [
  S.chestPress,
  S.verticalPush,
  S.chestPress,
  S.chestIsolation,
  S.lateralRaise,
  S.triceps,
  S.triceps,
  S.core,
]);
const PULL = template("pull", "Costas e bíceps", "UPPER", [
  S.verticalPull,
  S.row,
  S.row,
  S.rearDelt,
  S.biceps,
  S.biceps,
  S.core,
  S.carry,
]);
const LEGS = template("legs", "Pernas", "LOWER", LOWER_A.slots);

const HYPERTROPHY_SPLITS: Record<string, Record<number, SessionTemplate[]>> = {
  BALANCED: {
    2: [FULL_A, FULL_B],
    3: [FULL_A, FULL_B, FULL_A],
    4: [UPPER_A, LOWER_A, UPPER_B, LOWER_B],
    5: [UPPER_A, LOWER_A, PUSH, PULL, LEGS],
    6: [PUSH, PULL, LEGS, UPPER_A, LOWER_B, UPPER_B],
  },
  UPPER_BODY: {
    2: [FULL_B, FULL_A],
    3: [UPPER_A, LOWER_A, UPPER_B],
    4: [UPPER_A, LOWER_A, PUSH, PULL],
    5: [PUSH, PULL, LOWER_A, UPPER_A, UPPER_B],
    6: [PUSH, PULL, LEGS, UPPER_A, UPPER_B, PUSH],
  },
  LOWER_BODY: {
    2: [FULL_A, FULL_B],
    3: [LOWER_A, UPPER_A, LOWER_B],
    4: [LOWER_A, UPPER_A, LOWER_B, FULL_B],
    5: [LOWER_A, UPPER_A, LOWER_B, UPPER_B, GLUTES],
    6: [LOWER_A, PUSH, LOWER_B, PULL, GLUTES, UPPER_A],
  },
  GLUTES: {
    2: [GLUTES, FULL_B],
    3: [GLUTES, UPPER_A, LOWER_A],
    4: [GLUTES, UPPER_A, LOWER_A, UPPER_B],
    5: [GLUTES, UPPER_A, LOWER_A, UPPER_B, LOWER_B],
    6: [GLUTES, UPPER_A, LOWER_A, UPPER_B, LOWER_B, FULL_B],
  },
};

const WEIGHT_LOSS_A = template(
  "weight-loss-a",
  "Corpo inteiro + cardio A",
  "LOWER",
  [S.squat, S.chestPress, S.row, S.hinge, S.core, S.lunge, S.verticalPush],
  [S.steadyCardio]
);
const WEIGHT_LOSS_B = template(
  "weight-loss-b",
  "Corpo inteiro + cardio B",
  "UPPER",
  [
    S.hipThrust,
    S.verticalPull,
    S.lunge,
    S.chestPress,
    S.core,
    S.row,
    S.lateralRaise,
  ],
  [S.steadyCardio]
);
const CIRCUIT_A = template("circuit-a", "Circuito A", "LOWER", [
  S.squat,
  S.chestPress,
  S.intervalCardio,
  S.row,
  S.lunge,
  S.intervalCardio,
  S.core,
  S.plyo,
]);
const CIRCUIT_B = template("circuit-b", "Circuito B", "UPPER", [
  S.hinge,
  S.verticalPush,
  S.intervalCardio,
  S.lunge,
  S.row,
  S.intervalCardio,
  S.core,
  S.hipThrust,
]);
const CARDIO_CORE = template("cardio-core", "Cardio e abdômen", "LOWER", [
  S.steadyCardio,
  S.core,
  S.core,
  S.core,
  S.mobility,
  S.steadyCardio,
]);

const getWeightLossSequence = (focus: string, days: number) => {
  const templates =
    focus === "CIRCUIT"
      ? [CIRCUIT_A, CIRCUIT_B]
      : [WEIGHT_LOSS_A, WEIGHT_LOSS_B];
  if (days < 5) {
    return alternate(templates, days);
  }
  return [...alternate(templates, days - 1), CARDIO_CORE];
};

const MOBILITY_SLOTS: Record<string, ExerciseSlot[]> = {
  POSTURE: [
    byIds("gato-camelo", "rotacao-toracica"),
    byIds("alongamento-peitoral"),
    byIds("face-pull", "abertura-elastico", "crucifixo-inverso"),
    byIds("dead-bug", "perdigueiro"),
    byIds("superman", "cobra"),
    byIds("deslizamento-parede", "circulos-bracos"),
    byIds("alongamento-flexor-quadril"),
    byIds("ponte-gluteo"),
    byIds("remada-baixa", "remada-unilateral-halter", "remada-invertida"),
    byIds("prancha"),
    byIds("postura-crianca"),
    byIds("alongamento-pescoco"),
  ],
  HIPS_AND_LEGS: [
    byIds("circulos-quadril"),
    byIds("alongamento-flexor-quadril"),
    byIds("alongamento-posterior-coxa"),
    byIds("alongamento-adutores"),
    byIds("alongamento-gluteo"),
    byIds("mobilidade-tornozelo"),
    byIds("ponte-gluteo", "ponte-unilateral"),
    byIds("agachamento-livre-peso-corporal", "agachamento-goblet"),
    byIds("alongamento-quadriceps"),
    byIds("alongamento-panturrilha"),
    byIds("abducao-quadril-deitado", "ostra-elastico"),
    byIds("dead-bug"),
  ],
  SHOULDERS_AND_NECK: [
    byIds("circulos-bracos"),
    byIds("deslizamento-parede"),
    byIds("alongamento-peitoral"),
    byIds("alongamento-pescoco"),
    byIds("rotacao-externa-ombro"),
    byIds("abertura-elastico", "face-pull"),
    byIds("isometria-pescoco"),
    byIds("rotacao-toracica"),
    byIds("rotacao-interna-ombro"),
    byIds("alongamento-peitoral-costas"),
    byIds("crucifixo-inverso"),
    byIds("prancha"),
  ],
  FULL_BODY: [
    byIds("gato-camelo"),
    byIds("circulos-quadril"),
    byIds("circulos-bracos"),
    byIds("alongamento-flexor-quadril"),
    byIds("alongamento-posterior-coxa"),
    byIds("rotacao-toracica"),
    byIds("alongamento-peitoral"),
    byIds("mobilidade-tornozelo"),
    byIds("dead-bug", "perdigueiro"),
    byIds("ponte-gluteo"),
    byIds("postura-crianca"),
    byIds("alongamento-lateral-tronco"),
  ],
};

const REHABILITATION_SLOTS: Record<string, ExerciseSlot[]> = {
  KNEE: [
    byIds("isometria-parede"),
    byIds("extensao-terminal-joelho"),
    byIds("ponte-gluteo"),
    byIds("ostra-elastico", "abducao-quadril-deitado"),
    byIds("subida-no-banco"),
    byIds("panturrilha-em-pe"),
    byIds("dead-bug"),
    byIds("alongamento-posterior-coxa"),
    byIds("bicicleta-ergometrica", "caminhada"),
    byIds("cadeira-abdutora", "abducao-quadril-deitado"),
    byIds("mesa-flexora", "cadeira-flexora"),
    byIds("prancha"),
  ],
  SHOULDER: [
    byIds("circulos-bracos"),
    byIds("rotacao-externa-ombro"),
    byIds("rotacao-interna-ombro"),
    byIds("abertura-elastico", "face-pull"),
    byIds("deslizamento-parede"),
    byIds("remada-baixa", "remada-unilateral-halter", "remada-invertida"),
    byIds("alongamento-peitoral"),
    byIds("dead-bug"),
    byIds("ponte-gluteo"),
    byIds("crucifixo-inverso"),
    byIds("perdigueiro"),
    byIds("caminhada", "bicicleta-ergometrica"),
  ],
  LOWER_BACK: [
    byIds("gato-camelo"),
    byIds("dead-bug"),
    byIds("perdigueiro"),
    byIds("ponte-gluteo"),
    byIds("pallof-press"),
    byIds("prancha"),
    byIds("alongamento-gluteo"),
    byIds("alongamento-flexor-quadril"),
    byIds("postura-crianca"),
    byIds("prancha-lateral"),
    byIds("caminhada", "bicicleta-ergometrica"),
    byIds("abducao-quadril-deitado"),
  ],
  HIP: [
    byIds("circulos-quadril"),
    byIds("ponte-gluteo"),
    byIds("ostra-elastico"),
    byIds("abducao-quadril-deitado"),
    byIds("alongamento-flexor-quadril"),
    byIds("alongamento-gluteo"),
    byIds("alongamento-adutores"),
    byIds("dead-bug"),
    byIds("ponte-unilateral"),
    byIds("bicicleta-ergometrica", "caminhada"),
    byIds("isometria-parede"),
    byIds("perdigueiro"),
  ],
  ANKLE: [
    byIds("mobilidade-tornozelo"),
    byIds("panturrilha-em-pe"),
    byIds("panturrilha-sentado"),
    byIds("alongamento-panturrilha"),
    byIds("ponte-gluteo"),
    byIds("isometria-parede"),
    byIds("abducao-quadril-deitado"),
    byIds("dead-bug"),
    byIds("bicicleta-ergometrica"),
    byIds("ostra-elastico"),
    byIds("prancha"),
    byIds("agachamento-livre-peso-corporal"),
  ],
};

const ATHLETIC_LOWER = template(
  "athletic-lower",
  "Potência e pernas",
  "LOWER",
  [S.plyo, S.squat, S.hinge, S.lunge, S.core, S.calves, S.hipThrust, S.carry]
);
const ATHLETIC_UPPER = template(
  "athletic-upper",
  "Força superior e core",
  "UPPER",
  [
    S.chestPress,
    S.row,
    S.verticalPush,
    S.verticalPull,
    S.core,
    S.carry,
    S.rearDelt,
    S.core,
  ]
);
const ATHLETIC_FULL = template(
  "athletic-full",
  "Atlético corpo inteiro",
  "LOWER",
  [S.plyo, S.squat, S.chestPress, S.row, S.lunge, S.core, S.carry],
  [S.intervalCardio]
);
const ENDURANCE_A = template("endurance-a", "Força para endurance A", "LOWER", [
  S.lunge,
  S.hinge,
  S.calves,
  S.core,
  S.hipThrust,
  S.squat,
  S.gluteIsolation,
  S.core,
]);
const ENDURANCE_B = template("endurance-b", "Força para endurance B", "LOWER", [
  S.squat,
  S.plyo,
  S.hipThrust,
  S.lunge,
  S.core,
  S.row,
  S.calves,
  S.core,
]);
const COMBAT_A = template(
  "combat-a",
  "Força e explosão",
  "LOWER",
  [S.plyo, S.squat, S.chestPress, S.row, S.core, S.carry, S.hinge],
  [S.intervalCardio]
);
const COMBAT_B = template(
  "combat-b",
  "Força superior e core",
  "UPPER",
  [S.verticalPull, S.verticalPush, S.lunge, S.core, S.row, S.core, S.carry],
  [S.intervalCardio]
);

const getPerformanceSequence = (focus: string, days: number) => {
  if (focus === "RUNNING" || focus === "CYCLING") {
    return days < 4
      ? alternate([ENDURANCE_A, ENDURANCE_B], days)
      : alternate([ENDURANCE_A, ATHLETIC_UPPER, ENDURANCE_B], days);
  }
  if (focus === "COMBAT") {
    return alternate([COMBAT_A, COMBAT_B], days);
  }
  return alternate([ATHLETIC_LOWER, ATHLETIC_UPPER, ATHLETIC_FULL], days);
};

const getMobilitySequence = (focus: string, days: number) => {
  const slots = MOBILITY_SLOTS[focus] ?? MOBILITY_SLOTS.FULL_BODY;
  return alternate(
    [
      template("mobility-a", "Mobilidade A", "LOWER", slots),
      template("mobility-b", "Mobilidade B", "UPPER", slots),
    ],
    days
  );
};

const getRehabilitationSequence = (focus: string, days: number) => {
  const slots = REHABILITATION_SLOTS[focus] ?? REHABILITATION_SLOTS.LOWER_BACK;
  const label = REHABILITATION_REGION_LABELS[focus] ?? "";
  const area: SessionArea = focus === "SHOULDER" ? "UPPER" : "LOWER";
  return alternate(
    [
      template("rehabilitation-a", `Fortalecimento ${label} A`, area, slots),
      template("rehabilitation-b", `Fortalecimento ${label} B`, area, slots),
    ],
    days
  );
};

export const getSessionSequence = (
  profile: TrainingProfile
): SessionTemplate[] => {
  const days = Math.min(6, Math.max(2, profile.trainingDaysPerWeek));
  const focus = profile.goalFocus;

  switch (profile.trainingGoal) {
    case "HYPERTROPHY":
      return (HYPERTROPHY_SPLITS[focus] ?? HYPERTROPHY_SPLITS.BALANCED)[days];
    case "WEIGHT_LOSS":
      return getWeightLossSequence(focus, days);
    case "MOBILITY":
      return getMobilitySequence(focus, days);
    case "REHABILITATION":
      return getRehabilitationSequence(focus, days);
    case "PERFORMANCE":
      return getPerformanceSequence(focus, days);
  }
};
