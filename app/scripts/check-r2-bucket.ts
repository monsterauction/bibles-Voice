/**
 * Script to check R2 bucket contents
 * Run with: npx tsx scripts/check-r2-bucket.ts
 */

import { S3Client, ListObjectsV2Command, GetObjectCommand } from "@aws-sdk/client-s3";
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

async function listBucketContents() {
  console.log("=== R2 Bucket Contents ===");
  console.log(`Bucket: ${BUCKET_NAME}`);
  console.log(`Endpoint: ${process.env.R2_ENDPOINT}`);
  console.log("");

  try {
    let continuationToken: string | undefined;
    let totalFiles = 0;
    let totalSize = 0;
    const fileTypes: Record<string, number> = {};
    const topLevelDirs: Set<string> = new Set();

    do {
      const command = new ListObjectsV2Command({
        Bucket: BUCKET_NAME,
        ContinuationToken: continuationToken,
        MaxKeys: 1000,
      });

      const response = await r2Client.send(command);

      if (response.Contents) {
        for (const obj of response.Contents) {
          totalFiles++;
          totalSize += obj.Size || 0;

          // Track file types
          const ext = obj.Key?.split(".").pop()?.toLowerCase() || "unknown";
          fileTypes[ext] = (fileTypes[ext] || 0) + 1;

          // Track top-level directories
          const topDir = obj.Key?.split("/")[0];
          if (topDir) topLevelDirs.add(topDir);

          // Show first 20 files
          if (totalFiles <= 20) {
            console.log(`  ${obj.Key} (${formatBytes(obj.Size || 0)})`);
          }
        }
      }

      continuationToken = response.NextContinuationToken;
    } while (continuationToken);

    console.log("");
    console.log("=== Summary ===");
    console.log(`Total files: ${totalFiles}`);
    console.log(`Total size: ${formatBytes(totalSize)}`);
    console.log("");
    console.log("Top-level directories:", [...topLevelDirs].join(", "));
    console.log("");
    console.log("File types:");
    for (const [ext, count] of Object.entries(fileTypes).sort((a, b) => b[1] - a[1])) {
      console.log(`  .${ext}: ${count} files`);
    }

    // Check for catalog.json
    console.log("");
    console.log("=== Checking for catalog.json ===");
    try {
      const catalogCommand = new GetObjectCommand({
        Bucket: BUCKET_NAME,
        Key: "bibles/catalog.json",
      });
      const catalogResponse = await r2Client.send(catalogCommand);
      const catalogBody = await catalogResponse.Body?.transformToString();
      if (catalogBody) {
        const catalog = JSON.parse(catalogBody);
        console.log("catalog.json EXISTS!");
        console.log(`  Translations: ${catalog.translations?.length || 0}`);
        console.log(`  Languages: ${Object.keys(catalog.languages || {}).length}`);

        // Show first 5 translations
        if (catalog.translations?.slice(0, 5)) {
          console.log("  Sample translations:");
          for (const t of catalog.translations.slice(0, 5)) {
            console.log(`    - ${t.code}: ${t.name} (${t.language})`);
          }
        }
      }
    } catch (err: any) {
      if (err.name === "NoSuchKey") {
        console.log("catalog.json NOT FOUND - needs to be created");
      } else {
        console.log("Error checking catalog:", err.message);
      }
    }

    // Check for specific free Bibles
    console.log("");
    console.log("=== Checking for Free Tier Bibles ===");
    const freeBibles = ["KJV", "ASV", "WEB", "BBE"];
    for (const code of freeBibles) {
      try {
        const checkCommand = new ListObjectsV2Command({
          Bucket: BUCKET_NAME,
          Prefix: `bibles/${code}`,
          MaxKeys: 5,
        });
        const checkResponse = await r2Client.send(checkCommand);
        if (checkResponse.Contents && checkResponse.Contents.length > 0) {
          console.log(`  ${code}: FOUND (${checkResponse.Contents[0].Key})`);
        } else {
          console.log(`  ${code}: NOT FOUND`);
        }
      } catch (err: any) {
        console.log(`  ${code}: Error - ${err.message}`);
      }
    }

  } catch (error: any) {
    console.error("Error listing bucket:", error.message);
    if (error.code === "NoSuchBucket") {
      console.log("Bucket does not exist!");
    }
  }
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

listBucketContents();
