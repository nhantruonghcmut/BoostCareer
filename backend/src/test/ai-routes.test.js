import assert from "node:assert/strict";
import { after, test } from "node:test";
import axios from "axios";
import cookieParser from "cookie-parser";
import express from "express";
import jwt from "jsonwebtoken";
import request from "supertest";

const accessSecret = "ai-test-access-secret";
Object.assign(process.env, {
  NODE_ENV: "test",
  JWT_ACCESS_SECRET: accessSecret,
  JWT_REFRESH_SECRET: "ai-test-refresh-secret",
  MYSQL_HOST: "127.0.0.1",
  MYSQL_PORT: "1",
  MYSQL_USER: "ai_test",
  MYSQL_PASSWORD: "ai_test",
  MYSQL_DB: "ai_test",
  COOKIE_SAMESITE: "lax",
  AI_CHAT_PROVIDER: "gemini",
  AI_EMBEDDING_PROVIDER: "gemini",
  AI_CHAT_MODEL: "synthetic-chat",
  AI_EMBEDDING_MODEL: "synthetic-embedding",
  AI_EMBEDDING_TASK_TYPE: "SEMANTIC_SIMILARITY",
  AI_EMBEDDING_DIMENSIONS: "2",
  AI_PROVIDER_TIMEOUT_MS: "5000",
  AI_RATE_LIMIT_MAX: "50",
  GEMINI_API_KEY: "synthetic-gemini-key",
});

const { default: logger } = await import("../utils/logger.js");
logger.silent = true;
const { default: db } = await import("../config/databaseConfig.js");
const originalPost = axios.post;
const unexpectedCall = () => assert.fail("Unexpected external service call");
db.query = unexpectedCall;
db.execute = unexpectedCall;
db.getConnection = unexpectedCall;
axios.post = unexpectedCall;
after(() => {
  axios.post = originalPost;
  return db.end();
});

const { default: aiRoutes } = await import("../routes/openAIRoutes.js");
const { default: responseHandler } = await import("../middlewares/responseHandler.js");
const { errorConverter, errorHandler } = await import("../middlewares/errorHandler.js");
const app = express();
app.use(cookieParser(), responseHandler);
app.use("/api/AIservice", aiRoutes);
app.use(errorConverter, errorHandler);

const profileId = 31;
const jobId = "42";
const scorePath = "/api/AIservice/score-matching";
const analysisPath = "/api/AIservice/analyze";
const accessCookie = `accessToken=${jwt.sign({ role: 3, id: profileId }, accessSecret)}`;
const successMessage = "PhÃ¢n tÃ­ch thÃ nh cÃ´ng";
const profileUpdate = new Date("2026-11-02T13:00:00.000Z");
const profile = {
  title: "Ứng viên thử nghiệm",
  full_name: "Tên riêng không đưa vào nội dung AI",
  year_exp: 0,
  skill_info: [null, { skill_name: "SQL" }],
  update_at: profileUpdate,
};
const job = {
  title: " Kỹ sư dữ liệu ",
  company_name: "Công ty thử nghiệm",
  working_type: " FULL-TIME ",
  describle: "<p>Dữ liệu</p>%00endl  báo cáo",
  job_skills: [{ skill_name: " SQL " }],
};
const candidateText = "Thông tin chung: Vị trí ứng tuyển: Ứng viên thử nghiệm ; Số năm kinh nghiệm: 0 năm.\n\nKỹ năng: SQL.";
const jobText = "Kỹ sư dữ liệu Công ty thử nghiệm\ntoàn thời gian\nMô tả: Dữ liệu báo cáo\nKỹ năng: SQL";
const requestForJob = (path) => request(app).get(path).set("Cookie", accessCookie).query({ job_id: jobId });

function mockReads(context, { cache, jobRows = [job], profileRows = [profile] }) {
  return context.mock.method(db, "query", async (sql) => {
    if (/from user_jobseeker/i.test(sql)) return [profileRows];
    if (/select \* from job where job_id/i.test(sql)) return [jobRows];
    if (/from ai_feature_cache/i.test(sql)) return [cache ? [cache] : []];
    if (/insert into ai_feature_cache/i.test(sql)) return [{ affectedRows: 1 }];
    return unexpectedCall();
  });
}

function expectCacheReads(query, expectedWrites = []) {
  assert.deepEqual(
    query.mock.calls.map(({ arguments: [, params] }) => params),
    [[profileId], [jobId], [profileId, jobId], ...expectedWrites]
  );
}

test("AI routes reject missing job IDs before querying the database", async () => {
  await request(app).get(scorePath).set("Cookie", accessCookie).expect(400, {
    success: false,
    message: "Missing job_id or profile_id",
  });
});

