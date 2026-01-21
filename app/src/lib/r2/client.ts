import { S3Client, GetObjectCommand, ListObjectsV2Command, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

// Cloudflare R2 client configuration
export const r2Client = new S3Client({
  region: "auto",
  endpoint: process.env.R2_ENDPOINT!,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
  },
});

const BUCKET_NAME = process.env.R2_BUCKET_NAME || "myspokenpages-bibles";

/**
 * Get a signed URL for downloading a Bible file
 * URLs expire after 1 hour by default
 */
export async function getSignedDownloadUrl(
  key: string,
  expiresIn: number = 3600
): Promise<string> {
  const command = new GetObjectCommand({
    Bucket: BUCKET_NAME,
    Key: key,
  });

  return getSignedUrl(r2Client, command, { expiresIn });
}

/**
 * Get public URL for a file (if bucket is public)
 */
export function getPublicUrl(key: string): string {
  const publicUrl = process.env.R2_PUBLIC_URL;
  if (publicUrl) {
    return `${publicUrl}/${key}`;
  }
  // Fallback to r2.dev domain
  const accountId = process.env.R2_ACCOUNT_ID;
  return `https://${BUCKET_NAME}.${accountId}.r2.cloudflarestorage.com/${key}`;
}

/**
 * List all Bible files in the bucket
 */
export async function listBibleFiles(): Promise<string[]> {
  const command = new ListObjectsV2Command({
    Bucket: BUCKET_NAME,
    Prefix: "bibles/",
  });

  const response = await r2Client.send(command);
  return response.Contents?.map((obj) => obj.Key!).filter(Boolean) || [];
}

/**
 * Get the catalog.json file from R2
 */
export async function getCatalog(): Promise<unknown> {
  const command = new GetObjectCommand({
    Bucket: BUCKET_NAME,
    Key: "bibles/catalog.json",
  });

  const response = await r2Client.send(command);
  const bodyString = await response.Body?.transformToString();
  return bodyString ? JSON.parse(bodyString) : null;
}

/**
 * Upload a file to R2
 * Returns the public URL of the uploaded file
 */
export async function uploadToR2(
  buffer: Buffer,
  key: string,
  contentType: string
): Promise<string> {
  const command = new PutObjectCommand({
    Bucket: BUCKET_NAME,
    Key: key,
    Body: buffer,
    ContentType: contentType,
  });

  await r2Client.send(command);
  return getPublicUrl(key);
}
