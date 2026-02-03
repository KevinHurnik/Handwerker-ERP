"use client"

import type React from "react"
import { useState, useRef } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Switch } from "@/components/ui/switch"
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
import { Plus, CheckSquare, Camera, Pen, Clock, User, Trash2, Printer } from "lucide-react"
import { useApp, type Checklist, type ChecklistItem } from "@/lib/store"

const categoryColors: Record<string, string> = {
  Qualitätskontrolle: "bg-blue-500/20 text-blue-500",
  Sicherheit: "bg-amber-500/20 text-amber-500",
  Abnahme: "bg-green-500/20 text-green-500",
  Übergabe: "bg-purple-500/20 text-purple-500",
}

export function ChecklistsPage() {
  const { checklists, projects, addChecklist, updateChecklist } = useApp()
  const [selectedChecklist, setSelectedChecklist] = useState<Checklist | null>(null)
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [isSignDialogOpen, setIsSignDialogOpen] = useState(false)
  const [newChecklistItems, setNewChecklistItems] = useState<
    Omit<ChecklistItem, "checked" | "checkedBy" | "checkedAt">[]
  >([{ id: "1", text: "", required: true, photoRequired: false }])
  const [newChecklistForm, setNewChecklistForm] = useState({
    title: "",
    projectId: "",
    type: "" as Checklist["type"],
  })
  const [signatureName, setSignatureName] = useState("")
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isDrawing, setIsDrawing] = useState(false)

  const toggleItem = (checklistId: string, itemId: string) => {
    const checklist = checklists.find((cl) => cl.id === checklistId)
    if (!checklist) return

    const updatedItems = checklist.items.map((item) => {
      if (item.id === itemId) {
        return {
          ...item,
          checked: !item.checked,
          checkedBy: !item.checked ? "Aktueller Benutzer" : undefined,
          checkedAt: !item.checked ? new Date().toLocaleString("de-DE") : undefined,
        }
      }
      return item
    })

    updateChecklist(checklistId, { items: updatedItems })

    if (selectedChecklist?.id === checklistId) {
      setSelectedChecklist({ ...checklist, items: updatedItems })
    }
  }

  const getProgress = (checklist: Checklist) => {
    const completed = checklist.items.filter((i) => i.checked).length
    return Math.round((completed / checklist.items.length) * 100)
  }

  const addChecklistItem = () => {
    setNewChecklistItems([
      ...newChecklistItems,
      { id: String(newChecklistItems.length + 1), text: "", required: true, photoRequired: false },
    ])
  }

  const updateChecklistItem = (index: number, field: string, value: string | boolean) => {
    const updated = [...newChecklistItems]
    updated[index] = { ...updated[index], [field]: value }
    setNewChecklistItems(updated)
  }

  const removeChecklistItem = (index: number) => {
    setNewChecklistItems(newChecklistItems.filter((_, i) => i !== index))
  }

  const handleCreateChecklist = () => {
    const project = projects.find((p) => p.id === newChecklistForm.projectId)

    addChecklist({
      projectId: newChecklistForm.projectId,
      projectName: project?.name || "",
      title: newChecklistForm.title,
      type: newChecklistForm.type,
      status: "Offen",
      items: newChecklistItems
        .filter((item) => item.text)
        .map((item) => ({
          ...item,
          checked: false,
        })),
      createdAt: new Date().toLocaleDateString("de-DE"),
    })

    setIsCreateDialogOpen(false)
    resetForm()
  }

  const resetForm = () => {
    setNewChecklistForm({ title: "", projectId: "", type: "" as Checklist["type"] })
    setNewChecklistItems([{ id: "1", text: "", required: true, photoRequired: false }])
  }

  const openSignDialog = (checklist: Checklist) => {
    setSelectedChecklist(checklist)
    setIsSignDialogOpen(true)
  }

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    setIsDrawing(true)
    const rect = canvas.getBoundingClientRect()
    ctx.beginPath()
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top)
  }

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const rect = canvas.getBoundingClientRect()
    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top)
    ctx.strokeStyle = "#000"
    ctx.lineWidth = 2
    ctx.stroke()
  }

  const stopDrawing = () => {
    setIsDrawing(false)
  }

  const clearSignature = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    ctx.clearRect(0, 0, canvas.width, canvas.height)
  }

  const handleSign = () => {
    if (!selectedChecklist || !signatureName) return
    updateChecklist(selectedChecklist.id, {
      status: "Abgeschlossen",
      completedAt: new Date().toLocaleDateString("de-DE"),
    })
    setIsSignDialogOpen(false)
    setSignatureName("")
    clearSignature()
  }

  const printChecklist = (checklist: Checklist) => {
    const printContent = `
      <html>
        <head>
          <title>Checkliste ${checklist.id}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 40px; }
            .header { margin-bottom: 30px; }
            .company { font-size: 24px; font-weight: bold; }
            h2 { margin-bottom: 10px; }
            .info { margin-bottom: 20px; }
            .item { display: flex; align-items: center; padding: 10px; border-bottom: 1px solid #eee; }
            .checkbox { width: 20px; height: 20px; border: 2px solid #333; margin-right: 15px; }
            .checked { background-color: #22c55e; }
            .required { color: red; font-size: 12px; margin-left: 10px; }
            .signature-area { margin-top: 40px; border-top: 1px solid #000; padding-top: 10px; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="company">HandwerkPro GmbH</div>
            <p>Checkliste / Protokoll</p>
          </div>
          <h2>${checklist.title}</h2>
          <div class="info">
            <p><strong>Projekt:</strong> ${checklist.projectName}</p>
            <p><strong>Kategorie:</strong> ${checklist.type}</p>
            <p><strong>Erstellt:</strong> ${checklist.createdAt}</p>
          </div>
          ${checklist.items
            .map(
              (item) => `
            <div class="item">
              <div class="checkbox ${item.checked ? "checked" : ""}"></div>
              <span>${item.text}</span>
              ${item.required ? '<span class="required">*Pflicht</span>' : ""}
              ${item.checked && item.checkedBy ? `<span style="margin-left: auto; font-size: 12px; color: #666;">${item.checkedBy} - ${item.checkedAt}</span>` : ""}
            </div>
          `,
            )
            .join("")}
          <div class="signature-area">
            <p><strong>Unterschrift:</strong></p>
            <div style="height: 60px;"></div>
            <p>Datum: _________________ Name: _________________</p>
          </div>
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
          <h1 className="text-2xl font-bold text-foreground">Checklisten</h1>
          <p className="text-muted-foreground">Qualitätssicherung und Abnahmeprotokolle</p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Neue Checkliste
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Neue Checkliste erstellen</DialogTitle>
              <DialogDescription>Erstellen Sie eine neue Checkliste für Qualitätssicherung</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label>Checklistenname</Label>
                <Input
                  value={newChecklistForm.title}
                  onChange={(e) => setNewChecklistForm({ ...newChecklistForm, title: e.target.value })}
                  placeholder="z.B. Elektroinstallation Abnahme"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Projekt</Label>
                  <Select onValueChange={(v) => setNewChecklistForm({ ...newChecklistForm, projectId: v })}>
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
                  <Label>Kategorie</Label>
                  <Select
                    onValueChange={(v) => setNewChecklistForm({ ...newChecklistForm, type: v as Checklist["type"] })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Kategorie wählen" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Qualitätskontrolle">Qualitätskontrolle</SelectItem>
                      <SelectItem value="Sicherheit">Sicherheit</SelectItem>
                      <SelectItem value="Abnahme">Abnahme</SelectItem>
                      <SelectItem value="Übergabe">Übergabe</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label>Prüfpunkte</Label>
                  <Button variant="outline" size="sm" onClick={addChecklistItem}>
                    <Plus className="h-4 w-4 mr-1" />
                    Punkt hinzufügen
                  </Button>
                </div>
                <div className="space-y-3">
                  {newChecklistItems.map((item, index) => (
                    <div key={item.id} className="p-3 border rounded-lg space-y-3">
                      <div className="flex gap-2">
                        <Input
                          placeholder="Prüfpunkt beschreiben"
                          value={item.text}
                          onChange={(e) => updateChecklistItem(index, "text", e.target.value)}
                          className="flex-1"
                        />
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeChecklistItem(index)}
                          disabled={newChecklistItems.length === 1}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                      <div className="flex gap-6">
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={item.required}
                            onCheckedChange={(checked) => updateChecklistItem(index, "required", checked)}
                          />
                          <Label className="text-sm">Pflichtfeld</Label>
                        </div>
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={item.photoRequired}
                            onCheckedChange={(checked) => updateChecklistItem(index, "photoRequired", checked)}
                          />
                          <Label className="text-sm flex items-center gap-1">
                            <Camera className="h-3 w-3" />
                            Foto erforderlich
                          </Label>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                Abbrechen
              </Button>
              <Button
                onClick={handleCreateChecklist}
                disabled={!newChecklistForm.title || !newChecklistForm.projectId || !newChecklistForm.type}
              >
                Checkliste erstellen
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Checklists Overview */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">Aktive Checklisten</h2>
          {checklists.map((checklist) => {
            const progress = getProgress(checklist)
            const completedCount = checklist.items.filter((i) => i.checked).length

            return (
              <Card
                key={checklist.id}
                className={`cursor-pointer transition-all hover:shadow-md ${
                  selectedChecklist?.id === checklist.id ? "ring-2 ring-primary" : ""
                }`}
                onClick={() => setSelectedChecklist(checklist)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                        <CheckSquare className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-medium">{checklist.title}</h3>
                        <p className="text-sm text-muted-foreground">{checklist.projectName}</p>
                        <Badge variant="secondary" className={`mt-1 ${categoryColors[checklist.type] || ""}`}>
                          {checklist.type}
                        </Badge>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">
                        {completedCount}/{checklist.items.length}
                      </p>
                      <p className="text-xs text-muted-foreground">erledigt</p>
                    </div>
                  </div>
                  <div className="mt-3">
                    <Progress value={progress} className="h-2" />
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* Selected Checklist Detail */}
        <div>
          {selectedChecklist ? (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>{selectedChecklist.title}</CardTitle>
                    <CardDescription>{selectedChecklist.projectName}</CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => printChecklist(selectedChecklist)}>
                      <Printer className="h-4 w-4" />
                    </Button>
                    <Badge variant="secondary" className={categoryColors[selectedChecklist.type] || ""}>
                      {selectedChecklist.type}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {selectedChecklist.items.map((item) => (
                    <div
                      key={item.id}
                      className={`p-3 rounded-lg border transition-colors ${
                        item.checked ? "bg-green-500/5 border-green-500/20" : "bg-muted/50"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <Checkbox
                          checked={item.checked}
                          onCheckedChange={() => toggleItem(selectedChecklist.id, item.id)}
                          className="mt-0.5"
                        />
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className={item.checked ? "line-through text-muted-foreground" : ""}>
                              {item.text}
                            </span>
                            {item.required && (
                              <Badge variant="outline" className="text-xs">
                                Pflicht
                              </Badge>
                            )}
                            {item.photoRequired && <Camera className="h-3 w-3 text-muted-foreground" />}
                          </div>
                          {item.checked && item.checkedBy && (
                            <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                              <User className="h-3 w-3" />
                              {item.checkedBy}
                              <Clock className="h-3 w-3 ml-2" />
                              {item.checkedAt}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {getProgress(selectedChecklist) === 100 && selectedChecklist.status !== "Abgeschlossen" && (
                  <div className="mt-6 pt-4 border-t">
                    <Button className="w-full" onClick={() => openSignDialog(selectedChecklist)}>
                      <Pen className="h-4 w-4 mr-2" />
                      Checkliste abschließen & unterschreiben
                    </Button>
                  </div>
                )}

                {selectedChecklist.status === "Abgeschlossen" && (
                  <div className="mt-6 pt-4 border-t bg-green-500/10 rounded-lg p-4">
                    <p className="text-sm font-medium text-green-600">Checkliste abgeschlossen</p>
                    <p className="text-xs text-muted-foreground">Abgeschlossen am {selectedChecklist.completedAt}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="p-12 text-center text-muted-foreground">
                <CheckSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Wählen Sie eine Checkliste aus der Liste aus</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Signature Dialog */}
      <Dialog open={isSignDialogOpen} onOpenChange={setIsSignDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Checkliste unterschreiben</DialogTitle>
            <DialogDescription>
              Schließen Sie die Checkliste "{selectedChecklist?.title}" mit Ihrer Unterschrift ab
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input
                value={signatureName}
                onChange={(e) => setSignatureName(e.target.value)}
                placeholder="Ihr vollständiger Name"
              />
            </div>
            <div className="space-y-2">
              <Label>Unterschrift</Label>
              <div className="border rounded-lg p-2">
                <canvas
                  ref={canvasRef}
                  width={400}
                  height={150}
                  className="w-full bg-white rounded cursor-crosshair"
                  onMouseDown={startDrawing}
                  onMouseMove={draw}
                  onMouseUp={stopDrawing}
                  onMouseLeave={stopDrawing}
                />
              </div>
              <Button variant="outline" size="sm" onClick={clearSignature}>
                Unterschrift löschen
              </Button>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsSignDialogOpen(false)}>
              Abbrechen
            </Button>
            <Button onClick={handleSign} disabled={!signatureName}>
              Checkliste abschließen
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
