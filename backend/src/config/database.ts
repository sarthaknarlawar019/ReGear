import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client.js";

const connectionString = process.env.DATABASE_URL!;
const schema = connectionString ? new URL(connectionString).searchParams.get("schema") : null;
const adapter = new PrismaPg({ connectionString }, schema ? { schema } : undefined);

const prisma = new PrismaClient({ adapter });

export default prisma;
