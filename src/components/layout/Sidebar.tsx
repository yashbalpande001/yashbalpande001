"use client";

import { useAuth } from "@/components/providers/AuthProvider";
import { LogOut, LayoutDashboard, Users, FileBarChart, Settings, Calculator } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";

const ADMIN_LINKS = [
  { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { name: "Policies", href: "/admin/policies", icon: Settings },
  { name: "Students", href: "/admin/students", icon: Users },
];

const FACULTY_LINKS = [
  { name: "Dashboard", href: "/faculty", icon: LayoutDashboard },
  { name: "Mark Attendance", href: "/faculty/attendance", icon: FileBarChart },
];

const STUDENT_LINKS = [
  { name: "Dashboard", href: "/student", icon: LayoutDashboard },
  { name: "Prediction", href: "/student/predictor", icon: Calculator },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();

  if (!user) return null;

  let links = STUDENT_LINKS;
  if (user.role === "ADMIN") links = ADMIN_LINKS;
  if (user.role === "FACULTY") links = FACULTY_LINKS;

  return (
    <div className="flex flex-col w-64 bg-gray-900 text-white min-h-screen">
      <div className="h-16 flex items-center px-6 font-bold text-lg border-b border-gray-800">
        Governance Sys
      </div>
      <div className="flex-1 py-6 px-4 space-y-2">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.name}
              href={link.href}
              className={clsx(
                "flex items-center px-4 py-3 rounded-lg text-sm font-medium transition-colors",
                isActive ? "bg-blue-600 text-white" : "text-gray-300 hover:bg-gray-800 hover:text-white"
              )}
            >
              <Icon className="w-5 h-5 mr-3" />
              {link.name}
            </Link>
          );
        })}
      </div>
      <div className="p-4 border-t border-gray-800">
        <button
          onClick={logout}
          className="flex w-full items-center px-4 py-3 text-sm font-medium text-red-400 hover:bg-gray-800 hover:text-red-300 rounded-lg transition-colors"
        >
          <LogOut className="w-5 h-5 mr-3" />
          Sign Out
        </button>
      </div>
    </div>
  );
}
