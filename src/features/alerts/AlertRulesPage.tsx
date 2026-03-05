import { useQuery } from "@tanstack/react-query";
import { getAlertRules } from "../../api/alerts.ts";

export function AlertRulesPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["alert-rules"],
    queryFn: getAlertRules,
  });

  const rules = data?.rules ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Alert Rules</h1>
        <p className="text-gray-500 text-sm mt-0.5">
          Configured alert conditions. Override thresholds per device on the{" "}
          <a href="/devices" className="text-blue-600 hover:underline">
            Devices
          </a>{" "}
          page.
        </p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200">
        {isLoading ? (
          <div className="p-8 text-center text-gray-400 text-sm">Loading rules...</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                {["Rule", "Condition", "Threshold", "Duration", "Severity", "Channels"].map((h) => (
                  <th
                    key={h}
                    className="px-4 py-2.5 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {rules.map((r: Record<string, unknown>, i: number) => (
                <tr key={i} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">{String(r.name ?? "")}</td>
                  <td className="px-4 py-3 text-gray-500">{String(r.condition ?? "")}</td>
                  <td className="px-4 py-3 font-mono">{String(r.threshold ?? "")}</td>
                  <td className="px-4 py-3 text-gray-500">{String(r.duration_seconds ?? r.duration ?? "—")}s</td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        r.severity === "critical"
                          ? "bg-red-100 text-red-800"
                          : r.severity === "warning"
                          ? "bg-yellow-100 text-yellow-800"
                          : "bg-blue-100 text-blue-800"
                      }`}
                    >
                      {String(r.severity ?? "")}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-500 text-xs">
                    {Array.isArray(r.channels) ? (r.channels as string[]).join(", ") : "—"}
                  </td>
                </tr>
              ))}
              {rules.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-gray-400 text-sm">
                    No rules configured.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