test("AI routes preserve the missing-profile response", async (context) => {
  const query = mockReads(context, { profileRows: [] });
  await requestForJob(analysisPath).expect(404, {
    success: false,
    message: "Profile or job not found",
  });
  assert.deepEqual(query.mock.calls.map(({ arguments: [, params] }) => params), [[profileId], [jobId]]);
});

test("A fresh score cache returns the database score as a number", async (context) => {
  const query = mockReads(context, {
    cache: { last_update_profile: profileUpdate.toISOString(), scorematching: "76" },
  });

  await requestForJob(scorePath).expect(200, { success: true, message: successMessage, data: 76 });
  expectCacheReads(query);
});

test("Fresh analysis cache decodes stored arrays, JSON buffers and malformed JSON", async (context) => {
  const query = mockReads(context, {
    cache: {
      last_update_profile: profileUpdate.toISOString(),
      strengths: ["SQL"],
      weaknesses: Buffer.from('["Trực quan hóa"]'),
      suggestions: "{malformed",
    },
  });

  await requestForJob(analysisPath).expect(200, {
    success: true,
    message: successMessage,
    data: { strengths: ["SQL"], weaknesses: ["Trực quan hóa"], suggestions: [] },
  });
  expectCacheReads(query);
});

test("A stale score cache sends both text representations for embedding and writes the new score", async (context) => {
  const query = mockReads(context, {
    cache: { last_update_profile: "2026-11-01T13:00:00.000Z", scorematching: 76 },
  });
  const post = context.mock.method(axios, "post", async (_url, { content }) => ({
    data: { embedding: { values: content.parts[0].text === candidateText ? [1, 0] : [1, 1] } },
  }));

  await requestForJob(scorePath).expect(200, { success: true, message: successMessage, data: 71 });

  assert.deepEqual(post.mock.calls.map(({ arguments: [url, body] }) => [url, body]), [
    [
      "https://generativelanguage.googleapis.com/v1beta/models/synthetic-embedding:embedContent",
      { content: { parts: [{ text: candidateText }] }, taskType: "SEMANTIC_SIMILARITY", outputDimensionality: 2 },
    ],
    [
      "https://generativelanguage.googleapis.com/v1beta/models/synthetic-embedding:embedContent",
      { content: { parts: [{ text: jobText }] }, taskType: "SEMANTIC_SIMILARITY", outputDimensionality: 2 },
    ],
  ]);
  expectCacheReads(query, [[profileId, jobId, profileUpdate, 0.707107, 71, null, null, null]]);
});

test("Analysis retries one transient provider error and stores the normalized response", async (context) => {
  const query = mockReads(context, {
    cache: { last_update_profile: profileUpdate, strengths: ["SQL"], weaknesses: [], suggestions: null },
  });
  let attempts = 0;
  const post = context.mock.method(axios, "post", async () => {
    attempts += 1;
    if (attempts === 1) throw Object.assign(new Error("Synthetic transient error"), { response: { status: 503 } });
    return {
      data: {
        candidates: [{
          content: {
            parts: [
              { thought: true, text: "Ignored provider thought" },
              { text: '```json\n{"strengths":["SQL"],"weaknesses":"ignored","suggestions":["Luyện tập"]}\n```' },
            ],
          },
        }],
      },
    };
  });

  await requestForJob(analysisPath).expect(200, {
    success: true,
    message: successMessage,
    data: { strengths: ["SQL"], weaknesses: [], suggestions: ["Luyện tập"] },
  });

  assert.equal(post.mock.callCount(), 2);
  const [firstCall, secondCall] = post.mock.calls.map((call) => call.arguments);
  assert.equal(firstCall[0], "https://generativelanguage.googleapis.com/v1beta/models/synthetic-chat:generateContent");
  assert.deepEqual(secondCall.slice(0, 2), firstCall.slice(0, 2));
  assert.ok(firstCall[1].contents[0].parts[0].text.includes(`"""\n${jobText}\n"""`));
  assert.ok(firstCall[1].contents[0].parts[0].text.includes(`"""\n${candidateText}\n"""`));
  expectCacheReads(query, [[profileId, jobId, profileUpdate, null, null, '["SQL"]', "[]", '["Luyện tập"]']]);
});

test("An invalid analysis response returns the existing error and skips the cache write", async (context) => {
  const query = mockReads(context, {});
  const post = context.mock.method(axios, "post", async () => ({
    data: { candidates: [{ content: { parts: [{ text: "Invalid response" }] } }] },
  }));

  await requestForJob(analysisPath).expect(500, {
    success: false,
    message: "Error analyzing match",
  });
  assert.equal(post.mock.callCount(), 1);
  expectCacheReads(query);
});
