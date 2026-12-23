"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { FiEdit2, FiPlus, FiShield, FiTrash2, FiUserPlus, FiUsers, FiX } from "react-icons/fi";
import {
  IPermissionSection,
  IStaffRole,
  IStaffUser,
  useCreateStaffMutation,
  useDeleteStaffRoleMutation,
  useGetMeQuery,
  useGetPermissionSectionsQuery,
  useGetStaffQuery,
  useGetStaffRolesQuery,
  usePromoteToStaffMutation,
  useRemoveStaffMutation,
  useSaveStaffRoleMutation,
  useUpdateStaffMutation,
} from "@/redux/api/staffApi";

type Level = "none" | "view" | "manage";

const errorText = (e: unknown, fallback: string) =>
  (e as { data?: { message?: string } })?.data?.message || fallback;

const input =
  "w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/30 focus:border-[var(--color-primary)]";
const primaryBtn =
  "inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[var(--color-primary)] text-[#F6F3EC] text-sm font-semibold disabled:opacity-50";
const ghostBtn =
  "inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full border border-gray-200 text-sm font-semibold text-gray-700 hover:bg-gray-50";

const levelOf = (perms: string[], key: string): Level =>
  perms.includes(`${key}:manage`) ? "manage" : perms.includes(`${key}:view`) ? "view" : "none";

// Staff আর তাদের role: শুধু মূল admin এই page দেখে
export default function StaffPage() {
  const [tab, setTab] = useState<"staff" | "roles">("staff");
  const { data: rolesRes } = useGetStaffRolesQuery();
  const { data: sectionsRes } = useGetPermissionSectionsQuery();
  const roles = rolesRes?.data || [];
  const sections = sectionsRes?.data || [];

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-gray-100 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <FiShield /> Staff &amp; Roles
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Add people to the dashboard and choose what each role can see or change.
          </p>
        </div>
        <div className="flex gap-1 p-1 rounded-full bg-gray-100">
          {(["staff", "roles"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`px-4 py-1.5 rounded-full text-sm font-semibold ${tab === t ? "bg-white text-gray-900 shadow-sm" : "text-gray-500"}`}
            >
              {t === "staff" ? "Staff" : `Roles (${roles.length})`}
            </button>
          ))}
        </div>
      </div>

      {tab === "staff" ? <StaffTab roles={roles} /> : <RolesTab roles={roles} sections={sections} />}
    </div>
  );
}

/* ---------------- Staff ---------------- */

