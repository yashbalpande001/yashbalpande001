"use client";

import { useAuth } from "@/components/providers/AuthProvider";
import { UserCircle } from "lucide-react";

export default function Header() {
  const { user } = useAuth();

  return (
    <header className="h-16 bg-white shadow-sm flex items-center justify-between px-8 border-b border-gray-200">
      <h1 className="text-xl font-semibold text-gray-800 capitalize">
        {user?.role.toLowerCase()} Portal
      </h1>
      <div className="flex items-center space-x-4">
        <div className="flex flex-col text-right">
          <span className="text-sm font-medium text-gray-900">{user?.name}</span>
          <span className="text-xs text-gray-500">{user?.role}</span>
        </div>
        <UserCircle className="w-8 h-8 text-gray-400" />
      </div>
    </header>
  );
}
