/**
 * Test database connection and seed free Bibles
 */
import { Pool } from "pg";
import * as dotenv from "dotenv";
import { resolve } from "path";

// Load from the app root .env
dotenv.config({ path: resolve(__dirname, "../.env") });

console.log("DATABASE_URL:", process.env.DATABASE_URL ? "Found" : "NOT FOUND");

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

async function main() {
  try {
    const result = await pool.query("SELECT 1 as test");
    console.log("Database connection successful:", result.rows[0]);

    // Check if BibleTranslation table exists
    const tableCheck = await pool.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables
        WHERE table_name = 'BibleTranslation'
      );
    `);
    console.log("BibleTranslation table exists:", tableCheck.rows[0].exists);

    // Count existing translations
    const countResult = await pool.query(
      'SELECT COUNT(*) FROM "BibleTranslation"'
    );
    console.log(
      "Current BibleTranslation count:",
      countResult.rows[0].count
    );

    // Seed free Bibles directly
    const freeBibles = [
      {
        code: "KJV",
        name: "King James Version",
        language: "English",
        languageCode: "en",
        description:
          "The King James Version (KJV), also known as the Authorized Version, is an English translation of the Christian Bible for the Church of England, completed in 1611.",
        copyright: "Public Domain",
        isPublicDomain: true,
        isFree: true,
        fileUrl: "bibles/bolls_KJV.sqlite.gz",
        fileSize: 1500000,
        verseCount: 31102,
        bookCount: 66,
        hasRedLetter: false,
        sampleVerses: {
          "John 3:16":
            "For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.",
          "Psalm 23:1": "The LORD is my shepherd; I shall not want.",
          "Genesis 1:1":
            "In the beginning God created the heaven and the earth.",
        },
      },
      {
        code: "ASV",
        name: "American Standard Version",
        language: "English",
        languageCode: "en",
        description:
          "The American Standard Version (ASV) is a revision of the King James Version, published in 1901.",
        copyright: "Public Domain",
        isPublicDomain: true,
        isFree: true,
        fileUrl: "bibles/bolls_ASV.sqlite.gz",
        fileSize: 1400000,
        verseCount: 31102,
        bookCount: 66,
        hasRedLetter: false,
        sampleVerses: {
          "John 3:16":
            "For God so loved the world, that he gave his only begotten Son, that whosoever believeth on him should not perish, but have eternal life.",
          "Psalm 23:1":
            "Jehovah is my shepherd; I shall not want.",
          "Genesis 1:1":
            "In the beginning God created the heavens and the earth.",
        },
      },
      {
        code: "WEB",
        name: "World English Bible",
        language: "English",
        languageCode: "en",
        description:
          "The World English Bible (WEB) is a modern English translation based on the ASV and Biblia Hebraica Stuttgartensia Hebrew text.",
        copyright: "Public Domain",
        isPublicDomain: true,
        isFree: true,
        fileUrl: "bibles/bolls_WEB.sqlite.gz",
        fileSize: 1600000,
        verseCount: 31102,
        bookCount: 66,
        hasRedLetter: false,
        sampleVerses: {
          "John 3:16":
            "For God so loved the world, that he gave his only born Son, that whoever believes in him should not perish, but have eternal life.",
          "Psalm 23:1": "Yahweh is my shepherd; I shall lack nothing.",
          "Genesis 1:1":
            "In the beginning, God created the heavens and the earth.",
        },
      },
      {
        code: "BBE",
        name: "Bible in Basic English",
        language: "English",
        languageCode: "en",
        description:
          "The Bible in Basic English (BBE) was published in 1965. It uses a vocabulary of about 1,000 words.",
        copyright: "Public Domain",
        isPublicDomain: true,
        isFree: true,
        fileUrl: "bibles/bolls_BBE.sqlite.gz",
        fileSize: 1300000,
        verseCount: 31102,
        bookCount: 66,
        hasRedLetter: false,
        sampleVerses: {
          "John 3:16":
            "For God had such love for the world that he gave his only Son, so that whoever has faith in him may not come to destruction but have eternal life.",
          "Psalm 23:1":
            "The Lord takes care of me as his sheep; I will not be without any good thing.",
          "Genesis 1:1":
            "At the first God made the heaven and the earth.",
        },
      },
    ];

    for (const bible of freeBibles) {
      console.log(`\nProcessing ${bible.code}: ${bible.name}...`);

      // Check if exists
      const existing = await pool.query(
        'SELECT id FROM "BibleTranslation" WHERE code = $1',
        [bible.code]
      );

      if (existing.rows.length > 0) {
        // Update
        await pool.query(
          `UPDATE "BibleTranslation" SET
            name = $2, language = $3, "languageCode" = $4, description = $5,
            copyright = $6, "isPublicDomain" = $7, "isFree" = $8, "fileUrl" = $9,
            "fileSize" = $10, "verseCount" = $11, "bookCount" = $12, "hasRedLetter" = $13,
            "sampleVerses" = $14, "updatedAt" = NOW()
          WHERE code = $1`,
          [
            bible.code,
            bible.name,
            bible.language,
            bible.languageCode,
            bible.description,
            bible.copyright,
            bible.isPublicDomain,
            bible.isFree,
            bible.fileUrl,
            bible.fileSize,
            bible.verseCount,
            bible.bookCount,
            bible.hasRedLetter,
            JSON.stringify(bible.sampleVerses),
          ]
        );
        console.log(`  ✓ Updated ${bible.code}`);
      } else {
        // Insert
        await pool.query(
          `INSERT INTO "BibleTranslation" (
            id, code, name, language, "languageCode", description, copyright,
            "isPublicDomain", "isFree", "fileUrl", "fileSize", "verseCount",
            "bookCount", "hasRedLetter", "sampleVerses", "createdAt", "updatedAt"
          ) VALUES (
            gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, NOW(), NOW()
          )`,
          [
            bible.code,
            bible.name,
            bible.language,
            bible.languageCode,
            bible.description,
            bible.copyright,
            bible.isPublicDomain,
            bible.isFree,
            bible.fileUrl,
            bible.fileSize,
            bible.verseCount,
            bible.bookCount,
            bible.hasRedLetter,
            JSON.stringify(bible.sampleVerses),
          ]
        );
        console.log(`  ✓ Created ${bible.code}`);
      }
    }

    // Verify
    const finalCount = await pool.query(
      'SELECT code, name FROM "BibleTranslation" WHERE "isFree" = true'
    );
    console.log("\n=== Complete ===");
    console.log(`Free Bibles in database: ${finalCount.rows.length}`);
    finalCount.rows.forEach((b: { code: string; name: string }) =>
      console.log(`  - ${b.code}: ${b.name}`)
    );
  } catch (error) {
    console.error("Error:", error);
  } finally {
    await pool.end();
  }
}

main();
