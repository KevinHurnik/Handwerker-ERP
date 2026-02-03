"use client"

import type React from "react"
import { useState, useRef } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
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
import { Badge } from "@/components/ui/badge"
import {
  Plus,
  Calendar,
  Cloud,
  Sun,
  CloudRain,
  Snowflake,
  Users,
  Wrench,
  AlertTriangle,
  ImageIcon,
  Camera,
  Trash2,
  Printer,
  MoreHorizontal,
  Edit,
} from "lucide-react"
import { useApp, type DailyLogEntry } from "@/lib/store"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

const weatherIcons = {
  sonnig: Sun,
  bewölkt: Cloud,
  regnerisch: CloudRain,
  schnee: Snowflake,
}

export function DailyLogPage() {
  const { dailyLogs, projects, employees, addDailyLog, updateDailyLog, deleteDailyLog } = useApp()
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false)
  const [selectedEntry, setSelectedEntry] = useState<DailyLogEntry | null>(null)
  const [selectedProject, setSelectedProject] = useState<string>("all")
  const [uploadedPhotos, setUploadedPhotos] = useState<string[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [formData, setFormData] = useState({
    projectId: "",
    projectName: "",
    date: new Date().toISOString().split("T")[0],
    weather: "sonnig" as DailyLogEntry["weather"],
    temperature: "",
    activities: "",
    issues: "",
    notes: "",
  })
  const [workers, setWorkers] = useState([{ name: "", hours: 8 }])

  const filteredEntries = dailyLogs.filter((entry) => selectedProject === "all" || entry.projectId === selectedProject)

  const addWorker = () => {
    setWorkers([...workers, { name: "", hours: 8 }])
  }

  const updateWorker = (index: number, field: "name" | "hours", value: string | number) => {
    const updated = [...workers]
    updated[index] = { ...updated[index], [field]: value }
    setWorkers(updated)
  }

  const removeWorker = (index: number) => {
    setWorkers(workers.filter((_, i) => i !== index))
  }

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files) {
      const newPhotos = Array.from(files).map((file) => URL.createObjectURL(file))
      setUploadedPhotos([...uploadedPhotos, ...newPhotos])
    }
  }

  const removePhoto = (index: number) => {
    setUploadedPhotos(uploadedPhotos.filter((_, i) => i !== index))
  }

  const handleSubmit = () => {
    const project = projects.find((p) => p.id === formData.projectId)
    addDailyLog({
      projectId: formData.projectId,
      projectName: project?.name || formData.projectName,
      date: new Date(formData.date).toLocaleDateString("de-DE"),
      weather: formData.weather,
      temperature: Number(formData.temperature),
      workers: workers.filter((w) => w.name),
      activities: formData.activities.split("\n").filter((a) => a.trim()),
      issues: formData.issues.split("\n").filter((i) => i.trim()),
      notes: formData.notes,
      photos: uploadedPhotos,
    })
    setIsDialogOpen(false)
    resetForm()
  }

  const resetForm = () => {
    setFormData({
      projectId: "",
      projectName: "",
      date: new Date().toISOString().split("T")[0],
      weather: "sonnig",
      temperature: "",
      activities: "",
      issues: "",
      notes: "",
    })
    setWorkers([{ name: "", hours: 8 }])
    setUploadedPhotos([])
  }

  const openDetailDialog = (entry: DailyLogEntry) => {
    setSelectedEntry(entry)
    setIsDetailDialogOpen(true)
  }

  const handleDeleteEntry = (entryId: string) => {
    deleteDailyLog(entryId)
    setIsDetailDialogOpen(false)
    setSelectedEntry(null)
  }

  const printDailyLog = (entry: DailyLogEntry) => {
    const printContent = `
      <html>
        <head>
          <title>Bautagebuch ${entry.id}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 40px; }
            .header { margin-bottom: 30px; }
            .company { font-size: 24px; font-weight: bold; }
            h2 { margin-bottom: 10px; }
            .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 30px; }
            .section { margin-bottom: 20px; }
            .section-title { font-weight: bold; margin-bottom: 10px; }
            ul { margin: 0; padding-left: 20px; }
            table { width: 100%; border-collapse: collapse; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f5f5f5; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="company">HandwerkPro GmbH</div>
            <p>Bautagebuch</p>
          </div>
          <h2>${entry.projectName}</h2>
          <div class="info-grid">
            <div><strong>Datum:</strong> ${entry.date}</div>
            <div><strong>Wetter:</strong> ${entry.weather}, ${entry.temperature}°C</div>
          </div>
          <div class="section">
            <div class="section-title">Mitarbeiter</div>
            <table>
              <tr><th>Name</th><th>Stunden</th></tr>
              ${entry.workers.map((w) => `<tr><td>${w.name}</td><td>${w.hours}h</td></tr>`).join("")}
            </table>
          </div>
          <div class="section">
            <div class="section-title">Ausgeführte Arbeiten</div>
            <ul>${entry.activities.map((a) => `<li>${a}</li>`).join("")}</ul>
          </div>
          ${
            entry.issues.length > 0
              ? `
          <div class="section">
            <div class="section-title">Störungen / Besonderheiten</div>
            <ul>${entry.issues.map((i) => `<li>${i}</li>`).join("")}</ul>
          </div>
          `
              : ""
          }
          ${
            entry.notes
              ? `
          <div class="section">
            <div class="section-title">Bemerkungen</div>
            <p>${entry.notes}</p>
          </div>
          `
              : ""
          }
        </body>
      </html>
    `
    const printWindow = window.open("", "_blank")
    if (printWindow) {
      printWindow.document.write(printContent)
      printWindow.document.close()
      printWindow.print()
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Bautagebuch</h1>
          <p className="text-muted-foreground">Dokumentieren Sie Ihre täglichen Arbeiten</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Neuer Eintrag
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Bautagebuch-Eintrag</DialogTitle>
              <DialogDescription>Dokumentieren Sie die heutigen Arbeiten</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Projekt</Label>
                  <Select
                    onValueChange={(v) => {
                      const project = projects.find((p) => p.id === v)
                      setFormData({
                        ...formData,
                        projectId: v,
                        projectName: project?.name || "",
                      })
                    }}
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
                  <Label>Datum</Label>
                  <Input
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Wetter</Label>
                  <Select
                    value={formData.weather}
                    onValueChange={(v: DailyLogEntry["weather"]) => setFormData({ ...formData, weather: v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="sonnig">Sonnig</SelectItem>
                      <SelectItem value="bewölkt">Bewölkt</SelectItem>
                      <SelectItem value="regnerisch">Regnerisch</SelectItem>
                      <SelectItem value="schnee">Schnee</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Temperatur (°C)</Label>
                  <Input
                    type="number"
                    value={formData.temperature}
                    onChange={(e) => setFormData({ ...formData, temperature: e.target.value })}
                    placeholder="z.B. 5"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Mitarbeiter & Arbeitszeiten</Label>
                  <Button variant="outline" size="sm" onClick={addWorker}>
                    <Plus className="h-3 w-3 mr-1" />
                    Hinzufügen
                  </Button>
                </div>
                <div className="space-y-2">
                  {workers.map((worker, index) => (
                    <div key={index} className="flex gap-2">
                      <Select value={worker.name} onValueChange={(v) => updateWorker(index, "name", v)}>
                        <SelectTrigger className="flex-1">
                          <SelectValue placeholder="Mitarbeiter wählen" />
                        </SelectTrigger>
                        <SelectContent>
                          {employees.map((emp) => (
                            <SelectItem key={emp.id} value={emp.name}>
                              {emp.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Input
                        type="number"
                        placeholder="Stunden"
                        value={worker.hours}
                        onChange={(e) => updateWorker(index, "hours", Number(e.target.value))}
                        className="w-24"
                      />
                      {workers.length > 1 && (
                        <Button variant="ghost" size="icon" onClick={() => removeWorker(index)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label>Ausgeführte Arbeiten</Label>
                <Textarea
                  placeholder="Eine Tätigkeit pro Zeile..."
                  value={formData.activities}
                  onChange={(e) => setFormData({ ...formData, activities: e.target.value })}
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label>Störungen / Besonderheiten</Label>
                <Textarea
                  placeholder="Eine Besonderheit pro Zeile..."
                  value={formData.issues}
                  onChange={(e) => setFormData({ ...formData, issues: e.target.value })}
                  rows={2}
                />
              </div>

              <div className="space-y-2">
                <Label>Bemerkungen</Label>
                <Textarea
                  placeholder="Weitere Notizen..."
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  rows={2}
                />
              </div>

              <div className="space-y-2">
                <Label>Fotos</Label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={handlePhotoUpload}
                />
                <div className="flex flex-wrap gap-2">
                  {uploadedPhotos.map((photo, index) => (
                    <div key={index} className="relative w-20 h-20 rounded-lg overflow-hidden border">
                      <img
                        src={photo || "/placeholder.svg"}
                        alt={`Foto ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <Button
                        variant="destructive"
                        size="icon"
                        className="absolute top-1 right-1 h-5 w-5"
                        onClick={() => removePhoto(index)}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                  <Button
                    variant="outline"
                    className="w-20 h-20 bg-transparent"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <div className="flex flex-col items-center">
                      <Camera className="h-6 w-6" />
                      <span className="text-xs mt-1">Hinzufügen</span>
                    </div>
                  </Button>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Abbrechen
              </Button>
              <Button onClick={handleSubmit} disabled={!formData.projectId}>
                Eintrag speichern
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex gap-4">
        <Select value={selectedProject} onValueChange={setSelectedProject}>
          <SelectTrigger className="w-full md:w-64">
            <SelectValue placeholder="Projekt filtern" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Alle Projekte</SelectItem>
            {projects.map((project) => (
              <SelectItem key={project.id} value={project.id}>
                {project.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-4">
        {filteredEntries.map((entry) => {
          const WeatherIcon = weatherIcons[entry.weather]
          const totalHours = entry.workers.reduce((sum, w) => sum + w.hours, 0)

          return (
            <Card
              key={entry.id}
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => openDetailDialog(entry)}
            >
              <CardHeader className="pb-3">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                  <div>
                    <CardTitle className="text-lg">{entry.projectName}</CardTitle>
                    <CardDescription>{entry.projectId}</CardDescription>
                  </div>
                  <div className="flex items-center gap-4 text-sm">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      {entry.date}
                    </span>
                    <span className="flex items-center gap-1">
                      <WeatherIcon className="h-4 w-4" />
                      {entry.temperature}°C
                    </span>
                    {entry.photos.length > 0 && (
                      <Badge variant="secondary">
                        <ImageIcon className="h-3 w-3 mr-1" />
                        {entry.photos.length} Fotos
                      </Badge>
                    )}
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={(e) => {
                            e.stopPropagation()
                            openDetailDialog(entry)
                          }}
                        >
                          <Edit className="h-4 w-4 mr-2" />
                          Details anzeigen
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={(e) => {
                            e.stopPropagation()
                            printDailyLog(entry)
                          }}
                        >
                          <Printer className="h-4 w-4 mr-2" />
                          Drucken
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onClick={(e) => {
                            e.stopPropagation()
                            handleDeleteEntry(entry.id)
                          }}
                          className="text-destructive"
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Löschen
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm font-medium">
                      <Users className="h-4 w-4" />
                      Mitarbeiter ({totalHours}h gesamt)
                    </div>
                    <div className="space-y-1">
                      {entry.workers.map((worker, index) => (
                        <div key={index} className="flex justify-between text-sm text-muted-foreground">
                          <span>{worker.name}</span>
                          <span>{worker.hours}h</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm font-medium">
                      <Wrench className="h-4 w-4" />
                      Ausgeführte Arbeiten
                    </div>
                    <ul className="space-y-1 text-sm text-muted-foreground">
                      {entry.activities.slice(0, 2).map((activity, index) => (
                        <li key={index}>• {activity}</li>
                      ))}
                      {entry.activities.length > 2 && (
                        <li className="text-primary">+{entry.activities.length - 2} weitere...</li>
                      )}
                    </ul>
                  </div>

                  <div className="space-y-2">
                    {entry.issues.length > 0 && (
                      <>
                        <div className="flex items-center gap-2 text-sm font-medium text-amber-500">
                          <AlertTriangle className="h-4 w-4" />
                          Störungen
                        </div>
                        <ul className="space-y-1 text-sm text-muted-foreground">
                          {entry.issues.slice(0, 2).map((issue, index) => (
                            <li key={index}>• {issue}</li>
                          ))}
                        </ul>
                      </>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Detail Dialog */}
      <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
        <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{selectedEntry?.projectName}</DialogTitle>
            <DialogDescription>
              {selectedEntry?.id} - Bautagebuch vom {selectedEntry?.date}
            </DialogDescription>
          </DialogHeader>
          {selectedEntry && (
            <div className="space-y-6">
              <div className="grid grid-cols-3 gap-4">
                <div className="p-3 border rounded-lg text-center">
                  <Calendar className="h-5 w-5 mx-auto mb-1 text-muted-foreground" />
                  <p className="font-medium">{selectedEntry.date}</p>
                  <p className="text-xs text-muted-foreground">Datum</p>
                </div>
                <div className="p-3 border rounded-lg text-center">
                  {(() => {
                    const WeatherIcon = weatherIcons[selectedEntry.weather]
                    return <WeatherIcon className="h-5 w-5 mx-auto mb-1 text-muted-foreground" />
                  })()}
                  <p className="font-medium">
                    {selectedEntry.weather}, {selectedEntry.temperature}°C
                  </p>
                  <p className="text-xs text-muted-foreground">Wetter</p>
                </div>
                <div className="p-3 border rounded-lg text-center">
                  <Users className="h-5 w-5 mx-auto mb-1 text-muted-foreground" />
                  <p className="font-medium">{selectedEntry.workers.reduce((sum, w) => sum + w.hours, 0)}h</p>
                  <p className="text-xs text-muted-foreground">Arbeitsstunden</p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <h4 className="font-medium mb-2 flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    Mitarbeiter
                  </h4>
                  <div className="grid grid-cols-2 gap-2">
                    {selectedEntry.workers.map((worker, index) => (
                      <div key={index} className="flex justify-between p-2 bg-muted rounded">
                        <span>{worker.name}</span>
                        <span className="font-medium">{worker.hours}h</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-2 flex items-center gap-2">
                    <Wrench className="h-4 w-4" />
                    Ausgeführte Arbeiten
                  </h4>
                  <ul className="space-y-1">
                    {selectedEntry.activities.map((activity, index) => (
                      <li key={index} className="text-sm p-2 bg-muted rounded">
                        {activity}
                      </li>
                    ))}
                  </ul>
                </div>

                {selectedEntry.issues.length > 0 && (
                  <div>
                    <h4 className="font-medium mb-2 flex items-center gap-2 text-amber-500">
                      <AlertTriangle className="h-4 w-4" />
                      Störungen / Besonderheiten
                    </h4>
                    <ul className="space-y-1">
                      {selectedEntry.issues.map((issue, index) => (
                        <li key={index} className="text-sm p-2 bg-amber-500/10 rounded text-amber-700">
                          {issue}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {selectedEntry.notes && (
                  <div>
                    <h4 className="font-medium mb-2">Bemerkungen</h4>
                    <p className="text-sm p-2 bg-muted rounded">{selectedEntry.notes}</p>
                  </div>
                )}

                {selectedEntry.photos.length > 0 && (
                  <div>
                    <h4 className="font-medium mb-2 flex items-center gap-2">
                      <ImageIcon className="h-4 w-4" />
                      Fotos ({selectedEntry.photos.length})
                    </h4>
                    <div className="grid grid-cols-3 gap-2">
                      {selectedEntry.photos.map((photo, index) => (
                        <img
                          key={index}
                          src={photo || "/placeholder.svg"}
                          alt={`Foto ${index + 1}`}
                          className="w-full h-32 object-cover rounded-lg"
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
          <DialogFooter className="flex-col sm:flex-row gap-2">
            {selectedEntry && (
              <Button variant="destructive" onClick={() => handleDeleteEntry(selectedEntry.id)} className="sm:mr-auto">
                <Trash2 className="h-4 w-4 mr-2" />
                Löschen
              </Button>
            )}
            <Button variant="outline" onClick={() => setIsDetailDialogOpen(false)}>
              Schließen
            </Button>
            {selectedEntry && (
              <Button onClick={() => printDailyLog(selectedEntry)}>
                <Printer className="h-4 w-4 mr-2" />
                Drucken
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
