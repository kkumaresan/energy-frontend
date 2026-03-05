import { useQuery } from "@tanstack/react-query";
import { listMachines } from "../../api/machines.ts";
import { getAlertSummary } from "../../api/alerts.ts";
import { GrafanaEmbed } from "./GrafanaEmbed.tsx";
import { useAuthStore } from "../../store/authStore.ts";

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    running: "bg-green-100 text-green-800",
    idle: "bg-yellow-100 text-yellow-800",
    off: "bg-gray-100 text-gray-600",
    fault: "bg-red-100 text-red-800",
    unknown: "bg-gray-100 text-gray-500",
  };
  return (
    <span
      className={`px-2 py-0.5 rounded-full text-xs font-medium ${colors[status] ?? colors.unknown}`}
    >
      {status}
    </span>
  );
}

export function DashboardPage() {
  const user = useAuthStore((s) => s.user);

  const { data: machines = [] } = useQuery({
    queryKey: ["machines"],
    queryFn: listMachines,
    refetchInterval: 10000,
  });

  const { data: alertSummary } = useQuery({
    queryKey: ["alert-summary"],
    queryFn: getAlertSummary,
    refetchInterval: 30000,
  });

  const totalPower = machines.reduce((s, m) => s + m.current_power_kw, 0);
  const runningCount = machines.filter((m) => m.current_status === "running").length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-0.5">
          Welcome back, {user?.username}. Here's the live plant overview.
        </p>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Power" value={`${totalPower.toFixed(1)} kW`} icon="⚡" />
        <StatCard label="Running Machines" value={`${runningCount} / ${machines.length}`} icon="🔧" />
        <StatCard
          label="Active Alerts"
          value={String(alertSummary?.active_count ?? "—")}
          icon="🔔"
          highlight={(alertSummary?.active_count ?? 0) > 0}
        />
        <StatCard label="Machines Online" value={String(machines.length)} icon="📡" />
      </div>

      {/* Live machine table */}
      <div className="bg-white rounded-xl border border-gray-200">
        <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-gray-700">Live Machine Status</h2>
          <span className="text-xs text-gray-400">Refreshes every 10s</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                {["Machine", "Type", "Power (kW)", "Status", "Last Seen"].map((h) => (
                  <th key={h} className="px-4 py-2.5 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {machines.map((m) => (
                <tr key={m.machine_id} className="hover:bg-gray-50">
                  <td className="px-4 py-2.5 font-medium text-gray-900">{m.machine_id}</td>
                  <td className="px-4 py-2.5 text-gray-500 capitalize">{m.machine_type}</td>
                  <td className="px-4 py-2.5 font-mono">{m.current_power_kw.toFixed(2)}</td>
                  <td className="px-4 py-2.5"><StatusBadge status={m.current_status} /></td>
                  <td className="px-4 py-2.5 text-gray-400 text-xs">
                    {new Date(m.last_seen).toLocaleTimeString()}
                  </td>
                </tr>
              ))}
              {machines.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-gray-400 text-sm">
                    No machine data yet. Ensure the data collector is running.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Grafana overview */}
      <GrafanaEmbed
        path="/d/factory-energy-monitor/factory-energy-monitor?orgId=1"
        title="Energy Overview (Grafana)"
        height="480px"
      />
    </div>
  );
}

function StatCard({
  label,
  value,
  icon,
  highlight,
}: {
  label: string;
  value: string;
  icon: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`bg-white rounded-xl border p-4 ${highlight ? "border-red-200 bg-red-50" : "border-gray-200"}`}
    >
      <div className="text-2xl mb-1">{icon}</div>
      <div className={`text-2xl font-bold ${highlight ? "text-red-700" : "text-gray-900"}`}>
        {value}
      </div>
      <div className="text-xs text-gray-500 mt-0.5">{label}</div>
    </div>
  );
}
