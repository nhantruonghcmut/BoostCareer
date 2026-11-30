import { createCipheriv, createDecipheriv, randomBytes, randomUUID } from "node:crypto";
import { GetObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import env from "../config/env.js";
import s3 from "../config/s3Config.js";

const keyPrefix = "jobseeker/private_cv/";
const ivSize = 12;
const tagSize = 16;
const algorithm = "aes-256-gcm";
const maxEncryptedBytes = env.upload.cvMaxBytes + ivSize + tagSize;
const encryptionKey = Buffer.from(env.s3.cvEncryptionKey, "hex");

export const encryptedCvObjectKey = (id) => keyPrefix + id;

export async function uploadEncryptedCv(file) {
  const id = randomUUID();
  const key = encryptedCvObjectKey(id);
  const iv = randomBytes(ivSize);
  const cipher = createCipheriv(algorithm, encryptionKey, iv);
  cipher.setAAD(Buffer.from(key));
  const encrypted = Buffer.concat([cipher.update(file.buffer), cipher.final()]);
  const body = Buffer.concat([iv, cipher.getAuthTag(), encrypted]);

  await s3.send(new PutObjectCommand({
    Bucket: env.s3.bucket,
    Key: key,
    Body: body,
    ContentType: "application/octet-stream",
  }));

  return { key, url: `/api/files/cv/${id}`, filename: file.originalname };
}

export async function readEncryptedCv(key) {
  const { Body } = await s3.send(new GetObjectCommand({ Bucket: env.s3.bucket, Key: key }));
  const chunks = [];
  let length = 0;
  for await (const chunk of Body) {
    length += chunk.length;
    if (length > maxEncryptedBytes) throw new Error("Encrypted CV exceeds the upload limit");
    chunks.push(chunk);
  }

  const encrypted = Buffer.concat(chunks, length);
  const decipher = createDecipheriv(algorithm, encryptionKey, encrypted.subarray(0, ivSize));
  decipher.setAAD(Buffer.from(key));
  decipher.setAuthTag(encrypted.subarray(ivSize, ivSize + tagSize));
  return Buffer.concat([decipher.update(encrypted.subarray(ivSize + tagSize)), decipher.final()]);
}
