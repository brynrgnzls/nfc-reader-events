import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import URL from "@/enums/url.enum";

type QueryParams = Record<string, any>;

export type ServerEvent = {
  id: number;
  uuid: string;
  name: string;
  description?: string | null;
  with_pre_registration: boolean;
  max_participants?: number;
  is_public: boolean;
  venue?: string | null;
  date_from?: string | null;
  date_to?: string | null;
  pre_registration_start?: string | null;
  pre_registration_end?: string | null;
  scanning_start?: string | null;
  scanning_end?: string | null;
  created_at: string;
  updated_at: string;
  deleted_at?: string | null;
  created_by?: number;
  is_active: boolean;
  is_registration_active: boolean;
  is_scanning_active: boolean;
  scanning_status?: string | null;
  date_from_formal?: string | null;
  date_to_formal?: string | null;
  pre_registration_start_formal?: string | null;
  pre_registration_end_formal?: string | null;
  scanning_start_formal?: string | null;
  scanning_end_formal?: string | null;
};

export function useEvents() {
  const [events, setEvents] = useState<ServerEvent[]>([]);
  const [remoteEvents, setRemoteEvents] = useState<ServerEvent[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const axiosInstance = axios.create({
    baseURL: URL.SERVER_URL || "",
    withCredentials: true,
    headers: { "Content-Type": "application/json" },
  });

  const fetchEvents = useCallback(
    async (query?: QueryParams) => {
      setLoading(true);
      setError(null);
      try {
        const res = await axiosInstance.get("/events", { params: query });
        // expect array directly
        setEvents(res.data ?? []);
        return res.data;
      } catch (err: any) {
        setError(err?.message || "Failed to fetch events");
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [axiosInstance]
  );

  const createEvent = useCallback(
    async (payload: Partial<ServerEvent>) => {
      setLoading(true);
      setError(null);
      try {
        const res = await axiosInstance.post("/events", payload);
        if (res.data) setEvents((s) => [res.data, ...s]);
        return res.data;
      } catch (err: any) {
        setError(err?.message || "Failed to create event");
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [axiosInstance]
  );

  const deleteEvent = useCallback(
    async (uuid: string) => {
      setLoading(true);
      setError(null);
      try {
        await axiosInstance.delete(`/events/${uuid}`);
        setEvents((s) => s.filter((e) => e.uuid !== uuid));
        return true;
      } catch (err: any) {
        setError(err?.message || "Failed to delete event");
        return false;
      } finally {
        setLoading(false);
      }
    },
    [axiosInstance]
  );

  const getEvent = useCallback(
    async (uuid: string) => {
      setLoading(true);
      setError(null);
      try {
        const res = await axiosInstance.get(`/events/${uuid}`);
        return res.data;
      } catch (err: any) {
        setError(err?.message || "Failed to get event");
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [axiosInstance]
  );

  const fetchRemoteEvents = useCallback(
    async (query?: QueryParams) => {
      setLoading(true);
      setError(null);
      try {
        const res = await axiosInstance.get("/events/remote", {
          params: query,
        });
        // expect array directly
        setRemoteEvents(res.data ?? []);
        return true;
      } catch (err: any) {
        setError(err?.message || "Failed to fetch events");
        return false;
      } finally {
        setLoading(false);
      }
    },
    [axiosInstance]
  );

  useEffect(() => {
    void fetchEvents();
  }, []);

  return {
    events,
    loading,
    error,
    remoteEvents,
    deleteEvent,
    fetchEvents,
    createEvent,
    getEvent,
    setEvents,
    fetchRemoteEvents,
  } as const;
}

export default useEvents;
