import { useQuery } from "@tanstack/react-query";
import { api } from "../../api/client.ts";

async function fetchMLData() {
  const [anomalies, efficiency] = await Promise.all([
    api.get("/api/v1/ml/anomalies"),
    api.get("/api/v1/ml/efficiency"),
  ]);
  return {
    anomalies: anomalies.data.data,
    efficiency: efficiency.data.data,
  };
}

function SeverityBadge({ score }: { score: number }) {
  const pct = Math.round(score * 100);
  const color =
    pct >= 70 ? "bg-green-100 text-green-800" : pct >= 40 ? "bg-yellow-100 text-yellow-800" : "bg-red-100 text-red-700";
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${color}`}>{pct}%</span>
  );
}

export function MLInsightsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["ml-data"],
    queryFn: fetchMLData,
    refetchInterval: 120000,
  });

  const anomalies = data?.anomalies?.anomalies ?? [];
  const efficiency = data?.efficiency?.efficiency ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">ML Insights</h1>
        <p className="text-gray-500 text-sm mt-0.5">Anomaly detection, efficiency scoring, and energy forecasting</p>
      </div>

      {/* Efficiency table */}
      <div className="bg-white rounded-xl border border-gray-200">
        <div className="px-4 py-3 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-gray-700">⚙️ Machine Efficiency Scores</h2>
        </div>
        {isLoading ? (
          <div className="p-8 text-center text-gray-400 text-sm">Loading...</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                {["Machine", "Efficiency Score", "Mean Power (kW)", "Rated Power (kW)"].map((h) => (
                  <th key={h} className="px-4 py-2.5 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {efficiency.map((e: Record<string, unknown>, i: number) => (
                <tr key={i} className="hover:bg-gray-50">
                  <td className="px-4 py-2.5 font-medium text-gray-900">{String(e.machine_id)}</td>
                  <td className="px-4 py-2.5">
                    <SeverityBadge score={Number(e.efficiency_score ?? 0)} />
                  </td>
                  <td className="px-4 py-2.5 font-mono">{Number(e.mean_power_kw ?? 0).toFixed(2)}</td>
                  <td className="px-4 py-2.5 font-mono">{String(e.rated_power_kw ?? "—")}</td>
                </tr>
              ))}
              {efficiency.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-gray-400 text-sm">
                    No efficiency data. Train models first via POST /api/v1/ml/train.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* Anomaly list */}
      <div className="bg-white rounded-xl border border-gray-200">
        <div className="px-4 py-3 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-gray-700">🚨 Recent Anomalies</h2>
        </div>
        {isLoading ? (
          <div className="p-8 text-center text-gray-400 text-sm">Loading...</div>
        ) : anomalies.length === 0 ? (
          <div className="p-8 text-center text-gray-400 text-sm">No anomalies detected.</div>
        ) : (
          <div className="divide-y divide-gray-100">
            {anomalies.slice(0, 20).map((a: Record<string, unknown>, i: number) => (
              <div key={i} className="px-4 py-3 flex items-start justify-between gap-4">
                <div>
                  <span className="font-medium text-gray-900 text-sm">{String(a.machine_id)}</span>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Score: {Number(a.anomaly_score ?? 0).toFixed(4)} ·{" "}
                    {a.timestamp ? new Date(String(a.timestamp)).toLocaleString() : ""}
                  </p>
                </div>
                <span className="px-2 py-0.5 bg-red-100 text-red-700 rounded-full text-xs font-medium shrink-0">
                  Anomaly
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
