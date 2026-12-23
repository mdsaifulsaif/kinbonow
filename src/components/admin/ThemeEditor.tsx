"use client";

import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiRefreshCw, FiRotateCcw, FiSave } from "react-icons/fi";
import {
    IThemeConfig,
    THEME_DEFAULTS,
    THEME_FONTS,
    ThemeColorKey,
    useGetThemeSettingsQuery,
    useUpdateThemeSettingsMutation,
} from "@/redux/api/themeApi";
import { loadGoogleFont } from "@/components/theme/loadGoogleFont";

const HEX = /^#[0-9a-f]{6}$/i;

const COLOR_FIELDS: { key: ThemeColorKey; label: string; help: string }[] = [
    { key: "primaryColor", label: "Primary", help: "Buttons, links, prices, header strip" },
    { key: "accentColor", label: "Accent", help: "Sale badges and highlights" },
    { key: "backgroundColor", label: "Page background", help: "Behind every page" },
    { key: "surfaceColor", label: "Soft surface", help: "Cream panels, footer, chips" },
    { key: "textPrimary", label: "Text", help: "Headings and main text" },
    { key: "textSecondary", label: "Secondary text", help: "Descriptions and muted text" },
];

const ThemeEditor: React.FC = () => {
    const { data, isLoading } = useGetThemeSettingsQuery();

    if (isLoading) {
        return (
            <div className="min-h-[400px] flex items-center justify-center">
                <div className="w-10 h-10 border-4 border-[color:var(--color-primary)] border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    // save এর পর নতুন data এলে key বদলে form আবার server এর মান দিয়ে শুরু হয়
    const saved = { ...THEME_DEFAULTS, ...data?.data };
    return <ThemeForm key={JSON.stringify(saved)} initial={saved} />;
};

const ThemeForm: React.FC<{ initial: IThemeConfig }> = ({ initial }) => {
    const [saveTheme, { isLoading: isSaving }] = useUpdateThemeSettingsMutation();
    const [theme, setTheme] = useState<IThemeConfig>(initial);
    // hex box এ লেখার সময় অর্ধেক লেখা মান রাখার জন্য
    const [drafts, setDrafts] = useState<Partial<Record<ThemeColorKey, string>>>({});

    useEffect(() => {
        loadGoogleFont(theme.fontFamily);
    }, [theme.fontFamily]);

    const setColor = (key: ThemeColorKey, value: string) => {
        setDrafts((d) => ({ ...d, [key]: value }));
        if (HEX.test(value)) setTheme((t) => ({ ...t, [key]: value.toUpperCase() }));
    };

    const invalid = COLOR_FIELDS.filter((f) => drafts[f.key] !== undefined && !HEX.test(drafts[f.key]!));

    const handleSave = async () => {
        if (invalid.length) {
            toast.error(`Fix the colour code for: ${invalid.map((f) => f.label).join(", ")}`);
            return;
        }
        try {
            await saveTheme(theme).unwrap();
            toast.success("Theme saved. The store updates within a few seconds.");
        } catch (error) {
            const message = (error as { data?: { message?: string } })?.data?.message;
            toast.error(message || "Failed to save theme");
        }
    };

    const handleReset = () => {
        setTheme(THEME_DEFAULTS);
        setDrafts({});
        toast("Design defaults loaded. Click Save to apply them to the store.", { icon: "ℹ️" });
    };

    const font = `'${theme.fontFamily}', sans-serif`;

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Theme</h1>
                    <p className="text-sm text-gray-500 mt-1">
                        Colours and font of the customer store. Saving updates the live site; this dashboard keeps its own look.
                    </p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={handleReset}
                        className="px-4 py-2.5 border border-gray-200 bg-white rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                    >
                        <FiRotateCcw /> Design defaults
                    </button>
                    <button
                        onClick={handleSave}
                        disabled={isSaving}
                        className="px-5 py-2.5 bg-[color:var(--color-primary)] text-white rounded-xl text-sm font-semibold flex items-center gap-2 disabled:opacity-50"
                    >
                        {isSaving ? <FiRefreshCw className="animate-spin" /> : <FiSave />}
                        {isSaving ? "Saving..." : "Save theme"}
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                <div className="lg:col-span-3 space-y-6">
                    <section className="bg-white rounded-2xl border border-gray-100 p-6">
                        <h2 className="text-base font-semibold text-gray-800 mb-5">Colours</h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                            {COLOR_FIELDS.map((f) => {
                                const text = drafts[f.key] ?? theme[f.key];
                                const bad = !HEX.test(text);
                                return (
                                    <div key={f.key}>
                                        <label className="block text-sm font-medium text-gray-700 mb-1.5">{f.label}</label>
                                        <div className="flex items-center gap-3">
                                            <input
                                                type="color"
                                                value={theme[f.key]}
                                                onChange={(e) => setColor(f.key, e.target.value)}
                                                className="w-11 h-11 rounded-lg cursor-pointer border border-gray-200 bg-white"
                                                aria-label={`${f.label} colour`}
                                            />
                                            <input
                                                type="text"
                                                value={text}
                                                maxLength={7}
                                                onChange={(e) => setColor(f.key, e.target.value.trim())}
                                                className={`flex-1 px-3 py-2 border rounded-lg text-sm font-mono uppercase ${bad ? "border-red-400" : "border-gray-200"}`}
                                            />
                                        </div>
                                        <p className={`text-xs mt-1 ${bad ? "text-red-500" : "text-gray-400"}`}>
                                            {bad ? "Use a 6-digit code like #1F4D3A" : f.help}
                                        </p>
                                    </div>
                                );
                            })}
                        </div>
                    </section>

                    <section className="bg-white rounded-2xl border border-gray-100 p-6">
                        <h2 className="text-base font-semibold text-gray-800 mb-5">Font</h2>
                        <select
                            value={theme.fontFamily}
                            onChange={(e) => setTheme((t) => ({ ...t, fontFamily: e.target.value }))}
                            className="w-full sm:w-80 px-3 py-2.5 border border-gray-200 rounded-lg text-sm bg-white"
                        >
                            {THEME_FONTS.map((name) => (
                                <option key={name} value={name}>
                                    {name}
                                    {name === THEME_DEFAULTS.fontFamily ? " (design default)" : ""}
                                </option>
                            ))}
                        </select>
                        <p className="text-xs text-gray-400 mt-2">
                            Used for all text on the store. Hind Siliguri and Noto Sans Bengali suit Bangla text best.
                        </p>
                    </section>
                </div>

                {/* store এর মত ছোট preview, শুধু এই box এর ভিতরে রং বদলায় */}
                <section className="lg:col-span-2">
                    <div className="lg:sticky lg:top-6 bg-white rounded-2xl border border-gray-100 p-6">
                        <h2 className="text-base font-semibold text-gray-800 mb-4">Preview</h2>
                        <div
                            className="rounded-xl overflow-hidden border border-gray-200"
                            style={{ background: theme.backgroundColor, color: theme.textPrimary, fontFamily: font }}
                        >
                            <div className="px-4 py-2 text-xs text-white" style={{ background: theme.primaryColor }}>
                                Free delivery on your first order
                            </div>
                            <div className="p-4 space-y-4">
                                <div className="rounded-lg p-4" style={{ background: theme.surfaceColor }}>
                                    <p className="text-lg font-bold">Fresh vegetables</p>
                                    <p className="text-sm mt-1" style={{ color: theme.textSecondary }}>
                                        Picked this morning, delivered today.
                                    </p>
                                    <button
                                        type="button"
                                        className="mt-3 px-4 py-2 rounded-full text-sm font-semibold text-white"
                                        style={{ background: theme.primaryColor }}
                                    >
                                        Shop now
                                    </button>
                                </div>
                                <div className="flex gap-3 items-center border rounded-lg p-3" style={{ borderColor: theme.surfaceColor }}>
                                    <div className="w-14 h-14 rounded-md shrink-0" style={{ background: theme.surfaceColor }} />
                                    <div className="flex-1 min-w-0">
                                        <span
                                            className="inline-block text-[10px] font-bold text-white px-2 py-0.5 rounded"
                                            style={{ background: theme.accentColor }}
                                        >
                                            -15%
                                        </span>
                                        <p className="text-sm font-semibold mt-1">Tomato 1kg</p>
                                        <p className="text-sm">
                                            <span className="font-bold" style={{ color: theme.primaryColor }}>৳85</span>{" "}
                                            <span className="line-through text-xs" style={{ color: theme.textSecondary }}>৳100</span>
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
};

export default ThemeEditor;
