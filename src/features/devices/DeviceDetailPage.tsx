import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getDevice, getDeviceHealth } from "../../api/devices.ts";
import { usePermission } from "../../hooks/usePermission.ts";
import { GrafanaEmbed } from "../dashboard/GrafanaEmbed.tsx";

export function DeviceDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { hasRole } = usePermission();

  const { data: device, isLoading } = useQuery({
    queryKey: ["device", id],
    queryFn: () => getDevice(id!),
    enabled: !!id,
  });

  const { data: health } = useQuery({
    queryKey: ["device-health", id],
    queryFn: () => getDeviceHealth(id!),
    enabled: !!id,
    refetchInterval: 15000,
  });

  if (isLoading) {
    return <div className="text-gray-400 p-8">Loading device...</div>;
  }

  if (!device) {
    return (
      <div className="p-8 text-center">
        <p className="text-gray-500">Device not found.</p>
        <Link to="/devices" className="text-blue-600 text-sm hover:underline mt-2 inline-block">
          ← Back to Devices
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm text-gray-400 mb-1">
            <Link to="/devices" className="hover:text-blue-600">Devices</Link>
            {" / "}
            <span>{device.machine_id}</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">{device.machine_id}</h1>
          <p className="text-gray-500 text-sm capitalize">{device.machine_type} · {device.factory_id}</p>
        </div>
        {hasRole("plant_manager") && (
          <Link
            to={`/devices/${device.machine_id}/edit`}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
          >
            Edit Device
          </Link>
        )}
      </div>

      {/* Config + Health */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-3">
          <h2 className="text-sm font-semibold text-gray-700">Configuration</h2>
          <dl className="space-y-2 text-sm">
            <Row label="Machine ID" value={device.machine_id} />
            <Row label="Type" value={device.machine_type} />
            <Row label="Factory" value={device.factory_id} />
            <Row label="Rated Power" value={`${device.rated_power_kw} kW`} />
            <Row label="Collection Mode" value={device.collection_mode} />
          </dl>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-3">
          <h2 className="text-sm font-semibold text-gray-700">Health</h2>
          {health ? (
            <dl className="space-y-2 text-sm">
              <Row
                label="Status"
                value={
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                      health.isOnline ? "bg-green-100 text-green-800" : "bg-red-100 text-red-700"
                    }`}
                  >
                    {health.isOnline ? "Online" : "Offline"}
                  </span>
                }
              />
              <Row
                label="Last Seen"
                value={health.lastSeen ? new Date(health.lastSeen).toLocaleString() : "Never"}
              />
              <Row
                label="Data Gap"
                value={health.gapMinutes != null ? `${health.gapMinutes} min` : "—"}
              />
            </dl>
          ) : (
            <p className="text-gray-400 text-sm">Loading health data...</p>
          )}
        </div>
      </div>

      {/* Alert overrides */}
      {Object.keys(device.alert_overrides).length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <h2 className="text-sm font-semibold text-gray-700 mb-3">Alert Threshold Overrides</h2>
          <pre className="text-xs bg-gray-50 rounded p-3 overflow-x-auto">
            {JSON.stringify(device.alert_overrides, null, 2)}
          </pre>
        </div>
      )}

      {/* Grafana panel */}
      <GrafanaEmbed
        path={`/d/factory-energy-monitor/factory-energy-monitor?orgId=1&var-machine_id=${device.machine_id}`}
        title={`${device.machine_id} — Energy Panel`}
        height="420px"
      />
    </div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-gray-500">{label}</dt>
      <dd className="text-gray-900 font-medium text-right">{value}</dd>
    </div>
  );
}
