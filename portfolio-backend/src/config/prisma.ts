import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL is not set');
}

// Create the Postgres adapter
const adapter = new PrismaPg({
  connectionString,
});

// Create Prisma Client with the adapter
export const prisma = new PrismaClient({ adapter });

export default prisma;
