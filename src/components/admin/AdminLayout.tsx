"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { FiHome, FiShoppingBag, FiUsers, FiShoppingCart, FiPackage, FiSettings, FiBarChart2, FiTag, FiLogOut, FiMenu, FiX, FiBell, FiSearch, FiChevronDown, FiDroplet, FiCreditCard, FiTruck, FiStar, FiGlobe, FiMapPin, FiLayers, FiAward, FiBox, FiAlertCircle, FiMail, FiRepeat, FiTarget, FiMessageSquare, FiLayout, FiBookOpen, FiShield, FiLock } from "react-icons/fi";
import { useSocket } from "@/lib/socket";
import { useGetStoreSettingsQuery } from "@/redux/api/settingsApi";
import { useGetMeQuery } from "@/redux/api/staffApi";
import { canOpenPage } from "@/lib/permissions";

interface AdminLayoutProps {
  children: React.ReactNode;
}

type MenuItem = {
  name: string;
  href: string;
  icon: React.ComponentType<{ size?: number }>;
  badge?: string | null;
  badgeColor?: string;
  submenu?: { name: string; href: string }[];
};

const menuItems: MenuItem[] = [
  { name: "Dashboard", href: "/dashboard/admin", icon: FiHome, badge: null as string | null },
  {
    name: "Products",
    href: "/dashboard/admin/products",
    icon: FiShoppingBag,
    badge: null as string | null,
    submenu: [
      { name: "All Products", href: "/dashboard/admin/products" },
      { name: "Add Product", href: "/dashboard/admin/products/new" },
    ],
  },
  {
    name: "Categories",
    href: "/dashboard/admin/categories",
    icon: FiLayers,
    badge: null as string | null,
    submenu: [
      { name: "All Categories", href: "/dashboard/admin/categories" },
      { name: "Create Category", href: "/dashboard/admin/categories/new" },
    ],
  },
  {
    name: "Brands",
    href: "/dashboard/admin/brands",
    icon: FiAward,
    badge: null as string | null,
    submenu: [
      { name: "All Brands", href: "/dashboard/admin/brands" },
      { name: "Create Brand", href: "/dashboard/admin/brands/new" },
    ],
  },
  {
    name: "Units",
    href: "/dashboard/admin/units",
    icon: FiBox,
    badge: null as string | null,
    submenu: [
      { name: "All Unit", href: "/dashboard/admin/units" },
      { name: "Create Unit", href: "/dashboard/admin/units/new" },
    ],
  },
  {
    name: "Areas",
    href: "/dashboard/admin/areas",
    icon: FiMapPin,
    badge: null as string | null,
    submenu: [
      { name: "All Areas", href: "/dashboard/admin/areas" },
      { name: "Area Requests", href: "/dashboard/admin/areas/requests" },
      { name: "Create Area", href: "/dashboard/admin/areas/new" },
    ],
  },
  { name: "Complaints", href: "/dashboard/admin/complaints", icon: FiAlertCircle, badge: null as string | null },
  { name: "Messages", href: "/dashboard/admin/messages", icon: FiMail, badge: null as string | null },
  { name: "Live Chat", href: "/dashboard/admin/chat", icon: FiMessageSquare, badge: "Live" as string | null, badgeColor: "bg-emerald-600" },
  {
    name: "Riders",
    href: "/dashboard/admin/riders",
    icon: FiTruck,
    badge: null as string | null,
    submenu: [
      { name: "All Riders", href: "/dashboard/admin/riders" },
      { name: "Rider Applications", href: "/dashboard/admin/riders/rider-applications" },
      { name: "Rider Payouts", href: "/dashboard/admin/riders/payouts" },
      { name: "COD Cash", href: "/dashboard/admin/riders/cash" },
    ],
  },
  { name: "Orders", href: "/dashboard/admin/orders", icon: FiShoppingCart, badge: null as string | null, badgeColor: "bg-red-500" },
  {
    name: "Subscriptions",
    href: "/dashboard/admin/subscriptions",
    icon: FiRepeat,
    badge: "Auto" as string | null,
    badgeColor: "bg-emerald-500",
    submenu: [
      { name: "Customer Subscriptions", href: "/dashboard/admin/subscriptions" },
      { name: "Subscription Packages", href: "/dashboard/admin/subscriptions/packages" },
      { name: "Add New Package", href: "/dashboard/admin/subscriptions/packages/new" },
    ],
  },
  { name: "Customers", href: "/dashboard/admin/customers", icon: FiUsers, badge: null as string | null },
  { name: "Subscribers", href: "/dashboard/admin/subscribers", icon: FiMail, badge: null as string | null },
  { name: "Payments", href: "/dashboard/admin/payments", icon: FiCreditCard, badge: null as string | null },
  { name: "Reviews", href: "/dashboard/admin/reviews", icon: FiStar, badge: null as string | null },
  { name: "Coupons", href: "/dashboard/admin/coupons", icon: FiTag, badge: null as string | null },
  { name: "Home Page", href: "/dashboard/admin/home-sections", icon: FiLayout, badge: null as string | null },
  { name: "Promotional Banners", href: "/dashboard/admin/promotional-banners", icon: FiLayers, badge: null as string | null },
  { name: "Analytics", href: "/dashboard/admin/analytics", icon: FiBarChart2, badge: null as string | null },
];

