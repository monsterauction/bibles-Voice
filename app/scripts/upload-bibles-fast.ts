/**
 * FAST Parallel Upload - All SQLite Bible files to Cloudflare R2
 * Run with: npx tsx scripts/upload-bibles-fast.ts
 *
 * Uploads 20 files in parallel for ~20x speed improvement
 *
 * Created: browneyes20 session - Jan 2026
 */

import { S3Client, PutObjectCommand, ListObjectsV2Command } from "@aws-sdk/client-s3";
import * as fs from "fs";
import * as path from "path";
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
  maxAttempts: 5, // More retries
});

const BUCKET_NAME = process.env.R2_BUCKET_NAME || "biblesvoice-bibles";
const BIBLE_SOURCE_DIR = "E:/Bible_Versions_CONVERTED/sqlite";
const PARALLEL_UPLOADS = 20; // Upload 20 files at once

interface UploadResult {
  filename: string;
  success: boolean;
  error?: string;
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
  } catch (error: any) {
    // Only log non-common errors
    if (!error.message?.includes("ECONNRESET")) {
      console.error(`\nFailed ${r2Key}: ${error.message?.substring(0, 80)}`);
    }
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

    console.log(`Found ${existing.size} existing files in R2\n`);
  } catch (error) {
    console.log("Could not check existing files (bucket may be empty)\n");
  }

  return existing;
}

async function uploadBatch(files: string[], existingFiles: Set<string>): Promise<UploadResult[]> {
  const promises = files.map(async (filename): Promise<UploadResult> => {
    const localPath = path.join(BIBLE_SOURCE_DIR, filename);
    const r2Key = `bibles/${filename}`;

    // Skip if already uploaded
    if (existingFiles.has(r2Key)) {
      return { filename, success: true }; // Count as success (already done)
    }

    const success = await uploadFile(localPath, r2Key);
    return { filename, success };
  });

  return Promise.all(promises);
}

async function main() {
  console.log("=== FAST Bible Upload to Cloudflare R2 ===");
  console.log(`Parallel uploads: ${PARALLEL_UPLOADS} at a time\n`);
  console.log(`Source: ${BIBLE_SOURCE_DIR}`);
  console.log(`Bucket: ${BUCKET_NAME}\n`);

  // Get list of all .sqlite.gz files
  const allFiles = fs.readdirSync(BIBLE_SOURCE_DIR)
    .filter(f => f.endsWith(".sqlite.gz"))
    .sort();

  console.log(`Found ${allFiles.length} Bible files to upload\n`);

  // Check what's already uploaded
  const existingFiles = await checkExistingFiles();

  // Filter out already uploaded files
  const filesToUpload = allFiles.filter(f => !existingFiles.has(`bibles/${f}`));
  console.log(`Files remaining to upload: ${filesToUpload.length}\n`);

  if (filesToUpload.length === 0) {
    console.log("All files already uploaded!");
    return;
  }

  let uploaded = 0;
  let failed = 0;
  const failedFiles: string[] = [];
  const startTime = Date.now();

  // Process in batches
  for (let i = 0; i < filesToUpload.length; i += PARALLEL_UPLOADS) {
    const batch = filesToUpload.slice(i, i + PARALLEL_UPLOADS);
    const batchNum = Math.floor(i / PARALLEL_UPLOADS) + 1;
    const totalBatches = Math.ceil(filesToUpload.length / PARALLEL_UPLOADS);

    const results = await uploadBatch(batch, existingFiles);

    for (const result of results) {
      if (result.success) {
        uploaded++;
      } else {
        failed++;
        failedFiles.push(result.filename);
      }
    }

    // Progress update
    const progress = ((i + batch.length) / filesToUpload.length * 100).toFixed(1);
    const elapsed = (Date.now() - startTime) / 1000;
    const rate = uploaded / elapsed;
    const remaining = (filesToUpload.length - i - batch.length) / rate;

    process.stdout.write(`\r[${progress}%] Batch ${batchNum}/${totalBatches} | Uploaded: ${uploaded} | Failed: ${failed} | Rate: ${rate.toFixed(1)}/sec | ETA: ${formatTime(remaining)}    `);
  }

  console.log("\n\n=== Upload Complete ===");
  console.log(`Uploaded: ${uploaded}`);
  console.log(`Failed: ${failed}`);
  console.log(`Already existed: ${existingFiles.size}`);
  console.log(`Total time: ${formatTime((Date.now() - startTime) / 1000)}`);

  if (failedFiles.length > 0 && failedFiles.length < 50) {
    console.log("\nFailed files:");
    failedFiles.forEach(f => console.log(`  - ${f}`));
  } else if (failedFiles.length >= 50) {
    console.log(`\n${failedFiles.length} files failed. Run again to retry.`);
  }

  // Save failed files list for retry
  if (failedFiles.length > 0) {
    const failedPath = path.join(BIBLE_SOURCE_DIR, "failed-uploads.json");
    fs.writeFileSync(failedPath, JSON.stringify(failedFiles, null, 2));
    console.log(`\nFailed files saved to: ${failedPath}`);
  }
}

function formatTime(seconds: number): string {
  if (!isFinite(seconds) || seconds < 0) return "calculating...";
  if (seconds < 60) return `${Math.round(seconds)}s`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ${Math.round(seconds % 60)}s`;
  return `${Math.floor(seconds / 3600)}h ${Math.floor((seconds % 3600) / 60)}m`;
}

main().catch(console.error);
