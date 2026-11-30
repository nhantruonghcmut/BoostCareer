import assert from "node:assert/strict";
import { after, test } from "node:test";
import express from "express";
import request from "supertest";

Object.assign(process.env, {
  NODE_ENV: "test",
  JWT_ACCESS_SECRET: "guest-route-test-access-secret",
  JWT_REFRESH_SECRET: "guest-route-test-refresh-secret",
  MYSQL_HOST: "127.0.0.1",
  MYSQL_PORT: "1",
  MYSQL_USER: "guest_route_test",
  MYSQL_PASSWORD: "guest_route_test",
  MYSQL_DB: "guest_route_test",
  COOKIE_SAMESITE: "lax",
});

const { default: logger } = await import("../utils/logger.js");
logger.silent = true;

const { default: db } = await import("../config/databaseConfig.js");
const unexpectedDbCall = () => assert.fail("Unexpected database call");
db.query = unexpectedDbCall;
db.execute = unexpectedDbCall;
db.getConnection = unexpectedDbCall;
after(() => db.end());

const { default: guestRoutes } = await import("../routes/guestRoutes.js");
const { default: responseHandler } = await import("../middlewares/responseHandler.js");
const { errorConverter, errorHandler } = await import("../middlewares/errorHandler.js");

const app = express();
app.use(responseHandler);
app.use("/api/guest", guestRoutes);
app.use(errorConverter, errorHandler);

test("Public job search binds filters and returns the requested page", async (context) => {
  const jobs = [{ job_id: 42, title: "Kỹ sư phần mềm", job_skills: [], total_count: 7 }];
  const query = context.mock.method(db, "query", async (sql, params) => {
    assert.match(sql, /j.title LIKE \? AND j.industry_id = \? AND j.date_expi >= NOW\(\)/);
    assert.match(sql, /ORDER BY j\.date_post DESC\s+LIMIT \? OFFSET \?/);
    assert.deepEqual(params, ["%Kỹ sư%", "4", 3, 3]);
    return [jobs];
  });

  await request(app).get("/api/guest/jobs").query({
    title: "Kỹ sư",
    industry_id: 4,
    paging_size: 3,
    active_page: 2,
  }).expect(200, {
    success: true,
    message: "Tìm kiếm bài đăng thành công",
    data: { jobs, totalWorksPages: 3, total_count: 7 },
  });

  assert.equal(query.mock.callCount(), 1);
});

test("Public job search accepts only the shipped sort choices", async (context) => {
  const query = context.mock.method(db, "query", async () => [[]]);
  for (const sort of ["date_post", "views", "salary_max", "title"]) {
    await request(app).get("/api/guest/jobs").query({ sort_by: sort }).expect(200);
  }
  const orderBy = query.mock.calls.map(({ arguments: [sql] }) => sql.match(/ORDER BY ([\w.]+) DESC/)?.[1]);
  assert.deepEqual(orderBy, ["j.date_post", "j.views", "j.salary_max", "j.date_post"]);
});

for (const [skillsQuery, skillIds] of [
  ["skills=8", ["8"]],
  ["skills=8%2C12", ["8", "12"]],
  ["skills=8&skills=12", ["8", "12"]],
  ["skills=", []],
]) {
  test(`Public job search binds skills before the title for ${skillsQuery}`, async (context) => {
    const query = context.mock.method(db, "query", async (sql, params) => {
      const skillClause = sql.match(/WHERE js\.skill_id IN \(([^)]+)\)/)?.[1];
      assert.equal(skillClause, skillIds.length ? skillIds.map(() => "?").join(", ") : undefined);
      if (skillIds.length) assert.match(sql, /SELECT DISTINCT js\.job_id FROM job_require_skill js/);
      assert.match(sql, /j\.title LIKE \? AND j\.date_expi >= NOW\(\)/);
      assert.deepEqual(params, [...skillIds, "%Kỹ sư%", 10, 0]);
      return [[]];
    });

    await request(app).get(`/api/guest/jobs?${skillsQuery}`).query({ title: "Kỹ sư" }).expect(200);
    assert.equal(query.mock.callCount(), 1);
  });
}

test("Public company search returns an empty page with the existing envelope", async (context) => {
  const query = context.mock.method(db, "query", async (sql, params) => {
    assert.match(sql, /c.company_name LIKE \?/);
    assert.deepEqual(params, ["%Không có%", 10, 0]);
    return [[]];
  });

  await request(app).get("/api/guest/companies").query({ title: "Không có" }).expect(200, {
    success: true,
    message: "Tìm kiếm bài đăng thành công",
    data: { companies: [], totalPages: 0 },
  });

  assert.equal(query.mock.callCount(), 1);
});

test("Public job detail records a view and returns the selected job", async (context) => {
  const job = {
    job_id: 42,
    title: "Kỹ sư phần mềm",
    job_skills: [{ skill_id: 8, skill_name: "JavaScript" }],
    languages: [],
    certification: [],
  };
  const operations = [];
  const connection = {
    async beginTransaction() {
      operations.push("begin");
    },
    async query(sql, params) {
      assert.equal(sql, "UPDATE job SET views = views + 1 WHERE job_id = ?");
      assert.deepEqual(params, ["42"]);
      operations.push("update");
      return [{ affectedRows: 1 }];
    },
    async commit() {
      operations.push("commit");
    },
    rollback: unexpectedDbCall,
    release() {
      operations.push("release");
    },
  };
  const getConnection = context.mock.method(db, "getConnection", async () => connection);
  const query = context.mock.method(db, "query", async (sql, params) => {
    assert.match(sql, /select \* from job where status_ = 1 and job_id\s*=\s*\?/i);
    assert.deepEqual(params, ["42"]);
    operations.push("select");
    return [[job]];
  });

  await request(app).get("/api/guest/job-detail").query({ job_id: 42 }).expect(200, {
    success: true,
    message: "Lấy chi tiết bài đăng thành công",
    data: job,
  });

  assert.equal(getConnection.mock.callCount(), 1);
  assert.equal(query.mock.callCount(), 1);
  assert.deepEqual(operations, ["begin", "update", "select", "commit", "release"]);
});

test("Public job detail requires a job ID before contacting the database", async () => {
  await request(app).get("/api/guest/job-detail").expect(400, {
    success: false,
    message: "Thiếu ID bài đăng",
  });
});
