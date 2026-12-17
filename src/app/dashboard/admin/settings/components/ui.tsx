import React from "react";
import type { IconType } from "react-icons";

// Settings page এর ছোট UI অংশ — সব রং dashboard theme এর primary color থেকে
export const inputCls =
  "w-full h-11 px-3.5 rounded-xl border border-gray-200 bg-white text-sm text-gray-800 placeholder:text-gray-400 transition focus:outline-none focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[color:var(--color-primary)]/10";

export const SectionCard = ({
  id,
  icon: Icon,
  title,
  description,
  action,
  children,
}: {
  id: string;
  icon: IconType;
  title: string;
  description: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) => (
  <section id={id} className="scroll-mt-24 bg-white rounded-2xl border border-gray-100 shadow-sm">
    <header className="flex items-start gap-3 px-6 py-5 border-b border-gray-100">
      <span className="w-10 h-10 shrink-0 rounded-xl bg-[var(--color-primary)]/10 text-[var(--color-primary)] flex items-center justify-center">
        <Icon size={18} />
      </span>
      <div className="flex-1 min-w-0">
        <h2 className="text-base font-bold text-gray-800">{title}</h2>
        <p className="text-sm text-gray-500 mt-0.5">{description}</p>
      </div>
      {action}
    </header>
    <div className="p-6">{children}</div>
  </section>
);

export const Field = ({
  label,
  hint,
  error,
  htmlFor,
  className = "",
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  htmlFor?: string;
  className?: string;
  children: React.ReactNode;
}) => (
  <div className={className}>
    <label htmlFor={htmlFor} className="block text-sm font-medium text-gray-700 mb-1.5">
      {label}
    </label>
    {children}
    {error ? (
      <p className="text-xs text-red-500 mt-1.5">{error}</p>
    ) : (
      hint && <p className="text-xs text-gray-400 mt-1.5">{hint}</p>
    )}
  </div>
);