function StaffTab({ roles }: { roles: IStaffRole[] }) {
  const { data, isLoading } = useGetStaffQuery();
  const { data: meRes } = useGetMeQuery();
  const [updateStaff] = useUpdateStaffMutation();
  const [removeStaff] = useRemoveStaffMutation();
  const [adding, setAdding] = useState(false);
  const people = data?.data || [];

  const change = async (u: IStaffUser, body: { roleId?: string; status?: "active" | "blocked" }, done: string) => {
    try {
      await updateStaff({ id: u._id, ...body }).unwrap();
      toast.success(done);
    } catch (e) {
      toast.error(errorText(e, "Could not update"));
    }
  };

  const remove = async (u: IStaffUser) => {
    if (!confirm(`Remove ${u.firstName} from staff? Their account stays as a normal customer.`)) return;
    try {
      await removeStaff(u._id).unwrap();
      toast.success("Removed from staff");
    } catch (e) {
      toast.error(errorText(e, "Could not remove"));
    }
  };

  return (
    <div className="space-y-4">
      {adding ? (
        <AddStaff roles={roles} onClose={() => setAdding(false)} />
      ) : (
        <div className="flex justify-end">
          <button type="button" className={primaryBtn} onClick={() => setAdding(true)} disabled={roles.length === 0}>
            <FiUserPlus /> Add staff
          </button>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        {isLoading ? (
          <p className="p-8 text-center text-gray-400">Loading...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-500 text-left">
                <tr>
                  <th className="px-5 py-3 font-semibold">Person</th>
                  <th className="px-5 py-3 font-semibold">Role</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {people.map((u) => {
                  const isAdmin = u.role === "admin";
                  const isMe = meRes?.data?._id === u._id;
                  return (
                    <tr key={u._id}>
                      <td className="px-5 py-3">
                        <p className="font-semibold text-gray-900">
                          {u.firstName} {u.lastName} {isMe && <span className="text-xs text-gray-400">(you)</span>}
                        </p>
                        <p className="text-gray-500">{u.email}</p>
                      </td>
                      <td className="px-5 py-3">
                        {isAdmin ? (
                          <span className="px-3 py-1 rounded-full bg-[var(--color-primary)] text-[#F6F3EC] text-xs font-semibold">
                            Super Admin
                          </span>
                        ) : (
                          <select
                            className="px-3 py-1.5 rounded-full border border-gray-200 bg-white text-sm"
                            value={u.staffRole?._id || ""}
                            onChange={(e) => change(u, { roleId: e.target.value }, "Role changed")}
                            aria-label={`Role of ${u.firstName}`}
                          >
                            {!u.staffRole && <option value="">No role</option>}
                            {roles.map((r) => (
                              <option key={r._id} value={r._id}>
                                {r.name}
                              </option>
                            ))}
                          </select>
                        )}
                      </td>
                      <td className="px-5 py-3">
                        {isAdmin ? (
                          <span className="text-gray-400">—</span>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              change(
                                u,
                                { status: u.status === "active" ? "blocked" : "active" },
                                u.status === "active" ? "Staff blocked" : "Staff unblocked",
                              )
                            }
                            className={`px-3 py-1 rounded-full text-xs font-semibold ${
                              u.status === "active" ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"
                            }`}
                            title="Click to change"
                          >
                            {u.status === "active" ? "Active" : "Blocked"}
                          </button>
                        )}
                      </td>
                      <td className="px-5 py-3 text-right">
                        {!isAdmin && (
                          <button
                            type="button"
                            onClick={() => remove(u)}
                            className="p-2 rounded-full text-gray-400 hover:text-red-600 hover:bg-red-50"
                            aria-label={`Remove ${u.firstName} from staff`}
                          >
                            <FiTrash2 />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {people.length <= 1 && (
              <p className="px-5 py-6 text-center text-gray-400 text-sm">No staff yet. Use “Add staff”.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function AddStaff({ roles, onClose }: { roles: IStaffRole[]; onClose: () => void }) {
  const [mode, setMode] = useState<"new" | "existing">("new");
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", phoneNumber: "", password: "", roleId: roles[0]?._id || "" });
  const [createStaff, { isLoading: creating }] = useCreateStaffMutation();
  const [promote, { isLoading: promoting }] = usePromoteToStaffMutation();
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm({ ...form, [k]: e.target.value });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (mode === "new") {
        await createStaff({ ...form, phoneNumber: form.phoneNumber || undefined }).unwrap();
        toast.success("Staff account created");
      } else {
        await promote({ email: form.email, roleId: form.roleId }).unwrap();
        toast.success("User is now staff");
      }
      onClose();
    } catch (err) {
      toast.error(errorText(err, "Could not add staff"));
    }
  };

  return (
    <form onSubmit={submit} className="bg-white rounded-2xl border border-gray-100 p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1 p-1 rounded-full bg-gray-100">
          <button
            type="button"
            onClick={() => setMode("new")}
            className={`px-4 py-1.5 rounded-full text-sm font-semibold ${mode === "new" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500"}`}
          >
            New account
          </button>
          <button
            type="button"
            onClick={() => setMode("existing")}
            className={`px-4 py-1.5 rounded-full text-sm font-semibold ${mode === "existing" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500"}`}
          >
            Make existing user staff
          </button>
        </div>
        <button type="button" onClick={onClose} className="p-2 rounded-full text-gray-400 hover:bg-gray-100" aria-label="Close">
          <FiX />
        </button>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        {mode === "new" && (
          <>
            <label className="space-y-1.5 text-sm font-medium text-gray-700">
              First name
              <input className={input} value={form.firstName} onChange={set("firstName")} required />
            </label>
            <label className="space-y-1.5 text-sm font-medium text-gray-700">
              Last name
              <input className={input} value={form.lastName} onChange={set("lastName")} required />
            </label>
          </>
        )}
        <label className="space-y-1.5 text-sm font-medium text-gray-700">
          Email
          <input type="email" className={input} value={form.email} onChange={set("email")} required />
          {mode === "existing" && (
            <span className="block text-xs font-normal text-gray-400">The email they use on the website.</span>
          )}
        </label>
        {mode === "new" && (
          <>
            <label className="space-y-1.5 text-sm font-medium text-gray-700">
              Phone (optional)
              <input className={input} value={form.phoneNumber} onChange={set("phoneNumber")} />
            </label>
            <label className="space-y-1.5 text-sm font-medium text-gray-700">
              Password
              <input
                type="password"
                className={input}
                value={form.password}
                onChange={set("password")}
                minLength={8}
                autoComplete="new-password"
                required
              />
              <span className="block text-xs font-normal text-gray-400">At least 8 characters. Share it with them privately.</span>
            </label>
          </>
        )}
        <label className="space-y-1.5 text-sm font-medium text-gray-700">
          Role
          <select className={input} value={form.roleId} onChange={set("roleId")} required>
            {roles.map((r) => (
              <option key={r._id} value={r._id}>
                {r.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex justify-end gap-2">
        <button type="button" className={ghostBtn} onClick={onClose}>
          Cancel
        </button>
        <button type="submit" className={primaryBtn} disabled={creating || promoting}>
          <FiPlus /> {mode === "new" ? "Create staff" : "Make staff"}
        </button>
      </div>
    </form>
  );
}

/* ---------------- Roles ---------------- */

function RolesTab({ roles, sections }: { roles: IStaffRole[]; sections: IPermissionSection[] }) {
  const [editing, setEditing] = useState<Partial<IStaffRole> | null>(null);
  const [deleteRole] = useDeleteStaffRoleMutation();

  const remove = async (r: IStaffRole) => {
    if (!confirm(`Delete the role “${r.name}”?`)) return;
    try {
      await deleteRole(r._id).unwrap();
      toast.success("Role deleted");
    } catch (e) {
      toast.error(errorText(e, "Could not delete the role"));
    }
  };

  if (editing) {
    return (
      <RoleForm
        key={editing._id || "new"}
        initial={editing}
        sections={sections}
        onClose={() => setEditing(null)}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button type="button" className={primaryBtn} onClick={() => setEditing({ name: "", description: "", permissions: [] })}>
          <FiPlus /> New role
        </button>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        {roles.map((r) => (
          <div key={r._id} className="bg-white rounded-2xl border border-gray-100 p-5 flex flex-col gap-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-bold text-gray-900">{r.name}</h3>
                {r.description && <p className="text-sm text-gray-500 mt-0.5">{r.description}</p>}
              </div>
              <span className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-gray-100 text-xs font-semibold text-gray-600">
                <FiUsers size={12} /> {r.staffCount || 0}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {sections.map((s) => {
                const level = levelOf(r.permissions, s.key);
                if (level === "none") return null;
                return (
                  <span
                    key={s.key}
                    className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                      level === "manage" ? "bg-green-100 text-[var(--color-primary)]" : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {s.label.split(",")[0]} · {level === "manage" ? "Manage" : "View"}
                  </span>
                );
              })}
              {r.permissions.length === 0 && <span className="text-xs text-gray-400">No access yet</span>}
            </div>
            <div className="flex gap-2 mt-auto pt-2">
              <button type="button" className={ghostBtn} onClick={() => setEditing(r)}>
                <FiEdit2 /> Edit
              </button>
              <button
                type="button"
                className="p-2 rounded-full text-gray-400 hover:text-red-600 hover:bg-red-50"
                onClick={() => remove(r)}
                aria-label={`Delete ${r.name}`}
              >
                <FiTrash2 />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function RoleForm({
  initial,
  sections,
  onClose,
}: {
  initial: Partial<IStaffRole>;
  sections: IPermissionSection[];
  onClose: () => void;
}) {
  const [name, setName] = useState(initial.name || "");
  const [description, setDescription] = useState(initial.description || "");
  const [levels, setLevels] = useState<Record<string, Level>>(() =>
    Object.fromEntries(sections.map((s) => [s.key, levelOf(initial.permissions || [], s.key)])),
  );
  const [saveRole, { isLoading }] = useSaveStaffRoleMutation();

  const setAll = (level: Level) => setLevels(Object.fromEntries(sections.map((s) => [s.key, level])));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const permissions = Object.entries(levels)
      .filter(([, l]) => l !== "none")
      .map(([k, l]) => `${k}:${l}`);
    try {
      await saveRole({ _id: initial._id, name, description, permissions }).unwrap();
      toast.success(initial._id ? "Role updated" : "Role created");
      onClose();
    } catch (err) {
      toast.error(errorText(err, "Could not save the role"));
    }
  };

  return (
    <form onSubmit={submit} className="bg-white rounded-2xl border border-gray-100 p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-900">{initial._id ? "Edit role" : "New role"}</h2>
        <button type="button" onClick={onClose} className="p-2 rounded-full text-gray-400 hover:bg-gray-100" aria-label="Close">
          <FiX />
        </button>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <label className="space-y-1.5 text-sm font-medium text-gray-700">
          Role name
          <input className={input} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Order manager" required />
        </label>
        <label className="space-y-1.5 text-sm font-medium text-gray-700">
          Description (optional)
          <input className={input} value={description} onChange={(e) => setDescription(e.target.value)} />
        </label>
      </div>

      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <p className="text-sm font-semibold text-gray-900">What can this role do?</p>
          <div className="flex gap-2 text-xs">
            <button type="button" className="text-gray-500 hover:text-gray-900" onClick={() => setAll("none")}>
              None
            </button>
            <button type="button" className="text-gray-500 hover:text-gray-900" onClick={() => setAll("view")}>
              View all
            </button>
            <button type="button" className="text-gray-500 hover:text-gray-900" onClick={() => setAll("manage")}>
              Manage all
            </button>
          </div>
        </div>
        <div className="border border-gray-100 rounded-2xl divide-y divide-gray-100">
          {sections.map((s) => (
            <div key={s.key} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
              <span className="text-sm text-gray-800">{s.label}</span>
              <div className="flex gap-1 p-1 rounded-full bg-gray-100" role="radiogroup" aria-label={s.label}>
                {(["none", "view", "manage"] as const).map((l) => (
                  <button
                    key={l}
                    type="button"
                    role="radio"
                    aria-checked={levels[s.key] === l}
                    onClick={() => setLevels({ ...levels, [s.key]: l })}
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      levels[s.key] === l
                        ? l === "manage"
                          ? "bg-[var(--color-primary)] text-[#F6F3EC]"
                          : "bg-white text-gray-900 shadow-sm"
                        : "text-gray-500"
                    }`}
                  >
                    {l === "none" ? "No access" : l === "view" ? "View" : "Manage"}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
        <p className="text-xs text-gray-400 mt-2">
          View = can open and read. Manage = can also add, edit and delete. Only you (Super Admin) can manage staff and roles.
        </p>
      </div>

      <div className="flex justify-end gap-2">
        <button type="button" className={ghostBtn} onClick={onClose}>
          Cancel
        </button>
        <button type="submit" className={primaryBtn} disabled={isLoading}>
          Save role
        </button>
      </div>
    </form>
  );
}
