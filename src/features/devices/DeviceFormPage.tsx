import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getDevice, createDevice, updateDevice } from "../../api/devices.ts";

const schema = z.object({
  machine_id: z.string().min(1, "Machine ID required"),
  factory_id: z.string().min(1, "Factory ID required"),
  machine_type: z.string().min(1, "Machine type required"),
  rated_power_kw: z.number().min(0, "Must be >= 0"),
  collection_mode: z.enum(["simulator", "modbus", "opc-ua"]),
});
type FormData = z.infer<typeof schema>;

export function DeviceFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;
  const navigate = useNavigate();
  const qc = useQueryClient();

  const { data: existing } = useQuery({
    queryKey: ["device", id],
    queryFn: () => getDevice(id!),
    enabled: isEdit,
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData, unknown, FormData>({
    resolver: zodResolver(schema) as never,
    values: existing
      ? {
          machine_id: existing.machine_id,
          factory_id: existing.factory_id,
          machine_type: existing.machine_type,
          rated_power_kw: existing.rated_power_kw,
          collection_mode: existing.collection_mode,
        }
      : {
          machine_id: "",
          factory_id: "factory_01",
          machine_type: "",
          rated_power_kw: 0,
          collection_mode: "simulator",
        },
  });

  const mutation = useMutation({
    mutationFn: (data: FormData) =>
      isEdit
        ? updateDevice(id!, {
            factory_id: data.factory_id,
            machine_type: data.machine_type,
            rated_power_kw: data.rated_power_kw,
            collection_mode: data.collection_mode,
          })
        : createDevice(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["devices"] });
      navigate("/devices");
    },
  });

  return (
    <div className="max-w-lg">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          {isEdit ? "Edit Device" : "Register Device"}
        </h1>
        <p className="text-gray-500 text-sm mt-0.5">
          {isEdit ? "Update device configuration." : "Add a new machine to the platform."}
        </p>
      </div>

      <form
        onSubmit={handleSubmit((d: FormData) => mutation.mutate(d))}
        className="bg-white rounded-xl border border-gray-200 p-6 space-y-4"
      >
        <Field label="Machine ID" error={errors.machine_id?.message}>
          <input
            {...register("machine_id")}
            disabled={isEdit}
            placeholder="CNC_03"
            className="input"
          />
        </Field>

        <Field label="Factory ID" error={errors.factory_id?.message}>
          <input {...register("factory_id")} placeholder="factory_01" className="input" />
        </Field>

        <Field label="Machine Type" error={errors.machine_type?.message}>
          <select {...register("machine_type")} className="input">
            <option value="">Select type...</option>
            {["cnc", "compressor", "hvac", "pump", "conveyor", "lighting", "other"].map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Rated Power (kW)" error={errors.rated_power_kw?.message}>
          <input
            {...register("rated_power_kw", { valueAsNumber: true })}
            type="number"
            step="0.1"
            placeholder="15"
            className="input"
          />
        </Field>

        <Field label="Collection Mode" error={errors.collection_mode?.message}>
          <select {...register("collection_mode")} className="input">
            <option value="simulator">Simulator</option>
            <option value="modbus">Modbus TCP/RTU</option>
            <option value="opc-ua">OPC-UA</option>
          </select>
        </Field>

        {mutation.isError && (
          <div className="text-red-600 text-sm bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            Failed to save device. {(mutation.error as Error)?.message}
          </div>
        )}

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={isSubmitting || mutation.isPending}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-medium rounded-lg transition-colors"
          >
            {mutation.isPending ? "Saving..." : isEdit ? "Save Changes" : "Register"}
          </button>
          <button
            type="button"
            onClick={() => navigate("/devices")}
            className="px-4 py-2 text-gray-600 hover:text-gray-900 text-sm"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

function Field({
  label,
  children,
  error,
}: {
  label: string;
  children: React.ReactNode;
  error?: string;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      {children}
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  );
}
