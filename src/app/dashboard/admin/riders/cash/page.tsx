"use client";

import { useState } from "react";
import { toast } from "react-hot-toast";
import { FiDollarSign, FiDownload, FiList, FiSearch, FiTruck, FiX } from "react-icons/fi";
import {
  useGetRiderCashSummaryQuery,
  useGetRiderLedgerQuery,
  useRecordRiderCashDepositMutation,
} from "@/redux/api/riderPayoutApi";

const money = (n: number) => `৳${Number(n || 0).toLocaleString("en-BD")}`;
const fmtDate = (d?: string) =>
  d ? new Date(d).toLocaleString("en-GB", { timeZone: "Asia/Dhaka", dateStyle: "medium", timeStyle: "short" }) : "—";

const LEDGER_LABEL: Record<string, string> = {
  delivery_earning: "Delivery earning",
  payout_requested: "Payout request",
  payout_rejected: "Payout rejected (ফেরত)",
  payout_paid: "Payout paid",
  cod_collected: "COD নগদ নিয়েছে",
  cash_deposited: "নগদ জমা দিয়েছে",
  adjustment: "Adjustment",
};

// ===== একজন rider এর ledger =====
const LedgerDrawer = ({ rider, onClose }: { rider: any; onClose: () => void }) => {
  const [account, setAccount] = useState<"" | "cash" | "earning">("cash");
  const { data, isLoading } = useGetRiderLedgerQuery({ riderId: rider._id, account: account || undefined, limit: 50 });
  const entries = (data as any)?.data?.data || [];

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40">
      <div className="bg-white w-full max-w-xl h-full overflow-y-auto shadow-xl">
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <div>
            <h2 className="text-lg font-bold text-gray-800">{rider.fullName}</h2>
            <p className="text-xs text-gray-500">{rider.phone}</p>
          </div>
          <button type="button" onClick={onClose} className="p-2 rounded-md hover:bg-gray-100">
            <FiX />
          </button>
        </div>
        <div className="flex gap-2 p-4">
          {[
            { v: "cash", l: "COD নগদ" },
            { v: "earning", l: "Earning" },
            { v: "", l: "সব" },
          ].map((t) => (
            <button
              key={t.v}
              type="button"
              onClick={() => setAccount(t.v as any)}
              className={`px-4 py-2 rounded-md text-sm font-semibold ${
                account === t.v ? "bg-[var(--color-primary)] text-white" : "bg-gray-50 text-gray-600"
              }`}
            >
              {t.l}
            </button>
          ))}
        </div>
        <div className="divide-y divide-gray-100">
          {isLoading ? (
            <p className="p-6 text-center text-gray-400 text-sm">Loading...</p>
          ) : entries.length === 0 ? (
            <p className="p-6 text-center text-gray-400 text-sm">কোনো লেনদেন নেই</p>
          ) : (
            entries.map((e: any) => (
              <div key={e._id} className="flex items-start justify-between px-5 py-3 text-sm">
                <div>
                  <p className="font-semibold text-gray-700">{LEDGER_LABEL[e.type] || e.type}</p>
                  <p className="text-xs text-gray-400">
                    {fmtDate(e.createdAt)}
                    {e.orderNumber ? ` · #${e.orderNumber}` : ""}
                  </p>
                  {e.note && <p className="text-xs text-gray-500 mt-0.5">{e.note}</p>}
                </div>
                <div className="text-right">
                  <p className={`font-bold ${e.amount > 0 ? "text-green-600" : e.amount < 0 ? "text-red-600" : "text-gray-500"}`}>
                    {e.amount > 0 ? "+" : ""}
                    {money(e.amount)}
                  </p>
                  {e.balanceAfter !== undefined && (
                    <p className="text-xs text-gray-400">Balance {money(e.balanceAfter)}</p>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

const RiderCashPage = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [onlyDue, setOnlyDue] = useState(true);
  const [depositFor, setDepositFor] = useState<any>(null);
  const [ledgerFor, setLedgerFor] = useState<any>(null);
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");

  const { data, isLoading } = useGetRiderCashSummaryQuery({
    searchTerm: searchTerm || undefined,
    onlyDue: onlyDue ? "true" : undefined,
  });
  const [recordDeposit, { isLoading: saving }] = useRecordRiderCashDepositMutation();

  const totals = (data as any)?.data?.totals || {};
  const riders = (data as any)?.data?.data || [];

  const submitDeposit = async () => {
    const value = Number(amount);
    if (!Number.isFinite(value) || value <= 0) return toast.error("সঠিক amount দিন");
    if (value > (depositFor?.cashInHand || 0)) return toast.error("হাতে যা আছে তার বেশি জমা নেওয়া যাবে না");
    try {
      await recordDeposit({ riderId: depositFor._id, amount: value, note: note.trim() || undefined }).unwrap();
      toast.success("জমা রেকর্ড হয়েছে");
      setDepositFor(null);
      setAmount("");
      setNote("");
    } catch (err: any) {
      toast.error(err?.data?.message || "Something went wrong");
    }
  };

  const cards = [
    { label: "Rider-দের হাতে নগদ", value: totals.cashInHand, color: "text-orange-600", icon: FiTruck },
    { label: "মোট COD collected", value: totals.totalCashCollected, color: "text-gray-800", icon: FiDollarSign },
    { label: "মোট জমা হয়েছে", value: totals.totalCashDeposited, color: "text-green-600", icon: FiDownload },
    { label: "Rider-দের পাওনা (earning)", value: totals.pendingPayout, color: "text-blue-600", icon: FiList },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-md border border-gray-200 shadow-sm">
        <h1 className="text-2xl font-bold text-gray-800">Rider COD Cash</h1>
        <p className="text-sm text-gray-500 mt-1">
          Cash on delivery-র নগদ কোন rider এর হাতে কত আছে — জমা নিলে এখানে রেকর্ড করুন
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => (
          <div key={c.label} className="bg-white border border-gray-200 rounded-md p-5 shadow-sm">
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-md bg-white shadow-sm ${c.color}`}>
                <c.icon size={22} />
              </div>
              <div>
                <p className={`text-2xl font-bold ${c.color} leading-none`}>{money(c.value)}</p>
                <p className="text-xs font-semibold text-gray-500 mt-1 uppercase tracking-wider">{c.label}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-md border border-gray-200 shadow-sm">
        <div className="flex flex-col sm:flex-row gap-3 p-4 border-b border-gray-100">
          <div className="input flex-1">
            <FiSearch className="text-gray-400" />
            <input
              className="w-full outline-none text-sm"
              placeholder="নাম বা ফোন দিয়ে খুঁজুন"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <label className="flex items-center gap-2 text-sm text-gray-600">
            <input type="checkbox" checked={onlyDue} onChange={(e) => setOnlyDue(e.target.checked)} />
            শুধু যাদের হাতে নগদ আছে
          </label>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
              <tr>
                <th className="px-4 py-3 text-left">Rider</th>
                <th className="px-4 py-3 text-right">হাতে নগদ</th>
                <th className="px-4 py-3 text-right">মোট collected</th>
                <th className="px-4 py-3 text-right">মোট জমা</th>
                <th className="px-4 py-3 text-right">পাওনা earning</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-gray-400">Loading...</td>
                </tr>
              ) : riders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-gray-400">কোনো rider নেই</td>
                </tr>
              ) : (
                riders.map((r: any) => (
                  <tr key={r._id}>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-gray-800">{r.fullName}</p>
                      <p className="text-xs text-gray-500">
                        {r.phone} · {r.totalDeliveries || 0} delivery
                      </p>
                    </td>
                    <td className={`px-4 py-3 text-right font-bold ${r.cashInHand > 0 ? "text-orange-600" : "text-gray-400"}`}>
                      {money(r.cashInHand)}
                    </td>
                    <td className="px-4 py-3 text-right text-gray-600">{money(r.totalCashCollected)}</td>
                    <td className="px-4 py-3 text-right text-gray-600">{money(r.totalCashDeposited)}</td>
                    <td className="px-4 py-3 text-right text-blue-600 font-semibold">{money(r.pendingPayout)}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          disabled={!(r.cashInHand > 0)}
                          onClick={() => {
                            setDepositFor(r);
                            setAmount(String(r.cashInHand));
                          }}
                          className="px-3 py-1.5 rounded-md text-xs font-semibold bg-[var(--color-primary)] text-white disabled:opacity-40"
                        >
                          জমা নিন
                        </button>
                        <button
                          type="button"
                          onClick={() => setLedgerFor(r)}
                          className="px-3 py-1.5 rounded-md text-xs font-semibold bg-gray-100 text-gray-700 hover:bg-gray-200"
                        >
                          Ledger
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {depositFor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-md shadow-xl w-full max-w-md p-6 space-y-4">
            <h2 className="text-lg font-bold text-gray-800">নগদ জমা — {depositFor.fullName}</h2>
            <p className="text-sm text-gray-600">
              হাতে আছে: <b className="text-orange-600">{money(depositFor.cashInHand)}</b>
            </p>
            <div className="input">
              <span className="text-gray-400">৳</span>
              <input
                type="number"
                min={0}
                step="0.01"
                className="w-full outline-none text-sm"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                onWheel={(e) => (e.target as HTMLInputElement).blur()}
              />
            </div>
            <div className="input">
              <input
                className="w-full outline-none text-sm"
                placeholder="Note (ঐচ্ছিক) — যেমন: office এ জমা, bKash এ পাঠিয়েছে"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setDepositFor(null)} className="px-4 py-2 rounded-md text-sm font-semibold bg-gray-100 text-gray-600">
                Cancel
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={submitDeposit}
                className="px-4 py-2 rounded-md text-sm font-semibold bg-[var(--color-primary)] text-white disabled:opacity-50"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {ledgerFor && <LedgerDrawer rider={ledgerFor} onClose={() => setLedgerFor(null)} />}
    </div>
  );
};

export default RiderCashPage;
