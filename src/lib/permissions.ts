// ✅ Dashboard এর কোন page কোন permission section এর — backend এর section এর সাথে মিল রেখে
export type PermissionSection =
  | "dashboard"
  | "orders"
  | "products"
  | "customers"
  | "riders"
  | "delivery"
  | "marketing"
  | "subscriptions"
  | "support"
  | "payments"
  | "settings";

const ADMIN = "/dashboard/admin";

// বেশি নির্দিষ্ট path আগে
const PAGE_SECTIONS: [string, PermissionSection | "admin" | "open"][] = [
  [`${ADMIN}/staff`, "admin"],
  [`${ADMIN}/guide`, "open"],
  [`${ADMIN}/analytics`, "dashboard"],
  [`${ADMIN}/orders`, "orders"],
  [`${ADMIN}/products`, "products"],
  [`${ADMIN}/categories`, "products"],
  [`${ADMIN}/brands`, "products"],
  [`${ADMIN}/units`, "products"],
  [`${ADMIN}/customers`, "customers"],
  [`${ADMIN}/riders`, "riders"],
  [`${ADMIN}/areas`, "delivery"],
  [`${ADMIN}/coupons`, "marketing"],
  [`${ADMIN}/home-sections`, "marketing"],
  [`${ADMIN}/promotional-banners`, "marketing"],
  [`${ADMIN}/subscribers`, "marketing"],
  [`${ADMIN}/subscriptions`, "subscriptions"],
  [`${ADMIN}/complaints`, "support"],
  [`${ADMIN}/messages`, "support"],
  [`${ADMIN}/chat`, "support"],
  [`${ADMIN}/reviews`, "support"],
  [`${ADMIN}/payments`, "payments"],
  [`${ADMIN}/settings`, "settings"],
  [`${ADMIN}/marketing`, "settings"],
  [`${ADMIN}/theme`, "settings"],
  [ADMIN, "dashboard"],
];

export const sectionForPage = (pathname: string) =>
  PAGE_SECTIONS.find(([prefix]) => pathname === prefix || pathname.startsWith(`${prefix}/`))?.[1] ?? "admin";

export interface AccessUser {
  role?: string;
  permissions?: string[];
}

// manage থাকলে view আপনাআপনি
export const canAccess = (
  me: AccessUser | undefined,
  section: PermissionSection,
  level: "view" | "manage" = "view",
) => {
  if (!me) return false;
  if (me.role === "admin") return true;
  const perms = me.permissions || [];
  return perms.includes(`${section}:manage`) || (level === "view" && perms.includes(`${section}:view`));
};

export const canOpenPage = (me: AccessUser | undefined, pathname: string) => {
  const section = sectionForPage(pathname);
  if (section === "open") return !!me;
  if (section === "admin") return me?.role === "admin";
  return canAccess(me, section);
};
