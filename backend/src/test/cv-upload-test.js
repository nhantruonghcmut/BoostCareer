import assert from "node:assert/strict";
import { test } from "node:test";
import express from "express";
import request from "supertest";

const imageLimit = 1024;
const cvLimit = 2048;
Object.assign(process.env, {
  NODE_ENV: "test",
  JWT_ACCESS_SECRET: "upload-test-access-secret",
  JWT_REFRESH_SECRET: "upload-test-refresh-secret",
  MYSQL_HOST: "127.0.0.1",
  MYSQL_USER: "upload_test",
  MYSQL_DB: "upload_test",
  COOKIE_SAMESITE: "lax",
  S3_REGION: "us-east-1",
  S3_BUCKET: "upload-test",
  S3_ENDPOINT: "http://127.0.0.1:1",
  S3_CV_ENCRYPTION_KEY: "00".repeat(32),
  AWS_ACCESS_KEY_ID: "upload-test",
  AWS_SECRET_ACCESS_KEY: "upload-test",
  UPLOAD_IMAGE_MAX_BYTES: String(imageLimit),
  UPLOAD_CV_MAX_BYTES: String(cvLimit),
});

// Storage is imported by the upload module. Fail immediately if a test uses it.
const { default: storage } = await import("../config/s3Config.js");
storage.send = () => assert.fail("Multipart tests must not call object storage");
const { uploadCv, uploadImage } = await import("../middlewares/imageUpload.js");

const app = express();
const respondWithFile = (req, res) => {
  const { originalname, mimetype, buffer } = req.file;
  res.json({ originalname, mimetype, content: buffer.toString() });
};

app.post("/cv", uploadCv.single("resume"), respondWithFile);
app.post("/image", uploadImage.single("image"), respondWithFile);

// Surface parser results independently of the application's error envelope.
app.use((error, _req, res, _next) => {
  res.status(error.statusCode ?? (error.code === "LIMIT_FILE_SIZE" ? 413 : 500))
    .json({ code: error.code, message: error.message });
});

const fixture = Buffer.from("Synthetic upload");
const cvTypes = [
  ["resume.PDF", "application/pdf"],
  ["resume.doc", "application/msword"],
  ["resume.docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"],
];

for (const [filename, contentType] of cvTypes) {
  test(`CV middleware parses ${filename} into a memory-backed file`, async () => {
    const response = await request(app).post("/cv")
      .attach("resume", fixture, { filename, contentType })
      .expect(200);
    assert.deepEqual(response.body, {
      originalname: filename,
      mimetype: contentType,
      content: fixture.toString(),
    });
  });
}

for (const [filename, contentType] of [
  ["resume.pdf", "text/plain"],
  ["resume.txt", "application/pdf"],
]) {
  test(`CV middleware rejects ${filename} with MIME type ${contentType}`, async () => {
    await request(app).post("/cv")
      .attach("resume", fixture, { filename, contentType })
      .expect(400);
  });
}

test("Image middleware accepts PNG files and rejects PDF files", async () => {
  await request(app).post("/image")
    .attach("image", fixture, { filename: "avatar.png", contentType: "image/png" })
    .expect(200, { originalname: "avatar.png", mimetype: "image/png", content: fixture.toString() });
  await request(app).post("/image")
    .attach("image", fixture, { filename: "resume.pdf", contentType: "application/pdf" })
    .expect(400);
});

for (const [route, field, filename, contentType, limit] of [
  ["/cv", "resume", "resume.pdf", "application/pdf", cvLimit],
  ["/image", "image", "avatar.png", "image/png", imageLimit],
]) {
  test(`${field} middleware applies its configured size limit`, async () => {
    await request(app).post(route)
      .attach(field, Buffer.alloc(limit - 1), { filename, contentType })
      .expect(200);
    const response = await request(app).post(route)
      .attach(field, Buffer.alloc(limit + 1), { filename, contentType })
      .expect(413);
    assert.equal(response.body.code, "LIMIT_FILE_SIZE");
  });
}
