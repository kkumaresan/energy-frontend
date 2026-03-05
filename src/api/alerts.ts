import { api } from "./client.ts";

export async function getActiveAlerts() {
  const { data } = await api.get("/api/v1/alerts");
  return data.data;
}

export async function getAlertHistory(limit = 50, severity?: string) {
  const { data } = await api.get("/api/v1/alerts/history", {
    params: { limit, severity },
  });
  return data.data;
}

export async function getAlertRules() {
  const { data } = await api.get("/api/v1/alerts/rules");
  return data.data;
}

export async function getAlertSummary() {
  const { data } = await api.get("/api/v1/alerts/summary");
  return data.data;
}
