"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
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
import { Textarea } from "@/components/ui/textarea"
import {
  Plus,
  Search,
  Receipt,
  MoreHorizontal,
  Download,
  Mail,
  CheckCircle,
  Eye,
  Trash2,
  Edit,
  AlertTriangle,
  Send,
  Printer,
} from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useApp } from "@/lib/store"

const statusColors = {
  Entwurf: "bg-muted text-muted-foreground",
  Versendet: "bg-blue-500/20 text-blue-500",
  Bezahlt: "bg-green-500/20 text-green-500",
  Überfällig: "bg-red-500/20 text-red-500",
}

const typeColors = {
  Abschlagsrechnung: "bg-cyan-500/20 text-cyan-500",
  Schlussrechnung: "bg-amber-500/20 text-amber-500",
  Teilrechnung: "bg-purple-500/20 text-purple-500",
}

export function InvoicesPage() {
  const { invoices, customers, quotes, projects, addInvoice, updateInvoice, deleteInvoice, markInvoicePaid } = useApp()
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isSendDialogOpen, setIsSendDialogOpen] = useState(false)
  const [isReminderDialogOpen, setIsReminderDialogOpen] = useState(false)
  const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false)
  const [selectedInvoice, setSelectedInvoice] = useState<(typeof invoices)[0] | null>(null)
  const [positions, setPositions] = useState([
    { id: "1", description: "", quantity: 1, unit: "Stk", unitPrice: 0, total: 0 },
  ])
  const [formData, setFormData] = useState({
    customerId: "",
    customerName: "",
    quoteId: "",
    projectId: "",
    type: "" as "Abschlagsrechnung" | "Schlussrechnung" | "Teilrechnung",
    dueDate: "",
  })
  const [emailContent, setEmailContent] = useState("")
  const [reminderLevel, setReminderLevel] = useState<"1" | "2" | "3">("1")
  const [partialPayment, setPartialPayment] = useState("")

  const filteredInvoices = invoices.filter((invoice) => {
    const matchesSearch =
      invoice.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      invoice.customerName.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === "all" || invoice.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const totalOpen = invoices
    .filter((i) => i.status === "Versendet" || i.status === "Überfällig")
    .reduce((sum, i) => sum + (i.total - i.paidAmount), 0)

  const totalOverdue = invoices
    .filter((i) => i.status === "Überfällig")
    .reduce((sum, i) => sum + (i.total - i.paidAmount), 0)

  const totalPaidThisMonth = invoices.filter((i) => i.status === "Bezahlt").reduce((sum, i) => sum + i.paidAmount, 0)

  const addPosition = () => {
    setPositions([
      ...positions,
      { id: String(positions.length + 1), description: "", quantity: 1, unit: "Stk", unitPrice: 0, total: 0 },
    ])
  }

  const updatePosition = (index: number, field: string, value: string | number) => {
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

  const handleCreateInvoice = () => {
    const { subtotal, tax, total } = calculateTotals()
    addInvoice({
      quoteId: formData.quoteId,
      customerId: formData.customerId,
      customerName: formData.customerName,
      projectId: formData.projectId,
      type: formData.type,
      status: "Entwurf",
      positions: positions.filter((p) => p.description),
      subtotal,
      tax,
      total,
      paidAmount: 0,
      createdAt: new Date().toLocaleDateString("de-DE"),
      dueDate: formData.dueDate ? new Date(formData.dueDate).toLocaleDateString("de-DE") : "",
    })
    setIsCreateDialogOpen(false)
    resetForm()
  }

  const resetForm = () => {
    setFormData({ customerId: "", customerName: "", quoteId: "", projectId: "", type: "" as any, dueDate: "" })
    setPositions([{ id: "1", description: "", quantity: 1, unit: "Stk", unitPrice: 0, total: 0 }])
  }

  const openViewDialog = (invoice: (typeof invoices)[0]) => {
    setSelectedInvoice(invoice)
    setIsViewDialogOpen(true)
  }

  const openEditDialog = (invoice: (typeof invoices)[0]) => {
    setSelectedInvoice(invoice)
    setFormData({
      customerId: invoice.customerId,
      customerName: invoice.customerName,
      quoteId: invoice.quoteId,
      projectId: invoice.projectId || "",
      type: invoice.type,
      dueDate: "",
    })
    setPositions(invoice.positions)
    setIsEditDialogOpen(true)
  }

  const handleEditInvoice = () => {
    if (!selectedInvoice) return
    const { subtotal, tax, total } = calculateTotals()
    updateInvoice(selectedInvoice.id, {
      type: formData.type,
      positions: positions.filter((p) => p.description),
      subtotal,
      tax,
      total,
    })
    setIsEditDialogOpen(false)
    setSelectedInvoice(null)
    resetForm()
  }

  const openSendDialog = (invoice: (typeof invoices)[0]) => {
    setSelectedInvoice(invoice)
    const customer = customers.find((c) => c.id === invoice.customerId)
    setEmailContent(`Sehr geehrte Damen und Herren,

anbei erhalten Sie unsere Rechnung ${invoice.id} über ${invoice.total.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}.

Bitte überweisen Sie den Betrag bis zum ${invoice.dueDate} auf unser Konto.

Mit freundlichen Grüßen
HandwerkPro GmbH`)
    setIsSendDialogOpen(true)
  }

  const handleSendInvoice = () => {
    if (!selectedInvoice) return
    updateInvoice(selectedInvoice.id, { status: "Versendet" })
    setIsSendDialogOpen(false)
    setSelectedInvoice(null)
  }

  const openReminderDialog = (invoice: (typeof invoices)[0]) => {
    setSelectedInvoice(invoice)
    setReminderLevel("1")
    setIsReminderDialogOpen(true)
  }

  const handleSendReminder = () => {
    if (!selectedInvoice) return
    // In real app, this would send an email
    alert(`Mahnung Stufe ${reminderLevel} für Rechnung ${selectedInvoice.id} versendet!`)
    setIsReminderDialogOpen(false)
    setSelectedInvoice(null)
  }

  const openPaymentDialog = (invoice: (typeof invoices)[0]) => {
    setSelectedInvoice(invoice)
    setPartialPayment(String(invoice.total - invoice.paidAmount))
    setIsPaymentDialogOpen(true)
  }

  const handleRecordPayment = () => {
    if (!selectedInvoice) return
    const payment = Number(partialPayment)
    const newPaidAmount = selectedInvoice.paidAmount + payment
    const isFullyPaid = newPaidAmount >= selectedInvoice.total
    updateInvoice(selectedInvoice.id, {
      paidAmount: newPaidAmount,
      status: isFullyPaid ? "Bezahlt" : selectedInvoice.status,
    })
    setIsPaymentDialogOpen(false)
    setSelectedInvoice(null)
  }

  const handleDeleteInvoice = (invoiceId: string) => {
    if (confirm("Möchten Sie diese Rechnung wirklich löschen?")) {
      deleteInvoice(invoiceId)
    }
  }

  const downloadPDF = (invoice: (typeof invoices)[0]) => {
    // Simulate PDF download
    alert(`PDF für Rechnung ${invoice.id} wird heruntergeladen...`)
  }

  const printInvoice = (invoice: (typeof invoices)[0]) => {
    const printContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Rechnung ${invoice.id}</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { font-family: 'Segoe UI', Arial, sans-serif; padding: 40px; color: #333; line-height: 1.5; }
            .header { display: flex; justify-content: space-between; margin-bottom: 50px; }
            .company { font-size: 24px; font-weight: bold; color: #1a1a1a; }
            .company-details { font-size: 12px; color: #666; margin-top: 8px; }
            .invoice-title { font-size: 28px; font-weight: bold; color: #1a1a1a; text-align: right; }
            .invoice-meta { text-align: right; font-size: 13px; color: #666; margin-top: 8px; }
            .invoice-meta strong { color: #333; }
            .addresses { display: flex; justify-content: space-between; margin-bottom: 40px; }
            .address-block { width: 45%; }
            .address-label { font-size: 11px; text-transform: uppercase; color: #888; margin-bottom: 8px; letter-spacing: 1px; }
            .address-content { font-size: 14px; }
            .address-content strong { display: block; font-size: 16px; margin-bottom: 4px; }
            table { width: 100%; border-collapse: collapse; margin: 30px 0; }
            th { background: #f8f9fa; padding: 14px 12px; text-align: left; font-size: 12px; text-transform: uppercase; color: #555; letter-spacing: 0.5px; border-bottom: 2px solid #e9ecef; }
            th:last-child, td:last-child { text-align: right; }
            td { padding: 14px 12px; border-bottom: 1px solid #e9ecef; font-size: 14px; }
            .totals { margin-left: auto; width: 300px; margin-top: 20px; }
            .totals-row { display: flex; justify-content: space-between; padding: 8px 0; font-size: 14px; }
            .totals-row.subtotal { border-top: 1px solid #e9ecef; padding-top: 16px; }
            .totals-row.total { border-top: 2px solid #333; font-size: 18px; font-weight: bold; padding-top: 16px; }
            .payment-info { margin-top: 50px; padding: 20px; background: #f8f9fa; border-radius: 8px; }
            .payment-title { font-weight: 600; margin-bottom: 12px; }
            .payment-details { font-size: 13px; color: #555; }
            .footer { margin-top: 60px; padding-top: 20px; border-top: 1px solid #e9ecef; font-size: 11px; color: #888; text-align: center; }
            .status-badge { display: inline-block; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 500; }
            .status-paid { background: #d4edda; color: #155724; }
            .status-sent { background: #cce5ff; color: #004085; }
            .status-overdue { background: #f8d7da; color: #721c24; }
            .status-draft { background: #e9ecef; color: #495057; }
            @media print {
              body { padding: 20px; }
              .no-print { display: none; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <div class="company">HandwerkPro GmbH</div>
              <div class="company-details">
                Musterstraße 123<br>
                12345 Musterstadt<br>
                Tel: +49 123 456789<br>
                info@handwerkpro.de
              </div>
            </div>
            <div>
              <div class="invoice-title">RECHNUNG</div>
              <div class="invoice-meta">
                <strong>Rechnungsnr:</strong> ${invoice.id}<br>
                <strong>Datum:</strong> ${invoice.createdAt}<br>
                <strong>Fällig am:</strong> ${invoice.dueDate}<br>
                <span class="status-badge ${
                  invoice.status === "Bezahlt"
                    ? "status-paid"
                    : invoice.status === "Versendet"
                      ? "status-sent"
                      : invoice.status === "Überfällig"
                        ? "status-overdue"
                        : "status-draft"
                }">${invoice.status}</span>
              </div>
            </div>
          </div>

          <div class="addresses">
            <div class="address-block">
              <div class="address-label">Rechnungsadresse</div>
              <div class="address-content">
                <strong>${invoice.customerName}</strong>
                Kundenadresse<br>
                12345 Stadt
              </div>
            </div>
            <div class="address-block">
              <div class="address-label">Rechnungstyp</div>
              <div class="address-content">
                <strong>${invoice.type}</strong>
                ${invoice.quoteId ? `Angebot: ${invoice.quoteId}` : ""}<br>
                ${invoice.projectId ? `Projekt: ${invoice.projectId}` : ""}
              </div>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th style="width: 50px;">Pos.</th>
                <th>Beschreibung</th>
                <th style="width: 80px;">Menge</th>
                <th style="width: 60px;">Einheit</th>
                <th style="width: 100px;">Einzelpreis</th>
                <th style="width: 100px;">Gesamt</th>
              </tr>
            </thead>
            <tbody>
              ${invoice.positions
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
            </tbody>
          </table>

          <div class="totals">
            <div class="totals-row subtotal">
              <span>Zwischensumme</span>
              <span>${invoice.subtotal.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}</span>
            </div>
            <div class="totals-row">
              <span>MwSt. (19%)</span>
              <span>${invoice.tax.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}</span>
            </div>
            <div class="totals-row total">
              <span>Gesamtbetrag</span>
              <span>${invoice.total.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}</span>
            </div>
            ${
              invoice.paidAmount > 0
                ? `
            <div class="totals-row">
              <span>Bereits bezahlt</span>
              <span>-${invoice.paidAmount.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}</span>
            </div>
            <div class="totals-row total">
              <span>Offener Betrag</span>
              <span>${(invoice.total - invoice.paidAmount).toLocaleString("de-DE", { style: "currency", currency: "EUR" })}</span>
            </div>
            `
                : ""
            }
          </div>

          <div class="payment-info">
            <div class="payment-title">Zahlungsinformationen</div>
            <div class="payment-details">
              <strong>Bankverbindung:</strong> Musterbank<br>
              <strong>IBAN:</strong> DE89 3704 0044 0532 0130 00<br>
              <strong>BIC:</strong> COBADEFFXXX<br>
              <strong>Verwendungszweck:</strong> ${invoice.id}
            </div>
          </div>

          <div class="footer">
            HandwerkPro GmbH • Musterstraße 123 • 12345 Musterstadt • USt-IdNr: DE123456789<br>
            Geschäftsführer: Max Mustermann • Amtsgericht Musterstadt HRB 12345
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
          <h1 className="text-2xl font-bold text-foreground">Rechnungen</h1>
          <p className="text-muted-foreground">Verwalten Sie Ihre Rechnungen und offenen Posten</p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Neue Rechnung
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Neue Rechnung erstellen</DialogTitle>
              <DialogDescription>Erstellen Sie eine neue Rechnung mit Positionen</DialogDescription>
            </DialogHeader>
            <div className="grid gap-6 py-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Kunde</Label>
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
                  <Label>Projekt (optional)</Label>
                  <Select onValueChange={(v) => setFormData({ ...formData, projectId: v })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Projekt wählen" />
                    </SelectTrigger>
                    <SelectContent>
                      {projects
                        .filter((p) => !formData.customerId || p.customerId === formData.customerId)
                        .map((project) => (
                          <SelectItem key={project.id} value={project.id}>
                            {project.name}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Angebot-Nr. (optional)</Label>
                  <Select onValueChange={(v) => setFormData({ ...formData, quoteId: v })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Angebot wählen" />
                    </SelectTrigger>
                    <SelectContent>
                      {quotes
                        .filter((q) => q.status === "Angenommen")
                        .map((quote) => (
                          <SelectItem key={quote.id} value={quote.id}>
                            {quote.id} - {quote.title}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Rechnungstyp</Label>
                  <Select onValueChange={(v) => setFormData({ ...formData, type: v as any })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Typ wählen" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Abschlagsrechnung">Abschlagsrechnung</SelectItem>
                      <SelectItem value="Teilrechnung">Teilrechnung</SelectItem>
                      <SelectItem value="Schlussrechnung">Schlussrechnung</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Fällig am</Label>
                  <Input
                    type="date"
                    value={formData.dueDate}
                    onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label>Rechnungspositionen</Label>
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
                    <span>
                      {calculateTotals().total.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                Abbrechen
              </Button>
              <Button onClick={handleCreateInvoice} disabled={!formData.customerId || !formData.type}>
                Rechnung erstellen
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Offene Rechnungen</p>
                <p className="text-2xl font-bold">
                  {totalOpen.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}
                </p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-blue-500/10 flex items-center justify-center">
                <Receipt className="h-6 w-6 text-blue-500" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Überfällig</p>
                <p className="text-2xl font-bold text-red-500">
                  {totalOverdue.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}
                </p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-red-500/10 flex items-center justify-center">
                <AlertTriangle className="h-6 w-6 text-red-500" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Diesen Monat bezahlt</p>
                <p className="text-2xl font-bold text-green-500">
                  {totalPaidThisMonth.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}
                </p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-green-500/10 flex items-center justify-center">
                <CheckCircle className="h-6 w-6 text-green-500" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <CardTitle>Rechnungsliste</CardTitle>
              <CardDescription>{filteredInvoices.length} Rechnungen</CardDescription>
            </div>
            <div className="flex flex-col md:flex-row gap-2">
              <Tabs defaultValue="all" onValueChange={setStatusFilter}>
                <TabsList>
                  <TabsTrigger value="all">Alle</TabsTrigger>
                  <TabsTrigger value="Versendet">Offen</TabsTrigger>
                  <TabsTrigger value="Überfällig">Überfällig</TabsTrigger>
                  <TabsTrigger value="Bezahlt">Bezahlt</TabsTrigger>
                </TabsList>
              </Tabs>
              <div className="relative w-full md:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Suchen..."
                  className="pl-9"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Rechnung</TableHead>
                  <TableHead>Kunde</TableHead>
                  <TableHead>Typ</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Betrag</TableHead>
                  <TableHead className="text-right">Bezahlt</TableHead>
                  <TableHead>Fällig</TableHead>
                  <TableHead className="w-10"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredInvoices.map((invoice) => (
                  <TableRow
                    key={invoice.id}
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => openViewDialog(invoice)}
                  >
                    <TableCell>
                      <div>
                        <p className="font-medium">{invoice.id}</p>
                        {invoice.quoteId && <p className="text-xs text-muted-foreground">Angebot: {invoice.quoteId}</p>}
                      </div>
                    </TableCell>
                    <TableCell>{invoice.customerName}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className={typeColors[invoice.type]}>
                        {invoice.type}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className={statusColors[invoice.status]}>
                        {invoice.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {invoice.total.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}
                    </TableCell>
                    <TableCell className="text-right">
                      {invoice.paidAmount > 0 ? (
                        <span className={invoice.paidAmount >= invoice.total ? "text-green-500" : "text-amber-500"}>
                          {invoice.paidAmount.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}
                        </span>
                      ) : (
                        "-"
                      )}
                    </TableCell>
                    <TableCell>{invoice.dueDate}</TableCell>
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => openViewDialog(invoice)}>
                            <Eye className="h-4 w-4 mr-2" />
                            Ansehen
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => printInvoice(invoice)}>
                            <Printer className="h-4 w-4 mr-2" />
                            Drucken / PDF
                          </DropdownMenuItem>
                          {invoice.status === "Entwurf" && (
                            <>
                              <DropdownMenuItem onClick={() => openEditDialog(invoice)}>
                                <Edit className="h-4 w-4 mr-2" />
                                Bearbeiten
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => openSendDialog(invoice)}>
                                <Send className="h-4 w-4 mr-2" />
                                Per E-Mail versenden
                              </DropdownMenuItem>
                            </>
                          )}
                          {(invoice.status === "Versendet" || invoice.status === "Überfällig") && (
                            <>
                              <DropdownMenuItem onClick={() => openPaymentDialog(invoice)}>
                                <CheckCircle className="h-4 w-4 mr-2" />
                                Zahlung erfassen
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => openReminderDialog(invoice)}>
                                <AlertTriangle className="h-4 w-4 mr-2" />
                                Mahnung senden
                              </DropdownMenuItem>
                            </>
                          )}
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="text-red-500" onClick={() => handleDeleteInvoice(invoice.id)}>
                            <Trash2 className="h-4 w-4 mr-2" />
                            Löschen
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* View Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="sm:max-w-[700px]">
          <DialogHeader>
            <DialogTitle>Rechnung {selectedInvoice?.id}</DialogTitle>
            <DialogDescription>
              {selectedInvoice?.customerName} - {selectedInvoice?.type}
            </DialogDescription>
          </DialogHeader>
          {selectedInvoice && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Status</p>
                  <Badge variant="secondary" className={statusColors[selectedInvoice.status]}>
                    {selectedInvoice.status}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Erstellt am</p>
                  <p className="font-medium">{selectedInvoice.createdAt}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Fällig am</p>
                  <p className="font-medium">{selectedInvoice.dueDate}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Bezahlt</p>
                  <p className="font-medium">
                    {selectedInvoice.paidAmount.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}
                  </p>
                </div>
              </div>

              <div className="border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Beschreibung</TableHead>
                      <TableHead className="text-right">Menge</TableHead>
                      <TableHead className="text-right">Einzelpreis</TableHead>
                      <TableHead className="text-right">Gesamt</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {selectedInvoice.positions.map((pos) => (
                      <TableRow key={pos.id}>
                        <TableCell>{pos.description}</TableCell>
                        <TableCell className="text-right">
                          {pos.quantity} {pos.unit}
                        </TableCell>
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
              </div>

              <div className="space-y-2 text-right">
                <div className="flex justify-between">
                  <span>Zwischensumme</span>
                  <span>
                    {selectedInvoice.subtotal.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}
                  </span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>MwSt. (19%)</span>
                  <span>{selectedInvoice.tax.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}</span>
                </div>
                <div className="flex justify-between font-bold text-lg border-t pt-2">
                  <span>Gesamt</span>
                  <span>{selectedInvoice.total.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}</span>
                </div>
                {selectedInvoice.paidAmount > 0 && selectedInvoice.paidAmount < selectedInvoice.total && (
                  <div className="flex justify-between text-amber-500">
                    <span>Offen</span>
                    <span>
                      {(selectedInvoice.total - selectedInvoice.paidAmount).toLocaleString("de-DE", {
                        style: "currency",
                        currency: "EUR",
                      })}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsViewDialogOpen(false)}>
              Schließen
            </Button>
            <Button onClick={() => selectedInvoice && downloadPDF(selectedInvoice)}>
              <Download className="h-4 w-4 mr-2" />
              PDF herunterladen
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Rechnung bearbeiten</DialogTitle>
            <DialogDescription>Bearbeiten Sie die Rechnungspositionen</DialogDescription>
          </DialogHeader>
          <div className="grid gap-6 py-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label>Rechnungspositionen</Label>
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
            <Button onClick={handleEditInvoice}>Änderungen speichern</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Send Email Dialog */}
      <Dialog open={isSendDialogOpen} onOpenChange={setIsSendDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Rechnung per E-Mail versenden</DialogTitle>
            <DialogDescription>
              Versenden Sie die Rechnung {selectedInvoice?.id} an {selectedInvoice?.customerName}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>E-Mail Text</Label>
              <Textarea value={emailContent} onChange={(e) => setEmailContent(e.target.value)} rows={8} />
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Mail className="h-4 w-4" />
              PDF wird automatisch als Anhang hinzugefügt
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsSendDialogOpen(false)}>
              Abbrechen
            </Button>
            <Button onClick={handleSendInvoice}>
              <Send className="h-4 w-4 mr-2" />
              Versenden
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reminder Dialog */}
      <Dialog open={isReminderDialogOpen} onOpenChange={setIsReminderDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Mahnung senden</DialogTitle>
            <DialogDescription>Mahnung für Rechnung {selectedInvoice?.id}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Mahnstufe</Label>
              <Select value={reminderLevel} onValueChange={(v) => setReminderLevel(v as "1" | "2" | "3")}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1. Mahnung (freundliche Erinnerung)</SelectItem>
                  <SelectItem value="2">2. Mahnung (mit Mahngebühren)</SelectItem>
                  <SelectItem value="3">3. Mahnung (letzte Aufforderung)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {selectedInvoice && (
              <div className="p-4 bg-muted rounded-lg space-y-2">
                <p className="font-medium">Offener Betrag</p>
                <p className="text-2xl font-bold text-red-500">
                  {(selectedInvoice.total - selectedInvoice.paidAmount).toLocaleString("de-DE", {
                    style: "currency",
                    currency: "EUR",
                  })}
                </p>
                <p className="text-sm text-muted-foreground">Fällig seit: {selectedInvoice.dueDate}</p>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsReminderDialogOpen(false)}>
              Abbrechen
            </Button>
            <Button onClick={handleSendReminder} variant="destructive">
              <AlertTriangle className="h-4 w-4 mr-2" />
              Mahnung senden
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Payment Dialog */}
      <Dialog open={isPaymentDialogOpen} onOpenChange={setIsPaymentDialogOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Zahlung erfassen</DialogTitle>
            <DialogDescription>Zahlungseingang für Rechnung {selectedInvoice?.id}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {selectedInvoice && (
              <div className="p-4 bg-muted rounded-lg space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Rechnungsbetrag</span>
                  <span>{selectedInvoice.total.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Bereits bezahlt</span>
                  <span>
                    {selectedInvoice.paidAmount.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}
                  </span>
                </div>
                <div className="flex justify-between font-medium border-t pt-2">
                  <span>Offen</span>
                  <span className="text-red-500">
                    {(selectedInvoice.total - selectedInvoice.paidAmount).toLocaleString("de-DE", {
                      style: "currency",
                      currency: "EUR",
                    })}
                  </span>
                </div>
              </div>
            )}
            <div className="space-y-2">
              <Label>Zahlungsbetrag</Label>
              <Input
                type="number"
                value={partialPayment}
                onChange={(e) => setPartialPayment(e.target.value)}
                placeholder="Betrag eingeben"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsPaymentDialogOpen(false)}>
              Abbrechen
            </Button>
            <Button onClick={handleRecordPayment}>
              <CheckCircle className="h-4 w-4 mr-2" />
              Zahlung erfassen
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
