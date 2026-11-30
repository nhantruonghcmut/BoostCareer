import { fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import domain from "../config/domain";
import { logout } from "./AuthSlice";

export const baseQuery = fetchBaseQuery({ baseUrl: domain });

const queryWithCookies = fetchBaseQuery({
  baseUrl: domain,
  credentials: "include",
});

export async function baseQueryWithAuth(args, api, extraOptions) {
  const result = await queryWithCookies(args, api, extraOptions);
  if (api.signal.aborted || result.error?.status !== 401) return result;

  const { errorCode, forceLogout } = result.error.data ?? {};
  if (errorCode === "TOKEN_EXPIRED") {
    const refreshResult = await queryWithCookies({ url: "/api/auth/refresh", method: "POST" }, api, extraOptions);
    if (api.signal.aborted) return result;
    if (refreshResult.data) return queryWithCookies(args, api, extraOptions);
    await api.dispatch(logout());
  } else if (errorCode === "TOKEN_MISSING" || errorCode === "AUTH_REQUIRED" || forceLogout === true) {
    await api.dispatch(logout());
  }

  return result;
}
