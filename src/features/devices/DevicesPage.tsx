import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import { listDevices, deleteDevice, getDeviceHealth } from "../../api/devices.ts";
import { usePermission } from "../../hooks/usePermission.ts";
import { useState } from "react";
import type { Device } from "../../types/index.ts";

function HealthBadge({ machineId }: { machineId: string }) {
  const { data } = useQuery({
    queryKey: ["device-health", machineId],
    queryFn: () => getDeviceHealth(machineId),
    refetchInterval: 15000,
  });

  if (!data) return <span className="text-gray-400 text-xs">—</span>;

  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
        data.isOnline ? "bg-green-100 text-green-800" : "bg-red-100 text-red-700"
      }`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${data.isOnline ? "bg-green-500" : "bg-red-500"}`}
      />
      {data.isOnline ? "Online" : `Offline ${data.gapMinutes != null ? `(${data.gapMinutes}m ago)` : ""}`}
    </span>
  );
}

export function DevicesPage() {
  const { hasRole } = usePermission();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [confirm, setConfirm] = useState<Device | null>(null);

  const { data: devices = [], isLoading } = useQuery({
    queryKey: ["devices"],
    queryFn: listDevices,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteDevice(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["devices"] });
      setConfirm(null);
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Devices</h1>
          <p className="text-gray-500 text-sm mt-0.5">Registered factory machines</p>
        </div>
        {hasRole("plant_manager") && (
          <button
            onClick={() => navigate("/devices/new")}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
          >
            + Register Device
          </button>
        )}
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-gray-400 text-sm">Loading devices...</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                {["Machine ID", "Type", "Factory", "Rated Power", "Mode", "Health", "Actions"].map((h) => (
                  <th key={h} className="px-4 py-2.5 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {devices.map((d) => (
                <tr key={d.machine_id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-blue-600">
                    <Link to={`/devices/${d.machine_id}`}>{d.machine_id}</Link>
                  </td>
                  <td className="px-4 py-3 text-gray-500 capitalize">{d.machine_type}</td>
                  <td className="px-4 py-3 text-gray-500">{d.factory_id}</td>
                  <td className="px-4 py-3 font-mono">{d.rated_power_kw} kW</td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-0.5 bg-gray-100 text-gray-700 rounded text-xs">
                      {d.collection_mode}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <HealthBadge machineId={d.machine_id} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      {hasRole("plant_manager") && (
                        <button
                          onClick={() => navigate(`/devices/${d.machine_id}/edit`)}
                          className="text-xs text-blue-600 hover:underline"
                        >
                          Edit
                        </button>
                      )}
                      {hasRole("admin") && (
                        <button
                          onClick={() => setConfirm(d)}
                          className="text-xs text-red-500 hover:underline"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {devices.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-gray-400 text-sm">
                    No devices registered yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* Delete confirmation modal */}
      {confirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-sm w-full mx-4 shadow-xl">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Confirm Delete</h3>
            <p className="text-gray-500 text-sm mb-4">
              Remove <strong>{confirm.machine_id}</strong> from the platform? This cannot be undone.
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setConfirm(null)}
                className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900"
              >
                Cancel
              </button>
              <button
                onClick={() => deleteMutation.mutate(confirm.machine_id)}
                disabled={deleteMutation.isPending}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg"
              >
                {deleteMutation.isPending ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
