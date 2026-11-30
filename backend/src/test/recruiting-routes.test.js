import assert from "node:assert/strict";
import { createCipheriv } from "node:crypto";
import { Readable } from "node:stream";
import { after, test } from "node:test";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import bcrypt from "bcrypt";
import cookieParser from "cookie-parser";
import express from "express";
import jwt from "jsonwebtoken";
import request from "supertest";

const accessSecret = "recruiting-test-access-secret";
const refreshSecret = "recruiting-test-refresh-secret";
const bucket = "recruiting-test";
const encryptionKey = Buffer.alloc(32);
Object.assign(process.env, {
  NODE_ENV: "test",
  JWT_ACCESS_SECRET: accessSecret,
  JWT_REFRESH_SECRET: refreshSecret,
  MYSQL_HOST: "127.0.0.1",
  MYSQL_PORT: "1",
  MYSQL_USER: "recruiting_test",
  MYSQL_PASSWORD: "recruiting_test",
  MYSQL_DB: "recruiting_test",
  COOKIE_SAMESITE: "lax",
  COOKIE_SECURE: "false",
  COOKIE_DOMAIN: "",
  AUTH_RATE_LIMIT_MAX: "20",
  S3_REGION: "us-east-1",
  S3_BUCKET: bucket,
  S3_ENDPOINT: "http://127.0.0.1:1",
  S3_CV_ENCRYPTION_KEY: encryptionKey.toString("hex"),
  AWS_ACCESS_KEY_ID: "recruiting-test",
  AWS_SECRET_ACCESS_KEY: "recruiting-test",
});

const { default: logger } = await import("../utils/logger.js");
logger.silent = true;

const { default: db } = await import("../config/databaseConfig.js");
const { default: storage } = await import("../config/s3Config.js");
const unexpectedDbCall = () => assert.fail("Unexpected database call");
const unexpectedStorageCall = () => assert.fail("Unexpected object storage call");

db.query = unexpectedDbCall;
db.execute = unexpectedDbCall;
db.getConnection = unexpectedDbCall;
storage.send = unexpectedStorageCall;
after(() => {
  storage.destroy();
  return db.end();
});

const { default: routes } = await import("../routes/routes.js");
const { default: responseHandler } = await import("../middlewares/responseHandler.js");
const { errorConverter, errorHandler } = await import("../middlewares/errorHandler.js");

const app = express();
app.use(express.json(), cookieParser(), responseHandler);
app.use(routes, errorConverter, errorHandler);

const employer = { role: 2, id: 21 };
const jobseeker = { role: 3, id: 31 };
const employerJobsPath = "/api/employer/jobs";
const jobseekerResumesPath = "/api/jobseeker/profile-cv";
const encryptedId = "00000000-0000-4000-8000-000000000001";
const encryptedCvPath = `/api/files/cv/${encryptedId}`;
const encryptedCvKey = `jobseeker/private_cv/${encryptedId}`;

const accessCookie = (user) => `accessToken=${jwt.sign(user, accessSecret)}`;

for (const [path, wrongRole] of [
  [employerJobsPath, jobseeker],
  [jobseekerResumesPath, employer],
]) {
  test(`GET ${path} requires an access cookie`, async () => {
    await request(app).get(path).expect(401, {
      errorCode: "TOKEN_MISSING",
      message: "Access token không tồn tại",
    });
  });

  test(`GET ${path} rejects the opposite recruiting role`, async () => {
    await request(app).get(path).set("Cookie", accessCookie(wrongRole)).expect(403, {
      success: false,
      message: "Unauthorized access",
    });
  });
}

test("Employer jobs return the owner's rows in the jobs envelope", async (context) => {
  const job = { job_id: 42, employer_id: employer.id, title: "Kỹ sư phần mềm" };
  const query = context.mock.method(db, "query", async (sql, params) => {
    assert.match(sql, /where employer_id\s*=\s*\?/i);
    assert.deepEqual(params, [employer.id]);
    return [[job]];
  });

  await request(app).get(employerJobsPath).set("Cookie", accessCookie(employer)).expect(200, {
    success: true,
    message: "Lấy danh sách việc làm thành công",
    data: { jobs: [job] },
  });
  assert.equal(query.mock.callCount(), 1);
});

