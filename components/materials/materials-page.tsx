"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Plus, Search, Package, AlertTriangle, TrendingDown, MoreHorizontal, Edit } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface Material {
  id: string
  name: string
  category: "Elektro" | "Sanitär" | "Bau" | "Werkzeug" | "Sonstige"
  unit: string
  purchasePrice: number
  sellPrice: number
  stock: number
  minStock: number
  lastPurchase: string
}

interface MaterialUsage {
  id: string
  materialId: string
  materialName: string
  projectId: string
  projectName: string
  quantity: number
  date: string
  user: string
}

const initialMaterials: Material[] = [
  {
    id: "M-001",
    name: "Kabel NYM 3x1,5",
    category: "Elektro",
    unit: "m",
    purchasePrice: 0.85,
    sellPrice: 1.5,
    stock: 450,
    minStock: 100,
    lastPurchase: "05.01.2026",
  },
  {
    id: "M-002",
    name: "Kabel NYM 5x2,5",
    category: "Elektro",
    unit: "m",
    purchasePrice: 2.1,
    sellPrice: 3.5,
    stock: 180,
    minStock: 50,
    lastPurchase: "02.01.2026",
  },
  {
    id: "M-003",
    name: "Steckdose Unterputz",
    category: "Elektro",
    unit: "Stk",
    purchasePrice: 3.5,
    sellPrice: 8.0,
    stock: 85,
    minStock: 50,
    lastPurchase: "28.12.2025",
  },
  {
    id: "M-004",
    name: "Lichtschalter UP",
    category: "Elektro",
    unit: "Stk",
    purchasePrice: 4.2,
    sellPrice: 9.5,
    stock: 42,
    minStock: 30,
    lastPurchase: "28.12.2025",
  },
  {
    id: "M-005",
    name: "Kupferrohr 15mm",
    category: "Sanitär",
    unit: "m",
    purchasePrice: 8.5,
    sellPrice: 15.0,
    stock: 120,
    minStock: 30,
    lastPurchase: "03.01.2026",
  },
  {
    id: "M-006",
    name: 'Flexschlauch 3/8"',
    category: "Sanitär",
    unit: "Stk",
    purchasePrice: 5.8,
    sellPrice: 12.0,
    stock: 25,
    minStock: 20,
    lastPurchase: "20.12.2025",
  },
  {
    id: "M-007",
    name: "Silikon transparent",
    category: "Bau",
    unit: "Stk",
    purchasePrice: 4.5,
    sellPrice: 8.5,
    stock: 18,
    minStock: 10,
    lastPurchase: "15.12.2025",
  },
  {
    id: "M-008",
    name: "Dübel-Set 6/8/10mm",
    category: "Bau",
    unit: "Set",
    purchasePrice: 12.0,
    sellPrice: 22.0,
    stock: 8,
    minStock: 15,
    lastPurchase: "10.12.2025",
  },
]

const initialUsages: MaterialUsage[] = [
  {
    id: "U-001",
    materialId: "M-002",
    materialName: "Kabel NYM 5x2,5",
    projectId: "P-2024-034",
    projectName: "Neubau Einfamilienhaus Weber",
    quantity: 45,
    date: "08.01.2026",
    user: "Max Müller",
  },
  {
    id: "U-002",
    materialId: "M-003",
    materialName: "Steckdose Unterputz",
    projectId: "P-2024-034",
    projectName: "Neubau Einfamilienhaus Weber",
    quantity: 12,
    date: "08.01.2026",
    user: "Max Müller",
  },
  {
    id: "U-003",
    materialId: "M-005",
    materialName: "Kupferrohr 15mm",
    projectId: "P-2024-033",
    projectName: "Sanierung Bürogebäude Schmidt",
    quantity: 18,
    date: "07.01.2026",
    user: "Peter Weber",
  },
]

const categoryColors = {
  Elektro: "bg-blue-500/20 text-blue-500",
  Sanitär: "bg-cyan-500/20 text-cyan-500",
  Bau: "bg-amber-500/20 text-amber-500",
  Werkzeug: "bg-purple-500/20 text-purple-500",
  Sonstige: "bg-muted text-muted-foreground",
}

