import { LucideIcon } from "lucide-react";
import { brl } from "@/lib/money";

interface KpiCardProps {
  label: string;
  value: number;
  icon: LucideIcon;
  color: "blue" | "green" | "purple" | "orange";
  subtitle?: string;
  tooltip?: string;
}

const colors = {
  blue: "from-blue-500 to-blue-600",
  green: "from-emerald-500 to-emerald-600",
  purple: "from-purple-500 to-purple-600",
  orange: "from-orange-500 to-orange-600",
};

export function KpiCard({ label, value, icon: Icon, color, subtitle, tooltip }: KpiCardProps) {
  return (
    <div className="rounded-xl bg-white p-6 shadow-sm border border-gray-100" title={tooltip}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500">{label}</p>
          <p className="mt-2 text-2xl font-bold text-gray-900">{brl(value)}</p>
          {subtitle && <p className="mt-1 text-xs text-gray-400">{subtitle}</p>}
        </div>
        <div className={`rounded-lg bg-gradient-to-br ${colors[color]} p-3`}>
          <Icon className="h-6 w-6 text-white" />
        </div>
      </div>
    </div>
  );
}
