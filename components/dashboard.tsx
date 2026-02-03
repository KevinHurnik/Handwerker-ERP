"use client"

import { useState } from "react"
import { Sidebar } from "@/components/sidebar"
import { DashboardContent } from "@/components/dashboard-content"
import { CustomersPage } from "@/components/customers/customers-page"
import { QuotesPage } from "@/components/quotes/quotes-page"
import { InvoicesPage } from "@/components/invoices/invoices-page"
import { ProjectsPage } from "@/components/projects/projects-page"
import { DailyLogPage } from "@/components/daily-log/daily-log-page"
import { ChecklistsPage } from "@/components/checklists/checklists-page"
import { MaterialsPage } from "@/components/materials/materials-page"
import { ControllingPage } from "@/components/controlling/controlling-page"
import { SettingsPage } from "@/components/settings/settings-page"
import { TeamPage } from "@/components/team/team-page"
import { DailyTasksPage } from "@/components/daily-tasks/daily-tasks-page"
import { SuppliersPage } from "@/components/suppliers/suppliers-page"

export type PageType =
  | "dashboard"
  | "customers"
  | "quotes"
  | "invoices"
  | "projects"
  | "daily-log"
  | "checklists"
  | "materials"
  | "controlling"
  | "settings"
  | "team"
  | "daily-tasks"
  | "suppliers"

export function Dashboard() {
  const [currentPage, setCurrentPage] = useState<PageType>("dashboard")
  const [sidebarOpen, setSidebarOpen] = useState(true)

  const renderPage = () => {
    switch (currentPage) {
      case "dashboard":
        return <DashboardContent onNavigate={setCurrentPage} />
      case "customers":
        return <CustomersPage />
      case "quotes":
        return <QuotesPage />
      case "invoices":
        return <InvoicesPage />
      case "projects":
        return <ProjectsPage />
      case "daily-log":
        return <DailyLogPage />
      case "checklists":
        return <ChecklistsPage />
      case "materials":
        return <MaterialsPage />
      case "controlling":
        return <ControllingPage />
      case "settings":
        return <SettingsPage />
      case "team":
        return <TeamPage />
      case "daily-tasks":
        return <DailyTasksPage />
      case "suppliers":
        return <SuppliersPage />
      default:
        return <DashboardContent onNavigate={setCurrentPage} />
    }
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar
        currentPage={currentPage}
        onNavigate={setCurrentPage}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
      />
      <main className={`flex-1 overflow-auto transition-all duration-300 ${sidebarOpen ? "md:ml-64" : "md:ml-20"}`}>
        <div className="p-4 md:p-6 lg:p-8">{renderPage()}</div>
      </main>
    </div>
  )
}
