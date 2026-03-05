import { useQuery } from "@tanstack/react-query";
import { api } from "../../api/client.ts";

async function fetchSuggestions() {
  const { data } = await api.get("/api/v1/optimization/suggestions");
  return data.data;
}

const PRIORITY_COLORS: Record<string, string> = {
  high: "bg-red-100 text-red-800",
  medium: "bg-yellow-100 text-yellow-800",
  low: "bg-green-100 text-green-800",
};

export function OptimizationPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["optimization"],
    queryFn: fetchSuggestions,
    refetchInterval: 300000,
  });

  const suggestions = data?.suggestions ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Optimization</h1>
        <p className="text-gray-500 text-sm mt-0.5">AI-driven recommendations to reduce energy costs</p>
      </div>

      {isLoading ? (
        <div className="text-gray-400 text-sm p-8 text-center">Loading recommendations...</div>
      ) : suggestions.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-400 text-sm">
          No optimization recommendations at this time.
        </div>
      ) : (
        <div className="space-y-4">
          {suggestions.map((s: Record<string, unknown>, i: number) => (
            <div key={i} className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-gray-900 text-sm">
                      {String(s.machine_id ?? s.type ?? "Recommendation")}
                    </span>
                    {!!s.priority && (
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                          PRIORITY_COLORS[String(s.priority)] ?? "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {String(s.priority)}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600">{String(s.recommendation ?? s.message ?? "")}</p>
                  {s.potential_savings_kwh != null && (
                    <p className="text-xs text-green-700 mt-1 font-medium">
                      💰 Potential saving: {Number(s.potential_savings_kwh).toFixed(1)} kWh
                    </p>
                  )}
                </div>
                <div className="text-2xl shrink-0">💡</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
