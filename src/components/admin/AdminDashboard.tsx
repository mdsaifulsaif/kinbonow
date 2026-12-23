"use client";

import React, { useState } from "react";
import Link from "next/link";
import type { IconType } from "react-icons";
import {
  FiAlertCircle,
  FiArrowRight,
  FiBox,
  FiClock,
  FiCreditCard,
  FiDollarSign,
  FiFileText,
  FiMail,
  FiMapPin,
  FiMessageSquare,
  FiRefreshCw,
  FiShoppingBag,
  FiShoppingCart,
  FiTrendingDown,
  FiTrendingUp,
  FiTruck,
  FiUserPlus,
  FiUsers,
} from "react-icons/fi";
import { useGetDashboardStatsQuery } from "@/redux/api/dashboardApi";

// ===== backend /dashboard/stats এর data =====
type Count = { count: number; percent: number };
interface DashboardData {
  summary: {
    totalRevenue: number;
    totalOrders: number;
    totalProducts: number;
    totalCustomers: number;
    newCustomers: number;
    totalRiders: number;
    averageOrderValue: number;
    changes: { revenue: number; orders: number; products: number; customers: number };
  };
  alerts: { successRate: number; cancelledCount: number };
  revenueChart: { date: string; revenue: number; orders: number }[];
  orderStatus: Record<string, Count>;
  totalOrdersThisMonth: number;
  recentOrders: {
    orderNumber: string;
    customerName: string;
    customerPhone: string;
    amount: number;
    status: string;
    paymentMethod: string;
    createdAt: string;
  }[];
  topProducts: { _id: string; productName: string; thumbnail: string; totalSold: number; totalRevenue: number }[];
  topCategories: { _id: string; categoryName: string; totalSold: number; totalRevenue: number }[];
  riderStats: { total: number; online: number; offline: number; busy: number; totalDeliveries: number };
  riderMoney: {
    cashInHand: number;
    toPay: number;
    requestedPayout: number;
    requestedPayoutCount: number;
    totalPaid: number;
    totalEarnings: number;
    cashCollected: number;
    cashDeposited: number;
  };
  ordersByArea: { areaId: string; name: string; orders: number; revenue: number }[];
  paymentSplit: { cod: { count: number; amount: number }; online: { count: number; amount: number } };
  actions: {
    pendingOrders: number;
    pendingRiderApplications: number;
    pendingPayoutRequests: number;
    openComplaints: number;
    pendingAreaRequests: number;
    newMessages: number;
    lowStockProducts: number;
  };
  activeSubscriptions: number;
}

const RANGES = [
  { value: "today", label: "Today" },
  { value: "7days", label: "Last 7 days" },
  { value: "30days", label: "Last 30 days" },
  { value: "year", label: "This year" },
];

const STATUS: { key: string; label: string; color: string }[] = [
  { key: "pending", label: "Pending", color: "#D97706" },
  { key: "confirmed", label: "Confirmed", color: "#2563EB" },
  { key: "assigned", label: "Assigned", color: "#7C3AED" },
  { key: "out_for_delivery", label: "Out for delivery", color: "#EA580C" },
  { key: "delivered", label: "Delivered", color: "#16A34A" },
  { key: "cancelled", label: "Cancelled", color: "#DC2626" },
  { key: "returned", label: "Returned", color: "#6B7280" },
];
const STATUS_STYLE: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700",
  confirmed: "bg-blue-50 text-blue-700",
  assigned: "bg-violet-50 text-violet-700",
  processing: "bg-violet-50 text-violet-700",
  shipped: "bg-indigo-50 text-indigo-700",
  out_for_delivery: "bg-orange-50 text-orange-700",
  delivered: "bg-green-50 text-green-700",
  cancelled: "bg-red-50 text-red-700",
  returned: "bg-gray-100 text-gray-600",
};

const money = (n?: number) => `৳${Math.round(Number(n) || 0).toLocaleString("en-IN")}`;
const num = (n?: number) => (Number(n) || 0).toLocaleString("en-IN");
const label = (s: string) => STATUS.find((x) => x.key === s)?.label || s.replace(/_/g, " ");
const shortDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "Asia/Dhaka" });
const timeAgo = (iso: string) => {
  const mins = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (mins < 60) return `${mins}m ago`;
  if (mins < 1440) return `${Math.round(mins / 60)}h ago`;
  return shortDate(iso);
};

