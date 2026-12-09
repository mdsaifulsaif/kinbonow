
"use client";

import { useState, useEffect } from 'react';
import { FiGlobe, FiTruck, FiCreditCard, FiMail, FiShield } from 'react-icons/fi';
import toast, { Toaster } from 'react-hot-toast';
import { Tab } from './components/Tab';
import { ShippingSettings, LocalShippingConfig } from './components/ShippingSettings';
import { useGetAllShippingConfigsQuery, useUpdateShippingConfigMutation } from '@/redux/api/shippingPriceApi';
import { PaymentSettings } from './components/PaymentSettings';
import { NotificationSettings } from './components/NotificationSettings';
import { SecuritySettings } from './components/SecuritySettings';
import { GeneralSettings } from './components/GeneralSettings';


export default function SettingsPage() {
  const { data: apiResponse, isLoading, refetch } = useGetAllShippingConfigsQuery({});
  const [updateShippingConfig, { isLoading: isUpdating }] = useUpdateShippingConfigMutation();
  
  const [activeTab, setActiveTab] = useState('shipping');
  
  // ✅ শুধু local shipping config
  const [shippingConfig, setShippingConfig] = useState<LocalShippingConfig>({
    type: "local",
    tiers: [],
    riderCommission: 70,
    isActive: true,
  });

  useEffect(() => {
    const local = apiResponse?.data?.find((item: any) => item.type === "local");
    if (local) {
      setShippingConfig({
        type: "local",
        tiers: local.tiers || [],
        riderCommission: local.riderCommission ?? 70,
        isActive: local.isActive ?? true,
      });
    }
  }, [apiResponse]);

  const handleSave = async () => {
    const tiers = shippingConfig.tiers.map((t) => ({
      min: Number(t.min),
      max: Number(t.max),
      charge: Number(t.charge),
    }));
    const riderCommission = Number(shippingConfig.riderCommission);

    if (tiers.length === 0) {
      toast.error("অন্তত একটা delivery charge tier দিন");
      return;
    }
    if (tiers.some((t) => [t.min, t.max, t.charge].some((n) => !Number.isFinite(n) || n < 0) || t.min > t.max)) {
      toast.error("Tier এর min/max/charge ঠিক করুন (min, max এর চেয়ে বড় হতে পারবে না)");
      return;
    }
    if (shippingConfig.riderCommission === "" || !Number.isFinite(riderCommission) || riderCommission < 0 || riderCommission > 100) {
      toast.error("Rider commission 0 থেকে 100 এর মধ্যে দিন");
      return;
    }

    try {
      await updateShippingConfig({ type: "local", tiers, riderCommission }).unwrap();
      toast.success("Shipping settings saved successfully!");
      refetch();
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to save changes.");
    }
  };

  const tabs = [
    { id: 'general', label: 'General', icon: FiGlobe },
    { id: 'shipping', label: 'Shipping', icon: FiTruck },
    { id: 'payment', label: 'Payment', icon: FiCreditCard },
    { id: 'notifications', label: 'Notifications', icon: FiMail },
    { id: 'security', label: 'Security', icon: FiShield },
  ];

  return (
    <div className="space-y-6">
      <Toaster position="top-right" />
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Settings</h1>
        </div>
        <button
          onClick={handleSave}
          disabled={isUpdating || isLoading}
          className="px-6 py-3 bg-[#5CAF90] text-white rounded-xl font-semibold hover:shadow-lg transition-all"
        >
          {isUpdating ? "Saving..." : "Save All Changes"}
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="flex overflow-x-auto border-b border-gray-100">
          {tabs.map(tab => (
            <Tab key={tab.id} active={activeTab === tab.id} onClick={() => setActiveTab(tab.id)} icon={tab.icon}>
              {tab.label}
            </Tab>
          ))}
        </div>
        <div className="p-8">
           {activeTab === 'general' && <GeneralSettings />}
          {activeTab === 'shipping' && (
            <ShippingSettings config={shippingConfig} setConfig={setShippingConfig} />
          )}
          {activeTab === 'payment' && <PaymentSettings />}
           {activeTab === 'notifications' && <NotificationSettings />}          {activeTab === 'security' && <SecuritySettings />}
        </div>
      </div>
    </div>
  );
}