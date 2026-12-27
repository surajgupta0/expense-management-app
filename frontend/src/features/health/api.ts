import { api } from "@/services/api";
import type { LivenessResponse, ReadinessResponse } from "./types";

export async function getLiveness(): Promise<LivenessResponse> {
  const response = await api.get<LivenessResponse>("/health");
  return response.data;
}

export async function getReadiness(): Promise<ReadinessResponse> {
  const response = await api.get<ReadinessResponse>("/health/ready", {
    validateStatus: (status) => status === 200 || status === 503,
  });
  return response.data;
}
