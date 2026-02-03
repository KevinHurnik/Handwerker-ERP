"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Plus,
  Search,
  FileText,
  MoreHorizontal,
  Copy,
  Send,
  Trash2,
  Eye,
  Edit,
  Receipt,
  Printer,
  CheckCircle,
  XCircle,
} from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useApp, type QuotePosition } from "@/lib/store"

const statusColors = {
  Entwurf: "bg-amber-500/20 text-amber-500",
  Versendet: "bg-blue-500/20 text-blue-500",
  Angenommen: "bg-green-500/20 text-green-500",
  Abgelehnt: "bg-red-500/20 text-red-500",
}

export function QuotesPage() {
  const { quotes, customers, addQuote, updateQuote, deleteQuote, convertQuoteToProject, addInvoice } = useApp()
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isConvertDialogOpen, setIsConvertDialogOpen] = useState(false)
  const [isSendDialogOpen, setIsSendDialogOpen] = useState(false)
  const [selectedQuote, setSelectedQuote] = useState<(typeof quotes)[0] | null>(null)
  const [positions, setPositions] = useState<QuotePosition[]>([
    { id: "1", description: "", quantity: 1, unit: "Stk", unitPrice: 0, total: 0 },
  ])
  const [formData, setFormData] = useState({
    customerId: "",
    customerName: "",
    title: "",
    validUntil: "",
  })
  const [emailContent, setEmailContent] = useState("")

  const filteredQuotes = quotes.filter((quote) => {
    const matchesSearch =
      quote.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      quote.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      quote.title.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === "all" || quote.status === statusFilter
    return matchesSearch && matchesStatus
  })

  // Stats
  const totalDraft = quotes.filter((q) => q.status === "Entwurf").length
  const totalSent = quotes.filter((q) => q.status === "Versendet").length
  const totalAccepted = quotes.filter((q) => q.status === "Angenommen").length
  const totalValue = quotes.reduce((sum, q) => sum + q.total, 0)

  const addPosition = () => {
    setPositions([
      ...positions,
      { id: String(positions.length + 1), description: "", quantity: 1, unit: "Stk", unitPrice: 0, total: 0 },
    ])
  }

  const updatePosition = (index: number, field: keyof QuotePosition, value: string | number) => {
    const updated = [...positions]
    updated[index] = { ...updated[index], [field]: value }
    if (field === "quantity" || field === "unitPrice") {
      updated[index].total = updated[index].quantity * updated[index].unitPrice
    }
    setPositions(updated)
  }

  const removePosition = (index: number) => {
    setPositions(positions.filter((_, i) => i !== index))
  }

  const calculateTotals = () => {
    const subtotal = positions.reduce((sum, p) => sum + p.total, 0)
    const tax = subtotal * 0.19
    const total = subtotal + tax
    return { subtotal, tax, total }
  }

  const handleSubmit = () => {
    const { subtotal, tax, total } = calculateTotals()
    addQuote({
      customerId: formData.customerId,
      customerName: formData.customerName,
      title: formData.title,
      status: "Entwurf",
      positions: positions.filter((p) => p.description),
      subtotal,
      tax,
      total,
      createdAt: new Date().toLocaleDateString("de-DE"),
      validUntil: formData.validUntil ? new Date(formData.validUntil).toLocaleDateString("de-DE") : "",
      version: 1,
    })
    setIsDialogOpen(false)
    resetForm()
  }

  const resetForm = () => {
    setFormData({ customerId: "", customerName: "", title: "", validUntil: "" })
    setPositions([{ id: "1", description: "", quantity: 1, unit: "Stk", unitPrice: 0, total: 0 }])
  }

  const openViewDialog = (quote: (typeof quotes)[0]) => {
    setSelectedQuote(quote)
    setIsViewDialogOpen(true)
  }

  const openEditDialog = (quote: (typeof quotes)[0]) => {
    setSelectedQuote(quote)
    setFormData({
      customerId: quote.customerId,
      customerName: quote.customerName,
      title: quote.title,
      validUntil: "",
    })
    setPositions(quote.positions)
    setIsEditDialogOpen(true)
  }

  const handleEditSubmit = () => {
    if (!selectedQuote) return
    const { subtotal, tax, total } = calculateTotals()
    updateQuote(selectedQuote.id, {
      title: formData.title,
      positions: positions.filter((p) => p.description),
      subtotal,
      tax,
      total,
      version: selectedQuote.version + 1,
    })
    setIsEditDialogOpen(false)
    setSelectedQuote(null)
    resetForm()
  }

  const openSendDialog = (quote: (typeof quotes)[0]) => {
    setSelectedQuote(quote)
    setEmailContent(`Sehr geehrte Damen und Herren,

anbei erhalten Sie unser Angebot ${quote.id} über ${quote.total.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}.

Das Angebot ist gültig bis zum ${quote.validUntil}.

Mit freundlichen Grüßen
HandwerkPro GmbH`)
    setIsSendDialogOpen(true)
  }

  const handleSendQuote = () => {
    if (!selectedQuote) return
    updateQuote(selectedQuote.id, { status: "Versendet" })
    setIsSendDialogOpen(false)
    setSelectedQuote(null)
  }

  const openConvertDialog = (quote: (typeof quotes)[0]) => {
    setSelectedQuote(quote)
    setIsConvertDialogOpen(true)
  }

  const handleConvertToInvoice = () => {
    if (!selectedQuote) return
    addInvoice({
      quoteId: selectedQuote.id,
      customerId: selectedQuote.customerId,
      customerName: selectedQuote.customerName,
      type: "Schlussrechnung",
      status: "Entwurf",
      positions: selectedQuote.positions,
      subtotal: selectedQuote.subtotal,
      tax: selectedQuote.tax,
      total: selectedQuote.total,
      paidAmount: 0,
      createdAt: new Date().toLocaleDateString("de-DE"),
      dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toLocaleDateString("de-DE"),
    })
    setIsConvertDialogOpen(false)
    setSelectedQuote(null)
  }

  const handleConvertToProject = () => {
    if (!selectedQuote) return
    convertQuoteToProject(selectedQuote.id)
    setIsConvertDialogOpen(false)
    setSelectedQuote(null)
  }

  const duplicateQuote = (quote: (typeof quotes)[0]) => {
    addQuote({
      ...quote,
      status: "Entwurf",
      createdAt: new Date().toLocaleDateString("de-DE"),
      version: 1,
    })
  }

  const handleDeleteQuote = (quoteId: string) => {
    if (confirm("Möchten Sie dieses Angebot wirklich löschen?")) {
      deleteQuote(quoteId)
    }
  }

  const markAsAccepted = (quoteId: string) => {
    updateQuote(quoteId, { status: "Angenommen" })
  }

  const markAsRejected = (quoteId: string) => {
    updateQuote(quoteId, { status: "Abgelehnt" })
  }

  const printQuote = (quote: (typeof quotes)[0]) => {
    const printContent = `
      <html>
        <head>
          <title>Angebot ${quote.id}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 40px; }
            .header { margin-bottom: 40px; }
            .company { font-size: 24px; font-weight: bold; }
            .quote-info { margin-bottom: 30px; }
            table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
            th { background-color: #f5f5f5; }
            .total-row { font-weight: bold; background-color: #f9f9f9; }
            .footer { margin-top: 40px; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="company">HandwerkPro GmbH</div>
            <p>Musterstraße 1, 12345 Musterstadt</p>
          </div>
          <div class="quote-info">
            <h2>Angebot ${quote.id}</h2>
            <p>Kunde: ${quote.customerName}</p>
            <p>Betreff: ${quote.title}</p>
            <p>Datum: ${quote.createdAt}</p>
            <p>Gültig bis: ${quote.validUntil}</p>
          </div>
          <table>
            <thead>
              <tr>
                <th>Pos.</th>
                <th>Beschreibung</th>
                <th>Menge</th>
                <th>Einheit</th>
                <th>Einzelpreis</th>
                <th>Gesamt</th>
              </tr>
            </thead>
            <tbody>
              ${quote.positions
                .map(
                  (pos, i) => `
                <tr>
                  <td>${i + 1}</td>
                  <td>${pos.description}</td>
                  <td>${pos.quantity}</td>
                  <td>${pos.unit}</td>
                  <td>${pos.unitPrice.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}</td>
                  <td>${pos.total.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}</td>
                </tr>
              `,
                )
                .join("")}
              <tr class="total-row">
                <td colspan="5">Zwischensumme</td>
                <td>${quote.subtotal.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}</td>
              </tr>
              <tr>
                <td colspan="5">MwSt. (19%)</td>
                <td>${quote.tax.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}</td>
              </tr>
              <tr class="total-row">
                <td colspan="5">Gesamtbetrag</td>
                <td>${quote.total.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}</td>
              </tr>
            </tbody>
          </table>
          <div class="footer">
            <p>Wir freuen uns auf Ihren Auftrag!</p>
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
          <h1 className="text-2xl font-bold text-foreground">Angebote</h1>
          <p className="text-muted-foreground">Erstellen und verwalten Sie Ihre Angebote</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Neues Angebot
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Neues Angebot erstellen</DialogTitle>
              <DialogDescription>Erstellen Sie ein neues Angebot mit Leistungspositionen</DialogDescription>
            </DialogHeader>
            <div className="grid gap-6 py-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="customer">Kunde</Label>
                  <Select
                    onValueChange={(v) => {
                      const customer = customers.find((c) => c.id === v)
                      setFormData({
                        ...formData,
                        customerId: v,
                        customerName: customer?.company || customer?.name || "",
                      })
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Kunde wählen" />
                    </SelectTrigger>
                    <SelectContent>
                      {customers.map((customer) => (
                        <SelectItem key={customer.id} value={customer.id}>
                          {customer.company || customer.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="title">Bezeichnung</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="z.B. Elektroinstallation Neubau"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="validUntil">Gültig bis</Label>
                  <Input
                    id="validUntil"
                    type="date"
                    value={formData.validUntil}
                    onChange={(e) => setFormData({ ...formData, validUntil: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label>Leistungspositionen</Label>
                  <Button variant="outline" size="sm" onClick={addPosition}>
                    <Plus className="h-4 w-4 mr-1" />
                    Position
                  </Button>
                </div>
                <div className="space-y-3">
                  {positions.map((position, index) => (
                    <div key={position.id} className="grid grid-cols-12 gap-2 items-end">
                      <div className="col-span-12 md:col-span-5">
                        <Input
                          placeholder="Beschreibung"
                          value={position.description}
                          onChange={(e) => updatePosition(index, "description", e.target.value)}
                        />
                      </div>
                      <div className="col-span-3 md:col-span-2">
                        <Input
                          type="number"
                          placeholder="Menge"
                          value={position.quantity}
                          onChange={(e) => updatePosition(index, "quantity", Number(e.target.value))}
                        />
                      </div>
                      <div className="col-span-3 md:col-span-1">
                        <Select value={position.unit} onValueChange={(v) => updatePosition(index, "unit", v)}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Stk">Stk</SelectItem>
                            <SelectItem value="m">m</SelectItem>
                            <SelectItem value="m²">m²</SelectItem>
                            <SelectItem value="m³">m³</SelectItem>
                            <SelectItem value="h">h</SelectItem>
                            <SelectItem value="psch">psch</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="col-span-3 md:col-span-2">
                        <Input
                          type="number"
                          placeholder="Preis"
                          value={position.unitPrice}
                          onChange={(e) => updatePosition(index, "unitPrice", Number(e.target.value))}
                        />
                      </div>
                      <div className="col-span-2 md:col-span-1 text-right font-medium">
                        {position.total.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}
                      </div>
                      <div className="col-span-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removePosition(index)}
                          disabled={positions.length === 1}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="border-t pt-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Zwischensumme</span>
                    <span>
                      {calculateTotals().subtotal.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>MwSt. (19%)</span>
                    <span>{calculateTotals().tax.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}</span>
                  </div>
                  <div className="flex justify-between font-bold text-lg">
                    <span>Gesamt</span>
                    <span>
                      {calculateTotals().total.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Abbrechen
              </Button>
              <Button onClick={handleSubmit} disabled={!formData.customerId || !formData.title}>
                Angebot erstellen
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Entwürfe</p>
            <p className="text-2xl font-bold">{totalDraft}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Versendet</p>
            <p className="text-2xl font-bold text-blue-500">{totalSent}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Angenommen</p>
            <p className="text-2xl font-bold text-green-500">{totalAccepted}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Gesamtwert</p>
            <p className="text-2xl font-bold">
              {totalValue.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="all" className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center gap-4">
          <TabsList>
            <TabsTrigger value="all" onClick={() => setStatusFilter("all")}>
              Alle
            </TabsTrigger>
            <TabsTrigger value="Entwurf" onClick={() => setStatusFilter("Entwurf")}>
              Entwurf
            </TabsTrigger>
            <TabsTrigger value="Versendet" onClick={() => setStatusFilter("Versendet")}>
              Versendet
            </TabsTrigger>
            <TabsTrigger value="Angenommen" onClick={() => setStatusFilter("Angenommen")}>
              Angenommen
            </TabsTrigger>
          </TabsList>
          <div className="relative flex-1 md:max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Angebot suchen..."
              className="pl-9"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <TabsContent value="all" className="m-0">
          <div className="grid gap-4">
            {filteredQuotes.map((quote) => (
              <Card key={quote.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-start gap-4 flex-1 cursor-pointer" onClick={() => openViewDialog(quote)}>
                      <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                        <FileText className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold">{quote.id}</h3>
                          <Badge variant="secondary" className={statusColors[quote.status]}>
                            {quote.status}
                          </Badge>
                          {quote.version > 1 && <Badge variant="outline">V{quote.version}</Badge>}
                        </div>
                        <p className="text-sm text-muted-foreground">{quote.title}</p>
                        <p className="text-sm text-muted-foreground">{quote.customerName}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-2xl font-bold">
                          {quote.total.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}
                        </p>
                        <p className="text-xs text-muted-foreground">Gültig bis {quote.validUntil}</p>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => openViewDialog(quote)}>
                            <Eye className="h-4 w-4 mr-2" />
                            Ansehen
                          </DropdownMenuItem>
                          {quote.status === "Entwurf" && (
                            <>
                              <DropdownMenuItem onClick={() => openEditDialog(quote)}>
                                <Edit className="h-4 w-4 mr-2" />
                                Bearbeiten
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => openSendDialog(quote)}>
                                <Send className="h-4 w-4 mr-2" />
                                Versenden
                              </DropdownMenuItem>
                            </>
                          )}
                          {quote.status === "Versendet" && (
                            <>
                              <DropdownMenuItem onClick={() => markAsAccepted(quote.id)}>
                                <CheckCircle className="h-4 w-4 mr-2" />
                                Als angenommen markieren
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => markAsRejected(quote.id)}>
                                <XCircle className="h-4 w-4 mr-2" />
                                Als abgelehnt markieren
                              </DropdownMenuItem>
                            </>
                          )}
                          {quote.status === "Angenommen" && (
                            <DropdownMenuItem onClick={() => openConvertDialog(quote)}>
                              <Receipt className="h-4 w-4 mr-2" />
                              In Rechnung umwandeln
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem onClick={() => duplicateQuote(quote)}>
                            <Copy className="h-4 w-4 mr-2" />
                            Duplizieren
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => printQuote(quote)}>
                            <Printer className="h-4 w-4 mr-2" />
                            Drucken
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => handleDeleteQuote(quote.id)} className="text-red-500">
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
        </TabsContent>
      </Tabs>

      {/* View Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Angebot {selectedQuote?.id}</DialogTitle>
            <DialogDescription>{selectedQuote?.title}</DialogDescription>
          </DialogHeader>
          {selectedQuote && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Kunde</p>
                  <p className="font-medium">{selectedQuote.customerName}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Erstellt am</p>
                  <p className="font-medium">{selectedQuote.createdAt}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Gültig bis</p>
                  <p className="font-medium">{selectedQuote.validUntil}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Status</p>
                  <Badge className={statusColors[selectedQuote.status]}>{selectedQuote.status}</Badge>
                </div>
              </div>

              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Pos.</TableHead>
                    <TableHead>Beschreibung</TableHead>
                    <TableHead className="text-right">Menge</TableHead>
                    <TableHead>Einheit</TableHead>
                    <TableHead className="text-right">Einzelpreis</TableHead>
                    <TableHead className="text-right">Gesamt</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {selectedQuote.positions.map((pos, index) => (
                    <TableRow key={pos.id}>
                      <TableCell>{index + 1}</TableCell>
                      <TableCell>{pos.description}</TableCell>
                      <TableCell className="text-right">{pos.quantity}</TableCell>
                      <TableCell>{pos.unit}</TableCell>
                      <TableCell className="text-right">
                        {pos.unitPrice.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}
                      </TableCell>
                      <TableCell className="text-right">
                        {pos.total.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              <div className="border-t pt-4 space-y-2">
                <div className="flex justify-between">
                  <span>Zwischensumme</span>
                  <span>{selectedQuote.subtotal.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>MwSt. (19%)</span>
                  <span>{selectedQuote.tax.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}</span>
                </div>
                <div className="flex justify-between font-bold text-lg">
                  <span>Gesamtbetrag</span>
                  <span>{selectedQuote.total.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}</span>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsViewDialogOpen(false)}>
              Schließen
            </Button>
            {selectedQuote && (
              <Button onClick={() => printQuote(selectedQuote)}>
                <Printer className="h-4 w-4 mr-2" />
                Drucken
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Angebot bearbeiten</DialogTitle>
            <DialogDescription>Bearbeiten Sie das Angebot {selectedQuote?.id}</DialogDescription>
          </DialogHeader>
          <div className="grid gap-6 py-4">
            <div className="space-y-2">
              <Label>Bezeichnung</Label>
              <Input value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} />
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label>Leistungspositionen</Label>
                <Button variant="outline" size="sm" onClick={addPosition}>
                  <Plus className="h-4 w-4 mr-1" />
                  Position
                </Button>
              </div>
              <div className="space-y-3">
                {positions.map((position, index) => (
                  <div key={position.id} className="grid grid-cols-12 gap-2 items-end">
                    <div className="col-span-12 md:col-span-5">
                      <Input
                        placeholder="Beschreibung"
                        value={position.description}
                        onChange={(e) => updatePosition(index, "description", e.target.value)}
                      />
                    </div>
                    <div className="col-span-3 md:col-span-2">
                      <Input
                        type="number"
                        placeholder="Menge"
                        value={position.quantity}
                        onChange={(e) => updatePosition(index, "quantity", Number(e.target.value))}
                      />
                    </div>
                    <div className="col-span-3 md:col-span-1">
                      <Select value={position.unit} onValueChange={(v) => updatePosition(index, "unit", v)}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Stk">Stk</SelectItem>
                          <SelectItem value="m">m</SelectItem>
                          <SelectItem value="m²">m²</SelectItem>
                          <SelectItem value="h">h</SelectItem>
                          <SelectItem value="psch">psch</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="col-span-3 md:col-span-2">
                      <Input
                        type="number"
                        placeholder="Preis"
                        value={position.unitPrice}
                        onChange={(e) => updatePosition(index, "unitPrice", Number(e.target.value))}
                      />
                    </div>
                    <div className="col-span-2 md:col-span-1 text-right font-medium">
                      {position.total.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}
                    </div>
                    <div className="col-span-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removePosition(index)}
                        disabled={positions.length === 1}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Zwischensumme</span>
                  <span>
                    {calculateTotals().subtotal.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}
                  </span>
                </div>
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>MwSt. (19%)</span>
                  <span>{calculateTotals().tax.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}</span>
                </div>
                <div className="flex justify-between font-bold text-lg">
                  <span>Gesamt</span>
                  <span>{calculateTotals().total.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}</span>
                </div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              Abbrechen
            </Button>
            <Button onClick={handleEditSubmit}>Änderungen speichern</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Send Dialog */}
      <Dialog open={isSendDialogOpen} onOpenChange={setIsSendDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Angebot versenden</DialogTitle>
            <DialogDescription>
              Senden Sie das Angebot {selectedQuote?.id} an {selectedQuote?.customerName}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>E-Mail Nachricht</Label>
              <textarea
                className="w-full min-h-[200px] p-3 border rounded-md text-sm"
                value={emailContent}
                onChange={(e) => setEmailContent(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsSendDialogOpen(false)}>
              Abbrechen
            </Button>
            <Button onClick={handleSendQuote}>
              <Send className="h-4 w-4 mr-2" />
              Angebot versenden
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Convert Dialog */}
      <Dialog open={isConvertDialogOpen} onOpenChange={setIsConvertDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Angebot umwandeln</DialogTitle>
            <DialogDescription>Was möchten Sie aus dem Angebot {selectedQuote?.id} erstellen?</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <Button variant="outline" className="h-20 justify-start bg-transparent" onClick={handleConvertToInvoice}>
              <Receipt className="h-6 w-6 mr-4" />
              <div className="text-left">
                <p className="font-medium">Rechnung erstellen</p>
                <p className="text-sm text-muted-foreground">Erstellt eine neue Rechnung aus diesem Angebot</p>
              </div>
            </Button>
            <Button variant="outline" className="h-20 justify-start bg-transparent" onClick={handleConvertToProject}>
              <FileText className="h-6 w-6 mr-4" />
              <div className="text-left">
                <p className="font-medium">Projekt anlegen</p>
                <p className="text-sm text-muted-foreground">Erstellt ein neues Projekt aus diesem Angebot</p>
              </div>
            </Button>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsConvertDialogOpen(false)}>
              Abbrechen
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