export function MaterialsPage() {
  const [materials, setMaterials] = useState<Material[]>(initialMaterials)
  const [usages, setUsages] = useState<MaterialUsage[]>(initialUsages)
  const [searchQuery, setSearchQuery] = useState("")
  const [categoryFilter, setCategoryFilter] = useState<string>("all")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isUsageDialogOpen, setIsUsageDialogOpen] = useState(false)
  const [usageForm, setUsageForm] = useState({
    materialId: "",
    projectId: "",
    quantity: "",
  })

  const filteredMaterials = materials.filter((material) => {
    const matchesSearch =
      material.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      material.id.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = categoryFilter === "all" || material.category === categoryFilter
    return matchesSearch && matchesCategory
  })

  const lowStockMaterials = materials.filter((m) => m.stock <= m.minStock)

  const handleUsageSubmit = () => {
    const material = materials.find((m) => m.id === usageForm.materialId)
    if (!material) return

    const newUsage: MaterialUsage = {
      id: `U-${String(usages.length + 1).padStart(3, "0")}`,
      materialId: usageForm.materialId,
      materialName: material.name,
      projectId: usageForm.projectId,
      projectName: "Projekt Name", // Would be looked up in real app
      quantity: Number(usageForm.quantity),
      date: new Date().toLocaleDateString("de-DE"),
      user: "Aktueller Benutzer",
    }

    setUsages([newUsage, ...usages])
    setMaterials(
      materials.map((m) => (m.id === usageForm.materialId ? { ...m, stock: m.stock - Number(usageForm.quantity) } : m)),
    )
    setIsUsageDialogOpen(false)
    setUsageForm({ materialId: "", projectId: "", quantity: "" })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Material & Lager</h1>
          <p className="text-muted-foreground">Verwalten Sie Ihren Materialbestand</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={isUsageDialogOpen} onOpenChange={setIsUsageDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <TrendingDown className="h-4 w-4 mr-2" />
                Verbrauch buchen
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Materialverbrauch buchen</DialogTitle>
                <DialogDescription>Buchen Sie Material auf ein Projekt</DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="space-y-2">
                  <Label>Material</Label>
                  <Select onValueChange={(v) => setUsageForm({ ...usageForm, materialId: v })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Material wählen" />
                    </SelectTrigger>
                    <SelectContent>
                      {materials.map((m) => (
                        <SelectItem key={m.id} value={m.id}>
                          {m.name} (Bestand: {m.stock} {m.unit})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Projekt</Label>
                  <Select onValueChange={(v) => setUsageForm({ ...usageForm, projectId: v })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Projekt wählen" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="P-2024-034">Neubau Einfamilienhaus Weber</SelectItem>
                      <SelectItem value="P-2024-033">Sanierung Bürogebäude Schmidt</SelectItem>
                      <SelectItem value="P-2024-032">Elektroinstallation Müller</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Menge</Label>
                  <Input
                    type="number"
                    value={usageForm.quantity}
                    onChange={(e) => setUsageForm({ ...usageForm, quantity: e.target.value })}
                    placeholder="z.B. 10"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsUsageDialogOpen(false)}>
                  Abbrechen
                </Button>
                <Button onClick={handleUsageSubmit}>Buchen</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Neues Material
          </Button>
        </div>
      </div>

      {/* Low Stock Warning */}
      {lowStockMaterials.length > 0 && (
        <Card className="border-amber-500/50 bg-amber-500/5">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
              <div>
                <p className="font-medium">Niedriger Bestand</p>
                <p className="text-sm text-muted-foreground">
                  {lowStockMaterials.length} Artikel unter Mindestbestand:{" "}
                  {lowStockMaterials.map((m) => m.name).join(", ")}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="inventory">
        <TabsList>
          <TabsTrigger value="inventory">Lagerbestand</TabsTrigger>
          <TabsTrigger value="usage">Verbrauch</TabsTrigger>
        </TabsList>

        <TabsContent value="inventory" className="mt-4">
          <Card>
            <CardHeader>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <CardTitle>Materialbestand</CardTitle>
                  <CardDescription>{filteredMaterials.length} Artikel</CardDescription>
                </div>
                <div className="flex flex-col md:flex-row gap-2">
                  <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                    <SelectTrigger className="w-full md:w-40">
                      <SelectValue placeholder="Kategorie" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Alle</SelectItem>
                      <SelectItem value="Elektro">Elektro</SelectItem>
                      <SelectItem value="Sanitär">Sanitär</SelectItem>
                      <SelectItem value="Bau">Bau</SelectItem>
                      <SelectItem value="Werkzeug">Werkzeug</SelectItem>
                    </SelectContent>
                  </Select>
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
                      <TableHead>Artikel</TableHead>
                      <TableHead>Kategorie</TableHead>
                      <TableHead className="text-right">EK-Preis</TableHead>
                      <TableHead className="text-right">VK-Preis</TableHead>
                      <TableHead className="text-right">Bestand</TableHead>
                      <TableHead className="text-right">Min.</TableHead>
                      <TableHead className="w-10"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredMaterials.map((material) => (
                      <TableRow key={material.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded bg-muted flex items-center justify-center">
                              <Package className="h-4 w-4" />
                            </div>
                            <div>
                              <p className="font-medium">{material.name}</p>
                              <p className="text-xs text-muted-foreground">{material.id}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary" className={categoryColors[material.category]}>
                            {material.category}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">€{material.purchasePrice.toFixed(2)}</TableCell>
                        <TableCell className="text-right">€{material.sellPrice.toFixed(2)}</TableCell>
                        <TableCell className="text-right">
                          <span className={material.stock <= material.minStock ? "text-red-500 font-medium" : ""}>
                            {material.stock} {material.unit}
                          </span>
                        </TableCell>
                        <TableCell className="text-right text-muted-foreground">
                          {material.minStock} {material.unit}
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem>
                                <Edit className="h-4 w-4 mr-2" />
                                Bearbeiten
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

        <TabsContent value="usage" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Materialverbrauch</CardTitle>
              <CardDescription>Letzte Materialbuchungen</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Material</TableHead>
                      <TableHead>Projekt</TableHead>
                      <TableHead className="text-right">Menge</TableHead>
                      <TableHead>Datum</TableHead>
                      <TableHead>Mitarbeiter</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {usages.map((usage) => (
                      <TableRow key={usage.id}>
                        <TableCell className="font-medium">{usage.materialName}</TableCell>
                        <TableCell>
                          <div>
                            <p>{usage.projectName}</p>
                            <p className="text-xs text-muted-foreground">{usage.projectId}</p>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">{usage.quantity}</TableCell>
                        <TableCell>{usage.date}</TableCell>
                        <TableCell>{usage.user}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
