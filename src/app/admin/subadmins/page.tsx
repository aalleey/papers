"use client";

import React, { useEffect, useState } from "react";
import {
  ShieldCheck,
  Plus,
  Edit2,
  Trash2,
  Check,
  X,
  RefreshCw,
  UserCheck,
  Lock,
  Mail,
  Phone,
  Eye,
  EyeOff,
  Sparkles,
  Power,
  AlertTriangle,
} from "lucide-react";
import {
  ADMIN_PERMISSION_META,
  ALL_ADMIN_PERMISSIONS,
  SUBADMIN_PRESETS,
  SUPER_ADMIN_EMAIL,
  SUPER_ADMIN_PHONE,
  type AdminPermissionKey,
} from "@/lib/admin-permissions";
import type { SubAdminRecord } from "@/lib/subadmins";

export default function AdminSubAdminsPage() {
  const [subadmins, setSubadmins] = useState<SubAdminRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [unauthorized, setUnauthorized] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Create / Edit Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<SubAdminRecord | null>(null);
  const [saving, setSaving] = useState(false);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [notes, setNotes] = useState("");
  const [permissions, setPermissions] = useState<AdminPermissionKey[]>([
    "questions",
    "import",
    "curriculum",
    "reports",
  ]);
  const [isActive, setIsActive] = useState(true);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  async function loadSubAdmins() {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch("/api/admin/subadmins", { cache: "no-store" });
      if (res.status === 403 || res.status === 401) {
        setUnauthorized(true);
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to load sub-admins");
      }
      setSubadmins(data.subadmins || []);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load sub-admins");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/admin/subadmins", { cache: "no-store" });
        if (!active) return;
        if (res.status === 403 || res.status === 401) {
          setUnauthorized(true);
          return;
        }
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Failed to load sub-admins");
        }
        if (active) setSubadmins(data.subadmins || []);
      } catch (err: unknown) {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to load sub-admins");
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  function openCreateModal() {
    setEditing(null);
    setFullName("");
    setEmail("");
    setPhone("");
    setPassword("");
    setShowPassword(false);
    setNotes("");
    setPermissions(["questions", "import", "curriculum", "reports"]);
    setIsActive(true);
    setError(null);
    setModalOpen(true);
  }

  function openEditModal(sub: SubAdminRecord) {
    setEditing(sub);
    setFullName(sub.fullName);
    setEmail(sub.email);
    setPhone(sub.phone || "");
    setPassword("");
    setShowPassword(false);
    setNotes(sub.notes || "");
    setPermissions(sub.permissions || []);
    setIsActive(sub.isActive);
    setError(null);
    setModalOpen(true);
  }

  function togglePermission(key: AdminPermissionKey) {
    setPermissions((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!fullName.trim() || !email.trim()) {
      setError("Full name and email are required.");
      return;
    }
    if (!editing && password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (editing && password && password.length < 6) {
      setError("New password must be at least 6 characters.");
      return;
    }
    if (permissions.length === 0) {
      setError("Please select at least 1 Admin Panel permission.");
      return;
    }

    try {
      setSaving(true);
      const url = editing ? `/api/admin/subadmins/${editing.id}` : "/api/admin/subadmins";
      const method = editing ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim() || null,
          ...(password ? { password } : {}),
          permissions,
          isActive,
          notes: notes.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || "Failed to save sub-admin");
      }

      setModalOpen(false);
      showToast(
        editing
          ? `Updated permissions for ${fullName.trim()}`
          : `Created Sub-Admin ${fullName.trim()}`
      );
      await loadSubAdmins();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save sub-admin");
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleActive(sub: SubAdminRecord) {
    try {
      const res = await fetch(`/api/admin/subadmins/${sub.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !sub.isActive }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update status");
      showToast(`${sub.fullName} is now ${!sub.isActive ? "Active" : "Disabled"}`);
      await loadSubAdmins();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to toggle status");
    }
  }

  async function handleDelete(sub: SubAdminRecord) {
    if (!confirm(`Delete Sub-Admin "${sub.fullName}" (${sub.email})?`)) return;
    try {
      const res = await fetch(`/api/admin/subadmins/${sub.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete sub-admin");
      showToast(`Deleted Sub-Admin ${sub.fullName}`);
      await loadSubAdmins();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to delete sub-admin");
    }
  }

  if (unauthorized) {
    return (
      <div className="max-w-xl mx-auto mt-12 p-6 rounded-3xl bg-white border border-rose-200 shadow-sm text-center space-y-3">
        <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
          <Lock className="w-6 h-6" />
        </div>
        <h1 className="text-xl font-black text-slate-900">Super Admin Access Required</h1>
        <p className="text-xs sm:text-sm text-slate-600">
          Only the Super Admin (<strong>{SUPER_ADMIN_EMAIL}</strong> /{" "}
          <strong className="font-mono">{SUPER_ADMIN_PHONE}</strong>) can create or modify Sub-Admins.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5 pb-10">
      {toast && (
        <div className="fixed top-4 right-4 z-[60] px-4 py-3 rounded-2xl bg-emerald-600 text-white text-xs sm:text-sm font-bold shadow-lg flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Header */}
      <div className="bg-white/95 backdrop-blur-xl p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200/80 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5 min-w-0">
          <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-600 to-emerald-500 text-white flex items-center justify-center shadow-sm shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-[10px] font-extrabold uppercase tracking-wider text-indigo-700">
              <span className="px-2 py-0.5 rounded-full bg-indigo-50 border border-indigo-200">
                Role-Based Access Control
              </span>
              <span className="text-slate-400">/</span>
              <span className="text-slate-500">Super Admin Only</span>
            </div>
            <h1 className="text-lg sm:text-2xl font-black text-slate-900 tracking-tight mt-0.5">
              Sub-Admins &amp; Staff Permissions
            </h1>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              Create staff sub-admin accounts with limited access to specific Admin Panel sections.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={loadSubAdmins}
            className="p-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 cursor-pointer"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-emerald-600" : ""}`} />
          </button>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-emerald-600 hover:from-indigo-500 hover:to-emerald-500 text-white text-xs font-extrabold shadow-sm cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Create Sub-Admin</span>
          </button>
        </div>
      </div>

      {/* Super Admin Identity Card */}
      <div className="p-4 sm:p-5 rounded-2xl sm:rounded-3xl bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 text-white border border-emerald-500/30 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-11 h-11 rounded-2xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5 text-emerald-300" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm sm:text-base font-black">Ali Khaliq</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-500 text-slate-950 dark:text-black">
                Super Admin
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-300 mt-1">
              <span className="inline-flex items-center gap-1">
                <Mail className="w-3.5 h-3.5 text-emerald-400" />
                {SUPER_ADMIN_EMAIL}
              </span>
              <span className="inline-flex items-center gap-1 font-mono">
                <Phone className="w-3.5 h-3.5 text-emerald-400" />
                {SUPER_ADMIN_PHONE}
              </span>
            </div>
          </div>
        </div>
        <div className="text-[11px] font-bold text-emerald-300 bg-white/10 px-3 py-1.5 rounded-xl border border-white/10 shrink-0">
          Unrestricted Access &bull; Can sign in with Email or Mobile
        </div>
      </div>

      {error && !modalOpen && (
        <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Sub-Admins Grid */}
      {loading ? (
        <div className="py-16 text-center bg-white rounded-3xl border border-slate-200">
          <RefreshCw className="w-7 h-7 animate-spin text-emerald-600 mx-auto mb-2" />
          <p className="text-xs font-bold text-slate-500">Loading sub-admin accounts...</p>
        </div>
      ) : subadmins.length === 0 ? (
        <div className="py-14 px-4 text-center bg-white rounded-3xl border border-dashed border-slate-300 space-y-3">
          <UserCheck className="w-10 h-10 text-slate-300 mx-auto" />
          <div>
            <h2 className="text-base font-black text-slate-800">No Sub-Admins Created Yet</h2>
            <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
              Create sub-admin accounts for data entry operators, customer support staff, or finance
              managers with access only to the sections you allow.
            </p>
          </div>
          <button
            type="button"
            onClick={openCreateModal}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create First Sub-Admin</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {subadmins.map((sub) => (
            <div
              key={sub.id}
              className={`rounded-3xl border p-5 bg-white dark:bg-[#0a0a0a] shadow-2xs flex flex-col justify-between gap-4 ${
                sub.isActive ? "border-slate-200/90 dark:border-white/12" : "border-rose-200 dark:border-rose-500/30 bg-rose-50/30 dark:bg-rose-500/10 opacity-85"
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-black text-slate-900 truncate">
                        {sub.fullName}
                      </h3>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                          sub.isActive
                            ? "bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300"
                            : "bg-rose-100 dark:bg-rose-500/20 text-rose-800 dark:text-rose-300"
                        }`}
                      >
                        {sub.isActive ? "Active" : "Disabled"}
                      </span>
                    </div>
                    <div className="text-xs text-slate-600 font-medium truncate mt-0.5">
                      {sub.email}
                    </div>
                    {sub.phone && (
                      <div className="text-xs font-mono text-slate-500 mt-0.5">{sub.phone}</div>
                    )}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                    Allowed Sections ({sub.permissions.length}/{ALL_ADMIN_PERMISSIONS.length})
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {sub.permissions.map((perm) => {
                      const meta = ADMIN_PERMISSION_META.find((m) => m.key === perm);
                      return (
                        <span
                          key={perm}
                          className="px-2 py-0.5 rounded-lg bg-indigo-50 dark:bg-indigo-500/15 text-indigo-800 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/30 text-[10px] font-bold"
                        >
                          {meta?.shortLabel || perm}
                        </span>
                      );
                    })}
                  </div>
                </div>

                {sub.notes && (
                  <p className="text-[11px] text-slate-500 bg-slate-50 rounded-xl p-2.5 border border-slate-100">
                    {sub.notes}
                  </p>
                )}
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => handleToggleActive(sub)}
                  className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border inline-flex items-center gap-1 cursor-pointer transition-colors ${
                    sub.isActive
                      ? "bg-amber-50 dark:bg-amber-500/15 hover:bg-amber-100 dark:hover:bg-amber-500/25 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-500/30"
                      : "bg-emerald-50 dark:bg-emerald-500/15 hover:bg-emerald-100 dark:hover:bg-emerald-500/25 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30"
                  }`}
                >
                  <Power className="w-3.5 h-3.5" />
                  <span>{sub.isActive ? "Disable" : "Enable"}</span>
                </button>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEditModal(sub)}
                    className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-[#141414] hover:bg-slate-200 dark:hover:bg-[#1f1f1f] text-slate-800 dark:text-slate-200 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(sub)}
                    className="p-1.5 rounded-xl bg-rose-50 dark:bg-rose-500/15 hover:bg-rose-100 dark:hover:bg-rose-500/25 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-500/30 cursor-pointer"
                    title="Delete Sub-Admin"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Sub-Admin Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 dark:bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
          onClick={() => setModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-[#0a0a0a] rounded-3xl border border-slate-200 dark:border-white/15 shadow-2xl max-w-2xl w-full overflow-hidden my-6"
          >
            <div className="px-6 py-4 bg-slate-900 dark:bg-[#111111] dark:border-b dark:border-white/10 text-white flex items-center justify-between">
              <div>
                <h2 className="text-base sm:text-lg font-black">
                  {editing ? `Edit Sub-Admin: ${editing.fullName}` : "Create New Sub-Admin"}
                </h2>
                <p className="text-[11px] text-slate-300">
                  Assign login credentials and choose exact Admin Panel sections they can access.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-5 sm:p-6 space-y-5 max-h-[80vh] overflow-y-auto">
              {error && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Full Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Bilal Ahmed"
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-emerald-500 outline-none font-semibold text-sm sm:text-xs"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Email <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="staff@paperwala.world"
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-emerald-500 outline-none font-semibold text-sm sm:text-xs"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Mobile / WhatsApp (Optional)
                  </label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0300-1234567"
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-emerald-500 outline-none font-semibold text-sm sm:text-xs"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {editing ? "New Password (leave blank to keep)" : "Password *"}{" "}
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      required={!editing}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={editing ? "Leave blank to keep current" : "Min 6 characters"}
                      className="w-full pl-3 pr-9 py-2.5 rounded-xl border border-slate-200 focus:border-emerald-500 outline-none font-semibold text-sm sm:text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Quick Presets */}
              <div className="space-y-2">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                  Quick Role Presets
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {SUBADMIN_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setPermissions([...preset.permissions])}
                      className="p-2.5 rounded-xl border border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/50 text-left transition-all cursor-pointer"
                    >
                      <div className="text-xs font-black text-slate-900">{preset.label}</div>
                      <div className="text-[10px] text-slate-500 mt-0.5 line-clamp-2">
                        {preset.description}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Granular Permissions */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                    Admin Panel Permissions ({permissions.length} selected)
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setPermissions(
                        permissions.length === ALL_ADMIN_PERMISSIONS.length
                          ? []
                          : [...ALL_ADMIN_PERMISSIONS]
                      )
                    }
                    className="text-[11px] font-bold text-indigo-700 hover:underline cursor-pointer"
                  >
                    {permissions.length === ALL_ADMIN_PERMISSIONS.length
                      ? "Clear all"
                      : "Select all"}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {ADMIN_PERMISSION_META.map((item) => {
                    const checked = permissions.includes(item.key);
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => togglePermission(item.key)}
                        className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-2.5 ${
                          checked
                            ? "bg-emerald-50/80 dark:bg-emerald-500/15 border-emerald-400 dark:border-emerald-500/50 ring-1 ring-emerald-400/40"
                            : "bg-white dark:bg-[#111111] border-slate-200 dark:border-white/12 hover:bg-slate-50 dark:hover:bg-[#181818]"
                        }`}
                      >
                        <div
                          className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5 border ${
                            checked
                              ? "bg-emerald-600 border-emerald-600 text-white"
                              : "bg-white dark:bg-[#0a0a0a] border-slate-300 dark:border-white/25"
                          }`}
                        >
                          {checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-black text-slate-900">{item.label}</div>
                          <div className="text-[10px] text-slate-500 leading-snug mt-0.5">
                            {item.description}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-100">
                <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="w-4 h-4 accent-emerald-600"
                  />
                  <span>Account Active (can log in immediately)</span>
                </label>

                <div className="flex items-center gap-2 justify-end">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-[#141414] hover:bg-slate-200 dark:hover:bg-[#1f1f1f] text-slate-700 dark:text-slate-200 text-xs font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black inline-flex items-center gap-1.5 shadow-sm disabled:opacity-50 cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                    <span>{saving ? "Saving..." : editing ? "Save Changes" : "Create Sub-Admin"}</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
