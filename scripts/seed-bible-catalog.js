/**
 * Seed Bible Catalog into Database
 *
 * Run: node scripts/seed-bible-catalog.js
 */

const fs = require('fs');
const path = require('path');

// Load .env manually
const envPath = path.join(__dirname, '..', 'app', '.env');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf-8');
  envContent.split('\n').forEach(line => {
    line = line.trim();
    if (!line || line.startsWith('#')) return;
    const eqIndex = line.indexOf('=');
    if (eqIndex === -1) return;
    const key = line.substring(0, eqIndex).trim();
    let value = line.substring(eqIndex + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    process.env[key] = value;
  });
}

// Add app's node_modules to path
module.paths.unshift(path.join(__dirname, '..', 'app', 'node_modules'));

const { PrismaPg } = require('@prisma/adapter-pg');
const { PrismaClient } = require('../app/src/generated/prisma');
const { Pool } = require('pg');

const BIBLES_DIR = path.join(__dirname, '..', 'bibles');
const R2_BASE_URL = `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com/${process.env.R2_BUCKET_NAME}`;

async function main() {
  console.log("=== Seed Bible Catalog ===\n");

  // Setup Prisma with PostgreSQL adapter
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const adapter = new PrismaPg(pool);
  const prisma = new PrismaClient({ adapter });

  try {
    // Read catalog
    const catalogPath = path.join(BIBLES_DIR, 'catalog.json');
    if (!fs.existsSync(catalogPath)) {
      console.error("ERROR: catalog.json not found");
      console.error("Run 'node scripts/download-bibles.js' first");
      process.exit(1);
    }

    const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf-8'));
    console.log(`Found ${catalog.length} translations in catalog\n`);

    // Upsert each translation
    for (const translation of catalog) {
      console.log(`Adding: ${translation.code} - ${translation.name}...`);

      const fileUrl = `bibles/${translation.filename}`;

      await prisma.bibleTranslation.upsert({
        where: { code: translation.code },
        update: {
          name: translation.name,
          language: translation.language,
          languageCode: translation.languageCode,
          description: translation.description || null,
          copyright: translation.copyright || null,
          isPublicDomain: translation.isPublicDomain,
          fileUrl: fileUrl,
          fileSize: translation.fileSize,
          verseCount: translation.verseCount,
          bookCount: 66,
          hasRedLetter: false,
          sampleVerses: translation.sampleVerses || null,
        },
        create: {
          code: translation.code,
          name: translation.name,
          language: translation.language,
          languageCode: translation.languageCode,
          description: translation.description || null,
          copyright: translation.copyright || null,
          isPublicDomain: translation.isPublicDomain,
          fileUrl: fileUrl,
          fileSize: translation.fileSize,
          verseCount: translation.verseCount,
          bookCount: 66,
          hasRedLetter: false,
          sampleVerses: translation.sampleVerses || null,
        },
      });

      console.log(`  ✓ Added`);
    }

    // List all translations in database
    const allTranslations = await prisma.bibleTranslation.findMany({
      orderBy: { code: 'asc' },
    });

    console.log("\n=== Database Contents ===");
    allTranslations.forEach(t => {
      console.log(`  ${t.code}: ${t.name} (${t.verseCount} verses)`);
    });

    console.log(`\nTotal: ${allTranslations.length} translations in database`);

    console.log("\n=== Done! ===");
    console.log("Test at: http://localhost:3000/bible/downloads");

  } catch (error) {
    console.error("Error:", error);
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}

main().catch(console.error);
