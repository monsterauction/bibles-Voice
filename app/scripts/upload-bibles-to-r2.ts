/**
 * Upload all SQLite Bible files to Cloudflare R2
 * Run with: npx tsx scripts/upload-bibles-to-r2.ts
 *
 * Created: browneyes20 session - Jan 2026
 */

import { S3Client, PutObjectCommand, ListObjectsV2Command } from "@aws-sdk/client-s3";
import * as fs from "fs";
import * as path from "path";
import * as zlib from "zlib";
import Database from "better-sqlite3";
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
const BIBLE_SOURCE_DIR = "E:/Bible_Versions_CONVERTED/sqlite";

interface BibleMetadata {
  filename: string;
  code: string;
  name: string;
  abbreviation: string;
  language: string;
  year: string;
  license: string;
  source: string;
  verseCount: number;
  bookCount: number;
  chapterCount: number;
  sizeBytes: number;
  r2Key: string;
}

interface Catalog {
  version: string;
  generatedAt: string;
  totalBibles: number;
  totalSizeBytes: number;
  languages: string[];
  freeTierCodes: string[];
  bibles: BibleMetadata[];
}

// Free tier Bible codes
const FREE_TIER_CODES = ["KJV", "ASV", "WEB", "BBE"];

async function extractMetadata(gzipPath: string): Promise<BibleMetadata | null> {
  const filename = path.basename(gzipPath);
  const stats = fs.statSync(gzipPath);

  try {
    // Decompress to temp file
    const tempPath = path.join(process.env.TEMP || "/tmp", `temp_${Date.now()}.sqlite`);
    const gzipData = fs.readFileSync(gzipPath);
    const sqliteData = zlib.gunzipSync(gzipData);
    fs.writeFileSync(tempPath, sqliteData);

    // Open SQLite and read metadata
    const db = new Database(tempPath, { readonly: true });

    // Read metadata table
    const metadata: Record<string, string> = {};
    try {
      const rows = db.prepare("SELECT key, value FROM metadata").all() as { key: string; value: string }[];
      for (const row of rows) {
        metadata[row.key] = row.value;
      }
    } catch {
      // If metadata table doesn't exist, try to infer from filename
    }

    // Get counts
    let verseCount = 0;
    let bookCount = 0;
    let chapterCount = 0;

    try {
      const countResult = db.prepare("SELECT COUNT(*) as count FROM verses").get() as { count: number };
      verseCount = countResult.count;

      const bookResult = db.prepare("SELECT COUNT(DISTINCT book_id) as count FROM verses").get() as { count: number };
      bookCount = bookResult.count;

      const chapterResult = db.prepare("SELECT COUNT(DISTINCT book_id || '-' || chapter) as count FROM verses").get() as { count: number };
      chapterCount = chapterResult.count;
    } catch {
      // Use metadata if available
      verseCount = parseInt(metadata.verse_count || "0");
      bookCount = parseInt(metadata.book_count || "0");
      chapterCount = parseInt(metadata.chapter_count || "0");
    }

    db.close();

    // Clean up temp file
    fs.unlinkSync(tempPath);

    // Generate code from filename
    // Format: source_CODE.sqlite.gz or source_lang_NAME.sqlite.gz
    const baseName = filename.replace(".sqlite.gz", "");
    const parts = baseName.split("_");
    const code = metadata.abbreviation || parts[parts.length - 1] || baseName;

    return {
      filename,
      code: code.toUpperCase(),
      name: metadata.name || code,
      abbreviation: metadata.abbreviation || code,
      language: metadata.language || "unknown",
      year: metadata.year || "",
      license: metadata.license || "See source",
      source: metadata.source || parts[0] || "unknown",
      verseCount,
      bookCount,
      chapterCount,
      sizeBytes: stats.size,
      r2Key: `bibles/${filename}`,
    };
  } catch (error) {
    console.error(`Error processing ${filename}:`, error);
    return null;
  }
}

async function uploadFile(localPath: string, r2Key: string): Promise<boolean> {
  try {
    const fileContent = fs.readFileSync(localPath);

    await r2Client.send(new PutObjectCommand({
      Bucket: BUCKET_NAME,
      Key: r2Key,
      Body: fileContent,
      ContentType: "application/x-sqlite3",
      ContentEncoding: "gzip",
    }));

    return true;
  } catch (error) {
    console.error(`Failed to upload ${r2Key}:`, error);
    return false;
  }
}

