/**
 * Upload All Bibles to Cloudflare R2
 * Uploads 5000+ SQLite Bible files with progress tracking
 *
 * Run: node scripts/upload-bibles-to-r2.js
 * Resume: node scripts/upload-bibles-to-r2.js --resume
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

const { S3Client, PutObjectCommand, HeadObjectCommand, ListObjectsV2Command } = require('@aws-sdk/client-s3');

// Configuration
const SQLITE_DIR = 'E:\\Bible_Versions_CONVERTED\\sqlite';
const CATALOG_PATH = 'E:\\Bible_Versions_CONVERTED\\bible_catalog_full.json';
const PROGRESS_PATH = 'E:\\Bible_Versions_CONVERTED\\upload_progress.json';
const BUCKET_NAME = process.env.R2_BUCKET_NAME || 'biblesvoice-bibles';
const CONCURRENT_UPLOADS = 5; // Number of parallel uploads

// R2 Client
const r2Client = new S3Client({
  region: 'auto',
  endpoint: process.env.R2_ENDPOINT,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
  },
});

// Upload a single file
async function uploadFile(filePath, key) {
  const fileContent = fs.readFileSync(filePath);
  const command = new PutObjectCommand({
    Bucket: BUCKET_NAME,
    Key: key,
    Body: fileContent,
    ContentType: 'application/octet-stream',
    ContentEncoding: 'gzip',
  });
  await r2Client.send(command);
  return fileContent.length;
}

// Check if file exists in R2
async function fileExistsInR2(key) {
  try {
    await r2Client.send(new HeadObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
    }));
    return true;
  } catch (e) {
    return false;
  }
}

// Load progress
function loadProgress() {
  try {
    if (fs.existsSync(PROGRESS_PATH)) {
      return JSON.parse(fs.readFileSync(PROGRESS_PATH, 'utf-8'));
    }
  } catch (e) {}
  return { uploaded: [], failed: [], lastIndex: 0 };
}

// Save progress
function saveProgress(progress) {
  fs.writeFileSync(PROGRESS_PATH, JSON.stringify(progress, null, 2));
}

// Format bytes
function formatBytes(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  if (bytes < 1024 * 1024 * 1024) return (bytes / 1024 / 1024).toFixed(1) + ' MB';
  return (bytes / 1024 / 1024 / 1024).toFixed(2) + ' GB';
}

// Format time
function formatTime(seconds) {
  if (seconds < 60) return `${Math.round(seconds)}s`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ${Math.round(seconds % 60)}s`;
  return `${Math.floor(seconds / 3600)}h ${Math.floor((seconds % 3600) / 60)}m`;
}

async function main() {
  console.log('=== Upload Bibles to R2 ===\n');

  // Check credentials
  if (!process.env.R2_ACCESS_KEY_ID || !process.env.R2_SECRET_ACCESS_KEY) {
    console.error('ERROR: R2 credentials not found in .env file');
    process.exit(1);
  }

  // Load catalog
  if (!fs.existsSync(CATALOG_PATH)) {
    console.error('ERROR: Catalog not found. Run generate-full-bible-catalog.js first');
    process.exit(1);
  }

  const catalog = JSON.parse(fs.readFileSync(CATALOG_PATH, 'utf-8'));
  const files = catalog.translations;

  console.log(`Bucket: ${BUCKET_NAME}`);
  console.log(`Total files: ${files.length}`);
  console.log(`Total size: ${formatBytes(catalog.totalSizeBytes)}\n`);

  // Check for resume
  const isResume = process.argv.includes('--resume');
  const progress = isResume ? loadProgress() : { uploaded: new Set(), failed: [], lastIndex: 0 };
  const uploadedSet = new Set(progress.uploaded);

  // Filter files to upload
  const toUpload = files.filter(f => !uploadedSet.has(f.filename));
  console.log(`Already uploaded: ${uploadedSet.size}`);
  console.log(`Remaining: ${toUpload.length}\n`);

  if (toUpload.length === 0) {
    console.log('All files already uploaded!');
    return;
  }

  // Start uploads
  const startTime = Date.now();
  let uploadedCount = 0;
  let uploadedBytes = 0;
  let failedFiles = [];

  // Process in batches
  for (let i = 0; i < toUpload.length; i += CONCURRENT_UPLOADS) {
    const batch = toUpload.slice(i, i + CONCURRENT_UPLOADS);

    const promises = batch.map(async (file) => {
      const localPath = path.join(SQLITE_DIR, file.filename);
      const r2Key = `bibles/sqlite/${file.filename}`;

      try {
        if (!fs.existsSync(localPath)) {
          throw new Error('File not found');
        }

        const size = await uploadFile(localPath, r2Key);
        return { success: true, file: file.filename, size };
      } catch (error) {
        return { success: false, file: file.filename, error: error.message };
      }
    });

    const results = await Promise.all(promises);

    for (const result of results) {
      if (result.success) {
        uploadedCount++;
        uploadedBytes += result.size;
        uploadedSet.add(result.file);
      } else {
        failedFiles.push({ file: result.file, error: result.error });
      }
    }

    // Progress update
    const elapsed = (Date.now() - startTime) / 1000;
    const rate = uploadedBytes / elapsed;
    const remaining = (catalog.totalSizeBytes - uploadedBytes) / rate;
    const percent = ((uploadedSet.size / files.length) * 100).toFixed(1);

    process.stdout.write(`\rProgress: ${uploadedSet.size}/${files.length} (${percent}%) | ` +
      `${formatBytes(uploadedBytes)} | ${formatBytes(rate)}/s | ` +
      `ETA: ${formatTime(remaining)}     `);

    // Save progress periodically
    if (uploadedCount % 50 === 0) {
      saveProgress({
        uploaded: Array.from(uploadedSet),
        failed: failedFiles,
        lastIndex: i,
      });
    }
  }

  // Final save
  saveProgress({
    uploaded: Array.from(uploadedSet),
    failed: failedFiles,
    lastIndex: toUpload.length,
  });

  // Upload catalog
  console.log('\n\nUploading catalog...');
  try {
    await uploadFile(CATALOG_PATH, 'bibles/catalog.json');
    console.log('Catalog uploaded!');
  } catch (e) {
    console.log('Failed to upload catalog:', e.message);
  }

  // Summary
  const totalTime = (Date.now() - startTime) / 1000;
  console.log('\n=== Upload Complete ===');
  console.log(`Uploaded: ${uploadedCount} files`);
  console.log(`Size: ${formatBytes(uploadedBytes)}`);
  console.log(`Time: ${formatTime(totalTime)}`);
  console.log(`Average: ${formatBytes(uploadedBytes / totalTime)}/s`);

  if (failedFiles.length > 0) {
    console.log(`\nFailed: ${failedFiles.length} files`);
    failedFiles.slice(0, 10).forEach(f => {
      console.log(`  - ${f.file}: ${f.error}`);
    });
    if (failedFiles.length > 10) {
      console.log(`  ... and ${failedFiles.length - 10} more`);
    }
  }

  console.log('\n=== R2 Structure ===');
  console.log('bibles/');
  console.log('  catalog.json');
  console.log('  sqlite/');
  console.log('    *.sqlite.gz (5327 files)');
}

main().catch(console.error);
