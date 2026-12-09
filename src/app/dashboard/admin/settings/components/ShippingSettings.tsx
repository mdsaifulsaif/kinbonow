import React from "react";
import { FiPlus, FiTrash2 } from "react-icons/fi";
import { FormField } from "./FormField";

// ✅ শুধু local delivery — service area এর বাইরে delivery হয় না
export interface LocalShippingConfig {
  type: "local";
  tiers: { min: number | string; max: number | string; charge: number | string }[];
  riderCommission: number | string;
  isActive: boolean;
}

interface Props {
  config: LocalShippingConfig;
  setConfig: React.Dispatch<React.SetStateAction<LocalShippingConfig>>;
}

export const ShippingSettings = ({ config, setConfig }: Props) => {
  const addTier = () =>
    setConfig((prev) => ({ ...prev, tiers: [...prev.tiers, { min: 0, max: 0, charge: 0 }] }));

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
    <div className="space-y-8">
      <div className="border border-gray-100 rounded-2xl p-6 bg-white">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-lg font-bold text-gray-800">Delivery Charge</h3>
            <p className="text-xs text-gray-400 mt-1">
              Order subtotal অনুযায়ী charge। কোনো tier না মিললে ৳30 নেওয়া হয়। প্রথম order free।
            </p>
          </div>
          <button
            type="button"
            onClick={addTier}
            className="text-[#5CAF90] flex items-center gap-1 text-sm font-semibold"
          >
            <FiPlus /> Add Tier
          </button>
        </div>
        <div className="space-y-4">
          {config.tiers.length === 0 && (
            <p className="text-sm text-gray-400">এখনো কোনো tier নেই।</p>
          )}
          {config.tiers.map((tier, index) => (
            <div
              key={index}
              className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-gray-50 p-5 rounded-xl items-end"
            >
              <FormField
                label="Min Amount"
                name={`min-${index}`}
                type="number"
                value={tier.min}
                onChange={(e) => updateTier(index, "min", e.target.value)}
              />
              <FormField
                label="Max Amount"
                name={`max-${index}`}
                type="number"
                value={tier.max}
                onChange={(e) => updateTier(index, "max", e.target.value)}
              />
              <div className="flex gap-3 items-end">
                <div className="flex-1">
                  <FormField
                    label="Charge (৳)"
                    name={`charge-${index}`}
                    type="number"
                    value={tier.charge}
                    onChange={(e) => updateTier(index, "charge", e.target.value)}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => deleteTier(index)}
                  aria-label="Delete tier"
                  className="p-3 text-red-500 hover:bg-red-50 rounded-xl"
                >
                  <FiTrash2 />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="border border-gray-100 rounded-2xl p-6 bg-white">
        <h3 className="text-lg font-bold text-gray-800 mb-1">Rider Commission</h3>
        <p className="text-xs text-gray-400 mb-4">
          প্রতিটা delivery তে delivery charge এর কত % rider পাবে (0–100)।
        </p>
        <div className="max-w-xs">
          <FormField
            label="Commission (%)"
            name="riderCommission"
            type="number"
            value={config.riderCommission}
            onChange={(e) => setConfig((prev) => ({ ...prev, riderCommission: e.target.value }))}
          />
        </div>
      </div>
    </div>
  );
};
