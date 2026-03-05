export type Role = "admin" | "plant_manager" | "operator" | "viewer";

export interface User {
  id: number;
  username: string;
  email: string;
  role: Role;
  created_at: string;
}

export interface Device {
  machine_id: string;
  factory_id: string;
  machine_type: string;
  rated_power_kw: number;
  collection_mode: "simulator" | "modbus" | "opc-ua";
  alert_overrides: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface DeviceHealth {
  machine_id: string;
  lastSeen: string | null;
  isOnline: boolean;
  gapMinutes: number | null;
}

export interface MachineInfo {
  machine_id: string;
  machine_type: string;
  last_seen: string;
  current_power_kw: number;
  current_status: string;
}

export interface Alert {
  rule_name: string;
  machine_id: string;
  severity: "info" | "warning" | "critical";
  message: string;
  value: number;
  threshold: number;
  triggered_at: string;
}

export interface ApiResponse<T> {
  status: "success" | "error";
  data?: T;
  error?: { code: string; message: string };
}
