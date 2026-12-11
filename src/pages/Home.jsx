import React from "react";
import { Link } from "react-router-dom";
import { Sparkles, Shield, Clock, Building2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const TILES = [
  {
    label: "Housekeeping",
    path: "/housekeeping",
    icon: Sparkles,
    color: "bg-primary-light dark:bg-primary/20 text-primary",
    permission: { module: "gcHousekeeping", action: "view" },
  },
  { label: "Patrol Checkpoints", path: "/security/patrol/garden-city/submissions", icon: Shield, color: "bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400" },
  { label: "Night Guard", path: "/security/night-guard/submissions", icon: Shield, color: "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300" },
  {
    label: "Attendance",
    path: "/attendance/scan",
    icon: Clock,
    color: "bg-green-100 text-green-600 dark:bg-green-900/40 dark:text-green-400",
    permission: { module: "attendance", action: "edit" },
  },
];

export default function Home() {
  const { user, hasPermission } = useAuth();
  const tiles = TILES.filter((t) => !t.permission || hasPermission(t.permission.module, t.permission.action));

  return (
    <div>
      <h1 className="text-2xl font-bold text-heading dark:text-gray-100">Welcome back, {user?.name}</h1>
      <p className="text-sm text-subtext dark:text-gray-400 mt-1">Logged in as {user?.role}. Jump into a module below.</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
        {tiles.map((tile) => (
          <Link
            key={tile.path}
            to={tile.path}
            className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm p-5 hover:border-primary transition-colors"
          >
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 ${tile.color}`}>
              <tile.icon size={18} />
            </div>
            <p className="font-semibold text-heading dark:text-gray-100">{tile.label}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
