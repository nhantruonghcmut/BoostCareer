import { logout } from "./AuthSlice";
import { baseQueryWithAuth } from "./baseQueryWithAuth";

jest.mock("./AuthSlice", () => ({ logout: jest.fn(() => ({ type: "test/logout" })) }));
jest.mock("@standard-schema/utils", () => ({ SchemaError: Error }));

const request = { url: "/api/jobseeker/job-saving", method: "POST", body: { job_id: 42 } };
const expired = { errorCode: "TOKEN_EXPIRED", message: "Access token đã hết hạn" };
const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { "Content-Type": "application/json" },
});
const createApiContext = () => ({
  dispatch: jest.fn(),
  getState: () => ({}),
  signal: new AbortController().signal,
});

const originalFetch = global.fetch;
beforeEach(() => {
  logout.mockReturnValue({ type: "test/logout" });
});
afterEach(() => {
  global.fetch = originalFetch;
  jest.clearAllMocks();
});

test("expired access refreshes with a POST and replays the authenticated request once", async () => {
  global.fetch = jest.fn()
    .mockResolvedValueOnce(json(expired, 401))
    .mockResolvedValueOnce(json({ success: true }))
    .mockResolvedValueOnce(json({ success: true, data: { saved: true } }));
  const api = createApiContext();

  const result = await baseQueryWithAuth(request, api, {});

  const requests = global.fetch.mock.calls.map(([received]) => received);
  expect(requests.map((received) => [new URL(received.url).pathname, received.method, received.credentials])).toEqual([
    [request.url, "POST", "include"],
    ["/api/auth/refresh", "POST", "include"],
    [request.url, "POST", "include"],
  ]);
  expect(await requests[0].json()).toEqual(request.body);
  expect(await requests[2].json()).toEqual(request.body);
  expect(result.data).toEqual({ success: true, data: { saved: true } });
  expect(api.dispatch).not.toHaveBeenCalled();
});

test("a failed refresh dispatches logout and returns the original error", async () => {
  global.fetch = jest.fn()
    .mockResolvedValueOnce(json(expired, 401))
    .mockResolvedValueOnce(json({ success: false }, 401));
  const api = createApiContext();

  const result = await baseQueryWithAuth(request, api, {});

  expect(global.fetch).toHaveBeenCalledTimes(2);
  expect(logout).toHaveBeenCalledTimes(1);
  expect(api.dispatch).toHaveBeenCalledWith({ type: "test/logout" });
  expect(result.error).toEqual({ status: 401, data: expired });
});

test("an old request aborted during refresh cannot replay or log out another account", async () => {
  const controller = new AbortController();
  global.fetch = jest.fn()
    .mockResolvedValueOnce(json(expired, 401))
    .mockImplementationOnce(async () => {
      controller.abort();
      return json({ success: true });
    });
  const api = { ...createApiContext(), signal: controller.signal };

  const result = await baseQueryWithAuth(request, api, {});

  expect(global.fetch).toHaveBeenCalledTimes(2);
  expect(api.dispatch).not.toHaveBeenCalled();
  expect(result.error).toEqual({ status: 401, data: expired });
});