// ===== ছোট অংশ =====
const Card = ({ title, sub, action, children, className = "" }: { title: string; sub?: string; action?: React.ReactNode; children: React.ReactNode; className?: string }) => (
  <section className={`bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 ${className}`}>
    <div className="flex items-start justify-between gap-3 mb-5">
      <div>
        <h2 className="text-base font-bold text-gray-900">{title}</h2>
        {sub && <p className="text-xs text-gray-500 mt-0.5">{sub}</p>}
      </div>
      {action}
    </div>
    {children}
  </section>
);

const ViewAll = ({ href, text = "View all" }: { href: string; text?: string }) => (
  <Link href={href} className="shrink-0 inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-primary)] hover:underline">
    {text} <FiArrowRight size={13} />
  </Link>
);

const Skeleton = ({ className = "" }: { className?: string }) => <div className={`animate-pulse rounded-lg bg-gray-100 ${className}`} />;

const Kpi = ({ title, value, change, hint, icon: Icon, loading }: { title: string; value: string; change?: number; hint?: string; icon: IconType; loading: boolean }) => {
  const up = (change || 0) >= 0;
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-5">
      <div className="flex items-center justify-between">
        <span className="w-10 h-10 rounded-full bg-green-50 text-[var(--color-primary)] flex items-center justify-center"><Icon size={19} /></span>
        {change !== undefined && !loading && (
          <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${up ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"}`}>
            {up ? <FiTrendingUp size={12} /> : <FiTrendingDown size={12} />}
            {change > 0 ? "+" : ""}
            {change}%
          </span>
        )}
      </div>
      {loading ? (
        <Skeleton className="h-8 w-28 mt-4" />
      ) : (
        <p className="text-2xl font-bold text-gray-900 mt-4 tracking-tight">{value}</p>
      )}
      <p className="text-sm text-gray-500 mt-0.5">{title}</p>
      {hint && !loading && <p className="text-xs text-gray-400 mt-1">{hint}</p>}
    </div>
  );
};

