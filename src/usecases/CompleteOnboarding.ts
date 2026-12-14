import dayjs from "dayjs";

import type {
  BodyRegion,
  ExperienceLevel,
  TrainingGoal,
  TrainingLocation,
} from "../generated/prisma/enums.js";
import { prisma } from "../lib/db.js";
import { toUserTrainData, UserTrainData } from "../lib/user-train-data.js";

interface InputDto {
  userId: string;
  experienceLevel: ExperienceLevel;
  trainingGoal: TrainingGoal;
  goalFocus: string;
  trainingDaysPerWeek: number;
  sessionDurationInMinutes: number;
  trainingLocation: TrainingLocation;
  injuries: BodyRegion[];
  weightInGrams: number;
  heightInCentimeters: number;
  age: number;
  bodyFatPercentage?: number;
}

type OutputDto = UserTrainData;

export class CompleteOnboarding {
  async execute(dto: InputDto): Promise<OutputDto> {
    const user = await prisma.user.update({
      where: { id: dto.userId },
      data: {
        experienceLevel: dto.experienceLevel,
        trainingGoal: dto.trainingGoal,
        goalFocus: dto.goalFocus,
        trainingDaysPerWeek: dto.trainingDaysPerWeek,
        sessionDurationInMinutes: dto.sessionDurationInMinutes,
        trainingLocation: dto.trainingLocation,
        injuries: dto.injuries,
        weightInGrams: dto.weightInGrams,
        heightInCentimeters: dto.heightInCentimeters,
        age: dto.age,
        bodyFatPercentage: dto.bodyFatPercentage ?? null,
        onboardingCompletedAt: dayjs().toDate(),
      },
    });

    return toUserTrainData(user);
  }
}
