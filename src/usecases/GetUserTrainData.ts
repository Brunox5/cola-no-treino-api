import { prisma } from "../lib/db.js";
import { toUserTrainData, UserTrainData } from "../lib/user-train-data.js";

interface InputDto {
  userId: string;
}

type OutputDto = UserTrainData;

export class GetUserTrainData {
  async execute(dto: InputDto): Promise<OutputDto | null> {
    const user = await prisma.user.findUnique({
      where: { id: dto.userId },
    });

    if (!user) {
      return null;
    }

    if (
      user.weightInGrams === null ||
      user.heightInCentimeters === null ||
      user.age === null
    ) {
      return null;
    }

    return toUserTrainData(user);
  }
}
