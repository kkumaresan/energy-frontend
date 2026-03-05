import { api } from "./client.ts";
import type { Device, DeviceHealth } from "../types/index.ts";

export async function listDevices(): Promise<Device[]> {
  const { data } = await api.get<{ status: string; data: { devices: Device[] } }>(
    "/api/v1/devices"
  );
  return data.data!.devices;
}

export async function getDevice(id: string): Promise<Device> {
  const { data } = await api.get<{ status: string; data: { device: Device } }>(
    `/api/v1/devices/${id}`
  );
  return data.data!.device;
}

export async function createDevice(
  payload: Pick<Device, "machine_id" | "factory_id" | "machine_type" | "rated_power_kw" | "collection_mode">
): Promise<Device> {
  const { data } = await api.post<{ status: string; data: { device: Device } }>(
    "/api/v1/devices",
    payload
  );
  return data.data!.device;
}

export async function updateDevice(
  id: string,
  payload: Partial<Pick<Device, "factory_id" | "machine_type" | "rated_power_kw" | "collection_mode">>
): Promise<Device> {
  const { data } = await api.patch<{ status: string; data: { device: Device } }>(
    `/api/v1/devices/${id}`,
    payload
  );
  return data.data!.device;
}

export async function deleteDevice(id: string): Promise<void> {
  await api.delete(`/api/v1/devices/${id}`);
}

export async function getDeviceHealth(id: string): Promise<DeviceHealth> {
  const { data } = await api.get<{ status: string; data: { health: DeviceHealth } }>(
    `/api/v1/devices/${id}/health`
  );
  return data.data!.health;
}

export async function updateDeviceThresholds(
  id: string,
  thresholds: Record<string, unknown>
): Promise<Device> {
  const { data } = await api.patch<{ status: string; data: { device: Device } }>(
    `/api/v1/devices/${id}/thresholds`,
    thresholds
  );
  return data.data!.device;
}
