import assert from "node:assert/strict";
import { after, test } from "node:test";
import cookieParser from "cookie-parser";
import express from "express";
import jwt from "jsonwebtoken";
import request from "supertest";

const accessSecret = "recruiting-test-access-secret";
Object.assign(process.env, {
  NODE_ENV: "test",
  JWT_ACCESS_SECRET: accessSecret,
  JWT_REFRESH_SECRET: "recruiting-test-refresh-secret",
  MYSQL_HOST: "127.0.0.1",
  MYSQL_PORT: "1",
  MYSQL_USER: "recruiting_test",
  MYSQL_PASSWORD: "recruiting_test",
  MYSQL_DB: "recruiting_test",
  COOKIE_SAMESITE: "lax",
  S3_REGION: "us-east-1",
  S3_BUCKET: "recruiting-test",
  S3_ENDPOINT: "http://127.0.0.1:1",
  S3_CV_ENCRYPTION_KEY: "00".repeat(32),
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

const { default: employerRoutes } = await import("../routes/employerRoutes.js");
const { default: jobseekerRoutes } = await import("../routes/jobseekerRoutes.js");
const { default: responseHandler } = await import("../middlewares/responseHandler.js");
const { errorConverter, errorHandler } = await import("../middlewares/errorHandler.js");

const app = express();
app.use(cookieParser());
app.use(responseHandler);
app.use("/api/employer", employerRoutes);
app.use("/api/jobseeker", jobseekerRoutes);
app.use(errorConverter, errorHandler);

const employer = { role: 2, id: 21 };
const jobseeker = { role: 3, id: 31 };
const employerJobsPath = "/api/employer/jobs";
const jobseekerResumesPath = "/api/jobseeker/profile-cv";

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
  const encryptedId = "00000000-0000-4000-8000-000000000001";
  const resumes = [
    {
      cv_id: 12,
      cv_name: "Resume.pdf",
      cv_link: `/api/files/cv/${encryptedId}`,
      s3_key: `jobseeker/private_cv/${encryptedId}`,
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