test("Jobseeker CV list preserves stored encrypted and legacy CV references", async (context) => {
  const resumes = [
    {
      cv_id: 12,
      cv_name: "Resume.pdf",
      cv_link: encryptedCvPath,
      s3_key: encryptedCvKey,
      create_at: new Date("2026-11-02T13:00:00.000Z"),
      isactive: 1,
    },
    {
      cv_id: 11,
      cv_name: "Legacy.pdf",
      cv_link: "https://storage.example.invalid/jobseeker/profile_cv/31/legacy.pdf",
      s3_key: "jobseeker/profile_cv/31/legacy.pdf",
      create_at: new Date("2026-11-01T11:00:00.000Z"),
      isactive: 0,
    },
  ];
  const query = context.mock.method(db, "query", async (sql, params) => {
    assert.match(sql, /FROM profile_cv\s+WHERE profile_id = \?/i);
    assert.deepEqual(params, [jobseeker.id]);
    return [resumes];
  });

  await request(app).get(jobseekerResumesPath).set("Cookie", accessCookie(jobseeker)).expect(200, {
    success: true,
    message: "Resumes retrieved successfully",
    data: resumes.map((resume) => ({ ...resume, create_at: resume.create_at.toISOString() })),
  });
  assert.equal(query.mock.callCount(), 1);
});

test("Login issues signed cookies that authorize subsequent recruiting requests", async (context) => {
  const password = "synthetic-password";
  const user = {
    user_id: employer.id,
    username: "synthetic-employer",
    role_id: employer.role,
    password_: await bcrypt.hash(password, 4),
  };
  const logo = "https://example.invalid/logo.png";
  const job = { job_id: 42, employer_id: employer.id, title: "Kỹ sư phần mềm" };
  const query = context.mock.method(db, "query", async (sql, params) => {
    if (/FROM user_ WHERE username = \?/i.test(sql)) {
      assert.deepEqual(params, [user.username]);
      return [[user]];
    }
    if (/FROM company WHERE company_id = \?/i.test(sql)) {
      assert.deepEqual(params, [employer.id]);
      return [[{ logo }]];
    }
    assert.match(sql, /where employer_id\s*=\s*\?/i);
    assert.deepEqual(params, [employer.id]);
    return [[job]];
  });

  const agent = request.agent(app);
  const expectedUser = { ...employer, username: user.username, logo };
  const { headers } = await agent.post("/api/auth/login").send({
    params: { username: user.username, password },
  }).expect(200, {
    success: true,
    message: "Đăng nhập thành công",
    data: { user: expectedUser },
  });

  const cookies = headers["set-cookie"];
  assert.equal(cookies.length, 2);
  for (const [name, secret] of [["accessToken", accessSecret], ["refreshToken", refreshSecret]]) {
    const cookie = cookies.find((value) => value.startsWith(`${name}=`));
    assert.ok(cookie);
    assert.match(cookie, /; HttpOnly(?:;|$)/);
    assert.match(cookie, /; SameSite=Lax(?:;|$)/);
    assert.match(cookie, /; Path=\/(?:;|$)/);
    const token = cookie.slice(name.length + 1, cookie.indexOf(";"));
    const { iat, exp, ...claims } = jwt.verify(token, secret);
    assert.ok(exp > iat);
    assert.deepEqual(claims, expectedUser);
  }

  await agent.get(employerJobsPath).expect(200, {
    success: true,
    message: "Lấy danh sách việc làm thành công",
    data: { jobs: [job] },
  });
  await agent.get(jobseekerResumesPath).expect(403, {
    success: false,
    message: "Unauthorized access",
  });
  assert.equal(query.mock.callCount(), 4);
});

