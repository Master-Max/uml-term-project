// Adds a few synthetic posts. No real people or company data.
import { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

const adapter = new PrismaBetterSqlite3({ url: process.env.DATABASE_URL ?? "file:./dev.db" });
const prisma = new PrismaClient({ adapter });

const samples = [
  { author: "Test User A", body: "First synthetic post." },
  { author: "Test User B", body: "Checking that the list shows newest first." },
  { author: "Test User C", body: "Seed data for the demo environment." },
];

for (const data of samples) await prisma.post.create({ data });
console.log(`Seeded ${samples.length} posts.`);
await prisma.$disconnect();
