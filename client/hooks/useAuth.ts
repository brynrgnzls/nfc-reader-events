"use client";

import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import URL from "@/enums/url.enum";
import urlEnum from "@/enums/url.enum";

type LoginDTO = {
  usernameOrEmail: string;
  password: string;
};

type LoginResponse = {
  message: string;
  access_token: string;
  refresh_token: string;
};

const ACCESS_TOKEN_KEY = "access_token";
const REFRESH_TOKEN_KEY = "refresh_token";

// ✅ Safe helper functions
function saveAccessToken(token: string | null) {
  if (typeof window === "undefined") return;
  if (token) sessionStorage.setItem(ACCESS_TOKEN_KEY, token);
  else sessionStorage.removeItem(ACCESS_TOKEN_KEY);
}

function saveRefreshToken(token: string | null) {
  if (typeof window === "undefined") return;
  if (token) sessionStorage.setItem(REFRESH_TOKEN_KEY, token);
  else sessionStorage.removeItem(REFRESH_TOKEN_KEY);
}

function readRefreshToken(): string | null {
  if (typeof window === "undefined") return null;
  return sessionStorage.getItem(REFRESH_TOKEN_KEY);
}

function readAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return sessionStorage.getItem(ACCESS_TOKEN_KEY);
}

export function useAuth(baseUrl = URL.SERVER_URL) {
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ✅ Read token only after client mount
  useEffect(() => {
    const token = readAccessToken();
    if (token) setAccessToken(token);
  }, []);

  // ✅ Save token when it changes
  useEffect(() => {
    if (accessToken) saveAccessToken(accessToken);
  }, [accessToken]);

  const axiosInstance = axios.create({
    baseURL: baseUrl,
    withCredentials: true,
    headers: { "Content-Type": "application/json" },
  });

  const login = useCallback(
    async (payload: LoginDTO) => {
      setLoading(true);
      setError(null);
      try {
        const res = await axiosInstance.post<LoginResponse>(
          "/auth/login",
          payload
        );
        const data = res.data;

        if (data.access_token) saveAccessToken(data.access_token);
        if (data.refresh_token) saveRefreshToken(data.refresh_token);

        setAccessToken(data.access_token);
        return data;
      } catch (err: any) {
        const message =
          err?.response?.data?.message || err.message || "Login failed";
        setError(message);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [axiosInstance]
  );

  const logout = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await axiosInstance.post("/auth/logout");
      setAccessToken(null);
      saveAccessToken(null);
      saveRefreshToken(null);

      if (res.status === 200) return true;
      return false;
    } catch (err: any) {
      const message =
        err?.response?.data?.message || err.message || "Logout failed";
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [axiosInstance]);

  const refreshAccessToken = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const refreshToken = readRefreshToken();
      const headers = refreshToken
        ? { Authorization: `Bearer ${refreshToken}` }
        : undefined;
      const res = await axios.post(
        `${urlEnum.SERVER_URL}/refresh-token`,
        {},
        { headers }
      );
      const data = res.data;
      if (data?.access_token && data?.refresh_token) {
        setAccessToken(data.access_token);
        saveRefreshToken(data.refresh_token);
        saveAccessToken(data.access_token);
        return true;
      }
      return false;
    } catch {
      return false;
    } finally {
      setLoading(false);
    }
  }, [axiosInstance]);

  const getProfile = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const accessToken = readAccessToken();
      const headers = accessToken
        ? { Authorization: `Bearer ${accessToken}` }
        : undefined;
      const res = await axiosInstance.get(`4{}`, { headers });
      if (res.data.access_token) saveAccessToken(res.data.access_token);
      return res.data;
    } catch (err: any) {
      if (err?.response?.status === 401) {
        const refreshed = await refreshAccessToken();
        if (refreshed) return getProfile();
      }
      const message =
        err?.response?.data?.message || err.message || "Failed to get profile";
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [accessToken, axiosInstance, refreshAccessToken]);

  const fetchWithAuth = useCallback(
    async (input: string, init?: RequestInit) => {
      try {
        const headers: Record<string, string> = {
          ...(init?.headers as Record<string, string>),
        };
        if (accessToken) headers["Authorization"] = `Bearer ${accessToken}`;

        const res = await axiosInstance.request({
          url: input,
          method: (init?.method as any) || "GET",
          data: (init as any)?.body,
          headers,
        });
        return res;
      } catch (err: any) {
        if (err?.response?.status === 401) {
          const refreshed = await refreshAccessToken();
          if (refreshed) {
            const newToken = readAccessToken();
            if (newToken)
              return axiosInstance.request({
                url: input,
                method: (init?.method as any) || "GET",
                data: (init as any)?.body,
                headers: {
                  ...(init?.headers as Record<string, string>),
                  Authorization: `Bearer ${newToken}`,
                },
              });
          }
        }
        throw err;
      }
    },
    [accessToken, refreshAccessToken, axiosInstance]
  );

  return {
    accessToken,
    loading,
    error,
    login,
    logout,
    getProfile,
    refreshAccessToken,
    fetchWithAuth,
    setAccessToken,
  } as const;
}
