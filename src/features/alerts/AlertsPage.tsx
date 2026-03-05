import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { getActiveAlerts, getAlertHistory } from "../../api/alerts.ts";
import { usePermission } from "../../hooks/usePermission.ts";

const SEVERITY_COLORS: Record<string, string> = {
  critical: "bg-red-100 text-red-800",
  warning: "bg-yellow-100 text-yellow-800",
  info: "bg-blue-100 text-blue-800",
};

export function AlertsPage() {
  const { hasRole } = usePermission();

  const { data: active } = useQuery({
    queryKey: ["alerts-active"],
    queryFn: getActiveAlerts,
    refetchInterval: 30000,
  });

  const { data: history } = useQuery({
    queryKey: ["alerts-history"],
    queryFn: () => getAlertHistory(50),
    refetchInterval: 60000,
  });

  const activeAlerts = active?.active_alerts ?? [];
  const historyAlerts = history?.alerts ?? [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Alerts</h1>
          <p className="text-gray-500 text-sm mt-0.5">Active conditions and recent alert history</p>
        </div>
        {hasRole("plant_manager") && (
          <Link
            to="/alerts/rules"
            className="px-4 py-2 border border-gray-300 hover:border-gray-400 text-gray-700 text-sm font-medium rounded-lg transition-colors"
          >
            ⚙️ Alert Rules
          </Link>
        )}
      </div>

      {/* Active alerts */}
      <div className="bg-white rounded-xl border border-gray-200">
        <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-gray-700">
            🔴 Active Alerts
            {activeAlerts.length > 0 && (
              <span className="ml-2 px-1.5 py-0.5 bg-red-600 text-white text-xs rounded-full">
                {activeAlerts.length}
              </span>
            )}
          </h2>
        </div>
        {activeAlerts.length === 0 ? (
          <div className="p-8 text-center text-green-600 text-sm">✅ No active alerts</div>
        ) : (
          <div className="divide-y divide-gray-100">
            {activeAlerts.map((a: Record<string, unknown>, i: number) => (
              <AlertRow key={i} alert={a} />
            ))}
          </div>
        )}
      </div>

      {/* History */}
      <div className="bg-white rounded-xl border border-gray-200">
        <div className="px-4 py-3 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-gray-700">📋 Recent History</h2>
        </div>
        {historyAlerts.length === 0 ? (
          <div className="p-8 text-center text-gray-400 text-sm">No alert history.</div>
        ) : (
          <div className="divide-y divide-gray-100">
            {historyAlerts.map((a: Record<string, unknown>, i: number) => (
              <AlertRow key={i} alert={a} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function AlertRow({ alert: a }: { alert: Record<string, unknown> }) {
  return (
    <div className="px-4 py-3 flex items-start justify-between gap-4">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-medium text-gray-900 text-sm">{String(a.machine_id ?? "—")}</span>
          <span className="text-gray-400 text-xs">{String(a.rule_name ?? "")}</span>
          {!!a.severity && (
            <span
              className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                SEVERITY_COLORS[String(a.severity)] ?? "bg-gray-100 text-gray-700"
              }`}
            >
              {String(a.severity)}
            </span>
          )}
        </div>
        <p className="text-xs text-gray-500 mt-0.5 truncate">{String(a.message ?? "")}</p>
      </div>
      <div className="text-xs text-gray-400 shrink-0">
        {a.triggered_at ? new Date(String(a.triggered_at)).toLocaleString() : ""}
      </div>
    </div>
  );
}
