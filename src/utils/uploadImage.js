// services/s3Service.js
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { v4 as uuidv4 } from "uuid";

const s3Client = new S3Client({
  region: process.env.AWS_REGION || "us-east-1",
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

const BUCKET_NAME = process.env.AWS_S3_BUCKET_NAME;

/**
 * Upload a file buffer to S3
 * @param {Buffer} fileBuffer - The file buffer
 * @param {string} mimeType - MIME type (e.g., 'image/png')
 * @param {string} folder - Folder prefix (e.g., 'logos', 'products')
 * @returns {Promise<string>} The public URL of the uploaded file
 */
export async function uploadToS3(fileBuffer, mimeType, folder = "uploads") {
  const fileExtension = mimeType.split("/")[1] || "jpg";
  const fileName = `${folder}/${uuidv4()}.${fileExtension}`;

  const command = new PutObjectCommand({
    Bucket: BUCKET_NAME,
    Key: fileName,
    Body: fileBuffer,
    ContentType: mimeType,
    // Make files publicly readable (adjust based on your security needs)
    ACL: "public-read",
  });

  await s3Client.send(command);

  // Return the public URL
  return `https://${BUCKET_NAME}.s3.${
    process.env.AWS_REGION || "us-east-1"
  }.amazonaws.com/${fileName}`;
}

/**
 * Upload multiple files to S3
 * @param {Array<{buffer: Buffer, mimeType: string, folder: string}>} files
 * @returns {Promise<string[]>} Array of public URLs
 */
export async function uploadMultipleToS3(files) {
  const uploadPromises = files.map((file) =>
    uploadToS3(file.buffer, file.mimeType, file.folder)
  );
  return Promise.all(uploadPromises);
}
