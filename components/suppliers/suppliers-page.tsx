"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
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
import { Checkbox } from "@/components/ui/checkbox"
import {
  Truck,
  Building2,
  Phone,
  Mail,
  Globe,
  MoreHorizontal,
  Package,
  ShoppingCart,
  ClipboardCheck,
  Send,
  Check,
  X,
  Download,
  Eye,
  Edit,
  Trash2,
  CheckCircle,
} from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useApp } from "@/lib/store"

const statusColors: Record<string, string> = {
  Entwurf: "bg-muted text-muted-foreground",
  "Zur Freigabe": "bg-amber-500/20 text-amber-600",
  Freigegeben: "bg-blue-500/20 text-blue-600",
  Bestellt: "bg-purple-500/20 text-purple-600",
  Teillieferung: "bg-cyan-500/20 text-cyan-600",
  Geliefert: "bg-green-500/20 text-green-600",
  Storniert: "bg-red-500/20 text-red-600",
}

export function SuppliersPage() {
  const {
    suppliers,
    materialRequirements,
    purchaseOrders,
    addSupplier,
    updateSupplier,
    deleteSupplier,
    updateMaterialRequirement,
    addPurchaseOrder,
    updatePurchaseOrder,
  } = useApp()

  const [searchQuery, setSearchQuery] = useState("")
  const [activeTab, setActiveTab] = useState("requirements")
  const [isSupplierDialogOpen, setIsSupplierDialogOpen] = useState(false)
  const [isEditSupplierDialogOpen, setIsEditSupplierDialogOpen] = useState(false)
  const [isOrderDetailDialogOpen, setIsOrderDetailDialogOpen] = useState(false)
  const [isApprovalDialogOpen, setIsApprovalDialogOpen] = useState(false)
  const [selectedSupplier, setSelectedSupplier] = useState<(typeof suppliers)[0] | null>(null)
  const [selectedOrder, setSelectedOrder] = useState<(typeof purchaseOrders)[0] | null>(null)
  const [supplierFormData, setSupplierFormData] = useState({
    name: "",
    category: "",
    contact: "",
    phone: "",
    email: "",
    website: "",
    customerNumber: "",
    paymentTerms: "",
    discount: "",
  })

  const selectedRequirements = materialRequirements.filter((r) => r.selected)
  const pendingApprovals = purchaseOrders.filter((o) => o.status === "Zur Freigabe")

  const toggleRequirement = (id: string) => {
    const req = materialRequirements.find((r) => r.id === id)
    if (req) {
      updateMaterialRequirement(id, { selected: !req.selected })
    }
  }

  const selectAllBySupplier = (supplierName: string) => {
    materialRequirements
      .filter((r) => r.preferredSupplier === supplierName)
      .forEach((r) => updateMaterialRequirement(r.id, { selected: true }))
  }

  const createOrderFromSelection = () => {
    if (selectedRequirements.length === 0) return

    const groupedBySupplier = selectedRequirements.reduce(
      (acc, req) => {
        if (!acc[req.preferredSupplier]) {
          acc[req.preferredSupplier] = []
        }
        acc[req.preferredSupplier].push(req)
        return acc
      },
      {} as Record<string, typeof materialRequirements>,
    )

    Object.entries(groupedBySupplier).forEach(([supplierName, items]) => {
      const supplier = suppliers.find((s) => s.name === supplierName)
      addPurchaseOrder({
        supplierId: supplier?.id || "",
        supplierName,
        status: "Zur Freigabe",
        createdAt: new Date().toLocaleDateString("de-DE"),
        createdBy: "Max Müller",
        items: items.map((item) => ({
          material: item.material,
          articleNumber: item.articleNumber,
          quantity: item.toOrder,
          unit: item.unit,
          unitPrice: item.estimatedPrice,
          totalPrice: item.toOrder * item.estimatedPrice,
          projectId: item.projectId,
          projectName: item.projectName,
        })),
        totalAmount: items.reduce((sum, item) => sum + item.toOrder * item.estimatedPrice, 0),
        notes: "",
        expectedDelivery: "",
      })
    })

    // Clear selection
    materialRequirements.forEach((r) => {
      if (r.selected) updateMaterialRequirement(r.id, { selected: false })
    })
    setActiveTab("orders")
  }

  const approveOrder = (order: (typeof purchaseOrders)[0]) => {
    updatePurchaseOrder(order.id, {
      status: "Freigegeben",
      approvedBy: "Geschäftsführer",
      approvedAt: new Date().toLocaleDateString("de-DE"),
    })
    setIsApprovalDialogOpen(false)
    setSelectedOrder(null)
  }

  const rejectOrder = (order: (typeof purchaseOrders)[0]) => {
    updatePurchaseOrder(order.id, { status: "Storniert" })
    setIsApprovalDialogOpen(false)
    setSelectedOrder(null)
  }

  const sendOrder = (orderId: string) => {
    updatePurchaseOrder(orderId, { status: "Bestellt" })
  }

  const markDelivered = (orderId: string) => {
    updatePurchaseOrder(orderId, { status: "Geliefert" })
  }

  const handleSupplierSubmit = () => {
    addSupplier({
      ...supplierFormData,
      discount: Number(supplierFormData.discount),
      status: "Aktiv",
    })
    setIsSupplierDialogOpen(false)
    resetSupplierForm()
  }

  const handleEditSupplier = () => {
    if (!selectedSupplier) return
    updateSupplier(selectedSupplier.id, {
      ...supplierFormData,
      discount: Number(supplierFormData.discount),
    })
    setIsEditSupplierDialogOpen(false)
    setSelectedSupplier(null)
    resetSupplierForm()
  }

  const handleDeleteSupplier = (id: string) => {
    if (confirm("Möchten Sie diesen Lieferanten wirklich löschen?")) {
      deleteSupplier(id)
    }
  }

  const openEditSupplierDialog = (supplier: (typeof suppliers)[0]) => {
    setSelectedSupplier(supplier)
    setSupplierFormData({
      name: supplier.name,
      category: supplier.category,
      contact: supplier.contact,
      phone: supplier.phone,
      email: supplier.email,
      website: supplier.website,
      customerNumber: supplier.customerNumber,
      paymentTerms: supplier.paymentTerms,
      discount: String(supplier.discount),
    })
    setIsEditSupplierDialogOpen(true)
  }

  const openOrderDetail = (order: (typeof purchaseOrders)[0]) => {
    setSelectedOrder(order)
    setIsOrderDetailDialogOpen(true)
  }

  const openApprovalDialog = (order: (typeof purchaseOrders)[0]) => {
    setSelectedOrder(order)
    setIsApprovalDialogOpen(true)
  }

  const resetSupplierForm = () => {
    setSupplierFormData({
      name: "",
      category: "",
      contact: "",
      phone: "",
      email: "",
      website: "",
      customerNumber: "",
      paymentTerms: "",
      discount: "",
    })
  }

  const totalRequirementsValue = materialRequirements.reduce((sum, r) => sum + r.toOrder * r.estimatedPrice, 0)
  const selectedValue = selectedRequirements.reduce((sum, r) => sum + r.toOrder * r.estimatedPrice, 0)

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Lieferanten & Bestellungen</h1>
          <p className="text-muted-foreground">Großhändler verwalten und Materialbedarfe bestellen</p>
        </div>
        <div className="flex gap-2">
          {pendingApprovals.length > 0 && (
            <Badge variant="secondary" className="bg-amber-500/20 text-amber-600 px-3 py-1">
              <ClipboardCheck className="h-3 w-3 mr-1" />
              {pendingApprovals.length} zur Freigabe
            </Badge>
          )}
          <Dialog open={isSupplierDialogOpen} onOpenChange={setIsSupplierDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Building2 className="h-4 w-4 mr-2" />
                Lieferant anlegen
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Neuen Lieferanten anlegen</DialogTitle>
                <DialogDescription>Erfassen Sie die Stammdaten des Großhändlers</DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Firmenname</Label>
                    <Input
                      value={supplierFormData.name}
                      onChange={(e) => setSupplierFormData({ ...supplierFormData, name: e.target.value })}
                      placeholder="Muster GmbH"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Kategorie</Label>
                    <Select onValueChange={(v) => setSupplierFormData({ ...supplierFormData, category: v })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Wählen" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Elektromaterial">Elektromaterial</SelectItem>
                        <SelectItem value="Sanitärmaterial">Sanitärmaterial</SelectItem>
                        <SelectItem value="Baustoffe">Baustoffe</SelectItem>
                        <SelectItem value="Heizungsmaterial">Heizungsmaterial</SelectItem>
                        <SelectItem value="Werkzeuge">Werkzeuge</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Ansprechpartner</Label>
                    <Input
                      value={supplierFormData.contact}
                      onChange={(e) => setSupplierFormData({ ...supplierFormData, contact: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Telefon</Label>
                    <Input
                      value={supplierFormData.phone}
                      onChange={(e) => setSupplierFormData({ ...supplierFormData, phone: e.target.value })}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>E-Mail</Label>
                    <Input
                      type="email"
                      value={supplierFormData.email}
                      onChange={(e) => setSupplierFormData({ ...supplierFormData, email: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Website</Label>
                    <Input
                      value={supplierFormData.website}
                      onChange={(e) => setSupplierFormData({ ...supplierFormData, website: e.target.value })}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>Kundennummer</Label>
                    <Input
                      value={supplierFormData.customerNumber}
                      onChange={(e) => setSupplierFormData({ ...supplierFormData, customerNumber: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Zahlungsziel</Label>
                    <Input
                      value={supplierFormData.paymentTerms}
                      onChange={(e) => setSupplierFormData({ ...supplierFormData, paymentTerms: e.target.value })}
                      placeholder="30 Tage netto"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Rabatt %</Label>
                    <Input
                      type="number"
                      value={supplierFormData.discount}
                      onChange={(e) => setSupplierFormData({ ...supplierFormData, discount: e.target.value })}
                    />
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsSupplierDialogOpen(false)}>
                  Abbrechen
                </Button>
                <Button onClick={handleSupplierSubmit}>Lieferant anlegen</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Package className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Offener Bedarf</p>
                <p className="text-xl font-bold">
                  {totalRequirementsValue.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-amber-500/10 flex items-center justify-center">
                <ClipboardCheck className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Zur Freigabe</p>
                <p className="text-xl font-bold">{pendingApprovals.length} Bestellungen</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                <Truck className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Aktive Lieferanten</p>
                <p className="text-xl font-bold">{suppliers.filter((s) => s.status === "Aktiv").length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                <ShoppingCart className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Ausgewählt</p>
                <p className="text-xl font-bold">
                  {selectedValue.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="requirements">Materialbedarf</TabsTrigger>
          <TabsTrigger value="orders">Bestellungen</TabsTrigger>
          <TabsTrigger value="suppliers">Lieferanten</TabsTrigger>
        </TabsList>

        {/* Material Requirements Tab */}
        <TabsContent value="requirements" className="mt-4">
          <Card>
            <CardHeader>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <CardTitle>Offener Materialbedarf</CardTitle>
                  <CardDescription>Aus Projektplanung ermittelter Bedarf</CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => selectAllBySupplier("Elektro Großhandel Schmidt GmbH")}>
                    Alle Elektro auswählen
                  </Button>
                  <Button onClick={createOrderFromSelection} disabled={selectedRequirements.length === 0}>
                    <ShoppingCart className="h-4 w-4 mr-2" />
                    Bestellung erstellen ({selectedRequirements.length})
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-10"></TableHead>
                      <TableHead>Material</TableHead>
                      <TableHead>Projekt</TableHead>
                      <TableHead className="text-right">Bedarf</TableHead>
                      <TableHead className="text-right">Lager</TableHead>
                      <TableHead className="text-right">Bestellen</TableHead>
                      <TableHead>Lieferant</TableHead>
                      <TableHead className="text-right">Preis</TableHead>
                      <TableHead>Benötigt bis</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {materialRequirements.map((req) => (
                      <TableRow key={req.id} className={req.selected ? "bg-primary/5" : ""}>
                        <TableCell>
                          <Checkbox checked={req.selected} onCheckedChange={() => toggleRequirement(req.id)} />
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium">{req.material}</p>
                            <p className="text-xs text-muted-foreground">{req.articleNumber}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <p className="text-sm">{req.projectName}</p>
                        </TableCell>
                        <TableCell className="text-right">
                          {req.quantity} {req.unit}
                        </TableCell>
                        <TableCell className="text-right">
                          <span className={req.currentStock < req.quantity * 0.2 ? "text-red-500" : ""}>
                            {req.currentStock} {req.unit}
                          </span>
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          {req.toOrder} {req.unit}
                        </TableCell>
                        <TableCell>{req.preferredSupplier}</TableCell>
                        <TableCell className="text-right">
                          {(req.toOrder * req.estimatedPrice).toLocaleString("de-DE", {
                            style: "currency",
                            currency: "EUR",
                          })}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              new Date(req.neededBy.split(".").reverse().join("-")) < new Date()
                                ? "destructive"
                                : "secondary"
                            }
                          >
                            {req.neededBy}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Orders Tab */}
        <TabsContent value="orders" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Bestellungen</CardTitle>
              <CardDescription>Alle Bestellungen und deren Status</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Bestellung</TableHead>
                      <TableHead>Lieferant</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Betrag</TableHead>
                      <TableHead>Erstellt</TableHead>
                      <TableHead>Lieferung</TableHead>
                      <TableHead className="w-10"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {purchaseOrders.map((order) => (
                      <TableRow
                        key={order.id}
                        className="cursor-pointer hover:bg-muted/50"
                        onClick={() => openOrderDetail(order)}
                      >
                        <TableCell>
                          <div>
                            <p className="font-medium">{order.id}</p>
                            <p className="text-xs text-muted-foreground">{order.items.length} Positionen</p>
                          </div>
                        </TableCell>
                        <TableCell>{order.supplierName}</TableCell>
                        <TableCell>
                          <Badge variant="secondary" className={statusColors[order.status]}>
                            {order.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          {order.totalAmount.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}
                        </TableCell>
                        <TableCell>{order.createdAt}</TableCell>
                        <TableCell>{order.expectedDelivery || "-"}</TableCell>
                        <TableCell onClick={(e) => e.stopPropagation()}>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => openOrderDetail(order)}>
                                <Eye className="h-4 w-4 mr-2" />
                                Details
                              </DropdownMenuItem>
                              {order.status === "Zur Freigabe" && (
                                <DropdownMenuItem onClick={() => openApprovalDialog(order)}>
                                  <ClipboardCheck className="h-4 w-4 mr-2" />
                                  Freigeben
                                </DropdownMenuItem>
                              )}
                              {order.status === "Freigegeben" && (
                                <DropdownMenuItem onClick={() => sendOrder(order.id)}>
                                  <Send className="h-4 w-4 mr-2" />
                                  Bestellen
                                </DropdownMenuItem>
                              )}
                              {order.status === "Bestellt" && (
                                <DropdownMenuItem onClick={() => markDelivered(order.id)}>
                                  <CheckCircle className="h-4 w-4 mr-2" />
                                  Als geliefert markieren
                                </DropdownMenuItem>
                              )}
                              <DropdownMenuItem>
                                <Download className="h-4 w-4 mr-2" />
                                PDF herunterladen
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
        </TabsContent>

        {/* Suppliers Tab */}
        <TabsContent value="suppliers" className="mt-4">
          <div className="grid gap-4 md:grid-cols-2">
            {suppliers.map((supplier) => (
              <Card key={supplier.id}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                        <Building2 className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-semibold">{supplier.name}</h3>
                        <Badge variant="secondary" className="mt-1">
                          {supplier.category}
                        </Badge>
                        <div className="mt-3 space-y-1 text-sm text-muted-foreground">
                          <p className="flex items-center gap-2">
                            <Phone className="h-3 w-3" /> {supplier.phone}
                          </p>
                          <p className="flex items-center gap-2">
                            <Mail className="h-3 w-3" /> {supplier.email}
                          </p>
                          <p className="flex items-center gap-2">
                            <Globe className="h-3 w-3" /> {supplier.website}
                          </p>
                        </div>
                        <div className="mt-3 flex gap-4 text-sm">
                          <span>Kd-Nr: {supplier.customerNumber}</span>
                          <span>Rabatt: {supplier.discount}%</span>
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
                        <DropdownMenuItem onClick={() => openEditSupplierDialog(supplier)}>
                          <Edit className="h-4 w-4 mr-2" />
                          Bearbeiten
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-red-500" onClick={() => handleDeleteSupplier(supplier.id)}>
                          <Trash2 className="h-4 w-4 mr-2" />
                          Löschen
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Edit Supplier Dialog */}
      <Dialog open={isEditSupplierDialogOpen} onOpenChange={setIsEditSupplierDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Lieferant bearbeiten</DialogTitle>
            <DialogDescription>Bearbeiten Sie die Stammdaten des Lieferanten</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Firmenname</Label>
                <Input
                  value={supplierFormData.name}
                  onChange={(e) => setSupplierFormData({ ...supplierFormData, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Kategorie</Label>
                <Select
                  value={supplierFormData.category}
                  onValueChange={(v) => setSupplierFormData({ ...supplierFormData, category: v })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Wählen" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Elektromaterial">Elektromaterial</SelectItem>
                    <SelectItem value="Sanitärmaterial">Sanitärmaterial</SelectItem>
                    <SelectItem value="Baustoffe">Baustoffe</SelectItem>
                    <SelectItem value="Heizungsmaterial">Heizungsmaterial</SelectItem>
                    <SelectItem value="Werkzeuge">Werkzeuge</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Ansprechpartner</Label>
                <Input
                  value={supplierFormData.contact}
                  onChange={(e) => setSupplierFormData({ ...supplierFormData, contact: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Telefon</Label>
                <Input
                  value={supplierFormData.phone}
                  onChange={(e) => setSupplierFormData({ ...supplierFormData, phone: e.target.value })}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>E-Mail</Label>
                <Input
                  type="email"
                  value={supplierFormData.email}
                  onChange={(e) => setSupplierFormData({ ...supplierFormData, email: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Website</Label>
                <Input
                  value={supplierFormData.website}
                  onChange={(e) => setSupplierFormData({ ...supplierFormData, website: e.target.value })}
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Kundennummer</Label>
                <Input
                  value={supplierFormData.customerNumber}
                  onChange={(e) => setSupplierFormData({ ...supplierFormData, customerNumber: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Zahlungsziel</Label>
                <Input
                  value={supplierFormData.paymentTerms}
                  onChange={(e) => setSupplierFormData({ ...supplierFormData, paymentTerms: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Rabatt %</Label>
                <Input
                  type="number"
                  value={supplierFormData.discount}
                  onChange={(e) => setSupplierFormData({ ...supplierFormData, discount: e.target.value })}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditSupplierDialogOpen(false)}>
              Abbrechen
            </Button>
            <Button onClick={handleEditSupplier}>Speichern</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Order Detail Dialog */}
      <Dialog open={isOrderDetailDialogOpen} onOpenChange={setIsOrderDetailDialogOpen}>
        <DialogContent className="sm:max-w-[700px]">
          <DialogHeader>
            <DialogTitle>Bestellung {selectedOrder?.id}</DialogTitle>
            <DialogDescription>{selectedOrder?.supplierName}</DialogDescription>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Status</p>
                  <Badge variant="secondary" className={statusColors[selectedOrder.status]}>
                    {selectedOrder.status}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Erstellt am</p>
                  <p className="font-medium">{selectedOrder.createdAt}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Erstellt von</p>
                  <p className="font-medium">{selectedOrder.createdBy}</p>
                </div>
                {selectedOrder.approvedBy && (
                  <div>
                    <p className="text-sm text-muted-foreground">Freigegeben von</p>
                    <p className="font-medium">{selectedOrder.approvedBy}</p>
                  </div>
                )}
              </div>

              <div className="border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Material</TableHead>
                      <TableHead>Projekt</TableHead>
                      <TableHead className="text-right">Menge</TableHead>
                      <TableHead className="text-right">Einzelpreis</TableHead>
                      <TableHead className="text-right">Gesamt</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {selectedOrder.items.map((item, index) => (
                      <TableRow key={index}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{item.material}</p>
                            <p className="text-xs text-muted-foreground">{item.articleNumber}</p>
                          </div>
                        </TableCell>
                        <TableCell>{item.projectName}</TableCell>
                        <TableCell className="text-right">
                          {item.quantity} {item.unit}
                        </TableCell>
                        <TableCell className="text-right">
                          {item.unitPrice.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          {item.totalPrice.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <div className="flex justify-between items-center border-t pt-4">
                <span className="font-medium">Gesamtbetrag</span>
                <span className="text-2xl font-bold">
                  {selectedOrder.totalAmount.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}
                </span>
              </div>

              {selectedOrder.notes && (
                <div className="p-4 bg-muted rounded-lg">
                  <p className="text-sm text-muted-foreground mb-1">Notizen</p>
                  <p>{selectedOrder.notes}</p>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsOrderDetailDialogOpen(false)}>
              Schließen
            </Button>
            <Button>
              <Download className="h-4 w-4 mr-2" />
              PDF herunterladen
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Approval Dialog */}
      <Dialog open={isApprovalDialogOpen} onOpenChange={setIsApprovalDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Bestellung freigeben</DialogTitle>
            <DialogDescription>
              Bestellung {selectedOrder?.id} bei {selectedOrder?.supplierName}
            </DialogDescription>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-4 py-4">
              <div className="p-4 bg-muted rounded-lg">
                <p className="text-sm text-muted-foreground mb-2">Bestellübersicht</p>
                <p className="font-medium">{selectedOrder.items.length} Positionen</p>
                <p className="text-2xl font-bold mt-2">
                  {selectedOrder.totalAmount.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}
                </p>
              </div>
              <div className="space-y-2">
                {selectedOrder.items.slice(0, 3).map((item, index) => (
                  <div key={index} className="flex justify-between text-sm">
                    <span>{item.material}</span>
                    <span>{item.totalPrice.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}</span>
                  </div>
                ))}
                {selectedOrder.items.length > 3 && (
                  <p className="text-sm text-muted-foreground">
                    ... und {selectedOrder.items.length - 3} weitere Positionen
                  </p>
                )}
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => rejectOrder(selectedOrder!)}>
              <X className="h-4 w-4 mr-2" />
              Ablehnen
            </Button>
            <Button onClick={() => approveOrder(selectedOrder!)}>
              <Check className="h-4 w-4 mr-2" />
              Freigeben
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
