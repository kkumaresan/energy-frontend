const GRAFANA_URL = import.meta.env.VITE_GRAFANA_URL ?? "http://localhost:3000";

interface Props {
  /** Grafana dashboard UID or full panel URL path */
  path: string;
  title?: string;
  height?: string;
}

export function GrafanaEmbed({ path, title, height = "400px" }: Props) {
  const src = `${GRAFANA_URL}${path}&kiosk&theme=light`;

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      {title && (
        <div className="px-4 py-3 border-b border-gray-100">
          <h3 className="text-sm font-semibold text-gray-700">{title}</h3>
        </div>
      )}
      <iframe
        src={src}
        width="100%"
        height={height}
        frameBorder="0"
        title={title ?? "Grafana panel"}
        className="block"
      />
    </div>
  );
}
