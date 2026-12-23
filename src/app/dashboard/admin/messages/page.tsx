"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { FiCheck, FiMail, FiPhone, FiTrash2 } from "react-icons/fi";
import {
  ContactStatus,
  IContactMessage,
  useDeleteContactMessageMutation,
  useGetContactMessagesQuery,
  useUpdateContactMessageMutation,
} from "@/redux/api/contactMessageApi";

const FILTERS: { value: ContactStatus | ""; label: string }[] = [
  { value: "", label: "All" },
  { value: "new", label: "New" },
  { value: "read", label: "Read" },
  { value: "replied", label: "Replied" },
];

const BADGE: Record<ContactStatus, string> = {
  new: "bg-amber-50 text-amber-700",
  read: "bg-gray-100 text-gray-600",
  replied: "bg-emerald-50 text-emerald-700",
};

// site এর Contact page থেকে আসা message
export default function MessagesPage() {
  const [status, setStatus] = useState<ContactStatus | "">("");
  const [page, setPage] = useState(1);
  const [openId, setOpenId] = useState<string | null>(null);
  const { data, isLoading, isError, refetch } = useGetContactMessagesQuery({ status, page });
  const [updateMessage] = useUpdateContactMessageMutation();
  const [deleteMessage] = useDeleteContactMessageMutation();

  const messages = data?.data || [];
  const meta = data?.meta;
  const pages = meta ? Math.max(1, Math.ceil(meta.total / meta.limit)) : 1;

  const setMessageStatus = async (m: IContactMessage, next: ContactStatus) => {
    try {
      await updateMessage({ id: m._id, status: next }).unwrap();
    } catch {
      toast.error("Could not update the message");
    }
  };

  const open = (m: IContactMessage) => {
    setOpenId(openId === m._id ? null : m._id);
    if (m.status === "new") setMessageStatus(m, "read");
  };

  const remove = async (m: IContactMessage) => {
    if (!confirm(`Delete the message from ${m.name}?`)) return;
    try {
      await deleteMessage(m._id).unwrap();
      toast.success("Message deleted");
    } catch {
      toast.error("Could not delete the message");
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-gray-100 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2"><FiMail /> Messages</h1>
          <p className="text-sm text-gray-500 mt-1">
            Sent from the Contact page{meta ? ` · ${meta.unread} new` : ""}
          </p>
        </div>
        <div className="flex gap-1 p-1 rounded-full bg-gray-100">
          {FILTERS.map((f) => (
            <button
              key={f.label}
              type="button"
              onClick={() => { setStatus(f.value); setPage(1); }}
              className={`px-4 py-1.5 rounded-full text-sm font-semibold ${status === f.value ? "bg-white text-gray-900 shadow-sm" : "text-gray-500"}`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        {isLoading ? (
          <p className="p-8 text-center text-sm text-gray-400">Loading messages…</p>
        ) : isError ? (
          <div className="p-8 text-center text-sm text-gray-500">
            Could not load messages. <button type="button" onClick={() => refetch()} className="font-semibold text-[var(--color-primary)]">Try again</button>
          </div>
        ) : messages.length === 0 ? (
          <p className="p-10 text-center text-sm text-gray-400">No messages{status ? ` marked “${status}”` : " yet"}.</p>
        ) : (
          <ul className="divide-y divide-gray-100">
            {messages.map((m) => {
              const expanded = openId === m._id;
              const reply = `mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject || "Your message"}`)}`;
              return (
                <li key={m._id} className={m.status === "new" ? "bg-[var(--color-page)]" : ""}>
                  <button type="button" onClick={() => open(m)} className="w-full text-left px-5 py-4 flex items-start gap-4">
                    <span className={`shrink-0 mt-0.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold capitalize ${BADGE[m.status]}`}>{m.status}</span>
                    <span className="flex-1 min-w-0">
                      <span className="flex flex-wrap items-baseline gap-x-2">
                        <b className="text-gray-900">{m.name}</b>
                        <span className="text-xs text-gray-500">{m.email}</span>
                      </span>
                      <span className="block text-sm text-gray-700 font-medium truncate">{m.subject || "No subject"}</span>
                      {!expanded && <span className="block text-sm text-gray-500 truncate">{m.message}</span>}
                    </span>
                    <span className="shrink-0 text-xs text-gray-400">{new Date(m.createdAt).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
                  </button>
                  {expanded && (
                    <div className="px-5 pb-5 pl-[92px] max-sm:pl-5 space-y-4">
                      <p className="text-sm text-gray-800 whitespace-pre-line leading-relaxed">{m.message}</p>
                      <div className="flex flex-wrap gap-2">
                        <a href={reply} onClick={() => setMessageStatus(m, "replied")} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold bg-[var(--color-primary)] text-white">
                          <FiMail size={14} /> Reply by email
                        </a>
                        {m.phone && (
                          <a href={`tel:${m.phone}`} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold border border-gray-200 text-gray-700">
                            <FiPhone size={14} /> {m.phone}
                          </a>
                        )}
                        {m.status !== "replied" && (
                          <button type="button" onClick={() => setMessageStatus(m, "replied")} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold border border-gray-200 text-gray-700">
                            <FiCheck size={14} /> Mark replied
                          </button>
                        )}
                        <button type="button" onClick={() => remove(m)} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold text-red-600 hover:bg-red-50">
                          <FiTrash2 size={14} /> Delete
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {pages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <button type="button" disabled={page === 1} onClick={() => setPage((p) => p - 1)} className="px-4 py-2 rounded-full border border-gray-200 text-sm font-semibold disabled:opacity-40">Previous</button>
          <span className="text-sm text-gray-500">{page} / {pages}</span>
          <button type="button" disabled={page === pages} onClick={() => setPage((p) => p + 1)} className="px-4 py-2 rounded-full border border-gray-200 text-sm font-semibold disabled:opacity-40">Next</button>
        </div>
      )}
    </div>
  );
}