// ===== Main =====
const AdminDashboard: React.FC = () => {
  const [range, setRange] = useState("7days");
  const { data: response, isLoading, isFetching, refetch } = useGetDashboardStatsQuery(range, {
    pollingInterval: 30000,
    refetchOnFocus: true,
    refetchOnReconnect: true,
  });
  const d = response?.data as DashboardData | undefined;
  const loading = isLoading;
  const rangeLabel = RANGES.find((r) => r.value === range)?.label.toLowerCase();

  const actions: { label: string; count: number; href: string; icon: IconType }[] = d
    ? [
        { label: "Pending orders", count: d.actions.pendingOrders, href: "/dashboard/admin/orders?status=pending", icon: FiClock },
        { label: "Payout requests", count: d.actions.pendingPayoutRequests, href: "/dashboard/admin/riders/payouts", icon: FiCreditCard },
        { label: "Open complaints", count: d.actions.openComplaints, href: "/dashboard/admin/complaints", icon: FiAlertCircle },
        { label: "New messages", count: d.actions.newMessages, href: "/dashboard/admin/messages", icon: FiMail },
        { label: "Rider applications", count: d.actions.pendingRiderApplications, href: "/dashboard/admin/riders/rider-applications", icon: FiUserPlus },
        { label: "Area requests", count: d.actions.pendingAreaRequests, href: "/dashboard/admin/areas/requests", icon: FiMapPin },
        { label: "Low stock", count: d.actions.lowStockProducts, href: "/dashboard/admin/products?stock=low", icon: FiBox },
      ]
    : [];

  const chart = d?.revenueChart || [];
  const chartMax = Math.max(1, ...chart.map((c) => c.revenue));
  const areaRows = d?.ordersByArea || [];
  const areaMax = Math.max(1, ...areaRows.map((a) => a.orders));
  const payTotal = (d?.paymentSplit.cod.amount || 0) + (d?.paymentSplit.online.amount || 0);
  const codPct = payTotal ? Math.round(((d?.paymentSplit.cod.amount || 0) / payTotal) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* ===== Header ===== */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-0.5">Store overview — sales, orders, riders and what needs your attention.</p>
        </div>
        <div className="flex gap-2">
          <select
            value={range}
            onChange={(e) => setRange(e.target.value)}
            className="px-3 py-2 border border-gray-200 rounded-xl bg-white text-sm font-medium text-gray-700"
            aria-label="Date range"
          >
            {RANGES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
          </select>
          <button
            onClick={() => refetch()}
            disabled={isFetching}
            className="px-3 py-2 border border-gray-200 rounded-xl bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 inline-flex items-center gap-2"
          >
            <FiRefreshCw size={15} className={isFetching ? "animate-spin" : ""} /> Refresh
          </button>
        </div>
      </div>

      {/* ===== KPI ===== */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Kpi title={`Revenue · ${rangeLabel}`} value={money(d?.summary.totalRevenue)} change={d?.summary.changes.revenue} hint={`Avg order ${money(d?.summary.averageOrderValue)}`} icon={FiDollarSign} loading={loading} />
        <Kpi title={`Orders · ${rangeLabel}`} value={num(d?.summary.totalOrders)} change={d?.summary.changes.orders} hint={`${d?.alerts.successRate || 0}% delivered of finished`} icon={FiShoppingCart} loading={loading} />
        <Kpi title="Customers" value={num(d?.summary.totalCustomers)} change={d?.summary.changes.customers} hint={`${num(d?.summary.newCustomers)} new · ${num(d?.activeSubscriptions)} active subscriptions`} icon={FiUsers} loading={loading} />
        <Kpi title="Products" value={num(d?.summary.totalProducts)} hint={`${num(d?.actions.lowStockProducts)} low on stock`} icon={FiShoppingBag} loading={loading} />
      </div>

      {/* ===== কাজ বাকি ===== */}
      <Card title="Needs attention" sub="Click to open the list">
        {loading ? (
          <Skeleton className="h-16" />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-7 gap-3">
            {actions.map(({ label: l, count, href, icon: Icon }) => (
              <Link
                key={l}
                href={href}
                className={`rounded-xl border p-3 transition-colors ${count > 0 ? "border-amber-200 bg-amber-50/60 hover:bg-amber-50" : "border-gray-100 bg-gray-50/60 hover:bg-gray-50"}`}
              >
                <div className="flex items-center justify-between">
                  <Icon size={16} className={count > 0 ? "text-amber-600" : "text-gray-400"} />
                  <span className={`text-lg font-bold ${count > 0 ? "text-amber-700" : "text-gray-400"}`}>{count}</span>
                </div>
                <p className={`text-xs mt-2 font-medium ${count > 0 ? "text-gray-800" : "text-gray-500"}`}>{l}</p>
              </Link>
            ))}
          </div>
        )}
      </Card>

      {/* ===== Revenue chart + order status ===== */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card title="Revenue" sub={`Confirmed to delivered orders · ${rangeLabel}`} className="lg:col-span-2" action={<ViewAll href="/dashboard/admin/analytics" text="Analytics" />}>
          {loading ? (
            <Skeleton className="h-56" />
          ) : chart.length === 0 ? (
            <p className="h-56 flex items-center justify-center text-sm text-gray-400">No data</p>
          ) : (
            <div className="h-56 flex items-end gap-1.5">
              {chart.map((c) => {
                const h = Math.round((c.revenue / chartMax) * 100);
                const key = c.date.length === 7 ? new Date(`${c.date}-01`).toLocaleDateString("en-GB", { month: "short" }) : new Date(c.date).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
                return (
                  <div key={c.date} className="flex-1 min-w-0 h-full flex flex-col justify-end items-center group relative">
                    <div className="absolute -top-1 -translate-y-full opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap rounded-lg bg-gray-900 text-white text-[11px] px-2 py-1 z-10">
                      {money(c.revenue)} · {c.orders} orders
                    </div>
                    <div className="w-full max-w-[44px] rounded-t-md bg-[var(--color-primary)]/80 group-hover:bg-[var(--color-primary)]" style={{ height: `${Math.max(h, c.revenue > 0 ? 3 : 1)}%` }} />
                    {chart.length <= 12 || chart.indexOf(c) % Math.ceil(chart.length / 10) === 0 ? (
                      <span className="text-[10px] text-gray-400 mt-1.5 truncate w-full text-center">{key}</span>
                    ) : (
                      <span className="text-[10px] mt-1.5">&nbsp;</span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        <Card title="Orders by status" sub={`This month · ${num(d?.totalOrdersThisMonth)} orders`}>
          {loading ? (
            <Skeleton className="h-56" />
          ) : (
            <ul className="space-y-3">
              {STATUS.map((s) => {
                const c = d?.orderStatus[s.key] || { count: 0, percent: 0 };
                return (
                  <li key={s.key}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">{s.label}</span>
                      <span className="font-semibold text-gray-900">{c.count}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-gray-100 overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${c.percent}%`, background: s.color }} />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>

      {/* ===== Rider এর টাকা + payment + rider status ===== */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card title="Rider money" sub="All riders, right now" className="lg:col-span-2" action={<ViewAll href="/dashboard/admin/riders/cash" text="COD cash" />}>
          {loading ? (
            <Skeleton className="h-32" />
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-xl bg-orange-50 p-4">
                  <p className="text-xs font-medium text-orange-700">Cash with riders</p>
                  <p className="text-2xl font-bold text-orange-700 mt-1">{money(d?.riderMoney.cashInHand)}</p>
                  <p className="text-[11px] text-orange-700/80 mt-1">COD collected, not yet deposited</p>
                </div>
                <div className="rounded-xl bg-blue-50 p-4">
                  <p className="text-xs font-medium text-blue-700">Riders will get</p>
                  <p className="text-2xl font-bold text-blue-700 mt-1">{money(d?.riderMoney.toPay)}</p>
                  <p className="text-[11px] text-blue-700/80 mt-1">
                    {d?.riderMoney.requestedPayoutCount ? `${money(d.riderMoney.requestedPayout)} requested (${d.riderMoney.requestedPayoutCount})` : "Earned, not paid yet"}
                  </p>
                </div>
                <div className="rounded-xl bg-green-50 p-4">
                  <p className="text-xs font-medium text-green-700">Paid to riders</p>
                  <p className="text-2xl font-bold text-green-700 mt-1">{money(d?.riderMoney.totalPaid)}</p>
                  <p className="text-[11px] text-green-700/80 mt-1">All time · earned {money(d?.riderMoney.totalEarnings)}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-x-6 gap-y-1 mt-4 text-sm text-gray-600">
                <span>COD collected ({rangeLabel}): <b className="text-gray-900">{money(d?.riderMoney.cashCollected)}</b></span>
                <span>Deposited ({rangeLabel}): <b className="text-gray-900">{money(d?.riderMoney.cashDeposited)}</b></span>
                <Link href="/dashboard/admin/riders/payouts" className="text-[var(--color-primary)] font-semibold hover:underline">Payout requests →</Link>
              </div>
            </>
          )}
        </Card>

        <Card title="Payments & riders" sub={`Sales split · ${rangeLabel}`}>
          {loading ? (
            <Skeleton className="h-32" />
          ) : (
            <>
              <div className="h-2.5 rounded-full bg-blue-100 overflow-hidden flex">
                <div className="h-full bg-[var(--color-primary)]" style={{ width: `${codPct}%` }} />
              </div>
              <div className="grid grid-cols-2 gap-3 mt-3 text-sm">
                <div>
                  <p className="text-gray-500 text-xs">Cash on delivery</p>
                  <p className="font-bold text-gray-900">{money(d?.paymentSplit.cod.amount)}</p>
                  <p className="text-xs text-gray-400">{d?.paymentSplit.cod.count || 0} orders</p>
                </div>
                <div>
                  <p className="text-gray-500 text-xs">Online</p>
                  <p className="font-bold text-gray-900">{money(d?.paymentSplit.online.amount)}</p>
                  <p className="text-xs text-gray-400">{d?.paymentSplit.online.count || 0} orders</p>
                </div>
              </div>
              <div className="border-t border-gray-100 mt-4 pt-4 grid grid-cols-3 text-center">
                {[
                  { l: "Online", v: d?.riderStats.online, c: "text-green-700" },
                  { l: "Busy", v: d?.riderStats.busy, c: "text-amber-700" },
                  { l: "Offline", v: d?.riderStats.offline, c: "text-gray-500" },
                ].map((x) => (
                  <div key={x.l}>
                    <p className={`text-lg font-bold ${x.c}`}>{x.v || 0}</p>
                    <p className="text-xs text-gray-500">{x.l} riders</p>
                  </div>
                ))}
              </div>
            </>
          )}
        </Card>
      </div>

      {/* ===== Area অনুযায়ী order ===== */}
      <Card title="Orders by area" sub={`Most to least · ${rangeLabel}`} action={<ViewAll href="/dashboard/admin/areas" text="Areas" />}>
        {loading ? (
          <Skeleton className="h-40" />
        ) : areaRows.length === 0 ? (
          <p className="py-10 text-center text-sm text-gray-400">No areas yet</p>
        ) : (
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-3">
            {areaRows.map((a, i) => {
              const top = i === 0 && a.orders > 0;
              const low = a.orders === 0;
              return (
                <li key={String(a.areaId)} className="flex items-center gap-3">
                  <span className="w-32 sm:w-40 shrink-0 truncate text-sm text-gray-700" title={a.name}>{a.name}</span>
                  <div className="flex-1 h-6 rounded-md bg-gray-50 overflow-hidden">
                    <div
                      className="h-full rounded-md"
                      style={{ width: `${Math.max((a.orders / areaMax) * 100, a.orders ? 4 : 0)}%`, background: top ? "var(--color-primary)" : "color-mix(in srgb, var(--color-primary) 45%, white)" }}
                    />
                  </div>
                  <span className={`w-24 shrink-0 text-right text-sm ${low ? "text-gray-400" : "text-gray-900 font-semibold"}`}>
                    {a.orders} {a.orders === 1 ? "order" : "orders"}
                  </span>
                  <span className="hidden sm:block w-20 shrink-0 text-right text-xs text-gray-500">{money(a.revenue)}</span>
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      {/* ===== Recent orders + top products ===== */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        <Card title="Recent orders" sub="Latest 5" className="xl:col-span-3" action={<ViewAll href="/dashboard/admin/orders" />}>
          {loading ? (
            <Skeleton className="h-60" />
          ) : !d?.recentOrders.length ? (
            <p className="py-10 text-center text-sm text-gray-400">No orders yet</p>
          ) : (
            <ul className="divide-y divide-gray-100 -my-2">
              {d.recentOrders.map((o) => (
                <li key={o.orderNumber} className="py-3 flex items-center gap-3">
                  <div className="w-10 h-10 shrink-0 rounded-full bg-gray-50 flex items-center justify-center text-gray-400">
                    <FiFileText size={17} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-semibold text-gray-900 whitespace-nowrap">{o.orderNumber}</span>
                      <span className="text-[11px] text-gray-400 whitespace-nowrap">{timeAgo(o.createdAt)}</span>
                    </div>
                    <p className="text-xs text-gray-500 truncate">
                      {o.customerName}
                      {o.customerPhone ? ` · ${o.customerPhone}` : ""}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold text-gray-900">{money(o.amount)}</p>
                    <p className="text-[11px] text-gray-400 uppercase">{o.paymentMethod === "cod" ? "COD" : o.paymentMethod}</p>
                  </div>
                  <span className={`shrink-0 w-28 text-center px-2 py-1 rounded-full text-[11px] font-semibold ${STATUS_STYLE[o.status] || "bg-gray-100 text-gray-600"}`}>
                    {label(o.status)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Top products" sub={`By quantity sold · ${rangeLabel}`} className="xl:col-span-2" action={<ViewAll href="/dashboard/admin/products" />}>
          {loading ? (
            <Skeleton className="h-60" />
          ) : !d?.topProducts.length ? (
            <p className="py-10 text-center text-sm text-gray-400">No sales in this period</p>
          ) : (
            <ol className="space-y-3">
              {d.topProducts.map((p, i) => (
                <li key={p._id} className="flex items-center gap-3">
                  <span className={`w-6 text-center text-xs font-bold ${i === 0 ? "text-[var(--color-primary)]" : "text-gray-400"}`}>{i + 1}</span>
                  <div className="w-11 h-11 shrink-0 rounded-lg border border-gray-100 bg-white overflow-hidden flex items-center justify-center">
                    {p.thumbnail ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={p.thumbnail} alt="" className="w-full h-full object-contain" />
                    ) : (
                      <FiShoppingBag className="text-gray-300" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-gray-900 truncate">{p.productName}</p>
                    <p className="text-xs text-gray-500">{num(p.totalSold)} sold</p>
                  </div>
                  <span className="text-sm font-semibold text-gray-900">{money(p.totalRevenue)}</span>
                </li>
              ))}
            </ol>
          )}
        </Card>
      </div>

      {/* ===== Top categories ===== */}
      {!loading && !!d?.topCategories.length && (
        <Card title="Top categories" sub={`By revenue · ${rangeLabel}`} action={<ViewAll href="/dashboard/admin/categories" />}>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {d.topCategories.map((c) => (
              <div key={c._id} className="rounded-xl border border-gray-100 p-3">
                <p className="text-sm font-semibold text-gray-900 truncate">{c.categoryName}</p>
                <p className="text-lg font-bold text-[var(--color-primary)] mt-1">{money(c.totalRevenue)}</p>
                <p className="text-xs text-gray-500">{num(c.totalSold)} sold</p>
              </div>
            ))}
          </div>
        </Card>
      )}

      <p className="text-center text-xs text-gray-400 flex items-center justify-center gap-1.5">
        <FiTruck size={12} /> {num(d?.riderStats.totalDeliveries)} deliveries by {num(d?.summary.totalRiders)} riders all time
        <FiMessageSquare size={12} className="ml-3" /> Updates every 30 seconds
      </p>
    </div>
  );
};

export default AdminDashboard;
