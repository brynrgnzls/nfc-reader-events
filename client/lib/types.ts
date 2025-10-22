export interface Api {
  id: string;
  name: string;
  url: string;
  description: string;
  startDate?: string;
  endDate?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Event {
  uuid: string;
  name: string;
  description?: string | null;
  venue?: string | null;
  date_from?: string | null;
}

export interface Log {
  id: string;
  type: "info" | "warning" | "error";
  message: string;
  timestamp: string;
}
