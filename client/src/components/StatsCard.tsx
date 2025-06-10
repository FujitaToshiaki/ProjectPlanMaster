import { Card, CardContent } from "@/components/ui/card";
import { ArrowUpIcon, ArrowDownIcon, FileText, TrendingUp, Calculator, Banknote } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatsCardProps {
  title: string;
  value: string | number;
  change: number;
  icon: "file-text" | "chart-line" | "calculator" | "yen-sign";
  color: "blue" | "orange" | "green" | "purple";
}

const iconMap = {
  "file-text": FileText,
  "chart-line": TrendingUp,
  "calculator": Calculator,
  "yen-sign": Banknote,
};

const colorMap = {
  blue: "bg-blue-100 text-blue-600",
  orange: "bg-orange-100 text-orange-600",
  green: "bg-green-100 text-green-600",
  purple: "bg-purple-100 text-purple-600",
};

export default function StatsCard({ title, value, change, icon, color }: StatsCardProps) {
  const Icon = iconMap[icon];
  const isPositive = change > 0;

  return (
    <Card className="card-hover">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="text-3xl font-bold text-gray-900 dark:text-white">{value}</p>
            <p className={cn(
              "text-sm flex items-center gap-1",
              isPositive ? "text-green-600" : "text-red-600"
            )}>
              {isPositive ? (
                <ArrowUpIcon className="h-3 w-3" />
              ) : (
                <ArrowDownIcon className="h-3 w-3" />
              )}
              {Math.abs(change)}%
            </p>
          </div>
          <div className={cn("h-12 w-12 rounded-lg flex items-center justify-center", colorMap[color])}>
            <Icon className="h-6 w-6" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
