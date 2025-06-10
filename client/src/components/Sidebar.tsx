import { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useLocation } from "wouter";
import { 
  ChartGantt, 
  BarChart3, 
  FolderOpen, 
  FileText, 
  Lightbulb, 
  Calculator, 
  Calendar, 
  CheckSquare, 
  MessageSquare, 
  Link, 
  LayoutTemplate, 
  Brain, 
  Settings,
  ChevronLeft,
  ChevronRight
} from "lucide-react";

const navigation = [
  {
    name: "メイン",
    items: [
      { name: "ダッシュボード", href: "/", icon: BarChart3 },
      { name: "プロジェクト一覧", href: "/projects", icon: FolderOpen },
      { name: "RFP管理", href: "/rfp", icon: FileText },
      { name: "提案管理", href: "/proposals", icon: Lightbulb },
    ]
  },
  {
    name: "ツール",
    items: [
      { name: "見積作成", href: "/estimations", icon: Calculator },
      { name: "スケジュール", href: "/schedules", icon: Calendar },
      { name: "要件定義", href: "/requirements", icon: CheckSquare },
      { name: "チャット", href: "/chat", icon: MessageSquare },
    ]
  },
  {
    name: "連携",
    items: [
      { name: "Backlog連携", href: "/backlog", icon: Link },
      { name: "テンプレート", href: "/templates", icon: LayoutTemplate },
      { name: "ナレッジベース", href: "/knowledge", icon: Brain },
    ]
  }
];

export default function Sidebar() {
  const [location, navigate] = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className={cn(
      "flex flex-col border-r border-sidebar-border bg-sidebar-background text-sidebar-foreground transition-all duration-300",
      collapsed ? "w-16" : "w-64"
    )}>
      {/* Logo */}
      <div className="flex items-center h-16 px-4 bg-sidebar-primary">
        <ChartGantt className="h-6 w-6 text-sidebar-primary-foreground" />
        {!collapsed && (
          <span className="ml-3 text-lg font-semibold text-sidebar-primary-foreground">
            プロジェクト計画
          </span>
        )}
      </div>

      {/* Toggle Button */}
      <div className="flex justify-end p-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setCollapsed(!collapsed)}
          className="text-sidebar-foreground hover:bg-sidebar-accent"
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </Button>
      </div>

      {/* Navigation */}
      <ScrollArea className="flex-1 px-2">
        <nav className="space-y-6">
          {navigation.map((section) => (
            <div key={section.name}>
              {!collapsed && (
                <div className="px-2 text-xs font-semibold uppercase tracking-wider text-sidebar-foreground/60 mb-2">
                  {section.name}
                </div>
              )}
              <div className="space-y-1">
                {section.items.map((item) => {
                  const isActive = location === item.href;
                  return (
                    <Button
                      key={item.name}
                      variant="ghost"
                      className={cn(
                        "w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                        isActive && "bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary hover:text-sidebar-primary-foreground",
                        collapsed && "px-2"
                      )}
                      onClick={() => navigate(item.href)}
                    >
                      <item.icon className={cn("h-4 w-4", !collapsed && "mr-3")} />
                      {!collapsed && item.name}
                    </Button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </ScrollArea>

      {/* Settings */}
      <div className="p-2 border-t border-sidebar-border">
        <Button
          variant="ghost"
          className={cn(
            "w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
            collapsed && "px-2"
          )}
          onClick={() => navigate("/settings")}
        >
          <Settings className={cn("h-4 w-4", !collapsed && "mr-3")} />
          {!collapsed && "設定"}
        </Button>
      </div>
    </div>
  );
}
