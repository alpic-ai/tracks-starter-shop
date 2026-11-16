import { prisma } from "@/lib/db";
import { seed } from "@/lib/seed";

seed().finally(() => prisma.$disconnect());
