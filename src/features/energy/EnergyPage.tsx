import { useQuery } from "@tanstack/react-query";
import { api } from "../../api/client.ts";
import { GrafanaEmbed } from "../dashboard/GrafanaEmbed.tsx";

async function fetchEnergySummary() {
  const [cost, idle] = await Promise.all([
    api.get("/api/v1/energy/cost"),
    api.get("/api/v1/energy/idle"),
  ]);
  return {
    cost: cost.data.data,
    idle: idle.data.data,
  };
}

export function EnergyPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["energy-summary"],
    queryFn: fetchEnergySummary,
    refetchInterval: 60000,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Energy Analytics</h1>
        <p className="text-gray-500 text-sm mt-0.5">Consumption trends, cost estimates, and idle detection</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">💰 Cost Summary</h3>
          {isLoading ? (
            <p className="text-gray-400 text-sm">Loading...</p>
          ) : (
            <pre className="text-xs bg-gray-50 rounded p-3 overflow-auto max-h-48">
              {JSON.stringify(data?.cost, null, 2)}
            </pre>
          )}
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">😴 Idle Machines</h3>
          {isLoading ? (
            <p className="text-gray-400 text-sm">Loading...</p>
          ) : (
            <pre className="text-xs bg-gray-50 rounded p-3 overflow-auto max-h-48">
              {JSON.stringify(data?.idle, null, 2)}
            </pre>
          )}
        </div>
      </div>

      {/* Grafana energy panels */}
      <GrafanaEmbed
        path="/d/energy-analytics-cost/energy-analytics-cost?orgId=1"
        title="Energy Analytics & Cost (Grafana)"
        height="600px"
      />
    </div>
  );
}
