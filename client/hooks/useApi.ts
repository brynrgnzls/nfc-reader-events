import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import URL from "@/enums/url.enum";
import type { Api } from "@/lib/types";

type QueryParams = Record<string, any>;

export function useApi() {
  const [apis, setApis] = useState<Api[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const axiosInstance = axios.create({
    baseURL: URL.SERVER_URL || "",
    withCredentials: true,
    headers: { "Content-Type": "application/json" },
  });

  const fetchApis = useCallback(
    async (query?: QueryParams) => {
      setLoading(true);
      setError(null);
      try {
        const res = await axiosInstance.get("/apis", { params: query });
        setApis(res.data.payload ?? []);
        return res.data.payload;
      } catch (err: any) {
        setError(err?.message || "Failed to fetch APIs");
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [axiosInstance]
  );

  const createApi = useCallback(
    async (payload: Partial<Api>) => {
      setLoading(true);
      setError(null);
      try {
        const res = await axiosInstance.post("/apis", payload);
        // optimistic update if server returns new item
        if (res.data) setApis((s) => [...s, res.data]);
        return res.data;
      } catch (err: any) {
        setError(err?.message || "Failed to create API");
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [axiosInstance]
  );

  const deleteApi = useCallback(
    async (id: string) => {
      setLoading(true);
      setError(null);
      try {
        await axiosInstance.delete(`/apis/${id}`);
        setApis((s) => s.filter((a) => a.id !== id));
        return true;
      } catch (err: any) {
        setError(err?.message || "Failed to delete API");
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [axiosInstance]
  );

  const updateLocalApi = useCallback((id: string, data: Partial<Api>) => {
    setApis((s) => s.map((a) => (a.id === id ? { ...a, ...data } : a)));
  }, []);

  const updateApi = useCallback(
    async (id: string, payload: Partial<Api>) => {
      setLoading(true);
      setError(null);
      try {
        const res = await axiosInstance.patch(`/apis/${id}`, payload);
        // merge returned data if any
        if (res.data) {
          setApis((s) =>
            s.map((a) => (a.id === id ? { ...a, ...res.data } : a))
          );
          return res.data;
        }
        // otherwise optimistic update
        updateLocalApi(id, payload);
        return payload;
      } catch (err: any) {
        setError(err?.message || "Failed to update API");
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [axiosInstance, updateLocalApi]
  );

  useEffect(() => {
    void fetchApis();
  }, []);

  return {
    apis,
    loading,
    error,
    fetchApis,
    createApi,
    deleteApi,
    updateApi,
    updateLocalApi,
    setApis,
  } as const;
}

export default useApi;
