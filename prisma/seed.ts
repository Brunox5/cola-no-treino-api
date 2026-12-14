import "dotenv/config";

import { readFileSync } from "node:fs";

import z from "zod";

import {
  BodyRegion,
  Equipment,
  ExerciseCategory,
  ExperienceLevel,
  MovementPattern,
  MuscleGroup,
} from "../src/generated/prisma/enums.js";
import { prisma } from "../src/lib/db.js";

const CatalogExerciseSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  description: z.string().min(1),
  instructions: z.array(z.string().min(1)).min(1),
  tips: z.array(z.string().min(1)),
  videoUrl: z.url().nullable(),
  imageUrl: z.url().nullable(),
  category: z.enum(ExerciseCategory),
  movementPattern: z.enum(MovementPattern),
  primaryMuscle: z.enum(MuscleGroup),
  secondaryMuscles: z.array(z.enum(MuscleGroup)),
  equipment: z.array(z.enum(Equipment)).min(1),
  difficulty: z.enum(ExperienceLevel),
  contraindications: z.array(z.enum(BodyRegion)),
  isTimeBased: z.boolean(),
});

const catalogPath = new URL("./data/catalog-exercises.json", import.meta.url);

const seedCatalog = async () => {
  const catalog = z
    .array(CatalogExerciseSchema)
    .parse(JSON.parse(readFileSync(catalogPath, "utf-8")));

  await prisma.$transaction(
    catalog.map(({ id, ...data }) =>
      prisma.catalogExercise.upsert({
        where: { id },
        create: { id, ...data },
        update: data,
      })
    )
  );

  console.log(`${catalog.length} exercícios do catálogo sincronizados.`);
};

seedCatalog().finally(() => prisma.$disconnect());
