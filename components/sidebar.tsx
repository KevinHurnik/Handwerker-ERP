"use client"

import {
  LayoutDashboard,
  Users,
  FileText,
  Receipt,
  FolderKanban,
  ClipboardList,
  CheckSquare,
  Package,
  BarChart3,
  Settings,
  Menu,
  X,
  HardHat,
  UserCog,
  ListTodo,
  Truck,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import type { PageType } from "@/components/dashboard"

interface SidebarProps {
  currentPage: PageType
  onNavigate: (page: PageType) => void
  isOpen: boolean
  onToggle: () => void
}

const menuItems = [
  { id: "dashboard" as PageType, label: "Dashboard", icon: LayoutDashboard },
  { id: "customers" as PageType, label: "Kunden", icon: Users },
  { id: "quotes" as PageType, label: "Angebote", icon: FileText },
  { id: "invoices" as PageType, label: "Rechnungen", icon: Receipt },
  { id: "projects" as PageType, label: "Projekte", icon: FolderKanban },
  { id: "team" as PageType, label: "Team", icon: UserCog },
  { id: "daily-tasks" as PageType, label: "Tagesaufgaben", icon: ListTodo },
  { id: "daily-log" as PageType, label: "Bautagebuch", icon: ClipboardList },
  { id: "checklists" as PageType, label: "Checklisten", icon: CheckSquare },
  { id: "materials" as PageType, label: "Material", icon: Package },
  { id: "suppliers" as PageType, label: "Lieferanten", icon: Truck },
  { id: "controlling" as PageType, label: "Controlling", icon: BarChart3 },
]

export function Sidebar({ currentPage, onNavigate, isOpen, onToggle }: SidebarProps) {
  return (
    <>
      {/* Mobile overlay */}
      {isOpen && <div className="fixed inset-0 bg-black/50 z-40 md:hidden" onClick={onToggle} />}

      {/* Mobile toggle button */}
      <Button variant="ghost" size="icon" className="fixed top-4 left-4 z-50 md:hidden" onClick={onToggle}>
        {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </Button>

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed left-0 top-0 h-full bg-sidebar border-r border-sidebar-border z-40 transition-all duration-300",
          isOpen ? "w-64 translate-x-0" : "-translate-x-full md:translate-x-0 md:w-20",
        )}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-4 border-b border-sidebar-border">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
                <HardHat className="h-6 w-6 text-primary-foreground" />
              </div>
              {isOpen && (
                <div>
                  <h1 className="font-semibold text-sidebar-foreground">HandwerkPro</h1>
                  <p className="text-xs text-muted-foreground">Betriebsmanagement</p>
                </div>
              )}
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                  currentPage === item.id
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-sidebar-foreground hover:bg-sidebar-accent/50",
                )}
              >
                <item.icon className="h-5 w-5 shrink-0" />
                {isOpen && <span>{item.label}</span>}
              </button>
            ))}
          </nav>

          {/* Settings */}
          <div className="p-3 border-t border-sidebar-border">
            <button
              onClick={() => onNavigate("settings")}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                currentPage === "settings"
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground hover:bg-sidebar-accent/50",
              )}
            >
              <Settings className="h-5 w-5 shrink-0" />
              {isOpen && <span>Einstellungen</span>}
            </button>
          </div>

          {/* Collapse button (desktop) */}
          <div className="hidden md:block p-3 border-t border-sidebar-border">
            <Button variant="ghost" size="sm" className="w-full justify-center" onClick={onToggle}>
              <Menu className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </aside>
    </>
  )
}
