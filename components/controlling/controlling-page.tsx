"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { BarChart3, TrendingUp, TrendingDown, Euro, Target, Download, Eye, FileText } from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts"
import { useApp } from "@/lib/store"

interface ProjectControlling {
  id: string
  name: string
  revenue: number
  materialCosts: number
  laborCosts: number
  overheadCosts: number
  db1: number
  db2: number
  db1Percent: number
  db2Percent: number
  plannedRevenue: number
  status: "positiv" | "neutral" | "negativ"
}

const statusColors = {
  positiv: "bg-green-500/20 text-green-500",
  neutral: "bg-amber-500/20 text-amber-500",
  negativ: "bg-red-500/20 text-red-500",
}

export function ControllingPage() {
  const { projects, invoices } = useApp()
  const [timeRange, setTimeRange] = useState("quarter")
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false)
  const [selectedProject, setSelectedProject] = useState<ProjectControlling | null>(null)

  // Calculate project controlling data from actual projects
  const projectData: ProjectControlling[] = projects.map((project) => {
    const materialCosts = project.spent * 0.35
    const laborCosts = project.spent * 0.55
    const overheadCosts = project.spent * 0.1
    const revenue = project.budget * (project.progress / 100)
    const db1 = revenue - materialCosts
    const db2 = db1 - laborCosts - overheadCosts
    const db1Percent = revenue > 0 ? (db1 / revenue) * 100 : 0
    const db2Percent = revenue > 0 ? (db2 / revenue) * 100 : 0

    return {
      id: project.id,
      name: project.name,
      revenue,
      materialCosts,
      laborCosts,
      overheadCosts,
      db1,
      db2,
      db1Percent,
      db2Percent,
      plannedRevenue: project.budget,
      status: db2Percent > 10 ? "positiv" : db2Percent > 0 ? "neutral" : "negativ",
    }
  })

  const monthlyData = [
    { month: "Aug", revenue: 85000, costs: 68000 },
    { month: "Sep", revenue: 92000, costs: 74000 },
    { month: "Okt", revenue: 78000, costs: 65000 },
    { month: "Nov", revenue: 105000, costs: 82000 },
    { month: "Dez", revenue: 68000, costs: 55000 },
    { month: "Jan", revenue: 45000, costs: 38000 },
  ]

  const totalRevenue = projectData.reduce((sum, p) => sum + p.revenue, 0)
  const totalMaterial = projectData.reduce((sum, p) => sum + p.materialCosts, 0)
  const totalLabor = projectData.reduce((sum, p) => sum + p.laborCosts, 0)
  const totalOverhead = projectData.reduce((sum, p) => sum + p.overheadCosts, 0)
  const totalDB1 = projectData.reduce((sum, p) => sum + p.db1, 0)
  const totalDB2 = projectData.reduce((sum, p) => sum + p.db2, 0)
  const avgDB2Percent = totalRevenue > 0 ? (totalDB2 / totalRevenue) * 100 : 0

  const costDistribution = [
    { name: "Material", value: totalMaterial, color: "#3b82f6" },
    { name: "Lohn", value: totalLabor, color: "#10b981" },
    { name: "Gemeinkosten", value: totalOverhead, color: "#f59e0b" },
  ]

  const openProjectDetail = (project: ProjectControlling) => {
    setSelectedProject(project)
    setIsDetailDialogOpen(true)
  }

  const exportToCSV = () => {
    const headers = ["Projekt", "Umsatz", "Material", "Lohn", "DB I", "DB II", "DB II %"]
    const rows = projectData.map((p) => [
      p.name,
      p.revenue.toFixed(2),
      p.materialCosts.toFixed(2),
      p.laborCosts.toFixed(2),
      p.db1.toFixed(2),
      p.db2.toFixed(2),
      p.db2Percent.toFixed(1),
    ])

    const csvContent = [headers, ...rows].map((row) => row.join(";")).join("\n")
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `controlling-export-${new Date().toISOString().split("T")[0]}.csv`
    link.click()
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Controlling</h1>
          <p className="text-muted-foreground">Deckungsbeiträge und Projektanalysen</p>
        </div>
        <div className="flex gap-2">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="month">Diesen Monat</SelectItem>
              <SelectItem value="quarter">Dieses Quartal</SelectItem>
              <SelectItem value="year">Dieses Jahr</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={exportToCSV}>
            <Download className="h-4 w-4 mr-2" />
            CSV Export
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                <Euro className="h-5 w-5 text-blue-500" />
              </div>
              <Badge variant="secondary" className="bg-green-500/20 text-green-500">
                <TrendingUp className="h-3 w-3 mr-1" />
                +12%
              </Badge>
            </div>
            <div className="mt-4">
              <p className="text-2xl font-bold">
                {totalRevenue.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}
              </p>
              <p className="text-sm text-muted-foreground">Gesamtumsatz</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                <BarChart3 className="h-5 w-5 text-green-500" />
              </div>
            </div>
            <div className="mt-4">
              <p className="text-2xl font-bold">
                {totalDB1.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}
              </p>
              <p className="text-sm text-muted-foreground">Deckungsbeitrag I</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-lg bg-amber-500/10 flex items-center justify-center">
                <Target className="h-5 w-5 text-amber-500" />
              </div>
              <Badge
                variant="secondary"
                className={avgDB2Percent > 10 ? "bg-green-500/20 text-green-500" : "bg-amber-500/20 text-amber-500"}
              >
                {avgDB2Percent.toFixed(1)}%
              </Badge>
            </div>
            <div className="mt-4">
              <p className="text-2xl font-bold">
                {totalDB2.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}
              </p>
              <p className="text-sm text-muted-foreground">Deckungsbeitrag II</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-lg bg-cyan-500/10 flex items-center justify-center">
                <TrendingDown className="h-5 w-5 text-cyan-500" />
              </div>
            </div>
            <div className="mt-4">
              <p className="text-2xl font-bold">
                {(totalMaterial + totalLabor + totalOverhead).toLocaleString("de-DE", {
                  style: "currency",
                  currency: "EUR",
                })}
              </p>
              <p className="text-sm text-muted-foreground">Gesamtkosten</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Umsatz & Kosten</CardTitle>
            <CardDescription>Monatliche Entwicklung</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="month" className="text-xs" />
                  <YAxis className="text-xs" tickFormatter={(v) => `€${v / 1000}k`} />
                  <Tooltip
                    formatter={(value: number) => value.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                  />
                  <Bar dataKey="revenue" name="Umsatz" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="costs" name="Kosten" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Kostenverteilung</CardTitle>
            <CardDescription>Nach Kostenart</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={costDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {costDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number) => value.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Project Table */}
      <Card>
        <CardHeader>
          <CardTitle>Projekt-Controlling</CardTitle>
          <CardDescription>Deckungsbeiträge pro Projekt - Klicken Sie auf ein Projekt für Details</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Projekt</TableHead>
                  <TableHead className="text-right">Umsatz</TableHead>
                  <TableHead className="text-right">Material</TableHead>
                  <TableHead className="text-right">Lohn</TableHead>
                  <TableHead className="text-right">DB I</TableHead>
                  <TableHead className="text-right">DB II</TableHead>
                  <TableHead className="text-right">DB II %</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-10"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {projectData.map((project) => (
                  <TableRow
                    key={project.id}
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => openProjectDetail(project)}
                  >
                    <TableCell>
                      <div>
                        <p className="font-medium">{project.name}</p>
                        <p className="text-xs text-muted-foreground">{project.id}</p>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      {project.revenue.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}
                    </TableCell>
                    <TableCell className="text-right">
                      {project.materialCosts.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}
                    </TableCell>
                    <TableCell className="text-right">
                      {project.laborCosts.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {project.db1.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      <span className={project.db2 < 0 ? "text-red-500" : ""}>
                        {project.db2.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <span
                        className={
                          project.db2Percent < 0 ? "text-red-500" : project.db2Percent > 10 ? "text-green-500" : ""
                        }
                      >
                        {project.db2Percent.toFixed(1)}%
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className={statusColors[project.status]}>
                        {project.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Button variant="ghost" size="icon">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Project Detail Dialog */}
      <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
        <DialogContent className="sm:max-w-[700px]">
          <DialogHeader>
            <DialogTitle>{selectedProject?.name}</DialogTitle>
            <DialogDescription>Detaillierte Kostenanalyse und Deckungsbeitragsrechnung</DialogDescription>
          </DialogHeader>
          {selectedProject && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-4 bg-muted rounded-lg">
                  <p className="text-sm text-muted-foreground">Umsatz</p>
                  <p className="text-xl font-bold">
                    {selectedProject.revenue.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}
                  </p>
                </div>
                <div className="p-4 bg-muted rounded-lg">
                  <p className="text-sm text-muted-foreground">Geplant</p>
                  <p className="text-xl font-bold">
                    {selectedProject.plannedRevenue.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}
                  </p>
                </div>
                <div className="p-4 bg-muted rounded-lg">
                  <p className="text-sm text-muted-foreground">DB II</p>
                  <p className={`text-xl font-bold ${selectedProject.db2 < 0 ? "text-red-500" : "text-green-500"}`}>
                    {selectedProject.db2.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}
                  </p>
                </div>
                <div className="p-4 bg-muted rounded-lg">
                  <p className="text-sm text-muted-foreground">DB II %</p>
                  <p
                    className={`text-xl font-bold ${selectedProject.db2Percent < 0 ? "text-red-500" : "text-green-500"}`}
                  >
                    {selectedProject.db2Percent.toFixed(1)}%
                  </p>
                </div>
              </div>

              <div className="border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Position</TableHead>
                      <TableHead className="text-right">Betrag</TableHead>
                      <TableHead className="text-right">% vom Umsatz</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell className="font-medium">Umsatz</TableCell>
                      <TableCell className="text-right">
                        {selectedProject.revenue.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}
                      </TableCell>
                      <TableCell className="text-right">100%</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="text-muted-foreground">- Materialkosten</TableCell>
                      <TableCell className="text-right text-red-500">
                        -{selectedProject.materialCosts.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}
                      </TableCell>
                      <TableCell className="text-right">
                        {((selectedProject.materialCosts / selectedProject.revenue) * 100).toFixed(1)}%
                      </TableCell>
                    </TableRow>
                    <TableRow className="bg-muted/50">
                      <TableCell className="font-medium">= Deckungsbeitrag I</TableCell>
                      <TableCell className="text-right font-medium">
                        {selectedProject.db1.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}
                      </TableCell>
                      <TableCell className="text-right">{selectedProject.db1Percent.toFixed(1)}%</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="text-muted-foreground">- Lohnkosten</TableCell>
                      <TableCell className="text-right text-red-500">
                        -{selectedProject.laborCosts.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}
                      </TableCell>
                      <TableCell className="text-right">
                        {((selectedProject.laborCosts / selectedProject.revenue) * 100).toFixed(1)}%
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="text-muted-foreground">- Gemeinkosten</TableCell>
                      <TableCell className="text-right text-red-500">
                        -{selectedProject.overheadCosts.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}
                      </TableCell>
                      <TableCell className="text-right">
                        {((selectedProject.overheadCosts / selectedProject.revenue) * 100).toFixed(1)}%
                      </TableCell>
                    </TableRow>
                    <TableRow className="bg-muted/50">
                      <TableCell className="font-bold">= Deckungsbeitrag II</TableCell>
                      <TableCell
                        className={`text-right font-bold ${selectedProject.db2 < 0 ? "text-red-500" : "text-green-500"}`}
                      >
                        {selectedProject.db2.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}
                      </TableCell>
                      <TableCell
                        className={`text-right font-bold ${selectedProject.db2Percent < 0 ? "text-red-500" : "text-green-500"}`}
                      >
                        {selectedProject.db2Percent.toFixed(1)}%
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>

              <div className="p-4 bg-muted rounded-lg">
                <p className="text-sm text-muted-foreground mb-2">Bewertung</p>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className={statusColors[selectedProject.status]}>
                    {selectedProject.status}
                  </Badge>
                  <span className="text-sm">
                    {selectedProject.status === "positiv" && "Das Projekt liegt über dem Ziel-DB von 10%"}
                    {selectedProject.status === "neutral" && "Das Projekt liegt unter dem Ziel-DB von 10%"}
                    {selectedProject.status === "negativ" && "Das Projekt ist defizitär - Maßnahmen erforderlich"}
                  </span>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDetailDialogOpen(false)}>
              Schließen
            </Button>
            <Button>
              <FileText className="h-4 w-4 mr-2" />
              Bericht erstellen
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
