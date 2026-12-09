"use client";

import { useState } from "react";
import { toast } from "react-hot-toast";
import { FiCheck, FiClock, FiDollarSign, FiSend, FiX } from "react-icons/fi";
import {
  useApprovePayoutMutation,
  useGetAllPayoutRequestsQuery,
  useMarkPayoutAsPaidMutation,
  useRejectPayoutMutation,
} from "@/redux/api/riderPayoutApi";

const STATUS_TABS = [
  { value: "", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "paid", label: "Paid" },
  { value: "rejected", label: "Rejected" },
];

const statusBadge: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-700",
  approved: "bg-blue-100 text-blue-700",
  paid: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-700",
};

const money = (n: number) => `৳${Number(n || 0).toLocaleString("en-BD")}`;
const fmtDate = (d?: string) =>
  d ? new Date(d).toLocaleString("en-GB", { timeZone: "Asia/Dhaka", dateStyle: "medium", timeStyle: "short" }) : "—";

type ModalState = { type: "paid" | "reject"; payout: any } | null;

const RiderPayoutsPage = () => {
  const [status, setStatus] = useState("pending");
  const [page, setPage] = useState(1);
  const [modal, setModal] = useState<ModalState>(null);
  const [inputValue, setInputValue] = useState("");

  const { data, isLoading, isFetching } = useGetAllPayoutRequestsQuery({
    status: status || undefined,
    page,
    limit: 10,
  });
  const [approvePayout, { isLoading: approving }] = useApprovePayoutMutation();
  const [markPaid, { isLoading: paying }] = useMarkPayoutAsPaidMutation();
  const [rejectPayout, { isLoading: rejecting }] = useRejectPayoutMutation();

  const payouts = (data as any)?.data?.data || [];
  const meta = (data as any)?.data?.meta || { total: 0, totalPage: 1 };
  const summary = (data as any)?.data?.summary || {};

  const run = async (fn: () => Promise<any>, ok: string) => {
    try {
      await fn();
      toast.success(ok);
      setModal(null);
      setInputValue("");
    } catch (err: any) {
      toast.error(err?.data?.message || "Something went wrong");
    }
  };

  const cards = [
    { label: "Pending", value: summary.totalPending, sub: `${summary.pendingCount || 0} request`, color: "text-yellow-600", icon: FiClock },
    { label: "Approved (পাঠানো বাকি)", value: summary.totalApproved, sub: `${summary.approvedCount || 0} request`, color: "text-blue-600", icon: FiCheck },
    { label: "Paid", value: summary.totalPaid, color: "text-green-600", icon: FiDollarSign },
    { label: "Rejected", value: summary.totalRejected, color: "text-red-600", icon: FiX },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-md border border-gray-200 shadow-sm">
        <h1 className="text-2xl font-bold text-gray-800">Rider Payouts</h1>
        <p className="text-sm text-gray-500 mt-1">
          Rider-দের টাকা তোলার request — approve করুন, টাকা পাঠিয়ে Paid করুন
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
                {c.sub && <p className="text-xs text-gray-400">{c.sub}</p>}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-md border border-gray-200 shadow-sm">
        <div className="flex flex-wrap gap-2 p-4 border-b border-gray-100">
          {STATUS_TABS.map((t) => (
            <button
              key={t.value}
              type="button"
              onClick={() => {
                setStatus(t.value);
                setPage(1);
              }}
              className={`px-4 py-2 rounded-md text-sm font-semibold transition-all ${
                status === t.value
                  ? "bg-[var(--color-primary)] text-white"
                  : "bg-gray-50 text-gray-600 hover:bg-gray-100"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
              <tr>
                <th className="px-4 py-3 text-left">Rider</th>
                <th className="px-4 py-3 text-left">Amount</th>
                <th className="px-4 py-3 text-left">Account</th>
                <th className="px-4 py-3 text-left">Requested</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-gray-400">Loading...</td>
                </tr>
              ) : payouts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-gray-400">কোনো request নেই</td>
                </tr>
              ) : (
                payouts.map((p: any) => (
                  <tr key={p._id} className={isFetching ? "opacity-60" : ""}>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-gray-800">{p.riderID?.fullName || "—"}</p>
                      <p className="text-xs text-gray-500">{p.riderID?.phone}</p>
                      {p.riderID?.cashInHand > 0 && (
                        <p className="text-xs text-orange-600 font-medium">
                          হাতে COD নগদ: {money(p.riderID.cashInHand)}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3 font-bold text-gray-800">{money(p.amount)}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium uppercase text-gray-700">{p.paymentMethod}</p>
                      <p className="text-xs text-gray-500">{p.accountNumber}</p>
                      {p.transactionRef && <p className="text-xs text-green-600">Ref: {p.transactionRef}</p>}
                    </td>
                    <td className="px-4 py-3 text-gray-600">{fmtDate(p.requestedAt || p.createdAt)}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${statusBadge[p.status] || ""}`}>
                        {p.status}
                      </span>
                      {p.rejectedReason && <p className="text-xs text-red-500 mt-1">{p.rejectedReason}</p>}
                      {p.paidAt && <p className="text-xs text-gray-400 mt-1">{fmtDate(p.paidAt)}</p>}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        {p.status === "pending" && (
                          <button
                            type="button"
                            disabled={approving}
                            onClick={() => run(() => approvePayout(p._id).unwrap(), "Approved")}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-semibold bg-blue-50 text-blue-700 hover:bg-blue-100 disabled:opacity-50"
                          >
                            <FiCheck /> Approve
                          </button>
                        )}
                        {p.status === "approved" && (
                          <button
                            type="button"
                            onClick={() => setModal({ type: "paid", payout: p })}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-semibold bg-green-50 text-green-700 hover:bg-green-100"
                          >
                            <FiSend /> Mark Paid
                          </button>
                        )}
                        {(p.status === "pending" || p.status === "approved") && (
                          <button
                            type="button"
                            onClick={() => setModal({ type: "reject", payout: p })}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-semibold bg-red-50 text-red-600 hover:bg-red-100"
                          >
                            <FiX /> Reject
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {meta.totalPage > 1 && (
          <div className="flex items-center justify-between p-4 border-t border-gray-100 text-sm">
            <span className="text-gray-500">মোট {meta.total}টা</span>
            <div className="flex gap-2">
              <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)} className="px-3 py-1.5 rounded-md border border-gray-200 disabled:opacity-40">
                Prev
              </button>
              <span className="px-3 py-1.5">{page} / {meta.totalPage}</span>
              <button type="button" disabled={page >= meta.totalPage} onClick={() => setPage(page + 1)} className="px-3 py-1.5 rounded-md border border-gray-200 disabled:opacity-40">
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-md shadow-xl w-full max-w-md p-6 space-y-4">
            <h2 className="text-lg font-bold text-gray-800">
              {modal.type === "paid" ? "টাকা পাঠানো হয়েছে?" : "Request reject করুন"}
            </h2>
            <p className="text-sm text-gray-600">
              {modal.payout.riderID?.fullName} — <b>{money(modal.payout.amount)}</b> ({modal.payout.paymentMethod}{" "}
              {modal.payout.accountNumber})
            </p>
            {modal.type === "reject" && (
              <p className="text-xs text-gray-500">টাকা rider-এর balance এ ফেরত যাবে।</p>
            )}
            <div className="input">
              <input
                className="w-full outline-none text-sm"
                placeholder={modal.type === "paid" ? "Transaction ID (bKash/Nagad TrxID)" : "কারণ লিখুন *"}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setModal(null);
                  setInputValue("");
                }}
                className="px-4 py-2 rounded-md text-sm font-semibold bg-gray-100 text-gray-600"
              >
                Cancel
              </button>
              {modal.type === "paid" ? (
                <button
                  type="button"
                  disabled={paying}
                  onClick={() =>
                    run(
                      () => markPaid({ payoutId: modal.payout._id, transactionRef: inputValue.trim() || undefined }).unwrap(),
                      "Marked as paid",
                    )
                  }
                  className="px-4 py-2 rounded-md text-sm font-semibold bg-[var(--color-primary)] text-white disabled:opacity-50"
                >
                  Confirm Paid
                </button>
              ) : (
                <button
                  type="button"
                  disabled={rejecting || !inputValue.trim()}
                  onClick={() =>
                    run(() => rejectPayout({ payoutId: modal.payout._id, reason: inputValue.trim() }).unwrap(), "Rejected")
                  }
                  className="px-4 py-2 rounded-md text-sm font-semibold bg-red-600 text-white disabled:opacity-50"
                >
                  Reject
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RiderPayoutsPage;