async function checkExistingFiles(): Promise<Set<string>> {
  const existing = new Set<string>();
  let continuationToken: string | undefined;

  console.log("Checking existing files in R2...");

  try {
    do {
      const response = await r2Client.send(new ListObjectsV2Command({
        Bucket: BUCKET_NAME,
        Prefix: "bibles/",
        ContinuationToken: continuationToken,
        MaxKeys: 1000,
      }));

      if (response.Contents) {
        for (const obj of response.Contents) {
          if (obj.Key) {
            existing.add(obj.Key);
          }
        }
      }

      continuationToken = response.NextContinuationToken;
    } while (continuationToken);

    console.log(`Found ${existing.size} existing files in R2`);
  } catch (error) {
    console.log("Could not check existing files (bucket may be empty)");
  }

  return existing;
}

async function main() {
  console.log("=== Bible Upload to Cloudflare R2 ===\n");
  console.log(`Source: ${BIBLE_SOURCE_DIR}`);
  console.log(`Bucket: ${BUCKET_NAME}\n`);

  // Get list of all .sqlite.gz files
  const files = fs.readdirSync(BIBLE_SOURCE_DIR)
    .filter(f => f.endsWith(".sqlite.gz"))
    .sort();

  console.log(`Found ${files.length} Bible files to process\n`);

  // Check what's already uploaded
  const existingFiles = await checkExistingFiles();

  const catalog: Catalog = {
    version: "1.0",
    generatedAt: new Date().toISOString(),
    totalBibles: 0,
    totalSizeBytes: 0,
    languages: [],
    freeTierCodes: FREE_TIER_CODES,
    bibles: [],
  };

  const languageSet = new Set<string>();
  let uploaded = 0;
  let skipped = 0;
  let failed = 0;

  // Process each file
  for (let i = 0; i < files.length; i++) {
    const filename = files[i];
    const localPath = path.join(BIBLE_SOURCE_DIR, filename);
    const r2Key = `bibles/${filename}`;

    // Progress indicator
    const progress = ((i + 1) / files.length * 100).toFixed(1);
    process.stdout.write(`\r[${progress}%] Processing ${i + 1}/${files.length}: ${filename.substring(0, 50)}...`);

    // Extract metadata
    const metadata = await extractMetadata(localPath);
    if (!metadata) {
      failed++;
      continue;
    }

    catalog.bibles.push(metadata);
    catalog.totalSizeBytes += metadata.sizeBytes;
    languageSet.add(metadata.language);

    // Skip if already uploaded
    if (existingFiles.has(r2Key)) {
      skipped++;
      continue;
    }

    // Upload file
    const success = await uploadFile(localPath, r2Key);
    if (success) {
      uploaded++;
    } else {
      failed++;
    }

    // Small delay to avoid rate limiting
    if (uploaded % 100 === 0) {
      await new Promise(r => setTimeout(r, 100));
    }
  }

  console.log("\n\n=== Upload Complete ===");
  console.log(`Uploaded: ${uploaded}`);
  console.log(`Skipped (already exists): ${skipped}`);
  console.log(`Failed: ${failed}`);

  // Finalize catalog
  catalog.totalBibles = catalog.bibles.length;
  catalog.languages = Array.from(languageSet).sort();

  // Sort bibles by code for easier lookup
  catalog.bibles.sort((a, b) => a.code.localeCompare(b.code));

  // Save catalog locally
  const catalogPath = path.join(BIBLE_SOURCE_DIR, "catalog.json");
  fs.writeFileSync(catalogPath, JSON.stringify(catalog, null, 2));
  console.log(`\nCatalog saved locally: ${catalogPath}`);

  // Upload catalog to R2
  console.log("Uploading catalog.json to R2...");
  const catalogSuccess = await uploadFile(catalogPath, "bibles/catalog.json");
  if (catalogSuccess) {
    console.log("Catalog uploaded successfully!");
  } else {
    console.log("Failed to upload catalog");
  }

  // Summary
  console.log("\n=== Catalog Summary ===");
  console.log(`Total Bibles: ${catalog.totalBibles}`);
  console.log(`Total Size: ${(catalog.totalSizeBytes / 1024 / 1024 / 1024).toFixed(2)} GB`);
  console.log(`Languages: ${catalog.languages.length}`);
  console.log(`Free Tier: ${FREE_TIER_CODES.join(", ")}`);

  // Show free tier Bibles
  console.log("\n=== Free Tier Bibles ===");
  for (const code of FREE_TIER_CODES) {
    const bible = catalog.bibles.find(b => b.code === code || b.abbreviation === code);
    if (bible) {
      console.log(`  ${bible.code}: ${bible.name} (${bible.verseCount} verses)`);
    } else {
      console.log(`  ${code}: NOT FOUND`);
    }
  }
}

main().catch(console.error);
