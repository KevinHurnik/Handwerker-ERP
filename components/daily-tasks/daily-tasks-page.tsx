"use client"

import type React from "react"
import { useState, useRef } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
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
import {
  Plus,
  Search,
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  Camera,
  Video,
  Mic,
  X,
  ImageIcon,
  FileVideo,
  FileAudio,
  MapPin,
  User,
  FolderKanban,
  Trash2,
  Edit,
} from "lucide-react"
import { Progress } from "@/components/ui/progress"
import { useApp, type DailyTask } from "@/lib/store"

const priorityColors = {
  Hoch: "bg-red-500/20 text-red-600",
  Mittel: "bg-amber-500/20 text-amber-600",
  Niedrig: "bg-green-500/20 text-green-600",
}

const statusColors = {
  Offen: "bg-muted text-muted-foreground",
  "In Arbeit": "bg-blue-500/20 text-blue-600",
  "Dokumentation ausstehend": "bg-amber-500/20 text-amber-600",
  Erledigt: "bg-green-500/20 text-green-600",
}

export function DailyTasksPage() {
  const { tasks, projects, employees, addTask, updateTask, deleteTask } = useApp()
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [employeeFilter, setEmployeeFilter] = useState<string>("all")
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [isDocDialogOpen, setIsDocDialogOpen] = useState(false)
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [selectedTask, setSelectedTask] = useState<DailyTask | null>(null)
  const [recordingType, setRecordingType] = useState<"photo" | "video" | "audio" | null>(null)
  const [docNote, setDocNote] = useState("")
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [newTaskForm, setNewTaskForm] = useState({
    title: "",
    description: "",
    projectId: "",
    assignedTo: "",
    priority: "Mittel" as DailyTask["priority"],
    estimatedHours: "",
    location: "",
  })

  const filteredTasks = tasks.filter((task) => {
    const matchesSearch =
      task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.projectName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.assignedToName.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === "all" || task.status === statusFilter
    const matchesEmployee = employeeFilter === "all" || task.assignedTo === employeeFilter
    return matchesSearch && matchesStatus && matchesEmployee
  })

  const todaysTasks = tasks.filter((t) => t.date === "2026-01-08")
  const completedTasks = todaysTasks.filter((t) => t.status === "Erledigt")
  const pendingDocTasks = todaysTasks.filter((t) => t.status === "Dokumentation ausstehend")
  const openTasks = todaysTasks.filter((t) => t.status === "Offen" || t.status === "In Arbeit")

  const handleCreateTask = () => {
    const project = projects.find((p) => p.id === newTaskForm.projectId)
    const employee = employees.find((e) => e.id === newTaskForm.assignedTo)

    addTask({
      title: newTaskForm.title,
      description: newTaskForm.description,
      projectId: newTaskForm.projectId,
      projectName: project?.name || "",
      assignedTo: newTaskForm.assignedTo,
      assignedToName: employee?.name || "",
      date: "2026-01-08",
      priority: newTaskForm.priority,
      status: "Offen",
      estimatedHours: Number(newTaskForm.estimatedHours),
      location: newTaskForm.location,
    })
    setIsCreateDialogOpen(false)
    resetForm()
  }

  const resetForm = () => {
    setNewTaskForm({
      title: "",
      description: "",
      projectId: "",
      assignedTo: "",
      priority: "Mittel",
      estimatedHours: "",
      location: "",
    })
  }

  const handleStartDocumentation = (task: DailyTask) => {
    setSelectedTask(task)
    setIsDocDialogOpen(true)
  }

  const handleDocumentationSubmit = () => {
    if (!selectedTask || (!uploadedFile && !recordingType)) return

    updateTask(selectedTask.id, {
      status: "Erledigt",
      documentation: {
        type: recordingType || "photo",
        url: uploadedFile ? URL.createObjectURL(uploadedFile) : "/documentation-stack.png",
        timestamp: new Date().toLocaleString("de-DE"),
        note: docNote,
      },
    })

    setIsDocDialogOpen(false)
    setSelectedTask(null)
    setUploadedFile(null)
    setDocNote("")
    setRecordingType(null)
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setUploadedFile(file)
      if (file.type.startsWith("image/")) setRecordingType("photo")
      else if (file.type.startsWith("video/")) setRecordingType("video")
      else if (file.type.startsWith("audio/")) setRecordingType("audio")
    }
  }

  const startTaskWork = (taskId: string) => {
    updateTask(taskId, { status: "In Arbeit" })
  }

  const markReadyForDoc = (taskId: string) => {
    updateTask(taskId, { status: "Dokumentation ausstehend" })
  }

  const openDetailDialog = (task: DailyTask) => {
    setSelectedTask(task)
    setIsDetailDialogOpen(true)
  }

  const openEditDialog = (task: DailyTask) => {
    setSelectedTask(task)
    setNewTaskForm({
      title: task.title,
      description: task.description,
      projectId: task.projectId,
      assignedTo: task.assignedTo,
      priority: task.priority,
      estimatedHours: String(task.estimatedHours),
      location: task.location,
    })
    setIsEditDialogOpen(true)
  }

  const handleEditTask = () => {
    if (!selectedTask) return
    const project = projects.find((p) => p.id === newTaskForm.projectId)
    const employee = employees.find((e) => e.id === newTaskForm.assignedTo)

    updateTask(selectedTask.id, {
      title: newTaskForm.title,
      description: newTaskForm.description,
      projectId: newTaskForm.projectId,
      projectName: project?.name || "",
      assignedTo: newTaskForm.assignedTo,
      assignedToName: employee?.name || "",
      priority: newTaskForm.priority,
      estimatedHours: Number(newTaskForm.estimatedHours),
      location: newTaskForm.location,
    })
    setIsEditDialogOpen(false)
    setSelectedTask(null)
    resetForm()
  }

  const handleDeleteTask = (taskId: string) => {
    if (confirm("Möchten Sie diese Aufgabe wirklich löschen?")) {
      deleteTask(taskId)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Tagesaufgaben</h1>
          <p className="text-muted-foreground">Aufgaben für heute - {new Date().toLocaleDateString("de-DE")}</p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Neue Aufgabe
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Neue Tagesaufgabe erstellen</DialogTitle>
              <DialogDescription>Weisen Sie eine neue Aufgabe einem Mitarbeiter zu</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="title">Aufgabentitel</Label>
                <Input
                  id="title"
                  value={newTaskForm.title}
                  onChange={(e) => setNewTaskForm({ ...newTaskForm, title: e.target.value })}
                  placeholder="z.B. Kabel verlegen im Erdgeschoss"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Beschreibung</Label>
                <Textarea
                  id="description"
                  value={newTaskForm.description}
                  onChange={(e) => setNewTaskForm({ ...newTaskForm, description: e.target.value })}
                  placeholder="Detaillierte Beschreibung der Aufgabe..."
                  rows={3}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Projekt</Label>
                  <Select
                    value={newTaskForm.projectId}
                    onValueChange={(v) => setNewTaskForm({ ...newTaskForm, projectId: v })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Projekt wählen" />
                    </SelectTrigger>
                    <SelectContent>
                      {projects.map((project) => (
                        <SelectItem key={project.id} value={project.id}>
                          {project.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Mitarbeiter</Label>
                  <Select
                    value={newTaskForm.assignedTo}
                    onValueChange={(v) => setNewTaskForm({ ...newTaskForm, assignedTo: v })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Mitarbeiter wählen" />
                    </SelectTrigger>
                    <SelectContent>
                      {employees
                        .filter((e) => e.status === "Aktiv")
                        .map((emp) => (
                          <SelectItem key={emp.id} value={emp.id}>
                            {emp.name}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Priorität</Label>
                  <Select
                    value={newTaskForm.priority}
                    onValueChange={(v) => setNewTaskForm({ ...newTaskForm, priority: v as DailyTask["priority"] })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Hoch">Hoch</SelectItem>
                      <SelectItem value="Mittel">Mittel</SelectItem>
                      <SelectItem value="Niedrig">Niedrig</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="hours">Geschätzte Stunden</Label>
                  <Input
                    id="hours"
                    type="number"
                    value={newTaskForm.estimatedHours}
                    onChange={(e) => setNewTaskForm({ ...newTaskForm, estimatedHours: e.target.value })}
                    placeholder="z.B. 4"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="location">Einsatzort</Label>
                <Input
                  id="location"
                  value={newTaskForm.location}
                  onChange={(e) => setNewTaskForm({ ...newTaskForm, location: e.target.value })}
                  placeholder="z.B. Parkstraße 22, Frankfurt - Erdgeschoss"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                Abbrechen
              </Button>
              <Button
                onClick={handleCreateTask}
                disabled={!newTaskForm.title || !newTaskForm.projectId || !newTaskForm.assignedTo}
              >
                Aufgabe erstellen
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-muted-foreground" />
              <div className="text-2xl font-bold">{todaysTasks.length}</div>
            </div>
            <p className="text-sm text-muted-foreground">Aufgaben heute</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-blue-500" />
              <div className="text-2xl font-bold text-blue-600">{openTasks.length}</div>
            </div>
            <p className="text-sm text-muted-foreground">In Bearbeitung</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-amber-500" />
              <div className="text-2xl font-bold text-amber-600">{pendingDocTasks.length}</div>
            </div>
            <p className="text-sm text-muted-foreground">Doku ausstehend</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-green-500" />
              <div className="text-2xl font-bold text-green-600">{completedTasks.length}</div>
            </div>
            <p className="text-sm text-muted-foreground">Erledigt</p>
          </CardContent>
        </Card>
      </div>

      {/* Progress */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Tagesfortschritt</span>
            <span className="text-sm text-muted-foreground">
              {completedTasks.length} von {todaysTasks.length} erledigt
            </span>
          </div>
          <Progress
            value={todaysTasks.length > 0 ? (completedTasks.length / todaysTasks.length) * 100 : 0}
            className="h-3"
          />
        </CardContent>
      </Card>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Aufgaben suchen..."
            className="pl-9"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <Select value={employeeFilter} onValueChange={setEmployeeFilter}>
          <SelectTrigger className="w-full md:w-48">
            <SelectValue placeholder="Mitarbeiter" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Alle Mitarbeiter</SelectItem>
            {employees.map((emp) => (
              <SelectItem key={emp.id} value={emp.id}>
                {emp.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full md:w-48">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Alle Status</SelectItem>
            <SelectItem value="Offen">Offen</SelectItem>
            <SelectItem value="In Arbeit">In Arbeit</SelectItem>
            <SelectItem value="Dokumentation ausstehend">Doku ausstehend</SelectItem>
            <SelectItem value="Erledigt">Erledigt</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Task List */}
      <div className="grid gap-4">
        {filteredTasks.map((task) => (
          <Card
            key={task.id}
            className={`hover:shadow-md transition-shadow ${task.status === "Dokumentation ausstehend" ? "border-amber-500/50 bg-amber-500/5" : ""}`}
          >
            <CardContent className="p-6">
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                <div className="flex-1 space-y-3 cursor-pointer" onClick={() => openDetailDialog(task)}>
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge variant="secondary" className={priorityColors[task.priority]}>
                      {task.priority}
                    </Badge>
                    <Badge variant="secondary" className={statusColors[task.status]}>
                      {task.status}
                    </Badge>
                    {task.documentation && (
                      <Badge variant="outline" className="gap-1">
                        {task.documentation.type === "photo" && <ImageIcon className="h-3 w-3" />}
                        {task.documentation.type === "video" && <FileVideo className="h-3 w-3" />}
                        {task.documentation.type === "audio" && <FileAudio className="h-3 w-3" />}
                        Dokumentiert
                      </Badge>
                    )}
                  </div>

                  <div>
                    <h3 className="font-semibold text-lg">{task.title}</h3>
                    <p className="text-sm text-muted-foreground mt-1">{task.description}</p>
                  </div>

                  <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <FolderKanban className="h-4 w-4" />
                      {task.projectName}
                    </span>
                    <span className="flex items-center gap-1">
                      <User className="h-4 w-4" />
                      {task.assignedToName}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="h-4 w-4" />
                      {task.location}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      {task.estimatedHours}h geschätzt
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {task.status === "Offen" && (
                    <Button size="sm" onClick={() => startTaskWork(task.id)}>
                      Starten
                    </Button>
                  )}
                  {task.status === "In Arbeit" && (
                    <Button size="sm" variant="outline" onClick={() => markReadyForDoc(task.id)}>
                      Arbeit abgeschlossen
                    </Button>
                  )}
                  {task.status === "Dokumentation ausstehend" && (
                    <Button
                      size="sm"
                      className="bg-amber-500 hover:bg-amber-600"
                      onClick={() => handleStartDocumentation(task)}
                    >
                      <Camera className="h-4 w-4 mr-1" />
                      Dokumentieren
                    </Button>
                  )}
                  {task.status !== "Erledigt" && (
                    <>
                      <Button size="sm" variant="ghost" onClick={() => openEditDialog(task)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-red-500"
                        onClick={() => handleDeleteTask(task.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Documentation Dialog */}
      <Dialog open={isDocDialogOpen} onOpenChange={setIsDocDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Aufgabe dokumentieren</DialogTitle>
            <DialogDescription>
              Laden Sie ein Foto, Video oder eine Sprachnotiz hoch, um die Aufgabe abzuschließen.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-3 gap-4">
              <Button
                variant={recordingType === "photo" ? "default" : "outline"}
                className="h-20 flex-col"
                onClick={() => {
                  setRecordingType("photo")
                  fileInputRef.current?.click()
                }}
              >
                <Camera className="h-6 w-6 mb-1" />
                Foto
              </Button>
              <Button
                variant={recordingType === "video" ? "default" : "outline"}
                className="h-20 flex-col"
                onClick={() => {
                  setRecordingType("video")
                  fileInputRef.current?.click()
                }}
              >
                <Video className="h-6 w-6 mb-1" />
                Video
              </Button>
              <Button
                variant={recordingType === "audio" ? "default" : "outline"}
                className="h-20 flex-col"
                onClick={() => {
                  setRecordingType("audio")
                  fileInputRef.current?.click()
                }}
              >
                <Mic className="h-6 w-6 mb-1" />
                Sprachnotiz
              </Button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,video/*,audio/*"
              className="hidden"
              onChange={handleFileUpload}
            />

            {uploadedFile && (
              <div className="p-3 bg-muted rounded-lg flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {recordingType === "photo" && <ImageIcon className="h-4 w-4" />}
                  {recordingType === "video" && <FileVideo className="h-4 w-4" />}
                  {recordingType === "audio" && <FileAudio className="h-4 w-4" />}
                  <span className="text-sm">{uploadedFile.name}</span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setUploadedFile(null)
                    setRecordingType(null)
                  }}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            )}

            <div className="space-y-2">
              <Label>Notiz (optional)</Label>
              <Textarea
                placeholder="Beschreiben Sie kurz die durchgeführte Arbeit..."
                value={docNote}
                onChange={(e) => setDocNote(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDocDialogOpen(false)}>
              Abbrechen
            </Button>
            <Button onClick={handleDocumentationSubmit} disabled={!uploadedFile && !recordingType}>
              <CheckCircle2 className="h-4 w-4 mr-2" />
              Aufgabe abschließen
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Detail Dialog */}
      <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>{selectedTask?.title}</DialogTitle>
            <DialogDescription>{selectedTask?.projectName}</DialogDescription>
          </DialogHeader>
          {selectedTask && (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Zugewiesen an</p>
                  <p className="font-medium">{selectedTask.assignedToName}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Status</p>
                  <Badge className={statusColors[selectedTask.status]}>{selectedTask.status}</Badge>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Priorität</p>
                  <Badge className={priorityColors[selectedTask.priority]}>{selectedTask.priority}</Badge>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Geschätzte Zeit</p>
                  <p className="font-medium">{selectedTask.estimatedHours} Stunden</p>
                </div>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Einsatzort</p>
                <p className="font-medium">{selectedTask.location}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Beschreibung</p>
                <p>{selectedTask.description}</p>
              </div>
              {selectedTask.documentation && (
                <div className="p-4 bg-muted rounded-lg">
                  <p className="text-sm font-medium mb-2">Dokumentation</p>
                  <p className="text-sm text-muted-foreground">
                    {selectedTask.documentation.type === "photo" && "Foto"}
                    {selectedTask.documentation.type === "video" && "Video"}
                    {selectedTask.documentation.type === "audio" && "Sprachnotiz"} -{" "}
                    {selectedTask.documentation.timestamp}
                  </p>
                  {selectedTask.documentation.note && <p className="text-sm mt-2">{selectedTask.documentation.note}</p>}
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDetailDialogOpen(false)}>
              Schließen
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Aufgabe bearbeiten</DialogTitle>
            <DialogDescription>Bearbeiten Sie die Aufgabe {selectedTask?.id}</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label>Aufgabentitel</Label>
              <Input
                value={newTaskForm.title}
                onChange={(e) => setNewTaskForm({ ...newTaskForm, title: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Beschreibung</Label>
              <Textarea
                value={newTaskForm.description}
                onChange={(e) => setNewTaskForm({ ...newTaskForm, description: e.target.value })}
                rows={3}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Projekt</Label>
                <Select
                  value={newTaskForm.projectId}
                  onValueChange={(v) => setNewTaskForm({ ...newTaskForm, projectId: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {projects.map((project) => (
                      <SelectItem key={project.id} value={project.id}>
                        {project.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Mitarbeiter</Label>
                <Select
                  value={newTaskForm.assignedTo}
                  onValueChange={(v) => setNewTaskForm({ ...newTaskForm, assignedTo: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {employees
                      .filter((e) => e.status === "Aktiv")
                      .map((emp) => (
                        <SelectItem key={emp.id} value={emp.id}>
                          {emp.name}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Priorität</Label>
                <Select
                  value={newTaskForm.priority}
                  onValueChange={(v) => setNewTaskForm({ ...newTaskForm, priority: v as DailyTask["priority"] })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Hoch">Hoch</SelectItem>
                    <SelectItem value="Mittel">Mittel</SelectItem>
                    <SelectItem value="Niedrig">Niedrig</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Geschätzte Stunden</Label>
                <Input
                  type="number"
                  value={newTaskForm.estimatedHours}
                  onChange={(e) => setNewTaskForm({ ...newTaskForm, estimatedHours: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Einsatzort</Label>
              <Input
                value={newTaskForm.location}
                onChange={(e) => setNewTaskForm({ ...newTaskForm, location: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              Abbrechen
            </Button>
            <Button onClick={handleEditTask}>Änderungen speichern</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
