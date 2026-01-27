/**
 * Check R2 upload progress
 * Run: npx tsx scripts/check-r2-progress.ts
 */

import { S3Client, ListObjectsV2Command } from '@aws-sdk/client-s3';
import * as dotenv from 'dotenv';
dotenv.config();

const client = new S3Client({
  region: 'auto',
  endpoint: process.env.R2_ENDPOINT!,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
  },
});

async function checkProgress() {
  console.log('Checking R2 bucket...\n');

  let total = 0;
  let token: string | undefined;

  do {
    const res = await client.send(new ListObjectsV2Command({
      Bucket: process.env.R2_BUCKET_NAME,
      Prefix: 'bibles/',
      ContinuationToken: token,
    }));
    total += res.Contents?.length || 0;
    token = res.NextContinuationToken;
  } while (token);

  const target = 5328; // 5327 bibles + 1 catalog.json
  const percent = ((total / target) * 100).toFixed(1);
  const remaining = target - total;

  console.log(`Files in R2: ${total} / ${target}`);
  console.log(`Progress: ${percent}%`);
  console.log(`Remaining: ${remaining} files`);
}

checkProgress().catch(console.error);
