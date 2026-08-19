import "dotenv/config";

import * as bcrypt from "bcryptjs";
import { PrismaClient } from "../generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

function getRequiredEnv(name: string): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(`${name} is missing.`);
  }

  return value;
}

const connectionString = getRequiredEnv("DATABASE_URL");
const adminEmail = getRequiredEnv("ADMIN_EMAIL");
const adminPassword = getRequiredEnv("ADMIN_PASSWORD");
const adminName = process.env.ADMIN_NAME || "Pragyan Thapaliya";

if (adminPassword.length < 10) {
  throw new Error("ADMIN_PASSWORD must contain at least 10 characters.");
}

const adapter = new PrismaPg({
  connectionString,
});

const prisma = new PrismaClient({
  adapter,
});

async function main() {
  const hashedPassword = await bcrypt.hash(adminPassword, 12);

  const admin = await prisma.admin.upsert({
    where: {
      email: adminEmail,
    },

    update: {
      name: adminName,
      password: hashedPassword,
    },

    create: {
      name: adminName,
      email: adminEmail,
      password: hashedPassword,
    },
  });

  console.log(`Admin account ready: ${admin.email}`);
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
