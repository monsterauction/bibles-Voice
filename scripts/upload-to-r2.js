/**
 * Upload Bible files to Cloudflare R2
 *
 * Run: node scripts/upload-to-r2.js
 */

const fs = require('fs');
const path = require('path');

// Load .env manually
const envPath = path.join(__dirname, '..', 'app', '.env');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf-8');
  envContent.split('\n').forEach(line => {
    // Skip comments and empty lines
    line = line.trim();
    if (!line || line.startsWith('#')) return;

    const eqIndex = line.indexOf('=');
    if (eqIndex === -1) return;

    const key = line.substring(0, eqIndex).trim();
    let value = line.substring(eqIndex + 1).trim();

    // Remove surrounding quotes if present
    if ((value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }

    process.env[key] = value;
  });
}

// Add app's node_modules to path
module.paths.unshift(path.join(__dirname, '..', 'app', 'node_modules'));

const { S3Client, PutObjectCommand, ListObjectsV2Command } = require('@aws-sdk/client-s3');

// R2 Configuration
const r2Client = new S3Client({
  region: 'auto',
  endpoint: process.env.R2_ENDPOINT,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
  },
});

const BUCKET_NAME = process.env.R2_BUCKET_NAME || 'biblesvoice-bibles';
const BIBLES_DIR = path.join(__dirname, '..', 'bibles');

async function uploadFile(filePath, key) {
  const fileContent = fs.readFileSync(filePath);
  const contentType = filePath.endsWith('.json') ? 'application/json' : 'application/octet-stream';

  const command = new PutObjectCommand({
    Bucket: BUCKET_NAME,
    Key: key,
    Body: fileContent,
    ContentType: contentType,
  });

  await r2Client.send(command);
  return fileContent.length;
}

async function listBucket() {
  const command = new ListObjectsV2Command({
    Bucket: BUCKET_NAME,
  });

  const response = await r2Client.send(command);
  return response.Contents || [];
}

async function main() {
  console.log("=== Upload Bibles to R2 ===\n");

  // Check credentials
  if (!process.env.R2_ACCESS_KEY_ID || !process.env.R2_SECRET_ACCESS_KEY) {
    console.error("ERROR: R2 credentials not found in .env file");
    console.error("Make sure E:\\MySpokenPages\\app\\.env has:");
    console.error("  R2_ACCESS_KEY_ID=...");
    console.error("  R2_SECRET_ACCESS_KEY=...");
    process.exit(1);
  }

  console.log(`Bucket: ${BUCKET_NAME}`);
  console.log(`Source: ${BIBLES_DIR}\n`);

  // Check if bibles directory exists
  if (!fs.existsSync(BIBLES_DIR)) {
    console.error(`ERROR: Bibles directory not found: ${BIBLES_DIR}`);
    console.error("Run 'node scripts/download-bibles.js' first");
    process.exit(1);
  }

  // Get list of Bible files
  const files = fs.readdirSync(BIBLES_DIR).filter(f => f.endsWith('.json') && f !== 'catalog.json');

  if (files.length === 0) {
    console.error("ERROR: No Bible JSON files found");
    console.error("Run 'node scripts/download-bibles.js' first");
    process.exit(1);
  }

  console.log(`Found ${files.length} Bible files to upload\n`);

  // Upload each file
  const uploaded = [];
  for (const file of files) {
    const filePath = path.join(BIBLES_DIR, file);
    const key = `bibles/${file}`;

    try {
      console.log(`Uploading: ${file}...`);
      const size = await uploadFile(filePath, key);
      console.log(`  ✓ Uploaded (${(size / 1024 / 1024).toFixed(2)} MB)`);
      uploaded.push({ file, key, size });
    } catch (error) {
      console.log(`  ✗ Failed: ${error.message}`);
    }
  }

  // Upload catalog
  const catalogPath = path.join(BIBLES_DIR, 'catalog.json');
  if (fs.existsSync(catalogPath)) {
    try {
      console.log(`\nUploading: catalog.json...`);
      const size = await uploadFile(catalogPath, 'bibles/catalog.json');
      console.log(`  ✓ Uploaded (${(size / 1024).toFixed(2)} KB)`);
    } catch (error) {
      console.log(`  ✗ Failed: ${error.message}`);
    }
  }

  // List bucket contents
  console.log("\n=== Bucket Contents ===");
  try {
    const contents = await listBucket();
    if (contents.length === 0) {
      console.log("(empty)");
    } else {
      contents.forEach(item => {
        console.log(`  ${item.Key} (${(item.Size / 1024 / 1024).toFixed(2)} MB)`);
      });
    }
  } catch (error) {
    console.log(`Could not list bucket: ${error.message}`);
  }

  console.log("\n=== Summary ===");
  console.log(`Uploaded: ${uploaded.length} files`);
  const totalSize = uploaded.reduce((sum, f) => sum + f.size, 0);
  console.log(`Total size: ${(totalSize / 1024 / 1024).toFixed(2)} MB`);

  console.log("\n=== Next Steps ===");
  console.log("1. Add translations to database:");
  console.log("   node scripts/seed-bible-catalog.js");
  console.log("2. Test the app at http://localhost:3000/bible/downloads");
}

main().catch(console.error);
