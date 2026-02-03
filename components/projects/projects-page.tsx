"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Textarea } from "@/components/ui/textarea"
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Plus,
  Search,
  FolderKanban,
  Calendar,
  Users,
  MapPin,
  MoreHorizontal,
  Eye,
  UserPlus,
  Edit,
  Trash2,
  FileText,
  Receipt,
  Euro,
} from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Progress } from "@/components/ui/progress"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { useAppState, type Project } from "@/lib/store"

const statusColors: Record<string, string> = {
  Planung: "bg-muted text-muted-foreground",
  "In Arbeit": "bg-blue-500/20 text-blue-500",
  Pausiert: "bg-amber-500/20 text-amber-500",
  Abgeschlossen: "bg-green-500/20 text-green-500",
}

export function ProjectsPage() {
  const {
    projects,
    customers,
    employees,
    quotes,
    invoices,
    addProject,
    updateProject,
    deleteProject,
    addProjectExpense,
  } = useAppState()
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isTeamDialogOpen, setIsTeamDialogOpen] = useState(false)
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isExpenseDialogOpen, setIsExpenseDialogOpen] = useState(false)
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null)
  const [selectedTeamMembers, setSelectedTeamMembers] = useState<string[]>([])
  const [formData, setFormData] = useState({
    name: "",
    customerId: "",
    startDate: "",
    endDate: "",
    budget: "",
    address: "",
    description: "",
    status: "Planung" as Project["status"],
    progress: "0",
  })
  const [expenseData, setExpenseData] = useState({
    amount: "",
    description: "",
  })

  const selectedProject = selectedProjectId ? projects.find((p) => p.id === selectedProjectId) : null

  const filteredProjects = projects.filter((project) => {
    const matchesSearch =
      project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      project.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      project.id.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === "all" || project.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const handleSubmit = () => {
    const customer = customers.find((c) => c.id === formData.customerId)
    addProject({
      name: formData.name,
      customerId: formData.customerId,
      customerName: customer?.company || "",
      status: "Planung",
      progress: 0,
      startDate: formData.startDate ? new Date(formData.startDate).toLocaleDateString("de-DE") : "",
      endDate: formData.endDate ? new Date(formData.endDate).toLocaleDateString("de-DE") : "",
      budget: Number(formData.budget),
      spent: 0,
      address: formData.address,
      team: [],
      description: formData.description,
    })
    setIsDialogOpen(false)
    setFormData({
      name: "",
      customerId: "",
      startDate: "",
      endDate: "",
      budget: "",
      address: "",
      description: "",
      status: "Planung",
      progress: "0",
    })
  }

  const openTeamDialog = (projectId: string) => {
    const project = projects.find((p) => p.id === projectId)
    if (!project) return
    setSelectedProjectId(projectId)
    setSelectedTeamMembers(project.team)
    setIsTeamDialogOpen(true)
  }

  const openDetailDialog = (projectId: string) => {
    setSelectedProjectId(projectId)
    setIsDetailDialogOpen(true)
  }

  const openEditDialog = (projectId: string) => {
    const project = projects.find((p) => p.id === projectId)
    if (!project) return
    setSelectedProjectId(projectId)
    setFormData({
      name: project.name,
      customerId: project.customerId,
      startDate: "",
      endDate: "",
      budget: String(project.budget),
      address: project.address,
      description: project.description || "",
      status: project.status,
      progress: String(project.progress),
    })
    setIsEditDialogOpen(true)
  }

  const openExpenseDialog = (projectId: string) => {
    setSelectedProjectId(projectId)
    setExpenseData({ amount: "", description: "" })
    setIsExpenseDialogOpen(true)
  }

  const handleExpenseSubmit = () => {
    if (!selectedProjectId || !expenseData.amount) return
    addProjectExpense(selectedProjectId, Number(expenseData.amount), expenseData.description)
    setIsExpenseDialogOpen(false)
    setSelectedProjectId(null)
    setExpenseData({ amount: "", description: "" })
  }

  const handleEditSubmit = () => {
    if (!selectedProjectId) return
    updateProject(selectedProjectId, {
      name: formData.name,
      budget: Number(formData.budget),
      address: formData.address,
      description: formData.description,
      status: formData.status,
      progress: Number(formData.progress),
    })
    setIsEditDialogOpen(false)
    setSelectedProjectId(null)
  }

  const handleTeamUpdate = () => {
    if (!selectedProjectId) return
    updateProject(selectedProjectId, { team: selectedTeamMembers })
    setIsTeamDialogOpen(false)
    setSelectedProjectId(null)
    setSelectedTeamMembers([])
  }

  const toggleTeamMember = (name: string) => {
    setSelectedTeamMembers((prev) => (prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]))
  }

  const handleDeleteProject = (projectId: string) => {
    deleteProject(projectId)
  }

  const updateProjectStatus = (projectId: string, newStatus: Project["status"]) => {
    updateProject(projectId, {
      status: newStatus,
      progress: newStatus === "Abgeschlossen" ? 100 : undefined,
    })
  }

  const getProjectQuotes = (projectId: string) => {
    const project = projects.find((p) => p.id === projectId)
    if (!project?.quoteId) return []
    return quotes.filter((q) => q.id === project.quoteId)
  }

  const getProjectInvoices = (projectId: string) => {
    return invoices.filter((i) => i.projectId === projectId)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Projekte</h1>
          <p className="text-muted-foreground">Verwalten Sie Ihre Bauprojekte und Aufträge</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Neues Projekt
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Neues Projekt anlegen</DialogTitle>
              <DialogDescription>Erstellen Sie ein neues Bauprojekt</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Projektname</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="z.B. Neubau Einfamilienhaus"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="customer">Kunde</Label>
                <Select onValueChange={(v) => setFormData({ ...formData, customerId: v })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Kunde wählen" />
                  </SelectTrigger>
                  <SelectContent>
                    {customers.map((customer) => (
                      <SelectItem key={customer.id} value={customer.id}>
                        {customer.company}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Beschreibung</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Projektbeschreibung..."
                  rows={2}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="startDate">Startdatum</Label>
                  <Input
                    id="startDate"
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="endDate">Enddatum</Label>
                  <Input
                    id="endDate"
                    type="date"
                    value={formData.endDate}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="budget">Budget (€)</Label>
                <Input
                  id="budget"
                  type="number"
                  value={formData.budget}
                  onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                  placeholder="z.B. 50000"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="address">Adresse</Label>
                <Input
                  id="address"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="Musterstraße 1, 12345 Stadt"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Abbrechen
              </Button>
              <Button onClick={handleSubmit}>Projekt anlegen</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Projekt suchen..."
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
            <SelectItem value="Planung">Planung</SelectItem>
            <SelectItem value="In Arbeit">In Arbeit</SelectItem>
            <SelectItem value="Pausiert">Pausiert</SelectItem>
            <SelectItem value="Abgeschlossen">Abgeschlossen</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-4">
        {filteredProjects.map((project) => (
          <Card key={project.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex items-start gap-4 flex-1">
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <FolderKanban className="h-6 w-6 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold">{project.id}</h3>
                      <Badge variant="secondary" className={statusColors[project.status]}>
                        {project.status}
                      </Badge>
                    </div>
                    <p className="font-medium mt-1">{project.name}</p>
                    <p className="text-sm text-muted-foreground">{project.customerName}</p>
                    <div className="flex flex-wrap gap-4 mt-2 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {project.address}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {project.startDate} - {project.endDate || "Offen"}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-3">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      {project.team.length > 0 ? (
                        <div className="flex -space-x-2">
                          {project.team.slice(0, 4).map((member, idx) => (
                            <Avatar key={idx} className="h-7 w-7 border-2 border-background">
                              <AvatarFallback className="text-xs bg-primary/10 text-primary">
                                {member
                                  .split(" ")
                                  .map((n) => n[0])
                                  .join("")}
                              </AvatarFallback>
                            </Avatar>
                          ))}
                          {project.team.length > 4 && (
                            <div className="h-7 w-7 rounded-full bg-muted flex items-center justify-center text-xs font-medium border-2 border-background">
                              +{project.team.length - 4}
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="text-sm text-muted-foreground">Keine Mitarbeiter zugeordnet</span>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 px-2 ml-2"
                        onClick={() => openTeamDialog(project.id)}
                      >
                        <UserPlus className="h-3 w-3 mr-1" />
                        Team
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end gap-4">
                  <div className="w-full sm:w-48">
                    <div className="flex justify-between text-sm mb-1">
                      <span>Fortschritt</span>
                      <span className="font-medium">{project.progress}%</span>
                    </div>
                    <Progress value={project.progress} className="h-2" />
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold">€{project.spent.toLocaleString()}</p>
                    <p className="text-xs text-muted-foreground">von €{project.budget.toLocaleString()} Budget</p>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => openDetailDialog(project.id)}>
                        <Eye className="h-4 w-4 mr-2" />
                        Details anzeigen
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => openEditDialog(project.id)}>
                        <Edit className="h-4 w-4 mr-2" />
                        Bearbeiten
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => openTeamDialog(project.id)}>
                        <UserPlus className="h-4 w-4 mr-2" />
                        Team verwalten
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => openExpenseDialog(project.id)}>
                        <Euro className="h-4 w-4 mr-2" />
                        Kosten buchen
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      {project.status !== "Abgeschlossen" && (
                        <DropdownMenuItem onClick={() => updateProjectStatus(project.id, "Abgeschlossen")}>
                          <FolderKanban className="h-4 w-4 mr-2" />
                          Als abgeschlossen markieren
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem onClick={() => handleDeleteProject(project.id)} className="text-destructive">
                        <Trash2 className="h-4 w-4 mr-2" />
                        Löschen
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Team Dialog */}
      <Dialog open={isTeamDialogOpen} onOpenChange={setIsTeamDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Team verwalten</DialogTitle>
            <DialogDescription>{selectedProject?.name}</DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-3 max-h-[400px] overflow-y-auto">
            {employees.map((emp) => (
              <div
                key={emp.id}
                className="flex items-center space-x-3 p-3 rounded-lg border hover:bg-muted/50 cursor-pointer"
                onClick={() => toggleTeamMember(emp.name)}
              >
                <Checkbox
                  checked={selectedTeamMembers.includes(emp.name)}
                  onCheckedChange={() => toggleTeamMember(emp.name)}
                />
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="text-xs bg-primary/10 text-primary">
                    {emp.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <p className="font-medium text-sm">{emp.name}</p>
                  <p className="text-xs text-muted-foreground">{emp.role}</p>
                </div>
                <Badge
                  variant="secondary"
                  className={emp.status === "Aktiv" ? "bg-green-500/20 text-green-500" : "bg-muted"}
                >
                  {emp.status}
                </Badge>
              </div>
            ))}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsTeamDialogOpen(false)}>
              Abbrechen
            </Button>
            <Button onClick={handleTeamUpdate}>{selectedTeamMembers.length} Mitarbeiter zuweisen</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Detail Dialog */}
      <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
        <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{selectedProject?.name}</DialogTitle>
            <DialogDescription>
              {selectedProject?.id} • {selectedProject?.customerName}
            </DialogDescription>
          </DialogHeader>
          {selectedProject && (
            <Tabs defaultValue="overview" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="overview">Übersicht</TabsTrigger>
                <TabsTrigger value="team">Team</TabsTrigger>
                <TabsTrigger value="documents">Dokumente</TabsTrigger>
              </TabsList>
              <TabsContent value="overview" className="space-y-4 mt-4">
                <div className="grid grid-cols-2 gap-4">
                  <Card>
                    <CardContent className="pt-6">
                      <div className="text-sm text-muted-foreground mb-1">Budget</div>
                      <p className="text-2xl font-bold">€{selectedProject.budget.toLocaleString()}</p>
                      <p className="text-sm text-muted-foreground">
                        €{selectedProject.spent.toLocaleString()} ausgegeben
                      </p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="pt-6">
                      <div className="text-sm text-muted-foreground mb-1">Fortschritt</div>
                      <p className="text-2xl font-bold">{selectedProject.progress}%</p>
                      <Progress value={selectedProject.progress} className="mt-2 h-2" />
                    </CardContent>
                  </Card>
                </div>
                <div className="space-y-3">
                  <div className="p-3 border rounded-lg">
                    <p className="text-sm text-muted-foreground">Adresse</p>
                    <p className="font-medium">{selectedProject.address}</p>
                  </div>
                  <div className="p-3 border rounded-lg">
                    <p className="text-sm text-muted-foreground">Zeitraum</p>
                    <p className="font-medium">
                      {selectedProject.startDate} - {selectedProject.endDate || "Offen"}
                    </p>
                  </div>
                  {selectedProject.description && (
                    <div className="p-3 border rounded-lg">
                      <p className="text-sm text-muted-foreground">Beschreibung</p>
                      <p className="font-medium">{selectedProject.description}</p>
                    </div>
                  )}
                </div>
                <div className="pt-2">
                  <Button
                    variant="outline"
                    className="w-full bg-transparent"
                    onClick={() => {
                      setIsDetailDialogOpen(false)
                      openExpenseDialog(selectedProject.id)
                    }}
                  >
                    <Euro className="h-4 w-4 mr-2" />
                    Kosten buchen
                  </Button>
                </div>
              </TabsContent>
              <TabsContent value="team" className="space-y-4 mt-4">
                {selectedProject.team.length > 0 ? (
                  <div className="space-y-2">
                    {selectedProject.team.map((member, idx) => {
                      const emp = employees.find((e) => e.name === member)
                      return (
                        <div key={idx} className="flex items-center gap-3 p-3 border rounded-lg">
                          <Avatar className="h-10 w-10">
                            <AvatarFallback className="bg-primary/10 text-primary">
                              {member
                                .split(" ")
                                .map((n) => n[0])
                                .join("")}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium">{member}</p>
                            <p className="text-sm text-muted-foreground">{emp?.role || "Mitarbeiter"}</p>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">Keine Mitarbeiter zugeordnet</div>
                )}
              </TabsContent>
              <TabsContent value="documents" className="space-y-4 mt-4">
                {(() => {
                  const projectQuotes = getProjectQuotes(selectedProject.id)
                  const projectInvoices = getProjectInvoices(selectedProject.id)
                  return (
                    <div className="space-y-4">
                      <div>
                        <h4 className="font-medium mb-2 flex items-center gap-2">
                          <FileText className="h-4 w-4" />
                          Angebote
                        </h4>
                        {projectQuotes.length > 0 ? (
                          projectQuotes.map((quote) => (
                            <div key={quote.id} className="flex items-center justify-between p-3 border rounded-lg">
                              <div>
                                <p className="font-medium">{quote.id}</p>
                                <p className="text-sm text-muted-foreground">{quote.title}</p>
                              </div>
                              <div className="text-right">
                                <Badge
                                  variant="secondary"
                                  className={
                                    quote.status === "Angenommen" ? "bg-green-500/20 text-green-500" : "bg-muted"
                                  }
                                >
                                  {quote.status}
                                </Badge>
                                <p className="font-medium mt-1">€{quote.total.toLocaleString()}</p>
                              </div>
                            </div>
                          ))
                        ) : (
                          <p className="text-sm text-muted-foreground">Keine Angebote</p>
                        )}
                      </div>
                      <div>
                        <h4 className="font-medium mb-2 flex items-center gap-2">
                          <Receipt className="h-4 w-4" />
                          Rechnungen
                        </h4>
                        {projectInvoices.length > 0 ? (
                          projectInvoices.map((invoice) => (
                            <div key={invoice.id} className="flex items-center justify-between p-3 border rounded-lg">
                              <div>
                                <p className="font-medium">{invoice.id}</p>
                                <p className="text-sm text-muted-foreground">{invoice.type}</p>
                              </div>
                              <div className="text-right">
                                <Badge
                                  variant="secondary"
                                  className={
                                    invoice.status === "Bezahlt"
                                      ? "bg-green-500/20 text-green-500"
                                      : invoice.status === "Überfällig"
                                        ? "bg-red-500/20 text-red-500"
                                        : "bg-blue-500/20 text-blue-500"
                                  }
                                >
                                  {invoice.status}
                                </Badge>
                                <p className="font-medium mt-1">€{invoice.total.toLocaleString()}</p>
                              </div>
                            </div>
                          ))
                        ) : (
                          <p className="text-sm text-muted-foreground">Keine Rechnungen</p>
                        )}
                      </div>
                    </div>
                  )
                })()}
              </TabsContent>
            </Tabs>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Projekt bearbeiten</DialogTitle>
            <DialogDescription>Bearbeiten Sie die Projektdaten</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label>Projektname</Label>
              <Input value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Beschreibung</Label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={2}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Status</Label>
                <Select
                  value={formData.status}
                  onValueChange={(v) => setFormData({ ...formData, status: v as Project["status"] })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Planung">Planung</SelectItem>
                    <SelectItem value="In Arbeit">In Arbeit</SelectItem>
                    <SelectItem value="Pausiert">Pausiert</SelectItem>
                    <SelectItem value="Abgeschlossen">Abgeschlossen</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Fortschritt (%)</Label>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  value={formData.progress}
                  onChange={(e) => setFormData({ ...formData, progress: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Budget (€)</Label>
              <Input
                type="number"
                value={formData.budget}
                onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Adresse</Label>
              <Input value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })} />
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

      <Dialog open={isExpenseDialogOpen} onOpenChange={setIsExpenseDialogOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Kosten buchen</DialogTitle>
            <DialogDescription>
              {selectedProject?.name} - Aktuelle Kosten: €{selectedProject?.spent.toLocaleString()}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="expense-amount">Betrag (€)</Label>
              <Input
                id="expense-amount"
                type="number"
                value={expenseData.amount}
                onChange={(e) => setExpenseData({ ...expenseData, amount: e.target.value })}
                placeholder="z.B. 1500"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="expense-description">Beschreibung</Label>
              <Textarea
                id="expense-description"
                value={expenseData.description}
                onChange={(e) => setExpenseData({ ...expenseData, description: e.target.value })}
                placeholder="z.B. Materialkosten für Elektroinstallation"
                rows={2}
              />
            </div>
            {selectedProject && (
              <div className="p-3 bg-muted rounded-lg">
                <div className="flex justify-between text-sm">
                  <span>Aktuelles Budget:</span>
                  <span className="font-medium">€{selectedProject.budget.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Bisherige Kosten:</span>
                  <span className="font-medium">€{selectedProject.spent.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm mt-2 pt-2 border-t">
                  <span>Nach Buchung:</span>
                  <span
                    className={`font-medium ${(selectedProject.spent + Number(expenseData.amount || 0)) > selectedProject.budget ? "text-red-500" : ""}`}
                  >
                    €{(selectedProject.spent + Number(expenseData.amount || 0)).toLocaleString()}
                  </span>
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsExpenseDialogOpen(false)}>
              Abbrechen
            </Button>
            <Button onClick={handleExpenseSubmit} disabled={!expenseData.amount}>
              <Euro className="h-4 w-4 mr-2" />
              Kosten buchen
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
