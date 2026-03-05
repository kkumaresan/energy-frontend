import { api } from "./client.ts";
import type { MachineInfo } from "../types/index.ts";

export async function listMachines(): Promise<MachineInfo[]> {
  const { data } = await api.get<{ status: string; data: { machines: MachineInfo[] } }>(
    "/api/v1/machines"
  );
  return data.data!.machines;
}

export async function getMachine(id: string): Promise<MachineInfo> {
  const { data } = await api.get<{ status: string; data: { machine: MachineInfo } }>(
    `/api/v1/machines/${id}`
  );
  return data.data!.machine;
}

export async function getMachineEnergy(id: string, start = "-1h") {
  const { data } = await api.get(`/api/v1/machines/${id}/energy`, {
    params: { start },
  });
  return data.data;
}
