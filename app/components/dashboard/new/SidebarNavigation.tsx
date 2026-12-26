"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  BookOpen,
  ClipboardList,
  FileText,
  Home,
  User,
  Award,
  BarChart3,
  ShoppingCart,
  Bell,
} from "lucide-react";
import { STUDENT_DASHBOARD_NAV } from "@/lib/studentDashboardNav";

const ICONS: Record<string, ReactNode> = {
  "/user/dashboard": <Home size={16} />,
  "/user/dashboard/enrolled-courses": <BookOpen size={16} />,
  "/user/dashboard/learning-report": <BarChart3 size={16} />,
  "/user/dashboard/assignments": <ClipboardList size={16} />,
  "/user/dashboard/profile": <User size={16} />,
  "/user/dashboard/quizzes": <FileText size={16} />,
  "/user/dashboard/certificates": <Award size={16} />,
  "/user/dashboard/orders": <ShoppingCart size={16} />,
  "/user/dashboard/notifications": <Bell size={16} />,
};

export default function SidebarNavigation() {
  const pathname = usePathname();

  return (
    <aside className="md:block hidden w-64 shrink-0 bg-white border-r border-gray-200 sticky top-20 self-start max-h-[calc(100vh-5rem)] overflow-y-auto p-4 space-y-2 text-sm font-medium text-gray-700">
      {STUDENT_DASHBOARD_NAV.map(({ label, href }) => (
        <Link
          key={href}
          href={href}
          className={`flex items-center gap-2 px-2 py-2 rounded transition-colors duration-150 ${
            pathname === href || pathname.startsWith(`${href}/`)
              ? "bg-blue-500 text-white"
              : "hover:bg-gray-100"
          }`}
        >
          {ICONS[href]}
          <span>{label}</span>
        </Link>
      ))}
    </aside>
  );
}
