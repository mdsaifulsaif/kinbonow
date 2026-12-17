import React from "react";
import { FiPlus, FiTrash2 } from "react-icons/fi";
import { Field, inputCls } from "./ui";

// ✅ শুধু local delivery — service area এর বাইরে delivery হয় না
export interface LocalShippingConfig {
  tiers: { min: number | string; max: number | string; charge: number | string }[];
  riderCommission: number | string;
}

interface Props {
  config: LocalShippingConfig;
  setConfig: React.Dispatch<React.SetStateAction<LocalShippingConfig>>;
}

export const ShippingSettings = ({ config, setConfig }: Props) => {
  const addTier = () =>
    setConfig((prev) => {
      const last = prev.tiers[prev.tiers.length - 1];
      const nextMin = last && last.max !== "" ? Number(last.max) + 1 : 0;
      return { ...prev, tiers: [...prev.tiers, { min: nextMin, max: "", charge: "" }] };
    });

  const updateTier = (index: number, field: "min" | "max" | "charge", value: string) =>
    setConfig((prev) => {
      const tiers = [...prev.tiers];
      // স্ট্রিং রাখা হচ্ছে যেন ইনপুট পুরো ক্লিয়ার করা যায় — save এর সময় number হবে
      tiers[index] = { ...tiers[index], [field]: value };
      return { ...prev, tiers };
    });

  const deleteTier = (index: number) =>
    setConfig((prev) => ({ ...prev, tiers: prev.tiers.filter((_, i) => i !== index) }));

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center justify-between gap-3 mb-3">
          <div>
            <h3 className="text-sm font-semibold text-gray-800">Delivery charge by order amount</h3>
            <p className="text-xs text-gray-400 mt-0.5">কোনো tier না মিললে ৳30 নেওয়া হয়। প্রথম order free।</p>
          </div>
          <button
            type="button"
            onClick={addTier}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full text-sm font-semibold text-[var(--color-primary)] bg-[var(--color-primary)]/10 hover:bg-[var(--color-primary)]/15"
          >
            <FiPlus size={15} /> Add tier
          </button>
        </div>

        {config.tiers.length === 0 ? (
          <p className="text-sm text-gray-400 border border-dashed border-gray-200 rounded-xl px-4 py-6 text-center">
            এখনো কোনো tier নেই।
          </p>
        ) : (
          <div className="border border-gray-100 rounded-xl overflow-hidden">
            <div className="hidden sm:grid grid-cols-[1fr_1fr_1fr_44px] gap-3 px-4 py-2.5 bg-gray-50 text-xs font-semibold text-gray-500 uppercase tracking-wide">
              <span>Order from (৳)</span>
              <span>Order up to (৳)</span>
              <span>Delivery charge (৳)</span>
              <span />
            </div>
            {config.tiers.map((tier, index) => (
              <div
                key={index}
                className="grid grid-cols-2 sm:grid-cols-[1fr_1fr_1fr_44px] gap-3 px-4 py-3 border-t border-gray-100 first:border-t-0 sm:first:border-t items-center"
              >
                {(["min", "max", "charge"] as const).map((field) => (
                  <input
                    key={field}
                    type="number"
                    min={0}
                    inputMode="numeric"
                    aria-label={`Tier ${index + 1} ${field}`}
                    placeholder={field === "charge" ? "Charge" : field === "min" ? "From" : "Up to"}
                    className={inputCls}
                    value={tier[field]}
                    onChange={(e) => updateTier(index, field, e.target.value)}
                  />
                ))}
                <button
                  type="button"
                  onClick={() => deleteTier(index)}
                  aria-label={`Delete tier ${index + 1}`}
                  className="h-11 w-11 flex items-center justify-center rounded-xl text-red-500 hover:bg-red-50"
                >
                  <FiTrash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <Field
        label="Rider commission (%)"
        htmlFor="riderCommission"
        hint="প্রতিটা delivery তে delivery charge এর কত % rider পাবে (0–100)।"
        className="max-w-xs"
      >
        <input
          id="riderCommission"
          type="number"
          min={0}
          max={100}
          className={inputCls}
          value={config.riderCommission}
          onChange={(e) => setConfig((prev) => ({ ...prev, riderCommission: e.target.value }))}
        />
      </Field>
    </div>
  );
};
