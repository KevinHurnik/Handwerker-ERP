"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import {
  Euro,
  FileText,
  Users,
  FolderKanban,
  Plus,
  ArrowRight,
  Clock,
  AlertCircle,
  CheckCircle2,
  ClipboardCheck,
} from "lucide-react"
import type { PageType } from "@/components/dashboard"
import { useAppState } from "@/lib/store"

interface DashboardContentProps {
  onNavigate: (page: PageType) => void
}

export function DashboardContent({ onNavigate }: DashboardContentProps) {
  const { customers, quotes, invoices, projects, tasks, purchaseOrders } = useAppState()

  const openQuotes = quotes.filter((q) => q.status === "Entwurf" || q.status === "Versendet")
  const activeProjects = projects.filter((p) => p.status === "In Arbeit" || p.status === "Planung")
  const openInvoicesTotal = invoices
    .filter((i) => i.status === "Versendet" || i.status === "Überfällig")
    .reduce((sum, i) => sum + (i.total - i.paidAmount), 0)
  const pendingApprovals = purchaseOrders.filter((o) => o.status === "Zur Freigabe")

  const todaysTasks = tasks.filter((t) => t.date === "2026-01-08")
  const completedTasks = todaysTasks.filter((t) => t.status === "Erledigt")
  const pendingDocTasks = todaysTasks.filter((t) => t.status === "Dokumentation ausstehend")

  const stats = [
    {
      label: "Offene Angebote",
      value: String(openQuotes.length),
      change: `€${openQuotes.reduce((sum, q) => sum + q.total, 0).toLocaleString()}`,
      icon: FileText,
      color: "text-blue-500",
      bgColor: "bg-blue-500/10",
      navigateTo: "quotes" as PageType,
    },
    {
      label: "Aktive Projekte",
      value: String(activeProjects.length),
      change: `${activeProjects.filter((p) => p.status === "In Arbeit").length} in Arbeit`,
      icon: FolderKanban,
      color: "text-green-500",
      bgColor: "bg-green-500/10",
      navigateTo: "projects" as PageType,
    },
    {
      label: "Offene Rechnungen",
      value: `€${openInvoicesTotal.toLocaleString()}`,
      change: `${invoices.filter((i) => i.status === "Überfällig").length} überfällig`,
      icon: Euro,
      color: "text-amber-500",
      bgColor: "bg-amber-500/10",
      navigateTo: "invoices" as PageType,
    },
    {
      label: "Kunden",
      value: String(customers.length),
      change: `${customers.reduce((sum, c) => sum + c.projectCount, 0)} Projekte`,
      icon: Users,
      color: "text-cyan-500",
      bgColor: "bg-cyan-500/10",
      navigateTo: "customers" as PageType,
    },
  ]

  const recentQuotes = quotes.slice(0, 4)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground">Willkommen zurück! Hier ist Ihre Übersicht.</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => onNavigate("quotes")}>
            <Plus className="h-4 w-4 mr-2" />
            Neues Angebot
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card
            key={stat.label}
            className="cursor-pointer hover:shadow-md hover:border-primary/30 transition-all"
            onClick={() => onNavigate(stat.navigateTo)}
          >
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className={`w-12 h-12 rounded-lg ${stat.bgColor} flex items-center justify-center`}>
                  <stat.icon className={`h-6 w-6 ${stat.color}`} />
                </div>
                <span className="text-sm text-muted-foreground">{stat.change}</span>
              </div>
              <div className="mt-4">
                <p className="text-2xl font-bold">{stat.value}</p>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Daily Tasks Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => onNavigate("daily-tasks")}>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg bg-blue-500/10 flex items-center justify-center">
                <Clock className="h-6 w-6 text-blue-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{todaysTasks.length}</p>
                <p className="text-sm text-muted-foreground">Aufgaben heute</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card
          className={`cursor-pointer hover:shadow-md transition-shadow ${pendingDocTasks.length > 0 ? "border-amber-500/50" : ""}`}
          onClick={() => onNavigate("daily-tasks")}
        >
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg bg-amber-500/10 flex items-center justify-center">
                <AlertCircle className="h-6 w-6 text-amber-500" />
              </div>
              <div>
                <p className="text-2xl font-bold text-amber-600">{pendingDocTasks.length}</p>
                <p className="text-sm text-muted-foreground">Doku ausstehend</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => onNavigate("daily-tasks")}>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg bg-green-500/10 flex items-center justify-center">
                <CheckCircle2 className="h-6 w-6 text-green-500" />
              </div>
              <div>
                <p className="text-2xl font-bold text-green-600">{completedTasks.length}</p>
                <p className="text-sm text-muted-foreground">Erledigt</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Quotes */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Aktuelle Angebote</CardTitle>
              <CardDescription>Ihre letzten Angebote auf einen Blick</CardDescription>
            </div>
            <Button variant="ghost" size="sm" onClick={() => onNavigate("quotes")}>
              Alle anzeigen
              <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentQuotes.map((quote) => (
                <div
                  key={quote.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors cursor-pointer"
                  onClick={() => onNavigate("quotes")}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <FileText className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">{quote.id}</p>
                      <p className="text-sm text-muted-foreground">{quote.customerName}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">€{quote.total.toLocaleString()}</p>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full ${
                        quote.status === "Angenommen"
                          ? "bg-green-500/20 text-green-500"
                          : quote.status === "Versendet"
                            ? "bg-blue-500/20 text-blue-500"
                            : "bg-amber-500/20 text-amber-500"
                      }`}
                    >
                      {quote.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Pending Approvals & Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Aktionen erforderlich</CardTitle>
            <CardDescription>Freigaben und Aufgaben</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {pendingApprovals.length > 0 && (
                <div
                  className="flex items-start gap-3 p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 cursor-pointer hover:bg-amber-500/20 transition-colors"
                  onClick={() => onNavigate("suppliers")}
                >
                  <ClipboardCheck className="h-5 w-5 text-amber-600 mt-0.5" />
                  <div>
                    <p className="font-medium text-sm">{pendingApprovals.length} Bestellungen zur Freigabe</p>
                    <p className="text-xs text-muted-foreground">
                      €{pendingApprovals.reduce((sum, o) => sum + o.totalAmount, 0).toLocaleString()} Gesamtwert
                    </p>
                  </div>
                </div>
              )}
              {invoices.filter((i) => i.status === "Überfällig").length > 0 && (
                <div
                  className="flex items-start gap-3 p-3 rounded-lg bg-red-500/10 border border-red-500/20 cursor-pointer hover:bg-red-500/20 transition-colors"
                  onClick={() => onNavigate("invoices")}
                >
                  <AlertCircle className="h-5 w-5 text-red-600 mt-0.5" />
                  <div>
                    <p className="font-medium text-sm">
                      {invoices.filter((i) => i.status === "Überfällig").length} überfällige Rechnungen
                    </p>
                    <p className="text-xs text-muted-foreground">Zahlungserinnerung senden</p>
                  </div>
                </div>
              )}
              {pendingDocTasks.length > 0 && (
                <div
                  className="flex items-start gap-3 p-3 rounded-lg bg-muted/50 cursor-pointer hover:bg-muted transition-colors"
                  onClick={() => onNavigate("daily-tasks")}
                >
                  <Clock className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="font-medium text-sm">{pendingDocTasks.length} Aufgaben warten auf Dokumentation</p>
                    <p className="text-xs text-muted-foreground">Foto/Video/Audio hochladen</p>
                  </div>
                </div>
              )}
              {pendingApprovals.length === 0 &&
                invoices.filter((i) => i.status === "Überfällig").length === 0 &&
                pendingDocTasks.length === 0 && (
                  <div className="flex items-center justify-center p-6 text-center">
                    <div>
                      <CheckCircle2 className="h-10 w-10 text-green-500 mx-auto mb-2" />
                      <p className="text-sm text-muted-foreground">Alles erledigt!</p>
                    </div>
                  </div>
                )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Active Projects */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Aktive Projekte</CardTitle>
            <CardDescription>Fortschritt Ihrer laufenden Projekte</CardDescription>
          </div>
          <Button variant="ghost" size="sm" onClick={() => onNavigate("projects")}>
            Alle anzeigen
            <ArrowRight className="h-4 w-4 ml-1" />
          </Button>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {activeProjects.slice(0, 4).map((project) => (
              <div
                key={project.id}
                className="space-y-2 p-3 rounded-lg hover:bg-muted/50 cursor-pointer transition-colors"
                onClick={() => onNavigate("projects")}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{project.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {project.id} • {project.customerName} • Fällig: {project.endDate || "Offen"}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-semibold">{project.progress}%</span>
                    <p className="text-xs text-muted-foreground">
                      €{project.spent.toLocaleString()} / €{project.budget.toLocaleString()}
                    </p>
                  </div>
                </div>
                <Progress value={project.progress} className="h-2" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
