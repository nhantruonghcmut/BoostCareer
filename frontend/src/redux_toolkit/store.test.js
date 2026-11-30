import store, { persistor } from "./store";
import { forceLogout, loginUser, logout } from "./AuthSlice";
import { categoryApi } from "./CategoryApi";
import { employerApi } from "./employerApi";
import { guestApi } from "./guestApi";
import { jobseekerApi } from "./jobseekerApi";

jest.mock("axios", () => ({}));
jest.mock("@standard-schema/utils", () => ({ SchemaError: Error }));
jest.mock("redux-persist/lib/storage", () => ({
  getItem: async () => null,
  setItem: async () => undefined,
  removeItem: async () => undefined,
}));

const jobseeker = { id: 31, role: 3 };
const otherJobseeker = { id: 32, role: 3 };
const login = (user) => store.dispatch(loginUser.fulfilled({ data: { user } }, "synthetic-login"));
const guestQuery = guestApi.endpoints.getJobSearch.select(undefined);
const savedJobsQuery = jobseekerApi.endpoints.getJobsaving.select(undefined);
const employerJobsQuery = employerApi.endpoints.getJobByUser.select(undefined);
const levelsQuery = categoryApi.endpoints.getLevels.select(undefined);

beforeAll(async () => {
  if (persistor.getState().bootstrapped) return;
  await new Promise((resolve) => {
    const unsubscribe = persistor.subscribe(() => {
      if (persistor.getState().bootstrapped) {
        unsubscribe();
        resolve();
      }
    });
  });
});

afterAll(async () => {
  persistor.pause();
  await persistor.flush();
  for (const api of [categoryApi, guestApi, jobseekerApi, employerApi]) {
    store.dispatch(api.util.resetApiState());
  }
});

async function populateCaches() {
  await Promise.all([
    store.dispatch(jobseekerApi.util.upsertQueryData("getJobsaving", undefined, { data: { jobs: [{ job_id: 42 }] } })),
    store.dispatch(employerApi.util.upsertQueryData("getJobByUser", undefined, { data: [{ job_id: 43 }] })),
    store.dispatch(guestApi.util.upsertQueryData("getJobSearch", undefined, { data: { jobs: [{ job_id: 44 }] } })),
    store.dispatch(categoryApi.util.upsertQueryData("getLevels", undefined, { data: [{ level_id: 1 }] })),
  ]);
}

function expectPrivateCachesCleared() {
  expect(savedJobsQuery(store.getState()).isUninitialized).toBe(true);
  expect(employerJobsQuery(store.getState()).isUninitialized).toBe(true);
  expect(guestQuery(store.getState()).data).toEqual({ jobs: [{ job_id: 44 }] });
  expect(levelsQuery(store.getState()).data).toEqual([{ level_id: 1 }]);
}

test("changing accounts clears both private query caches and keeps public data", async () => {
  login(jobseeker);
  await populateCaches();
  login({ ...jobseeker, username: "updated-name" });
  expect(savedJobsQuery(store.getState()).data).toEqual([{ job_id: 42 }]);
  expect(employerJobsQuery(store.getState()).data).toEqual([{ job_id: 43 }]);

  login(otherJobseeker);
  expectPrivateCachesCleared();
});

test.each([
  ["normal logout", () => logout.fulfilled({}, "synthetic-logout")],
  ["forced logout", forceLogout],
])("%s clears private caches", async (_label, logoutAction) => {
  login(jobseeker);
  await populateCaches();

  store.dispatch(logoutAction());
  expectPrivateCachesCleared();
});

test("a pending private result is aborted before another account loads the same query", async () => {
  const originalFetch = global.fetch;
  let finishOldRequest;
  let startOldRequest;
  const oldRequestStarted = new Promise((resolve) => { startOldRequest = resolve; });
  const savedJobsResponse = (jobId) => new Response(JSON.stringify({
    data: { jobs: [{ job_id: jobId }] },
  }), { headers: { "Content-Type": "application/json" } });
  global.fetch = jest.fn()
    .mockImplementationOnce((request) => new Promise((resolve) => {
      finishOldRequest = resolve;
      startOldRequest(request);
    }))
    .mockResolvedValueOnce(savedJobsResponse(99));
  try {
    login(jobseeker);
    const oldQuery = store.dispatch(jobseekerApi.endpoints.getJobsaving.initiate());
    const oldRequest = await oldRequestStarted;

    login(otherJobseeker);
    const freshQuery = store.dispatch(jobseekerApi.endpoints.getJobsaving.initiate());
    expect(oldRequest.signal.aborted).toBe(true);
    expect(await freshQuery.unwrap()).toEqual([{ job_id: 99 }]);
    finishOldRequest(savedJobsResponse(42));
    await oldQuery;
    expect(savedJobsQuery(store.getState()).data).toEqual([{ job_id: 99 }]);
  } finally {
    finishOldRequest?.(savedJobsResponse(42));
    global.fetch = originalFetch;
  }
});