const settingsItems = [
  { name: "Store Settings", href: "/dashboard/admin/settings", icon: FiSettings },
  { name: "Marketing & Tracking", href: "/dashboard/admin/marketing", icon: FiTarget },
  { name: "Theme", href: "/dashboard/admin/theme", icon: FiDroplet },
  { name: "Staff & Roles", href: "/dashboard/admin/staff", icon: FiShield },
  { name: "System Guide", href: "/dashboard/admin/guide", icon: FiBookOpen },
];

const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
  const [isMounted, setIsMounted] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [expandedMenu, setExpandedMenu] = useState<string | null>(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const notificationRef = useRef<HTMLDivElement>(null);

  // ✅ hardcoded state এর বদলে real socket notification hook
  const { isConnected, notifications, unreadCount, markAsRead, markAllAsRead } = useSocket();
  const { data: storeRes } = useGetStoreSettingsQuery();
  const store = storeRes?.data;
  const siteName = store?.siteName || "ShodaiBari";

  // ✅ কে login করেছে আর কোন section এর permission আছে — menu আর page সেই অনুযায়ী
  const { data: meRes, isLoading: meLoading, isError: meError } = useGetMeQuery();
  const me = meRes?.data;
  const visibleMenu = menuItems
    .map((item) => (item.submenu ? { ...item, submenu: item.submenu.filter((sub) => canOpenPage(me, sub.href)) } : item))
    .filter((item) => (item.submenu ? item.submenu.length > 0 : canOpenPage(me, item.href)));
  const visibleSettings = settingsItems.filter((item) => canOpenPage(me, item.href));
  const pageAllowed = canOpenPage(me, pathname);
  const firstPage = visibleMenu[0]?.submenu?.[0]?.href || visibleMenu[0]?.href || visibleSettings[0]?.href;
  const displayName = me ? `${me.firstName} ${me.lastName}`.trim() : "";
  const roleLabel = me?.role === "admin" ? "Super Admin" : me?.staffRole?.name || "Staff";

  // dashboard দেখার permission না থাকলে staff কে তার প্রথম খোলা page এ পাঠানো
  useEffect(() => {
    if (me && pathname === "/dashboard/admin" && !pageAllowed && firstPage && firstPage !== pathname) {
      router.replace(firstPage);
    }
  }, [me, pathname, pageAllowed, firstPage, router]);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (isMounted) {
      setMobileMenuOpen(false);
    }
  }, [pathname, isMounted]);

  useEffect(() => {
    if (typeof window !== "undefined" && "Notification" in window) {
      Notification.requestPermission();
    }
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleNotificationClick = (notification: any) => {
    markAsRead(notification.id);
    setShowNotifications(false);
    router.push(`/dashboard/admin/orders/${notification.orderID}`);
  };

  const formatTime = (timestamp: string) => {
    try {
      const date = new Date(timestamp);
      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMs / 3600000);
      const diffDays = Math.floor(diffMs / 86400000);
      if (diffMins < 1) return "Just now";
      if (diffMins < 60) return `${diffMins}m ago`;
      if (diffHours < 24) return `${diffHours}h ago`;
      if (diffDays < 7) return `${diffDays}d ago`;
      return date.toLocaleDateString();
    } catch {
      return "Just now";
    }
  };

const handleLogout = async () => {
  try {
    await signOut({
      redirect: false,
      callbackUrl: "/login",
    });

    router.replace("/login");
    router.refresh();
  } catch (error) {
    console.error("Logout failed:", error);
  }
};

  const isActive = (href: string) => {
    if (href === "/dashboard/admin") return pathname === href;
    return pathname.startsWith(href);
  };

  // মাউন্ট না হওয়া পর্যন্ত কিছু রেন্ডার করবেন না (hydration-safe)
  if (!isMounted) {
    return (
      <div className="min-h-screen bg-[var(--color-page)] flex items-center justify-center">
        <div className="animate-pulse text-gray-400">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--color-page)]">
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-[#17261E]/50 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 z-50 h-full flex flex-col bg-white text-gray-900 border-r border-gray-200 transition-all duration-300 ease-in-out ${
          sidebarOpen ? "w-72" : "w-20"
        } ${mobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}
      >
        <div className={`relative h-20 shrink-0 flex items-center border-b border-gray-200 ${sidebarOpen ? "justify-between px-5" : "justify-center px-2"}`}>
          {sidebarOpen ? (
            <Link href="/dashboard/admin" className="flex items-center min-w-0" aria-label={`${siteName} dashboard`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={store?.logo || "/images/mojutmart-logo.png"} alt={siteName} className="h-11 w-auto max-w-[170px] object-contain" />
            </Link>
          ) : (
            <Link href="/dashboard/admin" aria-label={`${siteName} dashboard`} className="hidden lg:flex w-11 h-11 rounded-2xl bg-gray-100 items-center justify-center overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={store?.favicon || "/images/mojutmart-icon.png"} alt="" className="w-7 h-7 object-contain" />
            </Link>
          )}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
            className={`hidden lg:flex p-2 rounded-full text-gray-500 hover:bg-gray-100 hover:text-gray-900 transition-colors ${sidebarOpen ? "" : "absolute -right-4 top-6 bg-white border border-gray-200 shadow-sm"}`}
          >
            <FiMenu size={18} />
          </button>
          <button
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close menu"
            className="lg:hidden p-2 rounded-full text-gray-500 hover:bg-gray-100"
          >
            <FiX size={20} />
          </button>
        </div>

        <nav className="adm-side-scroll flex-1 min-h-0 p-3 space-y-1 overflow-y-auto">
          {sidebarOpen && (
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-[.1em] px-4 mt-1 mb-2">Main menu</p>
          )}

          {visibleMenu.map((item) => {
            const active = isActive(item.href);
            const hasSubmenu = !!item.submenu?.length;
            const isExpanded = expandedMenu === item.name;

            return (
              <div key={item.name}>
                <Link
                  href={hasSubmenu ? "#" : item.href}
                  onClick={(e) => {
                    if (hasSubmenu) {
                      e.preventDefault();
                      setExpandedMenu(isExpanded ? null : item.name);
                    }
                  }}
                  title={sidebarOpen ? undefined : item.name}
                  className={`flex items-center justify-between px-4 py-2.5 rounded-full transition-colors duration-200 ${
                    active ? "bg-[var(--color-primary)] text-[#F6F3EC]" : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <item.icon size={19} />
                    {sidebarOpen && <span className="font-medium text-[15px]">{item.name}</span>}
                  </div>
                  {sidebarOpen && (
                    <div className="flex items-center gap-2">
                      {item.badge && (
                        <span
                          className={`px-2 py-0.5 text-xs font-bold rounded-full ${
                            active ? "bg-white/20 text-white" : `${item.badgeColor || "bg-gray-600"} text-white`
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                      {hasSubmenu && (
                        <FiChevronDown
                          size={16}
                          className={`transition-transform ${isExpanded ? "rotate-180" : ""}`}
                        />
                      )}
                    </div>
                  )}
                </Link>

                {hasSubmenu && isExpanded && sidebarOpen && (
                  <div className="mt-1 ml-6 pl-3 border-l border-gray-200 space-y-0.5">
                    {item.submenu?.map((sub) => (
                      <Link
                        key={sub.name}
                        href={sub.href}
                        className={`block px-4 py-2 rounded-full text-sm transition-colors ${
                          pathname === sub.href
                            ? "text-[var(--color-primary)] bg-green-100 font-semibold"
                            : "text-gray-500 hover:text-gray-900 hover:bg-gray-100"
                        }`}
                      >
                        {sub.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          })}

          {sidebarOpen && visibleSettings.length > 0 && (
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-[.1em] px-4 mt-6 mb-2">Settings</p>
          )}

          {visibleSettings.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                title={sidebarOpen ? undefined : item.name}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-full transition-colors duration-200 ${
                  active ? "bg-[var(--color-primary)] text-[#F6F3EC]" : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                }`}
              >
                <item.icon size={19} />
                {sidebarOpen && <span className="font-medium text-[15px]">{item.name}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="shrink-0 p-3 border-t border-gray-200">
          <button
            onClick={handleLogout}
            title={sidebarOpen ? undefined : "Logout"}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-full text-gray-600 hover:bg-[#F8EBE5] hover:text-[#9A3F1B] transition-colors"
          >
            <FiLogOut size={19} />
            {sidebarOpen && <span className="font-medium">Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className={`transition-all duration-300 ${sidebarOpen ? "lg:ml-72" : "lg:ml-20"}`}>
        <header className="h-20 bg-[var(--color-page)]/90 backdrop-blur border-b border-gray-200 flex items-center justify-between px-4 lg:px-8 sticky top-0 z-30">
          <div className="flex items-center gap-4">
            <button onClick={() => setMobileMenuOpen(true)} aria-label="Open menu" className="lg:hidden p-2 hover:bg-gray-100 rounded-full">
              <FiMenu size={24} />
            </button>
            <div className="hidden md:flex items-center gap-2 bg-white border border-gray-300 rounded-full px-5 h-11 focus-within:border-[var(--color-primary)]">
              <FiSearch className="text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Search orders, products..."
                className="bg-transparent outline-none w-72 text-sm"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              target="_blank"
              className="hidden sm:flex items-center gap-2 px-4 h-10 border border-[var(--color-primary)] text-[var(--color-primary)] hover:bg-green-100 rounded-full text-sm font-semibold transition-colors"
            >
              <FiGlobe size={16} />
              Visit Store
            </Link>

            {/* ✅ Connection status — connect হচ্ছে কিনা তাৎক্ষণিক বোঝার জন্য */}
            <div
              className={`hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full ${
                isConnected ? "bg-green-50 border border-green-200" : "bg-red-50 border border-red-200"
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${isConnected ? "bg-green-500 animate-pulse" : "bg-red-500"}`} />
              <span className={`text-xs font-medium ${isConnected ? "text-green-700" : "text-red-700"}`}>
                {isConnected ? "Live" : "Offline"}
              </span>
            </div>

            {/* Notifications */}
            <div className="relative" ref={notificationRef}>
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                aria-label="Notifications"
                className="relative p-2.5 hover:bg-gray-100 rounded-full transition-colors"
              >
                <FiBell size={22} className="text-gray-700" />
                {unreadCount > 0 && (
                  <span className="absolute top-0 right-0 w-5 h-5 bg-red-500 rounded-full text-xs text-white flex items-center justify-center font-bold shadow-lg animate-pulse">
                    {unreadCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-2 w-96 max-w-[calc(100vw-2rem)] max-h-[500px] bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden z-50">
                  <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-[var(--color-primary)]/5 to-[var(--color-primary)]/5">
                    <div>
                      <h3 className="font-semibold text-gray-800">Notifications</h3>
                      <p className="text-xs text-gray-500">
                        {unreadCount > 0 ? `${unreadCount} unread` : "All caught up!"}
                      </p>
                    </div>
                    {notifications.length > 0 && (
                      <button
                        onClick={markAllAsRead}
                        className="text-xs text-[var(--color-primary)] hover:opacity-80 font-medium hover:underline"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>

                  <div className="overflow-y-auto max-h-[400px]">
                    {notifications.length === 0 ? (
                      <div className="p-8 text-center">
                        <div className="w-16 h-16 mx-auto bg-gray-100 rounded-full flex items-center justify-center mb-3">
                          <FiBell size={24} className="text-gray-400" />
                        </div>
                        <p className="text-sm text-gray-500">No notifications yet</p>
                        <p className="text-xs text-gray-400">New orders will appear here</p>
                      </div>
                    ) : (
                      notifications.map((notification) => (
                        <button
                          key={notification.id}
                          onClick={() => handleNotificationClick(notification)}
                          className={`w-full text-left p-4 border-b border-gray-50 hover:bg-gray-50 transition-colors ${
                            !notification.read ? "bg-[var(--color-primary)]/5 border-l-4 border-l-[var(--color-primary)]" : ""
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <div
                              className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                                notification.paymentMethod === "cod" ? "bg-green-100" : "bg-blue-100"
                              }`}
                            >
                              <FiPackage
                                className={notification.paymentMethod === "cod" ? "text-green-600" : "text-blue-600"}
                                size={18}
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-2">
                                <p className="text-sm font-semibold text-gray-800">
                                  New Order
                                  <span className="ml-1 text-xs font-normal text-gray-500">
                                    #{notification.orderNumber}
                                  </span>
                                </p>
                                {!notification.read && (
                                  <span className="w-2 h-2 bg-[var(--color-primary)] rounded-full flex-shrink-0 mt-1.5" />
                                )}
                              </div>
                              <div className="mt-1 space-y-1">
                                <p className="text-xs text-gray-600">
                                  <span className="font-medium text-[var(--color-primary)]">{notification.totalAmount} TK</span>
                                  {" • "}
                                  {notification.itemCount} item{notification.itemCount > 1 ? "s" : ""}
                                  {" • "}
                                  <span className="capitalize">{notification.paymentMethod}</span>
                                </p>
                                <p className="text-xs text-gray-500 flex items-center gap-1">
                                  <FiMapPin size={12} className="text-blue-500" />
                                  <span className="font-medium text-blue-600">
                                    {notification.area || notification.deliveryAddress?.area || "N/A"}
                                  </span>
                                </p>
                                {notification.availableRiders && notification.availableRiders.length > 0 && (
                                  <div className="mt-1 p-1.5 bg-blue-50 rounded-md">
                                    <p className="text-[10px] font-semibold text-blue-700">
                                      🏍️ {notification.availableRiders.length} rider(s) available
                                    </p>
                                  </div>
                                )}
                              </div>
                              <p className="text-xs text-gray-400 mt-1.5">{formatTime(notification.timestamp)}</p>
                            </div>
                          </div>
                        </button>
                      ))
                    )}
                  </div>

                  {notifications.length > 0 && (
                    <div className="p-3 border-t border-gray-100 bg-gray-50">
                      <Link
                        href="/dashboard/admin/orders"
                        className="block text-center text-sm text-[var(--color-primary)] hover:opacity-80 font-medium"
                        onClick={() => setShowNotifications(false)}
                      >
                        View all orders →
                      </Link>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Profile */}
            <div className="flex items-center gap-3 rounded-full pl-1 pr-3 py-1">
              <div className="w-10 h-10 rounded-full bg-[var(--color-primary)] flex items-center justify-center text-[#F6F3EC] font-bold">
                {(displayName || "A").charAt(0).toUpperCase()}
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-semibold text-gray-800">{displayName || "…"}</p>
                <p className="text-xs text-gray-500">{me ? roleLabel : ""}</p>
              </div>
            </div>
          </div>
        </header>

        <main className="p-4 lg:p-8 min-h-[calc(100vh-4rem)]">
          {meLoading ? (
            <div className="py-24 text-center text-gray-400 animate-pulse">Loading...</div>
          ) : pageAllowed ? (
            children
          ) : (
            <div className="max-w-md mx-auto mt-16 bg-white border border-gray-200 rounded-3xl p-8 text-center">
              <div className="w-14 h-14 mx-auto rounded-full bg-gray-100 flex items-center justify-center text-gray-500">
                <FiLock size={24} />
              </div>
              <h2 className="mt-4 text-lg font-bold text-gray-900">
                {meError ? "Couldn't load your account" : "You don't have access to this page"}
              </h2>
              <p className="mt-2 text-sm text-gray-500">
                {meError
                  ? "Please refresh the page or log in again."
                  : "Ask the admin to add this section to your role."}
              </p>
              {!meError && firstPage && (
                <Link
                  href={firstPage}
                  className="inline-flex mt-5 px-5 py-2.5 rounded-full bg-[var(--color-primary)] text-[#F6F3EC] text-sm font-semibold"
                >
                  Go to my pages
                </Link>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;