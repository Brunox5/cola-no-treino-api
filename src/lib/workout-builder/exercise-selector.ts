import type {
  BodyRegion,
  Equipment,
  ExperienceLevel,
  TrainingLocation,
} from "../../generated/prisma/enums.js";
import { FALLBACK_SLOTS } from "./slots.js";
import type {
  CatalogItem,
  ExerciseSlot,
  SessionTemplate,
  TrainingProfile,
} from "./types.js";

const LEVEL_RANK: Record<ExperienceLevel, number> = {
  BEGINNER: 0,
  INTERMEDIATE: 1,
  ADVANCED: 2,
};

const HOME_EQUIPMENT: Equipment[] = [
  "BODYWEIGHT",
  "DUMBBELL",
  "KETTLEBELL",
  "RESISTANCE_BAND",
  "BENCH",
  "PULL_UP_BAR",
  "MAT",
  "JUMP_ROPE",
];

const AVAILABLE_EQUIPMENT: Record<TrainingLocation, Set<Equipment> | null> = {
  GYM: null,
  HOME_EQUIPMENT: new Set(HOME_EQUIPMENT),
  BODYWEIGHT: new Set<Equipment>(["BODYWEIGHT", "MAT"]),
};

const LOADED_EQUIPMENT: Equipment[] = [
  "BARBELL",
  "DUMBBELL",
  "MACHINE",
  "CABLE",
  "KETTLEBELL",
];

const STRENGTH_GOALS = ["HYPERTROPHY", "PERFORMANCE", "WEIGHT_LOSS"];

const HIGH_IMPACT_REGIONS: BodyRegion[] = ["KNEE", "ANKLE"];

const REHABILITATION_REGIONS: BodyRegion[] = [
  "KNEE",
  "SHOULDER",
  "LOWER_BACK",
  "HIP",
  "ANKLE",
];

export class ExerciseSelector {
  private readonly usedInPlan = new Set<string>();
  private readonly blockedRegions: Set<BodyRegion>;
  private readonly catalogById: Map<string, CatalogItem>;

  constructor(
    private readonly catalog: CatalogItem[],
    private readonly profile: TrainingProfile,
    private readonly random: () => number
  ) {
    this.catalogById = new Map(catalog.map((item) => [item.id, item]));
    this.blockedRegions = new Set(profile.injuries);
    const rehabilitationRegion = REHABILITATION_REGIONS.find(
      (region) => region === profile.goalFocus
    );
    if (profile.trainingGoal === "REHABILITATION" && rehabilitationRegion) {
      this.blockedRegions.add(rehabilitationRegion);
    }
  }

  pickForTemplate(
    template: SessionTemplate,
    isSessionFull: (main: CatalogItem[], finisher: CatalogItem[]) => boolean,
    maxCount: number
  ): CatalogItem[] {
    const finisher: CatalogItem[] = [];
    for (const slot of template.finisher ?? []) {
      const exercise = this.pickForSlot(slot, finisher);
      if (exercise) finisher.push(exercise);
    }

    const main: CatalogItem[] = [];
    for (const slot of [...template.slots, ...FALLBACK_SLOTS]) {
      if (
        main.length + finisher.length >= maxCount ||
        (main.length > 0 && isSessionFull(main, finisher))
      ) {
        break;
      }
      const exercise = this.pickForSlot(slot, [...main, ...finisher]);
      if (exercise) main.push(exercise);
    }

    const picked = [...main, ...finisher];
    picked.forEach((exercise) => this.usedInPlan.add(exercise.id));
    return picked;
  }

  private pickForSlot(
    slot: ExerciseSlot,
    alreadyPicked: CatalogItem[]
  ): CatalogItem | undefined {
    const pickedIds = new Set(alreadyPicked.map((exercise) => exercise.id));
    const candidates = this.getCandidates(slot).filter(
      (exercise) => !pickedIds.has(exercise.id) && this.isAllowed(exercise)
    );

    let best: CatalogItem | undefined;
    let bestScore = Number.NEGATIVE_INFINITY;
    for (const exercise of candidates) {
      const score = this.score(exercise, slot);
      if (score > bestScore) {
        best = exercise;
        bestScore = score;
      }
    }
    return best;
  }

  private getCandidates(slot: ExerciseSlot): CatalogItem[] {
    if (slot.ids) {
      return slot.ids
        .map((id) => this.catalogById.get(id))
        .filter((exercise): exercise is CatalogItem => exercise !== undefined);
    }
    return this.catalog.filter(
      (exercise) =>
        (!slot.categories || slot.categories.includes(exercise.category)) &&
        (!slot.patterns || slot.patterns.includes(exercise.movementPattern)) &&
        (!slot.muscles || slot.muscles.includes(exercise.primaryMuscle))
    );
  }

  private isAllowed(exercise: CatalogItem): boolean {
    return (
      this.hasEquipment(exercise) &&
      LEVEL_RANK[exercise.difficulty] <=
        LEVEL_RANK[this.profile.experienceLevel] &&
      !exercise.contraindications.some((region) =>
        this.blockedRegions.has(region)
      ) &&
      !this.isHighImpactExcluded(exercise)
    );
  }

  private hasEquipment(exercise: CatalogItem): boolean {
    const available = AVAILABLE_EQUIPMENT[this.profile.trainingLocation];
    if (!available) return true;
    return (
      exercise.equipment.includes("BODYWEIGHT") ||
      exercise.equipment.every((item) => available.has(item)) ||
      (exercise.equipment.includes("RESISTANCE_BAND") &&
        available.has("RESISTANCE_BAND"))
    );
  }

  private isHighImpactExcluded(exercise: CatalogItem): boolean {
    if (this.profile.goalFocus !== "LOW_IMPACT") return false;
    if (exercise.category === "PLYOMETRIC") return true;
    return (
      exercise.category === "CARDIO" &&
      exercise.contraindications.some((region) =>
        HIGH_IMPACT_REGIONS.includes(region)
      )
    );
  }

  private score(exercise: CatalogItem, slot: ExerciseSlot): number {
    let score = this.random();
    if (exercise.difficulty === this.profile.experienceLevel) score += 2;
    if (this.usedInPlan.has(exercise.id)) score -= 3;
    if (slot.ids) {
      score += (slot.ids.length - slot.ids.indexOf(exercise.id)) * 0.5;
    }
    const isStrengthGoal = STRENGTH_GOALS.includes(this.profile.trainingGoal);
    if (
      isStrengthGoal &&
      exercise.isTimeBased &&
      exercise.category === "STRENGTH"
    ) {
      score -= 2;
    }
    if (
      isStrengthGoal &&
      this.profile.trainingLocation === "GYM" &&
      exercise.equipment.some((item) => LOADED_EQUIPMENT.includes(item))
    ) {
      score += 1.5;
    }
    return score;
  }
}
