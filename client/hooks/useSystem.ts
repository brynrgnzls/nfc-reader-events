import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import URL from "@/enums/url.enum";

type PatchSystemDTO = {
  login_api?: string;
  events_list_api?: string;
};

type GetSystemResponse = {
  access_token?: string;
  refresh_token?: string;
  login_api?: string;
  events_list_api?: string;
};

export function useSystem() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [systemInfo, setSystemInfo] = useState<any>(null);

  const axiosInstance = axios.create({
    baseURL: URL.SERVER_URL || "",
    withCredentials: true,
    headers: { "Content-Type": "application/json" },
  });

  const upsertSystem = useCallback(async (payload: PatchSystemDTO) => {
    setLoading(true);
    setError(null);
    try {
      const res = await axiosInstance.post("/system", payload);
      return res.data;
    } catch (err: any) {
      const message =
        err?.response?.data?.message ||
        err.message ||
        "Failed to upsert system";
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const patchSystem = useCallback(async (payload: PatchSystemDTO) => {
    setLoading(true);
    setError(null);
    try {
      const res = await axiosInstance.patch("/system", payload);
      return res.data;
    } catch (err: any) {
      const message =
        err?.response?.data?.message || err.message || "Failed to patch system";
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const getSystem = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await axiosInstance.get<GetSystemResponse>("/system");

      if (res.status === 200) {
        setSystemInfo(res.data);
      }

      return res.data;
    } catch (err: any) {
      console.log(err);
      const message =
        err?.response?.data?.message || err.message || "Failed to get system";
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    getSystem();
  }, []);

  return {
    loading,
    error,
    upsertSystem,
    getSystem,
    patchSystem,
    systemInfo,
  } as const;
}
