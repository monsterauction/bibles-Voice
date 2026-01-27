/**
 * Upload Bible Catalog to Cloudflare R2
 * Run with: npx tsx scripts/upload-catalog-to-r2.ts
 *
 * Uploads the bible_catalog_full.json as bibles/catalog.json
 */

import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import * as fs from "fs";
import * as dotenv from "dotenv";

// Load environment variables
dotenv.config();

const r2Client = new S3Client({
  region: "auto",
  endpoint: process.env.R2_ENDPOINT!,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
  },
});

const BUCKET_NAME = process.env.R2_BUCKET_NAME || "biblesvoice-bibles";
const CATALOG_SOURCE = "E:/Bible_Versions_CONVERTED/bible_catalog_full.json";
const R2_KEY = "bibles/catalog.json";

async function main() {
  console.log("=== Uploading Bible Catalog to R2 ===\n");

  // Verify source file exists
  if (!fs.existsSync(CATALOG_SOURCE)) {
    console.error(`Source file not found: ${CATALOG_SOURCE}`);
    console.log("\nRun scripts/generate-full-bible-catalog.js first to create the catalog.");
    process.exit(1);
  }

  // Read the catalog file
  const catalogContent = fs.readFileSync(CATALOG_SOURCE, "utf-8");
  const catalog = JSON.parse(catalogContent);

  console.log(`Catalog stats:`);
  console.log(`  - Total translations: ${catalog.totalTranslations}`);
  console.log(`  - Total size: ${catalog.totalSizeGB} GB`);
  console.log(`  - Languages: ${catalog.languageCount}`);
  console.log(`  - Free tier: ${catalog.freeTierCount}\n`);

  // Upload to R2
  console.log(`Uploading to: ${BUCKET_NAME}/${R2_KEY}`);

  try {
    await r2Client.send(new PutObjectCommand({
      Bucket: BUCKET_NAME,
      Key: R2_KEY,
      Body: catalogContent,
      ContentType: "application/json",
      CacheControl: "public, max-age=3600", // Cache for 1 hour
    }));

    console.log("\nCatalog uploaded successfully!");
    console.log(`\nThe catalog is now available at:`);
    console.log(`  ${process.env.R2_PUBLIC_URL || "https://your-r2-public-url"}/bibles/catalog.json`);

  } catch (error: any) {
    console.error("Upload failed:", error.message);
    process.exit(1);
  }
}

main().catch(console.error);
