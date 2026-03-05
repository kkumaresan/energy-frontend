import { api } from "./client.ts";
import type { User } from "../types/index.ts";

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export async function login(
  username: string,
  password: string
): Promise<LoginResponse> {
  const { data } = await api.post<{ status: string; data: LoginResponse }>(
    "/auth/login",
    { username, password }
  );
  return data.data!;
}

export async function getMe(): Promise<User> {
  const { data } = await api.get<{ status: string; data: { user: User } }>(
    "/auth/me"
  );
  return data.data!.user;
}

export async function listUsers(): Promise<User[]> {
  const { data } = await api.get<{
    status: string;
    data: { users: User[] };
  }>("/api/v1/admin/users");
  return data.data!.users;
}

export async function createUser(payload: {
  username: string;
  email: string;
  password: string;
  role: string;
}): Promise<User> {
  const { data } = await api.post<{ status: string; data: { user: User } }>(
    "/api/v1/admin/users",
    payload
  );
  return data.data!.user;
}

export async function updateUserRole(id: number, role: string): Promise<void> {
  await api.patch(`/api/v1/admin/users/${id}/role`, { role });
}

export async function deleteUser(id: number): Promise<void> {
  await api.delete(`/api/v1/admin/users/${id}`);
}
