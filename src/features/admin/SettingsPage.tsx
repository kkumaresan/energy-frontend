export function SettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-500 text-sm mt-0.5">Platform and factory configuration</p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
        <Section title="Platform">
          <InfoRow label="API Gateway" value="http://localhost:8080" />
          <InfoRow label="InfluxDB" value="http://localhost:8086" />
          <InfoRow label="Grafana" value="http://localhost:3000" />
          <InfoRow label="MQTT Broker" value="mqtt://localhost:1883" />
        </Section>

        <Section title="Energy Tariffs">
          <InfoRow label="Peak Rate" value="£0.15 / kWh" />
          <InfoRow label="Off-Peak Rate" value="£0.08 / kWh" />
          <InfoRow label="Peak Hours" value="09:00 – 17:00" />
          <p className="text-xs text-gray-400 mt-2">
            Tariff rates are configurable via{" "}
            <code className="bg-gray-100 px-1 rounded">ANALYTICS_TARIFF_PEAK_RATE</code> environment variable.
          </p>
        </Section>

        <Section title="Data Retention">
          <InfoRow label="Raw data" value="30 days" />
          <InfoRow label="Downsampled" value="1 year" />
          <InfoRow label="ML model artifacts" value="Docker volume (persistent)" />
        </Section>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="p-4">
      <h3 className="text-sm font-semibold text-gray-700 mb-3">{title}</h3>
      <div className="space-y-2">{children}</div>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-gray-500">{label}</span>
      <code className="text-gray-900 bg-gray-50 px-2 py-0.5 rounded text-xs">{value}</code>
    </div>
  );
}
