import type { User } from "../generated/prisma/client.js";

export const toUserTrainData = (user: User) => ({
  userId: user.id,
  userName: user.name,
  weightInGrams: user.weightInGrams,
  heightInCentimeters: user.heightInCentimeters,
  age: user.age,
  bodyFatPercentage: user.bodyFatPercentage,
  experienceLevel: user.experienceLevel,
  trainingGoal: user.trainingGoal,
  goalFocus: user.goalFocus,
  trainingDaysPerWeek: user.trainingDaysPerWeek,
  sessionDurationInMinutes: user.sessionDurationInMinutes,
  trainingLocation: user.trainingLocation,
  injuries: user.injuries,
  isOnboardingCompleted: user.onboardingCompletedAt !== null,
});

export type UserTrainData = ReturnType<typeof toUserTrainData>;
