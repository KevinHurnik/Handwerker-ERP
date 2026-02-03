"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  Plus,
  Search,
  Phone,
  Mail,
  MoreHorizontal,
  FolderKanban,
  CheckCircle2,
  Clock,
  Edit,
  Trash2,
  UserPlus,
} from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useAppState } from "@/lib/store"

const statusColors: Record<string, string> = {
  Aktiv: "bg-green-500/20 text-green-600",
  Urlaub: "bg-blue-500/20 text-blue-600",
  Krank: "bg-amber-500/20 text-amber-600",
  Inaktiv: "bg-muted text-muted-foreground",
}

const roleColors: Record<string, string> = {
  Bauleiter: "bg-primary/20 text-primary",
  Monteur: "bg-violet-500/20 text-violet-600",
  Elektriker: "bg-amber-500/20 text-amber-600",
  Installateur: "bg-cyan-500/20 text-cyan-600",
  Auszubildender: "bg-pink-500/20 text-pink-600",
}

export function TeamPage() {
  const { employees, projects, tasks, addEmployee, updateEmployee, deleteEmployee } = useAppState()
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isProjectDialogOpen, setIsProjectDialogOpen] = useState(false)
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string | null>(null)
  const [selectedProjects, setSelectedProjects] = useState<string[]>([])
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    role: "",
    status: "Aktiv" as "Aktiv" | "Urlaub" | "Krank",
  })

  const selectedEmployee = selectedEmployeeId ? employees.find((e) => e.id === selectedEmployeeId) : null

  const filteredEmployees = employees.filter((emp) => {
    const matchesSearch =
      emp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      emp.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      emp.role.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === "all" || emp.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const getEmployeeTaskStats = (employeeId: string) => {
    const employeeTasks = tasks.filter((t) => t.assignedTo === employeeId && t.date === "2026-01-08")
    const completed = employeeTasks.filter((t) => t.status === "Erledigt").length
    const pending = employeeTasks.filter((t) => t.status !== "Erledigt").length
    return { completed, pending }
  }

  const handleSubmit = () => {
    addEmployee({
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      role: formData.role,
      status: "Aktiv",
      projectIds: [],
    })
    setIsDialogOpen(false)
    setFormData({ name: "", email: "", phone: "", role: "", status: "Aktiv" })
  }

  const openEditDialog = (employeeId: string) => {
    const employee = employees.find((e) => e.id === employeeId)
    if (!employee) return
    setSelectedEmployeeId(employeeId)
    setFormData({
      name: employee.name,
      email: employee.email,
      phone: employee.phone,
      role: employee.role,
      status: employee.status,
    })
    setIsEditDialogOpen(true)
  }

  const handleEditSubmit = () => {
    if (!selectedEmployeeId) return
    updateEmployee(selectedEmployeeId, formData)
    setIsEditDialogOpen(false)
    setSelectedEmployeeId(null)
    setFormData({ name: "", email: "", phone: "", role: "", status: "Aktiv" })
  }

  const openProjectDialog = (employeeId: string) => {
    const employee = employees.find((e) => e.id === employeeId)
    if (!employee) return
    setSelectedEmployeeId(employeeId)
    setSelectedProjects(employee.projectIds)
    setIsProjectDialogOpen(true)
  }

  const toggleProject = (projectId: string) => {
    setSelectedProjects((prev) =>
      prev.includes(projectId) ? prev.filter((id) => id !== projectId) : [...prev, projectId],
    )
  }

  const handleProjectSubmit = () => {
    if (!selectedEmployeeId) return
    updateEmployee(selectedEmployeeId, { projectIds: selectedProjects })
    setIsProjectDialogOpen(false)
    setSelectedEmployeeId(null)
    setSelectedProjects([])
  }

  const handleDelete = (employeeId: string) => {
    deleteEmployee(employeeId)
  }

  const activeCount = employees.filter((e) => e.status === "Aktiv").length
  const onVacationCount = employees.filter((e) => e.status === "Urlaub").length

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Team</h1>
          <p className="text-muted-foreground">Verwalten Sie Ihre Mitarbeiter und Projektzuordnungen</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Neuer Mitarbeiter
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Neuen Mitarbeiter anlegen</DialogTitle>
              <DialogDescription>Fügen Sie einen neuen Mitarbeiter zu Ihrem Team hinzu</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Max Mustermann"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="email">E-Mail</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="m.mustermann@firma.de"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Telefon</Label>
                  <Input
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+49 171 1234567"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="role">Rolle</Label>
                <Select onValueChange={(v) => setFormData({ ...formData, role: v })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Rolle wählen" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Bauleiter">Bauleiter</SelectItem>
                    <SelectItem value="Monteur">Monteur</SelectItem>
                    <SelectItem value="Elektriker">Elektriker</SelectItem>
                    <SelectItem value="Installateur">Installateur</SelectItem>
                    <SelectItem value="Auszubildender">Auszubildender</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Abbrechen
              </Button>
              <Button onClick={handleSubmit} disabled={!formData.name || !formData.role}>
                Mitarbeiter anlegen
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">{employees.length}</div>
            <p className="text-sm text-muted-foreground">Gesamt</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-green-600">{activeCount}</div>
            <p className="text-sm text-muted-foreground">Aktiv</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-blue-600">{onVacationCount}</div>
            <p className="text-sm text-muted-foreground">Im Urlaub</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-primary">
              {employees.reduce((sum, e) => sum + e.projectIds.length, 0)}
            </div>
            <p className="text-sm text-muted-foreground">Projektzuordnungen</p>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Mitarbeiter suchen..."
            className="pl-9"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full md:w-48">
            <SelectValue placeholder="Status filtern" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Alle Status</SelectItem>
            <SelectItem value="Aktiv">Aktiv</SelectItem>
            <SelectItem value="Urlaub">Urlaub</SelectItem>
            <SelectItem value="Krank">Krank</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Employee List */}
      <div className="grid gap-4">
        {filteredEmployees.map((employee) => {
          const taskStats = getEmployeeTaskStats(employee.id)
          return (
            <Card key={employee.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="flex items-start gap-4 flex-1">
                    <Avatar className="h-12 w-12">
                      <AvatarFallback className="bg-primary/10 text-primary font-medium">
                        {employee.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold">{employee.name}</h3>
                        <Badge variant="secondary" className={roleColors[employee.role] || "bg-muted"}>
                          {employee.role}
                        </Badge>
                        <Badge variant="secondary" className={statusColors[employee.status]}>
                          {employee.status}
                        </Badge>
                      </div>
                      <div className="flex flex-wrap gap-4 mt-2 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Mail className="h-3 w-3" />
                          {employee.email}
                        </span>
                        <span className="flex items-center gap-1">
                          <Phone className="h-3 w-3" />
                          {employee.phone}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-4 mt-2 text-sm">
                        <span className="flex items-center gap-1 text-muted-foreground">
                          <FolderKanban className="h-3 w-3" />
                          {employee.projectIds.length} Projekte
                        </span>
                        <span className="flex items-center gap-1 text-green-600">
                          <CheckCircle2 className="h-3 w-3" />
                          {taskStats.completed} erledigt
                        </span>
                        <span className="flex items-center gap-1 text-amber-600">
                          <Clock className="h-3 w-3" />
                          {taskStats.pending} offen
                        </span>
                      </div>
                    </div>
                  </div>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => openEditDialog(employee.id)}>
                        <Edit className="h-4 w-4 mr-2" />
                        Bearbeiten
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => openProjectDialog(employee.id)}>
                        <UserPlus className="h-4 w-4 mr-2" />
                        Projekte zuweisen
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => handleDelete(employee.id)} className="text-destructive">
                        <Trash2 className="h-4 w-4 mr-2" />
                        Löschen
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Mitarbeiter bearbeiten</DialogTitle>
            <DialogDescription>Bearbeiten Sie die Mitarbeiterdaten</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>E-Mail</Label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Telefon</Label>
                <Input value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Rolle</Label>
                <Select value={formData.role} onValueChange={(v) => setFormData({ ...formData, role: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Bauleiter">Bauleiter</SelectItem>
                    <SelectItem value="Monteur">Monteur</SelectItem>
                    <SelectItem value="Elektriker">Elektriker</SelectItem>
                    <SelectItem value="Installateur">Installateur</SelectItem>
                    <SelectItem value="Auszubildender">Auszubildender</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select
                  value={formData.status}
                  onValueChange={(v) => setFormData({ ...formData, status: v as "Aktiv" | "Urlaub" | "Krank" })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Aktiv">Aktiv</SelectItem>
                    <SelectItem value="Urlaub">Urlaub</SelectItem>
                    <SelectItem value="Krank">Krank</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              Abbrechen
            </Button>
            <Button onClick={handleEditSubmit}>Speichern</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Project Assignment Dialog */}
      <Dialog open={isProjectDialogOpen} onOpenChange={setIsProjectDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Projekte zuweisen</DialogTitle>
            <DialogDescription>
              {selectedEmployee?.name} - Wählen Sie die Projekte für diesen Mitarbeiter
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-3">
            {projects.map((project) => (
              <div
                key={project.id}
                className="flex items-center space-x-3 p-3 rounded-lg border hover:bg-muted/50 cursor-pointer"
                onClick={() => toggleProject(project.id)}
              >
                <Checkbox
                  checked={selectedProjects.includes(project.id)}
                  onCheckedChange={() => toggleProject(project.id)}
                />
                <div className="flex-1">
                  <p className="font-medium">{project.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {project.id} • {project.customerName}
                  </p>
                </div>
                <Badge
                  variant="secondary"
                  className={
                    project.status === "In Arbeit"
                      ? "bg-blue-500/20 text-blue-500"
                      : project.status === "Abgeschlossen"
                        ? "bg-green-500/20 text-green-500"
                        : "bg-muted"
                  }
                >
                  {project.status}
                </Badge>
              </div>
            ))}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsProjectDialogOpen(false)}>
              Abbrechen
            </Button>
            <Button onClick={handleProjectSubmit}>{selectedProjects.length} Projekte zuweisen</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
