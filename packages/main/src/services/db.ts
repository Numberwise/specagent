import { PrismaClient } from '@prisma/client';

let prisma: PrismaClient | undefined;

export function getDB() {
  if (!prisma) prisma = new PrismaClient();
  return prisma;
}

export async function closeDB() {
  if (prisma) await prisma.$disconnect();
}
