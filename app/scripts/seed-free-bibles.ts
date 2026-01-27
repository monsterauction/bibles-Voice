/**
 * Seed Free Tier Bibles (KJV, ASV, WEB, BBE)
 * Run with: npx tsx scripts/seed-free-bibles.ts
 *
 * These 4 Bibles are available to all users for free.
 */

import { PrismaClient } from "../src/generated/prisma";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import * as dotenv from "dotenv";

// Load environment variables
dotenv.config();

const connectionString = process.env.DATABASE_URL;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);

const prisma = new PrismaClient({ adapter });

// Free tier Bible translations
const FREE_BIBLES = [
  {
    code: "KJV",
    name: "King James Version",
    language: "English",
    languageCode: "en",
    description: "The King James Version (KJV), also known as the Authorized Version, is an English translation of the Christian Bible for the Church of England, completed in 1611.",
    copyright: "Public Domain",
    isPublicDomain: true,
    isFree: true,
    fileUrl: "bibles/bolls_KJV.sqlite.gz",
    fileSize: 1500000, // ~1.5MB estimated
    verseCount: 31102,
    bookCount: 66,
    hasRedLetter: false,
    sampleVerses: {
      "John 3:16": "For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.",
      "Psalm 23:1": "The LORD is my shepherd; I shall not want.",
      "Genesis 1:1": "In the beginning God created the heaven and the earth.",
    },
  },
  {
    code: "ASV",
    name: "American Standard Version",
    language: "English",
    languageCode: "en",
    description: "The American Standard Version (ASV) is a revision of the King James Version, published in 1901. It uses 'Jehovah' for God's name and is known for its literal accuracy.",
    copyright: "Public Domain",
    isPublicDomain: true,
    isFree: true,
    fileUrl: "bibles/bolls_ASV.sqlite.gz",
    fileSize: 1400000, // ~1.4MB estimated
    verseCount: 31102,
    bookCount: 66,
    hasRedLetter: false,
    sampleVerses: {
      "John 3:16": "For God so loved the world, that he gave his only begotten Son, that whosoever believeth on him should not perish, but have eternal life.",
      "Psalm 23:1": "Jehovah is my shepherd; I shall not want.",
      "Genesis 1:1": "In the beginning God created the heavens and the earth.",
    },
  },
  {
    code: "WEB",
    name: "World English Bible",
    language: "English",
    languageCode: "en",
    description: "The World English Bible (WEB) is a modern English translation based on the ASV and Biblia Hebraica Stuttgartensia Hebrew text. It is in the public domain and uses modern English.",
    copyright: "Public Domain",
    isPublicDomain: true,
    isFree: true,
    fileUrl: "bibles/bolls_WEB.sqlite.gz",
    fileSize: 1600000, // ~1.6MB estimated
    verseCount: 31102,
    bookCount: 66,
    hasRedLetter: false,
    sampleVerses: {
      "John 3:16": "For God so loved the world, that he gave his only born Son, that whoever believes in him should not perish, but have eternal life.",
      "Psalm 23:1": "Yahweh is my shepherd; I shall lack nothing.",
      "Genesis 1:1": "In the beginning, God created the heavens and the earth.",
    },
  },
  {
    code: "BBE",
    name: "Bible in Basic English",
    language: "English",
    languageCode: "en",
    description: "The Bible in Basic English (BBE) was published in 1965. It uses a vocabulary of about 1,000 words, making it accessible to readers with limited English proficiency.",
    copyright: "Public Domain",
    isPublicDomain: true,
    isFree: true,
    fileUrl: "bibles/bolls_BBE.sqlite.gz",
    fileSize: 1300000, // ~1.3MB estimated
    verseCount: 31102,
    bookCount: 66,
    hasRedLetter: false,
    sampleVerses: {
      "John 3:16": "For God had such love for the world that he gave his only Son, so that whoever has faith in him may not come to destruction but have eternal life.",
      "Psalm 23:1": "The Lord takes care of me as his sheep; I will not be without any good thing.",
      "Genesis 1:1": "At the first God made the heaven and the earth.",
    },
  },
];

async function main() {
  console.log("=== Seeding Free Tier Bibles ===\n");

  for (const bible of FREE_BIBLES) {
    console.log(`Processing ${bible.code}: ${bible.name}...`);

    try {
      // Check if already exists
      const existing = await prisma.bibleTranslation.findUnique({
        where: { code: bible.code },
      });

      if (existing) {
        // Update existing
        await prisma.bibleTranslation.update({
          where: { code: bible.code },
          data: bible,
        });
        console.log(`  ✓ Updated ${bible.code}`);
      } else {
        // Create new
        await prisma.bibleTranslation.create({
          data: bible,
        });
        console.log(`  ✓ Created ${bible.code}`);
      }
    } catch (error) {
      console.error(`  ✗ Error with ${bible.code}:`, error);
    }
  }

  // Verify
  const count = await prisma.bibleTranslation.count({
    where: { isFree: true },
  });

  console.log(`\n=== Complete ===`);
  console.log(`Free Bibles in database: ${count}`);

  // List all free Bibles
  const freeBibles = await prisma.bibleTranslation.findMany({
    where: { isFree: true },
    select: { code: true, name: true },
  });

  console.log("\nFree Bibles:");
  freeBibles.forEach((b) => console.log(`  - ${b.code}: ${b.name}`));
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
