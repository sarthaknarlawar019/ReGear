import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client.js";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

const categories = [
  { name: "Electronics", slug: "electronics" },
  { name: "Mobiles", slug: "mobiles" },
  { name: "Laptops", slug: "laptops" },
  { name: "Fashion", slug: "fashion" },
  { name: "Books", slug: "books" },
  { name: "Furniture", slug: "furniture" },
  { name: "Home Appliances", slug: "home-appliances" },
  { name: "Sports", slug: "sports" },
];

const seedCategories = async () => {
  try {
    for (const category of categories) {
      await prisma.category.upsert({
        where: { slug: category.slug },
        update: {},
        create: category,
      });
    }

    console.log("Categories seeded successfully");
  } catch (error) {
    console.error("Category seeding failed:", error);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
};

seedCategories();