function mockEncryptedCvLookup(context, user, active, filename) {
  return context.mock.method(db, "query", async (sql, params) => {
    assert.match(sql, /WHERE s3_key = \? AND \(\(\? = 3 AND profile_id = \?\) OR \(\? = 2 AND isactive = 1\)\)/i);
    assert.deepEqual(params, [encryptedCvKey, user.role, user.id, user.role]);
    const isOwner = user.role === jobseeker.role && user.id === jobseeker.id;
    const canRecruit = user.role === employer.role && active;
    return [isOwner || canRecruit ? [{ cv_name: filename }] : []];
  });
}

function mockEncryptedCvRead(context, bytes) {
  // Construct the stored layout independently from the production writer.
  const iv = Buffer.alloc(12, 1);
  const cipher = createCipheriv("aes-256-gcm", encryptionKey, iv);
  cipher.setAAD(Buffer.from(encryptedCvKey));
  const ciphertext = Buffer.concat([cipher.update(bytes), cipher.final()]);
  const body = Buffer.concat([iv, cipher.getAuthTag(), ciphertext]);
  return context.mock.method(storage, "send", async (command) => {
    assert.ok(command instanceof GetObjectCommand);
    assert.deepEqual(command.input, { Bucket: bucket, Key: encryptedCvKey });
    return { Body: Readable.from([body.subarray(0, 20), body.subarray(20)]) };
  });
}

function parseBinary(response, callback) {
  const chunks = [];
  response.on("data", (chunk) => chunks.push(chunk));
  response.on("error", callback);
  response.on("end", () => callback(null, Buffer.concat(chunks)));
}

test("Encrypted CV download requires an access cookie", async (context) => {
  const query = context.mock.method(db, "query");
  const read = context.mock.method(storage, "send");
  await request(app).get(encryptedCvPath).expect(401, {
    errorCode: "TOKEN_MISSING",
    message: "Access token không tồn tại",
  });
  assert.equal(query.mock.callCount(), 0);
  assert.equal(read.mock.callCount(), 0);
});

test("The owner can read an inactive encrypted PDF with private response headers", async (context) => {
  const bytes = Buffer.from("%PDF-1.7\n\x00\xff\n%%EOF", "latin1");
  const query = mockEncryptedCvLookup(context, jobseeker, false, "Resume.PDF");
  const read = mockEncryptedCvRead(context, bytes);
  const response = await request(app).get(encryptedCvPath).set("Cookie", accessCookie(jobseeker))
    .buffer(true).parse(parseBinary)
    .expect("Content-Type", "application/pdf")
    .expect("Cache-Control", "private, no-store")
    .expect(200);
  assert.deepEqual(response.body, bytes);
  assert.equal(response.headers["content-disposition"], undefined);
  assert.equal(query.mock.callCount(), 1);
  assert.equal(read.mock.callCount(), 1);
});

test("An employer can read an active encrypted CV as an attachment", async (context) => {
  const bytes = Buffer.from([0x50, 0x4b, 0x03, 0x04, 0x00, 0xff]);
  const query = mockEncryptedCvLookup(context, employer, true, "Resume.docx");
  const read = mockEncryptedCvRead(context, bytes);
  const response = await request(app).get(encryptedCvPath).set("Cookie", accessCookie(employer))
    .buffer(true).parse(parseBinary)
    .expect("Content-Type", "application/octet-stream")
    .expect("Content-Disposition", 'attachment; filename="Resume.docx"')
    .expect("Cache-Control", "private, no-store")
    .expect(200);
  assert.deepEqual(response.body, bytes);
  assert.equal(query.mock.callCount(), 1);
  assert.equal(read.mock.callCount(), 1);
});

for (const [name, user, active] of [
  ["another jobseeker even when active", { ...jobseeker, id: 32 }, true],
  ["an employer while inactive", employer, false],
]) {
  test(`Encrypted CV download denies ${name} before reading storage`, async (context) => {
    const query = mockEncryptedCvLookup(context, user, active, "Resume.pdf");
    const read = context.mock.method(storage, "send");
    await request(app).get(encryptedCvPath).set("Cookie", accessCookie(user)).expect(404, {
      success: false,
      message: "Không tìm thấy CV",
    });
    assert.equal(query.mock.callCount(), 1);
    assert.equal(read.mock.callCount(), 0);
  });
}
