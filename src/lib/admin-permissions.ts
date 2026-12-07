export const SUPER_ADMIN_EMAIL = "ali.khaliq50@gmail.com";
export const SUPER_ADMIN_PHONE = "03092770207";

export type AdminPermissionKey =
  | "users"
  | "settings"
  | "support"
  | "finance"
  | "reports"
  | "questions"
  | "import"
  | "curriculum";

export const ALL_ADMIN_PERMISSIONS: AdminPermissionKey[] = [
  "users",
  "settings",
  "support",
  "finance",
  "reports",
  "questions",
  "import",
  "curriculum",
];

export interface AdminPermissionMetaItem {
  key: AdminPermissionKey;
  label: string;
  shortLabel: string;
  description: string;
  defaultRoute: string;
}

export const ADMIN_PERMISSION_META: AdminPermissionMetaItem[] = [
  {
    key: "users",
    label: "Educators & Google Leads CRM",
    shortLabel: "Educators",
    description: "View educators, manage subscriptions, approve payments, and follow up with Google leads.",
    defaultRoute: "/admin/users",
  },
  {
    key: "questions",
    label: "Questions Bank",
    shortLabel: "Questions",
    description: "Create, edit, toggle, and delete questions & AI answers.",
    defaultRoute: "/admin/questions",
  },
  {
    key: "import",
    label: "HTML & CSV Bulk Import",
    shortLabel: "Import",
    description: "Bulk import questions via HTML or CSV templates.",
    defaultRoute: "/admin/import",
  },
  {
    key: "curriculum",
    label: "Curriculum Taxonomy",
    shortLabel: "Curriculum",
    description: "Manage Boards, Class Courses, Subjects, Chapters, and Syllabus Topics.",
    defaultRoute: "/admin/subjects",
  },
  {
    key: "reports",
    label: "Flagged Questions Queue",
    shortLabel: "Reports",
    description: "Review and resolve teacher-reported question errors.",
    defaultRoute: "/admin/reports",
  },
  {
    key: "support",
    label: "Live Support Chat",
    shortLabel: "Support",
    description: "Reply to educator and visitor support chat conversations.",
    defaultRoute: "/admin/support",
  },
  {
    key: "finance",
    label: "Finance & Invoices",
    shortLabel: "Finance",
    description: "View payment ledgers, invoices, and billing records.",
    defaultRoute: "/admin/finance",
  },
  {
    key: "settings",
    label: "Ad / Paid Monetization Model",
    shortLabel: "Settings",
    description: "Switch site-wide monetization mode (Google Ads / Hybrid / Paid Subscription).",
    defaultRoute: "/admin/settings",
  },
];

export const SUBADMIN_PRESETS: Array<{
  id: string;
  label: string;
  description: string;
  permissions: AdminPermissionKey[];
}> = [
  {
    id: "content",
    label: "Content Manager",
    description: "Questions Bank, Bulk Import, Curriculum & Flagged Reports",
    permissions: ["questions", "import", "curriculum", "reports"],
  },
  {
    id: "crm_support",
    label: "CRM & Support",
    description: "Educators CRM, Google Leads & Live Support Chat",
    permissions: ["users", "support", "reports"],
  },
  {
    id: "finance",
    label: "Finance Officer",
    description: "Educators Subscriptions & Finance / Invoices",
    permissions: ["users", "finance"],
  },
  {
    id: "operations",
    label: "Full Operations",
    description: "All Admin sections except Sub-Admin & Site Model controls",
    permissions: ["users", "support", "finance", "reports", "questions", "import", "curriculum"],
  },
];

/**
 * Normalizes Pakistani mobile numbers (0309-2770207, +923092770207, 923092770207, 3092770207 -> 03092770207).
 */
export function normalizePakPhone(raw?: string | null): string {
  if (!raw) return "";
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("0092") && digits.length >= 14) {
    return `0${digits.slice(4, 14)}`;
  }
  if (digits.startsWith("92") && digits.length === 12) {
    return `0${digits.slice(2)}`;
  }
  if (digits.startsWith("3") && digits.length === 10) {
    return `0${digits}`;
  }
  return digits;
}

export function isSuperAdminIdentifier(identifier?: string | null): boolean {
  const clean = (identifier || "").trim().toLowerCase();
  if (!clean) return false;
  if (clean === SUPER_ADMIN_EMAIL) return true;
  if (!clean.includes("@") && normalizePakPhone(clean) === SUPER_ADMIN_PHONE) {
    return true;
  }
  return false;
}

export function sanitizeAdminPermissions(raw: unknown): AdminPermissionKey[] {
  if (!Array.isArray(raw)) return [];
  const valid = new Set<AdminPermissionKey>(ALL_ADMIN_PERMISSIONS);
  return Array.from(
    new Set(
      raw
        .map((v) => String(v || "").trim() as AdminPermissionKey)
        .filter((k) => valid.has(k))
    )
  );
}

export function getRequiredPermissionForAdminPath(
  pathname?: string | null
): AdminPermissionKey | "super_admin" | null {
  const path = (pathname || "").toLowerCase();
  if (!path.startsWith("/admin")) return null;

  if (path.startsWith("/admin/subadmins")) return "super_admin";
  if (path.startsWith("/admin/users")) return "users";
  if (path.startsWith("/admin/settings")) return "settings";
  if (path.startsWith("/admin/support")) return "support";
  if (path.startsWith("/admin/finance")) return "finance";
  if (path.startsWith("/admin/reports")) return "reports";
  if (path.startsWith("/admin/questions")) return "questions";
  if (path.startsWith("/admin/import")) return "import";
  if (
    path.startsWith("/admin/boards") ||
    path.startsWith("/admin/courses") ||
    path.startsWith("/admin/subjects") ||
    path.startsWith("/admin/chapters") ||
    path.startsWith("/admin/topics")
  ) {
    return "curriculum";
  }

  // /admin root redirects to /admin/questions
  if (path === "/admin" || path === "/admin/") return "questions";
  return null;
}

export function hasAdminPermission(
  user: {
    role?: string;
    email?: string | null;
    phone?: string | null;
    isSuperAdmin?: boolean;
    adminPermissions?: AdminPermissionKey[];
  } | null | undefined,
  perm: AdminPermissionKey | "super_admin"
): boolean {
  if (!user || user.role !== "admin") return false;
  if (
    user.isSuperAdmin ||
    isSuperAdminIdentifier(user.email) ||
    isSuperAdminIdentifier(user.phone)
  ) {
    return true;
  }
  if (perm === "super_admin") return false;
  return Array.isArray(user.adminPermissions) && user.adminPermissions.includes(perm);
}

export function getFirstAllowedAdminRoute(
  user: {
    role?: string;
    email?: string | null;
    phone?: string | null;
    isSuperAdmin?: boolean;
    adminPermissions?: AdminPermissionKey[];
  } | null | undefined
): string {
  if (!user || user.role !== "admin") return "/login";
  if (
    user.isSuperAdmin ||
    isSuperAdminIdentifier(user.email) ||
    isSuperAdminIdentifier(user.phone)
  ) {
    return "/admin/users";
  }
  for (const item of ADMIN_PERMISSION_META) {
    if (user.adminPermissions?.includes(item.key)) {
      return item.defaultRoute;
    }
  }
  return "/login";
}
